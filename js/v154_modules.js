/* ==========================================================================
 * MODULES PÉDAGOGIQUES v154 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. ✏️ Édition manuelle universelle sur tous les PDF imprimables (TBI)
 *   2. 📅 Frise « Suivi de Progression Annuelle » par classe (TBI)
 *   3. 🎤 Rituel « Oral Maths 2 min » (20 cartes + chrono + grille 4 critères)
 *   4. 📝 Mode « DS Blanc Express » (/20 • 15 min • PH-DSB • Portail Élèves)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  /* ========================================================================
   * 1. ✏️ ÉDITION MANUELLE UNIVERSELLE SUR TOUS LES PDF IMPRIMABLES (TBI)
   * ======================================================================== */
  function installUniversalPdfEditToolbar() {
    // Actif uniquement sur l'espace enseignant (index.html)
    if (!document.getElementById('hubView') || window.__phPdfEditInstalled) return;
    window.__phPdfEditInstalled = true;
    const origOpen = window.open;

    window.open = function (url, target, features) {
      const win = origOpen.apply(window, arguments);
      // Uniquement pour les fenêtres vierges d'aperçu PDF / impression
      if (!win || (url && String(url).trim() !== '' && String(url).trim() !== 'about:blank')) {
        return win;
      }
      try {
        const openedAt = Date.now();
        const origPrint = win.print ? win.print.bind(win) : null;
        let allowPrint = false;

        // Empêche le dialogue d'impression automatique (setTimeout 350ms) afin de laisser éditer
        if (origPrint) {
          win.print = function () {
            if (allowPrint || (Date.now() - openedAt > 1800)) {
              return origPrint();
            }
          };
        }

        const origClose = win.document.close.bind(win.document);
        win.document.close = function () {
          const res = origClose();
          try {
            const doc = win.document;
            if (!doc || !doc.body || doc.getElementById('btnToggleEdit') || doc.getElementById('phUnivEditBar')) {
              return res;
            }
            // Nettoyer toute marge @page existante pour supprimer définitivement "about:blank" à l'impression
            try {
              doc.querySelectorAll('style').forEach(sEl => {
                if (sEl.textContent && sEl.textContent.indexOf('@page') !== -1) {
                  sEl.textContent = sEl.textContent.replace(/@page\s*\{[^}]*\}/gi, (blk) =>
                    blk.replace(/margin\s*:[^;\}]+;?/gi, '')
                  );
                }
              });
            } catch (e) {}

            // Injecter les styles de la barre d'édition + @page { margin: 0; } VALIDE (sans !important)
            const st = doc.createElement('style');
            st.textContent = [
              '@page{margin:0;}',
              '.ph-univ-bar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;background:#f1f5f9;border:1.5px solid #cbd5e1;border-radius:10px;padding:8px 12px;margin:0 0 12px 0;position:sticky;top:6px;z-index:9999;font-family:"Segoe UI",Arial,sans-serif;}',
              '.ph-univ-grp{display:flex;align-items:center;gap:6px;flex-wrap:wrap;}',
              '.ph-univ-btn{padding:6px 12px;font-weight:800;border:1.5px solid #cbd5e1;border-radius:8px;cursor:pointer;font-size:9.2pt;font-family:inherit;background:#ffffff;color:#0f172a;}',
              '.ph-univ-btn:hover{background:#e2e8f0;}',
              '.ph-univ-btn.is-on{background:#f59e0b;color:#0f172a;border-color:#d97706;}',
              '.ph-univ-btn.is-pri{background:#2563eb;color:#ffffff;border-color:#1d4ed8;}',
              '.ph-univ-btn.is-pri:hover{background:#1d4ed8;}',
              '.ph-univ-hint{display:none;font-size:8.4pt;font-weight:800;color:#92400e;background:#fef3c7;border:1px solid #f59e0b;border-radius:7px;padding:3px 9px;}',
              'body.ph-editing .ph-univ-hint{display:inline-block;}',
              'body.ph-editing #phUnivEditable{outline:2px dashed #f59e0b;outline-offset:4px;border-radius:8px;}',
              '@media print{html,body{margin:0!important;padding:10mm 11mm!important;}.ph-univ-bar{display:none!important;}body.ph-editing #phUnivEditable{outline:none!important;}}'
            ].join('');
            if (doc.head) doc.head.appendChild(st);

            // Encapsuler le contenu existant du body dans #phUnivEditable
            const wrap = doc.createElement('div');
            wrap.id = 'phUnivEditable';
            while (doc.body.firstChild) {
              wrap.appendChild(doc.body.firstChild);
            }
            const origHtml = wrap.innerHTML;

            const bar = doc.createElement('div');
            bar.id = 'phUnivEditBar';
            bar.className = 'ph-univ-bar no-print';
            bar.innerHTML =
              '<div class="ph-univ-grp">' +
                '<button type="button" id="phBtnEdit" class="ph-univ-btn">✏️ Modifier le texte</button>' +
                '<button type="button" id="phBtnReset" class="ph-univ-btn" title="Annuler toutes mes retouches">↺ Réinitialiser</button>' +
                '<span class="ph-univ-hint">✏️ Clique sur n’importe quel texte pour le modifier avant impression</span>' +
              '</div>' +
              '<div class="ph-univ-grp">' +
                '<button type="button" id="phBtnCritCheck" class="ph-univ-btn" title="Ajouter un encadré Relecture Critique (Ordre de grandeur & Unité) en bas de fiche">🔍 + Relecture Critique</button>' +
                '<button type="button" id="phBtnCopyDocs" class="ph-univ-btn" title="Copier la fiche mise en forme pour la coller dans Google Docs ou Word">📋 Copier pour Docs / Word</button>' +
                '<button type="button" id="phBtnPrint" class="ph-univ-btn is-pri">🖨️ Imprimer / Enregistrer en PDF</button>' +
              '</div>';

            doc.body.appendChild(bar);
            doc.body.appendChild(wrap);

            const btnEdit = doc.getElementById('phBtnEdit');
            const btnReset = doc.getElementById('phBtnReset');
            const btnCritCheck = doc.getElementById('phBtnCritCheck');
            const btnCopyDocs = doc.getElementById('phBtnCopyDocs');
            const btnPrint = doc.getElementById('phBtnPrint');

            const setEditing = (on) => {
              wrap.setAttribute('contenteditable', on ? 'true' : 'false');
              doc.body.classList.toggle('ph-editing', on);
              btnEdit.classList.toggle('is-on', on);
              btnEdit.textContent = on ? '✅ Terminer l’édition' : '✏️ Modifier le texte';
              if (on) wrap.focus();
            };

            btnEdit.addEventListener('click', () => setEditing(wrap.getAttribute('contenteditable') !== 'true'));
            btnReset.addEventListener('click', () => {
              if (win.confirm('Annuler toutes tes modifications manuelles et revenir au document généré ?')) {
                wrap.innerHTML = origHtml;
              }
            });
            if (btnCritCheck) {
              btnCritCheck.addEventListener('click', () => {
                const existing = doc.getElementById('phCritCheckBox');
                if (existing) {
                  existing.remove();
                  btnCritCheck.classList.remove('is-on');
                  return;
                }
                const box = doc.createElement('div');
                box.id = 'phCritCheckBox';
                box.style.cssText = 'margin-top:12px; padding:8px 12px; border:1.6px solid #0284c7; background:#f0f9ff; border-radius:9px; font-size:8.8pt; color:#0c4a6e; page-break-inside:avoid;';
                box.innerHTML = '<strong>🔍 Relecture critique (avant de rendre ma copie) :</strong> &nbsp; ☐ Mon résultat est-il plausible par rapport à l’ordre de grandeur ? &nbsp; ☐ Ai-je vérifié le signe (+ / −) ? &nbsp; ☐ Ai-je écrit l’unité et une phrase réponse ?';
                wrap.appendChild(box);
                btnCritCheck.classList.add('is-on');
              });
            }
            if (btnCopyDocs) {
              btnCopyDocs.addEventListener('click', () => {
                if (wrap.getAttribute('contenteditable') === 'true') setEditing(false);
                try {
                  const range = doc.createRange();
                  range.selectNodeContents(wrap);
                  const sel = win.getSelection();
                  sel.removeAllRanges();
                  sel.addRange(range);
                  doc.execCommand('copy');
                  sel.removeAllRanges();
                  btnCopyDocs.textContent = '✅ Copié ! Colle dans Docs / Word';
                  setTimeout(() => { btnCopyDocs.textContent = '📋 Copier pour Docs / Word'; }, 2400);
                } catch (err) {
                  btnCopyDocs.textContent = '⚠️ Utilise Ctrl+A puis Ctrl+C';
                  setTimeout(() => { btnCopyDocs.textContent = '📋 Copier pour Docs / Word'; }, 2400);
                }
              });
            }
            btnPrint.addEventListener('click', () => {
              if (wrap.getAttribute('contenteditable') === 'true') setEditing(false);
              allowPrint = true;
              if (origPrint) origPrint();
            });
          } catch (e) {}
          return res;
        };
      } catch (e) {}
      return win;
    };
  }

  /* ========================================================================
   * 2. 📅 FRISE « SUIVI DE PROGRESSION ANNUELLE » PAR CLASSE (TBI)
   * ======================================================================== */
  const PROG_KEY = 'ph_maths4e_prog_timeline_v1';
  const PROG_STATES = [
    { key: 'todo',   icon: '⬜', label: 'À faire',   bg: '#f1f5f9', bd: '#cbd5e1', col: '#475569' },
    { key: 'wip',    icon: '🟡', label: 'En cours',  bg: '#fef3c7', bd: '#f59e0b', col: '#92400e' },
    { key: 'done',   icon: '🟢', label: 'Traité',    bg: '#dcfce7', bd: '#22c55e', col: '#166534' },
    { key: 'eval',   icon: '✅', label: 'Évalué',    bg: '#dbeafe', bd: '#2563eb', col: '#1e3a8a' }
  ];

  function loadProgData() {
    try { return JSON.parse(localStorage.getItem(PROG_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveProgData(data) {
    try { localStorage.setItem(PROG_KEY, JSON.stringify(data)); } catch (e) {}
  }
  function getClassesList() {
    if (typeof appState !== 'undefined' && appState && appState.classes) {
      return Object.entries(appState.classes).map(([id, obj]) => ({ id, name: obj.name || id }));
    }
    return [{ id: '4eA', name: '4e A' }, { id: '4eB', name: '4e B' }, { id: '4eC', name: '4e C' }];
  }

  function openAnnualProgModal() {
    renderAnnualProgModal();
    const m = document.getElementById('annualProgModal');
    if (m) m.classList.add('open');
  }
  function closeAnnualProgModal() {
    const m = document.getElementById('annualProgModal');
    if (m) m.classList.remove('open');
  }

  function cycleProgStatus(clsId, chId) {
    const data = loadProgData();
    if (!data[clsId]) data[clsId] = {};
    const cur = data[clsId][chId] || 'todo';
    const idx = PROG_STATES.findIndex(s => s.key === cur);
    const next = PROG_STATES[(idx + 1) % PROG_STATES.length].key;
    data[clsId][chId] = next;
    saveProgData(data);
    renderAnnualProgModal();
  }

  function renderAnnualProgModal() {
    const body = document.getElementById('annualProgModalBody');
    if (!body) return;
    const classes = getClassesList();
    const chapters = getChapters();
    const data = loadProgData();

    const summaryHtml = classes.map(cls => {
      const map = data[cls.id] || {};
      const doneCnt = chapters.filter(c => map[c.id] === 'done' || map[c.id] === 'eval').length;
      const evalCnt = chapters.filter(c => map[c.id] === 'eval').length;
      const pct = chapters.length ? Math.round((doneCnt / chapters.length) * 100) : 0;
      return `
        <div style="background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:5px;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-weight:900; font-size:0.86rem;">
            <span>🏫 ${esc(cls.name)}</span>
            <span style="color:#2563eb;">${doneCnt}/${chapters.length} (${pct}%)</span>
          </div>
          <div style="height:8px; background:rgba(148,163,184,0.25); border-radius:999px; overflow:hidden;">
            <div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#22c55e,#2563eb); border-radius:999px;"></div>
          </div>
          <div style="font-size:0.74rem; color:var(--text-muted); font-weight:700;">✅ ${evalCnt} chapitre(s) évalué(s)</div>
        </div>`;
    }).join('');

    const rowsHtml = chapters.map(ch => `
      <tr>
        <td style="text-align:left; font-weight:800; padding:7px 9px; border-bottom:1px solid var(--border-color);">
          <span style="font-size:0.74rem; color:var(--text-muted);">${esc(ch.tag)}</span><br>${esc(ch.title)}
        </td>
        ${classes.map(cls => {
          const stKey = (data[cls.id] && data[cls.id][ch.id]) || 'todo';
          const st = PROG_STATES.find(s => s.key === stKey) || PROG_STATES[0];
          return `
            <td style="text-align:center; padding:5px; border-bottom:1px solid var(--border-color);">
              <button type="button" onclick="cycleProgStatus('${esc(cls.id)}','${esc(ch.id)}')" title="Cliquer pour changer l’état (À faire → En cours → Traité → Évalué)" style="background:${st.bg}; color:${st.col}; border:1.5px solid ${st.bd}; border-radius:8px; padding:5px 9px; font-weight:800; font-size:0.76rem; cursor:pointer; font-family:inherit; min-width:92px;">
                ${st.icon} ${st.label}
              </button>
            </td>`;
        }).join('')}
      </tr>`).join('');

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:0.8rem; font-weight:700; color:var(--text-secondary);">
        <span>Clique sur une case pour faire tourner l’état : <strong>⬜ À faire → 🟡 En cours → 🟢 Traité → ✅ Évalué</strong> (sauvegarde automatique).</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:8px;">${summaryHtml}</div>
      <div style="overflow:auto; max-height:54vh; border:1.5px solid var(--border-color); border-radius:12px;">
        <table style="width:100%; border-collapse:collapse; font-size:0.84rem;">
          <thead>
            <tr style="background:var(--bg-subtle); position:sticky; top:0; z-index:2;">
              <th style="text-align:left; padding:8px 10px; border-bottom:1.5px solid var(--border-color);">📚 Chapitre (19 thèmes 4e)</th>
              ${classes.map(cls => `<th style="text-align:center; padding:8px 6px; border-bottom:1.5px solid var(--border-color);">${esc(cls.name)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
  }

  /* ========================================================================
   * 3. 🎤 RITUEL « ORAL MATHS 2 MIN » AU TBI (20 CARTES + CHRONO + 4 CRITÈRES)
   * ======================================================================== */
  const ORAL_CARDS_4E = [
    { theme: 'Pythagore', prompt: 'Explique à l’oral comment savoir si on doit faire une ADDITION ou une SOUSTRACTION dans le théorème de Pythagore.', guide: 'Repérer l’hypoténuse (côté opposé à l’angle droit). Si on la cherche → addition des carrés. Si on cherche un côté de l’angle droit → soustraction.' },
    { theme: 'Pythagore', prompt: 'Un élève affirme : « Dans le triangle ABC avec AB = 3, AC = 4 et BC = 6, le triangle est rectangle. » Justifie à l’oral pourquoi il a tort.', guide: 'Plus grand côté : BC² = 36. Somme des 2 autres : AB² + AC² = 9 + 16 = 25. Comme 36 ≠ 25, d’après la contraposée de Pythagore, ABC n’est pas rectangle.' },
    { theme: 'Relatifs', prompt: 'Explique à un camarade absent la différence entre (−4)² et −4². Donne le résultat de chaque calcul.', guide: 'Avec parenthèses : (−4)² = (−4)×(−4) = +16. Sans parenthèses : le carré ne porte que sur 4 → −(4×4) = −16.' },
    { theme: 'Relatifs', prompt: 'Comment connaître le signe d’un produit de 7 nombres relatifs dont 4 sont négatifs, sans faire le calcul ?', guide: 'On compte les facteurs négatifs : 4 est un nombre PAIR, donc le produit est POSITIF.' },
    { theme: 'Fractions', prompt: 'Explique pourquoi 1/2 + 1/3 ne peut JAMAIS être égal à 2/5. Quelle est la bonne méthode ?', guide: '2/5 = 0,4 est plus petit que 1/2 = 0,5 ! Il faut mettre au même dénominateur (6) : 3/6 + 2/6 = 5/6.' },
    { theme: 'Fractions', prompt: 'Explique la différence entre « l’opposé » et « l’inverse » de 3/4. Quand utilise-t-on l’inverse ?', guide: 'Opposé : −3/4 (somme = 0). Inverse : 4/3 (produit = 1). On utilise l’inverse pour DIVISER par une fraction.' },
    { theme: 'Calcul littéral', prompt: 'Explique à l’oral pourquoi 3x + 5x = 8x mais 3x × 5x = 15x².', guide: 'En addition, on regroupe des termes de même famille (des x restent des x). En multiplication, on multiplie 3×5 = 15 ET x×x = x².' },
    { theme: 'Calcul littéral', prompt: 'Comment prouver que le programme « Choisir un nombre, ajouter 3, multiplier par 2, enlever 6 » donne toujours le double du nombre de départ ?', guide: 'On appelle x le nombre de départ : 2(x + 3) − 6 = 2x + 6 − 6 = 2x. C’est vrai pour TOUT nombre x !' },
    { theme: 'Équations', prompt: 'Décris étape par étape, avec le vocabulaire précis, comment résoudre l’équation 3x − 7 = 14.', guide: 'On ajoute 7 aux deux membres : 3x = 21. Puis on divise les deux membres par 3 : x = 7. Vérification : 3×7 − 7 = 14.' },
    { theme: 'Puissances', prompt: 'Un camarade dit : « 10⁻³ est un nombre négatif, c’est −1000 ». Corrige-le à l’oral avec un argument clair.', guide: 'Un exposant négatif indique un INVERSE, pas un signe moins ! 10⁻³ = 1/1000 = 0,001 (nombre positif très petit).' },
    { theme: 'Puissances', prompt: 'Explique les deux conditions pour qu’un nombre soit écrit en notation scientifique. Donne un exemple.', guide: 'Forme a × 10ⁿ où 1 ≤ a < 10 (un seul chiffre non nul avant la virgule) et n entier relatif. Ex : 4,5 × 10⁴.' },
    { theme: 'Proportionnalité', prompt: 'Un article augmente de 20 % puis baisse de 20 %. Revient-il à son prix initial ? Justifie à l’oral.', guide: 'Non ! La baisse de 20 % s’applique sur le prix AUGMENTÉ (plus grand). Coef global : 1,2 × 0,8 = 0,96 → baisse finale de 4 %.' },
    { theme: 'Proportionnalité', prompt: 'Comment reconnaître sur un graphique si deux grandeurs sont proportionnelles ?', guide: 'Les points doivent être ALIGNÉS sur une droite qui passe par l’ORIGINE du repère (0 ; 0).' },
    { theme: 'Thalès', prompt: 'Cite les conditions indispensables avant d’avoir le droit d’écrire l’égalité des quotients de Thalès.', guide: 'Deux droites sécantes en un point (alignement des points) et surtout DEUX DROITES PARALLÈLES.' },
    { theme: 'Cosinus', prompt: 'Dans un triangle rectangle, pourquoi le cosinus d’un angle aigu est-il toujours compris entre 0 et 1 ?', guide: 'cos(angle) = Adjacent ÷ Hypoténuse. Or l’hypoténuse est le plus grand côté, donc Adjacent < Hypoténuse → quotient < 1.' },
    { theme: 'Statistiques', prompt: 'Explique la différence entre la MOYENNE et la MÉDIANE d’une série de notes. Laquelle est sensible aux valeurs extrêmes ?', guide: 'Moyenne = somme ÷ effectif (sensible à un 0 ou un 20 isolé). Médiane = valeur qui partage la série ORDONNÉE en deux groupes égaux.' },
    { theme: 'Probabilités', prompt: 'On lance un dé équilibré 5 fois et on obtient cinq « 6 ». A-t-on plus, moins, ou autant de chances d’obtenir « 6 » au 6e lancer ?', guide: 'Autant (1/6) ! Le dé n’a pas de mémoire : les lancers sont indépendants.' },
    { theme: 'Grandeurs', prompt: 'Explique pourquoi 1 h 15 min ne vaut PAS 1,15 h mais 1,25 h.', guide: '1 heure = 60 minutes (pas 100 !). 15 min = 15/60 = 1/4 h = 0,25 h, donc 1,25 h.' },
    { theme: 'Volumes', prompt: 'Compare la formule du volume d’un cylindre et celle d’un cône de même base et même hauteur.', guide: 'Le cône a un volume exactement 3 fois plus petit : V_cône = (π × r² × h) ÷ 3.' },
    { theme: 'Scratch', prompt: 'Explique ce que fait la boucle « répéter 4 fois : avancer de 80 pas, tourner de 90° » et comment la modifier pour tracer un triangle équilatéral.', guide: 'Elle trace un carré de côté 80. Pour un triangle équilatéral : répéter 3 fois, tourner de 120° (angle extérieur = 180° − 60°).' }
  ];

  const oralState = {
    idx: 0,
    secsLeft: 120,
    running: false,
    timerId: null,
    showGuide: false,
    criteria: [false, false, false, false]
  };
  const ORAL_CRITERIA_LABELS = [
    '🗣️ Vocabulaire mathématique',
    '🧠 Raisonnement logique',
    '🎯 Clarté & voix audible',
    '✅ Réponse mathématique exacte'
  ];

  function stopOralTimer() {
    if (oralState.timerId) { clearInterval(oralState.timerId); oralState.timerId = null; }
    oralState.running = false;
  }

  function openOralRitualModal() {
    stopOralTimer();
    oralState.secsLeft = 120;
    oralState.showGuide = false;
    oralState.criteria = [false, false, false, false];
    renderOralRitualModal();
    const m = document.getElementById('oralRitualModal');
    if (m) m.classList.add('open');
  }

  function closeOralRitualModal() {
    stopOralTimer();
    const m = document.getElementById('oralRitualModal');
    if (m) m.classList.remove('open');
  }

  function toggleOralTimer() {
    if (oralState.running) {
      stopOralTimer();
    } else {
      if (oralState.secsLeft <= 0) oralState.secsLeft = 120;
      oralState.running = true;
      oralState.timerId = setInterval(() => {
        oralState.secsLeft--;
        if (oralState.secsLeft <= 0) {
          oralState.secsLeft = 0;
          stopOralTimer();
          if (typeof window.playPickerTone === 'function') window.playPickerTone(660, 0.35, 0.5);
        }
        renderOralRitualModal();
      }, 1000);
    }
    renderOralRitualModal();
  }

  function renderOralRitualModal() {
    const body = document.getElementById('oralRitualModalBody');
    if (!body) return;
    const card = ORAL_CARDS_4E[oralState.idx] || ORAL_CARDS_4E[0];
    const mm = String(Math.floor(oralState.secsLeft / 60)).padStart(2, '0');
    const ss = String(oralState.secsLeft % 60).padStart(2, '0');
    const critCount = oralState.criteria.filter(Boolean).length;

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:12px; padding:9px 12px;">
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px;" onclick="oralNav(-1)">◀</button>
          <span style="font-size:0.84rem; font-weight:900;">Carte ${oralState.idx + 1} / ${ORAL_CARDS_4E.length}</span>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px;" onclick="oralNav(1)">▶</button>
          <button type="button" class="btn btn-primary" style="padding:5px 12px;" onclick="oralRandom()">🎲 Tirer une carte</button>
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          <span style="font-family:monospace; font-size:1.35rem; font-weight:900; padding:3px 12px; border-radius:9px; background:${oralState.secsLeft <= 15 ? '#fee2e2' : '#0f172a'}; color:${oralState.secsLeft <= 15 ? '#dc2626' : '#f8fafc'};">⏱️ ${mm}:${ss}</span>
          <button type="button" class="btn ${oralState.running ? 'btn-danger' : 'btn-success'}" style="padding:5px 12px;" onclick="toggleOralTimer()">${oralState.running ? '⏸️ Pause' : '▶️ Lancer 2 min'}</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px;" onclick="oralResetTimer()">↺</button>
        </div>
      </div>

      <div style="background:linear-gradient(135deg,#0f172a,#312e81); color:#ffffff; border-radius:18px; padding:24px 26px; text-align:center; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:0.84rem; font-weight:900; color:#fde047; text-transform:uppercase; letter-spacing:0.6px;">
          🎤 ORAL MATHS 2 MIN • ${esc(card.theme)}
        </div>
        <div style="font-size:clamp(1.25rem, 2.5vw, 1.7rem); font-weight:900; line-height:1.42;">${esc(card.prompt)}</div>
      </div>

      <div style="background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:14px; padding:12px 14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <strong style="font-size:0.88rem;">📋 Grille flash d’observation orale (${critCount} / 4 critères validés)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="oralToggleGuide()">${oralState.showGuide ? '🙈 Masquer attendus' : '💡 Éléments attendus (prof)'}</button>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:8px;">
          ${ORAL_CRITERIA_LABELS.map((lbl, i) => `
            <button type="button" onclick="oralToggleCrit(${i})" style="text-align:left; padding:9px 11px; border-radius:10px; border:2px solid ${oralState.criteria[i] ? '#16a34a' : 'var(--border-color)'}; background:${oralState.criteria[i] ? '#dcfce7' : 'var(--bg-card)'}; color:${oralState.criteria[i] ? '#14532d' : 'var(--text-main)'}; font-weight:800; font-size:0.84rem; cursor:pointer; font-family:inherit;">
              ${oralState.criteria[i] ? '✅' : '⬜'} ${lbl}
            </button>`).join('')}
        </div>
        ${oralState.showGuide ? `<div style="margin-top:10px; background:#f0fdf4; border:1.5px solid #16a34a; border-radius:10px; padding:10px 12px; color:#14532d; font-size:0.9rem; font-weight:700;">💡 <strong>Attendus clés :</strong> ${esc(card.guide)}</div>` : ''}
      </div>`;
  }

  /* ========================================================================
   * 4. 📝 MODE « DS BLANC EXPRESS » SUR LE PORTAIL ÉLÈVES (10 Q • 15 MIN • /20)
   * ======================================================================== */
  const dsbState = {
    phase: 'setup', // setup | run | done
    selectedIds: [],
    questions: [],
    answers: [],
    secsLeft: 900,
    timerId: null,
    score10: 0,
    valCode: ''
  };

  function stopDsbTimer() {
    if (dsbState.timerId) { clearInterval(dsbState.timerId); dsbState.timerId = null; }
  }

  function normMathAns(raw) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(raw || '');
    return (tmp.textContent || tmp.innerText || '')
      .toLowerCase()
      .replace(/,/g, '.')
      .replace(/−/g, '-')
      .replace(/×/g, '*')
      .replace(/²/g, '^2')
      .replace(/\s+/g, '')
      .replace(/^(x=|y=|réponse:|reponse:)/, '')
      .trim();
  }

  function isDsbAnswerMatch(userRaw, expectedRaw) {
    const u = normMathAns(userRaw);
    const e = normMathAns(expectedRaw);
    if (!u || !e) return false;
    if (u === e) return true;
    // Comparaison numérique tolérante (ex: 12.5 vs 12.50 ou unités)
    const uNum = parseFloat(u.replace(/[^0-9.\-]/g, ''));
    const eNum = parseFloat(e.replace(/[^0-9.\-]/g, ''));
    if (!isNaN(uNum) && !isNaN(eNum) && Math.abs(uNum - eNum) < 0.011 && /^[0-9.\-+a-z%°€²³\/]+$/.test(u)) {
      return true;
    }
    return false;
  }

  function dsbToggleChapter(chId) {
    const idx = dsbState.selectedIds.indexOf(chId);
    if (idx !== -1) {
      if (dsbState.selectedIds.length > 1) dsbState.selectedIds.splice(idx, 1);
    } else {
      if (dsbState.selectedIds.length >= 3) dsbState.selectedIds.shift();
      dsbState.selectedIds.push(chId);
    }
    renderDsbUI();
  }

  function startDsbExam() {
    const chapters = getChapters();
    if (!dsbState.selectedIds.length && chapters.length) dsbState.selectedIds = [chapters[0].id];
    const chList = chapters.filter(c => dsbState.selectedIds.includes(c.id));
    if (!chList.length) return;

    const gens = [];
    chList.forEach(ch => {
      if (Array.isArray(ch.flashGenerators)) {
        ch.flashGenerators.forEach(fn => gens.push({ chTitle: ch.title, chId: ch.id, fn }));
      }
    });

    const qs = [];
    let guard = 0;
    while (qs.length < 10 && guard < 80) {
      guard++;
      if (gens.length) {
        const pick = gens[(qs.length + guard - 1) % gens.length];
        try {
          const item = pick.fn();
          if (item && item.question && item.answer) {
            qs.push({
              chTitle: pick.chTitle,
              chId: pick.chId,
              cat: item.category || pick.chTitle,
              question: item.question,
              answer: String(item.answer),
              detail: item.detail || ''
            });
          }
        } catch (e) {}
      } else {
        break;
      }
    }

    // Repli éventuel sur FLASHCARDS_4E si un chapitre n'a pas de générateur
    if (qs.length < 10 && typeof FLASHCARDS_4E !== 'undefined' && Array.isArray(FLASHCARDS_4E)) {
      const fcPool = FLASHCARDS_4E.filter(c => dsbState.selectedIds.includes(c.ch));
      fcPool.forEach(c => {
        if (qs.length < 10) qs.push({ chTitle: c.ch, chId: c.ch, cat: 'Cours 4e', question: c.q, answer: c.a, detail: '' });
      });
    }

    dsbState.questions = qs.slice(0, 10);
    dsbState.answers = dsbState.questions.map(() => '');
    dsbState.secsLeft = 900; // 15 min
    dsbState.score10 = 0;
    dsbState.valCode = '';
    dsbState.phase = 'run';

    stopDsbTimer();
    dsbState.timerId = setInterval(() => {
      dsbState.secsLeft--;
      const elT = document.getElementById('dsbTimerBadge');
      if (elT) {
        const mm = String(Math.floor(Math.max(0, dsbState.secsLeft) / 60)).padStart(2, '0');
        const ss = String(Math.max(0, dsbState.secsLeft) % 60).padStart(2, '0');
        elT.textContent = `⏱️ ${mm}:${ss}`;
      }
      if (dsbState.secsLeft <= 0) finishDsbExam();
    }, 1000);

    renderDsbUI();
  }

  function finishDsbExam() {
    stopDsbTimer();
    let ok = 0;
    dsbState.questions.forEach((q, i) => {
      const match = isDsbAnswerMatch(dsbState.answers[i], q.answer);
      q.ok = match;
      if (match) ok++;
      else if (typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `dsb_${q.chId}_${i}_${Date.now() % 1000}`,
          source: `📝 DS Blanc (${q.chTitle})`,
          title: q.cat,
          question: q.question,
          answer: q.answer,
          detail: q.detail || ''
        });
      }
    });
    dsbState.score10 = ok;
    dsbState.phase = 'done';
    const pct = Math.round((ok / Math.max(1, dsbState.questions.length)) * 100);
    if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_ds_blanc_4e', ok * 6 + 15, pct);
    if (typeof window.buildAutoValidationCode === 'function') dsbState.valCode = window.buildAutoValidationCode(ok, dsbState.questions.length, 'DSB');
    if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
    renderDsbUI();
  }

  function copyDsbCode() {
    if (!dsbState.valCode) return;
    const note20 = dsbState.score10 * 2;
    const txt = `📝 DS Blanc Express 4e : ${note20}/20 (${dsbState.score10}/${dsbState.questions.length}) — Code : ${dsbState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyDsbCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderDsbUI() {
    const box = document.getElementById('stuDsbWrap');
    if (!box) return;
    const chapters = getChapters();
    if (!dsbState.selectedIds.length && chapters.length) dsbState.selectedIds = [chapters[0].id];

    if (dsbState.phase === 'setup') {
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:1.05rem;">📝 Mode « DS Blanc Express » (10 questions • 15 min • Note /20)</strong>
          <span class="flash-cat-pill">Code Pronote PH-DSB</span>
        </div>
        <div style="font-size:0.86rem; color:#475569; font-weight:700;">
          Coche les <strong>1 à 3 chapitres</strong> de ton prochain contrôle, puis lance ton sujet blanc en conditions réelles !
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:6px; max-height:230px; overflow-y:auto; padding:4px;">
          ${chapters.map(ch => {
            const on = dsbState.selectedIds.includes(ch.id);
            return `<button type="button" onclick="dsbToggleChapter('${ch.id}')" style="text-align:left; padding:7px 10px; border-radius:9px; border:1.5px solid ${on ? '#4f46e5' : '#cbd5e1'}; background:${on ? '#eef2ff' : '#ffffff'}; color:${on ? '#1e1b4b' : '#334155'}; font-weight:800; font-size:0.8rem; cursor:pointer; font-family:inherit;">${on ? '✅' : '⬜'} ${esc(ch.tag)} — ${esc(ch.title)}</button>`;
          }).join('')}
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:10px 20px; font-size:0.95rem;" onclick="startDsbExam()">🚀 Démarrer le DS Blanc (${dsbState.selectedIds.length} ch.)</button>
        </div>`;
      return;
    }

    if (dsbState.phase === 'run') {
      const mm = String(Math.floor(Math.max(0, dsbState.secsLeft) / 60)).padStart(2, '0');
      const ss = String(Math.max(0, dsbState.secsLeft) % 60).padStart(2, '0');
      box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#0f172a; color:#ffffff; border-radius:12px; padding:10px 14px;">
          <strong>📝 DS Blanc en cours — 10 questions (2 pts chacune)</strong>
          <div style="display:flex; align-items:center; gap:10px;">
            <span id="dsbTimerBadge" style="font-family:monospace; font-size:1.1rem; font-weight:900; color:#fde047;">⏱️ ${mm}:${ss}</span>
            <button type="button" class="btn btn-success" style="padding:6px 14px;" onclick="finishDsbExam()">✅ Rendre ma copie</button>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${dsbState.questions.map((q, i) => `
            <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:11px 14px; display:flex; flex-direction:column; gap:7px;">
              <div style="font-size:0.76rem; font-weight:900; color:#4f46e5;">Question ${i + 1} / ${dsbState.questions.length} • ${esc(q.cat)} (2 pts)</div>
              <div style="font-size:0.98rem; font-weight:800; color:#0f172a;">${q.question}</div>
              <input type="text" class="auto-input" style="max-width:340px;" placeholder="Ta réponse..." value="${esc(dsbState.answers[i] || '')}" oninput="dsbSetAns(${i}, this.value)">
            </div>`).join('')}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn-secondary" onclick="dsbResetSetup()">← Changer de chapitres</button>
          <button type="button" class="btn btn-success" style="padding:10px 22px; font-size:0.96rem;" onclick="finishDsbExam()">✅ Rendre ma copie et voir ma note /20</button>
        </div>`;
      return;
    }

    // phase === 'done'
    const note20 = dsbState.score10 * 2;
    const badgeColor = note20 >= 16 ? '#15803d' : (note20 >= 10 ? '#2563eb' : '#dc2626');
    box.innerHTML = `
      <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:18px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:9px;">
        <div style="font-size:2.2rem;">📝🏆</div>
        <div style="font-size:1.45rem; font-weight:900; color:${badgeColor};">Note du DS Blanc : ${note20} / 20</div>
        <div style="font-size:0.86rem; color:#334155; font-weight:700;">${dsbState.score10} bonne(s) réponse(s) sur ${dsbState.questions.length} • Toutes tes erreurs ont été ajoutées à ton <strong>Carnet d’erreurs</strong>.</div>
        ${dsbState.valCode ? `
          <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(dsbState.valCode)}</div>
          <button type="button" class="btn btn-secondary" id="btnCopyDsbCode" onclick="copyDsbCode()">📋 Copier mon code (Pronote)</button>` : ''}
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
          <button type="button" class="btn btn-primary" onclick="startDsbExam()">🔄 Refaire un nouveau sujet</button>
          <button type="button" class="btn btn-secondary" onclick="dsbResetSetup()">📚 Choisir d’autres chapitres</button>
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:7px;">
        ${dsbState.questions.map((q, i) => `
          <div style="background:${q.ok ? '#f0fdf4' : '#fef2f2'}; border:1.5px solid ${q.ok ? '#16a34a' : '#dc2626'}; border-radius:11px; padding:9px 12px; font-size:0.86rem;">
            <div style="font-weight:900; color:${q.ok ? '#14532d' : '#991b1b'};">${q.ok ? '✅' : '❌'} Q${i + 1} (${esc(q.cat)}) : ${q.question}</div>
            <div style="margin-top:3px;">Ta réponse : <strong>${esc(dsbState.answers[i] || '(vide)')}</strong> • Attendu : <strong>${q.answer}</strong></div>
            ${q.detail ? `<div style="font-size:0.8rem; color:#475569; margin-top:2px;">💡 ${q.detail}</div>` : ''}
          </div>`).join('')}
      </div>`;
  }

  // Expose minimal clean API on window
  window.openAnnualProgModal = openAnnualProgModal;
  window.closeAnnualProgModal = closeAnnualProgModal;
  window.cycleProgStatus = cycleProgStatus;

  window.openOralRitualModal = openOralRitualModal;
  window.closeOralRitualModal = closeOralRitualModal;
  window.toggleOralTimer = toggleOralTimer;
  window.oralResetTimer = () => { stopOralTimer(); oralState.secsLeft = 120; renderOralRitualModal(); };
  window.oralNav = (d) => { stopOralTimer(); oralState.idx = (oralState.idx + d + ORAL_CARDS_4E.length) % ORAL_CARDS_4E.length; oralState.secsLeft = 120; oralState.showGuide = false; oralState.criteria = [false,false,false,false]; renderOralRitualModal(); };
  window.oralRandom = () => { stopOralTimer(); oralState.idx = Math.floor(Math.random() * ORAL_CARDS_4E.length); oralState.secsLeft = 120; oralState.showGuide = false; oralState.criteria = [false,false,false,false]; renderOralRitualModal(); };
  window.oralToggleGuide = () => { oralState.showGuide = !oralState.showGuide; renderOralRitualModal(); };
  window.oralToggleCrit = (i) => { oralState.criteria[i] = !oralState.criteria[i]; renderOralRitualModal(); };

  window.renderDsbUI = renderDsbUI;
  window.dsbToggleChapter = dsbToggleChapter;
  window.startDsbExam = startDsbExam;
  window.finishDsbExam = finishDsbExam;
  window.copyDsbCode = copyDsbCode;
  window.dsbSetAns = (i, v) => { dsbState.answers[i] = v; };
  window.dsbResetSetup = () => { stopDsbTimer(); dsbState.phase = 'setup'; renderDsbUI(); };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', installUniversalPdfEditToolbar);
  } else {
    installUniversalPdfEditToolbar();
  }
})();
