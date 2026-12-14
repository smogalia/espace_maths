/* ==========================================================================
 * MODULES PÉDAGOGIQUES v176 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 📊 Atelier « Médiane, Étendue & Moyenne Comparées » (Ch. 8 — Manip 23)
 *   2. 🔄 Rituel TBI « Vrai / Faux & Contre-Exemple » (12 cartes 4e)
 *   3. 📄 Générateur « Fiche d'Entraînement DNB / Problèmes Guidés » (PDF A4)
 *   4. 🧭 Accès rapide « Histoire des Maths » (mathematiciens.html)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
  const refreshManip = () => { if (typeof window.refreshManipLab === 'function') window.refreshManipLab(); };

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  /* ========================================================================
   * 1. 📊 ATELIER « MÉDIANE, ÉTENDUE & MOYENNE COMPARÉES » (CH. 8 — MANIP 23)
   * ======================================================================== */
  const medSt = {
    raw: [7, 15, 9, 12, 18, 10, 14], // 7 valeurs (impair -> médiane centrale)
    sorted: false,
    unit: 'pts'
  };

  function computeSeriesStats(arr) {
    const n = arr.length;
    const sum = arr.reduce((a, b) => a + b, 0);
    const mean = Math.round((sum / Math.max(1, n)) * 100) / 100;
    const asc = arr.slice().sort((a, b) => a - b);
    const min = asc[0];
    const max = asc[n - 1];
    const etendue = max - min;
    let median;
    if (n % 2 === 1) {
      median = asc[Math.floor(n / 2)];
    } else {
      median = (asc[n / 2 - 1] + asc[n / 2]) / 2;
    }
    return { n, sum, mean, asc, min, max, etendue, median };
  }

  function renderMedEtendueTab() {
    const st = computeSeriesStats(medSt.raw);
    const shown = medSt.sorted ? st.asc : medSt.raw;
    const fmt = (v) => Number(v).toString().replace('.', ',');
    const midIdx = Math.floor(shown.length / 2);
    const maxVal = Math.max(20, st.max);

    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 13px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn ${medSt.sorted ? 'btn-success' : 'btn-primary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mMedToggleSort()">
            ${medSt.sorted ? '✅ Triée dans l’ordre croissant' : '↕️ Ranger dans l’ordre croissant'}
          </button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mMedPreset([7,15,9,12,18,10,14],'pts')">7 notes (impair)</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mMedPreset([8,16,10,14,6,18],'pts')">6 notes (pair)</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="mMedPreset([22,31,19,25,28],'°C')">Températures (°C)</button>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="mMedAddVal()">+ Ajouter une valeur</button>
      </div>

      <!-- Barres comparatives + repérage de la médiane -->
      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:14px; padding:14px; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:0.8rem; font-weight:800; color:#475569;">
          ${medSt.sorted ? '📊 Série rangée du plus petit au plus grand :' : '🎲 Série brute (non triée) — clique sur « Ranger dans l’ordre croissant » avant de lire la médiane !'}
        </div>
        <div style="display:flex; align-items:flex-end; justify-content:center; gap:10px; min-height:145px; padding:8px; background:#f8fafc; border-radius:11px; border:1px dashed #cbd5e1;">
          ${shown.map((val, i) => {
            const hPx = Math.max(24, Math.round((val / maxVal) * 105));
            const isMed = medSt.sorted && (shown.length % 2 === 1 ? i === midIdx : (i === shown.length / 2 - 1 || i === shown.length / 2));
            const isExt = medSt.sorted && (i === 0 || i === shown.length - 1);
            const col = isMed ? '#16a34a' : (isExt ? '#d97706' : '#3b82f6');
            return `
              <div style="display:flex; flex-direction:column; align-items:center; gap:4px; min-width:44px;">
                <span style="font-family:monospace; font-weight:900; font-size:0.92rem; color:#0f172a;">${fmt(val)}</span>
                <div style="width:34px; height:${hPx}px; background:${col}; border-radius:7px 7px 0 0; border:1.5px solid #0f172a;"></div>
                <span style="font-size:0.7rem; font-weight:800; color:${isMed ? '#15803d' : '#64748b'};">${isMed ? 'MÉD' : `#${i + 1}`}</span>
              </div>`;
          }).join('')}
        </div>
      </div>

      <!-- 3 indicateurs clés : Moyenne / Médiane / Étendue -->
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; text-align:center;">
        <div style="background:#eff6ff; border:2px solid #2563eb; border-radius:12px; padding:10px;">
          <div style="font-size:0.72rem; font-weight:900; color:#1d4ed8;">MOYENNE</div>
          <div style="font-family:monospace; font-size:1.25rem; font-weight:900; color:#1e3a8a;">${fmt(st.mean)} ${esc(medSt.unit)}</div>
          <div style="font-size:0.74rem; color:#475569; font-weight:700;">${st.sum} ÷ ${st.n}</div>
        </div>
        <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:12px; padding:10px;">
          <div style="font-size:0.72rem; font-weight:900; color:#15803d;">MÉDIANE (Partage en 2)</div>
          <div style="font-family:monospace; font-size:1.25rem; font-weight:900; color:#14532d;">${fmt(st.median)} ${esc(medSt.unit)}</div>
          <div style="font-size:0.74rem; color:#166534; font-weight:700;">Au moins 50 % ≤ et ≥</div>
        </div>
        <div style="background:#fffbeb; border:2px solid #d97706; border-radius:12px; padding:10px;">
          <div style="font-size:0.72rem; font-weight:900; color:#b45309;">ÉTENDUE (Max − Min)</div>
          <div style="font-family:monospace; font-size:1.25rem; font-weight:900; color:#92400e;">${fmt(st.etendue)} ${esc(medSt.unit)}</div>
          <div style="font-size:0.74rem; color:#92400e; font-weight:700;">${fmt(st.max)} − ${fmt(st.min)}</div>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🔄 RITUEL TBI « VRAI / FAUX & CONTRE-EXEMPLE » (12 CARTES 4e)
   * ======================================================================== */
  const VF_CE_CARDS = [
    { cat: '📐 Géométrie', stmt: 'Si on double la longueur du côté d’un carré, on double aussi son aire.', isTrue: false, exp: 'FAUX ! Contre-exemple : carré de côté 3 cm → aire = 9 cm². Côté doublé = 6 cm → aire = 36 cm² (aire × 4, et non × 2).' },
    { cat: '📐 Géométrie', stmt: 'Dans un triangle rectangle, l’hypoténuse est toujours le côté le plus long.', isTrue: true, exp: 'VRAI ! Située en face de l’angle droit (90°), l’hypoténuse est toujours strictement plus longue que chacun des deux autres côtés.' },
    { cat: '± Relatifs', stmt: 'La somme de deux nombres négatifs est toujours un nombre négatif.', isTrue: true, exp: 'VRAI ! Exemple : (−4) + (−6) = −10 (on descend encore sur la droite graduée).' },
    { cat: '± Relatifs', stmt: 'Le produit de deux nombres négatifs est toujours un nombre négatif.', isTrue: false, exp: 'FAUX ! Contre-exemple : (−3) × (−5) = +15 (un produit de deux nombres de même signe est positif).' },
    { cat: '🍍 Fractions', stmt: 'Pour additionner deux fractions, il faut toujours qu’elles aient le même dénominateur.', isTrue: true, exp: 'VRAI ! On ne peut additionner des parts que si elles ont la même taille (même dénominateur).' },
    { cat: '🍍 Fractions', stmt: 'L’inverse d’un nombre relatif non nul a est toujours son opposé −a.', isTrue: false, exp: 'FAUX ! Contre-exemple : l’inverse de 4 est 1/4 (car 4 × 1/4 = 1), alors que son opposé est −4.' },
    { cat: '🌋 Puissances', stmt: 'Pour tout entier n, 10⁻ⁿ est un nombre négatif.', isTrue: false, exp: 'FAUX ! Contre-exemple : 10⁻² = 0,01 > 0. L’exposant négatif indique l’inverse d’une puissance de 10, pas un signe négatif.' },
    { cat: '🌋 Puissances', stmt: '10³ × 10⁴ est égal à 10⁷.', isTrue: true, exp: 'VRAI ! On additionne les exposants : 3 + 4 = 7 (1 000 × 10 000 = 10 000 000 = 10⁷).' },
    { cat: '⚖️ Calcul Littéral', stmt: 'Pour tout nombre x, l’égalité 3(x + 2) = 3x + 6 est vraie.', isTrue: true, exp: 'VRAI ! Distributivité simple : 3 × x + 3 × 2 = 3x + 6.' },
    { cat: '⚖️ Calcul Littéral', stmt: 'Pour tout nombre x, 2x + 3x est égal à 5x².', isTrue: false, exp: 'FAUX ! Contre-exemple : pour x = 2, 2×2 + 3×2 = 10, alors que 5 × 2² = 20. La bonne réduction est 5x.' },
    { cat: '🛍️ Proportionnalité', stmt: 'Un tarif de 12 € par kilogramme de letchis traduit une situation de proportionnalité.', isTrue: true, exp: 'VRAI ! Le prix est proportionnel à la masse (coefficient de proportionnalité = 12).' },
    { cat: '📊 Statistiques', stmt: 'La médiane d’une série est toujours égale à la moyenne de la série.', isTrue: false, exp: 'FAUX ! Contre-exemple : pour la série (1 ; 2 ; 100), la médiane vaut 2 alors que la moyenne vaut 103 ÷ 3 ≈ 34,3.' }
  ];
  const vfSt = { idx: 0, revealed: false };

  function openVfCounterExampleModal() {
    vfSt.revealed = false;
    let ov = document.getElementById('vfCounterOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'vfCounterOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:394; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeVfCounterExampleModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderVfCounterExampleModal();
  }

  function closeVfCounterExampleModal() {
    const ov = document.getElementById('vfCounterOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderVfCounterExampleModal() {
    const ov = document.getElementById('vfCounterOverlay');
    if (!ov || ov.style.display === 'none') return;
    const item = VF_CE_CARDS[vfSt.idx];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:840px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🔄 Vrai / Faux &amp; Contre-Exemple (${vfSt.idx + 1} / ${VF_CE_CARDS.length})</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="vfNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="vfNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="vfRand()">🎲</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeVfCounterExampleModal()">✕</button>
          </div>
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(item.cat)}</span>
        <div style="background:#0f172a; color:#ffffff; border-radius:16px; padding:22px; font-size:clamp(1.15rem, 2.3vw, 1.5rem); font-weight:900; line-height:1.45;">
          « ${esc(item.stmt)} »
        </div>

        <div style="display:flex; justify-content:center; gap:12px; flex-wrap:wrap;">
          <button type="button" class="btn btn-success" style="padding:9px 22px; font-size:0.96rem;" onclick="vfReveal()">✅ VRAI (Justifier)</button>
          <button type="button" class="btn btn-secondary" style="border-color:#dc2626; color:#991b1b; font-weight:900; padding:9px 22px; font-size:0.96rem;" onclick="vfReveal()">❌ FAUX (Donner un contre-exemple)</button>
        </div>

        ${vfSt.revealed ? `
          <div style="background:${item.isTrue ? '#dcfce7' : '#fee2e2'}; border:2px solid ${item.isTrue ? '#16a34a' : '#dc2626'}; border-radius:13px; padding:12px 16px; font-weight:900; color:${item.isTrue ? '#14532d' : '#991b1b'};">
            ${esc(item.exp)}
          </div>` : ''}
      </div>`;
  }

  /* ========================================================================
   * 3. 📄 GÉNÉRATEUR « FICHE D'ENTRAÎNEMENT DNB / PROBLÈMES GUIDÉS » (PDF A4)
   * ======================================================================== */
  const dnbGSt = { chId: '' };

  function openGuidedProblemsPdfModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'pythagore');
    dnbGSt.chId = chId || dnbGSt.chId || fallback;

    let ov = document.getElementById('guidedProbPdfOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'guidedProbPdfOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:395; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeGuidedProblemsPdfModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderGuidedProblemsPdfModal();
  }

  function closeGuidedProblemsPdfModal() {
    const ov = document.getElementById('guidedProbPdfOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderGuidedProblemsPdfModal() {
    const ov = document.getElementById('guidedProbPdfOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:660px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">📄 Fiche Problèmes Guidés / Prépa DNB (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeGuidedProblemsPdfModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="gpPdfSetCh(this.value)">
            ${chapters.map(c => `<option value="${esc(c.id)}" ${dnbGSt.chId === c.id ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
        </label>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
          💡 Génère une fiche A4 de <strong>2 problèmes complets guidés étape par étape</strong> (avec coup de pouce méthodologique) + <strong>corrigé détaillé en page 2</strong>, éditable et copiable vers Docs / Word.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printGuidedProblemsPdf()">🖨️ Générer la Fiche Problèmes (PDF)</button>
        </div>
      </div>`;
  }

  function printGuidedProblemsPdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === dnbGSt.chId) || chapters[0];
    if (!ch) return;
    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    const qs = [];
    const seen = new Set();
    let guard = 0;
    while (qs.length < 4 && guard < 70 && gens.length) {
      guard++;
      try {
        const it = gens[Math.floor(Math.random() * gens.length)]();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            qs.push({ cat: it.category || ch.title, q: it.question, a: String(it.answer), detail: it.detail || '' });
          }
        }
      } catch (e) {}
    }
    const p1 = qs.slice(0, 2);
    const p2 = qs.slice(2, 4);

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Problèmes Guidés — ${esc(ch.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm 11mm; font-size: 9.6pt; line-height: 1.45; }
        .hdr { background: linear-gradient(120deg,#102b4c,#3730a3); color: #fff; border-radius: 11px; padding: 11px 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .pbox { border: 1.6px solid #cbd5e1; border-radius: 10px; padding: 10px 13px; margin-bottom: 11px; page-break-inside: avoid; }
        .hint { background: #eef2ff; border-left: 4px solid #4f46e5; padding: 6px 10px; border-radius: 0 7px 7px 0; font-size: 8.8pt; color: #1e1b4b; margin: 6px 0; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="hdr">
        <div>
          <div style="font-size:13pt; font-weight:900;">📄 Problèmes Guidés / Prépa Fin de 4<sup>e</sup> — ${esc(ch.tag)} : ${esc(ch.title)}</div>
          <div style="font-size:8.6pt; color:#c7d2fe;">Collège Paul Hermann • Rédige chaque étape et conclue par une phrase réponse</div>
        </div>
        <div style="font-size:9pt; font-weight:800;">Nom : _____________________</div>
      </div>

      <div class="pbox">
        <div style="font-weight:900; color:#1e3a8a; font-size:10.5pt;">🎯 Problème 1 — Mise en route guidée</div>
        <div class="hint">💡 <strong>Coup de pouce :</strong> Repère les données utiles, applique la règle du chapitre et vérifie l’unité.</div>
        <ol style="margin:6px 0; padding-left:18px;">
          ${p1.map(item => `<li style="margin-bottom:8px;">${item.q}<div style="color:#94a3b8; margin-top:4px;">.......................................................................................................................................</div></li>`).join('')}
        </ol>
      </div>

      <div class="pbox">
        <div style="font-weight:900; color:#1e3a8a; font-size:10.5pt;">🏆 Problème 2 — Approfondissement &amp; Justification</div>
        <div class="hint">💡 <strong>Coup de pouce :</strong> Détaille tes calculs intermédiaires avant de conclure.</div>
        <ol style="margin:6px 0; padding-left:18px;">
          ${p2.map(item => `<li style="margin-bottom:8px;">${item.q}<div style="color:#94a3b8; margin-top:4px;">.......................................................................................................................................</div></li>`).join('')}
        </ol>
      </div>

      <div class="page-break">
        <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px;">✅ Corrigé Détaillé — Problèmes Guidés (${esc(ch.tag)} : ${esc(ch.title)})</h2>
        <ol style="line-height:1.65;">
          ${qs.map(item => `<li><strong>${esc(item.cat)} :</strong> ${esc(stripHtml(item.q))} → <strong style="color:#15803d;">${item.a}</strong> ${item.detail ? `<em>(${esc(stripHtml(item.detail))})</em>` : ''}</li>`).join('')}
        </ol>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'medetendue', label: '📊 Médiane & Étendue', render: renderMedEtendueTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_medet',   cat: '🧱 Manip',  icon: '📊', label: 'Atelier Médiane, Étendue & Moyenne Comparées (Ch. 8)', kw: 'mediane etendue moyenne ordre croissant statistiques', run: () => window.openManipLab && window.openManipLab('medetendue') });
    window.registerCmdTool({ id: 'tool_vfce',    cat: '🔄 Rituel', icon: '🔄', label: 'Rituel « Vrai / Faux & Contre-Exemple » (12 cartes 4e)', kw: 'vrai faux contre exemple justification demonstration', run: openVfCounterExampleModal });
    window.registerCmdTool({ id: 'pdf_guidedpb', cat: '🖨️ PDF',    icon: '📄', label: 'Fiche Problèmes Guidés / Prépa DNB (PDF A4)', kw: 'problemes guides brevet dnb fiche pdf', run: () => openGuidedProblemsPdfModal() });
    window.registerCmdTool({ id: 'open_hist176', cat: '📜 Histoire', icon: '📜', label: 'Galerie « Les maths ont une histoire » (mathematiciens.html)', kw: 'histoire mathematiciens expose biographie', run: () => window.open('mathematiciens.html', '_blank', 'noopener') });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVfCounterExampleModal();
      closeGuidedProblemsPdfModal();
    }
  });

  // Expose minimal clean API
  window.mMedToggleSort = () => { medSt.sorted = !medSt.sorted; refreshManip(); };
  window.mMedPreset = (arr, u) => { medSt.raw = arr.slice(); medSt.unit = u; medSt.sorted = false; refreshManip(); };
  window.mMedAddVal = () => { if (medSt.raw.length < 9) { medSt.raw.push(Math.floor(Math.random() * 13) + 6); medSt.sorted = false; refreshManip(); } };

  window.openVfCounterExampleModal = openVfCounterExampleModal;
  window.closeVfCounterExampleModal = closeVfCounterExampleModal;
  window.vfNav = (d) => { vfSt.idx = (vfSt.idx + d + VF_CE_CARDS.length) % VF_CE_CARDS.length; vfSt.revealed = false; renderVfCounterExampleModal(); };
  window.vfRand = () => { vfSt.idx = Math.floor(Math.random() * VF_CE_CARDS.length); vfSt.revealed = false; renderVfCounterExampleModal(); };
  window.vfReveal = () => { vfSt.revealed = !vfSt.revealed; renderVfCounterExampleModal(); };

  window.openGuidedProblemsPdfModal = openGuidedProblemsPdfModal;
  window.closeGuidedProblemsPdfModal = closeGuidedProblemsPdfModal;
  window.gpPdfSetCh = (id) => { dnbGSt.chId = id; };
  window.printGuidedProblemsPdf = printGuidedProblemsPdf;
})();
