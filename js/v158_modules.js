/* ==========================================================================
 * MODULES PÉDAGOGIQUES v158 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. ⚖️ Atelier « Balance d'Équations » interactive (TBI & Élèves + PH-BAL)
 *   2. 🔍 Mode « Copie d'Élève : Trouve la ligne fausse » (12 copies + PH-ERR)
 *   3. ⏱️ Rituel « 5 Questions / 5 Minutes » enchaînées (Plein écran TBI)
 *   4. 📈 « Mon Bilan de Progrès » imprimable (Portail Élèves — A4 sans about:blank)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const randInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  function beep(freq, dur) {
    if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
    else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.45);
  }

  /* ========================================================================
   * 1. ⚖️ ATELIER « BALANCE D'ÉQUATIONS » INTERACTIVE (TBI & ÉLÈVES + PH-BAL)
   *    Représente a·x + b = c·x + d et applique la même opération aux 2 membres
   * ======================================================================== */
  const balState = {
    isStudent: false,
    targetId: 'balanceEqModalBody',
    level: 1, // 1: ax + b = d | 2: ax + b = cx + d
    a: 3, b: 5, c: 0, d: 17,
    sol: 4,
    history: [],
    solvedCount: 0,
    solved: false,
    fb: '',
    fbType: 'info',
    valCode: ''
  };

  function fmtSide(coefX, cst) {
    const parts = [];
    if (coefX !== 0) {
      if (coefX === 1) parts.push('x');
      else if (coefX === -1) parts.push('−x');
      else parts.push(`${coefX < 0 ? '−' + Math.abs(coefX) : coefX}x`);
    }
    if (cst !== 0 || !parts.length) {
      if (!parts.length) parts.push(cst < 0 ? `−${Math.abs(cst)}` : String(cst));
      else parts.push(cst > 0 ? `+ ${cst}` : `− ${Math.abs(cst)}`);
    }
    return parts.join(' ');
  }

  function newBalanceEq(lvl) {
    if (lvl !== undefined) balState.level = lvl;
    const sol = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8]);
    let a, b, c, d;
    if (balState.level === 1) {
      a = pick([2, 3, 4, 5, 6]);
      c = 0;
      b = pick([-12, -9, -7, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9]);
      d = a * sol + b;
    } else {
      c = pick([1, 2, 3, 4]);
      a = c + pick([2, 3, 4]);
      b = pick([-10, -7, -5, -3, 3, 4, 5, 8, 9]);
      d = (a - c) * sol + b;
    }
    balState.a = a; balState.b = b; balState.c = c; balState.d = d; balState.sol = sol;
    balState.history = [{ eq: `${fmtSide(a, b)} = ${fmtSide(c, d)}`, op: 'Équation de départ' }];
    balState.solved = false;
    balState.fb = 'Applique la MÊME opération des deux côtés de la balance pour isoler x.';
    balState.fbType = 'info';
    renderBalanceUI();
  }

  function startBalanceEq(isStudent, targetId) {
    balState.isStudent = !!isStudent;
    balState.targetId = targetId || (isStudent ? 'stuBalWrap' : 'balanceEqModalBody');
    balState.solvedCount = 0;
    balState.valCode = '';
    newBalanceEq(balState.level);
  }

  function openBalanceEqModal() {
    startBalanceEq(false, 'balanceEqModalBody');
    const m = document.getElementById('balanceEqModal');
    if (m) m.classList.add('open');
  }
  function closeBalanceEqModal() {
    const m = document.getElementById('balanceEqModal');
    if (m) m.classList.remove('open');
  }

  function applyBalanceOp(kind, val) {
    if (balState.solved) return;
    let opLabel = '';
    if (kind === 'addC') {
      balState.b += val;
      balState.d += val;
      opLabel = val >= 0 ? `+ ${val} aux deux membres` : `− ${Math.abs(val)} aux deux membres`;
    } else if (kind === 'addX') {
      balState.a += val;
      balState.c += val;
      opLabel = val >= 0 ? `+ ${val === 1 ? '' : val}x aux deux membres` : `− ${Math.abs(val) === 1 ? '' : Math.abs(val)}x aux deux membres`;
    } else if (kind === 'div') {
      if (!val || val === 0) return;
      if (balState.a % val !== 0 || balState.b % val !== 0 || balState.c % val !== 0 || balState.d % val !== 0) {
        balState.fb = `⚠️ Isolons d’abord les x d’un côté et les nombres de l’autre avant de diviser par ${val} (sinon cela crée des fractions !).`;
        balState.fbType = 'warn';
        beep(240, 0.12);
        renderBalanceUI();
        return;
      }
      balState.a /= val; balState.b /= val; balState.c /= val; balState.d /= val;
      opLabel = `÷ ${val} des deux côtés`;
    }

    const eqStr = `${fmtSide(balState.a, balState.b)} = ${fmtSide(balState.c, balState.d)}`;
    balState.history.push({ eq: eqStr, op: opLabel });

    // Vérifier si résolue (x = sol ou sol = x)
    if ((balState.a === 1 && balState.b === 0 && balState.c === 0) || (balState.c === 1 && balState.d === 0 && balState.a === 0)) {
      balState.solved = true;
      balState.solvedCount++;
      balState.fb = `🎉 Bravo ! La balance reste parfaitement équilibrée : x = ${balState.sol < 0 ? '−' + Math.abs(balState.sol) : balState.sol} !`;
      balState.fbType = 'ok';
      beep(880, 0.14);
      if (balState.isStudent) {
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_balance_eq_4e', 15, 100);
        if (typeof window.buildAutoValidationCode === 'function') balState.valCode = window.buildAutoValidationCode(balState.solvedCount, Math.max(3, balState.solvedCount), 'BAL');
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
      }
    } else {
      balState.fb = `✅ Opération équilibrée (${opLabel}) ! Continue pour isoler x tout seul.`;
      balState.fbType = 'info';
      beep(620, 0.06);
    }
    renderBalanceUI();
  }

  function copyBalCode() {
    if (!balState.valCode) return;
    const txt = `⚖️ Balance d’Équations 4e (${balState.solvedCount} résolue(s)) — Code : ${balState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyBalCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderBalanceSvg(leftTxt, rightTxt) {
    return `
      <svg viewBox="0 0 560 175" style="width:100%; max-width:540px; height:auto; display:block; margin:0 auto;" aria-label="Balance d'équations">
        <defs>
          <linearGradient id="balBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
        </defs>
        <!-- Socle -->
        <polygon points="245,165 315,165 292,115 268,115" fill="#475569"/>
        <rect x="220" y="162" width="120" height="10" rx="5" fill="#1e293b"/>
        <!-- Fléau horizontal (toujours équilibré !) -->
        <rect x="75" y="106" width="410" height="10" rx="5" fill="url(#balBeam)"/>
        <circle cx="280" cy="111" r="10" fill="#f59e0b" stroke="#0f172a" stroke-width="2.5"/>
        <!-- Plateau gauche -->
        <line x1="125" y1="111" x2="125" y2="80" stroke="#64748b" stroke-width="3"/>
        <rect x="28" y="24" width="194" height="56" rx="13" fill="#eef2ff" stroke="#4f46e5" stroke-width="2.5"/>
        <text x="125" y="59" text-anchor="middle" font-size="22" font-weight="900" fill="#1e1b4b" font-family="Segoe UI, Arial, sans-serif">${esc(leftTxt)}</text>
        <!-- Symbole = au centre -->
        <circle cx="280" cy="52" r="21" fill="#16a34a"/>
        <text x="280" y="61" text-anchor="middle" font-size="26" font-weight="900" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif">=</text>
        <!-- Plateau droit -->
        <line x1="435" y1="111" x2="435" y2="80" stroke="#64748b" stroke-width="3"/>
        <rect x="338" y="24" width="194" height="56" rx="13" fill="#ecfdf5" stroke="#16a34a" stroke-width="2.5"/>
        <text x="435" y="59" text-anchor="middle" font-size="22" font-weight="900" fill="#14532d" font-family="Segoe UI, Arial, sans-serif">${esc(rightTxt)}</text>
      </svg>`;
  }

  function renderBalanceUI() {
    const box = document.getElementById(balState.targetId);
    if (!box) return;
    const leftTxt = fmtSide(balState.a, balState.b);
    const rightTxt = fmtSide(balState.c, balState.d);

    // Proposer des boutons d'opérations intelligents (dont les bons et quelques distracteurs)
    const actions = [];
    if (balState.c !== 0) {
      actions.push({ label: balState.c > 0 ? `− ${balState.c === 1 ? '' : balState.c}x` : `+ ${Math.abs(balState.c) === 1 ? '' : Math.abs(balState.c)}x`, kind: 'addX', val: -balState.c });
      actions.push({ label: balState.c > 0 ? `+ ${balState.c === 1 ? '' : balState.c}x` : `− ${Math.abs(balState.c) === 1 ? '' : Math.abs(balState.c)}x`, kind: 'addX', val: balState.c });
    }
    if (balState.b !== 0) {
      actions.push({ label: balState.b > 0 ? `− ${balState.b}` : `+ ${Math.abs(balState.b)}`, kind: 'addC', val: -balState.b });
      actions.push({ label: balState.b > 0 ? `+ ${balState.b}` : `− ${Math.abs(balState.b)}`, kind: 'addC', val: balState.b });
    }
    if (balState.a !== 1 && balState.a !== 0) {
      actions.push({ label: `÷ ${balState.a}`, kind: 'div', val: balState.a });
    }
    if (balState.a > 1 && balState.a !== 2) {
      actions.push({ label: `− ${balState.a}`, kind: 'addC', val: -balState.a });
    }

    const fbStyle = balState.fbType === 'ok'
      ? 'background:#f0fdf4; border-color:#16a34a; color:#14532d;'
      : (balState.fbType === 'warn' ? 'background:#fef3c7; border-color:#f59e0b; color:#92400e;' : 'background:#eef2ff; border-color:#818cf8; color:#1e1b4b;');

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${balState.level === 1 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="newBalanceEq(1)">Niveau 1 (ax + b = c)</button>
          <button type="button" class="btn ${balState.level === 2 ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.82rem;" onclick="newBalanceEq(2)">Niveau 2 (ax + b = cx + d)</button>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">✅ Résolues : ${balState.solvedCount}</span>
          <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.82rem;" onclick="newBalanceEq()">🎲 Nouvelle équation</button>
        </div>
      </div>

      <div style="background:var(--bg-subtle, #f8fafc); border:1.5px solid var(--border-color, #cbd5e1); border-radius:16px; padding:12px;">
        ${renderBalanceSvg(leftTxt, rightTxt)}
      </div>

      <div style="border:1.5px solid; border-radius:11px; padding:9px 13px; font-weight:800; font-size:0.88rem; ${fbStyle}">
        ${esc(balState.fb)}
      </div>

      ${!balState.solved ? `
        <div style="display:flex; flex-direction:column; gap:7px;">
          <div style="font-size:0.82rem; font-weight:900; color:var(--text-secondary, #475569);">⚡ Choisis l’opération à appliquer AUX DEUX PLATEAUX :</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${actions.map(act => `
              <button type="button" class="btn btn-primary" style="padding:9px 16px; font-size:0.95rem; font-weight:900;" onclick="applyBalanceOp('${act.kind}', ${act.val})">
                ${esc(act.label)} (des 2 côtés)
              </button>`).join('')}
          </div>
        </div>` : `
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <button type="button" class="btn btn-success" style="padding:10px 20px; font-size:0.95rem;" onclick="newBalanceEq()">➡️ Équation suivante</button>
          ${balState.valCode ? `<span class="auto-code-box" style="margin:0; padding:6px 12px;">${esc(balState.valCode)}</span><button type="button" id="btnCopyBalCode" class="btn btn-secondary" onclick="copyBalCode()">📋 Copier mon code (Pronote)</button>` : ''}
        </div>`}

      <div style="background:var(--bg-subtle, #f8fafc); border:1.5px solid var(--border-color, #cbd5e1); border-radius:12px; padding:10px 13px;">
        <div style="font-size:0.78rem; font-weight:900; color:var(--text-muted, #64748b); text-transform:uppercase; margin-bottom:5px;">📝 Rédaction des étapes équivalentes</div>
        <div style="display:flex; flex-direction:column; gap:4px; font-size:0.9rem;">
          ${balState.history.map((h, i) => `
            <div style="display:flex; justify-content:space-between; gap:10px; padding:3px 6px; border-radius:6px; background:${i === balState.history.length - 1 ? 'rgba(79,70,229,0.08)' : 'transparent'};">
              <strong style="font-family:monospace; font-size:0.95rem;">${esc(h.eq)}</strong>
              <span style="font-size:0.78rem; color:#4f46e5; font-weight:800;">${esc(h.op)}</span>
            </div>`).join('')}
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🔍 MODE « COPIE D'ÉLÈVE : TROUVE LA LIGNE FAUSSE » (12 COPIES + PH-ERR)
   * ======================================================================== */
  const COPY_ERR_BANK_4E = [
    {
      id: 'err_pyth', theme: '📐 Pythagore', student: 'Copie de Nathan (4e)',
      prompt: 'ABC est rectangle en A avec AB = 6 cm et BC = 10 cm. Calculer AC.',
      lines: [
        'Le triangle ABC est rectangle en A, son hypoténuse est [BC].',
        'D’après le théorème de Pythagore : BC² = AB² + AC².',
        'Donc AC² = 10² + 6² = 100 + 36 = 136.',
        'AC = √136 ≈ 11,7 cm.'
      ],
      errLine: 2,
      whyOpts: [
        'On cherche un côté de l’angle droit [AC], il fallait SOUSTRAIRE : AC² = 10² − 6² = 64.',
        'L’hypoténuse est [AC] et non [BC].',
        '10² vaut 20 et non 100.'
      ],
      okWhy: 0,
      correction: 'AC² = BC² − AB² = 10² − 6² = 100 − 36 = 64, donc AC = √64 = 8 cm.'
    },
    {
      id: 'err_rel', theme: '± Relatifs', student: 'Copie de Chloé (4e)',
      prompt: 'Calculer A = −5 + 3 × (−4).',
      lines: [
        'A = −5 + 3 × (−4)',
        'A = (−2) × (−4)',
        'A = +8',
        'Le résultat est donc 8.'
      ],
      errLine: 1,
      whyOpts: [
        '−5 + 3 vaut −8 et non −2.',
        'La multiplication est PRIORITAIRE sur l’addition : il fallait calculer 3 × (−4) = −12 d’abord !',
        'Le produit de deux nombres négatifs est négatif.'
      ],
      okWhy: 1,
      correction: 'A = −5 + 3 × (−4) = −5 + (−12) = −17.'
    },
    {
      id: 'err_frac', theme: '🍰 Fractions', student: 'Copie de Enzo (4e)',
      prompt: 'Calculer B = 2/3 + 1/4.',
      lines: [
        'On veut additionner les deux fractions 2/3 et 1/4.',
        'B = (2 + 1) / (3 + 4)',
        'B = 3/7',
        'La fraction 3/7 est irréductible.'
      ],
      errLine: 1,
      whyOpts: [
        'On n’additionne JAMAIS les dénominateurs : il faut mettre au même dénominateur (12).',
        'Il fallait multiplier 2 × 1 et 3 × 4.',
        '3/7 peut se simplifier par 3.'
      ],
      okWhy: 0,
      correction: 'B = 8/12 + 3/12 = 11/12.'
    },
    {
      id: 'err_dist', theme: '🔤 Distributivité', student: 'Copie de Lina (4e)',
      prompt: 'Développer C = 4(2x − 5).',
      lines: [
        'C = 4(2x − 5)',
        'C = 4 × 2x − 5',
        'C = 8x − 5',
        'L’expression développée est 8x − 5.'
      ],
      errLine: 1,
      whyOpts: [
        '4 × 2x vaut 6x et non 8x.',
        'L’élève a oublié de distribuer le facteur 4 sur le −5 : il fallait faire 4 × (−5) = −20.',
        'On ne peut pas développer une parenthèse avec un signe moins.'
      ],
      okWhy: 1,
      correction: 'C = 4 × 2x − 4 × 5 = 8x − 20.'
    },
    {
      id: 'err_eq', theme: '⚖️ Équations', student: 'Copie de Théo (4e)',
      prompt: 'Résoudre l’équation 5x = 20.',
      lines: [
        'On cherche la valeur de x telle que 5x = 20.',
        'x = 20 − 5',
        'x = 15',
        'La solution de l’équation est 15.'
      ],
      errLine: 1,
      whyOpts: [
        'Entre 5 et x il y a une MULTIPLICATION : pour isoler x, on DIVISE par 5 (x = 20 ÷ 5).',
        'Il fallait ajouter 5 : x = 20 + 5 = 25.',
        '20 − 5 vaut 25.'
      ],
      okWhy: 0,
      correction: '5x = 20 → x = 20 ÷ 5 = 4 (vérification : 5 × 4 = 20).'
    },
    {
      id: 'err_pui', theme: '🔟 Puissances', student: 'Copie de Sarah (4e)',
      prompt: 'Écrire 0,0045 en notation scientifique.',
      lines: [
        'On décale la virgule de 3 rangs vers la droite pour obtenir 4,5.',
        'Le nombre 4,5 est bien compris entre 1 et 10.',
        'Donc 0,0045 = 4,5 × 10³.',
        'C’est son écriture scientifique.'
      ],
      errLine: 2,
      whyOpts: [
        '0,0045 est un petit nombre (< 1) : l’exposant doit être NÉGATIF (10⁻³), pas +3 !',
        'Il fallait écrire 45 × 10⁻⁴.',
        'Il fallait décaler la virgule de 4 rangs.'
      ],
      okWhy: 0,
      correction: '0,0045 = 4,5 × 10⁻³.'
    },
    {
      id: 'err_pct', theme: '🏷️ Pourcentages', student: 'Copie de Lucas (4e)',
      prompt: 'Un pull de 40 € augmente de 10 % puis baisse de 10 %. Quel est son prix final ?',
      lines: [
        'Le pull augmente de 10 % puis baisse de 10 %.',
        '+10 % − 10 % = 0 %, donc les variations s’annulent.',
        'Le prix final reste égal à 40 €.',
        'Le prix n’a pas changé.'
      ],
      errLine: 1,
      whyOpts: [
        'La baisse de 10 % s’applique sur le prix AUGMENTÉ (44 €) et non sur 40 € !',
        'Augmenter de 10 % revient à ajouter 10 €.',
        'Le prix final est supérieur à 40 €.'
      ],
      okWhy: 0,
      correction: '40 × 1,10 = 44 €, puis 44 × 0,90 = 39,60 € (baisse globale de 1 %).'
    },
    {
      id: 'err_carre', theme: '± Relatifs & Carrés', student: 'Copie de Maëlys (4e)',
      prompt: 'Calculer D = (−6)².',
      lines: [
        'D = (−6)²',
        'D = −(6 × 6)',
        'D = −36',
        'Le carré de −6 vaut −36.'
      ],
      errLine: 1,
      whyOpts: [
        '6 × 6 vaut 12 et non 36.',
        'Les parenthèses incluent le signe « − » : (−6)² = (−6) × (−6) = +36 !',
        'On ne peut pas mettre un nombre négatif au carré.'
      ],
      okWhy: 1,
      correction: 'D = (−6) × (−6) = +36 (positif !).'
    },
    {
      id: 'err_duree', theme: '⏱️ Durées', student: 'Copie de Noa (4e)',
      prompt: 'Convertir 2 h 30 min en heures décimales.',
      lines: [
        'Il y a 2 heures entières et 30 minutes.',
        'On met une virgule entre les heures et les minutes.',
        'Donc 2 h 30 min = 2,30 h.',
        'La durée est de 2,3 heures.'
      ],
      errLine: 2,
      whyOpts: [
        '1 heure = 60 minutes (pas 100) ! 30 min = 30 ÷ 60 = 0,5 h → donc 2,5 h.',
        'Il fallait diviser 30 par 100.',
        '2 h 30 min = 230 h.'
      ],
      okWhy: 0,
      correction: '30 min = 0,5 h, donc 2 h 30 min = 2,5 h.'
    },
    {
      id: 'err_vol', theme: '🧊 Volumes', student: 'Copie de Yasmine (4e)',
      prompt: 'Calculer le volume d’un cône de rayon r = 3 cm et de hauteur h = 5 cm.',
      lines: [
        'L’aire de la base circulaire vaut π × r² = π × 3² = 9π cm².',
        'Je multiplie par la hauteur : V = 9π × 5 = 45π cm³.',
        'Avec π ≈ 3,14, on obtient V ≈ 141,3 cm³.',
        'Le volume du cône est d’environ 141,3 cm³.'
      ],
      errLine: 1,
      whyOpts: [
        'Pour un cône (solide pointu), l’élève a oublié de DIVISER PAR 3 : V = (π × r² × h) ÷ 3 !',
        'L’aire du disque est 2 × π × r.',
        'Il fallait multiplier par 3 au lieu de diviser.'
      ],
      okWhy: 0,
      correction: 'V = (9π × 5) ÷ 3 = 15π ≈ 47,1 cm³.'
    },
    {
      id: 'err_cos', theme: '📐 Cosinus', student: 'Copie de Ethan (4e)',
      prompt: 'Dans DEF rectangle en D, DE = 4 cm et EF = 5 cm. Calculer cos(Ê).',
      lines: [
        'Le triangle DEF est rectangle en D, son hypoténuse est [EF] = 5 cm.',
        'Le côté adjacent à l’angle Ê est [DE] = 4 cm.',
        'cos(Ê) = Hypoténuse ÷ Adjacent = 5 ÷ 4 = 1,25.',
        'Donc cos(Ê) = 1,25.'
      ],
      errLine: 2,
      whyOpts: [
        'La formule est inversée ! cos(Ê) = Adjacent ÷ Hypoténuse = 4 ÷ 5 = 0,8 (toujours ≤ 1).',
        'L’hypoténuse est [DE].',
        '5 ÷ 4 vaut 0,8.'
      ],
      okWhy: 0,
      correction: 'cos(Ê) = DE ÷ EF = 4 ÷ 5 = 0,8.'
    },
    {
      id: 'err_lit', theme: '🔤 Calcul littéral', student: 'Copie de Inès (4e)',
      prompt: 'Réduire l’expression E = 3x + 4x.',
      lines: [
        'On additionne 3x et 4x.',
        '3 + 4 = 7 et x + x = x².',
        'Donc E = 7x².',
        'L’expression réduite est 7x².'
      ],
      errLine: 1,
      whyOpts: [
        'En addition, on ne change PAS l’exposant : 3x + 4x = 7x (c’est x × x qui donne x²).',
        '3x + 4x ne peut pas se réduire.',
        '3 + 4 vaut 12.'
      ],
      okWhy: 0,
      correction: 'E = (3 + 4)x = 7x.'
    }
  ];

  const copyErrState = {
    isStudent: false,
    targetId: 'copyErrModalBody',
    idx: 0,
    phase: 'line', // line | why | done_item | summary
    pickedLine: -1,
    pickedWhy: -1,
    score: 0,
    valCode: ''
  };

  function startCopyErr(isStudent, targetId) {
    copyErrState.isStudent = !!isStudent;
    copyErrState.targetId = targetId || (isStudent ? 'stuCopyErrWrap' : 'copyErrModalBody');
    copyErrState.idx = 0;
    copyErrState.phase = 'line';
    copyErrState.pickedLine = -1;
    copyErrState.pickedWhy = -1;
    copyErrState.score = 0;
    copyErrState.valCode = '';
    renderCopyErrUI();
  }

  function openCopyErrModal() {
    startCopyErr(false, 'copyErrModalBody');
    const m = document.getElementById('copyErrModal');
    if (m) m.classList.add('open');
  }
  function closeCopyErrModal() {
    const m = document.getElementById('copyErrModal');
    if (m) m.classList.remove('open');
  }

  function pickCopyErrLine(lineIdx) {
    if (copyErrState.phase !== 'line') return;
    const item = COPY_ERR_BANK_4E[copyErrState.idx];
    copyErrState.pickedLine = lineIdx;
    if (lineIdx === item.errLine) {
      copyErrState.phase = 'why';
      beep(740, 0.08);
    } else {
      beep(220, 0.12);
    }
    renderCopyErrUI();
  }

  function pickCopyErrWhy(whyIdx) {
    if (copyErrState.phase !== 'why') return;
    const item = COPY_ERR_BANK_4E[copyErrState.idx];
    copyErrState.pickedWhy = whyIdx;
    copyErrState.phase = 'done_item';
    if (whyIdx === item.okWhy) {
      copyErrState.score++;
      beep(880, 0.12);
    } else {
      beep(220, 0.14);
      if (copyErrState.isStudent && typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `copyerr_${item.id}`,
          source: `🔍 Copie d’Élève (${item.theme})`,
          title: item.theme,
          question: item.prompt,
          answer: item.correction,
          detail: item.whyOpts[item.okWhy]
        });
      }
    }
    renderCopyErrUI();
  }

  function nextCopyErrItem() {
    if (copyErrState.idx < COPY_ERR_BANK_4E.length - 1) {
      copyErrState.idx++;
      copyErrState.phase = 'line';
      copyErrState.pickedLine = -1;
      copyErrState.pickedWhy = -1;
    } else {
      copyErrState.phase = 'summary';
      if (copyErrState.isStudent) {
        const pct = Math.round((copyErrState.score / COPY_ERR_BANK_4E.length) * 100);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_copie_eleve_4e', copyErrState.score * 6 + 15, pct);
        if (typeof window.buildAutoValidationCode === 'function') copyErrState.valCode = window.buildAutoValidationCode(copyErrState.score, COPY_ERR_BANK_4E.length, 'ERR');
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
        if (typeof window.renderCoachRattrapage === 'function') window.renderCoachRattrapage();
      }
    }
    renderCopyErrUI();
  }

  function copyErrCode() {
    if (!copyErrState.valCode) return;
    const txt = `🔍 Copie d’Élève 4e : ${copyErrState.score}/${COPY_ERR_BANK_4E.length} — Code : ${copyErrState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyErrCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderCopyErrUI() {
    const box = document.getElementById(copyErrState.targetId);
    if (!box) return;

    if (copyErrState.phase === 'summary') {
      const pct = Math.round((copyErrState.score / COPY_ERR_BANK_4E.length) * 100);
      box.innerHTML = `
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.4rem;">🔍🏆</div>
          <div style="font-size:1.3rem; font-weight:900; color:#1e1b4b;">Œil de Correcteur : ${copyErrState.score} / ${COPY_ERR_BANK_4E.length} (${pct} %)</div>
          ${copyErrState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(copyErrState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyErrCode" onclick="copyErrCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <button type="button" class="btn btn-primary" onclick="startCopyErr(${copyErrState.isStudent}, '${copyErrState.targetId}')">🔄 Recommencer les 12 copies</button>
        </div>`;
      return;
    }

    const item = COPY_ERR_BANK_4E[copyErrState.idx];
    const wrongLineAlert = (copyErrState.phase === 'line' && copyErrState.pickedLine !== -1 && copyErrState.pickedLine !== item.errLine);

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill">🔍 Copie ${copyErrState.idx + 1} / ${COPY_ERR_BANK_4E.length} • ${esc(item.theme)}</span>
        <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${copyErrState.score}</span>
      </div>

      <div style="background:#fffbeb; border:1.5px solid #f59e0b; border-radius:12px; padding:10px 14px; font-weight:800; color:#78350f; font-size:0.94rem;">
        📝 Énoncé : ${esc(item.prompt)}
      </div>

      <div style="background:#ffffff; border:2px solid #cbd5e1; border-radius:14px; padding:14px 16px; box-shadow:0 4px 14px rgba(15,23,42,0.06);">
        <div style="font-size:0.78rem; font-weight:900; color:#475569; text-transform:uppercase; margin-bottom:8px;">
          📄 ${esc(item.student)} — ${copyErrState.phase === 'line' ? '👆 Clique sur la LIGNE qui contient l’erreur :' : '✅ Ligne fausse repérée !'}
        </div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${item.lines.map((ln, i) => {
            const isFoundErr = (copyErrState.phase !== 'line' && i === item.errLine);
            const isWrongTry = (copyErrState.phase === 'line' && copyErrState.pickedLine === i);
            const bg = isFoundErr ? '#fef2f2' : (isWrongTry ? '#fef3c7' : '#f8fafc');
            const bd = isFoundErr ? '#dc2626' : (isWrongTry ? '#f59e0b' : '#cbd5e1');
            return `
              <button type="button" ${copyErrState.phase !== 'line' ? 'disabled' : ''} onclick="pickCopyErrLine(${i})" style="text-align:left; padding:10px 13px; border-radius:10px; border:2px solid ${bd}; background:${bg}; color:#0f172a; font-weight:800; font-size:0.92rem; cursor:${copyErrState.phase === 'line' ? 'pointer' : 'default'}; font-family:inherit; display:flex; gap:10px; align-items:center;">
                <span style="background:${isFoundErr ? '#dc2626' : '#334155'}; color:#ffffff; border-radius:6px; padding:2px 8px; font-size:0.76rem; flex-shrink:0;">L${i + 1}</span>
                <span>${esc(ln)}</span>
              </button>`;
          }).join('')}
        </div>
        ${wrongLineAlert ? `<div style="margin-top:8px; font-size:0.84rem; font-weight:800; color:#b45309;">🔎 La ligne L${copyErrState.pickedLine + 1} est correcte (ou ne fait que reprendre l’erreur précédente). Cherche la première ligne fausse !</div>` : ''}
      </div>

      ${copyErrState.phase === 'why' ? `
        <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:14px; padding:13px 15px; display:flex; flex-direction:column; gap:8px;">
          <div style="font-weight:900; color:#1e1b4b; font-size:0.92rem;">🧠 Étape 2 — Explique pourquoi la ligne L${item.errLine + 1} est fausse :</div>
          ${item.whyOpts.map((opt, j) => `
            <button type="button" onclick="pickCopyErrWhy(${j})" style="text-align:left; padding:9px 12px; border-radius:9px; border:1.5px solid #818cf8; background:#ffffff; color:#0f172a; font-weight:800; font-size:0.88rem; cursor:pointer; font-family:inherit;">
              ${String.fromCharCode(65 + j)}. ${esc(opt)}
            </button>`).join('')}
        </div>` : ''}

      ${copyErrState.phase === 'done_item' ? `
        <div style="background:${copyErrState.pickedWhy === item.okWhy ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${copyErrState.pickedWhy === item.okWhy ? '#16a34a' : '#dc2626'}; border-radius:14px; padding:13px 15px; display:flex; flex-direction:column; gap:8px;">
          <div style="font-weight:900; color:${copyErrState.pickedWhy === item.okWhy ? '#14532d' : '#991b1b'};">
            ${copyErrState.pickedWhy === item.okWhy ? '🎉 Excellente analyse !' : '💡 Explication attendue :'} ${esc(item.whyOpts[item.okWhy])}
          </div>
          <div style="background:#ffffff; border:1.5px solid #16a34a; border-radius:9px; padding:9px 12px; color:#14532d; font-weight:800; font-size:0.9rem;">
            ✅ <strong>Rédaction corrigée :</strong> ${esc(item.correction)}
          </div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="btn btn-primary" onclick="nextCopyErrItem()">${copyErrState.idx < COPY_ERR_BANK_4E.length - 1 ? 'Copie suivante →' : 'Voir le bilan 🏆'}</button>
          </div>
        </div>` : ''}`;
  }

  /* ========================================================================
   * 3. ⏱️ RITUEL « 5 QUESTIONS / 5 MINUTES » ENCHAÎNÉES (PLEIN ÉCRAN TBI)
   * ======================================================================== */
  const fiveQState = {
    selectedIds: [], // vide = Mix 4e
    secPerQ: 60,
    questions: [],
    idx: 0,
    secsLeft: 60,
    running: false,
    paused: false,
    showSummary: false,
    timerId: null
  };

  function stopFiveQTimer() {
    if (fiveQState.timerId) { clearInterval(fiveQState.timerId); fiveQState.timerId = null; }
  }

  function openFiveQSetupModal() {
    renderFiveQSetupModal();
    const m = document.getElementById('fiveQModal');
    if (m) m.classList.add('open');
  }
  function closeFiveQSetupModal() {
    const m = document.getElementById('fiveQModal');
    if (m) m.classList.remove('open');
  }

  function toggleFiveQChapter(chId) {
    const idx = fiveQState.selectedIds.indexOf(chId);
    if (idx !== -1) fiveQState.selectedIds.splice(idx, 1);
    else {
      if (fiveQState.selectedIds.length >= 3) fiveQState.selectedIds.shift();
      fiveQState.selectedIds.push(chId);
    }
    renderFiveQSetupModal();
  }

  function launchFiveQRitual() {
    const chapters = getChapters();
    const poolCh = fiveQState.selectedIds.length
      ? chapters.filter(c => fiveQState.selectedIds.includes(c.id))
      : chapters;
    const gens = [];
    poolCh.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) {
        ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, fn }));
      }
    });
    const qs = [];
    let guard = 0;
    while (qs.length < 5 && guard < 60 && gens.length) {
      guard++;
      const g = gens[Math.floor(Math.random() * gens.length)];
      try {
        const it = g.fn();
        if (it && it.question && it.answer) {
          qs.push({ chTitle: g.chTitle, cat: it.category || g.chTitle, question: it.question, answer: String(it.answer), detail: it.detail || '' });
        }
      } catch (e) {}
    }
    if (!qs.length) return;

    closeFiveQSetupModal();
    fiveQState.questions = qs;
    fiveQState.idx = 0;
    fiveQState.secsLeft = fiveQState.secPerQ;
    fiveQState.running = true;
    fiveQState.paused = false;
    fiveQState.showSummary = false;

    let ov = document.getElementById('fiveQOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'fiveQOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:350; background:#0f172a; color:#f8fafc; flex-direction:column;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    startFiveQTick();
    renderFiveQOverlay();
  }

  function startFiveQTick() {
    stopFiveQTimer();
    fiveQState.timerId = setInterval(() => {
      if (!fiveQState.running || fiveQState.paused || fiveQState.showSummary) return;
      fiveQState.secsLeft--;
      if (fiveQState.secsLeft <= 0) {
        beep(660, 0.2);
        if (fiveQState.idx < fiveQState.questions.length - 1) {
          fiveQState.idx++;
          fiveQState.secsLeft = fiveQState.secPerQ;
        } else {
          fiveQState.showSummary = true;
          stopFiveQTimer();
          beep(880, 0.3);
        }
      }
      renderFiveQOverlay();
    }, 1000);
  }

  function closeFiveQOverlay() {
    stopFiveQTimer();
    fiveQState.running = false;
    const ov = document.getElementById('fiveQOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderFiveQOverlay() {
    const ov = document.getElementById('fiveQOverlay');
    if (!ov || !fiveQState.running) return;

    if (fiveQState.showSummary) {
      ov.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 22px; background:rgba(15,23,42,0.96); border-bottom:1px solid rgba(148,163,184,0.3);">
          <strong style="font-size:1.05rem;">✅ CORRECTION EXPRESS — 5 QUESTIONS / 5 MINUTES</strong>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn btn-primary" onclick="launchFiveQRitual()">🔄 Nouvelle série</button>
            <button type="button" class="btn btn-ghost" onclick="closeFiveQOverlay()">✕ Quitter (Échap)</button>
          </div>
        </div>
        <div style="flex:1; overflow-y:auto; padding:22px 30px; display:flex; flex-direction:column; gap:12px; max-width:1100px; width:100%; margin:0 auto;">
          ${fiveQState.questions.map((q, i) => `
            <div style="background:#ffffff; color:#0f172a; border-radius:14px; padding:14px 18px; display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; border-left:6px solid #16a34a;">
              <div style="flex:1; min-width:260px;">
                <div style="font-size:0.78rem; font-weight:900; color:#4f46e5;">Q${i + 1} • ${esc(q.cat)}</div>
                <div style="font-size:1.12rem; font-weight:800; margin-top:2px;">${q.question}</div>
              </div>
              <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:11px; padding:8px 16px; text-align:right; min-width:160px;">
                <div style="font-size:1.25rem; font-weight:900; color:#14532d;">${q.answer}</div>
                ${q.detail ? `<div style="font-size:0.78rem; color:#166534; font-weight:700;">${q.detail}</div>` : ''}
              </div>
            </div>`).join('')}
        </div>`;
      return;
    }

    const q = fiveQState.questions[fiveQState.idx];
    const pct = Math.max(0, Math.round((fiveQState.secsLeft / Math.max(1, fiveQState.secPerQ)) * 100));
    const urgent = fiveQState.secsLeft <= 10;

    ov.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 22px; background:rgba(15,23,42,0.96); border-bottom:1px solid rgba(148,163,184,0.3);">
        <div style="display:flex; align-items:center; gap:12px;">
          <strong style="font-size:1.05rem;">⏱️ 5 QUESTIONS / 5 MINUTES</strong>
          <span style="background:#f59e0b; color:#0f172a; padding:3px 12px; border-radius:999px; font-weight:900; font-size:0.86rem;">Question ${fiveQState.idx + 1} / ${fiveQState.questions.length}</span>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button type="button" class="btn btn-ghost" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('fiveQStageTxt'), this)">🔊 Lire</button>
          <button type="button" class="btn btn-ghost" onclick="fiveQTogglePause()">${fiveQState.paused ? '▶️ Reprendre' : '⏸️ Pause'}</button>
          <button type="button" class="btn btn-ghost" onclick="fiveQNextNow()">⏭️ ${fiveQState.idx < 4 ? 'Suivante' : 'Corrigé'}</button>
          <button type="button" class="btn btn-ghost" onclick="closeFiveQOverlay()">✕ Quitter</button>
        </div>
      </div>

      <div style="height:10px; background:rgba(255,255,255,0.14); width:100%;">
        <div style="height:100%; width:${pct}%; background:${urgent ? '#ef4444' : 'linear-gradient(90deg,#38bdf8,#4ade80)'}; transition:width 0.9s linear;"></div>
      </div>

      <div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:26px 36px; gap:20px;">
        <div style="font-family:monospace; font-size:clamp(2.4rem, 5vw, 3.6rem); font-weight:900; padding:6px 26px; border-radius:16px; background:${urgent ? '#dc2626' : '#1e293b'}; color:#ffffff; border:2px solid ${urgent ? '#fca5a5' : '#475569'};">
          ⏱️ ${String(Math.floor(fiveQState.secsLeft / 60)).padStart(2, '0')}:${String(fiveQState.secsLeft % 60).padStart(2, '0')}
        </div>
        <div style="width:100%; max-width:1020px; background:#ffffff; color:#0f172a; border-radius:22px; padding:32px 36px; box-shadow:0 24px 60px rgba(0,0,0,0.45); text-align:center;">
          <div style="font-size:0.9rem; font-weight:900; color:#4f46e5; text-transform:uppercase; margin-bottom:10px;">${esc(q.cat)}</div>
          <div id="fiveQStageTxt" style="font-size:clamp(1.5rem, 3.2vw, 2.3rem); font-weight:900; line-height:1.45;">${q.question}</div>
        </div>
      </div>`;
  }

  function renderFiveQSetupModal() {
    const body = document.getElementById('fiveQModalBody');
    if (!body) return;
    const chapters = getChapters();
    body.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:11px;">
        <div style="font-size:0.86rem; font-weight:700; color:var(--text-secondary);">
          Enchaîne automatiquement <strong>5 questions flash</strong> en plein écran au début du cours, puis affiche la <strong>diapo récapitulative des 5 réponses</strong> pour corriger les ardoises en 30 secondes.
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; font-weight:800; font-size:0.86rem;">
          <span>⏱️ Temps par question :</span>
          ${[30, 45, 60].map(s => `<button type="button" class="btn ${fiveQState.secPerQ === s ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px;" onclick="fiveQSetSec(${s})">${s} sec</button>`).join('')}
        </div>
        <div>
          <div style="font-size:0.82rem; font-weight:900; margin-bottom:6px;">📚 Thèmes (${fiveQState.selectedIds.length ? fiveQState.selectedIds.length + '/3 chapitres choisis' : '🔀 Mix automatique sur tout le programme 4e'}) :</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(205px, 1fr)); gap:6px; max-height:220px; overflow-y:auto; padding:4px;">
            ${chapters.map(ch => {
              const on = fiveQState.selectedIds.includes(ch.id);
              return `<button type="button" onclick="toggleFiveQChapter('${ch.id}')" style="text-align:left; padding:6px 9px; border-radius:9px; border:1.5px solid ${on ? '#4f46e5' : 'var(--border-color)'}; background:${on ? '#eef2ff' : 'var(--bg-subtle)'}; color:${on ? '#1e1b4b' : 'var(--text-main)'}; font-weight:800; font-size:0.78rem; cursor:pointer; font-family:inherit;">${on ? '✅' : '⬜'} ${esc(ch.tag)} — ${esc(ch.title)}</button>`;
            }).join('')}
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:10px 20px; font-size:0.95rem;" onclick="launchFiveQRitual()">🚀 Lancer le 5 Questions / 5 Minutes (Plein écran)</button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 4. 📈 « MON BILAN DE PROGRÈS » IMPRIMABLE (PORTAIL ÉLÈVES — A4 PROPRE)
   * ======================================================================== */
  function collectStudentReportData() {
    const exList = (typeof EXERCICEURS !== 'undefined' && Array.isArray(EXERCICEURS)) ? EXERCICEURS : [];
    const readStats = (id) => (typeof window.readLocalExStats === 'function') ? window.readLocalExStats(id) : { xp: 0, bestScore: 0 };

    let totalXp = 0;
    const rows = exList.map(ex => {
      const s = readStats(ex.id);
      totalXp += s.xp;
      return { title: ex.title || ex.id, xp: s.xp, best: s.bestScore };
    });

    const bonusModules = [
      { id: 'ex_automatismes_4e', title: '⚡ Automatismes 4e' },
      { id: 'ex_dnb_auto', title: '🎓 Épreuve DNB /6' },
      { id: 'ex_ds_blanc_4e', title: '📝 DS Blanc Express (/20)' },
      { id: 'ex_vrai_faux_4e', title: '⚡ Vrai ou Faux Éclair' },
      { id: 'ex_tache_complexe_4e', title: '🧩 Tâches Complexes Guidées' },
      { id: 'ex_balance_eq_4e', title: '⚖️ Balance d’Équations' },
      { id: 'ex_copie_eleve_4e', title: '🔍 Copie d’Élève (Erreurs)' }
    ];
    const bonusRows = bonusModules.map(b => {
      const s = readStats(b.id);
      totalXp += s.xp;
      return { title: b.title, xp: s.xp, best: s.bestScore };
    });

    let fcMastered = 0;
    try {
      const m = JSON.parse(localStorage.getItem('ph_maths4e_fc_mastery_v1') || '{}') || {};
      fcMastered = Object.values(m).filter(v => v === 3).length;
    } catch (e) {}

    let errPending = 0;
    try {
      const arr = JSON.parse(localStorage.getItem('ph_maths4e_error_notebook_v1') || '[]') || [];
      errPending = Array.isArray(arr) ? arr.length : 0;
    } catch (e) {}

    const rank = (typeof window.getRankFromXp === 'function') ? window.getRankFromXp(totalXp) : 'Apprenti 4e';
    const doneEx = rows.filter(r => r.xp > 0 || r.best > 0).length;
    const adv = (typeof window.getAdventureSummary === 'function') ? window.getAdventureSummary() : { totalStars: 0, maxStars: 57, badgesUnlocked: 0, totalBadges: 12 };
    return { totalXp, rank, doneEx, totalEx: rows.length, rows, bonusRows, fcMastered, errPending, adv };
  }

  function openStudentProgressReport() {
    let ov = document.getElementById('stuReportOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'stuReportOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:360; background:rgba(15,23,42,0.72); align-items:center; justify-content:center; padding:16px;';
      document.body.appendChild(ov);
    }
    const d = collectStudentReportData();
    ov.style.display = 'flex';
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:780px; width:100%; max-height:88vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.4); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📈 Mon Bilan de Progrès — Maths 4<sup>e</sup></strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeStudentProgressReport()">✕ Fermer</button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:8px;">
          <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:11px; padding:10px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#4338ca;">RANG ACTUEL</div>
            <div style="font-size:1rem; font-weight:900; color:#1e1b4b; margin-top:3px;">${esc(d.rank)}</div>
          </div>
          <div style="background:#fef3c7; border:1.5px solid #fcd34d; border-radius:11px; padding:10px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#92400e;">EXPÉRIENCE</div>
            <div style="font-size:1.15rem; font-weight:900; color:#78350f; margin-top:3px;">⭐ ${d.totalXp} XP</div>
          </div>
          <div style="background:#dcfce7; border:1.5px solid #86efac; border-radius:11px; padding:10px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#166534;">EXERCISEURS</div>
            <div style="font-size:1.15rem; font-weight:900; color:#14532d; margin-top:3px;">${d.doneEx} / ${d.totalEx}</div>
          </div>
          <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:11px; padding:10px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; color:#475569;">FLASHCARDS / ERREURS</div>
            <div style="font-size:0.95rem; font-weight:900; color:#0f172a; margin-top:3px;">🧠 ${d.fcMastered} • 📓 ${d.errPending}</div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; font-size:0.84rem;">
          <div style="border:1.5px solid #e2e8f0; border-radius:12px; padding:10px 12px;">
            <strong style="color:#1e3a8a;">🎮 Mes Exerciseurs</strong>
            <div style="margin-top:6px; display:flex; flex-direction:column; gap:4px;">
              ${d.rows.map(r => `<div style="display:flex; justify-content:space-between;"><span>${esc(r.title)}</span><strong>${r.best ? r.best + ' %' : '—'}</strong></div>`).join('')}
            </div>
          </div>
          <div style="border:1.5px solid #e2e8f0; border-radius:12px; padding:10px 12px;">
            <strong style="color:#1e3a8a;">👑 Mes Défis &amp; Ateliers</strong>
            <div style="margin-top:6px; display:flex; flex-direction:column; gap:4px;">
              ${d.bonusRows.map(r => `<div style="display:flex; justify-content:space-between;"><span>${esc(r.title)}</span><strong>${r.xp > 0 ? r.xp + ' XP' : '—'}</strong></div>`).join('')}
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px;" onclick="printStudentProgressReport()">🖨️ Imprimer mon bilan (A4 — Cahier / Parents)</button>
        </div>
      </div>`;
  }

  function closeStudentProgressReport() {
    const ov = document.getElementById('stuReportOverlay');
    if (ov) ov.style.display = 'none';
  }

  function printStudentProgressReport() {
    const d = collectStudentReportData();
    const today = new Date().toLocaleDateString('fr-FR');
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Mon Bilan de Progrès — Maths 4e</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 12mm; font-size: 10pt; line-height: 1.4; }
        .hdr { background: linear-gradient(135deg,#0f172a,#1e3a8a); color:#fff; border-radius: 12px; padding: 12px 16px; display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px; }
        .kpi { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; margin-bottom: 12px; }
        .kpi-card { background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:9px; padding:8px; text-align:center; }
        table { width:100%; border-collapse:collapse; margin-bottom: 12px; font-size:9.2pt; }
        th, td { border:1.3px solid #334155; padding:5px 8px; text-align:left; }
        th { background:#e2e8f0; font-weight:900; }
        .sign { display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-top:14px; }
        .sign-box { border:1.3px dashed #64748b; border-radius:9px; padding:10px; min-height:58px; font-size:8.8pt; color:#475569; }
        .no-print { text-align:right; margin-bottom:10px; }
        @media print { .no-print { display:none !important; } }
      </style></head><body>
      <div class="no-print"><button onclick="window.print()" style="padding:8px 16px; font-weight:900; background:#2563eb; color:#fff; border:none; border-radius:8px; cursor:pointer;">🖨️ Imprimer / Enregistrer en PDF</button></div>
      <div class="hdr">
        <div>
          <div style="font-size:14pt; font-weight:900;">📈 Mon Bilan de Progrès — Mathématiques 4<sup>e</sup></div>
          <div style="font-size:9pt; color:#cbd5e1;">Collège Paul Hermann • Édité le ${esc(today)}</div>
        </div>
        <div style="background:#f59e0b; color:#0f172a; font-weight:900; padding:4px 12px; border-radius:999px; font-size:9pt;">${esc(d.rank)}</div>
      </div>
      <div style="margin-bottom:10px; font-weight:800;">👤 Prénom &amp; Nom : _______________________________ &nbsp;&nbsp; 🏫 Classe : 4<sup>e</sup> ___</div>
      <div class="kpi">
        <div class="kpi-card"><div style="font-size:7.8pt; color:#475569; font-weight:800;">XP CUMULÉS</div><div style="font-size:13pt; font-weight:900;">⭐ ${d.totalXp}</div></div>
        <div class="kpi-card"><div style="font-size:7.8pt; color:#475569; font-weight:800;">EXERCISEURS</div><div style="font-size:13pt; font-weight:900;">${d.doneEx} / ${d.totalEx}</div></div>
        <div class="kpi-card"><div style="font-size:7.8pt; color:#475569; font-weight:800;">FLASHCARDS MAÎTRISÉES</div><div style="font-size:13pt; font-weight:900;">🧠 ${d.fcMastered}</div></div>
        <div class="kpi-card"><div style="font-size:7.8pt; color:#475569; font-weight:800;">CARTE AVENTURE &amp; BADGES</div><div style="font-size:11.5pt; font-weight:900;">⭐ ${d.adv.totalStars}/${d.adv.maxStars} • 🏅 ${d.adv.badgesUnlocked}/${d.adv.totalBadges}</div></div>
      </div>
      <table>
        <thead><tr><th>🎮 Exerciseurs interactifs 4e</th><th style="width:90px; text-align:center;">XP</th><th style="width:120px; text-align:center;">Meilleur score</th></tr></thead>
        <tbody>${d.rows.map(r => `<tr><td>${esc(r.title)}</td><td style="text-align:center;">${r.xp}</td><td style="text-align:center; font-weight:800;">${r.best ? r.best + ' %' : 'À démarrer'}</td></tr>`).join('')}</tbody>
      </table>
      <table>
        <thead><tr><th>👑 Défis &amp; Ateliers d’autonomie</th><th style="width:90px; text-align:center;">XP</th><th style="width:120px; text-align:center;">Meilleur score</th></tr></thead>
        <tbody>${d.bonusRows.map(r => `<tr><td>${esc(r.title)}</td><td style="text-align:center;">${r.xp}</td><td style="text-align:center; font-weight:800;">${r.best ? r.best + ' %' : 'À démarrer'}</td></tr>`).join('')}</tbody>
      </table>
      <div class="sign">
        <div class="sign-box"><strong>Signature des parents :</strong></div>
        <div class="sign-box"><strong>Mot / Visa du professeur :</strong></div>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=900,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (fiveQState.running) closeFiveQOverlay();
      closeStudentProgressReport();
    }
  });

  // Auto-registration in Ctrl+K Command Palette (no more editing v145_modules.js in future!)
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_bal',   cat: '⚖️ Atelier', icon: '⚖️', label: 'Balance d’Équations interactive (TBI)', kw: 'balance equation resoudre membre x', run: openBalanceEqModal });
    window.registerCmdTool({ id: 'tool_cerr',  cat: '🔍 Rituel',  icon: '🔍', label: 'Copie d’Élève : Trouve la ligne fausse (12)', kw: 'copie eleve erreur ligne fausse corriger', run: openCopyErrModal });
    window.registerCmdTool({ id: 'tool_fiveq', cat: '⏱️ Rituel',  icon: '⏱️', label: '5 Questions / 5 Minutes enchaînées (Plein écran TBI)', kw: '5 questions 5 minutes chrono auto debut heure', run: openFiveQSetupModal });
  }

  // Expose minimal clean API on window
  window.openBalanceEqModal = openBalanceEqModal;
  window.closeBalanceEqModal = closeBalanceEqModal;
  window.startBalanceEq = startBalanceEq;
  window.newBalanceEq = newBalanceEq;
  window.applyBalanceOp = applyBalanceOp;
  window.copyBalCode = copyBalCode;

  window.openCopyErrModal = openCopyErrModal;
  window.closeCopyErrModal = closeCopyErrModal;
  window.startCopyErr = startCopyErr;
  window.pickCopyErrLine = pickCopyErrLine;
  window.pickCopyErrWhy = pickCopyErrWhy;
  window.nextCopyErrItem = nextCopyErrItem;
  window.copyErrCode = copyErrCode;

  window.openFiveQSetupModal = openFiveQSetupModal;
  window.closeFiveQSetupModal = closeFiveQSetupModal;
  window.toggleFiveQChapter = toggleFiveQChapter;
  window.fiveQSetSec = (s) => { fiveQState.secPerQ = s; renderFiveQSetupModal(); };
  window.launchFiveQRitual = launchFiveQRitual;
  window.closeFiveQOverlay = closeFiveQOverlay;
  window.fiveQTogglePause = () => { fiveQState.paused = !fiveQState.paused; renderFiveQOverlay(); };
  window.fiveQNextNow = () => {
    if (fiveQState.idx < fiveQState.questions.length - 1) {
      fiveQState.idx++;
      fiveQState.secsLeft = fiveQState.secPerQ;
    } else {
      fiveQState.showSummary = true;
      stopFiveQTimer();
    }
    renderFiveQOverlay();
  };

  window.openStudentProgressReport = openStudentProgressReport;
  window.closeStudentProgressReport = closeStudentProgressReport;
  window.printStudentProgressReport = printStudentProgressReport;
})();
