/* ==========================================================================
 * PACK FINAL v245 — COLLÈGE PAUL HERMANN (Maths 4e)
 * Partagé entre index.html (TBI Prof) et eleves.html (Portail Élèves)
 *   1. 🧭 Tests de Positionnement Prérequis 5e → 4e (10 chapitres • 5 Q • Cloud DIAG_ENTREE)
 *   2. 📖 Livret « Mémento de Poche 4e » (PDF A4 dynamique selon chapitres ouverts)
 *   3. ⚔️ Mode « Duel Local Duo » (Écran scindé 180° Tablette / Côte-à-côte TBI • 8 thèmes)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const _ff = (s) => (typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(esc(s)) : esc(s));
  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.36);
    } catch (e) {}
  }

  function creditV245(exId, actType, actTag, score, total, xp) {
    const pct = total ? Math.round((score / total) * 100) : 100;
    try {
      if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats(exId, xp, pct);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity(actType, actTag, score, total, pct);
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
  }

  /* ==========================================================================
   * 1. 🧭 TESTS DE POSITIONNEMENT PRÉREQUIS (5e → 4e — 10 CHAPITRES MAJEURS)
   * ========================================================================== */
  const PREREQ_TESTS = [
    {
      id: 'pre_prop', chId: 'produit-en-croix', title: 'Ch. 1 — Proportionnalité & %',
      manip: 'propgraph', manipLbl: '⚖️ Proportionnalité & Repère',
      qs: [
        { q: '3 cahiers coûtent 6 €. Combien coûtent 5 cahiers identiques ?', opts: ['8 €', '10 €', '12 €', '15 €'], ok: 1, why: '1 cahier coûte 6 ÷ 3 = 2 €, donc 5 cahiers coûtent 5 × 2 = 10 € (piège additif évité !).' },
        { q: 'Que vaut 10 % de 80 € ?', opts: ['0,80 €', '8 €', '10 €', '16 €'], ok: 1, why: '10 % = diviser par 10 : 80 ÷ 10 = 8 €.' },
        { q: 'Dans le tableau [2 → 10] et [6 → ?], quelle valeur rend le tableau proportionnel ?', opts: ['14', '20', '30', '60'], ok: 2, why: 'Le coefficient multiplicateur est × 5 (car 2 × 5 = 10), donc 6 × 5 = 30.' },
        { q: 'Que vaut 25 % de 40 ?', opts: ['5', '10', '15', '25'], ok: 1, why: '25 % représente un quart (÷ 4) : 40 ÷ 4 = 10.' },
        { q: 'À 5 ans Léo mesure 1,10 m. Peut-on calculer sa taille à 50 ans par proportionnalité ?', opts: ['Oui, 11 m', 'Non, la taille n’est pas proportionnelle à l’âge', 'Oui, en faisant × 10', 'Seulement avec un produit en croix'], ok: 1, why: 'L’âge et la taille ne sont pas proportionnels : on vérifie toujours le sens concret !' }
      ]
    },
    {
      id: 'pre_pyth', chId: 'pythagore', title: 'Ch. 2 — Pythagore',
      manip: 'pythagore', manipLbl: '📐 Pythagore par les Aires',
      qs: [
        { q: 'Que vaut 7² (le carré de 7) ?', opts: ['14', '49', '27', '77'], ok: 1, why: '7² = 7 × 7 = 49 (et non 7 × 2 = 14).' },
        { q: 'Dans un triangle ABC rectangle en B, quel côté est en face de l’angle droit (le plus grand) ?', opts: ['[AB]', '[BC]', '[AC]', 'On ne peut pas savoir'], ok: 2, why: 'Si l’angle droit est en B, le côté opposé (hypoténuse) est [AC].' },
        { q: 'Quel nombre positif multiplié par lui-même donne 81 ?', opts: ['8', '9', '18', '40,5'], ok: 1, why: '9 × 9 = 81 donc √81 = 9.' },
        { q: 'Combien vaut 6² + 8² ?', opts: ['28', '48', '100', '196'], ok: 2, why: '6² + 8² = 36 + 64 = 100.' },
        { q: 'Si c² + 9 = 25, que vaut c² ?', opts: ['16', '34', '4', '14'], ok: 0, why: 'c² = 25 − 9 = 16 (puis c = √16 = 4).' }
      ]
    },
    {
      id: 'pre_rel', chId: 'nombres-relatifs', title: 'Ch. 3 — Nombres relatifs',
      manip: 'tokens', manipLbl: '🔴🟢 Relatifs (4 modes)',
      qs: [
        { q: 'Quel est le plus PETIT nombre entre −8 et −3 ?', opts: ['−3', '−8', 'Ils sont égaux', '0'], ok: 1, why: 'Sur une droite graduée (ou un thermomètre), −8 °C est plus froid (plus à gauche) que −3 °C.' },
        { q: 'Que vaut (−4) + (−5) ?', opts: ['+9', '−9', '−1', '+1'], ok: 1, why: 'Perdre 4 puis perdre 5 fait perdre 9 : −9.' },
        { q: 'Que vaut (−7) + 10 ?', opts: ['−17', '−3', '+3', '+17'], ok: 2, why: 'On part de −7 et on monte de +10 → on arrive à +3.' },
        { q: 'Quel est l’OPPOSÉ de −6 ?', opts: ['−6', '+6', '1/6', '0'], ok: 1, why: 'L’opposé de −6 est +6 car (−6) + (+6) = 0.' },
        { q: 'Priorité opératoire : que vaut 2 + 3 × 4 ?', opts: ['20', '14', '24', '9'], ok: 1, why: 'La multiplication est prioritaire : 2 + 12 = 14.' }
      ]
    },
    {
      id: 'pre_frac', chId: 'fractions', title: 'Ch. 4 — Fractions',
      manip: 'frac_cutter', manipLbl: '🍕 Découpeuse de Fractions',
      qs: [
        { q: 'Quelle fraction est ÉGALE à 2/3 ?', opts: ['4/5', '6/9', '2/6', '3/4'], ok: 1, why: 'On multiplie numérateur et dénominateur par 3 : (2×3)/(3×3) = 6/9.' },
        { q: 'Que vaut 3/7 + 2/7 ?', opts: ['5/14', '5/7', '6/7', '6/49'], ok: 1, why: 'Même dénominateur (7) : on additionne uniquement les numérateurs → 5/7.' },
        { q: 'Quelle est la fraction simplifiée (irréductible) de 12/18 ?', opts: ['6/9', '2/3', '3/4', '4/6'], ok: 1, why: 'On divise haut et bas par 6 : 12/18 = 2/3.' },
        { q: 'Que vaut 3/4 de 20 € ?', opts: ['5 €', '12 €', '15 €', '16 €'], ok: 2, why: 'Un quart de 20 € vaut 5 €, donc trois quarts valent 3 × 5 = 15 €.' },
        { q: 'Quelle fraction est égale à l’entier 1 ?', opts: ['1/5', '5/5', '5/1', '0/5'], ok: 1, why: '5 parts sur 5 forment 1 unité complète : 5/5 = 1.' }
      ]
    },
    {
      id: 'pre_lit', chId: 'calcul-litteral-equations', title: 'Ch. 5 — Calcul littéral & Équations',
      manip: 'tiles', manipLbl: '🧱 Tuiles Algébriques v2',
      qs: [
        { q: 'Si x = 4, que vaut l’expression 3x + 2 ?', opts: ['9', '14', '36', '20'], ok: 1, why: '3x signifie 3 × x : 3 × 4 + 2 = 12 + 2 = 14.' },
        { q: 'Comment s’écrit plus simplement x + x + x ?', opts: ['x³', '3x', '3 + x', 'x3'], ok: 1, why: 'Additionner 3 fois x donne 3 × x = 3x.' },
        { q: 'Comment s’écrit plus simplement a × a ?', opts: ['2a', 'a²', 'a + 2', 'aa2'], ok: 1, why: 'Un nombre multiplié par lui-même est son carré : a × a = a².' },
        { q: 'Quelle valeur de x vérifie x + 7 = 12 ?', opts: ['5', '19', '7', '12'], ok: 0, why: '12 − 7 = 5 (vérification : 5 + 7 = 12).' },
        { q: 'Quelle valeur de x vérifie 4 × x = 28 ?', opts: ['6', '7', '24', '32'], ok: 1, why: '28 ÷ 4 = 7 (vérification : 4 × 7 = 28).' }
      ]
    },
    {
      id: 'pre_pow', chId: 'puissances', title: 'Ch. 6 — Puissances',
      manip: 'scale_pow10', manipLbl: '🔭 Échelle 10⁻⁹ → 10⁺⁹',
      qs: [
        { q: 'Que vaut 4,5 × 100 ?', opts: ['45', '450', '4 500', '0,045'], ok: 1, why: 'Multiplier par 100 décale la virgule de 2 rangs vers la droite : 450.' },
        { q: 'Que vaut 37 ÷ 1 000 ?', opts: ['3,7', '0,37', '0,037', '37 000'], ok: 2, why: 'Diviser par 1 000 décale la virgule de 3 rangs vers la gauche : 0,037.' },
        { q: 'Combien de zéros contient le nombre 10 × 10 × 10 × 10 ?', opts: ['3', '4', '5', '40'], ok: 1, why: '10⁴ = 10 000 (un 1 suivi de 4 zéros).' },
        { q: 'Que vaut 2 × 2 × 2 ?', opts: ['6', '8', '9', '16'], ok: 1, why: '2³ = 2 × 2 × 2 = 8 (et non 2 × 3 = 6).' },
        { q: 'Combien de mètres y a-t-il dans 1 km ?', opts: ['100 m', '1 000 m', '10 000 m', '0,001 m'], ok: 1, why: 'Le préfixe kilo (k) signifie × 1 000 (soit 10³).' }
      ]
    },
    {
      id: 'pre_thal', chId: 'thales', title: 'Ch. 7 — Thalès',
      manip: 'thales', manipLbl: '🔺 Thalès Dynamique',
      qs: [
        { q: 'Si deux droites sont perpendiculaires à une même troisième droite, elles sont…', opts: ['Sécantes', 'Parallèles', 'Perpendiculaires', 'Confondues'], ok: 1, why: 'C’est la propriété clé pour prouver que deux droites sont parallèles avant Thalès !' },
        { q: 'Résous l’égalité de quotients : 3/6 = x/10. Que vaut x ?', opts: ['4', '5', '6', '7'], ok: 1, why: '3/6 = 1/2, donc la moitié de 10 est x = 5 (ou 3 × 10 ÷ 6 = 5).' },
        { q: 'Un triangle de côtés 3, 4 et 5 cm est agrandi de rapport k = 2. Ses nouveaux côtés mesurent :', opts: ['5, 6 et 7 cm', '6, 8 et 10 cm', '9, 16 et 25 cm', '1,5 ; 2 et 2,5 cm'], ok: 1, why: 'Un agrandissement de rapport 2 MULTIPLIE toutes les longueurs par 2.' },
        { q: 'Que signifie le symbole « // » entre (MN) et (BC) ?', opts: ['Égales', 'Perpendiculaires', 'Parallèles', 'Sécantes'], ok: 2, why: '(MN) // (BC) signifie que les droites (MN) et (BC) sont parallèles.' },
        { q: 'Si AM = 4 cm et AB = 12 cm, que vaut le quotient AM / AB simplifié ?', opts: ['1/3', '1/4', '3', '8'], ok: 0, why: '4 / 12 = 1 / 3.' }
      ]
    },
    {
      id: 'pre_stat', chId: 'statistiques', title: 'Ch. 8–9 — Statistiques & Probas',
      manip: 'medetendue', manipLbl: '📊 Médiane & 🎲 Probas',
      qs: [
        { q: 'Quelle est la moyenne des 3 notes : 10, 12 et 14 ?', opts: ['11', '12', '13', '36'], ok: 1, why: '(10 + 12 + 14) ÷ 3 = 36 ÷ 3 = 12.' },
        { q: 'Pour trouver la médiane de « 15 ; 7 ; 11 ; 19 ; 13 », que faut-il faire EN PREMIER ?', opts: ['Tout additionner', 'Ranger dans l’ordre croissant', 'Diviser par 5', 'Prendre 11 qui est au milieu'], ok: 1, why: 'On range TOUJOURS dans l’ordre croissant : 7 ; 11 ; [13] ; 15 ; 19 → médiane = 13.' },
        { q: 'Quel est l’écart (Max − Min) entre la note 6 et la note 17 ?', opts: ['11', '11,5', '23', '10'], ok: 0, why: '17 − 6 = 11 (c’est l’étendue !).' },
        { q: 'On lance un dé équilibré à 6 faces. Quelle est la probabilité d’obtenir un nombre PAIR (2, 4 ou 6) ?', opts: ['1/6', '1/3', '1/2', '2/3'], ok: 2, why: '3 faces paires sur 6 faces au total : 3/6 = 1/2 (50 %).' },
        { q: 'Une probabilité peut-elle être égale à 1,5 ?', opts: ['Oui', 'Non, elle est toujours entre 0 et 1', 'Seulement pour 2 dés', 'Oui en pourcentage'], ok: 1, why: 'Une probabilité vérifie toujours 0 ≤ p ≤ 1.' }
      ]
    },
    {
      id: 'pre_vol', chId: 'espace-volumes', title: 'Ch. 10 — Espace & Volumes',
      manip: 'patrons_3d', manipLbl: '📦 Patrons 3D & ÷ 3',
      qs: [
        { q: 'Quelle est l’aire d’un rectangle de 6 cm sur 4 cm ?', opts: ['10 cm²', '20 cm²', '24 cm²', '48 cm²'], ok: 2, why: 'Aire = L × l = 6 × 4 = 24 cm² (ne pas confondre avec le périmètre 20 cm !).' },
        { q: 'Quelle est l’aire d’un triangle de base 8 cm et de hauteur 5 cm ?', opts: ['13 cm²', '20 cm²', '40 cm²', '80 cm²'], ok: 1, why: 'Aire = (Base × Hauteur) ÷ 2 = (8 × 5) ÷ 2 = 20 cm².' },
        { q: 'Quel est le volume d’un pavé droit de dimensions 5 cm, 3 cm et 2 cm ?', opts: ['10 cm³', '15 cm³', '30 cm³', '60 cm³'], ok: 2, why: 'V = L × l × h = 5 × 3 × 2 = 30 cm³.' },
        { q: 'À combien de litres correspond exactement 1 dm³ ?', opts: ['0,1 L', '1 L', '10 L', '1 000 L'], ok: 1, why: 'Conversion clé à connaître par cœur : 1 dm³ = 1 L !' },
        { q: 'Combien de faces possède une pyramide à base carrée ?', opts: ['4', '5', '6', '8'], ok: 1, why: '1 base carrée + 4 faces triangulaires = 5 faces.' }
      ]
    },
    {
      id: 'pre_cos', chId: 'cosinus', title: 'Ch. 11 — Cosinus',
      manip: 'trigocercle', manipLbl: '⭕ Cercle Cosinus (R=1)',
      qs: [
        { q: 'Quelle est la somme des 3 angles d’un triangle quelconque ?', opts: ['90°', '180°', '270°', '360°'], ok: 1, why: 'Dans tout triangle, la somme des 3 angles vaut toujours 180°.' },
        { q: 'Dans un triangle rectangle, les deux angles aigus ont une somme égale à :', opts: ['45°', '90°', '100°', '180°'], ok: 1, why: '180° − 90° = 90° (ils sont complémentaires).' },
        { q: 'Quel est l’arrondi au dixième (1 chiffre après la virgule) de 4,37 ?', opts: ['4,3', '4,4', '4,0', '4,38'], ok: 1, why: 'Le chiffre suivant est 7 (≥ 5), donc on arrondit au-dessus : 4,4.' },
        { q: 'Si x / 10 = 0,8, que vaut x ?', opts: ['0,08', '8', '10,8', '12,5'], ok: 1, why: 'x = 10 × 0,8 = 8 (c’est exactement le calcul de côté avec le cosinus !).' },
        { q: 'Quel mode doit être affiché sur la calculatrice pour travailler avec des angles en degrés ?', opts: ['RAD (R)', 'DEG (D)', 'GRA (G)', 'FIX'], ok: 1, why: 'Au collège, on travaille toujours en DEGRÉS (symbole D ou DEG).' }
      ]
    }
  ];

  const preSt = {
    targetId: 'stuPrereqWrap',
    testIdx: 0,
    phase: 'pick', // 'pick' | 'play' | 'result'
    qIdx: 0,
    picked: null,
    answers: [],
    doneMap: {} // testId -> { ok, total }
  };

  function renderPrereqUI(targetId) {
    if (targetId) preSt.targetId = targetId;
    const host = document.getElementById(preSt.targetId);
    if (!host) return;
    const t = PREREQ_TESTS[preSt.testIdx] || PREREQ_TESTS[0];

    if (preSt.phase === 'pick') {
      host.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <strong style="font-size:1.02rem; color:#1e1b4b;">🧭 Tests de Positionnement Prérequis (5<sup>e</sup> → 4<sup>e</sup>)</strong>
            <div style="font-size:0.8rem; color:#475569; font-weight:700;">5 questions express (3 min) AVANT de commencer un chapitre pour vérifier tes bases de 5e !</div>
          </div>
          <span class="passport-pill" style="background:#eef2ff; color:#312e81;">✅ ${Object.keys(preSt.doneMap).length} / ${PREREQ_TESTS.length} testés</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(230px, 1fr)); gap:9px;">
          ${PREREQ_TESTS.map((it, idx) => {
            const d = preSt.doneMap[it.id];
            const badge = d ? (d.ok >= 4 ? `🟢 Prêt (${d.ok}/5)` : (d.ok >= 3 ? `🟠 ${d.ok}/5` : `🔴 ${d.ok}/5`)) : '▶ 5 Q • 3 min';
            const bd = d ? (d.ok >= 4 ? '#16a34a' : (d.ok >= 3 ? '#f59e0b' : '#dc2626')) : '#cbd5e1';
            return `<button type="button" onclick="window.PH_V245._preStart(${idx})" style="text-align:left; background:#ffffff; border:1.8px solid ${bd}; border-left:5px solid ${d ? bd : '#4f46e5'}; border-radius:13px; padding:11px 13px; cursor:pointer; font-family:inherit; display:flex; flex-direction:column; gap:5px;">
              <strong style="font-size:0.88rem; color:#0f172a;">${esc(it.title)}</strong>
              <span style="font-size:0.75rem; font-weight:900; color:${d ? bd : '#4338ca'};">${badge}</span>
            </button>`;
          }).join('')}
        </div>`;
      return;
    }

    if (preSt.phase === 'play') {
      const q = t.qs[preSt.qIdx];
      const answered = preSt.picked !== null;
      const isOk = answered && preSt.picked === q.ok;
      host.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:0.98rem; color:#1e1b4b;">🧭 Positionnement : ${esc(t.title)} — Q ${preSt.qIdx + 1} / ${t.qs.length}</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_V245._prePick()">◀ Tous les tests</button>
        </div>
        <div class="auto-progress-bar" style="width:100%;"><div class="auto-progress-fill" style="width:${Math.round((preSt.qIdx / t.qs.length) * 100)}%;"></div></div>
        <div class="auto-question-box">${_ff(q.q)}</div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:8px;">
          ${q.opts.map((opt, idx) => {
            let bg = '#ffffff', bd = '#cbd5e1', col = '#0f172a';
            if (answered) {
              if (idx === q.ok) { bg = '#dcfce7'; bd = '#16a34a'; col = '#14532d'; }
              else if (idx === preSt.picked) { bg = '#fef2f2'; bd = '#dc2626'; col = '#991b1b'; }
            }
            return `<button type="button" ${answered ? 'disabled' : ''} onclick="window.PH_V245._preAnswer(${idx})" style="padding:11px 13px; border-radius:11px; border:2px solid ${bd}; background:${bg}; color:${col}; font-size:0.9rem; font-weight:800; cursor:${answered ? 'default' : 'pointer'}; font-family:inherit; text-align:left;">
              ${answered && idx === q.ok ? '✅ ' : (answered && idx === preSt.picked ? '❌ ' : '🔹 ')}${_ff(opt)}
            </button>`;
          }).join('')}
        </div>
        ${answered ? `
          <div style="background:${isOk ? '#f0fdf4' : '#fffbeb'}; border:1.8px solid ${isOk ? '#16a34a' : '#f59e0b'}; border-radius:12px; padding:10px 13px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <div style="flex:1;"><span style="font-size:0.85rem; font-weight:700; color:#0f172a;">💡 ${_ff(q.why)}</span>${typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(q.q, q.opts[q.ok], q.why, t.title || '', { compact: true }) : ''}</div>
            <button type="button" class="btn btn-primary" onclick="window.PH_V245._preNext()">${preSt.qIdx + 1 < t.qs.length ? 'Question suivante →' : 'Voir mon diagnostic →'}</button>
          </div>` : ''}`;
      return;
    }

    // Result
    const okCnt = preSt.answers.filter(a => a.ok).length;
    const tot = t.qs.length;
    const status = okCnt >= 4
      ? { bg: '#dcfce7', bd: '#16a34a', fg: '#14532d', title: '🟢 Feu vert ! Tes prérequis de 5e sont solides pour attaquer ce chapitre !' }
      : (okCnt >= 3
        ? { bg: '#fffbeb', bd: '#f59e0b', fg: '#92400e', title: '🟠 Presque prêt ! Réactive 1 ou 2 bases rapides avant les exercices de 4e.' }
        : { bg: '#fef2f2', bd: '#dc2626', fg: '#991b1b', title: '🔴 Prérequis à réactiver d’abord (5 min de manipulation ou Ceintures 5e) !' });
    const missed = preSt.answers.filter(a => !a.ok);

    host.innerHTML = `
      <div style="background:${status.bg}; border:2px solid ${status.bd}; border-radius:15px; padding:15px 18px; text-align:center; display:flex; flex-direction:column; gap:8px; align-items:center;">
        <div style="font-size:1.35rem; font-weight:900; color:${status.fg};">Score Prérequis : ${okCnt} / ${tot} (+20 XP)</div>
        <div style="font-size:0.94rem; font-weight:800; color:#0f172a;">${status.title}</div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
          <button type="button" class="btn btn-primary" onclick="window.openManipLab && window.openManipLab('${t.manip}')">🧱 Réactiver avec ${esc(t.manipLbl)}</button>
          ${typeof window.PH_EXPRESS_10 !== 'undefined' ? `<button type="button" class="btn btn-success" onclick="window.PH_EXPRESS_10.open('${t.chId}')">⚡ Lancer le chapitre (10 min)</button>` : ''}
          <button type="button" class="btn btn-secondary" onclick="window.PH_V245._prePick()">◀ Autre chapitre</button>
        </div>
      </div>
      ${missed.length ? `
        <div style="display:flex; flex-direction:column; gap:6px;">
          <strong style="font-size:0.84rem; color:#991b1b;">🔎 Points de 5e à relire (${missed.length}) :</strong>
          ${missed.map(m => `<div style="background:#fef2f2; border:1px solid #fecaca; border-left:4px solid #dc2626; border-radius:9px; padding:8px 11px; font-size:0.82rem; color:#0f172a;">
            <strong>${esc(m.q)}</strong><div style="margin-top:2px; color:#15803d; font-weight:700;">💡 ${esc(m.why)}</div>
          </div>`).join('')}
        </div>` : ''}`;
  }

  /* ==========================================================================
   * 2. 📖 LIVRET « MÉMENTO DE POCHE 4e » (PDF A4 DYNAMIQUE — 1 PAGE RECTO-VERSO)
   * ========================================================================== */
  const MEMENTO_BLOCKS = [
    {
      chId: 'nombres-relatifs', icon: '🔴', title: 'Nombres Relatifs (Ch. 3)', color: '#dc2626',
      html: `<ul>
        <li><strong>Addition :</strong> même signe → on additionne et on garde le signe ; signes contraires → on soustrait et on garde le signe du plus grand.</li>
        <li><strong>Soustraction :</strong> soustraire = ajouter l’opposé : <code>5 − (−3) = 5 + 3 = 8</code>.</li>
        <li><strong>Produit / Quotient :</strong> même signe → <strong>+</strong> ; signes contraires → <strong>−</strong>.</li>
        <li><strong>Piège :</strong> <code>(−3)² = +9</code> mais <code>−3² = −9</code> !</li>
      </ul>`
    },
    {
      chId: 'fractions', icon: '🍰', title: 'Fractions (Ch. 4)', color: '#2563eb',
      html: `<ul>
        <li><strong>+ et − :</strong> OBLIGATOIREMENT au <strong>même dénominateur</strong>, puis on ajoute les numérateurs.</li>
        <li><strong>× :</strong> numérateurs entre eux, dénominateurs entre eux : <code>a/b × c/d = (a×c)/(b×d)</code>.</li>
        <li><strong>÷ :</strong> diviser = <strong>multiplier par l’inverse</strong> : <code>a/b ÷ c/d = a/b × d/c</code>.</li>
      </ul>`
    },
    {
      chId: 'pythagore', icon: '📐', title: 'Pythagore (Ch. 2)', color: '#059669',
      html: `<div style="display:flex; gap:8px; align-items:center;">
        <svg viewBox="0 0 92 64" width="76" style="flex-shrink:0;"><polygon points="10,54 82,54 10,12" fill="#ecfdf5" stroke="#059669" stroke-width="2"/><rect x="10" y="44" width="10" height="10" fill="none" stroke="#059669" stroke-width="1.5"/><text x="52" y="28" font-size="9" font-weight="900" fill="#dc2626">hyp</text></svg>
        <ul style="margin:0;">
          <li><strong>Direct :</strong> ABC rectangle en A ⇒ <code>BC² = AB² + AC²</code>.</li>
          <li><strong>Côté droit :</strong> soustraction <code>AB² = BC² − AC²</code>, puis <strong>√</strong> !</li>
          <li><strong>Réciproque :</strong> 2 calculs <strong>séparés</strong> (grand côté² vs somme des 2 autres²).</li>
        </ul></div>`
    },
    {
      chId: 'calcul-litteral-equations', icon: '🔤', title: 'Calcul littéral & Équations (Ch. 5)', color: '#7c3aed',
      html: `<ul>
        <li><strong>Réduire :</strong> regrouper par famille (<code>x²</code>, <code>x</code>, nombres). <code>3x + 5 ≠ 8x</code>.</li>
        <li><strong>Développer :</strong> <code>k(a + b) = ka + kb</code> • <code>−(a − b) = −a + b</code>.</li>
        <li><strong>Équation (balance) :</strong> même opération inverse des <strong>deux côtés</strong> pour isoler <code>x</code>.</li>
      </ul>`
    },
    {
      chId: 'puissances', icon: '🔭', title: 'Puissances de 10 (Ch. 6)', color: '#4f46e5',
      html: `<ul>
        <li><code>10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ</code> • <code>10ᵃ ÷ 10ᵇ = 10ᵃ⁻ᵇ</code> • <code>(10ᵃ)ᵇ = 10ᵃ×ᵇ</code> • <code>10⁰ = 1</code>.</li>
        <li><strong>Exposant négatif :</strong> <code>10⁻³ = 0,001 &gt; 0</code> (positif !).</li>
        <li><strong>Écriture scientifique :</strong> <code>a × 10ⁿ</code> avec <code>1 ≤ a &lt; 10</code>.</li>
      </ul>`
    },
    {
      chId: 'thales', icon: '🔺', title: 'Thalès & Agrandissement (Ch. 7)', color: '#0891b2',
      html: `<div style="display:flex; gap:8px; align-items:center;">
        <svg viewBox="0 0 88 64" width="72" style="flex-shrink:0;"><polygon points="44,6 10,58 78,58" fill="#ecfeff" stroke="#0891b2" stroke-width="2"/><line x1="27" y1="32" x2="61" y2="32" stroke="#dc2626" stroke-width="2"/></svg>
        <ul style="margin:0;">
          <li>Condition obligatoire : <strong>(MN) // (BC)</strong> + points alignés.</li>
          <li><strong>Petit ÷ Grand :</strong> <code>AM/AB = AN/AC = MN/BC</code>.</li>
          <li>Rapport <code>k</code> : Longueurs ×<code>k</code> • Aires ×<code>k²</code> • Volumes ×<code>k³</code>.</li>
        </ul></div>`
    },
    {
      chId: 'cosinus', icon: '⭕', title: 'Cosinus d’un angle aigu (Ch. 11)', color: '#0284c7',
      html: `<ul>
        <li>Triangle rectangle : <code>cos(â) = Côté adjacent ÷ Hypoténuse</code> (toujours <code>0 &lt; cos(â) &lt; 1</code>).</li>
        <li>Calculatrice en mode <strong>DEGRÉS (D)</strong> • Chercher un angle : <strong>Arccos / cos⁻¹</strong>.</li>
      </ul>`
    },
    {
      chId: 'produit-en-croix', icon: '⚖️', title: 'Proportionnalité, % & Vitesse (Ch. 1 & 13)', color: '#d97706',
      html: `<ul>
        <li><strong>Hausse +t % :</strong> <code>× (1 + t/100)</code> • <strong>Baisse −t % :</strong> <code>× (1 − t/100)</code>.</li>
        <li><strong>Vitesse :</strong> <code>v = d ÷ t</code> • <code>1 h 30 min = 1,5 h</code> (et non 1,3 h !) • <code>m/s × 3,6 = km/h</code>.</li>
      </ul>`
    },
    {
      chId: 'statistiques', icon: '📊', title: 'Statistiques & Probabilités (Ch. 8–9)', color: '#db2777',
      html: `<ul>
        <li><strong>Médiane :</strong> ranger dans l’<strong>ordre croissant</strong> d’abord, puis valeur centrale.</li>
        <li><strong>Étendue = Max − Min</strong> • <strong>Moyenne = Somme ÷ Effectif total</strong>.</li>
        <li><strong>Proba :</strong> <code>0 ≤ p(A) ≤ 1</code> • <code>p(A) = favorables ÷ total</code> • <code>p(non A) = 1 − p(A)</code>.</li>
      </ul>`
    },
    {
      chId: 'espace-volumes', icon: '🧊', title: 'Aires & Volumes (Ch. 10)', color: '#0d9488',
      html: `<ul>
        <li><strong>Triangle :</strong> <code>(b×h)/2</code> • <strong>Disque :</strong> <code>π × r²</code> • <strong>Cylindre/Prisme :</strong> <code>A_base × h</code>.</li>
        <li><strong>Pyramide & Cône (pointu) :</strong> <code>V = (A_base × h) ÷ 3</code> !</li>
        <li><strong>Capacités :</strong> <code>1 dm³ = 1 L</code> • <code>1 m³ = 1 000 L</code> • <code>1 cm³ = 1 mL</code>.</li>
      </ul>`
    },
    {
      chId: 'arithmetique', icon: '🌳', title: 'Arithmétique & Transformations (Ch. 12 & 14)', color: '#65a30d',
      html: `<ul>
        <li><strong>Premiers :</strong> <code>2, 3, 5, 7, 11, 13, 17, 19…</code> (1 n’est PAS premier).</li>
        <li><strong>PGCD :</strong> plus grand diviseur commun (partage maximal / carrelage sans découpe).</li>
        <li><strong>Transformations :</strong> symétrie axiale (pliage), centrale (demi-tour 180°), translation (glissement).</li>
      </ul>`
    }
  ];

  function openMementoPocketPdf(forceAll) {
    const isTeacher = !!(document.getElementById('viewHub') || document.getElementById('hubHomeView'));
    const useAll = (forceAll === true) || isTeacher;
    const isOk = (chId) => useAll || !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(chId);
    let blocks = MEMENTO_BLOCKS.filter(b => isOk(b.chId));
    if (!blocks.length) blocks = MEMENTO_BLOCKS;

    const today = new Date().toLocaleDateString('fr-FR');
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
    const scopeLbl = useAll ? 'Programme complet de 4e' : `Chapitres ouverts pour ta classe (${blocks.length} fiches)`;

    const css = `
      @page { size: A4 portrait; margin: 9mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 8.4pt; line-height: 1.32; }
      .page { page-break-after: always; }
      .page:last-child { page-break-after: auto; }
      .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #1e3a8a; padding-bottom: 6px; margin-bottom: 8px; }
      .hdr h1 { margin: 0; font-size: 14pt; color: #1e3a8a; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
      .card { border: 1.3px solid #cbd5e1; border-left: 4.5px solid #2563eb; border-radius: 8px; padding: 6px 8px; background: #ffffff; page-break-inside: avoid; }
      .card h2 { margin: 0 0 4px; font-size: 9.2pt; }
      .card ul { margin: 0; padding-left: 15px; }
      .card li { margin-bottom: 2px; }
      code { background: #f1f5f9; padding: 0 3px; border-radius: 3px; font-weight: 800; font-size: 8.2pt; }
      .calc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 8px; }
      .traps { margin-top: 8px; border: 1.6px solid #fca5a5; border-left: 5px solid #dc2626; background: #fef2f2; border-radius: 8px; padding: 7px 10px; }
      @media print { .no-print { display: none !important; } }
    `;

    const bar = `
      <div class="no-print" style="background:#0f172a; color:#fff; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <strong>📖 Mémento de Poche Maths 4e — ${esc(scopeLbl)}</strong>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          ${!useAll ? `<button type="button" onclick="window.opener && window.opener.PH_V245.openMementoPdf(true); window.close();" style="padding:4px 10px; border-radius:7px; border:1px solid #64748b; background:#1e293b; color:#fff; font-weight:800; cursor:pointer;">🌐 Tout le programme 4e</button>` : ''}
          <button type="button" onclick="window.print()" style="padding:5px 13px; border-radius:7px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / Enregistrer PDF</button>
        </div>
      </div>`;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Mémento de Poche Maths 4e — Collège Paul Hermann</title><style>${css}</style></head><body>
      ${bar}
      <div class="page">
        <div class="hdr">
          <div>
            <div style="font-size:7.6pt; font-weight:900; color:#4f46e5; text-transform:uppercase; letter-spacing:0.06em;">Collège Paul Hermann • Mathématiques 4e • À coller dans le cahier</div>
            <h1>📖 Mémento de Poche — L’Essentiel de 4e</h1>
            <div style="font-size:8pt; color:#475569; font-weight:700;">${esc(scopeLbl)} • Édité le ${today}</div>
          </div>
          <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:14mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
        </div>
        <div class="grid">
          ${blocks.map(b => `<div class="card" style="border-left-color:${b.color};"><h2 style="color:${b.color};">${b.icon} ${esc(b.title)}</h2>${b.html}</div>`).join('')}
        </div>

        <div class="calc-grid">
          <div class="card" style="border-left-color:#1e293b; background:#f8fafc;">
            <h2 style="color:#1e293b;">🧮 Mémo Touches — Casio fx-92 / TI-Collège Plus</h2>
            <ul>
              <li><strong>Fraction :</strong> <code>a/b</code> (Casio) / <code>n/d</code> (TI) • <strong>Décimal :</strong> <code>S⇔D</code> / <code>◄►</code></li>
              <li><strong>Racine √ :</strong> <code>Seconde + x²</code> • <strong>Arccos :</strong> <code>Seconde + cos</code> (mode <strong>D</strong>)</li>
              <li><strong>Puissance de 10 :</strong> <code>×10ˣ</code> + petit <code>(−)</code> • <strong>Facteurs premiers :</strong> <code>Décomp</code></li>
            </ul>
          </div>
          <div class="traps" style="margin-top:0;">
            <h2 style="color:#991b1b; margin:0 0 4px; font-size:9pt;">⚠️ Les 8 Pièges Classiques à Éviter en Contrôle</h2>
            <ul style="margin:0; padding-left:15px;">
              <li><code>−3² = −9</code> ≠ <code>(−3)² = +9</code> • <code>1/2 + 1/3 ≠ 2/5</code> (même dénom. !)</li>
              <li><code>3x + 5 ≠ 8x</code> • <code>10⁻³ = 0,001 &gt; 0</code> (positif !)</li>
              <li><code>1 h 30 = 1,5 h</code> (≠ 1,3 h) • Pyramide/Cône : penser au <strong>÷ 3</strong> !</li>
              <li>Pythagore : prendre <strong>√</strong> à la fin • Médiane : <strong>ranger d’abord</strong> !</li>
            </ul>
          </div>
        </div>
      </div>
    </body></html>`;

    const win = window.open('', '_blank', 'width=920,height=800');
    if (!win) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Autorise les pop-ups pour imprimer le Mémento PDF.', 'warn');
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
  }

  /* ==========================================================================
   * 3. ⚔️ MODE « DUEL LOCAL DUO » (ÉCRAN SCINDÉ 180° TABLETTE / CÔTÉ TBI)
   * ========================================================================== */
  const DUO_THEMES = [
    { id: 'tables',  label: '✖️ Tables (2–10)' },
    { id: 'rel',     label: '🔴🟢 Relatifs (+, −, ×)' },
    { id: 'frac',    label: '🍰 Fractions simples' },
    { id: 'pow10',   label: '🔭 Puissances de 10' },
    { id: 'lit',     label: '🔤 Calcul littéral' },
    { id: 'eq',      label: '🎈 Équations mentales' },
    { id: 'pyth',    label: '📐 Carrés & √' },
    { id: 'dnl',     label: '🇬🇧 Vocabulaire DNL' }
  ];

  const duoSt = {
    open: false,
    phase: 'setup',   // 'setup' | 'play' | 'end'
    theme: 'rel',
    layout: 'face',   // 'face' (Tablette 180°) | 'side' (TBI côte-à-côte)
    goalMode: 'pts10',// 'pts10' | 'time60'
    p1Score: 0,
    p2Score: 0,
    p1LockUntil: 0,
    p2LockUntil: 0,
    remSec: 60,
    timer: null,
    curQ: null,       // { q, opts: [4], okIdx }
    lastBanner: ''
  };

  function _rand(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function _pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function _shuf(arr) { return [...arr].sort(() => Math.random() - 0.5); }

  function _mkOptsNum(correct, distractors) {
    const set = new Set([String(correct)]);
    distractors.forEach(d => { if (set.size < 4) set.add(String(d)); });
    let off = 1;
    while (set.size < 4) { set.add(String(Number(correct) + off)); off = off > 0 ? -off : (-off + 1); }
    const opts = _shuf(Array.from(set));
    return { opts, okIdx: opts.indexOf(String(correct)) };
  }

  function _genDuoQ(theme) {
    if (theme === 'tables') {
      const a = _rand(3, 9), b = _rand(3, 9), ans = a * b;
      return { q: `${a} × ${b} = ?`, ..._mkOptsNum(ans, [ans + a, ans - b, a + b, ans + 2]) };
    }
    if (theme === 'rel') {
      const t = _rand(1, 3);
      if (t === 1) {
        const a = _pick([-9,-8,-7,-6,-5,-4,-3,3,4,5,6]), b = _pick([-8,-7,-5,-4,-3,2,4,5,6]);
        const ans = a + b;
        return { q: `(${a}) + (${b}) = ?`, ..._mkOptsNum(ans, [-ans, a - b, ans + 2, ans - 2]) };
      }
      if (t === 2) {
        const a = _pick([-7,-5,-4,-3,2,4,6,8]), b = _pick([-6,-5,-4,-3,-2]);
        const ans = a - b;
        return { q: `${a} − (${b}) = ?`, ..._mkOptsNum(ans, [a + b, -ans, ans - 2, ans + 2]) };
      }
      const a = _pick([-6,-5,-4,-3,-2,3,4,5]), b = _pick([-7,-5,-4,-3,-2,3,4]);
      const ans = a * b;
      return { q: `(${a}) × (${b}) = ?`, ..._mkOptsNum(ans, [-ans, a + b, ans + 4, ans - 4]) };
    }
    if (theme === 'frac') {
      const bank = [
        { q: '1/2 + 1/2 = ?', opts: ['1', '2/4', '1/4', '2'], okIdx: 0 },
        { q: '1/2 + 1/4 = ?', opts: ['3/4', '2/6', '1/6', '2/4'], okIdx: 0 },
        { q: '1/2 + 1/3 = ?', opts: ['5/6', '2/5', '1/6', '3/5'], okIdx: 0 },
        { q: '2/3 × 3/5 = ?', opts: ['2/5', '5/8', '6/8', '1/5'], okIdx: 0 },
        { q: 'Inverse de 3/4 ?', opts: ['4/3', '−3/4', '−4/3', '1/4'], okIdx: 0 },
        { q: 'Simplifie 12/18 :', opts: ['2/3', '3/4', '6/8', '1/2'], okIdx: 0 },
        { q: '3/4 de 20 = ?', opts: ['15', '12', '5', '16'], okIdx: 0 },
        { q: '1 − 3/5 = ?', opts: ['2/5', '3/5', '2/1', '4/5'], okIdx: 0 }
      ];
      const item = _pick(bank);
      const ans = item.opts[item.okIdx];
      const opts = _shuf(item.opts);
      return { q: item.q, opts, okIdx: opts.indexOf(ans) };
    }
    if (theme === 'pow10') {
      const bank = [
        { q: '10³ × 10² = ?', ans: '10⁵', d: ['10⁶', '10¹', '100⁵'] },
        { q: '10⁷ ÷ 10⁴ = ?', ans: '10³', d: ['10¹¹', '10²', '10⁻³'] },
        { q: '(10²)³ = ?', ans: '10⁶', d: ['10⁵', '10⁸', '10¹'] },
        { q: '10⁰ = ?', ans: '1', d: ['0', '10', '−1'] },
        { q: '10⁻² = ?', ans: '0,01', d: ['−100', '−0,01', '0,001'] },
        { q: '10⁻³ = ?', ans: '0,001', d: ['−1 000', '−0,001', '0,01'] },
        { q: '10⁵ × 10⁻² = ?', ans: '10³', d: ['10⁷', '10⁻¹⁰', '10⁻³'] },
        { q: '3,2 × 10³ = ?', ans: '3 200', d: ['320', '32 000', '0,0032'] }
      ];
      const b = _pick(bank);
      const opts = _shuf([b.ans, ...b.d]);
      return { q: b.q, opts, okIdx: opts.indexOf(b.ans) };
    }
    if (theme === 'lit') {
      const bank = [
        { q: 'Réduire : 4x + 3x', ans: '7x', d: ['7x²', '12x', '7'] },
        { q: 'Réduire : 5x + 2 + 3x', ans: '8x + 2', d: ['10x', '8x² + 2', '15x + 2'] },
        { q: 'Calculer : x × x', ans: 'x²', d: ['2x', '2x²', 'x + 2'] },
        { q: 'Développer : 3(x + 4)', ans: '3x + 12', d: ['3x + 4', '7x', '12x'] },
        { q: 'Développer : −(2x − 5)', ans: '−2x + 5', d: ['−2x − 5', '2x − 5', '3x'] },
        { q: 'Réduire : 6x − x', ans: '5x', d: ['6', '5', '6x²'] },
        { q: 'Factoriser : 4x + 12', ans: '4(x + 3)', d: ['4(x + 12)', '16x', '2(2x + 12)'] }
      ];
      const b = _pick(bank);
      const opts = _shuf([b.ans, ...b.d]);
      return { q: b.q, opts, okIdx: opts.indexOf(b.ans) };
    }
    if (theme === 'eq') {
      const x = _rand(2, 9), a = _rand(2, 5), b = _rand(1, 9);
      const c = a * x + b;
      return { q: `Résous : ${a}x + ${b} = ${c}`, ..._mkOptsNum(x, [x + 1, x - 1, c - b, x + 2]) };
    }
    if (theme === 'pyth') {
      const pairs = [[3,9],[4,16],[5,25],[6,36],[7,49],[8,64],[9,81],[10,100],[11,121],[12,144],[13,169]];
      const [r, sq] = _pick(pairs);
      if (Math.random() < 0.5) return { q: `√${sq} = ?`, ..._mkOptsNum(r, [r + 1, r - 1, Math.round(sq / 2), r + 2]) };
      return { q: `${r}² = ?`, ..._mkOptsNum(sq, [r * 2, sq + r, sq - r, sq + 2]) };
    }
    // DNL
    const dnlBank = [
      { q: '🇬🇧 "Hypotenuse" = ?', ans: 'Hypoténuse', d: ['Côté adjacent', 'Hauteur', 'Médiane'] },
      { q: '🇬🇧 "Mean" (Stats) = ?', ans: 'Moyenne', d: ['Médiane', 'Étendue', 'Effectif'] },
      { q: '🇬🇧 "Range" (Stats) = ?', ans: 'Étendue', d: ['Moyenne', 'Médiane', 'Fréquence'] },
      { q: '🇬🇧 "Expand" = ?', ans: 'Développer', d: ['Factoriser', 'Résoudre', 'Simplifier'] },
      { q: '🇬🇧 "Prime number" = ?', ans: 'Nombre premier', d: ['Nombre pair', 'Diviseur', 'Puissance'] },
      { q: '🇬🇧 "Reciprocal" = ?', ans: 'Inverse', d: ['Opposé', 'Carré', 'Quotient'] },
      { q: '🇬🇧 "Square root" = ?', ans: 'Racine carrée', d: ['Carré', 'Cube', 'Puissance'] },
      { q: '🇬🇧 "Right-angled triangle" = ?', ans: 'Triangle rectangle', d: ['Triangle isocèle', 'Triangle équilatéral', 'Losange'] }
    ];
    const d = _pick(dnlBank);
    const opts = _shuf([d.ans, ...d.d]);
    return { q: d.q, opts, okIdx: opts.indexOf(d.ans) };
  }

  function _stopDuoTimer() {
    if (duoSt.timer) { clearInterval(duoSt.timer); duoSt.timer = null; }
  }

  function openDuoDuelOverlay(theme) {
    if (theme) duoSt.theme = theme;
    _stopDuoTimer();
    duoSt.open = true;
    duoSt.phase = 'setup';
    let ov = document.getElementById('phDuoDuelOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phDuoDuelOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:9650; background:#0f172a; color:#f8fafc; flex-direction:column; overflow:hidden;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderDuoDuelUI();
  }

  function closeDuoDuelOverlay() {
    _stopDuoTimer();
    duoSt.open = false;
    const ov = document.getElementById('phDuoDuelOverlay');
    if (ov) ov.style.display = 'none';
  }

  function startDuoMatch() {
    _stopDuoTimer();
    duoSt.phase = 'play';
    duoSt.p1Score = 0;
    duoSt.p2Score = 0;
    duoSt.p1LockUntil = 0;
    duoSt.p2LockUntil = 0;
    duoSt.remSec = 60;
    duoSt.lastBanner = 'Que le plus rapide gagne !';
    duoSt.curQ = _genDuoQ(duoSt.theme);
    if (duoSt.goalMode === 'time60') {
      duoSt.timer = setInterval(() => {
        duoSt.remSec = Math.max(0, duoSt.remSec - 1);
        const clk = document.getElementById('phDuoClock');
        if (clk) clk.textContent = `${duoSt.remSec} s`;
        if (duoSt.remSec <= 0) {
          _stopDuoTimer();
          finishDuoMatch();
        }
      }, 1000);
    }
    beep(680, 0.1);
    renderDuoDuelUI();
  }

  function finishDuoMatch() {
    _stopDuoTimer();
    duoSt.phase = 'end';
    beep(880, 0.18);
    creditV245('ex_duo_local', 'JEU', `DUO_${duoSt.theme}`, Math.max(duoSt.p1Score, duoSt.p2Score), 10, 25);
    renderDuoDuelUI();
  }

  function answerDuoPlayer(player, optIdx) {
    if (duoSt.phase !== 'play' || !duoSt.curQ) return;
    const now = Date.now();
    if (player === 1 && now < duoSt.p1LockUntil) return;
    if (player === 2 && now < duoSt.p2LockUntil) return;

    if (optIdx === duoSt.curQ.okIdx) {
      if (player === 1) duoSt.p1Score++;
      else duoSt.p2Score++;
      duoSt.lastBanner = `⚡ +1 pt pour Joueur ${player} !`;
      duoSt.p1LockUntil = 0;
      duoSt.p2LockUntil = 0;
      beep(player === 1 ? 820 : 940, 0.09);
      if (duoSt.goalMode === 'pts10' && (duoSt.p1Score >= 10 || duoSt.p2Score >= 10)) {
        finishDuoMatch();
        return;
      }
      duoSt.curQ = _genDuoQ(duoSt.theme);
    } else {
      if (player === 1) duoSt.p1LockUntil = now + 1300;
      else duoSt.p2LockUntil = now + 1300;
      duoSt.lastBanner = `🚫 Raté Joueur ${player} (bloqué 1,3 s) !`;
      beep(210, 0.14);
      setTimeout(() => { if (duoSt.phase === 'play') renderDuoDuelUI(); }, 1350);
    }
    renderDuoDuelUI();
  }

  function renderDuoDuelUI() {
    const ov = document.getElementById('phDuoDuelOverlay');
    if (!ov) return;

    if (duoSt.phase === 'setup') {
      ov.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:12px 18px; background:#1e293b; border-bottom:2px solid #f59e0b;">
          <strong style="font-size:1.1rem;">⚔️ Duel Local Duo — 2 Joueurs sur un même écran</strong>
          <button type="button" class="btn btn-secondary" onclick="window.PH_V245.closeDuo()">✕ Fermer</button>
        </div>
        <div style="flex:1; overflow:auto; display:flex; align-items:center; justify-content:center; padding:18px;">
          <div style="background:#1e293b; border:2px solid #475569; border-radius:20px; max-width:680px; width:100%; padding:20px 22px; display:flex; flex-direction:column; gap:14px;">
            <div>
              <div style="font-size:0.8rem; font-weight:900; color:#93c5fd; text-transform:uppercase; margin-bottom:6px;">1. Choisis le thème du duel :</div>
              <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(145px, 1fr)); gap:7px;">
                ${DUO_THEMES.map(t => `<button type="button" onclick="window.PH_V245._duoSet('theme','${t.id}')" style="padding:9px 10px; border-radius:11px; border:2px solid ${duoSt.theme === t.id ? '#f59e0b' : '#475569'}; background:${duoSt.theme === t.id ? '#4f46e5' : '#0f172a'}; color:#ffffff; font-weight:800; font-size:0.84rem; cursor:pointer; font-family:inherit;">${t.label}</button>`).join('')}
              </div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
              <div>
                <div style="font-size:0.78rem; font-weight:900; color:#93c5fd; text-transform:uppercase; margin-bottom:5px;">2. Disposition écran :</div>
                <div style="display:flex; flex-direction:column; gap:6px;">
                  <button type="button" onclick="window.PH_V245._duoSet('layout','face')" style="padding:8px 10px; border-radius:10px; border:2px solid ${duoSt.layout === 'face' ? '#22c55e' : '#475569'}; background:${duoSt.layout === 'face' ? '#14532d' : '#0f172a'}; color:#fff; font-weight:800; cursor:pointer; font-size:0.82rem;">📱 Face-à-face 180° (Tablette)</button>
                  <button type="button" onclick="window.PH_V245._duoSet('layout','side')" style="padding:8px 10px; border-radius:10px; border:2px solid ${duoSt.layout === 'side' ? '#22c55e' : '#475569'}; background:${duoSt.layout === 'side' ? '#14532d' : '#0f172a'}; color:#fff; font-weight:800; cursor:pointer; font-size:0.82rem;">📺 Côte-à-côte (TBI / PC)</button>
                </div>
              </div>
              <div>
                <div style="font-size:0.78rem; font-weight:900; color:#93c5fd; text-transform:uppercase; margin-bottom:5px;">3. Mode de victoire :</div>
                <div style="display:flex; flex-direction:column; gap:6px;">
                  <button type="button" onclick="window.PH_V245._duoSet('goalMode','pts10')" style="padding:8px 10px; border-radius:10px; border:2px solid ${duoSt.goalMode === 'pts10' ? '#f59e0b' : '#475569'}; background:${duoSt.goalMode === 'pts10' ? '#78350f' : '#0f172a'}; color:#fff; font-weight:800; cursor:pointer; font-size:0.82rem;">🏆 Premier à 10 points</button>
                  <button type="button" onclick="window.PH_V245._duoSet('goalMode','time60')" style="padding:8px 10px; border-radius:10px; border:2px solid ${duoSt.goalMode === 'time60' ? '#f59e0b' : '#475569'}; background:${duoSt.goalMode === 'time60' ? '#78350f' : '#0f172a'}; color:#fff; font-weight:800; cursor:pointer; font-size:0.82rem;">⏱️ Sprint 60 secondes</button>
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-success" style="padding:13px; font-size:1.08rem; font-weight:900;" onclick="window.PH_V245._duoStart()">⚔️ LANCER LE DUEL !</button>
          </div>
        </div>`;
      return;
    }

    if (duoSt.phase === 'end') {
      const winTxt = duoSt.p1Score === duoSt.p2Score
        ? '🤝 ÉGALITÉ PARFAITE !'
        : (duoSt.p1Score > duoSt.p2Score ? '🏆 VICTOIRE DU JOUEUR 1 (BLEU) !' : '🏆 VICTOIRE DU JOUEUR 2 (ORANGE) !');
      ov.innerHTML = `
        <div style="flex:1; display:flex; align-items:center; justify-content:center; padding:20px;">
          <div style="background:#1e293b; border:3px solid #f59e0b; border-radius:22px; max-width:560px; width:100%; padding:26px; text-align:center; display:flex; flex-direction:column; gap:14px; align-items:center;">
            <div style="font-size:3rem;">🏆</div>
            <div style="font-size:1.55rem; font-weight:900; color:#fde047;">${winTxt}</div>
            <div style="display:flex; gap:18px; font-size:1.4rem; font-weight:900;">
              <span style="color:#60a5fa;">🔵 J1 : ${duoSt.p1Score}</span>
              <span style="color:#94a3b8;">—</span>
              <span style="color:#fb923c;">🟠 J2 : ${duoSt.p2Score}</span>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:6px;">
              <button type="button" class="btn btn-success" style="padding:10px 20px; font-weight:900;" onclick="window.PH_V245._duoStart()">🔁 Revanche</button>
              <button type="button" class="btn btn-primary" style="padding:10px 18px;" onclick="window.PH_V245._duoSet('phase','setup')">⚙️ Changer de thème</button>
              <button type="button" class="btn btn-secondary" style="padding:10px 16px;" onclick="window.PH_V245.closeDuo()">✕ Quitter</button>
            </div>
          </div>
        </div>`;
      return;
    }

    // Play screen
    const now = Date.now();
    const p1Locked = now < duoSt.p1LockUntil;
    const p2Locked = now < duoSt.p2LockUntil;
    const isFace = duoSt.layout === 'face';

    const playerPane = (pNum, col, bg, score, locked, rotated) => `
      <div style="flex:1; background:${bg}; padding:14px; display:flex; flex-direction:column; justify-content:center; gap:10px; ${rotated ? 'transform:rotate(180deg);' : ''} opacity:${locked ? '0.52' : '1'}; transition:opacity 0.15s;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong style="font-size:1.05rem; color:${col};">${pNum === 1 ? '🔵 JOUEUR 1' : '🟠 JOUEUR 2'}</strong>
          <span style="background:${col}; color:#ffffff; padding:3px 13px; border-radius:999px; font-weight:900; font-size:1.15rem;">${score}${duoSt.goalMode === 'pts10' ? ' / 10' : ''}</span>
        </div>
        <div style="background:rgba(15,23,42,0.75); border:2px solid ${col}; border-radius:14px; padding:12px 14px; text-align:center; font-size:clamp(1.2rem, 3vw, 1.8rem); font-weight:900; color:#ffffff;">
          ${_ff(duoSt.curQ.q)}
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:9px;">
          ${duoSt.curQ.opts.map((opt, idx) => `
            <button type="button" ${locked ? 'disabled' : ''} onclick="window.PH_V245._duoAns(${pNum}, ${idx})" style="padding:14px 10px; border-radius:13px; border:2px solid ${col}; background:#ffffff; color:#0f172a; font-size:clamp(1rem, 2.5vw, 1.35rem); font-weight:900; cursor:pointer; font-family:inherit; box-shadow:0 4px 12px rgba(0,0,0,0.22);">
              ${_ff(opt)}
            </button>`).join('')}
        </div>
      </div>`;

    const centerStrip = `
      <div style="background:#0f172a; border-top:2px solid #334155; border-bottom:2px solid #334155; padding:6px 14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; z-index:2;">
        <span style="font-size:0.84rem; font-weight:900; color:#fde047;">${esc(duoSt.lastBanner)}</span>
        <div style="display:flex; align-items:center; gap:8px;">
          ${duoSt.goalMode === 'time60' ? `<span style="font-family:monospace; font-size:1rem; font-weight:900; color:#38bdf8;">⏱️ <strong id="phDuoClock">${duoSt.remSec} s</strong></span>` : ''}
          <button type="button" class="btn btn-secondary" style="padding:3px 10px; font-size:0.75rem;" onclick="window.PH_V245.closeDuo()">✕ Quitter</button>
        </div>
      </div>`;

    ov.innerHTML = isFace
      ? `<div style="flex:1; display:flex; flex-direction:column; height:100vh;">
           ${playerPane(2, '#f97316', 'linear-gradient(180deg,#431407,#1e293b)', duoSt.p2Score, p2Locked, true)}
           ${centerStrip}
           ${playerPane(1, '#3b82f6', 'linear-gradient(180deg,#1e293b,#172554)', duoSt.p1Score, p1Locked, false)}
         </div>`
      : `<div style="flex:1; display:flex; flex-direction:column; height:100vh;">
           ${centerStrip}
           <div style="flex:1; display:grid; grid-template-columns:1fr 1fr; gap:3px; background:#334155;">
             ${playerPane(1, '#3b82f6', 'linear-gradient(180deg,#1e293b,#172554)', duoSt.p1Score, p1Locked, false)}
             ${playerPane(2, '#f97316', 'linear-gradient(180deg,#1e293b,#431407)', duoSt.p2Score, p2Locked, false)}
           </div>
         </div>`;
  }

  /* ==================== MODALE TBI POUR TESTS DE POSITIONNEMENT ==================== */
  function openPrereqTbiModal() {
    let ov = document.getElementById('phPrereqTbiOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phPrereqTbiOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:480; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:880px; width:100%; max-height:92vh; overflow:auto; padding:16px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.06rem; color:#1e3a8a;">🧭 Tests de Positionnement Prérequis 5<sup>e</sup> → 4<sup>e</sup> (TBI)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phPrereqTbiOverlay').style.display='none'">✕ Fermer</button>
        </div>
        <div id="phPrereqTbiHost" style="display:flex; flex-direction:column; gap:11px;"></div>
      </div>`;
    ov.style.display = 'flex';
    renderPrereqUI('phPrereqTbiHost');
  }

  /* ==================== API PUBLIQUE ==================== */
  window.PH_V245 = {
    renderPrereq: renderPrereqUI,
    openPrereqTbi: openPrereqTbiModal,
    openMementoPdf: openMementoPocketPdf,
    openDuo: openDuoDuelOverlay,
    closeDuo: closeDuoDuelOverlay,

    _prePick: () => { preSt.phase = 'pick'; renderPrereqUI(); },
    _preStart: (idx) => {
      preSt.testIdx = idx;
      preSt.phase = 'play';
      preSt.qIdx = 0;
      preSt.picked = null;
      preSt.answers = [];
      renderPrereqUI();
    },
    _preAnswer: (optIdx) => {
      if (preSt.picked !== null) return;
      const t = PREREQ_TESTS[preSt.testIdx];
      const q = t.qs[preSt.qIdx];
      preSt.picked = optIdx;
      const ok = optIdx === q.ok;
      preSt.answers.push({ q: q.q, why: q.why, ok });
      beep(ok ? 840 : 240, 0.1);
      renderPrereqUI();
    },
    _preNext: () => {
      const t = PREREQ_TESTS[preSt.testIdx];
      preSt.qIdx++;
      preSt.picked = null;
      if (preSt.qIdx >= t.qs.length) {
        preSt.phase = 'result';
        const okCnt = preSt.answers.filter(a => a.ok).length;
        preSt.doneMap[t.id] = { ok: okCnt, total: t.qs.length };
        creditV245('ex_diag_entree', 'DIAG_ENTREE', t.chId, okCnt, t.qs.length, 20);
      }
      renderPrereqUI();
    },

    _duoSet: (k, v) => { duoSt[k] = v; renderDuoDuelUI(); },
    _duoStart: () => { startDuoMatch(); },
    _duoAns: (p, idx) => { answerDuoPlayer(p, idx); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_prereq_v245',  cat: '🧭 Diag', icon: '🧭', label: 'Tests de Positionnement Prérequis 5e → 4e (10 chapitres)', kw: 'positionnement prerequis diagnostic entree 5e 4e test', run: openPrereqTbiModal });
    window.registerCmdTool({ id: 'tool_memento_v245', cat: '🖨️ PDF',  icon: '📖', label: 'Livret « Mémento de Poche 4e » (PDF A4 dynamique)', kw: 'memento poche formulaire synthese brevet pdf a4 cahier', run: () => openMementoPocketPdf(true) });
    window.registerCmdTool({ id: 'tool_duo_v245',     cat: '⚔️ Jeux', icon: '⚔️', label: 'Mode « Duel Local Duo » (Écran scindé 180° Tablette / TBI)', kw: 'duel local duo 2 joueurs ecran scinde tablette binome tbi', run: () => openDuoDuelOverlay() });
  }
})();
