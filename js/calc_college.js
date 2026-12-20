/* ==========================================================================
 * CALCULATRICE COLLÈGE PLUS SOLAIRE — MODULE AUTONOME ISOLÉ (IIFE — v103)
 * Partagé entre index.html, eleves.html et les exerciceurs autorisés
 * 100 % hors-ligne — Aucune variable globale interne exposée (zéro conflit)
 * ========================================================================== */
(function () {
  'use strict';

  function safeEsc(str) {
    if (typeof window.escapeHtml === 'function') return window.escapeHtml(str);
    return String(str === null || str === undefined ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const CALC_WIDGET_TEMPLATE = `
  <!-- ==================== CALCULATRICE COLLÈGE PLUS SOLAIRE (100 % HORS-LIGNE — v101) ==================== -->
  <div class="calc-widget" id="calcWidget" role="region" aria-label="Calculatrice Collège Plus Solaire" style="--cs:0.8;">
    <div class="calc-header" id="calcDragHandle">
      <div class="calc-header-row-top">
        <div class="calc-header-left">
          <span class="calc-header-title" id="calcHeaderTitle">🧮 TI-Collège+</span>
          <span class="calc-mini-res" id="calcMiniRes" onclick="toggleCalcMinimize(false)" title="Cliquer pour rouvrir la calculatrice"></span>
        </div>
        <div class="calc-header-primary">
          <button type="button" class="calc-brand-btn" id="btnCalcBrand" onclick="toggleCalcBrand()" title="Basculer entre le modèle TI-Collège Plus et Casio fx-92 Collège">TI ⇄ Casio</button>
          <button type="button" class="calc-guide-btn" id="btnCalcMinimize" onclick="toggleCalcMinimize()" title="Réduire en pilule flottante sans perdre le calcul">➖</button>
          <button type="button" class="calc-close" onclick="toggleCalc(false)" aria-label="Fermer la calculatrice" title="Fermer la calculatrice">✕</button>
        </div>
      </div>
      <div class="calc-header-row-tools">
        <div class="calc-zoom-group" title="Ajuster la taille de la calculatrice (ou tirer le coin bas-droit)">
          <button type="button" class="calc-zoom-btn" onclick="adjustCalcScale(-0.1)" aria-label="Réduire la calculatrice" title="Réduire (−10 %)">−</button>
          <button type="button" class="calc-zoom-val" id="calcScaleLabel" onclick="cycleCalcScalePreset()" title="Cliquer pour alterner : Compact (65 %) / Normal (80 %) / TBI (105 %)">80%</button>
          <button type="button" class="calc-zoom-btn" onclick="adjustCalcScale(0.1)" aria-label="Agrandir la calculatrice" title="Agrandir (+10 %)">+</button>
        </div>
        <div class="calc-header-tools-right">
          <button type="button" class="calc-guide-btn" id="btnCalcBigLcd" onclick="toggleCalcBigLcd()" title="Mode Grand Écran LCD (ultra-lisible au TBI)">🖥️</button>
          <button type="button" class="calc-guide-btn" id="btnCalcKeys" onclick="toggleCalcKeyTrail()" title="Afficher / Masquer le fil des touches pressées au TBI">⌨️</button>
          <button type="button" class="calc-guide-btn" id="btnCalcMemoGuide" onclick="openCalcGuideModal()" title="Ouvrir le mémo des touches Casio fx-92 et TI-Collège">📱</button>
        </div>
      </div>
    </div>

    <!-- Fil pédagogique des touches pressées au TBI -->
    <div class="ti-keytrail-bar" id="tiKeyTrailBar">
      <div class="ti-keytrail" id="tiKeyTrail" title="Séquence des dernières touches appuyées">
        <span class="ti-keytrail-empty">Touches : prêt…</span>
      </div>
      <button type="button" class="ti-kt-copy" id="btnCalcCopyTrail" onclick="copyCalcKeyTrail()" title="Copier la séquence de touches TBI">📋</button>
    </div>

    <!-- Coque blanche arrondie -->
    <div class="ti-shell" id="tiShell">
      <div class="ti-top-brand">
        <div class="ti-brand-main" id="calcBrandMain"><strong>Collège</strong> <span>Plus</span></div>
        <div class="ti-brand-sub" id="calcBrandSub">Solaire</div>
      </div>

      <!-- Façade bleu marine → bleu sarcelle -->
      <div class="ti-face">
        <div class="ti-solar-wrap" aria-hidden="true">
          <div class="ti-solar-cell">
            <span></span><span></span><span></span><span></span>
          </div>
        </div>
        <div class="ti-face-label">MATHS 4<sup>e</sup> • PAUL HERMANN</div>

        <!-- Écran LCD vert-gris classique -->
        <div class="ti-lcd">
          <div class="ti-lcd-status">
            <div style="display:flex; align-items:center; gap:6px;">
              <span>DEG</span>
              <span id="calcModeBadge">MATH</span>
              <span class="ti-2nd-ind" id="ti2ndIndicator">2nde</span>
              <span class="ti-sci-ind" id="tiSciIndicator">SCI</span>
            </div>
            <span id="calcAnsBadge" style="font-size:0.64rem; opacity:0.8;"></span>
          </div>
          <div class="ti-lcd-expr" id="calcExpr"><span class="ti-cursor">|</span></div>
          <div class="ti-lcd-res" id="calcRes">0</div>
          <div class="ti-lcd-sub" id="calcSubnote"></div>
        </div>

        <!-- Barre rapide Collège 4e : PGCD, PPCM, Vérif (=), Historique & Copie (v141) -->
        <div class="ti-quick-bar">
          <button type="button" class="ti-qbtn" onclick="calcKey('pgcd')" title="Calculer le PGCD de deux ou plusieurs entiers : PGCD(48;36)">PGCD</button>
          <button type="button" class="ti-qbtn" onclick="calcKey('ppcm')" title="Calculer le PPCM de deux ou plusieurs entiers : PPCM(12;18)">PPCM</button>
          <button type="button" class="ti-qbtn ti-qbtn-verif" onclick="calcKey('eqcheck')" title="Mode Vérif : tester une égalité VRAI / FAUX (ex: 3²+4² = 5²)">= Vérif</button>
          <button type="button" class="ti-qbtn" id="btnCalcHist" onclick="toggleCalcHistory()" title="Ouvrir l'historique cliquable des 12 derniers calculs">📜 Hist.</button>
          <button type="button" class="ti-qbtn" id="btnCalcCopyRes" onclick="copyCalcResult()" title="Copier le résultat affiché">📋</button>
        </div>

        <!-- Tiroir Historique interactif (cliquable pour réinjecter un calcul) -->
        <div class="ti-hist-drawer" id="tiHistDrawer" aria-label="Historique des calculs"></div>

        <!-- Bloc supérieur : 6 touches à gauche + Croix directionnelle ovale à droite -->
        <div class="ti-top-pad">
          <div class="ti-top-left-grid">
            <div class="ti-cell">
              <span class="ti-sec">&nbsp;</span>
              <button type="button" class="ti-btn ti-btn-2nd" id="tiBtn2nd" onclick="calcToggle2nd()">2nde</button>
            </div>
            <div class="ti-cell">
              <span class="ti-sec" id="calcSecMode">quitter</span>
              <button type="button" class="ti-btn ti-btn-teal" id="calcBtnMode" onclick="calcKey('mode')">mode</button>
            </div>
            <div class="ti-cell">
              <span class="ti-sec" id="calcSecSuppr">insérer</span>
              <button type="button" class="ti-btn ti-btn-teal" id="calcBtnSuppr" onclick="calcKey('suppr')">suppr</button>
            </div>

            <div class="ti-cell">
              <span class="ti-sec">f◄►d</span>
              <button type="button" class="ti-btn ti-btn-teal ti-btn-nd" onclick="calcKey('nd')">
                <span class="ti-nd-stack"><span>n</span><span class="ti-nd-bar"></span><span>d</span></span>
              </button>
            </div>
            <div class="ti-cell">
              <span class="ti-sec">stats calc</span>
              <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('stats')">stats</button>
            </div>
            <div class="ti-cell">
              <span class="ti-sec">expr</span>
              <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('fx')"><em>f</em>(<em>x</em>)</button>
            </div>
          </div>

          <!-- Pavé directionnel ovale 4 directions -->
          <div class="ti-dpad-wrap">
            <div class="ti-dpad" role="group" aria-label="Flèches directionnelles">
              <button type="button" class="ti-dpad-btn ti-dpad-up" onclick="calcArrow('up')" title="Historique précédent (▲)">▲</button>
              <button type="button" class="ti-dpad-btn ti-dpad-left" onclick="calcArrow('left')" title="Curseur à gauche (◀)">◀</button>
              <button type="button" class="ti-dpad-btn ti-dpad-right" onclick="calcArrow('right')" title="Curseur à droite (▶)">▶</button>
              <button type="button" class="ti-dpad-btn ti-dpad-down" onclick="calcArrow('down')" title="Historique suivant (▼)">▼</button>
            </div>
          </div>
        </div>

        <!-- Grille principale 5 colonnes × 7 lignes -->
        <div class="ti-main-grid">
          <!-- Ligne 3 -->
          <div class="ti-cell">
            <span class="ti-sec" id="calcSecDecomp">►décomp</span>
            <button type="button" class="ti-btn ti-btn-teal" id="calcBtnSimp" onclick="calcKey('simp')">►simp</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">1/x</span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('pow10')">×10<sup>n</sup></button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">déf op</span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('op')">op</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">système</span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('maths')">maths</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-teal" id="calcBtnAnnul" onclick="calcKey('annul')">annul</button>
          </div>

          <!-- Ligne 4 -->
          <div class="ti-cell">
            <span class="ti-sec">angle</span>
            <button type="button" class="ti-btn ti-btn-ring" onclick="calcKey('pi')">π</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">arcsin</span>
            <button type="button" class="ti-btn ti-btn-ring" onclick="calcKey('sin')">sin</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">arccos</span>
            <button type="button" class="ti-btn ti-btn-ring" onclick="calcKey('cos')">cos</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">arctan</span>
            <button type="button" class="ti-btn ti-btn-ring" onclick="calcKey('tan')">tan</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">⊢</span>
            <button type="button" class="ti-btn ti-btn-op" onclick="calcKey('div')">÷</button>
          </div>

          <!-- Ligne 5 -->
          <div class="ti-cell">
            <span class="ti-sec"><sup>x</sup>√</span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('pow')">x<sup>n</sup></button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">►%</span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('pct')">%</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">►a·10<sup>n</sup></span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('lparen')">(</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">►norm</span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('rparen')">)</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-op" onclick="calcKey('mul')">×</button>
          </div>

          <!-- Ligne 6 -->
          <div class="ti-cell">
            <span class="ti-sec">√</span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('sq')">x<sup>2</sup></button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('7')">7</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('8')">8</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('9')">9</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">◄D</span>
            <button type="button" class="ti-btn ti-btn-op" onclick="calcKey('sub')">−</button>
          </div>

          <!-- Ligne 7 -->
          <div class="ti-cell">
            <span class="ti-sec">eff var</span>
            <button type="button" class="ti-btn ti-btn-teal ti-btn-var" id="calcBtnVar" onclick="calcKey('var')">x<sup>yzt</sup><sub>abc</sub></button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('4')">4</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('5')">5</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('6')">6</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">D►</span>
            <button type="button" class="ti-btn ti-btn-op" onclick="calcKey('add')">+</button>
          </div>

          <!-- Ligne 8 -->
          <div class="ti-cell">
            <span class="ti-sec">rap var</span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('sto')">sto►</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('1')">1</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('2')">2</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('3')">3</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-op" id="calcBtnSd" onclick="calcKey('sd')" title="Convertir Valeur exacte ◄► Décimale">◄►</button>
          </div>

          <!-- Ligne 9 -->
          <div class="ti-cell">
            <span class="ti-sec">off</span>
            <button type="button" class="ti-btn ti-btn-teal" onclick="calcKey('on')">on</button>
            <span class="ti-on-dash" aria-hidden="true"></span>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">réinit</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('0')">0</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">;</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('comma')">,</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec" id="calcSecRep">rép</span>
            <button type="button" class="ti-btn ti-btn-num" onclick="calcKey('neg')">(−)</button>
          </div>
          <div class="ti-cell">
            <span class="ti-sec">&nbsp;</span>
            <button type="button" class="ti-btn ti-btn-enter" id="calcBtnEnter" onclick="calcKey('enter')">entrer<span>=</span></button>
          </div>
        </div>
      </div>
    </div>
    <div class="calc-resize-handle" id="calcResizeHandle" title="Glisser pour redimensionner la calculatrice librement" aria-hidden="true"></div>
  </div>
  `;

  /* ==================== CALCULATRICE COLLÈGE PLUS SOLAIRE (100 % HORS-LIGNE — v100) ==================== */
  let calcInput = '';
  let calcCursor = 0;
  let calc2ndMode = false;
  let calcSciMode = false;
  let calcPreferDecimal = false;
  let calcJustEvaluated = false;
  let calcVarX = null; // null ou { kind, n, d, val }
  let calcSavedOp = ''; // ex: '×1,2' ou '+5' pour touche op / déf op
  let calcLastAns = { kind: 'frac', n: 0n, d: 1n, val: 0 };
  let calcLastResult = null;
  let calcHist = [];
  let calcHistIdx = -1;
  let calcKeyTrail = [];

  function toggleCalc(forceState) {
    if (typeof ensureCalcWidgetMounted === 'function') ensureCalcWidgetMounted();
    const widget = document.getElementById('calcWidget');
    if (!widget) return;
    const blocked = (typeof window.isCalcBlocked === 'function' && window.isCalcBlocked());
    const open = blocked ? false : (typeof forceState === 'boolean' ? forceState : !widget.classList.contains('open'));
    widget.classList.toggle('open', open);
    ['btnCalc', 'btnHubCalc', 'btnStudentCalc', 'btnExCalc'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.classList.toggle('active-tool', open);
    });
    if (open) {
      if (calcMinimized) toggleCalcMinimize(false);
      calcUpdateScreenDisplay();
    }
  }

  const CALC_SCALE_KEY = 'paul_hermann_calc_scale_v1';
  let calcScale = 0.8;

  function applyCalcScale(newScale, persist = true) {
    const widget = document.getElementById('calcWidget');
    const lbl = document.getElementById('calcScaleLabel');
    calcScale = Math.max(0.6, Math.min(1.35, Math.round(Number(newScale || 0.8) * 100) / 100));
    if (widget) {
      widget.style.setProperty('--cs', String(calcScale));
      if (widget.style.left && widget.style.left !== 'auto') {
        const rect = widget.getBoundingClientRect();
        const maxLeft = Math.max(0, window.innerWidth - rect.width);
        const maxTop = Math.max(0, window.innerHeight - rect.height);
        if (rect.left > maxLeft) widget.style.left = maxLeft + 'px';
        if (rect.top > maxTop) widget.style.top = maxTop + 'px';
      }
    }
    if (lbl) lbl.textContent = `${Math.round(calcScale * 100)}%`;
    if (persist) {
      try { localStorage.setItem(CALC_SCALE_KEY, String(calcScale)); } catch (e) {}
    }
  }

  function adjustCalcScale(delta) {
    applyCalcScale(calcScale + delta, true);
  }

  function cycleCalcScalePreset() {
    if (calcScale < 0.72) applyCalcScale(0.8, true);
    else if (calcScale < 0.98) applyCalcScale(1.05, true);
    else applyCalcScale(0.65, true);
  }

  function loadSavedCalcScale() {
    try {
      const raw = localStorage.getItem(CALC_SCALE_KEY);
      if (raw) {
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed) && parsed >= 0.6 && parsed <= 1.35) {
          applyCalcScale(parsed, false);
          return;
        }
      }
    } catch (e) {}
    const autoScale = window.innerHeight < 760 ? 0.7 : 0.8;
    applyCalcScale(autoScale, false);
  }

  function toggleCalcKeyTrail() {
    const bar = document.getElementById('tiKeyTrailBar') || document.getElementById('tiKeyTrail');
    if (!bar) return;
    bar.classList.toggle('hidden-trail');
  }
  /* ==================== AMÉLIORATIONS v141 : TI/CASIO, GRAND ÉCRAN, PILULE, HISTORIQUE & COPIE ==================== */
  const CALC_BRAND_KEY = 'paul_hermann_calc_brand_v1';
  const CALC_BIGLCD_KEY = 'paul_hermann_calc_biglcd_v1';
  let calcBrand = 'ti'; // 'ti' | 'casio'
  let calcBigLcd = false;
  let calcMinimized = false;
  let calcHistOpen = false;

  const CASIO_KEY_MAP = {
    '2nde': 'SHIFT', 'entrer': 'EXE', '◄►': 'S⇔D', 'annul': 'AC',
    'suppr': 'DEL', '►décomp': 'FACT', '►simp': 'SIMP', 'mode': 'CONFIG', 'rép': 'Rép'
  };

  function applyCalcBrandUI(brand, persist = true) {
    calcBrand = brand === 'casio' ? 'casio' : 'ti';
    const isCasio = calcBrand === 'casio';
    const w = document.getElementById('calcWidget');
    if (w) w.classList.toggle('brand-casio', isCasio);

    const setT = (id, html, isHtml = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (isHtml) el.innerHTML = html;
      else el.textContent = html;
    };
    setT('calcHeaderTitle', isCasio ? '🧮 Casio fx-92' : '🧮 TI-Collège+');
    setT('btnCalcBrand', isCasio ? 'Casio ⇄ TI' : 'TI ⇄ Casio');
    setT('calcBrandMain', isCasio ? '<strong>CASIO</strong> <span>fx-92 Collège</span>' : '<strong>Collège</strong> <span>Plus</span>', true);
    setT('calcBrandSub', isCasio ? 'CLASSWIZ' : 'Solaire');
    setT('tiBtn2nd', isCasio ? 'SHIFT' : '2nde');
    setT('ti2ndIndicator', isCasio ? 'SHIFT' : '2nde');
    setT('calcBtnMode', isCasio ? 'CONFIG' : 'mode');
    setT('calcSecMode', isCasio ? 'retour' : 'quitter');
    setT('calcBtnSuppr', isCasio ? 'DEL' : 'suppr');
    setT('calcSecSuppr', isCasio ? 'INS' : 'insérer');
    setT('calcBtnAnnul', isCasio ? 'AC' : 'annul');
    setT('calcSecDecomp', isCasio ? 'FACT' : '►décomp');
    setT('calcBtnSimp', isCasio ? 'SIMP' : '►simp');
    setT('calcBtnVar', isCasio ? 'x' : 'x<sup>yzt</sup><sub>abc</sub>', true);
    setT('calcBtnSd', isCasio ? 'S⇔D' : '◄►');
    setT('calcSecRep', isCasio ? 'Rép' : 'rép');
    setT('calcBtnEnter', isCasio ? 'EXE<span>=</span>' : 'entrer<span>=</span>', true);

    if (persist) {
      try { localStorage.setItem(CALC_BRAND_KEY, calcBrand); } catch (e) {}
    }
  }

  function toggleCalcBrand() {
    applyCalcBrandUI(calcBrand === 'ti' ? 'casio' : 'ti', true);
  }

  function toggleCalcBigLcd(forceVal) {
    calcBigLcd = typeof forceVal === 'boolean' ? forceVal : !calcBigLcd;
    const w = document.getElementById('calcWidget');
    const b = document.getElementById('btnCalcBigLcd');
    if (w) w.classList.toggle('big-lcd', calcBigLcd);
    if (b) b.classList.toggle('is-active', calcBigLcd);
    try { localStorage.setItem(CALC_BIGLCD_KEY, calcBigLcd ? '1' : '0'); } catch (e) {}
  }

  function toggleCalcMinimize(forceVal) {
    calcMinimized = typeof forceVal === 'boolean' ? forceVal : !calcMinimized;
    const w = document.getElementById('calcWidget');
    const b = document.getElementById('btnCalcMinimize');
    if (w) w.classList.toggle('minimized', calcMinimized);
    if (b) {
      b.textContent = calcMinimized ? '🔼' : '➖';
      b.title = calcMinimized ? 'Restaurer la calculatrice' : 'Réduire en pilule flottante sans perdre le calcul';
    }
    updateCalcMiniPreview();
  }

  function updateCalcMiniPreview() {
    const mini = document.getElementById('calcMiniRes');
    if (!mini) return;
    if (!calcLastResult) { mini.textContent = ''; return; }
    const val = calcPreferDecimal ? calcLastResult.decText : (calcLastResult.exactPlain || calcLastResult.decText || '');
    mini.textContent = val ? `= ${val}` : '';
  }

  function toggleCalcHistory(forceVal) {
    calcHistOpen = typeof forceVal === 'boolean' ? forceVal : !calcHistOpen;
    const dr = document.getElementById('tiHistDrawer');
    const b = document.getElementById('btnCalcHist');
    if (dr) dr.classList.toggle('open', calcHistOpen);
    if (b) b.classList.toggle('is-active', calcHistOpen);
    if (calcHistOpen) renderCalcHistoryDrawer();
  }

  function renderCalcHistoryDrawer() {
    const dr = document.getElementById('tiHistDrawer');
    if (!dr) return;
    if (!calcHist.length) {
      dr.innerHTML = `<div class="ti-hist-empty">Aucun calcul dans l’historique pour l’instant.</div>`;
      return;
    }
    dr.innerHTML = `
      <div class="ti-hist-head">
        <span>📜 Historique (${calcHist.length}) — clique pour réutiliser</span>
        <button type="button" class="ti-hist-clear" onclick="clearCalcHistory()">Effacer</button>
      </div>
      <div class="ti-hist-list">
        ${calcHist.map((h, i) => `
          <div class="ti-hist-row">
            <button type="button" class="ti-hist-expr" onclick="useCalcHistoryItem(${i}, false)" title="Réinjecter cette expression pour la modifier">
              <span class="ti-hist-e">${safeEsc(calcExpandMathPrint(h.expr))}</span>
              <span class="ti-hist-r">= ${safeEsc(h.resPlain)}</span>
            </button>
            <button type="button" class="ti-hist-use-res" onclick="useCalcHistoryItem(${i}, true)" title="Insérer le résultat dans la ligne en cours">↳ Rés.</button>
          </div>`).join('')}
      </div>`;
  }

  function useCalcHistoryItem(idx, insertResOnly) {
    const item = calcHist[idx];
    if (!item) return;
    if (insertResOnly) {
      const cleaned = String(item.resPlain || '').replace(/\s+/g, '');
      calcInsertAtCursor(cleaned, false);
    } else {
      calcInput = item.expr;
      calcCursor = calcInput.length;
      calcJustEvaluated = false;
      calcUpdateScreenDisplay();
    }
    toggleCalcHistory(false);
  }

  function clearCalcHistory() {
    calcHist = [];
    calcHistIdx = -1;
    renderCalcHistoryDrawer();
  }

  function copyCalcResult() {
    const resEl = document.getElementById('calcRes');
    const txt = calcLastResult
      ? (calcPreferDecimal ? calcLastResult.decText : (calcLastResult.exactPlain || calcLastResult.decText))
      : (resEl ? resEl.textContent : '0');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(txt || '').trim()).catch(() => {});
    }
    const b = document.getElementById('btnCalcCopyRes');
    if (b) { b.textContent = '✓'; setTimeout(() => { b.textContent = '📋'; }, 1200); }
  }

  function copyCalcKeyTrail() {
    if (!calcKeyTrail.length) return;
    const seq = calcKeyTrail.map(k => `[${k.label}]`).join(' › ');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(seq).catch(() => {});
    }
    const b = document.getElementById('btnCalcCopyTrail');
    if (b) { b.textContent = '✓'; setTimeout(() => { b.textContent = '📋'; }, 1200); }
  }


  function pushCalcKeyTrail(label, kind = 'teal') {
    const dispLabel = (calcBrand === 'casio' && CASIO_KEY_MAP[label]) ? CASIO_KEY_MAP[label] : label;
    calcKeyTrail.push({ label: dispLabel, kind });
    if (calcKeyTrail.length > 9) calcKeyTrail = calcKeyTrail.slice(-9);
    const tr = document.getElementById('tiKeyTrail');
    if (!tr) return;
    tr.innerHTML = calcKeyTrail.map((k, idx) =>
      `${idx > 0 ? '<span class="ti-kt-arrow">›</span>' : ''}<span class="ti-kt-chip kt-${k.kind}">${safeEsc(k.label)}</span>`
    ).join('');
    tr.scrollLeft = tr.scrollWidth;
  }

  function setCalc2nd(active) {
    calc2ndMode = !!active;
    const sh = document.getElementById('tiShell');
    if (sh) sh.classList.toggle('is-2nd', calc2ndMode);
  }

  function calcToggle2nd() {
    setCalc2nd(!calc2ndMode);
    if (calc2ndMode) pushCalcKeyTrail('2nde', '2nd');
  }

  function calcFormatSciFr(num) {
    if (!Number.isFinite(num)) return 'Erreur';
    if (Math.abs(num) < 1e-12) return '0';
    const expStr = num.toExponential(6).replace(/\.?0+e/, 'e');
    const [m, e] = expStr.split('e');
    const expInt = parseInt(e, 10);
    const mClean = m.replace('-', '−').replace('.', ',');
    return `${mClean} × 10${calcToSuperscript(expInt)}`;
  }

  function calcFormatNumberFr(num) {
    if (!Number.isFinite(num)) return 'Erreur';
    if (Math.abs(num) < 1e-12) return '0';
    if (calcSciMode || Math.abs(num) >= 1e10 || (Math.abs(num) > 0 && Math.abs(num) < 1e-5)) {
      return calcFormatSciFr(num);
    }
    const rounded = Math.round(num * 1e10) / 1e10;
    const parts = String(rounded).split('.');
    parts[0] = parts[0].replace('-', '−').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return parts.join(',');
  }

  function calcFormatBigInt(bi) {
    const neg = bi < 0n;
    const s = (neg ? -bi : bi).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '−' : '') + s;
  }

  function calcBigGcd(a, b) {
    a = a < 0n ? -a : a;
    b = b < 0n ? -b : b;
    while (b !== 0n) { const t = b; b = a % b; a = t; }
    return a === 0n ? 1n : a;
  }

  function calcMakeFrac(n, d = 1n) {
    if (d === 0n) throw new Error('Division par zéro');
    if (d < 0n) { n = -n; d = -d; }
    if (n === 0n) return { kind: 'frac', n: 0n, d: 1n, val: 0 };
    const g = calcBigGcd(n, d);
    n /= g; d /= g;
    if (n.toString().length > 36 || d.toString().length > 36) {
      const v = Number(n) / Number(d);
      if (!Number.isFinite(v)) throw new Error('Débordement');
      return { kind: 'num', val: v };
    }
    return { kind: 'frac', n, d, val: Number(n) / Number(d) };
  }

  function calcNumObj(v) {
    if (!Number.isFinite(v)) throw new Error('Math');
    return { kind: 'num', val: v };
  }

  function calcFracFromDecimalStr(str) {
    const clean = str.replace(',', '.');
    if (!clean.includes('.')) return calcMakeFrac(BigInt(clean), 1n);
    const [ip, fp] = clean.split('.');
    const decLen = fp.length;
    if (decLen > 12) return calcNumObj(parseFloat(clean));
    const scale = 10n ** BigInt(decLen);
    const num = BigInt((ip || '0') + fp);
    return calcMakeFrac(num, scale);
  }

  function calcBigIntSqrtExact(n) {
    if (n < 0n) return null;
    if (n < 2n) return n;
    let x = BigInt(Math.floor(Math.sqrt(Number(n))));
    while ((x + 1n) * (x + 1n) <= n) x++;
    while (x * x > n) x--;
    return (x * x === n) ? x : null;
  }

  function calcSimplifySurd(nInt) {
    if (!Number.isInteger(nInt) || nInt < 2 || nInt > 100000) return null;
    let out = 1, rem = nInt;
    for (let p = 2; p * p <= rem; p++) {
      while (rem % (p * p) === 0) {
        out *= p;
        rem /= (p * p);
      }
    }
    if (rem === 1) return { k: out, m: 1 };
    return { k: out, m: rem };
  }

  function calcToSuperscript(num) {
    const map = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻','−':'⁻' };
    return String(num).split('').map(c => map[c] || c).join('');
  }

  /* ---------- TOKENIZER & PARSER RÉCURSIF DESCENDANT ---------- */
  const FRAC_OPEN = '\uE001';
  const FRAC_SEP  = '\uE002';
  const FRAC_END  = '\uE003';
  const SQRT_OPEN = '\uE004';
  const SQRT_END  = '\uE005';
  const POW_OPEN  = '\uE006';
  const POW_END   = '\uE007';

  function calcExpandMathPrint(raw) {
    let s = String(raw || '');
    const reFrac = /\uE001([^\uE001-\uE007]*)\uE002([^\uE001-\uE007]*)\uE003/g;
    const reSqrt = /\uE004([^\uE001-\uE007]*)\uE005/g;
    const rePow  = /\uE006([^\uE001-\uE007]*)\uE007/g;
    let guard = 0;
    while ((s.includes(FRAC_OPEN) || s.includes(SQRT_OPEN) || s.includes(POW_OPEN)) && guard < 30) {
      guard++;
      let next = s.replace(reFrac, (_, num, den) => {
        if (!num.trim() || !den.trim()) throw new Error('Fraction incomplète');
        return `((${num})⁄(${den}))`;
      });
      next = next.replace(reSqrt, (_, body) => {
        if (!body.trim()) throw new Error('Racine vide');
        return `√(${body})`;
      });
      next = next.replace(rePow, (_, exp) => {
        if (!exp.trim()) throw new Error('Exposant vide');
        return `^(${exp})`;
      });
      if (next === s) throw new Error('Syntaxe');
      s = next;
    }
    return s;
  }

  function calcTokenize(raw) {
    const expanded = calcExpandMathPrint(raw);
    const s = String(expanded || '').replace(/\s+/g, '');
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/[0-9,.]/.test(ch)) {
        let j = i;
        while (j < s.length && /[0-9,.]/.test(s[j])) j++;
        const numStr = s.slice(i, j);
        if ((numStr.match(/[,.]/g) || []).length > 1) throw new Error('Syntaxe');
        tokens.push({ type: 'num', val: numStr });
        i = j;
        continue;
      }
      if (s.startsWith('arccos', i)) { tokens.push({ type: 'fn', val: 'arccos' }); i += 6; continue; }
      if (s.startsWith('arcsin', i)) { tokens.push({ type: 'fn', val: 'arcsin' }); i += 6; continue; }
      if (s.startsWith('arctan', i)) { tokens.push({ type: 'fn', val: 'arctan' }); i += 6; continue; }
      if (s.startsWith('cos', i))    { tokens.push({ type: 'fn', val: 'cos' });    i += 3; continue; }
      if (s.startsWith('sin', i))    { tokens.push({ type: 'fn', val: 'sin' });    i += 3; continue; }
      if (s.startsWith('tan', i))    { tokens.push({ type: 'fn', val: 'tan' });    i += 3; continue; }
      if (s.startsWith('rép', i) || s.startsWith('Ans', i)) { tokens.push({ type: 'ans' }); i += 3; continue; }
      if (s.startsWith('ˣ√', i))     { tokens.push({ type: 'op', val: 'nroot' });  i += 2; continue; }
      if (ch === '√')                { tokens.push({ type: 'fn', val: 'sqrt' });   i += 1; continue; }
      if (ch === 'π')                { tokens.push({ type: 'pi' });                i += 1; continue; }
      if (ch === 'x')                { tokens.push({ type: 'varx' });              i += 1; continue; }
      if (ch === '²')                { tokens.push({ type: 'sq' });                i += 1; continue; }
      if (ch === '%')                { tokens.push({ type: 'pct' });               i += 1; continue; }
      if (ch === '⁄')                { tokens.push({ type: 'op', val: '⁄' });      i += 1; continue; }
      if (ch === '+' || ch === '-' || ch === '−') {
        tokens.push({ type: 'op', val: ch === '+' ? '+' : '-' }); i += 1; continue;
      }
      if (ch === '*' || ch === '×') { tokens.push({ type: 'op', val: '*' }); i += 1; continue; }
      if (ch === '/' || ch === '÷') { tokens.push({ type: 'op', val: '/' }); i += 1; continue; }
      if (ch === '^')               { tokens.push({ type: 'op', val: '^' }); i += 1; continue; }
      if (ch === '(' || ch === ')') { tokens.push({ type: ch });             i += 1; continue; }
      throw new Error('Syntaxe');
    }
    let depth = 0;
    tokens.forEach(t => { if (t.type === '(') depth++; else if (t.type === ')') depth--; });
    while (depth > 0) { tokens.push({ type: ')' }); depth--; }
    return tokens;
  }

  function calcAdd(a, b) {
    if (a.kind === 'frac' && b.kind === 'frac') return calcMakeFrac(a.n * b.d + b.n * a.d, a.d * b.d);
    return calcNumObj(a.val + b.val);
  }
  function calcSub(a, b) {
    if (a.kind === 'frac' && b.kind === 'frac') return calcMakeFrac(a.n * b.d - b.n * a.d, a.d * b.d);
    return calcNumObj(a.val - b.val);
  }
  function calcMul(a, b) {
    if (a.kind === 'frac' && b.kind === 'frac') return calcMakeFrac(a.n * b.n, a.d * b.d);
    return calcNumObj(a.val * b.val);
  }
  function calcDiv(a, b) {
    if ((b.kind === 'frac' && b.n === 0n) || Math.abs(b.val) === 0) throw new Error('Division par zéro');
    if (a.kind === 'frac' && b.kind === 'frac') return calcMakeFrac(a.n * b.d, a.d * b.n);
    return calcNumObj(a.val / b.val);
  }
  function calcNeg(a) {
    if (a.kind === 'frac') return calcMakeFrac(-a.n, a.d);
    return calcNumObj(-a.val);
  }
  function calcPow(a, b) {
    if (a.kind === 'frac' && b.kind === 'frac' && b.d === 1n && b.n >= -30n && b.n <= 30n) {
      const exp = b.n;
      if (exp === 0n) return calcMakeFrac(1n, 1n);
      if (exp > 0n) return calcMakeFrac(a.n ** exp, a.d ** exp);
      if (a.n === 0n) throw new Error('Division par zéro');
      const pos = -exp;
      return calcMakeFrac(a.d ** pos, a.n ** pos);
    }
    const v = Math.pow(a.val, b.val);
    if (!Number.isFinite(v)) throw new Error('Math');
    return calcNumObj(v);
  }

  function calcApplyFunc(fnName, arg) {
    const v = arg.val;
    if (fnName === 'sqrt') {
      if (v < -1e-12) throw new Error('Racine négative');
      if (arg.kind === 'frac' && arg.n >= 0n) {
        const sn = calcBigIntSqrtExact(arg.n);
        const sd = calcBigIntSqrtExact(arg.d);
        if (sn !== null && sd !== null) return calcMakeFrac(sn, sd);
        if (arg.d === 1n && arg.n <= 100000n) {
          const surd = calcSimplifySurd(Number(arg.n));
          if (surd && surd.m > 1) return { kind: 'surd', k: surd.k, m: surd.m, val: Math.sqrt(Math.max(0, v)) };
        }
      }
      return calcNumObj(Math.sqrt(Math.max(0, v)));
    }
    const DEG = Math.PI / 180;
    if (fnName === 'cos') {
      const r = Math.cos(v * DEG);
      if (Math.abs(r) < 1e-12) return calcMakeFrac(0n, 1n);
      if (Math.abs(r - 0.5) < 1e-12) return calcMakeFrac(1n, 2n);
      if (Math.abs(r + 0.5) < 1e-12) return calcMakeFrac(-1n, 2n);
      if (Math.abs(r - 1) < 1e-12) return calcMakeFrac(1n, 1n);
      if (Math.abs(r + 1) < 1e-12) return calcMakeFrac(-1n, 1n);
      return calcNumObj(r);
    }
    if (fnName === 'sin') {
      const r = Math.sin(v * DEG);
      if (Math.abs(r) < 1e-12) return calcMakeFrac(0n, 1n);
      if (Math.abs(r - 0.5) < 1e-12) return calcMakeFrac(1n, 2n);
      if (Math.abs(r + 0.5) < 1e-12) return calcMakeFrac(-1n, 2n);
      if (Math.abs(r - 1) < 1e-12) return calcMakeFrac(1n, 1n);
      if (Math.abs(r + 1) < 1e-12) return calcMakeFrac(-1n, 1n);
      return calcNumObj(r);
    }
    if (fnName === 'tan') {
      const mod = ((v % 180) + 180) % 180;
      if (Math.abs(mod - 90) < 1e-9) throw new Error('Non défini');
      const r = Math.tan(v * DEG);
      if (Math.abs(r) < 1e-12) return calcMakeFrac(0n, 1n);
      if (Math.abs(r - 1) < 1e-12) return calcMakeFrac(1n, 1n);
      if (Math.abs(r + 1) < 1e-12) return calcMakeFrac(-1n, 1n);
      return calcNumObj(r);
    }
    if (fnName === 'arccos') {
      if (v < -1 - 1e-12 || v > 1 + 1e-12) throw new Error('Domaine [-1;1]');
      const deg = Math.acos(Math.max(-1, Math.min(1, v))) / DEG;
      const rounded = Math.round(deg * 1e9) / 1e9;
      return Number.isInteger(rounded) ? calcMakeFrac(BigInt(rounded), 1n) : calcNumObj(rounded);
    }
    if (fnName === 'arcsin') {
      if (v < -1 - 1e-12 || v > 1 + 1e-12) throw new Error('Domaine [-1;1]');
      const deg = Math.asin(Math.max(-1, Math.min(1, v))) / DEG;
      const rounded = Math.round(deg * 1e9) / 1e9;
      return Number.isInteger(rounded) ? calcMakeFrac(BigInt(rounded), 1n) : calcNumObj(rounded);
    }
    if (fnName === 'arctan') {
      const deg = Math.atan(v) / DEG;
      const rounded = Math.round(deg * 1e9) / 1e9;
      return Number.isInteger(rounded) ? calcMakeFrac(BigInt(rounded), 1n) : calcNumObj(rounded);
    }
    throw new Error('Fonction');
  }

  function calcEvaluateAst(rawExpr, overrideX = null) {
    const tokens = calcTokenize(rawExpr);
    if (!tokens.length) throw new Error('Vide');
    let pos = 0;
    const peek = () => tokens[pos] || null;
    const next = () => tokens[pos++];

    function startsImplicitMul(tok) {
      return tok && (tok.type === '(' || tok.type === 'pi' || tok.type === 'ans' || tok.type === 'fn' || tok.type === 'varx');
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'op' && (peek().val === '+' || peek().val === '-')) {
        const op = next().val;
        const right = parseMulDiv();
        left = op === '+' ? calcAdd(left, right) : calcSub(left, right);
      }
      return left;
    }

    function parseMulDiv() {
      let left = parseUnary();
      while (peek()) {
        const t = peek();
        if (t.type === 'op' && (t.val === '*' || t.val === '/')) {
          const op = next().val;
          const right = parseUnary();
          left = op === '*' ? calcMul(left, right) : calcDiv(left, right);
        } else if (startsImplicitMul(t)) {
          const right = parseUnary();
          left = calcMul(left, right);
        } else {
          break;
        }
      }
      return left;
    }

    function parseUnary() {
      const t = peek();
      if (t && t.type === 'op' && (t.val === '+' || t.val === '-')) {
        const op = next().val;
        const val = parseUnary();
        return op === '-' ? calcNeg(val) : val;
      }
      return parseFraction();
    }

    function parseFraction() {
      let left = parsePower();
      while (peek() && peek().type === 'op' && (peek().val === '⁄' || peek().val === 'nroot')) {
        const op = next().val;
        const right = parsePower();
        if (op === '⁄') {
          left = calcDiv(left, right);
        } else {
          // n ˣ√ x = x^(1/n)
          const nVal = left.val;
          if (Math.abs(nVal) < 1e-12) throw new Error('Indice ≠ 0');
          const rVal = right.val;
          if (rVal < 0 && Math.abs(nVal % 2) === 1) {
            left = calcNumObj(-Math.pow(-rVal, 1 / nVal));
          } else {
            const out = Math.pow(rVal, 1 / nVal);
            if (!Number.isFinite(out)) throw new Error('Math');
            const rnd = Math.round(out * 1e9) / 1e9;
            left = Number.isInteger(rnd) ? calcMakeFrac(BigInt(rnd), 1n) : calcNumObj(out);
          }
        }
      }
      return left;
    }

    function parsePower() {
      let base = parsePrimary();
      while (peek() && (peek().type === 'sq' || peek().type === 'pct')) {
        const t = next();
        if (t.type === 'sq') base = calcPow(base, calcMakeFrac(2n, 1n));
        else base = calcDiv(base, calcMakeFrac(100n, 1n));
      }
      if (peek() && peek().type === 'op' && peek().val === '^') {
        next();
        const exp = parseUnary();
        base = calcPow(base, exp);
      }
      return base;
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new Error('Syntaxe');
      if (t.type === 'num')  { next(); return calcFracFromDecimalStr(t.val); }
      if (t.type === 'pi')   { next(); return calcNumObj(Math.PI); }
      if (t.type === 'ans')  { next(); return calcLastAns; }
      if (t.type === 'varx') {
        next();
        if (overrideX !== null) return overrideX;
        if (calcVarX !== null) return calcVarX;
        throw new Error('Stocke x avec sto►');
      }
      if (t.type === 'fn') {
        const fnName = next().val;
        let arg;
        if (peek() && peek().type === '(') {
          next();
          arg = parseAddSub();
          if (!peek() || peek().type !== ')') throw new Error('Parenthèse');
          next();
        } else {
          arg = parseUnary();
        }
        return calcApplyFunc(fnName, arg);
      }
      if (t.type === '(') {
        next();
        const val = parseAddSub();
        if (!peek() || peek().type !== ')') throw new Error('Parenthèse');
        next();
        return val;
      }
      throw new Error('Syntaxe');
    }

    const res = parseAddSub();
    if (pos < tokens.length) throw new Error('Syntaxe');
    return res;
  }

  function calcDetectPiMultiple(val, exprStr) {
    if (!exprStr.includes('π') || !Number.isFinite(val) || Math.abs(val) < 1e-12) return null;
    const ratio = val / Math.PI;
    for (let d = 1; d <= 24; d++) {
      const n = Math.round(ratio * d);
      if (n !== 0 && Math.abs(ratio - n / d) < 1e-10) {
        const g = Number(calcBigGcd(BigInt(Math.abs(n)), BigInt(d)));
        const sn = n / g, sd = d / g;
        const sign = sn < 0 ? '−' : '';
        const absN = Math.abs(sn);
        const numStr = absN === 1 ? 'π' : `${absN}π`;
        if (sd === 1) return { html: `${sign}${numStr}`, plain: `${sign}${numStr}` };
        return {
          html: `${sign}<span class="cfrac"><span class="cn">${numStr}</span><span class="cd">${sd}</span></span>`,
          plain: `${sign}${numStr}/${sd}`
        };
      }
    }
    return null;
  }

  function calcBuildDisplayFromResult(resObj, exprStr) {
    const decText = calcFormatNumberFr(resObj.val);
    let exactHtml = decText;
    let exactPlain = decText;
    let hasDistinctExact = false;
    let subnote = '';

    if (resObj.kind === 'frac') {
      if (resObj.d === 1n) {
        exactHtml = calcFormatBigInt(resObj.n);
        exactPlain = exactHtml;
      } else {
        const neg = resObj.n < 0n;
        const absN = neg ? -resObj.n : resObj.n;
        exactHtml = `${neg ? '−' : ''}<span class="cfrac"><span class="cn">${calcFormatBigInt(absN)}</span><span class="cd">${calcFormatBigInt(resObj.d)}</span></span>`;
        exactPlain = `${neg ? '−' : ''}${absN.toString()}/${resObj.d.toString()}`;
        hasDistinctExact = true;
        subnote = `≈ ${decText}  (touche ◄►)`;
      }
    } else if (resObj.kind === 'surd') {
      exactHtml = `${resObj.k > 1 ? resObj.k : ''}<span class="csqrt"><span class="csqrt-sym">√</span><span class="csqrt-rad">${resObj.m}</span></span>`;
      exactPlain = `${resObj.k > 1 ? resObj.k : ''}√${resObj.m}`;
      hasDistinctExact = true;
      subnote = `≈ ${decText}  (touche ◄►)`;
    } else {
      const piMult = calcDetectPiMultiple(resObj.val, exprStr);
      if (piMult) {
        exactHtml = piMult.html;
        exactPlain = piMult.plain;
        hasDistinctExact = true;
        subnote = `≈ ${decText}  (touche ◄►)`;
      }
    }

    return {
      exactHtml,
      decText,
      exactPlain,
      hasDistinctExact,
      subnote,
      rawAns: resObj.kind === 'frac' ? resObj : calcNumObj(resObj.val)
    };
  }

  function findMatchingFrac(str, openIdx) {
    let depth = 0, sepIdx = -1;
    for (let i = openIdx; i < str.length; i++) {
      const ch = str[i];
      if (ch === FRAC_OPEN) depth++;
      else if (ch === FRAC_SEP && depth === 1 && sepIdx === -1) sepIdx = i;
      else if (ch === FRAC_END) {
        depth--;
        if (depth === 0) return { openIdx, sepIdx, endIdx: i };
      }
    }
    return null;
  }

  function findMatchingPair(str, openIdx, openCh, closeCh) {
    let depth = 0;
    for (let i = openIdx; i < str.length; i++) {
      if (str[i] === openCh) depth++;
      else if (str[i] === closeCh) {
        depth--;
        if (depth === 0) return { openIdx, endIdx: i };
      }
    }
    return null;
  }

  function findEnclosingFrac(str, cursor) {
    const stack = [];
    let best = null;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === FRAC_OPEN) stack.push({ openIdx: i, sepIdx: -1 });
      else if (ch === FRAC_SEP && stack.length) stack[stack.length - 1].sepIdx = i;
      else if (ch === FRAC_END && stack.length) {
        const top = stack.pop();
        if (top.sepIdx !== -1 && cursor > top.openIdx && cursor <= i) {
          if (!best || (i - top.openIdx) < (best.endIdx - best.openIdx)) {
            best = { openIdx: top.openIdx, sepIdx: top.sepIdx, endIdx: i };
          }
        }
      }
    }
    return best;
  }

  function findEnclosingPair(str, cursor, openCh, closeCh) {
    const stack = [];
    let best = null;
    for (let i = 0; i < str.length; i++) {
      if (str[i] === openCh) stack.push(i);
      else if (str[i] === closeCh && stack.length) {
        const o = stack.pop();
        if (cursor > o && cursor <= i) {
          if (!best || (i - o) < (best.endIdx - best.openIdx)) best = { openIdx: o, endIdx: i };
        }
      }
    }
    return best;
  }

  function renderCalcExprMathPrint(str, cursor) {
    function renderSlice(start, end) {
      let html = '';
      let i = start;
      while (i < end) {
        if (i === cursor) html += '<span class="ti-cursor">|</span>';
        const ch = str[i];
        if (ch === FRAC_OPEN) {
          const f = findMatchingFrac(str, i);
          if (f && f.sepIdx !== -1 && f.endIdx < end) {
            const isActive = cursor > f.openIdx && cursor <= f.endIdx;
            const numEmpty = (f.sepIdx === f.openIdx + 1);
            const denEmpty = (f.endIdx === f.sepIdx + 1);
            const curInNum = cursor >= f.openIdx + 1 && cursor <= f.sepIdx;
            const curInDen = cursor >= f.sepIdx + 1 && cursor <= f.endIdx;
            const numInner = numEmpty
              ? `<span class="ti-frac-empty${curInNum ? ' has-cursor' : ''}">${curInNum ? '<span class="ti-cursor">|</span>' : ''}</span>`
              : renderSlice(f.openIdx + 1, f.sepIdx);
            const denInner = denEmpty
              ? `<span class="ti-frac-empty${curInDen ? ' has-cursor' : ''}">${curInDen ? '<span class="ti-cursor">|</span>' : ''}</span>`
              : renderSlice(f.sepIdx + 1, f.endIdx);
            html += `<span class="ti-frac${isActive ? ' is-active' : ''}">`
              + `<span class="ti-frac-num" onclick="calcSetCursor(${f.sepIdx})">${numInner}</span>`
              + `<span class="ti-frac-bar"></span>`
              + `<span class="ti-frac-den" onclick="calcSetCursor(${f.endIdx})">${denInner}</span>`
              + `</span>`;
            i = f.endIdx + 1;
            continue;
          }
        }
        if (ch === SQRT_OPEN) {
          const p = findMatchingPair(str, i, SQRT_OPEN, SQRT_END);
          if (p && p.endIdx < end) {
            const isActive = cursor > p.openIdx && cursor <= p.endIdx;
            const isEmpty = (p.endIdx === p.openIdx + 1);
            const inner = isEmpty
              ? `<span class="ti-frac-empty${isActive ? ' has-cursor' : ''}">${isActive ? '<span class="ti-cursor">|</span>' : ''}</span>`
              : renderSlice(p.openIdx + 1, p.endIdx);
            html += `<span class="ti-sqrt${isActive ? ' is-active' : ''}"><span class="ti-sqrt-sym">√</span><span class="ti-sqrt-body" onclick="calcSetCursor(${p.endIdx})">${inner}</span></span>`;
            i = p.endIdx + 1;
            continue;
          }
        }
        if (ch === POW_OPEN) {
          const p = findMatchingPair(str, i, POW_OPEN, POW_END);
          if (p && p.endIdx < end) {
            const isActive = cursor > p.openIdx && cursor <= p.endIdx;
            const isEmpty = (p.endIdx === p.openIdx + 1);
            const inner = isEmpty
              ? `<span class="ti-frac-empty${isActive ? ' has-cursor' : ''}">${isActive ? '<span class="ti-cursor">|</span>' : ''}</span>`
              : renderSlice(p.openIdx + 1, p.endIdx);
            html += `<span class="ti-pow${isActive ? ' is-active' : ''}" onclick="calcSetCursor(${p.endIdx})">${inner}</span>`;
            i = p.endIdx + 1;
            continue;
          }
        }
        if (ch !== FRAC_OPEN && ch !== FRAC_SEP && ch !== FRAC_END && ch !== SQRT_OPEN && ch !== SQRT_END && ch !== POW_OPEN && ch !== POW_END) {
          html += safeEsc(ch);
        }
        i++;
      }
      if (cursor === end) html += '<span class="ti-cursor">|</span>';
      return html;
    }
    return renderSlice(0, str.length);
  }

  function calcSetCursor(pos) {
    calcJustEvaluated = false;
    calcCursor = Math.max(0, Math.min(calcInput.length, Number(pos) || 0));
    calcUpdateScreenDisplay();
  }

  function calcInsertMathPrintSqrt() {
    if (calcJustEvaluated) {
      calcInput = `${SQRT_OPEN}${SQRT_END}`;
      calcCursor = 1;
      calcJustEvaluated = false;
    } else {
      calcInput = calcInput.slice(0, calcCursor) + SQRT_OPEN + SQRT_END + calcInput.slice(calcCursor);
      calcCursor += 1;
    }
    calcHistIdx = -1;
    calcUpdateScreenDisplay();
  }

  function calcInsertMathPrintPow(prefixBase = '') {
    if (calcJustEvaluated) {
      const base = prefixBase ? ('rép' + prefixBase) : 'rép';
      calcInput = `${base}${POW_OPEN}${POW_END}`;
      calcCursor = base.length + 1;
      calcJustEvaluated = false;
    } else {
      const before = calcInput.slice(0, calcCursor);
      const after = calcInput.slice(calcCursor);
      calcInput = `${before}${prefixBase}${POW_OPEN}${POW_END}${after}`;
      calcCursor = before.length + prefixBase.length + 1;
    }
    calcHistIdx = -1;
    calcUpdateScreenDisplay();
  }

  function calcInsertMathPrintFrac() {
    if (calcJustEvaluated) {
      calcInput = `${FRAC_OPEN}${FRAC_SEP}${FRAC_END}`;
      calcCursor = 1;
      calcJustEvaluated = false;
      calcHistIdx = -1;
      calcUpdateScreenDisplay();
      return;
    }
    const before = calcInput.slice(0, calcCursor);
    const after = calcInput.slice(calcCursor);
    let atomLen = 0;
    if (before.endsWith(')')) {
      let depth = 0;
      for (let i = before.length - 1; i >= 0; i--) {
        if (before[i] === ')') depth++;
        else if (before[i] === '(') {
          depth--;
          if (depth === 0) {
            let start = i;
            const fnMatch = before.slice(0, i).match(/(?:arccos|arcsin|arctan|cos|sin|tan|√)$/);
            if (fnMatch) start -= fnMatch[0].length;
            atomLen = before.length - start;
            break;
          }
        }
      }
    } else if (before.endsWith(FRAC_END)) {
      let depth = 0;
      for (let i = before.length - 1; i >= 0; i--) {
        if (before[i] === FRAC_END) depth++;
        else if (before[i] === FRAC_OPEN) {
          depth--;
          if (depth === 0) { atomLen = before.length - i; break; }
        }
      }
    } else if (before.endsWith(SQRT_END)) {
      let depth = 0;
      for (let i = before.length - 1; i >= 0; i--) {
        if (before[i] === SQRT_END) depth++;
        else if (before[i] === SQRT_OPEN) {
          depth--;
          if (depth === 0) { atomLen = before.length - i; break; }
        }
      }
    } else {
      const m = before.match(/(?:rép|[0-9,]+|[πx])(?:²)?$/);
      if (m) atomLen = m[0].length;
    }

    if (atomLen > 0) {
      const atom = before.slice(before.length - atomLen);
      const prefix = before.slice(0, before.length - atomLen);
      calcInput = `${prefix}${FRAC_OPEN}${atom}${FRAC_SEP}${FRAC_END}${after}`;
      calcCursor = prefix.length + 1 + atom.length + 1;
    } else {
      calcInput = `${before}${FRAC_OPEN}${FRAC_SEP}${FRAC_END}${after}`;
      calcCursor = before.length + 1;
    }
    calcHistIdx = -1;
    calcUpdateScreenDisplay();
  }

  function calcUpdateScreenDisplay() {
    const exprEl = document.getElementById('calcExpr');
    const resEl = document.getElementById('calcRes');
    const subEl = document.getElementById('calcSubnote');
    const modeEl = document.getElementById('calcModeBadge');
    const sciEl = document.getElementById('tiSciIndicator');
    const ansEl = document.getElementById('calcAnsBadge');

    calcCursor = Math.max(0, Math.min(calcInput.length, calcCursor));
    if (exprEl) {
      exprEl.innerHTML = renderCalcExprMathPrint(calcInput, calcCursor);
    }
    if (modeEl) modeEl.textContent = calcPreferDecimal ? 'DÉC' : 'MATH';
    if (sciEl) sciEl.classList.toggle('on', calcSciMode);
    if (ansEl) {
      const xPart = calcVarX !== null ? `x=${calcFormatNumberFr(calcVarX.val)}` : '';
      const opPart = calcSavedOp ? `op:${calcSavedOp}` : '';
      ansEl.textContent = [xPart, opPart].filter(Boolean).join(' • ');
    }
    updateCalcMiniPreview();
    if (!calcLastResult) return;

    if (calcLastResult.forceText) {
      if (resEl) resEl.innerHTML = calcLastResult.exactHtml;
      if (subEl) subEl.textContent = calcLastResult.customSubnote || '';
      return;
    }
    if (calcSciMode) {
      if (resEl) resEl.textContent = calcFormatSciFr(calcLastResult.rawAns.val);
      if (subEl) subEl.textContent = 'Notation scientifique (2nde + ) pour norm)';
    } else if (calcPreferDecimal) {
      if (resEl) resEl.textContent = calcFormatNumberFr(calcLastResult.rawAns.val);
      if (subEl) subEl.textContent = calcLastResult.hasDistinctExact ? `Exact : ${calcLastResult.exactPlain} (◄►)` : (calcLastResult.customSubnote || '');
    } else {
      if (resEl) resEl.innerHTML = calcLastResult.exactHtml;
      if (subEl) subEl.textContent = calcLastResult.customSubnote || calcLastResult.subnote || '';
    }
  }

  function calcInsertAtCursor(str, isOperator = false) {
    if (calcJustEvaluated) {
      if (isOperator) {
        calcInput = 'rép' + str;
        calcCursor = calcInput.length;
      } else {
        calcInput = str;
        calcCursor = str.length;
      }
      calcJustEvaluated = false;
    } else {
      calcInput = calcInput.slice(0, calcCursor) + str + calcInput.slice(calcCursor);
      calcCursor += str.length;
    }
    calcHistIdx = -1;
    calcUpdateScreenDisplay();
  }

  function calcDeleteAtCursor() {
    calcJustEvaluated = false;
    if (calcCursor <= 0) return;
    const prevCh = calcInput[calcCursor - 1];
    if (prevCh === FRAC_END) {
      const enc = findEnclosingFrac(calcInput, calcCursor - 1);
      if (enc && enc.sepIdx === enc.openIdx + 1 && enc.endIdx === enc.sepIdx + 1) {
        calcInput = calcInput.slice(0, enc.openIdx) + calcInput.slice(enc.endIdx + 1);
        calcCursor = enc.openIdx;
      } else {
        calcCursor -= 1;
      }
      calcUpdateScreenDisplay();
      return;
    }
    if (prevCh === FRAC_SEP) {
      const enc = findEnclosingFrac(calcInput, calcCursor);
      if (enc) {
        const num = calcInput.slice(enc.openIdx + 1, enc.sepIdx);
        const den = calcInput.slice(enc.sepIdx + 1, enc.endIdx);
        if (!den) {
          calcInput = calcInput.slice(0, enc.openIdx) + num + calcInput.slice(enc.endIdx + 1);
          calcCursor = enc.openIdx + num.length;
        } else {
          calcCursor = enc.sepIdx;
        }
        calcUpdateScreenDisplay();
        return;
      }
    }
    if (prevCh === FRAC_OPEN) {
      const f = findMatchingFrac(calcInput, calcCursor - 1);
      if (f) {
        const num = calcInput.slice(f.openIdx + 1, f.sepIdx);
        const den = calcInput.slice(f.sepIdx + 1, f.endIdx);
        calcInput = calcInput.slice(0, f.openIdx) + num + den + calcInput.slice(f.endIdx + 1);
        calcCursor = f.openIdx;
        calcUpdateScreenDisplay();
        return;
      }
    }
    if (prevCh === SQRT_END || prevCh === POW_END) {
      const openC = prevCh === SQRT_END ? SQRT_OPEN : POW_OPEN;
      const enc = findEnclosingPair(calcInput, calcCursor - 1, openC, prevCh);
      if (enc && enc.endIdx === enc.openIdx + 1) {
        calcInput = calcInput.slice(0, enc.openIdx) + calcInput.slice(enc.endIdx + 1);
        calcCursor = enc.openIdx;
      } else {
        calcCursor -= 1;
      }
      calcUpdateScreenDisplay();
      return;
    }
    if (prevCh === SQRT_OPEN || prevCh === POW_OPEN) {
      const closeC = prevCh === SQRT_OPEN ? SQRT_END : POW_END;
      const p = findMatchingPair(calcInput, calcCursor - 1, prevCh, closeC);
      if (p) {
        const inner = calcInput.slice(p.openIdx + 1, p.endIdx);
        calcInput = calcInput.slice(0, p.openIdx) + inner + calcInput.slice(p.endIdx + 1);
        calcCursor = p.openIdx;
        calcUpdateScreenDisplay();
        return;
      }
    }
    const before = calcInput.slice(0, calcCursor);
    const after = calcInput.slice(calcCursor);
    const multiTokens = ['arccos(', 'arcsin(', 'arctan(', ' ⊢ ', '×10^', 'cos(', 'sin(', 'tan(', 'rép', 'ˣ√(', '√('];
    for (const tok of multiTokens) {
      if (before.endsWith(tok)) {
        calcInput = before.slice(0, -tok.length) + after;
        calcCursor -= tok.length;
        calcUpdateScreenDisplay();
        return;
      }
    }
    calcInput = before.slice(0, -1) + after;
    calcCursor -= 1;
    calcUpdateScreenDisplay();
  }

  function calcArrow(dir) {
    if (dir === 'left') {
      calcJustEvaluated = false;
      calcCursor = Math.max(0, calcCursor - 1);
      calcUpdateScreenDisplay();
    } else if (dir === 'right') {
      calcJustEvaluated = false;
      calcCursor = Math.min(calcInput.length, calcCursor + 1);
      calcUpdateScreenDisplay();
    } else if (dir === 'up') {
      const encUp = findEnclosingFrac(calcInput, calcCursor);
      if (encUp && calcCursor > encUp.sepIdx) {
        calcJustEvaluated = false;
        calcCursor = encUp.sepIdx;
        calcUpdateScreenDisplay();
        return;
      }
      if (!calcHist.length) return;
      calcHistIdx = Math.min(calcHist.length - 1, calcHistIdx + 1);
      calcInput = calcHist[calcHistIdx].expr;
      calcCursor = calcInput.length;
      calcJustEvaluated = false;
      calcUpdateScreenDisplay();
    } else if (dir === 'down') {
      const encPow = findEnclosingPair(calcInput, calcCursor, POW_OPEN, POW_END);
      if (encPow) {
        calcJustEvaluated = false;
        calcCursor = encPow.endIdx + 1;
        calcUpdateScreenDisplay();
        return;
      }
      const encDown = findEnclosingFrac(calcInput, calcCursor);
      if (encDown && calcCursor <= encDown.sepIdx) {
        calcJustEvaluated = false;
        calcCursor = encDown.endIdx;
        calcUpdateScreenDisplay();
        return;
      }
      if (calcHistIdx <= 0) {
        calcHistIdx = -1;
        calcInput = '';
        calcCursor = 0;
      } else {
        calcHistIdx--;
        calcInput = calcHist[calcHistIdx].expr;
        calcCursor = calcInput.length;
      }
      calcJustEvaluated = false;
      calcUpdateScreenDisplay();
    }
  }

  function calcClearLine() {
    calcInput = '';
    calcCursor = 0;
    calcLastResult = null;
    calcJustEvaluated = false;
    calcHistIdx = -1;
    const resEl = document.getElementById('calcRes');
    const subEl = document.getElementById('calcSubnote');
    if (resEl) resEl.textContent = '0';
    if (subEl) subEl.textContent = '';
    calcUpdateScreenDisplay();
  }

  function calcFullReset() {
    calcVarX = null;
    calcSavedOp = '';
    calcLastAns = { kind: 'frac', n: 0n, d: 1n, val: 0 };
    calcHist = [];
    calcSciMode = false;
    calcPreferDecimal = false;
    calcKeyTrail = [];
    const tr = document.getElementById('tiKeyTrail');
    if (tr) tr.innerHTML = '<span class="ti-keytrail-empty">Mémoire réinitialisée</span>';
    calcClearLine();
    const subEl = document.getElementById('calcSubnote');
    if (subEl) subEl.textContent = 'Mémoire & variables effacées';
  }

  function calcPushHistory(exprLabel, resPlain) {
    calcHist.unshift({ expr: exprLabel, resPlain });
    calcHist = calcHist.slice(0, 12);
    calcHistIdx = -1;
    if (calcHistOpen) renderCalcHistoryDrawer();
  }

  function calcEval() {
    const expr = calcInput.trim();
    if (!expr) return;
    const resEl = document.getElementById('calcRes');
    const subEl = document.getElementById('calcSubnote');

    try {
      // Cas 0 : Mode Vérif d'égalité (ex : 3²+4² = 5² → ✅ VRAI / ❌ FAUX)
      if (expr.includes('=')) {
        const sides = expr.split('=');
        if (sides.length !== 2 || !sides[0].trim() || !sides[1].trim()) throw new Error('Syntaxe A = B');
        const leftObj = calcEvaluateAst(sides[0]);
        const rightObj = calcEvaluateAst(sides[1]);
        const isEqual = (leftObj.kind === 'frac' && rightObj.kind === 'frac')
          ? (leftObj.n * rightObj.d === rightObj.n * leftObj.d)
          : (Math.abs(leftObj.val - rightObj.val) < 1e-9);
        const lStr = calcBuildDisplayFromResult(leftObj, sides[0]).exactPlain;
        const rStr = calcBuildDisplayFromResult(rightObj, sides[1]).exactPlain;
        const badge = isEqual ? '✅ VRAI' : '❌ FAUX';
        const sub = isEqual ? `Égalité vérifiée : ${lStr} = ${rStr}` : `Différent : ${lStr} ≠ ${rStr}`;
        calcLastAns = isEqual ? calcMakeFrac(1n, 1n) : calcMakeFrac(0n, 1n);
        calcLastResult = {
          exactHtml: `<span style="color:${isEqual ? '#15803d' : '#b91c1c'};">${badge}</span>`,
          decText: badge, exactPlain: badge, hasDistinctExact: false,
          customSubnote: sub, forceText: true, rawAns: calcLastAns
        };
        calcJustEvaluated = true;
        calcPushHistory(expr, badge);
        calcUpdateScreenDisplay();
        return;
      }

      // Cas 0b : PGCD(a;b;...) et PPCM(a;b;...)
      const mArith = expr.match(/^(PGCD|PPCM)\s*\(([^()]+)\)?$/i);
      if (mArith) {
        const fnName = mArith[1].toUpperCase();
        const rawArgs = mArith[2].split(';').map(s => s.trim()).filter(Boolean);
        if (rawArgs.length < 2) throw new Error(`Syntaxe ${fnName}(a;b)`);
        const bigInts = rawArgs.map(arg => {
          const obj = calcEvaluateAst(arg);
          if (obj.kind !== 'frac' || obj.d !== 1n) throw new Error('Entiers requis');
          const v = obj.n < 0n ? -obj.n : obj.n;
          if (v === 0n) throw new Error('Entiers > 0');
          return v;
        });
        let resBig = bigInts[0];
        for (let i = 1; i < bigInts.length; i++) {
          const g = calcBigGcd(resBig, bigInts[i]);
          resBig = fnName === 'PGCD' ? g : (resBig / g) * bigInts[i];
        }
        const resStr = calcFormatBigInt(resBig);
        const argsDisp = bigInts.map(calcFormatBigInt).join(' ; ');
        calcLastAns = calcMakeFrac(resBig, 1n);
        calcLastResult = {
          exactHtml: safeEsc(resStr), decText: resStr, exactPlain: resStr,
          hasDistinctExact: false,
          customSubnote: `${fnName}(${argsDisp}) = ${resStr}`,
          forceText: true, rawAns: calcLastAns
        };
        calcJustEvaluated = true;
        calcPushHistory(`${fnName}(${argsDisp})`, resStr);
        calcUpdateScreenDisplay();
        return;
      }

      // Cas 1 : Division euclidienne TI (a ⊢ b)
      if (expr.includes('⊢')) {
        const parts = expr.split('⊢');
        if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) throw new Error('Syntaxe a ⊢ b');
        const aObj = calcEvaluateAst(parts[0]);
        const bObj = calcEvaluateAst(parts[1]);
        if (aObj.kind !== 'frac' || aObj.d !== 1n || bObj.kind !== 'frac' || bObj.d !== 1n) throw new Error('Entiers requis');
        if (bObj.n <= 0n) throw new Error('Diviseur > 0');
        const a = aObj.n, b = bObj.n;
        let q = a / b, r = a % b;
        if (r < 0n) { r += b; q -= 1n; }
        const qStr = calcFormatBigInt(q), rStr = calcFormatBigInt(r);
        const disp = `Q=${qStr} ; R=${rStr}`;
        const eqCheck = `${calcFormatBigInt(a)} = ${calcFormatBigInt(b)} × ${qStr} + ${rStr}`;
        calcLastAns = calcMakeFrac(q, 1n);
        calcLastResult = {
          exactHtml: safeEsc(disp), decText: disp, exactPlain: disp,
          hasDistinctExact: false, customSubnote: eqCheck, forceText: true, rawAns: calcLastAns
        };
        calcJustEvaluated = true;
        calcPushHistory(expr, disp);
        calcUpdateScreenDisplay();
        return;
      }

      // Cas 2 : Série statistique séparée par ';' (ex : 12;15;18;9)
      if (expr.includes(';')) {
        calcComputeStatsList(expr);
        return;
      }

      const resObj = calcEvaluateAst(expr);
      const built = calcBuildDisplayFromResult(resObj, expr);
      calcLastAns = built.rawAns;
      calcLastResult = built;
      calcJustEvaluated = true;
      calcPushHistory(expr, calcPreferDecimal ? built.decText : built.exactPlain);
      calcUpdateScreenDisplay();
    } catch (e) {
      calcLastResult = null;
      if (resEl) resEl.textContent = 'Erreur';
      if (subEl) subEl.textContent = e && e.message ? e.message : 'Vérifie la syntaxe';
    }
  }

  function calcComputeStatsList(expr) {
    const parts = expr.split(';').map(p => p.trim()).filter(Boolean);
    if (parts.length < 2) throw new Error('Ex: 12;15;18;9');
    const vals = parts.map(p => calcEvaluateAst(p).val).sort((a, b) => a - b);
    const sum = vals.reduce((s, v) => s + v, 0);
    const mean = sum / vals.length;
    const mid = Math.floor(vals.length / 2);
    const med = (vals.length % 2 === 1) ? vals[mid] : (vals[mid - 1] + vals[mid]) / 2;
    const range = vals[vals.length - 1] - vals[0];
    const disp = `Moy=${calcFormatNumberFr(mean)} ; Méd=${calcFormatNumberFr(med)}`;
    calcLastAns = calcNumObj(mean);
    calcLastResult = {
      exactHtml: `<span style="font-size:0.78em;">${safeEsc(disp)}</span>`,
      decText: disp, exactPlain: disp, forceText: true,
      customSubnote: `n=${vals.length} • Étendue = ${calcFormatNumberFr(range)}`,
      rawAns: calcLastAns
    };
    calcJustEvaluated = true;
    calcPushHistory(expr, disp);
    calcUpdateScreenDisplay();
  }

  function calcPrimeFactor() {
    const resEl = document.getElementById('calcRes');
    const subEl = document.getElementById('calcSubnote');
    try {
      const targetObj = calcInput.trim() ? calcEvaluateAst(calcInput) : calcLastAns;
      if (targetObj.kind !== 'frac' || targetObj.d !== 1n) throw new Error('Entier ≥ 2 requis');
      const nBig = targetObj.n;
      if (nBig < 2n || nBig > 1000000000000n) throw new Error('Entier entre 2 et 10¹²');
      let n = Number(nBig);
      const factors = [];
      for (let p = 2; p * p <= n; p++) {
        if (n % p === 0) {
          let exp = 0;
          while (n % p === 0) { n = Math.floor(n / p); exp++; }
          factors.push({ p, exp });
        }
      }
      if (n > 1) factors.push({ p: n, exp: 1 });
      const isPrime = factors.length === 1 && factors[0].exp === 1;
      const factorStr = factors.map(f => f.exp > 1 ? `${f.p}${calcToSuperscript(f.exp)}` : String(f.p)).join('×');
      const disp = isPrime ? `${calcFormatBigInt(nBig)} (premier)` : factorStr;

      calcLastAns = calcMakeFrac(nBig, 1n);
      calcLastResult = {
        exactHtml: safeEsc(disp), decText: disp, exactPlain: disp, forceText: true,
        customSubnote: isPrime ? 'Nombre premier !' : `${calcFormatBigInt(nBig)} = ${factorStr}`,
        rawAns: calcLastAns
      };
      calcJustEvaluated = true;
      calcPushHistory(`►décomp(${calcFormatBigInt(nBig)})`, disp);
      calcUpdateScreenDisplay();
    } catch (e) {
      if (resEl) resEl.textContent = 'Erreur';
      if (subEl) subEl.textContent = e && e.message ? e.message : 'Entier ≥ 2 requis';
    }
  }

  function calcEvalFxTable() {
    const resEl = document.getElementById('calcRes');
    const subEl = document.getElementById('calcSubnote');
    const expr = calcInput.trim();
    if (!expr || !expr.includes('x')) {
      if (subEl) subEl.textContent = 'Tape une expression en x (ex: 3x+2) puis f(x)';
      return;
    }
    try {
      const pts = [0, 1, 2, 3].map(xv => {
        const r = calcEvaluateAst(expr, calcMakeFrac(BigInt(xv), 1n));
        return `f(${xv})=${calcFormatNumberFr(r.val)}`;
      });
      const line1 = pts.slice(0, 2).join(' ; ');
      const line2 = pts.slice(2).join(' ; ');
      calcLastResult = {
        exactHtml: `<span style="font-size:0.68em;">${safeEsc(line1)}</span>`,
        decText: line1, exactPlain: line1, forceText: true,
        customSubnote: line2,
        rawAns: calcLastAns
      };
      calcJustEvaluated = true;
      calcUpdateScreenDisplay();
    } catch (e) {
      if (resEl) resEl.textContent = 'Erreur';
      if (subEl) subEl.textContent = 'Ex: 2x+5 puis f(x)';
    }
  }

  /* ---------- GESTIONNAIRE UNIFIÉ DES TOUCHES TI-COLLÈGE PLUS ---------- */
  function calcKey(id) {
    const is2nd = calc2ndMode;
    setCalc2nd(false);

    // Chiffres & ponctuation
    if (/^[0-9]$/.test(id)) {
      if (id === '0' && is2nd) {
        pushCalcKeyTrail('réinit', 'num');
        calcFullReset();
        return;
      }
      pushCalcKeyTrail(id, 'num');
      calcInsertAtCursor(id, false);
      return;
    }

    switch (id) {
      case 'comma':
        if (is2nd) { pushCalcKeyTrail(';', 'num'); calcInsertAtCursor(';', false); }
        else       { pushCalcKeyTrail(',', 'num'); calcInsertAtCursor(',', false); }
        return;
      case 'neg':
        if (is2nd) { pushCalcKeyTrail('rép', 'num'); calcInsertAtCursor('rép', false); }
        else       { pushCalcKeyTrail('(−)', 'num'); calcInsertAtCursor('−', false); }
        return;
      case 'add':
        pushCalcKeyTrail('+', 'op');
        calcInsertAtCursor('+', true);
        return;
      case 'sub':
        pushCalcKeyTrail('−', 'op');
        calcInsertAtCursor('−', true);
        return;
      case 'mul':
        pushCalcKeyTrail('×', 'op');
        calcInsertAtCursor('×', true);
        return;
      case 'div':
        if (is2nd) { pushCalcKeyTrail('⊢', 'op'); calcInsertAtCursor(' ⊢ ', true); }
        else       { pushCalcKeyTrail('÷', 'op'); calcInsertAtCursor('÷', true); }
        return;
      case 'enter':
        pushCalcKeyTrail('entrer', 'op');
        calcEval();
        return;
      case 'sd':
        pushCalcKeyTrail('◄►', 'op');
        calcSciMode = false;
        calcPreferDecimal = !calcPreferDecimal;
        if (calcLastResult) calcLastResult.forceText = false;
        calcUpdateScreenDisplay();
        return;
      case 'nd':
        if (is2nd) {
          pushCalcKeyTrail('f◄►d', 'teal');
          calcSciMode = false;
          calcPreferDecimal = !calcPreferDecimal;
          if (calcLastResult) calcLastResult.forceText = false;
          calcUpdateScreenDisplay();
        } else {
          pushCalcKeyTrail('n/d', 'teal');
          calcInsertMathPrintFrac();
        }
        return;
      case 'sq':
        if (is2nd) { pushCalcKeyTrail('√', 'teal'); calcInsertMathPrintSqrt(); }
        else       { pushCalcKeyTrail('x²', 'teal'); calcInsertAtCursor('²', true); }
        return;
      case 'pow':
        if (is2nd) { pushCalcKeyTrail('ˣ√', 'teal'); calcInsertAtCursor('ˣ√(', true); }
        else       { pushCalcKeyTrail('xⁿ', 'teal'); calcInsertMathPrintPow(''); }
        return;
      case 'pow10':
        if (is2nd) { pushCalcKeyTrail('1/x', 'teal'); calcInsertAtCursor('^(−1)', true); }
        else       { pushCalcKeyTrail('×10ⁿ', 'teal'); calcInsertMathPrintPow('×10'); }
        return;
      case 'pct':
        if (is2nd) {
          pushCalcKeyTrail('►%', 'teal');
          const target = calcLastResult ? calcLastResult.rawAns.val : calcLastAns.val;
          const pctStr = `${calcFormatNumberFr(target * 100)} %`;
          calcLastResult = {
            exactHtml: safeEsc(pctStr), decText: pctStr, exactPlain: pctStr, forceText: true,
            customSubnote: `${calcFormatNumberFr(target)} × 100 %`, rawAns: calcLastAns
          };
          calcUpdateScreenDisplay();
        } else {
          pushCalcKeyTrail('%', 'teal');
          calcInsertAtCursor('%', true);
        }
        return;
      case 'lparen':
        if (is2nd) {
          pushCalcKeyTrail('►a·10ⁿ', 'teal');
          calcSciMode = true;
          if (!calcLastResult && calcInput.trim()) calcEval();
          else calcUpdateScreenDisplay();
        } else {
          pushCalcKeyTrail('(', 'teal');
          calcInsertAtCursor('(', false);
        }
        return;
      case 'rparen':
        if (is2nd) {
          pushCalcKeyTrail('►norm', 'teal');
          calcSciMode = false;
          calcUpdateScreenDisplay();
        } else {
          pushCalcKeyTrail(')', 'teal');
          calcInsertAtCursor(')', false);
        }
        return;
      case 'pi':
        pushCalcKeyTrail('π', 'num');
        calcInsertAtCursor('π', false);
        return;
      case 'sin':
        pushCalcKeyTrail(is2nd ? 'arcsin' : 'sin', 'num');
        calcInsertAtCursor(is2nd ? 'arcsin(' : 'sin(', false);
        return;
      case 'cos':
        pushCalcKeyTrail(is2nd ? 'arccos' : 'cos', 'num');
        calcInsertAtCursor(is2nd ? 'arccos(' : 'cos(', false);
        return;
      case 'tan':
        pushCalcKeyTrail(is2nd ? 'arctan' : 'tan', 'num');
        calcInsertAtCursor(is2nd ? 'arctan(' : 'tan(', false);
        return;
      case 'simp':
        if (is2nd) {
          pushCalcKeyTrail('►décomp', 'teal');
          calcPrimeFactor();
        } else {
          pushCalcKeyTrail('►simp', 'teal');
          calcSciMode = false;
          calcPreferDecimal = false;
          if (calcInput.trim()) calcEval();
          else calcUpdateScreenDisplay();
        }
        return;
      case 'suppr':
        pushCalcKeyTrail('suppr', 'teal');
        calcDeleteAtCursor();
        return;
      case 'annul':
        pushCalcKeyTrail('annul', 'teal');
        calcClearLine();
        return;
      case 'on':
        if (is2nd) {
          pushCalcKeyTrail('off', 'teal');
          toggleCalc(false);
        } else {
          pushCalcKeyTrail('on', 'teal');
          calcClearLine();
        }
        return;
      case 'mode':
        if (is2nd) {
          pushCalcKeyTrail('quitter', 'teal');
          calcSciMode = false;
          calcPreferDecimal = false;
          calcUpdateScreenDisplay();
        } else {
          pushCalcKeyTrail('mode', 'teal');
          calcPreferDecimal = !calcPreferDecimal;
          calcUpdateScreenDisplay();
        }
        return;
      case 'var':
        if (is2nd) {
          pushCalcKeyTrail('eff var', 'teal');
          calcVarX = null;
          const subEl = document.getElementById('calcSubnote');
          if (subEl) subEl.textContent = 'Variable x effacée';
          calcUpdateScreenDisplay();
        } else {
          pushCalcKeyTrail('x', 'teal');
          calcInsertAtCursor('x', false);
        }
        return;
      case 'sto':
        if (is2nd) {
          pushCalcKeyTrail('rap var', 'teal');
          if (calcVarX !== null) {
            calcInsertAtCursor(calcFormatNumberFr(calcVarX.val).replace(/\s+/g, ''), false);
          } else {
            const subEl = document.getElementById('calcSubnote');
            if (subEl) subEl.textContent = 'Aucune variable x stockée';
          }
        } else {
          pushCalcKeyTrail('sto►', 'teal');
          try {
            const v = calcInput.trim() ? calcEvaluateAst(calcInput) : calcLastAns;
            calcVarX = v.kind === 'frac' ? v : calcNumObj(v.val);
            calcLastAns = calcVarX;
            const vStr = calcFormatNumberFr(calcVarX.val);
            calcLastResult = {
              exactHtml: safeEsc(`x = ${vStr}`), decText: `x = ${vStr}`, exactPlain: vStr,
              forceText: true, customSubnote: 'Valeur stockée dans x', rawAns: calcVarX
            };
            calcJustEvaluated = true;
            calcUpdateScreenDisplay();
          } catch (e) {
            const subEl = document.getElementById('calcSubnote');
            if (subEl) subEl.textContent = 'Tape un nombre puis sto►';
          }
        }
        return;
      case 'op':
        if (is2nd) {
          pushCalcKeyTrail('déf op', 'teal');
          const txt = calcInput.trim();
          if (txt && /^[+−×÷^]/.test(txt)) {
            calcSavedOp = txt;
            calcClearLine();
            const subEl = document.getElementById('calcSubnote');
            if (subEl) subEl.textContent = `Opérateur mémorisé : ${calcSavedOp}`;
          } else {
            const subEl = document.getElementById('calcSubnote');
            if (subEl) subEl.textContent = 'Tape ex: ×1,2 puis 2nde + op';
          }
        } else {
          pushCalcKeyTrail('op', 'teal');
          if (calcSavedOp) {
            calcInsertAtCursor(calcSavedOp, true);
            calcEval();
          } else {
            const subEl = document.getElementById('calcSubnote');
            if (subEl) subEl.textContent = 'Définis un opérateur avec 2nde + op';
          }
        }
        return;
      case 'stats':
        pushCalcKeyTrail(is2nd ? 'stats calc' : 'stats', 'teal');
        if (calcInput.includes(';')) {
          try { calcComputeStatsList(calcInput); } catch (e) {
            const subEl = document.getElementById('calcSubnote');
            if (subEl) subEl.textContent = e.message;
          }
        } else {
          const subEl = document.getElementById('calcSubnote');
          if (subEl) subEl.textContent = 'Tape ex: 12;15;18;9 (2nde+, pour ;) puis stats';
        }
        return;
      case 'fx':
        pushCalcKeyTrail(is2nd ? 'expr' : 'f(x)', 'teal');
        calcEvalFxTable();
        return;
      case 'pgcd':
        pushCalcKeyTrail('PGCD', 'teal');
        calcInsertAtCursor('PGCD(', false);
        return;
      case 'ppcm':
        pushCalcKeyTrail('PPCM', 'teal');
        calcInsertAtCursor('PPCM(', false);
        return;
      case 'eqcheck':
        pushCalcKeyTrail('=', 'op');
        calcInsertAtCursor(' = ', true);
        return;
      case 'maths':
        pushCalcKeyTrail(is2nd ? 'système' : 'maths', 'teal');
        calcSciMode = !calcSciMode;
        calcUpdateScreenDisplay();
        return;
    }
  }

  /* ---------- CLAVIER PHYSIQUE QUAND LA CALCULATRICE EST OUVERTE ---------- */
  document.addEventListener('keydown', (e) => {
    const widget = document.getElementById('calcWidget');
    if (!widget || !widget.classList.contains('open') || widget.classList.contains('minimized')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) return;
    if (document.querySelector('.modal-overlay.open, .flash-overlay.open, .groups-fs-overlay.open')) return;
    const exKeypad = document.getElementById('keypad-drawer');
    if (exKeypad && !exKeypad.classList.contains('hidden')) return;

    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); calcKey(e.key); }
    else if (e.key === ',' || e.key === '.') { e.preventDefault(); calcKey('comma'); }
    else if (e.key === ';') { e.preventDefault(); setCalc2nd(true); calcKey('comma'); }
    else if (e.key === '+') { e.preventDefault(); calcKey('add'); }
    else if (e.key === '-') { e.preventDefault(); calcKey('sub'); }
    else if (e.key === '*') { e.preventDefault(); calcKey('mul'); }
    else if (e.key === '/') { e.preventDefault(); calcKey('div'); }
    else if (e.key === '(') { e.preventDefault(); calcKey('lparen'); }
    else if (e.key === ')') { e.preventDefault(); calcKey('rparen'); }
    else if (e.key === '^') { e.preventDefault(); calcKey('pow'); }
    else if (e.key === '%') { e.preventDefault(); calcKey('pct'); }
    else if (e.key === 'x' || e.key === 'X') { e.preventDefault(); calcKey('var'); }
    else if (e.key === 'p' || e.key === 'P') { e.preventDefault(); calcKey('pi'); }
    else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); setCalc2nd(true); calcKey('sq'); }
    else if (e.key === 's' || e.key === 'S') { e.preventDefault(); calcKey('sd'); }
    else if (e.key === 'Backspace') { e.preventDefault(); calcKey('suppr'); }
    else if (e.key === 'Delete') { e.preventDefault(); calcKey('annul'); }
    else if (e.key === 'Enter') { e.preventDefault(); calcKey('enter'); }
    else if (e.key === '=') { e.preventDefault(); if (e.shiftKey) calcKey('eqcheck'); else calcKey('enter'); }
    else if (e.key === 'ArrowLeft')  { e.preventDefault(); calcArrow('left'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); calcArrow('right'); }
    else if (e.key === 'ArrowUp')    { e.preventDefault(); calcArrow('up'); }
    else if (e.key === 'ArrowDown')  { e.preventDefault(); calcArrow('down'); }
    else if (e.key === 'Escape') { e.preventDefault(); toggleCalc(false); }
  });

  let calcWidgetInitialized = false;
  function initCalcDragAndResize() {
    if (calcWidgetInitialized) return;
    const widget = document.getElementById('calcWidget');
    const handle = document.getElementById('calcDragHandle');
    const resizeHandle = document.getElementById('calcResizeHandle');
    if (!widget) return;

    loadSavedCalcScale();
    try {
      const savedBrand = localStorage.getItem(CALC_BRAND_KEY);
      if (savedBrand === 'casio' || savedBrand === 'ti') applyCalcBrandUI(savedBrand, false);
      if (localStorage.getItem(CALC_BIGLCD_KEY) === '1') toggleCalcBigLcd(true);
    } catch (e) {}

    if (handle) {
      let dragging = false, offsetX = 0, offsetY = 0;
      handle.addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        dragging = true;
        const rect = widget.getBoundingClientRect();
        offsetX = e.clientX - rect.left; offsetY = e.clientY - rect.top;
        widget.style.right = 'auto'; widget.style.bottom = 'auto';
        widget.style.left = rect.left + 'px'; widget.style.top = rect.top + 'px';
        handle.setPointerCapture(e.pointerId);
      });
      handle.addEventListener('pointermove', e => {
        if (!dragging) return;
        widget.style.left = Math.max(0, Math.min(window.innerWidth - widget.offsetWidth, e.clientX - offsetX)) + 'px';
        widget.style.top = Math.max(0, Math.min(window.innerHeight - widget.offsetHeight, e.clientY - offsetY)) + 'px';
      });
      handle.addEventListener('pointerup', () => { dragging = false; });
    }

    if (resizeHandle) {
      let resizing = false, startX = 0, startY = 0, startW = 0;
      resizeHandle.addEventListener('pointerdown', e => {
        e.preventDefault();
        e.stopPropagation();
        resizing = true;
        const rect = widget.getBoundingClientRect();
        startX = e.clientX;
        startY = e.clientY;
        startW = rect.width;
        widget.style.right = 'auto'; widget.style.bottom = 'auto';
        widget.style.left = rect.left + 'px'; widget.style.top = rect.top + 'px';
        resizeHandle.setPointerCapture(e.pointerId);
      });
      resizeHandle.addEventListener('pointermove', e => {
        if (!resizing) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        const delta = Math.abs(dx) > Math.abs(dy * 0.55) ? dx : dy * 0.55;
        const nextScale = (startW + delta) / 340;
        applyCalcScale(nextScale, false);
      });
      resizeHandle.addEventListener('pointerup', () => {
        if (!resizing) return;
        resizing = false;
        applyCalcScale(calcScale, true);
      });
    }
    calcWidgetInitialized = true;
  }

  function ensureCalcWidgetMounted() {
    if (!document.getElementById('calcWidget')) {
      const wrap = document.createElement('div');
      wrap.innerHTML = CALC_WIDGET_TEMPLATE;
      const el = wrap.firstElementChild;
      if (el) document.body.appendChild(el);
    }
    const memoBtn = document.getElementById('btnCalcMemoGuide');
    if (memoBtn) {
      memoBtn.style.display = (typeof window.openCalcGuideModal === 'function') ? 'inline-flex' : 'none';
    }
    initCalcDragAndResize();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureCalcWidgetMounted);
  } else {
    ensureCalcWidgetMounted();
  }

  /* ---------- API PUBLIQUE EXPOSÉE SUR WINDOW ---------- */
  window.toggleCalc = toggleCalc;
  window.adjustCalcScale = adjustCalcScale;
  window.cycleCalcScalePreset = cycleCalcScalePreset;
  window.toggleCalcKeyTrail = toggleCalcKeyTrail;
  window.calcToggle2nd = calcToggle2nd;
  window.calcKey = calcKey;
  window.calcArrow = calcArrow;
  window.calcSetCursor = calcSetCursor;
  window.toggleCalcBrand = toggleCalcBrand;
  window.toggleCalcBigLcd = toggleCalcBigLcd;
  window.toggleCalcMinimize = toggleCalcMinimize;
  window.toggleCalcHistory = toggleCalcHistory;
  window.useCalcHistoryItem = useCalcHistoryItem;
  window.clearCalcHistory = clearCalcHistory;
  window.copyCalcResult = copyCalcResult;
  window.copyCalcKeyTrail = copyCalcKeyTrail;
  window.ensureCalcWidgetMounted = ensureCalcWidgetMounted;
})();
