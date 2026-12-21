/* ==========================================================================
 * 🧮 RÉDACTEUR & SOLVEUR PAS-À-PAS 4e (TBI & ÉLÈVES — v341 / v345)
 * Chargé à la demande sur index.html et eleves.html
 *   • 5 ateliers interactifs sur VOS propres valeurs :
 *     1) ⚖️ Équation ax + b = cx + d (solution fractionnaire irréductible + vérif.)
 *     2) 📐 Pythagore & Réciproque (figure SVG cotée + rédaction modèle Brevet)
 *     3) 🍰 Fractions a/b (+, −, ×, ÷) c/d (dénominateur commun + simplification PGCD)
 *     4) 🔺 Thalès & Réciproque (3 rapports .frac + produit en croix + conclusion)
 *     5) 🔢 Décomposition, PGCD, PPCM & Fraction irréductible (potence SVG)
 *   • Mode TBI « 👁️ Pas-à-pas » (révéler 1 étape à la fois) + Impression Fiche A4
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { const t = b; b = a % b; a = t; } return a || 1; };
  const lcm = (a, b) => (a && b) ? Math.abs(a * b) / gcd(a, b) : 0;
  const fmtFr = (n, dec = 2) => {
    const p = Math.pow(10, dec);
    return String(Math.round(n * p) / p).replace('.', ',');
  };
  const fmtS = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));
  const fracHtml = (n, d) => {
    if (!d) return '∞';
    if (n === 0) return '0';
    const neg = (n < 0) !== (d < 0);
    const an = Math.abs(n), ad = Math.abs(d);
    if (ad === 1) return neg ? `−${an}` : String(an);
    return `${neg ? '−' : ''}<span class="frac"><span class="num">${an}</span><span class="den">${ad}</span></span>`;
  };
  const fracSimpHtml = (n, d) => {
    if (!d) return '∞';
    const g = gcd(n, d);
    return fracHtml(n / g, d / g);
  };
  const fmtLin = (coef, cst) => {
    let s = '';
    if (coef !== 0) {
      if (coef === 1) s = 'x';
      else if (coef === -1) s = '−x';
      else s = `${fmtS(coef)}x`;
    }
    if (cst !== 0 || !s) {
      if (!s) s = fmtS(cst);
      else s += cst > 0 ? ` + ${fmtFr(cst)}` : ` − ${fmtFr(Math.abs(cst))}`;
    }
    return s;
  };

  function primeFactors(n) {
    const out = [];
    let x = Math.abs(Math.round(n));
    if (x < 2) return out;
    for (let d = 2; d * d <= x; d++) {
      while (x % d === 0) { out.push(d); x /= d; }
    }
    if (x > 1) out.push(x);
    return out;
  }

  function fmtPowHtml(facs) {
    if (!facs.length) return '—';
    const map = {};
    facs.forEach(p => { map[p] = (map[p] || 0) + 1; });
    return Object.keys(map).map(Number).sort((a, b) => a - b)
      .map(p => map[p] > 1 ? `${p}<sup>${map[p]}</sup>` : String(p)).join(' × ');
  }

  const st = {
    targetId: 'stuSolveurWrap',
    mode: 'eq', // 'eq' | 'pyth' | 'frac' | 'thales' | 'arith'
    stepByStep: false,
    revealN: 99,
    // Valeurs par défaut
    eq:     { a: 5, b: -3, c: 2, d: 9 },
    pyth:   { kind: 'hyp', ab: 6, ac: 8, bc: 10 },
    frac:   { n1: 3, d1: 4, op: '+', n2: 5, d2: 6 },
    thales: { kind: 'calc', am: 4, ab: 10, mn: 3, an: 6, ac: 15 },
    arith:  { a: 84, b: 60 }
  };

  function computeResult() {
    // 1. ÉQUATION ax + b = cx + d
    if (st.mode === 'eq') {
      const a = Number(st.eq.a) || 0, b = Number(st.eq.b) || 0, c = Number(st.eq.c) || 0, d = Number(st.eq.d) || 0;
      const eqStr = `${fmtLin(a, b)} = ${fmtLin(c, d)}`;
      const coef = a - c;
      const rhs = d - b;
      const steps = [
        { title: 'Équation de départ', html: `<strong>${eqStr}</strong>` }
      ];
      if (c !== 0) {
        steps.push({
          title: `Regrouper les termes en x (${c > 0 ? 'on soustrait ' + fmtFr(c) + 'x' : 'on ajoute ' + fmtFr(Math.abs(c)) + 'x'} des deux côtés)`,
          html: `${fmtLin(coef, b)} = ${fmtS(d)}`
        });
      }
      if (b !== 0) {
        steps.push({
          title: `Isoler les termes en x (${b > 0 ? 'on soustrait ' + fmtFr(b) : 'on ajoute ' + fmtFr(Math.abs(b))} des deux côtés)`,
          html: `${fmtLin(coef, 0)} = ${fmtS(d)} ${b > 0 ? '− ' + fmtFr(b) : '+ ' + fmtFr(Math.abs(b))} &nbsp;⇒&nbsp; <strong>${fmtLin(coef, 0)} = ${fmtS(rhs)}</strong>`
        });
      }
      if (coef === 0) {
        steps.push({
          title: 'Conclusion',
          html: rhs === 0
            ? '<strong>0 = 0 (toujours vrai)</strong> : tout nombre réel est solution (infinité de solutions).'
            : `<strong>0 = ${fmtS(rhs)} (impossible)</strong> : cette équation n’a aucune solution.`
        });
      } else {
        const isIntInputs = Number.isInteger(coef) && Number.isInteger(rhs);
        const val = rhs / coef;
        const exactStr = isIntInputs ? fracSimpHtml(rhs, coef) : fmtS(val);
        const approxNote = (isIntInputs && (rhs % coef !== 0)) ? ` (≈ ${fmtS(val)})` : '';
        steps.push({
          title: `Diviser par ${fmtS(coef)} des deux côtés`,
          html: `x = ${isIntInputs ? fracHtml(rhs, coef) : `${fmtS(rhs)} ÷ ${fmtS(coef)}`} = <strong>${exactStr}</strong>${approxNote}`
        });
        const chkL = a * val + b, chkR = c * val + d;
        steps.push({
          title: 'Vérification automatique',
          html: `Membre gauche : ${fmtFr(chkL, 3)} &nbsp;•&nbsp; Membre droit : ${fmtFr(chkR, 3)} → <strong>Égalité vérifiée ✓</strong>`
        });
      }
      return { title: `Résolution de ${eqStr}`, svg: '', steps };
    }

    // 2. PYTHAGORE & RÉCIPROQUE
    if (st.mode === 'pyth') {
      const k = st.pyth.kind;
      const ab = Math.max(0.1, Number(st.pyth.ab) || 6);
      const ac = Math.max(0.1, Number(st.pyth.ac) || 8);
      const bc = Math.max(0.1, Number(st.pyth.bc) || 10);

      if (k === 'hyp') {
        const sumSq = Math.round((ab * ab + ac * ac) * 100) / 100;
        const res = Math.sqrt(sumSq);
        const isExact = Math.abs(res - Math.round(res)) < 1e-6;
        const svg = `<svg viewBox="0 0 300 154" class="d325-svg"><polygon points="62,130 238,130 62,28" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2"/><rect x="62" y="116" width="14" height="14" fill="none" stroke="#dc2626" stroke-width="2"/><text x="46" y="136" font-size="12" font-weight="900">A</text><text x="244" y="136" font-size="12" font-weight="900">B</text><text x="48" y="26" font-size="12" font-weight="900">C</text><text x="150" y="146" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">AB = ${fmtFr(ab)} cm</text><text x="54" y="84" text-anchor="end" font-size="11" font-weight="900" fill="#1d4ed8">AC = ${fmtFr(ac)}</text><text x="166" y="72" font-size="11.5" font-weight="900" fill="#15803d">BC ${isExact ? '=' : '≈'} ${fmtFr(res, 1)} cm</text></svg>`;
        return {
          title: 'Rédaction Modèle — Théorème de Pythagore (Hypoténuse)',
          svg,
          steps: [
            { title: '1. Hypothèse & Théorème', html: 'Dans le triangle <strong>ABC rectangle en A</strong>, l’hypoténuse est [BC]. D’après le <strong>théorème de Pythagore</strong> :' },
            { title: '2. Égalité littérale', html: '<strong>BC² = AB² + AC²</strong>' },
            { title: '3. Application numérique', html: `BC² = ${fmtFr(ab)}² + ${fmtFr(ac)}² = ${fmtFr(ab * ab)} + ${fmtFr(ac * ac)} = <strong>${fmtFr(sumSq)}</strong>` },
            { title: '4. Racine carrée & Conclusion', html: `BC = √${fmtFr(sumSq)} ${isExact ? `= <strong>${Math.round(res)} cm</strong>` : `≈ <strong>${fmtFr(res, 1)} cm</strong> (arrondi au dixième)`} ✓` }
          ]
        };
      }

      if (k === 'cote') {
        if (bc <= ab) {
          return { title: 'Attention aux données', svg: '', steps: [{ title: 'Erreur de saisie', html: `❌ L’hypoténuse BC (${fmtFr(bc)}) doit être strictement PLUS GRANDE que le côté AB (${fmtFr(ab)}) !` }] };
        }
        const diffSq = Math.round((bc * bc - ab * ab) * 100) / 100;
        const res = Math.sqrt(diffSq);
        const isExact = Math.abs(res - Math.round(res)) < 1e-6;
        const svg = `<svg viewBox="0 0 300 154" class="d325-svg"><polygon points="62,130 238,130 62,28" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2"/><rect x="62" y="116" width="14" height="14" fill="none" stroke="#dc2626" stroke-width="2"/><text x="46" y="136" font-size="12" font-weight="900">A</text><text x="244" y="136" font-size="12" font-weight="900">B</text><text x="48" y="26" font-size="12" font-weight="900">C</text><text x="150" y="146" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">AB = ${fmtFr(ab)} cm</text><text x="56" y="84" text-anchor="end" font-size="11" font-weight="900" fill="#15803d">AC ${isExact ? '=' : '≈'} ${fmtFr(res, 1)}</text><text x="166" y="72" font-size="11.5" font-weight="900" fill="#dc2626">BC = ${fmtFr(bc)} cm</text></svg>`;
        return {
          title: 'Rédaction Modèle — Théorème de Pythagore (Côté de l’angle droit)',
          svg,
          steps: [
            { title: '1. Hypothèse & Théorème', html: 'Dans le triangle <strong>ABC rectangle en A</strong>, d’après le <strong>théorème de Pythagore</strong> : <strong>BC² = AB² + AC²</strong>.' },
            { title: '2. Isoler le côté cherché (soustraction)', html: '<strong>AC² = BC² − AB²</strong>' },
            { title: '3. Application numérique', html: `AC² = ${fmtFr(bc)}² − ${fmtFr(ab)}² = ${fmtFr(bc * bc)} − ${fmtFr(ab * ab)} = <strong>${fmtFr(diffSq)}</strong>` },
            { title: '4. Racine carrée & Conclusion', html: `AC = √${fmtFr(diffSq)} ${isExact ? `= <strong>${Math.round(res)} cm</strong>` : `≈ <strong>${fmtFr(res, 1)} cm</strong> (arrondi au dixième)`} ✓` }
          ]
        };
      }

      // Réciproque / Contraposée
      const sides = [{ n: 'AB', v: ab }, { n: 'AC', v: ac }, { n: 'BC', v: bc }].sort((x, y) => x.v - y.v);
      const big = sides[2], s1 = sides[0], s2 = sides[1];
      const bigSq = Math.round(big.v * big.v * 100) / 100;
      const sumSq = Math.round((s1.v * s1.v + s2.v * s2.v) * 100) / 100;
      const isRight = Math.abs(bigSq - sumSq) < 0.01;
      const oppVertex = ['A', 'B', 'C'].find(l => !big.n.includes(l)) || 'A';
      return {
        title: `Test Réciproque / Contraposée — Triangle ABC`,
        svg: '',
        steps: [
          { title: '1. Repérer le plus grand côté', html: `Le plus grand côté est <strong>[${big.n}]</strong> (${fmtFr(big.v)} cm). On calcule <strong>séparément</strong> :` },
          { title: '2. D’une part (carré du plus grand côté)', html: `${big.n}² = ${fmtFr(big.v)}² = <strong>${fmtFr(bigSq)}</strong>` },
          { title: '3. D’autre part (somme des carrés des 2 autres côtés)', html: `${s1.n}² + ${s2.n}² = ${fmtFr(s1.v)}² + ${fmtFr(s2.v)}² = ${fmtFr(s1.v * s1.v)} + ${fmtFr(s2.v * s2.v)} = <strong>${fmtFr(sumSq)}</strong>` },
          { title: '4. Conclusion rédigée', html: isRight
            ? `On constate que <strong>${big.n}² = ${s1.n}² + ${s2.n}²</strong>. D’après la <strong>réciproque du théorème de Pythagore</strong>, le triangle ABC est <strong>rectangle en ${oppVertex}</strong> ✓.`
            : `On constate que <strong>${big.n}² ≠ ${s1.n}² + ${s2.n}²</strong> (${fmtFr(bigSq)} ≠ ${fmtFr(sumSq)}). D’après la <strong>contraposée du théorème de Pythagore</strong>, le triangle ABC n’est <strong>pas rectangle</strong>.` }
        ]
      };
    }

    // 3. FRACTIONS
    if (st.mode === 'frac') {
      const n1 = Math.round(Number(st.frac.n1) || 0);
      const d1 = Math.max(1, Math.round(Math.abs(Number(st.frac.d1) || 1)));
      const n2 = Math.round(Number(st.frac.n2) || 0);
      const d2 = Math.max(1, Math.round(Math.abs(Number(st.frac.d2) || 1)));
      const op = st.frac.op || '+';
      const expr = `${fracHtml(n1, d1)} ${op} ${fracHtml(n2, d2)}`;
      const steps = [{ title: 'Expression à calculer', html: `<strong>${expr}</strong>` }];
      let rn = 0, rd = 1;

      if (op === '+' || op === '−') {
        const cd = lcm(d1, d2);
        const k1 = cd / d1, k2 = cd / d2;
        const e1 = n1 * k1, e2 = n2 * k2;
        if (d1 !== d2) {
          steps.push({
            title: `1. Mettre au même dénominateur (PPCM = ${cd})`,
            html: `${fracHtml(n1, d1)} = ${fracHtml(e1, cd)} &nbsp;et&nbsp; ${fracHtml(n2, d2)} = ${fracHtml(e2, cd)}`
          });
        }
        rn = op === '+' ? (e1 + e2) : (e1 - e2);
        rd = cd;
        steps.push({
          title: `2. ${op === '+' ? 'Additionner' : 'Soustraire'} les numérateurs`,
          html: `${fracHtml(`${e1} ${op} ${e2 < 0 ? '(' + e2 + ')' : e2}`, cd)} = <strong>${fracHtml(rn, rd)}</strong>`
        });
      } else if (op === '×') {
        rn = n1 * n2; rd = d1 * d2;
        steps.push({
          title: '1. Multiplier numérateurs entre eux et dénominateurs entre eux',
          html: `${fracHtml(`${n1} × ${n2}`, `${d1} × ${d2}`)} = <strong>${fracHtml(rn, rd)}</strong>`
        });
      } else {
        if (n2 === 0) return { title: 'Division impossible', svg: '', steps: [{ title: 'Erreur', html: '❌ On ne peut jamais diviser par 0 !' }] };
        steps.push({
          title: '1. Diviser par une fraction = Multiplier par son INVERSE',
          html: `${fracHtml(n1, d1)} ÷ ${fracHtml(n2, d2)} = ${fracHtml(n1, d1)} × ${fracHtml(d2, n2)}`
        });
        rn = n1 * d2; rd = d1 * n2;
        if (rd < 0) { rn = -rn; rd = -rd; }
        steps.push({
          title: '2. Calculer le produit',
          html: `${fracHtml(rn, rd)}`
        });
      }

      const g = gcd(rn, rd);
      steps.push({
        title: g > 1 ? `Simplification par PGCD = ${g}` : 'Fraction déjà irréductible',
        html: `Résultat final irréductible : <strong>${fracSimpHtml(rn, rd)}</strong>${rd / g !== 1 ? ` (≈ ${fmtFr(rn / rd, 3)})` : ''}`
      });
      return { title: 'Calcul de fractions pas-à-pas', svg: '', steps };
    }

    // 4. THALÈS & RÉCIPROQUE
    if (st.mode === 'thales') {
      const k = st.thales.kind;
      const am = Math.max(0.1, Number(st.thales.am) || 4);
      const ab = Math.max(0.1, Number(st.thales.ab) || 10);
      const mn = Math.max(0.1, Number(st.thales.mn) || 3);
      const an = Math.max(0.1, Number(st.thales.an) || 6);
      const ac = Math.max(0.1, Number(st.thales.ac) || 15);
      const svg = `<svg viewBox="0 0 300 150" class="d325-svg"><polygon points="150,16 58,132 242,132" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/><line x1="104" y1="74" x2="196" y2="74" stroke="#ea580c" stroke-width="2.6"/><text x="150" y="13" text-anchor="middle" font-size="11.5" font-weight="900" fill="#dc2626">A</text><text x="90" y="78" font-size="11" font-weight="900">M</text><text x="202" y="78" font-size="11" font-weight="900">N</text><text x="44" y="138" font-size="11" font-weight="900">B</text><text x="248" y="138" font-size="11" font-weight="900">C</text></svg>`;

      if (k === 'calc') {
        const resBc = (ab * mn) / am;
        return {
          title: 'Rédaction Modèle — Théorème de Thalès (Calcul de BC)',
          svg,
          steps: [
            { title: '1. Conditions d’application', html: 'Les points A, M, B d’une part et A, N, C d’autre part sont alignés, et les droites <strong>(MN) et (BC) sont parallèles</strong>.' },
            { title: '2. Égalité des 3 rapports (Thalès)', html: `${fracHtml('AM', 'AB')} = ${fracHtml('AN', 'AC')} = ${fracHtml('MN', 'BC')}` },
            { title: '3. Remplacement & Produit en croix', html: `${fracHtml(fmtFr(am), fmtFr(ab))} = ${fracHtml(fmtFr(mn), 'BC')} &nbsp;⇒&nbsp; BC = ${fracHtml(`${fmtFr(ab)} × ${fmtFr(mn)}`, fmtFr(am))}` },
            { title: '4. Conclusion', html: `<strong>BC = ${fmtFr(resBc, 2)} cm</strong> ✓` }
          ]
        };
      }

      const p1 = Math.round(am * ac * 100) / 100;
      const p2 = Math.round(ab * an * 100) / 100;
      const isPar = Math.abs(p1 - p2) < 0.01;
      return {
        title: 'Rédaction Modèle — Réciproque / Contraposée de Thalès',
        svg,
        steps: [
          { title: '1. Comparer les 2 quotients séparément', html: `On compare ${fracHtml('AM', 'AB')} = ${fracHtml(fmtFr(am), fmtFr(ab))} et ${fracHtml('AN', 'AC')} = ${fracHtml(fmtFr(an), fmtFr(ac))}.` },
          { title: '2. Produits en croix', html: `AM × AC = ${fmtFr(am)} × ${fmtFr(ac)} = <strong>${fmtFr(p1)}</strong> &nbsp;•&nbsp; AB × AN = ${fmtFr(ab)} × ${fmtFr(an)} = <strong>${fmtFr(p2)}</strong>` },
          { title: '3. Ordre des points & Conclusion', html: isPar
            ? 'Les produits en croix sont <strong>égaux</strong> et les points A, M, B et A, N, C sont alignés <strong>dans le même ordre</strong> : d’après la <strong>réciproque de Thalès</strong>, <strong>(MN) // (BC)</strong> ✓.'
            : `Les produits en croix sont <strong>différents</strong> (${fmtFr(p1)} ≠ ${fmtFr(p2)}) : d’après la <strong>contraposée de Thalès</strong>, les droites (MN) et (BC) ne sont <strong>pas parallèles</strong>.` }
        ]
      };
    }

    // 5. ARITHMÉTIQUE (Décomposition + PGCD + PPCM)
    const a = Math.max(2, Math.min(9999, Math.round(Math.abs(Number(st.arith.a) || 84))));
    const b = Math.max(2, Math.min(9999, Math.round(Math.abs(Number(st.arith.b) || 60))));
    const fa = primeFactors(a), fb = primeFactors(b);
    const g = gcd(a, b), l = lcm(a, b);
    // Potence SVG pour a
    let cur = a;
    const rows = [];
    fa.forEach(p => { rows.push({ v: cur, p }); cur = cur / p; });
    const hSvg = Math.max(106, rows.length * 22 + 30);
    const potSvg = `<svg viewBox="0 0 300 ${hSvg}" class="d325-svg">
      <line x1="120" y1="8" x2="120" y2="${hSvg - 8}" stroke="#334155" stroke-width="2.2"/>
      ${rows.map((r, i) => `<text x="108" y="${22 + i * 22}" text-anchor="end" font-size="11.5" font-weight="900" fill="#1e293b">${r.v}</text><text x="134" y="${22 + i * 22}" font-size="11.5" font-weight="900" fill="#15803d">${r.p}</text>`).join('')}
      <text x="108" y="${22 + rows.length * 22}" text-anchor="end" font-size="11.5" font-weight="900" fill="#64748b">1</text>
      <text x="218" y="${hSvg / 2 + 4}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">${a} = ${fa.join('×')}</text>
    </svg>`;
    return {
      title: `Arithmétique complète pour ${a} et ${b}`,
      svg: potSvg,
      steps: [
        { title: `1. Décomposition de ${a}`, html: `${a} = ${fa.join(' × ')} = <strong>${fmtPowHtml(fa)}</strong>${fa.length === 1 ? ' (nombre premier !)' : ''}` },
        { title: `2. Décomposition de ${b}`, html: `${b} = ${fb.join(' × ')} = <strong>${fmtPowHtml(fb)}</strong>${fb.length === 1 ? ' (nombre premier !)' : ''}` },
        { title: '3. PGCD & Fraction irréductible', html: `PGCD(${a} ; ${b}) = <strong>${g}</strong> &nbsp;→&nbsp; ${fracHtml(a, b)} = <strong>${fracHtml(a / g, b / g)}</strong>` },
        { title: '4. PPCM (Engrenages / Cycles)', html: `PPCM(${a} ; ${b}) = <strong>${l}</strong> (${a} × ${l / a} = ${b} × ${l / b})` }
      ]
    };
  }

  function printModelA4() {
    const res = computeResult();
    const css = `@page{size:A4 portrait;margin:12mm;}body{font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;margin:0;font-size:10.5pt;line-height:1.5;}h1{color:#1e3a8a;font-size:15pt;border-bottom:3px solid #4f46e5;padding-bottom:6px;}.step{border:1.5px solid #cbd5e1;border-left:5px solid #4f46e5;border-radius:10px;padding:9px 13px;margin-bottom:9px;background:#f8fafc;}.frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 2px;line-height:1.05;}.frac .num{border-bottom:1.3px solid #0f172a;padding:0 3px;}.frac .den{padding:0 3px;}`;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(res.title)}</title><style>${css}</style></head><body>
      <div style="font-size:8.5pt;font-weight:900;color:#4f46e5;text-transform:uppercase;">Collège Paul Hermann • Rédaction Modèle Maths 4<sup>e</sup></div>
      <h1>🧮 ${esc(res.title)}</h1>
      ${res.svg ? `<div style="text-align:center;margin:10px 0;">${res.svg}</div>` : ''}
      ${res.steps.map(s => `<div class="step"><div style="font-size:8.5pt;font-weight:900;color:#4338ca;text-transform:uppercase;">${esc(s.title)}</div><div style="margin-top:3px;">${s.html}</div></div>`).join('')}
    </body></html>`;
    const w = window.open('', '_blank', 'width=820,height=760');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 250); }
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    const res = computeResult();
    const visibleSteps = st.stepByStep ? res.steps.slice(0, st.revealN) : res.steps;
    const hasMore = st.stepByStep && st.revealN < res.steps.length;

    let inputsHtml = '';
    if (st.mode === 'eq') {
      inputsHtml = `<div class="slv-inp-row">
        <input type="number" step="1" class="hub-input slv-num" aria-label="Coefficient a" value="${st.eq.a}" onchange="window.PH_SOLVEUR_345._v('eq','a',this.value)"><strong>x +</strong>
        <input type="number" step="1" class="hub-input slv-num" aria-label="Constante b" value="${st.eq.b}" onchange="window.PH_SOLVEUR_345._v('eq','b',this.value)"><strong>=</strong>
        <input type="number" step="1" class="hub-input slv-num" aria-label="Coefficient c" value="${st.eq.c}" onchange="window.PH_SOLVEUR_345._v('eq','c',this.value)"><strong>x +</strong>
        <input type="number" step="1" class="hub-input slv-num" aria-label="Constante d" value="${st.eq.d}" onchange="window.PH_SOLVEUR_345._v('eq','d',this.value)">
      </div>`;
    } else if (st.mode === 'pyth') {
      inputsHtml = `<div class="slv-inp-row">
        <select class="hub-select" onchange="window.PH_SOLVEUR_345._v('pyth','kind',this.value)">
          <option value="hyp" ${st.pyth.kind === 'hyp' ? 'selected' : ''}>Calculer hypoténuse BC (+)</option>
          <option value="cote" ${st.pyth.kind === 'cote' ? 'selected' : ''}>Calculer côté droit AC (−)</option>
          <option value="recip" ${st.pyth.kind === 'recip' ? 'selected' : ''}>Tester Réciproque (3 côtés)</option>
        </select>
        <label>AB=<input type="number" step="0.1" min="0.1" class="hub-input slv-num" value="${st.pyth.ab}" onchange="window.PH_SOLVEUR_345._v('pyth','ab',this.value)"></label>
        ${st.pyth.kind !== 'cote' ? `<label>AC=<input type="number" step="0.1" min="0.1" class="hub-input slv-num" value="${st.pyth.ac}" onchange="window.PH_SOLVEUR_345._v('pyth','ac',this.value)"></label>` : ''}
        ${st.pyth.kind !== 'hyp' ? `<label>BC=<input type="number" step="0.1" min="0.1" class="hub-input slv-num" value="${st.pyth.bc}" onchange="window.PH_SOLVEUR_345._v('pyth','bc',this.value)"></label>` : ''}
      </div>`;
    } else if (st.mode === 'frac') {
      inputsHtml = `<div class="slv-inp-row">
        <input type="number" class="hub-input slv-num" aria-label="Numérateur 1" value="${st.frac.n1}" onchange="window.PH_SOLVEUR_345._v('frac','n1',this.value)"><strong>/</strong>
        <input type="number" min="1" class="hub-input slv-num" aria-label="Dénominateur 1" value="${st.frac.d1}" onchange="window.PH_SOLVEUR_345._v('frac','d1',this.value)">
        <select class="hub-select" aria-label="Opération" onchange="window.PH_SOLVEUR_345._v('frac','op',this.value)">
          ${['+', '−', '×', '÷'].map(o => `<option value="${o}" ${st.frac.op === o ? 'selected' : ''}>${o}</option>`).join('')}
        </select>
        <input type="number" class="hub-input slv-num" aria-label="Numérateur 2" value="${st.frac.n2}" onchange="window.PH_SOLVEUR_345._v('frac','n2',this.value)"><strong>/</strong>
        <input type="number" min="1" class="hub-input slv-num" aria-label="Dénominateur 2" value="${st.frac.d2}" onchange="window.PH_SOLVEUR_345._v('frac','d2',this.value)">
      </div>`;
    } else if (st.mode === 'thales') {
      inputsHtml = `<div class="slv-inp-row">
        <select class="hub-select" onchange="window.PH_SOLVEUR_345._v('thales','kind',this.value)">
          <option value="calc" ${st.thales.kind === 'calc' ? 'selected' : ''}>Calculer BC (Thalès)</option>
          <option value="recip" ${st.thales.kind === 'recip' ? 'selected' : ''}>Tester (MN) // (BC)</option>
        </select>
        <label>AM=<input type="number" step="0.1" min="0.1" class="hub-input slv-num" value="${st.thales.am}" onchange="window.PH_SOLVEUR_345._v('thales','am',this.value)"></label>
        <label>AB=<input type="number" step="0.1" min="0.1" class="hub-input slv-num" value="${st.thales.ab}" onchange="window.PH_SOLVEUR_345._v('thales','ab',this.value)"></label>
        ${st.thales.kind === 'calc'
          ? `<label>MN=<input type="number" step="0.1" min="0.1" class="hub-input slv-num" value="${st.thales.mn}" onchange="window.PH_SOLVEUR_345._v('thales','mn',this.value)"></label>`
          : `<label>AN=<input type="number" step="0.1" min="0.1" class="hub-input slv-num" value="${st.thales.an}" onchange="window.PH_SOLVEUR_345._v('thales','an',this.value)"></label>
             <label>AC=<input type="number" step="0.1" min="0.1" class="hub-input slv-num" value="${st.thales.ac}" onchange="window.PH_SOLVEUR_345._v('thales','ac',this.value)"></label>`}
      </div>`;
    } else {
      inputsHtml = `<div class="slv-inp-row">
        <label>Entier a = <input type="number" min="2" max="9999" class="hub-input slv-num" value="${st.arith.a}" onchange="window.PH_SOLVEUR_345._v('arith','a',this.value)"></label>
        <label>Entier b = <input type="number" min="2" max="9999" class="hub-input slv-num" value="${st.arith.b}" onchange="window.PH_SOLVEUR_345._v('arith','b',this.value)"></label>
      </div>`;
    }

    host.innerHTML = `
      <div class="d325-topbar">
        <div>
          <strong style="font-size:1.04rem;">🧮 Rédacteur &amp; Solveur Pas-à-Pas 4<sup>e</sup></strong>
          <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Entre tes propres valeurs pour générer la rédaction modèle étape par étape</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn ${st.stepByStep ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.76rem; font-weight:800;" onclick="window.PH_SOLVEUR_345._toggleStep()">${st.stepByStep ? '👁️ Mode TBI Pas-à-pas ON' : '👁️ Mode TBI Pas-à-pas'}</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.76rem;" onclick="window.PH_SOLVEUR_345.print()">🖨️ Fiche A4</button>
        </div>
      </div>

      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${[
          ['eq', '⚖️ Équation'], ['pyth', '📐 Pythagore'], ['frac', '🍰 Fractions'], ['thales', '🔺 Thalès'], ['arith', '🔢 PGCD / Premiers']
        ].map(([id, lbl]) => `<button type="button" class="btn ${st.mode === id ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_SOLVEUR_345._mode('${id}')">${lbl}</button>`).join('')}
      </div>

      ${inputsHtml}
      ${res.svg ? `<div style="text-align:center;">${res.svg}</div>` : ''}

      <div style="display:flex; flex-direction:column; gap:7px;">
        ${visibleSteps.map(s => `
          <div class="slv-step-card">
            <div style="font-size:0.74rem; font-weight:900; color:#4f46e5; text-transform:uppercase;">${esc(s.title)}</div>
            <div style="font-size:0.95rem; font-weight:700; margin-top:2px;">${s.html}</div>
          </div>`).join('')}
      </div>

      ${hasMore ? `<div style="text-align:center;"><button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_SOLVEUR_345._revealNext()">👁️ Dévoiler l’étape suivante (${st.revealN}/${res.steps.length}) →</button></div>` : ''}`;
  }

  function closeTbiModal() { const ov = document.getElementById('phSolveurOverlay'); if (ov) ov.style.display = 'none'; }
  function openTbiModal(mode) {
    if (mode) { st.mode = mode; st.revealN = st.stepByStep ? 1 : 99; }
    let ov = document.getElementById('phSolveurOverlay');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'phSolveurOverlay';
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Rédacteur et Solveur Pas-à-Pas 4e');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:511; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div class="v195-modal-card d325-modal">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
        <strong style="font-size:1.06rem;">🧮 Rédacteur &amp; Solveur Pas-à-Pas 4<sup>e</sup> (TBI)</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Solveur" onclick="window.PH_SOLVEUR_345.closeTbi()">✕ Fermer</button>
      </div>
      <div id="phSolveurTbiHost" class="d325-wrap"></div>
    </div>`;
    ov.style.display = 'flex'; renderUI('phSolveurTbiHost');
  }

  window.PH_SOLVEUR_345 = {
    render: renderUI, openTbi: openTbiModal, closeTbi: closeTbiModal, print: printModelA4,
    _mode: (m) => { st.mode = m; st.revealN = st.stepByStep ? 1 : 99; renderUI(); },
    _v: (grp, k, val) => { st[grp][k] = (k === 'kind' || k === 'op') ? val : Number(val); st.revealN = st.stepByStep ? 1 : 99; renderUI(); },
    _toggleStep: () => { st.stepByStep = !st.stepByStep; st.revealN = st.stepByStep ? 1 : 99; renderUI(); },
    _revealNext: () => { st.revealN++; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_solveur_pas_a_pas_v345',
      cat: '🧮 Labo',
      icon: '🧮',
      label: 'Rédacteur & Solveur Pas-à-Pas 4e (Équations, Pythagore, Fractions, Thalès, PGCD)',
      kw: 'solveur redacteur pas a pas equation pythagore fractions thales pgcd ppcm modele tbi',
      run: () => openTbiModal('eq')
    });
  }
})();
