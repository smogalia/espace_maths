/* ==========================================================================
 * PILOTAGE DES ACCÈS PAR CLASSE & CONNEXION ÉLÈVE OBLIGATOIRE — v270
 * Collège Paul Hermann (Maths 4e)
 * 1. Accès impossible sans code élève (Portail Élèves + 12 exerciseurs hors TBI)
 * 2. Panneau Prof « 🔐 Pilotage des Accès Élèves par Classe » (P1->P5, S1->S76,
 *    19 chapitres, modules transversaux & niveaux de ceintures)
 * 3. Synchronisation directe Supabase (sans jamais retoucher à GitHub)
 * ========================================================================== */
(function () {
  'use strict';

  const ACCESS_CACHE_KEY = 'ph_maths4e_class_access_rules_v1';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const AUTO_TO_CHAPTERS = {
    1:  ['pensee-informatique-scratch'],
    2:  ['produit-en-croix', 'arithmetique', 'nombres-relatifs', 'modeles-en-barres'],
    3:  ['nombres-relatifs'],
    4:  ['fractions'],
    5:  ['fractions'],
    6:  ['fractions'],
    7:  ['puissances', 'produit-en-croix'],
    8:  ['fractions'],
    9:  ['fractions', 'calcul-litteral-equations'],
    10: ['pythagore', 'puissances'],
    11: ['arithmetique'],
    12: ['calcul-litteral-equations', 'modeles-en-barres'],
    13: ['calcul-litteral-equations'],
    14: ['calcul-litteral-equations', 'nombres-relatifs'],
    15: ['calcul-litteral-equations'],
    16: ['calcul-litteral-equations'],
    17: ['produit-en-croix'],
    18: ['produit-en-croix'],
    19: ['produit-en-croix'],
    20: ['nombres-relatifs'],
    21: ['nombres-relatifs', 'notion-fonction'],
    22: ['triangles-egaux', 'milieux-cercle-circonscrit', 'pythagore'],
    23: ['triangles-egaux', 'milieux-cercle-circonscrit'],
    24: ['grandeurs-composees', 'espace-volumes'],
    25: ['espace-volumes'],
    26: ['pythagore', 'espace-volumes', 'produit-en-croix'],
    27: ['pythagore', 'espace-volumes'],
    28: ['espace-volumes'],
    29: ['transformations'],
    30: ['transformations'],
    31: ['triangles-egaux', 'transformations'],
    32: ['triangles-egaux', 'transformations'],
    33: ['milieux-cercle-circonscrit', 'triangles-egaux'],
    34: ['probabilites'],
    35: ['statistiques'],
    36: ['statistiques'],
    37: ['statistiques'],
    38: ['statistiques'],
    39: ['statistiques', 'notion-fonction']
  };

  const EX_ID_TO_CHAPTERS = {
    ex_proportionnalite:         ['produit-en-croix', 'grandeurs-composees'],
    ex_pythagore:                ['pythagore'],
    ex_relatifs_prog:            ['nombres-relatifs'],
    ex_fractions:                ['fractions'],
    ex_calcul_litteral:          ['calcul-litteral-equations'],
    ex_puissances:               ['puissances'],
    ex_thales_cosinus:           ['thales', 'cosinus'],
    ex_stats_probas:             ['statistiques', 'probabilites'],
    ex_espace_volumes:           ['espace-volumes'],
    ex_arithmetique:             ['arithmetique'],
    ex_geometrie_plane:          ['transformations', 'triangles-egaux', 'milieux-cercle-circonscrit'],
    ex_fonctions_scratch_barres: ['notion-fonction', 'pensee-informatique-scratch', 'modeles-en-barres']
  };

  const REDAC_TO_CHAPTER = {
    pyth_hyp: 'pythagore',
    pyth_cote: 'pythagore',
    pyth_recip: 'pythagore',
    thales: 'thales',
    cosinus: 'cosinus',
    fractions_add: 'fractions',
    ecriture_sci: 'puissances',
    vitesse: 'grandeurs-composees',
    equation: 'calcul-litteral-equations',
    pourcentage: 'produit-en-croix',
    cosinus_angle: 'cosinus',
    volume_pyr: 'espace-volumes',
    mediane_etendue: 'statistiques',
    proba_simple: 'probabilites',
    thales_recip: 'thales',
    triangles_egaux: 'triangles-egaux',
    cercle_circonscrit: 'milieux-cercle-circonscrit',
    droite_milieux: 'milieux-cercle-circonscrit'
  };

  const DEFAULT_MODULES = {
    automatismes: true,
    ceintures: true,
    jeux: true,
    defi_jour: true,
    redaction: true,
    trouve_erreur: true
  };
  const ALL_BELT_LEVELS = ['tables', 'cm1', 'cm2', '6e', '5e', '4e'];

  function injectGateStyles() {
    if (document.getElementById('phAccessGateStyles')) return;
    const st = document.createElement('style');
    st.id = 'phAccessGateStyles';
    st.textContent = `
      body.ph-gate-locked { overflow: hidden !important; }
      #phMandatoryCodeGate {
        position: fixed;
        inset: 0;
        z-index: 9800;
        background: radial-gradient(circle at top, #1e293b 0%, #0f172a 72%);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
      }
      .ph-gate-card {
        background: #ffffff;
        color: #0f172a;
        border-radius: 22px;
        max-width: 460px;
        width: 100%;
        padding: 24px 22px;
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.55);
        border: 2px solid #c7d2fe;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 11px;
      }
      .ph-gate-logo {
        max-height: 76px;
        width: auto;
        border-radius: 10px;
        object-fit: contain;
      }
      .ph-gate-kicker {
        font-size: 0.72rem;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #4f46e5;
      }
      .ph-gate-title {
        margin: 0;
        font-size: 1.38rem;
        font-weight: 900;
        color: #0f172a;
      }
      .ph-gate-sub {
        margin: 0;
        font-size: 0.88rem;
        color: #475569;
        font-weight: 600;
        line-height: 1.48;
      }
      .ph-gate-sub code {
        background: #eef2ff;
        color: #312e81;
        padding: 1px 6px;
        border-radius: 5px;
        font-weight: 900;
      }
      .ph-gate-form {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 9px;
        margin-top: 4px;
      }
      .ph-gate-inp {
        width: 100%;
        box-sizing: border-box;
        padding: 12px 14px;
        border: 2.5px solid #94a3b8;
        border-radius: 12px;
        background: #f8fafc;
        color: #0f172a;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 1.25rem;
        font-weight: 900;
        text-transform: uppercase;
        letter-spacing: 0.12em;
        text-align: center;
      }
      .ph-gate-inp:focus {
        outline: none;
        border-color: #4f46e5;
        background: #ffffff;
        box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.16);
      }
      .ph-gate-btn {
        width: 100%;
        padding: 12px 18px;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #4f46e5 0%, #2563eb 100%);
        color: #ffffff;
        font-size: 1rem;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(79, 70, 229, 0.35);
      }
      .ph-gate-btn:hover:not(:disabled) { filter: brightness(1.06); }
      .ph-gate-btn:disabled { opacity: 0.65; cursor: wait; }
      .ph-gate-fb {
        min-height: 20px;
        font-size: 0.84rem;
        font-weight: 800;
        line-height: 1.4;
      }
      .ph-gate-rgpd {
        width: 100%;
        border-top: 1px solid #e2e8f0;
        padding-top: 10px;
        font-size: 0.76rem;
        color: #64748b;
        font-weight: 600;
        line-height: 1.4;
      }
      .ph-gate-link {
        background: none;
        border: none;
        color: #4f46e5;
        font-weight: 800;
        text-decoration: underline;
        cursor: pointer;
        padding: 0 3px;
        font-size: 0.76rem;
      }
      #phTeacherLockGate {
        position: fixed;
        inset: 0;
        z-index: 9850;
        background: radial-gradient(circle at top, #1e293b 0%, #0b1120 75%);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
      }
      .ph-tgate-inp-wrap {
        position: relative;
        width: 100%;
      }
      .ph-tgate-inp {
        width: 100%;
        box-sizing: border-box;
        padding: 12px 44px 12px 14px;
        border: 2.5px solid #94a3b8;
        border-radius: 12px;
        background: #f8fafc;
        color: #0f172a;
        font-size: 1.05rem;
        font-weight: 800;
        letter-spacing: 0.04em;
        text-align: center;
      }
      .ph-tgate-inp:focus {
        outline: none;
        border-color: #4f46e5;
        background: #ffffff;
        box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.16);
      }
      .ph-tgate-eye {
        position: absolute;
        right: 8px;
        top: 50%;
        transform: translateY(-50%);
        background: none;
        border: none;
        cursor: pointer;
        font-size: 1.05rem;
        padding: 4px 6px;
        color: #475569;
      }
      .ph-tgate-chk {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        font-size: 0.79rem;
        font-weight: 700;
        color: #334155;
        cursor: pointer;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        border-radius: 10px;
        padding: 7px 10px;
        width: 100%;
        box-sizing: border-box;
      }
      .ph-tgate-stu-link {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        width: 100%;
        box-sizing: border-box;
        padding: 9px 14px;
        border-radius: 11px;
        border: 1.5px solid #c7d2fe;
        background: #eef2ff;
        color: #312e81;
        text-decoration: none;
        font-size: 0.85rem;
        font-weight: 800;
        margin-top: 2px;
      }
      .ph-tgate-stu-link:hover { background: #e0e7ff; }
    `;
    document.head.appendChild(st);
  }

  function loadAllRulesLocal() {
    try {
      const raw = localStorage.getItem(ACCESS_CACHE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') return p;
      }
    } catch (e) {}
    return {};
  }

  function saveAllRulesLocal(map) {
    try { localStorage.setItem(ACCESS_CACHE_KEY, JSON.stringify(map || {})); } catch (e) {}
  }

  function inferClassPrefix(stuCode) {
    const c = String(stuCode || '').trim().toUpperCase();
    const idx = c.indexOf('-');
    return idx > 0 ? c.slice(0, idx) : '4E';
  }

  function makePrefixFromClassName(clsName) {
    const clean = String(clsName || '4E').toUpperCase().replace(/[^A-Z0-9]/g, '');
    return (clean.slice(0, 3) || '4E');
  }

  function getStudentClassCode() {
    const code = (window.PH_CLOUD && window.PH_CLOUD.getStudentCode) ? window.PH_CLOUD.getStudentCode() : '';
    return code ? inferClassPrefix(code) : '';
  }

  function getRuleForClass(clsCode) {
    const all = loadAllRulesLocal();
    const key = String(clsCode || getStudentClassCode() || 'DEFAULT').trim().toUpperCase();
    const r = all[key] || all.DEFAULT || null;
    if (!r || typeof r !== 'object') {
      return {
        restricted: false,
        chapters: [],
        maxPeriod: 5,
        maxSeq: 76,
        modules: { ...DEFAULT_MODULES },
        beltLevels: [...ALL_BELT_LEVELS],
        weeklyMission: { text: '', target: '' },
        flashEval: null,
        livePoll: null,
        nextExam: null,
        currentChapter: '',
        newChapters: [],
        devoirCommun: { visible: true, corrige: true },
        focusRep: { enabled: true, locked: false }
      };
    }
    const wm = (r.weeklyMission && typeof r.weeklyMission === 'object') ? r.weeklyMission : { text: '', target: '' };
    const feRaw = (r.flashEval && typeof r.flashEval === 'object') ? r.flashEval : null;
    const flashEval = feRaw ? {
      active: !!feRaw.active,
      id: String(feRaw.id || 'EV_DEFAULT').trim().slice(0, 40),
      title: String(feRaw.title || 'Mini-éval Flash 4e').trim().slice(0, 120),
      chapters: Array.isArray(feRaw.chapters) && feRaw.chapters.length ? feRaw.chapters.slice(0, 4) : ['__auto__'],
      nbQ: Number(feRaw.nbQ) === 10 ? 10 : 5,
      durationMin: [0, 5, 8, 10, 15].includes(Number(feRaw.durationMin)) ? Number(feRaw.durationMin) : 8,
      scale: Number(feRaw.scale) === 20 ? 20 : 10,
      maxAttempts: [0, 1, 2].includes(Number(feRaw.maxAttempts)) ? Number(feRaw.maxAttempts) : 1,
      noCalc: feRaw.noCalc !== false,
      dueDate: String(feRaw.dueDate || '').trim().slice(0, 16)
    } : null;
    return {
      restricted: !!r.restricted,
      chapters: Array.isArray(r.chapters) ? r.chapters : [],
      maxPeriod: Number(r.maxPeriod) || 0,
      maxSeq: Number(r.maxSeq) || 0,
      modules: { ...DEFAULT_MODULES, ...(r.modules || {}) },
      beltLevels: Array.isArray(r.beltLevels) && r.beltLevels.length ? r.beltLevels : [...ALL_BELT_LEVELS],
      weeklyMission: {
        text: String(wm.text || '').trim().slice(0, 240),
        target: String(wm.target || '').trim().slice(0, 40)
      },
      flashEval,
      livePoll: (r.livePoll && typeof r.livePoll === 'object' && r.livePoll.active) ? r.livePoll : null,
      nextExam: (r.nextExam && typeof r.nextExam === 'object' && r.nextExam.active) ? {
        active: true,
        title: String(r.nextExam.title || '').trim().slice(0, 120),
        date: String(r.nextExam.date || '').trim().slice(0, 10),
        chapters: Array.isArray(r.nextExam.chapters) ? r.nextExam.chapters : []
      } : null,
      currentChapter: String(r.currentChapter || '').trim().slice(0, 60),
      newChapters: Array.isArray(r.newChapters) ? r.newChapters.slice(0, 19) : [],
      devoirCommun: (r.devoirCommun && typeof r.devoirCommun === 'object')
        ? { visible: r.devoirCommun.visible !== false, corrige: r.devoirCommun.corrige !== false }
        : { visible: true, corrige: true },
      focusRep: (r.focusRep && typeof r.focusRep === 'object')
        ? { enabled: r.focusRep.enabled !== false, locked: !!r.focusRep.locked }
        : { enabled: true, locked: false }
    };
  }

  function isTeacherPage() {
    return !!(document.getElementById('viewHub') || document.getElementById('hubHomeView'));
  }

  function isChapterUnlocked(chId) {
    if (isTeacherPage()) return true;
    const r = getRuleForClass();
    if (!r.restricted) return true;
    return r.chapters.includes(chId);
  }

  function isExerciceurUnlocked(exOrId) {
    if (isTeacherPage()) return true;
    const r = getRuleForClass();
    if (!r.restricted) return true;
    const chIds = (exOrId && typeof exOrId === 'object' && Array.isArray(exOrId.chapterIds))
      ? exOrId.chapterIds
      : (EX_ID_TO_CHAPTERS[String(exOrId || '')] || []);
    if (!chIds.length) return true;
    return chIds.some(id => r.chapters.includes(id));
  }

  function isAutomatismeUnlocked(autoItem) {
    if (isTeacherPage()) return true;
    const r = getRuleForClass();
    if (!r.restricted) return true;
    if (r.modules.automatismes === false) return false;
    const num = typeof autoItem === 'object' ? Number(autoItem.n) : Number(autoItem);
    const chList = AUTO_TO_CHAPTERS[num] || [];
    if (chList.length && chList.some(id => r.chapters.includes(id))) return true;
    if (typeof autoItem === 'object' && r.maxPeriod > 0 && Number(autoItem.period) <= r.maxPeriod) return true;
    return false;
  }

  function isModuleUnlocked(modKey) {
    if (isTeacherPage()) return true;
    const r = getRuleForClass();
    if (!r.restricted) return true;
    return r.modules[modKey] !== false;
  }

  function isBeltLevelUnlocked(lvlId) {
    if (isTeacherPage()) return true;
    const r = getRuleForClass();
    if (!r.restricted) return true;
    if (r.modules.ceintures === false) return false;
    return r.beltLevels.includes(lvlId);
  }

  function isRedactionModelUnlocked(modelId) {
    if (isTeacherPage()) return true;
    const r = getRuleForClass();
    if (!r.restricted) return true;
    if (r.modules.redaction === false) return false;
    const ch = REDAC_TO_CHAPTER[modelId];
    return ch ? r.chapters.includes(ch) : true;
  }

  function showLockedNotice(label) {
    const msg = label
      ? `🔒 « ${label} » sera débloqué bientôt en classe par ton professeur !`
      : '🔒 Ce contenu sera débloqué bientôt en classe par ton professeur !';
    if (typeof window.phUiToast === 'function') window.phUiToast(msg, 'warn');
  }

  function getUnlockedChaptersList() {
    const list = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    return list.filter(ch => isChapterUnlocked(ch.id));
  }

  /* ==================== SYNCHRONISATION CLOUD DES RÈGLES D'ACCÈS ==================== */
  async function fetchStudentClassAccess(stuCode) {
    if (!window.PH_CLOUD || !window.PH_CLOUD.isConfigured || !window.PH_CLOUD.isConfigured()) return null;
    if (!navigator.onLine) return getRuleForClass();
    const cls = inferClassPrefix(stuCode || (window.PH_CLOUD.getStudentCode && window.PH_CLOUD.getStudentCode()) || '');
    if (!cls) return null;
    try {
      const rule = await window.PH_CLOUD.dispatchAction('get_class_access', { p_class_code: cls }, null);
      if (rule && typeof rule === 'object') {
        const all = loadAllRulesLocal();
        all[cls] = rule;
        saveAllRulesLocal(all);
        if (typeof window.refreshStudentPortalUiAfterCloudChange === 'function') {
          window.refreshStudentPortalUiAfterCloudChange();
        }
        return rule;
      }
    } catch (e) {}
    return getRuleForClass(cls);
  }

  /* ==================== ÉCRAN DE CONNEXION OBLIGATOIRE (ACCÈS IMPOSSIBLE SANS CODE) ==================== */
  function removeMandatoryLoginGate() {
    const g = document.getElementById('phMandatoryCodeGate');
    if (g) g.remove();
    document.body && document.body.classList.remove('ph-gate-locked');
  }

  function ensureStudentLoginGate(opts) {
    if (isTeacherPage()) return true;
    const inExerciseur = !!(opts && opts.inExerciseur);
    const code = (window.PH_CLOUD && window.PH_CLOUD.getStudentCode) ? window.PH_CLOUD.getStudentCode() : '';
    if (code && code.length >= 3) {
      removeMandatoryLoginGate();
      return true;
    }

    injectGateStyles();
    document.body && document.body.classList.add('ph-gate-locked');
    let gate = document.getElementById('phMandatoryCodeGate');
    if (!gate) {
      gate = document.createElement('div');
      gate.id = 'phMandatoryCodeGate';
      gate.setAttribute('role', 'dialog');
      gate.setAttribute('aria-modal', 'true');
      gate.setAttribute('aria-labelledby', 'phGateTitle');
      document.body.appendChild(gate);
    }

    const logoSrc = inExerciseur ? '../assets/logo_cph.png' : 'assets/logo_cph.png';
    gate.innerHTML = `
      <div class="ph-gate-card">
        <img src="${logoSrc}" alt="Collège Paul Hermann" class="ph-gate-logo" onerror="this.style.display='none'">
        <div class="ph-gate-kicker">COLLÈGE PAUL HERMANN • MATHÉMATIQUES 4<sup>e</sup></div>
        <h2 id="phGateTitle" class="ph-gate-title">🔑 Connexion requise</h2>
        <p class="ph-gate-sub">
          Saisis ton <strong>code élève anonyme</strong> (collé dans ton carnet, ex : <code>4A-7K2</code>) pour accéder à ton espace et retrouver ta progression.
        </p>
        <div class="ph-gate-form">
          <input type="text" id="phGateCodeInp" class="ph-gate-inp" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ex : 4A-7K2" onkeydown="if(event.key==='Enter') window.PH_ACCESS.submitGateCode(${inExerciseur});">
          <button type="button" id="phGateSubmitBtn" class="ph-gate-btn" onclick="window.PH_ACCESS.submitGateCode(${inExerciseur})">🔓 Accéder à mon espace</button>
        </div>
        <div id="phGateFeedback" class="ph-gate-fb"></div>
        <div class="ph-gate-rgpd">
          🔒 <strong>100 % anonyme &amp; RGPD :</strong> aucun nom ni adresse e-mail ne sont demandés.
          ${!inExerciseur ? `<button type="button" class="ph-gate-link" onclick="window.openRgpdNoticeModal && window.openRgpdNoticeModal()">Mentions RGPD</button>` : ''}
        </div>
      </div>`;

    setTimeout(() => {
      const inp = document.getElementById('phGateCodeInp');
      if (inp) inp.focus();
    }, 40);
    return false;
  }

  async function submitGateCode(inExerciseur) {
    const inp = document.getElementById('phGateCodeInp');
    const fb = document.getElementById('phGateFeedback');
    const btn = document.getElementById('phGateSubmitBtn');
    const raw = (inp ? inp.value : '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');

    if (raw.length < 3 || raw.length > 20) {
      if (fb) fb.innerHTML = '<span style="color:#dc2626;">⚠️ Code invalide. Vérifie ta carte (ex : 4A-7K2).</span>';
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Vérification…'; }
    if (fb) fb.innerHTML = '<span style="color:#0369a1;">⏳ Connexion à ton compte élève…</span>';

    try {
      const configured = !!(window.PH_CLOUD && window.PH_CLOUD.isConfigured && window.PH_CLOUD.isConfigured());
      if (configured && !navigator.onLine) {
        if (fb) fb.innerHTML = '<span style="color:#b45309;">📴 Connexion Internet requise pour valider ton code lors de la 1re connexion sur cet appareil.</span>';
        if (btn) { btn.disabled = false; btn.textContent = '🔓 Accéder à mon espace'; }
        return;
      }

      if (configured && window.PH_CLOUD && window.PH_CLOUD.dispatchAction) {
        try {
          const chk = await window.PH_CLOUD.dispatchAction('check_student_code', { p_student_code: raw }, null);
          if (chk && typeof chk === 'object') {
            if (chk.valid === false) {
              if (fb) fb.innerHTML = '<span style="color:#dc2626;">❌ Code inconnu ou non autorisé. Vérifie ta carte code anonyme ou demande à ton professeur.</span>';
              if (btn) { btn.disabled = false; btn.textContent = '🔓 Accéder à mon espace'; }
              return;
            }
            if (chk.access && typeof chk.access === 'object') {
              const all = loadAllRulesLocal();
              all[String(chk.class_code || inferClassPrefix(raw)).toUpperCase()] = chk.access;
              saveAllRulesLocal(all);
            }
          }
        } catch (chkErr) {
          // Repli silencieux si supabase_upgrade_v210.sql n'est pas encore exécuté
        }
      }

      const prevCode = (window.PH_CLOUD && window.PH_CLOUD.getStudentCode) ? window.PH_CLOUD.getStudentCode() : '';
      if (typeof window.setStudentCloudCode === 'function') window.setStudentCloudCode(raw);
      else localStorage.setItem('ph_maths4e_cloud_student_code_v1', raw);

      const res = (window.PH_CLOUD && window.PH_CLOUD.pullProfile)
        ? await window.PH_CLOUD.pullProfile({ replaceLocal: raw !== prevCode })
        : { ok: true };

      await fetchStudentClassAccess(raw);

      removeMandatoryLoginGate();
      if (res && res.firstName && typeof window.phUiToast === 'function') {
        window.phUiToast(`👋 Bonjour ${res.firstName} ! Ton espace est prêt.`);
      }
      if (inExerciseur && window._phActiveExStorageId) {
        checkExerciseurGate(window._phActiveExStorageId);
      }
    } catch (e) {
      if (fb) fb.innerHTML = `<span style="color:#dc2626;">❌ Erreur de connexion : ${esc(e.message || e)}</span>`;
      if (btn) { btn.disabled = false; btn.textContent = '🔓 Accéder à mon espace'; }
    }
  }

  /* ==================== CONTRÔLE D'ACCÈS DANS LES 12 EXERCISEURS AUTONOMES ==================== */
  /* ==================== VERROUILLAGE PORTAIL PROFESSEUR (v213) ==================== */
  const PH_TEACHER_SESS_KEY     = 'ph_maths4e_teacher_unlocked_sess_v1';
  const PH_TEACHER_REMEMBER_KEY = 'ph_maths4e_teacher_remember_v1';
  const PH_TEACHER_HASH_KEY     = 'ph_maths4e_teacher_gate_hash_v1';
  const PH_TEACHER_TBI_TS_KEY   = 'ph_maths4e_tbi_launch_ts_v1';
  const PH_TEACHER_TBI_TAB_KEY  = 'ph_maths4e_tbi_tab_ok_v1';

  // SHA-256 synchrone (FIPS 180-4) pour vérification locale hors-ligne sans mot de passe en clair
  function _phSha256Hex(asciiStr) {
    const utf8 = unescape(encodeURIComponent(String(asciiStr || '')));
    const K = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
    ];
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const bytes = [];
    for (let i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i));
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 0x100000000);
    const lo = bitLen >>> 0;
    bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
    bytes.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    const rr = (x, n) => (x >>> n) | (x << (32 - n));
    const W = new Array(64);
    for (let off = 0; off < bytes.length; off += 64) {
      for (let i = 0; i < 16; i++) {
        W[i] = ((bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3]) >>> 0;
      }
      for (let i = 16; i < 64; i++) {
        const s0 = rr(W[i - 15], 7) ^ rr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rr(W[i - 2], 17) ^ rr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25);
        const ch = (e & f) ^ ((~e) & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H = [
        (H[0] + a) >>> 0, (H[1] + b) >>> 0, (H[2] + c) >>> 0, (H[3] + d) >>> 0,
        (H[4] + e) >>> 0, (H[5] + f) >>> 0, (H[6] + g) >>> 0, (H[7] + h) >>> 0
      ];
    }
    return H.map(v => ('00000000' + v.toString(16)).slice(-8)).join('');
  }

  function _hashTeacherSecret(sec) {
    return _phSha256Hex('PH4E_TEACHER_GATE_V1|' + String(sec || '').trim());
  }

  function isTeacherSessionUnlocked() {
    try {
      const sessTok = String(sessionStorage.getItem(PH_TEACHER_SESS_KEY) || '').trim();
      if (sessTok.length === 64) return true;
      const remember = localStorage.getItem(PH_TEACHER_REMEMBER_KEY) === '1';
      const ephem = (typeof window.isTeacherSecretEphemeral === 'function')
        ? window.isTeacherSecretEphemeral()
        : (localStorage.getItem('ph_maths4e_cloud_teacher_ephem_v1') === '1');
      const storedHash = String(localStorage.getItem(PH_TEACHER_HASH_KEY) || '').trim();
      const savedSec = (typeof window.getTeacherSecret === 'function')
        ? window.getTeacherSecret()
        : String(localStorage.getItem('ph_maths4e_cloud_teacher_secret_v1') || '').trim();
      if (remember && !ephem && storedHash.length === 64 && savedSec && _hashTeacherSecret(savedSec) === storedHash) {
        sessionStorage.setItem(PH_TEACHER_SESS_KEY, storedHash);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function markTbiLaunch() {
    if (!isTeacherSessionUnlocked()) return;
    try { localStorage.setItem(PH_TEACHER_TBI_TS_KEY, String(Date.now())); } catch (e) {}
  }

  function removeTeacherLockGate() {
    const g = document.getElementById('phTeacherLockGate');
    if (g) g.remove();
    document.body && document.body.classList.remove('ph-teacher-locked');
  }

  function ensureTeacherLoginGate() {
    if (!isTeacherPage()) return true;
    if (isTeacherSessionUnlocked()) {
      removeTeacherLockGate();
      return true;
    }

    injectGateStyles();
    document.body && document.body.classList.add('ph-teacher-locked');
    let gate = document.getElementById('phTeacherLockGate');
    if (!gate) {
      gate = document.createElement('div');
      gate.id = 'phTeacherLockGate';
      gate.setAttribute('role', 'dialog');
      gate.setAttribute('aria-modal', 'true');
      gate.setAttribute('aria-labelledby', 'phTeacherGateTitle');
      document.body.appendChild(gate);
    }

    const hasKnownDeviceHash = !!(localStorage.getItem(PH_TEACHER_HASH_KEY) || '');
    const defaultShared = !hasKnownDeviceHash || (typeof window.isTeacherSecretEphemeral === 'function' ? window.isTeacherSecretEphemeral() : true);

    gate.innerHTML = `
      <div class="ph-gate-card">
        <img src="assets/logo_cph.png" alt="Collège Paul Hermann" class="ph-gate-logo" onerror="this.style.display='none'">
        <div class="ph-gate-kicker">COLLÈGE PAUL HERMANN • ESPACE ENSEIGNANT</div>
        <h2 id="phTeacherGateTitle" class="ph-gate-title">🔐 Accès Professeur verrouillé</h2>
        <p class="ph-gate-sub">
          Saisis ton <strong>Secret Professeur</strong> pour ouvrir le TBI, les corrigés, les exports PDF et le tableau de bord de suivi des classes.
        </p>
        <div class="ph-gate-form">
          <div class="ph-tgate-inp-wrap">
            <input type="password" id="phTeacherGateInp" class="ph-tgate-inp" autocomplete="current-password" placeholder="Secret Professeur" onkeydown="if(event.key==='Enter') window.PH_ACCESS.submitTeacherGate();">
            <button type="button" class="ph-tgate-eye" title="Afficher / Masquer" aria-label="Afficher ou masquer le mot de passe" onclick="const i=document.getElementById('phTeacherGateInp'); if(i){ i.type=i.type==='password'?'text':'password'; this.textContent=i.type==='password'?'👁️':'🙈'; }">👁️</button>
          </div>
          <label class="ph-tgate-chk">
            <input type="checkbox" id="phTeacherGateSharedChk" ${defaultShared ? 'checked' : ''}>
            <span>🔒 PC de salle partagé (verrouiller automatiquement à la fermeture)</span>
          </label>
          <button type="button" id="phTeacherGateSubmitBtn" class="ph-gate-btn" onclick="window.PH_ACCESS.submitTeacherGate()">🔓 Déverrouiller l’Espace Professeur</button>
        </div>
        <div id="phTeacherGateFeedback" class="ph-gate-fb"></div>
        <a href="eleves.html" class="ph-tgate-stu-link">🎓 Je suis élève → Aller au Portail Élèves</a>
      </div>`;

    setTimeout(() => {
      const inp = document.getElementById('phTeacherGateInp');
      if (inp) inp.focus();
    }, 40);
    return false;
  }

  async function submitTeacherGate() {
    const inp = document.getElementById('phTeacherGateInp');
    const chk = document.getElementById('phTeacherGateSharedChk');
    const fb = document.getElementById('phTeacherGateFeedback');
    const btn = document.getElementById('phTeacherGateSubmitBtn');
    const secret = String(inp ? inp.value : '').trim();
    const isShared = !!(chk && chk.checked);

    if (!secret) {
      if (fb) fb.innerHTML = '<span style="color:#dc2626;">⚠️ Saisis ton Secret Professeur.</span>';
      if (inp) inp.focus();
      return;
    }

    if (btn) { btn.disabled = true; btn.textContent = '⏳ Vérification…'; }
    if (fb) fb.innerHTML = '<span style="color:#0369a1;">⏳ Vérification sécurisée en cours…</span>';

    const finishUnlock = (offlineMode) => {
      const h = _hashTeacherSecret(secret);
      try {
        sessionStorage.setItem(PH_TEACHER_SESS_KEY, h);
        if (isShared) {
          localStorage.setItem(PH_TEACHER_REMEMBER_KEY, '0');
          localStorage.removeItem(PH_TEACHER_HASH_KEY);
        } else {
          localStorage.setItem(PH_TEACHER_REMEMBER_KEY, '1');
          localStorage.setItem(PH_TEACHER_HASH_KEY, h);
        }
        if (typeof window.saveTeacherSecret === 'function') {
          window.saveTeacherSecret(secret, isShared);
        }
      } catch (e) {}
      removeTeacherLockGate();
      if (typeof window.phUiToast === 'function') {
        window.phUiToast(offlineMode ? '🔓 Espace Professeur déverrouillé (mode hors-ligne).' : '🔓 Espace Professeur déverrouillé !');
      }
    };

    try {
      const configured = !!(window.PH_CLOUD && window.PH_CLOUD.isConfigured && window.PH_CLOUD.isConfigured());
      const storedHash = String(localStorage.getItem(PH_TEACHER_HASH_KEY) || '').trim();

      if (configured && navigator.onLine && window.PH_CLOUD && window.PH_CLOUD.dispatchAction) {
        await window.PH_CLOUD.dispatchAction('teacher_dashboard', { p_teacher_secret: secret }, secret);
        finishUnlock(false);
        return;
      }

      // Hors-ligne : autorisé uniquement si cet ordinateur personnel a déjà été authentifié en ligne
      if (storedHash.length === 64) {
        if (_hashTeacherSecret(secret) === storedHash) {
          finishUnlock(true);
          return;
        }
        if (fb) fb.innerHTML = '<span style="color:#dc2626;">❌ Secret Professeur incorrect.</span>';
      } else if (!navigator.onLine) {
        if (fb) fb.innerHTML = '<span style="color:#b45309;">📴 Connexion Internet requise pour la 1re authentification enseignant sur cet appareil.</span>';
      } else {
        if (fb) fb.innerHTML = '<span style="color:#b91c1c;">⚠️ Configuration Cloud absente (vérifie <code>js/cloud_config.js</code>).</span>';
      }
    } catch (e) {
      if (fb) fb.innerHTML = '<span style="color:#dc2626;">❌ Secret Professeur incorrect (accès refusé).</span>';
    }

    if (btn) { btn.disabled = false; btn.textContent = '🔓 Déverrouiller l’Espace Professeur'; }
    if (inp) { inp.value = ''; inp.focus(); }
  }

  function lockTeacherPortal() {
    try {
      sessionStorage.removeItem(PH_TEACHER_SESS_KEY);
      sessionStorage.removeItem('ph_maths4e_cloud_teacher_secret_v1');
      localStorage.setItem(PH_TEACHER_REMEMBER_KEY, '0');
      localStorage.removeItem(PH_TEACHER_TBI_TS_KEY);
    } catch (e) {}
    if (typeof window.closeAllHubMenus === 'function') window.closeAllHubMenus();
    ensureTeacherLoginGate();
  }

  function isTeacherOriginExerciseur() {
    try {
      if (sessionStorage.getItem(PH_TEACHER_TBI_TAB_KEY) === '1') return true;
      const p = new URLSearchParams(window.location.search);
      const hasFromFlag = (p.get('from') === 'espace') || (sessionStorage.getItem('ph_maths4e_origin') === 'espace');
      if (!hasFromFlag) return false;
      if (isTeacherSessionUnlocked()) {
        sessionStorage.setItem(PH_TEACHER_TBI_TAB_KEY, '1');
        return true;
      }
      const launchTs = Number(localStorage.getItem(PH_TEACHER_TBI_TS_KEY) || 0);
      if (launchTs > 0 && (Date.now() - launchTs) < 15000) {
        localStorage.removeItem(PH_TEACHER_TBI_TS_KEY);
        sessionStorage.setItem(PH_TEACHER_TBI_TAB_KEY, '1');
        return true;
      }
    } catch (e) {}
    return false;
  }

  function showExerciseurLockedOverlay() {
    let ov = document.getElementById('phExLockedOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phExLockedOverlay';
      ov.style.cssText = 'position:fixed; inset:0; z-index:9400; background:rgba(15,23,42,0.92); backdrop-filter:blur(6px); display:flex; align-items:center; justify-content:center; padding:18px; font-family:system-ui,-apple-system,sans-serif;';
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div style="background:#ffffff; color:#0f172a; border-radius:20px; max-width:440px; width:100%; padding:24px; text-align:center; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; align-items:center; gap:12px;">
        <div style="font-size:3rem;">🔒</div>
        <strong style="font-size:1.15rem; color:#1e293b;">Exerciseur bientôt disponible</strong>
        <p style="margin:0; font-size:0.9rem; color:#475569; line-height:1.5; font-weight:600;">
          Ce chapitre n’a pas encore été débloqué pour ta classe par ton professeur. Reviens au Portail Élèves pour travailler les chapitres ouverts !
        </p>
        <a href="../eleves.html" style="display:inline-flex; align-items:center; gap:6px; padding:10px 18px; border-radius:11px; background:#4f46e5; color:#ffffff; text-decoration:none; font-weight:800; font-size:0.92rem;">🎓 Retour au Portail Élèves</a>
      </div>`;
  }

  async function checkExerciseurGate(exStorageId) {
    window._phActiveExStorageId = exStorageId;
    if (isTeacherOriginExerciseur()) return true;
    const hasCode = ensureStudentLoginGate({ inExerciseur: true });
    if (!hasCode) return false;
    await fetchStudentClassAccess();
    if (!isExerciceurUnlocked(exStorageId)) {
      showExerciseurLockedOverlay();
      return false;
    }
    const existing = document.getElementById('phExLockedOverlay');
    if (existing) existing.remove();
    return true;
  }

  /* ==================== PANNEAU PROF : PILOTAGE DES ACCÈS PAR CLASSE (index.html) ==================== */
  const teacherAccessState = {
    selectedClassCode: '',
    rulesMap: {},
    loadedFromCloud: false
  };

  function getTeacherClassesList() {
    const out = [];
    const seen = new Set();
    try {
      const hubRaw = localStorage.getItem('paul_hermann_maths_4e_hub_v1');
      if (hubRaw) {
        const hub = JSON.parse(hubRaw);
        if (hub && hub.classes) {
          Object.values(hub.classes).forEach(cls => {
            if (!cls || !cls.name) return;
            const prefix = makePrefixFromClassName(cls.name);
            if (!seen.has(prefix)) {
              seen.add(prefix);
              out.push({ code: prefix, label: `${cls.name} (${prefix})` });
            }
          });
        }
      }
    } catch (e) {}
    if (!out.length) out.push({ code: '4A', label: '4e A (4A)' });
    out.push({ code: 'DEFAULT', label: '🌐 Défaut (autres classes)' });
    return out;
  }

  function ensureDraftRule(clsCode) {
    if (!teacherAccessState.rulesMap[clsCode]) {
      const chAll = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS.map(c => c.id) : [];
      teacherAccessState.rulesMap[clsCode] = {
        restricted: false,
        chapters: chAll,
        maxPeriod: 5,
        maxSeq: 76,
        modules: { ...DEFAULT_MODULES },
        beltLevels: [...ALL_BELT_LEVELS]
      };
    }
    const r = teacherAccessState.rulesMap[clsCode];
    if (!Array.isArray(r.chapters)) r.chapters = [];
    r.modules = { ...DEFAULT_MODULES, ...(r.modules || {}) };
    if (!Array.isArray(r.beltLevels) || !r.beltLevels.length) r.beltLevels = [...ALL_BELT_LEVELS];
    if (!r.weeklyMission || typeof r.weeklyMission !== 'object') r.weeklyMission = { text: '', target: '' };
    if (!r.flashEval || typeof r.flashEval !== 'object') {
      const nowId = 'EV_' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '_' + String(Math.floor(100 + Math.random() * 899));
      r.flashEval = {
        active: false,
        id: nowId,
        title: 'Mini-éval Flash 4e',
        chapters: ['__auto__'],
        nbQ: 5,
        durationMin: 8,
        scale: 10,
        maxAttempts: 1,
        noCalc: true,
        dueDate: ''
      };
    }
    return r;
  }

  async function openClassAccessModal() {
    let ov = document.getElementById('phClassAccessOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phClassAccessOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:474; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }

    const clsList = getTeacherClassesList();
    if (!teacherAccessState.selectedClassCode) {
      const active = (typeof getActiveClass === 'function' && getActiveClass()) ? makePrefixFromClassName(getActiveClass().name) : clsList[0].code;
      teacherAccessState.selectedClassCode = clsList.some(c => c.code === active) ? active : clsList[0].code;
    }
    teacherAccessState.rulesMap = loadAllRulesLocal();
    renderClassAccessModal();
    ov.style.display = 'flex';

    if (window.PH_CLOUD && window.PH_CLOUD.isConfigured && window.PH_CLOUD.isConfigured() && navigator.onLine) {
      try {
        const remote = await window.PH_CLOUD.dispatchAction('get_class_access', { p_class_code: '*' }, null);
        if (remote && typeof remote === 'object' && Object.keys(remote).length > 0) {
          teacherAccessState.rulesMap = { ...teacherAccessState.rulesMap, ...remote };
          saveAllRulesLocal(teacherAccessState.rulesMap);
          teacherAccessState.loadedFromCloud = true;
          renderClassAccessModal();
        }
      } catch (e) {}
    }
  }

  function applyPeriodPresetToClass(maxP) {
    const r = ensureDraftRule(teacherAccessState.selectedClassCode);
    const chAll = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const objList = (typeof OBJECTIFS_4E !== 'undefined' && Array.isArray(OBJECTIFS_4E)) ? OBJECTIFS_4E : [];
    if (maxP <= 0) {
      r.restricted = true;
      r.chapters = [];
      r.maxPeriod = 0;
      r.maxSeq = 0;
    } else if (maxP >= 5) {
      r.restricted = false;
      r.chapters = chAll.map(c => c.id);
      r.maxPeriod = 5;
      r.maxSeq = 76;
    } else {
      r.restricted = true;
      r.maxPeriod = maxP;
      const unlocked = new Set();
      objList.forEach(o => {
        if (Array.isArray(o.periods) && o.periods.some(p => Number(p) <= maxP)) unlocked.add(o.chapterId);
      });
      if (typeof SPIRAL_PROGRESSION !== 'undefined' && Array.isArray(SPIRAL_PROGRESSION)) {
        let lastIdx = 0;
        SPIRAL_PROGRESSION.forEach((sq, i) => {
          if (Number(sq.period) <= maxP) {
            unlocked.add(sq.chapterId);
            lastIdx = i + 1;
          }
        });
        r.maxSeq = lastIdx;
      }
      r.chapters = Array.from(unlocked);
    }
    renderClassAccessModal();
  }

  function applySpiralSeqPresetToClass(seqCount) {
    const n = Number(seqCount) || 0;
    const r = ensureDraftRule(teacherAccessState.selectedClassCode);
    const seqs = (typeof SPIRAL_PROGRESSION !== 'undefined' && Array.isArray(SPIRAL_PROGRESSION)) ? SPIRAL_PROGRESSION : [];
    r.restricted = true;
    r.maxSeq = n;
    const unlocked = new Set();
    let maxP = 1;
    seqs.slice(0, n).forEach(sq => {
      if (sq.chapterId) unlocked.add(sq.chapterId);
      if (Number(sq.period) > maxP) maxP = Number(sq.period);
    });
    r.maxPeriod = n > 0 ? maxP : 0;
    r.chapters = Array.from(unlocked);
    renderClassAccessModal();
  }

  function toggleChapterInDraft(chId, checked) {
    const r = ensureDraftRule(teacherAccessState.selectedClassCode);
    r.restricted = true;
    const set = new Set(r.chapters);
    if (checked) set.add(chId);
    else set.delete(chId);
    r.chapters = Array.from(set);
    renderClassAccessModal();
  }

  function toggleModuleInDraft(modKey, checked) {
    const r = ensureDraftRule(teacherAccessState.selectedClassCode);
    r.restricted = true;
    r.modules[modKey] = !!checked;
    renderClassAccessModal();
  }

  function toggleBeltLevelInDraft(lvlId, checked) {
    const r = ensureDraftRule(teacherAccessState.selectedClassCode);
    r.restricted = true;
    const set = new Set(r.beltLevels);
    if (checked) set.add(lvlId);
    else set.delete(lvlId);
    if (set.size === 0) set.add('4e');
    r.beltLevels = ALL_BELT_LEVELS.filter(x => set.has(x));
    renderClassAccessModal();
  }

  function copyDraftToAllClasses() {
    const src = ensureDraftRule(teacherAccessState.selectedClassCode);
    const clsList = getTeacherClassesList();
    clsList.forEach(c => {
      teacherAccessState.rulesMap[c.code] = JSON.parse(JSON.stringify(src));
    });
    if (typeof window.phUiToast === 'function') {
      window.phUiToast(`📋 Réglage copié vers les ${clsList.length} profils de classe. Clique sur « Enregistrer & Publier » !`);
    }
    renderClassAccessModal();
  }

  async function saveAndPublishClassAccess() {
    const fb = document.getElementById('phAccessFeedback');
    const r = ensureDraftRule(teacherAccessState.selectedClassCode);
    r.updatedAt = new Date().toISOString();
    saveAllRulesLocal(teacherAccessState.rulesMap);

    const sec = (typeof window.getTeacherSecret === 'function')
      ? window.getTeacherSecret()
      : (sessionStorage.getItem('ph_maths4e_cloud_teacher_secret_v1') || localStorage.getItem('ph_maths4e_cloud_teacher_secret_v1') || '');
    if (!window.PH_CLOUD || !window.PH_CLOUD.isConfigured || !window.PH_CLOUD.isConfigured() || !sec) {
      if (fb) fb.innerHTML = '<span style="color:#b45309;">⚠️ Enregistré localement uniquement. Renseigne ton Secret Prof dans ☁️ Suivi Cloud pour publier vers tous les appareils élèves.</span>';
      return;
    }

    if (fb) fb.innerHTML = '<span style="color:#0369a1;">⏳ Publication des règles d’accès vers Supabase…</span>';
    try {
      await window.PH_CLOUD.dispatchAction('teacher_set_class_access', {
        p_teacher_secret: sec,
        p_rules: teacherAccessState.rulesMap
      }, sec);
      if (fb) fb.innerHTML = '<span style="color:#15803d;">✅ Publié en direct ! Les règles de cette classe sont actives dans Supabase.</span>';
      if (typeof window.phUiToast === 'function') window.phUiToast('✅ Accès élèves publiés en direct pour ta classe !');
    } catch (e) {
      if (fb) fb.innerHTML = `<span style="color:#b91c1c;">❌ Erreur : ${esc(e.message || e)}. (Pense à exécuter <code>supabase_upgrade_v210.sql</code> dans Supabase SQL Editor !)</span>`;
    }
  }

  function renderClassAccessModal() {
    const ov = document.getElementById('phClassAccessOverlay');
    if (!ov) return;
    const clsList = getTeacherClassesList();
    const curCode = teacherAccessState.selectedClassCode;
    const r = ensureDraftRule(curCode);
    const chapters = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const seqs = (typeof SPIRAL_PROGRESSION !== 'undefined' && Array.isArray(SPIRAL_PROGRESSION)) ? SPIRAL_PROGRESSION : [];
    const objList = (typeof OBJECTIFS_4E !== 'undefined' && Array.isArray(OBJECTIFS_4E)) ? OBJECTIFS_4E : [];
    const autoList = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK : [];

    const unlockedChCount = r.restricted ? r.chapters.length : chapters.length;
    const unlockedExCount = Object.keys(EX_ID_TO_CHAPTERS).filter(exId => !r.restricted || EX_ID_TO_CHAPTERS[exId].some(c => r.chapters.includes(c))).length;
    const unlockedAutoCount = autoList.filter(it => {
      if (!r.restricted) return true;
      if (r.modules.automatismes === false) return false;
      const chs = AUTO_TO_CHAPTERS[it.n] || [];
      return chs.some(c => r.chapters.includes(c)) || (r.maxPeriod > 0 && Number(it.period) <= r.maxPeriod);
    }).length;

    const beltLevelsMeta = (window.BELT_LEVELS_META || [
      { id: 'tables', icon: '✖️', label: 'Tables (2–10)' },
      { id: 'cm1', icon: '🌱', label: 'CE2–CM1' },
      { id: 'cm2', icon: '🌿', label: 'CM2' },
      { id: '6e',  icon: '📘', label: '6e' },
      { id: '5e',  icon: '📙', label: '5e' },
      { id: '4e',  icon: '📕', label: '4e' }
    ]);

    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:980px; width:100%; max-height:92vh; overflow:auto; padding:16px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <div>
            <strong style="font-size:1.08rem;">🔐 Pilotage des Accès Élèves par Classe (en direct)</strong>
            <div style="font-size:0.78rem; color:#475569; font-weight:700;">Débloque progressivement les chapitres, objectifs, fiches, exerciseurs et automatismes visibles par tes élèves.</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:5px 11px;" onclick="document.getElementById('phClassAccessOverlay').style.display='none'">✕</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 13px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.86rem;">Classe :</strong>
            <select class="hub-select" style="padding:6px 10px; font-weight:900; font-size:0.86rem;" onchange="window.PH_ACCESS._selectTeacherClass(this.value)">
              ${clsList.map(c => `<option value="${esc(c.code)}" ${c.code === curCode ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
            </select>
            <button type="button" class="btn ${!r.restricted ? 'btn-success' : 'btn-secondary'}" style="font-size:0.78rem; padding:5px 11px;" onclick="window.PH_ACCESS._setRestricted(false)">🔓 Tout ouvert</button>
            <button type="button" class="btn ${r.restricted ? 'btn-primary' : 'btn-secondary'}" style="font-size:0.78rem; padding:5px 11px;" onclick="window.PH_ACCESS._setRestricted(true)">🔐 Accès piloté</button>
          </div>
          <div style="font-size:0.78rem; font-weight:900; color:#312e81; background:#eef2ff; border:1px solid #c7d2fe; padding:4px 10px; border-radius:999px;">
            ✅ ${unlockedChCount}/19 chap. • ${unlockedExCount}/12 exerc. • ${unlockedAutoCount}/39 auto.
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:12px; padding:9px 12px;">
          <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
            <strong style="font-size:0.78rem; color:#312e81;">📅 Raccourcis Période :</strong>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="window.PH_ACCESS.applyPeriodPreset(1)">P1</button>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="window.PH_ACCESS.applyPeriodPreset(2)">P1 → P2</button>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="window.PH_ACCESS.applyPeriodPreset(3)">P1 → P3</button>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="window.PH_ACCESS.applyPeriodPreset(4)">P1 → P4</button>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="window.PH_ACCESS.applyPeriodPreset(5)">Tout (P1→P5)</button>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem; color:#b91c1c;" onclick="window.PH_ACCESS.applyPeriodPreset(0)">🔒 Tout verrouiller</button>
          </div>
          ${seqs.length ? `
            <div style="display:flex; gap:6px; align-items:center;">
              <strong style="font-size:0.76rem; color:#312e81;">🌀 Jusqu’à la séquence :</strong>
              <select class="hub-select" style="padding:4px 8px; font-size:0.76rem; max-width:250px;" onchange="if(this.value!=='') window.PH_ACCESS.applySpiralSeqPreset(this.value)">
                <option value="">Choisir S1 → S${seqs.length}…</option>
                ${seqs.map((sq, idx) => `<option value="${idx + 1}" ${r.maxSeq === (idx + 1) ? 'selected' : ''}>${esc(sq.code)} (P${sq.period}) — ${esc(sq.title.slice(0, 36))}</option>`).join('')}
              </select>
            </div>` : ''}
        </div>

        <div>
          <div style="font-size:0.84rem; font-weight:900; color:#1e293b; margin-bottom:6px;">📚 Chapitres débloqués pour cette classe ${!r.restricted ? '<span style="color:#15803d; font-weight:700;">(Mode « Tout ouvert » actif)</span>' : '(les chapitres décochés sont verrouillés pour cette classe)'}</div>
          <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:6px; max-height:31vh; overflow:auto; padding:2px;">
            ${chapters.map(ch => {
              const checked = !r.restricted || r.chapters.includes(ch.id);
              const oMeta = objList.find(o => o.chapterId === ch.id);
              const perLbl = oMeta && oMeta.periods ? oMeta.periods.map(p => 'P' + p).join('·') : '';
              return `
                <label style="display:flex; align-items:flex-start; gap:7px; padding:7px 9px; border-radius:10px; border:1.5px solid ${checked ? '#86efac' : '#cbd5e1'}; background:${checked ? '#f0fdf4' : '#f8fafc'}; cursor:pointer; opacity:${checked ? '1' : '0.74'};">
                  <input type="checkbox" ${checked ? 'checked' : ''} style="margin-top:2px;" onchange="window.PH_ACCESS._toggleChapter('${esc(ch.id)}', this.checked)">
                  <div style="min-width:0; flex:1;">
                    <div style="font-size:0.72rem; font-weight:900; color:${checked ? '#15803d' : '#64748b'};">${checked ? '🔓' : '🔒'} ${esc(ch.tag)} ${perLbl ? `• ${perLbl}` : ''}</div>
                    <div style="font-size:0.8rem; font-weight:800; color:#0f172a; line-height:1.25;">${esc(ch.title)}</div>
                  </div>
                </label>`;
            }).join('')}
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:10px;">
          <div style="background:#f8fafc; border:1.5px solid #e2e8f0; border-radius:12px; padding:10px 12px;">
            <div style="font-size:0.82rem; font-weight:900; color:#1e293b; margin-bottom:6px;">🧩 Modules transversaux autorisés</div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${[
                ['automatismes', '⚡ Automatismes'],
                ['ceintures', '🥋 Ceintures'],
                ['jeux', '🕹️ Jeux vs IA'],
                ['defi_jour', '📅 Défi du jour'],
                ['redaction', '✍️ Rédaction guidée'],
                ['trouve_erreur', '🕵️ Trouve l’erreur']
              ].map(([k, lbl]) => {
                const on = !r.restricted || r.modules[k] !== false;
                return `<label style="display:inline-flex; align-items:center; gap:5px; padding:4px 9px; border-radius:999px; border:1.3px solid ${on ? '#86efac' : '#cbd5e1'}; background:${on ? '#dcfce7' : '#ffffff'}; font-size:0.76rem; font-weight:800; cursor:pointer;">
                  <input type="checkbox" ${on ? 'checked' : ''} onchange="window.PH_ACCESS._toggleModule('${k}', this.checked)"> ${lbl}
                </label>`;
              }).join('')}
            </div>
          </div>

          <div style="background:#f8fafc; border:1.5px solid #e2e8f0; border-radius:12px; padding:10px 12px;">
            <div style="font-size:0.82rem; font-weight:900; color:#1e293b; margin-bottom:6px;">🥋 Niveaux de Ceintures ouverts</div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${beltLevelsMeta.map(lv => {
                const on = !r.restricted || r.beltLevels.includes(lv.id);
                return `<label style="display:inline-flex; align-items:center; gap:5px; padding:4px 9px; border-radius:999px; border:1.3px solid ${on ? '#a5b4fc' : '#cbd5e1'}; background:${on ? '#eef2ff' : '#ffffff'}; font-size:0.76rem; font-weight:800; cursor:pointer;">
                  <input type="checkbox" ${on ? 'checked' : ''} onchange="window.PH_ACCESS._toggleBeltLevel('${lv.id}', this.checked)"> ${lv.icon} ${esc(lv.label)}
                </label>`;
              }).join('')}
            </div>
          </div>
        </div>

        <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-left:5px solid #d97706; border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:7px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <strong style="font-size:0.83rem; color:#92400e;">📌 Mission / Consigne de la semaine (affichée en haut du Portail Élèves pour cette classe)</strong>
            ${r.weeklyMission && r.weeklyMission.text ? `<button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" onclick="window.PH_ACCESS._setWeeklyMission('', '')">✕ Effacer</button>` : ''}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <input type="text" id="phWeeklyMissionInp" class="hub-input" style="flex:1; min-width:240px; padding:6px 10px; font-size:0.84rem;" maxlength="240" value="${esc((r.weeklyMission && r.weeklyMission.text) || '')}" placeholder="Ex : Cette semaine : valide la Ceinture Orange Tables + 10 min sur les Relatifs !" oninput="window.PH_ACCESS._setWeeklyMission(this.value, null)">
            <select class="hub-select" style="padding:6px 9px; font-size:0.8rem;" onchange="window.PH_ACCESS._setWeeklyMission(null, this.value)">
              <option value="" ${!(r.weeklyMission && r.weeklyMission.target) ? 'selected' : ''}>🔗 Bouton raccourci (optionnel)</option>
              <option value="belts_tables" ${(r.weeklyMission && r.weeklyMission.target === 'belts_tables') ? 'selected' : ''}>✖️ Ceintures Tables (2–10)</option>
              <option value="belts_4e" ${(r.weeklyMission && r.weeklyMission.target === 'belts_4e') ? 'selected' : ''}>🥋 Ceintures de calcul</option>
              <option value="daily" ${(r.weeklyMission && r.weeklyMission.target === 'daily') ? 'selected' : ''}>📅 Défi du jour</option>
              <option value="automatismes" ${(r.weeklyMission && r.weeklyMission.target === 'automatismes') ? 'selected' : ''}>⚡ Automatismes</option>
              <option value="exerciceurs" ${(r.weeklyMission && r.weeklyMission.target === 'exerciceurs') ? 'selected' : ''}>🎮 Exerciseurs</option>
              <option value="aventure" ${(r.weeklyMission && r.weeklyMission.target === 'aventure') ? 'selected' : ''}>⛵ Parcours 4e</option>
              <option value="redaction" ${(r.weeklyMission && r.weeklyMission.target === 'redaction') ? 'selected' : ''}>✍️ Rédaction guidée</option>
              <option value="jeux" ${(r.weeklyMission && r.weeklyMission.target === 'jeux') ? 'selected' : ''}>🕹️ Jeux (vs IA)</option>
            </select>
          </div>
        </div>


        ${(() => {
          const chListCur = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
          const curCh = String(r.currentChapter || '');
          const newSet = new Set(Array.isArray(r.newChapters) ? r.newChapters : []);
          const dc = (r.devoirCommun && typeof r.devoirCommun === 'object') ? r.devoirCommun : { visible: true, corrige: true };
          return `
            <div style="background:#fefce8; border:1.5px solid #fde047; border-left:5px solid #ca8a04; border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <strong style="font-size:0.84rem; color:#713f12;">📍 Chapitre en cours, Badges « Nouveau » &amp; Devoir Commun 4e</strong>
                <select class="hub-select" style="padding:4px 9px; font-size:0.8rem; font-weight:800; max-width:280px;" aria-label="Choisir le chapitre en cours" onchange="window.PH_ACCESS._setCurrentChapter(this.value)">
                  <option value="" ${!curCh ? 'selected' : ''}>— Automatique (dernier chapitre ouvert) —</option>
                  ${chListCur.map(ch => `<option value="${ch.id}" ${curCh === ch.id ? 'selected' : ''}>📍 ${esc(ch.tag)} — ${esc(ch.title)}</option>`).join('')}
                </select>
              </div>
              <div style="font-size:0.75rem; font-weight:700; color:#78350f;">Badges « Nouveau » visibles côté élève (cliquer pour activer/retirer) :</div>
              <div style="display:flex; flex-wrap:wrap; gap:4px;">
                ${chListCur.map(ch => {
                  const isN = newSet.has(ch.id);
                  return `<button type="button" onclick="window.PH_ACCESS._toggleNewChapter('${ch.id}')" style="padding:2px 8px; border-radius:999px; border:1.3px solid ${isN ? '#6d28d9' : '#cbd5e1'}; background:${isN ? '#6d28d9' : '#ffffff'}; color:${isN ? '#ffffff' : '#334155'}; font-size:0.71rem; font-weight:800; cursor:pointer; font-family:inherit;">${isN ? '★ ' : ''}${esc(ch.tag)}</button>`;
                }).join('')}
              </div>
              <div style="display:flex; gap:14px; flex-wrap:wrap; padding-top:4px; border-top:1px dashed #eab308; font-size:0.79rem; font-weight:800; color:#334155;">
                <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;"><input type="checkbox" ${dc.visible !== false ? 'checked' : ''} onchange="window.PH_ACCESS._setDevoirCommunField('visible', this.checked)"> 📄 Afficher « Préparer le Devoir Commun (/50) »</label>
                <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;"><input type="checkbox" ${dc.corrige !== false ? 'checked' : ''} onchange="window.PH_ACCESS._setDevoirCommunField('corrige', this.checked)"> ✅ Autoriser l’accès au Corrigé PDF</label>
              </div>
              <div style="display:flex; gap:14px; flex-wrap:wrap; padding-top:4px; border-top:1px dashed #eab308; font-size:0.79rem; font-weight:800; color:#4c1d95;">
                <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;"><input type="checkbox" ${(r.focusRep && r.focusRep.enabled === false) ? '' : 'checked'} onchange="window.PH_ACCESS._setFocusRepField('enabled', this.checked)"> 🎯 Accueil Focus REP+ par défaut (3 cartes simples)</label>
                <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;"><input type="checkbox" ${(r.focusRep && r.focusRep.locked) ? 'checked' : ''} onchange="window.PH_ACCESS._setFocusRepField('locked', this.checked)"> 🔒 Verrouiller en Focus (masquer les 54 sous-onglets)</label>
              </div>
            </div>`;
        })()}

        ${(() => {
          const ne = (r.nextExam && typeof r.nextExam === 'object') ? r.nextExam : { active: false, title: '', date: '', chapters: [] };
          const chListNe = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
          return `
            <div style="background:${ne.active ? '#fff1f2' : '#f8fafc'}; border:1.5px solid ${ne.active ? '#fda4af' : '#cbd5e1'}; border-left:5px solid ${ne.active ? '#e11d48' : '#94a3b8'}; border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <label style="display:inline-flex; align-items:center; gap:7px; cursor:pointer; font-size:0.84rem; font-weight:900; color:${ne.active ? '#9f1239' : '#334155'};">
                  <input type="checkbox" ${ne.active ? 'checked' : ''} onchange="window.PH_ACCESS._setNextExamField('active', this.checked)">
                  <span>📅 Compte à rebours « Prochain Contrôle / DS » (bandeau J−X + Plan Révision ciblé côté Élève)</span>
                </label>
              </div>
              ${ne.active ? `
                <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                  <input type="text" class="hub-input" style="flex:1; min-width:220px; padding:5px 9px; font-size:0.83rem; font-weight:700;" maxlength="120" value="${esc(ne.title || '')}" placeholder="Ex : Contrôle Pythagore & Fractions" oninput="window.PH_ACCESS._setNextExamField('title', this.value, true)">
                  <label style="display:inline-flex; align-items:center; gap:5px; font-size:0.78rem; font-weight:800; color:#334155;">
                    Date du DS :
                    <input type="date" class="hub-input" style="padding:4px 8px; font-size:0.8rem;" value="${esc(ne.date || '')}" onchange="window.PH_ACCESS._setNextExamField('date', this.value, true)">
                  </label>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:5px;">
                  ${chListNe.map(ch => {
                    const sel = Array.isArray(ne.chapters) && ne.chapters.includes(ch.id);
                    return `<button type="button" onclick="window.PH_ACCESS._toggleNextExamChapter('${ch.id}')" style="padding:3px 8px; border-radius:999px; border:1.4px solid ${sel ? '#e11d48' : '#cbd5e1'}; background:${sel ? '#e11d48' : '#ffffff'}; color:${sel ? '#ffffff' : '#334155'}; font-size:0.73rem; font-weight:800; cursor:pointer; font-family:inherit;">${sel ? '✓ ' : ''}${esc(ch.tag)} ${esc(ch.title.slice(0, 18))}</button>`;
                  }).join('')}
                </div>` : ''}
            </div>`;
        })()}

        ${(() => {
          const fe = r.flashEval || { active: false, id: 'EV_1', title: 'Mini-éval Flash 4e', chapters: ['__auto__'], nbQ: 5, durationMin: 8, scale: 10, maxAttempts: 1, noCalc: true, dueDate: '' };
          const chListFe = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
          const specialSources = [
            { id: '__auto__', label: '⚡ Automatismes (ouverts)' },
            { id: '__tables__', label: '✖️ Tables (2–10)' }
          ];
          return `
            <div style="background:${fe.active ? '#eef2ff' : '#f8fafc'}; border:1.5px solid ${fe.active ? '#818cf8' : '#cbd5e1'}; border-left:5px solid ${fe.active ? '#4f46e5' : '#94a3b8'}; border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <label style="display:inline-flex; align-items:center; gap:7px; cursor:pointer; font-size:0.85rem; font-weight:900; color:${fe.active ? '#312e81' : '#334155'};">
                  <input type="checkbox" ${fe.active ? 'checked' : ''} onchange="window.PH_ACCESS._setFlashEvalField('active', this.checked)">
                  <span>🎯 Devoir Flash / Mini-éval chronométrée (poussée en haut du Portail Élèves)</span>
                </label>
                <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                  <span style="font-family:monospace; font-size:0.72rem; background:#ffffff; border:1px solid #cbd5e1; padding:2px 7px; border-radius:6px; color:#475569;">ID : ${esc(fe.id)}</span>
                  <button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" title="Créer une nouvelle évaluation (nouvel ID) pour remettre les tentatives élèves à zéro" onclick="window.PH_ACCESS._newFlashEvalId()">🆕 Nouvelle éval</button>
                </div>
              </div>
              ${fe.active ? `
                <div style="display:flex; gap:7px; flex-wrap:wrap; align-items:center;">
                  <input type="text" class="hub-input" style="flex:1.4; min-width:210px; padding:5px 9px; font-size:0.82rem; font-weight:700;" maxlength="120" value="${esc(fe.title)}" placeholder="Titre (ex : Mini-éval Relatifs & Pythagore)" oninput="window.PH_ACCESS._setFlashEvalField('title', this.value, true)">
                  <select class="hub-select" style="padding:5px 8px; font-size:0.78rem;" onchange="window.PH_ACCESS._setFlashEvalField('nbQ', Number(this.value))">
                    <option value="5" ${fe.nbQ === 5 ? 'selected' : ''}>5 questions</option>
                    <option value="10" ${fe.nbQ === 10 ? 'selected' : ''}>10 questions</option>
                  </select>
                  <select class="hub-select" style="padding:5px 8px; font-size:0.78rem;" onchange="window.PH_ACCESS._setFlashEvalField('durationMin', Number(this.value))">
                    <option value="5" ${fe.durationMin === 5 ? 'selected' : ''}>⏳ 5 min</option>
                    <option value="8" ${fe.durationMin === 8 ? 'selected' : ''}>⏳ 8 min</option>
                    <option value="10" ${fe.durationMin === 10 ? 'selected' : ''}>⏳ 10 min</option>
                    <option value="15" ${fe.durationMin === 15 ? 'selected' : ''}>⏳ 15 min</option>
                    <option value="0" ${fe.durationMin === 0 ? 'selected' : ''}>∞ Sans chrono</option>
                  </select>
                  <select class="hub-select" style="padding:5px 8px; font-size:0.78rem;" onchange="window.PH_ACCESS._setFlashEvalField('scale', Number(this.value))">
                    <option value="10" ${fe.scale === 10 ? 'selected' : ''}>Note /10</option>
                    <option value="20" ${fe.scale === 20 ? 'selected' : ''}>Note /20</option>
                  </select>
                  <select class="hub-select" style="padding:5px 8px; font-size:0.78rem;" onchange="window.PH_ACCESS._setFlashEvalField('maxAttempts', Number(this.value))">
                    <option value="1" ${fe.maxAttempts === 1 ? 'selected' : ''}>🔒 1 essai (Éval)</option>
                    <option value="2" ${fe.maxAttempts === 2 ? 'selected' : ''}>🔁 2 essais max</option>
                    <option value="0" ${fe.maxAttempts === 0 ? 'selected' : ''}>♾️ Illimité (DM)</option>
                  </select>
                </div>
                <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center; font-size:0.76rem; font-weight:800; color:#334155;">
                  <label style="display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
                    <input type="checkbox" ${fe.noCalc ? 'checked' : ''} onchange="window.PH_ACCESS._setFlashEvalField('noCalc', this.checked)">
                    <span>🚫 Calculatrice verrouillée</span>
                  </label>
                  <label style="display:inline-flex; align-items:center; gap:5px;">
                    <span>📅 À rendre avant le (optionnel) :</span>
                    <input type="date" class="hub-input" style="padding:3px 7px; font-size:0.76rem;" value="${esc(fe.dueDate || '')}" onchange="window.PH_ACCESS._setFlashEvalField('dueDate', this.value, true)">
                  </label>
                </div>
                <div>
                  <div style="font-size:0.74rem; font-weight:800; color:#4338ca; margin-bottom:4px;">📚 Thèmes évalués (1 à 4 choix) :</div>
                  <div style="display:flex; flex-wrap:wrap; gap:5px; max-height:92px; overflow:auto;">
                    ${specialSources.map(sp => {
                      const on = (fe.chapters || []).includes(sp.id);
                      return `<button type="button" onclick="window.PH_ACCESS._toggleFlashEvalChapter('${sp.id}')" style="padding:3px 9px; border-radius:999px; border:1.3px solid ${on ? '#4f46e5' : '#cbd5e1'}; background:${on ? '#4f46e5' : '#ffffff'}; color:${on ? '#ffffff' : '#334155'}; font-size:0.73rem; font-weight:800; cursor:pointer; font-family:inherit;">${on ? '✓ ' : ''}${sp.label}</button>`;
                    }).join('')}
                    ${chListFe.map((ch, idx) => {
                      const on = (fe.chapters || []).includes(ch.id);
                      return `<button type="button" onclick="window.PH_ACCESS._toggleFlashEvalChapter('${ch.id}')" style="padding:3px 8px; border-radius:999px; border:1.3px solid ${on ? '#4f46e5' : '#cbd5e1'}; background:${on ? '#4f46e5' : '#ffffff'}; color:${on ? '#ffffff' : '#334155'}; font-size:0.72rem; font-weight:800; cursor:pointer; font-family:inherit;">${on ? '✓ ' : ''}Ch.${idx + 1} ${esc((ch.title || '').slice(0, 22))}</button>`;
                    }).join('')}
                  </div>
                </div>
              ` : `<div style="font-size:0.75rem; color:#64748b; font-weight:600;">Coche cette case pour pousser en 30 s une mini-évaluation chronométrée (/10 ou /20) avec relevé de notes automatique dans ☁️ Suivi Cloud.</div>`}
            </div>`;
        })()}

        <div id="phAccessFeedback" style="font-size:0.82rem; font-weight:800; min-height:18px;"></div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-top:1px solid #e2e8f0; padding-top:8px;">
          <button type="button" class="btn btn-secondary" style="font-size:0.8rem;" onclick="window.PH_ACCESS._copyToAllClasses()">📋 Copier ce réglage vers toutes mes classes</button>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary" onclick="document.getElementById('phClassAccessOverlay').style.display='none'">Fermer</button>
            <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_ACCESS.saveAndPublish()">💾 Enregistrer &amp; Publier aux élèves</button>
          </div>
        </div>
      </div>`;
  }

  window.PH_ACCESS = {
    AUTO_TO_CHAPTERS,
    EX_ID_TO_CHAPTERS,
    REDAC_TO_CHAPTER,
    getStudentClassCode,
    getRuleForClass,
    isChapterUnlocked,
    isExerciceurUnlocked,
    isAutomatismeUnlocked,
    isModuleUnlocked,
    isBeltLevelUnlocked,
    isRedactionModelUnlocked,
    getUnlockedChaptersList,
    showLockedNotice,
    fetchStudentClassAccess,
    ensureStudentLoginGate,
    removeMandatoryLoginGate,
    submitGateCode,
    checkExerciseurGate,
    isTeacherSessionUnlocked,
    ensureTeacherLoginGate,
    submitTeacherGate,
    lockTeacherPortal,
    markTbiLaunch,
    openClassAccessModal,
    applyPeriodPreset: applyPeriodPresetToClass,
    applySpiralSeqPreset: applySpiralSeqPresetToClass,
    saveAndPublish: saveAndPublishClassAccess,
    _selectTeacherClass(c) { teacherAccessState.selectedClassCode = c; renderClassAccessModal(); },
    _setRestricted(val) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      r.restricted = !!val;
      if (!r.restricted && typeof CHAPTERS !== 'undefined') r.chapters = CHAPTERS.map(c => c.id);
      renderClassAccessModal();
    },
    _toggleChapter: toggleChapterInDraft,
    _toggleModule: toggleModuleInDraft,
    _toggleBeltLevel: toggleBeltLevelInDraft,
    _copyToAllClasses: copyDraftToAllClasses,
    _setWeeklyMission(text, target) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      if (text !== null && text !== undefined) r.weeklyMission.text = String(text).slice(0, 240);
      if (target !== null && target !== undefined) r.weeklyMission.target = String(target).slice(0, 40);
      if (text === '' && target === '') renderClassAccessModal();
    },
    getWeeklyMission() {
      const r = getRuleForClass();
      return (r && r.weeklyMission && r.weeklyMission.text) ? r.weeklyMission : null;
    },
    getFlashEval(clsCode) {
      const r = getRuleForClass(clsCode);
      return (r && r.flashEval && r.flashEval.active) ? r.flashEval : null;
    },
    getLivePoll(clsCode) {
      const r = getRuleForClass(clsCode);
      return (r && r.livePoll && r.livePoll.active) ? r.livePoll : null;
    },
    getCurrentChapter(clsCode) {
      const r = getRuleForClass(clsCode);
      return (r && r.currentChapter) ? String(r.currentChapter) : '';
    },
    isNewChapter(chId, clsCode) {
      const r = getRuleForClass(clsCode);
      return !!(r && Array.isArray(r.newChapters) && r.newChapters.includes(chId));
    },
    getDevoirCommunAccess(clsCode) {
      const r = getRuleForClass(clsCode);
      const dc = (r && r.devoirCommun && typeof r.devoirCommun === 'object') ? r.devoirCommun : { visible: true, corrige: true };
      return { visible: dc.visible !== false, corrige: dc.corrige !== false };
    },
    _setCurrentChapter(chId) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      r.currentChapter = String(chId || '').trim();
      renderClassAccessModal();
    },
    _toggleNewChapter(chId) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      const set = new Set(Array.isArray(r.newChapters) ? r.newChapters : []);
      if (set.has(chId)) set.delete(chId); else set.add(chId);
      r.newChapters = Array.from(set);
      renderClassAccessModal();
    },
    _setDevoirCommunField(field, val) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      if (!r.devoirCommun || typeof r.devoirCommun !== 'object') r.devoirCommun = { visible: true, corrige: true };
      r.devoirCommun[field] = !!val;
      renderClassAccessModal();
    },
    getFocusRepConfig(clsCode) {
      const r = getRuleForClass(clsCode);
      const fr = (r && r.focusRep && typeof r.focusRep === 'object') ? r.focusRep : { enabled: true, locked: false };
      return { enabled: fr.enabled !== false, locked: !!fr.locked };
    },
    _setFocusRepField(field, val) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      if (!r.focusRep || typeof r.focusRep !== 'object') r.focusRep = { enabled: true, locked: false };
      r.focusRep[field] = !!val;
      if (field === 'locked' && val) r.focusRep.enabled = true;
      renderClassAccessModal();
    },
    getNextExam(clsCode) {
      const r = getRuleForClass(clsCode);
      return (r && r.nextExam && r.nextExam.active) ? r.nextExam : null;
    },
    _setNextExamField(field, val, silent) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      if (!r.nextExam || typeof r.nextExam !== 'object') {
        r.nextExam = { active: false, title: 'Contrôle de Mathématiques 4e', date: '', chapters: [] };
      }
      r.nextExam[field] = val;
      if (!silent) renderClassAccessModal();
    },
    _toggleNextExamChapter(chId) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      if (!r.nextExam || typeof r.nextExam !== 'object') {
        r.nextExam = { active: true, title: 'Contrôle de Mathématiques 4e', date: '', chapters: [] };
      }
      const set = new Set(Array.isArray(r.nextExam.chapters) ? r.nextExam.chapters : []);
      if (set.has(chId)) set.delete(chId); else set.add(chId);
      r.nextExam.chapters = Array.from(set);
      renderClassAccessModal();
    },
    async publishLivePollForClass(clsCode, pollObj) {
      const all = loadAllRulesLocal();
      const targets = (clsCode && clsCode !== 'ALL')
        ? [String(clsCode).trim().toUpperCase()]
        : Array.from(new Set(['DEFAULT', ...getTeacherClassesList().map(c => c.code)]));
      targets.forEach(c => {
        if (!all[c] || typeof all[c] !== 'object') {
          all[c] = { restricted: false, chapters: [], maxPeriod: 5, maxSeq: 76, modules: { ...DEFAULT_MODULES }, beltLevels: [...ALL_BELT_LEVELS], weeklyMission: { text: '', target: '' }, flashEval: null };
        }
        all[c].livePoll = pollObj ? { ...pollObj } : null;
        all[c].updatedAt = new Date().toISOString();
      });
      saveAllRulesLocal(all);
      const sec = (typeof window.getTeacherSecret === 'function') ? window.getTeacherSecret() : '';
      if (window.PH_CLOUD && window.PH_CLOUD.dispatchAction && sec) {
        await window.PH_CLOUD.dispatchAction('teacher_set_class_access', { p_teacher_secret: sec, p_rules: all }, sec);
      }
      return true;
    },
    fetchStudentClassAccess,
    _setFlashEvalField(field, val, silent) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      if (!r.flashEval) return;
      r.flashEval[field] = val;
      if (!silent) renderClassAccessModal();
    },
    _toggleFlashEvalChapter(chId) {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      if (!r.flashEval) return;
      let arr = Array.isArray(r.flashEval.chapters) ? [...r.flashEval.chapters] : [];
      if (arr.includes(chId)) {
        if (arr.length > 1) arr = arr.filter(x => x !== chId);
      } else {
        if (arr.length >= 4) arr.shift();
        arr.push(chId);
      }
      r.flashEval.chapters = arr;
      renderClassAccessModal();
    },
    _newFlashEvalId() {
      const r = ensureDraftRule(teacherAccessState.selectedClassCode);
      if (!r.flashEval) return;
      r.flashEval.id = 'EV_' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '_' + String(Math.floor(100 + Math.random() * 899));
      r.flashEval.active = true;
      renderClassAccessModal();
    }
  };
  window.openClassAccessModal = openClassAccessModal;
  window.lockTeacherPortal = lockTeacherPortal;

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_class_access',
      cat: '🔐 Classe',
      icon: '🔐',
      label: 'Pilotage des Accès Élèves par classe (Chapitres, Séquences, Ceintures)',
      kw: 'acces eleves bloquer debloquer chapitres sequences periodes verrouiller cadenas',
      run: () => openClassAccessModal()
    });
    window.registerCmdTool({
      id: 'tool_lock_teacher',
      cat: '🔒 Sécurité',
      icon: '🔒',
      label: 'Verrouiller l’Espace Professeur immédiatement',
      kw: 'verrouiller deconnexion lock secret prof securite tbi',
      run: () => lockTeacherPortal()
    });
  }

  // Exécution immédiate dès le chargement du DOM pour verrouiller le Portail Prof sans flash
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (isTeacherPage()) ensureTeacherLoginGate();
    });
  } else if (isTeacherPage()) {
    ensureTeacherLoginGate();
  }
})();
