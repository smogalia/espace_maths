/* ==========================================================================
 * MOTEUR PARTAGÉ DE QUESTIONS DE JEUX 4e — Collège Paul Hermann (v134)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves & Jeux vs IA)
 * 24 thèmes BO 2026 • 105 modèles • 3 niveaux (⭐/⭐⭐/⭐⭐⭐) • 100 % explications
 * ========================================================================== */

const DUEL_THEMES = [
  { id: 'mix', label: '🔀 Mix 4e (Tous les thèmes)' },
  { id: 'tables', label: '✖️ Tables & Calcul mental' },
  { id: 'relatifs', label: '± Relatifs (Toutes opérations)' },
  { id: 'relatifs_add', label: '± Relatifs (+ et − uniquement)' },
  { id: 'relatifs_mul', label: '± Relatifs (× et ÷ uniquement)' },
  { id: 'fractions', label: '🍰 Fractions rapides' },
  { id: 'litteral', label: '🔤 Calcul littéral (Réduire / Développer)' },
  { id: 'equations', label: '⚖️ Équations simples' },
  { id: 'puissances', label: '🔟 Puissances de 10 & Préfixes' },
  { id: 'carres', label: '√ Carrés & Racines carrées' },
  { id: 'pythagore', label: '📐 Pythagore (Hypoténuse / + ou −)' },
  { id: 'thales', label: '🔺 Théorème de Thalès' },
  { id: 'cosinus', label: '📏 Cosinus & Angles' },
  { id: 'prop', label: '📊 Pourcentages & Proportionnalité' },
  { id: 'vitesses', label: '🚗 Vitesses & Grandeurs composées' },
  { id: 'stats', label: '📈 Statistiques (Moyenne / Médiane)' },
  { id: 'probas', label: '🎲 Probabilités' },
  { id: 'volumes', label: '🧊 Espace & Volumes' },
  { id: 'transformations', label: '🔄 Transformations (Translation / Rotation)' },
  { id: 'arithmetique', label: '🔢 Arithmétique (Diviseurs / Premiers)' },
  { id: 'triangles_egaux', label: '📐 Triangles égaux (CCC / CAC / ACA)' },
  { id: 'milieux_cercle', label: '⭕ Milieux & Cercle circonscrit' },
  { id: 'fonctions', label: '📉 Notion de fonction (Images / Antécédents)' },
  { id: 'scratch', label: '🐱 Scratch (Variables & Boucles)' }
];

function makeUniqueChoices(correctStr, distractors, count = 4) {
  const target = Math.max(2, Number(count) || 4);
  const pool = [String(correctStr)];
  for (const d of distractors) {
    const s = String(d);
    if (s && !pool.includes(s)) pool.push(s);
    if (pool.length === target) break;
  }
  let fallbackN = 1;
  while (pool.length < target) {
    const cand = String(fallbackN++);
    if (!pool.includes(cand)) pool.push(cand);
  }
  const shuffled = shuffle(pool);
  return { options: shuffled, correctIdx: shuffled.indexOf(String(correctStr)) };
}

function genDuelQuestion(theme, diff = 0) {
  const lvl = Number(diff) || 0; // 0 = Mixte, 1 = ⭐ Découverte, 2 = ⭐⭐ 4e, 3 = ⭐⭐⭐ Défi
  const pickByDiff = (l1, l2, l3) => {
    if (lvl === 1) return pick(l1);
    if (lvl === 2) return pick(l2);
    if (lvl === 3) return pick(l3);
    return pick([...l1, ...l2, ...l3]);
  };
  const fRel = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const fOp2 = (n) => (n < 0 ? `(−${Math.abs(n)})` : String(n));
  const gcd2 = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const sFrac = (n, d) => {
    const sign = (n * d) < 0 ? '−' : '';
    const an = Math.abs(n), ad = Math.abs(d);
    const g = gcd2(an, ad);
    if (ad / g === 1) return `${sign}${an / g}`;
    return `${sign}${frac(String(an / g), String(ad / g))}`;
  };

  const realTheme = theme === 'mix'
    ? pick([
      'tables', 'relatifs', 'carres', 'pythagore', 'thales', 'cosinus',
      'puissances', 'equations', 'prop', 'vitesses', 'litteral', 'fractions',
      'stats', 'probas', 'volumes', 'transformations', 'arithmetique',
      'triangles_egaux', 'milieux_cercle', 'fonctions', 'scratch'
    ])
    : theme;

  /* ---------- 1. TABLES & CALCUL MENTAL (5 modèles) ---------- */
  if (realTheme === 'tables') {
    const mode = pickByDiff(['mul', 'dmq'], ['div', 'pow10', 'comp100'], ['decMul', 'div', 'comp100']);
    if (mode === 'mul') {
      const a = pick([4, 6, 7, 8, 9, 12]), b = pick([3, 4, 5, 6, 7, 8, 9]);
      const ans = a * b;
      const { options, correctIdx } = makeUniqueChoices(String(ans), [ans + a, ans - b, ans + 2, (a + 1) * b, Math.max(2, ans - a)].map(String));
      return { cat: 'Calcul mental', q: `<strong>${a} × ${b}</strong> = ?`, options, correctIdx, explain: `${a} × ${b} = ${ans}.` };
    }
    if (mode === 'dmq') {
      const kind = pick(['double', 'moitie', 'quart']);
      if (kind === 'double') {
        const n = pick([14, 17, 18, 23, 26, 28, 35, 45, 48]);
        const ans = n * 2;
        const { options, correctIdx } = makeUniqueChoices(String(ans), [ans + 2, ans - 2, ans + 10, n + 2].map(String));
        return { cat: 'Calcul mental', q: `Quel est le <strong>double</strong> de <strong>${n}</strong> ?`, options, correctIdx, explain: `2 × ${n} = ${ans}.` };
      }
      if (kind === 'moitie') {
        const n = pick([26, 34, 38, 46, 54, 68, 74, 86, 94]);
        const ans = n / 2;
        const { options, correctIdx } = makeUniqueChoices(String(ans), [ans + 1, ans - 1, ans + 5, ans - 2].map(String));
        return { cat: 'Calcul mental', q: `Quelle est la <strong>moitié</strong> de <strong>${n}</strong> ?`, options, correctIdx, explain: `${n} ÷ 2 = ${ans}.` };
      }
      const n = pick([24, 36, 48, 60, 72, 84, 96, 120]);
      const ans = n / 4;
      const { options, correctIdx } = makeUniqueChoices(String(ans), [n / 2, ans + 2, ans - 2, ans + 4].map(String));
      return { cat: 'Calcul mental', q: `Quel est le <strong>quart</strong> de <strong>${n}</strong> ?`, options, correctIdx, explain: `${n} ÷ 4 = ${ans} (la moitié de la moitié).` };
    }
    if (mode === 'div') {
      const b = pick([4, 6, 7, 8, 9]), qv = pick([4, 5, 6, 7, 8, 9, 12]);
      const a = b * qv;
      const { options, correctIdx } = makeUniqueChoices(String(qv), [qv + 1, qv - 1, qv + 2, Math.max(2, qv - 2)].map(String));
      return { cat: 'Calcul mental', q: `<strong>${a} ÷ ${b}</strong> = ?`, options, correctIdx, explain: `${b} × ${qv} = ${a}, donc ${a} ÷ ${b} = ${qv}.` };
    }
    if (mode === 'pow10') {
      const cfg = pick([
        { q: '3,4 × 100', ans: '340', bad: ['34', '3 400', '0,34'] },
        { q: '0,65 × 10', ans: '6,5', bad: ['65', '0,065', '650'] },
        { q: '42 ÷ 10', ans: '4,2', bad: ['0,42', '420', '4,02'] },
        { q: '7,5 ÷ 100', ans: '0,075', bad: ['0,75', '750', '0,0075'] },
        { q: '1,25 × 100', ans: '125', bad: ['12,5', '1 250', '0,125'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
      return { cat: 'Calcul mental', q: `<strong>${cfg.q}</strong> = ?`, options, correctIdx, explain: `Décalage de virgule : ${cfg.q} = ${cfg.ans}.` };
    }
    if (mode === 'comp100') {
      const a = pick([27, 34, 38, 43, 47, 56, 62, 68, 73, 84]);
      const ans = 100 - a;
      const { options, correctIdx } = makeUniqueChoices(String(ans), [ans + 10, Math.max(1, ans - 10), ans + 2, ans - 2].map(String));
      return { cat: 'Calcul mental', q: `<strong>100 − ${a}</strong> = ?`, options, correctIdx, explain: `${a} + ${ans} = 100.` };
    }
    const cfg = pick([
      { q: '18 × 0,5', ans: '9', bad: ['36', '18,5', '4,5'], ex: 'Multiplier par 0,5 revient à diviser par 2 : 18 ÷ 2 = 9.' },
      { q: '28 × 0,25', ans: '7', bad: ['14', '56', '6'], ex: 'Multiplier par 0,25 revient à diviser par 4 : 28 ÷ 4 = 7.' },
      { q: '12 ÷ 0,5', ans: '24', bad: ['6', '12,5', '48'], ex: 'Diviser par 0,5 revient à multiplier par 2 : 12 × 2 = 24.' },
      { q: '36 × 0,25', ans: '9', bad: ['18', '72', '12'], ex: '36 ÷ 4 = 9.' },
      { q: '15 ÷ 0,5', ans: '30', bad: ['7,5', '45', '3'], ex: 'Diviser par 0,5 = multiplier par 2 : 15 × 2 = 30.' }
    ]);
    const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
    return { cat: 'Calcul mental', q: `<strong>${cfg.q}</strong> = ?`, options, correctIdx, explain: cfg.ex };
  }

  /* ---------- 2. NOMBRES RELATIFS (7 modèles + filtres add/mul) ---------- */
  if (realTheme === 'relatifs' || realTheme === 'relatifs_add' || realTheme === 'relatifs_mul') {
    let type;
    if (realTheme === 'relatifs_add') type = pickByDiff(['add', 'sub'], ['add', 'sub', 'subNeg'], ['subNeg', 'sub']);
    else if (realTheme === 'relatifs_mul') type = pickByDiff(['mul'], ['mul', 'div'], ['mul', 'div', 'sign4', 'sqTrap']);
    else type = pickByDiff(['add', 'sub'], ['mul', 'div', 'subNeg'], ['prio', 'sqTrap', 'sign4']);

    if (type === 'mul') {
      let a = pick([-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7]);
      let b = pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5]);
      if (a > 0 && b > 0) b = -b;
      const ans = a * b;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [-ans, ans + b, ans - a, a + b].map(fRel));
      return { cat: 'Relatifs (×)', q: `<strong>${fRel(a)} × ${fOp2(b)}</strong> = ?`, options, correctIdx, explain: `${(a < 0) === (b < 0) ? 'Mêmes signes → (+)' : 'Signes contraires → (−)'} : ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(ans)} ⇒ ${fRel(ans)}.` };
    }
    if (type === 'div') {
      let d = pick([-8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7]);
      let qVal = pick([-9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7]);
      if (d > 0 && qVal > 0) d = -d;
      const num = d * qVal;
      const { options, correctIdx } = makeUniqueChoices(fRel(qVal), [-qVal, qVal + 2, qVal - 2, -qVal + 1].map(fRel));
      return { cat: 'Relatifs (÷)', q: `<strong>${fRel(num)} ÷ ${fOp2(d)}</strong> = ?`, options, correctIdx, explain: `${(num < 0) === (d < 0) ? 'Mêmes signes → (+)' : 'Signes contraires → (−)'} : ${fRel(num)} ÷ ${fOp2(d)} = ${fRel(qVal)}.` };
    }
    if (type === 'subNeg') {
      const a = pick([-8, -5, -3, 2, 4, 6, 7]);
      const b = -pick([3, 4, 5, 6, 7, 8]);
      const ans = a - b;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [a + b, -ans, ans + 2, ans - 2].map(fRel));
      return { cat: 'Relatifs (−)', q: `<strong>${fRel(a)} − ${fOp2(b)}</strong> = ?`, options, correctIdx, explain: `Soustraire ${fOp2(b)}, c'est ajouter +${Math.abs(b)} : ${fRel(a)} + ${Math.abs(b)} = ${fRel(ans)}.` };
    }
    if (type === 'sub') {
      let a = pick([-9, -8, -7, -6, -5, -4, -3, 2, 3, 4, 5]);
      let b = pick([3, 4, 5, 6, 7, 8, 9]);
      if (a > 0 && a >= b) a = -a;
      const ans = a - b;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [a + b, -ans, ans + 2, ans - 2, b - a].map(fRel));
      return { cat: 'Relatifs (−)', q: `<strong>${fRel(a)} − ${b}</strong> = ?`, options, correctIdx, explain: `${fRel(a)} − ${b} = ${fRel(ans)}.` };
    }
    if (type === 'prio') {
      const a = pick([-7, -5, -3, 2, 4, 6]);
      const b = pick([-4, -3, -2, 3, 4]);
      const c = pick([-5, -3, -2, 3, 4]);
      const prod = b * c, ans = a + prod;
      const wrongNoPrio = (a + b) * c;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [wrongNoPrio, a - prod, -ans, ans + 2].map(fRel));
      return { cat: 'Priorités (Relatifs)', q: `<strong>${fRel(a)} + ${fOp2(b)} × ${fOp2(c)}</strong> = ?`, options, correctIdx, explain: `Multiplication prioritaire : ${fRel(b)} × ${fOp2(c)} = ${fRel(prod)}, puis ${fRel(a)} + ${fOp2(prod)} = ${fRel(ans)}.` };
    }
    if (type === 'sqTrap') {
      const a = pick([3, 4, 5, 6, 7, 8, 9]);
      const withParen = Math.random() < 0.5;
      const ans = withParen ? a * a : -(a * a);
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [fRel(-ans), fRel(a * 2), fRel(-a * 2), fRel(ans + a)]);
      return {
        cat: 'Piège des carrés',
        q: withParen ? `Calcule : <strong>(−${a})²</strong>` : `Calcule : <strong>−${a}²</strong>`,
        options, correctIdx,
        explain: withParen ? `(−${a}) × (−${a}) = +${a * a} (le signe − est dans la parenthèse).` : `−(${a} × ${a}) = −${a * a} (le carré ne porte que sur ${a} !).`
      };
    }
    if (type === 'sign4') {
      const fs = [pick([-4, -3, -2, 2, 3]), pick([-5, -2, -1, 4]), pick([-3, -2, 5]), pick([-2, -1, 3])];
      const negs = fs.filter(v => v < 0).length;
      const isPos = negs % 2 === 0;
      const expr = fs.map((v, i) => (i === 0 ? fRel(v) : fOp2(v))).join(' × ');
      const { options, correctIdx } = makeUniqueChoices(isPos ? 'POSITIF (+)' : 'NÉGATIF (−)', [isPos ? 'NÉGATIF (−)' : 'POSITIF (+)', 'NUL (0)', 'Impossible à savoir']);
      return { cat: 'Signe d’un produit', q: `Quel est le <strong>signe</strong> de : <strong>${expr}</strong> ?`, options, correctIdx, explain: `${negs} facteur${negs > 1 ? 's' : ''} négatif${negs > 1 ? 's' : ''} (${isPos ? 'pair → POSITIF' : 'impair → NÉGATIF'}).` };
    }
    let a = pick([-12, -10, -9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8]);
    let b = pick([-11, -9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8]);
    if (a > 0 && b > 0) b = -b;
    const ans = a + b;
    const { options, correctIdx } = makeUniqueChoices(fRel(ans), [a - b, -ans, ans + 2, ans - 2, -(Math.abs(a) + Math.abs(b))].map(fRel));
    return { cat: 'Relatifs (+)', q: `<strong>${fRel(a)} + ${fOp2(b)}</strong> = ?`, options, correctIdx, explain: `${fRel(a)} + ${fOp2(b)} = ${fRel(ans)}.` };
  }

  /* ---------- 3. CARRÉS & RACINES CARRÉES (3 modèles) ---------- */
  if (realTheme === 'carres') {
    const type = pickByDiff(['sq', 'sqrt'], ['sq', 'sqrt'], ['enc', 'sqrt']);
    if (type === 'sq') {
      const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15]);
      const ans = n * n;
      const { options, correctIdx } = makeUniqueChoices(String(ans), [n * 2, ans + n, ans - 1, (n + 1) * (n + 1)].map(String));
      return { cat: 'Carrés parfaits', q: `Calcule <strong>${n}²</strong>`, options, correctIdx, explain: `${n}² = ${n} × ${n} = ${ans}.` };
    }
    if (type === 'sqrt') {
      const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
      const sq = n * n;
      const { options, correctIdx } = makeUniqueChoices(String(n), [Math.round(sq / 2), n + 1, Math.max(1, n - 1), n + 2].map(String));
      return { cat: 'Racines carrées', q: `Calcule <strong>${sqrt(String(sq))}</strong>`, options, correctIdx, explain: `${n}² = ${sq}, donc ${sqrt(String(sq))} = ${n}.` };
    }
    const low = pick([3, 4, 5, 6, 7, 8, 9]);
    const val = randInt(low * low + 1, (low + 1) * (low + 1) - 1);
    const ans = `${low} et ${low + 1}`;
    const { options, correctIdx } = makeUniqueChoices(ans, [
      `${low - 1} et ${low}`,
      `${low + 1} et ${low + 2}`,
      `${Math.floor(val / 2)} et ${Math.floor(val / 2) + 1}`
    ]);
    return { cat: 'Encadrement', q: `Entre quels entiers est <strong>${sqrt(String(val))}</strong> ?`, options, correctIdx, explain: `${low}² = ${low * low} < ${val} < ${(low + 1) * (low + 1)} = ${low + 1}².` };
  }

  /* ---------- 4. PYTHAGORE (4 modèles) ---------- */
  if (realTheme === 'pythagore') {
    const type = pickByDiff(['hyp', 'op'], ['triple', 'op'], ['side', 'recip']);
    if (type === 'hyp') {
      const sets = [['A', 'B', 'C'], ['D', 'E', 'F'], ['I', 'J', 'K'], ['M', 'N', 'P'], ['R', 'S', 'T']];
      const [x, y, z] = pick(sets);
      const ra = pick([x, y, z]);
      const others = [x, y, z].filter(l => l !== ra);
      const ans = `[${others[0]}${others[1]}]`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`[${ra}${others[0]}]`, `[${ra}${others[1]}]`, `Le point ${ra}`]);
      return { cat: 'Pythagore', q: `Triangle <strong>${x}${y}${z}</strong> rectangle en <strong>${ra}</strong>.<br>Quelle est l'hypoténuse ?`, options, correctIdx, explain: `L'hypoténuse est toujours le côté opposé à l'angle droit ${ra} : c'est [${others[0]}${others[1]}].` };
    }
    if (type === 'op') {
      const findHyp = Math.random() < 0.5;
      const q = findHyp
        ? `Dans un triangle rectangle, on cherche l'<strong>hypoténuse</strong>.<br>Quelle opération fait-on avec les carrés ?`
        : `Dans un triangle rectangle, on cherche un <strong>côté de l'angle droit</strong>.<br>Quelle opération fait-on avec les carrés ?`;
      const ans = findHyp ? 'Addition (+)' : 'Soustraction (−)';
      const { options, correctIdx } = makeUniqueChoices(ans, [findHyp ? 'Soustraction (−)' : 'Addition (+)', 'Multiplication (×)', 'Division (÷)']);
      return { cat: 'Pythagore', q, options, correctIdx, explain: findHyp ? `Hyp² = Côté1² + Côté2² (addition).` : `Côté² = Hyp² − Autre côté² (soustraction).` };
    }
    if (type === 'side') {
      const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
      const { options, correctIdx } = makeUniqueChoices(`${b} cm`, [`${c - a} cm`, `${b + 2} cm`, `${c + a} cm`]);
      return { cat: 'Pythagore (Côté)', q: `Triangle rectangle : hypoténuse = <strong>${c} cm</strong>, un côté = <strong>${a} cm</strong>.<br>Autre côté de l'angle droit ?`, options, correctIdx, explain: `${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b} ⇒ √${b * b} = ${b} cm.` };
    }
    if (type === 'recip') {
      const isRight = Math.random() < 0.5;
      const [a, b, c] = isRight ? pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]) : pick([[4, 5, 7], [5, 6, 8], [6, 7, 10]]);
      const { options, correctIdx } = makeUniqueChoices(isRight ? 'OUI (rectangle)' : 'NON (pas rectangle)', [isRight ? 'NON (pas rectangle)' : 'OUI (rectangle)', 'Équilatéral', 'Impossible à savoir']);
      return { cat: 'Réciproque Pythagore', q: `Un triangle a pour côtés <strong>${a} cm, ${b} cm et ${c} cm</strong>.<br>Est-il rectangle ?`, options, correctIdx, explain: `${a}² + ${b}² = ${a * a + b * b} ${isRight ? '=' : '≠'} ${c}² (${c * c}).` };
    }
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
    const { options, correctIdx } = makeUniqueChoices(`${c} cm`, [`${a + b} cm`, `${c + 2} cm`, `${c - 1} cm`]);
    return { cat: 'Pythagore', q: `Côtés de l'angle droit : <strong>${a} cm</strong> et <strong>${b} cm</strong>.<br>Hypoténuse = ?`, options, correctIdx, explain: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} ⇒ √${c * c} = ${c} cm.` };
  }

  /* ---------- 5. PUISSANCES (6 modèles) ---------- */
  if (realTheme === 'puissances') {
    const type = pickByDiff(['mul', 'dec'], ['div', 'neg', 'prefix'], ['powPow', 'sciNot', 'div']);
    if (type === 'mul') {
      const a = randInt(2, 6), b = randInt(2, 5);
      const ans = `10<sup>${a + b}</sup>`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`10<sup>${a * b}</sup>`, `10<sup>${Math.abs(a - b) + 1}</sup>`, `100<sup>${a + b}</sup>`]);
      return { cat: 'Puissances de 10', q: `<strong>10<sup>${a}</sup> × 10<sup>${b}</sup></strong> = ?`, options, correctIdx, explain: `On additionne les exposants : ${a} + ${b} = ${a + b}.` };
    }
    if (type === 'div') {
      const a = randInt(5, 9), b = randInt(2, 4);
      const ans = `10<sup>${a - b}</sup>`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`10<sup>${a + b}</sup>`, `10<sup>${a * b}</sup>`, `10<sup>${b - a}</sup>`]);
      return { cat: 'Puissances de 10', q: `<strong>${frac(`10<sup>${a}</sup>`, `10<sup>${b}</sup>`)}</strong> = ?`, options, correctIdx, explain: `On soustrait les exposants : ${a} − ${b} = ${a - b}.` };
    }
    if (type === 'powPow') {
      const m = pick([-3, -2, 2, 3, 4]), n = pick([2, 3, 4]);
      const p = m * n;
      const fmtE = (e) => (e < 0 ? `−${Math.abs(e)}` : String(e));
      const ans = `10<sup>${fmtE(p)}</sup>`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`10<sup>${fmtE(m + n)}</sup>`, `10<sup>${fmtE(-p)}</sup>`, `10<sup>${fmtE(p + 1)}</sup>`]);
      return { cat: 'Puissances de 10', q: `<strong>(10<sup>${fmtE(m)}</sup>)<sup>${n}</sup></strong> = ?`, options, correctIdx, explain: `On multiplie les exposants : ${fmtE(m)} × ${n} = ${fmtE(p)}.` };
    }
    if (type === 'prefix') {
      const it = pick([
        { name: 'kilo (k)', e: '3', bad: ['10<sup>6</sup>', '10<sup>2</sup>', '10<sup>−3</sup>'] },
        { name: 'Méga (M)', e: '6', bad: ['10<sup>3</sup>', '10<sup>9</sup>', '10<sup>−6</sup>'] },
        { name: 'Giga (G)', e: '9', bad: ['10<sup>6</sup>', '10<sup>12</sup>', '10<sup>−9</sup>'] },
        { name: 'Téra (T)', e: '12', bad: ['10<sup>9</sup>', '10<sup>6</sup>', '10<sup>15</sup>'] },
        { name: 'milli (m)', e: '−3', bad: ['10<sup>3</sup>', '10<sup>−2</sup>', '10<sup>−6</sup>'] },
        { name: 'micro (µ)', e: '−6', bad: ['10<sup>−3</sup>', '10<sup>−9</sup>', '10<sup>6</sup>'] },
        { name: 'nano (n)', e: '−9', bad: ['10<sup>−6</sup>', '10<sup>−12</sup>', '10<sup>9</sup>'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(`10<sup>${it.e}</sup>`, it.bad);
      return { cat: 'Préfixes scientifiques', q: `Quelle puissance de 10 correspond au préfixe <strong>${it.name}</strong> ?`, options, correctIdx, explain: `Le préfixe ${it.name} vaut 10<sup>${it.e}</sup>.` };
    }
    if (type === 'sciNot') {
      const cfg = pick([
        { q: '45 000', ans: '4,5 × 10<sup>4</sup>', bad: ['45 × 10<sup>3</sup>', '4,5 × 10<sup>3</sup>', '0,45 × 10<sup>5</sup>'] },
        { q: '320 000', ans: '3,2 × 10<sup>5</sup>', bad: ['32 × 10<sup>4</sup>', '3,2 × 10<sup>4</sup>', '3,2 × 10<sup>6</sup>'] },
        { q: '0,0074', ans: '7,4 × 10<sup>−3</sup>', bad: ['7,4 × 10<sup>−4</sup>', '74 × 10<sup>−4</sup>', '7,4 × 10<sup>3</sup>'] },
        { q: '0,00051', ans: '5,1 × 10<sup>−4</sup>', bad: ['5,1 × 10<sup>−5</sup>', '51 × 10<sup>−5</sup>', '5,1 × 10<sup>4</sup>'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
      return { cat: 'Notation scientifique', q: `Écriture scientifique de <strong>${cfg.q}</strong> ?`, options, correctIdx, explain: `Un seul chiffre non nul avant la virgule (1 ≤ a < 10) : ${cfg.q} = ${cfg.ans}.` };
    }
    if (type === 'dec') {
      const base = pick([2.4, 3.5, 4.2, 6.8, 1.25]), p = pick([1, 2, 3]);
      const ans = fmtSp(base * Math.pow(10, p));
      const { options, correctIdx } = makeUniqueChoices(ans, [fmtSp(base * Math.pow(10, p + 1)), fmtSp(base * Math.pow(10, Math.max(0, p - 1))), fmtFr(base / Math.pow(10, p))]);
      return { cat: 'Puissances de 10', q: `<strong>${fmtFr(base)} × 10<sup>${p}</sup></strong> = ?`, options, correctIdx, explain: `On décale la virgule de ${p} rang${p > 1 ? 's' : ''} vers la droite : ${ans}.` };
    }
    const base = pick([45, 32, 7, 18, 6]), p = pick([1, 2]);
    const ans = fmtFr(base / Math.pow(10, p));
    const { options, correctIdx } = makeUniqueChoices(ans, [fmtSp(base * Math.pow(10, p)), fmtFr(base / Math.pow(10, p + 1)), fmtFr(base / Math.pow(10, Math.max(0, p - 1)))]);
    return { cat: 'Puissances de 10', q: `<strong>${base} × 10<sup>−${p}</sup></strong> = ?`, options, correctIdx, explain: `Exposant négatif → on décale la virgule de ${p} rang${p > 1 ? 's' : ''} vers la gauche : ${ans}.` };
  }

  /* ---------- 6. ÉQUATIONS (6 modèles) ---------- */
  if (realTheme === 'equations') {
    const type = pickByDiff(['mul', 'add'], ['two', 'test'], ['negSol', 'bothSides']);
    if (type === 'mul') {
      const a = pick([2, 3, 4, 5, 6, 7]), x = randInt(2, 9);
      const ans = `${xVar()} = ${x}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${a * x - a}`, `${xVar()} = ${x + 1}`, `${xVar()} = ${a * x + a}`]);
      return { cat: 'Équations', q: `Résous : <strong>${a}${xVar()} = ${a * x}</strong>`, options, correctIdx, explain: `On divise par ${a} : ${a * x} ÷ ${a} = ${x}.` };
    }
    if (type === 'add') {
      const b = randInt(3, 12), x = randInt(2, 12);
      const ans = `${xVar()} = ${x}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${x + 2 * b}`, `${xVar()} = ${x + 2}`, `${xVar()} = ${Math.max(1, x - 1)}`]);
      return { cat: 'Équations', q: `Résous : <strong>${xVar()} + ${b} = ${x + b}</strong>`, options, correctIdx, explain: `${x + b} − ${b} = ${x}.` };
    }
    if (type === 'test') {
      const a = pick([2, 3, 4]), b = randInt(1, 6), x = randInt(2, 6);
      const ok = Math.random() < 0.5;
      const rhs = ok ? a * x + b : a * x + b + pick([-2, 2, 3]);
      const { options, correctIdx } = makeUniqueChoices(ok ? 'OUI (solution)' : 'NON (pas solution)', [ok ? 'NON (pas solution)' : 'OUI (solution)', 'Seulement si x < 0', 'Impossible à savoir']);
      return { cat: 'Tester une équation', q: `<strong>${x}</strong> est-il solution de <strong>${a}${xVar()} + ${b} = ${rhs}</strong> ?`, options, correctIdx, explain: `${a} × ${x} + ${b} = ${a * x + b} ${ok ? '=' : '≠'} ${rhs}.` };
    }
    if (type === 'negSol') {
      const a = pick([2, 3, 4, 5]), x = -randInt(2, 6), b = randInt(3, 9);
      const c = a * x + b;
      const ans = `${xVar()} = ${fRel(x)}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${Math.abs(x)}`, `${xVar()} = ${fRel(x - 1)}`, `${xVar()} = ${fRel(x + 2)}`]);
      return { cat: 'Équations (Relatifs)', q: `Résous : <strong>${a}${xVar()} + ${b} = ${fRel(c)}</strong>`, options, correctIdx, explain: `${a}x = ${fRel(c)} − ${b} = ${fRel(c - b)} ⇒ x = ${fRel(x)}.` };
    }
    if (type === 'bothSides') {
      const c = pick([2, 3]), diffA = pick([2, 3]), a = c + diffA;
      const x = randInt(2, 7), b = randInt(1, 6), d = diffA * x + b;
      const ans = `${xVar()} = ${x}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${x + 1}`, `${xVar()} = ${Math.max(1, x - 1)}`, `${xVar()} = ${d - b}`]);
      return { cat: 'Équations (ax+b = cx+d)', q: `Résous : <strong>${a}${xVar()} + ${b} = ${c}${xVar()} + ${d}</strong>`, options, correctIdx, explain: `${a}x − ${c}x = ${d} − ${b} ⇒ ${diffA}x = ${d - b} ⇒ x = ${x}.` };
    }
    const a = pick([2, 3, 4]), x = randInt(2, 8), b = randInt(1, 7), c = a * x + b;
    const ans = `${xVar()} = ${x}`;
    const { options, correctIdx } = makeUniqueChoices(ans, [`${xVar()} = ${x + 1}`, `${xVar()} = ${Math.max(1, x - 1)}`, `${xVar()} = ${c - b}`]);
    return { cat: 'Équations', q: `Résous : <strong>${a}${xVar()} + ${b} = ${c}</strong>`, options, correctIdx, explain: `${a}x = ${c} − ${b} = ${c - b} ⇒ x = ${x}.` };
  }

  /* ---------- 7. PROPORTIONNALITÉ & POURCENTAGES (6 modèles) ---------- */
  if (realTheme === 'prop') {
    const mode = pickByDiff(['pct', 'cross'], ['cm', 'solde', 'findPct'], ['ratio', 'echelle', 'cm']);
    if (mode === 'cross') {
      const a = pick([2, 3, 4, 5]), k = pick([3, 4, 5, 6]), c = a * pick([2, 3]);
      const b = a * k, ans = c * k;
      const { options, correctIdx } = makeUniqueChoices(`${ans} €`, [`${ans + k} €`, `${Math.max(2, ans - k)} €`, `${b + c} €`]);
      return { cat: 'Proportionnalité', q: `<strong>${a} cahiers</strong> coûtent <strong>${b} €</strong>.<br>Combien coûtent <strong>${c} cahiers</strong> ?`, options, correctIdx, explain: `1 cahier = ${k} €, donc ${c} × ${k} = ${ans} €.` };
    }
    if (mode === 'cm') {
      const isUp = Math.random() < 0.5;
      const p = pick([5, 10, 15, 20, 25, 30, 40]);
      const cm = isUp ? (1 + p / 100) : (1 - p / 100);
      const ans = `× ${fmtFr(cm)}`;
      const bad = isUp
        ? [`× ${fmtFr(p / 100)}`, `× ${fmtFr(1 - p / 100)}`, `× ${fmtFr(1 + p / 10)}`]
        : [`× ${fmtFr(p / 100)}`, `× ${fmtFr(1 + p / 100)}`, `× ${fmtFr(Math.max(0.1, cm - 0.1))}`];
      const { options, correctIdx } = makeUniqueChoices(ans, bad);
      return { cat: 'Coeff. multiplicateur', q: `Par quel nombre multiplie-t-on pour <strong>${isUp ? `augmenter de +${p} %` : `réduire de −${p} %`}</strong> ?`, options, correctIdx, explain: `${isUp ? `1 + ${fmtFr(p / 100)}` : `1 − ${fmtFr(p / 100)}`} = ${fmtFr(cm)}.` };
    }
    if (mode === 'solde') {
      const base = pick([40, 50, 60, 80, 100, 120]), p = pick([10, 20, 25, 50]);
      const red = (base * p) / 100, fin = base - red;
      const { options, correctIdx } = makeUniqueChoices(`${fin} €`, [`${red} €`, `${base - p} €`, `${base + red} €`]);
      return { cat: 'Soldes', q: `Un article à <strong>${base} €</strong> est soldé à <strong>−${p} %</strong>.<br>Nouveau prix ?`, options, correctIdx, explain: `Réduction = ${red} €, donc ${base} − ${red} = ${fin} €.` };
    }
    if (mode === 'findPct') {
      const cfg = pick([
        { k: 6, n: 20, p: 30 }, { k: 9, n: 20, p: 45 }, { k: 12, n: 25, p: 48 },
        { k: 15, n: 25, p: 60 }, { k: 18, n: 20, p: 90 }, { k: 15, n: 50, p: 30 }
      ]);
      const { options, correctIdx } = makeUniqueChoices(`${cfg.p} %`, [`${cfg.k} %`, `${100 - cfg.p} %`, `${cfg.p + 10} %`]);
      return { cat: 'Pourcentages', q: `Dans un groupe de <strong>${cfg.n} élèves</strong>, <strong>${cfg.k}</strong> font du sport.<br>Quel pourcentage cela représente-t-il ?`, options, correctIdx, explain: `${cfg.k} ÷ ${cfg.n} × 100 = ${cfg.p} %.` };
    }
    if (mode === 'ratio') {
      const a = pick([2, 3]), b = pick([3, 5]), u = pick([4, 5, 6, 8]);
      const tot = (a + b) * u, partA = a * u;
      const { options, correctIdx } = makeUniqueChoices(`${partA} €`, [`${b * u} €`, `${u} €`, `${Math.round(tot / 2)} €`]);
      return { cat: 'Ratios (BO 2026)', q: `On partage <strong>${tot} €</strong> dans le ratio <strong>${a} : ${b}</strong>.<br>Combien vaut la 1<sup>re</sup> part (${a}) ?`, options, correctIdx, explain: `${a} + ${b} = ${a + b} parts → 1 part = ${u} € → ${a} × ${u} = ${partA} €.` };
    }
    if (mode === 'echelle') {
      const cfg = pick([
        { ech: '1 / 20 000', mPerCm: 200, cm: 4, ans: '800 m', bad: ['80 m', '8 km', '200 m'] },
        { ech: '1 / 25 000', mPerCm: 250, cm: 6, ans: '1 500 m', bad: ['150 m', '15 km', '750 m'] },
        { ech: '1 / 50 000', mPerCm: 500, cm: 3, ans: '1,5 km', bad: ['150 m', '15 km', '5 km'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
      return { cat: 'Échelles', q: `Carte au <strong>${cfg.ech}</strong> (1 cm = ${cfg.mPerCm} m).<br>Distance réelle pour <strong>${cfg.cm} cm</strong> sur la carte ?`, options, correctIdx, explain: `${cfg.cm} × ${cfg.mPerCm} m = ${cfg.ans}.` };
    }
    const p = pick([10, 20, 25, 50]);
    const base = p === 25 ? pick([20, 40, 60, 80, 120, 200]) : pick([30, 40, 50, 60, 80, 90, 120, 150, 200]);
    const res = (base * p) / 100;
    const ans = `${fmtFr(res)} €`;
    const { options, correctIdx } = makeUniqueChoices(ans, [`${fmtFr(res * 2)} €`, `${fmtFr(base - res)} €`, `${fmtFr(res / 2)} €`]);
    return { cat: 'Pourcentages', q: `<strong>${p} %</strong> de <strong>${base} €</strong> = ?`, options, correctIdx, explain: `(${base} × ${p}) ÷ 100 = ${fmtFr(res)} €.` };
  }

  /* ---------- 8. CALCUL LITTÉRAL (7 modèles) ---------- */
  if (realTheme === 'litteral') {
    const type = pickByDiff(['add', 'mul'], ['devPos', 'subst', 'pair'], ['devNeg', 'fact', 'substNeg']);
    if (type === 'add') {
      const a = randInt(2, 8), b = randInt(2, 7);
      const ans = `${a + b}${xVar()}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${a + b}${xVar()}²`, `${a * b}${xVar()}`, `${a + b}`]);
      return { cat: 'Calcul littéral', q: `Réduis : <strong>${a}${xVar()} + ${b}${xVar()}</strong>`, options, correctIdx, explain: `Même famille en x : (${a} + ${b})x = ${a + b}x (pas x² !).` };
    }
    if (type === 'mul') {
      const a = randInt(2, 6), b = randInt(2, 5);
      const ans = `${a * b}${xVar()}²`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${a * b}${xVar()}`, `${a + b}${xVar()}²`, `${a + b}${xVar()}`]);
      return { cat: 'Calcul littéral', q: `Réduis : <strong>${a}${xVar()} × ${b}${xVar()}</strong>`, options, correctIdx, explain: `${a} × ${b} = ${a * b} et x × x = x² ⇒ ${a * b}x².` };
    }
    if (type === 'devPos') {
      const k = pick([2, 3, 4, 5]), b = randInt(2, 7);
      const ans = `${k}${xVar()} + ${k * b}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${k}${xVar()} + ${b}`, `${k + b}${xVar()}`, `${k}${xVar()} + ${k + b}`]);
      return { cat: 'Développer', q: `Développe : <strong>${k}(${xVar()} + ${b})</strong>`, options, correctIdx, explain: `On distribue ${k} à chaque terme : ${k}×x + ${k}×${b} = ${k}x + ${k * b}.` };
    }
    if (type === 'devNeg') {
      const k = pick([2, 3, 4, 5]), b = randInt(2, 6);
      const ans = `−${k}${xVar()} + ${k * b}`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`−${k}${xVar()} − ${k * b}`, `−${k}${xVar()} − ${b}`, `${k}${xVar()} − ${k * b}`]);
      return { cat: 'Développer (signe −)', q: `Développe : <strong>−${k}(${xVar()} − ${b})</strong>`, options, correctIdx, explain: `(−${k}) × (−${b}) = +${k * b} ⇒ −${k}x + ${k * b}.` };
    }
    if (type === 'fact') {
      const k = pick([3, 4, 5, 6, 7]);
      const trap1 = Math.random() < 0.5;
      if (trap1) {
        const ans = `${k}(${xVar()} + 1)`;
        const { options, correctIdx } = makeUniqueChoices(ans, [`${k}(${xVar()} + 0)`, `${k}${xVar()}`, `${k}(${xVar()} + ${k})`]);
        return { cat: 'Factoriser (Piège +1)', q: `Factorise : <strong>${k}${xVar()} + ${k}</strong>`, options, correctIdx, explain: `${k}x + ${k}×1 = ${k}(x + 1) : ne jamais oublier le « + 1 » !` };
      }
      const b = pick([2, 3, 4, 5]);
      const ans = `${k}(${xVar()} + ${b})`;
      const { options, correctIdx } = makeUniqueChoices(ans, [`${k}(${xVar()} + ${k * b})`, `${b}(${xVar()} + ${k})`, `${k + b}${xVar()}`]);
      return { cat: 'Factoriser', q: `Factorise : <strong>${k}${xVar()} + ${k * b}</strong>`, options, correctIdx, explain: `Facteur commun ${k} : ${k}×x + ${k}×${b} = ${k}(x + ${b}).` };
    }
    if (type === 'pair') {
      const it = pick([
        { q: `Quelle expression représente toujours un <strong>nombre pair</strong> (pour tout entier n) ?`, a: '2n', b: ['2n + 1', 'n + 2', 'n²'] },
        { q: `Quelle expression représente toujours un <strong>nombre impair</strong> (pour tout entier n) ?`, a: '2n + 1', b: ['2n', '3n', 'n + 1'] },
        { q: `La somme de 3 entiers consécutifs <strong>n + (n+1) + (n+2)</strong> vaut :`, a: '3n + 3', b: ['3n + 2', 'n³ + 3', '3n + 1'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(it.a, it.b);
      return { cat: 'Formules (BO 2026)', q: it.q, options, correctIdx, explain: `Pair = 2n ; Impair = 2n + 1 ; n + (n+1) + (n+2) = 3n + 3.` };
    }
    if (type === 'substNeg') {
      const a = pick([2, 3, 4]), b = randInt(2, 7), x = -pick([2, 3, 4]);
      const ans = a * x + b;
      const { options, correctIdx } = makeUniqueChoices(fRel(ans), [a * Math.abs(x) + b, a * x - b, -ans, ans + 2].map(fRel));
      return { cat: 'Substitution', q: `Calcule <strong>${a}${xVar()} + ${b}</strong> pour <strong>${xVar()} = ${fRel(x)}</strong> :`, options, correctIdx, explain: `${a} × ${fOp2(x)} + ${b} = ${fRel(a * x)} + ${b} = ${fRel(ans)}.` };
    }
    const a = pick([2, 3, 4]), b = randInt(2, 7), x = randInt(2, 5);
    const ans = a * x + b;
    const { options, correctIdx } = makeUniqueChoices(String(ans), [a + x + b, a * (x + b), ans + a, ans - 2].map(String));
    return { cat: 'Substitution', q: `Calcule <strong>${a}${xVar()} + ${b}</strong> pour <strong>${xVar()} = ${x}</strong> :`, options, correctIdx, explain: `${a} × ${x} + ${b} = ${a * x} + ${b} = ${ans}.` };
  }

  /* ---------- 9. THALÈS (3 modèles + explications) ---------- */
  if (realTheme === 'thales') {
    const mode = pickByDiff(['eq', 'mn'], ['mn', 'bc'], ['bc', 'mn']);
    if (mode === 'mn' || mode === 'bc') {
      const k = pick([2, 3, 4]);
      const am = pick([2, 3, 4, 5]), ab = am * k, mn = pick([3, 4, 5, 6]), bc = mn * k;
      if (mode === 'mn') {
        const { options, correctIdx } = makeUniqueChoices(`${mn} cm`, [`${mn + 2} cm`, `${Math.round(bc / 2)} cm`, `${mn * 2} cm`, `${ab} cm`]);
        return { cat: 'Thalès', q: `(MN) // (BC) : AM = ${am}, AB = ${ab}, BC = ${bc} → <strong>MN = ?</strong>`, options, correctIdx, explain: `MN = (${am} × ${bc}) ÷ ${ab} = ${mn} cm.` };
      }
      const { options, correctIdx } = makeUniqueChoices(`${bc} cm`, [`${bc + k} cm`, `${mn + ab} cm`, `${bc - mn} cm`, `${am * mn} cm`]);
      return { cat: 'Thalès', q: `(MN) // (BC) : AM = ${am}, AB = ${ab}, MN = ${mn} → <strong>BC = ?</strong>`, options, correctIdx, explain: `BC = (${ab} × ${mn}) ÷ ${am} = ${bc} cm.` };
    }
    const { options, correctIdx } = makeUniqueChoices('AM / AB = AN / AC = MN / BC', [
      'AM / MB = AN / AC = MN / BC',
      'AB / AM = AN / AC = MN / BC',
      'AM / AC = AN / AB = MN / BC'
    ]);
    return { cat: 'Thalès', q: `Dans ABC avec (MN) // (BC), quelle égalité de Thalès est <strong>juste</strong> ?`, options, correctIdx, explain: `Toujours Petit côté / Grand côté à partir du sommet commun A.` };
  }

  /* ---------- 10. COSINUS (4 modèles + explications) ---------- */
  if (realTheme === 'cosinus') {
    const mode = pickByDiff(['formula', 'comp'], ['cos60', 'comp', 'bounds'], ['cos60Hyp', 'bounds']);
    if (mode === 'formula') {
      const { options, correctIdx } = makeUniqueChoices(frac('Adjacent', 'Hypoténuse'), [
        frac('Hypoténuse', 'Adjacent'), frac('Opposé', 'Hypoténuse'), frac('Adjacent', 'Opposé')
      ]);
      return { cat: 'Cosinus', q: `Dans un triangle rectangle, <strong>cos(angle) = ?</strong>`, options, correctIdx, explain: `CAH : cos(angle) = Côté Adjacent ÷ Hypoténuse.` };
    }
    if (mode === 'cos60') {
      const hyp = pick([6, 8, 10, 12, 14, 16]), adj = hyp / 2;
      const { options, correctIdx } = makeUniqueChoices(`${adj} cm`, [`${hyp} cm`, `${hyp * 2} cm`, `${adj + 2} cm`]);
      return { cat: 'Cosinus', q: `Hypoténuse = ${hyp} cm et cos(60°) = 0,5 → <strong>Côté adjacent = ?</strong>`, options, correctIdx, explain: `Adjacent = Hyp × cos(60°) = ${hyp} × 0,5 = ${adj} cm.` };
    }
    if (mode === 'cos60Hyp') {
      const adj = pick([4, 5, 6, 7, 8, 9]), hyp = adj * 2;
      const { options, correctIdx } = makeUniqueChoices(`${hyp} cm`, [`${fmtFr(adj / 2)} cm`, `${adj + 2} cm`, `${hyp + 2} cm`]);
      return { cat: 'Cosinus', q: `Côté adjacent = ${adj} cm et cos(60°) = 0,5 → <strong>Hypoténuse = ?</strong>`, options, correctIdx, explain: `Hyp = Adjacent ÷ 0,5 = ${adj} × 2 = ${hyp} cm.` };
    }
    if (mode === 'comp') {
      const a = pick([20, 25, 30, 35, 40, 50, 55, 65]), ans = 90 - a;
      const { options, correctIdx } = makeUniqueChoices(`${ans}°`, [`${180 - a}°`, `${ans + 10}°`, `${Math.abs(ans - 10)}°`]);
      return { cat: 'Cosinus', q: `ABC est rectangle en A avec B̂ = ${a}° → <strong>Ĉ = ?</strong>`, options, correctIdx, explain: `90° − ${a}° = ${ans}°.` };
    }
    const { options, correctIdx } = makeUniqueChoices('Jamais (0 < cos < 1)', ['Oui, si angle > 60°', 'Oui, toujours', 'Oui, si isocèle']);
    return { cat: 'Cosinus', q: `Le cosinus d'un angle aigu peut-il valoir <strong>1,25</strong> ?`, options, correctIdx, explain: `Un cosinus d'angle aigu est toujours strictement compris entre 0 et 1.` };
  }

  /* ---------- 11. STATISTIQUES (3 modèles + explications) ---------- */
  if (realTheme === 'stats') {
    const mode = pickByDiff(['range', 'mean'], ['mean', 'med'], ['med', 'mean']);
    if (mode === 'mean') {
      const m = pick([8, 10, 12, 14, 15]), d = pick([2, 3, 4]);
      const vals = shuffle([m - d, m, m + d]);
      const { options, correctIdx } = makeUniqueChoices(`${m}`, [`${m + 1}`, `${m - 1}`, `${m + 2}`]);
      return { cat: 'Statistiques', q: `Moyenne de la série : <strong>${vals.join(' ; ')}</strong> ?`, options, correctIdx, explain: `Somme = ${3 * m} ; ${3 * m} ÷ 3 = ${m}.` };
    }
    if (mode === 'med') {
      const base = pick([6, 8, 10, 12]);
      const v = [base, base + 2, base + 5, base + 9, base + 12];
      const disp = shuffle([...v]), med = v[2];
      const { options, correctIdx } = makeUniqueChoices(`${med}`, [`${v[1]}`, `${v[3]}`, `${disp[2] === med ? v[0] : disp[2]}`]);
      return { cat: 'Statistiques', q: `Médiane de la série : <strong>${disp.join(' ; ')}</strong> ?`, options, correctIdx, explain: `Série rangée : ${v.join(' ; ')} → valeur centrale = ${med}.` };
    }
    const minV = pick([4, 6, 7, 9]), et = pick([8, 10, 12, 14]), maxV = minV + et;
    const vals = shuffle([minV, minV + 3, minV + 5, maxV]);
    const { options, correctIdx } = makeUniqueChoices(`${et}`, [`${maxV + minV}`, `${et + 2}`, `${Math.max(1, et - 2)}`]);
    return { cat: 'Statistiques', q: `Étendue de la série : <strong>${vals.join(' ; ')}</strong> ?`, options, correctIdx, explain: `Étendue = Max − Min = ${maxV} − ${minV} = ${et}.` };
  }

  /* ---------- 12. PROBABILITÉS (6 modèles BO 2026) ---------- */
  if (realTheme === 'probas') {
    const mode = pickByDiff(['urn', 'cert'], ['comp', 'dice', 'word'], ['interUnion', 'comp']);
    if (mode === 'urn') {
      const r = pick([2, 3, 4]), b = pick([3, 5, 6]), tot = r + b;
      const ans = frac(String(r), String(tot));
      const { options, correctIdx } = makeUniqueChoices(ans, [frac(String(r), String(b)), frac(String(b), String(tot)), frac(String(tot), String(r))]);
      return { cat: 'Probabilités', q: `Sac avec <strong>${r} billes rouges</strong> et <strong>${b} bleues</strong> → P(Rouge) = ?`, options, correctIdx, explain: `Total = ${r} + ${b} = ${tot} billes → P(Rouge) = ${r}/${tot}.` };
    }
    if (mode === 'cert') {
      const isImp = Math.random() < 0.5;
      const { options, correctIdx } = makeUniqueChoices(isImp ? '0 (impossible)' : '1 (certain)', [isImp ? '1 (certain)' : '0 (impossible)', '1/6', '0,5']);
      return {
        cat: 'Probabilités',
        q: isImp ? `On lance un dé à 6 faces. Probabilité d'obtenir <strong>7</strong> ?` : `On lance un dé à 6 faces. Probabilité d'obtenir un nombre <strong>inférieur à 10</strong> ?`,
        options, correctIdx,
        explain: isImp ? `Événement impossible → P = 0.` : `Événement certain → P = 1.`
      };
    }
    if (mode === 'dice') {
      const it = pick([
        { q: `Dé à 6 faces : probabilité d'obtenir un <strong>multiple de 3</strong> (3 ou 6) ?`, a: frac('1', '3'), b: [frac('1', '2'), frac('1', '6'), frac('2', '3')], ex: '2 issues favorables sur 6 → 2/6 = 1/3.' },
        { q: `Dé à 6 faces : probabilité d'obtenir un nombre <strong>pair</strong> ?`, a: frac('1', '2'), b: [frac('1', '3'), frac('2', '3'), frac('1', '6')], ex: '3 faces paires (2, 4, 6) sur 6 → 3/6 = 1/2.' },
        { q: `Dé à 6 faces : probabilité d'obtenir un nombre <strong>≥ 5</strong> (5 ou 6) ?`, a: frac('1', '3'), b: [frac('1', '6'), frac('1', '2'), frac('5', '6')], ex: '2 issues (5 et 6) sur 6 → 2/6 = 1/3.' }
      ]);
      const { options, correctIdx } = makeUniqueChoices(it.a, it.b);
      return { cat: 'Probabilités', q: it.q, options, correctIdx, explain: it.ex };
    }
    if (mode === 'word') {
      const it = pick([
        { w: 'REUNION', q: 'une <strong>voyelle</strong>', a: frac('4', '7'), b: [frac('3', '7'), frac('2', '7'), frac('4', '3')], ex: '4 voyelles (E, U, I, O) sur 7 lettres.' },
        { w: 'CILAOS',  q: 'une <strong>consonne</strong>', a: frac('1', '2'), b: [frac('1', '3'), frac('2', '3'), frac('1', '6')], ex: '3 consonnes (C, L, S) sur 6 lettres = 1/2.' },
        { w: 'MATHS',   q: 'une <strong>voyelle</strong>', a: frac('1', '5'), b: [frac('2', '5'), frac('4', '5'), frac('1', '4')], ex: '1 seule voyelle (A) sur 5 lettres.' }
      ]);
      const { options, correctIdx } = makeUniqueChoices(it.a, it.b);
      return { cat: 'Probabilités', q: `On tire au hasard une lettre du mot <strong>${it.w}</strong>.<br>Probabilité de tirer ${it.q} ?`, options, correctIdx, explain: it.ex };
    }
    if (mode === 'interUnion') {
      const isInter = Math.random() < 0.5;
      const { options, correctIdx } = makeUniqueChoices(isInter ? '{6}' : '{2 ; 3 ; 4 ; 6}', isInter ? ['{2 ; 3 ; 4 ; 6}', '{3 ; 6}', '∅'] : ['{6}', '{2 ; 4}', '{1 ; 5}']);
      return {
        cat: 'Ensembles (BO 2026)',
        q: `Dé à 6 faces : A = {3 ; 6} et B = {2 ; 4 ; 6}.<br>Que vaut <strong>${isInter ? 'A ∩ B (A ET B)' : 'A ∪ B (A OU B)'}</strong> ?`,
        options, correctIdx,
        explain: isInter ? `Intersection = issues communes à A et B → {6}.` : `Réunion = issues dans A ou dans B → {2 ; 3 ; 4 ; 6}.`
      };
    }
    const p = pick([0.2, 0.3, 0.35, 0.4, 0.65, 0.7, 0.85]);
    const comp = Math.round((1 - p) * 100) / 100;
    const { options, correctIdx } = makeUniqueChoices(fmtFr(comp), [fmtFr(p), fmtFr(Math.round((1 + p) * 10) / 10), fmtFr(Math.round((comp / 2) * 100) / 100)]);
    return { cat: 'Probabilités', q: `Si P(A) = <strong>${fmtFr(p)}</strong>, alors P(contraire de A) = ?`, options, correctIdx, explain: `P(non A) = 1 − ${fmtFr(p)} = ${fmtFr(comp)}.` };
  }

  /* ---------- 13. VOLUMES (4 modèles + explications) ---------- */
  if (realTheme === 'volumes') {
    const mode = pickByDiff(['pave', 'conv'], ['pyr', 'conv'], ['scale', 'pyr']);
    if (mode === 'pave') {
      const L = pick([4, 5, 6]), l = pick([2, 3, 4]), h = pick([2, 3, 5]);
      const v = L * l * h;
      const { options, correctIdx } = makeUniqueChoices(`${v} cm³`, [`${L + l + h} cm³`, `${L * l} cm³`, `${v * 2} cm³`]);
      return { cat: 'Volumes', q: `Volume d'un pavé droit <strong>${L} cm × ${l} cm × ${h} cm</strong> ?`, options, correctIdx, explain: `V = L × l × h = ${L} × ${l} × ${h} = ${v} cm³.` };
    }
    if (mode === 'pyr') {
      const b = pick([6, 9, 12, 15, 18]), h = pick([4, 5, 6, 8]);
      const v = (b * h) / 3;
      const { options, correctIdx } = makeUniqueChoices(`${v} cm³`, [`${b * h} cm³`, `${(b * h) / 2} cm³`, `${v + 3} cm³`]);
      return { cat: 'Volumes', q: `Pyramide : aire de base = <strong>${b} cm²</strong>, hauteur = <strong>${h} cm</strong> → Volume ?`, options, correctIdx, explain: `V = (Aire × h) ÷ 3 = (${b} × ${h}) ÷ 3 = ${v} cm³.` };
    }
    if (mode === 'scale') {
      const v0 = pick([5, 8, 10, 12]), k = pick([2, 3]), k3 = k * k * k, v1 = v0 * k3;
      const { options, correctIdx } = makeUniqueChoices(`${v1} cm³`, [`${v0 * k} cm³`, `${v0 * k * k} cm³`, `${v0 + k3} cm³`]);
      return { cat: 'Agrandissement (k³)', q: `Solide de <strong>${v0} cm³</strong> agrandi par <strong>k = ${k}</strong>.<br>Nouveau volume ?`, options, correctIdx, explain: `Le volume est multiplié par k³ = ${k}³ = ${k3} ⇒ ${v0} × ${k3} = ${v1} cm³.` };
    }
    const l = pick([2, 3, 5, 1.5, 2.5]);
    const { options, correctIdx } = makeUniqueChoices(`${fmtFr(l)} dm³`, [`${fmtFr(l * 10)} dm³`, `${fmtFr(l * 1000)} dm³`, `${fmtFr(l / 10)} dm³`]);
    return { cat: 'Volumes', q: `Conversion : <strong>${fmtFr(l)} L</strong> = ? (rappel : 1 L = 1 dm³)`, options, correctIdx, explain: `1 L = 1 dm³, donc ${fmtFr(l)} L = ${fmtFr(l)} dm³.` };
  }

  /* ---------- 14. ARITHMÉTIQUE (4 modèles + explications) ---------- */
  if (realTheme === 'arithmetique') {
    const mode = pickByDiff(['div', 'prime'], ['prime', 'eucl'], ['decomp', 'eucl']);
    if (mode === 'prime') {
      const p = pick([13, 17, 19, 23, 29, 31]);
      const comps = shuffle([15, 21, 27, 33, 39, 49, 51]).slice(0, 3);
      const { options, correctIdx } = makeUniqueChoices(String(p), comps.map(String));
      return { cat: 'Arithmétique', q: `Lequel de ces nombres est un <strong>nombre premier</strong> ?`, options, correctIdx, explain: `${p} n'a que deux diviseurs : 1 et ${p}.` };
    }
    if (mode === 'div') {
      const d = pick([3, 4, 5, 9]);
      const ok = d * randInt(4, 9);
      const bads = [ok + 1, ok + 2, ok - 1].filter(x => x % d !== 0);
      const { options, correctIdx } = makeUniqueChoices(String(ok), bads.map(String));
      return { cat: 'Arithmétique', q: `Lequel de ces nombres est <strong>divisible par ${d}</strong> ?`, options, correctIdx, explain: `${ok} = ${d} × ${ok / d}.` };
    }
    if (mode === 'eucl') {
      const b = pick([5, 6, 7, 8]), qv = randInt(4, 8), r = randInt(1, b - 1), a = b * qv + r;
      const { options, correctIdx } = makeUniqueChoices(String(r), [String(qv), String((r + 1) % b || 1), String(b - r)].filter(x => x !== String(r)));
      return { cat: 'Division euclidienne', q: `Quel est le <strong>reste</strong> de la division euclidienne de <strong>${a}</strong> par <strong>${b}</strong> ?`, options, correctIdx, explain: `${a} = ${b} × ${qv} + ${r} (reste = ${r}).` };
    }
    const bank = [
      { n: 12, a: '2² × 3', t: ['2 × 6', '3 × 4', '2 × 3²'] },
      { n: 18, a: '2 × 3²', t: ['2 × 9', '2² × 3', '3 × 6'] },
      { n: 20, a: '2² × 5', t: ['4 × 5', '2 × 10', '2 × 5²'] },
      { n: 30, a: '2 × 3 × 5', t: ['3 × 10', '5 × 6', '2² × 5'] },
      { n: 45, a: '3² × 5', t: ['9 × 5', '3 × 15', '3 × 5²'] }
    ];
    const it = pick(bank);
    const { options, correctIdx } = makeUniqueChoices(it.a, it.t);
    return { cat: 'Arithmétique', q: `Décomposition en <strong>facteurs premiers</strong> de <strong>${it.n}</strong> ?`, options, correctIdx, explain: `Tous les facteurs doivent être premiers : ${it.n} = ${it.a}.` };
  }

  /* ---------- 15. VITESSES & GRANDEURS COMPOSÉES (4 modèles) ---------- */
  if (realTheme === 'vitesses') {
    const mode = pickByDiff(['speed', 'dist'], ['dur', 'speed', 'dist'], ['conv', 'dur']);
    if (mode === 'speed') {
      const cfg = pick([
        { d: 180, t: '2 h', v: 90 }, { d: 150, t: '3 h', v: 50 },
        { d: 240, t: '3 h', v: 80 }, { d: 45, t: '30 min', v: 90 },
        { d: 35, t: '30 min', v: 70 }, { d: 120, t: '1 h 30', v: 80 }
      ]);
      const { options, correctIdx } = makeUniqueChoices(`${cfg.v} km/h`, [`${cfg.v + 10} km/h`, `${cfg.v - 15} km/h`, `${Math.round(cfg.v / 2)} km/h`, `${cfg.v + 20} km/h`]);
      return { cat: 'Vitesses', q: `Distance <strong>${cfg.d} km</strong> en <strong>${cfg.t}</strong> → Vitesse moyenne ?`, options, correctIdx, explain: `v = d ÷ t = ${cfg.v} km/h.` };
    }
    if (mode === 'dist') {
      const v = pick([60, 80, 90, 100, 120]);
      const tCfg = pick([{ lbl: '30 min', h: 0.5 }, { lbl: '1 h 30', h: 1.5 }, { lbl: '2 h 30', h: 2.5 }, { lbl: '15 min', h: 0.25 }]);
      const d = Math.round(v * tCfg.h);
      const { options, correctIdx } = makeUniqueChoices(`${d} km`, [`${d + 15} km`, `${Math.max(5, d - 15)} km`, `${Math.round(v * 2)} km`, `${d + 30} km`]);
      return { cat: 'Vitesses', q: `À <strong>${v} km/h</strong> pendant <strong>${tCfg.lbl}</strong> → Distance parcourue ?`, options, correctIdx, explain: `d = v × t = ${v} × ${fmtFr(tCfg.h)} = ${d} km.` };
    }
    if (mode === 'dur') {
      const cfg = pick([
        { lbl: '1 h 30 min', ans: '1,5 h', bad: ['1,3 h', '1,30 h', '1,25 h'] },
        { lbl: '1 h 15 min', ans: '1,25 h', bad: ['1,15 h', '1,5 h', '1,75 h'] },
        { lbl: '2 h 45 min', ans: '2,75 h', bad: ['2,45 h', '2,5 h', '2,25 h'] },
        { lbl: '45 min', ans: '0,75 h', bad: ['0,45 h', '0,5 h', '0,25 h'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(cfg.ans, cfg.bad);
      return { cat: 'Durées décimales', q: `Convertis <strong>${cfg.lbl}</strong> en heures décimales :`, options, correctIdx, explain: `On divise les minutes par 60 : ${cfg.lbl} = ${cfg.ans}.` };
    }
    const ms = pick([5, 10, 15, 20, 25, 30]), kmh = Math.round(ms * 3.6);
    const { options, correctIdx } = makeUniqueChoices(`${kmh} km/h`, [`${ms * 3} km/h`, `${ms * 6} km/h`, `${kmh + 18} km/h`]);
    return { cat: 'Conversions', q: `Convertis <strong>${ms} m/s</strong> en <strong>km/h</strong> :`, options, correctIdx, explain: `On multiplie par 3,6 : ${ms} × 3,6 = ${kmh} km/h.` };
  }

  /* ---------- 16. TRANSFORMATIONS (3 modèles) ---------- */
  if (realTheme === 'transformations') {
    const mode = pickByDiff(['conserve', 'coord'], ['rosace', 'coord'], ['rosace', 'coord']);
    if (mode === 'rosace') {
      const n = pick([4, 5, 6, 8, 9, 10, 12]), ang = 360 / n;
      const { options, correctIdx } = makeUniqueChoices(`${ang}°`, [`${Math.round(180 / n)}°`, `${ang + 15}°`, `${Math.max(10, ang - 15)}°`]);
      return { cat: 'Transformations', q: `Une rosace régulière a <strong>${n} pétales</strong>.<br>Quel est l'angle de rotation élémentaire ?`, options, correctIdx, explain: `360° ÷ ${n} = ${ang}°.` };
    }
    if (mode === 'coord') {
      const x = randInt(-3, 5), dx = pick([-4, -3, 2, 3, 4, 5]), nx = x + dx;
      const { options, correctIdx } = makeUniqueChoices(fRel(nx), [fRel(x - dx), fRel(nx + 2), fRel(nx - 2)]);
      return { cat: 'Translation', q: `Point A(${fRel(x)} ; 2) déplacé de <strong>${dx > 0 ? `+${dx} à droite` : `${Math.abs(dx)} à gauche`}</strong>.<br>Nouvelle abscisse x de A' ?`, options, correctIdx, explain: `${fRel(x)} ${dx > 0 ? '+' : '−'} ${Math.abs(dx)} = ${fRel(nx)}.` };
    }
    const aire = pick([14, 18, 24, 30, 36]);
    const { options, correctIdx } = makeUniqueChoices(`${aire} cm²`, [`${aire * 2} cm²`, `${aire / 2} cm²`, `${aire + 6} cm²`]);
    return { cat: 'Transformations', q: `Un triangle d'aire <strong>${aire} cm²</strong> subit une rotation de 90°.<br>Aire du triangle image ?`, options, correctIdx, explain: `La rotation conserve les longueurs et les aires (${aire} cm²).` };
  }

  /* ---------- 17. TRIANGLES ÉGAUX (3 modèles) ---------- */
  if (realTheme === 'triangles_egaux') {
    const mode = pickByDiff(['perim', 'cases'], ['cases', 'angle'], ['angle', 'cases']);
    if (mode === 'cases') {
      const it = pick([
        { q: `AB = DE = 5, BC = EF = 7, AC = DF = 8.<br>Quel cas d'égalité prouve que ABC et DEF sont égaux ?`, a: 'Cas CCC', b: ['Cas CAC', 'Cas ACA', 'Insuffisant (AAA)'] },
        { q: `AB = DE = 6, AC = DF = 4 et <strong>Â = D̂ = 50°</strong>.<br>Quel cas d'égalité s'applique ?`, a: 'Cas CAC', b: ['Cas CCC', 'Cas ACA', 'Insuffisant'] },
        { q: `BC = EF = 8, <strong>B̂ = Ê = 45°</strong> et <strong>Ĉ = F̂ = 60°</strong>.<br>Quel cas d'égalité s'applique ?`, a: 'Cas ACA', b: ['Cas CCC', 'Cas CAC', 'Insuffisant'] },
        { q: `Deux triangles ont les mêmes angles <strong>40°, 60°, 80°</strong> (aucune longueur connue). Sont-ils forcément égaux ?`, a: 'NON (cas AAA insuffisant)', b: ['OUI (Cas CCC)', 'OUI (Cas ACA)', 'OUI (Cas CAC)'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(it.a, it.b);
      return { cat: 'Triangles égaux', q: it.q, options, correctIdx, explain: `Cas d'égalité valides : CCC, CAC (angle compris) et ACA (côté compris).` };
    }
    if (mode === 'angle') {
      const a = pick([35, 40, 48, 52, 65]), b = pick([45, 55, 62, 70]), c = 180 - a - b;
      const { options, correctIdx } = makeUniqueChoices(`${c}°`, [`${c + 10}°`, `${Math.max(10, c - 10)}°`, `${a + b}°`]);
      return { cat: 'Triangles égaux', q: `ABC et DEF sont égaux avec Â = ${a}° et B̂ = ${b}°.<br>Mesure de l'angle homologue F̂ (= Ĉ) ?`, options, correctIdx, explain: `180° − (${a}° + ${b}°) = ${c}°.` };
    }
    const s1 = randInt(4, 7), s2 = randInt(5, 8), s3 = randInt(6, 9), p = s1 + s2 + s3;
    const { options, correctIdx } = makeUniqueChoices(`${p} cm`, [`${p + 3} cm`, `${p - 2} cm`, `${s1 * s2} cm`]);
    return { cat: 'Triangles égaux', q: `ABC et DEF sont égaux. Côtés de ABC : <strong>${s1} cm, ${s2} cm, ${s3} cm</strong>.<br>Périmètre de DEF ?`, options, correctIdx, explain: `Deux triangles égaux ont les mêmes longueurs : ${s1} + ${s2} + ${s3} = ${p} cm.` };
  }

  /* ---------- 18. MILIEUX & CERCLE CIRCONSCRIT (4 modèles) ---------- */
  if (realTheme === 'milieux_cercle') {
    const mode = pickByDiff(['mid', 'semi'], ['double', 'radius'], ['radius', 'double']);
    if (mode === 'mid') {
      const bc = pick([7, 8, 9, 10, 12, 14, 15, 16]), ij = bc / 2;
      const { options, correctIdx } = makeUniqueChoices(`${fmtFr(ij)} cm`, [`${bc * 2} cm`, `${bc} cm`, `${fmtFr(ij + 2)} cm`]);
      return { cat: 'Droite des milieux', q: `I milieu de [AB], J milieu de [AC] et <strong>BC = ${bc} cm</strong>.<br>Longueur <strong>IJ</strong> = ?`, options, correctIdx, explain: `Théorème des milieux : IJ = BC ÷ 2 = ${fmtFr(ij)} cm.` };
    }
    if (mode === 'double') {
      const ij = pick([3.5, 4, 4.5, 5, 6, 7.5]), bc = ij * 2;
      const { options, correctIdx } = makeUniqueChoices(`${fmtFr(bc)} cm`, [`${fmtFr(ij / 2)} cm`, `${fmtFr(bc + 2)} cm`, `${fmtFr(ij)} cm`]);
      return { cat: 'Droite des milieux', q: `I milieu de [AB], J milieu de [AC] et <strong>IJ = ${fmtFr(ij)} cm</strong>.<br>Longueur <strong>BC</strong> = ?`, options, correctIdx, explain: `BC = 2 × IJ = ${fmtFr(bc)} cm.` };
    }
    if (mode === 'radius') {
      const hyp = pick([6, 8, 10, 12, 13, 14, 15, 16]), r = hyp / 2;
      const { options, correctIdx } = makeUniqueChoices(`${fmtFr(r)} cm`, [`${hyp} cm`, `${hyp * 2} cm`, `${fmtFr(r + 1)} cm`]);
      return { cat: 'Cercle circonscrit', q: `ABC est rectangle en A avec hypoténuse <strong>BC = ${hyp} cm</strong>.<br>Rayon du cercle circonscrit ?`, options, correctIdx, explain: `L'hypoténuse est le diamètre, donc Rayon = ${hyp} ÷ 2 = ${fmtFr(r)} cm.` };
    }
    const { options, correctIdx } = makeUniqueChoices('Rectangle en M', ['Équilatéral', 'Isocèle en E', 'Quelconque']);
    return { cat: 'Demi-cercle', q: `M appartient au cercle de diamètre <strong>[EF]</strong> (M ≠ E, F).<br>Nature du triangle <strong>EMF</strong> ?`, options, correctIdx, explain: `Tout triangle inscrit dans un cercle ayant un côté pour diamètre est rectangle.` };
  }

  /* ---------- 19. FONCTIONS (3 modèles) ---------- */
  if (realTheme === 'fonctions') {
    const mode = pickByDiff(['image', 'orig'], ['image', 'ant'], ['ant', 'orig']);
    if (mode === 'image') {
      const a = pick([2, 3, 4, 5]), b = pick([-3, -2, 1, 2, 4]), x = pick([2, 3, 4, 5]), y = a * x + b;
      const bStr = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
      const { options, correctIdx } = makeUniqueChoices(String(y), [String(a * x - b), String(y + a), String(a + x + b)]);
      return { cat: 'Fonctions', q: `Soit <strong>f(${xVar()}) = ${a}${xVar()} ${bStr}</strong>.<br>Quelle est l'<strong>image de ${x}</strong> ?`, options, correctIdx, explain: `f(${x}) = ${a} × ${x} ${bStr} = ${y}.` };
    }
    if (mode === 'ant') {
      const a = pick([2, 3, 4]), b = pick([1, 2, 3, 5]), x = randInt(2, 7), y = a * x + b;
      const { options, correctIdx } = makeUniqueChoices(String(x), [String(a * y + b), String(x + 1), String(Math.max(1, x - 1))]);
      return { cat: 'Fonctions', q: `Soit <strong>f(${xVar()}) = ${a}${xVar()} + ${b}</strong>.<br>Quel est l'<strong>antécédent de ${y}</strong> ?`, options, correctIdx, explain: `${a}x + ${b} = ${y} ⇒ ${a}x = ${y - b} ⇒ x = ${x}.` };
    }
    const b = randInt(2, 7), isProp = Math.random() < 0.5;
    const { options, correctIdx } = makeUniqueChoices(isProp ? 'OUI (passe par (0;0))' : `NON (f(0) = ${b})`, isProp ? ['NON', 'Impossible à savoir', 'Seulement pour x > 0'] : ['OUI', 'Seulement si x = 0', 'Impossible à savoir']);
    return {
      cat: 'Fonctions & Prop.',
      q: isProp ? `La fonction <strong>f(${xVar()}) = ${b}${xVar()}</strong> représente-t-elle une situation de proportionnalité ?` : `La fonction <strong>f(${xVar()}) = 3${xVar()} + ${b}</strong> représente-t-elle une situation de proportionnalité ?`,
      options, correctIdx,
      explain: isProp ? `f(0) = 0 et f(x) = ${b}x : proportionnalité ✓.` : `f(0) = ${b} ≠ 0 : pas de proportionnalité.`
    };
  }

  /* ---------- 20. SCRATCH (3 modèles) ---------- */
  if (realTheme === 'scratch') {
    const mode = pickByDiff(['cond', 'var'], ['var', 'poly'], ['poly', 'var']);
    if (mode === 'var') {
      const x = randInt(2, 6), add = randInt(2, 5), mul = pick([2, 3]), res = (x + add) * mul;
      const { options, correctIdx } = makeUniqueChoices(String(res), [String(x + add * mul), String(x * mul + add), String(res + mul)]);
      return { cat: 'Scratch', q: `<strong>x = ${x}</strong> → ajouter <strong>${add}</strong> à x → multiplier x par <strong>${mul}</strong>.<br>Valeur finale de <strong>x</strong> ?`, options, correctIdx, explain: `(${x} + ${add}) × ${mul} = ${x + add} × ${mul} = ${res}.` };
    }
    if (mode === 'poly') {
      const cfg = pick([
        { name: 'triangle équilatéral (3 côtés)', n: 3, deg: 120, bad: ['60°', '90°', '45°'] },
        { name: 'carré (4 côtés)', n: 4, deg: 90, bad: ['45°', '60°', '120°'] },
        { name: 'pentagone régulier (5 côtés)', n: 5, deg: 72, bad: ['60°', '108°', '90°'] },
        { name: 'hexagone régulier (6 côtés)', n: 6, deg: 60, bad: ['120°', '45°', '90°'] }
      ]);
      const { options, correctIdx } = makeUniqueChoices(`${cfg.deg}°`, cfg.bad);
      return { cat: 'Scratch', q: `Pour tracer un <strong>${cfg.name}</strong> dans Scratch, de quel angle faut-il tourner à chaque sommet ?`, options, correctIdx, explain: `Angle extérieur = 360° ÷ ${cfg.n} = ${cfg.deg}°.` };
    }
    const lim = pick([10, 12, 14, 15]), val = lim + pick([-2, 0, 2]), isLt = val < lim;
    const { options, correctIdx } = makeUniqueChoices(isLt ? '« Gagné »' : '« Perdu »', isLt ? ['« Perdu »', 'Les deux', 'Rien'] : ['« Gagné »', 'Les deux', 'Rien']);
    return { cat: 'Scratch', q: `Si <strong>note &lt; ${lim}</strong> alors dire <em>Gagné</em> sinon dire <em>Perdu</em>.<br>Affichage pour <strong>note = ${val}</strong> ?`, options, correctIdx, explain: `${val} < ${lim} est ${isLt ? 'Vrai' : 'Faux'}.` };
  }

  /* ---------- 21. FRACTIONS (6 modèles complets 4e) ---------- */
  const fMode = pickByDiff(['sameAdd', 'sameSub', 'simp'], ['multDen', 'ofQty'], ['mulFrac', 'divFrac']);
  if (fMode === 'sameSub') {
    const d = pick([5, 7, 9, 11]), n1 = randInt(4, d - 1), n2 = randInt(1, n1 - 1);
    const ans = sFrac(n1 - n2, d);
    const { options, correctIdx } = makeUniqueChoices(ans, [sFrac(n1 + n2, d), frac(String(n1 - n2), String(d * 2)), sFrac(n1 - n2 + 1, d)]);
    return { cat: 'Fractions (−)', q: `${frac(String(n1), String(d))} − ${frac(String(n2), String(d))} = ?`, options, correctIdx, explain: `Même dénominateur : (${n1} − ${n2})/${d} = ${ans}.` };
  }
  if (fMode === 'simp') {
    const [n, d, rn, rd] = pick([[6, 8, 3, 4], [9, 12, 3, 4], [10, 15, 2, 3], [12, 18, 2, 3], [14, 21, 2, 3], [15, 20, 3, 4], [12, 16, 3, 4]]);
    const ans = frac(String(rn), String(rd));
    const { options, correctIdx } = makeUniqueChoices(ans, [frac(String(rn + 1), String(rd)), frac(String(rn), String(rd + 1)), frac(String(rd), String(rn))]);
    return { cat: 'Simplifier une fraction', q: `Forme irréductible de <strong>${frac(String(n), String(d))}</strong> ?`, options, correctIdx, explain: `On divise en haut et en bas par ${n / rn} : ${rn}/${rd}.` };
  }
  if (fMode === 'multDen') {
    const cfg = pick([
      { a: 1, b: 2, c: 1, d: 4, rn: 3, rd: 4 }, { a: 1, b: 2, c: 1, d: 6, rn: 2, rd: 3 },
      { a: 1, b: 3, c: 1, d: 6, rn: 1, rd: 2 }, { a: 2, b: 3, c: 1, d: 6, rn: 5, rd: 6 },
      { a: 3, b: 4, c: 1, d: 8, rn: 7, rd: 8 }, { a: 1, b: 5, c: 3, d: 10, rn: 1, rd: 2 }
    ]);
    const ans = frac(String(cfg.rn), String(cfg.rd));
    const { options, correctIdx } = makeUniqueChoices(ans, [frac(String(cfg.a + cfg.c), String(cfg.b + cfg.d)), frac(String(cfg.a + cfg.c), String(cfg.d)), frac(String(cfg.rn + 1), String(cfg.rd + 1))]);
    return { cat: 'Fractions (+)', q: `${frac(String(cfg.a), String(cfg.b))} + ${frac(String(cfg.c), String(cfg.d))} = ?`, options, correctIdx, explain: `On met au dénominateur ${cfg.d} puis on simplifie : ${cfg.rn}/${cfg.rd}.` };
  }
  if (fMode === 'ofQty') {
    const d = pick([3, 4, 5, 6]), n = randInt(1, d - 1), k = pick([4, 5, 6, 8, 10]), qty = d * k, res = n * k;
    const { options, correctIdx } = makeUniqueChoices(`${res} €`, [`${k} €`, `${res + k} €`, `${Math.max(2, qty - res)} €`]);
    return { cat: 'Fraction d’une quantité', q: `Combien font les <strong>${frac(String(n), String(d))}</strong> de <strong>${qty} €</strong> ?`, options, correctIdx, explain: `${qty} ÷ ${d} = ${k}, puis ${k} × ${n} = ${res} €.` };
  }
  if (fMode === 'mulFrac') {
    const a = pick([2, 3, 4]), b = pick([3, 5, 7]), c = pick([2, 3, 5]), d = pick([5, 7, 8]);
    const ans = sFrac(a * c, b * d);
    const { options, correctIdx } = makeUniqueChoices(ans, [sFrac(a + c, b + d), sFrac(a * d, b * c), sFrac(a * c + 1, b * d)]);
    return { cat: 'Fractions (×)', q: `${frac(String(a), String(b))} × ${frac(String(c), String(d))} = ?`, options, correctIdx, explain: `On multiplie les numérateurs entre eux et les dénominateurs entre eux : ${ans}.` };
  }
  if (fMode === 'divFrac') {
    const a = pick([2, 3, 4]), b = pick([3, 5, 7]), c = pick([2, 3, 5]), d = pick([3, 4, 5]);
    const ans = sFrac(a * d, b * c);
    const { options, correctIdx } = makeUniqueChoices(ans, [sFrac(a * c, b * d), sFrac(b * c, a * d), sFrac(a + d, b + c)]);
    return { cat: 'Fractions (÷)', q: `${frac(String(a), String(b))} ÷ ${frac(String(c), String(d))} = ?`, options, correctIdx, explain: `Diviser = multiplier par l'inverse : ${a}/${b} × ${d}/${c} = ${ans}.` };
  }
  const d = pick([3, 4, 5, 7, 8, 9]), n1 = randInt(1, d - 1), n2 = randInt(1, d - 1);
  const ans = sFrac(n1 + n2, d);
  const { options, correctIdx } = makeUniqueChoices(ans, [frac(String(n1 + n2), String(d * 2)), frac(String(n1 * n2), String(d)), frac(String(n1 + n2 + 1), String(d))]);
  return { cat: 'Fractions (+)', q: `${frac(String(n1), String(d))} + ${frac(String(n2), String(d))} = ?`, options, correctIdx, explain: `Même dénominateur : (${n1} + ${n2})/${d} = ${ans}.` };
}


/* ==========================================================================
 * CEINTURES DE CALCUL MENTAL 4e + 3 DAN — GÉNÉRATEUR UNIFIÉ TBI / PDF & PORTAIL ÉLÈVES (v198)
 * 100 % des notions v197 conservées + apports du Livret CM 4e + 3 DAN de confirmation.
 * ========================================================================== */
const CALC_BELTS_UNIFIED = [
  {
    id: 'blanche', name: 'Ceinture Blanche', shortName: 'Blanche', emoji: '⬜',
    color: '#475569', bg: '#f8fafc', border: '#94a3b8',
    nbQ: 10, durationSec: 180, passScore: 8, isDan: false,
    desc: 'Tables, divisions, double/moitié/quart, compléments à 100, multiple/diviseur & 10 % / 50 %',
    skills: ['Tables (×)', 'Divisions exactes', 'Double / Moitié / Quart', 'Compléments à 100', 'Multiple / Diviseur', '10 % et 50 %']
  },
  {
    id: 'jaune', name: 'Ceinture Jaune', shortName: 'Jaune', emoji: '🟨',
    color: '#a16207', bg: '#fefce8', border: '#eab308',
    nbQ: 10, durationSec: 180, passScore: 8, isDan: false,
    desc: 'Relatifs (+, −, somme de 3 termes), 20 % / 30 % / 40 %, produits, multiples, diviseurs & critères (2, 3, 5, 9, 10)',
    skills: ['Relatifs (+ / − / a−(−b))', 'Somme de 3 relatifs', '20 %, 30 %, 40 %', 'Trouver un produit', 'Multiples & Diviseurs', 'Critères (2, 3, 5, 9, 10)']
  },
  {
    id: 'orange', name: 'Ceinture Orange', shortName: 'Orange', emoji: '🟧',
    color: '#c2410c', bg: '#fff7ed', border: '#f97316',
    nbQ: 10, durationSec: 180, passScore: 8, isDan: false,
    desc: 'Relatifs (×, ÷, produit de 3 termes, priorités, (−a)²), ×/÷ 10, 100, 1000, nombres premiers & facteurs premiers',
    skills: ['Relatifs (× / ÷ / 3 facteurs)', 'Priorités & (−a)² vs −a²', '× / ÷ 10, 100, 1000', 'Nombres premiers (< 30)', 'Facteurs premiers']
  },
  {
    id: 'verte', name: 'Ceinture Verte', shortName: 'Verte', emoji: '🟩',
    color: '#15803d', bg: '#f0fdf4', border: '#22c55e',
    nbQ: 10, durationSec: 180, passScore: 8, isDan: false,
    desc: 'Fractions (+, −, ×, ÷, égale, simplification, quantité, décimales), ×0,1/0,01/0,001, conversions L/m/g & 25 % / 75 %',
    skills: ['Fractions (+ / − / × / ÷)', 'Fraction égale', 'Simplification & quantité', 'Écriture décimale', '× 0,1 / 0,01 / 0,001', 'Conversions L, m, g', '25 % et 75 %']
  },
  {
    id: 'bleue', name: 'Ceinture Bleue', shortName: 'Bleue', emoji: '🟦',
    color: '#1d4ed8', bg: '#eff6ff', border: '#3b82f6',
    nbQ: 10, durationSec: 180, passScore: 8, isDan: false,
    desc: 'Carrés jusqu’à 20², racines & encadrements, puissances de 10 & préfixes, périmètres & conversions d’aires',
    skills: ['Carrés (jusqu’à 20²) & √', 'Encadrer une racine', 'Puissances de 10 & préfixes', 'Périmètres', 'Conversions d’aires']
  },
  {
    id: 'marron', name: 'Ceinture Marron', shortName: 'Marron', emoji: '🟫',
    color: '#78350f', bg: '#fef3c7', border: '#92400e',
    nbQ: 10, durationSec: 180, passScore: 8, isDan: false,
    desc: 'Calcul littéral, équations (dont ax+b = cx+d), écriture scientifique ↔ décimale, aires & volumes (conversions)',
    skills: ['Réduire & Développer', 'Substitution', 'Équations & Test', 'Écriture scientifique', 'Aires simples', 'Conversions de volumes']
  },
  {
    id: 'noire', name: 'Ceinture Noire', shortName: 'Noire', emoji: '⬛',
    color: '#0f172a', bg: '#e2e8f0', border: '#0f172a',
    nbQ: 10, durationSec: 180, passScore: 8, isDan: false,
    desc: 'Grand Mix 4e : div. euclidienne, PGCD, volumes (pavé, prisme, pyramide), heures décimales, stats, Pythagore, fractions & équations',
    skills: ['Div. euclidienne & PGCD', 'Volumes (pavé/prisme/pyr.)', 'Heures décimales ↔ h min', 'Étendue / Médiane / Moyenne', 'Pythagore & Prop.', 'Mix 4e avancé']
  },
  {
    id: 'dan1', name: '1er DAN', shortName: '1er DAN', emoji: '🥋',
    color: '#991b1b', bg: '#fef2f2', border: '#dc2626',
    nbQ: 15, durationSec: 240, passScore: 12, isDan: true,
    desc: 'Confirmation Niveau 1 (15 Q • 4 min) : mélange Blanche + Jaune + Orange',
    skills: ['Tables & Pourcentages', 'Relatifs (+, −, ×, ÷, priorités)', 'Multiples, diviseurs & facteurs premiers', '× / ÷ 10, 100, 1000']
  },
  {
    id: 'dan2', name: '2e DAN', shortName: '2e DAN', emoji: '🔥',
    color: '#6d28d9', bg: '#f5f3ff', border: '#7c3aed',
    nbQ: 15, durationSec: 240, passScore: 12, isDan: true,
    desc: 'Confirmation Niveau 2 (15 Q • 4 min) : mélange Orange + Verte + Bleue',
    skills: ['Fractions (+, −, ×, ÷)', 'Carrés jusqu’à 20² & Racines', 'Puissances de 10 & ×0,1/0,01', 'Conversions (L/m/g & aires) & Périmètres']
  },
  {
    id: 'dan3', name: '3e DAN', shortName: '3e DAN', emoji: '🏆',
    color: '#b45309', bg: '#fffbeb', border: '#f59e0b',
    nbQ: 20, durationSec: 300, passScore: 16, isDan: true,
    desc: 'Confirmation Ultime 4e (20 Q • 5 min) : Marron + Noire + tout le programme 4e',
    skills: ['Littéral, Équations & Écriture sci.', 'Volumes, Aires & Conversions', 'Div. euclidienne, PGCD & Stats', 'Heures décimales, Pythagore & Mix 4e']
  }
];

function _beltWrapDuelQ(theme, diff) {
  const qObj = genDuelQuestion(theme, diff);
  const ans = qObj.options[qObj.correctIdx];
  const eligible = (typeof window.isFreeAnswerEligible === 'function') ? window.isFreeAnswerEligible(ans) : true;
  return {
    q: qObj.q,
    a: ans,
    explain: qObj.explain || '',
    quickChoices: eligible ? null : qObj.options.slice()
  };
}

function genUnifiedBeltItemByMode(beltId, mode) {
  const fR = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const f2 = (n) => (n < 0 ? `(−${Math.abs(n)})` : String(n));
  const fmtDec = (n) => String(Math.round(n * 100000) / 100000).replace('.', ',');
  const mkFrac = (n, d) => (typeof frac === 'function' ? frac(String(n), String(d)) : `${n}/${d}`);
  const mkSqrt = (v) => (typeof sqrt === 'function' ? sqrt(String(v)) : `√${v}`);
  const gcd2 = (a, b) => (b === 0 ? Math.abs(a) : gcd2(b, a % b));
  const simFrac = (n, d) => {
    const g = gcd2(n, d);
    const rn = n / g, rd = d / g;
    return rd === 1 ? String(rn) : mkFrac(rn, rd);
  };

  /* --- ⬜ BLANCHE --- */
  if (beltId === 'blanche') {
    if (mode === 'mul') {
      const a = pick([6, 7, 8, 9, 12]), b = pick([4, 5, 6, 7, 8, 9]);
      return { q: `<strong>${a} × ${b}</strong> = ?`, a: String(a * b), explain: `${a} × ${b} = ${a * b}.` };
    }
    if (mode === 'div') {
      const b = pick([4, 6, 7, 8, 9]), qv = pick([4, 5, 6, 7, 8, 9]);
      return { q: `<strong>${b * qv} ÷ ${b}</strong> = ?`, a: String(qv), explain: `${b} × ${qv} = ${b * qv}.` };
    }
    if (mode === 'double_half') {
      if (Math.random() < 0.5) {
        const n = pick([14, 17, 23, 28, 35, 46, 55, 65]);
        return { q: `Quel est le <strong>double</strong> de <strong>${n}</strong> ?`, a: String(n * 2), explain: `2 × ${n} = ${n * 2}.` };
      }
      const n = pick([26, 34, 48, 54, 68, 76, 84, 92]);
      return { q: `Quelle est la <strong>moitié</strong> de <strong>${n}</strong> ?`, a: String(n / 2), explain: `${n} ÷ 2 = ${n / 2}.` };
    }
    if (mode === 'quarter') {
      const n = pick([24, 36, 48, 60, 72, 84, 96]);
      return { q: `Quel est le <strong>quart</strong> de <strong>${n}</strong> (÷ 4) ?`, a: String(n / 4), explain: `${n} ÷ 4 = ${n / 4}.` };
    }
    if (mode === 'comp100') {
      const a = pick([27, 34, 38, 46, 53, 67, 72, 84]);
      return { q: `<strong>100 − ${a}</strong> = ?`, a: String(100 - a), explain: `${a} + ${100 - a} = 100.` };
    }
    if (mode === 'vocab_md') {
      const d = pick([3, 4, 5, 6, 7, 8, 9]), k = pick([2, 3, 4, 5, 6]);
      const m = d * k;
      const askMult = Math.random() < 0.5;
      return {
        q: askMult ? `<strong>${m}</strong> est un ……… de <strong>${d}</strong>` : `<strong>${d}</strong> est un ……… de <strong>${m}</strong>`,
        a: askMult ? 'multiple' : 'diviseur',
        explain: `${m} = ${d} × ${k} donc ${m} est un multiple de ${d} et ${d} est un diviseur de ${m}.`,
        quickChoices: ['multiple', 'diviseur']
      };
    }
    // pct10_50
    if (Math.random() < 0.5) {
      const n = pick([14, 25, 33, 45.7, 21.3, 18.1, 29.5, 44.3]);
      return { q: `<strong>10 %</strong> de <strong>${fmtDec(n)}</strong> = ?`, a: fmtDec(n / 10), explain: `Prendre 10 %, c’est diviser par 10 : ${fmtDec(n / 10)}.` };
    }
    const n = pick([10, 16, 24, 34, 38, 46, 50, 9, 25]);
    return { q: `<strong>50 %</strong> de <strong>${n}</strong> = ?`, a: fmtDec(n / 2), explain: `Prendre 50 %, c’est prendre la moitié : ${fmtDec(n / 2)}.` };
  }

  /* --- 🟨 JAUNE --- */
  if (beltId === 'jaune') {
    if (mode === 'add') {
      const a = pick([-11, -8, -6, -4, 5, 7]), b = pick([-9, -7, -5, 4, 6]);
      return { q: `<strong>${fR(a)} + ${f2(b)}</strong> = ?`, a: fR(a + b), explain: `${fR(a)} + ${f2(b)} = ${fR(a + b)}.` };
    }
    if (mode === 'sub') {
      const a = pick([-8, -5, -3, 2, 4]), b = pick([5, 6, 7, 8, 9]);
      return { q: `<strong>${fR(a)} − ${b}</strong> = ?`, a: fR(a - b), explain: `${fR(a)} − ${b} = ${fR(a - b)}.` };
    }
    if (mode === 'subNeg') {
      const a = pick([-7, -4, -2, 3, 5, 8]), b = -pick([3, 4, 5, 6, 7]);
      return { q: `<strong>${fR(a)} − ${f2(b)}</strong> = ?`, a: fR(a - b), explain: `Soustraire ${f2(b)}, c’est ajouter ${Math.abs(b)} : ${fR(a - b)}.` };
    }
    if (mode === 'sum3') {
      const a = pick([-12, -9, -6, 5, 8, 14]), b = pick([-15, -8, -4, 6, 11]), c = pick([-10, -5, 4, 9, 13]);
      const fmtT = (x) => (x >= 0 ? `+ ${x}` : `− ${Math.abs(x)}`);
      return { q: `<strong>${fR(a)} ${fmtT(b)} ${fmtT(c)}</strong> = ?`, a: fR(a + b + c), explain: `Somme algébrique : ${fR(a + b + c)}.` };
    }
    if (mode === 'pct20_40') {
      const p = pick([20, 30, 40]), base = pick([60, 80, 120, 150, 200, 250, 300]);
      const res = (p * base) / 100;
      return { q: `<strong>${p} %</strong> de <strong>${base}</strong> = ?`, a: fmtDec(res), explain: `10 % de ${base} = ${base / 10}, donc ${p} % = ${p / 10} × ${base / 10} = ${fmtDec(res)}.` };
    }
    if (mode === 'find_prod') {
      const pair = pick([[7, 8, 56], [6, 9, 54], [7, 9, 63], [8, 9, 72], [6, 7, 42], [7, 7, 49], [5, 7, 35]]);
      return { q: `Complète : <strong>${pair[2]} = ${pair[0]} × ?</strong>`, a: String(pair[1]), explain: `${pair[0]} × ${pair[1]} = ${pair[2]}.` };
    }
    if (mode === 'div_crit') {
      const it = pick([
        { n: 723, d: 3, ok: true, ex: '7 + 2 + 3 = 12 (dans la table de 3), donc 723 est divisible par 3.' },
        { n: 723, d: 9, ok: false, ex: '7 + 2 + 3 = 12 (pas dans la table de 9), donc 723 n’est pas divisible par 9.' },
        { n: 435, d: 5, ok: true, ex: '435 se termine par 5, donc il est divisible par 5.' },
        { n: 435, d: 3, ok: true, ex: '4 + 3 + 5 = 12 (table de 3), donc 435 est divisible par 3.' },
        { n: 846, d: 9, ok: true, ex: '8 + 4 + 6 = 18 (table de 9), donc 846 est divisible par 9.' },
        { n: 514, d: 2, ok: true, ex: '514 est pair (se termine par 4), donc il est divisible par 2.' },
        { n: 355, d: 10, ok: false, ex: 'Un nombre divisible par 10 doit se terminer par 0.' },
        { n: 642, d: 9, ok: false, ex: '6 + 4 + 2 = 12 (pas dans la table de 9).' },
        { n: 930, d: 10, ok: true, ex: '930 se termine par 0, donc il est divisible par 10.' }
      ]);
      return {
        q: `<strong>${it.n}</strong> est-il divisible par <strong>${it.d}</strong> ?`,
        a: it.ok ? 'Oui' : 'Non',
        explain: it.ex,
        quickChoices: ['Oui', 'Non']
      };
    }
    // mult_div_choice
    if (Math.random() < 0.5) {
      const d = pick([6, 7, 8, 9, 11, 12, 13]), good = d * pick([3, 4, 5]);
      const opts = shuffle([String(good), String(good + 2), String(good - 1), String(good + d - 2)]);
      return { q: `Lequel de ces nombres est un <strong>multiple de ${d}</strong> ?`, a: String(good), explain: `${good} = ${d} × ${good / d}.`, quickChoices: opts };
    }
    const n = pick([36, 48, 60, 72, 90]);
    const divs = [2, 3, 4, 5, 6, 8, 9, 10, 12, 15].filter(x => n % x === 0);
    const nonDivs = [4, 5, 7, 8, 11, 13, 14, 16].filter(x => n % x !== 0);
    const good = pick(divs);
    const opts = shuffle([String(good), ...shuffle(nonDivs).slice(0, 3).map(String)]);
    return { q: `Lequel de ces nombres est un <strong>diviseur de ${n}</strong> ?`, a: String(good), explain: `${n} ÷ ${good} = ${n / good} (reste 0).`, quickChoices: opts };
  }

  /* --- 🟧 ORANGE --- */
  if (beltId === 'orange') {
    if (mode === 'mul') {
      const a = pick([-8, -6, -5, -4, 3, 7]), b = -pick([2, 3, 4, 5, 6]);
      return { q: `<strong>${fR(a)} × ${f2(b)}</strong> = ?`, a: fR(a * b), explain: `Règle des signes : ${fR(a * b)}.` };
    }
    if (mode === 'div') {
      const d = -pick([3, 4, 5, 6, 7]), qv = pick([-7, -5, -3, 4, 6]);
      return { q: `<strong>${fR(d * qv)} ÷ ${f2(d)}</strong> = ?`, a: fR(qv), explain: `${fR(d * qv)} ÷ ${f2(d)} = ${fR(qv)}.` };
    }
    if (mode === 'subNeg') {
      const a = pick([-9, -6, -3, 4, 7]), b = -pick([4, 5, 6, 8]);
      return { q: `<strong>${fR(a)} − ${f2(b)}</strong> = ?`, a: fR(a - b), explain: `Soustraire un négatif = ajouter son opposé : ${fR(a - b)}.` };
    }
    if (mode === 'sqTrap') {
      const a = pick([3, 4, 5, 6, 7, 8]);
      const par = Math.random() < 0.5;
      return {
        q: par ? `<strong>(−${a})²</strong> = ?` : `<strong>−${a}²</strong> = ?`,
        a: fR(par ? a * a : -(a * a)),
        explain: par ? `(−${a}) × (−${a}) = ${a * a}.` : `Le carré ne porte que sur ${a} : −(${a} × ${a}) = −${a * a}.`
      };
    }
    if (mode === 'prio') {
      const a = pick([-5, -3, 2, 4]), b = pick([-3, -2, 3]), c = pick([-4, -2, 3]);
      return { q: `<strong>${fR(a)} + ${f2(b)} × ${f2(c)}</strong> = ?`, a: fR(a + b * c), explain: `Priorité à la multiplication : ${fR(a)} + ${f2(b * c)} = ${fR(a + b * c)}.` };
    }
    if (mode === 'mul3') {
      const a = pick([-5, -4, -3, -2, 3, 4]), b = pick([-5, -3, -2, 2, 5]), c = pick([-4, -2, 2, 3, 5]);
      const res = a * b * c;
      return { q: `<strong>${fR(a)} × ${f2(b)} × ${f2(c)}</strong> = ?`, a: fR(res), explain: `Produit de 3 relatifs : ${fR(res)}.` };
    }
    if (mode === 'mul_div_10') {
      const isMul = Math.random() < 0.5;
      const k = pick([10, 100, 1000]);
      if (isMul) {
        const x = pick([3.58, 42.7, 9.52, 1.73, 0.45, 12.4, 7.05]);
        return { q: `<strong>${fmtDec(x)} × ${k}</strong> = ?`, a: fmtDec(x * k), explain: `On décale la virgule vers la droite : ${fmtDec(x * k)}.` };
      }
      const x = pick([120, 695.2, 31.3, 480, 15.4, 503, 72]);
      return { q: `<strong>${fmtDec(x)} ÷ ${k}</strong> = ?`, a: fmtDec(x / k), explain: `On décale la virgule vers la gauche : ${fmtDec(x / k)}.` };
    }
    if (mode === 'is_prime') {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
      const comps = [9, 12, 15, 18, 21, 25, 27, 28, 33, 39];
      const good = pick(primes);
      const decoys = shuffle(comps).slice(0, 3);
      return {
        q: `Lequel de ces nombres est un <strong>nombre premier</strong> ?`,
        a: String(good),
        explain: `${good} n’est divisible que par 1 et par lui-même (2 diviseurs exactement).`,
        quickChoices: shuffle([String(good), ...decoys.map(String)])
      };
    }
    // prime_decomp
    const it = pick([
      { n: 12, a: '2² × 3', w: ['2 × 6', '2 × 3²', '4 × 3'] },
      { n: 18, a: '2 × 3²', w: ['2² × 3', '3 × 6', '2 × 9'] },
      { n: 24, a: '2³ × 3', w: ['2² × 6', '4 × 6', '2² × 3²'] },
      { n: 30, a: '2 × 3 × 5', w: ['5 × 6', '2 × 15', '2² × 3 × 5'] },
      { n: 36, a: '2² × 3²', w: ['4 × 9', '2³ × 3', '6²'] },
      { n: 45, a: '3² × 5', w: ['9 × 5', '3 × 5²', '3 × 15'] },
      { n: 60, a: '2² × 3 × 5', w: ['4 × 15', '2 × 3 × 10', '2 × 3² × 5'] },
      { n: 72, a: '2³ × 3²', w: ['8 × 9', '2² × 3³', '2⁴ × 3'] }
    ]);
    return {
      q: `Décomposition en <strong>facteurs premiers</strong> de <strong>${it.n}</strong> :`,
      a: it.a,
      explain: `${it.n} = ${it.a} (uniquement des nombres premiers).`,
      quickChoices: shuffle([it.a, ...it.w])
    };
  }

  /* --- 🟩 VERTE --- */
  if (beltId === 'verte') {
    if (mode === 'sameAdd') {
      const d = pick([5, 7, 8, 9]), a = randInt(1, d - 2), b = randInt(1, d - a);
      const ans = simFrac(a + b, d);
      return { q: `${mkFrac(a, d)} + ${mkFrac(b, d)} = ?`, a: ans, explain: `Même dénominateur : (${a} + ${b})/${d} = ${ans}.` };
    }
    if (mode === 'sameSub') {
      const d = pick([5, 7, 8, 9]), n1 = randInt(3, d + 2), n2 = randInt(1, n1 - 1);
      const ans = simFrac(n1 - n2, d);
      return { q: `${mkFrac(n1, d)} − ${mkFrac(n2, d)} = ?`, a: ans, explain: `Même dénominateur : (${n1} − ${n2})/${d} = ${ans}.` };
    }
    if (mode === 'multDen') {
      const cfg = pick([
        { a: 1, b: 2, c: 1, d: 4, op: '+', rn: 3, rd: 4 },
        { a: 1, b: 2, c: 1, d: 6, op: '+', rn: 2, rd: 3 },
        { a: 1, b: 3, c: 1, d: 6, op: '+', rn: 1, rd: 2 },
        { a: 2, b: 3, c: 1, d: 6, op: '+', rn: 5, rd: 6 },
        { a: 3, b: 4, c: 1, d: 8, op: '+', rn: 7, rd: 8 },
        { a: 3, b: 4, c: 1, d: 8, op: '−', rn: 5, rd: 8 },
        { a: 5, b: 6, c: 1, d: 3, op: '−', rn: 1, rd: 2 }
      ]);
      const ans = mkFrac(cfg.rn, cfg.rd);
      return { q: `${mkFrac(cfg.a, cfg.b)} ${cfg.op} ${mkFrac(cfg.c, cfg.d)} = ?`, a: ans, explain: `On met au même dénominateur puis on simplifie : ${cfg.rn}/${cfg.rd}.` };
    }
    if (mode === 'simp') {
      const cfg = pick([[6, 8, 3, 4], [10, 15, 2, 3], [12, 18, 2, 3], [14, 21, 2, 3], [9, 12, 3, 4], [15, 20, 3, 4], [8, 12, 2, 3]]);
      return { q: `Forme irréductible de <strong>${mkFrac(cfg[0], cfg[1])}</strong> ?`, a: mkFrac(cfg[2], cfg[3]), explain: `En simplifiant : ${cfg[2]}/${cfg[3]}.` };
    }
    if (mode === 'ofQty') {
      const d = pick([3, 4, 5, 6]), n = randInt(1, d - 1), k = pick([4, 5, 6, 8]);
      return { q: `Les <strong>${mkFrac(n, d)}</strong> de <strong>${d * k}</strong> = ?`, a: String(n * k), explain: `${d * k} ÷ ${d} = ${k}, puis ${k} × ${n} = ${n * k}.` };
    }
    if (mode === 'mulInt') {
      const a = pick([2, 3, 4]), b = pick([3, 5]), c = pick([2, 3]);
      return { q: `${mkFrac(a, b)} × ${b * c} = ?`, a: String(a * c), explain: `(${b * c} ÷ ${b}) × ${a} = ${a * c}.` };
    }
    if (mode === 'dec') {
      const it = pick([['1', '2', '0,5'], ['1', '4', '0,25'], ['3', '4', '0,75'], ['3', '2', '1,5'], ['2', '5', '0,4'], ['4', '5', '0,8']]);
      return { q: `Écriture décimale de <strong>${mkFrac(it[0], it[1])}</strong> = ?`, a: it[2], explain: `${it[0]} ÷ ${it[1]} = ${it[2]}.` };
    }
    if (mode === 'mulFrac') {
      const a = pick([2, 3, 4]), b = pick([3, 5, 7]), c = pick([2, 3, 5]), d = pick([5, 7, 8]);
      const ans = simFrac(a * c, b * d);
      return { q: `${mkFrac(a, b)} × ${mkFrac(c, d)} = ?`, a: ans, explain: `On multiplie numérateurs et dénominateurs : ${ans}.` };
    }
    if (mode === 'divFrac') {
      const a = pick([2, 3, 4]), b = pick([3, 5, 7]), c = pick([2, 3, 5]), d = pick([3, 4, 5]);
      const ans = simFrac(a * d, b * c);
      return { q: `${mkFrac(a, b)} ÷ ${mkFrac(c, d)} = ?`, a: ans, explain: `Diviser = multiplier par l’inverse : ${a}/${b} × ${d}/${c} = ${ans}.` };
    }
    if (mode === 'eq_frac') {
      const cfg = pick([
        { a: 6, b: 5, k: 7, askNum: true }, { a: 3, b: 4, k: 5, askNum: true },
        { a: 2, b: 3, k: 6, askNum: true }, { a: 5, b: 6, k: 4, askNum: true },
        { a: 4, b: 7, k: 3, askNum: true }, { a: 3, b: 5, k: 8, askNum: false },
        { a: 2, b: 7, k: 4, askNum: false }, { a: 5, b: 8, k: 3, askNum: false }
      ]);
      if (cfg.askNum) {
        return {
          q: `Complète : ${mkFrac(cfg.a, cfg.b)} = ${mkFrac('?', cfg.b * cfg.k)}`,
          a: String(cfg.a * cfg.k),
          explain: `${cfg.b} × ${cfg.k} = ${cfg.b * cfg.k}, donc ${cfg.a} × ${cfg.k} = ${cfg.a * cfg.k}.`
        };
      }
      return {
        q: `Complète : ${mkFrac(cfg.a, cfg.b)} = ${mkFrac(cfg.a * cfg.k, '?')}`,
        a: String(cfg.b * cfg.k),
        explain: `${cfg.a} × ${cfg.k} = ${cfg.a * cfg.k}, donc ${cfg.b} × ${cfg.k} = ${cfg.b * cfg.k}.`
      };
    }
    if (mode === 'mul_01') {
      const k = pick([0.1, 0.01, 0.001]), x = pick([24.7, 97.2, 6.8, 30.1, 527, 45.1, 89.9]);
      return { q: `<strong>${fmtDec(x)} × ${fmtDec(k)}</strong> = ?`, a: fmtDec(x * k), explain: `Multiplier par ${fmtDec(k)} revient à diviser par ${Math.round(1 / k)} : ${fmtDec(x * k)}.` };
    }
    if (mode === 'conv_lmg') {
      const it = pick([
        { q: '2,5 km = ? m', a: '2500 m', ex: '1 km = 1 000 m.' },
        { q: '450 cm = ? m', a: '4,5 m', ex: '1 m = 100 cm.' },
        { q: '3,2 kg = ? g', a: '3200 g', ex: '1 kg = 1 000 g.' },
        { q: '250 cL = ? L', a: '2,5 L', ex: '1 L = 100 cL.' },
        { q: '750 mL = ? L', a: '0,75 L', ex: '1 L = 1 000 mL.' },
        { q: '64 dag = ? g', a: '640 g', ex: '1 dag = 10 g.' },
        { q: '85 mm = ? m', a: '0,085 m', ex: '1 m = 1 000 mm.' }
      ]);
      return { q: `Conversion : <strong>${it.q}</strong>`, a: it.a, explain: it.ex };
    }
    // pct25_75
    const p = pick([25, 75]), k = pick([4, 6, 8, 10, 12, 16, 18, 20]), base = k * 4;
    const res = (p === 25) ? k : k * 3;
    return { q: `<strong>${p} %</strong> de <strong>${base}</strong> = ?`, a: String(res), explain: `${p} % = ${p === 25 ? 'le quart' : 'les trois quarts'} de ${base} = ${res}.` };
  }

  /* --- 🟦 BLEUE --- */
  if (beltId === 'bleue') {
    if (mode === 'sq') {
      const n = pick([6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
      return { q: `<strong>${n}²</strong> = ?`, a: String(n * n), explain: `${n} × ${n} = ${n * n}.` };
    }
    if (mode === 'sqrt') {
      const n = pick([4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
      return { q: `<strong>${mkSqrt(n * n)}</strong> = ?`, a: String(n), explain: `${n}² = ${n * n}.` };
    }
    if (mode === 'enc_sqrt') {
      const k = pick([4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
      const val = k * k + randInt(2, 2 * k - 1);
      const ans = `${k} et ${k + 1}`;
      return {
        q: `Entre quels entiers consécutifs est <strong>${mkSqrt(val)}</strong> ?`,
        a: ans,
        explain: `${k}² = ${k * k} < ${val} < ${(k + 1) * (k + 1)} = ${k + 1}², donc entre ${k} et ${k + 1}.`,
        quickChoices: shuffle([ans, `${k - 1} et ${k}`, `${k + 1} et ${k + 2}`, `${k - 2} et ${k - 1}`])
      };
    }
    if (mode === 'p10_mul') {
      const a = pick([-3, -2, 2, 3, 4]), b = pick([-2, 2, 3, 5]);
      const s = a + b;
      return { q: `<strong>10<sup>${fR(a)}</sup> × 10<sup>${fR(b)}</sup></strong> = ?`, a: `10<sup>${fR(s)}</sup>`, explain: `On additionne les exposants : 10^(${a} + ${b}) = 10^${s}.` };
    }
    if (mode === 'p10_div') {
      const a = pick([5, 6, 7, 8]), b = pick([2, 3, 4]);
      const s = a - b;
      return { q: `<strong>${mkFrac(`10<sup>${a}</sup>`, `10<sup>${b}</sup>`)}</strong> = ?`, a: `10<sup>${s}</sup>`, explain: `On soustrait les exposants : 10^(${a} − ${b}) = 10^${s}.` };
    }
    if (mode === 'p_dec') {
      const it = pick([['10³', '1000'], ['10⁴', '10000'], ['10⁻¹', '0,1'], ['10⁻²', '0,01'], ['10⁰', '1'], ['2³', '8'], ['2⁴', '16'], ['3³', '27']]);
      return { q: `Valeur décimale de <strong>${it[0]}</strong> = ?`, a: it[1], explain: `${it[0]} = ${it[1]}.` };
    }
    if (mode === 'prefix') {
      const it = pick([
        { name: 'kilo (k)', exp: '3' }, { name: 'méga (M)', exp: '6' }, { name: 'giga (G)', exp: '9' },
        { name: 'milli (m)', exp: '−3' }, { name: 'micro (µ)', exp: '−6' }, { name: 'nano (n)', exp: '−9' }
      ]);
      return { q: `Puissance de 10 du préfixe <strong>${it.name}</strong> ?`, a: `10<sup>${it.exp}</sup>`, explain: `${it.name} = 10^${it.exp}.` };
    }
    if (mode === 'perim') {
      const kind = pick(['rect', 'sq', 'eq', 'iso']);
      if (kind === 'rect') {
        const L = pick([8, 12, 15, 25]), l = pick([4, 6, 7, 10]);
        return { q: `Périmètre d’un <strong>rectangle</strong> (${L} cm × ${l} cm) ?`, a: `${2 * (L + l)} cm`, explain: `2 × (${L} + ${l}) = ${2 * (L + l)} cm.` };
      }
      if (kind === 'sq') {
        const c = pick([6.5, 9, 12, 15, 25]);
        return { q: `Périmètre d’un <strong>carré</strong> de côté ${fmtDec(c)} cm ?`, a: `${fmtDec(4 * c)} cm`, explain: `4 × ${fmtDec(c)} = ${fmtDec(4 * c)} cm.` };
      }
      if (kind === 'eq') {
        const c = pick([7, 8.5, 12, 15]);
        return { q: `Périmètre d’un <strong>triangle équilatéral</strong> de côté ${fmtDec(c)} cm ?`, a: `${fmtDec(3 * c)} cm`, explain: `3 × ${fmtDec(c)} = ${fmtDec(3 * c)} cm.` };
      }
      const a = pick([5, 6, 8]), b = pick([7, 9, 11]);
      return { q: `Périmètre d’un <strong>triangle isocèle</strong> (base ${a} cm, côtés ${b} cm) ?`, a: `${a + 2 * b} cm`, explain: `${a} + ${b} + ${b} = ${a + 2 * b} cm.` };
    }
    // conv_aire
    const it = pick([
      { q: '3,5 m² = ? dm²', a: '350 dm²', ex: '1 m² = 100 dm² (2 rangs par unité d’aire).' },
      { q: '450 dm² = ? m²', a: '4,5 m²', ex: 'On divise par 100 : 4,5 m².' },
      { q: '2,4 dm² = ? cm²', a: '240 cm²', ex: '1 dm² = 100 cm².' },
      { q: '10 000 cm² = ? m²', a: '1 m²', ex: '1 m² = 10 000 cm².' },
      { q: '5 dam² = ? m²', a: '500 m²', ex: '1 dam² = 100 m².' },
      { q: '2 hm² = ? m²', a: '20000 m²', ex: '1 hm² = 10 000 m².' }
    ]);
    return { q: `Conversion d’aire : <strong>${it.q}</strong>`, a: it.a, explain: it.ex };
  }

  /* --- 🟫 MARRON --- */
  if (beltId === 'marron') {
    if (mode === 'red_add') {
      const a = pick([2, 3, 4, 5, 6]), b = pick([2, 3, 4, 5, 7]);
      return { q: `Réduis : <strong>${a}x + ${b}x</strong>`, a: `${a + b}x`, explain: `(${a} + ${b})x = ${a + b}x.` };
    }
    if (mode === 'red_mul') {
      const a = pick([2, 3, 4, 5]), b = pick([2, 3, 4]);
      return { q: `Réduis : <strong>${a}x × ${b}x</strong>`, a: `${a * b}x²`, explain: `${a}×${b} = ${a * b} et x×x = x².` };
    }
    if (mode === 'dev') {
      const k = pick([2, 3, 4, 5]), b = pick([2, 3, 4, 5, 6]);
      return { q: `Développe : <strong>${k}(x + ${b})</strong>`, a: `${k}x + ${k * b}`, explain: `${k}×x + ${k}×${b} = ${k}x + ${k * b}.` };
    }
    if (mode === 'subst') {
      if (Math.random() < 0.5) {
        const a = pick([2, 3, 4]), b = randInt(1, 6), x = randInt(2, 5);
        return { q: `Calcule <strong>${a}x + ${b}</strong> pour <strong>x = ${x}</strong>`, a: String(a * x + b), explain: `${a}×${x} + ${b} = ${a * x + b}.` };
      }
      const c = randInt(1, 5), x = pick([2, 3, 4]);
      return { q: `Calcule <strong>x² + x + ${c}</strong> pour <strong>x = ${x}</strong>`, a: String(x * x + x + c), explain: `${x}² + ${x} + ${c} = ${x * x + x + c}.` };
    }
    if (mode === 'eq1') {
      if (Math.random() < 0.5) {
        const a = pick([3, 4, 5, 6, 7]), x = randInt(2, 9);
        return { q: `Résous : <strong>${a}x = ${a * x}</strong>`, a: `x = ${x}`, explain: `x = ${a * x} ÷ ${a} = ${x}.` };
      }
      const b = randInt(3, 9), x = randInt(2, 11);
      return { q: `Résous : <strong>x + ${b} = ${x + b}</strong>`, a: `x = ${x}`, explain: `x = ${x + b} − ${b} = ${x}.` };
    }
    if (mode === 'eq2') {
      const a = pick([2, 3, 4]), x = randInt(2, 7), b = randInt(2, 8);
      return { q: `Résous : <strong>${a}x + ${b} = ${a * x + b}</strong>`, a: `x = ${x}`, explain: `${a}x = ${a * x} donc x = ${x}.` };
    }
    if (mode === 'eq3') {
      const c = pick([2, 3]), dA = pick([2, 3]), x = randInt(2, 6), b = randInt(1, 5);
      return { q: `Résous : <strong>${c + dA}x + ${b} = ${c}x + ${dA * x + b}</strong>`, a: `x = ${x}`, explain: `${dA}x = ${dA * x} donc x = ${x}.` };
    }
    if (mode === 'test') {
      const a = pick([2, 3, 4]), b = randInt(1, 6), x = randInt(2, 5);
      const isYes = Math.random() < 0.5;
      const rhs = isYes ? a * x + b : a * x + b + pick([2, 3, -2]);
      return {
        q: `<strong>${x}</strong> est-il solution de <strong>${a}x + ${b} = ${rhs}</strong> ?`,
        a: isYes ? 'Oui' : 'Non',
        explain: `${a}×${x} + ${b} = ${a * x + b} ${isYes ? '=' : '≠'} ${rhs}.`,
        quickChoices: ['Oui', 'Non']
      };
    }
    if (mode === 'sci_dec') {
      if (Math.random() < 0.5) {
        const it = pick([
          { q: '3,4 × 10⁴', a: '34000' }, { q: '2,5 × 10⁻²', a: '0,025' },
          { q: '9,8 × 10²', a: '980' }, { q: '6,7 × 10⁻³', a: '0,0067' },
          { q: '5,1 × 10³', a: '5100' }, { q: '4,9 × 10⁻¹', a: '0,49' }
        ]);
        return { q: `Écriture décimale de <strong>${it.q}</strong> = ?`, a: it.a, explain: `${it.q} = ${it.a}.` };
      }
      const it = pick([
        { q: '45 000', a: '4,5 × 10⁴', w: ['45 × 10³', '4,5 × 10³', '4,5 × 10⁵'] },
        { q: '0,0032', a: '3,2 × 10⁻³', w: ['3,2 × 10⁻²', '32 × 10⁻⁴', '3,2 × 10³'] },
        { q: '720 000', a: '7,2 × 10⁵', w: ['7,2 × 10⁴', '72 × 10⁴', '7,2 × 10⁶'] },
        { q: '0,085', a: '8,5 × 10⁻²', w: ['8,5 × 10⁻¹', '85 × 10⁻³', '8,5 × 10⁻³'] }
      ]);
      return { q: `Écriture scientifique de <strong>${it.q}</strong> ?`, a: it.a, explain: `${it.q} = ${it.a}.`, quickChoices: shuffle([it.a, ...it.w]) };
    }
    if (mode === 'aire_simple') {
      const kind = pick(['sq', 'rect', 'tri']);
      if (kind === 'sq') {
        const c = pick([6, 8, 9, 11, 12]);
        return { q: `Aire d’un <strong>carré</strong> de côté ${c} cm ?`, a: `${c * c} cm²`, explain: `${c} × ${c} = ${c * c} cm².` };
      }
      if (kind === 'rect') {
        const L = pick([7, 8, 9, 11, 12]), l = pick([3, 4, 5, 6]);
        return { q: `Aire d’un <strong>rectangle</strong> (${L} cm × ${l} cm) ?`, a: `${L * l} cm²`, explain: `${L} × ${l} = ${L * l} cm².` };
      }
      const b = pick([6, 8, 10, 12]), h = pick([4, 5, 6, 7]);
      return { q: `Aire d’un <strong>triangle</strong> (base ${b} cm, hauteur ${h} cm) ?`, a: `${(b * h) / 2} cm²`, explain: `(${b} × ${h}) ÷ 2 = ${(b * h) / 2} cm².` };
    }
    // conv_vol
    const it = pick([
      { q: '2,5 m³ = ? L', a: '2500 L', ex: '1 m³ = 1 000 dm³ = 1 000 L.' },
      { q: '400 L = ? m³', a: '0,4 m³', ex: '1 000 L = 1 m³.' },
      { q: '3,5 dm³ = ? L', a: '3,5 L', ex: '1 dm³ = 1 L.' },
      { q: '500 cm³ = ? dm³', a: '0,5 dm³', ex: '1 dm³ = 1 000 cm³.' },
      { q: '1,2 L = ? cm³', a: '1200 cm³', ex: '1 L = 1 000 cm³.' },
      { q: '90 dm³ = ? m³', a: '0,09 m³', ex: 'On divise par 1 000 : 0,09 m³.' }
    ]);
    return { q: `Conversion de volume : <strong>${it.q}</strong>`, a: it.a, explain: it.ex };
  }

  /* --- ⬛ NOIRE (Grand Mix Défi 4e — 100 % programme + Livret Noire 1 & 2) --- */
  if (beltId === 'noire') {
    if (mode === 'div_eucl') {
      const d = pick([4, 5, 6, 7, 8, 9]), qv = randInt(2, 7), rem = randInt(1, d - 1), a = d * qv + rem;
      const ans = `Q = ${qv} ; R = ${rem}`;
      return {
        q: `Division euclidienne de <strong>${a} par ${d}</strong> (quotient Q et reste R) :`,
        a: ans,
        explain: `${a} = ${d} × ${qv} + ${rem} (avec ${rem} < ${d}).`,
        quickChoices: shuffle([ans, `Q = ${qv} ; R = ${(rem + 1) % d}`, `Q = ${qv + 1} ; R = ${rem}`, `Q = ${Math.max(1, qv - 1)} ; R = ${rem + d}`])
      };
    }
    if (mode === 'pgcd') {
      const it = pick([
        [18, 24, 6], [20, 30, 10], [24, 36, 12], [15, 25, 5], [32, 40, 8],
        [45, 60, 15], [12, 16, 4], [28, 42, 14], [18, 30, 6], [24, 40, 8]
      ]);
      return { q: `<strong>PGCD</strong> de <strong>${it[0]}</strong> et <strong>${it[1]}</strong> = ?`, a: String(it[2]), explain: `Le plus grand diviseur commun de ${it[0]} et ${it[1]} est ${it[2]}.` };
    }
    if (mode === 'vol_solid') {
      const kind = pick(['pave', 'prisme', 'pyr']);
      if (kind === 'pave') {
        const L = pick([4, 5, 6]), l = pick([2, 3, 4]), h = pick([2, 3, 5]);
        return { q: `Volume d’un <strong>pavé droit</strong> (${L} cm × ${l} cm × ${h} cm) ?`, a: `${L * l * h} cm³`, explain: `${L} × ${l} × ${h} = ${L * l * h} cm³.` };
      }
      if (kind === 'prisme') {
        const B = pick([6, 8, 12, 15]), h = pick([4, 5, 7, 10]);
        return { q: `Volume d’un <strong>prisme droit</strong> (base ${B} cm², hauteur ${h} cm) ?`, a: `${B * h} cm³`, explain: `V = B × h = ${B} × ${h} = ${B * h} cm³.` };
      }
      const B = pick([6, 9, 12, 15, 18, 21]), h = pick([4, 5, 6, 7, 8]);
      return { q: `Volume d’une <strong>pyramide</strong> (base ${B} cm², hauteur ${h} cm) ?`, a: `${(B * h) / 3} cm³`, explain: `V = (B × h) ÷ 3 = (${B} × ${h}) ÷ 3 = ${(B * h) / 3} cm³.` };
    }
    if (mode === 'heures_dec') {
      if (Math.random() < 0.5) {
        const it = pick([
          { q: '2 h 30 min = ? h', a: '2,5 h', ex: '30 min = 0,5 h.' },
          { q: '1 h 15 min = ? h', a: '1,25 h', ex: '15 min = 0,25 h.' },
          { q: '3 h 45 min = ? h', a: '3,75 h', ex: '45 min = 0,75 h.' },
          { q: '4 h 12 min = ? h', a: '4,2 h', ex: '12 ÷ 60 = 0,2 h.' },
          { q: '2 h 36 min = ? h', a: '2,6 h', ex: '36 ÷ 60 = 0,6 h.' }
        ]);
        return { q: `Convertis en heures décimales : <strong>${it.q}</strong>`, a: it.a, explain: it.ex };
      }
      const it = pick([
        { q: '1,5 h', a: '1 h 30 min', w: ['1 h 50 min', '1 h 05 min', '1 h 15 min'] },
        { q: '2,25 h', a: '2 h 15 min', w: ['2 h 25 min', '2 h 20 min', '2 h 45 min'] },
        { q: '3,5 h', a: '3 h 30 min', w: ['3 h 50 min', '3 h 05 min', '3 h 15 min'] },
        { q: '1,4 h', a: '1 h 24 min', w: ['1 h 40 min', '1 h 14 min', '1 h 36 min'] },
        { q: '2,75 h', a: '2 h 45 min', w: ['2 h 75 min', '2 h 35 min', '2 h 15 min'] }
      ]);
      return { q: `Convertis <strong>${it.q}</strong> en heures et minutes :`, a: it.a, explain: `On multiplie la partie décimale par 60 : ${it.a}.`, quickChoices: shuffle([it.a, ...it.w]) };
    }
    if (mode === 'stats') return _beltWrapDuelQ('stats', 2);
    if (mode === 'rel_adv') return _beltWrapDuelQ('relatifs', 3);
    if (mode === 'frac_adv') return _beltWrapDuelQ('fractions', 3);
    if (mode === 'pow_adv') return _beltWrapDuelQ('puissances', 3);
    if (mode === 'lit_adv') return _beltWrapDuelQ('litteral', 3);
    if (mode === 'eq_adv') return _beltWrapDuelQ('equations', 3);
    if (mode === 'prop_adv') return _beltWrapDuelQ('prop', 3);
    if (mode === 'pyth_adv') return _beltWrapDuelQ('pythagore', 3);
    return _beltWrapDuelQ('vitesses', 3);
  }

  return genUnifiedBeltItemByMode('blanche', 'mul');
}

function genUnifiedBelt10Questions(beltId) {
  const modePools = {
    blanche: ['mul', 'div', 'double_half', 'quarter', 'comp100', 'vocab_md', 'pct10_50', 'mul', 'vocab_md', 'pct10_50'],
    jaune:   ['add', 'sub', 'subNeg', 'sum3', 'pct20_40', 'find_prod', 'mult_div_choice', 'div_crit', 'subNeg', 'sum3'],
    orange:  ['mul', 'div', 'subNeg', 'sqTrap', 'prio', 'mul3', 'mul_div_10', 'is_prime', 'prime_decomp', 'sqTrap'],
    verte:   ['sameAdd', 'sameSub', 'multDen', 'simp', 'ofQty', 'mulInt', 'dec', 'mulFrac', 'divFrac', pick(['mul_01', 'conv_lmg', 'pct25_75'])],
    bleue:   ['sq', 'sqrt', 'enc_sqrt', 'p10_mul', 'p10_div', 'p_dec', 'prefix', 'perim', 'conv_aire', pick(['sq', 'enc_sqrt', 'conv_aire'])],
    marron:  ['red_add', 'red_mul', 'dev', 'subst', 'eq1', 'eq2', 'eq3', 'test', 'sci_dec', pick(['aire_simple', 'conv_vol'])],
    noire:   ['div_eucl', 'pgcd', 'vol_solid', 'heures_dec', 'stats', 'rel_adv', 'frac_adv', 'lit_adv', 'pyth_adv', pick(['pow_adv', 'eq_adv', 'prop_adv', 'vit_adv'])]
  };

  // 3 DAN de confirmation (mélanges progressifs issus des ceintures précédentes)
  if (beltId === 'dan1') {
    const plan = [
      ['blanche', 'mul'], ['blanche', 'vocab_md'], ['blanche', 'pct10_50'], ['blanche', 'comp100'], ['blanche', 'div'],
      ['jaune', 'subNeg'], ['jaune', 'sum3'], ['jaune', 'pct20_40'], ['jaune', 'div_crit'], ['jaune', 'mult_div_choice'],
      ['orange', 'mul'], ['orange', 'div'], ['orange', 'sqTrap'], ['orange', 'is_prime'], ['orange', 'prime_decomp']
    ];
    return shuffle(plan).map(([b, m]) => genUnifiedBeltItemByMode(b, m));
  }
  if (beltId === 'dan2') {
    const plan = [
      ['orange', 'prio'], ['orange', 'mul3'], ['orange', 'mul_div_10'], ['orange', 'prime_decomp'],
      ['verte', 'multDen'], ['verte', 'eq_frac'], ['verte', 'simp'], ['verte', 'mulFrac'], ['verte', 'divFrac'], ['verte', 'conv_lmg'], ['verte', 'pct25_75'],
      ['bleue', 'sq'], ['bleue', 'enc_sqrt'], ['bleue', 'perim'], ['bleue', 'conv_aire']
    ];
    return shuffle(plan).map(([b, m]) => genUnifiedBeltItemByMode(b, m));
  }
  if (beltId === 'dan3') {
    const plan = [
      ['blanche', 'pct10_50'], ['jaune', 'sum3'], ['orange', 'sqTrap'], ['orange', 'mul3'],
      ['verte', 'mulFrac'], ['verte', 'divFrac'], ['verte', 'pct25_75'],
      ['bleue', 'sq'], ['bleue', 'enc_sqrt'], ['bleue', 'conv_aire'],
      ['marron', 'dev'], ['marron', 'eq3'], ['marron', 'sci_dec'], ['marron', 'aire_simple'], ['marron', 'conv_vol'],
      ['noire', 'div_eucl'], ['noire', 'pgcd'], ['noire', 'vol_solid'], ['noire', 'heures_dec'], ['noire', 'stats']
    ];
    return shuffle(plan).map(([b, m]) => genUnifiedBeltItemByMode(b, m));
  }

  // Pour la Verte, garantir aussi les 3 ajouts du livret régulièrement en tournant les modes
  if (beltId === 'verte') {
    const pool = ['sameAdd', 'multDen', 'eq_frac', 'simp', 'ofQty', 'mulFrac', 'divFrac', 'mul_01', 'conv_lmg', pick(['dec', 'pct25_75', 'sameSub'])];
    return shuffle(pool).map(m => genUnifiedBeltItemByMode('verte', m));
  }

  const base = (modePools[beltId] || modePools.blanche).slice();
  return shuffle(base).map(m => genUnifiedBeltItemByMode(beltId, m));
}

window.CALC_BELTS_UNIFIED = CALC_BELTS_UNIFIED;
window.genUnifiedBelt10Questions = genUnifiedBelt10Questions;


/* ==========================================================================
 * FICHES « 💡 ASTUCES & MÉMO » COMPLÈTES DES CEINTURES & 3 DAN (TBI + PORTAIL ÉLÈVES — v199)
 * Intégralité des 28 astuces illustrées + méthodes 4e (fractions empilées, tableau carrés, tableaux).
 * ========================================================================== */
function _tipFrac(n, d) {
  return `<span class="frac" style="font-size:0.95em;"><span class="num">${n}</span><span class="den">${d}</span></span>`;
}

function getCalcBeltsTipsMap() {
  const F = _tipFrac;
  const S = (v) => (typeof sqrt === 'function' ? sqrt(String(v)) : `√${v}`);
  const sqTable = `
    <table style="width:100%; border-collapse:collapse; margin:6px 0; font-size:0.78rem; text-align:center;">
      <tr style="background:rgba(59,130,246,0.12); font-weight:900;">
        <td style="border:1px solid #94a3b8; padding:3px;">a</td>
        ${[1,2,3,4,5,6,7,8,9,10,11,12].map(n => `<td style="border:1px solid #94a3b8; padding:3px;">${n}</td>`).join('')}
      </tr>
      <tr style="font-weight:700;">
        <td style="border:1px solid #94a3b8; padding:3px; font-weight:900;">a²</td>
        ${[1,2,3,4,5,6,7,8,9,10,11,12].map(n => `<td style="border:1px solid #94a3b8; padding:3px;">${n*n}</td>`).join('')}
      </tr>
    </table>
    <div style="font-size:0.8rem; margin-top:4px;">À connaître aussi jusqu’à 20² : <strong>13² = 169 • 14² = 196 • 15² = 225 • 16² = 256 • 17² = 289 • 18² = 324 • 19² = 361 • 20² = 400</strong>.</div>`;

  const propTable = `
    <table style="border-collapse:collapse; margin:6px 0; font-size:0.8rem; text-align:center;">
      <tr>
        <td style="border:1px solid #94a3b8; padding:3px 10px; font-weight:800;">3</td>
        <td style="border:1px solid #94a3b8; padding:3px 10px; font-weight:800;">5</td>
        <td style="border:1px solid #94a3b8; padding:3px 10px; font-weight:800;">4</td>
      </tr>
      <tr>
        <td style="border:1px solid #94a3b8; padding:3px 10px;">18</td>
        <td style="border:1px solid #94a3b8; padding:3px 10px; font-weight:900; color:#dc2626;">?</td>
        <td style="border:1px solid #94a3b8; padding:3px 10px;">24</td>
      </tr>
    </table>`;

  return {
    blanche: [
      {
        t: '✖️ Tables de multiplication de 2 à 10 (+ divisions exactes)',
        r: 'Mémorise les résultats des tables pour gagner en vitesse. La division exacte est l’opération inverse de la multiplication : <strong>56 ÷ 7 = 8</strong> car <strong>7 × 8 = 56</strong>.'
      },
      {
        t: '🏷️ Trouver le multiple (vocabulaire multiple / diviseur)',
        r: 'Le <strong>multiple</strong> d’un nombre donné est un nombre qui se trouve dans sa table de multiplication.<br><em>Ex :</em> <strong>16 est un multiple de 8</strong> car 16 est dans la table de 8.<br><strong>Remarque :</strong> Le multiple est toujours <strong>plus grand ou égal</strong> au nombre donné (à l’inverse du diviseur, qui est plus petit ou égal).'
      },
      {
        t: '½ Double, moitié, quart & complément à 100',
        r: '<strong>Double</strong> = × 2 • <strong>Moitié</strong> = ÷ 2 • <strong>Quart</strong> = ÷ 4 (la moitié de la moitié).<br><em>Complément à 100 :</em> pour 100 − 38, va à la dizaine supérieure (38 → 40 : +2), puis à 100 (+60) → <strong>62</strong>.'
      },
      {
        t: '💯 Calculer 10 % ou 50 % d’un nombre',
        r: `<strong>10 %</strong>, c’est un dixième : 10 % = ${F('1', '10')} → <strong>diviser par 10</strong> (décaler la virgule d’1 rang à gauche). <em>Ex :</em> 10 % de 45,7 = <strong>4,57</strong>.<br><strong>50 %</strong>, c’est un demi : 50 % = ${F('1', '2')} → <strong>diviser par 2</strong> (prendre la moitié). <em>Ex :</em> 50 % de 38 = <strong>19</strong>.`
      }
    ],

    jaune: [
      {
        t: '🎯 Trouver le produit donnant un entier',
        r: 'Il faut écrire le nombre donné sous la forme d’un produit de deux entiers compris entre 1 et 10.<br><em>Ex :</em> <strong>18 = 2 × 9 = 3 × 6</strong> &nbsp;•&nbsp; <strong>80 = 8 × 10</strong> &nbsp;•&nbsp; <strong>72 = 8 × 9</strong>.'
      },
      {
        t: '🔍 Trouver le diviseur',
        r: 'Le <strong>diviseur</strong> d’un nombre donné est le nombre entier qui a le nombre donné dans sa table de multiplication.<br><em>Ex :</em> <strong>4 est un diviseur de 12</strong> car 12 est dans la table de 4.<br><strong>Remarque :</strong> Le diviseur est toujours <strong>plus petit ou égal</strong> au nombre donné.'
      },
      {
        t: '🔎 Critères de divisibilité parmi 2 ; 3 ; 5 ; 9 et 10',
        r: 'Être divisible par un nombre signifie être dans sa table :<br>• Par <strong>2</strong> : nombre pair (se termine par 0, 2, 4, 6 ou 8).<br>• Par <strong>3</strong> (ou <strong>9</strong>) : la somme de ses chiffres est divisible par 3 (ou par 9). <em>Ex :</em> <strong>723</strong> → 7 + 2 + 3 = 12 → divisible par 3, mais pas par 9.<br>• Par <strong>5</strong> : se termine par 0 ou 5 &nbsp;•&nbsp; Par <strong>10</strong> : se termine par 0.'
      },
      {
        t: '± Calculer la somme de deux entiers relatifs',
        r: 'Il y a <strong>deux cas</strong> :<br>• <strong>Même signe :</strong> on additionne les distances à 0 et on garde le signe commun : <strong>(+3) + (+5) = +8</strong> ; <strong>(−4) + (−2) = −6</strong>.<br>• <strong>Signes contraires :</strong> on soustrait les distances à 0 et on garde le signe du plus grand : <strong>(+3) + (−5) = −2</strong> ; <strong>(+4) + (−2) = +2</strong>.'
      },
      {
        t: '🔄 Somme algébrique sans parenthèses & soustraire un négatif',
        r: 'Une somme algébrique est une addition entre relatifs écrits sans parenthèses :<br><strong>6 + 2 = 8</strong> ; <strong>6 − 2 = 4</strong> ; <strong>2 − 6 = 2 + (−6) = −4</strong> ; <strong>−2 − 6 = −2 + (−6) = −8</strong> ; <strong>−2 + 6 = 4</strong>.<br><strong>Soustraire un négatif</strong> revient à ajouter son opposé : <strong>5 − (−3) = 5 + 3 = 8</strong>.<br><em>Somme de 3 termes :</em> regroupe les positifs entre eux et les négatifs entre eux.'
      },
      {
        t: '💯 Calculer 20 %, 30 % ou 40 % d’un nombre',
        r: '<strong>20 %</strong> = double de 10 % (× 2 puis ÷ 10) • <strong>30 %</strong> = triple de 10 % (× 3 puis ÷ 10) • <strong>40 %</strong> = quadruple de 10 % (× 4 puis ÷ 10).<br><em>Ex :</em> 30 % de 120 → 10 % = 12 → 3 × 12 = <strong>36</strong>.'
      }
    ],

    orange: [
      {
        t: '✖️➗ Produit & quotient de deux (ou trois) entiers relatifs',
        r: 'On détermine d’abord le <strong>signe</strong>, puis on calcule sans les signes :<br>• Produit/quotient d’un positif et d’un négatif → <strong>négatif (−)</strong>.<br>• Produit/quotient de deux négatifs (ou deux positifs) → <strong>positif (+)</strong>.<br>• <em>Produit de 3 facteurs :</em> compte le nombre de signes « − » (pair → +, impair → −).'
      },
      {
        t: '⚠️ Piège (−a)² vs −a² & Priorités opératoires',
        r: '<strong>(−5)² = (−5) × (−5) = +25</strong>, mais <strong>−5² = −(5 × 5) = −25</strong> (le carré ne porte que sur 5) !<br><strong>Priorités :</strong> toujours effectuer la multiplication avant l’addition ou la soustraction.'
      },
      {
        t: '🔟 Multiplier par 10 ; 100 ; 1000',
        r: 'Chaque chiffre <strong>gagne</strong> 1, 2 ou 3 rangs dans l’écriture décimale (la virgule avance vers la droite).<br><em>Ex :</em> <strong>42,6 × 100 = 4 260</strong> (le chiffre 2 des unités devient celui des centaines).'
      },
      {
        t: '🔟 Diviser par 10 ; 100 ; 1000',
        r: 'Chaque chiffre <strong>perd</strong> 1, 2 ou 3 rangs dans l’écriture décimale (la virgule recule vers la gauche).<br><em>Ex :</em> <strong>7 413 ÷ 100 = 74,13</strong> (le chiffre 3 des unités devient celui des centièmes).'
      },
      {
        t: '🔢 Reconnaître un nombre premier',
        r: 'Un <strong>nombre premier</strong> est un entier qui n’est divisible que par 1 et par lui-même (il a <strong>exactement deux diviseurs</strong> ; attention, 1 n’est pas premier).<br>Les nombres premiers inférieurs à 30 : <strong>2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29</strong>.'
      },
      {
        t: '🧩 Décomposer un entier en produit de facteurs premiers',
        r: 'C’est l’écrire comme résultat d’une multiplication contenant <strong>uniquement des nombres premiers</strong> (2 ; 3 ; 5 ; 7 ; 11 ; 13…).<br><em>Ex :</em> <strong>18 = 2 × 9 = 2 × 3 × 3 = 2 × 3²</strong>.'
      }
    ],

    verte: [
      {
        t: '⚖️ Trouver la fraction égale',
        r: `On cherche par quel nombre on a multiplié le numérateur (ou le dénominateur) de l’une pour obtenir l’autre, puis on multiplie l’autre terme par ce <strong>même nombre</strong>.<br><em>Ex :</em> ${F('6', '5')} = ${F('?', '35')} → 5 × 7 = 35, donc 6 × 7 = <strong>42</strong>.`
      },
      {
        t: '✂️ Simplifier une fraction (forme irréductible)',
        r: `On cherche le <strong>plus grand diviseur commun</strong> au numérateur et au dénominateur pour obtenir une fraction irréductible (qu’on ne peut plus simplifier).<br><em>Ex :</em> ${F('16', '10')} = ${F('2 × 8', '2 × 5')} = ${F('8', '5')} &nbsp;•&nbsp; ${F('9', '27')} = ${F('1 × 9', '3 × 9')} = ${F('1', '3')}.`
      },
      {
        t: '➕ Ajouter / soustraire des fractions (même dénominateur)',
        r: 'On additionne (ou soustrait) uniquement les <strong>numérateurs</strong> (en haut) et on garde le <strong>même dénominateur</strong> (en bas).'
      },
      {
        t: '➕ Ajouter / soustraire des fractions (dénominateurs multiples)',
        r: `On repère la fraction au plus petit dénominateur et on l’écrit avec le plus grand dénominateur avant d’ajouter.<br><em>Ex :</em> ${F('1', '4')} + ${F('5', '12')} = ${F('3', '12')} + ${F('5', '12')} = ${F('8', '12')} = ${F('2', '3')}.`
      },
      {
        t: '✖️➗ Multiplier et diviser deux fractions',
        r: `<strong>Multiplication :</strong> on multiplie les numérateurs entre eux et les dénominateurs entre eux.<br><strong>Division :</strong> diviser par une fraction, c’est <strong>multiplier par son inverse</strong>.`
      },
      {
        t: '🍰 Fraction d’une quantité & écritures décimales usuelles',
        r: `Pour calculer les ${F('5', '8')} de 56, on divise 56 par 8 (pour trouver ${F('1', '8')}), puis on multiplie par 5 :<br>${F('5', '8')} × 56 = (56 ÷ 8) × 5 = 7 × 5 = <strong>35</strong>.<br><em>Usuelles :</em> ${F('1', '2')} = 0,5 • ${F('1', '4')} = 0,25 • ${F('3', '4')} = 0,75 • ${F('2', '5')} = 0,4.`
      },
      {
        t: '📏 × 0,1 / 0,01 / 0,001 • Conversions L, m, g • 25 % et 75 %',
        r: '• <strong>× 0,1 = ÷ 10</strong> • <strong>× 0,01 = ÷ 100</strong> • <strong>× 0,001 = ÷ 1 000</strong>.<br>• 1 km = 1 000 m • 1 kg = 1 000 g • 1 L = 100 cL = 1 000 mL.<br>• <strong>25 %</strong> = le quart (÷ 4) • <strong>75 %</strong> = trois quarts (÷ 4 puis × 3).'
      }
    ],

    bleue: [
      {
        t: '🟦 Carrés parfaits (de 1² à 20²)',
        r: `Le carré d’un nombre a, noté <strong>a²</strong>, est le produit <strong>a × a</strong>. Il faut connaître par cœur les carrés de 1 à 144 :${sqTable}`
      },
      {
        t: '√ Racine carrée d’un carré parfait & encadrement',
        r: 'La racine carrée est l’<strong>opération inverse du carré</strong> : ${S(144)} = 12 car 12² = 144.<br><em>Encadrer une racine :</em> pour ${S(89)}, on cherche les deux carrés parfaits qui l’entourent : 81 < 89 < 100 donc <strong>9 < ${S(89)} < 10</strong>.'
      },
      {
        t: '🚀 Écriture décimale d’une puissance de 10 (exposant positif & négatif)',
        r: `• <strong>Exposant positif :</strong> l’exposant indique le nombre de zéros <strong>après le 1</strong> : <strong>10³ = 10 × 10 × 10 = 1 000</strong>. Par convention : <strong>10⁰ = 1</strong>.<br>• <strong>Exposant négatif :</strong> 10⁻³ est l’inverse de 10³, soit ${F('1', '1000')} = <strong>0,001</strong>. L’exposant indique le nombre de zéros <strong>avant le 1</strong> (en comptant celui avant la virgule).`
      },
      {
        t: '⚡ Multiplier par une puissance de 10, opérations & préfixes',
        r: '• Multiplier par <strong>10ⁿ</strong> (exposant positif) revient à multiplier par 10 ; 100 ; 1 000…<br>• Multiplier par <strong>10⁻ⁿ</strong> (exposant négatif) revient à diviser par 10 ; 100 ; 1 000…<br>• <strong>10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ</strong> • <strong>10ᵃ ÷ 10ᵇ = 10ᵃ⁻ᵇ</strong>.<br>• Préfixes : kilo (10³), méga (10⁶), giga (10⁹), milli (10⁻³), micro (10⁻⁶), nano (10⁻⁹).'
      },
      {
        t: '📐 Périmètres & Conversions d’aires',
        r: 'Rectangle : 2 × (L + l) • Carré / Losange : 4 × c • Triangle équilatéral : 3 × c.<br><strong>Aires :</strong> attention, <strong>2 rangs par unité</strong> ! <strong>1 m² = 100 dm² = 10 000 cm²</strong> • 1 dam² = 100 m² • 1 hm² = 10 000 m².'
      }
    ],

    marron: [
      {
        t: '🔤 Calcul littéral : réduire, développer & substituer',
        r: '• <strong>Réduire :</strong> 3x + 5x = 8x &nbsp;•&nbsp; 3x × 5x = 15x².<br>• <strong>Développer :</strong> k(x + b) = kx + kb.<br>• <strong>Substituer :</strong> remplacer x par la valeur donnée (ex : 2x + 5 pour x = 3 → 2 × 3 + 5 = 11).'
      },
      {
        t: '⚖️ Résoudre des équations du type x + a = b ou x − a = b',
        r: 'Il faut <strong>remonter le calcul</strong> en partant du résultat et en utilisant l’<strong>opération contraire</strong> :<br>• <strong>x + 30 = −72</strong> → x = −72 − 30 → <strong>x = −102</strong>.<br>• <strong>y − 16 = −5</strong> → y = −5 + 16 → <strong>y = 11</strong>.'
      },
      {
        t: '⚖️ Résoudre des équations du type ax = b, ax + b = c & ax + b = cx + d',
        r: 'On remonte le calcul avec l’<strong>opération inverse</strong> (−8x veut dire −8 × x) :<br>• <strong>−8x = −48</strong> → x = −48 ÷ (−8) → <strong>x = 6</strong>.<br>• <strong>ax + b = cx + d</strong> : regroupe les termes en x d’un côté et les nombres de l’autre. Pour <em>tester</em> une solution, remplace x et compare les deux membres.'
      },
      {
        t: '🔬 Écriture scientifique ↔ écriture décimale',
        r: 'Un seul chiffre non nul avant la virgule, multiplié par une puissance de 10 :<br><em>Ex :</em> <strong>45 000 = 4,5 × 10⁴</strong> &nbsp;•&nbsp; <strong>0,0032 = 3,2 × 10⁻³</strong>.'
      },
      {
        t: '📦 Aires simples & Conversions de volumes',
        r: `Carré = c² • Rectangle = L × l • Triangle = ${F('b × h', '2')}.<br><strong>Volumes :</strong> <strong>3 rangs par unité</strong> et <strong>1 dm³ = 1 L</strong>, <strong>1 m³ = 1 000 L</strong>, <strong>1 L = 1 000 cm³</strong>.`
      }
    ],

    noire: [
      {
        t: '📊 Tableaux de proportionnalité & Ratios',
        r: `On cherche le <strong>coefficient de proportionnalité</strong> (nombre qui multiplie la 1re ligne pour donner la 2e) :${propTable}Ici 18 ÷ 3 = 24 ÷ 4 = <strong>6</strong>, donc <strong>? = 5 × 6 = 30</strong>.`
      },
      {
        t: '➗ Division euclidienne & PGCD',
        r: '<strong>Dividende = Diviseur × Q + R</strong> (avec toujours <strong>R < Diviseur</strong>). <em>Ex :</em> 31 ÷ 7 → <strong>Q = 4 ; R = 3</strong>.<br><strong>PGCD :</strong> le plus grand diviseur commun aux deux nombres.'
      },
      {
        t: '🧊 Volumes (pavé droit, prisme droit, pyramide)',
        r: `• Pavé droit : <strong>L × l × h</strong> &nbsp;•&nbsp; Prisme droit : <strong>B × h</strong> &nbsp;•&nbsp; Pyramide : <strong>${F('B × h', '3')}</strong>.`
      },
      {
        t: '⏱️ Heures décimales ↔ h min & Statistiques',
        r: '• <strong>Heures → min :</strong> multiplier la partie décimale par 60 (0,25 h = 15 min ; 0,5 h = 30 min ; 0,4 h = 24 min).<br>• <strong>Étendue</strong> = max − min • <strong>Médiane</strong> = valeur centrale (série rangée) • <strong>Moyenne</strong> = somme ÷ effectif.'
      },
      {
        t: '📐 Pythagore & Vitesses (Grand Mix 4e)',
        r: `• Triplets de Pythagore : <strong>3-4-5</strong>, <strong>6-8-10</strong>, <strong>5-12-13</strong>.<br>• Vitesse : <strong>v = ${F('d', 't')}</strong> et <strong>1 m/s = 3,6 km/h</strong>.`
      }
    ],

    dan1: [
      {
        t: '🥋 Objectif 1er DAN (15 Q • 4 min • Seuil 12/15)',
        r: 'Mélange rapide des ceintures <strong>Blanche + Jaune + Orange</strong> : tables, multiples/diviseurs, critères (2,3,5,9,10), pourcentages (10 à 50 %), relatifs (+, −, ×, ÷, (−a)²), ×/÷ 10/100/1000 et nombres premiers.'
      }
    ],
    dan2: [
      {
        t: '🔥 Objectif 2e DAN (15 Q • 4 min • Seuil 12/15)',
        r: 'Mélange des ceintures <strong>Orange + Verte + Bleue</strong> : priorités relatifs, fractions (+, −, ×, ÷, égale, simplification), carrés jusqu’à 20², racines & encadrements, puissances de 10, conversions L/m/g & aires, périmètres.'
      }
    ],
    dan3: [
      {
        t: '🏆 Objectif 3e DAN (20 Q • 5 min • Seuil 16/20)',
        r: 'Épreuve ultime 4e : <strong>Marron + Noire + tout le programme</strong> (littéral, équations, écriture scientifique, aires/volumes, proportionnalité, division euclidienne, PGCD, heures décimales, statistiques et Pythagore).'
      }
    ]
  };
}

function openBeltTipsModal(beltId, withStartBtn) {
  const b = (CALC_BELTS_UNIFIED || []).find(x => x.id === beltId) || CALC_BELTS_UNIFIED[0];
  try { if (typeof window.markBeltTipRead === 'function') window.markBeltTipRead(b.id); } catch (e) {}
  const tipsMap = getCalcBeltsTipsMap();
  const tips = tipsMap[b.id] || [];
  let ov = document.getElementById('beltTipsModalOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'beltTipsModalOverlay';
    ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:460; background:rgba(15,23,42,0.78); align-items:center; justify-content:center; padding:14px;';
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
    document.body.appendChild(ov);
  }
  const canStart = !!withStartBtn && typeof window.startStudentBelt === 'function';
  const danShortcuts = {
    dan1: ['blanche', 'jaune', 'orange'],
    dan2: ['orange', 'verte', 'bleue'],
    dan3: ['marron', 'noire']
  }[b.id] || [];

  ov.innerHTML = `
    <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:720px; width:100%; max-height:90vh; overflow-y:auto; padding:18px 20px; border-top:5px solid ${b.border}; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
        <div>
          <strong style="font-size:1.08rem; color:${b.color};">💡 Astuces &amp; Mémo — ${b.emoji} ${b.name}</strong>
          <div style="font-size:0.8rem; color:#475569; font-weight:700; margin-top:2px;">Relis ces méthodes avant de lancer le chrono (${b.nbQ} questions • ${Math.round((b.durationSec || 180) / 60)} min).</div>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:5px 11px;" onclick="document.getElementById('beltTipsModalOverlay').style.display='none'">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:8px;">
        ${tips.map(it => `
          <div style="background:#f8fafc; border:1.5px solid #e2e8f0; border-left:4px solid ${b.border}; border-radius:12px; padding:10px 13px;">
            <div style="font-size:0.9rem; font-weight:900; color:#0f172a; margin-bottom:4px;">${it.t}</div>
            <div style="font-size:0.84rem; color:#334155; font-weight:600; line-height:1.5;">${it.r}</div>
          </div>`).join('')}
      </div>
      ${danShortcuts.length ? `
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px; padding-top:4px;">
          <span style="font-size:0.78rem; font-weight:800; color:#475569;">Revoir les fiches détaillées :</span>
          ${danShortcuts.map(id => {
            const sb = CALC_BELTS_UNIFIED.find(x => x.id === id);
            return sb ? `<button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="openBeltTipsModal('${sb.id}', ${!!withStartBtn})">${sb.emoji} ${sb.name}</button>` : '';
          }).join('')}
        </div>` : ''}
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; padding-top:4px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="font-size:0.8rem;" onclick="window.printBeltTipsPdf && window.printBeltTipsPdf('${b.id}')">🖨️ Imprimer cette fiche</button>
          <button type="button" class="btn btn-secondary" style="font-size:0.8rem;" onclick="window.printBeltTipsPdf && window.printBeltTipsPdf('all')">🖨️ Livret complet (Blanche → Noire)</button>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('beltTipsModalOverlay').style.display='none'">Fermer</button>
        ${canStart ? `<button type="button" class="btn btn-primary" onclick="document.getElementById('beltTipsModalOverlay').style.display='none'; startStudentBelt('${b.id}');">🚀 Lancer le chrono (${Math.round((b.durationSec || 180) / 60)} min)</button>` : ''}
        </div>
      </div>
    </div>`;
  ov.style.display = 'flex';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const ov = document.getElementById('beltTipsModalOverlay');
    if (ov && ov.style.display !== 'none') ov.style.display = 'none';
  }
});

window.getCalcBeltsTipsMap = getCalcBeltsTipsMap;
window.openBeltTipsModal = openBeltTipsModal;

function printBeltTipsPdf(scope) {
  const tipsMap = getCalcBeltsTipsMap();
  const belts = scope === 'all'
    ? CALC_BELTS_UNIFIED.filter(b => !b.isDan)
    : [CALC_BELTS_UNIFIED.find(b => b.id === scope) || CALC_BELTS_UNIFIED[0]];

  const css = `
    @page { size: A4 portrait; margin: 9mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; font-size: 8.6pt; line-height: 1.4; }
    h1 { font-size: 13pt; margin: 0 0 8px 0; color: #1e1b4b; border-bottom: 2px solid #4f46e5; padding-bottom: 4px; }
    .belt-sec { break-inside: avoid; border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 8px 10px; margin-bottom: 9px; }
    .belt-h { font-size: 10pt; font-weight: 900; margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1.5px solid #e2e8f0; }
    .tip-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .tip-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 7px; padding: 5px 7px; }
    .tip-t { font-weight: 800; font-size: 8.2pt; margin-bottom: 2px; color: #0f172a; }
    .tip-r { font-size: 7.8pt; color: #334155; }
    .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 2px; line-height: 1.05; }
    .frac .num { border-bottom: 1.2px solid #0f172a; padding: 0 3px; }
    .frac .den { padding: 0 3px; }
    table { border-collapse: collapse; }
  `;

  const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
  const bodyHtml = `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; border-bottom:2px solid #4f46e5; padding-bottom:6px; margin-bottom:8px;">
      <div>
        <h1 style="border:none; padding:0; margin:0;">💡 Livret Astuces &amp; Mémo — Ceintures de Calcul Mental 4<sup>e</sup></h1>
        <div style="font-size:8pt; color:#475569; font-weight:700; margin-top:2px;">Collège Paul Hermann • Méthodes &amp; exemples à coller dans le cahier</div>
      </div>
      <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:20mm; width:auto; border-radius:6px; border:1px solid #cbd5e1; flex-shrink:0;">
    </div>
    ${belts.map(b => {
      const tips = tipsMap[b.id] || [];
      return `
        <div class="belt-sec" style="border-top: 4px solid ${b.border};">
          <div class="belt-h" style="color:${b.color};">${b.emoji} ${b.name} — <span style="font-weight:600; color:#475569; font-size:8.4pt;">${b.desc}</span></div>
          <div class="tip-grid">
            ${tips.map(it => `<div class="tip-item"><div class="tip-t">${it.t}</div><div class="tip-r">${it.r}</div></div>`).join('')}
          </div>
        </div>`;
    }).join('')}
  `;

  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) {
    const pa = document.getElementById('print-area');
    if (pa) { pa.innerHTML = `<style>${css}</style>${bodyHtml}`; window.print(); }
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Astuces Ceintures 4e</title><style>${css}</style></head><body>${bodyHtml}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}
window.printBeltTipsPdf = printBeltTipsPdf;
