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
    },
    {
      id: 'cosinus_angle',
      icon: '🧭',
      short: 'Cosinus — Calculer un angle (Arccos)',
      title: 'Cosinus d’un angle aigu — Calculer une mesure d’angle (Arccos)',
      gen() {
        const cases = [
          { adj: 5, hyp: 10, ang: 60 },
          { adj: 4, hyp: 8,  ang: 60 },
          { adj: 6, hyp: 10, ang: 53 },
          { adj: 8, hyp: 10, ang: 37 },
          { adj: 7, hyp: 10, ang: 46 }
        ];
        const c = pick(cases);
        const ratio = fFr(c.adj / c.hyp);
        return {
          enonce: `Soit un triangle <strong>RST</strong> rectangle en <strong>R</strong> tel que <strong>RS = ${c.adj} cm</strong> et <strong>ST = ${c.hyp} cm</strong>. Calculer la mesure de l’angle <strong>RŜT</strong> (arrondie au degré près).`,
          steps: [
            { tag: '1. Hypothèse & Repérage', full: `Dans le triangle RST rectangle en R, [ST] est l’hypoténuse et [RS] est le côté adjacent à l’angle RŜT.`, tpl: `Dans le triangle RST rectangle en {0}, le côté adjacent à RŜT est [{1}] et l’hypoténuse est [ST].`, blanks: [{ ans: 'R', ph: 'R', w: 54 }, { ans: 'RS', alts: ['SR'], ph: 'RS', w: 66 }] },
            { tag: '2. Formule du cosinus', full: `cos(RŜT) = côté adjacent / hypoténuse = RS / ST.`, tpl: `cos(RŜT) = {0} / ST.`, blanks: [{ ans: 'RS', alts: ['SR'], ph: 'adj', w: 66 }] },
            { tag: '3. Substitution', full: `cos(RŜT) = ${c.adj} / ${c.hyp} = ${ratio}.`, tpl: `cos(RŜT) = ${c.adj} / {0} = ${ratio}.`, blanks: [{ ans: String(c.hyp), ph: 'hyp', w: 66 }] },
            { tag: '4. Arccos & Conclusion', full: `Avec la touche Arccos (cos⁻¹) : RŜT = arccos(${ratio}) ≈ ${c.ang}°.`, tpl: `À la calculatrice (Arccos / cos⁻¹) : RŜT ≈ {0}°.`, blanks: [{ ans: String(c.ang), ph: 'angle', w: 72 }] }
          ]
        };
      }
    },
    {
      id: 'volume_pyr',
      icon: '🧊',
      short: 'Volume d’une pyramide (÷ 3)',
      title: 'Calculer le volume d’une pyramide à base rectangulaire (÷ 3)',
      gen() {
        const L = pick([6, 8, 9, 10, 12]);
        const l = pick([3, 4, 5, 6]);
        const h = pick([3, 6, 9, 12]);
        const aireB = L * l;
        const vol = (aireB * h) / 3;
        return {
          enonce: `Une pyramide a pour base un rectangle de <strong>${L} cm</strong> sur <strong>${l} cm</strong> et une hauteur de <strong>${h} cm</strong>. Calculer son <strong>volume</strong> en cm³.`,
          steps: [
            { tag: '1. Aire de la base', full: `La base est un rectangle : Aire_base = ${L} × ${l} = ${aireB} cm².`, tpl: `Aire de la base rectangulaire : A = ${L} × ${l} = {0} cm².`, blanks: [{ ans: String(aireB), ph: 'aire', w: 74 }] },
            { tag: '2. Formule du volume', full: `Volume d’une pyramide : V = (Aire_base × hauteur) ÷ 3.`, tpl: `Pour une pyramide (solide pointu), on divise par {0} : V = (A × h) ÷ 3.`, blanks: [{ ans: '3', ph: '?', w: 56 }] },
            { tag: '3. Calcul', full: `V = (${aireB} × ${h}) ÷ 3 = ${aireB * h} ÷ 3 = ${vol} cm³.`, tpl: `V = (${aireB} × ${h}) ÷ 3 = {0} cm³.`, blanks: [{ ans: String(vol), ph: 'volume', w: 78 }] },
            { tag: '4. Conclusion', full: `Le volume de cette pyramide est exactement de ${vol} cm³.`, tpl: `Phrase réponse : le volume est de {0} cm³.`, blanks: [{ ans: String(vol), ph: 'volume', w: 78 }] }
          ]
        };
      }
    },
    {
      id: 'mediane_etendue',
      icon: '📊',
      short: 'Médiane & Étendue (Stats)',
      title: 'Déterminer la médiane et l’étendue d’une série statistique',
      gen() {
        const sets = [
          { raw: [14, 8, 17, 11, 12], sorted: [8, 11, 12, 14, 17], med: 12, et: 9 },
          { raw: [15, 7, 19, 10, 13], sorted: [7, 10, 13, 15, 19], med: 13, et: 12 },
          { raw: [16, 6, 18, 9, 14, 11, 15], sorted: [6, 9, 11, 14, 15, 16, 18], med: 14, et: 12 },
          { raw: [12, 5, 17, 8, 10], sorted: [5, 8, 10, 12, 17], med: 10, et: 12 }
        ];
        const s = pick(sets);
        const minV = s.sorted[0], maxV = s.sorted[s.sorted.length - 1];
        return {
          enonce: `Voici les notes d’un élève : <strong>${s.raw.join(' ; ')}</strong>. Déterminer la <strong>médiane</strong> et l’<strong>étendue</strong> de cette série.`,
          steps: [
            { tag: '1. Ranger dans l’ordre croissant', full: `On range d’abord les notes dans l’ordre croissant : ${s.sorted.join(' ; ')}.`, tpl: `Ordre croissant : {0} ; … ; {1} (effectif N = ${s.sorted.length}).`, blanks: [{ ans: String(minV), ph: 'min', w: 62 }, { ans: String(maxV), ph: 'max', w: 62 }] },
            { tag: '2. Médiane (valeur centrale)', full: `L’effectif est impair (${s.sorted.length}) : la valeur centrale est la ${Math.ceil(s.sorted.length / 2)}e note, donc Médiane = ${s.med}.`, tpl: `La note exactement au milieu de la série ordonnée est : Médiane = {0}.`, blanks: [{ ans: String(s.med), ph: 'médiane', w: 72 }] },
            { tag: '3. Étendue (Max − Min)', full: `Étendue = valeur max − valeur min = ${maxV} − ${minV} = ${s.et}.`, tpl: `Étendue = ${maxV} − ${minV} = {0}.`, blanks: [{ ans: String(s.et), ph: 'étendue', w: 72 }] },
            { tag: '4. Interprétation', full: `Au moins la moitié des notes sont supérieures ou égales à ${s.med}, et l’écart entre la meilleure et la moins bonne est de ${s.et} points.`, tpl: `Conclusion : la médiane est {0} et l’étendue est ${s.et}.`, blanks: [{ ans: String(s.med), ph: 'médiane', w: 72 }] }
          ]
        };
      }
    },
    {
      id: 'proba_simple',
      icon: '🎲',
      short: 'Probabilité simple (Urne)',
      title: 'Calculer une probabilité simple (équiprobabilité)',
      gen() {
        const cases = [
          { r: 3, b: 5, v: 2, tot: 10, fav: 3, dec: '0,3' },
          { r: 4, b: 3, v: 3, tot: 10, fav: 4, dec: '0,4' },
          { r: 5, b: 8, v: 7, tot: 20, fav: 5, dec: '0,25' },
          { r: 6, b: 9, v: 5, tot: 20, fav: 6, dec: '0,3' }
        ];
        const c = pick(cases);
        return {
          enonce: `Une urne opaque contient <strong>${c.r} boules rouges</strong>, <strong>${c.b} boules bleues</strong> et <strong>${c.v} boules vertes</strong> indiscernables au toucher. Calculer la probabilité de tirer une <strong>boule rouge</strong>.`,
          steps: [
            { tag: '1. Effectif total (issues)', full: `Nombre total de boules : ${c.r} + ${c.b} + ${c.v} = ${c.tot} issues équiprobables.`, tpl: `Nombre total d’issues possibles : ${c.r} + ${c.b} + ${c.v} = {0}.`, blanks: [{ ans: String(c.tot), ph: 'total', w: 68 }] },
            { tag: '2. Formule (Équiprobabilité)', full: `p(Rouge) = (nombre de boules rouges) / (nombre total de boules).`, tpl: `p(Rouge) = {0} / ${c.tot}.`, blanks: [{ ans: String(c.fav), ph: 'fav', w: 66 }] },
            { tag: '3. Calcul décimal / %', full: `p(Rouge) = ${c.fav} / ${c.tot} = ${c.dec} (soit ${Math.round((c.fav / c.tot) * 100)} %).`, tpl: `En écriture décimale : p(Rouge) = {0}.`, blanks: [{ ans: c.dec, alts: [c.dec.replace(',', '.'), `${c.fav}/${c.tot}`], ph: '0,...', w: 76 }] },
            { tag: '4. Conclusion', full: `La probabilité de tirer une boule rouge est ${c.fav}/${c.tot} (soit ${c.dec}).`, tpl: `Phrase réponse : on a une probabilité de {0} de tirer une boule rouge.`, blanks: [{ ans: c.dec, alts: [c.dec.replace(',', '.'), `${c.fav}/${c.tot}`], ph: 'proba', w: 76 }] }
          ]
        };
      }
    },
    {
      id: 'thales_recip',
      icon: '📏',
      short: 'Réciproque / Contraposée de Thalès',
      title: 'Prouver si deux droites sont parallèles (Thalès)',
      gen() {
        const isPar = Math.random() < 0.55;
        const u = rInt(2, 5), v = u + rInt(2, 4), m1 = rInt(1, 2), m2 = rInt(2, 3);
        const am = u * m1, ab = isPar ? v * m1 : (v * m1 + 1), an = u * m2, ac = v * m2;
        const p1 = am * ac, p2 = ab * an;
        return {
          enonce: `Les points <strong>A, M, B</strong> d’une part et <strong>A, N, C</strong> d’autre part sont alignés <strong>dans le même ordre</strong> avec <strong>AM = ${am} cm</strong>, <strong>AB = ${ab} cm</strong>, <strong>AN = ${an} cm</strong> et <strong>AC = ${ac} cm</strong>. Les droites <strong>(MN)</strong> et <strong>(BC)</strong> sont-elles parallèles ?`,
          isPar,
          steps: [
            { tag: '1. D’une part (1er produit en croix)', full: `D’une part : AM × AC = ${am} × ${ac} = ${p1}.`, tpl: `D’une part : AM × AC = ${am} × ${ac} = {0}.`, blanks: [{ ans: String(p1), ph: 'AM×AC', w: 66 }] },
            { tag: '2. D’autre part (2e produit en croix)', full: `D’autre part : AB × AN = ${ab} × ${an} = ${p2}.`, tpl: `D’autre part : AB × AN = ${ab} × ${an} = {0}.`, blanks: [{ ans: String(p2), ph: 'AB×AN', w: 66 }] },
            { tag: '3. Comparaison & Alignement', full: isPar ? `On constate que AM/AB = AN/AC et les points A, M, B et A, N, C sont alignés dans le même ordre.` : `On constate que ${p1} ≠ ${p2}, donc les quotients AM/AB et AN/AC ne sont pas égaux.`, tpl: isPar ? `Les produits en croix sont {0} et les points sont alignés dans le même ordre.` : `Les produits en croix sont {0}, donc AM/AB ≠ AN/AC.`, blanks: [{ ans: isPar ? 'egaux' : 'differents', alts: isPar ? ['égaux', 'identiques'] : ['différents', 'inegaux', 'inégaux'], ph: isPar ? 'égaux' : 'différents', w: 96 }] },
            { tag: '4. Théorème & Conclusion', full: isPar ? `D’après la réciproque du théorème de Thalès, les droites (MN) et (BC) sont parallèles.` : `D’après la contraposée du théorème de Thalès, les droites (MN) et (BC) ne sont pas parallèles.`, tpl: `D’après la {0} du théorème de Thalès, les droites (MN) et (BC) {1} parallèles.`, blanks: [{ ans: isPar ? 'reciproque' : 'contraposee', alts: isPar ? ['réciproque'] : ['contraposée', 'consequence', 'conséquence'], ph: 'réciproque/contraposée', w: 120 }, { ans: isPar ? 'sont' : 'ne sont pas', alts: isPar ? ['sont'] : ['nesontpas'], ph: 'sont / ne sont pas', w: 95 }] }
          ]
        };
      }
    },
    {
      id: 'triangles_egaux',
      icon: '🔺',
      short: 'Triangles égaux (CCC / CAC)',
      title: 'Démontrer que deux triangles sont égaux',
      gen() {
        const useCac = Math.random() < 0.5;
        const l1 = rInt(4, 10), l2 = rInt(5, 11);
        if (useCac) {
          return {
            enonce: `Deux segments <strong>[AB]</strong> et <strong>[CD]</strong> se coupent en leur milieu <strong>O</strong> (OA = OB = ${l1} cm et OC = OD = ${l2} cm). Démontre que les triangles <strong>OAC</strong> et <strong>OBD</strong> sont égaux (donc AC = BD).`,
            cas: 'CAC',
            steps: [
              { tag: '1. Côtés égaux', full: `Dans OAC et OBD, on sait que OA = OB = ${l1} cm et OC = OD = ${l2} cm.`, tpl: `Dans OAC et OBD, on a OA = {0} et OC = {1}.`, blanks: [{ ans: 'OB', ph: 'OB', w: 58 }, { ans: 'OD', ph: 'OD', w: 58 }] },
              { tag: '2. Angle compris', full: `Les angles ∠AOC et ∠BOD sont opposés par le sommet, donc ∠AOC = ∠BOD.`, tpl: `Les angles ∠AOC et ∠BOD sont {0} par le sommet, donc ils ont la même mesure.`, blanks: [{ ans: 'opposes', alts: ['opposés'], ph: 'opposés', w: 90 }] },
              { tag: '3. Propriété (Cas CAC)', full: `Or deux triangles ayant un angle égal compris entre deux côtés deux à deux de même longueur (cas CAC) sont égaux.`, tpl: `Or deux triangles ayant 2 côtés égaux et l’angle compris égal (cas {0}) sont égaux.`, blanks: [{ ans: 'CAC', ph: 'CCC/CAC/ACA', w: 72 }] },
              { tag: '4. Conclusion', full: `Donc les triangles OAC et OBD sont égaux, et leurs côtés homologues vérifient AC = BD.`, tpl: `Donc OAC et OBD sont égaux, et leurs côtés homologues vérifient AC = {0}.`, blanks: [{ ans: 'BD', alts: ['DB'], ph: 'BD', w: 58 }] }
            ]
          };
        }
        return {
          enonce: `Dans un parallélogramme <strong>ABCD</strong> (AB = CD = ${l1} cm et BC = AD = ${l2} cm), on trace la diagonale <strong>[AC]</strong>. Démontre que les triangles <strong>ABC</strong> et <strong>CDA</strong> sont égaux.`,
          cas: 'CCC',
          steps: [
            { tag: '1. Côtés opposés', full: `ABCD est un parallélogramme, donc AB = CD = ${l1} cm et BC = AD = ${l2} cm.`, tpl: `Dans le parallélogramme ABCD, on a AB = {0} et BC = {1}.`, blanks: [{ ans: 'CD', alts: ['DC'], ph: 'CD', w: 58 }, { ans: 'AD', alts: ['DA'], ph: 'AD', w: 58 }] },
            { tag: '2. 3ᵉ égalité cachée', full: `De plus, le segment [AC] est un côté commun aux deux triangles ABC et CDA.`, tpl: `De plus, le segment [{0}] est un côté {1} aux deux triangles.`, blanks: [{ ans: 'AC', alts: ['CA'], ph: 'AC', w: 52 }, { ans: 'commun', ph: 'commun', w: 85 }] },
            { tag: '3. Propriété (Cas CCC)', full: `Or deux triangles ayant leurs 3 côtés deux à deux de même longueur (cas CCC) sont égaux.`, tpl: `Or deux triangles ayant leurs 3 côtés deux à deux égaux (cas {0}) sont égaux.`, blanks: [{ ans: 'CCC', ph: 'CCC/CAC/ACA', w: 72 }] },
            { tag: '4. Conclusion', full: `Donc les triangles ABC et CDA sont égaux (leurs angles homologues ∠B et ∠D sont égaux).`, tpl: `Donc ABC et CDA sont {0} (et ∠B = ∠D).`, blanks: [{ ans: 'egaux', alts: ['égaux', 'superposables'], ph: 'égaux', w: 82 }] }
          ]
        };
      }
    },
    {
      id: 'cercle_circonscrit',
      icon: '⭕',
      short: 'Cercle circonscrit → 90° + Pythagore',
      title: 'Réciproque du cercle circonscrit & Calcul d’un côté',
      gen() {
        const bt = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
        const k = bt[0] === 3 ? rInt(2, 5) : 1;
        const ab = bt[0] * k, ac = bt[1] * k, bc = bt[2] * k;
        const diff = bc * bc - ab * ab;
        return {
          enonce: `Un point <strong>A</strong> appartient au cercle de <strong>diamètre [BC] = ${bc} cm</strong>, avec <strong>AB = ${ab} cm</strong>. Démontre que ABC est rectangle en A puis calcule <strong>AC</strong>.`,
          steps: [
            { tag: '1. Hypothèse (Cercle)', full: `Le triangle ABC est inscrit dans un cercle ayant pour diamètre le côté [BC].`, tpl: `Le triangle ABC est inscrit dans un cercle de {0} [BC].`, blanks: [{ ans: 'diametre', alts: ['diamètre'], ph: 'diamètre', w: 92 }] },
            { tag: '2. Réciproque (Angle droit)', full: `Or tout triangle inscrit dans un cercle dont un côté est un diamètre est rectangle : donc ABC est rectangle en A.`, tpl: `Or un triangle inscrit dans un cercle de diamètre [BC] est {0} en {1}.`, blanks: [{ ans: 'rectangle', ph: 'rectangle', w: 96 }, { ans: 'A', ph: 'A', w: 46 }] },
            { tag: '3. Pythagore', full: `D’après le théorème de Pythagore : AC² = BC² − AB² = ${bc}² − ${ab}² = ${diff}.`, tpl: `D’après Pythagore : AC² = BC² − AB² = ${bc}² − ${ab}² = {0}.`, blanks: [{ ans: String(diff), ph: 'AC²', w: 72 }] },
            { tag: '4. Conclusion', full: `Comme AC > 0, AC = √${diff} = ${ac} cm.`, tpl: `Donc AC = √${diff} = {0} cm.`, blanks: [{ ans: String(ac), ph: 'AC', w: 64 }] }
          ]
        };
      }
    },
    {
      id: 'droite_milieux',
      icon: '📐',
      short: 'Droite des milieux (// et ÷ 2)',
      title: 'Théorème de la droite des milieux',
      gen() {
        const bc = rInt(7, 25), ij = bc / 2;
        return {
          enonce: `Dans un triangle <strong>ABC</strong>, le point <strong>I</strong> est le milieu de <strong>[AB]</strong>, le point <strong>J</strong> est le milieu de <strong>[AC]</strong> et <strong>BC = ${bc} cm</strong>. Démontre que <strong>(IJ) // (BC)</strong> et calcule <strong>IJ</strong>.`,
          steps: [
            { tag: '1. Hypothèses (Les 2 milieux)', full: `Dans le triangle ABC, I est le milieu de [AB] et J est le milieu de [AC].`, tpl: `Dans le triangle ABC, I est le {0} de [AB] et J est le {1} de [AC].`, blanks: [{ ans: 'milieu', ph: 'milieu', w: 78 }, { ans: 'milieu', ph: 'milieu', w: 78 }] },
            { tag: '2. Théorème', full: `D’après le théorème de la droite des milieux :`, tpl: `D’après le théorème de la droite des {0} :`, blanks: [{ ans: 'milieux', ph: 'milieux', w: 84 }] },
            { tag: '3. Parallélisme', full: `La droite (IJ) est parallèle à la droite (BC).`, tpl: `Les droites (IJ) et (BC) sont {0}.`, blanks: [{ ans: 'paralleles', alts: ['parallèles'], ph: 'parallèles', w: 96 }] },
            { tag: '4. Longueur IJ', full: `Et IJ = BC ÷ 2 = ${bc} ÷ 2 = ${fFr(ij)} cm.`, tpl: `Et IJ = BC ÷ {0} = ${bc} ÷ 2 = {1} cm.`, blanks: [{ ans: '2', ph: '2', w: 44 }, { ans: fFr(ij), alts: [String(ij)], ph: 'IJ', w: 66 }] }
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
    solvedCount: 0,
    figClicked: null,
    figOk: false,
    triagePicked: [],
    triageThm: '',
    triageChecked: false,
    triageOk: false
  };


  const GEO_TRIAGE_MODELS = new Set([
    'pyth_hyp', 'pyth_cote', 'pyth_recip', 'thales', 'thales_recip',
    'cosinus', 'cosinus_angle', 'triangles_egaux', 'cercle_circonscrit', 'droite_milieux'
  ]);

  function buildGeometryTriage(modelId, cur) {
    if (!GEO_TRIAGE_MODELS.has(modelId) || !cur) return null;
    const thmList = [
      'Théorème de Pythagore (direct)',
      'Réciproque du théorème de Pythagore',
      'Contraposée du théorème de Pythagore',
      'Théorème de Thalès (direct)',
      'Réciproque du théorème de Thalès',
      'Contraposée du théorème de Thalès',
      'Formule du cosinus (CAH)',
      'Cas d’égalité des triangles (CCC / CAC)',
      'Réciproque du cercle circonscrit + Pythagore',
      'Théorème de la droite des milieux'
    ];
    let items = [], ans = '', explain = '';
    if (modelId === 'pyth_hyp') {
      items = [
        { text: 'Le triangle ABC est rectangle en A', useful: true },
        { text: 'On connaît les deux côtés de l’angle droit AB et AC', useful: true },
        { text: 'On cherche la longueur de l’hypoténuse [BC]', useful: true },
        { text: 'L’angle ∠B mesure environ 53° (donnée superflue)', useful: false, why: 'Avec 2 longueurs connues, Pythagore n’a pas besoin d’angle !' },
        { text: 'La figure est tracée à l’échelle 1/2 sur le cahier', useful: false, why: 'L’échelle du dessin est hors-sujet pour le calcul théorique.' }
      ];
      ans = 'Théorème de Pythagore (direct)';
      explain = 'Triangle rectangle connu + 2 côtés connus → Théorème de Pythagore direct (addition des carrés).';
    } else if (modelId === 'pyth_cote') {
      items = [
        { text: 'Le triangle est rectangle (angle droit connu)', useful: true },
        { text: 'On connaît l’hypoténuse et un côté de l’angle droit', useful: true },
        { text: 'On cherche le 2ᵉ côté de l’angle droit', useful: true },
        { text: 'Le périmètre d’un carré voisin mesure 24 cm', useful: false, why: 'Information totalement hors-sujet (intrus) !' },
        { text: 'La hauteur issue de l’angle droit est tracée en pointillés', useful: false, why: 'Inutile pour appliquer Pythagore sur les 3 côtés.' }
      ];
      ans = 'Théorème de Pythagore (direct)';
      explain = 'Triangle rectangle connu + hypoténuse connue → Théorème de Pythagore direct (soustraction des carrés).';
    } else if (modelId === 'pyth_recip') {
      const isR = /réciproque/i.test(cur.steps.map(s => s.full).join(' '));
      items = [
        { text: 'On connaît les 3 longueurs des côtés du triangle', useful: true },
        { text: 'On ne sait PAS encore si le triangle est rectangle', useful: true },
        { text: 'On repère le plus grand côté pour calculer son carré séparément', useful: true },
        { text: 'Le triangle est colorié en bleu sur la feuille', useful: false, why: 'La couleur est un intrus sans intérêt mathématique.' },
        { text: 'Le milieu d’un côté est nommé I', useful: false, why: 'Inutile pour tester l’égalité de Pythagore.' }
      ];
      ans = isR ? 'Réciproque du théorème de Pythagore' : 'Contraposée du théorème de Pythagore';
      explain = isR ? 'Les 3 côtés vérifient l’égalité (D’une part = D’autre part) → Réciproque de Pythagore.' : 'L’égalité n’est pas vérifiée (D’une part ≠ D’autre part) → Contraposée de Pythagore.';
    } else if (modelId === 'thales') {
      items = [
        { text: 'Les points A, M, B et A, N, C sont alignés', useful: true },
        { text: 'Les droites (MN) et (BC) sont parallèles', useful: true },
        { text: 'On connaît 3 longueurs et on cherche la 4ᵉ', useful: true },
        { text: 'Le triangle ABC est isocèle de sommet A (donnée superflue)', useful: false, why: 'Thalès ne demande pas que le triangle soit isocèle.' },
        { text: 'L’angle ∠A mesure 42°', useful: false, why: 'Aucun angle n’intervient dans le théorème de Thalès.' }
      ];
      ans = 'Théorème de Thalès (direct)';
      explain = 'Alignements + parallélisme connus → Théorème de Thalès direct.';
    } else if (modelId === 'thales_recip') {
      const isP = !!cur.isPar;
      items = [
        { text: 'Les points A, M, B et A, N, C sont alignés dans le même ordre', useful: true },
        { text: 'On connaît les 4 longueurs AM, AB, AN et AC', useful: true },
        { text: 'On veut savoir si (MN) et (BC) sont parallèles', useful: true },
        { text: 'On connaît la longueur du segment [MN] seul', useful: false, why: 'Pour la réciproque, on compare AM/AB et AN/AC (sans MN).' },
        { text: 'La figure a une aire de 18 cm²', useful: false, why: 'L’aire ne sert pas à tester le parallélisme par Thalès.' }
      ];
      ans = isP ? 'Réciproque du théorème de Thalès' : 'Contraposée du théorème de Thalès';
      explain = isP ? 'Quotients égaux + même ordre des points → Réciproque de Thalès.' : 'Quotients différents → Contraposée de Thalès.';
    } else if (modelId === 'cosinus' || modelId === 'cosinus_angle') {
      items = [
        { text: 'Le triangle est rectangle (angle droit identifié)', useful: true },
        { text: 'On identifie l’hypoténuse et le côté adjacent à l’angle aigu', useful: true },
        { text: modelId === 'cosinus' ? 'On connaît un angle aigu et une longueur' : 'On connaît le côté adjacent et l’hypoténuse', useful: true },
        { text: 'On connaît la couleur du rapporteur utilisé', useful: false, why: 'Information intruse !' },
        { text: 'Le côté opposé à l’angle droit s’appelle [DE] dans un autre triangle', useful: false, why: 'Donnée parasite d’une autre figure.' }
      ];
      ans = 'Formule du cosinus (CAH)';
      explain = 'Triangle rectangle + lien entre angle aigu, côté adjacent et hypoténuse → Formule du cosinus (CAH).';
    } else if (modelId === 'triangles_egaux') {
      items = [
        { text: cur.cas === 'CAC' ? 'OA = OB et OC = OD (milieu O commun)' : 'AB = CD et BC = AD (côtés opposés du parallélogramme)', useful: true },
        { text: cur.cas === 'CAC' ? '∠AOC et ∠BOD sont opposés par le sommet (égaux)' : '[AC] est un côté commun aux deux triangles', useful: true },
        { text: 'On réunit 3 égalités formant le cas ' + cur.cas, useful: true },
        { text: 'Les deux triangles ont les mêmes 3 angles sans aucune longueur (AAA)', useful: false, why: 'Piège AAA : les angles seuls ne prouvent PAS l’égalité !' },
        { text: 'Le dessin est orienté vers la droite de la feuille', useful: false, why: 'L’orientation sur la feuille est un intrus.' }
      ];
      ans = 'Cas d’égalité des triangles (CCC / CAC)';
      explain = `On réunit 3 égalités vérifiant le cas ${cur.cas} → les deux triangles sont égaux.`;
    } else if (modelId === 'cercle_circonscrit') {
      items = [
        { text: 'Le point A appartient au cercle de diamètre [BC]', useful: true },
        { text: 'On connaît le diamètre BC et le côté AB', useful: true },
        { text: 'On prouve d’abord que ABC est rectangle en A avant de calculer AC', useful: true },
        { text: 'Le périmètre du cercle vaut π × BC', useful: false, why: 'Inutile pour prouver l’angle droit ni pour calculer AC.' },
        { text: 'Une corde quelconque [EF] mesure 3 cm', useful: false, why: 'Seul le DIAMÈTRE [BC] prouve l’angle droit !' }
      ];
      ans = 'Réciproque du cercle circonscrit + Pythagore';
      explain = 'A sur le cercle de diamètre [BC] → ABC rectangle en A, puis théorème de Pythagore pour calculer AC.';
    } else {
      items = [
        { text: 'I est le milieu du côté [AB]', useful: true },
        { text: 'J est le milieu du côté [AC]', useful: true },
        { text: 'On connaît la longueur du 3ᵉ côté BC', useful: true },
        { text: 'Le triangle ABC a un angle ∠A de 54°', useful: false, why: 'Aucun angle n’est nécessaire pour la droite des milieux.' },
        { text: 'On connaît la longueur du côté AB = 9 cm', useful: false, why: 'IJ dépend uniquement de BC (IJ = BC ÷ 2), pas de AB.' }
      ];
      ans = 'Théorème de la droite des milieux';
      explain = 'Deux milieux dans un triangle → Théorème de la droite des milieux : (IJ) // (BC) et IJ = BC ÷ 2.';
    }
    return { items: shuffleArr(items), thmList, ans, explain };
  }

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
    state.figClicked = null;
    state.figOk = false;
    state.cur.triage = buildGeometryTriage(m.id, state.cur);
    if (state.mode === 'triage' && !state.cur.triage) state.mode = 'blanks';
    state.triagePicked = [];
    state.triageThm = '';
    state.triageChecked = false;
    state.triageOk = false;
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
    if (state.mode === 'triage' && state.cur.triage) {
      const tr = state.cur.triage;
      const picked = new Set(state.triagePicked || []);
      const thmOk = state.triageThm === tr.ans;
      bodyHtml = `
        <div style="font-size:0.85rem; font-weight:800; color:#475569;">🔍 <strong>Tri des données (Utiles vs Intrus) :</strong> coche UNIQUEMENT les 3 informations utiles à la démonstration (ignore les 2 intrus), puis sélectionne le bon théorème.</div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${tr.items.map((it, i) => {
            const isP = picked.has(i);
            const right = (it.useful && isP) || (!it.useful && !isP);
            const stCls = state.triageChecked
              ? (right ? 'border-color:#16a34a; background:#f0fdf4;' : 'border-color:#dc2626; background:#fef2f2;')
              : (isP ? 'border-color:#4f46e5; background:#eef2ff;' : 'border-color:#cbd5e1; background:#ffffff;');
            return `<label style="display:flex; flex-direction:column; gap:3px; padding:9px 12px; border:2px solid; border-radius:11px; cursor:pointer; text-align:left; ${stCls}">
              <span style="display:flex; align-items:center; gap:9px; font-size:0.9rem; font-weight:700; color:#0f172a;">
                <input type="checkbox" ${isP ? 'checked' : ''} onchange="window.toggleRedacTriageItem(${i}, this.checked)">
                <span>${esc(it.text)}</span>
              </span>
              ${state.triageChecked && !right ? `<span style="font-size:0.79rem; font-weight:800; color:#b91c1c; margin-left:24px;">${it.useful ? '❌ Donnée utile oubliée !' : `❌ Intrus coché : ${esc(it.why || 'donnée inutile ici.')}`}</span>` : ''}
            </label>`;
          }).join('')}
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; padding:9px 12px; border:1.6px solid ${state.triageChecked ? (thmOk ? '#16a34a' : '#dc2626') : '#cbd5e1'}; border-radius:11px; background:#ffffff;">
          <strong style="font-size:0.86rem; color:#1e1b4b;">🎯 Théorème à appliquer :</strong>
          <select class="auto-select hub-select" style="flex:1; min-width:220px; padding:5px 9px; font-size:0.84rem;" onchange="window.setRedacTriageThm(this.value)">
            <option value="">Choisir le théorème exact…</option>
            ${tr.thmList.map(t => `<option value="${esc(t)}" ${state.triageThm === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select>
        </div>
        ${state.triageChecked ? `
          <div style="padding:10px 13px; border-radius:10px; font-weight:800; font-size:0.88rem; ${state.triageOk ? 'background:#dcfce7; color:#14532d; border:1.5px solid #22c55e;' : 'background:#fef2f2; color:#991b1b; border:1.5px solid #fca5a5;'}">
            ${state.triageOk ? `🏆 Parfait ! Tu as éliminé tous les intrus et choisi le bon théorème (+30 XP) : ${esc(tr.explain)}` : `🔎 Corrige les éléments en rouge${!thmOk ? ' et vérifie le théorème choisi' : ''} puis valide à nouveau.`}
          </div>` : ''}
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="btn btn-primary" onclick="window.checkRedacTriage()">✓ Vérifier mon tri</button>
          <button type="button" class="btn btn-secondary" onclick="window.revealRedacSolution()">👁️ Corrigé</button>
          <button type="button" class="btn btn-success" onclick="window.startRedaction('${m.id}', ${state.isStudent}, '${state.targetId}', 'blanks')">✍️ Rédiger la démonstration →</button>
        </div>`;
    } else if (state.mode === 'order') {
      state.orderIdx = state.cur.steps.map((_, i) => i);
      state.orderChecked = true;
    } else if (state.mode === 'triage' && state.cur.triage) {
      state.triagePicked = state.cur.triage.items.map((it, i) => it.useful ? i : -1).filter(i => i >= 0);
      state.triageThm = state.cur.triage.ans;
      state.triageChecked = true;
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


  function toggleRedacTriageItem(idx, checked) {
    const set = new Set(state.triagePicked || []);
    if (checked) set.add(idx); else set.delete(idx);
    state.triagePicked = Array.from(set);
    state.triageChecked = false;
  }

  function setRedacTriageThm(val) {
    state.triageThm = val;
    state.triageChecked = false;
  }

  function checkRedacTriage() {
    if (!state.cur || !state.cur.triage) return;
    const tr = state.cur.triage;
    const picked = new Set(state.triagePicked || []);
    let itemsOk = true;
    tr.items.forEach((it, i) => {
      if ((it.useful && !picked.has(i)) || (!it.useful && picked.has(i))) itemsOk = false;
    });
    const thmOk = state.triageThm === tr.ans;
    state.triageChecked = true;
    if (itemsOk && thmOk && !state.triageOk) {
      state.triageOk = true;
      recordRedacSuccess('tri_donnees');
    } else if (!itemsOk || !thmOk) {
      state.triageOk = false;
    }
    renderRedactionUI();
  }

  function renderRedacFigurePreStep(modelId) {
    const isPyth = ['pyth_hyp', 'pyth_cote', 'pyth_recip'].includes(modelId);
    const isThal = modelId === 'thales';
    const isCos  = ['cosinus', 'cosinus_angle'].includes(modelId);
    if (!isPyth && !isThal && !isCos) return '';

    let prompt = '';
    let svgInner = '';
    let expected = '';
    const pick = state.figClicked;

    if (isPyth) {
      expected = 'hyp';
      prompt = '👆 Étape 0 (Sur la figure) : clique sur l’HYPOTÉNUSE (le plus grand côté en face de l’angle droit) !';
      const col = (id) => (pick === id ? (id === expected ? '#16a34a' : '#dc2626') : '#334155');
      svgInner = `
        <polygon points="36,104 216,104 36,24" fill="#eff6ff" stroke="none"/>
        <rect x="36" y="90" width="14" height="14" fill="none" stroke="#1e293b" stroke-width="1.8"/>
        <line x1="36" y1="24" x2="36" y2="104" stroke="${col('c1')}" stroke-width="7" stroke-linecap="round" style="cursor:pointer;" onclick="window._clickRedacFig('c1','hyp')"/>
        <line x1="36" y1="104" x2="216" y2="104" stroke="${col('c2')}" stroke-width="7" stroke-linecap="round" style="cursor:pointer;" onclick="window._clickRedacFig('c2','hyp')"/>
        <line x1="36" y1="24" x2="216" y2="104" stroke="${col('hyp')}" stroke-width="7" stroke-linecap="round" style="cursor:pointer;" onclick="window._clickRedacFig('hyp','hyp')"/>
        <text x="20" y="68" font-size="11.5" font-weight="900" fill="${col('c1')}" text-anchor="end">Côté 1</text>
        <text x="126" y="122" font-size="11.5" font-weight="900" fill="${col('c2')}" text-anchor="middle">Côté 2</text>
        <text x="148" y="54" font-size="11.5" font-weight="900" fill="${col('hyp')}">Grand côté</text>`;
    } else if (isThal) {
      expected = 'par';
      prompt = '👆 Étape 0 (Sur la figure) : clique sur l’une des DEUX DROITES PARALLÈLES qui permettent d’appliquer Thalès !';
      const col = (id) => (pick === id ? (id === expected ? '#16a34a' : '#dc2626') : '#334155');
      svgInner = `
        <polygon points="44,112 224,112 104,18" fill="#f8fafc" stroke="none"/>
        <line x1="104" y1="18" x2="44" y2="112" stroke="${col('s1')}" stroke-width="6" style="cursor:pointer;" onclick="window._clickRedacFig('s1','par')"/>
        <line x1="104" y1="18" x2="224" y2="112" stroke="${col('s2')}" stroke-width="6" style="cursor:pointer;" onclick="window._clickRedacFig('s2','par')"/>
        <line x1="74" y1="65" x2="164" y2="65" stroke="${col('par')}" stroke-width="7" stroke-linecap="round" style="cursor:pointer;" onclick="window._clickRedacFig('par','par')"/>
        <line x1="44" y1="112" x2="224" y2="112" stroke="${col('par')}" stroke-width="7" stroke-linecap="round" style="cursor:pointer;" onclick="window._clickRedacFig('par','par')"/>
        <text x="104" y="13" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">Sommet</text>
        <text x="172" y="69" font-size="11" font-weight="900" fill="${col('par')}">(MN)</text>
        <text x="232" y="116" font-size="11" font-weight="900" fill="${col('par')}">(BC)</text>`;
    } else {
      expected = 'adj';
      prompt = '👆 Étape 0 (Sur la figure) : clique sur le CÔTÉ ADJACENT à l’angle orange â (celui qui touche â sans être l’hypoténuse) !';
      const col = (id) => (pick === id ? (id === expected ? '#16a34a' : '#dc2626') : '#334155');
      svgInner = `
        <polygon points="36,104 216,104 36,24" fill="#eff6ff" stroke="none"/>
        <rect x="36" y="90" width="14" height="14" fill="none" stroke="#1e293b" stroke-width="1.8"/>
        <path d="M 184 104 A 32 32 0 0 1 188 91" fill="none" stroke="#ea580c" stroke-width="3"/>
        <text x="170" y="97" font-size="13" font-weight="900" fill="#ea580c">â</text>
        <line x1="36" y1="24" x2="36" y2="104" stroke="${col('opp')}" stroke-width="7" stroke-linecap="round" style="cursor:pointer;" onclick="window._clickRedacFig('opp','adj')"/>
        <line x1="36" y1="104" x2="216" y2="104" stroke="${col('adj')}" stroke-width="7" stroke-linecap="round" style="cursor:pointer;" onclick="window._clickRedacFig('adj','adj')"/>
        <line x1="36" y1="24" x2="216" y2="104" stroke="${col('hyp')}" stroke-width="7" stroke-linecap="round" style="cursor:pointer;" onclick="window._clickRedacFig('hyp','adj')"/>`;
    }

    const status = state.figOk
      ? '<span style="color:#15803d; font-weight:900;">✅ Bien repéré sur la figure ! Tu peux maintenant rédiger sereinement ci-dessous.</span>'
      : (pick ? '<span style="color:#dc2626; font-weight:900;">❌ Pas ce côté ! Regarde bien l’angle droit / l’angle marqué et réessaie.</span>' : '');

    return `
      <div style="background:${state.figOk ? '#f0fdf4' : '#fffbeb'}; border:1.5px solid ${state.figOk ? '#86efac' : '#fcd34d'}; border-radius:12px; padding:9px 12px; display:flex; flex-direction:column; align-items:center; gap:6px;">
        <div style="font-size:0.8rem; font-weight:900; color:${state.figOk ? '#15803d' : '#92400e'};">${prompt}</div>
        <svg viewBox="0 0 264 132" style="width:100%; max-width:270px; height:auto;">${svgInner}</svg>
        ${status ? `<div style="font-size:0.78rem;">${status}</div>` : ''}
      </div>`;
  }

  window._clickRedacFig = (clicked, expected) => {
    state.figClicked = clicked;
    state.figOk = (clicked === expected);
    renderRedactionUI();
  };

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
        ${state.blankAllOk && typeof window.renderPythThalesCorrectionSvgHtml === 'function'
          ? window.renderPythThalesCorrectionSvgHtml(state.cur.enonce, state.cur.steps.map(s => s.full).join(' '), '', m.title || m.id)
          : ''}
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
          ${state.cur.triage ? `<button type="button" class="btn ${state.mode === 'triage' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.startRedaction('${m.id}', ${state.isStudent}, '${state.targetId}', 'triage')">🔍 1. Trier (Utiles / Intrus)</button>` : ''}
          <button type="button" class="btn ${state.mode === 'order' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.startRedaction('${m.id}', ${state.isStudent}, '${state.targetId}', 'order')">🧩 Ordre des étapes</button>
          <button type="button" class="btn ${state.mode === 'blanks' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.startRedaction('${m.id}', ${state.isStudent}, '${state.targetId}', 'blanks')">✍️ Rédaction à trous</button>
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
      ${renderRedacFigurePreStep(m.id)}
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
          <strong style="font-size:1.08rem;">✍️ Atelier TBI — Rédaction Guidée pas à pas (18 modèles 4<sup>e</sup> + Tri Utiles/Intrus)</strong>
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
  window.toggleRedacTriageItem = toggleRedacTriageItem;
  window.setRedacTriageThm = setRedacTriageThm;
  window.checkRedacTriage = checkRedacTriage;
  window.revealRedacSolution = revealRedacSolution;
  window.openRedactionGuideeTbiModal = openRedactionGuideeTbiModal;

  // Enregistrement dans la palette Ctrl+K si présente
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_redac_guidee',
      cat: '✍️ Méthode',
      icon: '✍️',
      label: 'Rédaction Guidée pas à pas (18 modèles : Pythagore, Thalès, Triangles égaux, Cercle, Tri Utiles/Intrus…)',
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
