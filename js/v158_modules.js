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
    if (typeof window.openManipLab === 'function') {
      window.openManipLab('eqbal');
      return;
    }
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
      id: 'err_dist', theme: '🔤 Calcul littéral', student: 'Copie de Lina (4e)',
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
      id: 'err_pct', theme: '🏷️ Pourcentages & Durées', student: 'Copie de Lucas (4e)',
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
      id: 'err_carre', theme: '± Relatifs', student: 'Copie de Maëlys (4e)',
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
      id: 'err_duree', theme: '🏷️ Pourcentages & Durées', student: 'Copie de Noa (4e)',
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
      id: 'err_cos', theme: '📐 Thalès & Cosinus', student: 'Copie de Ethan (4e)',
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
    },
    {
      id: 'err_pyth2', theme: '📐 Pythagore', student: 'Copie de Kylian (4e)',
      prompt: 'Dans DEF rectangle en D, DF = 5 cm et EF = 13 cm. Calculer DE.',
      lines: [
        'DEF est rectangle en D, donc [EF] est l’hypoténuse.',
        'D’après le théorème de Pythagore : DE² = EF² + DF².',
        'DE² = 13² + 5² = 169 + 25 = 194.',
        'DE = √194 ≈ 13,9 cm.'
      ],
      errLine: 1,
      whyOpts: [
        'On connaît l’hypoténuse EF : pour trouver un côté de l’angle droit, on doit SOUSTRAIRE (DE² = EF² − DF²).',
        'L’hypoténuse est [DF].',
        '13² vaut 26.'
      ],
      okWhy: 0,
      correction: 'EF² = DE² + DF² donc DE² = 13² − 5² = 169 − 25 = 144, d’où DE = √144 = 12 cm.'
    },
    {
      id: 'err_pyth3', theme: '📐 Pythagore', student: 'Copie de Jade (4e)',
      prompt: 'Dans IJK, IJ = 6 cm, IK = 8 cm et JK = 10 cm. Le triangle IJK est-il rectangle ?',
      lines: [
        'Le plus grand côté est [JK].',
        'D’après le théorème de Pythagore : JK² = IJ² + IK².',
        'JK² = 10² = 100 et IJ² + IK² = 6² + 8² = 36 + 64 = 100.',
        'Donc IJK est rectangle en I.'
      ],
      errLine: 1,
      whyOpts: [
        'On ne sait PAS encore que le triangle est rectangle : on doit calculer JK² et IJ² + IK² SÉPARÉMENT puis utiliser la réciproque.',
        '6² + 8² vaut 28.',
        'Le triangle est rectangle en J.'
      ],
      okWhy: 0,
      correction: 'D’une part JK² = 10² = 100 ; d’autre part IJ² + IK² = 6² + 8² = 100. Comme JK² = IJ² + IK², d’après la réciproque de Pythagore, IJK est rectangle en I.'
    },
    {
      id: 'err_rel2', theme: '± Relatifs', student: 'Copie de Gabriel (4e)',
      prompt: 'Calculer B = −4 + 3 × (−5).',
      lines: [
        'B = −4 + 3 × (−5)',
        'B = −1 × (−5)',
        'B = +5'
      ],
      errLine: 1,
      whyOpts: [
        'La multiplication est PRIORITAIRE sur l’addition : il faut d’abord calculer 3 × (−5) = −15.',
        '−4 + 3 vaut −7.',
        '(−1) × (−5) vaut −5.'
      ],
      okWhy: 0,
      correction: 'B = −4 + (−15) = −19.'
    },
    {
      id: 'err_rel3', theme: '± Relatifs', student: 'Copie de Sofia (4e)',
      prompt: 'Calculer C = (−2) × (−3) × (−4).',
      lines: [
        'Il n’y a que des nombres négatifs multipliés entre eux.',
        'Moins par moins fait plus, donc le produit est positif.',
        'C = +(2 × 3 × 4) = +24.'
      ],
      errLine: 1,
      whyOpts: [
        'Il y a 3 facteurs négatifs (nombre IMPAIR) : le produit final est donc NÉGATIF (−24).',
        '2 × 3 × 4 vaut 18.',
        'On doit additionner les nombres.'
      ],
      okWhy: 0,
      correction: '3 facteurs négatifs (impair) → signe −. C = −(2 × 3 × 4) = −24.'
    },
    {
      id: 'err_rel4', theme: '± Relatifs', student: 'Copie de Rayan (4e)',
      prompt: 'Calculer D = 8 − (−5).',
      lines: [
        'D = 8 − (−5)',
        'D = 8 − 5',
        'D = 3'
      ],
      errLine: 1,
      whyOpts: [
        'Soustraire un nombre négatif revient à AJOUTER son opposé : 8 − (−5) = 8 + 5 = 13.',
        '8 − 5 vaut −3.',
        'Il faut multiplier 8 par −5.'
      ],
      okWhy: 0,
      correction: 'D = 8 + (+5) = 13.'
    },
    {
      id: 'err_frac2', theme: '🍰 Fractions', student: 'Copie de Aïcha (4e)',
      prompt: 'Calculer F = 2/3 × 4/5.',
      lines: [
        'Je mets sur le même dénominateur (15) :',
        'F = 10/15 × 12/15',
        'F = 120/15 = 8'
      ],
      errLine: 2,
      whyOpts: [
        'Pour multiplier deux fractions, on multiplie numérateurs entre eux ET dénominateurs entre eux (pas besoin de dénominateur commun !).',
        '10 × 12 vaut 22.',
        '2/3 ne vaut pas 10/15.'
      ],
      okWhy: 0,
      correction: 'F = (2 × 4)/(3 × 5) = 8/15.'
    },
    {
      id: 'err_frac3', theme: '🍰 Fractions', student: 'Copie de Nolan (4e)',
      prompt: 'Calculer G = 3/4 ÷ 2/5.',
      lines: [
        'Diviser par une fraction, c’est multiplier par son inverse.',
        'G = 4/3 × 2/5',
        'G = 8/15'
      ],
      errLine: 1,
      whyOpts: [
        'On doit prendre l’inverse de la DEUXIÈME fraction (2/5 → 5/2), jamais de la première !',
        '4 × 2 vaut 6.',
        'Il faut additionner 3/4 et 5/2.'
      ],
      okWhy: 0,
      correction: 'G = 3/4 × 5/2 = 15/8.'
    },
    {
      id: 'err_frac4', theme: '🍰 Fractions', student: 'Copie de Maël (4e)',
      prompt: 'Calculer H = 1/2 + 1/3 × 3/5.',
      lines: [
        'H = (1/2 + 1/3) × 3/5',
        'H = 5/6 × 3/5',
        'H = 15/30 = 1/2'
      ],
      errLine: 0,
      whyOpts: [
        'La multiplication est PRIORITAIRE : on doit d’abord calculer 1/3 × 3/5 = 1/5, puis ajouter 1/2.',
        '1/2 + 1/3 vaut 2/5.',
        '15/30 ne se simplifie pas.'
      ],
      okWhy: 0,
      correction: 'H = 1/2 + (1×3)/(3×5) = 1/2 + 1/5 = 5/10 + 2/10 = 7/10.'
    },
    {
      id: 'err_dist2', theme: '🔤 Calcul littéral', student: 'Copie de Bastien (4e)',
      prompt: 'Développer et réduire A = 3(x − 4) − 2(x − 5).',
      lines: [
        'A = 3x − 12 − 2x − 10',
        'A = (3x − 2x) + (−12 − 10)',
        'A = x − 22'
      ],
      errLine: 0,
      whyOpts: [
        'Attention au signe devant le 2e facteur : (−2) × (−5) = +10 (et non −10) !',
        '3 × (−4) vaut +12.',
        '3x − 2x vaut 1.'
      ],
      okWhy: 0,
      correction: 'A = 3x − 12 − 2x + 10 = x − 2.'
    },
    {
      id: 'err_lit2', theme: '🔤 Calcul littéral', student: 'Copie de Liam (4e)',
      prompt: 'Réduire l’expression B = 5x + 3.',
      lines: [
        'B = 5x + 3',
        'B = 8x'
      ],
      errLine: 1,
      whyOpts: [
        'On ne peut PAS additionner des termes en x et des nombres seuls : 5x + 3 est déjà réduit au maximum !',
        '5 + 3 vaut 15.',
        'Le résultat est 8x².'
      ],
      okWhy: 0,
      correction: '5x et 3 ne sont pas de la même famille : B = 5x + 3 ne peut pas se réduire davantage.'
    },
    {
      id: 'err_lit3', theme: '🔤 Calcul littéral', student: 'Copie de Chloé (4e)',
      prompt: 'Factoriser C = 6x + 6.',
      lines: [
        'Le facteur commun est 6.',
        'C = 6(x)',
        'C = 6x'
      ],
      errLine: 1,
      whyOpts: [
        '6 tout seul s’écrit 6 × 1 : il faut garder le « + 1 » dans la parenthèse → 6(x + 1).',
        'Le facteur commun est x.',
        '6x + 6 vaut 12x.'
      ],
      okWhy: 0,
      correction: 'C = 6 × x + 6 × 1 = 6(x + 1).'
    },
    {
      id: 'err_eq2', theme: '⚖️ Équations', student: 'Copie de Victor (4e)',
      prompt: 'Résoudre l’équation 4x = 12.',
      lines: [
        '4x = 12',
        'x = 12 − 4',
        'x = 8'
      ],
      errLine: 1,
      whyOpts: [
        'Entre 4 et x c’est une MULTIPLICATION : pour isoler x, on doit DIVISER par 4 (et non soustraire 4).',
        '12 − 4 vaut 6.',
        'Il faut multiplier par 4.'
      ],
      okWhy: 0,
      correction: '4x = 12 → x = 12 ÷ 4 = 3.'
    },
    {
      id: 'err_eq3', theme: '⚖️ Équations', student: 'Copie de Yanis (4e)',
      prompt: 'Résoudre 5x − 3 = 2x + 9.',
      lines: [
        'Je regroupe les x à gauche : 5x + 2x − 3 = 9',
        '7x = 12',
        'x = 12/7'
      ],
      errLine: 0,
      whyOpts: [
        'Pour éliminer 2x à droite, on doit SOUSTRAIRE 2x des deux côtés : 5x − 2x = 3x (et non 5x + 2x).',
        '9 + 3 vaut 6.',
        'On ne peut pas regrouper les x.'
      ],
      okWhy: 0,
      correction: '5x − 2x = 9 + 3 → 3x = 12 → x = 4.'
    },
    {
      id: 'err_pui2', theme: '🔟 Puissances', student: 'Copie de Sarah (4e)',
      prompt: 'Calculer P = 10³ × 10⁴.',
      lines: [
        'P = 10³ × 10⁴',
        'P = 10^(3 × 4)',
        'P = 10¹²'
      ],
      errLine: 1,
      whyOpts: [
        'Pour multiplier deux puissances de 10, on ADDITIONNE les exposants : 10^(3+4) = 10⁷ (on ne les multiplie pas !).',
        'Il faut faire 10 × 10 = 100.',
        '3 × 4 vaut 7.'
      ],
      okWhy: 0,
      correction: 'P = 10^(3 + 4) = 10⁷.'
    },
    {
      id: 'err_pui3', theme: '🔟 Puissances', student: 'Copie de Fatima (4e)',
      prompt: 'Écrire 45 000 en notation scientifique.',
      lines: [
        'Je repère le nombre 45 suivi de trois zéros.',
        '45 000 = 45 × 10³.',
        'C’est donc la notation scientifique.'
      ],
      errLine: 1,
      whyOpts: [
        'En notation scientifique a × 10ⁿ, le nombre a doit être compris entre 1 et 10 (strictement inférieur à 10) : ici 4,5 × 10⁴.',
        'Il y a quatre zéros dans 45 000.',
        'L’exposant doit être négatif.'
      ],
      okWhy: 0,
      correction: '45 000 = 4,5 × 10⁴ (car 1 ≤ 4,5 < 10).'
    },
    {
      id: 'err_pui4', theme: '🔟 Puissances', student: 'Copie de Dylan (4e)',
      prompt: 'Calculer Q = 10⁻².',
      lines: [
        'L’exposant est négatif (−2).',
        'Donc 10⁻² = −100.'
      ],
      errLine: 1,
      whyOpts: [
        'Un exposant négatif ne rend PAS le nombre négatif : 10⁻² = 1/10² = 1/100 = 0,01.',
        '10⁻² vaut −20.',
        '10⁻² vaut 0,1.'
      ],
      okWhy: 0,
      correction: '10⁻² = 1/100 = 0,01 (positif et inférieur à 1).'
    },
    {
      id: 'err_pct2', theme: '🏷️ Pourcentages & Durées', student: 'Copie de Inès (4e)',
      prompt: 'Une veste à 80 € est soldée à −25 %. Quel est son nouveau prix ?',
      lines: [
        'Réduction : 80 × 25 ÷ 100 = 20 €.',
        'Le nouveau prix de la veste est donc 20 €.'
      ],
      errLine: 1,
      whyOpts: [
        '20 € est le montant de la RÉDUCTION : il faut ensuite la soustraire au prix initial (80 − 20 = 60 €).',
        '25 % de 80 € vaut 25 €.',
        'Il faut ajouter 20 €.'
      ],
      okWhy: 0,
      correction: 'Réduction = 20 €, donc nouveau prix = 80 − 20 = 60 €.'
    },
    {
      id: 'err_duree2', theme: '🏷️ Pourcentages & Durées', student: 'Copie de Enzo (4e)',
      prompt: 'Un coureur parcourt 15 km en 1 h 30 min. Quelle est sa vitesse moyenne en km/h ?',
      lines: [
        '1 h 30 min s’écrit 1,30 h.',
        'v = d ÷ t = 15 ÷ 1,30 ≈ 11,5 km/h.'
      ],
      errLine: 0,
      whyOpts: [
        'Une heure vaut 60 minutes (pas 100) ! 30 min = 0,5 h, donc 1 h 30 min = 1,5 h.',
        'La formule de la vitesse est d × t.',
        '15 ÷ 1,5 vaut 12.'
      ],
      okWhy: 0,
      correction: '1 h 30 min = 1,5 h, donc v = 15 ÷ 1,5 = 10 km/h.'
    },
    {
      id: 'err_cos2', theme: '📐 Thalès & Cosinus', student: 'Copie de Théo (4e)',
      prompt: 'Dans ABC rectangle en A, AB = 5 cm et BC = 10 cm. Calculer cos(B̂).',
      lines: [
        'Le côté adjacent à B̂ est AB = 5 cm et l’hypoténuse est BC = 10 cm.',
        'cos(B̂) = BC ÷ AB = 10 ÷ 5 = 2.'
      ],
      errLine: 1,
      whyOpts: [
        'CAH = Adjacent ÷ Hypoténuse (et un cosinus est TOUJOURS compris entre 0 et 1, jamais égal à 2 !).',
        'L’hypoténuse est AB.',
        '10 ÷ 5 vaut 0,5.'
      ],
      okWhy: 0,
      correction: 'cos(B̂) = AB ÷ BC = 5 ÷ 10 = 0,5 (donc B̂ = 60°).'
    },
    {
      id: 'err_thales1', theme: '📐 Thalès & Cosinus', student: 'Copie de Lina (4e)',
      prompt: 'Dans ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). AM = 3, AB = 6, MN = 4. Calculer BC.',
      lines: [
        'D’après le théorème de Thalès : AM / AB = BC / MN.',
        '3 / 6 = BC / 4.',
        'BC = (3 × 4) ÷ 6 = 2 cm.'
      ],
      errLine: 0,
      whyOpts: [
        'Le 3e rapport est inversé ! On doit garder Petit / Grand partout : AM / AB = MN / BC (et BC doit être plus grand que MN).',
        '(3 × 4) ÷ 6 vaut 8.',
        'Il faut utiliser Pythagore.'
      ],
      okWhy: 0,
      correction: 'AM / AB = MN / BC → 3 / 6 = 4 / BC → BC = (6 × 4) ÷ 3 = 8 cm.'
    },
    {
      id: 'err_vol2', theme: '🧊 Volumes', student: 'Copie de Yasmine (4e)',
      prompt: 'Calculer le volume d’un cône de rayon 3 cm et de hauteur 10 cm (π ≈ 3,14).',
      lines: [
        'Aire de la base : π × r² = 3,14 × 3² = 28,26 cm².',
        'Volume du cône : V = Aire base × hauteur = 28,26 × 10 = 282,6 cm³.'
      ],
      errLine: 1,
      whyOpts: [
        'Pour un CÔNE ou une PYRAMIDE, il faut toujours DIVISER PAR 3 : V = (Aire base × h) ÷ 3 !',
        'L’aire du disque est 2 × π × r.',
        '3² vaut 6.'
      ],
      okWhy: 0,
      correction: 'V = (28,26 × 10) ÷ 3 = 94,2 cm³.'
    },
    {
      id: 'err_vol3', theme: '🧊 Volumes', student: 'Copie de Lucas (4e)',
      prompt: 'Convertir 2,5 m³ en litres.',
      lines: [
        'Je sais que 1 m = 100 cm.',
        'Donc 2,5 m³ = 250 L.'
      ],
      errLine: 1,
      whyOpts: [
        '1 m³ = 1 000 dm³ = 1 000 L (en volume, on multiplie par 1 000 à chaque unité, pas par 100).',
        '1 m³ = 10 L.',
        '2,5 × 100 vaut 25.'
      ],
      okWhy: 0,
      correction: '1 m³ = 1 000 L, donc 2,5 m³ = 2,5 × 1 000 = 2 500 L.'
    },
    {
      id: 'err_stat1', theme: '📊 Stats & Probas', student: 'Copie de Maëlys (4e)',
      prompt: 'Déterminer la médiane de la série : 14 ; 8 ; 19 ; 10 ; 12.',
      lines: [
        'Il y a 5 valeurs dans la série.',
        'La valeur du milieu est la 3e valeur, donc la médiane est 19.'
      ],
      errLine: 1,
      whyOpts: [
        'Avant de chercher le milieu, il faut TOUJOURS ranger la série dans l’ordre croissant : 8 ; 10 ; 12 ; 14 ; 19 → médiane = 12.',
        'Il faut faire la moyenne des 5 notes.',
        'La médiane est 19 − 8 = 11.'
      ],
      okWhy: 0,
      correction: 'Série rangée : 8 ; 10 ; 12 ; 14 ; 19. La valeur centrale (3e) est 12.'
    },
    {
      id: 'err_proba1', theme: '📊 Stats & Probas', student: 'Copie de Noa (4e)',
      prompt: 'Un sac contient 3 billes rouges et 5 billes bleues. Quelle est la probabilité de tirer une bille rouge ?',
      lines: [
        'Il y a 3 billes rouges et 5 billes bleues.',
        'La probabilité de tirer une rouge est donc 3/5.'
      ],
      errLine: 1,
      whyOpts: [
        'Le dénominateur doit être le nombre TOTAL de billes (3 + 5 = 8), pas le nombre de billes bleues !',
        'La probabilité est 5/3.',
        'La probabilité est 3/15.'
      ],
      okWhy: 0,
      correction: 'Total = 3 + 5 = 8 billes, donc P(rouge) = 3/8.'
    }
  ];

  const copyErrState = {
    isStudent: false,
    targetId: 'copyErrModalBody',
    themeFilter: 'all',
    activeList: [],
    idx: 0,
    phase: 'line', // line | why | done_item | summary
    pickedLine: -1,
    pickedWhy: -1,
    score: 0,
    valCode: ''
  };

  function getCopyErrThemes() {
    return Array.from(new Set(COPY_ERR_BANK_4E.map(it => it.theme)));
  }

  function buildCopyErrList(themeFilter, doShuffle) {
    let list = (themeFilter && themeFilter !== 'all')
      ? COPY_ERR_BANK_4E.filter(it => it.theme === themeFilter)
      : COPY_ERR_BANK_4E.slice();
    if (!list.length) list = COPY_ERR_BANK_4E.slice();
    if (doShuffle) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    return list;
  }

  function fmtCopyErrMath(s) {
    const safe = esc(s);
    return (typeof window.formatFractionsInHtml === 'function') ? window.formatFractionsInHtml(safe) : safe;
  }

  function startCopyErr(isStudent, targetId, themeFilter, doShuffle) {
    copyErrState.isStudent = !!isStudent;
    copyErrState.targetId = targetId || (isStudent ? 'stuCopyErrWrap' : 'copyErrModalBody');
    if (themeFilter !== undefined) copyErrState.themeFilter = themeFilter;
    copyErrState.activeList = buildCopyErrList(copyErrState.themeFilter, !!doShuffle);
    copyErrState.idx = 0;
    copyErrState.phase = 'line';
    copyErrState.pickedLine = -1;
    copyErrState.pickedWhy = -1;
    copyErrState.score = 0;
    copyErrState.valCode = '';
    renderCopyErrUI();
  }

  function openCopyErrModal() {
    startCopyErr(false, 'copyErrModalBody', copyErrState.themeFilter || 'all', false);
    const m = document.getElementById('copyErrModal');
    if (m) m.classList.add('open');
  }
  function closeCopyErrModal() {
    const m = document.getElementById('copyErrModal');
    if (m) m.classList.remove('open');
  }

  function setCopyErrTheme(themeVal) {
    startCopyErr(copyErrState.isStudent, copyErrState.targetId, themeVal || 'all', false);
  }

  function shuffleCopyErrList() {
    startCopyErr(copyErrState.isStudent, copyErrState.targetId, copyErrState.themeFilter || 'all', true);
  }

  function pickCopyErrLine(lineIdx) {
    if (copyErrState.phase !== 'line') return;
    const item = copyErrState.activeList[copyErrState.idx];
    if (!item) return;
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
    const item = copyErrState.activeList[copyErrState.idx];
    if (!item) return;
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
    const total = copyErrState.activeList.length;
    if (copyErrState.idx < total - 1) {
      copyErrState.idx++;
      copyErrState.phase = 'line';
      copyErrState.pickedLine = -1;
      copyErrState.pickedWhy = -1;
    } else {
      copyErrState.phase = 'summary';
      if (copyErrState.isStudent && total > 0) {
        const pct = Math.round((copyErrState.score / total) * 100);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_copie_eleve_4e', copyErrState.score * 6 + 15, pct);
        if (typeof window.buildAutoValidationCode === 'function') copyErrState.valCode = window.buildAutoValidationCode(copyErrState.score, total, 'ERR');
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
        if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
        if (typeof window.renderCoachRattrapage === 'function') window.renderCoachRattrapage();
      }
    }
    renderCopyErrUI();
  }

  function copyErrCode() {
    if (!copyErrState.valCode) return;
    const total = copyErrState.activeList.length || COPY_ERR_BANK_4E.length;
    const txt = `🔍 Copie d’Élève 4e : ${copyErrState.score}/${total} — Code : ${copyErrState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyErrCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderCopyErrUI() {
    const box = document.getElementById(copyErrState.targetId);
    if (!box) return;
    if (!copyErrState.activeList.length) copyErrState.activeList = buildCopyErrList(copyErrState.themeFilter, false);
    const total = copyErrState.activeList.length;
    const themes = getCopyErrThemes();

    const filterBarHtml = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:8px 12px;">
        <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap; flex:1;">
          <strong style="font-size:0.8rem; color:#334155;">🎯 Notion :</strong>
          <select class="${copyErrState.isStudent ? 'auto-select' : 'hub-select'}" style="flex:1; min-width:190px; max-width:300px; font-weight:800;" onchange="setCopyErrTheme(this.value)">
            <option value="all" ${copyErrState.themeFilter === 'all' ? 'selected' : ''}>📚 Tous les thèmes (${COPY_ERR_BANK_4E.length} copies)</option>
            ${themes.map(th => {
              const cnt = COPY_ERR_BANK_4E.filter(it => it.theme === th).length;
              return `<option value="${esc(th)}" ${copyErrState.themeFilter === th ? 'selected' : ''}>${esc(th)} (${cnt})</option>`;
            }).join('')}
          </select>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="shuffleCopyErrList()" title="Mélanger l’ordre des copies">🔀 Mélanger</button>
      </div>`;

    if (copyErrState.phase === 'summary') {
      const pct = total ? Math.round((copyErrState.score / total) * 100) : 0;
      box.innerHTML = `
        ${filterBarHtml}
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.4rem;">🔍🏆</div>
          <div style="font-size:1.3rem; font-weight:900; color:#1e1b4b;">Œil de Correcteur : ${copyErrState.score} / ${total} (${pct} %)</div>
          ${copyErrState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(copyErrState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyErrCode" onclick="copyErrCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <button type="button" class="btn btn-primary" onclick="startCopyErr(${copyErrState.isStudent}, '${copyErrState.targetId}', '${esc(copyErrState.themeFilter)}', true)">🔄 Recommencer (${total} copies)</button>
        </div>`;
      return;
    }

    const item = copyErrState.activeList[copyErrState.idx];
    const wrongLineAlert = (copyErrState.phase === 'line' && copyErrState.pickedLine !== -1 && copyErrState.pickedLine !== item.errLine);

    box.innerHTML = `
      ${filterBarHtml}
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill">🔍 Copie ${copyErrState.idx + 1} / ${total} • ${esc(item.theme)}</span>
        <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${copyErrState.score}</span>
      </div>

      <div style="background:#fffbeb; border:1.5px solid #f59e0b; border-radius:12px; padding:10px 14px; font-weight:800; color:#78350f; font-size:0.94rem;">
        📝 Énoncé : ${fmtCopyErrMath(item.prompt)}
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
                <span>${fmtCopyErrMath(ln)}</span>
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
              ${String.fromCharCode(65 + j)}. ${fmtCopyErrMath(opt)}
            </button>`).join('')}
        </div>` : ''}

      ${copyErrState.phase === 'done_item' ? `
        <div style="background:${copyErrState.pickedWhy === item.okWhy ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${copyErrState.pickedWhy === item.okWhy ? '#16a34a' : '#dc2626'}; border-radius:14px; padding:13px 15px; display:flex; flex-direction:column; gap:8px;">
          <div style="font-weight:900; color:${copyErrState.pickedWhy === item.okWhy ? '#14532d' : '#991b1b'};">
            ${copyErrState.pickedWhy === item.okWhy ? '🎉 Excellente analyse !' : '💡 Explication attendue :'} ${fmtCopyErrMath(item.whyOpts[item.okWhy])}
          </div>
          <div style="background:#ffffff; border:1.5px solid #16a34a; border-radius:9px; padding:9px 12px; color:#14532d; font-weight:800; font-size:0.9rem;">
            ✅ <strong>Rédaction corrigée :</strong> ${fmtCopyErrMath(item.correction)}
          </div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="btn btn-primary" onclick="nextCopyErrItem()">${copyErrState.idx < total - 1 ? 'Copie suivante →' : 'Voir le bilan 🏆'}</button>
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
    window.registerCmdTool({ id: 'tool_cerr',  cat: '🔍 Rituel',  icon: '🔍', label: 'Copie d’Élève : Trouve la ligne fausse (36 • par thème)', kw: 'copie eleve erreur ligne fausse corriger', run: openCopyErrModal });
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
  window.setCopyErrTheme = setCopyErrTheme;
  window.shuffleCopyErrList = shuffleCopyErrList;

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
