/* ==========================================================================
 * CHAPITRE 18 : PENSÉE INFORMATIQUE / SCRATCH (4e — BO 2026)
 * Fichier autonome : s'enregistre automatiquement via window.registerChapter()
 * ========================================================================== */
(function () {
  const { frac, xVar, calcLine, fmtFr, randInt, pick } = window.MathTools;

  // Rendu visuel fidèle de blocs Scratch 3.0 (compatible vidéoprojection ET export PDF)
  const SCRATCH_COLORS = {
    event:   { bg: '#eab308', bd: '#ca8a04', fg: '#ffffff' },
    motion:  { bg: '#3b82f6', bd: '#2563eb', fg: '#ffffff' },
    looks:   { bg: '#9333ea', bd: '#7e22ce', fg: '#ffffff' },
    sensing: { bg: '#06b6d4', bd: '#0891b2', fg: '#ffffff' },
    control: { bg: '#f97316', bd: '#ea580c', fg: '#ffffff' },
    var:     { bg: '#ea580c', bd: '#c2410c', fg: '#ffffff' },
    pen:     { bg: '#0d9488', bd: '#0f766e', fg: '#ffffff' }
  };

  const sPill = (txt, bg = '#ffffff', fg = '#0f172a') =>
    `<span style="display:inline-block; background:${bg}; color:${fg}; padding:1px 7px; border-radius:999px; font-weight:800; font-size:0.9em; margin:0 2px; border:1px solid rgba(0,0,0,0.18);">${txt}</span>`;
  const sOp = (txt) =>
    `<span style="display:inline-block; background:#22c55e; color:#ffffff; padding:1px 8px; border-radius:999px; font-weight:800; font-size:0.9em; margin:0 2px; border:1px solid #15803d;">${txt}</span>`;
  const sVar = (txt) =>
    `<span style="display:inline-block; background:#ea580c; color:#ffffff; padding:1px 8px; border-radius:999px; font-weight:800; font-size:0.9em; margin:0 2px; border:1px solid #9a3412;">${txt}</span>`;
  const sSens = (txt) =>
    `<span style="display:inline-block; background:#06b6d4; color:#ffffff; padding:1px 8px; border-radius:999px; font-weight:800; font-size:0.9em; margin:0 2px; border:1px solid #0e7490;">${txt}</span>`;

  function scratchScript(lines, caption = '') {
    // lines: [{ type, text, indent }]
    const htmlLines = lines.map(l => {
      const c = SCRATCH_COLORS[l.type] || SCRATCH_COLORS.control;
      const ml = (l.indent || 0) * 20;
      const br = l.type === 'event' ? '14px 14px 6px 6px' : '6px';
      return `<div style="margin-left:${ml}px; margin-bottom:3px; padding:5px 11px; border-radius:${br}; background:${c.bg}; border:1.5px solid ${c.bd}; color:${c.fg}; font-family:'Segoe UI',system-ui,sans-serif; font-size:0.88em; font-weight:700; width:fit-content; max-width:100%; box-shadow:0 1px 2px rgba(0,0,0,0.12);">${l.text}</div>`;
    }).join('');
    return `
      <div class="svg-box" style="align-items:flex-start; background:#f8fafc; padding:12px 16px;">
        <div style="display:flex; flex-direction:column; align-items:flex-start;">${htmlLines}</div>
        ${caption ? `<div class="svg-caption" style="align-self:center; margin-top:4px;">${caption}</div>` : ''}
      </div>`;
  }

  window.registerChapter({
    id: 'pensee-informatique-scratch',
    tag: 'Chapitre 18',
    title: 'Pensée informatique (Scratch)',
    fullTitle: 'Chapitre 18 : Pensée informatique & Algorithmique (Scratch)',
    description: '3 feuilles • 18 exercices avec blocs Scratch visuels (BO 2026) : Conditions (et/ou), Boucles, Variables, Géométrie, Calcul littéral & Brevet.',
    pronoteChapter: 'Algorithmique et programmation — Pensée informatique (Scratch)',
    hasBarModels: false,
    buildMethodSummary(notionsArr) {
      const lines = ["• Instruction conditionnelle : « si <condition> alors ... sinon ... » exécute un bloc différent selon que la condition (<, >, =) est Vraie ou Fausse."];
      if (notionsArr.some(n => n.toLowerCase().includes('variable') || n.toLowerCase().includes('compteur'))) {
        lines.push("• Variable : espace mémoire nommé dont la valeur peut être initialisée (« mettre x à 0 ») puis modifiée (« ajouter 1 à x ») dans une boucle.");
      }
      if (notionsArr.some(n => n.toLowerCase().includes('polygone') || n.toLowerCase().includes('boucle'))) {
        lines.push("• Tracé de polygone régulier à n côtés : on répète n fois « avancer de L pas » puis « tourner de 360 / n degrés ».");
      }
      return lines.join('\n');
    },
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card">
          <h3>🔀 1. Conditions &amp; « si … alors … sinon »</h3>
          <p style="margin:0;">Une condition utilise <strong>&lt;</strong>, <strong>&gt;</strong> ou <strong>=</strong> et renvoie <em>Vrai</em> ou <em>Faux</em>.</p>
          <div class="method-formula" style="font-size:0.87rem; text-align:left;">
            • Condition <strong>Vraie</strong> → bloc <strong>alors</strong>.<br>
            • Condition <strong>Fausse</strong> → bloc <strong>sinon</strong>.
          </div>
          <div class="method-example"><strong>💡 Exemple :</strong> <em>si réponse &lt; 100 alors dire « &lt; 3 chiffres » sinon dire « ≥ 3 chiffres »</em>.<br>Si l'utilisateur saisit <strong>125</strong>, la condition est fausse → le lutin dit <strong>« ≥ 3 chiffres »</strong>.</div>
        </div>

        <div class="method-card">
          <h3>📦 2. Variable &amp; Compteur dans une boucle</h3>
          <p style="margin:0;">Une <strong>variable</strong> est une boîte nommée qui stocke une valeur modifiable.</p>
          <ul style="margin:4px 0 6px 18px; padding:0; font-size:0.9rem;">
            <li><strong>Initialiser :</strong> « mettre <em>compteur</em> à 0 » <strong>avant</strong> la boucle.</li>
            <li><strong>Incrémenter :</strong> « ajouter 1 à <em>compteur</em> » <strong>dans</strong> la boucle.</li>
          </ul>
          <div class="method-example"><strong>💡 Exemple :</strong> Pour compter le nombre de « 6 » sur 100 lancers : <em>mettre nb_six à 0</em>, puis <em>répéter 100 fois : si dé = 6 alors ajouter 1 à nb_six</em>.</div>
        </div>

        <div class="method-card">
          <h3>🔷 3. Tracer un polygone régulier (n côtés)</h3>
          <p style="margin:0;">Pour fermer un polygone régulier à <em>n</em> côtés, le lutin tourne au total de <strong>360°</strong> :</p>
          <div class="method-formula" style="font-size:0.9rem;">répéter <strong>n</strong> fois : avancer de L pas, tourner de <strong>360 ÷ n</strong> degrés</div>
          <div class="method-example"><strong>💡 Exemples :</strong><br>• <strong>Carré (n = 4) :</strong> répéter 4 fois, tourner de 360 ÷ 4 = <strong>90°</strong>.<br>• <strong>Pentagone (n = 5) :</strong> répéter 5 fois, tourner de 360 ÷ 5 = <strong>72°</strong>.</div>
        </div>

        <div class="method-card">
          <h3>🐛 4. Pièges classiques à éviter</h3>
          <div class="method-warn">⚠️ Mettre « mettre compteur à 0 » <strong>à l'intérieur</strong> de la boucle remet le compteur à zéro à chaque tour !</div>
          <div class="method-example"><strong>💡 Exemple (Triangle équilatéral, n = 3) :</strong> le lutin doit tourner de l'angle extérieur 360 ÷ 3 = <strong>120°</strong> (et surtout pas 60° !).</div>
        </div>
      </div>`,
    flashGenerators: [
      function flashCond() {
        const a = randInt(10, 140), seuil = 100;
        const isLess = a < seuil;
        return {
          category: 'Condition (<, >, =)',
          question: `On teste la condition <strong>réponse &lt; 100</strong>.<br>Si l'utilisateur saisit <strong>${a}</strong>, la condition est-elle <strong>Vraie</strong> ou <strong>Fausse</strong> ?`,
          answer: isLess ? 'VRAIE' : 'FAUSSE',
          detail: `${a} ${isLess ? '<' : '≥'} 100 → ${isLess ? 'bloc « alors » exécuté' : 'bloc « sinon » exécuté'}.`
        };
      },
      function flashPolyTurn() {
        const n = pick([3, 4, 5, 6, 8, 9, 10, 12]);
        return {
          category: 'Polygone régulier (Scratch)',
          question: `Pour tracer un polygone régulier à <strong>${n} côtés</strong> dans Scratch, de quel angle le lutin doit-il tourner à chaque sommet ?`,
          answer: `${360 / n}°`,
          detail: `360° ÷ ${n} = ${360 / n}°`
        };
      },
      function flashVarLoop() {
        const start = pick([0, 2, 5]);
        const step = pick([2, 3, 4, 5]);
        const reps = pick([4, 5, 6]);
        return {
          category: 'Variable dans une boucle',
          question: `On met <strong>score</strong> à <strong>${start}</strong>, puis on répète <strong>${reps} fois</strong> : « ajouter <strong>${step}</strong> à score ».<br>Quelle est la valeur finale de <strong>score</strong> ?`,
          answer: String(start + step * reps),
          detail: `${start} + ${reps} × ${step} = ${start + step * reps}`
        };
      },
      function flashRandom() {
        return {
          category: 'Aléatoire & Simulation',
          question: `Dans Scratch, que simule le bloc <strong>« nombre aléatoire entre 1 et 6 »</strong> ?`,
          answer: `Le lancer d'un dé équilibré à 6 faces`,
          detail: `Chaque entier 1, 2, 3, 4, 5, 6 a la même probabilité (${frac('1', '6')}) d'être choisi.`
        };
      }
      ,
      function flashVarTrace() {
        const a = randInt(2, 6), add = randInt(2, 5), mul = pick([2, 3]);
        const res = (a + add) * mul;
        return {
          category: 'Suivi de variable',
          question: `Scratch : « mettre x à <strong>${a}</strong> » → « ajouter <strong>${add}</strong> à x » → « mettre x à <strong>x × ${mul}</strong> ».<br>Quelle est la valeur finale de <strong>x</strong> ?`,
          answer: String(res),
          detail: `${a} → ${a} + ${add} = ${a + add} → ${a + add} × ${mul} = ${res}.`
        };
      },
      function flashIfElse() {
        const lim = pick([10, 12, 14, 15]);
        const val = lim + pick([-2, -1, 0, 2]);
        const isLt = val < lim;
        return {
          category: 'Si … alors … sinon',
          question: `Script : « si <strong>note &lt; ${lim}</strong> alors dire <em>A</em> sinon dire <em>B</em> ».<br>Qu'affiche le lutin pour <strong>note = ${val}</strong> ?`,
          answer: isLt ? 'A' : 'B',
          detail: `${val} < ${lim} est ${isLt ? 'Vrai → branche alors (A)' : 'Faux → branche sinon (B)'}.`
        };
      }
    ],
    sheets: [
      /* ====================================================================
       * FEUILLE 1 : CONDITIONS (<, >, =) & INSTRUCTIONS CONDITIONNELLES
       * ==================================================================== */
      {
        id: 1, shortName: 'F1', fullName: 'Feuille 1 : Conditions & Instructions conditionnelles',
        exercises: [
          {
            num: 1, title: 'Évaluer une condition (<, >, =)', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Conditions simples (<, >, =)'],
            hint: `Remplace <strong>x</strong> par la valeur donnée et vérifie si l'inégalité ou l'égalité est <strong>Vraie</strong> ou <strong>Fausse</strong> !`,
            statement: `<p>On donne la variable <strong>x = 12</strong>. Indique si chacune des 4 conditions Scratch suivantes renvoie <strong>Vrai</strong> ou <strong>Faux</strong> :</p>
              <ol>
                <li>${sOp(`${sVar('x')} &gt; 10`)}</li>
                <li>${sOp(`${sVar('x')} &lt; 12`)}</li>
                <li>${sOp(`${sVar('x')} = 12`)}</li>
                <li>${sOp(`${sVar('x')} × 2 &gt; 30`)}</li>
              </ol>`,
            items: [
              { badge: '1', html: `<span class="ans-value">Vrai</span> (12 &gt; 10)` },
              { badge: '2', html: `<span class="ans-value">Faux</span> (12 n'est pas strictement inférieur à 12)` },
              { badge: '3', html: `<span class="ans-value">Vrai</span> (12 = 12)` },
              { badge: '4', html: `<span class="ans-value">Faux</span> (24 n'est pas &gt; 30)` }
            ],
            generate() {
              const x = randInt(8, 20);
              return {
                statement: `<p>On donne la variable <strong>x = ${x}</strong>. Indique si chacune des 4 conditions Scratch suivantes renvoie <strong>Vrai</strong> ou <strong>Faux</strong> :</p>
                  <ol>
                    <li>${sOp(`${sVar('x')} &gt; 12`)}</li>
                    <li>${sOp(`${sVar('x')} &lt; ${x}`)}</li>
                    <li>${sOp(`${sVar('x')} = ${x}`)}</li>
                    <li>${sOp(`${sVar('x')} × 2 &gt; 25`)}</li>
                  </ol>`,
                items: [
                  { badge: '1', html: `<span class="ans-value">${x > 12 ? 'Vrai' : 'Faux'}</span>` },
                  { badge: '2', html: `<span class="ans-value">Faux</span> (inégalité stricte)` },
                  { badge: '3', html: `<span class="ans-value">Vrai</span>` },
                  { badge: '4', html: `<span class="ans-value">${2 * x > 25 ? 'Vrai' : 'Faux'}</span> (${2 * x} vs 25)` }
                ]
              };
            }
          },
          {
            num: 2, title: 'Exemple officiel BO 2026 : « si … alors … sinon »', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Instruction conditionnelle si...alors...sinon'],
            hint: `Regarde la condition <strong>réponse &lt; 100</strong> : si c'est Vrai, le lutin dit la 1<sup>re</sup> phrase ; sinon il dit la 2<sup>e</sup> !`,
            statement: `<p>On exécute le script Scratch ci-dessous :</p>
              <div class="svg-row">${scratchScript([
                { type: 'sensing', text: `demander ${sPill('Entrer un nombre')} et attendre` },
                { type: 'control', text: `si ${sOp(`${sSens('réponse')} &lt; ${sPill('100')}`)} alors` },
                { type: 'looks',   text: `dire ${sPill('Nombre à moins de 3 chiffres')}`, indent: 1 },
                { type: 'control', text: `sinon` },
                { type: 'looks',   text: `dire ${sPill('Nombre à 3 chiffres ou plus')}`, indent: 1 }
              ], 'Script conditionnel (BO 2026)')}</div>
              <p>Que dit le lutin si l'utilisateur saisit :</p>
              <ol>
                <li><strong>45</strong> ;</li>
                <li><strong>100</strong> ;</li>
                <li><strong>250</strong> ?</li>
              </ol>`,
            items: [
              { badge: '1. 45', html: `<span class="ans-value">Nombre à moins de 3 chiffres</span> (45 &lt; 100)` },
              { badge: '2. 100', html: `<span class="ans-value">Nombre à 3 chiffres ou plus</span> (100 &lt; 100 est Faux !)` },
              { badge: '3. 250', html: `<span class="ans-value">Nombre à 3 chiffres ou plus</span>` }
            ],
            generate() {
              const s = pick([50, 100, 200]);
              const v1 = s - randInt(10, 35), v2 = s, v3 = s + randInt(15, 80);
              return {
                statement: `<p>On exécute le script Scratch ci-dessous :</p>
                  <div class="svg-row">${scratchScript([
                    { type: 'sensing', text: `demander ${sPill('Entrer un nombre')} et attendre` },
                    { type: 'control', text: `si ${sOp(`${sSens('réponse')} &lt; ${sPill(String(s))}`)} alors` },
                    { type: 'looks',   text: `dire ${sPill('Petit')}`, indent: 1 },
                    { type: 'control', text: `sinon` },
                    { type: 'looks',   text: `dire ${sPill('Grand')}`, indent: 1 }
                  ])}</div>
                  <p>Que dit le lutin si l'utilisateur saisit <strong>${v1}</strong>, puis <strong>${v2}</strong>, puis <strong>${v3}</strong> ?</p>`,
                items: [
                  { badge: String(v1), html: `<span class="ans-value">Petit</span> (${v1} &lt; ${s})` },
                  { badge: String(v2), html: `<span class="ans-value">Grand</span> (${v2} &lt; ${s} est Faux)` },
                  { badge: String(v3), html: `<span class="ans-value">Grand</span> (${v3} &gt; ${s})` }
                ]
              };
            }
          },
          {
            num: 3, title: "Cherche l'erreur ! (Oubli du « sinon »)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Esprit critique', 'Débogage d’un script'],
            hint: `Suis le script ligne par ligne lorsque la note saisie est <strong>14</strong> : que se passe-t-il après le bloc « si » ?`,
            statement: `<p>Pour afficher « Admis » si la note est supérieure à 10 et « Refusé » sinon, Rayan a écrit ce script :</p>
              <div class="svg-row">${scratchScript([
                { type: 'sensing', text: `demander ${sPill('Note sur 20 ?')} et attendre` },
                { type: 'control', text: `si ${sOp(`${sSens('réponse')} &gt; ${sPill('10')}`)} alors` },
                { type: 'looks',   text: `dire ${sPill('Admis')}`, indent: 1 },
                { type: 'looks',   text: `dire ${sPill('Refusé')}`, indent: 0 }
              ], 'Script buggé de Rayan')}</div>
              <ol>
                <li>Que va afficher le lutin si on saisit <strong>14</strong> ? Pourquoi est-ce un bug ?</li>
                <li>Comment corriger ce script en 1 modification ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Analyse du bug', response: `Le lutin affiche « Admis », puis <strong>immédiatement « Refusé »</strong> ! Car le bloc « dire Refusé » est en dehors du « si » et s'exécute <strong>toujours</strong>.` },
              { title: 'Question 2 — Correction', response: `Il faut remplacer le bloc « si … alors » par un bloc <strong>« si … alors … sinon »</strong> et placer « dire Refusé » dans la branche <strong>sinon</strong>.` }
            ]
          },
          {
            num: 4, title: 'Tarif cinéma selon l’âge (Modélisation Scratch)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Instruction conditionnelle', 'Modélisation'],
            hint: `Moins de 14 ans → 6 € par billet ; 14 ans ou plus → 9 € par billet.`,
            statement: `<p>Un cinéma applique un tarif réduit de <strong>6 €</strong> pour les jeunes de <strong>moins de 14 ans</strong>, et <strong>9 €</strong> sinon. On observe le script :</p>
              <div class="svg-row">${scratchScript([
                { type: 'sensing', text: `demander ${sPill('Quel est ton âge ?')} et attendre` },
                { type: 'control', text: `si ${sOp(`${sSens('réponse')} &lt; ${sPill('14')}`)} alors` },
                { type: 'var',     text: `mettre ${sVar('prix')} à ${sPill('6')}`, indent: 1 },
                { type: 'control', text: `sinon` },
                { type: 'var',     text: `mettre ${sVar('prix')} à ${sPill('9')}`, indent: 1 },
                { type: 'looks',   text: `dire ${sOp(`regrouper ${sPill('À payer : ')} et ${sVar('prix')}`)}` }
              ])}</div>
              <ol>
                <li>Qu'affiche le script pour un élève de <strong>13 ans</strong> ? Et pour un élève de <strong>14 ans</strong> ?</li>
                <li>On ajoute une remise de <strong>1 €</strong> le mercredi. Quel bloc faut-il ajouter juste avant le bloc « dire » ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Exécution', response: `• Pour 13 ans : 13 &lt; 14 est Vrai → <strong>À payer : 6</strong>.<br>• Pour 14 ans : 14 &lt; 14 est Faux → <strong>À payer : 9</strong>.` },
              { title: 'Question 2 — Remise de 1 €', response: `On ajoute le bloc <strong>« ajouter −1 à prix »</strong> (ou « mettre prix à prix − 1 ») juste avant « dire ».` }
            ],
            generate() {
              const lim = pick([12, 14, 16]), pRed = pick([5, 6, 7]), pFull = pick([9, 10, 11]);
              return {
                hint: `Moins de ${lim} ans → ${pRed} € ; ${lim} ans ou plus → ${pFull} €.`,
                statement: `<p>Un cinéma applique un tarif réduit de <strong>${pRed} €</strong> pour les jeunes de <strong>moins de ${lim} ans</strong>, et <strong>${pFull} €</strong> sinon. On observe le script :</p>
                  <div class="svg-row">${scratchScript([
                    { type: 'sensing', text: `demander ${sPill('Quel est ton âge ?')} et attendre` },
                    { type: 'control', text: `si ${sOp(`${sSens('réponse')} &lt; ${sPill(String(lim))}`)} alors` },
                    { type: 'var',     text: `mettre ${sVar('prix')} à ${sPill(String(pRed))}`, indent: 1 },
                    { type: 'control', text: `sinon` },
                    { type: 'var',     text: `mettre ${sVar('prix')} à ${sPill(String(pFull))}`, indent: 1 },
                    { type: 'looks',   text: `dire ${sOp(`regrouper ${sPill('À payer : ')} et ${sVar('prix')}`)}` }
                  ])}</div>
                  <ol>
                    <li>Qu'affiche le script pour un élève de <strong>${lim - 1} ans</strong> ? Et pour un élève de <strong>${lim} ans</strong> ?</li>
                    <li>On ajoute une remise de <strong>1 €</strong> le mercredi. Quel bloc faut-il ajouter juste avant le bloc « dire » ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Exécution', response: `• Pour ${lim - 1} ans : ${lim - 1} &lt; ${lim} est Vrai → <strong>À payer : ${pRed}</strong>.<br>• Pour ${lim} ans : ${lim} &lt; ${lim} est Faux → <strong>À payer : ${pFull}</strong>.` },
                  { title: 'Question 2 — Remise de 1 €', response: `On ajoute le bloc <strong>« ajouter −1 à prix »</strong> juste avant « dire ».` }
                ]
              };
            }
          },
          {
            num: 5, title: 'Tester si un triangle est rectangle (Pythagore en Scratch)', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Condition d’égalité', 'Lien avec le théorème de Pythagore'],
            hint: `Le plus grand côté est <strong>c</strong> : on teste si <strong>a × a + b × b = c × c</strong> !`,
            statement: `<p>Un programme demande les trois longueurs <strong>a</strong>, <strong>b</strong> et <strong>c</strong> d'un triangle (où <strong>c</strong> est la plus grande longueur), puis exécute :</p>
              <div class="svg-row">${scratchScript([
                { type: 'control', text: `si ${sOp(`${sVar('a')} × ${sVar('a')} + ${sVar('b')} × ${sVar('b')} = ${sVar('c')} × ${sVar('c')}`)} alors` },
                { type: 'looks',   text: `dire ${sPill('Triangle rectangle !')}`, indent: 1 },
                { type: 'control', text: `sinon` },
                { type: 'looks',   text: `dire ${sPill('Pas rectangle')}`, indent: 1 }
              ])}</div>
              <ol>
                <li>Que renvoie le programme pour <strong>a = 6 ; b = 8 ; c = 10</strong> ?</li>
                <li>Que renvoie le programme pour <strong>a = 5 ; b = 6 ; c = 8</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — (6 ; 8 ; 10)', calc: calcLine('Test', '6×6 + 8×8 = 36 + 64 = 100 = 10×10', 'Vrai'), response: `Le lutin affiche <strong>« Triangle rectangle ! »</strong>.` },
              { title: 'Question 2 — (5 ; 6 ; 8)', calc: calcLine('Test', '5×5 + 6×6 = 61 ≠ 64 = 8×8', 'Faux'), response: `Le lutin affiche <strong>« Pas rectangle »</strong>.` }
            ]
          },
          {
            num: 6, title: 'Programme de calcul conditionnel', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Instruction conditionnelle', 'Calcul littéral & Algorithmique'],
            hint: `Suis la branche « alors » si le nombre est positif (&gt; 0), sinon suis la branche « sinon » !`,
            statement: `<p>On considère le script suivant :</p>
              <div class="svg-row">${scratchScript([
                { type: 'sensing', text: `demander ${sPill('Choisir un nombre')} et attendre` },
                { type: 'control', text: `si ${sOp(`${sSens('réponse')} &gt; ${sPill('0')}`)} alors` },
                { type: 'var',     text: `mettre ${sVar('R')} à ${sOp(`${sSens('réponse')} × ${sPill('3')} + ${sPill('2')}`)}`, indent: 1 },
                { type: 'control', text: `sinon` },
                { type: 'var',     text: `mettre ${sVar('R')} à ${sOp(`${sSens('réponse')} × ${sPill('-2')}`)}`, indent: 1 },
                { type: 'looks',   text: `dire ${sVar('R')}` }
              ])}</div>
              <p>Calcule le résultat <strong>R</strong> affiché si on saisit : <strong>1) 5</strong> &nbsp;•&nbsp; <strong>2) −4</strong> &nbsp;•&nbsp; <strong>3) 0</strong>.</p>`,
            steps: [
              { title: '1) Pour réponse = 5', calc: calcLine('R', '5 × 3 + 2 (car 5 > 0)', '17'), response: `Le lutin affiche <strong>17</strong>.` },
              { title: '2) Pour réponse = −4', calc: calcLine('R', '(−4) × (−2) (car −4 ≤ 0)', '8'), response: `Le lutin affiche <strong>8</strong>.` },
              { title: '3) Pour réponse = 0', calc: calcLine('R', '0 × (−2) (car 0 > 0 est Faux)', '0'), response: `Le lutin affiche <strong>0</strong>.` }
            ],
            generate() {
              const m1 = pick([2, 3, 4]), b1 = pick([2, 3, 5]), m2 = -pick([2, 3]);
              const vPos = randInt(3, 7), vNeg = -randInt(2, 6);
              const r1 = vPos * m1 + b1, r2 = vNeg * m2;
              return {
                statement: `<p>On considère le script suivant :</p>
                  <div class="svg-row">${scratchScript([
                    { type: 'sensing', text: `demander ${sPill('Choisir un nombre')} et attendre` },
                    { type: 'control', text: `si ${sOp(`${sSens('réponse')} &gt; ${sPill('0')}`)} alors` },
                    { type: 'var',     text: `mettre ${sVar('R')} à ${sOp(`${sSens('réponse')} × ${sPill(String(m1))} + ${sPill(String(b1))}`)}`, indent: 1 },
                    { type: 'control', text: `sinon` },
                    { type: 'var',     text: `mettre ${sVar('R')} à ${sOp(`${sSens('réponse')} × ${sPill(String(m2))}`)}`, indent: 1 },
                    { type: 'looks',   text: `dire ${sVar('R')}` }
                  ])}</div>
                  <p>Calcule le résultat <strong>R</strong> affiché si on saisit : <strong>1) ${vPos}</strong> &nbsp;•&nbsp; <strong>2) −${Math.abs(vNeg)}</strong> &nbsp;•&nbsp; <strong>3) 0</strong>.</p>`,
                steps: [
                  { title: `1) Pour réponse = ${vPos}`, calc: calcLine('R', `${vPos} × ${m1} + ${b1} (car ${vPos} > 0)`, String(r1)), response: `Le lutin affiche <strong>${r1}</strong>.` },
                  { title: `2) Pour réponse = −${Math.abs(vNeg)}`, calc: calcLine('R', `(−${Math.abs(vNeg)}) × (−${Math.abs(m2)}) (car −${Math.abs(vNeg)} ≤ 0)`, String(r2)), response: `Le lutin affiche <strong>${r2}</strong>.` },
                  { title: '3) Pour réponse = 0', calc: calcLine('R', `0 × (−${Math.abs(m2)}) (car 0 > 0 est Faux)`, '0'), response: `Le lutin affiche <strong>0</strong>.` }
                ]
              };
            }
          }
        ]
      },

      /* ====================================================================
       * FEUILLE 2 : VARIABLES, COMPTEURS DANS UNE BOUCLE & POLYGONES
       * ==================================================================== */
      {
        id: 2, shortName: 'F2', fullName: 'Feuille 2 : Variables, Compteurs & Polygones réguliers',
        exercises: [
          {
            num: 7, title: 'Suivre l’évolution d’une variable pas à pas', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Manipulation d’une variable'],
            hint: `Note la nouvelle valeur de <strong>x</strong> après chaque ligne du script !`,
            statement: `<p>On exécute les 4 instructions suivantes dans l'ordre :</p>
              <div class="svg-row">${scratchScript([
                { type: 'event', text: `quand ⚑ est cliqué` },
                { type: 'var',   text: `mettre ${sVar('x')} à ${sPill('4')}` },
                { type: 'var',   text: `ajouter ${sPill('3')} à ${sVar('x')}` },
                { type: 'var',   text: `mettre ${sVar('x')} à ${sOp(`${sVar('x')} × ${sPill('2')}`)}` },
                { type: 'var',   text: `ajouter ${sPill('-5')} à ${sVar('x')}` },
                { type: 'looks', text: `dire ${sVar('x')}` }
              ])}</div>
              <p>Quelle valeur finale de <strong>x</strong> le lutin va-t-il afficher ?</p>`,
            steps: [
              { title: 'Suivi étape par étape', response: `• Départ : x = <strong>4</strong><br>• Ajouter 3 : x = 4 + 3 = <strong>7</strong><br>• Multiplier par 2 : x = 7 × 2 = <strong>14</strong><br>• Ajouter −5 : x = 14 − 5 = <strong>9</strong>.` },
              { title: 'Résultat affiché', calc: calcLine('x final', '', '9'), response: `Le lutin affiche <strong>9</strong>.` }
            ],
            generate() {
              const a = randInt(2, 8), b = randInt(2, 6), m = pick([2, 3]), sub = randInt(3, 9);
              const v1 = a + b, v2 = v1 * m, v3 = v2 - sub;
              return {
                statement: `<p>On exécute les instructions suivantes dans l'ordre :</p>
                  <div class="svg-row">${scratchScript([
                    { type: 'event', text: `quand ⚑ est cliqué` },
                    { type: 'var',   text: `mettre ${sVar('x')} à ${sPill(String(a))}` },
                    { type: 'var',   text: `ajouter ${sPill(String(b))} à ${sVar('x')}` },
                    { type: 'var',   text: `mettre ${sVar('x')} à ${sOp(`${sVar('x')} × ${sPill(String(m))}`)}` },
                    { type: 'var',   text: `ajouter ${sPill(String(-sub))} à ${sVar('x')}` },
                    { type: 'looks', text: `dire ${sVar('x')}` }
                  ])}</div>
                  <p>Quelle valeur finale de <strong>x</strong> le lutin va-t-il afficher ?</p>`,
                steps: [
                  { title: 'Suivi étape par étape', response: `x = ${a} → ${a} + ${b} = <strong>${v1}</strong> → ${v1} × ${m} = <strong>${v2}</strong> → ${v2} − ${sub} = <strong>${v3}</strong>.` },
                  { title: 'Résultat affiché', calc: calcLine('x final', '', String(v3)), response: `Le lutin affiche <strong>${v3}</strong>.` }
                ]
              };
            }
          },
          {
            num: 8, title: 'Accumuler une variable dans une boucle « répéter »', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Variable accumulateur', 'Boucle répéter'],
            hint: `La variable <strong>total</strong> commence à 10, puis on lui ajoute <strong>5</strong> exactement <strong>6 fois</strong> !`,
            statement: `<p>On exécute ce script Scratch :</p>
              <div class="svg-row">${scratchScript([
                { type: 'event',   text: `quand ⚑ est cliqué` },
                { type: 'var',     text: `mettre ${sVar('total')} à ${sPill('10')}` },
                { type: 'control', text: `répéter ${sPill('6')} fois` },
                { type: 'var',     text: `ajouter ${sPill('5')} à ${sVar('total')}`, indent: 1 },
                { type: 'looks',   text: `dire ${sVar('total')}` }
              ])}</div>
              <ol>
                <li>Quelle valeur de <strong>total</strong> est affichée à la fin ?</li>
                <li>Que se passerait-il si le bloc « mettre total à 10 » était placé <strong>à l'intérieur</strong> de la boucle ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Valeur finale', calc: calcLine('total', '10 + 6 × 5 = 10 + 30', '40'), response: `Le lutin affiche <strong>40</strong>.` },
              { title: 'Question 2 — Piège de l’initialisation', response: `Si « mettre total à 10 » était dans la boucle, <em>total</em> serait remis à 10 à chaque tour et vaudrait seulement 10 + 5 = <strong>15</strong> à la fin !` }
            ],
            generate() {
              const init = pick([0, 5, 10, 20]), reps = randInt(4, 9), add = pick([3, 4, 5, 6]);
              const res = init + reps * add;
              return {
                statement: `<p>On exécute ce script Scratch :</p>
                  <div class="svg-row">${scratchScript([
                    { type: 'event',   text: `quand ⚑ est cliqué` },
                    { type: 'var',     text: `mettre ${sVar('total')} à ${sPill(String(init))}` },
                    { type: 'control', text: `répéter ${sPill(String(reps))} fois` },
                    { type: 'var',     text: `ajouter ${sPill(String(add))} à ${sVar('total')}`, indent: 1 },
                    { type: 'looks',   text: `dire ${sVar('total')}` }
                  ])}</div>
                  <p>Quelle valeur de <strong>total</strong> est affichée à la fin ?</p>`,
                steps: [
                  { title: 'Calcul de la valeur finale', calc: calcLine('total', `${init} + ${reps} × ${add}`, String(res)), response: `Le lutin affiche <strong>${res}</strong>.` }
                ]
              };
            }
          },
          {
            num: 9, title: 'Exemple officiel BO 2026 : Compter les « 6 » sur 1 000 lancers', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Variable compteur dans une boucle', 'Simulation de probabilités'],
            hint: `Chaque fois que le dé aléatoire tombe sur 6, on ajoute 1 à la variable <strong>compte_six</strong>.`,
            statement: `<p>Voici un script de simulation proposé dans le programme officiel :</p>
              <div class="svg-row">${scratchScript([
                { type: 'event',   text: `quand ⚑ est cliqué` },
                { type: 'var',     text: `mettre ${sVar('compte_six')} à ${sPill('0')}` },
                { type: 'control', text: `répéter ${sPill('1000')} fois` },
                { type: 'control', text: `si ${sOp(`nombre aléatoire entre ${sPill('1')} et ${sPill('6')} = ${sPill('6')}`)} alors`, indent: 1 },
                { type: 'var',     text: `ajouter ${sPill('1')} à ${sVar('compte_six')}`, indent: 2 },
                { type: 'looks',   text: `dire ${sVar('compte_six')}` }
              ], 'Simulation de 1 000 lancers (BO 2026)')}</div>
              <ol>
                <li>Quel est le rôle exact de la variable <strong>compte_six</strong> ?</li>
                <li>Vers quel nombre entier devrait s'approcher la valeur affichée à la fin des 1 000 lancers ?</li>
                <li>Comment modifier une seule ligne pour compter les « Pile » sur <strong>500 lancers d'une pièce</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Rôle de la variable', response: `<strong>compte_six</strong> est un <strong>compteur</strong> qui enregistre combien de fois la face « 6 » est sortie sur les 1 000 lancers.` },
              { title: 'Question 2 — Ordre de grandeur attendu', calc: calcLine('Attendu', `1 000 × ${frac('1', '6')}`, '≈ 167', '≈'), response: `Comme P(6) = ${frac('1', '6')}, le résultat sera proche de <strong>167</strong> (loi des grands nombres).` },
              { title: 'Question 3 — Adapter pour une pièce (500 lancers)', response: `Remplacer 1000 par <strong>500</strong>, et « nombre aléatoire entre 1 et 6 = 6 » par <strong>« nombre aléatoire entre 1 et 2 = 1 »</strong>.` }
            ]
          },
          {
            num: 10, title: 'Exemple officiel BO 2026 : Tracer un polygone régulier', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Boucle et géométrie', 'Tracé de polygones réguliers'],
            hint: `Le lutin répète <strong>réponse</strong> fois un côté de 50 pas et tourne à chaque fois de <strong>360 ÷ réponse</strong> degrés !`,
            statement: `<p>On exécute ce script de tracé de polygones :</p>
              <div class="svg-row">${scratchScript([
                { type: 'event',   text: `quand ⚑ est cliqué` },
                { type: 'pen',     text: `effacer tout` },
                { type: 'pen',     text: `stylo en position d'écriture` },
                { type: 'sensing', text: `demander ${sPill('Nombre de côtés ?')} et attendre` },
                { type: 'control', text: `répéter ${sSens('réponse')} fois` },
                { type: 'motion',  text: `avancer de ${sPill('50')} pas`, indent: 1 },
                { type: 'motion',  text: `tourner ↻ de ${sOp(`${sPill('360')} / ${sSens('réponse')}`)} degrés`, indent: 1 }
              ], 'Tracé de polygone régulier (BO 2026)')}</div>
              <ol>
                <li>Quelle figure trace le lutin si on saisit <strong>4</strong> ? De quel angle tourne-t-il à chaque sommet ?</li>
                <li>Quelle figure trace-t-il si on saisit <strong>3</strong> ? Et quel est son périmètre en pas ?</li>
                <li>Si on saisit <strong>6</strong>, de quel angle tourne le lutin ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Pour réponse = 4', calc: calcLine('Angle', frac('360°', '4'), '90°'), response: `Il trace un <strong>carré</strong> (4 côtés de 50 pas, rotation de <strong>90°</strong>).` },
              { title: 'Question 2 — Pour réponse = 3', calc: `${calcLine('Angle', frac('360°', '3'), '120°')} &nbsp; ${calcLine('Périmètre', '3 × 50', '150 pas')}`, response: `Il trace un <strong>triangle équilatéral</strong> de périmètre <strong>150 pas</strong>.` },
              { title: 'Question 3 — Pour réponse = 6', calc: calcLine('Angle', frac('360°', '6'), '60°'), response: `Il trace un <strong>hexagone régulier</strong> en tournant de <strong>60°</strong> à chaque sommet.` }
            ]
          },
          {
            num: 11, title: 'Exemple officiel BO 2026 : Modifier le script de polygone', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Modifier un programme donné', 'Condition dans une boucle'],
            hint: `Observe la condition ajoutée à l'intérieur de la boucle : <strong>si réponse &gt; 10 alors 20 pas, sinon 50 pas</strong>.`,
            statement: `<p>Pour éviter que les grands polygones ne sortent de l'écran, on modifie le script de l'exercice 10 ainsi :</p>
              <div class="svg-row">${scratchScript([
                { type: 'sensing', text: `demander ${sPill('Nombre de côtés ?')} et attendre` },
                { type: 'control', text: `répéter ${sSens('réponse')} fois` },
                { type: 'control', text: `si ${sOp(`${sSens('réponse')} &gt; ${sPill('10')}`)} alors`, indent: 1 },
                { type: 'motion',  text: `avancer de ${sPill('20')} pas`, indent: 2 },
                { type: 'control', text: `sinon`, indent: 1 },
                { type: 'motion',  text: `avancer de ${sPill('50')} pas`, indent: 2 },
                { type: 'motion',  text: `tourner ↻ de ${sOp(`${sPill('360')} / ${sSens('réponse')}`)} degrés`, indent: 1 }
              ], 'Script modifié avec condition (BO 2026)')}</div>
              <ol>
                <li>Quel est le périmètre (en pas) de la figure tracée si on saisit <strong>8</strong> ?</li>
                <li>Quel est le périmètre (en pas) si on saisit <strong>12</strong> ?</li>
                <li>Quelle longueur de côté est utilisée si on saisit exactement <strong>10</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Pour 8 côtés (8 ≤ 10)', calc: calcLine('Périmètre', '8 × 50', '400 pas'), response: `Chaque côté mesure 50 pas : périmètre = <strong>400 pas</strong>.` },
              { title: 'Question 2 — Pour 12 côtés (12 > 10)', calc: calcLine('Périmètre', '12 × 20', '240 pas'), response: `Chaque côté est réduit à 20 pas : périmètre = <strong>240 pas</strong>.` },
              { title: 'Question 3 — Pour exactement 10 côtés', response: `10 &gt; 10 est <strong>Faux</strong> : le lutin passe par le « sinon » et trace des côtés de <strong>50 pas</strong>.` }
            ]
          },
          {
            num: 12, title: 'Défi (Lien BO 2026) : Frise de carrés par translation', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Boucles imbriquées', 'Translation & Frise en Scratch'],
            hint: `La boucle intérieure trace <strong>1 carré</strong> de côté 40 pas ; la boucle extérieure répète ce tracé <strong>5 fois</strong> en décalant le lutin vers la droite !`,
            statement: `<p>On exécute ce script pour dessiner une frise horizontale :</p>
              <div class="svg-row">${scratchScript([
                { type: 'event',   text: `quand ⚑ est cliqué` },
                { type: 'pen',     text: `effacer tout` },
                { type: 'motion',  text: `aller à x: ${sPill('-150')} y: ${sPill('0')}` },
                { type: 'control', text: `répéter ${sPill('5')} fois` },
                { type: 'pen',     text: `stylo en position d'écriture`, indent: 1 },
                { type: 'control', text: `répéter ${sPill('4')} fois`, indent: 1 },
                { type: 'motion',  text: `avancer de ${sPill('40')} pas ; tourner ↻ de ${sPill('90')}°`, indent: 2 },
                { type: 'pen',     text: `relever le stylo`, indent: 1 },
                { type: 'motion',  text: `ajouter ${sPill('60')} à x`, indent: 1 }
              ], 'Frise par translation en Scratch')}</div>
              <ol>
                <li>Combien de carrés sont dessinés au total ? Quel espace vide sépare deux carrés voisins ?</li>
                <li>Quelle est l'abscisse <strong>x</strong> du lutin à la toute fin du script ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Nombre de carrés & Espacement', calc: calcLine('Espace vide', '60 − 40', '20 pas'), response: `Le lutin trace <strong>5 carrés</strong> de côté 40 pas, séparés par un espace vide de <strong>20 pas</strong> (translation de +60 en x).` },
              { title: 'Question 2 — Abscisse finale x', calc: calcLine('x final', '−150 + 5 × 60 = −150 + 300', '150'), response: `À la fin du script, le lutin se trouve à l'abscisse <strong>x = 150</strong>.` }
            ],
            generate() {
              const nb = pick([4, 5, 6]), side = pick([30, 40, 50]), shift = side + pick([15, 20, 25]);
              const x0 = -pick([120, 150, 180]);
              const xEnd = x0 + nb * shift;
              return {
                hint: `La boucle intérieure trace <strong>1 carré</strong> de côté ${side} pas ; la boucle extérieure répète ce tracé <strong>${nb} fois</strong> en décalant le lutin de ${shift} pas !`,
                statement: `<p>On exécute ce script pour dessiner une frise horizontale :</p>
                  <div class="svg-row">${scratchScript([
                    { type: 'event',   text: `quand ⚑ est cliqué` },
                    { type: 'pen',     text: `effacer tout` },
                    { type: 'motion',  text: `aller à x: ${sPill(String(x0))} y: ${sPill('0')}` },
                    { type: 'control', text: `répéter ${sPill(String(nb))} fois` },
                    { type: 'pen',     text: `stylo en position d'écriture`, indent: 1 },
                    { type: 'control', text: `répéter ${sPill('4')} fois`, indent: 1 },
                    { type: 'motion',  text: `avancer de ${sPill(String(side))} pas ; tourner ↻ de ${sPill('90')}°`, indent: 2 },
                    { type: 'pen',     text: `relever le stylo`, indent: 1 },
                    { type: 'motion',  text: `ajouter ${sPill(String(shift))} à x`, indent: 1 }
                  ], 'Frise par translation en Scratch')}</div>
                  <ol>
                    <li>Combien de carrés sont dessinés au total ? Quel espace vide sépare deux carrés voisins ?</li>
                    <li>Quelle est l'abscisse <strong>x</strong> du lutin à la toute fin du script ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Nombre de carrés & Espacement', calc: calcLine('Espace vide', `${shift} − ${side}`, `${shift - side} pas`), response: `Le lutin trace <strong>${nb} carrés</strong> de côté ${side} pas, séparés par un espace vide de <strong>${shift - side} pas</strong>.` },
                  { title: 'Question 2 — Abscisse finale x', calc: calcLine('x final', `−${Math.abs(x0)} + ${nb} × ${shift} = −${Math.abs(x0)} + ${nb * shift}`, xEnd < 0 ? `−${Math.abs(xEnd)}` : String(xEnd)), response: `À la fin du script, le lutin se trouve à l'abscisse <strong>x = ${xEnd < 0 ? `−${Math.abs(xEnd)}` : xEnd}</strong>.` }
                ]
              };
            }
          }
        ]
      },
      {
        id: 3, shortName: 'F3', fullName: 'Feuille 3 : Conditions (et / ou), Répéter jusqu’à, Littéral & Brevet',
        exercises: [
          {
            num: 13, title: 'Conditions composées : opérateurs « et » / « ou »', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'grid',
            notions: ['Opérateurs logiques et / ou', 'Conditions Scratch'],
            hint: `• Avec <strong>ET</strong>, les <strong>deux</strong> conditions doivent être vraies en même temps.<br>• Avec <strong>OU</strong>, il suffit qu'<strong>au moins une</strong> soit vraie !`,
            statement: `<p>On considère la variable <strong>score = 14</strong>. Indique si chaque condition Scratch renvoie <strong>Vrai</strong> ou <strong>Faux</strong> :</p>
              <ol>
                <li>${sOp(`${sOp(`${sVar('score')} &gt; ${sPill('10')}`)} et ${sOp(`${sVar('score')} &lt; ${sPill('20')}`)}`)}</li>
                <li>${sOp(`${sOp(`${sVar('score')} &gt; ${sPill('15')}`)} et ${sOp(`${sVar('score')} &lt; ${sPill('20')}`)}`)}</li>
                <li>${sOp(`${sOp(`${sVar('score')} &gt; ${sPill('15')}`)} ou ${sOp(`${sVar('score')} = ${sPill('14')}`)}`)}</li>
                <li>${sOp(`${sOp(`${sVar('score')} &lt; ${sPill('10')}`)} ou ${sOp(`${sVar('score')} &gt; ${sPill('18')}`)}`)}</li>
              </ol>`,
            items: [
              { badge: '1', html: `14 &gt; 10 (Vrai) ET 14 &lt; 20 (Vrai) → <span class="ans-value">VRAI</span>` },
              { badge: '2', html: `14 &gt; 15 (Faux) ET 14 &lt; 20 (Vrai) → <span class="ans-value">FAUX</span>` },
              { badge: '3', html: `14 &gt; 15 (Faux) OU 14 = 14 (Vrai) → <span class="ans-value">VRAI</span>` },
              { badge: '4', html: `14 &lt; 10 (Faux) OU 14 &gt; 18 (Faux) → <span class="ans-value">FAUX</span>` }
            ],
            generate() {
              const sc = pick([11, 12, 13, 14, 16]);
              const c1 = sc > 10 && sc < 20;
              const c2 = sc > 15 && sc < 20;
              const c3 = sc > 15 || sc === sc;
              const c4 = sc < 10 || sc > 18;
              return {
                statement: `<p>On considère la variable <strong>score = ${sc}</strong>. Indique si chaque condition Scratch renvoie <strong>Vrai</strong> ou <strong>Faux</strong> :</p>
                  <ol>
                    <li>${sOp(`${sOp(`${sVar('score')} &gt; ${sPill('10')}`)} et ${sOp(`${sVar('score')} &lt; ${sPill('20')}`)}`)}</li>
                    <li>${sOp(`${sOp(`${sVar('score')} &gt; ${sPill('15')}`)} et ${sOp(`${sVar('score')} &lt; ${sPill('20')}`)}`)}</li>
                    <li>${sOp(`${sOp(`${sVar('score')} &gt; ${sPill('15')}`)} ou ${sOp(`${sVar('score')} = ${sPill(String(sc))}`)}`)}</li>
                    <li>${sOp(`${sOp(`${sVar('score')} &lt; ${sPill('10')}`)} ou ${sOp(`${sVar('score')} &gt; ${sPill('18')}`)}`)}</li>
                  </ol>`,
                items: [
                  { badge: '1', html: `<span class="ans-value">${c1 ? 'VRAI' : 'FAUX'}</span>` },
                  { badge: '2', html: `<span class="ans-value">${c2 ? 'VRAI' : 'FAUX'}</span>` },
                  { badge: '3', html: `<span class="ans-value">${c3 ? 'VRAI' : 'FAUX'}</span>` },
                  { badge: '4', html: `<span class="ans-value">${c4 ? 'VRAI' : 'FAUX'}</span>` }
                ]
              };
            }
          },
          {
            num: 14, title: 'Boucle « répéter jusqu’à » : atteindre un objectif', level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Boucle conditionnelle répéter jusqu’à', 'Suivi de variables'],
            hint: `Fais un petit tableau avec les valeurs successives de <strong>somme</strong> et <strong>jours</strong> à chaque tour de boucle jusqu'à dépasser ou atteindre 50 !`,
            statement: `<p>Inès économise dans sa tirelire. On simule ses économies avec ce script :</p>
              <div class="svg-row">${scratchScript([
                { type: 'var',     text: `mettre ${sVar('somme')} à ${sPill('15')}` },
                { type: 'var',     text: `mettre ${sVar('semaines')} à ${sPill('0')}` },
                { type: 'control', text: `répéter jusqu'à ${sOp(`${sVar('somme')} &gt; ${sPill('45')}`)}` },
                { type: 'var',     text: `ajouter ${sPill('8')} à ${sVar('somme')}`, indent: 1 },
                { type: 'var',     text: `ajouter ${sPill('1')} à ${sVar('semaines')}`, indent: 1 },
                { type: 'looks',   text: `dire ${sVar('semaines')}` }
              ])}</div>
              <ol>
                <li>Note les valeurs successives de <strong>somme</strong> après 1, 2, 3 puis 4 semaines.</li>
                <li>Quelle valeur le lutin affiche-t-il à la fin du script ? Quelle est alors la valeur de <strong>somme</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Suivi tour par tour', response: `Départ : 15 € → Sem. 1 : <strong>23 €</strong> → Sem. 2 : <strong>31 €</strong> → Sem. 3 : <strong>39 €</strong> → Sem. 4 : <strong>47 €</strong> (&gt; 45 : la boucle s'arrête !).` },
              { title: 'Question 2 — Valeurs finales', calc: calcLine('semaines', '', '4 (somme = 47 €)'), response: `Le lutin affiche <strong>4</strong> (et la tirelire contient <strong>47 €</strong>).` }
            ],
            generate() {
              const s0 = pick([10, 12, 15, 20]), add = pick([6, 7, 8, 9]);
              const tours = pick([3, 4, 5]);
              const sEnd = s0 + tours * add;
              const seuil = sEnd - randInt(1, add - 1);
              return {
                statement: `<p>Inès économise dans sa tirelire. On simule ses économies avec ce script :</p>
                  <div class="svg-row">${scratchScript([
                    { type: 'var',     text: `mettre ${sVar('somme')} à ${sPill(String(s0))}` },
                    { type: 'var',     text: `mettre ${sVar('semaines')} à ${sPill('0')}` },
                    { type: 'control', text: `répéter jusqu'à ${sOp(`${sVar('somme')} &gt; ${sPill(String(seuil))}`)}` },
                    { type: 'var',     text: `ajouter ${sPill(String(add))} à ${sVar('somme')}`, indent: 1 },
                    { type: 'var',     text: `ajouter ${sPill('1')} à ${sVar('semaines')}`, indent: 1 },
                    { type: 'looks',   text: `dire ${sVar('semaines')}` }
                  ])}</div>
                  <ol>
                    <li>Note les valeurs successives de <strong>somme</strong> semaine après semaine.</li>
                    <li>Quelle valeur le lutin affiche-t-il à la fin ? Combien contient alors la tirelire ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Évolution', response: Array.from({ length: tours + 1 }, (_, i) => `Sem. ${i} : <strong>${s0 + i * add} €</strong>`).join(' → ') + ` (&gt; ${seuil} € : arrêt).` },
                  { title: 'Question 2 — Valeurs finales', calc: calcLine('semaines', '', `${tours} (somme = ${sEnd} €)`), response: `Le lutin affiche <strong>${tours}</strong> et la tirelire contient <strong>${sEnd} €</strong>.` }
                ]
              };
            }
          },
          {
            num: 15, title: "Cherche l'erreur ! (Initialisation dans la boucle)", level: 'Mise en route', levelClass: 'badge-route', dotClass: 'dot-route',
            displayType: 'steps',
            notions: ['Débogage Scratch', 'Initialisation de compteur'],
            hint: `Regarde où se trouve le bloc <strong>« mettre total à 0 »</strong> : que se passe-t-il au début de chaque tour ?`,
            statement: `<p>Un élève veut calculer <strong>5 × 4</strong> en ajoutant 4 cinq fois de suite, mais son script affiche toujours <strong>4</strong> au lieu de <strong>20</strong> :</p>
              <div class="svg-row">${scratchScript([
                { type: 'control', text: `répéter ${sPill('5')} fois` },
                { type: 'var',     text: `mettre ${sVar('total')} à ${sPill('0')}`, indent: 1 },
                { type: 'var',     text: `ajouter ${sPill('4')} à ${sVar('total')}`, indent: 1 },
                { type: 'looks',   text: `dire ${sVar('total')}` }
              ])}</div>
              <ol>
                <li>Explique pourquoi le lutin affiche 4 au lieu de 20.</li>
                <li>Comment corriger ce script en déplaçant un seul bloc ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Explication du bug', response: `Le bloc <strong>« mettre total à 0 »</strong> est placé <strong>à l'intérieur de la boucle</strong> : à chaque tour, la variable repart de 0 puis ajoute 4, donc elle reste bloquée à 4 !` },
              { title: 'Question 2 — Correction', response: `Il faut déplacer le bloc <strong>« mettre total à 0 » juste AVANT la boucle « répéter 5 fois »</strong>.` }
            ]
          },
          {
            num: 16, title: 'Tracer un rectangle variable avec Scratch', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Géométrie en Scratch', 'Boucle & Variable'],
            hint: `Dans un rectangle, on répète <strong>2 fois</strong> : avancer de la longueur, tourner de 90°, avancer de la largeur, tourner de 90° !`,
            statement: `<p>On exécute ce script Scratch :</p>
              <div class="svg-row">${scratchScript([
                { type: 'var',     text: `mettre ${sVar('L')} à ${sPill('80')}` },
                { type: 'pen',     text: `stylo en position d'écriture` },
                { type: 'control', text: `répéter ${sPill('2')} fois` },
                { type: 'motion',  text: `avancer de ${sVar('L')} pas ; tourner ↻ de ${sPill('90')}°`, indent: 1 },
                { type: 'motion',  text: `avancer de ${sOp(`${sVar('L')} ÷ ${sPill('2')}`)} pas ; tourner ↻ de ${sPill('90')}°`, indent: 1 }
              ])}</div>
              <ol>
                <li>Quelle figure géométrique précise est tracée ? Quelles sont ses dimensions (en pas) ?</li>
                <li>Quel est le <strong>périmètre</strong> total tracé par le lutin (en pas) ?</li>
                <li>Quelle serait la longueur totale tracée si on changeait la 1<sup>re</sup> ligne en <strong>« mettre L à 120 »</strong> ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Nature et dimensions', response: `Le lutin trace un <strong>rectangle</strong> de longueur <strong>80 pas</strong> et de largeur 80 ÷ 2 = <strong>40 pas</strong>.` },
              { title: 'Question 2 — Périmètre', calc: calcLine('Périmètre', '2 × (80 + 40)', '240 pas'), response: `Le périmètre tracé vaut <strong>240 pas</strong> (soit 3 × L).` },
              { title: 'Question 3 — Si L = 120', calc: calcLine('Périmètre', '2 × (120 + 60) = 3 × 120', '360 pas'), response: `Pour L = 120 pas, le périmètre vaut <strong>360 pas</strong>.` }
            ],
            generate() {
              const L1 = pick([60, 80, 100]), L2 = pick([120, 140, 160]);
              return {
                statement: `<p>On exécute ce script Scratch :</p>
                  <div class="svg-row">${scratchScript([
                    { type: 'var',     text: `mettre ${sVar('L')} à ${sPill(String(L1))}` },
                    { type: 'pen',     text: `stylo en position d'écriture` },
                    { type: 'control', text: `répéter ${sPill('2')} fois` },
                    { type: 'motion',  text: `avancer de ${sVar('L')} pas ; tourner ↻ de ${sPill('90')}°`, indent: 1 },
                    { type: 'motion',  text: `avancer de ${sOp(`${sVar('L')} ÷ ${sPill('2')}`)} pas ; tourner ↻ de ${sPill('90')}°`, indent: 1 }
                  ])}</div>
                  <ol>
                    <li>Quelle figure géométrique précise est tracée ? Quelles sont ses dimensions (en pas) ?</li>
                    <li>Quel est le <strong>périmètre</strong> total tracé par le lutin ?</li>
                    <li>Quel serait le périmètre si on remplaçait ${L1} par <strong>${L2}</strong> ?</li>
                  </ol>`,
                steps: [
                  { title: 'Question 1 — Nature et dimensions', response: `Un <strong>rectangle</strong> de longueur <strong>${L1} pas</strong> et de largeur <strong>${L1 / 2} pas</strong>.` },
                  { title: 'Question 2 — Périmètre', calc: calcLine('Périmètre', `2 × (${L1} + ${L1 / 2})`, `${3 * L1} pas`), response: `Périmètre = <strong>${3 * L1} pas</strong>.` },
                  { title: `Question 3 — Si L = ${L2}`, calc: calcLine('Périmètre', `3 × ${L2}`, `${3 * L2} pas`), response: `Pour L = ${L2}, le périmètre vaut <strong>${3 * L2} pas</strong>.` }
                ]
              };
            }
          },
          {
            num: 17, title: 'Traduire un script Scratch en expression littérale', level: 'En action', levelClass: 'badge-action', dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Calcul littéral & Scratch', 'Simple distributivité'],
            hint: `Note <strong>${xVar()}</strong> le nombre saisi dans « réponse », puis écris le contenu de la variable <strong>R</strong> ligne par ligne !`,
            statement: `<p>On considère le script Scratch suivant :</p>
              <div class="svg-row">${scratchScript([
                { type: 'sensing', text: `demander ${sPill('Choisis un nombre')} et attendre` },
                { type: 'var',     text: `mettre ${sVar('R')} à ${sOp(`${sSens('réponse')} + ${sPill('3')}`)}` },
                { type: 'var',     text: `mettre ${sVar('R')} à ${sOp(`${sVar('R')} × ${sPill('4')}`)}` },
                { type: 'var',     text: `ajouter ${sPill('-12')} à ${sVar('R')}` },
                { type: 'looks',   text: `dire ${sVar('R')}` }
              ])}</div>
              <ol>
                <li>Qu'affiche le lutin si on choisit <strong>5</strong> ?</li>
                <li>En notant <strong>${xVar()}</strong> le nombre choisi, écris puis développe et réduis l'expression de <strong>R</strong>.</li>
                <li>Que fait finalement ce script en une seule opération ?</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Essai avec 5', calc: calcLine('R', '(5 + 3) × 4 − 12 = 32 − 12', '20'), response: `Avec 5, le lutin affiche <strong>20</strong>.` },
              { title: 'Question 2 — Expression littérale', calc: calcLine('R', `4(${xVar()} + 3) − 12 = 4${xVar()} + 12 − 12`, `4${xVar()}`), response: `Pour tout nombre ${xVar()}, <strong>R = 4${xVar()}</strong>.` },
              { title: 'Question 3 — Interprétation', response: `Ce script renvoie toujours le <strong>quadruple</strong> (× 4) du nombre choisi au départ !` }
            ],
            generate() {
              const a = pick([2, 3, 4, 5]), k = pick([3, 4, 5]);
              const sub = a * k, test = randInt(2, 7);
              return {
                statement: `<p>On considère le script Scratch suivant :</p>
                  <div class="svg-row">${scratchScript([
                    { type: 'sensing', text: `demander ${sPill('Choisis un nombre')} et attendre` },
                    { type: 'var',     text: `mettre ${sVar('R')} à ${sOp(`${sSens('réponse')} + ${sPill(String(a))}`)}` },
                    { type: 'var',     text: `mettre ${sVar('R')} à ${sOp(`${sVar('R')} × ${sPill(String(k))}`)}` },
                    { type: 'var',     text: `ajouter ${sPill(String(-sub))} à ${sVar('R')}` },
                    { type: 'looks',   text: `dire ${sVar('R')}` }
                  ])}</div>
                  <ol>
                    <li>Qu'affiche le lutin si on choisit <strong>${test}</strong> ?</li>
                    <li>En notant <strong>${xVar()}</strong> le nombre choisi, développe et réduis l'expression de <strong>R</strong>.</li>
                    <li>Que fait finalement ce script en une seule opération ?</li>
                  </ol>`,
                steps: [
                  { title: `Question 1 — Essai avec ${test}`, calc: calcLine('R', `(${test} + ${a}) × ${k} − ${sub}`, String(k * test)), response: `Avec ${test}, le lutin affiche <strong>${k * test}</strong>.` },
                  { title: 'Question 2 — Expression littérale', calc: calcLine('R', `${k}(${xVar()} + ${a}) − ${sub} = ${k}${xVar()} + ${sub} − ${sub}`, `${k}${xVar()}`), response: `<strong>R = ${k}${xVar()}</strong>.` },
                  { title: 'Question 3 — Interprétation', response: `Ce script multiplie simplement le nombre de départ par <strong>${k}</strong> !` }
                ]
              };
            }
          },
          {
            num: 18, title: 'Tâche complexe (Brevet) : Simulation de somme de 2 dés', level: 'Défi bonus', levelClass: 'badge-defi', dotClass: 'dot-defi',
            displayType: 'steps',
            notions: ['Simulation de probabilités en Scratch', 'Fréquence & Loi des grands nombres'],
            hint: `1) Avec 2 dés à 6 faces, il y a <strong>36 issues</strong> et <strong>6 façons</strong> d'obtenir une somme égale à 7.<br>2) Fréquence = gagnés ÷ 600.`,
            statement: `<p>Pour estimer la probabilité d'obtenir une <strong>somme égale à 7</strong> en lançant deux dés équilibrés, on écrit le script suivant :</p>
              <div class="svg-row">${scratchScript([
                { type: 'var',     text: `mettre ${sVar('gagnés')} à ${sPill('0')}` },
                { type: 'control', text: `répéter ${sPill('600')} fois` },
                { type: 'var',     text: `mettre ${sVar('somme')} à ${sOp(`${sOp(`aléatoire ${sPill('1')} à ${sPill('6')}`)} + ${sOp(`aléatoire ${sPill('1')} à ${sPill('6')}`)}`)}`, indent: 1 },
                { type: 'control', text: `si ${sOp(`${sVar('somme')} = ${sPill('7')}`)} alors`, indent: 1 },
                { type: 'var',     text: `ajouter ${sPill('1')} à ${sVar('gagnés')}`, indent: 2 },
                { type: 'looks',   text: `dire ${sVar('gagnés')}` }
              ])}</div>
              <ol>
                <li>Quelle est la probabilité théorique d'obtenir une somme égale à 7 avec 2 dés ?</li>
                <li>À la fin des 600 lancers, le lutin affiche <strong>105</strong>. Calcule la <strong>fréquence observée</strong> (en décimal et en %) et compare-la à la probabilité théorique.</li>
              </ol>`,
            steps: [
              { title: 'Question 1 — Probabilité théorique', calc: calcLine('P(somme = 7)', `${frac('6', '36')} ((1;6),(2;5),(3;4),(4;3),(5;2),(6;1))`, `${frac('1', '6')} ≈ 16,7 %`), response: `La probabilité théorique est <strong>${frac('1', '6')}</strong> (environ 16,7 %, soit environ 100 succès attendus sur 600).` },
              { title: 'Question 2 — Fréquence observée', calc: calcLine('Fréquence', frac('105', '600'), '0,175 = 17,5 %'), response: `La fréquence observée (<strong>17,5 %</strong>) est très proche de la probabilité théorique (16,7 %) : c'est la stabilisation des fréquences !` }
            ]
          }
        ]
      }
    ]
  });
})();
