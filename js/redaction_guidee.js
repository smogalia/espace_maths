/* ==========================================================================
 * ATELIER INTERACTIF « RÉDACTION GUIDÉE PAS À PAS » — COLLÈGE PAUL HERMANN (v209)
 * 10 rédactions incontournables de 4e / Brevet avec valeurs aléatoires infinies :
 *   1. Pythagore (calcul de l'hypoténuse)
 *   2. Pythagore (calcul d'un côté de l'angle droit)
 *   3. Réciproque / Contraposée de Pythagore (triangle rectangle ou non ?)
 *   4. Théorème de Thalès (calcul d'une longueur)
 *   5. Résolution d'équation du 1er degré (étapes intermédiaires)
 *   6. Évolution en pourcentage (hausse / baisse avec coefficient multiplicateur)
 * 2 modes : 🧩 Remettre les étapes dans l'ordre  &  ✍️ Rédaction à trous guidée
 * Compatible Portail Élèves (XP + Cloud Sync) & Vidéoprojection TBI (index.html)
 * ========================================================================== */
(function () {
  'use strict';

  const REDAC_STAT_ID = 'ex_redaction_guidee';
  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const fFr = (n) => String(Number(n.toFixed ? n.toFixed(2) : n)).replace('.', ',');

  function shuffleArr(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function normVal(s) {
    return String(s == null ? '' : s).trim()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/,/g, '.')
      .replace(/−|–/g, '-')
      .replace(/×/g, '*')
      .replace(/\s+/g, '');
  }

  function checkBlank(userVal, expected, alts) {
    const u = normVal(userVal);
    if (!u) return false;
    const candidates = [expected, ...(Array.isArray(alts) ? alts : [])];
    for (const c of candidates) {
      if (u === normVal(c)) return true;
      const un = parseFloat(u), cn = parseFloat(normVal(c));
      if (!isNaN(un) && !isNaN(cn) && /^-?\d+(?:\.\d+)?$/.test(u) && /^-?\d+(?:\.\d+)?$/.test(normVal(c)) && Math.abs(un - cn) < 0.015) {
        return true;
      }
    }
    if (typeof window.checkFreeMathAnswer === 'function') {
      try {
        const res = window.checkFreeMathAnswer(userVal, String(expected));
        if (res && res.ok) return true;
      } catch (e) {}
    }
    return false;
  }

  const MODELS = [
    {
      id: 'pyth_hyp',
      icon: '📐',
      short: 'Pythagore (Hypoténuse)',
      title: 'Théorème de Pythagore — Calculer l’hypoténuse',
      gen() {
        const tri = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20]]);
        const [a, b, c] = tri;
        const a2 = a * a, b2 = b * b, c2 = c * c;
        return {
          enonce: `Soit <strong>ABC</strong> un triangle rectangle en <strong>A</strong> tel que <strong>AB = ${a} cm</strong> et <strong>AC = ${b} cm</strong>. Calculer la longueur de l’hypoténuse <strong>BC</strong>.`,
          steps: [
            { tag: '1. Hypothèse', full: 'Le triangle ABC est rectangle en A, son hypoténuse est [BC].', tpl: 'Le triangle ABC est rectangle en {0}, son hypoténuse est [{1}].', blanks: [{ ans: 'A', ph: 'sommet', w: 54 }, { ans: 'BC', alts: ['CB'], ph: 'côté', w: 62 }] },
            { tag: '2. Théorème', full: 'D’après le théorème de Pythagore :', tpl: 'D’après le théorème de {0} :', blanks: [{ ans: 'Pythagore', ph: 'théorème', w: 112 }] },
            { tag: '3. Égalité', full: 'BC² = AB² + AC²', tpl: 'BC² = AB² {0} AC²', blanks: [{ ans: '+', ph: '+ ou −', w: 58 }] },
            { tag: '4. Calculs', full: `BC² = ${a}² + ${b}² = ${a2} + ${b2} = ${c2}`, tpl: `BC² = ${a}² + ${b}² = ${a2} + ${b2} = {0}`, blanks: [{ ans: String(c2), ph: 'somme', w: 74 }] },
            { tag: '5. Conclusion', full: `BC = √${c2} = ${c} cm. La longueur BC mesure ${c} cm.`, tpl: `Donc BC = √${c2} = {0} cm.`, blanks: [{ ans: String(c), ph: 'longueur', w: 72 }] }
          ]
        };
      }
    },
    {
      id: 'pyth_cote',
      icon: '📐',
      short: 'Pythagore (Côté)',
      title: 'Théorème de Pythagore — Calculer un côté de l’angle droit',
      gen() {
        const tri = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
        const [a, b, c] = tri;
        const a2 = a * a, b2 = b * b, c2 = c * c;
        return {
          enonce: `Soit <strong>DEF</strong> un triangle rectangle en <strong>D</strong> tel que l’hypoténuse <strong>EF = ${c} cm</strong> et <strong>DE = ${a} cm</strong>. Calculer <strong>DF</strong>.`,
          steps: [
            { tag: '1. Hypothèse', full: 'Le triangle DEF est rectangle en D, donc [EF] est l’hypoténuse.', tpl: 'Le triangle DEF est rectangle en D, son hypoténuse est [{0}].', blanks: [{ ans: 'EF', alts: ['FE'], ph: 'côté', w: 62 }] },
            { tag: '2. Égalité', full: 'D’après le théorème de Pythagore : EF² = DE² + DF².', tpl: 'D’après le théorème de Pythagore : EF² = DE² + {0}².', blanks: [{ ans: 'DF', alts: ['FD'], ph: 'côté', w: 62 }] },
            { tag: '3. Soustraction', full: `Donc DF² = EF² − DE² = ${c}² − ${a}².`, tpl: `Donc DF² = EF² {0} DE² = ${c}² − ${a}².`, blanks: [{ ans: '-', alts: ['−'], ph: '+ ou −', w: 58 }] },
            { tag: '4. Calculs', full: `DF² = ${c2} − ${a2} = ${b2}`, tpl: `DF² = ${c2} − ${a2} = {0}`, blanks: [{ ans: String(b2), ph: 'différence', w: 74 }] },
            { tag: '5. Conclusion', full: `DF = √${b2} = ${b} cm. Le côté DF mesure ${b} cm.`, tpl: `Donc DF = √${b2} = {0} cm.`, blanks: [{ ans: String(b), ph: 'longueur', w: 72 }] }
          ]
        };
      }
    },
    {
      id: 'pyth_recip',
      icon: '✅',
      short: 'Réciproque Pythagore',
      title: 'Réciproque ou Contraposée de Pythagore (calculs séparés !)',
      gen() {
        const isRect = Math.random() < 0.55;
        const [a, b, c] = isRect
          ? pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]])
          : pick([[4, 5, 7], [5, 6, 8], [6, 7, 9], [5, 8, 10]]);
        const c2 = c * c, sum2 = a * a + b * b;
        return {
          enonce: `On considère un triangle <strong>MNP</strong> tel que <strong>MN = ${a} cm</strong>, <strong>MP = ${b} cm</strong> et <strong>NP = ${c} cm</strong>. Le triangle MNP est-il rectangle ?`,
          steps: [
            { tag: '1. Plus long côté', full: `Le côté le plus long est [NP] (${c} cm).`, tpl: `Le côté le plus long est [{0}] (${c} cm).`, blanks: [{ ans: 'NP', alts: ['PN'], ph: 'côté', w: 62 }] },
            { tag: '2. D’une part', full: `D’une part : NP² = ${c}² = ${c2}.`, tpl: `D’une part : NP² = ${c}² = {0}.`, blanks: [{ ans: String(c2), ph: 'carré', w: 70 }] },
            { tag: '3. D’autre part', full: `D’autre part : MN² + MP² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${sum2}.`, tpl: `D’autre part : MN² + MP² = ${a * a} + ${b * b} = {0}.`, blanks: [{ ans: String(sum2), ph: 'somme', w: 70 }] },
            { tag: '4. Comparaison', full: isRect ? `On constate que NP² = MN² + MP² (${c2} = ${sum2}).` : `On constate que NP² ≠ MN² + MP² (${c2} ≠ ${sum2}).`, tpl: `On constate que NP² {0} MN² + MP².`, blanks: [{ ans: isRect ? '=' : '≠', alts: isRect ? ['egal'] : ['!=', '=/='], ph: '= ou ≠', w: 66 }] },
            { tag: '5. Conclusion', full: isRect ? 'Donc d’après la réciproque du théorème de Pythagore, MNP est rectangle en M.' : 'Donc d’après la contraposée du théorème de Pythagore, MNP n’est pas rectangle.', tpl: isRect ? 'D’après la {0} du théorème de Pythagore, MNP est rectangle en M.' : 'D’après la {0} du théorème de Pythagore, MNP n’est pas rectangle.', blanks: [{ ans: isRect ? 'réciproque' : 'contraposée', alts: isRect ? ['reciproque'] : ['contraposee', 'consequence'], ph: 'propriété', w: 120 }] }
          ]
        };
      }
    },
    {
      id: 'thales',
      icon: '🔺',
      short: 'Théorème de Thalès',
      title: 'Théorème de Thalès — Calculer une longueur',
      gen() {
        const k = pick([2, 3, 4]);
        const am = pick([2, 3, 4]);
        const ab = am * k;
        const mn = pick([3, 4, 5]);
        const bc = mn * k;
        return {
          enonce: `Dans le triangle <strong>ABC</strong>, <strong>M ∈ [AB]</strong>, <strong>N ∈ [AC]</strong> et <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${am} cm</strong>, <strong>AB = ${ab} cm</strong> et <strong>BC = ${bc} cm</strong>. Calculer <strong>MN</strong>.`,
          steps: [
            { tag: '1. Hypothèses', full: 'Les droites (BM) et (CN) sont sécantes en A et (MN) // (BC).', tpl: 'M ∈ [AB], N ∈ [AC] et les droites (MN) et (BC) sont {0}.', blanks: [{ ans: 'parallèles', alts: ['paralleles', '//'], ph: 'position', w: 108 }] },
            { tag: '2. Théorème', full: 'D’après le théorème de Thalès :', tpl: 'D’après le théorème de {0} :', blanks: [{ ans: 'Thalès', alts: ['thales'], ph: 'théorème', w: 96 }] },
            { tag: '3. Égalité des 3 rapports', full: 'AM / AB = AN / AC = MN / BC', tpl: 'AM / AB = AN / AC = {0} / BC', blanks: [{ ans: 'MN', alts: ['NM'], ph: 'segment', w: 64 }] },
            { tag: '4. Remplacement', full: `On remplace : ${am} / ${ab} = MN / ${bc}`, tpl: `On remplace : ${am} / ${ab} = MN / {0}`, blanks: [{ ans: String(bc), ph: 'BC', w: 64 }] },
            { tag: '5. Produit en croix', full: `MN = (${am} × ${bc}) ÷ ${ab} = ${mn} cm.`, tpl: `Produit en croix : MN = (${am} × ${bc}) ÷ ${ab} = {0} cm.`, blanks: [{ ans: String(mn), ph: 'longueur', w: 68 }] }
          ]
        };
      }
    },
    {
      id: 'equation',
      icon: '⚖️',
      short: 'Équation pas à pas',
      title: 'Résoudre une équation du 1er degré (ax + b = cx + d)',
      gen() {
        const c = pick([2, 3, 4]);
        const diff = pick([2, 3, 4]);
        const a = c + diff;
        const x = rInt(2, 8);
        const b = rInt(2, 9);
        const d = diff * x + b;
        return {
          enonce: `Résoudre pas à pas l’équation : <strong>${a}x + ${b} = ${c}x + ${d}</strong>.`,
          steps: [
            { tag: '1. Regrouper les x', full: `On soustrait ${c}x des deux côtés : ${a}x − ${c}x + ${b} = ${d}`, tpl: `On retire {0}x des deux côtés pour regrouper les x à gauche.`, blanks: [{ ans: String(c), ph: 'coeff', w: 56 }] },
            { tag: '2. Réduire', full: `On réduit : ${diff}x + ${b} = ${d}`, tpl: `On obtient : {0}x + ${b} = ${d}`, blanks: [{ ans: String(diff), ph: 'coeff', w: 56 }] },
            { tag: '3. Isoler les x', full: `On soustrait ${b} des deux côtés : ${diff}x = ${d} − ${b} = ${d - b}`, tpl: `On soustrait ${b} des deux côtés : ${diff}x = {0}`, blanks: [{ ans: String(d - b), ph: 'nombre', w: 68 }] },
            { tag: '4. Diviser', full: `On divise par ${diff} : x = ${d - b} ÷ ${diff} = ${x}`, tpl: `On divise par ${diff} : x = {0}`, blanks: [{ ans: String(x), ph: 'x', w: 64 }] },
            { tag: '5. Vérification', full: `Vérification : ${a}×${x}+${b} = ${a * x + b} et ${c}×${x}+${d} = ${c * x + d}. La solution est ${x}.`, tpl: `Vérification : membre de gauche = {0} (égal au membre de droite).`, blanks: [{ ans: String(a * x + b), ph: 'valeur', w: 68 }] }
          ]
        };
      }
    },
    {
      id: 'pourcentage',
      icon: '🏷️',
      short: 'Pourcentage d’évolution',
      title: 'Appliquer un pourcentage d’augmentation ou de réduction',
      gen() {
        const isUp = Math.random() < 0.5;
        const pct = pick([10, 15, 20, 25, 30]);
        const prix = pick([40, 60, 80, 100, 120, 200]);
        const coeff = isUp ? (1 + pct / 100) : (1 - pct / 100);
        const res = Number((prix * coeff).toFixed(2));
        return {
          enonce: `Un article coûte <strong>${prix} €</strong>. Son prix subit une <strong>${isUp ? 'augmentation' : 'réduction'} de ${pct} %</strong>. Calculer son nouveau prix.`,
          steps: [
            { tag: '1. Identifier', full: `Le prix de départ est ${prix} € et on applique ${isUp ? '+' : '−'}${pct} %.`, tpl: `C’est une ${isUp ? 'augmentation' : 'réduction'} de ${pct} %, soit {0}${pct} %.`, blanks: [{ ans: isUp ? '+' : '-', alts: isUp ? ['+'] : ['−'], ph: '+ ou −', w: 60 }] },
            { tag: '2. Coefficient', full: `Coefficient multiplicateur : 1 ${isUp ? '+' : '−'} ${pct}/100 = ${fFr(coeff)}.`, tpl: `Coefficient multiplicateur : 1 ${isUp ? '+' : '−'} ${fFr(pct / 100)} = {0}.`, blanks: [{ ans: fFr(coeff), alts: [String(coeff)], ph: 'coeff', w: 72 }] },
            { tag: '3. Calcul', full: `Nouveau prix = ${prix} × ${fFr(coeff)} = ${fFr(res)} €.`, tpl: `Nouveau prix = ${prix} × ${fFr(coeff)} = {0} €.`, blanks: [{ ans: fFr(res), alts: [String(res)], ph: 'prix', w: 74 }] },
            { tag: '4. Conclusion', full: `Après ${isUp ? 'augmentation' : 'réduction'}, l’article coûte ${fFr(res)} €.`, tpl: `Phrase réponse : l’article coûte désormais {0} €.`, blanks: [{ ans: fFr(res), alts: [String(res)], ph: 'prix', w: 74 }] }
          ]
        };
      }
    },
    {
      id: 'cosinus',
      icon: '📐',
      short: 'Cosinus (Longueur)',
      title: 'Cosinus d’un angle aigu — Calculer le côté adjacent',
      gen() {
        const hyp = pick([6, 8, 10, 12, 14, 16, 20]);
        const adj = hyp / 2; // cos(60°) = 0,5 exact !
        return {
          enonce: `Soit <strong>IJK</strong> un triangle rectangle en <strong>I</strong> tel que l’hypoténuse <strong>JK = ${hyp} cm</strong> et l’angle <strong>ÎJK = 60°</strong> (rappel : cos(60°) = 0,5). Calculer la longueur du côté adjacent <strong>IJ</strong>.`,
          steps: [
            { tag: '1. Hypothèse', full: 'Le triangle IJK est rectangle en I, son hypoténuse est [JK] et le côté adjacent à l’angle J est [IJ].', tpl: 'Dans le triangle IJK rectangle en {0}, le côté adjacent à l’angle J est [{1}].', blanks: [{ ans: 'I', ph: 'sommet', w: 54 }, { ans: 'IJ', alts: ['JI'], ph: 'côté', w: 62 }] },
            { tag: '2. Formule', full: 'cos(IJK) = côté adjacent / hypoténuse = IJ / JK.', tpl: 'Formule du cosinus : cos(60°) = {0} / JK.', blanks: [{ ans: 'IJ', alts: ['JI'], ph: 'adjacent', w: 66 }] },
            { tag: '3. Remplacement', full: `cos(60°) = IJ / ${hyp}, soit 0,5 = IJ / ${hyp}.`, tpl: `On remplace : 0,5 = IJ / {0}.`, blanks: [{ ans: String(hyp), ph: 'JK', w: 64 }] },
            { tag: '4. Calcul', full: `Donc IJ = ${hyp} × cos(60°) = ${hyp} × 0,5 = ${adj} cm.`, tpl: `Donc IJ = ${hyp} × 0,5 = {0} cm.`, blanks: [{ ans: String(adj), ph: 'longueur', w: 68 }] },
            { tag: '5. Conclusion', full: `La longueur du côté adjacent IJ mesure exactement ${adj} cm.`, tpl: `Phrase réponse : le segment [IJ] mesure {0} cm.`, blanks: [{ ans: String(adj), ph: 'longueur', w: 68 }] }
          ]
        };
      }
    },
    {
      id: 'fractions_add',
      icon: '🍰',
      short: 'Fractions (+ pas à pas)',
      title: 'Additionner deux fractions de dénominateurs multiples',
      gen() {
        const d1 = pick([2, 3, 4, 5]);
        const k = pick([2, 3]);
        const d2 = d1 * k;
        const n1 = rInt(1, d1 - 1);
        const n2 = rInt(1, d2 - 1);
        const n1Eq = n1 * k;
        const numSum = n1Eq + n2;
        return {
          enonce: `Calculer pas à pas la somme de fractions : <strong>${n1}/${d1} + ${n2}/${d2}</strong>.`,
          steps: [
            { tag: '1. Dénominateur commun', full: `${d2} est un multiple de ${d1} (${d1} × ${k} = ${d2}), donc le dénominateur commun est ${d2}.`, tpl: `On met les deux fractions sur le même dénominateur commun : {0} (car ${d1} × ${k} = ${d2}).`, blanks: [{ ans: String(d2), ph: 'dénom.', w: 64 }] },
            { tag: '2. Fraction égale', full: `On transforme la 1re fraction : ${n1}/${d1} = (${n1}×${k})/(${d1}×${k}) = ${n1Eq}/${d2}.`, tpl: `On multiplie haut et bas par ${k} : ${n1}/${d1} = {0}/${d2}.`, blanks: [{ ans: String(n1Eq), ph: 'num.', w: 64 }] },
            { tag: '3. Addition', full: `On additionne les numérateurs en gardant ${d2} : (${n1Eq} + ${n2}) / ${d2}.`, tpl: `On additionne uniquement les numérateurs : (${n1Eq} + ${n2}) / {0}.`, blanks: [{ ans: String(d2), ph: 'dénom.', w: 64 }] },
            { tag: '4. Résultat', full: `Le résultat est ${numSum}/${d2}.`, tpl: `On obtient la fraction : {0}/${d2}.`, blanks: [{ ans: String(numSum), ph: 'somme', w: 68 }] }
          ]
        };
      }
    },
    {
      id: 'ecriture_sci',
      icon: '🔟',
      short: 'Écriture scientifique',
      title: 'Passer en écriture scientifique (a × 10ⁿ)',
      gen() {
        const isBig = Math.random() < 0.6;
        const d1 = rInt(1, 9);
        const d2 = rInt(1, 9);
        const aStr = `${d1},${d2}`;
        const aDot = `${d1}.${d2}`;
        if (isBig) {
          const exp = pick([3, 4, 5, 6]);
          const val = Math.round((d1 + d2 / 10) * Math.pow(10, exp));
          const valSp = String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
          return {
            enonce: `Écrire le grand nombre <strong>${valSp}</strong> en <strong>écriture scientifique</strong> (sous la forme a × 10ⁿ avec 1 ≤ a < 10).`,
            steps: [
              { tag: '1. Nombre décimal a', full: `On place la virgule après le 1er chiffre non nul : a = ${aStr} (bien compris entre 1 et 10).`, tpl: `On choisit le nombre a compris entre 1 et 10 : a = {0}.`, blanks: [{ ans: aStr, alts: [aDot], ph: 'a', w: 68 }] },
              { tag: '2. Décalage', full: `Pour passer de ${aStr} à ${valSp}, on décale la virgule de ${exp} rangs vers la droite.`, tpl: `On compte le nombre de rangs de décalage : {0} rangs.`, blanks: [{ ans: String(exp), ph: 'rangs', w: 60 }] },
              { tag: '3. Signe de l’exposant', full: `Comme ${valSp} est plus grand que 1, l’exposant de 10 est positif : +${exp}.`, tpl: `Comme le nombre est supérieur à 1, l’exposant est positif : 10^{0}.`, blanks: [{ ans: String(exp), alts: [`+${exp}`], ph: 'n', w: 60 }] },
              { tag: '4. Écriture finale', full: `Donc ${valSp} = ${aStr} × 10^${exp}.`, tpl: `Écriture scientifique finale : {0} × 10^{1}.`, blanks: [{ ans: aStr, alts: [aDot], ph: 'a', w: 68 }, { ans: String(exp), ph: 'n', w: 56 }] }
            ]
          };
        } else {
          const exp = pick([2, 3, 4]);
          const zeros = '0'.repeat(exp - 1);
          const valStr = `0,${zeros}${d1}${d2}`;
          return {
            enonce: `Écrire le petit nombre <strong>${valStr}</strong> en <strong>écriture scientifique</strong> (sous la forme a × 10ⁿ avec 1 ≤ a < 10).`,
            steps: [
              { tag: '1. Nombre décimal a', full: `On place la virgule juste après le 1er chiffre non nul : a = ${aStr}.`, tpl: `Le nombre a compris entre 1 et 10 est : a = {0}.`, blanks: [{ ans: aStr, alts: [aDot], ph: 'a', w: 68 }] },
              { tag: '2. Décalage', full: `On a décalé la virgule de ${exp} rangs vers la droite pour obtenir ${aStr}.`, tpl: `Nombre de rangs entre la virgule de départ et le chiffre ${d1} : {0} rangs.`, blanks: [{ ans: String(exp), ph: 'rangs', w: 60 }] },
              { tag: '3. Exposant négatif', full: `Comme ${valStr} est inférieur à 1, l’exposant est négatif : −${exp}.`, tpl: `Comme le nombre est compris entre 0 et 1, l’exposant vaut : {0}.`, blanks: [{ ans: `-${exp}`, alts: [`−${exp}`], ph: '−n', w: 64 }] },
              { tag: '4. Écriture finale', full: `Donc ${valStr} = ${aStr} × 10^(−${exp}).`, tpl: `Écriture scientifique finale : {0} × 10^({1}).`, blanks: [{ ans: aStr, alts: [aDot], ph: 'a', w: 68 }, { ans: `-${exp}`, alts: [`−${exp}`], ph: '−n', w: 64 }] }
            ]
          };
        }
      }
    },
    {
      id: 'vitesse',
      icon: '🚗',
      short: 'Vitesse moyenne (v = d/t)',
      title: 'Calculer une vitesse moyenne (Grandeurs composées)',
      gen() {
        const v = pick([40, 50, 60, 70, 80, 90, 100, 110, 120]);
        const t = pick([2, 3, 4, 2.5, 1.5]);
        const d = Math.round(v * t);
        const tStr = fFr(t);
        const tLabel = t === 1.5 ? '1 h 30 min (= 1,5 h)' : (t === 2.5 ? '2 h 30 min (= 2,5 h)' : `${t} h`);
        return {
          enonce: `Une voiture parcourt <strong>${d} km</strong> en <strong>${tLabel}</strong>. Calculer sa <strong>vitesse moyenne</strong> en km/h.`,
          steps: [
            { tag: '1. Données', full: `Distance d = ${d} km et durée t = ${tStr} h.`, tpl: `On relève les données dans les bonnes unités : d = {0} km et t = ${tStr} h.`, blanks: [{ ans: String(d), ph: 'd', w: 70 }] },
            { tag: '2. Formule', full: 'Formule de la vitesse moyenne : v = d ÷ t (distance divisée par durée).', tpl: 'Formule à connaître : v = {0} ÷ t.', blanks: [{ ans: 'd', alts: ['distance'], ph: 'd', w: 68 }] },
            { tag: '3. Calcul', full: `v = ${d} ÷ ${tStr} = ${v} km/h.`, tpl: `On calcule : v = ${d} ÷ ${tStr} = {0} km/h.`, blanks: [{ ans: String(v), ph: 'vitesse', w: 72 }] },
            { tag: '4. Conclusion', full: `La vitesse moyenne de la voiture est de ${v} km/h.`, tpl: `Phrase réponse : sa vitesse moyenne est de {0} km/h.`, blanks: [{ ans: String(v), ph: 'vitesse', w: 72 }] }
          ]
        };
      }
    }
  ];

  const state = {
    modelId: 'pyth_hyp',
    mode: 'blanks', // 'order' | 'blanks'
    isStudent: true,
    targetId: 'stuRedacWrap',
    cur: null,
    orderIdx: [],
    orderChecked: false,
    orderOk: false,
    blankVals: {},
    blankResults: null,
    blankAllOk: false,
    solvedCount: 0
  };

  function startRedaction(modelId, isStudent, targetId, mode) {
    if (modelId) state.modelId = modelId;
    if (typeof isStudent === 'boolean') state.isStudent = isStudent;
    if (targetId) state.targetId = targetId;
    if (mode) state.mode = mode;

    const isModelOk = (id) => !state.isStudent || !(window.PH_ACCESS && window.PH_ACCESS.isRedactionModelUnlocked) || window.PH_ACCESS.isRedactionModelUnlocked(id);
    const unlockedModels = MODELS.filter(x => isModelOk(x.id));
    if (state.isStudent && !unlockedModels.length) {
      state.cur = null;
      renderRedactionUI();
      return;
    }
    if (state.isStudent && !isModelOk(state.modelId)) {
      state.modelId = unlockedModels[0].id;
    }
    const m = MODELS.find(x => x.id === state.modelId) || unlockedModels[0] || MODELS[0];
    state.cur = m.gen();
    const n = state.cur.steps.length;
    let perm = shuffleArr(Array.from({ length: n }, (_, i) => i));
    if (perm.every((v, i) => v === i) && n > 1) {
      [perm[0], perm[1]] = [perm[1], perm[0]];
    }
    state.orderIdx = perm;
    state.orderChecked = false;
    state.orderOk = false;
    state.blankVals = {};
    state.blankResults = null;
    state.blankAllOk = false;
    renderRedactionUI();
  }

  function moveRedacStep(pos, dir) {
    const next = pos + dir;
    if (next < 0 || next >= state.orderIdx.length) return;
    [state.orderIdx[pos], state.orderIdx[next]] = [state.orderIdx[next], state.orderIdx[pos]];
    state.orderChecked = false;
    renderRedactionUI();
  }

  function recordRedacSuccess(kindLabel) {
    state.solvedCount++;
    if (!state.isStudent) return;
    try {
      if (typeof saveLocalExStats === 'function') saveLocalExStats(REDAC_STAT_ID, 30, 100);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
        window.PH_CLOUD.logActivity('REDACTION', `${state.modelId}_${kindLabel}`, 1, 1, 100, []);
      }
      if (typeof renderPassportBar === 'function') renderPassportBar();
    } catch (e) {}
  }

  function checkRedacOrder() {
    state.orderChecked = true;
    const allOk = state.orderIdx.every((v, i) => v === i);
    if (allOk && !state.orderOk) {
      state.orderOk = true;
      recordRedacSuccess('ordre');
    }
    renderRedactionUI();
  }

  function checkRedacBlanks() {
    if (!state.cur) return;
    const results = [];
    let allOk = true;
    state.cur.steps.forEach((st, sIdx) => {
      const stepRes = st.blanks.map((bl, bIdx) => {
        const key = `${sIdx}_${bIdx}`;
        const inp = document.getElementById(`redacIn_${key}`);
        const val = inp ? inp.value.trim() : (state.blankVals[key] || '');
        state.blankVals[key] = val;
        const ok = checkBlank(val, bl.ans, bl.alts);
        if (!ok) allOk = false;
        return ok;
      });
      results.push(stepRes);
    });
    state.blankResults = results;
    if (allOk && !state.blankAllOk) {
      state.blankAllOk = true;
      recordRedacSuccess('trous');
    }
    renderRedactionUI();
  }

  function revealRedacSolution() {
    if (!state.cur) return;
    if (state.mode === 'order') {
      state.orderIdx = state.cur.steps.map((_, i) => i);
      state.orderChecked = true;
    } else {
      state.cur.steps.forEach((st, sIdx) => {
        st.blanks.forEach((bl, bIdx) => {
          state.blankVals[`${sIdx}_${bIdx}`] = bl.ans;
        });
      });
      state.blankResults = state.cur.steps.map(st => st.blanks.map(() => true));
    }
    renderRedactionUI();
  }

  function renderRedactionUI() {
    const wrap = document.getElementById(state.targetId);
    if (!wrap) return;
    const isModelOk = (id) => !state.isStudent || !(window.PH_ACCESS && window.PH_ACCESS.isRedactionModelUnlocked) || window.PH_ACCESS.isRedactionModelUnlocked(id);
    if (state.isStudent && !MODELS.some(x => isModelOk(x.id))) {
      wrap.innerHTML = `<div class="ph-module-locked-box"><div style="font-size:2.4rem;">🔒</div><strong>Rédaction guidée — Bientôt en classe</strong><div style="font-size:0.86rem;">Les modèles de rédaction (Pythagore, Thalès, Équations, Pourcentages) se débloqueront dès que le chapitre correspondant sera ouvert pour ta classe.</div></div>`;
      return;
    }
    if (!state.cur) { startRedaction(); return; }

    const m = MODELS.find(x => x.id === state.modelId) || MODELS[0];
    let bodyHtml = '';

    if (state.mode === 'order') {
      bodyHtml = `
        <div style="font-size:0.84rem; font-weight:700; color:#475569;">🧩 Remets les <strong>${state.cur.steps.length} étapes</strong> de la rédaction dans le bon ordre logique avec <strong>▲ / ▼</strong> :</div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${state.orderIdx.map((origIdx, pos) => {
            const st = state.cur.steps[origIdx];
            const stCls = state.orderChecked ? (origIdx === pos ? 'border-color:#16a34a; background:#f0fdf4;' : 'border-color:#dc2626; background:#fef2f2;') : 'border-color:#cbd5e1; background:#ffffff;';
            return `
              <div class="redac-step-row" style="display:flex; align-items:center; gap:9px; padding:9px 12px; border:2px solid; border-radius:11px; ${stCls}">
                <span style="width:26px; height:26px; border-radius:999px; background:#4f46e5; color:#fff; font-weight:900; font-size:0.8rem; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;">${pos + 1}</span>
                <div style="flex:1; font-size:0.9rem; font-weight:700; color:#0f172a; text-align:left;">${st.full}</div>
                <div style="display:flex; gap:4px; flex-shrink:0;">
                  <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.78rem;" ${pos === 0 ? 'disabled' : ''} onclick="window.moveRedacStep(${pos}, -1)" aria-label="Monter">▲</button>
                  <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.78rem;" ${pos === state.orderIdx.length - 1 ? 'disabled' : ''} onclick="window.moveRedacStep(${pos}, 1)" aria-label="Descendre">▼</button>
                </div>
              </div>`;
          }).join('')}
        </div>
        ${state.orderChecked ? `
          <div style="padding:10px 13px; border-radius:10px; font-weight:800; font-size:0.88rem; ${state.orderOk ? 'background:#dcfce7; color:#14532d; border:1.5px solid #22c55e;' : 'background:#fef2f2; color:#991b1b; border:1.5px solid #fca5a5;'}">
            ${state.orderOk ? '🏆 Parfait ! Toutes les étapes de la démonstration sont dans le bon ordre (+30 XP) ! Passe maintenant au mode « ✍️ Rédaction à trous ».' : '⚠️ Certaines étapes en rouge ne sont pas encore à leur place (commence par les hypothèses, puis le théorème, puis les calculs, puis la conclusion).'}
          </div>` : ''}
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn btn-primary" onclick="window.checkRedacOrder()">✓ Vérifier l’ordre</button>
          <button type="button" class="btn btn-secondary" onclick="window.revealRedacSolution()">👁️ Corrigé</button>
          <button type="button" class="btn btn-success" onclick="window.startRedaction('${m.id}', ${state.isStudent}, '${state.targetId}', 'blanks')">✍️ Passer à la rédaction à trous →</button>
        </div>`;
    } else {
      bodyHtml = `
        <div style="font-size:0.84rem; font-weight:700; color:#475569;">✍️ Complète chaque étape intermédiaire de la rédaction (comme sur ta copie de contrôle / Brevet) :</div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${state.cur.steps.map((st, sIdx) => {
            const sRes = state.blankResults && state.blankResults[sIdx];
            const stepOk = sRes && sRes.every(Boolean);
            const stepErr = sRes && !stepOk;
            const renderedLine = st.tpl.replace(/\{(\d+)\}/g, (_, bStr) => {
              const bIdx = Number(bStr);
              const bl = st.blanks[bIdx];
              const key = `${sIdx}_${bIdx}`;
              const val = state.blankVals[key] || '';
              const ok = sRes ? sRes[bIdx] : null;
              const bCol = ok === true ? '#16a34a' : (ok === false ? '#dc2626' : '#6366f1');
              const bgCol = ok === true ? '#dcfce7' : (ok === false ? '#fee2e2' : '#ffffff');
              return `<input type="text" id="redacIn_${key}" value="${esc(val)}" placeholder="${esc(bl.ph || '?')}" autocomplete="off" spellcheck="false" style="width:${bl.w || 76}px; padding:3px 7px; margin:0 2px; border:2px solid ${bCol}; background:${bgCol}; color:#0f172a; border-radius:7px; font-weight:900; font-size:0.9rem; text-align:center;" oninput="window._setRedacBlankVal('${key}', this.value)" onkeydown="if(event.key==='Enter') window.checkRedacBlanks();">`;
            });
            return `
              <div style="display:flex; flex-direction:column; gap:4px; padding:10px 13px; border:1.8px solid ${stepOk ? '#22c55e' : (stepErr ? '#ef4444' : '#cbd5e1')}; border-left:5px solid ${stepOk ? '#16a34a' : (stepErr ? '#dc2626' : '#4f46e5')}; border-radius:11px; background:${stepOk ? '#f0fdf4' : '#ffffff'}; text-align:left;">
                <div style="font-size:0.74rem; font-weight:900; text-transform:uppercase; color:${stepOk ? '#15803d' : '#4338ca'};">${esc(st.tag)} ${stepOk ? '✅' : (stepErr ? '❌' : '')}</div>
                <div style="font-size:0.94rem; font-weight:700; color:#0f172a; line-height:1.75;">${renderedLine}</div>
              </div>`;
          }).join('')}
        </div>
        ${state.blankResults ? `
          <div style="padding:10px 13px; border-radius:10px; font-weight:800; font-size:0.88rem; ${state.blankAllOk ? 'background:#dcfce7; color:#14532d; border:1.5px solid #22c55e;' : 'background:#fffbeb; color:#92400e; border:1.5px solid #fcd34d;'}">
            ${state.blankAllOk ? '🏆 Rédaction modèle 100 % juste (+30 XP) ! C’est exactement la rédaction attendue au contrôle et au Brevet.' : '🔎 Corrige les cases encadrées en rouge puis re-clique sur « ✓ Vérifier ma rédaction » (ou clique sur « 👁️ Corrigé » pour voir le modèle).'}
          </div>` : ''}
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn btn-primary" onclick="window.checkRedacBlanks()">✓ Vérifier ma rédaction</button>
          <button type="button" class="btn btn-secondary" onclick="window.revealRedacSolution()">👁️ Corrigé complet</button>
          <button type="button" class="btn btn-success" onclick="window.startRedaction('${m.id}', ${state.isStudent}, '${state.targetId}', 'blanks')">🎲 Nouvelles valeurs</button>
        </div>`;
    }

    wrap.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <strong style="font-size:0.96rem; color:#1e1b4b;">✍️ Rédaction Guidée pas à pas</strong>
          <select class="auto-select hub-select" style="padding:5px 9px; font-size:0.84rem;" onchange="window.startRedaction(this.value, ${state.isStudent}, '${state.targetId}', '${state.mode}')">
            ${MODELS.map(x => {
              const ok = isModelOk(x.id);
              return `<option value="${x.id}" ${x.id === state.modelId ? 'selected' : ''} ${ok ? '' : 'disabled'}>${ok ? x.icon : '🔒'} ${esc(x.short)}${ok ? '' : ' (bientôt)'}</option>`;
            }).join('')}
          </select>
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn ${state.mode === 'order' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.startRedaction('${m.id}', ${state.isStudent}, '${state.targetId}', 'order')">🧩 1. Ordre des étapes</button>
          <button type="button" class="btn ${state.mode === 'blanks' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.startRedaction('${m.id}', ${state.isStudent}, '${state.targetId}', 'blanks')">✍️ 2. Rédaction à trous</button>
          ${state.solvedCount > 0 ? `<span class="passport-pill" style="background:#dcfce7; color:#166534;">✅ ${state.solvedCount} réussie${state.solvedCount > 1 ? 's' : ''}</span>` : ''}
        </div>
      </div>
      <div id="phRedacEnonceBox" style="background:#eef2ff; border:1.5px solid #c7d2fe; border-left:5px solid #4f46e5; border-radius:11px; padding:11px 14px; text-align:left;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <div style="font-size:0.74rem; font-weight:900; text-transform:uppercase; color:#4338ca;">${m.icon} ${esc(m.title)}</div>
          <button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS && window.PH_TTS.speakElement('#phRedacEnonceBox', this)">🔊 Écouter</button>
        </div>
        <div style="font-size:0.96rem; font-weight:700; color:#0f172a; margin-top:4px;">${state.cur.enonce}</div>
      </div>
      ${bodyHtml}`;
  }

  function openRedactionGuideeTbiModal(modelId) {
    let ov = document.getElementById('redacTbiOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'redacTbiOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:472; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:900px; width:100%; max-height:92vh; overflow:auto; padding:16px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.08rem;">✍️ Atelier TBI — Rédaction Guidée pas à pas (10 modèles 4<sup>e</sup>)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('redacTbiOverlay').style.display='none'">✕</button>
        </div>
        <div id="tbiRedacWrap" style="display:flex; flex-direction:column; gap:11px;"></div>
      </div>`;
    ov.style.display = 'flex';
    startRedaction(modelId || state.modelId, false, 'tbiRedacWrap', 'blanks');
  }

  window._setRedacBlankVal = (k, v) => { state.blankVals[k] = v; };
  window.startRedaction = startRedaction;
  window.moveRedacStep = moveRedacStep;
  window.checkRedacOrder = checkRedacOrder;
  window.checkRedacBlanks = checkRedacBlanks;
  window.revealRedacSolution = revealRedacSolution;
  window.openRedactionGuideeTbiModal = openRedactionGuideeTbiModal;

  // Enregistrement dans la palette Ctrl+K si présente
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_redac_guidee',
      cat: '✍️ Méthode',
      icon: '✍️',
      label: 'Rédaction Guidée pas à pas (10 modèles : Pythagore, Thalès, Cosinus, Fractions, Sciences…)',
      kw: 'redaction guidee pythagore reciproque thales cosinus fractions ecriture scientifique vitesse equation etapes brevet',
      run: () => {
        if (document.getElementById('defisPanel') && typeof window.switchStudentTab === 'function') {
          window.defisSubTab = 'redaction';
          window.switchStudentTab('defis');
        } else {
          openRedactionGuideeTbiModal();
        }
      }
    });
  }
})();
