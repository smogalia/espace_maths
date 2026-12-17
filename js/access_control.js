/* ==========================================================================
 * PILOTAGE DES ACCÈS PAR CLASSE & CONNEXION ÉLÈVE OBLIGATOIRE — v210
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
    equation: 'calcul-litteral-equations',
    pourcentage: 'produit-en-croix'
  };

  const DEFAULT_MODULES = {
    automatismes: true,
    ceintures: true,
    jeux: true,
    defi_jour: true,
    redaction: true,
    trouve_erreur: true
  };
  const ALL_BELT_LEVELS = ['cm1', 'cm2', '6e', '5e', '4e'];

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
        beltLevels: [...ALL_BELT_LEVELS]
      };
    }
    return {
      restricted: !!r.restricted,
      chapters: Array.isArray(r.chapters) ? r.chapters : [],
      maxPeriod: Number(r.maxPeriod) || 0,
      maxSeq: Number(r.maxSeq) || 0,
      modules: { ...DEFAULT_MODULES, ...(r.modules || {}) },
      beltLevels: Array.isArray(r.beltLevels) && r.beltLevels.length ? r.beltLevels : [...ALL_BELT_LEVELS]
    };
  }

  function isTeacherPage() {
    return !!document.getElementById('hubHomeView');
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
  function isTeacherOriginExerciseur() {
    try {
      const p = new URLSearchParams(window.location.search);
      if (p.get('from') === 'espace') return true;
      if (sessionStorage.getItem('ph_maths4e_origin') === 'espace') return true;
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
    _copyToAllClasses: copyDraftToAllClasses
  };
  window.openClassAccessModal = openClassAccessModal;

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_class_access',
      cat: '🔐 Classe',
      icon: '🔐',
      label: 'Pilotage des Accès Élèves par classe (Chapitres, Séquences, Ceintures)',
      kw: 'acces eleves bloquer debloquer chapitres sequences periodes verrouiller cadenas',
      run: () => openClassAccessModal()
    });
  }
})();
