/* ==========================================================================
 * CHAPITRE 19 : MODÈLES EN BARRES — ÉGALITÉS & RÉSOLUTION (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, sqrt, xVar, calcLine, fmtFr, randInt, pick, shuffle, renderBarModel } = window.MathTools;

  // SVG : Diagramme en barres générique (total en haut + N cases en bas)
  function svgMultiBar({ topLabel, parts, caption = '' }) {
    // parts = [{ label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb', unknown: false }, ...]
    const W = 340, padX = 12, topY = 12, barH = 30, gap = 6;
    const usableW = W - 2 * padX;
    const totalFlex = parts.reduce((s, p) => s + (p.flex || 1), 0);
    let x = padX;
    let bottomCells = '';
    parts.forEach(p => {
      const w = ((p.flex || 1) / totalFlex) * usableW;
      const fill = p.unknown ? '#ffffff' : (p.color || '#dcfce7');
      const stroke = p.stroke || '#16a34a';
      const dash = p.unknown ? 'stroke-dasharray="5,3"' : '';
      bottomCells += `<rect x="${x.toFixed(1)}" y="${topY + barH + gap}" width="${w.toFixed(1)}" height="${barH}" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash}/>`;
      bottomCells += `<text x="${(x + w / 2).toFixed(1)}" y="${topY + barH + gap + 19}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${p.unknown ? '#4338ca' : '#0f172a'}">${p.label}</text>`;
      x += w;
    });
    const topUnknown = topLabel.includes('?');
    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} 92" width="${W}" height="92" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Modèle en barres'}">
          <rect x="${padX}" y="${topY}" width="${usableW}" height="${barH}" rx="5" fill="${topUnknown ? '#ffffff' : '#e0e7ff'}" stroke="#4f46e5" stroke-width="2.1" ${topUnknown ? 'stroke-dasharray="5,3"' : ''}/>
          <text x="${W / 2}" y="${topY + 19}" text-anchor="middle" font-size="12" font-weight="800" fill="${topUnknown ? '#4338ca' : '#312e81'}">${topLabel}</text>
          ${bottomCells}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  // SVG : Diagramme en barres de comparaison (2 ou 3 lignes empilées + accolade de total à droite)
  function svgCompareBars({ rows, totalLabel = '', caption = '' }) {
    // rows = [{ name: 'Jade', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }] }, ...]
    const W = 370, leftX = 76, barW = 210, rowH = 28, rowGap = 10, startY = 14;
    const maxFlex = Math.max(...rows.map(r => r.segs.reduce((s, sg) => s + (sg.flex || 1), 0)));
    const H = startY + rows.length * (rowH + rowGap) + 8;
    let body = '';
    rows.forEach((r, idx) => {
      const y = startY + idx * (rowH + rowGap);
      body += `<text x="${leftX - 8}" y="${y + 18}" text-anchor="end" font-size="11.5" font-weight="800" fill="#1e293b">${r.name}</text>`;
      let x = leftX;
      r.segs.forEach(sg => {
        const w = ((sg.flex || 1) / maxFlex) * barW;
        body += `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${rowH}" rx="4" fill="${sg.color || '#dbeafe'}" stroke="${sg.stroke || '#2563eb'}" stroke-width="1.8"/>`;
        body += `<text x="${(x + w / 2).toFixed(1)}" y="${y + 18}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">${sg.label}</text>`;
        x += w;
      });
    });
    if (totalLabel) {
      const bx = leftX + barW + 12;
      const y1 = startY + 2;
      const y2 = startY + rows.length * (rowH + rowGap) - rowGap - 2;
      const ym = (y1 + y2) / 2;
      body += `<path d="M ${bx},${y1} L ${bx + 8},${y1} L ${bx + 8},${y2} L ${bx},${y2}" fill="none" stroke="#0f172a" stroke-width="1.8"/>`;
      body += `<text x="${bx + 14}" y="${ym + 4}" text-anchor="start" font-size="11.5" font-weight="800" fill="#dc2626">${totalLabel}</text>`;
    }
    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption || 'Diagramme de comparaison'}">
          ${body}
        </svg>
        ${caption ? `<div class="svg-caption">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'modeles-en-barres',
    tag: 'Chapitre 19',
    title: 'Modèles en barres',
    fullTitle: 'Chapitre 19 : Modèles en barres — Égalités & Résolution de problèmes',
    description: '2 feuilles • 12 exercices avec schémas SVG : Passage Égalité ↔ Diagramme (additif, multiplicatif, Pythagore) & Résolution de problèmes (comparaison, ratios, équations).',
    pronoteChapter: 'Modélisation — Schémas en barres, égalités et résolution de problèmes',
    hasBarModels: true,
    buildMethodSummary(notionsArr) {
      const lines = ["• Modèle en barres additif : le total est placé dans la barre du haut, les parties dans la barre du bas. Chercher le haut → addition ; chercher une partie en bas → soustraction."];
      if (notionsArr.some(n => n.toLowerCase().includes('multiplicatif') || n.toLowerCase().includes('parts'))) {
        lines.push("• Modèle multiplicatif (parts égales) : si n parts égales valent T, alors 1 part = T ÷ n.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('mixte') || n.toLowerCase().includes('équation'))) {
        lines.push("• Modèle mixte (ax + b = c) : on enlève d'abord la partie fixe (soustraction), puis on divise par le nombre de parts égales.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('comparaison'))) {
        lines.push("• Modèle de comparaison : on aligne les barres à gauche, on retire l'écart fixe au total, puis on divise par le nombre de parts égales.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>➕ 1. Modèle additif (Tout / Parties)</h3>
          <p style="margin:0;">En <strong>haut</strong> : le <strong>total</strong>. En <strong>bas</strong> : les <strong>parties</strong>.</p>
          ${renderBarModel({
            top: { label: 'Total (Tout)' },
            left: { label: 'Partie 1' },
            right: { label: 'Partie 2' },
            note: 'On cherche le haut → Addition (+) • On cherche en bas → Soustraction (−).'
          })}
          <div class="method-example"><strong>💡 Exemple :</strong> Un livre a 120 pages, Léa en lit 45. Il reste 120 − 45 = <strong>75 pages</strong>.</div>
        </div>

        <div class="method-card">
          <h3>✖️ 2. Modèle multiplicatif (Parts égales)</h3>
          <p style="margin:0;">Lorsque plusieurs cases sont <strong>identiques</strong> (même lettre ${xVar()} ou même « 1 part ») :</p>
          <div class="method-formula">4 × ${xVar()} = 28 &nbsp;⇒&nbsp; ${xVar()} = 28 ÷ 4 = 7</div>
          <div class="method-example"><strong>💡 Exemple :</strong> 5 paquets identiques pèsent 350 g au total → 1 paquet pèse 350 ÷ 5 = <strong>70 g</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🎯 3. Modèle mixte (Équation ax + b = c)</h3>
          <p style="margin:0;">On retire d'abord la partie fixe au total, puis on divise par le nombre de parts égales :</p>
          <div class="method-example"><strong>💡 Exemple (3${xVar()} + 5 = 26) :</strong><br>1. Retirer la partie fixe : 26 − 5 = <strong>21</strong> (pour 3 parts).<br>2. Diviser par 3 : ${xVar()} = 21 ÷ 3 = <strong>7</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📐 4. Passerelle vers Pythagore &amp; Ratios</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Pythagore :</strong> en haut <strong>Hypoténuse²</strong>, en bas <strong>Côté 1²</strong> et <strong>Côté 2²</strong>.</li>
            <li><strong>Ratio a : b :</strong> <strong>a + b parts égales</strong>, 1 part = Total ÷ (a + b).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple (Ratio 3 : 5 pour 40 billes) :</strong> 3 + 5 = 8 parts → 1 part = 40 ÷ 8 = 5 billes → <strong>15 billes</strong> et <strong>25 billes</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashBarAddSub() {
        const a = randInt(12, 35), b = randInt(14, 42), tot = a + b;
        if (Math.random() < 0.5) {
          return {
            category: 'Modèle en barres (additif)',
            question: `Dans un diagramme en barres, les deux cases du bas valent <strong>${a}</strong> et <strong>${b}</strong>.<br>Combien vaut la barre du haut ?`,
            answer: String(tot),
            detail: `On cherche le total : ${a} + ${b} = ${tot}.`
          };
        }
        return {
          category: 'Modèle en barres (soustractif)',
          question: `Dans un diagramme en barres, le total en haut vaut <strong>${tot}</strong> et une partie en bas vaut <strong>${a}</strong>.<br>Combien vaut l'autre partie ?`,
          answer: String(b),
          detail: `On cherche une partie : ${tot} − ${a} = ${b}.`
        };
      },
      function flashBarEq() {
        const k = pick([2, 3, 4, 5]), x = randInt(3, 9), b = randInt(2, 12), tot = k * x + b;
        return {
          category: 'Modèle mixte (ax + b = c)',
          question: `Un total de <strong>${tot}</strong> est formé de <strong>${k} parts égales (${xVar()})</strong> et d'une partie fixe de <strong>${b}</strong>.<br>Combien vaut <strong>1 part (${xVar()})</strong> ?`,
          answer: `${xVar()} = ${x}`,
          detail: `1) ${tot} − ${b} = ${k * x} • 2) ${k * x} ÷ ${k} = ${x}.`
        };
      },
      function flashBarMult() {
        const k = pick([3, 4, 5, 6]), u = randInt(4, 12);
        return {
          category: 'Modèle en parts égales',
          question: `<strong>${k} parts égales</strong> représentent un total de <strong>${k * u} €</strong>.<br>Quelle est la valeur d'<strong>1 seule part</strong> ?`,
          answer: `${u} €`,
          detail: `${k * u} ÷ ${k} = ${u} €.`
        };
      },
      function flashBarDouble() {
        const u = randInt(5, 16), tot = 3 * u;
        return {
          category: 'Problème « double » par les barres',
          question: `Léo a le <strong>double</strong> des billes de Jade. Ensemble, ils ont <strong>${tot} billes</strong>.<br>Combien de billes a Jade ?`,
          answer: `${u} billes`,
          detail: `Jade = 1 part, Léo = 2 parts → 3 parts = ${tot} → 1 part = ${tot} ÷ 3 = ${u}.`
        };
      }
      ,
      function flashBarRatio() {
        const a = pick([2, 3]), b = pick([3, 5]);
        const u = randInt(3, 8), tot = (a + b) * u;
        return {
          category: 'Barres & Ratio',
          question: `On partage <strong>${tot} €</strong> dans le ratio <strong>${a} : ${b}</strong>.<br>Combien vaut <strong>1 part</strong> ?`,
          answer: `${u} €`,
          detail: `${a} + ${b} = ${a + b} parts égales → 1 part = ${tot} ÷ ${a + b} = ${u} €.`
        };
      },
      function flashBarPyth() {
        const findHyp = Math.random() < 0.5;
        return {
          category: 'Barres & Pythagore',
          question: findHyp
            ? `Dans un modèle en barres de Pythagore, on connaît les deux cases du <strong>bas</strong> (9 et 16).<br>Que vaut la case du <strong>haut</strong> (Hypoténuse²) ?`
            : `Dans un modèle en barres de Pythagore, la barre du <strong>haut</strong> vaut 100 et une case du <strong>bas</strong> vaut 36.<br>Que vaut l'autre case du bas ?`,
          answer: findHyp ? '25' : '64',
          detail: findHyp ? `On additionne : 9 + 16 = 25 (soit Hyp = 5).` : `On soustrait : 100 − 36 = 64 (soit Côté = 8).`
        };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : PASSAGE ÉGALITÉ ↔ DIAGRAMME EN BARRES
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Passage Égalité ↔ Diagramme en barres',
        exercises: [
          {
            num: 1, title: 'Lire un diagramme additif : Addition ou Soustraction ?', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Modèle en barres additif', 'Addition ou soustraction'],
            hint: `• Case <strong>? en haut</strong> (on cherche le total) → <strong>Addition (+)</strong>.<br>• Case <strong>? en bas</strong> (on cherche une partie) → <strong>Soustraction (−)</strong>.`,
            statement: `<p>Observe les 2 diagrammes en barres ci-dessous, écris l'égalité correspondante puis calcule la valeur manquante :</p>
              <div class="svg-row">
                ${svgMultiBar({ topLabel: 'Total = ?', parts: [{ label: '28', flex: 28, color: '#dcfce7', stroke: '#16a34a' }, { label: '17', flex: 17, color: '#fef3c7', stroke: '#d97706' }], caption: 'Diagramme A' })}
                ${svgMultiBar({ topLabel: '63', parts: [{ label: '25', flex: 25, color: '#dcfce7', stroke: '#16a34a' }, { label: '?', flex: 38, unknown: true, stroke: '#4338ca' }], caption: 'Diagramme B' })}
              </div>`,
            items: [
              { badge: 'Diag. A', html: calcLine('Total', '28 + 17', '45') },
              { badge: 'Diag. B', html: calcLine('Partie', '63 − 25', '38') }
            ],
            generate() {
              const a1 = randInt(15, 45), b1 = randInt(12, 38), t1 = a1 + b1;
              const a2 = randInt(14, 35), b2 = randInt(18, 46), t2 = a2 + b2;
              return {
                statement: `<p>Observe les 2 diagrammes en barres ci-dessous, écris l'égalité correspondante puis calcule la valeur manquante :</p>
                  <div class="svg-row">
                    ${svgMultiBar({ topLabel: 'Total = ?', parts: [{ label: String(a1), flex: a1, color: '#dcfce7', stroke: '#16a34a' }, { label: String(b1), flex: b1, color: '#fef3c7', stroke: '#d97706' }], caption: 'Diagramme A' })}
                    ${svgMultiBar({ topLabel: String(t2), parts: [{ label: String(a2), flex: a2, color: '#dcfce7', stroke: '#16a34a' }, { label: '?', flex: b2, unknown: true, stroke: '#4338ca' }], caption: 'Diagramme B' })}
                  </div>`,
                items: [
                  { badge: 'Diag. A', html: calcLine('Total', `${a1} + ${b1}`, String(t1)) },
                  { badge: 'Diag. B', html: calcLine('Partie', `${t2} − ${a2}`, String(b2)) }
                ]
              };
            }
          },
          {
            num: 2, title: 'Passer d’une égalité au diagramme en barres (et inversement)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Passage égalité ↔ diagramme', 'Résolution additive'],
            hint: `Dans une égalité du type <strong>A + B = C</strong>, c'est toujours <strong>C</strong> (la somme) qui va dans la barre du <strong>haut</strong> !`,
            statement: `<p>Pour chacune des 4 égalités, trace mentalement (ou au brouillon) le diagramme en barres correspondant, puis trouve le nombre inconnu :</p>
              <ol>
                <li><strong>${xVar()} + 14 = 32</strong></li>
                <li><strong>27 + ${xVar('y')} = 50</strong></li>
                <li><strong>${xVar('a')} − 18 = 25</strong> <em>(Attention : qui est le plus grand nombre ?)</em></li>
                <li><strong>60 − ${xVar('b')} = 23</strong></li>
              </ol>`,
            items: [
              { badge: '1. x + 14 = 32', html: `Haut : 32 • Bas : ${xVar()} et 14 → ${calcLine(xVar(), '32 − 14', '18')}` },
              { badge: '2. 27 + y = 50', html: `Haut : 50 • Bas : 27 et ${xVar('y')} → ${calcLine(xVar('y'), '50 − 27', '23')}` },
              { badge: '3. a − 18 = 25', html: `Haut : ${xVar('a')} • Bas : 18 et 25 → ${calcLine(xVar('a'), '25 + 18', '43')}` },
              { badge: '4. 60 − b = 23', html: `Haut : 60 • Bas : ${xVar('b')} et 23 → ${calcLine(xVar('b'), '60 − 23', '37')}` }
            ],
            generate() {
              const x1 = randInt(11, 28), b1 = randInt(9, 22), c1 = x1 + b1;
              const y2 = randInt(12, 30), a2 = randInt(15, 29), c2 = y2 + a2;
              const b3 = randInt(12, 26), c3 = randInt(14, 32), a3 = b3 + c3;
              const b4 = randInt(13, 35), c4 = randInt(15, 28), t4 = b4 + c4;
              return {
                statement: `<p>Pour chacune des 4 égalités, représente le diagramme en barres puis trouve le nombre inconnu :</p>
                  <ol>
                    <li><strong>${xVar()} + ${b1} = ${c1}</strong></li>
                    <li><strong>${a2} + ${xVar('y')} = ${c2}</strong></li>
                    <li><strong>${xVar('a')} − ${b3} = ${c3}</strong></li>
                    <li><strong>${t4} − ${xVar('b')} = ${c4}</strong></li>
                  </ol>`,
                items: [
                  { badge: '1', html: `Haut : ${c1} → ${calcLine(xVar(), `${c1} − ${b1}`, String(x1))}` },
                  { badge: '2', html: `Haut : ${c2} → ${calcLine(xVar('y'), `${c2} − ${a2}`, String(y2))}` },
                  { badge: '3', html: `Haut : ${xVar('a')} → ${calcLine(xVar('a'), `${c3} + ${b3}`, String(a3))}` },
                  { badge: '4', html: `Haut : ${t4} → ${calcLine(xVar('b'), `${t4} − ${c4}`, String(b4))}` }
                ]
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Addition ou soustraction ?)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Modèle en barres additif'],
            hint: `Dans <strong>${xVar()} + 17 = 42</strong>, le total est <strong>42</strong> : ${xVar()} est une partie, il doit donc être <strong>plus petit que 42</strong> !`,
            statement: `<p>Pour résoudre l'égalité <strong>${xVar()} + 17 = 42</strong>, Dylan voit le signe « + » et calcule : ${xVar()} = 42 + 17 = <strong>59</strong>.</p>
              <ol>
                <li>Explique pourquoi le résultat de Dylan est impossible.</li>
                <li>Dessine le bon diagramme en barres et calcule la vraie valeur de ${xVar()}.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Dylan', response: `Si ${xVar()} = 59, alors 59 + 17 = 76 ≠ 42 ! Le total est <strong>42</strong> (en haut) : comme on cherche une <strong>partie</strong> en bas, il faut faire une <strong>soustraction</strong>.` },
              {
                title: 'Question 2 — Diagramme & Vraie valeur',
                calc: calcLine(xVar(), '42 − 17', '25'),
                response: `La vraie valeur est <strong>${xVar()} = 25</strong> (vérif : 25 + 17 = 42 ✓).`,
                barModel: { top: { label: '42' }, left: { label: 'x = 25', solved: true }, right: { label: '17' }, ratio: 25/42, note: 'On soustrait 17 au total 42.' }
              }
            ]
          },
          {
            num: 4, title: 'Modèle multiplicatif : Parts égales (ax = c)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Modèle multiplicatif (parts égales)', 'Passage égalité ↔ diagramme'],
            hint: `Compte combien de cases identiques ${xVar()} forment la barre du bas, puis <strong>divise</strong> le total par ce nombre de parts !`,
            statement: `<p>Observe le diagramme en barres ci-dessous :</p>
              <div class="svg-row">
                ${svgMultiBar({ topLabel: '36 €', parts: [
                  { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' }
                ], caption: '4 parts égales pour un total de 36 €' })}
              </div>
              <ol>
                <li>Écris l'égalité qui traduit ce diagramme en barres.</li>
                <li>Calcule la valeur d'une part ${xVar()}.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Égalité correspondante', calc: `<div class="pyth-redac"><div class="pyth-eq">4 × ${xVar()} = 36 &nbsp;(ou 4${xVar()} = 36)</div></div>`, response: `Les 4 parts égales forment un total de 36 € : <strong>4${xVar()} = 36</strong>.` },
              { title: 'Question 2 — Valeur d’une part', calc: calcLine(xVar(), frac('36', '4'), '9 €'), response: `Chaque part vaut <strong>9 €</strong>.` }
            ],
            generate() {
              const k = pick([3, 4, 5, 6]), u = randInt(4, 15), tot = k * u;
              const parts = Array.from({ length: k }, () => ({ label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' }));
              return {
                statement: `<p>Observe le diagramme en barres ci-dessous :</p>
                  <div class="svg-row">${svgMultiBar({ topLabel: `${tot} €`, parts, caption: `${k} parts égales pour un total de ${tot} €` })}</div>
                  <ol>
                    <li>Écris l'égalité qui traduit ce diagramme en barres.</li>
                    <li>Calcule la valeur d'une part ${xVar()}.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Égalité', calc: `<div class="pyth-redac"><div class="pyth-eq">${k}${xVar()} = ${tot}</div></div>`, response: `L'égalité est <strong>${k}${xVar()} = ${tot}</strong>.` },
                  { title: 'Question 2 — Valeur d’une part', calc: calcLine(xVar(), frac(String(tot), String(k)), `${u} €`), response: `Chaque part vaut <strong>${u} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 5, title: 'Modèle mixte : Parts égales + Partie fixe (ax + b = c)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Modèle mixte', 'Équation ax + b = c'],
            hint: `1) Retire d'abord la partie fixe (<strong>5</strong>) au total (<strong>26</strong>).<br>2) Divise ce qui reste par le nombre de parts égales (<strong>3</strong>) !`,
            statement: `<p>Observe ce diagramme en barres :</p>
              <div class="svg-row">
                ${svgMultiBar({ topLabel: '26', parts: [
                  { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: '5', flex: 0.9, color: '#fef3c7', stroke: '#d97706' }
                ], caption: 'Diagramme mixte' })}
              </div>
              <ol>
                <li>Écris l'égalité traduisant ce diagramme.</li>
                <li>Calcule la valeur de <strong>3${xVar()}</strong>, puis celle de <strong>${xVar()}</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Égalité correspondante', calc: `<div class="pyth-redac"><div class="pyth-eq">3${xVar()} + 5 = 26</div></div>`, response: `Le diagramme traduit l'équation <strong>3${xVar()} + 5 = 26</strong>.` },
              { title: 'Question 2 — Résolution en 2 étapes', calc: `${calcLine(`3${xVar()}`, '26 − 5', '21')}<div style="margin-top:6px;">${calcLine(xVar(), frac('21', '3'), '7')}</div>`, response: `On trouve <strong>${xVar()} = 7</strong> (vérif : 3 × 7 + 5 = 21 + 5 = 26 ✓).` }
            ],
            generate() {
              const k = pick([2, 3, 4]), x = randInt(4, 12), b = randInt(3, 14), tot = k * x + b;
              const parts = [
                ...Array.from({ length: k }, () => ({ label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' })),
                { label: String(b), flex: 0.9, color: '#fef3c7', stroke: '#d97706' }
              ];
              return {
                hint: `1) Retire la partie fixe (<strong>${b}</strong>) au total (<strong>${tot}</strong>).<br>2) Divise par <strong>${k}</strong> !`,
                statement: `<p>Observe ce diagramme en barres :</p>
                  <div class="svg-row">${svgMultiBar({ topLabel: String(tot), parts, caption: 'Diagramme mixte' })}</div>
                  <ol>
                    <li>Écris l'égalité traduisant ce diagramme.</li>
                    <li>Calcule la valeur de <strong>${k}${xVar()}</strong>, puis celle de <strong>${xVar()}</strong>.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Égalité', calc: `<div class="pyth-redac"><div class="pyth-eq">${k}${xVar()} + ${b} = ${tot}</div></div>`, response: `L'égalité est <strong>${k}${xVar()} + ${b} = ${tot}</strong>.` },
                  { title: 'Question 2 — Résolution', calc: `${calcLine(`${k}${xVar()}`, `${tot} − ${b}`, String(k * x))}<div style="margin-top:6px;">${calcLine(xVar(), frac(String(k * x), String(k)), String(x))}</div>`, response: `On obtient <strong>${xVar()} = ${x}</strong>.` }
                ]
              };
            }
          },
          {
            num: 6, title: 'Passerelle Pythagore : Placer les carrés dans les barres', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Passerelle Pythagore', 'Passage égalité ↔ diagramme'],
            hint: `Dans un triangle rectangle, c'est toujours le <strong>carré de l'hypoténuse</strong> (le plus grand côté) qui va dans la barre du <strong>haut</strong> !`,
            statement: `<p>Dans un triangle rectangle, les carrés des longueurs vérifient l'égalité <strong>BC² = AB² + AC²</strong>.</p>
              <ol>
                <li><strong>Cas 1 :</strong> AB² = 25 et AC² = 144. Place ces nombres dans un diagramme en barres et calcule <strong>BC²</strong>.</li>
                <li><strong>Cas 2 :</strong> BC² = 169 et AB² = 25. Place ces nombres dans un diagramme en barres et calcule <strong>AC²</strong>.</li>
              </ol>`,
            steps: [
              {
                title: 'Cas 1 — On cherche BC² (en haut → Addition)',
                calc: calcLine('BC²', '25 + 144', '169'),
                response: `BC² = <strong>169</strong> (donc BC = ${sqrt('169')} = 13).`,
                barModel: { top: { label: 'BC² = 169', solved: true }, left: { label: 'AB² = 25' }, right: { label: 'AC² = 144' }, ratio: 0.3, note: 'On additionne les deux cases du bas.' }
              },
              {
                title: 'Cas 2 — On cherche AC² (en bas → Soustraction)',
                calc: calcLine('AC²', '169 − 25', '144'),
                response: `AC² = <strong>144</strong> (donc AC = ${sqrt('144')} = 12).`,
                barModel: { top: { label: 'BC² = 169' }, left: { label: 'AB² = 25' }, right: { label: 'AC² = 144', solved: true }, ratio: 0.3, note: 'On soustrait la partie connue au total du haut.' }
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : RÉSOLUTION DE PROBLÈMES PAR LES MODÈLES EN BARRES
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Résolution de problèmes par les modèles en barres',
        exercises: [
          {
            num: 7, title: 'Problème de comparaison (« de plus / de moins »)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Modèle de comparaison', 'Résolution de problème'],
            hint: `Si tu retires l'écart de <strong>14 €</strong> au total de <strong>70 €</strong>, les deux barres restantes sont <strong>exactement égales</strong> !`,
            statement: `<p>Inès et Maël réunissent leurs économies : ensemble, ils ont <strong>70 €</strong>. On sait qu'Inès a <strong>14 € de plus</strong> que Maël.</p>
              <div class="svg-row">
                ${svgCompareBars({
                  rows: [
                    { name: 'Maël', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }] },
                    { name: 'Inès', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }, { label: '+ 14 €', flex: 0.55, color: '#fef3c7', stroke: '#d97706' }] }
                  ],
                  totalLabel: '70 €',
                  caption: 'Schéma en barres de comparaison'
                })}
              </div>
              <p>Quelle somme possède chacun d'eux ?</p>`,
            steps: [
              { title: 'Étape 1 — Retirer l’écart fixe (14 €)', calc: calcLine('2 parts égales', '70 − 14', '56 €'), response: `Sans les 14 € d'écart, les 2 parts égales représentent <strong>56 €</strong>.` },
              { title: 'Étape 2 — Part de Maël, puis part d’Inès', calc: `${calcLine('Maël', frac('56', '2'), '28 €')} &nbsp; ${calcLine('Inès', '28 + 14', '42 €')}`, response: `Maël a <strong>28 €</strong> et Inès a <strong>42 €</strong> (vérif : 28 + 42 = 70 € ✓).` }
            ],
            generate() {
              const m = randInt(16, 40), diff = pick([8, 10, 12, 14, 16, 18]), tot = 2 * m + diff;
              return {
                hint: `Retire d'abord l'écart de <strong>${diff} €</strong> au total (<strong>${tot} €</strong>), puis divise par 2 !`,
                statement: `<p>Inès et Maël réunissent leurs économies : ensemble, ils ont <strong>${tot} €</strong>. On sait qu'Inès a <strong>${diff} € de plus</strong> que Maël.</p>
                  <div class="svg-row">
                    ${svgCompareBars({
                      rows: [
                        { name: 'Maël', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }] },
                        { name: 'Inès', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }, { label: `+ ${diff} €`, flex: 0.55, color: '#fef3c7', stroke: '#d97706' }] }
                      ],
                      totalLabel: `${tot} €`,
                      caption: 'Schéma en barres de comparaison'
                    })}
                  </div>
                  <p>Quelle somme possède chacun d'eux ?</p>`,
                steps: [
                  { title: `Étape 1 — Retirer l’écart (${diff} €)`, calc: calcLine('2 parts', `${tot} − ${diff}`, `${2 * m} €`), response: `Les 2 parts égales valent <strong>${2 * m} €</strong>.` },
                  { title: 'Étape 2 — Somme de chacun', calc: `${calcLine('Maël', frac(String(2 * m), '2'), `${m} €`)} &nbsp; ${calcLine('Inès', `${m} + ${diff}`, `${m + diff} €`)}`, response: `Maël a <strong>${m} €</strong> et Inès a <strong>${m + diff} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 8, title: 'Problème « triple » par les barres (Cartes Pokémon)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Modèle multiplicatif (parts égales)', 'Résolution de problème'],
            hint: `Si Jade a <strong>1 part</strong> et Léo a <strong>3 parts</strong> (le triple), combien de parts égales y a-t-il au total ?`,
            statement: `<p>Léo possède <strong>3 fois plus</strong> de cartes Pokémon que Jade. Ensemble, ils ont <strong>64 cartes</strong>.</p>
              <div class="svg-row">
                ${svgCompareBars({
                  rows: [
                    { name: 'Jade', segs: [{ label: '1 part', flex: 1, color: '#dcfce7', stroke: '#16a34a' }] },
                    { name: 'Léo', segs: [
                      { label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                      { label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                      { label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }
                    ] }
                  ],
                  totalLabel: '64 cartes',
                  caption: '1 part + 3 parts = 4 parts égales'
                })}
              </div>
              <p>Combien de cartes possède chacun d'eux ?</p>`,
            steps: [
              { title: 'Étape 1 — Valeur d’1 part (Jade)', calc: calcLine('1 part', frac('64', '1 + 3') + ' = ' + frac('64', '4'), '16 cartes'), response: `Jade possède <strong>16 cartes</strong>.` },
              { title: 'Étape 2 — Cartes de Léo (3 parts)', calc: calcLine('Léo', '3 × 16', '48 cartes'), response: `Léo possède <strong>48 cartes</strong> (vérif : 16 + 48 = 64 ✓).` }
            ],
            generate() {
              const mult = pick([2, 3, 4]), u = randInt(7, 20), tot = (mult + 1) * u;
              const leoSegs = Array.from({ length: mult }, () => ({ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }));
              return {
                statement: `<p>Léo possède <strong>${mult} fois plus</strong> de cartes Pokémon que Jade. Ensemble, ils ont <strong>${tot} cartes</strong>.</p>
                  <div class="svg-row">
                    ${svgCompareBars({
                      rows: [
                        { name: 'Jade', segs: [{ label: '1 part', flex: 1, color: '#dcfce7', stroke: '#16a34a' }] },
                        { name: 'Léo', segs: leoSegs }
                      ],
                      totalLabel: `${tot} cartes`,
                      caption: `1 + ${mult} = ${mult + 1} parts égales`
                    })}
                  </div>
                  <p>Combien de cartes possède chacun d'eux ?</p>`,
                steps: [
                  { title: 'Étape 1 — Valeur d’1 part (Jade)', calc: calcLine('Jade', frac(String(tot), String(mult + 1)), `${u} cartes`), response: `Jade a <strong>${u} cartes</strong>.` },
                  { title: `Étape 2 — Léo (${mult} parts)`, calc: calcLine('Léo', `${mult} × ${u}`, `${mult * u} cartes`), response: `Léo a <strong>${mult * u} cartes</strong>.` }
                ]
              };
            }
          },
          {
            num: 9, title: 'Double + Écart : Modéliser une équation par les barres', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Modèle de comparaison', 'Lien avec les équations'],
            hint: `1) Retire la partie fixe (<strong>7 €</strong>) au total (<strong>43 €</strong>).<br>2) Il reste <strong>3 parts égales</strong> (1 pour le tee-shirt + 2 pour le sweat) !`,
            statement: `<p>Pour un sweat et un tee-shirt, Sofia paie <strong>43 €</strong> au total. Le sweat coûte <strong>le double du tee-shirt, plus 7 €</strong>.</p>
              <div class="svg-row">
                ${svgCompareBars({
                  rows: [
                    { name: 'Tee-shirt', segs: [{ label: 'x', flex: 1, color: '#dcfce7', stroke: '#16a34a' }] },
                    { name: 'Sweat', segs: [
                      { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                      { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                      { label: '+ 7 €', flex: 0.7, color: '#fef3c7', stroke: '#d97706' }
                    ] }
                  ],
                  totalLabel: '43 €',
                  caption: 'Modèle en barres (3x + 7 = 43)'
                })}
              </div>
              <ol>
                <li>Quelle équation correspond à ce diagramme ?</li>
                <li>Calcule le prix du tee-shirt, puis celui du sweat.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Équation', calc: `<div class="pyth-redac"><div class="pyth-eq">${xVar()} + (2${xVar()} + 7) = 43 &nbsp;⇒&nbsp; 3${xVar()} + 7 = 43</div></div>`, response: `L'équation est <strong>3${xVar()} + 7 = 43</strong>.` },
              { title: 'Question 2 — Résolution par les barres', calc: `${calcLine('3 parts', '43 − 7', '36 €')} &nbsp; ${calcLine('Tee-shirt (x)', frac('36', '3'), '12 €')}<div style="margin-top:6px;">${calcLine('Sweat', '2 × 12 + 7', '31 €')}</div>`, response: `Le tee-shirt coûte <strong>12 €</strong> et le sweat coûte <strong>31 €</strong> (vérif : 12 + 31 = 43 € ✓).` }
            ],
            generate() {
              const x = randInt(9, 18), b = pick([5, 6, 7, 8, 9]), tot = 3 * x + b;
              return {
                statement: `<p>Pour un sweat et un tee-shirt, Sofia paie <strong>${tot} €</strong> au total. Le sweat coûte <strong>le double du tee-shirt, plus ${b} €</strong>.</p>
                  <div class="svg-row">
                    ${svgCompareBars({
                      rows: [
                        { name: 'Tee-shirt', segs: [{ label: 'x', flex: 1, color: '#dcfce7', stroke: '#16a34a' }] },
                        { name: 'Sweat', segs: [
                          { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                          { label: 'x', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                          { label: `+ ${b} €`, flex: 0.7, color: '#fef3c7', stroke: '#d97706' }
                        ] }
                      ],
                      totalLabel: `${tot} €`,
                      caption: `Modèle en barres (3x + ${b} = ${tot})`
                    })}
                  </div>
                  <ol>
                    <li>Quelle équation correspond à ce diagramme ?</li>
                    <li>Calcule le prix du tee-shirt, puis celui du sweat.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Équation', calc: `<div class="pyth-redac"><div class="pyth-eq">3${xVar()} + ${b} = ${tot}</div></div>`, response: `L'équation est <strong>3${xVar()} + ${b} = ${tot}</strong>.` },
                  { title: 'Question 2 — Prix des deux articles', calc: `${calcLine('Tee-shirt', frac(`${tot} − ${b}`, '3'), `${x} €`)} &nbsp; ${calcLine('Sweat', `2 × ${x} + ${b}`, `${2 * x + b} €`)}`, response: `Tee-shirt : <strong>${x} €</strong> ; Sweat : <strong>${2 * x + b} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 10, title: 'Passerelle Ratios : Partager 56 € dans le ratio 3 : 5', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Partage proportionnel (ratio)', 'Modèle en parts égales'],
            hint: `Dessine <strong>3 parts</strong> pour Chloé et <strong>5 parts</strong> pour Rayan : cela fait <strong>8 parts égales</strong> pour 56 € !`,
            statement: `<p>Chloé et Rayan se partagent un gain de <strong>56 €</strong> dans le <strong>ratio 3 : 5</strong> (3 parts pour Chloé, 5 parts pour Rayan).</p>
              <div class="svg-row">
                ${svgMultiBar({ topLabel: '56 € (8 parts égales)', parts: [
                  { label: 'C', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'C', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'C', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'R', flex: 1, color: '#dcfce7', stroke: '#16a34a' },
                  { label: 'R', flex: 1, color: '#dcfce7', stroke: '#16a34a' },
                  { label: 'R', flex: 1, color: '#dcfce7', stroke: '#16a34a' },
                  { label: 'R', flex: 1, color: '#dcfce7', stroke: '#16a34a' },
                  { label: 'R', flex: 1, color: '#dcfce7', stroke: '#16a34a' }
                ], caption: 'Ratio 3 : 5' })}
              </div>
              <p>Combien reçoit chacun d'eux ?</p>`,
            steps: [
              { title: 'Étape 1 — Valeur d’1 part', calc: calcLine('1 part', frac('56', '3 + 5') + ' = ' + frac('56', '8'), '7 €'), response: `Une part vaut <strong>7 €</strong>.` },
              { title: 'Étape 2 — Part de chacun', calc: `${calcLine('Chloé', '3 × 7', '21 €')} &nbsp; ${calcLine('Rayan', '5 × 7', '35 €')}`, response: `Chloé reçoit <strong>21 €</strong> et Rayan reçoit <strong>35 €</strong> (vérif : 21 + 35 = 56 € ✓).` }
            ],
            generate() {
              const a = pick([2, 3, 4]), b = pick([3, 5, 7]);
              const u = randInt(4, 9), tot = (a + b) * u;
              const partsArr = [
                ...Array.from({ length: a }, () => ({ label: 'C', flex: 1, color: '#dbeafe', stroke: '#2563eb' })),
                ...Array.from({ length: b }, () => ({ label: 'R', flex: 1, color: '#dcfce7', stroke: '#16a34a' }))
              ];
              return {
                hint: `Dessine <strong>${a} parts</strong> pour Chloé et <strong>${b} parts</strong> pour Rayan : cela fait <strong>${a + b} parts égales</strong> pour ${tot} € !`,
                statement: `<p>Chloé et Rayan se partagent un gain de <strong>${tot} €</strong> dans le <strong>ratio ${a} : ${b}</strong> (${a} parts pour Chloé, ${b} parts pour Rayan).</p>
                  <div class="svg-row">${svgMultiBar({ topLabel: `${tot} € (${a + b} parts égales)`, parts: partsArr, caption: `Ratio ${a} : ${b}` })}</div>
                  <p>Combien reçoit chacun d'eux ?</p>`,
                steps: [
                  { title: 'Étape 1 — Valeur d’1 part', calc: calcLine('1 part', `${frac(String(tot), `${a} + ${b}`)} = ${frac(String(tot), String(a + b))}`, `${u} €`), response: `Une part vaut <strong>${u} €</strong>.` },
                  { title: 'Étape 2 — Part de chacun', calc: `${calcLine('Chloé', `${a} × ${u}`, `${a * u} €`)} &nbsp; ${calcLine('Rayan', `${b} × ${u}`, `${b * u} €`)}`, response: `Chloé reçoit <strong>${a * u} €</strong> et Rayan reçoit <strong>${b * u} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 11, title: 'Le Magasin de Sport (Problème à étapes)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Problème à étapes', 'Modèle mixte'],
            hint: `Le total de <strong>135 €</strong> est composé d'<strong>1 ballon à 27 €</strong> et de <strong>4 maillots identiques</strong>.`,
            statement: `<p>Pour équiper son équipe, un entraîneur dépense <strong>135 €</strong> au magasin de sport. Il achète <strong>1 ballon à 27 €</strong> et <strong>4 maillots identiques</strong>.</p>
              <div class="svg-row">
                ${svgMultiBar({ topLabel: 'Budget total : 135 €', parts: [
                  { label: 'Ballon : 27 €', flex: 1.3, color: '#fef3c7', stroke: '#d97706' },
                  { label: 'M', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'M', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'M', flex: 1, color: '#dbeafe', stroke: '#2563eb' },
                  { label: 'M', flex: 1, color: '#dbeafe', stroke: '#2563eb' }
                ], caption: 'Schéma du panier d’achats' })}
              </div>
              <p>Quel est le prix d'<strong>un seul maillot</strong> ?</p>`,
            steps: [
              { title: 'Étape 1 — Prix des 4 maillots', calc: calcLine('4 maillots', '135 − 27', '108 €'), response: `Les 4 maillots coûtent <strong>108 €</strong> au total.` },
              { title: 'Étape 2 — Prix d’un maillot', calc: calcLine('1 maillot', frac('108', '4'), '27 €'), response: `Un maillot coûte <strong>27 €</strong>.` }
            ],
            generate() {
              const nb = pick([3, 4, 5]), pMaillot = pick([18, 22, 25, 27, 30]), pBallon = pick([20, 24, 27, 32]);
              const tot = pBallon + nb * pMaillot;
              const partsArr = [
                { label: `Ballon : ${pBallon} €`, flex: 1.3, color: '#fef3c7', stroke: '#d97706' },
                ...Array.from({ length: nb }, () => ({ label: 'M', flex: 1, color: '#dbeafe', stroke: '#2563eb' }))
              ];
              return {
                hint: `Le total de <strong>${tot} €</strong> est composé d'<strong>1 ballon à ${pBallon} €</strong> et de <strong>${nb} maillots identiques</strong>.`,
                statement: `<p>Pour équiper son équipe, un entraîneur dépense <strong>${tot} €</strong> au magasin de sport. Il achète <strong>1 ballon à ${pBallon} €</strong> et <strong>${nb} maillots identiques</strong>.</p>
                  <div class="svg-row">${svgMultiBar({ topLabel: `Budget total : ${tot} €`, parts: partsArr, caption: 'Schéma du panier d’achats' })}</div>
                  <p>Quel est le prix d'<strong>un seul maillot</strong> ?</p>`,
                steps: [
                  { title: `Étape 1 — Prix des ${nb} maillots`, calc: calcLine(`${nb} maillots`, `${tot} − ${pBallon}`, `${nb * pMaillot} €`), response: `Les ${nb} maillots coûtent <strong>${nb * pMaillot} €</strong> au total.` },
                  { title: 'Étape 2 — Prix d’un maillot', calc: calcLine('1 maillot', frac(String(nb * pMaillot), String(nb)), `${pMaillot} €`), response: `Un maillot coûte <strong>${pMaillot} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Défi : Trois amis au triathlon (3 barres)', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Modèle en barres à 3 lignes'],
            hint: `Retire d'abord les <strong>5 km</strong> de plus de Yanis au total de <strong>45 km</strong> : il te reste <strong>1 + 2 + 2 = 5 parts égales</strong> !`,
            statement: `<p>Trois amis s'entraînent en course à pied et parcourent ensemble <strong>45 km</strong> cette semaine :</p>
              <ul>
                <li><strong>Aïcha</strong> parcourt une certaine distance (1 part) ;</li>
                <li><strong>Kylian</strong> parcourt <strong>le double</strong> d'Aïcha ;</li>
                <li><strong>Yanis</strong> parcourt <strong>5 km de plus que Kylian</strong>.</li>
              </ul>
              <div class="svg-row">
                ${svgCompareBars({
                  rows: [
                    { name: 'Aïcha', segs: [{ label: '1 part', flex: 1, color: '#dcfce7', stroke: '#16a34a' }] },
                    { name: 'Kylian', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }, { label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }] },
                    { name: 'Yanis', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }, { label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }, { label: '+ 5 km', flex: 0.7, color: '#fef3c7', stroke: '#d97706' }] }
                  ],
                  totalLabel: '45 km',
                  caption: 'Schéma à 3 barres (5 parts + 5 km = 45 km)'
                })}
              </div>
              <p>Quelle distance a parcourue chacun des trois amis ?</p>`,
            steps: [
              { title: 'Étape 1 — Retirer la partie fixe (5 km)', calc: calcLine('5 parts égales', '45 − 5', '40 km'), response: `Les 5 parts égales représentent <strong>40 km</strong>.` },
              { title: 'Étape 2 — Distance de chacun', calc: `${calcLine('Aïcha (1 part)', frac('40', '5'), '8 km')} &nbsp; ${calcLine('Kylian (2 parts)', '2 × 8', '16 km')}<div style="margin-top:6px;">${calcLine('Yanis', '16 + 5', '21 km')}</div>`, response: `Aïcha : <strong>8 km</strong> • Kylian : <strong>16 km</strong> • Yanis : <strong>21 km</strong> (vérif : 8 + 16 + 21 = 45 km ✓).` }
            ],
            generate() {
              const a = pick([6, 7, 8, 9, 10]), extra = pick([4, 5, 6, 8]);
              const k = 2 * a, y = k + extra, tot = a + k + y;
              return {
                hint: `Retire d'abord les <strong>${extra} km</strong> de plus de Yanis au total de <strong>${tot} km</strong> : il te reste <strong>1 + 2 + 2 = 5 parts égales</strong> !`,
                statement: `<p>Trois amis s'entraînent en course à pied et parcourent ensemble <strong>${tot} km</strong> cette semaine :</p>
                  <ul>
                    <li><strong>Aïcha</strong> parcourt une certaine distance (1 part) ;</li>
                    <li><strong>Kylian</strong> parcourt <strong>le double</strong> d'Aïcha ;</li>
                    <li><strong>Yanis</strong> parcourt <strong>${extra} km de plus que Kylian</strong>.</li>
                  </ul>
                  <div class="svg-row">
                    ${svgCompareBars({
                      rows: [
                        { name: 'Aïcha', segs: [{ label: '1 part', flex: 1, color: '#dcfce7', stroke: '#16a34a' }] },
                        { name: 'Kylian', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }, { label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }] },
                        { name: 'Yanis', segs: [{ label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }, { label: '1 part', flex: 1, color: '#dbeafe', stroke: '#2563eb' }, { label: `+ ${extra} km`, flex: 0.7, color: '#fef3c7', stroke: '#d97706' }] }
                      ],
                      totalLabel: `${tot} km`,
                      caption: `Schéma à 3 barres (5 parts + ${extra} km = ${tot} km)`
                    })}
                  </div>
                  <p>Quelle distance a parcourue chacun des trois amis ?</p>`,
                steps: [
                  { title: `Étape 1 — Retirer la partie fixe (${extra} km)`, calc: calcLine('5 parts égales', `${tot} − ${extra}`, `${5 * a} km`), response: `Les 5 parts égales représentent <strong>${5 * a} km</strong>.` },
                  { title: 'Étape 2 — Distance de chacun', calc: `${calcLine('Aïcha (1 part)', frac(String(5 * a), '5'), `${a} km`)} &nbsp; ${calcLine('Kylian (2 parts)', `2 × ${a}`, `${k} km`)}<div style="margin-top:6px;">${calcLine('Yanis', `${k} + ${extra}`, `${y} km`)}</div>`, response: `Aïcha : <strong>${a} km</strong> • Kylian : <strong>${k} km</strong> • Yanis : <strong>${y} km</strong> (vérif : ${a} + ${k} + ${y} = ${tot} km ✓).` }
                ]
              };
            }
          }
        ]
      }
    ]
  });
})();
