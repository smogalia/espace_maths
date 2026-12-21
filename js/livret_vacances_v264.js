/* ==========================================================================
 * ☀️ GÉNÉRATEUR DE « CAHIER DE VACANCES / LIVRET DE RÉVISION » (PDF A4 — v264)
 * Partagé entre index.html (TBI Prof) et eleves.html (Portail Élèves)
 *   • 5 séances progressives de 15 min (Couverture + Planning + 5 Séances + Corrigé détachable)
 *   • Ciblé automatiquement sur les chapitres ouverts + pièges / Carnet d'erreurs
 *   • Vraies fractions horizontales (.frac) + Schémas SVG automatiques dans le corrigé !
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const fmtFrac = (html) => (typeof window.formatInlineFractionsHtml === 'function'
    ? window.formatInlineFractionsHtml(html)
    : html);

  const f = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;

  const CULTURE_FLASH = [
    { who: 'Pythagore de Samos', txt: 'Les bâtisseurs égyptiens utilisaient déjà la corde à 13 nœuds (triangle 3–4–5) pour tracer des angles droits parfaits.' },
    { who: 'Thalès de Milet', txt: 'Selon la légende, Thalès a mesuré la hauteur de la Grande Pyramide en comparant son ombre à celle d’un simple bâton.' },
    { who: 'Al-Khwarizmi', txt: 'Son livre du IXe siècle a donné son nom à « l’algèbre » (al-jabr) et son propre nom a donné le mot « algorithme » !' },
    { who: 'Leonhard Euler', txt: 'Même devenu presque aveugle, Euler continuait à résoudre de tête des calculs gigantesques et a introduit la notation f(x).' },
    { who: 'Sophie Germain', txt: 'Passionnée de nombres premiers, elle a dû signer ses lettres sous un pseudonyme masculin pour correspondre avec Gauss.' }
  ];

  // Banque de problèmes / exercices courts par thème (fallback garanti 100 % hors-ligne même sans générateur)
  const SESSION_PROBLEMS = [
    {
      chId: 'pythagore', tag: 'Pythagore',
      q: 'Un triangle ABC est rectangle en A avec AB = 6 cm et AC = 8 cm. Calcule la longueur de l’hypoténuse BC en détaillant les étapes.',
      a: 'BC = 10 cm',
      detail: 'Dans ABC rectangle en A : BC² = AB² + AC² = 6² + 8² = 36 + 64 = 100, donc BC = √100 = 10 cm.',
      trapQ: 'Vrai ou Faux : Dans un triangle rectangle, pour trouver un côté de l’angle droit, on fait une addition.',
      trapA: 'FAUX ! On fait une SOUSTRACTION (côté² = hypoténuse² − autre côté²).'
    },
    {
      chId: 'nombres-relatifs', tag: 'Nombres relatifs',
      q: 'Calcule en respectant les priorités : A = (−5) + (−8)  ;  B = 7 − (−4)  ;  C = (−3) × (−6)  ;  D = (−4)² − 3².',
      a: 'A = −13 ; B = 11 ; C = 18 ; D = 7',
      detail: 'A = −13 (deux pertes) ; B = 7 + 4 = 11 ; C = +18 ; D = 16 − 9 = 7.',
      trapQ: 'Vrai ou Faux : (−5)² et −5² donnent le même résultat.',
      trapA: 'FAUX ! (−5)² = +25 mais −5² = −(5 × 5) = −25.'
    },
    {
      chId: 'fractions', tag: 'Fractions',
      q: `Calcule et simplifie : E = ${f(1, 2)} + ${f(1, 3)} &nbsp;;&nbsp; F = ${f(3, 4)} × ${f(8, 9)} &nbsp;;&nbsp; G = ${f(2, 5)} ÷ ${f(3, 7)}.`,
      a: `E = ${f(5, 6)} ; F = ${f(2, 3)} ; G = ${f(14, 15)}`,
      detail: `E = ${f(3, 6)} + ${f(2, 6)} = ${f(5, 6)} ; F = ${f(24, 36)} = ${f(2, 3)} ; G = ${f(2, 5)} × ${f(7, 3)} = ${f(14, 15)}.`,
      trapQ: `Vrai ou Faux : ${f(1, 2)} + ${f(1, 3)} = ${f(2, 5)}.`,
      trapA: `FAUX ! On n’additionne JAMAIS les dénominateurs : on met sur 6 pour trouver ${f(5, 6)}.`
    },
    {
      chId: 'calcul-litteral-equations', tag: 'Littéral & Équations',
      q: '1) Développe et réduis : H = 4(2x − 3) + 5x. &nbsp; 2) Résous l’équation : 3x + 5 = 26.',
      a: 'H = 13x − 12 ; x = 7',
      detail: 'H = 8x − 12 + 5x = 13x − 12. Pour 3x + 5 = 26 → 3x = 21 → x = 7.',
      trapQ: 'Vrai ou Faux : 3x + 5 se simplifie en 8x.',
      trapA: 'FAUX ! Les x et les nombres seuls sont deux familles différentes.'
    },
    {
      chId: 'produit-en-croix', tag: 'Proportionnalité & %',
      q: 'Une paire de baskets affichée à 80 € bénéficie d’une réduction de 25 %. Quel est son prix soldé ?',
      a: '60 €',
      detail: 'Baisser de 25 %, c’est multiplier par 0,75 : 80 × 0,75 = 60 € (remise de 20 €).',
      trapQ: 'Vrai ou Faux : 1 h 30 min correspond à 1,3 h en heures décimales.',
      trapA: 'FAUX ! 30 min = 30/60 = 0,5 h, donc 1 h 30 min = 1,5 h.'
    },
    {
      chId: 'puissances', tag: 'Puissances de 10',
      q: '1) Calcule sous forme 10ⁿ : 10⁴ × 10⁻² et 10⁵ ÷ 10². &nbsp; 2) Donne l’écriture scientifique de 45 000.',
      a: '10² ; 10³ ; 4,5 × 10⁴',
      detail: '10⁴⁺⁽⁻²⁾ = 10² ; 10⁵⁻² = 10³ ; 45 000 = 4,5 × 10⁴ (un seul chiffre non nul avant la virgule).',
      trapQ: 'Vrai ou Faux : 10⁻³ est un nombre négatif.',
      trapA: `FAUX ! 10⁻³ = ${f(1, '10³')} = 0,001 > 0 (toujours positif !).`
    },
    {
      chId: 'thales', tag: 'Thalès',
      q: 'Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). On donne AM = 4 cm, AB = 10 cm et BC = 15 cm. Calcule MN.',
      a: 'MN = 6 cm',
      detail: `D’après Thalès : ${f('AM', 'AB')} = ${f('MN', 'BC')} → ${f(4, 10)} = ${f('MN', 15)} → MN = (4 × 15) ÷ 10 = 6 cm.`,
      trapQ: 'Vrai ou Faux : On peut toujours appliquer Thalès sans droites parallèles.',
      trapA: 'FAUX ! Les droites parallèles (MN) // (BC) sont une condition OBLIGATOIRE.'
    },
    {
      chId: 'cosinus', tag: 'Cosinus',
      q: 'Dans le triangle ABC rectangle en A, l’hypoténuse BC = 10 cm et l’angle B̂ = 60°. Calcule la longueur du côté adjacent AB.',
      a: 'AB = 5 cm',
      detail: 'cos(B̂) = AB ÷ BC → AB = 10 × cos(60°) = 10 × 0,5 = 5 cm.',
      trapQ: 'Vrai ou Faux : Le cosinus d’un angle aigu peut valoir 1,4.',
      trapA: 'FAUX ! Il est toujours strictement compris entre 0 et 1.'
    },
    {
      chId: 'espace-volumes', tag: 'Espace & Volumes',
      q: 'Une pyramide à base carrée de côté 6 dm a une hauteur de 10 dm. Calcule son volume en dm³, puis en litres.',
      a: '120 dm³ (= 120 L)',
      detail: 'Aire de la base = 6 × 6 = 36 dm². V = (36 × 10) ÷ 3 = 120 dm³ = 120 L (car 1 dm³ = 1 L).',
      trapQ: 'Vrai ou Faux : Pour le volume d’un cône ou d’une pyramide, on divise par 2.',
      trapA: 'FAUX ! On divise TOUJOURS par 3 pour un solide pointu.'
    },
    {
      chId: 'probabilites', tag: 'Statistiques & Probas',
      q: 'On lance un dé équilibré à 6 faces. Quelle est la probabilité d’obtenir un multiple de 3 (3 ou 6) ?',
      a: f(1, 3),
      detail: `2 issues favorables sur 6 issues possibles : p = ${f(2, 6)} = ${f(1, 3)} (≈ 33,3 %).`,
      trapQ: 'Vrai ou Faux : Pour calculer la médiane, on prend la valeur du milieu sans ranger la série.',
      trapA: 'FAUX ! Il faut TOUJOURS ranger les valeurs dans l’ordre croissant d’abord.'
    }
  ];

  function _collectSessions(scope) {
    const isTeacher = !!(document.getElementById('viewHub') || document.getElementById('hubHomeView'));
    const unlockedIds = new Set();
    const allChs = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

    allChs.forEach(ch => {
      const ok = (scope === 'all') || isTeacher || !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(ch.id);
      if (ok) unlockedIds.add(ch.id);
    });

    // Détecter les pièges de l'élève pour prioriser les séances
    const priorityChIds = [];
    if (!isTeacher) {
      try {
        const dc = JSON.parse(localStorage.getItem('ph_maths4e_diag_counts_v1') || '{}') || {};
        Object.entries(dc).sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0)).forEach(([tag]) => {
          const t = tag.toLowerCase();
          if (t.includes('relatif') || t.includes('signe')) priorityChIds.push('nombres-relatifs');
          else if (t.includes('fraction') || t.includes('dénominateur')) priorityChIds.push('fractions');
          else if (t.includes('pythagore') || t.includes('racine')) priorityChIds.push('pythagore');
          else if (t.includes('familles') || t.includes('équation') || t.includes('distributiv')) priorityChIds.push('calcul-litteral-equations');
          else if (t.includes('puissance') || t.includes('exposant')) priorityChIds.push('puissances');
          else if (t.includes('thalès')) priorityChIds.push('thales');
          else if (t.includes('cosinus')) priorityChIds.push('cosinus');
          else if (t.includes('volume')) priorityChIds.push('espace-volumes');
        });
      } catch (e) {}
    }

    // Sélectionner 5 thèmes distincts (priorité aux pièges + chapitres ouverts)
    const availProbs = SESSION_PROBLEMS.filter(p => unlockedIds.size === 0 || unlockedIds.has(p.chId));
    const pool = availProbs.length >= 5 ? availProbs : SESSION_PROBLEMS;
    const chosen = [];
    const usedIds = new Set();

    priorityChIds.forEach(cid => {
      if (chosen.length >= 5 || usedIds.has(cid)) return;
      const found = pool.find(p => p.chId === cid);
      if (found) { chosen.push(found); usedIds.add(cid); }
    });
    pool.forEach(p => {
      if (chosen.length >= 5 || usedIds.has(p.chId)) return;
      chosen.push(p);
      usedIds.add(p.chId);
    });
    SESSION_PROBLEMS.forEach(p => {
      if (chosen.length >= 5 || usedIds.has(p.chId)) return;
      chosen.push(p);
      usedIds.add(p.chId);
    });

    // Générer 4 automatismes flash frais par séance depuis les générateurs des chapitres ouverts
    const genFlashForChapter = (chId) => {
      const ch = allChs.find(c => c.id === chId);
      const gens = (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) ? ch.flashGenerators : [];
      const out = [];
      for (let i = 0; i < 4; i++) {
        if (gens.length) {
          try {
            const raw = gens[i % gens.length]();
            if (raw && raw.question && raw.answer) {
              out.push({ q: fmtFrac(raw.question), a: fmtFrac(raw.answer), detail: fmtFrac(raw.detail || ''), cat: raw.category || ch.title });
              continue;
            }
          } catch (e) {}
        }
        // Fallback automatismes bank
        const ab = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK : [];
        if (ab.length) {
          const it = ab[(i * 7 + chosen.length * 3) % ab.length];
          try {
            const r = typeof it.gen === 'function' ? it.gen() : null;
            if (r) out.push({ q: fmtFrac(r.question), a: fmtFrac(r.answer), detail: fmtFrac(r.detail || ''), cat: it.title });
          } catch (e) {}
        }
      }
      return out;
    };

    return chosen.slice(0, 5).map((prob, idx) => ({
      num: idx + 1,
      prob,
      flashes: genFlashForChapter(prob.chId),
      culture: CULTURE_FLASH[idx % CULTURE_FLASH.length]
    }));
  }

  function openLivretVacancesPdf(opts) {
    const scope = (opts && opts.scope) || 'unlocked';
    const isTeacher = !!(document.getElementById('viewHub') || document.getElementById('hubHomeView'));
    const sessions = _collectSessions(scope);
    const today = new Date().toLocaleDateString('fr-FR');
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    const portalUrl = new URL('eleves.html', window.location.href).href.split('?')[0];
    const qrSvg = (typeof window.generateQrSvg === 'function') ? window.generateQrSvg(portalUrl, 86) : '';

    let subtitle = isTeacher
      ? `Édition Classe (${typeof getActiveClass === 'function' && getActiveClass() ? getActiveClass().name : '4e'}) • ${scope === 'all' ? 'Programme complet 4e' : 'Chapitres étudiés'}`
      : 'Livret individuel généré sur mesure d’après tes priorités et ta classe';
    let studentName = '';
    if (!isTeacher && window.PH_CLOUD && window.PH_CLOUD.getStudentFirstName) {
      studentName = window.PH_CLOUD.getStudentFirstName() || '';
    }

    const css = `
      @page { size: A4 portrait; margin: 10mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; line-height: 1.38; }
      .page { page-break-after: always; }
      .page:last-child { page-break-after: auto; }
      .cover { border: 2.5px solid #4f46e5; border-radius: 16px; padding: 18px 20px; background: linear-gradient(180deg, #eef2ff 0%, #ffffff 38%); display: flex; flex-direction: column; gap: 13px; }
      .cover-top { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #c7d2fe; padding-bottom: 10px; }
      .cover h1 { margin: 2px 0; font-size: 18pt; color: #1e1b4b; }
      .plan-table { width: 100%; border-collapse: collapse; font-size: 8.8pt; }
      .plan-table th, .plan-table td { border: 1.2px solid #cbd5e1; padding: 6px 8px; text-align: left; }
      .plan-table th { background: #1e3a8a; color: #ffffff; }
      .sess-card { border: 1.6px solid #cbd5e1; border-top: 5px solid #4f46e5; border-radius: 12px; padding: 10px 13px; margin-bottom: 12px; page-break-inside: avoid; }
      .sess-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 7px; }
      .flash-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 8px; }
      .flash-item { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 6px 8px; }
      .prob-box { background: #fffbeb; border: 1.3px solid #fcd34d; border-left: 4px solid #d97706; border-radius: 8px; padding: 7px 10px; margin-bottom: 7px; }
      .work-zone { height: 22mm; border-top: 1px dashed #cbd5e1; margin-top: 6px; background: repeating-linear-gradient(to bottom, transparent 0, transparent 6.5mm, #e2e8f0 6.5mm, #e2e8f0 6.8mm); }
      .trap-box { background: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; padding: 5px 9px; font-size: 8.4pt; margin-bottom: 6px; }
      .cult-box { background: #ecfdf5; border: 1px solid #86efac; border-radius: 8px; padding: 5px 9px; font-size: 8pt; color: #14532d; }
      .corr-sess { border: 1.3px solid #86efac; border-left: 5px solid #16a34a; border-radius: 10px; padding: 8px 11px; margin-bottom: 9px; background: #f0fdf4; page-break-inside: avoid; }
      .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.05; font-size: 0.92em; }
      .frac .num { border-bottom: 1.4px solid #0f172a; padding: 0 3px 1px; white-space: nowrap; }
      .frac .den { padding: 1px 3px 0; white-space: nowrap; }
      .ph-geo-corr-svg { margin: 6px auto 2px !important; max-width: 270px !important; }
      @media print { .no-print { display: none !important; } }
    `;

    const toolbar = `
      <div class="no-print" style="background:#0f172a; color:#fff; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <strong>☀️ Cahier de Vacances / Livret de Révision 4e (5 séances × 15 min + Corrigé détachable)</strong>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" onclick="window.opener && window.opener.PH_LIVRET_264.open({ scope: '${scope === 'all' ? 'unlocked' : 'all'}' }); window.close();" style="padding:5px 11px; border-radius:7px; border:1px solid #64748b; background:#1e293b; color:#fff; font-weight:800; cursor:pointer;">${scope === 'all' ? '🎯 Chapitres ouverts' : '🌐 Tout le programme 4e'}</button>
          <button type="button" onclick="window.opener && window.opener.PH_LIVRET_264.open({ scope: '${scope}' }); window.close();" style="padding:5px 11px; border-radius:7px; border:1px solid #64748b; background:#334155; color:#fff; font-weight:800; cursor:pointer;">🎲 Régénérer les questions</button>
          <button type="button" onclick="window.print()" style="padding:6px 14px; border-radius:7px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / PDF</button>
        </div>
      </div>`;

    const renderSessionBlock = (s) => `
      <div class="sess-card">
        <div class="sess-hdr">
          <strong style="font-size:10.5pt; color:#1e1b4b;">☀️ Séance ${s.num} / 5 — ${esc(s.prob.tag)} (15 min)</strong>
          <span style="font-size:8pt; font-weight:800; color:#475569;">Date : ..../.... &nbsp;•&nbsp; ☐ Terminée</span>
        </div>
        <div style="font-size:8.2pt; font-weight:900; color:#4338ca; margin-bottom:4px;">1. ⚡ Échauffement — 4 Automatismes (sans calculatrice)</div>
        <div class="flash-grid">
          ${s.flashes.map((fl, i) => `
            <div class="flash-item">
              <strong>Q${i + 1}.</strong> ${fl.q}
              <div style="margin-top:4px; color:#64748b; font-size:8pt;">Réponse : ..........................................</div>
            </div>`).join('')}
        </div>
        <div class="prob-box">
          <strong style="color:#92400e;">2. ✍️ Exercice d’application (${esc(s.prob.tag)}) :</strong><br>
          ${fmtFrac(s.prob.q)}
          <div class="work-zone"></div>
        </div>
        <div class="trap-box">
          <strong style="color:#991b1b;">3. 🕵️ Piège classique —</strong> ${fmtFrac(s.prob.trapQ)} &nbsp; <strong>☐ Vrai &nbsp; ☐ Faux</strong>
        </div>
        <div class="cult-box">
          <strong>🏛️ Flash Histoire (${esc(s.culture.who)}) :</strong> ${esc(s.culture.txt)}
        </div>
      </div>`;

    const renderCorrectionBlock = (s) => {
      const geoSvg = (typeof window.renderGeoCorrectionSvgHtml === 'function')
        ? window.renderGeoCorrectionSvgHtml(s.prob.q, s.prob.a, s.prob.detail, s.prob.tag, { compact: true })
        : '';
      return `
        <div class="corr-sess">
          <strong style="font-size:9.8pt; color:#14532d;">✅ Corrigé Séance ${s.num} — ${esc(s.prob.tag)}</strong>
          <div style="margin-top:4px; font-size:8.4pt;">
            <strong>1. Automatismes :</strong>
            ${s.flashes.map((fl, i) => `<span style="margin-right:10px;"><strong>Q${i + 1} :</strong> ${fl.a}</span>`).join(' • ')}
          </div>
          <div style="margin-top:4px; font-size:8.6pt;">
            <strong>2. Exercice :</strong> <strong>${fmtFrac(s.prob.a)}</strong> — ${fmtFrac(s.prob.detail)}
            ${geoSvg}
          </div>
          <div style="margin-top:4px; font-size:8.3pt; color:#991b1b;">
            <strong>3. Anti-piège :</strong> ${fmtFrac(s.prob.trapA)}
          </div>
        </div>`;
    };

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Cahier de Vacances &amp; Révision Maths 4e — Collège Paul Hermann</title><style>${css}</style></head><body>
      ${toolbar}

      <!-- PAGE 1 : COUVERTURE & PLANNING -->
      <div class="page">
        <div class="cover">
          <div class="cover-top">
            <div>
              <div style="font-size:8.5pt; font-weight:900; color:#4f46e5; text-transform:uppercase; letter-spacing:0.06em;">Collège Paul Hermann • Mathématiques 4<sup>e</sup> • ${today}</div>
              <h1>☀️ Mon Cahier de Révision &amp; Vacances 4<sup>e</sup></h1>
              <div style="font-size:9.2pt; font-weight:700; color:#475569;">${esc(subtitle)}</div>
            </div>
            <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:17mm; width:auto; border-radius:6px; border:1px solid #cbd5e1;">
          </div>

          <div style="display:grid; grid-template-columns:1.6fr 1fr; gap:12px; align-items:center;">
            <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px;">
              <div style="font-size:10pt; font-weight:800; margin-bottom:6px;">Nom / Prénom : ${studentName ? `<strong>${esc(studentName)}</strong>` : '.....................................................'}</div>
              <div style="font-size:9.5pt; font-weight:700; margin-bottom:6px;">Classe : ..................... &nbsp;&nbsp;•&nbsp;&nbsp; Objectif : <strong>5 séances × 15 min</strong></div>
              <div style="font-size:8.4pt; color:#334155; line-height:1.45;">
                <strong>Mode d’emploi bienveillant :</strong> fais <strong>1 séance de 15 min</strong> tous les 2 ou 3 jours sans te presser, au brouillon, puis détache les pages de <strong>Corrigé</strong> à la fin pour vérifier tes réponses et comprendre les schémas !
              </div>
            </div>
            <div style="background:#eef2ff; border:1.5px solid #a5b4fc; border-radius:12px; padding:9px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:4px;">
              <strong style="font-size:8.2pt; color:#1e1b4b;">📱 Portail Élèves &amp; Aides Audio</strong>
              <div>${qrSvg}</div>
              <span style="font-size:7.4pt; color:#4338ca; font-weight:800;">Scanne pour ouvrir les 31 Manipulateurs &amp; Fiches</span>
            </div>
          </div>

          <div>
            <strong style="font-size:10pt; color:#1e3a8a; display:block; margin-bottom:5px;">🗓️ Mon Planning de Révision (5 séances de 15 min)</strong>
            <table class="plan-table">
              <thead>
                <tr><th>Séance</th><th>Thème principal</th><th>Durée</th><th>Date</th><th>Bilan</th></tr>
              </thead>
              <tbody>
                ${sessions.map(s => `
                  <tr>
                    <td><strong>Séance ${s.num}</strong></td>
                    <td>${esc(s.prob.tag)} + 4 Automatismes + Piège</td>
                    <td>15 min</td>
                    <td>.... / ....</td>
                    <td>☐ Fait &nbsp; ☐ À revoir</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>

          <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:11px; padding:10px 13px; font-size:8.6pt; color:#14532d;">
            <strong>🏆 Bonus :</strong> si tu termines les 5 séances, apporte ton cahier à la rentrée ou valide tes ceintures sur le Portail Élèves !
          </div>
        </div>
      </div>

      <!-- PAGES 2 & 3 : LES 5 SÉANCES -->
      <div class="page">
        ${sessions.slice(0, 2).map(renderSessionBlock).join('')}
      </div>
      <div class="page">
        ${sessions.slice(2, 4).map(renderSessionBlock).join('')}
      </div>
      <div class="page">
        ${sessions.slice(4, 5).map(renderSessionBlock).join('')}
        <div style="border:1.5px dashed #94a3b8; border-radius:12px; padding:12px 14px; margin-top:10px; background:#f8fafc;">
          <strong style="color:#1e3a8a;">📝 Mon Bilan personnel de fin de livret :</strong>
          <div style="margin-top:6px; font-size:8.6pt;">• Ce que j’ai réussi facilement : ...................................................................................................................</div>
          <div style="margin-top:8px; font-size:8.6pt;">• La notion que j’aimerais revoir en classe : ................................................................................................</div>
        </div>
      </div>

      <!-- PAGE FINALE : CORRIGÉ DÉTACHABLE AVEC SCHÉMAS SVG -->
      <div class="page">
        <div style="border-bottom:3px solid #16a34a; padding-bottom:6px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center;">
          <h2 style="margin:0; font-size:13.5pt; color:#14532d;">✂️ Corrigé Détachable — Cahier de Révision 4<sup>e</sup></h2>
          <span style="font-size:8.2pt; font-weight:800; color:#475569;">Collège Paul Hermann • ${today}</span>
        </div>
        ${sessions.map(renderCorrectionBlock).join('')}
      </div>
    </body></html>`;

    const win = window.open('', '_blank', 'width=940,height=820');
    if (!win) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Autorise les pop-ups pour ouvrir le Cahier de Révision PDF.', 'warn');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
  }

  window.PH_LIVRET_264 = {
    open: openLivretVacancesPdf
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_livret_vac_v264',
      cat: '🖨️ PDF',
      icon: '☀️',
      label: 'Cahier de Vacances / Livret de Révision 4e (5 séances PDF A4 + Corrigé SVG)',
      kw: 'cahier vacances livret revision 5 seances pdf a4 corrige detacher brevet',
      run: () => openLivretVacancesPdf({ scope: 'unlocked' })
    });
  }
})();
