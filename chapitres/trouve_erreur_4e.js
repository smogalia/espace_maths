(function () {
  const { frac, sqrt, xVar, fmtFr, fmtSp, randInt, pick, shuffle } = window.MathTools;

  const PRENOMS = [
    'Léo', 'Inès', 'Enzo', 'Chloé', 'Kylian', 'Yanis', 'Sarah', 'Maël',
    'Jade', 'Nolan', 'Sofia', 'Liam', 'Rayan', 'Aïcha', 'Bastien', 'Fatima',
    'Dylan', 'Victor', 'Gabriel', 'Lina', 'Tom', 'Noah', 'Camille', 'Lucas',
    'Manon', 'Théo', 'Zoé'
  ];
  const pickName = () => pick(PRENOMS);

  const ERROR_BANK = [
    // ==================== CH01 : PROPORTIONNALITÉ ====================
    {
      id: 'err_prop_1',
      chapterId: 'produit-en-croix',
      chapterLabel: 'Proportionnalité',
      title: 'Produit en croix inversé',
      generate() {
        const name = pickName();
        const a = pick([2, 3, 4, 5]);
        const mult = pick([2, 3, 4]);
        const b = a * mult + pick([1, 2]);
        const k = pick([2, 3, 4]);
        const c = a * k;
        const ok = b * k;
        const wrong = fmtFr((a * c) / b);
        return {
          studentName: name,
          enonce: `Dans ce tableau de proportionnalité, calculer la valeur de ${xVar()} :
            <table class="flash-mini-table" style="margin:10px auto;"><tr><td>${a}</td><td>${b}</td></tr><tr><td>${c}</td><td>${xVar()}</td></tr></table>`,
          copieHtml: `
            <div>Pour trouver ${xVar()}, je fais le produit en croix :</div>
            <div class="err-line">${xVar()} = ${frac(`${a} × ${c}`, String(b))} = ${frac(String(a * c), String(b))} ≈ <strong>${wrong}</strong></div>`,
          erreurHtml: `${name} a multiplié les deux nombres de la <strong>même colonne</strong> (${a} et ${c}) au lieu de multiplier les deux nombres de la <strong>diagonale complète</strong> (${c} et ${b}). Comme ${b} est plus grand que ${a}, ${xVar()} devait être plus grand que ${c} !`,
          correctionHtml: `
            <div>On multiplie les deux nombres en diagonale puis on divise par le troisième :</div>
            <div class="err-ok-line">${xVar()} = ${frac(`${c} × ${b}`, String(a))} = ${frac(String(c * b), String(a))} = <strong>${ok}</strong></div>`,
          reflexe: `Toujours vérifier l'ordre de grandeur : si la 1re ligne augmente (${a} → ${b}), la 2e ligne doit aussi augmenter (${c} → ${ok}).`
        };
      }
    },
    {
      id: 'err_prop_2',
      chapterId: 'produit-en-croix',
      chapterLabel: 'Proportionnalité',
      title: 'Réduction en pourcentage oubliée',
      generate() {
        const name = pickName();
        const objet = pick(['Un sweat', 'Une paire de baskets', 'Un sac à dos', 'Un casque audio', 'Un jean']);
        const prix = pick([30, 40, 50, 60, 80, 120]);
        const pct = pick([10, 20, 25, 30]);
        const reduc = (prix * pct) / 100;
        const finalPrix = prix - reduc;
        return {
          studentName: name,
          enonce: `${objet} coûte <strong>${prix} €</strong>. Il est soldé à <strong>−${pct} %</strong>. Quel est son nouveau prix ?`,
          copieHtml: `
            <div>Je calcule ${pct} % de ${prix} € :</div>
            <div class="err-line">${frac(`${prix} × ${pct}`, '100')} = <strong>${fmtFr(reduc)} €</strong></div>
            <div>Le nouveau prix est de <strong>${fmtFr(reduc)} €</strong>.</div>`,
          erreurHtml: `${name} a bien calculé le montant de la <strong>réduction</strong> (${fmtFr(reduc)} €), mais a oublié de la <strong>soustraire</strong> au prix initial !`,
          correctionHtml: `
            <div>Montant de la réduction : ${frac(`${prix} × ${pct}`, '100')} = ${fmtFr(reduc)} €.</div>
            <div class="err-ok-line">Nouveau prix : ${prix} − ${fmtFr(reduc)} = <strong>${fmtFr(finalPrix)} €</strong>.</div>`,
          reflexe: `Un pourcentage de réduction donne ce qu'on enlève : il reste toujours une soustraction à faire pour trouver le nouveau prix.`
        };
      }
    },

    // ==================== CH02 : PYTHAGORE ====================
    {
      id: 'err_pyth_1',
      chapterId: 'pythagore',
      chapterLabel: 'Pythagore',
      title: 'Oubli de la racine carrée à la fin',
      generate() {
        const name = pickName();
        const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
        const sq = c * c;
        return {
          studentName: name,
          enonce: `ABC est un triangle rectangle en A tel que AB = ${a} cm et AC = ${b} cm. Calculer la longueur BC.`,
          copieHtml: `
            <div>Le triangle ABC est rectangle en A. D'après le théorème de Pythagore :</div>
            <div class="err-line">BC² = AB² + AC²</div>
            <div class="err-line">BC² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${sq}</div>
            <div class="err-line">Donc <strong>BC = ${sq} cm</strong>.</div>`,
          erreurHtml: `${name} s'est arrêté à <strong>BC² = ${sq}</strong> et a oublié de prendre la <strong>racine carrée</strong> pour passer de BC² à BC. Un côté de ${sq} cm avec des côtés de ${a} cm et ${b} cm est impossible !`,
          correctionHtml: `
            <div>BC² = ${sq}</div>
            <div class="err-ok-line">BC = ${sqrt(String(sq))} = <strong>${c} cm</strong>.</div>`,
          reflexe: `L'égalité de Pythagore donne toujours le carré de la longueur : ne jamais oublier la touche √ à la dernière étape !`
        };
      }
    },
    {
      id: 'err_pyth_2',
      chapterId: 'pythagore',
      chapterLabel: 'Pythagore',
      title: 'Addition au lieu de soustraction (côté de l’angle droit)',
      generate() {
        const name = pickName();
        const [a, b, c] = pick([[5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25]]);
        const wrongSq = c * c + a * a;
        const wrongVal = fmtFr(Number(Math.sqrt(wrongSq).toFixed(1)));
        return {
          studentName: name,
          enonce: `DEF est un triangle rectangle en D tel que l'hypoténuse EF = ${c} cm et DE = ${a} cm. Calculer DF.`,
          copieHtml: `
            <div>Le triangle DEF est rectangle en D. D'après le théorème de Pythagore :</div>
            <div class="err-line">DF² = EF² + DE² = ${c}² + ${a}² = ${c * c} + ${a * a} = ${wrongSq}</div>
            <div class="err-line">DF = ${sqrt(String(wrongSq))} ≈ <strong>${wrongVal} cm</strong>.</div>`,
          erreurHtml: `${name} a mis <strong>DF²</strong> seul à gauche alors que l'hypoténuse est <strong>EF</strong> (en face de l'angle droit D). Résultat absurde : DF (${wrongVal} cm) serait plus grand que l'hypoténuse (${c} cm) !`,
          correctionHtml: `
            <div>L'hypoténuse est [EF], donc : EF² = DE² + DF²</div>
            <div>${c}² = ${a}² + DF² &nbsp;⇒&nbsp; ${c * c} = ${a * a} + DF²</div>
            <div class="err-ok-line">DF² = ${c * c} − ${a * a} = ${b * b} &nbsp;⇒&nbsp; DF = ${sqrt(String(b * b))} = <strong>${b} cm</strong>.</div>`,
          reflexe: `Toujours écrire d'abord « Hypoténuse² = Côté1² + Côté2² » avec les lettres avant de remplacer par les nombres.`
        };
      }
    },
    {
      id: 'err_pyth_3',
      chapterId: 'pythagore',
      chapterLabel: 'Pythagore',
      title: 'Confusion carré (× lui-même) et double (× 2)',
      generate() {
        const name = pickName();
        const a = randInt(4, 9);
        let b = randInt(3, 8);
        while (b === a) b = randInt(3, 8);
        return {
          studentName: name,
          enonce: `Calculer <strong>${a}² + ${b}²</strong>.`,
          copieHtml: `
            <div class="err-line">${a}² + ${b}² = ${a * 2} + ${b * 2} = <strong>${a * 2 + b * 2}</strong></div>`,
          erreurHtml: `${name} a multiplié par 2 (${a} × 2 = ${a * 2} et ${b} × 2 = ${b * 2}) au lieu de multiplier chaque nombre <strong>par lui-même</strong>.`,
          correctionHtml: `
            <div class="err-ok-line">${a}² + ${b}² = (${a} × ${a}) + (${b} × ${b}) = ${a * a} + ${b * b} = <strong>${a * a + b * b}</strong>.</div>`,
          reflexe: `L'exposant 2 signifie « le nombre multiplié par lui-même », jamais « multiplié par 2 ».`
        };
      }
    },

    // ==================== CH03 : NOMBRES RELATIFS ====================
    {
      id: 'err_rel_1',
      chapterId: 'nombres-relatifs',
      chapterLabel: 'Nombres relatifs',
      title: 'Règle des signes appliquée à une addition',
      generate() {
        const name = pickName();
        const a = randInt(3, 9);
        const b = randInt(2, 8);
        return {
          studentName: name,
          enonce: `Calculer : <strong>(−${a}) + (−${b})</strong>`,
          copieHtml: `
            <div>« Moins et moins, ça fait plus ! »</div>
            <div class="err-line">(−${a}) + (−${b}) = <strong>+${a + b}</strong></div>`,
          erreurHtml: `La règle « moins par moins donne plus » ne s'applique qu'à la <strong>multiplication</strong> et la <strong>division</strong> ! Pour une addition, perdre ${a} € puis perdre ${b} €, c'est perdre ${a + b} € au total.`,
          correctionHtml: `
            <div class="err-ok-line">(−${a}) + (−${b}) = <strong>−${a + b}</strong>.</div>`,
          reflexe: `Addition = gains et pertes. Multiplication / division = règle des signes.`
        };
      }
    },
    {
      id: 'err_rel_2',
      chapterId: 'nombres-relatifs',
      chapterLabel: 'Nombres relatifs',
      title: 'Oubli de la priorité de la multiplication',
      generate() {
        const name = pickName();
        const a = randInt(4, 9);
        const b = randInt(2, a - 1);
        const c = randInt(2, 5);
        const wrongStep = -a + b;
        const wrongRes = wrongStep * (-c);
        const okProd = b * (-c);
        const okRes = -a + okProd;
        return {
          studentName: name,
          enonce: `Calculer : <strong>−${a} + ${b} × (−${c})</strong>`,
          copieHtml: `
            <div class="err-line">−${a} + ${b} × (−${c}) = (${wrongStep}) × (−${c}) = <strong>+${wrongRes}</strong></div>`,
          erreurHtml: `${name} a effectué l'addition <strong>−${a} + ${b}</strong> en premier, alors que la <strong>multiplication est prioritaire</strong> sur l'addition !`,
          correctionHtml: `
            <div>On calcule d'abord ${b} × (−${c}) = ${okProd} :</div>
            <div class="err-ok-line">−${a} + ${b} × (−${c}) = −${a} + (${okProd}) = <strong>${okRes}</strong>.</div>`,
          reflexe: `Toujours repérer et souligner les multiplications et divisions avant de commencer à calculer.`
        };
      }
    },

    // ==================== CH04 : FRACTIONS ====================
    {
      id: 'err_frac_1',
      chapterId: 'fractions',
      chapterLabel: 'Fractions',
      title: 'Addition des numérateurs et des dénominateurs',
      generate() {
        const name = pickName();
        const [n1, d1, n2, d2] = pick([
          [2, 3, 1, 4], [1, 3, 2, 5], [3, 4, 1, 5], [1, 2, 2, 3], [2, 5, 1, 4]
        ]);
        const den = d1 * d2;
        const num = n1 * d2 + n2 * d1;
        return {
          studentName: name,
          enonce: `Calculer : <strong>${frac(String(n1), String(d1))} + ${frac(String(n2), String(d2))}</strong>`,
          copieHtml: `
            <div class="err-line">${frac(String(n1), String(d1))} + ${frac(String(n2), String(d2))} = ${frac(`${n1} + ${n2}`, `${d1} + ${d2}`)} = <strong>${frac(String(n1 + n2), String(d1 + d2))}</strong></div>`,
          erreurHtml: `On n'a <strong>jamais</strong> le droit d'additionner les dénominateurs entre eux ! Pour additionner des fractions, elles doivent obligatoirement avoir le <strong>même dénominateur</strong>.`,
          correctionHtml: `
            <div>Dénominateur commun : ${den}.</div>
            <div class="err-ok-line">${frac(`${n1} × ${d2}`, `${d1} × ${d2}`)} + ${frac(`${n2} × ${d1}`, `${d2} × ${d1}`)} = ${frac(String(n1 * d2), String(den))} + ${frac(String(n2 * d1), String(den))} = <strong>${frac(String(num), String(den))}</strong>.</div>`,
          reflexe: `Addition / Soustraction de fractions ⇒ même dénominateur obligatoire (et on ne touche plus au dénominateur ensuite).`
        };
      }
    },
    {
      id: 'err_frac_2',
      chapterId: 'fractions',
      chapterLabel: 'Fractions',
      title: 'Division de fractions : inverse de la mauvaise fraction',
      generate() {
        const name = pickName();
        const [n1, d1, n2, d2] = pick([
          [3, 5, 2, 7], [2, 3, 5, 7], [4, 5, 3, 7], [3, 4, 5, 8], [2, 5, 3, 4]
        ]);
        return {
          studentName: name,
          enonce: `Calculer : <strong>${frac(String(n1), String(d1))} ÷ ${frac(String(n2), String(d2))}</strong>`,
          copieHtml: `
            <div class="err-line">${frac(String(n1), String(d1))} ÷ ${frac(String(n2), String(d2))} = ${frac(String(d1), String(n1))} × ${frac(String(n2), String(d2))} = <strong>${frac(String(d1 * n2), String(n1 * d2))}</strong></div>`,
          erreurHtml: `${name} a inversé la <strong>première</strong> fraction au lieu d'inverser la <strong>deuxième</strong> (celle qui divise) !`,
          correctionHtml: `
            <div>Diviser par un nombre, c'est multiplier par son inverse :</div>
            <div class="err-ok-line">${frac(String(n1), String(d1))} ÷ ${frac(String(n2), String(d2))} = ${frac(String(n1), String(d1))} × ${frac(String(d2), String(n2))} = <strong>${frac(String(n1 * d2), String(d1 * n2))}</strong>.</div>`,
          reflexe: `On garde la 1re fraction, on change ÷ en ×, et on retourne la 2e fraction.`
        };
      }
    },

    // ==================== CH05 : CALCUL LITTÉRAL & ÉQUATIONS ====================
    {
      id: 'err_lit_1',
      chapterId: 'calcul-litteral-equations',
      chapterLabel: 'Calcul littéral',
      title: 'Addition de termes de familles différentes',
      generate() {
        const name = pickName();
        const a = randInt(2, 7);
        const b = randInt(3, 9);
        return {
          studentName: name,
          enonce: `Réduire l'expression : <strong>${a}${xVar()} + ${b}</strong>`,
          copieHtml: `
            <div class="err-line">${a}${xVar()} + ${b} = <strong>${a + b}${xVar()}</strong></div>`,
          erreurHtml: `${name} a additionné des <strong>${xVar()}</strong> avec des <strong>nombres seuls</strong> ! On ne peut pas regrouper ${a}${xVar()} et ${b} (ce sont deux familles différentes).`,
          correctionHtml: `
            <div class="err-ok-line">L'expression <strong>${a}${xVar()} + ${b}</strong> est déjà réduite au maximum !</div>`,
          reflexe: `On regroupe les ${xVar()}² ensemble, les ${xVar()} ensemble et les nombres seuls ensemble, jamais entre eux.`
        };
      }
    },
    {
      id: 'err_lit_2',
      chapterId: 'calcul-litteral-equations',
      chapterLabel: 'Calcul littéral',
      title: 'Oubli de distribuer au second terme',
      generate() {
        const name = pickName();
        const k = randInt(3, 7);
        const b = randInt(2, 8);
        return {
          studentName: name,
          enonce: `Développer : <strong>${k}(${xVar()} + ${b})</strong>`,
          copieHtml: `
            <div class="err-line">${k}(${xVar()} + ${b}) = <strong>${k}${xVar()} + ${b}</strong></div>`,
          erreurHtml: `${name} a multiplié ${k} par ${xVar()}, mais a oublié de multiplier <strong>aussi ${k} par ${b}</strong> !`,
          correctionHtml: `
            <div class="err-ok-line">${k}(${xVar()} + ${b}) = ${k} × ${xVar()} + ${k} × ${b} = <strong>${k}${xVar()} + ${k * b}</strong>.</div>`,
          reflexe: `Dessiner les deux flèches de distributivité au-dessus de la parenthèse pour ne jamais oublier le 2e terme.`
        };
      }
    },
    {
      id: 'err_lit_3',
      chapterId: 'calcul-litteral-equations',
      chapterLabel: 'Équations',
      title: 'Soustraction au lieu de division pour isoler x',
      generate() {
        const name = pickName();
        const a = randInt(3, 7);
        const sol = randInt(4, 9);
        const rhs = a * sol;
        const wrong = rhs - a;
        return {
          studentName: name,
          enonce: `Résoudre l'équation : <strong>${a}${xVar()} = ${rhs}</strong>`,
          copieHtml: `
            <div class="err-line">${xVar()} = ${rhs} − ${a} = <strong>${wrong}</strong></div>`,
          erreurHtml: `Dans <strong>${a}${xVar()}</strong>, le ${a} est <strong>multiplié</strong> par ${xVar()} (${a} × ${xVar()}), pas additionné ! Pour l'éliminer, il faut <strong>diviser</strong> par ${a}.`,
          correctionHtml: `
            <div class="err-ok-line">${a}${xVar()} = ${rhs} &nbsp;⇒&nbsp; ${xVar()} = ${frac(String(rhs), String(a))} = <strong>${sol}</strong>.</div>`,
          reflexe: `Vérification rapide : ${a} × ${sol} = ${rhs} (alors que ${a} × ${wrong} = ${a * wrong} ≠ ${rhs}).`
        };
      }
    },

    // ==================== CH06 : PUISSANCES ====================
    {
      id: 'err_puis_1',
      chapterId: 'puissances',
      chapterLabel: 'Puissances',
      title: 'Signe de (−a)² vs −a²',
      generate() {
        const name = pickName();
        const a = randInt(3, 9);
        return {
          studentName: name,
          enonce: `Calculer : <strong>(−${a})²</strong>`,
          copieHtml: `
            <div class="err-line">(−${a})² = −(${a} × ${a}) = <strong>−${a * a}</strong></div>`,
          erreurHtml: `Comme le signe « − » est <strong>à l'intérieur des parenthèses</strong>, c'est tout le nombre (−${a}) qui est multiplié par lui-même : un nombre négatif fois un nombre négatif donne un résultat <strong>positif</strong> !`,
          correctionHtml: `
            <div class="err-ok-line">(−${a})² = (−${a}) × (−${a}) = <strong>+${a * a}</strong>.</div>`,
          reflexe: `(−${a})² = +${a * a} (parenthèses), alors que −${a}² = −${a * a} (sans parenthèses).`
        };
      }
    },
    {
      id: 'err_puis_2',
      chapterId: 'puissances',
      chapterLabel: 'Puissances',
      title: 'Écriture scientifique avec un nombre ≥ 10',
      generate() {
        const name = pickName();
        const d1 = randInt(2, 9);
        const d2 = randInt(1, 9);
        const zeros = pick([3, 4, 5]);
        const val = (d1 * 10 + d2) * Math.pow(10, zeros);
        return {
          studentName: name,
          enonce: `Donner l'écriture scientifique de <strong>${fmtSp(val)}</strong>.`,
          copieHtml: `
            <div class="err-line">${fmtSp(val)} = <strong>${d1}${d2} × 10<sup>${zeros}</sup></strong></div>`,
          erreurHtml: `L'égalité est vraie, mais ce n'est <strong>pas une écriture scientifique</strong> ! Le nombre devant la puissance de 10 doit être compris entre <strong>1 et 10 exclu</strong> (un seul chiffre non nul avant la virgule).`,
          correctionHtml: `
            <div class="err-ok-line">${fmtSp(val)} = <strong>${d1},${d2} × 10<sup>${zeros + 1}</sup></strong>.</div>`,
          reflexe: `En écriture scientifique : toujours 1 seul chiffre (de 1 à 9) avant la virgule.`
        };
      }
    },

    // ==================== CH07 : THALÈS ====================
    {
      id: 'err_thal_1',
      chapterId: 'thales',
      chapterLabel: 'Thalès',
      title: 'Utilisation du morceau [MB] au lieu du grand côté [AB]',
      generate() {
        const name = pickName();
        const am = pick([2, 3, 4]);
        const k = pick([2, 3]);
        const mb = am * k;
        const ab = am + mb;
        const mn = pick([3, 4, 5]);
        const wrongBc = (mb * mn) / am;
        const okBc = (ab * mn) / am;
        return {
          studentName: name,
          enonce: `Dans le triangle ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). On donne AM = ${am} cm, MB = ${mb} cm et MN = ${mn} cm. Calculer BC.`,
          copieHtml: `
            <div>D'après le théorème de Thalès :</div>
            <div class="err-line">${frac('AM', 'MB')} = ${frac('MN', 'BC')} &nbsp;⇒&nbsp; ${frac(String(am), String(mb))} = ${frac(String(mn), 'BC')}</div>
            <div class="err-line">BC = ${frac(`${mb} × ${mn}`, String(am))} = <strong>${wrongBc} cm</strong>.</div>`,
          erreurHtml: `${name} a écrit <strong>MB</strong> au dénominateur au lieu du grand côté entier <strong>AB</strong> ! Dans Thalès, on compare toujours les côtés du <strong>petit triangle (AMN)</strong> à ceux du <strong>grand triangle (ABC)</strong>.`,
          correctionHtml: `
            <div>Le grand côté mesure AB = AM + MB = ${am} + ${mb} = ${ab} cm.</div>
            <div class="err-ok-line">${frac('AM', 'AB')} = ${frac('MN', 'BC')} &nbsp;⇒&nbsp; ${frac(String(am), String(ab))} = ${frac(String(mn), 'BC')} &nbsp;⇒&nbsp; BC = ${frac(`${ab} × ${mn}`, String(am))} = <strong>${okBc} cm</strong>.</div>`,
          reflexe: `Les 3 quotients de Thalès partent toujours du sommet commun : Petit côté / Grand côté.`
        };
      }
    },

    // ==================== CH08 : STATISTIQUES ====================
    {
      id: 'err_stat_1',
      chapterId: 'statistiques',
      chapterLabel: 'Statistiques',
      title: 'Médiane calculée sans trier la série',
      generate() {
        const name = pickName();
        const sorted = [randInt(6, 9), randInt(10, 11), randInt(12, 13), randInt(14, 16), randInt(17, 20)];
        const med = sorted[2];
        const maxVal = sorted[4];
        // Put maxVal in the middle (index 2) so unsorted middle is clearly wrong
        const unsorted = [sorted[3], sorted[0], maxVal, sorted[1], sorted[2]];
        return {
          studentName: name,
          enonce: `Déterminer la médiane de la série de notes : <strong>${unsorted.join(' ; ')}</strong>.`,
          copieHtml: `
            <div>Il y a 5 valeurs, la valeur du milieu est la 3<sup>e</sup> :</div>
            <div class="err-line">La médiane est <strong>${maxVal}</strong>.</div>`,
          erreurHtml: `${name} a oublié de <strong>ranger les valeurs dans l'ordre croissant</strong> avant de prendre la valeur du milieu ! ${maxVal} est la note maximale, elle ne peut pas être la médiane.`,
          correctionHtml: `
            <div>On trie d'abord : ${sorted[0]} ; ${sorted[1]} ; <strong>${med}</strong> ; ${sorted[3]} ; ${sorted[4]}.</div>
            <div class="err-ok-line">La médiane est <strong>${med}</strong>.</div>`,
          reflexe: `Réflexe n°1 pour la médiane : TOUJOURS classer la série du plus petit au plus grand.`
        };
      }
    },

    // ==================== CH09 : PROBABILITÉS ====================
    {
      id: 'err_prob_1',
      chapterId: 'probabilites',
      chapterLabel: 'Probabilités',
      title: 'Probabilité supérieure à 1',
      generate() {
        const name = pickName();
        const r = randInt(2, 4);
        const b = r + randInt(2, 4);
        const tot = r + b;
        const wrongDec = fmtFr(Number((b / r).toFixed(2)));
        return {
          studentName: name,
          enonce: `Un sac contient ${r} billes rouges et ${b} billes bleues. Quelle est la probabilité de tirer une bille rouge ?`,
          copieHtml: `
            <div>Il y a ${r} rouges et ${b} bleues :</div>
            <div class="err-line">P(rouge) = <strong>${frac(String(b), String(r))}</strong> ≈ ${wrongDec}</div>`,
          erreurHtml: `Deux erreurs : ${name} a inversé la fraction (résultat > 1, impossible pour une probabilité !) et a mis le nombre de billes bleues au lieu du <strong>nombre total de billes</strong> (${r} + ${b} = ${tot}).`,
          correctionHtml: `
            <div>Nombre total de billes : ${r} + ${b} = ${tot}.</div>
            <div class="err-ok-line">P(rouge) = <strong>${frac(String(r), String(tot))}</strong>.</div>`,
          reflexe: `Une probabilité est toujours comprise entre 0 et 1, avec le TOTAL au dénominateur.`
        };
      }
    },

    // ==================== CH10 : ESPACE & VOLUMES ====================
    {
      id: 'err_vol_1',
      chapterId: 'espace-volumes',
      chapterLabel: 'Espace & Volumes',
      title: 'Oubli de diviser par 3 pour le volume d’une pyramide',
      generate() {
        const name = pickName();
        const c = pick([3, 6, 9]);
        const h = randInt(4, 8);
        const aire = c * c;
        const wrongV = aire * h;
        const okV = wrongV / 3;
        return {
          studentName: name,
          enonce: `Calculer le volume d'une pyramide à base carrée de côté ${c} cm et de hauteur ${h} cm.`,
          copieHtml: `
            <div>Aire de la base = ${c} × ${c} = ${aire} cm².</div>
            <div class="err-line">Volume = ${aire} × ${h} = <strong>${wrongV} cm³</strong>.</div>`,
          erreurHtml: `${name} a calculé le volume d'un <strong>pavé droit</strong> (Aire × hauteur) et a oublié la division par <strong>3</strong> propre aux solides pointus (pyramide et cône).`,
          correctionHtml: `
            <div class="err-ok-line">V = ${frac('Aire de la base × hauteur', '3')} = ${frac(`${aire} × ${h}`, '3')} = <strong>${okV} cm³</strong>.</div>`,
          reflexe: `Solide « pointu » (pyramide ou cône) ⇒ toujours diviser par 3 !`
        };
      }
    },

    // ==================== CH11 : COSINUS ====================
    {
      id: 'err_cos_1',
      chapterId: 'cosinus',
      chapterLabel: 'Cosinus',
      title: 'Confusion entre côté adjacent et côté opposé',
      generate() {
        const name = pickName();
        const angle = pick([30, 35, 40, 50, 55, 60]);
        const hyp = pick([8, 10, 12, 14]);
        const ab = fmtFr(Number((hyp * Math.cos(angle * Math.PI / 180)).toFixed(1)));
        return {
          studentName: name,
          enonce: `Dans un triangle ABC rectangle en A, on connaît l'angle B̂ = ${angle}° et l'hypoténuse BC = ${hyp} cm. On veut calculer AB.`,
          copieHtml: `
            <div>Dans le triangle ABC rectangle en A :</div>
            <div class="err-line">cos(${angle}°) = ${frac('AC', 'BC')} = ${frac('AC', String(hyp))}</div>`,
          erreurHtml: `Le côté <strong>[AC]</strong> est en face de l'angle B̂ (côté opposé) ! Le côté <strong>adjacent</strong> à l'angle B̂ est <strong>[AB]</strong> (celui qui touche l'angle B̂ et l'angle droit A).`,
          correctionHtml: `
            <div class="err-ok-line">cos(${angle}°) = ${frac('AB', 'BC')} = ${frac('AB', String(hyp))} &nbsp;⇒&nbsp; AB = ${hyp} × cos(${angle}°) ≈ <strong>${ab} cm</strong>.</div>`,
          reflexe: `Cosinus = Adjacent / Hypoténuse. Le côté adjacent « touche » l'angle aigu et l'angle droit.`
        };
      }
    },

    // ==================== CH12 : TRANSFORMATIONS ====================
    {
      id: 'err_trans_1',
      chapterId: 'transformations',
      chapterLabel: 'Transformations',
      title: 'Confusion sens horaire / antihoraire (rotation)',
      generate() {
        const name = pickName();
        const angle = pick([45, 60, 90, 120]);
        const sens = pick(['antihoraire', 'horaire']);
        const isAnti = sens === 'antihoraire';
        return {
          studentName: name,
          enonce: `On fait tourner un drapeau de <strong>${angle}° dans le sens ${sens}</strong> autour du point O.`,
          copieHtml: `
            <div class="err-line">Je fais tourner la figure ${isAnti ? 'dans le sens des aiguilles d’une montre (vers la droite)' : 'dans le sens contraire des aiguilles d’une montre (vers la gauche)'}.</div>`,
          erreurHtml: isAnti
            ? `Le sens <strong>antihoraire</strong> est le sens <strong>inverse</strong> des aiguilles d'une montre (comme le préfixe « anti- » l'indique).`
            : `Le sens <strong>horaire</strong> est le sens des <strong>aiguilles d'une montre</strong> (comme les heures sur une horloge).`,
          correctionHtml: `
            <div class="err-ok-line">${isAnti ? 'Sens antihoraire = sens contraire des aiguilles d’une montre (vers la gauche en partant du haut).' : 'Sens horaire = sens des aiguilles d’une montre (vers la droite en partant du haut).'}</div>`,
          reflexe: `Horaire = aiguilles d'une montre. Antihoraire = sens contraire.`
        };
      }
    },

    // ==================== CH13 : GRANDEURS COMPOSÉES ====================
    {
      id: 'err_vit_1',
      chapterId: 'grandeurs-composees',
      chapterLabel: 'Vitesse & Durées',
      title: 'Minutes écrites en dixièmes d’heure (1 h 30 ≠ 1,3 h)',
      generate() {
        const name = pickName();
        const v = pick([60, 80, 100, 120]);
        const h = pick([1, 2]);
        const [min, decOk, decWrong] = pick([[30, 0.5, 0.3], [15, 0.25, 0.15], [45, 0.75, 0.45]]);
        const tOk = h + decOk;
        const tWrong = h + decWrong;
        return {
          studentName: name,
          enonce: `Une voiture roule à <strong>${v} km/h</strong> pendant <strong>${h} h ${min} min</strong>. Quelle distance parcourt-elle ?`,
          copieHtml: `
            <div>${h} h ${min} min = ${fmtFr(tWrong)} h</div>
            <div class="err-line">d = ${v} × ${fmtFr(tWrong)} = <strong>${fmtFr(v * tWrong)} km</strong>.</div>`,
          erreurHtml: `Attention au piège classique ! Une heure compte <strong>60 minutes</strong>, pas 100 ! Donc ${min} min = ${frac(String(min), '60')} h = <strong>${fmtFr(decOk)} h</strong> (et pas ${fmtFr(decWrong)} h).`,
          correctionHtml: `
            <div>${h} h ${min} min = ${fmtFr(tOk)} h.</div>
            <div class="err-ok-line">d = ${v} × ${fmtFr(tOk)} = <strong>${fmtFr(v * tOk)} km</strong>.</div>`,
          reflexe: `Pour convertir des minutes en heures décimales, on divise par 60 : 30 min = 0,5 h ; 15 min = 0,25 h ; 45 min = 0,75 h.`
        };
      }
    },

    // ==================== CH14 : ARITHMÉTIQUE ====================
    {
      id: 'err_arith_1',
      chapterId: 'arithmetique',
      chapterLabel: 'Arithmétique',
      title: 'Décomposition incomplète avec un nombre non premier',
      generate() {
        const name = pickName();
        const [n, p, comp, f1, f2, finalExpr] = pick([
          [18, 2, 9, 3, 3, '2 × 3²'],
          [20, 5, 4, 2, 2, '2² × 5'],
          [28, 7, 4, 2, 2, '2² × 7'],
          [45, 5, 9, 3, 3, '3² × 5'],
          [30, 5, 6, 2, 3, '2 × 3 × 5']
        ]);
        return {
          studentName: name,
          enonce: `Décomposer <strong>${n}</strong> en produit de facteurs premiers.`,
          copieHtml: `
            <div class="err-line">${n} = <strong>${p} × ${comp}</strong></div>`,
          erreurHtml: `<strong>${comp} n'est pas un nombre premier</strong> car ${comp} = ${f1} × ${f2}. La décomposition n'est pas terminée !`,
          correctionHtml: `
            <div class="err-ok-line">${n} = ${p} × ${f1} × ${f2} = <strong>${finalExpr}</strong>.</div>`,
          reflexe: `Vérifier que chaque facteur de la décomposition appartient bien à la liste : 2, 3, 5, 7, 11, 13…`
        };
      }
    },

    // ==================== CH15 : TRIANGLES ÉGAUX ====================
    {
      id: 'err_tri_1',
      chapterId: 'triangles-egaux',
      chapterLabel: 'Triangles égaux',
      title: 'Confondre « mêmes angles » et « triangles égaux »',
      generate() {
        const name = pickName();
        const [a1, a2, a3] = pick([[50, 60, 70], [40, 60, 80], [30, 60, 90], [45, 55, 80]]);
        return {
          studentName: name,
          enonce: `Les triangles ABC et DEF ont tous les deux des angles de ${a1}°, ${a2}° et ${a3}°. Sont-ils forcément égaux ?`,
          copieHtml: `
            <div class="err-line">Oui, ils ont les trois mêmes angles donc ils sont égaux !</div>`,
          erreurHtml: `Deux triangles peuvent avoir les mêmes angles mais des <strong>tailles différentes</strong> (un petit et un agrandissement). Il faut au moins <strong>une longueur de côté égale</strong> !`,
          correctionHtml: `
            <div class="err-ok-line">Non, ils ne sont pas forcément égaux (ils sont seulement semblables). Il faut vérifier au moins un côté égal (CCC, CAC ou ACA).</div>`,
          reflexe: `3 angles égaux ne suffisent jamais pour prouver que deux triangles sont superposables.`
        };
      }
    },

    // ==================== CH16 : NOTION DE FONCTION ====================
    {
      id: 'err_fonc_1',
      chapterId: 'notion-fonction',
      chapterLabel: 'Fonctions',
      title: 'Confondre image et antécédent',
      generate() {
        const name = pickName();
        const a = randInt(2, 4);
        const b = randInt(1, 5);
        const x = randInt(2, 6);
        const y = a * x + b;
        return {
          studentName: name,
          enonce: `Soit la fonction f(${xVar()}) = ${a}${xVar()} + ${b}. On sait que <strong>f(${x}) = ${y}</strong>. Quelle est l'image de ${x} ?`,
          copieHtml: `
            <div class="err-line">L'image de ${x} est <strong>${x}</strong>, et l'antécédent est <strong>${y}</strong>.</div>`,
          erreurHtml: `${name} a inversé ! Le nombre qu'on <strong>entre</strong> dans la fonction (dans la parenthèse : ${x}) est l'<strong>antécédent</strong>, et le résultat qui en <strong>sort</strong> (${y}) est l'<strong>image</strong>.`,
          correctionHtml: `
            <div class="err-ok-line">Dans f(${x}) = ${y} : <strong>${y}</strong> est l'image de ${x}, et <strong>${x}</strong> est un antécédent de ${y}.</div>`,
          reflexe: `f(antécédent) = image. « Antécédent » commence comme « Avant » (à l'entrée).`
        };
      }
    },

    // ==================== CH17 : MILIEUX & CERCLE CIRCONSCRIT ====================
    {
      id: 'err_mil_1',
      chapterId: 'milieux-cercle-circonscrit',
      chapterLabel: 'Milieux & Cercle',
      title: 'Oublier que le rayon est la moitié de l’hypoténuse',
      generate() {
        const name = pickName();
        const hyp = pick([6, 8, 10, 12, 14, 16]);
        const r = hyp / 2;
        return {
          studentName: name,
          enonce: `ABC est un triangle rectangle en A avec BC = ${hyp} cm. Quel est le rayon de son cercle circonscrit ?`,
          copieHtml: `
            <div>Le cercle circonscrit a pour rayon l'hypoténuse [BC] :</div>
            <div class="err-line">Le rayon mesure <strong>${hyp} cm</strong>.</div>`,
          erreurHtml: `L'hypoténuse [BC] est le <strong>diamètre</strong> du cercle circonscrit, pas son rayon !`,
          correctionHtml: `
            <div class="err-ok-line">Le diamètre mesure ${hyp} cm, donc le rayon mesure ${frac(String(hyp), '2')} = <strong>${r} cm</strong>.</div>`,
          reflexe: `Triangle rectangle ⇒ Hypoténuse = Diamètre du cercle circonscrit (Rayon = Hypoténuse ÷ 2).`
        };
      }
    },

    // ==================== CH18 : SCRATCH ====================
    {
      id: 'err_scr_1',
      chapterId: 'pensee-informatique-scratch',
      chapterLabel: 'Scratch',
      title: 'Confondre angle intérieur et angle de rotation Scratch',
      generate() {
        const name = pickName();
        const [poly, n, intAng, extAng] = pick([
          ['un triangle équilatéral', 3, 60, 120],
          ['un hexagone régulier', 6, 120, 60],
          ['un pentagone régulier', 5, 108, 72]
        ]);
        return {
          studentName: name,
          enonce: `Pour tracer <strong>${poly}</strong> (angles intérieurs de ${intAng}°) avec Scratch, quel angle mettre dans le bloc « tourner de … degrés » ?`,
          copieHtml: `
            <div class="err-line">Répéter ${n} fois : avancer de 100 pas, puis <strong>tourner de ${intAng} degrés</strong>.</div>`,
          erreurHtml: `Le lutin tourne de l'<strong>angle extérieur</strong> (le supplément à 180°), pas de l'angle intérieur !`,
          correctionHtml: `
            <div class="err-ok-line">180° − ${intAng}° = <strong>${extAng}°</strong> (et ${n} × ${extAng}° = 360° pour faire un tour complet).</div>`,
          reflexe: `Dans Scratch, pour un polygone régulier à n côtés : angle de rotation = 360° ÷ n.`
        };
      }
    },

    // ==================== CH19 : MODÈLES EN BARRES ====================
    {
      id: 'err_bar_1',
      chapterId: 'modeles-en-barres',
      chapterLabel: 'Modèles en barres',
      title: 'Diviser par le nombre de parts avant d’enlever le surplus',
      generate() {
        const name = pickName();
        const sam = pick([15, 20, 25, 30, 35]);
        const diff = pick([6, 8, 10, 12, 14]);
        const lea = sam + diff;
        const tot = sam + lea;
        const half = tot / 2;
        return {
          studentName: name,
          enonce: `Léa et Sam ont <strong>${tot} €</strong> à eux deux. Léa a <strong>${diff} € de plus</strong> que Sam. Combien a Sam ?`,
          copieHtml: `
            <div>Je partage ${tot} € en 2 : ${tot} ÷ 2 = ${half} €.</div>
            <div class="err-line">Sam a <strong>${half} €</strong> et Léa a ${half} + ${diff} = <strong>${half + diff} €</strong>.</div>`,
          erreurHtml: `Si Sam a ${half} € et Léa ${half + diff} €, le total fait <strong>${tot + diff} €</strong> et non ${tot} € ! Il faut d'abord <strong>retirer les ${diff} € de surplus</strong> avant de partager en 2 parts égales.`,
          correctionHtml: `
            <div>On retire d'abord le surplus : ${tot} − ${diff} = ${tot - diff} € (pour 2 parts égales).</div>
            <div class="err-ok-line">Sam a ${tot - diff} ÷ 2 = <strong>${sam} €</strong>, et Léa a ${sam} + ${diff} = <strong>${lea} €</strong> (vérif : ${sam} + ${lea} = ${tot} €).</div>`,
          reflexe: `Toujours vérifier la somme finale avec l'énoncé !`
        };
      }
    },

    // ==================== AJOUTS BO 2026 (v114) : +3 COPIES CLASSIQUES ====================
    {
      id: 'err_prop_3',
      chapterId: 'produit-en-croix',
      chapterLabel: 'Proportionnalité',
      title: 'Deux baisses successives additionnées (Soldes −20 % puis −10 %)',
      generate() {
        const name = pickName();
        const cfg = pick([
          { p: 100, t1: 20, t2: 10 },
          { p: 100, t1: 30, t2: 10 },
          { p: 200, t1: 20, t2: 25 },
          { p: 80,  t1: 25, t2: 20 }
        ]);
        const c1 = 1 - cfg.t1 / 100, c2 = 1 - cfg.t2 / 100;
        const p1 = Math.round(cfg.p * c1 * 100) / 100;
        const pOk = Math.round(p1 * c2 * 100) / 100;
        const sumT = cfg.t1 + cfg.t2;
        const pWrong = Math.round(cfg.p * (1 - sumT / 100) * 100) / 100;
        const realDrop = Math.round((1 - c1 * c2) * 1000) / 10;
        return {
          studentName: name,
          enonce: `Un article à <strong>${cfg.p} €</strong> subit une baisse de <strong>${cfg.t1} %</strong>, puis une seconde baisse de <strong>${cfg.t2} %</strong>. Quel est le prix final ?`,
          copieHtml: `
            <div>J'additionne les deux baisses : ${cfg.t1} % + ${cfg.t2} % = ${sumT} %.</div>
            <div class="err-line">Prix final = ${cfg.p} × ${fmtFr(1 - sumT / 100)} = <strong>${fmtFr(pWrong)} €</strong></div>`,
          erreurHtml: `${name} a <strong>additionné les deux pourcentages</strong> ! Or la 2<sup>e</sup> baisse de ${cfg.t2} % ne s'applique pas sur ${cfg.p} €, mais sur le <strong>nouveau prix (${fmtFr(p1)} €)</strong>.`,
          correctionHtml: `
            <div>On multiplie les deux coefficients multiplicateurs :</div>
            <div class="err-ok-line">Prix final = ${cfg.p} × ${fmtFr(c1)} × ${fmtFr(c2)} = ${fmtFr(p1)} × ${fmtFr(c2)} = <strong>${fmtFr(pOk)} €</strong> (baisse réelle : ${fmtFr(realDrop)} %)</div>`,
          reflexe: `On n'additionne JAMAIS deux pourcentages d'évolution successifs : on multiplie les coefficients multiplicateurs !`
        };
      }
    },
    {
      id: 'err_lit_4',
      chapterId: 'calcul-litteral-equations',
      chapterLabel: 'Calcul littéral & Équations',
      title: 'Factorisation : oubli du terme « 1 »',
      generate() {
        const name = pickName();
        const k = pick([3, 4, 5, 6, 7]);
        const a = pick([2, 3, 4]);
        return {
          studentName: name,
          enonce: `Factoriser au maximum l'expression <strong>A = ${k * a}${xVar()} + ${k}</strong>.`,
          copieHtml: `
            <div>Le facteur commun est ${k}, donc je mets ${k} devant la parenthèse :</div>
            <div class="err-line">A = ${k}(${a}${xVar()})</div>`,
          erreurHtml: `En redéveloppant la réponse de ${name}, on obtient ${k} × ${a}${xVar()} = <strong>${k * a}${xVar()}</strong> : le « <strong>+ ${k}</strong> » a complètement disparu ! Quand on factorise un terme entier, il reste toujours <strong>1</strong> (car ${k} = ${k} × 1).`,
          correctionHtml: `
            <div>A = <strong>${k}</strong> × ${a}${xVar()} + <strong>${k}</strong> × <strong>1</strong></div>
            <div class="err-ok-line">A = <strong>${k}(${a}${xVar()} + 1)</strong></div>`,
          reflexe: `Toujours redévelopper mentalement sa factorisation : ${k} × ${a}${xVar()} + ${k} × 1 = ${k * a}${xVar()} + ${k} ✓.`
        };
      }
    },
    {
      id: 'err_stat_2',
      chapterId: 'statistiques',
      chapterLabel: 'Statistiques',
      title: 'Moyenne pondérée divisée par le nombre de colonnes',
      generate() {
        const name = pickName();
        const cfg = pick([
          { v: [8, 12, 16], e: [2, 5, 3] },
          { v: [10, 12, 16], e: [3, 4, 3] },
          { v: [8, 12, 14], e: [2, 4, 4] },
          { v: [10, 14, 16], e: [4, 2, 4] }
        ]);
        const sumV = cfg.v[0] * cfg.e[0] + cfg.v[1] * cfg.e[1] + cfg.v[2] * cfg.e[2];
        const effTot = cfg.e[0] + cfg.e[1] + cfg.e[2];
        const wrongAvg = fmtFr(Math.round((sumV / 3) * 10) / 10);
        const okAvg = fmtFr(sumV / effTot);
        return {
          studentName: name,
          enonce: `Calculer la moyenne des notes de ce tableau :
            <table class="flash-mini-table" style="margin:8px auto;">
              <tr><th>Note</th><td>${cfg.v[0]}</td><td>${cfg.v[1]}</td><td>${cfg.v[2]}</td></tr>
              <tr><th>Effectif</th><td>${cfg.e[0]}</td><td>${cfg.e[1]}</td><td>${cfg.e[2]}</td></tr>
            </table>`,
          copieHtml: `
            <div>Moyenne = ${frac(`${cfg.v[0]}×${cfg.e[0]} + ${cfg.v[1]}×${cfg.e[1]} + ${cfg.v[2]}×${cfg.e[2]}`, '3')} = ${frac(String(sumV), '3')}</div>
            <div class="err-line">Moyenne ≈ <strong>${wrongAvg} / 20</strong></div>`,
          erreurHtml: `${name} a divisé par <strong>3</strong> (le nombre de colonnes) au lieu de diviser par l'<strong>effectif total (${cfg.e.join(' + ')} = ${effTot} élèves)</strong> ! Une moyenne sur 20 ne peut d'ailleurs jamais dépasser 20 !`,
          correctionHtml: `
            <div>Effectif total : ${cfg.e.join(' + ')} = <strong>${effTot}</strong>.</div>
            <div class="err-ok-line">Moyenne = ${frac(String(sumV), String(effTot))} = <strong>${okAvg} / 20</strong></div>`,
          reflexe: `Pour une moyenne pondérée, on divise TOUJOURS par l'effectif total, et on vérifie que la moyenne est comprise entre la plus petite et la plus grande note !`
        };
      }
    },
    // ==================== AJOUTS v129 : +14 COPIES (44 AU TOTAL — ≥ 2 PAR CHAPITRE) ====================
    {
      id: 'err_thales_2',
      chapterId: 'thales',
      chapterLabel: 'Théorème de Thalès',
      title: 'Rapports inversés (Grand/Petit vs Petit/Grand)',
      generate() {
        const name = pickName();
        const am = 3, ab = 9, bc = 12, mnOk = 4;
        return {
          studentName: name,
          enonce: `Dans le triangle ABC, (MN) // (BC) avec AM = ${am} cm, AB = ${ab} cm et BC = ${bc} cm. Calculer MN.`,
          copieHtml: `
            <div>D'après Thalès : ${frac('AM', 'AB')} = ${frac('BC', 'MN')} donc ${frac(String(am), String(ab))} = ${frac(String(bc), 'MN')}</div>
            <div class="err-line">MN = ${frac(`${ab} × ${bc}`, String(am))} = <strong>36 cm</strong></div>`,
          erreurHtml: `${name} a inversé le second rapport (${frac('BC', 'MN')} au lieu de ${frac('MN', 'BC')}) ! Résultat absurde : le petit côté MN (36 cm) serait 3 fois plus grand que BC (12 cm) !`,
          correctionHtml: `
            <div>On met toujours le <strong>petit triangle en haut</strong> et le <strong>grand en bas</strong> :</div>
            <div class="err-ok-line">${frac('AM', 'AB')} = ${frac('MN', 'BC')} ⇒ ${frac(String(am), String(ab))} = ${frac('MN', String(bc))} ⇒ MN = ${frac(`${am} × ${bc}`, String(ab))} = <strong>${mnOk} cm</strong></div>`,
          reflexe: `Toujours vérifier l'ordre de grandeur : MN est dans le petit triangle donc MN < BC !`
        };
      }
    },
    {
      id: 'err_proba_2',
      chapterId: 'probabilites',
      chapterLabel: 'Probabilités',
      title: 'Probabilité supérieure à 1 (addition de probabilités)',
      generate() {
        const name = pickName();
        const r = pick([4, 5, 6]), b = pick([2, 3]);
        return {
          studentName: name,
          enonce: `Une urne contient ${r} billes rouges et ${b} billes bleues. Quelle est la probabilité de tirer une bille rouge ?`,
          copieHtml: `
            <div>Il y a ${r} billes rouges et ${b} bleues :</div>
            <div class="err-line">P(Rouge) = ${frac(String(r), String(b))} = <strong>${fmtFr(Math.round((r / b) * 100) / 100)}</strong></div>`,
          erreurHtml: `${name} a divisé par le nombre de billes bleues (${b}) au lieu du <strong>nombre total de billes (${r} + ${b} = ${r + b})</strong> ! Une probabilité ne peut JAMAIS dépasser 1 !`,
          correctionHtml: `
            <div>Nombre total d'issues : ${r} + ${b} = <strong>${r + b}</strong>.</div>
            <div class="err-ok-line">P(Rouge) = <strong>${frac(String(r), String(r + b))}</strong> (compris entre 0 et 1 ✓).</div>`,
          reflexe: `Une probabilité est TOUJOURS comprise entre 0 et 1 : dénominateur = effectif TOTAL !`
        };
      }
    },
    {
      id: 'err_vol_2',
      chapterId: 'espace-volumes',
      chapterLabel: 'Espace & Volumes',
      title: 'Oubli de diviser par 3 (Volume d’une pyramide)',
      generate() {
        const name = pickName();
        const c = pick([4, 5, 6]), h = pick([6, 9]);
        const aire = c * c, wrong = aire * h, ok = wrong / 3;
        return {
          studentName: name,
          enonce: `Calculer le volume d'une pyramide à base carrée de côté ${c} cm et de hauteur ${h} cm.`,
          copieHtml: `
            <div>Aire de la base = ${c} × ${c} = ${aire} cm².</div>
            <div class="err-line">Volume = Aire × hauteur = ${aire} × ${h} = <strong>${wrong} cm³</strong></div>`,
          erreurHtml: `${name} a calculé le volume d'un <strong>pavé droit</strong> ! Pour un solide pointu (pyramide ou cône), il faut toujours <strong>diviser par 3</strong> !`,
          correctionHtml: `
            <div>V = ${frac('Aire de la base × hauteur', '3')}</div>
            <div class="err-ok-line">V = ${frac(`${aire} × ${h}`, '3')} = <strong>${ok} cm³</strong></div>`,
          reflexe: `Solide pointu (pyramide ou cône) = ne JAMAIS oublier le « ÷ 3 » !`
        };
      }
    },
    {
      id: 'err_cos_2',
      chapterId: 'cosinus',
      chapterLabel: 'Cosinus',
      title: 'Cosinus inversé (Hypoténuse ÷ Adjacent > 1)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `ABC est rectangle en A avec AB = 6 cm et BC = 10 cm. Calculer cos(B̂) puis l'angle B̂.`,
          copieHtml: `
            <div class="err-line">cos(B̂) = ${frac('BC', 'AB')} = ${frac('10', '6')} ≈ <strong>1,67</strong></div>
            <div>Ma calculatrice affiche « Erreur Math » pour arccos(1,67)…</div>`,
          erreurHtml: `${name} a inversé la fraction ! Le cosinus d'un angle aigu vaut <strong>Adjacent ÷ Hypoténuse</strong> (donc toujours inférieur à 1), jamais Hypoténuse ÷ Adjacent !`,
          correctionHtml: `
            <div>L'hypoténuse est [BC] = 10 cm et le côté adjacent à B̂ est [AB] = 6 cm :</div>
            <div class="err-ok-line">cos(B̂) = ${frac('AB', 'BC')} = ${frac('6', '10')} = <strong>0,6</strong> ⇒ B̂ = arccos(0,6) ≈ <strong>53°</strong></div>`,
          reflexe: `Moyen mnémotechnique CAH : Cos = Adjacent / Hypoténuse (toujours < 1 !).`
        };
      }
    },
    {
      id: 'err_transfo_2',
      chapterId: 'transformations',
      chapterLabel: 'Transformations',
      title: 'Confusion translation / symétrie (longueur changée)',
      generate() {
        const name = pickName();
        const x = pick([2, 3, 4]), dx = pick([3, 4, 5]);
        return {
          studentName: name,
          enonce: `Le point A(${x} ; 2) subit la translation qui déplace de ${dx} carreaux vers la gauche. Quelles sont les coordonnées de A' ?`,
          copieHtml: `
            <div>Je déplace de ${dx} carreaux :</div>
            <div class="err-line">Abscisse de A' = ${x} + ${dx} = ${x + dx}, donc <strong>A'(${x + dx} ; 2)</strong></div>`,
          erreurHtml: `${name} a ajouté ${dx} au lieu de <strong>soustraire ${dx}</strong> ! Aller vers la <strong>gauche</strong> diminue l'abscisse x.`,
          correctionHtml: `
            <div>Déplacement vers la gauche → on soustrait ${dx} à l'abscisse :</div>
            <div class="err-ok-line">${x} − ${dx} = ${x - dx < 0 ? `−${Math.abs(x - dx)}` : x - dx} ⇒ <strong>A'(${x - dx < 0 ? `−${Math.abs(x - dx)}` : x - dx} ; 2)</strong></div>`,
          reflexe: `Droite = + sur x ; Gauche = − sur x ; Haut = + sur y ; Bas = − sur y.`
        };
      }
    },
    {
      id: 'err_vit_2',
      chapterId: 'grandeurs-composees',
      chapterLabel: 'Vitesses & Grandeurs',
      title: 'Piège des heures décimales (1 h 30 ≠ 1,30 h)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Une voiture roule à 80 km/h pendant 1 h 30 min. Quelle distance parcourt-elle ?`,
          copieHtml: `
            <div>1 h 30 min = 1,30 h.</div>
            <div class="err-line">d = v × t = 80 × 1,30 = <strong>104 km</strong></div>`,
          erreurHtml: `${name} a écrit <strong>1 h 30 = 1,30 h</strong> ! Une heure compte <strong>60 minutes</strong> (pas 100) : 30 minutes représentent une demi-heure, soit <strong>0,5 h</strong> !`,
          correctionHtml: `
            <div>1 h 30 min = 1 + ${frac('30', '60')} = <strong>1,5 h</strong>.</div>
            <div class="err-ok-line">d = 80 × 1,5 = <strong>120 km</strong></div>`,
          reflexe: `Toujours diviser les minutes par 60 : 15 min = 0,25 h • 30 min = 0,5 h • 45 min = 0,75 h !`
        };
      }
    },
    {
      id: 'err_arith_2',
      chapterId: 'arithmetique',
      chapterLabel: 'Arithmétique',
      title: 'Décomposition incomplète (facteur non premier)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Décomposer 36 en produit de facteurs premiers.`,
          copieHtml: `
            <div>36 = 4 × 9</div>
            <div class="err-line">Donc la décomposition de 36 est <strong>4 × 9</strong>.</div>`,
          erreurHtml: `${name} s'est arrêté trop tôt : ni <strong>4</strong> (= 2²) ni <strong>9</strong> (= 3²) ne sont des nombres premiers !`,
          correctionHtml: `
            <div>On continue de décomposer chaque facteur jusqu'aux nombres premiers (2, 3, 5, 7…) :</div>
            <div class="err-ok-line">36 = 4 × 9 = (2 × 2) × (3 × 3) = <strong>2² × 3²</strong></div>`,
          reflexe: `Vérifie TOUJOURS que chaque nombre dans la réponse finale est bien un nombre premier !`
        };
      }
    },
    {
      id: 'err_tregaux_2',
      chapterId: 'triangles-egaux',
      chapterLabel: 'Triangles égaux',
      title: 'Piège du cas AAA (3 angles égaux ne suffisent pas)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Deux triangles équilatéraux ABC (côté 4 cm) et DEF (côté 7 cm) ont tous les deux trois angles de 60°. Sont-ils égaux ?`,
          copieHtml: `
            <div class="err-line">OUI, car ils ont tous leurs angles égaux (60°, 60°, 60°) !</div>`,
          erreurHtml: `${name} a confondu <strong>triangles semblables</strong> (même forme) et <strong>triangles égaux</strong> (superposables) ! Le cas « AAA » n'existe PAS : il faut au moins <strong>un côté égal</strong> !`,
          correctionHtml: `
            <div class="err-ok-line"><strong>NON</strong>, ils ne sont pas égaux car AB = 4 cm ≠ DE = 7 cm (l'un est un agrandissement de l'autre).</div>`,
          reflexe: `Les 3 seuls cas d'égalité valables contiennent tous au moins un C (côté) : CCC, CAC, ACA !`
        };
      }
    },
    {
      id: 'err_fonc_2',
      chapterId: 'notion-fonction',
      chapterLabel: 'Notion de fonction',
      title: 'Confusion Image et Antécédent',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Soit la fonction f(${xVar()}) = 3${xVar()} + 2. Calculer l'<strong>antécédent</strong> de 14.`,
          copieHtml: `
            <div>Je remplace ${xVar()} par 14 :</div>
            <div class="err-line">f(14) = 3 × 14 + 2 = <strong>44</strong>. Donc l'antécédent de 14 est 44.</div>`,
          erreurHtml: `${name} a calculé l'<strong>image</strong> de 14 au lieu de son <strong>antécédent</strong> ! Pour un antécédent, on résout l'équation f(${xVar()}) = 14.`,
          correctionHtml: `
            <div>On résout 3${xVar()} + 2 = 14 ⇒ 3${xVar()} = 12 :</div>
            <div class="err-ok-line">${xVar()} = ${frac('12', '3')} = <strong>4</strong> (vérif : f(4) = 3×4 + 2 = 14 ✓).</div>`,
          reflexe: `Image = on REMPLACE x • Antécédent = on RÉSOUT f(x) = nombre !`
        };
      }
    },
    {
      id: 'err_milieu_2',
      chapterId: 'milieux-cercle-circonscrit',
      chapterLabel: 'Milieux & Cercle circonscrit',
      title: 'Rayon confondu avec le diamètre (hypoténuse)',
      generate() {
        const name = pickName();
        const hyp = pick([8, 10, 12, 14]);
        return {
          studentName: name,
          enonce: `ABC est rectangle en A avec BC = ${hyp} cm. Quel est le <strong>rayon</strong> de son cercle circonscrit ?`,
          copieHtml: `
            <div>Le cercle circonscrit passe par A, B et C et l'hypoténuse vaut ${hyp} cm :</div>
            <div class="err-line">Donc le rayon du cercle circonscrit vaut <strong>${hyp} cm</strong>.</div>`,
          erreurHtml: `${name} a confondu <strong>diamètre</strong> et <strong>rayon</strong> ! L'hypoténuse [BC] est le <strong>diamètre</strong> du cercle circonscrit ; le rayon vaut donc sa moitié !`,
          correctionHtml: `
            <div class="err-ok-line">Rayon = ${frac('BC', '2')} = ${frac(String(hyp), '2')} = <strong>${hyp / 2} cm</strong>.</div>`,
          reflexe: `Hypoténuse = DIAMÈTRE du cercle circonscrit → Rayon = Hypoténuse ÷ 2 !`
        };
      }
    },
    {
      id: 'err_scratch_2',
      chapterId: 'pensee-informatique-scratch',
      chapterLabel: 'Scratch & Algorithmique',
      title: 'Angle intérieur (60°) au lieu de l’angle de rotation (120°)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Quel script Scratch permet de tracer un <strong>triangle équilatéral</strong> de côté 100 ?`,
          copieHtml: `
            <div>Un triangle équilatéral a 3 angles de 60°, donc :</div>
            <div class="err-line"><code>répéter 3 fois [ avancer de 100 ; tourner de 60 degrés ]</code></div>`,
          erreurHtml: `${name} a confondu l'<strong>angle intérieur</strong> (60°) avec l'<strong>angle de rotation du lutin</strong> (angle extérieur = 180° − 60° = <strong>120°</strong>) ! En tournant de 60°, le lutin trace la moitié d'un hexagone !`,
          correctionHtml: `
            <div>Pour un polygone régulier à n côtés, le lutin fait un tour complet (360°) : 360° ÷ 3 = <strong>120°</strong>.</div>
            <div class="err-ok-line"><code>répéter 3 fois [ avancer de 100 ; tourner de <strong>120</strong> degrés ]</code></div>`,
          reflexe: `Angle de rotation Scratch d'un polygone à n côtés = TOUJOURS 360° ÷ n !`
        };
      }
    },
    {
      id: 'err_barres_2',
      chapterId: 'modeles-en-barres',
      chapterLabel: 'Modèles en barres',
      title: 'Pourcentage inverse : −20 % ne se compense pas par +20 %',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Après une réduction de <strong>−20 %</strong>, un blouson coûte <strong>80 €</strong>. Quel était son prix initial avant les soldes ?`,
          copieHtml: `
            <div>Je rajoute 20 % aux 80 € : 20 % de 80 = 16 €.</div>
            <div class="err-line">Prix initial = 80 + 16 = <strong>96 €</strong></div>`,
          erreurHtml: `${name} a calculé 20 % du <strong>prix soldé</strong> au lieu du prix initial ! Avec un modèle en barres : 80 € représente <strong>4 parts sur 5</strong> (80 %), donc 1 part = 80 ÷ 4 = 20 € !`,
          correctionHtml: `
            <div>4 parts (80 %) = 80 € ⇒ 1 part (20 %) = <strong>20 €</strong>.</div>
            <div class="err-ok-line">Prix initial (5 parts = 100 %) = 5 × 20 = <strong>100 €</strong> (vérif : 100 − 20 % = 80 € ✓).</div>`,
          reflexe: `Pour retrouver un prix AVANT réduction, dessine 5 parts (ou divise par le coeff. multiplicateur 0,80) !`
        };
      }
    },
    {
      id: 'err_rel_3',
      chapterId: 'nombres-relatifs',
      chapterLabel: 'Nombres relatifs',
      title: 'Piège du carré sans parenthèses : −5² ≠ +25',
      generate() {
        const name = pickName();
        const a = pick([4, 5, 6, 7]);
        return {
          studentName: name,
          enonce: `Calculer A = <strong>−${a}²</strong>.`,
          copieHtml: `
            <div>Un carré est toujours positif, donc :</div>
            <div class="err-line">A = −${a}² = <strong>+${a * a}</strong></div>`,
          erreurHtml: `${name} n'a pas vu qu'il n'y a <strong>pas de parenthèses</strong> ! Ici le carré porte uniquement sur ${a}, et le signe « − » reste devant !`,
          correctionHtml: `
            <div>Sans parenthèses : −${a}² = −(${a} × ${a}) :</div>
            <div class="err-ok-line">A = <strong>−${a * a}</strong> <em>(alors que (−${a})² = +${a * a})</em>.</div>`,
          reflexe: `(−a)² = positif, mais −a² = TOUJOURS négatif !`
        };
      }
    },
    {
      id: 'err_lit_5',
      chapterId: 'calcul-litteral-equations',
      chapterLabel: 'Calcul littéral',
      title: 'Factorisation : oubli du « + 1 »',
      generate() {
        const name = pickName();
        const k = pick([4, 5, 6, 7]);
        return {
          studentName: name,
          enonce: `Factoriser l'expression B = <strong>${k}${xVar()} + ${k}</strong>.`,
          copieHtml: `
            <div>Le facteur commun est ${k}, je le mets devant :</div>
            <div class="err-line">B = <strong>${k}(${xVar()})</strong> = ${k}${xVar()}</div>`,
          erreurHtml: `${name} a oublié que ${k} tout seul s'écrit <strong>${k} × 1</strong> ! Si on redéveloppe ${k}(${xVar()}), on ne retrouve que ${k}${xVar()} (le « + ${k} » a disparu !).`,
          correctionHtml: `
            <div>B = ${k} × ${xVar()} + ${k} × <strong>1</strong></div>
            <div class="err-ok-line">B = <strong>${k}(${xVar()} + 1)</strong> (vérif : ${k}×${xVar()} + ${k}×1 = ${k}${xVar()} + ${k} ✓).</div>`,
          reflexe: `Après chaque factorisation, redéveloppe mentalement pour vérifier que tu retrouves l'expression de départ !`
        };
      }
    }
  ];

  if (typeof window.registerErrorBank === 'function') {
    window.registerErrorBank(ERROR_BANK);
  }
})();
