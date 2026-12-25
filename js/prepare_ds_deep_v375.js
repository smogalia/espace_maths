/* ==========================================================================
 * 🏅 CONTENU EXCELLENCE ★★★ (v400) — CH. 14 ARITHMÉTIQUE & CH. 2 PYTHAGORE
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
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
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
    isExcellence: true,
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
              const b = randInt(3, 14), k = randInt(4, 15);
              const a = b * k;
              const good = `${a} est un multiple de ${b} (et ${b} divise ${a})`;
              const w1 = `${b} est un multiple de ${a}`;
              const w2 = `${a} est un diviseur de ${b}`;
              const w3 = `${a} divise ${b}`;
              const choices = [good, w1, w2, w3].sort(() => Math.random() - 0.5);
              return {
                enonce: `On donne l’égalité exacte : <strong>${a} = ${b} × ${k}</strong>.`,
                steps: [
                  { q: `Entre ${a} et ${b}, lequel est le PLUS GRAND (le multiple) ?`, aide: 'Le multiple non nul est toujours le plus grand des deux nombres.', kind: 'select', choices: [String(a), String(b)], ans: String(a), exp: `<strong>${a}</strong> est le multiple ; <strong>${b}</strong> est le diviseur.` },
                  { q: 'Choisis l’affirmation mathématiquement EXACTE :', aide: 'Relis le tableau des 4 phrases équivalentes dans le cours.', kind: 'select', choices, ans: good, exp: `<strong>${good}</strong>.` }
                ],
                finalQ: `Quelle affirmation découle de ${a} = ${b} × ${k} ?`,
                finalKind: 'select', finalChoices: choices, finalAns: good,
                corrLines: [`On a ${a} = ${b} × ${k} (reste nul).`, `${a} est un multiple de ${b} et de ${k}.`, `${b} et ${k} sont des diviseurs de ${a}.`],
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
                  { q: '1) Avant de répondre, quelle règle du cours faut-il vérifier ici ?', aide: 'Compare les tailles (un diviseur est ≤, un multiple non nul est ≥) et pense aux cas limites 0 et 1.', kind: 'select', choices: ['Un diviseur est ≤ au nombre ; un multiple non nul est ≥', 'Un multiple est toujours plus petit que son diviseur'], ans: 'Un diviseur est ≤ au nombre ; un multiple non nul est ≥', exp: 'Un diviseur non nul est toujours ≤ au nombre ; un multiple non nul est toujours ≥ au nombre (et 0 est multiple de tout entier, 1 divise tout entier).' },
                  { q: '2) Cette affirmation est-elle Vraie ou Fausse ?', aide: 'Teste si on peut écrire a = b × k avec k entier.', kind: 'select', choices: ['Vrai', 'Faux'], ans: it.ans, exp: it.why }
                ],
                finalQ: 'Vrai ou Faux ?',
                finalKind: 'select', finalChoices: ['Vrai', 'Faux'], finalAns: it.ans,
                corrLines: [`Affirmation : ${it.q}`, `Réponse : ${it.ans}.`, it.why],
                finalExp: it.why
              };
            }
          },
          {
            id: 's3', label: '3. Reste de division',
            gen: () => {
              const b = randInt(6, 15), q = randInt(8, 28), r = Math.random() < 0.35 ? 0 : randInt(1, b - 1);
              const a = b * q + r;
              return {
                enonce: `On effectue la <strong>division euclidienne de ${a} par ${b}</strong>.`,
                steps: [
                  { q: `Quel est le <strong>quotient entier q</strong> ?`, aide: `Avec ${a} ÷ ${b}, garde uniquement la partie entière.`, kind: 'num', ans: String(q), exp: `Quotient q = <strong>${q}</strong> (${b} × ${q} = ${b * q}).` },
                  { q: `Calcule le <strong>reste r = ${a} − ${b} × ${q}</strong> :`, aide: `Calcule ${a} − ${b * q}.`, kind: 'num', ans: String(r), exp: `r = <strong>${r}</strong> (${a} = ${b} × ${q} + ${r}).` },
                  { q: `Donc ${b} divise-t-il ${a} ?`, aide: 'Divisible ⇔ reste nul (r = 0).', kind: 'select', choices: ['Oui', 'Non'], ans: r === 0 ? 'Oui' : 'Non', exp: r === 0 ? 'Reste nul → <strong>Oui</strong>.' : `Reste ${r} ≠ 0 → <strong>Non</strong>.` }
                ],
                finalQ: `Reste r de ${a} ÷ ${b} :`,
                finalKind: 'num', finalAns: String(r),
                corrLines: [`Division euclidienne de ${a} par ${b} :`, `${a} = ${b} × ${q} + ${r}  (avec 0 ≤ ${r} < ${b}).`, r === 0 ? `Le reste est nul, donc ${b} divise ${a}.` : `Le reste vaut ${r} ≠ 0, donc ${b} ne divise pas ${a}.`],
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
              const endDigit = pick([0, 5, 2, 4, 6, 8, 1, 3, 7, 9]); const n = randInt(12, 189) * 10 + endDigit;
              const u = n % 10;
              const d2 = n % 2 === 0, d5 = n % 5 === 0, d10 = n % 10 === 0;
              const ans = d10 ? '2, 5 et 10' : (d5 ? '5 uniquement' : (d2 ? '2 uniquement' : 'Aucun des trois'));
              const choices = ['2, 5 et 10', '5 uniquement', '2 uniquement', 'Aucun des trois'];
              return {
                enonce: `Parmi <strong>2, 5 et 10</strong>, par lesquels le nombre <strong>${n}</strong> est-il divisible ?`,
                steps: [
                  { q: `Quel est le <strong>chiffre des unités</strong> de ${n} ?`, aide: 'C’est le dernier chiffre tout à droite.', kind: 'num', ans: String(u), exp: `Chiffre des unités = <strong>${u}</strong>.` },
                  { q: 'Déduis-en quels nombres parmi 2, 5 et 10 divisent ' + n + ' :', aide: '0 → 2, 5 et 10 • 5 → 5 seul • 2,4,6,8 → 2 seul • 1,3,7,9 → aucun.', kind: 'select', choices, ans, exp: `Finit par ${u} → <strong>${ans}</strong>.` }
                ],
                finalQ: `Diviseurs de ${n} parmi 2, 5 et 10 :`,
                finalKind: 'select', finalChoices: choices, finalAns: ans,
                corrLines: [`Chiffre des unités de ${n} : ${u}.`, `Divisible par 2 : ${d2 ? 'oui' : 'non'} • par 5 : ${d5 ? 'oui' : 'non'} • par 10 : ${d10 ? 'oui' : 'non'}.`, `Conclusion : ${ans}.`],
                finalExp: `${n} finit par ${u} → <strong>${ans}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Par 3 et 9',
            gen: () => {
              const mode39 = pick([0, 1, 2]); const base39 = randInt(25, 105) * 9; const n = mode39 === 0 ? base39 : (mode39 === 1 ? base39 + pick([3, 6]) : base39 + pick([1, 2, 4, 5, 7, 8]));
              const sumD = String(n).split('').reduce((s, c) => s + Number(c), 0);
              const d3 = n % 3 === 0, d9 = n % 9 === 0;
              const ans = d9 ? 'Par 3 ET par 9' : (d3 ? 'Par 3 mais PAS par 9' : 'Ni par 3 ni par 9');
              const choices = ['Par 3 ET par 9', 'Par 3 mais PAS par 9', 'Ni par 3 ni par 9'];
              return {
                enonce: `Le nombre <strong>${n}</strong> est-il divisible par <strong>3</strong> et/ou par <strong>9</strong> ?`,
                steps: [
                  { q: `Calcule la <strong>somme des chiffres</strong> de ${n} :`, aide: `Additionne ${String(n).split('').join(' + ')}.`, kind: 'num', ans: String(sumD), exp: `Somme des chiffres = <strong>${sumD}</strong>.` },
                  { q: 'Déduis-en la divisibilité par 3 et par 9 :', aide: `${sumD} est-il dans la table de 9 ? Sinon dans celle de 3 ?`, kind: 'select', choices, ans, exp: `Somme = ${sumD} → <strong>${ans}</strong>.` }
                ],
                finalQ: `Divisibilité de ${n} par 3 et 9 :`,
                finalKind: 'select', finalChoices: choices, finalAns: ans,
                corrLines: [`Somme des chiffres de ${n} : ${String(n).split('').join(' + ')} = ${sumD}.`, `${sumD} ${d3 ? 'est' : 'n’est pas'} un multiple de 3 ; ${sumD} ${d9 ? 'est' : 'n’est pas'} un multiple de 9.`, `Conclusion : ${ans}.`],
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
              const n = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60]);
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
                corrLines: [`On cherche les paires d × k = ${n} (méthode du U).`, `${n} possède ${divs.length} diviseurs.`, `Liste complète : ${divs.join(' ; ')}.`],
                finalExp: `Diviseurs de ${n} : <strong>${divs.join(' ; ')}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Diviseurs communs & PGCD',
            gen: () => {
              const pgBase = randInt(4, 15), cop = pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [3, 7]]); const pr = [pgBase * cop[0], pgBase * cop[1]];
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
                corrLines: [`Diviseurs communs à ${pr[0]} et ${pr[1]} : ${comm.join(' ; ')}.`, `Le plus grand d’entre eux est PGCD(${pr[0]} ; ${pr[1]}) = ${pg}.`],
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
              const ppG = randInt(2, 8), ppC = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]); const pr = [ppG * ppC[0], ppG * ppC[1]];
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
                corrLines: [`Multiples de ${pr[0]} : ${m1.join(' ; ')}…`, `Multiples de ${pr[1]} : ${m2.join(' ; ')}…`, `Plus petit multiple commun non nul : PPCM(${pr[0]} ; ${pr[1]}) = ${L}.`],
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
              const cap = randInt(8, 24);
              const q = randInt(6, 19);
              const r = randInt(1, cap - 1);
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
                corrLines: [`Division euclidienne de ${tot} par ${cap} :`, `${tot} = ${cap} × ${q} + ${r}.`, `Il y a ${q} boîtes pleines et ${r} macarons restants.`, `Il faut donc ${q} + 1 = ${boxes} boîtes au minimum.`],
                finalExp: `${tot} = ${cap} × ${q} + ${r} → il faut <strong>${boxes} boîtes</strong> (et il manque ${cap - r} macarons pour remplir la dernière).`
              };
            }
          },
          {
            id: 's2', label: '2. Partage (PGCD)',
            gen: () => {
              const gSh = randInt(6, 20), cSh = pick([[3, 2], [4, 3], [5, 3], [5, 4], [7, 5]]);
              const theme = pick([['roses', 'hibiscus'], ['samoussas', 'bonbons piment'], ['billes bleues', 'billes rouges'], ['bonbons', 'chocolats'], ['mangues', 'ananas']]);
              const sc = { a: gSh * cSh[0], b: gSh * cSh[1], g: gSh, la: theme[0], lb: theme[1] };
              return {
                enonce: `On veut répartir <strong>${sc.a} ${sc.la}</strong> et <strong>${sc.b} ${sc.lb}</strong> dans le plus grand nombre possible de sachets identiques sans reste.`,
                steps: [
                  { q: `Calcule <strong>PGCD(${sc.a} ; ${sc.b})</strong> (nombre maximal de sachets) :`, aide: `Plus grand diviseur commun à ${sc.a} et ${sc.b}.`, kind: 'num', ans: String(sc.g), unit: 'sachets', exp: `PGCD = <strong>${sc.g} sachets</strong>.` },
                  { q: `Combien y aura-t-il de ${sc.la} dans chaque sachet (${sc.a} ÷ ${sc.g}) ?`, aide: `Divise ${sc.a} par ${sc.g}.`, kind: 'num', ans: String(sc.a / sc.g), exp: `<strong>${sc.a / sc.g} ${sc.la}</strong> (et ${sc.b / sc.g} ${sc.lb}) par sachet.` }
                ],
                finalQ: 'Nombre maximal de sachets identiques :',
                finalKind: 'num', finalAns: String(sc.g), finalUnit: 'sachets',
                corrLines: [`On cherche le plus grand diviseur commun à ${sc.a} et ${sc.b}.`, `PGCD(${sc.a} ; ${sc.b}) = ${sc.g}.`, `On peut préparer ${sc.g} sachets identiques (${sc.a / sc.g} ${sc.la} et ${sc.b / sc.g} ${sc.lb} par sachet).`],
                finalExp: `PGCD(${sc.a} ; ${sc.b}) = <strong>${sc.g} sachets</strong>.`
              };
            }
          },
          {
            id: 's3', label: '3. Rendez-vous / Engrenages',
            gen: () => {
              const gR = randInt(2, 7), cR = pick([[2, 3], [3, 4], [2, 5], [3, 5]]);
              const ra = gR * cR[0], rb = gR * cR[1], rL = lcm(ra, rb);
              const sc = pick([
                { ctx: `Un bus A passe toutes les <strong>${ra} min</strong> et un bus B toutes les <strong>${rb} min</strong>. Ils partent ensemble à 8 h 00. Au bout de combien de <strong>minutes</strong> repartent-ils ensemble ?`, a: ra, b: rb, ans: rL, u: 'min' },
                { ctx: `Deux phares clignotent toutes les <strong>${ra} s</strong> et toutes les <strong>${rb} s</strong>. Au bout de combien de <strong>secondes</strong> clignotent-ils de nouveau ensemble ?`, a: ra, b: rb, ans: rL, u: 's' },
                { ctx: `Léo va au sport tous les <strong>${ra} jours</strong> et Maya tous les <strong>${rb} jours</strong>. Dans combien de <strong>jours</strong> s’y retrouvent-ils ?`, a: ra, b: rb, ans: rL, u: 'jours' }
              ]);
              return {
                enonce: sc.ctx,
                steps: [
                  { q: `Quel outil utilises-tu pour un retour simultané (${sc.a} et ${sc.b}) ?`, aide: 'On cherche le premier multiple commun.', kind: 'select', choices: ['PPCM (plus petit multiple commun)', 'PGCD (plus grand diviseur commun)'], ans: 'PPCM (plus petit multiple commun)', exp: 'Retour simultané → <strong>PPCM</strong>.' },
                  { q: `Calcule <strong>PPCM(${sc.a} ; ${sc.b})</strong> (en ${sc.u}) :`, aide: `Multiples de ${sc.b} : ${sc.b}, ${2 * sc.b}, ${3 * sc.b}…`, kind: 'num', ans: String(sc.ans), unit: sc.u, exp: `PPCM(${sc.a} ; ${sc.b}) = <strong>${sc.ans} ${sc.u}</strong>.` }
                ],
                finalQ: `Réponse (en ${sc.u}) :`,
                finalKind: 'num', finalAns: String(sc.ans), finalUnit: sc.u,
                corrLines: [`On cherche le plus petit multiple commun non nul à ${sc.a} et ${sc.b}.`, `PPCM(${sc.a} ; ${sc.b}) = ${sc.ans}.`, `Ils se retrouvent ensemble au bout de ${sc.ans} ${sc.u}.`],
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
                  { q: `1) Combien de diviseurs doit posséder EXACTEMENT un nombre premier ?`, aide: 'Rappel de la définition : 1 et lui-même (soit exactement 2 diviseurs distincts).', kind: 'select', choices: ['Exactement 2 (1 et lui-même)', 'Un seul diviseur', 'Au moins 3 diviseurs'], ans: 'Exactement 2 (1 et lui-même)', exp: 'Un nombre premier possède exactement 2 diviseurs distincts : 1 et lui-même (donc 1 n’est pas premier).' },
                  { q: `2) En testant 2, 3, 5 puis 7, le nombre ${it.n} est-il premier ?`, aide: 'Vérifie la somme des chiffres (÷3) et le piège 91 = 7 × 13 !', kind: 'select', choices: ['Oui, il est premier', 'Non, il n’est pas premier'], ans: it.ok ? 'Oui, il est premier' : 'Non, il n’est pas premier', exp: it.why }
                ],
                finalQ: `${it.n} est-il premier ?`,
                finalKind: 'select', finalChoices: ['Oui', 'Non'], finalAns: it.ok ? 'Oui' : 'Non',
                corrLines: [`Test de primalité de ${it.n} :`, it.why, `Conclusion : ${it.n} ${it.ok ? 'est' : 'n’est pas'} un nombre premier.`],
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
                  { q: '1) Avant d’écrire la liste, le nombre 1 est-il un nombre premier ?', aide: '1 ne possède qu’un seul diviseur (lui-même).', kind: 'select', choices: ['Non (1 seul diviseur)', 'Oui'], ans: 'Non (1 seul diviseur)', exp: '1 n’est PAS premier ; le plus petit nombre premier est 2.' },
                  { q: '2) Saisis maintenant la liste exacte demandée (séparée par ; ) :', aide: 'Élimine tous les pairs > 2, les multiples de 3 (comme 15, 21, 27) et les multiples de 5 (25).', kind: 'list', ans: sc.ans, displayAns: sc.ans.join(' ; '), placeholder: 'Ex : 2 ; 3 ; 5 ; 7', exp: `Liste exacte : <strong>${sc.ans.join(' ; ')}</strong>.` }
                ],
                finalQ: 'Liste exacte :',
                finalKind: 'list', finalAns: sc.ans, finalPlaceholder: 'Ex : 2 ; 3 ; 5 ; 7',
                corrLines: [`Liste complète : ${sc.ans.join(' ; ')}.`],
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
                  { q: 'Choisis la décomposition valide (uniquement des nombres premiers) :', aide: 'Élimine toute proposition contenant 4, 6, 9, 10 ou 12.', kind: 'select', choices, ans: sc.good, exp: `${sc.n} = <strong>${sc.good}</strong>.` }
                ],
                finalQ: `Décomposition de ${sc.n} :`,
                finalKind: 'select', finalChoices: choices, finalAns: sc.good,
                corrLines: [`Décomposition de ${sc.n} en produit de facteurs premiers :`, `${sc.n} = ${sc.good}.`],
                finalExp: `${sc.n} = <strong>${sc.good}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Fraction irréductible',
            gen: () => {
              const gF = randInt(6, 28), cF = pick([[7, 5], [3, 4], [3, 2], [5, 3], [4, 5], [5, 6], [7, 4]]);
              const sc = { n: gF * cF[0], d: gF * cF[1], g: gF, simp: `${cF[0]}/${cF[1]}` };
              return {
                enonce: `À l’aide des décompositions en facteurs premiers, rends irréductible la fraction ${fr(sc.n, sc.d)} :`,
                steps: [
                  { q: `Quel est le plus grand facteur commun PGCD(${sc.n} ; ${sc.d}) ?`, aide: 'Multiplie tous les facteurs premiers communs aux deux décompositions.', kind: 'num', ans: String(sc.g), exp: `PGCD(${sc.n} ; ${sc.d}) = <strong>${sc.g}</strong>.` },
                  { q: `Simplifie ${fr(sc.n, sc.d)} par ${sc.g} (forme <strong>a/b</strong>) :`, aide: `${sc.n}÷${sc.g} sur ${sc.d}÷${sc.g}.`, kind: 'num', ans: sc.simp, exp: `${fr(sc.n, sc.d)} = <strong>${frSimp(sc.n, sc.d)}</strong>.` }
                ],
                finalQ: `Forme irréductible de ${fr(sc.n, sc.d)} (a/b) :`,
                finalKind: 'num', finalAns: sc.simp,
                corrLines: [`PGCD(${sc.n} ; ${sc.d}) = ${sc.g}.`, `${fr(sc.n, sc.d)} = ${fr(`${sc.n} ÷ ${sc.g}`, `${sc.d} ÷ ${sc.g}`)} = ${frSimp(sc.n, sc.d)}.`],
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
    isExcellence: true,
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
              const n = randInt(4, 16);
              const sq = n * n;
              return {
                enonce: `Calcule <strong>√${sq}</strong> (sans calculatrice) :`,
                steps: [
                  { q: `1) Compare ${sq} à 10² (= 100) : √${sq} est-il inférieur ou supérieur à 10 ?`, aide: `Si ${sq} < 100 alors √${sq} < 10 ; sinon √${sq} > 10.`, kind: 'select', choices: ['Inférieur à 10', 'Supérieur à 10'], ans: n < 10 ? 'Inférieur à 10' : 'Supérieur à 10', exp: n < 10 ? `${sq} < 100, donc √${sq} < 10.` : `${sq} > 100, donc √${sq} > 10.` },
                  { q: `2) Quel entier positif multiplié par lui-même donne ${sq} ?`, aide: 'Teste mentalement les carrés proches (6²=36, 8²=64, 12²=144, 15²=225).', kind: 'num', ans: String(n), exp: `${n} × ${n} = ${sq}, donc √${sq} = <strong>${n}</strong>.` }
                ],
                finalQ: `Valeur exacte de √${sq} :`,
                finalKind: 'num', finalAns: String(n),
                corrLines: [`Comme ${n} ≥ 0 et ${n}² = ${sq},`, `√${sq} = ${n}.`],
                finalExp: `√${sq} = <strong>${n}</strong> (car ${n}² = ${sq}).`
              };
            }
          },
          {
            id: 's2', label: '2. Encadrer √n',
            gen: () => {
              const k = randInt(3, 14);
              const n = randInt(k * k + 1, (k + 1) * (k + 1) - 1);
              return {
                enonce: `Encadre <strong>√${n}</strong> entre deux entiers consécutifs : <strong>a &lt; √${n} &lt; a + 1</strong>.`,
                steps: [
                  { q: `Quel est le plus grand carré parfait inférieur à ${n} ?`, aide: `Cherche k² < ${n} < (k+1)².`, kind: 'num', ans: String(k * k), exp: `${k * k} < ${n} < ${(k + 1) * (k + 1)}.` },
                  { q: `Donc quel est l’entier <strong>a</strong> tel que a < √${n} < a + 1 ?`, aide: `Prends √${k * k}.`, kind: 'num', ans: String(k), exp: `<strong>${k} &lt; √${n} &lt; ${k + 1}</strong> (a = ${k}).` }
                ],
                finalQ: `Entier a tel que a < √${n} < a + 1 :`,
                finalKind: 'num', finalAns: String(k),
                corrLines: [`On encadre ${n} entre deux carrés parfaits consécutifs :`, `${k * k} < ${n} < ${(k + 1) * (k + 1)}`, `soit ${k}² < ${n} < ${k + 1}², donc ${k} < √${n} < ${k + 1}.`],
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
                  { q: `Quel côté est l’<strong>hypoténuse</strong> ?`, aide: `En face du sommet ${tri.r}.`, kind: 'select', choices: [`[${hyp}]`, `[${c1}]`, `[${c2}]`], ans: `[${hyp}]`, exp: `Hypoténuse : <strong>[${hyp}]</strong>.` },
                  { q: 'Choisis l’égalité de Pythagore exacte :', aide: `[${hyp}]² seul d’un côté, avec les carrés ².`, kind: 'select', choices, ans: good, exp: `<strong>${good}</strong>.` }
                ],
                finalQ: `Égalité de Pythagore dans ${tri.r}${tri.b}${tri.c} rectangle en ${tri.r} :`,
                finalKind: 'select', finalChoices: choices, finalAns: good,
                corrLines: [`Dans le triangle ${tri.r}${tri.b}${tri.c} rectangle en ${tri.r}, l’hypoténuse est [${hyp}].`, `D’après le théorème de Pythagore :`, `${good}.`],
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
              const baseT = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), kT = baseT[0] === 3 ? randInt(1, 6) : randInt(1, 2); const sc = { a: baseT[0] * kT, b: baseT[1] * kT, h: baseT[2] * kT };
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
                corrLines: ['Dans le triangle ABC rectangle en A, d’après le théorème de Pythagore :', 'BC² = AB² + AC²', `BC² = ${sc.a}² + ${sc.b}² = ${sc.a * sc.a} + ${sc.b * sc.b} = ${sq}`, `Comme BC > 0, BC = √${sq} = ${sc.h} cm.`],
                finalExp: `BC = √(${sc.a}² + ${sc.b}²) = √${sq} = <strong>${sc.h} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Arrondi au 0,1 cm',
            gen: () => {
              let pa = randInt(3, 11), pb = randInt(4, 12); while (Number.isInteger(Math.sqrt(pa * pa + pb * pb))) pb++; const sc = { a: pa, b: pb, h: Math.round(Math.sqrt(pa * pa + pb * pb) * 10) / 10 };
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
                corrLines: ['Dans le triangle ABC rectangle en A, d’après le théorème de Pythagore :', 'BC² = AB² + AC²', `BC² = ${sc.a}² + ${sc.b}² = ${sc.a * sc.a} + ${sc.b * sc.b} = ${sq}`, `BC = √${sq} ≈ ${fmtFr(sc.h, 1)} cm (arrondi au dixième).`],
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
              const baseD = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), kD = baseD[0] === 3 ? randInt(2, 6) : randInt(1, 2); const sc = { a: baseD[0] * kD, b: baseD[1] * kD, h: baseD[2] * kD };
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
                corrLines: ['Dans le triangle ABC rectangle en A, d’après le théorème de Pythagore :', 'BC² = AB² + AC²', `${sc.h}² = AB² + ${sc.b}²`, `AB² = ${sc.h * sc.h} − ${sc.b * sc.b} = ${diff}`, `Comme AB > 0, AB = √${diff} = ${sc.a} cm.`],
                finalExp: `AB = √(${sc.h}² − ${sc.b}²) = √${diff} = <strong>${sc.a} cm</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Arrondi au 0,1 cm',
            gen: () => {
              const pb2 = randInt(4, 10); let ph2 = pb2 + randInt(3, 7); while (Number.isInteger(Math.sqrt(ph2 * ph2 - pb2 * pb2))) ph2++; const sc = { h: ph2, b: pb2, a: Math.round(Math.sqrt(ph2 * ph2 - pb2 * pb2) * 10) / 10 };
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
                corrLines: ['Dans le triangle ABC rectangle en A, d’après le théorème de Pythagore :', 'BC² = AB² + AC²', `AB² = ${sc.h}² − ${sc.b}² = ${sc.h * sc.h} − ${sc.b * sc.b} = ${diff}`, `AB = √${diff} ≈ ${fmtFr(sc.a, 1)} cm (arrondi au dixième).`],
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
              const isRecOk = Math.random() < 0.55;
              const sc = isRecOk
                ? (() => { const bt = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), kt = bt[0] === 3 ? randInt(2, 5) : 1; return { a: bt[0] * kt, b: bt[1] * kt, c: bt[2] * kt, ok: true }; })()
                : (() => { const na = randInt(4, 10), nb = randInt(na + 1, 13); let nc = Math.round(Math.sqrt(na * na + nb * nb)) + pick([-1, 1]); if (nc <= nb || nc >= na + nb || nc * nc === na * na + nb * nb) nc = nb + 2; return { a: na, b: nb, c: nc, ok: false }; })();
              const bigSq = sc.c * sc.c, sumSq = sc.a * sc.a + sc.b * sc.b;
              return {
                enonce: `Un triangle ABC a pour côtés <strong>AB = ${sc.a} cm</strong>, <strong>AC = ${sc.b} cm</strong> et <strong>BC = ${sc.c} cm</strong>. Est-il rectangle ?`,
                svg: svgRightTri('A', 'B', 'C', `${sc.a} cm`, `${sc.b} cm`, `${sc.c} cm`, false),
                steps: [
                  { q: `D’une part, carré du plus grand côté (${sc.c}²) :`, aide: `${sc.c} × ${sc.c}.`, kind: 'num', ans: String(bigSq), exp: `BC² = <strong>${bigSq}</strong>.` },
                  { q: `D’autre part, somme des carrés des 2 autres (${sc.a}² + ${sc.b}²) :`, aide: `${sc.a * sc.a} + ${sc.b * sc.b}.`, kind: 'num', ans: String(sumSq), exp: `AB² + AC² = <strong>${sumSq}</strong>.` },
                  { q: 'Choisis la conclusion rigoureuse :', aide: 'Égaux → Réciproque • Différents → Contraposée.', kind: 'select', choices: ['Oui (Réciproque)', 'Non (Contraposée)'], ans: sc.ok ? 'Oui (Réciproque)' : 'Non (Contraposée)', exp: sc.ok ? `${bigSq} = ${sumSq} → <strong>Oui, rectangle en A</strong>.` : `${bigSq} ≠ ${sumSq} → <strong>Non</strong>.` }
                ],
                finalQ: 'Le triangle ABC est-il rectangle ?',
                finalKind: 'select', finalChoices: ['Oui', 'Non'], finalAns: sc.ok ? 'Oui' : 'Non',
                corrLines: ['Dans le triangle ABC, le plus grand côté est [BC].', `D’une part : BC² = ${sc.c}² = ${bigSq}.`, `D’autre part : AB² + AC² = ${sc.a}² + ${sc.b}² = ${sc.a * sc.a} + ${sc.b * sc.b} = ${sumSq}.`, sc.ok ? 'On constate que BC² = AB² + AC². D’après la réciproque du théorème de Pythagore, ABC est rectangle en A.' : 'On constate que BC² ≠ AB² + AC². D’après la contraposée du théorème de Pythagore, ABC n’est pas rectangle.'],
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
              const scP = pick(['rampe', 'echelle', 'cable']);
              const kP = randInt(1, 3);
              const pb = scP === 'rampe'
                ? (() => { const sol = 4 * kP, mur = 3 * kP, h = 5 * kP; return { q: `Une rampe d’accès avance de <strong>${sol} m</strong> au sol pour monter une marche de <strong>${mur} m</strong>. Longueur de la rampe (en m) ?`, sq: h * h, ans: h, u: 'm', isHyp: true }; })()
                : (scP === 'echelle'
                  ? (() => { const hyp = 5 * kP, sol = 3 * kP, haut = 4 * kP; return { q: `Une échelle de <strong>${hyp} m</strong> est posée à <strong>${sol} m</strong> d’un mur vertical. Hauteur atteinte (en m) ?`, sq: haut * haut, ans: haut, u: 'm', isHyp: false }; })()
                  : (() => { const hyp = 13 * kP, sol = 5 * kP, haut = 12 * kP; return { q: `Un câble de <strong>${hyp} m</strong> relie le sommet d’un mât à un piquet à <strong>${sol} m</strong> du pied. Hauteur du mât (en m) ?`, sq: haut * haut, ans: haut, u: 'm', isHyp: false }; })());
              return {
                enonce: pb.q,
                steps: [
                  { q: 'Calcule le carré de la longueur cherchée :', aide: pb.isHyp ? 'Hypoténuse → addition (+).' : 'Côté droit → soustraction (−).', kind: 'num', ans: String(pb.sq), exp: `Carré = <strong>${pb.sq}</strong>.` },
                  { q: `Prends √${pb.sq} (en ${pb.u}) :`, aide: `Racine carrée de ${pb.sq}.`, kind: 'num', ans: String(pb.ans), unit: pb.u, exp: `<strong>${pb.ans} ${pb.u}</strong>.` }
                ],
                finalQ: `Réponse (en ${pb.u}) :`,
                finalKind: 'num', finalAns: String(pb.ans), finalUnit: pb.u,
                corrLines: ['On modélise la situation par un triangle rectangle et on applique le théorème de Pythagore :', pb.isHyp ? `Longueur² = somme des carrés = ${pb.sq}` : `Longueur² = différence des carrés = ${pb.sq}`, `Longueur = √${pb.sq} = ${pb.ans} ${pb.u}.`],
                finalExp: `√${pb.sq} = <strong>${pb.ans} ${pb.u}</strong>.`
              };
            }
          },
          {
            id: 's2', label: '2. Deux triangles enchaînés',
            gen: () => {
              // Triangle 1: 3-4-5 -> Triangle 2: 5-12-13 (or 6-8-10 -> 10-24-26)
              const k2t = randInt(1, 3);
              const sc = pick([
                { a: 3 * k2t, b: 4 * k2t, mid: 5 * k2t, c: 12 * k2t, fin: 13 * k2t },
                { a: 6 * k2t, b: 8 * k2t, mid: 10 * k2t, c: 24 * k2t, fin: 26 * k2t }
              ]);
              return {
                enonce: `Deux triangles rectangles sont accolés : <strong>ABC</strong> est rectangle en A (AB = ${sc.a} cm, AC = ${sc.b} cm), et <strong>BCD</strong> est rectangle en C (CD = ${sc.c} cm). Calcule <strong>BD</strong>.`,
                steps: [
                  { q: `1) Dans ABC rectangle en A, calcule l’hypoténuse commune <strong>BC</strong> (en cm) :`, aide: `BC = √(${sc.a}² + ${sc.b}²).`, kind: 'num', ans: String(sc.mid), unit: 'cm', exp: `BC = √(${sc.a * sc.a + sc.b * sc.b}) = <strong>${sc.mid} cm</strong>.` },
                  { q: `2) Dans BCD rectangle en C (BC = ${sc.mid} cm, CD = ${sc.c} cm), calcule <strong>BD</strong> (en cm) :`, aide: `BD = √(${sc.mid}² + ${sc.c}²).`, kind: 'num', ans: String(sc.fin), unit: 'cm', exp: `BD = √(${sc.mid * sc.mid + sc.c * sc.c}) = <strong>${sc.fin} cm</strong>.` }
                ],
                finalQ: 'Longueur BD (en cm) :',
                finalKind: 'num', finalAns: String(sc.fin), finalUnit: 'cm',
                corrLines: ['1) Dans ABC rectangle en A (Pythagore) :', `BC² = ${sc.a}² + ${sc.b}² = ${sc.a * sc.a + sc.b * sc.b}  donc  BC = ${sc.mid} cm.`, '2) Dans BCD rectangle en C (Pythagore) :', `BD² = ${sc.mid}² + ${sc.c}² = ${sc.mid * sc.mid + sc.c * sc.c}  donc  BD = ${sc.fin} cm.`],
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
})();
