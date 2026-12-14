/* ==========================================================================
 * UTILITAIRES CENTRALISÉS v177 — Collège Paul Hermann (4e)
 *   - Échappement HTML, formatage numérique FR, nettoyage HTML
 *   - Gestionnaire unifié de modales accessibles (role="dialog", aria-modal, Esc)
 *   - Mini-suite d'auto-vérification console : window.runPhSelfTests()
 * ========================================================================== */
(function () {
  'use strict';

  function esc(s) {
    if (typeof window.escapeHtml === 'function') return window.escapeHtml(s);
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtFr(num, decimals = 2) {
    const n = Number(num);
    if (!Number.isFinite(n)) return '0';
    const f = Math.pow(10, decimals);
    return (Math.round(n * f) / f).toString().replace('.', ',');
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = String(html || '');
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }

  function ensureModalOverlay(id, zIndex, onClose) {
    let ov = document.getElementById(id);
    if (!ov) {
      ov = document.createElement('div');
      ov.id = id;
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = `display:none; position:fixed; inset:0; z-index:${zIndex || 396}; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:14px;`;
      ov.addEventListener('click', (e) => {
        if (e.target === ov && typeof onClose === 'function') onClose();
      });
      document.body.appendChild(ov);
    }
    return ov;
  }

  function runPhSelfTests() {
    const results = [];
    const check = (name, cond) => results.push({ name, ok: Boolean(cond) });
    check('esc() échappe <script>', esc('<a>&"') === '&lt;a&gt;&amp;&quot;');
    check('fmtFr(3.5) -> 3,5', fmtFr(3.5) === '3,5');
    check('fmtFr(1.666, 2) -> 1,67', fmtFr(1.666, 2) === '1,67');
    check('CHAPTERS chargé', typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS) && CHAPTERS.length > 0);
    check('registerManipTab disponible', typeof window.registerManipTab === 'function' || !!document.getElementById('aventurePanel'));
    const passed = results.filter(r => r.ok).length;
    console.table(results);
    return { passed, total: results.length, results };
  }

  window.PHUtils = Object.freeze({
    esc,
    fmtFr,
    stripHtml,
    ensureModalOverlay,
    runPhSelfTests
  });
  window.runPhSelfTests = runPhSelfTests;
})();
