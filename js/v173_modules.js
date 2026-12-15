/* ==========================================================================
 * MODULES PÉDAGOGIQUES v173 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🎤 Atelier « Justification à l'Oral / Cartes Méthode » (TBI)
 *   2. 🏠 Générateur « Fiche Maison / Devoir Court Sans Écran » (PDF A4)
 *   3. ⚖️ Simulateur « Équations à Balance / Étapes Guidées » (Ch. 5 — Manip 19)
 *   4. 📊 Tableau de Bord Rapide « Bilan de Séance Express » (TBI + Pronote)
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
   * 1. 🎤 ATELIER « JUSTIFICATION À L'ORAL / CARTES MÉTHODE » (TBI)
   * ======================================================================== */
  const fmtMath = (s) => {
    const mkF = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
    let out = esc(s);
    // Fractions composées entre parenthèses ex: (1+1)/(2+3) ou (2 + 3 + 5)/7
    out = out.replace(/\(([^()]+)\)\/\(([^()]+)\)/g, (_, a, b) => mkF(a, b));
    out = out.replace(/\(([^()]+)\)\/(\d+)/g, (_, a, b) => mkF(a, b));
    // Rapports géométriques de Thalès (AM/AB, AN/AC, MN/BC, etc.)
    out = out.replace(/\b([A-Z]{2})\/([A-Z]{2})\b/g, (_, a, b) => mkF(a, b));
    // Fractions numériques collées (1/2, 5/6, 10/7, 1/100...) sans toucher aux scores '16 / 20' ni 'km/h'
    out = out.replace(/(?<![\w/])(\d+)\/(\d+)(?![\w/])/g, (_, a, b) => mkF(a, b));
    return out;
  };

  const ORAL_CARDS_4E = [
    {
      theme: '📐 Pythagore',
      cat: '📐 Pythagore (Calculer l’hypoténuse)',
      prompt: 'Le triangle ABC est rectangle en A avec AB = 6 cm et AC = 8 cm. Explique à voix haute comment calculer BC.',
      connectors: ['On sait que…', 'Or, d’après le théorème de Pythagore…', 'Donc BC² = …', 'D’où BC = √… = … cm.'],
      model: '« On sait que le triangle ABC est rectangle en A et que son hypoténuse est [BC]. Or, d’après le théorème de Pythagore, BC² = AB² + AC² = 6² + 8² = 36 + 64 = 100. Donc BC = √100 = 10 cm. »'
    },
    {
      theme: '📐 Pythagore',
      cat: '📐 Pythagore (Réciproque / Contraposée)',
      prompt: 'Un triangle DEF a des côtés de 5 cm, 6 cm et 8 cm. Justifie à l’oral s’il est rectangle ou non.',
      connectors: ['Le plus grand côté est…', 'D’une part…', 'D’autre part…', 'On constate que… donc d’après la contraposée…'],
      model: '« Le plus grand côté est [EF] = 8 cm. D’une part, EF² = 8² = 64. D’autre part, DE² + DF² = 5² + 6² = 25 + 36 = 61. On constate que 64 ≠ 61 : l’égalité de Pythagore n’est pas vérifiée, donc le triangle DEF n’est pas rectangle. »'
    },
    {
      theme: '📐 Thalès',
      cat: '📐 Thalès (Triangles emboîtés)',
      prompt: 'Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). Explique comment écrire l’égalité des rapports.',
      connectors: ['Les points A, M, B et A, N, C sont alignés…', 'De plus, les droites (MN) et (BC) sont parallèles…', 'D’après le théorème de Thalès…', 'En utilisant le produit en croix…'],
      model: '« Dans le triangle ABC, M appartient à [AB], N appartient à [AC] et les droites (MN) et (BC) sont parallèles. D’après le théorème de Thalès, on a AM/AB = AN/AC = MN/BC, puis on calcule la longueur cherchée par produit en croix. »'
    },
    {
      theme: '📐 Cosinus',
      cat: '📐 Cosinus d’un angle aigu',
      prompt: 'Dans le triangle EFG rectangle en F, on connaît EG = 10 cm et l’angle Ê = 35°. Explique comment calculer EF.',
      connectors: ['Dans le triangle EFG rectangle en F…', 'Le côté [EF] est le côté adjacent…', 'On utilise cos(Ê) = …', 'Donc EF = … × cos(35°).'],
      model: '« Dans le triangle EFG rectangle en F, l’hypoténuse est [EG] = 10 cm et [EF] est le côté adjacent à l’angle Ê. On écrit cos(Ê) = EF/EG, donc cos(35°) = EF/10. Par produit en croix, EF = 10 × cos(35°) ≈ 8,2 cm. »'
    },
    {
      theme: '± Relatifs',
      cat: '± Relatifs & Priorités opératoires',
      prompt: 'Explique à l’oral comment calculer A = −3 + 5 × (−2) sans tomber dans le piège.',
      connectors: ['La multiplication est prioritaire sur…', 'Pour multiplier deux nombres de signes contraires…', 'Ensuite, pour additionner deux nombres négatifs…'],
      model: '« La multiplication est prioritaire sur l’addition : je calcule d’abord 5 × (−2) = −10 (signes contraires). Ensuite, j’additionne −3 + (−10) = −13. »'
    },
    {
      theme: '🍍 Fractions',
      cat: '🍍 Fractions (Addition)',
      prompt: 'Explique pourquoi 1/2 + 1/3 ne vaut pas 2/5 et comment effectuer ce calcul.',
      connectors: ['On n’additionne jamais les dénominateurs…', 'Il faut d’abord mettre au même dénominateur…', 'Ensuite, on additionne uniquement les numérateurs…'],
      model: '« On n’additionne jamais les dénominateurs entre eux. Je mets les deux fractions sur 6 : 1/2 = 3/6 et 1/3 = 2/6, puis j’additionne les numérateurs : 3/6 + 2/6 = 5/6. »'
    },
    {
      theme: '🍍 Fractions',
      cat: '🍍 Fractions (Division)',
      prompt: 'Explique à l’oral comment calculer 3/4 ÷ 2/5.',
      connectors: ['Diviser par une fraction revient à…', 'L’inverse de 2/5 est…', 'Ensuite, on multiplie numérateurs et dénominateurs…'],
      model: '« Diviser par une fraction revient à multiplier par son inverse. L’inverse de 2/5 est 5/2. Donc 3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8. »'
    },
    {
      theme: '⚖️ Calcul littéral & Équations',
      cat: '⚖️ Résoudre une équation',
      prompt: 'Explique comment résoudre l’équation 3x + 4 = 19 en justifiant chaque étape.',
      connectors: ['Pour isoler le terme en x, je soustrais… des deux côtés', 'On obtient…', 'Enfin, je divise les deux membres par…'],
      model: '« Pour isoler 3x, je soustrais 4 des deux côtés de l’égalité : 3x = 19 − 4 = 15. Ensuite, je divise les deux membres par 3 : x = 15 ÷ 3 = 5. »'
    },
    {
      theme: '⚖️ Calcul littéral & Équations',
      cat: '🔤 Distributivité (Développer)',
      prompt: 'Explique à l’oral comment développer et réduire B = −2(3x − 5).',
      connectors: ['Je distribue −2 sur chacun des termes…', 'Attention à la règle des signes…', 'On obtient finalement…'],
      model: '« Je distribue −2 sur 3x puis sur −5 : (−2) × 3x = −6x et (−2) × (−5) = +10. Donc B = −6x + 10. »'
    },
    {
      theme: '🌋 Puissances',
      cat: '🌋 Notation scientifique',
      prompt: 'Explique comment écrire le nombre 45 000 en notation scientifique.',
      connectors: ['Une notation scientifique s’écrit a × 10ⁿ avec…', 'Je place la virgule pour obtenir…', 'Je compte le nombre de rangs…'],
      model: '« En notation scientifique, le nombre devant la puissance de 10 doit être compris entre 1 et 10 (exclu). Je prends 4,5 et je décale la virgule de 4 rangs vers la droite : 45 000 = 4,5 × 10⁴. »'
    },
    {
      theme: '🛍️ Proportionnalité & %',
      cat: '🛍️ Proportionnalité & Graphique',
      prompt: 'Explique comment vérifier sur un graphique si deux grandeurs sont proportionnelles.',
      connectors: ['Pour qu’un graphique traduise une situation de proportionnalité…', 'Il faut deux conditions…', 'Alignés ET passant par…'],
      model: '« Un graphique représente une situation de proportionnalité si et seulement si tous les points sont alignés sur une droite passant par l’origine du repère (0 ; 0). »'
    },
    {
      theme: '🛍️ Proportionnalité & %',
      cat: '🏷️ Appliquer une remise (%)',
      prompt: 'Une paire de baskets à 60 € est soldée à −20 %. Explique comment calculer le nouveau prix.',
      connectors: ['On peut d’abord calculer le montant de la remise…', 'Ou multiplier directement par…', 'Le nouveau prix vaut donc…'],
      model: '« 20 % de 60 € représente 12 € de remise, donc le nouveau prix est 60 − 12 = 48 €. On peut aussi multiplier directement par 0,80 : 60 × 0,80 = 48 €. »'
    },
    {
      theme: '⏱️ Vitesse & Durées',
      cat: '⏱️ Vitesse & Durées',
      prompt: 'Un cycliste roule à 24 km/h pendant 1 h 30 min. Explique comment calculer la distance parcourue.',
      connectors: ['Attention à la conversion de la durée…', '30 minutes représentent…', 'On utilise ensuite la relation d = v × t…'],
      model: '« Attention : 1 h 30 min = 1,5 h (et non 1,3 h). On applique d = v × t = 24 × 1,5 = 36 km. »'
    },
    {
      theme: '📊 Stats & Probas',
      cat: '📊 Médiane d’une série statistique',
      prompt: 'Explique la méthode pour trouver la médiane de la série : 14 ; 7 ; 19 ; 11 ; 12.',
      connectors: ['Première étape obligatoire : ranger…', 'Comme il y a 5 valeurs…', 'La médiane est la valeur centrale…'],
      model: '« Je commence toujours par ranger la série dans l’ordre croissant : 7 ; 11 ; 12 ; 14 ; 19. Comme il y a 5 valeurs, la médiane est la 3e valeur, soit 12. »'
    },
    {
      theme: '📊 Stats & Probas',
      cat: '🎲 Probabilité simple',
      prompt: 'Un sac contient 3 boules rouges et 5 boules bleues. Explique comment calculer la probabilité de tirer une boule rouge.',
      connectors: ['Il y a en tout… boules (issues possibles)', 'Parmi elles,… sont favorables', 'La probabilité vaut donc…'],
      model: '« Il y a 3 + 5 = 8 boules au total et toutes ont la même chance d’être tirées. Il y a 3 boules rouges, donc la probabilité est 3/8 = 0,375 (soit 37,5 %). »'
    },
    {
      theme: '🧊 Espace & Volumes',
      cat: '🧊 Volume d’une pyramide / d’un cône',
      prompt: 'Explique comment calculer le volume d’une pyramide à base carrée de côté 6 cm et de hauteur 10 cm.',
      connectors: ['On calcule d’abord l’aire de la base…', 'On applique la formule V = …', 'On n’oublie surtout pas de diviser par…'],
      model: '« L’aire de la base carrée vaut 6 × 6 = 36 cm². Pour une pyramide, V = (Aire de la base × hauteur) ÷ 3 = (36 × 10) ÷ 3 = 120 cm³. »'
    }
  ];

  const oralSt = { idx: 0, showModel: false, selectedThemes: [] };

  function getFilteredOralCards() {
    if (!oralSt.selectedThemes.length) return ORAL_CARDS_4E;
    const f = ORAL_CARDS_4E.filter(c => oralSt.selectedThemes.includes(c.theme));
    return f.length ? f : ORAL_CARDS_4E;
  }

  function openOralJustifModal() {
    oralSt.showModel = false;
    let ov = document.getElementById('oralJustifOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'oralJustifOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:388; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeOralJustifModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderOralJustifModal();
  }

  function closeOralJustifModal() {
    const ov = document.getElementById('oralJustifOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderOralJustifModal() {
    const ov = document.getElementById('oralJustifOverlay');
    if (!ov || ov.style.display === 'none') return;
    const allThemes = [...new Set(ORAL_CARDS_4E.map(c => c.theme))];
    const list = getFilteredOralCards();
    if (oralSt.idx >= list.length) oralSt.idx = 0;
    const item = list[oralSt.idx];

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:900px; width:100%; max-height:92vh; overflow-y:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🎤 Justification à l’Oral &amp; Connecteurs (${oralSt.idx + 1} / ${list.length})</strong>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="ojNav(-1)">⬅️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="ojNav(1)">➡️</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="ojRand()">🎲 Aléatoire</button>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeOralJustifModal()">✕</button>
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
          <span style="font-size:0.76rem; font-weight:900; color:#475569;">Choisir thème(s) :</span>
          <button type="button" class="ritual-chip-btn ${oralSt.selectedThemes.length === 0 ? 'is-on' : ''}" onclick="ojToggleTheme('all')">🔀 Tous (${ORAL_CARDS_4E.length})</button>
          ${allThemes.map(t => {
            const on = oralSt.selectedThemes.includes(t);
            const cnt = ORAL_CARDS_4E.filter(x => x.theme === t).length;
            return `<button type="button" class="ritual-chip-btn ${on ? 'is-on' : ''}" onclick="ojToggleTheme('${esc(t)}')">${esc(t)} (${cnt})</button>`;
          }).join('')}
        </div>

        <span class="flash-cat-pill" style="align-self:flex-start;">${esc(item.cat)}</span>
        <div id="ojPromptTxt" style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:15px; padding:18px 20px; font-size:clamp(1.1rem, 2.2vw, 1.42rem); font-weight:900; line-height:1.48; display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <span>${fmtMath(item.prompt)}</span>
          <button type="button" class="btn btn-ghost" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('ojPromptTxt'), this)">🔊 Lire</button>
        </div>

        <div style="background:#f8fafc; border:1.8px solid #cbd5e1; border-radius:14px; padding:13px 15px;">
          <div style="font-size:0.78rem; font-weight:900; color:#4338ca; text-transform:uppercase; margin-bottom:8px;">🗣️ Boîte à mots &amp; connecteurs logiques à utiliser :</div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${item.connectors.map(c => `<span style="background:#eef2ff; border:1.5px solid #818cf8; color:#1e1b4b; font-weight:800; padding:5px 11px; border-radius:999px; font-size:0.88rem;">« ${fmtMath(c)} »</span>`).join('')}
          </div>
        </div>

        ${oralSt.showModel ? `
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:14px; padding:13px 16px; color:#14532d; font-weight:800; font-size:0.95rem; line-height:1.58;">
            ✅ <strong>Exemple de rédaction / justification attendue :</strong><br>
            ${fmtMath(item.model)}
          </div>` : ''}

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.8rem; color:#64748b; font-weight:700;">Astuce TBI : fais passer 2 élèves à l’oral en s’appuyant sur les étiquettes bleues.</span>
          <button type="button" class="btn btn-primary" onclick="ojToggleModel()">
            ${oralSt.showModel ? '🙈 Masquer le modèle' : '👀 Voir le modèle de rédaction'}
          </button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * 2. 🏠 GÉNÉRATEUR « FICHE MAISON / DEVOIR COURT SANS ÉCRAN » (PDF A4)
   * ======================================================================== */
  const hmSt = { chId: '', dueText: 'Pour le prochain cours' };

  const HOMEWORK_ENIGMAS = [
    { q: '🐝 Énigme de la Ruche : Paul Hermann range des pots de miel. S’il en met 3 par boîte, il lui en reste 2. S’il en a moins de 15 et plus de 10, combien a-t-il de pots ?', a: '11 ou 14 pots (3×3+2 = 11 et 3×4+2 = 14).' },
    { q: '🌋 Énigme du Volcan : Un randonneur monte au Piton de la Fournaise à 3 km/h et redescend le même sentier de 6 km à 6 km/h. Quelle a été sa durée totale de marche ?', a: '2 h + 1 h = 3 heures au total.' },
    { q: '🔢 Énigme des Relatifs : Trouve deux nombres entiers relatifs dont la somme vaut −3 et dont le produit vaut −10.', a: '−5 et +2 (car −5 + 2 = −3 et (−5) × 2 = −10).' },
    { q: '📐 Énigme du Triangle : Je suis un triangle rectangle dont les trois côtés sont des nombres entiers consécutifs. Qui suis-je ?', a: 'Le triangle de côtés 3, 4 et 5 (car 3² + 4² = 9 + 16 = 25 = 5²).' }
  ];

  function openHomeworkNoScreenModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'pythagore');
    hmSt.chId = chId || hmSt.chId || fallback;

    let ov = document.getElementById('homeworkNoScreenOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'homeworkNoScreenOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:389; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeHomeworkNoScreenModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderHomeworkNoScreenModal();
  }

  function closeHomeworkNoScreenModal() {
    const ov = document.getElementById('homeworkNoScreenOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderHomeworkNoScreenModal() {
    const ov = document.getElementById('homeworkNoScreenOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:650px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.08rem; color:#1e3a8a;">🏠 Fiche Maison / Devoir Court Sans Écran (PDF A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeHomeworkNoScreenModal()">✕ Fermer</button>
        </div>
        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre travaillé :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="hmSet('ch',this.value)">
            ${chapters.map(c => `<option value="${esc(c.id)}" ${hmSt.chId === c.id ? 'selected' : ''}>${esc(c.tag)} — ${esc(c.title)}</option>`).join('')}
          </select>
        </label>
        <label style="font-size:0.86rem; font-weight:800;">📅 Échéance affichée sur la fiche :
          <input type="text" value="${esc(hmSt.dueText)}" style="width:100%; margin-top:4px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:800;" oninput="hmSet('due',this.value)">
        </label>
        <div style="font-size:0.82rem; color:#475569; font-weight:700; background:#f8fafc; border:1.3px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
          💡 Génère une fiche papier autonome (<strong>1 rappel visuel + 3 exercices progressifs + 1 petite énigme</strong>) avec le <strong>corrigé en page 2</strong>, éditable et copiable vers Docs / Word.
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printHomeworkNoScreenPdf()">🖨️ Générer la Fiche Maison (PDF)</button>
        </div>
      </div>`;
  }

  function printHomeworkNoScreenPdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === hmSt.chId) || chapters[0];
    if (!ch) return;
    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    const qs = [];
    const seen = new Set();
    let guard = 0;
    while (qs.length < 3 && guard < 60 && gens.length) {
      guard++;
      try {
        const it = gens[Math.floor(Math.random() * gens.length)]();
        if (it && it.question && it.answer) {
          const qt = stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            qs.push({ q: it.question, a: String(it.answer), detail: it.detail || '' });
          }
        }
      } catch (e) {}
    }
    const enigma = HOMEWORK_ENIGMAS[Math.floor(Math.random() * HOMEWORK_ENIGMAS.length)];

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Maison — ${esc(ch.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 10mm 11mm; font-size: 9.6pt; line-height: 1.44; }
        .hdr { background: linear-gradient(120deg,#102b4c,#0f766e); color: #fff; border-radius: 11px; padding: 11px 15px; margin-bottom: 10px; display: flex; justify-content: space-between; align-items: center; }
        .memo { background: #f0fdfa; border: 1.5px solid #5eead4; border-radius: 9px; padding: 8px 12px; margin-bottom: 10px; font-size: 9pt; }
        .ex { border: 1.4px solid #cbd5e1; border-radius: 9px; padding: 8px 12px; margin-bottom: 9px; page-break-inside: avoid; }
        .enigma { background: #fefce8; border: 1.6px dashed #ca8a04; border-radius: 9px; padding: 9px 12px; margin-top: 10px; }
        .page-break { page-break-before: always; }
        .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
        .frac .num { border-bottom:1.3px solid #0f172a; padding:0 2px; }
      </style></head><body>
      <div class="hdr">
        <div>
          <div style="font-size:13pt; font-weight:900;">🏠 Fiche Maison Sans Écran — ${esc(ch.tag)} : ${esc(ch.title)}</div>
          <div style="font-size:8.6pt; color:#ccfbf1;">Collège Paul Hermann • ${esc(hmSt.dueText)} • Travail soigné sur le cahier ou sur la fiche</div>
        </div>
        <div style="font-size:9pt; font-weight:800;">Nom : _____________________</div>
      </div>

      <div class="memo">
        <strong>📌 Coup de pouce méthode :</strong> ${esc(ch.methodSummary || ch.summary || 'Lis attentivement chaque énoncé, écris les étapes intermédiaires et encadre ton résultat final.')}
      </div>

      ${qs.map((item, idx) => `
        <div class="ex">
          <strong>Exercice ${idx + 1} :</strong> ${item.q}
          <div style="color:#64748b; margin-top:7px;">Ta rédaction : __________________________________________________________________________________________</div>
        </div>`).join('')}

      <div class="enigma">
        <strong>🧩 Défi Bonus (Sans calculatrice) :</strong> ${esc(enigma.q)}<br>
        <span style="color:#64748b;">Réponse &amp; explication : ________________________________________________________________________________</span>
      </div>

      <div class="page-break">
        <h2 style="color:#0f766e; border-bottom:2px solid #0f766e; padding-bottom:5px;">✅ Corrigé — Fiche Maison (${esc(ch.tag)} : ${esc(ch.title)})</h2>
        <ol style="line-height:1.6;">
          ${qs.map(item => `<li>${esc(stripHtml(item.q))} → <strong style="color:#15803d;">${item.a}</strong> ${item.detail ? `<em>(${esc(stripHtml(item.detail))})</em>` : ''}</li>`).join('')}
        </ol>
        <p><strong>🧩 Défi Bonus :</strong> <strong style="color:#15803d;">${esc(enigma.a)}</strong></p>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 3. ⚖️ SIMULATEUR « ÉQUATIONS À BALANCE / ÉTAPES GUIDÉES » (CH. 5 — MANIP 19)
   * ======================================================================== */
  const EQ_BANK = [
    { label: '3x + 4 = 19', aL: 3, bL: 4, aR: 0, bR: 19, sol: 5 },
    { label: '4x − 5 = 15', aL: 4, bL: -5, aR: 0, bR: 15, sol: 5 },
    { label: '5x + 2 = 2x + 14', aL: 5, bL: 2, aR: 2, bR: 14, sol: 4 },
    { label: '6x − 3 = 2x + 9', aL: 6, bL: -3, aR: 2, bR: 9, sol: 3 }
  ];
  const eqSt = { idx: 0, curAL: 3, curBL: 4, curAR: 0, curBR: 19, log: [] };

  eqSt.mode = 'guided'; // 'guided' | 'free'
  eqSt.freeLevel = 1;   // 1: ax+b=d | 2: ax+b=cx+d
  eqSt.freeSol = 4;
  eqSt.freeFb = 'Applique la MÊME opération des deux côtés de la balance pour isoler x.';
  eqSt.freeCustomC = 3;
  eqSt.freeCustomX = 1;
  eqSt.freeCustomDiv = 2;

  function loadEqPreset(idx) {
    const e = EQ_BANK[idx % EQ_BANK.length];
    eqSt.idx = idx % EQ_BANK.length;
    eqSt.curAL = e.aL; eqSt.curBL = e.bL; eqSt.curAR = e.aR; eqSt.curBR = e.bR;
    eqSt.log = [];
    eqSt.freeFb = 'Applique la MÊME opération des deux côtés de la balance pour isoler x.';
  }

  function genFreeEq(lvl) {
    if (lvl !== undefined) eqSt.freeLevel = lvl;
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const sol = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8]);
    let aL, bL, aR, bR;
    if (eqSt.freeLevel === 1) {
      aL = pick([2, 3, 4, 5, 6]);
      aR = 0;
      bL = pick([-12, -9, -7, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9]);
      bR = aL * sol + bL;
    } else {
      aR = pick([1, 2, 3, 4]);
      aL = aR + pick([2, 3, 4]);
      bL = pick([-10, -7, -5, -3, 3, 4, 5, 8, 9]);
      bR = (aL - aR) * sol + bL;
    }
    eqSt.curAL = aL; eqSt.curBL = bL; eqSt.curAR = aR; eqSt.curBR = bR;
    eqSt.freeSol = sol;
    eqSt.log = [];
    eqSt.freeFb = 'Équation générée ! Applique la même opération aux deux plateaux pour isoler x.';
  }

  function formatMember(a, b) {
    const parts = [];
    if (a !== 0) parts.push(a === 1 ? 'x' : (a === -1 ? '−x' : `${a}x`));
    if (b > 0) parts.push(parts.length ? `+ ${b}` : `${b}`);
    if (b < 0) parts.push(parts.length ? `− ${Math.abs(b)}` : `−${Math.abs(b)}`);
    return parts.length ? parts.join(' ') : '0';
  }

  function renderEqBalanceTab() {
    const solved = (eqSt.curAL === 1 && eqSt.curBL === 0 && eqSt.curAR === 0) ||
                   (eqSt.curAR === 1 && eqSt.curBR === 0 && eqSt.curAL === 0);
    const solVal = (eqSt.curAL === 1 && eqSt.curBL === 0 && eqSt.curAR === 0) ? eqSt.curBR : eqSt.curBL;
    const leftTxt = formatMember(eqSt.curAL, eqSt.curBL);
    const rightTxt = formatMember(eqSt.curAR, eqSt.curBR);
    const isFree = eqSt.mode === 'free';

    return `
      <!-- Sélecteur de mode unifié (Guidé Pas-à-Pas / Libre + Générateur) -->
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 14px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn ${!isFree ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mEqSetMode('guided')">🧭 Mode Guidé (Pas-à-Pas)</button>
          <button type="button" class="btn ${isFree ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 12px; font-size:0.82rem;" onclick="mEqSetMode('free')">🎛️ Mode Libre + Générateur</button>
        </div>
        ${!isFree ? `
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${EQ_BANK.map((e, i) => `<button type="button" class="btn ${eqSt.idx === i ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.78rem;" onclick="mEqSelect(${i})">${esc(e.label)}</button>`).join('')}
            <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="mEqSelect(eqSt.idx)">↺</button>
          </div>` : `
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn ${eqSt.freeLevel === 1 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="mEqNewFree(1)">⭐ Niv. 1 (ax + b = d)</button>
            <button type="button" class="btn ${eqSt.freeLevel === 2 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.78rem;" onclick="mEqNewFree(2)">⭐⭐ Niv. 2 (ax + b = cx + d)</button>
            <button type="button" class="btn btn-success" style="padding:4px 10px; font-size:0.78rem;" onclick="mEqNewFree(eqSt.freeLevel)">🎲 Nouvelle équation</button>
          </div>`}
      </div>

      <!-- Balance visuelle SVG -->
      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:10px; text-align:center;">
        <svg viewBox="0 0 460 155" style="width:100%; max-width:500px; height:auto; display:block; margin:0 auto;">
          <polygon points="210,145 250,145 230,98" fill="#334155"/>
          <line x1="75" y1="98" x2="385" y2="98" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
          <circle cx="230" cy="98" r="7" fill="#f59e0b"/>
          <rect x="45" y="42" width="140" height="44" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="2.4"/>
          <text x="115" y="70" text-anchor="middle" font-size="17" font-weight="900" font-family="monospace" fill="#1e3a8a">${esc(leftTxt)}</text>
          <line x1="115" y1="86" x2="115" y2="98" stroke="#2563eb" stroke-width="2.5"/>
          <rect x="212" y="48" width="36" height="32" rx="8" fill="#0f172a"/>
          <text x="230" y="70" text-anchor="middle" font-size="18" font-weight="900" fill="#fde047">=</text>
          <rect x="275" y="42" width="140" height="44" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2.4"/>
          <text x="345" y="70" text-anchor="middle" font-size="17" font-weight="900" font-family="monospace" fill="#14532d">${esc(rightTxt)}</text>
          <line x1="345" y1="86" x2="345" y2="98" stroke="#16a34a" stroke-width="2.5"/>
        </svg>
      </div>

      ${!isFree ? `
        <!-- Opérations guidées des deux côtés -->
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; background:#eef2ff; border:1.8px solid #818cf8; border-radius:13px; padding:11px;">
          <span style="font-size:0.82rem; font-weight:900; color:#1e1b4b; width:100%; text-align:center;">⚖️ Applique la MÊME opération aux deux plateaux :</span>
          ${eqSt.curAR !== 0 ? `<button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.82rem;" onclick="mEqOp('subX', ${eqSt.curAR})">${eqSt.curAR > 0 ? '− ' + eqSt.curAR : '+ ' + Math.abs(eqSt.curAR)}x des deux côtés</button>` : ''}
          ${eqSt.curBL !== 0 ? `<button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.82rem;" onclick="mEqOp('addC', ${-eqSt.curBL})">${eqSt.curBL > 0 ? '− ' + eqSt.curBL : '+ ' + Math.abs(eqSt.curBL)} des deux côtés</button>` : ''}
          ${eqSt.curBL === 0 && eqSt.curAR === 0 && Math.abs(eqSt.curAL) > 1 ? `<button type="button" class="btn btn-success" style="padding:6px 14px; font-size:0.84rem;" onclick="mEqOp('divA', ${eqSt.curAL})">÷ ${eqSt.curAL} des deux côtés</button>` : ''}
        </div>` : `
        <!-- Opérations libres personnalisées des deux côtés -->
        <div style="background:#eef2ff; border:1.8px solid #818cf8; border-radius:13px; padding:12px; display:flex; flex-direction:column; gap:10px;">
          <div style="font-size:0.82rem; font-weight:900; color:#1e1b4b; text-align:center;">🎛️ Choisis librement l’opération à appliquer des deux côtés :</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; align-items:center;">
            <div style="display:inline-flex; align-items:center; gap:5px; background:#ffffff; padding:5px 8px; border-radius:10px; border:1.5px solid #c7d2fe;">
              <input type="number" id="mEqInC" value="${eqSt.freeCustomC}" style="width:58px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:7px; font-weight:900; text-align:center;" oninput="mEqSetCustom('c', this.value)">
              <button type="button" class="btn btn-primary" style="padding:5px 10px; font-size:0.8rem;" ${solved ? 'disabled' : ''} onclick="mEqFreeOp('addC', 1)">+ Nombre</button>
              <button type="button" class="btn btn-primary" style="padding:5px 10px; font-size:0.8rem;" ${solved ? 'disabled' : ''} onclick="mEqFreeOp('addC', -1)">− Nombre</button>
            </div>
            <div style="display:inline-flex; align-items:center; gap:5px; background:#ffffff; padding:5px 8px; border-radius:10px; border:1.5px solid #c7d2fe;">
              <input type="number" id="mEqInX" value="${eqSt.freeCustomX}" style="width:54px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:7px; font-weight:900; text-align:center;" oninput="mEqSetCustom('x', this.value)">
              <span style="font-weight:900; color:#4338ca;">x</span>
              <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" ${solved ? 'disabled' : ''} onclick="mEqFreeOp('addX', 1)">+ …x</button>
              <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" ${solved ? 'disabled' : ''} onclick="mEqFreeOp('addX', -1)">− …x</button>
            </div>
            <div style="display:inline-flex; align-items:center; gap:5px; background:#ffffff; padding:5px 8px; border-radius:10px; border:1.5px solid #86efac;">
              <span style="font-weight:900; color:#15803d;">÷</span>
              <input type="number" id="mEqInDiv" value="${eqSt.freeCustomDiv}" style="width:54px; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:7px; font-weight:900; text-align:center;" oninput="mEqSetCustom('div', this.value)">
              <button type="button" class="btn btn-success" style="padding:5px 11px; font-size:0.8rem;" ${solved ? 'disabled' : ''} onclick="mEqFreeOp('divA', 1)">Diviser</button>
            </div>
          </div>
          <div style="font-size:0.8rem; font-weight:800; color:#312e81; text-align:center;">💡 ${esc(eqSt.freeFb)}</div>
        </div>`}

      ${solved ? `
        <div style="background:#dcfce7; border:2px solid #16a34a; border-radius:12px; padding:11px 14px; text-align:center; font-weight:900; color:#14532d; font-size:1rem;">
          🏆 Équation résolue : <strong>x = ${solVal}</strong> ! (Balance toujours en équilibre)
        </div>` : ''}

      ${eqSt.log.length ? `
        <div style="background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:11px; padding:9px 13px; font-family:monospace; font-size:0.86rem; font-weight:800; color:#334155;">
          ${eqSt.log.map(line => `<div>→ ${esc(line)}</div>`).join('')}
        </div>` : ''}`;
  }

  /* ========================================================================
   * 4. 📊 TABLEAU DE BORD RAPIDE « BILAN DE SÉANCE EXPRESS » (TBI + PRONOTE)
   * ======================================================================== */
  const bilSt = { doneTxt: '', vigTxt: '', nextTxt: '' };

  function openSessionBilanModal() {
    const chapters = getChapters();
    const curCh = (typeof activeChapterId !== 'undefined' && activeChapterId)
      ? chapters.find(c => c.id === activeChapterId)
      : chapters[0];
    if (!bilSt.doneTxt && curCh) {
      bilSt.doneTxt = `${curCh.tag} — ${curCh.title} : rituel flash, méthode et exercices d’application.`;
      bilSt.vigTxt = 'Bien rédiger les étapes intermédiaires et vérifier les signes / unités.';
      bilSt.nextTxt = 'Terminer l’exercice d’entraînement sur le cahier ou sur le Portail Élèves.';
    }

    let ov = document.getElementById('sessionBilanOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'sessionBilanOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:390; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeSessionBilanModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderSessionBilanModal();
  }

  function closeSessionBilanModal() {
    const ov = document.getElementById('sessionBilanOverlay');
    if (ov) ov.style.display = 'none';
  }

  function copySessionBilanPronote() {
    const txt = `📌 Bilan de séance Maths 4e :\n• Travail effectué : ${bilSt.doneTxt}\n• Point de vigilance : ${bilSt.vigTxt}\n• Prochaine étape / À faire : ${bilSt.nextTxt}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyBilanPronote');
    if (b) { b.textContent = '✅ Copié pour Pronote !'; setTimeout(() => { b.textContent = '📋 Copier pour Pronote'; }, 2000); }
  }

  function renderSessionBilanModal() {
    const ov = document.getElementById('sessionBilanOverlay');
    if (!ov || ov.style.display === 'none') return;
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:740px; width:100%; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📊 Bilan de Séance Express (Fin d’heure TBI &amp; Pronote)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeSessionBilanModal()">✕ Fermer</button>
        </div>

        <label style="font-size:0.86rem; font-weight:900; color:#1e3a8a;">✅ 1. Ce qui a été travaillé aujourd’hui :
          <textarea rows="2" style="width:100%; margin-top:4px; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-weight:700; font-family:inherit;" oninput="bilSet('done',this.value)">${esc(bilSt.doneTxt)}</textarea>
        </label>

        <label style="font-size:0.86rem; font-weight:900; color:#b45309;">⚠️ 2. Point de vigilance repéré en classe :
          <textarea rows="2" style="width:100%; margin-top:4px; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-weight:700; font-family:inherit;" oninput="bilSet('vig',this.value)">${esc(bilSt.vigTxt)}</textarea>
        </label>

        <label style="font-size:0.86rem; font-weight:900; color:#15803d;">🚀 3. Prochaine étape / Travail à faire :
          <textarea rows="2" style="width:100%; margin-top:4px; padding:8px 10px; border:1.5px solid #cbd5e1; border-radius:9px; font-weight:700; font-family:inherit;" oninput="bilSet('next',this.value)">${esc(bilSt.nextTxt)}</textarea>
        </label>

        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" id="btnCopyBilanPronote" class="btn btn-primary" style="padding:8px 16px;" onclick="copySessionBilanPronote()">📋 Copier pour Pronote</button>
        </div>
      </div>`;
  }

  /* ========================================================================
   * ENREGISTREMENTS AUTOMATIQUES (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerManipTab === 'function') {
    window.registerManipTab({ id: 'eqbal', label: '⚖️ Balance d’Équations', render: renderEqBalanceTab });
  }

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_oraljust', cat: '🎤 Rituel', icon: '🎤', label: 'Justification à l’Oral & Connecteurs (16 cartes • Multi-thèmes TBI)', kw: 'oral justification connecteurs redaction demonstration dnb', run: openOralJustifModal });
    window.registerCmdTool({ id: 'pdf_homework',  cat: '🖨️ PDF',    icon: '🏠', label: 'Fiche Maison / Devoir Court Sans Écran (PDF A4)', kw: 'fiche maison devoir court sans ecran cahier pdf', run: () => openHomeworkNoScreenModal() });
    window.registerCmdTool({ id: 'tool_eqbal',    cat: '🧱 Manip',  icon: '⚖️', label: 'Simulateur Équations à Balance / Étapes Guidées (Ch. 5)', kw: 'equation balance isoler x egalite membres', run: () => window.openManipLab && window.openManipLab('eqbal') });
    window.registerCmdTool({ id: 'tool_bilansec', cat: '📊 TBI',    icon: '📊', label: 'Bilan de Séance Express (Fin d’heure & Copier Pronote)', kw: 'bilan seance fin heure cahier textes pronote', run: openSessionBilanModal });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeOralJustifModal();
      closeHomeworkNoScreenModal();
      closeSessionBilanModal();
    }
  });

  // Expose minimal clean API
  window.openOralJustifModal = openOralJustifModal;
  window.closeOralJustifModal = closeOralJustifModal;
  window.ojToggleTheme = (t) => {
    if (t === 'all') { oralSt.selectedThemes = []; }
    else {
      const idx = oralSt.selectedThemes.indexOf(t);
      if (idx !== -1) oralSt.selectedThemes.splice(idx, 1);
      else oralSt.selectedThemes.push(t);
    }
    oralSt.idx = 0; oralSt.showModel = false; renderOralJustifModal();
  };
  window.ojNav = (d) => { const n = getFilteredOralCards().length; oralSt.idx = (oralSt.idx + d + n) % n; oralSt.showModel = false; renderOralJustifModal(); };
  window.ojRand = () => { const n = getFilteredOralCards().length; oralSt.idx = Math.floor(Math.random() * n); oralSt.showModel = false; renderOralJustifModal(); };
  window.ojToggleModel = () => { oralSt.showModel = !oralSt.showModel; renderOralJustifModal(); };

  window.openHomeworkNoScreenModal = openHomeworkNoScreenModal;
  window.closeHomeworkNoScreenModal = closeHomeworkNoScreenModal;
  window.hmSet = (k, v) => { if (k === 'ch') hmSt.chId = v; else hmSt.dueText = v; };
  window.printHomeworkNoScreenPdf = printHomeworkNoScreenPdf;

  window.mEqSelect = (i) => { eqSt.mode = 'guided'; loadEqPreset(i); refreshManip(); };
  window.mEqSetMode = (m) => {
    eqSt.mode = (m === 'free') ? 'free' : 'guided';
    if (eqSt.mode === 'free') genFreeEq(eqSt.freeLevel);
    else loadEqPreset(eqSt.idx);
    refreshManip();
  };
  window.mEqNewFree = (lvl) => { eqSt.mode = 'free'; genFreeEq(lvl); refreshManip(); };
  window.mEqSetCustom = (k, v) => {
    const n = Number(v);
    if (k === 'c') eqSt.freeCustomC = isNaN(n) ? 0 : n;
    else if (k === 'x') eqSt.freeCustomX = isNaN(n) ? 0 : n;
    else if (k === 'div') eqSt.freeCustomDiv = isNaN(n) ? 1 : n;
  };
  window.mEqFreeOp = (kind, sign) => {
    if (kind === 'addC') {
      const val = (Number(eqSt.freeCustomC) || 0) * sign;
      if (!val) return;
      eqSt.curBL += val; eqSt.curBR += val;
      eqSt.log.push(`On ${val > 0 ? 'ajoute ' + val : 'soustrait ' + Math.abs(val)} des deux côtés → ${formatMember(eqSt.curAL, eqSt.curBL)} = ${formatMember(eqSt.curAR, eqSt.curBR)}`);
      eqSt.freeFb = 'Bien joué : la balance reste équilibrée !';
    } else if (kind === 'addX') {
      const val = (Number(eqSt.freeCustomX) || 0) * sign;
      if (!val) return;
      eqSt.curAL += val; eqSt.curAR += val;
      eqSt.log.push(`On ${val > 0 ? 'ajoute ' + val : 'soustrait ' + Math.abs(val)}x des deux côtés → ${formatMember(eqSt.curAL, eqSt.curBL)} = ${formatMember(eqSt.curAR, eqSt.curBR)}`);
      eqSt.freeFb = 'Les termes en x ont été déplacés en gardant l’équilibre !';
    } else if (kind === 'divA') {
      const val = Number(eqSt.freeCustomDiv) || 0;
      if (!val) { eqSt.freeFb = '⚠️ Impossible de diviser par 0 !'; refreshManip(); return; }
      if (eqSt.curAL % val !== 0 || eqSt.curBL % val !== 0 || eqSt.curAR % val !== 0 || eqSt.curBR % val !== 0) {
        eqSt.freeFb = `⚠️ Diviser par ${val} ici donnerait des décimaux : isole d’abord les x d’un seul côté !`;
        refreshManip();
        return;
      }
      eqSt.curAL /= val; eqSt.curBL /= val; eqSt.curAR /= val; eqSt.curBR /= val;
      eqSt.log.push(`On divise par ${val} des deux côtés → ${formatMember(eqSt.curAL, eqSt.curBL)} = ${formatMember(eqSt.curAR, eqSt.curBR)}`);
      eqSt.freeFb = 'Division équilibrée appliquée aux deux plateaux !';
    }
    refreshManip();
  };
  window.mEqOp = (kind, val) => {
    if (kind === 'subX') {
      eqSt.curAL -= val; eqSt.curAR -= val;
      eqSt.log.push(`On soustrait ${val}x des deux côtés → ${formatMember(eqSt.curAL, eqSt.curBL)} = ${formatMember(eqSt.curAR, eqSt.curBR)}`);
    } else if (kind === 'addC') {
      eqSt.curBL += val; eqSt.curBR += val;
      eqSt.log.push(`On ${val >= 0 ? 'ajoute ' + val : 'soustrait ' + Math.abs(val)} des deux côtés → ${formatMember(eqSt.curAL, eqSt.curBL)} = ${formatMember(eqSt.curAR, eqSt.curBR)}`);
    } else if (kind === 'divA' && val !== 0) {
      eqSt.curAL = eqSt.curAL / val; eqSt.curBR = eqSt.curBR / val;
      eqSt.log.push(`On divise par ${val} des deux côtés → x = ${eqSt.curBR}`);
    }
    refreshManip();
  };

  window.openSessionBilanModal = openSessionBilanModal;
  window.closeSessionBilanModal = closeSessionBilanModal;
  window.bilSet = (k, v) => { if (k === 'done') bilSt.doneTxt = v; else if (k === 'vig') bilSt.vigTxt = v; else bilSt.nextTxt = v; };
  window.copySessionBilanPronote = copySessionBilanPronote;
})();
