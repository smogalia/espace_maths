/* ==========================================================================
 * 📚 CONTENU RICHE LOT 1 (CH. 1 À 7) — « JE PRÉPARE MON D.S. » (v360)
 * Architecture d'enseignement explicite + Générateurs aléatoires infinis :
 *   • Ch. 1 : Proportionnalité (5 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 2 : Pythagore (5 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 3 : Nombres relatifs (5 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 4 : Fractions (5 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 5 : Calcul littéral & Équations (5 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 6 : Puissances (4 parties + Cours Seyès + D.S. Blanc A & B /20)
 *   • Ch. 7 : Thalès (4 parties + Cours Seyès + D.S. Blanc A & B /20)
 * Total Lot 1 : 33 sous-notions aléatoires guidées en micro-étapes + 14 D.S. Blancs /20 !
 * ========================================================================== */
(function () {
  'use strict';

  const DATA = (window.PH_PREP_DS_DATA = window.PH_PREP_DS_DATA || {});

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const lcm = (a, b) => (a && b) ? Math.abs(a * b) / gcd(a, b) : 1;
  const fmtFr = (n, dec = 2) => {
    const p = Math.pow(10, dec);
    return String(Math.round(n * p) / p).replace('.', ',');
  };
  const fmtS = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const parS = (n) => (n < 0 ? `(−${fmtFr(Math.abs(n))})` : fmtFr(n));
  const fr = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const frSimp = (n, d) => {
    const g = gcd(n, d);
    const sn = n / g, sd = d / g;
    if (sd === 1) return fmtS(sn);
    return (sn < 0 ? '−' : '') + fr(Math.abs(sn), sd);
  };
  const frPlain = (n, d) => {
    const g = gcd(n, d);
    const sn = n / g, sd = d / g;
    return sd === 1 ? String(sn) : `${sn}/${sd}`;
  };

  function svgPropTable(l1, l2, a, b, c, dTxt) {
    return `<svg viewBox="0 0 330 96" class="pds-svg" role="img" aria-label="Tableau de proportionnalité">
      <rect x="12" y="10" width="306" height="76" rx="8" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.8"/>
      <line x1="12" y1="48" x2="318" y2="48" stroke="#1e3a8a" stroke-width="1.6"/>
      <line x1="144" y1="10" x2="144" y2="86" stroke="#1e3a8a" stroke-width="1.6"/>
      <line x1="232" y1="10" x2="232" y2="86" stroke="#1e3a8a" stroke-width="1.6"/>
      <text x="78" y="34" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${l1}</text>
      <text x="78" y="72" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${l2}</text>
      <text x="188" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#0f172a">${a}</text>
      <text x="275" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#2563eb">${b}</text>
      <text x="188" y="72" text-anchor="middle" font-size="13" font-weight="900" fill="#2563eb">${c}</text>
      <text x="275" y="72" text-anchor="middle" font-size="13.5" font-weight="900" fill="#dc2626">${dTxt}</text>
    </svg>`;
  }

  function svgRightTriangle(rL, bL, cL, side1Txt, side2Txt, hypTxt, showRight = true) {
    return `<svg viewBox="0 0 310 156" class="pds-svg" role="img" aria-label="Triangle ${rL}${bL}${cL}">
      <polygon points="64,126 244,126 64,28" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.1"/>
      ${showRight ? `<rect x="64" y="113" width="13" height="13" fill="rgba(220,38,38,0.14)" stroke="#dc2626" stroke-width="2"/>` : `<text x="80" y="116" font-size="10" font-weight="900" fill="#d97706">90° ?</text>`}
      <text x="49" y="132" font-size="12.5" font-weight="900" fill="#0f172a">${rL}</text>
      <text x="252" y="132" font-size="12.5" font-weight="900" fill="#0f172a">${bL}</text>
      <text x="49" y="26" font-size="12.5" font-weight="900" fill="#0f172a">${cL}</text>
      <text x="154" y="144" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${side1Txt}</text>
      <text x="58" y="80" text-anchor="end" font-size="11" font-weight="900" fill="#1d4ed8">${side2Txt}</text>
      <text x="172" y="68" font-size="11.5" font-weight="900" fill="#dc2626">${hypTxt}</text>
    </svg>`;
  }

  function svgThalesConfig(cfg, topTxt, midTxt, botTxt, side1Txt, side2Txt) {
    if (cfg === 'papillon') {
      return `<svg viewBox="0 0 320 164" class="pds-svg" role="img" aria-label="Configuration papillon Thalès">
        <line x1="94" y1="30" x2="248" y2="142" stroke="#1e3a8a" stroke-width="2"/>
        <line x1="226" y1="30" x2="76" y2="142" stroke="#1e3a8a" stroke-width="2"/>
        <line x1="94" y1="30" x2="226" y2="30" stroke="#ea580c" stroke-width="2.5"/>
        <line x1="76" y1="142" x2="248" y2="142" stroke="#ea580c" stroke-width="2.5"/>
        <circle cx="162" cy="79" r="3.5" fill="#dc2626"/>
        <text x="172" y="83" font-size="11.5" font-weight="900" fill="#dc2626">A</text>
        <text x="82" y="26" font-size="11.5" font-weight="900">M</text><text x="232" y="26" font-size="11.5" font-weight="900">N</text>
        <text x="64" y="152" font-size="11.5" font-weight="900">C</text><text x="252" y="152" font-size="11.5" font-weight="900">B</text>
        <text x="160" y="22" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ea580c">${midTxt || ''}</text>
        <text x="160" y="156" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ea580c">${botTxt || ''}</text>
        <text x="114" y="64" font-size="10.5" font-weight="900" fill="#1d4ed8">${side1Txt || ''}</text>
        <text x="210" y="114" font-size="10.5" font-weight="900" fill="#1d4ed8">${side2Txt || ''}</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 320 162" class="pds-svg" role="img" aria-label="Configuration emboîtée Thalès">
      <polygon points="160,16 62,140 258,140" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>
      <line x1="111" y1="78" x2="209" y2="78" stroke="#ea580c" stroke-width="2.5"/>
      <line x1="62" y1="140" x2="258" y2="140" stroke="#ea580c" stroke-width="2.5"/>
      <text x="160" y="13" text-anchor="middle" font-size="11.5" font-weight="900" fill="#dc2626">${topTxt || 'A'}</text>
      <text x="96" y="82" font-size="11.5" font-weight="900">M</text><text x="216" y="82" font-size="11.5" font-weight="900">N</text>
      <text x="48" y="146" font-size="11.5" font-weight="900">B</text><text x="264" y="146" font-size="11.5" font-weight="900">C</text>
      <text x="160" y="72" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ea580c">${midTxt || ''}</text>
      <text x="160" y="154" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ea580c">${botTxt || ''}</text>
      <text x="120" y="48" text-anchor="end" font-size="10.5" font-weight="900" fill="#1d4ed8">${side1Txt || ''}</text>
      <text x="74" y="114" text-anchor="end" font-size="10.5" font-weight="900" fill="#1d4ed8">${side2Txt || ''}</text>
    </svg>`;
  }

  /* ========================================================================
   * CHAPITRE 1 : LA PROPORTIONNALITÉ (5 parties + Cours Seyès + D.S. A & B)
   * ======================================================================== */
  DATA['produit-en-croix'] = {
    retenir: 'Deux grandeurs sont proportionnelles si on passe de l’une à l’autre en multipliant toujours par le même nombre (coefficient de proportionnalité). Dans un tableau de proportionnalité, les produits en croix sont égaux.',
    piege: 'On n’ajoute JAMAIS un même écart sur les deux lignes ! De plus, une hausse de +20 % suivie d’une baisse de −20 % ne ramène JAMAIS au prix initial (1,20 × 0,80 = 0,96 soit −4 %).',
    coursSections: [
      {
        title: '1. Reconnaître une situation de proportionnalité',
        boxTitle: 'Propriété (Tableau & Graphique)',
        boxHtml: '• <strong>Dans un tableau :</strong> il y a proportionnalité si tous les quotients (ligne 2 ÷ ligne 1) sont égaux, ou si les <strong>produits en croix</strong> sont égaux (a × d = b × c).<br>• <strong>Sur un graphique :</strong> une situation est proportionnelle si et seulement si tous les points sont <strong>alignés avec l’origine (0 ; 0)</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          'Tableau (3 → 7,5) et (5 → 12,5) : 3 × 12,5 = 37,5 et 5 × 7,5 = 37,5 → Proportionnel (× 2,5).',
          'Tableau (4 → 10) et (6 → 14) : 4 × 14 = 56 ≠ 6 × 10 = 60 → Pas proportionnel.'
        ],
        trap: 'Un graphique en ligne droite qui ne passe PAS par l’origine (0 ; 0) ne représente PAS une situation de proportionnalité !'
      },
      {
        title: '2. Calculer une quatrième proportionnelle (Produit en croix)',
        boxTitle: 'Méthode',
        boxHtml: 'Dans un tableau de proportionnalité, pour trouver la valeur manquante <strong>x</strong> : on <strong>multiplie les deux nombres de la diagonale complète</strong>, puis on <strong>divise par le 3ᵉ nombre</strong>.',
        seyesTitle: 'Exemple rédigé',
        seyesLines: [
          '4 kg de letchis coûtent 10 €. Quel est le prix x de 7 kg ?',
          'Les produits en croix sont égaux : 4 × x = 10 × 7 = 70.',
          'Donc x = 70 ÷ 4 = 17,50 €.'
        ],
        trap: 'Erreur fréquente : passer de 4 à 7 en ajoutant +3, puis faire 10 + 3 = 13 € (FAUX !).'
      },
      {
        title: '3. Pourcentages, Hausses et Remises',
        boxTitle: 'Formules à connaître par cœur',
        boxHtml: `• Calculer <strong>p %</strong> d’une quantité Q : ${fr('p', '100')} × Q.<br>• <strong>Augmenter de t %</strong> revient à multiplier par <strong>1 + ${fr('t', '100')}</strong>.<br>• <strong>Diminuer de t %</strong> revient à multiplier par <strong>1 − ${fr('t', '100')}</strong>.`,
        tableHtml: `<table><tr><th>Évolution</th><th>+10 %</th><th>+25 %</th><th>−15 %</th><th>−20 %</th><th>−30 %</th></tr><tr><td><strong>On multiplie par</strong></td><td>× 1,10</td><td>× 1,25</td><td>× 0,85</td><td>× 0,80</td><td>× 0,70</td></tr></table>`,
        seyesTitle: 'Exemple',
        seyesLines: [
          'Une paire de baskets à 120 € est soldée à −15 %.',
          'Coefficient multiplicateur : 1 − 0,15 = 0,85.',
          'Nouveau prix : 120 × 0,85 = 102 € (la réduction est de 18 €).'
        ],
        trap: 'Ne pas confondre le montant de la remise (18 €) avec le prix final à payer (102 €) !'
      },
      {
        title: '4. Partage selon un ratio a : b & Échelles',
        boxTitle: 'Définition',
        boxHtml: `• Partager selon le ratio <strong>a : b</strong> signifie découper le total en <strong>a + b parts égales</strong> : la 1ʳᵉ grandeur reçoit <em>a</em> parts et la 2ᵉ reçoit <em>b</em> parts.<br>• <strong>Échelle = ${fr('Distance sur le plan', 'Distance réelle')}</strong> (dans la <strong>même unité</strong> ! Rappel : 1 km = 100 000 cm).`,
        seyesTitle: 'Exemples',
        seyesLines: [
          'Partager 45 cL de jus selon le ratio 2 : 3 → 2 + 3 = 5 parts → 1 part = 45 ÷ 5 = 9 cL.',
          'Part 1 : 2 × 9 = 18 cL • Part 2 : 3 × 9 = 27 cL (vérif. : 18 + 27 = 45 cL ✓).',
          'Échelle 1 / 50 000 : 1 cm sur la carte = 50 000 cm = 0,5 km en réalité.'
        ],
        trap: 'Dans un ratio, ne jamais s’arrêter à la valeur d’une seule part : pense à multiplier par a ou b !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Reconnaître la proportionnalité',
        desc: 'Tester un tableau par les produits en croix et justifier.',
        retenir: 'Comparer SÉPARÉMENT les deux produits en croix : a × d et b × c.',
        gen: () => {
          const isProp = Math.random() < 0.55;
          const a = pick([3, 4, 5, 6, 8]);
          const b = a + pick([2, 3, 4]);
          const k = pick([1.5, 2, 2.5, 3, 3.5]);
          const c = Math.round(a * k * 10) / 10;
          const d = isProp ? Math.round(b * k * 10) / 10 : Math.round((b * k + pick([1, 2, -1])) * 10) / 10;
          const p1 = Math.round(a * d * 10) / 10;
          const p2 = Math.round(b * c * 10) / 10;
          return {
            enonce: `Ce tableau est-il un <strong>tableau de proportionnalité</strong> ?`,
            svg: svgPropTable('Grandeur 1', 'Grandeur 2', a, b, fmtFr(c), fmtFr(d)),
            steps: [
              { q: `Calcule le 1er produit en croix : <strong>${a} × ${fmtFr(d)}</strong>`, aide: `Multiplie la case en haut à gauche (${a}) par celle en bas à droite (${fmtFr(d)}).`, kind: 'num', ans: String(p1), exp: `${a} × ${fmtFr(d)} = <strong>${fmtFr(p1)}</strong>.` },
              { q: `Calcule le 2e produit en croix : <strong>${b} × ${fmtFr(c)}</strong>`, aide: `Multiplie la case en haut à droite (${b}) par celle en bas à gauche (${fmtFr(c)}).`, kind: 'num', ans: String(p2), exp: `${b} × ${fmtFr(c)} = <strong>${fmtFr(p2)}</strong>.` },
              { q: `Compare ${fmtFr(p1)} et ${fmtFr(p2)}. Le tableau est-il proportionnel ?`, aide: 'Les produits en croix sont égaux → Oui ; différents → Non.', kind: 'choice', choices: ['Oui', 'Non'], ans: isProp ? 'Oui' : 'Non', exp: isProp ? `${fmtFr(p1)} = ${fmtFr(p2)} → <strong>Oui</strong>, c’est un tableau de proportionnalité.` : `${fmtFr(p1)} ≠ ${fmtFr(p2)} → <strong>Non</strong>, ce n’est pas proportionnel.` }
            ],
            finalQ: 'Ce tableau est-il un tableau de proportionnalité ?',
            finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: isProp ? 'Oui' : 'Non',
            finalExp: `Produits en croix : ${a} × ${fmtFr(d)} = ${fmtFr(p1)} et ${b} × ${fmtFr(c)} = ${fmtFr(p2)} → <strong>${isProp ? 'Oui' : 'Non'}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Produit en croix',
        desc: 'Calculer une 4e proportionnelle dans un tableau.',
        retenir: 'x = (produit de la diagonale complète) ÷ (nombre restant).',
        gen: () => {
          const ctx = pick([
            { l1: 'Masse (kg)', l2: 'Prix (€)', u: '€' },
            { l1: 'Cahiers', l2: 'Prix (€)', u: '€' },
            { l1: 'Personnes', l2: 'Farine (g)', u: 'g' },
            { l1: 'Bouteilles', l2: 'Volume (L)', u: 'L' }
          ]);
          const a = pick([4, 5, 6, 8]);
          const b = pick([3, 7, 9, 10, 12].filter(x => x !== a));
          const unitPrice = pick([1.5, 2.5, 3.5, 4, 1.2, 2.4]);
          const c = Math.round(a * unitPrice * 10) / 10;
          const ans = Math.round(b * unitPrice * 100) / 100;
          const diagProd = Math.round(c * b * 100) / 100;
          const trapAdd = Math.round((c + (b - a)) * 100) / 100;
          return {
            enonce: `Ce tableau est un <strong>tableau de proportionnalité</strong>. Calcule la valeur manquante <strong>x</strong> :`,
            svg: svgPropTable(ctx.l1, ctx.l2, a, b, fmtFr(c), 'x = ?'),
            steps: [
              { q: `Calcule le produit de la diagonale complète : <strong>${fmtFr(c)} × ${b}</strong>`, aide: `Les deux nombres connus en diagonale sont ${fmtFr(c)} et ${b}.`, kind: 'num', ans: String(diagProd), exp: `${fmtFr(c)} × ${b} = <strong>${fmtFr(diagProd)}</strong>.` },
              { q: `Divise maintenant ${fmtFr(diagProd)} par le 3ᵉ nombre (${a}) pour trouver <strong>x</strong> :`, aide: `x = ${fmtFr(diagProd)} ÷ ${a}.`, kind: 'num', ans: String(ans), unit: ctx.u, exp: `x = ${fmtFr(diagProd)} ÷ ${a} = <strong>${fmtFr(ans)} ${ctx.u}</strong>.` }
            ],
            finalQ: `Calcule x (en ${ctx.u}) :`,
            finalKind: 'num', finalAns: String(ans), finalUnit: ctx.u,
            finalTraps: [{ match: String(trapAdd), msg: `⚠️ Piège additif ! On n’ajoute pas +${b - a} en bas : utilise le produit en croix (${fmtFr(c)} × ${b}) ÷ ${a}.` }],
            finalExp: `x = (${fmtFr(c)} × ${b}) ÷ ${a} = ${fmtFr(diagProd)} ÷ ${a} = <strong>${fmtFr(ans)} ${ctx.u}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Appliquer un pourcentage',
        desc: 'Calculer p % d’une quantité ou retrouver un pourcentage.',
        retenir: 'p % d’une quantité Q se calcule par (p ÷ 100) × Q.',
        gen: () => {
          const p = pick([10, 15, 20, 25, 30, 40, 60, 75]);
          const tot = pick([40, 60, 80, 120, 200, 240, 300]);
          const ans = Math.round((p * tot) / 100);
          return {
            enonce: `Dans un collège de <strong>${tot} élèves</strong>, <strong>${p} %</strong> pratiquent un sport en club. Combien d’élèves cela représente-t-il ?`,
            steps: [
              { q: `Écris <strong>${p} %</strong> sous forme de nombre décimal (p ÷ 100) :`, aide: `Divise ${p} par 100 en décalant la virgule de 2 rangs vers la gauche.`, kind: 'num', ans: String(p / 100), exp: `${p} % = ${p} ÷ 100 = <strong>${fmtFr(p / 100)}</strong>.` },
              { q: `Multiplie maintenant ${fmtFr(p / 100)} par ${tot} :`, aide: `Calcule ${fmtFr(p / 100)} × ${tot}.`, kind: 'num', ans: String(ans), unit: 'élèves', exp: `${fmtFr(p / 100)} × ${tot} = <strong>${ans} élèves</strong>.` }
            ],
            finalQ: 'Combien d’élèves pratiquent un sport en club ?',
            finalKind: 'num', finalAns: String(ans), finalUnit: 'élèves',
            finalExp: `${fr(p, 100)} × ${tot} = ${fmtFr(p / 100)} × ${tot} = <strong>${ans} élèves</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Hausses & Remises (%)',
        desc: 'Calculer un nouveau prix après augmentation ou réduction.',
        retenir: 'Hausse de t % → × (1 + t/100). Baisse de t % → × (1 − t/100).',
        gen: () => {
          const isUp = Math.random() < 0.4;
          const p0 = pick([40, 50, 60, 80, 120, 150, 200]);
          const t = pick([10, 15, 20, 25, 30]);
          const coef = isUp ? (1 + t / 100) : (1 - t / 100);
          const diff = Math.round((p0 * t) / 100);
          const ans = Math.round(p0 * coef * 100) / 100;
          return {
            enonce: `Un article coûte <strong>${p0} €</strong>. Son prix ${isUp ? `<strong>augmente de +${t} %</strong>` : `bénéficie d’une <strong>remise de −${t} %</strong>`}. Quel est son <strong>nouveau prix</strong> ?`,
            steps: [
              { q: `Quel est le <strong>coefficient multiplicateur</strong> associé à ${isUp ? '+' : '−'}${t} % ?`, aide: isUp ? `Calcule 1 + ${fmtFr(t / 100)}.` : `Calcule 1 − ${fmtFr(t / 100)}.`, kind: 'num', ans: String(coef), exp: `1 ${isUp ? '+' : '−'} ${fmtFr(t / 100)} = <strong>${fmtFr(coef)}</strong>.` },
              { q: `Calcule le nouveau prix : <strong>${p0} × ${fmtFr(coef)}</strong>`, aide: `Multiplie le prix initial ${p0} € par ${fmtFr(coef)}.`, kind: 'num', ans: String(ans), unit: '€', exp: `${p0} × ${fmtFr(coef)} = <strong>${fmtFr(ans)} €</strong>.` }
            ],
            finalQ: 'Quel est le nouveau prix (en €) ?',
            finalKind: 'num', finalAns: String(ans), finalUnit: '€',
            finalTraps: [{ match: String(diff), msg: `⚠️ ${diff} € est seulement le montant de la ${isUp ? 'hausse' : 'remise'} ! N’oublie pas de ${isUp ? 'l’ajouter à' : 'la soustraire de'} ${p0} €.` }],
            finalExp: `${p0} × ${fmtFr(coef)} = <strong>${fmtFr(ans)} €</strong> (variation de ${isUp ? '+' : '−'}${diff} €).`
          };
        }
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Ratios a : b & Échelles',
        desc: 'Partager selon un ratio et convertir une distance sur carte.',
        retenir: 'Ratio a : b → (a + b) parts égales. Échelle 1 / E → 1 cm = E cm en réalité.',
        gen: () => {
          if (Math.random() < 0.55) {
            const a = pick([2, 3, 4]), b = pick([3, 5, 7].filter(x => x !== a));
            const parts = a + b;
            const one = pick([5, 6, 8, 9, 10, 12]);
            const tot = parts * one;
            const ansA = a * one;
            return {
              enonce: `On partage <strong>${tot} €</strong> entre Léo et Maya selon le ratio <strong>${a} : ${b}</strong>. Quelle somme reçoit <strong>Léo</strong> ?`,
              steps: [
                { q: `Combien y a-t-il de <strong>parts au total</strong> ?`, aide: `Additionne les deux nombres du ratio : ${a} + ${b}.`, kind: 'num', ans: String(parts), unit: 'parts', exp: `${a} + ${b} = <strong>${parts} parts</strong>.` },
                { q: `Quelle est la valeur d’<strong>une seule part</strong> (en €) ?`, aide: `Divise le total ${tot} € par ${parts}.`, kind: 'num', ans: String(one), unit: '€', exp: `${tot} ÷ ${parts} = <strong>${one} €</strong> par part.` },
                { q: `Léo reçoit <strong>${a} parts</strong>. Quelle est sa somme (en €) ?`, aide: `Multiplie ${a} par ${one} €.`, kind: 'num', ans: String(ansA), unit: '€', exp: `${a} × ${one} = <strong>${ansA} €</strong>.` }
              ],
              finalQ: 'Quelle somme reçoit Léo (en €) ?',
              finalKind: 'num', finalAns: String(ansA), finalUnit: '€',
              finalTraps: [{ match: String(one), msg: `⚠️ ${one} € est la valeur d’UNE part : Léo en reçoit ${a} (${a} × ${one} = ${ansA} €) !` }],
              finalExp: `${parts} parts → 1 part = ${one} € → Léo : ${a} × ${one} = <strong>${ansA} €</strong>.`
            };
          }
          const scale = pick([25000, 50000, 100000, 200000]);
          const kmPerCm = scale / 100000;
          const cm = pick([4, 6, 8, 10, 12]);
          const km = Math.round(cm * kmPerCm * 10) / 10;
          return {
            enonce: `Sur une carte de La Réunion à l’échelle <strong>1 / ${scale.toLocaleString('fr-FR')}</strong>, deux villes sont distantes de <strong>${cm} cm</strong>. Quelle est la distance réelle en <strong>km</strong> ?`,
            steps: [
              { q: `1 cm sur la carte vaut ${scale.toLocaleString('fr-FR')} cm en réalité. Combien cela fait-il en <strong>km</strong> (÷ 100 000) ?`, aide: `1 km = 100 000 cm : divise ${scale} par 100 000.`, kind: 'num', ans: String(kmPerCm), unit: 'km', exp: `1 cm sur la carte = <strong>${fmtFr(kmPerCm)} km</strong>.` },
              { q: `Calcule la distance réelle pour <strong>${cm} cm</strong> (en km) :`, aide: `Multiplie ${cm} par ${fmtFr(kmPerCm)} km.`, kind: 'num', ans: String(km), unit: 'km', exp: `${cm} × ${fmtFr(kmPerCm)} = <strong>${fmtFr(km)} km</strong>.` }
            ],
            finalQ: 'Distance réelle (en km) :',
            finalKind: 'num', finalAns: String(km), finalUnit: 'km',
            finalExp: `${cm} × ${fmtFr(kmPerCm)} km = <strong>${fmtFr(km)} km</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Reconnaître la proportionnalité (3 pts)', pts: 3, kind: 'yn', q: 'Un tableau indique : 3 kg → 7,50 € et 5 kg → 12,50 €. Est-ce un tableau de proportionnalité ? Justifie sur ta feuille.', ans: 'oui', corr: 'Oui : 3 × 12,5 = 37,5 et 5 × 7,5 = 37,5 (coefficient 2,5 €/kg).' },
          { title: 'Ex. 2 • Produit en croix (4 pts)', pts: 4, kind: 'num', q: '4 baguettes coûtent 4,80 €. Combien coûtent 7 baguettes (en €) ? Rédige le produit en croix.', ans: '8.4', unit: '€', corr: '(4,80 × 7) ÷ 4 = 8,40 €.' },
          { title: 'Ex. 3 • Pourcentage d’effectif (3 pts)', pts: 3, kind: 'num', q: 'Sur 240 élèves de 4e, 35 % déjeunent à la cantine. Combien d’élèves cela fait-il ?', ans: '84', unit: 'élèves', corr: '0,35 × 240 = 84 élèves.' },
          { title: 'Ex. 4 • Soldes & Évolutions (4 pts)', pts: 4, kind: 'num', q: 'Une paire de baskets à 120 € bénéficie d’une remise de 15 %. Quel est le prix payé (en €) ?', ans: '102', unit: '€', corr: '120 × 0,85 = 102 € (remise de 18 €).' },
          { title: 'Ex. 5 • Ratio a : b (3 pts)', pts: 3, kind: 'num', q: 'On prépare 50 kg de mortier dans le ratio 1 : 4 (ciment : sable). Quelle masse de sable (en kg) utilise-t-on ?', ans: '40', unit: 'kg', corr: '1 + 4 = 5 parts → 1 part = 10 kg → sable = 4 × 10 = 40 kg.' },
          { title: 'Ex. 6 • Échelle de carte (3 pts)', pts: 3, kind: 'num', q: 'Sur une carte au 1 / 100 000, deux villes sont distantes de 11,5 cm. Quelle est la distance réelle (en km) ?', ans: '11.5', unit: 'km', corr: '11,5 × 1 km = 11,5 km.' }
        ],
        defi: { q: 'Après une réduction de 20 %, un casque audio coûte 64 €. Quel était son prix AVANT les soldes (en €) ?', ans: '80', unit: '€', corr: 'Prix initial × 0,80 = 64 → 64 ÷ 0,80 = 80 € (et non 64 × 1,20 !).' }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Reconnaître la proportionnalité (3 pts)', pts: 3, kind: 'yn', q: 'Un tableau indique : 4 places → 26 € et 7 places → 44 €. Est-ce un tableau de proportionnalité ?', ans: 'non', corr: 'Non : 4 × 44 = 176 ≠ 7 × 26 = 182.' },
          { title: 'Ex. 2 • Produit en croix (4 pts)', pts: 4, kind: 'num', q: '5 kg d’ananas Victoria coûtent 14 €. Combien coûtent 8 kg (en €) ?', ans: '22.4', unit: '€', corr: '(14 × 8) ÷ 5 = 22,40 €.' },
          { title: 'Ex. 3 • Pourcentage d’effectif (3 pts)', pts: 3, kind: 'num', q: 'Sur 180 participants, 45 % sont des filles. Combien y a-t-il de filles ?', ans: '81', unit: 'filles', corr: '0,45 × 180 = 81 filles.' },
          { title: 'Ex. 4 • Hausse en pourcentage (4 pts)', pts: 4, kind: 'num', q: 'Un billet de bateau à 80 € augmente de 15 %. Quel est son nouveau tarif (en €) ?', ans: '92', unit: '€', corr: '80 × 1,15 = 92 €.' },
          { title: 'Ex. 5 • Ratio a : b (3 pts)', pts: 3, kind: 'num', q: 'On partage 70 billes selon le ratio 3 : 4 (rouges : bleues). Combien de billes rouges obtient-on ?', ans: '30', unit: 'billes', corr: '3 + 4 = 7 parts → 1 part = 10 → 3 × 10 = 30 billes rouges.' },
          { title: 'Ex. 6 • Échelle de carte (3 pts)', pts: 3, kind: 'num', q: 'Sur une carte au 1 / 50 000, un sentier mesure 14 cm. Quelle est sa longueur réelle (en km) ?', ans: '7', unit: 'km', corr: '14 × 0,5 km = 7 km.' }
        ],
        defi: { q: 'Un prix baisse de 10 %, puis baisse encore de 10 %. De quel pourcentage total (en %) a-t-il baissé ?', ans: '19', unit: '%', corr: '0,90 × 0,90 = 0,81 → baisse totale de 19 % (et non 20 % !).' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 2 : LE THÉORÈME DE PYTHAGORE (5 parties + Cours + D.S. A & B)
   * ======================================================================== */
  DATA['pythagore'] = {
    retenir: 'Dans un triangle ABC rectangle en A, l’hypoténuse est [BC] et on a : BC² = AB² + AC². On additionne pour calculer l’hypoténuse, on soustrait pour un côté de l’angle droit.',
    piege: 'Ne JAMAIS oublier la racine carrée √ à la dernière étape ! Et pour la réciproque, on calcule toujours SÉPARÉMENT le carré du plus grand côté et la somme des carrés des 2 autres.',
    coursSections: [
      {
        title: '1. Vocabulaire & Égalité de Pythagore',
        boxTitle: 'Théorème de Pythagore',
        boxHtml: 'Si un triangle <strong>ABC est rectangle en A</strong>, alors le carré de la longueur de l’hypoténuse est égal à la somme des carrés des deux autres côtés :<br><strong style="font-size:1.05em;">BC² = AB² + AC²</strong>',
        seyesTitle: 'Repérer l’hypoténuse',
        seyesLines: [
          'L’hypoténuse est toujours le côté EN FACE de l’angle droit (le plus grand côté).',
          'Triangle EFG rectangle en E → Hypoténuse : [FG] → FG² = EF² + EG².',
          'Triangle MNP rectangle en P → Hypoténuse : [MN] → MN² = PM² + PN².'
        ],
        trap: 'L’hypoténuse ne s’appelle pas toujours BC ! Regarde toujours la lettre de l’angle droit.'
      },
      {
        title: '2. Calculer une longueur (Addition ou Soustraction ?)',
        boxTitle: 'Méthode en 4 lignes (Rédaction Brevet)',
        boxHtml: '1) Citer le triangle rectangle et le théorème de Pythagore.<br>2) Écrire l’égalité littérale (hypoténuse seule à gauche).<br>3) Remplacer par les nombres : <strong>addition (+)</strong> pour l’hypoténuse, <strong>soustraction (−)</strong> pour un côté de l’angle droit.<br>4) Prendre la <strong>racine carrée √</strong> et conclure avec l’unité.',
        seyesTitle: 'Exemple (côté de l’angle droit)',
        seyesLines: [
          'ABC est rectangle en A avec BC = 10 cm et AB = 6 cm. Calculer AC.',
          'D’après le théorème de Pythagore : BC² = AB² + AC².',
          '10² = 6² + AC² → AC² = 100 − 36 = 64 → AC = √64 = 8 cm.'
        ],
        trap: 'Un côté de l’angle droit est TOUJOURS plus petit que l’hypoténuse : si tu trouves plus grand, tu as additionné au lieu de soustraire !'
      },
      {
        title: '3. Réciproque et Contraposée (Prouver qu’un triangle est rectangle)',
        boxTitle: 'Rédaction obligatoire « D’une part / D’autre part »',
        boxHtml: 'On connaît les 3 longueurs d’un triangle (sans savoir s’il est rectangle) :<br>• <strong>D’une part :</strong> carré du <strong>plus grand côté</strong>.<br>• <strong>D’autre part :</strong> somme des carrés des <strong>2 autres côtés</strong>.<br>• <strong>Si égaux :</strong> d’après la <strong>réciproque</strong>, le triangle est rectangle.<br>• <strong>Si différents :</strong> d’après la <strong>contraposée</strong>, il n’est PAS rectangle.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Côtés : 5 cm, 12 cm et 13 cm (plus grand côté : 13 cm).',
          'D’une part : 13² = 169. D’autre part : 5² + 12² = 25 + 144 = 169.',
          'On constate l’égalité → d’après la réciproque de Pythagore, le triangle est rectangle ✓.'
        ],
        trap: 'Ne JAMAIS écrire « 13² = 5² + 12² » dès la 1re ligne : on ne sait pas encore si c’est égal !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Hypoténuse & Égalité',
        desc: 'Repérer l’angle droit, l’hypoténuse et écrire l’égalité de Pythagore.',
        retenir: 'L’hypoténuse est en face de l’angle droit et seule d’un côté de l’égalité.',
        gen: () => {
          const tri = pick([{ r: 'A', b: 'B', c: 'C' }, { r: 'E', b: 'F', c: 'G' }, { r: 'M', b: 'N', c: 'P' }, { r: 'R', b: 'S', c: 'T' }]);
          const hyp = `${tri.b}${tri.c}`, c1 = `${tri.r}${tri.b}`, c2 = `${tri.r}${tri.c}`;
          const goodEq = `${hyp}² = ${c1}² + ${c2}²`;
          const choices = [goodEq, `${c1}² = ${hyp}² + ${c2}²`, `${c2}² = ${hyp}² + ${c1}²`, `${hyp} = ${c1} + ${c2}`].sort(() => Math.random() - 0.5);
          return {
            enonce: `Le triangle <strong>${tri.r}${tri.b}${tri.c}</strong> est rectangle en <strong>${tri.r}</strong>.`,
            svg: svgRightTriangle(tri.r, tri.b, tri.c, c1, c2, hyp, true),
            steps: [
              { q: `Quel côté est l’<strong>hypoténuse</strong> ?`, aide: `L’hypoténuse est le côté qui ne touche pas l’angle droit ${tri.r}.`, kind: 'choice', choices: [`[${hyp}]`, `[${c1}]`, `[${c2}]`], ans: `[${hyp}]`, exp: `En face de l’angle droit ${tri.r}, l’hypoténuse est <strong>[${hyp}]</strong>.` },
              { q: `Choisis l’<strong>égalité de Pythagore</strong> correcte :`, aide: `Place [${hyp}]² tout seul d’un côté du signe =, sans oublier les carrés ² !`, kind: 'choice', choices, ans: goodEq, exp: `<strong>${goodEq}</strong>.` }
            ],
            finalQ: `Quelle est l’égalité de Pythagore dans ${tri.r}${tri.b}${tri.c} rectangle en ${tri.r} ?`,
            finalKind: 'choice', finalChoices: choices, finalAns: goodEq,
            finalExp: `Angle droit en ${tri.r} → hypoténuse [${hyp}] → <strong>${goodEq}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Calculer l’hypoténuse (+)',
        desc: 'Calculer la longueur du plus grand côté (exact ou arrondi au 0,1 cm).',
        retenir: 'On cherche l’hypoténuse → on ADDITIONNE les carrés, puis √.',
        gen: () => {
          const sc = pick([
            { a: 3, b: 4, h: 5 }, { a: 6, b: 8, h: 10 }, { a: 5, b: 12, h: 13 },
            { a: 8, b: 15, h: 17 }, { a: 9, b: 12, h: 15 }, { a: 4, b: 7, h: 8.1 }, { a: 5, b: 8, h: 9.4 }, { a: 6, b: 7, h: 9.2 }
          ]);
          const sumSq = sc.a * sc.a + sc.b * sc.b;
          return {
            enonce: `<strong>ABC</strong> est rectangle en <strong>A</strong> avec <strong>AB = ${sc.a} cm</strong> et <strong>AC = ${sc.b} cm</strong>. Calcule <strong>BC</strong> (au dixième si besoin).`,
            svg: svgRightTriangle('A', 'B', 'C', `${sc.a} cm`, `${sc.b} cm`, 'BC = ?', true),
            steps: [
              { q: `Calcule <strong>BC² = ${sc.a}² + ${sc.b}²</strong> :`, aide: `Calcule ${sc.a} × ${sc.a} + ${sc.b} × ${sc.b}.`, kind: 'num', ans: String(sumSq), exp: `BC² = ${sc.a * sc.a} + ${sc.b * sc.b} = <strong>${sumSq}</strong>.` },
              { q: `Prends la racine carrée : <strong>BC = √${sumSq}</strong> (arrondi au dixième si besoin, en cm) :`, aide: `Utilise la touche √ de ta calculatrice sur ${sumSq}.`, kind: 'num', ans: String(sc.h), tol: 0.1, unit: 'cm', exp: `BC = √${sumSq} ≈ <strong>${fmtFr(sc.h, 1)} cm</strong>.` }
            ],
            finalQ: 'Calcule BC (en cm, arrondi au 0,1 près si besoin) :',
            finalKind: 'num', finalAns: String(sc.h), finalTol: 0.1, finalUnit: 'cm',
            finalTraps: [{ match: String(sumSq), msg: `⚠️ ${sumSq} est BC² ! N’oublie pas la racine carrée : √${sumSq} ≈ ${fmtFr(sc.h, 1)} cm.` }],
            finalExp: `BC² = ${sc.a}² + ${sc.b}² = ${sumSq} → BC = √${sumSq} ≈ <strong>${fmtFr(sc.h, 1)} cm</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Calculer un côté droit (−)',
        desc: 'Trouver un côté de l’angle droit par soustraction des carrés.',
        retenir: 'On cherche un petit côté → on SOUSTRAIT : côté² = hypoténuse² − autre côté².',
        gen: () => {
          const sc = pick([
            { a: 6, b: 8, h: 10 }, { a: 5, b: 12, h: 13 }, { a: 8, b: 15, h: 17 },
            { a: 9, b: 12, h: 15 }, { a: 7, b: 24, h: 25 }, { a: 5.7, b: 6, h: 8.3 }
          ]);
          const diffSq = Math.round((sc.h * sc.h - sc.b * sc.b) * 100) / 100;
          const exactA = Math.round(Math.sqrt(diffSq) * 10) / 10;
          const trapAdd = Math.round(Math.sqrt(sc.h * sc.h + sc.b * sc.b) * 10) / 10;
          return {
            enonce: `<strong>ABC</strong> est rectangle en <strong>A</strong> avec l’hypoténuse <strong>BC = ${fmtFr(sc.h)} cm</strong> et <strong>AC = ${sc.b} cm</strong>. Calcule <strong>AB</strong> (au dixième si besoin).`,
            svg: svgRightTriangle('A', 'B', 'C', 'AB = ?', `${sc.b} cm`, `${fmtFr(sc.h)} cm`, true),
            steps: [
              { q: `Pour trouver AB², doit-on <strong>additionner</strong> ou <strong>soustraire</strong> les carrés ?`, aide: `AB est un côté de l’angle droit (plus petit que l’hypoténuse BC).`, kind: 'choice', choices: ['Soustraire (BC² − AC²)', 'Additionner (BC² + AC²)'], ans: 'Soustraire (BC² − AC²)', exp: 'On soustrait : AB² = BC² − AC².' },
              { q: `Calcule <strong>AB² = ${fmtFr(sc.h)}² − ${sc.b}²</strong> :`, aide: `Calcule ${fmtFr(sc.h * sc.h)} − ${sc.b * sc.b}.`, kind: 'num', ans: String(diffSq), tol: 0.15, exp: `AB² = <strong>${fmtFr(diffSq)}</strong>.` },
              { q: `Déduis-en <strong>AB = √${fmtFr(diffSq)}</strong> (en cm) :`, aide: 'Prends la racine carrée √.', kind: 'num', ans: String(exactA), tol: 0.12, unit: 'cm', exp: `AB ≈ <strong>${fmtFr(exactA, 1)} cm</strong>.` }
            ],
            finalQ: 'Calcule AB (en cm) :',
            finalKind: 'num', finalAns: String(exactA), finalTol: 0.12, finalUnit: 'cm',
            finalTraps: [
              { match: String(trapAdd), msg: `⚠️ Tu as ADDITIONNÉ au lieu de SOUSTRAIRE ! Un côté droit est toujours plus petit que l’hypoténuse (${fmtFr(sc.h)} cm).` },
              { match: String(diffSq), msg: `⚠️ ${fmtFr(diffSq)} est AB² ! Prends la racine carrée √.` }
            ],
            finalExp: `AB² = ${fmtFr(sc.h)}² − ${sc.b}² = ${fmtFr(diffSq)} → AB ≈ <strong>${fmtFr(exactA, 1)} cm</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Réciproque & Contraposée',
        desc: 'Tester si un triangle est rectangle à partir de ses 3 côtés.',
        retenir: 'Calculer SÉPARÉMENT : (plus grand côté)² et (côté 1)² + (côté 2)².',
        gen: () => {
          const sc = pick([
            { a: 6, b: 8, c: 10, ok: true }, { a: 5, b: 12, c: 13, ok: true }, { a: 9, b: 12, c: 15, ok: true },
            { a: 7, b: 24, c: 25, ok: true }, { a: 8, b: 15, c: 17, ok: true },
            { a: 5, b: 7, c: 9, ok: false }, { a: 6, b: 9, c: 11, ok: false }, { a: 4, b: 6, c: 8, ok: false }
          ]);
          const bigSq = sc.c * sc.c, sumSq = sc.a * sc.a + sc.b * sc.b;
          return {
            enonce: `Un triangle ABC a pour côtés <strong>AB = ${sc.a} cm</strong>, <strong>AC = ${sc.b} cm</strong> et <strong>BC = ${sc.c} cm</strong>. Est-il rectangle ?`,
            svg: svgRightTriangle('A', 'B', 'C', `${sc.a} cm`, `${sc.b} cm`, `${sc.c} cm`, false),
            steps: [
              { q: `D’une part, calcule le carré du <strong>plus grand côté</strong> (${sc.c}²) :`, aide: `Le plus grand côté mesure ${sc.c} cm → calcule ${sc.c} × ${sc.c}.`, kind: 'num', ans: String(bigSq), exp: `BC² = ${sc.c}² = <strong>${bigSq}</strong>.` },
              { q: `D’autre part, calcule la somme des carrés des 2 autres côtés (<strong>${sc.a}² + ${sc.b}²</strong>) :`, aide: `Calcule ${sc.a * sc.a} + ${sc.b * sc.b}.`, kind: 'num', ans: String(sumSq), exp: `AB² + AC² = ${sc.a * sc.a} + ${sc.b * sc.b} = <strong>${sumSq}</strong>.` },
              { q: `Conclus : le triangle ABC est-il rectangle ?`, aide: `Compare ${bigSq} et ${sumSq}.`, kind: 'choice', choices: ['Oui (Réciproque)', 'Non (Contraposée)'], ans: sc.ok ? 'Oui (Réciproque)' : 'Non (Contraposée)', exp: sc.ok ? `${bigSq} = ${sumSq} → <strong>Oui</strong>, rectangle en A (réciproque).` : `${bigSq} ≠ ${sumSq} → <strong>Non</strong> (contraposée).` }
            ],
            finalQ: 'Le triangle ABC est-il rectangle ?',
            finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: sc.ok ? 'Oui' : 'Non',
            finalExp: `D’une part BC² = ${bigSq} ; d’autre part AB² + AC² = ${sumSq} → <strong>${sc.ok ? 'Oui (rectangle en A)' : 'Non'}</strong>.`
          };
        }
      },
      {
        id: 'p5', courseIdx: 1, title: '5. Problèmes concrets',
        desc: 'Échelle contre un mur, rampe d’accès, diagonale de terrain.',
        retenir: 'Faire un schéma à main levée, repérer l’angle droit, puis appliquer Pythagore.',
        gen: () => {
          const pb = pick([
            { ctx: 'Une échelle de <strong>5 m</strong> est posée contre un mur vertical. Son pied est à <strong>3 m</strong> du mur. À quelle hauteur (en m) touche-t-elle le mur ?', hyp: 5, known: 3, isHyp: false, ans: 4, u: 'm' },
            { ctx: 'Une rampe d’accès droite avance de <strong>4,8 m</strong> au sol pour monter un mur de <strong>1,4 m</strong>. Quelle est la longueur de la rampe (en m) ?', a: 4.8, b: 1.4, isHyp: true, ans: 5, u: 'm' },
            { ctx: 'Un terrain rectangulaire mesure <strong>80 m</strong> sur <strong>60 m</strong>. Quelle est la longueur de sa diagonale (en m) ?', a: 80, b: 60, isHyp: true, ans: 100, u: 'm' },
            { ctx: 'Un câble tendu de <strong>13 m</strong> relie le sommet d’un mât vertical à un piquet au sol situé à <strong>5 m</strong> du pied du mât. Quelle est la hauteur du mât (en m) ?', hyp: 13, known: 5, isHyp: false, ans: 12, u: 'm' }
          ]);
          const sqVal = pb.isHyp ? Math.round((pb.a * pb.a + pb.b * pb.b) * 100) / 100 : Math.round((pb.hyp * pb.hyp - pb.known * pb.known) * 100) / 100;
          return {
            enonce: pb.ctx,
            steps: [
              { q: 'Dans le triangle rectangle modélisé, cherche-t-on l’<strong>hypoténuse</strong> ou un <strong>côté de l’angle droit</strong> ?', aide: 'La diagonale, la rampe inclinée ou l’échelle représentent l’hypoténuse.', kind: 'choice', choices: ['L’hypoténuse (+)', 'Un côté de l’angle droit (−)'], ans: pb.isHyp ? 'L’hypoténuse (+)' : 'Un côté de l’angle droit (−)', exp: pb.isHyp ? 'On cherche l’hypoténuse → addition (+).' : 'On cherche un côté droit → soustraction (−).' },
              { q: `Calcule le carré de la longueur cherchée :`, aide: pb.isHyp ? `${fmtFr(pb.a)}² + ${fmtFr(pb.b)}²` : `${pb.hyp}² − ${pb.known}²`, kind: 'num', ans: String(sqVal), exp: `Carré = <strong>${fmtFr(sqVal)}</strong>.` },
              { q: `Prends √${fmtFr(sqVal)} pour obtenir la réponse (en ${pb.u}) :`, aide: `Calcule √${fmtFr(sqVal)}.`, kind: 'num', ans: String(pb.ans), unit: pb.u, exp: `√${fmtFr(sqVal)} = <strong>${pb.ans} ${pb.u}</strong>.` }
            ],
            finalQ: `Réponse (en ${pb.u}) :`,
            finalKind: 'num', finalAns: String(pb.ans), finalUnit: pb.u,
            finalExp: `Carré = ${fmtFr(sqVal)} → √${fmtFr(sqVal)} = <strong>${pb.ans} ${pb.u}</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Égalité de Pythagore (2 pts)', pts: 2, kind: 'choice', choices: ['FG² = EF² + EG²', 'EF² = FG² + EG²', 'EG² = EF² + FG²'], q: 'Le triangle EFG est rectangle en E. Choisis la bonne égalité de Pythagore :', ans: 'FG² = EF² + EG²', corr: 'Angle droit en E → hypoténuse [FG] → FG² = EF² + EG².' },
          { title: 'Ex. 2 • Calcul d’hypoténuse exact (4 pts)', pts: 4, kind: 'num', q: 'ABC est rectangle en A avec AB = 8 cm et AC = 15 cm. Rédige et calcule BC (en cm).', ans: '17', unit: 'cm', corr: 'BC² = 8² + 15² = 289 → BC = 17 cm.' },
          { title: 'Ex. 3 • Côté de l’angle droit (4 pts)', pts: 4, kind: 'num', q: 'MNP est rectangle en M avec NP = 13 cm et MN = 12 cm. Calcule MP (en cm).', ans: '5', unit: 'cm', corr: 'MP² = 13² − 12² = 25 → MP = 5 cm.' },
          { title: 'Ex. 4 • Valeur arrondie au dixième (3 pts)', pts: 3, kind: 'num', q: 'RST est rectangle en R avec RS = 4 cm et RT = 7 cm. Calcule ST arrondi au dixième (en cm).', ans: '8.1', unit: 'cm', corr: 'ST = √(16 + 49) = √65 ≈ 8,1 cm.' },
          { title: 'Ex. 5 • Réciproque (4 pts)', pts: 4, kind: 'yn', q: 'Un triangle a pour côtés 9 cm, 12 cm et 15 cm. Est-il rectangle ? Rédige « D’une part / D’autre part » sur ta feuille.', ans: 'oui', corr: 'Oui : 15² = 225 et 9² + 12² = 81 + 144 = 225 (réciproque).' },
          { title: 'Ex. 6 • Contraposée (3 pts)', pts: 3, kind: 'yn', q: 'Un charpentier vérifie un angle : les 3 longueurs mesurent 6 m, 9 m et 11 m. L’angle est-il droit ?', ans: 'non', corr: 'Non : 11² = 121 ≠ 6² + 9² = 117 (contraposée).' }
        ],
        defi: { q: 'Un losange a deux diagonales perpendiculaires qui se coupent en leur milieu et mesurent 12 cm et 16 cm. Quel est son PÉRIMÈTRE (en cm) ?', ans: '40', unit: 'cm', corr: 'Demi-diagonales : 6 cm et 8 cm → 1 côté = √(6² + 8²) = 10 cm → Périmètre = 4 × 10 = 40 cm.' }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Égalité de Pythagore (2 pts)', pts: 2, kind: 'choice', choices: ['IK² = IJ² + JK²', 'IJ² = IK² + JK²', 'JK² = IJ² + IK²'], q: 'Le triangle IJK est rectangle en J. Choisis la bonne égalité de Pythagore :', ans: 'IK² = IJ² + JK²', corr: 'Angle droit en J → hypoténuse [IK] → IK² = IJ² + JK².' },
          { title: 'Ex. 2 • Calcul d’hypoténuse exact (4 pts)', pts: 4, kind: 'num', q: 'ABC est rectangle en A avec AB = 9 cm et AC = 12 cm. Calcule BC (en cm).', ans: '15', unit: 'cm', corr: 'BC = √(81 + 144) = √225 = 15 cm.' },
          { title: 'Ex. 3 • Côté de l’angle droit (4 pts)', pts: 4, kind: 'num', q: 'EFG est rectangle en E avec FG = 17 cm et EF = 8 cm. Calcule EG (en cm).', ans: '15', unit: 'cm', corr: 'EG = √(289 − 64) = √225 = 15 cm.' },
          { title: 'Ex. 4 • Valeur arrondie au dixième (3 pts)', pts: 3, kind: 'num', q: 'MNP est rectangle en M avec MN = 5 cm et MP = 8 cm. Calcule NP arrondi au dixième (en cm).', ans: '9.4', unit: 'cm', corr: 'NP = √(25 + 64) = √89 ≈ 9,4 cm.' },
          { title: 'Ex. 5 • Réciproque (4 pts)', pts: 4, kind: 'yn', q: 'Un triangle a pour côtés 7 cm, 24 cm et 25 cm. Est-il rectangle ?', ans: 'oui', corr: 'Oui : 25² = 625 et 7² + 24² = 49 + 576 = 625.' },
          { title: 'Ex. 6 • Problème d’échelle (3 pts)', pts: 3, kind: 'num', q: 'Une échelle de 5 m est posée à 3 m d’un mur vertical. À quelle hauteur (en m) touche-t-elle le mur ?', ans: '4', unit: 'm', corr: 'h = √(5² − 3²) = √16 = 4 m.' }
        ],
        defi: { q: 'Calcule la diagonale d’un carré de côté 10 cm (arrondie au dixième, en cm).', ans: '14.1', unit: 'cm', corr: 'd = √(10² + 10²) = √200 ≈ 14,1 cm.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 3 : LES NOMBRES RELATIFS (5 parties + Cours + D.S. A & B)
   * ======================================================================== */
  DATA['nombres-relatifs'] = {
    retenir: 'Soustraire un nombre relatif revient à ajouter son opposé : a − (−b) = a + b. Pour multiplier ou diviser : deux signes identiques donnent +, deux signes contraires donnent −.',
    piege: 'La règle « moins par moins donne plus » ne vaut QUE pour × et ÷ ! Dans une addition, (−4) + (−5) = −9 (on additionne deux pertes).',
    coursSections: [
      {
        title: '1. Addition et soustraction de nombres relatifs',
        boxTitle: 'Règles',
        boxHtml: '• <strong>Mêmes signes :</strong> on garde le signe commun et on <strong>additionne</strong> les distances à zéro.<br>• <strong>Signes contraires :</strong> on garde le signe du plus « fort » et on <strong>soustrait</strong> les distances à zéro.<br>• <strong>Soustraction :</strong> soustraire un nombre revient à <strong>ajouter son opposé</strong> : <strong>a − (−b) = a + b</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '(−5) + (−8) = −13   (même signe − : on additionne 5 + 8).',
          '(−9) + (+4) = −5    (signes contraires : 9 − 4 = 5, signe du plus grand −9).',
          '(−6) − (−10) = −6 + 10 = +4   (double moins transformé en +).'
        ],
        trap: 'Ne jamais écrire (−5) + (−8) = +13 ! C’est une addition, pas une multiplication.'
      },
      {
        title: '2. Multiplication et division (Règle des signes)',
        boxTitle: 'Propriété',
        boxHtml: 'Pour multiplier ou diviser deux nombres relatifs, on multiplie/divise leurs distances à zéro, puis on applique la <strong>règle des signes</strong> :<br>• Dans un produit de plusieurs facteurs non nuls : nombre <strong>pair</strong> de « − » → positif (+) ; nombre <strong>impair</strong> de « − » → négatif (−).',
        tableHtml: `<table><tr><th>Signes</th><th>(+) et (+)</th><th>(−) et (−)</th><th>(+) et (−)</th><th>(−) et (+)</th></tr><tr><td><strong>Résultat (× ou ÷)</strong></td><td><strong>+</strong></td><td><strong>+</strong></td><td><strong>−</strong></td><td><strong>−</strong></td></tr></table>`,
        seyesTitle: 'Exemples',
        seyesLines: [
          '(−4) × (−7) = +28  •  (−6) × 5 = −30  •  (−36) ÷ (−9) = +4.',
          '(−2) × (−3) × (−5) : 3 facteurs négatifs (impair) → −30.'
        ],
        trap: 'Dans un quotient, le signe − peut être au numérateur, au dénominateur ou devant la fraction : (−12)/4 = 12/(−4) = −3.'
      },
      {
        title: '3. Priorités opératoires et Programmes de calcul',
        boxTitle: 'Ordre obligatoire des calculs',
        boxHtml: '1) Les calculs entre <strong>parenthèses</strong>.<br>2) Les <strong>multiplications et divisions</strong> (× et ÷).<br>3) Les <strong>additions et soustractions</strong> (+ et −) de gauche à droite.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'A = −7 + 3 × (−4)    (la multiplication est prioritaire !)',
          'A = −7 + (−12) = −19.'
        ],
        trap: 'Erreur classique sur −7 + 3 × (−4) : calculer −7 + 3 = −4 d’abord (FAUX !).'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Sommes & Différences',
        desc: 'Additionner et soustraire des relatifs (piège a − (−b)).',
        retenir: 'Transformer d’abord toute soustraction −(−b) en addition +b.',
        gen: () => {
          const a = pick([-9, -7, -6, -4, -3, 2, 4, 5]);
          const b = pick([-8, -6, -5, -3, -2]);
          const ans = a - b;
          return {
            enonce: `Calcule la différence : <strong>${parS(a)} − ${parS(b)}</strong>`,
            steps: [
              { q: `Soustraire <strong>${parS(b)}</strong> revient à ajouter son opposé. Quel est l’opposé de ${fmtS(b)} ?`, aide: `Change le signe de ${fmtS(b)}.`, kind: 'num', ans: String(-b), exp: `L’opposé de ${fmtS(b)} est <strong>+${Math.abs(b)}</strong>.` },
              { q: `Calcule maintenant <strong>${fmtS(a)} + ${Math.abs(b)}</strong> :`, aide: `Pars de ${fmtS(a)} et avance de ${Math.abs(b)} vers la droite.`, kind: 'num', ans: String(ans), exp: `${fmtS(a)} + ${Math.abs(b)} = <strong>${fmtS(ans)}</strong>.` }
            ],
            finalQ: `Résultat de ${parS(a)} − ${parS(b)} :`,
            finalKind: 'num', finalAns: String(ans),
            finalTraps: [{ match: String(a + b), msg: `⚠️ Piège ! Soustraire (−${Math.abs(b)}), c’est AJOUTER +${Math.abs(b)}, pas soustraire ${Math.abs(b)} !` }],
            finalExp: `${parS(a)} − ${parS(b)} = ${fmtS(a)} + ${Math.abs(b)} = <strong>${fmtS(ans)}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Produits & Signe',
        desc: 'Appliquer la règle des signes sur 2 ou 3 facteurs.',
        retenir: 'Mêmes signes → +, signes contraires → −. Pair de « − » → +, impair → −.',
        gen: () => {
          const a = pick([-8, -7, -6, -5, -4, 3, 6]);
          const b = pick([-7, -6, -5, -4, -3, 4]);
          const ans = a * b;
          const isPos = ans > 0;
          return {
            enonce: `Calcule le produit : <strong>${parS(a)} × ${parS(b)}</strong>`,
            steps: [
              { q: 'Quel sera le <strong>signe</strong> du résultat ?', aide: isPos ? 'Les deux facteurs ont le MÊME signe.' : 'Les deux facteurs sont de signes CONTRAIRES.', kind: 'choice', choices: ['Positif (+)', 'Négatif (−)'], ans: isPos ? 'Positif (+)' : 'Négatif (−)', exp: isPos ? 'Mêmes signes → résultat <strong>positif (+)</strong>.' : 'Signes contraires → résultat <strong>négatif (−)</strong>.' },
              { q: `Donne la valeur finale de ${parS(a)} × ${parS(b)} :`, aide: `Calcule ${Math.abs(a)} × ${Math.abs(b)} avec le signe ${isPos ? '+' : '−'}.`, kind: 'num', ans: String(ans), exp: `${parS(a)} × ${parS(b)} = <strong>${fmtS(ans)}</strong>.` }
            ],
            finalQ: `Calcule ${parS(a)} × ${parS(b)} :`,
            finalKind: 'num', finalAns: String(ans),
            finalTraps: [{ match: String(-ans), msg: `⚠️ Erreur de signe ! ${isPos ? '(−) × (−) = +' : 'Deux signes contraires donnent −'}.` }],
            finalExp: `${parS(a)} × ${parS(b)} = <strong>${fmtS(ans)}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Quotients de relatifs',
        desc: 'Calculer un quotient avec la règle des signes.',
        retenir: 'Même règle des signes pour la division que pour la multiplication.',
        gen: () => {
          const b = pick([-8, -6, -5, -4, -3, 4, 6]);
          const q = pick([-9, -7, -6, -4, -3, 5, 7, 8]);
          const a = b * q;
          return {
            enonce: `Calcule le quotient : <strong>${parS(a)} ÷ ${parS(b)}</strong>`,
            steps: [
              { q: 'Quel est le signe du quotient ?', aide: (a * b > 0) ? 'Mêmes signes → +.' : 'Signes contraires → −.', kind: 'choice', choices: ['Positif (+)', 'Négatif (−)'], ans: q > 0 ? 'Positif (+)' : 'Négatif (−)', exp: q > 0 ? 'Mêmes signes → positif.' : 'Signes contraires → négatif.' },
              { q: `Calcule ${parS(a)} ÷ ${parS(b)} :`, aide: `${Math.abs(a)} ÷ ${Math.abs(b)} = ${Math.abs(q)} avec le bon signe.`, kind: 'num', ans: String(q), exp: `${parS(a)} ÷ ${parS(b)} = <strong>${fmtS(q)}</strong>.` }
            ],
            finalQ: `Quotient ${parS(a)} ÷ ${parS(b)} :`,
            finalKind: 'num', finalAns: String(q),
            finalTraps: [{ match: String(-q), msg: '⚠️ Erreur de signe sur le quotient !' }],
            finalExp: `${parS(a)} ÷ ${parS(b)} = <strong>${fmtS(q)}</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Priorités opératoires',
        desc: 'Enchaîner parenthèses, multiplications et additions.',
        retenir: 'Parenthèses d’abord, puis × et ÷, et ENFIN + et −.',
        gen: () => {
          const a = pick([-7, -5, -4, 6, 8, 10]);
          const b = pick([-4, -3, 3, 4, 5]);
          const c = pick([-5, -4, -3, -2, 3]);
          const prod = b * c;
          const ans = a + prod;
          return {
            enonce: `Calcule en respectant les priorités : <strong>${fmtS(a)} + ${parS(b)} × ${parS(c)}</strong>`,
            steps: [
              { q: `Quelle opération est prioritaire ? Calcule d’abord <strong>${parS(b)} × ${parS(c)}</strong> :`, aide: 'La multiplication est prioritaire sur l’addition.', kind: 'num', ans: String(prod), exp: `${parS(b)} × ${parS(c)} = <strong>${fmtS(prod)}</strong>.` },
              { q: `Ajoute maintenant <strong>${fmtS(a)} + ${parS(prod)}</strong> :`, aide: `Calcule ${fmtS(a)} + ${parS(prod)}.`, kind: 'num', ans: String(ans), exp: `${fmtS(a)} + ${parS(prod)} = <strong>${fmtS(ans)}</strong>.` }
            ],
            finalQ: `Calcule ${fmtS(a)} + ${parS(b)} × ${parS(c)} :`,
            finalKind: 'num', finalAns: String(ans),
            finalTraps: [{ match: String((a + b) * c), msg: '⚠️ Tu as fait l’addition AVANT la multiplication ! La multiplication est toujours prioritaire.' }],
            finalExp: `${parS(b)} × ${parS(c)} = ${fmtS(prod)}, puis ${fmtS(a)} + ${parS(prod)} = <strong>${fmtS(ans)}</strong>.`
          };
        }
      },
      {
        id: 'p5', courseIdx: 2, title: '5. Programmes de calcul',
        desc: 'Appliquer un programme de calcul à un nombre négatif.',
        retenir: 'Suivre les étapes dans l’ordre exact en notant chaque résultat intermédiaire.',
        gen: () => {
          const x = pick([-6, -5, -4, -3, -2]);
          const m = pick([-3, -2, 3, 4]);
          const add = pick([-7, -5, 4, 6, 8]);
          const s1 = x * m, ans = s1 + add;
          return {
            enonce: `Programme : <strong>① Choisir ${fmtS(x)}</strong> → <strong>② Multiplier par ${fmtS(m)}</strong> → <strong>③ Ajouter ${fmtS(add)}</strong>.`,
            steps: [
              { q: `Étape 1 : calcule <strong>${parS(x)} × ${parS(m)}</strong> :`, aide: 'Applique la règle des signes pour la multiplication.', kind: 'num', ans: String(s1), exp: `${parS(x)} × ${parS(m)} = <strong>${fmtS(s1)}</strong>.` },
              { q: `Étape 2 : ajoute ${fmtS(add)} à ${fmtS(s1)} :`, aide: `Calcule ${fmtS(s1)} + ${parS(add)}.`, kind: 'num', ans: String(ans), exp: `${fmtS(s1)} + ${parS(add)} = <strong>${fmtS(ans)}</strong>.` }
            ],
            finalQ: 'Quel nombre obtient-on à la fin ?',
            finalKind: 'num', finalAns: String(ans),
            finalExp: `${parS(x)} × ${parS(m)} = ${fmtS(s1)}, puis ${fmtS(s1)} + ${parS(add)} = <strong>${fmtS(ans)}</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice interdite',
        exos: [
          { title: 'Ex. 1 • Sommes & Différences (3 pts)', pts: 3, kind: 'num', q: 'Calcule : (−8) − (−13)', ans: '5', unit: '', corr: '−8 + 13 = 5.' },
          { title: 'Ex. 2 • Addition de négatifs (3 pts)', pts: 3, kind: 'num', q: 'Calcule : (−7) + (−9)', ans: '-16', unit: '', corr: '−16 (on additionne deux négatifs).' },
          { title: 'Ex. 3 • Produit de 3 facteurs (3 pts)', pts: 3, kind: 'num', q: 'Calcule : (−2) × (−5) × (−3)', ans: '-30', unit: '', corr: '3 facteurs négatifs (impair) → −30.' },
          { title: 'Ex. 4 • Quotient (3 pts)', pts: 3, kind: 'num', q: 'Calcule : (−56) ÷ 7', ans: '-8', unit: '', corr: '−8.' },
          { title: 'Ex. 5 • Priorités opératoires (4 pts)', pts: 4, kind: 'num', q: 'Calcule en détaillant sur ta feuille : −7 + 3 × (−4)', ans: '-19', unit: '', corr: '−7 + (−12) = −19.' },
          { title: 'Ex. 6 • Programme de calcul (4 pts)', pts: 4, kind: 'num', q: 'Choisir −4, multiplier par −3, puis soustraire 5. Quel résultat obtient-on ?', ans: '7', unit: '', corr: '(−4)×(−3) = 12, puis 12 − 5 = 7.' }
        ],
        defi: { q: 'Quel est le résultat du produit de 2027 facteurs tous égaux à (−1) ?', ans: '-1', unit: '', corr: '2027 est impair → −1.' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice interdite',
        exos: [
          { title: 'Ex. 1 • Différence (3 pts)', pts: 3, kind: 'num', q: 'Calcule : (−11) − (−4)', ans: '-7', unit: '', corr: '−11 + 4 = −7.' },
          { title: 'Ex. 2 • Addition de négatifs (3 pts)', pts: 3, kind: 'num', q: 'Calcule : (−6) + (−12)', ans: '-18', unit: '', corr: '−18.' },
          { title: 'Ex. 3 • Produit de 4 facteurs (3 pts)', pts: 3, kind: 'num', q: 'Calcule : (−1) × (−2) × (−3) × (−4)', ans: '24', unit: '', corr: '4 facteurs négatifs (pair) → +24.' },
          { title: 'Ex. 4 • Quotient (3 pts)', pts: 3, kind: 'num', q: 'Calcule : (−63) ÷ (−9)', ans: '7', unit: '', corr: '(−) ÷ (−) = + → 7.' },
          { title: 'Ex. 5 • Priorités avec parenthèses (4 pts)', pts: 4, kind: 'num', q: 'Calcule : (−4 + 9) × (−3)', ans: '-15', unit: '', corr: '5 × (−3) = −15.' },
          { title: 'Ex. 6 • Programme de calcul (4 pts)', pts: 4, kind: 'num', q: 'Choisir −5, ajouter 2, puis multiplier par −6. Résultat ?', ans: '18', unit: '', corr: '(−5 + 2) × (−6) = (−3) × (−6) = 18.' }
        ],
        defi: { q: 'Deux entiers ont pour produit −24 et pour somme +5. Quel est le PLUS GRAND des deux ?', ans: '8', unit: '', corr: '8 et −3 car 8 × (−3) = −24 et 8 + (−3) = 5.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 4 : LES FRACTIONS (5 parties + Cours Seyès + D.S. A & B)
   * ======================================================================== */
  DATA['fractions'] = {
    retenir: 'Addition/Soustraction : mettre au MÊME dénominateur. Multiplication : multiplier numérateurs entre eux et dénominateurs entre eux. Division : multiplier par l’INVERSE de la 2ᵉ fraction.',
    piege: 'On n’additionne JAMAIS les dénominateurs : 1/2 + 1/3 ≠ 2/5 ! Et pour une division, on inverse uniquement la DEUXIÈME fraction, jamais la première.',
    coursSections: [
      {
        title: '1. Égalité et simplification de fractions',
        boxTitle: 'Propriété',
        boxHtml: 'On ne change pas la valeur d’une fraction si on multiplie ou si on divise son numérateur et son dénominateur par un <strong>même nombre non nul</strong>.',
        seyesTitle: 'Exemple',
        seyesLines: [
          `Simplifier ${fr(24, 36)} : on divise haut et bas par 12 → ${fr(2, 3)} (fraction irréductible).`
        ],
        trap: 'On simplifie par une DIVISION (facteurs communs), jamais en retranchant un même nombre !'
      },
      {
        title: '2. Additionner et soustraire des fractions',
        boxTitle: 'Méthode',
        boxHtml: '1) Chercher un <strong>dénominateur commun</strong> (multiple commun des deux dénominateurs).<br>2) Transformer les fractions pour qu’elles aient ce même dénominateur.<br>3) Additionner ou soustraire <strong>uniquement les numérateurs</strong> et garder le dénominateur commun.<br>4) Simplifier le résultat si possible.',
        seyesTitle: 'Exemple rédigé',
        seyesLines: [
          `Calculer B = ${fr(3, 4)} + ${fr(5, 12)} (12 est un multiple de 4 : 4 × 3 = 12).`,
          `B = ${fr('3 × 3', '4 × 3')} + ${fr(5, 12)} = ${fr(9, 12)} + ${fr(5, 12)} = ${fr(14, 12)} = ${fr(7, 6)}.`
        ],
        trap: 'Ne jamais écrire 3/4 + 5/12 = 8/16 !'
      },
      {
        title: '3. Multiplier et diviser des fractions',
        boxTitle: 'Règles',
        boxHtml: `• <strong>Produit :</strong> ${fr('a', 'b')} × ${fr('c', 'd')} = ${fr('a × c', 'b × d')} (penser à simplifier AVANT de multiplier).<br>• <strong>Inverse :</strong> l’inverse de ${fr('a', 'b')} est ${fr('b', 'a')} (leur produit vaut 1).<br>• <strong>Division :</strong> diviser par une fraction non nulle revient à <strong>multiplier par son inverse</strong> : ${fr('a', 'b')} ÷ ${fr('c', 'd')} = ${fr('a', 'b')} × ${fr('d', 'c')}.`,
        seyesTitle: 'Exemples',
        seyesLines: [
          `${fr(7, 5)} × ${fr(15, 14)} = ${fr('7 × 5 × 3', '5 × 7 × 2')} = ${fr(3, 2)}.`,
          `${fr(4, 5)} ÷ ${fr(2, 3)} = ${fr(4, 5)} × ${fr(3, 2)} = ${fr(12, 10)} = ${fr(6, 5)}.`
        ],
        trap: 'Ne pas confondre l’OPPOSÉ de 2/3 (−2/3) et l’INVERSE de 2/3 (3/2) !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Simplifier une fraction',
        desc: 'Rendre une fraction irréductible en divisant par le PGCD.',
        retenir: 'Diviser numérateur et dénominateur par leur plus grand diviseur commun.',
        gen: () => {
          const base = pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [2, 5], [5, 7]]);
          const k = pick([3, 4, 5, 6, 7, 8]);
          const n = base[0] * k, d = base[1] * k;
          const simp = `${base[0]}/${base[1]}`;
          return {
            enonce: `Simplifie au maximum la fraction ${fr(n, d)} (écris sous forme <strong>a/b</strong>) :`,
            steps: [
              { q: `Par quel plus grand nombre peut-on diviser à la fois <strong>${n}</strong> et <strong>${d}</strong> ?`, aide: `Cherche le PGCD de ${n} et ${d}.`, kind: 'num', ans: String(k), exp: `PGCD(${n} ; ${d}) = <strong>${k}</strong>.` },
              { q: `Divise ${n} et ${d} par ${k} pour obtenir la fraction irréductible (a/b) :`, aide: `${n} ÷ ${k} sur ${d} ÷ ${k}.`, kind: 'num', ans: simp, exp: `${fr(n, d)} = <strong>${fr(base[0], base[1])}</strong>.` }
            ],
            finalQ: `Forme irréductible de ${fr(n, d)} (ex : 3/4) :`,
            finalKind: 'num', finalAns: simp,
            finalExp: `On divise par ${k} : ${fr(n, d)} = <strong>${fr(base[0], base[1])}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Addition & Soustraction',
        desc: 'Mettre au même dénominateur puis simplifier.',
        retenir: 'Même dénominateur obligatoire avant d’additionner ou soustraire les numérateurs.',
        gen: () => {
          const sc = pick([
            { n1: 3, d1: 4, n2: 5, d2: 12, op: '+' },
            { n1: 2, d1: 3, n2: 5, d2: 6, op: '+' },
            { n1: 5, d1: 6, n2: 1, d2: 3, op: '−' },
            { n1: 7, d1: 10, n2: 1, d2: 5, op: '−' },
            { n1: 1, d1: 2, n2: 2, d2: 5, op: '+' },
            { n1: 3, d1: 4, n2: 1, d2: 6, op: '+' }
          ]);
          const cd = lcm(sc.d1, sc.d2);
          const e1 = sc.n1 * (cd / sc.d1), e2 = sc.n2 * (cd / sc.d2);
          const rn = sc.op === '+' ? e1 + e2 : e1 - e2;
          const simp = frPlain(rn, cd);
          const decVal = String(Math.round((rn / cd) * 10000) / 10000);
          return {
            enonce: `Calcule ${fr(sc.n1, sc.d1)} ${sc.op} ${fr(sc.n2, sc.d2)} (forme irréductible <strong>a/b</strong>) :`,
            steps: [
              { q: `Quel est le plus petit <strong>dénominateur commun</strong> à ${sc.d1} et ${sc.d2} ?`, aide: `Cherche le plus petit multiple commun à ${sc.d1} et ${sc.d2}.`, kind: 'num', ans: String(cd), exp: `Dénominateur commun : <strong>${cd}</strong>.` },
              { q: `Après mise sur ${cd}, calcule le nouveau numérateur (${e1} ${sc.op} ${e2}) :`, aide: `${fr(sc.n1, sc.d1)} = ${fr(e1, cd)} et ${fr(sc.n2, sc.d2)} = ${fr(e2, cd)}.`, kind: 'num', ans: String(rn), exp: `On obtient ${fr(rn, cd)}.` },
              { q: `Écris le résultat simplifié au maximum (ex : 7/6) :`, aide: gcd(rn, cd) > 1 ? `Simplifie par ${gcd(rn, cd)}.` : 'La fraction est déjà irréductible !', kind: 'num', ans: [simp, decVal], exp: `Résultat irréductible : <strong>${frSimp(rn, cd)}</strong>.` }
            ],
            finalQ: `Calcule ${fr(sc.n1, sc.d1)} ${sc.op} ${fr(sc.n2, sc.d2)} (forme a/b) :`,
            finalKind: 'num', finalAns: [simp, decVal],
            finalTraps: [{ match: `${sc.op === '+' ? sc.n1 + sc.n2 : sc.n1 - sc.n2}/${sc.op === '+' ? sc.d1 + sc.d2 : sc.d1 - sc.d2}`, msg: '⚠️ On n’additionne/soustrait JAMAIS les dénominateurs ! Mets d’abord au même dénominateur.' }],
            finalExp: `${fr(e1, cd)} ${sc.op} ${fr(e2, cd)} = ${fr(rn, cd)} = <strong>${frSimp(rn, cd)}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Multiplier deux fractions',
        desc: 'Calculer un produit et simplifier au maximum.',
        retenir: '(a/b) × (c/d) = (a × c) / (b × d), puis simplifier.',
        gen: () => {
          const sc = pick([
            { n1: 7, d1: 5, n2: 15, d2: 14 }, { n1: 9, d1: 4, n2: 8, d2: 15 },
            { n1: 4, d1: 9, n2: 3, d2: 10 }, { n1: 5, d1: 6, n2: 9, d2: 10 }, { n1: 3, d1: 7, n2: 14, d2: 9 }
          ]);
          const rn = sc.n1 * sc.n2, rd = sc.d1 * sc.d2;
          const simp = frPlain(rn, rd);
          const decVal = String(Math.round((rn / rd) * 10000) / 10000);
          return {
            enonce: `Calcule le produit ${fr(sc.n1, sc.d1)} × ${fr(sc.n2, sc.d2)} (forme irréductible <strong>a/b</strong>) :`,
            steps: [
              { q: `Calcule le produit des numérateurs (${sc.n1} × ${sc.n2}) :`, aide: 'Pour multiplier, on ne met PAS au même dénominateur.', kind: 'num', ans: String(rn), exp: `${sc.n1} × ${sc.n2} = <strong>${rn}</strong>.` },
              { q: `Calcule le produit des dénominateurs (${sc.d1} × ${sc.d2}) :`, aide: `Multiplie ${sc.d1} par ${sc.d2}.`, kind: 'num', ans: String(rd), exp: `${sc.d1} × ${sc.d2} = <strong>${rd}</strong>.` },
              { q: `Simplifie ${fr(rn, rd)} au maximum (forme a/b) :`, aide: `Divise haut et bas par PGCD = ${gcd(rn, rd)}.`, kind: 'num', ans: [simp, decVal], exp: `${fr(rn, rd)} = <strong>${frSimp(rn, rd)}</strong>.` }
            ],
            finalQ: `Produit ${fr(sc.n1, sc.d1)} × ${fr(sc.n2, sc.d2)} (a/b) :`,
            finalKind: 'num', finalAns: [simp, decVal],
            finalExp: `${fr(rn, rd)} = <strong>${frSimp(rn, rd)}</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Inverse & Division',
        desc: 'Diviser deux fractions en multipliant par l’inverse.',
        retenir: '(a/b) ÷ (c/d) = (a/b) × (d/c).',
        gen: () => {
          const sc = pick([
            { n1: 4, d1: 5, n2: 2, d2: 3 }, { n1: 3, d1: 4, n2: 9, d2: 8 },
            { n1: 5, d1: 6, n2: 5, d2: 12 }, { n1: 7, d1: 3, n2: 14, d2: 9 }
          ]);
          const rn = sc.n1 * sc.d2, rd = sc.d1 * sc.n2;
          const simp = frPlain(rn, rd);
          const decVal = String(Math.round((rn / rd) * 10000) / 10000);
          return {
            enonce: `Calcule le quotient ${fr(sc.n1, sc.d1)} ÷ ${fr(sc.n2, sc.d2)} (forme irréductible <strong>a/b</strong>) :`,
            steps: [
              { q: `Quel est l’<strong>inverse</strong> de la 2ᵉ fraction ${fr(sc.n2, sc.d2)} ?`, aide: 'Échange numérateur et dénominateur de la 2ᵉ fraction.', kind: 'choice', choices: [`${sc.d2}/${sc.n2}`, `${sc.d1}/${sc.n1}`, `−${sc.n2}/${sc.d2}`], ans: `${sc.d2}/${sc.n2}`, exp: `L’inverse de ${fr(sc.n2, sc.d2)} est <strong>${fr(sc.d2, sc.n2)}</strong>.` },
              { q: `Calcule ${fr(sc.n1, sc.d1)} × ${fr(sc.d2, sc.n2)} et simplifie (a/b) :`, aide: `(${sc.n1}×${sc.d2}) / (${sc.d1}×${sc.n2}) = ${rn}/${rd}, puis simplifie par ${gcd(rn, rd)}.`, kind: 'num', ans: [simp, decVal], exp: `${fr(rn, rd)} = <strong>${frSimp(rn, rd)}</strong>.` }
            ],
            finalQ: `Quotient ${fr(sc.n1, sc.d1)} ÷ ${fr(sc.n2, sc.d2)} (a/b) :`,
            finalKind: 'num', finalAns: [simp, decVal],
            finalExp: `${fr(sc.n1, sc.d1)} × ${fr(sc.d2, sc.n2)} = ${fr(rn, rd)} = <strong>${frSimp(rn, rd)}</strong>.`
          };
        }
      },
      {
        id: 'p5', courseIdx: 2, title: '5. Priorités & Problèmes',
        desc: 'Enchaîner × avant +/− et résoudre un problème de partage.',
        retenir: 'La multiplication est prioritaire sur l’addition/soustraction.',
        gen: () => {
          const sc = pick([
            { tot: 150, num: 3, den: 5, ctx: 'cL de jus', u: 'cL' },
            { tot: 120, num: 3, den: 4, ctx: '€ d’économies', u: '€' },
            { tot: 90, num: 2, den: 3, ctx: 'pages d’un livre', u: 'pages' },
            { tot: 200, num: 2, den: 5, ctx: 'km de trajet', u: 'km' }
          ]);
          const used = (sc.tot * sc.num) / sc.den;
          const rem = sc.tot - used;
          return {
            enonce: `On utilise les <strong>${fr(sc.num, sc.den)}</strong> de <strong>${sc.tot} ${sc.ctx}</strong>. Combien en <strong>reste-t-il</strong> ?`,
            steps: [
              { q: `Quelle fraction représente ce qui <strong>reste</strong> (1 − ${sc.num}/${sc.den}) ?`, aide: `Le tout vaut ${sc.den}/${sc.den}. Retire ${sc.num}/${sc.den}.`, kind: 'num', ans: `${sc.den - sc.num}/${sc.den}`, exp: `Il reste <strong>${fr(sc.den - sc.num, sc.den)}</strong> du total.` },
              { q: `Calcule ${fr(sc.den - sc.num, sc.den)} de ${sc.tot} (en ${sc.u}) :`, aide: `(${sc.tot} ÷ ${sc.den}) × ${sc.den - sc.num}.`, kind: 'num', ans: String(rem), unit: sc.u, exp: `Il reste <strong>${rem} ${sc.u}</strong>.` }
            ],
            finalQ: `Combien reste-t-il (en ${sc.u}) ?`,
            finalKind: 'num', finalAns: String(rem), finalUnit: sc.u,
            finalTraps: [{ match: String(used), msg: `⚠️ ${used} ${sc.u} est la partie UTILISÉE ! On demande ce qui RESTE (${sc.tot} − ${used} = ${rem}).` }],
            finalExp: `Reste : ${fr(sc.den - sc.num, sc.den)} × ${sc.tot} = <strong>${rem} ${sc.u}</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice interdite',
        exos: [
          { title: 'Ex. 1 • Simplification (3 pts)', pts: 3, kind: 'num', q: `Rends irréductible la fraction ${fr(36, 48)} (forme a/b).`, ans: '3/4', unit: '', corr: 'On divise par 12 : 3/4.' },
          { title: 'Ex. 2 • Addition (3 pts)', pts: 3, kind: 'num', q: `Calcule ${fr(3, 4)} + ${fr(5, 12)} (forme irréductible a/b).`, ans: '7/6', unit: '', corr: '9/12 + 5/12 = 14/12 = 7/6.' },
          { title: 'Ex. 3 • Multiplication (3 pts)', pts: 3, kind: 'num', q: `Calcule ${fr(7, 5)} × ${fr(15, 14)} (forme a/b ou décimale).`, ans: ['3/2', '1.5'], unit: '', corr: '105/70 = 3/2 = 1,5.' },
          { title: 'Ex. 4 • Division (3 pts)', pts: 3, kind: 'num', q: `Calcule ${fr(4, 5)} ÷ ${fr(2, 5)}.`, ans: '2', unit: '', corr: '(4/5) × (5/2) = 2.' },
          { title: 'Ex. 5 • Priorités (4 pts)', pts: 4, kind: 'num', q: `Calcule ${fr(3, 4)} − ${fr(1, 4)} × ${fr(2, 5)} (forme irréductible a/b).`, ans: ['13/20', '0.65'], unit: '', corr: '3/4 − 2/20 = 15/20 − 2/20 = 13/20.' },
          { title: 'Ex. 6 • Problème (4 pts)', pts: 4, kind: 'num', q: `Maya dépense les ${fr(3, 5)} de ses 150 €. Combien d’euros lui reste-t-il ?`, ans: '60', unit: '€', corr: 'Il reste 2/5 × 150 = 60 €.' }
        ],
        defi: { q: 'On boit la moitié d’une bouteille, puis le tiers de ce qui reste. Quelle fraction (a/b) de la bouteille reste-t-il à la fin ?', ans: '1/3', unit: '', corr: 'Il reste 1/2, puis les 2/3 de 1/2 : (2/3) × (1/2) = 1/3.' }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice interdite',
        exos: [
          { title: 'Ex. 1 • Simplification (3 pts)', pts: 3, kind: 'num', q: `Rends irréductible la fraction ${fr(45, 60)} (forme a/b).`, ans: '3/4', unit: '', corr: 'On divise par 15 : 3/4.' },
          { title: 'Ex. 2 • Addition (3 pts)', pts: 3, kind: 'num', q: `Calcule ${fr(2, 3)} + ${fr(5, 6)} (forme irréductible a/b).`, ans: ['3/2', '1.5'], unit: '', corr: '4/6 + 5/6 = 9/6 = 3/2.' },
          { title: 'Ex. 3 • Multiplication (3 pts)', pts: 3, kind: 'num', q: `Calcule ${fr(9, 4)} × ${fr(8, 3)}.`, ans: '6', unit: '', corr: '72/12 = 6.' },
          { title: 'Ex. 4 • Division (3 pts)', pts: 3, kind: 'num', q: `Calcule 6 ÷ ${fr(3, 2)}.`, ans: '4', unit: '', corr: '6 × (2/3) = 12/3 = 4.' },
          { title: 'Ex. 5 • Priorités (4 pts)', pts: 4, kind: 'num', q: `Calcule ${fr(5, 6)} − ${fr(1, 6)} × ${fr(3, 5)} (forme irréductible a/b).`, ans: '11/15', unit: '', corr: '25/30 − 3/30 = 22/30 = 11/15.' },
          { title: 'Ex. 6 • Problème (4 pts)', pts: 4, kind: 'num', q: `Léo lit les ${fr(2, 3)} d’un roman de 180 pages. Combien de pages lui reste-t-il à lire ?`, ans: '60', unit: 'pages', corr: '1/3 × 180 = 60 pages.' }
        ],
        defi: { q: 'Quelle est la moitié du tiers du quart de 120 ?', ans: '5', unit: '', corr: '120 ÷ (2 × 3 × 4) = 120 ÷ 24 = 5.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 5 : CALCUL LITTÉRAL & ÉQUATIONS (5 parties + Cours + D.S. A & B)
   * ======================================================================== */
  DATA['calcul-litteral-equations'] = {
    retenir: 'On regroupe uniquement les termes de même famille (x², x, nombres). Distributivité simple : k(a + b) = ka + kb. Pour résoudre une équation, on effectue la même opération dans les deux membres.',
    piege: '5x + 3 est DÉJÀ réduite (jamais 8x !). En développant avec un facteur négatif : −2(3x − 4) = −6x + 8 (attention à (−2) × (−4) = +8).',
    coursSections: [
      {
        title: '1. Substituer une valeur et tester une égalité',
        boxTitle: 'Méthode (Tester si un nombre est solution)',
        boxHtml: 'Pour tester si <strong>x = a</strong> est solution d’une égalité :<br>1) On remplace x par a dans le <strong>membre de gauche</strong> et on calcule.<br>2) On remplace x par a dans le <strong>membre de droite</strong> et on calcule <strong>séparément</strong>.<br>3) Si les deux résultats sont égaux, l’égalité est vraie (x = a est solution).',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Tester si x = 5 est solution de 3x + 4 = 2x + 9 :',
          'Membre de gauche : 3 × 5 + 4 = 15 + 4 = 19.',
          'Membre de droite : 2 × 5 + 9 = 10 + 9 = 19 → Même résultat, donc OUI ✓.'
        ],
        trap: 'Ne pas oublier le signe × caché entre un nombre et une lettre : pour x = 5, 3x vaut 3 × 5 = 15 (et non 35 !).'
      },
      {
        title: '2. Réduire une expression littérale',
        boxTitle: 'Règle des familles',
        boxHtml: 'Réduire une somme, c’est regrouper ensemble les termes de <strong>même famille</strong> : les <strong>x²</strong> entre eux, les <strong>x</strong> entre eux et les <strong>nombres seuls</strong> entre eux.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '3x + 5 + 2x − 1 = (3x + 2x) + (5 − 1) = 5x + 4.',
          '4x × 3x = (4 × 3) × (x × x) = 12x².',
          '2x² + 3x + x² − x = 3x² + 2x.'
        ],
        trap: 'Ne jamais mélanger x² et x, ni x et un nombre : 5x + 3 reste 5x + 3 !'
      },
      {
        title: '3. Développer (Distributivité simple)',
        boxTitle: 'Formule de distributivité',
        boxHtml: 'Pour tous nombres k, a et b :<br><strong>k(a + b) = k × a + k × b</strong> &nbsp;et&nbsp; <strong>k(a − b) = k × a − k × b</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '4(2x + 5) = 4 × 2x + 4 × 5 = 8x + 20.',
          '−3(2x − 5) = (−3) × 2x + (−3) × (−5) = −6x + 15.'
        ],
        trap: 'Pense à distribuer le facteur k sur les DEUX termes de la parenthèse (et surveille les signes lorsque k < 0) !'
      },
      {
        title: '4. Résoudre une équation du 1er degré',
        boxTitle: 'Principe de la balance',
        boxHtml: 'On conserve l’égalité si on <strong>ajoute, soustrait, multiplie ou divise</strong> (par un nombre non nul) les <strong>deux membres</strong> par un même nombre. Objectif : isoler x d’un côté et les nombres de l’autre.',
        seyesTitle: 'Exemple rédigé',
        seyesLines: [
          'Résoudre : 5x − 3 = 2x + 9',
          '5x − 2x − 3 = 9   →   3x − 3 = 9   (on retire 2x des deux côtés)',
          '3x = 9 + 3 = 12   →   x = 12 ÷ 3 = 4   (vérif. : 5×4−3 = 17 et 2×4+9 = 17 ✓).'
        ],
        trap: 'Pour passer de 3x = 12 à x, on DIVISE par 3 (12 ÷ 3 = 4), on ne soustrait pas 3 !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Substituer & Tester',
        desc: 'Calculer une expression pour une valeur de x et tester une égalité.',
        retenir: 'Calculer membre de gauche et membre de droite SÉPARÉMENT.',
        gen: () => {
          const a = pick([2, 3, 4, 5]), b = pick([-4, -2, 3, 5, 7]);
          const x = pick([2, 3, 4, 5]);
          const ok = Math.random() < 0.55;
          const c = a - 1;
          const lhs = a * x + b;
          const d = ok ? (lhs - c * x) : (lhs - c * x + pick([2, -3, 4]));
          const rhs = c * x + d;
          const fmtE = (coef, cst) => `${coef}x ${cst >= 0 ? '+ ' + cst : '− ' + Math.abs(cst)}`;
          return {
            enonce: `Teste si <strong>x = ${x}</strong> est solution de l’égalité : <strong>${fmtE(a, b)} = ${fmtE(c, d)}</strong>`,
            steps: [
              { q: `Calcule le <strong>membre de gauche</strong> (${fmtE(a, b)}) pour x = ${x} :`, aide: `Calcule ${a} × ${x} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}.`, kind: 'num', ans: String(lhs), exp: `${a} × ${x} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = <strong>${lhs}</strong>.` },
              { q: `Calcule le <strong>membre de droite</strong> (${fmtE(c, d)}) pour x = ${x} :`, aide: `Calcule ${c} × ${x} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}.`, kind: 'num', ans: String(rhs), exp: `${c} × ${x} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)} = <strong>${rhs}</strong>.` },
              { q: `Conclus : x = ${x} est-il solution ?`, aide: `Compare ${lhs} et ${rhs}.`, kind: 'choice', choices: ['Oui', 'Non'], ans: ok ? 'Oui' : 'Non', exp: ok ? `${lhs} = ${rhs} → <strong>Oui</strong>, x = ${x} est solution.` : `${lhs} ≠ ${rhs} → <strong>Non</strong>, l’égalité est fausse.` }
            ],
            finalQ: `x = ${x} est-il solution de ${fmtE(a, b)} = ${fmtE(c, d)} ?`,
            finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: ok ? 'Oui' : 'Non',
            finalExp: `Gauche = ${lhs} • Droite = ${rhs} → <strong>${ok ? 'Oui' : 'Non'}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Réduire une expression',
        desc: 'Regrouper les termes de même famille (x², x, nombres).',
        retenir: 'On additionne les x avec les x, et les nombres avec les nombres.',
        gen: () => {
          const a = pick([3, 4, 5, 6, 7]), c = pick([-4, -3, -2, 2, 3, 4]);
          const b = pick([-5, -3, 2, 4, 6]), d = pick([-4, -2, 3, 5, 7]);
          const sumX = a + c, sumN = b + d;
          const expr = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} ${c >= 0 ? '+ ' + c + 'x' : '− ' + Math.abs(c) + 'x'} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}`;
          const good = `${sumX}x ${sumN >= 0 ? '+ ' + sumN : '− ' + Math.abs(sumN)}`;
          const w1 = `${sumX + sumN}x`;
          const w2 = `${a - c}x ${sumN >= 0 ? '+ ' + sumN : '− ' + Math.abs(sumN)}`;
          const w3 = `${sumX}x ${b - d >= 0 ? '+ ' + (b - d) : '− ' + Math.abs(b - d)}`;
          const choices = Array.from(new Set([good, w1, w2, w3])).sort(() => Math.random() - 0.5);
          return {
            enonce: `Réduis l’expression : <strong>${expr}</strong>`,
            steps: [
              { q: `Regroupe la famille des <strong>x</strong> : combien vaut ${a} + (${c}) ?`, aide: `Additionne les coefficients devant x : ${a} et ${c}.`, kind: 'num', ans: String(sumX), exp: `Famille des x : <strong>${sumX}x</strong>.` },
              { q: `Regroupe la famille des <strong>nombres</strong> : combien vaut ${b} + (${d}) ?`, aide: `Calcule ${b} + (${d}).`, kind: 'num', ans: String(sumN), exp: `Famille des nombres : <strong>${fmtS(sumN)}</strong>.` },
              { q: 'Assemble les deux familles (sans les mélanger !) :', aide: 'Écris les x puis le nombre.', kind: 'choice', choices, ans: good, exp: `Forme réduite : <strong>${good}</strong>.` }
            ],
            finalQ: `Forme réduite de ${expr} :`,
            finalKind: 'choice', finalChoices: choices, finalAns: good,
            finalExp: `(${a}x ${c >= 0 ? '+' : '−'} ${Math.abs(c)}x) + (${b} ${d >= 0 ? '+' : '−'} ${Math.abs(d)}) = <strong>${good}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Développer k(a + b)',
        desc: 'Appliquer la distributivité simple (y compris avec k négatif).',
        retenir: 'Multiplier k par le 1er terme ET par le 2e terme en surveillant les signes.',
        gen: () => {
          const k = pick([-4, -3, -2, 3, 4, 5]);
          const a = pick([2, 3, 4]);
          const b = pick([-6, -5, -4, -3, 3, 4, 5]);
          const ka = k * a, kb = k * b;
          const expr = `${fmtS(k)}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`;
          const good = `${fmtS(ka)}x ${kb >= 0 ? '+ ' + kb : '− ' + Math.abs(kb)}`;
          const w1 = `${fmtS(ka)}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}`;
          const w2 = `${fmtS(ka)}x ${kb >= 0 ? '− ' + kb : '+ ' + Math.abs(kb)}`;
          const w3 = `${fmtS(ka + kb)}x`;
          const choices = Array.from(new Set([good, w1, w2, w3])).sort(() => Math.random() - 0.5);
          return {
            enonce: `Développe l’expression : <strong>${expr}</strong>`,
            steps: [
              { q: `1er produit : calcule <strong>${fmtS(k)} × ${a}</strong> (coefficient devant x) :`, aide: `Multiplie ${fmtS(k)} par ${a}.`, kind: 'num', ans: String(ka), exp: `${fmtS(k)} × ${a}x = <strong>${fmtS(ka)}x</strong>.` },
              { q: `2e produit : calcule <strong>${fmtS(k)} × (${fmtS(b)})</strong> :`, aide: 'Attention à la règle des signes !', kind: 'num', ans: String(kb), exp: `${fmtS(k)} × (${fmtS(b)}) = <strong>${fmtS(kb)}</strong>.` },
              { q: 'Choisis l’expression développée complète :', aide: `Assemble ${fmtS(ka)}x et ${fmtS(kb)}.`, kind: 'choice', choices, ans: good, exp: `${expr} = <strong>${good}</strong>.` }
            ],
            finalQ: `Développement de ${expr} :`,
            finalKind: 'choice', finalChoices: choices, finalAns: good,
            finalExp: `${fmtS(k)}×${a}x + ${fmtS(k)}×(${fmtS(b)}) = <strong>${good}</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Résoudre ax + b = c',
        desc: 'Isoler x en 2 étapes (addition/soustraction puis division).',
        retenir: 'Éliminer d’abord la constante b, puis diviser par le coefficient a.',
        gen: () => {
          const a = pick([2, 3, 4, 5, 6]);
          const x = pick([-5, -4, -3, 2, 3, 4, 5, 6, 7]);
          const b = pick([-9, -7, -5, -3, 3, 5, 7, 8]);
          const c = a * x + b;
          const rhs1 = c - b;
          const eq = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${fmtS(c)}`;
          return {
            enonce: `Résous l’équation : <strong>${eq}</strong>`,
            steps: [
              { q: `Étape 1 : pour isoler ${a}x, ${b > 0 ? 'soustrais ' + b : 'ajoute ' + Math.abs(b)} des deux côtés. Que vaut <strong>${a}x</strong> ?`, aide: `Calcule ${fmtS(c)} ${b > 0 ? '− ' + b : '+ ' + Math.abs(b)}.`, kind: 'num', ans: String(rhs1), exp: `${a}x = <strong>${fmtS(rhs1)}</strong>.` },
              { q: `Étape 2 : divise par ${a} pour trouver <strong>x</strong> :`, aide: `x = ${fmtS(rhs1)} ÷ ${a}.`, kind: 'num', ans: String(x), exp: `x = ${fmtS(rhs1)} ÷ ${a} = <strong>${fmtS(x)}</strong>.` }
            ],
            finalQ: `Solution x de ${eq} :`,
            finalKind: 'num', finalAns: String(x),
            finalExp: `${a}x = ${fmtS(rhs1)} → x = ${fmtS(rhs1)} ÷ ${a} = <strong>${fmtS(x)}</strong>.`
          };
        }
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Résoudre ax + b = cx + d',
        desc: 'Regrouper les termes en x d’un côté et les nombres de l’autre.',
        retenir: '1) Regrouper les x à gauche • 2) Regrouper les nombres à droite • 3) Diviser.',
        gen: () => {
          const c = pick([2, 3, 4]), diff = pick([2, 3, 4, 5]);
          const a = c + diff;
          const x = pick([-4, -3, -2, 2, 3, 4, 5, 6]);
          const b = pick([-7, -5, -3, 3, 5, 8]);
          const d = a * x + b - c * x;
          const rhs = d - b;
          const eq = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${c}x ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}`;
          return {
            enonce: `Résous l’équation : <strong>${eq}</strong>`,
            steps: [
              { q: `Retire ${c}x des deux côtés : combien reste-t-il de <strong>x</strong> à gauche (${a}x − ${c}x) ?`, aide: `Calcule ${a} − ${c}.`, kind: 'num', ans: String(diff), exp: `Il reste <strong>${diff}x</strong>.` },
              { q: `Passe la constante (${fmtS(b)}) à droite : que vaut <strong>${diff}x</strong> ?`, aide: `Calcule ${fmtS(d)} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)}.`, kind: 'num', ans: String(rhs), exp: `${diff}x = <strong>${fmtS(rhs)}</strong>.` },
              { q: `Divise par ${diff} pour trouver <strong>x</strong> :`, aide: `x = ${fmtS(rhs)} ÷ ${diff}.`, kind: 'num', ans: String(x), exp: `x = ${fmtS(rhs)} ÷ ${diff} = <strong>${fmtS(x)}</strong>.` }
            ],
            finalQ: `Solution x de ${eq} :`,
            finalKind: 'num', finalAns: String(x),
            finalExp: `${diff}x = ${fmtS(rhs)} → <strong>x = ${fmtS(x)}</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Substitution (3 pts)', pts: 3, kind: 'num', q: 'Soit A = −4(2x − 3). Calcule la valeur exacte de A pour x = −5.', ans: '52', unit: '', corr: 'A = −4 × (2×(−5) − 3) = −4 × (−13) = 52.' },
          { title: 'Ex. 2 • Réduire (3 pts)', pts: 3, kind: 'choice', choices: ['5x + 4', '9x', '5x + 6', '6x + 4'], q: 'Quelle est la forme réduite de 3x + 5 + 2x − 1 ?', ans: '5x + 4', corr: '(3x + 2x) + (5 − 1) = 5x + 4.' },
          { title: 'Ex. 3 • Développer (3 pts)', pts: 3, kind: 'choice', choices: ['−8x + 12', '−8x − 12', '−8x − 3', '4x'], q: 'Développe et réduis A = −4(2x − 3) :', ans: '−8x + 12', corr: '(−4)×2x + (−4)×(−3) = −8x + 12.' },
          { title: 'Ex. 4 • Tester une égalité (3 pts)', pts: 3, kind: 'yn', q: 'x = 4 est-il solution de 3x + 2 = 2x + 6 ? Justifie sur ta feuille.', ans: 'oui', corr: 'Oui : 3×4 + 2 = 14 et 2×4 + 6 = 14.' },
          { title: 'Ex. 5 • Résoudre une équation (4 pts)', pts: 4, kind: 'num', q: 'Résous sur ta feuille : 5x + 3 = 2x + 15. Donne la valeur de x.', ans: '4', unit: '', corr: '3x = 12 → x = 4.' },
          { title: 'Ex. 6 • Mise en équation (4 pts)', pts: 4, kind: 'num', q: 'Je choisis un nombre, je le multiplie par 3 et j’ajoute −5 : j’obtiens 10. Quel nombre ai-je choisi ?', ans: '5', unit: '', corr: '3x − 5 = 10 → 3x = 15 → x = 5.' }
        ],
        defi: { q: 'Trois nombres entiers consécutifs ont pour somme 75. Quel est le PLUS PETIT des trois ?', ans: '24', unit: '', corr: 'x + (x+1) + (x+2) = 75 → 3x = 72 → x = 24 (24 + 25 + 26 = 75).' }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Substitution (3 pts)', pts: 3, kind: 'num', q: 'Soit B = −3(2x − 5). Calcule la valeur de B pour x = −4.', ans: '39', unit: '', corr: 'B = −3 × (−8 − 5) = −3 × (−13) = 39.' },
          { title: 'Ex. 2 • Réduire (3 pts)', pts: 3, kind: 'choice', choices: ['3x + 7', '10x', '11x + 7', '3x − 11'], q: 'Quelle est la forme réduite de 7x − 2 − 4x + 9 ?', ans: '3x + 7', corr: '(7x − 4x) + (−2 + 9) = 3x + 7.' },
          { title: 'Ex. 3 • Développer (3 pts)', pts: 3, kind: 'choice', choices: ['−6x + 15', '−6x − 15', '−6x − 5', '9x'], q: 'Développe B = −3(2x − 5) :', ans: '−6x + 15', corr: '(−3)×2x + (−3)×(−5) = −6x + 15.' },
          { title: 'Ex. 4 • Tester une égalité (3 pts)', pts: 3, kind: 'yn', q: 'x = 3 est-il solution de 5x − 2 = 3x + 6 ?', ans: 'non', corr: 'Non : 5×3 − 2 = 13 ≠ 3×3 + 6 = 15.' },
          { title: 'Ex. 5 • Résoudre une équation (4 pts)', pts: 4, kind: 'num', q: 'Résous : 7x − 5 = 3x − 17. Donne la valeur de x.', ans: '-3', unit: '', corr: '4x = −12 → x = −3.' },
          { title: 'Ex. 6 • Problème géométrique (4 pts)', pts: 4, kind: 'num', q: 'Un carré a pour côté (x + 2) cm et son périmètre vaut 28 cm. Quelle est la valeur de x ?', ans: '5', unit: '', corr: '4(x + 2) = 28 → x + 2 = 7 → x = 5.' }
        ],
        defi: { q: 'Résous l’équation avec distributivité : 2(3x − 4) = 4x + 6. Donne x.', ans: '7', unit: '', corr: '6x − 8 = 4x + 6 → 2x = 14 → x = 7.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 6 : LES PUISSANCES (4 parties + Cours Seyès + D.S. A & B)
   * ======================================================================== */
  DATA['puissances'] = {
    retenir: 'aⁿ = a × a × ... × a (n facteurs). Pour les puissances de 10 : 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ, 10ᵃ ÷ 10ᵇ = 10ᵃ⁻ᵇ, (10ᵃ)ᵇ = 10ᵃˣᵇ. Notation scientifique : a × 10ⁿ avec 1 ≤ a < 10.',
    piege: '(−3)² = +9 MAIS −3² = −9 ! Et 10⁻³ = 0,001 est un petit nombre POSITIF (jamais négatif !). Tout nombre non nul à la puissance 0 vaut 1 (7⁰ = 1).',
    coursSections: [
      {
        title: '1. Définition, Signes & Exposants négatifs',
        boxTitle: 'Définitions',
        boxHtml: `• Pour n entier positif : <strong>aⁿ = a × a × … × a</strong> (n facteurs).<br>• Conventions : <strong>a¹ = a</strong> et <strong>a⁰ = 1</strong> (pour a ≠ 0).<br>• Exposant négatif : <strong>a⁻ⁿ = ${fr('1', 'aⁿ')}</strong> (l’inverse de aⁿ).`,
        seyesTitle: 'Exemples & Pièges classiques',
        seyesLines: [
          '2⁴ = 2 × 2 × 2 × 2 = 16   (et NON 2 × 4 = 8 !).',
          '(−3)² = (−3) × (−3) = +9   MAIS   −3² = −(3 × 3) = −9.',
          '10⁻³ = 1 ÷ 1 000 = 0,001   (3 zéros au total, nombre POSITIF).'
        ],
        trap: 'Une puissance négative (10⁻²) ne donne PAS un nombre négatif : elle donne un nombre très petit compris entre 0 et 1 !'
      },
      {
        title: '2. Règles de calcul sur les puissances de 10',
        boxTitle: 'Les 3 formules indispensables',
        boxHtml: `• <strong>Produit :</strong> 10ᵃ × 10ᵇ = <strong>10<sup>a + b</sup></strong> (on additionne les exposants).<br>• <strong>Quotient :</strong> ${fr('10<sup>a</sup>', '10<sup>b</sup>')} = <strong>10<sup>a − b</sup></strong> (on soustrait les exposants).<br>• <strong>Puissance de puissance :</strong> (10ᵃ)ᵇ = <strong>10<sup>a × b</sup></strong> (on multiplie les exposants).`,
        seyesTitle: 'Exemples',
        seyesLines: [
          '10⁵ × 10⁻² = 10⁵⁺⁽⁻²⁾ = 10³.',
          '10⁴ ÷ 10⁻³ = 10⁴⁻⁽⁻³⁾ = 10⁴⁺³ = 10⁷   (attention au double moins !).',
          '(10⁻²)³ = 10⁻²ˣ³ = 10⁻⁶.'
        ],
        trap: 'Dans un quotient 10ᵃ ÷ 10⁻ᵇ, soustraire (−b) revient à AJOUTER +b !'
      },
      {
        title: '3. Notation scientifique & Préfixes SI',
        boxTitle: 'Définition',
        boxHtml: 'Écrire un nombre positif en <strong>notation scientifique</strong>, c’est l’écrire sous la forme <strong>a × 10ⁿ</strong> où <strong>1 ≤ a &lt; 10</strong> (un seul chiffre non nul avant la virgule) et n est un entier relatif.',
        tableHtml: `<table><tr><th>Préfixe</th><th>T (téra)</th><th>G (giga)</th><th>M (méga)</th><th>k (kilo)</th><th>m (milli)</th><th>µ (micro)</th><th>n (nano)</th></tr><tr><td><strong>Puissance</strong></td><td>10¹²</td><td>10⁹</td><td>10⁶</td><td>10³</td><td>10⁻³</td><td>10⁻⁶</td><td>10⁻⁹</td></tr></table>`,
        seyesTitle: 'Exemples',
        seyesLines: [
          '45 000 = 4,5 × 10⁴   •   0,00085 = 8,5 × 10⁻⁴.',
          '28 × 10³ n’est PAS scientifique (28 ≥ 10) → 2,8 × 10¹ × 10³ = 2,8 × 10⁴.'
        ],
        trap: 'Vérifie toujours à la fin que le nombre a devant 10ⁿ est bien entre 1 et 9,999… !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Signes & Pièges (−a)² vs −a²',
        desc: 'Calculer une puissance sans tomber dans les pièges de parenthèses.',
        retenir: 'Avec parenthèses (−a)² > 0 ; sans parenthèses −a² < 0 ; a⁰ = 1.',
        gen: () => {
          const item = pick([
            { expr: '(−3)²', par: true, base: -3, n: 2, ans: 9, trap: -9, msg: '⚠️ Parenthèses présentes : (−3) × (−3) = +9 !' },
            { expr: '−3²',   par: false, base: 3, n: 2, ans: -9, trap: 9, msg: '⚠️ Sans parenthèses, le − reste devant : −(3 × 3) = −9 !' },
            { expr: '(−4)²', par: true, base: -4, n: 2, ans: 16, trap: -16, msg: '⚠️ (−4) × (−4) = +16 !' },
            { expr: '−5²',   par: false, base: 5, n: 2, ans: -25, trap: 25, msg: '⚠️ −(5 × 5) = −25 !' },
            { expr: '(−2)³', par: true, base: -2, n: 3, ans: -8, trap: -6, msg: '⚠️ (−2)³ = (−2)×(−2)×(−2) = −8 (et non −2×3) !' },
            { expr: '10⁻²',  par: false, base: 10, n: -2, ans: 0.01, trap: -20, msg: '⚠️ 10⁻² = 1/100 = 0,01 (positif !).' },
            { expr: '8⁰',    par: false, base: 8, n: 0, ans: 1, trap: 0, msg: '⚠️ Tout nombre non nul à la puissance 0 vaut 1 !' }
          ]);
          return {
            enonce: `Calcule la valeur exacte de <strong>${item.expr}</strong> :`,
            steps: [
              { q: `Le résultat de <strong>${item.expr}</strong> est-il positif ou négatif ?`, aide: item.expr.includes('(') ? 'Avec parenthèses, regarde si l’exposant est pair (+) ou impair (−).' : (item.expr.startsWith('−') ? 'Sans parenthèses, le signe − devant reste négatif !' : 'Base positive → toujours positif (même si exposant ≤ 0).'), kind: 'choice', choices: ['Positif (+)', 'Négatif (−)'], ans: item.ans > 0 ? 'Positif (+)' : 'Négatif (−)', exp: item.ans > 0 ? 'Résultat positif.' : 'Résultat négatif.' },
              { q: `Donne la valeur exacte (décimale) de <strong>${item.expr}</strong> :`, aide: 'Calcule le produit de facteurs (ou 1/10ⁿ si exposant négatif).', kind: 'num', ans: String(item.ans), exp: `${item.expr} = <strong>${fmtS(item.ans)}</strong>.` }
            ],
            finalQ: `Valeur exacte de ${item.expr} :`,
            finalKind: 'num', finalAns: String(item.ans),
            finalTraps: [{ match: String(item.trap), msg: item.msg }],
            finalExp: `${item.expr} = <strong>${fmtS(item.ans)}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Règles sur 10ⁿ',
        desc: 'Simplifier produits, quotients et puissances de 10.',
        retenir: '× → additionner exposants • ÷ → soustraire exposants • ()ᵇ → multiplier.',
        gen: () => {
          const kind = pick(['mul', 'div', 'pow']);
          if (kind === 'mul') {
            const a = pick([-5, -3, -2, 3, 4, 6]), b = pick([-4, -2, 2, 3, 5]);
            const ans = a + b;
            return {
              enonce: `Écris sous la forme <strong>10ⁿ</strong> : &nbsp; <strong>10<sup>${fmtS(a)}</sup> × 10<sup>${fmtS(b)}</sup> = 10<sup>?</sup></strong> (donne l’exposant <em>n</em>)`,
              steps: [
                { q: 'Quelle opération fait-on sur les exposants pour un PRODUIT ?', aide: '10ᵃ × 10ᵇ = 10^(a ? b).', kind: 'choice', choices: ['Additionner (a + b)', 'Soustraire (a − b)', 'Multiplier (a × b)'], ans: 'Additionner (a + b)', exp: 'Pour un produit, on ADDITIONNE les exposants.' },
                { q: `Calcule l’exposant n = ${fmtS(a)} + (${fmtS(b)}) :`, aide: `Attention aux signes de ${fmtS(a)} et ${fmtS(b)}.`, kind: 'num', ans: String(ans), exp: `n = <strong>${fmtS(ans)}</strong> (soit 10<sup>${fmtS(ans)}</sup>).` }
              ],
              finalQ: 'Donne l’exposant n :',
              finalKind: 'num', finalAns: String(ans),
              finalTraps: [{ match: String(a * b), msg: '⚠️ Pour un produit 10ᵃ × 10ᵇ, on ADDITIONNE les exposants, on ne les multiplie pas !' }],
              finalExp: `10<sup>${fmtS(a)} + (${fmtS(b)})</sup> = <strong>10<sup>${fmtS(ans)}</sup></strong> (n = ${fmtS(ans)}).`
            };
          }
          if (kind === 'div') {
            const a = pick([-3, 2, 4, 5, 7]), b = pick([-5, -3, -2, 2, 4]);
            const ans = a - b;
            return {
              enonce: `Écris sous la forme <strong>10ⁿ</strong> : &nbsp; ${fr(`10<sup>${fmtS(a)}</sup>`, `10<sup>${fmtS(b)}</sup>`)} = <strong>10<sup>?</sup></strong> (donne l’exposant <em>n</em>)`,
              steps: [
                { q: 'Quelle opération fait-on sur les exposants pour un QUOTIENT ?', aide: '10ᵃ ÷ 10ᵇ = 10^(a ? b).', kind: 'choice', choices: ['Soustraire (a − b)', 'Additionner (a + b)', 'Diviser (a ÷ b)'], ans: 'Soustraire (a − b)', exp: 'Pour un quotient, on SOUSTRAIT les exposants.' },
                { q: `Calcule n = ${fmtS(a)} − (${fmtS(b)}) :`, aide: b < 0 ? `Soustraire (${fmtS(b)}) revient à ajouter +${Math.abs(b)} !` : `Calcule ${fmtS(a)} − ${b}.`, kind: 'num', ans: String(ans), exp: `n = <strong>${fmtS(ans)}</strong>.` }
              ],
              finalQ: 'Donne l’exposant n :',
              finalKind: 'num', finalAns: String(ans),
              finalTraps: [{ match: String(a + b), msg: b < 0 ? `⚠️ Piège du double moins ! ${a} − (${b}) = ${a} + ${Math.abs(b)} = ${ans}.` : '⚠️ Pour un quotient, on SOUSTRAIT les exposants !' }],
              finalExp: `10<sup>${fmtS(a)} − (${fmtS(b)})</sup> = <strong>10<sup>${fmtS(ans)}</sup></strong> (n = ${fmtS(ans)}).`
            };
          }
          const a = pick([-4, -3, -2, 2, 3, 5]), b = pick([-2, 2, 3, 4]);
          const ans = a * b;
          return {
            enonce: `Écris sous la forme <strong>10ⁿ</strong> : &nbsp; <strong>(10<sup>${fmtS(a)}</sup>)<sup>${fmtS(b)}</sup> = 10<sup>?</sup></strong> (donne l’exposant <em>n</em>)`,
            steps: [
              { q: 'Quelle opération fait-on sur les exposants pour une PUISSANCE DE PUISSANCE ?', aide: '(10ᵃ)ᵇ = 10^(a ? b).', kind: 'choice', choices: ['Multiplier (a × b)', 'Additionner (a + b)', 'Soustraire (a − b)'], ans: 'Multiplier (a × b)', exp: 'On MULTIPLIE les exposants.' },
              { q: `Calcule n = ${fmtS(a)} × (${fmtS(b)}) :`, aide: 'Applique la règle des signes.', kind: 'num', ans: String(ans), exp: `n = <strong>${fmtS(ans)}</strong>.` }
            ],
            finalQ: 'Donne l’exposant n :',
            finalKind: 'num', finalAns: String(ans),
            finalTraps: [{ match: String(a + b), msg: '⚠️ Pour (10ᵃ)ᵇ, on MULTIPLIE les exposants !' }],
            finalExp: `10<sup>${fmtS(a)} × (${fmtS(b)})</sup> = <strong>10<sup>${fmtS(ans)}</sup></strong> (n = ${fmtS(ans)}).`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Notation scientifique',
        desc: 'Convertir un grand ou petit nombre en a × 10ⁿ (1 ≤ a < 10).',
        retenir: 'Placer la virgule après le 1er chiffre non nul, puis compter le déplacement.',
        gen: () => {
          const it = pick([
            { raw: '45 000', a: '4.5', n: 4 }, { raw: '320 000', a: '3.2', n: 5 }, { raw: '7 500 000', a: '7.5', n: 6 },
            { raw: '150 000 000', a: '1.5', n: 8 }, { raw: '0,0042', a: '4.2', n: -3 }, { raw: '0,00085', a: '8.5', n: -4 },
            { raw: '0,000031', a: '3.1', n: -5 }, { raw: '28 × 10³', a: '2.8', n: 4 }
          ]);
          const good = `${it.a.replace('.', ',')} × 10^${it.n}`;
          const choices = [
            good,
            `${it.a.replace('.', ',')} × 10^${-it.n}`,
            `${it.a.replace('.', ',')} × 10^${it.n + (it.n > 0 ? 1 : -1)}`,
            `${Math.round(parseFloat(it.a) * 10)} × 10^${it.n - 1}`
          ].sort(() => Math.random() - 0.5);
          return {
            enonce: `Écris <strong>${it.raw}</strong> en <strong>notation scientifique</strong> (a × 10ⁿ avec 1 ≤ a &lt; 10) :`,
            steps: [
              { q: 'Quelle est la valeur du nombre <strong>a</strong> (compris entre 1 et 10 exclu) ?', aide: 'Place la virgule juste après le 1er chiffre non nul.', kind: 'num', ans: it.a, exp: `a = <strong>${it.a.replace('.', ',')}</strong> (bien entre 1 et 10).` },
              { q: 'Quel est l’exposant <strong>n</strong> de 10 ?', aide: it.n > 0 ? 'Grand nombre (> 10) → exposant POSITIF.' : 'Petit nombre (< 1) → exposant NÉGATIF.', kind: 'num', ans: String(it.n), exp: `n = <strong>${fmtS(it.n)}</strong> → <strong>${it.a.replace('.', ',')} × 10<sup>${fmtS(it.n)}</sup></strong>.` }
            ],
            finalQ: `Choisis la notation scientifique exacte de ${it.raw} :`,
            finalKind: 'choice', finalChoices: choices, finalAns: good,
            finalExp: `${it.raw} = <strong>${it.a.replace('.', ',')} × 10<sup>${fmtS(it.n)}</sup></strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Préfixes SI & Ordres de grandeur',
        desc: 'Maîtriser kilo, méga, giga, téra, milli, micro et nano.',
        retenir: 'Multiples : k=10³, M=10⁶, G=10⁹, T=10¹² • Sous-multiples : m=10⁻³, µ=10⁻⁶, n=10⁻⁹.',
        gen: () => {
          const p = pick([
            { sym: 'k (kilo)', exp: 3, ex: '1 km = 10³ m' }, { sym: 'M (méga)', exp: 6, ex: '1 Mo = 10⁶ octets' },
            { sym: 'G (giga)', exp: 9, ex: '1 Go = 10⁹ octets' }, { sym: 'T (téra)', exp: 12, ex: '1 To = 10¹² octets' },
            { sym: 'm (milli)', exp: -3, ex: '1 mm = 10⁻³ m' }, { sym: 'µ (micro)', exp: -6, ex: '1 µm = 10⁻⁶ m' },
            { sym: 'n (nano)', exp: -9, ex: '1 nm = 10⁻⁹ m' }
          ]);
          return {
            enonce: `À quelle puissance de 10 correspond le préfixe <strong>${p.sym}</strong> ?`,
            steps: [
              { q: 'Ce préfixe désigne-t-il un très grand nombre (exposant +) ou très petit (exposant −) ?', aide: 'k, M, G, T → grands ; m, µ, n → petits.', kind: 'choice', choices: ['Exposant positif (+)', 'Exposant négatif (−)'], ans: p.exp > 0 ? 'Exposant positif (+)' : 'Exposant négatif (−)', exp: p.exp > 0 ? 'Multiple → exposant positif.' : 'Sous-multiple → exposant négatif.' },
              { q: `Donne l’exposant exact <strong>n</strong> tel que ${p.sym} = 10ⁿ :`, aide: 'Les préfixes vont de 3 en 3 (±3, ±6, ±9, +12).', kind: 'num', ans: String(p.exp), exp: `${p.sym} = <strong>10<sup>${fmtS(p.exp)}</sup></strong> (${p.ex}).` }
            ],
            finalQ: `Donne l’exposant n pour ${p.sym} = 10ⁿ :`,
            finalKind: 'num', finalAns: String(p.exp),
            finalExp: `${p.sym} correspond à <strong>10<sup>${fmtS(p.exp)}</sup></strong> (${p.ex}).`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice interdite',
        exos: [
          { title: 'Ex. 1 • Piège parenthèses (3 pts)', pts: 3, kind: 'num', q: 'Calcule : (−4)² + (−5²)', ans: '-9', unit: '', corr: '(−4)² = +16 et −5² = −25 → 16 − 25 = −9.' },
          { title: 'Ex. 2 • Puissance négative (3 pts)', pts: 3, kind: 'num', q: 'Donne l’écriture décimale de 10⁻³.', ans: '0.001', unit: '', corr: '10⁻³ = 1 ÷ 1 000 = 0,001.' },
          { title: 'Ex. 3 • Produit de puissances de 10 (3 pts)', pts: 3, kind: 'num', q: '10⁷ × 10⁻⁴ = 10ⁿ. Donne l’exposant n.', ans: '3', unit: '', corr: '7 + (−4) = 3 → 10³.' },
          { title: 'Ex. 4 • Quotient avec double moins (4 pts)', pts: 4, kind: 'num', q: `${fr('10⁵', '10⁻²')} = 10ⁿ. Donne l’exposant n.`, ans: '7', unit: '', corr: '5 − (−2) = 5 + 2 = 7 → 10⁷.' },
          { title: 'Ex. 5 • Notation scientifique (4 pts)', pts: 4, kind: 'choice', choices: ['6,4 × 10⁶', '64 × 10⁵', '6,4 × 10⁻⁶', '0,64 × 10⁷'], q: 'Quelle est la notation scientifique du rayon terrestre 6 400 000 m ?', ans: '6,4 × 10⁶', corr: '1 ≤ 6,4 < 10 et décalage de 6 rangs → 6,4 × 10⁶ m.' },
          { title: 'Ex. 6 • Préfixe informatique (3 pts)', pts: 3, kind: 'num', q: 'Un disque dur contient 2 To (= 2 × 10ⁿ octets). Quel est l’exposant n pour Téra ?', ans: '12', unit: '', corr: 'Téra = 10¹² → n = 12.' }
        ],
        defi: { q: 'Écris (3 × 10⁴) × (5 × 10²) en notation scientifique a × 10ⁿ. Donne la valeur de l’exposant n.', ans: '7', unit: '', corr: '15 × 10⁶ = 1,5 × 10¹ × 10⁶ = 1,5 × 10⁷ → n = 7.' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice interdite',
        exos: [
          { title: 'Ex. 1 • Piège parenthèses (3 pts)', pts: 3, kind: 'num', q: 'Calcule : −3² + (−2)³', ans: '-17', unit: '', corr: '−9 + (−8) = −17.' },
          { title: 'Ex. 2 • Exposant zéro (3 pts)', pts: 3, kind: 'num', q: 'Calcule : 2⁴ + 9⁰', ans: '17', unit: '', corr: '16 + 1 = 17.' },
          { title: 'Ex. 3 • Puissance de puissance (3 pts)', pts: 3, kind: 'num', q: '(10⁻³)² × 10⁸ = 10ⁿ. Donne l’exposant n.', ans: '2', unit: '', corr: '10⁻⁶ × 10⁸ = 10² → n = 2.' },
          { title: 'Ex. 4 • Quotient (4 pts)', pts: 4, kind: 'num', q: `${fr('10⁻²', '10⁻⁵')} = 10ⁿ. Donne l’exposant n.`, ans: '3', unit: '', corr: '−2 − (−5) = −2 + 5 = 3 → 10³.' },
          { title: 'Ex. 5 • Petit nombre scientifique (4 pts)', pts: 4, kind: 'choice', choices: ['8,5 × 10⁻⁴', '8,5 × 10⁴', '85 × 10⁻⁵', '0,85 × 10⁻³'], q: 'Quelle est la notation scientifique de 0,00085 ?', ans: '8,5 × 10⁻⁴', corr: 'Décalage de 4 rangs vers la droite → 8,5 × 10⁻⁴.' },
          { title: 'Ex. 6 • Préfixe microscopique (3 pts)', pts: 3, kind: 'num', q: 'Une bactérie mesure 3 µm (= 3 × 10ⁿ m). Quel est l’exposant n pour micro ?', ans: '-6', unit: '', corr: 'Micro = 10⁻⁶ → n = −6.' }
        ],
        defi: { q: 'Combien de fichiers de 5 Mo (5 × 10⁶ o) peut-on stocker sur une clé de 2 Go (2 × 10⁹ o) ?', ans: '400', unit: 'fichiers', corr: '(2 × 10⁹) ÷ (5 × 10⁶) = 0,4 × 10³ = 400 fichiers.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 7 : LE THÉORÈME DE THALÈS (4 parties + Cours Seyès + D.S. A & B)
   * ======================================================================== */
  DATA['thales'] = {
    retenir: 'Si A, M, B et A, N, C sont alignés et (MN) // (BC), alors AM/AB = AN/AC = MN/BC. Pour prouver un parallélisme (réciproque), on compare séparément AM/AB et AN/AC et on vérifie le même ordre des points.',
    piege: 'On part TOUJOURS du sommet commun A : AM/AB (petit côté ÷ GRAND côté entier), JAMAIS AM/MB !',
    coursSections: [
      {
        title: '1. Conditions & Égalité des 3 rapports de Thalès',
        boxTitle: 'Théorème de Thalès (Emboîtée & Papillon)',
        boxHtml: `Si les points <strong>A, M, B</strong> d’une part et <strong>A, N, C</strong> d’autre part sont alignés, et si les droites <strong>(MN) et (BC) sont parallèles</strong>, alors :<br><strong style="font-size:1.05em;">${fr('AM', 'AB')} = ${fr('AN', 'AC')} = ${fr('MN', 'BC')}</strong>`,
        seyesTitle: 'Astuce anti-erreur',
        seyesLines: [
          'Au numérateur : les 3 côtés du petit triangle AMN (AM, AN, MN).',
          'Au dénominateur : les 3 côtés correspondants du grand triangle ABC (AB, AC, BC).',
          'Les deux premiers rapports commencent toujours par le sommet commun A !'
        ],
        trap: 'Si l’énoncé donne AM = 4 cm et MB = 6 cm (en configuration emboîtée), calcule d’abord AB = AM + MB = 10 cm avant d’écrire AM/AB !'
      },
      {
        title: '2. Calculer une longueur avec Thalès',
        boxTitle: 'Méthode en 4 étapes',
        boxHtml: '1) Citer l’alignement des points et le parallélisme (MN) // (BC).<br>2) Écrire l’égalité des 3 rapports de Thalès.<br>3) Remplacer par les valeurs connues et garder 2 rapports (3 nombres connus + 1 inconnue).<br>4) Calculer par <strong>produit en croix</strong> et conclure avec l’unité.',
        seyesTitle: 'Exemple rédigé',
        seyesLines: [
          '(MN) // (BC) avec AM = 4 cm, AB = 10 cm et MN = 3 cm. Calculer BC.',
          `D’après le théorème de Thalès : ${fr('AM', 'AB')} = ${fr('MN', 'BC')} → ${fr(4, 10)} = ${fr(3, 'BC')}.`,
          'Produit en croix : BC = (10 × 3) ÷ 4 = 30 ÷ 4 = 7,5 cm.'
        ],
        trap: 'En configuration papillon, vérifie bien quels points sont sur la MÊME droite sécante en A !'
      },
      {
        title: '3. Réciproque et Contraposée (Prouver que deux droites sont parallèles)',
        boxTitle: 'Rédaction obligatoire « D’une part / D’autre part »',
        boxHtml: `1) Calculer <strong>séparément</strong> ${fr('AM', 'AB')} et ${fr('AN', 'AC')} (ou leurs produits en croix AM × AC et AB × AN).<br>2) Si les quotients sont <strong>égaux ET les points alignés dans le même ordre</strong> : d’après la <strong>réciproque de Thalès</strong>, <strong>(MN) // (BC)</strong>.<br>3) Si les quotients sont <strong>différents</strong> : d’après la <strong>contraposée</strong>, les droites ne sont <strong>pas parallèles</strong>.`,
        seyesTitle: 'Exemple',
        seyesLines: [
          'AM = 4, AB = 6, AN = 6, AC = 9 (A, M, B et A, N, C alignés dans le même ordre).',
          'Produits en croix : 4 × 9 = 36 et 6 × 6 = 36 → Quotients égaux !',
          'D’après la réciproque du théorème de Thalès, (MN) // (BC) ✓.'
        ],
        trap: 'Ne jamais comparer des valeurs arrondies à la calculatrice (ex : 0,66 ≈ 0,67) : utilise les fractions exactes ou les produits en croix !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Écrire les 3 rapports',
        desc: 'Reconnaître le sommet commun et éviter le piège AM/MB.',
        retenir: 'Petit triangle ÷ Grand triangle en partant du sommet commun A.',
        gen: () => {
          const isPap = Math.random() < 0.45;
          const good = `${fr('AM', 'AB')} = ${fr('AN', 'AC')} = ${fr('MN', 'BC')}`;
          const w1 = `${fr('AM', 'MB')} = ${fr('AN', 'NC')} = ${fr('MN', 'BC')}`;
          const w2 = `${fr('AM', 'AC')} = ${fr('AN', 'AB')} = ${fr('MN', 'BC')}`;
          const choices = [good, w1, w2].sort(() => Math.random() - 0.5);
          return {
            enonce: `Les droites <strong>(MN)</strong> et <strong>(BC)</strong> sont parallèles (configuration ${isPap ? 'papillon' : 'emboîtée'}).`,
            svg: svgThalesConfig(isPap ? 'papillon' : 'emboite', 'A', '(MN)', '(BC)', '', ''),
            steps: [
              { q: 'Quel est le <strong>sommet commun</strong> aux deux triangles AMN et ABC ?', aide: 'C’est le point d’intersection des deux droites (AB) et (AC).', kind: 'choice', choices: ['A', 'M', 'B'], ans: 'A', exp: 'Le sommet commun est <strong>A</strong>.' },
              { q: 'Choisis l’égalité correcte des 3 rapports de Thalès :', aide: 'Toujours AM/AB (jamais AM/MB !) et AN/AC.', kind: 'choice', choices, ans: good, exp: `<strong>${good}</strong>.` }
            ],
            finalQ: 'Égalité des 3 rapports de Thalès :',
            finalKind: 'choice', finalChoices: choices, finalAns: good,
            finalExp: `Sommet commun A → <strong>${good}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Longueur (Emboîtée)',
        desc: 'Calculer BC ou MN (avec piège AM + MB = AB).',
        retenir: 'Si on donne AM et MB, commence par calculer AB = AM + MB !',
        gen: () => {
          const sc = pick([
            { am: 4, mb: 6, mn: 3, bc: 7.5 }, { am: 3, mb: 6, mn: 4, bc: 12 },
            { am: 5, mb: 3, mn: 4, bc: 6.4 }, { am: 6, mb: 4, mn: 4.5, bc: 7.5 }, { am: 4, mb: 8, mn: 5, bc: 15 }
          ]);
          const ab = sc.am + sc.mb;
          return {
            enonce: `Configuration emboîtée avec <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${sc.am} cm</strong>, <strong>MB = ${sc.mb} cm</strong> et <strong>MN = ${fmtFr(sc.mn)} cm</strong>. Calcule <strong>BC</strong>.`,
            svg: svgThalesConfig('emboite', 'A', `MN = ${fmtFr(sc.mn)}`, 'BC = ?', `AM = ${sc.am}`, `MB = ${sc.mb}`),
            steps: [
              { q: `Attention au piège ! Calcule d’abord la longueur totale <strong>AB = AM + MB</strong> (en cm) :`, aide: `M appartient au segment [AB], donc AB = ${sc.am} + ${sc.mb}.`, kind: 'num', ans: String(ab), unit: 'cm', exp: `AB = ${sc.am} + ${sc.mb} = <strong>${ab} cm</strong>.` },
              { q: `Par Thalès, ${sc.am} / ${ab} = ${fmtFr(sc.mn)} / BC. Calcule <strong>BC</strong> par produit en croix (en cm) :`, aide: `BC = (${ab} × ${fmtFr(sc.mn)}) ÷ ${sc.am}.`, kind: 'num', ans: String(sc.bc), tol: 0.05, unit: 'cm', exp: `BC = (${ab} × ${fmtFr(sc.mn)}) ÷ ${sc.am} = <strong>${fmtFr(sc.bc)} cm</strong>.` }
            ],
            finalQ: 'Calcule BC (en cm) :',
            finalKind: 'num', finalAns: String(sc.bc), finalTol: 0.05, finalUnit: 'cm',
            finalTraps: [{ match: String(Math.round((sc.mb * sc.mn / sc.am) * 100) / 100), msg: `⚠️ Tu as utilisé MB = ${sc.mb} au lieu de AB = AM + MB = ${ab} cm !` }],
            finalExp: `AB = ${sc.am} + ${sc.mb} = ${ab} cm → BC = (${ab} × ${fmtFr(sc.mn)}) ÷ ${sc.am} = <strong>${fmtFr(sc.bc)} cm</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Longueur (Papillon)',
        desc: 'Appliquer Thalès dans une configuration papillon de centre A.',
        retenir: 'Suivre chaque droite passant par A : AM/AB = AN/AC = MN/BC.',
        gen: () => {
          const sc = pick([
            { am: 4, ab: 6, an: 5, ac: 7.5 }, { am: 3, ab: 7.5, an: 4, ac: 10 },
            { am: 5, ab: 10, an: 3.5, ac: 7 }, { am: 6, ab: 9, an: 4, ac: 6 }
          ]);
          const prod = Math.round(sc.ab * sc.an * 100) / 100;
          return {
            enonce: `Configuration papillon de centre <strong>A</strong> avec <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${sc.am} cm</strong>, <strong>AB = ${fmtFr(sc.ab)} cm</strong> et <strong>AN = ${fmtFr(sc.an)} cm</strong>. Calcule <strong>AC</strong>.`,
            svg: svgThalesConfig('papillon', 'A', '', '', `AM=${sc.am}`, `AB=${fmtFr(sc.ab)}`),
            steps: [
              { q: `Dans ${sc.am}/${fmtFr(sc.ab)} = ${fmtFr(sc.an)}/AC, calcule le produit de la diagonale complète (${fmtFr(sc.ab)} × ${fmtFr(sc.an)}) :`, aide: `Multiplie ${fmtFr(sc.ab)} par ${fmtFr(sc.an)}.`, kind: 'num', ans: String(prod), exp: `${fmtFr(sc.ab)} × ${fmtFr(sc.an)} = <strong>${fmtFr(prod)}</strong>.` },
              { q: `Divise par AM = ${sc.am} pour trouver <strong>AC</strong> (en cm) :`, aide: `AC = ${fmtFr(prod)} ÷ ${sc.am}.`, kind: 'num', ans: String(sc.ac), tol: 0.05, unit: 'cm', exp: `AC = <strong>${fmtFr(sc.ac)} cm</strong>.` }
            ],
            finalQ: 'Calcule AC (en cm) :',
            finalKind: 'num', finalAns: String(sc.ac), finalTol: 0.05, finalUnit: 'cm',
            finalExp: `AC = (${fmtFr(sc.ab)} × ${fmtFr(sc.an)}) ÷ ${sc.am} = <strong>${fmtFr(sc.ac)} cm</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Réciproque (Parallèles ?)',
        desc: 'Tester si (MN) et (BC) sont parallèles par comparaison exacte.',
        retenir: 'Comparer AM × AC et AB × AN (produits en croix exacts, sans arrondir !).',
        gen: () => {
          const sc = pick([
            { am: 4, ab: 6, an: 6, ac: 9, ok: true }, { am: 3, ab: 5, an: 6, ac: 10, ok: true },
            { am: 5, ab: 8, an: 10, ac: 16, ok: true }, { am: 4, ab: 7, an: 5, ac: 9, ok: false },
            { am: 3, ab: 8, an: 4, ac: 10, ok: false }, { am: 5, ab: 9, an: 6, ac: 11, ok: false }
          ]);
          const p1 = sc.am * sc.ac, p2 = sc.ab * sc.an;
          return {
            enonce: `A, M, B et A, N, C sont alignés dans le même ordre avec <strong>AM = ${sc.am}</strong>, <strong>AB = ${sc.ab}</strong>, <strong>AN = ${sc.an}</strong> et <strong>AC = ${sc.ac}</strong>. Les droites <strong>(MN)</strong> et <strong>(BC)</strong> sont-elles parallèles ?`,
            svg: svgThalesConfig('emboite', 'A', '(MN) ?', '(BC)', `AM=${sc.am}`, `AB=${sc.ab}`),
            steps: [
              { q: `Pour comparer ${sc.am}/${sc.ab} et ${sc.an}/${sc.ac}, calcule le 1er produit en croix <strong>AM × AC</strong> (${sc.am} × ${sc.ac}) :`, aide: `Multiplie ${sc.am} par ${sc.ac}.`, kind: 'num', ans: String(p1), exp: `AM × AC = <strong>${p1}</strong>.` },
              { q: `Calcule le 2e produit en croix <strong>AB × AN</strong> (${sc.ab} × ${sc.an}) :`, aide: `Multiplie ${sc.ab} par ${sc.an}.`, kind: 'num', ans: String(p2), exp: `AB × AN = <strong>${p2}</strong>.` },
              { q: 'Conclus : les droites (MN) et (BC) sont-elles parallèles ?', aide: `Compare ${p1} et ${p2}.`, kind: 'choice', choices: ['Oui (Réciproque)', 'Non (Contraposée)'], ans: sc.ok ? 'Oui (Réciproque)' : 'Non (Contraposée)', exp: sc.ok ? `${p1} = ${p2} + même ordre → <strong>Oui, (MN) // (BC)</strong>.` : `${p1} ≠ ${p2} → <strong>Non, pas parallèles</strong>.` }
            ],
            finalQ: 'Les droites (MN) et (BC) sont-elles parallèles ?',
            finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: sc.ok ? 'Oui' : 'Non',
            finalExp: `${sc.am}×${sc.ac} = ${p1} et ${sc.ab}×${sc.an} = ${p2} → <strong>${sc.ok ? 'Oui (réciproque)' : 'Non (contraposée)'}</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Écrire les 3 rapports (2 pts)', pts: 2, kind: 'choice', choices: ['AM/AB = AN/AC = MN/BC', 'AM/MB = AN/NC = MN/BC', 'AM/AC = AN/AB = MN/BC'], q: 'Avec (MN) // (BC) et sommet commun A, quelle est la bonne égalité de Thalès ?', ans: 'AM/AB = AN/AC = MN/BC', corr: 'AM/AB = AN/AC = MN/BC (toujours depuis le sommet commun A).' },
          { title: 'Ex. 2 • Configuration emboîtée (4 pts)', pts: 4, kind: 'num', q: '(MN) // (BC) avec AM = 4 cm, AB = 10 cm et MN = 3 cm. Calcule BC (en cm).', ans: '7.5', unit: 'cm', corr: 'BC = (10 × 3) ÷ 4 = 7,5 cm.' },
          { title: 'Ex. 3 • Piège AM + MB (4 pts)', pts: 4, kind: 'num', q: 'M ∈ [AB], N ∈ [AC], (MN) // (BC) avec AM = 3 cm, MB = 6 cm et MN = 4 cm. Calcule BC (en cm).', ans: '12', unit: 'cm', corr: 'AB = 3 + 6 = 9 cm → BC = (9 × 4) ÷ 3 = 12 cm.' },
          { title: 'Ex. 4 • Configuration papillon (4 pts)', pts: 4, kind: 'num', q: 'Configuration papillon de centre A avec (MN) // (BC), AM = 4 cm, AB = 6 cm et AN = 5 cm. Calcule AC (en cm).', ans: '7.5', unit: 'cm', corr: 'AC = (6 × 5) ÷ 4 = 7,5 cm.' },
          { title: 'Ex. 5 • Réciproque (3 pts)', pts: 3, kind: 'yn', q: 'A, M, B et A, N, C alignés dans le même ordre : AM = 4, AB = 6, AN = 6, AC = 9. Les droites (MN) et (BC) sont-elles parallèles ?', ans: 'oui', corr: 'Oui : 4×9 = 36 et 6×6 = 36 + même ordre (réciproque).' },
          { title: 'Ex. 6 • Contraposée (3 pts)', pts: 3, kind: 'yn', q: 'Même ordre : AM = 4, AB = 7, AN = 5, AC = 9. Les droites (MN) et (BC) sont-elles parallèles ?', ans: 'non', corr: 'Non : 4×9 = 36 ≠ 7×5 = 35 (contraposée).' }
        ],
        defi: { q: 'Un bâton vertical de 1,5 m projette une ombre de 2 m. Au même instant, un cocotier projette une ombre de 12 m. Quelle est la hauteur du cocotier (en m) ?', ans: '9', unit: 'm', corr: 'Rayons parallèles → 1,5 / h = 2 / 12 → h = (1,5 × 12) ÷ 2 = 9 m.' }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Écrire les 3 rapports (2 pts)', pts: 2, kind: 'choice', choices: ['OA/OC = OB/OD = AB/CD', 'OA/AC = OB/BD = AB/CD', 'OA/OD = OB/OC = AB/CD'], q: 'Configuration papillon de centre O avec (AB) // (CD), A∈(OC), B∈(OD). Choisis la bonne égalité :', ans: 'OA/OC = OB/OD = AB/CD', corr: 'Sommet commun O → OA/OC = OB/OD = AB/CD.' },
          { title: 'Ex. 2 • Configuration emboîtée (4 pts)', pts: 4, kind: 'num', q: '(MN) // (BC) avec AM = 5 cm, AB = 8 cm et MN = 4 cm. Calcule BC (en cm).', ans: '6.4', unit: 'cm', corr: 'BC = (8 × 4) ÷ 5 = 6,4 cm.' },
          { title: 'Ex. 3 • Piège AM + MB (4 pts)', pts: 4, kind: 'num', q: 'M ∈ [AB], N ∈ [AC], (MN) // (BC) avec AM = 6 cm, MB = 4 cm et BC = 7,5 cm. Calcule MN (en cm).', ans: '4.5', unit: 'cm', corr: 'AB = 6 + 4 = 10 cm → MN = (6 × 7,5) ÷ 10 = 4,5 cm.' },
          { title: 'Ex. 4 • Configuration papillon (4 pts)', pts: 4, kind: 'num', q: 'Papillon de centre A avec (MN) // (BC), AM = 5 cm, AB = 10 cm et AN = 3,5 cm. Calcule AC (en cm).', ans: '7', unit: 'cm', corr: 'AC = (10 × 3,5) ÷ 5 = 7 cm.' },
          { title: 'Ex. 5 • Réciproque (3 pts)', pts: 3, kind: 'yn', q: 'A, M, B et A, N, C alignés dans le même ordre : AM = 3, AB = 5, AN = 6, AC = 10. (MN) et (BC) sont-elles parallèles ?', ans: 'oui', corr: 'Oui : 3×10 = 30 et 5×6 = 30 + même ordre.' },
          { title: 'Ex. 6 • Contraposée (3 pts)', pts: 3, kind: 'yn', q: 'Même ordre : AM = 5, AB = 9, AN = 6, AC = 11. (MN) et (BC) sont-elles parallèles ?', ans: 'non', corr: 'Non : 5×11 = 55 ≠ 9×6 = 54.' }
        ],
        defi: { q: 'Dans un triangle ABC, I est le milieu de [AB] et J est le milieu de [AC]. Si BC = 13 cm, combien mesure le segment [IJ] (en cm) ?', ans: '6.5', unit: 'cm', corr: 'Thalès avec rapport 1/2 (droite des milieux) → IJ = 13 ÷ 2 = 6,5 cm.' }
      }
    }
  };
})();
