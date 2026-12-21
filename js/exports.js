/* ==================== CHARGEMENT À LA DEMANDE DE html2pdf (ZERO-CDN AU DÉMARRAGE — v209) ==================== */
let _phHtml2PdfPromise = null;
function ensureHtml2PdfReady(statusBar, statusText) {
  if (typeof html2pdf !== 'undefined') return Promise.resolve(true);
  if (!navigator.onLine) return Promise.resolve(false);
  if (_phHtml2PdfPromise) return _phHtml2PdfPromise;
  if (statusBar) statusBar.classList.add('show');
  if (statusText) statusText.textContent = '⏳ Chargement du moteur PDF (1re utilisation)…';
  _phHtml2PdfPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => { if (!settled) { settled = true; resolve(ok); } };
    const timer = setTimeout(() => finish(typeof html2pdf !== 'undefined'), 4500);
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    s.crossOrigin = 'anonymous';
    s.referrerPolicy = 'no-referrer';
    s.onload = () => { clearTimeout(timer); finish(typeof html2pdf !== 'undefined'); };
    s.onerror = () => { clearTimeout(timer); _phHtml2PdfPromise = null; finish(false); };
    document.head.appendChild(s);
  });
  return _phHtml2PdfPromise;
}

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

  const activeCls = getActiveClass();
  const objCh = (typeof getObjectifsChapter === 'function') ? getObjectifsChapter(activeChapterId) : null;
  const todayObjIds = (activeCls && activeCls.objectifsToday && Array.isArray(activeCls.objectifsToday[activeChapterId]))
    ? activeCls.objectifsToday[activeChapterId]
    : [];
  const todayObjItems = (objCh && Array.isArray(objCh.items))
    ? objCh.items.filter(it => todayObjIds.includes(it.id))
    : [];

  const pronoteText = [
    `COLLÈGE PAUL HERMANN — MATHÉMATIQUES ${activeCls.name}${dateStr ? ` (${dateStr})` : ''}`,
    `Chapitre : ${activeSequence ? `${activeSequence.periodLabel} — ${activeSequence.code} : ${activeSequence.title}` : chapter.pronoteChapter}`,
    ...(todayObjItems.length ? [``, `🎯 OBJECTIFS DU JOUR (BO 2026) :`, todayObjItems.map(it => `• ${it.text}`).join('\n')] : []),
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
  const _expStepsTxt = (exo.steps || []).map(s => `${s.title || ''} ${s.calc || ''} ${s.response || ''}`).join(' ');
  const _expChMeta = (typeof activeChapterId !== 'undefined' ? activeChapterId : '') + ' ' + (exo.title || '');
  const _expGeoSvg = (typeof window.renderPythThalesCorrectionSvgHtml === 'function')
    ? window.renderPythThalesCorrectionSvgHtml(exo.statement || '', _expStepsTxt, exo.hint || '', _expChMeta, { compact: true })
    : '';
  return `${_expGeoSvg}<div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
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
const editedSheetState = { pdf: false, eval: false, pdt: false, dnb: false, carnet: false };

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
    .pdf-qr-strip { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 8px 0 12px 0; padding: 8px 10px; background: #f8fafc; border: 1.5px solid #cbd5e1; border-radius: 8px; page-break-inside: avoid; }
    .pdf-qr-strip-title { font-size: 8.5pt; font-weight: 800; color: #1e3a5f; flex: 1; min-width: 150px; }
    .pdt-note-box { background: #eff6ff; border: 1px solid #93c5fd; border-left: 4px solid #2563eb; border-radius: 6px; padding: 7px 10px; font-size: 9pt; color: #1e3a8a; margin-bottom: 10px; }
    .pdt-sec-head { padding: 6px 10px; border-radius: 6px 6px 0 0; font-size: 10pt; font-weight: 900; display: flex; justify-content: space-between; align-items: center; margin-top: 10px; page-break-after: avoid; }
    .pdt-sec-1 { background: #dbeafe; color: #1e40af; border: 1px solid #93c5fd; }
    .pdt-sec-2 { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .pdt-sec-3 { background: #f3e8ff; color: #6b21a8; border: 1px solid #d8b4fe; }
    .pdt-table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 8.8pt; }
    .pdt-table th, .pdt-table td { border: 1px solid #94a3b8; padding: 5px 7px; vertical-align: middle; }
    .pdt-table thead th { background: #f1f5f9; color: #0f172a; font-size: 8pt; font-weight: 800; text-transform: uppercase; }
    .pdt-checkbox-cell { text-align: center; font-size: 12pt; width: 34px; }
    .pdt-mastery-cell { text-align: center; white-space: nowrap; font-size: 8.4pt; width: 118px; color: #334155; }
    .pdt-bilan-box { border: 1.5px solid #1e3a5f; border-radius: 8px; padding: 9px 12px; background: #f8fafc; margin-top: 10px; page-break-inside: avoid; }
    .pdt-bilan-title { font-size: 9.5pt; font-weight: 900; color: #1e3a5f; margin-bottom: 6px; }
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
    .mini-table-card table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .mini-table-card td { border: 1px solid #cbd5e1; padding: 4px; text-align: center; }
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
    relTarget = ex.file + (ex.file.includes('?') ? '&' : '?') + 'from=eleves';
    caption = 'Exerciseur en ligne';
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

  if (!(await ensureHtml2PdfReady(statusBar, statusText))) {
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


/* ==================== FICHE MÉTHODE & CARNET FORMULAIRE MULTI-CHAPITRES (v98) ==================== */
let carnetSelectedChapters = new Set();
let methodModalCurrentTab = 'single';

function getMethodSheetPrintCss(dysAdapted = false) {
  return getFullPdfCss(false, dysAdapted) + `
    .method-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
    .method-card { background: #f8fafc; border: 1.5px solid #cbd5e1; border-top: 4px solid #4f46e5; border-radius: 8px; padding: 10px 12px; page-break-inside: avoid; }
    .method-card.full-span { grid-column: 1 / -1; }
    .method-card h3 { margin: 0 0 6px 0; font-size: 10.5pt; color: #0f172a; }
    .method-formula { background: #fff; border: 1px solid #c7d2fe; border-radius: 6px; padding: 7px 10px; text-align: center; font-weight: 700; line-height: 1.5; margin: 5px 0; }
    .method-example { background: #f0fdf4; border: 1px solid #bbf7d0; border-left: 3.5px solid #059669; padding: 6px 8px; font-size: 8.6pt; color: #14532d; border-radius: 5px; margin-top: 5px; line-height: 1.42; }
    .method-warn { background: #fef2f2; border: 1px solid #fca5a5; border-left: 3.5px solid #dc2626; padding: 6px 8px; font-size: 8.8pt; color: #991b1b; border-radius: 5px; margin-top: 5px; }
    .method-squares-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
    .method-sq-pill { background: #fff; border: 1px solid #cbd5e1; border-radius: 4px; padding: 4px; text-align: center; font-size: 8.6pt; font-weight: 700; }
    .carnet-toc-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; border-bottom: 1px dashed #cbd5e1; font-size: 9.6pt; }
  `;
}

function buildQrSnippetForChapterId(chId) {
  if (typeof window.generateQrSvg !== 'function') return '';
  const ex = (typeof getExerciceurForChapter === 'function') ? getExerciceurForChapter(chId) : null;
  const rel = ex && ex.file
    ? ex.file + (ex.file.includes('?') ? '&' : '?') + 'from=eleves'
    : `eleves.html?tab=methodes&ch=${encodeURIComponent(chId)}`;
  const cap = ex && ex.file ? 'Exerciseur' : 'Fiche en ligne';
  let fullUrl = rel;
  try { fullUrl = new URL(rel, window.location.href).href; } catch (e) {}
  const svg = window.generateQrSvg(fullUrl, 58);
  if (!svg) return '';
  return `<div class="pdf-qr-box">${svg}<div class="pdf-qr-cap">${escapeHtml(cap)}</div></div>`;
}

function renderTbiMindMapTab(chId) {
  const sel = document.getElementById('methodMindMapChSel');
  const wrap = document.getElementById('methodMindMapSvgWrap');
  if (!wrap) return;
  if (sel && sel.options.length === 0 && Array.isArray(CHAPTERS)) {
    sel.innerHTML = CHAPTERS.map(c => `<option value="${c.id}">${c.tag} — ${escapeHtml(c.title)}</option>`).join('');
  }
  const targetId = chId || (sel && sel.value) || activeChapterId || (CHAPTERS[0] && CHAPTERS[0].id) || 'produit-en-croix';
  if (sel) sel.value = targetId;
  wrap.innerHTML = typeof buildChapterMindMapSvg === 'function' ? buildChapterMindMapSvg(targetId) : '';
}

function switchMethodModalTab(tab) {
  methodModalCurrentTab = (tab === 'carnet' || tab === 'mindmap') ? tab : 'single';
  document.querySelectorAll('#methodModalTabs .modal-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.methtab === methodModalCurrentTab);
  });
  const sEl = document.getElementById('methodTabSingle');
  const cEl = document.getElementById('methodTabCarnet');
  const mEl = document.getElementById('methodTabMindMap');
  if (sEl) sEl.style.display = methodModalCurrentTab === 'single' ? 'block' : 'none';
  if (cEl) cEl.style.display = methodModalCurrentTab === 'carnet' ? 'block' : 'none';
  if (mEl) mEl.style.display = methodModalCurrentTab === 'mindmap' ? 'block' : 'none';
  if (methodModalCurrentTab === 'mindmap') {
    renderTbiMindMapTab(activeChapterId);
  }
  if (methodModalCurrentTab === 'carnet') {
    if (carnetSelectedChapters.size === 0) {
      if (activeChapterId) carnetSelectedChapters.add(activeChapterId);
      else CHAPTERS.slice(0, 4).forEach(c => carnetSelectedChapters.add(c.id));
    }
    renderCarnetChaptersGrid();
    renderCarnetLivePreview(false);
  }
}

let methodClozeActive = false;
let methodOriginalHtml = '';

function getActiveMethodRawHtml() {
  const ch = getChapterById(activeChapterId);
  if (ch && ch.methodSheetHtml) return ch.methodSheetHtml;
  const allNotions = new Set();
  flatExercises.forEach(it => it.exo.notions.forEach(n => allNotions.add(n)));
  const summaryLines = buildMethodSummary(allNotions).split('\n').map(l => `<p style="margin:6px 0;">${l}</p>`).join('');
  return `<div class="method-card"><h3>📌 L'essentiel du chapitre</h3>${summaryLines}</div>`;
}

function resetMethodClozeUI() {
  methodClozeActive = false;
  const btn = document.getElementById('btnMethodCloze');
  const revBtn = document.getElementById('btnMethodRevealAll');
  const banner = document.getElementById('methodClozeBanner');
  if (btn) {
    btn.className = 'btn btn-secondary';
    btn.textContent = '📝 Leçon à trous (TBI)';
  }
  if (revBtn) revBtn.style.display = 'none';
  if (banner) banner.classList.remove('show');
}

function updateMethodClozeCounter() {
  const container = document.getElementById('methodSheetContent');
  const counterEl = document.getElementById('methodClozeCounter');
  const revBtn = document.getElementById('btnMethodRevealAll');
  if (!container) return;
  const blanks = Array.from(container.querySelectorAll('.cloze-blank'));
  const revealed = blanks.filter(b => b.classList.contains('revealed')).length;
  if (counterEl) counterEl.textContent = `${revealed} / ${blanks.length} révélés`;
  if (revBtn) {
    revBtn.textContent = (blanks.length > 0 && revealed === blanks.length) ? '🙈 Tout masquer' : '👁️ Tout révéler';
  }
}

function buildClozeHtmlFromRaw(rawHtml, forPrint = false) {
  const wrap = document.createElement('div');
  wrap.innerHTML = rawHtml;

  wrap.querySelectorAll('.method-card strong').forEach(st => {
    if (st.closest('h3') || st.closest('.method-example') || st.closest('.method-formula') || st.closest('svg')) return;
    const txt = (st.textContent || '').trim();
    if (!txt || txt.endsWith(':') || txt.length <= 1) return;
    if (forPrint) {
      const len = Math.max(8, Math.min(26, Math.round(txt.length * 1.15)));
      const line = document.createElement('span');
      line.className = 'cloze-print-blank';
      line.style.minWidth = `${Math.max(44, len * 5.2)}px`;
      line.innerHTML = '&nbsp;';
      st.replaceWith(line);
    } else {
      const sp = document.createElement('span');
      sp.className = 'cloze-blank';
      sp.setAttribute('role', 'button');
      sp.setAttribute('tabindex', '0');
      sp.title = 'Cliquer pour révéler';
      sp.innerHTML = st.outerHTML;
      st.replaceWith(sp);
    }
  });

  wrap.querySelectorAll('.method-formula').forEach(fm => {
    if (forPrint) {
      fm.innerHTML = `<div class="cloze-print-formula">&nbsp;</div>`;
    } else {
      const inner = fm.innerHTML;
      fm.innerHTML = `<span class="cloze-blank cloze-formula-blank" role="button" tabindex="0" title="Cliquer pour révéler la formule">${inner}</span>`;
    }
  });

  wrap.querySelectorAll('.method-example').forEach(ex => {
    const firstStrong = ex.querySelector('strong');
    const keepLabel = firstStrong && /exemple/i.test(firstStrong.textContent || '') ? firstStrong.outerHTML : '<strong>💡 Exemple :</strong>';
    const clone = ex.cloneNode(true);
    const cloneStrong = clone.querySelector('strong');
    if (cloneStrong && /exemple/i.test(cloneStrong.textContent || '')) cloneStrong.remove();
    const restHtml = clone.innerHTML.replace(/^\s*(?:<br\s*\/?>)+/i, '').trim();
    if (!restHtml) return;
    if (forPrint) {
      ex.innerHTML = `${keepLabel}<div class="cloze-print-ex-lines"><div></div><div></div></div>`;
    } else {
      ex.innerHTML = `${keepLabel} <span class="cloze-blank cloze-ex-span" role="button" tabindex="0" title="Cliquer pour révéler l'exemple">${restHtml}</span>`;
    }
  });

  return wrap.innerHTML;
}

function bindMethodClozeClicks(container) {
  if (!container) return;
  container.querySelectorAll('.cloze-blank').forEach(el => {
    const toggle = () => {
      el.classList.toggle('revealed');
      updateMethodClozeCounter();
    };
    el.addEventListener('click', toggle);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });
}

function toggleMethodClozeMode() {
  const container = document.getElementById('methodSheetContent');
  if (!container) return;
  setSheetEditState('methodSheetContent', 'btnEditMethod', 'methodEditBanner', false);

  if (!methodClozeActive) {
    methodOriginalHtml = container.innerHTML;
    container.innerHTML = buildClozeHtmlFromRaw(methodOriginalHtml, false);
    bindMethodClozeClicks(container);
    methodClozeActive = true;
    const btn = document.getElementById('btnMethodCloze');
    const revBtn = document.getElementById('btnMethodRevealAll');
    const banner = document.getElementById('methodClozeBanner');
    if (btn) {
      btn.className = 'btn btn-primary';
      btn.textContent = '📖 Revenir à la fiche complète';
    }
    if (revBtn) revBtn.style.display = 'inline-flex';
    if (banner) banner.classList.add('show');
    updateMethodClozeCounter();
  } else {
    container.innerHTML = methodOriginalHtml || getActiveMethodRawHtml();
    resetMethodClozeUI();
  }
}

function toggleAllMethodClozes() {
  const container = document.getElementById('methodSheetContent');
  if (!container || !methodClozeActive) return;
  const blanks = Array.from(container.querySelectorAll('.cloze-blank'));
  const allRevealed = blanks.length > 0 && blanks.every(b => b.classList.contains('revealed'));
  blanks.forEach(b => b.classList.toggle('revealed', !allRevealed));
  updateMethodClozeCounter();
}

function printMethodCloze2Up() {
  const ch = getChapterById(activeChapterId);
  if (!ch) return;
  const rawHtml = methodClozeActive ? (methodOriginalHtml || getActiveMethodRawHtml()) : document.getElementById('methodSheetContent').innerHTML;
  const clozeBody = buildClozeHtmlFromRaw(rawHtml, true);
  const includeMethodQr = document.getElementById('methodOptQr') ? document.getElementById('methodOptQr').checked : true;
  const methodQrBox = includeMethodQr ? buildPdfQrSnippetForActiveChapter('method') : '';

  const oneHalf = `
    <div class="cloze-half-page">
      <div class="cloze-half-header">
        <div style="flex:1;">
          <div class="cloze-half-meta"><strong>COLLÈGE PAUL HERMANN</strong> • Maths 4<sup>e</sup> • Trace écrite à compléter</div>
          <div class="cloze-half-title">📝 Leçon à trous — ${escapeHtml(ch.title)}</div>
        </div>
        ${methodQrBox}
      </div>
      <div class="cloze-half-content">${clozeBody}</div>
    </div>`;

  const css = getMethodSheetPrintCss(false) + `
    @page { size: A4 portrait; margin: 7mm 8mm; }
    body { margin: 0; padding: 0; font-size: 7.7pt; line-height: 1.28; }
    .cloze-2up-sheet { display: flex; flex-direction: column; justify-content: space-between; min-height: 280mm; }
    .cloze-half-page { border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 8px; background: #fff; page-break-inside: avoid; }
    .cloze-cut-line { border-top: 1.4px dashed #64748b; text-align: center; font-size: 7.5pt; color: #64748b; font-weight: 700; margin: 4mm 0; line-height: 0.1; }
    .cloze-cut-line span { background: #fff; padding: 0 8px; }
    .cloze-half-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-bottom: 1.5px solid #1e3a5f; padding-bottom: 4px; margin-bottom: 6px; }
    .cloze-half-meta { font-size: 7.2pt; color: #475569; }
    .cloze-half-title { font-size: 10pt; font-weight: 900; color: #1e3a5f; margin-top: 1px; }
    .cloze-half-header .pdf-qr-box svg { width: 40px !important; height: 40px !important; }
    .cloze-half-header .pdf-qr-cap { font-size: 5.5pt !important; }
    .cloze-half-content .method-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
    .cloze-half-content .method-card { padding: 5px 7px; border-top-width: 3px; }
    .cloze-half-content .method-card h3 { font-size: 8.4pt; margin-bottom: 3px; }
    .cloze-half-content .method-card ul, .cloze-half-content .method-card p { font-size: 7.3pt !important; margin: 2px 0 !important; line-height: 1.28 !important; }
    .cloze-half-content .svg-row { display: none; }
    .cloze-half-content .method-formula { padding: 4px 6px; margin: 3px 0; }
    .cloze-half-content .method-example { padding: 4px 6px; margin-top: 3px; font-size: 7.2pt; }
    .cloze-half-content .method-warn { padding: 3px 6px; margin-top: 3px; font-size: 7.1pt; }
    .cloze-print-blank { display: inline-block; border-bottom: 1.3px dotted #1e293b; margin: 0 2px; line-height: 1; vertical-align: baseline; }
    .cloze-print-formula { height: 15px; border-bottom: 1.3px dotted #4338ca; margin: 2px 10px; }
    .cloze-print-ex-lines div { height: 13px; border-bottom: 1.3px dotted #15803d; margin-top: 3px; }
  `;

  const body = `<div class="cloze-2up-sheet">${oneHalf}<div class="cloze-cut-line"><span>✂ Découper ici (2 fiches par feuille A4) ✂</span></div>${oneHalf}</div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Leçon à trous (2/page A4) — ${escapeHtml(ch.title)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

function openMethodModal(defaultTab = 'single') {
  const ch = getChapterById(activeChapterId);
  document.getElementById('methodModalTitle').innerHTML = defaultTab === 'carnet'
    ? '📚 Carnet de Méthodes &amp; Formulaire 4<sup>e</sup>'
    : `📖 Fiche Méthode — ${ch.title}`;
  const container = document.getElementById('methodSheetContent');
  resetMethodClozeUI();
  const rawHtml = getActiveMethodRawHtml();
  methodOriginalHtml = rawHtml;
  const dnlTH = document.getElementById('tbiMethodDnlHost');
  if (dnlTH) { dnlTH.style.display = 'none'; dnlTH.innerHTML = ''; }
  const dnlTB = document.getElementById('btnTbiMethodDnl');
  if (dnlTB) dnlTB.classList.remove('btn-indigo');
  container.innerHTML = rawHtml;
  const stBar = document.getElementById('carnetStatusBar');
  if (stBar) stBar.classList.remove('show');
  document.getElementById('methodModal').classList.add('open');
  switchMethodModalTab(defaultTab === 'carnet' ? 'carnet' : 'single');
}

function closeMethodModal() {
  resetMethodClozeUI();
  setSheetEditState('methodSheetContent', 'btnEditMethod', 'methodEditBanner', false);
  setSheetEditState('carnetLivePreview', 'btnEditCarnet', 'carnetEditBanner', false);
  document.getElementById('methodModal').classList.remove('open');
}

function printMethodSheet() {
  const ch = getChapterById(activeChapterId);
  const content = methodClozeActive ? (methodOriginalHtml || getActiveMethodRawHtml()) : document.getElementById('methodSheetContent').innerHTML;
  const win = window.open('', '_blank', 'width=940,height=780');
  const css = getMethodSheetPrintCss(false);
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

function markCarnetPreviewStale() {
  editedSheetState.carnet = false;
}

function onCarnetScopeChange() {
  const scope = document.getElementById('carnetScopeSelect').value;
  const titleEl = document.getElementById('carnetTitleInput');
  if (scope === 'all') {
    carnetSelectedChapters = new Set(CHAPTERS.map(c => c.id));
    if (titleEl) titleEl.value = 'Carnet de Méthodes & Formulaire complet — Mathématiques 4e';
  } else if (/^p[1-5]$/.test(scope)) {
    const pNum = Number(scope.slice(1));
    const mapByCh = getPeriodChapterIdsAndExos(pNum);
    carnetSelectedChapters = new Set(Array.from(mapByCh.keys()));
    if (titleEl) titleEl.value = `Carnet de Méthodes 4e — Période ${pNum}`;
  } else {
    if (titleEl) titleEl.value = 'Carnet de Méthodes & Formulaire — Mathématiques 4e';
  }
  editedSheetState.carnet = false;
  renderCarnetChaptersGrid();
  renderCarnetLivePreview(true);
}

function toggleCarnetChapter(chId, checked) {
  if (checked) carnetSelectedChapters.add(chId);
  else carnetSelectedChapters.delete(chId);
  const scopeSel = document.getElementById('carnetScopeSelect');
  if (scopeSel && scopeSel.value !== 'multi') scopeSel.value = 'multi';
  editedSheetState.carnet = false;
  renderCarnetChaptersGrid();
  renderCarnetLivePreview(true);
}

function selectAllCarnetChapters(selectAll) {
  carnetSelectedChapters = new Set(selectAll ? CHAPTERS.map(c => c.id) : []);
  const scopeSel = document.getElementById('carnetScopeSelect');
  if (scopeSel) scopeSel.value = selectAll ? 'all' : 'multi';
  editedSheetState.carnet = false;
  renderCarnetChaptersGrid();
  renderCarnetLivePreview(true);
}

function renderCarnetChaptersGrid() {
  const grid = document.getElementById('carnetChaptersGrid');
  const badge = document.getElementById('carnetCountBadge');
  if (badge) {
    const n = carnetSelectedChapters.size;
    badge.textContent = `${n} fiche${n > 1 ? 's' : ''} sélectionnée${n > 1 ? 's' : ''}`;
  }
  if (!grid) return;
  grid.innerHTML = CHAPTERS.map(ch => {
    const checked = carnetSelectedChapters.has(ch.id);
    return `
      <label class="eval-ch-chip ${checked ? 'selected' : ''}">
        <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleCarnetChapter('${ch.id}', this.checked)">
        <span>${escapeHtml(ch.tag)} — ${escapeHtml(ch.title)}</span>
      </label>`;
  }).join('');
}

function buildCarnetBodyRaw() {
  const selectedChapters = CHAPTERS.filter(c => carnetSelectedChapters.has(c.id));
  const opts = {
    title: (document.getElementById('carnetTitleInput').value || '').trim() || 'Carnet de Méthodes & Formulaire — Mathématiques 4e',
    includeToc: document.getElementById('carnetOptToc').checked,
    pageBreakEach: document.getElementById('carnetOptPageBreak').checked,
    includeQr: document.getElementById('carnetOptQr').checked,
    dysAdapted: document.getElementById('carnetOptDys').checked
  };
  const dysBadge = opts.dysAdapted ? `<span class="pdf-version-pill pdf-ver-dys">VERSION ADAPTÉE</span>` : '';

  let html = '';
  if (opts.includeToc) {
    let portalQr = '';
    if (opts.includeQr && typeof window.generateQrSvg === 'function') {
      let pUrl = 'eleves.html?tab=methodes';
      try { pUrl = new URL(pUrl, window.location.href).href; } catch (e) {}
      const svg = window.generateQrSvg(pUrl, 66);
      if (svg) portalQr = `<div class="pdf-qr-box">${svg}<div class="pdf-qr-cap">Portail Méthodes</div></div>`;
    }
    html += `
      <div class="pdf-first-header" style="border-left-color:#4f46e5;">
        <div class="pdf-header-flex">
          <div class="pdf-header-main">
            <div class="pdf-meta-row"><strong>COLLÈGE PAUL HERMANN</strong><span>Mathématiques — Niveau 4<sup>e</sup> • ${escapeHtml(getActiveClass().name)}</span></div>
            <div class="pdf-student-row">
              <span><strong>Nom &amp; Prénom :</strong> ..................................................</span>
              <span><strong>Classe :</strong> ${escapeHtml(getActiveClass().name)}</span>
            </div>
            <div class="pdf-main-title">${escapeHtml(opts.title)} ${dysBadge}</div>
          </div>
          ${portalQr}
        </div>
      </div>
      <div style="border:1.5px solid #cbd5e1; border-radius:10px; padding:12px 16px; background:#f8fafc; margin-bottom:12px;">
        <div style="font-size:10.5pt; font-weight:900; color:#1e3a5f; margin-bottom:8px;">📑 Sommaire du carnet (${selectedChapters.length} fiches méthodes)</div>
        ${selectedChapters.map((ch, idx) => `
          <div class="carnet-toc-item">
            <span><strong>Fiche ${idx + 1}</strong> — ${escapeHtml(ch.title)}</span>
            <span style="font-size:8.2pt; font-weight:700; color:#4f46e5;">${escapeHtml(ch.tag)}</span>
          </div>`).join('')}
      </div>`;
  }

  selectedChapters.forEach((ch, idx) => {
    if ((opts.includeToc || idx > 0) && opts.pageBreakEach) {
      html += `<div class="pdf-page-break"></div>`;
    }
    const qrBox = opts.includeQr ? buildQrSnippetForChapterId(ch.id) : '';
    const sheetHtml = ch.methodSheetHtml || `<div class="method-card"><h3>📌 ${escapeHtml(ch.title)}</h3><p>Rappels de cours du chapitre.</p></div>`;
    html += `
      <div class="pdf-first-header" style="margin-top:${idx > 0 && !opts.pageBreakEach ? '14px' : '0'};">
        <div class="pdf-header-flex">
          <div class="pdf-header-main">
            <div class="pdf-meta-row"><strong>COLLÈGE PAUL HERMANN • FICHE ${idx + 1}/${selectedChapters.length}</strong><span>${escapeHtml(ch.tag)} • Niveau 4<sup>e</sup></span></div>
            <div class="pdf-main-title">${escapeHtml(ch.title)}</div>
          </div>
          ${qrBox}
        </div>
      </div>
      ${sheetHtml}`;
  });

  html += `<div class="pdf-footer">Collège Paul Hermann • ${escapeHtml(opts.title)} • Classe : ${escapeHtml(getActiveClass().name)}</div>`;
  return { body: html, opts, count: selectedChapters.length };
}

function buildCarnetBody() {
  const raw = buildCarnetBodyRaw();
  const live = document.getElementById('carnetLivePreview');
  if (editedSheetState.carnet && live && live.innerHTML.trim()) {
    return { body: live.innerHTML, opts: raw.opts, count: raw.count };
  }
  return raw;
}

function renderCarnetLivePreview(forceReset = false) {
  const box = document.getElementById('carnetLivePreview');
  if (!box) return;
  if (carnetSelectedChapters.size === 0) {
    box.innerHTML = `<div style="padding:20px; text-align:center; color:#991b1b; font-weight:700;">⚠️ Coche au moins un chapitre pour générer le carnet de méthodes.</div>`;
    return;
  }
  if (forceReset || !editedSheetState.carnet) {
    setSheetEditState('carnetLivePreview', 'btnEditCarnet', 'carnetEditBanner', false);
    const { body, opts } = buildCarnetBodyRaw();
    box.innerHTML = body;
    box.style.fontFamily = opts.dysAdapted ? "Verdana, 'Trebuchet MS', sans-serif" : '';
    box.style.lineHeight = opts.dysAdapted ? '1.85' : '';
    editedSheetState.carnet = false;
  }
}

function openCarnetPrintWindow() {
  if (carnetSelectedChapters.size === 0) return;
  const { body, opts } = buildCarnetBody();
  const css = getMethodSheetPrintCss(opts.dysAdapted);
  const win = window.open('', '_blank', 'width=960,height=800');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${css}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${escapeHtml(opts.title)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

async function downloadCarnetPdf() {
  const statusBar = document.getElementById('carnetStatusBar');
  const statusText = document.getElementById('carnetStatusText');
  const btn = document.getElementById('btnDownloadCarnetPdf');
  if (carnetSelectedChapters.size === 0) {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Coche au moins un chapitre avant de télécharger le carnet.';
    return;
  }
  if (!(await ensureHtml2PdfReady(statusBar, statusText))) {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Mode hors ligne : ouverture de l’impression PDF native...';
    setTimeout(openCarnetPrintWindow, 400);
    return;
  }
  const { body, opts } = buildCarnetBody();
  const filename = `Carnet_Methodes_4e_${getActiveClass().name.replace(/\s+/g, '')}_Paul_Hermann.pdf`;
  statusBar.classList.add('show');
  statusText.textContent = '⏳ Génération du Carnet de Méthodes PDF...';
  btn.disabled = true;

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed; left:-99999px; top:0; width:182mm; background:#fff; z-index:-1;';
  container.innerHTML = `<style>${getMethodSheetPrintCss(opts.dysAdapted)}</style><div class="pdf-root">${body}</div>`;
  convertMathMLForCanvas(container);
  document.body.appendChild(container);
  try {
    await html2pdf().set({
      margin: [11, 13, 13, 13],
      filename,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    }).from(container.querySelector('.pdf-root')).save();
    statusText.textContent = '✅ Carnet de Méthodes PDF téléchargé !';
  } catch (err) {
    statusText.textContent = '⚠️ Ouverture de l’impression PDF native...';
    openCarnetPrintWindow();
  } finally {
    document.body.removeChild(container);
    btn.disabled = false;
  }
}


/* ==================== GÉNÉRATEUR D'ÉVALUATIONS & RÉVISIONS MULTI-CHAPITRES PDF (v94) ==================== */
let evalCatalog = [];          // [{ key, chId, chTag, chTitle, sheetId, sheetFull, exo }]
let evalCatalogMap = {};       // { key: item }
let evalSelection = {};        // { key: points }
let evalMultiSelectedChapters = new Set();
let evalModalCurrentTab = 'config';
let evalSubjectBCache = {};    // { key: clonedExoVariant }
let evalOrigin = 'session';

function makeEvalExoKey(chId, sheetId, exoNum, idxFallback) {
  return `${chId}::${sheetId || 's'}::${exoNum !== undefined ? exoNum : idxFallback}`;
}

function getPeriodChapterIdsAndExos(periodNum) {
  const p = Number(periodNum);
  const seqs = (typeof SPIRAL_PROGRESSION !== 'undefined' && Array.isArray(SPIRAL_PROGRESSION))
    ? SPIRAL_PROGRESSION.filter(s => Number(s.period) === p)
    : [];
  const byCh = new Map();
  seqs.forEach(s => {
    if (!byCh.has(s.chapterId)) byCh.set(s.chapterId, new Set());
    const set = byCh.get(s.chapterId);
    if (Array.isArray(s.exNums)) s.exNums.forEach(n => set.add(Number(n)));
  });
  return byCh;
}

function buildItemsForChapterList(chapterIds, allowedNumsByCh = null) {
  const items = [];
  chapterIds.forEach(chId => {
    const ch = CHAPTERS.find(c => c.id === chId);
    if (!ch || !Array.isArray(ch.sheets)) return;
    const allowedSet = allowedNumsByCh ? allowedNumsByCh.get(chId) : null;
    ch.sheets.forEach((sheet, sIdx) => {
      (sheet.exercises || []).forEach((exo, eIdx) => {
        if (allowedSet && allowedSet.size > 0 && !allowedSet.has(Number(exo.num))) return;
        const key = makeEvalExoKey(ch.id, sheet.id || sIdx, exo.num, eIdx);
        items.push({
          key,
          chId: ch.id,
          chTag: ch.tag || ch.id,
          chTitle: ch.title || ch.id,
          sheetId: sheet.id || String(sIdx),
          sheetFull: sheet.fullTitle || sheet.title || `Feuille ${sIdx + 1}`,
          exo
        });
      });
    });
  });
  return items;
}

function rebuildEvalCatalog() {
  const scope = document.getElementById('evalScopeSelect') ? document.getElementById('evalScopeSelect').value : 'chapter';
  let items = [];
  if (scope === 'chapter') {
    const chId = (document.getElementById('evalSingleChapterSelect') && document.getElementById('evalSingleChapterSelect').value) || activeChapterId || (CHAPTERS[0] && CHAPTERS[0].id);
    items = buildItemsForChapterList([chId]);
  } else if (scope === 'multi') {
    const chIds = CHAPTERS.map(c => c.id).filter(id => evalMultiSelectedChapters.has(id));
    items = buildItemsForChapterList(chIds);
  } else if (/^p[1-5]$/.test(scope)) {
    const pNum = Number(scope.slice(1));
    const mapByCh = getPeriodChapterIdsAndExos(pNum);
    const chIds = Array.from(mapByCh.keys());
    items = buildItemsForChapterList(chIds, mapByCh);
  }
  evalCatalog = items;
  evalCatalogMap = {};
  items.forEach(it => { evalCatalogMap[it.key] = it; });

  // Supprimer de evalSelection les clés qui ne sont plus dans le catalogue
  Object.keys(evalSelection).forEach(k => {
    if (!evalCatalogMap[k]) delete evalSelection[k];
  });

  // Vérifier si au moins un chapitre du catalogue possède des diagrammes en barres
  const usedChIds = new Set(items.map(it => it.chId));
  const hasBars = Array.from(usedChIds).some(id => chapterHasBarModels(getChapterById(id)));
  const bmWrap = document.getElementById('evalOptBarModelsWrap');
  if (bmWrap) bmWrap.style.display = hasBars ? 'inline-flex' : 'none';
}

function renderEvalMultiChaptersGrid() {
  const grid = document.getElementById('evalMultiChaptersGrid');
  if (!grid) return;
  grid.innerHTML = CHAPTERS.map(ch => {
    const checked = evalMultiSelectedChapters.has(ch.id);
    return `
      <label class="eval-ch-chip ${checked ? 'selected' : ''}">
        <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleEvalMultiChapter('${ch.id}', this.checked)">
        <span>${escapeHtml(ch.tag)} — ${escapeHtml(ch.title)}</span>
      </label>`;
  }).join('');
}

function toggleEvalMultiChapter(chId, checked) {
  if (checked) evalMultiSelectedChapters.add(chId);
  else evalMultiSelectedChapters.delete(chId);
  editedSheetState.eval = false;
  renderEvalMultiChaptersGrid();
  rebuildEvalCatalog();
  renderEvalPicker();
}

function selectAllEvalMultiChapters(selectAll) {
  evalMultiSelectedChapters = new Set(selectAll ? CHAPTERS.map(c => c.id) : []);
  editedSheetState.eval = false;
  renderEvalMultiChaptersGrid();
  rebuildEvalCatalog();
  renderEvalPicker();
}

function getEvalContextLabel() {
  const scope = document.getElementById('evalScopeSelect') ? document.getElementById('evalScopeSelect').value : 'chapter';
  if (scope === 'chapter') {
    const chId = (document.getElementById('evalSingleChapterSelect') && document.getElementById('evalSingleChapterSelect').value) || activeChapterId;
    const ch = getChapterById(chId);
    return ch ? ch.title : 'Mathématiques 4e';
  }
  if (/^p[1-5]$/.test(scope)) {
    return `Bilan Période ${scope.slice(1)}`;
  }
  const n = evalMultiSelectedChapters.size;
  return n > 1 ? `Bilan multi-chapitres (${n} chapitres)` : 'Bilan Mathématiques 4e';
}

function onEvalScopeChange() {
  const scope = document.getElementById('evalScopeSelect').value;
  const singleSel = document.getElementById('evalSingleChapterSelect');
  const multiWrap = document.getElementById('evalMultiChaptersWrap');
  if (singleSel) singleSel.style.display = (scope === 'chapter') ? 'inline-block' : 'none';
  if (multiWrap) multiWrap.style.display = (scope === 'multi') ? 'block' : 'none';
  if (scope === 'multi' && evalMultiSelectedChapters.size === 0) {
    if (activeChapterId) evalMultiSelectedChapters.add(activeChapterId);
    else if (CHAPTERS.length >= 2) { evalMultiSelectedChapters.add(CHAPTERS[0].id); evalMultiSelectedChapters.add(CHAPTERS[1].id); }
    renderEvalMultiChaptersGrid();
  }
  editedSheetState.eval = false;
  rebuildEvalCatalog();
  renderEvalPicker();
}

function onEvalSingleChapterChange() {
  editedSheetState.eval = false;
  rebuildEvalCatalog();
  renderEvalPicker();
}

function onEvalModeTypeChange() {
  const isRev = document.getElementById('evalModeType') && document.getElementById('evalModeType').value === 'revision';
  const qrCb = document.getElementById('evalOptQr');
  if (qrCb && isRev) qrCb.checked = true;
  editedSheetState.eval = false;
  updateEvalTotalBadge();
}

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
  Object.keys(evalSelection).forEach(key => {
    const item = evalCatalogMap[key];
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
      evalSubjectBCache[key] = variant || exo;
    } else {
      evalSubjectBCache[key] = exo;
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
  const keys = Object.keys(evalSelection);
  const regenCount = keys.filter(k => evalCatalogMap[k] && typeof evalCatalogMap[k].exo.generate === 'function').length;
  banner.style.display = 'block';
  banner.innerHTML = `🔀 <strong>Mode A / B actif :</strong> ${regenCount} / ${keys.length} exercice${keys.length > 1 ? 's' : ''} sélectionné${keys.length > 1 ? 's' : ''} (marqués 🎲) auront des <strong>valeurs différentes</strong> dans le Sujet B et son corrigé.`;
}

function markEvalPreviewStale() {
  editedSheetState.eval = false;
}

function renderEvalLivePreview(forceReset = false) {
  const box = document.getElementById('evalLivePreview');
  if (!box) return;
  if (Object.keys(evalSelection).length === 0) {
    box.innerHTML = `<div style="padding:20px; text-align:center; color:#991b1b; font-weight:700;">⚠️ Sélectionne au moins un exercice dans l'onglet « Chapitres, Sélection &amp; Barème ».</div>`;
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

function openEvalModal(origin = 'session') {
  evalOrigin = origin || 'session';
  const singleSel = document.getElementById('evalSingleChapterSelect');
  if (singleSel && singleSel.options.length === 0) {
    singleSel.innerHTML = CHAPTERS.map(ch => `<option value="${ch.id}">${escapeHtml(ch.tag)} — ${escapeHtml(ch.title)}</option>`).join('');
  }
  if (singleSel && activeChapterId) singleSel.value = activeChapterId;

  const scopeSel = document.getElementById('evalScopeSelect');
  if (scopeSel) {
    if (evalOrigin === 'hub') {
      scopeSel.value = 'multi';
      if (evalMultiSelectedChapters.size === 0) {
        CHAPTERS.slice(0, 3).forEach(c => evalMultiSelectedChapters.add(c.id));
      }
    } else {
      scopeSel.value = 'chapter';
    }
  }
  const lvlSel = document.getElementById('evalLevelFilter');
  if (lvlSel) lvlSel.value = 'all';

  renderEvalMultiChaptersGrid();
  const isMulti = scopeSel && scopeSel.value === 'multi';
  const isChapter = !scopeSel || scopeSel.value === 'chapter';
  if (singleSel) singleSel.style.display = isChapter ? 'inline-block' : 'none';
  const multiWrap = document.getElementById('evalMultiChaptersWrap');
  if (multiWrap) multiWrap.style.display = isMulti ? 'block' : 'none';

  rebuildEvalCatalog();

  const ctxLabel = getEvalContextLabel();
  document.getElementById('evalModalTitle').innerHTML = `📝 Générateur d'évaluation &amp; Révision — ${escapeHtml(getActiveClass().name)}`;
  document.getElementById('evalTitleInput').value = `Évaluation — ${ctxLabel}`;
  document.getElementById('evalStatusBar').classList.remove('show');
  document.getElementById('btnDownloadEvalPdf').disabled = false;
  editedSheetState.eval = false;

  if (Object.keys(evalSelection).length === 0 && evalCatalog.length > 0) {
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
  const lvlFilter = document.getElementById('evalLevelFilter') ? document.getElementById('evalLevelFilter').value : 'all';
  const pool = evalCatalog.filter(it => lvlFilter === 'all' || it.exo.level === lvlFilter);
  const src = pool.length ? pool : evalCatalog;
  if (!src.length) { renderEvalPicker(); return; }

  const ctxLabel = getEvalContextLabel();
  const modeSel = document.getElementById('evalModeType');
  const qrCb = document.getElementById('evalOptQr');

  if (preset === 'revision') {
    if (modeSel) modeSel.value = 'revision';
    if (qrCb) qrCb.checked = true;
    if (updateTitle) {
      document.getElementById('evalTitleInput').value = `Fiche de révision — ${ctxLabel}`;
      document.getElementById('evalDurationInput').value = 'Travail personnel';
    }
    const byCh = new Map();
    src.forEach(it => {
      if (!byCh.has(it.chId)) byCh.set(it.chId, []);
      byCh.get(it.chId).push(it);
    });
    const perCh = byCh.size <= 2 ? 4 : (byCh.size <= 4 ? 2 : 1);
    byCh.forEach(list => {
      const step = Math.max(1, Math.floor(list.length / Math.max(1, perCh)));
      let picked = 0;
      for (let i = 0; i < list.length && picked < perCh; i += step) {
        evalSelection[list[i].key] = 4;
        picked++;
      }
    });
    renderEvalPicker();
    return;
  }

  if (modeSel) modeSel.value = 'eval';
  if (preset === 'flash10') {
    if (updateTitle) {
      document.getElementById('evalTitleInput').value = `Interrogation flash — ${ctxLabel}`;
      document.getElementById('evalDurationInput').value = '20 min';
    }
    const count = Math.min(3, src.length);
    const step = Math.max(1, Math.floor(src.length / Math.max(1, count)));
    const picks = [];
    for (let i = 0; i < src.length && picks.length < count; i += step) picks.push(src[i]);
    const pts = count === 2 ? [5, 5] : (count === 1 ? [10] : [3, 3, 4]);
    picks.forEach((it, i) => { evalSelection[it.key] = pts[i] || 3; });
  } else {
    if (updateTitle) {
      document.getElementById('evalTitleInput').value = `Évaluation bilan — ${ctxLabel}`;
      document.getElementById('evalDurationInput').value = '50 min';
    }
    const picks = [];
    const seenGroups = new Set();
    const targetCount = Math.min(6, Math.max(4, Math.min(src.length, 5)));
    // 1er passage : un exercice par chapitre/feuille distinct
    src.forEach(it => {
      const grp = `${it.chId}::${it.sheetId}`;
      if (!seenGroups.has(grp) && picks.length < targetCount) {
        seenGroups.add(grp);
        picks.push(it);
      }
    });
    // 2e passage : compléter si nécessaire
    for (let i = 0; i < src.length && picks.length < Math.min(5, src.length); i++) {
      if (!picks.includes(src[i])) picks.push(src[i]);
    }
    const n = picks.length || 1;
    const basePt = Math.floor((20 / n) * 2) / 2;
    const rem = Math.round((20 - basePt * n) * 10) / 10;
    picks.forEach((it, i) => {
      const extra = (i === n - 1) ? rem : 0;
      evalSelection[it.key] = Math.round((basePt + extra) * 10) / 10;
    });
  }
  renderEvalPicker();
}

function toggleEvalExo(encodedKey) {
  const key = decodeURIComponent(encodedKey);
  editedSheetState.eval = false;
  if (evalSelection[key] !== undefined) delete evalSelection[key];
  else evalSelection[key] = 4;
  renderEvalPicker();
}

function setEvalExoPoints(encodedKey, val) {
  const key = decodeURIComponent(encodedKey);
  editedSheetState.eval = false;
  const num = Math.max(0.5, Math.min(20, Number(val) || 1));
  evalSelection[key] = num;
  updateEvalTotalBadge();
}

function getEvalTotalPoints() {
  return Object.values(evalSelection).reduce((sum, p) => sum + Number(p || 0), 0);
}

function updateEvalTotalBadge() {
  const count = Object.keys(evalSelection).length;
  const isRev = document.getElementById('evalModeType') && document.getElementById('evalModeType').value === 'revision';
  const total = Math.round(getEvalTotalPoints() * 10) / 10;
  const badge = document.getElementById('evalTotalBadge');
  if (isRev) {
    const chCount = new Set(Object.keys(evalSelection).map(k => evalCatalogMap[k] && evalCatalogMap[k].chId).filter(Boolean)).size;
    badge.textContent = `${count} exo${count > 1 ? 's' : ''} • ${chCount} chapitre${chCount > 1 ? 's' : ''} (Révision)`;
    badge.classList.toggle('exact-target', count > 0);
  } else {
    badge.textContent = `${count} exo${count > 1 ? 's' : ''} • Total : ${fmtFr(total)} pt${total > 1 ? 's' : ''}`;
    badge.classList.toggle('exact-target', total === 10 || total === 20);
  }
  updateEvalABInfoBanner();
}

function renderEvalPicker() {
  const picker = document.getElementById('evalExoPicker');
  if (!picker) return;
  const lvlFilter = document.getElementById('evalLevelFilter') ? document.getElementById('evalLevelFilter').value : 'all';
  const isRev = document.getElementById('evalModeType') && document.getElementById('evalModeType').value === 'revision';
  const filtered = evalCatalog.filter(it => lvlFilter === 'all' || it.exo.level === lvlFilter);

  if (!filtered.length) {
    picker.innerHTML = `<div style="padding:18px; text-align:center; color:#64748b; font-weight:700; font-size:0.86rem;">Aucun exercice disponible pour ce filtre. Coche au moins un chapitre ou élargis le filtre de niveau.</div>`;
    updateEvalTotalBadge();
    if (typeof syncAndRenderEvalObjectivesPicker === 'function') syncAndRenderEvalObjectivesPicker();
    return;
  }

  let html = '';
  let lastGroup = null;
  const multiCh = new Set(filtered.map(it => it.chId)).size > 1;

  filtered.forEach(item => {
    const grp = `${item.chId}::${item.sheetId}`;
    if (grp !== lastGroup) {
      const grpTitle = multiCh ? `${escapeHtml(item.chTag)} : ${escapeHtml(item.chTitle)} — ${item.sheetFull}` : item.sheetFull;
      html += `<div class="eval-sheet-title">${grpTitle}</div>`;
      lastGroup = grp;
    }
    const isSel = evalSelection[item.key] !== undefined;
    const pts = isSel ? evalSelection[item.key] : 4;
    const enc = encodeURIComponent(item.key);
    html += `
      <div class="eval-exo-row ${isSel ? 'selected' : ''}">
        <label class="eval-exo-left">
          <input type="checkbox" ${isSel ? 'checked' : ''} onchange="toggleEvalExo('${enc}')">
          <span class="mini-dot ${item.exo.dotClass}"></span>
          <strong style="font-size:0.86rem; white-space:nowrap;">Ex ${item.exo.num}</strong>
          <span style="font-size:0.86rem; color:var(--text-main); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${item.exo.title}</span>
          ${typeof item.exo.generate === 'function' ? '<span title="Possède un générateur de variantes pour le Sujet B" style="font-size:0.78rem;">🎲</span>' : ''}
          <span class="badge ${item.exo.levelClass}" style="font-size:0.68rem; padding:2px 7px;">${item.exo.level}</span>
        </label>
        ${(isSel && !isRev) ? `
          <div class="eval-pts-wrap">
            <input type="number" class="eval-pts-input" min="0.5" max="20" step="0.5" value="${pts}" oninput="setEvalExoPoints('${enc}', this.value)">
            <span>pts</span>
          </div>` : ''}
      </div>`;
  });
  picker.innerHTML = html;
  updateEvalTotalBadge();
  if (typeof syncAndRenderEvalObjectivesPicker === 'function') syncAndRenderEvalObjectivesPicker();
}

function buildMultiChapterQrStrip(chapterIds, includeMethodForSingle = false) {
  if (typeof window.generateQrSvg !== 'function') return '';
  const targets = [];
  const seenFiles = new Set();

  chapterIds.forEach(chId => {
    const ex = (typeof getExerciceurForChapter === 'function') ? getExerciceurForChapter(chId) : null;
    if (ex && ex.file && !seenFiles.has(ex.file)) {
      seenFiles.add(ex.file);
      const rel = ex.file + (ex.file.includes('?') ? '&' : '?') + 'from=eleves';
      targets.push({ rel, cap: ex.badge || ex.title });
    }
  });

  if (includeMethodForSingle && chapterIds.length === 1) {
    targets.push({
      rel: `eleves.html?tab=methodes&ch=${encodeURIComponent(chapterIds[0])}`,
      cap: 'Fiche Méthode'
    });
  }

  let finalTargets = targets;
  if (targets.length === 0 || targets.length > 4) {
    finalTargets = [{ rel: 'eleves.html', cap: 'Portail Élèves 4e (12 exerciseurs)' }];
  }

  const boxes = finalTargets.map(t => {
    let url = t.rel;
    try { url = new URL(t.rel, window.location.href).href; } catch (e) {}
    const svg = window.generateQrSvg(url, 60);
    if (!svg) return '';
    return `<div class="pdf-qr-box">${svg}<div class="pdf-qr-cap">${escapeHtml(t.cap)}</div></div>`;
  }).filter(Boolean).join('');

  if (!boxes) return '';
  return `
    <div class="pdf-qr-strip">
      <div class="pdf-qr-strip-title">📱 <strong>S'entraîner &amp; réviser en ligne :</strong><br><span style="font-weight:600; color:#475569; font-size:7.8pt;">Scanne un QR Code avec ta tablette ou ton téléphone pour accéder aux exerciseurs interactifs et fiches méthodes.</span></div>
      ${boxes}
    </div>`;
}

function getOrderedSelectedEvalItems() {
  return evalCatalog.filter(it => evalSelection[it.key] !== undefined);
}

let evalSelectedObjectives = new Set();
let evalObjectivesKnownChapterIds = new Set();

function getActiveEvalChapterIdsForObjectives() {
  const selItems = getOrderedSelectedEvalItems();
  const ids = Array.from(new Set(selItems.map(it => it.chId)));
  if (ids.length) return ids;
  return Array.from(new Set(evalCatalog.map(it => it.chId)));
}

function syncEvalObjectivesWithChapters(chapterIds) {
  const curSet = new Set(chapterIds);
  // Retirer les chapitres qui ne sont plus dans l'évaluation
  evalObjectivesKnownChapterIds.forEach(oldId => {
    if (!curSet.has(oldId)) {
      const b = (typeof getObjectifsChapter === 'function') ? getObjectifsChapter(oldId) : null;
      if (b && Array.isArray(b.items)) {
        b.items.forEach(it => evalSelectedObjectives.delete(it.id));
      }
      evalObjectivesKnownChapterIds.delete(oldId);
    }
  });
  // Cocher par défaut les objectifs de tout nouveau chapitre ajouté
  chapterIds.forEach(cid => {
    if (!evalObjectivesKnownChapterIds.has(cid)) {
      evalObjectivesKnownChapterIds.add(cid);
      const b = (typeof getObjectifsChapter === 'function') ? getObjectifsChapter(cid) : null;
      if (b && Array.isArray(b.items)) {
        b.items.forEach(it => evalSelectedObjectives.add(it.id));
      }
    }
  });
}

function onEvalObjectivesToggle(checked) {
  markEvalPreviewStale();
  const wrap = document.getElementById('evalObjectivesPickerWrap');
  if (wrap) wrap.style.display = checked ? 'block' : 'none';
  if (checked) syncAndRenderEvalObjectivesPicker();
}

function toggleEvalObjective(objId, checked) {
  if (checked) evalSelectedObjectives.add(objId);
  else evalSelectedObjectives.delete(objId);
  markEvalPreviewStale();
  syncAndRenderEvalObjectivesPicker();
}

function applyEvalObjectivesPreset(preset) {
  const chIds = getActiveEvalChapterIdsForObjectives();
  syncEvalObjectivesWithChapters(chIds);
  const cls = getActiveClass();
  const blocks = chIds.map(id => (typeof getObjectifsChapter === 'function') ? getObjectifsChapter(id) : null).filter(Boolean);

  blocks.forEach(b => {
    const doneArr = (cls && cls.objectifsDone && Array.isArray(cls.objectifsDone[b.chapterId])) ? cls.objectifsDone[b.chapterId] : [];
    const todayArr = (cls && cls.objectifsToday && Array.isArray(cls.objectifsToday[b.chapterId])) ? cls.objectifsToday[b.chapterId] : [];
    (b.items || []).forEach(it => {
      if (preset === 'all') evalSelectedObjectives.add(it.id);
      else if (preset === 'none') evalSelectedObjectives.delete(it.id);
      else if (preset === 'done') {
        if (doneArr.includes(it.id)) evalSelectedObjectives.add(it.id);
        else evalSelectedObjectives.delete(it.id);
      } else if (preset === 'today') {
        if (todayArr.includes(it.id)) evalSelectedObjectives.add(it.id);
        else evalSelectedObjectives.delete(it.id);
      }
    });
  });
  markEvalPreviewStale();
  syncAndRenderEvalObjectivesPicker();
}

function syncAndRenderEvalObjectivesPicker() {
  const cb = document.getElementById('evalOptObjectives');
  const wrap = document.getElementById('evalObjectivesPickerWrap');
  const listEl = document.getElementById('evalObjectivesPickerList');
  const badgeEl = document.getElementById('evalObjectivesCountBadge');
  const chIds = getActiveEvalChapterIdsForObjectives();
  syncEvalObjectivesWithChapters(chIds);

  if (wrap) wrap.style.display = (cb && cb.checked) ? 'block' : 'none';
  if (!listEl || !cb || !cb.checked) return;

  const cls = getActiveClass();
  const blocks = chIds.map(id => (typeof getObjectifsChapter === 'function') ? getObjectifsChapter(id) : null).filter(Boolean);
  if (!blocks.length) {
    listEl.innerHTML = `<div style="font-size:0.8rem; color:#64748b; padding:6px; text-align:center;">Sélectionne au moins un exercice pour afficher les objectifs associés.</div>`;
    if (badgeEl) badgeEl.textContent = '🎯 0 objectif sélectionné';
    return;
  }

  let totalCnt = 0, selCnt = 0;
  const multi = blocks.length > 1;
  const html = blocks.map(b => {
    const doneArr = (cls && cls.objectifsDone && Array.isArray(cls.objectifsDone[b.chapterId])) ? cls.objectifsDone[b.chapterId] : [];
    const todayArr = (cls && cls.objectifsToday && Array.isArray(cls.objectifsToday[b.chapterId])) ? cls.objectifsToday[b.chapterId] : [];
    const head = multi
      ? `<div style="font-size:0.74rem; font-weight:900; color:#4338ca; background:#eef2ff; padding:3px 7px; border-radius:5px; margin-top:2px;">Ch. ${escapeHtml(b.num)} — ${escapeHtml(b.title)}</div>`
      : '';
    const rows = (b.items || []).map((it, idx) => {
      totalCnt++;
      const isChecked = evalSelectedObjectives.has(it.id);
      if (isChecked) selCnt++;
      const tags = [
        doneArr.includes(it.id) ? '<span style="color:#15803d; font-weight:800;">✓</span>' : '',
        todayArr.includes(it.id) ? '<span style="color:#d97706; font-weight:800;">⭐</span>' : ''
      ].filter(Boolean).join(' ');
      return `
        <label style="display:flex; align-items:flex-start; gap:7px; padding:4px 6px; border-radius:6px; cursor:pointer; font-size:0.8rem; line-height:1.3; background:${isChecked ? '#f0fdf4' : '#ffffff'}; border:1px solid ${isChecked ? '#bbf7d0' : '#f1f5f9'};">
          <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleEvalObjective('${it.id}', this.checked)" style="margin-top:2px; accent-color:#059669; flex-shrink:0;">
          <span style="flex:1; color:#0f172a;"><strong>${idx + 1}.</strong> ${escapeHtml(it.text)} ${tags}</span>
        </label>`;
    }).join('');
    return head + rows;
  }).join('');

  listEl.innerHTML = html;
  if (badgeEl) {
    badgeEl.textContent = `🎯 ${selCnt} / ${totalCnt} objectif${selCnt > 1 ? 's' : ''} inclus dans la grille du sujet`;
  }
}

function buildEvalObjectivesGridHtml(chapterIds) {
  if (!Array.isArray(chapterIds) || !chapterIds.length) return '';
  syncEvalObjectivesWithChapters(chapterIds);
  const blocks = chapterIds.map(id => (typeof getObjectifsChapter === 'function') ? getObjectifsChapter(id) : null).filter(Boolean);
  if (!blocks.length) return '';
  const multi = blocks.length > 1;
  const rows = [];
  blocks.forEach(b => {
    (b.items || []).forEach(it => {
      if (!evalSelectedObjectives.has(it.id)) return;
      rows.push({
        prefix: multi ? `<strong style="color:#4338ca;">[${escapeHtml(b.num)}]</strong> ` : '',
        text: it.text
      });
    });
  });
  if (!rows.length) return '';
  return `
    <div style="border:1.5px solid #cbd5e1; border-left:4px solid #059669; border-radius:7px; padding:7px 10px; margin-bottom:10px; background:#f8fafc; page-break-inside:avoid;">
      <div style="font-size:8.6pt; font-weight:900; color:#065f46; margin-bottom:4px; display:flex; justify-content:space-between; align-items:center;">
        <span>🎯 Objectifs d'apprentissage évalués (BO 2026)</span>
        <span style="font-size:7.4pt; font-weight:700; color:#475569;">MI : Insuff. • MF : Fragile • MS : Satisf. • TBM : Très bonne</span>
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:8pt;">
        <thead>
          <tr style="background:#ecfdf5; color:#064e3b;">
            <th style="border:1px solid #cbd5e1; padding:3px 6px; text-align:left;">Je suis capable de :</th>
            <th style="border:1px solid #cbd5e1; padding:3px 4px; width:28px; text-align:center;">MI</th>
            <th style="border:1px solid #cbd5e1; padding:3px 4px; width:28px; text-align:center;">MF</th>
            <th style="border:1px solid #cbd5e1; padding:3px 4px; width:28px; text-align:center;">MS</th>
            <th style="border:1px solid #cbd5e1; padding:3px 4px; width:34px; text-align:center;">TBM</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => `
            <tr>
              <td style="border:1px solid #cbd5e1; padding:3px 6px; background:#ffffff;">${r.prefix}${escapeHtml(r.text)}</td>
              <td style="border:1px solid #cbd5e1; background:#ffffff;"></td>
              <td style="border:1px solid #cbd5e1; background:#ffffff;"></td>
              <td style="border:1px solid #cbd5e1; background:#ffffff;"></td>
              <td style="border:1px solid #cbd5e1; background:#ffffff;"></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function buildEvalPdfSection(mode, opts, versionTag = '', exoOverrideMap = null) {
  const isCorr = mode === 'correction';
  const isRev = opts.modeType === 'revision';
  const items = getOrderedSelectedEvalItems();
  const totalPts = Math.round(getEvalTotalPoints() * 10) / 10;
  const dateStr = formatFrenchDate(opts.dateIso);
  const usedChIds = Array.from(new Set(items.map(it => it.chId)));
  const multiCh = usedChIds.length > 1;

  const verBadge = versionTag
    ? `<span class="pdf-version-pill ${versionTag === 'B' ? 'pdf-ver-b' : 'pdf-ver-a'}">SUJET ${versionTag}</span>`
    : '';
  const dysBadge = opts.dysAdapted
    ? `<span class="pdf-version-pill pdf-ver-dys">VERSION ADAPTÉE</span>`
    : '';

  const headerHtml = `
    <div class="pdf-first-header" style="border-left-color:${isCorr ? '#16a34a' : (isRev ? '#0284c7' : (versionTag === 'B' ? '#7c3aed' : '#1e3a5f'))};">
      <div class="pdf-meta-row">
        <strong>COLLÈGE PAUL HERMANN</strong>
        <span>Mathématiques — ${escapeHtml(getActiveClass().name)}${dateStr ? ` • ${dateStr}` : ''}</span>
      </div>
      ${!isCorr ? (isRev ? `
        <div class="pdf-student-row">
          <span><strong>Nom &amp; Prénom :</strong> ..................................................</span>
          <span><strong>Objectif :</strong> ${escapeHtml(opts.duration)}</span>
          <span><strong>Calculatrice :</strong> ${escapeHtml(opts.calcAllowed)}</span>
        </div>` : `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:8px; flex-wrap:wrap;">
          <div style="font-size:9.8pt; line-height:1.7;">
            <div><strong>Nom &amp; Prénom :</strong> ............................................................</div>
            <div><strong>Durée :</strong> ${escapeHtml(opts.duration)} &nbsp;•&nbsp; <strong>Calculatrice :</strong> ${escapeHtml(opts.calcAllowed)}</div>
          </div>
          <div style="border:2px solid #1e3a5f; border-radius:8px; padding:8px 18px; text-align:center; background:#ffffff; min-width:110px;">
            <div style="font-size:8pt; font-weight:800; color:#475569; text-transform:uppercase;">Note</div>
            <div style="font-size:15pt; font-weight:900; color:#0f172a; margin-top:2px;">..... / ${fmtFr(totalPts)}</div>
          </div>
        </div>`) : ''}
      <div class="pdf-main-title">${isCorr ? `Corrigé${isRev ? '' : ' barémé'} — ${escapeHtml(opts.title)}` : escapeHtml(opts.title)}${isRev ? ` (${items.length} exercice${items.length > 1 ? 's' : ''})` : ` (${fmtFr(totalPts)} points)`} ${verBadge}${dysBadge}</div>
    </div>`;

  const qrStripHtml = (!isCorr && (opts.includeQr || isRev)) ? buildMultiChapterQrStrip(usedChIds, true) : '';
  const objGridHtml = (!isCorr && opts.includeObjectives) ? buildEvalObjectivesGridHtml(usedChIds) : '';

  let bodyHtml = '';
  items.forEach((item, idx) => {
    const exo = (exoOverrideMap && exoOverrideMap[item.key]) ? exoOverrideMap[item.key] : item.exo;
    const pts = evalSelection[item.key];
    const chBadge = multiCh ? `<span style="font-size:7.6pt; font-weight:700; color:#475569; margin-left:6px;">[${escapeHtml(item.chTitle)}]</span>` : '';
    const rightBadge = isRev
      ? `<span class="pdf-badge ${exo.levelClass}">${escapeHtml(exo.level)}</span>`
      : `<span class="pdf-badge" style="background:#e0e7ff; color:#312e81; border:1px solid #a5b4fc; font-weight:800;">${fmtFr(pts)} point${pts > 1 ? 's' : ''}</span>`;
    const hintHtml = (!isCorr && opts.hints) ? `<div class="pdf-hint"><strong>💡 Coup de pouce :</strong> ${exo.hint}</div>` : '';
    const spacesHtml = (!isCorr && opts.spaces) ? `<div>${'<div class="pdf-line"></div>'.repeat(opts.dysAdapted ? 5 : (opts.compact ? 3 : 5))}</div>` : '';
    bodyHtml += `
      <div class="pdf-exo-item">
        <div class="pdf-exo-head">
          <span class="pdf-exo-title">Exercice ${idx + 1} — ${exo.title}${chBadge}</span>
          ${rightBadge}
        </div>
        ${isCorr ? buildPrintableCorrection(exo, opts.barModels) : `<div class="statement">${exo.statement}</div>${hintHtml}${spacesHtml}`}
      </div>`;
  });

  return `${headerHtml}${qrStripHtml}${objGridHtml}${bodyHtml}<div class="pdf-footer">Collège Paul Hermann • Classe : ${escapeHtml(getActiveClass().name)} • ${escapeHtml(opts.title)}${versionTag ? ` • Sujet ${versionTag}` : ''}${opts.dysAdapted ? ' • Version adaptée' : ''}</div>`;
}

function buildEvalPdfBodyRaw() {
  const modeType = document.getElementById('evalModeType') ? document.getElementById('evalModeType').value : 'eval';
  const items = getOrderedSelectedEvalItems();
  const hasBars = items.some(it => chapterHasBarModels(getChapterById(it.chId)));
  const opts = {
    modeType,
    title: document.getElementById('evalTitleInput').value.trim() || `${modeType === 'revision' ? 'Fiche de révision' : 'Évaluation'} — ${getEvalContextLabel()}`,
    duration: document.getElementById('evalDurationInput').value.trim() || '50 min',
    calcAllowed: document.getElementById('evalCalcSelect').value,
    dateIso: document.getElementById('evalDateInput').value,
    docType: document.getElementById('evalDocType').value,
    compact: document.getElementById('evalOptCompact').checked,
    spaces: document.getElementById('evalOptSpaces').checked,
    hints: document.getElementById('evalOptHints').checked,
    includeQr: document.getElementById('evalOptQr') ? document.getElementById('evalOptQr').checked : false,
    includeObjectives: document.getElementById('evalOptObjectives') ? document.getElementById('evalOptObjectives').checked : false,
    abMode: document.getElementById('evalOptAB') ? document.getElementById('evalOptAB').checked : false,
    dysAdapted: document.getElementById('evalOptDys') ? document.getElementById('evalOptDys').checked : false,
    barModels: hasBars && document.getElementById('evalOptBarModels') && document.getElementById('evalOptBarModels').checked
  };
  let body = '';
  if (!opts.abMode) {
    if (opts.docType === 'subject') body = buildEvalPdfSection('subject', opts);
    else if (opts.docType === 'correction') body = buildEvalPdfSection('correction', opts);
    else body = buildEvalPdfSection('subject', opts) + `<div class="pdf-page-break"></div>` + buildEvalPdfSection('correction', opts);
  } else {
    const neededKeys = Object.keys(evalSelection);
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
    document.getElementById('evalStatusText').textContent = '⚠️ Sélectionne au moins un exercice pour générer le document.';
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
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${escapeHtml(opts.title)}</title><style>${getFullPdfCss(opts.compact, opts.dysAdapted)}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

async function downloadEvalPdf() {
  const statusBar = document.getElementById('evalStatusBar');
  const statusText = document.getElementById('evalStatusText');
  const btn = document.getElementById('btnDownloadEvalPdf');

  if (Object.keys(evalSelection).length === 0) {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Sélectionne au moins un exercice pour générer le document.';
    return;
  }
  if (!(await ensureHtml2PdfReady(statusBar, statusText))) {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Mode hors ligne : ouverture de l’impression PDF native...';
    setTimeout(openEvalPrintWindow, 400);
    return;
  }

  const { body, opts } = buildEvalPdfBody();
  const slug = normSearch(opts.title).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 42) || 'evaluation';
  const suffix = (opts.abMode ? '_AB' : '') + (opts.dysAdapted ? '_Adapte' : '');
  const filename = `${slug}_${getActiveClass().name.replace(/\s+/g, '')}${suffix}_Paul_Hermann.pdf`;

  statusBar.classList.add('show');
  statusText.textContent = '⏳ Génération du PDF en cours...';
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
    statusText.textContent = '✅ PDF téléchargé avec succès !';
  } catch (err) {
    statusText.textContent = '⚠️ Ouverture de l’impression PDF native...';
    openEvalPrintWindow();
  } finally {
    document.body.removeChild(container);
    btn.disabled = false;
  }
}


/* ==================== GÉNÉRATEUR DE PLANS DE TRAVAIL DIFFÉRENCIÉS (PDT — v94) ==================== */
let pdtCatalog = [];
let pdtSelectedKeys = new Set();
let pdtModalCurrentTab = 'config';

const PDT_PARCOURS_META = [
  { level: 'Mise en route', num: 1, title: 'Parcours 1 — Mise en route', sub: 'Les incontournables pour démarrer sereinement', cssCol: 'pdt-p1', secClass: 'pdt-sec-1' },
  { level: 'En action',     num: 2, title: 'Parcours 2 — En action',     sub: 'Consolider et s’entraîner en autonomie',      cssCol: 'pdt-p2', secClass: 'pdt-sec-2' },
  { level: 'Défi bonus',    num: 3, title: 'Parcours 3 — Défi bonus',    sub: 'Approfondir et relever des problèmes',        cssCol: 'pdt-p3', secClass: 'pdt-sec-3' }
];

function markPdtPreviewStale() {
  editedSheetState.pdt = false;
}

function getPdtContextLabel() {
  const src = document.getElementById('pdtSourceSelect') ? document.getElementById('pdtSourceSelect').value : 'chapter';
  if (src === 'chapter') {
    const chId = (document.getElementById('pdtChapterSelect') && document.getElementById('pdtChapterSelect').value) || activeChapterId;
    const ch = getChapterById(chId);
    return ch ? ch.title : 'Mathématiques 4e';
  }
  return `Période ${src.slice(1)}`;
}

function rebuildPdtCatalog(autoBalanced = true) {
  const src = document.getElementById('pdtSourceSelect') ? document.getElementById('pdtSourceSelect').value : 'chapter';
  if (src === 'chapter') {
    const chId = (document.getElementById('pdtChapterSelect') && document.getElementById('pdtChapterSelect').value) || activeChapterId || (CHAPTERS[0] && CHAPTERS[0].id);
    pdtCatalog = buildItemsForChapterList([chId]);
  } else if (/^p[1-5]$/.test(src)) {
    const pNum = Number(src.slice(1));
    const mapByCh = getPeriodChapterIdsAndExos(pNum);
    pdtCatalog = buildItemsForChapterList(Array.from(mapByCh.keys()), mapByCh);
  } else {
    pdtCatalog = [];
  }

  if (autoBalanced) {
    applyPdtAutoSelect('balanced', false);
  } else {
    const valid = new Set(pdtCatalog.map(it => it.key));
    pdtSelectedKeys = new Set(Array.from(pdtSelectedKeys).filter(k => valid.has(k)));
  }
  renderPdtParcoursGrid();
}

function applyPdtAutoSelect(mode = 'balanced', reRender = true) {
  editedSheetState.pdt = false;
  pdtSelectedKeys = new Set();
  if (mode === 'all') {
    pdtCatalog.forEach(it => pdtSelectedKeys.add(it.key));
  } else if (mode === 'balanced') {
    PDT_PARCOURS_META.forEach(pm => {
      const list = pdtCatalog.filter(it => it.exo.level === pm.level);
      const maxPick = 4;
      if (list.length <= maxPick) {
        list.forEach(it => pdtSelectedKeys.add(it.key));
      } else {
        const step = Math.max(1, Math.floor(list.length / maxPick));
        let picked = 0;
        for (let i = 0; i < list.length && picked < maxPick; i += step) {
          pdtSelectedKeys.add(list[i].key);
          picked++;
        }
      }
    });
  }
  if (reRender) renderPdtParcoursGrid();
}

function togglePdtExo(encodedKey) {
  const key = decodeURIComponent(encodedKey);
  editedSheetState.pdt = false;
  if (pdtSelectedKeys.has(key)) pdtSelectedKeys.delete(key);
  else pdtSelectedKeys.add(key);
  renderPdtParcoursGrid();
}

function renderPdtParcoursGrid() {
  const grid = document.getElementById('pdtParcoursGrid');
  if (!grid) return;
  const multiCh = new Set(pdtCatalog.map(it => it.chId)).size > 1;
  let totalSel = 0;

  grid.innerHTML = PDT_PARCOURS_META.map(pm => {
    const list = pdtCatalog.filter(it => it.exo.level === pm.level);
    const selCount = list.filter(it => pdtSelectedKeys.has(it.key)).length;
    totalSel += selCount;
    return `
      <div class="pdt-parcours-col ${pm.cssCol}">
        <div class="pdt-parcours-head">
          <span>${pm.title}</span>
          <span style="font-size:0.75rem; background:rgba(255,255,255,0.75); padding:2px 7px; border-radius:999px;">${selCount}/${list.length}</span>
        </div>
        <div class="pdt-parcours-list">
          ${list.length ? list.map(it => {
            const checked = pdtSelectedKeys.has(it.key);
            const enc = encodeURIComponent(it.key);
            return `
              <label class="pdt-exo-chip ${checked ? 'selected' : ''}">
                <input type="checkbox" ${checked ? 'checked' : ''} onchange="togglePdtExo('${enc}')">
                <div style="min-width:0; flex:1;">
                  <div style="font-weight:800; color:#0f172a;">Ex ${it.exo.num}${multiCh ? ` <span style="font-weight:600; color:#475569;">(${escapeHtml(it.chTag)})</span>` : ''}</div>
                  <div style="font-size:0.75rem; color:#475569; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(it.exo.title)}</div>
                </div>
              </label>`;
          }).join('') : `<div style="font-size:0.78rem; color:#64748b; padding:10px; text-align:center;">Aucun exercice dans ce niveau.</div>`}
        </div>
      </div>`;
  }).join('');

  const badge = document.getElementById('pdtSummaryBadge');
  if (badge) {
    badge.textContent = `${totalSel} exercice${totalSel > 1 ? 's' : ''} réparti${totalSel > 1 ? 's' : ''} sur 3 parcours`;
    badge.classList.toggle('exact-target', totalSel > 0);
  }
}

function onPdtSourceChange() {
  const src = document.getElementById('pdtSourceSelect').value;
  const chWrap = document.getElementById('pdtChapterSelectWrap');
  if (chWrap) chWrap.style.display = (src === 'chapter') ? 'flex' : 'none';
  document.getElementById('pdtTitleInput').value = `Plan de travail — ${getPdtContextLabel()}`;
  editedSheetState.pdt = false;
  rebuildPdtCatalog(true);
}

function onPdtChapterChange() {
  document.getElementById('pdtTitleInput').value = `Plan de travail — ${getPdtContextLabel()}`;
  editedSheetState.pdt = false;
  rebuildPdtCatalog(true);
}

function openPdtModal(origin = 'session') {
  const chSel = document.getElementById('pdtChapterSelect');
  if (chSel && chSel.options.length === 0) {
    chSel.innerHTML = CHAPTERS.map(ch => `<option value="${ch.id}">${escapeHtml(ch.tag)} — ${escapeHtml(ch.title)}</option>`).join('');
  }
  if (chSel && activeChapterId) chSel.value = activeChapterId;

  const srcSel = document.getElementById('pdtSourceSelect');
  if (srcSel) {
    if (origin === 'session') {
      srcSel.value = 'chapter';
    } else if (activeSequence && activeSequence.period) {
      srcSel.value = `p${activeSequence.period}`;
    } else {
      srcSel.value = 'chapter';
    }
  }
  const chWrap = document.getElementById('pdtChapterSelectWrap');
  if (chWrap) chWrap.style.display = (!srcSel || srcSel.value === 'chapter') ? 'flex' : 'none';

  document.getElementById('pdtTitleInput').value = `Plan de travail — ${getPdtContextLabel()}`;
  document.getElementById('pdtStatusBar').classList.remove('show');
  document.getElementById('btnDownloadPdtPdf').disabled = false;
  editedSheetState.pdt = false;

  rebuildPdtCatalog(true);
  switchPdtModalTab('config');
  document.getElementById('pdtModal').classList.add('open');
}

function closePdtModal() {
  setSheetEditState('pdtLivePreview', 'btnEditPdtPreview', 'pdtEditBanner', false);
  document.getElementById('pdtModal').classList.remove('open');
}

function switchPdtModalTab(tab) {
  pdtModalCurrentTab = tab;
  document.querySelectorAll('#pdtModalTabs .modal-tab').forEach(b => b.classList.toggle('active', b.dataset.pdttab === tab));
  document.getElementById('pdtTabConfig').style.display = tab === 'config' ? 'block' : 'none';
  document.getElementById('pdtTabPreview').style.display = tab === 'preview' ? 'block' : 'none';
  const tBtn = document.getElementById('btnPdtToggleView');
  if (tBtn) tBtn.textContent = tab === 'config' ? '👁️ Aperçu & Modifier le texte' : '← Retour aux parcours';
  if (tab === 'preview') renderPdtLivePreview(false);
}

function renderPdtLivePreview(forceReset = false) {
  const box = document.getElementById('pdtLivePreview');
  if (!box) return;
  if (pdtSelectedKeys.size === 0) {
    box.innerHTML = `<div style="padding:20px; text-align:center; color:#991b1b; font-weight:700;">⚠️ Sélectionne au moins un exercice dans l'onglet « Parcours &amp; Options ».</div>`;
    return;
  }
  if (forceReset || !editedSheetState.pdt) {
    setSheetEditState('pdtLivePreview', 'btnEditPdtPreview', 'pdtEditBanner', false);
    const { body, opts } = buildPdtPdfBodyRaw();
    box.innerHTML = body;
    box.style.fontFamily = opts.dysAdapted ? "Verdana, 'Trebuchet MS', sans-serif" : '';
    box.style.lineHeight = opts.dysAdapted ? '1.85' : '';
    editedSheetState.pdt = false;
  }
}

function resetPdtPreview() {
  renderPdtLivePreview(true);
}

function buildPdtObjectivesBoxHtml(chapterIds, scope = 'all') {
  if (!Array.isArray(chapterIds) || !chapterIds.length || typeof getObjectifsChapter !== 'function') return '';
  const cls = getActiveClass();
  const blocks = chapterIds.map(id => getObjectifsChapter(id)).filter(Boolean);
  if (!blocks.length) return '';
  const multi = blocks.length > 1;
  const rows = [];
  blocks.forEach(b => {
    const allItems = b.items || [];
    let filtered = allItems;
    if (scope === 'today') {
      const tArr = (cls && cls.objectifsToday && Array.isArray(cls.objectifsToday[b.chapterId])) ? cls.objectifsToday[b.chapterId] : [];
      const tItems = allItems.filter(it => tArr.includes(it.id));
      if (tItems.length) filtered = tItems;
    } else if (scope === 'done') {
      const dArr = (cls && cls.objectifsDone && Array.isArray(cls.objectifsDone[b.chapterId])) ? cls.objectifsDone[b.chapterId] : [];
      const dItems = allItems.filter(it => dArr.includes(it.id));
      if (dItems.length) filtered = dItems;
    }
    filtered.forEach(it => {
      rows.push({
        prefix: multi ? `<strong style="color:#4338ca;">[${escapeHtml(b.num)}]</strong> ` : '',
        text: it.text
      });
    });
  });
  if (!rows.length) return '';
  return `
    <div style="border:1.5px solid #86efac; border-left:4px solid #059669; border-radius:7px; padding:7px 10px; margin-bottom:10px; background:#f0fdf4; page-break-inside:avoid;">
      <div style="font-size:8.4pt; font-weight:900; color:#065f46; margin-bottom:4px;">🎯 Objectifs d'apprentissage visés (BO 2026) — À la fin de ce plan de travail, je dois savoir :</div>
      <div style="display:grid; grid-template-columns:${rows.length > 4 ? '1fr 1fr' : '1fr'}; gap:3px 12px; font-size:7.9pt; color:#0f172a; line-height:1.35;">
        ${rows.map(r => `<div>☐ ${r.prefix}${escapeHtml(r.text)}</div>`).join('')}
      </div>
    </div>`;
}

function buildPdtPdfBodyRaw() {
  const opts = {
    title: (document.getElementById('pdtTitleInput').value || '').trim() || `Plan de travail — ${getPdtContextLabel()}`,
    duration: (document.getElementById('pdtDurationInput').value || '').trim() || 'Travail en autonomie',
    note: (document.getElementById('pdtNoteInput').value || '').trim(),
    includeAutoEval: document.getElementById('pdtOptAutoEval').checked,
    includeQr: document.getElementById('pdtOptQr').checked,
    includeStatements: document.getElementById('pdtOptStatements').checked,
    dysAdapted: document.getElementById('pdtOptDys').checked,
    includeObjectives: document.getElementById('pdtOptObjectives') ? document.getElementById('pdtOptObjectives').checked : false,
    objectivesScope: document.getElementById('pdtOptObjectivesScope') ? document.getElementById('pdtOptObjectivesScope').value : 'all'
  };

  const selectedItems = pdtCatalog.filter(it => pdtSelectedKeys.has(it.key));
  const usedChIds = Array.from(new Set(selectedItems.map(it => it.chId)));
  const multiCh = usedChIds.length > 1;
  const dysBadge = opts.dysAdapted ? `<span class="pdf-version-pill pdf-ver-dys">VERSION ADAPTÉE</span>` : '';

  let html = `
    <div class="pdf-first-header" style="border-left-color:#0284c7;">
      <div class="pdf-meta-row">
        <strong>COLLÈGE PAUL HERMANN</strong>
        <span>Mathématiques — ${escapeHtml(getActiveClass().name)} • ${escapeHtml(opts.duration)}</span>
      </div>
      <div class="pdf-student-row">
        <span><strong>Nom &amp; Prénom :</strong> ..................................................</span>
        <span><strong>Classe :</strong> ${escapeHtml(getActiveClass().name)}</span>
        <span><strong>Début :</strong> .... / .... / ........</span>
      </div>
      <div class="pdf-main-title">${escapeHtml(opts.title)} ${dysBadge}</div>
    </div>`;

  if (opts.note) {
    html += `<div class="pdt-note-box"><strong>🧭 Mode d'emploi :</strong> ${escapeHtml(opts.note)}</div>`;
  }

  if (opts.includeQr) {
    html += buildMultiChapterQrStrip(usedChIds, true);
  }

  if (opts.includeObjectives) {
    html += buildPdtObjectivesBoxHtml(usedChIds, opts.objectivesScope);
  }

  PDT_PARCOURS_META.forEach(pm => {
    const items = selectedItems.filter(it => it.exo.level === pm.level);
    if (!items.length) return;
    html += `
      <div class="pdt-sec-head ${pm.secClass}">
        <span>${pm.title}</span>
        <span style="font-size:8pt; font-weight:700;">${pm.sub} (${items.length} exo${items.length > 1 ? 's' : ''})</span>
      </div>
      <table class="pdt-table">
        <thead>
          <tr>
            <th style="width:62px;">Exo</th>
            <th>Activité / Notion travaillée</th>
            ${opts.includeAutoEval ? `
              <th style="width:40px; text-align:center;">Fait</th>
              <th style="width:125px; text-align:center;">Auto-évaluation</th>
              <th style="width:110px; text-align:center;">Aide / Remarque</th>` : ''}
          </tr>
        </thead>
        <tbody>
          ${items.map(it => `
            <tr>
              <td style="font-weight:800; text-align:center; white-space:nowrap;">Ex ${it.exo.num}</td>
              <td><strong>${it.exo.title}</strong>${multiCh ? ` <span style="font-size:7.8pt; color:#475569;">(${escapeHtml(it.chTitle)})</span>` : ''}</td>
              ${opts.includeAutoEval ? `
                <td class="pdt-checkbox-cell">☐</td>
                <td class="pdt-mastery-cell">☐ 🟢 &nbsp;☐ 🟠 &nbsp;☐ 🔴</td>
                <td></td>` : ''}
            </tr>`).join('')}
        </tbody>
      </table>`;
  });

  if (opts.includeAutoEval) {
    html += `
      <div class="pdt-bilan-box">
        <div class="pdt-bilan-title">🎯 Mon bilan &amp; Entraînement numérique (Portail Élèves)</div>
        <div style="display:flex; flex-wrap:wrap; gap:14px; font-size:8.8pt; margin-bottom:6px;">
          <span><strong>Code de validation Exerciseur :</strong> ............................................</span>
          <span><strong>Score obtenu :</strong> ........ %</span>
        </div>
        <div style="font-size:8.6pt; color:#334155;">
          <strong>Ce que j'ai bien réussi / ce que je veux revoir avec le professeur :</strong>
          <div class="pdf-line"></div>
          <div class="pdf-line"></div>
        </div>
      </div>`;
  }

  if (opts.includeStatements && selectedItems.length > 0) {
    html += `<div class="pdf-page-break"></div>
      <div class="pdf-first-header" style="border-left-color:#0284c7;">
        <div class="pdf-meta-row"><strong>COLLÈGE PAUL HERMANN</strong><span>Annexe — Énoncés du Plan de travail</span></div>
        <div class="pdf-main-title">${escapeHtml(opts.title)} — Énoncés (${selectedItems.length} exercices)</div>
      </div>`;
    PDT_PARCOURS_META.forEach(pm => {
      const items = selectedItems.filter(it => it.exo.level === pm.level);
      if (!items.length) return;
      html += `<div class="pdf-sheet-banner">${pm.title}</div>`;
      items.forEach(it => {
        const hintHtml = opts.dysAdapted && it.exo.hint ? `<div class="pdf-hint"><strong>💡 Coup de pouce :</strong> ${it.exo.hint}</div>` : '';
        html += `
          <div class="pdf-exo-item">
            <div class="pdf-exo-head">
              <span class="pdf-exo-title">Exercice ${it.exo.num} — ${it.exo.title}${multiCh ? ` [${escapeHtml(it.chTitle)}]` : ''}</span>
              <span class="pdf-badge ${it.exo.levelClass}">${escapeHtml(it.exo.level)}</span>
            </div>
            <div class="statement">${it.exo.statement}</div>
            ${hintHtml}
          </div>`;
      });
    });
  }

  html += `<div class="pdf-footer">Collège Paul Hermann • Classe : ${escapeHtml(getActiveClass().name)} • ${escapeHtml(opts.title)}</div>`;
  return { body: html, opts };
}

function buildPdtPdfBody() {
  const raw = buildPdtPdfBodyRaw();
  const live = document.getElementById('pdtLivePreview');
  if (editedSheetState.pdt && live && live.innerHTML.trim()) {
    return { body: live.innerHTML, opts: raw.opts };
  }
  return raw;
}

function openPdtPrintWindow() {
  if (pdtSelectedKeys.size === 0) {
    document.getElementById('pdtStatusBar').classList.add('show');
    document.getElementById('pdtStatusText').textContent = '⚠️ Sélectionne au moins un exercice pour générer le plan de travail.';
    return;
  }
  const { body, opts } = buildPdtPdfBody();
  const win = window.open('', '_blank', 'width=960,height=800');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${getFullPdfCss(true, opts.dysAdapted)}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${escapeHtml(opts.title)}</title><style>${getFullPdfCss(true, opts.dysAdapted)}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

async function downloadPdtPdf() {
  const statusBar = document.getElementById('pdtStatusBar');
  const statusText = document.getElementById('pdtStatusText');
  const btn = document.getElementById('btnDownloadPdtPdf');

  if (pdtSelectedKeys.size === 0) {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Sélectionne au moins un exercice pour générer le plan de travail.';
    return;
  }
  if (!(await ensureHtml2PdfReady(statusBar, statusText))) {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Mode hors ligne : ouverture de l’impression PDF native...';
    setTimeout(openPdtPrintWindow, 400);
    return;
  }

  const { body, opts } = buildPdtPdfBody();
  const slug = normSearch(opts.title).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 42) || 'plan_de_travail';
  const filename = `${slug}_${getActiveClass().name.replace(/\s+/g, '')}_Paul_Hermann.pdf`;

  statusBar.classList.add('show');
  statusText.textContent = '⏳ Génération du Plan de travail PDF en cours...';
  btn.disabled = true;

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed; left:-99999px; top:0; width:182mm; background:#fff; z-index:-1;';
  container.innerHTML = `<style>${getFullPdfCss(true, opts.dysAdapted)}</style><div class="pdf-root">${body}</div>`;
  convertMathMLForCanvas(container);
  document.body.appendChild(container);

  try {
    await html2pdf().set({
      margin: [11, 13, 13, 13],
      filename,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    }).from(container.querySelector('.pdf-root')).save();
    statusText.textContent = '✅ Plan de travail PDF téléchargé avec succès !';
  } catch (err) {
    statusText.textContent = '⚠️ Ouverture de l’impression PDF native...';
    openPdtPrintWindow();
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

  if (!(await ensureHtml2PdfReady(statusBar, statusText))) {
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


/* ==================== SIMULATEUR & GÉNÉRATEUR ÉPREUVE DNB AUTOMATISMES (20 MIN • /6 PTS — v97) ==================== */
let dnbQuestionsA = [];
let dnbQuestionsB = [];
let dnbModalCurrentTab = 'config';
let dnbProjState = {
  viewMode: 'grid', // 'grid' | 'single'
  qIdx: 0,
  showAnswers: false,
  remainingSec: 1200,
  running: false,
  timerHandle: null
};

function markDnbPreviewStale() {
  editedSheetState.dnb = false;
}

function getDnbBankForSource(source) {
  const bank = (typeof AUTOMATISMES_BANK !== 'undefined' && Array.isArray(AUTOMATISMES_BANK)) ? AUTOMATISMES_BANK : [];
  if (!bank.length) return [];
  if (source === 'fragiles' && typeof getActiveClass === 'function' && typeof getAutoStatusCounts === 'function') {
    const counts = getAutoStatusCounts(getActiveClass());
    const targets = new Set([...counts.red, ...counts.orange]);
    const list = bank.filter(it => targets.has(it.n));
    if (list.length) return list;
  }
  if (/^p[1-5]$/.test(source)) {
    const p = Number(source.slice(1));
    const list = bank.filter(it => Number(it.period) === p);
    if (list.length) return list;
  }
  return bank;
}

function buildDnbQuestionSet(source, count = 12) {
  const bank = getDnbBankForSource(source);
  if (!bank.length) return [];
  const res = [];
  let pool = shuffle(bank);
  while (res.length < count) {
    if (!pool.length) pool = shuffle(bank);
    const it = pool.pop();
    const q = it.gen();
    res.push({
      n: it.n,
      period: it.period,
      domain: it.domain || '',
      title: it.title,
      question: q.question,
      answer: q.answer,
      detail: q.detail || ''
    });
  }
  return res;
}

function openDnbModal() {
  const cls = getActiveClass();
  document.getElementById('dnbModalTitle').innerHTML = `🎓 Épreuve DNB — Automatismes (20 min • /6 pts) — ${escapeHtml(cls.name)}`;
  document.getElementById('dnbStatusBar').classList.remove('show');
  document.getElementById('btnDownloadDnbPdf').disabled = false;
  editedSheetState.dnb = false;
  if (dnbQuestionsA.length !== 12) {
    regenerateAllDnbQuestions();
  } else {
    renderDnbQuestionList();
  }
  switchDnbModalTab('config');
  document.getElementById('dnbModal').classList.add('open');
}

function closeDnbModal() {
  setSheetEditState('dnbLivePreview', 'btnEditDnbPreview', 'dnbEditBanner', false);
  document.getElementById('dnbModal').classList.remove('open');
}

function onDnbSourceChange() {
  regenerateAllDnbQuestions();
}

function regenerateAllDnbQuestions() {
  const src = document.getElementById('dnbSourceSelect') ? document.getElementById('dnbSourceSelect').value : 'all';
  dnbQuestionsA = buildDnbQuestionSet(src, 12);
  dnbQuestionsB = buildDnbQuestionSet(src, 12);
  editedSheetState.dnb = false;
  renderDnbQuestionList();
  if (dnbModalCurrentTab === 'preview') renderDnbLivePreview(true);
}

function swapSingleDnbQuestion(idx) {
  const src = document.getElementById('dnbSourceSelect') ? document.getElementById('dnbSourceSelect').value : 'all';
  const bank = getDnbBankForSource(src);
  if (!bank.length || idx < 0 || idx >= dnbQuestionsA.length) return;
  const it = pick(bank);
  const q = it.gen();
  dnbQuestionsA[idx] = {
    n: it.n, period: it.period, domain: it.domain || '',
    title: it.title, question: q.question, answer: q.answer, detail: q.detail || ''
  };
  editedSheetState.dnb = false;
  renderDnbQuestionList();
}

function renderDnbQuestionList() {
  const box = document.getElementById('dnbQuestionList');
  if (!box) return;
  box.innerHTML = dnbQuestionsA.map((q, idx) => `
    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:7px 10px; background:#ffffff; border:1px solid #cbd5e1; border-radius:9px;">
      <div style="min-width:0; flex:1;">
        <div style="font-size:0.75rem; font-weight:800; color:#4f46e5;">Q${idx + 1} • Item #${q.n} (P${q.period}) — ${escapeHtml(q.title)}</div>
        <div style="font-size:0.84rem; color:#0f172a; margin-top:2px;">${q.question}</div>
      </div>
      <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
        <span style="background:#f0fdf4; border:1px solid #86efac; color:#166534; padding:3px 8px; border-radius:7px; font-size:0.78rem; font-weight:800;">${q.answer}</span>
        <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.78rem;" onclick="swapSingleDnbQuestion(${idx})" title="Remplacer cette question par un autre tirage">🎲</button>
      </div>
    </div>`).join('');
}

function switchDnbModalTab(tab) {
  dnbModalCurrentTab = tab;
  document.querySelectorAll('#dnbModalTabs .modal-tab').forEach(b => b.classList.toggle('active', b.dataset.dnbtab === tab));
  document.getElementById('dnbTabConfig').style.display = tab === 'config' ? 'block' : 'none';
  document.getElementById('dnbTabPreview').style.display = tab === 'preview' ? 'block' : 'none';
  const tBtn = document.getElementById('btnDnbToggleView');
  if (tBtn) tBtn.textContent = tab === 'config' ? '👁️ Aperçu, Édition & Docs/Word' : '← Retour aux questions';
  if (tab === 'preview') renderDnbLivePreview(false);
}

function renderDnbLivePreview(forceReset = false) {
  const box = document.getElementById('dnbLivePreview');
  if (!box) return;
  if (forceReset || !editedSheetState.dnb) {
    setSheetEditState('dnbLivePreview', 'btnEditDnbPreview', 'dnbEditBanner', false);
    const { body, opts } = buildDnbPdfBodyRaw();
    box.innerHTML = body;
    box.style.fontFamily = opts.dysAdapted ? "Verdana, 'Trebuchet MS', sans-serif" : '';
    box.style.lineHeight = opts.dysAdapted ? '1.85' : '';
    editedSheetState.dnb = false;
  }
}

function resetDnbPreview() {
  renderDnbLivePreview(true);
}

function buildDnbPdfSection(mode, questions, opts, versionTag = '') {
  const isCorr = mode === 'correction';
  const dateStr = formatFrenchDate(opts.dateIso);
  const verBadge = versionTag ? `<span class="pdf-version-pill ${versionTag === 'B' ? 'pdf-ver-b' : 'pdf-ver-a'}">SUJET ${versionTag}</span>` : '';
  const dysBadge = opts.dysAdapted ? `<span class="pdf-version-pill pdf-ver-dys">VERSION ADAPTÉE</span>` : '';

  let qrBox = '';
  if (!isCorr && opts.includeQr && typeof window.generateQrSvg === 'function') {
    const rel = 'eleves.html?tab=automatismes&mode=dnb';
    let url = rel;
    try { url = new URL(rel, window.location.href).href; } catch (e) {}
    const svg = window.generateQrSvg(url, 60);
    if (svg) qrBox = `<div class="pdf-qr-box">${svg}<div class="pdf-qr-cap">S'entraîner DNB</div></div>`;
  }

  const header = `
    <div class="pdf-first-header" style="border-left-color:${isCorr ? '#16a34a' : (versionTag === 'B' ? '#7c3aed' : '#0f172a')};">
      <div class="pdf-header-flex">
        <div class="pdf-header-main">
          <div class="pdf-meta-row">
            <strong>COLLÈGE PAUL HERMANN • ENTRAÎNEMENT DNB</strong>
            <span>Mathématiques — ${escapeHtml(getActiveClass().name)}${dateStr ? ` • ${dateStr}` : ''}</span>
          </div>
          ${!isCorr ? `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:6px; flex-wrap:wrap;">
              <div style="font-size:9.4pt; line-height:1.6;">
                <div><strong>Nom &amp; Prénom :</strong> ............................................................</div>
                <div><strong>Durée :</strong> 20 minutes &nbsp;•&nbsp; <strong>Calculatrice : INTERDITE</strong> &nbsp;•&nbsp; 0,5 pt / question</div>
              </div>
              <div style="border:2px solid #0f172a; border-radius:8px; padding:6px 16px; text-align:center; background:#fff; min-width:96px;">
                <div style="font-size:7.6pt; font-weight:800; color:#475569; text-transform:uppercase;">Note</div>
                <div style="font-size:14pt; font-weight:900; color:#0f172a;">..... / 6</div>
              </div>
            </div>` : ''}
          <div class="pdf-main-title">${isCorr ? `Corrigé détaillé — ${escapeHtml(opts.title)}` : escapeHtml(opts.title)} ${verBadge}${dysBadge}</div>
        </div>
        ${qrBox}
      </div>
    </div>`;

  const instruction = !isCorr
    ? `<div style="font-size:8.8pt; color:#334155; background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px; padding:6px 10px; margin-bottom:8px;"><strong>Consigne :</strong> Réponds directement dans la colonne de droite sans utiliser la calculatrice. Seule la réponse finale est évaluée (0,5 point par bonne réponse).</div>`
    : '';

  const rowsHtml = questions.map((q, i) => `
    <tr style="page-break-inside:avoid;">
      <td style="text-align:center; font-weight:900; width:34px; background:#f1f5f9;">${i + 1}</td>
      <td style="padding:${opts.dysAdapted ? '10px 10px' : '7px 9px'};">${q.question}</td>
      ${isCorr
        ? `<td style="width:170px; background:#f0fdf4; color:#14532d; font-weight:900; text-align:center;">${q.answer}${q.detail ? `<div style="font-size:7.8pt; font-weight:600; color:#166534; margin-top:2px;">${q.detail}</div>` : ''}</td>`
        : `<td style="width:155px; height:${opts.dysAdapted ? '46px' : '34px'}; background:#ffffff;"></td>`
      }
      <td style="width:42px; text-align:center; font-size:8pt; color:#475569; font-weight:700;">/0,5</td>
    </tr>`).join('');

  return `${header}${instruction}
    <table class="pdt-table" style="margin-top:4px;">
      <thead>
        <tr>
          <th style="text-align:center;">N°</th>
          <th>Énoncé (Automatismes — Sans calculatrice)</th>
          <th style="text-align:center;">${isCorr ? 'Réponse attendue' : 'Ta réponse'}</th>
          <th style="text-align:center;">Pts</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="pdf-footer">Collège Paul Hermann • Épreuve DNB Automatismes (20 min • Sans calculatrice • /6 pts) • ${escapeHtml(getActiveClass().name)}</div>`;
}

function buildDnbPdfBodyRaw() {
  if (dnbQuestionsA.length !== 12) regenerateAllDnbQuestions();
  const opts = {
    title: (document.getElementById('dnbTitleInput').value || '').trim() || 'Épreuve DNB — Automatismes (Partie 1)',
    dateIso: document.getElementById('dnbDateInput') ? document.getElementById('dnbDateInput').value : '',
    docType: document.getElementById('dnbDocType') ? document.getElementById('dnbDocType').value : 'full',
    abMode: document.getElementById('dnbOptAB') ? document.getElementById('dnbOptAB').checked : false,
    dysAdapted: document.getElementById('dnbOptDys') ? document.getElementById('dnbOptDys').checked : false,
    includeQr: document.getElementById('dnbOptQr') ? document.getElementById('dnbOptQr').checked : true
  };
  let body = '';
  if (!opts.abMode) {
    if (opts.docType === 'subject') body = buildDnbPdfSection('subject', dnbQuestionsA, opts);
    else if (opts.docType === 'correction') body = buildDnbPdfSection('correction', dnbQuestionsA, opts);
    else body = buildDnbPdfSection('subject', dnbQuestionsA, opts) + `<div class="pdf-page-break"></div>` + buildDnbPdfSection('correction', dnbQuestionsA, opts);
  } else {
    if (dnbQuestionsB.length !== 12) dnbQuestionsB = buildDnbQuestionSet(document.getElementById('dnbSourceSelect').value, 12);
    if (opts.docType === 'subject') {
      body = buildDnbPdfSection('subject', dnbQuestionsA, opts, 'A') + `<div class="pdf-page-break"></div>` + buildDnbPdfSection('subject', dnbQuestionsB, opts, 'B');
    } else if (opts.docType === 'correction') {
      body = buildDnbPdfSection('correction', dnbQuestionsA, opts, 'A') + `<div class="pdf-page-break"></div>` + buildDnbPdfSection('correction', dnbQuestionsB, opts, 'B');
    } else {
      body = buildDnbPdfSection('subject', dnbQuestionsA, opts, 'A')
        + `<div class="pdf-page-break"></div>` + buildDnbPdfSection('correction', dnbQuestionsA, opts, 'A')
        + `<div class="pdf-page-break"></div>` + buildDnbPdfSection('subject', dnbQuestionsB, opts, 'B')
        + `<div class="pdf-page-break"></div>` + buildDnbPdfSection('correction', dnbQuestionsB, opts, 'B');
    }
  }
  return { body, opts };
}

function buildDnbPdfBody() {
  const raw = buildDnbPdfBodyRaw();
  const live = document.getElementById('dnbLivePreview');
  if (editedSheetState.dnb && live && live.innerHTML.trim()) {
    return { body: live.innerHTML, opts: raw.opts };
  }
  return raw;
}

function openDnbPrintWindow() {
  const { body, opts } = buildDnbPdfBody();
  const win = window.open('', '_blank', 'width=960,height=800');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${getFullPdfCss(true, opts.dysAdapted)}</style>${body}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${escapeHtml(opts.title)}</title><style>${getFullPdfCss(true, opts.dysAdapted)}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

async function downloadDnbPdf() {
  const statusBar = document.getElementById('dnbStatusBar');
  const statusText = document.getElementById('dnbStatusText');
  const btn = document.getElementById('btnDownloadDnbPdf');
  if (!(await ensureHtml2PdfReady(statusBar, statusText))) {
    statusBar.classList.add('show');
    statusText.textContent = '⚠️ Mode hors ligne : ouverture de l’impression PDF native...';
    setTimeout(openDnbPrintWindow, 400);
    return;
  }
  const { body, opts } = buildDnbPdfBody();
  const suffix = (opts.abMode ? '_AB' : '') + (opts.dysAdapted ? '_Adapte' : '');
  const filename = `Epreuve_DNB_Automatismes_${getActiveClass().name.replace(/\s+/g, '')}${suffix}_Paul_Hermann.pdf`;
  statusBar.classList.add('show');
  statusText.textContent = '⏳ Génération du sujet DNB PDF...';
  btn.disabled = true;

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed; left:-99999px; top:0; width:182mm; background:#fff; z-index:-1;';
  container.innerHTML = `<style>${getFullPdfCss(true, opts.dysAdapted)}</style><div class="pdf-root">${body}</div>`;
  convertMathMLForCanvas(container);
  document.body.appendChild(container);
  try {
    await html2pdf().set({
      margin: [10, 12, 12, 12],
      filename,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] }
    }).from(container.querySelector('.pdf-root')).save();
    statusText.textContent = '✅ Sujet DNB PDF téléchargé !';
  } catch (err) {
    statusText.textContent = '⚠️ Ouverture de l’impression PDF native...';
    openDnbPrintWindow();
  } finally {
    document.body.removeChild(container);
    btn.disabled = false;
  }
}

/* ---------- PROJECTION PLEIN ÉCRAN TBI ÉPREUVE DNB (20 MIN) ---------- */
function stopDnbProjTimer() {
  if (dnbProjState.timerHandle) {
    clearInterval(dnbProjState.timerHandle);
    dnbProjState.timerHandle = null;
  }
  dnbProjState.running = false;
}

function formatDnbClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function openDnbProjection() {
  if (dnbQuestionsA.length !== 12) regenerateAllDnbQuestions();
  stopDnbProjTimer();
  dnbProjState.remainingSec = 1200;
  dnbProjState.showAnswers = false;
  dnbProjState.qIdx = 0;
  dnbProjState.viewMode = 'grid';
  document.getElementById('dnbProjectOverlay').classList.add('open');
  renderDnbProjection();
}

function closeDnbProjection() {
  stopDnbProjTimer();
  document.getElementById('dnbProjectOverlay').classList.remove('open');
}

function toggleDnbProjTimer() {
  if (dnbProjState.running) {
    stopDnbProjTimer();
    renderDnbProjectionControls();
    return;
  }
  if (dnbProjState.remainingSec <= 0) dnbProjState.remainingSec = 1200;
  dnbProjState.running = true;
  dnbProjState.timerHandle = setInterval(() => {
    dnbProjState.remainingSec = Math.max(0, dnbProjState.remainingSec - 1);
    const el = document.getElementById('dnbProjClock');
    if (el) {
      el.textContent = `⏱️ ${formatDnbClock(dnbProjState.remainingSec)}`;
      el.style.background = dnbProjState.remainingSec <= 180 ? '#dc2626' : '#0f172a';
    }
    if (dnbProjState.remainingSec === 300 && typeof playPickerTone === 'function') {
      playPickerTone(660, 0.14, 0.45);
    }
    if (dnbProjState.remainingSec === 0) {
      stopDnbProjTimer();
      if (typeof playPickerWinner === 'function') playPickerWinner();
      renderDnbProjectionControls();
    }
  }, 1000);
  renderDnbProjectionControls();
}

function resetDnbProjTimer() {
  stopDnbProjTimer();
  dnbProjState.remainingSec = 1200;
  renderDnbProjectionControls();
}

function toggleDnbProjAnswers() {
  dnbProjState.showAnswers = !dnbProjState.showAnswers;
  renderDnbProjection();
}

function setDnbProjView(mode) {
  dnbProjState.viewMode = mode;
  renderDnbProjection();
}

function stepDnbProjQuestion(delta) {
  dnbProjState.qIdx = (dnbProjState.qIdx + delta + dnbQuestionsA.length) % dnbQuestionsA.length;
  renderDnbProjection();
}

function renderDnbProjectionControls() {
  const clk = document.getElementById('dnbProjClock');
  const btnPlay = document.getElementById('btnDnbProjPlay');
  const btnAns = document.getElementById('btnDnbProjAns');
  if (clk) {
    clk.textContent = `⏱️ ${formatDnbClock(dnbProjState.remainingSec)}`;
    clk.style.background = dnbProjState.remainingSec <= 180 ? '#dc2626' : '#0f172a';
  }
  if (btnPlay) btnPlay.textContent = dnbProjState.running ? '⏸ Pause' : '▶ Démarrer 20 min';
  if (btnAns) btnAns.textContent = dnbProjState.showAnswers ? '🙈 Masquer corrigé' : '✅ Afficher corrigé';
}

function renderDnbProjection() {
  renderDnbProjectionControls();
  const body = document.getElementById('dnbProjBody');
  if (!body) return;

  if (dnbProjState.viewMode === 'single') {
    const q = dnbQuestionsA[dnbProjState.qIdx];
    body.innerHTML = `
      <div style="max-width:980px; width:100%; margin:auto; background:#ffffff; color:#0f172a; border-radius:18px; padding:30px 34px; box-shadow:0 16px 40px rgba(0,0,0,0.35); display:flex; flex-direction:column; gap:18px; text-align:center;">
        <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.95rem; font-weight:800; color:#4f46e5;">
          <span>Question ${dnbProjState.qIdx + 1} / ${dnbQuestionsA.length} (0,5 pt)</span>
          <span>Item #${q.n} — ${escapeHtml(q.title)}</span>
        </div>
        <div style="font-size:2rem; font-weight:800; line-height:1.45; padding:16px 0;">${q.question}</div>
        ${dnbProjState.showAnswers ? `
          <div style="background:#f0fdf4; border:2.5px solid #22c55e; color:#14532d; border-radius:14px; padding:16px 20px;">
            <div style="font-size:1.75rem; font-weight:900;">✅ ${q.answer}</div>
            ${q.detail ? `<div style="font-size:1.1rem; font-weight:600; margin-top:6px; color:#166534;">💡 ${q.detail}</div>` : ''}
          </div>` : ''}
        <div style="display:flex; justify-content:center; gap:12px; margin-top:6px;">
          <button type="button" class="btn btn-secondary" style="padding:10px 20px; font-size:1rem;" onclick="stepDnbProjQuestion(-1)">← Précédente</button>
          <button type="button" class="btn btn-primary" style="padding:10px 20px; font-size:1rem;" onclick="stepDnbProjQuestion(1)">Suivante →</button>
        </div>
      </div>`;
    return;
  }

  body.innerHTML = `
    <div class="dnb-proj-grid">
      ${dnbQuestionsA.map((q, i) => `
        <div class="dnb-proj-card">
          <div class="dnb-proj-card-head">
            <span>Q${i + 1}</span>
            <span style="font-size:0.75rem; color:#64748b;">0,5 pt</span>
          </div>
          <div class="dnb-proj-q">${q.question}</div>
          ${dnbProjState.showAnswers ? `<div class="dnb-proj-ans">✅ ${q.answer}</div>` : ''}
        </div>`).join('')}
    </div>`;
}


/* ==================== OBJECTIFS D'APPRENTISSAGE 4e : SUIVI TBI & CONTRAT A5 PDF (v104) ==================== */
let activeObjModalChapterId = '';
let objModalCurrentTab = 'track'; // 'track' | 'contract'

function openObjectifsModal(forceChId = null, defaultTab = 'track') {
  const list = (typeof OBJECTIFS_4E !== 'undefined' && Array.isArray(OBJECTIFS_4E)) ? OBJECTIFS_4E : [];
  if (!list.length) return;
  const sel = document.getElementById('objChapterSelect');
  if (sel) {
    sel.innerHTML = list.map(o => `<option value="${o.chapterId}">${escapeHtml(o.num)} — ${escapeHtml(o.title)}</option>`).join('');
  }
  const preferred = forceChId || (document.getElementById('viewSession').classList.contains('active-view') ? activeChapterId : '') || activeObjModalChapterId || list[0].chapterId;
  activeObjModalChapterId = list.some(o => o.chapterId === preferred) ? preferred : list[0].chapterId;
  if (sel) sel.value = activeObjModalChapterId;

  const stBar = document.getElementById('objPdfStatusBar');
  if (stBar) stBar.classList.remove('show');
  document.getElementById('objectifsModal').classList.add('open');
  switchObjectifsModalTab(defaultTab === 'contract' ? 'contract' : 'track');
}

function closeObjectifsModal() {
  document.getElementById('objectifsModal').classList.remove('open');
}

function onObjChapterSelectChange() {
  const sel = document.getElementById('objChapterSelect');
  if (!sel) return;
  activeObjModalChapterId = sel.value;
  renderObjectifsModalBody();
  if (objModalCurrentTab === 'contract') renderObjContractPreview();
}

function switchObjectifsModalTab(tab) {
  objModalCurrentTab = tab === 'contract' ? 'contract' : 'track';
  document.querySelectorAll('#objectifsModalTabs .modal-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.objtab === objModalCurrentTab);
  });
  const tTrack = document.getElementById('objTabTrack');
  const tCont = document.getElementById('objTabContract');
  if (tTrack) tTrack.style.display = objModalCurrentTab === 'track' ? 'block' : 'none';
  if (tCont) tCont.style.display = objModalCurrentTab === 'contract' ? 'block' : 'none';
  renderObjectifsModalBody();
  if (objModalCurrentTab === 'contract') renderObjContractPreview();
}

function toggleClassObjDone(objId) {
  const cls = getActiveClass();
  if (!cls.objectifsDone || typeof cls.objectifsDone !== 'object') cls.objectifsDone = {};
  if (!Array.isArray(cls.objectifsDone[activeObjModalChapterId])) cls.objectifsDone[activeObjModalChapterId] = [];
  const arr = cls.objectifsDone[activeObjModalChapterId];
  const idx = arr.indexOf(objId);
  if (idx === -1) arr.push(objId);
  else arr.splice(idx, 1);
  saveAppState();
  renderObjectifsModalBody();
  renderSessionObjectivesBanner();
}

function toggleClassObjToday(objId) {
  const cls = getActiveClass();
  if (!cls.objectifsToday || typeof cls.objectifsToday !== 'object') cls.objectifsToday = {};
  if (!Array.isArray(cls.objectifsToday[activeObjModalChapterId])) cls.objectifsToday[activeObjModalChapterId] = [];
  const arr = cls.objectifsToday[activeObjModalChapterId];
  const idx = arr.indexOf(objId);
  if (idx === -1) arr.push(objId);
  else arr.splice(idx, 1);
  saveAppState();
  renderObjectifsModalBody();
  renderSessionObjectivesBanner();
}

function setAllClassObjDone(markDone) {
  const cls = getActiveClass();
  const objCh = getObjectifsChapter(activeObjModalChapterId);
  if (!objCh) return;
  if (!cls.objectifsDone || typeof cls.objectifsDone !== 'object') cls.objectifsDone = {};
  cls.objectifsDone[activeObjModalChapterId] = markDone ? (objCh.items || []).map(i => i.id) : [];
  saveAppState();
  renderObjectifsModalBody();
  renderSessionObjectivesBanner();
}

function clearClassObjToday() {
  const cls = getActiveClass();
  if (!cls.objectifsToday || typeof cls.objectifsToday !== 'object') cls.objectifsToday = {};
  cls.objectifsToday[activeObjModalChapterId] = [];
  saveAppState();
  renderObjectifsModalBody();
  renderSessionObjectivesBanner();
}

function renderObjectifsModalBody() {
  const cls = getActiveClass();
  const objCh = getObjectifsChapter(activeObjModalChapterId);
  const titleEl = document.getElementById('objectifsModalTitle');
  if (titleEl && objCh) {
    titleEl.innerHTML = `🎯 Objectifs 4<sup>e</sup> (BO 2026) — ${escapeHtml(cls.name)}`;
  }
  const listEl = document.getElementById('objTeacherList');
  const badgeEl = document.getElementById('objChapterProgressBadge');
  if (!listEl || !objCh) return;

  const doneArr = (cls.objectifsDone && Array.isArray(cls.objectifsDone[activeObjModalChapterId])) ? cls.objectifsDone[activeObjModalChapterId] : [];
  const todayArr = (cls.objectifsToday && Array.isArray(cls.objectifsToday[activeObjModalChapterId])) ? cls.objectifsToday[activeObjModalChapterId] : [];
  const items = objCh.items || [];
  const doneCount = items.filter(it => doneArr.includes(it.id)).length;
  const todayCount = items.filter(it => todayArr.includes(it.id)).length;

  if (badgeEl) {
    badgeEl.textContent = `${cls.name} : ${doneCount} / ${items.length} traités${todayCount ? ` • ⭐ ${todayCount} du jour` : ''}`;
  }
  updateObjContractScopeLabels();

  listEl.innerHTML = items.map((it, idx) => {
    const isDone = doneArr.includes(it.id);
    const isToday = todayArr.includes(it.id);
    return `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:9px 11px; border-radius:10px; border:1.5px solid ${isToday ? '#f59e0b' : (isDone ? '#86efac' : '#cbd5e1')}; background:${isToday ? '#fffbeb' : (isDone ? '#f0fdf4' : '#ffffff')};">
        <label style="display:flex; align-items:flex-start; gap:9px; flex:1; cursor:pointer; font-size:0.89rem; font-weight:600; color:#0f172a; line-height:1.4;">
          <input type="checkbox" ${isDone ? 'checked' : ''} onchange="toggleClassObjDone('${it.id}')" style="margin-top:3px; width:16px; height:16px; accent-color:#16a34a; flex-shrink:0;">
          <span><strong style="color:#4338ca;">${idx + 1}.</strong> ${escapeHtml(it.text)}</span>
        </label>
        <button type="button" class="btn ${isToday ? 'btn-flash' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.76rem; white-space:nowrap;" onclick="toggleClassObjToday('${it.id}')" title="Mettre en avant comme objectif travaillé aujourd'hui au TBI">
          ${isToday ? '⭐ Du jour' : '☆ Du jour'}
        </button>
      </div>`;
  }).join('');
}

/* ---------- PROJECTION PLEIN ÉCRAN TBI DES OBJECTIFS DU JOUR ---------- */
function openObjectifsTbiOverlay() {
  const cls = getActiveClass();
  const objCh = getObjectifsChapter(activeObjModalChapterId);
  if (!objCh) return;
  const todayArr = (cls.objectifsToday && Array.isArray(cls.objectifsToday[activeObjModalChapterId])) ? cls.objectifsToday[activeObjModalChapterId] : [];
  const doneArr = (cls.objectifsDone && Array.isArray(cls.objectifsDone[activeObjModalChapterId])) ? cls.objectifsDone[activeObjModalChapterId] : [];
  const allItems = objCh.items || [];
  const focusItems = todayArr.length ? allItems.filter(it => todayArr.includes(it.id)) : allItems;
  const isTodayOnly = todayArr.length > 0;

  const titleEl = document.getElementById('objTbiTitle');
  const bodyEl = document.getElementById('objTbiBody');
  if (titleEl) {
    titleEl.textContent = isTodayOnly
      ? `🎯 Objectif${focusItems.length > 1 ? 's' : ''} de la séance — ${objCh.title} (${cls.name})`
      : `🎯 Objectifs du chapitre ${objCh.num} — ${objCh.title} (${cls.name})`;
  }
  if (bodyEl) {
    bodyEl.innerHTML = `
      <div style="max-width:1100px; width:100%; margin:auto; display:flex; flex-direction:column; gap:16px;">
        <div style="text-align:center; font-size:1.35rem; font-weight:800; color:#bae6fd; letter-spacing:0.01em;">
          ${isTodayOnly ? "Aujourd'hui, je vais apprendre à :" : "À la fin du chapitre, je dois être capable de :"}
        </div>
        <div style="display:flex; flex-direction:column; gap:14px;">
          ${focusItems.map((it, idx) => {
            const isDone = doneArr.includes(it.id);
            return `
              <div style="background:#ffffff; color:#0f172a; border-radius:16px; padding:18px 24px; border-left:8px solid ${isTodayOnly ? '#f59e0b' : (isDone ? '#16a34a' : '#2563eb')}; box-shadow:0 10px 28px rgba(0,0,0,0.28); display:flex; align-items:center; gap:16px;">
                <span style="width:42px; height:42px; border-radius:12px; background:${isTodayOnly ? '#fef3c7' : (isDone ? '#dcfce7' : '#e0e7ff')}; color:${isTodayOnly ? '#92400e' : (isDone ? '#166534' : '#312e81')}; font-size:1.25rem; font-weight:900; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;">
                  ${isDone ? '✓' : (idx + 1)}
                </span>
                <span style="font-size:${focusItems.length <= 3 ? '1.65rem' : '1.32rem'}; font-weight:800; line-height:1.35;">${escapeHtml(it.text)}</span>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }
  document.getElementById('objectifsTbiOverlay').classList.add('open');
}

function closeObjectifsTbiOverlay() {
  document.getElementById('objectifsTbiOverlay').classList.remove('open');
}

/* ---------- CONTRAT DE CHAPITRE PAPIER A5 (2 FICHES IDENTIQUES PAR PAGE A4 — FILTRABLE v105) ---------- */
function updateObjContractScopeLabels() {
  const sel = document.getElementById('objContractScopeSelect');
  const objCh = getObjectifsChapter(activeObjModalChapterId);
  if (!sel || !objCh) return;
  const cls = getActiveClass();
  const allItems = objCh.items || [];
  const todayArr = (cls && cls.objectifsToday && Array.isArray(cls.objectifsToday[activeObjModalChapterId])) ? cls.objectifsToday[activeObjModalChapterId] : [];
  const doneArr = (cls && cls.objectifsDone && Array.isArray(cls.objectifsDone[activeObjModalChapterId])) ? cls.objectifsDone[activeObjModalChapterId] : [];
  const todayCnt = allItems.filter(it => todayArr.includes(it.id)).length;
  const doneCnt = allItems.filter(it => doneArr.includes(it.id)).length;

  const optAll = sel.querySelector('option[value="all"]');
  const optToday = sel.querySelector('option[value="today"]');
  const optDone = sel.querySelector('option[value="done"]');
  if (optAll) optAll.textContent = `📚 Tout le chapitre (${allItems.length} objectif${allItems.length > 1 ? 's' : ''})`;
  if (optToday) optToday.textContent = `⭐ Uniquement ceux marqués « Du jour » (${todayCnt} objectif${todayCnt > 1 ? 's' : ''})`;
  if (optDone) optDone.textContent = `✅ Uniquement ceux cochés « traités » (${doneCnt} objectif${doneCnt > 1 ? 's' : ''})`;
}

function getFilteredObjContractItems(objCh, scope) {
  const allItems = (objCh && Array.isArray(objCh.items)) ? objCh.items : [];
  const cls = getActiveClass();
  if (scope === 'today') {
    const todayArr = (cls && cls.objectifsToday && Array.isArray(cls.objectifsToday[objCh.chapterId])) ? cls.objectifsToday[objCh.chapterId] : [];
    return allItems.filter(it => todayArr.includes(it.id));
  }
  if (scope === 'done') {
    const doneArr = (cls && cls.objectifsDone && Array.isArray(cls.objectifsDone[objCh.chapterId])) ? cls.objectifsDone[objCh.chapterId] : [];
    return allItems.filter(it => doneArr.includes(it.id));
  }
  return allItems;
}

function buildSingleA5ContractHtml(objCh, items, opts) {
  const cls = getActiveClass();
  let qrBox = '';
  if (opts.includeQr && typeof window.generateQrSvg === 'function') {
    const rel = `eleves.html?tab=objectifs&ch=${encodeURIComponent(objCh.chapterId)}`;
    let fullUrl = rel;
    try { fullUrl = new URL(rel, window.location.href).href; } catch (e) {}
    const svg = window.generateQrSvg(fullUrl, 54);
    if (svg) {
      qrBox = `<div style="display:flex; flex-direction:column; align-items:center; gap:2px; border:1px solid #cbd5e1; border-radius:6px; padding:3px 5px; background:#fff; flex-shrink:0;">${svg}<span style="font-size:6.2pt; font-weight:800; color:#065f46; text-align:center;">Objectifs &amp; Exos</span></div>`;
    }
  }
  const dysStyle = opts.dysAdapted ? "font-family:Verdana,'Trebuchet MS',sans-serif; letter-spacing:0.03em; line-height:1.55;" : "";
  const subLabel = opts.scope === 'today'
    ? 'Objectifs ciblés (séquence en cours)'
    : (opts.scope === 'done' ? 'Bilan des objectifs travaillés en classe' : 'À coller en début de chapitre');
  const colHeading = opts.scope === 'today'
    ? 'Objectifs à maîtriser sur cette séquence :'
    : (opts.scope === 'done' ? 'Objectifs déjà travaillés que je dois savoir faire seul :' : 'À la fin du chapitre, je dois être capable de :');

  return `
    <div class="a5-contract-card" style="${dysStyle}">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; border:1.5px solid #065f46; border-left:5px solid #059669; border-radius:7px; padding:6px 10px; background:#f0fdf4; margin-bottom:7px;">
        <div style="flex:1; min-width:0;">
          <div style="font-size:7.6pt; font-weight:800; color:#047857; text-transform:uppercase;">Collège Paul Hermann • Mathématiques 4<sup>e</sup> (${escapeHtml(cls.name)})</div>
          <div style="font-size:11pt; font-weight:900; color:#0f172a; margin-top:1px;">🎯 Contrat d'objectifs — Ch. ${escapeHtml(objCh.num)} : ${escapeHtml(objCh.title)}</div>
          <div style="font-size:7.8pt; color:#334155; margin-top:2px;">Nom &amp; Prénom : ..................................................... &nbsp;•&nbsp; ${subLabel}</div>
        </div>
        ${qrBox}
      </div>
      <table style="width:100%; border-collapse:collapse; font-size:${opts.dysAdapted ? '8.4pt' : '8.2pt'};">
        <thead>
          <tr style="background:#0f172a; color:#ffffff;">
            <th style="border:1px solid #475569; padding:4px 6px; text-align:left;">${colHeading}</th>
            <th style="border:1px solid #475569; padding:4px 4px; width:56px; text-align:center; font-size:7pt;">Avant<br>révision</th>
            <th style="border:1px solid #475569; padding:4px 4px; width:56px; text-align:center; font-size:7pt;">Prêt<br>pour DS</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((it, idx) => `
            <tr>
              <td style="border:1px solid #94a3b8; padding:${opts.dysAdapted ? '5px 7px' : '4px 6px'}; background:#ffffff;"><strong>${idx + 1}.</strong> ${escapeHtml(it.text)}</td>
              <td style="border:1px solid #94a3b8; text-align:center; background:#ffffff; color:#94a3b8; font-size:9pt;">☐</td>
              <td style="border:1px solid #94a3b8; text-align:center; background:#ffffff; color:#94a3b8; font-size:9pt;">☐</td>
            </tr>`).join('')}
        </tbody>
      </table>
      <div style="margin-top:5px; display:flex; justify-content:space-between; font-size:7.2pt; color:#475569; font-weight:700;">
        <span>Auto-évaluation : 🟢 Je sais faire seul &nbsp;•&nbsp; 🟠 À retravailler &nbsp;•&nbsp; 🔴 Besoin d'aide</span>
        <span>Programme 4e (BO 2026)</span>
      </div>
    </div>`;
}

function getObjContractPrintCss(twoUp) {
  return `
    @page { size: A4 portrait; margin: 9mm 10mm; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Segoe UI', system-ui, Arial, sans-serif; color: #0f172a; background: #ffffff; }
    .a5-sheet-wrap { display: flex; flex-direction: column; gap: 0; }
    .a5-contract-card { padding: 4px 2px; }
    .a5-cut-line {
      border-top: 1.5px dashed #94a3b8;
      margin: 11px 0;
      position: relative;
      text-align: center;
    }
    .a5-cut-line span {
      position: relative;
      top: -8px;
      background: #ffffff;
      padding: 0 8px;
      font-size: 7.5pt;
      font-weight: 800;
      color: #64748b;
    }
  `;
}

function buildObjContractBody() {
  const objCh = getObjectifsChapter(activeObjModalChapterId);
  if (!objCh) return { html: '', opts: {}, objCh: null, count: 0 };
  updateObjContractScopeLabels();
  const scope = document.getElementById('objContractScopeSelect') ? document.getElementById('objContractScopeSelect').value : 'all';
  const opts = {
    scope,
    twoUp: document.getElementById('objOptTwoUp') ? document.getElementById('objOptTwoUp').checked : true,
    includeQr: document.getElementById('objOptQr') ? document.getElementById('objOptQr').checked : true,
    dysAdapted: document.getElementById('objOptDys') ? document.getElementById('objOptDys').checked : false
  };
  const items = getFilteredObjContractItems(objCh, scope);
  if (!items.length) {
    return { html: '', opts, objCh, count: 0 };
  }
  const card = buildSingleA5ContractHtml(objCh, items, opts);
  const html = opts.twoUp
    ? `<div class="a5-sheet-wrap">${card}<div class="a5-cut-line"><span>✂️ Découper ici (2 fiches A5 par feuille A4)</span></div>${card}</div>`
    : `<div class="a5-sheet-wrap">${card}</div>`;
  return { html, opts, objCh, count: items.length };
}

function renderObjContractPreview() {
  const box = document.getElementById('objContractPreview');
  if (!box) return;
  const { html, opts, count } = buildObjContractBody();
  if (!count) {
    const msg = opts.scope === 'today'
      ? "Aucun objectif n'est marqué « ⭐ Du jour » sur ce chapitre. Étoile-en un dans l'onglet 1 ou choisis « 📚 Tout le chapitre »."
      : "Aucun objectif n'est coché « traité » pour cette classe sur ce chapitre. Coche-en dans l'onglet 1 ou choisis « 📚 Tout le chapitre ».";
    box.innerHTML = `<div style="padding:20px; text-align:center; color:#b45309; background:#fffbeb; border:1.5px solid #fcd34d; border-radius:10px; font-weight:700; font-size:0.88rem;">⚠️ ${msg}</div>`;
    return;
  }
  box.innerHTML = `<style>${getObjContractPrintCss(true)}</style>${html}`;
}

function openObjContractPrintWindow() {
  const { html, opts, objCh, count } = buildObjContractBody();
  if (!objCh || !count) {
    alert("Aucun objectif dans ce filtre : sélectionne « Tout le chapitre » ou marque au moins un objectif dans l'onglet 1.");
    return;
  }
  const css = getObjContractPrintCss(opts.twoUp);
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) {
    document.getElementById('print-area').innerHTML = `<style>${css}</style>${html}`;
    window.print();
    return;
  }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Contrat d'objectifs — ${escapeHtml(objCh.title)}</title><style>${css}</style></head><body>${html}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 350);
}

async function downloadObjContractPdf() {
  const statusBar = document.getElementById('objPdfStatusBar');
  const statusText = document.getElementById('objPdfStatusText');
  const { html, opts, objCh, count } = buildObjContractBody();
  if (!objCh || !count) {
    if (statusBar) statusBar.classList.add('show');
    if (statusText) statusText.textContent = "⚠️ Aucun objectif dans ce filtre : choisis « Tout le chapitre » ou sélectionne des objectifs dans l'onglet 1.";
    return;
  }
  if (!(await ensureHtml2PdfReady(statusBar, statusText))) {
    if (statusBar) statusBar.classList.add('show');
    if (statusText) statusText.textContent = '⚠️ Mode hors ligne : ouverture de l’impression PDF native...';
    setTimeout(openObjContractPrintWindow, 350);
    return;
  }
  if (statusBar) statusBar.classList.add('show');
  if (statusText) statusText.textContent = '⏳ Génération du Contrat A5 PDF...';
  const container = document.createElement('div');
  container.style.cssText = 'position:fixed; left:-99999px; top:0; width:190mm; background:#fff; z-index:-1;';
  container.innerHTML = `<style>${getObjContractPrintCss(opts.twoUp)}</style><div class="pdf-root">${html}</div>`;
  document.body.appendChild(container);
  try {
    await html2pdf().set({
      margin: [9, 10, 9, 10],
      filename: `Contrat_Objectifs_Ch${objCh.num}_4e_Paul_Hermann.pdf`,
      image: { type: 'jpeg', quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).from(container.querySelector('.pdf-root')).save();
    if (statusText) statusText.textContent = '✅ Contrat d’objectifs A5 PDF téléchargé !';
  } catch (err) {
    openObjContractPrintWindow();
  } finally {
    document.body.removeChild(container);
  }
}


/* ==================== BANDEAU « OBJECTIF DU JOUR » EN SÉANCE TBI (v108) ==================== */
let sessionObjBannerCollapsed = false;

function toggleSessionObjBannerCollapse() {
  sessionObjBannerCollapsed = !sessionObjBannerCollapsed;
  renderSessionObjectivesBanner();
}

function toggleSessionObjDoneQuick(objId) {
  const cls = getActiveClass();
  if (!cls || !activeChapterId) return;
  if (!cls.objectifsDone || typeof cls.objectifsDone !== 'object') cls.objectifsDone = {};
  if (!Array.isArray(cls.objectifsDone[activeChapterId])) cls.objectifsDone[activeChapterId] = [];
  const arr = cls.objectifsDone[activeChapterId];
  const idx = arr.indexOf(objId);
  if (idx === -1) arr.push(objId);
  else arr.splice(idx, 1);
  saveAppState();
  renderSessionObjectivesBanner();
  if (document.getElementById('objectifsModal') && document.getElementById('objectifsModal').classList.contains('open')) {
    renderObjectifsModalBody();
  }
}

function openSessionTodayObjectivesTbi() {
  activeObjModalChapterId = activeChapterId;
  openObjectifsTbiOverlay();
}

function renderSessionObjectivesBanner() {
  const banner = document.getElementById('sessionObjBanner');
  if (!banner) return;
  const sessionView = document.getElementById('viewSession');
  if (!sessionView || !sessionView.classList.contains('active-view') || !activeChapterId) {
    banner.classList.remove('visible');
    return;
  }
  const cls = getActiveClass();
  const objCh = (typeof getObjectifsChapter === 'function') ? getObjectifsChapter(activeChapterId) : null;
  const todayIds = (cls && cls.objectifsToday && Array.isArray(cls.objectifsToday[activeChapterId])) ? cls.objectifsToday[activeChapterId] : [];
  const doneIds = (cls && cls.objectifsDone && Array.isArray(cls.objectifsDone[activeChapterId])) ? cls.objectifsDone[activeChapterId] : [];
  const todayItems = (objCh && Array.isArray(objCh.items)) ? objCh.items.filter(it => todayIds.includes(it.id)) : [];

  if (!todayItems.length) {
    banner.classList.remove('visible');
    banner.innerHTML = '';
    return;
  }

  const doneTodayCnt = todayItems.filter(it => doneIds.includes(it.id)).length;
  banner.classList.add('visible');
  banner.classList.toggle('collapsed', sessionObjBannerCollapsed);

  banner.innerHTML = `
    <div class="session-obj-top">
      <div class="session-obj-title" onclick="toggleSessionObjBannerCollapse()" title="Cliquer pour replier / déplier le bandeau">
        <span>🎯 Objectif${todayItems.length > 1 ? 's' : ''} du jour (${doneTodayCnt}/${todayItems.length} traité${doneTodayCnt > 1 ? 's' : ''})</span>
        <span style="font-size:0.74rem; color:#047857; font-weight:700;">${sessionObjBannerCollapsed ? '▸ Déplier' : '▾ Replier'}</span>
      </div>
      <div class="session-obj-actions">
        <span style="font-size:0.74rem; color:#475569; font-weight:700;" class="hidden-sm">Clique sur un objectif pour le valider ✓</span>
        <button type="button" class="btn btn-ilots" style="padding:3px 9px; font-size:0.75rem;" onclick="openSessionTodayObjectivesTbi()" title="Afficher les objectifs du jour en plein écran au TBI">📺 Projeter</button>
        <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.75rem;" onclick="openObjectifsModal(activeChapterId, 'track')" title="Modifier les objectifs du jour">⚙️ Gérer</button>
      </div>
    </div>
    <div class="session-obj-chips">
      ${todayItems.map((it) => {
        const isDone = doneIds.includes(it.id);
        return `
          <button type="button" class="session-obj-chip ${isDone ? 'done' : ''}" onclick="toggleSessionObjDoneQuick('${it.id}')" title="${isDone ? 'Traité avec ' + escapeHtml(cls.name) + ' — cliquer pour annuler' : 'Cliquer pour marquer comme traité avec ' + escapeHtml(cls.name)}">
            <span class="session-obj-chip-badge">${isDone ? '✅' : '⭐'}</span>
            <span>${escapeHtml(it.text)}</span>
          </button>`;
      }).join('')}
    </div>`;
}
