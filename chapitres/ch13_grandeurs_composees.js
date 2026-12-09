/* ==========================================================================
 * CHAPITRE 13 : GRANDEURS COMPOSÉES — VITESSE, DISTANCE & TEMPS (4e)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, calcLine, fmtFr, fmtSp, randInt, pick, shuffle } = window.MathTools;

  // Formatage propre d'une durée en heures et minutes à partir d'un nombre de minutes
  function fmtHM(totalMin) {
    const mRound = Math.round(totalMin);
    const h = Math.floor(mRound / 60);
    const m = mRound % 60;
    if (h === 0) return `${m} min`;
    if (m === 0) return `${h} h`;
    return `${h} h ${String(m).padStart(2, '0')} min`;
  }

  // SVG du triangle magique D / (v × t)
  function svgSpeedTriangle() {
    return `
      <div class="svg-box">
        <svg viewBox="0 0 220 156" width="212" height="150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Triangle des formules D, v, t">
          <polygon points="110,16 26,138 194,138" fill="#eef2ff" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="65" y1="82" x2="155" y2="82" stroke="#dc2626" stroke-width="2.2"/>
          <line x1="110" y1="82" x2="110" y2="138" stroke="#dc2626" stroke-width="2.2"/>
          <text x="110" y="62" text-anchor="middle" font-size="22" font-weight="900" fill="#dc2626">d</text>
          <text x="76" y="120" text-anchor="middle" font-size="21" font-weight="900" fill="#4338ca">v</text>
          <text x="110" y="119" text-anchor="middle" font-size="16" font-weight="800" fill="#64748b">×</text>
          <text x="144" y="120" text-anchor="middle" font-size="21" font-weight="900" fill="#15803d">t</text>
        </svg>
        <div class="svg-caption">d = v × t &nbsp;•&nbsp; v = d ÷ t &nbsp;•&nbsp; t = d ÷ v</div>
      </div>`;
  }

  // SVG d'un graphique distance-temps (trajet avec arrêt)
  function svgDistanceTimeGraph() {
    // Axes : t de 0 à 4 h (stepX=52), d de 0 à 180 km (180 km -> 108 px, 0.6 px/km)
    // Points : (0h, 0km) -> (1.5h, 90km) -> (2h, 90km) -> (3.5h, 180km)
    const ox = 44, oy = 132;
    const px = (h) => ox + h * 54;
    const py = (km) => oy - km * 0.6;
    return `
      <div class="svg-box">
        <svg viewBox="0 0 265 166" width="258" height="162" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graphique distance-temps">
          <!-- Grille -->
          <line x1="${ox}" y1="${py(60)}" x2="245" y2="${py(60)}" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="${ox}" y1="${py(90)}" x2="245" y2="${py(90)}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3,3"/>
          <line x1="${ox}" y1="${py(120)}" x2="245" y2="${py(120)}" stroke="#e2e8f0" stroke-width="1"/>
          <line x1="${ox}" y1="${py(180)}" x2="245" y2="${py(180)}" stroke="#e2e8f0" stroke-width="1"/>
          ${[1, 2, 3].map(h => `<line x1="${px(h)}" y1="18" x2="${px(h)}" y2="${oy}" stroke="#e2e8f0" stroke-width="1"/>`).join('')}
          <!-- Axes -->
          <line x1="${ox}" y1="16" x2="${ox}" y2="${oy}" stroke="#1e293b" stroke-width="1.8"/>
          <line x1="${ox}" y1="${oy}" x2="248" y2="${oy}" stroke="#1e293b" stroke-width="1.8"/>
          <!-- Courbe -->
          <polyline points="${px(0)},${py(0)} ${px(1.5)},${py(90)} ${px(2)},${py(90)} ${px(3.5)},${py(180)}" fill="none" stroke="#4f46e5" stroke-width="2.6" stroke-linejoin="round"/>
          <circle cx="${px(1.5)}" cy="${py(90)}" r="3.8" fill="#dc2626"/>
          <circle cx="${px(2)}" cy="${py(90)}" r="3.8" fill="#dc2626"/>
          <circle cx="${px(3.5)}" cy="${py(180)}" r="3.8" fill="#dc2626"/>
          <!-- Labels Y -->
          <text x="${ox - 6}" y="${oy + 3}" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">0</text>
          <text x="${ox - 6}" y="${py(60) + 3}" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">60</text>
          <text x="${ox - 6}" y="${py(90) + 3}" text-anchor="end" font-size="9.5" font-weight="800" fill="#dc2626">90</text>
          <text x="${ox - 6}" y="${py(120) + 3}" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">120</text>
          <text x="${ox - 6}" y="${py(180) + 3}" text-anchor="end" font-size="9.5" font-weight="800" fill="#dc2626">180</text>
          <text x="6" y="13" font-size="9.5" font-weight="800" fill="#0f172a">d (km)</text>
          <!-- Labels X -->
          <text x="${px(1)}" y="${oy + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">1 h</text>
          <text x="${px(2)}" y="${oy + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">2 h</text>
          <text x="${px(3)}" y="${oy + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">3 h</text>
          <text x="242" y="${oy + 24}" text-anchor="end" font-size="9.5" font-weight="800" fill="#0f172a">Temps t (h)</text>
        </svg>
        <div class="svg-caption">Trajet d'une voiture en fonction du temps</div>
      </div>`;
  }

  window.registerChapter({
    id: 'grandeurs-composees',
    tag: 'Chapitre 13',
    title: 'Grandeurs composées (Vitesse)',
    fullTitle: 'Chapitre 13 : Grandeurs composées (Vitesse, Distance & Temps)',
    description: '4 feuilles • 24 exercices avec schémas SVG : Conversions de durées, Vitesse moyenne (km/h & m/s), Distance, Temps & Débit / Énergie.',
    pronoteChapter: 'Grandeurs et mesures — Grandeurs composées (Vitesse moyenne, distance, durée)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Vitesse moyenne : v = d ÷ t (en km/h si d est en km et t en h, ou en m/s si d est en m et t en s)."];
      if (notionsArr.some(n => n.toLowerCase().includes('durée') || n.toLowerCase().includes('conversion'))) {
        lines.push("• Conversions de durées : 1 h = 60 min (donc 30 min = 0,5 h ; 15 min = 0,25 h ; 45 min = 0,75 h).");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('distance') || n.toLowerCase().includes('temps'))) {
        lines.push("• Distance et durée : d = v × t et t = d ÷ v.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('m/s') || n.toLowerCase().includes('km/h'))) {
        lines.push("• Convertir km/h ↔ m/s : on divise par 3,6 pour passer de km/h à m/s ; on multiplie par 3,6 pour passer de m/s à km/h.");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>⏱️ 1. Conversions de durées (Piège n°1 !)</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Minutes → Heures décimales :</strong> diviser par <strong>60</strong>.</li>
            <li><strong>Heures décimales → Minutes :</strong> multiplier la partie décimale par <strong>60</strong>.</li>
          </ul>
          <div class="method-formula" style="font-size:0.89rem;">15 min = 0,25 h &nbsp;•&nbsp; 30 min = 0,5 h &nbsp;•&nbsp; 45 min = 0,75 h</div>
          <div class="method-example"><strong>💡 Exemples :</strong> 2 h 15 min = <strong>2,25 h</strong> &nbsp;•&nbsp; 1,4 h = 1 h + 0,4 × 60 min = <strong>1 h 24 min</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🚀 2. Les 3 formules : Vitesse, Distance, Temps</h3>
          <div style="display:flex; align-items:center; justify-content:space-around; gap:10px; flex-wrap:wrap;">
            ${svgSpeedTriangle()}
            <div style="font-size:0.92rem; line-height:1.8;">
              <div>• <strong>Vitesse :</strong> v = ${frac('d', 't')}</div>
              <div>• <strong>Distance :</strong> d = v × t</div>
              <div>• <strong>Durée :</strong> t = ${frac('d', 'v')}</div>
            </div>
          </div>
          <div class="method-example"><strong>💡 Exemple :</strong> 180 km parcourus en 2 h 30 min (2,5 h) → v = ${frac('180', '2,5')} = <strong>72 km/h</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🔄 3. Convertir km/h ↔ m/s</h3>
          <p style="margin:0;">Facteur de passage : <strong>3,6</strong> (car 1 km = 1 000 m et 1 h = 3 600 s) :</p>
          <div class="method-formula" style="font-size:0.92rem;">
            <div><strong>km/h &nbsp;—[ ÷ 3,6 ]→&nbsp; m/s</strong></div>
            <div style="margin-top:4px;"><strong>m/s &nbsp;—[ × 3,6 ]→&nbsp; km/h</strong></div>
          </div>
          <div class="method-example"><strong>💡 Exemples :</strong> 36 km/h = 36 ÷ 3,6 = <strong>10 m/s</strong> &nbsp;•&nbsp; 20 m/s = 20 × 3,6 = <strong>72 km/h</strong>.</div>
        </div>

        <div class="method-card">
          <h3>⚡ 4. Autres grandeurs composées</h3>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Débit :</strong> Q = ${frac('Volume', 'Temps')} (L/min) • <strong>Masse volumique :</strong> ρ = ${frac('Masse', 'Volume')} (g/cm³).</li>
            <li><strong>Énergie électrique :</strong> E = Puissance × Temps (kWh).</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Un bloc de 270 g et de volume 100 cm³ a une masse volumique ρ = ${frac('270', '100')} = <strong>2,7 g/cm³</strong> (aluminium).</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashDurToDec() {
        const cases = [
          { txt: '1 h 30 min', ans: '1,5 h', det: '1 + 30 ÷ 60 = 1,5 h' },
          { txt: '2 h 15 min', ans: '2,25 h', det: '2 + 15 ÷ 60 = 2,25 h' },
          { txt: '45 min', ans: '0,75 h', det: '45 ÷ 60 = 0,75 h' },
          { txt: '1 h 12 min', ans: '1,2 h', det: '1 + 12 ÷ 60 = 1,2 h' },
          { txt: '2 h 45 min', ans: '2,75 h', det: '2 + 45 ÷ 60 = 2,75 h' },
          { txt: '20 min', ans: frac('1', '3') + ' h', det: '20 ÷ 60 = 1/3 h' }
        ];
        const c = pick(cases);
        return {
          category: 'Conversion de durée',
          question: `Convertis en heures : <strong>${c.txt}</strong>`,
          answer: c.ans,
          detail: c.det
        };
      },
      function flashDecToHM() {
        const cases = [
          { txt: '1,5 h', ans: '1 h 30 min', det: '0,5 × 60 = 30 min' },
          { txt: '2,25 h', ans: '2 h 15 min', det: '0,25 × 60 = 15 min' },
          { txt: '1,75 h', ans: '1 h 45 min', det: '0,75 × 60 = 45 min' },
          { txt: '0,4 h', ans: '24 min', det: '0,4 × 60 = 24 min' },
          { txt: '1,2 h', ans: '1 h 12 min', det: '0,2 × 60 = 12 min' }
        ];
        const c = pick(cases);
        return {
          category: 'Heures décimales → h min',
          question: `Convertis en heures et minutes : <strong>${c.txt}</strong>`,
          answer: c.ans,
          detail: c.det
        };
      },
      function flashSpeedMental() {
        const cases = [
          { d: '120 km', t: '2 h', ans: '60 km/h', det: '120 ÷ 2 = 60 km/h' },
          { d: '150 km', t: '1 h 30 min', ans: '100 km/h', det: '150 ÷ 1,5 = 100 km/h' },
          { d: '45 km', t: '30 min', ans: '90 km/h', det: '45 ÷ 0,5 = 90 km/h' },
          { d: '240 km', t: '3 h', ans: '80 km/h', det: '240 ÷ 3 = 80 km/h' },
          { d: '20 km', t: '15 min', ans: '80 km/h', det: '20 ÷ 0,25 = 80 km/h' }
        ];
        const c = pick(cases);
        return {
          category: 'Vitesse moyenne',
          question: `Une voiture parcourt <strong>${c.d}</strong> en <strong>${c.t}</strong>.<br>Quelle est sa vitesse moyenne ?`,
          answer: c.ans,
          detail: c.det
        };
      },
      function flashDistMental() {
        const cases = [
          { v: '80 km/h', t: '1 h 30 min', ans: '120 km', det: '80 × 1,5 = 120 km' },
          { v: '90 km/h', t: '20 min', ans: '30 km', det: '90 × (1/3) = 30 km' },
          { v: '60 km/h', t: '2 h 15 min', ans: '135 km', det: '60 × 2,25 = 135 km' },
          { v: '100 km/h', t: '45 min', ans: '75 km', det: '100 × 0,75 = 75 km' }
        ];
        const c = pick(cases);
        return {
          category: 'Calcul de distance',
          question: `Un véhicule roule à <strong>${c.v}</strong> pendant <strong>${c.t}</strong>.<br>Quelle distance parcourt-il ?`,
          answer: c.ans,
          detail: c.det
        };
      },
      function flashKmhMs() {
        const pairs = [[36, 10], [54, 15], [72, 20], [90, 25], [108, 30]];
        const [kmh, ms] = pick(pairs);
        if (Math.random() < 0.5) {
          return {
            category: 'Conversion km/h → m/s',
            question: `Convertis <strong>${kmh} km/h</strong> en <strong>m/s</strong>.`,
            answer: `${ms} m/s`,
            detail: `${kmh} ÷ 3,6 = ${ms} m/s`
          };
        }
        return {
          category: 'Conversion m/s → km/h',
          question: `Convertis <strong>${ms} m/s</strong> en <strong>km/h</strong>.`,
          answer: `${kmh} km/h`,
          detail: `${ms} × 3,6 = ${kmh} km/h`
        };
      }
      ,
      function flashTimeMental() {
        const cfg = pick([
          { d: 180, v: 60, t: '3 h' }, { d: 150, v: 100, t: '1 h 30 min (1,5 h)' },
          { d: 45, v: 90, t: '30 min (0,5 h)' }, { d: 120, v: 80, t: '1 h 30 min (1,5 h)' },
          { d: 210, v: 70, t: '3 h' }
        ]);
        return {
          category: 'Durée mentale (t = d ÷ v)',
          question: `Combien de temps faut-il pour parcourir <strong>${cfg.d} km</strong> à la vitesse moyenne de <strong>${cfg.v} km/h</strong> ?`,
          answer: cfg.t,
          detail: `t = ${frac(String(cfg.d), String(cfg.v))} = ${cfg.t}.`
        };
      },
      function flashEnergyKwh() {
        const p = pick([2, 3, 4, 5, 7]), h = pick([2, 3, 4, 5]);
        return {
          category: 'Énergie électrique (kWh)',
          question: `Un appareil d'une puissance de <strong>${p} kW</strong> fonctionne pendant <strong>${h} heures</strong>.<br>Quelle énergie (en kWh) consomme-t-il ?`,
          answer: `${p * h} kWh`,
          detail: `E = Puissance × Durée = ${p} × ${h} = ${p * h} kWh.`
        };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : CONVERSIONS DE DURÉES & VITESSE MOYENNE
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Conversions de durées & Vitesse moyenne',
        exercises: [
          {
            num: 1, title: 'Convertir des durées (h, min, s et heures décimales)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Conversions de durées', 'Heures décimales'],
            hint: `1 heure = <strong>60 minutes</strong> = <strong>3 600 secondes</strong>. Pour passer des minutes aux heures décimales, divise par 60 !`,
            statement: `<p>Effectue les conversions de durées suivantes :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>2 h 30 min = … h</td><td>1 h 15 min = … h</td><td>3 h 45 min = … h</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>1,4 h = … h … min</td><td>2,75 h = … h … min</td><td>1 h 20 min = … s</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('2 h 30 min', `2 + ${frac('30', '60')}`, '2,5 h') },
              { badge: 'B', html: calcLine('1 h 15 min', `1 + ${frac('15', '60')}`, '1,25 h') },
              { badge: 'C', html: calcLine('3 h 45 min', `3 + ${frac('45', '60')}`, '3,75 h') },
              { badge: 'D', html: calcLine('1,4 h', '1 h + 0,4 × 60 min', '1 h 24 min') },
              { badge: 'E', html: calcLine('2,75 h', '2 h + 0,75 × 60 min', '2 h 45 min') },
              { badge: 'F', html: calcLine('1 h 20 min', '80 × 60', '4 800 s') }
            ],
            generate() {
              const hA = randInt(1, 4), mA = pick([15, 30, 45]);
              const hB = randInt(1, 3), mB = pick([12, 24, 36, 48]);
              const mC = pick([15, 30, 45]);
              const dD = pick([1.2, 1.5, 2.4, 2.5, 3.2]);
              const dE = pick([1.25, 1.75, 2.25, 2.75]);
              const mF = pick([40, 50, 70, 90]);
              return {
                statement: `<p>Effectue les conversions de durées suivantes :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${hA} h ${mA} min = … h</td><td>${hB} h ${mB} min = … h</td><td>${mC} min = … h</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${fmtFr(dD)} h = … h … min</td><td>${fmtFr(dE)} h = … h … min</td><td>${mF} min = … s</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine(`${hA} h ${mA} min`, '', `${fmtFr(hA + mA / 60)} h`) },
                  { badge: 'B', html: calcLine(`${hB} h ${mB} min`, '', `${fmtFr(hB + mB / 60)} h`) },
                  { badge: 'C', html: calcLine(`${mC} min`, '', `${fmtFr(mC / 60)} h`) },
                  { badge: 'D', html: calcLine(`${fmtFr(dD)} h`, '', fmtHM(dD * 60)) },
                  { badge: 'E', html: calcLine(`${fmtFr(dE)} h`, '', fmtHM(dE * 60)) },
                  { badge: 'F', html: calcLine(`${mF} min`, `${mF} × 60`, `${fmtSp(mF * 60)} s`) }
                ]
              };
            }
          },
          {
            num: 2, title: 'Calculer une vitesse moyenne (Cas simples)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Vitesse moyenne', 'Formule v = d / t'],
            hint: `Applique la formule <strong>v = d ÷ t</strong> en vérifiant que la distance est en km et le temps en heures.`,
            statement: `<p>Calcule la vitesse moyenne dans chacun des 4 cas :</p>
              <ol>
                <li>Un cycliste parcourt <strong>54 km</strong> en <strong>2 h</strong>.</li>
                <li>Une voiture parcourt <strong>210 km</strong> en <strong>2 h 30 min</strong> (2,5 h).</li>
                <li>Un scooter parcourt <strong>36 km</strong> en <strong>45 min</strong> (0,75 h).</li>
                <li>Un sprinteur parcourt <strong>200 m</strong> en <strong>25 s</strong> (vitesse en m/s).</li>
              </ol>`,
            items: [
              { badge: '1. Cycliste', html: calcLine('v', frac('54 km', '2 h'), '27 km/h') },
              { badge: '2. Voiture', html: calcLine('v', frac('210 km', '2,5 h'), '84 km/h') },
              { badge: '3. Scooter', html: calcLine('v', frac('36 km', '0,75 h'), '48 km/h') },
              { badge: '4. Sprinteur', html: calcLine('v', frac('200 m', '25 s'), '8 m/s') }
            ],
            generate() {
              const v1 = randInt(18, 32), t1 = pick([2, 3, 4]), d1 = v1 * t1;
              const v2 = pick([72, 80, 84, 90, 96]), d2 = v2 * 2.5;
              const v3 = pick([40, 44, 48, 52, 60]), d3 = v3 * 0.75;
              const v4 = randInt(6, 10), t4 = pick([20, 25, 40]), d4 = v4 * t4;
              return {
                statement: `<p>Calcule la vitesse moyenne dans chacun des 4 cas :</p>
                  <ol>
                    <li>Un cycliste parcourt <strong>${d1} km</strong> en <strong>${t1} h</strong>.</li>
                    <li>Une voiture parcourt <strong>${fmtFr(d2)} km</strong> en <strong>2 h 30 min</strong>.</li>
                    <li>Un scooter parcourt <strong>${fmtFr(d3)} km</strong> en <strong>45 min</strong>.</li>
                    <li>Un sprinteur parcourt <strong>${d4} m</strong> en <strong>${t4} s</strong> (vitesse en m/s).</li>
                  </ol>`,
                items: [
                  { badge: '1. Cycliste', html: calcLine('v', frac(`${d1} km`, `${t1} h`), `${v1} km/h`) },
                  { badge: '2. Voiture', html: calcLine('v', frac(`${fmtFr(d2)} km`, '2,5 h'), `${v2} km/h`) },
                  { badge: '3. Scooter', html: calcLine('v', frac(`${fmtFr(d3)} km`, '0,75 h'), `${v3} km/h`) },
                  { badge: '4. Sprinteur', html: calcLine('v', frac(`${d4} m`, `${t4} s`), `${v4} m/s`) }
                ]
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Le piège de 1 h 30 min = 1,3 h)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Conversion heures-minutes en heures décimales'],
            hint: `Une heure contient <strong>60 minutes</strong> (pas 100 minutes !). Que vaut 30 ÷ 60 ?`,
            statement: `<p>Un automobiliste parcourt <strong>120 km</strong> en <strong>1 h 30 min</strong>. Pour calculer sa vitesse moyenne, Kylian écrit :</p>
              <p style="text-align:center; font-weight:700;">v = ${frac('120', '1,3')} ≈ <strong>92,3 km/h</strong></p>
              <ol>
                <li>Explique pourquoi l'écriture « 1 h 30 min = 1,3 h » est fausse.</li>
                <li>Calcule la vraie vitesse moyenne de cet automobiliste.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur de Kylian', response: `Une heure dure <strong>60 minutes</strong> (pas 100) : 30 min est une <strong>demi-heure</strong>, donc <strong>1 h 30 min = 1,5 h</strong> (et non 1,3 h).` },
              { title: 'Question 2 — Vraie vitesse moyenne', calc: calcLine('v', frac('120 km', '1,5 h'), '80 km/h'), response: `Sa vraie vitesse moyenne est de <strong>80 km/h</strong>.` }
            ]
          },
          {
            num: 4, title: 'Calculer une vitesse quand la durée est en minutes', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Vitesse moyenne', 'Conversion minutes en heures'],
            hint: `Convertis d'abord <strong>20 min</strong> en fraction d'heure (${frac('20', '60')} = ${frac('1', '3')} h), ou utilise un produit en croix sur 60 min !`,
            statement: `<p>Un bus met <strong>20 minutes</strong> pour parcourir <strong>18 km</strong> entre deux communes.</p>
              <ol>
                <li>Exprime 20 minutes sous forme d'une fraction simplifiée d'heure.</li>
                <li>Calcule la vitesse moyenne du bus en <strong>km/h</strong>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Conversion en heures', calc: calcLine('t', `${frac('20', '60')} h`, `${frac('1', '3')} h`), response: `20 minutes représentent <strong>${frac('1', '3')} d'heure</strong>.` },
              { title: 'Question 2 — Vitesse moyenne en km/h', calc: calcLine('v', `18 ÷ ${frac('1', '3')} = 18 × 3`, '54 km/h'), response: `Le bus roule à une vitesse moyenne de <strong>54 km/h</strong>.` }
            ],
            generate() {
              const mins = pick([12, 15, 20, 30]);
              const mult = 60 / mins;
              const d = randInt(10, 26);
              const v = d * mult;
              return {
                statement: `<p>Un bus met <strong>${mins} minutes</strong> pour parcourir <strong>${d} km</strong> entre deux communes.</p>
                  <ol>
                    <li>Exprime ${mins} minutes sous forme d'une fraction simplifiée d'heure.</li>
                    <li>Calcule la vitesse moyenne du bus en <strong>km/h</strong>.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Conversion en heures', calc: calcLine('t', `${frac(String(mins), '60')} h`, `${frac('1', String(mult))} h`), response: `${mins} minutes représentent <strong>${frac('1', String(mult))} d'heure</strong>.` },
                  { title: 'Question 2 — Vitesse moyenne en km/h', calc: calcLine('v', `${d} ÷ ${frac('1', String(mult))} = ${d} × ${mult}`, `${v} km/h`), response: `Le bus roule à une vitesse moyenne de <strong>${v} km/h</strong>.` }
                ]
              };
            }
          },
          {
            num: 5, title: 'La Route des Tamarins (Saint-Pierre → Saint-Paul)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Vitesse moyenne', 'Problème concret'],
            hint: `Calcule la durée totale du trajet entre 7 h 45 et 8 h 30, convertis-la en heures décimales, puis calcule v = d ÷ t.`,
            statement: `<p>Chamilah part de Saint-Pierre à <strong>7 h 45</strong> et arrive à Saint-Paul à <strong>8 h 30</strong> après avoir parcouru <strong>54 km</strong> par la Route des Tamarins.</p>
              <ol>
                <li>Quelle est la durée du trajet (en minutes, puis en heures décimales) ?</li>
                <li>Calcule sa vitesse moyenne sur ce trajet (en km/h).</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Durée du trajet', calc: calcLine('Durée', '45 min', '0,75 h'), response: `Le trajet dure <strong>45 minutes</strong>, soit <strong>0,75 h</strong>.` },
              { title: 'Question 2 — Vitesse moyenne', calc: calcLine('v', frac('54 km', '0,75 h'), '72 km/h'), response: `Sa vitesse moyenne est de <strong>72 km/h</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { dep: '7 h 45', arr: '8 h 30', mins: 45, hDec: 0.75, dist: 54 }, // 72 km/h
                { dep: '8 h 15', arr: '9 h 00', mins: 45, hDec: 0.75, dist: 60 }, // 80 km/h
                { dep: '9 h 20', arr: '9 h 50', mins: 30, hDec: 0.5,  dist: 42 }, // 84 km/h
                { dep: '14 h 10', arr: '15 h 25', mins: 75, hDec: 1.25, dist: 90 } // 72 km/h
              ]);
              const v = cfg.dist / cfg.hDec;
              return {
                hint: `Calcule la durée entre ${cfg.dep} et ${cfg.arr}, convertis-la en heures décimales, puis calcule v = d ÷ t.`,
                statement: `<p>Chamilah part de Saint-Pierre à <strong>${cfg.dep}</strong> et arrive à destination à <strong>${cfg.arr}</strong> après avoir parcouru <strong>${cfg.dist} km</strong> par la Route des Tamarins.</p>
                  <ol>
                    <li>Quelle est la durée du trajet (en minutes, puis en heures décimales) ?</li>
                    <li>Calcule sa vitesse moyenne sur ce trajet (en km/h).</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Durée du trajet', calc: calcLine('Durée', `${cfg.mins} min`, `${fmtFr(cfg.hDec)} h`), response: `Le trajet dure <strong>${cfg.mins} minutes</strong>, soit <strong>${fmtFr(cfg.hDec)} h</strong>.` },
                  { title: 'Question 2 — Vitesse moyenne', calc: calcLine('v', frac(`${cfg.dist} km`, `${fmtFr(cfg.hDec)} h`), `${fmtFr(v)} km/h`), response: `Sa vitesse moyenne est de <strong>${fmtFr(v)} km/h</strong>.` }
                ]
              };
            }
          },
          {
            num: 6, title: 'Record du monde du 100 m (Usain Bolt)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Vitesse en m/s et en km/h', 'Arrondi'],
            hint: `Calcule d'abord la vitesse en <strong>m/s</strong> (100 ÷ 9,58), puis multiplie par <strong>3,6</strong> pour l'avoir en km/h !`,
            statement: `<p>En 2009, Usain Bolt a battu le record du monde du <strong>100 m</strong> en <strong>9,58 secondes</strong>.</p>
              <ol>
                <li>Calcule sa vitesse moyenne en <strong>m/s</strong> <em>(arrondir au centième)</em>.</li>
                <li>Convertis cette vitesse en <strong>km/h</strong> <em>(arrondir au dixième)</em>.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Vitesse en m/s', calc: calcLine('v', frac('100 m', '9,58 s'), '10,44 m/s', '≈'), response: `Sa vitesse moyenne était d'environ <strong>10,44 m/s</strong>.` },
              { title: 'Question 2 — Vitesse en km/h', calc: calcLine('v', '10,44 × 3,6', '37,6 km/h', '≈'), response: `Cela représente environ <strong>37,6 km/h</strong> !` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : CALCULER UNE DISTANCE OU UNE DURÉE
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Calculer une distance ou une durée',
        exercises: [
          {
            num: 7, title: 'Calculer une distance parcourue (d = v × t)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Calculer une distance', 'Formule d = v × t'],
            hint: `Convertis d'abord chaque durée en <strong>heures décimales</strong> (ou en secondes pour le dernier), puis applique <strong>d = v × t</strong> !`,
            statement: `<p>Calcule la distance parcourue dans chacun des 4 cas :</p>
              <ol>
                <li>Voiture à <strong>90 km/h</strong> pendant <strong>2 h 30 min</strong> ;</li>
                <li>Train à <strong>160 km/h</strong> pendant <strong>1 h 15 min</strong> ;</li>
                <li>Cycliste à <strong>24 km/h</strong> pendant <strong>45 min</strong> ;</li>
                <li>Son dans l'air à <strong>340 m/s</strong> pendant <strong>5 s</strong> (en m, puis en km).</li>
              </ol>`,
            items: [
              { badge: '1. Voiture', html: calcLine('d', '90 × 2,5', '225 km') },
              { badge: '2. Train', html: calcLine('d', '160 × 1,25', '200 km') },
              { badge: '3. Cycliste', html: calcLine('d', '24 × 0,75', '18 km') },
              { badge: '4. Son', html: calcLine('d', '340 × 5 = 1 700 m', '1,7 km') }
            ],
            generate() {
              const v1 = pick([70, 80, 90, 110]), d1 = v1 * 2.5;
              const v2 = pick([120, 140, 160, 200]), d2 = v2 * 1.25;
              const v3 = pick([20, 24, 28, 32]), d3 = v3 * 0.75;
              const t4 = randInt(3, 8), d4 = 340 * t4;
              return {
                statement: `<p>Calcule la distance parcourue dans chacun des 4 cas :</p>
                  <ol>
                    <li>Voiture à <strong>${v1} km/h</strong> pendant <strong>2 h 30 min</strong> ;</li>
                    <li>Train à <strong>${v2} km/h</strong> pendant <strong>1 h 15 min</strong> ;</li>
                    <li>Cycliste à <strong>${v3} km/h</strong> pendant <strong>45 min</strong> ;</li>
                    <li>Son dans l'air à <strong>340 m/s</strong> pendant <strong>${t4} s</strong> (en m, puis en km).</li>
                  </ol>`,
                items: [
                  { badge: '1. Voiture', html: calcLine('d', `${v1} × 2,5`, `${fmtFr(d1)} km`) },
                  { badge: '2. Train', html: calcLine('d', `${v2} × 1,25`, `${fmtFr(d2)} km`) },
                  { badge: '3. Cycliste', html: calcLine('d', `${v3} × 0,75`, `${fmtFr(d3)} km`) },
                  { badge: '4. Son', html: calcLine('d', `340 × ${t4} = ${fmtSp(d4)} m`, `${fmtFr(d4 / 1000)} km`) }
                ]
              };
            }
          },
          {
            num: 8, title: 'Calculer une durée de trajet (t = d ÷ v)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Calculer une durée', 'Formule t = d / v'],
            hint: `Applique <strong>t = d ÷ v</strong> pour trouver la durée en heures décimales, puis convertis en <strong>heures et minutes</strong> !`,
            statement: `<p>Calcule la durée de chaque trajet en heures décimales, puis en <strong>heures et minutes</strong> :</p>
              <ol>
                <li><strong>180 km</strong> à la vitesse moyenne de <strong>80 km/h</strong> ;</li>
                <li><strong>135 km</strong> à la vitesse moyenne de <strong>60 km/h</strong> ;</li>
                <li><strong>45 km</strong> à la vitesse moyenne de <strong>60 km/h</strong> ;</li>
                <li><strong>360 km</strong> à la vitesse moyenne de <strong>100 km/h</strong>.</li>
              </ol>`,
            items: [
              { badge: '1', html: calcLine('t', `${frac('180', '80')} = 2,25 h`, '2 h 15 min') },
              { badge: '2', html: calcLine('t', `${frac('135', '60')} = 2,25 h`, '2 h 15 min') },
              { badge: '3', html: calcLine('t', `${frac('45', '60')} = 0,75 h`, '45 min') },
              { badge: '4', html: calcLine('t', `${frac('360', '100')} = 3,6 h`, '3 h 36 min') }
            ],
            generate() {
              const cases = [
                { v: 80, tH: 1.5 },
                { v: 60, tH: 2.25 },
                { v: 80, tH: 0.75 },
                { v: 100, tH: 2.4 }
              ];
              return {
                statement: `<p>Calcule la durée de chaque trajet en heures décimales, puis en <strong>heures et minutes</strong> :</p>
                  <ol>${cases.map(c => `<li><strong>${fmtFr(c.v * c.tH)} km</strong> à la vitesse moyenne de <strong>${c.v} km/h</strong> ;</li>`).join('')}</ol>`,
                items: cases.map((c, i) => ({
                  badge: String(i + 1),
                  html: calcLine('t', `${frac(fmtFr(c.v * c.tH), String(c.v))} = ${fmtFr(c.tH)} h`, fmtHM(c.tH * 60))
                }))
              };
            }
          },
          {
            num: 9, title: 'Vol Air Austral Saint-Denis → Paris-CDG', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calculer une durée', 'Problème concret'],
            hint: `Calcule d'abord la durée du vol en heures avec <strong>t = d ÷ v</strong>.`,
            statement: `<p>La distance aérienne entre Saint-Denis de La Réunion et Paris-CDG est d'environ <strong>9 350 km</strong>. Un avion de ligne vole à la vitesse moyenne de <strong>850 km/h</strong>.</p>
              <ol>
                <li>Calcule la durée de vol (en heures).</li>
                <li>L'avion décolle de Gillot à <strong>21 h 00</strong> (heure de La Réunion). Sachant qu'en hiver il y a <strong>3 heures de décalage</strong> (quand il est 21 h à La Réunion, il est 18 h à Paris), à quelle heure locale atterrit-il à Paris ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Durée du vol', calc: calcLine('Durée', frac('9 350 km', '850 km/h'), '11 heures'), response: `Le vol dure exactement <strong>11 heures</strong>.` },
              { title: 'Question 2 — Heure d’atterrissage à Paris', calc: calcLine('Heure Paris', '18 h 00 + 11 h', '05 h 00 du matin'), response: `L'avion atterrit à Paris à <strong>5 h 00 du matin</strong> (heure locale).` }
            ]
          },
          {
            num: 10, title: "Cherche l'erreur ! (Cohérence des unités)", level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Esprit critique', 'Homogénéité des unités'],
            hint: `Si la vitesse est en <strong>km/h</strong>, le temps doit obligatoirement être en <strong>heures</strong> (pas en minutes) !`,
            statement: `<p>Un scooter roule à <strong>45 km/h</strong> pendant <strong>20 minutes</strong>. Pour calculer la distance parcourue, Enzo écrit : d = 45 × 20 = <strong>900 km</strong>.</p>
              <ol>
                <li>Explique pourquoi le résultat d'Enzo est absurde et quelle erreur il a commise.</li>
                <li>Calcule la vraie distance parcourue.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Erreur d’Enzo', response: `Enzo a multiplié des <strong>km/h</strong> par des <strong>minutes</strong> sans convertir ! (900 km en 20 min, c'est plus rapide qu'un avion de chasse !)` },
              { title: 'Question 2 — Vraie distance', calc: calcLine('d', `45 × ${frac('20', '60')} = 45 × ${frac('1', '3')}`, '15 km'), response: `Le scooter parcourt réellement <strong>15 km</strong>.` }
            ]
          },
          {
            num: 11, title: 'Piège de la vitesse moyenne sur un aller-retour !', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Vitesse moyenne globale', 'Esprit critique'],
            hint: `La vitesse moyenne sur tout le trajet n'est <strong>PAS</strong> la moyenne des deux vitesses ! Calcule la <strong>distance totale</strong> et le <strong>temps total</strong>.`,
            statement: `<p>Une cycliste grimpe un col de <strong>12 km</strong> à la vitesse moyenne de <strong>12 km/h</strong>, puis redescend par la même route (12 km) à <strong>36 km/h</strong>.</p>
              <ol>
                <li>Combien de temps met-elle pour la montée ? Et pour la descente ?</li>
                <li>Calcule sa <strong>vitesse moyenne globale</strong> sur l'aller-retour complet (24 km) et compare avec ${frac('12 + 36', '2')} = 24 km/h.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Temps de montée et de descente', calc: `${calcLine('Montée', frac('12', '12'), '1 h')}<div style="margin-top:6px;">${calcLine('Descente', frac('12', '36'), `${frac('1', '3')} h (20 min)`)}</div>`, response: `Elle met <strong>1 h</strong> à monter et <strong>20 min</strong> à descendre (soit <strong>1 h 20 min = ${frac('4', '3')} h</strong> au total).` },
              { title: 'Question 2 — Vitesse moyenne globale', calc: calcLine('v globale', `24 ÷ ${frac('4', '3')} = 24 × ${frac('3', '4')}`, '18 km/h'), response: `Sa vitesse moyenne globale est de <strong>18 km/h</strong> (et non 24 km/h, car elle a passé 3 fois plus de temps à rouler lentement en montée !).` }
            ],
            generate() {
              const cfg = pick([
                { d: 12, v1: 12, v2: 36, t1Txt: '1 h', t2Txt: '20 min', tNum: 4, tDen: 3, vGlob: 18 },
                { d: 15, v1: 15, v2: 30, t1Txt: '1 h', t2Txt: '30 min', tNum: 3, tDen: 2, vGlob: 20 },
                { d: 20, v1: 20, v2: 60, t1Txt: '1 h', t2Txt: '20 min', tNum: 4, tDen: 3, vGlob: 30 },
                { d: 10, v1: 10, v2: 40, t1Txt: '1 h', t2Txt: '15 min', tNum: 5, tDen: 4, vGlob: 16 }
              ]);
              const naive = (cfg.v1 + cfg.v2) / 2;
              return {
                statement: `<p>Une cycliste grimpe un col de <strong>${cfg.d} km</strong> à la vitesse moyenne de <strong>${cfg.v1} km/h</strong>, puis redescend par la même route (${cfg.d} km) à <strong>${cfg.v2} km/h</strong>.</p>
                  <ol>
                    <li>Combien de temps met-elle pour la montée ? Et pour la descente ?</li>
                    <li>Calcule sa <strong>vitesse moyenne globale</strong> sur l'aller-retour complet (${2 * cfg.d} km) et compare avec ${frac(`${cfg.v1} + ${cfg.v2}`, '2')} = ${naive} km/h.</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Temps de montée et de descente', calc: `${calcLine('Montée', frac(String(cfg.d), String(cfg.v1)), cfg.t1Txt)}<div style="margin-top:6px;">${calcLine('Descente', frac(String(cfg.d), String(cfg.v2)), cfg.t2Txt)}</div>`, response: `Temps total : <strong>${frac(String(cfg.tNum), String(cfg.tDen))} h</strong>.` },
                  { title: 'Question 2 — Vitesse moyenne globale', calc: calcLine('v globale', `${2 * cfg.d} ÷ ${frac(String(cfg.tNum), String(cfg.tDen))} = ${2 * cfg.d} × ${frac(String(cfg.tDen), String(cfg.tNum))}`, `${cfg.vGlob} km/h`), response: `Sa vitesse moyenne globale est de <strong>${cfg.vGlob} km/h</strong> (et non ${naive} km/h !).` }
                ]
              };
            }
          },
          {
            num: 12, title: 'Le Grand Raid — Diagonale des Fous', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Calculer une durée', 'Problème concret'],
            hint: `Calcule la durée totale de course avec <strong>t = 165 ÷ 6,6</strong>, puis ajoute cette durée au départ (jeudi à 22 h 00).`,
            statement: `<p>Lors du Grand Raid à La Réunion, un traileur prend le départ à Saint-Pierre le <strong>jeudi à 22 h 00</strong> pour parcourir <strong>165 km</strong> jusqu'à Saint-Denis. Il maintient une vitesse moyenne (pauses comprises) de <strong>6,6 km/h</strong>.</p>
              <ol>
                <li>Combien d'heures met-il pour terminer la course ?</li>
                <li>Quel jour et à quelle heure franchit-il la ligne d'arrivée au stade de La Redoute ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Durée totale de course', calc: calcLine('Durée', frac('165 km', '6,6 km/h'), '25 heures'), response: `Le traileur met <strong>25 heures</strong> pour boucler la Diagonale des Fous.` },
              { title: 'Question 2 — Jour et heure d’arrivée', calc: calcLine('Arrivée', 'Jeudi 22 h + 24 h + 1 h', 'Vendredi à 23 h 00'), response: `Il franchit la ligne d'arrivée le <strong>vendredi à 23 h 00</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { d: 165, v: 6.6, h: 25, arr: 'Vendredi à 23 h 00' },
                { d: 165, v: 5.5, h: 30, arr: 'Samedi à 04 h 00' },
                { d: 165, v: 5.0, h: 33, arr: 'Samedi à 07 h 00' },
                { d: 168, v: 6.0, h: 28, arr: 'Samedi à 02 h 00' }
              ]);
              return {
                hint: `Calcule la durée totale avec <strong>t = ${cfg.d} ÷ ${fmtFr(cfg.v)}</strong>, puis ajoute cette durée au départ (jeudi à 22 h 00).`,
                statement: `<p>Lors du Grand Raid à La Réunion, un traileur prend le départ à Saint-Pierre le <strong>jeudi à 22 h 00</strong> pour parcourir <strong>${cfg.d} km</strong> jusqu'à Saint-Denis. Il maintient une vitesse moyenne (pauses comprises) de <strong>${fmtFr(cfg.v)} km/h</strong>.</p>
                  <ol>
                    <li>Combien d'heures met-il pour terminer la course ?</li>
                    <li>Quel jour et à quelle heure franchit-il la ligne d'arrivée au stade de La Redoute ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Durée totale de course', calc: calcLine('Durée', frac(`${cfg.d} km`, `${fmtFr(cfg.v)} km/h`), `${cfg.h} heures`), response: `Le traileur met <strong>${cfg.h} heures</strong> pour boucler la Diagonale des Fous.` },
                  { title: 'Question 2 — Jour et heure d’arrivée', calc: calcLine('Arrivée', `Jeudi 22 h + ${cfg.h} h`, cfg.arr), response: `Il franchit la ligne d'arrivée le <strong>${cfg.arr.toLowerCase()}</strong>.` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 3 : CONVERSIONS km/h ↔ m/s & LECTURE GRAPHIQUE
       * ==================================================================== */
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Conversions km/h ↔ m/s & Graphiques',
        exercises: [
          {
            num: 13, title: 'Convertir km/h ↔ m/s', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Conversion km/h en m/s', 'Conversion m/s en km/h'],
            hint: `• De <strong>km/h vers m/s</strong> : on <strong>divise par 3,6</strong>.<br>• De <strong>m/s vers km/h</strong> : on <strong>multiplie par 3,6</strong>.`,
            statement: `<p>Effectue les conversions de vitesses suivantes :</p>
              <table class="math-table">
                <thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>
                <tbody><tr><td>36 km/h = … m/s</td><td>90 km/h = … m/s</td><td>108 km/h = … m/s</td></tr></tbody>
              </table>
              <table class="math-table">
                <thead><tr><th>D</th><th>E</th><th>F</th></tr></thead>
                <tbody><tr><td>15 m/s = … km/h</td><td>30 m/s = … km/h</td><td>12,5 m/s = … km/h</td></tr></tbody>
              </table>`,
            items: [
              { badge: 'A', html: calcLine('36 km/h', '36 ÷ 3,6', '10 m/s') },
              { badge: 'B', html: calcLine('90 km/h', '90 ÷ 3,6', '25 m/s') },
              { badge: 'C', html: calcLine('108 km/h', '108 ÷ 3,6', '30 m/s') },
              { badge: 'D', html: calcLine('15 m/s', '15 × 3,6', '54 km/h') },
              { badge: 'E', html: calcLine('30 m/s', '30 × 3,6', '108 km/h') },
              { badge: 'F', html: calcLine('12,5 m/s', '12,5 × 3,6', '45 km/h') }
            ],
            generate() {
              const p1 = shuffle([[18, 5], [36, 10], [54, 15], [72, 20], [90, 25], [108, 30], [126, 35], [144, 40]]).slice(0, 6);
              return {
                statement: `<p>Effectue les conversions de vitesses suivantes :</p>
                  <table class="math-table"><thead><tr><th>A</th><th>B</th><th>C</th></tr></thead><tbody><tr><td>${p1[0][0]} km/h = … m/s</td><td>${p1[1][0]} km/h = … m/s</td><td>${p1[2][0]} km/h = … m/s</td></tr></tbody></table>
                  <table class="math-table"><thead><tr><th>D</th><th>E</th><th>F</th></tr></thead><tbody><tr><td>${p1[3][1]} m/s = … km/h</td><td>${p1[4][1]} m/s = … km/h</td><td>${p1[5][1]} m/s = … km/h</td></tr></tbody></table>`,
                items: [
                  { badge: 'A', html: calcLine(`${p1[0][0]} km/h`, '', `${p1[0][1]} m/s`) },
                  { badge: 'B', html: calcLine(`${p1[1][0]} km/h`, '', `${p1[1][1]} m/s`) },
                  { badge: 'C', html: calcLine(`${p1[2][0]} km/h`, '', `${p1[2][1]} m/s`) },
                  { badge: 'D', html: calcLine(`${p1[3][1]} m/s`, '', `${p1[3][0]} km/h`) },
                  { badge: 'E', html: calcLine(`${p1[4][1]} m/s`, '', `${p1[4][0]} km/h`) },
                  { badge: 'F', html: calcLine(`${p1[5][1]} m/s`, '', `${p1[5][0]} km/h`) }
                ]
              };
            }
          },
          {
            num: 14, title: 'Sécurité routière : Distance de réaction (1 seconde)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Conversion km/h en m/s', 'Sécurité routière'],
            hint: `Pendant <strong>1 seconde</strong> de temps de réaction, la voiture parcourt exactement sa vitesse exprimée en <strong>m/s</strong> !`,
            statement: `<p>Lorsqu'un conducteur voit un obstacle, il lui faut environ <strong>1 seconde</strong> avant de commencer à appuyer sur la pédale de frein : c'est le <strong>temps de réaction</strong>.</p>
              <p>Calcule la distance parcourue pendant cette seule seconde de réaction lorsque la voiture roule à :</p>
              <ol>
                <li><strong>54 km/h</strong> (en ville) ;</li>
                <li><strong>90 km/h</strong> (sur route) ;</li>
                <li><strong>108 km/h</strong> (sur voie rapide).</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — À 54 km/h', calc: calcLine('d', '54 ÷ 3,6 = 15 m/s × 1 s', '15 m'), response: `À 54 km/h, la voiture parcourt <strong>15 m</strong> avant même de freiner.` },
              { title: 'Question 2 — À 90 km/h', calc: calcLine('d', '90 ÷ 3,6 = 25 m/s × 1 s', '25 m'), response: `À 90 km/h, elle parcourt <strong>25 m</strong>.` },
              { title: 'Question 3 — À 108 km/h', calc: calcLine('d', '108 ÷ 3,6 = 30 m/s × 1 s', '30 m'), response: `À 108 km/h, elle parcourt <strong>30 m</strong> (la longueur de 6 voitures !).` }
            ],
            generate() {
              const v1 = pick([36, 54]), v2 = pick([72, 90]), v3 = pick([108, 126]);
              return {
                statement: `<p>Lorsqu'un conducteur voit un obstacle, il lui faut environ <strong>1 seconde</strong> avant de commencer à appuyer sur la pédale de frein : c'est le <strong>temps de réaction</strong>.</p>
                  <p>Calcule la distance parcourue pendant cette seule seconde de réaction lorsque la voiture roule à :</p>
                  <ol>
                    <li><strong>${v1} km/h</strong> (en ville) ;</li>
                    <li><strong>${v2} km/h</strong> (sur route) ;</li>
                    <li><strong>${v3} km/h</strong> (sur voie rapide).</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — À ${v1} km/h`, calc: calcLine('d', `${v1} ÷ 3,6 = ${v1 / 3.6} m/s × 1 s`, `${v1 / 3.6} m`), response: `À ${v1} km/h, la voiture parcourt <strong>${v1 / 3.6} m</strong> avant même de freiner.` },
                  { title: `Question 2 — À ${v2} km/h`, calc: calcLine('d', `${v2} ÷ 3,6 = ${v2 / 3.6} m/s × 1 s`, `${v2 / 3.6} m`), response: `À ${v2} km/h, elle parcourt <strong>${v2 / 3.6} m</strong>.` },
                  { title: `Question 3 — À ${v3} km/h`, calc: calcLine('d', `${v3} ÷ 3,6 = ${v3 / 3.6} m/s × 1 s`, `${v3 / 3.6} m`), response: `À ${v3} km/h, elle parcourt <strong>${v3 / 3.6} m</strong>.` }
                ]
              };
            }
          },
          {
            num: 15, title: 'Lire un graphique distance–temps', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Lecture graphique', 'Mouvement uniforme et arrêt'],
            hint: `Un segment <strong>horizontal</strong> sur un graphique distance–temps signifie que la distance n'augmente plus : le véhicule est <strong>à l'arrêt</strong> !`,
            statement: `<p>Le graphique ci-dessous représente la distance parcourue par une voiture en fonction du temps :</p>
              <div class="svg-row">${svgDistanceTimeGraph()}</div>
              <ol>
                <li>Quelle distance la voiture a-t-elle parcourue au bout de <strong>1 h 30 min</strong> ? Quelle était sa vitesse sur cette 1<sup>re</sup> partie ?</li>
                <li>Que se passe-t-il entre <strong>1 h 30 min et 2 h</strong> ?</li>
                <li>Calcule la vitesse moyenne sur l'ensemble du trajet de <strong>3 h 30 min</strong> (arrondir au dixième).</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Première partie (0 h à 1,5 h)', calc: calcLine('v1', frac('90 km', '1,5 h'), '60 km/h'), response: `Au bout de 1 h 30 min, elle a parcouru <strong>90 km</strong> à la vitesse de <strong>60 km/h</strong>.` },
              { title: 'Question 2 — Entre 1,5 h et 2 h', response: `La distance reste bloquée à 90 km : la voiture a fait une <strong>pause de 30 minutes</strong>.` },
              { title: 'Question 3 — Vitesse moyenne globale', calc: calcLine('v globale', frac('180 km', '3,5 h'), '51,4 km/h', '≈'), response: `Sur tout le trajet (pause comprise), sa vitesse moyenne est d'environ <strong>51,4 km/h</strong>.` }
            ]
          },
          {
            num: 16, title: 'Comparer des vitesses dans des unités différentes', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Comparaison de grandeurs composées', 'Conversion km/h ↔ m/s'],
            hint: `Convertis toutes les vitesses dans la <strong>même unité</strong> (par exemple en <strong>km/h</strong>) pour pouvoir les comparer !`,
            statement: `<p>Classe ces quatre performances de la plus lente à la plus rapide :</p>
              <ul>
                <li><strong>Un sprinteur :</strong> 10 m/s ;</li>
                <li><strong>Un cycliste :</strong> 42 km/h ;</li>
                <li><strong>Un requin mako :</strong> 20 m/s ;</li>
                <li><strong>Un cheval au galop :</strong> 1 km par minute.</li>
              </ul>`,
            steps: [
              {
                title: 'Étape 1 — Tout convertir en km/h',
                calc: `${calcLine('Sprinteur', '10 × 3,6', '36 km/h')}<div style="margin-top:6px;">${calcLine('Requin mako', '20 × 3,6', '72 km/h')}</div><div style="margin-top:6px;">${calcLine('Cheval', '1 km × 60 min', '60 km/h')}</div>`,
                response: `Sprinteur : <strong>36 km/h</strong> • Cycliste : <strong>42 km/h</strong> • Cheval : <strong>60 km/h</strong> • Requin : <strong>72 km/h</strong>.`
              },
              { title: 'Étape 2 — Classement croissant', response: `Du plus lent au plus rapide : <strong>Sprinteur &lt; Cycliste &lt; Cheval &lt; Requin mako</strong>.` }
            ]
          },
          {
            num: 17, title: 'Le TGV et le tunnel (Longueur du train !)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Conversion km/h en m/s', 'Problème concret'],
            hint: `Pour que l'arrière du train sorte complètement du tunnel, l'avant du train doit parcourir <strong>la longueur du tunnel + la longueur du train</strong> !`,
            statement: `<p>Un TGV de <strong>200 m de long</strong> roule à la vitesse constante de <strong>216 km/h</strong> et s'engage dans un tunnel de <strong>1 600 m de long</strong>.</p>
              <ol>
                <li>Convertis la vitesse du TGV en <strong>m/s</strong>.</li>
                <li>Quelle distance totale doit parcourir l'avant du train entre son entrée dans le tunnel et la sortie complète du dernier wagon ?</li>
                <li>Combien de secondes dure la traversée complète du tunnel ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Vitesse en m/s', calc: calcLine('v', frac('216', '3,6'), '60 m/s'), response: `Le TGV roule à <strong>60 m/s</strong>.` },
              { title: 'Question 2 — Distance totale', calc: calcLine('d', '1 600 + 200', '1 800 m'), response: `La distance totale à parcourir est de <strong>1 800 m</strong>.` },
              { title: 'Question 3 — Durée de traversée', calc: calcLine('t', frac('1 800 m', '60 m/s'), '30 secondes'), response: `La traversée complète dure exactement <strong>30 secondes</strong>.` }
            ]
          },
          {
            num: 18, title: 'Défi : À quelle heure le scooter rattrape-t-il le vélo ?', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Raisonnement et modélisation', 'Distance, vitesse et temps'],
            hint: `Calcule d'abord l'avance (en km) prise par le vélo entre 9 h 00 et 9 h 30, puis regarde de combien de km le scooter se rapproche chaque heure !`,
            statement: `<p>Un cycliste part de chez lui à <strong>9 h 00</strong> à la vitesse de <strong>20 km/h</strong>. Son frère part en scooter sur la même route à <strong>9 h 30</strong> à la vitesse de <strong>40 km/h</strong>.</p>
              <ol>
                <li>Quelle avance (en km) le cycliste a-t-il à <strong>9 h 30</strong> ?</li>
                <li>À quelle heure et à quelle distance de la maison le scooter rattrapera-t-il le cycliste ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Avance du cycliste à 9 h 30', calc: calcLine('Avance', '20 km/h × 0,5 h', '10 km'), response: `À 9 h 30, le cycliste a <strong>10 km</strong> d'avance.` },
              { title: 'Question 2 — Rattrapage', calc: `${calcLine('Gain par heure', '40 − 20', '20 km/h')}<div style="margin-top:6px;">${calcLine('Temps', frac('10 km', '20 km/h'), '0,5 h (30 min)')}</div>`, response: `Le scooter met <strong>30 min</strong> pour combler les 10 km : il le rattrape à <strong>10 h 00</strong>, à <strong>20 km</strong> de la maison.` }
            ]
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 4 : AUTRES GRANDEURS COMPOSÉES & DÉFIS BREVET
       * ==================================================================== */
      {
        id: 4, shortName: 'F4', fullName: 'Feuille 4 : Débit, Énergie, Masse volumique & Défis',
        exercises: [
          {
            num: 19, title: 'Débit d’un robinet ou d’une pompe (L/min et m³/h)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Débit d’un fluide', 'Grandeurs composées'],
            hint: `Débit = <strong>Volume ÷ Temps</strong>. Pour passer de L/min à L/h, multiplie par 60 !`,
            statement: `<p>Calcule la grandeur demandée :</p>
              <ol>
                <li>Un arrosoir de <strong>12 L</strong> se remplit en <strong>40 secondes</strong>. Quel est le débit du robinet en <strong>L/min</strong> ?</li>
                <li>Une douche a un débit de <strong>15 L/min</strong>. Quelle quantité d'eau consomme une douche de <strong>8 minutes</strong> ?</li>
                <li>Une pompe a un débit de <strong>50 L/min</strong>. Exprime ce débit en <strong>L/h</strong>, puis en <strong>m³/h</strong>.</li>
              </ol>`,
            items: [
              { badge: '1. Débit', html: calcLine('Q', `12 L ÷ ${frac('2', '3')} min`, '18 L/min') },
              { badge: '2. Volume', html: calcLine('V', '15 L/min × 8 min', '120 L') },
              { badge: '3. Pompe', html: calcLine('Q', '50 × 60 = 3 000 L/h', '3 m³/h') }
            ],
            generate() {
              const q1 = pick([12, 15, 18, 24]), v1 = q1 / 2;
              const q2 = pick([10, 12, 14, 16]), t2 = randInt(5, 10);
              const q3 = pick([25, 50, 75, 100]);
              return {
                statement: `<p>Calcule la grandeur demandée :</p>
                  <ol>
                    <li>Un seau de <strong>${v1} L</strong> se remplit en <strong>30 secondes</strong> (0,5 min). Quel est le débit en <strong>L/min</strong> ?</li>
                    <li>Une douche a un débit de <strong>${q2} L/min</strong>. Quelle quantité d'eau consomme une douche de <strong>${t2} minutes</strong> ?</li>
                    <li>Une pompe a un débit de <strong>${q3} L/min</strong>. Exprime ce débit en <strong>L/h</strong>, puis en <strong>m³/h</strong>.</li>
                  </ol>`,
                items: [
                  { badge: '1. Débit', html: calcLine('Q', frac(`${v1} L`, '0,5 min'), `${q1} L/min`) },
                  { badge: '2. Volume', html: calcLine('V', `${q2} × ${t2}`, `${q2 * t2} L`) },
                  { badge: '3. Pompe', html: calcLine('Q', `${q3} × 60 = ${fmtSp(q3 * 60)} L/h`, `${fmtFr((q3 * 60) / 1000)} m³/h`) }
                ]
              };
            }
          },
          {
            num: 20, title: 'Recharge d’une voiture électrique (Puissance & kWh)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Énergie électrique (kWh)', 'Grandeur produit'],
            hint: `Énergie (en kWh) = <strong>Puissance (en kW) × Durée (en h)</strong>.`,
            statement: `<p>Une voiture électrique est branchée sur une borne domestique délivrant une puissance de <strong>7,4 kW</strong> pendant <strong>4 h 30 min</strong>.</p>
              <ol>
                <li>Quelle quantité d'énergie électrique (en <strong>kWh</strong>) la batterie a-t-elle reçue ?</li>
                <li>À La Réunion, le tarif du kWh est d'environ <strong>0,22 €</strong>. Combien coûte cette recharge ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Énergie reçue (kWh)', calc: calcLine('E', '7,4 kW × 4,5 h', '33,3 kWh'), response: `La batterie a reçu <strong>33,3 kWh</strong> d'énergie.` },
              { title: 'Question 2 — Coût de la recharge', calc: calcLine('Coût', '33,3 × 0,22', '7,33 €', '≈'), response: `Cette recharge coûte environ <strong>7,33 €</strong>.` }
            ],
            generate() {
              const cfg = pick([
                { p: 7.4, durTxt: '4 h 30 min', h: 4.5 },
                { p: 7.4, durTxt: '5 h 00 min', h: 5.0 },
                { p: 11,  durTxt: '3 h 30 min', h: 3.5 },
                { p: 3.7, durTxt: '6 h 00 min', h: 6.0 }
              ]);
              const e = Math.round(cfg.p * cfg.h * 100) / 100;
              const cost = fmtFr(Math.round(e * 0.22 * 100) / 100);
              return {
                statement: `<p>Une voiture électrique est branchée sur une borne domestique délivrant une puissance de <strong>${fmtFr(cfg.p)} kW</strong> pendant <strong>${cfg.durTxt}</strong>.</p>
                  <ol>
                    <li>Quelle quantité d'énergie électrique (en <strong>kWh</strong>) la batterie a-t-elle reçue ?</li>
                    <li>À La Réunion, le tarif du kWh est d'environ <strong>0,22 €</strong>. Combien coûte cette recharge ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Énergie reçue (kWh)', calc: calcLine('E', `${fmtFr(cfg.p)} kW × ${fmtFr(cfg.h)} h`, `${fmtFr(e)} kWh`), response: `La batterie a reçu <strong>${fmtFr(e)} kWh</strong> d'énergie.` },
                  { title: 'Question 2 — Coût de la recharge', calc: calcLine('Coût', `${fmtFr(e)} × 0,22`, `${cost} €`, '≈'), response: `Cette recharge coûte environ <strong>${cost} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 21, title: 'Physique-Chimie : Identifier un métal par sa masse volumique', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Interdisciplinarité (Physique-Chimie)', 'Masse volumique'],
            hint: `Calcule la masse volumique <strong>ρ = Masse ÷ Volume</strong> (en g/cm³), puis compare avec les valeurs du tableau !`,
            statement: `<p>Un bloc métallique massif a un volume de <strong>25 cm³</strong> et pèse <strong>224 g</strong>. Voici les masses volumiques de 4 métaux :</p>
              <table class="math-table">
                <thead><tr><th>Métal</th><th>Aluminium</th><th>Fer</th><th>Cuivre</th><th>Or</th></tr></thead>
                <tbody><tr><td class="row-label">Masse volumique (g/cm³)</td><td>2,7</td><td>7,9</td><td>8,96</td><td>19,3</td></tr></tbody>
              </table>
              <p>Calcule la masse volumique de ce bloc et identifie le métal dont il est constitué.</p>`,
            steps: [
              { title: 'Calcul de la masse volumique ρ', calc: calcLine('ρ', frac('224 g', '25 cm³'), '8,96 g/cm³'), response: `On obtient <strong>8,96 g/cm³</strong> : ce bloc est en <strong>cuivre</strong> !` }
            ],
            generate() {
              const cfg = pick([
                { metal: 'aluminium', rho: 2.7,  vol: 50, m: 135 },
                { metal: 'fer',       rho: 7.9,  vol: 20, m: 158 },
                { metal: 'cuivre',    rho: 8.96, vol: 25, m: 224 },
                { metal: 'or',        rho: 19.3, vol: 10, m: 193 }
              ]);
              return {
                statement: `<p>Un bloc métallique massif a un volume de <strong>${cfg.vol} cm³</strong> et pèse <strong>${cfg.m} g</strong>. Voici les masses volumiques de 4 métaux :</p>
                  <table class="math-table">
                    <thead><tr><th>Métal</th><th>Aluminium</th><th>Fer</th><th>Cuivre</th><th>Or</th></tr></thead>
                    <tbody><tr><td class="row-label">Masse volumique (g/cm³)</td><td>2,7</td><td>7,9</td><td>8,96</td><td>19,3</td></tr></tbody>
                  </table>
                  <p>Calcule la masse volumique de ce bloc et identifie le métal dont il est constitué.</p>`,
                steps: [
                  { title: 'Calcul de la masse volumique ρ', calc: calcLine('ρ', frac(`${cfg.m} g`, `${cfg.vol} cm³`), `${fmtFr(cfg.rho)} g/cm³`), response: `On obtient <strong>${fmtFr(cfg.rho)} g/cm³</strong> : ce bloc est en <strong>${cfg.metal}</strong> !` }
                ]
              };
            }
          },
          {
            num: 22, title: 'Géographie : Densité de population à La Réunion', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Interdisciplinarité (Géographie)', 'Densité de population'],
            hint: `Densité de population = <strong>Nombre d'habitants ÷ Superficie (en km²)</strong>.`,
            statement: `<p>L'île de La Réunion a une superficie d'environ <strong>2 512 km²</strong> et compte environ <strong>885 000 habitants</strong>.</p>
              <ol>
                <li>Calcule la densité de population moyenne de La Réunion (arrondir à l'unité, en hab./km²).</li>
                <li>La commune du Port a une superficie de <strong>16,6 km²</strong> et compte environ <strong>33 200 habitants</strong>. Quelle est sa densité de population ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Densité de La Réunion', calc: calcLine('Densité', frac('885 000', '2 512'), '352 hab./km²', '≈'), response: `La densité moyenne de l'île est d'environ <strong>352 hab./km²</strong>.` },
              { title: 'Question 2 — Densité du Port', calc: calcLine('Densité Le Port', frac('33 200', '16,6'), '2 000 hab./km²'), response: `La commune du Port a une densité de <strong>2 000 hab./km²</strong>.` }
            ]
          },
          {
            num: 23, title: 'Orage : Éclair et Tonnerre', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Vitesse du son', 'Distance et conversion'],
            hint: `La lumière arrive quasi instantanément : le retard de 7,5 s correspond au temps mis par le <strong>son (340 m/s)</strong> pour parcourir la distance !`,
            statement: `<p>Pendant un orage, Chloé voit un éclair et entend le coup de tonnerre <strong>7,5 secondes</strong> plus tard. La vitesse du son dans l'air est de <strong>340 m/s</strong>.</p>
              <p>À quelle distance (en <strong>mètres</strong>, puis en <strong>kilomètres</strong>) l'éclair est-il tombé ?</p>`,
            steps: [
              { title: 'Calcul de la distance de l’orage', calc: calcLine('d', '340 m/s × 7,5 s = 2 550 m', '2,55 km'), response: `L'éclair est tombé à <strong>2 550 m</strong>, soit <strong>2,55 km</strong>.` }
            ],
            generate() {
              const t = pick([3.5, 4.5, 5, 6, 7.5, 8.5]);
              const dm = Math.round(340 * t);
              const dkm = fmtFr(dm / 1000);
              return {
                hint: `Le retard de ${fmtFr(t)} s correspond au temps mis par le <strong>son (340 m/s)</strong> pour parcourir la distance !`,
                statement: `<p>Pendant un orage, Chloé voit un éclair et entend le coup de tonnerre <strong>${fmtFr(t)} secondes</strong> plus tard. La vitesse du son dans l'air est de <strong>340 m/s</strong>.</p>
                  <p>À quelle distance (en <strong>mètres</strong>, puis en <strong>kilomètres</strong>) l'éclair est-il tombé ?</p>`,
                steps: [
                  { title: 'Calcul de la distance de l’orage', calc: calcLine('d', `340 m/s × ${fmtFr(t)} s = ${dm.toLocaleString('fr-FR')} m`, `${dkm} km`), response: `L'éclair est tombé à <strong>${dm.toLocaleString('fr-FR')} m</strong>, soit <strong>${dkm} km</strong>.` }
                ]
              };
            }
          },
          {
            num: 24, title: 'Tâche complexe (Brevet) : Parcours en 3 étapes', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Tâche complexe', 'Vitesse, distance, durée & vitesse moyenne globale'],
            hint: `Calcule la <strong>distance totale</strong> et la <strong>durée totale</strong> sur l'ensemble des 3 étapes avant de calculer la vitesse moyenne globale !`,
            statement: `<p>Un automobiliste effectue un trajet en 3 étapes :</p>
              <ul>
                <li><strong>Étape 1 (ville) :</strong> il roule à <strong>45 km/h</strong> pendant <strong>20 minutes</strong> ;</li>
                <li><strong>Étape 2 (route) :</strong> il parcourt <strong>60 km</strong> en <strong>45 minutes</strong> ;</li>
                <li><strong>Étape 3 (voie rapide) :</strong> il parcourt <strong>55 km</strong> à <strong>110 km/h</strong>.</li>
              </ul>
              <ol>
                <li>Calcule la distance de l'étape 1 et la durée de l'étape 3.</li>
                <li>Quelle est la <strong>distance totale</strong> et quelle est la <strong>durée totale</strong> du trajet ?</li>
                <li>Calcule la <strong>vitesse moyenne globale</strong> sur l'ensemble du trajet.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Étape 1 (distance) & Étape 3 (durée)', calc: `${calcLine('d1', `45 × ${frac('1', '3')}`, '15 km')}<div style="margin-top:6px;">${calcLine('t3', frac('55', '110'), '0,5 h (30 min)')}</div>`, response: `Étape 1 : <strong>15 km</strong> • Étape 3 : <strong>30 min (0,5 h)</strong>.` },
              { title: 'Question 2 — Bilan total', calc: `${calcLine('Distance totale', '15 + 60 + 55', '130 km')}<div style="margin-top:6px;">${calcLine('Durée totale', '20 min + 45 min + 30 min = 95 min', `${frac('95', '60')} h (1 h 35 min)`)}</div>`, response: `Distance totale = <strong>130 km</strong> ; Durée totale = <strong>1 h 35 min</strong>.` },
              { title: 'Question 3 — Vitesse moyenne globale', calc: calcLine('v globale', `130 ÷ ${frac('95', '60')} = ${frac('130 × 60', '95')}`, '82,1 km/h', '≈'), response: `La vitesse moyenne globale sur l'ensemble du trajet est d'environ <strong>82,1 km/h</strong>.` }
            ]
          }
        ]
      }
    ]
  });
})();
