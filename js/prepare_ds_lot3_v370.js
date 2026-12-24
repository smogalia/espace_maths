/* ==========================================================================
 * 📚 CONTENU RICHE LOT 3 (CH. 14 À 19) — « JE PRÉPARE MON D.S. » (v370)
 * Complète les 19/19 chapitres de 4e (83 sous-notions aléatoires + 38 D.S. A/B) :
 *   • Ch. 14 : Arithmétique & Nombres premiers (5 parties + Cours + D.S. A & B /20)
 *   • Ch. 15 : Triangles égaux (4 parties + Cours + SVG + D.S. A & B /20)
 *   • Ch. 16 : Notion de fonction (4 parties + Cours + SVG + D.S. A & B /20)
 *   • Ch. 17 : Milieux & Cercle circonscrit (4 parties + Cours + SVG + D.S. A & B /20)
 *   • Ch. 18 : Pensée informatique — Scratch (4 parties + Cours + SVG + D.S. A & B /20)
 *   • Ch. 19 : Modèles en barres (4 parties + Cours + SVG + D.S. A & B /20)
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
  const fr = (n, d) => `<span class="frac"><span class="num">${n}</span><span class="den">${d}</span></span>`;
  const frPlain = (n, d) => {
    const g = gcd(n, d);
    const sn = n / g, sd = d / g;
    return sd === 1 ? String(sn) : `${sn}/${sd}`;
  };
  const frSimp = (n, d) => {
    const g = gcd(n, d);
    const sn = n / g, sd = d / g;
    if (sd === 1) return fmtS(sn);
    return (sn < 0 ? '−' : '') + fr(Math.abs(sn), sd);
  };

  function svgTriPair(lbl1, lbl2, s1, s2, s3, a1, a2) {
    return `<svg viewBox="0 0 320 132" class="pds-svg" role="img" aria-label="Paire de triangles">
      <polygon points="28,108 134,108 66,26" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>
      <text x="16" y="114" font-size="11" font-weight="900">${lbl1[0]}</text>
      <text x="138" y="114" font-size="11" font-weight="900">${lbl1[1]}</text>
      <text x="64" y="20" font-size="11" font-weight="900">${lbl1[2]}</text>
      <text x="80" y="122" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">${s1}</text>
      <text x="34" y="64" font-size="10" font-weight="900" fill="#15803d">${s2}</text>
      <text x="108" y="64" font-size="10" font-weight="900" fill="#dc2626">${s3}</text>
      ${a1 ? `<text x="48" y="101" font-size="9.5" font-weight="900" fill="#ea580c">${a1}</text>` : ''}
      <polygon points="184,108 290,108 222,26" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/>
      <text x="172" y="114" font-size="11" font-weight="900">${lbl2[0]}</text>
      <text x="294" y="114" font-size="11" font-weight="900">${lbl2[1]}</text>
      <text x="220" y="20" font-size="11" font-weight="900">${lbl2[2]}</text>
      <text x="236" y="122" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">${s1}</text>
      <text x="190" y="64" font-size="10" font-weight="900" fill="#15803d">${s2}</text>
      <text x="264" y="64" font-size="10" font-weight="900" fill="#dc2626">${s3}</text>
      ${a2 ? `<text x="204" y="101" font-size="9.5" font-weight="900" fill="#ea580c">${a2}</text>` : ''}
    </svg>`;
  }

  function svgFuncCurve(pts) {
    // x from 0 to 5, y from 0 to 5
    const toX = (x) => 46 + x * 46;
    const toY = (y) => 136 - y * 22;
    let grid = '';
    for (let x = 0; x <= 5; x++) {
      grid += `<line x1="${toX(x)}" y1="20" x2="${toX(x)}" y2="136" stroke="${x === 0 ? '#0f172a' : '#cbd5e1'}" stroke-width="${x === 0 ? 1.8 : 0.8}"/>`;
      grid += `<text x="${toX(x)}" y="150" text-anchor="middle" font-size="9.5" font-weight="800">${x}</text>`;
    }
    for (let y = 0; y <= 5; y++) {
      grid += `<line x1="46" y1="${toY(y)}" x2="276" y2="${toY(y)}" stroke="${y === 0 ? '#0f172a' : '#cbd5e1'}" stroke-width="${y === 0 ? 1.8 : 0.8}"/>`;
      grid += `<text x="36" y="${toY(y) + 3}" text-anchor="end" font-size="9.5" font-weight="800">${y}</text>`;
    }
    const poly = pts.map(([x, y]) => `${toX(x)},${toY(y)}`).join(' ');
    const dots = pts.map(([x, y]) => `<circle cx="${toX(x)}" cy="${toY(y)}" r="4.2" fill="#dc2626"/>`).join('');
    return `<svg viewBox="0 0 310 162" class="pds-svg" role="img" aria-label="Courbe représentative d'une fonction">
      ${grid}
      <polyline points="${poly}" fill="none" stroke="#2563eb" stroke-width="2.6"/>
      ${dots}
      <text x="284" y="140" font-size="10" font-weight="900">x</text>
      <text x="22" y="15" font-size="10" font-weight="900">f(x)</text>
    </svg>`;
  }

  function svgCercleRect(hypTxt, medTxt, isMilieux) {
    if (isMilieux) {
      return `<svg viewBox="0 0 300 148" class="pds-svg" role="img" aria-label="Droite des milieux">
        <polygon points="150,18 54,126 246,126" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>
        <line x1="102" y1="72" x2="198" y2="72" stroke="#16a34a" stroke-width="2.6"/>
        <circle cx="102" cy="72" r="3.8" fill="#16a34a"/><circle cx="198" cy="72" r="3.8" fill="#16a34a"/>
        <text x="150" y="14" text-anchor="middle" font-size="11.5" font-weight="900">A</text>
        <text x="42" y="132" font-size="11.5" font-weight="900">B</text>
        <text x="252" y="132" font-size="11.5" font-weight="900">C</text>
        <text x="88" y="74" font-size="11" font-weight="900" fill="#15803d">I</text>
        <text x="206" y="74" font-size="11" font-weight="900" fill="#15803d">J</text>
        <text x="150" y="65" text-anchor="middle" font-size="10.5" font-weight="900" fill="#15803d">${medTxt}</text>
        <text x="150" y="141" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${hypTxt}</text>
      </svg>`;
    }
    return `<svg viewBox="0 0 300 156" class="pds-svg" role="img" aria-label="Cercle circonscrit triangle rectangle">
      <circle cx="150" cy="82" r="58" fill="#f0fdf4" stroke="#16a34a" stroke-width="2.2"/>
      <polygon points="92,82 208,82 126,29" fill="rgba(59,130,246,0.14)" stroke="#1e3a8a" stroke-width="2"/>
      <line x1="150" y1="82" x2="126" y2="29" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
      <circle cx="150" cy="82" r="4" fill="#dc2626"/>
      <text x="80" y="86" font-size="11.5" font-weight="900">B</text>
      <text x="214" y="86" font-size="11.5" font-weight="900">C</text>
      <text x="122" y="21" font-size="11.5" font-weight="900">A</text>
      <text x="152" y="96" font-size="11" font-weight="900" fill="#dc2626">O</text>
      <text x="150" y="152" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${hypTxt}</text>
      <text x="152" y="54" font-size="10.5" font-weight="900" fill="#dc2626">${medTxt}</text>
    </svg>`;
  }

  function svgScratchBlocks(lines) {
    const h = 24 + lines.length * 28;
    const colors = { ev: '#f59e0b', var: '#f97316', rep: '#eab308', mot: '#2563eb', cond: '#d97706' };
    return `<svg viewBox="0 0 310 ${h}" class="pds-svg" role="img" aria-label="Script Scratch">
      ${lines.map((l, i) => `
        <rect x="${l.indent ? 24 : 10}" y="${10 + i * 27}" width="${l.indent ? 272 : 288}" height="23" rx="5" fill="${colors[l.c] || '#f97316'}" stroke="#0f172a" stroke-opacity="0.2"/>
        <text x="${l.indent ? 34 : 20}" y="${25 + i * 27}" font-size="11" font-weight="800" fill="#ffffff">${l.txt}</text>`).join('')}
    </svg>`;
  }

  function svgBarModel(rows, totalTxt) {
    const h = 26 + rows.length * 36 + (totalTxt ? 18 : 0);
    return `<svg viewBox="0 0 320 ${h}" class="pds-svg" role="img" aria-label="Modèle en barres">
      ${rows.map((r, i) => {
        const y = 12 + i * 36;
        let x = 78;
        const segs = r.segs.map(sg => {
          const out = `<rect x="${x}" y="${y}" width="${sg.w}" height="24" rx="4" fill="${sg.fill}" stroke="#1e293b" stroke-width="1.4"/>
            <text x="${x + sg.w / 2}" y="${y + 16}" text-anchor="middle" font-size="10.5" font-weight="900" fill="${sg.txtCol || '#0f172a'}">${sg.txt}</text>`;
          x += sg.w;
          return out;
        }).join('');
        return `<text x="70" y="${y + 16}" text-anchor="end" font-size="11" font-weight="900" fill="#1e3a8a">${r.label}</text>${segs}`;
      }).join('')}
      ${totalTxt ? `<text x="160" y="${h - 6}" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">${totalTxt}</text>` : ''}
    </svg>`;
  }

  /* ========================================================================
   * CHAPITRE 14 : ARITHMÉTIQUE & NOMBRES PREMIERS (5 parties + Cours + D.S. A & B)
   * ======================================================================== */
  DATA['arithmetique'] = {
    retenir: 'Division euclidienne : a = b × q + r (avec 0 ≤ r < b). Si r = 0, b divise a. Nombre premier : exactement DEUX diviseurs (1 et lui-même). Partage en lots identiques → PGCD • Retour simultané / engrenages → PPCM.',
    piege: '1 n’est PAS premier (un seul diviseur) ! Attention aux faux amis : 51 = 3 × 17, 57 = 3 × 19, 87 = 3 × 29 et 91 = 7 × 13 ne sont PAS premiers.',
    coursSections: [
      {
        title: '1. Multiples, Diviseurs & Division euclidienne',
        boxTitle: 'Définition & Vocabulaire',
        boxHtml: 'Effectuer la division euclidienne de <em>a</em> par <em>b</em> (b ≠ 0), c’est trouver deux entiers <em>q</em> (quotient) et <em>r</em> (reste) tels que :<br><strong>a = b × q + r</strong> &nbsp;avec&nbsp; <strong>0 ≤ r &lt; b</strong>.<br>Si <strong>r = 0</strong> (a = b × q), les 4 phrases suivantes signifient la même chose : <em>a est un multiple de b</em> • <em>b est un diviseur de a</em> • <em>a est divisible par b</em> • <em>b divise a</em>.',
        seyesTitle: 'Exemples',
        seyesLines: [
          '91 = 7 × 13 + 0 → Le reste est nul, donc 7 divise 91 (et 91 est un multiple de 7).',
          '100 = 7 × 14 + 2 → Le reste vaut 2 ≠ 0, donc 7 ne divise pas 100.'
        ],
        trap: 'Un diviseur de a est toujours ≤ a ; un multiple non nul de a est toujours ≥ a. Ne pas confondre « 3 est diviseur de 9 » (VRAI) et « 3 est multiple de 9 » (FAUX) !'
      },
      {
        title: '2. Critères de divisibilité',
        boxTitle: 'Règles rapides (sans calculatrice)',
        boxHtml: 'Un entier est divisible par 2, 3, 5, 9 ou 10 selon son chiffre des unités ou la somme de ses chiffres.',
        tableHtml: `<table><tr><th>Divisible par</th><th>2</th><th>3</th><th>5</th><th>9</th><th>10</th></tr><tr><td><strong>Critère</strong></td><td>Finit par 0,2,4,6,8</td><td>Somme chiffres ÷ 3</td><td>Finit par 0 ou 5</td><td>Somme chiffres ÷ 9</td><td>Finit par 0</td></tr></table>`,
        seyesTitle: 'Exemples',
        seyesLines: [
          '405 : finit par 5 (÷5) et 4+0+5 = 9 (÷3 et ÷9), impair (pas ÷2).',
          '618 : pair (÷2), 6+1+8 = 15 (÷3 mais pas ÷9), ne finit ni par 0 ni par 5.'
        ],
        trap: 'Un nombre divisible par 9 est toujours divisible par 3, mais la réciproque est fausse (ex : 15 est divisible par 3 mais pas par 9) !'
      },
      {
        title: '3. Nombres premiers & Décomposition',
        boxTitle: 'Définition & Liste jusqu’à 30',
        boxHtml: 'Un entier est <strong>premier</strong> s’il admet <strong>exactement deux diviseurs</strong> : 1 et lui-même.<br><strong>Liste à connaître :</strong> <strong>2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29</strong>.<br>Tout entier ≥ 2 se décompose de manière unique en produit de facteurs premiers.',
        seyesTitle: 'Exemple (Décomposition & Fraction irréductible)',
        seyesLines: [
          '120 = 2 × 60 = 2 × 2 × 30 = 2 × 2 × 2 × 15 = 2³ × 3 × 5.',
          `Simplifier ${fr(84, 60)} : 84 = 2² × 3 × 7 et 60 = 2² × 3 × 5 → on barre 2² × 3 (= 12) → ${fr(7, 5)}.`
        ],
        trap: '2 × 3² × 10 n’est PAS une décomposition en facteurs premiers car 10 = 2 × 5 n’est pas premier !'
      },
      {
        title: '4. Problèmes de partage (PGCD) & Engrenages (PPCM)',
        boxTitle: 'Quel outil choisir dans un problème ?',
        boxHtml: '• <strong>Partager deux collections en un MAXIMUM de lots identiques sans reste</strong> → chercher le <strong>PGCD</strong> (plus grand diviseur commun, méthode du U ou facteurs communs).<br>• <strong>Engrenages / bus / phares qui repartent EN MÊME TEMPS</strong> → chercher le <strong>PPCM</strong> (plus petit multiple commun).',
        seyesTitle: 'Exemples',
        seyesLines: [
          '54 roses et 36 hibiscus : PGCD(54 ; 36) = 18 bouquets (de 3 roses et 2 hibiscus).',
          'Engrenage 10 dents (A) et 15 dents (B) : PPCM(10 ; 15) = 30 dents → 30 ÷ 10 = 3 tours de A.'
        ],
        trap: 'Dans un problème d’engrenages, le PPCM donne le nombre de DENTS passées : divise par le nombre de dents de la roue pour obtenir le nombre de TOURS !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Division euclidienne',
        desc: 'Trouver quotient et reste (a = b × q + r) et lire une divisibilité.',
        retenir: 'Le reste r doit toujours être strictement inférieur au diviseur b.',
        gen: () => {
          const b = pick([6, 7, 8, 9, 12, 13]);
          const q = pick([5, 6, 7, 8, 9, 11, 12]);
          const r = pick([0, 1, 2, 3, 4, 5].filter(x => x < b));
          const a = b * q + r;
          return {
            enonce: `Effectue la <strong>division euclidienne de ${a} par ${b}</strong>.`,
            steps: [
              { q: `Quel est le <strong>quotient entier q</strong> dans ${a} ÷ ${b} ?`, aide: `Cherche le plus grand multiple de ${b} inférieur ou égal à ${a}.`, kind: 'num', ans: String(q), exp: `${b} × ${q} = ${b * q} ≤ ${a} → quotient q = <strong>${q}</strong>.` },
              { q: `Calcule le <strong>reste r = ${a} − (${b} × ${q})</strong> :`, aide: `Calcule ${a} − ${b * q}.`, kind: 'num', ans: String(r), exp: `Reste r = ${a} − ${b * q} = <strong>${r}</strong> (${a} = ${b} × ${q} + ${r}).` },
              { q: `Donc <strong>${b} divise-t-il ${a}</strong> ?`, aide: 'b divise a si et seulement si le reste r vaut 0.', kind: 'choice', choices: ['Oui (reste = 0)', 'Non (reste ≠ 0)'], ans: r === 0 ? 'Oui (reste = 0)' : 'Non (reste ≠ 0)', exp: r === 0 ? `Reste = 0 → <strong>Oui</strong>, ${b} divise ${a}.` : `Reste = ${r} ≠ 0 → <strong>Non</strong>.` }
            ],
            finalQ: `Quel est le reste r de la division euclidienne de ${a} par ${b} ?`,
            finalKind: 'num', finalAns: String(r),
            finalExp: `${a} = ${b} × ${q} + <strong>${r}</strong> (quotient ${q}, reste ${r}).`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Critères de divisibilité',
        desc: 'Tester mentalement la divisibilité par 2, 3, 5 et 9.',
        retenir: 'Par 3 ou 9 : calculer la somme des chiffres.',
        gen: () => {
          const n = pick([405, 618, 513, 720, 345, 834, 517, 945]);
          const sumD = String(n).split('').reduce((s, d) => s + Number(d), 0);
          const div3 = n % 3 === 0, div9 = n % 9 === 0;
          return {
            enonce: `On étudie le nombre <strong>${n}</strong> à l’aide des critères de divisibilité.`,
            steps: [
              { q: `Calcule la <strong>somme des chiffres</strong> de ${n} :`, aide: `Additionne ${String(n).split('').join(' + ')}.`, kind: 'num', ans: String(sumD), exp: `Somme des chiffres = <strong>${sumD}</strong>.` },
              { q: `${n} est-il divisible par <strong>3</strong> ?`, aide: `${sumD} est-il dans la table de 3 ?`, kind: 'choice', choices: ['Oui', 'Non'], ans: div3 ? 'Oui' : 'Non', exp: div3 ? `${sumD} est multiple de 3 → <strong>Oui</strong>.` : `${sumD} n’est pas multiple de 3 → <strong>Non</strong>.` },
              { q: `${n} est-il divisible par <strong>9</strong> ?`, aide: `${sumD} est-il dans la table de 9 ?`, kind: 'choice', choices: ['Oui', 'Non'], ans: div9 ? 'Oui' : 'Non', exp: div9 ? `${sumD} est multiple de 9 → <strong>Oui</strong>.` : `${sumD} n’est pas multiple de 9 → <strong>Non</strong>.` }
            ],
            finalQ: `${n} est-il divisible par 9 ?`,
            finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: div9 ? 'Oui' : 'Non',
            finalExp: `Somme des chiffres = ${sumD} → divisible par 3 : ${div3 ? 'Oui' : 'Non'}, par 9 : <strong>${div9 ? 'Oui' : 'Non'}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Nombres premiers & Faux amis',
        desc: 'Distinguer les nombres premiers des pièges (51, 57, 87, 91, 1).',
        retenir: 'Tester les diviseurs premiers 2, 3, 5, 7… (1 n’est PAS premier !).',
        gen: () => {
          const it = pick([
            { n: 51, prime: false, why: '5 + 1 = 6 → divisible par 3 : 51 = 3 × 17.' },
            { n: 57, prime: false, why: '5 + 7 = 12 → divisible par 3 : 57 = 3 × 19.' },
            { n: 87, prime: false, why: '8 + 7 = 15 → divisible par 3 : 87 = 3 × 29.' },
            { n: 91, prime: false, why: 'Piège célèbre ! 91 = 7 × 13.' },
            { n: 1,  prime: false, why: '1 n’a qu’UN seul diviseur (il en faut exactement DEUX).' },
            { n: 29, prime: true,  why: 'Non divisible par 2, 3, 5 → 29 est premier.' },
            { n: 37, prime: true,  why: 'Non divisible par 2, 3, 5 → 37 est premier.' },
            { n: 43, prime: true,  why: 'Non divisible par 2, 3, 5 → 43 est premier.' }
          ]);
          return {
            enonce: `Le nombre <strong>${it.n}</strong> est-il un <strong>nombre premier</strong> ?`,
            steps: [
              { q: `Quel est le statut de <strong>${it.n}</strong> ?`, aide: 'Teste les critères par 2, 3, 5, puis la division par 7 (et vérifie que n ≥ 2).', kind: 'choice', choices: ['Oui, il est premier', 'Non, il n’est pas premier'], ans: it.prime ? 'Oui, il est premier' : 'Non, il n’est pas premier', exp: it.why }
            ],
            finalQ: `${it.n} est-il premier ?`,
            finalKind: 'choice', finalChoices: ['Oui', 'Non'], finalAns: it.prime ? 'Oui' : 'Non',
            finalExp: `<strong>${it.prime ? 'Oui' : 'Non'}</strong> — ${it.why}`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Décomposition & Fraction',
        desc: 'Décomposer en facteurs premiers pour simplifier une fraction.',
        retenir: 'Diviser successivement par 2, 3, 5, 7… jusqu’à obtenir 1.',
        gen: () => {
          const sc = pick([
            { n: 60, good: '2² × 3 × 5', w1: '4 × 15', w2: '2 × 3 × 10', pow2: 2 },
            { n: 72, good: '2³ × 3²', w1: '8 × 9', w2: '2² × 3³', pow2: 3 },
            { n: 90, good: '2 × 3² × 5', w1: '9 × 10', w2: '2² × 3 × 5', pow2: 1 },
            { n: 120, good: '2³ × 3 × 5', w1: '10 × 12', w2: '2² × 3 × 10', pow2: 3 },
            { n: 84, good: '2² × 3 × 7', w1: '4 × 21', w2: '2 × 6 × 7', pow2: 2 }
          ]);
          const choices = [sc.good, sc.w1, sc.w2].sort(() => Math.random() - 0.5);
          return {
            enonce: `Décompose <strong>${sc.n}</strong> en produit de <strong>facteurs premiers</strong>.`,
            steps: [
              { q: `Combien de fois peut-on diviser ${sc.n} par 2 d’affilée (exposant de 2) ?`, aide: `Divise ${sc.n} par 2 tant que le résultat reste pair.`, kind: 'num', ans: String(sc.pow2), exp: `On divise ${sc.pow2} fois par 2 (facteur 2<sup>${sc.pow2}</sup>).` },
              { q: `Choisis la décomposition en facteurs premiers exacte de ${sc.n} :`, aide: 'Tous les facteurs doivent être des nombres PREMIERS (2, 3, 5, 7…).', kind: 'choice', choices, ans: sc.good, exp: `${sc.n} = <strong>${sc.good}</strong>.` }
            ],
            finalQ: `Décomposition en facteurs premiers de ${sc.n} :`,
            finalKind: 'choice', finalChoices: choices, finalAns: sc.good,
            finalExp: `${sc.n} = <strong>${sc.good}</strong>.`
          };
        }
      },
      {
        id: 'p5', courseIdx: 3, title: '5. Problèmes PGCD & Engrenages',
        desc: 'Résoudre un partage maximal (PGCD) ou un retour simultané (PPCM).',
        retenir: 'Lots identiques max → PGCD • Engrenages / retours simultanés → PPCM.',
        gen: () => {
          if (Math.random() < 0.55) {
            const sc = pick([
              { a: 48, b: 36, g: 12, la: 'samoussas', lb: 'bonbons piment' },
              { a: 54, b: 36, g: 18, la: 'roses', lb: 'hibiscus' },
              { a: 84, b: 60, g: 12, la: 'billes bleues', lb: 'billes rouges' },
              { a: 75, b: 45, g: 15, la: 'bonbons', lb: 'chocolats' }
            ]);
            return {
              enonce: `On veut répartir <strong>${sc.a} ${sc.la}</strong> et <strong>${sc.b} ${sc.lb}</strong> dans le plus grand nombre possible de sachets identiques sans reste.`,
              steps: [
                { q: 'Ce problème de partage utilise-t-il le PGCD ou le PPCM ?', aide: 'On cherche un diviseur commun maximal.', kind: 'choice', choices: ['PGCD (diviseur commun max)', 'PPCM (multiple commun min)'], ans: 'PGCD (diviseur commun max)', exp: 'Partage maximal sans reste → <strong>PGCD</strong>.' },
                { q: `Calcule <strong>PGCD(${sc.a} ; ${sc.b})</strong> (nombre maximal de sachets) :`, aide: `Trouve le plus grand entier qui divise à la fois ${sc.a} et ${sc.b}.`, kind: 'num', ans: String(sc.g), unit: 'sachets', exp: `PGCD(${sc.a} ; ${sc.b}) = <strong>${sc.g} sachets</strong>.` },
                { q: `Combien y aura-t-il de <strong>${sc.la}</strong> dans chaque sachet (${sc.a} ÷ ${sc.g}) ?`, aide: `Divise ${sc.a} par ${sc.g}.`, kind: 'num', ans: String(sc.a / sc.g), exp: `${sc.a} ÷ ${sc.g} = <strong>${sc.a / sc.g} ${sc.la}</strong> (et ${sc.b / sc.g} ${sc.lb}).` }
              ],
              finalQ: 'Nombre maximal de sachets identiques :',
              finalKind: 'num', finalAns: String(sc.g), finalUnit: 'sachets',
              finalExp: `PGCD(${sc.a} ; ${sc.b}) = <strong>${sc.g} sachets</strong> (${sc.a / sc.g} ${sc.la} et ${sc.b / sc.g} ${sc.lb} par sachet).`
            };
          }
          const sc = pick([{ a: 10, b: 15, l: 30 }, { a: 12, b: 18, l: 36 }, { a: 8, b: 12, l: 24 }, { a: 14, b: 21, l: 42 }]);
          const toursA = sc.l / sc.a;
          return {
            enonce: `Deux roues dentées s’engrènent : la roue A a <strong>${sc.a} dents</strong> et la roue B a <strong>${sc.b} dents</strong>. Au bout de combien de <strong>tours de la roue A</strong> reviennent-elles pour la 1ʳᵉ fois dans leur position initiale ?`,
            steps: [
              { q: `Calcule d’abord <strong>PPCM(${sc.a} ; ${sc.b})</strong> (nombre minimal de dents passées) :`, aide: `Liste les multiples de ${sc.b} (${sc.b}, ${2 * sc.b}…) jusqu’à trouver un multiple de ${sc.a}.`, kind: 'num', ans: String(sc.l), exp: `PPCM(${sc.a} ; ${sc.b}) = <strong>${sc.l} dents</strong>.` },
              { q: `Déduis-en le nombre de <strong>tours de la roue A</strong> (${sc.l} ÷ ${sc.a}) :`, aide: `Divise ${sc.l} dents par ${sc.a} dents/tour.`, kind: 'num', ans: String(toursA), unit: 'tours', exp: `${sc.l} ÷ ${sc.a} = <strong>${toursA} tours de A</strong>.` }
            ],
            finalQ: 'Nombre de tours de la roue A :',
            finalKind: 'num', finalAns: String(toursA), finalUnit: 'tours',
            finalTraps: [{ match: String(sc.l), msg: `⚠️ ${sc.l} est le nombre de DENTS (PPCM) ! Divise par ${sc.a} pour trouver le nombre de tours (${toursA}).` }],
            finalExp: `PPCM(${sc.a} ; ${sc.b}) = ${sc.l} → ${sc.l} ÷ ${sc.a} = <strong>${toursA} tours</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Division euclidienne (3 pts)', pts: 3, kind: 'qr', q: 'Pose et effectue sur ta feuille la division euclidienne de 437 par 8. Saisis le quotient et le reste :', ansQ: '54', ansR: '5', corr: '437 = 8 × 54 + 5 (quotient 54, reste 5).' },
          { title: 'Ex. 2 • Critères de divisibilité (3 pts)', pts: 3, kind: 'checks', q: 'Coche tous les nombres parmi 2, 3, 5 et 9 qui divisent 405 :', choices: ['2', '3', '5', '9'], ans: ['3', '5', '9'], corr: '405 finit par 5 (÷5), 4+0+5=9 (÷3 et ÷9), impair (pas ÷2).' },
          { title: 'Ex. 3 • Multiple ou diviseur (3 pts)', pts: 3, kind: 'yn', q: '7 est-il un diviseur de 161 ? Justifie sur ta feuille.', ans: 'oui', corr: 'Oui : 161 = 7 × 23 (reste nul).' },
          { title: 'Ex. 4 • Décomposition en facteurs premiers (3 pts)', pts: 3, kind: 'choice', choices: ['2³ × 3 × 5', '10 × 12', '2² × 3 × 10'], q: 'Quelle est la décomposition de 120 en produit de facteurs premiers ?', ans: '2³ × 3 × 5', corr: '120 = 8 × 15 = 2³ × 3 × 5.' },
          { title: 'Ex. 5 • Problème PGCD (4 pts)', pts: 4, kind: 'num', q: 'Un fleuriste a 54 roses et 36 hibiscus. Quel est le nombre maximal de bouquets identiques sans reste ?', ans: '18', unit: 'bouquets', corr: 'PGCD(54 ; 36) = 18 bouquets (3 roses et 2 hibiscus par bouquet).' },
          { title: 'Ex. 6 • Engrenages PPCM (4 pts)', pts: 4, kind: 'num', q: 'Roue A = 10 dents, roue B = 15 dents. Au bout de combien de tours de la roue A reviennent-elles au départ ?', ans: '3', unit: 'tours', corr: 'PPCM(10 ; 15) = 30 → 30 ÷ 10 = 3 tours.' }
        ],
        defi: { q: 'Quel est le plus petit entier supérieur à 50 qui est divisible à la fois par 3, par 4 et par 5 ?', ans: '60', unit: '', corr: 'PPCM(3 ; 4 ; 5) = 60.' }
      },
      B: {
        dur: '55 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Division euclidienne (3 pts)', pts: 3, kind: 'qr', q: 'Pose et effectue la division euclidienne de 965 par 13. Saisis le quotient et le reste :', ansQ: '74', ansR: '3', corr: '965 = 13 × 74 + 3 (quotient 74, reste 3).' },
          { title: 'Ex. 2 • Critères de divisibilité (3 pts)', pts: 3, kind: 'checks', q: 'Coche tous les nombres parmi 2, 3, 5 et 9 qui divisent 618 :', choices: ['2', '3', '5', '9'], ans: ['2', '3'], corr: '618 est pair (÷2), 6+1+8=15 (÷3, pas ÷9), ne finit ni par 0 ni par 5.' },
          { title: 'Ex. 3 • Vocabulaire (3 pts)', pts: 3, kind: 'yn', q: '3 est-il un multiple de 9 ? Justifie sur ta feuille.', ans: 'non', corr: 'Non : 3 est un DIVISEUR de 9, pas un multiple !' },
          { title: 'Ex. 4 • Faux ami premier (3 pts)', pts: 3, kind: 'yn', q: '91 est-il un nombre premier ?', ans: 'non', corr: 'Non : 91 = 7 × 13.' },
          { title: 'Ex. 5 • Problème PGCD (4 pts)', pts: 4, kind: 'num', q: 'On répartit 84 billes bleues et 60 rouges en un max de paquets identiques. Combien de paquets ?', ans: '12', unit: 'paquets', corr: 'PGCD(84 ; 60) = 12 paquets.' },
          { title: 'Ex. 6 • Engrenages PPCM (4 pts)', pts: 4, kind: 'num', q: 'Roue A = 12 dents, roue B = 18 dents. Combien de tours de A pour revenir au départ ?', ans: '3', unit: 'tours', corr: 'PPCM(12 ; 18) = 36 → 36 ÷ 12 = 3 tours.' }
        ],
        defi: { q: 'Quel est le seul nombre premier qui soit pair ?', ans: '2', unit: '', corr: '2 (tous les autres pairs sont divisibles par 2).' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 15 : TRIANGLES ÉGAUX (4 parties + Cours Seyès + SVG + D.S. A & B)
   * ======================================================================== */
  DATA['triangles-egaux'] = {
    retenir: 'Deux triangles sont égaux (superposables) s’ils vérifient l’un des 3 cas : CCC (3 côtés), CAC (2 côtés et l’angle COMPRIS entre eux) ou ACA (1 côté et les 2 angles adjacents).',
    piege: 'AAA (3 angles égaux) NE SUFFIT PAS (les triangles peuvent être agrandis/semblables) ! Et dans CAC, l’angle DOIT être compris ENTRE les deux côtés connus (CCA ne suffit pas).',
    coursSections: [
      {
        title: '1. Définition & Éléments homologues',
        boxTitle: 'Définition',
        boxHtml: 'Deux triangles sont <strong>égaux</strong> (ou superposables) si leurs côtés sont deux à deux de même longueur et leurs angles deux à deux de même mesure.<br>Les sommets, côtés et angles qui se superposent s’appellent les <strong>éléments homologues</strong>.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Si ABC et DEF sont égaux avec A ↔ D, B ↔ E et C ↔ F :',
          'Côtés homologues : AB = DE, BC = EF, AC = DF • Angles : ∠A = ∠D, ∠B = ∠E, ∠C = ∠F.'
        ],
        trap: 'L’ordre des lettres indique la correspondance des sommets homologues !'
      },
      {
        title: '2. Les 3 cas d’égalité de deux triangles',
        boxTitle: 'Les 3 critères suffisants (à connaître par cœur)',
        boxHtml: '• <strong>1er cas (CCC) :</strong> leurs <strong>3 côtés</strong> sont deux à deux de même longueur.<br>• <strong>2e cas (CAC) :</strong> un <strong>angle</strong> de même mesure <strong>COMPRIS ENTRE deux côtés</strong> deux à deux de même longueur.<br>• <strong>3e cas (ACA) :</strong> un <strong>côté</strong> de même longueur <strong>COMPRIS ENTRE deux angles</strong> deux à deux de même mesure.',
        seyesTitle: 'Pièges qui NE prouvent PAS l’égalité',
        seyesLines: [
          'AAA (3 angles égaux) : faux ! Un petit et un grand triangle équilatéral ont tous leurs angles à 60° mais ne sont pas égaux.',
          'CCA (angle pas compris entre les 2 côtés) : ne suffit pas en général.'
        ],
        trap: 'Vérifie toujours si l’angle dans CAC est bien coincé ENTRE les deux côtés codés !'
      },
      {
        title: '3. Astuces classiques en démonstration',
        boxTitle: 'Indices cachés sur la figure',
        boxHtml: '• <strong>Côté commun :</strong> si les deux triangles partagent un même segment [AC], alors AC = AC automatiquement !<br>• <strong>Angles opposés par le sommet :</strong> deux droites sécantes forment des angles opposés par le sommet de même mesure.<br>• <strong>Somme des angles = 180° :</strong> permet de calculer un 3ᵉ angle manquant.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Deux triangles ABC et ADC partagent le côté [AC] avec AB = AD et BC = DC → 3 côtés égaux (CCC) → égaux ✓.'
        ],
        trap: 'N’oublie jamais de citer le côté commun dans ta démonstration (sinon il manque 1 des 3 données) !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 1, title: '1. Reconnaître CCC / CAC / ACA',
        desc: 'Choisir le bon cas d’égalité ou repérer un piège (AAA / CCA).',
        retenir: 'Seuls CCC, CAC (angle compris) et ACA prouvent que deux triangles sont égaux.',
        gen: () => {
          const it = pick([
            { desc: 'AB = DE = 5 cm, BC = EF = 7 cm et AC = DF = 8 cm.', ans: 'Oui — Cas CCC', exp: '3 côtés égaux deux à deux → <strong>Cas CCC</strong>.' },
            { desc: 'AB = DE = 6 cm, AC = DF = 4 cm et l’angle compris ∠BAC = ∠EDF = 50°.', ans: 'Oui — Cas CAC', exp: '2 côtés et l’angle COMPRIS entre eux → <strong>Cas CAC</strong>.' },
            { desc: 'AB = DE = 7 cm, ∠A = ∠D = 40° et ∠B = ∠E = 65°.', ans: 'Oui — Cas ACA', exp: '1 côté et les 2 angles adjacents → <strong>Cas ACA</strong>.' },
            { desc: '∠A = ∠D = 60°, ∠B = ∠E = 70° et ∠C = ∠F = 50° (aucune longueur donnée).', ans: 'Non — Piège AAA (semblables seulement)', exp: 'AAA ne suffit pas : les triangles peuvent être de tailles différentes !' }
          ]);
          const choices = ['Oui — Cas CCC', 'Oui — Cas CAC', 'Oui — Cas ACA', 'Non — Piège AAA (semblables seulement)'];
          return {
            enonce: `Deux triangles ABC et DEF vérifient : <strong>${it.desc}</strong><br>Peut-on affirmer qu’ils sont égaux ?`,
            svg: svgTriPair('ABC', 'DEF', 'côté 1', 'côté 2', 'côté 3', '', ''),
            steps: [
              { q: 'Choisis la conclusion exacte :', aide: 'Compte combien de côtés et d’angles sont donnés, et vérifie s’il y a au moins 1 longueur !', kind: 'choice', choices, ans: it.ans, exp: it.exp }
            ],
            finalQ: 'Conclusion exacte :',
            finalKind: 'choice', finalChoices: choices, finalAns: it.ans,
            finalExp: it.exp
          };
        }
      },
      {
        id: 'p2', courseIdx: 0, title: '2. Éléments homologues',
        desc: 'Trouver le côté ou l’angle homologue dans deux triangles égaux.',
        retenir: 'Dans deux triangles égaux, les côtés et angles homologues ont exactement la même mesure.',
        gen: () => {
          const l1 = pick([5, 6, 7, 8]), l2 = pick([4, 9, 10]), ang = pick([38, 45, 52, 64, 72]);
          return {
            enonce: `Les triangles <strong>ABC</strong> et <strong>DEF</strong> sont égaux avec les sommets homologues <strong>A ↔ D</strong>, <strong>B ↔ E</strong> et <strong>C ↔ F</strong>. On sait que <strong>AB = ${l1} cm</strong>, <strong>BC = ${l2} cm</strong> et <strong>∠BAC = ${ang}°</strong>.`,
            svg: svgTriPair('ABC', 'DEF', `${l1} cm`, '', `${l2} cm`, `${ang}°`, '?°'),
            steps: [
              { q: `Quel côté de DEF est homologue au côté <strong>[BC]</strong> ?`, aide: 'Remplace B par E et C par F.', kind: 'choice', choices: ['[EF]', '[DE]', '[DF]'], ans: '[EF]', exp: 'B ↔ E et C ↔ F → le côté homologue de [BC] est <strong>[EF]</strong> (= ' + l2 + ' cm).' },
              { q: `Quelle est donc la mesure de l’angle <strong>∠EDF</strong> (en °) ?`, aide: '∠EDF correspond à ∠BAC (A ↔ D).', kind: 'num', ans: String(ang), unit: '°', exp: `∠EDF = ∠BAC = <strong>${ang}°</strong>.` }
            ],
            finalQ: 'Mesure de ∠EDF (en °) :',
            finalKind: 'num', finalAns: String(ang), finalUnit: '°',
            finalExp: `Sommets homologues A↔D, B↔E, C↔F → ∠EDF = ∠BAC = <strong>${ang}°</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Côté commun & Opposés par le sommet',
        desc: 'Repérer la 3e égalité cachée sur une figure assemblée.',
        retenir: 'Segment partagé = côté commun • Deux droites qui se croisent = angles opposés égaux.',
        gen: () => {
          const it = pick([
            { q: 'Dans un quadrilatère ABCD coupé par la diagonale [AC], on a AB = CD et BC = AD. Quelle est la <strong>3ᵉ égalité</strong> permettant d’appliquer le cas CCC aux triangles ABC et CDA ?', ans: '[AC] est un côté commun', choices: ['[AC] est un côté commun', 'Les angles valent 90°', 'AB // CD'], exp: 'Le segment <strong>[AC] est commun</strong> aux deux triangles → AC = CA → Cas CCC !' },
            { q: 'Deux segments [AB] et [CD] se coupent en leur milieu O (OA = OB et OC = OD). Pourquoi les angles <strong>∠AOC</strong> et <strong>∠BOD</strong> sont-ils égaux ?', ans: 'Ils sont opposés par le sommet', choices: ['Ils sont opposés par le sommet', 'Ils sont complémentaires', 'Le triangle est équilatéral'], exp: 'Deux droites sécantes en O forment des angles <strong>opposés par le sommet</strong> égaux → Cas CAC !' }
          ]);
          return {
            enonce: it.q,
            steps: [
              { q: 'Identifie l’argument géométrique caché :', aide: 'Cherche ce qui appartient aux deux triangles en même temps ou se fait face au point d’intersection.', kind: 'choice', choices: it.choices, ans: it.ans, exp: it.exp }
            ],
            finalQ: 'Justification correcte :',
            finalKind: 'choice', finalChoices: it.choices, finalAns: it.ans,
            finalExp: it.exp
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Déduire un angle manquant (180°)',
        desc: 'Combiner triangles égaux et somme des angles d’un triangle (180°).',
        retenir: 'La somme des 3 angles d’un triangle vaut toujours 180°.',
        gen: () => {
          const a = pick([35, 42, 48, 55, 62]), b = pick([45, 50, 58, 65, 70]);
          const c = 180 - a - b;
          return {
            enonce: `Les triangles <strong>ABC</strong> et <strong>MNP</strong> sont égaux (A↔M, B↔N, C↔P). Dans ABC, <strong>∠A = ${a}°</strong> et <strong>∠B = ${b}°</strong>. Calcule <strong>∠P</strong> dans le triangle MNP.`,
            steps: [
              { q: `Calcule d’abord <strong>∠C</strong> dans ABC : 180° − (${a}° + ${b}°) (en °) :`, aide: `Additionne ${a} + ${b} = ${a + b}, puis soustrais à 180.`, kind: 'num', ans: String(c), unit: '°', exp: `∠C = 180° − ${a + b}° = <strong>${c}°</strong>.` },
              { q: `Déduis-en la mesure de son angle homologue <strong>∠P</strong> (en °) :`, aide: 'C ↔ P dans deux triangles égaux.', kind: 'num', ans: String(c), unit: '°', exp: `∠P = ∠C = <strong>${c}°</strong>.` }
            ],
            finalQ: 'Mesure de ∠P (en °) :',
            finalKind: 'num', finalAns: String(c), finalUnit: '°',
            finalExp: `∠C = 180° − (${a}° + ${b}°) = ${c}° → ∠P = ∠C = <strong>${c}°</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Les 3 cas d’égalité (3 pts)', pts: 3, kind: 'choice', choices: ['CCC • CAC • ACA', 'AAA • CCC • CCA', 'CCC • AAA • ACA'], q: 'Quels sont les 3 cas qui prouvent que deux triangles sont égaux ?', ans: 'CCC • CAC • ACA', corr: 'CCC, CAC (angle compris) et ACA.' },
          { title: 'Ex. 2 • Piège AAA (3 pts)', pts: 3, kind: 'yn', q: 'Deux triangles ont chacun leurs angles égaux à 50°, 60° et 70°. Sont-ils obligatoirement égaux ?', ans: 'non', corr: 'Non : ils sont semblables mais peuvent être de tailles différentes.' },
          { title: 'Ex. 3 • Cas CAC (3 pts)', pts: 3, kind: 'yn', q: 'AB = DE = 5 cm, AC = DF = 7 cm et ∠BAC = ∠EDF = 40°. Les triangles ABC et DEF sont-ils égaux ?', ans: 'oui', corr: 'Oui, d’après le cas CAC (angle compris entre les 2 côtés égaux).' },
          { title: 'Ex. 4 • Longueur homologue (3 pts)', pts: 3, kind: 'num', q: 'ABC et IJK sont égaux (A↔I, B↔J, C↔K). Si AC = 8,5 cm, combien mesure IK (en cm) ?', ans: '8.5', unit: 'cm', corr: 'A↔I et C↔K → IK = AC = 8,5 cm.' },
          { title: 'Ex. 5 • Angle manquant (4 pts)', pts: 4, kind: 'num', q: 'ABC et DEF sont égaux (A↔D, B↔E, C↔F) avec ∠A = 45° et ∠B = 75°. Calcule ∠F (en °).', ans: '60', unit: '°', corr: '∠C = 180 − (45 + 75) = 60° → ∠F = 60°.' },
          { title: 'Ex. 6 • Diagonale d’un parallélogramme (4 pts)', pts: 4, kind: 'yn', q: 'Dans un parallélogramme ABCD, la diagonale [AC] le partage en deux triangles ABC et CDA. Sont-ils toujours égaux ?', ans: 'oui', corr: 'Oui : AB = CD, BC = AD et [AC] côté commun → cas CCC.' }
        ],
        defi: { q: 'Deux triangles rectangles égaux ont des côtés de l’angle droit de 6 cm et 8 cm. Quelle est l’aire TOTALE (en cm²) des deux triangles réunis ?', ans: '48', unit: 'cm²', corr: '1 triangle = (6 × 8) ÷ 2 = 24 cm² → 2 triangles = 48 cm² (un rectangle 6 × 8).' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Cas ACA (3 pts)', pts: 3, kind: 'yn', q: 'BC = EF = 9 cm, ∠B = ∠E = 35° et ∠C = ∠F = 80°. Les triangles ABC et DEF sont-ils égaux ?', ans: 'oui', corr: 'Oui : 1 côté et les 2 angles adjacents (cas ACA).' },
          { title: 'Ex. 2 • Piège des angles seuls (3 pts)', pts: 3, kind: 'yn', q: 'Deux triangles équilatéraux quelconques sont-ils toujours égaux ?', ans: 'non', corr: 'Non : ils ont les mêmes angles (60°) mais pas forcément le même côté.' },
          { title: 'Ex. 3 • Côté commun (3 pts)', pts: 3, kind: 'yn', q: 'Dans un losange ABCD, la diagonale [BD] coupe le losange en ABD et CBD. Sont-ils égaux ?', ans: 'oui', corr: 'Oui : les 4 côtés sont égaux et [BD] est commun (cas CCC).' },
          { title: 'Ex. 4 • Périmètre homologue (3 pts)', pts: 3, kind: 'num', q: 'ABC et MNP sont égaux. Si AB = 4 cm, BC = 6 cm et AC = 7 cm, quel est le périmètre de MNP (en cm) ?', ans: '17', unit: 'cm', corr: '4 + 6 + 7 = 17 cm.' },
          { title: 'Ex. 5 • Angle manquant (4 pts)', pts: 4, kind: 'num', q: 'ABC et MNP sont égaux (A↔M, B↔N, C↔P) avec ∠A = 52° et ∠C = 68°. Calcule ∠N (en °).', ans: '60', unit: '°', corr: '∠B = 180 − (52 + 68) = 60° → ∠N = 60°.' },
          { title: 'Ex. 6 • Milieu commun (4 pts)', pts: 4, kind: 'yn', q: '[AB] et [CD] se coupent en leur milieu O. Les triangles OAC et OBD sont-ils égaux ?', ans: 'oui', corr: 'Oui : OA = OB, OC = OD et ∠AOC = ∠BOD (opposés par le sommet) → cas CAC.' }
        ],
        defi: { q: 'Dans un triangle isocèle ABC (AB = AC), la hauteur [AH] coupe ABC en deux triangles rectangles égaux. Si ∠B = 70°, combien mesure ∠BAH (en °) ?', ans: '20', unit: '°', corr: 'Dans ABH rectangle en H : 90° − 70° = 20°.' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 16 : NOTION DE FONCTION (4 parties + Cours Seyès + SVG + D.S. A & B)
   * ======================================================================== */
  DATA['notion-fonction'] = {
    retenir: 'Une fonction f associe à chaque nombre x (antécédent) un UNIQUE nombre f(x) (son image). Notation : f : x ↦ f(x). Sur un graphique : x se lit sur l’axe HORIZONTAL (abscisses) et f(x) sur l’axe VERTICAL (ordonnées).',
    piege: 'Ne JAMAIS confondre image et antécédent ! Dans f(3) = 7 : 7 est l’IMAGE de 3, et 3 est un ANTÉCÉDENT de 7. Un nombre n’a qu’UNE seule image, mais peut avoir 0, 1 ou plusieurs antécédents.',
    coursSections: [
      {
        title: '1. Image et Antécédent par une formule',
        boxTitle: 'Vocabulaire fondamental',
        boxHtml: 'Si <strong>f(x) = y</strong> :<br>• <strong>y</strong> est l’<strong>image</strong> de x par la fonction f (on remplace x par la valeur donnée).<br>• <strong>x</strong> est un <strong>antécédent</strong> de y par f (on résout l’équation f(x) = y).',
        seyesTitle: 'Exemple avec f(x) = 3x − 2',
        seyesLines: [
          'Image de 4 : f(4) = 3 × 4 − 2 = 12 − 2 = 10   →   L’image de 4 est 10.',
          'Antécédent de 13 : on résout 3x − 2 = 13 → 3x = 15 → x = 5   →   L’antécédent de 13 est 5.'
        ],
        trap: '« Calculer l’image de 4 » = remplacer x par 4 (f(4)). « Chercher un antécédent de 4 » = résoudre f(x) = 4 !'
      },
      {
        title: '2. Lire dans un tableau de valeurs',
        boxTitle: 'Lecture Haut ↔ Bas',
        boxHtml: '• 1ʳᵉ ligne : les <strong>x</strong> (antécédents).<br>• 2ᵉ ligne : les <strong>f(x)</strong> (images).<br>Image → on lit de <strong>HAUT en BAS</strong>. Antécédent → on lit de <strong>BAS en HAUT</strong>.',
        tableHtml: `<table><tr><th>x (antécédents)</th><td>−2</td><td>0</td><td>3</td><td>5</td></tr><tr><th>f(x) (images)</th><td>6</td><td>2</td><td>2</td><td>8</td></tr></table>`,
        seyesTitle: 'Lectures sur ce tableau',
        seyesLines: [
          'f(−2) = 6 (l’image de −2 est 6).',
          'Les antécédents de 2 sont 0 et 3 (deux antécédents possibles !).'
        ],
        trap: 'Un même nombre sur la ligne du bas peut apparaître plusieurs fois → plusieurs antécédents !'
      },
      {
        title: '3. Lecture graphique dans un repère',
        boxTitle: 'Les deux axes',
        boxHtml: 'La courbe rassemble tous les points de coordonnées <strong>(x ; f(x))</strong> :<br>• <strong>Lire l’image de a :</strong> partir de <em>a</em> sur l’axe <strong>horizontal</strong>, rejoindre la courbe, puis lire sur l’axe <strong>vertical</strong>.<br>• <strong>Lire un antécédent de b :</strong> partir de <em>b</em> sur l’axe <strong>vertical</strong>, rejoindre la courbe, puis lire sur l’axe <strong>horizontal</strong>.',
        seyesTitle: 'Astuce mémo',
        seyesLines: [
          'A comme Antécédent → Abscisse (Horizontal).',
          'I comme Image → Ordonnée (Vertical).'
        ],
        trap: 'Toujours vérifier sur quel axe on démarre avant de tracer son chemin en pointillés !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Calculer une image f(x)',
        desc: 'Substituer x dans une formule affine ou quadratique.',
        retenir: 'Pour calculer l’image de a, remplacer x par a (avec parenthèses si a < 0 !).',
        gen: () => {
          const a = pick([2, 3, 4, -2, -3]), b = pick([-5, -3, 2, 4, 7]);
          const x = pick([-3, -2, 2, 3, 4, 5]);
          const ax = a * x, ans = ax + b;
          const expr = `${fmtS(a)}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}`;
          return {
            enonce: `On considère la fonction <strong>f(x) = ${expr}</strong>. Calcule l’<strong>image de ${fmtS(x)}</strong> par f.`,
            steps: [
              { q: `Calcule d’abord le produit <strong>${fmtS(a)} × (${fmtS(x)})</strong> :`, aide: 'Respecte la règle des signes.', kind: 'num', ans: String(ax), exp: `${fmtS(a)} × (${fmtS(x)}) = <strong>${fmtS(ax)}</strong>.` },
              { q: `Termine le calcul : <strong>${fmtS(ax)} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}</strong> :`, aide: `Ajoute ${fmtS(b)} à ${fmtS(ax)}.`, kind: 'num', ans: String(ans), exp: `f(${fmtS(x)}) = <strong>${fmtS(ans)}</strong>.` }
            ],
            finalQ: `Valeur de f(${fmtS(x)}) :`,
            finalKind: 'num', finalAns: String(ans),
            finalExp: `f(${fmtS(x)}) = ${fmtS(a)}×(${fmtS(x)}) ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = <strong>${fmtS(ans)}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Tableau : Image vs Antécédent',
        desc: 'Lire dans le bon sens (haut→bas ou bas→haut) sans confondre.',
        retenir: 'Image = haut → bas • Antécédent = bas → haut.',
        gen: () => {
          const xs = [-2, 0, 2, 4];
          const ys = pick([[5, 1, 3, 9], [7, 2, 6, 10], [4, -1, 5, 8]]);
          const askImg = Math.random() < 0.5;
          const idx = pick([0, 1, 2, 3]);
          const tbl = `<div class="pds-course-tbl"><table><tr><th>x</th>${xs.map(v => `<td><strong>${fmtS(v)}</strong></td>`).join('')}</tr><tr><th>f(x)</th>${ys.map(v => `<td>${fmtS(v)}</td>`).join('')}</tr></table></div>`;
          if (askImg) {
            return {
              enonce: `Voici le tableau de valeurs d’une fonction f :${tbl}Quelle est l’<strong>image de ${fmtS(xs[idx])}</strong> par f ?`,
              steps: [
                { q: 'Dans quel sens lit-on pour trouver une IMAGE ?', aide: 'x est en haut, son image f(x) est en bas.', kind: 'choice', choices: ['De haut en bas (x → f(x))', 'De bas en haut (f(x) → x)'], ans: 'De haut en bas (x → f(x))', exp: 'On cherche x en haut et on lit f(x) en bas.' },
                { q: `Lis la valeur de <strong>f(${fmtS(xs[idx])})</strong> dans la ligne du bas :`, aide: `Regarde sous x = ${fmtS(xs[idx])}.`, kind: 'num', ans: String(ys[idx]), exp: `f(${fmtS(xs[idx])}) = <strong>${fmtS(ys[idx])}</strong>.` }
              ],
              finalQ: `Image de ${fmtS(xs[idx])} :`,
              finalKind: 'num', finalAns: String(ys[idx]),
              finalExp: `Sous x = ${fmtS(xs[idx])}, on lit f(${fmtS(xs[idx])}) = <strong>${fmtS(ys[idx])}</strong>.`
            };
          }
          return {
            enonce: `Voici le tableau de valeurs d’une fonction f :${tbl}Quel est l’<strong>antécédent de ${fmtS(ys[idx])}</strong> par f ?`,
            steps: [
              { q: 'Dans quel sens lit-on pour trouver un ANTÉCÉDENT ?', aide: 'On connaît l’image en bas et on remonte vers x en haut.', kind: 'choice', choices: ['De bas en haut (f(x) → x)', 'De haut en bas (x → f(x))'], ans: 'De bas en haut (f(x) → x)', exp: 'On repère la valeur en bas et on remonte vers x en haut.' },
              { q: `Lis l’antécédent <strong>x</strong> au-dessus de ${fmtS(ys[idx])} :`, aide: `Regarde au-dessus de f(x) = ${fmtS(ys[idx])}.`, kind: 'num', ans: String(xs[idx]), exp: `Antécédent de ${fmtS(ys[idx])} = <strong>${fmtS(xs[idx])}</strong>.` }
            ],
            finalQ: `Antécédent de ${fmtS(ys[idx])} :`,
            finalKind: 'num', finalAns: String(xs[idx]),
            finalExp: `Au-dessus de f(x) = ${fmtS(ys[idx])}, on lit x = <strong>${fmtS(xs[idx])}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Lecture graphique (SVG)',
        desc: 'Lire une image ou un antécédent sur une courbe dans un repère.',
        retenir: 'Axe horizontal = x (antécédents) • Axe vertical = f(x) (images).',
        gen: () => {
          const pts = pick([
            [[0, 1], [1, 3], [2, 4], [3, 2], [4, 5], [5, 3]],
            [[0, 2], [1, 4], [2, 1], [3, 5], [4, 3], [5, 0]]
          ]);
          const pt = pick(pts.slice(1, 5));
          return {
            enonce: `À l’aide de la courbe représentative de f ci-dessous, lis l’<strong>image de ${pt[0]}</strong>, c’est-à-dire <strong>f(${pt[0]})</strong> :`,
            svg: svgFuncCurve(pts),
            steps: [
              { q: `Sur quel axe places-tu d’abord <strong>x = ${pt[0]}</strong> ?`, aide: 'Les valeurs de x sont toujours sur l’axe HORIZONTAL (abscisses).', kind: 'choice', choices: ['Axe horizontal (abscisses)', 'Axe vertical (ordonnées)'], ans: 'Axe horizontal (abscisses)', exp: `On part de ${pt[0]} sur l’axe horizontal.` },
              { q: `Monte jusqu’au point rouge de la courbe, puis lis l’ordonnée <strong>f(${pt[0]})</strong> sur l’axe vertical :`, aide: `Lis la hauteur du point d’abscisse ${pt[0]}.`, kind: 'num', ans: String(pt[1]), exp: `Point (${pt[0]} ; ${pt[1]}) → f(${pt[0]}) = <strong>${pt[1]}</strong>.` }
            ],
            finalQ: `Valeur de f(${pt[0]}) :`,
            finalKind: 'num', finalAns: String(pt[1]),
            finalExp: `Le point d’abscisse ${pt[0]} a pour ordonnée ${pt[1]} → <strong>f(${pt[0]}) = ${pt[1]}</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 0, title: '4. Chercher un antécédent par calcul',
        desc: 'Résoudre l’équation f(x) = y pour trouver un antécédent.',
        retenir: 'Chercher l’antécédent de y = résoudre l’équation f(x) = y.',
        gen: () => {
          const a = pick([2, 3, 4, 5]), b = pick([-6, -4, -2, 3, 5, 7]);
          const x = pick([2, 3, 4, 5, 6]);
          const y = a * x + b;
          const expr = `${a}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}`;
          return {
            enonce: `Soit la fonction <strong>f(x) = ${expr}</strong>. Quel est l’<strong>antécédent de ${y}</strong> par f ?`,
            steps: [
              { q: `Pour trouver l’antécédent de ${y}, on résout <strong>${expr} = ${y}</strong>. Que vaut <strong>${a}x</strong> ?`, aide: `Calcule ${y} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)}.`, kind: 'num', ans: String(y - b), exp: `${a}x = <strong>${y - b}</strong>.` },
              { q: `Divise par ${a} pour trouver l’antécédent <strong>x</strong> :`, aide: `${y - b} ÷ ${a}.`, kind: 'num', ans: String(x), exp: `x = ${y - b} ÷ ${a} = <strong>${x}</strong>.` }
            ],
            finalQ: `Antécédent de ${y} par f :`,
            finalKind: 'num', finalAns: String(x),
            finalTraps: [{ match: String(a * y + b), msg: `⚠️ Tu as calculé l’IMAGE f(${y}) au lieu de résoudre f(x) = ${y} !` }],
            finalExp: `${expr} = ${y} → ${a}x = ${y - b} → <strong>x = ${x}</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Vocabulaire (3 pts)', pts: 3, kind: 'choice', choices: ['L’image de 3 est 7', 'L’image de 7 est 3', 'L’antécédent de 3 est 7'], q: 'On sait que f(3) = 7. Quelle phrase est exacte ?', ans: 'L’image de 3 est 7', corr: 'f(3) = 7 signifie que l’image de 3 est 7 (et 3 est un antécédent de 7).' },
          { title: 'Ex. 2 • Calcul d’image (3 pts)', pts: 3, kind: 'num', q: 'Soit f(x) = 3x − 5. Calcule l’image de 4 par f.', ans: '7', unit: '', corr: 'f(4) = 3 × 4 − 5 = 7.' },
          { title: 'Ex. 3 • Image d’un négatif (4 pts)', pts: 4, kind: 'num', q: 'Soit g(x) = x² + 2. Calcule g(−3).', ans: '11', unit: '', corr: '(−3)² + 2 = 9 + 2 = 11.' },
          { title: 'Ex. 4 • Chercher un antécédent (4 pts)', pts: 4, kind: 'num', q: 'Soit f(x) = 3x − 5. Quel est l’antécédent de 10 par f ?', ans: '5', unit: '', corr: '3x − 5 = 10 → 3x = 15 → x = 5.' },
          { title: 'Ex. 5 • Fonction linéaire (3 pts)', pts: 3, kind: 'num', q: 'Un cinéma vend la place 8 € : p(x) = 8x. Quel est l’antécédent de 56 ?', ans: '7', unit: 'places', corr: '8x = 56 → x = 7 places.' },
          { title: 'Ex. 6 • Sens critique (3 pts)', pts: 3, kind: 'yn', q: 'Un nombre peut-il avoir DEUX antécédents différents par une même fonction (ex : x² = 9) ?', ans: 'oui', corr: 'Oui : 3 et −3 sont deux antécédents de 9 par f(x) = x².' }
        ],
        defi: { q: 'Soit h(x) = 2(x + 3) − 1. Quel est l’antécédent de 17 par h ?', ans: '6', unit: '', corr: '2x + 5 = 17 → 2x = 12 → x = 6.' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Vocabulaire (3 pts)', pts: 3, kind: 'choice', choices: ['−2 est un antécédent de 5', '5 est un antécédent de −2', 'L’image de 5 est −2'], q: 'On sait que f(−2) = 5. Quelle phrase est exacte ?', ans: '−2 est un antécédent de 5', corr: 'f(−2) = 5 → −2 est un antécédent de 5.' },
          { title: 'Ex. 2 • Calcul d’image (3 pts)', pts: 3, kind: 'num', q: 'Soit f(x) = 4x + 3. Calcule f(5).', ans: '23', unit: '', corr: '4 × 5 + 3 = 23.' },
          { title: 'Ex. 3 • Image d’un négatif (4 pts)', pts: 4, kind: 'num', q: 'Soit g(x) = 2x² − 1. Calcule g(−2).', ans: '7', unit: '', corr: '2 × (−2)² − 1 = 8 − 1 = 7.' },
          { title: 'Ex. 4 • Chercher un antécédent (4 pts)', pts: 4, kind: 'num', q: 'Soit f(x) = 4x + 3. Quel est l’antécédent de 31 par f ?', ans: '7', unit: '', corr: '4x + 3 = 31 → 4x = 28 → x = 7.' },
          { title: 'Ex. 5 • Fonction de tarif (3 pts)', pts: 3, kind: 'num', q: 'Un abonnement coûte 12 € puis 3 € par séance : f(x) = 3x + 12. Calcule le prix pour 6 séances (en €).', ans: '30', unit: '€', corr: 'f(6) = 3 × 6 + 12 = 30 €.' },
          { title: 'Ex. 6 • Unicité de l’image (3 pts)', pts: 3, kind: 'yn', q: 'Un nombre x peut-il avoir DEUX images différentes par une même fonction ?', ans: 'non', corr: 'Non : par définition, chaque nombre a au plus UNE seule image.' }
        ],
        defi: { q: 'Pour f(x) = x² − 4, quels sont les antécédents de 0 ? Donne le nombre POSITIF.', ans: '2', unit: '', corr: 'x² = 4 → x = 2 ou x = −2 (positif : 2).' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 17 : MILIEUX & CERCLE CIRCONSCRIT (4 parties + Cours + SVG + D.S. A & B)
   * ======================================================================== */
  DATA['milieux-cercle-circonscrit'] = {
    retenir: 'Droite des milieux : si I milieu de [AB] et J milieu de [AC], alors (IJ) // (BC) et IJ = BC ÷ 2. Triangle rectangle : le centre du cercle circonscrit est le milieu O de l’hypoténuse [BC], et OA = OB = OC = BC ÷ 2.',
    piege: '1) Pour le cercle circonscrit d’un triangle rectangle, le RAYON vaut la MOITIÉ de l’hypoténuse (pas l’hypoténuse entière !). 2) Ne pas oublier la réciproque : si A appartient au cercle de diamètre [BC], alors ABC est rectangle en A !',
    coursSections: [
      {
        title: '1. Théorème de la droite des milieux',
        boxTitle: 'Propriétés (Milieux de deux côtés)',
        boxHtml: 'Dans un triangle ABC, si <strong>I est le milieu de [AB]</strong> et <strong>J est le milieu de [AC]</strong>, alors :<br>• la droite <strong>(IJ) est parallèle à (BC)</strong> ;<br>• la longueur <strong>IJ vaut la moitié de BC</strong> : <strong>IJ = BC ÷ 2</strong> (ou BC = 2 × IJ).',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Dans ABC, I est le milieu de [AB], J est le milieu de [AC] et BC = 13 cm.',
          'D’après le théorème des milieux : (IJ) // (BC) et IJ = 13 ÷ 2 = 6,5 cm.'
        ],
        trap: 'Vérifie toujours que les DEUX points I et J sont bien des milieux avant d’utiliser IJ = BC ÷ 2 !'
      },
      {
        title: '2. Cercle circonscrit à un triangle rectangle & Médiane',
        boxTitle: 'Propriétés directes (Triangle rectangle → Cercle)',
        boxHtml: 'Si un triangle <strong>ABC est rectangle en A</strong>, alors :<br>• le <strong>centre O</strong> de son cercle circonscrit est le <strong>milieu de son hypoténuse [BC]</strong> ;<br>• le <strong>rayon</strong> de ce cercle vaut <strong>R = BC ÷ 2</strong> ;<br>• la médiane issue de l’angle droit vaut la moitié de l’hypoténuse : <strong>OA = OB = OC = BC ÷ 2</strong>.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'ABC est rectangle en A avec BC = 10 cm et O milieu de [BC].',
          'Le cercle de centre O et de rayon R = 10 ÷ 2 = 5 cm passe par A, B et C, et OA = 5 cm.'
        ],
        trap: 'Le centre O est le milieu de l’HYPOTÉNUSE (en face de l’angle droit), jamais le sommet de l’angle droit !'
      },
      {
        title: '3. Réciproque (Triangle inscrit dans un cercle de diamètre [BC])',
        boxTitle: 'Propriété réciproque (Cercle → Angle droit)',
        boxHtml: 'Si un triangle <strong>ABC est inscrit dans un cercle</strong> ayant pour <strong>diamètre le côté [BC]</strong> (avec A ≠ B et A ≠ C), alors <strong>ABC est rectangle en A</strong> (∠BAC = 90°).',
        seyesTitle: 'Exemple (démonstration rapide)',
        seyesLines: [
          'Le point A appartient au cercle de diamètre [BC].',
          'Or tout triangle inscrit dans un cercle dont un côté est un diamètre est rectangle : donc ABC est rectangle en A ✓.'
        ],
        trap: 'Cette réciproque ne fonctionne que si l’un des côtés est un DIAMÈTRE (passant par le centre O), pas une simple corde !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Droite des milieux (÷ 2 ou × 2)',
        desc: 'Calculer IJ ou BC grâce aux milieux de deux côtés.',
        retenir: 'IJ = BC ÷ 2 et BC = 2 × IJ.',
        gen: () => {
          const askSmall = Math.random() < 0.55;
          if (askSmall) {
            const bc = pick([7, 9, 11, 13, 14, 15, 18]);
            const ij = bc / 2;
            return {
              enonce: `Dans le triangle ABC, <strong>I</strong> est le milieu de [AB] et <strong>J</strong> est le milieu de [AC]. On donne <strong>BC = ${bc} cm</strong>. Calcule <strong>IJ</strong>.`,
              svg: svgCercleRect(`BC = ${bc} cm`, 'IJ = ?', true),
              steps: [
                { q: 'Quelle relation relie IJ et BC d’après le théorème de la droite des milieux ?', aide: 'Le segment [IJ] est plus petit que la base [BC].', kind: 'choice', choices: ['IJ = BC ÷ 2', 'IJ = BC × 2', 'IJ = BC ÷ 3'], ans: 'IJ = BC ÷ 2', exp: 'IJ vaut la moitié de BC.' },
                { q: `Calcule <strong>IJ = ${bc} ÷ 2</strong> (en cm) :`, aide: `Prends la moitié de ${bc}.`, kind: 'num', ans: String(ij), unit: 'cm', exp: `IJ = ${bc} ÷ 2 = <strong>${fmtFr(ij)} cm</strong>.` }
              ],
              finalQ: 'Longueur IJ (en cm) :',
              finalKind: 'num', finalAns: String(ij), finalUnit: 'cm',
              finalExp: `Droite des milieux → IJ = ${bc} ÷ 2 = <strong>${fmtFr(ij)} cm</strong>.`
            };
          }
          const ij = pick([3.5, 4.5, 5.5, 6, 7.5, 8]);
          const bc = ij * 2;
          return {
            enonce: `Dans ABC, <strong>I</strong> est le milieu de [AB] et <strong>J</strong> est le milieu de [AC]. On mesure <strong>IJ = ${fmtFr(ij)} cm</strong>. Calcule <strong>BC</strong>.`,
            svg: svgCercleRect('BC = ?', `IJ = ${fmtFr(ij)} cm`, true),
            steps: [
              { q: 'Pour retrouver le grand côté BC à partir de IJ, faut-il multiplier ou diviser par 2 ?', aide: 'BC est deux fois plus grand que IJ.', kind: 'choice', choices: ['Multiplier par 2 (BC = 2 × IJ)', 'Diviser par 2 (BC = IJ ÷ 2)'], ans: 'Multiplier par 2 (BC = 2 × IJ)', exp: 'BC = 2 × IJ.' },
              { q: `Calcule <strong>BC = 2 × ${fmtFr(ij)}</strong> (en cm) :`, aide: `Double ${fmtFr(ij)}.`, kind: 'num', ans: String(bc), unit: 'cm', exp: `BC = 2 × ${fmtFr(ij)} = <strong>${fmtFr(bc)} cm</strong>.` }
            ],
            finalQ: 'Longueur BC (en cm) :',
            finalKind: 'num', finalAns: String(bc), finalUnit: 'cm',
            finalExp: `BC = 2 × ${fmtFr(ij)} = <strong>${fmtFr(bc)} cm</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Centre & Rayon du cercle circonscrit',
        desc: 'Trouver le centre O et le rayon R d’un triangle rectangle.',
        retenir: 'Centre = milieu de l’hypoténuse • Rayon R = hypoténuse ÷ 2.',
        gen: () => {
          const hyp = pick([8, 10, 11, 13, 14, 15, 17]);
          const rad = hyp / 2;
          return {
            enonce: `Le triangle <strong>ABC</strong> est <strong>rectangle en A</strong> avec l’hypoténuse <strong>BC = ${hyp} cm</strong>. On trace son cercle circonscrit de centre O.`,
            svg: svgCercleRect(`Hypoténuse BC = ${hyp} cm`, 'OA = R = ?', false),
            steps: [
              { q: 'Où se situe exactement le <strong>centre O</strong> du cercle circonscrit ?', aide: 'Repère d’abord l’hypoténuse (en face de l’angle droit A).', kind: 'choice', choices: ['Au milieu de l’hypoténuse [BC]', 'Au sommet A de l’angle droit', 'Au milieu de [AB]'], ans: 'Au milieu de l’hypoténuse [BC]', exp: 'Centre O = <strong>milieu de [BC]</strong>.' },
              { q: `Quel est le <strong>rayon R</strong> de ce cercle (en cm) ?`, aide: `L’hypoténuse [BC] est un DIAMÈTRE → R = ${hyp} ÷ 2.`, kind: 'num', ans: String(rad), unit: 'cm', exp: `R = ${hyp} ÷ 2 = <strong>${fmtFr(rad)} cm</strong>.` }
            ],
            finalQ: 'Rayon R du cercle circonscrit (en cm) :',
            finalKind: 'num', finalAns: String(rad), finalUnit: 'cm',
            finalTraps: [{ match: String(hyp), msg: `⚠️ ${hyp} cm est le DIAMÈTRE (l’hypoténuse entière) ! Le rayon vaut la moitié : ${fmtFr(rad)} cm.` }],
            finalExp: `Centre = milieu de [BC], Rayon R = ${hyp} ÷ 2 = <strong>${fmtFr(rad)} cm</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Médiane issue de l’angle droit',
        desc: 'Calculer OA (ou BC) grâce à OA = OB = OC.',
        retenir: 'Dans ABC rectangle en A, si O est le milieu de [BC], alors OA = OB = OC = BC ÷ 2.',
        gen: () => {
          const oa = pick([3.5, 4, 4.5, 5, 6.5, 7.5]);
          const bc = oa * 2;
          return {
            enonce: `<strong>ABC</strong> est rectangle en <strong>A</strong> et <strong>O</strong> est le milieu de l’hypoténuse <strong>[BC]</strong>. On mesure la médiane <strong>OA = ${fmtFr(oa)} cm</strong>. Quelle est la longueur de l’hypoténuse <strong>BC</strong> ?`,
            svg: svgCercleRect('BC = ?', `OA = ${fmtFr(oa)} cm`, false),
            steps: [
              { q: 'Comme O est le centre du cercle circonscrit, que vaut le rayon OB par rapport à OA ?', aide: 'A, B et C sont tous sur le même cercle de centre O !', kind: 'choice', choices: ['OB = OA (deux rayons du cercle)', 'OB = 2 × OA', 'OB = OA ÷ 2'], ans: 'OB = OA (deux rayons du cercle)', exp: `OA = OB = OC = ${fmtFr(oa)} cm.` },
              { q: `Calcule donc le diamètre <strong>BC = 2 × ${fmtFr(oa)}</strong> (en cm) :`, aide: `BC = OB + OC = 2 × OA.`, kind: 'num', ans: String(bc), unit: 'cm', exp: `BC = 2 × ${fmtFr(oa)} = <strong>${fmtFr(bc)} cm</strong>.` }
            ],
            finalQ: 'Longueur BC (en cm) :',
            finalKind: 'num', finalAns: String(bc), finalUnit: 'cm',
            finalExp: `OA = OB = OC = ${fmtFr(oa)} cm → BC = 2 × ${fmtFr(oa)} = <strong>${fmtFr(bc)} cm</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Réciproque (Diamètre → 90°)',
        desc: 'Prouver qu’un triangle inscrit est rectangle et combiner avec Pythagore.',
        retenir: 'Si A est sur le cercle de diamètre [BC], alors ABC est rectangle en A (∠BAC = 90°).',
        gen: () => {
          const sc = pick([
            { bc: 10, ab: 6, ac: 8 }, { bc: 13, ab: 5, ac: 12 }, { bc: 15, ab: 9, ac: 12 }, { bc: 17, ab: 8, ac: 15 }
          ]);
          return {
            enonce: `Un point <strong>A</strong> appartient au cercle de <strong>diamètre [BC]</strong> avec <strong>BC = ${sc.bc} cm</strong> et <strong>AB = ${sc.ab} cm</strong>. Calcule <strong>AC</strong>.`,
            svg: svgCercleRect(`Diamètre BC = ${sc.bc} cm`, `AB = ${sc.ab} cm`, false),
            steps: [
              { q: 'En quel sommet le triangle ABC est-il rectangle ?', aide: 'L’angle droit est toujours au sommet opposé au diamètre [BC].', kind: 'choice', choices: ['Rectangle en A', 'Rectangle en B', 'Rectangle en C'], ans: 'Rectangle en A', exp: 'Triangle inscrit dans un cercle de diamètre [BC] → <strong>rectangle en A</strong>.' },
              { q: `D’après Pythagore dans ABC rectangle en A, calcule <strong>AC = √(${sc.bc}² − ${sc.ab}²)</strong> (en cm) :`, aide: `AC² = ${sc.bc * sc.bc} − ${sc.ab * sc.ab} = ${sc.ac * sc.ac}, puis √.`, kind: 'num', ans: String(sc.ac), unit: 'cm', exp: `AC = √${sc.ac * sc.ac} = <strong>${sc.ac} cm</strong>.` }
            ],
            finalQ: 'Longueur AC (en cm) :',
            finalKind: 'num', finalAns: String(sc.ac), finalUnit: 'cm',
            finalExp: `Cercle de diamètre [BC] → ABC rectangle en A → Pythagore : AC = √(${sc.bc}² − ${sc.ab}²) = <strong>${sc.ac} cm</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Droite des milieux (3 pts)', pts: 3, kind: 'num', q: 'Dans ABC, I est le milieu de [AB] et J le milieu de [AC]. Si BC = 15 cm, calcule IJ (en cm).', ans: '7.5', unit: 'cm', corr: 'IJ = 15 ÷ 2 = 7,5 cm.' },
          { title: 'Ex. 2 • Parallélisme (3 pts)', pts: 3, kind: 'yn', q: 'Avec I milieu de [AB] et J milieu de [AC], les droites (IJ) et (BC) sont-elles toujours parallèles ?', ans: 'oui', corr: 'Oui, d’après le théorème de la droite des milieux.' },
          { title: 'Ex. 3 • Rayon du cercle circonscrit (3 pts)', pts: 3, kind: 'num', q: 'EFG est rectangle en E avec FG = 13 cm. Quel est le RAYON de son cercle circonscrit (en cm) ?', ans: '6.5', unit: 'cm', corr: 'R = FG ÷ 2 = 13 ÷ 2 = 6,5 cm.' },
          { title: 'Ex. 4 • Médiane issue de l’angle droit (3 pts)', pts: 3, kind: 'num', q: 'MNP est rectangle en M et O est le milieu de [NP]. Si OM = 4,5 cm, combien mesure NP (en cm) ?', ans: '9', unit: 'cm', corr: 'NP = 2 × OM = 9 cm.' },
          { title: 'Ex. 5 • Réciproque cercle → angle droit (4 pts)', pts: 4, kind: 'num', q: 'A appartient au cercle de diamètre [BC]. Quelle est la mesure exacte de l’angle ∠BAC (en °) ?', ans: '90', unit: '°', corr: 'Triangle inscrit dans un cercle de diamètre [BC] → rectangle en A → 90°.' },
          { title: 'Ex. 6 • Cercle + Pythagore (4 pts)', pts: 4, kind: 'num', q: 'A est sur le cercle de diamètre [BC] = 10 cm et AB = 6 cm. Calcule AC (en cm).', ans: '8', unit: 'cm', corr: 'ABC rectangle en A → AC = √(10² − 6²) = √64 = 8 cm.' }
        ],
        defi: { q: 'Dans un triangle ABC de périmètre 26 cm, on joint les milieux I, J et K des 3 côtés. Quel est le périmètre du petit triangle IJK (en cm) ?', ans: '13', unit: 'cm', corr: 'Chaque côté de IJK vaut la moitié du côté opposé de ABC → 26 ÷ 2 = 13 cm.' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Droite des milieux (3 pts)', pts: 3, kind: 'num', q: 'Dans ABC, I milieu de [AB], J milieu de [AC] et IJ = 4,8 cm. Calcule BC (en cm).', ans: '9.6', unit: 'cm', corr: 'BC = 2 × 4,8 = 9,6 cm.' },
          { title: 'Ex. 2 • Centre du cercle circonscrit (3 pts)', pts: 3, kind: 'choice', choices: ['Le milieu de [ST]', 'Le sommet R', 'Le milieu de [RS]'], q: 'RST est rectangle en R. Où se trouve le centre de son cercle circonscrit ?', ans: 'Le milieu de [ST]', corr: 'Milieu de l’hypoténuse [ST].' },
          { title: 'Ex. 3 • Rayon (3 pts)', pts: 3, kind: 'num', q: 'ABC est rectangle en A avec AB = 6 cm et AC = 8 cm. Quel est le RAYON de son cercle circonscrit (en cm) ?', ans: '5', unit: 'cm', corr: 'Pythagore : BC = 10 cm → Rayon = 10 ÷ 2 = 5 cm.' },
          { title: 'Ex. 4 • Médiane (3 pts)', pts: 3, kind: 'num', q: 'ABC est rectangle en A avec BC = 17 cm et O milieu de [BC]. Calcule OA (en cm).', ans: '8.5', unit: 'cm', corr: 'OA = BC ÷ 2 = 8,5 cm.' },
          { title: 'Ex. 5 • Points cocycliques (4 pts)', pts: 4, kind: 'yn', q: 'Deux triangles rectangles ABC (en A) et DBC (en D) partagent la même hypoténuse [BC]. Les 4 points A, B, C et D sont-ils sur un même cercle ?', ans: 'oui', corr: 'Oui : le cercle de diamètre [BC] passe par A, B, C et D.' },
          { title: 'Ex. 6 • Cercle + Pythagore (4 pts)', pts: 4, kind: 'num', q: 'A est sur le cercle de diamètre [BC] = 13 cm et AB = 5 cm. Calcule AC (en cm).', ans: '12', unit: 'cm', corr: 'AC = √(13² − 5²) = √144 = 12 cm.' }
        ],
        defi: { q: 'Dans un triangle ABC, O est le milieu de [BC] et OA = OB = OC = 6 cm. Quelle est la mesure de l’angle ∠BAC (en °) ?', ans: '90', unit: '°', corr: 'OA = OB = OC → A appartient au cercle de diamètre [BC] → ABC rectangle en A (90°).' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 18 : PENSÉE INFORMATIQUE — SCRATCH (4 parties + Cours + SVG + D.S. A & B)
   * ======================================================================== */
  DATA['pensee-informatique-scratch'] = {
    retenir: 'Variable : « mettre x à 5 » remplace l’ancienne valeur ; « ajouter 3 à x » additionne 3 à la valeur actuelle. Polygone régulier à n côtés : « répéter n fois [ avancer de L ; tourner de (360 ÷ n) degrés ] ».',
    piege: '1) Ne JAMAIS confondre « mettre x à 3 » (x devient 3) et « ajouter 3 à x » (x augmente de 3) ! 2) Pour tracer un triangle équilatéral, le lutin tourne de l’ANGLE EXTÉRIEUR 120° (= 360° ÷ 3), et JAMAIS 60° !',
    coursSections: [
      {
        title: '1. Variables : « mettre à » vs « ajouter à »',
        boxTitle: 'Règles d’exécution séquentielle',
        boxHtml: 'Une <strong>variable</strong> est une boîte mémoire qui ne stocke qu’UNE valeur à la fois :<br>• <strong>mettre [x] à 4</strong> : efface l’ancienne valeur et met 4 dans x.<br>• <strong>ajouter 5 à [x]</strong> : prend la valeur actuelle de x et lui ajoute 5 (x ← x + 5).',
        seyesTitle: 'Exemple (Suivi de variable)',
        seyesLines: [
          'mettre x à 2  →  mettre R à (x × 3)  →  ajouter (−5) à R.',
          'x = 2  →  R = 2 × 3 = 6  →  R = 6 + (−5) = 1.'
        ],
        trap: 'Si on fait « mettre x à 4 » puis « mettre x à 7 », x vaut 7 (et PAS 11 !).'
      },
      {
        title: '2. Boucles « répéter n fois » & Conditions « si … sinon … »',
        boxTitle: 'Structures de contrôle',
        boxHtml: '• <strong>répéter n fois [ ajouter k à x ] :</strong> ajoute <em>k</em> exactement <em>n</em> fois de suite, soit <strong>+ (n × k)</strong>.<br>• <strong>si &lt;condition&gt; alors [Bloc 1] sinon [Bloc 2] :</strong> si la condition est VRAIE on exécute uniquement le Bloc 1, sinon uniquement le Bloc 2.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'mettre S à 10 ; répéter 4 fois [ ajouter 3 à S ] → S = 10 + 4 × 3 = 22.'
        ],
        trap: 'Regarde bien si une instruction est À L’INTÉRIEUR ou EN DEHORS du bloc « répéter » !'
      },
      {
        title: '3. Géométrie Tortue / Lutin (Polygones réguliers)',
        boxTitle: 'Formule de l’angle extérieur',
        boxHtml: `Pour tracer un <strong>polygone régulier fermé à n côtés</strong>, le lutin fait un tour complet (360°). À chaque sommet, il tourne donc de :<br><strong style="font-size:1.05em;">Angle de rotation = ${fr('360°', 'n')}</strong>`,
        tableHtml: `<table><tr><th>Polygone</th><th>Triangle équil. (3)</th><th>Carré (4)</th><th>Pentagone (5)</th><th>Hexagone (6)</th><th>Octogone (8)</th></tr><tr><td><strong>Tourner de</strong></td><td><strong>120°</strong></td><td><strong>90°</strong></td><td><strong>72°</strong></td><td><strong>60°</strong></td><td><strong>45°</strong></td></tr></table>`,
        seyesTitle: 'Exemple',
        seyesLines: [
          'Répéter 3 fois [ avancer de 80 ; tourner de 120° ] → Triangle équilatéral de périmètre 3 × 80 = 240 pas.'
        ],
        trap: 'Pour un triangle équilatéral (angles intérieurs 60°), le lutin tourne de 180° − 60° = 120° (= 360° ÷ 3) !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Suivre une variable (Script)',
        desc: 'Exécuter un programme de calcul en blocs Scratch.',
        retenir: 'Suivre les blocs ligne par ligne en notant la valeur de la variable après chaque bloc.',
        gen: () => {
          const x = pick([2, 3, 4, 5, 6]), mul = pick([2, 3, 4, 5]), add = pick([-7, -5, -4, 3, 6, 8]);
          const s1 = x * mul, ans = s1 + add;
          return {
            enonce: `On exécute ce script Scratch en saisissant <strong>${x}</strong> comme réponse. Quelle valeur finale contient <strong>Résultat</strong> ?`,
            svg: svgScratchBlocks([
              { c: 'ev', txt: 'quand ⚑ est cliqué' },
              { c: 'var', txt: `mettre [x] à ${x}` },
              { c: 'var', txt: `mettre [Résultat] à (x × ${mul})` },
              { c: 'var', txt: `ajouter (${fmtS(add)}) à [Résultat]` }
            ]),
            steps: [
              { q: `Après le bloc « mettre [Résultat] à (x × ${mul}) », que vaut <strong>Résultat</strong> ?`, aide: `Calcule ${x} × ${mul}.`, kind: 'num', ans: String(s1), exp: `Résultat = ${x} × ${mul} = <strong>${s1}</strong>.` },
              { q: `Après « ajouter (${fmtS(add)}) à [Résultat] », quelle est la valeur finale ?`, aide: `Calcule ${s1} + (${fmtS(add)}).`, kind: 'num', ans: String(ans), exp: `${s1} + (${fmtS(add)}) = <strong>${ans}</strong>.` }
            ],
            finalQ: 'Valeur finale de Résultat :',
            finalKind: 'num', finalAns: String(ans),
            finalExp: `${x} × ${mul} = ${s1}, puis ${s1} + (${fmtS(add)}) = <strong>${ans}</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Boucle « répéter n fois »',
        desc: 'Prévoir la valeur d’une variable après une boucle répéter.',
        retenir: 'Départ + (nombre de répétitions × ajout par tour).',
        gen: () => {
          const start = pick([2, 4, 5, 10, 12]), rep = pick([3, 4, 5, 6]), step = pick([3, 4, 5, -2]);
          const delta = rep * step, ans = start + delta;
          return {
            enonce: `Quelle valeur contient la variable <strong>Score</strong> à la fin de ce script ?`,
            svg: svgScratchBlocks([
              { c: 'ev', txt: 'quand ⚑ est cliqué' },
              { c: 'var', txt: `mettre [Score] à ${start}` },
              { c: 'rep', txt: `répéter (${rep}) fois` },
              { c: 'var', txt: `ajouter (${fmtS(step)}) à [Score]`, indent: true }
            ]),
            steps: [
              { q: `De combien augmente (ou diminue) Score au total pendant les ${rep} tours (<strong>${rep} × ${fmtS(step)}</strong>) ?`, aide: `Multiplie le nombre de répétitions (${rep}) par ${fmtS(step)}.`, kind: 'num', ans: String(delta), exp: `Variation totale = <strong>${fmtS(delta)}</strong>.` },
              { q: `Ajoute à la valeur de départ (${start}) : <strong>${start} + (${fmtS(delta)})</strong> :`, aide: `Calcule ${start} + (${fmtS(delta)}).`, kind: 'num', ans: String(ans), exp: `Score final = <strong>${ans}</strong>.` }
            ],
            finalQ: 'Valeur finale de Score :',
            finalKind: 'num', finalAns: String(ans),
            finalTraps: [{ match: String(start + step), msg: `⚠️ Tu n’as exécuté la boucle qu’UNE seule fois au lieu de ${rep} fois !` }],
            finalExp: `${start} + ${rep} × (${fmtS(step)}) = <strong>${ans}</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 2, title: '3. Tortue : Polygones (360° ÷ n)',
        desc: 'Calculer l’angle de rotation extérieur et le périmètre d’une figure Scratch.',
        retenir: 'Angle extérieur = 360° ÷ n (ex : triangle équilatéral = 120° !).',
        gen: () => {
          const sc = pick([
            { name: 'triangle équilatéral (3 côtés)', n: 3, ang: 120, trap: '60', l: 80 },
            { name: 'carré (4 côtés)', n: 4, ang: 90, trap: '45', l: 60 },
            { name: 'pentagone régulier (5 côtés)', n: 5, ang: 72, trap: '108', l: 50 },
            { name: 'hexagone régulier (6 côtés)', n: 6, ang: 60, trap: '120', l: 40 },
            { name: 'octogone régulier (8 côtés)', n: 8, ang: 45, trap: '135', l: 30 }
          ]);
          return {
            enonce: `On veut que le lutin trace un <strong>${sc.name}</strong> de côté <strong>${sc.l} pas</strong>.`,
            svg: svgScratchBlocks([
              { c: 'rep', txt: `répéter (${sc.n}) fois` },
              { c: 'mot', txt: `avancer de (${sc.l}) pas`, indent: true },
              { c: 'mot', txt: `tourner ↻ de ( ? ) degrés`, indent: true }
            ]),
            steps: [
              { q: `De quel <strong>angle extérieur</strong> (360° ÷ ${sc.n}, en °) le lutin doit-il tourner ?`, aide: `Divise un tour complet (360°) par ${sc.n}.`, kind: 'num', ans: String(sc.ang), unit: '°', exp: `360° ÷ ${sc.n} = <strong>${sc.ang}°</strong>.` },
              { q: `Quel est le <strong>périmètre</strong> total tracé (${sc.n} × ${sc.l}, en pas) ?`, aide: `Multiplie ${sc.n} par ${sc.l}.`, kind: 'num', ans: String(sc.n * sc.l), unit: 'pas', exp: `Périmètre = <strong>${sc.n * sc.l} pas</strong>.` }
            ],
            finalQ: 'Angle de rotation manquant (en °) :',
            finalKind: 'num', finalAns: String(sc.ang), finalUnit: '°',
            finalTraps: [{ match: sc.trap, msg: `⚠️ ${sc.trap}° est l’angle INTÉRIEUR ! Le lutin tourne toujours de l’angle EXTÉRIEUR : 360° ÷ ${sc.n} = ${sc.ang}° !` }],
            finalExp: `360° ÷ ${sc.n} = <strong>${sc.ang}°</strong> (périmètre ${sc.n * sc.l} pas).`
          };
        }
      },
      {
        id: 'p4', courseIdx: 1, title: '4. Condition « si … alors … sinon … »',
        desc: 'Suivre un branchement conditionnel selon la valeur d’entrée.',
        retenir: 'Tester d’abord si la condition est VRAIE (branche alors) ou FAUSSE (branche sinon).',
        gen: () => {
          const x = pick([4, 7, 10, 12, 15]);
          const condOk = x >= 10;
          const ans = condOk ? (x - 3) : (x * 2);
          return {
            enonce: `On exécute ce bloc conditionnel avec <strong>x = ${x}</strong>. Quelle valeur finale obtient-on ?`,
            svg: svgScratchBlocks([
              { c: 'cond', txt: 'si (x ≥ 10) alors' },
              { c: 'var', txt: 'mettre [R] à (x − 3)', indent: true },
              { c: 'cond', txt: 'sinon' },
              { c: 'var', txt: 'mettre [R] à (x × 2)', indent: true }
            ]),
            steps: [
              { q: `Pour x = ${x}, la condition <strong>« ${x} ≥ 10 »</strong> est-elle VRAIE ou FAUSSE ?`, aide: `Compare ${x} et 10.`, kind: 'choice', choices: ['VRAIE (branche « alors »)', 'FAUSSE (branche « sinon »)'], ans: condOk ? 'VRAIE (branche « alors »)' : 'FAUSSE (branche « sinon »)', exp: condOk ? `${x} ≥ 10 est VRAIE → on calcule x − 3.` : `${x} ≥ 10 est FAUSSE → on calcule x × 2.` },
              { q: `Calcule la valeur finale de <strong>R</strong> :`, aide: condOk ? `Calcule ${x} − 3.` : `Calcule ${x} × 2.`, kind: 'num', ans: String(ans), exp: `R = <strong>${ans}</strong>.` }
            ],
            finalQ: 'Valeur finale de R :',
            finalKind: 'num', finalAns: String(ans),
            finalExp: condOk ? `${x} ≥ 10 → ${x} − 3 = <strong>${ans}</strong>.` : `${x} < 10 → ${x} × 2 = <strong>${ans}</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • « mettre » vs « ajouter » (3 pts)', pts: 3, kind: 'num', q: 'mettre A à 5 ; ajouter 4 à A ; mettre A à 12 ; ajouter 3 à A. Quelle est la valeur finale de A ?', ans: '15', unit: '', corr: '« mettre A à 12 » écrase le 9 précédent → 12 + 3 = 15.' },
          { title: 'Ex. 2 • Script programme de calcul (3 pts)', pts: 3, kind: 'num', q: 'mettre x à 4 ; mettre R à (x × 3) ; ajouter (−5) à R. Quelle est la valeur finale de R ?', ans: '7', unit: '', corr: '4 × 3 − 5 = 7.' },
          { title: 'Ex. 3 • Retrouver l’entrée (4 pts)', pts: 4, kind: 'num', q: 'Avec le même script (R = 3x − 5), quel nombre x choisir au départ pour obtenir R = 10 ?', ans: '5', unit: '', corr: '3x − 5 = 10 → 3x = 15 → x = 5.' },
          { title: 'Ex. 4 • Boucle répéter (3 pts)', pts: 3, kind: 'num', q: 'mettre S à 6 ; répéter 5 fois [ ajouter 4 à S ]. Valeur finale de S ?', ans: '26', unit: '', corr: '6 + 5 × 4 = 26.' },
          { title: 'Ex. 5 • Piège triangle équilatéral (4 pts)', pts: 4, kind: 'num', q: 'Pour tracer un triangle équilatéral avec « répéter 3 fois [ avancer de 80 ; tourner de ?° ] », quel angle (en °) saisir ?', ans: '120', unit: '°', corr: 'Angle extérieur = 360° ÷ 3 = 120° (et non 60° !).' },
          { title: 'Ex. 6 • Condition si/sinon (3 pts)', pts: 3, kind: 'num', q: 'si (x > 8) alors [ R = x + 10 ] sinon [ R = x × 3 ]. Que vaut R si x = 6 ?', ans: '18', unit: '', corr: '6 > 8 est faux → branche sinon : 6 × 3 = 18.' }
        ],
        defi: { q: 'Un script fait : « mettre L à 20 ; répéter 4 fois [ avancer de L ; tourner de 90° ; ajouter 10 à L ] ». Quelle est la LONGUEUR TOTALE (en pas) tracée par cette spirale ?', ans: '140', unit: 'pas', corr: '20 + 30 + 40 + 50 = 140 pas.' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Suivi de variable (3 pts)', pts: 3, kind: 'num', q: 'mettre B à 10 ; ajouter (−3) à B ; ajouter (−3) à B. Valeur finale de B ?', ans: '4', unit: '', corr: '10 − 3 − 3 = 4.' },
          { title: 'Ex. 2 • Script programme de calcul (3 pts)', pts: 3, kind: 'num', q: 'mettre x à 3 ; mettre R à (x × 4) ; ajouter (−7) à R. Valeur finale de R ?', ans: '5', unit: '', corr: '3 × 4 − 7 = 5.' },
          { title: 'Ex. 3 • Retrouver l’entrée (4 pts)', pts: 4, kind: 'num', q: 'Avec R = 4x − 7, quel nombre x choisir pour obtenir R = 21 ?', ans: '7', unit: '', corr: '4x − 7 = 21 → 4x = 28 → x = 7.' },
          { title: 'Ex. 4 • Boucle répéter (3 pts)', pts: 3, kind: 'num', q: 'mettre C à 2 ; répéter 4 fois [ mettre C à (C × 2) ]. Valeur finale de C ?', ans: '32', unit: '', corr: '2 → 4 → 8 → 16 → 32.' },
          { title: 'Ex. 5 • Pentagone régulier (4 pts)', pts: 4, kind: 'num', q: 'Pour tracer un pentagone régulier (5 côtés), de quel angle extérieur (en °) le lutin tourne-t-il ?', ans: '72', unit: '°', corr: '360° ÷ 5 = 72°.' },
          { title: 'Ex. 6 • Condition si/sinon (3 pts)', pts: 3, kind: 'num', q: 'si (x ≥ 10) alors [ R = x − 4 ] sinon [ R = x × 2 ]. Que vaut R si x = 15 ?', ans: '11', unit: '', corr: '15 ≥ 10 est vrai → 15 − 4 = 11.' }
        ],
        defi: { q: 'Combien de degrés au total le lutin a-t-il tourné après « répéter 6 fois [ avancer de 50 ; tourner de 60° ] » ?', ans: '360', unit: '°', corr: '6 × 60° = 360° (un tour complet qui referme l’hexagone).' }
      }
    }
  };

  /* ========================================================================
   * CHAPITRE 19 : MODÈLES EN BARRES (4 parties + Cours Seyès + SVG + D.S. A & B)
   * ======================================================================== */
  DATA['modeles-en-barres'] = {
    retenir: 'Le modèle en barres (méthode de Singapour) rend visible la structure d’un problème : 1) On retire l’écart/excédent au total pour obtenir des parts ÉGALES ; 2) On divise par le nombre total de parts ; 3) On retrouve la grandeur demandée.',
    piege: 'Dans « A a 3 fois plus que B et ensemble ils ont 48 € », il y a 3 + 1 = 4 parts égales (et JAMAIS 3 parts !). Pense toujours à compter la part de B !',
    coursSections: [
      {
        title: '1. Modèle Comparaison (« de plus / de moins »)',
        boxTitle: 'Méthode en 2 étapes',
        boxHtml: 'Deux grandeurs ont un total T et un écart E :<br>1) On <strong>retire l’écart E au total</strong> : T − E correspond à <strong>2 parts égales</strong>.<br>2) On divise par 2 pour trouver la <strong>petite part</strong>, puis on ajoute E pour la grande.',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Léo et Maya ont 50 € ensemble. Maya a 8 € de plus que Léo.',
          '2 parts égales = 50 − 8 = 42 € → Léo (1 part) = 42 ÷ 2 = 21 € → Maya = 21 + 8 = 29 € (vérif. 21 + 29 = 50 ✓).'
        ],
        trap: 'Ne pas faire 50 ÷ 2 = 25 puis 25 + 8 = 33 (la somme ferait 58 ≠ 50 !).'
      },
      {
        title: '2. Modèle Multiplicatif (« k fois plus »)',
        boxTitle: 'Compter TOUTES les parts égales',
        boxHtml: 'Si A possède <strong>k fois plus</strong> que B :<br>• B représente <strong>1 part</strong> et A représente <strong>k parts</strong>.<br>• Ensemble, ils représentent <strong>k + 1 parts égales</strong> → 1 part = Total ÷ (k + 1).',
        seyesTitle: 'Exemple',
        seyesLines: [
          'Un pull coûte 3 fois plus cher qu’un tee-shirt. Ensemble : 64 €.',
          'Total des parts = 3 + 1 = 4 parts → Tee-shirt (1 part) = 64 ÷ 4 = 16 € → Pull = 3 × 16 = 48 €.'
        ],
        trap: 'Diviser par 3 au lieu de 4 est l’erreur n° 1 : n’oublie jamais la part du plus petit !'
      },
      {
        title: '3. Modèle Multi-étapes (Pont direct vers les équations)',
        boxTitle: 'De la barre à l’équation',
        boxHtml: 'Exemple : « 3 stylos identiques + 1 cahier à 4 € coûtent 19 € » :<br>• <strong>En barres :</strong> on enlève 4 € → 3 parts = 19 − 4 = 15 € → 1 stylo = 15 ÷ 3 = 5 €.<br>• <strong>En équation :</strong> <strong>3x + 4 = 19</strong> → 3x = 15 → x = 5 € (exactement les mêmes calculs !).',
        seyesTitle: 'Vérification finale',
        seyesLines: [
          '3 × 5 + 4 = 15 + 4 = 19 € ✓.'
        ],
        trap: 'Vérifie toujours ton résultat en recomptant le total de l’énoncé !'
      }
    ],
    parts: [
      {
        id: 'p1', courseIdx: 0, title: '1. Comparaison (« de plus »)',
        desc: 'Retirer l’écart au total puis diviser par 2.',
        retenir: '2 parts égales = Total − Écart → Petite part = (Total − Écart) ÷ 2.',
        gen: () => {
          const small = pick([14, 18, 21, 25, 32]), diff = pick([6, 8, 10, 12, 14]);
          const big = small + diff, tot = small + big;
          return {
            enonce: `Léo et Maya ont ensemble <strong>${tot} €</strong>. Maya a <strong>${diff} € de plus</strong> que Léo. Combien a <strong>Léo</strong> ?`,
            svg: svgBarModel([
              { label: 'Léo', segs: [{ w: 120, fill: '#dbeafe', txt: '1 part (?)' }] },
              { label: 'Maya', segs: [{ w: 120, fill: '#dbeafe', txt: '1 part' }, { w: 62, fill: '#fef3c7', txt: `+ ${diff} €` }] }
            ], `Total = ${tot} €`),
            steps: [
              { q: `Retire l’écart (${diff} €) au total : combien valent les <strong>2 parts égales</strong> (${tot} − ${diff}) ?`, aide: `En retirant le bloc jaune (+${diff} €), il reste deux barres bleues identiques.`, kind: 'num', ans: String(tot - diff), unit: '€', exp: `2 parts = ${tot} − ${diff} = <strong>${tot - diff} €</strong>.` },
              { q: `Divise par 2 pour trouver la part de <strong>Léo</strong> (en €) :`, aide: `${tot - diff} ÷ 2.`, kind: 'num', ans: String(small), unit: '€', exp: `Léo a <strong>${small} €</strong> (et Maya a ${small} + ${diff} = ${big} €).` }
            ],
            finalQ: 'Somme de Léo (en €) :',
            finalKind: 'num', finalAns: String(small), finalUnit: '€',
            finalExp: `(${tot} − ${diff}) ÷ 2 = <strong>${small} €</strong>.`
          };
        }
      },
      {
        id: 'p2', courseIdx: 1, title: '2. Multiplicatif (« k fois plus »)',
        desc: 'Compter les k + 1 parts égales pour éviter le piège ÷ k.',
        retenir: '« k fois plus » → k + 1 parts égales au total !',
        gen: () => {
          const k = pick([2, 3, 4]), one = pick([8, 12, 15, 16, 20]);
          const parts = k + 1, tot = one * parts;
          return {
            enonce: `Un casque coûte <strong>${k} fois plus cher</strong> qu’une souris. Ensemble, ils coûtent <strong>${tot} €</strong>. Quel est le prix de la <strong>souris</strong> ?`,
            svg: svgBarModel([
              { label: 'Souris', segs: [{ w: 50, fill: '#dcfce7', txt: '1 part' }] },
              { label: 'Casque', segs: Array.from({ length: k }, () => ({ w: 50, fill: '#dbeafe', txt: '1 part' })) }
            ], `Total = ${tot} € (${parts} parts égales)`),
            steps: [
              { q: `Combien y a-t-il de <strong>parts égales au total</strong> (1 + ${k}) ?`, aide: 'N’oublie pas la part de la souris !', kind: 'num', ans: String(parts), unit: 'parts', exp: `1 + ${k} = <strong>${parts} parts égales</strong>.` },
              { q: `Calcule le prix de la souris : <strong>${tot} ÷ ${parts}</strong> (en €) :`, aide: `Divise le total (${tot} €) par ${parts}.`, kind: 'num', ans: String(one), unit: '€', exp: `Souris = ${tot} ÷ ${parts} = <strong>${one} €</strong> (Casque = ${k * one} €).` }
            ],
            finalQ: 'Prix de la souris (en €) :',
            finalKind: 'num', finalAns: String(one), finalUnit: '€',
            finalTraps: [{ match: String(Math.round((tot / k) * 10) / 10), msg: `⚠️ Piège ! Il y a ${k} + 1 = ${parts} parts égales au total (et pas ${k}) !` }],
            finalExp: `${parts} parts = ${tot} € → 1 part (souris) = ${tot} ÷ ${parts} = <strong>${one} €</strong>.`
          };
        }
      },
      {
        id: 'p3', courseIdx: 1, title: '3. Fractions & Parts égales',
        desc: 'Retrouver une quantité entière à partir d’une fraction de barre.',
        retenir: 'Diviser la valeur connue par le nombre de parts qu’elle représente, puis multiplier.',
        gen: () => {
          const den = pick([4, 5, 6]), num = pick([2, 3].filter(x => x < den));
          const one = pick([7, 9, 12, 15, 20]);
          const known = num * one, tot = den * one;
          return {
            enonce: `Les <strong>${fr(num, den)}</strong> d’une réserve d’eau représentent <strong>${known} litres</strong>. Quelle est la capacité <strong>TOTALE</strong> de la réserve (en L) ?`,
            svg: svgBarModel([
              { label: 'Réserve', segs: Array.from({ length: den }, (_, i) => ({ w: Math.floor(210 / den), fill: i < num ? '#3b82f6' : '#e2e8f0', txt: '1/' + den, txtCol: i < num ? '#fff' : '#334155' })) }
            ], `${num} parts bleues = ${known} L → Total (${den} parts) = ? L`),
            steps: [
              { q: `Combien vaut <strong>1 seule part</strong> (${known} ÷ ${num}, en L) ?`, aide: `Les ${num} parts bleues valent ${known} L.`, kind: 'num', ans: String(one), unit: 'L', exp: `1 part = ${known} ÷ ${num} = <strong>${one} L</strong>.` },
              { q: `Calcule la capacité totale (<strong>${den} parts</strong> : ${den} × ${one}, en L) :`, aide: `Multiplie ${one} L par ${den}.`, kind: 'num', ans: String(tot), unit: 'L', exp: `Total = ${den} × ${one} = <strong>${tot} L</strong>.` }
            ],
            finalQ: 'Capacité totale (en L) :',
            finalKind: 'num', finalAns: String(tot), finalUnit: 'L',
            finalExp: `1 part = ${known} ÷ ${num} = ${one} L → Total = ${den} × ${one} = <strong>${tot} L</strong>.`
          };
        }
      },
      {
        id: 'p4', courseIdx: 2, title: '4. Modèle Multi-étapes ↔ Équation',
        desc: 'Retirer la constante puis diviser (pont direct vers ax + b = c).',
        retenir: 'En barres comme en équation (ax + b = c) : on enlève b puis on divise par a.',
        gen: () => {
          const n = pick([3, 4, 5]), unit = pick([4, 5, 6, 7, 8]), extra = pick([5, 6, 8, 9, 12]);
          const tot = n * unit + extra;
          return {
            enonce: `On achète <strong>${n} BD identiques</strong> et <strong>1 livre à ${extra} €</strong> pour un total de <strong>${tot} €</strong>. Quel est le prix d’<strong>une BD</strong> ?`,
            svg: svgBarModel([
              { label: 'Achat', segs: [...Array.from({ length: n }, () => ({ w: 34, fill: '#dbeafe', txt: 'x' })), { w: 54, fill: '#fef3c7', txt: `+${extra}€` }] }
            ], `Équation : ${n}x + ${extra} = ${tot}`),
            steps: [
              { q: `Enlève le livre (${extra} €) du total : combien coûtent les <strong>${n} BD</strong> (${tot} − ${extra}) ?`, aide: `Calcule ${tot} − ${extra}.`, kind: 'num', ans: String(tot - extra), unit: '€', exp: `${n}x = ${tot} − ${extra} = <strong>${tot - extra} €</strong>.` },
              { q: `Divise par ${n} pour trouver le prix d’<strong>une BD</strong> (en €) :`, aide: `${tot - extra} ÷ ${n}.`, kind: 'num', ans: String(unit), unit: '€', exp: `1 BD = ${tot - extra} ÷ ${n} = <strong>${unit} €</strong>.` }
            ],
            finalQ: 'Prix d’une BD (en €) :',
            finalKind: 'num', finalAns: String(unit), finalUnit: '€',
            finalExp: `${n}x + ${extra} = ${tot} → ${n}x = ${tot - extra} → <strong>x = ${unit} €</strong>.`
          };
        }
      }
    ],
    ds: {
      A: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Comparaison (3 pts)', pts: 3, kind: 'num', q: 'Deux frères ont 46 € ensemble. L’aîné a 8 € de plus que le cadet. Combien a le CADET (en €) ?', ans: '19', unit: '€', corr: '(46 − 8) ÷ 2 = 38 ÷ 2 = 19 € (et l’aîné a 27 €).' },
          { title: 'Ex. 2 • Multiplicatif « 3 fois plus » (3 pts)', pts: 3, kind: 'num', q: 'Un pull coûte 3 fois plus cher qu’un tee-shirt. Ensemble : 64 €. Quel est le prix du TEE-SHIRT (en €) ?', ans: '16', unit: '€', corr: '3 + 1 = 4 parts → 64 ÷ 4 = 16 €.' },
          { title: 'Ex. 3 • Grande part (3 pts)', pts: 3, kind: 'num', q: 'Dans l’Ex. 2, quel est le prix du PULL (en €) ?', ans: '48', unit: '€', corr: '3 × 16 = 48 € (vérif. 16 + 48 = 64 €).' },
          { title: 'Ex. 4 • Fraction de barre (4 pts)', pts: 4, kind: 'num', q: `Les ${fr(3, 5)} d’un réservoir représentent 45 L. Quelle est sa capacité TOTALE (en L) ?`, ans: '75', unit: 'L', corr: '1/5 = 45 ÷ 3 = 15 L → Total = 5 × 15 = 75 L.' },
          { title: 'Ex. 5 • Multi-étapes ↔ Équation (4 pts)', pts: 4, kind: 'num', q: '4 cahiers identiques et une trousse à 7 € coûtent 23 €. Quel est le prix d’un cahier (en €) ?', ans: '4', unit: '€', corr: '4x + 7 = 23 → 4x = 16 → x = 4 €.' },
          { title: 'Ex. 6 • Écart multiplicatif (3 pts)', pts: 3, kind: 'num', q: 'Maya a 4 fois plus de billes que Léo. Elle a 27 billes DE PLUS que Léo. Combien Léo a-t-il de billes ?', ans: '9', unit: 'billes', corr: 'Écart = 4 − 1 = 3 parts = 27 billes → 1 part (Léo) = 27 ÷ 3 = 9 billes.' }
        ],
        defi: { q: 'Dans un collège, il y a 3 fois plus de 4e que de 3e, et 20 élèves de 5e de plus que de 3e. En tout, ils sont 270. Combien y a-t-il d’élèves de 3e ?', ans: '50', unit: 'élèves', corr: '3e = 1 part, 4e = 3 parts, 5e = 1 part + 20 → 5 parts + 20 = 270 → 5 parts = 250 → 50 élèves.' }
      },
      B: {
        dur: '45 min', calc: 'Calculatrice autorisée',
        exos: [
          { title: 'Ex. 1 • Comparaison (3 pts)', pts: 3, kind: 'num', q: 'Une raquette et une balle coûtent 54 €. La raquette coûte 40 € de plus que la balle. Prix de la BALLE (en €) ?', ans: '7', unit: '€', corr: '(54 − 40) ÷ 2 = 14 ÷ 2 = 7 € (raquette = 47 €).' },
          { title: 'Ex. 2 • Multiplicatif « 4 fois plus » (3 pts)', pts: 3, kind: 'num', q: 'Un père est 4 fois plus âgé que son fils. La somme de leurs âges est 55 ans. Quel âge a le FILS ?', ans: '11', unit: 'ans', corr: '4 + 1 = 5 parts → 55 ÷ 5 = 11 ans.' },
          { title: 'Ex. 3 • Âge du père (3 pts)', pts: 3, kind: 'num', q: 'Dans l’Ex. 2, quel âge a le PÈRE (en ans) ?', ans: '44', unit: 'ans', corr: '4 × 11 = 44 ans (11 + 44 = 55).' },
          { title: 'Ex. 4 • Fraction de barre (4 pts)', pts: 4, kind: 'num', q: `Les ${fr(2, 5)} d’un parcours mesurent 14 km. Quelle est la longueur TOTALE du parcours (en km) ?`, ans: '35', unit: 'km', corr: '1/5 = 7 km → Total = 5 × 7 = 35 km.' },
          { title: 'Ex. 5 • Multi-étapes ↔ Équation (4 pts)', pts: 4, kind: 'num', q: '3 places de cinéma et un pop-corn à 6 € coûtent 33 €. Prix d’une place (en €) ?', ans: '9', unit: '€', corr: '3x + 6 = 33 → 3x = 27 → x = 9 €.' },
          { title: 'Ex. 6 • Écart multiplicatif (3 pts)', pts: 3, kind: 'num', q: 'Un vélo coûte 5 fois plus cher qu’un casque et 160 € DE PLUS que le casque. Prix du CASQUE (en €) ?', ans: '40', unit: '€', corr: '5 − 1 = 4 parts = 160 € → 1 part (casque) = 160 ÷ 4 = 40 €.' }
        ],
        defi: { q: 'Léo dépense 1/3 de son argent de poche puis encore 8 € : il lui reste 12 €. Combien avait-il AU DÉPART (en €) ?', ans: '30', unit: '€', corr: 'Les 2/3 restants valent 12 + 8 = 20 € → 1/3 = 10 € → Départ = 30 €.' }
      }
    }
  };
})();
