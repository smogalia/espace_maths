/* ==========================================================================
 * MODULE DE SYNCHRONISATION CLOUD PSEUDONYMISÉE — COLLÈGE PAUL HERMANN (v205)
 * Architecture découplée : Supabase (EU) principal + Copie/Plan B Webhook n8n
 * Zéro donnée nominative dans le cloud (correspondance Code <-> Nom 100% locale)
 * ========================================================================== */

/* --- CONFIGURATION PUBLIQUE PAR DÉFAUT (à coller ici après création Supabase) ---
 * Important : la clé "anon" Supabase est conçue pour être publique côté client
 * (protégée par RLS + fonctions SQL RPC). Ne JAMAIS mettre le secret Prof ici !
 */
const PH_CLOUD_DEFAULTS = {
  mode: 'supabase',       // 'supabase' | 'dual' | 'webhook'
  supabaseUrl: '',        // ex: 'https://xxxxxxxxxxxx.supabase.co'
  supabaseAnonKey: '',    // clé publique "anon / publishable" de Supabase
  webhookUrl: '',         // optionnel : URL webhook n8n (sauvegarde temps réel ou Plan B)
  webhookPublicToken: ''  // optionnel : jeton public léger envoyé dans X-PH-Token
};

const PH_CLOUD_CFG_KEY       = 'ph_maths4e_cloud_cfg_v1';
const PH_CLOUD_TEACHER_KEY   = 'ph_maths4e_cloud_teacher_secret_v1';
const PH_CLOUD_STU_CODE_KEY  = 'ph_maths4e_cloud_student_code_v1';
const PH_CLOUD_STU_FN_KEY    = 'ph_maths4e_cloud_student_fn_v1';
const PH_CLOUD_QUEUE_KEY     = 'ph_maths4e_cloud_queue_v1';
const PH_CLOUD_ROSTER_KEY    = 'ph_maths4e_cloud_roster_codes_v1';
const PH_CLOUD_ROSTER_FN_KEY = 'ph_maths4e_cloud_roster_fn_v1';
const PH_CLOUD_META_KEY      = 'ph_maths4e_cloud_meta_v1';

const PH_SYNCED_LOCAL_KEYS = [
  'ph_maths4e_belts_v1',
  'ph_maths4e_belt_gamif_v1',
  'ph_maths4e_boss_v1',
  'ph_maths4e_padlock_v1',
  'ph_maths4e_daily_done_v1',
  'ph_maths4e_daily_streak_v1',
  'ph_maths4e_error_notebook_v1',
  'ph_maths4e_student_objectifs_v1',
  'ph_maths4e_fc_mastery_v1',
  'ph_maths4e_leitner_v1',
  'ph_maths4e_stu_theme_v1',
  'ph_maths4e_games_ai_v1',
  'ph_maths4e_meth_read_v1',
  'ph_maths4e_mini_rounds_v1',
  'ph_maths4e_enigmes_v1'
];
const PH_STUDENT_EXTRA_CLEAR_KEYS = [
  'ph_maths4e_student_name_v1',
  'paul_hermann_ex_student_name_v1',
  'ph_maths4e_stu_last_act_v1',
  'ph_maths4e_ex_stats_v1',
  'paul_hermann_ex_stats_v1'
];
const PH_EX_PREFIX = 'paul_hermann_exerciceur_v1_';

let phCloudStatusState = 'idle'; // 'idle' | 'syncing' | 'ok' | 'offline' | 'error'
let phCloudLastMsg = '';
let phCloudLastDashData = null;
let phCloudActiveTab = 'config';

function _cloudEsc(s) {
  if (typeof escapeHtml === 'function') return escapeHtml(s);
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getCloudConfig() {
  let saved = {};
  try {
    const raw = localStorage.getItem(PH_CLOUD_CFG_KEY);
    if (raw) saved = JSON.parse(raw) || {};
  } catch (e) {}
  return {
    mode: saved.mode || PH_CLOUD_DEFAULTS.mode || 'supabase',
    supabaseUrl: String(saved.supabaseUrl || PH_CLOUD_DEFAULTS.supabaseUrl || '').trim().replace(/\/+$/, ''),
    supabaseAnonKey: String(saved.supabaseAnonKey || PH_CLOUD_DEFAULTS.supabaseAnonKey || '').trim(),
    webhookUrl: String(saved.webhookUrl || PH_CLOUD_DEFAULTS.webhookUrl || '').trim(),
    webhookPublicToken: String(saved.webhookPublicToken || PH_CLOUD_DEFAULTS.webhookPublicToken || '').trim()
  };
}

function saveCloudConfig(cfg) {
  try {
    localStorage.setItem(PH_CLOUD_CFG_KEY, JSON.stringify({
      mode: cfg.mode || 'supabase',
      supabaseUrl: String(cfg.supabaseUrl || '').trim().replace(/\/+$/, ''),
      supabaseAnonKey: String(cfg.supabaseAnonKey || '').trim(),
      webhookUrl: String(cfg.webhookUrl || '').trim(),
      webhookPublicToken: String(cfg.webhookPublicToken || '').trim()
    }));
  } catch (e) {}
}

function getTeacherSecret() {
  try { return String(localStorage.getItem(PH_CLOUD_TEACHER_KEY) || '').trim(); } catch (e) { return ''; }
}

function saveTeacherSecret(sec) {
  try { localStorage.setItem(PH_CLOUD_TEACHER_KEY, String(sec || '').trim()); } catch (e) {}
}

function isCloudConfigured(cfg) {
  const c = cfg || getCloudConfig();
  if (c.mode === 'webhook') return !!c.webhookUrl;
  return !!(c.supabaseUrl && c.supabaseAnonKey);
}

function getStudentCloudCode() {
  try { return String(localStorage.getItem(PH_CLOUD_STU_CODE_KEY) || '').trim().toUpperCase(); } catch (e) { return ''; }
}

function getStudentCloudFirstName() {
  try { return String(localStorage.getItem(PH_CLOUD_STU_FN_KEY) || '').trim(); } catch (e) { return ''; }
}

function setStudentCloudFirstName(fn) {
  const clean = String(fn || '').trim().slice(0, 32);
  try {
    if (clean) {
      localStorage.setItem(PH_CLOUD_STU_FN_KEY, clean);
      // Pré-remplit aussi le prénom des Diplômes de Ceintures s'il n'est pas encore renseigné
      if (!localStorage.getItem('ph_maths4e_student_name_v1')) {
        localStorage.setItem('ph_maths4e_student_name_v1', clean);
      }
    } else {
      localStorage.removeItem(PH_CLOUD_STU_FN_KEY);
    }
  } catch (e) {}
  return clean;
}

function setStudentCloudCode(code) {
  const prev = getStudentCloudCode();
  const clean = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
  try {
    if (clean !== prev) localStorage.removeItem(PH_CLOUD_STU_FN_KEY);
    if (clean) localStorage.setItem(PH_CLOUD_STU_CODE_KEY, clean);
    else localStorage.removeItem(PH_CLOUD_STU_CODE_KEY);
  } catch (e) {}
  return clean;
}

function _phFnKeyByte(keyStr, idx) {
  let h = (2166136261 ^ Math.imul(idx + 1, 2654435761)) >>> 0;
  for (let i = 0; i < keyStr.length; i++) {
    h ^= keyStr.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  h ^= (h >>> 13);
  h = Math.imul(h, 1597334677) >>> 0;
  return (h >>> 16) & 0xFF;
}

function encodeStudentFirstName(firstName, stuCode) {
  const cleanName = String(firstName || '').trim().slice(0, 32);
  const code = String(stuCode || '').trim().toUpperCase();
  if (!cleanName || code.length < 3) return '';
  try {
    const utf8 = unescape(encodeURIComponent('PH:' + cleanName));
    const key = `${code}|PH4E_FN_V1|HERMANN`;
    let bin = '';
    for (let i = 0; i < utf8.length; i++) {
      bin += String.fromCharCode(utf8.charCodeAt(i) ^ _phFnKeyByte(key, i));
    }
    return 'v1:' + btoa(bin);
  } catch (e) { return ''; }
}

function decodeStudentFirstName(encoded, stuCode) {
  const raw = String(encoded || '').trim();
  const code = String(stuCode || '').trim().toUpperCase();
  if (!raw.startsWith('v1:') || code.length < 3) return '';
  try {
    const bin = atob(raw.slice(3));
    const key = `${code}|PH4E_FN_V1|HERMANN`;
    let utf8 = '';
    for (let i = 0; i < bin.length; i++) {
      utf8 += String.fromCharCode(bin.charCodeAt(i) ^ _phFnKeyByte(key, i));
    }
    const decoded = decodeURIComponent(escape(utf8));
    if (!decoded.startsWith('PH:')) return '';
    return decoded.slice(3).trim().slice(0, 32);
  } catch (e) { return ''; }
}

function extractDefaultFirstName(fullName) {
  const raw = String(fullName || '').trim().replace(/\s+/g, ' ');
  if (!raw) return '';
  const tokens = raw.split(' ');
  if (tokens.length === 1) return tokens[0].slice(0, 24);
  const isAllCaps = (t) => t.length >= 2 && t === t.toUpperCase() && t !== t.toLowerCase();
  // Format Pronote courant : "DUPONT Lucas" ou "DE LA TOUR Marie-Claire"
  if (isAllCaps(tokens[0])) {
    const firstNonCaps = tokens.find(t => !isAllCaps(t) && !/^[A-Z]\.?$/.test(t));
    if (firstNonCaps) return firstNonCaps.slice(0, 24);
  }
  // Format "Lucas M." ou "Lucas Martin"
  return tokens[0].slice(0, 24);
}

function inferClassCodeFromStudentCode(stuCode) {
  const c = String(stuCode || '').trim().toUpperCase();
  const idx = c.indexOf('-');
  return idx > 0 ? c.slice(0, idx) : '4E';
}

/* ==================== AUTO-CONFIG PAR LIEN MAGIQUE (?cloud=...) ==================== */
(function applyMagicCloudParam() {
  try {
    const params = new URLSearchParams(window.location.search);
    const enc = params.get('cloud');
    if (enc) {
      const jsonStr = decodeURIComponent(escape(atob(enc)));
      const parsed = JSON.parse(jsonStr);
      if (parsed && (parsed.supabaseUrl || parsed.webhookUrl)) {
        saveCloudConfig(parsed);
      }
    }
    const stuParam = params.get('code');
    if (stuParam && stuParam.length >= 3) {
      setStudentCloudCode(stuParam);
    }
  } catch (e) {}
})();

/* ==================== ISOLATION SESSION ÉLÈVE (TABLETTES PARTAGÉES & TESTS) ==================== */
function hasLocalStudentProgress() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PH_EX_PREFIX)) {
        const v = JSON.parse(localStorage.getItem(k) || '{}');
        if ((Number(v.xp) || 0) > 0 || (Number(v.bestScore) || 0) > 0) return true;
      }
    }
    const checkNonEmpty = ['ph_maths4e_belts_v1', 'ph_maths4e_boss_v1', 'ph_maths4e_padlock_v1', 'ph_maths4e_student_objectifs_v1', 'ph_maths4e_leitner_v1'];
    for (const k of checkNonEmpty) {
      const raw = localStorage.getItem(k);
      if (raw && raw.length > 12 && raw !== '{"beaten":{}}') return true;
    }
  } catch (e) {}
  return false;
}

function clearLocalStudentProgress() {
  try {
    PH_SYNCED_LOCAL_KEYS.forEach(k => localStorage.removeItem(k));
    PH_STUDENT_EXTRA_CLEAR_KEYS.forEach(k => localStorage.removeItem(k));
    localStorage.removeItem(PH_CLOUD_QUEUE_KEY);
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PH_EX_PREFIX)) toRemove.push(k);
    }
    toRemove.forEach(k => localStorage.removeItem(k));
    document.documentElement.setAttribute('data-stu-theme', 'classic');
  } catch (e) {}
}

function refreshStudentPortalUiAfterCloudChange() {
  try { if (typeof applySavedStudentTheme === 'function') applySavedStudentTheme(); } catch (e) {}
  try { if (typeof renderPassportBar === 'function') renderPassportBar(); } catch (e) {}
  try { if (typeof renderRitualHeroBar === 'function') renderRitualHeroBar(); } catch (e) {}
  try { if (typeof renderRevisionPackBanner === 'function') renderRevisionPackBanner(); } catch (e) {}
  try {
    if (typeof currentTab !== 'undefined') {
      if (currentTab === 'defis' && typeof renderDefisPanel === 'function') renderDefisPanel();
      else if (currentTab === 'objectifs' && typeof renderObjectifsPanel === 'function') renderObjectifsPanel();
      else if (currentTab === 'aventure' && typeof window.renderAventurePanel === 'function') window.renderAventurePanel();
      else if (currentTab === 'jeux' && typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
      else if (currentTab === 'automatismes' && typeof renderAutoPanel === 'function') renderAutoPanel();
      else if (typeof renderStudentPortal === 'function') renderStudentPortal();
    }
  } catch (e) {}
  try { updateStudentSyncBadgeUi(); } catch (e) {}
}

/* ==================== CAPTURE & FUSION DE L'ÉTAT ÉLÈVE (ZERO PII) ==================== */
function captureStudentCloudState() {
  const state = { v: 1, keys: {}, ex: {} };
  const curCode = getStudentCloudCode();
  const curFn = getStudentCloudFirstName();
  if (curFn && curCode) {
    const enc = encodeStudentFirstName(curFn, curCode);
    if (enc) state.fnEnc = enc;
  }
  PH_SYNCED_LOCAL_KEYS.forEach(k => {
    try {
      const raw = localStorage.getItem(k);
      if (raw !== null) {
        try { state.keys[k] = JSON.parse(raw); } catch (e) { state.keys[k] = raw; }
      }
    } catch (e) {}
  });
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PH_EX_PREFIX)) {
        const exId = k.slice(PH_EX_PREFIX.length);
        try { state.ex[exId] = JSON.parse(localStorage.getItem(k)); } catch (e) {}
      }
    }
  } catch (e) {}
  return state;
}

function mergeStudentCloudState(remote) {
  if (!remote || typeof remote !== 'object') return false;
  let changed = false;
  const rKeys = remote.keys || {};
  const rEx = remote.ex || {};

  // 1. Merge exerciseur XP / bestScore (toujours conserver le max)
  Object.keys(rEx).forEach(exId => {
    const r = rEx[exId];
    if (!r || typeof r !== 'object') return;
    let loc = { xp: 0, bestScore: 0 };
    try {
      const raw = localStorage.getItem(PH_EX_PREFIX + exId);
      if (raw) loc = JSON.parse(raw) || loc;
    } catch (e) {}
    const merged = {
      xp: Math.max(Number(loc.xp) || 0, Number(r.xp) || 0),
      bestScore: Math.max(Number(loc.bestScore) || 0, Number(r.bestScore) || 0),
      updatedAt: r.updatedAt || loc.updatedAt || new Date().toISOString()
    };
    if (merged.xp !== (Number(loc.xp) || 0) || merged.bestScore !== (Number(loc.bestScore) || 0)) {
      changed = true;
    }
    try { localStorage.setItem(PH_EX_PREFIX + exId, JSON.stringify(merged)); } catch (e) {}
  });

  // 2. Merge belts (union des ceintures validées, meilleur score)
  if (rKeys.ph_maths4e_belts_v1 && typeof rKeys.ph_maths4e_belts_v1 === 'object') {
    let loc = {};
    try { loc = JSON.parse(localStorage.getItem('ph_maths4e_belts_v1') || '{}') || {}; } catch (e) {}
    Object.keys(rKeys.ph_maths4e_belts_v1).forEach(bid => {
      const rb = rKeys.ph_maths4e_belts_v1[bid];
      if (!rb) return;
      const lb = loc[bid];
      if (!lb) {
        loc[bid] = rb;
        changed = true;
      } else {
        const bestScore = Math.max(Number(lb.score) || 0, Number(rb.score) || 0);
        const badges = Array.from(new Set([...(lb.badges || []), ...(rb.badges || [])]));
        if (bestScore !== lb.score || badges.length !== (lb.badges || []).length) changed = true;
        loc[bid] = { ...rb, ...lb, score: bestScore, badges };
      }
    });
    try { localStorage.setItem('ph_maths4e_belts_v1', JSON.stringify(loc)); } catch (e) {}
  }

  // 3. Merge gamif (badges max, bestCombo max, errSolved max, repairedCount max, quests union)
  if (rKeys.ph_maths4e_belt_gamif_v1 && typeof rKeys.ph_maths4e_belt_gamif_v1 === 'object') {
    let loc = { badges: {}, tipsRead: {}, attempts: {}, bestCombo: 0, errSolved: 0, repairedCount: 0, questsDone: {} };
    try { loc = { ...loc, ...(JSON.parse(localStorage.getItem('ph_maths4e_belt_gamif_v1') || '{}') || {}) }; } catch (e) {}
    const rg = rKeys.ph_maths4e_belt_gamif_v1;
    const mBadges = { ...(loc.badges || {}) };
    Object.keys(rg.badges || {}).forEach(k => { mBadges[k] = Math.max(Number(mBadges[k]) || 0, Number(rg.badges[k]) || 0); });
    const mergedG = {
      badges: mBadges,
      tipsRead: { ...(rg.tipsRead || {}), ...(loc.tipsRead || {}) },
      attempts: { ...(rg.attempts || {}), ...(loc.attempts || {}) },
      bestCombo: Math.max(Number(loc.bestCombo) || 0, Number(rg.bestCombo) || 0),
      errSolved: Math.max(Number(loc.errSolved) || 0, Number(rg.errSolved) || 0),
      repairedCount: Math.max(Number(loc.repairedCount) || 0, Number(rg.repairedCount) || 0),
      questsDone: { ...(rg.questsDone || {}), ...(loc.questsDone || {}) }
    };
    try { localStorage.setItem('ph_maths4e_belt_gamif_v1', JSON.stringify(mergedG)); } catch (e) {}
    changed = true;
  }

  // 4. Merge boss, padlock, streak, objectifs, flashcards, leitner, theme, error notebook
  if (rKeys.ph_maths4e_boss_v1 && typeof rKeys.ph_maths4e_boss_v1 === 'object') {
    let loc = { beaten: {} };
    try { loc = JSON.parse(localStorage.getItem('ph_maths4e_boss_v1') || '{"beaten":{}}') || { beaten: {} }; } catch (e) {}
    loc.beaten = { ...(rKeys.ph_maths4e_boss_v1.beaten || {}), ...(loc.beaten || {}) };
    try { localStorage.setItem('ph_maths4e_boss_v1', JSON.stringify(loc)); } catch (e) {}
  }
  if (rKeys.ph_maths4e_padlock_v1 && typeof rKeys.ph_maths4e_padlock_v1 === 'object') {
    let loc = {};
    try { loc = JSON.parse(localStorage.getItem('ph_maths4e_padlock_v1') || '{}') || {}; } catch (e) {}
    try { localStorage.setItem('ph_maths4e_padlock_v1', JSON.stringify({ ...rKeys.ph_maths4e_padlock_v1, ...loc })); } catch (e) {}
  }
  if (rKeys.ph_maths4e_daily_streak_v1 && typeof rKeys.ph_maths4e_daily_streak_v1 === 'object') {
    let loc = { streak: 0, bestStreak: 0, lastDoneDate: '', shieldUsedWeek: '', totalDays: 0 };
    try { loc = { ...loc, ...(JSON.parse(localStorage.getItem('ph_maths4e_daily_streak_v1') || '{}') || {}) }; } catch (e) {}
    const rs = rKeys.ph_maths4e_daily_streak_v1;
    const newer = (rs.lastDoneDate || '') > (loc.lastDoneDate || '') ? rs : loc;
    const mergedS = {
      ...newer,
      bestStreak: Math.max(Number(loc.bestStreak) || 0, Number(rs.bestStreak) || 0),
      totalDays: Math.max(Number(loc.totalDays) || 0, Number(rs.totalDays) || 0)
    };
    try { localStorage.setItem('ph_maths4e_daily_streak_v1', JSON.stringify(mergedS)); } catch (e) {}
  }
  ['ph_maths4e_student_objectifs_v1', 'ph_maths4e_fc_mastery_v1', 'ph_maths4e_leitner_v1', 'ph_maths4e_daily_done_v1', 'ph_maths4e_games_ai_v1', 'ph_maths4e_meth_read_v1', 'ph_maths4e_mini_rounds_v1', 'ph_maths4e_enigmes_v1'].forEach(k => {
    if (rKeys[k] !== undefined && !localStorage.getItem(k)) {
      try { localStorage.setItem(k, JSON.stringify(rKeys[k])); changed = true; } catch (e) {}
    }
  });
  if (Array.isArray(rKeys.ph_maths4e_error_notebook_v1)) {
    let loc = [];
    try { loc = JSON.parse(localStorage.getItem('ph_maths4e_error_notebook_v1') || '[]') || []; } catch (e) {}
    if (!loc.length && rKeys.ph_maths4e_error_notebook_v1.length) {
      try { localStorage.setItem('ph_maths4e_error_notebook_v1', JSON.stringify(rKeys.ph_maths4e_error_notebook_v1.slice(0, 12))); } catch (e) {}
    }
  }
  if (typeof rKeys.ph_maths4e_stu_theme_v1 === 'string' && !localStorage.getItem('ph_maths4e_stu_theme_v1')) {
    try { localStorage.setItem('ph_maths4e_stu_theme_v1', rKeys.ph_maths4e_stu_theme_v1); } catch (e) {}
  }
  return changed;
}

/* ==================== COUCHE TRANSPORT : SUPABASE RPC + WEBHOOK N8N ==================== */
async function callSupabaseRpc(cfg, rpcName, payload) {
  const url = `${cfg.supabaseUrl}/rest/v1/rpc/${rpcName}`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': cfg.supabaseAnonKey,
      'Authorization': `Bearer ${cfg.supabaseAnonKey}`
    },
    body: JSON.stringify(payload || {})
  });
  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    throw new Error(`Supabase ${resp.status}: ${txt.slice(0, 140)}`);
  }
  const ct = resp.headers.get('content-type') || '';
  if (ct.includes('application/json')) return await resp.json();
  return null;
}

async function callN8nWebhook(cfg, action, payload, teacherSecret) {
  if (!cfg.webhookUrl) throw new Error('URL Webhook n8n non renseignée.');
  // Requête CORS simple (text/plain sans en-tête personnalisé) : évite le blocage preflight OPTIONS sur n8n
  const resp = await fetch(cfg.webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({
      action,
      payload,
      publicToken: cfg.webhookPublicToken || '',
      teacherSecret: teacherSecret || '',
      ts: new Date().toISOString()
    })
  });
  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    throw new Error(`Webhook n8n ${resp.status}: ${txt.slice(0, 140)}`);
  }
  const ct = resp.headers.get('content-type') || '';
  if (ct.includes('application/json')) return await resp.json();
  return { ok: true };
}

async function dispatchCloudAction(action, payload, teacherSecret) {
  const cfg = getCloudConfig();
  if (!isCloudConfigured(cfg)) throw new Error('Cloud non configuré');

  if (cfg.mode === 'webhook') {
    return await callN8nWebhook(cfg, action, payload, teacherSecret);
  }

  const rpcMap = {
    pull_profile: 'ph_pull_profile',
    push_profile: 'ph_push_profile',
    log_activity: 'ph_log_activity',
    teacher_dashboard: 'ph_teacher_dashboard',
    teacher_purge: 'ph_teacher_purge_all'
  };
  const rpcName = rpcMap[action];
  const res = await callSupabaseRpc(cfg, rpcName, payload);

  // Mode Dual : miroir silencieux des écritures vers n8n sans bloquer l'élève
  if (cfg.mode === 'dual' && cfg.webhookUrl && (action === 'push_profile' || action === 'log_activity')) {
    callN8nWebhook(cfg, action, payload, null).catch(() => {});
  }
  return res;
}

/* ==================== FILE D'ATTENTE HORS-LIGNE (OFFLINE QUEUE) ==================== */
function loadCloudQueue() {
  try {
    const arr = JSON.parse(localStorage.getItem(PH_CLOUD_QUEUE_KEY) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}

function saveCloudQueue(q) {
  try { localStorage.setItem(PH_CLOUD_QUEUE_KEY, JSON.stringify((q || []).slice(-60))); } catch (e) {}
}

function enqueueCloudItem(item) {
  const q = loadCloudQueue();
  // Dédoublonnage des push_profile en attente : on ne garde que le plus récent
  const filtered = (item.action === 'push_profile') ? q.filter(x => x.action !== 'push_profile') : q;
  filtered.push(item);
  saveCloudQueue(filtered);
}

function updateStudentSyncBadgeUi() {
  const el = document.getElementById('stuCloudSyncPill');
  const code = getStudentCloudCode();
  const fn = getStudentCloudFirstName();
  const cfg = getCloudConfig();
  const qLen = loadCloudQueue().length;

  // Pastille de bienvenue « 👋 Bonjour Prénom » dans le Passeport
  const passLeft = document.querySelector('#passportBar .passport-left');
  let greetEl = document.getElementById('stuCloudGreetingPill');
  if (passLeft && code && fn && isCloudConfigured(cfg)) {
    if (!greetEl) {
      greetEl = document.createElement('span');
      greetEl.id = 'stuCloudGreetingPill';
      greetEl.className = 'passport-pill';
      greetEl.style.cssText = 'background:#e0e7ff; color:#312e81; border-color:#a5b4fc; font-weight:900; cursor:pointer;';
      greetEl.title = 'Connecté avec ton code classe anonyme';
      greetEl.onclick = openStudentCloudCodeModal;
      passLeft.insertBefore(greetEl, passLeft.firstChild);
    }
    greetEl.textContent = `👋 Bonjour ${fn}`;
    greetEl.style.display = 'inline-flex';
  } else if (greetEl) {
    greetEl.style.display = 'none';
  }

  if (!el) return;
  if (!isCloudConfigured(cfg)) {
    el.style.display = 'none';
    return;
  }
  el.style.display = 'inline-flex';
  if (!code) {
    el.style.background = '#fef3c7';
    el.style.color = '#92400e';
    el.style.borderColor = '#fcd34d';
    el.textContent = '🔑 Mon code classe';
    return;
  }
  const tagLabel = fn ? `${fn} • ${code}` : code;
  if (phCloudStatusState === 'syncing') {
    el.style.background = '#e0f2fe';
    el.style.color = '#0369a1';
    el.style.borderColor = '#7dd3fc';
    el.textContent = `☁️ ${tagLabel} • Synchro…`;
  } else if (phCloudStatusState === 'offline' || qLen > 0) {
    el.style.background = '#ffedd5';
    el.style.color = '#9a3412';
    el.style.borderColor = '#fdba74';
    el.textContent = `📴 ${tagLabel} (${qLen} en attente)`;
  } else if (phCloudStatusState === 'error') {
    el.style.background = '#fef2f2';
    el.style.color = '#991b1b';
    el.style.borderColor = '#fca5a5';
    el.textContent = `⚠️ ${tagLabel} • Hors-ligne`;
  } else {
    el.style.background = '#dcfce7';
    el.style.color = '#166534';
    el.style.borderColor = '#86efac';
    el.textContent = `☁️ ${tagLabel} ✓`;
  }
}

async function flushCloudQueue() {
  const cfg = getCloudConfig();
  if (!isCloudConfigured(cfg) || !navigator.onLine) {
    if (loadCloudQueue().length) phCloudStatusState = 'offline';
    updateStudentSyncBadgeUi();
    return;
  }
  const q = loadCloudQueue();
  if (!q.length) return;
  phCloudStatusState = 'syncing';
  updateStudentSyncBadgeUi();

  const remaining = [];
  for (let i = 0; i < q.length; i++) {
    try {
      await dispatchCloudAction(q[i].action, q[i].payload, null);
    } catch (e) {
      remaining.push(...q.slice(i));
      phCloudStatusState = navigator.onLine ? 'error' : 'offline';
      phCloudLastMsg = e.message || 'Erreur réseau';
      break;
    }
  }
  saveCloudQueue(remaining);
  if (!remaining.length) {
    phCloudStatusState = 'ok';
    try { localStorage.setItem(PH_CLOUD_META_KEY, JSON.stringify({ lastSync: new Date().toISOString() })); } catch (e) {}
  }
  updateStudentSyncBadgeUi();
}

let phPushDebounceTimer = null;
function scheduleStudentCloudPush(immediate) {
  const code = getStudentCloudCode();
  const cfg = getCloudConfig();
  if (!code || !isCloudConfigured(cfg)) return;
  const doPush = () => {
    const payload = {
      p_student_code: code,
      p_class_code: inferClassCodeFromStudentCode(code),
      p_state: captureStudentCloudState()
    };
    enqueueCloudItem({ action: 'push_profile', payload });
    flushCloudQueue();
  };
  if (phPushDebounceTimer) clearTimeout(phPushDebounceTimer);
  if (immediate) doPush();
  else phPushDebounceTimer = setTimeout(doPush, 1200);
}

function logStudentCloudActivity(activityType, activityId, score, total, pct, badges) {
  const code = getStudentCloudCode();
  const cfg = getCloudConfig();
  if (!code || !isCloudConfigured(cfg)) return;
  const payload = {
    p_student_code: code,
    p_class_code: inferClassCodeFromStudentCode(code),
    p_activity_type: String(activityType || 'EX'),
    p_activity_id: String(activityId || ''),
    p_score: Number(score) || 0,
    p_total: Number(total) || 0,
    p_pct: Math.max(0, Math.min(100, Math.round(Number(pct) || 0))),
    p_badges: Array.isArray(badges) ? badges : []
  };
  enqueueCloudItem({ action: 'log_activity', payload });
  scheduleStudentCloudPush(true);
}

async function pullStudentCloudProfile(opts) {
  const replaceLocal = !!(opts && opts.replaceLocal);
  const code = getStudentCloudCode();
  const cfg = getCloudConfig();
  if (!code || !isCloudConfigured(cfg)) return { ok: false, reason: 'not_ready' };
  if (replaceLocal) {
    clearLocalStudentProgress();
  }
  if (!navigator.onLine) {
    phCloudStatusState = 'offline';
    refreshStudentPortalUiAfterCloudChange();
    return { ok: false, reason: 'offline' };
  }
  phCloudStatusState = 'syncing';
  updateStudentSyncBadgeUi();
  try {
    const remote = await dispatchCloudAction('pull_profile', { p_student_code: code }, null);
    let resolvedFirstName = getStudentCloudFirstName();
    const hasRemoteProgress = !!(remote && typeof remote === 'object' && (
      (remote.keys && Object.keys(remote.keys).length > 0) ||
      (remote.ex && Object.keys(remote.ex).length > 0)
    ));
    if (remote && typeof remote === 'object') {
      if (remote.fnEnc) {
        const decFn = decodeStudentFirstName(remote.fnEnc, code);
        if (decFn) {
          resolvedFirstName = setStudentCloudFirstName(decFn);
        }
      }
      if (hasRemoteProgress) {
        mergeStudentCloudState(remote);
      }
    }
    // Si même session (rechargement) ou fusion volontaire, on repousse l'état fusionné.
    // Si remplacement propre (nouveau code), on ne pousse rien tant que l'élève n'a pas fait une activité.
    if (!replaceLocal) {
      scheduleStudentCloudPush(true);
    }
    phCloudStatusState = 'ok';
    refreshStudentPortalUiAfterCloudChange();
    return { ok: true, found: hasRemoteProgress, firstName: resolvedFirstName };
  } catch (e) {
    phCloudStatusState = 'error';
    phCloudLastMsg = e.message || 'Erreur';
    refreshStudentPortalUiAfterCloudChange();
    return { ok: false, error: phCloudLastMsg };
  }
}

window.addEventListener('online', () => { flushCloudQueue(); });

/* ==================== MODALE ÉLÈVE : SAISIE DU CODE ANONYME ==================== */
function openStudentCloudCodeModal() {
  const cfg = getCloudConfig();
  const curCode = getStudentCloudCode();
  const curFn = getStudentCloudFirstName();
  let ov = document.getElementById('stuCloudCodeOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'stuCloudCodeOverlay';
    ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:475; background:rgba(15,23,42,0.8); align-items:center; justify-content:center; padding:14px;';
    ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
    document.body.appendChild(ov);
  }
  ov.innerHTML = `
    <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:460px; width:100%; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="font-size:1.04rem;">🔑 Mon code élève anonyme</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('stuCloudCodeOverlay').style.display='none'">✕</button>
      </div>
      <div style="font-size:0.84rem; color:#475569; font-weight:600; line-height:1.45;">
        Saisis le code anonyme donné par ton professeur (ex : <code>4A-7K2</code>).<br>
        Il te permet de <strong>retrouver tes ceintures, badges et XP</strong> sur n’importe quel appareil (téléphone, tablette, ordinateur du collège), sans jamais enregistrer ton nom sur Internet.
      </div>
      <div style="display:flex; gap:8px;">
        <input type="text" id="stuCloudCodeInp" class="auto-draft-input" style="flex:1; font-family:monospace; font-weight:900; font-size:1.05rem; text-transform:uppercase; letter-spacing:0.08em;" value="${_cloudEsc(curCode)}" placeholder="Ex : 4A-7K2" onkeydown="if(event.key==='Enter') submitStudentCloudCode();">
        <button type="button" class="btn btn-primary" onclick="submitStudentCloudCode()">Valider</button>
      </div>
      ${(!curCode && hasLocalStudentProgress()) ? `
        <label style="display:flex; align-items:flex-start; gap:7px; font-size:0.77rem; color:#475569; font-weight:600; background:#f8fafc; border:1px solid #cbd5e1; border-radius:9px; padding:7px 9px; cursor:pointer;">
          <input type="checkbox" id="stuCloudKeepLocalChk" style="margin-top:2px;">
          <span>Fusionner aussi la progression locale déjà présente sur cet appareil <em>(laisser décoché sur une tablette partagée ou pour repartir uniquement de ton profil cloud)</em>.</span>
        </label>` : ''}
      <div id="stuCloudCodeFeedback" style="font-size:0.82rem; font-weight:700; color:#334155;">
        ${!isCloudConfigured(cfg) ? 'ℹ️ La synchronisation classe n’est pas encore activée par le professeur.' : (curCode ? `✅ ${curFn ? `<strong>👋 Bonjour ${_cloudEsc(curFn)} !</strong> ` : ''}Connecté avec le code <code>${_cloudEsc(curCode)}</code>.` : 'Saisis ton code pour charger ton profil personnel.')}
      </div>
      <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; border-top:1px solid #e2e8f0; padding-top:8px;">
        ${curCode ? `<button type="button" class="btn btn-secondary" style="font-size:0.78rem; color:#b91c1c;" onclick="disconnectStudentCloudCode()">Déconnecter &amp; vider cet appareil</button>` : '<span></span>'}
        <button type="button" class="btn btn-secondary" onclick="document.getElementById('stuCloudCodeOverlay').style.display='none'">Fermer</button>
      </div>
    </div>`;
  ov.style.display = 'flex';
  setTimeout(() => { const i = document.getElementById('stuCloudCodeInp'); if (i) i.focus(); }, 30);
}

async function submitStudentCloudCode() {
  const inp = document.getElementById('stuCloudCodeInp');
  const fb = document.getElementById('stuCloudCodeFeedback');
  const keepChk = document.getElementById('stuCloudKeepLocalChk');
  const raw = inp ? inp.value.trim().toUpperCase() : '';
  if (raw.length < 3) {
    if (fb) fb.innerHTML = '<span style="color:#b91c1c;">⚠️ Code trop court (ex : 4A-7K2).</span>';
    return;
  }
  const prevCode = getStudentCloudCode();
  const clean = setStudentCloudCode(raw);
  const keepLocal = !!(keepChk && keepChk.checked && !prevCode);
  const shouldReplaceLocal = (clean !== prevCode) && !keepLocal;

  if (fb) fb.innerHTML = '<span style="color:#0369a1;">⏳ Chargement de ton profil en cours…</span>';
  const res = await pullStudentCloudProfile({ replaceLocal: shouldReplaceLocal });
  if (res.ok) {
    const greetHtml = res.firstName ? `<div style="font-size:1.05rem; margin-bottom:4px; color:#312e81;">👋 Bonjour <strong>${_cloudEsc(res.firstName)}</strong> !</div>` : '';
    const msg = res.found
      ? 'Ta progression a bien été chargée.'
      : 'Ton profil est prêt (départ à zéro — bon entraînement !).';
    if (fb) fb.innerHTML = `${greetHtml}<span style="color:#15803d;">✅ Code <code>${_cloudEsc(clean)}</code> connecté ! ${msg}</span>`;
  } else {
    if (fb) fb.innerHTML = `<span style="color:#b45309;">📴 Code <code>${_cloudEsc(clean)}</code> enregistré localement. Synchro automatique dès que le réseau sera disponible.</span>`;
  }
  updateStudentSyncBadgeUi();
}

function disconnectStudentCloudCode() {
  setStudentCloudCode('');
  setStudentCloudFirstName('');
  clearLocalStudentProgress();
  phCloudStatusState = 'idle';
  refreshStudentPortalUiAfterCloudChange();
  const ov = document.getElementById('stuCloudCodeOverlay');
  if (ov) ov.style.display = 'none';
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

  if (fb) fb.innerHTML = '<span style="color:#0369a1;">⏳ Lecture des profils existants (pour ne rien écraser)…</span>';
  try {
    const dash = await dispatchCloudAction('teacher_dashboard', { p_teacher_secret: sec }, sec);
    const existingByCode = {};
    if (dash && Array.isArray(dash.profiles)) {
      dash.profiles.forEach(p => {
        const c = String(p.student_code || '').toUpperCase();
        if (c && p.state_json && typeof p.state_json === 'object') existingByCode[c] = p.state_json;
      });
    }

    let okCount = 0;
    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      if (fb) fb.innerHTML = `<span style="color:#0369a1;">⏳ Envoi des prénoms chiffrés (${i + 1} / ${targets.length})…</span>`;
      const prevState = existingByCode[t.code] || { v: 1, keys: {}, ex: {} };
      const nextState = {
        ...prevState,
        v: prevState.v || 1,
        keys: prevState.keys || {},
        ex: prevState.ex || {},
        fnEnc: encodeStudentFirstName(t.fn, t.code)
      };
      await dispatchCloudAction('push_profile', {
        p_student_code: t.code,
        p_class_code: inferClassCodeFromStudentCode(t.code),
        p_state: nextState
      }, null);
      okCount++;
    }
    if (fb) fb.innerHTML = `<span style="color:#15803d;">✅ ${okCount} prénom(s) chiffré(s) envoyés pour ${_cloudEsc(cls.name || 'la classe')} ! Chaque élève verra « 👋 Bonjour Prénom » dès qu’il saisira son code (aucun nom en clair dans Supabase).</span>`;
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
    } catch (e) { alert('Fichier JSON invalide.'); }
  };
  reader.readAsText(file);
}

function printStudentCodeCardsPdf() {
  if (typeof getTrackerClassAndStudents !== 'function') return;
  const { cls, cid, students } = getTrackerClassAndStudents();
  const roster = loadCloudRosterCodes()[cid] || {};
  const list = students.map(st => ({ name: st, code: roster[st] || '—' }));
  if (!list.length) { alert('Ajoute d’abord des élèves dans ta classe.'); return; }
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

  saveCloudConfig({ mode, supabaseUrl, supabaseAnonKey, webhookUrl, webhookPublicToken });
  saveTeacherSecret(teacherSec);
  const fb = document.getElementById('csConfigFeedback');
  if (fb) fb.innerHTML = '<span style="color:#15803d;">✅ Réglages enregistrés sur cet ordinateur.</span>';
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
  const snippet = `const PH_CLOUD_DEFAULTS = {\n  mode: '${c.mode}',\n  supabaseUrl: '${c.supabaseUrl}',\n  supabaseAnonKey: '${c.supabaseAnonKey}',\n  webhookUrl: '${c.webhookUrl}',\n  webhookPublicToken: '${c.webhookPublicToken}'\n};`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(snippet).catch(() => {});
  const fb = document.getElementById('csConfigFeedback');
  if (fb) fb.innerHTML = '<span style="color:#15803d;">📋 Bloc copié ! Remplace les lignes 7 à 13 de <code>js/cloud_sync.js</code> sur GitHub (sans jamais inclure ton Secret Prof).</span>';
}

function copyMagicStudentPortalLink() {
  saveCloudConfigFromModal();
  const c = getCloudConfig();
  const payload = btoa(unescape(encodeURIComponent(JSON.stringify(c))));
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
    alert('Actualise d’abord le tableau de bord.');
    return;
  }
  if (typeof getTrackerClassAndStudents !== 'function' || typeof saveBeltsClassTracker !== 'function') return;
  const { cid, data } = getTrackerClassAndStudents();
  const roster = loadCloudRosterCodes()[cid] || {};
  const codeToName = {};
  Object.keys(roster).forEach(nm => { codeToName[String(roster[nm]).toUpperCase()] = nm; });
  if (!data[cid]) data[cid] = {};
  let added = 0;

  phCloudLastDashData.profiles.forEach(prof => {
    const code = String(prof.student_code || '').toUpperCase();
    const stuName = codeToName[code];
    if (!stuName) return;
    const beltsObj = (prof.state_json && prof.state_json.keys && prof.state_json.keys.ph_maths4e_belts_v1) || {};
    if (!data[cid][stuName]) data[cid][stuName] = {};
    Object.keys(beltsObj).forEach(bid => {
      if (!data[cid][stuName][bid]) {
        const dt = (beltsObj[bid] && beltsObj[bid].date) ? String(beltsObj[bid].date).slice(5).split('-').reverse().join('/') : new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
        data[cid][stuName][bid] = dt;
        added++;
      }
    });
  });

  saveBeltsClassTracker(data);
  if (typeof renderBeltsClassTracker === 'function') renderBeltsClassTracker();
  alert(`✅ Synchronisation terminée : ${added} nouvelle(s) ceinture(s) reportée(s) dans ta grille de classe et ta Jauge Collective TBI !`);
}

async function resetSingleCloudStudentProfile(stuCode, displayName) {
  const code = String(stuCode || '').trim().toUpperCase();
  if (!code) return;
  if (!confirm(`Remettre à zéro la progression cloud de ${displayName || code} (${code}) ?\n\n(Son prénom chiffré sera conservé.)`)) return;
  try {
    let fnEnc = '';
    if (phCloudLastDashData && Array.isArray(phCloudLastDashData.profiles)) {
      const found = phCloudLastDashData.profiles.find(p => String(p.student_code || '').toUpperCase() === code);
      if (found && found.state_json && found.state_json.fnEnc) fnEnc = found.state_json.fnEnc;
    }
    const cleanState = { v: 1, keys: {}, ex: {} };
    if (fnEnc) cleanState.fnEnc = fnEnc;
    await dispatchCloudAction('push_profile', {
      p_student_code: code,
      p_class_code: inferClassCodeFromStudentCode(code),
      p_state: cleanState
    }, null);
    if (getStudentCloudCode() === code) {
      clearLocalStudentProgress();
      refreshStudentPortalUiAfterCloudChange();
    }
    await refreshCloudTeacherDashboard();
  } catch (e) {
    alert('❌ Erreur réinitialisation : ' + (e.message || e));
  }
}

async function triggerCloudEndOfYearPurge() {
  const sec = getTeacherSecret();
  if (!sec) { alert('Renseigne ton Secret Prof dans l’onglet Configuration.'); return; }
  if (!confirm('⚠️ PURGE FIN D’ANNÉE : Effacer TOUS les profils et historiques anonymes dans la base cloud ?')) return;
  if (prompt('Tape PURGER en majuscules pour confirmer :') !== 'PURGER') return;
  try {
    await dispatchCloudAction('teacher_purge', { p_teacher_secret: sec }, sec);
    phCloudLastDashData = { profiles: [], logs: [] };
    alert('✅ Base cloud purgée avec succès ! Prête pour la rentrée prochaine.');
    renderCloudSyncModalBody();
  } catch (e) {
    alert('❌ Erreur purge : ' + (e.message || e));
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
          <label style="display:flex; flex-direction:column; gap:4px; font-size:0.8rem; font-weight:800;">
            Secret Prof (stocké uniquement sur CE poste)
            <input type="password" id="csTeacherSec" class="hub-input" value="${_cloudEsc(sec)}" placeholder="Ex : MonSecretProf2026!">
          </label>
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
          <button type="button" class="btn btn-secondary" onclick="copyCloudDefaultsSnippet()">📋 Copier config pour js/cloud_sync.js</button>
          <button type="button" class="btn btn-secondary" onclick="copyMagicStudentPortalLink()">🔗 Lien élève test</button>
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
                  const stEsc = _cloudEsc(st).replace(/'/g, "\\'");
                  const fnVal = getDisplayFirstNameForStudent(clsInfo.cid, st);
                  return `
                  <tr style="border-bottom:1px solid #e2e8f0;">
                    <td style="padding:6px 10px; font-weight:800;">${_cloudEsc(st)}</td>
                    <td style="padding:5px 10px;">
                      <input type="text" class="hub-input" style="width:140px; padding:4px 8px; font-weight:700;" value="${_cloudEsc(fnVal)}" placeholder="Prénom" onchange="updateSingleStudentFirstName('${stEsc}', this.value)">
                    </td>
                    <td style="padding:5px 10px;">
                      <input type="text" class="hub-input" style="font-family:monospace; font-weight:900; width:145px; padding:4px 8px; text-transform:uppercase;" value="${_cloudEsc(roster[st] || '')}" placeholder="Ex : 4A-7K2" onchange="updateSingleStudentRosterCode('${stEsc}', this.value)">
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

    let totalBeltsCloud = 0;
    const rows = profiles.map(p => {
      const code = String(p.student_code || '').toUpperCase();
      const keys = (p.state_json && p.state_json.keys) || {};
      const ex = (p.state_json && p.state_json.ex) || {};
      const beltsN = Object.keys(keys.ph_maths4e_belts_v1 || {}).length;
      totalBeltsCloud += beltsN;
      let xp = 0;
      Object.values(ex).forEach(v => { xp += Number(v && v.xp) || 0; });
      const streak = (keys.ph_maths4e_daily_streak_v1 && keys.ph_maths4e_daily_streak_v1.streak) || 0;
      const bugs = Array.isArray(keys.ph_maths4e_error_notebook_v1) ? keys.ph_maths4e_error_notebook_v1.length : 0;
      const upd = p.updated_at ? new Date(p.updated_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '—';
      return { code, name: codeToName[code] || `(${code})`, cls: p.class_code || '4E', beltsN, xp, streak, bugs, upd };
    }).sort((a, b) => b.beltsN - a.beltsN || b.xp - a.xp);

    tabHtml = `
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div id="csDashStatus" style="font-size:0.82rem; font-weight:800; color:#334155;">
            ${phCloudLastDashData ? `✅ ${rows.length} profil(s) • ${totalBeltsCloud} ceinture(s) validée(s) • ${logs.length} activité(s) récente(s)` : 'Clique sur « 🔄 Actualiser » pour charger les données en direct.'}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" style="font-size:0.78rem;" onclick="refreshCloudTeacherDashboard()">🔄 Actualiser</button>
            <button type="button" class="btn btn-success" style="font-size:0.78rem;" onclick="syncCloudBeltsToLocalTracker()">⬇️ Reporter dans la grille Ceintures &amp; TBI</button>
            <button type="button" class="btn btn-secondary" style="font-size:0.78rem; color:#b91c1c;" onclick="triggerCloudEndOfYearPurge()">🗑️ Purge fin d’année</button>
          </div>
        </div>

        <div style="max-height:36vh; overflow:auto; border:1px solid #e2e8f0; border-radius:10px;">
          ${rows.length ? `
            <table style="width:100%; border-collapse:collapse; font-size:0.8rem;">
              <thead>
                <tr style="background:#f1f5f9;">
                  <th style="text-align:left; padding:6px 8px; border-bottom:1.5px solid #cbd5e1;">Élève</th>
                  <th style="text-align:center; padding:6px 6px; border-bottom:1.5px solid #cbd5e1;">Code</th>
                  <th style="text-align:center; padding:6px 6px; border-bottom:1.5px solid #cbd5e1;">🥋 Ceintures</th>
                  <th style="text-align:center; padding:6px 6px; border-bottom:1.5px solid #cbd5e1;">⭐ XP</th>
                  <th style="text-align:center; padding:6px 6px; border-bottom:1.5px solid #cbd5e1;">🔥 Flamme</th>
                  <th style="text-align:center; padding:6px 6px; border-bottom:1.5px solid #cbd5e1;">🛠️ Bugs</th>
                  <th style="text-align:right; padding:6px 8px; border-bottom:1.5px solid #cbd5e1;">Dernière synchro</th>
                  <th style="text-align:center; padding:6px 6px; border-bottom:1.5px solid #cbd5e1;">Action</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(r => `
                  <tr style="border-bottom:1px solid #e2e8f0;">
                    <td style="padding:6px 8px; font-weight:800;">${_cloudEsc(r.name)}</td>
                    <td style="text-align:center; font-family:monospace; color:#475569;">${_cloudEsc(r.code)}</td>
                    <td style="text-align:center; font-weight:900; color:#15803d;">${r.beltsN} / 10</td>
                    <td style="text-align:center; font-weight:800;">${r.xp}</td>
                    <td style="text-align:center;">${r.streak} j</td>
                    <td style="text-align:center; color:${r.bugs > 3 ? '#b91c1c' : '#475569'}; font-weight:700;">${r.bugs}</td>
                    <td style="text-align:right; font-size:0.74rem; color:#64748b;">${_cloudEsc(r.upd)}</td>
                    <td style="text-align:center; padding:4px 6px;">
                      <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.72rem; color:#b91c1c;" title="Remettre ce profil à zéro (conserve le prénom)" onclick="resetSingleCloudStudentProfile('${_cloudEsc(r.code).replace(/'/g, "\'")}', '${_cloudEsc(r.name).replace(/'/g, "\'")}')">↺ 0</button>
                    </td>
                  </tr>`).join('')}
              </tbody>
            </table>
          ` : `<div style="padding:18px; text-align:center; color:#64748b; font-weight:700;">Aucune donnée chargée pour le moment.</div>`}
        </div>

        ${logs.length ? `
          <div style="border-top:1px solid #e2e8f0; padding-top:8px;">
            <div style="font-size:0.8rem; font-weight:900; color:#1e293b; margin-bottom:5px;">⚡ Flux des dernières activités (${Math.min(15, logs.length)})</div>
            <div style="max-height:140px; overflow:auto; display:flex; flex-direction:column; gap:4px;">
              ${logs.slice(0, 15).map(l => {
                const nm = codeToName[String(l.student_code || '').toUpperCase()] || l.student_code;
                const dt = l.created_at ? new Date(l.created_at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
                return `<div style="display:flex; justify-content:space-between; gap:8px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:7px; padding:4px 9px; font-size:0.75rem;">
                  <span><strong>${_cloudEsc(nm)}</strong> • ${_cloudEsc(l.activity_type)} ${_cloudEsc(l.activity_id || '')} → <strong>${l.score}/${l.total} (${l.pct}%)</strong></span>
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

window.PH_CLOUD = {
  getConfig: getCloudConfig,
  isConfigured: isCloudConfigured,
  getStudentCode: getStudentCloudCode,
  getStudentFirstName: getStudentCloudFirstName,
  pullProfile: pullStudentCloudProfile,
  schedulePush: scheduleStudentCloudPush,
  logActivity: logStudentCloudActivity,
  flushQueue: flushCloudQueue,
  updateBadge: updateStudentSyncBadgeUi
};
window.openStudentCloudCodeModal = openStudentCloudCodeModal;
window.submitStudentCloudCode = submitStudentCloudCode;
window.disconnectStudentCloudCode = disconnectStudentCloudCode;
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
window.clearLocalStudentProgress = clearLocalStudentProgress;
