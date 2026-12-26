/* ==========================================================================
 * MODULES PÉDAGOGIQUES v145 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 *   1. 🔍 Palette de commandes universelle (Ctrl+K) + ⭐ Favoris TBI
 *   2. 🖐️ Sondage Éclair « 4 Doigts / Ardoises » au TBI (24 Q diagnostiques)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const norm = (s) => String(s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  /* ========================================================================
   * 1. 🔍 PALETTE DE COMMANDES UNIVERSELLE (Ctrl+K) & ⭐ FAVORIS TBI
   * ======================================================================== */
  const FAV_KEY = 'ph_maths4e_tbi_favs_v1';
  const DEFAULT_FAVS = ['tool_auto', 'tool_poll', 'tool_rot', 'tool_end'];

  function loadFavIds() {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr.slice(0, 6);
      }
    } catch (e) {}
    return [...DEFAULT_FAVS];
  }
  function saveFavIds(ids) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(ids.slice(0, 6))); } catch (e) {}
  }

  const extraCmdItems = [];
  window.registerCmdTool = function (item) {
    if (!item || !item.id) return;
    const idx = extraCmdItems.findIndex(x => x.id === item.id);
    if (idx >= 0) extraCmdItems[idx] = item;
    else extraCmdItems.push(item);
  };

  function isStudentPortalPage() {
    return Boolean(document.getElementById('aventurePanel')) || !document.getElementById('hubView');
  }

  function buildCommandCatalog() {
    if (isStudentPortalPage()) {
      const studentAllowedExtra = extraCmdItems.filter(it => !String(it.id || '').startsWith('pdf_'));
      const stuItems = [
        ...studentAllowedExtra,
        { id: 'stu_tab_parc', cat: '⛵ Parcours',  icon: '⛵', label: 'Parcours Cap Saint-Pierre (Défis & Badges)', kw: 'parcours aventure badges missions', run: () => window.switchStudentTab && window.switchStudentTab('aventure') },
        { id: 'stu_tab_exos', cat: '🎮 Exos',      icon: '🎮', label: 'Exerciseurs Interactifs 4e (12 thèmes)', kw: 'exerciceurs entrainement interactif', run: () => window.switchStudentTab && window.switchStudentTab('exerciceurs') },
        { id: 'stu_tab_auto', cat: '⚡ Flash',     icon: '⚡', label: 'Automatismes Flash & Prépa DNB', kw: 'automatismes flash brevet dnb calcul mental', run: () => window.switchStudentTab && window.switchStudentTab('automatismes') },
        { id: 'stu_tab_jeux', cat: '🕹️ Jeux',      icon: '🕹️', label: 'Salle de Jeux Maths (Solo / Duo)', kw: 'jeux morpion puissance 4 cadenas memory', run: () => window.switchStudentTab && window.switchStudentTab('jeux') },
        { id: 'stu_manip',    cat: '🧱 Manip',     icon: '🧱', label: 'Manipulateurs Visuels (31 outils interactifs)', kw: 'manipulateurs tuiles balance pythagore thales cosinus moyenne', run: () => window.openManipLab && window.openManipLab('home') },
        { id: 'stu_vlab',     cat: '🎬 Labo',      icon: '🎬', label: 'Labo Animations Visuelles (22 modules)', kw: 'animations labo visuel fractions relatifs equations', run: () => window.openVisualLab && window.openVisualLab() },
        { id: 'stu_hist',     cat: '📜 Histoire',  icon: '📜', label: 'Galerie « Les maths ont une histoire »', kw: 'histoire mathematiciens thales pythagore euler lovelace', run: () => window.open('mathematiciens.html', '_blank', 'noopener') },
        { id: 'tool_calc',    cat: '🧮 Outil',     icon: '🧮', label: 'Calculatrice Collège (PGCD, PPCM, Fractions)', kw: 'calculatrice casio ti pgcd ppcm', run: () => window.toggleCalc && window.toggleCalc() },
        { id: 'tool_dark',    cat: '🌙 Affichage', icon: '🌙', label: 'Basculer Mode Sombre / Clair', kw: 'sombre dark mode clair theme nuit', run: () => window.toggleDarkMode && window.toggleDarkMode() }
      ];
      const seenIds = new Set();
      return stuItems.filter(it => {
        if (!it || !it.id || seenIds.has(it.id)) return false;
        seenIds.add(it.id);
        return true;
      });
    }

    const items = [...extraCmdItems,
      // Outils & Rituels TBI
      { id: 'tool_auto',   cat: '⚡ Rituel',   icon: '⚡', label: 'Automatismes Flash (39 officiels)', kw: 'flash calcul mental rituel', run: () => window.launchAutomatismesFlash && window.launchAutomatismesFlash() },
      { id: 'tool_poll',   cat: '🖐️ TBI',     icon: '🖐️', label: 'Sondage Éclair 4 Doigts / Ardoises', kw: 'qcm sondage vote diagnostic doigts', run: () => openPoll4Modal() },
      { id: 'tool_oral',   cat: '🎤 Rituel',  icon: '🎤', label: 'Rituel Oral Maths 2 min (20 cartes + grille)', kw: 'oral argumenter justifier 2 min chrono', run: () => window.openOralRitualModal && window.openOralRitualModal() },
      { id: 'tool_vfx',    cat: '⚡ Rituel',  icon: '⚡', label: 'Défi Vrai ou Faux Éclair (30 affirmations + Combo)', kw: 'vrai faux eclair combo piege', run: () => window.openVfxModal && window.openVfxModal() },
      { id: 'tool_cup',    cat: '🏆 Classe',  icon: '🏆', label: 'Coupe des Îlots (Scores persistants + Podium TBI)', kw: 'coupe ilots equipes points podium score', run: () => window.openCupIslandsModal && window.openCupIslandsModal() },
      { id: 'tool_radar',  cat: '📊 Classe',  icon: '📊', label: 'Radar Groupes de Besoin (Analyse codes Pronote)', kw: 'radar groupes besoin remediation pronote codes', run: () => window.openNeedGroupsModal && window.openNeedGroupsModal() },
      { id: 'tool_exp',    cat: '✍️ TBI/PDF', icon: '✍️', label: 'Créateur Énoncé Express TBI / PDF (Clavier maths)', kw: 'enonce express creer projeter clavier maths pdf', run: () => window.openExpressPromptModal && window.openExpressPromptModal() },
      { id: 'tool_rot',    cat: '⏱️ Classe',  icon: '⏱️', label: 'Rotations d’Ateliers en Îlots', kw: 'ateliers groupes ilots chrono tournant', run: () => window.openRotationModal && window.openRotationModal() },
      { id: 'tool_diapo',  cat: '🎬 TBI',     icon: '🎬', label: 'Mode Diaporama de Séance (Plein écran TBI)', kw: 'diaporama presentation telecommande plein ecran', run: () => window.openSlideshowMode && window.openSlideshowMode() },
      { id: 'tool_end',    cat: '📋 Séance',  icon: '📋', label: 'Fin de Séance & Devoirs Pronote', kw: 'devoirs pronote qr code prochain cours', run: () => window.openEndSessionModal && window.openEndSessionModal() },
      { id: 'tool_geo',    cat: '📐 TBI',     icon: '📐', label: 'Instruments Géométrie TBI (Règle, Équerre, Rapporteur)', kw: 'regle equerre rapporteur angle', run: () => window.toggleGeoToolsDock && window.toggleGeoToolsDock(true) },
      { id: 'tool_calc',   cat: '🧮 Outil',   icon: '🧮', label: 'Calculatrice TI-Collège+ / Casio fx-92', kw: 'calculatrice casio ti pgcd ppcm verif', run: () => window.toggleCalc && window.toggleCalc() },
      { id: 'tool_dnl',    cat: '🇬🇧 DNL',    icon: '🇬🇧', label: 'Atelier Maths in English (Quiz, Consignes, Lexique Audio)', kw: 'anglais english dnl glossaire lexique audio', run: () => window.openDnlModal && window.openDnlModal() },
      { id: 'tool_scr',    cat: '🐱 Algo',    icon: '🐱', label: 'Blocs Scratch dans l’ordre (10 défis)', kw: 'scratch algo algorithme brevet blocs', run: () => window.openScratchOrderModal && window.openScratchOrderModal() },
      { id: 'tool_comp',   cat: '📋 TBI',     icon: '📋', label: 'Comparateur de Copies / 2 Méthodes', kw: 'copies photo methodes correction competences', run: () => window.openComparatorModal && window.openComparatorModal() },
      { id: 'tool_enig',   cat: '💡 Rituel',  icon: '💡', label: 'Énigme de la Semaine (36 + Affiche A4)', kw: 'enigme logique semaine affiche', run: () => window.openEnigmaModal && window.openEnigmaModal() },
      { id: 'tool_taches', cat: '🧩 Rituel',  icon: '🧩', label: 'Tâches Complexes (12 + Coups de pouce)', kw: 'tache complexe probleme prise initiative', run: () => window.openComplexTasksModal && window.openComplexTasksModal() },
      { id: 'tool_err',    cat: '🕵️ Rituel',  icon: '🕵️', label: 'Trouve l’erreur ! (44 copies)', kw: 'erreur copie piege', run: () => window.openErrorRitual && window.openErrorRitual('all') },
      { id: 'tool_dict',   cat: '🎙️ Audio',   icon: '🎙️', label: 'Calcul Mental Dicté (Audio)', kw: 'dictee audio calcul mental', run: () => window.openDictationModal && window.openDictationModal() },
      { id: 'tool_wheel',  cat: '🎡 TBI',     icon: '🎡', label: 'Roue de la Fortune (Tirage élèves)', kw: 'roue hasard tirage eleve', run: () => window.openWheelModal && window.openWheelModal('students') },
      { id: 'tool_can',    cat: '🏃‍♂️ Épreuve', icon: '🏃‍♂️', label: 'Course aux Nombres (30 Q • 9 min)', kw: 'can course nombres', run: () => window.openCourseNombresModal && window.openCourseNombresModal() },
      { id: 'tool_belts',  cat: '🥋 Calcul',  icon: '🥋', label: 'Ceintures de Calcul (7 niveaux)', kw: 'ceintures calcul', run: () => window.openBeltsModal && window.openBeltsModal() },
      { id: 'tool_dnb',    cat: '🎓 Brevet',  icon: '🎓', label: 'Épreuve DNB (/6 • 20 min)', kw: 'brevet dnb epreuve', run: () => window.openDnbModal && window.openDnbModal() },
      { id: 'tool_duel',   cat: '⚔️ TBI',     icon: '⚔️', label: 'Duel TBI (Split-Screen)', kw: 'duel deux joueurs', run: () => window.openDuelModal && window.openDuelModal('hub') },
      // Documents & PDF
      { id: 'pdf_rev',     cat: '🖨️ PDF',     icon: '📄', label: 'Fiche Révision Contrôle 1 page A4 (PDF + QR + Corrigé)', kw: 'fiche revision controle ds a4 pdf', run: () => window.openRevSheetModal && window.openRevSheetModal() },
      { id: 'pdf_cm2',     cat: '🖨️ PDF',     icon: '🧮', label: 'Fiche Calcul Mental Chrono 2/A4 (PDF A/B + Corrigé)', kw: 'calcul mental chrono fiche a4 pdf', run: () => window.openCmChronoModal && window.openCmChronoModal() },
      { id: 'pdf_dm',      cat: '🖨️ PDF',     icon: '📄', label: 'Générateur de Devoir Maison (DM) Clé en main', kw: 'dm devoir maison pdf corrige', run: () => window.openDmGeneratorModal && window.openDmGeneratorModal() },
      { id: 'pdf_eval',    cat: '🖨️ PDF',     icon: '📝', label: 'Évaluation / Révision multi-chapitres (PDF)', kw: 'evaluation controle ds sujet', run: () => window.openEvalModal && window.openEvalModal('hub') },
      { id: 'pdf_tarsia',  cat: '🖨️ PDF',     icon: '🔺', label: 'Puzzles Tarsia / Triominos (PDF)', kw: 'tarsia triomino puzzle decouper', run: () => window.openTarsiaModal && window.openTarsiaModal() },
      { id: 'pdf_domino',  cat: '🖨️ PDF',     icon: '🧩', label: 'Dominos Mathématiques 12/16 pièces (PDF)', kw: 'dominos chaine decouper', run: () => window.openDominoModal && window.openDominoModal() },
      { id: 'pdf_maze',    cat: '🖨️ PDF',     icon: '🌀', label: 'Labyrinthes Maths (PDF)', kw: 'labyrinthe autonomie', run: () => window.openMazeModal && window.openMazeModal() },
      { id: 'pdf_pixel',   cat: '🖨️ PDF',     icon: '🎨', label: 'Pixel Art Mystère (PDF)', kw: 'pixel art coloriage', run: () => window.openPixelArtModal && window.openPixelArtModal() },
      { id: 'pdf_mots',    cat: '🖨️ PDF',     icon: '🔤', label: 'Mots Mêlés Vocabulaire (PDF)', kw: 'mots meles vocabulaire', run: () => window.openGlossaryModal && window.openGlossaryModal('wordsearch', false) },
      { id: 'pdf_carnet',  cat: '🖨️ PDF',     icon: '📚', label: 'Carnet de Méthodes (Formulaire)', kw: 'carnet methode lecon formulaire', run: () => window.openMethodModal && window.openMethodModal('carnet') },
      // Classe & Suivi
      { id: 'cls_prog',    cat: '👥 Classe',  icon: '📅', label: 'Frise Suivi de Progression Annuelle par classe', kw: 'progression annuelle frise chapitres classes', run: () => window.openAnnualProgModal && window.openAnnualProgModal() },
      { id: 'cls_bilan',   cat: '👥 Classe',  icon: '📊', label: 'Bilan Classe, DNB & Matrice', kw: 'bilan matrice suivi stats classe', run: () => window.openClassBilanModal && window.openClassBilanModal() },
      { id: 'cls_bull',    cat: '👥 Classe',  icon: '✍️', label: 'Aide aux Appréciations de Bulletin (Pronote)', kw: 'bulletin appreciation pronote trimestre', run: () => window.openBulletinModal && window.openBulletinModal() },
      { id: 'cls_verif',   cat: '👥 Classe',  icon: '🔍', label: 'Vérifier des codes Pronote (Lot)', kw: 'verifier code pronote lot', run: () => window.openCodeVerifierModal && window.openCodeVerifierModal('batch') },
      { id: 'cls_seat',    cat: '👥 Classe',  icon: '🪑', label: 'Plan de classe interactif (TBI)', kw: 'plan classe places', run: () => window.openSeatingModal && window.openSeatingModal() },
      { id: 'cls_ilots',   cat: '👥 Classe',  icon: '👥', label: 'Îlots & Groupes TBI (Plein écran)', kw: 'ilots groupes aleatoire', run: () => window.openPickerModal && window.openPickerModal('groups') },
      { id: 'cls_eleves',  cat: '🎓 Portail', icon: '🎓', label: 'Ouvrir le Portail Élèves', kw: 'eleves portail', run: () => window.open('eleves.html', '_blank', 'noopener') },
      { id: 'tool_dark',   cat: '🌙 Affichage', icon: '🌙', label: 'Basculer Mode Sombre / Clair', kw: 'sombre dark mode clair theme', run: () => window.toggleDarkMode && window.toggleDarkMode() }
    ];

    // 14 Jeux TBI
    const games = [
      ['morpion', '⭕ Morpion Maths'], ['connect4', '🔴 Puissance 4'], ['battleship', '🚢 Bataille Navale'],
      ['bingo', '🎱 Bingo Maths'], ['padlock', '🔐 Cadenas Escape'], ['memory', '🃏 Memory / Dominos'],
      ['rally', '⚡ Quiz Îlots'], ['pyramid', '🏔️ Pyramide 4e'], ['relay', '🏁 Relais Îlots'],
      ['ceb', '🔢 Compte est Bon'], ['calcpyr', '🧱 Pyramides Calcul'], ['magicsudo', '🔢 Carré Magique / Sudomath'],
      ['taboo', '🗣️ Taboo Maths (40 cartes)'], ['tournament', '🏆 Tournoi d’îlots']
    ];
    games.forEach(([key, lbl]) => {
      items.push({
        id: `game_${key}`, cat: '🎮 Jeu TBI', icon: '🎮', label: lbl, kw: `jeu tbi ${key}`,
        run: () => window.openGamesModal && window.openGamesModal(key)
      });
    });

    // 22 Modules du Labo Animations
    const labs = [
      ['pythagore', 'Pythagore'], ['relatifs', 'Relatifs'], ['fractions', 'Fractions'], ['equations', 'Équations (Balance)'],
      ['thales', 'Thalès'], ['cosinus', 'Cosinus'], ['puissances', 'Puissances'], ['stats', 'Moyenne & Médiane'],
      ['probas', 'Probabilités'], ['volumes', 'Volumes 3D'], ['transfo', 'Transformations'], ['barres', 'Modèles en Barres'],
      ['tableur', 'Tableur Collège DNB'], ['conversions', 'Tableau de Conversions'], ['droite', 'Droite Graduée (Relatifs/Fractions/√n)'],
      ['diagrammes', 'Diagrammes & Angles (360°)']
    ];
    labs.forEach(([key, lbl]) => {
      items.push({
        id: `lab_${key}`, cat: '🎬 Labo', icon: '🎬', label: `Labo : ${lbl}`, kw: `animation labo visuel ${key}`,
        run: () => { if (window.openVisualLab) { window.openVisualLab(); if (window.switchVisualLabTab) window.switchVisualLabTab(key); } }
      });
    });

    // Outils secondaires garantis dans Ctrl+K (v440 — zéro perte de fonctionnalité)
    [
      { id: 'cmd_daily_tbi',     cat: '📅 Rituel',  icon: '📅', label: 'Corriger le Défi du jour (TBI)', kw: 'defi jour rituel corriger 3 questions', run: () => window.openDailyChallengeTbiModal && window.openDailyChallengeTbiModal(0) },
      { id: 'cmd_interro_flash', cat: '🖨️ PDF',     icon: '⚡', label: 'Interro Flash 5 min A/B (4/A4 PDF)', kw: 'interro flash 5 min controle court pdf', run: () => window.openInterroFlashModal && window.openInterroFlashModal() },
      { id: 'cmd_pdt_hub',       cat: '🖨️ PDF',     icon: '🗺️', label: 'Plan de travail différencié (PDT PDF)', kw: 'pdt plan travail differencie autonomie pdf', run: () => window.openPdtModal && window.openPdtModal('hub') },
      { id: 'cmd_obj_contract',  cat: '🖨️ PDF',     icon: '🎯', label: 'Contrats d’objectifs (PDF)', kw: 'contrat objectifs feuille route pdf', run: () => window.openObjectifsModal && window.openObjectifsModal(null, 'contract') },
      { id: 'cmd_obj_track',     cat: '📊 Suivi',   icon: '🎯', label: 'Suivi des objectifs par classe', kw: 'suivi objectifs classe maitrise', run: () => window.openObjectifsModal && window.openObjectifsModal(null, 'track') },
      { id: 'cmd_cross_num',     cat: '🖨️ PDF',     icon: '🧩', label: 'Nombres Croisés (2/A4 + Corrigé)', kw: 'nombres croises mots croises calculs jeux papier pdf', run: () => window.openCrossNumbersModal && window.openCrossNumbersModal() },
      { id: 'cmd_fc_pdf_rv',     cat: '🖨️ PDF',     icon: '🃏', label: 'Flashcards PDF recto-verso', kw: 'flashcards cartes memoire recto verso pdf', run: () => window.openFlashcardsModal && window.openFlashcardsModal('hub') },
      { id: 'cmd_geo_dock',      cat: '📐 TBI',     icon: '📐', label: 'Instruments Géométrie TBI (Règle/Équerre/Compas)', kw: 'instruments geometrie regle equerre rapporteur compas', run: () => window.toggleGeoToolsDock && window.toggleGeoToolsDock(true) },
      { id: 'cmd_rev_pack',      cat: '📦 Classe',  icon: '📦', label: 'Pack Révision Contrôle (1 lien / QR)', kw: 'pack revision controle lien qr', run: () => window.openRevisionPackModal && window.openRevisionPackModal() },
      { id: 'cmd_mission_prn',   cat: '🎯 Classe',  icon: '🎯', label: 'Créer une Mission Pronote (Lien / QR)', kw: 'mission pronote devoir lien qr', run: () => window.openMissionModal && window.openMissionModal() },
      { id: 'cmd_qr_eleves',     cat: '📱 TBI',     icon: '📱', label: 'QR Code Portail Élèves', kw: 'qr code portail eleves lien projection', run: () => window.openQrModal && window.openQrModal('eleves.html', 'Portail Élèves — Maths 4e') },
      { id: 'cmd_qr_jeux',       cat: '📱 TBI',     icon: '📱', label: 'QR Code Salle de Jeux Élèves', kw: 'qr code salle jeux eleves', run: () => window.openQrModal && window.openQrModal('eleves.html?tab=jeux', 'Salle de Jeux Élèves (vs Ordinateur)') },
      { id: 'cmd_open_eleves',   cat: '🎓 Portail', icon: '🎓', label: 'Ouvrir le Portail Élèves (nouvel onglet)', kw: 'portail eleves ouvrir apercu', run: () => window.open('eleves.html', '_blank', 'noopener') },
      { id: 'cmd_cloud_dash',    cat: '☁️ Suivi',   icon: '☁️', label: 'Suivi Cloud & Codes Élèves (Supabase)', kw: 'suivi cloud supabase codes eleves tableau bord prep ds', run: () => window.openCloudSyncModal && window.openCloudSyncModal('dash') },
      { id: 'cmd_classes_set',   cat: '⚙️ Régl.',   icon: '👥', label: 'Classes & Élèves (Gestion des listes)', kw: 'classes eleves liste gestion parametres', run: () => window.openSettingsModal && window.openSettingsModal('classes') },
      { id: 'cmd_prefs_set',     cat: '⚙️ Régl.',   icon: '⚙️', label: 'Réglages affichage & sons', kw: 'reglages preferences sons affichage', run: () => window.openSettingsModal && window.openSettingsModal('prefs') },
      { id: 'cmd_edt_sched',     cat: '📅 Classe',  icon: '📅', label: 'Emploi du temps (Semaines A / B)', kw: 'emploi temps edt horaire cloche', run: () => window.openScheduleModal && window.openScheduleModal() },
      { id: 'cmd_calc_guide',    cat: '🧮 Outils',  icon: '📱', label: 'Guide Casio / TI Collège', kw: 'guide casio ti calculatrice touches', run: () => window.openCalcGuideModal && window.openCalcGuideModal() },
      { id: 'cmd_rgpd_info',     cat: '🔒 Légal',   icon: '🔒', label: 'Infos RGPD & Confidentialité', kw: 'rgpd confidentialite donnees pii', run: () => window.openRgpdModal && window.openRgpdModal() },
      { id: 'cmd_exp_json',      cat: '💾 Backup',  icon: '💾', label: 'Exporter réglages (.json)', kw: 'exporter sauvegarde backup json', run: () => window.exportBackupJson && window.exportBackupJson() },
      { id: 'cmd_imp_json',      cat: '💾 Backup',  icon: '📂', label: 'Importer réglages (.json)', kw: 'importer restaurer backup json', run: () => { const el = document.getElementById('importJsonInput'); if (el) el.click(); } }
    ].forEach(it => items.push(it));

    // 19 Chapitres
    if (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) {
      CHAPTERS.forEach(ch => {
        items.push({
          id: `ch_${ch.id}`, cat: '📚 Chapitre', icon: '📚', label: `${ch.tag} — ${ch.title}`, kw: `chapitre cours seance ${ch.id}`,
          run: () => window.openChapterSession && window.openChapterSession(ch.id)
        });
      });
    }
    return items;
  }

  let cmdkQuery = '';
  let cmdkSelIdx = 0;
  let cmdkFiltered = [];

  function ensureCmdPaletteModal() {
    let m = document.getElementById('cmdPaletteModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'cmdPaletteModal';
      m.className = 'modal-overlay';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.style.cssText = 'display:none; position:fixed; inset:0; z-index:420; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      m.addEventListener('click', (e) => { if (e.target === m) closeCmdPalette(); });
      m.innerHTML = `
        <div class="modal cmdk-box" style="background:var(--bg-card,#ffffff); color:var(--text-main,#0f172a); border-radius:18px; width:100%; max-width:640px; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.45);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <strong style="font-size:1.05rem;">🔍 Accès rapide (Ctrl+K)</strong>
            <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="closeCmdPalette()">✕ Fermer</button>
          </div>
          <input type="search" id="cmdkInput" class="cmdk-input" placeholder="Rechercher un exerciceur, un manipulateur, un jeu..." oninput="cmdkOnInput(this.value)" autocomplete="off">
          <div id="cmdkList" class="cmdk-list"></div>
        </div>`;
      document.body.appendChild(m);
    }
    return m;
  }

  function openCmdPalette() {
    cmdkQuery = '';
    cmdkSelIdx = 0;
    const m = ensureCmdPaletteModal();
    if (!m) return;
    if (m.style && m.style.position === 'fixed') m.style.display = 'flex';
    m.classList.add('open');
    renderCmdPalette();
    setTimeout(() => {
      const inp = document.getElementById('cmdkInput');
      if (inp) { inp.value = ''; inp.focus(); }
    }, 20);
  }

  function closeCmdPalette() {
    const m = document.getElementById('cmdPaletteModal');
    if (m) {
      m.classList.remove('open');
      if (m.style && m.style.position === 'fixed') m.style.display = 'none';
    }
  }

  function toggleFavItem(id, ev) {
    if (ev) { ev.stopPropagation(); ev.preventDefault(); }
    let favs = loadFavIds();
    if (favs.includes(id)) favs = favs.filter(x => x !== id);
    else favs = [id, ...favs].slice(0, 6);
    saveFavIds(favs);
    renderCmdPalette();
    renderHubFavoritesBar();
  }

  function runCmdPaletteItem(idx) {
    const item = cmdkFiltered[idx];
    if (!item) return;
    closeCmdPalette();
    try { item.run(); } catch (e) { console.error('[Ctrl+K]', e); }
  }

  function cmdkSetSel(i, shouldScroll = false) {
    if (cmdkSelIdx === i) return;
    cmdkSelIdx = i;
    const listEl = document.getElementById('cmdkList');
    if (!listEl) return;
    const items = listEl.querySelectorAll('.cmdk-item');
    items.forEach((el, idx) => el.classList.toggle('is-selected', idx === i));
    if (shouldScroll && items[i]) {
      items[i].scrollIntoView({ block: 'nearest' });
    }
  }

  function renderCmdPalette() {
    const listEl = document.getElementById('cmdkList');
    if (!listEl) return;
    const catalog = buildCommandCatalog();
    const favs = loadFavIds();
    const q = norm(cmdkQuery);

    if (!q) {
      // Afficher d'abord les Favoris puis les outils les plus utilisés
      const favItems = favs.map(id => catalog.find(x => x.id === id)).filter(Boolean);
      const rest = catalog.filter(x => !favs.includes(x.id)).slice(0, 14);
      cmdkFiltered = [...favItems, ...rest];
    } else {
      const terms = q.split(/\s+/).filter(Boolean);
      cmdkFiltered = catalog.filter(it => {
        const hay = norm(`${it.label} ${it.cat} ${it.kw}`);
        return terms.every(t => hay.includes(t));
      }).slice(0, 18);
    }
    if (cmdkSelIdx >= cmdkFiltered.length) cmdkSelIdx = 0;

    if (!cmdkFiltered.length) {
      listEl.innerHTML = `<div style="padding:20px; text-align:center; color:var(--text-muted); font-weight:700;">Aucun outil, jeu ou chapitre trouvé pour « ${esc(cmdkQuery)} ».</div>`;
      return;
    }

    listEl.innerHTML = cmdkFiltered.map((it, i) => {
      const isFav = favs.includes(it.id);
      return `
        <div class="cmdk-item ${i === cmdkSelIdx ? 'is-selected' : ''}" onclick="runCmdPaletteItem(${i})" onmouseenter="cmdkSetSel(${i})">
          <span class="cmdk-cat">${esc(it.cat)}</span>
          <span class="cmdk-lbl">${esc(it.label)}</span>
          <button type="button" class="cmdk-star ${isFav ? 'is-fav' : ''}" onclick="toggleFavItem('${it.id}', event)" title="${isFav ? 'Retirer des Favoris TBI' : 'Épingler dans mes Favoris TBI'}">${isFav ? '⭐' : '☆'}</button>
        </div>`;
    }).join('');
  }

  function renderHubFavoritesBar() {
    const bar = document.getElementById('hubFavBar');
    if (!bar) return;
    const catalog = buildCommandCatalog();
    const favs = loadFavIds();
    const favItems = favs.map(id => catalog.find(x => x.id === id)).filter(Boolean);

    bar.innerHTML = `
      <span class="hub-fav-lbl">⭐ Favoris TBI :</span>
      ${favItems.map(it => `<button type="button" class="hub-fav-chip" onclick="runCmdById('${it.id}')">${esc(it.icon)} ${esc(it.label.split('(')[0].trim())}</button>`).join('')}
      <button type="button" class="hub-fav-edit" onclick="openCmdPalette()" title="Rechercher un outil ou personnaliser mes Favoris (Ctrl+K)">🔍 Tout chercher (Ctrl+K)</button>
    `;
  }

  function runCmdById(id) {
    const item = buildCommandCatalog().find(x => x.id === id);
    if (item && typeof item.run === 'function') item.run();
  }

  // Raccourci global Ctrl+K / Cmd+K
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const m = ensureCmdPaletteModal();
      if (m.classList.contains('open')) closeCmdPalette();
      else openCmdPalette();
      return;
    }
    const m = document.getElementById('cmdPaletteModal');
    if (!m || !m.classList.contains('open')) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      cmdkSetSel((cmdkSelIdx + 1) % Math.max(1, cmdkFiltered.length), true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      cmdkSetSel((cmdkSelIdx - 1 + Math.max(1, cmdkFiltered.length)) % Math.max(1, cmdkFiltered.length), true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runCmdPaletteItem(cmdkSelIdx);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeCmdPalette();
    }
  });

  /* ========================================================================
   * 2. 🖐️ SONDAGE ÉCLAIR « 4 DOIGTS / ARDOISES » AU TBI (24 Q DIAGNOSTIQUES)
   * ======================================================================== */
  const POLL4_BANK = [
    { theme: 'Relatifs', q: 'Combien vaut (−5)² ?', opts: ['−25', '25', '−10', '10'], ok: 1, diag: 'Les parenthèses incluent le signe « − » : (−5)² = (−5) × (−5) = +25 (alors que −5² = −25).' },
    { theme: 'Relatifs', q: 'Combien vaut −5² ?', opts: ['25', '−25', '−10', '10'], ok: 1, diag: 'Sans parenthèses, le carré ne porte que sur le 5 : −(5 × 5) = −25 !' },
    { theme: 'Relatifs', q: 'Combien vaut −3 + 4 × (−2) ?', opts: ['−2', '2', '−11', '11'], ok: 2, diag: 'Priorité à la multiplication ! 4 × (−2) = −8, puis −3 + (−8) = −11.' },
    { theme: 'Relatifs', q: 'Combien vaut 6 − (−4) ?', opts: ['2', '−2', '−10', '10'], ok: 3, diag: 'Soustraire un nombre négatif revient à ajouter son opposé : 6 + 4 = 10.' },
    { theme: 'Fractions', q: 'Combien vaut 1/2 + 1/3 ?', opts: ['2/5', '5/6', '1/5', '2/6'], ok: 1, diag: 'On n’additionne JAMAIS les dénominateurs ! Il faut mettre au même dénominateur (6) : 3/6 + 2/6 = 5/6.' },
    { theme: 'Fractions', q: 'Combien vaut 2/3 × 4/5 ?', opts: ['8/15', '6/8', '10/12', '8/8'], ok: 0, diag: 'Pour multiplier deux fractions, on multiplie numérateurs ensemble et dénominateurs ensemble : 8/15.' },
    { theme: 'Fractions', q: 'Diviser par 3/4 revient à multiplier par…', opts: ['−3/4', '3/4', '4/3', '1/4'], ok: 2, diag: 'Diviser par une fraction, c’est multiplier par son INVERSE (on échange numérateur et dénominateur).' },
    { theme: 'Pythagore', q: 'Dans ABC rectangle en A, quelle est l’égalité de Pythagore ?', opts: ['AB² + BC² = AC²', 'AB² + AC² = BC²', 'AC² + BC² = AB²', 'AB + AC = BC'], ok: 1, diag: 'L’hypoténuse est le côté opposé à l’angle droit A, donc [BC]. Elle est toujours seule d’un côté !' },
    { theme: 'Pythagore', q: 'Si BC² = 49, combien vaut la longueur BC ?', opts: ['24,5', '7', '98', '2 401'], ok: 1, diag: 'On utilise la racine carrée √49 = 7 (et surtout pas ÷ 2 !).' },
    { theme: 'Pythagore', q: 'Dans un triangle rectangle, pour calculer un côté de l’angle droit, on fait…', opts: ['Une addition', 'Une soustraction', 'Une multiplication', 'Une division'], ok: 1, diag: 'On cherche un côté plus petit que l’hypoténuse → on SOUSTRAIT les carrés !' },
    { theme: 'Calcul littéral', q: 'Combien vaut 3x + 5x ?', opts: ['8x²', '15x', '8x', '8 + x'], ok: 2, diag: 'On additionne les coefficients des termes de même famille : 3x + 5x = 8x (la puissance ne change pas !).' },
    { theme: 'Calcul littéral', q: 'Combien vaut 3x × 5x ?', opts: ['8x', '15x', '15x²', '8x²'], ok: 2, diag: 'En multiplication : 3 × 5 = 15 ET x × x = x², donc 15x².' },
    { theme: 'Calcul littéral', q: 'Développe 3(x + 4) :', opts: ['3x + 4', '3x + 7', '3x + 12', '12x'], ok: 2, diag: 'Piège classique : il faut distribuer le 3 sur les DEUX termes (3×x + 3×4 = 3x + 12).' },
    { theme: 'Calcul littéral', q: 'Développe −2(x − 5) :', opts: ['−2x − 10', '−2x + 10', '−2x − 5', '2x + 10'], ok: 1, diag: 'Règle des signes : (−2) × (−5) = +10 !' },
    { theme: 'Équations', q: 'Quelle est la solution de 3x = 18 ?', opts: ['x = 15', 'x = 21', 'x = 6', 'x = 54'], ok: 2, diag: 'Entre 3 et x il y a une multiplication : on divise donc par 3 (et non pas −3 !).' },
    { theme: 'Équations', q: 'Quelle est la solution de 2x + 5 = 13 ?', opts: ['x = 9', 'x = 4', 'x = 16', 'x = 6'], ok: 1, diag: 'D’abord −5 des deux côtés (2x = 8), puis ÷2 → x = 4.' },
    { theme: 'Puissances', q: 'Combien vaut 10³ × 10² ?', opts: ['10⁶', '10⁵', '20⁵', '100⁵'], ok: 1, diag: 'Produit de puissances de 10 : on ADDITIONNE les exposants (3 + 2 = 5).' },
    { theme: 'Puissances', q: 'Combien vaut 10⁻² ?', opts: ['−100', '−20', '0,01', '0,2'], ok: 2, diag: 'Un exposant négatif ne rend PAS le nombre négatif ! 10⁻² = 1/100 = 0,01.' },
    { theme: 'Puissances', q: 'Quelle est la notation scientifique de 45 000 ?', opts: ['45 × 10³', '4,5 × 10⁴', '0,45 × 10⁵', '4,5 × 10⁻⁴'], ok: 1, diag: 'Le nombre devant ×10ⁿ doit être compris entre 1 et 10 (exclu) : 4,5 × 10⁴.' },
    { theme: 'Proportionnalité', q: 'Augmenter un prix de 20 %, c’est le multiplier par…', opts: ['0,20', '0,80', '1,20', '20'], ok: 2, diag: '100 % + 20 % = 120 % = 1,20.' },
    { theme: 'Proportionnalité', q: 'Baisser un prix de 15 %, c’est le multiplier par…', opts: ['0,15', '0,85', '1,15', '−0,15'], ok: 1, diag: '100 % − 15 % = 85 % = 0,85.' },
    { theme: 'Grandeurs', q: '1 h 30 min en heures décimales vaut…', opts: ['1,3 h', '1,30 h', '1,5 h', '1,75 h'], ok: 2, diag: '30 minutes = une demi-heure = 0,5 h → 1,5 h (attention au piège 1,3 h !).' },
    { theme: 'Statistiques', q: 'Quelle est la médiane de la série : 8 ; 12 ; 15 ; 18 ; 20 ?', opts: ['14,6', '15', '12', '18'], ok: 1, diag: 'La série est rangée par ordre croissant (5 valeurs) : la valeur du milieu est la 3e, soit 15.' },
    { theme: 'Cosinus', q: 'Dans un triangle rectangle, cos(angle) = …', opts: ['Hypoténuse / Adjacent', 'Adjacent / Hypoténuse', 'Opposé / Hypoténuse', 'Adjacent × Hypoténuse'], ok: 1, diag: 'Moyen mnémotechnique CAH : Cosinus = Adjacent ÷ Hypoténuse (toujours ≤ 1 !).' }
  ];

  const pollState = {
    theme: 'all',
    idx: 0,
    revealed: false,
    customMode: false,
    customQ: 'Quelle est la bonne réponse ?',
    customOpts: ['Réponse A', 'Réponse B', 'Réponse C', 'Réponse D'],
    customOk: 0
  };

  function getFilteredPolls() {
    return pollState.theme === 'all' ? POLL4_BANK : POLL4_BANK.filter(p => p.theme === pollState.theme);
  }

  function openPoll4Modal() {
    pollState.revealed = false;
    renderPoll4Modal();
    const m = document.getElementById('poll4Modal');
    if (m) m.classList.add('open');
  }

  function closePoll4Modal() {
    const m = document.getElementById('poll4Modal');
    if (m) m.classList.remove('open');
  }

  function renderPoll4Modal() {
    const body = document.getElementById('poll4ModalBody');
    if (!body) return;
    const themes = [...new Set(POLL4_BANK.map(p => p.theme))];
    const list = getFilteredPolls();
    if (pollState.idx >= list.length) pollState.idx = 0;
    const cur = pollState.customMode
      ? { theme: 'Question libre', q: pollState.customQ, opts: pollState.customOpts, ok: pollState.customOk, diag: 'Échangez à l’oral sur les démarches avant de valider !' }
      : list[pollState.idx];

    const colors = [
      { bg: '#2563eb', badge: '1️⃣ A' },
      { bg: '#16a34a', badge: '2️⃣ B' },
      { bg: '#d97706', badge: '3️⃣ C' },
      { bg: '#9333ea', badge: '4️⃣ D' }
    ];

    body.innerHTML = `
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:12px; padding:9px 12px;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
          <button type="button" class="btn ${!pollState.customMode ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="poll4SetCustom(false)">📚 Banque 4e (24 Q)</button>
          <button type="button" class="btn ${pollState.customMode ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 11px; font-size:0.8rem;" onclick="poll4SetCustom(true)">✏️ Question libre</button>
          ${!pollState.customMode ? `
            <select class="hub-select" onchange="poll4SetTheme(this.value)">
              <option value="all" ${pollState.theme === 'all' ? 'selected' : ''}>🔀 Tous les thèmes (${POLL4_BANK.length})</option>
              ${themes.map(t => `<option value="${t}" ${pollState.theme === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="poll4Next(-1)">◀</button>
            <span style="font-size:0.8rem; font-weight:900;">${pollState.idx + 1} / ${list.length}</span>
            <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="poll4Next(1)">▶</button>
            <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="poll4Random()">🎲 Aléatoire</button>
          ` : ''}
        </div>
        <button type="button" class="btn ${pollState.revealed ? 'btn-secondary' : 'btn-success'}" style="padding:6px 14px; font-size:0.86rem;" onclick="poll4ToggleReveal()">
          ${pollState.revealed ? '🙈 Masquer la réponse' : '✅ Révéler la réponse'}
        </button>
      </div>

      ${pollState.customMode ? `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px; background:var(--bg-subtle); border-radius:10px; padding:9px;">
          <input type="text" class="hub-input" style="grid-column:1/-1; font-weight:800;" value="${esc(pollState.customQ)}" oninput="poll4UpdateCustom('q', this.value)" placeholder="Question...">
          ${[0,1,2,3].map(i => `<input type="text" class="hub-input" value="${esc(pollState.customOpts[i])}" oninput="poll4UpdateCustom(${i}, this.value)" placeholder="Choix ${['A','B','C','D'][i]}">`).join('')}
          <div style="grid-column:1/-1; font-size:0.8rem; font-weight:800; display:flex; align-items:center; gap:8px;">
            Bonne réponse :
            ${['A','B','C','D'].map((l, i) => `<label style="cursor:pointer;"><input type="radio" name="poll4Ok" ${pollState.customOk === i ? 'checked' : ''} onchange="poll4UpdateCustom('ok', ${i})"> ${l}</label>`).join('')}
          </div>
        </div>` : ''}

      <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:18px; padding:22px 24px; text-align:center;">
        <div style="font-size:0.82rem; font-weight:900; color:#fde047; text-transform:uppercase; letter-spacing:0.6px; margin-bottom:6px;">
          🖐️ SONDAGE 4 DOIGTS / ARDOISES • ${esc(cur.theme)} — « Levez 1, 2, 3 ou 4 doigts dans 3, 2, 1 ! »
        </div>
        <div style="font-size:clamp(1.3rem, 2.8vw, 1.85rem); font-weight:900; line-height:1.35;">${esc(cur.q)}</div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:12px;">
        ${cur.opts.map((opt, i) => {
          const c = colors[i];
          const isRight = pollState.revealed && i === cur.ok;
          const isDim = pollState.revealed && i !== cur.ok;
          return `
            <div onclick="poll4ToggleReveal()" style="background:${c.bg}; color:#ffffff; border-radius:16px; padding:18px 16px; cursor:pointer; display:flex; flex-direction:column; gap:8px; border:4px solid ${isRight ? '#fde047' : 'transparent'}; opacity:${isDim ? 0.35 : 1}; transform:${isRight ? 'scale(1.03)' : 'none'}; transition:all 0.2s ease;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="background:rgba(255,255,255,0.22); padding:3px 10px; border-radius:999px; font-weight:900; font-size:0.9rem;">${c.badge}</span>
                ${isRight ? '<span style="font-size:1.3rem;">✅</span>' : ''}
              </div>
              <div style="font-size:1.35rem; font-weight:900; text-align:center; padding:8px 0;">${esc(opt)}</div>
            </div>`;
        }).join('')}
      </div>

      ${pollState.revealed ? `
        <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:12px; padding:12px 16px; color:#14532d; font-weight:800; font-size:0.96rem;">
          💡 <strong>Point didactique :</strong> ${esc(cur.diag)}
        </div>` : ''}`;
  }

  // Expose minimal clean API on window
  window.openCmdPalette = openCmdPalette;
  window.closeCmdPalette = closeCmdPalette;
  window.cmdkOnInput = (v) => { cmdkQuery = v; cmdkSelIdx = 0; renderCmdPalette(); };
  window.cmdkSetSel = (i) => cmdkSetSel(i, false);
  window.runCmdPaletteItem = runCmdPaletteItem;
  window.toggleFavItem = toggleFavItem;
  window.runCmdById = runCmdById;
  window.renderHubFavoritesBar = renderHubFavoritesBar;

  window.openPoll4Modal = openPoll4Modal;
  window.closePoll4Modal = closePoll4Modal;
  window.poll4SetCustom = (v) => { pollState.customMode = !!v; pollState.revealed = false; renderPoll4Modal(); };
  window.poll4SetTheme = (t) => { pollState.theme = t; pollState.idx = 0; pollState.revealed = false; renderPoll4Modal(); };
  window.poll4Next = (d) => { const n = getFilteredPolls().length; pollState.idx = (pollState.idx + d + n) % n; pollState.revealed = false; renderPoll4Modal(); };
  window.poll4Random = () => { const n = getFilteredPolls().length; pollState.idx = Math.floor(Math.random() * n); pollState.revealed = false; renderPoll4Modal(); };
  window.poll4ToggleReveal = () => { pollState.revealed = !pollState.revealed; renderPoll4Modal(); };
  window.poll4UpdateCustom = (k, v) => {
    if (k === 'q') pollState.customQ = v;
    else if (k === 'ok') pollState.customOk = Number(v);
    else pollState.customOpts[k] = v;
    renderPoll4Modal();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(renderHubFavoritesBar, 60));
  } else {
    setTimeout(renderHubFavoritesBar, 60);
  }
})();
