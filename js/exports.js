/* ==================== MODALE PRONOTE ==================== */
function openPronoteModal(markUpToHere) {
  if (markUpToHere) {
    for (let i = 0; i <= currentGlobalIdx; i++) toggleCompletedIdx(i, true);
    renderSidebar(); renderCard();
  }
  const html = flatExercises.map(item =>
    `<option value="${item.globalIdx}">Feuille ${item.sheetId} — Ex ${item.exo.num} : ${item.exo.title}</option>`
  ).join('');
  document.getElementById('rangeStart').innerHTML = html;
  document.getElementById('rangeEnd').innerHTML = html;
  document.getElementById('rangeStart').value = 0;
  document.getElementById('rangeEnd').value = currentGlobalIdx;

  const dateInput = document.getElementById('sessionDate');
  if (!dateInput.value) dateInput.value = new Date().toISOString().split('T')[0];

  updatePronoteOutputs();
  switchModalTab('text');
  document.getElementById('pronoteModal').classList.add('open');
}
function closePronoteModal() { setSheetEditState('exercisesPreview', 'btnEditPronoteEx', 'pronoteExEditBanner', false); setSheetEditState('correctionPreview', 'btnEditPronoteCorr', 'pronoteCorrEditBanner', false); document.getElementById('pronoteModal').classList.remove('open'); }
function switchModalTab(tabName) {
  document.querySelectorAll('.modal-tab').forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabName));
  document.getElementById('tab-text').style.display = tabName === 'text' ? 'block' : 'none';
  document.getElementById('tab-exercises').style.display = tabName === 'exercises' ? 'block' : 'none';
  document.getElementById('tab-correction').style.display = tabName === 'correction' ? 'block' : 'none';
}

function getSelectedSlice() {
  let start = parseInt(document.getElementById('rangeStart').value, 10);
  let end = parseInt(document.getElementById('rangeEnd').value, 10);
  if (start > end) { const t = start; start = end; end = t; }
  return flatExercises.slice(start, end + 1);
}

function buildMethodSummary(notionsSet) {
  const chapter = getChapterById(activeChapterId);
  const arr = [...notionsSet];
  if (chapter && typeof chapter.buildMethodSummary === 'function') {
    return chapter.buildMethodSummary(arr);
  }
  return arr.length ? arr.map(n => `• ${n}`).join('\n') : '• Révision des notions du chapitre.';
}

function formatFrenchDate(iso) { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; }

function updatePronoteOutputs() {
  const chapter = getChapterById(activeChapterId);
  const selected = getSelectedSlice();
  const dateStr = formatFrenchDate(document.getElementById('sessionDate').value);
  const homework = document.getElementById('homeworkInput').value.trim();

  const notionsSet = new Set();
  const bySheet = {};
  selected.forEach(item => {
    item.exo.notions.forEach(n => notionsSet.add(n));
    if (!bySheet[item.sheetFull]) bySheet[item.sheetFull] = [];
    bySheet[item.sheetFull].push(`Ex ${item.exo.num} (${item.exo.title})`);
  });

  const exoLines = Object.entries(bySheet).map(([s, list]) => `  - ${s} : ${list.join(', ')}`).join('\n');

  const pronoteText = [
    `COLLÈGE PAUL HERMANN — MATHÉMATIQUES ${getActiveClass().name}${dateStr ? ` (${dateStr})` : ''}`,
    `Chapitre : ${activeSequence ? `${activeSequence.periodLabel} — ${activeSequence.code} : ${activeSequence.title}` : chapter.pronoteChapter}`,
    ``,
    `📌 NOTIONS TRAVAILLÉES :`,
    [...notionsSet].map(n => `• ${n}`).join('\n'),
    ``,
    `📖 RÉSUMÉ DE COURS :`,
    buildMethodSummary(notionsSet),
    ``,
    `✏️ EXERCICES TRAITÉS (${selected.length}) :`,
    exoLines,
    homework ? `\n🏠 TRAVAIL À FAIRE :\n• ${homework}` : '',
    `\n📎 Pièces jointes : Feuille d'exercices et corrigé détaillé jusqu'au point d'arrêt.`
  ].filter(Boolean).join('\n');

  document.getElementById('pronoteTextarea').value = pronoteText;
  document.getElementById('exercisesPreview').innerHTML = buildPrintableHtml(selected, false, dateStr);
  document.getElementById('correctionPreview').innerHTML = buildPrintableHtml(selected, true, dateStr);
}
function buildPrintableCorrection(exo, includeBarModels = false) {
  if (exo.displayType === 'grid') {
    return `<div class="items-correction-grid" style="margin-top:8px;">
      ${exo.items.map(it => `
        <div class="item-answer-card revealed-card" ${it.fullWidth ? 'style="grid-column:1/-1;"' : ''}>
          <span class="item-badge">${it.badge}</span>
          <div>${it.html}</div>
        </div>`).join('')}
    </div>`;
  }
  return `<div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
    ${exo.steps.map(st => `
      <div style="border:1px solid #cbd5e1; border-left:4px solid #16a34a; border-radius:0 8px 8px 0; padding:10px 14px; background:#ffffff;">
        <div style="font-size:0.84rem; font-weight:800; color:#1e293b; text-transform:uppercase; margin-bottom:6px;">${st.title}</div>
        ${st.table ? `<div style="margin-bottom:6px;">${st.table}</div>` : ''}
        ${st.calc ? `<div style="margin-bottom:6px;">${st.calc}</div>` : ''}
        ${includeBarModels && st.barModel ? renderBarModel(st.barModel) : ''}
        ${st.response ? `<div style="color:#0f172a; margin-top:6px;">✓ ${st.response}</div>` : ''}
      </div>`).join('')}
  </div>`;
}

function buildPrintableHtml(selected, withCorrection, dateStr) {
  const chapter = getChapterById(activeChapterId);
  const docTitle = withCorrection
    ? `Corrigé détaillé — ${chapter.title} (partie traitée)`
    : `Feuille d'exercices — ${chapter.title} (partie traitée)`;
  let lastSheetId = null, bodyHtml = '';

  selected.forEach(item => {
    if (item.sheetId !== lastSheetId) {
      bodyHtml += `<h3 style="background:#1e293b; color:#fff; padding:6px 12px; border-radius:6px; margin:16px 0 10px 0; font-size:1.02rem;">${item.sheetFull}</h3>`;
      lastSheetId = item.sheetId;
    }
    bodyHtml += `
      <div class="print-exo-block">
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:6px;">
          <strong style="font-size:1.04rem; color:#0f172a;">Exercice ${item.exo.num} — ${item.exo.title}</strong>
          <span style="font-size:0.8rem; font-weight:700; color:#475569;">[${item.exo.level}]</span>
        </div>
        ${withCorrection ? buildPrintableCorrection(item.exo) : `<div class="statement">${item.exo.statement}</div>`}
      </div>`;
  });

  return `
    <div class="print-doc-header">
      <div style="display:flex; justify-content:space-between; font-size:0.85rem; color:#475569; margin-bottom:4px;">
        <strong>COLLÈGE PAUL HERMANN</strong>
        <span>Mathématiques — ${escapeHtml(getActiveClass().name)} ${dateStr ? `• ${dateStr}` : ''}</span>
      </div>
      <div style="font-size:1.2rem; font-weight:800; color:#0f172a;">${docTitle}</div>
    </div>
    ${bodyHtml}
    <div class="print-footer">Collège Paul Hermann • Classe : ${escapeHtml(getActiveClass().name)} • Chapitre : ${chapter.title}</div>`;
}

async function copyPronoteText() {
  const ta = document.getElementById('pronoteTextarea');
  const txt = ta ? ta.value : '';
  let copied = false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(txt); copied = true; } catch (e) {}
  }
  if (!copied && ta) {
    ta.select(); ta.setSelectionRange(0, 99999);
    try { document.execCommand('copy'); } catch (e) {}
  }
  logCurrentSessionToJournal();
  const fb = document.getElementById('copyFeedback');
  fb.classList.add('show');
  setTimeout(() => fb.classList.remove('show'), 2200);
}

function printPreview(type) {
  document.getElementById('print-area').innerHTML = document.getElementById(type === 'exercises' ? 'exercisesPreview' : 'correctionPreview').innerHTML;
  window.print();
}

function downloadHtml(type) {
  const chapter = getChapterById(activeChapterId);
  const isCorr = type === 'correction';
  const content = document.getElementById(isCorr ? 'correctionPreview' : 'exercisesPreview').innerHTML;
  const filename = `${isCorr ? 'corrige' : 'exercices'}_${chapter.id}_4e_paul_hermann.html`;
  const standalone = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${chapter.title}</title><style>${getFullPdfCss(false)}</style></head><body style="max-width:860px;margin:24px auto;padding:0 18px;">${content}</body></html>`;
  const blob = new Blob([standalone], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}



/* ==================== ÉDITION & COPIE POUR DOCS/WORD (PDF / ÉVAL / PRONOTE / MÉTHODE) ==================== */
const editedSheetState = { pdf: false, eval: false };

function setSheetEditState(containerId, btnId, bannerId, enable) {
  const el = document.getElementById(containerId);
  const btn = document.getElementById(btnId);
  const banner = document.getElementById(bannerId);
  if (!el) return;
  el.contentEditable = enable ? 'true' : 'false';
  el.classList.toggle('editing-active', enable);
  if (btn) {
    btn.textContent = enable ? "✅ Terminer l'édition" : '✏️ Modifier le texte';
    btn.className = enable ? 'btn btn-success' : 'btn btn-hint';
  }
  if (banner) banner.classList.toggle('show', enable);
  if (enable) el.focus();
}

function toggleEditableSheet(containerId, btnId, bannerId, dirtyKey = null) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const next = el.contentEditable !== 'true';
  if (dirtyKey && !el.dataset.dirtyBound) {
    el.dataset.dirtyBound = '1';
    el.addEventListener('input', () => { editedSheetState[dirtyKey] = true; });
  }
  setSheetEditState(containerId, btnId, bannerId, next);
}

async function copyRichSheetForDocs(containerId, btnId) {
  const el = document.getElementById(containerId);
  const btn = document.getElementById(btnId);
  if (!el) return;

  const wasEditable = el.contentEditable === 'true';
  if (wasEditable) el.contentEditable = 'false';

  const htmlPayload = `<div style="font-family:Arial, 'Segoe UI', sans-serif; color:#0f172a; line-height:1.45;">${el.innerHTML}</div>`;
  const plainPayload = el.innerText || el.textContent || '';
  let copied = false;

  if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
    try {
      const item = new ClipboardItem({
        'text/html': new Blob([htmlPayload], { type: 'text/html' }),
        'text/plain': new Blob([plainPayload], { type: 'text/plain' })
      });
      await navigator.clipboard.write([item]);
      copied = true;
    } catch (e) {}
  }

  if (!copied) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    try { document.execCommand('copy'); copied = true; } catch (e) {}
    sel.removeAllRanges();
  }

  if (wasEditable) el.contentEditable = 'true';

  if (btn) {
    const prev = btn.textContent;
    btn.textContent = copied ? '✓ Copié pour Docs/Word !' : '⚠️ Copie bloquée';
    btn.className = copied ? 'btn btn-success' : 'btn btn-secondary';
    setTimeout(() => {
      btn.textContent = prev;
      btn.className = 'btn btn-secondary';
    }, 2200);
  }
}


/* ==================== GÉNÉRATEUR PDF COMPLET ==================== */
let selectedPdfType = 'exercises';
let pdfModalCurrentTab = 'config';

function markPdfPreviewStale() {
  editedSheetState.pdf = false;
}

function renderPdfLivePreview(forceReset = false) {
  const box = document.getElementById('pdfLivePreview');
  if (!box) return;
  if (forceReset || !editedSheetState.pdf) {
    setSheetEditState('pdfLivePreview', 'btnEditPdfPreview', 'pdfEditBanner', false);
    const { body } = buildFullPdfBodyRaw();
    box.innerHTML = body;
    editedSheetState.pdf = false;
  }
}

function resetPdfPreview() {
  renderPdfLivePreview(true);
}

function switchPdfModalTab(tab) {
  pdfModalCurrentTab = tab;
  document.querySelectorAll('#pdfModalTabs .modal-tab').forEach(b => b.classList.toggle('active', b.dataset.pdftab === tab));
  document.getElementById('pdfTabConfig').style.display = tab === 'config' ? 'block' : 'none';
  document.getElementById('pdfTabPreview').style.display = tab === 'preview' ? 'block' : 'none';
  const tBtn = document.getElementById('btnPdfToggleView');
  if (tBtn) tBtn.textContent = tab === 'config' ? '👁️ Aperçu & Modifier le texte' : '← Retour aux options';
  if (tab === 'preview') renderPdfLivePreview(false);
}

function openPdfModal() {
  const ch = getChapterById(activeChapterId);
  document.getElementById('pdfModalTitle').innerHTML = `📄 PDF — ${getActiveContextTitle()} (${escapeHtml(getActiveClass().name)})`;
  document.getElementById('pdfOptBarModelsWrap').style.display = chapterHasBarModels(ch) ? 'flex' : 'none';
  document.getElementById('pdfStatusBar').classList.remove('show');
  document.getElementById('btnDownloadFullPdf').disabled = false;
  editedSheetState.pdf = false;
  switchPdfModalTab('config');
  document.getElementById('pdfModal').classList.add('open');
}
function closePdfModal() {
  setSheetEditState('pdfLivePreview', 'btnEditPdfPreview', 'pdfEditBanner', false);
  document.getElementById('pdfModal').classList.remove('open');
}
function selectPdfType(type, cardEl) {
  selectedPdfType = type;
  editedSheetState.pdf = false;
  document.querySelectorAll('#pdfChoiceGrid .pdf-choice-card').forEach(c => c.classList.remove('selected'));
  if (cardEl) cardEl.classList.add('selected');
  document.getElementById('pdfOptSpacesWrap').style.opacity = type === 'correction' ? '0.45' : '1';
}

function getFullPdfCss(compact, dysAdapted = false) {
  const baseFont = dysAdapted ? '11.5pt' : (compact ? '9.5pt' : '10.5pt');
  const blockPad = dysAdapted ? '12px 0 16px 0' : (compact ? '7px 0 9px 0' : '10px 0 14px 0');
  const lineH = dysAdapted ? '9.5mm' : (compact ? '6.5mm' : '8.5mm');
  const dysExtraCss = dysAdapted ? `
    body, .pdf-root { font-family: Verdana, 'Trebuchet MS', Arial, sans-serif !important; line-height: 1.85 !important; letter-spacing: 0.04em !important; word-spacing: 0.12em !important; }
    .pdf-exo-title { font-size: 11.5pt !important; }
    .pdf-hint { font-size: 10pt !important; padding: 8px 12px !important; }
  ` : '';
  return `
    @page { size: A4 portrait; margin: 13mm 14mm 15mm 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, Arial, sans-serif; color: #0f172a; font-size: ${baseFont}; line-height: 1.45; margin: 0; background: #fff; }
    .pdf-first-header { border: 1.5px solid #1e3a5f; border-left: 5px solid #1e3a5f; background: #f8fafc; padding: 10px 14px; margin-bottom: 12px; }
    .pdf-header-flex { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .pdf-header-main { flex: 1; min-width: 0; }
    .pdf-qr-box { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 4px 6px; flex-shrink: 0; }
    .pdf-qr-box svg { display: block; width: 64px; height: 64px; }
    .pdf-qr-cap { font-size: 6.8pt; font-weight: 800; color: #1e3a5f; text-align: center; line-height: 1.15; max-width: 78px; }
    .pdf-meta-row { display: flex; justify-content: space-between; font-size: 9pt; color: #334155; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px; }
    .pdf-student-row { display: flex; justify-content: space-between; gap: 10px; font-size: 9.5pt; color: #334155; margin-bottom: 6px; flex-wrap: wrap; }
    .pdf-main-title { font-size: 13.5pt; font-weight: 800; color: #1e3a5f; margin: 2px 0; }
    .pdf-sheet-banner { background: #1e3a5f; color: #fff; padding: 6px 12px; border-radius: 6px; font-size: 10.5pt; font-weight: 700; margin: 14px 0 8px 0; page-break-after: avoid; }
    .pdf-exo-item { padding: ${blockPad}; border-bottom: 1px solid #cbd5e1; page-break-inside: avoid; }
    .pdf-exo-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 5px; }
    .pdf-exo-title { font-weight: 800; font-size: 10.4pt; }
    .pdf-badge { font-size: 7.8pt; font-weight: 700; padding: 2px 8px; border-radius: 12px; }
    .badge-route { background: #dbeafe; color: #1d4ed8; }
    .badge-action { background: #dcfce7; color: #15803d; }
    .badge-defi { background: #f3e8ff; color: #7e22ce; }
    .svg-row { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 6px 0; }
    .svg-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 4px 8px; text-align: center; }
    .svg-caption { font-size: 8pt; font-weight: 700; color: #334155; }
    .math-table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 9.2pt; }
    .math-table th, .math-table td { border: 1px solid #475569; padding: 4px 8px; text-align: center; }
    .math-table thead th { background: #1e293b; color: #fff; }
    .math-table .row-label { text-align: left; font-weight: 700; background: #f1f5f9; width: 42%; }
    .math-table .found-cell { background: #f0fdf4; color: #166534; font-weight: 800; }
    .mini-tables-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 6px 0; }
    .mini-table-card { border: 1px solid #475569; border-radius: 5px; overflow: hidden; }
    .mini-table-title { background: #1e293b; color: #fff; text-align: center; font-size: 8.4pt; font-weight: 700; padding: 3px; }
    .mini-table-card table { width: 100%; border-collapse: collapse; }
    .mini-table-card td { border: 1px solid #cbd5e1; padding: 4px; text-align: center; width: 50%; }
    .x-var { color: #4338ca; font-style: italic; font-weight: 800; }
    .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 3px; line-height: 1.1; }
    .frac .num { border-bottom: 1.5px solid #0f172a; padding: 0 4px 1px; white-space: nowrap; }
    .frac .den { padding: 1px 4px 0; white-space: nowrap; }
    math.math-native { font-family: "Cambria Math", "STIX Two Math", "Latin Modern Math", "DejaVu Math TeX Gyre", math; font-weight: 500; color: inherit; }
    math.math-sqrt { font-size: 1.1em; vertical-align: baseline; margin: 0 2px; }
    math.math-frac { font-size: 1.14em; vertical-align: middle; margin: 0 3px; }
    math.math-native mi.math-x { color: #4338ca; font-weight: 700; }
    .sqrt-cv { display: inline-flex; align-items: baseline; white-space: nowrap; }
    .sqrt-cv-sym { font-weight: 800; margin-right: 1px; }
    .sqrt-cv-rad { border-top: 1.5px solid currentColor; padding: 0 2px; line-height: 1.15; }
    .math-cv-wrap { display: inline; }
    .pdf-hint { margin-top: 6px; padding: 6px 10px; background: #fffbeb; border: 1px solid #fcd34d; border-left: 4px solid #f59e0b; font-size: 8.8pt; color: #78350f; }
    .pdf-line { border-bottom: 1px dotted #94a3b8; height: ${lineH}; width: 100%; }
    .items-correction-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 7px; margin-top: 6px; }
    .item-answer-card { border: 1px solid #86efac; border-left: 3.5px solid #16a34a; border-radius: 6px; padding: 6px 9px; display: flex; align-items: center; gap: 8px; }
    .item-badge { background: #1e293b; color: #fff; font-weight: 800; padding: 2px 7px; border-radius: 5px; font-size: 8pt; }
    .calc-formula-block { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 5px; }
    .eq-group { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
    .ans-value { font-weight: 800; color: #166534; background: #f0fdf4; border: 1px solid #86efac; border-bottom: 2.5px double #15803d; padding: 1px 6px; border-radius: 4px; white-space: nowrap; }
    .pyth-redac { display: flex; flex-direction: column; gap: 3px; }
    .pyth-eq { font-weight: 700; padding-left: 8px; border-left: 2.5px solid #4f46e5; }
    .pyth-bar-model { margin-top: 6px; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; max-width: 420px; }
    .pyth-bar-title { font-size: 7.5pt; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 3px; }
    .pyth-bar-stack { display: flex; flex-direction: column; gap: 3px; }
    .pyth-bar-row { display: flex; gap: 3px; width: 100%; }
    .pyth-bar-cell { padding: 4px 6px; border-radius: 4px; text-align: center; font-weight: 800; font-size: 8.5pt; display: flex; align-items: center; justify-content: center; gap: 4px; }
    .pyth-bar-hyp { width: 100%; background: #e0e7ff; color: #312e81; border: 1.5px solid #4f46e5; }
    .pyth-bar-s1 { background: #dcfce7; color: #14532d; border: 1.5px solid #16a34a; }
    .pyth-bar-s2 { background: #fef3c7; color: #78350f; border: 1.5px solid #d97706; }
    .pyth-bar-unknown { border-style: dashed !important; background: #fff !important; color: #4338ca !important; }
    .pyth-qmark { display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border-radius: 50%; background: #4f46e5; color: #fff; font-size: 7.5pt; }
    .pyth-bar-note { font-size: 8pt; color: #4338ca; background: #eef2ff; padding: 3px 6px; border-radius: 4px; margin-top: 3px; }
    .pdf-page-break { page-break-before: always; break-before: page; }
    .pdf-footer { margin-top: 16px; padding-top: 6px; border-top: 1px solid #94a3b8; text-align: center; font-size: 8.5pt; color: #475569; }
    .pdf-version-pill { display: inline-block; padding: 2px 10px; border-radius: 6px; font-size: 9pt; font-weight: 900; letter-spacing: 0.5px; margin-left: 8px; vertical-align: middle; }
    .pdf-ver-a { background: #1e3a5f; color: #ffffff; }
    .pdf-ver-b { background: #7c3aed; color: #ffffff; }
    .pdf-ver-dys { background: #0f766e; color: #ffffff; }
    ${dysExtraCss}
  `;
}

function buildFullPdfSection(mode, opts) {
  const chapter = getChapterById(activeChapterId);
  const ctxTitle = getActiveContextTitle();
  const isCorr = mode === 'correction';
  const filteredItems = flatExercises.filter(it => !opts.levelFilter || opts.levelFilter === 'all' || it.exo.level === opts.levelFilter);
  const totalExos = filteredItems.length;
  const titleText = isCorr
    ? `Corrigé détaillé — ${ctxTitle} (${totalExos} exercice${totalExos > 1 ? 's' : ''})`
    : `Fiche d'exercices — ${ctxTitle} (${totalExos} exercice${totalExos > 1 ? 's' : ''})`;

  const studentRow = !isCorr
    ? `<div class="pdf-student-row"><span><strong>Nom &amp; Prénom :</strong> ..................................................</span><span><strong>Classe :</strong> ${escapeHtml(getActiveClass().name)}</span><span><strong>Date :</strong> .... / .... / ........</span></div>`
    : '';

  const qrBoxHtml = (!isCorr && opts.includeQr) ? buildPdfQrSnippetForActiveChapter('exercises') : '';
  let html = `
    <div class="pdf-first-header">
      <div class="pdf-header-flex">
        <div class="pdf-header-main">
          <div class="pdf-meta-row"><strong>COLLÈGE PAUL HERMANN</strong><span>Mathématiques — Niveau 4<sup>e</sup>${activeSequence ? ` • ${activeSequence.periodLabel}` : ''}</span></div>
          ${studentRow}
          <div class="pdf-main-title">${titleText}</div>
        </div>
        ${qrBoxHtml}
      </div>
    </div>`;

  let lastSheetId = null;
  filteredItems.forEach(it => {
    const exo = it.exo;
    if (!activeSequence && it.sheetId !== lastSheetId) {
      html += `<div class="pdf-sheet-banner">${it.sheetFull}</div>`;
      lastSheetId = it.sheetId;
    }
    const hintHtml = (!isCorr && opts.hints) ? `<div class="pdf-hint"><strong>💡 Coup de pouce :</strong> ${exo.hint}</div>` : '';
    const spacesHtml = (!isCorr && opts.spaces) ? `<div>${'<div class="pdf-line"></div>'.repeat(opts.compact ? 2 : 3)}</div>` : '';
    html += `
      <div class="pdf-exo-item">
        <div class="pdf-exo-head">
          <span class="pdf-exo-title">Exercice ${exo.num} — ${exo.title}</span>
          <span class="pdf-badge ${exo.levelClass}">${exo.level}</span>
        </div>
        ${isCorr ? buildPrintableCorrection(exo, opts.barModels) : `<div class="statement">${exo.statement}</div>${hintHtml}${spacesHtml}`}
      </div>`;
  });

  html += `<div class="pdf-footer">Collège Paul Hermann • Classe : ${escapeHtml(getActiveClass().name)} • ${ctxTitle}</div>`;
  return html;
}

function buildPdfQrSnippetForActiveChapter(contextMode = 'exercises') {
  if (typeof window.generateQrSvg !== 'function') return '';
  const ex = (typeof getExerciceurForChapter === 'function') ? getExerciceurForChapter(activeChapterId) : null;
  let relTarget = 'eleves.html';
  let caption = 'Portail Élèves 4e';
  if (ex && ex.file) {
    relTarget = ex.file;
    caption = 'Exerciceur en ligne';
  } else if (contextMode === 'method' && activeChapterId) {
    relTarget = `eleves.html?tab=methodes&ch=${encodeURIComponent(activeChapterId)}`;
    caption = 'Fiche en ligne';
  }
  let fullUrl = relTarget;
  try {
    fullUrl = new URL(relTarget, window.location.href).href;
  } catch (e) {}
  const svg = window.generateQrSvg(fullUrl, 64);
  if (!svg) return '';
  return `<div class="pdf-qr-box">${svg}<div class="pdf-qr-cap">${escapeHtml(caption)}</div></div>`;
}

function buildFullPdfBodyRaw() {
  const opts = {
    compact: document.getElementById('pdfOptCompact').checked,
    spaces: document.getElementById('pdfOptSpaces').checked,
    hints: document.getElementById('pdfOptHints').checked,
    includeQr: document.getElementById('pdfOptQr') ? document.getElementById('pdfOptQr').checked : true,
    levelFilter: document.getElementById('pdfOptLevel') ? document.getElementById('pdfOptLevel').value : 'all',
    barModels: chapterHasBarModels(getChapterById(activeChapterId)) && document.getElementById('pdfOptBarModels').checked
  };
  let body = '';
  if (selectedPdfType === 'exercises') body = buildFullPdfSection('exercises', opts);
  else if (selectedPdfType === 'correction') body = buildFullPdfSection('correction', opts);
  else body = buildFullPdfSection('exercises', opts) + `<div class="pdf-page-break"></div>` + buildFullPdfSection('correction', opts);
  return { body, opts };
}
function buildFullPdfBody() {
  const raw = buildFullPdfBodyRaw();
  const live = document.getElementById('pdfLivePreview');
  if (editedSheetState.pdf && live && live.innerHTML.trim()) {
    return { body: live.innerHTML, opts: raw.opts };
  }
  return raw;
}

function openPdfPrintWindow() {
  const { body, opts } = buildFullPdfBody();
  const win = window.open('', '_blank', 'width=960,height=800');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${getFullPdfCss(opts.compact)}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>PDF Complet</title><style>${getFullPdfCss(opts.compact)}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

async function downloadFullPdf() {
  const chapter = getChapterById(activeChapterId);
  const statusBar = document.getElementById('pdfStatusBar');
  const statusText = document.getElementById('pdfStatusText');
  const btn = document.getElementById('btnDownloadFullPdf');

  if (typeof html2pdf === 'undefined') {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Mode hors ligne : ouverture de la fenêtre d’impression PDF native...';
    setTimeout(openPdfPrintWindow, 400);
    return;
  }

  const { body, opts } = buildFullPdfBody();
  const fileNames = {
    exercises: `Exercices_${chapter.id}_4e_Paul_Hermann.pdf`,
    correction: `Corrige_${chapter.id}_4e_Paul_Hermann.pdf`,
    full: `Dossier_Complet_${chapter.id}_4e_Paul_Hermann.pdf`
  };

  statusBar.classList.add('show');
  statusText.textContent = '⏳ Génération du PDF en cours...';
  btn.disabled = true;

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed; left:-99999px; top:0; width:182mm; background:#fff; z-index:-1;';
  container.innerHTML = `<style>${getFullPdfCss(opts.compact)}</style><div class="pdf-root">${body}</div>`;
  convertMathMLForCanvas(container);
  document.body.appendChild(container);

  try {
    await html2pdf().set({
      margin: [12, 14, 14, 14],
      filename: fileNames[selectedPdfType],
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    }).from(container.querySelector('.pdf-root')).save();
    statusText.textContent = '✅ PDF téléchargé avec succès !';
  } catch (err) {
    statusText.textContent = '⚠️ Ouverture de l’impression PDF native...';
    openPdfPrintWindow();
  } finally {
    document.body.removeChild(container);
    btn.disabled = false;
  }
}


/* ==================== FICHE MÉTHODE & RAPPEL DE COURS ==================== */
function openMethodModal() {
  const ch = getChapterById(activeChapterId);
  document.getElementById('methodModalTitle').innerHTML = `📖 Fiche Méthode — ${ch.title}`;
  const container = document.getElementById('methodSheetContent');
  if (ch && ch.methodSheetHtml) {
    container.innerHTML = ch.methodSheetHtml;
  } else {
    const allNotions = new Set();
    flatExercises.forEach(it => it.exo.notions.forEach(n => allNotions.add(n)));
    const summaryLines = buildMethodSummary(allNotions).split('\n').map(l => `<p style="margin:6px 0;">${l}</p>`).join('');
    container.innerHTML = `<div class="method-card"><h3>📌 L'essentiel du chapitre</h3>${summaryLines}</div>`;
  }
  document.getElementById('methodModal').classList.add('open');
}

function closeMethodModal() {
  setSheetEditState('methodSheetContent', 'btnEditMethod', 'methodEditBanner', false);
  document.getElementById('methodModal').classList.remove('open');
}

function printMethodSheet() {
  const ch = getChapterById(activeChapterId);
  const content = document.getElementById('methodSheetContent').innerHTML;
  const win = window.open('', '_blank', 'width=940,height=780');
  const css = getFullPdfCss(false) + `
    .method-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .method-card { background: #f8fafc; border: 1.5px solid #cbd5e1; border-top: 4px solid #4f46e5; border-radius: 8px; padding: 10px 12px; page-break-inside: avoid; }
    .method-card.full-span { grid-column: 1 / -1; }
    .method-card h3 { margin: 0 0 6px 0; font-size: 10.5pt; color: #0f172a; }
    .method-formula { background: #fff; border: 1px solid #c7d2fe; border-radius: 6px; padding: 7px 10px; text-align: center; font-weight: 700; margin: 5px 0; }
    .method-warn { background: #fef2f2; border: 1px solid #fca5a5; border-left: 3.5px solid #dc2626; padding: 6px 8px; font-size: 8.8pt; color: #991b1b; border-radius: 5px; margin-top: 5px; }
    .method-squares-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
    .method-sq-pill { background: #fff; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px; text-align: center; font-size: 8.6pt; font-weight: 700; }
  `;
  const includeMethodQr = document.getElementById('methodOptQr') ? document.getElementById('methodOptQr').checked : true;
  const methodQrBox = includeMethodQr ? buildPdfQrSnippetForActiveChapter('method') : '';
  const body = `
    <div class="pdf-first-header">
      <div class="pdf-header-flex">
        <div class="pdf-header-main">
          <div class="pdf-meta-row"><strong>COLLÈGE PAUL HERMANN</strong><span>Mathématiques — Niveau 4<sup>e</sup></span></div>
          <div class="pdf-main-title">Fiche Méthode &amp; Rappel de cours — ${ch.title}</div>
        </div>
        ${methodQrBox}
      </div>
    </div>
    ${content}
    <div class="pdf-footer">Collège Paul Hermann • Classe : ${escapeHtml(getActiveClass().name)} • Chapitre : ${ch.title}</div>`;
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiche Méthode — ${ch.title}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}


/* ==================== GÉNÉRATEUR D'ÉVALUATIONS PDF ==================== */
let evalSelection = {}; // { globalIdx: points }
let evalModalCurrentTab = 'config';
let evalSubjectBCache = {}; // { globalIdx: clonedExoVariant }

function onEvalABToggle(checked) {
  editedSheetState.eval = false;
  if (checked) buildEvalSubjectBVariants();
  updateEvalABInfoBanner();
}

function onEvalDysToggle(checked) {
  editedSheetState.eval = false;
  if (checked) {
    document.getElementById('evalOptHints').checked = true;
    document.getElementById('evalOptCompact').checked = false;
  }
}

function buildEvalSubjectBVariants() {
  evalSubjectBCache = {};
  Object.keys(evalSelection).map(Number).forEach(gIdx => {
    const item = flatExercises[gIdx];
    if (!item || !item.exo) return;
    const exo = item.exo;
    if (typeof exo.generate === 'function') {
      let variant = null;
      for (let attempt = 0; attempt < 4; attempt++) {
        const gen = exo.generate();
        if (gen && gen.statement !== exo.statement) {
          variant = { ...exo, ...gen };
          break;
        }
        if (gen) variant = { ...exo, ...gen };
      }
      evalSubjectBCache[gIdx] = variant || exo;
    } else {
      evalSubjectBCache[gIdx] = exo;
    }
  });
}

function regenerateEvalSubjectB() {
  buildEvalSubjectBVariants();
  editedSheetState.eval = false;
  renderEvalLivePreview(true);
}

function updateEvalABInfoBanner() {
  const banner = document.getElementById('evalABInfoBanner');
  const abOn = document.getElementById('evalOptAB') && document.getElementById('evalOptAB').checked;
  const regenBtn = document.getElementById('btnRegenEvalB');
  if (regenBtn) regenBtn.style.display = abOn ? 'inline-flex' : 'none';
  if (!banner) return;
  if (!abOn) { banner.style.display = 'none'; return; }
  const indices = Object.keys(evalSelection).map(Number);
  const regenCount = indices.filter(gIdx => flatExercises[gIdx] && typeof flatExercises[gIdx].exo.generate === 'function').length;
  banner.style.display = 'block';
  banner.innerHTML = `🔀 <strong>Mode A / B actif :</strong> ${regenCount} / ${indices.length} exercice${indices.length > 1 ? 's' : ''} sélectionné${indices.length > 1 ? 's' : ''} (marqués 🎲) auront des <strong>valeurs différentes</strong> dans le Sujet B et son corrigé.`;
}

function markEvalPreviewStale() {
  editedSheetState.eval = false;
}

function renderEvalLivePreview(forceReset = false) {
  const box = document.getElementById('evalLivePreview');
  if (!box) return;
  if (Object.keys(evalSelection).length === 0) {
    box.innerHTML = `<div style="padding:20px; text-align:center; color:#991b1b; font-weight:700;">⚠️ Sélectionne au moins un exercice dans l'onglet « Sélection &amp; Barème ».</div>`;
    return;
  }
  if (forceReset || !editedSheetState.eval) {
    setSheetEditState('evalLivePreview', 'btnEditEvalPreview', 'evalEditBanner', false);
    const { body, opts } = buildEvalPdfBodyRaw();
    box.innerHTML = body;
    box.style.fontFamily = opts.dysAdapted ? "Verdana, 'Trebuchet MS', sans-serif" : '';
    box.style.lineHeight = opts.dysAdapted ? '1.85' : '';
    box.style.letterSpacing = opts.dysAdapted ? '0.04em' : '';
    box.style.wordSpacing = opts.dysAdapted ? '0.12em' : '';
    editedSheetState.eval = false;
  }
}

function resetEvalPreview() {
  renderEvalLivePreview(true);
}

function switchEvalModalTab(tab) {
  evalModalCurrentTab = tab;
  document.querySelectorAll('#evalModalTabs .modal-tab').forEach(b => b.classList.toggle('active', b.dataset.evaltab === tab));
  document.getElementById('evalTabConfig').style.display = tab === 'config' ? 'block' : 'none';
  document.getElementById('evalTabPreview').style.display = tab === 'preview' ? 'block' : 'none';
  const tBtn = document.getElementById('btnEvalToggleView');
  if (tBtn) tBtn.textContent = tab === 'config' ? '👁️ Aperçu & Modifier le texte' : '← Retour à la sélection';
  if (tab === 'preview') renderEvalLivePreview(false);
}

function openEvalModal() {
  const ch = getChapterById(activeChapterId);
  document.getElementById('evalModalTitle').innerHTML = `📝 Générateur d'évaluation — ${getActiveContextTitle()} (${escapeHtml(getActiveClass().name)})`;
  document.getElementById('evalTitleInput').value = `Évaluation — ${getActiveContextTitle()}`;
  document.getElementById('evalOptBarModelsWrap').style.display = chapterHasBarModels(ch) ? 'inline-flex' : 'none';
  document.getElementById('evalStatusBar').classList.remove('show');
  document.getElementById('btnDownloadEvalPdf').disabled = false;
  editedSheetState.eval = false;

  // Initialiser avec un preset /20 si rien n'est encore sélectionné pour ce chapitre
  const validKeys = Object.keys(evalSelection).filter(k => Number(k) < flatExercises.length);
  if (validKeys.length === 0) {
    applyEvalPreset('bilan20', false);
  } else {
    renderEvalPicker();
  }
  switchEvalModalTab('config');
  document.getElementById('evalModal').classList.add('open');
}

function closeEvalModal() {
  setSheetEditState('evalLivePreview', 'btnEditEvalPreview', 'evalEditBanner', false);
  document.getElementById('evalModal').classList.remove('open');
}

function clearEvalSelection() {
  evalSelection = {};
  editedSheetState.eval = false;
  renderEvalPicker();
}

function applyEvalPreset(preset, updateTitle = true) {
  evalSelection = {};
  editedSheetState.eval = false;
  const ch = getChapterById(activeChapterId);
  const ctxTitle = getActiveContextTitle();
  if (preset === 'flash10') {
    if (updateTitle) {
      document.getElementById('evalTitleInput').value = `Interrogation flash — ${ctxTitle}`;
      document.getElementById('evalDurationInput').value = '20 min';
    }
    const count = Math.min(3, flatExercises.length);
    const step = Math.max(1, Math.floor(flatExercises.length / Math.max(1, count)));
    const picks = [];
    for (let i = 0; i < flatExercises.length && picks.length < count; i += step) picks.push(i);
    const pts = count === 2 ? [5, 5] : (count === 1 ? [10] : [3, 3, 4]);
    picks.forEach((gIdx, i) => { evalSelection[gIdx] = pts[i] || 3; });
  } else {
    if (updateTitle) {
      document.getElementById('evalTitleInput').value = `Évaluation bilan — ${ctxTitle}`;
      document.getElementById('evalDurationInput').value = '50 min';
    }
    const picks = [];
    ch.sheets.forEach(s => {
      const match = flatExercises.find(it => it.sheetId === s.id);
      if (match && !picks.includes(match.globalIdx)) picks.push(match.globalIdx);
    });
    for (let i = 0; i < flatExercises.length && picks.length < Math.min(5, flatExercises.length); i++) {
      if (!picks.includes(i)) picks.push(i);
    }
    const n = picks.length || 1;
    const basePt = Math.floor((20 / n) * 2) / 2;
    let rem = Math.round((20 - basePt * n) * 10) / 10;
    picks.forEach((gIdx, i) => {
      const extra = (i === n - 1) ? rem : 0;
      evalSelection[gIdx] = Math.round((basePt + extra) * 10) / 10;
    });
  }
  renderEvalPicker();
}

function toggleEvalExo(gIdx) {
  editedSheetState.eval = false;
  if (evalSelection[gIdx] !== undefined) delete evalSelection[gIdx];
  else evalSelection[gIdx] = 4;
  renderEvalPicker();
}

function setEvalExoPoints(gIdx, val) {
  editedSheetState.eval = false;
  const num = Math.max(0.5, Math.min(20, Number(val) || 1));
  evalSelection[gIdx] = num;
  updateEvalTotalBadge();
}

function getEvalTotalPoints() {
  return Object.values(evalSelection).reduce((sum, p) => sum + Number(p || 0), 0);
}

function updateEvalTotalBadge() {
  const count = Object.keys(evalSelection).length;
  const total = Math.round(getEvalTotalPoints() * 10) / 10;
  const badge = document.getElementById('evalTotalBadge');
  badge.textContent = `${count} exo${count > 1 ? 's' : ''} • Total : ${fmtFr(total)} pt${total > 1 ? 's' : ''}`;
  badge.classList.toggle('exact-target', total === 10 || total === 20);
  updateEvalABInfoBanner();
}

function renderEvalPicker() {
  const picker = document.getElementById('evalExoPicker');
  let html = '';
  let lastSheet = null;
  flatExercises.forEach(item => {
    if (item.sheetId !== lastSheet) {
      html += `<div class="eval-sheet-title">${item.sheetFull}</div>`;
      lastSheet = item.sheetId;
    }
    const isSel = evalSelection[item.globalIdx] !== undefined;
    const pts = isSel ? evalSelection[item.globalIdx] : 4;
    html += `
      <div class="eval-exo-row ${isSel ? 'selected' : ''}">
        <label class="eval-exo-left">
          <input type="checkbox" ${isSel ? 'checked' : ''} onchange="toggleEvalExo(${item.globalIdx})">
          <span class="mini-dot ${item.exo.dotClass}"></span>
          <strong style="font-size:0.86rem; white-space:nowrap;">Ex ${item.exo.num}</strong>
          <span style="font-size:0.86rem; color:var(--text-main); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${item.exo.title}</span>
          ${typeof item.exo.generate === 'function' ? '<span title="Possède un générateur de variantes pour le Sujet B" style="font-size:0.78rem;">🎲</span>' : ''}
          <span class="badge ${item.exo.levelClass}" style="font-size:0.68rem; padding:2px 7px;">${item.exo.level}</span>
        </label>
        ${isSel ? `
          <div class="eval-pts-wrap">
            <input type="number" class="eval-pts-input" min="0.5" max="20" step="0.5" value="${pts}" oninput="setEvalExoPoints(${item.globalIdx}, this.value)">
            <span>pts</span>
          </div>` : ''}
      </div>`;
  });
  picker.innerHTML = html;
  updateEvalTotalBadge();
}

function buildEvalPdfSection(mode, opts, versionTag = '', exoOverrideMap = null) {
  const ch = getChapterById(activeChapterId);
  const isCorr = mode === 'correction';
  const indices = Object.keys(evalSelection).map(Number).sort((a, b) => a - b);
  const totalPts = Math.round(getEvalTotalPoints() * 10) / 10;
  const dateStr = formatFrenchDate(opts.dateIso);

  const verBadge = versionTag
    ? `<span class="pdf-version-pill ${versionTag === 'B' ? 'pdf-ver-b' : 'pdf-ver-a'}">SUJET ${versionTag}</span>`
    : '';
  const dysBadge = opts.dysAdapted
    ? `<span class="pdf-version-pill pdf-ver-dys">VERSION ADAPTÉE</span>`
    : '';

  const headerHtml = `
    <div class="pdf-first-header" style="border-left-color:${isCorr ? '#16a34a' : (versionTag === 'B' ? '#7c3aed' : '#1e3a5f')};">
      <div class="pdf-meta-row">
        <strong>COLLÈGE PAUL HERMANN</strong>
        <span>Mathématiques — ${escapeHtml(getActiveClass().name)}${dateStr ? ` • ${dateStr}` : ''}</span>
      </div>
      ${!isCorr ? `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:8px; flex-wrap:wrap;">
          <div style="font-size:9.8pt; line-height:1.7;">
            <div><strong>Nom &amp; Prénom :</strong> ............................................................</div>
            <div><strong>Durée :</strong> ${opts.duration} &nbsp;•&nbsp; <strong>Calculatrice :</strong> ${opts.calcAllowed}</div>
          </div>
          <div style="border:2px solid #1e3a5f; border-radius:8px; padding:8px 18px; text-align:center; background:#ffffff; min-width:110px;">
            <div style="font-size:8pt; font-weight:800; color:#475569; text-transform:uppercase;">Note</div>
            <div style="font-size:15pt; font-weight:900; color:#0f172a; margin-top:2px;">..... / ${fmtFr(totalPts)}</div>
          </div>
        </div>` : ''}
      <div class="pdf-main-title">${isCorr ? `Corrigé barémé — ${opts.title}` : opts.title} (${fmtFr(totalPts)} points) ${verBadge}${dysBadge}</div>
    </div>`;

  let bodyHtml = '';
  indices.forEach((gIdx, idx) => {
    const item = flatExercises[gIdx];
    const exo = (exoOverrideMap && exoOverrideMap[gIdx]) ? exoOverrideMap[gIdx] : item.exo;
    const pts = evalSelection[gIdx];
    const hintHtml = (!isCorr && opts.hints) ? `<div class="pdf-hint"><strong>💡 Coup de pouce :</strong> ${exo.hint}</div>` : '';
    const spacesHtml = (!isCorr && opts.spaces) ? `<div>${'<div class="pdf-line"></div>'.repeat(opts.dysAdapted ? 5 : (opts.compact ? 3 : 5))}</div>` : '';
    bodyHtml += `
      <div class="pdf-exo-item">
        <div class="pdf-exo-head">
          <span class="pdf-exo-title">Exercice ${idx + 1} — ${exo.title}</span>
          <span class="pdf-badge" style="background:#e0e7ff; color:#312e81; border:1px solid #a5b4fc; font-weight:800;">${fmtFr(pts)} point${pts > 1 ? 's' : ''}</span>
        </div>
        ${isCorr ? buildPrintableCorrection(exo, opts.barModels) : `<div class="statement">${exo.statement}</div>${hintHtml}${spacesHtml}`}
      </div>`;
  });

  return `${headerHtml}${bodyHtml}<div class="pdf-footer">Collège Paul Hermann • Classe : ${escapeHtml(getActiveClass().name)} • ${escapeHtml(opts.title)}${versionTag ? ` • Sujet ${versionTag}` : ''}${opts.dysAdapted ? ' • Version adaptée' : ''}</div>`;
}

function buildEvalPdfBodyRaw() {
  const opts = {
    title: document.getElementById('evalTitleInput').value.trim() || `Évaluation — ${getChapterById(activeChapterId).title}`,
    duration: document.getElementById('evalDurationInput').value.trim() || '45 min',
    calcAllowed: document.getElementById('evalCalcSelect').value,
    dateIso: document.getElementById('evalDateInput').value,
    docType: document.getElementById('evalDocType').value,
    compact: document.getElementById('evalOptCompact').checked,
    spaces: document.getElementById('evalOptSpaces').checked,
    hints: document.getElementById('evalOptHints').checked,
    abMode: document.getElementById('evalOptAB') ? document.getElementById('evalOptAB').checked : false,
    dysAdapted: document.getElementById('evalOptDys') ? document.getElementById('evalOptDys').checked : false,
    barModels: chapterHasBarModels(getChapterById(activeChapterId)) && document.getElementById('evalOptBarModels').checked
  };
  let body = '';
  if (!opts.abMode) {
    if (opts.docType === 'subject') body = buildEvalPdfSection('subject', opts);
    else if (opts.docType === 'correction') body = buildEvalPdfSection('correction', opts);
    else body = buildEvalPdfSection('subject', opts) + `<div class="pdf-page-break"></div>` + buildEvalPdfSection('correction', opts);
  } else {
    const neededKeys = Object.keys(evalSelection).map(Number);
    if (neededKeys.some(k => !evalSubjectBCache[k])) buildEvalSubjectBVariants();
    if (opts.docType === 'subject') {
      body = buildEvalPdfSection('subject', opts, 'A') + `<div class="pdf-page-break"></div>` + buildEvalPdfSection('subject', opts, 'B', evalSubjectBCache);
    } else if (opts.docType === 'correction') {
      body = buildEvalPdfSection('correction', opts, 'A') + `<div class="pdf-page-break"></div>` + buildEvalPdfSection('correction', opts, 'B', evalSubjectBCache);
    } else {
      body = buildEvalPdfSection('subject', opts, 'A')
        + `<div class="pdf-page-break"></div>` + buildEvalPdfSection('correction', opts, 'A')
        + `<div class="pdf-page-break"></div>` + buildEvalPdfSection('subject', opts, 'B', evalSubjectBCache)
        + `<div class="pdf-page-break"></div>` + buildEvalPdfSection('correction', opts, 'B', evalSubjectBCache);
    }
  }
  return { body, opts };
}
function buildEvalPdfBody() {
  const raw = buildEvalPdfBodyRaw();
  const live = document.getElementById('evalLivePreview');
  if (editedSheetState.eval && live && live.innerHTML.trim()) {
    return { body: live.innerHTML, opts: raw.opts };
  }
  return raw;
}

function openEvalPrintWindow() {
  if (Object.keys(evalSelection).length === 0) {
    document.getElementById('evalStatusBar').classList.add('show');
    document.getElementById('evalStatusText').textContent = '⚠️ Sélectionne au moins un exercice pour générer l’évaluation.';
    return;
  }
  const { body, opts } = buildEvalPdfBody();
  const win = window.open('', '_blank', 'width=960,height=800');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${getFullPdfCss(opts.compact, opts.dysAdapted)}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${opts.title}</title><style>${getFullPdfCss(opts.compact, opts.dysAdapted)}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

async function downloadEvalPdf() {
  const statusBar = document.getElementById('evalStatusBar');
  const statusText = document.getElementById('evalStatusText');
  const btn = document.getElementById('btnDownloadEvalPdf');

  if (Object.keys(evalSelection).length === 0) {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Sélectionne au moins un exercice pour générer l’évaluation.';
    return;
  }
  if (typeof html2pdf === 'undefined') {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Mode hors ligne : ouverture de l’impression PDF native...';
    setTimeout(openEvalPrintWindow, 400);
    return;
  }

  const ch = getChapterById(activeChapterId);
  const { body, opts } = buildEvalPdfBody();
  const suffix = (opts.abMode ? '_AB' : '') + (opts.dysAdapted ? '_Adapte' : '');
  const filename = `Evaluation_${ch.id}_${getActiveClass().name.replace(/\s+/g, '')}${suffix}_Paul_Hermann.pdf`;

  statusBar.classList.add('show');
  statusText.textContent = '⏳ Génération du PDF d’évaluation en cours...';
  btn.disabled = true;

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed; left:-99999px; top:0; width:182mm; background:#fff; z-index:-1;';
  container.innerHTML = `<style>${getFullPdfCss(opts.compact, opts.dysAdapted)}</style><div class="pdf-root">${body}</div>`;
  convertMathMLForCanvas(container);
  document.body.appendChild(container);

  try {
    await html2pdf().set({
      margin: [12, 14, 14, 14],
      filename,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    }).from(container.querySelector('.pdf-root')).save();
    statusText.textContent = '✅ Évaluation PDF téléchargée avec succès !';
  } catch (err) {
    statusText.textContent = '⚠️ Ouverture de l’impression PDF native...';
    openEvalPrintWindow();
  } finally {
    document.body.removeChild(container);
    btn.disabled = false;
  }
}


/* ==================== GÉNÉRATEUR DE FLASHCARDS IMPRIMABLES (PDF RECTO-VERSO) ==================== */
let fcCards = [];
let fcCurrentPool = [];

function openFlashcardsModal(origin = 'session') {
  const chSel = document.getElementById('fcChapterSelect');
  if (chSel && chSel.options.length === 0) {
    chSel.innerHTML = CHAPTERS.map(ch => `<option value="${ch.id}">${ch.tag} — ${ch.title}</option>`).join('');
  }
  if (chSel && activeChapterId) chSel.value = activeChapterId;

  const srcSel = document.getElementById('fcSourceSelect');
  if (srcSel) {
    srcSel.value = origin === 'hub' ? 'automatismes' : 'chapter';
  }
  const pSel = document.getElementById('fcPeriodSelect');
  if (pSel && activeSequence) pSel.value = String(activeSequence.period);

  document.getElementById('fcStatusBar').classList.remove('show');
  document.getElementById('btnDownloadFcPdf').disabled = false;
  onFcConfigChange();
  document.getElementById('flashcardsModal').classList.add('open');
}

function closeFlashcardsModal() {
  document.getElementById('flashcardsModal').classList.remove('open');
}

function buildFcGeneratorPool() {
  const source = document.getElementById('fcSourceSelect').value;
  const chId = document.getElementById('fcChapterSelect').value || activeChapterId;
  const period = document.getElementById('fcPeriodSelect').value;
  const ch = getChapterById(chId);

  const chGens = (ch && Array.isArray(ch.flashGenerators) && ch.flashGenerators.length > 0)
    ? ch.flashGenerators.map(fn => () => {
        const q = fn();
        return { ...q, tag: ch.title };
      })
    : GLOBAL_FLASH_GENERATORS.map(fn => () => ({ ...fn(), tag: 'Maths 4e' }));

  const makeAutoGen = (it) => () => {
    const q = it.gen();
    return { ...q, tag: `Item #${it.n} (P${it.period})`, category: it.title };
  };

  if (source === 'chapter') return chGens;

  if (source === 'fragiles') {
    const cls = getActiveClass();
    const counts = getAutoStatusCounts(cls);
    const targets = new Set([...counts.red, ...counts.orange]);
    const list = AUTOMATISMES_BANK.filter(it => targets.has(it.n));
    if (list.length > 0) return list.map(makeAutoGen);
    return AUTOMATISMES_BANK.map(makeAutoGen);
  }

  if (source === 'automatismes') {
    const list = period === 'all'
      ? AUTOMATISMES_BANK
      : AUTOMATISMES_BANK.filter(it => String(it.period) === String(period));
    return (list.length ? list : AUTOMATISMES_BANK).map(makeAutoGen);
  }

  // mix
  const autoPool = AUTOMATISMES_BANK.map(makeAutoGen);
  return [...chGens, ...autoPool];
}

function onFcConfigChange() {
  const source = document.getElementById('fcSourceSelect').value;
  document.getElementById('fcChapterWrap').style.display = (source === 'chapter' || source === 'mix') ? 'flex' : 'none';
  document.getElementById('fcPeriodWrap').style.display = (source === 'automatismes') ? 'flex' : 'none';
  regenerateFcCards();
}

function regenerateFcCards() {
  const count = parseInt(document.getElementById('fcCountSelect').value, 10) || 8;
  fcCurrentPool = buildFcGeneratorPool();
  const shuffled = shuffle(fcCurrentPool);
  fcCards = [];
  for (let i = 0; i < count; i++) {
    const gen = shuffled[i % shuffled.length];
    fcCards.push({ ...gen(), _gen: gen });
  }
  renderFcPreview();
}

function rerollSingleFcCard(idx) {
  if (!fcCards[idx] || !fcCurrentPool.length) return;
  const gen = fcCards[idx]._gen || pick(fcCurrentPool);
  fcCards[idx] = { ...gen(), _gen: gen };
  renderFcPreview();
}

function renderFcPreview() {
  const layout = document.getElementById('fcLayoutSelect').value;
  const showDetail = document.getElementById('fcOptDetail').checked;
  const infoBadge = document.getElementById('fcInfoBadge');
  const tip = document.getElementById('fcPrintTip');

  const pagesCount = layout === 'duplex'
    ? `${Math.ceil(fcCards.length / 8) * 2} pages A4 (${Math.ceil(fcCards.length / 8)} recto + ${Math.ceil(fcCards.length / 8)} verso miroir)`
    : `${Math.ceil(fcCards.length / 4)} page${Math.ceil(fcCards.length / 4) > 1 ? 's' : ''} A4 (4 cartes pliables/page)`;
  if (infoBadge) infoBadge.textContent = `${fcCards.length} cartes • ${pagesCount}`;
  if (tip) {
    tip.textContent = layout === 'duplex'
      ? '💡 En mode Recto-Verso, imprime en « Retourner sur le bord long » : les réponses tombent exactement au dos de chaque question !'
      : '💡 En mode Pliage au milieu, imprime en recto simple : découpe chaque bande horizontale puis plie sur le trait central !';
  }

  const grid = document.getElementById('fcPreviewGrid');
  if (!grid) return;
  grid.innerHTML = fcCards.map((c, i) => `
    <div class="fc-preview-card">
      <div class="fc-prev-head">
        <span>Carte #${i + 1} • ${c.tag || c.category || '4e'}</span>
        <button type="button" class="fc-reroll-btn" onclick="rerollSingleFcCard(${i})" title="Générer une autre valeur pour cette carte">🎲</button>
      </div>
      <div class="fc-prev-body">
        <div class="fc-prev-side fc-prev-recto">
          <div style="font-size:0.68rem; font-weight:800; color:#4338ca; text-transform:uppercase;">Recto (Question)</div>
          <div class="fc-prev-content">${c.question}</div>
        </div>
        <div class="fc-prev-side fc-prev-verso">
          <div style="font-size:0.68rem; font-weight:800; color:#15803d; text-transform:uppercase;">Verso (Réponse)</div>
          <div class="fc-prev-content" style="font-weight:900; font-size:0.98rem;">${c.answer}</div>
          ${showDetail && c.detail ? `<div class="fc-prev-content" style="font-size:0.78rem; color:#334155;">${c.detail}</div>` : ''}
        </div>
      </div>
    </div>`).join('');
}

function getFlashcardsPrintCss() {
  return `
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, Arial, sans-serif; color: #0f172a; margin: 0; background: #fff; }
    .fc-sheet { width: 100%; page-break-after: always; break-after: page; }
    .fc-sheet:last-child { page-break-after: auto; break-after: auto; }
    .fc-sheet-title { display: flex; justify-content: space-between; align-items: center; font-size: 8.5pt; font-weight: 800; color: #475569; margin-bottom: 4mm; padding-bottom: 2mm; border-bottom: 1px solid #cbd5e1; }
    .fc-grid-duplex { display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(4, 62mm); gap: 3mm; }
    .fc-grid-fold { display: grid; grid-template-columns: 1fr; grid-template-rows: repeat(4, 62mm); gap: 3mm; }
    .fc-fold-row { display: grid; grid-template-columns: 1fr 1fr; border: 1.5px dashed #475569; border-radius: 6px; overflow: hidden; }
    .fc-card { border: 1.5px dashed #475569; border-radius: 6px; padding: 3.5mm 4.5mm; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; background: #ffffff; }
    .fc-fold-row .fc-card { border: none; border-radius: 0; }
    .fc-fold-row .fc-card.fc-recto { border-right: 1.5px dotted #94a3b8; }
    .fc-card.fc-verso { background: #f0fdf4; }
    .fc-card-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 7.2pt; font-weight: 800; color: #4338ca; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 1.5mm; }
    .fc-card-top span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .fc-card.fc-verso .fc-card-top { color: #15803d; border-bottom-color: #bbf7d0; }
    .fc-card-main { flex: 1; display: flex; align-items: center; justify-content: center; padding: 2mm 0; min-height: 0; overflow: hidden; }
    .fc-card-content { display: block; width: 100%; text-align: center; font-size: 10.5pt; font-weight: 600; line-height: 1.42; white-space: normal; word-break: normal; overflow-wrap: break-word; }
    .fc-card-content.is-long { font-size: 9.2pt; line-height: 1.35; }
    .fc-card-content p { margin: 0 0 2mm 0; }
    .fc-card-content p:last-child { margin-bottom: 0; }
    .fc-card-content .flash-lead { font-size: 0.92em; color: #334155; margin-bottom: 2mm; }
    .fc-card-content .flash-ask { font-weight: 700; color: #0f172a; }
    .fc-card-ans { display: inline-block; max-width: 100%; font-size: 12.5pt; font-weight: 900; color: #14532d; background: #dcfce7; border: 1.5px solid #86efac; border-radius: 6px; padding: 1.8mm 4.5mm; margin-bottom: 2mm; line-height: 1.3; }
    .fc-card-detail { display: block; width: 100%; font-size: 8.6pt; color: #334155; font-weight: 600; line-height: 1.35; }
    .fc-card-foot { font-size: 6.8pt; color: #64748b; text-align: right; font-weight: 700; }
    .fc-card svg { display: block; margin: 2mm auto 0; max-width: 100%; max-height: 26mm; height: auto; }
    .flash-mini-table, .math-table { border-collapse: collapse; margin: 2mm auto 0; font-size: 8.6pt; }
    .flash-mini-table td, .math-table td, .math-table th { border: 1.2px solid #1e293b; padding: 1.5mm 4mm; text-align: center; font-weight: 700; }
    .x-var { color: #4338ca; font-style: italic; font-weight: 800; }
    .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 3px; line-height: 1.1; }
    .frac .num { border-bottom: 1.5px solid #0f172a; padding: 0 4px 1px; white-space: nowrap; }
    .frac .den { padding: 1px 4px 0; white-space: nowrap; }
    .sqrt-cv { display: inline-flex; align-items: baseline; white-space: nowrap; }
    .sqrt-cv-sym { font-weight: 800; margin-right: 1px; }
    .sqrt-cv-rad { border-top: 1.5px solid currentColor; padding: 0 2px; line-height: 1.15; }
    .math-cv-wrap { display: inline; }
    math.math-native { font-family: "Cambria Math", "STIX Two Math", "Latin Modern Math", "DejaVu Math TeX Gyre", math; font-weight: 500; color: inherit; }
    math.math-sqrt { font-size: 1.08em; vertical-align: baseline; margin: 0 1px; }
    math.math-frac { font-size: 1.12em; vertical-align: middle; margin: 0 2px; }
    math.math-native mi.math-x { color: #4338ca; font-weight: 700; }
  `;
}

function buildFlashcardsPrintableBody() {
  const layout = document.getElementById('fcLayoutSelect').value;
  const showDetail = document.getElementById('fcOptDetail').checked;
  const clsName = escapeHtml(getActiveClass().name);
  const srcVal = document.getElementById('fcSourceSelect').value;
  const ch = getChapterById(document.getElementById('fcChapterSelect').value || activeChapterId);
  const titleLabel = srcVal === 'chapter' ? ch.title : (srcVal === 'fragiles' ? `Remédiation ${clsName}` : 'Automatismes 4e');

  const isLongHtml = (html) => {
    const plain = String(html || '').replace(/<[^>]+>/g, '');
    return plain.length > 72 || /<svg|<table|<br/i.test(html || '');
  };

  const renderRecto = (c, num) => `
    <div class="fc-card fc-recto">
      <div class="fc-card-top"><span>QUESTION #${num}</span><span>${c.tag || c.category || '4e'}</span></div>
      <div class="fc-card-main">
        <div class="fc-card-content ${isLongHtml(c.question) ? 'is-long' : ''}">${c.question}</div>
      </div>
      <div class="fc-card-foot">Collège Paul Hermann • Maths 4e</div>
    </div>`;

  const renderVerso = (c, num) => `
    <div class="fc-card fc-verso">
      <div class="fc-card-top"><span>RÉPONSE #${num}</span><span>${c.tag || c.category || '4e'}</span></div>
      <div class="fc-card-main">
        <div class="fc-card-content ${isLongHtml(c.detail) ? 'is-long' : ''}">
          <div class="fc-card-ans">${c.answer}</div>
          ${showDetail && c.detail ? `<div class="fc-card-detail">${c.detail}</div>` : ''}
        </div>
      </div>
      <div class="fc-card-foot">✓ Correction • Carte #${num}</div>
    </div>`;

  let html = '';
  if (layout === 'duplex') {
    for (let offset = 0; offset < fcCards.length; offset += 8) {
      const slice = fcCards.slice(offset, offset + 8);
      // Page Recto
      html += `
        <div class="fc-sheet">
          <div class="fc-sheet-title"><span>🃏 FLASHCARDS — ${titleLabel} (${clsName}) • RECTO (Questions)</span><span>✂️ Découper sur les pointillés</span></div>
          <div class="fc-grid-duplex">
            ${slice.map((c, i) => renderRecto(c, offset + i + 1)).join('')}
          </div>
        </div>`;
      // Page Verso (colonnes inversées par paire [1,0], [3,2], [5,4], [7,6] pour impression bord long)
      const mirrored = [];
      for (let r = 0; r < 8; r += 2) {
        const leftCard = slice[r];
        const rightCard = slice[r + 1];
        mirrored.push(rightCard ? renderVerso(rightCard, offset + r + 2) : `<div class="fc-card" style="border-color:transparent;"></div>`);
        mirrored.push(leftCard ? renderVerso(leftCard, offset + r + 1) : `<div class="fc-card" style="border-color:transparent;"></div>`);
      }
      html += `
        <div class="fc-sheet">
          <div class="fc-sheet-title"><span>✅ FLASHCARDS — ${titleLabel} (${clsName}) • VERSO (Réponses — miroir bord long)</span><span>Imprimer recto-verso bord long</span></div>
          <div class="fc-grid-duplex">${mirrored.join('')}</div>
        </div>`;
    }
  } else {
    for (let offset = 0; offset < fcCards.length; offset += 4) {
      const slice = fcCards.slice(offset, offset + 4);
      html += `
        <div class="fc-sheet">
          <div class="fc-sheet-title"><span>🃏 FLASHCARDS PLIABLES — ${titleLabel} (${clsName})</span><span>✂️ Découper les bandes, plier au centre</span></div>
          <div class="fc-grid-fold">
            ${slice.map((c, i) => `<div class="fc-fold-row">${renderRecto(c, offset + i + 1)}${renderVerso(c, offset + i + 1)}</div>`).join('')}
          </div>
        </div>`;
    }
  }
  return html;
}

function openFcPrintWindow() {
  const body = buildFlashcardsPrintableBody();
  const css = getFlashcardsPrintCss();
  const win = window.open('', '_blank', 'width=960,height=800');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Flashcards Maths 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

async function downloadFcPdf() {
  const statusBar = document.getElementById('fcStatusBar');
  const statusText = document.getElementById('fcStatusText');
  const btn = document.getElementById('btnDownloadFcPdf');

  if (typeof html2pdf === 'undefined') {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Mode hors ligne : ouverture de l’impression PDF native...';
    setTimeout(openFcPrintWindow, 400);
    return;
  }

  const body = buildFlashcardsPrintableBody();
  const css = getFlashcardsPrintCss();
  const filename = `Flashcards_Maths_4e_${getActiveClass().name.replace(/\s+/g, '')}_Paul_Hermann.pdf`;

  statusBar.classList.add('show');
  statusText.textContent = '⏳ Génération du PDF de flashcards en cours...';
  btn.disabled = true;

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed; left:-99999px; top:0; width:190mm; background:#fff; z-index:-1;';
  container.innerHTML = `<style>${css}</style><div class="fc-pdf-root">${body}</div>`;
  convertMathMLForCanvas(container);
  document.body.appendChild(container);

  try {
    await html2pdf().set({
      margin: [10, 10, 10, 10],
      filename,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    }).from(container.querySelector('.fc-pdf-root')).save();
    statusText.textContent = '✅ Flashcards PDF téléchargées avec succès !';
  } catch (err) {
    statusText.textContent = '⚠️ Ouverture de l’impression PDF native...';
    openFcPrintWindow();
  } finally {
    document.body.removeChild(container);
    btn.disabled = false;
  }
}


/* ==================== IMPRESSION DU BILAN DE CLASSE ==================== */
function printClassBilan() {
  const cls = getActiveClass();
  const bodyEl = document.getElementById('classBilanBody');
  if (!bodyEl) return;
  const clone = bodyEl.cloneNode(true);
  clone.querySelectorAll('.bilan-no-print, button').forEach(el => el.remove());
  const dateStr = new Date().toLocaleDateString('fr-FR');
  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Bilan ${escapeHtml(cls.name)} — Maths 4e</title>
    <style>
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 18px 24px; line-height: 1.45; }
      h1 { font-size: 16pt; color: #1e3a5f; border-bottom: 2px solid #1e3a5f; padding-bottom: 6px; margin-bottom: 14px; }
      .rgpd-card { border: 1.5px solid #cbd5e1; border-left: 5px solid #4f46e5; border-radius: 8px; padding: 10px 14px; margin-bottom: 12px; page-break-inside: avoid; }
      .rgpd-card h3 { margin: 0 0 6px 0; font-size: 11pt; }
      .cguide-table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
      .cguide-table th, .cguide-table td { border: 1px solid #94a3b8; padding: 6px 8px; text-align: left; }
      .cguide-table thead th { background: #1e293b; color: #fff; }
      ul { margin: 4px 0; padding-left: 20px; }
    </style></head><body>
    <h1>Collège Paul Hermann • Bilan Mathématiques 4<sup>e</sup> — ${escapeHtml(cls.name)} (${dateStr})</h1>
    ${clone.innerHTML}
    </body></html>`;
  const win = window.open('', '_blank', 'width=900,height=750');
  if (win) {
    win.document.open(); win.document.write(html); win.document.close(); win.focus();
    setTimeout(() => win.print(), 300);
  }
}
