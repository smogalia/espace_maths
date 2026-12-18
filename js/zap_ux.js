/* ==========================================================================
 * PACK ERGONOMIE EXERCICE « ZAPMATHS » — v225
 * Collège Paul Hermann (Maths 4e)
 * 1. ⌨️ Clavier mathématique tactile complet ancré en bas (inputmode="none" sur
 *    smartphone/tablette, pavé 0-9 + symboles maths + raccourci calculatrice + ↵)
 * 2. ❓ Tiroir « Exemple corrigé » parallèle (sans spoiler l'exercice en cours,
 *    schémas SVG dynamiques codés par couleur & bouton « 🔄 Un autre exemple »)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const stripHtml = (h) => String(h || '')
    .replace(/<span[^>]*class="num"[^>]*>(.*?)<\/span>\s*<span[^>]*class="den"[^>]*>(.*?)<\/span>/gi, '$1/$2')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&times;/g, '×')
    .replace(/&divide;/g, '÷')
    .replace(/&minus;/g, '−')
    .replace(/\s+/g, ' ')
    .trim();

  function isTeacherHub() {
    return !!(document.getElementById('viewHub') || document.getElementById('hubHomeView'));
  }

  /* ==================== STYLES AUTO-INJECTÉS (PORTAIL + 12 EXERCISEURS) ==================== */
  function injectZapUxStyles() {
    if (document.getElementById('phZapUxStyles')) return;
    const st = document.createElement('style');
    st.id = 'phZapUxStyles';
    st.textContent = `
      /* --- Clavier mathématique tactile ancré en bas --- */
      body.ph-mkp-open { padding-bottom: 292px !important; }
      body.ph-mkp-open.ph-mkp-ext { padding-bottom: 336px !important; }

      #phMathKeypadDock {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 9550;
        background: #e2e8f0;
        border-top: 2px solid #cbd5e1;
        box-shadow: 0 -10px 30px rgba(15, 23, 42, 0.22);
        transform: translateY(110%);
        transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        padding-bottom: env(safe-area-inset-bottom, 0px);
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
      }
      #phMathKeypadDock.is-open { transform: translateY(0); }

      .ph-mkp-inner {
        max-width: 540px;
        margin: 0 auto;
        padding: 4px 6px 8px;
      }
      .ph-mkp-handle {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 2px 4px 5px;
        gap: 8px;
      }
      .ph-mkp-pill {
        border: 1px solid #cbd5e1;
        background: #ffffff;
        color: #334155;
        border-radius: 999px;
        padding: 3px 10px;
        font-size: 0.72rem;
        font-weight: 800;
        cursor: pointer;
        font-family: inherit;
      }
      .ph-mkp-pill.is-active {
        background: #4f46e5;
        border-color: #4f46e5;
        color: #ffffff;
      }
      .ph-mkp-ext-row {
        display: none;
        grid-template-columns: repeat(6, 1fr);
        gap: 5px;
        margin-bottom: 5px;
      }
      #phMathKeypadDock.is-ext .ph-mkp-ext-row { display: grid; }
      .ph-mkp-ext-btn {
        height: 36px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        background: #f8fafc;
        color: #1e3a8a;
        font-size: 0.9rem;
        font-weight: 800;
        cursor: pointer;
        font-family: inherit;
      }
      .ph-mkp-ext-btn:active { background: #dbeafe; transform: scale(0.96); }

      .ph-mkp-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 5px;
      }
      .ph-mkp-key {
        height: 50px;
        border: 1px solid #cbd5e1;
        border-radius: 10px;
        background: #ffffff;
        color: #0f172a;
        font-size: 1.24rem;
        font-weight: 800;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: inherit;
        box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
        transition: transform 0.08s ease, background 0.1s ease;
      }
      .ph-mkp-key:active { transform: scale(0.95); background: #e0e7ff; }
      .ph-mkp-key.is-sym {
        background: #eef2ff;
        color: #2563eb;
        border-color: #c7d2fe;
        font-size: 1.12rem;
      }
      .ph-mkp-key.is-op {
        background: #f1f5f9;
        color: #1e293b;
        border-color: #cbd5e1;
        font-size: 1.25rem;
      }
      .ph-mkp-key.is-del {
        background: #fee2e2;
        color: #b91c1c;
        border-color: #fecaca;
      }
      .ph-mkp-key.is-calc {
        background: #e0f2fe;
        color: #0369a1;
        border-color: #7dd3fc;
        font-size: 1.15rem;
      }
      .ph-mkp-key.is-enter {
        background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%);
        color: #ffffff;
        border-color: #1d4ed8;
        font-size: 1.3rem;
        box-shadow: 0 3px 10px rgba(37, 99, 235, 0.35);
      }

      /* Bouton flottant discret pour ouvrir le clavier maths sur PC/TBI aussi */
      #phMathKeypadFab {
        position: fixed;
        left: 12px;
        bottom: 16px;
        z-index: 9400;
        display: none;
        align-items: center;
        gap: 5px;
        padding: 7px 12px;
        border-radius: 999px;
        border: 1.5px solid #6366f1;
        background: #ffffff;
        color: #312e81;
        font-size: 0.78rem;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(15, 23, 42, 0.22);
        font-family: inherit;
      }
      #phMathKeypadFab.is-visible { display: inline-flex; }

      /* Lien discret « Je ne sais pas » & bouton « ❓ Exemple corrigé » */
      .ph-zap-helper-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 2px;
      }
      .ph-idk-link {
        background: none;
        border: none;
        color: #64748b;
        font-size: 0.84rem;
        font-weight: 700;
        text-decoration: underline;
        text-underline-offset: 3px;
        cursor: pointer;
        padding: 4px 6px;
        font-family: inherit;
      }
      .ph-idk-link:hover { color: #0f172a; }
      .ph-ex-help-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 12px;
        border-radius: 999px;
        border: 1.5px solid #a5b4fc;
        background: #eef2ff;
        color: #312e81;
        font-size: 0.8rem;
        font-weight: 800;
        cursor: pointer;
        font-family: inherit;
      }
      .ph-ex-help-btn:hover { background: #e0e7ff; }

      /* --- Tiroir « Exemple corrigé » coulissant par le bas --- */
      #phWorkedExampleOverlay {
        position: fixed;
        inset: 0;
        z-index: 9700;
        background: rgba(15, 23, 42, 0.72);
        backdrop-filter: blur(3px);
        display: none;
        align-items: flex-end;
        justify-content: center;
        padding: 0;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
      }
      #phWorkedExampleOverlay.is-open { display: flex; }
      .ph-wex-sheet {
        background: #ffffff;
        color: #0f172a;
        width: 100%;
        max-width: 560px;
        max-height: 88vh;
        overflow-y: auto;
        border-radius: 22px 22px 0 0;
        padding: 12px 18px 20px;
        box-shadow: 0 -16px 50px rgba(0, 0, 0, 0.35);
        display: flex;
        flex-direction: column;
        gap: 12px;
        animation: phWexSlideUp 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      }
      @media (min-width: 720px) {
        #phWorkedExampleOverlay { align-items: center; padding: 16px; }
        .ph-wex-sheet { border-radius: 20px; }
      }
      @keyframes phWexSlideUp {
        from { transform: translateY(36px); opacity: 0.4; }
        to { transform: translateY(0); opacity: 1; }
      }
      .ph-wex-grabber {
        width: 44px;
        height: 4px;
        border-radius: 999px;
        background: #cbd5e1;
        margin: 0 auto 2px;
      }
      .ph-wex-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ph-wex-card {
        background: #f8fafc;
        border: 1.5px solid #e2e8f0;
        border-radius: 16px;
        padding: 14px 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ph-wex-q {
        font-size: 1.12rem;
        font-weight: 800;
        color: #0f172a;
        text-align: center;
        line-height: 1.45;
      }
      .ph-wex-ans {
        background: #dcfce7;
        border: 1.5px solid #86efac;
        color: #14532d;
        border-radius: 11px;
        padding: 8px 12px;
        font-size: 0.98rem;
        font-weight: 900;
        text-align: center;
      }
      .ph-wex-detail {
        font-size: 0.88rem;
        font-weight: 600;
        color: #334155;
        line-height: 1.5;
      }
      .ph-wex-svg-wrap {
        background: #ffffff;
        border: 1.5px solid #e2e8f0;
        border-radius: 13px;
        padding: 10px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
      }
      .ph-wex-svg-wrap svg { max-width: 100%; height: auto; }
      .ph-wex-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
      }

      /* --- Mode Sombre --- */
      body.dark-mode #phMathKeypadDock {
        background: #0f172a !important;
        border-top-color: #334155 !important;
      }
      body.dark-mode .ph-mkp-pill {
        background: #1e293b !important;
        border-color: #475569 !important;
        color: #e2e8f0 !important;
      }
      body.dark-mode .ph-mkp-key {
        background: #1e293b !important;
        border-color: #334155 !important;
        color: #f8fafc !important;
      }
      body.dark-mode .ph-mkp-key.is-sym {
        background: #1e1b4b !important;
        border-color: #6366f1 !important;
        color: #a5b4fc !important;
      }
      body.dark-mode .ph-mkp-key.is-op {
        background: #0b1120 !important;
        border-color: #475569 !important;
        color: #e2e8f0 !important;
      }
      body.dark-mode .ph-mkp-key.is-del {
        background: #450a0a !important;
        border-color: #f87171 !important;
        color: #fecaca !important;
      }
      body.dark-mode .ph-mkp-key.is-calc {
        background: #0c2544 !important;
        border-color: #38bdf8 !important;
        color: #bae6fd !important;
      }
      body.dark-mode .ph-mkp-ext-btn {
        background: #1e293b !important;
        border-color: #475569 !important;
        color: #c7d2fe !important;
      }
      body.dark-mode #phMathKeypadFab {
        background: #1e293b !important;
        border-color: #818cf8 !important;
        color: #e0e7ff !important;
      }
      body.dark-mode .ph-idk-link { color: #94a3b8 !important; }
      body.dark-mode .ph-idk-link:hover { color: #f8fafc !important; }
      body.dark-mode .ph-ex-help-btn {
        background: #1e1b4b !important;
        border-color: #6366f1 !important;
        color: #c7d2fe !important;
      }
      body.dark-mode .ph-wex-sheet {
        background: #111827 !important;
        color: #f8fafc !important;
        border-top: 1.5px solid #334155;
      }
      body.dark-mode .ph-wex-card {
        background: #1e293b !important;
        border-color: #334155 !important;
      }
      body.dark-mode .ph-wex-q { color: #f8fafc !important; }
      body.dark-mode .ph-wex-ans {
        background: #052e16 !important;
        border-color: #22c55e !important;
        color: #bbf7d0 !important;
      }
      body.dark-mode .ph-wex-detail { color: #cbd5e1 !important; }
      body.dark-mode .ph-wex-svg-wrap {
        background: #ffffff !important;
        border-color: #475569 !important;
        color: #0f172a !important;
      }
    `;
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * PARTIE 1 : ⌨️ CLAVIER MATHÉMATIQUE TACTILE COMPLET (PH_MATH_KEYPAD)
   * ========================================================================== */
  const kpState = {
    activeInput: null,
    isOpen: false,
    extOpen: false,
    nativeMode: false,
    userDismissedFor: null
  };

  function isTouchOrCompact() {
    try {
      return window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 960;
    } catch (e) { return window.innerWidth <= 960; }
  }

  function isEligibleMathInput(el) {
    if (!el || el.tagName !== 'INPUT' || el.disabled || el.readOnly) return false;
    const tp = (el.type || 'text').toLowerCase();
    if (!['text', 'number', 'tel'].includes(tp)) return false;
    const id = (el.id || '').toLowerCase();
    // Exclure champs recherche, prénom, code élève, secret prof, paramètres
    if (/(search|name|prenom|code|secret|teacher|gate|import|filter|goal|reward|email|mission|dipstu)/.test(id)) return false;
    if (el.closest('#phMandatoryCodeGate, #phTeacherLockGate, #stuCloudCodeOverlay, #cloudSyncModalOverlay, #phClassAccessOverlay, #beltDiplomaOverlay, .search-wrap')) return false;
    if (el.classList.contains('auto-draft-input') || el.classList.contains('free-ans-input') || el.classList.contains('redac-blank-in')) return true;
    // Dans les 12 exerciseurs autonomes (présence de #xp-counter ou main section)
    if (document.getElementById('xp-counter') && el.closest('main, section')) return true;
    return false;
  }

  function ensureKeypadDom() {
    injectZapUxStyles();
    let dock = document.getElementById('phMathKeypadDock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'phMathKeypadDock';
      dock.setAttribute('role', 'region');
      dock.setAttribute('aria-label', 'Clavier mathématique');
      dock.innerHTML = `
        <div class="ph-mkp-inner">
          <div class="ph-mkp-handle">
            <span style="font-size:0.72rem; font-weight:900; color:#475569;">⌨️ Clavier Maths</span>
            <div style="display:flex; gap:6px; align-items:center;">
              <button type="button" class="ph-mkp-pill" id="phMkpNativeBtn" title="Basculer vers le clavier texte du téléphone">ABC</button>
              <button type="button" class="ph-mkp-pill" id="phMkpHideBtn" title="Masquer le clavier">▾ Masquer</button>
            </div>
          </div>
          <div class="ph-mkp-ext-row">
            ${[
              ['^', '^'], ['=', '='], ['(', '('], [')', ')'], ['+', '+'], ['π', 'π'],
              ['cm', ' cm'], ['cm²', ' cm²'], ['%', ' %'], ['€', ' €'], ['°', '°'], ['min', ' min']
            ].map(([lbl, tok]) => `<button type="button" class="ph-mkp-ext-btn" data-tok="${tok}">${lbl}</button>`).join('')}
          </div>
          <div class="ph-mkp-grid">
            <button type="button" class="ph-mkp-key is-sym" data-tok="²">x²</button>
            <button type="button" class="ph-mkp-key" data-tok="1">1</button>
            <button type="button" class="ph-mkp-key" data-tok="2">2</button>
            <button type="button" class="ph-mkp-key" data-tok="3">3</button>
            <button type="button" class="ph-mkp-key is-op" data-tok="-">−</button>

            <button type="button" class="ph-mkp-key is-sym" data-tok="√">√</button>
            <button type="button" class="ph-mkp-key" data-tok="4">4</button>
            <button type="button" class="ph-mkp-key" data-tok="5">5</button>
            <button type="button" class="ph-mkp-key" data-tok="6">6</button>
            <button type="button" class="ph-mkp-key is-op" data-tok="/">/</button>

            <button type="button" class="ph-mkp-key is-sym" data-tok="x">x</button>
            <button type="button" class="ph-mkp-key" data-tok="7">7</button>
            <button type="button" class="ph-mkp-key" data-tok="8">8</button>
            <button type="button" class="ph-mkp-key" data-tok="9">9</button>
            <button type="button" class="ph-mkp-key is-del" data-act="back" aria-label="Effacer">⌫</button>

            <button type="button" class="ph-mkp-key is-sym" data-act="ext" id="phMkpExtBtn" title="Plus de symboles & unités">…</button>
            <button type="button" class="ph-mkp-key is-op" data-tok=",">,</button>
            <button type="button" class="ph-mkp-key" data-tok="0">0</button>
            <button type="button" class="ph-mkp-key is-calc" data-act="calc" title="Calculatrice (si autorisée)">🧮</button>
            <button type="button" class="ph-mkp-key is-enter" data-act="enter" aria-label="Valider">↵</button>
          </div>
        </div>`;

      dock.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) e.preventDefault();
      });
      dock.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.id === 'phMkpHideBtn') {
          kpState.userDismissedFor = kpState.activeInput;
          closeKeypad();
          return;
        }
        if (btn.id === 'phMkpNativeBtn') {
          kpState.nativeMode = !kpState.nativeMode;
          btn.classList.toggle('is-active', kpState.nativeMode);
          if (kpState.activeInput) {
            if (kpState.nativeMode) {
              kpState.activeInput.removeAttribute('inputmode');
              closeKeypad(true);
              kpState.activeInput.focus();
            } else {
              kpState.activeInput.setAttribute('inputmode', 'none');
              openKeypadFor(kpState.activeInput);
            }
          }
          return;
        }
        const act = btn.dataset.act;
        if (act === 'ext') {
          kpState.extOpen = !kpState.extOpen;
          dock.classList.toggle('is-ext', kpState.extOpen);
          document.body.classList.toggle('ph-mkp-ext', kpState.isOpen && kpState.extOpen);
          btn.style.background = kpState.extOpen ? '#4f46e5' : '';
          btn.style.color = kpState.extOpen ? '#ffffff' : '';
          return;
        }
        if (act === 'back') {
          handleKeypadBackspace();
          return;
        }
        if (act === 'calc') {
          const calcBtn = document.getElementById('btnStudentCalc');
          if (calcBtn && calcBtn.classList.contains('calc-locked')) {
            if (typeof window.phUiToast === 'function') window.phUiToast('🚫 Calculatrice verrouillée sur cette épreuve !', 'warn');
            return;
          }
          if (typeof window.toggleCalc === 'function') {
            closeKeypad();
            window.toggleCalc();
          } else if (typeof window.phUiToast === 'function') {
            window.phUiToast('Calculatrice non disponible sur cette page.', 'warn');
          }
          return;
        }
        if (act === 'enter') {
          handleKeypadEnter();
          return;
        }
        if (btn.dataset.tok !== undefined) {
          handleKeypadInsert(btn.dataset.tok);
        }
      });
      document.body.appendChild(dock);
    }

    let fab = document.getElementById('phMathKeypadFab');
    if (!fab) {
      fab = document.createElement('button');
      fab.id = 'phMathKeypadFab';
      fab.type = 'button';
      fab.innerHTML = '⌨️ Clavier maths';
      fab.addEventListener('pointerdown', (e) => e.preventDefault());
      fab.addEventListener('click', () => {
        kpState.nativeMode = false;
        kpState.userDismissedFor = null;
        if (kpState.activeInput && document.contains(kpState.activeInput)) {
          openKeypadFor(kpState.activeInput);
        }
      });
      document.body.appendChild(fab);
    }
    return { dock, fab };
  }

  function handleKeypadInsert(token) {
    const inp = kpState.activeInput;
    if (!inp || !document.contains(inp) || inp.disabled) return;
    let tok = token;
    // Sur <input type="number">, convertir la virgule en point
    if ((inp.type || '').toLowerCase() === 'number' && tok === ',') tok = '.';
    try {
      const start = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
      const end = inp.selectionEnd != null ? inp.selectionEnd : inp.value.length;
      inp.value = inp.value.slice(0, start) + tok + inp.value.slice(end);
      const pos = start + tok.length;
      inp.setSelectionRange(pos, pos);
    } catch (e) {
      inp.value = String(inp.value || '') + tok;
    }
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function handleKeypadBackspace() {
    const inp = kpState.activeInput;
    if (!inp || !document.contains(inp) || inp.disabled) return;
    try {
      const start = inp.selectionStart != null ? inp.selectionStart : inp.value.length;
      const end = inp.selectionEnd != null ? inp.selectionEnd : inp.value.length;
      if (start !== end) {
        inp.value = inp.value.slice(0, start) + inp.value.slice(end);
        inp.setSelectionRange(start, start);
      } else if (start > 0) {
        inp.value = inp.value.slice(0, start - 1) + inp.value.slice(start);
        inp.setSelectionRange(start - 1, start - 1);
      }
    } catch (e) {
      inp.value = String(inp.value || '').slice(0, -1);
    }
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function handleKeypadEnter() {
    const inp = kpState.activeInput;
    if (!inp || !document.contains(inp) || inp.disabled) { closeKeypad(); return; }
    // 1. Déclencher Enter keydown (gère tous les onkeydown="if(event.key==='Enter') ...")
    const ev = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true });
    inp.dispatchEvent(ev);
    // 2. Si l'input est toujours là et n'avait pas de handler Enter inline, cliquer le bouton Valider voisin
    setTimeout(() => {
      if (!document.contains(inp)) { closeKeypad(); return; }
      const hasInline = !!(inp.getAttribute('onkeydown') || inp.getAttribute('onkeypress'));
      if (!hasInline) {
        const container = inp.closest('.auto-draft-row, .free-ans-row, form, section, .card') || inp.parentElement;
        if (container) {
          const submitBtn = Array.from(container.querySelectorAll('button')).find(b =>
            !b.disabled && /valider|vérifier|verifier|tester/i.test(b.textContent || '')
          );
          if (submitBtn) submitBtn.click();
        }
      }
    }, 30);
  }

  function openKeypadFor(inp) {
    if (!inp || !isEligibleMathInput(inp)) return;
    const { dock, fab } = ensureKeypadDom();
    kpState.activeInput = inp;
    if (isTouchOrCompact() && !kpState.nativeMode) {
      inp.setAttribute('inputmode', 'none');
    }
    kpState.isOpen = true;
    dock.classList.add('is-open');
    dock.classList.toggle('is-ext', kpState.extOpen);
    document.body.classList.add('ph-mkp-open');
    document.body.classList.toggle('ph-mkp-ext', kpState.extOpen);
    fab.classList.remove('is-visible');
    try {
      setTimeout(() => {
        if (document.contains(inp)) inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    } catch (e) {}
  }

  function closeKeypad(keepFab) {
    const dock = document.getElementById('phMathKeypadDock');
    const fab = document.getElementById('phMathKeypadFab');
    kpState.isOpen = false;
    if (dock) dock.classList.remove('is-open');
    document.body.classList.remove('ph-mkp-open', 'ph-mkp-ext');
    if (fab) {
      const showFab = !!(keepFab && kpState.activeInput && document.contains(kpState.activeInput));
      fab.classList.toggle('is-visible', showFab);
    }
  }

  function initMathKeypadListeners() {
    if (isTeacherHub()) return;
    ensureKeypadDom();

    document.addEventListener('focusin', (e) => {
      const el = e.target;
      if (!isEligibleMathInput(el)) {
        if (kpState.isOpen && !e.target.closest('#phMathKeypadDock')) closeKeypad(false);
        return;
      }
      kpState.activeInput = el;
      if (isTouchOrCompact() && !kpState.nativeMode && kpState.userDismissedFor !== el) {
        openKeypadFor(el);
      } else {
        const fab = document.getElementById('phMathKeypadFab');
        if (fab && !kpState.isOpen) fab.classList.add('is-visible');
      }
    }, true);

    document.addEventListener('pointerdown', (e) => {
      if (!kpState.isOpen) return;
      if (e.target.closest('#phMathKeypadDock, #phMathKeypadFab, #phWorkedExampleOverlay')) return;
      if (isEligibleMathInput(e.target)) return;
      closeKeypad(true);
    });

    // Fermer automatiquement si l'input disparaît du DOM (validation, passage question suivante)
    try {
      const obs = new MutationObserver(() => {
        if (kpState.activeInput && !document.contains(kpState.activeInput)) {
          kpState.activeInput = null;
          kpState.userDismissedFor = null;
          closeKeypad(false);
        }
        // Pré-appliquer inputmode="none" sur tactile pour éviter tout flash du clavier natif
        if (isTouchOrCompact() && !kpState.nativeMode) {
          document.querySelectorAll('.auto-draft-input, .free-ans-input').forEach(inp => {
            if (isEligibleMathInput(inp) && inp.getAttribute('inputmode') !== 'none') {
              inp.setAttribute('inputmode', 'none');
            }
          });
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* ==========================================================================
   * PARTIE 2 : ❓ TIROIR « EXEMPLE CORRIGÉ » PARALLÈLE + SCHÉMAS SVG COLORÉS
   * ========================================================================== */
  let _wexLastCtx = null;

  function buildFractionProductSvg(a, b, c, d) {
    // Quadrillage Zapmaths : b colonnes, d lignes, a×c cases colorées dans le carré 1×1
    if (b < 2 || b > 10 || d < 2 || d > 10 || a < 1 || a > b || c < 1 || c > d) return '';
    const W = 180, H = 140, ox = 54, oy = 42;
    const cw = W / b, ch = H / d;
    let rects = '';
    for (let r = 0; r < d; r++) {
      for (let col = 0; col < b; col++) {
        const taken = (col < a && r < c);
        rects += `<rect x="${(ox + col * cw).toFixed(1)}" y="${(oy + r * ch).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch.toFixed(1)}" fill="${taken ? '#c4b5fd' : '#ffffff'}" stroke="#64748b" stroke-width="${taken ? '1.1' : '0.8'}" stroke-dasharray="${taken ? '' : '3,2'}"/>`;
      }
    }
    const prodN = a * c, prodD = b * d;
    return `
      <svg viewBox="0 0 360 228" width="340" aria-label="Schéma produit de fractions">
        <text x="${(ox + (a * cw) / 2).toFixed(1)}" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="#1d4ed8">${a}</text>
        <line x1="${(ox + (a * cw) / 2 - 9).toFixed(1)}" y1="20" x2="${(ox + (a * cw) / 2 + 9).toFixed(1)}" y2="20" stroke="#1d4ed8" stroke-width="1.6"/>
        <text x="${(ox + (a * cw) / 2).toFixed(1)}" y="33" text-anchor="middle" font-size="13" font-weight="800" fill="#1d4ed8">${b}</text>

        <text x="24" y="${(oy + (c * ch) / 2 - 4).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#b91c1c">${c}</text>
        <line x1="15" y1="${(oy + (c * ch) / 2).toFixed(1)}" x2="33" y2="${(oy + (c * ch) / 2).toFixed(1)}" stroke="#b91c1c" stroke-width="1.6"/>
        <text x="24" y="${(oy + (c * ch) / 2 + 13).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" fill="#b91c1c">${d}</text>

        ${rects}
        <rect x="${ox}" y="${oy}" width="${W}" height="${H}" fill="none" stroke="#0f172a" stroke-width="2"/>
        <line x1="${ox}" y1="${oy}" x2="${(ox + a * cw).toFixed(1)}" y2="${oy}" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>
        <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${(oy + c * ch).toFixed(1)}" stroke="#dc2626" stroke-width="4" stroke-linecap="round"/>

        <text x="${ox + W / 2}" y="${oy + H + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="#475569">1</text>
        <text x="${ox + W + 12}" y="${oy + H / 2 + 4}" font-size="12" font-weight="700" fill="#475569">1</text>

        <text x="255" y="76" font-size="13" font-weight="800" fill="#5b21b6">${a} × ${c} = ${prodN}</text>
        <text x="255" y="93" font-size="11.5" font-weight="700" fill="#475569">cases prises</text>
        <text x="255" y="132" font-size="13" font-weight="800" fill="#1e293b">${b} × ${d} = ${prodD}</text>
        <text x="255" y="149" font-size="11.5" font-weight="700" fill="#475569">cases dans 1</text>

        <text x="180" y="216" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f172a">
          <tspan fill="#1d4ed8">${a}/${b}</tspan> × <tspan fill="#b91c1c">${c}/${d}</tspan> = (<tspan fill="#1d4ed8">${a}</tspan>×<tspan fill="#b91c1c">${c}</tspan>) / (<tspan fill="#1d4ed8">${b}</tspan>×<tspan fill="#b91c1c">${d}</tspan>) = <tspan fill="#5b21b6">${prodN}/${prodD}</tspan>
        </text>
      </svg>`;
  }

  function buildRelatifsNumberLineSvg(a, delta) {
    const res = a + delta;
    const minV = Math.min(a, res, 0) - 2;
    const maxV = Math.max(a, res, 0) + 2;
    const span = Math.max(4, maxV - minV);
    if (span > 32) return '';
    const mapX = (v) => 26 + ((v - minV) / span) * 288;
    const x0 = mapX(0), xA = mapX(a), xR = mapX(res);
    const col = delta >= 0 ? '#16a34a' : '#dc2626';
    const midX = (xA + xR) / 2;
    const fS = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
    return `
      <svg viewBox="0 0 340 105" width="330" aria-label="Droite graduée des relatifs">
        <line x1="16" y1="68" x2="324" y2="68" stroke="#334155" stroke-width="2.2"/>
        <polygon points="324,68 316,63 316,73" fill="#334155"/>
        <line x1="${x0.toFixed(1)}" y1="60" x2="${x0.toFixed(1)}" y2="76" stroke="#64748b" stroke-width="1.8"/>
        <text x="${x0.toFixed(1)}" y="92" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b">0</text>
        <circle cx="${xA.toFixed(1)}" cy="68" r="5" fill="#2563eb"/>
        <text x="${xA.toFixed(1)}" y="92" text-anchor="middle" font-size="12" font-weight="900" fill="#2563eb">${fS(a)}</text>
        <circle cx="${xR.toFixed(1)}" cy="68" r="6" fill="${col}"/>
        <text x="${xR.toFixed(1)}" y="94" text-anchor="middle" font-size="12.5" font-weight="900" fill="${col}">${fS(res)}</text>
        <path d="M ${xA.toFixed(1)} 58 Q ${midX.toFixed(1)} 16 ${xR.toFixed(1)} 56" fill="none" stroke="${col}" stroke-width="2.6"/>
        <text x="${midX.toFixed(1)}" y="24" text-anchor="middle" font-size="13" font-weight="900" fill="${col}">${delta >= 0 ? '+' + delta : '−' + Math.abs(delta)}</text>
      </svg>`;
  }

  function buildPythagoreSvg() {
    return `
      <svg viewBox="0 0 310 142" width="300" aria-label="Triangle rectangle Pythagore">
        <polygon points="48,116 218,116 48,26" fill="#eff6ff" stroke="#0f172a" stroke-width="2"/>
        <rect x="48" y="102" width="14" height="14" fill="none" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="48" y1="26" x2="218" y2="116" stroke="#dc2626" stroke-width="3.5"/>
        <line x1="48" y1="26" x2="48" y2="116" stroke="#2563eb" stroke-width="3"/>
        <line x1="48" y1="116" x2="218" y2="116" stroke="#16a34a" stroke-width="3"/>
        <text x="34" y="74" font-size="12" font-weight="900" fill="#2563eb" text-anchor="end">a</text>
        <text x="133" y="134" font-size="12" font-weight="900" fill="#16a34a" text-anchor="middle">b</text>
        <text x="150" y="62" font-size="12" font-weight="900" fill="#dc2626">Hypoténuse (c)</text>
        <text x="234" y="92" font-size="12.5" font-weight="900" fill="#dc2626">c² = a² + b²</text>
        <text x="234" y="110" font-size="11" font-weight="700" fill="#475569">puis c = √(c²)</text>
      </svg>`;
  }

  function buildPercentBarSvg(pct, isDown) {
    const p = Math.max(1, Math.min(95, Math.round(pct)));
    const barW = 240;
    const partW = Math.round((barW * p) / 100);
    return `
      <svg viewBox="0 0 320 82" width="310" aria-label="Barre de pourcentage">
        <rect x="30" y="26" width="${barW}" height="26" rx="6" fill="#e0e7ff" stroke="#4f46e5" stroke-width="1.8"/>
        <rect x="${isDown ? (30 + barW - partW) : (30 + barW)}" y="26" width="${Math.min(50, partW)}" height="26" rx="4" fill="${isDown ? '#fecaca' : '#bbf7d0'}" stroke="${isDown ? '#dc2626' : '#16a34a'}" stroke-width="1.8"/>
        <text x="${30 + barW / 2}" y="43" text-anchor="middle" font-size="12" font-weight="900" fill="#1e1b4b">Prix de départ (100 %)</text>
        <text x="160" y="17" text-anchor="middle" font-size="12" font-weight="900" fill="${isDown ? '#b91c1c' : '#15803d'}">${isDown ? `Réduction de −${p} % (× ${(1 - p / 100).toFixed(2).replace('.', ',')})` : `Augmentation de +${p} % (× ${(1 + p / 100).toFixed(2).replace('.', ',')})`}</text>
      </svg>`;
  }

  function buildWorkedExampleSvg(qHtml, ansHtml, title) {
    const q = stripHtml(qHtml);
    const hay = (q + ' ' + String(title || '')).toLowerCase();

    // 1. Produit de deux fractions (a/b × c/d) -> Quadrillage Zapmaths !
    const fm = q.match(/(\d+)\s*\/\s*(\d+)\s*[×*]\s*(\d+)\s*\/\s*(\d+)/);
    if (fm) {
      const svg = buildFractionProductSvg(Number(fm[1]), Number(fm[2]), Number(fm[3]), Number(fm[4]));
      if (svg) return svg;
    }

    // 2. Relatifs addition/soustraction
    const rm = q.replace(/−/g, '-').match(/\(?(-?\d+)\)?\s*([+-])\s*\(?(-?\d+)\)?/);
    if (rm && !/[×÷*/]/.test(q) && (hay.includes('relatif') || Number(rm[1]) < 0 || Number(rm[3]) < 0 || rm[2] === '-')) {
      const a = Number(rm[1]);
      const b = Number(rm[3]);
      const delta = rm[2] === '+' ? b : -b;
      const svg = buildRelatifsNumberLineSvg(a, delta);
      if (svg) return svg;
    }

    // 3. Pythagore
    if (hay.includes('pythagore') || hay.includes('hypot')) {
      return buildPythagoreSvg();
    }

    // 4. Pourcentages d'évolution
    const pm = q.match(/(\d+(?:[,.]\d+)?)\s*%/);
    if (pm && (hay.includes('réduction') || hay.includes('remise') || hay.includes('baisse') || hay.includes('augmentation') || hay.includes('hausse'))) {
      const isDown = /réduction|remise|baisse|sold/i.test(hay);
      return buildPercentBarSvg(parseFloat(pm[1].replace(',', '.')), isDown);
    }
    return '';
  }

  function generateParallelExample(ctx) {
    const curPlain = stripHtml(ctx && ctx.currentQ || '');
    const tryPickDiff = (genFn) => {
      let fallback = null;
      for (let i = 0; i < 8; i++) {
        const res = genFn();
        if (!res) continue;
        fallback = res;
        if (stripHtml(res.question) !== curPlain) return res;
      }
      return fallback;
    };

    if (ctx && ctx.kind === 'auto' && typeof AUTOMATISMES_BANK !== 'undefined') {
      const item = AUTOMATISMES_BANK.find(x => Number(x.n) === Number(ctx.autoNum));
      if (item && typeof item.gen === 'function') {
        const g = tryPickDiff(() => item.gen());
        if (g) return { title: `Automatisme #${item.n} — ${item.title}`, question: g.question, answer: g.answer, detail: g.detail || '' };
      }
    }

    if (ctx && ctx.kind === 'belt' && typeof window.genUnifiedBelt10Questions === 'function') {
      const g = tryPickDiff(() => {
        const arr = window.genUnifiedBelt10Questions(ctx.beltId);
        if (!arr || !arr.length) return null;
        const it = arr[Math.floor(Math.random() * arr.length)];
        return { question: it.q, answer: it.a, detail: it.explain || '' };
      });
      if (g) return { title: ctx.label || 'Exemple de la même ceinture', ...g };
    }

    if (ctx && ctx.kind === 'boss' && typeof CHAPTERS !== 'undefined') {
      const ch = CHAPTERS.find(c => c.id === ctx.chapterId);
      if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
        const g = tryPickDiff(() => {
          const fn = ch.flashGenerators[Math.floor(Math.random() * ch.flashGenerators.length)];
          const it = fn();
          return it ? { question: it.question, answer: it.answer, detail: it.detail || '' } : null;
        });
        if (g) return { title: `${ch.title} — Exemple parallèle`, ...g };
      }
    }

    return null;
  }

  function ensureWorkedExampleDom() {
    injectZapUxStyles();
    let ov = document.getElementById('phWorkedExampleOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phWorkedExampleOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Exemple corrigé');
      ov.addEventListener('click', (e) => {
        if (e.target === ov) closeWorkedExampleDrawer();
      });
      document.body.appendChild(ov);
    }
    return ov;
  }

  function closeWorkedExampleDrawer() {
    const ov = document.getElementById('phWorkedExampleOverlay');
    if (ov) ov.classList.remove('is-open');
  }

  function openWorkedExampleDrawer(ctx) {
    _wexLastCtx = ctx || _wexLastCtx;
    if (!_wexLastCtx) return;
    closeKeypad(false);
    const ex = generateParallelExample(_wexLastCtx);
    if (!ex) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Aucun exemple parallèle disponible pour cette question.', 'warn');
      return;
    }

    const svgHtml = buildWorkedExampleSvg(ex.question, ex.answer, ex.title);
    const ov = ensureWorkedExampleDom();
    const safeQ = typeof window.phSanitizeMathHtml === 'function' ? window.phSanitizeMathHtml(ex.question) : ex.question;
    const safeA = typeof window.phSanitizeMathHtml === 'function' ? window.phSanitizeMathHtml(ex.answer) : ex.answer;
    const safeD = ex.detail ? (typeof window.phSanitizeMathHtml === 'function' ? window.phSanitizeMathHtml(ex.detail) : ex.detail) : '';

    ov.innerHTML = `
      <div class="ph-wex-sheet">
        <div class="ph-wex-grabber"></div>
        <div class="ph-wex-head">
          <div>
            <strong style="font-size:1.06rem;">💡 Exemple corrigé (sans spoiler)</strong>
            <div style="font-size:0.74rem; color:#64748b; font-weight:700;">${esc(ex.title)}</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="window.PH_WORKED_EXAMPLE.close()">✕</button>
        </div>

        <div class="ph-wex-card">
          <div class="ph-wex-q">${safeQ}</div>
          <div class="ph-wex-ans">Réponse : ${safeA}</div>
          ${safeD ? `<div class="ph-wex-detail">🧭 <strong>Méthode :</strong> ${safeD}</div>` : ''}
          ${svgHtml ? `<div class="ph-wex-svg-wrap">${svgHtml}</div>` : ''}
        </div>

        <div class="ph-wex-foot">
          <button type="button" class="btn btn-secondary" onclick="window.PH_WORKED_EXAMPLE.another()">🔄 Un autre exemple</button>
          <button type="button" class="btn btn-primary" onclick="window.PH_WORKED_EXAMPLE.close()">✓ J’ai compris, retour à ma question</button>
        </div>
      </div>`;
    ov.classList.add('is-open');
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('phWorkedExampleOverlay');
      if (ov && ov.classList.contains('is-open')) closeWorkedExampleDrawer();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMathKeypadListeners);
  } else {
    initMathKeypadListeners();
  }

  window.PH_MATH_KEYPAD = {
    openFor: openKeypadFor,
    close: closeKeypad
  };
  window.PH_WORKED_EXAMPLE = {
    open: openWorkedExampleDrawer,
    another: () => openWorkedExampleDrawer(_wexLastCtx),
    close: closeWorkedExampleDrawer
  };
  window.openWorkedExampleDrawer = openWorkedExampleDrawer;


  /* ==========================================================================
   * PARTIE 3 : 🌸 ROSACE SVG INTERACTIVE DE MAÎTRISE DES SAVOIRS (v222)
   * Inspirée de Zapmaths : score central X/N + rayons radiaux par compétence
   * groupés sur les 5 grands domaines 4e, cliquables pour filtrer Mes Objectifs
   * ========================================================================== */
  const ROSETTE_DOMAINS = [
    { key: 'Nombres et calculs',                 short: 'Nombres',       icon: '🔢', color: '#2563eb', soft: '#dbeafe' },
    { key: 'Espace et géométrie',                short: 'Géométrie',     icon: '📐', color: '#7c3aed', soft: '#ede9fe' },
    { key: 'Organisation et gestion de données', short: 'Données',       icon: '📊', color: '#0d9488', soft: '#ccfbf1' },
    { key: 'Proportionnalité & Fonctions',       short: 'Fonctions',     icon: '📈', color: '#d97706', soft: '#fef3c7' },
    { key: 'Pensée informatique & Méthodes',     short: 'Algorithmique', icon: '🐱', color: '#be185d', soft: '#fce7f3' }
  ];

  function _polarPt(cx, cy, r, deg) {
    const rad = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function renderStudentMasteryRosetteHtml(activeDomain, opts) {
    const chList = (typeof OBJECTIFS_4E !== 'undefined' && Array.isArray(OBJECTIFS_4E)) ? OBJECTIFS_4E : [];
    if (!chList.length) return '';
    const map = (typeof loadStudentObjectifsMap === 'function') ? loadStudentObjectifsMap() : {};
    const isChOk = (id) => !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(id);
    const compact = !!(opts && opts.compact);
    const activeDom = String(activeDomain || 'all');

    // Construire la liste ordonnée des rayons par domaine
    const domainStats = ROSETTE_DOMAINS.map(d => {
      const chs = chList.filter(c => c.domain === d.key);
      const rays = [];
      let mastered = 0, review = 0, total = 0;
      chs.forEach(ch => {
        const unlocked = isChOk(ch.chapterId);
        (ch.items || []).forEach(it => {
          const st = Number(map[it.id]) || 0;
          total++;
          if (st === 2) mastered++;
          else if (st === 1) review++;
          rays.push({ id: it.id, st, unlocked, chTitle: ch.title, text: it.text });
        });
      });
      return { ...d, rays, mastered, review, total };
    }).filter(d => d.total > 0);

    const totalItems = domainStats.reduce((s, d) => s + d.total, 0);
    const masteredAll = domainStats.reduce((s, d) => s + d.mastered, 0);
    const reviewAll = domainStats.reduce((s, d) => s + d.review, 0);
    if (!totalItems) return '';

    const cx = 170, cy = 170;
    const rInner = 46;
    const rOuter = 132;
    const gapDeg = 7; // espace angulaire entre domaines
    const usableDeg = 360 - gapDeg * domainStats.length;

    let curDeg = gapDeg / 2;
    let raysSvg = '';
    let labelsSvg = '';
    let arcsSvg = '';

    domainStats.forEach(d => {
      const spanDeg = (d.total / totalItems) * usableDeg;
      const startDeg = curDeg;
      const endDeg = curDeg + spanDeg;
      const midDeg = (startDeg + endDeg) / 2;
      const isDim = activeDom !== 'all' && activeDom !== d.key;
      const domOpacity = isDim ? '0.26' : '1';
      const stepDeg = spanDeg / Math.max(1, d.rays.length);
      const strokeW = Math.max(1.8, Math.min(4.8, (stepDeg * 1.15)));
      const safeDomAttr = esc(d.key).replace(/'/g, "\\'");

      // Arc extérieur cliquable du domaine
      const [ax1, ay1] = _polarPt(cx, cy, rOuter + 7, startDeg + 0.5);
      const [ax2, ay2] = _polarPt(cx, cy, rOuter + 7, endDeg - 0.5);
      const largeArc = (endDeg - startDeg) > 180 ? 1 : 0;
      arcsSvg += `<path d="M ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${rOuter + 7} ${rOuter + 7} 0 ${largeArc} 1 ${ax2.toFixed(1)} ${ay2.toFixed(1)}" fill="none" stroke="${d.color}" stroke-width="${activeDom === d.key ? '4.5' : '2.4'}" stroke-dasharray="${activeDom === d.key ? '' : '2,3'}" opacity="${domOpacity}" style="cursor:pointer;" onclick="window.selectObjDomainFilter && window.selectObjDomainFilter('${safeDomAttr}')"><title>${esc(d.key)} : ${d.mastered}/${d.total} acquis</title></path>`;

      // Rayons individuels par micro-objectif
      d.rays.forEach((ray, idx) => {
        const ang = startDeg + (idx + 0.5) * stepDeg;
        const [x0, y0] = _polarPt(cx, cy, rInner, ang);
        // Fond gris très léger jusqu'au rayon maximal (ou plus court si verrouillé)
        const rBg = ray.unlocked ? (rInner + 68) : (rInner + 46);
        const [xb, yb] = _polarPt(cx, cy, rBg, ang);
        raysSvg += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${xb.toFixed(1)}" y2="${yb.toFixed(1)}" stroke="${ray.unlocked ? '#e2e8f0' : '#f1f5f9'}" stroke-width="${strokeW.toFixed(2)}" stroke-linecap="round" opacity="${domOpacity}"/>`;

        if (ray.st === 2) {
          const rVal = rOuter - 2;
          const [x1, y1] = _polarPt(cx, cy, rVal, ang);
          const [xd, yd] = _polarPt(cx, cy, rOuter + 1.5, ang);
          raysSvg += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${d.color}" stroke-width="${strokeW.toFixed(2)}" stroke-linecap="round" opacity="${domOpacity}" style="cursor:pointer;" onclick="window.selectObjDomainFilter && window.selectObjDomainFilter('${safeDomAttr}')"><title>🟢 ${esc(ray.chTitle)} — ${esc(ray.text)}</title></line>`;
          raysSvg += `<circle cx="${xd.toFixed(1)}" cy="${yd.toFixed(1)}" r="1.9" fill="${d.color}" opacity="${domOpacity}"/>`;
        } else if (ray.st === 1) {
          const rVal = rInner + 42;
          const [x1, y1] = _polarPt(cx, cy, rVal, ang);
          raysSvg += `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#f59e0b" stroke-width="${strokeW.toFixed(2)}" stroke-linecap="round" opacity="${domOpacity}" style="cursor:pointer;" onclick="window.selectObjDomainFilter && window.selectObjDomainFilter('${safeDomAttr}')"><title>🟠 À retravailler : ${esc(ray.chTitle)} — ${esc(ray.text)}</title></line>`;
        }
      });

      // Étiquette de domaine autour de la rosace
      const [lx, ly] = _polarPt(cx, cy, rOuter + 21, midDeg);
      const anchor = (midDeg > 20 && midDeg < 160) ? 'start' : ((midDeg > 200 && midDeg < 340) ? 'end' : 'middle');
      labelsSvg += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" font-size="10.2" font-weight="900" fill="${d.color}" opacity="${domOpacity}" style="cursor:pointer;" onclick="window.selectObjDomainFilter && window.selectObjDomainFilter('${safeDomAttr}')">${esc(d.short)}</text>`;

      curDeg = endDeg + gapDeg;
    });

    const pctAll = Math.round((masteredAll / totalItems) * 100);
    const lastAct = (typeof loadLastStudentActivity === 'function') ? loadLastStudentActivity() : null;
    const resumeBar = (!compact && lastAct && lastAct.label)
      ? `<button type="button" class="zap-continue-pill" onclick="resumeLastStudentActivity()">
           <span><strong>Continuer</strong> ${esc(lastAct.label)}</span>
           <span class="zap-continue-arrow">›</span>
         </button>`
      : '';

    return `
      <div class="zap-rosette-card ${compact ? 'is-compact' : ''}">
        ${resumeBar}
        <div class="zap-rosette-body">
          <div class="zap-rosette-svg-box">
            <svg viewBox="0 0 340 340" width="${compact ? 210 : 262}" height="${compact ? 210 : 262}" aria-label="Rosace de maîtrise des savoirs 4e : ${masteredAll} sur ${totalItems} objectifs acquis">
              <circle cx="${cx}" cy="${cy}" r="${rOuter + 1}" fill="none" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2,4" opacity="0.7"/>
              <circle cx="${cx}" cy="${cy}" r="${rInner + 42}" fill="none" stroke="#e2e8f0" stroke-width="0.9" stroke-dasharray="3,4" opacity="0.6"/>
              ${raysSvg}
              ${arcsSvg}
              <circle cx="${cx}" cy="${cy}" r="${rInner - 4}" class="zap-ros-center-circle"/>
              <text x="${cx}" y="${cy - 1}" text-anchor="middle" class="zap-ros-center-num">${masteredAll}</text>
              <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="zap-ros-center-sub">/ ${totalItems}</text>
              <text x="${cx}" y="${cy + 29}" text-anchor="middle" class="zap-ros-center-pct">${pctAll} %</text>
              ${labelsSvg}
            </svg>
          </div>
          <div class="zap-rosette-legend">
            <div class="zap-ros-title">🌸 Carte des Savoirs 4<sup>e</sup></div>
            <div class="zap-ros-sub">Clique sur un domaine pour filtrer les chapitres ci-dessous (${reviewAll ? `🟠 ${reviewAll} à retravailler` : 'tous les rayons poussent quand tu valides tes savoirs'}).</div>
            <div class="zap-ros-pills">
              <button type="button" class="zap-dom-pill ${activeDom === 'all' ? 'is-active' : ''}" style="--dom-c:#334155; --dom-bg:#f1f5f9;" onclick="window.selectObjDomainFilter && window.selectObjDomainFilter('all')">
                <span>🌐 Tous</span>
                <span class="zap-dom-cnt">${masteredAll}/${totalItems}</span>
              </button>
              ${domainStats.map(d => {
                const safeDom = esc(d.key).replace(/'/g, "\\'");
                const pctD = d.total ? Math.round((d.mastered / d.total) * 100) : 0;
                return `<button type="button" class="zap-dom-pill ${activeDom === d.key ? 'is-active' : ''}" style="--dom-c:${d.color}; --dom-bg:${d.soft};" onclick="window.selectObjDomainFilter && window.selectObjDomainFilter('${safeDom}')" title="${esc(d.key)} (${pctD} %)">
                  <span><i class="zap-dom-dot" style="background:${d.color};"></i>${esc(d.short)}</span>
                  <span class="zap-dom-cnt">${d.mastered}/${d.total}</span>
                </button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderSegmentedBarHtml(items, map, maxSegs) {
    const list = Array.isArray(items) ? items : [];
    if (!list.length) return '';
    const cap = maxSegs || 8;
    const shown = list.slice(0, cap);
    return `<span class="zap-seg-bar" title="Avancement par objectif">${shown.map(it => {
      const st = Number(map[it.id]) || 0;
      return `<i class="zap-seg ${st === 2 ? 'is-ok' : (st === 1 ? 'is-rev' : '')}"></i>`;
    }).join('')}</span>`;
  }

  window.renderStudentMasteryRosetteHtml = renderStudentMasteryRosetteHtml;
  window.renderSegmentedBarHtml = renderSegmentedBarHtml;


  /* ==========================================================================
   * PARTIE 4 : 🎯 DEVOIR FLASH / MINI-ÉVAL CHRONOMÉTRÉE POUSSÉE PAR CLASSE (v225)
   * ========================================================================== */
  const PH_FLASH_EVAL_STORAGE_KEY = 'ph_maths4e_flash_evals_v1';

  const feRun = {
    active: false,
    phase: 'idle', // 'idle' | 'playing' | 'summary' | 'review'
    cfg: null,
    questions: [],
    idx: 0,
    answers: [],
    startTs: 0,
    remSec: 0,
    timerHandle: null,
    resultRecord: null
  };

  function loadStudentFlashEvalsMap() {
    try {
      const raw = localStorage.getItem(PH_FLASH_EVAL_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === 'object') return p;
      }
    } catch (e) {}
    return {};
  }

  function saveStudentFlashEvalsMap(map) {
    try { localStorage.setItem(PH_FLASH_EVAL_STORAGE_KEY, JSON.stringify(map || {})); } catch (e) {}
  }

  function formatFeClock(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function formatGradeHalf(score, total, scale) {
    if (!total) return 0;
    const raw = (score / total) * scale;
    return Math.round(raw * 2) / 2;
  }

  function fmtFrNum(v) {
    return String(v).replace('.', ',');
  }

  function getActiveFlashEvalBannerHtml() {
    if (isTeacherHub()) return '';
    const cfg = (window.PH_ACCESS && window.PH_ACCESS.getFlashEval) ? window.PH_ACCESS.getFlashEval() : null;
    if (!cfg || !cfg.active) return '';

    const map = loadStudentFlashEvalsMap();
    const rec = map[cfg.id] || null;
    const attemptsUsed = rec ? (Number(rec.attempts) || 1) : 0;
    const maxAtt = Number(cfg.maxAttempts);
    const canTake = (maxAtt === 0) || (attemptsUsed < maxAtt);

    const metaParts = [
      `${cfg.nbQ} questions`,
      cfg.durationMin > 0 ? `⏳ ${cfg.durationMin} min` : 'Sans chrono',
      `Barème /${cfg.scale}`,
      cfg.noCalc ? '🚫 Sans calculatrice' : '🧮 Calculatrice autorisée'
    ];
    if (cfg.dueDate) {
      const parts = cfg.dueDate.split('-');
      const dFr = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : cfg.dueDate;
      metaParts.push(`📅 Avant le ${dFr}`);
    }

    if (rec && !canTake) {
      return `
        <div class="ph-feval-banner is-done" role="region" aria-label="Mini-évaluation rendue">
          <div class="ph-fev-left">
            <span class="ph-fev-kicker">✅ MINI-ÉVAL RENDUE &amp; TRANSMISE AU PROFESSEUR</span>
            <div class="ph-fev-title">${esc(cfg.title)} — <strong>Note : ${fmtFrNum(rec.grade)} / ${rec.scale}</strong> (${rec.score}/${rec.total})</div>
            <div class="ph-fev-meta">${rec.code ? `Code Pronote : <code>${esc(rec.code)}</code> • ` : ''}Temps : ${formatFeClock(rec.elapsedSec)}</div>
          </div>
          <div style="display:flex; gap:7px; flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary ph-fev-btn" onclick="window.PH_FLASH_EVAL.review('${esc(cfg.id)}')">👁️ Voir ma copie</button>
          </div>
        </div>`;
    }

    const attLabel = maxAtt === 1 ? '🔒 1 seul essai' : (maxAtt === 2 ? `🔁 Essai ${attemptsUsed + 1} / 2` : '♾️ Essais libres');
    return `
      <div class="ph-feval-banner" role="region" aria-label="Devoir flash à faire">
        <div class="ph-fev-left">
          <span class="ph-fev-kicker">🎯 DEVOIR FLASH / MINI-ÉVAL DE TA CLASSE • ${attLabel}</span>
          <div class="ph-fev-title">${esc(cfg.title)}${rec ? ` <span style="font-size:0.82rem; font-weight:800; color:#15803d;">(Dernière note : ${fmtFrNum(rec.grade)}/${rec.scale})</span>` : ''}</div>
          <div class="ph-fev-meta">${metaParts.join(' • ')}</div>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap; align-items:center;">
          ${rec ? `<button type="button" class="btn btn-secondary ph-fev-btn" onclick="window.PH_FLASH_EVAL.review('${esc(cfg.id)}')">👁️ Ma copie</button>` : ''}
          <button type="button" class="btn btn-primary ph-fev-btn" onclick="window.PH_FLASH_EVAL.start()">▶ Démarrer l’épreuve</button>
        </div>
      </div>`;
  }

  function _chIdToDuelTheme(chId) {
    const map = {
      'nombres-relatifs': 'relatifs',
      'fractions': 'fractions',
      'calcul-litteral-equations': 'equations',
      'puissances': 'puissances',
      'pythagore': 'pythagore',
      'thales': 'thales',
      'cosinus': 'cosinus',
      'produit-en-croix': 'prop',
      'grandeurs-composees': 'vitesses',
      'statistiques': 'stats',
      'probabilites': 'probas',
      'espace-volumes': 'volumes',
      'transformations': 'transformations',
      'arithmetique': 'arithmetique',
      'triangles-egaux': 'triangles_egaux',
      'milieux-cercle-circonscrit': 'milieux_cercle',
      'notion-fonction': 'fonctions',
      'pensee-informatique-scratch': 'scratch',
      'modeles-en-barres': 'prop'
    };
    return map[chId] || 'mix';
  }

  function buildFlashEvalQuestions(cfg) {
    const targetN = Number(cfg.nbQ) === 10 ? 10 : 5;
    const sources = Array.isArray(cfg.chapters) && cfg.chapters.length ? cfg.chapters : ['__auto__'];
    const out = [];
    const seen = new Set();

    const tryPush = (qObj) => {
      if (!qObj || !qObj.question || !qObj.answer) return false;
      const key = stripHtml(qObj.question);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      out.push(qObj);
      return true;
    };

    let guard = 0;
    while (out.length < targetN && guard < targetN * 24) {
      guard++;
      const src = sources[(out.length + guard) % sources.length];

      if (src === '__tables__' && typeof window.genUnifiedBelt10Questions === 'function') {
        const arr = window.genUnifiedBelt10Questions('tables_verte') || [];
        const it = arr[Math.floor(Math.random() * arr.length)];
        if (it) tryPush({ source: 'Tables (2–10)', question: it.q, answer: it.a, detail: it.explain || '' });
        continue;
      }

      if (src === '__auto__' && typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) {
        const okPool = AUTOMATISMES_BANK.filter(it => !(window.PH_ACCESS && window.PH_ACCESS.isAutomatismeUnlocked) || window.PH_ACCESS.isAutomatismeUnlocked(it.n));
        const pool = okPool.length ? okPool : AUTOMATISMES_BANK;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        if (picked && typeof picked.gen === 'function') {
          const g = picked.gen();
          if (g) tryPush({ source: `Automatisme #${picked.n} — ${picked.title}`, question: g.question, answer: g.answer, detail: g.detail || '' });
        }
        continue;
      }

      let added = false;
      if (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) {
        const ch = CHAPTERS.find(c => c.id === src);
        if (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length) {
          const fn = ch.flashGenerators[Math.floor(Math.random() * ch.flashGenerators.length)];
          const it = fn();
          if (it && it.question && it.answer) {
            const plainAns = stripHtml(it.answer);
            const eligible = (typeof window.isFreeAnswerEligible === 'function') ? window.isFreeAnswerEligible(plainAns) : (plainAns.length <= 24);
            if (eligible || guard > targetN * 10) {
              added = tryPush({ source: ch.title, question: it.question, answer: it.answer, detail: it.detail || '' });
            }
          }
        }
      }
      if (!added && typeof window.genDuelQuestion === 'function') {
        const dq = window.genDuelQuestion(_chIdToDuelTheme(src), 2);
        if (dq && Array.isArray(dq.options) && dq.options[dq.correctIdx] !== undefined) {
          tryPush({
            source: dq.cat || 'Maths 4e',
            question: dq.q,
            answer: dq.options[dq.correctIdx],
            detail: dq.explain || '',
            qcmOptions: dq.options,
            qcmCorrectIdx: dq.correctIdx
          });
        }
      }
    }
    return out;
  }

  function stopFeTimer() {
    if (feRun.timerHandle) {
      clearInterval(feRun.timerHandle);
      feRun.timerHandle = null;
    }
  }

  function ensureFlashEvalOverlay() {
    injectZapUxStyles();
    let ov = document.getElementById('phFlashEvalOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phFlashEvalOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Devoir Flash chronométré');
      document.body.appendChild(ov);
    }
    return ov;
  }

  function startFlashEval() {
    const cfg = (window.PH_ACCESS && window.PH_ACCESS.getFlashEval) ? window.PH_ACCESS.getFlashEval() : null;
    if (!cfg || !cfg.active) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Aucune mini-évaluation active pour ta classe.', 'warn');
      return;
    }
    const map = loadStudentFlashEvalsMap();
    const prev = map[cfg.id];
    const used = prev ? (Number(prev.attempts) || 1) : 0;
    if (Number(cfg.maxAttempts) > 0 && used >= Number(cfg.maxAttempts)) {
      reviewFlashEval(cfg.id);
      return;
    }

    const questions = buildFlashEvalQuestions(cfg);
    if (!questions.length) {
      if (typeof window.phUiToast === 'function') window.phUiToast('Impossible de générer les questions de cette évaluation.', 'warn');
      return;
    }

    stopFeTimer();
    feRun.active = true;
    feRun.phase = 'playing';
    feRun.cfg = cfg;
    feRun.questions = questions;
    feRun.idx = 0;
    feRun.answers = [];
    feRun.startTs = Date.now();
    feRun.remSec = (Number(cfg.durationMin) || 0) * 60;
    feRun.resultRecord = null;

    if (typeof window.syncStudentCalcLock === 'function') window.syncStudentCalcLock();
    if (window.PH_TTS && window.PH_TTS.stop) window.PH_TTS.stop();

    if (feRun.remSec > 0) {
      feRun.timerHandle = setInterval(() => {
        if (!feRun.active || feRun.phase !== 'playing') { stopFeTimer(); return; }
        const elapsed = Math.floor((Date.now() - feRun.startTs) / 1000);
        feRun.remSec = Math.max(0, (Number(feRun.cfg.durationMin) * 60) - elapsed);
        const clk = document.getElementById('phFeClock');
        if (clk) {
          clk.textContent = formatFeClock(feRun.remSec);
          clk.parentElement && clk.parentElement.classList.toggle('is-urgent', feRun.remSec <= 60);
        }
        if (feRun.remSec <= 0) {
          stopFeTimer();
          finishFlashEval(true);
        }
      }, 500);
    }

    renderFlashEvalOverlay();
  }

  function submitFlashEvalAnswer(skip, qcmIdx) {
    if (!feRun.active || feRun.phase !== 'playing') return;
    const q = feRun.questions[feRun.idx];
    if (!q) return;

    let userVal = '';
    let isOk = false;
    if (!skip) {
      if (typeof qcmIdx === 'number' && Array.isArray(q.qcmOptions)) {
        userVal = stripHtml(q.qcmOptions[qcmIdx] || '');
        isOk = (qcmIdx === q.qcmCorrectIdx);
      } else {
        const inp = document.getElementById('phFeInput');
        userVal = inp ? inp.value.trim() : '';
        if (userVal) {
          if (typeof window.evaluateStudentTypedAnswer === 'function') {
            const ev = window.evaluateStudentTypedAnswer(userVal, q.answer, q, q.source);
            isOk = !!(ev && ev.ok);
          } else if (typeof window.checkFreeMathAnswer === 'function') {
            const chk = window.checkFreeMathAnswer(userVal, stripHtml(q.answer));
            isOk = !!(chk && chk.ok);
          } else {
            isOk = userVal.toLowerCase() === stripHtml(q.answer).toLowerCase();
          }
        }
      }
    }

    feRun.answers.push({
      q: stripHtml(q.question).slice(0, 140),
      qHtml: q.question,
      user: skip ? 'Passée' : (userVal || 'Vide'),
      ans: stripHtml(q.answer).slice(0, 60),
      ansHtml: q.answer,
      detail: q.detail || '',
      ok: isOk
    });

    feRun.idx++;
    closeKeypad(false);
    if (feRun.idx >= feRun.questions.length) {
      finishFlashEval(false);
    } else {
      renderFlashEvalOverlay();
    }
  }

  function finishFlashEval(timedOut) {
    stopFeTimer();
    const cfg = feRun.cfg;
    if (!cfg) return;
    while (feRun.answers.length < feRun.questions.length) {
      const q = feRun.questions[feRun.answers.length];
      feRun.answers.push({
        q: stripHtml(q.question).slice(0, 140),
        qHtml: q.question,
        user: timedOut ? 'Temps écoulé' : 'Passée',
        ans: stripHtml(q.answer).slice(0, 60),
        ansHtml: q.answer,
        detail: q.detail || '',
        ok: false
      });
    }

    const total = feRun.questions.length;
    const okCount = feRun.answers.filter(a => a.ok).length;
    const pct = total ? Math.round((okCount / total) * 100) : 0;
    const scale = Number(cfg.scale) === 20 ? 20 : 10;
    const grade = formatGradeHalf(okCount, total, scale);
    const elapsedSec = Math.max(1, Math.floor((Date.now() - feRun.startTs) / 1000));
    const valCode = (typeof window.buildAutoValidationCode === 'function')
      ? window.buildAutoValidationCode(okCount, total, 'EVL')
      : '';

    const map = loadStudentFlashEvalsMap();
    const prev = map[cfg.id];
    const nextAttempts = (prev ? (Number(prev.attempts) || 1) : 0) + 1;
    const compactDetails = feRun.answers.map(a => ({
      q: a.q,
      user: String(a.user || '').slice(0, 40),
      ans: a.ans,
      ok: !!a.ok
    }));

    const rec = {
      id: cfg.id,
      title: cfg.title,
      score: okCount,
      total,
      pct,
      grade,
      scale,
      elapsedSec,
      attempts: nextAttempts,
      completedAt: new Date().toISOString(),
      code: valCode,
      details: compactDetails
    };

    if (!prev || rec.score >= (Number(prev.score) || 0) || Number(cfg.maxAttempts) === 1) {
      map[cfg.id] = rec;
    } else {
      map[cfg.id] = { ...prev, attempts: nextAttempts };
    }
    saveStudentFlashEvalsMap(map);

    try {
      if (typeof window.saveLocalExStats === 'function') {
        window.saveLocalExStats('ex_mini_eval', okCount * 10 + 15, pct);
      }
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) {
        window.PH_CLOUD.logActivity('MINI_EVAL', cfg.id, okCount, total, pct, [`${grade}/${scale}`]);
      }
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) {
        window.PH_CLOUD.schedulePush(true);
      }
      if (typeof window.flushPendingCloudSyncNow === 'function') {
        window.flushPendingCloudSyncNow();
      }
    } catch (e) {}

    feRun.phase = 'summary';
    feRun.resultRecord = rec;
    if (typeof window.syncStudentCalcLock === 'function') window.syncStudentCalcLock();
    if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    if (typeof window.renderStudentMissionCards === 'function') window.renderStudentMissionCards();
    renderFlashEvalOverlay();
  }

  function reviewFlashEval(evalId) {
    const map = loadStudentFlashEvalsMap();
    const rec = map[evalId];
    if (!rec) return;
    stopFeTimer();
    feRun.active = true;
    feRun.phase = 'review';
    feRun.resultRecord = rec;
    feRun.cfg = (window.PH_ACCESS && window.PH_ACCESS.getFlashEval) ? window.PH_ACCESS.getFlashEval() : null;
    feRun.answers = (rec.details || []).map(d => ({ ...d, qHtml: esc(d.q), ansHtml: esc(d.ans), detail: '' }));
    renderFlashEvalOverlay();
  }

  function closeFlashEvalOverlay() {
    if (feRun.phase === 'playing') {
      const ok = window.confirm('Attention : si tu quittes maintenant, ta copie sera soumise avec les questions restantes non répondues. Continuer ?');
      if (!ok) return;
      finishFlashEval(false);
      return;
    }
    stopFeTimer();
    closeKeypad(false);
    feRun.active = false;
    feRun.phase = 'idle';
    const ov = document.getElementById('phFlashEvalOverlay');
    if (ov) ov.classList.remove('is-open');
    if (typeof window.syncStudentCalcLock === 'function') window.syncStudentCalcLock();
    if (typeof window.renderStudentMissionCards === 'function') window.renderStudentMissionCards();
  }

  function renderFlashEvalOverlay() {
    const ov = ensureFlashEvalOverlay();
    if (feRun.phase === 'playing') {
      const cfg = feRun.cfg;
      const q = feRun.questions[feRun.idx];
      const pctProg = Math.round((feRun.idx / feRun.questions.length) * 100);
      const safeQ = typeof window.phSanitizeMathHtml === 'function' ? window.phSanitizeMathHtml(q.question) : q.question;
      const useQcm = Array.isArray(q.qcmOptions) && q.qcmOptions.length && (typeof window.isFreeAnswerEligible === 'function' && !window.isFreeAnswerEligible(stripHtml(q.answer)));

      ov.innerHTML = `
        <div class="ph-fev-modal">
          <div class="ph-fev-top">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong>🎯 ${esc(cfg.title)}</strong>
              <span class="ph-fev-pill">Q ${feRun.idx + 1} / ${feRun.questions.length}</span>
              ${cfg.noCalc ? '<span class="ph-fev-pill is-warn">🚫 Sans calculatrice</span>' : ''}
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              ${cfg.durationMin > 0 ? `<span class="ph-fev-clock ${feRun.remSec <= 60 ? 'is-urgent' : ''}">⏳ <strong id="phFeClock">${formatFeClock(feRun.remSec)}</strong></span>` : ''}
              <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_FLASH_EVAL.close()">✕ Rendre</button>
            </div>
          </div>
          <div class="auto-progress-bar" style="width:100%;"><div class="auto-progress-fill" style="width:${pctProg}%;"></div></div>
          <div style="font-size:0.78rem; font-weight:800; color:#4f46e5; text-transform:uppercase; text-align:center;">${esc(q.source || 'Maths 4e')}</div>
          <div class="auto-question-box">${safeQ}</div>

          ${useQcm ? `
            <div class="sg-opts-grid" style="width:100%;">
              ${q.qcmOptions.map((opt, i) => `<button type="button" class="sg-opt-btn" onclick="window.PH_FLASH_EVAL.submit(false, ${i})">${opt}</button>`).join('')}
            </div>
            <div class="ph-zap-helper-row">
              <button type="button" class="ph-idk-link" onclick="window.PH_FLASH_EVAL.submit(true)">Je ne sais pas (passer)</button>
            </div>
          ` : `
            <div class="auto-draft-row" style="width:100%;">
              <input type="text" id="phFeInput" class="auto-draft-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ta réponse…" onkeydown="if(event.key==='Enter'){ event.preventDefault(); window.PH_FLASH_EVAL.submit(false); }">
              <button type="button" class="btn btn-primary" onclick="window.PH_FLASH_EVAL.submit(false)">Valider →</button>
            </div>
            <div class="ph-zap-helper-row">
              <button type="button" class="ph-idk-link" onclick="window.PH_FLASH_EVAL.submit(true)">Je ne sais pas (passer)</button>
            </div>
          `}
        </div>`;
      ov.classList.add('is-open');
      if (window.PH_TTS && window.PH_TTS.decorate) window.PH_TTS.decorate(ov);
      if (!useQcm) {
        setTimeout(() => {
          const inp = document.getElementById('phFeInput');
          if (inp) inp.focus();
        }, 40);
      }
      return;
    }

    const rec = feRun.resultRecord;
    if (!rec) return;
    const isPass = rec.pct >= 50;
    ov.innerHTML = `
      <div class="ph-fev-modal">
        <div class="ph-fev-top">
          <strong>${feRun.phase === 'review' ? '👁️ Ma copie corrigée' : '🏁 Mini-éval terminée & envoyée !'} — ${esc(rec.title)}</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="window.PH_FLASH_EVAL.close()">✕ Fermer</button>
        </div>
        <div style="background:${isPass ? 'linear-gradient(135deg,#f0fdf4,#ecfeff)' : '#fef2f2'}; border:2px solid ${isPass ? '#16a34a' : '#f87171'}; border-radius:14px; padding:14px 16px; text-align:center; display:flex; flex-direction:column; gap:6px; align-items:center;">
          <div style="font-size:1.7rem; font-weight:900; color:${isPass ? '#14532d' : '#991b1b'};">Note : ${fmtFrNum(rec.grade)} / ${rec.scale}</div>
          <div style="font-size:0.92rem; font-weight:800; color:#334155;">${rec.score} / ${rec.total} bonnes réponses (${rec.pct} %) • ⏱️ ${formatFeClock(rec.elapsedSec)}</div>
          ${rec.code ? `<div class="auto-code-box" style="margin:4px 0 0;">${esc(rec.code)}</div>` : ''}
          <div style="font-size:0.78rem; font-weight:700; color:#0369a1;">☁️ Résultat synchronisé automatiquement avec ton professeur.</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; max-height:42vh; overflow:auto; text-align:left;">
          ${feRun.answers.map((a, idx) => `
            <div style="background:#f8fafc; border:1px solid ${a.ok ? '#86efac' : '#fecaca'}; border-left:4px solid ${a.ok ? '#16a34a' : '#dc2626'}; border-radius:9px; padding:7px 10px; font-size:0.82rem; color:#0f172a;">
              <div style="font-weight:800;">${a.ok ? '✅' : '❌'} Q${idx + 1}. ${a.qHtml || esc(a.q)}</div>
              <div style="margin-top:2px;">Ta réponse : <strong style="color:${a.ok ? '#15803d' : '#b91c1c'};">${esc(a.user)}</strong> ${!a.ok ? ` • Attendu : <strong style="color:#15803d;">${a.ansHtml || esc(a.ans)}</strong>` : ''}</div>
              ${a.detail ? `<div style="font-size:0.76rem; color:#475569; margin-top:2px;">💡 ${a.detail}</div>` : ''}
            </div>`).join('')}
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="btn btn-primary" onclick="window.PH_FLASH_EVAL.close()">✓ Retour au Portail</button>
        </div>
      </div>`;
    ov.classList.add('is-open');
  }

  window.PH_FLASH_EVAL = {
    STORAGE_KEY: PH_FLASH_EVAL_STORAGE_KEY,
    loadMap: loadStudentFlashEvalsMap,
    getBannerHtml: getActiveFlashEvalBannerHtml,
    start: startFlashEval,
    submit: submitFlashEvalAnswer,
    review: reviewFlashEval,
    close: closeFlashEvalOverlay,
    isCalcLocked: () => !!(feRun.active && feRun.phase === 'playing' && feRun.cfg && feRun.cfg.noCalc)
  };

})();
