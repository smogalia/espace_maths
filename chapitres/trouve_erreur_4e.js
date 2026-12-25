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
      chapterLabel: 'Calcul littéral & Équations',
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
      chapterLabel: 'Calcul littéral & Équations',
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
      chapterLabel: 'Calcul littéral & Équations',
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
      chapterLabel: 'Grandeurs composées',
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
      chapterLabel: 'Notion de fonction',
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
      chapterLabel: 'Milieux & Cercle circonscrit',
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
      chapterLabel: 'Scratch & Algorithmique',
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
      chapterLabel: 'Thalès',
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
      chapterLabel: 'Grandeurs composées',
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
      chapterLabel: 'Calcul littéral & Équations',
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
    },
    {
      id: 'err_pro_4',
      chapterId: 'produit-en-croix',
      chapterLabel: 'Proportionnalité',
      title: 'Raisonnement additif au lieu de multiplicatif',
      generate() {
        const name = pickName();
        const u = pick([3, 4, 5]);
        const n1 = 4, p1 = n1 * u, n2 = 6;
        return {
          studentName: name,
          enonce: `${n1} kg de letchis coûtent <strong>${p1} €</strong>. Combien coûtent <strong>${n2} kg</strong> ?`,
          copieHtml: `
            <div>Pour passer de ${n1} kg à ${n2} kg, j'ajoute 2 kg.</div>
            <div class="err-line">Donc j'ajoute 2 € : ${p1} + 2 = <strong>${p1 + 2} €</strong>.</div>`,
          erreurHtml: `${name} a utilisé une <strong>addition (+2)</strong> au lieu de la proportionnalité ! 2 kg ne coûtent pas 2 €.`,
          correctionHtml: `
            <div>1 kg coûte ${p1} ÷ ${n1} = ${u} €.</div>
            <div class="err-ok-line">Pour ${n2} kg : ${n2} × ${u} = <strong>${n2 * u} €</strong>.</div>`,
          reflexe: `En proportionnalité, on passe d'une colonne à l'autre en MULTIPLIANT ou en revenant à l'unité (jamais en ajoutant le même nombre).`
        };
      }
    },
    {
      id: 'err_pyth_4',
      chapterId: 'pythagore',
      chapterLabel: 'Pythagore',
      title: 'Utilisation du théorème direct au lieu de la réciproque',
      generate() {
        const name = pickName();
        const [a, b, c] = pick([[6, 8, 10], [5, 12, 13], [9, 12, 15]]);
        return {
          studentName: name,
          enonce: `Dans MNP, MN = ${a} cm, MP = ${b} cm et NP = ${c} cm. Le triangle MNP est-il rectangle ?`,
          copieHtml: `
            <div class="err-line">D'après le théorème de Pythagore : NP² = MN² + MP².</div>
            <div>${c}² = ${a}² + ${b}² → ${c*c} = ${a*a + b*b}. Donc MNP est rectangle en M.</div>`,
          erreurHtml: `${name} écrit l'égalité dès la 1re ligne <strong>avant même de l'avoir vérifiée</strong> ! On ne peut pas supposer le triangle rectangle au départ.`,
          correctionHtml: `
            <div>• D'une part : NP² = ${c}² = ${c*c}.<br>• D'autre part : MN² + MP² = ${a}² + ${b}² = ${a*a + b*b}.</div>
            <div class="err-ok-line">Comme NP² = MN² + MP², d'après la <strong>réciproque de Pythagore</strong>, MNP est rectangle en M.</div>`,
          reflexe: `Pour prouver qu'un triangle est rectangle, calcule toujours les deux membres SÉPARÉMENT puis conclus avec la réciproque.`
        };
      }
    },
    {
      id: 'err_rel_4',
      chapterId: 'nombres-relatifs',
      chapterLabel: 'Nombres relatifs',
      title: 'Signe d’un produit de 3 nombres négatifs',
      generate() {
        const name = pickName();
        const a = pick([2, 3]), b = pick([3, 4]), c = pick([2, 5]);
        const prod = a * b * c;
        return {
          studentName: name,
          enonce: `Calculer A = <strong>(−${a}) × (−${b}) × (−${c})</strong>.`,
          copieHtml: `
            <div>Moins par moins fait plus, donc le produit de nombres négatifs est positif :</div>
            <div class="err-line">A = <strong>+${prod}</strong></div>`,
          erreurHtml: `${name} a oublié de compter le nombre de facteurs négatifs : ici il y en a <strong>3 (nombre impair)</strong> !`,
          correctionHtml: `
            <div>(−${a}) × (−${b}) = +${a*b}, puis (+${a*b}) × (−${c}) = −${prod}.</div>
            <div class="err-ok-line">A = <strong>−${prod}</strong> (nombre impair de signes « − » → négatif).</div>`,
          reflexe: `Compte les facteurs négatifs : nombre PAIR → (+) ; nombre IMPAIR → (−).`
        };
      }
    },
    {
      id: 'err_frac_3',
      chapterId: 'fractions',
      chapterLabel: 'Fractions',
      title: 'Oubli de multiplier le numérateur lors de la mise au même dénominateur',
      generate() {
        const name = pickName();
        const n1 = pick([1, 2, 3]), d1 = 4, n2 = pick([1, 3, 5]), d2 = 8;
        return {
          studentName: name,
          enonce: `Calculer B = ${frac(n1, d1)} + ${frac(n2, d2)}.`,
          copieHtml: `
            <div>Je mets sur 8 : ${frac(n1, d1)} devient ${frac(n1, d2)}</div>
            <div class="err-line">B = ${frac(n1, d2)} + ${frac(n2, d2)} = <strong>${frac(n1 + n2, d2)}</strong></div>`,
          erreurHtml: `${name} a multiplié le dénominateur par 2 (4 × 2 = 8) mais a <strong>oublié de multiplier aussi le numérateur par 2</strong> !`,
          correctionHtml: `
            <div>${frac(n1, d1)} = ${frac(`${n1} × 2`, `${d1} × 2`)} = ${frac(n1 * 2, d2)}.</div>
            <div class="err-ok-line">B = ${frac(n1 * 2, d2)} + ${frac(n2, d2)} = <strong>${frac(n1 * 2 + n2, d2)}</strong>.</div>`,
          reflexe: `Règle d'or des fractions : tout ce qu'on multiplie en bas, on le multiplie aussi EN HAUT !`
        };
      }
    },
    {
      id: 'err_frac_4',
      chapterId: 'fractions',
      chapterLabel: 'Fractions',
      title: 'Oubli de la priorité de la multiplication avec des fractions',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Calculer C = ${frac(1, 2)} + ${frac(1, 3)} × ${frac(3, 5)}.`,
          copieHtml: `
            <div class="err-line">C = (${frac(1, 2)} + ${frac(1, 3)}) × ${frac(3, 5)} = ${frac(5, 6)} × ${frac(3, 5)} = <strong>${frac(1, 2)}</strong></div>`,
          erreurHtml: `${name} a fait l'addition de gauche à droite au lieu de respecter la <strong>priorité de la multiplication</strong> !`,
          correctionHtml: `
            <div>On calcule d'abord ${frac(1, 3)} × ${frac(3, 5)} = ${frac(3, 15)} = ${frac(1, 5)}.</div>
            <div class="err-ok-line">Puis C = ${frac(1, 2)} + ${frac(1, 5)} = ${frac(5, 10)} + ${frac(2, 10)} = <strong>${frac(7, 10)}</strong>.</div>`,
          reflexe: `Même avec des fractions, la multiplication et la division passent TOUJOURS avant l'addition et la soustraction.`
        };
      }
    },
    {
      id: 'err_pui_3',
      chapterId: 'puissances',
      chapterLabel: 'Puissances',
      title: 'Notation scientifique : mantisse non comprise entre 1 et 10',
      generate() {
        const name = pickName();
        const k = pick([34, 48, 62, 75]);
        return {
          studentName: name,
          enonce: `Écrire <strong>${k} 000</strong> en notation scientifique.`,
          copieHtml: `
            <div>Je vois ${k} suivi de 3 zéros :</div>
            <div class="err-line">${k} 000 = <strong>${k} × 10³</strong></div>`,
          erreurHtml: `L'égalité est vraie mais ce n'est <strong>pas</strong> une notation scientifique : ${k} est plus grand que 10 !`,
          correctionHtml: `
            <div>On place la virgule après le premier chiffre non nul (${(k/10).toFixed(1).replace('.', ',')}) :</div>
            <div class="err-ok-line">${k} 000 = <strong>${(k/10).toFixed(1).replace('.', ',')} × 10⁴</strong>.</div>`,
          reflexe: `En notation scientifique a × 10ⁿ, le nombre a a toujours UN SEUL chiffre non nul avant la virgule (1 ≤ a < 10).`
        };
      }
    },
    {
      id: 'err_pui_4',
      chapterId: 'puissances',
      chapterLabel: 'Puissances',
      title: 'Quotient de puissances : division des exposants au lieu de soustraction',
      generate() {
        const name = pickName();
        const a = pick([8, 10, 12]), b = 2;
        return {
          studentName: name,
          enonce: `Écrire sous forme d'une seule puissance de 10 : ${frac(`10<sup>${a}</sup>`, `10<sup>${b}</sup>`)}.`,
          copieHtml: `
            <div>Je divise les exposants (${a} ÷ ${b} = ${a/b}) :</div>
            <div class="err-line">${frac(`10<sup>${a}</sup>`, `10<sup>${b}</sup>`)} = <strong>10<sup>${a/b}</sup></strong></div>`,
          erreurHtml: `${name} a divisé les exposants au lieu de les <strong>soustraire</strong> !`,
          correctionHtml: `
            <div>Règle du quotient : 10<sup>a</sup> ÷ 10<sup>b</sup> = 10<sup>a − b</sup>.</div>
            <div class="err-ok-line">${frac(`10<sup>${a}</sup>`, `10<sup>${b}</sup>`)} = 10<sup>${a} − ${b}</sup> = <strong>10<sup>${a - b}</sup></strong>.</div>`,
          reflexe: `Produit de puissances → on ADDITIONNE les exposants ; Quotient → on SOUSTRAIT les exposants.`
        };
      }
    },
    {
      id: 'err_tha_3',
      chapterId: 'thales',
      chapterLabel: 'Thalès',
      title: 'Inversion du 3e rapport dans l’égalité de Thalès',
      generate() {
        const name = pickName();
        const am = 3, ab = 6, mn = pick([4, 5, 7]);
        return {
          studentName: name,
          enonce: `Dans ABC avec (MN) // (BC), AM = ${am} cm, AB = ${ab} cm et MN = ${mn} cm. Calculer BC.`,
          copieHtml: `
            <div class="err-line">D'après Thalès : ${frac('AM', 'AB')} = ${frac('BC', 'MN')} → ${frac(am, ab)} = ${frac('BC', mn)}</div>
            <div>BC = (${am} × ${mn}) ÷ ${ab} = <strong>${(am * mn / ab).toFixed(1).replace('.', ',')} cm</strong>.</div>`,
          erreurHtml: `${name} a mis Petit/Grand dans le 1er rapport mais <strong>Grand/Petit</strong> dans le 2e ! BC ne peut pas être plus petit que MN.`,
          correctionHtml: `
            <div>Petit / Grand partout : ${frac('AM', 'AB')} = ${frac('MN', 'BC')} → ${frac(am, ab)} = ${frac(mn, 'BC')}.</div>
            <div class="err-ok-line">BC = (${ab} × ${mn}) ÷ ${am} = <strong>${mn * 2} cm</strong>.</div>`,
          reflexe: `Vérifie toujours l'ordre : Petit triangle en haut, Grand triangle en bas sur LES TROIS rapports !`
        };
      }
    },
    {
      id: 'err_tha_4',
      chapterId: 'thales',
      chapterLabel: 'Thalès',
      title: 'Confusion entre segment MB et longueur totale AB',
      generate() {
        const name = pickName();
        const am = 4, mb = 6, mn = 5;
        return {
          studentName: name,
          enonce: `M ∈ [AB], N ∈ [AC] et (MN) // (BC). On donne AM = ${am} cm, <strong>MB = ${mb} cm</strong> et MN = ${mn} cm. Calculer BC.`,
          copieHtml: `
            <div class="err-line">D'après Thalès : ${frac(am, mb)} = ${frac(mn, 'BC')}</div>
            <div>BC = (${mb} × ${mn}) ÷ ${am} = <strong>${(mb * mn / am).toFixed(1).replace('.', ',')} cm</strong>.</div>`,
          erreurHtml: `${name} a utilisé MB (${mb} cm) au lieu du côté entier du grand triangle <strong>AB = AM + MB = ${am + mb} cm</strong> !`,
          correctionHtml: `
            <div>AB = AM + MB = ${am} + ${mb} = ${am + mb} cm.</div>
            <div class="err-ok-line">${frac(am, am + mb)} = ${frac(mn, 'BC')} → BC = (${am + mb} × ${mn}) ÷ ${am} = <strong>${((am + mb) * mn / am).toFixed(1).replace('.', ',')} cm</strong>.</div>`,
          reflexe: `Dans Thalès, on part toujours du SOMMET COMMUN A : utilise AM et AB (jamais le morceau MB seul !).`
        };
      }
    },
    {
      id: 'err_stat_3',
      chapterId: 'statistiques',
      chapterLabel: 'Statistiques',
      title: 'Moyenne pondérée : division par le nombre de valeurs au lieu de l’effectif total',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un élève a obtenu <strong>10</strong> (coeff. 1) et <strong>16</strong> (coeff. 3). Calculer sa moyenne.`,
          copieHtml: `
            <div>Total pondéré : 10 × 1 + 16 × 3 = 10 + 48 = 58.</div>
            <div class="err-line">Il y a 2 notes, donc Moyenne = 58 ÷ 2 = <strong>29 / 20</strong> !</div>`,
          erreurHtml: `${name} a divisé par 2 au lieu de diviser par la <strong>somme des coefficients (1 + 3 = 4)</strong> ! Une moyenne sur 20 ne peut jamais dépasser 20.`,
          correctionHtml: `
            <div>Effectif total (somme des coefficients) = 1 + 3 = 4.</div>
            <div class="err-ok-line">Moyenne = 58 ÷ 4 = <strong>14,5 / 20</strong>.</div>`,
          reflexe: `En moyenne pondérée, on divise toujours par la SOMME DES EFFECTIFS / COEFFICIENTS, et on vérifie que le résultat est entre le min et le max !`
        };
      }
    },
    {
      id: 'err_stat_4',
      chapterId: 'statistiques',
      chapterLabel: 'Statistiques',
      title: 'Confusion entre étendue et moyenne',
      generate() {
        const name = pickName();
        const mn = pick([6, 7, 8]), mx = pick([17, 18, 19]);
        return {
          studentName: name,
          enonce: `Dans une classe, la note minimale est <strong>${mn}</strong> et la note maximale est <strong>${mx}</strong>. Calculer l'étendue.`,
          copieHtml: `
            <div>Je fais la moitié de la somme des extrêmes :</div>
            <div class="err-line">Étendue = (${mn} + ${mx}) ÷ 2 = <strong>${((mn + mx) / 2).toFixed(1).replace('.', ',')}</strong></div>`,
          erreurHtml: `${name} a calculé la moyenne des extrêmes au lieu de l'<strong>écart (soustraction)</strong> entre le maximum et le minimum !`,
          correctionHtml: `
            <div>Étendue = Valeur maximale − Valeur minimale.</div>
            <div class="err-ok-line">Étendue = ${mx} − ${mn} = <strong>${mx - mn}</strong>.</div>`,
          reflexe: `L'étendue mesure la dispersion : c'est toujours Max − Min.`
        };
      }
    },
    {
      id: 'err_prob_3',
      chapterId: 'probabilites',
      chapterLabel: 'Probabilités',
      title: 'Probabilité calculée sans diviser par l’effectif total',
      generate() {
        const name = pickName();
        const r = pick([3, 4]), b = pick([5, 7]);
        return {
          studentName: name,
          enonce: `Un sac contient ${r} billes rouges et ${b} billes bleues. Quelle est la probabilité de tirer une bille rouge ?`,
          copieHtml: `
            <div>Il y a ${r} billes rouges contre ${b} billes bleues :</div>
            <div class="err-line">P(rouge) = <strong>${frac(r, b)}</strong></div>`,
          erreurHtml: `${name} a mis les billes bleues (${b}) au dénominateur au lieu du <strong>nombre TOTAL de billes (${r + b})</strong> !`,
          correctionHtml: `
            <div>Nombre total d'issues = ${r} + ${b} = ${r + b}.</div>
            <div class="err-ok-line">P(rouge) = <strong>${frac(r, r + b)}</strong>.</div>`,
          reflexe: `Une probabilité est toujours : (Cas favorables) ÷ (TOTAL de tous les cas), et toujours entre 0 et 1.`
        };
      }
    },
    {
      id: 'err_prob_4',
      chapterId: 'probabilites',
      chapterLabel: 'Probabilités',
      title: 'Événement contraire mal calculé',
      generate() {
        const name = pickName();
        const p = pick([20, 30, 35, 40]);
        return {
          studentName: name,
          enonce: `La probabilité de gagner à un jeu est de <strong>${p} %</strong> (soit 0,${p}). Quelle est la probabilité de perdre ?`,
          copieHtml: `
            <div>Perdre est le contraire de gagner, donc je prends l'opposé :</div>
            <div class="err-line">P(perdre) = <strong>−0,${p}</strong></div>`,
          erreurHtml: `Une probabilité ne peut <strong>jamais être négative</strong> ! L'événement contraire se calcule par <strong>1 − P(A)</strong>.`,
          correctionHtml: `
            <div>P(perdre) = 1 − 0,${p} (ou 100 % − ${p} %).</div>
            <div class="err-ok-line">P(perdre) = <strong>0,${100 - p}</strong> (soit <strong>${100 - p} %</strong>).</div>`,
          reflexe: `P(non A) = 1 − P(A) : la somme des deux probabilités vaut toujours 1 (100 %).`
        };
      }
    },
    {
      id: 'err_vol_3',
      chapterId: 'espace-volumes',
      chapterLabel: 'Espace & Volumes',
      title: 'Confusion entre rayon et diamètre dans le volume d’un cône',
      generate() {
        const name = pickName();
        const d = pick([6, 8, 10]), r = d / 2, h = 9;
        return {
          studentName: name,
          enonce: `Calculer le volume d'un cône de <strong>diamètre ${d} cm</strong> et de hauteur ${h} cm (π ≈ 3,14).`,
          copieHtml: `
            <div class="err-line">V = (π × ${d}² × ${h}) ÷ 3 = (3,14 × ${d*d} × ${h}) ÷ 3 = <strong>${(3.14 * d * d * h / 3).toFixed(1).replace('.', ',')} cm³</strong></div>`,
          erreurHtml: `${name} a utilisé le <strong>diamètre (${d} cm)</strong> à la place du <strong>rayon (${r} cm)</strong> dans π × r² !`,
          correctionHtml: `
            <div>Rayon r = ${d} ÷ 2 = ${r} cm.</div>
            <div class="err-ok-line">V = (3,14 × ${r}² × ${h}) ÷ 3 = <strong>${(3.14 * r * r * h / 3).toFixed(1).replace('.', ',')} cm³</strong>.</div>`,
          reflexe: `Lis bien l'énoncé : si on te donne le DIAMÈTRE, divise toujours par 2 pour obtenir le rayon r avant de calculer !`
        };
      }
    },
    {
      id: 'err_vol_4',
      chapterId: 'espace-volumes',
      chapterLabel: 'Espace & Volumes',
      title: 'Conversion erronée de m³ en litres',
      generate() {
        const name = pickName();
        const v = pick([2, 3, 4, 5]);
        return {
          studentName: name,
          enonce: `Convertir <strong>${v} m³</strong> en litres (L).`,
          copieHtml: `
            <div>Comme 1 m = 100 cm, je multiplie par 100 :</div>
            <div class="err-line">${v} m³ = <strong>${v * 100} L</strong></div>`,
          erreurHtml: `En volume (cube), chaque changement d'unité se fait par paquets de <strong>1 000</strong> : 1 m³ = 1 000 dm³ = 1 000 L !`,
          correctionHtml: `
            <div>1 m³ = 1 000 L.</div>
            <div class="err-ok-line">${v} m³ = ${v} × 1 000 = <strong>${v * 1000} L</strong>.</div>`,
          reflexe: `Retiens les deux repères clés : 1 dm³ = 1 L et 1 m³ = 1 000 L.`
        };
      }
    },
    {
      id: 'err_cos_3',
      chapterId: 'cosinus',
      chapterLabel: 'Cosinus',
      title: 'Utilisation du côté opposé au lieu du côté adjacent',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Dans ABC rectangle en A, AB = 6 cm, AC = 8 cm et BC = 10 cm. Calculer <strong>cos(B̂)</strong>.`,
          copieHtml: `
            <div>L'hypoténuse est BC = 10 cm et je prends AC = 8 cm :</div>
            <div class="err-line">cos(B̂) = ${frac('AC', 'BC')} = ${frac(8, 10)} = <strong>0,8</strong></div>`,
          erreurHtml: `${name} a pris [AC] qui est le côté <strong>OPPOSÉ</strong> à l'angle B̂ (il ne touche pas le sommet B) !`,
          correctionHtml: `
            <div>Le côté adjacent à l'angle B̂ (qui touche B sans être l'hypoténuse) est [AB] = 6 cm.</div>
            <div class="err-ok-line">cos(B̂) = ${frac('AB', 'BC')} = ${frac(6, 10)} = <strong>0,6</strong>.</div>`,
          reflexe: `Le côté ADJACENT à un angle touche toujours le sommet de cet angle et l'angle droit.`
        };
      }
    },
    {
      id: 'err_cos_4',
      chapterId: 'cosinus',
      chapterLabel: 'Cosinus',
      title: 'Multiplication au lieu de division pour trouver l’hypoténuse',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Dans RST rectangle en R, RS = 6 cm et Ŝ = 60° (cos 60° = 0,5). Calculer l'hypoténuse <strong>ST</strong>.`,
          copieHtml: `
            <div>cos(60°) = ${frac('RS', 'ST')} donc 0,5 = ${frac(6, 'ST')}.</div>
            <div class="err-line">ST = 6 × 0,5 = <strong>3 cm</strong>.</div>`,
          erreurHtml: `L'hypoténuse ST ne peut <strong>jamais être plus courte</strong> que le côté RS (6 cm) ! Comme ST est au dénominateur, il faut DIVISER par 0,5.`,
          correctionHtml: `
            <div>Produit en croix sur ${frac('0,5', 1)} = ${frac(6, 'ST')} :</div>
            <div class="err-ok-line">ST = 6 ÷ 0,5 = <strong>12 cm</strong> (bien plus grand que 6 cm ✓).</div>`,
          reflexe: `Vérifie toujours ton résultat : l'hypoténuse doit être le PLUS GRAND côté du triangle !`
        };
      }
    },
    {
      id: 'err_trans_3',
      chapterId: 'transformations',
      chapterLabel: 'Transformations',
      title: 'Confusion entre translation et symétrie axiale',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `On fait glisser une lettre « F » de 4 carreaux vers la droite sans la tourner ni la retourner. Quelle transformation est-ce ?`,
          copieHtml: `
            <div class="err-line">C'est une <strong>symétrie axiale</strong> car les deux figures sont côte à côte et de même taille.</div>`,
          erreurHtml: `Une symétrie axiale <strong>retourne</strong> la figure (effet miroir : le « F » serait inversé). Un glissement pur est une <strong>translation</strong> !`,
          correctionHtml: `
            <div class="err-ok-line">Un glissement rectiligne sans retournement ni rotation est une <strong>translation</strong>.</div>`,
          reflexe: `Glisser = Translation • Effet miroir = Symétrie axiale • Demi-tour = Symétrie centrale • Tourner = Rotation.`
        };
      }
    },
    {
      id: 'err_trans_4',
      chapterId: 'transformations',
      chapterLabel: 'Transformations',
      title: 'Sens de rotation inversé (horaire vs anti-horaire)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Une aiguille pointe vers midi (12 h). On lui applique une rotation de <strong>90° dans le sens anti-horaire</strong>. Vers quel nombre pointe-t-elle ?`,
          copieHtml: `
            <div>Un quart de tour (90°) à partir de 12 h mène à 3 h :</div>
            <div class="err-line">Elle pointe vers <strong>3 h</strong>.</div>`,
          erreurHtml: `${name} a tourné dans le sens des aiguilles d'une montre (horaire) au lieu du sens <strong>anti-horaire</strong> (sens inverse) !`,
          correctionHtml: `
            <div>En partant de 12 h et en reculant d'un quart de tour (sens anti-horaire) :</div>
            <div class="err-ok-line">Elle pointe vers <strong>9 h</strong>.</div>`,
          reflexe: `Sens horaire = sens des aiguilles (12 → 3) • Sens anti-horaire = sens inverse (12 → 9).`
        };
      }
    },
    {
      id: 'err_gc_3',
      chapterId: 'grandeurs-composees',
      chapterLabel: 'Grandeurs composées',
      title: 'Confusion décimale des minutes (1 h 45 min ≠ 1,45 h)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Une voiture roule à <strong>80 km/h</strong> pendant <strong>1 h 45 min</strong>. Quelle distance parcourt-elle ?`,
          copieHtml: `
            <div>1 h 45 min = 1,45 h.</div>
            <div class="err-line">d = 80 × 1,45 = <strong>116 km</strong>.</div>`,
          erreurHtml: `1 heure = <strong>60 minutes</strong> (pas 100) ! 45 min = 45 ÷ 60 = 0,75 h, donc 1 h 45 min = <strong>1,75 h</strong>.`,
          correctionHtml: `
            <div>1 h 45 min = 1 + ${frac(45, 60)} = 1,75 h.</div>
            <div class="err-ok-line">d = 80 × 1,75 = <strong>140 km</strong>.</div>`,
          reflexe: `Retiens : 15 min = 0,25 h • 30 min = 0,5 h • 45 min = 0,75 h (toujours ÷ 60 !).`
        };
      }
    },
    {
      id: 'err_gc_4',
      chapterId: 'grandeurs-composees',
      chapterLabel: 'Grandeurs composées',
      title: 'Conversion km/h en m/s : multiplication par 3,6 au lieu de division',
      generate() {
        const name = pickName();
        const v = pick([36, 72, 108]);
        return {
          studentName: name,
          enonce: `Convertir <strong>${v} km/h</strong> en m/s.`,
          copieHtml: `
            <div>Pour passer de km/h à m/s, j'utilise le coefficient 3,6 :</div>
            <div class="err-line">${v} × 3,6 = <strong>${(v * 3.6).toFixed(1).replace('.', ',')} m/s</strong></div>`,
          erreurHtml: `${name} a multiplié au lieu de diviser ! En 1 seconde, on parcourt beaucoup MOINS de mètres que de kilomètres en 1 heure.`,
          correctionHtml: `
            <div>${v} km/h = ${v * 1000} m en 3 600 s → on divise par 3,6 :</div>
            <div class="err-ok-line">${v} ÷ 3,6 = <strong>${v / 3.6} m/s</strong>.</div>`,
          reflexe: `km/h → m/s : on DIVISE par 3,6 • m/s → km/h : on MULTIPLIE par 3,6.`
        };
      }
    },
    {
      id: 'err_ari_3',
      chapterId: 'arithmetique',
      chapterLabel: 'Arithmétique',
      title: 'Nombre impair confondu avec un nombre premier',
      generate() {
        const name = pickName();
        const n = pick([21, 27, 33, 39, 51]);
        const d = 3;
        return {
          studentName: name,
          enonce: `Le nombre <strong>${n}</strong> est-il un nombre premier ?`,
          copieHtml: `
            <div class="err-line">${n} est impair (il ne se divise pas par 2), donc <strong>${n} est un nombre premier</strong>.</div>`,
          erreurHtml: `Être impair ne suffit pas ! La somme des chiffres de ${n} est un multiple de 3, donc ${n} est divisible par <strong>${d}</strong>.`,
          correctionHtml: `
            <div>${n} = ${d} × ${n / d}. Il a plus de deux diviseurs (1, ${d}, ${n / d}, ${n}).</div>
            <div class="err-ok-line">Donc <strong>${n} n'est PAS premier</strong>.</div>`,
          reflexe: `Teste toujours les critères de divisibilité par 2, 3, 5 et 7 avant de déclarer qu'un nombre est premier !`
        };
      }
    },
    {
      id: 'err_ari_4',
      chapterId: 'arithmetique',
      chapterLabel: 'Arithmétique',
      title: 'Décomposition en facteurs premiers incomplète (facteur non premier)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Décomposer <strong>60</strong> en produit de facteurs premiers.`,
          copieHtml: `
            <div class="err-line">60 = <strong>4 × 3 × 5</strong></div>`,
          erreurHtml: `Le produit vaut bien 60, mais <strong>4 n'est pas un nombre premier</strong> (4 = 2 × 2 = 2²) !`,
          correctionHtml: `
            <div>On décompose 4 en 2 × 2 :</div>
            <div class="err-ok-line">60 = <strong>2² × 3 × 5</strong> (tous les facteurs 2, 3, 5 sont premiers ✓).</div>`,
          reflexe: `Dans une décomposition en facteurs premiers, ne laisse jamais 4, 6, 8, 9 ou 10 !`
        };
      }
    },
    {
      id: 'err_tri_3',
      chapterId: 'triangles-egaux',
      chapterLabel: 'Triangles égaux',
      title: 'Trois angles égaux (AAA) ne prouvent pas que deux triangles sont égaux',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Les triangles ABC et DEF ont tous les deux leurs trois angles égaux à 60°. Peut-on affirmer qu'ils sont égaux ?`,
          copieHtml: `
            <div class="err-line">Oui, ils ont leurs 3 angles égaux donc ce sont des <strong>triangles égaux</strong>.</div>`,
          erreurHtml: `Deux triangles équilatéraux (l'un de côté 2 cm, l'autre de côté 10 cm) ont les mêmes angles mais <strong>pas les mêmes longueurs</strong> ! Ils sont seulement semblables.`,
          correctionHtml: `
            <div class="err-ok-line">Non : pour prouver que deux triangles sont égaux, il faut <strong>au moins une longueur égale</strong> (cas CCC, CAC ou ACA).</div>`,
          reflexe: `3 angles égaux (AAA) = même forme (agrandissement/réduction), mais PAS forcément même taille !`
        };
      }
    },
    {
      id: 'err_tri_4',
      chapterId: 'triangles-egaux',
      chapterLabel: 'Triangles égaux',
      title: 'Angle non compris entre les deux côtés (cas CAC mal appliqué)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `ABC et IJK vérifient AB = IJ = 5 cm, BC = JK = 7 cm et Â = Î = 40°. Sont-ils forcément égaux ?`,
          copieHtml: `
            <div class="err-line">Oui, d'après le cas CAC (2 côtés égaux et 1 angle égal).</div>`,
          erreurHtml: `Dans le cas <strong>CAC</strong>, l'angle doit être <strong>COMPRIS ENTRE les deux côtés égaux</strong> (ici ce devrait être B̂ = Ĵ, pas Â = Î) !`,
          correctionHtml: `
            <div class="err-ok-line">On ne peut pas conclure directement avec CAC : l'angle connu (Â) n'est pas situé entre [AB] et [BC].</div>`,
          reflexe: `Dans CAC (Côté–Angle–Côté), l'angle est toujours le SOMMET COMMUN aux deux côtés connus.`
        };
      }
    },
    {
      id: 'err_fonc_3',
      chapterId: 'notion-fonction',
      chapterLabel: 'Notion de fonction',
      title: 'Confusion entre image et antécédent sur un graphique',
      generate() {
        const name = pickName();
        const x0 = pick([2, 3, 4]), y0 = pick([5, 7, 9]);
        return {
          studentName: name,
          enonce: `La courbe d'une fonction f passe par le point A(${x0} ; ${y0}). Quelle est l'<strong>image de ${x0}</strong> par f ?`,
          copieHtml: `
            <div class="err-line">f(${y0}) = ${x0}, donc l'image est <strong>${x0}</strong>.</div>`,
          erreurHtml: `${name} a inversé les deux coordonnées ! L'abscisse (${x0}) est l'<strong>antécédent</strong> (axe horizontal) et l'ordonnée (${y0}) est l'<strong>image</strong> (axe vertical).`,
          correctionHtml: `
            <div>Un point de la courbe a pour coordonnées (x ; f(x)), donc (${x0} ; f(${x0})).</div>
            <div class="err-ok-line">L'image de ${x0} par f est <strong>f(${x0}) = ${y0}</strong>.</div>`,
          reflexe: `Retiens : Antécédent = x (horizontal) → Image = y = f(x) (vertical).`
        };
      }
    },
    {
      id: 'err_fonc_4',
      chapterId: 'notion-fonction',
      chapterLabel: 'Notion de fonction',
      title: 'Oubli des parenthèses lors du calcul d’une image d’un négatif',
      generate() {
        const name = pickName();
        const a = pick([2, 3, 4]);
        return {
          studentName: name,
          enonce: `Soit f(${xVar()}) = ${xVar()}² + 1. Calculer l'image de <strong>−${a}</strong>.`,
          copieHtml: `
            <div class="err-line">f(−${a}) = −${a}² + 1 = −${a*a} + 1 = <strong>${-a*a + 1}</strong></div>`,
          erreurHtml: `${name} a remplacé ${xVar()} par −${a} <strong>sans mettre de parenthèses</strong> autour de −${a} !`,
          correctionHtml: `
            <div>f(−${a}) = (−${a})² + 1 = (+${a*a}) + 1 :</div>
            <div class="err-ok-line">f(−${a}) = <strong>${a*a + 1}</strong>.</div>`,
          reflexe: `Quand tu remplaces x par un nombre négatif, entoure-le TOUJOURS de parenthèses : (−${a})² !`
        };
      }
    },
    {
      id: 'err_mil_3',
      chapterId: 'milieux-cercle-circonscrit',
      chapterLabel: 'Milieux & Cercle circonscrit',
      title: 'Rayon du cercle circonscrit confondu avec l’hypoténuse entière',
      generate() {
        const name = pickName();
        const hyp = pick([10, 12, 14, 16]);
        return {
          studentName: name,
          enonce: `ABC est rectangle en A avec BC = ${hyp} cm. Quel est le <strong>rayon</strong> de son cercle circonscrit ?`,
          copieHtml: `
            <div>Dans un triangle rectangle, l'hypoténuse est liée au cercle circonscrit :</div>
            <div class="err-line">Donc le rayon vaut <strong>${hyp} cm</strong>.</div>`,
          erreurHtml: `L'hypoténuse [BC] est le <strong>DIAMÈTRE</strong> du cercle circonscrit, pas son rayon !`,
          correctionHtml: `
            <div>Rayon = Diamètre ÷ 2 = BC ÷ 2 :</div>
            <div class="err-ok-line">Le rayon du cercle circonscrit est <strong>${hyp / 2} cm</strong>.</div>`,
          reflexe: `Dans un triangle rectangle : Hypoténuse = Diamètre → Rayon = Hypoténuse ÷ 2.`
        };
      }
    },
    {
      id: 'err_mil_4',
      chapterId: 'milieux-cercle-circonscrit',
      chapterLabel: 'Milieux & Cercle circonscrit',
      title: 'Théorème des milieux : longueur multipliée par 2 au lieu de divisée par 2',
      generate() {
        const name = pickName();
        const bc = pick([8, 10, 12, 14]);
        return {
          studentName: name,
          enonce: `Dans ABC, I est le milieu de [AB] et J est le milieu de [AC]. On donne <strong>BC = ${bc} cm</strong>. Calculer IJ.`,
          copieHtml: `
            <div>D'après le théorème des milieux, il y a un rapport 2 entre IJ et BC :</div>
            <div class="err-line">IJ = ${bc} × 2 = <strong>${bc * 2} cm</strong>.</div>`,
          erreurHtml: `Le segment [IJ] qui relie les milieux est <strong>deux fois plus PETIT</strong> que le 3e côté [BC] !`,
          correctionHtml: `
            <div>IJ = BC ÷ 2 :</div>
            <div class="err-ok-line">IJ = ${bc} ÷ 2 = <strong>${bc / 2} cm</strong>.</div>`,
          reflexe: `Le segment joignant les milieux de deux côtés mesure toujours LA MOITIÉ du troisième côté.`
        };
      }
    },
    {
      id: 'err_scr_3',
      chapterId: 'pensee-informatique-scratch',
      chapterLabel: 'Scratch & Algorithmique',
      title: 'Angle intérieur utilisé au lieu de l’angle de rotation (triangle équilatéral)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `On veut tracer un <strong>triangle équilatéral</strong> fermé avec « Répéter 3 fois : Avancer de 80 ; Tourner de ?° ».`,
          copieHtml: `
            <div>Les angles d'un triangle équilatéral mesurent 60° :</div>
            <div class="err-line">Je mets « Tourner à droite de <strong>60°</strong> ».</div>`,
          erreurHtml: `En tournant de 60°, le lutin trace un hexagone ouvert ! L'angle de rotation est l'<strong>angle extérieur</strong> : 180° − 60° = <strong>120°</strong> (ou 360° ÷ 3).`,
          correctionHtml: `
            <div>Pour 3 côtés égaux : 360° ÷ 3 = 120°.</div>
            <div class="err-ok-line">Il faut mettre « Tourner à droite de <strong>120°</strong> ».</div>`,
          reflexe: `Sur Scratch, pour fermer un polygone régulier à n côtés, l'angle de rotation vaut toujours 360° ÷ n !`
        };
      }
    },
    {
      id: 'err_scr_4',
      chapterId: 'pensee-informatique-scratch',
      chapterLabel: 'Scratch & Algorithmique',
      title: 'Confusion entre « Mettre x à 5 » et « Ajouter 5 à x »',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un script exécute : « Mettre score à 10 » puis « Répéter 3 fois : <strong>Mettre score à 5</strong> ». Quelle est la valeur finale de score ?`,
          copieHtml: `
            <div>Je pars de 10 et je rajoute 3 fois 5 :</div>
            <div class="err-line">score = 10 + 15 = <strong>25</strong>.</div>`,
          erreurHtml: `Le bloc est <strong>« Mettre score à 5 »</strong> (qui ÉCRASE l'ancienne valeur), et non « Ajouter 5 à score » !`,
          correctionHtml: `
            <div>À chaque passage dans la boucle, la variable est réinitialisée à 5.</div>
            <div class="err-ok-line">Valeur finale : score = <strong>5</strong>.</div>`,
          reflexe: `« Mettre à » = remplace la valeur • « Ajouter à » = additionne à l'ancienne valeur.`
        };
      }
    },
    {
      id: 'err_bar_3',
      chapterId: 'modeles-en-barres',
      chapterLabel: 'Modèles en barres',
      title: 'Division par le total avant de retirer la différence',
      generate() {
        const name = pickName();
        const tot = 34, diff = 6;
        return {
          studentName: name,
          enonce: `Léa et Tom ont <strong>${tot} billes</strong> ensemble. Léa a <strong>${diff} billes de plus</strong> que Tom. Combien Tom en a-t-il ?`,
          copieHtml: `
            <div>Je partage ${tot} en 2 : ${tot} ÷ 2 = ${tot/2}.</div>
            <div class="err-line">Tom a ${tot/2} billes et Léa a ${tot/2} + ${diff} = <strong>${tot/2 + diff} billes</strong>.</div>`,
          erreurHtml: `Si Tom a ${tot/2} et Léa a ${tot/2 + diff}, ils ont ${tot + diff} billes ensemble (et non ${tot}) ! Il faut d'abord <strong>retirer les ${diff} billes en trop</strong> avant de diviser par 2.`,
          correctionHtml: `
            <div>2 parts égales = ${tot} − ${diff} = ${tot - diff} billes.</div>
            <div class="err-ok-line">Tom a ${tot - diff} ÷ 2 = <strong>${(tot - diff)/2} billes</strong> (et Léa en a ${(tot - diff)/2 + diff} → total ${tot} ✓).</div>`,
          reflexe: `Modèle de comparaison : enlève d'abord l'excédent du total, puis divise en parts égales !`
        };
      }
    },
    {
      id: 'err_bar_4',
      chapterId: 'modeles-en-barres',
      chapterLabel: 'Modèles en barres',
      title: 'Oubli de compter la 1re part dans un partage « 3 fois plus »',
      generate() {
        const name = pickName();
        const part = pick([7, 8, 9, 11]);
        const tot = part * 4;
        return {
          studentName: name,
          enonce: `Un père et son fils ont <strong>${tot} ans</strong> à eux deux. Le père est <strong>3 fois plus âgé</strong> que son fils. Quel âge a le fils ?`,
          copieHtml: `
            <div>Le père est 3 fois plus âgé, donc je divise ${tot} par 3 :</div>
            <div class="err-line">Âge du fils = ${tot} ÷ 3 ≈ <strong>${(tot / 3).toFixed(1).replace('.', ',')} ans</strong>.</div>`,
          erreurHtml: `Le fils = <strong>1 barre</strong>, le père = <strong>3 barres</strong> : il y a donc <strong>4 parts égales</strong> en tout (1 + 3 = 4), et non 3 !`,
          correctionHtml: `
            <div>Total = 1 part + 3 parts = 4 parts égales = ${tot} ans.</div>
            <div class="err-ok-line">Âge du fils = ${tot} ÷ 4 = <strong>${part} ans</strong> (et le père a ${part * 3} ans → total ${tot} ✓).</div>`,
          reflexe: `Dessine toujours les barres : « 3 fois plus » + « 1 part » = 4 parts au total !`
        };
      }
    },
    // =========================================================================
    // ENRICHISSEMENT v420 : +76 COPIES-PIÈGES BREVET (4 PAR CHAPITRE — 19/19)
    // Total : 153 copies-pièges (8 par chapitre, 9 en Calcul littéral)
    // =========================================================================

    // --- CH01 : PROPORTIONNALITÉ (+4) ---
    {
      id: 'err_prop_v420_1', chapterId: 'produit-en-croix', chapterLabel: 'Proportionnalité',
      title: 'Prix initial avant remise calculé par +20 %',
      generate() {
        const name = pickName();
        const p0 = pick([80, 100, 120, 150]), p1 = Math.round(p0 * 0.8);
        const wrong = fmtFr(p1 * 1.2);
        return {
          studentName: name,
          enonce: `Après une remise de <strong>20 %</strong>, un casque coûte <strong>${p1} €</strong>. Quel était son prix AVANT les soldes ?`,
          copieHtml: `<div>Pour retrouver le prix initial, j’ajoute 20 % au prix soldé :</div><div class="err-line">Prix initial = ${p1} × 1,20 = <strong>${wrong} €</strong>.</div>`,
          erreurHtml: `${name} a calculé 20 % de ${p1} € (le prix soldé) au lieu de 20 % du prix initial ! Une baisse de −20 % correspond à × 0,80 : pour remonter, il faut <strong>diviser par 0,80</strong>.`,
          correctionHtml: `<div>Prix initial × 0,80 = ${p1} €</div><div class="err-ok-line">Prix initial = ${p1} ÷ 0,80 = <strong>${p0} €</strong> (vérif. : ${p0} × 0,80 = ${p1} € ✓).</div>`,
          reflexe: `Pour retrouver un prix initial avant une variation, on DIVISE toujours par le coefficient multiplicateur !`
        };
      }
    },
    {
      id: 'err_prop_v420_2', chapterId: 'produit-en-croix', chapterLabel: 'Proportionnalité',
      title: 'Droite ne passant pas par l’origine (0 ; 0)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un forfait coûte <strong>10 € d’abonnement + 2 € par heure</strong>. Les points du graphique sont alignés sur une droite passant par (0 ; 10). Le prix est-il proportionnel au nombre d’heures ?`,
          copieHtml: `<div>Les points sont tous alignés sur une droite, donc :</div><div class="err-line"><strong>Oui</strong>, c’est une situation de proportionnalité.</div>`,
          erreurHtml: `${name} a oublié la 2ᵉ condition indispensable : une droite représente une proportionnalité <strong>uniquement si elle passe par l’origine O(0 ; 0)</strong> !`,
          correctionHtml: `<div>Pour 0 heure, on paie déjà 10 € ≠ 0 € (la droite ne passe pas par l’origine).</div><div class="err-ok-line"><strong>Non</strong>, ce n’est pas une situation de proportionnalité.</div>`,
          reflexe: `Proportionnalité sur un graphique = points alignés <strong>ET</strong> passage par l’origine (0 ; 0) !`
        };
      }
    },
    {
      id: 'err_prop_v420_3', chapterId: 'produit-en-croix', chapterLabel: 'Proportionnalité',
      title: 'Ratio a : b — Oubli d’additionner a + b',
      generate() {
        const name = pickName();
        const one = randInt(5, 14), tot = one * 5, ansA = one * 2;
        const wrong = fmtFr(tot / 2);
        return {
          studentName: name,
          enonce: `On partage <strong>${tot} €</strong> entre Léo et Maya selon le ratio <strong>2 : 3</strong>. Quelle est la part de Léo ?`,
          copieHtml: `<div>Léo a 2 parts, donc je divise ${tot} par 2 :</div><div class="err-line">Part de Léo = ${tot} ÷ 2 = <strong>${wrong} €</strong>.</div>`,
          erreurHtml: `${name} a divisé par 2 au lieu de diviser par le <strong>nombre total de parts (2 + 3 = 5)</strong> !`,
          correctionHtml: `<div>Total des parts = 2 + 3 = 5 parts → 1 part = ${tot} ÷ 5 = ${one} €.</div><div class="err-ok-line">Part de Léo (2 parts) = 2 × ${one} = <strong>${ansA} €</strong> (Maya : ${one * 3} €).</div>`,
          reflexe: `Ratio a : b → on divise d’abord le total par (a + b) pour trouver 1 part, puis on multiplie par a !`
        };
      }
    },
    {
      id: 'err_prop_v420_4', chapterId: 'produit-en-croix', chapterLabel: 'Proportionnalité',
      title: 'Échelle : confusion 1 km = 1 000 cm au lieu de 100 000 cm',
      generate() {
        const name = pickName();
        const cm = randInt(4, 14);
        return {
          studentName: name,
          enonce: `Sur une carte au <strong>1 / 100 000</strong>, deux villes sont distantes de <strong>${cm} cm</strong>. Quelle est la distance réelle en km ?`,
          copieHtml: `<div>${cm} × 100 000 = ${fmtSp(cm * 100000)} cm. Comme 1 km = 1 000 cm :</div><div class="err-line">Distance = ${fmtSp(cm * 100000)} ÷ 1 000 = <strong>${cm * 100} km</strong>.</div>`,
          erreurHtml: `${name} a confondu 1 km = 1 000 <strong>m</strong> avec les centimètres ! 1 km = 1 000 m = <strong>100 000 cm</strong>.`,
          correctionHtml: `<div>1 cm sur la carte = 100 000 cm = 1 km.</div><div class="err-ok-line">Distance réelle = ${cm} × 1 km = <strong>${cm} km</strong>.</div>`,
          reflexe: `Retiens ce repère : <strong>1 km = 100 000 cm</strong> (5 zéros) !`
        };
      }
    },

    // --- CH02 : PYTHAGORE (+4) ---
    {
      id: 'err_pyth_v420_1', chapterId: 'pythagore', chapterLabel: 'Pythagore',
      title: 'Réciproque : écrire l’égalité dès la 1re ligne',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un triangle ABC a pour côtés AB = 6 cm, AC = 9 cm et BC = 11 cm. Est-il rectangle ?`,
          copieHtml: `<div>Je teste l’égalité de Pythagore :</div><div class="err-line">11² = 6² + 9² ⇒ 121 = 36 + 81 ⇒ <strong>121 = 117 (faux)</strong>.</div>`,
          erreurHtml: `${name} a écrit le signe <strong>« = »</strong> avant même de savoir si les deux côtés étaient égaux, ce qui conduit à l’écriture absurde « 121 = 117 » !`,
          correctionHtml: `<div>D’une part : BC² = 11² = 121. &nbsp; D’autre part : AB² + AC² = 6² + 9² = 117.</div><div class="err-ok-line">Comme BC² ≠ AB² + AC², d’après la <strong>contraposée</strong>, ABC n’est pas rectangle.</div>`,
          reflexe: `Réciproque / Contraposée : TOUJOURS calculer SÉPARÉMENT (« D’une part » / « D’autre part ») !`
        };
      }
    },
    {
      id: 'err_pyth_v420_2', chapterId: 'pythagore', chapterLabel: 'Pythagore',
      title: 'Piège √(a² + b²) = a + b',
      generate() {
        const name = pickName();
        const k = randInt(1, 3), a = 3 * k, b = 4 * k, c = 5 * k;
        return {
          studentName: name,
          enonce: `ABC est rectangle en A avec AB = ${a} cm et AC = ${b} cm. Calculer BC.`,
          copieHtml: `<div>BC = ${sqrt(`${a}² + ${b}²`)} donc je supprime la racine avec les carrés :</div><div class="err-line">BC = ${a} + ${b} = <strong>${a + b} cm</strong>.</div>`,
          erreurHtml: `${name} a cru que ${sqrt('a² + b²')} = a + b, ce qui est <strong>FAUX</strong> ! La racine carrée ne se distribue JAMAIS sur une addition.`,
          correctionHtml: `<div>On calcule d’abord l’intérieur de la racine : BC² = ${a * a} + ${b * b} = ${c * c}.</div><div class="err-ok-line">BC = ${sqrt(String(c * c))} = <strong>${c} cm</strong> (et non ${a + b} cm !).</div>`,
          reflexe: `Toujours calculer la somme des carrés AVANT de prendre la racine carrée √ !`
        };
      }
    },
    {
      id: 'err_pyth_v420_3', chapterId: 'pythagore', chapterLabel: 'Pythagore',
      title: 'Mauvaise lettre choisie pour l’hypoténuse',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Le triangle <strong>EFG est rectangle en F</strong> avec EF = 6 cm et FG = 8 cm. Écrire l’égalité de Pythagore et calculer EG.`,
          copieHtml: `<div>Comme dans l’alphabet E, F, G, je place FG seul à gauche :</div><div class="err-line">FG² = EF² + EG² ⇒ 8² = 6² + EG² ⇒ EG = <strong>${fmtFr(Math.sqrt(28))} cm</strong>.</div>`,
          erreurHtml: `${name} n’a pas regardé le sommet de l’angle droit ! Le triangle est rectangle en <strong>F</strong>, donc l’hypoténuse est en face de F : c’est <strong>[EG]</strong>.`,
          correctionHtml: `<div>Angle droit en F ⇒ hypoténuse [EG] ⇒ EG² = EF² + FG² = 36 + 64 = 100.</div><div class="err-ok-line">EG = ${sqrt('100')} = <strong>10 cm</strong>.</div>`,
          reflexe: `L’hypoténuse est toujours le côté qui NE contient PAS la lettre de l’angle droit !`
        };
      }
    },
    {
      id: 'err_pyth_v420_4', chapterId: 'pythagore', chapterLabel: 'Pythagore',
      title: 'Réciproque appliquée sur un petit côté au lieu du plus grand',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un triangle a pour côtés 5 cm, 13 cm et 12 cm. Est-il rectangle ?`,
          copieHtml: `<div>D’une part : 12² = 144. D’autre part : 5² + 13² = 25 + 169 = 194.</div><div class="err-line">144 ≠ 194, donc le triangle <strong>n’est pas rectangle</strong>.</div>`,
          erreurHtml: `${name} a isolé le dernier côté cité (12 cm) au lieu du <strong>PLUS GRAND côté (13 cm)</strong> !`,
          correctionHtml: `<div>Plus grand côté : 13 cm. D’une part 13² = 169 ; d’autre part 5² + 12² = 25 + 144 = 169.</div><div class="err-ok-line">169 = 169 : d’après la réciproque, le triangle <strong>est rectangle</strong> !</div>`,
          reflexe: `Toujours repérer d’abord le PLUS GRAND côté parmi les 3 longueurs (même s’il est écrit au milieu) !`
        };
      }
    },

    // --- CH03 : NOMBRES RELATIFS (+4) ---
    {
      id: 'err_rel_v420_1', chapterId: 'nombres-relatifs', chapterLabel: 'Nombres relatifs',
      title: 'Soustraire un négatif : oubli du double moins',
      generate() {
        const name = pickName();
        const a = -randInt(4, 12), b = -randInt(3, 10);
        return {
          studentName: name,
          enonce: `Calculer <strong>(${a}) − (${b})</strong>.`,
          copieHtml: `<div>Les deux nombres sont négatifs, donc j’additionne :</div><div class="err-line">(${a}) − (${b}) = <strong>${a + b}</strong>.</div>`,
          erreurHtml: `${name} a oublié que soustraire (${b}) revient à <strong>ajouter son opposé (+${Math.abs(b)})</strong> !`,
          correctionHtml: `<div>(${a}) − (${b}) = ${a} + ${Math.abs(b)}</div><div class="err-ok-line">= <strong>${a - b}</strong>.</div>`,
          reflexe: `Transforme toujours −(−b) en +b avant de calculer !`
        };
      }
    },
    {
      id: 'err_rel_v420_2', chapterId: 'nombres-relatifs', chapterLabel: 'Nombres relatifs',
      title: 'Écriture simplifiée : −7 − 5 confondu avec (−7) × (−5)',
      generate() {
        const name = pickName();
        const a = randInt(4, 11), b = randInt(3, 9);
        return {
          studentName: name,
          enonce: `Calculer <strong>−${a} − ${b}</strong>.`,
          copieHtml: `<div>Moins par moins donne plus, donc :</div><div class="err-line">−${a} − ${b} = <strong>+${a + b}</strong>.</div>`,
          erreurHtml: `${name} a appliqué la règle de la multiplication à une <strong>somme algébrique</strong> ! −${a} − ${b} signifie (−${a}) + (−${b}).`,
          correctionHtml: `<div>On additionne deux nombres négatifs : −(${a} + ${b})</div><div class="err-ok-line">= <strong>−${a + b}</strong>.</div>`,
          reflexe: `Dans −a − b, il n’y a AUCUN signe × : c’est la somme de deux pertes !`
        };
      }
    },
    {
      id: 'err_rel_v420_3', chapterId: 'nombres-relatifs', chapterLabel: 'Nombres relatifs',
      title: 'Priorités avec crochets : calcul de gauche à droite',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Calculer <strong>[9 − (2 + 4)] × (−3)</strong>.`,
          copieHtml: `<div>Je calcule 9 − 2 = 7, puis 7 + 4 = 11 :</div><div class="err-line">[9 − (2 + 4)] × (−3) = 11 × (−3) = <strong>−33</strong>.</div>`,
          erreurHtml: `${name} a ignoré les parenthèses intérieures (2 + 4) ! Il faut toujours commencer par les <strong>parenthèses les plus intérieures</strong>.`,
          correctionHtml: `<div>[9 − (2 + 4)] × (−3) = [9 − 6] × (−3) = 3 × (−3)</div><div class="err-ok-line">= <strong>−9</strong>.</div>`,
          reflexe: `Dans des crochets, commence TOUJOURS par la parenthèse la plus à l’intérieur !`
        };
      }
    },
    {
      id: 'err_rel_v420_4', chapterId: 'nombres-relatifs', chapterLabel: 'Nombres relatifs',
      title: 'Nombre manquant : signe oublié dans 4 × … = −20',
      generate() {
        const name = pickName();
        const a = randInt(3, 8), x = randInt(3, 9), prod = -a * x;
        return {
          studentName: name,
          enonce: `Trouver le nombre manquant dans <strong>${a} × … = ${prod}</strong>.`,
          copieHtml: `<div>${Math.abs(prod)} ÷ ${a} = ${x}, donc :</div><div class="err-line">Le nombre manquant est <strong>${x}</strong>.</div>`,
          erreurHtml: `${name} a oublié de vérifier le <strong>signe</strong> ! ${a} × ${x} donne +${Math.abs(prod)}, pas ${prod}.`,
          correctionHtml: `<div>Produit négatif et 1er facteur positif → le 2ᵉ facteur doit être négatif.</div><div class="err-ok-line">Le nombre manquant est <strong>−${x}</strong> (car ${a} × (−${x}) = ${prod} ✓).</div>`,
          reflexe: `Nombre manquant : détermine TOUJOURS le signe en premier, puis divise les distances à zéro !`
        };
      }
    },

    // --- CH04 : FRACTIONS (+4) ---
    {
      id: 'err_frac_v420_1', chapterId: 'fractions', chapterLabel: 'Fractions',
      title: 'Simplification interdite par addition',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Simplifier la fraction ${frac('3 + 4', '5 + 4')}.`,
          copieHtml: `<div>Je barre le « + 4 » en haut et en bas :</div><div class="err-line">${frac('3 + 4', '5 + 4')} = <strong>${frac('3', '5')}</strong>.</div>`,
          erreurHtml: `${name} a simplifié par une <strong>addition</strong> ! On ne peut barrer un facteur commun que dans une <strong>MULTIPLICATION</strong>.`,
          correctionHtml: `<div>On calcule d’abord le numérateur et le dénominateur :</div><div class="err-ok-line">${frac('3 + 4', '5 + 4')} = <strong>${frac('7', '9')}</strong> (irréductible, et 7/9 ≠ 3/5 !).</div>`,
          reflexe: `On simplifie UNIQUEMENT des facteurs (×), JAMAIS des termes (+ ou −) !`
        };
      }
    },
    {
      id: 'err_frac_v420_2', chapterId: 'fractions', chapterLabel: 'Fractions',
      title: 'Entier moins fraction : soustraction directe au numérateur',
      generate() {
        const name = pickName();
        const k = randInt(2, 4), d = pick([3, 4, 5]), n = randInt(1, d - 1);
        return {
          studentName: name,
          enonce: `Calculer <strong>${k} − ${frac(String(n), String(d))}</strong>.`,
          copieHtml: `<div>Je fais ${k} − ${n} au numérateur et je garde ${d} :</div><div class="err-line">${k} − ${frac(String(n), String(d))} = <strong>${frac(String(k - n), String(d))}</strong>.</div>`,
          erreurHtml: `${name} a oublié de transformer l’entier ${k} en fraction sur ${d} (<strong>${k} = ${k * d}/${d}</strong>) !`,
          correctionHtml: `<div>${k} = ${frac(String(k * d), String(d))}</div><div class="err-ok-line">${frac(String(k * d), String(d))} − ${frac(String(n), String(d))} = <strong>${frac(String(k * d - n), String(d))}</strong>.</div>`,
          reflexe: `Écris toujours l’entier k sous forme de fraction (k × d)/d avant d’additionner ou soustraire !`
        };
      }
    },
    {
      id: 'err_frac_v420_3', chapterId: 'fractions', chapterLabel: 'Fractions',
      title: 'Confusion entre Opposé et Inverse',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Donner l’<strong>inverse</strong> de <strong>−${frac('3', '5')}</strong>.`,
          copieHtml: `<div>Je change le signe moins en plus :</div><div class="err-line">L’inverse de −${frac('3', '5')} est <strong>+${frac('3', '5')}</strong>.</div>`,
          erreurHtml: `${name} a donné l’<strong>OPPOSÉ</strong> au lieu de l’<strong>INVERSE</strong> ! L’inverse garde le même signe et échange numérateur et dénominateur.`,
          correctionHtml: `<div>Deux nombres sont inverses si leur produit vaut +1 :</div><div class="err-ok-line">L’inverse de −${frac('3', '5')} est <strong>−${frac('5', '3')}</strong> (car (−3/5) × (−5/3) = +1 ✓).</div>`,
          reflexe: `Opposé = change le signe (somme = 0) • Inverse = retourne la fraction en GARDANT le signe (produit = 1) !`
        };
      }
    },
    {
      id: 'err_frac_v420_4', chapterId: 'fractions', chapterLabel: 'Fractions',
      title: 'Fraction du reste : soustraire les deux fractions directement',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `On boit ${frac('1', '2')} d’une bouteille, puis ${frac('1', '3')} <strong>DU RESTE</strong>. Quelle fraction de la bouteille a-t-on bue l’après-midi ?`,
          copieHtml: `<div>Je prends directement la fraction de l’énoncé :</div><div class="err-line">On a bu <strong>${frac('1', '3')}</strong> de la bouteille l’après-midi !</div>`,
          erreurHtml: `${name} a pris 1/3 de la bouteille ENTIÈRE au lieu de <strong>1/3 DU RESTE (1/2)</strong> ! « Fraction DE » se traduit toujours par une <strong>multiplication</strong>.`,
          correctionHtml: `<div>Il restait 1 − 1/2 = 1/2. L’après-midi on boit 1/3 de 1/2 :</div><div class="err-ok-line">${frac('1', '3')} × ${frac('1', '2')} = <strong>${frac('1', '6')}</strong> de la bouteille.</div>`,
          reflexe: `« Une fraction DU reste » = (fraction) <strong>×</strong> (reste) !`
        };
      }
    },

    // --- CH05 : CALCUL LITTÉRAL & ÉQUATIONS (+4) ---
    {
      id: 'err_lit_v420_1', chapterId: 'calcul-litteral-equations', chapterLabel: 'Calcul littéral & Équations',
      title: 'Confusion entre x + x (= 2x) et x × x (= x²)',
      generate() {
        const name = pickName();
        const a = randInt(2, 5), b = randInt(2, 5);
        return {
          studentName: name,
          enonce: `Réduire le produit <strong>${a}${xVar()} × ${b}${xVar()}</strong>.`,
          copieHtml: `<div>Je multiplie ${a} × ${b} = ${a * b} et je garde ${xVar()} :</div><div class="err-line">${a}${xVar()} × ${b}${xVar()} = <strong>${a * b}${xVar()}</strong>.</div>`,
          erreurHtml: `${name} a oublié de multiplier ${xVar()} par ${xVar()} ! Or <strong>${xVar()} × ${xVar()} = ${xVar()}²</strong>.`,
          correctionHtml: `<div>(${a} × ${b}) × (${xVar()} × ${xVar()})</div><div class="err-ok-line">= <strong>${a * b}${xVar()}²</strong>.</div>`,
          reflexe: `Addition : ${xVar()} + ${xVar()} = 2${xVar()} • Multiplication : ${xVar()} × ${xVar()} = ${xVar()}² !`
        };
      }
    },
    {
      id: 'err_lit_v420_2', chapterId: 'calcul-litteral-equations', chapterLabel: 'Calcul littéral & Équations',
      title: 'Double moins oublié en développant −k(ax − b)',
      generate() {
        const name = pickName();
        const k = randInt(2, 5), a = randInt(2, 4), b = randInt(2, 6);
        return {
          studentName: name,
          enonce: `Développer et réduire <strong>A = −${k}(${a}${xVar()} − ${b})</strong>.`,
          copieHtml: `<div>Je distribue −${k} et je garde le signe − du milieu :</div><div class="err-line">A = −${k * a}${xVar()} − ${k * b}.</div>`,
          erreurHtml: `${name} n’a pas appliqué la règle des signes sur le 2ᵉ produit : <strong>(−${k}) × (−${b}) = +${k * b}</strong> !`,
          correctionHtml: `<div>A = (−${k}) × ${a}${xVar()} + (−${k}) × (−${b})</div><div class="err-ok-line">A = <strong>−${k * a}${xVar()} + ${k * b}</strong>.</div>`,
          reflexe: `Avec un facteur négatif devant une parenthèse, TOUS les signes à l’intérieur changent !`
        };
      }
    },
    {
      id: 'err_lit_v420_3', chapterId: 'calcul-litteral-equations', chapterLabel: 'Calcul littéral & Équations',
      title: 'Signe « − » devant une parenthèse : 2e terme oublié',
      generate() {
        const name = pickName();
        const p = randInt(5, 9), a = randInt(2, 4), b = randInt(3, 8);
        return {
          studentName: name,
          enonce: `Supprimer les parenthèses et réduire <strong>B = ${p}${xVar()} − (${a}${xVar()} − ${b})</strong>.`,
          copieHtml: `<div>J’enlève les parenthèses :</div><div class="err-line">B = ${p}${xVar()} − ${a}${xVar()} − ${b} = <strong>${p - a}${xVar()} − ${b}</strong>.</div>`,
          erreurHtml: `${name} a changé le signe de ${a}${xVar()} mais a oublié de changer le signe de <strong>−${b}</strong> (qui devient <strong>+${b}</strong>) !`,
          correctionHtml: `<div>B = ${p}${xVar()} − ${a}${xVar()} + ${b}</div><div class="err-ok-line">B = <strong>${p - a}${xVar()} + ${b}</strong>.</div>`,
          reflexe: `Un signe « − » devant une parenthèse inverse TOUS les signes à l’intérieur !`
        };
      }
    },
    {
      id: 'err_lit_v420_4', chapterId: 'calcul-litteral-equations', chapterLabel: 'Calcul littéral & Équations',
      title: 'Substitution : coller les chiffres au lieu de multiplier',
      generate() {
        const name = pickName();
        const x = randInt(4, 8);
        return {
          studentName: name,
          enonce: `Calculer <strong>3${xVar()} + 2</strong> pour <strong>${xVar()} = ${x}</strong>.`,
          copieHtml: `<div>Je remplace ${xVar()} par ${x} :</div><div class="err-line">3${x} + 2 = <strong>${30 + x + 2}</strong>.</div>`,
          erreurHtml: `${name} a collé le 3 et le ${x} pour faire ${30 + x} ! Entre un nombre et une lettre, il y a un signe <strong>× caché</strong>.`,
          correctionHtml: `<div>3${xVar()} + 2 = 3 × ${x} + 2 = ${3 * x} + 2</div><div class="err-ok-line">= <strong>${3 * x + 2}</strong>.</div>`,
          reflexe: `Avant de remplacer la lettre par un nombre, réécris toujours le signe × !`
        };
      }
    },

    // --- CH06 : PUISSANCES (+4) ---
    {
      id: 'err_pow_v420_1', chapterId: 'puissances', chapterLabel: 'Puissances',
      title: 'Puissance négative 10⁻³ confondue avec un nombre négatif',
      generate() {
        const name = pickName();
        const n = pick([2, 3, 4]);
        return {
          studentName: name,
          enonce: `Donner l’écriture décimale de <strong>10<sup>−${n}</sup></strong>.`,
          copieHtml: `<div>Comme l’exposant est négatif (−${n}), le résultat est négatif :</div><div class="err-line">10<sup>−${n}</sup> = <strong>−${fmtSp(Math.pow(10, n))}</strong>.</div>`,
          erreurHtml: `${name} a confondu un exposant négatif avec un signe moins devant le nombre ! 10<sup>−${n}</sup> = 1 ÷ 10<sup>${n}</sup> est un petit nombre <strong>POSITIF</strong>.`,
          correctionHtml: `<div>10<sup>−${n}</sup> = ${frac('1', fmtSp(Math.pow(10, n)))}</div><div class="err-ok-line">= <strong>0,${'0'.repeat(n - 1)}1</strong>.</div>`,
          reflexe: `Une puissance négative d’un nombre positif est TOUJOURS positive (comprise entre 0 et 1) !`
        };
      }
    },
    {
      id: 'err_pow_v420_2', chapterId: 'puissances', chapterLabel: 'Puissances',
      title: 'Addition de puissances : 10² + 10³ ≠ 10⁵',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Calculer <strong>10² + 10³</strong>.`,
          copieHtml: `<div>J’additionne les exposants 2 + 3 = 5 :</div><div class="err-line">10² + 10³ = 10⁵ = <strong>100 000</strong>.</div>`,
          erreurHtml: `${name} a utilisé la règle du <strong>PRODUIT</strong> (10² × 10³ = 10⁵) sur une <strong>ADDITION</strong> !`,
          correctionHtml: `<div>On calcule chaque puissance séparément puis on additionne :</div><div class="err-ok-line">10² + 10³ = 100 + 1 000 = <strong>1 100</strong>.</div>`,
          reflexe: `Les règles d’exposants ne fonctionnent QUE pour × et ÷, JAMAIS pour + ou − !`
        };
      }
    },
    {
      id: 'err_pow_v420_3', chapterId: 'puissances', chapterLabel: 'Puissances',
      title: 'Exposant zéro : 7⁰ = 0 au lieu de 1',
      generate() {
        const name = pickName();
        const a = randInt(3, 15);
        return {
          studentName: name,
          enonce: `Calculer <strong>${a}⁰</strong>.`,
          copieHtml: `<div>Comme il y a 0 en exposant, je fais ${a} × 0 :</div><div class="err-line">${a}⁰ = <strong>0</strong>.</div>`,
          erreurHtml: `${name} a confondu ${a}⁰ avec ${a} × 0 ! Par convention (pour garder les règles de puissances cohérentes), tout nombre non nul à la puissance 0 vaut <strong>1</strong>.`,
          correctionHtml: `<div>${a}⁰ = ${a}² ÷ ${a}² = 1</div><div class="err-ok-line">${a}⁰ = <strong>1</strong>.</div>`,
          reflexe: `Pour tout nombre non nul a : <strong>a⁰ = 1</strong> et <strong>a¹ = a</strong> !`
        };
      }
    },
    {
      id: 'err_pow_v420_4', chapterId: 'puissances', chapterLabel: 'Puissances',
      title: 'Quotient 10ᵃ ÷ 10⁻ᵇ : oubli du double moins',
      generate() {
        const name = pickName();
        const a = randInt(3, 7), b = randInt(2, 5);
        return {
          studentName: name,
          enonce: `Écrire ${frac(`10<sup>${a}</sup>`, `10<sup>−${b}</sup>`)} sous la forme 10ⁿ.`,
          copieHtml: `<div>Je fais ${a} − ${b} = ${a - b} :</div><div class="err-line">${frac(`10<sup>${a}</sup>`, `10<sup>−${b}</sup>`)} = <strong>10<sup>${a - b}</sup></strong>.</div>`,
          erreurHtml: `${name} a oublié le signe moins de l’exposant du bas ! Soustraire (−${b}) revient à <strong>ajouter +${b}</strong>.`,
          correctionHtml: `<div>10<sup>${a} − (−${b})</sup> = 10<sup>${a} + ${b}</sup></div><div class="err-ok-line">= <strong>10<sup>${a + b}</sup></strong>.</div>`,
          reflexe: `Dans un quotient de puissances, mets toujours des parenthèses autour d’un exposant négatif : a − (−b) = a + b !`
        };
      }
    },

    // --- CH07 : THALÈS (+4) ---
    {
      id: 'err_thal_v420_1', chapterId: 'thales', chapterLabel: 'Thalès',
      title: 'Réciproque de Thalès : comparer des valeurs arrondies',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `A, M, B et A, N, C sont alignés dans le même ordre avec AM = 4, AB = 7, AN = 5 et AC = 9. Les droites (MN) et (BC) sont-elles parallèles ?`,
          copieHtml: `<div>4 ÷ 7 ≈ 0,6 et 5 ÷ 9 ≈ 0,6 :</div><div class="err-line">Les quotients sont égaux, donc <strong>(MN) // (BC)</strong>.</div>`,
          erreurHtml: `${name} a comparé des <strong>valeurs arrondies</strong> au dixième ! Deux fractions différentes peuvent avoir le même arrondi.`,
          correctionHtml: `<div>Produits en croix exacts : 4 × 9 = 36 et 7 × 5 = 35.</div><div class="err-ok-line">36 ≠ 35 donc 4/7 ≠ 5/9 : d’après la contraposée, les droites ne sont <strong>pas parallèles</strong>.</div>`,
          reflexe: `Ne compare JAMAIS des valeurs arrondies à la calculatrice : utilise les produits en croix exacts !`
        };
      }
    },
    {
      id: 'err_thal_v420_2', chapterId: 'thales', chapterLabel: 'Thalès',
      title: 'Réciproque de Thalès : oubli de l’ordre des points',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `On sait que AM/AB = AN/AC = 0,5 (M sur [AB], mais N est de l’autre côté de A sur la droite (AC)). Peut-on conclure (MN) // (BC) ?`,
          copieHtml: `<div>Les deux quotients valent 0,5 donc ils sont égaux :</div><div class="err-line">D’après la réciproque de Thalès, <strong>(MN) // (BC)</strong>.</div>`,
          erreurHtml: `${name} a oublié la condition sur l’<strong>ordre des points</strong> ! Ici M est du côté de B mais N est du côté opposé à C.`,
          correctionHtml: `<div>Les points A, M, B et A, N, C ne sont PAS alignés dans le même ordre.</div><div class="err-ok-line">La réciproque ne s’applique pas : <strong>(MN) et (BC) ne sont pas parallèles</strong>.</div>`,
          reflexe: `Réciproque de Thalès = quotients égaux <strong>ET</strong> points alignés dans le MÊME ORDRE !`
        };
      }
    },
    {
      id: 'err_thal_v420_3', chapterId: 'thales', chapterLabel: 'Thalès',
      title: 'Configuration papillon : mélanger les deux sécantes',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Papillon de centre A avec (MN) // (BC), M ∈ (AB) et N ∈ (AC). Écrire les rapports de Thalès.`,
          copieHtml: `<div>Je relie les côtés du haut avec ceux du bas :</div><div class="err-line">${frac('AM', 'AC')} = ${frac('AN', 'AB')} = ${frac('MN', 'BC')}.</div>`,
          erreurHtml: `${name} a croisé les deux droites ! M est aligné avec A et <strong>B</strong> (pas C), et N est aligné avec A et <strong>C</strong> (pas B).`,
          correctionHtml: `<div>On suit chaque droite sécante passant par A :</div><div class="err-ok-line">${frac('AM', 'AB')} = ${frac('AN', 'AC')} = ${frac('MN', 'BC')}.</div>`,
          reflexe: `En papillon, suis chaque droite passant par le centre A pour former chaque fraction !`
        };
      }
    },
    {
      id: 'err_thal_v420_4', chapterId: 'thales', chapterLabel: 'Thalès',
      title: 'Utiliser Thalès sans vérifier le parallélisme',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Dans un triangle ABC, M ∈ [AB], N ∈ [AC], AM = 3, AB = 6 et MN = 4 (aucune information sur (MN) et (BC)). Calculer BC.`,
          copieHtml: `<div>D’après le théorème de Thalès, 3/6 = 4/BC :</div><div class="err-line">BC = (6 × 4) ÷ 3 = <strong>8 cm</strong>.</div>`,
          erreurHtml: `${name} a appliqué Thalès alors qu’on ne sait PAS si <strong>(MN) // (BC)</strong> ! Sans parallélisme, le théorème de Thalès est inapplicable.`,
          correctionHtml: `<div>Il manque l’hypothèse fondamentale (MN) // (BC).</div><div class="err-ok-line"><strong>Impossible de calculer BC</strong> sans savoir que (MN) et (BC) sont parallèles !</div>`,
          reflexe: `Vérifie TOUJOURS le parallélisme (codage, énoncé ou deux perpendiculaires à une même droite) avant Thalès !`
        };
      }
    },

    // --- CH08 : STATISTIQUES (+4) ---
    {
      id: 'err_stat_v420_1', chapterId: 'statistiques', chapterLabel: 'Statistiques',
      title: 'Diagramme circulaire : multiplier la fréquence par 100° au lieu de 360°',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Sur 40 élèves, 12 pratiquent le surf (soit 30 %). Quel est l’angle du secteur « Surf » sur un diagramme circulaire ?`,
          copieHtml: `<div>La fréquence vaut 30 %, donc l’angle mesure :</div><div class="err-line">Angle = <strong>30°</strong>.</div>`,
          erreurHtml: `${name} a confondu les pourcentages (sur 100) et les degrés d’un cercle complet (<strong>360°</strong>) !`,
          correctionHtml: `<div>Angle = (12 ÷ 40) × 360° = 0,30 × 360°</div><div class="err-ok-line">= <strong>108°</strong>.</div>`,
          reflexe: `Pour un diagramme circulaire : Angle = Fréquence × 360° !`
        };
      }
    },
    {
      id: 'err_stat_v420_2', chapterId: 'statistiques', chapterLabel: 'Statistiques',
      title: 'Médiane d’un effectif pair : prendre une seule valeur centrale',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Déterminer la médiane des 6 notes rangées : 8 ; 10 ; 12 ; 16 ; 18 ; 19.`,
          copieHtml: `<div>6 ÷ 2 = 3, donc je prends la 3ᵉ valeur :</div><div class="err-line">Médiane = <strong>12</strong>.</div>`,
          erreurHtml: `${name} a pris uniquement la 3ᵉ valeur alors que l’effectif N = 6 est <strong>PAIR</strong> ! Il faut faire la moyenne des 3ᵉ et 4ᵉ valeurs.`,
          correctionHtml: `<div>3 valeurs à gauche (8 ; 10 ; 12) et 3 valeurs à droite (16 ; 18 ; 19) :</div><div class="err-ok-line">Médiane = (12 + 16) ÷ 2 = <strong>14</strong>.</div>`,
          reflexe: `Effectif N pair → médiane = demi-somme des deux valeurs centrales !`
        };
      }
    },
    {
      id: 'err_stat_v420_3', chapterId: 'statistiques', chapterLabel: 'Statistiques',
      title: 'Confondre Moyenne et Médiane (sensibilité aux extrêmes)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Série de 5 notes : 8 ; 10 ; 12 ; 14 ; 16 (médiane = 12). Si on remplace le 16 par 20, la médiane augmente-t-elle ?`,
          copieHtml: `<div>Comme la plus grande note passe de 16 à 20, la série augmente, donc :</div><div class="err-line"><strong>Oui</strong>, la médiane augmente aussi.</div>`,
          erreurHtml: `${name} confond la <strong>moyenne</strong> (qui augmente bien de 12 à 12,8) et la <strong>médiane</strong> (qui ne dépend que de la valeur centrale) !`,
          correctionHtml: `<div>Nouvelle série rangée : 8 ; 10 ; <strong>12</strong> ; 14 ; 20.</div><div class="err-ok-line"><strong>Non</strong> : la 3ᵉ valeur reste exactement <strong>12</strong> !</div>`,
          reflexe: `La moyenne est sensible aux valeurs extrêmes, la médiane ne l’est pas !`
        };
      }
    },
    {
      id: 'err_stat_v420_4', chapterId: 'statistiques', chapterLabel: 'Statistiques',
      title: 'Retrouver une note manquante : faire la moyenne des moyennes',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Maya a 13 de moyenne sur 4 devoirs. Quelle note lui faut-il au 5ᵉ devoir pour passer à 14 de moyenne ?`,
          copieHtml: `<div>Pour passer de 13 à 14, il faut 1 point de plus, donc :</div><div class="err-line">Note nécessaire = <strong>15 / 20</strong>.</div>`,
          erreurHtml: `${name} a oublié que le 5ᵉ devoir doit rattraper 1 point sur chacun des 4 devoirs précédents (+4) en plus de 14 !`,
          correctionHtml: `<div>Total actuel = 4 × 13 = 52 • Total visé sur 5 devoirs = 5 × 14 = 70.</div><div class="err-ok-line">Note nécessaire = 70 − 52 = <strong>18 / 20</strong>.</div>`,
          reflexe: `Passe toujours par la SOMME totale des notes (N × moyenne) !`
        };
      }
    },

    // --- CH09 : PROBABILITÉS (+4) ---
    {
      id: 'err_prob_v420_1', chapterId: 'probabilites', chapterLabel: 'Probabilités',
      title: 'Deux dés à 6 faces : 12 issues au lieu de 36',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `On lance deux dés équilibrés à 6 faces. Quelle est la probabilité d’obtenir un double 6 (6 ; 6) ?`,
          copieHtml: `<div>Il y a 6 faces + 6 faces = 12 issues possibles, donc :</div><div class="err-line">p(double 6) = <strong>${frac('1', '12')}</strong>.</div>`,
          erreurHtml: `${name} a ADDITIONNÉ 6 + 6 au lieu de <strong>MULTIPLIER 6 × 6 = 36</strong> couples équiprobables !`,
          correctionHtml: `<div>Tableau à double entrée : 6 × 6 = 36 couples possibles, un seul vaut (6 ; 6).</div><div class="err-ok-line">p(double 6) = <strong>${frac('1', '36')}</strong>.</div>`,
          reflexe: `Deux épreuves successives → on MULTIPLIE les nombres d’issues (n₁ × n₂) !`
        };
      }
    },
    {
      id: 'err_prob_v420_2', chapterId: 'probabilites', chapterLabel: 'Probabilités',
      title: 'Croire que le hasard a une mémoire',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Une pièce équilibrée vient de tomber 5 fois de suite sur Pile. Au 6ᵉ lancer, quelle est la probabilité d’obtenir Face ?`,
          copieHtml: `<div>Comme Pile est trop sorti, Face va forcément rattraper son retard :</div><div class="err-line">p(Face) est <strong>supérieure à 1/2</strong>.</div>`,
          erreurHtml: `${name} est tombé dans l’illusion du joueur ! Une pièce équilibrée n’a <strong>aucune mémoire</strong> des lancers précédents.`,
          correctionHtml: `<div>Chaque lancer est totalement indépendant des précédents :</div><div class="err-ok-line">p(Face) reste exactement égale à <strong>${frac('1', '2')}</strong> (= 0,5).</div>`,
          reflexe: `Le hasard n’a JAMAIS de mémoire : un lancer équilibré repart toujours à zéro !`
        };
      }
    },
    {
      id: 'err_prob_v420_3', chapterId: 'probabilites', chapterLabel: 'Probabilités',
      title: 'Confondre « A ET B » avec « A OU B »',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `On lance un dé à 6 faces. Quelle est la probabilité d’obtenir un nombre <strong>pair ET supérieur à 3</strong> ?`,
          copieHtml: `<div>Pairs : {2;4;6} et > 3 : {4;5;6}, donc je prends tout {2;4;5;6} :</div><div class="err-line">p = ${frac('4', '6')} = <strong>${frac('2', '3')}</strong>.</div>`,
          erreurHtml: `${name} a calculé « pair <strong>OU</strong> > 3 » ! Avec « <strong>ET</strong> », le nombre doit vérifier les DEUX conditions en même temps (2 n’est pas > 3, et 5 n’est pas pair).`,
          correctionHtml: `<div>Issues à la fois paires ET > 3 : uniquement {4 ; 6} (2 issues).</div><div class="err-ok-line">p = ${frac('2', '6')} = <strong>${frac('1', '3')}</strong>.</div>`,
          reflexe: `ET = les 2 conditions ensemble (intersection) • OU = au moins l’une des 2 (réunion) !`
        };
      }
    },
    {
      id: 'err_prob_v420_4', chapterId: 'probabilites', chapterLabel: 'Probabilités',
      title: 'Croire que les sommes de 2 dés sont équiprobables',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Avec 2 dés à 6 faces, la somme 7 et la somme 12 ont-elles la même probabilité ?`,
          copieHtml: `<div>Les sommes vont de 2 à 12 (11 sommes possibles), donc chacune a 1 chance sur 11 :</div><div class="err-line"><strong>Oui</strong>, elles ont la même probabilité.</div>`,
          erreurHtml: `${name} a oublié qu’il y a <strong>6 façons</strong> d’obtenir 7 ((1;6) à (6;1)) contre <strong>1 seule façon</strong> d’obtenir 12 (6;6) !`,
          correctionHtml: `<div>p(somme = 7) = 6/36 = 1/6  •  p(somme = 12) = 1/36.</div><div class="err-ok-line"><strong>Non</strong> : la somme 7 est 6 fois plus probable que la somme 12 !</div>`,
          reflexe: `Avec 2 dés, ce sont les 36 COUPLES qui sont équiprobables, pas les 11 sommes !`
        };
      }
    },

    // --- CH10 : ESPACE & VOLUMES (+4) ---
    {
      id: 'err_vol_v420_1', chapterId: 'espace-volumes', chapterLabel: 'Espace & Volumes',
      title: 'Agrandissement de rapport k : multiplier le volume par k au lieu de k³',
      generate() {
        const name = pickName();
        const k = pick([2, 3]), v0 = pick([10, 15, 20]);
        return {
          studentName: name,
          enonce: `Une pyramide a un volume de <strong>${v0} cm³</strong>. On multiplie toutes ses longueurs par <strong>k = ${k}</strong>. Quel est le nouveau volume ?`,
          copieHtml: `<div>Je multiplie le volume par ${k} :</div><div class="err-line">V′ = ${v0} × ${k} = <strong>${v0 * k} cm³</strong>.</div>`,
          erreurHtml: `${name} a multiplié par k au lieu de <strong>k³</strong> ! Un volume a 3 dimensions (longueur × largeur × hauteur).`,
          correctionHtml: `<div>Rapport des volumes : k³ = ${k}³ = ${k * k * k}.</div><div class="err-ok-line">V′ = ${v0} × ${k * k * k} = <strong>${v0 * k * k * k} cm³</strong>.</div>`,
          reflexe: `Longueurs × k • Aires × k² • VOLUMES × k³ !`
        };
      }
    },
    {
      id: 'err_vol_v420_2', chapterId: 'espace-volumes', chapterLabel: 'Espace & Volumes',
      title: 'Réduction à mi-hauteur (k = 0,5) : moitié du volume au lieu d’un huitième',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un verre conique de <strong>80 cL</strong> est rempli exactement à mi-hauteur (réduction k = 0,5). Quel volume contient-il ?`,
          copieHtml: `<div>Il est rempli à la moitié de sa hauteur, donc il contient la moitié :</div><div class="err-line">V = 80 ÷ 2 = <strong>40 cL</strong>.</div>`,
          erreurHtml: `${name} a divisé par 2 au lieu de diviser par <strong>2³ = 8</strong> ! Le cône est plus étroit vers la pointe.`,
          correctionHtml: `<div>V′ = 80 × 0,5³ = 80 × 0,125 = 80 ÷ 8</div><div class="err-ok-line">= <strong>10 cL</strong> seulement !</div>`,
          reflexe: `Réduire les dimensions par 2 divise le VOLUME par 2³ = 8 !`
        };
      }
    },
    {
      id: 'err_vol_v420_3', chapterId: 'espace-volumes', chapterLabel: 'Espace & Volumes',
      title: 'Tableau de volumes : 1 dm³ = 10 cm³ au lieu de 1 000 cm³',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Convertir <strong>2,5 L</strong> (= 2,5 dm³) en <strong>cm³</strong>.`,
          copieHtml: `<div>Pour passer des dm aux cm on multiplie par 10, donc :</div><div class="err-line">2,5 dm³ = 2,5 × 10 = <strong>25 cm³</strong>.</div>`,
          erreurHtml: `${name} a utilisé le tableau des longueurs (1 colonne = × 10) au lieu du <strong>tableau des volumes (3 chiffres par colonne = × 1 000)</strong> !`,
          correctionHtml: `<div>1 L = 1 dm³ = 1 000 cm³.</div><div class="err-ok-line">2,5 L = 2,5 × 1 000 = <strong>2 500 cm³</strong>.</div>`,
          reflexe: `Volumes = 3 chiffres par colonne (× 1 000 ou ÷ 1 000 à chaque changement d’unité) !`
        };
      }
    },
    {
      id: 'err_vol_v420_4', chapterId: 'espace-volumes', chapterLabel: 'Espace & Volumes',
      title: 'Cône : oublier le carré sur le rayon R²',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Calculer le volume exact d’un cône de rayon <strong>R = 6 cm</strong> et de hauteur <strong>h = 10 cm</strong>.`,
          copieHtml: `<div>V = (π × 6 × 10) ÷ 3 :</div><div class="err-line">V = <strong>20π cm³</strong>.</div>`,
          erreurHtml: `${name} a oublié le <strong>carré sur le rayon R²</strong> ! L’aire d’un disque est π × R² (= 36π), pas π × R.`,
          correctionHtml: `<div>V = (π × 6² × 10) ÷ 3 = (360π) ÷ 3</div><div class="err-ok-line">= <strong>120π cm³</strong>.</div>`,
          reflexe: `Aire du disque = π × R² → Volume du cône = (π × R² × h) ÷ 3 !`
        };
      }
    },

    // --- CH11 : COSINUS (+4) ---
    {
      id: 'err_cos_v420_1', chapterId: 'cosinus', chapterLabel: 'Cosinus',
      title: 'Calcul d’angle : utiliser la touche cos au lieu de arccos',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Dans ABC rectangle en A, AB = 6 cm et BC = 10 cm (soit cos(∠B) = 0,6). Calculer l’angle ∠B.`,
          copieHtml: `<div>Je tape cos(0,6) sur ma calculatrice :</div><div class="err-line">∠B ≈ <strong>1°</strong> (0,9999).</div>`,
          erreurHtml: `${name} a appuyé sur <strong>cos</strong> au lieu de <strong>arccos (SHIFT + cos)</strong> ! La touche cos attend un angle, pas un quotient.`,
          correctionHtml: `<div>cos(∠B) = 6 ÷ 10 = 0,6 ⇒ ∠B = arccos(0,6)</div><div class="err-ok-line">∠B ≈ <strong>53°</strong> (au degré près).</div>`,
          reflexe: `Chercher une longueur → touche cos • Chercher un angle → touche arccos (SHIFT + cos) !`
        };
      }
    },
    {
      id: 'err_cos_v420_2', chapterId: 'cosinus', chapterLabel: 'Cosinus',
      title: 'Calculatrice restée en mode RADIANS (R) au lieu de DEGRÉS (D)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `ABC rectangle en A avec BC = 10 cm et ∠B = 60°. Calculer AB.`,
          copieHtml: `<div>Je tape 10 × cos(60) sur ma calculatrice (réglée en mode RAD) :</div><div class="err-line">AB = <strong>−9,52 cm</strong> !</div>`,
          erreurHtml: `${name} a laissé sa calculatrice en <strong>mode RADIANS (R)</strong> ! Une longueur ne peut jamais être négative.`,
          correctionHtml: `<div>On passe en mode DEGRÉS (D) : cos(60°) = 0,5.</div><div class="err-ok-line">AB = 10 × 0,5 = <strong>5 cm</strong>.</div>`,
          reflexe: `Avant tout calcul de cosinus, vérifie le petit <strong>D (DEG)</strong> en haut de l’écran !`
        };
      }
    },
    {
      id: 'err_cos_v420_3', chapterId: 'cosinus', chapterLabel: 'Cosinus',
      title: 'Cosinus appliqué dans un triangle NON rectangle',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un triangle quelconque ABC a pour côtés AB = 5 cm, BC = 10 cm et ∠B = 60° (sans angle droit). Un élève écrit cos(60°) = 5/10.`,
          copieHtml: `<div>cos(∠B) = AB / BC = 5 / 10 = 0,5, donc :</div><div class="err-line">J’ai utilisé le cosinus dans ABC.</div>`,
          erreurHtml: `${name} a appliqué la formule du cosinus dans un triangle <strong>quelconque</strong> : la formule CAH n’est valable QUE dans un <strong>triangle RECTANGLE</strong> !`,
          correctionHtml: `<div>Il faut d’abord vérifier (ou prouver) que le triangle est rectangle.</div><div class="err-ok-line">On ne peut utiliser <strong>cos = Adjacent ÷ Hypoténuse</strong> que dans un triangle rectangle !</div>`,
          reflexe: `1re phrase de toute rédaction de cosinus : « Dans le triangle … rectangle en … » !`
        };
      }
    },
    {
      id: 'err_cos_v420_4', chapterId: 'cosinus', chapterLabel: 'Cosinus',
      title: 'S’arrêter à cos(∠B) sans calculer l’angle',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Dans ABC rectangle en A, AB = 5 cm et BC = 10 cm. Calculer la mesure de l’angle ∠B.`,
          copieHtml: `<div>cos(∠B) = AB ÷ BC = 5 ÷ 10 = 0,5, donc :</div><div class="err-line">L’angle ∠B mesure <strong>0,5°</strong>.</div>`,
          erreurHtml: `${name} a confondu la valeur du <strong>cosinus (0,5)</strong> avec la mesure de l’<strong>angle en degrés</strong> !`,
          correctionHtml: `<div>cos(∠B) = 0,5 ⇒ ∠B = arccos(0,5)</div><div class="err-ok-line">∠B = <strong>60°</strong>.</div>`,
          reflexe: `0,5 est le cosinus de l’angle : pense toujours à l’étape finale <strong>arccos(0,5) = 60°</strong> !`
        };
      }
    },

    // --- CH12 : TRANSFORMATIONS (+4) ---
    {
      id: 'err_trans_v420_1', chapterId: 'transformations', chapterLabel: 'Transformations',
      title: 'Translation inverse : ajouter Δx au lieu de soustraire',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Par la translation (+5 ; −2), un point M a pour image M′(4 ; 1). Retrouver l’abscisse de M.`,
          copieHtml: `<div>J’applique (+5) à 4 :</div><div class="err-line">x = 4 + 5 = <strong>9</strong>.</div>`,
          erreurHtml: `${name} a appliqué la translation une 2ᵉ fois au lieu de faire le <strong>déplacement opposé (−5)</strong> pour revenir en arrière !`,
          correctionHtml: `<div>M′(4 ; 1) vient de M en faisant +5, donc on recule de 5 :</div><div class="err-ok-line">x = 4 − 5 = <strong>−1</strong> (et y = 1 + 2 = 3 → M(−1 ; 3) ✓).</div>`,
          reflexe: `Image M → M′ : +Δx • Antécédent M′ → M : −Δx (déplacement inverse) !`
        };
      }
    },
    {
      id: 'err_trans_v420_2', chapterId: 'transformations', chapterLabel: 'Transformations',
      title: 'Angle d’une rosace divisé par 180° au lieu de 360°',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Une rosace régulière possède 6 pétales identiques autour d’un centre O. Quel est l’angle minimal de rotation d’un pétale au suivant ?`,
          copieHtml: `<div>180° ÷ 6 = 30°, donc :</div><div class="err-line">L’angle de rotation vaut <strong>30°</strong>.</div>`,
          erreurHtml: `${name} a divisé 180° (un demi-tour) au lieu d’un <strong>tour complet (360°)</strong> !`,
          correctionHtml: `<div>Un tour complet autour du centre O vaut 360° :</div><div class="err-ok-line">360° ÷ 6 = <strong>60°</strong>.</div>`,
          reflexe: `Dans un polygone régulier ou une rosace à n branches : angle élémentaire = 360° ÷ n !`
        };
      }
    },
    {
      id: 'err_trans_v420_3', chapterId: 'transformations', chapterLabel: 'Transformations',
      title: 'Symétrie centrale confondue avec rotation de 90°',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Une symétrie centrale de centre O équivaut à une rotation de centre O et de quel angle ?`,
          copieHtml: `<div>C’est un quart de tour, donc :</div><div class="err-line">Une rotation de <strong>90°</strong>.</div>`,
          erreurHtml: `${name} a confondu le quart de tour (90°) avec le <strong>demi-tour (180°)</strong> ! Dans une symétrie centrale, O est le milieu de [MM′], donc ∠MOM′ = 180°.`,
          correctionHtml: `<div>Symétrie centrale = demi-tour exact autour de O :</div><div class="err-ok-line">Angle = <strong>180°</strong> (horaire ou anti-horaire, c’est identique).</div>`,
          reflexe: `Symétrie centrale = Rotation de <strong>180°</strong> (demi-tour) !`
        };
      }
    },
    {
      id: 'err_trans_v420_4', chapterId: 'transformations', chapterLabel: 'Transformations',
      title: 'Oublier la conservation des aires après une rotation',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un triangle d’aire 18 cm² subit une rotation de 90°. Quelle est l’aire de son image ?`,
          copieHtml: `<div>Comme la figure a tourné de 90°, sa base et sa hauteur ont changé :</div><div class="err-line">On ne peut pas connaître son aire sans mesurer.</div>`,
          erreurHtml: `${name} a oublié que toute rotation est une <strong>isométrie</strong> : elle déplace la figure sans jamais la déformer !`,
          correctionHtml: `<div>Or la rotation conserve les longueurs et les aires :</div><div class="err-ok-line">L’aire de l’image vaut exactement <strong>18 cm²</strong>.</div>`,
          reflexe: `Symétries, translations et rotations conservent TOUTES longueurs, angles, parallélisme et aires !`
        };
      }
    },

    // --- CH13 : GRANDEURS COMPOSÉES (+4) ---
    {
      id: 'err_vit_v420_1', chapterId: 'grandeurs-composees', chapterLabel: 'Grandeurs composées',
      title: 'Conversion inverse : 1,4 h ≠ 1 h 40 min',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Convertir <strong>1,4 h</strong> en heures et minutes.`,
          copieHtml: `<div>Après la virgule il y a un 4, donc 40 minutes :</div><div class="err-line">1,4 h = <strong>1 h 40 min</strong>.</div>`,
          erreurHtml: `${name} a multiplié 0,4 par 100 au lieu de <strong>60</strong> ! 1 heure = 60 minutes.`,
          correctionHtml: `<div>0,4 h = 0,4 × 60 min = 24 min.</div><div class="err-ok-line">1,4 h = <strong>1 h 24 min</strong>.</div>`,
          reflexe: `Heures décimales → minutes : multiplie la partie décimale par <strong>60</strong> !`
        };
      }
    },
    {
      id: 'err_vit_v420_2', chapterId: 'grandeurs-composees', chapterLabel: 'Grandeurs composées',
      title: 'Vitesse moyenne aller-retour : moyenne des 2 vitesses',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un cycliste monte 12 km à 12 km/h (1 h) puis redescend 12 km à 36 km/h (20 min). Quelle est sa vitesse moyenne sur l’aller-retour ?`,
          copieHtml: `<div>Je fais la moyenne des deux vitesses :</div><div class="err-line">(12 + 36) ÷ 2 = <strong>24 km/h</strong>.</div>`,
          erreurHtml: `${name} a oublié que le cycliste passe <strong>3 fois plus de temps</strong> à 12 km/h qu’à 36 km/h ! On ne fait JAMAIS la moyenne des vitesses.`,
          correctionHtml: `<div>Distance totale = 24 km • Temps total = 1 h 20 min = 4/3 h.</div><div class="err-ok-line">v = 24 ÷ (4/3) = 24 × 3 ÷ 4 = <strong>18 km/h</strong>.</div>`,
          reflexe: `Vitesse moyenne globale = (Distance TOTALE) ÷ (Temps TOTAL) !`
        };
      }
    },
    {
      id: 'err_vit_v420_3', chapterId: 'grandeurs-composees', chapterLabel: 'Grandeurs composées',
      title: 'Calcul de durée inversé : v ÷ d au lieu de d ÷ v',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Combien d’heures faut-il pour parcourir <strong>45 km</strong> à <strong>90 km/h</strong> ?`,
          copieHtml: `<div>Je divise le plus grand par le plus petit :</div><div class="err-line">t = 90 ÷ 45 = <strong>2 heures</strong>.</div>`,
          erreurHtml: `${name} a inversé la formule (v ÷ d au lieu de <strong>d ÷ v</strong>) ! En 2 h à 90 km/h, on ferait 180 km, pas 45 km.`,
          correctionHtml: `<div>t = d ÷ v = 45 ÷ 90</div><div class="err-ok-line">= <strong>0,5 h</strong> (= 30 min).</div>`,
          reflexe: `v = d ÷ t ⇒ t = d ÷ v (et vérifie toujours ton résultat en refaisant v × t = d) !`
        };
      }
    },
    {
      id: 'err_vit_v420_4', chapterId: 'grandeurs-composees', chapterLabel: 'Grandeurs composées',
      title: 'Énergie électrique : oublier de convertir les watts en kW',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Un radiateur de <strong>2 000 W</strong> fonctionne pendant <strong>3 heures</strong>. Quelle énergie en <strong>kWh</strong> consomme-t-il ?`,
          copieHtml: `<div>E = P × t = 2 000 × 3 :</div><div class="err-line">E = <strong>6 000 kWh</strong>.</div>`,
          erreurHtml: `${name} a calculé des <strong>Wh</strong> et non des <strong>kWh</strong> ! 2 000 W = 2 kW (1 kW = 1 000 W).`,
          correctionHtml: `<div>P = 2 000 W = 2 kW → E = 2 × 3</div><div class="err-ok-line">= <strong>6 kWh</strong>.</div>`,
          reflexe: `Pour obtenir des kWh, convertis toujours la puissance en kW (÷ 1 000) et le temps en heures !`
        };
      }
    },

    // --- CH14 : ARITHMÉTIQUE (+4) ---
    {
      id: 'err_arith_v420_1', chapterId: 'arithmetique', chapterLabel: 'Arithmétique',
      title: 'Croire que 1 est un nombre premier',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Donner les 5 premiers nombres premiers.`,
          copieHtml: `<div>Je commence par 1 :</div><div class="err-line"><strong>1 ; 2 ; 3 ; 5 ; 7</strong>.</div>`,
          erreurHtml: `${name} a inclus 1 ! Or un nombre premier doit avoir <strong>EXACTEMENT DEUX diviseurs distincts</strong> (1 n’en a qu’un seul : lui-même).`,
          correctionHtml: `<div>Le plus petit nombre premier est 2 (seul premier pair).</div><div class="err-ok-line">Les 5 premiers nombres premiers sont : <strong>2 ; 3 ; 5 ; 7 ; 11</strong>.</div>`,
          reflexe: `1 n’est JAMAIS premier : la liste commence toujours par 2 ; 3 ; 5 ; 7 ; 11… !`
        };
      }
    },
    {
      id: 'err_arith_v420_2', chapterId: 'arithmetique', chapterLabel: 'Arithmétique',
      title: 'Boîtes à remplir : oublier la boîte supplémentaire pour le reste',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `On veut ranger <strong>175 œufs</strong> dans des boîtes de <strong>12 œufs</strong>. Combien de boîtes au minimum faut-il pour TOUS les ranger ?`,
          copieHtml: `<div>175 = 12 × 14 + 7, donc le quotient est 14 :</div><div class="err-line">Il faut <strong>14 boîtes</strong>.</div>`,
          erreurHtml: `${name} a abandonné les <strong>7 œufs restants</strong> sans boîte ! Il faut une boîte supplémentaire (incomplète).`,
          correctionHtml: `<div>14 boîtes pleines + 1 boîte pour les 7 œufs restants :</div><div class="err-ok-line">14 + 1 = <strong>15 boîtes</strong> au minimum.</div>`,
          reflexe: `Problème de boîtes/bus à remplir : si le reste r > 0, ajoute toujours +1 au quotient !`
        };
      }
    },
    {
      id: 'err_arith_v420_3', chapterId: 'arithmetique', chapterLabel: 'Arithmétique',
      title: 'Engrenages : confondre PPCM (dents) et nombre de tours',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Une roue A (10 dents) entraîne une roue B (15 dents). Au bout de combien de <strong>tours de la roue A</strong> reviennent-elles au départ ?`,
          copieHtml: `<div>PPCM(10 ; 15) = 30, donc :</div><div class="err-line">Elles reviennent au départ au bout de <strong>30 tours de A</strong>.</div>`,
          erreurHtml: `${name} a confondu les <strong>30 DENTS</strong> passées avec le nombre de <strong>TOURS</strong> !`,
          correctionHtml: `<div>PPCM(10 ; 15) = 30 dents passées → 30 ÷ 10 dents/tour :</div><div class="err-ok-line">= <strong>3 tours de A</strong> (et 30 ÷ 15 = 2 tours de B).</div>`,
          reflexe: `Engrenages : le PPCM donne le nombre de DENTS ; divise par les dents de la roue pour avoir ses TOURS !`
        };
      }
    },
    {
      id: 'err_arith_v420_4', chapterId: 'arithmetique', chapterLabel: 'Arithmétique',
      title: 'Confusion entre « 3 est multiple de 9 » et « 3 est diviseur de 9 »',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `L’affirmation « <strong>3 est un multiple de 9</strong> » est-elle vraie ou fausse ?`,
          copieHtml: `<div>Comme 9 = 3 × 3, 3 et 9 sont dans la même table, donc :</div><div class="err-line"><strong>Vrai</strong>, 3 est un multiple de 9.</div>`,
          erreurHtml: `${name} a inversé multiple et diviseur ! Un multiple non nul de 9 est toujours ≥ 9 (9, 18, 27…).`,
          correctionHtml: `<div>9 = 3 × 3 signifie que 9 est un multiple de 3, et que 3 est un DIVISEUR de 9.</div><div class="err-ok-line"><strong>Faux</strong> : 3 est un diviseur de 9 (et non un multiple).</div>`,
          reflexe: `Diviseur ≤ nombre ≤ Multiple (pour des entiers positifs non nuls) !`
        };
      }
    },

    // --- CH15 : TRIANGLES ÉGAUX (+4) ---
    {
      id: 'err_treg_v420_1', chapterId: 'triangles-egaux', chapterLabel: 'Triangles égaux',
      title: 'Ordre des sommets homologues inversé',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `ABC et DEF sont égaux avec <strong>A ↔ E</strong>, <strong>B ↔ F</strong> et <strong>C ↔ D</strong>. Si AB = 6 cm, quel côté de DEF mesure 6 cm ?`,
          copieHtml: `<div>Dans l’ordre alphabétique AB correspond au 1er côté DE, donc :</div><div class="err-line"><strong>DE = 6 cm</strong>.</div>`,
          erreurHtml: `${name} n’a pas suivi la correspondance donnée ! A ↔ E et B ↔ F, donc le côté homologue de [AB] est <strong>[EF]</strong>.`,
          correctionHtml: `<div>A ↔ E et B ↔ F ⇒ [AB] correspond à [EF].</div><div class="err-ok-line">Donc <strong>EF = 6 cm</strong>.</div>`,
          reflexe: `Suis toujours l’appariement exact des sommets homologues (pas l’ordre alphabétique) !`
        };
      }
    },
    {
      id: 'err_treg_v420_2', chapterId: 'triangles-egaux', chapterLabel: 'Triangles égaux',
      title: 'Oublier de citer le côté commun dans une démonstration CCC',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Dans un parallélogramme ABCD coupé par la diagonale [AC], démontrer que ABC et CDA sont égaux.`,
          copieHtml: `<div>On a AB = CD et BC = AD :</div><div class="err-line">On a 2 côtés égaux, donc d’après CCC ils sont égaux.</div>`,
          erreurHtml: `${name} n’a cité que <strong>2 égalités</strong> ! Pour appliquer le cas CCC, il faut obligatoirement citer la <strong>3ᵉ égalité : le côté commun [AC]</strong>.`,
          correctionHtml: `<div>AB = CD, BC = AD et [AC] est un côté commun aux deux triangles.</div><div class="err-ok-line">Les 3 côtés sont deux à deux égaux (cas CCC), donc ABC et CDA sont égaux ✓.</div>`,
          reflexe: `CCC, CAC et ACA demandent TOUJOURS 3 égalités explicites dans la rédaction !`
        };
      }
    },
    {
      id: 'err_treg_v420_3', chapterId: 'triangles-egaux', chapterLabel: 'Triangles égaux',
      title: 'Croire que deux triangles de même aire sont égaux',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Deux triangles ont tous les deux une aire de 12 cm². Sont-ils obligatoirement égaux (superposables) ?`,
          copieHtml: `<div>Comme ils ont exactement la même aire, ils ont la même taille :</div><div class="err-line"><strong>Oui</strong>, ils sont forcément égaux.</div>`,
          erreurHtml: `${name} a inversé la propriété ! Deux triangles égaux ont même aire, mais la réciproque est <strong>FAUSSE</strong> (ex : base 6 × h 4 et base 12 × h 2 ont tous deux une aire de 12 cm²).`,
          correctionHtml: `<div>Contre-exemple : triangle rectangle (6 × 4 ÷ 2 = 12) et triangle rectangle (12 × 2 ÷ 2 = 12).</div><div class="err-ok-line"><strong>Non</strong>, ils ne sont pas forcément superposables !</div>`,
          reflexe: `Égaux ⇒ même aire, MAIS même aire ⇏ égaux !`
        };
      }
    },
    {
      id: 'err_treg_v420_4', chapterId: 'triangles-egaux', chapterLabel: 'Triangles égaux',
      title: 'Somme des angles oubliée avant de transférer l’angle homologue',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `ABC et MNP sont égaux (A↔M, B↔N, C↔P) avec ∠A = 50° et ∠B = 70°. Calculer ∠P.`,
          copieHtml: `<div>∠P = 50° + 70° :</div><div class="err-line">∠P = <strong>120°</strong>.</div>`,
          erreurHtml: `${name} a oublié de soustraire 120° à <strong>180°</strong> ! La somme des 3 angles d’un triangle vaut 180°.`,
          correctionHtml: `<div>∠C = 180° − (50° + 70°) = 60°.</div><div class="err-ok-line">Comme C ↔ P, <strong>∠P = 60°</strong>.</div>`,
          reflexe: `3ᵉ angle d’un triangle = 180° − (somme des 2 autres) !`
        };
      }
    },

    // --- CH16 : NOTION DE FONCTION (+4) ---
    {
      id: 'err_func_v420_1', chapterId: 'notion-fonction', chapterLabel: 'Notion de fonction',
      title: 'Chercher un antécédent en calculant une image',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Soit f(x) = 3x − 5. Trouver l’<strong>antécédent de 10</strong> par f.`,
          copieHtml: `<div>Je remplace x par 10 :</div><div class="err-line">f(10) = 3 × 10 − 5 = <strong>25</strong>.</div>`,
          erreurHtml: `${name} a calculé l’<strong>IMAGE</strong> de 10 ! Pour trouver un <strong>antécédent</strong>, il faut résoudre l’équation <strong>f(x) = 10</strong>.`,
          correctionHtml: `<div>3x − 5 = 10 ⇒ 3x = 15</div><div class="err-ok-line">x = 15 ÷ 3 = <strong>5</strong> (vérif. : f(5) = 3×5 − 5 = 10 ✓).</div>`,
          reflexe: `Image de a = calculer f(a) • Antécédent de b = résoudre f(x) = b !`
        };
      }
    },
    {
      id: 'err_func_v420_2', chapterId: 'notion-fonction', chapterLabel: 'Notion de fonction',
      title: 'Oublier le 2e antécédent négatif pour f(x) = x²',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Soit g(x) = x². Quels sont TOUS les antécédents de 9 par g ?`,
          copieHtml: `<div>√9 = 3, donc :</div><div class="err-line">Le seul antécédent de 9 est <strong>3</strong>.</div>`,
          erreurHtml: `${name} a oublié que <strong>(−3)² = (−3) × (−3) = +9</strong> aussi ! Un nombre peut avoir plusieurs antécédents.`,
          correctionHtml: `<div>g(3) = 3² = 9 et g(−3) = (−3)² = 9.</div><div class="err-ok-line">Les antécédents de 9 sont <strong>3 et −3</strong>.</div>`,
          reflexe: `Pour x² = a (avec a > 0), il y a TOUJOURS deux antécédents : √a et −√a !`
        };
      }
    },
    {
      id: 'err_func_v420_3', chapterId: 'notion-fonction', chapterLabel: 'Notion de fonction',
      title: 'Tableau de valeurs : lire de haut en bas pour un antécédent',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Tableau : x = 2 → f(x) = 5 ; x = 5 → f(x) = 11. Quel est l’<strong>antécédent de 5</strong> ?`,
          copieHtml: `<div>Je cherche 5 dans la ligne x et je lis dessous :</div><div class="err-line">L’antécédent de 5 est <strong>11</strong>.</div>`,
          erreurHtml: `${name} a lu dans le mauvais sens ! 11 est l’image de 5 ; pour l’antécédent de 5, on cherche 5 dans la ligne <strong>f(x) (en bas)</strong> et on remonte !`,
          correctionHtml: `<div>On repère f(x) = 5 en bas, puis on lit la case au-dessus :</div><div class="err-ok-line">L’antécédent de 5 est <strong>2</strong>.</div>`,
          reflexe: `Tableau : Image = haut → bas • Antécédent = bas → haut !`
        };
      }
    },
    {
      id: 'err_func_v420_4', chapterId: 'notion-fonction', chapterLabel: 'Notion de fonction',
      title: 'Coordonnées d’un point de la courbe inversées',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Le point A(4 ; 9) appartient à la courbe représentative de f. Quelle égalité est vraie ?`,
          copieHtml: `<div>f(9) = 4, donc :</div><div class="err-line"><strong>L’image de 9 est 4</strong>.</div>`,
          erreurHtml: `${name} a inversé abscisse et ordonnée ! Tout point de la courbe a pour coordonnées <strong>(x ; f(x))</strong>.`,
          correctionHtml: `<div>Abscisse x = 4 et ordonnée f(4) = 9 :</div><div class="err-ok-line"><strong>f(4) = 9</strong> (l’image de 4 est 9).</div>`,
          reflexe: `Point (x ; y) sur la courbe ⇔ f(x) = y (1er nombre dans la parenthèse) !`
        };
      }
    },

    // --- CH17 : MILIEUX & CERCLE CIRCONSCRIT (+4) ---
    {
      id: 'err_cerc_v420_1', chapterId: 'milieux-cercle-circonscrit', chapterLabel: 'Milieux & Cercle circonscrit',
      title: 'Centre du cercle circonscrit placé au sommet de l’angle droit',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `ABC est rectangle en A. Où se situe le centre O de son cercle circonscrit ?`,
          copieHtml: `<div>Comme A est l’angle droit, c’est le sommet principal :</div><div class="err-line">Le centre O est le <strong>sommet A</strong>.</div>`,
          erreurHtml: `${name} a oublié que le cercle doit passer par A, B et C (or le centre d’un cercle ne peut jamais être SUR le cercle !).`,
          correctionHtml: `<div>Le centre O est équidistant de A, B et C (OA = OB = OC) :</div><div class="err-ok-line">Le centre O est le <strong>milieu de l’hypoténuse [BC]</strong>.</div>`,
          reflexe: `Triangle rectangle → centre du cercle circonscrit = MILIEU de l’hypoténuse !`
        };
      }
    },
    {
      id: 'err_cerc_v420_2', chapterId: 'milieux-cercle-circonscrit', chapterLabel: 'Milieux & Cercle circonscrit',
      title: 'Droite des milieux appliquée avec 1 seul milieu',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Dans ABC (BC = 10 cm), I est le milieu de [AB] et J est un point quelconque de [AC]. Que vaut IJ ?`,
          copieHtml: `<div>D’après le théorème de la droite des milieux :</div><div class="err-line">IJ = 10 ÷ 2 = <strong>5 cm</strong>.</div>`,
          erreurHtml: `${name} n’a pas vérifié que J était aussi le milieu de [AC] ! Avec un seul milieu, le segment [IJ] n’est pas parallèle à [BC] et ne mesure pas BC ÷ 2.`,
          correctionHtml: `<div>Il faut obligatoirement que les DEUX points I et J soient des milieux.</div><div class="err-ok-line"><strong>Impossible de calculer IJ</strong> avec ces données !</div>`,
          reflexe: `Droite des milieux : vérifie toujours les DEUX milieux avant de diviser par 2 !`
        };
      }
    },
    {
      id: 'err_cerc_v420_3', chapterId: 'milieux-cercle-circonscrit', chapterLabel: 'Milieux & Cercle circonscrit',
      title: 'Réciproque du cercle appliquée sur une simple corde (non diamètre)',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `A, B et C sont 3 points d’un cercle de centre O, mais [BC] ne passe PAS par O. Le triangle ABC est-il rectangle en A ?`,
          copieHtml: `<div>ABC est inscrit dans un cercle, donc :</div><div class="err-line"><strong>Oui</strong>, ABC est rectangle en A.</div>`,
          erreurHtml: `${name} a oublié la condition clé : le côté [BC] doit être un <strong>DIAMÈTRE</strong> (passer par le centre O) !`,
          correctionHtml: `<div>[BC] est une simple corde qui ne passe pas par O.</div><div class="err-ok-line"><strong>Non</strong>, on ne peut pas conclure que ABC est rectangle en A !</div>`,
          reflexe: `Triangle inscrit rectangle ⇔ l’un des côtés est un DIAMÈTRE passant par le centre O !`
        };
      }
    },
    {
      id: 'err_cerc_v420_4', chapterId: 'milieux-cercle-circonscrit', chapterLabel: 'Milieux & Cercle circonscrit',
      title: 'Médiane issue de l’angle droit : diviser OA par 2 pour trouver BC',
      generate() {
        const name = pickName();
        const oa = pick([4, 4.5, 5, 6.5]);
        return {
          studentName: name,
          enonce: `ABC est rectangle en A, O est le milieu de [BC] et la médiane OA mesure <strong>${fmtFr(oa)} cm</strong>. Calculer l’hypoténuse BC.`,
          copieHtml: `<div>Je divise OA par 2 :</div><div class="err-line">BC = ${fmtFr(oa)} ÷ 2 = <strong>${fmtFr(oa / 2)} cm</strong>.</div>`,
          erreurHtml: `${name} a divisé au lieu de <strong>multiplier par 2</strong> ! OA est un RAYON, donc le diamètre BC est deux fois plus grand.`,
          correctionHtml: `<div>OA = OB = OC = ${fmtFr(oa)} cm ⇒ BC = 2 × OA</div><div class="err-ok-line">BC = 2 × ${fmtFr(oa)} = <strong>${fmtFr(oa * 2)} cm</strong>.</div>`,
          reflexe: `Médiane OA = rayon • Hypoténuse BC = diamètre = 2 × OA !`
        };
      }
    },

    // --- CH18 : SCRATCH & ALGORITHMIQUE (+4) ---
    {
      id: 'err_scr_v420_1', chapterId: 'pensee-informatique-scratch', chapterLabel: 'Scratch & Algorithmique',
      title: 'Boucle répéter : n’exécuter le bloc qu’une seule fois',
      generate() {
        const name = pickName();
        const s0 = randInt(3, 10), rep = randInt(4, 6), add = randInt(2, 5);
        return {
          studentName: name,
          enonce: `Script : « mettre S à ${s0} ; répéter ${rep} fois [ ajouter ${add} à S ] ». Quelle est la valeur finale de S ?`,
          copieHtml: `<div>Je fais ${s0} + ${add} :</div><div class="err-line">S = <strong>${s0 + add}</strong>.</div>`,
          erreurHtml: `${name} n’a exécuté l’instruction qu’<strong>1 seule fois</strong> au lieu de ${rep} fois !`,
          correctionHtml: `<div>On ajoute ${add} exactement ${rep} fois : ${rep} × ${add} = ${rep * add}.</div><div class="err-ok-line">S = ${s0} + ${rep * add} = <strong>${s0 + rep * add}</strong>.</div>`,
          reflexe: `répéter n fois [ ajouter k ] → on ajoute au total (n × k) !`
        };
      }
    },
    {
      id: 'err_scr_v420_2', chapterId: 'pensee-informatique-scratch', chapterLabel: 'Scratch & Algorithmique',
      title: 'Condition stricte (x > 8) évaluée vraie pour x = 8',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Script : « si (x > 8) alors [ R = x + 10 ] sinon [ R = x × 2 ] ». Que vaut R pour <strong>x = 8</strong> ?`,
          copieHtml: `<div>x vaut 8, donc j’entre dans la branche « alors » :</div><div class="err-line">R = 8 + 10 = <strong>18</strong>.</div>`,
          erreurHtml: `${name} a confondu « <strong>></strong> » (strictement supérieur) et « <strong>≥</strong> » (supérieur ou égal) ! 8 > 8 est <strong>FAUX</strong>.`,
          correctionHtml: `<div>8 > 8 est faux → on exécute la branche « sinon » :</div><div class="err-ok-line">R = 8 × 2 = <strong>16</strong>.</div>`,
          reflexe: `Attention au cas limite d’égalité : 8 > 8 est FAUX, mais 8 ≥ 8 est VRAI !`
        };
      }
    },
    {
      id: 'err_scr_v420_3', chapterId: 'pensee-informatique-scratch', chapterLabel: 'Scratch & Algorithmique',
      title: 'Traduire un script en calcul littéral : parenthèses oubliées',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Script : « mettre R à (x + 4) ; mettre R à (R × 2) ». Quelle expression littérale correspond à R ?`,
          copieHtml: `<div>On ajoute 4 puis on multiplie par 2 :</div><div class="err-line">R = <strong>x + 4 × 2</strong> (= x + 8).</div>`,
          erreurHtml: `${name} a oublié les <strong>parenthèses</strong> ! Sans parenthèses, la multiplication est prioritaire et ne porte que sur 4, pas sur tout (x + 4).`,
          correctionHtml: `<div>On multiplie TOUT le résultat précédent (x + 4) par 2 :</div><div class="err-ok-line">R = <strong>2(x + 4)</strong> = 2x + 8.</div>`,
          reflexe: `Si une addition est faite AVANT une multiplication dans Scratch, mets des parenthèses !`
        };
      }
    },
    {
      id: 'err_scr_v420_4', chapterId: 'pensee-informatique-scratch', chapterLabel: 'Scratch & Algorithmique',
      title: 'Pentagone régulier : tourner de 108° au lieu de 72°',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `De quel angle le lutin Scratch doit-il tourner pour tracer un pentagone régulier (5 côtés) ?`,
          copieHtml: `<div>Les angles intérieurs d’un pentagone valent 108°, donc :</div><div class="err-line">Tourner de <strong>108°</strong>.</div>`,
          erreurHtml: `${name} a donné l’angle <strong>intérieur</strong> ! Le lutin tourne toujours de l’angle <strong>extérieur (360° ÷ n)</strong>.`,
          correctionHtml: `<div>Angle extérieur = 360° ÷ 5 (= 180° − 108°)</div><div class="err-ok-line">= <strong>72°</strong>.</div>`,
          reflexe: `Polygone régulier à n côtés dans Scratch → toujours tourner de <strong>360° ÷ n</strong> !`
        };
      }
    },

    // --- CH19 : MODÈLES EN BARRES (+4) ---
    {
      id: 'err_bar_v420_1', chapterId: 'modeles-en-barres', chapterLabel: 'Modèles en barres',
      title: 'Écart multiplicatif : diviser par k au lieu de (k − 1)',
      generate() {
        const name = pickName();
        const one = randInt(6, 15), diff = one * 3;
        return {
          studentName: name,
          enonce: `Maya a <strong>4 fois plus</strong> de billes que Léo, et elle a <strong>${diff} billes DE PLUS</strong> que Léo. Combien Léo a-t-il de billes ?`,
          copieHtml: `<div>Maya a 4 fois plus, donc je divise ${diff} par 4 :</div><div class="err-line">Léo = ${diff} ÷ 4 = <strong>${fmtFr(diff / 4)} billes</strong>.</div>`,
          erreurHtml: `${name} a divisé l’écart par 4 au lieu de <strong>4 − 1 = 3 parts</strong> ! L’excédent de Maya correspond aux 3 cases qui dépassent la barre de Léo.`,
          correctionHtml: `<div>Écart = 4 parts − 1 part = 3 parts égales = ${diff} billes.</div><div class="err-ok-line">1 part (Léo) = ${diff} ÷ 3 = <strong>${one} billes</strong> (Maya = ${one * 4}).</div>`,
          reflexe: `Total connu (« k fois plus ») → ÷ (k + 1) • Écart connu (« k fois plus ») → ÷ (k − 1) !`
        };
      }
    },
    {
      id: 'err_bar_v420_2', chapterId: 'modeles-en-barres', chapterLabel: 'Modèles en barres',
      title: 'Comparaison : s’arrêter à la petite part quand on demande la grande',
      generate() {
        const name = pickName();
        const sm = randInt(8, 20), diff = randInt(4, 10) * 2, tot = 2 * sm + diff, big = sm + diff;
        return {
          studentName: name,
          enonce: `Une raquette et une balle coûtent <strong>${tot} €</strong>. La raquette coûte <strong>${diff} € de plus</strong> que la balle. Quel est le prix de la <strong>RAQUETTE</strong> ?`,
          copieHtml: `<div>(${tot} − ${diff}) ÷ 2 = ${sm} €, donc :</div><div class="err-line">La raquette coûte <strong>${sm} €</strong>.</div>`,
          erreurHtml: `${name} a bien trouvé le prix de la <strong>BALLE</strong> (${sm} €), mais a oublié d’ajouter ${diff} € pour obtenir le prix de la RAQUETTE !`,
          correctionHtml: `<div>Balle = ${sm} € → Raquette = ${sm} + ${diff}</div><div class="err-ok-line">= <strong>${big} €</strong> (vérif. : ${sm} + ${big} = ${tot} € ✓).</div>`,
          reflexe: `Relis toujours le dernier mot de la question (petite ou grande barre ?) et vérifie la somme !`
        };
      }
    },
    {
      id: 'err_bar_v420_3', chapterId: 'modeles-en-barres', chapterLabel: 'Modèles en barres',
      title: 'Fraction de barre : multiplier par 3/5 au lieu de diviser par 3 puis × 5',
      generate() {
        const name = pickName();
        const one = randInt(6, 18), known = 3 * one, tot = 5 * one;
        return {
          studentName: name,
          enonce: `Les <strong>3/5</strong> d’un réservoir représentent <strong>${known} L</strong>. Quelle est la capacité TOTALE du réservoir ?`,
          copieHtml: `<div>Je calcule (3/5) de ${known} L :</div><div class="err-line">Capacité = ${known} × 3 ÷ 5 = <strong>${fmtFr(known * 3 / 5)} L</strong>.</div>`,
          erreurHtml: `${name} a trouvé une capacité totale PLUS PETITE que la partie remplie (${known} L) ! Les ${known} L représentent déjà 3 cases sur 5.`,
          correctionHtml: `<div>3 cases = ${known} L ⇒ 1 case = ${known} ÷ 3 = ${one} L.</div><div class="err-ok-line">Capacité totale (5 cases) = 5 × ${one} = <strong>${tot} L</strong>.</div>`,
          reflexe: `Vérifie toujours le sens : le total doit être PLUS GRAND que la fraction connue !`
        };
      }
    },
    {
      id: 'err_bar_v420_4', chapterId: 'modeles-en-barres', chapterLabel: 'Modèles en barres',
      title: 'Transfert entre deux barres : oublier qu’un don modifie les DEUX barres',
      generate() {
        const name = pickName();
        return {
          studentName: name,
          enonce: `Léo a 3 fois plus de cartes que Maya. Quand Léo donne <strong>14 cartes</strong> à Maya, ils ont le même nombre de cartes. Combien avaient-ils ensemble ?`,
          copieHtml: `<div>L’écart entre eux est de 14 cartes (2 parts), donc 1 part = 7 cartes :</div><div class="err-line">Total = 4 × 7 = <strong>28 cartes</strong>.</div>`,
          erreurHtml: `${name} a oublié que quand Léo donne 14 cartes, Léo perd 14 ET Maya gagne 14 : l’écart initial était donc de <strong>2 × 14 = 28 cartes</strong> !`,
          correctionHtml: `<div>3 parts → 2 parts et 1 part → 2 parts : le transfert de 14 cartes vaut exactement 1 part !</div><div class="err-ok-line">Total (4 parts) = 4 × 14 = <strong>56 cartes</strong> (42 et 14 → 28 et 28 ✓).</div>`,
          reflexe: `Quand A donne d objets à B, l’écart entre A et B diminue de 2 × d !`
        };
      }
    }

  ];

  if (typeof window.registerErrorBank === 'function') {
    window.registerErrorBank(ERROR_BANK);
  }
})();
