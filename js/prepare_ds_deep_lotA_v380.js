/* ==========================================================================
 * 🏆 CONTENU APPROFONDI LOT A (v380) — 5 CHAPITRES AU STANDARD ★★ MANUEL
 *   1. Ch. 1  — La proportionnalité (6 parties • 12 sous-compétences • D.S. A/B 16 items)
 *   2. Ch. 3  — Les nombres relatifs (5 parties • 11 sous-compétences • D.S. A/B 17 items)
 *   3. Ch. 6  — Les puissances (5 parties • 11 sous-compétences • D.S. A/B 17 items)
 *   4. Ch. 7  — Le théorème de Thalès (5 parties • 10 sous-compétences • D.S. A/B 15 items)
 *   5. Ch. 11 — Le cosinus d'un angle aigu (5 parties • 10 sous-compétences • D.S. A/B 15 items)
 * Chargé à la demande après Lots 1–3 : 0 Ko ajouté au démarrage TBI / Mobile !
 * ========================================================================== */
(function () {
  'use strict';

  const DATA = (window.PH_PREP_DS_DATA = window.PH_PREP_DS_DATA || {});

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fmtFr = (n, dec = 2) => { const p = Math.pow(10, dec); return String(Math.round(n * p) / p).replace('.', ','); };
  const fmtS = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const parS = (n) => (n < 0 ? `(−${fmtFr(Math.abs(n))})` : fmtFr(n));
  const fr = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;

  function svgPropTable(l1, l2, a, b, c, dTxt) {
    return `<svg viewBox="0 0 330 96" class="pds-svg" role="img" aria-label="Tableau de proportionnalité">
      <rect x="12" y="10" width="306" height="76" rx="8" fill="#ffffff" stroke="#1e3a8a" stroke-width="1.8"/>
      <line x1="12" y1="48" x2="318" y2="48" stroke="#1e3a8a" stroke-width="1.6"/>
      <line x1="144" y1="10" x2="144" y2="86" stroke="#1e3a8a" stroke-width="1.6"/>
      <line x1="232" y1="10" x2="232" y2="86" stroke="#1e3a8a" stroke-width="1.6"/>
      <text x="78" y="34" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${l1}</text>
      <text x="78" y="72" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">${l2}</text>
      <text x="188" y="34" text-anchor="middle" font-size="13" font-weight="900">${a}</text>
      <text x="275" y="34" text-anchor="middle" font-size="13" font-weight="900" fill="#2563eb">${b}</text>
      <text x="188" y="72" text-anchor="middle" font-size="13" font-weight="900" fill="#2563eb">${c}</text>
      <text x="275" y="72" text-anchor="middle" font-size="13.5" font-weight="900" fill="#dc2626">${dTxt}</text>
    </svg>`;
  }

  function svgPropGraph(kind) {
    // kind: 'origin' (straight through 0,0) | 'offset' (straight NOT through 0,0) | 'curve' (curved through 0,0)
    const x0 = 42, y0 = 124;
    let curve = '';
    if (kind === 'origin') {
      curve = `<line x1="${x0}" y1="${y0}" x2="256" y2="28" stroke="#16a34a" stroke-width="2.6"/>
        <circle cx="96" cy="100" r="4" fill="#16a34a"/><circle cx="150" cy="76" r="4" fill="#16a34a"/><circle cx="204" cy="52" r="4" fill="#16a34a"/>`;
    } else if (kind === 'offset') {
      curve = `<line x1="${x0}" y1="92" x2="256" y2="28" stroke="#ea580c" stroke-width="2.6"/>
        <circle cx="96" cy="76" r="4" fill="#ea580c"/><circle cx="150" cy="60" r="4" fill="#ea580c"/><circle cx="204" cy="44" r="4" fill="#ea580c"/>`;
    } else {
      curve = `<path d="M ${x0} ${y0} Q 140 116 252 24" fill="none" stroke="#dc2626" stroke-width="2.6"/>
        <circle cx="110" cy="108" r="4" fill="#dc2626"/><circle cx="180" cy="78" r="4" fill="#dc2626"/><circle cx="234" cy="39" r="4" fill="#dc2626"/>`;
    }
    return `<svg viewBox="0 0 300 144" class="pds-svg" role="img" aria-label="Graphique de proportionnalité">
      <line x1="${x0}" y1="${y0}" x2="274" y2="${y0}" stroke="#0f172a" stroke-width="1.8"/>
      <line x1="${x0}" y1="${y0}" x2="${x0}" y2="16" stroke="#0f172a" stroke-width="1.8"/>
      <text x="30" y="136" font-size="10" font-weight="900">0</text>
      <text x="276" y="138" font-size="10" font-weight="900">x</text>
      <text x="24" y="20" font-size="10" font-weight="900">y</text>
      ${curve}
    </svg>`;
  }

  function svgThalesCfg(cfg, topTxt, midTxt, botTxt, side1Txt, side2Txt) {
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

  function svgCosRight(rL, aL, oL, adjTxt, hypTxt, angTxt) {
    return `<svg viewBox="0 0 310 154" class="pds-svg" role="img" aria-label="Triangle rectangle cosinus">
      <polygon points="62,124 246,124 62,28" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.1"/>
      <rect x="62" y="111" width="13" height="13" fill="rgba(220,38,38,0.14)" stroke="#dc2626" stroke-width="1.8"/>
      <path d="M 212 124 A 34 34 0 0 1 217 108" fill="rgba(234,88,12,0.2)" stroke="#ea580c" stroke-width="2"/>
      <text x="48" y="130" font-size="12" font-weight="900">${rL}</text>
      <text x="254" y="130" font-size="12" font-weight="900" fill="#ea580c">${aL}</text>
      <text x="48" y="26" font-size="12" font-weight="900">${oL}</text>
      <text x="200" y="118" text-anchor="end" font-size="11" font-weight="900" fill="#ea580c">${angTxt}</text>
      <text x="152" y="142" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${adjTxt}</text>
      <text x="172" y="66" font-size="11" font-weight="900" fill="#dc2626">${hypTxt}</text>
    </svg>`;
  }

  /* ========================================================================
   * 1. CHAPITRE 1 : LA PROPORTIONNALITÉ (APPROFONDI ★★)
   *    6 parties • 12 sous-compétences • 4 sections cours • D.S. A/B (16 items / 20 pts)
   * ======================================================================== */
  DATA['produit-en-croix'] = {
    isDeep: true,
    retenir: 'Dans un tableau de proportionnalité, les produits en croix sont égaux ; sur un graphique, les points sont alignés avec l’origine (0 ; 0). Augmenter de t % → ×(1 + t/100) ; baisser de t % → ×(1 − t/100).',
    piege: '1) Ne JAMAIS ajouter un même nombre en haut et en bas ! 2) Une droite qui ne passe PAS par (0 ; 0) n’est PAS proportionnelle ! 3) Pour retrouver le prix AVANT une baisse de −20 %, on DIVISE par 0,80 (on ne multiplie pas par 1,20 !).',
    coursSections: [
      {
        title: '1. Reconnaître la proportionnalité (Tableau & Graphique)',
        boxTitle: 'Deux caractérisations équivalentes',
        boxHtml: '• <strong>Par le calcul (tableau) :</strong> il y a proportionnalité si les <strong>produits en croix sont égaux</strong> (a × d = b × c), ou si tous les quotients (ligne 2 ÷ ligne 1) sont égaux au même coefficient <em>k</em>.<br>• <strong>Sur un graphique :</strong> une grandeur est proportionnelle à une autre <strong>si et seulement si</strong> tous les points sont <strong>alignés avec l’origine (0 ; 0)</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          'Tableau (3 → 7,5) et (5 → 12,5) : 3 × 12,5 = 37,5 et 5 × 7,5 = 37,5 → Proportionnel (k = 2,5).',
          'Graphique : droite passant par (0 ; 0) → Proportionnel.'
        ],
        counterEx: 'Un forfait téléphonique « 10 € d’abonnement + 2 € par Go » donne une droite qui passe par (0 ; 10), PAS par (0 ; 0) : il n’y a PAS proportionnalité !',
        brevetModel: '« Les points du graphique sont alignés avec l’origine O(0 ; 0) du repère, donc la distance est proportionnelle au temps. »'
      },
      {
        title: '2. Calculer une quatrième proportionnelle (Produit en croix)',
        boxTitle: 'Propriété de l’égalité des produits en croix',
        boxHtml: `Dans un tableau de proportionnalité (a, b sur la ligne 1 ; c, x sur la ligne 2) :<br><strong>a × x = b × c</strong> &nbsp;⇒&nbsp; <strong>x = ${fr('b × c', 'a')}</strong>.`,
        seyesTitle: 'Exemple rédigé',
        seyesLines: [
          '4 baguettes coûtent 4,80 €. Combien coûtent 7 baguettes ?',
          'x = (4,80 × 7) ÷ 4 = 33,6 ÷ 4 = 8,40 €.'
        ],
        counterEx: 'Passer de 4 à 7 en ajoutant +3 puis faire 4,80 + 3 = 7,80 € est FAUX : la proportionnalité fonctionne par MULTIPLICATION, pas par addition.'
      },
      {
        title: '3. Pourcentages, Évolutions & Retrouver un prix initial',
        boxTitle: 'Les 4 gestes clés des pourcentages',
        boxHtml: `• <strong>Appliquer p % :</strong> ${fr('p', '100')} × Q &nbsp;•&nbsp; <strong>Trouver le % :</strong> ${fr('Partie', 'Total')} × 100.<br>• <strong>Augmenter de t % :</strong> × (1 + ${fr('t', '100')}) &nbsp;•&nbsp; <strong>Baisser de t % :</strong> × (1 − ${fr('t', '100')}).<br>• <strong>Retrouver le prix initial P₀ :</strong> on <strong>DIVISE</strong> le prix final par le coefficient multiplicateur.`,
        tableHtml: `<table><tr><th>Variation</th><th>+10 %</th><th>+15 %</th><th>+25 %</th><th>−15 %</th><th>−20 %</th><th>−30 %</th></tr><tr><td><strong>Coeff. mult.</strong></td><td>× 1,10</td><td>× 1,15</td><td>× 1,25</td><td>× 0,85</td><td>× 0,80</td><td>× 0,70</td></tr></table>`,
        seyesTitle: 'Exemple (Prix avant soldes)',
        seyesLines: [
          'Après −20 %, un casque coûte 64 €. Quel était son prix initial P₀ ?',
          'P₀ × 0,80 = 64  ⇒  P₀ = 64 ÷ 0,80 = 80 €   (vérif. : 80 − 20 % de 80 = 80 − 16 = 64 € ✓).'
        ],
        counterEx: 'Faire +20 % puis −20 % ne revient PAS au prix de départ : 1,20 × 0,80 = 0,96 (soit une baisse nette de −4 % !).'
      },
      {
        title: '4. Partage selon un ratio a : b & Échelles de cartes',
        boxTitle: 'Méthodes',
        boxHtml: `• <strong>Ratio a : b :</strong> on divise le total en <strong>(a + b) parts égales</strong> : 1 part = Total ÷ (a + b).<br>• <strong>Échelle = ${fr('Distance sur le plan', 'Distance réelle')}</strong> dans la <strong>MÊME unité</strong>.`,
        seyesTitle: 'Exemples',
        seyesLines: [
          'Partager 50 kg dans le ratio 1 : 4 → 1 + 4 = 5 parts → 1 part = 10 kg → 10 kg et 40 kg.',
          'Échelle 1 / 50 000 → 1 cm = 50 000 cm = 0,5 km. Donc 14 km réels = 14 ÷ 0,5 = 28 cm sur la carte.'
        ],
        remarques: ['Rappel d’unités indispensable : <strong>1 km = 1 000 m = 100 000 cm</strong>.']
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Reconnaître (Tableau & Graph.)',
        desc: 'Tester un tableau par produits en croix et analyser un graphique.',
        retenir: 'Tableau : produits en croix égaux • Graphique : points alignés AVEC l’origine (0 ; 0).',
        subSkills: [
          {
            id: 's1', label: '1. Tester un tableau',
            gen: () => {
              const ok = Math.random() < 0.55;
              const a = pick([3, 4, 5, 6]), b = a + pick([2, 3]);
              const k = pick([1.5, 2.5, 3, 3.5]);
              const c = Math.round(a * k * 10) / 10;
              const d = ok ? Math.round(b * k * 10) / 10 : Math.round((b * k + pick([1, -1, 2])) * 10) / 10;
              const p1 = Math.round(a * d * 10) / 10, p2 = Math.round(b * c * 10) / 10;
              return {
                enonce: 'Ce tableau traduit-il une situation de <strong>proportionnalité</strong> ?',
                svg: svgPropTable('Grandeur 1', 'Grandeur 2', a, b, fmtFr(c), fmtFr(d)),
                steps: [
                  { q: `1er produit en croix : <strong>${a} × ${fmtFr(d)}</strong> = ?`, aide: `Multiplie ${a} par ${fmtFr(d)}.`, kind: 'num', ans: String(p1), exp: `${a} × ${fmtFr(d)} = <strong>${fmtFr(p1)}</strong>.` },
                  { q: `2e produit en croix : <strong>${b} × ${fmtFr(c)}</strong> = ?`, aide: `Multiplie ${b} par ${fmtFr(c)}.`, kind: 'num', ans: String(p2), exp: `${b} × ${fmtFr(c)} = <strong>${fmtFr(p2)}</strong>.` },
                  { q: 'Conclus : y a-t-il proportionnalité ?', aide: `Compare ${fmtFr(p1)} et ${fmtFr(p2)}.`, kind: 'choice', choices: ['Oui', 'Non'], ans: ok ? 'Oui' : 'Non', exp: ok ? 'Égaux → <strong>Oui</strong>.' : 'Différents → <strong>Non</strong>.' }
                ],
                finalQ: 'Proportionnalité (Oui / Non) ?',
                finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: ok ? 'Oui' : 'Non',
                finalExp: `${fmtFr(p1)} ${ok ? '=' : '≠'} ${fmtFr(p2)} → <strong>${ok ? 'Oui' : 'Non'}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Lire un graphique',
            gen: () => {
              const kind = pick(['origin', 'offset', 'curve']);
              const ok = kind === 'origin';
              const why = kind === 'origin'
                ? 'Oui : les points sont alignés sur une droite passant par l’origine (0 ; 0).'
                : (kind === 'offset' ? 'Non : c’est une droite mais elle ne passe PAS par l’origine (0 ; 0) !' : 'Non : les points ne sont PAS alignés (courbe) !');
              return {
                enonce: 'Ce graphique représente-t-il une situation de <strong>proportionnalité</strong> ?',
                svg: svgPropGraph(kind),
                steps: [
                  { q: 'Les points sont-ils à la fois ALIGNÉS et alignés avec l’origine (0 ; 0) ?', aide: 'Il faut les DEUX conditions en même temps : droite + passe par (0 ; 0).', kind: 'choice', choices: ['Oui (droite passant par 0)', 'Non (ne passe pas par 0 ou courbe)'], ans: ok ? 'Oui (droite passant par 0)' : 'Non (ne passe pas par 0 ou courbe)', exp: why }
                ],
                finalQ: 'Situation de proportionnalité ?',
                finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: ok ? 'Oui' : 'Non',
                finalExp: why
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Produit en croix',
        desc: 'Calculer une quatrième proportionnelle (entiers et décimaux).',
        retenir: 'x = (produit de la diagonale complète) ÷ (3ᵉ nombre).',
        subSkills: [
          {
            id: 's1', label: '1. Valeurs entières',
            gen: () => {
              const a = pick([4, 5, 6, 8]), b = pick([3, 7, 9, 10, 12].filter(v => v !== a)), k = pick([2, 3, 4, 5]);
              const c = a * k, ans = b * k, diag = c * b;
              return {
                enonce: 'Tableau de proportionnalité : calcule <strong>x</strong>.',
                svg: svgPropTable('Quantité', 'Prix (€)', a, b, c, 'x = ?'),
                steps: [
                  { q: `Produit de la diagonale complète (${c} × ${b}) :`, aide: `Multiplie ${c} par ${b}.`, kind: 'num', ans: String(diag), exp: `${c} × ${b} = <strong>${diag}</strong>.` },
                  { q: `Divise par ${a} pour trouver x (en €) :`, aide: `${diag} ÷ ${a}.`, kind: 'num', ans: String(ans), unit: '€', exp: `x = <strong>${ans} €</strong>.` }
                ],
                finalQ: 'Valeur de x (en €) :',
                finalKind: 'num', finalAns: String(ans), finalUnit: '€',
                finalTraps: [{ match: String(c + (b - a)), msg: '⚠️ Piège additif ! Utilise le produit en croix.' }],
                finalExp: `(${c} × ${b}) ÷ ${a} = <strong>${ans} €</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Valeurs décimales',
            gen: () => {
              const sc = pick([
                { a: 4, b: 7, c: 4.8, ans: 8.4 }, { a: 3, b: 5, c: 12.6, ans: 21 },
                { a: 5, b: 8, c: 14, ans: 22.4 }, { a: 4, b: 7, c: 9.6, ans: 16.8 }
              ]);
              const diag = Math.round(sc.c * sc.b * 100) / 100;
              return {
                enonce: 'Tableau de proportionnalité : calcule <strong>x</strong> (en €).',
                svg: svgPropTable('Masse (kg)', 'Prix (€)', sc.a, sc.b, fmtFr(sc.c), 'x = ?'),
                steps: [
                  { q: `Diagonale complète (${fmtFr(sc.c)} × ${sc.b}) :`, aide: `Calcule ${fmtFr(sc.c)} × ${sc.b}.`, kind: 'num', ans: String(diag), exp: `<strong>${fmtFr(diag)}</strong>.` },
                  { q: `Divise par ${sc.a} pour trouver x (en €) :`, aide: `${fmtFr(diag)} ÷ ${sc.a}.`, kind: 'num', ans: String(sc.ans), unit: '€', exp: `x = <strong>${fmtFr(sc.ans)} €</strong>.` }
                ],
                finalQ: 'Valeur de x (en €) :',
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: '€',
                finalExp: `(${fmtFr(sc.c)} × ${sc.b}) ÷ ${sc.a} = <strong>${fmtFr(sc.ans)} €</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Pourcentages simples',
        desc: 'Appliquer p % d’une quantité et calculer un pourcentage de proportion.',
        retenir: 'Appliquer p % : (p ÷ 100) × Total • Calculer un % : (Partie ÷ Total) × 100.',
        subSkills: [
          {
            id: 's1', label: '1. Appliquer p %',
            gen: () => {
              const p = pick([15, 20, 25, 35, 45, 60]), tot = pick([80, 120, 180, 200, 240]);
              const ans = Math.round((p * tot) / 100);
              return {
                enonce: `Dans un collège de <strong>${tot} élèves</strong>, <strong>${p} %</strong> font de la natation. Combien d’élèves cela représente-t-il ?`,
                steps: [
                  { q: `Écris ${p} % sous forme décimale (${p} ÷ 100) :`, aide: 'Décale la virgule de 2 rangs à gauche.', kind: 'num', ans: String(p / 100), exp: `${p} % = <strong>${fmtFr(p / 100)}</strong>.` },
                  { q: `Multiplie ${fmtFr(p / 100)} par ${tot} :`, aide: `${fmtFr(p / 100)} × ${tot}.`, kind: 'num', ans: String(ans), unit: 'élèves', exp: `<strong>${ans} élèves</strong>.` }
                ],
                finalQ: 'Nombre d’élèves :',
                finalKind: 'num', finalAns: String(ans), finalUnit: 'élèves',
                finalExp: `${fmtFr(p / 100)} × ${tot} = <strong>${ans} élèves</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Calculer un %',
            gen: () => {
              const sc = pick([
                { p: 18, t: 45, pct: 40 }, { p: 21, t: 60, pct: 35 }, { p: 15, t: 60, pct: 25 },
                { p: 27, t: 45, pct: 60 }, { p: 12, t: 40, pct: 30 }, { p: 9, t: 36, pct: 25 }
              ]);
              return {
                enonce: `Sur <strong>${sc.t} élèves</strong>, <strong>${sc.p}</strong> viennent en bus. Quel <strong>pourcentage</strong> cela représente-t-il ?`,
                steps: [
                  { q: `Calcule d’abord la proportion décimale <strong>${sc.p} ÷ ${sc.t}</strong> :`, aide: 'Partie ÷ Total.', kind: 'num', ans: String(sc.pct / 100), exp: `${sc.p} ÷ ${sc.t} = <strong>${fmtFr(sc.pct / 100)}</strong>.` },
                  { q: `Multiplie par 100 pour obtenir le pourcentage (%) :`, aide: `${fmtFr(sc.pct / 100)} × 100.`, kind: 'num', ans: String(sc.pct), unit: '%', exp: `<strong>${sc.pct} %</strong>.` }
                ],
                finalQ: 'Pourcentage (%) :',
                finalKind: 'num', finalAns: String(sc.pct), finalUnit: '%',
                finalExp: `(${sc.p} ÷ ${sc.t}) × 100 = <strong>${sc.pct} %</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Hausses, Remises & Prix initial',
        desc: 'Calculer un nouveau prix ET retrouver un prix initial avant évolution.',
        retenir: 'Nouveau prix = P₀ × coeff • Retrouver P₀ = Prix final ÷ coeff !',
        subSkills: [
          {
            id: 's1', label: '1. Nouveau prix (× coeff)',
            gen: () => {
              const up = Math.random() < 0.45;
              const p0 = pick([60, 80, 90, 120, 150, 200]), t = pick([10, 15, 20, 25]);
              const coef = up ? (1 + t / 100) : (1 - t / 100);
              const ans = Math.round(p0 * coef * 100) / 100;
              return {
                enonce: `Un article coûte <strong>${p0} €</strong>. Son prix ${up ? `augmente de <strong>+${t} %</strong>` : `baisse de <strong>−${t} %</strong>`}. Quel est le <strong>nouveau prix</strong> ?`,
                steps: [
                  { q: `Quel est le coefficient multiplicateur ?`, aide: up ? `1 + ${fmtFr(t / 100)}` : `1 − ${fmtFr(t / 100)}`, kind: 'num', ans: String(coef), exp: `Coeff = <strong>${fmtFr(coef)}</strong>.` },
                  { q: `Calcule ${p0} × ${fmtFr(coef)} (en €) :`, aide: `Multiplie ${p0} par ${fmtFr(coef)}.`, kind: 'num', ans: String(ans), unit: '€', exp: `Nouveau prix = <strong>${fmtFr(ans)} €</strong>.` }
                ],
                finalQ: 'Nouveau prix (en €) :',
                finalKind: 'num', finalAns: String(ans), finalUnit: '€',
                finalExp: `${p0} × ${fmtFr(coef)} = <strong>${fmtFr(ans)} €</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Retrouver le prix initial (÷)',
            retenir: 'Pour remonter avant une variation, on DIVISE par le coefficient multiplicateur !',
            gen: () => {
              const sc = pick([
                { up: false, t: 20, coef: 0.8, p1: 64, p0: 80 }, { up: false, t: 25, coef: 0.75, p1: 90, p0: 120 },
                { up: false, t: 15, coef: 0.85, p1: 102, p0: 120 }, { up: true, t: 15, coef: 1.15, p1: 92, p0: 80 },
                { up: true, t: 20, coef: 1.2, p1: 72, p0: 60 }
              ]);
              return {
                enonce: `Après ${sc.up ? `une <strong>hausse de +${sc.t} %</strong>` : `une <strong>remise de −${sc.t} %</strong>`}, un objet coûte <strong>${sc.p1} €</strong>. Quel était son <strong>prix initial AVANT</strong> cette variation ?`,
                steps: [
                  { q: `Quel était le coefficient multiplicateur appliqué au prix de départ ?`, aide: sc.up ? `1 + ${fmtFr(sc.t / 100)}` : `1 − ${fmtFr(sc.t / 100)}`, kind: 'num', ans: String(sc.coef), exp: `P₀ × ${fmtFr(sc.coef)} = ${sc.p1} €.` },
                  { q: `Retrouve P₀ en DIVISANT : <strong>${sc.p1} ÷ ${fmtFr(sc.coef)}</strong> (en €) :`, aide: `Divise ${sc.p1} par ${fmtFr(sc.coef)} (ne multiplie pas !).`, kind: 'num', ans: String(sc.p0), unit: '€', exp: `P₀ = ${sc.p1} ÷ ${fmtFr(sc.coef)} = <strong>${sc.p0} €</strong>.` }
                ],
                finalQ: 'Prix initial (en €) :',
                finalKind: 'num', finalAns: String(sc.p0), finalUnit: '€',
                finalTraps: [{ match: String(Math.round(sc.p1 * (sc.up ? (1 - sc.t / 100) : (1 + sc.t / 100)) * 10) / 10), msg: `⚠️ On ne fait pas l’opération inverse avec ±${sc.t} % ! Il faut DIVISER par ${fmtFr(sc.coef)} : ${sc.p1} ÷ ${fmtFr(sc.coef)} = ${sc.p0} €.` }],
                finalExp: `P₀ = ${sc.p1} ÷ ${fmtFr(sc.coef)} = <strong>${sc.p0} €</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Ratios a : b',
        desc: 'Partager un total selon un ratio ou retrouver le total à partir d’une part.',
        retenir: 'Ratio a : b → (a + b) parts égales.',
        subSkills: [
          {
            id: 's1', label: '1. Partager un total',
            gen: () => {
              const a = pick([2, 3, 4]), b = pick([3, 5, 7].filter(v => v !== a)), one = pick([6, 8, 10, 12]);
              const tot = (a + b) * one, ansA = a * one;
              return {
                enonce: `On partage <strong>${tot} €</strong> entre Léo et Maya dans le ratio <strong>${a} : ${b}</strong>. Combien reçoit <strong>Léo</strong> ?`,
                steps: [
                  { q: `Nombre total de parts (${a} + ${b}) :`, aide: `Additionne ${a} et ${b}.`, kind: 'num', ans: String(a + b), exp: `<strong>${a + b} parts</strong>.` },
                  { q: `Valeur d’une part (${tot} ÷ ${a + b}, en €) :`, aide: `Divise ${tot} par ${a + b}.`, kind: 'num', ans: String(one), unit: '€', exp: `1 part = <strong>${one} €</strong>.` },
                  { q: `Part de Léo (${a} × ${one}, en €) :`, aide: `Léo reçoit ${a} parts.`, kind: 'num', ans: String(ansA), unit: '€', exp: `Léo reçoit <strong>${ansA} €</strong>.` }
                ],
                finalQ: 'Somme de Léo (en €) :',
                finalKind: 'num', finalAns: String(ansA), finalUnit: '€',
                finalExp: `(${tot} ÷ ${a + b}) × ${a} = <strong>${ansA} €</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Retrouver le total',
            gen: () => {
              const a = pick([2, 3]), b = pick([4, 5]), one = pick([8, 10, 15]);
              const valA = a * one, tot = (a + b) * one;
              return {
                enonce: `Un mélange suit le ratio <strong>${a} : ${b}</strong> (sirop : eau). On verse <strong>${valA} cL de sirop</strong>. Quel est le <strong>volume TOTAL</strong> du mélange (en cL) ?`,
                steps: [
                  { q: `Les ${valA} cL de sirop représentent ${a} parts. Combien vaut <strong>1 part</strong> (en cL) ?`, aide: `${valA} ÷ ${a}.`, kind: 'num', ans: String(one), unit: 'cL', exp: `1 part = <strong>${one} cL</strong>.` },
                  { q: `Le mélange total compte ${a + b} parts. Calcule le volume total (${a + b} × ${one}, en cL) :`, aide: `Multiplie ${one} par ${a + b}.`, kind: 'num', ans: String(tot), unit: 'cL', exp: `Volume total = <strong>${tot} cL</strong>.` }
                ],
                finalQ: 'Volume total (en cL) :',
                finalKind: 'num', finalAns: String(tot), finalUnit: 'cL',
                finalExp: `1 part = ${one} cL → Total (${a + b} parts) = <strong>${tot} cL</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p6', courseIdx: 3, title: '6. Échelles de cartes',
        desc: 'Passer de la carte à la réalité (km) ET de la réalité à la carte (cm).',
        retenir: '1 km = 100 000 cm • Échelle 1 / E → 1 cm sur la carte = E cm en réalité.',
        subSkills: [
          {
            id: 's1', label: '1. Carte → Réalité (km)',
            gen: () => {
              const sc = pick([
                { e: 50000, kpc: 0.5, cm: 14, km: 7 }, { e: 100000, kpc: 1, cm: 11.5, km: 11.5 },
                { e: 25000, kpc: 0.25, cm: 12, km: 3 }, { e: 200000, kpc: 2, cm: 7.5, km: 15 }
              ]);
              return {
                enonce: `Sur une carte à l’échelle <strong>1 / ${sc.e.toLocaleString('fr-FR')}</strong>, deux villes sont distantes de <strong>${fmtFr(sc.cm)} cm</strong>. Quelle est la distance réelle en <strong>km</strong> ?`,
                steps: [
                  { q: `1 cm sur la carte représente combien de <strong>km</strong> en réalité (${sc.e} ÷ 100 000) ?`, aide: '1 km = 100 000 cm.', kind: 'num', ans: String(sc.kpc), unit: 'km', exp: `1 cm = <strong>${fmtFr(sc.kpc)} km</strong>.` },
                  { q: `Distance réelle pour ${fmtFr(sc.cm)} cm (en km) :`, aide: `${fmtFr(sc.cm)} × ${fmtFr(sc.kpc)}.`, kind: 'num', ans: String(sc.km), unit: 'km', exp: `<strong>${fmtFr(sc.km)} km</strong>.` }
                ],
                finalQ: 'Distance réelle (en km) :',
                finalKind: 'num', finalAns: String(sc.km), finalUnit: 'km',
                finalExp: `${fmtFr(sc.cm)} × ${fmtFr(sc.kpc)} km = <strong>${fmtFr(sc.km)} km</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Réalité → Carte (cm)',
            gen: () => {
              const sc = pick([
                { e: 50000, kpc: 0.5, km: 14, cm: 28 }, { e: 200000, kpc: 2, km: 18, cm: 9 },
                { e: 25000, kpc: 0.25, km: 4, cm: 16 }, { e: 100000, kpc: 1, km: 8.5, cm: 8.5 }
              ]);
              return {
                enonce: `Deux villages sont séparés de <strong>${fmtFr(sc.km)} km</strong>. Quelle distance en <strong>cm</strong> les sépare sur une carte à l’échelle <strong>1 / ${sc.e.toLocaleString('fr-FR')}</strong> ?`,
                steps: [
                  { q: `1 cm sur la carte vaut combien de km (${sc.e} ÷ 100 000) ?`, aide: 'Divise par 100 000.', kind: 'num', ans: String(sc.kpc), unit: 'km', exp: `1 cm = <strong>${fmtFr(sc.kpc)} km</strong>.` },
                  { q: `Divise ${fmtFr(sc.km)} km par ${fmtFr(sc.kpc)} km/cm pour trouver la longueur sur la carte (en cm) :`, aide: `${fmtFr(sc.km)} ÷ ${fmtFr(sc.kpc)}.`, kind: 'num', ans: String(sc.cm), unit: 'cm', exp: `<strong>${fmtFr(sc.cm)} cm</strong>.` }
                ],
                finalQ: 'Distance sur la carte (en cm) :',
                finalKind: 'num', finalAns: String(sc.cm), finalUnit: 'cm',
                finalExp: `${fmtFr(sc.km)} ÷ ${fmtFr(sc.kpc)} = <strong>${fmtFr(sc.cm)} cm</strong>.`
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Reconnaître la proportionnalité (3 pts)', kind: 'multi',
            intro: 'Justifie chaque réponse sur ta feuille (produits en croix ou propriété graphique).',
            items: [
              { lbl: 'a)', q: 'Tableau (3 → 7,5) et (5 → 12,5) : proportionnel ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 3×12,5 = 37,5 et 5×7,5 = 37,5.' },
              { lbl: 'b)', q: 'Tableau (4 → 10) et (6 → 14) : proportionnel ?', pts: 1, kind: 'yn', ans: 'non', corr: 'Non : 4×14 = 56 ≠ 6×10 = 60.' },
              { lbl: 'c)', q: 'Vrai ou Faux : une droite qui passe par (0 ; 5) représente une proportionnalité.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : elle doit passer par l’origine (0 ; 0) !' }
            ]
          },
          {
            title: 'Exercice 2 • Quatrième proportionnelle (3 pts)', kind: 'multi',
            intro: 'Rédige le produit en croix sur ta copie.',
            items: [
              { lbl: 'a)', q: '4 baguettes coûtent 4,80 €. Combien coûtent 7 baguettes (en €) ?', pts: 1.5, kind: 'num', ans: '8.4', unit: '€', corr: '(4,80 × 7) ÷ 4 = 8,40 €.' },
              { lbl: 'b)', q: '3 kg de mangues coûtent 12,60 €. Combien coûtent 5 kg (en €) ?', pts: 1.5, kind: 'num', ans: '21', unit: '€', corr: '(12,60 × 5) ÷ 3 = 21 €.' }
            ]
          },
          {
            title: 'Exercice 3 • Pourcentages d’effectif (3 pts)', kind: 'multi',
            intro: 'Deux situations de pourcentage au collège.',
            items: [
              { lbl: 'a)', q: 'Sur 240 élèves de 4e, 35 % mangent à la cantine. Combien d’élèves cela fait-il ?', pts: 1.5, kind: 'num', ans: '84', unit: 'élèves', corr: '0,35 × 240 = 84 élèves.' },
              { lbl: 'b)', q: 'Sur 45 élèves interrogés, 18 font du foot. Quel pourcentage (%) cela représente-t-il ?', pts: 1.5, kind: 'num', ans: '40', unit: '%', corr: '(18 ÷ 45) × 100 = 40 %.' }
            ]
          },
          {
            title: 'Exercice 4 • Évolutions & Prix initial (4,5 pts)', kind: 'multi',
            intro: 'Utilise les coefficients multiplicateurs.',
            items: [
              { lbl: 'a)', q: 'Baskets à 120 € avec remise de −15 %. Nouveau prix (en €) ?', pts: 1.5, kind: 'num', ans: '102', unit: '€', corr: '120 × 0,85 = 102 €.' },
              { lbl: 'b)', q: 'Billet à 80 € avec hausse de +15 %. Nouveau prix (en €) ?', pts: 1.5, kind: 'num', ans: '92', unit: '€', corr: '80 × 1,15 = 92 €.' },
              { lbl: 'c)', q: 'Après une remise de −20 %, un casque coûte 64 €. Quel était son prix AVANT les soldes (en €) ?', pts: 1.5, kind: 'num', ans: '80', unit: '€', corr: '64 ÷ 0,80 = 80 €.' }
            ]
          },
          {
            title: 'Exercice 5 • Ratio a : b (3 pts)', kind: 'multi',
            intro: 'On prépare 50 kg de mortier dans le ratio 1 : 4 (ciment : sable).',
            items: [
              { lbl: 'a)', q: 'Quelle masse de ciment (en kg) faut-il ?', pts: 1.5, kind: 'num', ans: '10', unit: 'kg', corr: '50 ÷ 5 = 10 kg.' },
              { lbl: 'b)', q: 'Quelle masse de sable (en kg) faut-il ?', pts: 1.5, kind: 'num', ans: '40', unit: 'kg', corr: '4 × 10 = 40 kg.' }
            ]
          },
          {
            title: 'Exercice 6 • Échelles de carte (3,5 pts)', kind: 'multi',
            intro: 'Rappel : 1 km = 100 000 cm.',
            items: [
              { lbl: 'a)', q: 'Carte au 1 / 100 000 : 11,5 cm sur la carte représentent combien de km en réalité ?', pts: 1.5, kind: 'num', ans: '11.5', unit: 'km', corr: '11,5 × 1 km = 11,5 km.' },
              { lbl: 'b)', q: 'Carte au 1 / 50 000 (1 cm = 0,5 km) : combien de cm représentent 14 km en réalité ?', pts: 2, kind: 'num', ans: '28', unit: 'cm', corr: '14 ÷ 0,5 = 28 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis sur les évolutions successives :',
          items: [
            { lbl: '1.', q: 'Un article à 100 € augmente de +20 %, puis baisse de −20 %. Quel est son prix final (en €) ?', ans: '96', unit: '€', corr: '100 × 1,20 × 0,80 = 96 €.' },
            { lbl: '2.', q: 'Un prix baisse de −10 %, puis encore de −10 %. De quel pourcentage TOTAL (%) a-t-il baissé ?', ans: '19', unit: '%', corr: '0,90 × 0,90 = 0,81 → −19 %.' }
          ]
        }
      },
      B: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Reconnaître la proportionnalité (3 pts)', kind: 'multi',
            intro: 'Justifie sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Tableau (4 → 22) et (5 → 27,5) : proportionnel ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 4×27,5 = 110 et 5×22 = 110 (coeff. 5,5).' },
              { lbl: 'b)', q: 'Tableau (3 → 7) et (5 → 11) : proportionnel ?', pts: 1, kind: 'yn', ans: 'non', corr: 'Non : 3×11 = 33 ≠ 5×7 = 35.' },
              { lbl: 'c)', q: 'Vrai ou Faux : si les points sont alignés avec (0 ; 0), il y a proportionnalité.', pts: 1, kind: 'vf', ans: 'vrai', corr: 'Vrai.' }
            ]
          },
          {
            title: 'Exercice 2 • Quatrième proportionnelle (3 pts)', kind: 'multi',
            intro: 'Utilise le produit en croix.',
            items: [
              { lbl: 'a)', q: '5 kg d’ananas coûtent 14 €. Combien coûtent 8 kg (en €) ?', pts: 1.5, kind: 'num', ans: '22.4', unit: '€', corr: '(14 × 8) ÷ 5 = 22,40 €.' },
              { lbl: 'b)', q: '4 L de peinture coûtent 9,60 €. Combien coûtent 7 L (en €) ?', pts: 1.5, kind: 'num', ans: '16.8', unit: '€', corr: '(9,60 × 7) ÷ 4 = 16,80 €.' }
            ]
          },
          {
            title: 'Exercice 3 • Pourcentages d’effectif (3 pts)', kind: 'multi',
            intro: 'Calcule chaque valeur demandée.',
            items: [
              { lbl: 'a)', q: 'Sur 180 participants, 45 % sont des filles. Combien y a-t-il de filles ?', pts: 1.5, kind: 'num', ans: '81', unit: 'filles', corr: '0,45 × 180 = 81 filles.' },
              { lbl: 'b)', q: 'Sur 60 livres, 21 sont des BD. Quel pourcentage (%) cela représente-t-il ?', pts: 1.5, kind: 'num', ans: '35', unit: '%', corr: '(21 ÷ 60) × 100 = 35 %.' }
            ]
          },
          {
            title: 'Exercice 4 • Évolutions & Prix initial (4,5 pts)', kind: 'multi',
            intro: 'Attention à la question c) (prix initial).',
            items: [
              { lbl: 'a)', q: 'Veste à 90 € soldée à −20 %. Nouveau prix (en €) ?', pts: 1.5, kind: 'num', ans: '72', unit: '€', corr: '90 × 0,80 = 72 €.' },
              { lbl: 'b)', q: 'Jeu à 60 € augmenté de +25 %. Nouveau prix (en €) ?', pts: 1.5, kind: 'num', ans: '75', unit: '€', corr: '60 × 1,25 = 75 €.' },
              { lbl: 'c)', q: 'Après une hausse de +15 %, un abonnement coûte 92 €. Quel était son prix AVANT (en €) ?', pts: 1.5, kind: 'num', ans: '80', unit: '€', corr: '92 ÷ 1,15 = 80 €.' }
            ]
          },
          {
            title: 'Exercice 5 • Ratio a : b (3 pts)', kind: 'multi',
            intro: 'On partage 70 billes selon le ratio 3 : 4 (rouges : bleues).',
            items: [
              { lbl: 'a)', q: 'Combien y a-t-il de billes rouges ?', pts: 1.5, kind: 'num', ans: '30', unit: 'billes', corr: '3 × (70 ÷ 7) = 30 billes rouges.' },
              { lbl: 'b)', q: 'Combien y a-t-il de billes bleues ?', pts: 1.5, kind: 'num', ans: '40', unit: 'billes', corr: '4 × 10 = 40 billes bleues.' }
            ]
          },
          {
            title: 'Exercice 6 • Échelles de carte (3,5 pts)', kind: 'multi',
            intro: 'Attention aux unités (cm ⇄ km).',
            items: [
              { lbl: 'a)', q: 'Carte au 1 / 50 000 : un sentier mesure 14 cm sur la carte. Longueur réelle (en km) ?', pts: 1.5, kind: 'num', ans: '7', unit: 'km', corr: '14 × 0,5 km = 7 km.' },
              { lbl: 'b)', q: 'Carte au 1 / 200 000 (1 cm = 2 km) : combien de cm représentent 18 km en réalité ?', pts: 2, kind: 'num', ans: '9', unit: 'cm', corr: '18 ÷ 2 = 9 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis de proportionnalité :',
          items: [
            { lbl: '1.', q: 'Un prix double (+100 %). Par quel nombre entier a-t-il été multiplié ?', ans: '2', unit: '', corr: '1 + 100/100 = 2.' },
            { lbl: '2.', q: 'Par quel pourcentage (%) faut-il augmenter un prix qui a baissé de −20 % pour retrouver exactement le prix initial ?', ans: '25', unit: '%', corr: '1 ÷ 0,80 = 1,25 → il faut augmenter de +25 % !' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 2. CHAPITRE 3 : LES NOMBRES RELATIFS (APPROFONDI ★★)
   *    5 parties • 11 sous-compétences • 4 sections cours • D.S. A/B (17 items / 20 pts)
   * ======================================================================== */
  DATA['nombres-relatifs'] = {
    isDeep: true,
    retenir: 'Addition : mêmes signes → on additionne ; signes contraires → on soustrait (signe du plus grand). Soustraction : a − (−b) = a + b. Produit/Quotient : mêmes signes → +, signes contraires → −. Priorités : parenthèses, puis ×/÷, puis +/−.',
    piege: 'La règle « moins par moins = plus » ne vaut JAMAIS pour une addition : (−4) + (−5) = −9 ! Et sur calculatrice, distingue la touche signe (−) de la touche soustraction −.',
    coursSections: [
      {
        title: '1. Addition, soustraction & suites algébriques',
        boxTitle: 'Règles de calcul',
        boxHtml: '• <strong>Mêmes signes :</strong> on garde le signe commun et on <strong>additionne</strong> les distances à zéro.<br>• <strong>Signes contraires :</strong> on garde le signe du nombre le plus éloigné de 0 et on <strong>soustrait</strong> les distances à zéro.<br>• <strong>Soustraction :</strong> soustraire un nombre revient à <strong>ajouter son opposé</strong> : <strong>a − (−b) = a + b</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '(−7) + (−9) = −16   •   (−8) − (−13) = −8 + 13 = +5.',
          'Suite algébrique : −5 + 12 − 9 + 4 = (12 + 4) + (−5 − 9) = 16 − 14 = +2.'
        ],
        counterEx: '(−7) + (−9) = −16 et JAMAIS +16 ! On ajoute deux pertes de 7 € et 9 €.',
        remarques: ['La somme de deux nombres opposés vaut toujours 0 : (−6) + (+6) = 0.']
      },
      {
        title: '2. Multiplication de deux ou plusieurs relatifs',
        boxTitle: 'Règle des signes (Produit)',
        boxHtml: '• <strong>2 facteurs :</strong> mêmes signes → <strong>+</strong> • signes contraires → <strong>−</strong>.<br>• <strong>Plusieurs facteurs non nuls :</strong> on compte le nombre de facteurs négatifs : nombre <strong>pair → positif (+)</strong> ; nombre <strong>impair → négatif (−)</strong>.',
        tableHtml: `<table><tr><th>Facteurs</th><th>(+) × (+)</th><th>(−) × (−)</th><th>(+) × (−)</th><th>3 négatifs (impair)</th><th>4 négatifs (pair)</th></tr><tr><td><strong>Signe</strong></td><td><strong>+</strong></td><td><strong>+</strong></td><td><strong>−</strong></td><td><strong>−</strong></td><td><strong>+</strong></td></tr></table>`,
        seyesTitle: 'Exemples',
        seyesLines: [
          '(−2) × (−5) × (−3) : 3 facteurs négatifs (impair) → −30.',
          '(−1) × (−2) × (−3) × (−4) : 4 facteurs négatifs (pair) → +24.'
        ],
        remarques: ['Si UN seul facteur vaut 0, tout le produit vaut 0 !', 'Multiplier par (−1) donne l’opposé du nombre : (−1) × x = −x.']
      },
      {
        title: '3. Division & Quotients de relatifs',
        domain: 'On ne peut JAMAIS diviser par 0.',
        boxTitle: 'Règle des signes (Quotient)',
        boxHtml: `Même règle des signes que pour la multiplication. De plus, pour b ≠ 0 :<br><strong>${fr('−a', 'b')} = ${fr('a', '−b')} = −${fr('a', 'b')}</strong> &nbsp;et&nbsp; <strong>${fr('−a', '−b')} = ${fr('a', 'b')}</strong>.`,
        seyesTitle: 'Exemples',
        seyesLines: ['(−56) ÷ 7 = −8   •   (−72) ÷ (−8) = +9.']
      },
      {
        title: '4. Priorités opératoires & Programmes de calcul',
        boxTitle: 'Ordre impératif',
        boxHtml: '1) Les <strong>parenthèses</strong> (de l’intérieur vers l’extérieur).<br>2) Les <strong>multiplications et divisions</strong> (× et ÷).<br>3) Les <strong>additions et soustractions</strong> (+ et −) de gauche à droite.',
        seyesTitle: 'Exemple rédigé',
        seyesLines: [
          'A = 10 − (−2) × (−6)   →   on calcule d’abord (−2) × (−6) = +12.',
          'A = 10 − 12 = −2.'
        ],
        counterEx: 'Dans −7 + 3 × (−4), calculer −7 + 3 = −4 puis (−4) × (−4) = 16 est FAUX ! La réponse exacte est −7 + (−12) = −19.',
        calcMethod: 'Pour saisir un nombre négatif dans un calcul sur calculatrice, utilise la touche <strong>(−)</strong> (changement de signe) et mets des parenthèses si besoin.'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Sommes & Différences',
        desc: 'Additions, soustractions a − (−b) et suites algébriques.',
        retenir: 'Transformer −(−b) en +b ; regrouper positifs d’un côté et négatifs de l’autre.',
        subSkills: [
          {
            id: 's1', label: '1. Soustractions a − (−b)',
            gen: () => {
              const a = pick([-11, -8, -6, -4, 3, 5]), b = pick([-13, -9, -6, -4, -2]);
              const ans = a - b;
              return {
                enonce: `Calcule : <strong>${parS(a)} − ${parS(b)}</strong>`,
                steps: [
                  { q: `Soustraire ${parS(b)} revient à ajouter son opposé. Quel est l’opposé de ${fmtS(b)} ?`, aide: `Change le signe de ${fmtS(b)}.`, kind: 'num', ans: String(-b), exp: `Opposé = <strong>+${Math.abs(b)}</strong>.` },
                  { q: `Calcule <strong>${fmtS(a)} + ${Math.abs(b)}</strong> :`, aide: `Pars de ${fmtS(a)} et avance de ${Math.abs(b)}.`, kind: 'num', ans: String(ans), exp: `<strong>${fmtS(ans)}</strong>.` }
                ],
                finalQ: `Résultat de ${parS(a)} − ${parS(b)} :`,
                finalKind: 'num', finalAns: String(ans),
                finalTraps: [{ match: String(a + b), msg: `⚠️ Double moins ! Soustraire (−${Math.abs(b)}) = AJOUTER +${Math.abs(b)} !` }],
                finalExp: `${fmtS(a)} + ${Math.abs(b)} = <strong>${fmtS(ans)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Suites algébriques',
            gen: () => {
              const sc = pick([
                { txt: '−5 + 12 − 9 + 4', pos: 16, neg: -14, ans: 2 },
                { txt: '−8 + 5 − 3 + 10', pos: 15, neg: -11, ans: 4 },
                { txt: '6 − 14 + 3 − 7',  pos: 9,  neg: -21, ans: -12 },
                { txt: '−4 − 9 + 11 − 2', pos: 11, neg: -15, ans: -4 }
              ]);
              return {
                enonce: `Calcule la somme algébrique en regroupant positifs et négatifs : <strong>${sc.txt}</strong>`,
                steps: [
                  { q: 'Quelle est la somme de tous les termes POSITIFS ?', aide: 'Additionne uniquement les nombres précédés de + (ou sans signe au début).', kind: 'num', ans: String(sc.pos), exp: `Somme des positifs = <strong>+${sc.pos}</strong>.` },
                  { q: 'Quelle est la somme de tous les termes NÉGATIFS ?', aide: 'Additionne les termes précédés de − en gardant le signe −.', kind: 'num', ans: String(sc.neg), exp: `Somme des négatifs = <strong>${fmtS(sc.neg)}</strong>.` },
                  { q: `Conclus : <strong>${sc.pos} + (${fmtS(sc.neg)})</strong> = ?`, aide: 'Différence des deux distances à zéro, signe du plus grand.', kind: 'num', ans: String(sc.ans), exp: `Résultat = <strong>${fmtS(sc.ans)}</strong>.` }
                ],
                finalQ: `Résultat de ${sc.txt} :`,
                finalKind: 'num', finalAns: String(sc.ans),
                finalExp: `(+${sc.pos}) + (${fmtS(sc.neg)}) = <strong>${fmtS(sc.ans)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Produits & Règle des signes',
        desc: 'Produits de 2 facteurs et signe d’un produit de plusieurs facteurs.',
        retenir: 'Nombre PAIR de facteurs négatifs → + • Nombre IMPAIR → −.',
        subSkills: [
          {
            id: 's1', label: '1. Deux facteurs',
            gen: () => {
              const a = pick([-8, -7, -6, -5, 4, 6]), b = pick([-7, -6, -4, -3, 5]);
              const ans = a * b;
              return {
                enonce: `Calcule : <strong>${parS(a)} × ${parS(b)}</strong>`,
                steps: [
                  { q: 'Signe du résultat ?', aide: ans > 0 ? 'Mêmes signes → +.' : 'Signes contraires → −.', kind: 'choice', choices: ['Positif (+)', 'Négatif (−)'], ans: ans > 0 ? 'Positif (+)' : 'Négatif (−)', exp: ans > 0 ? 'Positif (+).' : 'Négatif (−).' },
                  { q: `Valeur finale de ${parS(a)} × ${parS(b)} :`, aide: `${Math.abs(a)} × ${Math.abs(b)} avec le bon signe.`, kind: 'num', ans: String(ans), exp: `<strong>${fmtS(ans)}</strong>.` }
                ],
                finalQ: `Résultat :`,
                finalKind: 'num', finalAns: String(ans),
                finalTraps: [{ match: String(-ans), msg: '⚠️ Erreur de signe !' }],
                finalExp: `${parS(a)} × ${parS(b)} = <strong>${fmtS(ans)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Produit de 3 ou 4 facteurs',
            gen: () => {
              const sc = pick([
                { txt: '(−2) × (−5) × (−3)', negs: 3, ans: -30 },
                { txt: '(−1) × (−2) × (−3) × (−4)', negs: 4, ans: 24 },
                { txt: '(−3) × 4 × (−2) × (−5)', negs: 3, ans: -120 },
                { txt: '(−2) × (−4) × 5 × (−1) × (−1)', negs: 4, ans: 40 }
              ]);
              const isPos = sc.negs % 2 === 0;
              return {
                enonce: `Calcule le produit : <strong>${sc.txt}</strong>`,
                steps: [
                  { q: 'Combien y a-t-il de facteurs NÉGATIFS dans ce produit ?', aide: 'Compte uniquement les nombres avec un signe −.', kind: 'num', ans: String(sc.negs), exp: `${sc.negs} facteurs négatifs (${isPos ? 'pair → +' : 'impair → −'}).` },
                  { q: 'Calcule la valeur finale du produit :', aide: `Multiplie les valeurs absolues puis mets le signe ${isPos ? '+' : '−'}.`, kind: 'num', ans: String(sc.ans), exp: `<strong>${fmtS(sc.ans)}</strong>.` }
                ],
                finalQ: `Valeur de ${sc.txt} :`,
                finalKind: 'num', finalAns: String(sc.ans),
                finalExp: `${sc.negs} facteurs négatifs → <strong>${fmtS(sc.ans)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Quotients de relatifs',
        desc: 'Divisions exactes et simplifications de signes.',
        retenir: 'Même règle des signes que pour × : (−)÷(−) = + ; (−)÷(+) = −.',
        subSkills: [
          {
            id: 's1', label: '1. Divisions exactes',
            gen: () => {
              const b = pick([-9, -8, -7, -6, 6, 7]), q = pick([-9, -8, -6, -4, 5, 7, 8]);
              const a = b * q;
              return {
                enonce: `Calcule : <strong>${parS(a)} ÷ ${parS(b)}</strong>`,
                steps: [
                  { q: 'Quel est le signe du quotient ?', aide: q > 0 ? 'Mêmes signes → +.' : 'Signes contraires → −.', kind: 'choice', choices: ['Positif (+)', 'Négatif (−)'], ans: q > 0 ? 'Positif (+)' : 'Négatif (−)', exp: q > 0 ? 'Positif (+).' : 'Négatif (−).' },
                  { q: `Calcule ${parS(a)} ÷ ${parS(b)} :`, aide: `${Math.abs(a)} ÷ ${Math.abs(b)} avec le bon signe.`, kind: 'num', ans: String(q), exp: `<strong>${fmtS(q)}</strong>.` }
                ],
                finalQ: `Quotient :`,
                finalKind: 'num', finalAns: String(q),
                finalExp: `${parS(a)} ÷ ${parS(b)} = <strong>${fmtS(q)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Priorités opératoires',
        desc: 'Enchaînements sans parenthèses (×/÷ avant +/−) et avec parenthèses.',
        retenir: 'Parenthèses d’abord, puis × et ÷, et ENFIN + et −.',
        subSkills: [
          {
            id: 's1', label: '1. Sans parenthèses',
            gen: () => {
              const a = pick([-9, -7, -5, 8, 10, 12]), b = pick([-4, -3, 3, 4]), c = pick([-6, -5, -4, -3]);
              const prod = b * c, ans = a + prod;
              return {
                enonce: `Calcule : <strong>${fmtS(a)} + ${parS(b)} × ${parS(c)}</strong>`,
                steps: [
                  { q: `Calcule d’abord la multiplication prioritaire <strong>${parS(b)} × ${parS(c)}</strong> :`, aide: 'La multiplication passe toujours avant l’addition.', kind: 'num', ans: String(prod), exp: `Produit = <strong>${fmtS(prod)}</strong>.` },
                  { q: `Termine : <strong>${fmtS(a)} + ${parS(prod)}</strong> :`, aide: `Additionne ${fmtS(a)} et ${fmtS(prod)}.`, kind: 'num', ans: String(ans), exp: `<strong>${fmtS(ans)}</strong>.` }
                ],
                finalQ: 'Résultat :',
                finalKind: 'num', finalAns: String(ans),
                finalTraps: [{ match: String((a + b) * c), msg: '⚠️ Tu as additionné AVANT de multiplier !' }],
                finalExp: `${fmtS(a)} + ${parS(prod)} = <strong>${fmtS(ans)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Avec parenthèses',
            gen: () => {
              const a = pick([-7, -5, -4, 2]), b = pick([6, 8, 9, -2]), c = pick([-4, -3, -5]);
              const par = a + b, ans = par * c;
              return {
                enonce: `Calcule : <strong>(${fmtS(a)} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}) × ${parS(c)}</strong>`,
                steps: [
                  { q: `Calcule d’abord l’intérieur de la parenthèse : <strong>${fmtS(a)} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}</strong>`, aide: 'Les parenthèses sont prioritaires !', kind: 'num', ans: String(par), exp: `Parenthèse = <strong>${fmtS(par)}</strong>.` },
                  { q: `Multiplie par ${parS(c)} : <strong>${parS(par)} × ${parS(c)}</strong>`, aide: 'Applique la règle des signes.', kind: 'num', ans: String(ans), exp: `<strong>${fmtS(ans)}</strong>.` }
                ],
                finalQ: 'Résultat :',
                finalKind: 'num', finalAns: String(ans),
                finalExp: `${parS(par)} × ${parS(c)} = <strong>${fmtS(ans)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Programmes de calcul',
        desc: 'Appliquer un programme à un négatif et remonter le programme.',
        retenir: 'Noter chaque résultat intermédiaire ; pour remonter, faire les opérations inverses à l’envers.',
        subSkills: [
          {
            id: 's1', label: '1. Appliquer à un négatif',
            gen: () => {
              const x = pick([-6, -5, -4, -3]), m = pick([-3, -2, 3, 4]), add = pick([-7, -5, 4, 6]);
              const s1 = x * m, ans = s1 + add;
              return {
                enonce: `Programme : ① Choisir <strong>${fmtS(x)}</strong> → ② Multiplier par <strong>${fmtS(m)}</strong> → ③ Ajouter <strong>${fmtS(add)}</strong>.`,
                steps: [
                  { q: `Étape 1 : ${parS(x)} × ${parS(m)} = ?`, aide: 'Règle des signes.', kind: 'num', ans: String(s1), exp: `<strong>${fmtS(s1)}</strong>.` },
                  { q: `Étape 2 : ${fmtS(s1)} + ${parS(add)} = ?`, aide: `Ajoute ${fmtS(add)}.`, kind: 'num', ans: String(ans), exp: `<strong>${fmtS(ans)}</strong>.` }
                ],
                finalQ: 'Résultat final :',
                finalKind: 'num', finalAns: String(ans),
                finalExp: `${fmtS(s1)} + ${parS(add)} = <strong>${fmtS(ans)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Remonter un programme',
            gen: () => {
              const x = pick([-5, -4, -3, -2]), m = pick([-3, 2, 3, 4]), add = pick([-5, 4, 6]);
              const res = x * m + add, back1 = res - add;
              return {
                enonce: `Programme : ① Choisir un nombre → ② Multiplier par <strong>${fmtS(m)}</strong> → ③ Ajouter <strong>${fmtS(add)}</strong>. On obtient <strong>${fmtS(res)}</strong>. Quel nombre avait-on choisi ?`,
                steps: [
                  { q: `On remonte à l’envers : inverse de « ajouter ${fmtS(add)} » → calcule ${fmtS(res)} − ${parS(add)} :`, aide: `Enlève ${fmtS(add)} à ${fmtS(res)}.`, kind: 'num', ans: String(back1), exp: `Avant l’étape 3 : <strong>${fmtS(back1)}</strong>.` },
                  { q: `Inverse de « multiplier par ${fmtS(m)} » → calcule ${parS(back1)} ÷ ${parS(m)} :`, aide: `Divise ${fmtS(back1)} par ${fmtS(m)}.`, kind: 'num', ans: String(x), exp: `Nombre de départ = <strong>${fmtS(x)}</strong>.` }
                ],
                finalQ: 'Nombre choisi au départ :',
                finalKind: 'num', finalAns: String(x),
                finalExp: `(${fmtS(res)} − ${parS(add)}) ÷ ${parS(m)} = <strong>${fmtS(x)}</strong>.`
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice interdite',
        exos: [
          {
            title: 'Exercice 1 • Sommes, différences & suites (4 pts)', kind: 'multi',
            intro: 'Calcule chaque expression sans calculatrice.',
            items: [
              { lbl: 'a)', q: '(−8) − (−13) =', pts: 1, kind: 'num', ans: '5', corr: '−8 + 13 = 5.' },
              { lbl: 'b)', q: '(−7) + (−9) =', pts: 1, kind: 'num', ans: '-16', corr: '−16.' },
              { lbl: 'c)', q: '4 − 11 =', pts: 1, kind: 'num', ans: '-7', corr: '−7.' },
              { lbl: 'd)', q: '−5 + 12 − 9 + 4 =', pts: 1, kind: 'num', ans: '2', corr: '16 − 14 = 2.' }
            ]
          },
          {
            title: 'Exercice 2 • Produits & Quotients (4 pts)', kind: 'multi',
            intro: 'Applique la règle des signes.',
            items: [
              { lbl: 'a)', q: '(−6) × (−7) =', pts: 1, kind: 'num', ans: '42', corr: '+42.' },
              { lbl: 'b)', q: '(−2) × (−5) × (−3) =', pts: 1, kind: 'num', ans: '-30', corr: '3 négatifs → −30.' },
              { lbl: 'c)', q: '(−56) ÷ 7 =', pts: 1, kind: 'num', ans: '-8', corr: '−8.' },
              { lbl: 'd)', q: '(−72) ÷ (−8) =', pts: 1, kind: 'num', ans: '9', corr: '+9.' }
            ]
          },
          {
            title: 'Exercice 3 • Vrai ou Faux — Signes & Cas limites (3 pts)', kind: 'multi',
            intro: 'Réponds par Vrai ou Faux et justifie sur ta copie.',
            items: [
              { lbl: 'a)', q: 'Le produit de 7 facteurs négatifs non nuls est positif.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : 7 est impair → négatif.' },
              { lbl: 'b)', q: 'La somme de deux nombres négatifs est toujours négative.', pts: 1, kind: 'vf', ans: 'vrai', corr: 'Vrai.' },
              { lbl: 'c)', q: 'Pour tout nombre a, (−1) × a est égal à l’opposé de a.', pts: 1, kind: 'vf', ans: 'vrai', corr: 'Vrai : (−1) × a = −a.' }
            ]
          },
          {
            title: 'Exercice 4 • Priorités opératoires (5 pts)', kind: 'multi',
            intro: 'Détaille les étapes sur ta feuille.',
            items: [
              { lbl: 'a)', q: '−7 + 3 × (−4) =', pts: 1.5, kind: 'num', ans: '-19', corr: '−7 − 12 = −19.' },
              { lbl: 'b)', q: '(−4 + 9) × (−3) =', pts: 1.5, kind: 'num', ans: '-15', corr: '5 × (−3) = −15.' },
              { lbl: 'c)', q: '10 − (−2) × (−6) =', pts: 2, kind: 'num', ans: '-2', corr: '10 − 12 = −2.' }
            ]
          },
          {
            title: 'Exercice 5 • Programmes de calcul (4 pts)', kind: 'multi',
            intro: 'Rédige chaque étape sur ta copie.',
            items: [
              { lbl: 'a)', q: 'Choisir −4, multiplier par −3, puis soustraire 5. Résultat ?', pts: 2, kind: 'num', ans: '7', corr: '12 − 5 = 7.' },
              { lbl: 'b)', q: 'Choisir −5, ajouter 2, puis multiplier par −6. Résultat ?', pts: 2, kind: 'num', ans: '18', corr: '(−3) × (−6) = 18.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis de relatifs :',
          items: [
            { lbl: '1.', q: 'Quel est le résultat du produit de 2027 facteurs tous égaux à (−1) ?', ans: '-1', unit: '', corr: '2027 est impair → −1.' },
            { lbl: '2.', q: 'Deux entiers ont pour produit −24 et pour somme +5. Quel est le PLUS GRAND des deux ?', ans: '8', unit: '', corr: '8 et −3 (8×(−3)=−24 et 8−3=5).' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice interdite',
        exos: [
          {
            title: 'Exercice 1 • Sommes, différences & suites (4 pts)', kind: 'multi',
            intro: 'Calcule sans calculatrice.',
            items: [
              { lbl: 'a)', q: '(−11) − (−4) =', pts: 1, kind: 'num', ans: '-7', corr: '−11 + 4 = −7.' },
              { lbl: 'b)', q: '(−6) + (−12) =', pts: 1, kind: 'num', ans: '-18', corr: '−18.' },
              { lbl: 'c)', q: '3 − 14 =', pts: 1, kind: 'num', ans: '-11', corr: '−11.' },
              { lbl: 'd)', q: '−8 + 5 − 3 + 10 =', pts: 1, kind: 'num', ans: '4', corr: '15 − 11 = 4.' }
            ]
          },
          {
            title: 'Exercice 2 • Produits & Quotients (4 pts)', kind: 'multi',
            intro: 'Applique la règle des signes.',
            items: [
              { lbl: 'a)', q: '(−8) × 5 =', pts: 1, kind: 'num', ans: '-40', corr: '−40.' },
              { lbl: 'b)', q: '(−1) × (−2) × (−3) × (−4) =', pts: 1, kind: 'num', ans: '24', corr: '4 négatifs (pair) → +24.' },
              { lbl: 'c)', q: '(−63) ÷ (−9) =', pts: 1, kind: 'num', ans: '7', corr: '+7.' },
              { lbl: 'd)', q: '48 ÷ (−6) =', pts: 1, kind: 'num', ans: '-8', corr: '−8.' }
            ]
          },
          {
            title: 'Exercice 3 • Vrai ou Faux (3 pts)', kind: 'multi',
            intro: 'Justifie sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Le produit de 10 facteurs négatifs non nuls est positif.', pts: 1, kind: 'vf', ans: 'vrai', corr: 'Vrai : 10 est pair.' },
              { lbl: 'b)', q: 'Le quotient de deux nombres négatifs est négatif.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : (−)÷(−) = +.' },
              { lbl: 'c)', q: 'Soustraire un nombre négatif revient à ajouter un nombre positif.', pts: 1, kind: 'vf', ans: 'vrai', corr: 'Vrai : a − (−b) = a + b.' }
            ]
          },
          {
            title: 'Exercice 4 • Priorités opératoires (5 pts)', kind: 'multi',
            intro: 'Détaille les étapes sur ta copie.',
            items: [
              { lbl: 'a)', q: '−9 + 4 × (−3) =', pts: 1.5, kind: 'num', ans: '-21', corr: '−9 − 12 = −21.' },
              { lbl: 'b)', q: '(−7 + 2) × (−4) =', pts: 1.5, kind: 'num', ans: '20', corr: '(−5) × (−4) = 20.' },
              { lbl: 'c)', q: '12 − (−3) × (−5) =', pts: 2, kind: 'num', ans: '-3', corr: '12 − 15 = −3.' }
            ]
          },
          {
            title: 'Exercice 5 • Programmes de calcul (4 pts)', kind: 'multi',
            intro: 'Calcule étape par étape.',
            items: [
              { lbl: 'a)', q: 'Choisir −3, multiplier par 4, puis ajouter 5. Résultat ?', pts: 2, kind: 'num', ans: '-7', corr: '−12 + 5 = −7.' },
              { lbl: 'b)', q: 'Choisir −6, soustraire 2, puis multiplier par −3. Résultat ?', pts: 2, kind: 'num', ans: '24', corr: '(−8) × (−3) = 24.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis :',
          items: [
            { lbl: '1.', q: 'Quel est le résultat de la SOMME de 100 termes tous égaux à (−1) ?', ans: '-100', unit: '', corr: '100 × (−1) = −100 (c’est une somme, pas un produit !).' },
            { lbl: '2.', q: 'Deux entiers ont pour produit +18 et pour somme −9. Quel est le PLUS PETIT des deux ?', ans: '-6', unit: '', corr: '−6 et −3 (car (−6)×(−3)=18 et −6+(−3)=−9).' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 3. CHAPITRE 6 : LES PUISSANCES (APPROFONDI ★★)
   *    5 parties • 11 sous-compétences • 4 sections cours • D.S. A/B (17 items / 20 pts)
   * ======================================================================== */
  DATA['puissances'] = {
    isDeep: true,
    retenir: 'aⁿ = a×…×a (n facteurs), a⁰ = 1 (a ≠ 0), a⁻ⁿ = 1/aⁿ. Règles sur 10ⁿ : × → a+b • ÷ → a−b • (10ᵃ)ᵇ → a×b. Notation scientifique : a × 10ⁿ avec 1 ≤ a < 10.',
    piege: '1) (−3)² = +9 MAIS −3² = −9 ! 2) 10⁻³ = 0,001 est POSITIF ! 3) 2⁴ = 16 (jamais 2×4 = 8 !). 4) Dans 10⁵ ÷ 10⁻², 5 − (−2) = +7 !',
    coursSections: [
      {
        title: '1. Définition, Signes & Exposants négatifs',
        domain: 'Pour les exposants ≤ 0, la base a doit être <strong>non nulle (a ≠ 0)</strong>.',
        boxTitle: 'Définitions & Conventions',
        boxHtml: `• Pour n entier ≥ 1 : <strong>aⁿ = a × a × … × a</strong> (n facteurs).<br>• Conventions : <strong>a¹ = a</strong> et <strong>a⁰ = 1</strong> (pour a ≠ 0).<br>• Exposant négatif : <strong>a⁻ⁿ = ${fr('1', 'aⁿ')}</strong> (l’inverse de aⁿ).`,
        seyesTitle: 'Exemples & Comparaisons',
        seyesLines: [
          '(−4)² = (−4) × (−4) = +16   MAIS   −4² = −(4 × 4) = −16.',
          '(−2)³ = (−2) × (−2) × (−2) = −8   •   2⁻² = 1/2² = 1/4 = 0,25.',
          '10⁻³ = 1 / 1 000 = 0,001   (3 zéros au total en comptant celui avant la virgule).'
        ],
        counterEx: '10⁻³ NE VAUT PAS −30 ni −1 000 : une puissance négative d’un nombre positif est toujours POSITIVE !',
        remarques: ['Pour tout n ≥ 1 : <strong>1ⁿ = 1</strong> et <strong>0ⁿ = 0</strong>.']
      },
      {
        title: '2. Règles de calcul sur les puissances de 10',
        boxTitle: 'Les 3 formules (pour m, n entiers relatifs)',
        boxHtml: `• <strong>Produit :</strong> 10ᵐ × 10ⁿ = <strong>10<sup>m + n</sup></strong>.<br>• <strong>Quotient :</strong> ${fr('10ᵐ', '10ⁿ')} = <strong>10<sup>m − n</sup></strong>.<br>• <strong>Puissance de puissance :</strong> (10ᵐ)ⁿ = <strong>10<sup>m × n</sup></strong>.`,
        seyesTitle: 'Exemples',
        seyesLines: [
          '10⁷ × 10⁻⁴ = 10⁷⁺⁽⁻⁴⁾ = 10³.',
          `${fr('10⁵', '10⁻²')} = 10⁵⁻⁽⁻²⁾ = 10⁵⁺² = 10⁷   (double moins !).`,
          '(10⁻³)⁴ = 10⁻¹².'
        ],
        counterEx: 'Il n’y a PAS de formule simple pour l’ADDITION : 10² + 10³ = 100 + 1 000 = 1 100 ≠ 10⁵ !'
      },
      {
        title: '3. Notation scientifique a × 10ⁿ',
        boxTitle: 'Définition',
        boxHtml: 'Un nombre positif est en <strong>notation scientifique</strong> s’il est écrit sous la forme <strong>a × 10ⁿ</strong> avec <strong>1 ≤ a &lt; 10</strong> (un seul chiffre non nul avant la virgule) et <em>n</em> entier relatif.',
        seyesTitle: 'Exemples (Grand, Petit & Correction)',
        seyesLines: [
          '6 400 000 = 6,4 × 10⁶   •   0,00085 = 8,5 × 10⁻⁴.',
          'Corriger 28 × 10³ : 28 = 2,8 × 10¹ → 2,8 × 10¹ × 10³ = 2,8 × 10⁴.'
        ],
        calcMethod: 'Sur Casio Collège : utilise la touche <strong>×10ˣ</strong> en bas (ex : tape <code>6.4</code> puis <code>×10ˣ</code> puis <code>6</code>). Pour l’affichage scientifique : <code>SHIFT + MENU → Format nombre → Sci</code>.'
      },
      {
        title: '4. Préfixes SI & Ordres de grandeur',
        boxTitle: 'Tableau des préfixes (de 3 en 3)',
        boxHtml: 'Les sciences et l’informatique utilisent les puissances de 10 par multiples de 3.',
        tableHtml: `<table><tr><th>Préfixe</th><th>T (téra)</th><th>G (giga)</th><th>M (méga)</th><th>k (kilo)</th><th>m (milli)</th><th>µ (micro)</th><th>n (nano)</th></tr><tr><td><strong>10ⁿ</strong></td><td>10¹²</td><td>10⁹</td><td>10⁶</td><td>10³</td><td>10⁻³</td><td>10⁻⁶</td><td>10⁻⁹</td></tr></table>`,
        seyesTitle: 'Exemple concret',
        seyesLines: [
          'Clé USB de 2 Go (= 2 × 10⁹ o) et photos de 5 Mo (= 5 × 10⁶ o) :',
          '(2 × 10⁹) ÷ (5 × 10⁶) = (2 ÷ 5) × 10⁹⁻⁶ = 0,4 × 10³ = 400 photos.'
        ]
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Définition, Signes & a⁻ⁿ',
        desc: 'Parenthèses (−a)² vs −a², convention a⁰ = 1 et exposants négatifs.',
        retenir: '(−a)² > 0 mais −a² < 0 • a⁰ = 1 • a⁻ⁿ = 1 / aⁿ (positif si a > 0).',
        subSkills: [
          {
            id: 's1', label: '1. Pièges (−a)ⁿ vs −aⁿ',
            gen: () => {
              const it = pick([
                { expr: '(−4)²', ans: 16, trap: -16, msg: '⚠️ (−4)×(−4) = +16 !' },
                { expr: '−5²',   ans: -25, trap: 25, msg: '⚠️ Sans parenthèses : −(5×5) = −25 !' },
                { expr: '(−3)²', ans: 9, trap: -9, msg: '⚠️ (−3)×(−3) = +9 !' },
                { expr: '−3²',   ans: -9, trap: 9, msg: '⚠️ −(3×3) = −9 !' },
                { expr: '(−2)³', ans: -8, trap: -6, msg: '⚠️ (−2)×(−2)×(−2) = −8 (pas −2×3) !' }
              ]);
              return {
                enonce: `Calcule la valeur exacte de <strong>${it.expr}</strong> :`,
                steps: [
                  { q: 'Le résultat est-il positif ou négatif ?', aide: 'Observe la présence ou non de parenthèses et la parité de l’exposant.', kind: 'choice', choices: ['Positif (+)', 'Négatif (−)'], ans: it.ans > 0 ? 'Positif (+)' : 'Négatif (−)', exp: it.ans > 0 ? 'Positif (+).' : 'Négatif (−).' },
                  { q: `Valeur exacte de ${it.expr} :`, aide: 'Multiplie la base par elle-même n fois.', kind: 'num', ans: String(it.ans), exp: `${it.expr} = <strong>${fmtS(it.ans)}</strong>.` }
                ],
                finalQ: `Valeur exacte de ${it.expr} :`,
                finalKind: 'num', finalAns: String(it.ans),
                finalTraps: [{ match: String(it.trap), msg: it.msg }],
                finalExp: `${it.expr} = <strong>${fmtS(it.ans)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Exposants 0 et négatifs',
            gen: () => {
              const it = pick([
                { expr: '10⁻³', ans: '0.001', hint: '1 ÷ 1 000 = 0,001.' },
                { expr: '10⁻²', ans: '0.01',  hint: '1 ÷ 100 = 0,01.' },
                { expr: '2⁻²',  ans: ['0.25', '1/4'], hint: '1 / 2² = 1/4 = 0,25.' },
                { expr: '5⁻¹',  ans: ['0.2', '1/5'],  hint: '1 / 5 = 0,2.' },
                { expr: '9⁰',   ans: '1', hint: 'Tout nombre non nul à la puissance 0 vaut 1.' }
              ]);
              return {
                enonce: `Donne l’écriture décimale (ou fractionnaire) de <strong>${it.expr}</strong> :`,
                steps: [
                  { q: `Calcule ${it.expr} :`, aide: it.hint, kind: 'num', ans: it.ans, exp: `${it.expr} = <strong>${Array.isArray(it.ans) ? it.ans[0].replace('.', ',') : it.ans.replace('.', ',')}</strong>.` }
                ],
                finalQ: `Valeur de ${it.expr} :`,
                finalKind: 'num', finalAns: it.ans,
                finalExp: `${it.hint}`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Règles sur 10ⁿ',
        desc: 'Produits, quotients avec double moins et puissances de puissances.',
        retenir: '× → a+b • ÷ → a−b • (10ᵃ)ᵇ → a×b.',
        subSkills: [
          {
            id: 's1', label: '1. Produits & Quotients',
            gen: () => {
              const isDiv = Math.random() < 0.55;
              const a = pick([-3, 2, 4, 5, 7]), b = pick([-5, -3, -2, 2, 4]);
              const ans = isDiv ? (a - b) : (a + b);
              return {
                enonce: isDiv
                  ? `Écris ${fr(`10<sup>${fmtS(a)}</sup>`, `10<sup>${fmtS(b)}</sup>`)} sous la forme <strong>10ⁿ</strong> (donne l’exposant n) :`
                  : `Écris <strong>10<sup>${fmtS(a)}</sup> × 10<sup>${fmtS(b)}</sup></strong> sous la forme <strong>10ⁿ</strong> (donne n) :`,
                steps: [
                  { q: isDiv ? `Quotient → calcule ${fmtS(a)} − (${fmtS(b)}) :` : `Produit → calcule ${fmtS(a)} + (${fmtS(b)}) :`, aide: isDiv && b < 0 ? `Double moins : ${fmtS(a)} + ${Math.abs(b)} !` : 'Applique la règle des signes.', kind: 'num', ans: String(ans), exp: `n = <strong>${fmtS(ans)}</strong> (10<sup>${fmtS(ans)}</sup>).` }
                ],
                finalQ: 'Exposant n :',
                finalKind: 'num', finalAns: String(ans),
                finalExp: `<strong>10<sup>${fmtS(ans)}</sup></strong> (n = ${fmtS(ans)}).`
              };
            }
          },
          {
            id: 's2', label: '2. Enchaînements (10ᵃ)ᵇ × 10ᶜ',
            gen: () => {
              const a = pick([-3, -2, 2, 3]), b = pick([2, 3, 4]), c = pick([-4, -2, 5, 7]);
              const ab = a * b, ans = ab + c;
              return {
                enonce: `Simplifie <strong>(10<sup>${fmtS(a)}</sup>)<sup>${b}</sup> × 10<sup>${fmtS(c)}</sup> = 10ⁿ</strong>. Donne l’exposant <em>n</em>.`,
                steps: [
                  { q: `1) Simplifie d’abord (10<sup>${fmtS(a)}</sup>)<sup>${b}</sup> : quel est son exposant (${fmtS(a)} × ${b}) ?`, aide: 'Puissance de puissance → on multiplie les exposants.', kind: 'num', ans: String(ab), exp: `(10<sup>${fmtS(a)}</sup>)<sup>${b}</sup> = <strong>10<sup>${fmtS(ab)}</sup></strong>.` },
                  { q: `2) Multiplie par 10<sup>${fmtS(c)}</sup> : additionne ${fmtS(ab)} + (${fmtS(c)}) :`, aide: 'Produit → on additionne les exposants.', kind: 'num', ans: String(ans), exp: `n = <strong>${fmtS(ans)}</strong> (10<sup>${fmtS(ans)}</sup>).` }
                ],
                finalQ: 'Exposant final n :',
                finalKind: 'num', finalAns: String(ans),
                finalExp: `10<sup>${fmtS(ab)}</sup> × 10<sup>${fmtS(c)}</sup> = <strong>10<sup>${fmtS(ans)}</sup></strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Notation scientifique',
        desc: 'Grands nombres, petits nombres et correction d’écritures non scientifiques.',
        retenir: 'a × 10ⁿ avec 1 ≤ a < 10 (un seul chiffre non nul avant la virgule).',
        subSkills: [
          {
            id: 's1', label: '1. Grands & petits nombres',
            gen: () => {
              const it = pick([
                { raw: '6 400 000', a: '6.4', n: 6 }, { raw: '150 000 000', a: '1.5', n: 8 },
                { raw: '0,00085', a: '8.5', n: -4 }, { raw: '0,0042', a: '4.2', n: -3 }, { raw: '0,000031', a: '3.1', n: -5 }
              ]);
              const good = `${it.a.replace('.', ',')} × 10^${it.n}`;
              const choices = [good, `${it.a.replace('.', ',')} × 10^${-it.n}`, `${it.a.replace('.', ',')} × 10^${it.n + (it.n > 0 ? 1 : -1)}`].sort(() => Math.random() - 0.5);
              return {
                enonce: `Écris <strong>${it.raw}</strong> en notation scientifique <strong>a × 10ⁿ</strong>.`,
                steps: [
                  { q: 'Valeur de a (compris entre 1 et 10 exclu) ?', aide: 'Place la virgule après le 1er chiffre non nul.', kind: 'num', ans: it.a, exp: `a = <strong>${it.a.replace('.', ',')}</strong>.` },
                  { q: 'Valeur de l’exposant n ?', aide: it.n > 0 ? 'Grand nombre → exposant +.' : 'Petit nombre (< 1) → exposant −.', kind: 'num', ans: String(it.n), exp: `<strong>${it.a.replace('.', ',')} × 10<sup>${fmtS(it.n)}</sup></strong>.` }
                ],
                finalQ: `Notation scientifique de ${it.raw} :`,
                finalKind: 'choice', finalChoices: choices, finalAns: good,
                finalExp: `<strong>${it.a.replace('.', ',')} × 10<sup>${fmtS(it.n)}</sup></strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Corriger 28 × 10³',
            gen: () => {
              const sc = pick([
                { raw: '28 × 10³', a: '2.8', shift: 1, base: 3, n: 4 },
                { raw: '450 × 10²', a: '4.5', shift: 2, base: 2, n: 4 },
                { raw: '0,35 × 10⁵', a: '3.5', shift: -1, base: 5, n: 4 },
                { raw: '62 × 10⁻⁵', a: '6.2', shift: 1, base: -5, n: -4 }
              ]);
              return {
                enonce: `Le nombre <strong>${sc.raw}</strong> n’est PAS en notation scientifique. Écris-le sous forme <strong>${sc.a.replace('.', ',')} × 10ⁿ</strong> et donne <em>n</em>.`,
                steps: [
                  { q: `Écris d’abord le facteur devant sous forme ${sc.a.replace('.', ',')} × 10ᵏ. Que vaut k ?`, aide: sc.shift > 0 ? 'Nombre ≥ 10 → k positif (+1 ou +2).' : 'Nombre < 1 → k négatif (−1).', kind: 'num', ans: String(sc.shift), exp: `Décalage = 10<sup>${fmtS(sc.shift)}</sup>.` },
                  { q: `Combine les puissances : 10<sup>${fmtS(sc.shift)}</sup> × 10<sup>${fmtS(sc.base)}</sup> = 10ⁿ. Que vaut <strong>n</strong> ?`, aide: `Additionne ${fmtS(sc.shift)} + (${fmtS(sc.base)}).`, kind: 'num', ans: String(sc.n), exp: `n = <strong>${fmtS(sc.n)}</strong> (soit ${sc.a.replace('.', ',')} × 10<sup>${fmtS(sc.n)}</sup>).` }
                ],
                finalQ: 'Exposant final n :',
                finalKind: 'num', finalAns: String(sc.n),
                finalExp: `${sc.raw} = <strong>${sc.a.replace('.', ',')} × 10<sup>${fmtS(sc.n)}</sup></strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Préfixes SI',
        desc: 'Multiples (k, M, G, T) et sous-multiples (m, µ, n).',
        retenir: 'k=10³, M=10⁶, G=10⁹, T=10¹² • m=10⁻³, µ=10⁻⁶, n=10⁻⁹.',
        subSkills: [
          {
            id: 's1', label: '1. Préfixe → 10ⁿ',
            gen: () => {
              const p = pick([
                { sym: 'k (kilo)', n: 3 }, { sym: 'M (méga)', n: 6 }, { sym: 'G (giga)', n: 9 }, { sym: 'T (téra)', n: 12 },
                { sym: 'm (milli)', n: -3 }, { sym: 'µ (micro)', n: -6 }, { sym: 'n (nano)', n: -9 }
              ]);
              return {
                enonce: `À quelle puissance de 10 correspond le préfixe <strong>${p.sym}</strong> (= 10ⁿ) ?`,
                steps: [{ q: 'Donne l’exposant n :', aide: 'Les préfixes vont de 3 en 3.', kind: 'num', ans: String(p.n), exp: `${p.sym} = <strong>10<sup>${fmtS(p.n)}</sup></strong>.` }],
                finalQ: 'Exposant n :',
                finalKind: 'num', finalAns: String(p.n),
                finalExp: `${p.sym} = <strong>10<sup>${fmtS(p.n)}</sup></strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Problèmes & Ordres de grandeur',
        desc: 'Stockage informatique (Mo/Go/To) et calculs scientifiques.',
        retenir: 'Calculer les nombres entre eux et les puissances de 10 entre elles.',
        subSkills: [
          {
            id: 's1', label: '1. Stockage (Go / Mo)',
            gen: () => {
              const sc = pick([
                { q: 'Combien de photos de <strong>5 Mo</strong> (5×10⁶ o) tient-on sur une clé de <strong>2 Go</strong> (2×10⁹ o) ?', ans: 400, exp: '(2×10⁹) ÷ (5×10⁶) = 0,4 × 10³ = 400 photos.' },
                { q: 'Combien de vidéos de <strong>250 Mo</strong> tient-on sur un disque de <strong>1 To</strong> (10¹² o = 1 000 000 Mo) ?', ans: 4000, exp: '1 000 000 ÷ 250 = 4 000 vidéos.' },
                { q: 'Combien de fichiers de <strong>4 Mo</strong> tient-on sur une carte de <strong>8 Go</strong> (8 000 Mo) ?', ans: 2000, exp: '8 000 ÷ 4 = 2 000 fichiers.' }
              ]);
              return {
                enonce: sc.q,
                steps: [
                  { q: 'Rappel : 1 Go = combien de Mo (10⁹ ÷ 10⁶) ?', aide: '10⁹⁻⁶ = 10³.', kind: 'num', ans: '1000', exp: '1 Go = <strong>1 000 Mo</strong>.' },
                  { q: 'Calcule le nombre de fichiers :', aide: 'Convertis tout en Mo puis divise.', kind: 'num', ans: String(sc.ans), exp: sc.exp }
                ],
                finalQ: 'Nombre de fichiers :',
                finalKind: 'num', finalAns: String(sc.ans),
                finalExp: sc.exp
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice interdite',
        exos: [
          {
            title: 'Exercice 1 • Pièges de signes & conventions (4 pts)', kind: 'multi',
            intro: 'Calcule chaque valeur exacte sans calculatrice.',
            items: [
              { lbl: 'a)', q: '(−4)² =', pts: 1, kind: 'num', ans: '16', corr: '(−4)×(−4) = +16.' },
              { lbl: 'b)', q: '−5² =', pts: 1, kind: 'num', ans: '-25', corr: '−(5×5) = −25.' },
              { lbl: 'c)', q: '(−2)³ =', pts: 1, kind: 'num', ans: '-8', corr: '(−2)×(−2)×(−2) = −8.' },
              { lbl: 'd)', q: '7⁰ =', pts: 1, kind: 'num', ans: '1', corr: 'a⁰ = 1.' }
            ]
          },
          {
            title: 'Exercice 2 • Exposants négatifs (3 pts)', kind: 'multi',
            intro: 'Donne l’écriture décimale exacte.',
            items: [
              { lbl: 'a)', q: '10⁻³ =', pts: 1.5, kind: 'num', ans: '0.001', corr: '1 ÷ 1 000 = 0,001.' },
              { lbl: 'b)', q: '2⁻² =', pts: 1.5, kind: 'num', ans: ['0.25', '1/4'], corr: '1 / 2² = 1/4 = 0,25.' }
            ]
          },
          {
            title: 'Exercice 3 • Règles sur les puissances de 10 (4 pts)', kind: 'multi',
            intro: 'Pour chaque calcul égal à 10ⁿ, donne uniquement l’exposant n.',
            items: [
              { lbl: 'a)', q: '10⁷ × 10⁻⁴ = 10ⁿ → n =', pts: 1, kind: 'num', ans: '3', corr: '7 + (−4) = 3.' },
              { lbl: 'b)', q: `${fr('10⁵', '10⁻²')} = 10ⁿ → n =`, pts: 1, kind: 'num', ans: '7', corr: '5 − (−2) = 7.' },
              { lbl: 'c)', q: '(10⁻³)⁴ = 10ⁿ → n =', pts: 1, kind: 'num', ans: '-12', corr: '(−3) × 4 = −12.' },
              { lbl: 'd)', q: `${fr('10⁻² × 10⁵', '10⁻³')} = 10ⁿ → n =`, pts: 1, kind: 'num', ans: '6', corr: '10³ ÷ 10⁻³ = 10⁶ → n = 6.' }
            ]
          },
          {
            title: 'Exercice 4 • Notation scientifique (4 pts)', kind: 'multi',
            intro: 'Choisis ou calcule la notation scientifique exacte.',
            items: [
              { lbl: 'a)', q: 'Rayon de la Terre : 6 400 000 m =', pts: 1.5, kind: 'choice', choices: ['6,4 × 10⁶', '64 × 10⁵', '6,4 × 10⁻⁶'], ans: '6,4 × 10⁶', corr: '6,4 × 10⁶ m.' },
              { lbl: 'b)', q: 'Épaisseur d’un cheveu : 0,000085 m =', pts: 1.5, kind: 'choice', choices: ['8,5 × 10⁻⁵', '8,5 × 10⁵', '85 × 10⁻⁶'], ans: '8,5 × 10⁻⁵', corr: '8,5 × 10⁻⁵ m.' },
              { lbl: 'c)', q: 'Vrai ou Faux : 28 × 10³ est une notation scientifique.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : 28 ≥ 10 (il faut 2,8 × 10⁴).' }
            ]
          },
          {
            title: 'Exercice 5 • Préfixes SI & Informatique (5 pts)', kind: 'multi',
            intro: 'Utilise le tableau des préfixes SI.',
            items: [
              { lbl: 'a)', q: '1 To = 10ⁿ octets → n =', pts: 1, kind: 'num', ans: '12', corr: 'Téra = 10¹².' },
              { lbl: 'b)', q: '1 µm = 10ⁿ m → n =', pts: 1, kind: 'num', ans: '-6', corr: 'Micro = 10⁻⁶.' },
              { lbl: 'c)', q: 'Combien de photos de 5 Mo (5×10⁶ o) peut-on stocker sur une clé de 2 Go (2×10⁹ o) ?', pts: 3, kind: 'num', ans: '400', unit: 'fichiers', corr: '(2×10⁹) ÷ (5×10⁶) = 400 photos.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis scientifiques :',
          items: [
            { lbl: '1.', q: '(3 × 10⁴) × (5 × 10²) = 1,5 × 10ⁿ. Quelle est la valeur de n ?', ans: '7', unit: '', corr: '15 × 10⁶ = 1,5 × 10⁷ → n = 7.' },
            { lbl: '2.', q: 'Quel est le chiffre des unités de 2¹⁰ (= 1 024) ?', ans: '4', unit: '', corr: '2¹⁰ = 1 024 → chiffre des unités = 4.' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice interdite',
        exos: [
          {
            title: 'Exercice 1 • Signes & conventions (4 pts)', kind: 'multi',
            intro: 'Calcule chaque valeur exacte.',
            items: [
              { lbl: 'a)', q: '−3² =', pts: 1, kind: 'num', ans: '-9', corr: '−(3×3) = −9.' },
              { lbl: 'b)', q: '(−5)² =', pts: 1, kind: 'num', ans: '25', corr: '+25.' },
              { lbl: 'c)', q: '(−3)³ =', pts: 1, kind: 'num', ans: '-27', corr: '−27.' },
              { lbl: 'd)', q: '2⁴ + 9⁰ =', pts: 1, kind: 'num', ans: '17', corr: '16 + 1 = 17.' }
            ]
          },
          {
            title: 'Exercice 2 • Exposants négatifs (3 pts)', kind: 'multi',
            intro: 'Écriture décimale exacte.',
            items: [
              { lbl: 'a)', q: '10⁻⁴ =', pts: 1.5, kind: 'num', ans: '0.0001', corr: '0,0001.' },
              { lbl: 'b)', q: '5⁻¹ =', pts: 1.5, kind: 'num', ans: ['0.2', '1/5'], corr: '1/5 = 0,2.' }
            ]
          },
          {
            title: 'Exercice 3 • Règles sur 10ⁿ (4 pts)', kind: 'multi',
            intro: 'Donne l’exposant n.',
            items: [
              { lbl: 'a)', q: '10⁻³ × 10⁸ = 10ⁿ → n =', pts: 1, kind: 'num', ans: '5', corr: '−3 + 8 = 5.' },
              { lbl: 'b)', q: `${fr('10⁻²', '10⁻⁵')} = 10ⁿ → n =`, pts: 1, kind: 'num', ans: '3', corr: '−2 − (−5) = +3.' },
              { lbl: 'c)', q: '(10⁻²)⁵ = 10ⁿ → n =', pts: 1, kind: 'num', ans: '-10', corr: '(−2) × 5 = −10.' },
              { lbl: 'd)', q: '(10⁻³)² × 10⁸ = 10ⁿ → n =', pts: 1, kind: 'num', ans: '2', corr: '10⁻⁶ × 10⁸ = 10² → n = 2.' }
            ]
          },
          {
            title: 'Exercice 4 • Notation scientifique (4 pts)', kind: 'multi',
            intro: 'Attention à 1 ≤ a < 10.',
            items: [
              { lbl: 'a)', q: 'Distance Terre–Soleil : 150 000 000 km =', pts: 1.5, kind: 'choice', choices: ['1,5 × 10⁸', '15 × 10⁷', '1,5 × 10⁻⁸'], ans: '1,5 × 10⁸', corr: '1,5 × 10⁸ km.' },
              { lbl: 'b)', q: '0,00042 =', pts: 1.5, kind: 'choice', choices: ['4,2 × 10⁻⁴', '4,2 × 10⁴', '42 × 10⁻⁵'], ans: '4,2 × 10⁻⁴', corr: '4,2 × 10⁻⁴.' },
              { lbl: 'c)', q: 'Vrai ou Faux : 10² + 10³ = 10⁵.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : 100 + 1 000 = 1 100 ≠ 100 000.' }
            ]
          },
          {
            title: 'Exercice 5 • Préfixes SI & Stockage (5 pts)', kind: 'multi',
            intro: 'Rédige ton calcul sur ta feuille.',
            items: [
              { lbl: 'a)', q: '1 Go = 10ⁿ octets → n =', pts: 1, kind: 'num', ans: '9', corr: 'Giga = 10⁹.' },
              { lbl: 'b)', q: '1 nm = 10ⁿ m → n =', pts: 1, kind: 'num', ans: '-9', corr: 'Nano = 10⁻⁹.' },
              { lbl: 'c)', q: 'Combien de fichiers de 4 Mo peut-on copier sur une carte de 8 Go (8 000 Mo) ?', pts: 3, kind: 'num', ans: '2000', unit: 'fichiers', corr: '8 000 ÷ 4 = 2 000 fichiers.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis puissances :',
          items: [
            { lbl: '1.', q: 'La lumière parcourt 3 × 10⁵ km par seconde. Quelle distance (en millions de km) parcourt-elle en 100 secondes ?', ans: '30', unit: '', corr: '3 × 10⁵ × 10² = 3 × 10⁷ km = 30 millions de km.' },
            { lbl: '2.', q: 'Que vaut (−1)²⁰²⁶ ?', ans: '1', unit: '', corr: '2026 est pair → +1.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 4. CHAPITRE 7 : LE THÉORÈME DE THALÈS (APPROFONDI ★★)
   *    5 parties • 10 sous-compétences • 4 sections cours • D.S. A/B (15 items / 20 pts)
   * ======================================================================== */
  DATA['thales'] = {
    isDeep: true,
    retenir: 'Si A, M, B et A, N, C sont alignés et (MN) // (BC), alors AM/AB = AN/AC = MN/BC (emboîtée et papillon). Réciproque : comparer SÉPARÉMENT AM/AB et AN/AC (produits en croix exacts) + vérifier le MÊME ORDRE des points.',
    piege: '1) Toujours partir du SOMMET COMMUN A : AM/AB (JAMAIS AM/MB !). 2) Si on donne AM et MB en configuration emboîtée, calculer d’abord AB = AM + MB ! 3) Pour la réciproque, ne JAMAIS comparer des valeurs arrondies à la calculatrice.',
    coursSections: [
      {
        title: '1. Conditions d’application & Les 3 rapports (Emboîtée et Papillon)',
        boxTitle: 'Théorème de Thalès',
        boxHtml: `Soient deux droites sécantes en un point <strong>A</strong> (sommet commun), avec M ∈ (AB) et N ∈ (AC).<br>Si les droites <strong>(MN) et (BC) sont parallèles</strong>, alors :<br><strong style="font-size:1.05em;">${fr('AM', 'AB')} = ${fr('AN', 'AC')} = ${fr('MN', 'BC')}</strong>`,
        seyesTitle: 'Règle de construction des rapports',
        seyesLines: [
          'Numérateur : les 3 côtés du petit triangle AMN (AM, AN, MN).',
          'Dénominateur : les 3 côtés correspondants du grand triangle ABC (AB, AC, BC).',
          'Les deux premiers rapports commencent TOUJOURS par la lettre du sommet commun A !'
        ],
        counterEx: `${fr('AM', 'MB')} = ${fr('MN', 'BC')} est FAUX ! Le segment [MB] n’est PAS un côté du triangle ABC.`
      },
      {
        title: '2. Calculer une longueur (Configuration emboîtée & Piège AM + MB)',
        boxTitle: 'Rédaction complète',
        boxHtml: 'On cite les deux alignements et le parallélisme, on écrit l’égalité des 3 rapports, on remplace par les valeurs, puis on applique le <strong>produit en croix</strong>.',
        brevetModel: `« Les points A, M, B et A, N, C sont alignés et (MN) // (BC). D’après le théorème de Thalès :<br>${fr('AM', 'AB')} = ${fr('AN', 'AC')} = ${fr('MN', 'BC')}. Or AB = AM + MB = 3 + 6 = 9 cm.<br>Donc ${fr(3, 9)} = ${fr(4, 'BC')} ⇒ BC = (9 × 4) ÷ 3 = <strong>12 cm</strong>. »`,
        trap: 'Vérifie toujours si l’énoncé donne AB entier ou seulement le morceau MB !'
      },
      {
        title: '3. Configuration papillon (Points de part et d’autre du sommet A)',
        boxTitle: 'Points alignés sur les deux sécantes',
        boxHtml: 'En configuration papillon, les deux triangles sont opposés par le sommet commun <strong>A</strong>. Il faut bien suivre <strong>chaque droite passant par A</strong> pour associer les côtés alignés : A, M, B sur une droite et A, N, C sur l’autre.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Papillon de centre A avec (MN) // (BC), AM = 4, AB = 6, AN = 5.',
          `Thalès : ${fr(4, 6)} = ${fr(5, 'AC')} → AC = (6 × 5) ÷ 4 = 7,5 cm.`
        ]
      },
      {
        title: '4. Réciproque et Contraposée (Prouver si deux droites sont parallèles)',
        boxTitle: 'Rédaction obligatoire « D’une part / D’autre part »',
        boxHtml: `1) Calculer <strong>séparément</strong> les deux quotients ${fr('AM', 'AB')} et ${fr('AN', 'AC')} (en fractions exactes ou par produits en croix AM × AC et AB × AN).<br>2) Si égaux <strong>ET</strong> points alignés <strong>dans le même ordre</strong> → d’après la <strong>réciproque de Thalès</strong>, <strong>(MN) // (BC)</strong>.<br>3) Si différents → d’après la <strong>contraposée</strong>, les droites ne sont <strong>pas parallèles</strong>.`,
        counterEx: '4/7 ≈ 0,57 et 5/9 ≈ 0,56 : ne jamais arrondir à 0,6 ! Les produits en croix 4×9 = 36 et 7×5 = 35 prouvent qu’ils sont DIFFÉRENTS (pas parallèles).',
        remarques: ['L’hypothèse « dans le même ordre » est indispensable pour la réciproque (sinon les rapports peuvent être égaux sans que les droites soient parallèles).']
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Conditions & 3 Rapports',
        desc: 'Écrire les 3 rapports en emboîtée ou en papillon sans tomber dans AM/MB.',
        retenir: 'Petit triangle ÷ Grand triangle depuis le sommet commun A.',
        subSkills: [
          {
            id: 's1', label: '1. Config. emboîtée',
            gen: () => {
              const good = `${fr('AM', 'AB')} = ${fr('AN', 'AC')} = ${fr('MN', 'BC')}`;
              const w1 = `${fr('AM', 'MB')} = ${fr('AN', 'NC')} = ${fr('MN', 'BC')}`;
              const w2 = `${fr('AM', 'AC')} = ${fr('AN', 'AB')} = ${fr('MN', 'BC')}`;
              const choices = [good, w1, w2].sort(() => Math.random() - 0.5);
              return {
                enonce: 'Configuration emboîtée avec <strong>(MN) // (BC)</strong>.',
                svg: svgThalesCfg('emboite', 'A', '(MN)', '(BC)', '', ''),
                steps: [
                  { q: 'Quel est le sommet commun aux triangles AMN et ABC ?', aide: 'Point d’intersection des deux côtés sécants.', kind: 'choice', choices: ['A', 'M', 'B'], ans: 'A', exp: 'Sommet commun : <strong>A</strong>.' },
                  { q: 'Choisis l’égalité des 3 rapports de Thalès :', aide: 'AM/AB (jamais AM/MB !).', kind: 'choice', choices, ans: good, exp: `<strong>${good}</strong>.` }
                ],
                finalQ: 'Égalité de Thalès :',
                finalKind: 'choice', finalChoices: choices, finalAns: good,
                finalExp: `<strong>${good}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Config. papillon',
            gen: () => {
              const good = `${fr('AM', 'AB')} = ${fr('AN', 'AC')} = ${fr('MN', 'BC')}`;
              const w1 = `${fr('AM', 'AC')} = ${fr('AN', 'AB')} = ${fr('MN', 'BC')}`;
              const w2 = `${fr('AM', 'MN')} = ${fr('AN', 'BC')} = ${fr('AB', 'AC')}`;
              const choices = [good, w1, w2].sort(() => Math.random() - 0.5);
              return {
                enonce: 'Configuration papillon de centre <strong>A</strong> avec <strong>(MN) // (BC)</strong>, M ∈ (AB) et N ∈ (AC).',
                svg: svgThalesCfg('papillon', 'A', '(MN)', '(BC)', '', ''),
                steps: [
                  { q: 'Sur la droite passant par M et A, quel est le point correspondant dans le grand triangle ?', aide: 'Suis la droite (MA) en traversant le centre A.', kind: 'choice', choices: ['B', 'C', 'N'], ans: 'B', exp: 'M, A et B sont alignés → 1er rapport AM/AB.' },
                  { q: 'Choisis l’égalité de Thalès exacte :', aide: 'Chaque rapport suit une droite passant par A.', kind: 'choice', choices, ans: good, exp: `<strong>${good}</strong>.` }
                ],
                finalQ: 'Égalité de Thalès en papillon :',
                finalKind: 'choice', finalChoices: choices, finalAns: good,
                finalExp: `<strong>${good}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Calculer en emboîtée',
        desc: 'Calcul direct et piège AB = AM + MB.',
        retenir: 'Si on donne AM et MB, calculer d’abord AB = AM + MB !',
        subSkills: [
          {
            id: 's1', label: '1. Calcul direct',
            gen: () => {
              const sc = pick([
                { am: 4, ab: 10, mn: 3, bc: 7.5 }, { am: 5, ab: 8, mn: 4, bc: 6.4 },
                { am: 3, ab: 7.5, mn: 4, bc: 10 }, { am: 6, ab: 15, mn: 4, bc: 10 }
              ]);
              const prod = Math.round(sc.ab * sc.mn * 100) / 100;
              return {
                enonce: `(MN) // (BC) avec <strong>AM = ${sc.am} cm</strong>, <strong>AB = ${fmtFr(sc.ab)} cm</strong> et <strong>MN = ${sc.mn} cm</strong>. Calcule <strong>BC</strong>.`,
                svg: svgThalesCfg('emboite', 'A', `MN = ${sc.mn}`, 'BC = ?', `AM=${sc.am}`, `AB=${fmtFr(sc.ab)}`),
                steps: [
                  { q: `Dans ${sc.am}/${fmtFr(sc.ab)} = ${sc.mn}/BC, calcule le produit de la diagonale complète (${fmtFr(sc.ab)} × ${sc.mn}) :`, aide: `Multiplie ${fmtFr(sc.ab)} par ${sc.mn}.`, kind: 'num', ans: String(prod), exp: `<strong>${fmtFr(prod)}</strong>.` },
                  { q: `Divise par AM = ${sc.am} pour obtenir BC (en cm) :`, aide: `${fmtFr(prod)} ÷ ${sc.am}.`, kind: 'num', ans: String(sc.bc), unit: 'cm', exp: `BC = <strong>${fmtFr(sc.bc)} cm</strong>.` }
                ],
                finalQ: 'Longueur BC (en cm) :',
                finalKind: 'num', finalAns: String(sc.bc), finalUnit: 'cm',
                finalExp: `BC = (${fmtFr(sc.ab)} × ${sc.mn}) ÷ ${sc.am} = <strong>${fmtFr(sc.bc)} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Piège AB = AM + MB',
            gen: () => {
              const sc = pick([
                { am: 3, mb: 6, mn: 4, bc: 12 }, { am: 4, mb: 6, mn: 3, bc: 7.5 },
                { am: 4, mb: 8, mn: 5, bc: 15 }, { am: 5, mb: 3, mn: 4, bc: 6.4 }
              ]);
              const ab = sc.am + sc.mb;
              return {
                enonce: `M ∈ [AB], N ∈ [AC] et <strong>(MN) // (BC)</strong>. On donne <strong>AM = ${sc.am} cm</strong>, <strong>MB = ${sc.mb} cm</strong> et <strong>MN = ${sc.mn} cm</strong>. Calcule <strong>BC</strong>.`,
                svg: svgThalesCfg('emboite', 'A', `MN = ${sc.mn}`, 'BC = ?', `AM = ${sc.am}`, `MB = ${sc.mb}`),
                steps: [
                  { q: `Calcule d’abord la longueur entière <strong>AB = AM + MB</strong> (en cm) :`, aide: `${sc.am} + ${sc.mb}.`, kind: 'num', ans: String(ab), unit: 'cm', exp: `AB = <strong>${ab} cm</strong>.` },
                  { q: `Calcule BC = (${ab} × ${sc.mn}) ÷ ${sc.am} (en cm) :`, aide: 'Produit en croix avec AB (pas MB !).', kind: 'num', ans: String(sc.bc), unit: 'cm', exp: `BC = <strong>${fmtFr(sc.bc)} cm</strong>.` }
                ],
                finalQ: 'Longueur BC (en cm) :',
                finalKind: 'num', finalAns: String(sc.bc), finalUnit: 'cm',
                finalTraps: [{ match: String(Math.round((sc.mb * sc.mn / sc.am) * 100) / 100), msg: `⚠️ Piège ! Tu as utilisé MB = ${sc.mb} au lieu de AB = AM + MB = ${ab} cm !` }],
                finalExp: `AB = ${ab} cm → BC = (${ab} × ${sc.mn}) ÷ ${sc.am} = <strong>${fmtFr(sc.bc)} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Calculer en papillon',
        desc: 'Trouver une longueur dans le grand ou le petit triangle en papillon.',
        retenir: 'Même formule AM/AB = AN/AC = MN/BC en suivant les droites passant par A.',
        subSkills: [
          {
            id: 's1', label: '1. Grand côté (AC ou BC)',
            gen: () => {
              const sc = pick([
                { am: 4, ab: 6, an: 5, ac: 7.5 }, { am: 5, ab: 10, an: 3.5, ac: 7 },
                { am: 3, ab: 7.5, an: 4, ac: 10 }, { am: 6, ab: 9, an: 4, ac: 6 }
              ]);
              const prod = Math.round(sc.ab * sc.an * 100) / 100;
              return {
                enonce: `Papillon de centre A avec <strong>(MN) // (BC)</strong> : <strong>AM = ${sc.am} cm</strong>, <strong>AB = ${fmtFr(sc.ab)} cm</strong> et <strong>AN = ${fmtFr(sc.an)} cm</strong>. Calcule <strong>AC</strong>.`,
                svg: svgThalesCfg('papillon', 'A', '', '', `AM=${sc.am}`, `AB=${fmtFr(sc.ab)}`),
                steps: [
                  { q: `Produit en croix : ${fmtFr(sc.ab)} × ${fmtFr(sc.an)} = ?`, aide: `Diagonale complète.`, kind: 'num', ans: String(prod), exp: `<strong>${fmtFr(prod)}</strong>.` },
                  { q: `Divise par AM = ${sc.am} pour trouver AC (en cm) :`, aide: `${fmtFr(prod)} ÷ ${sc.am}.`, kind: 'num', ans: String(sc.ac), unit: 'cm', exp: `AC = <strong>${fmtFr(sc.ac)} cm</strong>.` }
                ],
                finalQ: 'Longueur AC (en cm) :',
                finalKind: 'num', finalAns: String(sc.ac), finalUnit: 'cm',
                finalExp: `AC = (${fmtFr(sc.ab)} × ${fmtFr(sc.an)}) ÷ ${sc.am} = <strong>${fmtFr(sc.ac)} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Petit côté (MN)',
            gen: () => {
              const sc = pick([
                { am: 4, ab: 10, bc: 15, mn: 6 }, { am: 3, ab: 12, bc: 10, mn: 2.5 },
                { am: 6, ab: 10, bc: 7.5, mn: 4.5 }, { am: 5, ab: 8, bc: 12, mn: 7.5 }
              ]);
              const prod = Math.round(sc.am * sc.bc * 100) / 100;
              return {
                enonce: `Papillon de centre A avec <strong>(MN) // (BC)</strong> : <strong>AM = ${sc.am} cm</strong>, <strong>AB = ${sc.ab} cm</strong> et <strong>BC = ${fmtFr(sc.bc)} cm</strong>. Calcule <strong>MN</strong>.`,
                svg: svgThalesCfg('papillon', 'A', 'MN = ?', `BC = ${fmtFr(sc.bc)}`, `AM=${sc.am}`, `AB=${sc.ab}`),
                steps: [
                  { q: `Dans ${sc.am}/${sc.ab} = MN/${fmtFr(sc.bc)}, calcule ${sc.am} × ${fmtFr(sc.bc)} :`, aide: `Multiplie AM par BC.`, kind: 'num', ans: String(prod), exp: `<strong>${fmtFr(prod)}</strong>.` },
                  { q: `Divise par AB = ${sc.ab} pour trouver MN (en cm) :`, aide: `${fmtFr(prod)} ÷ ${sc.ab}.`, kind: 'num', ans: String(sc.mn), unit: 'cm', exp: `MN = <strong>${fmtFr(sc.mn)} cm</strong>.` }
                ],
                finalQ: 'Longueur MN (en cm) :',
                finalKind: 'num', finalAns: String(sc.mn), finalUnit: 'cm',
                finalExp: `MN = (${sc.am} × ${fmtFr(sc.bc)}) ÷ ${sc.ab} = <strong>${fmtFr(sc.mn)} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Réciproque & Contraposée',
        desc: 'Comparer exactement deux quotients pour conclure sur le parallélisme.',
        retenir: 'Calculer les produits en croix exacts AM × AC et AB × AN (sans jamais arrondir !).',
        subSkills: [
          {
            id: 's1', label: '1. Parallèles ou non ?',
            gen: () => {
              const sc = pick([
                { am: 4, ab: 6, an: 6, ac: 9, ok: true }, { am: 3, ab: 5, an: 6, ac: 10, ok: true },
                { am: 4, ab: 7, an: 5, ac: 9, ok: false }, { am: 5, ab: 9, an: 6, ac: 11, ok: false }
              ]);
              const p1 = sc.am * sc.ac, p2 = sc.ab * sc.an;
              return {
                enonce: `A, M, B et A, N, C sont alignés <strong>dans le même ordre</strong> avec <strong>AM = ${sc.am}</strong>, <strong>AB = ${sc.ab}</strong>, <strong>AN = ${sc.an}</strong> et <strong>AC = ${sc.ac}</strong>. Les droites (MN) et (BC) sont-elles parallèles ?`,
                svg: svgThalesCfg('emboite', 'A', '(MN) ?', '(BC)', `AM=${sc.am}`, `AB=${sc.ab}`),
                steps: [
                  { q: `1er produit en croix AM × AC (${sc.am} × ${sc.ac}) :`, aide: `${sc.am} × ${sc.ac}.`, kind: 'num', ans: String(p1), exp: `<strong>${p1}</strong>.` },
                  { q: `2e produit en croix AB × AN (${sc.ab} × ${sc.an}) :`, aide: `${sc.ab} × ${sc.an}.`, kind: 'num', ans: String(p2), exp: `<strong>${p2}</strong>.` },
                  { q: 'Conclus (avec le bon théorème) :', aide: 'Égaux + même ordre → Réciproque • Différents → Contraposée.', kind: 'choice', choices: ['Oui (Réciproque)', 'Non (Contraposée)'], ans: sc.ok ? 'Oui (Réciproque)' : 'Non (Contraposée)', exp: sc.ok ? `${p1} = ${p2} → <strong>Oui, (MN) // (BC)</strong>.` : `${p1} ≠ ${p2} → <strong>Non</strong>.` }
                ],
                finalQ: '(MN) // (BC) ?',
                finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: sc.ok ? 'Oui' : 'Non',
                finalExp: `${p1} ${sc.ok ? '=' : '≠'} ${p2} → <strong>${sc.ok ? 'Oui (réciproque)' : 'Non (contraposée)'}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 1, title: '5. Problèmes concrets (Ombre)',
        desc: 'Mesurer la hauteur d’un arbre ou d’un bâtiment grâce aux rayons du soleil.',
        retenir: 'Deux verticales parallèles + rayons parallèles → configuration de Thalès !',
        subSkills: [
          {
            id: 's1', label: '1. Hauteur par l’ombre',
            gen: () => {
              const sc = pick([
                { hb: 1.5, ob: 2, oa: 12, ha: 9, obj: 'cocotier' },
                { hb: 1.6, ob: 2, oa: 15, ha: 12, obj: 'immeuble' },
                { hb: 1.2, ob: 1.5, oa: 10, ha: 8, obj: 'phare' }
              ]);
              return {
                enonce: `Un bâton vertical de <strong>${fmtFr(sc.hb)} m</strong> projette une ombre de <strong>${fmtFr(sc.ob)} m</strong>. Au même instant, un ${sc.obj} projette une ombre de <strong>${sc.oa} m</strong>. Quelle est sa hauteur (en m) ?`,
                steps: [
                  { q: `Écris le produit en croix : (${fmtFr(sc.hb)} × ${sc.oa}) = ?`, aide: `Hauteur / Ombre est proportionnel.`, kind: 'num', ans: String(Math.round(sc.hb * sc.oa * 10) / 10), exp: `<strong>${fmtFr(sc.hb * sc.oa)}</strong>.` },
                  { q: `Divise par ${fmtFr(sc.ob)} pour trouver la hauteur du ${sc.obj} (en m) :`, aide: `${fmtFr(sc.hb * sc.oa)} ÷ ${fmtFr(sc.ob)}.`, kind: 'num', ans: String(sc.ha), unit: 'm', exp: `Hauteur = <strong>${sc.ha} m</strong>.` }
                ],
                finalQ: `Hauteur du ${sc.obj} (en m) :`,
                finalKind: 'num', finalAns: String(sc.ha), finalUnit: 'm',
                finalExp: `(${fmtFr(sc.hb)} × ${sc.oa}) ÷ ${fmtFr(sc.ob)} = <strong>${sc.ha} m</strong>.`
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Conditions & Égalité des 3 rapports (3 pts)', kind: 'multi',
            intro: 'Questions de cours et pièges classiques.',
            items: [
              { lbl: 'a)', q: 'Avec (MN) // (BC) et sommet commun A, quelle est la bonne égalité de Thalès ?', pts: 1.5, kind: 'choice', choices: ['AM/AB = AN/AC = MN/BC', 'AM/MB = AN/NC = MN/BC', 'AM/AC = AN/AB = MN/BC'], ans: 'AM/AB = AN/AC = MN/BC', corr: 'AM/AB = AN/AC = MN/BC.' },
              { lbl: 'b)', q: 'Vrai ou Faux : pour prouver que deux droites sont parallèles, il suffit que les quotients soient égaux, sans vérifier l’ordre des points.', pts: 1.5, kind: 'vf', ans: 'faux', corr: 'Faux : les points doivent être alignés DANS LE MÊME ORDRE.' }
            ]
          },
          {
            title: 'Exercice 2 • Configuration emboîtée (4 pts)', kind: 'multi',
            intro: 'Dans ABC, M ∈ [AB], N ∈ [AC] et (MN) // (BC). Rédige sur feuille.',
            items: [
              { lbl: 'a)', q: 'AM = 4 cm, AB = 10 cm, MN = 3 cm. Calcule BC (en cm) :', pts: 2, kind: 'num', ans: '7.5', unit: 'cm', corr: '(10 × 3) ÷ 4 = 7,5 cm.' },
              { lbl: 'b)', q: 'AM = 3 cm, MB = 6 cm, MN = 4 cm (piège AB = AM + MB !). Calcule BC (en cm) :', pts: 2, kind: 'num', ans: '12', unit: 'cm', corr: 'AB = 9 cm → (9 × 4) ÷ 3 = 12 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Configuration papillon (4 pts)', kind: 'multi',
            intro: 'Configuration papillon de centre A avec (MN) // (BC), M ∈ (AB), N ∈ (AC).',
            items: [
              { lbl: 'a)', q: 'AM = 4 cm, AB = 6 cm, AN = 5 cm. Calcule AC (en cm) :', pts: 2, kind: 'num', ans: '7.5', unit: 'cm', corr: '(6 × 5) ÷ 4 = 7,5 cm.' },
              { lbl: 'b)', q: 'Pour cette même figure (AM = 4 cm, AB = 6 cm), si BC = 9 cm, calcule MN (en cm) :', pts: 2, kind: 'num', ans: '6', unit: 'cm', corr: '(4 × 9) ÷ 6 = 6 cm.' }
            ]
          },
          {
            title: 'Exercice 4 • Réciproque & Contraposée (5 pts)', kind: 'multi',
            intro: 'Les points A, M, B et A, N, C sont alignés dans le même ordre. Justifie par calculs séparés sur ta copie.',
            items: [
              { lbl: 'a)', q: 'AM = 4, AB = 6, AN = 6, AC = 9 → (MN) // (BC) ?', pts: 1.5, kind: 'yn', ans: 'oui', corr: 'Oui : 4×9 = 36 = 6×6 + même ordre (réciproque).' },
              { lbl: 'b)', q: 'AM = 4, AB = 7, AN = 5, AC = 9 → (MN) // (BC) ?', pts: 1.5, kind: 'yn', ans: 'non', corr: 'Non : 4×9 = 36 ≠ 7×5 = 35 (contraposée).' },
              { lbl: 'c)', q: 'Si AM = 2, MB = 4, AN = 3, NC = 6 → (MN) // (BC) ?', pts: 2, kind: 'yn', ans: 'oui', corr: 'Oui : AB = 6, AC = 9 → 2/6 = 1/3 et 3/9 = 1/3.' }
            ]
          },
          {
            title: 'Exercice 5 • Problème d’ombre — Hauteur d’un cocotier (4 pts)', kind: 'multi',
            intro: 'Un bâton vertical de 1,5 m projette une ombre de 2 m au sol. Au même instant, un cocotier projette une ombre de 12 m.',
            items: [
              { lbl: 'a)', q: 'Par combien l’ombre du cocotier est-elle plus grande que celle du bâton (rapport k = 12 ÷ 2) ?', pts: 1.5, kind: 'num', ans: '6', corr: 'k = 12 ÷ 2 = 6.' },
              { lbl: 'b)', q: 'Déduis-en la hauteur du cocotier (en m) :', pts: 2.5, kind: 'num', ans: '9', unit: 'm', corr: '1,5 × 6 = 9 m.' }
            ]
          }
        ],
        defi: {
          intro: 'Un ébéniste découpe une étagère triangulaire ABC avec une barre intermédiaire [MN] // [BC] (AM = 20 cm, AB = 50 cm, BC = 45 cm).',
          items: [
            { lbl: '1.', q: 'Calcule la longueur de la barre [MN] (en cm) :', ans: '18', unit: 'cm', corr: 'MN = (20 × 45) ÷ 50 = 18 cm.' },
            { lbl: '2.', q: 'Le rapport de réduction du petit triangle AMN vaut k = 20/50 = 0,4. Si Aire(ABC) = 500 cm², quelle est l’aire de AMN (en cm², attention k² !) ?', ans: '80', unit: 'cm²', corr: '500 × 0,4² = 500 × 0,16 = 80 cm².' }
          ]
        }
      },
      B: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Conditions & Rapports (3 pts)', kind: 'multi',
            intro: 'Questions de cours.',
            items: [
              { lbl: 'a)', q: 'Papillon de centre O avec (AB) // (CD), A∈(OC), B∈(OD). Choisis la bonne égalité :', pts: 1.5, kind: 'choice', choices: ['OA/OC = OB/OD = AB/CD', 'OA/AC = OB/BD = AB/CD', 'OA/OD = OB/OC = AB/CD'], ans: 'OA/OC = OB/OD = AB/CD', corr: 'OA/OC = OB/OD = AB/CD.' },
              { lbl: 'b)', q: 'Vrai ou Faux : la contraposée sert à prouver que deux droites NE SONT PAS parallèles.', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai.' }
            ]
          },
          {
            title: 'Exercice 2 • Configuration emboîtée (4 pts)', kind: 'multi',
            intro: 'M ∈ [AB], N ∈ [AC] et (MN) // (BC).',
            items: [
              { lbl: 'a)', q: 'AM = 5 cm, AB = 8 cm, MN = 4 cm. Calcule BC (en cm) :', pts: 2, kind: 'num', ans: '6.4', unit: 'cm', corr: '(8 × 4) ÷ 5 = 6,4 cm.' },
              { lbl: 'b)', q: 'AM = 6 cm, MB = 4 cm, BC = 7,5 cm. Calcule MN (en cm) :', pts: 2, kind: 'num', ans: '4.5', unit: 'cm', corr: 'AB = 10 cm → (6 × 7,5) ÷ 10 = 4,5 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Configuration papillon (4 pts)', kind: 'multi',
            intro: 'Papillon de centre A avec (MN) // (BC).',
            items: [
              { lbl: 'a)', q: 'AM = 5 cm, AB = 10 cm, AN = 3,5 cm. Calcule AC (en cm) :', pts: 2, kind: 'num', ans: '7', unit: 'cm', corr: '(10 × 3,5) ÷ 5 = 7 cm.' },
              { lbl: 'b)', q: 'Pour cette même figure (AM = 5, AB = 10), si BC = 13 cm, calcule MN (en cm) :', pts: 2, kind: 'num', ans: '6.5', unit: 'cm', corr: '13 ÷ 2 = 6,5 cm.' }
            ]
          },
          {
            title: 'Exercice 4 • Réciproque & Contraposée (5 pts)', kind: 'multi',
            intro: 'A, M, B et A, N, C alignés dans le même ordre.',
            items: [
              { lbl: 'a)', q: 'AM = 3, AB = 5, AN = 6, AC = 10 → (MN) // (BC) ?', pts: 1.5, kind: 'yn', ans: 'oui', corr: 'Oui : 3×10 = 30 = 5×6.' },
              { lbl: 'b)', q: 'AM = 5, AB = 9, AN = 6, AC = 11 → (MN) // (BC) ?', pts: 1.5, kind: 'yn', ans: 'non', corr: 'Non : 5×11 = 55 ≠ 9×6 = 54.' },
              { lbl: 'c)', q: 'Si AM = 4, MB = 4, AN = 5, NC = 5 → (MN) // (BC) ?', pts: 2, kind: 'yn', ans: 'oui', corr: 'Oui : 4/8 = 1/2 et 5/10 = 1/2 (droite des milieux !).' }
            ]
          },
          {
            title: 'Exercice 5 • Hauteur d’un immeuble (4 pts)', kind: 'multi',
            intro: 'Un piquet de 1,6 m projette une ombre de 2 m. Un immeuble projette au même instant une ombre de 15 m.',
            items: [
              { lbl: 'a)', q: 'Calcule le rapport des ombres k = 15 ÷ 2 :', pts: 1.5, kind: 'num', ans: '7.5', corr: '15 ÷ 2 = 7,5.' },
              { lbl: 'b)', q: 'Déduis-en la hauteur de l’immeuble (en m) :', pts: 2.5, kind: 'num', ans: '12', unit: 'm', corr: '1,6 × 7,5 = 12 m.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux questions sur le lien Thalès–Pythagore :',
          items: [
            { lbl: '1.', q: 'Dans ABC rectangle en A (AB = 6, AC = 8), on place M milieu de [AB] et N milieu de [AC]. Que vaut BC (en cm) ?', ans: '10', unit: 'cm', corr: '√(36 + 64) = 10 cm.' },
            { lbl: '2.', q: 'Déduis-en la longueur MN par Thalès (en cm) :', ans: '5', unit: 'cm', corr: 'MN = BC ÷ 2 = 5 cm.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 5. CHAPITRE 11 : LE COSINUS D'UN ANGLE AIGU (APPROFONDI ★★)
   *    5 parties • 10 sous-compétences • 4 sections cours • D.S. A/B (15 items / 20 pts)
   * ======================================================================== */
  DATA['cosinus'] = {
    isDeep: true,
    retenir: 'Dans un triangle rectangle, pour un angle aigu α : cos(α) = Adjacent ÷ Hypoténuse (CAH), toujours avec 0 < cos(α) < 1. Adjacent = Hyp × cos(α) • Hypoténuse = Adj ÷ cos(α) • Angle α = arccos(Adj ÷ Hyp) en mode DEGRÉS.',
    piege: '1) Toujours vérifier le mode DEGRÉS (D) sur la calculatrice ! 2) Un cosinus ne peut JAMAIS dépasser 1 ! 3) Pour un angle, utiliser arccos (2nde/SHIFT + cos), jamais cos !',
    coursSections: [
      {
        title: '1. Côté adjacent, Hypoténuse & Formule CAH',
        domain: 'Le cosinus vu en 4e s’applique uniquement à un <strong>angle aigu (0° &lt; α &lt; 90°)</strong> d’un <strong>triangle rectangle</strong>.',
        boxTitle: 'Définition',
        boxHtml: `Dans ABC rectangle en A, pour l’angle aigu ∠B :<br>• <strong>[BC]</strong> est l’<strong>hypoténuse</strong> (en face de A) ;<br>• <strong>[AB]</strong> est le <strong>côté adjacent</strong> à ∠B (il relie l’angle droit A à B).<br><strong style="font-size:1.05em;">cos(∠B) = ${fr('Côté adjacent', 'Hypoténuse')} = ${fr('AB', 'BC')}</strong>`,
        remarques: [
          'Comme le côté adjacent est toujours plus petit que l’hypoténuse, on a toujours <strong>0 &lt; cos(α) &lt; 1</strong>.',
          '<strong>Valeur remarquable à connaître :</strong> <strong>cos(60°) = 0,5</strong> (= 1/2).'
        ],
        counterEx: 'Un élève qui écrit cos(∠B) = 1,25 a forcément inversé la fraction (Hyp ÷ Adj) car un cosinus ne peut jamais dépasser 1 !'
      },
      {
        title: '2. Calculer le côté adjacent (× cos)',
        boxTitle: 'Rédaction Brevet',
        boxHtml: 'On écrit la formule du cosinus puis on isole le numérateur (Adjacent) par produit en croix : <strong>Adj = Hyp × cos(α)</strong>.',
        brevetModel: `« Dans le triangle MNP rectangle en M :<br>cos(∠N) = ${fr('MN', 'NP')} ⇒ cos(40°) = ${fr('MN', 10)} ⇒ MN = 10 × cos(40°) ≈ <strong>7,7 cm</strong> (au dixième). »`
      },
      {
        title: '3. Calculer l’hypoténuse (÷ cos)',
        boxTitle: 'Produit en croix pour le dénominateur',
        boxHtml: 'Lorsque l’inconnue est au dénominateur (Hypoténuse), on <strong>DIVISE</strong> par cos(α) : <strong>Hyp = Adj ÷ cos(α)</strong>.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'MNP rectangle en M, MN = 8 cm et ∠N = 40°.',
          `cos(40°) = ${fr(8, 'NP')} ⇒ NP = 8 ÷ cos(40°) ≈ 10,4 cm   (cohérent : 10,4 > 8 ✓).`
        ],
        trap: 'Vérifie toujours que ton hypoténuse est PLUS GRANDE que le côté adjacent !'
      },
      {
        title: '4. Calculer un angle avec arccos (cos⁻¹)',
        boxTitle: 'Procédure',
        boxHtml: `1) Écrire cos(∠B) = ${fr('AB', 'BC')} (toujours petit côté ÷ grand côté).<br>2) Appliquer <strong>arccos</strong> (ou <strong>cos⁻¹</strong>) pour retrouver l’angle en degrés.`,
        calcMethod: 'Vérifie le petit <strong>D</strong> en haut de l’écran ! Tape <strong>SHIFT + cos</strong> (affiche <code>arccos(</code> ou <code>cos⁻¹(</code>), puis la fraction <code>6 ÷ 10</code>, ferme la parenthèse et appuie sur <strong>EXE</strong> → ≈ 53°.',
        seyesTitle: 'Exemple',
        seyesLines: ['AB = 6 cm, BC = 10 cm → cos(∠B) = 6/10 = 0,6 → ∠B = arccos(0,6) ≈ 53°.']
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Repérage & Formule CAH',
        desc: 'Distinguer adjacent/opposé/hypoténuse et écrire cos(α) pour chaque angle.',
        retenir: 'Adjacent = côté qui touche l’angle aigu ET l’angle droit.',
        subSkills: [
          {
            id: 's1', label: '1. Écrire cos(α)',
            gen: () => {
              const tri = pick([{ r: 'A', a: 'B', o: 'C' }, { r: 'E', a: 'F', o: 'G' }, { r: 'M', a: 'N', o: 'P' }]);
              const adj = `${tri.r}${tri.a}`, hyp = `${tri.a}${tri.o}`, opp = `${tri.r}${tri.o}`;
              const good = `${adj} / ${hyp}`;
              const choices = [good, `${hyp} / ${adj}`, `${opp} / ${hyp}`, `${adj} / ${opp}`].sort(() => Math.random() - 0.5);
              return {
                enonce: `Triangle <strong>${tri.r}${tri.a}${tri.o}</strong> rectangle en <strong>${tri.r}</strong>. On étudie l’angle <strong>∠${tri.a}</strong>.`,
                svg: svgCosRight(tri.r, tri.a, tri.o, adj, hyp, `∠${tri.a}`),
                steps: [
                  { q: `Côté adjacent à ∠${tri.a} :`, aide: `Relie l’angle droit ${tri.r} au sommet ${tri.a}.`, kind: 'choice', choices: [`[${adj}]`, `[${hyp}]`, `[${opp}]`], ans: `[${adj}]`, exp: `<strong>[${adj}]</strong>.` },
                  { q: `Formule de cos(∠${tri.a}) :`, aide: 'Adjacent ÷ Hypoténuse.', kind: 'choice', choices, ans: good, exp: `<strong>${fr(adj, hyp)}</strong>.` }
                ],
                finalQ: `cos(∠${tri.a}) =`,
                finalKind: 'choice', finalChoices: choices, finalAns: good,
                finalExp: `<strong>${fr(adj, hyp)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Sens critique (0 < cos < 1)',
            gen: () => {
              const it = pick([
                { q: 'cos(α) = 1,25 est-il possible pour un angle aigu ?', ans: 'Non', why: 'Non : 1,25 > 1 (le cosinus d’un angle aigu est toujours < 1).' },
                { q: 'cos(α) = 0,6 est-il possible pour un angle aigu ?', ans: 'Oui', why: 'Oui : 0 < 0,6 < 1 (arccos(0,6) ≈ 53°).' },
                { q: 'cos(α) = −0,4 est-il possible pour un angle aigu d’un triangle rectangle ?', ans: 'Non', why: 'Non : rapport de deux longueurs positives → toujours > 0.' }
              ]);
              return {
                enonce: `<strong>${it.q}</strong>`,
                steps: [{ q: 'Réponds par Oui ou Non :', aide: 'Rappel : 0 < cos(α) < 1.', kind: 'choice', choices: ['Oui', 'Non'], ans: it.ans, exp: it.why }],
                finalQ: 'Possible ?',
                finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: it.ans,
                finalExp: it.why
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Côté adjacent (× cos)',
        desc: 'Valeurs exactes à 60° (cos 60° = 0,5) et valeurs arrondies au dixième.',
        retenir: 'Adjacent = Hypoténuse × cos(α).',
        subSkills: [
          {
            id: 's1', label: '1. Exact (60°)',
            gen: () => {
              const hyp = pick([10, 14, 16, 18, 22]), adj = hyp / 2;
              return {
                enonce: `ABC rectangle en A : <strong>BC = ${hyp} cm</strong> et <strong>∠B = 60°</strong> (cos 60° = 0,5). Calcule <strong>AB</strong>.`,
                svg: svgCosRight('A', 'B', 'C', 'AB = ?', `${hyp} cm`, '60°'),
                steps: [
                  { q: `Calcule AB = ${hyp} × cos(60°) = ${hyp} × 0,5 (en cm) :`, aide: 'Multiplier par 0,5 = diviser par 2.', kind: 'num', ans: String(adj), unit: 'cm', exp: `AB = <strong>${adj} cm</strong>.` }
                ],
                finalQ: 'Longueur AB (en cm) :',
                finalKind: 'num', finalAns: String(adj), finalUnit: 'cm',
                finalExp: `AB = ${hyp} × 0,5 = <strong>${adj} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Arrondi au 0,1 cm',
            gen: () => {
              const sc = pick([
                { ang: 40, hyp: 10, adj: 7.7, c: '0,766' }, { ang: 35, hyp: 12, adj: 9.8, c: '0,819' },
                { ang: 30, hyp: 10, adj: 8.7, c: '0,866' }, { ang: 50, hyp: 14, adj: 9.0, c: '0,643' }
              ]);
              return {
                enonce: `ABC rectangle en A : <strong>BC = ${sc.hyp} cm</strong> et <strong>∠B = ${sc.ang}°</strong>. Calcule <strong>AB arrondi au dixième</strong>.`,
                svg: svgCosRight('A', 'B', 'C', 'AB ≈ ?', `${sc.hyp} cm`, `${sc.ang}°`),
                steps: [
                  { q: `Calcule AB = ${sc.hyp} × cos(${sc.ang}°) (cos ≈ ${sc.c}, en cm) :`, aide: 'Vérifie que ta calculatrice est en mode DEG.', kind: 'num', ans: String(sc.adj), tol: 0.12, unit: 'cm', exp: `AB ≈ <strong>${fmtFr(sc.adj, 1)} cm</strong>.` }
                ],
                finalQ: 'AB au dixième (en cm) :',
                finalKind: 'num', finalAns: String(sc.adj), finalTol: 0.12, finalUnit: 'cm',
                finalExp: `AB = ${sc.hyp} × cos(${sc.ang}°) ≈ <strong>${fmtFr(sc.adj, 1)} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Hypoténuse (÷ cos)',
        desc: 'Calculer l’hypoténuse (valeurs exactes à 60° et arrondis au 0,1 cm).',
        retenir: 'Hypoténuse = Adjacent ÷ cos(α) (vérifier Hyp > Adj !).',
        subSkills: [
          {
            id: 's1', label: '1. Exact (60°)',
            gen: () => {
              const adj = pick([4.5, 6, 7, 8, 9]), hyp = adj * 2;
              return {
                enonce: `ABC rectangle en A : <strong>AB = ${fmtFr(adj)} cm</strong> et <strong>∠B = 60°</strong>. Calcule l’hypoténuse <strong>BC</strong>.`,
                svg: svgCosRight('A', 'B', 'C', `${fmtFr(adj)} cm`, 'BC = ?', '60°'),
                steps: [
                  { q: `Calcule BC = ${fmtFr(adj)} ÷ cos(60°) = ${fmtFr(adj)} ÷ 0,5 (en cm) :`, aide: 'Diviser par 0,5 revient à multiplier par 2 !', kind: 'num', ans: String(hyp), unit: 'cm', exp: `BC = <strong>${hyp} cm</strong>.` }
                ],
                finalQ: 'Hypoténuse BC (en cm) :',
                finalKind: 'num', finalAns: String(hyp), finalUnit: 'cm',
                finalExp: `BC = ${fmtFr(adj)} ÷ 0,5 = <strong>${hyp} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Arrondi au 0,1 cm',
            gen: () => {
              const sc = pick([
                { ang: 40, adj: 8, hyp: 10.4, c: '0,766' }, { ang: 50, adj: 7, hyp: 10.9, c: '0,643' },
                { ang: 30, adj: 6, hyp: 6.9, c: '0,866' }
              ]);
              return {
                enonce: `ABC rectangle en A : <strong>AB = ${sc.adj} cm</strong> et <strong>∠B = ${sc.ang}°</strong>. Calcule <strong>BC arrondi au dixième</strong>.`,
                svg: svgCosRight('A', 'B', 'C', `${sc.adj} cm`, 'BC ≈ ?', `${sc.ang}°`),
                steps: [
                  { q: `Calcule BC = ${sc.adj} ÷ cos(${sc.ang}°) (cos ≈ ${sc.c}, en cm) :`, aide: 'DIVISE par cos, et vérifie que BC > ' + sc.adj + ' cm.', kind: 'num', ans: String(sc.hyp), tol: 0.15, unit: 'cm', exp: `BC ≈ <strong>${fmtFr(sc.hyp, 1)} cm</strong>.` }
                ],
                finalQ: 'BC au dixième (en cm) :',
                finalKind: 'num', finalAns: String(sc.hyp), finalTol: 0.15, finalUnit: 'cm',
                finalExp: `BC = ${sc.adj} ÷ cos(${sc.ang}°) ≈ <strong>${fmtFr(sc.hyp, 1)} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Trouver un angle (arccos)',
        desc: 'Calculer cos(α) puis utiliser arccos en mode DEGRÉS.',
        retenir: 'α = arccos(Adjacent ÷ Hypoténuse).',
        subSkills: [
          {
            id: 's1', label: '1. Angle au degré près',
            gen: () => {
              const sc = pick([
                { adj: 5, hyp: 10, r: 0.5, ang: 60 }, { adj: 6, hyp: 10, r: 0.6, ang: 53 },
                { adj: 7, hyp: 10, r: 0.7, ang: 46 }, { adj: 8, hyp: 10, r: 0.8, ang: 37 }
              ]);
              return {
                enonce: `ABC rectangle en A : <strong>AB = ${sc.adj} cm</strong> et <strong>BC = ${sc.hyp} cm</strong>. Calcule <strong>∠B</strong> (au degré près).`,
                svg: svgCosRight('A', 'B', 'C', `${sc.adj} cm`, `${sc.hyp} cm`, '∠B = ?°'),
                steps: [
                  { q: `Calcule d’abord cos(∠B) = ${sc.adj} ÷ ${sc.hyp} :`, aide: 'Adjacent ÷ Hypoténuse.', kind: 'num', ans: String(sc.r), exp: `cos(∠B) = <strong>${fmtFr(sc.r)}</strong>.` },
                  { q: `Applique arccos(${fmtFr(sc.r)}) en degrés (touche SHIFT + cos) :`, aide: sc.r === 0.5 ? 'arccos(0,5) = 60° !' : `Tape arccos(${fmtFr(sc.r)}).`, kind: 'num', ans: String(sc.ang), tol: 1, unit: '°', exp: `∠B ≈ <strong>${sc.ang}°</strong>.` }
                ],
                finalQ: 'Angle ∠B (en °) :',
                finalKind: 'num', finalAns: String(sc.ang), finalTol: 1, finalUnit: '°',
                finalExp: `arccos(${fmtFr(sc.r)}) ≈ <strong>${sc.ang}°</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 1, title: '5. Problèmes concrets & Complémentaire',
        desc: 'Échelle contre un mur, rampe et 2e angle aigu (90° − α).',
        retenir: 'Dans un triangle rectangle, les deux angles aigus sont complémentaires : ∠B + ∠C = 90°.',
        subSkills: [
          {
            id: 's1', label: '1. Échelle & Angle complémentaire',
            gen: () => {
              const sc = pick([
                { q: 'Une échelle de <strong>6 m</strong> forme un angle de <strong>60°</strong> avec le sol horizontal. Distance (en m) entre le pied de l’échelle et le mur ?', ans: 3, u: 'm', exp: '6 × cos(60°) = 6 × 0,5 = 3 m.' },
                { q: 'Dans ABC rectangle en A, ∠B = <strong>37°</strong>. Combien mesure l’autre angle aigu <strong>∠C</strong> (en °) ?', ans: 53, u: '°', exp: '90° − 37° = 53°.' },
                { q: 'Un câble de <strong>10 m</strong> fait un angle de <strong>60°</strong> avec le sol. Distance horizontale (en m) ?', ans: 5, u: 'm', exp: '10 × 0,5 = 5 m.' }
              ]);
              return {
                enonce: sc.q,
                steps: [{ q: `Calcule la réponse (en ${sc.u}) :`, aide: sc.u === '°' ? '∠B + ∠C = 90°.' : 'Adjacent = Hypoténuse × cos(60°).', kind: 'num', ans: String(sc.ans), unit: sc.u, exp: sc.exp }],
                finalQ: `Réponse (en ${sc.u}) :`,
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: sc.u,
                finalExp: sc.exp
              };
            }
          }
        ]
      }
    ],
    ds: {
      A: {
        dur: '50 min', calc: 'Calculatrice autorisée (mode DEG)',
        exos: [
          {
            title: 'Exercice 1 • Vocabulaire & Formule CAH (3 pts)', kind: 'multi',
            intro: 'Questions de cours sur le cosinus.',
            items: [
              { lbl: 'a)', q: 'Dans EFG rectangle en E, quel rapport donne cos(∠F) ?', pts: 1.5, kind: 'choice', choices: ['EF / FG', 'EG / FG', 'FG / EF'], ans: 'EF / FG', corr: 'Adjacent [EF] ÷ Hypoténuse [FG].' },
              { lbl: 'b)', q: 'Vrai ou Faux : pour un angle aigu, on peut trouver cos(α) = 1,25.', pts: 1.5, kind: 'vf', ans: 'faux', corr: 'Faux : toujours 0 < cos(α) < 1.' }
            ]
          },
          {
            title: 'Exercice 2 • Calculer le côté adjacent (× cos) (4 pts)', kind: 'multi',
            intro: 'Rédige sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'ABC rectangle en A, BC = 16 cm et ∠B = 60° (cos 60° = 0,5). Calcule AB exact (en cm) :', pts: 2, kind: 'num', ans: '8', unit: 'cm', corr: '16 × 0,5 = 8 cm.' },
              { lbl: 'b)', q: 'MNP rectangle en M, NP = 10 cm et ∠N = 40°. Calcule MN arrondi au dixième (en cm) :', pts: 2, kind: 'num', ans: '7.7', tol: 0.1, unit: 'cm', corr: '10 × cos(40°) ≈ 7,7 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Calculer l’hypoténuse (÷ cos) (4 pts)', kind: 'multi',
            intro: 'Attention à bien diviser par cos(α).',
            items: [
              { lbl: 'a)', q: 'RST rectangle en R, RS = 6 cm et ∠S = 60°. Calcule ST exact (en cm) :', pts: 2, kind: 'num', ans: '12', unit: 'cm', corr: '6 ÷ 0,5 = 12 cm.' },
              { lbl: 'b)', q: 'IJK rectangle en I, IJ = 8 cm et ∠J = 40°. Calcule JK arrondi au dixième (en cm) :', pts: 2, kind: 'num', ans: '10.4', tol: 0.1, unit: 'cm', corr: '8 ÷ cos(40°) ≈ 10,4 cm.' }
            ]
          },
          {
            title: 'Exercice 4 • Calculer un angle (arccos) (5 pts)', kind: 'multi',
            intro: 'Donne chaque angle arrondi au degré près (mode DEG).',
            items: [
              { lbl: 'a)', q: 'ABC rectangle en A, AB = 6 cm, BC = 10 cm. Calcule ∠B (en °) :', pts: 2.5, kind: 'num', ans: '53', tol: 1, unit: '°', corr: 'arccos(0,6) ≈ 53°.' },
              { lbl: 'b)', q: 'EFG rectangle en E, EF = 7 cm, FG = 10 cm. Calcule ∠F (en °) :', pts: 2.5, kind: 'num', ans: '46', tol: 1, unit: '°', corr: 'arccos(0,7) ≈ 46°.' }
            ]
          },
          {
            title: 'Exercice 5 • Problème d’échelle & Angle complémentaire (4 pts)', kind: 'multi',
            intro: 'Une échelle de 6 m forme un angle de 60° avec le sol horizontal.',
            items: [
              { lbl: 'a)', q: 'À quelle distance du mur (en m) est posé le pied de l’échelle ?', pts: 2, kind: 'num', ans: '3', unit: 'm', corr: '6 × cos(60°) = 3 m.' },
              { lbl: 'b)', q: 'Quel angle (en °) forme l’échelle avec le mur vertical (en haut) ?', pts: 2, kind: 'num', ans: '30', unit: '°', corr: '90° − 60° = 30°.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux questions bonus sur le lien Pythagore–Cosinus :',
          items: [
            { lbl: '1.', q: 'Dans ABC rectangle en A (AB = 6 cm, BC = 10 cm), calcule le 3ᵉ côté AC par Pythagore (en cm) :', ans: '8', unit: 'cm', corr: '√(100 − 36) = 8 cm.' },
            { lbl: '2.', q: 'Déduis-en la valeur décimale exacte de cos(∠C) = AC ÷ BC :', ans: '0.8', unit: '', corr: '8 ÷ 10 = 0,8.' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice autorisée (mode DEG)',
        exos: [
          {
            title: 'Exercice 1 • Vocabulaire & Formule CAH (3 pts)', kind: 'multi',
            intro: 'Questions de cours.',
            items: [
              { lbl: 'a)', q: 'Dans ABC rectangle en A, quel rapport donne cos(∠C) ?', pts: 1.5, kind: 'choice', choices: ['AC / BC', 'AB / BC', 'BC / AC'], ans: 'AC / BC', corr: 'Adjacent [AC] ÷ Hypoténuse [BC].' },
              { lbl: 'b)', q: 'Vrai ou Faux : la touche arccos sert à calculer une mesure d’angle.', pts: 1.5, kind: 'vf', ans: 'vrai', corr: 'Vrai.' }
            ]
          },
          {
            title: 'Exercice 2 • Côté adjacent (× cos) (4 pts)', kind: 'multi',
            intro: 'Rédige sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'EFG rectangle en E, FG = 22 cm, ∠F = 60°. Calcule EF exact (en cm) :', pts: 2, kind: 'num', ans: '11', unit: 'cm', corr: '22 × 0,5 = 11 cm.' },
              { lbl: 'b)', q: 'ABC rectangle en A, BC = 12 cm, ∠B = 35°. Calcule AB au dixième (en cm) :', pts: 2, kind: 'num', ans: '9.8', tol: 0.1, unit: 'cm', corr: '12 × cos(35°) ≈ 9,8 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Hypoténuse (÷ cos) (4 pts)', kind: 'multi',
            intro: 'Divise par cos(α).',
            items: [
              { lbl: 'a)', q: 'MNP rectangle en M, MN = 7 cm, ∠N = 60°. Calcule NP exact (en cm) :', pts: 2, kind: 'num', ans: '14', unit: 'cm', corr: '7 ÷ 0,5 = 14 cm.' },
              { lbl: 'b)', q: 'RST rectangle en R, RS = 7 cm, ∠S = 50°. Calcule ST au dixième (en cm) :', pts: 2, kind: 'num', ans: '10.9', tol: 0.1, unit: 'cm', corr: '7 ÷ cos(50°) ≈ 10,9 cm.' }
            ]
          },
          {
            title: 'Exercice 4 • Calcul d’angles (arccos) (5 pts)', kind: 'multi',
            intro: 'Arrondis au degré près.',
            items: [
              { lbl: 'a)', q: 'IJK rectangle en I, IJ = 8 cm, JK = 10 cm. Calcule ∠J (en °) :', pts: 2.5, kind: 'num', ans: '37', tol: 1, unit: '°', corr: 'arccos(0,8) ≈ 37°.' },
              { lbl: 'b)', q: 'ABC rectangle en A, AB = 5 cm, BC = 10 cm. Calcule ∠B exact (en °) :', pts: 2.5, kind: 'num', ans: '60', tol: 1, unit: '°', corr: 'arccos(0,5) = 60°.' }
            ]
          },
          {
            title: 'Exercice 5 • Câble tendu & Complémentaire (4 pts)', kind: 'multi',
            intro: 'Un câble tendu de 14 m relie un mât vertical au sol avec un angle de 60° au sol.',
            items: [
              { lbl: 'a)', q: 'Quelle est la distance au sol (en m) entre le pied du mât et l’attache du câble ?', pts: 2, kind: 'num', ans: '7', unit: 'm', corr: '14 × cos(60°) = 7 m.' },
              { lbl: 'b)', q: 'Dans un autre triangle rectangle, un angle aigu vaut 37°. Combien vaut l’autre angle aigu (en °) ?', pts: 2, kind: 'num', ans: '53', unit: '°', corr: '90° − 37° = 53°.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis trigonométrie :',
          items: [
            { lbl: '1.', q: 'Que vaut cos(0°) ?', ans: '1', unit: '', corr: 'cos(0°) = 1.' },
            { lbl: '2.', q: 'Dans un triangle isocèle ABC (AB = AC = 10 cm) dont la base BC mesure 10 cm, combien mesure chaque angle (en °) ?', ans: '60', unit: '°', corr: 'Il est équilatéral (10 = 10 = 10) → 60° (et cos 60° = 5/10 = 0,5 !).' }
          ]
        }
      }
    }
  };
})();
