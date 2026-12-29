/* ==========================================================================
 * TABLEAU DE BORD CLOUD PROFESSEUR — COLLÈGE PAUL HERMANN (v248)
 * Chargé UNIQUEMENT sur index.html (nécessite js/cloud_core.js chargé avant)
 * ========================================================================== */
let phCloudShowSoclePanel = false;
let phCloudShowPrepDsPanel = false;

function formatCloudActivityBadge(actType) {
  const map = {
    PREPARE_DS:        '📘 Prép. D.S.',
    PREPARE_DS_REPAIR: '🛠️ Réparation piège',
    DS_BLANC_HYBRIDE:  '📝 D.S. Blanc A/B',
    TACHE_COMPLEXE:    '🧠 Tâche complexe',
    DEVOIR_COMMUN_50:  '📄 Devoir Commun /50',
    REDACTION:         '✍️ Rédaction guidée',
    CAPSULE_TUTO:      '🎬 Capsule Vidéo',
    AUTO_REVENGE:      '🔁 Revanche Automatismes',
    CEINTURE:          '🥋 Ceinture',
    MINI_BREVET:       '🎓 Mini-Brevet',
    EXPRESS_10MIN:     '⏱️ Express 10 min'
  };
  const k = String(actType || '').trim();
  return map[k] || k || 'Activité';
}

function formatCloudChapterLabel(chId) {
  if (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) {
    const found = CHAPTERS.find(c => c.id === chId);
    if (found) return `${found.tag} — ${found.title}`;
  }
  return String(chId || '');
}

function extractCloudPrepDsStats(keys, stuLogs) {
  const k = (keys && typeof keys === 'object') ? keys : {};
  const pds = (k.ph_maths4e_prepare_ds_v1 && typeof k.ph_maths4e_prepare_ds_v1 === 'object') ? k.ph_maths4e_prepare_ds_v1 : {};
  const dc50 = (k.ph_maths4e_dc50_v1 && typeof k.ph_maths4e_dc50_v1 === 'object') ? k.ph_maths4e_dc50_v1 : {};
  let soloDone = 0, soloOk = 0, tcDoneCount = 0;
  const dsNotes = [];
  const chList = [];
  Object.keys(pds).forEach(cid => {
    const c = pds[cid] || {};
    let cDone = 0, cOk = 0;
    Object.values(c.parts || {}).forEach(p => {
      cDone += Number(p && p.done) || 0;
      cOk += Number(p && p.ok) || 0;
    });
    soloDone += cDone;
    soloOk += cOk;
    const tc1 = !!c.tcDone, tc2 = !!c.tc2Done;
    if (tc1) tcDoneCount++;
    if (tc2) tcDoneCount++;
    const hasDs = c.dsNote !== null && c.dsNote !== undefined && !isNaN(Number(c.dsNote));
    if (hasDs) dsNotes.push({ chId: cid, note: Number(c.dsNote), sub: c.dsSub || 'A' });
    if (cDone > 0 || hasDs || tc1 || tc2) {
      chList.push({ chId: cid, done: cDone, ok: cOk, dsNote: hasDs ? Number(c.dsNote) : null, dsSub: c.dsSub || 'A', tc1, tc2, tcHints: c.tcHints, tc2Hints: c.tc2Hints });
    }
  });
  const dsAvg20 = dsNotes.length
    ? Math.round((dsNotes.reduce((a, b) => a + b.note, 0) / dsNotes.length) * 10) / 10
    : null;
  const dcEntries = Object.keys(dc50).map(id => ({ id, score: Number(dc50[id]) || 0 })).filter(e => e.score > 0);
  const dcBest50 = dcEntries.length ? Math.max(...dcEntries.map(e => e.score)) : null;
  const repairsCount = Array.isArray(stuLogs)
    ? stuLogs.filter(l => String(l.activity_type || '') === 'PREPARE_DS_REPAIR').length
    : 0;
  return { soloDone, soloOk, dsNotes, dsAvg20, tcDoneCount, dcEntries, dcBest50, repairsCount, chList };
}

function renderCloudPrepareDsPanelHtml(classRows, profiles, filteredLogs) {
  const byCode = {};
  (profiles || []).forEach(p => { byCode[String(p.student_code || '').toUpperCase()] = p; });
  const logsByCode = {};
  (filteredLogs || []).forEach(l => {
    const c = String(l.student_code || '').toUpperCase();
    if (!logsByCode[c]) logsByCode[c] = [];
    logsByCode[c].push(l);
  });

  const rowsData = (classRows || []).map(r => {
    const prof = byCode[r.code] || {};
    const keys = (prof.state_json && prof.state_json.keys) || {};
    const st = extractCloudPrepDsStats(keys, logsByCode[r.code] || []);
    return { row: r, st };
  });

  const activeStu = rowsData.filter(x => x.st.soloDone > 0 || x.st.dsNotes.length > 0 || x.st.tcDoneCount > 0 || x.st.dcEntries.length > 0);
  const allDsNotes = rowsData.flatMap(x => x.st.dsNotes.map(d => d.note));
  const classDsAvg = allDsNotes.length ? (Math.round((allDsNotes.reduce((a, b) => a + b, 0) / allDsNotes.length) * 10) / 10) : null;
  const totalTc = rowsData.reduce((a, x) => a + x.st.tcDoneCount, 0);
  const totalDc = rowsData.reduce((a, x) => a + x.st.dcEntries.length, 0);
  const totalRepairs = rowsData.reduce((a, x) => a + x.st.repairsCount, 0);

  const chMap = {};
  rowsData.forEach(x => {
    x.st.chList.forEach(c => {
      if (!chMap[c.chId]) chMap[c.chId] = { chId: c.chId, students: 0, dsSum: 0, dsCnt: 0, tcCnt: 0 };
      chMap[c.chId].students++;
      if (c.dsNote !== null) { chMap[c.chId].dsSum += c.dsNote; chMap[c.chId].dsCnt++; }
      chMap[c.chId].tcCnt += (c.tc1 ? 1 : 0) + (c.tc2 ? 1 : 0);
    });
  });
  const topCh = Object.values(chMap).sort((a, b) => b.students - a.students).slice(0, 6);

  return `
    <div style="background:#f5f3ff; border:1.6px solid #c4b5fd; border-left:5px solid #6d28d9; border-radius:12px; padding:11px 13px; display:flex; flex-direction:column; gap:9px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <strong style="font-size:0.86rem; color:#4c1d95;">📘 Suivi « Je prépare mon D.S. », Tâches Complexes &amp; Devoirs Communs (/50)</strong>
        <span style="font-size:0.74rem; font-weight:800; color:#5b21b6;">${activeStu.length} / ${rowsData.length} élève(s) actif(s)</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:7px;">
        <div style="background:#ffffff; border:1px solid #ddd6fe; border-radius:9px; padding:7px 9px; text-align:center;">
          <div style="font-size:0.7rem; font-weight:800; color:#5b21b6;">MOYENNE D.S. BLANCS</div>
          <div style="font-size:1.05rem; font-weight:900; color:#1e1b4b;">${classDsAvg !== null ? `${String(classDsAvg).replace('.', ',')} / 20` : '—'}</div>
          <div style="font-size:0.68rem; color:#64748b;">${allDsNotes.length} copie(s) vérifiée(s)</div>
        </div>
        <div style="background:#ffffff; border:1px solid #ddd6fe; border-radius:9px; padding:7px 9px; text-align:center;">
          <div style="font-size:0.7rem; font-weight:800; color:#15803d;">TÂCHES COMPLEXES</div>
          <div style="font-size:1.05rem; font-weight:900; color:#14532d;">🧠 ${totalTc}</div>
          <div style="font-size:0.68rem; color:#64748b;">validée(s) (Niv. 1 &amp; 2)</div>
        </div>
        <div style="background:#ffffff; border:1px solid #ddd6fe; border-radius:9px; padding:7px 9px; text-align:center;">
          <div style="font-size:0.7rem; font-weight:800; color:#1d4ed8;">DEVOIRS COMMUNS</div>
          <div style="font-size:1.05rem; font-weight:900; color:#1e3a8a;">📄 ${totalDc}</div>
          <div style="font-size:0.68rem; color:#64748b;">vérification(s) /50</div>
        </div>
        <div style="background:#ffffff; border:1px solid #ddd6fe; border-radius:9px; padding:7px 9px; text-align:center;">
          <div style="font-size:0.7rem; font-weight:800; color:#b45309;">PIÈGES RÉPARÉS</div>
          <div style="font-size:1.05rem; font-weight:900; color:#78350f;">🛠️ ${totalRepairs}</div>
          <div style="font-size:0.68rem; color:#64748b;">remédiation(s) réussie(s)</div>
        </div>
      </div>
      ${topCh.length ? `
        <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
          <span style="font-size:0.73rem; font-weight:900; color:#4c1d95;">Chapitres travaillés :</span>
          ${topCh.map(c => `<span style="background:#ffffff; border:1px solid #c4b5fd; border-radius:999px; padding:2px 9px; font-size:0.72rem; font-weight:800; color:#3b0764;">${_cloudEsc(formatCloudChapterLabel(c.chId))} (${c.students} él.${c.dsCnt ? ` • moy ${String(Math.round((c.dsSum / c.dsCnt) * 10) / 10).replace('.', ',')}/20` : ''}${c.tcCnt ? ` • 🧠 ${c.tcCnt}` : ''})</span>`).join('')}
        </div>` : ''}
      ${activeStu.length ? `
        <div style="max-height:200px; overflow:auto; border:1px solid #ddd6fe; border-radius:9px; background:#ffffff;">
          <table style="width:100%; border-collapse:collapse; font-size:0.77rem;">
            <thead>
              <tr style="background:#ede9fe; color:#3b0764;">
                <th style="text-align:left; padding:5px 8px;">Élève</th>
                <th style="text-align:center; padding:5px 6px;">Exos Seul (justes)</th>
                <th style="text-align:center; padding:5px 6px;">D.S. Blancs (/20)</th>
                <th style="text-align:center; padding:5px 6px;">Tâches (/38)</th>
                <th style="text-align:center; padding:5px 6px;">Devoir Commun</th>
                <th style="text-align:center; padding:5px 6px;">🛠️ Réparations</th>
              </tr>
            </thead>
            <tbody>
              ${activeStu.sort((a, b) => (b.st.dsNotes.length + b.st.tcDoneCount) - (a.st.dsNotes.length + a.st.tcDoneCount) || b.st.soloDone - a.st.soloDone).map(({ row, st }) => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:5px 8px; font-weight:800;"><a href="#" onclick="event.preventDefault(); openCloudStudentDetail('${_cloudEsc(row.code).replace(/'/g, "\\'")}');" style="color:#4c1d95; text-decoration:none;">${_cloudEsc(row.name)}</a></td>
                  <td style="text-align:center; font-weight:700;">${st.soloDone ? `${st.soloOk} / ${st.soloDone}` : '—'}</td>
                  <td style="text-align:center; font-weight:900; color:${st.dsAvg20 !== null && st.dsAvg20 >= 12 ? '#15803d' : '#b45309'};">${st.dsAvg20 !== null ? `${String(st.dsAvg20).replace('.', ',')} (${st.dsNotes.length})` : '—'}</td>
                  <td style="text-align:center; font-weight:800; color:#6d28d9;">${st.tcDoneCount ? `🧠 ${st.tcDoneCount}/38` : '—'}</td>
                  <td style="text-align:center; font-weight:800; color:#1d4ed8;">${st.dcBest50 !== null ? `${String(st.dcBest50).replace('.', ',')}/50` : '—'}</td>
                  <td style="text-align:center; font-weight:700; color:#b45309;">${st.repairsCount || '—'}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>` : `<div style="font-size:0.78rem; color:#5b21b6; font-weight:700;">Aucune session « Je prépare mon D.S. », Tâche complexe ou Devoir Commun synchronisée pour cette classe pour le moment.</div>`}
    </div>`;
}

/* ==================== GESTION LOCALE DES CODES ANONYMES (PROF — ZERO PII CLOUD) ==================== */
function loadCloudRosterCodes() {
  try {
    const p = JSON.parse(localStorage.getItem(PH_CLOUD_ROSTER_KEY) || '{}');
    return (p && typeof p === 'object') ? p : {};
  } catch (e) { return {}; }
}

function saveCloudRosterCodes(map) {
  try { localStorage.setItem(PH_CLOUD_ROSTER_KEY, JSON.stringify(map || {})); } catch (e) {}
}

function loadCloudRosterFirstNames() {
  try {
    const p = JSON.parse(localStorage.getItem(PH_CLOUD_ROSTER_FN_KEY) || '{}');
    return (p && typeof p === 'object') ? p : {};
  } catch (e) { return {}; }
}

function saveCloudRosterFirstNames(map) {
  try { localStorage.setItem(PH_CLOUD_ROSTER_FN_KEY, JSON.stringify(map || {})); } catch (e) {}
}

function getDisplayFirstNameForStudent(cid, studentName) {
  const fnMap = loadCloudRosterFirstNames();
  if (fnMap[cid] && typeof fnMap[cid][studentName] === 'string' && fnMap[cid][studentName].trim()) {
    return fnMap[cid][studentName].trim();
  }
  return extractDefaultFirstName(studentName);
}

function updateSingleStudentFirstName(studentName, newFn) {
  if (typeof getTrackerClassAndStudents !== 'function') return;
  const { cid } = getTrackerClassAndStudents();
  const fnMap = loadCloudRosterFirstNames();
  if (!fnMap[cid]) fnMap[cid] = {};
  const clean = String(newFn || '').trim().slice(0, 32);
  if (clean) fnMap[cid][studentName] = clean;
  else delete fnMap[cid][studentName];
  saveCloudRosterFirstNames(fnMap);
}

async function preloadEncryptedFirstNamesForActiveClass() {
  const fb = document.getElementById('csRosterFeedback');
  const sec = getTeacherSecret();
  if (!isCloudConfigured() || !sec) {
    if (fb) fb.innerHTML = '<span style="color:#b91c1c;">⚠️ Renseigne d’abord ta configuration Cloud et ton Secret Prof dans l’onglet Configuration.</span>';
    return;
  }
  if (typeof getTrackerClassAndStudents !== 'function') return;
  const { cls, cid, students } = getTrackerClassAndStudents();
  const roster = loadCloudRosterCodes()[cid] || {};
  const targets = students
    .map(st => ({ name: st, code: String(roster[st] || '').trim().toUpperCase(), fn: getDisplayFirstNameForStudent(cid, st) }))
    .filter(x => x.code.length >= 3 && x.fn);

  if (!targets.length) {
    if (fb) fb.innerHTML = '<span style="color:#b45309;">⚠️ Génère d’abord les codes anonymes des élèves de cette classe.</span>';
    return;
  }

  if (fb) fb.innerHTML = `<span style="color:#0369a1;">⏳ Enregistrement sécurisé de ${targets.length} code(s) + prénoms chiffrés…</span>`;
  try {
    const entries = targets.map(t => ({
      student_code: t.code,
      class_code: inferClassCodeFromStudentCode(t.code),
      fnEnc: encodeStudentFirstName(t.fn, t.code)
    }));
    let okCount = 0;
    try {
      // Méthode rapide v208 (1 seul appel batch protégé par Secret Prof, compatible liste blanche)
      const cnt = await dispatchCloudAction('teacher_register_codes', { p_teacher_secret: sec, p_entries: entries }, sec);
      okCount = Number(cnt) || entries.length;
    } catch (batchErr) {
      // Repli compatible v205/v207 si supabase_upgrade_v208.sql n'est pas encore exécuté
      const dash = await dispatchCloudAction('teacher_dashboard', { p_teacher_secret: sec }, sec);
      const existingByCode = {};
      if (dash && Array.isArray(dash.profiles)) {
        dash.profiles.forEach(p => {
          const c = String(p.student_code || '').toUpperCase();
          if (c && p.state_json && typeof p.state_json === 'object') existingByCode[c] = p.state_json;
        });
      }
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        if (fb) fb.innerHTML = `<span style="color:#0369a1;">⏳ Envoi des prénoms chiffrés (${i + 1} / ${targets.length})…</span>`;
        const prevState = existingByCode[t.code] || { v: 2, keys: {}, ex: {} };
        const nextState = { ...prevState, v: prevState.v || 2, keys: prevState.keys || {}, ex: prevState.ex || {}, fnEnc: encodeStudentFirstName(t.fn, t.code) };
        await dispatchCloudAction('push_profile', { p_student_code: t.code, p_class_code: inferClassCodeFromStudentCode(t.code), p_state: nextState }, null);
        okCount++;
      }
    }
    if (fb) fb.innerHTML = `<span style="color:#15803d;">✅ ${okCount} code(s) & prénom(s) chiffré(s) enregistrés pour ${_cloudEsc(cls.name || 'la classe')} ! Chaque élève verra « 👋 Bonjour Prénom » dès qu’il saisira son code.</span>`;
    phUiToast(`✅ ${okCount} code(s) & prénoms chiffrés pré-chargés !`);
  } catch (e) {
    if (fb) fb.innerHTML = `<span style="color:#b91c1c;">❌ Erreur : ${_cloudEsc(e.message || e)}</span>`;
  }
}

function makeClassPrefix(clsName) {
  const clean = String(clsName || '4E').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return (clean.slice(0, 3) || '4E');
}

function generateRandomSuffix(existingSet) {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  for (let t = 0; t < 200; t++) {
    let s = '';
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    if (!existingSet.has(s)) return s;
  }
  return String(Date.now()).slice(-4);
}

function generateMissingCodesForActiveClass() {
  if (typeof getTrackerClassAndStudents !== 'function') return;
  const { cls, cid, students } = getTrackerClassAndStudents();
  const roster = loadCloudRosterCodes();
  if (!roster[cid]) roster[cid] = {};
  const prefix = makeClassPrefix(cls.name);
  const used = new Set();
  Object.values(roster).forEach(clsObj => {
    Object.values(clsObj || {}).forEach(code => {
      const part = String(code || '').split('-').pop();
      if (part) used.add(part);
    });
  });
  students.forEach(st => {
    if (!roster[cid][st]) {
      const suf = generateRandomSuffix(used);
      used.add(suf);
      roster[cid][st] = `${prefix}-${suf}`;
    }
  });
  saveCloudRosterCodes(roster);
  renderCloudSyncModalBody();
}

function updateSingleStudentRosterCode(studentName, newCode) {
  if (typeof getTrackerClassAndStudents !== 'function') return;
  const { cid } = getTrackerClassAndStudents();
  const roster = loadCloudRosterCodes();
  if (!roster[cid]) roster[cid] = {};
  const clean = String(newCode || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (clean) roster[cid][studentName] = clean;
  else delete roster[cid][studentName];
  saveCloudRosterCodes(roster);
}

function exportCloudRosterJson() {
  const data = { exportedAt: new Date().toISOString(), roster: loadCloudRosterCodes(), firstNames: loadCloudRosterFirstNames() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `codes_anonymes_maths4e_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

function importCloudRosterJson(ev) {
  const file = ev && ev.target && ev.target.files && ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      const incoming = parsed.roster || parsed;
      if (incoming && typeof incoming === 'object') {
        const merged = { ...loadCloudRosterCodes(), ...incoming };
        saveCloudRosterCodes(merged);
        if (parsed.firstNames && typeof parsed.firstNames === 'object') {
          saveCloudRosterFirstNames({ ...loadCloudRosterFirstNames(), ...parsed.firstNames });
        }
        renderCloudSyncModalBody();
      }
    } catch (e) { phUiToast('Fichier JSON invalide.', 'error'); }
  };
  reader.readAsText(file);
}

function printStudentCodeCardsPdf() {
  if (typeof getTrackerClassAndStudents !== 'function') return;
  const { cls, cid, students } = getTrackerClassAndStudents();
  const roster = loadCloudRosterCodes()[cid] || {};
  const list = students.map(st => ({ name: st, code: roster[st] || '—' }));
  if (!list.length) { phUiToast('Ajoute d’abord des élèves dans ta classe.', 'warn'); return; }
  const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
  const portalUrl = new URL('eleves.html', window.location.href).href.split('?')[0];
  const css = `
    @page { size: A4 portrait; margin: 8mm; }
    body { font-family: Arial, sans-serif; margin: 0; color: #0f172a; }
    h1 { font-size: 11pt; margin: 0 0 8px 0; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7mm; }
    .card { border: 1.5px dashed #64748b; border-radius: 10px; padding: 8px 11px; break-inside: avoid; background: #ffffff; }
    .top { display: flex; justify-content: space-between; align-items: center; gap: 6px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px; }
    .top img { height: 11mm; width: auto; border-radius: 4px; }
    .code { font-family: monospace; font-size: 15pt; font-weight: 900; letter-spacing: 0.1em; color: #1d4ed8; background: #eff6ff; border: 1.5px solid #93c5fd; border-radius: 7px; padding: 4px 10px; text-align: center; margin: 5px 0; }
    .sub { font-size: 7.4pt; color: #475569; line-height: 1.35; }
  `;
  const html = `
    <h1>🔑 Cartes Codes Anonymes — Portail Maths 4<sup>e</sup> (${_cloudEsc(cls.name || '4e')}) — À coller dans le carnet</h1>
    <div class="grid">
      ${list.map(it => `
        <div class="card">
          <div class="top">
            <div>
              <div style="font-size:8pt; font-weight:900; color:#475569;">MATHÉMATIQUES 4<sup>e</sup> • ${_cloudEsc(cls.name || '4e')}</div>
              <div style="font-size:10.5pt; font-weight:900;">${_cloudEsc(it.name)}</div>
            </div>
            <img src="${logoUrl}" alt="Collège Paul Hermann">
          </div>
          <div style="font-size:7.6pt; font-weight:700; color:#334155;">Mon code personnel secret (anonyme) :</div>
          <div class="code">${_cloudEsc(it.code)}</div>
          <div class="sub">1. Ouvre le <strong>Portail Élèves</strong> (${_cloudEsc(portalUrl)})<br>2. Clique sur <strong>🔑 Mon code classe</strong> en haut et tape ce code pour retrouver tes ceintures, badges et XP partout.</div>
        </div>`).join('')}
    </div>`;
  const win = window.open('', '_blank', 'width=900,height=780');
  if (!win) return;
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Cartes Codes ${_cloudEsc(cls.name || '4e')}</title><style>${css}</style></head><body>${html}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 450);
}

/* ==================== TABLEAU DE BORD PROF TEMPS RÉEL ==================== */
function openCloudSyncModal(tab) {
  if (tab) phCloudActiveTab = tab;
  let ov = document.getElementById('cloudSyncModalOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'cloudSyncModalOverlay';
    ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:468; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:12px;';
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
    document.body.appendChild(ov);
  }
  renderCloudSyncModalBody();
  ov.style.display = 'flex';
}

function saveCloudConfigFromModal() {
  const mode = (document.getElementById('csModeSel') || {}).value || 'supabase';
  const supabaseUrl = (document.getElementById('csSupaUrl') || {}).value || '';
  const supabaseAnonKey = (document.getElementById('csSupaKey') || {}).value || '';
  const webhookUrl = (document.getElementById('csWebhookUrl') || {}).value || '';
  const webhookPublicToken = (document.getElementById('csWebhookTok') || {}).value || '';
  const teacherSec = (document.getElementById('csTeacherSec') || {}).value || '';
  const ephemChk = document.getElementById('csTeacherEphemChk');
  const isEphem = !!(ephemChk && ephemChk.checked);

  saveCloudConfig({ mode, supabaseUrl, supabaseAnonKey, webhookUrl, webhookPublicToken });
  saveTeacherSecret(teacherSec, isEphem);
  const fb = document.getElementById('csConfigFeedback');
  if (fb) fb.innerHTML = `<span style="color:#15803d;">✅ Réglages enregistrés${isEphem ? ' (Secret Prof en mémoire temporaire PC partagé)' : ' sur cet ordinateur'}.</span>`;
}

async function testCloudConnectionFromModal() {
  saveCloudConfigFromModal();
  const fb = document.getElementById('csConfigFeedback');
  const sec = getTeacherSecret();
  if (!sec) {
    if (fb) fb.innerHTML = '<span style="color:#b91c1c;">⚠️ Saisis ton <strong>Secret Prof</strong> (le même que dans le script SQL Supabase).</span>';
    return;
  }
  if (fb) fb.innerHTML = '<span style="color:#0369a1;">⏳ Test de connexion en cours…</span>';
  try {
    const res = await dispatchCloudAction('teacher_dashboard', { p_teacher_secret: sec }, sec);
    phCloudLastDashData = res;
    const pCnt = (res && Array.isArray(res.profiles)) ? res.profiles.length : 0;
    const lCnt = (res && Array.isArray(res.logs)) ? res.logs.length : 0;
    if (fb) fb.innerHTML = `<span style="color:#15803d;">✅ Connexion réussie ! (${pCnt} profil(s) élève • ${lCnt} activité(s) récente(s)).</span>`;
  } catch (e) {
    if (fb) fb.innerHTML = `<span style="color:#b91c1c;">❌ Échec : ${_cloudEsc(e.message || e)}</span>`;
  }
}

function copyCloudDefaultsSnippet() {
  saveCloudConfigFromModal();
  const c = getCloudConfig();
  const snippet = `window.PH_CLOUD_DEFAULTS = {\n  mode: '${c.mode}',\n  supabaseUrl: '${c.supabaseUrl}',\n  supabaseAnonKey: '${c.supabaseAnonKey}',\n  webhookUrl: '${c.webhookUrl}',\n  webhookPublicToken: '${c.webhookPublicToken}'\n};`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(snippet).catch(() => {});
  const fb = document.getElementById('csConfigFeedback');
  if (fb) fb.innerHTML = '<span style="color:#15803d;">📋 Bloc copié ! Colle-le dans <code>js/cloud_config.js</code> sur GitHub (sans jamais inclure ton Secret Prof).</span>';
}

function copyMagicStudentPortalLink() {
  saveCloudConfigFromModal();
  const c = getCloudConfig();
  const payload = _bytesToBase64(_utf8ToBytes(JSON.stringify(c)));
  const base = new URL('eleves.html', window.location.href).href.split('?')[0];
  const link = `${base}?cloud=${encodeURIComponent(payload)}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).catch(() => {});
  const fb = document.getElementById('csConfigFeedback');
  if (fb) fb.innerHTML = '<span style="color:#15803d;">🔗 Lien élève pré-configuré copié ! Utile pour tester immédiatement avant même de modifier GitHub.</span>';
}

async function refreshCloudTeacherDashboard() {
  const sec = getTeacherSecret();
  const stEl = document.getElementById('csDashStatus');
  if (!isCloudConfigured() || !sec) {
    if (stEl) stEl.innerHTML = '<span style="color:#b45309;">⚠️ Configure d’abord Supabase (ou n8n) et ton Secret Prof dans l’onglet Configuration.</span>';
    return;
  }
  if (stEl) stEl.innerHTML = '<span style="color:#0369a1;">⏳ Chargement des données temps réel…</span>';
  try {
    const res = await dispatchCloudAction('teacher_dashboard', { p_teacher_secret: sec }, sec);
    phCloudLastDashData = res || { profiles: [], logs: [] };
    renderCloudSyncModalBody();
  } catch (e) {
    if (stEl) stEl.innerHTML = `<span style="color:#b91c1c;">❌ Erreur : ${_cloudEsc(e.message || e)}</span>`;
  }
}

function syncCloudBeltsToLocalTracker() {
  if (!phCloudLastDashData || !Array.isArray(phCloudLastDashData.profiles)) {
    phUiToast('Actualise d’abord le tableau de bord.', 'warn');
    return;
  }
  if (typeof getTrackerClassAndStudents !== 'function' || typeof saveBeltsClassTracker !== 'function') return;
  const { cid, data } = getTrackerClassAndStudents();
  const roster = loadCloudRosterCodes()[cid] || {};
  const codeToName = {};
  Object.keys(roster).forEach(nm => { codeToName[String(roster[nm]).toUpperCase()] = nm; });
  if (!data[cid]) data[cid] = {};
  let added = 0;
  let totalDailyDays = 0;
  let totalBugsRepaired = 0;

  phCloudLastDashData.profiles.forEach(prof => {
    const code = String(prof.student_code || '').toUpperCase();
    const stuName = codeToName[code];
    if (!stuName) return;
    const keys = (prof.state_json && prof.state_json.keys) || {};
    const beltsObj = keys.ph_maths4e_belts_v1 || {};
    if (!data[cid][stuName]) data[cid][stuName] = {};
    Object.keys(beltsObj).forEach(bid => {
      if (!data[cid][stuName][bid]) {
        const dt = (beltsObj[bid] && beltsObj[bid].date) ? String(beltsObj[bid].date).slice(5).split('-').reverse().join('/') : new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        data[cid][stuName][bid] = dt;
        added++;
      }
    });
    const stObj = keys.ph_maths4e_daily_streak_v1 || {};
    totalDailyDays += Number(stObj.totalDays) || 0;
    const gamifObj = keys.ph_maths4e_belt_gamif_v1 || {};
    totalBugsRepaired += Number(gamifObj.repairedCount) || 0;
  });

  // Bonus collectif d'effort (1 pt classe tous les 5 Défis du jour ou 3 bugs réparés)
  const effortPts = Math.floor(totalDailyDays / 5) + Math.floor(totalBugsRepaired / 3);
  data[cid]._collectiveEffortBonus = effortPts;
  data[cid]._collectiveEffortDetail = { dailyDays: totalDailyDays, bugsRepaired: totalBugsRepaired };

  saveBeltsClassTracker(data);
  if (typeof renderBeltsClassTracker === 'function') renderBeltsClassTracker();
  phUiToast(`✅ ${added} nouvelle(s) ceinture(s) reportée(s) + ${effortPts} pt(s) d’effort collectif dans la grille & Jauge TBI !`);
}

async function toggleCloudStrictCodesFromModal(enableStrict) {
  const sec = getTeacherSecret();
  const fb = document.getElementById('csConfigFeedback');
  if (!isCloudConfigured() || !sec) {
    if (fb) fb.innerHTML = '<span style="color:#b91c1c;">⚠️ Renseigne d’abord ton Secret Prof.</span>';
    return;
  }
  try {
    const res = await dispatchCloudAction('teacher_set_strict', { p_teacher_secret: sec, p_strict: !!enableStrict }, sec);
    if (phCloudLastDashData) phCloudLastDashData.strict_codes = !!res;
    const msg = res
      ? '🔒 Liste blanche stricte ACTIVÉE : seuls les codes pré-chargés par le prof peuvent écrire dans Supabase.'
      : '🔓 Liste blanche stricte désactivée (mode ouvert pour tests).';
    if (fb) fb.innerHTML = `<span style="color:#15803d;">${msg}</span>`;
    phUiToast(msg);
    renderCloudSyncModalBody();
  } catch (e) {
    if (fb) fb.innerHTML = `<span style="color:#b45309;">ℹ️ Exécute d’abord <code>cloud_setup/supabase_upgrade_v208.sql</code> dans Supabase SQL Editor pour activer cette option (${_cloudEsc(e.message || e)}).</span>`;
  }
}

function exportCloudDashboardCsv() {
  if (!phCloudLastDashData || !Array.isArray(phCloudLastDashData.profiles) || !phCloudLastDashData.profiles.length) {
    phUiToast('Actualise d’abord le tableau de bord avant d’exporter.', 'warn');
    return;
  }
  const codeToName = {};
  Object.values(loadCloudRosterCodes()).forEach(clsObj => {
    Object.keys(clsObj || {}).forEach(nm => { codeToName[String(clsObj[nm]).toUpperCase()] = nm; });
  });
  const escCsv = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const header = ['Classe', 'Eleve', 'Code', 'Ceintures (/10)', 'Exerciseurs (/12)', 'Boss (/19)', 'Objectifs acquis', 'XP', 'Flamme (j)', 'Bugs en attente', 'Exos Prep DS', 'DS Blancs (moy /20)', 'Taches Complexes (/38)', 'Devoir Commun (/50)', 'Reparations pieges', 'Derniere synchro'];
  const lines = [header.map(escCsv).join(';')];

  phCloudLastDashData.profiles.forEach(p => {
    const code = String(p.student_code || '').toUpperCase();
    const clsCode = String(p.class_code || inferClassCodeFromStudentCode(code) || '4E').toUpperCase();
    if (phCloudDashClassFilter !== 'ALL' && clsCode !== phCloudDashClassFilter) return;
    const keys = (p.state_json && p.state_json.keys) || {};
    const ex = (p.state_json && p.state_json.ex) || {};
    const beltsN = Object.keys(keys.ph_maths4e_belts_v1 || {}).length;
    const bossN = Object.keys((keys.ph_maths4e_boss_v1 && keys.ph_maths4e_boss_v1.beaten) || {}).length;
    const objAcq = Object.values(keys.ph_maths4e_student_objectifs_v1 || {}).filter(v => Number(v) === 2).length;
    let exPracticed = 0, xp = 0;
    Object.keys(ex).forEach(exId => {
      const v = ex[exId];
      if (!v || typeof v !== 'object') return;
      xp += Number(v.xp) || 0;
      if (PH_CORE_12_EX_SET.has(exId) && ((Number(v.xp) || 0) > 0 || (Number(v.bestScore) || 0) > 0)) exPracticed++;
    });
    const streak = (keys.ph_maths4e_daily_streak_v1 && keys.ph_maths4e_daily_streak_v1.streak) || 0;
    const bugs = Array.isArray(keys.ph_maths4e_error_notebook_v1) ? keys.ph_maths4e_error_notebook_v1.length : 0;
    const allDashLogs = Array.isArray(phCloudLastDashData.logs) ? phCloudLastDashData.logs : [];
    const stuLogsCsv = allDashLogs.filter(l => String(l.student_code || '').toUpperCase() === code);
    const pdsSt = extractCloudPrepDsStats(keys, stuLogsCsv);
    const dsAvgCsv = pdsSt.dsAvg20 !== null ? String(pdsSt.dsAvg20).replace('.', ',') : '';
    const dcBestCsv = pdsSt.dcBest50 !== null ? String(pdsSt.dcBest50).replace('.', ',') : '';
    const upd = p.updated_at ? new Date(p.updated_at).toLocaleString('fr-FR') : '';
    lines.push([clsCode, codeToName[code] || code, code, beltsN, exPracticed, bossN, objAcq, xp, streak, bugs, pdsSt.soloDone, dsAvgCsv, pdsSt.tcDoneCount, dcBestCsv, pdsSt.repairsCount, upd].map(escCsv).join(';'));
  });

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `suivi_maths4e_${phCloudDashClassFilter.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  phUiToast('📥 Fichier CSV exporté (compatible Excel, LibreOffice & Pronote) !');
}

function launchTbiFlashForBlockingTopic(autoNum) {
  const ov = document.getElementById('cloudSyncModalOverlay');
  if (ov) ov.style.display = 'none';
  if (typeof launchAutomatismesFlash === 'function') {
    launchAutomatismesFlash();
    phUiToast('⚡ Questions Flash Automatismes ouvert au TBI !');
  } else {
    phUiToast('Ouvre le module ⚡ Automatismes depuis l’accueil Prof.', 'warn');
  }
}

function clearLocalBeltsTrackerForStudent(stuCode, displayName) {
  if (typeof loadBeltsClassTracker !== 'function' || typeof saveBeltsClassTracker !== 'function') return;
  const code = String(stuCode || '').trim().toUpperCase();
  const data = loadBeltsClassTracker();
  const allRosters = loadCloudRosterCodes();
  const namesToClear = new Set();
  if (displayName && !String(displayName).startsWith('(')) namesToClear.add(String(displayName).trim());
  Object.keys(allRosters).forEach(cid => {
    const clsObj = allRosters[cid] || {};
    Object.keys(clsObj).forEach(nm => {
      if (String(clsObj[nm] || '').trim().toUpperCase() === code) namesToClear.add(nm);
    });
  });
  let changed = false;
  Object.keys(data).forEach(cid => {
    if (!data[cid] || typeof data[cid] !== 'object') return;
    namesToClear.forEach(nm => {
      if (data[cid][nm]) {
        delete data[cid][nm];
        changed = true;
      }
    });
  });
  if (changed) {
    saveBeltsClassTracker(data);
    if (typeof renderBeltsClassTracker === 'function') renderBeltsClassTracker();
  }
}

function clearAllLocalBeltsTrackers() {
  if (typeof loadBeltsClassTracker !== 'function' || typeof saveBeltsClassTracker !== 'function') return;
  const data = loadBeltsClassTracker();
  const cleaned = {};
  Object.keys(data).forEach(cid => {
    const clsMap = data[cid];
    if (!clsMap || typeof clsMap !== 'object') return;
    const kept = {};
    if (clsMap._collectiveGoal !== undefined) kept._collectiveGoal = clsMap._collectiveGoal;
    if (clsMap._collectiveReward !== undefined) kept._collectiveReward = clsMap._collectiveReward;
    if (Array.isArray(clsMap._extraStudents)) kept._extraStudents = clsMap._extraStudents;
    cleaned[cid] = kept;
  });
  saveBeltsClassTracker(cleaned);
  if (typeof renderBeltsClassTracker === 'function') renderBeltsClassTracker();
}

async function resetSingleCloudStudentProfile(stuCode, displayName) {
  const code = String(stuCode || '').trim().toUpperCase();
  if (!code) return;
  const ok = await phUiConfirm(
    `Remettre à zéro la progression cloud ET la grille de suivi de ${displayName || code} (${code}) ?\n\n(Son prénom chiffré sera conservé.)`,
    { title: '↺ Remise à zéro individuelle', okLabel: 'Remettre à zéro', danger: true }
  );
  if (!ok) return;
  try {
    let fnEnc = '';
    if (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) {
      const found = phCloudLastDashData.profiles.find(p => String(p.student_code || '').toUpperCase() === code);
      if (found && found.state_json && found.state_json.fnEnc) fnEnc = found.state_json.fnEnc;
    }
    const cleanState = { v: 2, keys: {}, ex: {} };
    if (fnEnc) cleanState.fnEnc = fnEnc;
    await dispatchCloudAction('push_profile', {
      p_student_code: code,
      p_class_code: inferClassCodeFromStudentCode(code),
      p_state: cleanState
    }, null);
    clearLocalBeltsTrackerForStudent(code, displayName);
    if (getStudentCloudCode() === code) {
      clearLocalStudentProgress();
      refreshStudentPortalUiAfterCloudChange();
    }
    phUiToast(`✅ Profil de ${displayName || code} remis à zéro !`);
    await refreshCloudTeacherDashboard();
  } catch (e) {
    phUiToast('❌ Erreur réinitialisation : ' + (e.message || e), 'error');
  }
}

async function triggerCloudEndOfYearPurge() {
  const sec = getTeacherSecret();
  if (!sec) { phUiToast('Renseigne ton Secret Prof dans l’onglet Configuration.', 'warn'); return; }
  const ok = await phUiConfirm(
    'Effacer TOUS les profils/historiques dans la base cloud ET vider la grille locale Ceintures & TBI ?',
    { title: '⚠️ Purge de fin d’année', okLabel: 'Continuer', danger: true }
  );
  if (!ok) return;
  const typed = await phUiPrompt('Tape PURGER en majuscules pour confirmer la suppression définitive :', '', {
    title: 'Confirmation de sécurité', placeholder: 'PURGER', okLabel: 'Purger définitivement'
  });
  if (typed !== 'PURGER') {
    if (typed !== null) phUiToast('Purge annulée (mot de confirmation incorrect).', 'warn');
    return;
  }
  try {
    await dispatchCloudAction('teacher_purge', { p_teacher_secret: sec }, sec);
    phCloudLastDashData = { profiles: [], logs: [] };
    clearAllLocalBeltsTrackers();
    phUiToast('✅ Base cloud et grille locale Ceintures & TBI purgées !');
    renderCloudSyncModalBody();
  } catch (e) {
    phUiToast('❌ Erreur purge : ' + (e.message || e), 'error');
  }
}

function renderCloudSyncModalBody() {
  const ov = document.getElementById('cloudSyncModalOverlay');
  if (!ov) return;
  const cfg = getCloudConfig();
  const sec = getTeacherSecret();
  const hasTracker = (typeof getTrackerClassAndStudents === 'function');
  const clsInfo = hasTracker ? getTrackerClassAndStudents() : { cls: { name: '4e' }, cid: 'default', students: [] };
  const roster = loadCloudRosterCodes()[clsInfo.cid] || {};

  let tabHtml = '';
  if (phCloudActiveTab === 'config') {
    tabHtml = `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="background:#eff6ff; border:1.5px solid #93c5fd; border-radius:10px; padding:10px 12px; font-size:0.82rem; color:#1e3a8a; font-weight:600; line-height:1.45;">
          🔒 <strong>RGPD « Zéro donnée nominative » :</strong> seuls des codes anonymes (ex. <code>4A-7K2</code>) et des scores sont envoyés vers Supabase (EU) ou ton webhook n8n. La correspondance <em>Code ↔ Prénom Nom</em> reste uniquement sur ton poste.
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:10px;">
          <label style="display:flex; flex-direction:column; gap:4px; font-size:0.8rem; font-weight:800;">
            Mode de fonctionnement
            <select id="csModeSel" class="hub-select" style="padding:7px 9px;">
              <option value="supabase" ${cfg.mode === 'supabase' ? 'selected' : ''}>☁️ Supabase seul (principal — recommandé)</option>
              <option value="dual" ${cfg.mode === 'dual' ? 'selected' : ''}>🛡️ Double écriture : Supabase + Copie temps réel n8n</option>
              <option value="webhook" ${cfg.mode === 'webhook' ? 'selected' : ''}>🔄 Plan B : Webhook n8n autonome (sans Supabase)</option>
            </select>
          </label>
          <div style="display:flex; flex-direction:column; gap:4px;">
            <label style="display:flex; flex-direction:column; gap:4px; font-size:0.8rem; font-weight:800;">
              Secret Prof (jamais publié sur GitHub)
              <input type="password" id="csTeacherSec" class="hub-input" value="${_cloudEsc(sec)}" placeholder="Ex : MonSecretProf2026!">
            </label>
            <label style="display:flex; align-items:center; gap:6px; font-size:0.74rem; color:#475569; font-weight:700; cursor:pointer;">
              <input type="checkbox" id="csTeacherEphemChk" ${isTeacherSecretEphemeral() ? 'checked' : ''}>
              <span>🔒 PC de salle partagé (oublier le Secret Prof à la fermeture)</span>
            </label>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:10px;">
          <label style="display:flex; flex-direction:column; gap:4px; font-size:0.8rem; font-weight:800;">
            URL Projet Supabase (EU)
            <input type="text" id="csSupaUrl" class="hub-input" value="${_cloudEsc(cfg.supabaseUrl)}" placeholder="https://xxxxxxxxxxxx.supabase.co">
          </label>
          <label style="display:flex; flex-direction:column; gap:4px; font-size:0.8rem; font-weight:800;">
            Clé publique Supabase (anon / publishable)
            <input type="text" id="csSupaKey" class="hub-input" value="${_cloudEsc(cfg.supabaseAnonKey)}" placeholder="eyJhbGciOiJIUzI1NiIs...">
          </label>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:10px; border-top:1px dashed #cbd5e1; padding-top:8px;">
          <label style="display:flex; flex-direction:column; gap:4px; font-size:0.8rem; font-weight:800;">
            URL Webhook n8n (optionnel — Dual ou Plan B)
            <input type="text" id="csWebhookUrl" class="hub-input" value="${_cloudEsc(cfg.webhookUrl)}" placeholder="https://n8n.mondomaine.fr/webhook/maths4e-sync">
          </label>
          <label style="display:flex; flex-direction:column; gap:4px; font-size:0.8rem; font-weight:800;">
            Jeton public Webhook n8n (optionnel)
            <input type="text" id="csWebhookTok" class="hub-input" value="${_cloudEsc(cfg.webhookPublicToken)}" placeholder="Ex : ph4e_public_2026">
          </label>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <button type="button" class="btn btn-primary" onclick="saveCloudConfigFromModal()">💾 Enregistrer</button>
          <button type="button" class="btn btn-success" onclick="testCloudConnectionFromModal()">🧪 Tester la connexion</button>
          <button type="button" class="btn btn-secondary" onclick="copyCloudDefaultsSnippet()">📋 Copier config pour js/cloud_config.js</button>
          <button type="button" class="btn btn-secondary" onclick="copyMagicStudentPortalLink()">🔗 Lien élève test</button>
          ${phCloudLastDashData && typeof phCloudLastDashData.strict_codes === 'boolean'
            ? `<button type="button" class="btn btn-secondary" style="font-size:0.78rem; ${phCloudLastDashData.strict_codes ? 'background:#dcfce7; color:#166534; border-color:#86efac;' : ''}" onclick="toggleCloudStrictCodesFromModal(${!phCloudLastDashData.strict_codes})" title="Si activé, seuls les codes pré-chargés par le prof peuvent écrire dans Supabase">${phCloudLastDashData.strict_codes ? '🔒 Liste blanche : ACTIVE' : '🔓 Activer liste blanche anti-spam'}</button>`
            : `<button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="toggleCloudStrictCodesFromModal(true)" title="Bloque les faux comptes après pré-chargement des codes (nécessite supabase_upgrade_v208.sql)">🔒 Activer liste blanche</button>`}
        </div>
        <div id="csConfigFeedback" style="font-size:0.82rem; font-weight:800; min-height:20px;"></div>
      </div>`;
  } else if (phCloudActiveTab === 'codes') {
    tabHtml = `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="font-size:0.84rem; font-weight:700; color:#334155;">
            Classe active : <strong>${_cloudEsc(clsInfo.cls.name || '4e')}</strong> (${clsInfo.students.length} élève(s)) — correspondance <strong>100 % locale</strong>.
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" style="font-size:0.78rem;" onclick="generateMissingCodesForActiveClass()">🎲 Générer les codes manquants</button>
            <button type="button" class="btn btn-indigo" style="font-size:0.78rem; background:#4f46e5; color:#fff;" onclick="preloadEncryptedFirstNamesForActiveClass()" title="Envoie uniquement le prénom chiffré avec le code de chaque élève (illisible sans le code)">📤 Pré-charger les prénoms (chiffrés)</button>
            <button type="button" class="btn btn-success" style="font-size:0.78rem;" onclick="printStudentCodeCardsPdf()">🖨️ Imprimer cartes élèves (A4)</button>
            <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="exportCloudRosterJson()">💾 Exporter (.json)</button>
            <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="document.getElementById('csImportRosterInp').click()">📂 Importer</button>
            <input type="file" id="csImportRosterInp" accept=".json" style="display:none;" onchange="importCloudRosterJson(event)">
          </div>
        </div>
        <div id="csRosterFeedback" style="font-size:0.8rem; font-weight:700; color:#475569;">
          💡 Astuce : clique sur <strong>📤 Pré-charger les prénoms (chiffrés)</strong> pour que l’élève voie « 👋 Bonjour Prénom » dès qu’il tape son code (chiffré par son code, illisible en base).
        </div>
        <div style="max-height:46vh; overflow:auto; border:1px solid #e2e8f0; border-radius:10px;">
          ${clsInfo.students.length ? `
            <table style="width:100%; border-collapse:collapse; font-size:0.82rem;">
              <thead>
                <tr style="background:#f1f5f9;">
                  <th style="text-align:left; padding:7px 10px; border-bottom:1.5px solid #cbd5e1;">Élève (local uniquement)</th>
                  <th style="text-align:left; padding:7px 10px; border-bottom:1.5px solid #cbd5e1;">Prénom affiché à l’élève</th>
                  <th style="text-align:left; padding:7px 10px; border-bottom:1.5px solid #cbd5e1;">Code anonyme (cloud)</th>
                </tr>
              </thead>
              <tbody>
                ${clsInfo.students.map(st => {
                  const fnVal = getDisplayFirstNameForStudent(clsInfo.cid, st);
                  return `
                  <tr style="border-bottom:1px solid #e2e8f0;">
                    <td style="padding:6px 10px; font-weight:800;">${_cloudEsc(st)}</td>
                    <td style="padding:5px 10px;">
                      <input type="text" class="hub-input" style="width:140px; padding:4px 8px; font-weight:700;" value="${_cloudEsc(fnVal)}" data-stuname="${_cloudEsc(st)}" placeholder="Prénom" onchange="updateSingleStudentFirstName(this.dataset.stuname, this.value)">
                    </td>
                    <td style="padding:5px 10px;">
                      <input type="text" class="hub-input" style="font-family:monospace; font-weight:900; width:145px; padding:4px 8px; text-transform:uppercase;" value="${_cloudEsc(roster[st] || '')}" data-stuname="${_cloudEsc(st)}" placeholder="Ex : 4A-7K2" onchange="updateSingleStudentRosterCode(this.dataset.stuname, this.value)">
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:20px; text-align:center; color:#64748b; font-weight:700;">Aucun élève dans la classe active. Ajoute tes élèves dans ⚙️ Réglages → Classes &amp; Élèves.</div>`}
        </div>
      </div>`;
  } else {
    const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
    const logs = (phCloudLastDashData && Array.isArray(phCloudLastDashData.logs)) ? phCloudLastDashData.logs : [];
    const codeToName = {};
    const allRosters = loadCloudRosterCodes();
    Object.values(allRosters).forEach(clsObj => {
      Object.keys(clsObj || {}).forEach(nm => { codeToName[String(clsObj[nm]).toUpperCase()] = nm; });
    });

    const classSet = new Set();
    let totalBeltsCloud = 0;
    const allRows = profiles.map(p => {
      const code = String(p.student_code || '').toUpperCase();
      const clsCode = String(p.class_code || inferClassCodeFromStudentCode(code) || '4E').toUpperCase();
      classSet.add(clsCode);
      const keys = (p.state_json && p.state_json.keys) || {};
      const ex = (p.state_json && p.state_json.ex) || {};
      const beltsN = Object.keys(keys.ph_maths4e_belts_v1 || {}).length;
      const bossN = Object.keys((keys.ph_maths4e_boss_v1 && keys.ph_maths4e_boss_v1.beaten) || {}).length;
      const objMap = keys.ph_maths4e_student_objectifs_v1 || {};
      const objMastered = Object.values(objMap).filter(v => Number(v) === 2).length;
      let exPracticed = 0;
      let xp = 0;
      Object.keys(ex).forEach(exId => {
        const v = ex[exId];
        if (!v || typeof v !== 'object') return;
        const xVal = Number(v.xp) || 0;
        const bVal = Number(v.bestScore) || 0;
        xp += xVal;
        if (PH_CORE_12_EX_SET.has(exId) && (xVal > 0 || bVal > 0)) exPracticed++;
      });
      const streak = (keys.ph_maths4e_daily_streak_v1 && keys.ph_maths4e_daily_streak_v1.streak) || 0;
      const bugs = Array.isArray(keys.ph_maths4e_error_notebook_v1) ? keys.ph_maths4e_error_notebook_v1.length : 0;
      // Détecteur discret d'anomalies : ceintures dans le profil sans trace dans activity_logs (quand logs disponibles)
      const loggedBeltsForStu = new Set(
        logs.filter(l => String(l.student_code || '').toUpperCase() === code && String(l.activity_type || '') === 'CEINTURE')
          .map(l => String(l.activity_id || '').toLowerCase())
      );
      const beltIds = Object.keys(keys.ph_maths4e_belts_v1 || {});
      const unloggedBelts = logs.length > 0 ? beltIds.filter(bid => !loggedBeltsForStu.has(bid.toLowerCase())).length : 0;
      const errList = Array.isArray(keys.ph_maths4e_error_notebook_v1) ? keys.ph_maths4e_error_notebook_v1 : [];
      const diagCounts = (keys.ph_maths4e_diag_counts_v1 && typeof keys.ph_maths4e_diag_counts_v1 === 'object') ? keys.ph_maths4e_diag_counts_v1 : {};
      const ritualsDone = (keys.ph_maths4e_leitner_v1 && Number(keys.ph_maths4e_leitner_v1.ritualsDone)) || 0;
      const aiWins = (keys.ph_maths4e_games_ai_v1 && Number(keys.ph_maths4e_games_ai_v1.wins)) || 0;
      const tablesBeltsN = beltIds.filter(bid => String(bid).startsWith('tables_')).length;
      const stuLogsAll = logs.filter(l => String(l.student_code || '').toUpperCase() === code);
      let lastTs = p.updated_at ? Date.parse(p.updated_at) : 0;
      if (isNaN(lastTs)) lastTs = 0;
      const nowMs = Date.now();
      let recentLogs7d = 0;
      stuLogsAll.forEach(l => {
        const ts = l.created_at ? Date.parse(l.created_at) : 0;
        if (!isNaN(ts) && ts > 0) {
          if (ts > lastTs) lastTs = ts;
          if ((nowMs - ts) <= 7 * 86400000) recentLogs7d++;
        }
      });
      const daysInactive = lastTs > 0 ? Math.max(0, Math.floor((nowMs - lastTs) / 86400000)) : 999;
      const upd = lastTs > 0 ? new Date(lastTs).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
      return {
        code, name: codeToName[code] || `(${code})`, cls: clsCode,
        beltsN, tablesBeltsN, beltIds, exPracticed, bossN, objMastered,
        xp, streak, ritualsDone, aiWins, bugs, unloggedBelts, errList, diagCounts,
        upd, lastTs, daysInactive, recentLogs7d
      };
    });

    const classList = Array.from(classSet).sort();
    const classRows = allRows
      .filter(r => phCloudDashClassFilter === 'ALL' || r.cls === phCloudDashClassFilter)
      .sort((a, b) => b.beltsN - a.beltsN || b.xp - a.xp);
    const active7Cnt = classRows.filter(r => r.daysInactive < 7).length;
    const inactive7Cnt = classRows.filter(r => r.daysInactive >= 7).length;
    const inactive14Cnt = classRows.filter(r => r.daysInactive >= 14).length;
    const neverConnectedList = getCloudNeverConnectedStudents(allRosters, profiles, phCloudDashClassFilter);
    const rows = classRows.filter(r => {
      if (phCloudDashActivityFilter === 'active7') return r.daysInactive < 7;
      if (phCloudDashActivityFilter === 'inactive7') return r.daysInactive >= 7;
      if (phCloudDashActivityFilter === 'inactive14') return r.daysInactive >= 14;
      return true;
    });
    rows.forEach(r => { totalBeltsCloud += r.beltsN; });
    const filteredLogs = logs.filter(l => phCloudDashClassFilter === 'ALL' || String(l.class_code || '').toUpperCase() === phCloudDashClassFilter);

    // Agrégateur « Top 3 des blocages de la classe » à partir des Carnets d'erreurs
    const blockerCounts = {};
    rows.forEach(r => {
      const seenForStu = new Set();
      (r.errList || []).forEach(it => {
        const label = String((it && (it.title || it.source)) || '').trim();
        if (!label || seenForStu.has(label)) return;
        seenForStu.add(label);
        if (!blockerCounts[label]) blockerCounts[label] = { label, count: 0, autoNum: it.autoNum || null, students: [] };
        blockerCounts[label].count++;
        blockerCounts[label].students.push(r.name);
      });
    });
    const topBlockers = Object.values(blockerCounts).sort((a, b) => b.count - a.count).slice(0, 3);

    // 🌡️ Thermomètre des Pièges de la Classe (d'après ph_maths4e_diag_counts_v1 — v235)
    const trapAgg = {};
    classRows.forEach(r => {
      const dm = r.diagCounts || {};
      Object.keys(dm).forEach(tag => {
        const occ = Number(dm[tag]) || 0;
        if (occ <= 0) return;
        if (!trapAgg[tag]) trapAgg[tag] = { tag, students: 0, totalOcc: 0, names: [] };
        trapAgg[tag].students++;
        trapAgg[tag].totalOcc += occ;
        trapAgg[tag].names.push(`${r.name} (${occ}×)`);
      });
    });
    const topTraps = Object.values(trapAgg).sort((a, b) => b.students - a.students || b.totalOcc - a.totalOcc).slice(0, 5);
    const mapTrapToManipId = (tag) => {
      const t = String(tag || '').toLowerCase();
      if (t.includes('relatif') || t.includes('signe') || t.includes('carré sans parenthèses')) return 'tokens';
      if (t.includes('dénominateur') || t.includes('fraction')) return 'frac_cutter';
      if (t.includes('racine') || t.includes('pythagore')) return 'pythagore';
      if (t.includes('exposant') || t.includes('puissance') || t.includes('conversion')) return 'scale_pow10';
      if (t.includes('familles') || t.includes('distributivité')) return 'tiles';
      if (t.includes('équation')) return 'eqbal';
      if (t.includes('thalès') || t.includes('cosinus')) return 'thales';
      if (t.includes('volume')) return 'patrons_3d';
      if (t.includes('durées') || t.includes('vitesse')) return 'vitesse';
      return 'home';
    };
    const miniBrevetLogsCnt = filteredLogs.filter(l => String(l.activity_type || '') === 'MINI_BREVET').length;
    const expressLogsCnt = filteredLogs.filter(l => String(l.activity_type || '') === 'EXPRESS_10MIN').length;

    tabHtml = `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <div id="csDashStatus" style="font-size:0.82rem; font-weight:800; color:#334155;">
              ${phCloudLastDashData ? `✅ ${rows.length} élève(s) • ${totalBeltsCloud} ceinture(s) • ${filteredLogs.length} activité(s)` : 'Clique sur « 🔄 Actualiser » pour charger les données en direct.'}
            </div>
            ${classList.length > 1 ? `
              <select class="hub-select" style="padding:4px 8px; font-size:0.78rem; font-weight:800;" onchange="phCloudDashClassFilter=this.value; renderCloudSyncModalBody();">
                <option value="ALL" ${phCloudDashClassFilter === 'ALL' ? 'selected' : ''}>Toutes classes (${allRows.length})</option>
                ${classList.map(c => `<option value="${_cloudEsc(c)}" ${phCloudDashClassFilter === c ? 'selected' : ''}>Classe ${_cloudEsc(c)}</option>`).join('')}
              </select>` : ''}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" style="font-size:0.78rem;" onclick="refreshCloudTeacherDashboard()">🔄 Actualiser</button>
            <button type="button" class="btn btn-success" style="font-size:0.78rem;" onclick="syncCloudBeltsToLocalTracker()">⬇️ Reporter grille &amp; TBI</button>
            <button type="button" class="btn btn-secondary" style="font-size:0.78rem; background:#fef3c7; color:#92400e; border-color:#f59e0b; font-weight:900;" onclick="openInterClassChallengeTbi()" title="Projeter au TBI le podium équitable entre toutes tes classes">🏆 Inter-Classes TBI</button>
            <button type="button" class="btn btn-secondary" style="font-size:0.78rem; background:#fff7ed; color:#9a3412; border-color:#fb923c; font-weight:900;" onclick="document.getElementById('cloudSyncModalOverlay').style.display='none'; window.PH_V241 && window.PH_V241.openLivePoll();" title="Lancer un Sondage Flash Live QCM avec histogramme anonyme au TBI">🗳️ Sondage Live</button>
            <button type="button" class="btn ${phCloudShowNeedGroups ? 'btn-indigo' : 'btn-secondary'}" style="font-size:0.78rem; ${phCloudShowNeedGroups ? 'background:#4f46e5; color:#fff;' : ''}" onclick="phCloudShowNeedGroups=!phCloudShowNeedGroups; renderCloudSyncModalBody();" title="Répartir automatiquement la classe en 3 groupes de remédiation">📋 Groupes</button>
            <button type="button" class="btn ${phCloudShowRegularityPanel ? 'btn-indigo' : 'btn-secondary'}" style="font-size:0.78rem; ${phCloudShowRegularityPanel ? 'background:#b45309; color:#fff;' : ''}" onclick="phCloudShowRegularityPanel=!phCloudShowRegularityPanel; renderCloudSyncModalBody();" title="Repérer les élèves inactifs (7 j / 14 j) ou jamais connectés et copier des relances Pronote">📉 Relance${(inactive7Cnt + neverConnectedList.length) > 0 ? ` (${inactive7Cnt + neverConnectedList.length})` : ''}</button>
            <button type="button" class="btn ${phCloudShowBulletinsPanel ? 'btn-indigo' : 'btn-secondary'}" style="font-size:0.78rem; ${phCloudShowBulletinsPanel ? 'background:#0f766e; color:#fff;' : ''}" onclick="phCloudShowBulletinsPanel=!phCloudShowBulletinsPanel; renderCloudSyncModalBody();" title="Pré-remplir les appréciations de bulletins Pronote à partir des données Cloud">✍️ Bulletins</button>
            <button type="button" class="btn ${phCloudShowFlashEvalsPanel ? 'btn-indigo' : 'btn-secondary'}" style="font-size:0.78rem; ${phCloudShowFlashEvalsPanel ? 'background:#4f46e5; color:#fff;' : ''}" onclick="phCloudShowFlashEvalsPanel=!phCloudShowFlashEvalsPanel; renderCloudSyncModalBody();" title="Relevé de notes (/10 ou /20) des Devoirs Flash / Mini-évals par classe">🎯 Notes Éval</button>
            <button type="button" class="btn ${phCloudShowSoclePanel ? 'btn-indigo' : 'btn-secondary'}" style="font-size:0.78rem; ${phCloudShowSoclePanel ? 'background:#0891b2; color:#fff;' : ''}" onclick="phCloudShowSoclePanel=!phCloudShowSoclePanel; renderCloudSyncModalBody();" title="Bilan automatique des 6 Compétences du Socle Cycle 4 (échelle LSU + Export CSV)">🎓 6 Compétences</button>
            <button type="button" class="btn ${phCloudShowPrepDsPanel ? 'btn-indigo' : 'btn-secondary'}" style="font-size:0.78rem; ${phCloudShowPrepDsPanel ? 'background:#6d28d9; color:#fff;' : ''}" onclick="phCloudShowPrepDsPanel=!phCloudShowPrepDsPanel; renderCloudSyncModalBody();" title="Suivi par classe de Je prépare mon D.S., Tâches complexes (38), D.S. Blancs (/20) et Devoirs Communs (/50)">📘 Prép. D.S.</button>
            <button type="button" class="btn btn-primary" style="font-size:0.78rem; background:#0f766e; border-color:#0f766e; font-weight:900;" onclick="printCloudClassCouncilSynthesisPdf()" title="Générer une synthèse anonyme 1 page A4 prête pour le Conseil de Classe ou la Réunion Parents">📊 Synthèse Conseil (PDF)</button>
            <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="exportCloudDashboardCsv()" title="Exporter le tableau au format CSV (Excel / LibreOffice / Pronote)">📥 CSV</button>
            <button type="button" class="btn btn-secondary" style="font-size:0.78rem; color:#b91c1c;" onclick="triggerCloudEndOfYearPurge()">🗑️ Purge</button>
          </div>
        </div>

        ${topBlockers.length ? `
          <div style="background:#fff7ed; border:1.5px solid #fdba74; border-left:5px solid #ea580c; border-radius:11px; padding:9px 12px; display:flex; flex-direction:column; gap:6px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <strong style="font-size:0.82rem; color:#9a3412;">🔎 Top ${topBlockers.length} des blocages de la classe (d’après les Carnets d’erreurs)</strong>
              <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.74rem; background:#ffedd5; color:#9a3412; border-color:#fb923c;" onclick="launchTbiFlashForBlockingTopic()">⚡ Lancer Flash TBI</button>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:6px;">
              ${topBlockers.map((b, idx) => `<span title="Élèves concernés : ${_cloudEsc(b.students.join(', '))}" style="background:#ffffff; border:1px solid #fdba74; border-radius:8px; padding:4px 9px; font-size:0.76rem; font-weight:800; color:#7c2d12;">#${idx + 1} ${_cloudEsc(b.label.slice(0, 46))} <span style="background:#ea580c; color:#fff; border-radius:999px; padding:1px 6px; font-size:0.7rem; margin-left:4px;">${b.count} él.</span></span>`).join('')}
            </div>
          </div>` : ''}

        ${topTraps.length ? `
          <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-left:5px solid #dc2626; border-radius:11px; padding:9px 12px; display:flex; flex-direction:column; gap:7px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <strong style="font-size:0.83rem; color:#991b1b;">🌡️ Thermomètre des Pièges de la Classe (Top ${topTraps.length} — Diagnostics automatiques)</strong>
              <button type="button" class="btn btn-success" style="padding:2px 9px; font-size:0.72rem; font-weight:900;" onclick="printCloudDiff3LevelsPdf()">📄 Générer Fiches 3 Niveaux (PDF)</button>
              <span style="font-size:0.72rem; font-weight:800; color:#7f1d1d;">${miniBrevetLogsCnt ? `📄 ${miniBrevetLogsCnt} Mini-Brevet(s) • ` : ''}${expressLogsCnt ? `⚡ ${expressLogsCnt} Parcours 10 min` : 'Clique « 🧱 Remédier » pour projeter au TBI'}</span>
            </div>
            <div style="display:flex; flex-direction:column; gap:5px;">
              ${topTraps.map((tr, idx) => {
                const mId = mapTrapToManipId(tr.tag);
                return `<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; background:#ffffff; border:1px solid #fecaca; border-radius:8px; padding:5px 9px; font-size:0.76rem;" title="Élèves : ${_cloudEsc(tr.names.join(', '))}">
                  <span><strong style="color:#b91c1c;">#${idx + 1} ${_cloudEsc(tr.tag)}</strong> — <span style="color:#475569; font-weight:800;">${tr.students} élève${tr.students > 1 ? 's' : ''} (${tr.totalOcc}×)</span></span>
                  <button type="button" class="btn btn-primary" style="padding:2px 9px; font-size:0.72rem; background:#dc2626; border-color:#dc2626;" onclick="document.getElementById('cloudSyncModalOverlay').style.display='none'; window.openManipLab && window.openManipLab('${mId}');">🧱 Remédier au TBI</button>
                </div>`;
              }).join('')}
            </div>
          </div>` : ''}

        ${phCloudShowNeedGroups && classRows.length ? (() => {
          const ng = buildCloudNeedGroups(classRows);
          const renderGrp = (g) => `
            <div style="background:${g.bg}; border:1.5px solid ${g.border}; border-top:4px solid ${g.accent}; border-radius:11px; padding:9px 11px; display:flex; flex-direction:column; gap:6px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <strong style="font-size:0.82rem; color:${g.accent};">${g.icon} ${g.title}</strong>
                <span style="background:${g.accent}; color:#fff; border-radius:999px; padding:1px 7px; font-size:0.7rem; font-weight:900;">${g.members.length}</span>
              </div>
              <div style="font-size:0.72rem; color:#475569; font-weight:700;">💡 ${g.advice}</div>
              <div style="display:flex; flex-direction:column; gap:4px; max-height:175px; overflow:auto;">
                ${g.members.length ? g.members.map(m => `
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; background:#ffffff; border:1px solid ${g.border}; border-radius:8px; padding:4px 8px; font-size:0.75rem;">
                    <div style="min-width:0; flex:1;">
                      <strong style="color:#0f172a;">${_cloudEsc(m.name)}</strong>
                      ${m.topBug ? `<div style="font-size:0.68rem; color:#b91c1c; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">🔎 ${_cloudEsc(m.topBug)}</div>` : ''}
                    </div>
                    <span style="font-size:0.69rem; font-weight:800; color:#475569; white-space:nowrap;">🥋${m.beltsN} • 🎮${m.exPracticed} • 🛠️${m.bugs}</span>
                  </div>`).join('') : `<div style="font-size:0.74rem; color:#64748b; font-style:italic; padding:4px 0;">Aucun élève dans ce groupe.</div>`}
              </div>
            </div>`;
          return `
            <div style="background:#f8fafc; border:1.5px solid #c7d2fe; border-radius:13px; padding:11px 13px; display:flex; flex-direction:column; gap:9px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                  <strong style="font-size:0.88rem; color:#1e1b4b;">📋 Groupes de besoin automatiques (${phCloudDashClassFilter === 'ALL' ? 'Toutes classes' : 'Classe ' + _cloudEsc(phCloudDashClassFilter)} • ${classRows.length} él.)</strong>
                  <div style="font-size:0.74rem; color:#475569; font-weight:600;">Répartition calculée d’après les ceintures validées, les exerciseurs pratiqués, l’XP et les bugs en attente.</div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.75rem;" onclick="copyCloudNeedGroupsText()">📋 Copier les groupes</button>
                  <button type="button" class="btn btn-primary" style="padding:4px 10px; font-size:0.75rem;" onclick="printCloudNeedGroupsPdf()">🖨️ Imprimer (A4)</button>
                  <button type="button" class="btn btn-success" style="padding:4px 10px; font-size:0.75rem; font-weight:900;" onclick="printCloudDiff3LevelsPdf()" title="Générer un pack A4 prêt à photocopier (Parcours ⭐ Soutien, ⭐⭐ Standard, ⭐⭐⭐ Défi + Corrigé Prof) ciblé sur les pièges de la classe">📄 Fiches 3 Niveaux (PDF)</button>
                </div>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(245px, 1fr)); gap:9px;">
                ${ng.map(renderGrp).join('')}
              </div>
            </div>`;
        })() : ''}
        ${phCloudShowRegularityPanel && (classRows.length || neverConnectedList.length) ? (() => {
          const toNudge = classRows.filter(r => r.daysInactive >= 7).sort((a, b) => b.daysInactive - a.daysInactive);
          const pctAct = classRows.length ? Math.round((active7Cnt / classRows.length) * 100) : 0;
          return `
            <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-left:5px solid #d97706; border-radius:13px; padding:11px 13px; display:flex; flex-direction:column; gap:9px;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                  <strong style="font-size:0.88rem; color:#78350f;">📉 Radar Régularité &amp; Relance (${phCloudDashClassFilter === 'ALL' ? 'Toutes classes' : 'Classe ' + _cloudEsc(phCloudDashClassFilter)})</strong>
                  <div style="font-size:0.74rem; color:#92400e; font-weight:600;">Repère en 1 coup d’œil les élèves à encourager ou relancer sur Pronote.</div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="copyCloudRegularityReminderList()">📋 Copier liste à relancer</button>
                  <button type="button" class="btn btn-primary" style="padding:4px 9px; font-size:0.74rem; background:#d97706; border-color:#d97706;" onclick="copyCloudClassNudgeMessage()">💬 Copier message Pronote classe</button>
                </div>
              </div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:7px;">
                <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:9px; padding:7px; text-align:center;">
                  <div style="font-size:0.7rem; font-weight:800; color:#166534;">🟢 Actifs (&lt; 7 j)</div>
                  <div style="font-size:1.04rem; font-weight:900; color:#15803d;">${active7Cnt} (${pctAct} %)</div>
                </div>
                <div style="background:#fff7ed; border:1px solid #fdba74; border-radius:9px; padding:7px; text-align:center;">
                  <div style="font-size:0.7rem; font-weight:800; color:#9a3412;">🟠 Inactifs 7–13 j</div>
                  <div style="font-size:1.04rem; font-weight:900; color:#c2410c;">${Math.max(0, inactive7Cnt - inactive14Cnt)}</div>
                </div>
                <div style="background:#fef2f2; border:1px solid #fca5a5; border-radius:9px; padding:7px; text-align:center;">
                  <div style="font-size:0.7rem; font-weight:800; color:#991b1b;">🔴 Alerte 14 j+</div>
                  <div style="font-size:1.04rem; font-weight:900; color:#dc2626;">${inactive14Cnt}</div>
                </div>
                <div style="background:#f1f5f9; border:1px solid #cbd5e1; border-radius:9px; padding:7px; text-align:center;">
                  <div style="font-size:0.7rem; font-weight:800; color:#475569;">👻 Jamais connectés</div>
                  <div style="font-size:1.04rem; font-weight:900; color:#334155;">${neverConnectedList.length}</div>
                </div>
              </div>
              ${(toNudge.length || neverConnectedList.length) ? `
                <div style="display:flex; flex-direction:column; gap:5px; max-height:175px; overflow:auto;">
                  ${toNudge.map(m => {
                    const cEsc = _cloudEsc(m.code).replace(/'/g, "\\'");
                    const isRed = m.daysInactive >= 14;
                    return `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; background:#ffffff; border:1px solid ${isRed ? '#fca5a5' : '#fdba74'}; border-left:4px solid ${isRed ? '#dc2626' : '#ea580c'}; border-radius:8px; padding:5px 9px; font-size:0.76rem;">
                      <div>
                        <strong>${_cloudEsc(m.name)}</strong> <span style="font-family:monospace; color:#64748b;">(${_cloudEsc(m.code)})</span>
                        <span style="margin-left:6px; font-weight:900; color:${isRed ? '#dc2626' : '#c2410c'};">${isRed ? '🔴' : '🟠'} ${m.daysInactive} j sans activité</span>
                        <span style="margin-left:6px; color:#475569;">(🥋${m.beltsN} • 🎮${m.exPracticed}/12)</span>
                      </div>
                      <div style="display:flex; gap:5px;">
                        <button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" data-stuname="${_cloudEsc(m.name)}" onclick="copyCloudIndividualNudge('${cEsc}', this.dataset.stuname, ${m.daysInactive})">💬 Relance</button>
                        <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.72rem;" onclick="openCloudStudentDetailModal('${cEsc}')">👁️</button>
                      </div>
                    </div>`;
                  }).join('')}
                  ${neverConnectedList.map(m => {
                    const cEsc = _cloudEsc(m.code).replace(/'/g, "\\'");
                    return `<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #64748b; border-radius:8px; padding:5px 9px; font-size:0.76rem;">
                      <div>
                        <strong>${_cloudEsc(m.name)}</strong> <span style="font-family:monospace; color:#64748b;">(${_cloudEsc(m.code || 'Code à générer')})</span>
                        <span style="margin-left:6px; font-weight:800; color:#475569;">👻 Jamais connecté(e) sur le Cloud</span>
                      </div>
                      <button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" data-stuname="${_cloudEsc(m.name)}" onclick="copyCloudIndividualNudge('${cEsc}', this.dataset.stuname, -1)">💬 Rappel code</button>
                    </div>`;
                  }).join('')}
                </div>
              ` : `<div style="font-size:0.78rem; font-weight:800; color:#15803d;">✨ Tous les élèves de cette sélection ont été actifs au cours des 7 derniers jours !</div>`}
            </div>`;
        })() : ''}

        ${phCloudShowBulletinsPanel && classRows.length ? `
          <div style="background:#f0fdfa; border:1.5px solid #5eead4; border-left:5px solid #0d9488; border-radius:13px; padding:11px 13px; display:flex; flex-direction:column; gap:9px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div>
                <strong style="font-size:0.88rem; color:#115e59;">✍️ Pré-remplissage Bulletins Pronote (${classRows.length} élève${classRows.length > 1 ? 's' : ''})</strong>
                <div style="font-size:0.74rem; color:#0f766e; font-weight:600;">Appréciations factuelles générées d’après les ceintures, exerciseurs, assiduité et Carnet d’erreurs (modifiables avant copie).</div>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                <select class="hub-select" style="padding:4px 8px; font-size:0.76rem; font-weight:800;" onchange="phCloudBulletinTone=this.value; renderCloudSyncModalBody();">
                  <option value="bienveillant" ${phCloudBulletinTone === 'bienveillant' ? 'selected' : ''}>🤝 Ton bienveillant</option>
                  <option value="factuel" ${phCloudBulletinTone === 'factuel' ? 'selected' : ''}>📊 Ton factuel</option>
                  <option value="court" ${phCloudBulletinTone === 'court' ? 'selected' : ''}>✂️ Format court (≤ 180 car.)</option>
                </select>
                <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="copyAllCloudBulletinsText()">📋 Tout copier</button>
                <button type="button" class="btn btn-primary" style="padding:4px 9px; font-size:0.74rem; background:#0f766e; border-color:#0f766e;" onclick="exportCloudBulletinsCsv()">📥 CSV Bulletins</button>
              </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:7px; max-height:240px; overflow:auto;">
              ${classRows.map(r => {
                const draftKey = `${r.code}|${phCloudBulletinTone}`;
                const txt = phCloudBulletinDrafts[draftKey] !== undefined ? phCloudBulletinDrafts[draftKey] : generateCloudBulletinText(r, phCloudBulletinTone);
                const cEsc = _cloudEsc(r.code).replace(/'/g, "\\'");
                const taId = 'csBulTa_' + r.code.replace(/[^A-Z0-9]/gi, '_');
                return `<div style="background:#ffffff; border:1px solid #99f6e4; border-radius:9px; padding:7px 9px; display:flex; flex-direction:column; gap:5px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                    <span style="font-size:0.78rem; font-weight:900; color:#0f172a;">${_cloudEsc(r.name)} <span style="font-weight:700; color:#475569;">(🥋${r.beltsN} • 🎮${r.exPracticed}/12 • 👑${r.bossN} • 🔥${r.streak}j)</span></span>
                    <div style="display:flex; gap:5px; align-items:center;">
                      <span id="${taId}_len" style="font-size:0.69rem; font-weight:800; color:#64748b;">${txt.length} car.</span>
                      <button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.72rem;" onclick="copyCloudSingleBulletin('${cEsc}', '${taId}')">📋 Copier</button>
                    </div>
                  </div>
                  <textarea id="${taId}" rows="2" style="width:100%; box-sizing:border-box; border:1px solid #cbd5e1; border-radius:7px; padding:5px 7px; font-family:inherit; font-size:0.77rem; line-height:1.4; color:#0f172a; resize:vertical;" oninput="phCloudBulletinDrafts['${cEsc}|${phCloudBulletinTone}']=this.value; const lc=document.getElementById('${taId}_len'); if(lc) lc.textContent=this.value.length+' car.';">${_cloudEsc(txt)}</textarea>
                </div>`;
              }).join('')}
            </div>
          </div>` : ''}

        ${phCloudShowFlashEvalsPanel ? renderCloudFlashEvalGradebookHtml(allRosters, profiles) : ''}
        ${phCloudShowSoclePanel && classRows.length ? renderCloudSocle6LsuPanelHtml(classRows, profiles) : ''}
        ${phCloudShowPrepDsPanel && classRows.length ? renderCloudPrepareDsPanelHtml(classRows, profiles, filteredLogs) : ''}

        ${classRows.length ? `
          <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
            <span style="font-size:0.74rem; font-weight:800; color:#475569;">Filtre activité :</span>
            <button type="button" class="btn ${phCloudDashActivityFilter === 'all' ? 'btn-primary' : 'btn-secondary'}" style="padding:3px 9px; font-size:0.73rem;" onclick="phCloudDashActivityFilter='all'; renderCloudSyncModalBody();">Tous (${classRows.length})</button>
            <button type="button" class="btn ${phCloudDashActivityFilter === 'active7' ? 'btn-success' : 'btn-secondary'}" style="padding:3px 9px; font-size:0.73rem;" onclick="phCloudDashActivityFilter='active7'; renderCloudSyncModalBody();">🟢 Actifs &lt; 7 j (${active7Cnt})</button>
            <button type="button" class="btn ${phCloudDashActivityFilter === 'inactive7' ? 'btn-primary' : 'btn-secondary'}" style="padding:3px 9px; font-size:0.73rem; ${phCloudDashActivityFilter === 'inactive7' ? 'background:#d97706; border-color:#d97706;' : ''}" onclick="phCloudDashActivityFilter='inactive7'; renderCloudSyncModalBody();">🟠 Inactifs 7 j+ (${inactive7Cnt})</button>
            <button type="button" class="btn ${phCloudDashActivityFilter === 'inactive14' ? 'btn-danger' : 'btn-secondary'}" style="padding:3px 9px; font-size:0.73rem;" onclick="phCloudDashActivityFilter='inactive14'; renderCloudSyncModalBody();">🔴 Alerte 14 j+ (${inactive14Cnt})</button>
          </div>` : ''}

        <div style="max-height:38vh; overflow:auto; border:1px solid #e2e8f0; border-radius:10px;">
          ${rows.length ? `
            <table style="width:100%; border-collapse:collapse; font-size:0.79rem;">
              <thead>
                <tr style="background:#f1f5f9;">
                  <th style="text-align:left; padding:6px 8px; border-bottom:1.5px solid #cbd5e1;">Élève</th>
                  <th style="text-align:center; padding:6px 5px; border-bottom:1.5px solid #cbd5e1;">Code</th>
                  <th style="text-align:center; padding:6px 5px; border-bottom:1.5px solid #cbd5e1;" title="Ceintures & 3 DAN">🥋 Ceint.</th>
                  <th style="text-align:center; padding:6px 5px; border-bottom:1.5px solid #cbd5e1;" title="Exerciseurs pratiqués sur 12">🎮 Exerc.</th>
                  <th style="text-align:center; padding:6px 5px; border-bottom:1.5px solid #cbd5e1;" title="Boss de chapitre vaincus">👑 Boss</th>
                  <th style="text-align:center; padding:6px 5px; border-bottom:1.5px solid #cbd5e1;" title="Objectifs maîtrisés">🎯 Obj.</th>
                  <th style="text-align:center; padding:6px 5px; border-bottom:1.5px solid #cbd5e1;">⭐ XP</th>
                  <th style="text-align:center; padding:6px 5px; border-bottom:1.5px solid #cbd5e1;">🔥</th>
                  <th style="text-align:right; padding:6px 7px; border-bottom:1.5px solid #cbd5e1;">Synchro</th>
                  <th style="text-align:center; padding:6px 6px; border-bottom:1.5px solid #cbd5e1;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(r => {
                  const cEsc = _cloudEsc(r.code).replace(/'/g, "\\'");
                  const nEsc = _cloudEsc(r.name).replace(/'/g, "\\'");
                  return `
                  <tr style="border-bottom:1px solid #e2e8f0;">
                    <td style="padding:6px 8px; font-weight:800;">${_cloudEsc(r.name)}</td>
                    <td style="text-align:center; font-family:monospace; color:#475569;">${_cloudEsc(r.code)}</td>
                    <td style="text-align:center; font-weight:900; color:#15803d;">${r.beltsN}${r.unloggedBelts > 0 ? ` <span title="${r.unloggedBelts} ceinture(s) présente(s) dans le profil sans trace récente dans le journal d’activités" style="color:#d97706; cursor:help;">⚠️</span>` : ''}</td>
                    <td style="text-align:center; font-weight:800; color:#1d4ed8;">${r.exPracticed}/12</td>
                    <td style="text-align:center; font-weight:800; color:#b45309;">${r.bossN}/19</td>
                    <td style="text-align:center; font-weight:800; color:#047857;">${r.objMastered}</td>
                    <td style="text-align:center; font-weight:800;">${r.xp}</td>
                    <td style="text-align:center;">${r.streak}j</td>
                    <td style="text-align:right; font-size:0.72rem; color:#64748b; white-space:nowrap;">${_cloudEsc(r.upd)} ${r.daysInactive >= 14 ? `<span title="Inactif depuis ${r.daysInactive} jours" style="background:#fee2e2; color:#b91c1c; padding:1px 5px; border-radius:999px; font-weight:900; font-size:0.66rem;">🔴 ${r.daysInactive}j</span>` : (r.daysInactive >= 7 ? `<span title="Inactif depuis ${r.daysInactive} jours" style="background:#ffedd5; color:#c2410c; padding:1px 5px; border-radius:999px; font-weight:900; font-size:0.66rem;">🟠 ${r.daysInactive}j</span>` : `<span title="Actif récemment" style="color:#16a34a; font-weight:900;">●</span>`)}</td>
                    <td style="text-align:center; padding:4px 5px; white-space:nowrap;">
                      <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.72rem;" title="Voir la fiche complète de l’élève" onclick="openCloudStudentDetailModal('${cEsc}')">👁️</button>
                      <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.72rem;" title="Imprimer / Exporter le Bilan individuel PDF (Parents / PPRE)" onclick="printCloudStudentReportPdf('${cEsc}')">🖨️</button>
                      <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.72rem; color:#b91c1c;" data-stuname="${_cloudEsc(r.name)}" title="Remettre ce profil à zéro (conserve le prénom)" onclick="resetSingleCloudStudentProfile('${cEsc}', this.dataset.stuname)">↺ 0</button>
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:18px; text-align:center; color:#64748b; font-weight:700;">Aucune donnée chargée pour le moment.</div>`}
        </div>

        ${filteredLogs.length ? `
          <div style="border-top:1px solid #e2e8f0; padding-top:8px;">
            <div style="font-size:0.8rem; font-weight:900; color:#1e293b; margin-bottom:5px;">⚡ Flux des dernières activités (${Math.min(18, filteredLogs.length)})</div>
            <div style="max-height:140px; overflow:auto; display:flex; flex-direction:column; gap:4px;">
              ${filteredLogs.slice(0, 18).map(l => {
                const nm = codeToName[String(l.student_code || '').toUpperCase()] || l.student_code;
                const dt = l.created_at ? new Date(l.created_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
                return `<div style="display:flex; justify-content:space-between; gap:8px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:7px; padding:4px 9px; font-size:0.75rem;">
                  <span><strong>${_cloudEsc(nm)}</strong> • ${_cloudEsc(formatCloudActivityBadge(l.activity_type))} ${_cloudEsc(l.activity_id || '')} → <strong>${l.score}/${l.total} (${l.pct}%)</strong></span>
                  <span style="color:#64748b;">${_cloudEsc(dt)}</span>
                </div>`;
              }).join('')}
            </div>
          </div>` : ''}
      </div>`;
  }

  ov.innerHTML = `
    <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:980px; width:100%; max-height:92vh; overflow:auto; padding:16px 18px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
        <strong style="font-size:1.08rem;">☁️ Suivi Cloud Pseudonymisé &amp; Codes Élèves (Supabase + n8n)</strong>
        <button type="button" class="btn btn-secondary" style="padding:5px 11px;" onclick="document.getElementById('cloudSyncModalOverlay').style.display='none'">✕</button>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn ${phCloudActiveTab === 'config' ? 'btn-primary' : 'btn-secondary'}" style="font-size:0.82rem;" onclick="phCloudActiveTab='config'; renderCloudSyncModalBody();">⚙️ 1. Configuration</button>
        <button type="button" class="btn ${phCloudActiveTab === 'codes' ? 'btn-primary' : 'btn-secondary'}" style="font-size:0.82rem;" onclick="phCloudActiveTab='codes'; renderCloudSyncModalBody();">🔑 2. Codes &amp; Cartes Élèves</button>
        <button type="button" class="btn ${phCloudActiveTab === 'dash' ? 'btn-primary' : 'btn-secondary'}" style="font-size:0.82rem;" onclick="phCloudActiveTab='dash'; renderCloudSyncModalBody(); if(!phCloudLastDashData) refreshCloudTeacherDashboard();">📊 3. Tableau de bord temps réel</button>
      </div>
      ${tabHtml}
    </div>`;
}

function openCloudStudentDetailModal(stuCode) {
  const code = String(stuCode || '').trim().toUpperCase();
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const logs = (phCloudLastDashData && Array.isArray(phCloudLastDashData.logs)) ? phCloudLastDashData.logs : [];
  const prof = profiles.find(p => String(p.student_code || '').toUpperCase() === code);
  if (!prof) return;

  const codeToName = {};
  Object.values(loadCloudRosterCodes()).forEach(clsObj => {
    Object.keys(clsObj || {}).forEach(nm => { codeToName[String(clsObj[nm]).toUpperCase()] = nm; });
  });
  const stuName = codeToName[code] || code;
  const state = prof.state_json || {};
  const keys = state.keys || {};
  const ex = state.ex || {};

  const beltsMap = keys.ph_maths4e_belts_v1 || {};
  const bossMap = (keys.ph_maths4e_boss_v1 && keys.ph_maths4e_boss_v1.beaten) || {};
  const padMap = keys.ph_maths4e_padlock_v1 || {};
  const objMap = keys.ph_maths4e_student_objectifs_v1 || {};
  const fcMap = keys.ph_maths4e_fc_mastery_v1 || {};
  const leitner = keys.ph_maths4e_leitner_v1 || { streak: 0, ritualsDone: 0, boxes: {} };
  const aiGames = keys.ph_maths4e_games_ai_v1 || { wins: 0, played: 0 };
  const methRead = keys.ph_maths4e_meth_read_v1 || {};
  const miniRounds = keys.ph_maths4e_mini_rounds_v1 || { total: 0, byCh: {} };
  const streak = (keys.ph_maths4e_daily_streak_v1 && keys.ph_maths4e_daily_streak_v1.streak) || 0;
  const bugs = Array.isArray(keys.ph_maths4e_error_notebook_v1) ? keys.ph_maths4e_error_notebook_v1 : [];

  const objAcquis = Object.values(objMap).filter(v => Number(v) === 2).length;
  const objRevoir = Object.values(objMap).filter(v => Number(v) === 1).length;
  const fcMastered = Object.values(fcMap).filter(v => Number(v) >= 3).length;
  const stuLogs = logs.filter(l => String(l.student_code || '').toUpperCase() === code).slice(0, 12);

  let ov = document.getElementById('cloudStuDetailOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'cloudStuDetailOverlay';
    ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:480; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
    document.body.appendChild(ov);
  }

  ov.innerHTML = `
    <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:860px; width:100%; max-height:90vh; overflow:auto; padding:16px 18px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
        <div>
          <strong style="font-size:1.08rem;">👤 Compte complet : ${_cloudEsc(stuName)}</strong>
          <span style="margin-left:8px; font-family:monospace; font-size:0.82rem; background:#f1f5f9; padding:2px 8px; border-radius:6px; color:#334155;">${_cloudEsc(code)}</span>
        </div>
        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" style="padding:5px 11px; font-size:0.78rem;" onclick="printCloudStudentReportPdf('${_cloudEsc(code)}')">🖨️ Bilan PDF (Parents / PPRE)</button>
          <button type="button" class="btn btn-success" style="padding:5px 11px; font-size:0.78rem; font-weight:900;" onclick="window.PH_PRO_248 && window.PH_PRO_248.printPprePdf('${_cloudEsc(code)}')" title="Générer un Contrat PPRE/PAP signable avec 3 QR codes d’ateliers prioritaires">📑 Contrat PPRE (3 QR)</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('cloudStuDetailOverlay').style.display='none'">✕</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:8px;">
        <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:10px; padding:8px; text-align:center;">
          <div style="font-size:0.72rem; font-weight:800; color:#166534;">🥋 Ceintures</div>
          <div style="font-size:1.1rem; font-weight:900; color:#15803d;">${Object.keys(beltsMap).length} validée(s)</div>
        </div>
        <div style="background:#fef3c7; border:1px solid #fcd34d; border-radius:10px; padding:8px; text-align:center;">
          <div style="font-size:0.72rem; font-weight:800; color:#92400e;">👑 Boss / 🔐 Cadenas</div>
          <div style="font-size:1.1rem; font-weight:900; color:#b45309;">${Object.keys(bossMap).length} / ${Object.keys(padMap).length}</div>
        </div>
        <div style="background:#ecfdf5; border:1px solid #6ee7b7; border-radius:10px; padding:8px; text-align:center;">
          <div style="font-size:0.72rem; font-weight:800; color:#065f46;">🎯 Objectifs</div>
          <div style="font-size:1.1rem; font-weight:900; color:#047857;">🟢 ${objAcquis} &nbsp; 🟠 ${objRevoir}</div>
        </div>
        <div style="background:#eef2ff; border:1px solid #c7d2fe; border-radius:10px; padding:8px; text-align:center;">
          <div style="font-size:0.72rem; font-weight:800; color:#3730a3;">⛵ Parcours 4e</div>
          <div style="font-size:0.9rem; font-weight:900; color:#312e81;">📖 ${Object.keys(methRead).length} fiches • ⚡ ${miniRounds.total || 0} défis</div>
        </div>
        <div style="background:#f5f3ff; border:1px solid #ddd6fe; border-radius:10px; padding:8px; text-align:center;">
          <div style="font-size:0.72rem; font-weight:800; color:#5b21b6;">🃏 Flashcards &amp; IA</div>
          <div style="font-size:0.9rem; font-weight:900; color:#6d28d9;">🃏 ${fcMastered} • 🕹️ ${aiGames.wins || 0}V</div>
        </div>
        <div style="background:#fff7ed; border:1px solid #fdba74; border-radius:10px; padding:8px; text-align:center;">
          <div style="font-size:0.72rem; font-weight:800; color:#9a3412;">🔥 Flamme &amp; Leitner</div>
          <div style="font-size:0.9rem; font-weight:900; color:#c2410c;">🔥 ${streak}j • 🧠 ${leitner.ritualsDone || 0} rituels</div>
        </div>
      </div>

      <div>
        <div style="font-size:0.86rem; font-weight:900; color:#1e293b; margin-bottom:6px;">🎮 Progression sur les 12 Exerciseurs autonomes</div>
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(190px, 1fr)); gap:6px;">
          ${PH_CORE_12_EXERCICEURS.map(item => {
            const st = ex[item.id] || { xp: 0, bestScore: 0 };
            const active = (Number(st.xp) || 0) > 0 || (Number(st.bestScore) || 0) > 0;
            return `<div style="border:1.2px solid ${active ? '#86efac' : '#e2e8f0'}; background:${active ? '#f0fdf4' : '#f8fafc'}; border-radius:9px; padding:6px 9px; font-size:0.76rem;">
              <div style="font-weight:800; color:${active ? '#14532d' : '#64748b'};">${item.icon} ${_cloudEsc(item.label)}</div>
              <div style="margin-top:2px; font-weight:700; color:${active ? '#15803d' : '#94a3b8'};">${active ? `⭐ ${st.xp || 0} XP • 🏆 Record ${st.bestScore || 0}` : 'Non pratiqué'}</div>
            </div>`;
          }).join('')}
        </div>
      </div>

      ${Object.keys(beltsMap).length ? `
        <div>
          <div style="font-size:0.84rem; font-weight:900; color:#1e293b; margin-bottom:5px;">🥋 Ceintures &amp; DAN validés</div>
          <div style="display:flex; flex-wrap:wrap; gap:5px;">
            ${Object.keys(beltsMap).map(bid => {
              const bi = beltsMap[bid] || {};
              return `<span style="background:#dcfce7; border:1px solid #86efac; color:#166534; padding:3px 9px; border-radius:999px; font-size:0.75rem; font-weight:800;">✅ ${_cloudEsc(bid.replace('_', ' ').toUpperCase())} (${bi.score || '?'})</span>`;
            }).join('')}
          </div>
        </div>` : ''}

      ${(() => {
        const pdsDet = extractCloudPrepDsStats(keys, logs.filter(l => String(l.student_code || '').toUpperCase() === code));
        if (!pdsDet.chList.length && !pdsDet.dcEntries.length) return '';
        return `<div style="background:#f5f3ff; border:1.4px solid #c4b5fd; border-left:5px solid #6d28d9; border-radius:11px; padding:9px 12px; display:flex; flex-direction:column; gap:7px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <strong style="font-size:0.83rem; color:#4c1d95;">📘 Je prépare mon D.S., Tâches Complexes &amp; Devoirs Communs</strong>
            <span style="font-size:0.75rem; font-weight:800; color:#5b21b6;">${pdsDet.soloOk}/${pdsDet.soloDone} exos seul • 🧠 ${pdsDet.tcDoneCount}/38 tâches${pdsDet.dsAvg20 !== null ? ` • 📝 moy. D.S. ${String(pdsDet.dsAvg20).replace('.', ',')}/20` : ''}${pdsDet.repairsCount ? ` • 🛠️ ${pdsDet.repairsCount} rép.` : ''}</span>
          </div>
          ${pdsDet.chList.length ? `<div style="display:flex; flex-wrap:wrap; gap:5px;">
            ${pdsDet.chList.map(c => `<span style="background:#ffffff; border:1px solid #ddd6fe; border-radius:8px; padding:3px 8px; font-size:0.73rem; font-weight:800; color:#1e1b4b;">${_cloudEsc(formatCloudChapterLabel(c.chId))} : ${c.done ? `${c.ok}/${c.done}` : '0'}${c.dsNote !== null ? ` • D.S.(${_cloudEsc(c.dsSub)}) ${String(c.dsNote).replace('.', ',')}/20` : ''}${c.tc1 ? ' • ⭐N1' : ''}${c.tc2 ? ' • ⭐⭐N2' : ''}</span>`).join('')}
          </div>` : ''}
          ${pdsDet.dcEntries.length ? `<div style="font-size:0.76rem; font-weight:800; color:#1d4ed8;">📄 Devoirs Communs (/50) : ${pdsDet.dcEntries.map(d => `${_cloudEsc(d.id.replace('dc_', '').replace('_', '–'))} → <strong>${String(d.score).replace('.', ',')}/50</strong>`).join(' • ')}</div>` : ''}
        </div>`;
      })()}

            ${window.PH_SOCLE6 && window.PH_SOCLE6.renderWidgetHtml ? `
        <div style="background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:11px; padding:9px 12px; display:flex; flex-direction:column; gap:6px;">
          <strong style="font-size:0.82rem; color:#1e3a8a;">🎓 6 Compétences du Socle (Échelle LSU : MI / MF / MS / TBM)</strong>
          ${window.PH_SOCLE6.renderWidgetHtml(st, { compact: true })}
        </div>` : ''}

      ${(() => {
        // Reconstruit la Heatmap 12 semaines depuis ph_maths4e_activity_days_v1 + activity_logs
        const hmMap = { ...((keys.ph_maths4e_activity_days_v1 && typeof keys.ph_maths4e_activity_days_v1 === 'object') ? keys.ph_maths4e_activity_days_v1 : {}) };
        logs.filter(l => String(l.student_code || '').toUpperCase() === code).forEach(l => {
          if (!l.created_at) return;
          const d = new Date(l.created_at);
          if (isNaN(d.getTime())) return;
          const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          hmMap[iso] = Math.max(Number(hmMap[iso]) || 0, 1);
        });
        const today = new Date(); today.setHours(12, 0, 0, 0);
        let activeD = 0;
        const cells = [];
        for (let i = 83; i >= 0; i--) {
          const d = new Date(today.getTime() - i * 86400000);
          const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          const cnt = Number(hmMap[iso]) || 0;
          if (cnt > 0) activeD++;
          const col = cnt === 0 ? '#e2e8f0' : (cnt === 1 ? '#bbf7d0' : (cnt <= 3 ? '#4ade80' : (cnt <= 6 ? '#16a34a' : '#15803d')));
          cells.push({ col, title: `${d.toLocaleDateString('fr-FR')} : ${cnt} act.` });
        }
        const colsHtml = [];
        for (let w = 0; w < 12; w++) {
          colsHtml.push(`<div style="display:flex; flex-direction:column; gap:2px;">${cells.slice(w * 7, (w + 1) * 7).map(c => `<span title="${_cloudEsc(c.title)}" style="width:11px; height:11px; border-radius:2.5px; background:${c.col}; display:block;"></span>`).join('')}</div>`);
        }
        return `<div style="background:#f8fafc; border:1.4px solid #cbd5e1; border-radius:11px; padding:9px 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <strong style="font-size:0.82rem; color:#1e293b;">🗓️ Assiduité sur 12 semaines (84 jours)</strong>
            <div style="font-size:0.74rem; color:#475569; font-weight:700;"><strong>${activeD} jour${activeD > 1 ? 's' : ''}</strong> d’entraînement enregistré${activeD > 1 ? 's' : ''} sur les 3 derniers mois.</div>
          </div>
          <div style="display:flex; gap:3px;">${colsHtml.join('')}</div>
        </div>`;
      })()}

      ${(() => {
        const fakeRow = {
          code, name: stuName, cls: String(prof.class_code || inferClassCodeFromStudentCode(code) || '4E').toUpperCase(),
          beltsN: Object.keys(beltsMap).length,
          tablesBeltsN: Object.keys(beltsMap).filter(bid => String(bid).startsWith('tables_')).length,
          exPracticed: PH_CORE_12_EXERCICEURS.filter(it => { const s = ex[it.id]; return s && ((Number(s.xp)||0) > 0 || (Number(s.bestScore)||0) > 0); }).length,
          bossN: Object.keys(bossMap).length,
          objMastered: objAcquis,
          xp: Object.values(ex).reduce((acc, v) => acc + ((v && Number(v.xp)) || 0), 0),
          streak,
          ritualsDone: Number(leitner.ritualsDone) || 0,
          bugs: bugs.length,
          errList: bugs,
          daysInactive: prof.updated_at ? Math.max(0, Math.floor((Date.now() - Date.parse(prof.updated_at)) / 86400000)) : 0
        };
        const propTxt = generateCloudBulletinText(fakeRow, phCloudBulletinTone);
        const detTaId = 'csDetBulTa_' + code.replace(/[^A-Z0-9]/gi, '_');
        return `<div style="background:#f0fdfa; border:1.5px solid #5eead4; border-radius:11px; padding:9px 11px; display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <strong style="font-size:0.82rem; color:#115e59;">✍️ Proposition d’appréciation Pronote</strong>
            <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.73rem; background:#ffffff; color:#0f766e; border-color:#5eead4;" onclick="copyCloudSingleBulletin('${_cloudEsc(code)}', '${detTaId}')">📋 Copier pour Pronote</button>
          </div>
          <textarea id="${detTaId}" rows="2" style="width:100%; box-sizing:border-box; border:1px solid #99f6e4; border-radius:7px; padding:6px 8px; font-family:inherit; font-size:0.79rem; line-height:1.4; color:#0f172a; resize:vertical;">${_cloudEsc(propTxt)}</textarea>
        </div>`;
      })()}

      ${bugs.length ? `
        <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:12px; padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <strong style="font-size:0.84rem; color:#991b1b;">🔎 Carnet d’erreurs de ${_cloudEsc(stuName)} (${bugs.length} point${bugs.length > 1 ? 's' : ''} de blocage)</strong>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.74rem; background:#ffffff; color:#991b1b; border-color:#fca5a5;" onclick="const d=document.getElementById('csStuBugsDetailList'); if(d){ const open=d.style.display==='none'; d.style.display=open?'flex':'none'; this.textContent=open?'🙈 Masquer le détail':'🔎 Voir le détail (${bugs.length})'; }">🔎 Voir le détail (${bugs.length})</button>
              <button type="button" class="btn btn-secondary" style="padding:3px 9px; font-size:0.74rem;" onclick="window.copyCloudStudentErrorsSummary && window.copyCloudStudentErrorsSummary('${_cloudEsc(code)}')">📋 Copier bilan erreurs</button>
            </div>
          </div>
          <div style="font-size:0.77rem; color:#7f1d1d; font-weight:700;">
            ${bugs.slice(0, 6).map(b => _cloudEsc(b.title || b.source || '')).join(' • ')}
          </div>
          <div id="csStuBugsDetailList" style="display:none; flex-direction:column; gap:7px; max-height:230px; overflow:auto; padding-top:4px; border-top:1px dashed #fca5a5;">
            ${bugs.map((b, idx) => {
              const qSafe = typeof phSanitizeMathHtml === 'function' ? phSanitizeMathHtml(b.question || '') : _cloudEsc(b.question || '');
              const aSafe = typeof phSanitizeMathHtml === 'function' ? phSanitizeMathHtml(b.answer || '') : _cloudEsc(b.answer || '');
              const dSafe = b.detail ? (typeof phSanitizeMathHtml === 'function' ? phSanitizeMathHtml(b.detail) : _cloudEsc(b.detail)) : '';
              return `<div style="background:#ffffff; border:1px solid #fecaca; border-left:4px solid #dc2626; border-radius:9px; padding:7px 10px; font-size:0.78rem; color:#0f172a; display:flex; flex-direction:column; gap:3px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                  <span style="font-weight:900; color:#b91c1c;">#${idx + 1} ${_cloudEsc(b.source || 'Entraînement')} — ${_cloudEsc(b.title || '')}</span>
                  <span style="font-size:0.7rem; font-weight:800; background:#fef3c7; color:#92400e; padding:1px 7px; border-radius:999px;">Réparation : ${Number(b.streakOk) || 0}/2</span>
                </div>
                ${qSafe ? `<div style="font-weight:700; color:#1e293b;">❓ ${qSafe}</div>` : ''}
                ${aSafe ? `<div style="color:#15803d; font-weight:800;">✅ Réponse attendue : ${aSafe}</div>` : ''}
                ${dSafe ? `<div style="font-size:0.74rem; color:#475569;">💡 ${dSafe}</div>` : ''}
              </div>`;
            }).join('')}
          </div>
        </div>` : `
        <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:10px; padding:8px 11px; font-size:0.78rem; font-weight:800; color:#166534;">
          ✨ Aucune erreur en attente dans le Carnet d’erreurs de cet élève.
        </div>`}

      ${stuLogs.length ? `
        <div>
          <div style="font-size:0.84rem; font-weight:900; color:#1e293b; margin-bottom:5px;">⚡ Activités récentes de cet élève</div>
          <div style="display:flex; flex-direction:column; gap:4px; max-height:150px; overflow:auto;">
            ${stuLogs.map(l => {
              const dt = l.created_at ? new Date(l.created_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
              return `<div style="display:flex; justify-content:space-between; background:#f8fafc; border:1px solid #e2e8f0; border-radius:7px; padding:4px 9px; font-size:0.74rem;">
                <span><strong>${_cloudEsc(formatCloudActivityBadge(l.activity_type))}</strong> ${_cloudEsc(l.activity_id || '')} → <strong>${l.score}/${l.total} (${l.pct}%)</strong></span>
                <span style="color:#64748b;">${_cloudEsc(dt)}</span>
              </div>`;
            }).join('')}
          </div>
        </div>` : ''}
    </div>`;
  ov.style.display = 'flex';
}

function copyCloudStudentErrorsSummary(stuCode) {
  const code = String(stuCode || '').trim().toUpperCase();
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const prof = profiles.find(p => String(p.student_code || '').toUpperCase() === code);
  if (!prof) return;
  const codeToName = {};
  Object.values(loadCloudRosterCodes()).forEach(clsObj => {
    Object.keys(clsObj || {}).forEach(nm => { codeToName[String(clsObj[nm]).toUpperCase()] = nm; });
  });
  const stuName = codeToName[code] || code;
  const bugs = (prof.state_json && prof.state_json.keys && Array.isArray(prof.state_json.keys.ph_maths4e_error_notebook_v1))
    ? prof.state_json.keys.ph_maths4e_error_notebook_v1
    : [];
  const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const lines = [
    `🔎 Bilan des points à retravailler — ${stuName} (${code}) :`,
    ...bugs.map((b, i) => `${i + 1}. [${b.source || 'Maths'}] ${b.title || ''} — ${strip(b.question)} → Rép. : ${strip(b.answer)}`)
  ];
  const txt = lines.join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => phUiToast('📋 Bilan des erreurs copié !')).catch(() => {});
  }
}
window.copyCloudStudentErrorsSummary = copyCloudStudentErrorsSummary;

/* ==================== GROUPES DE BESOIN AUTOMATIQUES & BILAN INDIVIDUEL PDF (v219) ==================== */
function _getFilteredCloudDashRowsForGroups() {
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const codeToName = {};
  Object.values(loadCloudRosterCodes()).forEach(clsObj => {
    Object.keys(clsObj || {}).forEach(nm => { codeToName[String(clsObj[nm]).toUpperCase()] = nm; });
  });
  return profiles.map(p => {
    const code = String(p.student_code || '').toUpperCase();
    const clsCode = String(p.class_code || inferClassCodeFromStudentCode(code) || '4E').toUpperCase();
    const keys = (p.state_json && p.state_json.keys) || {};
    const ex = (p.state_json && p.state_json.ex) || {};
    const beltsN = Object.keys(keys.ph_maths4e_belts_v1 || {}).length;
    const bossN = Object.keys((keys.ph_maths4e_boss_v1 && keys.ph_maths4e_boss_v1.beaten) || {}).length;
    let exPracticed = 0, xp = 0;
    Object.keys(ex).forEach(exId => {
      const v = ex[exId];
      if (!v || typeof v !== 'object') return;
      const xVal = Number(v.xp) || 0, bVal = Number(v.bestScore) || 0;
      xp += xVal;
      if (PH_CORE_12_EX_SET.has(exId) && (xVal > 0 || bVal > 0)) exPracticed++;
    });
    const errList = Array.isArray(keys.ph_maths4e_error_notebook_v1) ? keys.ph_maths4e_error_notebook_v1 : [];
    return {
      code,
      name: codeToName[code] || `(${code})`,
      cls: clsCode,
      beltsN,
      exPracticed,
      bossN,
      xp,
      bugs: errList.length,
      errList
    };
  }).filter(r => phCloudDashClassFilter === 'ALL' || r.cls === phCloudDashClassFilter);
}

function buildCloudNeedGroups(rows) {
  const list = Array.isArray(rows) ? rows : _getFilteredCloudDashRowsForGroups();
  const g1 = {
    id: 'soutien',
    icon: '🔴',
    title: 'Groupe 1 — Consolidation & Coup de pouce',
    accent: '#dc2626',
    bg: '#fef2f2',
    border: '#fca5a5',
    advice: 'Pistes : Ceintures Tables (2–10) & CE2–6e, réparation du Carnet d’erreurs, Rédaction guidée (mode Ordre).',
    members: []
  };
  const g2 = {
    id: 'stabilisation',
    icon: '🟠',
    title: 'Groupe 2 — Entraînement & Stabilisation',
    accent: '#d97706',
    bg: '#fffbeb',
    border: '#fcd34d',
    advice: 'Pistes : Exerciseurs du chapitre en cours, Automatismes ciblés, Trouve l’erreur & Rédaction à trous.',
    members: []
  };
  const g3 = {
    id: 'autonomie',
    icon: '🟢',
    title: 'Groupe 3 — Autonomie & Approfondissement',
    accent: '#15803d',
    bg: '#f0fdf4',
    border: '#86efac',
    advice: 'Pistes : Boss de chapitre, Tâches complexes, Ceintures 4e / 3 DAN, Course aux Nombres & DNB Blanc.',
    members: []
  };

  // Calcul d'un indice pédagogique clair + seuils hybrides (absolus + relatifs si classe avancée)
  const scored = list.map(r => {
    const score = (r.beltsN * 14) + (r.exPracticed * 9) + (r.bossN * 12) + Math.min(80, Math.round(r.xp / 25)) - (r.bugs * 6);
    const firstErr = (r.errList && r.errList[0]) ? String(r.errList[0].title || r.errList[0].source || '').trim() : '';
    return { ...r, needScore: score, topBug: firstErr };
  }).sort((a, b) => a.needScore - b.needScore);

  scored.forEach(s => {
    if (s.bugs >= 4 || (s.beltsN === 0 && s.exPracticed <= 1 && s.xp < 120) || s.needScore < 20) {
      g1.members.push(s);
    } else if (s.bugs >= 2 || s.needScore < 65) {
      g2.members.push(s);
    } else {
      g3.members.push(s);
    }
  });

  // Si tout le monde tombe dans un seul groupe sur une classe d'au moins 6 élèves, on affine par terciles
  if (scored.length >= 6 && [g1, g2, g3].filter(g => g.members.length > 0).length === 1) {
    g1.members = []; g2.members = []; g3.members = [];
    const cut1 = Math.ceil(scored.length / 3);
    const cut2 = Math.ceil((scored.length * 2) / 3);
    scored.forEach((s, i) => {
      if (i < cut1) g1.members.push(s);
      else if (i < cut2) g2.members.push(s);
      else g3.members.push(s);
    });
  }
  return [g1, g2, g3];
}

function copyCloudNeedGroupsText() {
  const groups = buildCloudNeedGroups();
  const clsLbl = phCloudDashClassFilter === 'ALL' ? 'Toutes classes' : `Classe ${phCloudDashClassFilter}`;
  const today = new Date().toLocaleDateString('fr-FR');
  const lines = [`📋 GROUPES DE BESOIN — ${clsLbl} (${today})`, ''];
  groups.forEach(g => {
    lines.push(`${g.icon} ${g.title} (${g.members.length})`);
    lines.push(`   ${g.advice}`);
    if (!g.members.length) lines.push('   - (Aucun élève)');
    else g.members.forEach(m => {
      lines.push(`   - ${m.name} (🥋${m.beltsN}, 🎮${m.exPracticed}/12, 🛠️${m.bugs}${m.topBug ? ` — blocage : ${m.topBug}` : ''})`);
    });
    lines.push('');
  });
  const txt = lines.join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => phUiToast('📋 Groupes de besoin copiés !')).catch(() => {});
  }
}

function printCloudNeedGroupsPdf() {
  const groups = buildCloudNeedGroups();
  const clsLbl = phCloudDashClassFilter === 'ALL' ? 'Toutes classes' : `Classe ${phCloudDashClassFilter}`;
  const today = new Date().toLocaleDateString('fr-FR');
  const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
  const css = `
    @page { size: A4 landscape; margin: 9mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 7px; margin-bottom: 10px; }
    .hdr h1 { margin: 0; font-size: 13pt; color: #1e3a8a; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8mm; align-items: start; }
    .col { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 8px 10px; }
    .col h2 { margin: 0 0 4px 0; font-size: 10pt; }
    .adv { font-size: 7.8pt; color: #475569; margin-bottom: 7px; line-height: 1.35; }
    .stu { border: 1px solid #e2e8f0; border-radius: 6px; padding: 4px 7px; margin-bottom: 4px; background: #fff; }
    .stu-top { display: flex; justify-content: space-between; font-weight: 800; font-size: 8.5pt; }
    .stu-bug { font-size: 7.3pt; color: #b91c1c; margin-top: 2px; }
  `;
  const body = `
    <div class="hdr">
      <div>
        <h1>📋 Groupes de Besoin &amp; Remédiation — ${clsLbl}</h1>
        <div style="font-size:8.2pt; color:#475569; font-weight:700;">Collège Paul Hermann • Mathématiques 4e • Édité le ${today}</div>
      </div>
      <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:15mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
    </div>
    <div class="grid">
      ${groups.map(g => `
        <div class="col" style="background:${g.bg}; border-color:${g.border}; border-top:4px solid ${g.accent};">
          <h2 style="color:${g.accent};">${g.icon} ${g.title} (${g.members.length})</h2>
          <div class="adv">${g.advice}</div>
          ${g.members.length ? g.members.map(m => `
            <div class="stu">
              <div class="stu-top"><span>${_cloudEsc(m.name)}</span><span style="font-weight:700; color:#475569;">🥋${m.beltsN} • 🎮${m.exPracticed} • 🛠️${m.bugs}</span></div>
              ${m.topBug ? `<div class="stu-bug">🔎 ${_cloudEsc(m.topBug)}</div>` : ''}
            </div>`).join('') : '<div style="font-size:8pt; color:#64748b; font-style:italic;">Aucun élève</div>'}
        </div>`).join('')}
    </div>`;
  const win = window.open('', '_blank', 'width=1050,height=740');
  if (!win) { phUiToast('Autorise les pop-ups pour imprimer les groupes.', 'warn'); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Groupes de besoin — ${_cloudEsc(clsLbl)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}

function printCloudStudentReportPdf(stuCode) {
  const code = String(stuCode || '').trim().toUpperCase();
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const logs = (phCloudLastDashData && Array.isArray(phCloudLastDashData.logs)) ? phCloudLastDashData.logs : [];
  const prof = profiles.find(p => String(p.student_code || '').toUpperCase() === code);
  if (!prof) { phUiToast('Profil élève introuvable : actualise le tableau de bord.', 'warn'); return; }

  const codeToName = {};
  Object.values(loadCloudRosterCodes()).forEach(clsObj => {
    Object.keys(clsObj || {}).forEach(nm => { codeToName[String(clsObj[nm]).toUpperCase()] = nm; });
  });
  const stuName = codeToName[code] || code;
  const clsCode = String(prof.class_code || inferClassCodeFromStudentCode(code) || '4E').toUpperCase();
  const state = prof.state_json || {};
  const keys = state.keys || {};
  const ex = state.ex || {};

  const beltsMap = keys.ph_maths4e_belts_v1 || {};
  const bossMap = (keys.ph_maths4e_boss_v1 && keys.ph_maths4e_boss_v1.beaten) || {};
  const padMap = keys.ph_maths4e_padlock_v1 || {};
  const objMap = keys.ph_maths4e_student_objectifs_v1 || {};
  const leitner = keys.ph_maths4e_leitner_v1 || { streak: 0, ritualsDone: 0 };
  const aiGames = keys.ph_maths4e_games_ai_v1 || { wins: 0, played: 0 };
  const streak = (keys.ph_maths4e_daily_streak_v1 && keys.ph_maths4e_daily_streak_v1.streak) || 0;
  const bugs = Array.isArray(keys.ph_maths4e_error_notebook_v1) ? keys.ph_maths4e_error_notebook_v1 : [];
  const stuLogs = logs.filter(l => String(l.student_code || '').toUpperCase() === code).slice(0, 10);

  let totalXp = 0, exPracticed = 0;
  Object.keys(ex).forEach(k => {
    const v = ex[k];
    if (!v || typeof v !== 'object') return;
    totalXp += Number(v.xp) || 0;
    if (PH_CORE_12_EX_SET.has(k) && ((Number(v.xp) || 0) > 0 || (Number(v.bestScore) || 0) > 0)) exPracticed++;
  });
  const objAcquis = Object.values(objMap).filter(v => Number(v) === 2).length;
  const objRevoir = Object.values(objMap).filter(v => Number(v) === 1).length;
  const today = new Date().toLocaleDateString('fr-FR');
  const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;

  const stripText = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const beltKeys = Object.keys(beltsMap);

  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; line-height: 1.4; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #1e3a8a; padding-bottom: 8px; margin-bottom: 10px; }
    .hdr h1 { margin: 0; font-size: 14pt; color: #1e3a8a; }
    .meta { font-size: 9pt; font-weight: 700; color: #334155; margin-top: 3px; }
    .kpis { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; margin-bottom: 11px; }
    .kpi { border: 1.2px solid #cbd5e1; border-radius: 8px; padding: 6px 4px; text-align: center; background: #f8fafc; }
    .kpi b { display: block; font-size: 11pt; color: #1e3a8a; }
    .kpi span { font-size: 7pt; color: #475569; font-weight: 700; }
    h2 { font-size: 10pt; color: #1e293b; margin: 10px 0 5px 0; border-left: 4px solid #4f46e5; padding-left: 7px; }
    .ex-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; }
    .ex-item { border: 1px solid #cbd5e1; border-radius: 6px; padding: 4px 7px; font-size: 7.8pt; }
    .ex-item.on { background: #f0fdf4; border-color: #86efac; }
    .chips { display: flex; flex-wrap: wrap; gap: 4px; }
    .chip { background: #dcfce7; border: 1px solid #86efac; color: #166534; padding: 2px 7px; border-radius: 999px; font-size: 7.5pt; font-weight: 800; }
    .bug-list { display: flex; flex-direction: column; gap: 4px; }
    .bug-item { border: 1px solid #fecaca; border-left: 3px solid #dc2626; background: #fef2f2; border-radius: 6px; padding: 4px 8px; font-size: 7.8pt; }
    table { width: 100%; border-collapse: collapse; font-size: 7.8pt; }
    th, td { border: 1px solid #cbd5e1; padding: 3px 6px; text-align: left; }
    th { background: #f1f5f9; }
    .obs-box { margin-top: 12px; border: 1.5px solid #94a3b8; border-radius: 8px; padding: 8px 10px; min-height: 24mm; }
    .foot { margin-top: 10px; display: flex; justify-content: space-between; font-size: 8pt; color: #475569; border-top: 1px solid #cbd5e1; padding-top: 6px; }
  `;

  const body = `
    <div class="hdr">
      <div>
        <div style="font-size:7.6pt; font-weight:900; letter-spacing:0.08em; color:#4f46e5; text-transform:uppercase;">Collège Paul Hermann • Mathématiques 4e</div>
        <h1>🎓 Bilan Individuel de Progression — ${_cloudEsc(stuName)}</h1>
        <div class="meta">Classe : ${_cloudEsc(clsCode)} &nbsp;•&nbsp; Code anonyme : <code>${_cloudEsc(code)}</code> &nbsp;•&nbsp; Édité le ${today}</div>
      </div>
      <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:17mm; width:auto; border-radius:6px; border:1px solid #cbd5e1;">
    </div>

    <div class="kpis">
      <div class="kpi"><b>${beltKeys.length}</b><span>🥋 Ceintures</span></div>
      <div class="kpi"><b>${exPracticed}/12</b><span>🎮 Exerciseurs</span></div>
      <div class="kpi"><b>${Object.keys(bossMap).length}/19</b><span>👑 Boss</span></div>
      <div class="kpi"><b>${objAcquis} / ${objRevoir}</b><span>🎯 Acquis / Revoir</span></div>
      <div class="kpi"><b>${totalXp}</b><span>⭐ XP Total</span></div>
      <div class="kpi"><b>${streak} j • ${leitner.ritualsDone || 0}</b><span>🔥 Flamme / Rituels</span></div>
    </div>

    <h2>🎮 Entraînement sur les 12 Exerciseurs de 4e</h2>
    <div class="ex-grid">
      ${PH_CORE_12_EXERCICEURS.map(it => {
        const st = ex[it.id] || { xp: 0, bestScore: 0 };
        const on = (Number(st.xp) || 0) > 0 || (Number(st.bestScore) || 0) > 0;
        return `<div class="ex-item ${on ? 'on' : ''}"><strong>${it.icon} ${_cloudEsc(it.label)}</strong><br>${on ? `⭐ ${st.xp || 0} XP • 🏆 Record ${st.bestScore || 0}` : '<span style="color:#94a3b8;">Non pratiqué</span>'}</div>`;
      }).join('')}
    </div>

    <h2>🥋 Ceintures de calcul validées (${beltKeys.length})</h2>
    ${beltKeys.length ? `<div class="chips">${beltKeys.map(bid => {
      const bi = beltsMap[bid] || {};
      return `<span class="chip">✅ ${_cloudEsc(bid.replace('_', ' ').toUpperCase())} (${bi.score || '?'}${bi.date ? ' • ' + bi.date : ''})</span>`;
    }).join('')}</div>` : '<div style="font-size:8pt; color:#64748b;">Aucune ceinture validée pour le moment.</div>'}

    <h2>🔎 Points de blocage à retravailler — Carnet d’erreurs (${bugs.length})</h2>
    ${bugs.length ? `<div class="bug-list">${bugs.slice(0, 8).map((b, i) => `
      <div class="bug-item"><strong>#${i + 1} [${_cloudEsc(b.source || 'Maths')}] ${_cloudEsc(b.title || '')}</strong> — ${_cloudEsc(stripText(b.question))} &nbsp;➔&nbsp; <strong>Rép. : ${_cloudEsc(stripText(b.answer))}</strong> (réparation ${Number(b.streakOk) || 0}/2)</div>
    `).join('')}</div>` : '<div style="font-size:8pt; color:#15803d; font-weight:700;">✨ Aucune erreur en attente dans le Carnet d’erreurs.</div>'}

    ${stuLogs.length ? `
      <h2>⚡ Dernières activités enregistrées (${stuLogs.length})</h2>
      <table>
        <thead><tr><th>Date</th><th>Type</th><th>Activité</th><th>Résultat</th></tr></thead>
        <tbody>
          ${stuLogs.map(l => {
            const dt = l.created_at ? new Date(l.created_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
            return `<tr><td>${_cloudEsc(dt)}</td><td><strong>${_cloudEsc(formatCloudActivityBadge(l.activity_type))}</strong></td><td>${_cloudEsc(l.activity_id || '')}</td><td><strong>${l.score}/${l.total} (${l.pct} %)</strong></td></tr>`;
          }).join('')}
        </tbody>
      </table>` : ''}

    <div class="obs-box">
      <div style="font-size:8.2pt; font-weight:900; color:#334155;">✍️ Observations de l’enseignant / Objectifs PPRE :</div>
    </div>

    <div class="foot">
      <span>Signature de l’enseignant : .............................</span>
      <span>Signature des responsables légaux : .............................</span>
    </div>`;

  const win = window.open('', '_blank', 'width=900,height=780');
  if (!win) { phUiToast('Autorise les pop-ups pour imprimer ce bilan.', 'warn'); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Bilan Maths 4e — ${_cloudEsc(stuName)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}

window.buildCloudNeedGroups = buildCloudNeedGroups;
window.copyCloudNeedGroupsText = copyCloudNeedGroupsText;
window.printCloudNeedGroupsPdf = printCloudNeedGroupsPdf;
window.printCloudStudentReportPdf = printCloudStudentReportPdf;

/* ==================== RADAR RÉGULARITÉ & PRÉ-REMPLISSAGE BULLETINS PRONOTE (v223) ==================== */
function getCloudNeverConnectedStudents(allRosters, profiles, clsFilter) {
  const syncedCodes = new Set((profiles || []).map(p => String(p.student_code || '').toUpperCase()));
  const out = [];
  const seen = new Set();
  const classesArr = (typeof appState !== 'undefined' && Array.isArray(appState.classes)) ? appState.classes : [];

  Object.keys(allRosters || {}).forEach(cid => {
    const clsObj = classesArr.find(c => c.id === cid);
    const clsCode = clsObj ? inferClassCodeFromName(clsObj.name) : '';
    const roster = allRosters[cid] || {};
    Object.keys(roster).forEach(stName => {
      const code = String(roster[stName] || '').trim().toUpperCase();
      const rowCls = (inferClassCodeFromStudentCode(code) || clsCode || '4E').toUpperCase();
      if (clsFilter && clsFilter !== 'ALL' && rowCls !== clsFilter) return;
      if (code && syncedCodes.has(code)) return;
      const key = `${rowCls}|${stName}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ name: stName, code, cls: rowCls });
    });
  });
  return out.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}

function generateCloudBulletinText(r, tone) {
  const t = tone || 'bienveillant';
  const belts = Number(r.beltsN) || 0;
  const tablesB = Number(r.tablesBeltsN) || 0;
  const ex = Number(r.exPracticed) || 0;
  const boss = Number(r.bossN) || 0;
  const obj = Number(r.objMastered) || 0;
  const xp = Number(r.xp) || 0;
  const streak = Number(r.streak) || 0;
  const bugs = Number(r.bugs) || 0;
  const daysOff = Number(r.daysInactive) || 0;
  const firstBug = (Array.isArray(r.errList) && r.errList[0])
    ? String(r.errList[0].title || r.errList[0].source || '').replace(/\s+/g, ' ').trim().slice(0, 44)
    : '';

  const engScore = belts * 12 + ex * 9 + boss * 10 + Math.min(50, Math.round(xp / 30)) + Math.min(20, streak * 3);

  if (t === 'court') {
    if (engScore >= 85 && daysOff < 10) {
      return `Très bon investissement sur l’espace Maths (${belts} ceinture${belts > 1 ? 's' : ''}, ${ex}/12 exerciseurs). Travail autonome et régulier, félicitations !`;
    }
    if (engScore >= 40) {
      return `Travail sérieux sur la plateforme (${belts} ceinture${belts > 1 ? 's' : ''}, ${ex}/12 exerciseurs).${firstBug ? ` À consolider : ${firstBug}.` : ' Poursuivez vos efforts avec régularité.'}`;
    }
    return `Entraînement encore trop irrégulier sur l’espace Maths (${belts} ceinture${belts > 1 ? 's' : ''}, ${ex}/12 exerciseurs). Un rituel de 5 min/jour aidera à progresser.`;
  }

  if (t === 'factuel') {
    const parts = [];
    if (engScore >= 85) parts.push(`Investissement très régulier et autonome sur la plateforme numérique`);
    else if (engScore >= 40) parts.push(`Implication satisfaisante sur l’espace d’entraînement en ligne`);
    else parts.push(`Fréquentation insuffisante de l’espace d’entraînement numérique`);

    const facts = [];
    if (belts > 0) facts.push(`${belts} ceinture${belts > 1 ? 's' : ''} de calcul validée${belts > 1 ? 's' : ''}${tablesB > 0 ? ` (dont ${tablesB} en tables)` : ''}`);
    if (ex > 0) facts.push(`${ex}/12 exerciseurs travaillés`);
    if (boss > 0) facts.push(`${boss} Boss de chapitre validé${boss > 1 ? 's' : ''}`);
    if (obj > 0) facts.push(`${obj} objectifs auto-évalués acquis`);
    parts[0] += facts.length ? ` (${facts.join(', ')}).` : '.';

    if (daysOff >= 14) {
      parts.push(`Aucune connexion récente (${daysOff} jours) : une reprise régulière des rituels est attendue.`);
    } else if (bugs >= 3 && firstBug) {
      parts.push(`Points à consolider en priorité : ${firstBug} (${bugs} notions en cours de réparation).`);
    } else if (engScore >= 85) {
      parts.push(`Les automatismes sont bien ancrés ; poursuivez sur les défis de synthèse.`);
    } else {
      parts.push(`Poursuivez l’entraînement régulier sur les automatismes et les fiches méthodes.`);
    }
    return parts.join(' ');
  }

  // Ton bienveillant & encourageant (par défaut)
  const sentences = [];
  if (engScore >= 90 && daysOff < 10) {
    sentences.push(`Très belle implication et grande autonomie sur l’espace Maths 4e : ${belts} ceinture${belts > 1 ? 's' : ''} validée${belts > 1 ? 's' : ''} et ${ex}/12 exerciseurs pratiqués${boss > 0 ? ` (${boss} Boss remportés)` : ''}.`);
    sentences.push(firstBug
      ? `Bravo pour cette régularité ; un dernier coup d’œil sur « ${firstBug} » permettra de parfaire encore la maîtrise.`
      : `Continuez dans cette excellente dynamique vers les paliers supérieurs !`);
  } else if (engScore >= 40) {
    sentences.push(`Travail sérieux et encourageant sur l’espace d’entraînement (${belts} ceinture${belts > 1 ? 's' : ''}, ${ex}/12 exerciseurs${streak >= 3 ? `, série de ${streak} jours` : ''}).`);
    if (daysOff >= 14) {
      sentences.push(`Veillez toutefois à reprendre un rythme plus régulier (dernière activité il y a ${daysOff} jours) pour ancrer durablement les notions.`);
    } else if (firstBug) {
      sentences.push(`En ciblant maintenant « ${firstBug} » et en réparant le carnet d’erreurs, les progrès seront encore plus nets.`);
    } else {
      sentences.push(`Poursuivez cet entraînement régulier (5 minutes par jour) pour gagner encore en aisance et en rapidité.`);
    }
  } else {
    sentences.push(`L’espace d’entraînement en ligne reste encore trop peu utilisé à ce stade (${belts} ceinture${belts > 1 ? 's' : ''}, ${ex}/12 exerciseurs).`);
    sentences.push(`Une pratique courte mais régulière (Défi du jour et Ceintures de calcul, 5 min/jour) est vivement conseillée pour reprendre confiance et consolider les bases.`);
  }
  return sentences.join(' ');
}

function copyCloudRegularityReminderList() {
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const rows = _getFilteredCloudDashRowsForGroups();
  const logs = (phCloudLastDashData && Array.isArray(phCloudLastDashData.logs)) ? phCloudLastDashData.logs : [];
  const nowMs = Date.now();
  const enriched = rows.map(r => {
    const p = profiles.find(x => String(x.student_code || '').toUpperCase() === r.code);
    let lastTs = p && p.updated_at ? Date.parse(p.updated_at) : 0;
    if (isNaN(lastTs)) lastTs = 0;
    logs.filter(l => String(l.student_code || '').toUpperCase() === r.code).forEach(l => {
      const ts = l.created_at ? Date.parse(l.created_at) : 0;
      if (!isNaN(ts) && ts > lastTs) lastTs = ts;
    });
    const daysInactive = lastTs > 0 ? Math.max(0, Math.floor((nowMs - lastTs) / 86400000)) : 999;
    return { ...r, daysInactive };
  }).filter(r => r.daysInactive >= 7).sort((a, b) => b.daysInactive - a.daysInactive);

  const neverList = getCloudNeverConnectedStudents(loadCloudRosterCodes(), profiles, phCloudDashClassFilter);
  const clsLbl = phCloudDashClassFilter === 'ALL' ? 'Toutes classes' : `Classe ${phCloudDashClassFilter}`;
  const lines = [`📉 LISTE DE RELANCE — ${clsLbl} (${new Date().toLocaleDateString('fr-FR')})`, ''];
  if (enriched.length) {
    lines.push(`🟠/🔴 Inactifs depuis 7 jours ou plus (${enriched.length}) :`);
    enriched.forEach(m => lines.push(`- ${m.name} (${m.code}) : ${m.daysInactive} j sans activité`));
    lines.push('');
  }
  if (neverList.length) {
    lines.push(`👻 Jamais connectés (${neverList.length}) :`);
    neverList.forEach(m => lines.push(`- ${m.name} (${m.code || 'Code à remettre'})`));
  }
  if (!enriched.length && !neverList.length) lines.push('✅ Aucun élève à relancer.');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lines.join('\n')).then(() => phUiToast('📋 Liste de relance copiée !')).catch(() => {});
  }
}

function copyCloudClassNudgeMessage() {
  const clsLbl = phCloudDashClassFilter === 'ALL' ? '4e' : phCloudDashClassFilter;
  const portalUrl = new URL('eleves.html', window.location.href).href;
  const msg = `Bonjour à toutes et à tous (${clsLbl}),\n\nPetit rappel pour votre entraînement régulier sur l’Espace Maths 4e : pensez à vous connecter avec votre code personnel pour faire le Défi du jour (3 minutes) et avancer sur vos Ceintures de calcul.\n\nLien du portail : ${portalUrl}\n\nBon courage à tous !`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(msg).then(() => phUiToast('💬 Message collectif Pronote copié !')).catch(() => {});
  }
}

function copyCloudIndividualNudge(stuCode, stuName, daysInactive) {
  const portalUrl = new URL('eleves.html', window.location.href).href;
  const first = String(stuName || '').trim().split(/\s+/)[0] || 'Bonjour';
  const codeLine = stuCode ? `Ton code personnel est : ${stuCode}.` : `Demande ton code personnel en classe si tu ne l’as plus.`;
  const msg = daysInactive < 0
    ? `Bonjour ${first},\n\nJe n’ai pas encore vu ta première connexion sur l’Espace Maths 4e. ${codeLine}\nConnecte-toi cette semaine (5 min suffisent pour commencer les Ceintures de calcul et le Défi du jour) :\n${portalUrl}\n\nBon courage !`
    : `Bonjour ${first},\n\nCela fait ${daysInactive} jours que tu ne t’es pas entraîné(e) sur l’Espace Maths 4e. ${codeLine}\nPense à faire au moins un Défi du jour et un passage de Ceinture de calcul cette semaine pour garder le rythme :\n${portalUrl}\n\nBon courage !`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(msg).then(() => phUiToast(`💬 Message de relance copié pour ${stuName} !`)).catch(() => {});
  }
}

function copyCloudSingleBulletin(stuCode, textareaId) {
  const ta = document.getElementById(textareaId);
  const txt = ta ? ta.value.trim() : '';
  if (!txt) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => phUiToast('📋 Appréciation copiée pour Pronote !')).catch(() => {});
  }
}

function _getEnrichedBulletinRows() {
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const logs = (phCloudLastDashData && Array.isArray(phCloudLastDashData.logs)) ? phCloudLastDashData.logs : [];
  const codeToName = {};
  Object.values(loadCloudRosterCodes()).forEach(clsObj => {
    Object.keys(clsObj || {}).forEach(nm => { codeToName[String(clsObj[nm]).toUpperCase()] = nm; });
  });
  const nowMs = Date.now();
  return profiles.map(p => {
    const code = String(p.student_code || '').toUpperCase();
    const cls = String(p.class_code || inferClassCodeFromStudentCode(code) || '4E').toUpperCase();
    const keys = (p.state_json && p.state_json.keys) || {};
    const ex = (p.state_json && p.state_json.ex) || {};
    const beltIds = Object.keys(keys.ph_maths4e_belts_v1 || {});
    const beltsN = beltIds.length;
    const tablesBeltsN = beltIds.filter(bid => String(bid).startsWith('tables_')).length;
    const bossN = Object.keys((keys.ph_maths4e_boss_v1 && keys.ph_maths4e_boss_v1.beaten) || {}).length;
    const objMastered = Object.values(keys.ph_maths4e_student_objectifs_v1 || {}).filter(v => Number(v) === 2).length;
    let exPracticed = 0, xp = 0;
    Object.keys(ex).forEach(exId => {
      const v = ex[exId];
      if (!v || typeof v !== 'object') return;
      const xVal = Number(v.xp) || 0, bVal = Number(v.bestScore) || 0;
      xp += xVal;
      if (PH_CORE_12_EX_SET.has(exId) && (xVal > 0 || bVal > 0)) exPracticed++;
    });
    const streak = (keys.ph_maths4e_daily_streak_v1 && keys.ph_maths4e_daily_streak_v1.streak) || 0;
    const errList = Array.isArray(keys.ph_maths4e_error_notebook_v1) ? keys.ph_maths4e_error_notebook_v1 : [];
    let lastTs = p.updated_at ? Date.parse(p.updated_at) : 0;
    if (isNaN(lastTs)) lastTs = 0;
    logs.filter(l => String(l.student_code || '').toUpperCase() === code).forEach(l => {
      const ts = l.created_at ? Date.parse(l.created_at) : 0;
      if (!isNaN(ts) && ts > lastTs) lastTs = ts;
    });
    const daysInactive = lastTs > 0 ? Math.max(0, Math.floor((nowMs - lastTs) / 86400000)) : 999;
    return {
      code, name: codeToName[code] || `(${code})`, cls,
      beltsN, tablesBeltsN, exPracticed, bossN, objMastered, xp, streak,
      bugs: errList.length, errList, daysInactive
    };
  }).filter(r => phCloudDashClassFilter === 'ALL' || r.cls === phCloudDashClassFilter)
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}

function copyAllCloudBulletinsText() {
  const rows = _getEnrichedBulletinRows();
  if (!rows.length) return;
  const lines = rows.map(r => {
    const dk = `${r.code}|${phCloudBulletinTone}`;
    const txt = phCloudBulletinDrafts[dk] !== undefined ? phCloudBulletinDrafts[dk] : generateCloudBulletinText(r, phCloudBulletinTone);
    return `${r.name} (${r.cls}) :\n${txt}`;
  });
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(lines.join('\n\n')).then(() => phUiToast(`📋 ${rows.length} appréciations copiées !`)).catch(() => {});
  }
}

function exportCloudBulletinsCsv() {
  const rows = _getEnrichedBulletinRows();
  if (!rows.length) { phUiToast('Aucun élève à exporter.', 'warn'); return; }
  const escCsv = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const hdr = ['Élève', 'Classe', 'Code', 'Ceintures', 'Exerciseurs (/12)', 'Boss (/19)', 'Objectifs', 'XP', 'Jours inactifs', 'Appréciation Pronote'];
  const lines = [hdr.map(escCsv).join(';')];
  rows.forEach(r => {
    const dk = `${r.code}|${phCloudBulletinTone}`;
    const txt = phCloudBulletinDrafts[dk] !== undefined ? phCloudBulletinDrafts[dk] : generateCloudBulletinText(r, phCloudBulletinTone);
    lines.push([r.name, r.cls, r.code, r.beltsN, r.exPracticed, r.bossN, r.objMastered, r.xp, r.daysInactive, txt].map(escCsv).join(';'));
  });
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  const tag = phCloudDashClassFilter === 'ALL' ? 'toutes_classes' : phCloudDashClassFilter;
  a.href = URL.createObjectURL(blob);
  a.download = `bulletins_pronote_maths4e_${tag}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
  phUiToast(`📥 Export CSV Bulletins téléchargé (${rows.length} élèves).`);
}

window.getCloudNeverConnectedStudents = getCloudNeverConnectedStudents;
window.generateCloudBulletinText = generateCloudBulletinText;
window.copyCloudRegularityReminderList = copyCloudRegularityReminderList;
window.copyCloudClassNudgeMessage = copyCloudClassNudgeMessage;
window.copyCloudIndividualNudge = copyCloudIndividualNudge;
window.copyCloudSingleBulletin = copyCloudSingleBulletin;
window.copyAllCloudBulletinsText = copyAllCloudBulletinsText;
window.exportCloudBulletinsCsv = exportCloudBulletinsCsv;

/* ==================== 🏆 DÉFI INTER-CLASSES AU TBI (ÉQUITABLE PAR MOYENNE/ÉLÈVE — v224) ==================== */
const PH_INTERCLASS_CFG_KEY = 'ph_maths4e_interclass_cfg_v1';
const phInterClassState = {
  metric: 'global',   // 'global' | 'belts' | 'week_act' | 'active_pct'
  cleanMode: false,
  celebrating: false,
  loading: false
};

function loadInterClassConfig() {
  try {
    const raw = localStorage.getItem(PH_INTERCLASS_CFG_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') {
        return {
          title: String(p.title || 'Coupe Inter-Classes Maths 4e').slice(0, 90),
          reward: String(p.reward || 'Séance Jeux Maths / Défi Escape Game pour la classe gagnante').slice(0, 120)
        };
      }
    }
  } catch (e) {}
  return {
    title: 'Coupe Inter-Classes Maths 4e',
    reward: 'Séance Jeux Maths / Défi Escape Game pour la classe gagnante'
  };
}

function saveInterClassConfig(patch) {
  const cur = loadInterClassConfig();
  const next = {
    title: String((patch && patch.title !== undefined ? patch.title : cur.title) || '').trim().slice(0, 90) || 'Coupe Inter-Classes Maths 4e',
    reward: String((patch && patch.reward !== undefined ? patch.reward : cur.reward) || '').trim().slice(0, 120) || 'Séance Jeux Maths / Défi Escape Game pour la classe gagnante'
  };
  try { localStorage.setItem(PH_INTERCLASS_CFG_KEY, JSON.stringify(next)); } catch (e) {}
  return next;
}

function buildInterClassStandings() {
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const logs = (phCloudLastDashData && Array.isArray(phCloudLastDashData.logs)) ? phCloudLastDashData.logs : [];
  const classesArr = (typeof appState !== 'undefined' && Array.isArray(appState.classes)) ? appState.classes : [];
  const allRosters = loadCloudRosterCodes();
  const nowMs = Date.now();
  const weekMs = 7 * 86400000;

  // Mappe chaque code de classe -> infos d'effectif réel & nom complet
  const byCls = {};
  const ensureCls = (rawCode, displayName, headcount) => {
    const code = String(rawCode || '4E').trim().toUpperCase();
    if (!byCls[code]) {
      byCls[code] = {
        code,
        label: displayName || code,
        declaredSize: Number(headcount) || 0,
        rosterSize: 0,
        syncedCount: 0,
        active7Count: 0,
        totalBelts: 0,
        totalTablesBelts: 0,
        totalXp: 0,
        totalBoss: 0,
        totalExSlots: 0,
        weekActivities: 0,
        weekBelts: 0,
        source: profiles.length ? 'cloud' : 'local'
      };
    } else {
      if (displayName && byCls[code].label === code) byCls[code].label = displayName;
      if (headcount && headcount > byCls[code].declaredSize) byCls[code].declaredSize = headcount;
    }
    return byCls[code];
  };

  classesArr.forEach(c => {
    const code = inferClassCodeFromName(c.name);
    const stLen = Array.isArray(c.students) ? c.students.length : 0;
    const entry = ensureCls(code, c.name, stLen);
    const rObj = allRosters[c.id] || {};
    entry.rosterSize = Math.max(entry.rosterSize, Object.keys(rObj).length);
  });

  if (profiles.length > 0) {
    // Pré-indexation des logs par élève
    const logsByStu = {};
    logs.forEach(l => {
      const sc = String(l.student_code || '').toUpperCase();
      if (!sc) return;
      if (!logsByStu[sc]) logsByStu[sc] = [];
      logsByStu[sc].push(l);
    });

    profiles.forEach(p => {
      const sc = String(p.student_code || '').toUpperCase();
      const clsCode = String(p.class_code || inferClassCodeFromStudentCode(sc) || '4E').toUpperCase();
      const entry = ensureCls(clsCode, null, 0);
      entry.syncedCount++;

      const keys = (p.state_json && p.state_json.keys) || {};
      const ex = (p.state_json && p.state_json.ex) || {};
      const beltIds = Object.keys(keys.ph_maths4e_belts_v1 || {});
      entry.totalBelts += beltIds.length;
      entry.totalTablesBelts += beltIds.filter(b => String(b).startsWith('tables_')).length;
      entry.totalBoss += Object.keys((keys.ph_maths4e_boss_v1 && keys.ph_maths4e_boss_v1.beaten) || {}).length;

      Object.keys(ex).forEach(exId => {
        const v = ex[exId];
        if (!v || typeof v !== 'object') return;
        const xVal = Number(v.xp) || 0;
        const bVal = Number(v.bestScore) || 0;
        entry.totalXp += xVal;
        if (PH_CORE_12_EX_SET.has(exId) && (xVal > 0 || bVal > 0)) entry.totalExSlots++;
      });

      let lastTs = p.updated_at ? Date.parse(p.updated_at) : 0;
      if (isNaN(lastTs)) lastTs = 0;
      const stuLogs = logsByStu[sc] || [];
      stuLogs.forEach(l => {
        const ts = l.created_at ? Date.parse(l.created_at) : 0;
        if (!isNaN(ts) && ts > 0) {
          if (ts > lastTs) lastTs = ts;
          if ((nowMs - ts) <= weekMs) {
            entry.weekActivities++;
            if (String(l.activity_type || '') === 'CEINTURE') entry.weekBelts++;
          }
        }
      });
      if (lastTs > 0 && (nowMs - lastTs) <= weekMs) entry.active7Count++;
    });
  } else {
    // Repli 100 % hors-ligne : lire les ceintures locales du tracker par classe
    let tracker = {};
    try {
      const raw = localStorage.getItem('ph_maths4e_belts_tracker_v1');
      if (raw) tracker = JSON.parse(raw) || {};
    } catch (e) {}
    const allBelts = (window.PH_BELT_LEVELS && window.PH_BELT_LEVELS.getAllBelts) ? window.PH_BELT_LEVELS.getAllBelts() : [];
    const beltIdSet = new Set(allBelts.map(b => b.id));
    classesArr.forEach(c => {
      const code = inferClassCodeFromName(c.name);
      const entry = ensureCls(code, c.name, Array.isArray(c.students) ? c.students.length : 0);
      const cmap = tracker[c.id] || {};
      (c.students || []).forEach(st => {
        const m = cmap[st] || {};
        let cnt = 0;
        Object.keys(m).forEach(k => {
          if (m[k] && (!beltIdSet.size || beltIdSet.has(k))) cnt++;
        });
        if (cnt > 0) {
          entry.syncedCount++;
          entry.totalBelts += cnt;
          entry.totalXp += cnt * 40;
        }
      });
    });
  }

  const palette = [
    { accent: '#2563eb', bg: '#eff6ff', border: '#93c5fd', grad: 'linear-gradient(90deg, #2563eb, #60a5fa)' },
    { accent: '#7c3aed', bg: '#f5f3ff', border: '#c4b5fd', grad: 'linear-gradient(90deg, #7c3aed, #a78bfa)' },
    { accent: '#059669', bg: '#ecfdf5', border: '#6ee7b7', grad: 'linear-gradient(90deg, #059669, #34d399)' },
    { accent: '#d97706', bg: '#fffbeb', border: '#fcd34d', grad: 'linear-gradient(90deg, #d97706, #fbbf24)' },
    { accent: '#db2777', bg: '#fdf2f8', border: '#f9a8d4', grad: 'linear-gradient(90deg, #db2777, #f472b6)' },
    { accent: '#0891b2', bg: '#ecfeff', border: '#67e8f9', grad: 'linear-gradient(90deg, #0891b2, #22d3ee)' }
  ];

  const list = Object.values(byCls)
    .filter(e => e.declaredSize > 0 || e.syncedCount > 0)
    .map((e, idx) => {
      const denom = Math.max(1, e.declaredSize || e.rosterSize || e.syncedCount);
      const beltsPerStu = e.totalBelts / denom;
      const xpPerStu = e.totalXp / denom;
      const weekActPerStu = e.weekActivities / denom;
      const activePct = Math.min(100, Math.round((e.active7Count / denom) * 100));
      // Indice Global équitable (sur moyenne/élève) : valorise ceintures, XP, sprint 7j et mobilisation
      const globalScore = Math.round(
        (beltsPerStu * 25) +
        (xpPerStu * 0.12) +
        (weekActPerStu * 15) +
        (activePct * 0.6)
      );
      return {
        ...e,
        denom,
        beltsPerStu,
        xpPerStu,
        weekActPerStu,
        activePct,
        globalScore,
        pal: palette[idx % palette.length]
      };
    });

  const metricKey = phInterClassState.metric || 'global';
  const getVal = (item) => {
    if (metricKey === 'belts') return item.beltsPerStu;
    if (metricKey === 'week_act') return item.weekActPerStu;
    if (metricKey === 'active_pct') return item.activePct;
    return item.globalScore;
  };

  list.sort((a, b) => getVal(b) - getVal(a) || b.totalBelts - a.totalBelts || b.totalXp - a.totalXp);
  const maxVal = list.length ? Math.max(1, getVal(list[0])) : 1;
  return { list, maxVal, metricKey, getVal, hasCloud: profiles.length > 0 };
}

function formatInterClassVal(val, metricKey) {
  if (metricKey === 'belts') return `${Number(val).toFixed(2).replace('.', ',')} ceint./él.`;
  if (metricKey === 'week_act') return `${Number(val).toFixed(1).replace('.', ',')} act./él.`;
  if (metricKey === 'active_pct') return `${Math.round(val)} % actifs`;
  return `${Math.round(val)} pts/él.`;
}

async function openInterClassChallengeTbi(autoRefresh) {
  let ov = document.getElementById('interClassTbiOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'interClassTbiOverlay';
    ov.className = 'flash-overlay';
    ov.style.zIndex = '485';
    document.body.appendChild(ov);
  }
  phInterClassState.celebrating = false;
  ov.classList.add('open');
  renderInterClassChallengeTbi();

  const sec = getTeacherSecret();
  if ((autoRefresh || !phCloudLastDashData) && isCloudConfigured() && sec && navigator.onLine) {
    phInterClassState.loading = true;
    renderInterClassChallengeTbi();
    try {
      const res = await dispatchCloudAction('teacher_dashboard', { p_teacher_secret: sec }, sec);
      phCloudLastDashData = res || { profiles: [], logs: [] };
    } catch (e) {}
    phInterClassState.loading = false;
    renderInterClassChallengeTbi();
  }
}

function closeInterClassChallengeTbi() {
  const ov = document.getElementById('interClassTbiOverlay');
  if (ov) ov.classList.remove('open');
}

function celebrateInterClassLeader() {
  phInterClassState.celebrating = !phInterClassState.celebrating;
  if (phInterClassState.celebrating && typeof playPickerWinner === 'function') {
    try { playPickerWinner(); } catch (e) {}
  }
  renderInterClassChallengeTbi();
}

function renderInterClassChallengeTbi() {
  const ov = document.getElementById('interClassTbiOverlay');
  if (!ov) return;
  const cfg = loadInterClassConfig();
  const { list, maxVal, metricKey, getVal, hasCloud } = buildInterClassStandings();

  const metricsMeta = [
    { id: 'global',     label: '⭐ Indice Global (/él.)',     sub: 'Score équitable combinant ceintures, XP, sprint 7 j et taux de mobilisation' },
    { id: 'belts',      label: '🥋 Ceintures / élève',        sub: 'Moyenne de ceintures validées (45 paliers dont Tables 2–10) par élève de la classe' },
    { id: 'week_act',   label: '⚡ Sprint 7 jours / élève',   sub: 'Moyenne d’activités réussies ces 7 derniers jours par élève (compteur glissant !)' },
    { id: 'active_pct', label: '🔥 Mobilisation 7 j (%)',     sub: 'Pourcentage d’élèves de la classe ayant travaillé au moins une fois cette semaine' }
  ];
  const curM = metricsMeta.find(m => m.id === metricKey) || metricsMeta[0];
  const leader = list[0] || null;
  const leaderVal = leader ? getVal(leader) : 0;

  const medals = ['🥇', '🥈', '🥉'];
  const podiumOrder = list.length >= 3 ? [list[1], list[0], list[2]] : (list.length === 2 ? [list[1], list[0]] : list.slice(0, 1));
  const podiumRankIdx = (item) => list.indexOf(item);

  ov.innerHTML = `
    <header class="flash-topbar" style="border-bottom:4px solid #f59e0b;">
      <div class="flash-topbar-title" style="flex-wrap:wrap; gap:10px;">
        <span>🏆 <strong>${_cloudEsc(cfg.title)}</strong></span>
        <span style="font-size:0.74rem; padding:3px 10px; border-radius:999px; background:rgba(255,255,255,0.16); font-weight:800;">
          ${phInterClassState.loading ? '⏳ Synchro Cloud…' : (hasCloud ? '☁️ Données Cloud en direct' : '💾 Mode local (hors-ligne)')}
        </span>
      </div>
      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
        <button type="button" class="btn btn-success" style="font-size:0.78rem;" onclick="openInterClassChallengeTbi(true)">🔄 Actualiser</button>
        <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="celebrateInterClassLeader()">${phInterClassState.celebrating ? '✨ Stop fête' : '🎉 Célébrer #1'}</button>
        <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="phInterClassState.cleanMode=!phInterClassState.cleanMode; renderInterClassChallengeTbi();">${phInterClassState.cleanMode ? '⚙️ Afficher réglages' : '📺 Projection pure'}</button>
        <button type="button" class="btn btn-primary" style="font-size:0.78rem;" onclick="printInterClassRankingPdf()">🖨️ Affiche A4</button>
        <button type="button" class="btn btn-pdf" onclick="closeInterClassChallengeTbi()">✕ Fermer</button>
      </div>
    </header>

    <div class="flash-body" style="padding:18px 24px 30px; width:100%; overflow:auto;">
      <div style="width:100%; max-width:1120px; display:flex; flex-direction:column; gap:16px;">

        <!-- Bandeau Récompense & Sélecteur de critère équitable -->
        <div style="background:var(--bg-card, #ffffff); border:2px solid #f59e0b; border-radius:18px; padding:14px 18px; box-shadow:0 12px 30px rgba(0,0,0,0.2); display:flex; flex-direction:column; gap:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
              <div style="font-size:0.76rem; font-weight:900; text-transform:uppercase; letter-spacing:0.06em; color:#b45309;">🎁 Récompense du Défi Inter-Classes • 100 % équitable (moyenne par élève)</div>
              <div style="font-size:1.25rem; font-weight:900; color:var(--text-main, #0f172a); margin-top:2px;">${_cloudEsc(cfg.reward)}</div>
            </div>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${metricsMeta.map(m => `
                <button type="button" class="btn ${m.id === metricKey ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.78rem; font-weight:900;" onclick="phInterClassState.metric='${m.id}'; renderInterClassChallengeTbi();">${m.label}</button>
              `).join('')}
            </div>
          </div>
          <div style="font-size:0.8rem; font-weight:700; color:var(--text-muted, #475569);">⚖️ <strong>Règle d’équité :</strong> ${curM.sub} — ainsi une classe de 20 élèves lutte à armes égales contre une classe de 28 élèves !</div>

          ${!phInterClassState.cleanMode ? `
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; padding-top:8px; border-top:1px dashed #cbd5e1;">
              <input type="text" class="hub-input" style="flex:1; min-width:200px; padding:5px 9px; font-size:0.8rem;" value="${_cloudEsc(cfg.title)}" placeholder="Titre du défi" onchange="saveInterClassConfig({ title: this.value }); renderInterClassChallengeTbi();">
              <input type="text" class="hub-input" style="flex:1.4; min-width:230px; padding:5px 9px; font-size:0.8rem;" value="${_cloudEsc(cfg.reward)}" placeholder="Récompense de la classe gagnante" onchange="saveInterClassConfig({ reward: this.value }); renderInterClassChallengeTbi();">
            </div>` : ''}
        </div>

        ${phInterClassState.celebrating && leader ? `
          <div style="background:linear-gradient(135deg, #fef08a 0%, #fbbf24 50%, #f59e0b 100%); color:#451a03; border:3px solid #ffffff; border-radius:18px; padding:16px 20px; text-align:center; box-shadow:0 14px 36px rgba(245,158,11,0.45);">
            <div style="font-size:2rem; line-height:1.1;">🎉 🏆 🥇 🏆 🎉</div>
            <div style="font-size:1.55rem; font-weight:900; margin-top:4px;">BRAVO À LA CLASSE ${_cloudEsc(leader.label)} EN TÊTE DU CLASSEMENT !</div>
            <div style="font-size:0.96rem; font-weight:800; margin-top:2px;">Score : ${formatInterClassVal(leaderVal, metricKey)} • ${leader.active7Count}/${leader.denom} élèves mobilisés cette semaine !</div>
          </div>` : ''}

        ${list.length ? `
          <!-- Podium Olympique (Top 3) -->
          ${list.length >= 2 ? `
            <div style="display:grid; grid-template-columns:repeat(${podiumOrder.length}, minmax(180px, 1fr)); gap:14px; align-items:end; padding:6px 0;">
              ${podiumOrder.map(item => {
                const rank = podiumRankIdx(item);
                const val = getVal(item);
                const isFirst = rank === 0;
                const minH = isFirst ? '196px' : (rank === 1 ? '168px' : '150px');
                const borderCol = isFirst ? '#f59e0b' : (rank === 1 ? '#94a3b8' : '#d97706');
                const bgCol = isFirst ? 'linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%)' : 'var(--bg-card, #ffffff)';
                return `
                  <div style="background:${bgCol}; border:${isFirst ? '3px' : '2px'} solid ${borderCol}; border-radius:18px; padding:16px 14px; min-height:${minH}; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; text-align:center; box-shadow:${isFirst ? '0 14px 34px rgba(245,158,11,0.32)' : '0 8px 20px rgba(0,0,0,0.14)'};">
                    <div style="font-size:${isFirst ? '2.5rem' : '2rem'}; line-height:1;">${medals[rank] || '🏅'}</div>
                    <div style="font-size:${isFirst ? '1.5rem' : '1.25rem'}; font-weight:900; color:#0f172a;">${_cloudEsc(item.label)}</div>
                    <div style="font-size:${isFirst ? '1.3rem' : '1.08rem'}; font-weight:900; color:${item.pal.accent}; background:#ffffff; border:1.5px solid ${item.pal.border}; padding:3px 12px; border-radius:999px;">${formatInterClassVal(val, metricKey)}</div>
                    <div style="font-size:0.78rem; font-weight:800; color:#475569;">Base équitable : ${item.denom} él. • 🔥 ${item.activePct} % actifs (7 j)</div>
                  </div>`;
              }).join('')}
            </div>` : ''}

          <!-- Course horizontale détaillée (toutes les classes) -->
          <div style="background:var(--bg-card, #ffffff); border:1.5px solid var(--border-color, #cbd5e1); border-radius:18px; padding:16px 20px; display:flex; flex-direction:column; gap:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
              <strong style="font-size:1.02rem; color:var(--text-main, #0f172a);">🏁 Classement détaillé en direct (${list.length} classe${list.length > 1 ? 's' : ''})</strong>
              <span style="font-size:0.78rem; font-weight:800; color:#64748b;">🔒 100 % collectif &amp; anonyme — aucun nom d’élève affiché au TBI</span>
            </div>
            ${list.map((item, rank) => {
              const val = getVal(item);
              const barPct = Math.max(8, Math.round((val / maxVal) * 100));
              const diff = leaderVal - val;
              const gapLabel = rank === 0
                ? '🏆 En tête du défi !'
                : (metricKey === 'belts' ? `Écart : −${diff.toFixed(2).replace('.', ',')} ceint./él.`
                  : (metricKey === 'week_act' ? `Écart : −${diff.toFixed(1).replace('.', ',')} act./él.`
                    : (metricKey === 'active_pct' ? `Écart : −${Math.round(diff)} pts`
                      : `Écart : −${Math.round(diff)} pts/él.`)));
              return `
                <div style="border:1.5px solid ${item.pal.border}; background:${item.pal.bg}; border-radius:14px; padding:11px 14px; display:flex; flex-direction:column; gap:7px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                    <div style="display:flex; align-items:center; gap:9px;">
                      <span style="font-size:1.35rem; font-weight:900;">${medals[rank] || `#${rank + 1}`}</span>
                      <strong style="font-size:1.18rem; color:#0f172a;">${_cloudEsc(item.label)}</strong>
                      <span style="font-size:0.75rem; font-weight:800; background:#ffffff; border:1px solid ${item.pal.border}; color:#334155; padding:2px 8px; border-radius:999px;">👥 ${item.denom} él. (${item.syncedCount} sync)</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                      <span style="font-size:0.8rem; font-weight:800; color:${rank === 0 ? '#15803d' : '#64748b'};">${gapLabel}</span>
                      <span style="font-size:1.15rem; font-weight:900; color:${item.pal.accent};">${formatInterClassVal(val, metricKey)}</span>
                    </div>
                  </div>
                  <div style="height:20px; background:rgba(255,255,255,0.85); border:1px solid ${item.pal.border}; border-radius:999px; overflow:hidden;">
                    <div style="height:100%; width:${barPct}%; background:${item.pal.grad}; border-radius:999px; transition:width 0.45s cubic-bezier(0.22,1,0.36,1);"></div>
                  </div>
                  <div style="display:flex; flex-wrap:wrap; gap:10px; font-size:0.79rem; font-weight:800; color:#334155;">
                    <span>🥋 ${item.totalBelts} ceintures (${item.beltsPerStu.toFixed(2).replace('.', ',')}/él.)</span>
                    <span>⚡ ${item.weekActivities} activités cette semaine (${item.weekActPerStu.toFixed(1).replace('.', ',')}/él.)</span>
                    <span>🔥 ${item.active7Count}/${item.denom} actifs 7 j (${item.activePct} %)</span>
                    <span>👑 ${item.totalBoss} Boss • ⭐ ${Math.round(item.xpPerStu)} XP/él.</span>
                  </div>
                </div>`;
            }).join('')}
          </div>
        ` : `
          <div style="background:var(--bg-card, #ffffff); border-radius:16px; padding:28px 20px; text-align:center; color:#475569; font-weight:800;">
            Aucune classe détectée pour le moment. Ajoute tes classes dans <strong>⚙️ Réglages → Classes &amp; Élèves</strong> ou clique sur <strong>🔄 Actualiser</strong> pour charger les données Cloud.
          </div>`}
      </div>
    </div>`;
}

function printInterClassRankingPdf() {
  const cfg = loadInterClassConfig();
  const { list, maxVal, metricKey, getVal } = buildInterClassStandings();
  if (!list.length) { phUiToast('Aucune classe à imprimer.', 'warn'); return; }
  const today = new Date().toLocaleDateString('fr-FR');
  const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;
  const medals = ['🥇', '🥈', '🥉'];
  const metricNames = {
    global: 'Indice Global équitable (pts/élève)',
    belts: 'Moyenne de Ceintures validées par élève',
    week_act: 'Sprint 7 derniers jours (activités/élève)',
    active_pct: 'Taux de mobilisation 7 jours (%)'
  };
  const css = `
    @page { size: A4 portrait; margin: 12mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #f59e0b; padding-bottom: 10px; margin-bottom: 14px; }
    .hdr h1 { margin: 0; font-size: 18pt; color: #1e3a8a; }
    .rew { background: #fffbeb; border: 2px solid #f59e0b; border-radius: 12px; padding: 10px 14px; margin-bottom: 14px; font-size: 10.5pt; }
    .row { border: 1.8px solid #cbd5e1; border-radius: 12px; padding: 11px 14px; margin-bottom: 10px; page-break-inside: avoid; }
    .row.first { background: #fffbeb; border-color: #f59e0b; }
    .top { display: flex; justify-content: space-between; align-items: center; font-size: 13pt; font-weight: 900; margin-bottom: 6px; }
    .track { height: 14px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin-bottom: 6px; }
    .fill { height: 100%; border-radius: 999px; }
    .meta { font-size: 9pt; color: #334155; font-weight: 700; display: flex; gap: 12px; flex-wrap: wrap; }
  `;
  const body = `
    <div class="hdr">
      <div>
        <div style="font-size:8.5pt; font-weight:900; color:#b45309; text-transform:uppercase; letter-spacing:0.08em;">Collège Paul Hermann • Mathématiques 4e</div>
        <h1>🏆 ${_cloudEsc(cfg.title)}</h1>
        <div style="font-size:9.5pt; color:#475569; font-weight:700; margin-top:3px;">Critère équitable : ${metricNames[metricKey] || metricNames.global} • Arrêté le ${today}</div>
      </div>
      <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:19mm; width:auto; border-radius:6px; border:1px solid #cbd5e1;">
    </div>
    <div class="rew"><strong>🎁 Récompense à remporter :</strong> ${_cloudEsc(cfg.reward)}</div>
    ${list.map((item, idx) => {
      const val = getVal(item);
      const pct = Math.max(8, Math.round((val / maxVal) * 100));
      return `<div class="row ${idx === 0 ? 'first' : ''}">
        <div class="top">
          <span>${medals[idx] || `#${idx + 1}`} ${_cloudEsc(item.label)} <span style="font-size:9pt; color:#64748b; font-weight:700;">(${item.denom} él.)</span></span>
          <span style="color:${item.pal.accent};">${formatInterClassVal(val, metricKey)}</span>
        </div>
        <div class="track"><div class="fill" style="width:${pct}%; background:${item.pal.accent};"></div></div>
        <div class="meta">
          <span>🥋 ${item.totalBelts} ceintures (${item.beltsPerStu.toFixed(2).replace('.', ',')}/él.)</span>
          <span>⚡ ${item.weekActivities} activités (7 j)</span>
          <span>🔥 ${item.activePct} % actifs</span>
          <span>⭐ ${Math.round(item.xpPerStu)} XP/él.</span>
        </div>
      </div>`;
    }).join('')}
    <div style="margin-top:16px; text-align:center; font-size:8.5pt; color:#64748b; font-weight:700;">
      ⚖️ Classement calculé en moyenne par élève — chaque élève qui progresse fait avancer toute sa classe !
    </div>`;
  const win = window.open('', '_blank', 'width=900,height=780');
  if (!win) { phUiToast('Autorise les pop-ups pour imprimer l’affiche.', 'warn'); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${_cloudEsc(cfg.title)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}

window.openInterClassChallengeTbi = openInterClassChallengeTbi;
window.closeInterClassChallengeTbi = closeInterClassChallengeTbi;
window.renderInterClassChallengeTbi = renderInterClassChallengeTbi;
window.celebrateInterClassLeader = celebrateInterClassLeader;
window.printInterClassRankingPdf = printInterClassRankingPdf;
window.saveInterClassConfig = saveInterClassConfig;

if (typeof window.registerCmdTool === 'function') {
  window.registerCmdTool({
    id: 'tool_interclass_tbi',
    cat: '🏆 Classe',
    icon: '🏆',
    label: 'Défi Inter-Classes au TBI (Podium équitable 4e A vs 4e B…)',
    kw: 'defi inter classes podium coupe classement tbi moyenne ceintures',
    run: () => openInterClassChallengeTbi()
  });
}

/* ==================== 🎯 RELEVÉ DE NOTES DEVOIRS FLASH / MINI-ÉVALS (v225) ==================== */
function _collectAllFlashEvalCatalog(profiles) {
  const byId = {};
  try {
    const rawRules = localStorage.getItem('ph_maths4e_class_access_rules_v1');
    const rules = rawRules ? JSON.parse(rawRules) : {};
    Object.keys(rules || {}).forEach(clsK => {
      const fe = rules[clsK] && rules[clsK].flashEval;
      if (fe && fe.id) {
        byId[fe.id] = {
          id: fe.id,
          title: fe.title || fe.id,
          scale: Number(fe.scale) === 20 ? 20 : 10,
          nbQ: Number(fe.nbQ) || 5,
          active: !!fe.active
        };
      }
    });
  } catch (e) {}

  (profiles || []).forEach(p => {
    const feMap = (p.state_json && p.state_json.keys && p.state_json.keys.ph_maths4e_flash_evals_v1) || {};
    Object.keys(feMap).forEach(evId => {
      const rec = feMap[evId];
      if (!rec || typeof rec !== 'object') return;
      if (!byId[evId]) {
        byId[evId] = {
          id: evId,
          title: rec.title || evId,
          scale: Number(rec.scale) === 20 ? 20 : 10,
          nbQ: Number(rec.total) || 5,
          active: false
        };
      }
    });
  });

  return Object.values(byId).sort((a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0) || b.id.localeCompare(a.id));
}

function _buildFlashEvalGradeRows(evalId, allRosters, profiles) {
  const codeToProf = {};
  (profiles || []).forEach(p => {
    const c = String(p.student_code || '').toUpperCase();
    if (c) codeToProf[c] = p;
  });

  const rowsMap = {};
  const classesArr = (typeof appState !== 'undefined' && Array.isArray(appState.classes)) ? appState.classes : [];

  Object.keys(allRosters || {}).forEach(cid => {
    const clsObj = classesArr.find(c => c.id === cid);
    const clsCodeFallback = clsObj ? inferClassCodeFromName(clsObj.name) : '4E';
    const rObj = allRosters[cid] || {};
    Object.keys(rObj).forEach(stName => {
      const code = String(rObj[stName] || '').trim().toUpperCase();
      const cls = (inferClassCodeFromStudentCode(code) || clsCodeFallback || '4E').toUpperCase();
      if (phCloudDashClassFilter !== 'ALL' && cls !== phCloudDashClassFilter) return;
      const prof = code ? codeToProf[code] : null;
      const feMap = (prof && prof.state_json && prof.state_json.keys && prof.state_json.keys.ph_maths4e_flash_evals_v1) || {};
      const rec = feMap[evalId] || null;
      const key = code || `${cls}|${stName}`;
      rowsMap[key] = { name: stName, code: code || '—', cls, rec };
    });
  });

  const codeToName = {};
  Object.values(allRosters || {}).forEach(rObj => {
    Object.keys(rObj || {}).forEach(nm => { codeToName[String(rObj[nm]).toUpperCase()] = nm; });
  });
  (profiles || []).forEach(p => {
    const code = String(p.student_code || '').toUpperCase();
    const cls = String(p.class_code || inferClassCodeFromStudentCode(code) || '4E').toUpperCase();
    if (phCloudDashClassFilter !== 'ALL' && cls !== phCloudDashClassFilter) return;
    const feMap = (p.state_json && p.state_json.keys && p.state_json.keys.ph_maths4e_flash_evals_v1) || {};
    const rec = feMap[evalId] || null;
    if (!rowsMap[code]) {
      rowsMap[code] = { name: codeToName[code] || `(${code})`, code, cls, rec };
    } else if (rec && !rowsMap[code].rec) {
      rowsMap[code].rec = rec;
    }
  });

  return Object.values(rowsMap).sort((a, b) => {
    if (!!b.rec !== !!a.rec) return b.rec ? 1 : -1;
    if (a.rec && b.rec && b.rec.grade !== a.rec.grade) return b.rec.grade - a.rec.grade;
    return a.name.localeCompare(b.name, 'fr');
  });
}

function renderCloudFlashEvalGradebookHtml(allRosters, profiles) {
  const catalog = _collectAllFlashEvalCatalog(profiles);
  if (!catalog.length) {
    return `
      <div style="background:#eef2ff; border:1.5px solid #a5b4fc; border-left:5px solid #4f46e5; border-radius:13px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <strong style="font-size:0.88rem; color:#312e81;">🎯 Aucune Mini-éval Flash configurée ou rendue pour le moment</strong>
          <div style="font-size:0.75rem; color:#4338ca; font-weight:600;">Active une Mini-éval chronométrée (/10 ou /20) dans « 🔐 Accès Élèves par Classe » pour voir apparaître ici les copies et notes en direct.</div>
        </div>
        <button type="button" class="btn btn-primary" style="font-size:0.78rem;" onclick="document.getElementById('cloudSyncModalOverlay').style.display='none'; window.openClassAccessModal && window.openClassAccessModal();">⚙️ Créer une Mini-éval</button>
      </div>`;
  }

  if (!phCloudSelectedFlashEvalId || !catalog.some(c => c.id === phCloudSelectedFlashEvalId)) {
    phCloudSelectedFlashEvalId = catalog[0].id;
  }
  const curEval = catalog.find(c => c.id === phCloudSelectedFlashEvalId) || catalog[0];
  const gRows = _buildFlashEvalGradeRows(curEval.id, allRosters, profiles);
  const doneRows = gRows.filter(r => !!r.rec);
  const scale = doneRows[0] ? doneRows[0].rec.scale : curEval.scale;
  const pctDone = gRows.length ? Math.round((doneRows.length / gRows.length) * 100) : 0;
  const grades = doneRows.map(r => Number(r.rec.grade) || 0);
  const avgGrade = grades.length ? (grades.reduce((a, b) => a + b, 0) / grades.length) : 0;
  const minGrade = grades.length ? Math.min(...grades) : 0;
  const maxGrade = grades.length ? Math.max(...grades) : 0;
  const aboveHalf = grades.filter(g => g >= scale / 2).length;
  const fmtG = (v) => Number(v).toFixed(1).replace(/\.0$/, '').replace('.', ',');

  return `
    <div style="background:#eef2ff; border:1.5px solid #a5b4fc; border-left:5px solid #4f46e5; border-radius:13px; padding:11px 13px; display:flex; flex-direction:column; gap:9px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <strong style="font-size:0.88rem; color:#312e81;">🎯 Relevé de Notes — Devoirs Flash / Mini-évals</strong>
          <select class="hub-select" style="padding:4px 8px; font-size:0.77rem; font-weight:800; max-width:280px;" onchange="phCloudSelectedFlashEvalId=this.value; renderCloudSyncModalBody();">
            ${catalog.map(c => `<option value="${_cloudEsc(c.id)}" ${c.id === curEval.id ? 'selected' : ''}>${c.active ? '🟢 ' : ''}${_cloudEsc(c.title)} (${_cloudEsc(c.id)})</option>`).join('')}
          </select>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="document.getElementById('cloudSyncModalOverlay').style.display='none'; window.openClassAccessModal && window.openClassAccessModal();">⚙️ Configurer</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.74rem;" onclick="exportCloudFlashEvalCsv('${_cloudEsc(curEval.id)}')">📥 CSV Pronote</button>
          <button type="button" class="btn btn-primary" style="padding:4px 9px; font-size:0.74rem;" onclick="printCloudFlashEvalPdf('${_cloudEsc(curEval.id)}')">🖨️ Relevé PDF</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(135px, 1fr)); gap:7px;">
        <div style="background:#ffffff; border:1px solid #c7d2fe; border-radius:9px; padding:7px; text-align:center;">
          <div style="font-size:0.7rem; font-weight:800; color:#4338ca;">📨 Copies rendues</div>
          <div style="font-size:1.05rem; font-weight:900; color:#1e1b4b;">${doneRows.length} / ${gRows.length} (${pctDone} %)</div>
        </div>
        <div style="background:#ffffff; border:1px solid #c7d2fe; border-radius:9px; padding:7px; text-align:center;">
          <div style="font-size:0.7rem; font-weight:800; color:#4338ca;">📊 Moyenne classe</div>
          <div style="font-size:1.05rem; font-weight:900; color:#2563eb;">${grades.length ? `${fmtG(avgGrade)} / ${scale}` : '—'}</div>
        </div>
        <div style="background:#ffffff; border:1px solid #c7d2fe; border-radius:9px; padding:7px; text-align:center;">
          <div style="font-size:0.7rem; font-weight:800; color:#4338ca;">↕️ Min / Max</div>
          <div style="font-size:1.05rem; font-weight:900; color:#334155;">${grades.length ? `${fmtG(minGrade)} – ${fmtG(maxGrade)}` : '—'}</div>
        </div>
        <div style="background:#f0fdf4; border:1px solid #86efac; border-radius:9px; padding:7px; text-align:center;">
          <div style="font-size:0.7rem; font-weight:800; color:#166534;">✅ ≥ Moyenne</div>
          <div style="font-size:1.05rem; font-weight:900; color:#15803d;">${grades.length ? `${aboveHalf} / ${doneRows.length}` : '—'}</div>
        </div>
      </div>

      <div style="max-height:220px; overflow:auto; border:1px solid #c7d2fe; border-radius:9px; background:#ffffff;">
        <table style="width:100%; border-collapse:collapse; font-size:0.77rem;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="text-align:left; padding:5px 8px; border-bottom:1px solid #cbd5e1;">Élève</th>
              <th style="text-align:center; padding:5px 5px; border-bottom:1px solid #cbd5e1;">Statut</th>
              <th style="text-align:center; padding:5px 5px; border-bottom:1px solid #cbd5e1;">Score</th>
              <th style="text-align:center; padding:5px 5px; border-bottom:1px solid #cbd5e1;">Note</th>
              <th style="text-align:center; padding:5px 5px; border-bottom:1px solid #cbd5e1;">Temps</th>
              <th style="text-align:center; padding:5px 6px; border-bottom:1px solid #cbd5e1;">Copie</th>
            </tr>
          </thead>
          <tbody>
            ${gRows.map(r => {
              const cEsc = _cloudEsc(r.code).replace(/'/g, "\\'");
              const evEsc = _cloudEsc(curEval.id).replace(/'/g, "\\'");
              if (!r.rec) {
                return `<tr style="border-bottom:1px solid #e2e8f0; background:#f8fafc; color:#64748b;">
                  <td style="padding:5px 8px; font-weight:700;">${_cloudEsc(r.name)} <span style="font-family:monospace; font-size:0.7rem;">(${_cloudEsc(r.code)})</span></td>
                  <td style="text-align:center; font-weight:800;">⬜ Non fait</td>
                  <td style="text-align:center;">—</td>
                  <td style="text-align:center;">—</td>
                  <td style="text-align:center;">—</td>
                  <td style="text-align:center;">—</td>
                </tr>`;
              }
              const okHalf = Number(r.rec.grade) >= (Number(r.rec.scale) / 2);
              const tMin = Math.floor((Number(r.rec.elapsedSec) || 0) / 60);
              const tSec = (Number(r.rec.elapsedSec) || 0) % 60;
              return `<tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:5px 8px; font-weight:800; color:#0f172a;">${_cloudEsc(r.name)} <span style="font-family:monospace; font-size:0.7rem; color:#64748b;">(${_cloudEsc(r.code)})</span></td>
                <td style="text-align:center; font-weight:900; color:#15803d;">✅ Rendu</td>
                <td style="text-align:center; font-weight:800;">${r.rec.score}/${r.rec.total} (${r.rec.pct}%)</td>
                <td style="text-align:center; font-weight:900; font-size:0.84rem; color:${okHalf ? '#15803d' : '#dc2626'};">${fmtG(r.rec.grade)} / ${r.rec.scale}</td>
                <td style="text-align:center; font-family:monospace; color:#475569;">${tMin}:${String(tSec).padStart(2, '0')}</td>
                <td style="text-align:center;">
                  <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.71rem;" data-stuname="${_cloudEsc(r.name)}" onclick="openCloudFlashEvalCopyModal('${cEsc}', '${evEsc}', this.dataset.stuname)">👁️ Copie</button>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function openCloudFlashEvalCopyModal(stuCode, evalId, stuName) {
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const prof = profiles.find(p => String(p.student_code || '').toUpperCase() === String(stuCode || '').toUpperCase());
  const rec = prof && prof.state_json && prof.state_json.keys && prof.state_json.keys.ph_maths4e_flash_evals_v1 && prof.state_json.keys.ph_maths4e_flash_evals_v1[evalId];
  if (!rec) { phUiToast('Copie introuvable.', 'warn'); return; }

  let ov = document.getElementById('cloudFeCopyOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'cloudFeCopyOverlay';
    ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:490; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
    document.body.appendChild(ov);
  }
  const dt = rec.completedAt ? new Date(rec.completedAt).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
  ov.innerHTML = `
    <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:16px; max-width:680px; width:100%; max-height:88vh; overflow:auto; padding:16px 18px; display:flex; flex-direction:column; gap:10px; box-shadow:0 24px 60px rgba(0,0,0,0.45);">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
        <div>
          <strong style="font-size:1.02rem;">📝 Copie de ${_cloudEsc(stuName || stuCode)} — ${_cloudEsc(rec.title || evalId)}</strong>
          <div style="font-size:0.76rem; color:#475569; font-weight:700;">Note : <strong>${String(rec.grade).replace('.', ',')} / ${rec.scale}</strong> (${rec.score}/${rec.total} • ${rec.pct} %) ${dt ? `• Rendu le ${dt}` : ''}</div>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('cloudFeCopyOverlay').style.display='none'">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        ${(rec.details || []).map((d, i) => `
          <div style="background:${d.ok ? '#f0fdf4' : '#fef2f2'}; border:1px solid ${d.ok ? '#86efac' : '#fecaca'}; border-left:4px solid ${d.ok ? '#16a34a' : '#dc2626'}; border-radius:9px; padding:7px 10px; font-size:0.8rem;">
            <div style="font-weight:800;">${d.ok ? '✅' : '❌'} Q${i + 1}. ${_cloudEsc(d.q)}</div>
            <div style="margin-top:2px;">Réponse élève : <strong style="color:${d.ok ? '#15803d' : '#b91c1c'};">${_cloudEsc(d.user)}</strong> ${!d.ok ? ` • Attendu : <strong style="color:#15803d;">${_cloudEsc(d.ans)}</strong>` : ''}</div>
          </div>`).join('') || '<div style="font-size:0.8rem; color:#64748b;">Détail question par question non disponible.</div>'}
      </div>
    </div>`;
  ov.style.display = 'flex';
}

function exportCloudFlashEvalCsv(evalId) {
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const gRows = _buildFlashEvalGradeRows(evalId, loadCloudRosterCodes(), profiles);
  if (!gRows.length) { phUiToast('Aucune donnée à exporter.', 'warn'); return; }
  const escCsv = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const hdr = ['Élève', 'Classe', 'Code', 'Statut', 'Score', 'Total', 'Note', 'Barème', 'Pourcentage', 'Durée (s)', 'Date rendu'];
  const lines = [hdr.map(escCsv).join(';')];
  gRows.forEach(r => {
    if (!r.rec) {
      lines.push([r.name, r.cls, r.code, 'Non fait', '', '', '', '', '', '', ''].map(escCsv).join(';'));
    } else {
      const dt = r.rec.completedAt ? new Date(r.rec.completedAt).toLocaleString('fr-FR') : '';
      lines.push([r.name, r.cls, r.code, 'Rendu', r.rec.score, r.rec.total, String(r.rec.grade).replace('.', ','), r.rec.scale, r.rec.pct + '%', r.rec.elapsedSec || '', dt].map(escCsv).join(';'));
    }
  });
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `notes_minieval_${evalId}_${phCloudDashClassFilter}.csv`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
  phUiToast(`📥 CSV Notes Pronote téléchargé (${gRows.length} élèves).`);
}

function printCloudFlashEvalPdf(evalId) {
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const catalog = _collectAllFlashEvalCatalog(profiles);
  const curEval = catalog.find(c => c.id === evalId) || { id: evalId, title: evalId, scale: 10 };
  const gRows = _buildFlashEvalGradeRows(evalId, loadCloudRosterCodes(), profiles);
  const done = gRows.filter(r => !!r.rec);
  const scale = done[0] ? done[0].rec.scale : curEval.scale;
  const avg = done.length ? (done.reduce((s, r) => s + Number(r.rec.grade || 0), 0) / done.length).toFixed(1).replace('.', ',') : '—';
  const clsLbl = phCloudDashClassFilter === 'ALL' ? 'Toutes classes' : `Classe ${phCloudDashClassFilter}`;
  const today = new Date().toLocaleDateString('fr-FR');
  const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;

  const css = `
    @page { size: A4 portrait; margin: 11mm; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2.5px solid #4f46e5; padding-bottom: 8px; margin-bottom: 11px; }
    .hdr h1 { margin: 0; font-size: 14pt; color: #1e3a8a; }
    .stats { display: flex; gap: 14px; background: #eef2ff; border: 1.5px solid #a5b4fc; border-radius: 9px; padding: 8px 12px; margin-bottom: 12px; font-weight: 800; }
    table { width: 100%; border-collapse: collapse; font-size: 8.6pt; }
    th, td { border: 1px solid #cbd5e1; padding: 4px 7px; }
    th { background: #f1f5f9; text-align: left; }
    .c { text-align: center; }
  `;
  const body = `
    <div class="hdr">
      <div>
        <div style="font-size:8pt; font-weight:900; color:#4f46e5; text-transform:uppercase;">Collège Paul Hermann • Mathématiques 4e</div>
        <h1>🎯 Relevé de Notes — ${_cloudEsc(curEval.title)}</h1>
        <div style="font-size:9pt; color:#475569; font-weight:700;">${_cloudEsc(clsLbl)} • ID : <code>${_cloudEsc(evalId)}</code> • Édité le ${today}</div>
      </div>
      <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:16mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
    </div>
    <div class="stats">
      <span>📨 Copies rendues : ${done.length} / ${gRows.length}</span>
      <span>📊 Moyenne : ${avg} / ${scale}</span>
    </div>
    <table>
      <thead><tr><th>Élève</th><th class="c">Code</th><th class="c">Statut</th><th class="c">Score</th><th class="c">Note /${scale}</th><th class="c">Temps</th></tr></thead>
      <tbody>
        ${gRows.map(r => {
          if (!r.rec) return `<tr><td>${_cloudEsc(r.name)}</td><td class="c">${_cloudEsc(r.code)}</td><td class="c">Non fait</td><td class="c">—</td><td class="c">—</td><td class="c">—</td></tr>`;
          const m = Math.floor((r.rec.elapsedSec || 0) / 60), s = (r.rec.elapsedSec || 0) % 60;
          return `<tr><td><strong>${_cloudEsc(r.name)}</strong></td><td class="c">${_cloudEsc(r.code)}</td><td class="c">Rendu</td><td class="c">${r.rec.score}/${r.rec.total} (${r.rec.pct}%)</td><td class="c"><strong>${String(r.rec.grade).replace('.', ',')} / ${r.rec.scale}</strong></td><td class="c">${m}:${String(s).padStart(2, '0')}</td></tr>`;
        }).join('')}
      </tbody>
    </table>`;
  const win = window.open('', '_blank', 'width=900,height=780');
  if (!win) { phUiToast('Autorise les pop-ups pour imprimer le relevé.', 'warn'); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Relevé Mini-éval — ${_cloudEsc(curEval.title)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
}

window.openCloudFlashEvalCopyModal = openCloudFlashEvalCopyModal;
window.exportCloudFlashEvalCsv = exportCloudFlashEvalCsv;
window.printCloudFlashEvalPdf = printCloudFlashEvalPdf;

/* ==================== 🖨️ FICHES DIFFÉRENCIÉES 3 NIVEAUX (PDF A4 — v240) ==================== */
const DIFF3_BANK = {
  relatifs: {
    label: 'Nombres relatifs (Additions, Soustractions & Signes)',
    n1: [
      { q: 'Calculer avec la méthode des gains (+) et pertes (−) :  A = (−5) + (−3)    ;    B = (−7) + 4', a: 'A = −8 ; B = −3' },
      { q: 'Transformer la soustraction en addition de l’opposé :  C = 6 − (−4) = 6 + (……) = ……', a: 'C = 6 + 4 = 10' },
      { q: 'Appliquer la règle des signes :  D = (−3) × (−5)    ;    E = 4 × (−6)', a: 'D = +15 ; E = −24' },
      { q: 'Attention aux parenthèses ! Calculer :  F = (−4)² = (−4) × (−4) = ……    ;    G = −4² = −(4 × 4) = ……', a: 'F = 16 ; G = −16' }
    ],
    n2: [
      { q: 'Calculer en détaillant :  A = −8 + 13 − 7 + 2    ;    B = −5 − (−9) − 12', a: 'A = 0 ; B = −8' },
      { q: 'Calculer :  C = (−2) × (−3) × (−5)    ;    D = (−36) ÷ (−4)', a: 'C = −30 ; D = 9' },
      { q: 'Priorités opératoires :  E = −3 + 4 × (−5)    ;    F = (−2)² − 3²', a: 'E = −23 ; F = 4 − 9 = −5' },
      { q: 'Trouver le nombre manquant :  (−6) × …… = 42    ;    …… + (−8) = −3', a: '−7 ; +5' }
    ],
    n3: [
      { q: 'Calculer l’expression :  A = −2 × (5 − 8)² − (−3) × (−4) + (−1)⁵', a: 'A = −2×9 − 12 − 1 = −31' },
      { q: 'Programme de calcul : Choisir −4 → Multiplier par −3 → Soustraire 7 → Élever au carré. Quel résultat obtient-on ?', a: '(12 − 7)² = 25' },
      { q: 'Défi : Trouver deux entiers relatifs dont la somme vaut −3 et le produit vaut −28.', a: '−7 et +4' }
    ]
  },
  fractions: {
    label: 'Fractions (Même dénominateur, Produit & Division)',
    n1: [
      { q: 'Mettre au même dénominateur (6) puis calculer :  A = 1/2 + 1/3 = …/6 + …/6 = ……', a: 'A = 3/6 + 2/6 = 5/6' },
      { q: 'Mettre au même dénominateur (12) :  B = 3/4 − 1/6 = …/12 − …/12 = ……', a: 'B = 9/12 − 2/12 = 7/12' },
      { q: 'Multiplier (numérateurs entre eux, dénominateurs entre eux) :  C = 2/5 × 3/7', a: 'C = 6/35' },
      { q: 'Diviser = multiplier par l’inverse :  D = 3/4 ÷ 2/5 = 3/4 × …/… = ……', a: 'D = 3/4 × 5/2 = 15/8' }
    ],
    n2: [
      { q: 'Calculer et simplifier au maximum :  A = 5/6 + 7/12    ;    B = 4/5 − 2/3', a: 'A = 17/12 ; B = 2/15' },
      { q: 'Calculer et simplifier :  C = 9/10 × 5/6    ;    D = 7/8 ÷ 14/16', a: 'C = 3/4 ; D = 1' },
      { q: 'Priorités :  E = 1/2 + 3/4 × 2/3', a: 'E = 1/2 + 1/2 = 1' },
      { q: 'Problème : Un réservoir de 60 L est rempli aux 3/5. Combien de litres contient-il ?', a: '36 L' }
    ],
    n3: [
      { q: 'Calculer et réduire :  A = (2/3 − 1/4) ÷ (5/6 + 1/3)', a: '(5/12) ÷ (7/6) = 5/14' },
      { q: 'Problème de reste : Léo dépense 2/5 de son argent le samedi, puis 1/3 DU RESTE le dimanche. Quelle fraction lui reste-t-il ?', a: 'Il reste 3/5 après samedi ; dimanche il dépense 1/5 ; il lui reste 2/5.' },
      { q: 'Défi : Trouver la fraction qui, ajoutée à 3/8, donne 5/6.', a: '5/6 − 3/8 = 20/24 − 9/24 = 11/24' }
    ]
  },
  pythagore: {
    label: 'Théorème & Réciproque de Pythagore',
    n1: [
      { q: 'Compléter la rédaction : Dans le triangle ABC rectangle en A, l’hypoténuse est [……]. D’après Pythagore : ……² = AB² + AC².', a: '[BC] ; BC² = AB² + AC²' },
      { q: 'ABC est rectangle en A avec AB = 6 cm et AC = 8 cm. Calculer BC² puis BC = √(……) = …… cm.', a: 'BC² = 36 + 64 = 100 → BC = 10 cm' },
      { q: 'DEF est rectangle en D avec DE = 5 cm et EF = 13 cm (hypoténuse). Calculer DF² = EF² − DE², puis DF.', a: 'DF² = 169 − 25 = 144 → DF = 12 cm' }
    ],
    n2: [
      { q: 'RST est rectangle en S avec RS = 9 cm et ST = 12 cm. Calculer RT en rédigeant les 4 étapes.', a: 'RT² = 81 + 144 = 225 → RT = 15 cm' },
      { q: 'MNP est rectangle en M avec NP = 10 cm et MN = 6 cm. Calculer MP.', a: 'MP² = 100 − 36 = 64 → MP = 8 cm' },
      { q: 'Un triangle IJK a pour côtés IJ = 7 cm, JK = 24 cm et IK = 25 cm. Est-il rectangle ? (2 calculs séparés !)', a: 'IK² = 625 ; IJ²+JK² = 49+576 = 625 → Oui, rectangle en J (réciproque).' }
    ],
    n3: [
      { q: 'Une échelle de 5 m est posée à 1,4 m du pied d’un mur vertical. À quelle hauteur atteint-elle le mur ?', a: 'h² = 25 − 1,96 = 23,04 → h = 4,8 m' },
      { q: 'Un téléviseur 16/9 a une diagonale de 100 cm et une hauteur de 49 cm. Quelle est sa largeur (au mm près) ?', a: 'L = √(10000 − 2401) = √7599 ≈ 87,2 cm' },
      { q: 'Défi : Un triangle a pour côtés 9 cm, 12 cm et 16 cm. Est-il rectangle ? Justifier avec le bon théorème.', a: '16² = 256 ≠ 81 + 144 = 225 → Non (contraposée de Pythagore).' }
    ]
  },
  litteral: {
    label: 'Calcul littéral & Équations (1er degré)',
    n1: [
      { q: 'Réduire (regrouper les x ensemble et les nombres ensemble) :  A = 4x + 5 + 2x − 1    ;    B = 7x − 3x + 8', a: 'A = 6x + 4 ; B = 4x + 8' },
      { q: 'Développer avec la flèche :  C = 3(x + 4) = 3×x + 3×4 = ……    ;    D = 5(2x − 3)', a: 'C = 3x + 12 ; D = 10x − 15' },
      { q: 'Résoudre en 2 étapes (balance) :  3x + 5 = 20  →  3x = ……  →  x = ……', a: '3x = 15 → x = 5' }
    ],
    n2: [
      { q: 'Développer et réduire :  A = 4(2x − 3) + 5(x + 2)    ;    B = 7x − (3x − 4)', a: 'A = 13x − 2 ; B = 4x + 4' },
      { q: 'Factoriser :  C = 6x + 18    ;    D = 5x² − 10x', a: 'C = 6(x + 3) ; D = 5x(x − 2)' },
      { q: 'Résoudre les équations :  5x − 4 = 2x + 11    ;    4x + 7 = x − 5', a: 'x = 5 ; x = −4' }
    ],
    n3: [
      { q: 'Développer et réduire :  A = (2x − 3)(x + 4) − 2x²', a: '2x² + 8x − 3x − 12 − 2x² = 5x − 12' },
      { q: 'Mise en équation : Le périmètre d’un rectangle de largeur x et de longueur (x + 5) vaut 38 cm. Trouver x.', a: '2(x + x + 5) = 38 → 4x + 10 = 38 → x = 7 cm' },
      { q: 'Programme de calcul : Montrer que « Choisir x → +3 → ×2 → −6 » donne toujours le double du nombre de départ.', a: '2(x + 3) − 6 = 2x + 6 − 6 = 2x ✓' }
    ]
  },
  puissances: {
    label: 'Puissances de 10 & Écriture scientifique',
    n1: [
      { q: 'Écrire sous forme décimale :  10⁴ = ……    ;    10⁻³ = …… (positif !)    ;    10⁰ = ……', a: '10 000 ; 0,001 ; 1' },
      { q: 'Appliquer les formules :  10³ × 10⁵ = 10^(…+…) = ……    ;    10⁷ ÷ 10² = 10^(…−…) = ……', a: '10⁸ ; 10⁵' },
      { q: 'Écrire en écriture scientifique (1 chiffre avant la virgule) :  4 500 = …… × 10^…', a: '4,5 × 10³' }
    ],
    n2: [
      { q: 'Calculer sous forme 10ⁿ :  A = 10⁻⁴ × 10⁷    ;    B = 10⁵ ÷ 10⁻²    ;    C = (10³)⁴', a: 'A = 10³ ; B = 10⁷ ; C = 10¹²' },
      { q: 'Donner l’écriture scientifique :  D = 320 000    ;    E = 0,0048', a: 'D = 3,2 × 10⁵ ; E = 4,8 × 10⁻³' },
      { q: 'Convertir :  3,5 km = …… m    ;    250 nm = …… m (en puissance de 10)', a: '3,5 × 10³ m ; 2,5 × 10⁻⁷ m' }
    ],
    n3: [
      { q: 'Calculer et donner l’écriture scientifique :  A = (4 × 10⁵ × 3 × 10⁻²) / (6 × 10⁴)', a: '(12 × 10³) / (6 × 10⁴) = 2 × 10⁻¹' },
      { q: 'La lumière parcourt 3 × 10⁵ km/s. Quelle distance parcourt-elle en 500 s (distance Terre-Soleil) ?', a: '1,5 × 10⁸ km' }
    ]
  },
  thales: {
    label: 'Théorème de Thalès & Agrandissement (Ch. 7)',
    n1: [
      { q: 'Compléter : Dans ABC avec M ∈ [AB], N ∈ [AC] et (MN) // (BC), d’après Thalès : AM / …… = AN / …… = MN / …….', a: 'AM/AB = AN/AC = MN/BC' },
      { q: 'Avec AM = 3 cm, AB = 9 cm et AC = 12 cm ((MN) // (BC)), calculer AN = (3 × 12) ÷ 9.', a: 'AN = 4 cm' },
      { q: 'Un carré de côté 4 cm est agrandi de rapport k = 3. Quel est son nouveau côté ? Et sa nouvelle aire ?', a: 'Côté = 12 cm ; Aire = 144 cm² (16 × 3²)' }
    ],
    n2: [
      { q: 'ABC avec M ∈ [AB], N ∈ [AC], (MN) // (BC) : AM = 4 cm, AB = 10 cm, BC = 15 cm. Calculer MN en rédigeant.', a: 'MN = (4 × 15) ÷ 10 = 6 cm' },
      { q: 'Configuration papillon en O avec (AB) // (CD) : OA = 5 cm, OD = 8 cm, AB = 6 cm. Calculer CD.', a: 'CD = (8 × 6) ÷ 5 = 9,6 cm' },
      { q: 'Une maquette est à l’échelle 1/2. Par combien est multipliée son aire ? Et son volume ?', a: 'Aire × 1/4 ; Volume × 1/8' }
    ],
    n3: [
      { q: 'Un bâton vertical de 1,8 m plante une ombre de 2,4 m. Au même instant, un arbre parallèle projette une ombre de 16 m. Hauteur de l’arbre ?', a: 'h = (1,8 × 16) ÷ 2,4 = 12 m' },
      { q: 'Une pyramide de volume 24 cm³ est agrandie de rapport k = 2,5. Quel est son nouveau volume ?', a: '24 × 2,5³ = 24 × 15,625 = 375 cm³' }
    ]
  },
  cosinus: {
    label: 'Cosinus d’un angle aigu (Ch. 11)',
    n1: [
      { q: 'Dans ABC rectangle en A, quel est l’hypoténuse ? Quel est le côté adjacent à l’angle B̂ ? Compléter cos(B̂) = …… / …….', a: 'Hypoténuse [BC], adjacent [AB] ; cos(B̂) = AB / BC' },
      { q: 'ABC rectangle en A avec BC = 10 cm et B̂ = 60°. Calculer AB = 10 × cos(60°).', a: 'AB = 10 × 0,5 = 5 cm' },
      { q: 'DEF rectangle en D avec DE = 6 cm et EF = 12 cm. Calculer cos(Ê) puis la mesure de Ê (Arccos).', a: 'cos(Ê) = 0,5 → Ê = 60°' }
    ],
    n2: [
      { q: 'RST rectangle en R avec ST = 8 cm et Ŝ = 35°. Calculer RS au dixième près.', a: 'RS = 8 × cos(35°) ≈ 6,6 cm' },
      { q: 'MNP rectangle en M avec MN = 7 cm et N̂ = 40°. Calculer l’hypoténuse NP = MN ÷ cos(40°) au dixième près.', a: 'NP ≈ 9,1 cm' },
      { q: 'IJK rectangle en I avec IJ = 5 cm et JK = 9 cm. Calculer la mesure de Ĵ au degré près.', a: 'arccos(5/9) ≈ 56°' }
    ],
    n3: [
      { q: 'Une rampe d’accès longue de 6 m fait un angle de 12° avec le sol horizontal. Quelle longueur au sol occupe-t-elle (au cm près) ?', a: '6 × cos(12°) ≈ 5,87 m' },
      { q: 'Défi : Expliquer pourquoi aucun triangle rectangle ne peut avoir cos(â) = 1,15.', a: 'Le côté adjacent est toujours strictement inférieur à l’hypoténuse, donc 0 < cos(â) < 1.' }
    ]
  },
  proportionnalite: {
    label: 'Proportionnalité, Pourcentages & Vitesses (Ch. 1 & 13)',
    n1: [
      { q: '4 kg de letchis coûtent 14 €. Combien coûtent 6 kg au même prix au kilo ?', a: '1 kg = 3,50 € → 6 kg = 21 €' },
      { q: 'Un pull à 40 € baisse de 25 %. Calculer le montant de la remise puis le nouveau prix.', a: 'Remise = 10 € ; Nouveau prix = 30 €' },
      { q: 'Convertir en heures décimales : 1 h 30 min = …… h ; 2 h 15 min = …… h.', a: '1,5 h ; 2,25 h' }
    ],
    n2: [
      { q: 'Un article passe de 80 € après une hausse de +15 %. Calculer son nouveau prix avec le coefficient multiplicateur.', a: '80 × 1,15 = 92 €' },
      { q: 'Une voiture parcourt 135 km en 1 h 30 min. Calculer sa vitesse moyenne en km/h.', a: 'v = 135 ÷ 1,5 = 90 km/h' },
      { q: 'Convertir 20 m/s en km/h (rappel : × 3,6).', a: '72 km/h' }
    ],
    n3: [
      { q: 'Un vélo subit une hausse de +20 % puis une baisse de −20 %. Quel est le pourcentage d’évolution global ?', a: '1,2 × 0,8 = 0,96 → baisse globale de 4 %' },
      { q: 'Un avion vole à 840 km/h pendant 2 h 45 min. Quelle distance parcourt-il ?', a: '840 × 2,75 = 2 310 km' }
    ]
  },
  stats_probas: {
    label: 'Statistiques & Probabilités (Ch. 8 & 9)',
    n1: [
      { q: 'Notes : 14 ; 8 ; 16 ; 10 ; 12. Ranger dans l’ordre croissant, puis donner la médiane et l’étendue.', a: '8 ; 10 ; 12 ; 14 ; 16 → Médiane = 12 ; Étendue = 8' },
      { q: 'Calculer la moyenne de : 9 ; 11 ; 14 ; 14.', a: '48 ÷ 4 = 12' },
      { q: 'Une urne contient 3 boules rouges et 7 boules bleues. Probabilité de tirer une rouge ? Une non-rouge ?', a: 'p(R) = 3/10 = 0,3 ; p(non R) = 0,7' }
    ],
    n2: [
      { q: 'Série paire : 6 ; 9 ; 11 ; 15 ; 16 ; 19. Calculer la médiane et la moyenne.', a: 'Médiane = (11+15)/2 = 13 ; Moyenne = 76/6 ≈ 12,7' },
      { q: 'Notes avec effectifs : 10 (coeff 2), 14 (coeff 3), 16 (coeff 1). Calculer la moyenne pondérée.', a: '(20 + 42 + 16) ÷ 6 = 78 ÷ 6 = 13' },
      { q: 'On lance un dé équilibré à 12 faces (1 à 12). Probabilité d’obtenir un multiple de 3 ?', a: '4/12 = 1/3 (faces 3, 6, 9, 12)' }
    ],
    n3: [
      { q: 'Léo a 11 de moyenne sur 4 contrôles. Quelle note doit-il obtenir au 5e contrôle pour atteindre 12 de moyenne ?', a: 'Total visé = 5×12 = 60 ; déjà 44 → il lui faut 16/20.' },
      { q: 'Dans un sac de 25 billes, p(Vert) = 0,28. Combien y a-t-il de billes vertes ?', a: '25 × 0,28 = 7 billes vertes' }
    ]
  },
  volumes: {
    label: 'Espace, Aires & Volumes (Ch. 10)',
    n1: [
      { q: 'Calculer le volume d’un pavé droit de dimensions 6 cm, 4 cm et 5 cm.', a: '6 × 4 × 5 = 120 cm³' },
      { q: 'Une pyramide a une base d’aire 24 cm² et une hauteur de 9 cm. Calculer V = (A × h) ÷ 3.', a: '(24 × 9) ÷ 3 = 72 cm³' },
      { q: 'Convertir : 3,5 dm³ = …… L ; 2 500 cm³ = …… L.', a: '3,5 L ; 2,5 L' }
    ],
    n2: [
      { q: 'Calculer le volume exact (avec π) puis arrondi au cm³ d’un cylindre de rayon 4 cm et hauteur 10 cm.', a: '160π ≈ 503 cm³' },
      { q: 'Calculer le volume d’un cône de rayon 3 cm et hauteur 10 cm (arrondi à l’unité).', a: '(π × 9 × 10) ÷ 3 = 30π ≈ 94 cm³' },
      { q: 'Une pyramide à base carrée de côté 6 dm et hauteur 10 dm est remplie d’eau. Combien de litres contient-elle ?', a: '(36 × 10) ÷ 3 = 120 dm³ = 120 L' }
    ],
    n3: [
      { q: 'Un réservoir cylindrique de rayon 5 dm et hauteur 8 dm est rempli aux 3/4. Combien de litres contient-il (arrondi au L) ?', a: 'π × 25 × 8 × 0,75 = 150π ≈ 471 L' },
      { q: 'Un cône a un volume de 100 cm³ et une base d’aire 30 cm². Quelle est sa hauteur ?', a: 'h = (3 × 100) ÷ 30 = 10 cm' }
    ]
  },
  arithmetique: {
    label: 'Arithmétique, Premiers & PGCD (Ch. 14)',
    n1: [
      { q: 'Parmi 1 ; 2 ; 9 ; 11 ; 15 ; 17 ; 21, entourer uniquement les nombres premiers.', a: '2 ; 11 ; 17 (1 n’est pas premier ; 9, 15, 21 sont divisibles par 3)' },
      { q: 'Décomposer 36 et 60 en produits de facteurs premiers.', a: '36 = 2² × 3² ; 60 = 2² × 3 × 5' },
      { q: 'Lister les diviseurs communs de 18 et 24, puis donner PGCD(18 ; 24).', a: 'Diviseurs communs : 1, 2, 3, 6 → PGCD = 6' }
    ],
    n2: [
      { q: 'Décomposer 120 et 84 en facteurs premiers, puis rendre irréductible la fraction 84/120.', a: '84 = 2²×3×7 ; 120 = 2³×3×5 → 84/120 = 7/10' },
      { q: 'Un mur mesure 240 cm sur 180 cm. Quelle est la plus grande taille possible de carreaux carrés sans découpe ?', a: 'PGCD(240 ; 180) = 60 cm (4 × 3 = 12 carreaux)' }
    ],
    n3: [
      { q: 'Un fleuriste dispose de 108 roses et 135 tulipes. Nombre maximal de bouquets identiques et composition de chacun ?', a: 'PGCD(108 ; 135) = 27 bouquets (4 roses et 5 tulipes chacun)' },
      { q: 'Deux phares clignotent toutes les 12 s et 18 s. Ils brillent ensemble à 20 h 00. Quand brilleront-ils à nouveau ensemble ?', a: 'PPCM(12 ; 18) = 36 s → à 20 h 00 min 36 s' }
    ]
  },
  transformations: {
    label: 'Transformations (Symétries, Translation, Rotation — Ch. 12)',
    n1: [
      { q: 'Associer chaque mot : Pliage → …… ; Demi-tour 180° → …… ; Glissement → …….', a: 'Symétrie axiale ; Symétrie centrale ; Translation' },
      { q: 'Un segment [AB] mesure 5,4 cm. Quelle est la longueur de son image [A’B’] par une rotation de 90° ?', a: '5,4 cm (les transformations conservent les longueurs !)' },
      { q: 'Si A’ est le symétrique de A par rapport au point O, que représente O pour le segment [AA’] ?', a: 'O est le milieu du segment [AA’]' }
    ],
    n2: [
      { q: 'Sur quadrillage, un point A(2 ; 3) subit la translation qui envoie O(0 ; 0) sur B(5 ; −2). Coordonnées de A’ ?', a: 'A’(2+5 ; 3−2) = A’(7 ; 1)' },
      { q: 'Une figure a une aire de 18 cm². Quelle est l’aire de son image par une symétrie centrale ?', a: '18 cm² (conservation des aires)' }
    ],
    n3: [
      { q: 'On applique à un drapeau deux symétries centrales successives de même centre O. Où arrive-t-il ? Et deux rotations de +90° de même centre O ?', a: 'Sur lui-même (360°) ; demi-tour exact (180°, symétrie centrale de centre O)' },
      { q: 'Dans une frise, un motif se répète tous les 4 cm vers la droite. Par quelle transformation passe-t-on du 1er au 5e motif ?', a: 'Translation de 4 × 4 = 16 cm vers la droite' }
    ]
  }
};

function _detectBestDiffThemeForClass() {
  const rows = _getFilteredCloudDashRowsForGroups();
  const scores = { relatifs: 0, fractions: 0, pythagore: 0, litteral: 0, puissances: 0, thales: 0, cosinus: 0, proportionnalite: 0, stats_probas: 0, volumes: 0, arithmetique: 0, transformations: 0 };
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  profiles.forEach(p => {
    const sc = String(p.student_code || '').toUpperCase();
    const cls = String(p.class_code || inferClassCodeFromStudentCode(sc) || '4E').toUpperCase();
    if (phCloudDashClassFilter !== 'ALL' && cls !== phCloudDashClassFilter) return;
    const dm = (p.state_json && p.state_json.keys && p.state_json.keys.ph_maths4e_diag_counts_v1) || {};
    Object.keys(dm).forEach(tag => {
      const t = tag.toLowerCase();
      const v = Number(dm[tag]) || 0;
      if (t.includes('relatif') || t.includes('signe') || t.includes('carré sans')) scores.relatifs += v;
      else if (t.includes('fraction') || t.includes('dénominateur')) scores.fractions += v;
      else if (t.includes('pythagore') || t.includes('racine')) scores.pythagore += v;
      else if (t.includes('familles') || t.includes('distributiv') || t.includes('équation')) scores.litteral += v;
      else if (t.includes('puissance') || t.includes('exposant')) scores.puissances += v;
      else if (t.includes('thalès')) scores.thales += v;
      else if (t.includes('cosinus')) scores.cosinus += v;
      else if (t.includes('proportion') || t.includes('durées') || t.includes('vitesse') || t.includes('hausse') || t.includes('baisse')) scores.proportionnalite += v;
      else if (t.includes('volume')) scores.volumes += v;
      else if (t.includes('médiane') || t.includes('proba')) scores.stats_probas += v;
      else if (t.includes('pgcd') || t.includes('premier')) scores.arithmetique += v;
    });
  });
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  if (best && best[1] > 0) return best[0];
  const chMap = {
    'fractions': 'fractions', 'pythagore': 'pythagore', 'calcul-litteral-equations': 'litteral',
    'puissances': 'puissances', 'thales': 'thales', 'cosinus': 'cosinus',
    'produit-en-croix': 'proportionnalite', 'grandeurs-composees': 'proportionnalite',
    'statistiques': 'stats_probas', 'probabilites': 'stats_probas',
    'espace-volumes': 'volumes', 'arithmetique': 'arithmetique', 'transformations': 'transformations'
  };
  if (typeof activeChapterId !== 'undefined' && chMap[activeChapterId]) return chMap[activeChapterId];
  return 'relatifs';
}

function printCloudDiff3LevelsPdf(forceTheme) {
  const themeKey = (forceTheme && DIFF3_BANK[forceTheme]) ? forceTheme : _detectBestDiffThemeForClass();
  const pack = DIFF3_BANK[themeKey] || DIFF3_BANK.relatifs;
  const rows = _getFilteredCloudDashRowsForGroups();
  const ng = rows.length ? buildCloudNeedGroups(rows) : null;
  const clsLbl = phCloudDashClassFilter === 'ALL' ? 'Classe 4e' : `Classe ${phCloudDashClassFilter}`;
  const today = new Date().toLocaleDateString('fr-FR');
  const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;

  const renderSheet = (starLbl, title, color, bg, items, members) => `
    <div class="sheet">
      <div class="hdr" style="border-bottom-color:${color};">
        <div>
          <div style="font-size:8pt; font-weight:900; color:${color}; text-transform:uppercase; letter-spacing:0.06em;">Collège Paul Hermann • Mathématiques 4e • ${_cloudEsc(clsLbl)} • ${today}</div>
          <h1 style="color:${color};">${starLbl} ${title} — ${_cloudEsc(pack.label)}</h1>
          <div style="font-size:8.8pt; color:#475569; font-weight:700; margin-top:2px;">Nom / Prénom : ................................................................. &nbsp;•&nbsp; Date : ${today}</div>
        </div>
        <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:15mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
      </div>
      ${members && members.length ? `<div class="grp-note" style="background:${bg}; border-color:${color};"><strong>👥 Élèves suggérés pour ce parcours (${members.length}) :</strong> ${_cloudEsc(members.map(m => m.name).join(', '))}</div>` : ''}
      <div class="exo-list">
        ${items.map((it, idx) => `
          <div class="exo" style="border-left-color:${color};">
            <div class="exo-q"><strong>Exercice ${idx + 1}.</strong> ${_cloudEsc(it.q)}</div>
            <div class="work-lines"></div>
          </div>`).join('')}
      </div>
    </div>`;

  const css = `
    @page { size: A4 portrait; margin: 11mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.8pt; }
    .sheet { page-break-after: always; }
    .sheet:last-child { page-break-after: auto; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #2563eb; padding-bottom: 8px; margin-bottom: 11px; }
    .hdr h1 { margin: 2px 0; font-size: 13.5pt; }
    .grp-note { border: 1.4px solid #cbd5e1; border-radius: 8px; padding: 6px 10px; font-size: 8.2pt; margin-bottom: 10px; }
    .exo { border: 1.3px solid #cbd5e1; border-left: 5px solid #2563eb; border-radius: 9px; padding: 9px 12px; margin-bottom: 10px; page-break-inside: avoid; }
    .exo-q { font-weight: 700; line-height: 1.45; }
    .work-lines { height: 24mm; border-top: 1px dashed #cbd5e1; margin-top: 8px; background: repeating-linear-gradient(to bottom, transparent 0, transparent 7mm, #e2e8f0 7mm, #e2e8f0 7.3mm); }
    .corr-box { border: 1.4px solid #16a34a; border-radius: 10px; padding: 9px 12px; margin-bottom: 9px; background: #f0fdf4; }
    @media print { .no-print { display: none !important; } }
  `;

  const switcher = `
    <div class="no-print" style="background:#0f172a; color:#fff; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
      <strong>📄 Pack Différencié 3 Niveaux : ${_cloudEsc(pack.label)}</strong>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        ${Object.keys(DIFF3_BANK).map(k => `<button type="button" onclick="window.opener && window.opener.printCloudDiff3LevelsPdf('${k}'); window.close();" style="padding:4px 9px; border-radius:7px; border:1px solid #475569; background:${k === themeKey ? '#2563eb' : '#1e293b'}; color:#fff; font-weight:800; cursor:pointer;">${k}</button>`).join('')}
        <button type="button" onclick="window.print()" style="padding:5px 12px; border-radius:7px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / PDF</button>
      </div>
    </div>`;

  const body = `
    ${switcher}
    ${renderSheet('⭐', 'Parcours Soutien (Guidé)', '#dc2626', '#fef2f2', pack.n1, ng && ng[0] ? ng[0].members : null)}
    ${renderSheet('⭐⭐', 'Parcours Consolidation (Standard)', '#d97706', '#fffbeb', pack.n2, ng && ng[1] ? ng[1].members : null)}
    ${renderSheet('⭐⭐⭐', 'Parcours Approfondissement (Défi)', '#16a34a', '#f0fdf4', pack.n3, ng && ng[2] ? ng[2].members : null)}
    <div class="sheet">
      <div class="hdr" style="border-bottom-color:#15803d;">
        <div>
          <div style="font-size:8pt; font-weight:900; color:#15803d; text-transform:uppercase;">Feuille Professeur • Corrigé Complet</div>
          <h1 style="color:#14532d;">✅ Corrigé — Pack Différencié 3 Niveaux (${_cloudEsc(pack.label)})</h1>
        </div>
      </div>
      ${[['⭐ Parcours Soutien', pack.n1], ['⭐⭐ Parcours Consolidation', pack.n2], ['⭐⭐⭐ Parcours Approfondissement', pack.n3]].map(([lbl, arr]) => `
        <div class="corr-box"><strong>${lbl} :</strong><ol style="margin:5px 0 0 18px;">
          ${arr.map(x => `<li style="margin-bottom:6px;">${_cloudEsc(x.a)}${(themeKey === 'pythagore' || themeKey === 'thales') && typeof window.renderPythThalesCorrectionSvgHtml === 'function' ? window.renderPythThalesCorrectionSvgHtml(x.q, x.a, '', pack.label, { compact: true }) : ''}</li>`).join('')}
        </ol></div>`).join('')}
    </div>`;

  const win = window.open('', '_blank', 'width=940,height=820');
  if (!win) { phUiToast('Autorise les pop-ups pour imprimer les fiches différenciées.', 'warn'); return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Fiches Différenciées 3 Niveaux — ${_cloudEsc(pack.label)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close();
  win.focus();
}

window.printCloudDiff3LevelsPdf = printCloudDiff3LevelsPdf;
if (typeof window.registerCmdTool === 'function') {
  window.registerCmdTool({
    id: 'tool_diff3_pdf',
    cat: '🖨️ PDF',
    icon: '📄',
    label: 'Fiches Différenciées 3 Niveaux (PDF A4 liées aux Groupes de Besoin)',
    kw: 'fiches differenciees 3 niveaux soutien consolidation approfondissement pdf groupes besoin',
    run: () => printCloudDiff3LevelsPdf()
  });
}


/* ==================== 🎓 BILAN CLASSE 6 COMPÉTENCES SOCLE & EXPORT LSU (v247) ==================== */
function renderCloudSocle6LsuPanelHtml(classRows, profiles) {
  if (!window.PH_SOCLE6 || !window.PH_SOCLE6.compute) return '';
  const profByCode = {};
  (profiles || []).forEach(p => { profByCode[String(p.student_code || '').toUpperCase()] = p; });
  const meta = window.PH_SOCLE6.META;
  const sums = meta.map(() => 0);

  const enriched = classRows.map(r => {
    const p = profByCode[String(r.code || '').toUpperCase()];
    const comp = window.PH_SOCLE6.compute((p && p.state_json) ? p.state_json : { keys: {}, ex: {} });
    comp.forEach((c, idx) => { sums[idx] += c.pct; });
    return { ...r, comp };
  });

  const avgs = meta.map((m, idx) => {
    const pct = enriched.length ? Math.round(sums[idx] / enriched.length) : 0;
    return { ...m, pct, lsu: window.PH_SOCLE6.scoreToLsu(pct) };
  });

  return `
    <div style="background:#ecfeff; border:1.5px solid #67e8f9; border-left:5px solid #0891b2; border-radius:13px; padding:11px 13px; display:flex; flex-direction:column; gap:9px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <strong style="font-size:0.88rem; color:#164e63;">🎓 Bilan des 6 Compétences du Socle — Échelle LSU (${phCloudDashClassFilter === 'ALL' ? 'Toutes classes' : 'Classe ' + _cloudEsc(phCloudDashClassFilter)} • ${enriched.length} él.)</strong>
          <div style="font-size:0.74rem; color:#0e7490; font-weight:600;">Calculé automatiquement d’après les ceintures, exerciseurs, rédaction, oral, codages, tâches complexes et Mini-Brevets.</div>
        </div>
        <button type="button" class="btn btn-primary" style="padding:4px 10px; font-size:0.75rem; background:#0891b2; border-color:#0891b2;" onclick="exportCloudSocleLsuCsv()">📥 Export CSV LSU / Pronote</button>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(125px, 1fr)); gap:6px;">
        ${avgs.map(a => `
          <div style="background:#ffffff; border:1.3px solid ${a.lsu.border}; border-radius:9px; padding:6px 8px; text-align:center;">
            <div style="font-size:0.72rem; font-weight:900; color:#1e293b;">${a.icon} ${a.label}</div>
            <div style="font-size:0.9rem; font-weight:900; color:${a.lsu.color}; margin-top:2px;">${a.lsu.emoji} ${a.lsu.short} (${a.pct}%)</div>
          </div>`).join('')}
      </div>

      <div style="max-height:220px; overflow:auto; border:1px solid #a5f3fc; border-radius:9px; background:#ffffff;">
        <table style="width:100%; border-collapse:collapse; font-size:0.75rem;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="text-align:left; padding:5px 7px; border-bottom:1px solid #cbd5e1;">Élève</th>
              ${meta.map(m => `<th style="text-align:center; padding:5px 4px; border-bottom:1px solid #cbd5e1;">${m.icon} ${m.label.slice(0, 6)}.</th>`).join('')}
              <th style="text-align:center; padding:5px 6px; border-bottom:1px solid #cbd5e1;">PPRE</th>
            </tr>
          </thead>
          <tbody>
            ${enriched.map(r => {
              const cEsc = _cloudEsc(r.code).replace(/'/g, "\\'");
              return `<tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:4px 7px; font-weight:800; color:#0f172a;">${_cloudEsc(r.name)}</td>
                ${r.comp.map(c => `<td style="text-align:center; padding:4px 3px;"><span style="background:${c.lsu.bg}; color:${c.lsu.color}; border:1px solid ${c.lsu.border}; border-radius:6px; padding:1px 5px; font-weight:900; font-size:0.71rem;" title="${c.lsu.label} (${c.pct}%)">${c.lsu.short}</span></td>`).join('')}
                <td style="text-align:center; padding:4px 5px;"><button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.7rem;" onclick="window.PH_PRO_248 && window.PH_PRO_248.printPprePdf('${cEsc}')">📑 PPRE</button></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function exportCloudSocleLsuCsv() {
  if (!window.PH_SOCLE6 || !window.PH_SOCLE6.compute) return;
  const rows = _getFilteredCloudDashRowsForGroups();
  if (!rows.length) { phUiToast('Actualise d’abord le tableau de bord Cloud.', 'warn'); return; }
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const profByCode = {};
  profiles.forEach(p => { profByCode[String(p.student_code || '').toUpperCase()] = p; });
  const escCsv = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const hdr = ['Élève', 'Classe', 'Code', 'Chercher (LSU)', 'Chercher (%)', 'Modéliser (LSU)', 'Modéliser (%)', 'Représenter (LSU)', 'Représenter (%)', 'Raisonner (LSU)', 'Raisonner (%)', 'Calculer (LSU)', 'Calculer (%)', 'Communiquer (LSU)', 'Communiquer (%)'];
  const lines = [hdr.map(escCsv).join(';')];
  rows.forEach(r => {
    const p = profByCode[String(r.code || '').toUpperCase()];
    const comp = window.PH_SOCLE6.compute((p && p.state_json) ? p.state_json : { keys: {}, ex: {} });
    const vals = [r.name, r.cls, r.code];
    comp.forEach(c => { vals.push(c.lsu.label, c.pct + '%'); });
    lines.push(vals.map(escCsv).join(';'));
  });
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `socle_6_competences_lsu_${phCloudDashClassFilter}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 300);
  phUiToast(`📥 Export CSV 6 Compétences LSU téléchargé (${rows.length} élèves).`);
}

window.openCloudSyncModal = openCloudSyncModal;
window.saveCloudConfigFromModal = saveCloudConfigFromModal;
window.testCloudConnectionFromModal = testCloudConnectionFromModal;
window.copyCloudDefaultsSnippet = copyCloudDefaultsSnippet;
window.copyMagicStudentPortalLink = copyMagicStudentPortalLink;
window.generateMissingCodesForActiveClass = generateMissingCodesForActiveClass;
window.updateSingleStudentRosterCode = updateSingleStudentRosterCode;
window.updateSingleStudentFirstName = updateSingleStudentFirstName;
window.preloadEncryptedFirstNamesForActiveClass = preloadEncryptedFirstNamesForActiveClass;
window.exportCloudRosterJson = exportCloudRosterJson;
window.importCloudRosterJson = importCloudRosterJson;
window.printStudentCodeCardsPdf = printStudentCodeCardsPdf;
window.refreshCloudTeacherDashboard = refreshCloudTeacherDashboard;
window.syncCloudBeltsToLocalTracker = syncCloudBeltsToLocalTracker;
window.triggerCloudEndOfYearPurge = triggerCloudEndOfYearPurge;
window.resetSingleCloudStudentProfile = resetSingleCloudStudentProfile;
window.openCloudStudentDetailModal = openCloudStudentDetailModal;
window.toggleCloudStrictCodesFromModal = toggleCloudStrictCodesFromModal;
window.exportCloudDashboardCsv = exportCloudDashboardCsv;
window.launchTbiFlashForBlockingTopic = launchTbiFlashForBlockingTopic;
window.exportCloudSocleLsuCsv = exportCloudSocleLsuCsv;

/* ==================== 📊 SYNTHÈSE DE CLASSE 1 PAGE A4 (CONSEIL / RÉUNION PARENTS — v267) ==================== */
function printCloudClassCouncilSynthesisPdf() {
  const rows = _getFilteredCloudDashRowsForGroups();
  if (!rows.length) {
    phUiToast('Actualise d’abord le tableau de bord Cloud pour générer la synthèse de classe.', 'warn');
    return;
  }
  const profiles = (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) ? phCloudLastDashData.profiles : [];
  const logs = (phCloudLastDashData && Array.isArray(phCloudLastDashData.logs)) ? phCloudLastDashData.logs : [];
  const profByCode = {};
  profiles.forEach(p => { profByCode[String(p.student_code || '').toUpperCase()] = p; });

  const clsLbl = phCloudDashClassFilter === 'ALL' ? 'Toutes classes 4e' : `Classe ${phCloudDashClassFilter}`;
  const today = new Date().toLocaleDateString('fr-FR');
  const logoUrl = new URL('assets/logo_cph.png', window.location.href).href;

  // KPIs globaux
  const nStu = rows.length;
  const avgBelts = (rows.reduce((s, r) => s + (r.beltsN || 0), 0) / nStu).toFixed(1);
  const avgEx    = (rows.reduce((s, r) => s + (r.exPracticed || 0), 0) / nStu).toFixed(1);
  const avgXp    = Math.round(rows.reduce((s, r) => s + (r.xp || 0), 0) / nStu);
  const clsCodes = new Set(rows.map(r => String(r.code || '').toUpperCase()));
  const clsLogs  = logs.filter(l => clsCodes.has(String(l.student_code || '').toUpperCase()));
  const weekAgo  = Date.now() - 7 * 86400000;
  const active7Set = new Set();
  clsLogs.forEach(l => {
    if (l.created_at && Date.parse(l.created_at) >= weekAgo) active7Set.add(String(l.student_code || '').toUpperCase());
  });
  const pctActive7 = Math.round((active7Set.size / nStu) * 100);

  // 6 Compétences LSU moyennes de la classe
  let socleAvgs = [];
  if (window.PH_SOCLE6 && window.PH_SOCLE6.compute) {
    const meta = window.PH_SOCLE6.META;
    const sums = meta.map(() => 0);
    rows.forEach(r => {
      const p = profByCode[String(r.code || '').toUpperCase()];
      const comp = window.PH_SOCLE6.compute((p && p.state_json) ? p.state_json : { keys: {}, ex: {} });
      comp.forEach((c, idx) => { sums[idx] += c.pct; });
    });
    socleAvgs = meta.map((m, idx) => {
      const pct = Math.round(sums[idx] / nStu);
      return { ...m, pct, lsu: window.PH_SOCLE6.scoreToLsu(pct) };
    });
  }

  // Top 5 pièges diagnostiqués
  const trapAgg = {};
  rows.forEach(r => {
    const p = profByCode[String(r.code || '').toUpperCase()];
    const dm = (p && p.state_json && p.state_json.keys && p.state_json.keys.ph_maths4e_diag_counts_v1) || {};
    Object.keys(dm).forEach(tag => {
      const v = Number(dm[tag]) || 0;
      if (v <= 0) return;
      if (!trapAgg[tag]) trapAgg[tag] = { tag, students: 0, occ: 0 };
      trapAgg[tag].students++;
      trapAgg[tag].occ += v;
    });
  });
  const topTraps = Object.values(trapAgg).sort((a, b) => b.students - a.students || b.occ - a.occ).slice(0, 5);

  // Groupes de besoin (effectifs & % uniquement — 100 % anonyme pour projection Conseil / Parents !)
  const ng = buildCloudNeedGroups(rows);

  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; line-height: 1.38; }
    .hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #0f766e; padding-bottom: 8px; margin-bottom: 10px; }
    .hdr h1 { margin: 2px 0; font-size: 14.5pt; color: #134e4a; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
    .kpi { background: #f8fafc; border: 1.4px solid #cbd5e1; border-radius: 10px; padding: 8px; text-align: center; }
    .kpi .v { font-size: 14pt; font-weight: 900; color: #1e3a8a; }
    .kpi .l { font-size: 7.5pt; font-weight: 800; color: #475569; text-transform: uppercase; }
    .box { border: 1.4px solid #cbd5e1; border-radius: 11px; padding: 10px 13px; margin-bottom: 10px; page-break-inside: avoid; }
    .box h2 { margin: 0 0 7px; font-size: 10.2pt; color: #1e3a8a; }
    .bar-row { display: flex; align-items: center; gap: 8px; margin-bottom: 5px; font-size: 8.5pt; }
    .bar-track { flex: 1; height: 9px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .grp-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .grp-card { border-radius: 10px; padding: 9px 10px; border: 1.5px solid #cbd5e1; }
    @media print { .no-print { display: none !important; } }
  `;

  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Synthèse Classe Maths 4e — ${_cloudEsc(clsLbl)}</title><style>${css}</style></head><body>
    <div class="no-print" style="background:#0f172a; color:#fff; padding:9px 14px; display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <strong>📊 Synthèse de Classe 100 % Anonyme (Conseil de Classe / Réunion Parents) — ${_cloudEsc(clsLbl)}</strong>
      <button type="button" onclick="window.print()" style="padding:6px 14px; border-radius:8px; border:none; background:#16a34a; color:#fff; font-weight:900; cursor:pointer;">🖨️ Imprimer / Enregistrer PDF</button>
    </div>

    <div class="hdr">
      <div>
        <div style="font-size:8pt; font-weight:900; color:#0f766e; text-transform:uppercase; letter-spacing:0.06em;">Collège Paul Hermann • Mathématiques 4<sup>e</sup> • Document de Synthèse Anonyme</div>
        <h1>📊 Bilan de Classe — ${_cloudEsc(clsLbl)}</h1>
        <div style="font-size:8.6pt; color:#475569; font-weight:700;">Conseil de classe / Rencontre Parents-Professeurs • Édité le ${today} • Données issues du Portail Maths 4e</div>
      </div>
      <img src="${logoUrl}" alt="Collège Paul Hermann" style="height:15mm; width:auto; border-radius:5px; border:1px solid #cbd5e1;">
    </div>

    <div class="kpi-grid">
      <div class="kpi"><div class="v">${nStu}</div><div class="l">Élèves suivis</div></div>
      <div class="kpi"><div class="v" style="color:#15803d;">${pctActive7} %</div><div class="l">Actifs (7 derniers j.)</div></div>
      <div class="kpi"><div class="v" style="color:#4f46e5;">${avgBelts}</div><div class="l">Ceintures / élève (moy.)</div></div>
      <div class="kpi"><div class="v" style="color:#d97706;">${avgEx} / 12</div><div class="l">Exerciseurs / élève</div></div>
    </div>

    ${socleAvgs.length ? `
      <div class="box">
        <h2>1. 🎓 Profil de la classe sur les 6 Compétences du Socle (Échelle LSU)</h2>
        ${socleAvgs.map(a => `
          <div class="bar-row">
            <span style="width:128px; font-weight:800;">${a.icon} ${_cloudEsc(a.label)}</span>
            <div class="bar-track"><div style="height:100%; width:${a.pct}%; background:${a.color};"></div></div>
            <span style="width:145px; text-align:right; font-weight:900; color:${a.lsu.color};">${a.lsu.emoji} ${a.lsu.short} — ${a.pct} %</span>
          </div>`).join('')}
      </div>` : ''}

    <div class="box">
      <h2>2. 👥 Répartition de la classe par Groupes de Besoin (Anonyme — Différenciation)</h2>
      <div class="grp-grid">
        ${ng.map(g => {
          const pct = Math.round((g.members.length / nStu) * 100);
          return `<div class="grp-card" style="background:${g.bg}; border-color:${g.border};">
            <div style="font-size:8.4pt; font-weight:900; color:${g.accent};">${g.icon} ${_cloudEsc(g.title)}</div>
            <div style="font-size:15pt; font-weight:900; color:#0f172a; margin:4px 0;">${g.members.length} él. <span style="font-size:9.5pt; color:#475569;">(${pct} %)</span></div>
            <div style="font-size:7.6pt; color:#334155;">${_cloudEsc(g.advice)}</div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="box" style="border-left:5px solid #dc2626; background:#fef2f2;">
      <h2 style="color:#991b1b;">3. 🌡️ Points de vigilance &amp; Remédiations engagées en classe</h2>
      ${topTraps.length ? `
        <ul style="margin:4px 0 6px 18px; padding:0; font-size:8.6pt;">
          ${topTraps.map(tr => `<li><strong>${_cloudEsc(tr.tag)}</strong> — repéré chez <strong>${tr.students} élève${tr.students > 1 ? 's' : ''}</strong> (${tr.occ} occurrences) → retravaillé en Questions Flash, Manipulateurs TBI et Fiches 3 niveaux.</li>`).join('')}
        </ul>` : `<div style="font-size:8.6pt; color:#334155;">Aucun piège récurrent majeur remonté sur la période. Poursuite de l’entraînement spiralé aux automatismes et ceintures de calcul.</div>`}
      <div style="font-size:8.2pt; color:#1e293b; border-top:1px dashed #fca5a5; padding-top:5px;">
        <strong>Dispositifs actifs :</strong> Entraînement différencié (45 ceintures CE2→4e + 3 DAN), Parcours Express 10 min, aides Dys (audio lent, règle de lecture, brouillon tactile) et suivi bienveillant sur 12 semaines (Heatmap).
      </div>
    </div>

    <div style="text-align:center; font-size:7.6pt; color:#64748b; margin-top:6px;">
      Collège Paul Hermann • Espace Maths 4e • Synthèse générée sans donnée nominative (100 % conforme RGPD) • Moyenne XP classe : ${avgXp} XP
    </div>
  </body></html>`;

  const win = window.open('', '_blank', 'width=940,height=820');
  if (!win) { phUiToast('Autorise les pop-ups pour imprimer la synthèse de classe.', 'warn'); return; }
  win.document.open();
  win.document.write(html);
  win.document.close();
  win.focus();
}
window.printCloudClassCouncilSynthesisPdf = printCloudClassCouncilSynthesisPdf;
if (typeof window.registerCmdTool === 'function') {
  window.registerCmdTool({
    id: 'tool_council_pdf_v267',
    cat: '🖨️ PDF',
    icon: '📊',
    label: 'Synthèse de Classe 1 page A4 (Conseil de Classe / Réunion Parents)',
    kw: 'synthese classe conseil parents reunion bilan pdf anonyme lsu 6 competences',
    run: printCloudClassCouncilSynthesisPdf
  });
}
