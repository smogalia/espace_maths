/* ==========================================================================
 * 🏆 CONTENU APPROFONDI PILOTE (v375) — 4 CHAPITRES AU NIVEAU MANUEL DE RÉFÉRENCE
 *   1. Ch. 14 — Arithmétique (7 parties • 17 sous-compétences • 5 sections cours • D.S. A/B 22 items)
 *   2. Ch. 2  — Pythagore (6 parties • 12 sous-compétences • 4 sections cours • D.S. A/B 20 items)
 *   3. Ch. 4  — Fractions (6 parties • 14 sous-compétences • 4 sections cours • D.S. A/B 22 items)
 *   4. Ch. 5  — Calcul littéral & Équations (6 parties • 14 sous-compétences • 5 sections cours • D.S. A/B 22 items)
 * Chargé à la demande après Lots 1–3 : 0 Ko au démarrage TBI / Mobile !
 * ========================================================================== */
(function () {
  'use strict';

  const DATA = (window.PH_PREP_DS_DATA = window.PH_PREP_DS_DATA || {});

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const lcm = (a, b) => (a && b) ? Math.abs(a * b) / gcd(a, b) : 1;
  const fmtFr = (n, dec = 2) => { const p = Math.pow(10, dec); return String(Math.round(n * p) / p).replace('.', ','); };
  const fmtS = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const parS = (n) => (n < 0 ? `(−${fmtFr(Math.abs(n))})` : fmtFr(n));
  const fr = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const frPlain = (n, d) => { const g = gcd(n, d); const sn = n / g, sd = d / g; return sd === 1 ? String(sn) : `${sn}/${sd}`; };
  const frSimp = (n, d) => { const g = gcd(n, d); const sn = n / g, sd = d / g; if (sd === 1) return fmtS(sn); return (sn < 0 ? '−' : '') + fr(Math.abs(sn), sd); };
  const getDivisors = (n) => { const out = []; for (let i = 1; i * i <= n; i++) { if (n % i === 0) { out.push(i); if (i !== n / i) out.push(n / i); } } return out.sort((a, b) => a - b); };

  function svgMethodU(n) {
    const pairs = [];
    for (let i = 1; i * i <= n; i++) { if (n % i === 0) pairs.push([i, n / i]); }
    const h = 38 + pairs.length * 22;
    return `<svg viewBox="0 0 280 ${h}" class="pds-svg" role="img" aria-label="Méthode du U pour ${n}">
      <text x="140" y="18" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1e3a8a">Méthode du U : diviseurs de ${n}</text>
      ${pairs.map((pr, idx) => `
        <text x="88" y="${38 + idx * 20}" text-anchor="end" font-size="11.5" font-weight="900" fill="#15803d">${pr[0]}</text>
        <text x="140" y="${38 + idx * 20}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#64748b">× ${pr[1]} = ${n}</text>
        <text x="196" y="${38 + idx * 20}" font-size="11.5" font-weight="900" fill="#1d4ed8">${pr[1]}</text>`).join('')}
      <path d="M 62 30 L 62 ${h - 10} Q 62 ${h - 2} 140 ${h - 2} Q 222 ${h - 2} 222 ${h - 10} L 222 30" fill="none" stroke="#ea580c" stroke-width="1.8" stroke-dasharray="4,3"/>
    </svg>`;
  }

  function svgRightTri(rL, bL, cL, s1, s2, hyp, showRight = true) {
    return `<svg viewBox="0 0 310 156" class="pds-svg" role="img" aria-label="Triangle ${rL}${bL}${cL}">
      <polygon points="64,126 244,126 64,28" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.1"/>
      ${showRight ? `<rect x="64" y="113" width="13" height="13" fill="rgba(220,38,38,0.14)" stroke="#dc2626" stroke-width="2"/>` : `<text x="80" y="116" font-size="10" font-weight="900" fill="#d97706">90° ?</text>`}
      <text x="49" y="132" font-size="12.5" font-weight="900">${rL}</text>
      <text x="252" y="132" font-size="12.5" font-weight="900">${bL}</text>
      <text x="49" y="26" font-size="12.5" font-weight="900">${cL}</text>
      <text x="154" y="144" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">${s1}</text>
      <text x="58" y="80" text-anchor="end" font-size="11" font-weight="900" fill="#1d4ed8">${s2}</text>
      <text x="172" y="68" font-size="11.5" font-weight="900" fill="#dc2626">${hyp}</text>
    </svg>`;
  }

  /* ========================================================================
   * 1. CHAPITRE 14 : ARITHMÉTIQUE & NOMBRES PREMIERS (APPROFONDI)
   *    7 parties • 17 sous-compétences • Cours 5 sections • D.S. A & B (22 items / 20 pts)
   * ======================================================================== */
  DATA['arithmetique'] = {
    isDeep: true,
    retenir: 'Un nombre en divise un autre quand la division euclidienne tombe juste (reste nul). Pour un partage maximal, on cherche les diviseurs communs (méthode du U ou décomposition). Pour une répétition simultanée, on cherche les multiples communs (PPCM).',
    piege: '1 n’est PAS un nombre premier ! Attention aux faux amis : 51 = 3×17, 57 = 3×19, 87 = 3×29 et 91 = 7×13. Et ne confonds jamais « 3 est un diviseur de 9 » (VRAI) avec « 3 est un multiple de 9 » (FAUX).',
    coursSections: [
      {
        title: '1. Multiples et diviseurs',
        domain: 'Dans tout le chapitre, on ne travaille qu’avec des <strong>nombres entiers positifs</strong>.',
        boxTitle: 'Définition',
        boxHtml: '<em>a</em> et <em>b</em> sont deux nombres entiers (b ≠ 0). <em>a</em> est un <strong>multiple</strong> de <em>b</em> s’il existe un nombre entier <em>k</em> tel que <strong>a = b × k</strong>. On dit aussi que <em>b</em> (et <em>k</em>) sont des <strong>diviseurs</strong> de <em>a</em>.',
        tableHtml: `<table><tr><th colspan="2">Ces quatre phrases veulent dire exactement la même chose (pour 24 = 6 × 4) :</th></tr><tr><td>24 est un <strong>multiple</strong> de 6.</td><td>6 est un <strong>diviseur</strong> de 24.</td></tr><tr><td>24 est <strong>divisible</strong> par 6.</td><td>6 <strong>divise</strong> 24.</td></tr></table>`,
        seyesTitle: 'Exemple',
        seyesLines: ['24 = 6 × 4', '24 est un multiple de 6 et de 4.', '6 et 4 sont des diviseurs de 24.'],
        counterEx: '25 n’est pas un multiple de 4 : aucun nombre entier k ne vérifie 25 = 4 × k (car 4 × 6 = 24 et 4 × 7 = 28).',
        remarques: [
          '<strong>1</strong> est un diviseur de tous les nombres entiers.',
          'Tout nombre entier non nul est un diviseur de <strong>lui-même</strong>.',
          '<strong>0</strong> est un multiple de tous les nombres entiers (car 0 = b × 0), mais <strong>0 ne divise aucun nombre non nul</strong>.'
        ],
        trap: 'Un diviseur d’un nombre non nul est toujours PLUS PETIT ou égal à ce nombre ; un multiple non nul est toujours PLUS GRAND ou égal à ce nombre.'
      },
      {
        title: '2. Division euclidienne et reste',
        boxTitle: 'Propriété',
        boxHtml: 'Dans la division euclidienne de <em>a</em> par <em>b</em> (b ≠ 0), on a <strong>a = b × q + r</strong> avec <strong>0 ≤ r &lt; b</strong>.<br><em>b</em> divise <em>a</em> <strong>si et seulement si</strong> le reste <em>r</em> de la division euclidienne de <em>a</em> par <em>b</em> est égal à <strong>0</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '91 = 7 × 13 + 0 → Le reste est nul, donc 7 divise 91.',
          '100 = 7 × 14 + 2 → Le reste vaut 2 ≠ 0, donc 7 ne divise pas 100.'
        ],
        calcMethod: 'Avec une calculatrice standard : tape <strong>100 ÷ 7 ≈ 14,28</strong>. Le quotient est la partie entière (<strong>14</strong>). Puis calcule le reste : <strong>100 − 7 × 14 = 100 − 98 = 2</strong>. (Sur Casio Collège : touche <strong>⊢R</strong> directement !)',
        trap: 'Le reste doit TOUJOURS être strictement inférieur au diviseur ! Si tu trouves 100 = 7 × 13 + 9, c’est faux car 9 > 7.'
      },
      {
        title: '3. Critères de divisibilité',
        boxTitle: 'Reconnaître une divisibilité sans poser la division',
        boxHtml: 'Les critères par 2, 5 et 10 ne regardent que le <strong>chiffre des unités</strong> ; les critères par 3 et 9 regardent la <strong>somme des chiffres</strong>.',
        tableHtml: `<table><tr><th>Divisible par…</th><th>Critère</th><th>Exemple</th></tr><tr><td><strong>2</strong></td><td>Chiffre des unités pair (0, 2, 4, 6 ou 8)</td><td>618 (finit par 8)</td></tr><tr><td><strong>3</strong></td><td>Somme des chiffres divisible par 3</td><td>618 (6+1+8 = 15 = 3×5)</td></tr><tr><td><strong>5</strong></td><td>Chiffre des unités égal à 0 ou 5</td><td>405 et 1 270</td></tr><tr><td><strong>9</strong></td><td>Somme des chiffres divisible par 9</td><td>405 (4+0+5 = 9)</td></tr><tr><td><strong>10</strong></td><td>Chiffre des unités égal à 0</td><td>1 270</td></tr></table>`,
        counterEx: '517 n’est divisible par AUCUN des quatre (2, 3, 5, 9) : il finit par 7 (ni 2 ni 5) et 5+1+7 = 13 (ni 3 ni 9).',
        trap: 'Un multiple de 9 est toujours multiple de 3, mais la réciproque est FAUSSE (ex : 618 est divisible par 3 mais pas par 9).'
      },
      {
        title: '4. Méthode du U (Diviseurs) & Multiples communs',
        boxTitle: 'Deux méthodes visuelles infaillibles',
        boxHtml: '• <strong>Méthode du U :</strong> pour trouver TOUS les diviseurs d’un entier sans en oublier, on teste 1, 2, 3, 4… et on écrit chaque couple (d ; n÷d) en deux colonnes, jusqu’à ce que les deux colonnes se rejoignent. On lit la liste en suivant la forme d’un U !<br>• <strong>Multiples communs :</strong> on liste les premiers multiples des deux nombres dans deux lignes et on repère le <strong>plus petit multiple commun non nul (PPCM)</strong>.',
        seyesTitle: 'Exemple (Méthode du U pour 36)',
        seyesLines: [
          '1 × 36  |  2 × 18  |  3 × 12  |  4 × 9  |  6 × 6   (on s’arrête car 6 = 6 !)',
          'Diviseurs de 36 (en U) : 1 ; 2 ; 3 ; 4 ; 6 ; 9 ; 12 ; 18 ; 36.'
        ],
        brevetModel: '<strong>Partage (PGCD) :</strong> « On cherche le plus grand diviseur commun à 54 et 36 : PGCD(54 ; 36) = 18. On peut faire 18 lots contenant 54 ÷ 18 = 3 roses et 36 ÷ 18 = 2 hibiscus. »'
      },
      {
        title: '5. Nombres premiers & Décomposition en facteurs premiers',
        boxTitle: 'Définition & Théorème fondamental',
        boxHtml: 'Un entier est <strong>premier</strong> s’il possède <strong>exactement deux diviseurs</strong> : 1 et lui-même.<br><strong>Liste des nombres premiers &lt; 30 :</strong> <strong>2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29</strong>.<br>Tout entier supérieur ou égal à 2 se décompose de façon unique en produit de facteurs premiers.',
        seyesTitle: 'Exemples (Décomposition & Simplification)',
        seyesLines: [
          '120 = 2 × 60 = 2 × 2 × 30 = 2 × 2 × 2 × 15 = 2³ × 3 × 5.',
          `Simplifier ${fr(84, 60)} : 84 = 2² × 3 × 7 et 60 = 2² × 3 × 5 → on simplifie par 2² × 3 (= 12) → ${fr(7, 5)}.`
        ],
        counterEx: '2² × 3 × 10 n’est PAS une décomposition en facteurs premiers car 10 = 2 × 5 n’est pas premier !',
        remarques: ['<strong>2</strong> est le seul nombre premier pair.', 'Pour tester si 91 est premier, on teste 2, 3, 5, puis 7 : 91 = 7 × 13 → non premier !'],
        calcMethod: 'Sur Casio fx-92 Collège : tape le nombre, puis <strong>EXE</strong>, puis <strong>SHIFT + FACT (ou ᵒ ′ ″)</strong> pour vérifier ta décomposition !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Vocabulaire',
        desc: 'Multiple, diviseur, divisible, divise : lire une égalité, Vrai/Faux et reste.',
        retenir: 'a = b × k signifie : a multiple de b • a divisible par b • b diviseur de a • b divise a.',
        subSkills: [
          {
            id: 's1', label: '1. Lire une égalité',
            gen: () => {
              const b = pick([4, 6, 7, 8, 9, 12]), k = pick([5, 6, 7, 8, 9, 11]);
              const a = b * k;
              const good = `${a} est un multiple de ${b} (et ${b} divise ${a})`;
              const w1 = `${b} est un multiple de ${a}`;
              const w2 = `${a} est un diviseur de ${b}`;
              const w3 = `${a} divise ${b}`;
              const choices = [good, w1, w2, w3].sort(() => Math.random() - 0.5);
              return {
                enonce: `On donne l’égalité exacte : <strong>${a} = ${b} × ${k}</strong>.`,
                steps: [
                  { q: `Entre ${a} et ${b}, lequel est le PLUS GRAND (le multiple) ?`, aide: 'Le multiple non nul est toujours le plus grand des deux nombres.', kind: 'choice', choices: [String(a), String(b)], ans: String(a), exp: `<strong>${a}</strong> est le multiple ; <strong>${b}</strong> est le diviseur.` },
                  { q: 'Choisis l’affirmation mathématiquement EXACTE :', aide: 'Relis le tableau des 4 phrases équivalentes dans le cours.', kind: 'choice', choices, ans: good, exp: `<strong>${good}</strong>.` }
                ],
                finalQ: `Quelle affirmation découle de ${a} = ${b} × ${k} ?`,
                finalKind: 'choice', finalChoices: choices, finalAns: good,
                finalExp: `${a} = ${b} × ${k} ⇒ <strong>${good}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Vrai ou Faux (Pièges)',
            gen: () => {
              const it = pick([
                { q: '« 3 est un multiple de 9. »', ans: 'Faux', why: 'Faux ! 3 est un DIVISEUR de 9 (et c’est 9 qui est un multiple de 3).' },
                { q: '« 7 est un diviseur de 161. »', ans: 'Vrai', why: 'Vrai : 161 = 7 × 23 (reste nul).' },
                { q: '« 0 est un multiple de 15. »', ans: 'Vrai', why: 'Vrai : 0 = 15 × 0 (0 est multiple de tous les entiers).' },
                { q: '« 1 est un diviseur de 47. »', ans: 'Vrai', why: 'Vrai : 47 = 1 × 47 (1 divise tous les entiers).' },
                { q: '« 25 est un multiple de 4. »', ans: 'Faux', why: 'Faux : 25 = 4 × 6 + 1 (reste 1 ≠ 0).' },
                { q: '« 0 divise 12. »', ans: 'Faux', why: 'Faux : on ne peut JAMAIS diviser par 0 !' }
              ]);
              return {
                enonce: `Cette affirmation est-elle <strong>Vraie</strong> ou <strong>Fausse</strong> ?<br><strong>${it.q}</strong>`,
                steps: [
                  { q: 'Choisis Vrai ou Faux en justifiant mentalement :', aide: 'Vérifie qui est le plus grand (multiple) et qui divise l’autre, et pense aux cas limites 0 et 1.', kind: 'choice', choices: ['Vrai', 'Faux'], ans: it.ans, exp: it.why }
                ],
                finalQ: 'Vrai ou Faux ?',
                finalKind: 'choice', finalChoices: ['Vrai', 'Faux'], finalAns: it.ans,
                finalExp: it.why
              };
            }
          },
          {
            id: 's3', label: '3. Reste de division',
            gen: () => {
              const b = pick([7, 8, 9, 11, 13]), q = pick([11, 13, 14, 17, 23]), r = pick([0, 2, 3, 4, 5]);
              const a = b * q + r;
              return {
                enonce: `On effectue la <strong>division euclidienne de ${a} par ${b}</strong>.`,
                steps: [
                  { q: `Quel est le <strong>quotient entier q</strong> ?`, aide: `Avec ${a} ÷ ${b}, garde uniquement la partie entière.`, kind: 'num', ans: String(q), exp: `Quotient q = <strong>${q}</strong> (${b} × ${q} = ${b * q}).` },
                  { q: `Calcule le <strong>reste r = ${a} − ${b} × ${q}</strong> :`, aide: `Calcule ${a} − ${b * q}.`, kind: 'num', ans: String(r), exp: `r = <strong>${r}</strong> (${a} = ${b} × ${q} + ${r}).` },
                  { q: `Donc ${b} divise-t-il ${a} ?`, aide: 'Divisible ⇔ reste nul (r = 0).', kind: 'choice', choices: ['Oui', 'Non'], ans: r === 0 ? 'Oui' : 'Non', exp: r === 0 ? 'Reste nul → <strong>Oui</strong>.' : `Reste ${r} ≠ 0 → <strong>Non</strong>.` }
                ],
                finalQ: `Reste r de ${a} ÷ ${b} :`,
                finalKind: 'num', finalAns: String(r),
                finalExp: `${a} = ${b} × ${q} + <strong>${r}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 2, title: '2. Critères de divisibilité',
        desc: 'Divisible par 2, 5, 10 avec le chiffre des unités ; par 3 et 9 avec la somme des chiffres.',
        retenir: 'Unités : 2, 5, 10 • Somme des chiffres : 3 et 9 (et attention au cas « aucun » !).',
        subSkills: [
          {
            id: 's1', label: '1. Par 2, 5 et 10',
            gen: () => {
              const n = pick([1270, 405, 618, 517, 830, 945, 314]);
              const u = n % 10;
              const d2 = n % 2 === 0, d5 = n % 5 === 0, d10 = n % 10 === 0;
              const ans = d10 ? '2, 5 et 10' : (d5 ? '5 uniquement' : (d2 ? '2 uniquement' : 'Aucun des trois'));
              const choices = ['2, 5 et 10', '5 uniquement', '2 uniquement', 'Aucun des trois'];
              return {
                enonce: `Parmi <strong>2, 5 et 10</strong>, par lesquels le nombre <strong>${n}</strong> est-il divisible ?`,
                steps: [
                  { q: `Quel est le <strong>chiffre des unités</strong> de ${n} ?`, aide: 'C’est le dernier chiffre tout à droite.', kind: 'num', ans: String(u), exp: `Chiffre des unités = <strong>${u}</strong>.` },
                  { q: 'Déduis-en quels nombres parmi 2, 5 et 10 divisent ' + n + ' :', aide: '0 → 2, 5 et 10 • 5 → 5 seul • 2,4,6,8 → 2 seul • 1,3,7,9 → aucun.', kind: 'choice', choices, ans, exp: `Finit par ${u} → <strong>${ans}</strong>.` }
                ],
                finalQ: `Diviseurs de ${n} parmi 2, 5 et 10 :`,
                finalKind: 'choice', finalChoices: choices, finalAns: ans,
                finalExp: `${n} finit par ${u} → <strong>${ans}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Par 3 et 9',
            gen: () => {
              const n = pick([405, 618, 517, 738, 525, 431, 834]);
              const sumD = String(n).split('').reduce((s, c) => s + Number(c), 0);
              const d3 = n % 3 === 0, d9 = n % 9 === 0;
              const ans = d9 ? 'Par 3 ET par 9' : (d3 ? 'Par 3 mais PAS par 9' : 'Ni par 3 ni par 9');
              const choices = ['Par 3 ET par 9', 'Par 3 mais PAS par 9', 'Ni par 3 ni par 9'];
              return {
                enonce: `Le nombre <strong>${n}</strong> est-il divisible par <strong>3</strong> et/ou par <strong>9</strong> ?`,
                steps: [
                  { q: `Calcule la <strong>somme des chiffres</strong> de ${n} :`, aide: `Additionne ${String(n).split('').join(' + ')}.`, kind: 'num', ans: String(sumD), exp: `Somme des chiffres = <strong>${sumD}</strong>.` },
                  { q: 'Déduis-en la divisibilité par 3 et par 9 :', aide: `${sumD} est-il dans la table de 9 ? Sinon dans celle de 3 ?`, kind: 'choice', choices, ans, exp: `Somme = ${sumD} → <strong>${ans}</strong>.` }
                ],
                finalQ: `Divisibilité de ${n} par 3 et 9 :`,
                finalKind: 'choice', finalChoices: choices, finalAns: ans,
                finalExp: `Somme des chiffres = ${sumD} → <strong>${ans}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 3, title: '3. Méthode du U',
        desc: 'Trouver tous les diviseurs d’un nombre sans en oublier, puis les diviseurs communs.',
        retenir: 'Écrire les paires d × (n÷d) en deux colonnes jusqu’à croisement, puis lire en U.',
        subSkills: [
          {
            id: 's1', label: '1. Liste des diviseurs (U)',
            gen: () => {
              const n = pick([18, 20, 24, 28, 30, 36]);
              const divs = getDivisors(n);
              return {
                enonce: `Utilise la <strong>méthode du U</strong> pour trouver <strong>tous les diviseurs de ${n}</strong>.`,
                svg: svgMethodU(n),
                steps: [
                  { q: `Combien de <strong>diviseurs</strong> possède ${n} au total ?`, aide: 'Compte tous les nombres distincts sur les deux côtés du U.', kind: 'num', ans: String(divs.length), exp: `${n} possède <strong>${divs.length} diviseurs</strong>.` },
                  { q: `Écris la liste complète des diviseurs de ${n} (séparés par ; ) :`, aide: 'Lis la colonne gauche de haut en bas, puis la colonne droite de bas en haut !', kind: 'list', ans: divs, placeholder: 'Ex : 1 ; 2 ; 3 ; 6', exp: `Diviseurs de ${n} : <strong>${divs.join(' ; ')}</strong>.` }
                ],
                finalQ: `Liste de TOUS les diviseurs de ${n} (séparés par ; ) :`,
                finalKind: 'list', finalAns: divs, finalPlaceholder: 'Ex : 1 ; 2 ; 3 ; 6',
                finalExp: `Diviseurs de ${n} : <strong>${divs.join(' ; ')}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Diviseurs communs & PGCD',
            gen: () => {
              const pr = pick([[24, 36], [18, 30], [28, 42], [32, 48], [30, 45]]);
              const d1 = getDivisors(pr[0]), d2 = getDivisors(pr[1]);
              const comm = d1.filter(x => d2.includes(x));
              const pg = comm[comm.length - 1];
              return {
                enonce: `On donne les diviseurs de <strong>${pr[0]}</strong> (${d1.join(' ; ')}) et de <strong>${pr[1]}</strong> (${d2.join(' ; ')}).`,
                steps: [
                  { q: `Écris la liste de tous les <strong>diviseurs communs</strong> à ${pr[0]} et ${pr[1]} (séparés par ; ) :`, aide: 'Garde uniquement les nombres présents dans les DEUX listes.', kind: 'list', ans: comm, placeholder: 'Ex : 1 ; 2 ; 3 ; 6', exp: `Diviseurs communs : <strong>${comm.join(' ; ')}</strong>.` },
                  { q: `Quel est le <strong>plus grand diviseur commun</strong> PGCD(${pr[0]} ; ${pr[1]}) ?`, aide: 'C’est le plus grand nombre de la liste commune.', kind: 'num', ans: String(pg), exp: `PGCD(${pr[0]} ; ${pr[1]}) = <strong>${pg}</strong>.` }
                ],
                finalQ: `PGCD(${pr[0]} ; ${pr[1]}) :`,
                finalKind: 'num', finalAns: String(pg),
                finalExp: `Diviseurs communs : {${comm.join(' ; ')}} → PGCD = <strong>${pg}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Multiples communs',
        desc: 'Écrire les multiples dans un tableau et trouver le plus petit multiple commun (PPCM).',
        retenir: 'Lister les multiples du plus grand nombre jusqu’à tomber sur un multiple du plus petit.',
        subSkills: [
          {
            id: 's1', label: '1. Trouver le PPCM',
            gen: () => {
              const pr = pick([[6, 8], [8, 12], [10, 15], [12, 18], [9, 12], [14, 21]]);
              const L = lcm(pr[0], pr[1]);
              const m1 = Array.from({ length: 6 }, (_, i) => pr[0] * (i + 1));
              const m2 = Array.from({ length: 5 }, (_, i) => pr[1] * (i + 1));
              return {
                enonce: `Cherche le <strong>plus petit multiple commun non nul</strong> (PPCM) de <strong>${pr[0]}</strong> et <strong>${pr[1]}</strong>.`,
                steps: [
                  { q: `Écris les 4 premiers multiples non nuls de <strong>${pr[1]}</strong> (séparés par ; ) :`, aide: `Calcule ${pr[1]}×1, ${pr[1]}×2, ${pr[1]}×3, ${pr[1]}×4.`, kind: 'list', ans: m2.slice(0, 4), placeholder: `Ex : ${pr[1]} ; ${2 * pr[1]} ; …`, exp: `Multiples de ${pr[1]} : <strong>${m2.slice(0, 4).join(' ; ')}</strong>.` },
                  { q: `Parmi ces multiples, quel est le <strong>plus petit</strong> qui est aussi dans la table de ${pr[0]} ?`, aide: `Teste ${m2.slice(0, 4).join(', ')} pour voir lequel est divisible par ${pr[0]}.`, kind: 'num', ans: String(L), exp: `PPCM(${pr[0]} ; ${pr[1]}) = <strong>${L}</strong> (car ${L} = ${pr[0]}×${L / pr[0]} = ${pr[1]}×${L / pr[1]}).` }
                ],
                finalQ: `PPCM(${pr[0]} ; ${pr[1]}) :`,
                finalKind: 'num', finalAns: String(L),
                finalExp: `Multiples de ${pr[0]} : ${m1.join(' ; ')} • de ${pr[1]} : ${m2.join(' ; ')} → PPCM = <strong>${L}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Problèmes',
        desc: 'Partage (PGCD), boîtes à remplir (division euclidienne) et rendez-vous (PPCM).',
        retenir: 'Boîtes à remplir → division euclidienne (penser à +1 boîte s’il reste des objets !). Lots identiques → PGCD. Rendez-vous → PPCM.',
        subSkills: [
          {
            id: 's1', label: '1. Boîtes à remplir',
            retenir: 'Si le reste r > 0, il faut une boîte SUPPLÉMENTAIRE (q + 1) pour ranger les r objets restants !',
            gen: () => {
              const cap = pick([12, 15, 16, 18, 24]);
              const q = pick([9, 11, 12, 14]);
              const r = pick([4, 5, 6, 7, 9]);
              const tot = cap * q + r;
              const boxes = q + 1;
              return {
                enonce: `Un pâtissier doit ranger <strong>${tot} macarons</strong> dans des boîtes contenant chacune <strong>${cap} macarons</strong>. Combien de boîtes au minimum doit-il acheter pour TOUS les ranger ?`,
                steps: [
                  { q: `Effectue la division euclidienne de ${tot} par ${cap}. Combien de boîtes seront <strong>complètement pleines</strong> (quotient q) ?`, aide: `Partie entière de ${tot} ÷ ${cap}.`, kind: 'num', ans: String(q), unit: 'boîtes', exp: `${tot} = ${cap} × ${q} + ${r} → <strong>${q} boîtes pleines</strong>.` },
                  { q: `Combien de macarons <strong>restent</strong> (reste r) ?`, aide: `Calcule ${tot} − ${cap} × ${q}.`, kind: 'num', ans: String(r), exp: `Il reste <strong>${r} macarons</strong>.` },
                  { q: `Combien de boîtes faut-il acheter <strong>au total</strong> pour ranger TOUS les macarons ?`, aide: `Il faut 1 boîte de plus pour les ${r} macarons restants !`, kind: 'num', ans: String(boxes), unit: 'boîtes', exp: `${q} + 1 = <strong>${boxes} boîtes</strong> (la dernière contiendra ${r} macarons).` }
                ],
                finalQ: 'Nombre minimal de boîtes nécessaires :',
                finalKind: 'num', finalAns: String(boxes), finalUnit: 'boîtes',
                finalTraps: [{ match: String(q), msg: `⚠️ ${q} boîtes ne suffisent pas : il resterait ${r} macarons sans boîte ! Il faut ${q} + 1 = ${boxes} boîtes.` }],
                finalExp: `${tot} = ${cap} × ${q} + ${r} → il faut <strong>${boxes} boîtes</strong> (et il manque ${cap - r} macarons pour remplir la dernière).`
              };
            }
          },
          {
            id: 's2', label: '2. Partage (PGCD)',
            gen: () => {
              const sc = pick([
                { a: 54, b: 36, g: 18, la: 'roses', lb: 'hibiscus' },
                { a: 48, b: 36, g: 12, la: 'samoussas', lb: 'bonbons piment' },
                { a: 84, b: 60, g: 12, la: 'billes bleues', lb: 'billes rouges' },
                { a: 75, b: 45, g: 15, la: 'bonbons', lb: 'chocolats' }
              ]);
              return {
                enonce: `On veut répartir <strong>${sc.a} ${sc.la}</strong> et <strong>${sc.b} ${sc.lb}</strong> dans le plus grand nombre possible de sachets identiques sans reste.`,
                steps: [
                  { q: `Calcule <strong>PGCD(${sc.a} ; ${sc.b})</strong> (nombre maximal de sachets) :`, aide: `Plus grand diviseur commun à ${sc.a} et ${sc.b}.`, kind: 'num', ans: String(sc.g), unit: 'sachets', exp: `PGCD = <strong>${sc.g} sachets</strong>.` },
                  { q: `Combien y aura-t-il de ${sc.la} dans chaque sachet (${sc.a} ÷ ${sc.g}) ?`, aide: `Divise ${sc.a} par ${sc.g}.`, kind: 'num', ans: String(sc.a / sc.g), exp: `<strong>${sc.a / sc.g} ${sc.la}</strong> (et ${sc.b / sc.g} ${sc.lb}) par sachet.` }
                ],
                finalQ: 'Nombre maximal de sachets identiques :',
                finalKind: 'num', finalAns: String(sc.g), finalUnit: 'sachets',
                finalExp: `PGCD(${sc.a} ; ${sc.b}) = <strong>${sc.g} sachets</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Rendez-vous / Engrenages',
            gen: () => {
              const sc = pick([
                { ctx: 'Un bus A passe toutes les <strong>12 min</strong> et un bus B toutes les <strong>18 min</strong>. Ils partent ensemble à 8 h 00. Au bout de combien de <strong>minutes</strong> repartent-ils ensemble ?', a: 12, b: 18, ans: 36, u: 'min' },
                { ctx: 'Deux phares clignotent toutes les <strong>10 s</strong> et toutes les <strong>15 s</strong>. Au bout de combien de <strong>secondes</strong> clignotent-ils de nouveau ensemble ?', a: 10, b: 15, ans: 30, u: 's' },
                { ctx: 'Léo va à la piscine tous les <strong>6 jours</strong> et Maya tous les <strong>8 jours</strong>. Dans combien de <strong>jours</strong> s’y retrouvent-ils ?', a: 6, b: 8, ans: 24, u: 'jours' }
              ]);
              return {
                enonce: sc.ctx,
                steps: [
                  { q: `Quel outil utilises-tu pour un retour simultané (${sc.a} et ${sc.b}) ?`, aide: 'On cherche le premier multiple commun.', kind: 'choice', choices: ['PPCM (plus petit multiple commun)', 'PGCD (plus grand diviseur commun)'], ans: 'PPCM (plus petit multiple commun)', exp: 'Retour simultané → <strong>PPCM</strong>.' },
                  { q: `Calcule <strong>PPCM(${sc.a} ; ${sc.b})</strong> (en ${sc.u}) :`, aide: `Multiples de ${sc.b} : ${sc.b}, ${2 * sc.b}, ${3 * sc.b}…`, kind: 'num', ans: String(sc.ans), unit: sc.u, exp: `PPCM(${sc.a} ; ${sc.b}) = <strong>${sc.ans} ${sc.u}</strong>.` }
                ],
                finalQ: `Réponse (en ${sc.u}) :`,
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: sc.u,
                finalExp: `PPCM(${sc.a} ; ${sc.b}) = <strong>${sc.ans} ${sc.u}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p6', courseIdx: 4, title: '6. Nombres premiers',
        desc: 'Connaître la liste < 30 et tester si un nombre est premier (pièges 51, 57, 87, 91).',
        retenir: 'Premiers < 30 : 2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29. (1 n’est PAS premier !).',
        subSkills: [
          {
            id: 's1', label: '1. Tester un nombre (pièges)',
            gen: () => {
              const it = pick([
                { n: 51, ok: false, why: '5 + 1 = 6 → divisible par 3 : 51 = 3 × 17.' },
                { n: 57, ok: false, why: '5 + 7 = 12 → divisible par 3 : 57 = 3 × 19.' },
                { n: 87, ok: false, why: '8 + 7 = 15 → divisible par 3 : 87 = 3 × 29.' },
                { n: 91, ok: false, why: 'Piège célèbre : 91 = 7 × 13 !' },
                { n: 1,  ok: false, why: '1 n’a qu’UN seul diviseur (il en faut exactement DEUX).' },
                { n: 29, ok: true,  why: 'Divisible ni par 2, ni 3, ni 5 → 29 est premier.' },
                { n: 37, ok: true,  why: 'Divisible ni par 2, ni 3, ni 5 → 37 est premier.' },
                { n: 43, ok: true,  why: 'Divisible ni par 2, ni 3, ni 5 → 43 est premier.' }
              ]);
              return {
                enonce: `Le nombre <strong>${it.n}</strong> est-il un <strong>nombre premier</strong> ?`,
                steps: [
                  { q: 'Verdict pour ' + it.n + ' :', aide: 'Teste les diviseurs premiers 2, 3, 5, 7 (et vérifie que n ≥ 2).', kind: 'choice', choices: ['Oui, il est premier', 'Non, il n’est pas premier'], ans: it.ok ? 'Oui, il est premier' : 'Non, il n’est pas premier', exp: it.why }
                ],
                finalQ: `${it.n} est-il premier ?`,
                finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: it.ok ? 'Oui' : 'Non',
                finalExp: `<strong>${it.ok ? 'Oui' : 'Non'}</strong> — ${it.why}`
              };
            }
          },
          {
            id: 's2', label: '2. Liste des premiers',
            gen: () => {
              const sc = pick([
                { q: 'Donne la liste des nombres premiers <strong>inférieurs à 20</strong> (séparés par ; ) :', ans: [2, 3, 5, 7, 11, 13, 17, 19] },
                { q: 'Donne la liste des nombres premiers <strong>compris entre 10 et 30</strong> (séparés par ; ) :', ans: [11, 13, 17, 19, 23, 29] }
              ]);
              return {
                enonce: sc.q,
                steps: [
                  { q: 'Saisis la liste exacte (attention : 1 et 15 ne sont PAS premiers !) :', aide: 'Sépare les nombres par des points-virgules (ex : 2 ; 3 ; 5 ; 7…).', kind: 'list', ans: sc.ans, placeholder: 'Ex : 2 ; 3 ; 5 ; 7', exp: `Liste exacte : <strong>${sc.ans.join(' ; ')}</strong>.` }
                ],
                finalQ: 'Liste exacte :',
                finalKind: 'list', finalAns: sc.ans, finalPlaceholder: 'Ex : 2 ; 3 ; 5 ; 7',
                finalExp: `<strong>${sc.ans.join(' ; ')}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p7', courseIdx: 4, title: '7. Décomposition',
        desc: 'Décomposer en produit de facteurs premiers et rendre une fraction irréductible.',
        retenir: 'Diviser successivement par 2, 3, 5, 7… puis barrer les facteurs communs dans la fraction.',
        subSkills: [
          {
            id: 's1', label: '1. Facteurs premiers',
            gen: () => {
              const sc = pick([
                { n: 60, good: '2² × 3 × 5', w1: '4 × 15', w2: '2 × 3 × 10', p2: 2 },
                { n: 90, good: '2 × 3² × 5', w1: '9 × 10', w2: '2² × 3 × 5', p2: 1 },
                { n: 120, good: '2³ × 3 × 5', w1: '10 × 12', w2: '2² × 3 × 10', p2: 3 },
                { n: 180, good: '2² × 3² × 5', w1: '10 × 18', w2: '4 × 9 × 5', p2: 2 },
                { n: 84, good: '2² × 3 × 7', w1: '4 × 21', w2: '2 × 6 × 7', p2: 2 }
              ]);
              const choices = [sc.good, sc.w1, sc.w2].sort(() => Math.random() - 0.5);
              return {
                enonce: `Décompose <strong>${sc.n}</strong> en produit de <strong>facteurs premiers</strong>.`,
                steps: [
                  { q: `Combien de fois peut-on diviser ${sc.n} par 2 d’affilée ?`, aide: `Divise ${sc.n} par 2 tant que le résultat est pair.`, kind: 'num', ans: String(sc.p2), exp: `Facteur 2<sup>${sc.p2}</sup>.` },
                  { q: 'Choisis la décomposition valide (uniquement des nombres premiers) :', aide: 'Élimine toute proposition contenant 4, 6, 9, 10 ou 12.', kind: 'choice', choices, ans: sc.good, exp: `${sc.n} = <strong>${sc.good}</strong>.` }
                ],
                finalQ: `Décomposition de ${sc.n} :`,
                finalKind: 'choice', finalChoices: choices, finalAns: sc.good,
                finalExp: `${sc.n} = <strong>${sc.good}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Fraction irréductible',
            gen: () => {
              const sc = pick([
                { n: 84, d: 60, g: 12, simp: '7/5' }, { n: 90, d: 120, g: 30, simp: '3/4' },
                { n: 72, d: 48, g: 24, simp: '3/2' }, { n: 105, d: 70, g: 35, simp: '3/2' }
              ]);
              return {
                enonce: `À l’aide des décompositions en facteurs premiers, rends irréductible la fraction ${fr(sc.n, sc.d)} :`,
                steps: [
                  { q: `Quel est le plus grand facteur commun PGCD(${sc.n} ; ${sc.d}) ?`, aide: 'Multiplie tous les facteurs premiers communs aux deux décompositions.', kind: 'num', ans: String(sc.g), exp: `PGCD(${sc.n} ; ${sc.d}) = <strong>${sc.g}</strong>.` },
                  { q: `Simplifie ${fr(sc.n, sc.d)} par ${sc.g} (forme <strong>a/b</strong>) :`, aide: `${sc.n}÷${sc.g} sur ${sc.d}÷${sc.g}.`, kind: 'num', ans: sc.simp, exp: `${fr(sc.n, sc.d)} = <strong>${frSimp(sc.n, sc.d)}</strong>.` }
                ],
                finalQ: `Forme irréductible de ${fr(sc.n, sc.d)} (a/b) :`,
                finalKind: 'num', finalAns: sc.simp,
                finalExp: `On divise haut et bas par ${sc.g} → <strong>${frSimp(sc.n, sc.d)}</strong>.`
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
          { title: 'Exercice 1 • Question de cours (2 pts)', pts: 2, kind: 'list', q: 'Donne la liste de tous les <strong>nombres premiers inférieurs à 30</strong> (séparés par des points-virgules).', ans: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29], placeholder: 'Ex : 2 ; 3 ; 5 ; …', corr: '2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29 (10 nombres ; 1 n’est pas premier).' },
          {
            title: 'Exercice 2 • Divisions euclidiennes (2 pts)', kind: 'multi',
            intro: 'Pose et effectue sur ta feuille les divisions euclidiennes suivantes. Donne le quotient et le reste.',
            items: [
              { lbl: 'a)', q: '437 ÷ 8', pts: 1, kind: 'qr', ansQ: '54', ansR: '5', corr: '437 = 8 × 54 + 5 (quotient 54, reste 5).' },
              { lbl: 'b)', q: '965 ÷ 13', pts: 1, kind: 'qr', ansQ: '74', ansR: '3', corr: '965 = 13 × 74 + 3 (quotient 74, reste 3).' }
            ]
          },
          {
            title: 'Exercice 3 • Critères de divisibilité (2 pts)', kind: 'multi',
            intro: 'Pour chaque nombre, coche tous les nombres parmi 2, 3, 5 et 9 qui le divisent (ou « aucun des quatre »).',
            items: [
              { lbl: 'a)', q: '618 est divisible par…', pts: 0.5, kind: 'checks', choices: ['2', '3', '5', '9', 'aucun des quatre'], ans: ['2', '3'], corr: 'Pair (÷2), 6+1+8=15 (÷3, pas ÷9).' },
              { lbl: 'b)', q: '405 est divisible par…', pts: 0.5, kind: 'checks', choices: ['2', '3', '5', '9', 'aucun des quatre'], ans: ['3', '5', '9'], corr: 'Finit par 5 (÷5), 4+0+5=9 (÷3 et ÷9).' },
              { lbl: 'c)', q: '1 270 est divisible par…', pts: 0.5, kind: 'checks', choices: ['2', '3', '5', '9', 'aucun des quatre'], ans: ['2', '5'], corr: 'Finit par 0 (÷2 et ÷5), 1+2+7=10 (ni 3 ni 9).' },
              { lbl: 'd)', q: '517 est divisible par…', pts: 0.5, kind: 'checks', choices: ['2', '3', '5', '9', 'aucun des quatre'], ans: ['aucun des quatre'], corr: 'Finit par 7, 5+1+7=13 → aucun des quatre !' }
            ]
          },
          {
            title: 'Exercice 4 • Distinguer multiple et diviseur (3 pts)', kind: 'multi',
            intro: 'Réponds par oui ou non et justifie chaque réponse sur ta feuille.',
            items: [
              { lbl: 'a)', q: '3 est-il un multiple de 9 ?', pts: 0.75, kind: 'yn', ans: 'non', corr: 'Non : 3 est un diviseur de 9, pas un multiple.' },
              { lbl: 'b)', q: '7 est-il un diviseur de 161 ?', pts: 0.75, kind: 'yn', ans: 'oui', corr: 'Oui : 161 = 7 × 23.' },
              { lbl: 'c)', q: '91 est-il un nombre premier ?', pts: 0.75, kind: 'yn', ans: 'non', corr: 'Non : 91 = 7 × 13.' },
              { lbl: 'd)', q: '0 est-il un multiple de 14 ?', pts: 0.75, kind: 'yn', ans: 'oui', corr: 'Oui : 0 = 14 × 0.' }
            ]
          },
          {
            title: 'Exercice 5 • Méthode du U & Décomposition (4 pts)', kind: 'multi',
            intro: 'Rédige sur ta feuille la méthode du U puis la décomposition en facteurs premiers.',
            items: [
              { lbl: 'a)', q: 'Donne la liste de TOUS les diviseurs de 36 (séparés par ; ) :', pts: 1.5, kind: 'list', ans: [1, 2, 3, 4, 6, 9, 12, 18, 36], corr: '1 ; 2 ; 3 ; 4 ; 6 ; 9 ; 12 ; 18 ; 36.' },
              { lbl: 'b)', q: 'Choisis la décomposition de 120 en facteurs premiers :', pts: 1, kind: 'choice', choices: ['2³ × 3 × 5', '10 × 12', '2² × 3 × 10'], ans: '2³ × 3 × 5', corr: '120 = 2³ × 3 × 5.' },
              { lbl: 'c)', q: `Simplifie au maximum la fraction ${fr(84, 60)} (forme a/b) :`, pts: 1.5, kind: 'num', ans: '7/5', corr: '84/60 = (12×7)/(12×5) = 7/5.' }
            ]
          },
          {
            title: 'Exercice 6 • Problème de partage & Boîtes à remplir (4 pts)', kind: 'multi',
            intro: 'Justifie clairement chaque étape sur ta copie.',
            items: [
              { lbl: 'a)', q: 'Un fleuriste a 54 roses et 36 hibiscus. Combien de bouquets identiques AU MAXIMUM peut-il réaliser sans reste ?', pts: 1.5, kind: 'num', ans: '18', unit: 'bouquets', corr: 'PGCD(54 ; 36) = 18 bouquets.' },
              { lbl: 'b)', q: 'Combien y aura-t-il de roses dans chaque bouquet ?', pts: 1, kind: 'num', ans: '3', unit: 'roses', corr: '54 ÷ 18 = 3 roses (et 2 hibiscus).' },
              { lbl: 'c)', q: 'On range 175 œufs dans des boîtes de 12. Combien de boîtes au minimum faut-il pour TOUS les ranger ?', pts: 1.5, kind: 'num', ans: '15', unit: 'boîtes', corr: '175 = 12 × 14 + 7 → 14 + 1 = 15 boîtes.' }
            ]
          },
          {
            title: 'Exercice 7 • Engrenages & Multiples communs (3 pts)', kind: 'multi',
            intro: 'Une roue A de 10 dents entraîne une roue B de 15 dents.',
            items: [
              { lbl: 'a)', q: 'Quel est le plus petit multiple commun PPCM(10 ; 15) ?', pts: 1.5, kind: 'num', ans: '30', unit: 'dents', corr: 'PPCM(10 ; 15) = 30 dents.' },
              { lbl: 'b)', q: 'Au bout de combien de tours de la roue A reviennent-elles ensemble au départ ?', pts: 1.5, kind: 'num', ans: '3', unit: 'tours', corr: '30 ÷ 10 = 3 tours de A (et 2 tours de B).' }
            ]
          }
        ],
        defi: {
          intro: 'Deux énigmes d’arithmétique à résoudre sur ta feuille :',
          items: [
            { lbl: '1.', q: 'Quel est le plus petit entier supérieur à 50 qui est divisible à la fois par 3, par 4 et par 5 ?', ans: '60', unit: '', corr: 'PPCM(3 ; 4 ; 5) = 60.' },
            { lbl: '2.', q: 'Je suis un nombre compris entre 40 et 60. Quand on me divise par 7, il reste 2 ; quand on me divise par 5, il reste 1. Qui suis-je ?', ans: '51', unit: '', corr: 'Multiples de 7 + 2 entre 40 et 60 : 44, 51, 58. Seul 51 = 5×10 + 1 donne reste 1 par 5 !' }
          ]
        }
      },
      B: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Exercice 1 • Question de cours (2 pts)', pts: 2, kind: 'list', q: 'Donne la liste de tous les <strong>nombres premiers compris entre 10 et 40</strong> (séparés par ; ).', ans: [11, 13, 17, 19, 23, 29, 31, 37], placeholder: 'Ex : 11 ; 13 ; …', corr: '11 ; 13 ; 17 ; 19 ; 23 ; 29 ; 31 ; 37.' },
          {
            title: 'Exercice 2 • Divisions euclidiennes (2 pts)', kind: 'multi',
            intro: 'Pose et effectue sur ta feuille puis saisis le quotient et le reste.',
            items: [
              { lbl: 'a)', q: '523 ÷ 7', pts: 1, kind: 'qr', ansQ: '74', ansR: '5', corr: '523 = 7 × 74 + 5.' },
              { lbl: 'b)', q: '842 ÷ 11', pts: 1, kind: 'qr', ansQ: '76', ansR: '6', corr: '842 = 11 × 76 + 6.' }
            ]
          },
          {
            title: 'Exercice 3 • Critères de divisibilité (2 pts)', kind: 'multi',
            intro: 'Coche tous les diviseurs parmi 2, 3, 5 et 9 (ou « aucun des quatre »).',
            items: [
              { lbl: 'a)', q: '738 est divisible par…', pts: 0.5, kind: 'checks', choices: ['2', '3', '5', '9', 'aucun des quatre'], ans: ['2', '3', '9'], corr: 'Pair (÷2), 7+3+8=18 (÷3 et ÷9).' },
              { lbl: 'b)', q: '525 est divisible par…', pts: 0.5, kind: 'checks', choices: ['2', '3', '5', '9', 'aucun des quatre'], ans: ['3', '5'], corr: 'Finit par 5 (÷5), 5+2+5=12 (÷3, pas ÷9).' },
              { lbl: 'c)', q: '431 est divisible par…', pts: 0.5, kind: 'checks', choices: ['2', '3', '5', '9', 'aucun des quatre'], ans: ['aucun des quatre'], corr: 'Finit par 1, 4+3+1=8 → aucun des quatre !' },
              { lbl: 'd)', q: '1 890 est divisible par…', pts: 0.5, kind: 'checks', choices: ['2', '3', '5', '9', 'aucun des quatre'], ans: ['2', '3', '5', '9'], corr: 'Finit par 0 (÷2 et ÷5) et 1+8+9=18 (÷3 et ÷9).' }
            ]
          },
          {
            title: 'Exercice 4 • Vocabulaire & Cas limites (3 pts)', kind: 'multi',
            intro: 'Réponds par oui ou non et justifie sur ta feuille.',
            items: [
              { lbl: 'a)', q: '7 divise-t-il 182 ?', pts: 0.75, kind: 'yn', ans: 'oui', corr: 'Oui : 182 = 7 × 26.' },
              { lbl: 'b)', q: '57 est-il un nombre premier ?', pts: 0.75, kind: 'yn', ans: 'non', corr: 'Non : 5+7=12 → 57 = 3 × 19.' },
              { lbl: 'c)', q: '1 est-il un nombre premier ?', pts: 0.75, kind: 'yn', ans: 'non', corr: 'Non : 1 n’a qu’un seul diviseur.' },
              { lbl: 'd)', q: '1 divise-t-il 99 ?', pts: 0.75, kind: 'yn', ans: 'oui', corr: 'Oui : 1 divise tous les entiers.' }
            ]
          },
          {
            title: 'Exercice 5 • Méthode du U & Décomposition (4 pts)', kind: 'multi',
            intro: 'Utilise la méthode du U puis la décomposition en facteurs premiers.',
            items: [
              { lbl: 'a)', q: 'Donne la liste de TOUS les diviseurs de 28 (séparés par ; ) :', pts: 1.5, kind: 'list', ans: [1, 2, 4, 7, 14, 28], corr: '1 ; 2 ; 4 ; 7 ; 14 ; 28.' },
              { lbl: 'b)', q: 'Choisis la décomposition de 180 en facteurs premiers :', pts: 1, kind: 'choice', choices: ['2² × 3² × 5', '10 × 18', '4 × 9 × 5'], ans: '2² × 3² × 5', corr: '180 = 2² × 3² × 5.' },
              { lbl: 'c)', q: `Simplifie au maximum ${fr(90, 120)} (forme a/b) :`, pts: 1.5, kind: 'num', ans: '3/4', corr: 'On divise par 30 → 3/4.' }
            ]
          },
          {
            title: 'Exercice 6 • Partage & Boîtes à remplir (4 pts)', kind: 'multi',
            intro: 'Rédige soigneusement tes réponses.',
            items: [
              { lbl: 'a)', q: 'On répartit 84 billes bleues et 60 rouges dans un maximum de paquets identiques. Combien de paquets ?', pts: 1.5, kind: 'num', ans: '12', unit: 'paquets', corr: 'PGCD(84 ; 60) = 12 paquets.' },
              { lbl: 'b)', q: 'Combien de billes bleues y aura-t-il par paquet ?', pts: 1, kind: 'num', ans: '7', unit: 'billes', corr: '84 ÷ 12 = 7 billes bleues (et 5 rouges).' },
              { lbl: 'c)', q: 'On range 230 livres dans des cartons de 16 livres. Combien de cartons au minimum faut-il ?', pts: 1.5, kind: 'num', ans: '15', unit: 'boîtes', corr: '230 = 16 × 14 + 6 → 14 + 1 = 15 cartons.' }
            ]
          },
          {
            title: 'Exercice 7 • Rendez-vous de bus (3 pts)', kind: 'multi',
            intro: 'Un bus A passe toutes les 12 min et un bus B toutes les 18 min.',
            items: [
              { lbl: 'a)', q: 'Calcule PPCM(12 ; 18) :', pts: 1.5, kind: 'num', ans: '36', unit: 'min', corr: 'PPCM(12 ; 18) = 36 min.' },
              { lbl: 'b)', q: 'Combien de passages le bus A a-t-il effectués en 36 min ?', pts: 1.5, kind: 'num', ans: '3', unit: 'tours', corr: '36 ÷ 12 = 3 passages.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis sans calculatrice :',
          items: [
            { lbl: '1.', q: 'Quel est le seul nombre premier qui soit pair ?', ans: '2', unit: '', corr: '2.' },
            { lbl: '2.', q: 'Un nombre parfait est égal à la somme de ses diviseurs autres que lui-même (ex : 6 = 1 + 2 + 3). Quel est le nombre parfait compris entre 20 et 30 ?', ans: '28', unit: '', corr: '28 car 1 + 2 + 4 + 7 + 14 = 28 !' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 2. CHAPITRE 2 : LE THÉORÈME DE PYTHAGORE (APPROFONDI)
   *    6 parties • 12 sous-compétences • Cours 4 sections • D.S. A & B (20 items / 20 pts)
   * ======================================================================== */
  DATA['pythagore'] = {
    isDeep: true,
    retenir: 'Dans ABC rectangle en A : BC² = AB² + AC². Hypoténuse → addition (+), côté droit → soustraction (−), toujours suivis de √. Pour prouver si un triangle est rectangle, on calcule SÉPARÉMENT le carré du plus grand côté et la somme des carrés des 2 autres.',
    piege: '1) Ne jamais oublier √ à la dernière étape ! 2) Pour la réciproque, ne JAMAIS écrire l’égalité dès la 1re ligne (rédaction « D’une part / D’autre part » obligatoire).',
    coursSections: [
      {
        title: '1. Carrés parfaits et racine carrée',
        domain: 'La racine carrée √a n’existe au collège que pour un <strong>nombre positif a ≥ 0</strong>.',
        boxTitle: 'Définition',
        boxHtml: 'Pour a ≥ 0, <strong>√a</strong> est le nombre positif dont le carré vaut a : <strong>(√a)² = a</strong>.',
        tableHtml: `<table><tr><th>n</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td><td>10</td><td>11</td><td>12</td><td>13</td><td>14</td><td>15</td></tr><tr><th>n²</th><td>1</td><td>4</td><td>9</td><td>16</td><td>25</td><td>36</td><td>49</td><td>64</td><td>81</td><td>100</td><td>121</td><td>144</td><td>169</td><td>196</td><td>225</td></tr></table>`,
        seyesTitle: 'Exemples & Encadrement',
        seyesLines: [
          '√64 = 8 (car 8² = 64)   •   √169 = 13.',
          'Encadrer √50 : 49 < 50 < 64 donc 7 < √50 < 8 (valeur approchée : √50 ≈ 7,1).'
        ],
        calcMethod: 'Touche <strong>√</strong> puis le nombre puis <strong>EXE</strong>. Si la Casio affiche une racine (ex : 5√2), appuie sur <strong>S⇔D</strong> pour obtenir la valeur décimale approchée !',
        trap: '√(9 + 16) = √25 = 5, et JAMAIS √9 + √16 = 3 + 4 = 7 !'
      },
      {
        title: '2. Théorème de Pythagore (Calcul de l’hypoténuse)',
        boxTitle: 'Théorème',
        boxHtml: 'Si un triangle <strong>ABC est rectangle en A</strong>, alors le carré de la longueur de son hypoténuse [BC] est égal à la somme des carrés des longueurs des deux côtés de l’angle droit :<br><strong style="font-size:1.05em;">BC² = AB² + AC²</strong>',
        brevetModel: '« Le triangle ABC est rectangle en A. D’après le théorème de Pythagore :<br>BC² = AB² + AC² = 6² + 8² = 36 + 64 = 100.<br>Comme BC &gt; 0, BC = √100 = <strong>10 cm</strong>. »',
        trap: 'L’hypoténuse est TOUJOURS le côté en face de l’angle droit, pas forcément [BC] !'
      },
      {
        title: '3. Calculer un côté de l’angle droit (Soustraction)',
        boxTitle: 'Méthode',
        boxHtml: 'On part de BC² = AB² + AC², puis on <strong>soustrait</strong> le carré du côté connu au carré de l’hypoténuse :<br><strong>AC² = BC² − AB²</strong>.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'MNP rectangle en M avec NP = 13 cm (hypoténuse) et MN = 12 cm.',
          'MP² = NP² − MN² = 13² − 12² = 169 − 144 = 25 → MP = √25 = 5 cm.'
        ],
        remarques: ['Un côté de l’angle droit est TOUJOURS strictement inférieur à l’hypoténuse : vérifie ton résultat !']
      },
      {
        title: '4. Réciproque et Contraposée (Prouver si un triangle est rectangle)',
        boxTitle: 'Deux théorèmes à distinguer dans la conclusion',
        boxHtml: 'On connaît les 3 longueurs d’un triangle (plus grand côté : [BC]) :<br>• Si <strong>BC² = AB² + AC²</strong> → d’après la <strong>réciproque</strong> du théorème de Pythagore, ABC est rectangle en A.<br>• Si <strong>BC² ≠ AB² + AC²</strong> → d’après la <strong>contraposée</strong> (ou conséquence), ABC n’est <strong>pas</strong> rectangle.',
        counterEx: 'Triangle de côtés 6 cm, 9 cm et 11 cm : d’une part 11² = 121 ; d’autre part 6² + 9² = 36 + 81 = 117. Comme 121 ≠ 117, il n’est PAS rectangle !',
        brevetModel: '« Dans le triangle ABC, le plus grand côté est [BC].<br>• D’une part : BC² = 15² = 225.<br>• D’autre part : AB² + AC² = 9² + 12² = 81 + 144 = 225.<br>On constate que BC² = AB² + AC². D’après la <strong>réciproque du théorème de Pythagore</strong>, le triangle ABC est <strong>rectangle en A</strong>. »'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Carrés & Racines',
        desc: 'Maîtriser les carrés parfaits (1² à 15²) et encadrer une racine carrée.',
        retenir: 'Apprendre les carrés jusqu’à 15² = 225 permet de vérifier instantanément ses calculs !',
        subSkills: [
          {
            id: 's1', label: '1. Carrés parfaits',
            gen: () => {
              const n = pick([6, 7, 8, 9, 11, 12, 13, 14, 15]);
              const sq = n * n;
              return {
                enonce: `Calcule <strong>√${sq}</strong> (sans calculatrice) :`,
                steps: [
                  { q: `Quel entier positif multiplié par lui-même donne ${sq} ?`, aide: `Rappel : 10² = 100, 12² = 144, 15² = 225.`, kind: 'num', ans: String(n), exp: `${n} × ${n} = ${sq} → √${sq} = <strong>${n}</strong>.` }
                ],
                finalQ: `Valeur exacte de √${sq} :`,
                finalKind: 'num', finalAns: String(n),
                finalExp: `√${sq} = <strong>${n}</strong> (car ${n}² = ${sq}).`
              };
            }
          },
          {
            id: 's2', label: '2. Encadrer √n',
            gen: () => {
              const k = pick([4, 5, 6, 7, 8, 9, 10, 11]);
              const n = k * k + pick([3, 5, 7]);
              return {
                enonce: `Encadre <strong>√${n}</strong> entre deux entiers consécutifs : <strong>a &lt; √${n} &lt; a + 1</strong>.`,
                steps: [
                  { q: `Quel est le plus grand carré parfait inférieur à ${n} ?`, aide: `Cherche k² < ${n} < (k+1)².`, kind: 'num', ans: String(k * k), exp: `${k * k} < ${n} < ${(k + 1) * (k + 1)}.` },
                  { q: `Donc quel est l’entier <strong>a</strong> tel que a < √${n} < a + 1 ?`, aide: `Prends √${k * k}.`, kind: 'num', ans: String(k), exp: `<strong>${k} &lt; √${n} &lt; ${k + 1}</strong> (a = ${k}).` }
                ],
                finalQ: `Entier a tel que a < √${n} < a + 1 :`,
                finalKind: 'num', finalAns: String(k),
                finalExp: `${k}² = ${k * k} < ${n} < ${(k + 1) * (k + 1)} = ${k + 1}² → <strong>${k} &lt; √${n} &lt; ${k + 1}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Hypoténuse & Égalité',
        desc: 'Repérer l’hypoténuse et écrire l’égalité de Pythagore sans erreur de lettres.',
        retenir: 'L’hypoténuse est en face de l’angle droit et seule à gauche du =.',
        subSkills: [
          {
            id: 's1', label: '1. Écrire l’égalité',
            gen: () => {
              const tri = pick([{ r: 'A', b: 'B', c: 'C' }, { r: 'E', b: 'F', c: 'G' }, { r: 'M', b: 'N', c: 'P' }, { r: 'R', b: 'S', c: 'T' }]);
              const hyp = `${tri.b}${tri.c}`, c1 = `${tri.r}${tri.b}`, c2 = `${tri.r}${tri.c}`;
              const good = `${hyp}² = ${c1}² + ${c2}²`;
              const choices = [good, `${c1}² = ${hyp}² + ${c2}²`, `${c2}² = ${hyp}² + ${c1}²`, `${hyp} = ${c1} + ${c2}`].sort(() => Math.random() - 0.5);
              return {
                enonce: `Le triangle <strong>${tri.r}${tri.b}${tri.c}</strong> est rectangle en <strong>${tri.r}</strong>.`,
                svg: svgRightTri(tri.r, tri.b, tri.c, c1, c2, hyp, true),
                steps: [
                  { q: `Quel côté est l’<strong>hypoténuse</strong> ?`, aide: `En face du sommet ${tri.r}.`, kind: 'choice', choices: [`[${hyp}]`, `[${c1}]`, `[${c2}]`], ans: `[${hyp}]`, exp: `Hypoténuse : <strong>[${hyp}]</strong>.` },
                  { q: 'Choisis l’égalité de Pythagore exacte :', aide: `[${hyp}]² seul d’un côté, avec les carrés ².`, kind: 'choice', choices, ans: good, exp: `<strong>${good}</strong>.` }
                ],
                finalQ: `Égalité de Pythagore dans ${tri.r}${tri.b}${tri.c} rectangle en ${tri.r} :`,
                finalKind: 'choice', finalChoices: choices, finalAns: good,
                finalExp: `<strong>${good}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Calculer l’hypoténuse (+)',
        desc: 'Calculer l’hypoténuse en valeur exacte ou arrondie au dixième.',
        retenir: 'Hyp² = (côté 1)² + (côté 2)², puis √.',
        subSkills: [
          {
            id: 's1', label: '1. Valeurs exactes',
            gen: () => {
              const sc = pick([{ a: 3, b: 4, h: 5 }, { a: 6, b: 8, h: 10 }, { a: 5, b: 12, h: 13 }, { a: 8, b: 15, h: 17 }, { a: 9, b: 12, h: 15 }]);
              const sq = sc.a * sc.a + sc.b * sc.b;
              return {
                enonce: `ABC est rectangle en A avec <strong>AB = ${sc.a} cm</strong> et <strong>AC = ${sc.b} cm</strong>. Calcule <strong>BC</strong>.`,
                svg: svgRightTri('A', 'B', 'C', `${sc.a} cm`, `${sc.b} cm`, 'BC = ?', true),
                steps: [
                  { q: `Calcule BC² = ${sc.a}² + ${sc.b}² :`, aide: `${sc.a * sc.a} + ${sc.b * sc.b}.`, kind: 'num', ans: String(sq), exp: `BC² = <strong>${sq}</strong>.` },
                  { q: `Prends √${sq} pour trouver BC (en cm) :`, aide: `Quel nombre au carré donne ${sq} ?`, kind: 'num', ans: String(sc.h), unit: 'cm', exp: `BC = √${sq} = <strong>${sc.h} cm</strong>.` }
                ],
                finalQ: 'BC (en cm) :',
                finalKind: 'num', finalAns: String(sc.h), finalUnit: 'cm',
                finalTraps: [{ match: String(sq), msg: `⚠️ ${sq} est BC² ! N’oublie pas √${sq} = ${sc.h} cm.` }],
                finalExp: `BC = √(${sc.a}² + ${sc.b}²) = √${sq} = <strong>${sc.h} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Arrondi au 0,1 cm',
            gen: () => {
              const sc = pick([{ a: 4, b: 7, h: 8.1 }, { a: 5, b: 8, h: 9.4 }, { a: 6, b: 7, h: 9.2 }, { a: 3, b: 8, h: 8.5 }]);
              const sq = sc.a * sc.a + sc.b * sc.b;
              return {
                enonce: `ABC est rectangle en A avec <strong>AB = ${sc.a} cm</strong> et <strong>AC = ${sc.b} cm</strong>. Calcule <strong>BC arrondi au dixième</strong> (0,1 cm).`,
                svg: svgRightTri('A', 'B', 'C', `${sc.a} cm`, `${sc.b} cm`, 'BC ≈ ?', true),
                steps: [
                  { q: `Calcule BC² = ${sc.a}² + ${sc.b}² :`, aide: `${sc.a * sc.a} + ${sc.b * sc.b}.`, kind: 'num', ans: String(sq), exp: `BC² = <strong>${sq}</strong>.` },
                  { q: `Calcule √${sq} arrondi au dixième (touche √ puis S⇔D, en cm) :`, aide: `Regarde le chiffre des centièmes pour arrondir au dixième.`, kind: 'num', ans: String(sc.h), tol: 0.1, unit: 'cm', exp: `BC = √${sq} ≈ <strong>${fmtFr(sc.h, 1)} cm</strong>.` }
                ],
                finalQ: 'BC arrondi au dixième (en cm) :',
                finalKind: 'num', finalAns: String(sc.h), finalTol: 0.1, finalUnit: 'cm',
                finalExp: `BC = √${sq} ≈ <strong>${fmtFr(sc.h, 1)} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Calculer un côté droit (−)',
        desc: 'Trouver un côté de l’angle droit par soustraction (exact ou arrondi).',
        retenir: 'Côté² = Hypoténuse² − (autre côté)², puis √.',
        subSkills: [
          {
            id: 's1', label: '1. Valeurs exactes',
            gen: () => {
              const sc = pick([{ a: 6, b: 8, h: 10 }, { a: 5, b: 12, h: 13 }, { a: 8, b: 15, h: 17 }, { a: 9, b: 12, h: 15 }, { a: 7, b: 24, h: 25 }]);
              const diff = sc.h * sc.h - sc.b * sc.b;
              return {
                enonce: `ABC est rectangle en A avec <strong>BC = ${sc.h} cm</strong> et <strong>AC = ${sc.b} cm</strong>. Calcule <strong>AB</strong>.`,
                svg: svgRightTri('A', 'B', 'C', 'AB = ?', `${sc.b} cm`, `${sc.h} cm`, true),
                steps: [
                  { q: `Calcule AB² = ${sc.h}² − ${sc.b}² :`, aide: `${sc.h * sc.h} − ${sc.b * sc.b}.`, kind: 'num', ans: String(diff), exp: `AB² = <strong>${diff}</strong>.` },
                  { q: `Prends √${diff} pour trouver AB (en cm) :`, aide: `Racine carrée de ${diff}.`, kind: 'num', ans: String(sc.a), unit: 'cm', exp: `AB = √${diff} = <strong>${sc.a} cm</strong>.` }
                ],
                finalQ: 'AB (en cm) :',
                finalKind: 'num', finalAns: String(sc.a), finalUnit: 'cm',
                finalExp: `AB = √(${sc.h}² − ${sc.b}²) = √${diff} = <strong>${sc.a} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Arrondi au 0,1 cm',
            gen: () => {
              const sc = pick([{ h: 11, b: 6, a: 9.2 }, { h: 14, b: 9, a: 10.7 }, { h: 10, b: 7, a: 7.1 }, { h: 12, b: 5, a: 10.9 }]);
              const diff = sc.h * sc.h - sc.b * sc.b;
              return {
                enonce: `ABC est rectangle en A avec <strong>BC = ${sc.h} cm</strong> et <strong>AC = ${sc.b} cm</strong>. Calcule <strong>AB arrondi au dixième</strong>.`,
                svg: svgRightTri('A', 'B', 'C', 'AB ≈ ?', `${sc.b} cm`, `${sc.h} cm`, true),
                steps: [
                  { q: `Calcule AB² = ${sc.h}² − ${sc.b}² :`, aide: `${sc.h * sc.h} − ${sc.b * sc.b}.`, kind: 'num', ans: String(diff), exp: `AB² = <strong>${diff}</strong>.` },
                  { q: `Calcule √${diff} arrondi au dixième (en cm) :`, aide: 'Vérifie que AB < ' + sc.h + ' cm !', kind: 'num', ans: String(sc.a), tol: 0.1, unit: 'cm', exp: `AB = √${diff} ≈ <strong>${fmtFr(sc.a, 1)} cm</strong>.` }
                ],
                finalQ: 'AB arrondi au dixième (en cm) :',
                finalKind: 'num', finalAns: String(sc.a), finalTol: 0.1, finalUnit: 'cm',
                finalExp: `AB = √${diff} ≈ <strong>${fmtFr(sc.a, 1)} cm</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Réciproque & Contraposée',
        desc: 'Calculer séparément D’une part / D’autre part et choisir le bon théorème.',
        retenir: 'Égaux → Réciproque (rectangle) • Différents → Contraposée (pas rectangle).',
        subSkills: [
          {
            id: 's1', label: '1. Tester un triangle',
            gen: () => {
              const sc = pick([
                { a: 6, b: 8, c: 10, ok: true }, { a: 5, b: 12, c: 13, ok: true }, { a: 9, b: 12, c: 15, ok: true },
                { a: 7, b: 24, c: 25, ok: true }, { a: 6, b: 9, c: 11, ok: false }, { a: 5, b: 7, c: 9, ok: false }
              ]);
              const bigSq = sc.c * sc.c, sumSq = sc.a * sc.a + sc.b * sc.b;
              return {
                enonce: `Un triangle ABC a pour côtés <strong>AB = ${sc.a} cm</strong>, <strong>AC = ${sc.b} cm</strong> et <strong>BC = ${sc.c} cm</strong>. Est-il rectangle ?`,
                svg: svgRightTri('A', 'B', 'C', `${sc.a} cm`, `${sc.b} cm`, `${sc.c} cm`, false),
                steps: [
                  { q: `D’une part, carré du plus grand côté (${sc.c}²) :`, aide: `${sc.c} × ${sc.c}.`, kind: 'num', ans: String(bigSq), exp: `BC² = <strong>${bigSq}</strong>.` },
                  { q: `D’autre part, somme des carrés des 2 autres (${sc.a}² + ${sc.b}²) :`, aide: `${sc.a * sc.a} + ${sc.b * sc.b}.`, kind: 'num', ans: String(sumSq), exp: `AB² + AC² = <strong>${sumSq}</strong>.` },
                  { q: 'Choisis la conclusion rigoureuse :', aide: 'Égaux → Réciproque • Différents → Contraposée.', kind: 'choice', choices: ['Oui (Réciproque)', 'Non (Contraposée)'], ans: sc.ok ? 'Oui (Réciproque)' : 'Non (Contraposée)', exp: sc.ok ? `${bigSq} = ${sumSq} → <strong>Oui, rectangle en A</strong>.` : `${bigSq} ≠ ${sumSq} → <strong>Non</strong>.` }
                ],
                finalQ: 'Le triangle ABC est-il rectangle ?',
                finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: sc.ok ? 'Oui' : 'Non',
                finalExp: `D’une part ${bigSq} ; d’autre part ${sumSq} → <strong>${sc.ok ? 'Oui (réciproque)' : 'Non (contraposée)'}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p6', courseIdx: 1, title: '6. Problèmes & 2 Triangles',
        desc: 'Rampe d’accès, échelle, et enchaînement de 2 triangles rectangles.',
        retenir: 'Identifier d’abord le triangle qui possède 2 côtés connus !',
        subSkills: [
          {
            id: 's1', label: '1. Rampe / Échelle',
            gen: () => {
              const pb = pick([
                { q: 'Une rampe d’accès avance de <strong>4,8 m</strong> au sol pour monter un mur de <strong>1,4 m</strong>. Longueur de la rampe (en m) ?', sq: 25, ans: 5, u: 'm', isHyp: true },
                { q: 'Une échelle de <strong>5 m</strong> est posée à <strong>3 m</strong> d’un mur vertical. Hauteur atteinte (en m) ?', sq: 16, ans: 4, u: 'm', isHyp: false },
                { q: 'Un câble de <strong>13 m</strong> relie le sommet d’un mât à un piquet à <strong>5 m</strong> du pied. Hauteur du mât (en m) ?', sq: 144, ans: 12, u: 'm', isHyp: false }
              ]);
              return {
                enonce: pb.q,
                steps: [
                  { q: 'Calcule le carré de la longueur cherchée :', aide: pb.isHyp ? 'Hypoténuse → addition (+).' : 'Côté droit → soustraction (−).', kind: 'num', ans: String(pb.sq), exp: `Carré = <strong>${pb.sq}</strong>.` },
                  { q: `Prends √${pb.sq} (en ${pb.u}) :`, aide: `Racine carrée de ${pb.sq}.`, kind: 'num', ans: String(pb.ans), unit: pb.u, exp: `<strong>${pb.ans} ${pb.u}</strong>.` }
                ],
                finalQ: `Réponse (en ${pb.u}) :`,
                finalKind: 'num', finalAns: String(pb.ans), finalUnit: pb.u,
                finalExp: `√${pb.sq} = <strong>${pb.ans} ${pb.u}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Deux triangles enchaînés',
            gen: () => {
              // Triangle 1: 3-4-5 -> Triangle 2: 5-12-13 (or 6-8-10 -> 10-24-26)
              const sc = pick([
                { a: 3, b: 4, mid: 5, c: 12, fin: 13 },
                { a: 6, b: 8, mid: 10, c: 24, fin: 26 }
              ]);
              return {
                enonce: `Deux triangles rectangles sont accolés : <strong>ABC</strong> est rectangle en A (AB = ${sc.a} cm, AC = ${sc.b} cm), et <strong>BCD</strong> est rectangle en C (CD = ${sc.c} cm). Calcule <strong>BD</strong>.`,
                steps: [
                  { q: `1) Dans ABC rectangle en A, calcule l’hypoténuse commune <strong>BC</strong> (en cm) :`, aide: `BC = √(${sc.a}² + ${sc.b}²).`, kind: 'num', ans: String(sc.mid), unit: 'cm', exp: `BC = √(${sc.a * sc.a + sc.b * sc.b}) = <strong>${sc.mid} cm</strong>.` },
                  { q: `2) Dans BCD rectangle en C (BC = ${sc.mid} cm, CD = ${sc.c} cm), calcule <strong>BD</strong> (en cm) :`, aide: `BD = √(${sc.mid}² + ${sc.c}²).`, kind: 'num', ans: String(sc.fin), unit: 'cm', exp: `BD = √(${sc.mid * sc.mid + sc.c * sc.c}) = <strong>${sc.fin} cm</strong>.` }
                ],
                finalQ: 'Longueur BD (en cm) :',
                finalKind: 'num', finalAns: String(sc.fin), finalUnit: 'cm',
                finalExp: `BC = ${sc.mid} cm, puis BD = √(${sc.mid}² + ${sc.c}²) = <strong>${sc.fin} cm</strong>.`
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
            title: 'Exercice 1 • Carrés, racines & égalités (3 pts)', kind: 'multi',
            intro: 'Sans calculatrice pour a) et b), puis identifie la bonne égalité.',
            items: [
              { lbl: 'a)', q: 'Calcule √169 :', pts: 0.75, kind: 'num', ans: '13', corr: '13² = 169 → √169 = 13.' },
              { lbl: 'b)', q: 'Donne l’entier a tel que a < √50 < a + 1 :', pts: 0.75, kind: 'num', ans: '7', corr: '7² = 49 < 50 < 64 = 8² → a = 7.' },
              { lbl: 'c)', q: 'Dans EFG rectangle en E, quelle est l’égalité de Pythagore ?', pts: 1.5, kind: 'choice', choices: ['FG² = EF² + EG²', 'EF² = FG² + EG²', 'EG² = EF² + FG²'], ans: 'FG² = EF² + EG²', corr: 'Angle droit en E → hypoténuse [FG].' }
            ]
          },
          {
            title: 'Exercice 2 • Calculer l’hypoténuse (4 pts)', kind: 'multi',
            intro: 'Rédige entièrement chaque calcul sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'ABC rectangle en A : AB = 8 cm, AC = 15 cm. Calcule BC exact (en cm).', pts: 2, kind: 'num', ans: '17', unit: 'cm', corr: 'BC = √(64 + 225) = √289 = 17 cm.' },
              { lbl: 'b)', q: 'RST rectangle en R : RS = 4 cm, RT = 7 cm. Calcule ST arrondi au dixième (en cm).', pts: 2, kind: 'num', ans: '8.1', tol: 0.1, unit: 'cm', corr: 'ST = √(16 + 49) = √65 ≈ 8,1 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Calculer un côté de l’angle droit (4 pts)', kind: 'multi',
            intro: 'Attention à bien soustraire le carré du côté connu au carré de l’hypoténuse.',
            items: [
              { lbl: 'a)', q: 'MNP rectangle en M : NP = 13 cm, MN = 12 cm. Calcule MP exact (en cm).', pts: 2, kind: 'num', ans: '5', unit: 'cm', corr: 'MP = √(169 − 144) = √25 = 5 cm.' },
              { lbl: 'b)', q: 'IJK rectangle en I : JK = 11 cm, IJ = 6 cm. Calcule IK arrondi au dixième (en cm).', pts: 2, kind: 'num', ans: '9.2', tol: 0.1, unit: 'cm', corr: 'IK = √(121 − 36) = √85 ≈ 9,2 cm.' }
            ]
          },
          {
            title: 'Exercice 4 • Réciproque & Contraposée (4 pts)', kind: 'multi',
            intro: 'Pour chaque triangle, rédige « D’une part / D’autre part » sur ta feuille et réponds par oui ou non.',
            items: [
              { lbl: 'a)', q: 'Côtés 9 cm, 12 cm et 15 cm : ce triangle est-il rectangle ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 15² = 225 et 9² + 12² = 225 (réciproque).' },
              { lbl: 'b)', q: 'Côtés 6 cm, 9 cm et 11 cm : ce triangle est-il rectangle ?', pts: 1, kind: 'yn', ans: 'non', corr: 'Non : 11² = 121 ≠ 6² + 9² = 117 (contraposée).' },
              { lbl: 'c)', q: 'Côtés 7 cm, 24 cm et 25 cm : ce triangle est-il rectangle ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 25² = 625 et 7² + 24² = 625.' },
              { lbl: 'd)', q: 'Vrai ou Faux : dans la rédaction de la réciproque, on peut écrire l’égalité dès la 1ʳᵉ ligne.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : on calcule toujours les deux membres SÉPARÉMENT.' }
            ]
          },
          {
            title: 'Exercice 5 • La rampe d’accès (3 pts)', kind: 'multi',
            intro: 'Une rampe ABC rectangle en B avance de AB = 4,8 m au sol et monte un mur de BC = 1,4 m.',
            items: [
              { lbl: 'a)', q: 'Calcule la longueur AC de la rampe (en m) :', pts: 1.5, kind: 'num', ans: '5', unit: 'm', corr: 'AC = √(4,8² + 1,4²) = √25 = 5 m.' },
              { lbl: 'b)', q: 'Calcule l’aire du triangle ABC (en m²) :', pts: 1.5, kind: 'num', ans: '3.36', unit: 'm²', corr: '(4,8 × 1,4) ÷ 2 = 3,36 m².' }
            ]
          },
          {
            title: 'Exercice 6 • Deux triangles accolés (2 pts)', kind: 'multi',
            intro: 'ABC est rectangle en A (AB = 3 cm, AC = 4 cm) et BCD est rectangle en C (CD = 12 cm).',
            items: [
              { lbl: 'a)', q: 'Calcule d’abord BC (en cm) :', pts: 1, kind: 'num', ans: '5', unit: 'cm', corr: 'BC = √(9 + 16) = 5 cm.' },
              { lbl: 'b)', q: 'Déduis-en BD (en cm) :', pts: 1, kind: 'num', ans: '13', unit: 'cm', corr: 'BD = √(25 + 144) = 13 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Un losange ABCD a pour diagonales perpendiculaires AC = 12 cm et BD = 16 cm (elles se coupent en leur milieu O).',
          items: [
            { lbl: '1.', q: 'Calcule la longueur d’un côté AB du losange (en cm) :', ans: '10', unit: 'cm', corr: 'OA = 6 cm, OB = 8 cm → AB = √(6² + 8²) = 10 cm.' },
            { lbl: '2.', q: 'Déduis-en le PÉRIMÈTRE total du losange (en cm) :', ans: '40', unit: 'cm', corr: '4 × 10 = 40 cm.' }
          ]
        }
      },
      B: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Carrés, racines & égalités (3 pts)', kind: 'multi',
            intro: 'Questions rapides sur les bases.',
            items: [
              { lbl: 'a)', q: 'Calcule √196 :', pts: 0.75, kind: 'num', ans: '14', corr: '14² = 196 → √196 = 14.' },
              { lbl: 'b)', q: 'Donne l’entier a tel que a < √75 < a + 1 :', pts: 0.75, kind: 'num', ans: '8', corr: '8² = 64 < 75 < 81 = 9² → a = 8.' },
              { lbl: 'c)', q: 'Dans IJK rectangle en J, quelle est l’égalité de Pythagore ?', pts: 1.5, kind: 'choice', choices: ['IK² = IJ² + JK²', 'IJ² = IK² + JK²', 'JK² = IJ² + IK²'], ans: 'IK² = IJ² + JK²', corr: 'Angle droit en J → hypoténuse [IK].' }
            ]
          },
          {
            title: 'Exercice 2 • Calculer l’hypoténuse (4 pts)', kind: 'multi',
            intro: 'Rédige chaque démonstration sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'ABC rectangle en A : AB = 9 cm, AC = 12 cm. Calcule BC exact (en cm).', pts: 2, kind: 'num', ans: '15', unit: 'cm', corr: 'BC = √(81 + 144) = √225 = 15 cm.' },
              { lbl: 'b)', q: 'MNP rectangle en M : MN = 5 cm, MP = 8 cm. Calcule NP arrondi au dixième (en cm).', pts: 2, kind: 'num', ans: '9.4', tol: 0.1, unit: 'cm', corr: 'NP = √(25 + 64) = √89 ≈ 9,4 cm.' }
            ]
          },
          {
            title: 'Exercice 3 • Calculer un côté de l’angle droit (4 pts)', kind: 'multi',
            intro: 'Pense à soustraire les carrés.',
            items: [
              { lbl: 'a)', q: 'EFG rectangle en E : FG = 17 cm, EF = 8 cm. Calcule EG exact (en cm).', pts: 2, kind: 'num', ans: '15', unit: 'cm', corr: 'EG = √(289 − 64) = √225 = 15 cm.' },
              { lbl: 'b)', q: 'RST rectangle en R : ST = 14 cm, RS = 9 cm. Calcule RT arrondi au dixième (en cm).', pts: 2, kind: 'num', ans: '10.7', tol: 0.1, unit: 'cm', corr: 'RT = √(196 − 81) = √115 ≈ 10,7 cm.' }
            ]
          },
          {
            title: 'Exercice 4 • Réciproque & Contraposée (4 pts)', kind: 'multi',
            intro: 'Justifie sur feuille par « D’une part / D’autre part ».',
            items: [
              { lbl: 'a)', q: 'Côtés 5 cm, 12 cm et 13 cm : rectangle ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 13² = 169 et 5² + 12² = 169.' },
              { lbl: 'b)', q: 'Côtés 4 cm, 6 cm et 8 cm : rectangle ?', pts: 1, kind: 'yn', ans: 'non', corr: 'Non : 8² = 64 ≠ 4² + 6² = 52.' },
              { lbl: 'c)', q: 'Côtés 8 m, 15 m et 17 m : rectangle ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 17² = 289 et 8² + 15² = 289.' },
              { lbl: 'd)', q: 'Vrai ou Faux : dans un triangle rectangle, un côté droit peut être plus grand que l’hypoténuse.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : l’hypoténuse est toujours le plus long côté.' }
            ]
          },
          {
            title: 'Exercice 5 • La rampe bis (3 pts)', kind: 'multi',
            intro: 'Rampe ABC rectangle en B : AB = 3,6 m au sol et BC = 1,5 m contre le mur.',
            items: [
              { lbl: 'a)', q: 'Calcule la longueur AC de la rampe (en m) :', pts: 1.5, kind: 'num', ans: '3.9', unit: 'm', corr: 'AC = √(12,96 + 2,25) = √15,21 = 3,9 m.' },
              { lbl: 'b)', q: 'Calcule l’aire du triangle ABC (en m²) :', pts: 1.5, kind: 'num', ans: '2.7', unit: 'm²', corr: '(3,6 × 1,5) ÷ 2 = 2,7 m².' }
            ]
          },
          {
            title: 'Exercice 6 • L’échelle (2 pts)', kind: 'multi',
            intro: 'Une échelle de 5 m est posée contre un mur vertical.',
            items: [
              { lbl: 'a)', q: 'Son pied est à 3 m du mur. À quelle hauteur (en m) touche-t-elle le mur ?', pts: 1, kind: 'num', ans: '4', unit: 'm', corr: '√(25 − 9) = 4 m.' },
              { lbl: 'b)', q: 'Si le pied glisse jusqu’à 4 m du mur, quelle nouvelle hauteur (en m) atteint-elle ?', pts: 1, kind: 'num', ans: '3', unit: 'm', corr: '√(25 − 16) = 3 m.' }
            ]
          }
        ],
        defi: {
          intro: 'Un écran rectangulaire de télévision mesure 80 cm de large et 60 cm de haut.',
          items: [
            { lbl: '1.', q: 'Calcule la longueur de sa diagonale en cm :', ans: '100', unit: 'cm', corr: '√(80² + 60²) = √10 000 = 100 cm.' },
            { lbl: '2.', q: 'Sachant que 1 pouce ≈ 2,5 cm, quelle est la taille de cet écran en pouces ?', ans: '40', unit: '', corr: '100 ÷ 2,5 = 40 pouces.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 3. CHAPITRE 4 : LES FRACTIONS (APPROFONDI)
   *    6 parties • 14 sous-compétences • Cours 4 sections • D.S. A & B (20+ items / 20 pts)
   * ======================================================================== */
  DATA['fractions'] = {
    isDeep: true,
    retenir: 'Addition/Soustraction : MÊME dénominateur obligatoire. Multiplication : num × num et dén × dén (simplifier avant !). Division : multiplier par l’INVERSE de la 2ᵉ fraction. Priorités : parenthèses, puis × / ÷, puis + / −.',
    piege: '1) On n’additionne JAMAIS les dénominateurs : 1/2 + 1/3 ≠ 2/5 ! 2) On ne simplifie JAMAIS en ajoutant/retranchant un même nombre ! 3) 0 n’a PAS d’inverse ! 4) Ne pas confondre opposé (−2/3) et inverse (3/2).',
    coursSections: [
      {
        title: '1. Égalité, Simplification & Signes d’une fraction',
        domain: 'Une fraction a/b n’existe que si le <strong>dénominateur b ≠ 0</strong> (division par 0 interdite).',
        boxTitle: 'Propriétés fondamentales',
        boxHtml: `• On ne change pas la valeur d’une fraction si on <strong>multiplie ou divise</strong> son numérateur et son dénominateur par un même nombre non nul.<br>• <strong>Règle des signes :</strong> ${fr('−a', 'b')} = ${fr('a', '−b')} = −${fr('a', 'b')} &nbsp;et&nbsp; ${fr('−a', '−b')} = ${fr('a', 'b')}.`,
        seyesTitle: 'Exemples',
        seyesLines: [
          `Simplifier ${fr(36, 48)} : on divise haut et bas par 12 → ${fr(3, 4)} (irréductible).`,
          `${fr('−12', '−18')} = ${fr(12, 18)} = ${fr(2, 3)}   (deux signes moins s’annulent !).`
        ],
        counterEx: `${fr('3 + 2', '5 + 2')} = ${fr(5, 7)} ≠ ${fr(3, 5)} ! On ne peut JAMAIS simplifier par une addition ou une soustraction.`,
        remarques: ['Tout nombre entier n peut s’écrire comme une fraction de dénominateur 1 : <strong>3 = 3/1</strong>.']
      },
      {
        title: '2. Additionner et soustraire des fractions',
        boxTitle: 'Méthode selon les 3 cas',
        boxHtml: '• <strong>Cas 1 (même dénominateur) :</strong> on additionne/soustrait uniquement les numérateurs.<br>• <strong>Cas 2 (un dénominateur est multiple de l’autre, ou entier ± fraction) :</strong> on transforme une seule fraction (ex : 3 = 12/4).<br>• <strong>Cas 3 (dénominateurs quelconques) :</strong> on cherche un multiple commun (PPCM ou produit b × d).',
        seyesTitle: 'Exemples rédigés',
        seyesLines: [
          `3 − ${fr(5, 4)} = ${fr(12, 4)} − ${fr(5, 4)} = ${fr(7, 4)}.`,
          `${fr(2, 3)} − ${fr(1, 5)} = ${fr(10, 15)} − ${fr(3, 15)} = ${fr(7, 15)}.`
        ],
        counterEx: `${fr(1, 2)} + ${fr(1, 3)} = ${fr(5, 6)} et JAMAIS ${fr(2, 5)} !`
      },
      {
        title: '3. Multiplier, Inverse & Diviser',
        boxTitle: 'Règles',
        boxHtml: `• <strong>Produit :</strong> ${fr('a', 'b')} × ${fr('c', 'd')} = ${fr('a × c', 'b × d')} (penser à <strong>décomposer et simplifier AVANT</strong> de multiplier !).<br>• <strong>Inverse :</strong> deux nombres sont inverses si leur produit vaut <strong>1</strong>. L’inverse de ${fr('a', 'b')} (a ≠ 0) est ${fr('b', 'a')}.<br>• <strong>Division :</strong> diviser par une fraction non nulle revient à <strong>multiplier par son inverse</strong> : ${fr('a', 'b')} ÷ ${fr('c', 'd')} = ${fr('a', 'b')} × ${fr('d', 'c')}.`,
        seyesTitle: 'Exemples',
        seyesLines: [
          `${fr(7, 5)} × ${fr(15, 14)} = ${fr('7 × 5 × 3', '5 × 7 × 2')} = ${fr(3, 2)}   (simplification croisée avant calcul !).`,
          `6 ÷ ${fr(3, 2)} = ${fr(6, 1)} × ${fr(2, 3)} = ${fr(12, 3)} = 4.`
        ],
        remarques: [
          '<strong>0 n’a PAS d’inverse</strong> (aucun nombre multiplié par 0 ne donne 1).',
          'Ne pas confondre <strong>opposé</strong> de 2/3 (−2/3, somme = 0) et <strong>inverse</strong> de 2/3 (3/2, produit = 1).'
        ],
        calcMethod: 'Utilise la touche fraction <strong>□/□</strong> pour vérifier ton résultat irréductible, puis <strong>S⇔D</strong> pour voir l’écriture décimale.'
      },
      {
        title: '4. Priorités opératoires & Problèmes de reste',
        boxTitle: 'Ordre des opérations',
        boxHtml: '1) Les calculs entre <strong>parenthèses</strong>.<br>2) Les <strong>multiplications et divisions</strong> (× et ÷).<br>3) Les <strong>additions et soustractions</strong> (+ et −).<br>Dans un problème de « fraction du reste », on calcule d’abord la fraction restante (1 − p), puis on <strong>multiplie</strong> par la 2ᵉ fraction.',
        brevetModel: `« On boit ${fr(3, 5)} de 150 cL → il reste ${fr(2, 5)} × 150 = 60 cL. Puis on boit ${fr(1, 4)} du reste → il reste ${fr(3, 4)} × 60 = <strong>45 cL</strong>. »`
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Simplifier & Comparer',
        desc: 'Rendre irréductible par PGCD, comparer deux fractions et gérer les signes.',
        retenir: 'Diviser haut et bas par le PGCD • (−a)/(−b) = a/b.',
        subSkills: [
          {
            id: 's1', label: '1. Simplifier (PGCD)',
            gen: () => {
              const base = pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [5, 7], [7, 5]]);
              const k = pick([4, 6, 7, 8, 9, 12]);
              const n = base[0] * k, d = base[1] * k;
              const simp = `${base[0]}/${base[1]}`;
              return {
                enonce: `Simplifie au maximum la fraction ${fr(n, d)} (forme irréductible <strong>a/b</strong>) :`,
                steps: [
                  { q: `Quel est le PGCD de ${n} et ${d} ?`, aide: `Cherche le plus grand diviseur commun à ${n} et ${d}.`, kind: 'num', ans: String(k), exp: `PGCD(${n} ; ${d}) = <strong>${k}</strong>.` },
                  { q: `Divise ${n} et ${d} par ${k} (forme a/b) :`, aide: `${n}÷${k} sur ${d}÷${k}.`, kind: 'num', ans: simp, exp: `${fr(n, d)} = <strong>${fr(base[0], base[1])}</strong>.` }
                ],
                finalQ: `Fraction irréductible (a/b) :`,
                finalKind: 'num', finalAns: simp,
                finalExp: `${fr(n, d)} = <strong>${fr(base[0], base[1])}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Comparer (<, >, =)',
            gen: () => {
              const sc = pick([
                { n1: 3, d1: 4, n2: 5, d2: 6, cd: 12 }, { n1: 2, d1: 3, n2: 5, d2: 8, cd: 24 },
                { n1: 5, d1: 6, n2: 7, d2: 9, cd: 18 }, { n1: 3, d1: 5, n2: 6, d2: 10, cd: 10 }
              ]);
              const e1 = sc.n1 * (sc.cd / sc.d1), e2 = sc.n2 * (sc.cd / sc.d2);
              const sym = e1 < e2 ? '<' : (e1 > e2 ? '>' : '=');
              return {
                enonce: `Compare les fractions ${fr(sc.n1, sc.d1)} et ${fr(sc.n2, sc.d2)} en les mettant au même dénominateur <strong>${sc.cd}</strong>.`,
                steps: [
                  { q: `${fr(sc.n1, sc.d1)} = ? / ${sc.cd}. Quel est le nouveau numérateur ?`, aide: `Multiplie ${sc.n1} par ${sc.cd / sc.d1}.`, kind: 'num', ans: String(e1), exp: `${fr(sc.n1, sc.d1)} = ${fr(e1, sc.cd)} (et ${fr(sc.n2, sc.d2)} = ${fr(e2, sc.cd)}).` },
                  { q: `Complète : ${fr(sc.n1, sc.d1)} … ${fr(sc.n2, sc.d2)}`, aide: `Compare ${e1} et ${e2}.`, kind: 'choice', choices: ['<', '=', '>'], ans: sym, exp: `${e1} ${sym} ${e2} → ${fr(sc.n1, sc.d1)} <strong>${sym}</strong> ${fr(sc.n2, sc.d2)}.` }
                ],
                finalQ: `Symbole entre ${fr(sc.n1, sc.d1)} et ${fr(sc.n2, sc.d2)} :`,
                finalKind: 'choice', finalChoices: ['<', '=', '>'], finalAns: sym,
                finalExp: `${fr(e1, sc.cd)} <strong>${sym}</strong> ${fr(e2, sc.cd)}.`
              };
            }
          },
          {
            id: 's3', label: '3. Signes (−a)/(−b)',
            gen: () => {
              const sc = pick([
                { n: -12, d: -18, ans: '2/3', sign: 'Positif (+)' },
                { n: -15, d: 20,  ans: '-3/4', sign: 'Négatif (−)' },
                { n: 14,  d: -21, ans: '-2/3', sign: 'Négatif (−)' },
                { n: -18, d: -24, ans: '3/4', sign: 'Positif (+)' }
              ]);
              return {
                enonce: `Simplifie la fraction avec signes : ${fr(fmtS(sc.n), fmtS(sc.d))} (forme <strong>a/b</strong> ou <strong>−a/b</strong>).`,
                steps: [
                  { q: 'Quel est le signe de ce quotient ?', aide: 'Mêmes signes → +, signes contraires → −.', kind: 'choice', choices: ['Positif (+)', 'Négatif (−)'], ans: sc.sign, exp: `Signe : <strong>${sc.sign}</strong>.` },
                  { q: 'Donne la fraction irréductible (ex : −3/4 ou 2/3) :', aide: `Simplifie ${Math.abs(sc.n)}/${Math.abs(sc.d)} par ${gcd(sc.n, sc.d)} avec le bon signe.`, kind: 'num', ans: sc.ans, exp: `Résultat : <strong>${sc.ans}</strong>.` }
                ],
                finalQ: `Forme irréductible de ${fr(fmtS(sc.n), fmtS(sc.d))} :`,
                finalKind: 'num', finalAns: sc.ans,
                finalExp: `${fr(fmtS(sc.n), fmtS(sc.d))} = <strong>${sc.ans}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Addition & Soustraction',
        desc: 'Dénominateurs multiples, entier ± fraction, et dénominateurs quelconques.',
        retenir: 'Toujours mettre au MÊME dénominateur avant d’additionner ou soustraire les numérateurs.',
        subSkills: [
          {
            id: 's1', label: '1. Dénominateurs multiples',
            gen: () => {
              const sc = pick([
                { n1: 3, d1: 4, n2: 5, d2: 12, op: '+' }, { n1: 2, d1: 3, n2: 5, d2: 6, op: '+' },
                { n1: 5, d1: 6, n2: 1, d2: 3, op: '−' }, { n1: 7, d1: 10, n2: 1, d2: 5, op: '−' }
              ]);
              const cd = lcm(sc.d1, sc.d2), e1 = sc.n1 * (cd / sc.d1), e2 = sc.n2 * (cd / sc.d2);
              const rn = sc.op === '+' ? e1 + e2 : e1 - e2;
              const simp = frPlain(rn, cd);
              return {
                enonce: `Calcule ${fr(sc.n1, sc.d1)} ${sc.op} ${fr(sc.n2, sc.d2)} (forme irréductible <strong>a/b</strong>) :`,
                steps: [
                  { q: `Quel est le dénominateur commun ?`, aide: `L’un des dénominateurs est multiple de l’autre !`, kind: 'num', ans: String(cd), exp: `Dénominateur commun : <strong>${cd}</strong>.` },
                  { q: `Calcule le numérateur (${e1} ${sc.op} ${e2}) :`, aide: `${fr(e1, cd)} ${sc.op} ${fr(e2, cd)}.`, kind: 'num', ans: String(rn), exp: `On obtient ${fr(rn, cd)}.` },
                  { q: `Écris la fraction irréductible (a/b) :`, aide: `Simplifie par ${gcd(rn, cd)}.`, kind: 'num', ans: simp, exp: `<strong>${frSimp(rn, cd)}</strong>.` }
                ],
                finalQ: `Résultat irréductible (a/b) :`,
                finalKind: 'num', finalAns: simp,
                finalExp: `${fr(e1, cd)} ${sc.op} ${fr(e2, cd)} = ${fr(rn, cd)} = <strong>${frSimp(rn, cd)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Entier ± fraction',
            retenir: 'Écrire d’abord l’entier k sous forme de fraction (k × d) / d.',
            gen: () => {
              const k = pick([2, 3, 4]), d = pick([3, 4, 5, 6]), n = pick([1, 2, 3, 5].filter(x => x !== d));
              const op = pick(['+', '−']);
              const rn = op === '+' ? (k * d + n) : (k * d - n);
              const simp = frPlain(rn, d);
              return {
                enonce: `Calcule <strong>${k} ${op} ${fr(n, d)}</strong> (forme irréductible <strong>a/b</strong>) :`,
                steps: [
                  { q: `Transforme l’entier ${k} en fraction sur ${d} : ${k} = ? / ${d}`, aide: `Calcule ${k} × ${d}.`, kind: 'num', ans: String(k * d), exp: `${k} = ${fr(k * d, d)}.` },
                  { q: `Calcule ${fr(k * d, d)} ${op} ${fr(n, d)} (forme a/b) :`, aide: `(${k * d} ${op} ${n}) / ${d}.`, kind: 'num', ans: simp, exp: `<strong>${frSimp(rn, d)}</strong>.` }
                ],
                finalQ: `Résultat de ${k} ${op} ${fr(n, d)} (a/b) :`,
                finalKind: 'num', finalAns: simp,
                finalExp: `${fr(k * d, d)} ${op} ${fr(n, d)} = <strong>${frSimp(rn, d)}</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Dénominateurs quelconques',
            gen: () => {
              const sc = pick([
                { n1: 2, d1: 3, n2: 1, d2: 5, op: '−' }, { n1: 3, d1: 4, n2: 2, d2: 5, op: '−' },
                { n1: 1, d1: 2, n2: 2, d2: 5, op: '+' }, { n1: 3, d1: 4, n2: 1, d2: 6, op: '+' }
              ]);
              const cd = lcm(sc.d1, sc.d2), e1 = sc.n1 * (cd / sc.d1), e2 = sc.n2 * (cd / sc.d2);
              const rn = sc.op === '+' ? e1 + e2 : e1 - e2;
              const simp = frPlain(rn, cd);
              return {
                enonce: `Calcule ${fr(sc.n1, sc.d1)} ${sc.op} ${fr(sc.n2, sc.d2)} (forme irréductible <strong>a/b</strong>) :`,
                steps: [
                  { q: `Trouve le plus petit dénominateur commun à ${sc.d1} et ${sc.d2} :`, aide: `PPCM(${sc.d1} ; ${sc.d2}).`, kind: 'num', ans: String(cd), exp: `Dénominateur commun = <strong>${cd}</strong>.` },
                  { q: `Calcule le numérateur final (${e1} ${sc.op} ${e2}) :`, aide: `${fr(e1, cd)} ${sc.op} ${fr(e2, cd)}.`, kind: 'num', ans: String(rn), exp: `Numérateur = <strong>${rn}</strong>.` },
                  { q: `Donne la forme irréductible (a/b) :`, aide: `Simplifie ${rn}/${cd} si possible.`, kind: 'num', ans: simp, exp: `<strong>${frSimp(rn, cd)}</strong>.` }
                ],
                finalQ: `Résultat irréductible (a/b) :`,
                finalKind: 'num', finalAns: simp,
                finalExp: `${fr(e1, cd)} ${sc.op} ${fr(e2, cd)} = <strong>${frSimp(rn, cd)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Multiplier des fractions',
        desc: 'Produits de fractions positives ou relatives avec simplification.',
        retenir: 'Pas besoin de dénominateur commun : num × num et dén × dén (simplifier avant !).',
        subSkills: [
          {
            id: 's1', label: '1. Fractions positives',
            gen: () => {
              const sc = pick([{ n1: 7, d1: 5, n2: 15, d2: 14 }, { n1: 9, d1: 4, n2: 8, d2: 15 }, { n1: 4, d1: 9, n2: 3, d2: 10 }, { n1: 8, d1: 9, n2: 27, d2: 16 }]);
              const rn = sc.n1 * sc.n2, rd = sc.d1 * sc.d2, simp = frPlain(rn, rd);
              return {
                enonce: `Calcule ${fr(sc.n1, sc.d1)} × ${fr(sc.n2, sc.d2)} (forme irréductible <strong>a/b</strong>) :`,
                steps: [
                  { q: `Produit des numérateurs (${sc.n1} × ${sc.n2}) :`, aide: 'Multiplie haut × haut.', kind: 'num', ans: String(rn), exp: `${rn}.` },
                  { q: `Simplifie ${fr(rn, rd)} au maximum (a/b) :`, aide: `Divise haut et bas par PGCD = ${gcd(rn, rd)}.`, kind: 'num', ans: simp, exp: `<strong>${frSimp(rn, rd)}</strong>.` }
                ],
                finalQ: `Produit irréductible (a/b) :`,
                finalKind: 'num', finalAns: simp,
                finalExp: `${fr(rn, rd)} = <strong>${frSimp(rn, rd)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Avec nombres relatifs',
            gen: () => {
              const sc = pick([
                { n1: -4, d1: 9, n2: 3, d2: 10, simp: '-2/15' },
                { n1: -5, d1: 6, n2: -9, d2: 10, simp: '3/4' },
                { n1: 7, d1: 8, n2: -4, d2: 21, simp: '-1/6' }
              ]);
              const isPos = (sc.n1 * sc.n2) > 0;
              return {
                enonce: `Calcule ${fr(fmtS(sc.n1), sc.d1)} × ${fr(fmtS(sc.n2), sc.d2)} (forme irréductible <strong>a/b</strong> ou <strong>−a/b</strong>) :`,
                steps: [
                  { q: 'Quel est le signe du produit ?', aide: isPos ? '(−) × (−) = +.' : 'Signes contraires → −.', kind: 'choice', choices: ['Positif (+)', 'Négatif (−)'], ans: isPos ? 'Positif (+)' : 'Négatif (−)', exp: isPos ? 'Positif (+).' : 'Négatif (−).' },
                  { q: 'Donne la fraction irréductible finale :', aide: 'Simplifie au maximum sans oublier le signe !', kind: 'num', ans: sc.simp, exp: `Résultat : <strong>${sc.simp}</strong>.` }
                ],
                finalQ: `Produit irréductible :`,
                finalKind: 'num', finalAns: sc.simp,
                finalExp: `<strong>${sc.simp}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Inverse & Division',
        desc: 'Distinguer opposé et inverse, puis diviser deux fractions.',
        retenir: 'Inverse de a/b = b/a (produit = 1 ; 0 n’a pas d’inverse). Division = × inverse de la 2ᵉ.',
        subSkills: [
          {
            id: 's1', label: '1. Opposé vs Inverse',
            gen: () => {
              const it = pick([
                { q: `Quel est l’<strong>inverse</strong> de ${fr(2, 5)} ?`, ans: '5/2', choices: ['5/2', '−2/5', '−5/2'], exp: `Produit = (2/5) × (5/2) = 1 → <strong>5/2</strong>.` },
                { q: `Quel est l’<strong>inverse</strong> de <strong>−3</strong> ?`, ans: '-1/3', choices: ['-1/3', '3', '1/3'], exp: `−3 = −3/1 → inverse = <strong>−1/3</strong> (même signe !).` },
                { q: `Quel est l’<strong>opposé</strong> de ${fr(4, 7)} ?`, ans: '-4/7', choices: ['-4/7', '7/4', '-7/4'], exp: `Opposé = change uniquement le signe → <strong>−4/7</strong>.` }
              ]);
              return {
                enonce: it.q,
                steps: [{ q: 'Choisis la bonne réponse :', aide: 'Inverse : on retourne (même signe) • Opposé : on change le signe.', kind: 'choice', choices: it.choices, ans: it.ans, exp: it.exp }],
                finalQ: 'Réponse :',
                finalKind: 'choice', finalChoices: it.choices, finalAns: it.ans,
                finalExp: it.exp
              };
            }
          },
          {
            id: 's2', label: '2. Diviser deux fractions',
            gen: () => {
              const sc = pick([{ n1: 3, d1: 4, n2: 9, d2: 8 }, { n1: 5, d1: 6, n2: 5, d2: 12 }, { n1: 4, d1: 5, n2: 2, d2: 3 }, { n1: 6, d1: 1, n2: 3, d2: 2 }]);
              const rn = sc.n1 * sc.d2, rd = sc.d1 * sc.n2, simp = frPlain(rn, rd);
              return {
                enonce: `Calcule ${fr(sc.n1, sc.d1)} ÷ ${fr(sc.n2, sc.d2)} (forme irréductible <strong>a/b</strong>) :`,
                steps: [
                  { q: `Quel est l’inverse de la 2ᵉ fraction ${fr(sc.n2, sc.d2)} ?`, aide: 'Retourne la 2ᵉ fraction.', kind: 'choice', choices: [`${sc.d2}/${sc.n2}`, `${sc.d1}/${sc.n1}`, `−${sc.n2}/${sc.d2}`], ans: `${sc.d2}/${sc.n2}`, exp: `Inverse = <strong>${fr(sc.d2, sc.n2)}</strong>.` },
                  { q: `Calcule ${fr(sc.n1, sc.d1)} × ${fr(sc.d2, sc.n2)} simplifié (a/b) :`, aide: `${rn}/${rd} simplifié par ${gcd(rn, rd)}.`, kind: 'num', ans: simp, exp: `<strong>${frSimp(rn, rd)}</strong>.` }
                ],
                finalQ: `Quotient irréductible :`,
                finalKind: 'num', finalAns: simp,
                finalExp: `${fr(sc.n1, sc.d1)} × ${fr(sc.d2, sc.n2)} = <strong>${frSimp(rn, rd)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Priorités opératoires',
        desc: 'Enchaîner × / ÷ avant + / − et parenthèses.',
        retenir: 'Parenthèses d’abord, puis × et ÷, et ENFIN + et −.',
        subSkills: [
          {
            id: 's1', label: '1. Priorité × avant +/−',
            gen: () => {
              const sc = pick([
                { q: `${fr(3, 4)} − ${fr(1, 4)} × ${fr(2, 5)}`, prod: '1/10', ans: '13/20', exp: '3/4 − 2/20 = 15/20 − 2/20 = 13/20' },
                { q: `${fr(5, 6)} − ${fr(1, 6)} × ${fr(3, 5)}`, prod: '1/10', ans: '11/15', exp: '5/6 − 1/10 = 25/30 − 3/30 = 22/30 = 11/15' },
                { q: `${fr(1, 2)} + ${fr(3, 4)} × ${fr(2, 3)}`, prod: '1/2', ans: '1', exp: '1/2 + 6/12 = 1/2 + 1/2 = 1' }
              ]);
              return {
                enonce: `Calcule en respectant les priorités : <strong>${sc.q}</strong> (forme irréductible <strong>a/b</strong>).`,
                steps: [
                  { q: 'Quelle est la valeur irréductible du <strong>produit prioritaire</strong> ?', aide: 'Commence par la multiplication (jamais par l’addition/soustraction !).', kind: 'num', ans: sc.prod, exp: `Produit = <strong>${sc.prod}</strong>.` },
                  { q: 'Termine le calcul et donne la fraction irréductible finale :', aide: 'Mets au même dénominateur puis simplifie.', kind: 'num', ans: sc.ans, exp: `<strong>${sc.exp}</strong>.` }
                ],
                finalQ: 'Résultat irréductible :',
                finalKind: 'num', finalAns: sc.ans,
                finalExp: `<strong>${sc.exp}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p6', courseIdx: 3, title: '6. Problèmes de reste (2 étapes)',
        desc: 'Calculer une fraction d’une quantité puis une fraction du RESTE.',
        retenir: 'Fraction restante = 1 − p ; puis on MULTIPLIE le reste par la 2ᵉ fraction.',
        subSkills: [
          {
            id: 's1', label: '1. Fraction du reste',
            gen: () => {
              const sc = pick([
                { tot: 150, f1n: 3, f1d: 5, f2n: 1, f2d: 4, u: 'cL', r1: 60, r2: 45 },
                { tot: 180, f1n: 2, f1d: 3, f2n: 1, f2d: 5, u: 'pages', r1: 60, r2: 48 },
                { tot: 120, f1n: 1, f1d: 4, f2n: 2, f2d: 3, u: '€', r1: 90, r2: 30 }
              ]);
              return {
                enonce: `Sur <strong>${sc.tot} ${sc.u}</strong>, on utilise d’abord les <strong>${fr(sc.f1n, sc.f1d)}</strong>. Ensuite, on utilise <strong>${fr(sc.f2n, sc.f2d)} DU RESTE</strong>. Combien reste-t-il à la fin ?`,
                steps: [
                  { q: `Étape 1 : après avoir utilisé ${sc.f1n}/${sc.f1d} de ${sc.tot} ${sc.u}, combien <strong>reste-t-il</strong> (en ${sc.u}) ?`, aide: `Il reste (${sc.f1d - sc.f1n}/${sc.f1d}) × ${sc.tot}.`, kind: 'num', ans: String(sc.r1), unit: sc.u, exp: `1er reste = <strong>${sc.r1} ${sc.u}</strong>.` },
                  { q: `Étape 2 : on utilise ${sc.f2n}/${sc.f2d} de ces ${sc.r1} ${sc.u}. Combien reste-t-il <strong>à la fin</strong> (en ${sc.u}) ?`, aide: `Il reste (${sc.f2d - sc.f2n}/${sc.f2d}) × ${sc.r1}.`, kind: 'num', ans: String(sc.r2), unit: sc.u, exp: `Reste final = <strong>${sc.r2} ${sc.u}</strong>.` }
                ],
                finalQ: `Reste final (en ${sc.u}) :`,
                finalKind: 'num', finalAns: String(sc.r2), finalUnit: sc.u,
                finalExp: `1er reste = ${sc.r1} ${sc.u} → reste final = <strong>${sc.r2} ${sc.u}</strong>.`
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
            title: 'Exercice 1 • Simplification & Vocabulaire (3 pts)', kind: 'multi',
            intro: 'Donne chaque fraction sous forme irréductible a/b et réponds aux questions de cours.',
            items: [
              { lbl: 'a)', q: `Simplifie ${fr(36, 48)} :`, pts: 1, kind: 'num', ans: '3/4', corr: '÷ 12 → 3/4.' },
              { lbl: 'b)', q: `Simplifie ${fr(42, 70)} :`, pts: 1, kind: 'num', ans: '3/5', corr: '÷ 14 → 3/5.' },
              { lbl: 'c)', q: 'Vrai ou Faux : le nombre 0 possède un inverse.', pts: 0.5, kind: 'vf', ans: 'faux', corr: 'Faux : 0 n’a pas d’inverse.' },
              { lbl: 'd)', q: `Quel est l’inverse de −${fr(3, 5)} ?`, pts: 0.5, kind: 'num', ans: '-5/3', corr: '−5/3 (même signe !).' }
            ]
          },
          {
            title: 'Exercice 2 • Additions & Soustractions (4 pts)', kind: 'multi',
            intro: 'Rédige les mises au même dénominateur sur ta feuille (réponse irréductible a/b).',
            items: [
              { lbl: 'a)', q: `${fr(3, 4)} + ${fr(5, 12)} =`, pts: 1.5, kind: 'num', ans: '7/6', corr: '9/12 + 5/12 = 14/12 = 7/6.' },
              { lbl: 'b)', q: `${fr(2, 3)} − ${fr(1, 5)} =`, pts: 1.5, kind: 'num', ans: '7/15', corr: '10/15 − 3/15 = 7/15.' },
              { lbl: 'c)', q: `3 − ${fr(5, 4)} =`, pts: 1, kind: 'num', ans: '7/4', corr: '12/4 − 5/4 = 7/4.' }
            ]
          },
          {
            title: 'Exercice 3 • Multiplications (3 pts)', kind: 'multi',
            intro: 'Simplifie avant de multiplier si possible (forme irréductible a/b).',
            items: [
              { lbl: 'a)', q: `${fr(7, 5)} × ${fr(15, 14)} =`, pts: 1.5, kind: 'num', ans: ['3/2', '1.5'], corr: '105/70 = 3/2.' },
              { lbl: 'b)', q: `${fr('−4', 9)} × ${fr(3, 10)} =`, pts: 1.5, kind: 'num', ans: '-2/15', corr: '−12/90 = −2/15.' }
            ]
          },
          {
            title: 'Exercice 4 • Divisions (3 pts)', kind: 'multi',
            intro: 'Transforme chaque division en multiplication par l’inverse.',
            items: [
              { lbl: 'a)', q: `${fr(4, 5)} ÷ ${fr(2, 5)} =`, pts: 1.5, kind: 'num', ans: '2', corr: '(4/5) × (5/2) = 2.' },
              { lbl: 'b)', q: `${fr(3, 4)} ÷ ${fr(9, 8)} =`, pts: 1.5, kind: 'num', ans: '2/3', corr: '(3/4) × (8/9) = 24/36 = 2/3.' }
            ]
          },
          {
            title: 'Exercice 5 • Priorités opératoires (4 pts)', kind: 'multi',
            intro: 'Respecte strictement l’ordre des opérations (étapes exigées sur feuille).',
            items: [
              { lbl: 'a)', q: `${fr(3, 4)} − ${fr(1, 4)} × ${fr(2, 5)} =`, pts: 2, kind: 'num', ans: ['13/20', '0.65'], corr: '3/4 − 2/20 = 15/20 − 2/20 = 13/20.' },
              { lbl: 'b)', q: `(${fr(1, 2)} + ${fr(1, 3)}) × ${fr(6, 5)} =`, pts: 2, kind: 'num', ans: '1', corr: '(5/6) × (6/5) = 1.' }
            ]
          },
          {
            title: 'Exercice 6 • Problème en 2 étapes (3 pts)', kind: 'multi',
            intro: 'Une bouteille contient 150 cL de jus. Léo en boit les 3/5 le matin, puis 1/4 DU RESTE le midi.',
            items: [
              { lbl: 'a)', q: 'Combien de cL reste-t-il après le matin ?', pts: 1.5, kind: 'num', ans: '60', unit: 'cL', corr: '(2/5) × 150 = 60 cL.' },
              { lbl: 'b)', q: 'Combien de cL reste-t-il finalement après le midi ?', pts: 1.5, kind: 'num', ans: '45', unit: 'cL', corr: '(3/4) × 60 = 45 cL.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux petits défis sur les fractions :',
          items: [
            { lbl: '1.', q: 'Quelle est la moitié du tiers du quart de 120 ?', ans: '5', unit: '', corr: '120 ÷ (2 × 3 × 4) = 5.' },
            { lbl: '2.', q: 'On boit la moitié d’une carafe, puis le tiers du reste. Quelle fraction (a/b) de la carafe reste-t-il ?', ans: '1/3', unit: '', corr: '(2/3) × (1/2) = 1/3.' }
          ]
        }
      },
      B: {
        dur: '50 min', calc: 'Calculatrice interdite',
        exos: [
          {
            title: 'Exercice 1 • Simplification & Vocabulaire (3 pts)', kind: 'multi',
            intro: 'Simplifie au maximum puis réponds aux questions de cours.',
            items: [
              { lbl: 'a)', q: `Simplifie ${fr(45, 60)} :`, pts: 1, kind: 'num', ans: '3/4', corr: '÷ 15 → 3/4.' },
              { lbl: 'b)', q: `Simplifie ${fr(56, 40)} :`, pts: 1, kind: 'num', ans: '7/5', corr: '÷ 8 → 7/5.' },
              { lbl: 'c)', q: `Vrai ou Faux : ${fr('3 + 4', '5 + 4')} est égale à ${fr(3, 5)}.`, pts: 0.5, kind: 'vf', ans: 'faux', corr: 'Faux : 7/9 ≠ 3/5.' },
              { lbl: 'd)', q: 'Quel est l’inverse de −4 (forme −a/b) ?', pts: 0.5, kind: 'num', ans: '-1/4', corr: '−1/4.' }
            ]
          },
          {
            title: 'Exercice 2 • Additions & Soustractions (4 pts)', kind: 'multi',
            intro: 'Donne chaque résultat sous forme irréductible a/b.',
            items: [
              { lbl: 'a)', q: `${fr(2, 3)} + ${fr(5, 6)} =`, pts: 1.5, kind: 'num', ans: ['3/2', '1.5'], corr: '4/6 + 5/6 = 9/6 = 3/2.' },
              { lbl: 'b)', q: `${fr(3, 4)} − ${fr(2, 5)} =`, pts: 1.5, kind: 'num', ans: ['7/20', '0.35'], corr: '15/20 − 8/20 = 7/20.' },
              { lbl: 'c)', q: `2 + ${fr(3, 5)} =`, pts: 1, kind: 'num', ans: ['13/5', '2.6'], corr: '10/5 + 3/5 = 13/5.' }
            ]
          },
          {
            title: 'Exercice 3 • Multiplications (3 pts)', kind: 'multi',
            intro: 'Simplifie avant de multiplier.',
            items: [
              { lbl: 'a)', q: `${fr(9, 4)} × ${fr(8, 3)} =`, pts: 1.5, kind: 'num', ans: '6', corr: '72/12 = 6.' },
              { lbl: 'b)', q: `${fr('−5', 6)} × ${fr('−9', 10)} =`, pts: 1.5, kind: 'num', ans: ['3/4', '0.75'], corr: '(−)×(−)=+ → 45/60 = 3/4.' }
            ]
          },
          {
            title: 'Exercice 4 • Divisions (3 pts)', kind: 'multi',
            intro: 'Multiplie par l’inverse de la 2ᵉ fraction.',
            items: [
              { lbl: 'a)', q: `6 ÷ ${fr(3, 2)} =`, pts: 1.5, kind: 'num', ans: '4', corr: '6 × (2/3) = 4.' },
              { lbl: 'b)', q: `${fr(5, 6)} ÷ ${fr(5, 12)} =`, pts: 1.5, kind: 'num', ans: '2', corr: '(5/6) × (12/5) = 2.' }
            ]
          },
          {
            title: 'Exercice 5 • Priorités opératoires (4 pts)', kind: 'multi',
            intro: 'Rédige toutes les étapes sur ta feuille.',
            items: [
              { lbl: 'a)', q: `${fr(5, 6)} − ${fr(1, 6)} × ${fr(3, 5)} =`, pts: 2, kind: 'num', ans: '11/15', corr: '25/30 − 3/30 = 22/30 = 11/15.' },
              { lbl: 'b)', q: `(${fr(2, 3)} − ${fr(1, 6)}) ÷ ${fr(5, 4)} =`, pts: 2, kind: 'num', ans: ['2/5', '0.4'], corr: '(1/2) × (4/5) = 2/5.' }
            ]
          },
          {
            title: 'Exercice 6 • Problème en 2 étapes (3 pts)', kind: 'multi',
            intro: 'Maya lit les 2/3 d’un roman de 180 pages la 1ʳᵉ semaine, puis 1/5 DU RESTE le dimanche.',
            items: [
              { lbl: 'a)', q: 'Combien de pages lui reste-t-il après la 1ʳᵉ semaine ?', pts: 1.5, kind: 'num', ans: '60', unit: 'pages', corr: '(1/3) × 180 = 60 pages.' },
              { lbl: 'b)', q: 'Combien de pages lui reste-t-il encore à lire après dimanche ?', pts: 1.5, kind: 'num', ans: '48', unit: 'pages', corr: '(4/5) × 60 = 48 pages.' }
            ]
          }
        ],
        defi: {
          intro: 'Défis de calcul mental :',
          items: [
            { lbl: '1.', q: `Calcule ${fr(1, 2)} + ${fr(1, 4)} + ${fr(1, 8)} (forme a/b) :`, ans: '7/8', unit: '', corr: '4/8 + 2/8 + 1/8 = 7/8.' },
            { lbl: '2.', q: 'Quel nombre a pour inverse 0,25 ?', ans: '4', unit: '', corr: '0,25 = 1/4 → inverse = 4.' }
          ]
        }
      }
    }
  };

  /* ========================================================================
   * 4. CHAPITRE 5 : CALCUL LITTÉRAL & ÉQUATIONS (APPROFONDI)
   *    6 parties • 14 sous-compétences • Cours 5 sections • D.S. A & B (20+ items / 20 pts)
   * ======================================================================== */
  DATA['calcul-litteral-equations'] = {
    isDeep: true,
    retenir: 'Réduire = regrouper les termes de même famille (x², x, nombres). Développer : k(a + b) = ka + kb. Équation : conserver l’égalité en effectuant la même opération des deux côtés, puis VÉRIFIER sa solution.',
    piege: '1) 5x + 3 ≠ 8x ! 2) x + x = 2x MAIS x × x = x² ! 3) −4(2x − 3) = −8x + 12 (attention au double moins !). 4) Pour 3x = 12, on DIVISE par 3 (x = 4), on ne soustrait pas 3.',
    coursSections: [
      {
        title: '1. Conventions d’écriture & Substitution',
        boxTitle: 'Règles de simplification d’écriture',
        boxHtml: 'On peut supprimer le signe × devant une lettre ou une parenthèse :<br>• <strong>3 × x = 3x</strong> &nbsp;•&nbsp; <strong>1 × x = x</strong> &nbsp;•&nbsp; <strong>0 × x = 0</strong> &nbsp;•&nbsp; <strong>x × x = x²</strong>.<br>Pour <strong>substituer</strong> (remplacer x par un nombre), on <strong>réintroduit le signe ×</strong> et on met des <strong>parenthèses autour d’un nombre négatif</strong>.',
        seyesTitle: 'Exemples avec A = −4(2x − 3)',
        seyesLines: [
          'Pour x = −5 : A = −4 × (2 × (−5) − 3) = −4 × (−10 − 3) = −4 × (−13) = 52.',
          `Pour x = ${fr(3, 2)} : A = −4 × (2 × ${fr(3, 2)} − 3) = −4 × (3 − 3) = −4 × 0 = 0.`
        ],
        counterEx: 'Pour x = 5, l’expression 3x vaut 3 × 5 = 15 (et JAMAIS 35 !).'
      },
      {
        title: '2. Réduire une expression (Addition vs Multiplication)',
        boxTitle: 'Règle des familles',
        boxHtml: '• Dans une <strong>somme</strong>, on regroupe uniquement les termes de <strong>même famille</strong> : les x² avec les x², les x avec les x, les nombres avec les nombres.<br>• Dans un <strong>produit</strong>, on multiplie les nombres entre eux et les lettres entre elles : <strong>3x × 4x = 12x²</strong>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '3x + 5 + 2x − 1 = 5x + 4   •   2x² − 3x + x² + 5x = 3x² + 2x.',
          'x + x = 2x   MAIS   x × x = x².'
        ],
        counterEx: '5x + 3 NE SE RÉDUIT PAS en 8x (pour x = 1 : 5×1 + 3 = 8, mais pour x = 2 : 5×2 + 3 = 13 ≠ 8×2 = 16 !).'
      },
      {
        title: '3. Développer (Distributivité simple) & Signe « − » devant parenthèses',
        boxTitle: 'Formules',
        boxHtml: '• <strong>k(a + b) = ka + kb</strong> &nbsp;et&nbsp; <strong>k(a − b) = ka − kb</strong>.<br>• <strong>Signe « − » devant une parenthèse :</strong> on supprime les parenthèses en <strong>changeant TOUS les signes à l’intérieur</strong> : −(3x − 5) = −3x + 5.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '−4(2x − 3) = (−4) × 2x + (−4) × (−3) = −8x + 12.',
          '5x − (2x − 7) = 5x − 2x + 7 = 3x + 7.'
        ],
        trap: 'N’oublie jamais de distribuer k sur le DEUXIÈME terme de la parenthèse !'
      },
      {
        title: '4. Tester une égalité & Résoudre une équation',
        boxTitle: 'Principe de la balance & Rédaction',
        boxHtml: 'On ne change pas les solutions d’une équation si on ajoute, soustrait, multiplie ou divise (par un nombre ≠ 0) les <strong>deux membres par un même nombre</strong>.',
        brevetModel: `« Résoudre 5x + 3 = 2x + 15 :<br>5x − 2x + 3 = 15  →  3x + 3 = 15  →  3x = 12  →  x = ${fr(12, 3)} = <strong>4</strong>.<br>Vérification : 5×4 + 3 = 23 et 2×4 + 15 = 23 ✓. La solution de l’équation est 4. »`,
        remarques: [
          'Une solution d’équation peut être une <strong>fraction irréductible</strong> (ex : 3x = 5 → x = 5/3) : garde la valeur exacte !',
          '<strong>Cas limites :</strong> 0x = 0 (tous les nombres sont solutions) • 0x = 5 (aucune solution).'
        ]
      },
      {
        title: '5. Mettre un problème en équation (4 étapes)',
        boxTitle: 'Méthode Brevet',
        boxHtml: '1) <strong>Choix de l’inconnue :</strong> « Soit x le nombre cherché… »<br>2) <strong>Mise en équation :</strong> traduire l’énoncé par une égalité.<br>3) <strong>Résolution</strong> de l’équation.<br>4) <strong>Vérification et phrase réponse</strong> avec l’unité.',
        seyesTitle: 'Exemple',
        seyesLines: [
          '« Je multiplie x par 3 et j’ajoute −5 : j’obtiens 10. »',
          '3x − 5 = 10 → 3x = 15 → x = 5 (vérif. 3×5 − 5 = 10 ✓).'
        ]
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Substituer & Tester',
        desc: 'Calculer pour un entier négatif, pour une fraction (ex : 3/2) et tester une égalité.',
        retenir: 'Toujours mettre des parenthèses autour d’un nombre négatif et calculer gauche/droite séparément.',
        subSkills: [
          {
            id: 's1', label: '1. Entier négatif',
            gen: () => {
              const k = pick([-4, -3, -2]), a = pick([2, 3]), b = pick([-5, -3, 2, 4]);
              const x = pick([-5, -4, -3, -2]);
              const inside = a * x + b, ans = k * inside;
              const expr = `${fmtS(k)}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`;
              return {
                enonce: `Soit <strong>A = ${expr}</strong>. Calcule A pour <strong>x = ${fmtS(x)}</strong>.`,
                steps: [
                  { q: `Calcule d’abord l’intérieur de la parenthèse : <strong>${a} × (${fmtS(x)}) ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}</strong> :`, aide: `Calcule ${a * x} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}.`, kind: 'num', ans: String(inside), exp: `Parenthèse = <strong>${fmtS(inside)}</strong>.` },
                  { q: `Multiplie par ${fmtS(k)} : <strong>${fmtS(k)} × (${fmtS(inside)})</strong> :`, aide: 'Attention à la règle des signes !', kind: 'num', ans: String(ans), exp: `A = <strong>${fmtS(ans)}</strong>.` }
                ],
                finalQ: `Valeur de A pour x = ${fmtS(x)} :`,
                finalKind: 'num', finalAns: String(ans),
                finalExp: `A = ${fmtS(k)} × (${fmtS(inside)}) = <strong>${fmtS(ans)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Substituer une fraction',
            gen: () => {
              const sc = pick([
                { expr: '−4(2x − 3)', xTxt: fr(3, 2), inVal: 0, ans: 0 },
                { expr: '6(2x − 1)', xTxt: fr(3, 2), inVal: 2, ans: 12 },
                { expr: '−3(2x − 5)', xTxt: fr(5, 2), inVal: 0, ans: 0 },
                { expr: '4(3x − 2)', xTxt: fr(2, 3), inVal: 0, ans: 0 },
                { expr: '5(3x + 1)', xTxt: fr(2, 3), inVal: 3, ans: 15 }
              ]);
              return {
                enonce: `Calcule <strong>A = ${sc.expr}</strong> pour <strong>x = ${sc.xTxt}</strong>.`,
                steps: [
                  { q: 'Calcule d’abord l’intérieur de la parenthèse (la fraction se simplifie !) :', aide: 'Par exemple, 2 × (3/2) = 3 !', kind: 'num', ans: String(sc.inVal), exp: `Intérieur de la parenthèse = <strong>${sc.inVal}</strong>.` },
                  { q: 'Calcule la valeur finale de A :', aide: 'Multiplie par le facteur devant la parenthèse.', kind: 'num', ans: String(sc.ans), exp: `A = <strong>${sc.ans}</strong>.` }
                ],
                finalQ: `Valeur exacte de A :`,
                finalKind: 'num', finalAns: String(sc.ans),
                finalExp: `Parenthèse = ${sc.inVal} → A = <strong>${sc.ans}</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Tester une égalité',
            gen: () => {
              const a = pick([3, 4, 5]), b = pick([-2, 2, 4, 5]), x = pick([2, 3, 4]);
              const ok = Math.random() < 0.55;
              const c = a - 1, lhs = a * x + b;
              const d = ok ? (lhs - c * x) : (lhs - c * x + pick([2, -3]));
              const rhs = c * x + d;
              const fE = (co, cs) => `${co}x ${cs >= 0 ? '+ ' + cs : '− ' + Math.abs(cs)}`;
              return {
                enonce: `Teste si <strong>x = ${x}</strong> est solution de <strong>${fE(a, b)} = ${fE(c, d)}</strong>.`,
                steps: [
                  { q: `Membre de gauche (${fE(a, b)}) pour x = ${x} :`, aide: `${a} × ${x} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}.`, kind: 'num', ans: String(lhs), exp: `Gauche = <strong>${lhs}</strong>.` },
                  { q: `Membre de droite (${fE(c, d)}) pour x = ${x} :`, aide: `${c} × ${x} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}.`, kind: 'num', ans: String(rhs), exp: `Droite = <strong>${rhs}</strong>.` },
                  { q: `Conclus : x = ${x} est-il solution ?`, aide: `Compare ${lhs} et ${rhs}.`, kind: 'choice', choices: ['Oui', 'Non'], ans: ok ? 'Oui' : 'Non', exp: ok ? `${lhs} = ${rhs} → <strong>Oui</strong>.` : `${lhs} ≠ ${rhs} → <strong>Non</strong>.` }
                ],
                finalQ: `x = ${x} est-il solution ?`,
                finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: ok ? 'Oui' : 'Non',
                finalExp: `Gauche = ${lhs}, Droite = ${rhs} → <strong>${ok ? 'Oui' : 'Non'}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Réduire (Somme & Produit)',
        desc: 'Regrouper les familles (x², x, nombres) et distinguer 2x de x².',
        retenir: 'x + x = 2x • x × x = x² • On ne mélange jamais x², x et les nombres dans une somme !',
        subSkills: [
          {
            id: 's1', label: '1. Somme (x et nombres)',
            gen: () => {
              const a = pick([3, 5, 7]), c = pick([-4, -2, 2, 3]), b = pick([-3, 2, 5]), d = pick([-4, -1, 4, 7]);
              const sx = a + c, sn = b + d;
              const expr = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} ${c >= 0 ? '+ ' + c + 'x' : '− ' + Math.abs(c) + 'x'} ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}`;
              const good = `${sx}x ${sn >= 0 ? '+ ' + sn : '− ' + Math.abs(sn)}`;
              const choices = Array.from(new Set([good, `${sx + sn}x`, `${a - c}x ${sn >= 0 ? '+ ' + sn : '− ' + Math.abs(sn)}`, `${sx}x ${b - d >= 0 ? '+ ' + (b - d) : '− ' + Math.abs(b - d)}`])).sort(() => Math.random() - 0.5);
              return {
                enonce: `Réduis : <strong>${expr}</strong>`,
                steps: [
                  { q: `Famille des x : ${a} + (${c}) = ?`, aide: 'Additionne les coefficients devant x.', kind: 'num', ans: String(sx), exp: `<strong>${sx}x</strong>.` },
                  { q: `Choisis la forme réduite finale :`, aide: `Famille des nombres : ${b} + (${d}) = ${sn}.`, kind: 'choice', choices, ans: good, exp: `<strong>${good}</strong>.` }
                ],
                finalQ: `Forme réduite de ${expr} :`,
                finalKind: 'choice', finalChoices: choices, finalAns: good,
                finalExp: `<strong>${good}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Produits (3x × 4x)',
            gen: () => {
              const a = pick([2, 3, 4, 5]), b = pick([2, 3, 4, 6]);
              const prod = a * b;
              const good = `${prod}x²`;
              const choices = [good, `${prod}x`, `${a + b}x²`, `${a + b}x`].sort(() => Math.random() - 0.5);
              return {
                enonce: `Réduis le produit : <strong>${a}x × ${b}x</strong>`,
                steps: [
                  { q: `Multiplie les nombres (${a} × ${b}) :`, aide: `${a} × ${b}.`, kind: 'num', ans: String(prod), exp: `${a} × ${b} = <strong>${prod}</strong>.` },
                  { q: `Et x × x = x² ! Choisis le résultat final :`, aide: 'Ne confonds pas x × x (= x²) avec x + x (= 2x).', kind: 'choice', choices, ans: good, exp: `${a}x × ${b}x = <strong>${good}</strong>.` }
                ],
                finalQ: `Résultat de ${a}x × ${b}x :`,
                finalKind: 'choice', finalChoices: choices, finalAns: good,
                finalExp: `(${a}×${b}) × (x×x) = <strong>${good}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Développer & Parenthèses',
        desc: 'Distributivité simple (k > 0 et k < 0) et suppression de parenthèses −(...).',
        retenir: 'k(a + b) = ka + kb • −(a − b) = −a + b.',
        subSkills: [
          {
            id: 's1', label: '1. Facteur k négatif',
            gen: () => {
              const k = pick([-5, -4, -3, -2]), a = pick([2, 3]), b = pick([-5, -4, -3, -2, 3, 4]);
              const ka = k * a, kb = k * b;
              const expr = `${fmtS(k)}(${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)})`;
              const good = `${fmtS(ka)}x ${kb >= 0 ? '+ ' + kb : '− ' + Math.abs(kb)}`;
              const choices = Array.from(new Set([good, `${fmtS(ka)}x ${kb >= 0 ? '− ' + kb : '+ ' + Math.abs(kb)}`, `${fmtS(ka)}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}`, `${fmtS(ka + kb)}x`])).sort(() => Math.random() - 0.5);
              return {
                enonce: `Développe : <strong>${expr}</strong>`,
                steps: [
                  { q: `1er produit : ${fmtS(k)} × ${a} = ?`, aide: 'Multiplie k par le coefficient de x.', kind: 'num', ans: String(ka), exp: `${fmtS(ka)}x.` },
                  { q: `2e produit : ${fmtS(k)} × (${fmtS(b)}) = ?`, aide: 'Attention au double moins si b < 0 !', kind: 'num', ans: String(kb), exp: `${fmtS(kb)}.` },
                  { q: 'Choisis l’expression développée exacte :', aide: `Assemble ${fmtS(ka)}x et ${fmtS(kb)}.`, kind: 'choice', choices, ans: good, exp: `<strong>${good}</strong>.` }
                ],
                finalQ: `Développement de ${expr} :`,
                finalKind: 'choice', finalChoices: choices, finalAns: good,
                finalExp: `${expr} = <strong>${good}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Développer puis réduire',
            gen: () => {
              const sc = pick([
                { q: '3(2x + 4) − 5x', dev: '6x + 12 − 5x', good: 'x + 12', w1: 'x + 4', w2: '11x + 12' },
                { q: '5x − (2x − 7)', dev: '5x − 2x + 7', good: '3x + 7', w1: '3x − 7', w2: '7x − 7' },
                { q: '2(3x − 5) + 4x', dev: '6x − 10 + 4x', good: '10x − 10', w1: '10x − 5', w2: '2x − 10' }
              ]);
              const choices = [sc.good, sc.w1, sc.w2].sort(() => Math.random() - 0.5);
              return {
                enonce: `Développe puis réduis : <strong>${sc.q}</strong>`,
                steps: [
                  { q: 'Choisis le résultat final après développement et réduction :', aide: `Étape intermédiaire : ${sc.dev}.`, kind: 'choice', choices, ans: sc.good, exp: `${sc.q} = ${sc.dev} = <strong>${sc.good}</strong>.` }
                ],
                finalQ: `Forme développée réduite de ${sc.q} :`,
                finalKind: 'choice', finalChoices: choices, finalAns: sc.good,
                finalExp: `${sc.dev} = <strong>${sc.good}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p4', courseIdx: 3, title: '4. Équations ax + b = c',
        desc: 'Résoudre une équation en 2 étapes (balance).',
        retenir: 'Éliminer b par +/−, puis diviser par le coefficient a.',
        subSkills: [
          {
            id: 's1', label: '1. Solutions entières',
            gen: () => {
              const a = pick([2, 3, 4, 5, 6]), x = pick([-4, -3, -2, 2, 3, 4, 5, 6]), b = pick([-7, -5, 3, 4, 7]);
              const c = a * x + b, rhs = c - b;
              const eq = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${fmtS(c)}`;
              return {
                enonce: `Résous l’équation : <strong>${eq}</strong>`,
                steps: [
                  { q: `Isole ${a}x : que vaut <strong>${a}x</strong> ?`, aide: `Calcule ${fmtS(c)} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)}.`, kind: 'num', ans: String(rhs), exp: `${a}x = <strong>${fmtS(rhs)}</strong>.` },
                  { q: `Divise par ${a} pour trouver <strong>x</strong> :`, aide: `${fmtS(rhs)} ÷ ${a}.`, kind: 'num', ans: String(x), exp: `x = <strong>${fmtS(x)}</strong>.` }
                ],
                finalQ: `Solution x de ${eq} :`,
                finalKind: 'num', finalAns: String(x),
                finalExp: `${a}x = ${fmtS(rhs)} → <strong>x = ${fmtS(x)}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Équations ax + b = cx + d',
        desc: 'Solutions entières ET solutions fractionnaires exactes.',
        retenir: 'Regrouper les x à gauche, les nombres à droite, puis diviser (garder la fraction irréductible si besoin !).',
        subSkills: [
          {
            id: 's1', label: '1. Solutions entières',
            gen: () => {
              const c = pick([2, 3, 4]), diff = pick([2, 3, 4]), a = c + diff;
              const x = pick([-4, -3, 2, 3, 4, 5]), b = pick([-5, -3, 3, 6]);
              const d = a * x + b - c * x, rhs = d - b;
              const eq = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${c}x ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}`;
              return {
                enonce: `Résous : <strong>${eq}</strong>`,
                steps: [
                  { q: `Retire ${c}x des deux côtés : combien de x à gauche ?`, aide: `${a} − ${c}.`, kind: 'num', ans: String(diff), exp: `<strong>${diff}x</strong>.` },
                  { q: `Passe la constante à droite : que vaut ${diff}x ?`, aide: `${fmtS(d)} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)}.`, kind: 'num', ans: String(rhs), exp: `${diff}x = <strong>${fmtS(rhs)}</strong>.` },
                  { q: `Divise par ${diff} pour trouver x :`, aide: `${fmtS(rhs)} ÷ ${diff}.`, kind: 'num', ans: String(x), exp: `<strong>x = ${fmtS(x)}</strong>.` }
                ],
                finalQ: `Solution x :`,
                finalKind: 'num', finalAns: String(x),
                finalExp: `${diff}x = ${fmtS(rhs)} → <strong>x = ${fmtS(x)}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Solutions fractionnaires',
            gen: () => {
              const sc = pick([
                { eq: '3x + 2 = x + 7', diff: 2, rhs: 5, ans: ['5/2', '2.5'] },
                { eq: '5x − 1 = 2x + 4', diff: 3, rhs: 5, ans: ['5/3'] },
                { eq: '6x + 1 = 2x + 4', diff: 4, rhs: 3, ans: ['3/4', '0.75'] },
                { eq: '7x − 2 = 2x + 5', diff: 5, rhs: 7, ans: ['7/5', '1.4'] }
              ]);
              return {
                enonce: `Résous et donne la solution exacte (forme fractionnaire <strong>a/b</strong>) : <strong>${sc.eq}</strong>`,
                steps: [
                  { q: `Après regroupement des x à gauche et des nombres à droite, on obtient ${sc.diff}x = ?`, aide: 'Regroupe les constantes à droite.', kind: 'num', ans: String(sc.rhs), exp: `${sc.diff}x = <strong>${sc.rhs}</strong>.` },
                  { q: `Divise par ${sc.diff} pour donner x sous forme exacte (ex : 5/3) :`, aide: `x = ${sc.rhs}/${sc.diff}.`, kind: 'num', ans: sc.ans, exp: `x = <strong>${sc.ans[0]}</strong>.` }
                ],
                finalQ: `Solution exacte x (forme a/b) :`,
                finalKind: 'num', finalAns: sc.ans,
                finalExp: `${sc.diff}x = ${sc.rhs} → <strong>x = ${sc.ans[0]}</strong>.`
              };
            }
          }
        ]
      },
      {
        id: 'p6', courseIdx: 4, title: '6. Mise en équation',
        desc: 'Traduire un programme de calcul ou un problème géométrique en équation.',
        retenir: '1) Choisir x • 2) Écrire l’équation • 3) Résoudre • 4) Vérifier.',
        subSkills: [
          {
            id: 's1', label: '1. Programme / Géométrie',
            gen: () => {
              const pb = pick([
                { q: 'Je choisis un nombre x, je le multiplie par 3 et j’ajoute −5 : j’obtiens 10. Quel nombre ai-je choisi ?', eq: '3x − 5 = 10', ans: 5, u: '' },
                { q: 'Un rectangle a pour largeur x et pour longueur (x + 4). Son périmètre vaut 28 cm. Quelle est sa largeur x (en cm) ?', eq: '4x + 8 = 28', ans: 5, u: 'cm' },
                { q: 'Un carré a pour côté (x + 2) cm et son périmètre vaut 36 cm. Trouve x (en cm).', eq: '4(x + 2) = 36', ans: 7, u: 'cm' }
              ]);
              return {
                enonce: pb.q,
                steps: [
                  { q: `On traduit l’énoncé par l’équation <strong>${pb.eq}</strong>. Résous-la pour trouver x :`, aide: 'Isole x étape par étape puis vérifie dans l’énoncé !', kind: 'num', ans: String(pb.ans), unit: pb.u, exp: `${pb.eq} → <strong>x = ${pb.ans} ${pb.u}</strong>.` }
                ],
                finalQ: `Valeur de x${pb.u ? ' (en ' + pb.u + ')' : ''} :`,
                finalKind: 'num', finalAns: String(pb.ans), finalUnit: pb.u,
                finalExp: `Équation ${pb.eq} → <strong>x = ${pb.ans} ${pb.u}</strong>.`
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
            title: 'Exercice 1 • Substitution (entier négatif & fraction) (4 pts)', kind: 'multi',
            intro: 'On considère l’expression A = −4(2x − 3). Calcule A pour chacune des deux valeurs :',
            items: [
              { lbl: 'a)', q: 'Pour x = −5 :', pts: 2, kind: 'num', ans: '52', corr: '−4 × (2×(−5) − 3) = −4 × (−13) = 52.' },
              { lbl: 'b)', q: `Pour x = ${fr(3, 2)} :`, pts: 2, kind: 'num', ans: '0', corr: '−4 × (3 − 3) = 0.' }
            ]
          },
          {
            title: 'Exercice 2 • Réduire sommes et produits (3 pts)', kind: 'multi',
            intro: 'Choisis la forme réduite exacte (attention aux pièges x+x vs x×x !).',
            items: [
              { lbl: 'a)', q: '3x + 5 + 2x − 1 =', pts: 1, kind: 'choice', choices: ['5x + 4', '9x', '5x + 6'], ans: '5x + 4', corr: '5x + 4.' },
              { lbl: 'b)', q: '4x × 3x =', pts: 1, kind: 'choice', choices: ['12x²', '12x', '7x²'], ans: '12x²', corr: '12x².' },
              { lbl: 'c)', q: 'Vrai ou Faux : 5x + 3 = 8x pour tout nombre x.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : contre-exemple pour x = 2 → 13 ≠ 16.' }
            ]
          },
          {
            title: 'Exercice 3 • Développer & Parenthèses (3 pts)', kind: 'multi',
            intro: 'Développe et réduis sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'A = −4(2x − 3) =', pts: 1.5, kind: 'choice', choices: ['−8x + 12', '−8x − 12', '−8x − 3'], ans: '−8x + 12', corr: '−8x + 12.' },
              { lbl: 'b)', q: 'B = 5x − (2x − 7) =', pts: 1.5, kind: 'choice', choices: ['3x + 7', '3x − 7', '7x − 7'], ans: '3x + 7', corr: '5x − 2x + 7 = 3x + 7.' }
            ]
          },
          {
            title: 'Exercice 4 • Tester une égalité (2 pts)', kind: 'multi',
            intro: 'Calcule chaque membre séparément sur ta feuille puis réponds.',
            items: [
              { lbl: 'a)', q: 'x = 4 est-il solution de 3x + 2 = 2x + 6 ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 14 = 14.' },
              { lbl: 'b)', q: 'x = 2 est-il solution de 5x − 1 = 3x + 4 ?', pts: 1, kind: 'yn', ans: 'non', corr: 'Non : 9 ≠ 10.' }
            ]
          },
          {
            title: 'Exercice 5 • Résoudre des équations (5 pts)', kind: 'multi',
            intro: 'Rédige toutes les étapes et donne les solutions exactes (fraction a/b si besoin).',
            items: [
              { lbl: 'a)', q: '4x − 7 = 9 → x =', pts: 1.5, kind: 'num', ans: '4', corr: '4x = 16 → x = 4.' },
              { lbl: 'b)', q: '5x + 3 = 2x + 15 → x =', pts: 1.5, kind: 'num', ans: '4', corr: '3x = 12 → x = 4.' },
              { lbl: 'c)', q: '3x + 2 = x + 7 → x =', pts: 2, kind: 'num', ans: ['5/2', '2.5'], corr: '2x = 5 → x = 5/2 (= 2,5).' }
            ]
          },
          {
            title: 'Exercice 6 • Mise en équation (3 pts)', kind: 'multi',
            intro: 'Résous chaque problème en posant une équation sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'Je choisis x, je multiplie par 3 et j’ajoute −5 : j’obtiens 10. Que vaut x ?', pts: 1.5, kind: 'num', ans: '5', corr: '3x − 5 = 10 → x = 5.' },
              { lbl: 'b)', q: 'Un carré de côté (x + 2) cm a un périmètre de 28 cm. Que vaut x (en cm) ?', pts: 1.5, kind: 'num', ans: '5', unit: 'cm', corr: '4(x + 2) = 28 → x + 2 = 7 → x = 5 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis algébriques :',
          items: [
            { lbl: '1.', q: 'Trois entiers consécutifs ont pour somme 75. Quel est le PLUS PETIT des trois ?', ans: '24', unit: '', corr: 'x + (x+1) + (x+2) = 75 → 3x = 72 → 24.' },
            { lbl: '2.', q: 'Résous l’équation avec distributivité : 2(3x − 4) = 4x + 6. Donne x :', ans: '7', unit: '', corr: '6x − 8 = 4x + 6 → 2x = 14 → x = 7.' }
          ]
        }
      },
      B: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          {
            title: 'Exercice 1 • Substitution (entier négatif & fraction) (4 pts)', kind: 'multi',
            intro: 'On considère B = −3(2x − 5). Calcule B pour chacune des valeurs :',
            items: [
              { lbl: 'a)', q: 'Pour x = −4 :', pts: 2, kind: 'num', ans: '39', corr: '−3 × (−8 − 5) = −3 × (−13) = 39.' },
              { lbl: 'b)', q: `Pour x = ${fr(5, 2)} :`, pts: 2, kind: 'num', ans: '0', corr: '−3 × (5 − 5) = 0.' }
            ]
          },
          {
            title: 'Exercice 2 • Réduire sommes et produits (3 pts)', kind: 'multi',
            intro: 'Choisis la forme réduite exacte.',
            items: [
              { lbl: 'a)', q: '7x − 2 − 4x + 9 =', pts: 1, kind: 'choice', choices: ['3x + 7', '10x', '3x − 11'], ans: '3x + 7', corr: '3x + 7.' },
              { lbl: 'b)', q: '5x × 2x =', pts: 1, kind: 'choice', choices: ['10x²', '10x', '7x²'], ans: '10x²', corr: '10x².' },
              { lbl: 'c)', q: 'Vrai ou Faux : x + x = x² pour tout nombre x.', pts: 1, kind: 'vf', ans: 'faux', corr: 'Faux : x + x = 2x (contre-exemple x = 3 → 6 ≠ 9).' }
            ]
          },
          {
            title: 'Exercice 3 • Développer & Parenthèses (3 pts)', kind: 'multi',
            intro: 'Développe et réduis sur ta feuille.',
            items: [
              { lbl: 'a)', q: 'B = −3(2x − 5) =', pts: 1.5, kind: 'choice', choices: ['−6x + 15', '−6x − 15', '−6x − 5'], ans: '−6x + 15', corr: '−6x + 15.' },
              { lbl: 'b)', q: 'C = 3(2x + 4) − 5x =', pts: 1.5, kind: 'choice', choices: ['x + 12', 'x + 4', '11x + 12'], ans: 'x + 12', corr: '6x + 12 − 5x = x + 12.' }
            ]
          },
          {
            title: 'Exercice 4 • Tester une égalité (2 pts)', kind: 'multi',
            intro: 'Justifie sur ta feuille en calculant séparément.',
            items: [
              { lbl: 'a)', q: 'x = 3 est-il solution de 5x − 2 = 3x + 6 ?', pts: 1, kind: 'yn', ans: 'non', corr: 'Non : 13 ≠ 15.' },
              { lbl: 'b)', q: 'x = −2 est-il solution de 4x + 10 = −x ?', pts: 1, kind: 'yn', ans: 'oui', corr: 'Oui : 4×(−2)+10 = 2 et −(−2) = 2.' }
            ]
          },
          {
            title: 'Exercice 5 • Résoudre des équations (5 pts)', kind: 'multi',
            intro: 'Donne chaque solution exacte (fraction irréductible a/b si besoin).',
            items: [
              { lbl: 'a)', q: '6x + 4 = −8 → x =', pts: 1.5, kind: 'num', ans: '-2', corr: '6x = −12 → x = −2.' },
              { lbl: 'b)', q: '7x − 5 = 3x − 17 → x =', pts: 1.5, kind: 'num', ans: '-3', corr: '4x = −12 → x = −3.' },
              { lbl: 'c)', q: '5x − 1 = 2x + 4 → x =', pts: 2, kind: 'num', ans: '5/3', corr: '3x = 5 → x = 5/3.' }
            ]
          },
          {
            title: 'Exercice 6 • Mise en équation (3 pts)', kind: 'multi',
            intro: 'Pose l’équation sur ta feuille et résous.',
            items: [
              { lbl: 'a)', q: '4x − 7 = 21 (programme de calcul Scratch). Quelle valeur de x ?', pts: 1.5, kind: 'num', ans: '7', corr: '4x = 28 → x = 7.' },
              { lbl: 'b)', q: 'Un rectangle de largeur x et de longueur (x + 4) a un périmètre de 28 cm. Que vaut x (en cm) ?', pts: 1.5, kind: 'num', ans: '5', unit: 'cm', corr: '4x + 8 = 28 → 4x = 20 → x = 5 cm.' }
            ]
          }
        ],
        defi: {
          intro: 'Deux défis algébriques :',
          items: [
            { lbl: '1.', q: 'Résous : 3(x + 2) = 2(x + 7). Donne x :', ans: '8', unit: '', corr: '3x + 6 = 2x + 14 → x = 8.' },
            { lbl: '2.', q: 'Quel nombre ajouté à son double et à son triple donne 42 ?', ans: '7', unit: '', corr: 'x + 2x + 3x = 6x = 42 → x = 7.' }
          ]
        }
      }
    }
  };
})();
