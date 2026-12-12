/* ==========================================================================
 * MODULES DIDACTIQUES v146 (IIFE ISOLÉE) — Portail Élèves 4e (Paul Hermann)
 *   1. 🎯 Atelier « Pièges Classiques 4e » (12 QCM à feedback diagnostique ciblé)
 *   2. 🪜 Escalier de Réussite (3 Paliers : Socle / Attendu 4e / Expert Brevet)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  /* ========================================================================
   * 1. 🎯 ATELIER « PIÈGES CLASSIQUES 4e » (12 DIAGNOSTICS CIBLÉS PAR ERREUR)
   * ======================================================================== */
  const DIAG_BANK_4E = [
    {
      id: 'd1', chId: 'relatifs', cat: '± Relatifs', q: 'Combien vaut −5² ?',
      opts: [
        { txt: '25',  ok: false, fb: '⚠️ Tu as calculé (−5)². Sans parenthèses, le carré ne s’applique qu’au 5 : −(5 × 5) = −25 !' },
        { txt: '−25', ok: true,  fb: '✅ Exact ! Sans parenthèses, −5² = −(5 × 5) = −25 (alors que (−5)² = +25).' },
        { txt: '−10', ok: false, fb: '⚠️ Attention : 5² veut dire 5 × 5, et surtout pas 5 × 2 !' }
      ]
    },
    {
      id: 'd2', chId: 'relatifs', cat: '± Relatifs', q: 'Combien vaut −3 + 4 × (−2) ?',
      opts: [
        { txt: '−2',  ok: false, fb: '⚠️ Tu as calculé de gauche à droite (−3 + 4 = 1). La multiplication est PRIORITAIRE !' },
        { txt: '−11', ok: true,  fb: '✅ Bravo ! 4 × (−2) = −8, puis −3 + (−8) = −11.' },
        { txt: '5',   ok: false, fb: '⚠️ Vérifie le signe de 4 × (−2) : positif × négatif = négatif (−8).' }
      ]
    },
    {
      id: 'd3', chId: 'fractions', cat: '🍰 Fractions', q: 'Combien vaut 1/2 + 1/3 ?',
      opts: [
        { txt: '2/5', ok: false, fb: '⚠️ Piège n°1 des fractions : on n’additionne JAMAIS les dénominateurs ! Mets sur 6 : 3/6 + 2/6.' },
        { txt: '5/6', ok: true,  fb: '✅ Parfait ! Dénominateur commun 6 : 3/6 + 2/6 = 5/6.' },
        { txt: '1/6', ok: false, fb: '⚠️ Tu as multiplié les fractions au lieu de les additionner !' }
      ]
    },
    {
      id: 'd4', chId: 'fractions', cat: '🍰 Fractions', q: 'Diviser un nombre par 2/5 revient à le multiplier par…',
      opts: [
        { txt: '−2/5', ok: false, fb: '⚠️ Tu confonds l’OPPOSÉ (−2/5) et l’INVERSE (5/2) !' },
        { txt: '5/2',  ok: true,  fb: '✅ Exact ! Diviser par une fraction = multiplier par son inverse (5/2).' },
        { txt: '2/5',  ok: false, fb: '⚠️ Il faut retourner la fraction (échanger numérateur et dénominateur).' }
      ]
    },
    {
      id: 'd5', chId: 'pythagore', cat: '📐 Pythagore', q: 'Dans ABC rectangle en A, AB = 6 cm et BC = 10 cm. Comment calcule-t-on AC² ?',
      opts: [
        { txt: '10² + 6²', ok: false, fb: '⚠️ [BC] est l’hypoténuse (le plus long côté). Pour trouver un petit côté [AC], on SOUSTRAIT !' },
        { txt: '10² − 6²', ok: true,  fb: '✅ Bravo ! AC² = BC² − AB² = 100 − 36 = 64, donc AC = √64 = 8 cm.' },
        { txt: '10 − 6',   ok: false, fb: '⚠️ N’oublie pas d’élever les longueurs AU CARRÉ avant de soustraire !' }
      ]
    },
    {
      id: 'd6', chId: 'pythagore', cat: '📐 Pythagore', q: 'On a trouvé EF² = 64. Quelle est la longueur EF ?',
      opts: [
        { txt: '32',  ok: false, fb: '⚠️ Piège classique : tu as divisé par 2 ! L’opération inverse du carré est la RACINE CARRÉE (√64).' },
        { txt: '8',   ok: true,  fb: '✅ Exact ! EF = √64 = 8 (car 8 × 8 = 64).' },
        { txt: '4096', ok: false, fb: '⚠️ Tu as encore élevé au carré au lieu de prendre la racine carrée !' }
      ]
    },
    {
      id: 'd7', chId: 'calcul_litteral_equations', cat: '🔤 Littéral', q: 'Développe l’expression 3(x + 4) :',
      opts: [
        { txt: '3x + 4',  ok: false, fb: '⚠️ Tu as oublié de distribuer le 3 au deuxième terme (+4) : 3 × 4 = 12 !' },
        { txt: '3x + 12', ok: true,  fb: '✅ Parfait ! 3 × x + 3 × 4 = 3x + 12.' },
        { txt: '12x',     ok: false, fb: '⚠️ On ne peut pas additionner des x (3x) et des nombres seuls (12) !' }
      ]
    },
    {
      id: 'd8', chId: 'calcul_litteral_equations', cat: '🔤 Littéral', q: 'Réduis : 4x + 3x',
      opts: [
        { txt: '7x²', ok: false, fb: '⚠️ La puissance ne change PAS lors d’une addition ! (C’est 4x × 3x qui donne 12x²).' },
        { txt: '7x',  ok: true,  fb: '✅ Exact ! 4x + 3x = 7x.' },
        { txt: '12x', ok: false, fb: '⚠️ Tu as multiplié 4 et 3 au lieu de les additionner !' }
      ]
    },
    {
      id: 'd9', chId: 'calcul_litteral_equations', cat: '⚖️ Équations', q: 'Résous l’équation : 5x = 20',
      opts: [
        { txt: 'x = 15', ok: false, fb: '⚠️ Entre 5 et x il y a une MULTIPLICATION (5 × x), pas une addition ! Il faut DIVISER par 5.' },
        { txt: 'x = 4',  ok: true,  fb: '✅ Bravo ! x = 20 ÷ 5 = 4 (vérification : 5 × 4 = 20).' },
        { txt: 'x = 100', ok: false, fb: '⚠️ Pour isoler x, on divise par 5 (on ne multiplie pas par 5).' }
      ]
    },
    {
      id: 'd10', chId: 'puissances', cat: '🔟 Puissances', q: 'Combien vaut 10⁻² ?',
      opts: [
        { txt: '−100', ok: false, fb: '⚠️ Un exposant négatif ne rend JAMAIS le nombre négatif ! 10⁻² = 1 / 10² = 0,01.' },
        { txt: '0,01', ok: true,  fb: '✅ Exact ! 10⁻² = 1/100 = 0,01.' },
        { txt: '−20',  ok: false, fb: '⚠️ Ni négatif, ni ×2 : 10⁻² correspond à 2 zéros devant le 1 (0,01).' }
      ]
    },
    {
      id: 'd11', chId: 'produit_en_croix', cat: '🏷️ Pourcentages', q: 'Un article à 50 € augmente de 10 % puis baisse de 10 %. Son prix final est…',
      opts: [
        { txt: '50 €',    ok: false, fb: '⚠️ Piège célèbre ! La baisse de 10 % s’applique sur 55 € (et non 50 €) : 55 × 0,9 = 49,50 €.' },
        { txt: '49,50 €', ok: true,  fb: '✅ Bravo ! 50 × 1,10 × 0,90 = 49,50 € (le prix a baissé de 1 %).' },
        { txt: '50,50 €', ok: false, fb: '⚠️ Calcule 50 × 1,10 = 55 €, puis 55 × 0,90 = 49,50 €.' }
      ]
    },
    {
      id: 'd12', chId: 'grandeurs_composees', cat: '⏱️ Durées', q: 'Convertis 2 h 15 min en heures décimales :',
      opts: [
        { txt: '2,15 h', ok: false, fb: '⚠️ Piège des durées : 1 h = 60 min (pas 100) ! 15 min = 15 ÷ 60 = 0,25 h.' },
        { txt: '2,25 h', ok: true,  fb: '✅ Parfait ! 15 min = un quart d’heure = 0,25 h, donc 2,25 h.' },
        { txt: '2,5 h',  ok: false, fb: '⚠️ 0,5 h correspond à 30 min (une demi-heure), pas 15 min.' }
      ]
    }
  ];

  const diagState = {
    idx: 0,
    picked: null,
    score: 0,
    done: false,
    valCode: ''
  };

  function openChapterMethodFromDiag(chId) {
    if (typeof window.switchStudentTab === 'function') {
      window.switchStudentTab('methodes');
      setTimeout(() => {
        const sel = document.querySelector('#panelMethodes select');
        if (sel && chId) { sel.value = chId; sel.dispatchEvent(new Event('change')); }
      }, 60);
    }
  }

  function answerDiagQ(optIdx) {
    if (diagState.picked !== null || diagState.done) return;
    const item = DIAG_BANK_4E[diagState.idx];
    const opt = item.opts[optIdx];
    diagState.picked = optIdx;
    if (opt.ok) {
      diagState.score++;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(860, 0.1);
    } else {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(220, 0.14);
      if (typeof window.addErrorNotebookItem === 'function') {
        const good = item.opts.find(o => o.ok);
        window.addErrorNotebookItem({
          key: `diag_${item.id}`,
          source: `Piège 4e (${item.cat})`,
          title: item.cat,
          question: item.q,
          answer: good ? good.txt : '',
          detail: opt.fb
        });
      }
    }
    renderDiagUI();
  }

  function nextDiagQ() {
    if (diagState.idx < DIAG_BANK_4E.length - 1) {
      diagState.idx++;
      diagState.picked = null;
      renderDiagUI();
    } else {
      diagState.done = true;
      const pct = Math.round((diagState.score / DIAG_BANK_4E.length) * 100);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_pieges_diag', diagState.score * 5 + 10, pct);
      if (typeof window.buildAutoValidationCode === 'function') diagState.valCode = window.buildAutoValidationCode(diagState.score, DIAG_BANK_4E.length, 'DIA');
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      renderDiagUI();
    }
  }

  function restartDiag() {
    diagState.idx = 0;
    diagState.picked = null;
    diagState.score = 0;
    diagState.done = false;
    diagState.valCode = '';
    renderDiagUI();
  }

  function copyDiagCode() {
    if (!diagState.valCode) return;
    const txt = `🎯 Pièges Classiques 4e (Diagnostic) : ${diagState.score}/${DIAG_BANK_4E.length} — Code : ${diagState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyDiaCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderDiagUI() {
    const box = document.getElementById('stuDiagWrap');
    if (!box) return;

    if (diagState.done) {
      const pct = Math.round((diagState.score / DIAG_BANK_4E.length) * 100);
      box.innerHTML = `
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="font-size:2.5rem;">🎯🏆</div>
          <div style="font-size:1.2rem; font-weight:900; color:#1e1b4b;">Bilan « Pièges Classiques 4e » : ${diagState.score} / ${DIAG_BANK_4E.length} (${pct} %)</div>
          <div style="font-size:0.86rem; color:#334155; font-weight:700;">Toutes tes erreurs éventuelles ont été ajoutées automatiquement dans ton <strong>Carnet d’erreurs</strong> !</div>
          ${diagState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(diagState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyDiaCode" onclick="copyDiagCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <button type="button" class="btn btn-primary" onclick="restartDiag()">🔄 Recommencer les 12 pièges</button>
        </div>`;
      return;
    }

    const item = DIAG_BANK_4E[diagState.idx];
    const chosen = diagState.picked !== null ? item.opts[diagState.picked] : null;

    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill">🎯 Piège ${diagState.idx + 1} / ${DIAG_BANK_4E.length} • ${esc(item.cat)}</span>
        <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">Score : ${diagState.score}</span>
      </div>

      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:14px; padding:18px; text-align:center; font-size:1.12rem; font-weight:900; color:#0f172a;">
        ${esc(item.q)}
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:9px;">
        ${item.opts.map((o, i) => {
          let bg = '#ffffff', bd = '#cbd5e1', col = '#0f172a';
          if (diagState.picked !== null) {
            if (o.ok) { bg = '#dcfce7'; bd = '#16a34a'; col = '#14532d'; }
            else if (i === diagState.picked) { bg = '#fee2e2'; bd = '#dc2626'; col = '#991b1b'; }
          }
          return `<button type="button" ${diagState.picked !== null ? 'disabled' : ''} onclick="answerDiagQ(${i})" style="padding:13px; border:2px solid ${bd}; background:${bg}; color:${col}; border-radius:12px; font-size:1.05rem; font-weight:900; cursor:pointer; font-family:inherit;">${esc(o.txt)}</button>`;
        }).join('')}
      </div>

      ${chosen ? `
        <div style="background:${chosen.ok ? '#f0fdf4' : '#fef2f2'}; border:2px solid ${chosen.ok ? '#16a34a' : '#dc2626'}; border-radius:12px; padding:12px 14px; display:flex; flex-direction:column; gap:8px;">
          <div style="font-size:0.9rem; font-weight:800; color:${chosen.ok ? '#14532d' : '#991b1b'};">${esc(chosen.fb)}</div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            ${!chosen.ok ? `<button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="openChapterMethodFromDiag('${item.chId}')">📖 Revoir la Fiche Méthode</button>` : '<span></span>'}
            <button type="button" class="btn btn-primary" onclick="nextDiagQ()">${diagState.idx < DIAG_BANK_4E.length - 1 ? 'Piège suivant →' : 'Voir mon bilan 🏆'}</button>
          </div>
        </div>` : ''}`;
  }

  /* ========================================================================
   * 2. 🪜 ESCALIER DE RÉUSSITE (3 PALIERS VISIBLES SUR LE PORTAIL ÉLÈVES)
   * ======================================================================== */
  function renderStudentStaircase() {
    const host = document.getElementById('studentStaircaseBar');
    if (!host) return;
    let totalXp = 0;
    try {
      const raw = localStorage.getItem('ph_maths4e_ex_stats_v1') || localStorage.getItem('paul_hermann_ex_stats_v1');
      if (raw) {
        const obj = JSON.parse(raw);
        Object.values(obj || {}).forEach(v => { totalXp += Number(v && v.xp) || 0; });
      }
    } catch (e) {}
    const steps = [
      { id: 'socle',   icon: '🥉', title: 'Palier 1 : Socle',          min: 0,   max: 150, desc: 'Automatismes & bases' },
      { id: 'attendu', icon: '🥈', title: 'Palier 2 : Attendu 4e',     min: 150, max: 450, desc: 'Exerciseurs & Méthodes' },
      { id: 'expert',  icon: '🥇', title: 'Palier 3 : Expert Brevet',  min: 450, max: 900, desc: 'Tâches complexes, DNL & Scratch' }
    ];
    host.innerHTML = `
      <div class="staircase-grid">
        ${steps.map(st => {
          const pct = Math.max(0, Math.min(100, Math.round(((totalXp - st.min) / Math.max(1, st.max - st.min)) * 100)));
          const active = totalXp >= st.min && (totalXp < st.max || st.id === 'expert');
          const done = totalXp >= st.max;
          return `
            <div class="stair-step ${done ? 'is-done' : (active ? 'is-active' : '')}">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <strong style="font-size:0.8rem;">${st.icon} ${st.title}</strong>
                <span style="font-size:0.72rem; font-weight:900;">${done ? '✅ Validé' : `${pct} %`}</span>
              </div>
              <div class="stair-bar"><div class="stair-fill" style="width:${pct}%;"></div></div>
              <div style="font-size:0.7rem; opacity:0.8;">${st.desc}</div>
            </div>`;
        }).join('')}
      </div>`;
  }

  window.renderDiagUI = renderDiagUI;
  window.answerDiagQ = answerDiagQ;
  window.nextDiagQ = nextDiagQ;
  window.restartDiag = restartDiag;
  window.copyDiagCode = copyDiagCode;
  window.openChapterMethodFromDiag = openChapterMethodFromDiag;
  window.renderStudentStaircase = renderStudentStaircase;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(renderStudentStaircase, 120));
  } else {
    setTimeout(renderStudentStaircase, 120);
  }
})();
