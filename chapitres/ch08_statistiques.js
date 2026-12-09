/* ==========================================================================
 * CHAPITRE 8 : STATISTIQUES (4e — Collège Paul Hermann)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick, shuffle } = window.MathTools;

  // Générateur SVG de diagramme en bâtons propre et lisible
  function svgBarChart({ labels, values, yMax, title = '', yUnit = '' }) {
    const W = 310, H = 175, padL = 34, padR = 14, padT = 20, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxV = yMax || Math.max(...values, 1);
    const n = labels.length;
    const stepX = plotW / n;
    const barW = Math.min(28, stepX * 0.54);

    let gridLines = '';
    const ticks = 4;
    for (let i = 0; i <= ticks; i++) {
      const val = Math.round((maxV * i) / ticks);
      const y = padT + plotH - (plotH * i) / ticks;
      gridLines += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
      gridLines += `<text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="#64748b">${val}</text>`;
    }

    let bars = '';
    values.forEach((v, i) => {
      const h = (v / maxV) * plotH;
      const cx = padL + stepX * i + stepX / 2;
      const x = cx - barW / 2;
      const y = padT + plotH - h;
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="#4f46e5"/>`;
      bars += `<text x="${cx.toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#1e293b">${v}</text>`;
      bars += `<text x="${cx.toFixed(1)}" y="${H - 14}" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${labels[i]}</text>`;
    });

    return `
      <div class="svg-box">
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title || 'Diagramme en bâtons'}">
          ${gridLines}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#1e293b" stroke-width="1.8"/>
          <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#1e293b" stroke-width="1.8"/>
          ${bars}
          ${yUnit ? `<text x="${padL + 2}" y="12" font-size="9.5" font-weight="800" fill="#475569">${yUnit}</text>` : ''}
        </svg>
        ${title ? `<div class="svg-caption">${title}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'statistiques',
    tag: 'Chapitre 8',
    title: 'Statistiques',
    fullTitle: 'Chapitre 8 : Statistiques',
    description: '4 feuilles • 24 exercices : Effectifs, Fréquences, Diagrammes, Moyenne pondérée, Médiane, Étendue & Comparaison de séries.',
    pronoteChapter: 'Organisation et gestion de données — Statistiques',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Fréquence : f = effectif de la valeur ÷ effectif total (comprise entre 0 et 1, ou entre 0 % et 100 %)."];
      if (notionsArr.some(n => n.toLowerCase().includes('moyenne'))) {
        lines.push("• Moyenne pondérée : somme des (valeur × effectif) divisée par l'effectif total.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('médiane'))) {
        lines.push("• Médiane : après avoir rangé la série dans l'ordre croissant, c'est la valeur qui partage la série en deux groupes de même effectif.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('étendue'))) {
        lines.push("• Étendue : Étendue = valeur maximale − valeur minimale (mesure la dispersion).");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>📊 1. Effectifs &amp; Fréquences</h3>
          <p style="margin:0;">L'<strong>effectif total</strong> <em>N</em> est la somme de tous les effectifs.</p>
          <div class="method-formula">
            <div>Fréquence = ${frac('effectif de la valeur', 'effectif total')}</div>
            <div style="margin-top:6px;">Fréquence en % = Fréquence × 100</div>
          </div>
          <div class="method-example"><strong>💡 Exemple :</strong> Sur 25 élèves, 6 jouent au foot :<br>Fréquence = ${frac('6', '25')} = <strong>0,24</strong>, soit 0,24 × 100 = <strong>24 %</strong>.</div>
          <p style="margin:0; font-size:0.86rem; color:var(--text-secondary);">La somme de toutes les fréquences vaut toujours <strong>1</strong> (soit <strong>100 %</strong>).</p>
        </div>

        <div class="method-card">
          <h3>➗ 2. Moyenne simple &amp; Moyenne pondérée</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Moyenne simple :</strong> somme des valeurs ÷ nombre de valeurs.</li>
            <li><strong>Moyenne pondérée :</strong> somme des <em>(valeur × effectif)</em> ÷ <strong>effectif total</strong>.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• <strong>Simple (10 ; 14 ; 12) :</strong> ${frac('10 + 14 + 12', '3')} = <strong>12</strong>.<br>• <strong>Pondérée (trois 10 et deux 15) :</strong> ${frac('3 × 10 + 2 × 15', '3 + 2')} = ${frac('60', '5')} = <strong>12</strong>.</div>
          <div class="method-warn">⚠️ On divise toujours par l'<strong>effectif total</strong>, jamais par le nombre de colonnes !</div>
        </div>

        <div class="method-card">
          <h3>🎯 3. Médiane (Toujours trier d'abord !)</h3>
          <ol style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Ranger</strong> toutes les valeurs dans l'<strong>ordre croissant</strong>.</li>
            <li><strong>Effectif impair :</strong> la valeur exactement au milieu.</li>
            <li><strong>Effectif pair :</strong> la moyenne des deux valeurs centrales.</li>
          </ol>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• <strong>Impair (5 val.) :</strong> 8 ; 11 ; <strong>13</strong> ; 15 ; 18 → Médiane = <strong>13</strong>.<br>• <strong>Pair (4 val.) :</strong> 7 ; <strong>10 ; 14</strong> ; 19 → Médiane = ${frac('10 + 14', '2')} = <strong>12</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📏 4. Étendue &amp; Interprétation</h3>
          <div class="method-formula">Étendue = Valeur maximale − Valeur minimale</div>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Moyenne &amp; Médiane</strong> mesurent le <em>niveau global</em>.</li>
            <li><strong>Étendue</strong> mesure la <em>dispersion</em> (petite étendue = série <strong>régulière / homogène</strong>).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Températures à Saint-Pierre (16 ; 21 ; 25 ; 23 ; 20 °C) :<br>Étendue = 25 − 16 = <strong>9 °C</strong>.</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashFreq() {
        const tot = pick([10, 20, 25, 50]);
        const eff = randInt(2, tot - 2);
        const pct = (eff * 100) / tot;
        return {
          category: 'Fréquence en %',
          question: `Dans une classe de <strong>${tot} élèves</strong>, <strong>${eff}</strong> pratiquent un sport en club.<br>Quelle est la fréquence en <strong>%</strong> ?`,
          answer: `${fmtFr(pct)} %`,
          detail: `${frac(String(eff), String(tot))} × 100 = ${fmtFr(pct)} %`
        };
      },
      function flashRange() {
        const minV = randInt(4, 11);
        const ext = randInt(6, 13);
        const maxV = minV + ext;
        const vals = shuffle([minV, maxV, randInt(minV + 1, maxV - 1), randInt(minV + 1, maxV - 1), randInt(minV + 1, maxV - 1)]);
        return {
          category: 'Étendue',
          question: `Quelle est l'<strong>étendue</strong> de la série :<br><strong>${vals.join(' ; ')}</strong> ?`,
          answer: String(ext),
          detail: `Max − Min = ${maxV} − ${minV} = ${ext}`
        };
      },
      function flashMean() {
        const m = randInt(9, 15);
        const d1 = randInt(1, 3), d2 = randInt(1, 3);
        const vals = shuffle([m - d1, m + d1, m - d2, m + d2]);
        return {
          category: 'Moyenne mentale',
          question: `Calcule la <strong>moyenne</strong> de :<br><strong>${vals.join(' ; ')}</strong>`,
          answer: String(m),
          detail: `${frac(vals.join(' + '), '4')} = ${frac(String(4 * m), '4')} = ${m}`
        };
      },
      function flashMedianOdd() {
        const base = [randInt(5, 8), randInt(9, 11), randInt(12, 14), randInt(15, 17), randInt(18, 20)];
        const shown = shuffle(base);
        return {
          category: 'Médiane (impair)',
          question: `Quelle est la <strong>médiane</strong> de la série :<br><strong>${shown.join(' ; ')}</strong> ?`,
          answer: String(base[2]),
          detail: `Ordre croissant : ${base.join(' ; ')} → la 3ᵉ valeur est ${base[2]}.`
        };
      },
      function flashMedianEven() {
        const a = randInt(6, 9), b = randInt(10, 12), c = b + pick([2, 4]), d = randInt(c + 1, 20);
        const shown = shuffle([a, b, c, d]);
        const med = (b + c) / 2;
        return {
          category: 'Médiane (pair)',
          question: `Quelle est la <strong>médiane</strong> de la série :<br><strong>${shown.join(' ; ')}</strong> ?`,
          answer: fmtFr(med),
          detail: `Ordre croissant : ${a} ; ${b} ; ${c} ; ${d} → (${b} + ${c}) ÷ 2 = ${fmtFr(med)}.`
        };
      }
      ,
      function flashWeightedMean() {
        const cfg = pick([
          { v1: 10, e1: 3, v2: 15, e2: 2, mean: 12 },
          { v1: 8,  e1: 2, v2: 14, e2: 2, mean: 11 },
          { v1: 12, e1: 4, v2: 17, e2: 1, mean: 13 },
          { v1: 10, e1: 2, v2: 16, e2: 4, mean: 14 }
        ]);
        const totE = cfg.e1 + cfg.e2;
        const totV = cfg.v1 * cfg.e1 + cfg.v2 * cfg.e2;
        return {
          category: 'Moyenne pondérée',
          question: `Un élève a <strong>${cfg.e1} fois la note ${cfg.v1}</strong> et <strong>${cfg.e2} fois la note ${cfg.v2}</strong>.<br>Quelle est sa moyenne ?`,
          answer: String(cfg.mean),
          detail: `${frac(`${cfg.e1}×${cfg.v1} + ${cfg.e2}×${cfg.v2}`, `${cfg.e1} + ${cfg.e2}`)} = ${frac(String(totV), String(totE))} = ${cfg.mean}.`
        };
      },
      function flashSpreadsheet() {
        const it = pick([
          { q: `Quelle formule de tableur calcule la <strong>moyenne</strong> des cellules <strong>B2 à G2</strong> ?`, a: '=MOYENNE(B2:G2)', d: 'Toute formule commence par « = ».' },
          { q: `Quelle formule de tableur calcule la <strong>médiane</strong> des cellules <strong>B2 à G2</strong> ?`, a: '=MEDIANE(B2:G2)', d: 'Sans accent dans le tableur : =MEDIANE(B2:G2).' },
          { q: `Quelle formule de tableur calcule l'<strong>étendue</strong> des cellules <strong>B2 à G2</strong> ?`, a: '=MAX(B2:G2)-MIN(B2:G2)', d: 'Étendue = Valeur maximale − Valeur minimale.' },
          { q: `Quelle formule de tableur compte le <strong>nombre de valeurs</strong> (effectif) en <strong>B2 à G2</strong> ?`, a: '=NB(B2:G2)', d: 'La fonction NB compte les cellules numériques (BO 2026).' }
        ]);
        return { category: 'Tableur (BO 2026)', question: it.q, answer: it.a, detail: it.d };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : EFFECTIFS, FRÉQUENCES & DIAGRAMMES
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Effectifs, Fréquences & Diagrammes',
        exercises: [
          {
            num: 1, title: 'Calculer des fréquences (Fraction, Décimal, %)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Effectif total', 'Fréquence en fraction, décimal et pourcentage'],
            hint: `Fréquence = <strong>effectif ÷ effectif total</strong>. Multiplie par 100 pour l'obtenir en pourcentage !`,
            statement: `<p>On a demandé à une classe de <strong>25 élèves</strong> leur moyen de transport pour venir au Collège Paul Hermann :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Transport</th><th>Bus</th><th>Voiture</th><th>À pied</th><th>Vélo / Trottinette</th></tr></thead>
                <tbody><tr><td class="row-label">Effectif</td><td>12</td><td>7</td><td>4</td><td>2</td></tr></tbody>
              </table>
              <p>Calcule la fréquence (en fraction, en écriture décimale puis en %) de chaque moyen de transport.</p>`,
            items: [
              { badge: 'Bus', html: calcLine('f', frac('12', '25'), '0,48 = 48 %') },
              { badge: 'Voiture', html: calcLine('f', frac('7', '25'), '0,28 = 28 %') },
              { badge: 'À pied', html: calcLine('f', frac('4', '25'), '0,16 = 16 %') },
              { badge: 'Vélo', html: calcLine('f', frac('2', '25'), '0,08 = 8 %') }
            ],
            generate() {
              const e1 = randInt(6, 10), e2 = randInt(4, 7), e3 = randInt(2, 5);
              const e4 = 20 - e1 - e2 - e3;
              if (e4 < 1) return this.generate();
              const pct = (v) => `${v * 5} %`;
              const dec = (v) => fmtFr(v / 20);
              return {
                statement: `<p>On a demandé à une classe de <strong>20 élèves</strong> leur moyen de transport pour venir au collège :</p>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Transport</th><th>Bus</th><th>Voiture</th><th>À pied</th><th>Vélo</th></tr></thead>
                    <tbody><tr><td class="row-label">Effectif</td><td>${e1}</td><td>${e2}</td><td>${e3}</td><td>${e4}</td></tr></tbody>
                  </table>
                  <p>Calcule la fréquence (en fraction, décimal et %) de chaque moyen de transport.</p>`,
                items: [
                  { badge: 'Bus', html: calcLine('f', frac(String(e1), '20'), `${dec(e1)} = ${pct(e1)}`) },
                  { badge: 'Voiture', html: calcLine('f', frac(String(e2), '20'), `${dec(e2)} = ${pct(e2)}`) },
                  { badge: 'À pied', html: calcLine('f', frac(String(e3), '20'), `${dec(e3)} = ${pct(e3)}`) },
                  { badge: 'Vélo', html: calcLine('f', frac(String(e4), '20'), `${dec(e4)} = ${pct(e4)}`) }
                ]
              };
            }
          },
          {
            num: 2, title: 'Compléter un tableau d’effectifs et de fréquences', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Effectif total', 'Somme des fréquences égale à 100 %'],
            hint: `La somme des effectifs vaut <strong>50</strong> et la somme des fréquences vaut <strong>100 %</strong>.`,
            statement: `<p>Lors d'une enquête auprès de <strong>50 élèves</strong> sur leur genre de film préféré, retrouve les 4 valeurs manquantes :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Genre</th><th>Action</th><th>Comédie</th><th>Horreur</th><th>Animation</th><th>Total</th></tr></thead>
                <tbody>
                  <tr><td class="row-label">Effectif</td><td>18</td><td>${xVar('a')}</td><td>9</td><td>${xVar('c')}</td><td>50</td></tr>
                  <tr><td class="row-label">Fréquence (%)</td><td>${xVar('b')}</td><td>30 %</td><td>18 %</td><td>${xVar('d')}</td><td>100 %</td></tr>
                </tbody>
              </table>`,
            items: [
              { badge: 'a (Comédie)', html: calcLine('a', '30 % de 50 = 0,30 × 50', '15 élèves') },
              { badge: 'b (Action)', html: calcLine('b', frac('18 × 100', '50'), '36 %') },
              { badge: 'c (Anim.)', html: calcLine('c', '50 − (18 + 15 + 9)', '8 élèves') },
              { badge: 'd (Anim. %)', html: calcLine('d', '100 − (36 + 30 + 18)', '16 %') }
            ],
            generate() {
              const e1 = pick([12, 14, 16, 18]);
              const e2 = pick([10, 12, 15]);
              const e3 = pick([6, 8, 9, 10]);
              const e4 = 50 - e1 - e2 - e3;
              return {
                statement: `<p>Lors d'une enquête auprès de <strong>50 élèves</strong> sur leur genre de film préféré, retrouve les 4 valeurs manquantes :</p>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Genre</th><th>Action</th><th>Comédie</th><th>Horreur</th><th>Animation</th><th>Total</th></tr></thead>
                    <tbody>
                      <tr><td class="row-label">Effectif</td><td>${e1}</td><td>${xVar('a')}</td><td>${e3}</td><td>${xVar('c')}</td><td>50</td></tr>
                      <tr><td class="row-label">Fréquence (%)</td><td>${xVar('b')}</td><td>${e2 * 2} %</td><td>${e3 * 2} %</td><td>${xVar('d')}</td><td>100 %</td></tr>
                    </tbody>
                  </table>`,
                items: [
                  { badge: 'a (Comédie)', html: calcLine('a', `${e2 * 2} % de 50`, `${e2} élèves`) },
                  { badge: 'b (Action)', html: calcLine('b', frac(`${e1} × 100`, '50'), `${e1 * 2} %`) },
                  { badge: 'c (Anim.)', html: calcLine('c', `50 − (${e1} + ${e2} + ${e3})`, `${e4} élèves`) },
                  { badge: 'd (Anim. %)', html: calcLine('d', `${e4} × 2`, `${e4 * 2} %`) }
                ]
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Fréquences impossibles)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Propriétés des fréquences'],
            hint: `Une fréquence est toujours comprise entre <strong>0 et 1</strong> (ou entre <strong>0 % et 100 %</strong>).`,
            statement: `<p>Dans une classe de 24 élèves, 6 élèves portent des lunettes. Deux élèves calculent la fréquence :</p>
              <ul>
                <li><strong>Dylan</strong> écrit : f = ${frac('24', '6')} = <strong>4</strong></li>
                <li><strong>Jade</strong> écrit : f = ${frac('6', '24')} = <strong>0,25 %</strong></li>
              </ul>
              <ol>
                <li>Explique pourquoi les deux résultats sont impossibles ou erronés.</li>
                <li>Donne la bonne fréquence en écriture décimale puis en pourcentage.</li>
              </ol>`,
            steps: [
              {
                title: 'Question 1 — Analyse des 2 erreurs',
                response: `<strong>Dylan</strong> a inversé la fraction : une fréquence ne peut <strong>jamais dépasser 1</strong> !<br><strong>Jade</strong> a trouvé le bon nombre décimal (0,25), mais a oublié de multiplier par 100 avant d'écrire le symbole « % ».`
              },
              {
                title: 'Question 2 — Bonne fréquence',
                calc: calcLine('f', frac('6', '24'), '0,25 = 25 %'),
                response: `La fréquence des élèves portant des lunettes est <strong>0,25</strong>, soit <strong>25 %</strong>.`
              }
            ]
          },
          {
            num: 4, title: 'Lire un diagramme en bâtons', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Lecture graphique', 'Diagramme en bâtons'],
            hint: `La hauteur de chaque bâton donne le <strong>nombre d'élèves</strong> (l'effectif) pour chaque nombre d'écrans.`,
            statement: `<p>Le diagramme ci-dessous indique le nombre d'heures passées devant un écran le week-end par les élèves d'une classe de 4<sup>e</sup> :</p>
              <div class="svg-row">${svgBarChart({ labels: ['1 h', '2 h', '3 h', '4 h', '5 h'], values: [3, 6, 8, 5, 3], yMax: 10, title: "Temps d'écran (en heures)", yUnit: 'Élèves' })}</div>
              <ol>
                <li>Combien d'élèves passent exactement <strong>3 h</strong> devant un écran ?</li>
                <li>Quel est l'<strong>effectif total</strong> de la classe ?</li>
                <li>Combien d'élèves passent <strong>au moins 4 h</strong> devant un écran ?</li>
                <li>Quelle est la fréquence (en %) des élèves qui passent <strong>2 h</strong> devant un écran ?</li>
              </ol>`,
            items: [
              { badge: '1', html: `<span class="ans-value">8 élèves</span>` },
              { badge: '2', html: calcLine('Total', '3 + 6 + 8 + 5 + 3', '25 élèves') },
              { badge: '3', html: calcLine('≥ 4 h', '5 + 3', '8 élèves') },
              { badge: '4', html: calcLine('f (2 h)', `${frac('6', '25')} × 100`, '24 %') }
            ],
            generate() {
              const v1 = randInt(2, 4), v2 = randInt(4, 7), v3 = randInt(5, 8), v4 = randInt(2, 5);
              const v5 = 20 - v1 - v2 - v3 - v4;
              if (v5 < 1 || v5 > 8) return this.generate();
              return {
                statement: `<p>Le diagramme ci-dessous indique le nombre d'heures passées devant un écran le week-end par les élèves d'une classe de 4<sup>e</sup> :</p>
                  <div class="svg-row">${svgBarChart({ labels: ['1 h', '2 h', '3 h', '4 h', '5 h'], values: [v1, v2, v3, v4, v5], yMax: 10, title: "Temps d'écran (en heures)", yUnit: 'Élèves' })}</div>
                  <ol>
                    <li>Combien d'élèves passent exactement <strong>3 h</strong> devant un écran ?</li>
                    <li>Quel est l'<strong>effectif total</strong> de la classe ?</li>
                    <li>Combien d'élèves passent <strong>au moins 4 h</strong> devant un écran ?</li>
                    <li>Quelle est la fréquence (en %) des élèves qui passent <strong>2 h</strong> devant un écran ?</li>
                  </ol>`,
                items: [
                  { badge: '1', html: `<span class="ans-value">${v3} élèves</span>` },
                  { badge: '2', html: calcLine('Total', `${v1} + ${v2} + ${v3} + ${v4} + ${v5}`, '20 élèves') },
                  { badge: '3', html: calcLine('≥ 4 h', `${v4} + ${v5}`, `${v4 + v5} élèves`) },
                  { badge: '4', html: calcLine('f (2 h)', `${frac(String(v2), '20')} × 100`, `${v2 * 5} %`) }
                ]
              };
            }
          },
          {
            num: 5, title: 'Construire un diagramme circulaire (Angles)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Diagramme circulaire', 'Proportionnalité et angles (360°)'],
            hint: `Un disque complet mesure <strong>360°</strong> : utilise un produit en croix (effectif × 360 ÷ total) !`,
            statement: `<p>On veut représenter par un <strong>diagramme circulaire</strong> les loisirs préférés de <strong>60 élèves</strong> : <strong>25</strong> préfèrent le sport, <strong>20</strong> les jeux vidéo et <strong>15</strong> la musique.</p>
              <p>Calcule la mesure de l'angle (en degrés) de chacun des trois secteurs.</p>`,
            steps: [
              { title: 'Angle — Sport (25/60)', calc: calcLine('Angle', frac('25 × 360', '60'), '150°'), response: `Le secteur Sport mesure <strong>150°</strong>.` },
              { title: 'Angle — Jeux vidéo (20/60)', calc: calcLine('Angle', frac('20 × 360', '60'), '120°'), response: `Le secteur Jeux vidéo mesure <strong>120°</strong>.` },
              { title: 'Angle — Musique (15/60) & Vérification', calc: calcLine('Angle', frac('15 × 360', '60'), '90°'), response: `Le secteur Musique mesure <strong>90°</strong> (vérification : 150° + 120° + 90° = 360° ✓).` }
            ]
          },
          {
            num: 6, title: 'Sondage au collège : activités de l’UNSS', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Effectifs et fréquences', 'Problème concret'],
            hint: `Calcule d'abord l'effectif total des inscrits à l'UNSS.`,
            statement: `<p>Au Collège Paul Hermann, les élèves inscrits à l'UNSS se répartissent ainsi : <strong>36</strong> en futsal, <strong>24</strong> en athlétisme, <strong>12</strong> en badminton et <strong>8</strong> en danse.</p>
              <ol>
                <li>Combien d'élèves sont inscrits à l'UNSS au total ?</li>
                <li>Quel pourcentage des inscrits pratique le <strong>futsal</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Effectif total', calc: calcLine('Total', '36 + 24 + 12 + 8', '80 élèves'), response: `Il y a <strong>80 élèves</strong> inscrits à l'UNSS.` },
              { title: 'Question 2 — Pourcentage de futsal', calc: calcLine('Futsal', `${frac('36', '80')} × 100`, '45 %'), response: `<strong>45 %</strong> des inscrits pratiquent le futsal.` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : MOYENNE SIMPLE & MOYENNE PONDÉRÉE
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Moyenne simple & Moyenne pondérée',
        exercises: [
          {
            num: 7, title: 'Calculer une moyenne simple', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Moyenne simple'],
            hint: `Additionne toutes les valeurs de la série puis divise par le <strong>nombre de valeurs</strong>.`,
            statement: `<p>Calcule la moyenne de chacune des trois séries :</p>
              <ol>
                <li><strong>Notes de Bastien :</strong> 11 ; 14 ; 9 ; 16 ; 15</li>
                <li><strong>Points de Sofia (4 matchs) :</strong> 12 ; 18 ; 15 ; 11</li>
                <li><strong>Températures (°C) :</strong> 24 ; 26 ; 25 ; 28 ; 27 ; 26</li>
              </ol>`,
            items: [
              { badge: '1. Bastien', html: calcLine('Moy.', frac('11 + 14 + 9 + 16 + 15', '5'), `${frac('65', '5')} = 13`) },
              { badge: '2. Sofia', html: calcLine('Moy.', frac('12 + 18 + 15 + 11', '4'), `${frac('56', '4')} = 14`) },
              { badge: '3. Météo', html: calcLine('Moy.', frac('156', '6'), '26 °C') }
            ],
            generate() {
              const mkMean = (n, minM, maxM) => {
                const target = randInt(minM, maxM);
                const arr = [];
                let sum = 0;
                for (let i = 0; i < n - 1; i++) {
                  const v = randInt(target - 4, target + 4);
                  arr.push(v); sum += v;
                }
                arr.push(target * n - sum);
                return { arr, sum: target * n, mean: target };
              };
              const s1 = mkMean(5, 10, 15);
              const s2 = mkMean(4, 11, 17);
              const s3 = mkMean(5, 22, 28);
              return {
                statement: `<p>Calcule la moyenne de chacune des trois séries :</p>
                  <ol>
                    <li><strong>Notes de Bastien :</strong> ${s1.arr.join(' ; ')}</li>
                    <li><strong>Points de Sofia (4 matchs) :</strong> ${s2.arr.join(' ; ')}</li>
                    <li><strong>Températures (°C) :</strong> ${s3.arr.join(' ; ')}</li>
                  </ol>`,
                items: [
                  { badge: '1. Bastien', html: calcLine('Moy.', frac(String(s1.sum), '5'), String(s1.mean)) },
                  { badge: '2. Sofia', html: calcLine('Moy.', frac(String(s2.sum), '4'), String(s2.mean)) },
                  { badge: '3. Météo', html: calcLine('Moy.', frac(String(s3.sum), '5'), `${s3.mean} °C`) }
                ]
              };
            }
          },
          {
            num: 8, title: 'Moyenne pondérée à partir d’un tableau', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Moyenne pondérée', 'Effectif total'],
            hint: `1) Calcule l'effectif total.<br>2) Multiplie chaque note par son effectif, additionne tout, puis divise par l'effectif total !`,
            statement: `<p>Voici les notes obtenues par un groupe d'élèves à une interrogation sur 20 :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Note (/20)</th><th>8</th><th>10</th><th>12</th><th>15</th><th>18</th></tr></thead>
                <tbody><tr><td class="row-label">Effectif</td><td>2</td><td>4</td><td>6</td><td>5</td><td>3</td></tr></tbody>
              </table>
              <ol>
                <li>Quel est l'effectif total de ce groupe ?</li>
                <li>Calcule la note moyenne du groupe.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Effectif total', calc: calcLine('N', '2 + 4 + 6 + 5 + 3', '20 élèves'), response: `Le groupe compte <strong>20 élèves</strong>.` },
              {
                title: 'Question 2 — Moyenne pondérée',
                calc: calcLine('Moy.', `${frac('8×2 + 10×4 + 12×6 + 15×5 + 18×3', '20')} = ${frac('16 + 40 + 72 + 75 + 54', '20')} = ${frac('257', '20')}`, '12,85 / 20'),
                response: `La moyenne du groupe est de <strong>12,85 / 20</strong>.`
              }
            ],
            generate() {
              const e1 = randInt(2, 4), e2 = randInt(3, 5), e3 = randInt(4, 6), e4 = randInt(3, 5);
              const e5 = 20 - e1 - e2 - e3 - e4;
              if (e5 < 1) return this.generate();
              const notes = [8, 10, 12, 15, 18];
              const effs = [e1, e2, e3, e4, e5];
              const num = notes.reduce((s, n, i) => s + n * effs[i], 0);
              const mean = fmtFr(num / 20);
              return {
                statement: `<p>Voici les notes obtenues par un groupe d'élèves à une interrogation sur 20 :</p>
                  <table class="math-table">
                    <thead><tr><th class="row-label">Note (/20)</th>${notes.map(n => `<th>${n}</th>`).join('')}</tr></thead>
                    <tbody><tr><td class="row-label">Effectif</td>${effs.map(e => `<td>${e}</td>`).join('')}</tr></tbody>
                  </table>
                  <ol>
                    <li>Quel est l'effectif total de ce groupe ?</li>
                    <li>Calcule la note moyenne du groupe.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Effectif total', calc: calcLine('N', effs.join(' + '), '20 élèves'), response: `Le groupe compte <strong>20 élèves</strong>.` },
                  { title: 'Question 2 — Moyenne pondérée', calc: calcLine('Moy.', `${frac(notes.map((n, i) => `${n}×${effs[i]}`).join(' + '), '20')} = ${frac(String(num), '20')}`, `${mean} / 20`), response: `La moyenne du groupe est de <strong>${mean} / 20</strong>.` }
                ]
              };
            }
          },
          {
            num: 9, title: 'Moyenne avec coefficients (Bulletin de maths)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Moyenne pondérée', 'Coefficients'],
            hint: `Un contrôle coefficient 2 compte comme <strong>2 notes identiques</strong> ! Divise par la <strong>somme des coefficients</strong>.`,
            statement: `<p>Ce trimestre, Chloé a obtenu en mathématiques :</p>
              <ul>
                <li><strong>14 / 20</strong> à un devoir maison (coefficient <strong>1</strong>) ;</li>
                <li><strong>11 / 20</strong> à une interrogation flash (coefficient <strong>1</strong>) ;</li>
                <li><strong>15 / 20</strong> au devoir surveillé (coefficient <strong>2</strong>) ;</li>
                <li><strong>16 / 20</strong> au devoir commun (coefficient <strong>3</strong>).</li>
              </ul>
              <p>Calcule la moyenne trimestrielle de Chloé <em>(arrondir au dixième)</em>.</p>`,
            steps: [
              { title: 'Étape 1 — Somme des coefficients', calc: calcLine('Coeff. total', '1 + 1 + 2 + 3', '7'), response: `La somme des coefficients vaut <strong>7</strong>.` },
              {
                title: 'Étape 2 — Moyenne pondérée',
                calc: calcLine('Moy.', `${frac('14×1 + 11×1 + 15×2 + 16×3', '7')} = ${frac('103', '7')}`, '14,7 / 20', '≈'),
                response: `La moyenne trimestrielle de Chloé est d'environ <strong>14,7 / 20</strong>.`
              }
            ],
            generate() {
              const n1 = randInt(10, 17), n2 = randInt(9, 16), n3 = randInt(10, 18), n4 = randInt(11, 18);
              const num = n1 + n2 + 2 * n3 + 3 * n4;
              const mean = fmtFr(Number((num / 7).toFixed(1)));
              return {
                statement: `<p>Ce trimestre, Chloé a obtenu en mathématiques :</p>
                  <ul>
                    <li><strong>${n1} / 20</strong> à un devoir maison (coeff. <strong>1</strong>) ;</li>
                    <li><strong>${n2} / 20</strong> à une interrogation flash (coeff. <strong>1</strong>) ;</li>
                    <li><strong>${n3} / 20</strong> au devoir surveillé (coeff. <strong>2</strong>) ;</li>
                    <li><strong>${n4} / 20</strong> au devoir commun (coeff. <strong>3</strong>).</li>
                  </ul>
                  <p>Calcule la moyenne trimestrielle de Chloé <em>(arrondir au dixième)</em>.</p>`,
                steps: [
                  { title: 'Étape 1 — Somme des coefficients', calc: calcLine('Coeff. total', '1 + 1 + 2 + 3', '7'), response: `La somme des coefficients vaut <strong>7</strong>.` },
                  { title: 'Étape 2 — Moyenne pondérée', calc: calcLine('Moy.', `${frac(`${n1} + ${n2} + ${n3}×2 + ${n4}×3`, '7')} = ${frac(String(num), '7')}`, `${mean} / 20`, '≈'), response: `La moyenne trimestrielle de Chloé est d'environ <strong>${mean} / 20</strong>.` }
                ]
              };
            }
          },
          {
            num: 10, title: "Cherche l'erreur ! (Piège de la moyenne pondérée)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Moyenne pondérée'],
            hint: `Regarde par quoi Enzo a divisé : y a-t-il seulement <strong>3 élèves</strong> dans ce tableau ?`,
            statement: `<p>Voici le nombre de frères et sœurs des élèves d'un groupe :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Frères / sœurs</th><th>0</th><th>1</th><th>2</th></tr></thead>
                <tbody><tr><td class="row-label">Effectif</td><td>2</td><td>5</td><td>3</td></tr></tbody>
              </table>
              <p>Pour calculer la moyenne, Enzo écrit : ${frac('0 + 1 + 2', '3')} = <strong>1</strong>.</p>
              <ol>
                <li>Explique pourquoi le calcul d'Enzo est faux.</li>
                <li>Calcule la vraie moyenne.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur d’Enzo', response: `Enzo n'a pas tenu compte des <strong>effectifs</strong> (il a fait la moyenne des 3 valeurs possibles comme s'il n'y avait qu'un élève par colonne).` },
              { title: 'Question 2 — Vraie moyenne pondérée', calc: calcLine('Moy.', `${frac('0×2 + 1×5 + 2×3', '2 + 5 + 3')} = ${frac('11', '10')}`, '1,1'), response: `En moyenne, les élèves de ce groupe ont <strong>1,1</strong> frère ou sœur.` }
            ]
          },
          {
            num: 11, title: 'Objectif moyenne : quelle note faut-il au prochain contrôle ?', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Moyenne simple', 'Problème inverse'],
            hint: `Pour avoir <strong>14 de moyenne sur 4 notes</strong>, il faut un total de <strong>4 × 14 = 56 points</strong> !`,
            statement: `<p>Rayan a déjà 3 notes en mathématiques (toutes coefficient 1) : <strong>12</strong>, <strong>15</strong> et <strong>11</strong>.</p>
              <p>Quelle note doit-il obtenir au 4<sup>e</sup> contrôle pour avoir exactement <strong>14 / 20</strong> de moyenne ?</p>`,
            steps: [
              { title: 'Étape 1 — Total de points nécessaire pour 14 de moyenne', calc: calcLine('Total visé', '14 × 4', '56 points'), response: `Il doit accumuler <strong>56 points</strong> sur les 4 contrôles.` },
              { title: 'Étape 2 — Note manquante', calc: calcLine('4ᵉ note', '56 − (12 + 15 + 11) = 56 − 38', '18 / 20'), response: `Rayan doit obtenir <strong>18 / 20</strong> au prochain contrôle.` }
            ],
            generate() {
              const target = randInt(12, 15);
              const n1 = randInt(9, target + 1), n2 = randInt(10, target + 2), n3 = randInt(9, target + 1);
              const need = 4 * target - (n1 + n2 + n3);
              if (need < 8 || need > 20) return this.generate();
              return {
                hint: `Pour avoir <strong>${target} de moyenne sur 4 notes</strong>, il faut un total de <strong>4 × ${target} = ${4 * target} points</strong> !`,
                statement: `<p>Rayan a déjà 3 notes en mathématiques (toutes coefficient 1) : <strong>${n1}</strong>, <strong>${n2}</strong> et <strong>${n3}</strong>.</p>
                  <p>Quelle note doit-il obtenir au 4<sup>e</sup> contrôle pour avoir exactement <strong>${target} / 20</strong> de moyenne ?</p>`,
                steps: [
                  { title: `Étape 1 — Total visé pour ${target} de moyenne`, calc: calcLine('Total visé', `${target} × 4`, `${4 * target} points`), response: `Il doit accumuler <strong>${4 * target} points</strong>.` },
                  { title: 'Étape 2 — Note manquante', calc: calcLine('4ᵉ note', `${4 * target} − (${n1} + ${n2} + ${n3}) = ${4 * target} − ${n1 + n2 + n3}`, `${need} / 20`), response: `Rayan doit obtenir <strong>${need} / 20</strong> au prochain contrôle.` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Effet d’une valeur extrême sur la moyenne', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Sensibilité de la moyenne aux valeurs extrêmes'],
            hint: `Calcule la moyenne des 5 salaires, puis compare-la aux salaires des 4 employés.`,
            statement: `<p>Dans une petite entreprise de 5 personnes, les 4 employés gagnent <strong>1 500 €</strong> chacun et le patron gagne <strong>6 500 €</strong>.</p>
              <ol>
                <li>Calcule le <strong>salaire moyen</strong> dans cette entreprise.</li>
                <li>Ce salaire moyen reflète-t-il bien ce que gagnent la plupart des salariés ? Explique.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Salaire moyen', calc: calcLine('Moy.', `${frac('4 × 1 500 + 6 500', '5')} = ${frac('12 500', '5')}`, '2 500 €'), response: `Le salaire moyen est de <strong>2 500 €</strong>.` },
              { title: 'Question 2 — Esprit critique', response: `<strong>Non</strong> : 4 personnes sur 5 gagnent 1 500 € (bien moins que la moyenne). La <strong>moyenne est très sensible aux valeurs extrêmes</strong> ; ici la <strong>médiane (1 500 €)</strong> est plus représentative.` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : MÉDIANE & ÉTENDUE
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Médiane & Étendue',
        exercises: [
          {
            num: 13, title: 'Calculer l’étendue d’une série', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Étendue d’une série statistique'],
            hint: `Repère bien la <strong>plus grande valeur</strong> et la <strong>plus petite valeur</strong>, puis fais Max − Min !`,
            statement: `<p>Calcule l'étendue de chacune des 4 séries suivantes :</p>
              <ol>
                <li><strong>Série A :</strong> 12 ; 7 ; 18 ; 14 ; 9 ; 15</li>
                <li><strong>Série B :</strong> 25 ; 31 ; 19 ; 28 ; 42 ; 22</li>
                <li><strong>Série C :</strong> 11,5 ; 14,2 ; 8,7 ; 16,5 ; 12,1</li>
                <li><strong>Série D (températures) :</strong> −4 ; 3 ; −7 ; 5 ; 1</li>
              </ol>`,
            items: [
              { badge: 'Série A', html: calcLine('Étendue', '18 − 7', '11') },
              { badge: 'Série B', html: calcLine('Étendue', '42 − 19', '23') },
              { badge: 'Série C', html: calcLine('Étendue', '16,5 − 8,7', '7,8') },
              { badge: 'Série D', html: calcLine('Étendue', '5 − (−7) = 5 + 7', '12 °C') }
            ],
            generate() {
              const mk = (lo, hi) => {
                const a = lo, b = hi, c = randInt(lo + 1, hi - 1), d = randInt(lo + 1, hi - 1), e = randInt(lo + 1, hi - 1);
                return { list: shuffle([a, b, c, d, e]), min: a, max: b, ext: b - a };
              };
              const sA = mk(randInt(4, 8), randInt(15, 20));
              const sB = mk(randInt(14, 20), randInt(36, 48));
              const sC = mk(randInt(50, 70), randInt(110, 140));
              const minD = -randInt(3, 9), maxD = randInt(2, 8);
              const listD = shuffle([minD, maxD, 0, randInt(minD + 1, maxD - 1), randInt(minD + 1, maxD - 1)]);
              return {
                statement: `<p>Calcule l'étendue de chacune des 4 séries suivantes :</p>
                  <ol>
                    <li><strong>Série A :</strong> ${sA.list.join(' ; ')}</li>
                    <li><strong>Série B :</strong> ${sB.list.join(' ; ')}</li>
                    <li><strong>Série C :</strong> ${sC.list.join(' ; ')}</li>
                    <li><strong>Série D (°C) :</strong> ${listD.map(v => v < 0 ? `−${Math.abs(v)}` : v).join(' ; ')}</li>
                  </ol>`,
                items: [
                  { badge: 'Série A', html: calcLine('Étendue', `${sA.max} − ${sA.min}`, String(sA.ext)) },
                  { badge: 'Série B', html: calcLine('Étendue', `${sB.max} − ${sB.min}`, String(sB.ext)) },
                  { badge: 'Série C', html: calcLine('Étendue', `${sC.max} − ${sC.min}`, String(sC.ext)) },
                  { badge: 'Série D', html: calcLine('Étendue', `${maxD} − (−${Math.abs(minD)})`, `${maxD - minD} °C`) }
                ]
              };
            }
          },
          {
            num: 14, title: 'Médiane d’une série (Effectif impair)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Médiane (effectif impair)', 'Ordre croissant'],
            hint: `1) Range les valeurs dans l'<strong>ordre croissant</strong>.<br>2) Pour 5 valeurs → 3<sup>e</sup> valeur ; pour 7 valeurs → 4<sup>e</sup> valeur.`,
            statement: `<p>Détermine la médiane de chaque série :</p>
              <ol>
                <li><strong>Série A (5 valeurs) :</strong> 14 ; 8 ; 17 ; 11 ; 13</li>
                <li><strong>Série B (7 valeurs) :</strong> 20 ; 12 ; 15 ; 9 ; 18 ; 14 ; 16</li>
                <li><strong>Série C (7 valeurs) :</strong> 5 ; 9 ; 5 ; 12 ; 8 ; 9 ; 10</li>
              </ol>`,
            items: [
              { badge: 'Série A', html: `8 ; 11 ; <strong>13</strong> ; 14 ; 17 → <span class="ans-value">13</span>` },
              { badge: 'Série B', html: `9 ; 12 ; 14 ; <strong>15</strong> ; 16 ; 18 ; 20 → <span class="ans-value">15</span>` },
              { badge: 'Série C', html: `5 ; 5 ; 8 ; <strong>9</strong> ; 9 ; 10 ; 12 → <span class="ans-value">9</span>` }
            ],
            generate() {
              const mkOdd = (n) => {
                const sorted = [];
                let cur = randInt(4, 7);
                for (let i = 0; i < n; i++) { cur += randInt(1, 3); sorted.push(cur); }
                return { shown: shuffle(sorted), sorted, med: sorted[Math.floor(n / 2)] };
              };
              const sA = mkOdd(5), sB = mkOdd(7), sC = mkOdd(7);
              return {
                statement: `<p>Détermine la médiane de chaque série :</p>
                  <ol>
                    <li><strong>Série A (5 valeurs) :</strong> ${sA.shown.join(' ; ')}</li>
                    <li><strong>Série B (7 valeurs) :</strong> ${sB.shown.join(' ; ')}</li>
                    <li><strong>Série C (7 valeurs) :</strong> ${sC.shown.join(' ; ')}</li>
                  </ol>`,
                items: [
                  { badge: 'Série A', html: `${sA.sorted.join(' ; ')} → <span class="ans-value">${sA.med}</span>` },
                  { badge: 'Série B', html: `${sB.sorted.join(' ; ')} → <span class="ans-value">${sB.med}</span>` },
                  { badge: 'Série C', html: `${sC.sorted.join(' ; ')} → <span class="ans-value">${sC.med}</span>` }
                ]
              };
            }
          },
          {
            num: 15, title: 'Médiane d’une série (Effectif pair)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Médiane (effectif pair)', 'Ordre croissant'],
            hint: `Pour un effectif pair (ex : 6 valeurs), range les valeurs puis fais la <strong>moyenne des deux valeurs du milieu</strong> (3<sup>e</sup> et 4<sup>e</sup>).`,
            statement: `<p>Détermine la médiane de chaque série :</p>
              <ol>
                <li><strong>Série A (6 valeurs) :</strong> 16 ; 9 ; 12 ; 18 ; 10 ; 14</li>
                <li><strong>Série B (6 valeurs) :</strong> 7 ; 15 ; 11 ; 8 ; 12 ; 19</li>
                <li><strong>Série C (8 valeurs) :</strong> 20 ; 14 ; 17 ; 11 ; 15 ; 18 ; 12 ; 15</li>
              </ol>`,
            items: [
              { badge: 'Série A', html: `9 ; 10 ; <strong>12 ; 14</strong> ; 16 ; 18 → ${frac('12 + 14', '2')} = <span class="ans-value">13</span>` },
              { badge: 'Série B', html: `7 ; 8 ; <strong>11 ; 12</strong> ; 15 ; 19 → ${frac('11 + 12', '2')} = <span class="ans-value">11,5</span>` },
              { badge: 'Série C', html: `11 ; 12 ; 14 ; <strong>15 ; 15</strong> ; 17 ; 18 ; 20 → <span class="ans-value">15</span>` }
            ],
            generate() {
              const mkEven = (n) => {
                const sorted = [];
                let cur = randInt(4, 7);
                for (let i = 0; i < n; i++) { cur += randInt(1, 3); sorted.push(cur); }
                const m1 = sorted[n / 2 - 1], m2 = sorted[n / 2];
                return { shown: shuffle(sorted), sorted, m1, m2, med: fmtFr((m1 + m2) / 2) };
              };
              const sA = mkEven(6), sB = mkEven(6), sC = mkEven(8);
              return {
                statement: `<p>Détermine la médiane de chaque série :</p>
                  <ol>
                    <li><strong>Série A (6 valeurs) :</strong> ${sA.shown.join(' ; ')}</li>
                    <li><strong>Série B (6 valeurs) :</strong> ${sB.shown.join(' ; ')}</li>
                    <li><strong>Série C (8 valeurs) :</strong> ${sC.shown.join(' ; ')}</li>
                  </ol>`,
                items: [
                  { badge: 'Série A', html: `${sA.sorted.join(' ; ')} → ${frac(`${sA.m1} + ${sA.m2}`, '2')} = <span class="ans-value">${sA.med}</span>` },
                  { badge: 'Série B', html: `${sB.sorted.join(' ; ')} → ${frac(`${sB.m1} + ${sB.m2}`, '2')} = <span class="ans-value">${sB.med}</span>` },
                  { badge: 'Série C', html: `${sC.sorted.join(' ; ')} → ${frac(`${sC.m1} + ${sC.m2}`, '2')} = <span class="ans-value">${sC.med}</span>` }
                ]
              };
            }
          },
          {
            num: 16, title: "Cherche l'erreur ! (Le piège de la médiane)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Médiane'],
            hint: `Quelle est la <strong>toute première étape obligatoire</strong> avant de chercher la médiane ?`,
            statement: `<p>Pour trouver la médiane de la série <strong>18 ; 9 ; 20 ; 11 ; 14</strong>, Nolan répond <strong>20</strong> car « 20 est au milieu de la liste ».</p>
              <ol>
                <li>Explique pourquoi Nolan a tort (20 est pourtant la plus grande valeur !).</li>
                <li>Trouve la vraie médiane de cette série.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Nolan', response: `Nolan a oublié de <strong>ranger les valeurs dans l'ordre croissant</strong> avant de prendre la valeur du milieu.` },
              { title: 'Question 2 — Vraie médiane', calc: `<div class="calc-formula-block">9 ; 11 ; <strong>14</strong> ; 18 ; 20 → <span class="ans-value">Médiane = 14</span></div>`, response: `La vraie médiane de cette série est <strong>14</strong>.` }
            ]
          },
          {
            num: 17, title: 'Médiane et étendue à partir d’un tableau d’effectifs', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Médiane avec tableau d’effectifs', 'Étendue'],
            hint: `L'effectif total est <strong>15</strong> (impair) : la médiane est la <strong>8<sup>e</sup> valeur</strong> ! Cumule les effectifs colonne par colonne.`,
            statement: `<p>Voici les pointures des 15 joueurs d'une équipe de basket :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Pointure</th><th>38</th><th>39</th><th>40</th><th>41</th><th>42</th></tr></thead>
                <tbody><tr><td class="row-label">Effectif</td><td>2</td><td>4</td><td>5</td><td>3</td><td>1</td></tr></tbody>
              </table>
              <ol>
                <li>Calcule l'<strong>étendue</strong> des pointures.</li>
                <li>Détermine la <strong>pointure médiane</strong> et interprète ce résultat par une phrase.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Étendue', calc: calcLine('Étendue', '42 − 38', '4 pointures'), response: `L'étendue vaut <strong>4</strong>.` },
              {
                title: 'Question 2 — Pointure médiane (8ᵉ valeur sur 15)',
                calc: `<div class="pyth-redac"><div class="pyth-eq">Effectifs cumulés : 38 (2) → 39 (6) → <strong>40 (11)</strong></div><div class="pyth-eq">La 8ᵉ valeur est donc <span class="ans-value">40</span></div></div>`,
                response: `La pointure médiane est <strong>40</strong> : au moins la moitié des joueurs chaussent du 40 ou moins (et au moins la moitié chaussent du 40 ou plus).`
              }
            ]
          },
          {
            num: 18, title: 'Défi : Construire une série sur mesure', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Synthèse moyenne, médiane, étendue'],
            hint: `Place d'abord la médiane (<strong>12</strong>) au milieu des 5 valeurs, puis choisis le minimum et le maximum avec un écart de <strong>10</strong>, et ajuste pour que la somme vaille 5 × 12 = <strong>60</strong> !`,
            statement: `<p>Trouve une série de <strong>5 notes entières</strong> (sur 20) vérifiant les trois conditions suivantes :</p>
              <ul>
                <li>La <strong>médiane</strong> vaut <strong>12</strong> ;</li>
                <li>La <strong>moyenne</strong> vaut <strong>12</strong> ;</li>
                <li>L'<strong>étendue</strong> vaut <strong>10</strong>.</li>
              </ul>`,
            steps: [
              { title: 'Étape 1 — Traduire les 3 conditions', response: `On cherche 5 notes rangées <em>a ≤ b ≤ 12 ≤ d ≤ e</em> telles que <strong>e − a = 10</strong> et <strong>a + b + 12 + d + e = 60</strong> (donc a + b + d + e = 48).` },
              {
                title: 'Étape 2 — Exemple de solution valide',
                calc: `<div class="calc-formula-block"><span class="ans-value">7 ; 11 ; 12 ; 13 ; 17</span></div>`,
                response: `Vérification : médiane = <strong>12</strong>, étendue = 17 − 7 = <strong>10</strong>, moyenne = (7 + 11 + 12 + 13 + 17) ÷ 5 = 60 ÷ 5 = <strong>12</strong> ✓ <em>(d'autres solutions existent, ex : 8 ; 10 ; 12 ; 12 ; 18)</em>.`
              }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : COMPARER DEUX SÉRIES, TABLEUR & DÉFIS BREVET
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Comparer deux séries, Tableur & Défis (Brevet)',
        exercises: [
          {
            num: 19, title: 'Comparer deux classes de 4e', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Comparaison de séries statistiques', 'Interprétation des indicateurs'],
            hint: `• <strong>Moyenne / Médiane</strong> → niveau général.<br>• <strong>Étendue</strong> → homogénéité (petite étendue = classe plus homogène).`,
            statement: `<p>Après un devoir commun de mathématiques, voici le bilan de deux classes de 4<sup>e</sup> :</p>
              <table class="math-table">
                <thead><tr><th>Indicateur</th><th>4<sup>e</sup> A</th><th>4<sup>e</sup> B</th></tr></thead>
                <tbody>
                  <tr><td class="row-label">Moyenne</td><td>12,5</td><td>12,5</td></tr>
                  <tr><td class="row-label">Médiane</td><td>13</td><td>11,5</td></tr>
                  <tr><td class="row-label">Étendue</td><td>8</td><td>16</td></tr>
                </tbody>
              </table>
              <ol>
                <li>Quelle classe est la plus <strong>homogène</strong> ? Justifie.</li>
                <li>Dans quelle classe au moins la moitié des élèves ont-ils obtenu <strong>13 / 20 ou plus</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Classe la plus homogène', response: `La <strong>4<sup>e</sup> A</strong> est la plus homogène car son <strong>étendue est plus petite</strong> (8 &lt; 16) : les notes y sont moins dispersées.` },
              { title: 'Question 2 — Au moins la moitié ≥ 13/20', response: `C'est la <strong>4<sup>e</sup> A</strong>, car sa <strong>médiane est égale à 13</strong> (alors qu'en 4<sup>e</sup> B la médiane n'est que de 11,5).` }
            ]
          },
          {
            num: 20, title: 'Duel Rocket League : régularité vs exploit', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Moyenne, médiane, étendue', 'Comparaison de performances'],
            hint: `Calcule la moyenne et l'étendue de chaque joueur sur les 5 matchs.`,
            statement: `<p>Voici le nombre de points marqués par deux joueurs sur 5 matchs :</p>
              <ul>
                <li><strong>Yanis :</strong> 320 ; 340 ; 310 ; 330 ; 350</li>
                <li><strong>Liam :</strong> 120 ; 580 ; 190 ; 510 ; 250</li>
              </ul>
              <ol>
                <li>Calcule la <strong>moyenne</strong> de chaque joueur.</li>
                <li>Calcule l'<strong>étendue</strong> de chaque joueur. Lequel est le plus <strong>régulier</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Moyennes', calc: `${calcLine('Yanis', frac('1 650', '5'), '330 pts')}<div style="margin-top:6px;">${calcLine('Liam', frac('1 650', '5'), '330 pts')}</div>`, response: `Les deux joueurs ont exactement la même moyenne : <strong>330 points</strong>.` },
              { title: 'Question 2 — Étendues & Régularité', calc: `${calcLine('Étendue Yanis', '350 − 310', '40 pts')}<div style="margin-top:6px;">${calcLine('Étendue Liam', '580 − 120', '460 pts')}</div>`, response: `<strong>Yanis</strong> est beaucoup plus régulier (étendue de 40 pts contre 460 pts pour Liam).` }
            ]
          },
          {
            num: 21, title: 'Formules de tableur (Type Brevet — BO 2026)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'grid',
            notions: ['Tableur (BO 2026)', 'Formules SOMME, MOYENNE, MEDIANE, MAX, MIN, NB'],
            hint: `Toute formule de tableur commence obligatoirement par <strong>« = »</strong> ! La fonction <strong>NB</strong> compte automatiquement combien de cellules contiennent un nombre.`,
            statement: `<p>Dans une feuille de tableur, les 6 notes d'un élève sont saisies dans les cellules <strong>B2 à G2</strong>.</p>
              <p>Écris la formule exacte à saisir pour calculer automatiquement :</p>
              <ol>
                <li>La <strong>somme</strong> des notes (en H2) ;</li>
                <li>Le <strong>nombre de notes saisies</strong> / effectif total (en I2) ;</li>
                <li>La <strong>moyenne</strong> des notes (en J2) ;</li>
                <li>La <strong>médiane</strong> des notes (en K2) ;</li>
                <li>L'<strong>étendue</strong> des notes (en L2).</li>
              </ol>`,
            items: [
              { badge: '1. Somme', html: `<span class="ans-value">=SOMME(B2:G2)</span>` },
              { badge: '2. Effectif (NB)', html: `<span class="ans-value">=NB(B2:G2)</span>` },
              { badge: '3. Moyenne', html: `<span class="ans-value">=MOYENNE(B2:G2)</span>` },
              { badge: '4. Médiane', html: `<span class="ans-value">=MEDIANE(B2:G2)</span>` },
              { badge: '5. Étendue', html: `<span class="ans-value">=MAX(B2:G2)-MIN(B2:G2)</span>` }
            ],
            generate() {
              const cfg = pick([
                { count: 6, rng: 'B2:G2', c1: 'H2', c2: 'I2', c3: 'J2', c4: 'K2', c5: 'L2' },
                { count: 7, rng: 'B3:H3', c1: 'I3', c2: 'J3', c3: 'K3', c4: 'L3', c5: 'M3' },
                { count: 5, rng: 'C2:G2', c1: 'H2', c2: 'I2', c3: 'J2', c4: 'K2', c5: 'L2' }
              ]);
              return {
                statement: `<p>Dans une feuille de tableur, les ${cfg.count} notes d'un élève sont saisies dans les cellules <strong>${cfg.rng.replace(':', ' à ')}</strong>.</p>
                  <p>Écris la formule exacte à saisir pour calculer automatiquement :</p>
                  <ol>
                    <li>La <strong>somme</strong> des notes (en ${cfg.c1}) ;</li>
                    <li>Le <strong>nombre de notes saisies</strong> / effectif total (en ${cfg.c2}) ;</li>
                    <li>La <strong>moyenne</strong> des notes (en ${cfg.c3}) ;</li>
                    <li>La <strong>médiane</strong> des notes (en ${cfg.c4}) ;</li>
                    <li>L'<strong>étendue</strong> des notes (en ${cfg.c5}).</li>
                  </ol>`,
                items: [
                  { badge: '1. Somme', html: `<span class="ans-value">=SOMME(${cfg.rng})</span>` },
                  { badge: '2. Effectif (NB)', html: `<span class="ans-value">=NB(${cfg.rng})</span>` },
                  { badge: '3. Moyenne', html: `<span class="ans-value">=MOYENNE(${cfg.rng})</span>` },
                  { badge: '4. Médiane', html: `<span class="ans-value">=MEDIANE(${cfg.rng})</span>` },
                  { badge: '5. Étendue', html: `<span class="ans-value">=MAX(${cfg.rng})-MIN(${cfg.rng})</span>` }
                ]
              };
            }
          },
          {
            num: 22, title: 'Météo à La Réunion : Saint-Pierre vs Cilaos', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Statistiques & Géographie locale', 'Moyenne et étendue'],
            hint: `Compare à la fois la température moyenne et l'amplitude thermique (étendue) entre le littoral et les Hauts.`,
            statement: `<p>Voici les températures (°C) relevées à 5 moments d'une journée d'hiver austral en juillet (6 h, 10 h, 14 h, 18 h et 22 h) :</p>
              <ul>
                <li><strong>Saint-Pierre :</strong> 16 ; 21 ; 25 ; 23 ; 20</li>
                <li><strong>Cilaos :</strong> 5 ; 14 ; 19 ; 13 ; 9</li>
              </ul>
              <ol>
                <li>Calcule la température <strong>moyenne</strong> dans chaque ville.</li>
                <li>Calcule l'<strong>étendue</strong> dans chaque ville et commente la différence de climat.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Moyennes', calc: `${calcLine('Saint-Pierre', frac('105', '5'), '21 °C')}<div style="margin-top:6px;">${calcLine('Cilaos', frac('60', '5'), '12 °C')}</div>`, response: `Il fait en moyenne <strong>9 °C de plus</strong> à Saint-Pierre (21 °C contre 12 °C à Cilaos).` },
              { title: 'Question 2 — Étendues', calc: `${calcLine('Saint-Pierre', '25 − 16', '9 °C')}<div style="margin-top:6px;">${calcLine('Cilaos', '19 − 5', '14 °C')}</div>`, response: `Les températures sont plus douces et plus stables sur le littoral à Saint-Pierre (amplitude de 9 °C) qu'en altitude dans le cirque de Cilaos (14 °C).` }
            ],
            generate() {
              const spPool = [
                [16, 21, 25, 23, 20],
                [17, 22, 25, 22, 19],
                [16, 20, 24, 22, 18],
                [17, 21, 25, 23, 19],
                [16, 22, 25, 23, 19]
              ];
              const ciPool = [
                [5, 14, 19, 13, 9],
                [6, 14, 18, 13, 9],
                [5, 13, 18, 12, 7],
                [6, 15, 19, 14, 11],
                [5, 15, 19, 14, 12]
              ];
              const sp = pick(spPool);
              const ci = pick(ciPool);
              const spSum = sp.reduce((a, b) => a + b, 0);
              const ciSum = ci.reduce((a, b) => a + b, 0);
              const spMean = spSum / 5;
              const ciMean = ciSum / 5;
              const spMin = Math.min(...sp), spMax = Math.max(...sp), spEt = spMax - spMin;
              const ciMin = Math.min(...ci), ciMax = Math.max(...ci), ciEt = ciMax - ciMin;
              const diffMean = spMean - ciMean;
              return {
                statement: `<p>Voici les températures (°C) relevées à 5 moments d'une journée d'hiver austral en juillet (6 h, 10 h, 14 h, 18 h et 22 h) :</p>
                  <ul>
                    <li><strong>Saint-Pierre :</strong> ${sp.join(' ; ')}</li>
                    <li><strong>Cilaos :</strong> ${ci.join(' ; ')}</li>
                  </ul>
                  <ol>
                    <li>Calcule la température <strong>moyenne</strong> dans chaque ville.</li>
                    <li>Calcule l'<strong>étendue</strong> dans chaque ville et commente la différence de climat.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Moyennes', calc: `${calcLine('Saint-Pierre', frac(String(spSum), '5'), `${spMean} °C`)}<div style="margin-top:6px;">${calcLine('Cilaos', frac(String(ciSum), '5'), `${ciMean} °C`)}</div>`, response: `Il fait en moyenne <strong>${diffMean} °C de plus</strong> à Saint-Pierre (${spMean} °C contre ${ciMean} °C à Cilaos).` },
                  { title: 'Question 2 — Étendues', calc: `${calcLine('Saint-Pierre', `${spMax} − ${spMin}`, `${spEt} °C`)}<div style="margin-top:6px;">${calcLine('Cilaos', `${ciMax} − ${ciMin}`, `${ciEt} °C`)}</div>`, response: `Les températures sont plus douces et plus stables sur le littoral à Saint-Pierre (amplitude de ${spEt} °C) qu'en altitude dans le cirque de Cilaos (${ciEt} °C).` }
                ]
              };
            }
          },
          {
            num: 23, title: 'Piège de la « moyenne des moyennes »', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Moyenne pondérée de deux groupes', 'Esprit critique'],
            hint: `Les deux groupes n'ont <strong>pas le même effectif</strong> : calcule d'abord la somme totale des points de chaque groupe !`,
            statement: `<p>À un devoir de maths, les <strong>10 filles</strong> d'un groupe ont une moyenne de <strong>15 / 20</strong> et les <strong>20 garçons</strong> ont une moyenne de <strong>12 / 20</strong>.</p>
              <ol>
                <li>Pourquoi la moyenne globale du groupe n'est-elle <strong>pas</strong> égale à ${frac('15 + 12', '2')} = 13,5 ?</li>
                <li>Calcule la vraie moyenne globale des 30 élèves.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Pourquoi 13,5 est faux', response: `Parce qu'il y a <strong>deux fois plus de garçons que de filles</strong> (20 contre 10) : la moyenne des garçons pèse plus lourd !` },
              { title: 'Question 2 — Vraie moyenne globale', calc: calcLine('Moy.', `${frac('10 × 15 + 20 × 12', '10 + 20')} = ${frac('150 + 240', '30')} = ${frac('390', '30')}`, '13 / 20'), response: `La vraie moyenne globale du groupe est de <strong>13 / 20</strong>.` }
            ]
          },
          {
            num: 24, title: 'Tâche complexe (Brevet) : Course de 600 m en EPS', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Effectif, fréquence, moyenne pondérée, médiane & étendue'],
            hint: `Avance étape par étape : 1) Effectif total, 2) Fréquence, 3) Moyenne pondérée, 4) Médiane (cumul des effectifs).`,
            statement: `<p>En EPS, on a relevé le temps (arrondi à la dizaine de secondes) mis par <strong>20 élèves de 4<sup>e</sup></strong> pour courir 600 m :</p>
              <table class="math-table">
                <thead><tr><th class="row-label">Temps (s)</th><th>150</th><th>160</th><th>170</th><th>180</th><th>200</th></tr></thead>
                <tbody><tr><td class="row-label">Effectif</td><td>3</td><td>5</td><td>6</td><td>4</td><td>2</td></tr></tbody>
              </table>
              <ol>
                <li>Quel pourcentage d'élèves a couru le 600 m en <strong>170 s ou moins</strong> ?</li>
                <li>Calcule le <strong>temps moyen</strong> de ce groupe.</li>
                <li>Détermine le <strong>temps médian</strong> et l'<strong>étendue</strong> de cette série.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Pourcentage ≤ 170 s', calc: calcLine('Fréquence', `${frac('3 + 5 + 6', '20')} = ${frac('14', '20')}`, '70 %'), response: `<strong>70 %</strong> des élèves ont couru en 170 s ou moins.` },
              { title: 'Question 2 — Temps moyen', calc: calcLine('Moy.', `${frac('150×3 + 160×5 + 170×6 + 180×4 + 200×2', '20')} = ${frac('3 390', '20')}`, '169,5 s'), response: `Le temps moyen du groupe est de <strong>169,5 s</strong> (soit 2 min 49,5 s).` },
              {
                title: 'Question 3 — Médiane (10ᵉ et 11ᵉ valeurs) & Étendue',
                calc: `${calcLine('Médiane', 'cumul : 3 → 8 → 14 (10ᵉ et 11ᵉ = 170)', '170 s')}<div style="margin-top:6px;">${calcLine('Étendue', '200 − 150', '50 s')}</div>`,
                response: `Le temps médian est <strong>170 s</strong> et l'étendue vaut <strong>50 s</strong>.`
              }
            ]
          }
        ]
      }
    ]
  });
})();
