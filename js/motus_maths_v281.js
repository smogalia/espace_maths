/* ==========================================================================
 * 🟩🟨 MOTUS MATHS 4e — DÉDUCTION DE VOCABULAIRE & FICHE A4 (v281 / v282)
 * Partagé entre eleves.html (lazy-loaded) et index.html (TBI Prof)
 *   • 42 mots essentiels de 4e (4 domaines : Géom, Calcul, Algèbre, Stats/Vol.)
 *   • Algorithme 2 passes exact (gère les lettres doubles) + Clavier AZERTY
 *   • Accessibilité RGAA (double codage couleur + ●/◆/·, aria-label, aria-live)
 *   • Défi du Jour (même mot pour toute la classe) + Libre par thème
 *   • Aucun spoiler anglais avant la fin (indice 🇬🇧 EN strictement optionnel !)
 *   • Fiche imprimable A4 « Défis Vocabulaire & Mots-Mystères » + Corrigé Prof
 * ========================================================================== */
(function () {
  'use strict';

  const LS_KEY = 'ph_maths4e_motus_stats_v1';
  const MAX_TRIES = 6;

  const THEMES = {
    all:  { label: '🔀 Mix 4e (42 mots)' },
    geom: { label: '📐 Géométrie' },
    calc: { label: '🔢 Nombres & Calculs' },
    alg:  { label: '🔤 Algèbre, Fonctions & Scratch' },
    data: { label: '📊 Stats, Probas & Volumes' }
  };

  // Banque vérifiée (lettres A–Z sans accents ni espaces, longueurs 5 à 11)
  const MOTUS_BANK = [
    // Géométrie (12)
    { w: 'HYPOTENUSE',  th: 'geom', term: 'Hypoténuse',        en: 'Hypotenuse',            def: 'Plus grand côté d’un triangle rectangle, situé en face de l’angle droit.' },
    { w: 'PYTHAGORE',   th: 'geom', term: 'Pythagore',         en: 'Pythagoras',            def: 'Théorème reliant les carrés des longueurs des trois côtés d’un triangle rectangle.' },
    { w: 'THALES',      th: 'geom', term: 'Thalès',            en: 'Thales',                def: 'Théorème des quotients égaux dans deux triangles en situation de parallélisme.' },
    { w: 'COSINUS',     th: 'geom', term: 'Cosinus',           en: 'Cosine',                def: 'Rapport entre le côté adjacent à un angle aigu et l’hypoténuse.' },
    { w: 'ADJACENT',    th: 'geom', term: 'Adjacent',          en: 'Adjacent',              def: 'Côté de l’angle droit qui forme un angle aigu avec l’hypoténuse.' },
    { w: 'RECTANGLE',   th: 'geom', term: 'Rectangle',         en: 'Right-angled',          def: 'Nature d’un triangle qui possède un angle droit (90°).' },
    { w: 'RECIPROQUE',  th: 'geom', term: 'Réciproque',        en: 'Converse',              def: 'Propriété « dans l’autre sens » permettant de démontrer qu’un triangle est rectangle.' },
    { w: 'PARALLELE',   th: 'geom', term: 'Parallèle',         en: 'Parallel',              def: 'Qualifie deux droites qui ne se coupent pas (condition clé de Thalès).' },
    { w: 'ROTATION',    th: 'geom', term: 'Rotation',          en: 'Rotation',              def: 'Transformation qui fait tourner une figure autour d’un centre selon un angle et un sens.' },
    { w: 'TRANSLATION', th: 'geom', term: 'Translation',       en: 'Translation',           def: 'Glissement rectiligne d’une figure défini par une direction, un sens et une longueur.' },
    { w: 'SYMETRIE',    th: 'geom', term: 'Symétrie',          en: 'Symmetry',              def: 'Transformation obtenue par pliage (axiale) ou demi-tour à 180° (centrale).' },
    { w: 'MEDIATRICE',  th: 'geom', term: 'Médiatrice',        en: 'Perpendicular bisector',def: 'Droite perpendiculaire à un segment et passant par son milieu.' },

    // Nombres & Calculs (11)
    { w: 'RELATIF',     th: 'calc', term: 'Relatif',           en: 'Signed number',         def: 'Nombre muni d’un signe positif (+) ou négatif (−).' },
    { w: 'OPPOSE',      th: 'calc', term: 'Opposé',            en: 'Opposite',              def: 'Nombre de même distance à zéro mais de signe contraire (leur somme vaut 0).' },
    { w: 'INVERSE',     th: 'calc', term: 'Inverse',           en: 'Reciprocal',            def: 'Nombre qui, multiplié par le nombre de départ, donne exactement 1.' },
    { w: 'FRACTION',    th: 'calc', term: 'Fraction',          en: 'Fraction',              def: 'Quotient de deux entiers écrit avec un numérateur au-dessus d’un dénominateur.' },
    { w: 'NUMERATEUR',  th: 'calc', term: 'Numérateur',        en: 'Numerator',             def: 'Nombre placé au-dessus de la barre de fraction.' },
    { w: 'SIMPLIFIER',  th: 'calc', term: 'Simplifier',        en: 'Simplify',              def: 'Diviser le numérateur et le dénominateur par un même diviseur supérieur à 1.' },
    { w: 'PUISSANCE',   th: 'calc', term: 'Puissance',         en: 'Power',                 def: 'Écriture abrégée d’un produit de plusieurs facteurs identiques.' },
    { w: 'EXPOSANT',    th: 'calc', term: 'Exposant',          en: 'Exponent / Index',      def: 'Petit nombre placé en haut à droite qui indique combien de fois on multiplie la base.' },
    { w: 'QUOTIENT',    th: 'calc', term: 'Quotient',          en: 'Quotient',              def: 'Résultat d’une division (pouvant aussi s’écrire en fraction).' },
    { w: 'DIVISEUR',    th: 'calc', term: 'Diviseur',          en: 'Divisor / Factor',      def: 'Nombre entier qui divise exactement un autre entier (reste nul).' },
    { w: 'PREMIER',     th: 'calc', term: 'Premier',           en: 'Prime number',          def: 'Entier naturel qui possède exactement deux diviseurs : 1 et lui-même.' },

    // Algèbre, Fonctions & Scratch (10)
    { w: 'EQUATION',    th: 'alg',  term: 'Équation',          en: 'Equation',              def: 'Égalité contenant au moins une inconnue (souvent notée x) que l’on cherche à trouver.' },
    { w: 'INCONNUE',    th: 'alg',  term: 'Inconnue',          en: 'Unknown',               def: 'Lettre représentant le nombre manquant dans une équation.' },
    { w: 'DEVELOPPER',  th: 'alg',  term: 'Développer',        en: 'Expand',                def: 'Transformer un produit en une somme ou une différence.' },
    { w: 'FACTORISER',  th: 'alg',  term: 'Factoriser',        en: 'Factorise',             def: 'Transformer une somme ou une différence en un produit.' },
    { w: 'REDUIRE',     th: 'alg',  term: 'Réduire',           en: 'Collect like terms',    def: 'Regrouper les termes de même famille (x², x, constantes) dans une expression.' },
    { w: 'FONCTION',    th: 'alg',  term: 'Fonction',          en: 'Function',              def: 'Procédé qui associe à chaque nombre de départ un unique nombre d’arrivée.' },
    { w: 'ABSCISSE',    th: 'alg',  term: 'Abscisse',          en: 'x-coordinate',          def: 'Première coordonnée d’un point, lue sur l’axe horizontal.' },
    { w: 'ORDONNEE',    th: 'alg',  term: 'Ordonnée',          en: 'y-coordinate',          def: 'Deuxième coordonnée d’un point, lue sur l’axe vertical.' },
    { w: 'VARIABLE',    th: 'alg',  term: 'Variable',          en: 'Variable',              def: 'Boîte mémoire nommée dans Scratch qui stocke une valeur pouvant changer.' },
    { w: 'BOUCLE',      th: 'alg',  term: 'Boucle',            en: 'Loop',                  def: 'Structure Scratch qui répète une suite d’instructions plusieurs fois.' },

    // Stats, Probas & Volumes (9)
    { w: 'MOYENNE',     th: 'data', term: 'Moyenne',           en: 'Mean',                  def: 'Somme de toutes les valeurs divisée par l’effectif total.' },
    { w: 'MEDIANE',     th: 'data', term: 'Médiane',           en: 'Median',                def: 'Valeur centrale qui partage une série rangée dans l’ordre croissant en deux parts égales.' },
    { w: 'ETENDUE',     th: 'data', term: 'Étendue',           en: 'Range',                 def: 'Écart entre la plus grande et la plus petite valeur d’une série statistique.' },
    { w: 'EFFECTIF',    th: 'data', term: 'Effectif',          en: 'Frequency',             def: 'Nombre de fois qu’une valeur donnée apparaît dans une série statistique.' },
    { w: 'FREQUENCE',   th: 'data', term: 'Fréquence',         en: 'Relative frequency',    def: 'Quotient de l’effectif d’une valeur par l’effectif total (souvent en %).' },
    { w: 'ISSUE',       th: 'data', term: 'Issue',             en: 'Outcome',               def: 'Résultat possible d’une expérience aléatoire.' },
    { w: 'PYRAMIDE',    th: 'data', term: 'Pyramide',          en: 'Pyramid',               def: 'Solide pointu dont le volume vaut (Aire de la base × hauteur) ÷ 3.' },
    { w: 'CYLINDRE',    th: 'data', term: 'Cylindre',          en: 'Cylinder',              def: 'Solide de révolution à deux bases circulaires parallèles et identiques.' },
    { w: 'VOLUME',      th: 'data', term: 'Volume',            en: 'Volume',                def: 'Mesure de l’espace occupé par un solide (en cm³, dm³ = L, m³).' }
  ];

  const AZERTY_ROWS = [
    ['A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M'],
    ['DEL', 'W', 'X', 'C', 'V', 'B', 'N', 'OK']
  ];

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function normAZ(s) {
    return String(s || '')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '');
  }

  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.3);
    } catch (e) {}
  }

  function announce(msg) {
    try {
      if (typeof window.phAnnounce === 'function') window.phAnnounce(msg);
    } catch (e) {}
  }

  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadStats() {
    try {
      const p = JSON.parse(localStorage.getItem(LS_KEY) || '{}');
      if (p && typeof p === 'object') {
        return {
          played: Number(p.played) || 0,
          wins: Number(p.wins) || 0,
          streak: Number(p.streak) || 0,
          bestStreak: Number(p.bestStreak) || 0,
          dailyDoneDate: String(p.dailyDoneDate || '')
        };
      }
    } catch (e) {}
    return { played: 0, wins: 0, streak: 0, bestStreak: 0, dailyDoneDate: '' };
  }

  function saveStats(s) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) {}
  }

  // Algorithme 2 passes exact (gère les lettres répétées !)
  function evaluateGuess(guess, target) {
    const n = target.length;
    const res = Array(n).fill('absent');
    const remain = {};
    for (let i = 0; i < n; i++) {
      if (guess[i] === target[i]) {
        res[i] = 'ok';
      } else {
        remain[target[i]] = (remain[target[i]] || 0) + 1;
      }
    }
    for (let i = 0; i < n; i++) {
      if (res[i] === 'ok') continue;
      const ch = guess[i];
      if (remain[ch] > 0) {
        res[i] = 'mis';
        remain[ch]--;
      }
    }
    return res;
  }

  function pickDailyWord() {
    const d = new Date();
    const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    return MOTUS_BANK[seed % MOTUS_BANK.length];
  }

  const st = {
    targetId: 'stuMotusWrap',
    mode: 'daily',        // 'daily' | 'random'
    theme: 'all',
    showFirst: true,      // Motus classique : 1re lettre donnée
    showDef: true,        // Afficher la définition dès le départ
    showEnHint: false,    // Indice EN DNL strictement OFF par défaut (anti-spoiler !)
    entry: null,
    guesses: [],          // [{ word, states }]
    curInput: '',
    status: 'playing',    // 'playing' | 'won' | 'lost'
    keyStates: {},        // letter -> 'ok' | 'mis' | 'absent'
    msg: '',
    stats: loadStats()
  };

  function startRound(opts) {
    if (opts && opts.mode) st.mode = opts.mode;
    if (opts && opts.theme) st.theme = opts.theme;
    const prevW = st.entry ? st.entry.w : '';
    if (st.mode === 'daily') {
      st.entry = pickDailyWord();
    } else {
      const pool = MOTUS_BANK.filter(it => st.theme === 'all' || it.th === st.theme);
      let cand = pool[Math.floor(Math.random() * pool.length)] || MOTUS_BANK[0];
      if (pool.length > 1 && cand.w === prevW) {
        const alt = pool.filter(x => x.w !== prevW);
        cand = alt[Math.floor(Math.random() * alt.length)];
      }
      st.entry = cand;
    }
    st.guesses = [];
    st.curInput = st.showFirst ? st.entry.w[0] : '';
    st.status = 'playing';
    st.keyStates = {};
    st.showEnHint = false;
    st.msg = `Mot de ${st.entry.w.length} lettres — ${MAX_TRIES} essais.`;
    renderUI();
  }

  function pushKey(key) {
    if (st.status !== 'playing' || !st.entry) return;
    const targetLen = st.entry.w.length;
    if (key === 'DEL') {
      const minLen = st.showFirst ? 1 : 0;
      if (st.curInput.length > minLen) {
        st.curInput = st.curInput.slice(0, -1);
        renderUI();
      }
      return;
    }
    if (key === 'OK') {
      submitGuess();
      return;
    }
    const ch = normAZ(key);
    if (ch.length === 1 && st.curInput.length < targetLen) {
      st.curInput += ch;
      beep(520, 0.03);
      renderUI();
    }
  }

  function submitGuess() {
    if (st.status !== 'playing' || !st.entry) return;
    const target = st.entry.w;
    if (st.curInput.length < target.length) {
      st.msg = `⚠️ Complète les ${target.length} lettres avant de valider !`;
      beep(240, 0.08);
      announce(st.msg);
      renderUI();
      return;
    }
    const guess = normAZ(st.curInput).slice(0, target.length);
    const states = evaluateGuess(guess, target);
    st.guesses.push({ word: guess, states });

    // Mise à jour des couleurs du clavier (priorité : ok > mis > absent)
    const rank = { ok: 3, mis: 2, absent: 1 };
    for (let i = 0; i < guess.length; i++) {
      const ch = guess[i];
      const next = states[i];
      if (!st.keyStates[ch] || rank[next] > rank[st.keyStates[ch]]) {
        st.keyStates[ch] = next;
      }
    }

    if (guess === target) {
      st.status = 'won';
      st.stats.played++;
      st.stats.wins++;
      st.stats.streak++;
      st.stats.bestStreak = Math.max(st.stats.bestStreak, st.stats.streak);
      if (st.mode === 'daily') st.stats.dailyDoneDate = todayIso();
      saveStats(st.stats);
      st.msg = `🏆 Bravo ! « ${st.entry.term} » trouvé en ${st.guesses.length}/${MAX_TRIES} essai${st.guesses.length > 1 ? 's' : ''} (+35 XP) !`;
      beep(880, 0.16);
      announce(st.msg);
      try {
        if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
        if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_motus_maths', 35, 100);
        if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
          window.PH_CLOUD.logActivity('MOTUS_MATHS', st.entry.w, MAX_TRIES - st.guesses.length + 1, MAX_TRIES, 100);
        }
        if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
        if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      } catch (e) {}
    } else if (st.guesses.length >= MAX_TRIES) {
      st.status = 'lost';
      st.stats.played++;
      st.stats.streak = 0;
      saveStats(st.stats);
      st.msg = `😔 Dommage ! Le mot était « ${st.entry.term} » (${target}).`;
      beep(210, 0.18);
      announce(st.msg);
    } else {
      // Pré-remplir la 1re lettre si mode classique
      st.curInput = st.showFirst ? target[0] : '';
      const okCnt = states.filter(s => s === 'ok').length;
      const misCnt = states.filter(s => s === 'mis').length;
      st.msg = `Essai ${st.guesses.length}/${MAX_TRIES} : ${okCnt} bien placée${okCnt > 1 ? 's' : ''} (●), ${misCnt} mal placée${misCnt > 1 ? 's' : ''} (◆).`;
      beep(580, 0.06);
      announce(st.msg);
    }
    renderUI();
  }

  function printVocabSheetPdf(themeKey) {
    const th = themeKey || st.theme || 'all';
    const pool = MOTUS_BANK.filter(it => th === 'all' || it.th === th);
    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, 8);
    const today = new Date().toLocaleDateString('fr-FR');
    const thLbl = (THEMES[th] || THEMES.all).label;
    const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;

    const css = `
      @page { size: A4 portrait; margin: 10mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.2pt; line-height: 1.4; }
      .page { page-break-after: always; }
      .page:last-child { page-break-after: auto; }
      .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #15803d; padding-bottom: 7px; margin-bottom: 10px; }
      .hdr h1 { margin: 2px 0; font-size: 14pt; color: #14532d; }
      .card { border: 1.4px solid #cbd5e1; border-left: 4.5px solid #16a34a; border-radius: 9px; padding: 8px 11px; margin-bottom: 8px; page-break-inside: avoid; }
      .boxes { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }
      .box { width: 8.5mm; height: 8.5mm; border: 1.5px solid #334155; border-radius: 4px; display: inline-flex; align-items: center; justify-content: center; font-family: monospace; font-weight: 900; font-size: 11pt; background: #ffffff; }
      .box.is-first { background: #dcfce7; border-color: #16a34a; color: #14532d; }
      .corr-row { display: flex; justify-content: space-between; gap: 10px; padding: 6px 9px; border-bottom: 1px solid #cbd5e1; font-size: 9pt; }
      @media print { .no-print { display: none !important; } }
    `;

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Défis Vocabulaire &amp; Mots-Mystères 4e</title><style>${css}</style></head><body>
      <div class="no-print" style="background:#0f172a; color:#fff; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <strong>🖨️ Fiche Défis Vocabulaire &amp; Mots-Mystères 4e (${esc(thLbl)}) — 0 spoiler EN sur la feuille élève</strong>
        <button type="button" onclick="window.print()" style="padding:6px 14px; border-radius:8px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>
      <div class="page">
        <div class="hdr">
          <div>
            <div style="font-size:8pt; font-weight:900; color:#15803d; text-transform:uppercase;">Collège Paul Hermann • Mathématiques 4<sup>e</sup> • Défi Vocabulaire</div>
            <h1>🟩 Mots-Mystères Mathématiques — ${esc(thLbl)}</h1>
            <div style="font-size:8.6pt; color:#475569; font-weight:700;">Nom / Prénom : ........................................................ &nbsp;•&nbsp; Classe : .......... &nbsp;•&nbsp; Date : ${today}</div>
          </div>
          <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:14mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
        </div>
        <div style="font-size:8.4pt; color:#334155; margin-bottom:9px;">
          <strong>Consigne :</strong> Retrouve les <strong>${picked.length} mots mathématiques</strong> (sans accent) à partir de chaque définition. La première lettre est donnée dans la case verte.
        </div>
        ${picked.map((it, idx) => `
          <div class="card">
            <div style="font-size:8.8pt; font-weight:700;"><strong>#${idx + 1} (${it.w.length} lettres) :</strong> ${esc(it.def)}</div>
            <div class="boxes">
              ${Array.from(it.w).map((ch, ci) => `<span class="box ${ci === 0 ? 'is-first' : ''}">${ci === 0 ? ch : ''}</span>`).join('')}
            </div>
          </div>`).join('')}
      </div>
      <div class="page">
        <div class="hdr" style="border-bottom-color:#4f46e5;">
          <div>
            <div style="font-size:8pt; font-weight:900; color:#4f46e5; text-transform:uppercase;">Feuille Enseignant • Corrigé Détachable &amp; Traductions DNL</div>
            <h1 style="color:#1e1b4b;">✅ Corrigé — Mots-Mystères (${esc(thLbl)})</h1>
          </div>
        </div>
        <div style="border:1.5px solid #cbd5e1; border-radius:10px; overflow:hidden;">
          ${picked.map((it, idx) => `
            <div class="corr-row" style="background:${idx % 2 === 0 ? '#f8fafc' : '#ffffff'};">
              <div><strong>#${idx + 1} ${esc(it.term)}</strong> <span style="font-family:monospace; color:#15803d;">(${it.w})</span><br><span style="font-size:8pt; color:#475569;">${esc(it.def)}</span></div>
              <div style="font-size:8.2pt; font-weight:800; color:#1d4ed8; white-space:nowrap;">🇬🇧 ${esc(it.en)}</div>
            </div>`).join('')}
        </div>
      </div>
    </body></html>`;

    const w = window.open('', '_blank', 'width=920,height=800');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); w.focus(); }
  }

  function renderUI(targetId) {
    if (targetId) st.targetId = targetId;
    const host = document.getElementById(st.targetId);
    if (!host) return;
    if (!st.entry) startRound();
    const entry = st.entry;
    const n = entry.w.length;
    const dailyDone = st.stats.dailyDoneDate === todayIso();

    // Construire les 6 lignes de la grille
    let rowsHtml = '';
    for (let r = 0; r < MAX_TRIES; r++) {
      let cellsHtml = '';
      if (r < st.guesses.length) {
        const g = st.guesses[r];
        for (let c = 0; c < n; c++) {
          const s = g.states[c];
          const sym = s === 'ok' ? '●' : (s === 'mis' ? '◆' : '·');
          const srTxt = s === 'ok' ? 'bien placée' : (s === 'mis' ? 'mal placée' : 'absente');
          cellsHtml += `<div class="motus-cell is-${s}" aria-label="${g.word[c]} ${srTxt}"><span class="motus-ch">${g.word[c]}</span><span class="motus-mark" aria-hidden="true">${sym}</span></div>`;
        }
      } else if (r === st.guesses.length && st.status === 'playing') {
        for (let c = 0; c < n; c++) {
          const ch = st.curInput[c] || '';
          const isCur = c === st.curInput.length;
          cellsHtml += `<div class="motus-cell is-active ${isCur ? 'is-caret' : ''}" aria-label="${ch || 'vide'}"><span class="motus-ch">${ch || '·'}</span></div>`;
        }
      } else {
        for (let c = 0; c < n; c++) {
          cellsHtml += `<div class="motus-cell is-empty" aria-hidden="true"><span class="motus-ch"></span></div>`;
        }
      }
      rowsHtml += `<div class="motus-row" style="grid-template-columns:repeat(${n}, minmax(0, 1fr));">${cellsHtml}</div>`;
    }

    const thObj = THEMES[entry.th] || THEMES.all;
    const isEnded = st.status !== 'playing';

    host.innerHTML = `
      <div class="motus-topbar">
        <div>
          <strong style="font-size:1.04rem; color:var(--text-main,#1e1b4b);">🟩🟨 Motus Maths 4<sup>e</sup></strong>
          <div style="font-size:0.78rem; color:var(--text-muted,#475569); font-weight:700;">Devine le mot mathématique en ${MAX_TRIES} essais (sans accent)</div>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <span class="passport-pill" style="background:#dcfce7; color:#14532d;">🏆 ${st.stats.wins}/${st.stats.played}</span>
          ${st.stats.streak >= 2 ? `<span class="passport-pill" style="background:#fef3c7; color:#92400e;">🔥 Série ×${st.stats.streak}</span>` : ''}
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.76rem;" onclick="window.PH_MOTUS_281.printSheet()">🖨️ Fiche A4</button>
        </div>
      </div>

      <div class="motus-controls">
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn ${st.mode === 'daily' ? 'btn-primary' : 'btn-secondary'}" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_MOTUS_281._setMode('daily')">📅 Mot du jour ${dailyDone ? '✓' : ''}</button>
          <select class="auto-select" aria-label="Thème Motus Maths" style="padding:5px 8px; font-size:0.78rem;" onchange="window.PH_MOTUS_281._setTheme(this.value)">
            ${Object.entries(THEMES).map(([k, v]) => `<option value="${k}" ${st.theme === k && st.mode === 'random' ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="window.PH_MOTUS_281._newRandom()">🎲 Nouveau mot</button>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; font-size:0.78rem; font-weight:800;">
          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" ${st.showFirst ? 'checked' : ''} onchange="window.PH_MOTUS_281._toggleFirst(this.checked)"> 1<sup>re</sup> lettre</label>
          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" ${st.showDef ? 'checked' : ''} onchange="window.PH_MOTUS_281._toggleDef(this.checked)"> Définition</label>
          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" ${st.showEnHint ? 'checked' : ''} onchange="window.PH_MOTUS_281._toggleEn(this.checked)"> 🇬🇧 Indice EN</label>
        </div>
      </div>

      ${st.showDef ? `
        <div class="motus-clue-box">
          <strong>${thObj.label} • ${n} lettres :</strong> ${esc(entry.def)}
          ${(st.showEnHint || isEnded) ? `<span class="motus-en-pill">🇬🇧 ${esc(entry.en)}</span>` : ''}
        </div>` : `
        <div style="font-size:0.78rem; font-weight:800; color:var(--text-muted,#475569); text-align:center;">
          ${thObj.label} • <strong>${n} lettres</strong> ${(st.showEnHint || isEnded) ? `• 🇬🇧 ${esc(entry.en)}` : ''}
        </div>`}

      <div class="motus-legend" aria-hidden="true">
        <span><span class="motus-leg-dot is-ok">●</span> Bien placée</span>
        <span><span class="motus-leg-dot is-mis">◆</span> Mal placée</span>
        <span><span class="motus-leg-dot is-absent">·</span> Absente</span>
      </div>

      <div class="motus-grid" style="max-width:${Math.min(540, Math.max(300, n * 48))}px;">
        ${rowsHtml}
      </div>

      <div class="motus-status ${st.status === 'won' ? 'is-won' : (st.status === 'lost' ? 'is-lost' : '')}" role="status" aria-live="polite">
        ${esc(st.msg)}
      </div>

      ${isEnded ? `
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_MOTUS_281._newRandom()">🎲 Mot suivant</button>
          <button type="button" class="btn btn-secondary" onclick="window.PH_MOTUS_281.printSheet()">🖨️ Imprimer Fiche Vocabulaire A4</button>
        </div>` : `
        <div class="motus-kb" role="group" aria-label="Clavier virtuel AZERTY">
          ${AZERTY_ROWS.map(row => `
            <div class="motus-kb-row">
              ${row.map(k => {
                const kSt = st.keyStates[k] || '';
                const lbl = k === 'DEL' ? '⌫' : (k === 'OK' ? '✓ Valider' : k);
                const extra = k === 'DEL' ? 'Effacer' : (k === 'OK' ? 'Valider la proposition' : k);
                return `<button type="button" class="motus-key ${k.length > 1 ? 'is-wide' : ''} ${kSt ? 'is-' + kSt : ''}" aria-label="${extra}" onclick="window.PH_MOTUS_281.key('${k}')">${lbl}</button>`;
              }).join('')}
            </div>`).join('')}
        </div>`}`;
  }

  function closeTbiModal() {
    const ov = document.getElementById('phMotusOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openTbiModal(defaultMode) {
    if (defaultMode) st.mode = defaultMode;
    let ov = document.getElementById('phMotusOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phMotusOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Motus Maths 4e');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:485; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeTbiModal(); });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div class="v195-modal-card motus-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:8px;">
          <strong style="font-size:1.06rem;">🟩🟨 Motus Maths 4<sup>e</sup> (TBI / Classe entière)</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Motus Maths" onclick="window.PH_MOTUS_281.closeTbi()">✕ Fermer</button>
        </div>
        <div id="phMotusTbiHost" class="motus-wrap"></div>
      </div>`;
    ov.style.display = 'flex';
    renderUI('phMotusTbiHost');
  }

  // Support clavier physique (actif uniquement quand Motus est visible et hors champ texte)
  if (!window.__PH_MOTUS_KB_BOUND) {
    window.__PH_MOTUS_KB_BOUND = true;
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const host = document.getElementById(st.targetId);
      if (!host || host.offsetParent === null) return;
      const calcEl = document.getElementById('calcWidget');
      if (calcEl && calcEl.classList.contains('open')) return;
      if (st.targetId !== 'phMotusTbiHost') {
        const mTop = document.querySelector('#phBatailleFracOverlay[style*="flex"], #phReperageOverlay[style*="flex"], #phBarresOverlay[style*="flex"], #phEscapeFournaiseOverlay[style*="flex"]');
        if (mTop) return;
      }
      if (e.key === 'Backspace') { e.preventDefault(); pushKey('DEL'); }
      else if (e.key === 'Enter') { e.preventDefault(); pushKey('OK'); }
      else if (/^[a-zA-ZÀ-ÿ]$/.test(e.key)) { e.preventDefault(); pushKey(e.key); }
    });
  }

  window.PH_MOTUS_281 = {
    bank: MOTUS_BANK,
    evaluateGuess,
    render: renderUI,
    openTbi: openTbiModal,
    closeTbi: closeTbiModal,
    key: pushKey,
    printSheet: () => printVocabSheetPdf(st.theme),
    _setMode: (m) => startRound({ mode: m }),
    _setTheme: (th) => startRound({ mode: 'random', theme: th }),
    _newRandom: () => startRound({ mode: 'random' }),
    _toggleFirst: (on) => {
      st.showFirst = !!on;
      if (st.status === 'playing' && st.guesses.length === 0 && st.entry) {
        st.curInput = st.showFirst ? st.entry.w[0] : '';
      }
      renderUI();
    },
    _toggleDef: (on) => { st.showDef = !!on; renderUI(); },
    _toggleEn: (on) => { st.showEnHint = !!on; renderUI(); }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_motus_v281',
      cat: '🟩 Jeux',
      icon: '🟩',
      label: 'Motus Maths 4e — Déduction de vocabulaire (42 mots + Mot du jour)',
      kw: 'motus sutom wordle vocabulaire definitions jeu lettres 4e',
      run: () => openTbiModal('daily')
    });
    window.registerCmdTool({
      id: 'pdf_vocab_v281',
      cat: '🖨️ PDF',
      icon: '📝',
      label: 'Fiche Défis Vocabulaire & Mots-Mystères 4e (PDF A4 + Corrigé DNL)',
      kw: 'fiche vocabulaire mots mysteres definitions pdf a4 dnl',
      run: () => printVocabSheetPdf('all')
    });
  }
})();
