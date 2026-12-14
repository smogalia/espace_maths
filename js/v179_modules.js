/* ==========================================================================
 * MODULES PÉDAGOGIQUES v179 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. 📘 Générateur « Fiche Leçon & Exercices REP+ (2p A4 + Corrigé) »
 *      (Modèle Collège Paul Hermann : Objectifs, Vocabulaire, Je retiens,
 *       Parcours Bronze/Argent/Or, L'erreur de Mathis, Je le dis à mon voisin,
 *       Problème La Réunion en 4 étapes & Auto-évaluation # Mon bilan)
 *   2. 🏁 Générateur « Fiche Bilan de Chapitre REP+ (2p A4 + Corrigé) »
 *      (Modèle Collège Paul Hermann : Objectifs, Vocabulaire, Je retiens,
 *       Exercices par objectif, Vrai/Faux avec exemple, L'erreur de Maëlys,
 *       Je le dis à mon voisin, Problème d'ouverture & Auto-évaluation # Mon bilan)
 * ========================================================================== */
(function () {
  'use strict';

  const U = window.PHUtils || {
    esc: (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'),
    stripHtml: (h) => { const d = document.createElement('div'); d.innerHTML = String(h || ''); return (d.textContent || d.innerText || '').replace(/\s+/g, ' ').trim(); },
    ensureModalOverlay: (id, z, onClose) => {
      let ov = document.getElementById(id);
      if (!ov) {
        ov = document.createElement('div');
        ov.id = id;
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.style.cssText = `display:none; position:fixed; inset:0; z-index:${z}; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;`;
        ov.addEventListener('click', (e) => { if (e.target === ov && onClose) onClose(); });
        document.body.appendChild(ov);
      }
      return ov;
    }
  };

  const getChapters = () => (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];

  function getChapterObjectifs(ch) {
    const list = (typeof OBJECTIFS_4E !== 'undefined' && Array.isArray(OBJECTIFS_4E)) ? OBJECTIFS_4E : [];
    const found = list.find(o => o.chapterId === ch.id);
    if (found && Array.isArray(found.items) && found.items.length) {
      return found.items.map(it => it.text);
    }
    return [
      `Comprendre et utiliser le vocabulaire et les propriétés de : ${ch.title}.`,
      `Appliquer la méthode du chapitre sur des calculs ou figures simples.`,
      `Résoudre un problème concret et rédiger une justification claire.`
    ];
  }

  function getChapterErrorCase(ch, fallbackName) {
    const bank = (typeof ERROR_BANK !== 'undefined' && Array.isArray(ERROR_BANK)) ? ERROR_BANK : [];
    const matches = bank.filter(e => e.chapterId === ch.id);
    if (matches.length && typeof matches[0].generate === 'function') {
      try {
        const g = matches[0].generate();
        const rawCopy = U.stripHtml(g.copieEleve || g.wrongAns || '');
        const rawStmt = U.stripHtml(g.enonce || '');
        return {
          title: matches[0].title || 'Erreur fréquente',
          statement: rawStmt,
          wrongWork: rawCopy ? `${rawStmt ? rawStmt + ' → ' : ''}${rawCopy}` : `${fallbackName} a écrit directement un résultat sans vérifier la règle ni l’unité.`,
          explanation: U.stripHtml(g.erreurHtml || g.reflexe || 'Il faut vérifier les conditions et appliquer la méthode du cours.')
        };
      } catch (e) {}
    }
    return {
      title: 'Oubli d’une étape de méthode',
      statement: `Application directe sur ${ch.title}.`,
      wrongWork: `${fallbackName} a écrit directement un résultat sans vérifier la règle ni l’unité.`,
      explanation: `On pose d’abord les données du problème, on applique la propriété du cours étape par étape, puis on vérifie la cohérence du résultat.`
    };
  }

  // Banque de problèmes contextualisés à La Réunion
  const REUNION_PROBLEMS = {
    'relatifs': {
      title: 'Une nuit froide dans les Hauts de La Réunion',
      statement: 'Une nuit de juillet, on relève ces températures : Piton des Neiges : −4 °C • Maïdo : −1 °C • Pas de Bellecombe : −2,5 °C • Plaine des Cafres : 3 °C • Cilaos : 5 °C. Où a-t-il fait le plus froid ? Range les températures dans l’ordre croissant.',
      bilanTitle: 'De l’océan Indien au Piton des Neiges',
      bilanStatement: 'Voici des altitudes à La Réunion (niveau de la mer = 0 m) : Piton des Neiges : 3 070 m • Piton de la Fournaise : 2 632 m • Plage de l’Ermitage : 0 m • Plongeur à Saint-Leu : 40 m sous la mer • Tortue : 3 m sous la mer • Fond de l’océan : 4 000 m sous la mer. a) Écris chaque altitude avec un nombre relatif puis range-les dans l’ordre croissant. b) Qui est le plus loin du niveau de la mer : le sommet du Piton des Neiges ou le fond de l’océan ?',
      answer: 'Plus froid au Piton des Neiges (−4 °C) : −4 < −2,5 < −1 < 3 < 5. | Bilan : −4 000 < −40 < −3 < 0 < 2 632 < 3 070 ; le fond de l’océan (|−4 000| = 4 000 m) est plus loin du niveau de la mer que le Piton des Neiges (3 070 m).'
    },
    'pythagore': {
      title: 'La passerelle du lagon de Saint-Pierre',
      statement: 'Pour franchir un bassin rectangulaire de 12 m de long sur 5 m de large près du front de mer de Saint-Pierre, on installe une passerelle en bois en diagonale. Quelle est la longueur exacte de cette passerelle ?',
      bilanTitle: 'Randonnée vers le Piton de la Fournaise',
      bilanStatement: 'Un sentier rectiligne relie le Pas de Bellecombe au Formica Leo : sur la carte, le déplacement horizontal est de 800 m et le dénivelé vertical est de 600 m. Calcule la longueur réelle parcourue en ligne droite.',
      answer: '12² + 5² = 144 + 25 = 169 → √169 = 13 m. | Bilan : 800² + 600² = 1 000 000 → √1 000 000 = 1 000 m (1 km).'
    },
    'produit-en-croix': {
      title: 'Marché forain de Saint-Pierre — Letchis & Ananas Victoria',
      statement: 'Au marché forain de Saint-Pierre, 3 kg de letchis coûtent 10,50 €. Quel est le prix pour 5 kg de letchis ? Quelle masse peut-on acheter avec 24,50 € ?',
      bilanTitle: 'Préparation d’un rougail pour la fête du collège Paul Hermann',
      bilanStatement: 'Pour 12 élèves, il faut 1,8 kg de tomates et 900 g de riz. Calcule les quantités nécessaires pour une classe de 28 élèves.',
      answer: 'Prix pour 5 kg = (10,50 × 5) ÷ 3 = 17,50 € ; masse pour 24,50 € = (24,50 × 3) ÷ 10,50 = 7 kg. | Bilan : tomates = 4,2 kg ; riz = 2 100 g (2,1 kg).'
    },
    'fractions': {
      title: 'Partage de gâteaux patate à la récréation',
      statement: 'Lors d’un goûter au collège Paul Hermann, une classe mange 1/3 d’un gâteau patate le matin puis 1/4 à la pause suivante. Quelle fraction du gâteau a été mangée ? Quelle fraction reste-t-il ?',
      bilanTitle: 'Budget d’une sortie pédagogique à Kelonia (Saint-Leu)',
      bilanStatement: 'Pour financer une sortie à Kelonia, le foyer paie 2/5 du coût total, la vente de gâteaux couvre 1/4 et les familles paient le reste. Quelle fraction du prix total reste à la charge des familles ? Si le coût total est de 600 €, combien paient les familles ?',
      answer: '1/3 + 1/4 = 4/12 + 3/12 = 7/12 mangés ; il reste 5/12. | Bilan : 2/5 + 1/4 = 8/20 + 5/20 = 13/20 ; reste 7/20 soit (7/20) × 600 = 210 €.'
    },
    'thales': {
      title: 'Mesurer la hauteur d’un palmiste à Terre-Sainte',
      statement: 'Un bâton vertical de 1,6 m projette au sol une ombre de 2 m. Au même moment, un palmiste projette une ombre de 10 m. En considérant les rayons du soleil parallèles, calcule la hauteur du palmiste.',
      bilanTitle: 'La rampe d’accès du gymnase de Saint-Pierre',
      bilanStatement: 'Une rampe inclinée de longueur totale 12 m s’élève à une hauteur de 1,8 m à son extrémité. On place un poteau vertical de soutien à 4 m du début de la rampe. Quelle doit être la hauteur de ce poteau ?',
      answer: 'Hauteur = (1,6 × 10) ÷ 2 = 8 m. | Bilan : (4 ÷ 12) × 1,8 = 0,6 m (60 cm).'
    },
    'statistiques': {
      title: 'Températures relevées pendant une semaine à Saint-Pierre',
      statement: 'Voici les températures maximales relevées durant 7 jours à Saint-Pierre (en °C) : 26 ; 29 ; 27 ; 31 ; 28 ; 27 ; 28. Calcule la température moyenne, détermine la médiane puis calcule l’étendue de cette série.',
      bilanTitle: 'Notes d’un contrôle commun de 4e au collège Paul Hermann',
      bilanStatement: 'Voici les notes d’un groupe de 8 élèves sur 20 : 9 ; 14 ; 11 ; 16 ; 8 ; 13 ; 15 ; 10. Calcule la moyenne du groupe, détermine la médiane et l’étendue, puis explique ce que signifie la médiane.',
      answer: 'Série ordonnée : 26 ; 27 ; 27 ; 28 ; 28 ; 29 ; 31 → Moyenne = 196 ÷ 7 = 28 °C ; Médiane = 28 °C ; Étendue = 31 − 26 = 5 °C. | Bilan : ordonnée 8;9;10;11;13;14;15;16 → Moyenne = 12 ; Médiane = 12 ; Étendue = 8.'
    }
  };

  function getReunionProblem(ch) {
    if (REUNION_PROBLEMS[ch.id]) return REUNION_PROBLEMS[ch.id];
    return {
      title: `Défi au Collège Paul Hermann (Saint-Pierre) — ${ch.title}`,
      statement: `Dans le cadre d’un projet scientifique au collège Paul Hermann à Saint-Pierre, les élèves de 4e utilisent les outils du chapitre « ${ch.title} » pour vérifier les mesures d’un relevé de terrain. Repère les données utiles, applique la méthode du chapitre et rédige ta réponse complète.`,
      bilanTitle: `Synthèse du chapitre — Mission à La Réunion (${ch.title})`,
      bilanStatement: `Pour préparer la sortie pédagogique entre Saint-Pierre et le Piton de la Fournaise, mobilise les méthodes du chapitre « ${ch.title} » afin de justifier chaque étape de calcul et vérifier la cohérence de ton résultat final.`,
      answer: `Démarche structurée en 4 étapes (lecture des données, représentation, calcul/propriété du chapitre, phrase réponse avec unité).`
    };
  }

  function extractChapterData(ch) {
    const objectifs = getChapterObjectifs(ch);
    const errCase = getChapterErrorCase(ch, 'Mathis');
    const errCaseBilan = getChapterErrorCase(ch, 'Maëlys');
    const pb = getReunionProblem(ch);

    const gens = Array.isArray(ch.flashGenerators) ? ch.flashGenerators : [];
    const pool = [];
    const seen = new Set();
    let guard = 0;
    while (pool.length < 18 && guard < 160 && gens.length) {
      guard++;
      try {
        const it = gens[guard % gens.length]();
        if (it && it.question && it.answer) {
          const qt = U.stripHtml(it.question);
          if (!seen.has(qt)) {
            seen.add(qt);
            pool.push({
              cat: it.category || ch.title,
              qHtml: it.question,
              qTxt: qt,
              ans: String(it.answer),
              detail: it.detail ? U.stripHtml(it.detail) : ''
            });
          }
        }
      } catch (e) {}
    }

    const vocabList = [
      { term: ch.title, def: `Notion centrale étudiée dans le ${ch.tag.toLowerCase()} de 4e.` },
      { term: 'Propriété / Méthode', def: `Règle mathématique permettant de calculer ou de justifier un résultat.` },
      { term: 'Données / Hypothèses', def: `Informations connues au départ dans l’énoncé ou sur la figure.` },
      { term: 'Conclure', def: `Rédiger la phrase réponse finale en vérifiant l’unité et l’ordre de grandeur.` }
    ];
    if (ch.id === 'relatifs') {
      vocabList[0] = { term: 'nombre relatif', def: 'nombre positif (+3) ou négatif (−7) ; 0 est à la fois positif et négatif.' };
      vocabList[1] = { term: 'opposés', def: 'deux nombres dont la somme vaut 0 : 5 + (−5) = 0.' };
      vocabList[2] = { term: 'règle des signes', def: 'produit/quotient : même signe → (+) ; signes contraires → (−).' };
      vocabList[3] = { term: 'priorités', def: 'parenthèses, puis × et ÷, enfin + et − de gauche à droite.' };
    } else if (ch.id === 'pythagore') {
      vocabList[0] = { term: 'hypoténuse', def: 'côté opposé à l’angle droit dans un triangle rectangle (le plus grand côté).' };
      vocabList[1] = { term: 'carré d’un nombre', def: 'a² = a × a (exemple : 6² = 6 × 6 = 36).' };
      vocabList[2] = { term: 'racine carrée (√)', def: '√36 = 6 car 6 × 6 = 36 et 6 > 0.' };
      vocabList[3] = { term: 'réciproque / contraposée', def: 'permet de prouver qu’un triangle est rectangle (ou ne l’est pas).' };
    } else if (ch.id === 'thales') {
      vocabList[0] = { term: 'droites parallèles', def: 'droites qui ne se coupent jamais, condition indispensable pour Thalès.' };
      vocabList[1] = { term: 'triangles emboîtés', def: 'petit triangle AMN inscrit dans le grand triangle ABC avec (MN) // (BC).' };
      vocabList[2] = { term: 'rapports égaux', def: 'AM / AB = AN / AC = MN / BC (côtés proportionnels).' };
      vocabList[3] = { term: 'produit en croix', def: 'technique de calcul permettant de trouver la 4e longueur manquante.' };
    } else if (ch.id === 'fractions') {
      vocabList[0] = { term: 'dénominateur commun', def: 'même nombre au dénominateur pour pouvoir additionner ou soustraire.' };
      vocabList[1] = { term: 'inverse', def: 'l’inverse de a/b (non nul) est b/a car (a/b) × (b/a) = 1.' };
      vocabList[2] = { term: 'fraction irréductible', def: 'fraction simplifiée au maximum (aucun diviseur commun > 1).' };
      vocabList[3] = { term: 'diviser par a/b', def: 'revient à multiplier par son inverse b/a.' };
    } else if (ch.id === 'calcul-litteral-equations') {
      vocabList[0] = { term: 'expression littérale', def: 'calcul contenant une ou plusieurs lettres (inconnues ou variables).' };
      vocabList[1] = { term: 'développer', def: 'transformer un produit en somme : k(a + b) = ka + kb.' };
      vocabList[2] = { term: 'réduire', def: 'regrouper les termes de même nature (ex. 3x + 5x = 8x).' };
      vocabList[3] = { term: 'résoudre une équation', def: 'trouver la valeur de x qui rend l’égalité vraie.' };
    } else if (ch.id === 'statistiques') {
      vocabList[0] = { term: 'moyenne', def: 'somme de toutes les valeurs divisée par l’effectif total.' };
      vocabList[1] = { term: 'médiane', def: 'valeur centrale qui partage la série ordonnée en deux groupes de même effectif.' };
      vocabList[2] = { term: 'étendue', def: 'différence entre la plus grande valeur et la plus petite : Max − Min.' };
      vocabList[3] = { term: 'effectif total', def: 'nombre total de données dans la série statistique.' };
    } else if (ch.id === 'puissances') {
      vocabList[0] = { term: 'exposant positif', def: '10ⁿ = 1 suivi de n zéros ; aⁿ = a × a × … × a (n facteurs).' };
      vocabList[1] = { term: 'exposant négatif', def: '10⁻ⁿ = 1 / 10ⁿ (exemple : 10⁻² = 0,01 > 0).' };
      vocabList[2] = { term: 'notation scientifique', def: 'écriture a × 10ⁿ avec 1 ≤ a < 10 et n entier relatif.' };
      vocabList[3] = { term: 'ordre de grandeur', def: 'puissance de 10 la plus proche permettant d’estimer un résultat.' };
    } else if (ch.id === 'cosinus') {
      vocabList[0] = { term: 'hypoténuse', def: 'côté opposé à l’angle droit dans un triangle rectangle.' };
      vocabList[1] = { term: 'côté adjacent', def: 'côté qui touche l’angle aigu étudié (et qui n’est pas l’hypoténuse).' };
      vocabList[2] = { term: 'cosinus', def: 'cos(angle) = Côté adjacent ÷ Hypoténuse (toujours entre 0 et 1).' };
      vocabList[3] = { term: 'Arccos (cos⁻¹)', def: 'touche calculatrice en mode Degrés pour retrouver la mesure d’un angle.' };
    }

    let methodCompact = '';
    if (ch.methodSheetHtml) {
      methodCompact = ch.methodSheetHtml;
    } else {
      methodCompact = `<p style="margin:4px 0;"><strong>📌 Essentiel :</strong> ${U.esc(ch.description || ch.title)}</p>`;
    }

    return { objectifs, errCase, errCaseBilan, pb, pool, vocabList, methodCompact };
  }

  /* ========================================================================
   * CSS PARTAGÉ POUR L'IMPRESSION A4 FIDÈLE AUX FICHES PAUL HERMANN REP+
   * ======================================================================== */
  const REP_SHEET_CSS = `
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; padding: 0; background: #e2e8f0; font-size: 9pt; line-height: 1.35; }
    .a4-page {
      width: 210mm; min-height: 295mm; max-height: 297mm; overflow: hidden;
      background: #ffffff; margin: 6mm auto; padding: 7.5mm 9.5mm 6.5mm 9.5mm;
      display: flex; flex-direction: column; justify-content: space-between;
      box-shadow: 0 8px 24px rgba(15,23,42,0.16);
    }
    @media print {
      body { background: #ffffff; }
      .a4-page { margin: 0; box-shadow: none; page-break-after: always; }
      .a4-page:last-child { page-break-after: auto; }
    }
    .top-banner {
      display: flex; align-items: stretch; justify-content: space-between; gap: 8px;
      border: 2px solid #0f172a; border-radius: 12px; overflow: hidden; margin-bottom: 5px;
    }
    .lvl-box {
      background: #0f172a; color: #ffffff; font-weight: 900; font-size: 15.5pt;
      padding: 5px 11px; display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 52px;
    }
    .lvl-pill {
      background: #f59e0b; color: #0f172a; font-size: 6.8pt; font-weight: 900;
      padding: 1px 6px; border-radius: 999px; margin-top: 2px; letter-spacing: 0.5px;
    }
    .lvl-pill.is-bilan { background: #38bdf8; color: #0f172a; }
    .title-box { flex: 1; padding: 5px 9px; display: flex; flex-direction: column; justify-content: center; }
    .ch-kicker { font-size: 7.6pt; font-weight: 900; text-transform: uppercase; color: #1d4ed8; letter-spacing: 0.4px; }
    .fiche-main-title { font-size: 11.4pt; font-weight: 900; color: #0f172a; margin-top: 1px; }
    .date-box {
      border-left: 1.5px solid #cbd5e1; padding: 5px 9px; min-width: 142px;
      display: flex; flex-direction: column; justify-content: center; font-size: 8pt; font-weight: 800; background: #f8fafc;
    }
    .obj-box {
      background: #eff6ff; border: 1.6px solid #2563eb; border-radius: 10px;
      padding: 5px 9px; margin-bottom: 5px;
    }
    .obj-title { font-weight: 900; color: #1e3a8a; font-size: 8.9pt; margin-bottom: 2px; }
    .obj-list { margin: 0; padding-left: 16px; font-size: 8.2pt; font-weight: 700; color: #1e293b; }
    .obj-ok { margin-top: 3px; padding-top: 3px; border-top: 1px dashed #93c5fd; font-size: 8pt; font-weight: 800; color: #0f766e; }
    .lesson-grid { display: grid; grid-template-columns: 0.56fr 1.44fr; gap: 6px; margin-bottom: 5px; align-items: stretch; }
    .vocab-box {
      background: #fefce8; border: 1.6px solid #eab308; border-radius: 10px; padding: 5px 7px;
    }
    .vocab-box h3 { margin: 0 0 3px 0; font-size: 8.3pt; color: #854d0e; border-bottom: 1px solid #fde047; padding-bottom: 2px; }
    .vocab-item { margin-bottom: 3px; font-size: 7.4pt; line-height: 1.24; }
    .vocab-term { display: inline-block; background: #fef08a; border: 1px solid #ca8a04; border-radius: 4px; padding: 0 4px; font-weight: 900; color: #713f12; }
    .retiens-box {
      background: #f8fafc; border: 1.6px solid #334155; border-radius: 10px; padding: 5px 7px;
    }
    .retiens-box h3 { margin: 0 0 3px 0; font-size: 8.5pt; color: #0f172a; border-bottom: 1px solid #cbd5e1; padding-bottom: 2px; }
    .retiens-content { font-size: 7.2pt; line-height: 1.22; }
    .retiens-content .method-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
    .retiens-content .method-card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 3.5px 5.5px; }
    .retiens-content .method-card h3 { font-size: 7.6pt; margin: 0 0 2px 0; border: none; color: #1e3a8a; }
    .retiens-content .method-card ul, .retiens-content .method-card ol { margin: 1px 0 2px 13px !important; padding: 0 !important; font-size: 7.1pt !important; }
    .retiens-content .method-example, .retiens-content .method-warn { padding: 2px 4px; border-radius: 4px; margin-top: 2px; font-size: 7pt; }
    .retiens-content .math-table { width: 100%; border-collapse: collapse; font-size: 7.4pt; margin: 2px 0; }
    .retiens-content .math-table th, .retiens-content .math-table td { border: 1px solid #94a3b8; padding: 1.5px 4px; }
    .train-banner {
      background: #0f172a; color: #ffffff; border-radius: 9px; padding: 4.5px 9px;
      display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 5px;
    }
    .train-banner strong { font-size: 9pt; }
    .tiers { display: flex; gap: 5px; font-size: 7.4pt; font-weight: 800; }
    .tier-pill { padding: 1px 7px; border-radius: 999px; }
    .t-bronze { background: #fed7aa; color: #7c2d12; }
    .t-argent { background: #e2e8f0; color: #1e293b; }
    .t-or     { background: #fef08a; color: #713f12; }
    .exo-card {
      border: 1.4px solid #cbd5e1; border-radius: 9px; padding: 5.5px 9px; margin-bottom: 5px; background: #ffffff;
    }
    .exo-hdr { display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; gap: 6px; }
    .exo-hdr strong { font-size: 8.7pt; color: #0f172a; }
    .exo-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-size: 8.2pt; }
    .step-box { background: #f8fafc; border: 1px dashed #94a3b8; border-radius: 7px; padding: 4px 6px; }
    .dual-row { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-bottom: 5px; }
    .err-box { background: #fff1f2; border: 1.5px solid #fb7185; border-radius: 9px; padding: 5.5px 8px; font-size: 7.9pt; }
    .err-box h4 { margin: 0 0 2px 0; color: #9f1239; font-size: 8.5pt; }
    .voisin-box { background: #f0fdf4; border: 1.5px solid #4ade80; border-radius: 9px; padding: 5.5px 8px; font-size: 7.9pt; }
    .voisin-box h4 { margin: 0 0 2px 0; color: #166534; font-size: 8.5pt; }
    .pb-box {
      border: 1.7px solid #0284c7; background: #f0f9ff; border-radius: 9px; padding: 6px 9px; margin-bottom: 5px;
    }
    .pb-box h4 { margin: 0 0 2px 0; color: #0c4a6e; font-size: 8.9pt; }
    .pb-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4.5px; margin-top: 4px; }
    .pb-step { background: #ffffff; border: 1px solid #7dd3fc; border-radius: 6px; padding: 3.5px 5.5px; font-size: 7.4pt; min-height: 40px; }
    .pb-step strong { display: block; color: #0369a1; margin-bottom: 1.5px; }
    .bilan-tbl { width: 100%; border-collapse: collapse; font-size: 7.9pt; margin-bottom: 3px; }
    .bilan-tbl th, .bilan-tbl td { border: 1.2px solid #64748b; padding: 2.5px 5.5px; }
    .bilan-tbl th { background: #f1f5f9; font-weight: 900; }
    .bilan-tbl td.c { text-align: center; width: 76px; font-size: 10pt; }
    .page-foot {
      display: flex; justify-content: space-between; font-size: 7.4pt; font-weight: 800; color: #64748b;
      border-top: 1px solid #cbd5e1; padding-top: 3px; margin-top: auto;
    }
    .frac { display:inline-flex; flex-direction:column; align-items:center; vertical-align:middle; margin:0 2px; line-height:1.05; font-weight:700; }
    .frac .num { border-bottom:1.2px solid #0f172a; padding:0 2px; }
  `;

  /* ========================================================================
   * 1. GÉNÉRATEUR « FICHE LEÇON & EXERCICES REP+ (2 PAGES A4 + CORRIGÉ) »
   * ======================================================================== */
  const leconSt = { chId: '', ficheNum: 'Fiche 1', includeKey: true };

  function openLessonExoRepModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'relatifs');
    leconSt.chId = chId || leconSt.chId || fallback;

    const ov = U.ensureModalOverlay('lessonExoRepOverlay', 398, closeLessonExoRepModal);
    ov.style.display = 'flex';
    renderLessonExoRepModal();
  }

  function closeLessonExoRepModal() {
    const ov = document.getElementById('lessonExoRepOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderLessonExoRepModal() {
    const ov = document.getElementById('lessonExoRepOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:700px; width:100%; padding:20px 24px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">📘 Générateur « Fiche Leçon &amp; Exercices REP+ » (2 pages A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeLessonExoRepModal()">✕ Fermer</button>
        </div>

        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre de 4<sup>e</sup> :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="lecRepSet('ch',this.value)">
            ${chapters.map(c => `<option value="${U.esc(c.id)}" ${leconSt.chId === c.id ? 'selected' : ''}>${U.esc(c.tag)} — ${U.esc(c.title)}</option>`).join('')}
          </select>
        </label>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; align-items:center;">
          <label style="font-size:0.86rem; font-weight:800;">🏷️ Numéro de fiche :
            <input type="text" value="${U.esc(leconSt.ficheNum)}" style="width:100%; margin-top:4px; padding:6px 10px; border:1.5px solid #cbd5e1; border-radius:8px; font-weight:800;" oninput="lecRepSet('num',this.value)">
          </label>
          <label style="display:flex; align-items:center; gap:8px; font-size:0.86rem; font-weight:800; margin-top:18px; cursor:pointer;">
            <input type="checkbox" ${leconSt.includeKey ? 'checked' : ''} onchange="lecRepSet('key',this.checked)">
            ✅ Inclure le corrigé enseignant (page 3)
          </label>
        </div>

        <div style="background:#eff6ff; border:1.5px solid #93c5fd; border-radius:11px; padding:10px 13px; font-size:0.82rem; font-weight:700; color:#1e3a8a;">
          💡 <strong>Structure fidèle Collège Paul Hermann (2 pages A4 recto-verso) :</strong><br>
          • <strong>Page 1/2 :</strong> Objectifs <em>« À la fin de la fiche, je sais… »</em>, <em>Vocabulaire du jour</em>, <em>Je retiens</em>, Exercices 1 &amp; 2 (<em>Bronze — pas à pas</em>).<br>
          • <strong>Page 2/2 :</strong> Parcours gradué <em>Bronze / Argent / Or</em>, <em>L’erreur de Mathis</em>, <em>Je le dis à mon voisin</em>, <em>Problème La Réunion</em> en 4 étapes et tableau <em># Mon bilan</em>.
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printLessonExoRepPdf()">🖨️ Générer la Fiche Leçon &amp; Exercices (PDF)</button>
        </div>
      </div>`;
  }

  function printLessonExoRepPdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === leconSt.chId) || chapters[0];
    if (!ch) return;
    const d = extractChapterData(ch);
    const ex1 = d.pool.slice(0, 2);
    const ex2 = d.pool.slice(2, 4);
    const ex3 = d.pool.slice(4, 10);
    const ex4 = d.pool.slice(10, 16);
    const ex5 = d.pool.slice(16, 18);

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${U.esc(leconSt.ficheNum)} — ${U.esc(ch.title)}</title>
      <style>${REP_SHEET_CSS}</style></head><body>

      <!-- ==================== PAGE 1/2 ==================== -->
      <div class="a4-page">
        <div>
          <div class="top-banner">
            <div class="lvl-box">4<sup>e</sup><span class="lvl-pill">REP+</span></div>
            <div class="title-box">
              <div class="ch-kicker">${U.esc(ch.tag)} • ${U.esc(ch.title)}</div>
              <div class="fiche-main-title">${U.esc(leconSt.ficheNum)} — Leçon &amp; Entraînement guidé</div>
            </div>
            <div class="date-box">
              <div>Nom : _________________</div>
              <div style="margin-top:3px;">Date : ___ / ___ / _____</div>
            </div>
          </div>

          <div class="obj-box">
            <div class="obj-title">🎯 À la fin de la fiche, je sais…</div>
            <ol class="obj-list">
              ${d.objectifs.slice(0, 3).map(o => `<li>${U.esc(o)}</li>`).join('')}
            </ol>
            <div class="obj-ok">✅ J’ai réussi si je détaille mes étapes de calcul et si je vérifie la cohérence de mon résultat.</div>
          </div>

          <div class="lesson-grid">
            <div class="vocab-box">
              <h3>📖 Vocabulaire du jour à connaître</h3>
              ${d.vocabList.map(v => `<div class="vocab-item"><span class="vocab-term">${U.esc(v.term)}</span> : ${U.esc(v.def)}</div>`).join('')}
            </div>
            <div class="retiens-box">
              <h3>🧠 Je retiens — L’essentiel du cours</h3>
              <div class="retiens-content">${d.methodCompact}</div>
            </div>
          </div>

          <div class="train-banner">
            <strong>💪 Je m’entraîne</strong>
            <div class="tiers">
              <span class="tier-pill t-bronze">🥉 Bronze : je démarre</span>
              <span class="tier-pill t-argent">🥈 Argent : je consolide</span>
              <span class="tier-pill t-or">🥇 Or : je vais plus loin</span>
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 1. Pas à pas : je démarre avec la méthode</strong>
              <span class="tier-pill t-bronze">🥉 Bronze</span>
            </div>
            <div class="exo-grid-2">
              ${ex1.map((item, i) => `
                <div class="step-box">
                  <div><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml}</div>
                  <div style="margin-top:4px; color:#475569;">① Données / règle : __________________________<br>② Résultat : ________________________________</div>
                </div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 2. Application directe</strong>
              <span class="tier-pill t-bronze">🥉 Bronze</span>
            </div>
            <div class="exo-grid-2">
              ${ex2.map((item, i) => `
                <div class="step-box">
                  <div><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml}</div>
                  <div style="margin-top:4px; color:#475569;">Réponse : ___________________________________</div>
                </div>`).join('')}
            </div>
          </div>
        </div>

        <div class="page-foot">
          <span>Collège Paul Hermann • Mathématiques 4<sup>e</sup></span>
          <span>${U.esc(leconSt.ficheNum)} page 1/2</span>
        </div>
      </div>

      <!-- ==================== PAGE 2/2 ==================== -->
      <div class="a4-page">
        <div>
          <div class="train-banner">
            <strong>💪 Je m’entraîne (suite)</strong>
            <div class="tiers">
              <span class="tier-pill t-bronze">🥉 Bronze : je démarre</span>
              <span class="tier-pill t-argent">🥈 Argent : je consolide</span>
              <span class="tier-pill t-or">🥇 Or : je vais plus loin</span>
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 3. Entraînement de base (Complète)</strong>
              <span class="tier-pill t-bronze">🥉 Bronze</span>
            </div>
            <div class="exo-grid-2">
              ${ex3.map((item, i) => `<div><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml} → ___________</div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 4. Consolidation (Calcule ou justifie)</strong>
              <span class="tier-pill t-argent">🥈 Argent</span>
            </div>
            <div class="exo-grid-2">
              ${ex4.map((item, i) => `<div><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml} → ___________</div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 5. Approfondissement &amp; Défi</strong>
              <span class="tier-pill t-or">🥇 Or</span>
            </div>
            ${ex5.map((item, i) => `<div style="margin-bottom:4px;"><strong>${String.fromCharCode(97 + i)}.</strong> ${item.qHtml}<br><span style="color:#64748b;">Démarche : ____________________________________________________________________________________</span></div>`).join('')}
          </div>

          <div class="dual-row">
            <div class="err-box">
              <h4>🕵️ L’erreur de Mathis</h4>
              <div><strong>Copie :</strong> ${U.esc(d.errCase.wrongWork)}</div>
              <div style="margin-top:3px;"><strong>Explique son erreur, puis corrige :</strong><br>________________________________________________<br>________________________________________________</div>
            </div>
            <div class="voisin-box">
              <h4>🗣️ Je le dis à mon voisin</h4>
              <div>Complète à voix haute avec ton binôme :<br>« Dans ce chapitre, on sait que ________________________.<br>Or, d’après ______________________________________,<br>donc __________________________________________. »</div>
            </div>
          </div>

          <div class="pb-box">
            <h4>🌋 Mon Problème — ${U.esc(d.pb.title)}</h4>
            <div style="font-size:8.3pt;">${U.esc(d.pb.statement)}</div>
            <div class="pb-steps">
              <div class="pb-step"><strong>① Je lis</strong>Je surligne les données et je souligne la question.</div>
              <div class="pb-step"><strong>② Je représente</strong>Schéma / figure / droite :</div>
              <div class="pb-step"><strong>③ Je cherche</strong>Calculs / étapes :</div>
              <div class="pb-step"><strong>④ Je réponds</strong>Par une phrase :</div>
            </div>
          </div>

          <div style="font-weight:900; font-size:8.8pt; color:#0f172a; margin-bottom:2px;"># Mon bilan <span style="font-weight:600; font-size:7.6pt; color:#64748b;">(je colorie le rond qui me correspond)</span></div>
          <table class="bilan-tbl">
            <thead>
              <tr><th>Je sais…</th><th style="text-align:center;">pas encore ☹️</th><th style="text-align:center;">presque 😐</th><th style="text-align:center;">oui, je peux l’expliquer 😊</th></tr>
            </thead>
            <tbody>
              ${d.objectifs.slice(0, 3).map(o => `<tr><td>${U.esc(o)}</td><td class="c">◯</td><td class="c">◯</td><td class="c">◯</td></tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div class="page-foot">
          <span>Collège Paul Hermann • Mathématiques 4<sup>e</sup></span>
          <span>${U.esc(leconSt.ficheNum)} page 2/2</span>
        </div>
      </div>

      ${leconSt.includeKey ? `
      <!-- ==================== PAGE 3 : CORRIGÉ ENSEIGNANT ==================== -->
      <div class="a4-page" style="max-height:none;">
        <div>
          <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px; margin-top:0;">✅ Corrigé — ${U.esc(leconSt.ficheNum)} (${U.esc(ch.tag)} : ${U.esc(ch.title)})</h2>
          <ol style="line-height:1.55; font-size:8.8pt;">
            ${d.pool.slice(0, 18).map(it => `<li><strong>${U.esc(it.cat)} :</strong> ${U.esc(it.qTxt)} → <strong style="color:#15803d;">${it.ans}</strong> ${it.detail ? `<em>(${U.esc(it.detail)})</em>` : ''}</li>`).join('')}
          </ol>
          <p><strong>🕵️ L’erreur de Mathis :</strong> ${U.esc(d.errCase.explanation)}</p>
          <p><strong>🌋 Mon Problème :</strong> ${U.esc(d.pb.answer)}</p>
        </div>
        <div class="page-foot"><span>Collège Paul Hermann • Corrigé Enseignant</span><span>Page 3</span></div>
      </div>` : ''}
      </body></html>`;

    const w = window.open('', '_blank', 'width=960,height=820');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * 2. GÉNÉRATEUR « FICHE BILAN DE CHAPITRE REP+ (2 PAGES A4 + CORRIGÉ) »
   * ======================================================================== */
  const bilChSt = { chId: '', includeKey: true };

  function openChapterBilanRepModal(chId) {
    const chapters = getChapters();
    const fallback = (typeof activeChapterId !== 'undefined' && activeChapterId) ? activeChapterId : (chapters[0] ? chapters[0].id : 'relatifs');
    bilChSt.chId = chId || bilChSt.chId || fallback;

    const ov = U.ensureModalOverlay('chapterBilanRepOverlay', 399, closeChapterBilanRepModal);
    ov.style.display = 'flex';
    renderChapterBilanRepModal();
  }

  function closeChapterBilanRepModal() {
    const ov = document.getElementById('chapterBilanRepOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderChapterBilanRepModal() {
    const ov = document.getElementById('chapterBilanRepOverlay');
    if (!ov || ov.style.display === 'none') return;
    const chapters = getChapters();

    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:700px; width:100%; padding:20px 24px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:13px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:10px;">
          <strong style="font-size:1.1rem; color:#1e3a8a;">🏁 Générateur « Fiche Bilan de Chapitre REP+ » (2 pages A4)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeChapterBilanRepModal()">✕ Fermer</button>
        </div>

        <label style="font-size:0.86rem; font-weight:800;">📚 Chapitre à synthétiser :
          <select class="hub-select" style="width:100%; margin-top:4px;" onchange="bilChSet('ch',this.value)">
            ${chapters.map(c => `<option value="${U.esc(c.id)}" ${bilChSt.chId === c.id ? 'selected' : ''}>${U.esc(c.tag)} — ${U.esc(c.title)}</option>`).join('')}
          </select>
        </label>

        <label style="display:flex; align-items:center; gap:8px; font-size:0.86rem; font-weight:800; cursor:pointer;">
          <input type="checkbox" ${bilChSt.includeKey ? 'checked' : ''} onchange="bilChSet('key',this.checked)">
          ✅ Inclure le corrigé enseignant (page 3)
        </label>

        <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:11px; padding:10px 13px; font-size:0.82rem; font-weight:700; color:#14532d;">
          💡 <strong>Structure fidèle « FICHE BILAN DU CHAPITRE » (2 pages A4 recto-verso) :</strong><br>
          • <strong>Page 1/2 :</strong> Objectifs du chapitre, <em>Vocabulaire du chapitre</em>, <em>Je retiens (Définitions &amp; Méthode)</em>, <em>Exercice 1 pas à pas (Objectifs 1 &amp; 2)</em> + encadré <em>Je vérifie</em>.<br>
          • <strong>Page 2/2 :</strong> Exercices ciblés par objectif, <em>Vrai ou faux ? (avec exemple)</em>, <em>L’erreur de Maëlys</em>, <em>Je le dis à mon voisin</em>, <em>⭐ Problème d’ouverture — tout le chapitre</em> et tableau <em># Mon bilan</em>.
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printChapterBilanRepPdf()">🖨️ Générer la Fiche Bilan de Chapitre (PDF)</button>
        </div>
      </div>`;
  }

  function printChapterBilanRepPdf() {
    const chapters = getChapters();
    const ch = chapters.find(c => c.id === bilChSt.chId) || chapters[0];
    if (!ch) return;
    const d = extractChapterData(ch);
    const ex1 = d.pool.slice(0, 4);
    const ex2 = d.pool.slice(4, 10);
    const ex3 = d.pool.slice(10, 14);
    const vfItems = [
      { stmt: `Dans le chapitre « ${ch.title} », on peut donner directement le résultat sans rédiger d’étape.`, isTrue: false },
      { stmt: `Une propriété du cours s’applique uniquement lorsque ses conditions sont vérifiées.`, isTrue: true },
      { stmt: `On peut additionner deux grandeurs exprimées dans des unités différentes sans les convertir.`, isTrue: false },
      { stmt: `Vérifier l’ordre de grandeur permet de repérer une erreur de calculatrice.`, isTrue: true }
    ];

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Bilan — ${U.esc(ch.title)}</title>
      <style>${REP_SHEET_CSS}</style></head><body>

      <!-- ==================== PAGE 1/2 ==================== -->
      <div class="a4-page">
        <div>
          <div class="top-banner">
            <div class="lvl-box">4<sup>e</sup><span class="lvl-pill is-bilan">BILAN</span></div>
            <div class="title-box">
              <div class="ch-kicker">${U.esc(ch.tag)} • ${U.esc(ch.title)} • FICHE BILAN DU CHAPITRE</div>
              <div class="fiche-main-title">Je fais le bilan : maîtriser les notions et méthodes du chapitre</div>
            </div>
            <div class="date-box">
              <div>Nom : _________________</div>
              <div style="margin-top:3px;">Date : ___ / ___ / _____</div>
            </div>
          </div>

          <div class="obj-box">
            <div class="obj-title">🎯 À la fin de la fiche, je sais…</div>
            <ol class="obj-list">
              ${d.objectifs.slice(0, 4).map(o => `<li>${U.esc(o)}</li>`).join('')}
            </ol>
            <div class="obj-ok">✅ J’ai réussi si je sais relier chaque question à l’objectif correspondant et justifier ma réponse.</div>
          </div>

          <div class="lesson-grid">
            <div class="vocab-box">
              <h3>📖 Vocabulaire du chapitre à connaître</h3>
              ${d.vocabList.map(v => `<div class="vocab-item"><span class="vocab-term">${U.esc(v.term)}</span> : ${U.esc(v.def)}</div>`).join('')}
            </div>
            <div class="retiens-box">
              <h3>🧠 Je retiens — Définitions &amp; Méthode</h3>
              <div class="retiens-content">${d.methodCompact}</div>
            </div>
          </div>

          <div class="train-banner">
            <strong>🎯 Je m’entraîne, objectif par objectif</strong>
            <span style="font-size:7.8pt; color:#fde047; font-weight:800;">un exercice par objectif • si je bloque, je relis la fiche indiquée</span>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 1. Pas à pas — Complète le tableau de synthèse</strong>
              <span class="tier-pill t-bronze">Objectifs 1 &amp; 2 • Si je bloque : Fiche 1</span>
            </div>
            <table class="bilan-tbl" style="margin-top:4px;">
              <thead>
                <tr><th>Question / Énoncé</th><th>Données / Règle appliquée</th><th>Résultat &amp; Unité</th></tr>
              </thead>
              <tbody>
                ${ex1.map((it, idx) => `<tr><td><strong>${String.fromCharCode(97 + idx)}.</strong> ${it.qHtml}</td><td>______________________</td><td>_______________</td></tr>`).join('')}
              </tbody>
            </table>
            <div style="margin-top:4px; font-size:8pt; font-weight:800; color:#0f766e;">
              ✅ <strong>Je vérifie :</strong> chaque résultat est cohérent avec les données de départ et correctement rédigé.
            </div>
          </div>
        </div>

        <div class="page-foot">
          <span>Collège Paul Hermann • Mathématiques 4<sup>e</sup></span>
          <span>Fiche bilan page 1/2</span>
        </div>
      </div>

      <!-- ==================== PAGE 2/2 ==================== -->
      <div class="a4-page">
        <div>
          <div class="train-banner">
            <strong>🎯 Je m’entraîne, objectif par objectif (suite)</strong>
            <span style="font-size:7.8pt; color:#fde047; font-weight:800;">un exercice par objectif • si je bloque, je relis la fiche indiquée</span>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 2. Application directe (Calcule ou complète)</strong>
              <span class="tier-pill t-argent">Objectif 2 • Si je bloque : Fiche 2</span>
            </div>
            <div class="exo-grid-2">
              ${ex2.map((it, i) => `<div><strong>${String.fromCharCode(97 + i)}.</strong> ${it.qHtml} → ___________</div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 3. Consolidation &amp; Rédaction</strong>
              <span class="tier-pill t-or">Objectif 3 • Si je bloque : Fiche 3</span>
            </div>
            <div class="exo-grid-2">
              ${ex3.map((it, i) => `<div><strong>${String.fromCharCode(97 + i)}.</strong> ${it.qHtml} → ___________</div>`).join('')}
            </div>
          </div>

          <div class="exo-card">
            <div class="exo-hdr">
              <strong>Exercice 4. Vrai ou faux ? Si c’est faux, donne un exemple</strong>
              <span class="tier-pill t-argent">Objectifs 2 &amp; 3</span>
            </div>
            <div class="exo-grid-2">
              ${vfItems.map((vf, i) => `
                <div class="step-box">
                  <div><strong>${String.fromCharCode(97 + i)}.</strong> ${U.esc(vf.stmt)}</div>
                  <div style="margin-top:3px;">☐ Vrai &nbsp;&nbsp; ☐ Faux &nbsp;&nbsp; exemple : ________________</div>
                </div>`).join('')}
            </div>
          </div>

          <div class="dual-row">
            <div class="err-box">
              <h4>🕵️ L’erreur de Maëlys</h4>
              <div><strong>Copie :</strong> ${U.esc(d.errCaseBilan.wrongWork)}</div>
              <div style="margin-top:3px;"><strong>Explique son erreur, puis corrige :</strong><br>________________________________________________<br>________________________________________________</div>
            </div>
            <div class="voisin-box">
              <h4>🗣️ Je le dis à mon voisin</h4>
              <div>Pour réussir un exercice de ce chapitre, je complète :<br>« Je repère d’abord ______________________________,<br>j’applique _____________________________________,<br>et je vérifie que ________________________________. »</div>
            </div>
          </div>

          <div class="pb-box">
            <h4>⭐ Problème d’ouverture — tout le chapitre : ${U.esc(d.pb.bilanTitle || d.pb.title)}</h4>
            <div style="font-size:8.2pt;">${U.esc(d.pb.bilanStatement || d.pb.statement)}</div>
            <div class="pb-steps">
              <div class="pb-step"><strong>① Je lis</strong>Je surligne les données utiles et la question.</div>
              <div class="pb-step"><strong>② Je représente</strong>Schéma / figure / axe :</div>
              <div class="pb-step"><strong>③ Je cherche</strong>Calculs et justifications :</div>
              <div class="pb-step"><strong>④ Je réponds</strong>Par une phrase :</div>
            </div>
          </div>

          <div style="font-weight:900; font-size:8.8pt; color:#0f172a; margin-bottom:2px;"># Mon bilan <span style="font-weight:600; font-size:7.6pt; color:#64748b;">(je colorie le rond qui me correspond)</span></div>
          <table class="bilan-tbl">
            <thead>
              <tr><th>Je sais…</th><th style="text-align:center;">pas encore ☹️</th><th style="text-align:center;">presque 😐</th><th style="text-align:center;">oui, je peux l’expliquer 😊</th></tr>
            </thead>
            <tbody>
              ${d.objectifs.slice(0, 4).map(o => `<tr><td>${U.esc(o)}</td><td class="c">◯</td><td class="c">◯</td><td class="c">◯</td></tr>`).join('')}
            </tbody>
          </table>
        </div>

        <div class="page-foot">
          <span>Collège Paul Hermann • Mathématiques 4<sup>e</sup></span>
          <span>Fiche bilan page 2/2</span>
        </div>
      </div>

      ${bilChSt.includeKey ? `
      <!-- ==================== PAGE 3 : CORRIGÉ ENSEIGNANT ==================== -->
      <div class="a4-page" style="max-height:none;">
        <div>
          <h2 style="color:#1e3a8a; border-bottom:2px solid #1e3a8a; padding-bottom:5px; margin-top:0;">✅ Corrigé — Fiche Bilan (${U.esc(ch.tag)} : ${U.esc(ch.title)})</h2>
          <ol style="line-height:1.55; font-size:8.8pt;">
            ${d.pool.slice(0, 14).map(it => `<li><strong>${U.esc(it.cat)} :</strong> ${U.esc(it.qTxt)} → <strong style="color:#15803d;">${it.ans}</strong> ${it.detail ? `<em>(${U.esc(it.detail)})</em>` : ''}</li>`).join('')}
          </ol>
          <p><strong>Exercice 4 (Vrai/Faux) :</strong> a. Faux • b. Vrai • c. Faux • d. Vrai.</p>
          <p><strong>🕵️ L’erreur de Maëlys :</strong> ${U.esc(d.errCaseBilan.explanation)}</p>
          <p><strong>⭐ Problème d’ouverture :</strong> ${U.esc(d.pb.answer)}</p>
        </div>
        <div class="page-foot"><span>Collège Paul Hermann • Corrigé Enseignant</span><span>Page 3</span></div>
      </div>` : ''}
      </body></html>`;

    const w = window.open('', '_blank', 'width=960,height=820');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  /* ========================================================================
   * ENREGISTREMENT DANS LA PALETTE RAPIDE CTRL+K (ZÉRO SURCHARGE)
   * ======================================================================== */
  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'pdf_lecon_rep',
      cat: '🖨️ PDF',
      icon: '📘',
      label: 'Fiche Leçon & Exercices REP+ (2 pages A4 + Corrigé)',
      kw: 'fiche lecon exercices rep bronze argent or bilan paul hermann pdf',
      run: () => openLessonExoRepModal()
    });
    window.registerCmdTool({
      id: 'pdf_bilan_rep',
      cat: '🖨️ PDF',
      icon: '🏁',
      label: 'Fiche Bilan de Chapitre REP+ (2 pages A4 + Corrigé)',
      kw: 'fiche bilan chapitre objectifs vrai faux maelys paul hermann pdf',
      run: () => openChapterBilanRepModal()
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLessonExoRepModal();
      closeChapterBilanRepModal();
    }
  });

  // Expose minimal clean API
  window.openLessonExoRepModal = openLessonExoRepModal;
  window.closeLessonExoRepModal = closeLessonExoRepModal;
  window.lecRepSet = (k, v) => { if (k === 'ch') leconSt.chId = v; else if (k === 'num') leconSt.ficheNum = v; else leconSt.includeKey = Boolean(v); };
  window.printLessonExoRepPdf = printLessonExoRepPdf;

  window.openChapterBilanRepModal = openChapterBilanRepModal;
  window.closeChapterBilanRepModal = closeChapterBilanRepModal;
  window.bilChSet = (k, v) => { if (k === 'ch') bilChSt.chId = v; else bilChSt.includeKey = Boolean(v); };
  window.printChapterBilanRepPdf = printChapterBilanRepPdf;
})();
