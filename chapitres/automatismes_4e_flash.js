/* ==========================================================================
 * BANQUE DES 39 AUTOMATISMES 4e (ALIGNÉE SUR LE FICHIER DE SUIVI & BO 2026)
 * Progression répartie sur les 5 périodes de l'Académie de La Réunion (Août → Juillet)
 * S'enregistre via window.registerAutomatismesBank()
 * ========================================================================== */
(function () {
  const { frac, sqrt, xVar, fmtFr, fmtSp, randInt, pick } = window.MathTools;

  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const simpFrac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? String(n / g) : frac(String(n / g), String(d / g)); };

  // Mini SVG droite graduée pour item #20
  function svgNumberLine(val) {
    // Graduation de -5 à +5
    const W = 320, H = 58, ox = 160, step = 26;
    let ticks = '';
    for (let i = -5; i <= 5; i++) {
      const x = ox + i * step;
      ticks += `<line x1="${x}" y1="22" x2="${x}" y2="34" stroke="#1e293b" stroke-width="${i === 0 ? 2.4 : 1.5}"/>`;
      if (i === 0 || i === 1 || i === -1) {
        ticks += `<text x="${x}" y="49" text-anchor="middle" font-size="11" font-weight="800" fill="#475569">${i}</text>`;
      }
    }
    const px = ox + val * step;
    return `<svg viewBox="0 0 ${W} ${H}" width="320" height="58" style="background:#fff;border:1.5px solid #cbd5e1;border-radius:10px;padding:4px;" xmlns="http://www.w3.org/2000/svg">
      <line x1="16" y1="28" x2="304" y2="28" stroke="#1e293b" stroke-width="2"/>
      <polyline points="298,23 305,28 298,33" fill="none" stroke="#1e293b" stroke-width="2"/>
      ${ticks}
      <circle cx="${px}" cy="28" r="5" fill="#dc2626"/>
      <text x="${px}" y="15" text-anchor="middle" font-size="13" font-weight="900" fill="#dc2626">M</text>
    </svg>`;
  }

  // Mini SVG repère orthogonal pour item #21
  function svgGridPoint(px, py) {
    const W = 210, H = 210, ox = 105, oy = 105, step = 22;
    let grid = '';
    for (let i = -4; i <= 4; i++) {
      const gx = ox + i * step, gy = oy - i * step;
      grid += `<line x1="${gx}" y1="15" x2="${gx}" y2="195" stroke="#e2e8f0" stroke-width="1"/>`;
      grid += `<line x1="15" y1="${gy}" x2="195" y2="${gy}" stroke="#e2e8f0" stroke-width="1"/>`;
    }
    const cx = ox + px * step, cy = oy - py * step;
    return `<svg viewBox="0 0 ${W} ${H}" width="196" height="196" style="background:#fff;border:1.5px solid #cbd5e1;border-radius:10px;" xmlns="http://www.w3.org/2000/svg">
      ${grid}
      <line x1="12" y1="${oy}" x2="198" y2="${oy}" stroke="#1e293b" stroke-width="2"/>
      <line x1="${ox}" y1="198" x2="${ox}" y2="12" stroke="#1e293b" stroke-width="2"/>
      <text x="${ox + step}" y="${oy + 13}" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">1</text>
      <text x="${ox - 10}" y="${oy - step + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">1</text>
      <text x="${ox - 9}" y="${oy + 13}" text-anchor="middle" font-size="10" font-weight="800" fill="#475569">0</text>
      <circle cx="${cx}" cy="${cy}" r="5" fill="#dc2626"/>
      <text x="${cx + 10}" y="${cy - 6}" font-size="13" font-weight="900" fill="#dc2626">A</text>
    </svg>`;
  }

  const AUTOMATISMES_4E = [
    /* ===================== ITEM 1 (P4) ===================== */
    {
      n: 1, period: 4, domain: 'Algorithmique et programmation',
      title: 'Interpréter une suite d’instructions en langage Scratch',
      link: 'S13 / S40 (Scratch)',
      gen() {
        const a = randInt(3, 9), b = randInt(2, 6), m = pick([2, 3]);
        const res = (a + b) * m;
        return {
          question: `<div>Quel nombre affiche le lutin à la fin ?</div>
            <div style="display:inline-flex;flex-direction:column;align-items:flex-start;gap:4px;font-size:0.64em;background:#f8fafc;border:1.5px solid #cbd5e1;padding:10px 14px;border-radius:10px;">
              <span style="background:#ea580c;color:#fff;padding:4px 10px;border-radius:6px;">mettre <strong>x</strong> à <strong>${a}</strong></span>
              <span style="background:#ea580c;color:#fff;padding:4px 10px;border-radius:6px;">ajouter <strong>${b}</strong> à <strong>x</strong></span>
              <span style="background:#ea580c;color:#fff;padding:4px 10px;border-radius:6px;">mettre <strong>x</strong> à <strong>x × ${m}</strong></span>
              <span style="background:#9333ea;color:#fff;padding:4px 10px;border-radius:6px;">dire <strong>x</strong></span>
            </div>`,
          answer: String(res),
          detail: `${a} + ${b} = ${a + b}, puis ${a + b} × ${m} = ${res}.`
        };
      }
    },

    /* ===================== ITEM 2 (P1) ===================== */
    {
      n: 2, period: 1, domain: 'Nombres et calculs',
      title: 'Tables de multiplication',
      link: 'S5 / S9 (Fil rouge)',
      gen() {
        const a = pick([4, 6, 7, 8, 9, 12]), b = pick([3, 4, 6, 7, 8, 9]);
        return {
          question: `Calcule mentalement : <strong>${a} × ${b}</strong>`,
          answer: String(a * b),
          detail: `${a} × ${b} = ${a * b}`
        };
      }
    },

    /* ===================== ITEM 3 (P1) ===================== */
    {
      n: 3, period: 1, domain: 'Nombres et calculs',
      title: 'Additionner et soustraire des nombres relatifs',
      link: 'S1 (Relatifs 1)',
      gen() {
        const a = pick([-12, -9, -8, -7, -5, -4, 3, 5, 6]);
        const b = pick([-11, -8, -6, -4, 4, 7, 9]);
        const isSub = Math.random() < 0.5;
        const res = isSub ? a - b : a + b;
        const fR = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
        const bTxt = b < 0 ? `(−${Math.abs(b)})` : String(b);
        const op = isSub ? '−' : '+';
        return {
          question: `Calcule : <strong>${fR(a)} ${op} ${bTxt}</strong>`,
          answer: fR(res),
          detail: `${fR(a)} ${op} ${bTxt} = ${fR(res)}`
        };
      }
    },

    /* ===================== ITEM 4 (P2) ===================== */
    {
      n: 4, period: 2, domain: 'Nombres et calculs',
      title: 'Comparer des fractions',
      link: 'S12 / S20 (Fractions)',
      gen() {
        const cases = [
          { n1: 3, d1: 4, n2: 5, d2: 8, sign: '>', det: `${frac(3, 4)} = ${frac(6, 8)} &gt; ${frac(5, 8)}` },
          { n1: 2, d1: 3, n2: 7, d2: 9, sign: '<', det: `${frac(2, 3)} = ${frac(6, 9)} &lt; ${frac(7, 9)}` },
          { n1: 5, d1: 6, n2: 7, d2: 12, sign: '>', det: `${frac(5, 6)} = ${frac(10, 12)} &gt; ${frac(7, 12)}` },
          { n1: 7, d1: 5, n2: 4, d2: 5, sign: '>', det: 'Même dénominateur : 7 &gt; 4' },
          { n1: 4, d1: 7, n2: 4, d2: 9, sign: '>', det: `Même numérateur : 7 &lt; 9 donc ${frac(4, 7)} &gt; ${frac(4, 9)}` },
          { n1: 5, d1: 6, n2: 7, d2: 5, sign: '<', det: `${frac(5, 6)} &lt; 1 &lt; ${frac(7, 5)}` }
        ];
        const c = pick(cases);
        return {
          question: `Compare avec <strong>&lt;</strong> ou <strong>&gt;</strong> : &nbsp; ${frac(c.n1, c.d1)} &nbsp; … &nbsp; ${frac(c.n2, c.d2)}`,
          answer: `${frac(c.n1, c.d1)} ${c.sign} ${frac(c.n2, c.d2)}`,
          detail: c.det
        };
      }
    },

    /* ===================== ITEM 5 (P3) ===================== */
    {
      n: 5, period: 3, domain: 'Nombres et calculs',
      title: 'Additionner et soustraire deux fractions',
      link: 'S20 / S32 (Fractions)',
      gen() {
        const cases = [
          { n1: 1, d1: 2, op: '+', n2: 1, d2: 4, rn: 3, rd: 4, det: `${frac(2, 4)} + ${frac(1, 4)} = ${frac(3, 4)}` },
          { n1: 2, d1: 3, op: '+', n2: 1, d2: 6, rn: 5, rd: 6, det: `${frac(4, 6)} + ${frac(1, 6)} = ${frac(5, 6)}` },
          { n1: 5, d1: 6, op: '−', n2: 1, d2: 3, rn: 1, rd: 2, det: `${frac(5, 6)} − ${frac(2, 6)} = ${frac(3, 6)} = ${frac(1, 2)}` },
          { n1: 3, d1: 4, op: '−', n2: 1, d2: 8, rn: 5, rd: 8, det: `${frac(6, 8)} − ${frac(1, 8)} = ${frac(5, 8)}` },
          { n1: 2, d1: 5, op: '+', n2: 3, d2: 10, rn: 7, rd: 10, det: `${frac(4, 10)} + ${frac(3, 10)} = ${frac(7, 10)}` }
        ];
        const c = pick(cases);
        return {
          question: `Calcule : &nbsp; ${frac(c.n1, c.d1)} ${c.op} ${frac(c.n2, c.d2)}`,
          answer: frac(c.rn, c.rd),
          detail: c.det
        };
      }
    },

    /* ===================== ITEM 6 (P3) ===================== */
    {
      n: 6, period: 3, domain: 'Nombres et calculs',
      title: 'Prendre une fraction simple d’un nombre',
      link: 'S32 (Fractions 3)',
      gen() {
        const pairs = [
          { n: 3, d: 4, v: 20 }, { n: 2, d: 3, v: 18 }, { n: 2, d: 5, v: 35 },
          { n: 3, d: 5, v: 25 }, { n: 4, d: 5, v: 40 }, { n: 3, d: 4, v: 32 }
        ];
        const p = pick(pairs);
        const res = (p.n * p.v) / p.d;
        return {
          question: `Calcule <strong>${frac(p.n, p.d)} de ${p.v}</strong>`,
          answer: String(res),
          detail: `(${p.v} ÷ ${p.d}) × ${p.n} = ${p.v / p.d} × ${p.n} = ${res}`
        };
      }
    },

    /* ===================== ITEM 7 (P3) ===================== */
    {
      n: 7, period: 3, domain: 'Nombres et calculs',
      title: 'Multiplier et diviser par 10, 100, 1 000 ; compléter 1 200 = 1,2 × …',
      link: 'S24 / S28 (Puissances)',
      gen() {
        const mode = pick(['mul', 'div', 'hole']);
        if (mode === 'mul') {
          const a = pick([3.4, 0.75, 12.8, 0.045, 6.2]);
          const p = pick([10, 100, 1000]);
          return {
            question: `Calcule : <strong>${fmtFr(a)} × ${fmtSp(p)}</strong>`,
            answer: fmtSp(a * p),
            detail: `On décale la virgule vers la droite.`
          };
        }
        if (mode === 'div') {
          const a = pick([45, 320, 7.5, 1400, 82]);
          const p = pick([10, 100, 1000]);
          return {
            question: `Calcule : <strong>${fmtSp(a)} ÷ ${fmtSp(p)}</strong>`,
            answer: fmtFr(a / p),
            detail: `On décale la virgule vers la gauche.`
          };
        }
        const base = pick([1.2, 3.5, 4.8, 2.7]);
        const p = pick([100, 1000]);
        return {
          question: `Complète : <strong>${fmtSp(base * p)} = ${fmtFr(base)} × …</strong>`,
          answer: fmtSp(p),
          detail: `${fmtFr(base)} × ${fmtSp(p)} = ${fmtSp(base * p)}`
        };
      }
    },

    /* ===================== ITEM 8 (P2) ===================== */
    {
      n: 8, period: 2, domain: 'Nombres et calculs',
      title: 'Fraction comme quotient : savoir que 7 × 3/7 = 3',
      link: 'S12 / S15 (Quotient)',
      gen() {
        const d = pick([3, 4, 5, 7, 8, 9, 11]);
        let n = randInt(2, 13);
        while (n % d === 0) n++;
        return {
          question: `Calcule mentalement : <strong>${d} × ${frac(n, d)}</strong>`,
          answer: String(n),
          detail: `Par définition, ${frac(n, d)} est le nombre qui, multiplié par ${d}, donne ${n}.`
        };
      }
    },

    /* ===================== ITEM 9 (P2) ===================== */
    {
      n: 9, period: 2, domain: 'Nombres et calculs',
      title: 'Multiplications à trou (5 × … = 3) ; lien multiplication / division',
      link: 'S15 (Relatifs 3)',
      gen() {
        const a = pick([4, 5, 7, 8, 9]);
        let b = pick([2, 3, 6, 11]);
        while (b % a === 0) b++;
        return {
          question: `Complète la multiplication à trou (valeur exacte) : <strong>${a} × … = ${b}</strong>`,
          answer: simpFrac(b, a),
          detail: `Le nombre manquant est le quotient ${b} ÷ ${a} = ${simpFrac(b, a)}.`
        };
      }
    },

    /* ===================== ITEM 10 (P1) ===================== */
    {
      n: 10, period: 1, domain: 'Nombres et calculs',
      title: 'Connaître les carrés des nombres entiers de 0 à 12',
      link: 'S2 (Pythagore 1)',
      gen() {
        const n = pick([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
        if (Math.random() < 0.6) {
          return {
            question: `Calcule : <strong>${n}²</strong>`,
            answer: String(n * n),
            detail: `${n} × ${n} = ${n * n}`
          };
        }
        return {
          question: `Quel entier positif a pour carré <strong>${n * n}</strong> ? (${sqrt(String(n * n))})`,
          answer: String(n),
          detail: `Car ${n}² = ${n * n}.`
        };
      }
    },

    /* ===================== ITEM 11 (P1) ===================== */
    {
      n: 11, period: 1, domain: 'Nombres et calculs',
      title: 'Appliquer les critères de divisibilité par 2, 3, 5, 9',
      link: 'S5 (Arithmétique 1)',
      gen() {
        const n = pick([126, 135, 204, 315, 412, 513, 625, 702]);
        const d = pick([2, 3, 5, 9]);
        const ok = n % d === 0;
        const sumD = String(n).split('').reduce((s, c) => s + Number(c), 0);
        return {
          question: `Le nombre <strong>${n}</strong> est-il divisible par <strong>${d}</strong> ?`,
          answer: ok ? 'OUI' : 'NON',
          detail: (d === 3 || d === 9)
            ? `Somme des chiffres = ${sumD} → ${ok ? 'multiple' : 'non multiple'} de ${d}.`
            : `Chiffre des unités = ${n % 10} → ${ok ? 'oui' : 'non'}.`
        };
      }
    },

    /* ===================== ITEM 12 (P1) ===================== */
    {
      n: 12, period: 1, domain: 'Nombres et calculs',
      title: 'Exprimer double, triple, moitié, prédécesseur, successeur, carré de n',
      link: 'S6 (Calcul littéral 1)',
      gen() {
        const items = [
          { q: 'le <strong>double</strong> d’un nombre <em>n</em>', a: '2n', d: '2 × n = 2n' },
          { q: 'le <strong>triple</strong> d’un nombre <em>n</em>', a: '3n', d: '3 × n = 3n' },
          { q: 'la <strong>moitié</strong> d’un nombre <em>n</em>', a: frac('n', '2'), d: 'n ÷ 2' },
          { q: 'le <strong>successeur</strong> d’un entier <em>n</em>', a: 'n + 1', d: 'Entier juste après n' },
          { q: 'le <strong>prédécesseur</strong> d’un entier <em>n</em>', a: 'n − 1', d: 'Entier juste avant n' },
          { q: 'le <strong>carré</strong> d’un nombre <em>n</em>', a: 'n²', d: 'n × n = n²' }
        ];
        const it = pick(items);
        return {
          question: `Écris en fonction de <em>n</em> : ${it.q}`,
          answer: it.a,
          detail: it.d
        };
      }
    },

    /* ===================== ITEM 13 (P2) ===================== */
    {
      n: 13, period: 2, domain: 'Nombres et calculs',
      title: 'Simplifier des expressions littérales',
      link: 'S6 / S17 (Calcul littéral)',
      gen() {
        const a = randInt(2, 7), b = randInt(2, 6);
        const mode = pick(['add', 'mul', 'sq']);
        if (mode === 'add') {
          return {
            question: `Réduis : <strong>${a}${xVar()} + ${b}${xVar()}</strong>`,
            answer: `${a + b}${xVar()}`,
            detail: `(${a} + ${b}) × x = ${a + b}x`
          };
        }
        if (mode === 'mul') {
          return {
            question: `Simplifie : <strong>${a}${xVar()} × ${b}${xVar()}</strong>`,
            answer: `${a * b}${xVar()}²`,
            detail: `(${a} × ${b}) × (x × x) = ${a * b}x²`
          };
        }
        return {
          question: `Simplifie l'écriture : <strong>${a} × ${xVar()} + 1 × ${xVar()}</strong>`,
          answer: `${a + 1}${xVar()}`,
          detail: `${a}x + x = ${a + 1}x`
        };
      }
    },

    /* ===================== ITEM 14 (P4) ===================== */
    {
      n: 14, period: 4, domain: 'Nombres et calculs',
      title: 'Donner la valeur d’expressions numériques simples',
      link: 'S23 (Priorités opératoires)',
      gen() {
        const a = randInt(2, 8), b = randInt(2, 5), c = randInt(2, 6);
        if (Math.random() < 0.5) {
          return {
            question: `Calcule en respectant les priorités : <strong>${a} + ${b} × ${c}</strong>`,
            answer: String(a + b * c),
            detail: `Multiplication prioritaire : ${a} + ${b * c} = ${a + b * c}`
          };
        }
        return {
          question: `Calcule : <strong>(${a} + ${b}) × ${c}</strong>`,
          answer: String((a + b) * c),
          detail: `Parenthèses prioritaires : ${a + b} × ${c} = ${(a + b) * c}`
        };
      }
    },

    /* ===================== ITEM 15 (P3) ===================== */
    {
      n: 15, period: 3, domain: 'Nombres et calculs',
      title: 'Développer une expression simple',
      link: 'S17 / S31 (Distributivité)',
      gen() {
        const k = randInt(2, 6), a = randInt(2, 5), b = randInt(1, 7);
        const isSub = Math.random() < 0.4;
        const op = isSub ? '−' : '+';
        return {
          question: `Développe : <strong>${k}(${a}${xVar()} ${op} ${b})</strong>`,
          answer: `${k * a}${xVar()} ${op} ${k * b}`,
          detail: `${k} × ${a}x ${op} ${k} × ${b} = ${k * a}x ${op} ${k * b}`
        };
      }
    },

    /* ===================== ITEM 16 (P4) ===================== */
    {
      n: 16, period: 4, domain: 'Nombres et calculs',
      title: 'Résoudre des équations du type ax = c, x + b = c',
      link: 'S41 (Équations)',
      gen() {
        if (Math.random() < 0.5) {
          const a = pick([2, 3, 4, 5, 6]), sol = randInt(2, 9);
          return {
            question: `Résous l'équation : <strong>${a}${xVar()} = ${a * sol}</strong>`,
            answer: `${xVar()} = ${sol}`,
            detail: `x = ${a * sol} ÷ ${a} = ${sol}`
          };
        }
        const b = randInt(3, 12), sol = randInt(-4, 10), c = sol + b;
        return {
          question: `Résous l'équation : <strong>${xVar()} + ${b} = ${c}</strong>`,
          answer: `${xVar()} = ${sol}`,
          detail: `x = ${c} − ${b} = ${sol}`
        };
      }
    },

    /* ===================== ITEM 17 (P1) ===================== */
    {
      n: 17, period: 1, domain: 'Proportionnalité, fonctions',
      title: 'Reconnaître un modèle de proportionnalité',
      link: 'S3 (Proportionnalité 1)',
      gen() {
        const isProp = Math.random() < 0.5;
        const k = pick([2, 3, 4, 5]);
        const a = pick([2, 3, 4]), b = pick([5, 6, 7]);
        const c = a * k, d = isProp ? b * k : b * k + pick([-2, 2, 3]);
        return {
          question: `<div>Ce tableau est-il un tableau de proportionnalité ?</div>
            <table class="flash-mini-table"><tr><td>${a}</td><td>${b}</td></tr><tr><td>${c}</td><td>${d}</td></tr></table>`,
          answer: isProp ? `OUI (× ${k})` : 'NON',
          detail: isProp ? `${c}÷${a} = ${d}÷${b} = ${k}` : `${c}÷${a} = ${k} mais ${d}÷${b} ≠ ${k}`
        };
      }
    },

    /* ===================== ITEM 18 (P2) ===================== */
    {
      n: 18, period: 2, domain: 'Proportionnalité, fonctions',
      title: 'Mobiliser une procédure adaptée pour résoudre un problème de proportionnalité',
      link: 'S7 / S14 (Proportionnalité)',
      gen() {
        const u = pick([1.5, 2, 2.5, 3, 4]);
        const n1 = pick([2, 3, 4]), mult = pick([2, 3, 4]), n2 = n1 * mult;
        return {
          question: `<strong>${n1} cahiers</strong> coûtent <strong>${fmtFr(n1 * u)} €</strong>.<br>Combien coûtent <strong>${n2} cahiers</strong> identiques ?`,
          answer: `${fmtFr(n2 * u)} €`,
          detail: `${n2} = ${n1} × ${mult}, donc ${fmtFr(n1 * u)} × ${mult} = ${fmtFr(n2 * u)} €.`
        };
      }
    },

    /* ===================== ITEM 19 (P2) ===================== */
    {
      n: 19, period: 2, domain: 'Proportionnalité, fonctions',
      title: 'Appliquer un pourcentage',
      link: 'S27 (Pourcentages)',
      gen() {
        const p = pick([10, 20, 25, 50]);
        const base = p === 25 ? pick([20, 40, 60, 80, 120]) : pick([30, 50, 60, 80, 100, 150, 200]);
        const res = (base * p) / 100;
        return {
          question: `Calcule <strong>${p} % de ${base} €</strong>`,
          answer: `${fmtFr(res)} €`,
          detail: `${frac(`${base} × ${p}`, '100')} = ${fmtFr(res)} €`
        };
      }
    },

    /* ===================== ITEM 20 (P1) ===================== */
    {
      n: 20, period: 1, domain: 'Espace et géométrie',
      title: 'Lire l’abscisse d’un point sur une droite graduée',
      link: 'S1 (Relatifs 1)',
      gen() {
        const v = pick([-4, -3, -2, -1, 2, 3, 4]);
        return {
          question: `<div>Quelle est l'<strong>abscisse</strong> du point <strong>M</strong> sur cette droite graduée ?</div>${svgNumberLine(v)}`,
          answer: String(v),
          detail: `Le point M se trouve à ${Math.abs(v)} unité(s) ${v < 0 ? 'à gauche' : 'à droite'} de 0 → ${v}.`
        };
      }
    },

    /* ===================== ITEM 21 (P4) ===================== */
    {
      n: 21, period: 4, domain: 'Espace et géométrie',
      title: 'Lire les coordonnées d’un point dans un repère orthogonal',
      link: 'S51 (Fonctions 1)',
      gen() {
        const x = pick([-3, -2, -1, 1, 2, 3]), y = pick([-3, -2, -1, 1, 2, 3]);
        return {
          question: `<div>Quelles sont les coordonnées <strong>(x ; y)</strong> du point <strong>A</strong> ?</div>${svgGridPoint(x, y)}`,
          answer: `(${x} ; ${y})`,
          detail: `Abscisse (horizontal) = ${x} ; Ordonnée (vertical) = ${y}.`
        };
      }
    },

    /* ===================== ITEM 22 (P2) ===================== */
    {
      n: 22, period: 2, domain: 'Espace et géométrie',
      title: 'Exploiter le codage d’une figure (triangles, quadrilatères, médiatrice)',
      link: 'S11 / S22 (Triangles égaux)',
      gen() {
        const items = [
          { q: 'Un triangle possède <strong>deux côtés portant le même codage</strong> de longueur.', a: 'Triangle isocèle', d: '2 côtés de même longueur.' },
          { q: 'Un triangle possède <strong>trois côtés portant le même codage</strong> de longueur.', a: 'Triangle équilatéral', d: '3 côtés égaux (et 3 angles de 60°).' },
          { q: 'Une droite passe par le <strong>milieu</strong> d’un segment avec un <strong>angle droit</strong>.', a: 'Médiatrice du segment', d: 'Perpendiculaire au segment en son milieu.' },
          { q: 'Un quadrilatère possède <strong>4 côtés codés égaux</strong> (sans angle droit codé).', a: 'Losange', d: '4 côtés de même longueur.' }
        ];
        const it = pick(items);
        return { question: `Quelle figure reconnais-tu ?<br><strong>${it.q}</strong>`, answer: it.a, detail: it.d };
      }
    },

    /* ===================== ITEM 23 (P3) ===================== */
    {
      n: 23, period: 3, domain: 'Espace et géométrie',
      title: 'Calculer la mesure d’un angle dans un triangle',
      link: 'S22 / S34 (Triangles)',
      gen() {
        const a = randInt(30, 75), b = randInt(30, 75), c = 180 - a - b;
        return {
          question: `Dans un triangle ABC, Â = <strong>${a}°</strong> et B̂ = <strong>${b}°</strong>.<br>Combien mesure l'angle <strong>Ĉ</strong> ?`,
          answer: `${c}°`,
          detail: `La somme des angles d'un triangle vaut 180° : 180 − (${a} + ${b}) = ${c}°.`
        };
      }
    },

    /* ===================== ITEM 24 (P4) ===================== */
    {
      n: 24, period: 4, domain: 'Espace et géométrie',
      title: 'Convertir des unités de longueurs, d’aires, de volumes, de durées',
      link: 'S38 / S45 (Grandeurs & Volumes)',
      gen() {
        const modes = [
          () => { const h = pick([1, 2]), m = pick([15, 20, 30, 45]); return { q: `Convertis en minutes : <strong>${h} h ${m} min</strong>`, a: `${h * 60 + m} min`, d: `${h} × 60 + ${m} = ${h * 60 + m} min` }; },
          () => { const v = pick([1.5, 2.4, 3.2]); return { q: `Convertis en mètres : <strong>${fmtFr(v)} km</strong>`, a: `${fmtSp(v * 1000)} m`, d: `1 km = 1 000 m` }; },
          () => { const v = pick([2, 3.5, 5]); return { q: `Convertis en litres : <strong>${fmtFr(v)} m³</strong>`, a: `${fmtSp(v * 1000)} L`, d: `1 m³ = 1 000 dm³ = 1 000 L` }; },
          () => { const v = pick([2, 3, 5]); return { q: `Convertis en cm² : <strong>${v} dm²</strong>`, a: `${v * 100} cm²`, d: `Pour les aires, on multiplie par 100 (2 colonnes par unité).` }; }
        ];
        const m = pick(modes)();
        return { question: m.q, answer: m.a, detail: m.d };
      }
    },

    /* ===================== ITEM 25 (P3) ===================== */
    {
      n: 25, period: 3, domain: 'Espace et géométrie',
      title: 'Reconnaître des solides (cube, pavé, prisme, cylindre, pyramide, cône)',
      link: 'S19 / S36 (Espace)',
      gen() {
        const items = [
          { q: 'Solide formé de <strong>2 disques parallèles</strong> reliés par une surface courbe.', a: 'Cylindre de révolution', d: '2 bases circulaires.' },
          { q: 'Solide ayant <strong>1 base polygonale</strong> et des <strong>faces latérales triangulaires</strong>.', a: 'Pyramide', d: 'Toutes les faces latérales se rejoignent au sommet.' },
          { q: 'Solide obtenu en faisant tourner un <strong>triangle rectangle</strong> autour d’un côté de l’angle droit.', a: 'Cône de révolution', d: '1 base circulaire + 1 sommet.' },
          { q: 'Solide ayant <strong>2 bases triangulaires identiques</strong> et 3 faces latérales rectangulaires.', a: 'Prisme droit', d: '2 bases polygonales parallèles et superposables.' }
        ];
        const it = pick(items);
        return { question: `De quel solide s'agit-il ?<br><strong>${it.q}</strong>`, answer: it.a, detail: it.d };
      }
    },

    /* ===================== ITEM 26 (P5) ===================== */
    {
      n: 26, period: 5, domain: 'Espace et géométrie',
      title: 'Déterminer le périmètre d’un polygone, d’un disque',
      link: 'S53 (Patrons) / Révisions',
      gen() {
        if (Math.random() < 0.5) {
          const L = randInt(4, 10), l = randInt(2, L - 1);
          return {
            question: `Quel est le <strong>périmètre</strong> d'un rectangle de <strong>${L} cm</strong> sur <strong>${l} cm</strong> ?`,
            answer: `${2 * (L + l)} cm`,
            detail: `2 × (${L} + ${l}) = ${2 * (L + l)} cm`
          };
        }
        const r = pick([3, 4, 5, 6, 10]);
        return {
          question: `Quel est le <strong>périmètre exact</strong> (en fonction de π) d'un cercle de rayon <strong>${r} cm</strong> ?`,
          answer: `${2 * r}π cm`,
          detail: `P = 2 × π × r = 2 × π × ${r} = ${2 * r}π cm`
        };
      }
    },

    /* ===================== ITEM 27 (P4) ===================== */
    {
      n: 27, period: 4, domain: 'Espace et géométrie',
      title: 'Connaître et utiliser les formules d’aire (triangle, rectangle, disque)',
      link: 'S45 / S53 (Espace)',
      gen() {
        const mode = pick(['tri', 'rect', 'disk']);
        if (mode === 'tri') {
          const b = pick([4, 6, 8, 10]), h = randInt(3, 9);
          return {
            question: `Quelle est l'<strong>aire</strong> d'un triangle de base <strong>${b} cm</strong> et de hauteur <strong>${h} cm</strong> ?`,
            answer: `${(b * h) / 2} cm²`,
            detail: `A = (base × hauteur) ÷ 2 = (${b} × ${h}) ÷ 2 = ${(b * h) / 2} cm²`
          };
        }
        if (mode === 'rect') {
          const L = randInt(5, 11), l = randInt(3, 6);
          return {
            question: `Quelle est l'<strong>aire</strong> d'un rectangle de <strong>${L} cm</strong> sur <strong>${l} cm</strong> ?`,
            answer: `${L * l} cm²`,
            detail: `${L} × ${l} = ${L * l} cm²`
          };
        }
        const r = pick([3, 4, 5, 6, 10]);
        return {
          question: `Quelle est l'<strong>aire exacte</strong> (en fonction de π) d'un disque de rayon <strong>${r} cm</strong> ?`,
          answer: `${r * r}π cm²`,
          detail: `A = π × r² = π × ${r}² = ${r * r}π cm²`
        };
      }
    },

    /* ===================== ITEM 28 (P5) ===================== */
    {
      n: 28, period: 5, domain: 'Espace et géométrie',
      title: 'Connaître et utiliser les formules de volume (cube, pavé, prisme, cylindre)',
      link: 'S45 / S61 (Volumes)',
      gen() {
        const mode = pick(['cube', 'pave', 'cyl']);
        if (mode === 'cube') {
          const c = pick([2, 3, 4, 5, 10]);
          return {
            question: `Quel est le <strong>volume</strong> d'un cube d'arête <strong>${c} cm</strong> ?`,
            answer: `${c * c * c} cm³`,
            detail: `${c} × ${c} × ${c} = ${c * c * c} cm³`
          };
        }
        if (mode === 'pave') {
          const L = randInt(4, 8), l = randInt(2, 4), h = randInt(2, 5);
          return {
            question: `Quel est le <strong>volume</strong> d'un pavé droit de <strong>${L} cm × ${l} cm × ${h} cm</strong> ?`,
            answer: `${L * l * h} cm³`,
            detail: `V = L × l × h = ${L * l * h} cm³`
          };
        }
        const r = pick([2, 3, 4]), h = pick([5, 10]);
        return {
          question: `Quel est le <strong>volume exact</strong> (en fonction de π) d'un cylindre de rayon <strong>${r} cm</strong> et de hauteur <strong>${h} cm</strong> ?`,
          answer: `${r * r * h}π cm³`,
          detail: `V = π × r² × h = π × ${r}² × ${h} = ${r * r * h}π cm³`
        };
      }
    },

    /* ===================== ITEM 29 (P5) ===================== */
    {
      n: 29, period: 5, domain: 'Espace et géométrie',
      title: 'Dire si des figures sont images par symétrie axiale ou demi-tour',
      link: 'S59 (Transformations)',
      gen() {
        const items = [
          { q: 'La figure est retournée comme dans un <strong>miroir</strong> par rapport à une droite (d).', a: 'Symétrie axiale', d: 'Pliage le long de l’axe (d).' },
          { q: 'La figure effectue une rotation de <strong>180°</strong> autour d’un point O.', a: 'Symétrie centrale (demi-tour)', d: 'Demi-tour autour du centre O.' },
          { q: 'La figure glisse sans tourner ni se retourner (comme un téléphérique).', a: 'Translation', d: 'Glissement défini par direction, sens et longueur.' }
        ];
        const it = pick(items);
        return { question: `Quelle transformation décrit cette action ?<br><strong>${it.q}</strong>`, answer: it.a, detail: it.d };
      }
    },

    /* ===================== ITEM 30 (P5) ===================== */
    {
      n: 30, period: 5, domain: 'Espace et géométrie',
      title: 'Déterminer les images de figures/segments par symétrie axiale ou demi-tour',
      link: 'S59 (Conservation)',
      gen() {
        const len = randInt(4, 12);
        const items = [
          { q: `Le segment [AB] mesure <strong>${len} cm</strong>. Quelle est la longueur de son image [A'B'] par un demi-tour ?`, a: `${len} cm`, d: 'La symétrie centrale conserve les longueurs.' },
          { q: `Quelle est l'image d'une <strong>droite (d)</strong> par un demi-tour de centre O ?`, a: 'Une droite parallèle à (d)', d: 'Propriété caractéristique de la symétrie centrale.' },
          { q: `Un angle mesure <strong>55°</strong>. Combien mesure son symétrique par rapport à une droite ?`, a: '55°', d: 'La symétrie axiale conserve les mesures d’angles.' }
        ];
        const it = pick(items);
        return { question: it.q, answer: it.a, detail: it.d };
      }
    },

    /* ===================== ITEM 31 (P4) ===================== */
    {
      n: 31, period: 4, domain: 'Espace et géométrie',
      title: 'Reconnaître un parallélogramme grâce à sa définition ou ses codages',
      link: 'S4 / S26 (Parallélogrammes)',
      gen() {
        const items = [
          { q: 'Un quadrilatère dont les <strong>diagonales se coupent en leur milieu</strong> est forcément…', a: 'Un parallélogramme', d: 'Propriété caractéristique des diagonales.' },
          { q: 'Un quadrilatère dont les <strong>côtés opposés sont parallèles deux à deux</strong> est…', a: 'Un parallélogramme', d: 'C’est la définition du parallélogramme.' },
          { q: 'Un quadrilatère non croisé dont les <strong>côtés opposés ont la même longueur</strong> deux à deux est…', a: 'Un parallélogramme', d: 'Propriété caractéristique des côtés.' }
        ];
        const it = pick(items);
        return { question: it.q, answer: it.a, detail: it.d };
      }
    },

    /* ===================== ITEM 32 (P5) ===================== */
    {
      n: 32, period: 5, domain: 'Espace et géométrie',
      title: 'Reconnaître un parallélogramme particulier par ses diagonales',
      link: 'S34 (Rectangle / Losange / Carré)',
      gen() {
        const items = [
          { q: 'Un parallélogramme dont les diagonales ont la <strong>même longueur</strong> est un…', a: 'Rectangle', d: 'Diagonales de même milieu et de même longueur.' },
          { q: 'Un parallélogramme dont les diagonales sont <strong>perpendiculaires</strong> est un…', a: 'Losange', d: 'Diagonales de même milieu et perpendiculaires.' },
          { q: 'Un parallélogramme dont les diagonales sont <strong>perpendiculaires ET de même longueur</strong> est un…', a: 'Carré', d: 'À la fois rectangle et losange.' }
        ];
        const it = pick(items);
        return { question: it.q, answer: it.a, detail: it.d };
      }
    },

    /* ===================== ITEM 33 (P5) ===================== */
    {
      n: 33, period: 5, domain: 'Espace et géométrie',
      title: 'Reconnaître des droites remarquables dans un triangle',
      link: 'S26 / S34 (Triangles)',
      gen() {
        const items = [
          { q: 'Droite qui passe par un <strong>sommet</strong> et le <strong>milieu du côté opposé</strong>.', a: 'Une médiane', d: 'Relie un sommet au milieu opposé.' },
          { q: 'Droite qui passe par un <strong>sommet</strong> et qui est <strong>perpendiculaire au côté opposé</strong>.', a: 'Une hauteur', d: 'Utilisée pour calculer l’aire du triangle.' },
          { q: 'Droite <strong>perpendiculaire à un côté en son milieu</strong>.', a: 'Une médiatrice', d: 'Ne passe pas forcément par le sommet opposé.' },
          { q: 'Demi-droite qui partage un angle en <strong>deux angles égaux</strong>.', a: 'Une bissectrice', d: 'Axe de symétrie de l’angle.' }
        ];
        const it = pick(items);
        return { question: `Comment appelle-t-on cette droite remarquable ?<br><strong>${it.q}</strong>`, answer: it.a, detail: it.d };
      }
    },

    /* ===================== ITEM 34 (P3) ===================== */
    {
      n: 34, period: 3, domain: 'Organisation et gestion de données et probabilités',
      title: 'Attribuer des probabilités dans des cas simples (équiprobabilité)',
      link: 'S25 / S33 (Probabilités)',
      gen() {
        const r = randInt(2, 5), b = randInt(3, 6), tot = r + b;
        return {
          question: `Une urne contient <strong>${r} boules rouges</strong> et <strong>${b} boules bleues</strong>.<br>Quelle est la probabilité de tirer une boule rouge ?`,
          answer: simpFrac(r, tot),
          detail: `${frac(r, tot)}${gcd(r, tot) > 1 ? ` = ${simpFrac(r, tot)}` : ''}`
        };
      }
    },

    /* ===================== ITEM 35 (P2) ===================== */
    {
      n: 35, period: 2, domain: 'Organisation et gestion de données et probabilités',
      title: 'Exprimer et calculer une fréquence simple',
      link: 'S8 / S21 (Statistiques)',
      gen() {
        const tot = pick([20, 25, 40, 50]);
        const eff = tot === 20 ? pick([4, 6, 7, 9, 11]) : tot === 25 ? pick([5, 7, 9, 12]) : tot === 40 ? pick([8, 10, 12, 16]) : pick([11, 15, 19, 23]);
        const pct = (eff * 100) / tot;
        return {
          question: `Dans une classe de <strong>${tot} élèves</strong>, <strong>${eff}</strong> sont demi-pensionnaires.<br>Quelle est la <strong>fréquence</strong> (en %) ?`,
          answer: `${fmtFr(pct)} %`,
          detail: `${frac(eff, tot)} = ${fmtFr(eff / tot)} = ${fmtFr(pct)} %`
        };
      }
    },

    /* ===================== ITEM 36 (P3) ===================== */
    {
      n: 36, period: 3, domain: 'Organisation et gestion de données et probabilités',
      title: 'Exprimer et calculer une moyenne d’une série statistique',
      link: 'S21 (Statistiques 2)',
      gen() {
        const m = randInt(10, 16);
        const d1 = randInt(1, 3), d2 = randInt(1, 3);
        const vals = [m - d1, m + d1, m - d2, m + d2];
        return {
          question: `Calcule la <strong>moyenne</strong> des 4 notes : <strong>${vals.join(' ; ')}</strong>`,
          answer: `${m} / 20`,
          detail: `(${vals.join(' + ')}) ÷ 4 = ${4 * m} ÷ 4 = ${m}`
        };
      }
    },

    /* ===================== ITEM 37 (P4) ===================== */
    {
      n: 37, period: 4, domain: 'Organisation et gestion de données et probabilités',
      title: 'Déterminer une médiane d’une série statistique',
      link: 'S37 / S52 (Statistiques)',
      gen() {
        const base = [randInt(5, 8), randInt(9, 11), randInt(12, 14), randInt(15, 17), randInt(18, 20)];
        const scrambled = [base[3], base[0], base[4], base[1], base[2]];
        return {
          question: `Quelle est la <strong>médiane</strong> de la série : <strong>${scrambled.join(' ; ')}</strong> ?`,
          answer: String(base[2]),
          detail: `Série ordonnée : ${base.join(' ; ')} → la valeur centrale (3e sur 5) est ${base[2]}.`
        };
      }
    },

    /* ===================== ITEM 38 (P1) ===================== */
    {
      n: 38, period: 1, domain: 'Organisation et gestion de données et probabilités',
      title: 'Calculer un effectif manquant dans un tableau',
      link: 'S8 (Statistiques 1)',
      gen() {
        const tot = pick([25, 28, 30]);
        const e1 = randInt(5, 9), e2 = randInt(6, 10), e3 = tot - e1 - e2;
        return {
          question: `<div>Dans une classe de <strong>${tot} élèves</strong>, trouve l'effectif manquant :</div>
            <table class="flash-mini-table"><tr><td>Foot</td><td>Basket</td><td>Hand</td></tr><tr><td>${e1}</td><td>${e2}</td><td><strong>?</strong></td></tr></table>`,
          answer: `${e3} élèves`,
          detail: `${tot} − (${e1} + ${e2}) = ${tot} − ${e1 + e2} = ${e3}`
        };
      }
    },

    /* ===================== ITEM 39 (P5) ===================== */
    {
      n: 39, period: 5, domain: 'Organisation et gestion de données et probabilités',
      title: 'Lire et interpréter tableaux, diagrammes et graphiques',
      link: 'S55 / S60 (Graphiques)',
      gen() {
        const vals = [randInt(4, 8), randInt(9, 14), randInt(5, 10), randInt(2, 6)];
        const labs = ['Bus', 'Voiture', 'À pied', 'Vélo'];
        const maxIdx = vals.indexOf(Math.max(...vals));
        const tot = vals.reduce((a, b) => a + b, 0);
        const askMax = Math.random() < 0.5;
        return {
          question: `<div>Mode de transport d'une classe :</div>
            <table class="flash-mini-table"><tr>${labs.map(l => `<td>${l}</td>`).join('')}</tr><tr>${vals.map(v => `<td>${v}</td>`).join('')}</tr></table>
            <div style="font-size:0.8em;">${askMax ? 'Quel est le mode de transport le plus utilisé ?' : 'Quel est l’effectif total de cette classe ?'}</div>`,
          answer: askMax ? `${labs[maxIdx]} (${vals[maxIdx]} élèves)` : `${tot} élèves`,
          detail: askMax ? `${vals[maxIdx]} est l'effectif le plus élevé.` : `${vals.join(' + ')} = ${tot} élèves.`
        };
      }
    }
  ];

  window.registerAutomatismesBank(AUTOMATISMES_4E);
})();
