/* ==========================================================================
 * CAPSULES VIDÉO & TUTOS ANIMÉS + PARLÉS (100 % HORS-LIGNE — v445)
 * Pilote complet : Ch. 3 — Nombres relatifs (1 Cours + 5 Tutos Méthodes)
 *   - Tableau Seyès animé ligne par ligne + schémas SVG explicites
 *   - Narration vocale française (SpeechSynthesis) + sous-titres synchronisés
 *   - Contrôles lecteur vidéo : ⏮️ / ▶️ Lire / ⏸️ Pause / ⏭️ / Vitesse / Voix
 *   - Micro-pause interactive « À toi ! » + Bonus +10 XP & Sync Supabase
 * ========================================================================== */
(function () {
  const LS_SEEN_KEY = 'ph_maths4e_capsules_seen_v1';

  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function loadSeen() {
    try { return JSON.parse(localStorage.getItem(LS_SEEN_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function markSeen(chId, capId) {
    const d = loadSeen();
    const key = `${chId}::${capId}`;
    const firstTime = !d[key];
    d[key] = Date.now();
    try { localStorage.setItem(LS_SEEN_KEY, JSON.stringify(d)); } catch (e) {}
    if (firstTime) {
      try {
        if (typeof saveLocalExStats === 'function') saveLocalExStats('ex_capsule_tuto', 10, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity('CAPSULE_TUTO', `${chId}_${capId}`, 1, 1, 100);
        if (typeof renderPassportBar === 'function') renderPassportBar();
      } catch (e) {}
    }
    return firstTime;
  }

  /* ==================== SCHÉMAS SVG PÉDAGOGIQUES CH. 3 ==================== */
  const SVG_DROITE_GRADUEE = `
    <svg viewBox="0 0 420 96" class="cap-svg" aria-label="Droite graduée des nombres relatifs">
      <rect x="2" y="2" width="416" height="92" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="16" y="42" width="194" height="12" rx="6" fill="#fee2e2"/>
      <rect x="210" y="42" width="194" height="12" rx="6" fill="#dcfce7"/>
      <line x1="20" y1="48" x2="400" y2="48" stroke="#1e293b" stroke-width="2.5"/>
      <polygon points="402,48 393,43 393,53" fill="#1e293b"/>
      ${[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(v => {
        const x = 210 + v * 34;
        const col = v < 0 ? '#dc2626' : (v > 0 ? '#15803d' : '#0f172a');
        return `<line x1="${x}" y1="${v===0?36:41}" x2="${x}" y2="${v===0?60:55}" stroke="${col}" stroke-width="${v===0?3:1.8}"/>
                <text x="${x}" y="74" text-anchor="middle" font-size="12" font-weight="900" fill="${col}">${v < 0 ? '−' + Math.abs(v) : (v > 0 ? '+' + v : '0')}</text>`;
      }).join('')}
      <circle cx="${210 - 4*34}" cy="48" r="6" fill="#dc2626"/>
      <circle cx="${210 + 4*34}" cy="48" r="6" fill="#15803d"/>
      <path d="M 74 34 Q 142 12 210 34" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3"/>
      <path d="M 210 34 Q 278 12 346 34" fill="none" stroke="#15803d" stroke-width="2" stroke-dasharray="4,3"/>
      <text x="142" y="18" text-anchor="middle" font-size="11" font-weight="900" fill="#dc2626">distance = 4</text>
      <text x="278" y="18" text-anchor="middle" font-size="11" font-weight="900" fill="#15803d">distance = 4</text>
      <text x="74" y="90" text-anchor="middle" font-size="10" font-weight="800" fill="#b91c1c">NÉGATIFS (−)</text>
      <text x="346" y="90" text-anchor="middle" font-size="10" font-weight="800" fill="#15803d">POSITIFS (+)</text>
    </svg>`;

  const SVG_JETONS_ADD = `
    <svg viewBox="0 0 420 112" class="cap-svg" aria-label="Addition par jetons et paires nulles">
      <rect x="2" y="2" width="416" height="108" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="210" y="20" text-anchor="middle" font-size="12" font-weight="900" fill="#1e3a8a">Exemple visuel : (−7) + (+4) = −3</text>
      ${[0,1,2,3,4,5,6].map(i => `<circle cx="${46 + i*38}" cy="46" r="14" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/><text x="${46 + i*38}" y="51" text-anchor="middle" font-size="15" font-weight="900" fill="#dc2626">−</text>`).join('')}
      ${[0,1,2,3].map(i => `<circle cx="${46 + i*38}" cy="84" r="14" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="${46 + i*38}" y="89" text-anchor="middle" font-size="15" font-weight="900" fill="#15803d">+</text>`).join('')}
      <rect x="28" y="28" width="150" height="74" rx="10" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="5,3"/>
      <text x="103" y="108" text-anchor="middle" font-size="10" font-weight="900" fill="#475569">4 paires nulles = 0</text>
      <rect x="182" y="28" width="114" height="36" rx="10" fill="none" stroke="#dc2626" stroke-width="2.2"/>
      <text x="355" y="51" text-anchor="middle" font-size="14" font-weight="900" fill="#dc2626">Il reste −3 !</text>
    </svg>`;

  const SVG_SOUS_OPPOSE = `
    <svg viewBox="0 0 420 94" class="cap-svg" aria-label="Soustraire revient à ajouter l'opposé">
      <rect x="2" y="2" width="416" height="90" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="18" y="24" width="158" height="44" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
      <text x="97" y="51" text-anchor="middle" font-size="18" font-weight="900" fill="#0f172a">5 <tspan fill="#dc2626">− (−</tspan>8)</text>
      <line x1="184" y1="46" x2="226" y2="46" stroke="#2563eb" stroke-width="3"/>
      <polygon points="232,46 222,40 222,52" fill="#2563eb"/>
      <text x="205" y="34" text-anchor="middle" font-size="10" font-weight="900" fill="#2563eb">devient</text>
      <rect x="238" y="24" width="164" height="44" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
      <text x="320" y="51" text-anchor="middle" font-size="18" font-weight="900" fill="#0f172a">5 <tspan fill="#15803d">+ (+</tspan>8) = 13</text>
      <text x="210" y="84" text-anchor="middle" font-size="11" font-weight="800" fill="#334155">Retirer une dette (−8), c’est comme gagner +8 !</text>
    </svg>`;

  const SVG_DEUX_EQUIPES = `
    <svg viewBox="0 0 420 108" class="cap-svg" aria-label="Méthode des deux équipes">
      <rect x="2" y="2" width="416" height="104" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="16" y="14" width="176" height="58" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
      <text x="104" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#166534">ÉQUIPE POSITIFS (+)</text>
      <text x="104" y="58" text-anchor="middle" font-size="16" font-weight="900" fill="#15803d">+4 + 10 = +14</text>
      <rect x="228" y="14" width="176" height="58" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
      <text x="316" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#991b1b">ÉQUIPE NÉGATIFS (−)</text>
      <text x="316" y="58" text-anchor="middle" font-size="16" font-weight="900" fill="#dc2626">−11 − 6 = −17</text>
      <text x="210" y="94" text-anchor="middle" font-size="14" font-weight="900" fill="#1e3a8a">Match final : +14 − 17 = −3</text>
    </svg>`;

  const SVG_REGLE_SIGNES = `
    <svg viewBox="0 0 420 106" class="cap-svg" aria-label="Règle des signes multiplication et division">
      <rect x="2" y="2" width="416" height="102" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="16" y="14" width="186" height="78" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
      <text x="109" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#166534">MÊMES SIGNES → (+)</text>
      <text x="109" y="58" text-anchor="middle" font-size="15" font-weight="900" fill="#15803d">(+) × (+)  =  +</text>
      <text x="109" y="80" text-anchor="middle" font-size="15" font-weight="900" fill="#15803d">(−) × (−)  =  +</text>
      <rect x="218" y="14" width="186" height="78" rx="10" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
      <text x="311" y="34" text-anchor="middle" font-size="12" font-weight="900" fill="#991b1b">SIGNES CONTRAIRES → (−)</text>
      <text x="311" y="58" text-anchor="middle" font-size="15" font-weight="900" fill="#dc2626">(+) × (−)  =  −</text>
      <text x="311" y="80" text-anchor="middle" font-size="15" font-weight="900" fill="#dc2626">(−) × (+)  =  −</text>
    </svg>`;

  const SVG_PRIORITES = `
    <svg viewBox="0 0 420 110" class="cap-svg" aria-label="Pyramide des priorités opératoires">
      <rect x="2" y="2" width="416" height="106" rx="12" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
      <rect x="125" y="10" width="170" height="22" rx="6" fill="#dc2626"/><text x="210" y="25" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">1. Parenthèses ( … )</text>
      <rect x="95" y="35" width="230" height="22" rx="6" fill="#d97706"/><text x="210" y="50" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">2. Carrés / Puissances (−4)²</text>
      <rect x="65" y="60" width="290" height="22" rx="6" fill="#2563eb"/><text x="210" y="75" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">3. Multiplications (×) et Divisions (÷)</text>
      <rect x="35" y="85" width="350" height="20" rx="6" fill="#15803d"/><text x="210" y="99" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">4. Additions (+) et Soustractions (−)</text>
    </svg>`;

  /* ==================== CATALOGUE DES CAPSULES (PILOTE CH. 3) ==================== */
  const CAPSULES_DB = {
    'nombres-relatifs': {
      chapterTitle: 'Ch. 3 — Nombres relatifs',
      capsules: [
        {
          id: 'cours',
          partIdx: null,
          type: 'cours',
          badge: '🎬 Vidéo de Cours',
          title: 'L’essentiel des Nombres Relatifs',
          duration: '2 min 30',
          scenes: [
            {
              title: '1. Signe et distance à zéro',
              svg: SVG_DROITE_GRADUEE,
              lines: [
                'Un nombre relatif possède <strong>un signe</strong> (+ ou −) et une <strong>distance à zéro</strong>.',
                'Exemple : <strong>−4</strong> a pour signe <strong>−</strong> et pour distance à zéro <strong>4</strong>.',
                'Deux nombres <strong>opposés</strong> ont la même distance à zéro mais des signes contraires : <strong>−4 et +4</strong>.'
              ],
              speech: 'Bienvenue dans le cours vidéo sur les nombres relatifs ! Chaque nombre relatif a deux choses : son signe, plus ou moins, et sa distance à zéro. Par exemple, moins 4 et plus 4 sont à la même distance de zéro : ce sont deux nombres opposés.'
            },
            {
              title: '2. Additionner : même signe ou signes contraires ?',
              svg: SVG_JETONS_ADD,
              lines: [
                '<strong>Même signe :</strong> on garde le signe commun et on <strong>additionne</strong> les distances : (−5) + (−3) = <strong>−8</strong>.',
                '<strong>Signes contraires :</strong> on garde le signe du <strong>plus fort</strong> et on <strong>soustrait</strong> : (−7) + (+4) = <strong>−3</strong>.'
              ],
              speech: 'Pour additionner deux relatifs, regarde les signes. S ils ont le même signe, tu gardes ce signe et tu additionnes. S ils sont de signes contraires, le nombre le plus éloigné de zéro impose son signe et tu fais la différence. Ici, moins 7 plus 4 donne moins 3.'
            },
            {
              title: '3. Soustraire = Ajouter l’opposé',
              svg: SVG_SOUS_OPPOSE,
              lines: [
                'Règle d’or : <strong>soustraire un nombre, c’est ajouter son opposé</strong>.',
                '5 − (−8) = 5 + (+8) = <strong>+13</strong>.',
                'Astuce rapide : <strong>− (−</strong> devient toujours <strong>+</strong>, et <strong>+ (−</strong> devient toujours <strong>−</strong>.'
              ],
              speech: 'Attention au piège numéro un en quatrième : la soustraction ! Retirer un nombre négatif, comme retirer une dette de huit euros, c est exactement comme gagner huit euros. Donc cinq moins parenthèse moins huit devient cinq plus huit, égal treize.'
            },
            {
              title: '4. Multiplier & Diviser : la règle des signes',
              svg: SVG_REGLE_SIGNES,
              lines: [
                'On détermine d’abord le <strong>SIGNE seul</strong>, puis on calcule les distances à zéro.',
                'Mêmes signes → <strong>positif (+)</strong>  •  Signes contraires → <strong>négatif (−)</strong>.',
                'Attention : ne mélange jamais la règle d’addition et la règle de multiplication !'
              ],
              speech: 'Pour multiplier ou diviser, c est très simple : mêmes signes donne plus, signes contraires donne moins. Par exemple moins par moins donne plus. Attention, cette règle ne sert que pour la multiplication et la division, jamais pour l addition !'
            },
            {
              title: '5. Micro-défi éclair — À toi de jouer !',
              svg: SVG_PRIORITES,
              lines: [
                'Priorités : <strong>Parenthèses → Carrés → × / ÷ → + / −</strong>.',
                'Teste-toi avant de passer aux exercices :'
              ],
              speech: 'Dernier rappel : dans un calcul enchaîné, la multiplication et la division passent toujours avant l addition et la soustraction. À toi de jouer sur cette question rapide avant de lancer tes exercices !',
              quiz: {
                q: 'Que vaut  −3 + 2 × (−5)  ?',
                choices: ['−13', '+5', '+25'],
                ans: '−13',
                okMsg: 'Bravo ! On fait d’abord 2 × (−5) = −10, puis −3 + (−10) = −13.',
                errMsg: 'Presque ! Fais d’abord la multiplication : 2 × (−5) = −10, puis −3 + (−10) = −13.'
              }
            }
          ]
        },
        {
          id: 'p1',
          partIdx: 0,
          type: 'methode',
          badge: '🎯 Tuto Méthode 1',
          title: 'Additionner deux nombres relatifs',
          duration: '1 min 45',
          scenes: [
            {
              title: 'Étape 1 : Observer les deux signes',
              svg: SVG_JETONS_ADD,
              lines: [
                'Avant de calculer, pose-toi UNE seule question :',
                '<strong>Les deux nombres ont-ils le MÊME signe ou des SIGNES CONTRAIRES ?</strong>'
              ],
              speech: 'Méthode numéro un : additionner deux nombres relatifs. Avant de toucher aux chiffres, pose-toi toujours la même question : ont-ils le même signe, ou des signes contraires ?'
            },
            {
              title: 'Cas A : Même signe (ils s’entraident)',
              lines: [
                'Exemple : <strong>A = (−6) + (−9)</strong>',
                '① Ils sont tous les deux négatifs → le résultat est <strong>négatif (−)</strong>.',
                '② Ils vont dans le même sens : on <strong>additionne</strong> 6 + 9 = 15.',
                '<strong>A = −15</strong>  (⚠️ Piège : « moins et moins » ne fait PAS plus dans une addition !)'
              ],
              speech: 'Premier cas : même signe, comme moins 6 plus moins 9. Si tu perds 6 points puis encore 9 points, tu perds 15 points en tout ! On garde le signe moins et on additionne 6 plus 9. Résultat : moins 15.'
            },
            {
              title: 'Cas B : Signes contraires (le plus fort gagne)',
              lines: [
                'Exemple : <strong>B = (+5) + (−12)</strong>',
                '① Qui a la plus grande distance à zéro ? <strong>12 > 5</strong> → le signe est <strong>−</strong>.',
                '② Ils s’opposent : on fait la <strong>différence</strong> 12 − 5 = 7.',
                '<strong>B = −7</strong>'
              ],
              speech: 'Deuxième cas : signes contraires, comme plus 5 plus moins 12. Douze est plus grand que cinq, donc c est le signe moins qui gagne. Ensuite on soustrait : douze moins cinq égale sept. Réponse : moins 7.'
            },
            {
              title: 'À toi de jouer !',
              lines: ['Applique la méthode en 2 secondes :'],
              speech: 'À toi ! Applique exactement la même méthode pour calculer moins 9 plus plus 4.',
              quiz: {
                q: 'Calcule :  (−9) + (+4)  =',
                choices: ['−5', '+5', '−13'],
                ans: '−5',
                okMsg: 'Exact ! Signes contraires : 9 > 4 donc signe −, et 9 − 4 = 5 → −5.',
                errMsg: 'Regarde bien : −9 et +4 ont des signes contraires. Le signe de 9 gagne (−) et 9 − 4 = 5 → −5.'
              }
            }
          ]
        },
        {
          id: 'p2',
          partIdx: 1,
          type: 'methode',
          badge: '🎯 Tuto Méthode 2',
          title: 'Soustraire & Simplifier l’écriture',
          duration: '1 min 50',
          scenes: [
            {
              title: '1. Transformer la soustraction en addition',
              svg: SVG_SOUS_OPPOSE,
              lines: [
                'On ne calcule jamais une soustraction de relatifs « de tête » directement.',
                'On la transforme en <strong>addition de l’opposé</strong> :',
                '<strong>(−4) − (+7)</strong> = (−4) + (−7) = <strong>−11</strong>',
                '<strong>(−4) − (−7)</strong> = (−4) + (+7) = <strong>+3</strong>'
              ],
              speech: 'Méthode numéro deux : soustraire des relatifs. La règle est infaillible : transforme chaque soustraction en addition de l opposé. Moins plus sept devient plus moins sept. Et moins moins sept devient plus sept.'
            },
            {
              title: '2. Simplifier l’écriture (supprimer les parenthèses)',
              lines: [
                'Tableau magique des deux signes qui se suivent :',
                '• <strong>+ (+</strong>  devient  <strong>+</strong>   |   <strong>− (−</strong>  devient  <strong>+</strong>',
                '• <strong>+ (−</strong>  devient  <strong>−</strong>   |   <strong>− (+</strong>  devient  <strong>−</strong>'
              ],
              speech: 'Pour simplifier une écriture avec beaucoup de parenthèses, repère les deux signes collés : deux signes identiques, plus plus ou moins moins, donnent un seul plus. Deux signes différents, plus moins ou moins plus, donnent un seul moins.'
            },
            {
              title: '3. Exemple rédigé comme sur ta copie',
              lines: [
                'E = (−5) − (−8) + (−3) − (+2)',
                'E = <strong>−5 + 8 − 3 − 2</strong>   <em>(écriture simplifiée sans parenthèses !)</em>',
                'E = +8 − 10 = <strong>−2</strong>'
              ],
              speech: 'Regarde cet exemple rédigé proprement : moins 5, moins moins 8 devient plus 8, plus moins 3 devient moins 3, et moins plus 2 devient moins 2. On obtient l écriture simplifiée : moins 5 plus 8 moins 3 moins 2, qui vaut moins 2.'
            },
            {
              title: 'À toi de jouer !',
              lines: ['Transforme d’abord les deux signes collés :'],
              speech: 'À toi ! Calcule 6 moins parenthèse moins 4.',
              quiz: {
                q: 'Que vaut  6 − (−4)  ?',
                choices: ['10', '2', '−10'],
                ans: '10',
                okMsg: 'Parfait ! − (−4) devient + 4, donc 6 + 4 = 10.',
                errMsg: 'Attention ! Deux signes moins collés − (−4) deviennent + 4 : 6 + 4 = 10.'
              }
            }
          ]
        },
        {
          id: 'p3',
          partIdx: 2,
          type: 'methode',
          badge: '🎯 Tuto Méthode 3',
          title: 'Calculer une somme algébrique (2 équipes)',
          duration: '1 min 40',
          scenes: [
            {
              title: '1. Chaque nombre voyage avec le signe DEVANT lui',
              lines: [
                'Dans  <strong>S = 4 − 11 − 6 + 10</strong> :',
                '• Les positifs sont : <strong>+4</strong> et <strong>+10</strong>.',
                '• Les négatifs sont : <strong>−11</strong> et <strong>−6</strong>.',
                '<em>Astuce : le 1er nombre (4) sans signe devant est toujours positif (+4) !</em>'
              ],
              speech: 'Méthode numéro trois : calculer une somme algébrique sans te tromper. Le secret : chaque nombre est collé au signe placé juste devant lui. Dans 4 moins 11 moins 6 plus 10, on a deux positifs, plus 4 et plus 10, et deux négatifs, moins 11 et moins 6.'
            },
            {
              title: '2. Faire le total des 2 équipes',
              svg: SVG_DEUX_EQUIPES,
              lines: [
                'S = 4 − 11 − 6 + 10',
                'S = (4 + 10) + (−11 − 6)   <em>(on regroupe par équipe)</em>',
                'S = <strong>14 − 17</strong>',
                'S = <strong>−3</strong>'
              ],
              speech: 'On regroupe l équipe des positifs : 4 plus 10 égale 14. Puis l équipe des négatifs : moins 11 et moins 6 égale moins 17. Enfin on fait le bilan final : 14 moins 17 égale moins 3.'
            },
            {
              title: '3. Pense aux opposés qui s’annulent !',
              lines: [
                'Dans  <strong>T = −8 + 5 + 8 − 9</strong> :',
                '<strong>−8 + 8 = 0</strong> → ils s’éliminent immédiatement !',
                'Il reste seulement : T = 5 − 9 = <strong>−4</strong>.'
              ],
              speech: 'Bonus vitesse pour le contrôle : si tu repères deux nombres opposés dans la somme, comme moins 8 et plus 8, barre-les tout de suite car leur somme vaut zéro ! Il ne reste plus que 5 moins 9 égale moins 4.'
            },
            {
              title: 'À toi de jouer !',
              lines: ['Regroupe les positifs (+12 + 3) et les négatifs (−7 − 5) :'],
              speech: 'À toi ! Utilise la méthode des deux équipes pour calculer moins 7 plus 12 moins 5 plus 3.',
              quiz: {
                q: 'Calcule :  −7 + 12 − 5 + 3  =',
                choices: ['+3', '−3', '+27'],
                ans: '+3',
                okMsg: 'Nickel ! Positifs : +15 • Négatifs : −12 • Bilan : 15 − 12 = +3.',
                errMsg: 'Fais les deux équipes : positifs 12 + 3 = +15, négatifs −7 − 5 = −12, puis 15 − 12 = +3.'
              }
            }
          ]
        },
        {
          id: 'p4',
          partIdx: 3,
          type: 'methode',
          badge: '🎯 Tuto Méthode 4',
          title: 'Multiplier & Diviser des relatifs',
          duration: '2 min 00',
          scenes: [
            {
              title: '1. La règle en 2 temps (Signe puis Calcul)',
              svg: SVG_REGLE_SIGNES,
              lines: [
                '<strong>Temps 1 — Le signe :</strong> mêmes signes → <strong>+</strong> • signes contraires → <strong>−</strong>.',
                '<strong>Temps 2 — Les distances :</strong> on multiplie ou divise normalement.',
                'Ex : (−6) × (−4) = <strong>+24</strong>  •  (−35) ÷ (+5) = <strong>−7</strong>.'
              ],
              speech: 'Méthode numéro quatre : multiplier et diviser. Fais toujours en deux temps : d abord tu écris le signe, ensuite tu calcules les nombres. Moins 6 fois moins 4 : mêmes signes donc plus, et 6 fois 4 égale 24. Moins 35 divisé par 5 : signes contraires donc moins 7.'
            },
            {
              title: '2. Produit de plusieurs facteurs : compter les « − »',
              lines: [
                'Dans un produit, compte uniquement le nombre de <strong>facteurs négatifs</strong> :',
                '• Nombre <strong>PAIR</strong> (2, 4, 6…) → produit <strong>POSITIF (+)</strong>.',
                '• Nombre <strong>IMPAIR</strong> (1, 3, 5…) → produit <strong>NÉGATIF (−)</strong>.'
              ],
              speech: 'Et s il y a trois, quatre ou cinq facteurs ? Compte seulement combien il y a de signes moins ! S il y en a un nombre pair, le résultat est positif. S il y en a un nombre impair, le résultat est négatif.'
            },
            {
              title: '3. Le piège du carré : (−4)² vs −4²',
              lines: [
                '<strong>(−4)²</strong> = (−4) × (−4) = <strong>+16</strong>  <em>(le carré porte sur le signe −)</em>.',
                '<strong>−4²</strong> = − (4 × 4) = <strong>−16</strong>  <em>(sans parenthèses, le − reste devant !)</em>.'
              ],
              speech: 'Attention au grand classique du Brevet : parenthèse moins 4 au carré vaut plus 16, car on multiplie moins 4 par moins 4. Mais sans parenthèses, moins 4 au carré vaut moins 16 !'
            },
            {
              title: 'À toi de jouer !',
              lines: ['Compte les signes −, puis calcule 3 × 2 × 5 :'],
              speech: 'À toi ! Calcule le produit de moins 3 par moins 2 par moins 5.',
              quiz: {
                q: 'Calcule :  (−3) × (−2) × (−5)  =',
                choices: ['−30', '+30', '−10'],
                ans: '−30',
                okMsg: 'Bravo ! 3 facteurs négatifs (impair → signe −) et 3 × 2 × 5 = 30 → −30.',
                errMsg: 'Compte les signes moins : il y en a 3 (impair → négatif) et 3 × 2 × 5 = 30 → −30.'
              }
            }
          ]
        },
        {
          id: 'p5',
          partIdx: 4,
          type: 'methode',
          badge: '🎯 Tuto Méthode 5',
          title: 'Enchaîner les priorités opératoires',
          duration: '1 min 55',
          scenes: [
            {
              title: '1. L’ordre sacré des opérations',
              svg: SVG_PRIORITES,
              lines: [
                '① Les calculs dans les <strong>parenthèses</strong> (les plus intérieures d’abord).',
                '② Les <strong>carrés</strong> et puissances.',
                '③ Les <strong>multiplications (×)</strong> et <strong>divisions (÷)</strong>.',
                '④ Enfin les <strong>additions (+)</strong> et <strong>soustractions (−)</strong>.'
              ],
              speech: 'Méthode numéro cinq : les priorités opératoires. Respecte toujours la pyramide : d abord l intérieur des parenthèses, puis les carrés, ensuite les multiplications et divisions, et seulement à la fin les additions et soustractions.'
            },
            {
              title: '2. Rédiger en colonne : 1 calcul par ligne',
              lines: [
                'A = 7 − <u>3 × (−4)</u>   <em>(on souligne la priorité !)</em>',
                'A = 7 − (−12)   <em>(on recopie le 7 − sans le perdre !)</em>',
                'A = 7 + 12 = <strong>19</strong>'
              ],
              speech: 'Pour éviter les erreurs d étourderie, rédige toujours en colonne et souligne le calcul prioritaire. Dans 7 moins 3 fois moins 4, on ne touche pas au 7 ! On calcule 3 fois moins 4 égal moins 12. On recopie : 7 moins moins 12, ce qui donne 7 plus 12 égal 19.'
            },
            {
              title: '3. Avec parenthèses et carré',
              lines: [
                'B = (−3)² + 2 × <u>(4 − 9)</u>',
                'B = <u>(−3)²</u> + 2 × (−5)',
                'B = 9 + <u>2 × (−5)</u> = 9 − 10 = <strong>−1</strong>'
              ],
              speech: 'Dans un calcul complet avec parenthèses et carré, on calcule d abord 4 moins 9 égale moins 5. Puis moins 3 au carré égale 9. Puis 2 fois moins 5 égale moins 10. Enfin 9 moins 10 égale moins 1.'
            },
            {
              title: 'À toi de jouer !',
              lines: ['Ne commence SURTOUT pas par 5 − 2 !'],
              speech: 'Dernier défi ! Calcule 5 moins 2 fois moins 3 en respectant les priorités.',
              quiz: {
                q: 'Calcule :  5 − 2 × (−3)  =',
                choices: ['11', '−9', '−1'],
                ans: '11',
                okMsg: 'Superbe ! 2 × (−3) = −6, puis 5 − (−6) = 5 + 6 = 11.',
                errMsg: 'Piège classique ! Multiplication d’abord : 2 × (−3) = −6, puis 5 − (−6) = 5 + 6 = 11.'
              }
            }
          ]
        }
      ]
    }
  };

  /* ==================== ÉTAT DU LECTEUR VIDÉO / TUTO ==================== */
  const st = {
    chId: 'nombres-relatifs',
    capId: 'cours',
    sceneIdx: 0,
    playing: false,
    muted: false,
    rate: 1,
    quizPicked: '',
    quizOk: false,
    completed: false,
    firstXpAwarded: false,
    timerId: null
  };

  function getChapterCaps(chId) {
    return CAPSULES_DB[chId] || null;
  }
  function getActiveCapsule() {
    const ch = getChapterCaps(st.chId);
    if (!ch) return null;
    return ch.capsules.find(c => c.id === st.capId) || ch.capsules[0];
  }

  function stopPlayback() {
    st.playing = false;
    if (st.timerId) { clearTimeout(st.timerId); st.timerId = null; }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop();
    } catch (e) {}
  }

  function pickFrVoice() {
    try {
      if (!window.speechSynthesis || !window.speechSynthesis.getVoices) return null;
      const vs = window.speechSynthesis.getVoices() || [];
      return vs.find(v => /^fr[-_]?FR/i.test(v.lang)) || vs.find(v => /^fr/i.test(v.lang)) || null;
    } catch (e) { return null; }
  }

  function speakCurrentScene() {
    if (st.timerId) { clearTimeout(st.timerId); st.timerId = null; }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    if (!st.playing) return;

    const cap = getActiveCapsule();
    if (!cap) return;
    const sc = cap.scenes[st.sceneIdx];
    if (!sc) return;

    const onSceneEnd = () => {
      if (!st.playing) return;
      if (sc.quiz && !st.quizOk) {
        st.playing = false;
        render();
        return;
      }
      if (st.sceneIdx < cap.scenes.length - 1) {
        st.timerId = setTimeout(() => {
          if (!st.playing) return;
          st.sceneIdx++;
          st.quizPicked = '';
          st.quizOk = false;
          render();
          speakCurrentScene();
        }, 700);
      } else {
        finishCapsule();
      }
    };

    const hasSpeech = !st.muted && typeof window.speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
    if (hasSpeech && sc.speech) {
      try {
        const u = new SpeechSynthesisUtterance(sc.speech);
        u.lang = 'fr-FR';
        u.rate = st.rate;
        const frV = pickFrVoice();
        if (frV) u.voice = frV;
        u.onend = onSceneEnd;
        u.onerror = () => {
          const ms = Math.max(3500, Math.round((sc.speech.length * 48) / st.rate));
          st.timerId = setTimeout(onSceneEnd, ms);
        };
        window.speechSynthesis.speak(u);
        return;
      } catch (e) {}
    }

    const fallbackMs = Math.max(3800, Math.round(((sc.speech || '').length * 42) / st.rate));
    st.timerId = setTimeout(onSceneEnd, fallbackMs);
  }

  function finishCapsule() {
    stopPlayback();
    st.completed = true;
    st.firstXpAwarded = markSeen(st.chId, st.capId);
    render();
  }

  function closeModal() {
    stopPlayback();
    const ov = document.getElementById('phCapsuleOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openModal(chId, capId) {
    stopPlayback();
    const targetCh = (chId && CAPSULES_DB[chId]) ? chId : 'nombres-relatifs';
    st.chId = targetCh;
    const ch = CAPSULES_DB[targetCh];
    const validCap = ch.capsules.find(c => c.id === capId);
    st.capId = validCap ? validCap.id : ch.capsules[0].id;
    st.sceneIdx = 0;
    st.quizPicked = '';
    st.quizOk = false;
    st.completed = false;
    st.firstXpAwarded = false;

    let ov = document.getElementById('phCapsuleOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phCapsuleOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Lecteur Capsule Vidéo & Tuto');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:540; background:rgba(15,23,42,0.88); align-items:center; justify-content:center; padding:10px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    render();
  }

  function selectCapsule(capId) {
    stopPlayback();
    st.capId = capId;
    st.sceneIdx = 0;
    st.quizPicked = '';
    st.quizOk = false;
    st.completed = false;
    st.firstXpAwarded = false;
    render();
  }

  function togglePlay() {
    if (st.completed) {
      st.sceneIdx = 0;
      st.quizPicked = '';
      st.quizOk = false;
      st.completed = false;
    }
    if (st.playing) {
      stopPlayback();
      render();
    } else {
      st.playing = true;
      render();
      speakCurrentScene();
    }
  }

  function goScene(idx) {
    const cap = getActiveCapsule();
    if (!cap) return;
    const wasPlaying = st.playing;
    stopPlayback();
    st.completed = false;
    st.sceneIdx = Math.max(0, Math.min(cap.scenes.length - 1, idx));
    st.quizPicked = '';
    st.quizOk = false;
    if (wasPlaying) {
      st.playing = true;
      render();
      speakCurrentScene();
    } else {
      render();
    }
  }

  function answerQuiz(choice) {
    const cap = getActiveCapsule();
    if (!cap) return;
    const sc = cap.scenes[st.sceneIdx];
    if (!sc || !sc.quiz) return;
    st.quizPicked = choice;
    st.quizOk = (choice === sc.quiz.ans);
    if (st.quizOk && st.sceneIdx === cap.scenes.length - 1) {
      st.firstXpAwarded = markSeen(st.chId, st.capId);
    }
    render();
  }

  function cycleRate() {
    const rates = [0.85, 1, 1.2];
    const next = rates[(rates.indexOf(st.rate) + 1) % rates.length];
    st.rate = next;
    if (st.playing) speakCurrentScene();
    render();
  }

  function toggleMute() {
    st.muted = !st.muted;
    if (st.playing) speakCurrentScene();
    render();
  }

  function goPracticeAfterCapsule() {
    const cap = getActiveCapsule();
    const chId = st.chId;
    const targetTab = (cap && cap.partIdx !== null && cap.partIdx !== undefined) ? `part_${cap.partIdx}` : 'part_0';
    closeModal();
    if (window.PH_PREP_DS_356 && typeof window.PH_PREP_DS_356.open === 'function') {
      window.PH_PREP_DS_356.open(chId, targetTab);
    }
  }

  function render() {
    const ov = document.getElementById('phCapsuleOverlay');
    if (!ov) return;
    const ch = getChapterCaps(st.chId);
    const cap = getActiveCapsule();
    if (!ch || !cap) return;

    const seen = loadSeen();
    const sc = cap.scenes[st.sceneIdx] || cap.scenes[0];
    const total = cap.scenes.length;
    const pct = st.completed ? 100 : Math.round(((st.sceneIdx + 1) / total) * 100);
    const rateLabel = st.rate === 0.85 ? '0,85×' : (st.rate === 1.2 ? '1,2×' : '1×');

    ov.innerHTML = `<div class="cap-modal-card">
      <div class="cap-head">
        <div>
          <span class="cap-kicker">${esc(ch.chapterTitle)} • 100 % Hors-Ligne</span>
          <div class="cap-title">${esc(cap.badge)} — ${esc(cap.title)} <span class="cap-dur">⏱️ ${esc(cap.duration)}</span></div>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-weight:800;" onclick="window.PH_CAPSULES_445.close()" aria-label="Fermer la capsule">✕ Fermer</button>
      </div>

      <div class="cap-playlist" role="tablist" aria-label="Capsules du chapitre">
        ${ch.capsules.map(c => {
          const isSeen = !!seen[`${st.chId}::${c.id}`];
          return `<button type="button" class="cap-pl-btn ${c.id === cap.id ? 'is-on' : ''}" onclick="window.PH_CAPSULES_445._pick('${c.id}')">${isSeen ? '✅ ' : ''}${c.type === 'cours' ? '🎬 Cours' : esc(c.badge.replace('🎯 ', ''))}</button>`;
        }).join('')}
      </div>

      <div class="cap-stage ${st.completed ? 'is-done' : ''}">
        ${st.completed ? `
          <div class="cap-done-box">
            <div style="font-size:2.4rem;">🎬✅</div>
            <strong style="font-size:1.15rem; color:#15803d;">Capsule terminée ! ${st.firstXpAwarded ? '(+10 XP gagnés !)' : ''}</strong>
            <div style="font-size:0.88rem; color:var(--text-muted,#475569); max-width:460px;">Tu as vu la méthode « <strong>${esc(cap.title)}</strong> ». Passe tout de suite à un exercice pour ancrer le réflexe !</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
              <button type="button" class="btn btn-success" style="font-weight:900; padding:9px 18px;" onclick="window.PH_CAPSULES_445._practice()">✅ J’ai compris → Faire l’exercice</button>
              <button type="button" class="btn btn-secondary" style="font-weight:800;" onclick="window.PH_CAPSULES_445._play()">↺ Revoir la capsule</button>
            </div>
          </div>
        ` : `
          <div class="cap-scene-meta">
            <span class="cap-scene-pill">Scène ${st.sceneIdx + 1} / ${total}</span>
            <strong class="cap-scene-title">${esc(sc.title)}</strong>
          </div>
          ${sc.svg ? `<div class="cap-svg-wrap">${sc.svg}</div>` : ''}
          <div class="cap-seyes-board">
            ${(sc.lines || []).map((ln, li) => `<div class="cap-seyes-line" style="animation-delay:${li * 0.14}s;">${ln}</div>`).join('')}
          </div>
          ${sc.quiz ? `
            <div class="cap-quiz-box">
              <div style="font-size:0.74rem; font-weight:900; color:#6d28d9; text-transform:uppercase;">⚡ Micro-pause active — À toi de répondre !</div>
              <div style="font-size:1rem; font-weight:900; margin:4px 0 8px;">${esc(sc.quiz.q)}</div>
              <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
                ${sc.quiz.choices.map(chVal => {
                  const picked = st.quizPicked === chVal;
                  const cls = picked ? (st.quizOk ? 'btn-success' : 'btn-danger') : 'btn-secondary';
                  return `<button type="button" class="btn ${cls}" style="min-width:86px; font-weight:900; font-size:0.95rem;" onclick="window.PH_CAPSULES_445._quiz('${esc(chVal).replace(/'/g, "\\'")}')">${esc(chVal)}</button>`;
                }).join('')}
              </div>
              ${st.quizPicked ? `
                <div class="cap-quiz-fb ${st.quizOk ? 'is-ok' : 'is-ko'}">
                  ${st.quizOk ? `✅ ${esc(sc.quiz.okMsg)}` : `❌ ${esc(sc.quiz.errMsg)}`}
                </div>
                ${st.quizOk ? `<div style="margin-top:8px; text-align:center;"><button type="button" class="btn btn-success" style="font-weight:900; padding:8px 18px;" onclick="window.PH_CAPSULES_445._practice()">✅ J’ai compris → Faire l’exercice (+10 XP)</button></div>` : ''}
              ` : ''}
            </div>
          ` : ''}
        `}
      </div>

      ${!st.completed && sc.speech ? `
        <div class="cap-subtitles" aria-live="polite">
          <span>💬</span> <span>${esc(sc.speech)}</span>
        </div>
      ` : ''}

      <div class="cap-timeline" role="group" aria-label="Navigation par scène">
        <div class="cap-tl-bar"><div class="cap-tl-fill" style="width:${pct}%;"></div></div>
        <div class="cap-tl-dots">
          ${cap.scenes.map((s, si) => `<button type="button" class="cap-tl-dot ${si === st.sceneIdx && !st.completed ? 'is-cur' : (si < st.sceneIdx || st.completed ? 'is-past' : '')}" onclick="window.PH_CAPSULES_445._go(${si})" title="Aller à : ${esc(s.title)}">${si + 1}</button>`).join('')}
        </div>
      </div>

      <div class="cap-controls">
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" ${st.sceneIdx === 0 && !st.completed ? 'disabled' : ''} onclick="window.PH_CAPSULES_445._go(${st.sceneIdx - 1})">⏮️ Préc.</button>
          <button type="button" class="btn btn-primary" style="font-weight:900; min-width:112px;" onclick="window.PH_CAPSULES_445._play()">${st.playing ? '⏸️ Pause' : (st.completed ? '↺ Revoir' : '▶️ Lire')}</button>
          <button type="button" class="btn btn-secondary" ${st.sceneIdx >= total - 1 ? 'disabled' : ''} onclick="window.PH_CAPSULES_445._go(${st.sceneIdx + 1})">⏭️ Suiv.</button>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="font-size:0.78rem; font-weight:800;" onclick="window.PH_CAPSULES_445._rate()" title="Vitesse de narration">⏩ ${rateLabel}</button>
          <button type="button" class="btn btn-secondary" style="font-size:0.78rem; font-weight:800;" onclick="window.PH_CAPSULES_445._mute()" title="Activer ou couper la voix">${st.muted ? '🔇 Muet' : '🔊 Voix'}</button>
          <button type="button" class="btn btn-success" style="font-size:0.78rem; font-weight:900;" onclick="window.PH_CAPSULES_445._practice()">🎯 Exercice →</button>
        </div>
      </div>
    </div>`;
  }

  window.PH_CAPSULES_445 = {
    open: openModal,
    close: closeModal,
    hasChapter: (chId) => Boolean(CAPSULES_DB[chId]),
    hasPart: (chId, partId) => Boolean(CAPSULES_DB[chId] && CAPSULES_DB[chId].capsules.some(c => c.id === partId)),
    countForChapter: (chId) => CAPSULES_DB[chId] ? CAPSULES_DB[chId].capsules.length : 0,
    _pick: selectCapsule,
    _play: togglePlay,
    _go: goScene,
    _quiz: answerQuiz,
    _rate: cycleRate,
    _mute: toggleMute,
    _practice: goPracticeAfterCapsule
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_capsules_tuto_v445',
      cat: '🎬 Vidéos',
      icon: '🎬',
      label: 'Capsules Vidéo & Tutos Animés — Ch. 3 Nombres relatifs (6 capsules parlées)',
      kw: 'video tuto capsule cours methode nombres relatifs addition soustraction signes priorites audio',
      run: () => openModal('nombres-relatifs', 'cours')
    });
  }
})();
