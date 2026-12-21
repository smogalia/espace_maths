/* ==========================================================================
 * 📤 EXPORTATEUR QCM PRONOTE & ÉLÉA / MOODLE XML + GIFT (PROF UNIQUEMENT — v298 / v300)
 * Chargé uniquement sur index.html (zéro poids sur eleves.html)
 *   • Génère 5 à 30 QCM aléatoires (4 choix distincts + feedback détaillé) depuis
 *     la banque de questions 4e (`generateDuelQuestion`) & `CHAPTERS` / `AUTOMATISMES_BANK`
 *   • Export direct `.xml` (Moodle XML — importable dans Pronote QCM et Éléa / Moodle)
 *     et `.txt` (format GIFT — compatible Moodle / Éléa / Quizinière)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function stripToPlain(html) {
    return String(html || '')
      .replace(/<span[^>]*class="num"[^>]*>(.*?)<\/span>\s*<span[^>]*class="den"[^>]*>(.*?)<\/span>/gi, '($1)/($2)')
      .replace(/<sup>([^<]+)<\/sup>/gi, '^$1')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&times;/g, '×')
      .replace(/&divide;/g, '÷')
      .replace(/&minus;/g, '−')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cdataSafe(html) {
    return String(html || '').replace(/\]\]>/g, ']]]]><![CDATA[>');
  }

  function giftEsc(str) {
    return stripToPlain(str).replace(/([~=#{}:\n])/g, '\\$1');
  }

  const FALLBACK_THEMES = [
    { id: 'mix', label: '🔀 Mix 4e (Tous les thèmes)' },
    { id: 'relatifs', label: '± Nombres relatifs' },
    { id: 'fractions', label: '🍰 Fractions' },
    { id: 'pythagore', label: '📐 Pythagore' },
    { id: 'thales', label: '🔺 Thalès' },
    { id: 'cosinus', label: '📏 Cosinus' },
    { id: 'puissances', label: '🔟 Puissances de 10' },
    { id: 'litteral', label: '🔤 Calcul littéral' },
    { id: 'equations', label: '⚖️ Équations' },
    { id: 'prop', label: '📊 Proportionnalité & %' },
    { id: 'vitesses', label: '🚗 Vitesses & Grandeurs composées' },
    { id: 'stats', label: '📈 Statistiques' },
    { id: 'probas', label: '🎲 Probabilités' },
    { id: 'volumes', label: '🧊 Espace & Volumes' },
    { id: 'transformations', label: '🔄 Transformations' },
    { id: 'arithmetique', label: '🔢 Arithmétique' },
    { id: 'triangles_egaux', label: '🧩 Triangles égaux' },
    { id: 'milieux_cercle', label: '⭕ Milieux & Cercle circonscrit' },
    { id: 'fonctions', label: '📈 Notion de fonction' },
    { id: 'scratch', label: '🐱 Scratch' }
  ];
  function getThemesList() {
    return (typeof DUEL_THEMES !== 'undefined' && Array.isArray(DUEL_THEMES) && DUEL_THEMES.length) ? DUEL_THEMES : FALLBACK_THEMES;
  }

  const st = {
    theme: 'mix',
    count: 10,
    catName: 'Maths4e_PaulHermann',
    mathFmt: 'pronote_html', // 'pronote_html' (inline CSS autonome) | 'moodle_latex' (\(\frac{a}{b}\))
    shuffleAns: true,
    items: []
  };

  function formatHtmlForXmlExport(html) {
    let s = String(html || '');
    if (st.mathFmt === 'moodle_latex') {
      s = s.replace(/<span[^>]*class="frac"[^>]*>\s*<span[^>]*class="num"[^>]*>([\s\S]*?)<\/span>\s*<span[^>]*class="den"[^>]*>([\s\S]*?)<\/span>\s*<\/span>/gi,
        (_, n, d) => `\\(\\frac{${stripToPlain(n)}}{${stripToPlain(d)}}\\)`);
      s = s.replace(/√\s*(\d+)/g, '\\(\\sqrt{$1}\\)');
      return s;
    }
    // Mode Pronote / HTML autonome : remplace .frac par des styles inline autonomes (zéro dépendance CSS externe !)
    s = s.replace(/<span[^>]*class="frac"[^>]*>\s*<span[^>]*class="num"[^>]*>([\s\S]*?)<\/span>\s*<span[^>]*class="den"[^>]*>([\s\S]*?)<\/span>\s*<\/span>/gi,
      (_, n, d) => `<span style="display:inline-block;vertical-align:middle;text-align:center;margin:0 2px;line-height:1.1;"><span style="display:block;border-bottom:1px solid currentColor;padding:0 3px;">${n}</span><span style="display:block;padding:0 3px;">${d}</span></span>`);
    return s;
  }

  function buildQuestions() {
    const out = [];
    const seen = new Set();
    const target = Math.max(5, Math.min(30, Number(st.count) || 10));
    let guard = 0;

    while (out.length < target && guard < target * 14) {
      guard++;
      let raw = null;
      try {
        if (typeof window.generateDuelQuestion === 'function') {
          raw = window.generateDuelQuestion(st.theme, guard % 3);
        }
      } catch (e) {}
      if (!raw || !raw.q || !Array.isArray(raw.options) || raw.options.length < 3) continue;
      const key = stripToPlain(raw.q);
      if (seen.has(key)) continue;
      seen.add(key);

      // Garantir des options distinctes
      const uniqueOpts = [];
      const optSeen = new Set();
      const correctStr = String(raw.options[raw.correctIdx] ?? '');
      raw.options.forEach((opt, idx) => {
        const p = stripToPlain(opt);
        if (!p || optSeen.has(p)) return;
        optSeen.add(p);
        uniqueOpts.push({ html: String(opt), plain: p, isOk: idx === raw.correctIdx || String(opt) === correctStr });
      });
      if (uniqueOpts.length < 3 || !uniqueOpts.some(o => o.isOk)) continue;

      out.push({
        idx: out.length + 1,
        cat: raw.cat || 'Maths 4e',
        qHtml: String(raw.q),
        qPlain: key,
        options: uniqueOpts,
        explain: String(raw.explain || '')
      });
    }
    st.items = out;
  }

  function buildMoodleXml() {
    if (!st.items.length) buildQuestions();
    const cat = esc(st.catName.trim() || 'Maths4e_PaulHermann');
    const lines = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<quiz>',
      '  <question type="category">',
      `    <category><text>$course$/${cat}</text></category>`,
      '  </question>'
    ];
    st.items.forEach((it, idx) => {
      const qTitle = `Q${String(idx + 1).padStart(2, '0')} - ${stripToPlain(it.cat)}`;
      lines.push('  <question type="multichoice">');
      lines.push(`    <name><text>${esc(qTitle)}</text></name>`);
      lines.push(`    <questiontext format="html"><text><![CDATA[<p>${cdataSafe(formatHtmlForXmlExport(it.qHtml))}</p>]]></text></questiontext>`);
      lines.push(`    <generalfeedback format="html"><text><![CDATA[${cdataSafe(it.explain ? '<p>💡 ' + formatHtmlForXmlExport(it.explain) + '</p>' : '')}]]></text></generalfeedback>`);
      lines.push('    <defaultgrade>1.0000000</defaultgrade>');
      lines.push('    <penalty>0.0000000</penalty>');
      lines.push('    <single>true</single>');
      lines.push(`    <shuffleanswers>${st.shuffleAns ? 'true' : 'false'}</shuffleanswers>`);
      lines.push('    <answernumbering>abc</answernumbering>');
      it.options.forEach(opt => {
        const frac = opt.isOk ? '100' : '0';
        lines.push(`    <answer fraction="${frac}" format="html">`);
        lines.push(`      <text><![CDATA[${cdataSafe(formatHtmlForXmlExport(opt.html))}]]></text>`);
        lines.push(`      <feedback format="html"><text><![CDATA[${opt.isOk ? 'Bonne réponse !' : 'À revoir.'}]]></text></feedback>`);
        lines.push('    </answer>');
      });
      lines.push('  </question>');
    });
    lines.push('</quiz>');
    return lines.join('\n');
  }

  function buildGiftText() {
    if (!st.items.length) buildQuestions();
    const lines = [
      `// Export GIFT — Espace Maths 4e (Collège Paul Hermann)`,
      `$CATEGORY: $course$/${(st.catName.trim() || 'Maths4e_PaulHermann').replace(/\s+/g, '_')}`,
      ''
    ];
    st.items.forEach((it, idx) => {
      lines.push(`::Q${String(idx + 1).padStart(2, '0')} ${stripToPlain(it.cat)}::${giftEsc(it.qPlain)} {`);
      it.options.forEach(opt => {
        const prefix = opt.isOk ? '=' : '~';
        const fb = opt.isOk && it.explain ? ` #${giftEsc(it.explain)}` : '';
        lines.push(`  ${prefix}${giftEsc(opt.plain)}${fb}`);
      });
      lines.push('}');
      lines.push('');
    });
    return lines.join('\n');
  }

  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 250);
    if (typeof window.phUiToast === 'function') window.phUiToast(`📥 Fichier ${filename} téléchargé !`);
  }

  function closeModal() {
    const ov = document.getElementById('phMoodleXmlOverlay');
    if (ov) ov.style.display = 'none';
  }

  function openModal() {
    if (!st.items.length) buildQuestions();
    let ov = document.getElementById('phMoodleXmlOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phMoodleXmlOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', 'Export QCM Pronote et Éléa Moodle XML');
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:495; background:rgba(15,23,42,0.86); align-items:center; justify-content:center; padding:12px; overflow:auto;';
      ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); });
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderModal();
  }

  function renderModal() {
    const ov = document.getElementById('phMoodleXmlOverlay');
    if (!ov) return;
    const todaySlug = new Date().toISOString().slice(0, 10);
    ov.innerHTML = `
      <div class="v195-modal-card mx-modal-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1.5px solid var(--border-color,#e2e8f0); padding-bottom:9px;">
          <div>
            <strong style="font-size:1.08rem;">📤 Export QCM Pronote &amp; Éléa (Moodle XML / GIFT)</strong>
            <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted,#475569);">Import direct dans Pronote (QCM → Importer Moodle XML) ou sur Éléa / Moodle académique</div>
          </div>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" aria-label="Fermer Export QCM" onclick="window.PH_MOODLE_XML_300.close()">✕ Fermer</button>
        </div>

        <div class="mx-cfg-bar">
          <label style="display:flex; flex-direction:column; gap:3px; font-size:0.76rem; font-weight:800;">
            <span>Thème 4e</span>
            <select class="hub-select" onchange="window.PH_MOODLE_XML_300._set('theme', this.value)">
              ${getThemesList().map(t => `<option value="${t.id}" ${t.id === st.theme ? 'selected' : ''}>${t.label}</option>`).join('')}
            </select>
          </label>
          <label style="display:flex; flex-direction:column; gap:3px; font-size:0.76rem; font-weight:800;">
            <span>Nb questions</span>
            <select class="hub-select" onchange="window.PH_MOODLE_XML_300._set('count', Number(this.value))">
              ${[5, 10, 15, 20, 30].map(n => `<option value="${n}" ${n === st.count ? 'selected' : ''}>${n} questions</option>`).join('')}
            </select>
          </label>
          <label style="display:flex; flex-direction:column; gap:3px; font-size:0.76rem; font-weight:800;">
            <span>Format fractions XML</span>
            <select class="hub-select" onchange="window.PH_MOODLE_XML_300._setSilent('mathFmt', this.value)">
              <option value="pronote_html" ${st.mathFmt === 'pronote_html' ? 'selected' : ''}>🌐 Pronote (HTML autonome)</option>
              <option value="moodle_latex" ${st.mathFmt === 'moodle_latex' ? 'selected' : ''}>∑ Éléa / Moodle (LaTeX)</option>
            </select>
          </label>
          <label style="display:flex; flex-direction:column; gap:3px; font-size:0.76rem; font-weight:800; flex:1; min-width:160px;">
            <span>Catégorie Pronote / Éléa</span>
            <input type="text" class="hub-input" value="${esc(st.catName)}" oninput="window.PH_MOODLE_XML_300._setSilent('catName', this.value)" style="padding:5px 9px;">
          </label>
          <button type="button" class="btn btn-secondary" style="align-self:flex-end; font-weight:800;" onclick="window.PH_MOODLE_XML_300.regen()">🎲 Régénérer</button>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; justify-content:space-between;">
          <label style="display:inline-flex; align-items:center; gap:6px; font-size:0.8rem; font-weight:800; cursor:pointer;">
            <input type="checkbox" ${st.shuffleAns ? 'checked' : ''} onchange="window.PH_MOODLE_XML_300._setSilent('shuffleAns', this.checked)">
            <span>Mélanger automatiquement les réponses dans Pronote / Éléa</span>
          </label>
          <div style="display:flex; gap:7px; flex-wrap:wrap;">
            <button type="button" class="btn btn-success" style="font-weight:900;" onclick="window.PH_MOODLE_XML_300.downloadXml('${todaySlug}')">📥 Télécharger .XML (Pronote / Éléa)</button>
            <button type="button" class="btn btn-primary" style="font-weight:800;" onclick="window.PH_MOODLE_XML_300.downloadGift('${todaySlug}')">📄 Télécharger .GIFT</button>
          </div>
        </div>

        <div class="mx-preview-list">
          ${st.items.map(it => `
            <div class="mx-q-item">
              <div style="font-size:0.74rem; font-weight:900; color:#4f46e5;">Q${it.idx} • ${esc(it.cat)}</div>
              <div style="font-size:0.88rem; font-weight:800; margin:2px 0 4px;">${it.qHtml}</div>
              <div style="display:flex; flex-wrap:wrap; gap:5px;">
                ${it.options.map(o => `<span class="mx-opt-chip ${o.isOk ? 'is-ok' : ''}">${o.isOk ? '✅ ' : '• '}${o.html}</span>`).join('')}
              </div>
              ${it.explain ? `<div style="font-size:0.76rem; color:var(--text-muted,#475569); margin-top:4px;">💡 ${it.explain}</div>` : ''}
            </div>`).join('')}
        </div>
      </div>`;
  }

  window.PH_MOODLE_XML_300 = {
    open: openModal,
    close: closeModal,
    regen: () => { buildQuestions(); renderModal(); },
    buildMoodleXml,
    buildGiftText,
    downloadXml: (slug) => downloadBlob(buildMoodleXml(), `qcm_maths4e_${st.theme}_${slug || 'export'}.xml`, 'application/xml;charset=utf-8'),
    downloadGift: (slug) => downloadBlob(buildGiftText(), `qcm_maths4e_${st.theme}_${slug || 'export'}.gift.txt`, 'text/plain;charset=utf-8'),
    _set: (k, v) => { st[k] = v; buildQuestions(); renderModal(); },
    _setSilent: (k, v) => { st[k] = v; }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({
      id: 'tool_moodle_xml_v300',
      cat: '📤 Export',
      icon: '📤',
      label: 'Export QCM Pronote & Éléa (Moodle XML / GIFT)',
      kw: 'export qcm pronote elea moodle xml gift quiziniere importer questions',
      run: openModal
    });
  }
})();
