/* ==========================================================================
 * MODÈLE POUR CRÉER UN NOUVEAU CHAPITRE (4e — Collège Paul Hermann)
 * --------------------------------------------------------------------------
 * 1. Duplique ce fichier dans le dossier chapitres/ (ex : ch03_relatifs.js)
 * 2. Remplis les champs ci-dessous (id unique, titre, feuilles, exercices)
 * 3. Ajoute <script src="chapitres/ch03_relatifs.js"></script> dans index.html
 * ========================================================================== */
(function () {
  const { frac, sqrt, xVar, eqAns, calcLine, fmtFr, fmtSp, randInt, pick, shuffle, pythSteps, svgRightTri } = window.MathTools;

  window.registerChapter({
    id: 'mon-nouveau-chapitre', // Identifiant unique sans espaces ni accents
    tag: 'Chapitre 3',
    title: 'Titre court du chapitre',
    fullTitle: 'Chapitre 3 : Titre complet du chapitre',
    description: '4 feuilles • 24 exercices : description rapide pour la page d’accueil.',
    pronoteChapter: 'Thème — Titre du chapitre pour Pronote',
    hasBarModels: false, // Mettre true si des étapes utilisent barModel

    // Résumé de cours généré automatiquement dans l'export Pronote
    buildMethodSummary(notionsArr) {
      const lines = ['• Rappel clé n°1 du chapitre.'];
      if (notionsArr.some(n => n.includes('Mot-clé'))) {
        lines.push('• Rappel clé n°2 si cette notion a été travaillée.');
      }
      return lines.join('\n');
    },

    // Optionnel : contenu HTML de la « 📖 Fiche Méthode / Rappel de cours »
    methodSheetHtml: `
      <div class="method-grid">
        <div class="method-card full-span">
          <h3>📌 Méthode clé du chapitre</h3>
          <p style="margin:0;">Décris ici la règle essentielle ou la rédaction attendue.</p>
          <div class="method-formula">Formule ou exemple type</div>
        </div>
      </div>`,

    // Optionnel : générateurs pour le rituel « ⚡ Questions Flash » du chapitre
    flashGenerators: [
      function flashExemple() {
        const a = randInt(2, 9), b = randInt(2, 9);
        return {
          category: 'Calcul mental',
          question: `Calcule : <strong>${a} × ${b}</strong>`,
          answer: `${a * b}`,
          detail: `${a} × ${b} = ${a * b}`
        };
      }
    ],

    sheets: [
      {
        id: 1,
        shortName: 'F1',
        fullName: 'Feuille 1 : Automatisation & Prise en main',
        exercises: [
          // Exemple 1 : Affichage en grille de cartes cliquables (displayType: 'grid')
          {
            num: 1,
            title: 'Exercice en grille',
            level: 'Mise en route',       // 'Mise en route' | 'En action' | 'Défi bonus'
            levelClass: 'badge-route',    // 'badge-route'   | 'badge-action' | 'badge-defi'
            dotClass: 'dot-route',        // 'dot-route'     | 'dot-action'   | 'dot-defi'
            displayType: 'grid',
            notions: ['Notion 1'],
            hint: 'Coup de pouce affiché sur demande avant la correction.',
            statement: `<p>Énoncé de l'exercice avec fraction ${frac('3', '4')} ou racine ${sqrt('25')}.</p>`,
            items: [
              { badge: 'A', html: calcLine(xVar(), '3 + 4', '7') },
              { badge: 'B', html: calcLine(xVar(), frac('10', '2'), '5') }
            ],
            // Optionnel : ajouter generate() pour activer le bouton « 🎲 Nouvelles valeurs »
            generate() {
              const a = randInt(2, 9), b = randInt(2, 9);
              return {
                statement: `<p>Calcule : ${a} + ${b}.</p>`,
                items: [{ badge: 'A', html: calcLine(xVar(), `${a} + ${b}`, String(a + b)) }]
              };
            }
          },
          // Exemple 2 : Affichage « Cahier de maths » étape par étape (displayType: 'steps')
          {
            num: 2,
            title: 'Problème rédigé',
            level: 'En action',
            levelClass: 'badge-action',
            dotClass: 'dot-action',
            displayType: 'steps',
            notions: ['Notion 2'],
            hint: 'Indice pour débloquer les élèves.',
            statement: `<p>Énoncé du problème.</p>`,
            steps: [
              {
                title: 'Question 1 — Calcul',
                calc: calcLine('R', '12 × 5', '60'),
                response: 'Phrase réponse avec <strong>60</strong>.'
              }
            ]
          }
        ]
      }
    ]
  });
})();
