/* ==========================================================================
 * 🧠 BANQUE DE 19 TÂCHES COMPLEXES (PRISE D'INITIATIVE — 19/19 CHAPITRES — v405)
 * Chargé à la demande avec « Je prépare mon D.S. » (0 Ko au démarrage TBI / Mobile)
 *   • 1 problème ouvert contextualisé par chapitre (compétences Chercher & Modéliser)
 *   • Document support visuel (SVG ou tableau de données réaliste)
 *   • 3 Coups de pouce progressifs débloquables uniquement en cas de blocage
 *   • Barème XP progressif (0 coup de pouce = +40 XP • 1 = +30 XP • 2–3 = +20 XP)
 *   • Correction rédigée en colonne (style copie double / Brevet sur Seyès) + Impression A4
 * ========================================================================== */
(function () {
  'use strict';

  const T = (window.PH_PREP_DS_TACHES = window.PH_PREP_DS_TACHES || {});

  T['produit-en-croix'] = {
    title: 'Budget du goûter inter-classes',
    skills: 'Chercher • Modéliser • Calculer',
    intro: 'Pour fêter la fin du trimestre, les délégués commandent <strong>12 bouteilles de jus</strong> et <strong>60 samoussas</strong> au traiteur du quartier. En tant qu’association scolaire, ils bénéficient d’une <strong>remise de 15 %</strong> sur le montant total de la facture.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Produit</th><th>Tarif affiché</th><th>Quantité commandée</th></tr></thead>
      <tbody>
        <tr><td><strong>Jus de fruits (1 L)</strong></td><td>6 € les 4 bouteilles</td><td><strong>12 bouteilles</strong></td></tr>
        <tr><td><strong>Samoussas</strong></td><td>7 € les 10 pièces</td><td><strong>60 pièces</strong></td></tr>
        <tr><td colspan="3" style="background:#f0fdf4; color:#14532d;"><strong>Avantage collège :</strong> −15 % sur le total TTC de la commande</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quel montant final (en €) le foyer socio-éducatif devra-t-il payer après la remise ?',
    ans: '51', unit: '€',
    traps: [
      { match: '60', msg: '⚠️ 60 € est le prix AVANT la remise de 15 % ! Applique maintenant × 0,85.' },
      { match: '9', msg: '⚠️ 9 € est uniquement le montant de la réduction (15 % de 60 €) : soustrais-le à 60 € !' }
    ],
    hints: [
      'Commence par calculer séparément le prix des 12 bouteilles de jus, puis le prix des 60 samoussas (par produit en croix ou coefficient).',
      '12 bouteilles = 3 × 4 bouteilles → 18 € ; 60 samoussas = 6 × 10 pièces → 42 €. Additionne ces deux montants pour obtenir le sous-total.',
      'Le sous-total vaut 60 €. Une remise de −15 % revient à multiplier par (1 − 0,15) = 0,85 : calcule 60 × 0,85.'
    ],
    corrLines: [
      '1) Prix des 12 bouteilles de jus : (6 × 12) ÷ 4 = 18 €.',
      '2) Prix des 60 samoussas : (7 × 60) ÷ 10 = 42 €.',
      '3) Montant avant remise : 18 + 42 = 60 €.',
      '4) Remise de −15 % (coefficient 0,85) : 60 × 0,85 = 51 €.',
      'Le foyer devra payer exactement 51 €.'
    ]
  };

  T['pythagore'] = {
    title: 'Le raccourci dans le parc',
    skills: 'Modéliser • Calculer • Raisonner',
    intro: 'Un parc municipal a la forme d’un <strong>rectangle ABCD</strong> de longueur <strong>80 m</strong> et de largeur <strong>60 m</strong>. Pour aller de l’entrée A au kiosque C, Maya suit les deux allées extérieures [AB] puis [BC], tandis que Léo traverse directement par la diagonale [AC].',
    docHtml: `<svg viewBox="0 0 320 144" class="pds-svg" role="img" aria-label="Plan du parc ABCD">
      <rect x="44" y="24" width="232" height="96" fill="#f0fdf4" stroke="#15803d" stroke-width="2.2"/>
      <line x1="44" y1="120" x2="276" y2="24" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="6,4"/>
      <rect x="264" y="108" width="12" height="12" fill="none" stroke="#15803d" stroke-width="1.8"/>
      <text x="30" y="126" font-size="12" font-weight="900">A</text>
      <text x="282" y="126" font-size="12" font-weight="900">B</text>
      <text x="282" y="24" font-size="12" font-weight="900">C</text>
      <text x="30" y="24" font-size="12" font-weight="900">D</text>
      <text x="160" y="138" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">AB = 80 m</text>
      <text x="296" y="76" font-size="11" font-weight="900" fill="#1e3a8a" text-anchor="middle">60 m</text>
      <text x="150" y="64" font-size="11" font-weight="900" fill="#dc2626" transform="rotate(-22 150 64)">Allée Léo (AC)</text>
    </svg>`,
    question: 'Combien de mètres Léo économise-t-il par rapport au trajet de Maya ?',
    ans: '40', unit: 'm',
    traps: [
      { match: '100', msg: '⚠️ 100 m est la longueur de la diagonale AC ! On demande la DISTANCE ÉCONOMISÉE par rapport au trajet de Maya (140 m).' }
    ],
    hints: [
      'Calcule d’abord la distance parcourue par Maya en longeant AB puis BC.',
      'Dans le triangle ABC rectangle en B (angle droit du rectangle), utilise le théorème de Pythagore pour calculer la diagonale AC.',
      'Maya parcourt 80 + 60 = 140 m. Léo parcourt AC = √(80² + 60²) = √10 000 = 100 m. Fais la différence !'
    ],
    corrLines: [
      '1) Trajet de Maya : AB + BC = 80 + 60 = 140 m.',
      '2) ABCD est un rectangle, donc ABC est rectangle en B. D’après Pythagore :',
      'AC² = AB² + BC² = 80² + 60² = 6 400 + 3 600 = 10 000.',
      'Comme AC > 0, AC = √10 000 = 100 m (trajet de Léo).',
      '3) Distance économisée : 140 − 100 = 40 m.'
    ]
  };

  T['nombres-relatifs'] = {
    title: 'Bilan hebdomadaire d’une caisse associative',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'Lundi matin, la caisse d’un club dispose d’un solde initial de <strong>+30 €</strong>. Voici le relevé exact des mouvements de la semaine (une erreur bancaire de −6 € prélevée à tort est annulée jeudi).',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Jour</th><th>Opération enregistrée</th></tr></thead>
      <tbody>
        <tr><td><strong>Solde initial</strong></td><td><strong>+30 €</strong></td></tr>
        <tr><td><strong>Lundi</strong></td><td>3 achats de fournitures à 14 € pièce</td></tr>
        <tr><td><strong>Mardi</strong></td><td>Vente de gâteaux : +25 €</td></tr>
        <tr><td><strong>Mercredi</strong></td><td>2 factures identiques de 11,50 € chacune</td></tr>
        <tr><td><strong>Jeudi</strong></td><td>Annulation d’une pénalité de −6 € (on soustrait −6 €)</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quel est le solde final (en €, positif ou négatif) de la caisse jeudi soir ?',
    ans: '-4', unit: '€',
    traps: [
      { match: '-16', msg: '⚠️ Jeudi, on ANNULE une pénalité de −6 € : soustraire (−6), c’est AJOUTER +6 !' }
    ],
    hints: [
      'Traduis chaque jour en nombre relatif (un achat est négatif, une vente positive, et annuler −6 € revient à faire − (−6) = +6 €).',
      'Écris la somme algébrique complète : S = 30 + 3 × (−14) + 25 + 2 × (−11,5) − (−6).',
      'Calcule d’abord les produits : 3 × (−14) = −42 et 2 × (−11,5) = −23. Puis regroupe positifs (30 + 25 + 6) et négatifs (−42 − 23).'
    ],
    corrLines: [
      'S = 30 + 3 × (−14) + 25 + 2 × (−11,5) − (−6)',
      'S = 30 − 42 + 25 − 23 + 6',
      'S = (30 + 25 + 6) − (42 + 23)',
      'S = 61 − 65 = −4 €.',
      'Jeudi soir, la caisse présente un découvert de 4 € (solde de −4 €).'
    ]
  };

  T['fractions'] = {
    title: 'Récolte et sachets de letchis',
    skills: 'Chercher • Modéliser • Calculer',
    intro: 'Un producteur récolte <strong>120 kg de letchis</strong>. Le matin, il vend les <strong>2/5</strong> de sa récolte au marché. L’après-midi, il vend les <strong>3/4 DU RESTE</strong> à un restaurateur. Il répartit ce qu’il lui reste en sachets de <strong>3/2 kg</strong> (= 1,5 kg) pour ses voisins.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Étape</th><th>Information</th></tr></thead>
      <tbody>
        <tr><td><strong>Récolte totale</strong></td><td><strong>120 kg</strong></td></tr>
        <tr><td><strong>Vente du matin</strong></td><td>2/5 de la récolte</td></tr>
        <tr><td><strong>Vente de l’après-midi</strong></td><td>3/4 <strong>DU RESTE</strong></td></tr>
        <tr><td><strong>Conditionnement final</strong></td><td>Sachets de 3/2 kg (= 1,5 kg)</td></tr>
      </tbody>
    </table></div>`,
    question: 'Combien de sachets complets peut-il préparer pour ses voisins ?',
    ans: '12', unit: 'sachets',
    traps: [
      { match: '18', msg: '⚠️ 18 kg est la MASSE restante ! Il reste à diviser 18 kg par 3/2 kg pour trouver le nombre de sachets.' }
    ],
    hints: [
      'Calcule d’abord ce qu’il reste après le matin : il a vendu 2/5, donc il reste 3/5 de 120 kg.',
      'Il reste 72 kg après le matin. L’après-midi il vend 3/4 de ces 72 kg, donc il lui reste 1/4 de 72 kg.',
      'Il lui reste 18 kg. Pour trouver le nombre de sachets de 3/2 kg, calcule 18 ÷ (3/2) = 18 × (2/3).'
    ],
    corrLines: [
      '1) Reste après le matin : (1 − 2/5) × 120 = (3/5) × 120 = 72 kg.',
      '2) Reste après l’après-midi : (1 − 3/4) × 72 = (1/4) × 72 = 18 kg.',
      '3) Nombre de sachets : 18 ÷ (3/2) = 18 × (2/3) = 36 ÷ 3 = 12 sachets.',
      'Le producteur peut préparer exactement 12 sachets.'
    ]
  };

  T['calcul-litteral-equations'] = {
    title: 'Choisir le bon abonnement au club de surf',
    skills: 'Modéliser • Raisonner • Calculer',
    intro: 'Un club de surf propose deux formules à l’année. On souhaite savoir à partir de combien de séances les deux formules coûtent exactement le même prix.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Formule</th><th>Inscription annuelle</th><th>Prix par séance</th></tr></thead>
      <tbody>
        <tr><td><strong>Tarif A (Liberté)</strong></td><td>0 €</td><td><strong>8 €</strong> / séance</td></tr>
        <tr><td><strong>Tarif B (Club)</strong></td><td><strong>35 €</strong></td><td><strong>3 €</strong> / séance</td></tr>
      </tbody>
    </table></div>`,
    question: 'Pour quel nombre de séances x les deux tarifs sont-ils exactement égaux ?',
    ans: '7', unit: 'séances',
    hints: [
      'Exprime le prix payé pour x séances avec le Tarif A (8x), puis avec le Tarif B (3x + 35).',
      'Traduis « les deux tarifs sont égaux » par l’équation : 8x = 3x + 35.',
      'Retire 3x des deux côtés (5x = 35), puis divise par 5.'
    ],
    corrLines: [
      'Soit x le nombre de séances.',
      'Tarif A : 8x   •   Tarif B : 3x + 35.',
      'On résout : 8x = 3x + 35',
      '8x − 3x = 35  ⇒  5x = 35  ⇒  x = 35 ÷ 5 = 7.',
      'Vérification : 8 × 7 = 56 € et 3 × 7 + 35 = 56 €.',
      'Les deux tarifs sont égaux pour exactement 7 séances (au-delà, le Tarif B est plus avantageux).'
    ]
  };

  T['puissances'] = {
    title: 'Espace libre sur une clé USB après transfert 4K',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'Un élève copie sur une clé USB disposant de <strong>10 Go</strong> libres (10 × 10⁹ octets) ses souvenirs de voyage : <strong>15 vidéos de 400 Mo</strong> chacune et <strong>250 photos de 8 Mo</strong> chacune.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Élément</th><th>Quantité</th><th>Taille unitaire</th></tr></thead>
      <tbody>
        <tr><td><strong>Vidéos 4K</strong></td><td>15 fichiers</td><td>400 Mo (4 × 10⁸ o)</td></tr>
        <tr><td><strong>Photos HD</strong></td><td>250 fichiers</td><td>8 Mo (8 × 10⁶ o)</td></tr>
        <tr><td><strong>Clé USB libre</strong></td><td colspan="2"><strong>10 Go</strong> (rappel : 1 Go = 10³ Mo = 1 000 Mo)</td></tr>
      </tbody>
    </table></div>`,
    question: 'Combien de Go reste-t-il LIBRES sur la clé USB une fois le transfert terminé ?',
    ans: '2', unit: 'Go',
    traps: [
      { match: '8', msg: '⚠️ 8 Go est l’espace OCCUPÉ par les fichiers ! On demande l’espace qui RESTE LIBRE sur les 10 Go.' }
    ],
    hints: [
      'Calcule d’abord la taille totale des 15 vidéos en Mo, puis la taille totale des 250 photos en Mo.',
      'Vidéos : 15 × 400 = 6 000 Mo ; Photos : 250 × 8 = 2 000 Mo → Total = 8 000 Mo.',
      'Convertis 8 000 Mo en Go (÷ 1 000) puis soustrais à la capacité libre de 10 Go.'
    ],
    corrLines: [
      '1) Taille des vidéos : 15 × 400 = 6 000 Mo = 6 Go.',
      '2) Taille des photos : 250 × 8 = 2 000 Mo = 2 Go.',
      '3) Taille totale transférée : 6 + 2 = 8 Go.',
      '4) Espace restant libre : 10 − 8 = 2 Go.'
    ]
  };

  T['thales'] = {
    title: 'Mesurer un château d’eau sans y grimper',
    skills: 'Modéliser • Raisonner • Calculer',
    intro: 'Pour estimer la hauteur d’un château d’eau vertical [BC], un géomètre s’allonge au sol au point A et aligne le sommet M d’un piquet vertical [MN] de <strong>2 m</strong> avec le sommet B du château d’eau. Le piquet est planté à <strong>4 m</strong> de A et à <strong>26 m</strong> du pied C du château d’eau.',
    docHtml: `<svg viewBox="0 0 320 132" class="pds-svg" role="img" aria-label="Visée Thalès château d'eau">
      <polygon points="36,112 278,112 278,22" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>
      <line x1="92" y1="112" x2="92" y2="91" stroke="#ea580c" stroke-width="2.8"/>
      <text x="24" y="116" font-size="11.5" font-weight="900" fill="#dc2626">A</text>
      <text x="86" y="126" font-size="11" font-weight="900">N</text>
      <text x="84" y="84" font-size="11" font-weight="900" fill="#ea580c">M</text>
      <text x="284" y="116" font-size="11.5" font-weight="900">C</text>
      <text x="284" y="24" font-size="11.5" font-weight="900">B</text>
      <text x="64" y="126" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">4 m</text>
      <text x="186" y="126" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">NC = 26 m</text>
      <text x="108" y="104" font-size="10" font-weight="900" fill="#ea580c">2 m</text>
      <text x="266" y="70" text-anchor="end" font-size="11" font-weight="900" fill="#dc2626">h = ?</text>
    </svg>`,
    question: 'Quelle est la hauteur h = BC du château d’eau (en m) ?',
    ans: '15', unit: 'm',
    traps: [
      { match: '13', msg: '⚠️ Tu as utilisé NC = 26 m au lieu de la distance totale AC = AN + NC = 4 + 26 = 30 m !' }
    ],
    hints: [
      'Le piquet [MN] et le château d’eau [BC] sont tous deux perpendiculaires au sol horizontal : ils sont donc parallèles → configuration de Thalès !',
      'Attention au piège classique : calcule d’abord la distance totale AC = AN + NC = 4 + 26.',
      'Applique Thalès : AN / AC = MN / BC soit 4 / 30 = 2 / h, puis fais le produit en croix.'
    ],
    corrLines: [
      '1) Les droites (MN) et (BC) sont toutes deux perpendiculaires au sol (AC), donc (MN) // (BC).',
      '2) Distance totale : AC = AN + NC = 4 + 26 = 30 m.',
      '3) Les points A, N, C et A, M, B sont alignés. D’après le théorème de Thalès :',
      'AN / AC = MN / BC  soit  4 / 30 = 2 / BC.',
      '4) BC = (30 × 2) ÷ 4 = 60 ÷ 4 = 15 m.'
    ]
  };

  T['statistiques'] = {
    title: 'Qualification pour la finale du 100 m',
    skills: 'Chercher • Modéliser • Calculer',
    intro: 'Pour se qualifier en finale régionale, un coureur doit obtenir un <strong>temps moyen d’au plus 13,0 s</strong> sur l’ensemble de ses 5 courses. Voici ses 4 premiers chronos :',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Course</th><th>1ʳᵉ</th><th>2ᵉ</th><th>3ᵉ</th><th>4ᵉ</th><th>5ᵉ (finale)</th></tr></thead>
      <tbody><tr><td><strong>Temps (s)</strong></td><td>13,2 s</td><td>12,8 s</td><td>13,5 s</td><td>12,9 s</td><td><strong>? s</strong></td></tr></tbody>
    </table></div>`,
    question: 'Quel temps maximal (en s) peut-il réaliser à la 5ᵉ course pour se qualifier ?',
    ans: '12.6', unit: 's',
    hints: [
      'Pour que la moyenne de 5 courses soit de 13,0 s, quelle doit être la SOMME totale des 5 chronos ?',
      'Somme maximale autorisée sur 5 courses : 5 × 13,0 = 65,0 s. Calcule maintenant la somme de ses 4 premières courses.',
      'Somme des 4 courses = 13,2 + 12,8 + 13,5 + 12,9 = 52,4 s. Soustrais 52,4 à 65,0 !'
    ],
    corrLines: [
      '1) Somme totale maximale sur 5 courses pour une moyenne de 13,0 s : 5 × 13,0 = 65,0 s.',
      '2) Somme des 4 premières courses : 13,2 + 12,8 + 13,5 + 12,9 = 52,4 s.',
      '3) Temps maximal autorisé à la 5ᵉ course : 65,0 − 52,4 = 12,6 s.',
      'Le coureur doit courir en 12,6 s ou moins pour se qualifier.'
    ]
  };

  T['probabilites'] = {
    title: 'Modification de la roue de la kermesse',
    skills: 'Modéliser • Raisonner • Calculer',
    intro: 'Lors de la kermesse du collège, une roue équilibrée comporte <strong>20 secteurs égaux</strong> : <strong>4</strong> « Gros lot », <strong>6</strong> « Peluche » et <strong>10</strong> « Perdu ». Les organisateurs jugent le jeu trop difficile et <strong>ajoutent 5 nouveaux secteurs « Peluche »</strong> (tous les secteurs restant de même taille).',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Secteur</th><th>Avant modification</th><th>Ajout</th><th>Après modification</th></tr></thead>
      <tbody>
        <tr><td><strong>Gros lot</strong></td><td>4</td><td>0</td><td>4</td></tr>
        <tr><td><strong>Peluche</strong></td><td>6</td><td>+5</td><td><strong>?</strong></td></tr>
        <tr><td><strong>Perdu</strong></td><td>10</td><td>0</td><td>10</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quelle est la nouvelle probabilité (en %) de GAGNER un lot (Gros lot OU Peluche) ?',
    ans: '60', unit: '%',
    traps: [
      { match: '50', msg: '⚠️ 50 % était l’ancienne probabilité (10/20) ! Pense à ajouter les 5 nouveaux secteurs Peluche au numérateur ET au total.' }
    ],
    hints: [
      'Calcule le nouveau nombre total de secteurs de la roue (20 + 5).',
      'Calcule le nouveau nombre de secteurs gagnants (4 Gros lots + 6 + 5 Peluches).',
      'Calcule la probabilité : (15 ÷ 25) × 100 pour l’obtenir en pourcentage.'
    ],
    corrLines: [
      '1) Nouveau nombre total de secteurs : 20 + 5 = 25 secteurs.',
      '2) Nouveau nombre de secteurs gagnants (Gros lot OU Peluche) : 4 + (6 + 5) = 15 secteurs.',
      '3) Probabilité de gagner : p = 15 ÷ 25 = 3/5 = 0,60 = 60 %.'
    ]
  };

  T['espace-volumes'] = {
    title: 'Remplir une citerne pyramidale aux 3/4',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'Un jardinier dispose d’une citerne en forme de <strong>pyramide à base carrée</strong> de <strong>6 dm de côté</strong> et de <strong>10 dm de hauteur</strong>. Il souhaite la remplir aux <strong>3/4 de sa capacité</strong> en utilisant un arrosoir de <strong>6 litres</strong>.',
    docHtml: `<svg viewBox="0 0 300 132" class="pds-svg" role="img" aria-label="Citerne pyramidale">
      <polygon points="150,16 84,96 164,116 218,86" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.2"/>
      <line x1="150" y1="16" x2="150" y2="94" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
      <text x="158" y="60" font-size="11" font-weight="900" fill="#dc2626">h = 10 dm</text>
      <text x="128" y="126" text-anchor="middle" font-size="10.5" font-weight="900" fill="#0369a1">Base carrée : 6 dm × 6 dm</text>
    </svg>`,
    question: 'Combien d’arrosoirs pleins de 6 L devra-t-il verser ?',
    ans: '15', unit: 'arrosoirs',
    traps: [
      { match: '20', msg: '⚠️ 20 arrosoirs rempliraient la citerne à 100 % (120 L) ! On veut seulement les 3/4.' }
    ],
    hints: [
      'Calcule d’abord le volume total de la pyramide en dm³ : V = (Aire base × h) ÷ 3 (sans oublier le ÷ 3 !).',
      'Rappel : 1 dm³ = 1 L, donc V = 120 L. Calcule ensuite les 3/4 de 120 L.',
      'Il faut verser 90 L avec un arrosoir de 6 L : calcule 90 ÷ 6.'
    ],
    corrLines: [
      '1) Volume total de la citerne : V = (6 × 6 × 10) ÷ 3 = 360 ÷ 3 = 120 dm³ = 120 L.',
      '2) Volume d’eau à verser (3/4 de 120 L) : (3/4) × 120 = 90 L.',
      '3) Nombre d’arrosoirs de 6 L : 90 ÷ 6 = 15 arrosoirs.'
    ]
  };

  T['cosinus'] = {
    title: 'Contrôle sécurité d’une échelle',
    skills: 'Modéliser • Calculer • Raisonner',
    intro: 'Pour travailler en sécurité sur un toit, la notice indique qu’une échelle doit former avec le sol horizontal un <strong>angle d’au moins 65°</strong>. Un bricoleur pose une échelle de <strong>5 m</strong> contre un mur vertical en plaçant son pied à <strong>2 m</strong> du mur.',
    docHtml: `<svg viewBox="0 0 300 138" class="pds-svg" role="img" aria-label="Échelle contre un mur">
      <polygon points="74,116 218,116 74,22" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2"/>
      <line x1="218" y1="116" x2="74" y2="22" stroke="#ea580c" stroke-width="3.2"/>
      <rect x="74" y="104" width="12" height="12" fill="none" stroke="#1e3a8a" stroke-width="1.8"/>
      <text x="146" y="131" text-anchor="middle" font-size="11" font-weight="900" fill="#1d4ed8">Sol = 2 m</text>
      <text x="164" y="64" font-size="11" font-weight="900" fill="#ea580c">Échelle = 5 m</text>
      <text x="192" y="110" text-anchor="end" font-size="10.5" font-weight="900" fill="#dc2626">α = ?°</text>
    </svg>`,
    question: 'Quelle est la mesure de l’angle α formé avec le sol (arrondie au degré près) ?',
    ans: '66', tol: 1, unit: '°',
    hints: [
      'Le mur est perpendiculaire au sol : on travaille dans un triangle rectangle où l’échelle (5 m) est l’hypoténuse et la distance au sol (2 m) est le côté adjacent à α.',
      'Écris la formule du cosinus : cos(α) = Adjacent ÷ Hypoténuse = 2 ÷ 5 = 0,4.',
      'Utilise la touche arccos (SHIFT + cos en mode DEGRÉS) : arccos(0,4) ≈ 66° (≥ 65° : sécurité respectée !).'
    ],
    corrLines: [
      'Le mur étant vertical, le triangle formé est rectangle au pied du mur.',
      'cos(α) = Adjacent ÷ Hypoténuse = 2 ÷ 5 = 0,4.',
      'α = arccos(0,4) ≈ 66° (arrondi au degré près).',
      'Comme 66° ≥ 65°, la consigne de sécurité est bien respectée.'
    ]
  };

  T['transformations'] = {
    title: 'Carrelage d’un mur par translations',
    skills: 'Modéliser • Représenter • Calculer',
    intro: 'Un carreleur décore un panneau mural rectangulaire de <strong>3,60 m de large</strong> avec des carreaux carrés de <strong>20 cm de côté</strong>. Il pose le 1er carreau en bas à gauche, le répète par <strong>translations horizontales</strong> sur toute la largeur, puis reproduit la rangée complète par <strong>translations verticales</strong> pour obtenir <strong>5 rangées</strong>.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Donnée du chantier</th><th>Mesure</th></tr></thead>
      <tbody>
        <tr><td><strong>Largeur du mur</strong></td><td><strong>3,60 m</strong> (= 360 cm)</td></tr>
        <tr><td><strong>Côté d’un carreau</strong></td><td><strong>20 cm</strong></td></tr>
        <tr><td><strong>Nombre de rangées</strong></td><td><strong>5 rangées</strong> identiques</td></tr>
      </tbody>
    </table></div>`,
    question: 'Combien de carreaux au TOTAL lui faudra-t-il pour réaliser ce panneau ?',
    ans: '90', unit: 'carreaux',
    traps: [
      { match: '18', msg: '⚠️ 18 carreaux ne couvrent qu’UNE seule rangée ! Il faut 5 rangées au total.' }
    ],
    hints: [
      'Convertis d’abord la largeur du mur en centimètres (3,60 m = 360 cm) pour travailler dans la même unité.',
      'Calcule combien de carreaux de 20 cm tiennent sur une rangée : 360 ÷ 20 = 18 carreaux.',
      'Les translations conservent les dimensions : chacune des 5 rangées compte 18 carreaux → 18 × 5.'
    ],
    corrLines: [
      '1) Conversion : 3,60 m = 360 cm.',
      '2) Nombre de carreaux par rangée (la translation conserve la longueur de 20 cm) : 360 ÷ 20 = 18 carreaux.',
      '3) Pour 5 rangées identiques : 18 × 5 = 90 carreaux au total.'
    ]
  };

  T['grandeurs-composees'] = {
    title: 'Trajet Saint-Pierre → Saint-Denis',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'Une voiture quitte Saint-Pierre à <strong>7 h 45</strong> pour rejoindre Saint-Denis par la route des Tamarins. La distance à parcourir est de <strong>84 km</strong> et la voiture roule à une vitesse moyenne de <strong>72 km/h</strong>.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Départ</th><th>Distance</th><th>Vitesse moyenne</th></tr></thead>
      <tbody><tr><td>7 h 45</td><td><strong>84 km</strong></td><td><strong>72 km/h</strong></td></tr></tbody>
    </table></div>`,
    question: 'Combien de MINUTES au total dure ce trajet ?',
    ans: '70', unit: 'min',
    hints: [
      'Utilise la formule du temps : t = d ÷ v = 84 ÷ 72 (en heures).',
      'Simplifie la fraction 84/72 (= 7/6 d’heure) ou garde la valeur exacte à la calculatrice.',
      'Pour passer des heures aux minutes, multiplie par 60 : (84 ÷ 72) × 60 = (7/6) × 60 = 70 min (arrivée à 8 h 55).'
    ],
    corrLines: [
      '1) Durée en heures : t = d ÷ v = 84 ÷ 72 = 7/6 h.',
      '2) Conversion en minutes (× 60) : (7/6) × 60 = 7 × 10 = 70 min (= 1 h 10 min).',
      'Le trajet dure 70 minutes (arrivée prévue à 7 h 45 + 1 h 10 = 8 h 55).'
    ]
  };

  T['arithmetique'] = {
    title: 'Carreler une terrasse sans aucune découpe',
    skills: 'Chercher • Modéliser • Calculer',
    intro: 'On veut recouvrir une terrasse rectangulaire de <strong>420 cm sur 300 cm</strong> avec des <strong>dalles carrées identiques</strong>, les <strong>plus grandes possibles</strong>, posées bord à bord sans aucune découpe.',
    docHtml: `<svg viewBox="0 0 300 120" class="pds-svg" role="img" aria-label="Terrasse 420 cm sur 300 cm">
      <rect x="44" y="18" width="212" height="80" fill="#fefce8" stroke="#ca8a04" stroke-width="2.2"/>
      <text x="150" y="62" text-anchor="middle" font-size="11.5" font-weight="900" fill="#713f12">Dalles carrées identiques (sans découpe)</text>
      <text x="150" y="112" text-anchor="middle" font-size="11" font-weight="900" fill="#1e3a8a">Longueur = 420 cm</text>
      <text x="26" y="62" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a" transform="rotate(-90 26 62)">300 cm</text>
    </svg>`,
    question: 'Combien de dalles carrées faudra-t-il acheter AU TOTAL pour couvrir toute la terrasse ?',
    ans: '35', unit: 'dalles',
    traps: [
      { match: '60', msg: '⚠️ 60 cm est le CÔTÉ d’une dalle (PGCD) ! On demande le NOMBRE TOTAL de dalles sur toute la surface.' },
      { match: '12', msg: '⚠️ Tu as additionné 7 + 5 = 12 au lieu de MULTIPLIER 7 × 5 = 35 dalles !' }
    ],
    hints: [
      'Le côté d’une dalle doit diviser à la fois 420 et 300, et être le plus grand possible : calcule PGCD(420 ; 300).',
      'PGCD(420 ; 300) = 60 cm. Calcule combien de dalles de 60 cm tiennent dans la longueur (420 ÷ 60) et dans la largeur (300 ÷ 60).',
      'On place 7 dalles en longueur et 5 dalles en largeur : multiplie 7 × 5 pour couvrir toute la surface !'
    ],
    corrLines: [
      '1) Côté maximal d’une dalle : PGCD(420 ; 300) = 60 cm (420 = 60 × 7 et 300 = 60 × 5).',
      '2) Nombre de dalles en longueur : 420 ÷ 60 = 7 dalles.',
      '3) Nombre de dalles en largeur : 300 ÷ 60 = 5 dalles.',
      '4) Nombre total de dalles : 7 × 5 = 35 dalles.'
    ]
  };

  T['triangles-egaux'] = {
    title: 'Mesurer la largeur d’une rivière sans la traverser',
    skills: 'Raisonner • Modéliser • Calculer',
    intro: 'Pour installer une tyrolienne entre un piquet A et un arbre C sur l’autre berge, des scouts placent un piquet O au <strong>milieu de [AB]</strong>, puis un piquet D dans le prolongement de (CO) tel que <strong>O soit aussi le milieu de [CD]</strong>. Ils mesurent <strong>BD = 24 m</strong>. Pour la tyrolienne, il faut une corde faisant un <strong>aller-retour entre A et C</strong>, plus <strong>4 m</strong> pour les nœuds.',
    docHtml: `<svg viewBox="0 0 310 132" class="pds-svg" role="img" aria-label="Triangles égaux rivière">
      <rect x="10" y="14" width="290" height="34" fill="#dbeafe"/>
      <text x="155" y="34" text-anchor="middle" font-size="10" font-weight="900" fill="#1d4ed8">Rivière</text>
      <line x1="76" y1="62" x2="234" y2="62" stroke="#15803d" stroke-width="2.2"/>
      <line x1="76" y1="22" x2="234" y2="102" stroke="#1e3a8a" stroke-width="2"/>
      <line x1="76" y1="22" x2="76" y2="62" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,3"/>
      <line x1="234" y1="62" x2="234" y2="102" stroke="#16a34a" stroke-width="2.4"/>
      <circle cx="155" cy="62" r="4" fill="#ea580c"/>
      <text x="64" y="66" font-size="11" font-weight="900">A</text><text x="242" y="66" font-size="11" font-weight="900">B</text>
      <text x="64" y="24" font-size="11" font-weight="900" fill="#dc2626">C</text><text x="242" y="106" font-size="11" font-weight="900" fill="#15803d">D (BD = 24 m)</text>
      <text x="155" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#ea580c">O</text>
    </svg>`,
    question: 'Quelle longueur totale de corde (en m) les scouts doivent-ils prévoir ?',
    ans: '52', unit: 'm',
    traps: [
      { match: '24', msg: '⚠️ 24 m est seulement un aller simple AC ! Il faut un ALLER-RETOUR plus 4 m de nœuds.' },
      { match: '28', msg: '⚠️ N’oublie pas l’ALLER-RETOUR (2 × 24 m) + 4 m !' }
    ],
    hints: [
      'Compare les triangles OAC et OBD : OA = OB, OC = OD et les angles ∠AOC et ∠BOD sont opposés par le sommet.',
      'D’après le cas CAC, les triangles OAC et OBD sont égaux, donc leurs côtés homologues AC et BD ont la même longueur : AC = 24 m.',
      'Calcule la longueur totale de corde : aller-retour (2 × 24 m) + 4 m pour les nœuds.'
    ],
    corrLines: [
      '1) Dans OAC et OBD : OA = OB, OC = OD et ∠AOC = ∠BOD (opposés par le sommet).',
      '2) D’après le cas CAC, OAC et OBD sont égaux, donc AC = BD = 24 m.',
      '3) Longueur totale de corde : 2 × 24 + 4 = 48 + 4 = 52 m.'
    ]
  };

  T['notion-fonction'] = {
    title: 'Comparer deux agences de location de vélos',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'Deux agences louent des VTT à l’heure pour une sortie de <strong>10 heures</strong> :<br>• <strong>Agence A :</strong> prix en euros donné par <strong>f(x) = 4,5x</strong>.<br>• <strong>Agence B :</strong> prix en euros donné par <strong>g(x) = 3x + 12</strong>.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Agence</th><th>Formule du prix (x heures)</th><th>Durée souhaitée</th></tr></thead>
      <tbody>
        <tr><td><strong>Agence A</strong></td><td>f(x) = 4,5x</td><td><strong>x = 10 h</strong></td></tr>
        <tr><td><strong>Agence B</strong></td><td>g(x) = 3x + 12</td><td><strong>x = 10 h</strong></td></tr>
      </tbody>
    </table></div>`,
    question: 'Combien d’euros ÉCONOMISE-t-on en choisissant l’agence la moins chère pour 10 heures ?',
    ans: '3', unit: '€',
    hints: [
      'Calcule l’image de 10 par la fonction f : f(10) = 4,5 × 10.',
      'Calcule l’image de 10 par la fonction g : g(10) = 3 × 10 + 12.',
      'Compare 45 € et 42 €, puis calcule l’économie réalisée (45 − 42).'
    ],
    corrLines: [
      '1) Agence A : f(10) = 4,5 × 10 = 45 €.',
      '2) Agence B : g(10) = 3 × 10 + 12 = 30 + 12 = 42 €.',
      '3) L’Agence B est la moins chère : économie = 45 − 42 = 3 €.'
    ]
  };

  T['milieux-cercle-circonscrit'] = {
    title: 'Implanter une fontaine équidistante de 3 bâtiments',
    skills: 'Chercher • Raisonner • Calculer',
    intro: 'Dans un lycée, trois bâtiments A, B et C forment un <strong>triangle ABC rectangle en A</strong> avec <strong>AB = 24 m</strong> et <strong>AC = 32 m</strong>. On veut installer une fontaine au point O situé à <strong>égale distance des trois bâtiments</strong> (OA = OB = OC).',
    docHtml: `<svg viewBox="0 0 300 138" class="pds-svg" role="img" aria-label="Fontaine équidistante de A, B et C">
      <polygon points="56,114 236,114 56,24" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/>
      <rect x="56" y="102" width="12" height="12" fill="none" stroke="#15803d" stroke-width="1.8"/>
      <circle cx="146" cy="69" r="5" fill="#2563eb"/>
      <text x="44" y="120" font-size="11.5" font-weight="900">A</text><text x="242" y="120" font-size="11.5" font-weight="900">C</text><text x="44" y="22" font-size="11.5" font-weight="900">B</text>
      <text x="156" y="64" font-size="11" font-weight="900" fill="#1d4ed8">Fontaine O</text>
      <text x="146" y="130" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e3a8a">AC = 32 m</text>
      <text x="48" y="72" text-anchor="end" font-size="10.5" font-weight="900" fill="#1e3a8a">24 m</text>
    </svg>`,
    question: 'Quelle distance (en m) séparera la fontaine O de chacun des trois bâtiments ?',
    ans: '20', unit: 'm',
    traps: [
      { match: '40', msg: '⚠️ 40 m est l’hypoténuse entière BC ! La fontaine est au MILIEU de [BC], donc le rayon vaut 40 ÷ 2.' }
    ],
    hints: [
      'Un point O à égale distance de A, B et C est le centre du cercle circonscrit au triangle ABC : comme ABC est rectangle en A, O est le milieu de l’hypoténuse [BC].',
      'Calcule d’abord la longueur de l’hypoténuse BC avec le théorème de Pythagore : BC² = 24² + 32².',
      'BC = √1 600 = 40 m. La distance OA = OB = OC est le rayon : BC ÷ 2.'
    ],
    corrLines: [
      '1) Le point O équidistant de A, B et C est le centre du cercle circonscrit à ABC rectangle en A : c’est le milieu de l’hypoténuse [BC].',
      '2) D’après le théorème de Pythagore : BC² = 24² + 32² = 576 + 1 024 = 1 600 ⇒ BC = 40 m.',
      '3) Distance entre la fontaine et chaque bâtiment : OA = OB = OC = BC ÷ 2 = 40 ÷ 2 = 20 m.'
    ]
  };

  T['pensee-informatique-scratch'] = {
    title: 'Longueur de peinture d’un robot Scratch',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'Un robot peintre suit exactement ce script Scratch sur le sol d’un gymnase, où <strong>1 pas correspond à 2 cm</strong> réels :',
    docHtml: `<svg viewBox="0 0 310 156" class="pds-svg" role="img" aria-label="Script robot peintre Scratch">
      <rect x="10" y="10" width="288" height="23" rx="5" fill="#f59e0b"/><text x="20" y="25" font-size="11" font-weight="800" fill="#fff">quand ⚑ est cliqué</text>
      <rect x="10" y="37" width="288" height="23" rx="5" fill="#f97316"/><text x="20" y="52" font-size="11" font-weight="800" fill="#fff">mettre [L] à 30</text>
      <rect x="10" y="64" width="288" height="23" rx="5" fill="#eab308"/><text x="20" y="79" font-size="11" font-weight="800" fill="#fff">répéter (6) fois</text>
      <rect x="24" y="91" width="272" height="23" rx="5" fill="#2563eb"/><text x="34" y="106" font-size="11" font-weight="800" fill="#fff">avancer de (L) pas  •  tourner ↻ de 60°</text>
      <rect x="24" y="118" width="272" height="23" rx="5" fill="#f97316"/><text x="34" y="133" font-size="11" font-weight="800" fill="#fff">ajouter (5) à [L]</text>
    </svg>`,
    question: 'Quelle longueur TOTALE (en cm) le robot a-t-il peinte à la fin du script ?',
    ans: '510', unit: 'cm',
    traps: [
      { match: '255', msg: '⚠️ 255 est la longueur en PAS ! N’oublie pas de convertir en cm (1 pas = 2 cm → × 2).' }
    ],
    hints: [
      'Liste la valeur de L à chacun des 6 tours de la boucle (en commençant à 30 et en ajoutant 5 après chaque segment).',
      'Les 6 segments mesurent 30 ; 35 ; 40 ; 45 ; 50 ; 55 pas. Additionne ces 6 longueurs.',
      'Somme = 255 pas. Convertis maintenant en centimètres (1 pas = 2 cm → 255 × 2).'
    ],
    corrLines: [
      '1) Longueurs successives des 6 segments : 30 ; 35 ; 40 ; 45 ; 50 ; 55 pas.',
      '2) Longueur totale en pas : 30 + 35 + 40 + 45 + 50 + 55 = 255 pas.',
      '3) Conversion en centimètres (1 pas = 2 cm) : 255 × 2 = 510 cm (= 5,10 m).'
    ]
  };

  T['modeles-en-barres'] = {
    title: 'Inventaire des étagères du CDI',
    skills: 'Modéliser • Chercher • Calculer',
    intro: 'Sur une grande étagère du CDI contenant <strong>280 livres</strong> (mangas, romans et BD), il y a <strong>3 fois plus de romans que de mangas</strong>, et <strong>30 BD de plus que de mangas</strong>.',
    docHtml: `<svg viewBox="0 0 320 132" class="pds-svg" role="img" aria-label="Modèle en barres CDI">
      <text x="68" y="28" text-anchor="end" font-size="11" font-weight="900" fill="#1e3a8a">Mangas</text>
      <rect x="76" y="12" width="52" height="24" rx="4" fill="#dcfce7" stroke="#1e293b" stroke-width="1.4"/><text x="102" y="28" text-anchor="middle" font-size="10.5" font-weight="900">1 part</text>
      <text x="68" y="64" text-anchor="end" font-size="11" font-weight="900" fill="#1e3a8a">Romans</text>
      <rect x="76" y="48" width="52" height="24" rx="4" fill="#dbeafe" stroke="#1e293b" stroke-width="1.4"/><text x="102" y="64" text-anchor="middle" font-size="10.5" font-weight="900">1 part</text>
      <rect x="128" y="48" width="52" height="24" rx="4" fill="#dbeafe" stroke="#1e293b" stroke-width="1.4"/><text x="154" y="64" text-anchor="middle" font-size="10.5" font-weight="900">1 part</text>
      <rect x="180" y="48" width="52" height="24" rx="4" fill="#dbeafe" stroke="#1e293b" stroke-width="1.4"/><text x="206" y="64" text-anchor="middle" font-size="10.5" font-weight="900">1 part</text>
      <text x="68" y="100" text-anchor="end" font-size="11" font-weight="900" fill="#1e3a8a">BD</text>
      <rect x="76" y="84" width="52" height="24" rx="4" fill="#dcfce7" stroke="#1e293b" stroke-width="1.4"/><text x="102" y="100" text-anchor="middle" font-size="10.5" font-weight="900">1 part</text>
      <rect x="128" y="84" width="60" height="24" rx="4" fill="#fef3c7" stroke="#1e293b" stroke-width="1.4"/><text x="158" y="100" text-anchor="middle" font-size="10.5" font-weight="900">+ 30 BD</text>
      <text x="160" y="124" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">Total = 280 livres</text>
    </svg>`,
    question: 'Combien y a-t-il de ROMANS sur cette étagère ?',
    ans: '150', unit: 'romans',
    traps: [
      { match: '50', msg: '⚠️ 50 est le nombre de MANGAS (1 part) ! On demande le nombre de ROMANS (3 parts = 3 × 50).' }
    ],
    hints: [
      'Retire d’abord le bloc jaune (+30 BD) au total de 280 livres pour ne garder que des parts égales.',
      'Compte le nombre total de parts égales : 1 (mangas) + 3 (romans) + 1 (BD) = 5 parts égales = 250 livres.',
      '1 part = 250 ÷ 5 = 50 mangas. Les romans représentent 3 parts : calcule 3 × 50 !'
    ],
    corrLines: [
      '1) En retirant l’excédent de 30 BD : 280 − 30 = 250 livres pour 1 + 3 + 1 = 5 parts égales.',
      '2) Valeur d’1 part (mangas) : 250 ÷ 5 = 50 mangas.',
      '3) Nombre de romans (3 parts) : 3 × 50 = 150 romans.',
      'Vérification : 50 mangas + 150 romans + 80 BD = 280 livres ✓.'
    ]
  };

  /* ========================================================================
   * ⭐⭐ NIVEAU 2 (BREVET / APPROFONDISSEMENT) — 19 NOUVELLES TÂCHES COMPLEXES (v415)
   * Porte la banque de Tâches Complexes à 38 problèmes ouverts (2 par chapitre) !
   * ======================================================================== */
  const T2 = (window.PH_PREP_DS_TACHES_2 = window.PH_PREP_DS_TACHES_2 || {});

  T2['produit-en-croix'] = {
    title: 'Comparer deux promotions en magasin',
    skills: 'Chercher • Modéliser • Calculer',
    intro: 'Deux magasins vendent exactement la même console portable avec deux promotions différentes. On veut connaître la <strong>différence de prix</strong> entre les deux offres finales.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Magasin</th><th>Prix affiché</th><th>Promotion appliquée</th></tr></thead>
      <tbody>
        <tr><td><strong>Magasin A</strong></td><td><strong>180 €</strong></td><td>Remise directe de <strong>−25 %</strong></td></tr>
        <tr><td><strong>Magasin B</strong></td><td><strong>200 €</strong></td><td>Remise de <strong>−20 %</strong>, puis <strong>−10 %</strong> supplémentaire en caisse</td></tr>
      </tbody>
    </table></div>`,
    question: 'Combien d’euros ÉCONOMISE-t-on en choisissant le magasin le moins cher ?',
    ans: '9', unit: '€',
    traps: [
      { match: '5', msg: '⚠️ −20 % suivi de −10 % ne fait PAS −30 % (140 €) ! Calcule 200 × 0,80 × 0,90 = 144 €.' }
    ],
    hints: [
      'Calcule le prix final au Magasin A : une remise de −25 % revient à multiplier par 0,75.',
      'Attention au piège du Magasin B : deux remises successives ne s’additionnent PAS ! Multiplie 200 par 0,80 puis le résultat par 0,90.',
      'Magasin A : 180 × 0,75 = 135 €. Magasin B : 200 × 0,80 × 0,90 = 144 €. Fais la différence !'
    ],
    corrLines: [
      '1) Prix final Magasin A : 180 × (1 − 0,25) = 180 × 0,75 = 135 €.',
      '2) Prix final Magasin B : 200 × 0,80 × 0,90 = 160 × 0,90 = 144 €.',
      '3) Le Magasin A est moins cher : économie = 144 − 135 = 9 €.'
    ]
  };

  T2['pythagore'] = {
    title: 'Distance directe d’un drone en 3D',
    skills: 'Représenter • Modéliser • Calculer',
    intro: 'Un drone décolle d’un point O au sol, avance horizontalement de <strong>120 m vers l’Est</strong> (point A), puis tourne à angle droit pour voler <strong>90 m vers le Nord</strong> (point B au sol). Enfin, il s’élève <strong>verticalement de 80 m</strong> jusqu’au point D dans les airs.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Étape du vol</th><th>Déplacement</th><th>Direction</th></tr></thead>
      <tbody>
        <tr><td><strong>1. O → A</strong></td><td>120 m</td><td>Horizontal (Est)</td></tr>
        <tr><td><strong>2. A → B</strong></td><td>90 m</td><td>Horizontal (Nord, ⊥ à OA)</td></tr>
        <tr><td><strong>3. B → D</strong></td><td>80 m</td><td>Vertical (altitude ⊥ au sol)</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quelle est la distance directe en ligne droite OD (en m) entre le pilote en O et le drone en D ?',
    ans: '170', unit: 'm',
    traps: [
      { match: '150', msg: '⚠️ 150 m est seulement la distance au sol OB ! Il faut appliquer une 2ᵉ fois Pythagore dans OBD rectangle en B avec BD = 80 m.' }
    ],
    hints: [
      'Travaille en deux triangles rectangles successifs : d’abord au sol (OAB rectangle en A), puis dans le plan vertical (OBD rectangle en B).',
      'Dans OAB rectangle en A : OB² = 120² + 90² = 14 400 + 8 100 = 22 500 → OB = 150 m.',
      'Dans OBD rectangle en B : OD² = OB² + BD² = 150² + 80² = 22 500 + 6 400 = 28 900 → prends √28 900 !'
    ],
    corrLines: [
      '1) Au sol, dans OAB rectangle en A (Pythagore) : OB² = 120² + 90² = 22 500 ⇒ OB = 150 m.',
      '2) Verticalement, dans OBD rectangle en B (Pythagore) : OD² = OB² + BD² = 150² + 80² = 28 900.',
      '3) Comme OD > 0, OD = √28 900 = 170 m.'
    ]
  };

  T2['nombres-relatifs'] = {
    title: 'Barème d’un concours QCM à points négatifs',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'Un concours de mathématiques comporte <strong>20 questions</strong> notées selon le barème ci-dessous. Maya a répondu correctement à <strong>11 questions</strong>, s’est trompée sur <strong>6 questions</strong> et n’a pas répondu aux autres.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Type de réponse</th><th>Points attribués</th><th>Copie de Maya</th></tr></thead>
      <tbody>
        <tr><td><strong>Bonne réponse</strong></td><td><strong>+4 pts</strong></td><td>11 questions</td></tr>
        <tr><td><strong>Mauvaise réponse</strong></td><td><strong>−1,5 pt</strong></td><td>6 questions</td></tr>
        <tr><td><strong>Sans réponse</strong></td><td><strong>−0,5 pt</strong></td><td>le reste (sur 20)</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quel est le score final exact de Maya (en points) ?',
    ans: '33.5', unit: 'pts',
    hints: [
      'Commence par trouver le nombre de questions sans réponse : 20 − (11 + 6).',
      'Écris l’expression complète : S = 11 × 4 + 6 × (−1,5) + 3 × (−0,5).',
      'Calcule chaque produit : 44 + (−9) + (−1,5) = 44 − 10,5.'
    ],
    corrLines: [
      '1) Questions sans réponse : 20 − (11 + 6) = 3 questions.',
      '2) Score : S = 11 × 4 + 6 × (−1,5) + 3 × (−0,5)',
      'S = 44 − 9 − 1,5 = 44 − 10,5 = 33,5 points.'
    ]
  };

  T2['fractions'] = {
    title: 'Financement d’un voyage scolaire Erasmus+',
    skills: 'Chercher • Modéliser • Calculer',
    intro: 'Un collège organise un voyage scolaire d’un coût total de <strong>3 600 €</strong> pour <strong>15 élèves</strong>. La mairie finance <strong>1/3</strong> du voyage, le foyer finance <strong>1/4</strong> et les ventes de gâteaux financent <strong>1/6</strong>. Le reste est partagé équitablement entre les 15 familles.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Financeur</th><th>Part prise en charge</th></tr></thead>
      <tbody>
        <tr><td><strong>Mairie</strong></td><td>1/3 du total</td></tr>
        <tr><td><strong>Foyer socio-éducatif</strong></td><td>1/4 du total</td></tr>
        <tr><td><strong>Ventes de gâteaux</strong></td><td>1/6 du total</td></tr>
        <tr><td><strong>Les 15 familles</strong></td><td><strong>Le reste (partagé équitablement)</strong></td></tr>
      </tbody>
    </table></div>`,
    question: 'Combien d’euros devra payer CHAQUE famille ?',
    ans: '60', unit: '€',
    traps: [
      { match: '900', msg: '⚠️ 900 € est la part TOTALE pour les 15 familles ! Divise par 15 pour obtenir le prix par famille.' }
    ],
    hints: [
      'Additionne d’abord les trois aides en mettant 1/3, 1/4 et 1/6 au même dénominateur 12.',
      '4/12 + 3/12 + 2/12 = 9/12 = 3/4. Quelle fraction reste-t-il à la charge des familles ? (1 − 3/4 = 1/4).',
      'Calcule 1/4 de 3 600 € (= 900 €), puis divise par les 15 familles !'
    ],
    corrLines: [
      '1) Fraction financée par les aides : 1/3 + 1/4 + 1/6 = 4/12 + 3/12 + 2/12 = 9/12 = 3/4.',
      '2) Fraction restante pour les familles : 1 − 3/4 = 1/4.',
      '3) Montant total pour les familles : (1/4) × 3 600 = 900 €.',
      '4) Participation par famille : 900 ÷ 15 = 60 €.'
    ]
  };

  T2['calcul-litteral-equations'] = {
    title: 'Deux programmes de calcul qui donnent le même résultat',
    skills: 'Modéliser • Raisonner • Calculer',
    intro: 'Léo et Maya appliquent chacun leur programme de calcul au <strong>même nombre de départ x</strong> et constatent qu’ils obtiennent exactement le <strong>même résultat final</strong>.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Programme de Léo</th><th>Programme de Maya</th></tr></thead>
      <tbody>
        <tr><td>• Choisir un nombre x<br>• Multiplier par <strong>5</strong><br>• Soustraire <strong>4</strong></td><td>• Choisir le même nombre x<br>• Ajouter <strong>3</strong><br>• Multiplier le résultat par <strong>2</strong><br>• Ajouter <strong>8</strong></td></tr>
      </tbody>
    </table></div>`,
    question: 'Quel nombre de départ x ont-ils choisi tous les deux ?',
    ans: '6', unit: '',
    hints: [
      'Traduis chaque programme en expression littérale : Léo → 5x − 4 ; Maya → 2(x + 3) + 8.',
      'Développe et réduis l’expression de Maya : 2(x + 3) + 8 = 2x + 6 + 8 = 2x + 14.',
      'Résous l’équation 5x − 4 = 2x + 14 (regroupe les x à gauche et les nombres à droite).'
    ],
    corrLines: [
      '1) Léo obtient : 5x − 4.',
      '2) Maya obtient : 2(x + 3) + 8 = 2x + 6 + 8 = 2x + 14.',
      '3) On résout : 5x − 4 = 2x + 14',
      '5x − 2x = 14 + 4  ⇒  3x = 18  ⇒  x = 6.',
      'Vérification : Léo = 5×6 − 4 = 26 ; Maya = 2×(6+3) + 8 = 26 ✓.'
    ]
  };

  T2['puissances'] = {
    title: 'Temps de voyage de la lumière du Soleil à la Terre',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'La distance entre le Soleil et la Terre est d’environ <strong>1,5 × 10⁸ km</strong>. La lumière se propage dans le vide à la vitesse d’environ <strong>3 × 10⁵ km/s</strong>.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Grandeur</th><th>Valeur en notation scientifique</th></tr></thead>
      <tbody>
        <tr><td><strong>Distance Soleil – Terre (d)</strong></td><td>1,5 × 10⁸ km</td></tr>
        <tr><td><strong>Vitesse de la lumière (v)</strong></td><td>3 × 10⁵ km/s</td></tr>
      </tbody>
    </table></div>`,
    question: 'Combien de SECONDES met un rayon lumineux pour parcourir la distance du Soleil à la Terre ?',
    ans: '500', unit: 's',
    hints: [
      'Utilise la formule de la durée : t = d ÷ v = (1,5 × 10⁸) ÷ (3 × 10⁵).',
      'Sépare les nombres et les puissances de 10 : (1,5 ÷ 3) × (10⁸ ÷ 10⁵).',
      '1,5 ÷ 3 = 0,5 et 10⁸ ÷ 10⁵ = 10³ = 1 000 → calcule 0,5 × 1 000 (= 500 s, soit 8 min 20 s) !'
    ],
    corrLines: [
      't = d ÷ v = (1,5 × 10⁸) ÷ (3 × 10⁵)',
      't = (1,5 ÷ 3) × 10⁸⁻⁵ = 0,5 × 10³ = 500 s.',
      'La lumière met 500 secondes (soit 8 min 20 s) pour atteindre la Terre.'
    ]
  };

  T2['thales'] = {
    title: 'Longueur des câbles croisés d’une passerelle (Papillon)',
    skills: 'Modéliser • Raisonner • Calculer',
    intro: 'La structure latérale d’une passerelle forme une <strong>configuration papillon de centre O</strong> entre deux poutres parallèles <strong>(AB) // (CD)</strong>, avec A ∈ (OC) et B ∈ (OD). On mesure <strong>OA = 12 m</strong>, <strong>OC = 18 m</strong> et <strong>OD = 21 m</strong>.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Hypothèses</th><th>Mesures connues</th></tr></thead>
      <tbody>
        <tr><td>(AB) // (CD), sécantes en O</td><td>OA = 12 m • OC = 18 m • OD = 21 m</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quelle est la longueur TOTALE (en m) des deux grands câbles croisés [AC] et [BD] réunis ?',
    ans: '65', unit: 'm',
    traps: [
      { match: '14', msg: '⚠️ 14 m est seulement le morceau OB ! Il faut additionner les deux câbles entiers AC (= OA + OC) et BD (= OB + OD).' }
    ],
    hints: [
      'Calcule d’abord la longueur du 1er câble entier : AC = OA + OC = 12 + 18 = 30 m.',
      'Utilise le théorème de Thalès en papillon (OA / OC = OB / OD) pour calculer le morceau OB : 12 / 18 = OB / 21.',
      'OB = (12 × 21) ÷ 18 = 14 m, donc BD = 14 + 21 = 35 m. Additionne AC + BD !'
    ],
    corrLines: [
      '1) 1er câble entier : AC = OA + OC = 12 + 18 = 30 m.',
      '2) D’après le théorème de Thalès (papillon de centre O, (AB) // (CD)) : OA / OC = OB / OD ⇒ 12 / 18 = OB / 21.',
      'OB = (12 × 21) ÷ 18 = 14 m, donc BD = OB + OD = 14 + 21 = 35 m.',
      '3) Longueur totale des deux câbles : AC + BD = 30 + 35 = 65 m.'
    ]
  };

  T2['statistiques'] = {
    title: 'Bilan de saison d’un gardien de but',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'Voici le bilan complet des <strong>20 matchs</strong> de la saison d’un gardien de football (nombre de buts encaissés par match) :',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Buts encaissés</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead>
      <tbody><tr><td><strong>Nombre de matchs</strong></td><td>6</td><td>8</td><td>4</td><td>2</td></tr></tbody>
    </table></div>`,
    question: 'Quelle est la moyenne exacte de buts encaissés par match sur cette saison ?',
    ans: '1.1', unit: '',
    hints: [
      'Vérifie l’effectif total N = 6 + 8 + 4 + 2 = 20 matchs.',
      'Calcule le nombre TOTAL de buts encaissés en multipliant chaque valeur par son effectif : 0×6 + 1×8 + 2×4 + 3×2.',
      'Total = 22 buts sur 20 matchs : divise 22 par 20 !'
    ],
    corrLines: [
      '1) Effectif total : N = 6 + 8 + 4 + 2 = 20 matchs.',
      '2) Nombre total de buts : 0×6 + 1×8 + 2×4 + 3×2 = 0 + 8 + 8 + 6 = 22 buts.',
      '3) Moyenne pondérée : 22 ÷ 20 = 1,1 but par match.'
    ]
  };

  T2['probabilites'] = {
    title: 'Gagner au jeu des deux dés (Somme ≥ 10)',
    skills: 'Chercher • Représenter • Calculer',
    intro: 'On lance simultanément <strong>deux dés équilibrés à 6 faces</strong> (36 couples équiprobables) et on additionne les deux chiffres obtenus. On gagne un lot si la <strong>somme est supérieure ou égale à 10</strong> (c’est-à-dire 10, 11 ou 12).',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Somme gagnante</th><th>Couples (Dé 1 ; Dé 2)</th><th>Nombre de couples</th></tr></thead>
      <tbody>
        <tr><td><strong>Somme = 10</strong></td><td>(4;6), (5;5), (6;4)</td><td>3</td></tr>
        <tr><td><strong>Somme = 11</strong></td><td>(5;6), (6;5)</td><td>?</td></tr>
        <tr><td><strong>Somme = 12</strong></td><td>(6;6)</td><td>?</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quelle est la probabilité exacte de GAGNER (écris sous forme de fraction irréductible a/b) ?',
    ans: '1/6', unit: '',
    hints: [
      'Complète le tableau des couples gagnants : 3 couples pour 10, 2 couples pour 11 et 1 couple pour 12.',
      'Additionne le nombre total d’issues favorables : 3 + 2 + 1 = 6 issues favorables sur 36 couples possibles.',
      'Simplifie la fraction 6 / 36 par 6 !'
    ],
    corrLines: [
      '1) Nombre total d’issues équiprobables avec 2 dés : 6 × 6 = 36 couples.',
      '2) Couples donnant une somme ≥ 10 : (4;6), (5;5), (6;4), (5;6), (6;5), (6;6) → 6 couples.',
      '3) Probabilité de gagner : p = 6 / 36 = 1/6.'
    ]
  };

  T2['espace-volumes'] = {
    title: 'Maquette réduite d’une grande pyramide en verre',
    skills: 'Modéliser • Calculer • Raisonner',
    intro: 'Une pyramide monumentale à base carrée mesure <strong>6 m de côté</strong> et <strong>10 m de hauteur</strong>. Un architecte fabrique une maquette réduite à l’<strong>échelle 1/10</strong> (rapport k = 0,1) et veut connaître sa capacité en <strong>litres</strong>.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Grande pyramide</th><th>Échelle de la maquette</th><th>Repère</th></tr></thead>
      <tbody><tr><td>Base 6 m × 6 m • h = 10 m</td><td>k = 1/10 (= 0,1)</td><td>1 m³ = 1 000 L</td></tr></tbody>
    </table></div>`,
    question: 'Quel est le volume de la maquette en LITRES ?',
    ans: '120', unit: 'L',
    traps: [
      { match: '12000', msg: '⚠️ Tu as multiplié le volume par k (= 0,1) au lieu de k³ (= 0,001) !' }
    ],
    hints: [
      'Calcule d’abord le volume de la grande pyramide en m³ : V = (6 × 6 × 10) ÷ 3 = 120 m³.',
      'Convertis 120 m³ en litres (× 1 000) : 120 000 L.',
      'Pour une réduction de rapport k = 0,1, les volumes sont multipliés par k³ = 0,1³ = 0,001 (divisés par 1 000) !'
    ],
    corrLines: [
      '1) Volume réel : V = (6² × 10) ÷ 3 = 120 m³ = 120 000 L.',
      '2) Réduction de rapport k = 0,1 : les volumes sont multipliés par k³ = 0,1³ = 0,001.',
      '3) Volume de la maquette : 120 000 × 0,001 = 120 L (soit 0,12 m³).'
    ]
  };

  T2['cosinus'] = {
    title: 'Trajectoire de descente d’un avion',
    skills: 'Modéliser • Calculer • Raisonner',
    intro: 'Un avion amorce sa descente rectiligne vers la piste d’atterrissage située à une <strong>distance horizontale de 12 km</strong>. Sa trajectoire de vol forme un <strong>angle constant de 25°</strong> avec l’horizontale.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Donnée</th><th>Valeur</th></tr></thead>
      <tbody>
        <tr><td><strong>Distance horizontale (côté adjacent)</strong></td><td><strong>12 km</strong></td></tr>
        <tr><td><strong>Angle de descente</strong></td><td><strong>25°</strong> (cos 25° ≈ 0,906)</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quelle distance réelle (hypoténuse, en km arrondie au dixième) l’avion parcourt-il jusqu’à toucher la piste ?',
    ans: '13.2', tol: 0.15, unit: 'km',
    traps: [
      { match: '10.9', msg: '⚠️ Tu as MULTIPLIÉ (12 × cos 25°) au lieu de DIVISER ! La trajectoire inclinée (hypoténuse) est plus longue que 12 km.' }
    ],
    hints: [
      'Dans le triangle rectangle modélisé, la distance horizontale (12 km) est le côté ADJACENT à l’angle de 25°, et la trajectoire de l’avion est l’HYPOTÉNUSE.',
      'Écris cos(25°) = 12 ÷ d, donc d = 12 ÷ cos(25°).',
      'Calcule 12 ÷ cos(25°) en mode DEGRÉS et arrondis au dixième (0,1 km) !'
    ],
    corrLines: [
      'Dans le triangle rectangle formé par l’avion, son projeté au sol et la piste :',
      'cos(25°) = Adjacent ÷ Hypoténuse = 12 ÷ d.',
      'd = 12 ÷ cos(25°) ≈ 13,2 km (arrondi au dixième).'
    ]
  };

  T2['transformations'] = {
    title: 'Parcours d’un drone : Translation + Symétrie centrale',
    skills: 'Représenter • Raisonner • Calculer',
    intro: 'Dans un repère orthonormé (1 unité = 1 m), un drone décolle du point <strong>A(−3 ; 2)</strong>. Il effectue d’abord une <strong>translation (+7 ; −5)</strong> jusqu’en B, puis rejoint le point C, <strong>symétrique de B par rapport à l’origine O(0 ; 0)</strong>.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Étape</th><th>Transformation</th></tr></thead>
      <tbody>
        <tr><td><strong>Départ A</strong></td><td>A(−3 ; 2)</td></tr>
        <tr><td><strong>A → B</strong></td><td>Translation (+7 ; −5)</td></tr>
        <tr><td><strong>B → C</strong></td><td>Symétrie centrale de centre O(0 ; 0)</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quelle distance exacte OC (en m) sépare le point final C de l’origine O(0 ; 0) ?',
    ans: '5', unit: 'm',
    hints: [
      'Calcule d’abord les coordonnées de B après la translation (+7 ; −5) : B(−3 + 7 ; 2 − 5).',
      'On obtient B(4 ; −3). Par symétrie centrale de centre O(0 ; 0), les deux coordonnées changent de signe → C(−4 ; 3).',
      'Pour trouver la distance OC entre O(0 ; 0) et C(−4 ; 3), applique Pythagore : OC = √(4² + 3²) !'
    ],
    corrLines: [
      '1) Translation (+7 ; −5) : B(−3 + 7 ; 2 − 5) = B(4 ; −3).',
      '2) Symétrie centrale de centre O(0 ; 0) : C(−4 ; 3).',
      '3) Distance OC (Pythagore dans le triangle rectangle d’axes) : OC = √(4² + 3²) = √25 = 5 m.'
    ]
  };

  T2['grandeurs-composees'] = {
    title: 'Vitesse moyenne globale d’un triathlon',
    skills: 'Modéliser • Calculer • Communiquer',
    intro: 'Une athlète boucle un triathlon olympique en 3 épreuves enchaînées sans pause. On cherche sa <strong>vitesse moyenne globale</strong> sur l’ensemble des 3 épreuves.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Épreuve</th><th>Distance</th><th>Temps ou Vitesse</th></tr></thead>
      <tbody>
        <tr><td><strong>1. Natation</strong></td><td>1,5 km</td><td>30 min</td></tr>
        <tr><td><strong>2. Cyclisme</strong></td><td>40 km</td><td>à 32 km/h</td></tr>
        <tr><td><strong>3. Course à pied</strong></td><td>10,5 km</td><td>45 min</td></tr>
      </tbody>
    </table></div>`,
    question: 'Quelle est sa vitesse moyenne globale (en km/h) sur tout le triathlon ?',
    ans: '20.8', unit: 'km/h',
    hints: [
      'Calcule la DISTANCE TOTALE : 1,5 + 40 + 10,5.',
      'Convertis chaque durée en heures décimales : 30 min = 0,5 h ; vélo = 40 ÷ 32 = 1,25 h ; 45 min = 0,75 h.',
      'Distance totale = 52 km ; Temps total = 0,5 + 1,25 + 0,75 = 2,5 h → calcule 52 ÷ 2,5 !'
    ],
    corrLines: [
      '1) Distance totale : d = 1,5 + 40 + 10,5 = 52 km.',
      '2) Temps vélo : t₂ = 40 ÷ 32 = 1,25 h.',
      '3) Temps total : t = 0,5 + 1,25 + 0,75 = 2,5 h.',
      '4) Vitesse moyenne globale : v = 52 ÷ 2,5 = 20,8 km/h.'
    ]
  };

  T2['arithmetique'] = {
    title: 'Synchronisation de trois phares côtiers',
    skills: 'Chercher • Raisonner • Calculer',
    intro: 'Sur la côte, trois phares émettent chacun un flash lumineux régulier :<br>• <strong>Phare A :</strong> toutes les <strong>12 secondes</strong> ;<br>• <strong>Phare B :</strong> toutes les <strong>18 secondes</strong> ;<br>• <strong>Phare C :</strong> toutes les <strong>30 secondes</strong>.<br>À 21 h 00 min 00 s, les trois phares clignotent exactement ensemble.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Phare A</th><th>Phare B</th><th>Phare C</th></tr></thead>
      <tbody><tr><td>Toutes les <strong>12 s</strong></td><td>Toutes les <strong>18 s</strong></td><td>Toutes les <strong>30 s</strong></td></tr></tbody>
    </table></div>`,
    question: 'Au bout de combien de MINUTES clignoteront-ils à nouveau tous les trois ensemble ?',
    ans: '3', unit: 'min',
    traps: [
      { match: '180', msg: '⚠️ 180 est le temps en SECONDES ! Convertis-le en MINUTES (÷ 60).' }
    ],
    hints: [
      'Cherche d’abord le plus petit multiple commun à 12 et 18 (PPCM(12 ; 18) = 36 s).',
      'Cherche ensuite le plus petit multiple commun à 36 et 30 : liste les multiples de 36 (36, 72, 108, 144, 180…).',
      'PPCM(12 ; 18 ; 30) = 180 secondes. Divise par 60 pour convertir en minutes !'
    ],
    corrLines: [
      '1) Décompositions : 12 = 2² × 3  •  18 = 2 × 3²  •  30 = 2 × 3 × 5.',
      '2) PPCM(12 ; 18 ; 30) = 2² × 3² × 5 = 4 × 9 × 5 = 180 secondes.',
      '3) Conversion : 180 ÷ 60 = 3 minutes (prochain flash simultané à 21 h 03 min 00 s).'
    ]
  };

  T2['triangles-egaux'] = {
    title: 'Armature extérieure d’un cerf-volant en losange',
    skills: 'Modéliser • Raisonner • Calculer',
    intro: 'Un cerf-volant en forme de losange est assemblé à partir de <strong>4 triangles rectangles égaux</strong> dont les côtés de l’angle droit mesurent <strong>15 cm</strong> et <strong>20 cm</strong>. On veut coudre un ruban de renfort tout autour de son bord extérieur (périmètre).',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Composition</th><th>Côtés de l’angle droit de chaque triangle</th></tr></thead>
      <tbody><tr><td><strong>4 triangles rectangles égaux</strong></td><td>15 cm et 20 cm</td></tr></tbody>
    </table></div>`,
    question: 'Quelle longueur totale de ruban (en cm) faut-il pour tout le contour du cerf-volant ?',
    ans: '100', unit: 'cm',
    traps: [
      { match: '25', msg: '⚠️ 25 cm est la longueur d’UN SEUL côté ! Le contour est composé de 4 côtés égaux.' }
    ],
    hints: [
      'Le bord extérieur d’un des 4 triangles rectangles est son hypoténuse.',
      'Calcule cette hypoténuse par Pythagore : c = √(15² + 20²) = √(225 + 400) = √625.',
      'Les 4 triangles étant égaux, leurs 4 hypoténuses sont égales à 25 cm → périmètre = 4 × 25 !'
    ],
    corrLines: [
      '1) Dans l’un des triangles rectangles (Pythagore) : c² = 15² + 20² = 225 + 400 = 625 ⇒ c = 25 cm.',
      '2) Les 4 triangles étant égaux, les 4 côtés extérieurs mesurent tous 25 cm.',
      '3) Périmètre total : 4 × 25 = 100 cm (= 1 m).'
    ]
  };

  T2['notion-fonction'] = {
    title: 'Aire optimale d’un enclos contre un mur',
    skills: 'Modéliser • Calculer • Raisonner',
    intro: 'Un fermier dispose de <strong>24 m de grillage</strong> pour clôturer un enclos rectangulaire adossé contre un mur (le mur sert de 4ᵉ côté). Si la largeur perpendiculaire au mur mesure <strong>x</strong> mètres, la longueur vaut <strong>(24 − 2x)</strong> mètres et l’aire est donnée par la fonction <strong>A(x) = x(24 − 2x)</strong>.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Largeur x (m)</th><th>2</th><th>4</th><th>6</th><th>8</th><th>10</th></tr></thead>
      <tbody><tr><td><strong>Aire A(x) (m²)</strong></td><td>40</td><td>64</td><td><strong>?</strong></td><td>64</td><td>40</td></tr></tbody>
    </table></div>`,
    question: 'Quelle aire maximale (en m²) l’enclos atteint-il lorsque x = 6 m ?',
    ans: '72', unit: 'm²',
    hints: [
      'On cherche l’image de 6 par la fonction A(x) = x(24 − 2x).',
      'Calcule d’abord la longueur de l’enclos : 24 − 2 × 6 = 24 − 12 = 12 m.',
      'Multiplie la largeur (6 m) par la longueur (12 m) : A(6) = 6 × 12 !'
    ],
    corrLines: [
      'A(x) = x(24 − 2x)',
      'A(6) = 6 × (24 − 2 × 6) = 6 × (24 − 12) = 6 × 12 = 72 m².',
      'Pour x = 6 m, l’enclos atteint son aire maximale de 72 m².'
    ]
  };

  T2['milieux-cercle-circonscrit'] = {
    title: 'Le losange des milieux dans un jardin rectangulaire',
    skills: 'Chercher • Raisonner • Calculer',
    intro: 'Un jardin rectangulaire ABCD mesure <strong>16 m sur 12 m</strong>. On plante des bordures en joignant les <strong>milieux I, J, K et L</strong> de ses 4 côtés pour former un losange IJKL au centre du jardin.',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Jardin ABCD (rectangle)</th><th>Points I, J, K, L</th></tr></thead>
      <tbody><tr><td>Longueur 16 m • Largeur 12 m</td><td>Milieux des 4 côtés [AB], [BC], [CD], [DA]</td></tr></tbody>
    </table></div>`,
    question: 'Quel est le PÉRIMÈTRE total (en m) de la bordure IJKL ?',
    ans: '40', unit: 'm',
    traps: [
      { match: '20', msg: '⚠️ 20 m est la longueur d’une DIAGONALE du rectangle ! Chaque côté de IJKL vaut 10 m, et il y a 4 côtés.' }
    ],
    hints: [
      'Calcule d’abord la longueur d’une diagonale AC du rectangle ABCD par Pythagore : AC = √(16² + 12²).',
      'Dans le triangle ABC, I et J sont les milieux de [AB] et [BC] : d’après la droite des milieux, IJ = AC ÷ 2 !',
      'AC = 20 m → IJ = JK = KL = LI = 10 m → Périmètre(IJKL) = 4 × 10 !'
    ],
    corrLines: [
      '1) Diagonale du rectangle (Pythagore) : AC = BD = √(16² + 12²) = √400 = 20 m.',
      '2) Par le théorème de la droite des milieux dans ABC, BCD, CDA et DAB : IJ = JK = KL = LI = 20 ÷ 2 = 10 m.',
      '3) Périmètre du losange IJKL : 4 × 10 = 40 m.'
    ]
  };

  T2['pensee-informatique-scratch'] = {
    title: 'Boucle + Condition imbriquées dans Scratch',
    skills: 'Raisonner • Calculer • Modéliser',
    intro: 'Un programme Scratch calcule un score cumulé en faisant varier x de 1 à 5 avec une règle conditionnelle à l’intérieur de la boucle :',
    docHtml: `<svg viewBox="0 0 316 184" class="pds-svg" role="img" aria-label="Script Scratch boucle et condition">
      <rect x="8" y="8" width="300" height="22" rx="5" fill="#f97316"/><text x="16" y="23" font-size="10.5" font-weight="800" fill="#fff">mettre [Total] à 0  •  mettre [x] à 1</text>
      <rect x="8" y="34" width="300" height="22" rx="5" fill="#eab308"/><text x="16" y="49" font-size="10.5" font-weight="800" fill="#fff">répéter (5) fois</text>
      <rect x="22" y="60" width="286" height="22" rx="5" fill="#d97706"/><text x="30" y="75" font-size="10.5" font-weight="800" fill="#fff">si (x &gt; 2) alors</text>
      <rect x="36" y="86" width="272" height="22" rx="5" fill="#f97316"/><text x="44" y="101" font-size="10.5" font-weight="800" fill="#fff">ajouter (x × 3) à [Total]</text>
      <rect x="22" y="112" width="286" height="22" rx="5" fill="#d97706"/><text x="30" y="127" font-size="10.5" font-weight="800" fill="#fff">sinon  →  ajouter (x × 2) à [Total]</text>
      <rect x="22" y="138" width="286" height="22" rx="5" fill="#f97316"/><text x="30" y="153" font-size="10.5" font-weight="800" fill="#fff">ajouter (1) à [x]</text>
    </svg>`,
    question: 'Quelle est la valeur finale de la variable Total à la fin du script ?',
    ans: '42', unit: '',
    hints: [
      'Fais un tableau tour par tour pour x = 1, 2, 3, 4 et 5 en testant à chaque fois si x > 2.',
      'Pour x = 1 (faux) : +2 • Pour x = 2 (faux car 2 n’est pas > 2 !) : +4 → Total = 6.',
      'Pour x = 3, 4 et 5 (vrais) : on ajoute 3×3 = 9, puis 4×3 = 12, puis 5×3 = 15 → additionne 2 + 4 + 9 + 12 + 15 !'
    ],
    corrLines: [
      'x = 1 (≤ 2) : +2 → Total = 2   •   x = 2 (≤ 2) : +4 → Total = 6.',
      'x = 3 (> 2) : +9 → Total = 15  •   x = 4 (> 2) : +12 → Total = 27.',
      'x = 5 (> 2) : +15 → Total = 42.'
    ]
  };

  T2['modeles-en-barres'] = {
    title: 'Échange de cartes (Avant / Après en barres)',
    skills: 'Chercher • Représenter • Raisonner',
    intro: 'Au départ, Léo possède <strong>3 fois plus de cartes</strong> que Maya. Après que Léo <strong>donne 14 cartes à Maya</strong>, ils se retrouvent avec <strong>exactement le même nombre de cartes</strong> chacun !',
    docHtml: `<div class="pds-course-tbl"><table>
      <thead><tr><th>Situation</th><th>Léo</th><th>Maya</th></tr></thead>
      <tbody>
        <tr><td><strong>Avant le don</strong></td><td>3 parts égales</td><td>1 part</td></tr>
        <tr><td><strong>Après don de 14 cartes</strong></td><td>2 parts égales</td><td>2 parts égales</td></tr>
      </tbody>
    </table></div>`,
    question: 'Combien de cartes Léo et Maya possèdent-ils ENSEMBLE au total ?',
    ans: '56', unit: 'cartes',
    traps: [
      { match: '28', msg: '⚠️ 28 cartes est ce que chacun possède APRÈS le don ! On demande le TOTAL des deux enfants ensemble (4 parts).' }
    ],
    hints: [
      'Dessine les barres AVANT : Léo a 3 parts et Maya a 1 part → au total il y a 4 parts égales.',
      'Pour qu’ils aient la même chose APRÈS, chacun doit avoir la moitié des 4 parts, soit 2 parts !',
      'Léo passe de 3 parts à 2 parts : il a donc donné exactement 1 part = 14 cartes → Total (4 parts) = 4 × 14 !'
    ],
    corrLines: [
      '1) Total des parts : 3 + 1 = 4 parts égales. Pour égaliser, chacun doit avoir 4 ÷ 2 = 2 parts.',
      '2) Léo passe de 3 parts à 2 parts en donnant 14 cartes : donc 1 part = 14 cartes.',
      '3) Nombre total de cartes (4 parts) : 4 × 14 = 56 cartes (avant : 42 et 14 ; après : 28 et 28 ✓).'
    ]
  };
})();
