/* ==========================================================================
 * MODULE DE SYNCHRONISATION CLOUD PSEUDONYMISÉE — COLLÈGE PAUL HERMANN (v241)
 * Compte élève complet : Parcours, 12 Exerciseurs, Ceintures, Boss, Cadenas,
 * Objectifs, Flashcards 3D, Leitner, Jeux vs IA, Thèmes & Confort (0 PII)
 * Architecture découplée : Supabase (EU) principal + Copie/Plan B Webhook n8n
 * ========================================================================== */

/* --- CONFIGURATION PUBLIQUE CHARGÉE DEPUIS js/cloud_config.js ---
 * Important : la configuration publique (URL Supabase, clé anon, URL Webhook n8n)
 * est isolée dans js/cloud_config.js (window.PH_CLOUD_DEFAULTS) afin de ne jamais
 * être écrasée lors des mises à jour de js/cloud_sync.js.
 */
function getCloudDefaults() {
  const ext = (typeof window !== 'undefined' && window.PH_CLOUD_DEFAULTS && typeof window.PH_CLOUD_DEFAULTS === 'object')
    ? window.PH_CLOUD_DEFAULTS
    : {};
  return {
    mode: ext.mode || 'supabase',
    supabaseUrl: ext.supabaseUrl || '',
    supabaseAnonKey: ext.supabaseAnonKey || '',
    webhookUrl: ext.webhookUrl || '',
    webhookPublicToken: ext.webhookPublicToken || ''
  };
}

const PH_CLOUD_CFG_KEY       = 'ph_maths4e_cloud_cfg_v1';
const PH_CLOUD_TEACHER_KEY   = 'ph_maths4e_cloud_teacher_secret_v1';
const PH_CLOUD_EPHEM_KEY     = 'ph_maths4e_cloud_teacher_ephem_v1';
const PH_CLOUD_STU_CODE_KEY  = 'ph_maths4e_cloud_student_code_v1';
const PH_CLOUD_STU_FN_KEY    = 'ph_maths4e_cloud_student_fn_v1';
const PH_CLOUD_QUEUE_KEY     = 'ph_maths4e_cloud_queue_v1';
const PH_CLOUD_ROSTER_KEY    = 'ph_maths4e_cloud_roster_codes_v1';
const PH_CLOUD_ROSTER_FN_KEY = 'ph_maths4e_cloud_roster_fn_v1';
const PH_CLOUD_META_KEY      = 'ph_maths4e_cloud_meta_v1';

const PH_SYNCED_LOCAL_KEYS = [
  'ph_maths4e_belts_v1',
  'ph_maths4e_flash_evals_v1',
  'ph_maths4e_diag_counts_v1',
  'ph_maths4e_activity_days_v1',
  'ph_maths4e_tts_slow_v1',
  'ph_maths4e_focus_ruler_v1',
  'ph_maths4e_glossary_on_v1',
  'ph_maths4e_stu_belt_lvl_v1',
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
  'ph_maths4e_enigmes_v1',
  'ph_maths4e_stu_last_act_v1',
  'ph_maths4e_stu_last_tab_v1',
  'ph_maths4e_student_dys',
  'ph_maths4e_student_mute_v1',
  'ph_maths4e_zen_mode_v1',
  'paul_hermann_exerciceur_v1_dysMode',
  'paul_hermann_exerciceur_v1_ttsSlow'
];
const PH_STUDENT_EXTRA_CLEAR_KEYS = [
  'ph_maths4e_student_name_v1',
  'paul_hermann_ex_student_name_v1',
  'ph_maths4e_ex_stats_v1',
  'paul_hermann_ex_stats_v1'
];
const PH_EX_PREFIX = 'paul_hermann_exerciceur_v1_';
const PH_EX_PREF_KEYS = new Set(['paul_hermann_exerciceur_v1_dysMode', 'paul_hermann_exerciceur_v1_ttsSlow']);
const PH_SYNCED_KEY_SET = new Set(PH_SYNCED_LOCAL_KEYS);

const PH_CORE_12_EXERCICEURS = [
  { id: 'ex_proportionnalite',         label: 'Proportionnalité & %',      icon: '⚖️' },
  { id: 'ex_pythagore',                label: 'Pythagore',                 icon: '📐' },
  { id: 'ex_relatifs_prog',            label: 'Nombres Relatifs',          icon: '±'  },
  { id: 'ex_fractions',                label: 'Fractions',                 icon: '🍰' },
  { id: 'ex_calcul_litteral',          label: 'Calcul littéral & Éq.',     icon: '🔤' },
  { id: 'ex_puissances',               label: 'Puissances',                icon: '🔟' },
  { id: 'ex_thales_cosinus',           label: 'Thalès & Cosinus',          icon: '🔺' },
  { id: 'ex_stats_probas',             label: 'Stats & Probabilités',      icon: '🎲' },
  { id: 'ex_espace_volumes',           label: 'Espace & Volumes',          icon: '🧊' },
  { id: 'ex_arithmetique',             label: 'Arithmétique',              icon: '🔎' },
  { id: 'ex_geometrie_plane',          label: 'Géométrie plane',           icon: '🧭' },
  { id: 'ex_fonctions_scratch_barres', label: 'Fonctions, Scratch & Barres', icon: '🐱' }
];
const PH_CORE_12_EX_SET = new Set(PH_CORE_12_EXERCICEURS.map(x => x.id));

let phCloudStatusState = 'idle'; // 'idle' | 'syncing' | 'ok' | 'offline' | 'error'
let phCloudLastMsg = '';
let phCloudLastDashData = null;
let phCloudActiveTab = 'config';
let phCloudDashClassFilter = 'ALL';
let phCloudShowNeedGroups = false;
let phCloudShowRegularityPanel = false;
let phCloudShowBulletinsPanel = false;
let phCloudShowFlashEvalsPanel = false;
let phCloudSelectedFlashEvalId = '';
let phCloudDashActivityFilter = 'all'; // 'all' | 'active7' | 'inactive7' | 'inactive14'
let phCloudBulletinTone = 'bienveillant'; // 'bienveillant' | 'factuel' | 'court'
let phCloudBulletinDrafts = {}; // { 'CODE|tone': 'text' }
let _phSyncInternalWrite = false;

function _phIsSyncedStudentKey(k) {
  if (!k) return false;
  if (PH_SYNCED_KEY_SET.has(k)) return true;
  if (k.startsWith(PH_EX_PREFIX)) return true;
  return false;
}

function _phWithInternalWrite(fn) {
  const prev = _phSyncInternalWrite;
  _phSyncInternalWrite = true;
  try { return fn(); } finally { _phSyncInternalWrite = prev; }
}

function _cloudEsc(s) {
  if (typeof escapeHtml === 'function') return escapeHtml(s);
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ==================== SANITISATION XSS STRICTE (HTML MATHÉMATIQUE) ==================== */
function phSanitizeMathHtml(htmlStr) {
  const raw = String(htmlStr == null ? '' : htmlStr);
  if (!raw || raw.indexOf('<') === -1) return _cloudEsc(raw);
  try {
    const ALLOWED_TAGS = new Set([
      'STRONG', 'B', 'EM', 'I', 'U', 'SUP', 'SUB', 'BR', 'SPAN', 'DIV', 'CODE',
      'MATH', 'MFRAC', 'MROW', 'MN', 'MI', 'MO', 'MSQRT', 'MSUP', 'MSUB', 'MTEXT', 'TABLE', 'TR', 'TD', 'TH'
    ]);
    const ALLOWED_ATTRS = new Set(['class', 'display']);
    const tpl = document.createElement('template');
    tpl.innerHTML = raw;
    const walk = (node) => {
      const children = Array.from(node.childNodes);
      for (const ch of children) {
        if (ch.nodeType === 1) {
          const tag = ch.tagName.toUpperCase();
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED' || tag === 'SVG' || tag === 'IMG' || tag === 'LINK') {
            ch.remove();
            continue;
          }
          if (!ALLOWED_TAGS.has(tag)) {
            const txt = document.createTextNode(ch.textContent || '');
            ch.replaceWith(txt);
            continue;
          }
          for (const attr of Array.from(ch.attributes)) {
            const nm = attr.name.toLowerCase();
            if (!ALLOWED_ATTRS.has(nm) || /^on/i.test(nm) || /javascript:/i.test(attr.value)) {
              ch.removeAttribute(attr.name);
            }
          }
          walk(ch);
        } else if (ch.nodeType === 8) {
          ch.remove();
        }
      }
    };
    walk(tpl.content);
    return tpl.innerHTML;
  } catch (e) {
    return _cloudEsc(raw.replace(/<[^>]+>/g, ''));
  }
}
window.phSanitizeMathHtml = phSanitizeMathHtml;

function _utf8ToBytes(str) {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(String(str || ''));
  const bin = unescape(encodeURIComponent(String(str || '')));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function _bytesToUtf8(bytes) {
  if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return decodeURIComponent(escape(bin));
}

function _bytesToBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function _base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/* ==================== TOASTS & MODALES PROPRES (SANS ALERT/CONFIRM/PROMPT NATIFS) ==================== */
function phUiToast(msg, kind) {
  let host = document.getElementById('phUiToastHost');
  if (!host) {
    host = document.createElement('div');
    host.id = 'phUiToastHost';
    host.style.cssText = 'position:fixed; bottom:20px; left:50%; transform:translateX(-50%); z-index:9900; display:flex; flex-direction:column; gap:8px; max-width:92vw; pointer-events:none;';
    document.body.appendChild(host);
  }
  const palette = kind === 'error'
    ? 'background:#7f1d1d; color:#fef2f2; border:1.5px solid #f87171;'
    : (kind === 'warn'
      ? 'background:#78350f; color:#fffbeb; border:1.5px solid #fbbf24;'
      : 'background:#064e3b; color:#ecfdf5; border:1.5px solid #34d399;');
  const el = document.createElement('div');
  el.setAttribute('role', 'status');
  el.style.cssText = `${palette} padding:10px 16px; border-radius:12px; font-size:0.86rem; font-weight:800; box-shadow:0 12px 30px rgba(0,0,0,0.38); pointer-events:auto; max-width:540px; text-align:center; font-family:system-ui,-apple-system,sans-serif;`;
  el.textContent = String(msg || '');
  host.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.25s ease'; setTimeout(() => el.remove(), 260); }, 3600);
}

function phUiConfirm(message, opts) {
  return new Promise((resolve) => {
    const title = (opts && opts.title) || 'Confirmation';
    const okLabel = (opts && opts.okLabel) || 'Confirmer';
    const danger = !!(opts && opts.danger);
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed; inset:0; z-index:9920; background:rgba(15,23,42,0.82); display:flex; align-items:center; justify-content:center; padding:14px;';
    ov.innerHTML = `
      <div role="dialog" aria-modal="true" style="background:#ffffff; color:#0f172a; border-radius:16px; max-width:440px; width:100%; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px; font-family:system-ui,-apple-system,sans-serif;">
        <strong style="font-size:1.02rem; color:${danger ? '#991b1b' : '#0f172a'};">${_cloudEsc(title)}</strong>
        <div style="font-size:0.88rem; color:#334155; font-weight:600; line-height:1.48; white-space:pre-line;">${_cloudEsc(message)}</div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">
          <button type="button" id="phDlgCancel" style="padding:8px 14px; border-radius:9px; border:1px solid #cbd5e1; background:#e2e8f0; color:#0f172a; font-weight:800; cursor:pointer;">Annuler</button>
          <button type="button" id="phDlgOk" style="padding:8px 16px; border-radius:9px; border:none; background:${danger ? '#dc2626' : '#2563eb'}; color:#ffffff; font-weight:800; cursor:pointer;">${_cloudEsc(okLabel)}</button>
        </div>
      </div>`;
    const close = (val) => { ov.remove(); resolve(val); };
    ov.addEventListener('click', (e) => { if (e.target === ov) close(false); });
    document.body.appendChild(ov);
    ov.querySelector('#phDlgCancel').onclick = () => close(false);
    const okBtn = ov.querySelector('#phDlgOk');
    okBtn.onclick = () => close(true);
    okBtn.focus();
  });
}

function phUiPrompt(message, defaultVal, opts) {
  return new Promise((resolve) => {
    const title = (opts && opts.title) || 'Saisie requise';
    const placeholder = (opts && opts.placeholder) || '';
    const okLabel = (opts && opts.okLabel) || 'Valider';
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed; inset:0; z-index:9920; background:rgba(15,23,42,0.82); display:flex; align-items:center; justify-content:center; padding:14px;';
    ov.innerHTML = `
      <div role="dialog" aria-modal="true" style="background:#ffffff; color:#0f172a; border-radius:16px; max-width:440px; width:100%; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px; font-family:system-ui,-apple-system,sans-serif;">
        <strong style="font-size:1.02rem; color:#0f172a;">${_cloudEsc(title)}</strong>
        <div style="font-size:0.86rem; color:#334155; font-weight:600; line-height:1.45;">${_cloudEsc(message)}</div>
        <input type="text" id="phDlgInp" value="${_cloudEsc(defaultVal || '')}" placeholder="${_cloudEsc(placeholder)}" style="width:100%; padding:9px 12px; border:2px solid #94a3b8; border-radius:10px; font-size:0.95rem; font-weight:800; color:#0f172a; background:#ffffff;">
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" id="phDlgCancel" style="padding:8px 14px; border-radius:9px; border:1px solid #cbd5e1; background:#e2e8f0; color:#0f172a; font-weight:800; cursor:pointer;">Annuler</button>
          <button type="button" id="phDlgOk" style="padding:8px 16px; border-radius:9px; border:none; background:#2563eb; color:#ffffff; font-weight:800; cursor:pointer;">${_cloudEsc(okLabel)}</button>
        </div>
      </div>`;
    const close = (val) => { ov.remove(); resolve(val); };
    ov.addEventListener('click', (e) => { if (e.target === ov) close(null); });
    document.body.appendChild(ov);
    const inp = ov.querySelector('#phDlgInp');
    ov.querySelector('#phDlgCancel').onclick = () => close(null);
    ov.querySelector('#phDlgOk').onclick = () => close(inp.value);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') close(inp.value);
      else if (e.key === 'Escape') close(null);
    });
    setTimeout(() => { inp.focus(); inp.select(); }, 20);
  });
}
window.phUiToast = phUiToast;
window.phUiConfirm = phUiConfirm;
window.phUiPrompt = phUiPrompt;

function getCloudConfig() {
  const def = getCloudDefaults();
  let saved = {};
  try {
    const raw = localStorage.getItem(PH_CLOUD_CFG_KEY);
    if (raw) saved = JSON.parse(raw) || {};
  } catch (e) {}
  return {
    mode: saved.mode || def.mode || 'supabase',
    supabaseUrl: String(saved.supabaseUrl || def.supabaseUrl || '').trim().replace(/\/+$/, ''),
    supabaseAnonKey: String(saved.supabaseAnonKey || def.supabaseAnonKey || '').trim(),
    webhookUrl: String(saved.webhookUrl || def.webhookUrl || '').trim(),
    webhookPublicToken: String(saved.webhookPublicToken || def.webhookPublicToken || '').trim()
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

function isTeacherSecretEphemeral() {
  try { return localStorage.getItem(PH_CLOUD_EPHEM_KEY) === '1'; } catch (e) { return false; }
}

function getTeacherSecret() {
  try {
    const sess = String(sessionStorage.getItem(PH_CLOUD_TEACHER_KEY) || '').trim();
    if (sess) return sess;
    if (isTeacherSecretEphemeral()) return '';
    return String(localStorage.getItem(PH_CLOUD_TEACHER_KEY) || '').trim();
  } catch (e) { return ''; }
}

function saveTeacherSecret(sec, ephemeral) {
  const clean = String(sec || '').trim();
  const isEphem = (typeof ephemeral === 'boolean') ? ephemeral : isTeacherSecretEphemeral();
  try {
    localStorage.setItem(PH_CLOUD_EPHEM_KEY, isEphem ? '1' : '0');
    if (isEphem) {
      localStorage.removeItem(PH_CLOUD_TEACHER_KEY);
      if (clean) sessionStorage.setItem(PH_CLOUD_TEACHER_KEY, clean);
      else sessionStorage.removeItem(PH_CLOUD_TEACHER_KEY);
    } else {
      sessionStorage.removeItem(PH_CLOUD_TEACHER_KEY);
      if (clean) localStorage.setItem(PH_CLOUD_TEACHER_KEY, clean);
      else localStorage.removeItem(PH_CLOUD_TEACHER_KEY);
    }
  } catch (e) {}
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
    const src = _utf8ToBytes('PH:' + cleanName);
    const key = `${code}|PH4E_FN_V1|HERMANN`;
    const out = new Uint8Array(src.length);
    for (let i = 0; i < src.length; i++) out[i] = src[i] ^ _phFnKeyByte(key, i);
    return 'v1:' + _bytesToBase64(out);
  } catch (e) { return ''; }
}

function decodeStudentFirstName(encoded, stuCode) {
  const raw = String(encoded || '').trim();
  const code = String(stuCode || '').trim().toUpperCase();
  if (!raw.startsWith('v1:') || code.length < 3) return '';
  try {
    const src = _base64ToBytes(raw.slice(3));
    const key = `${code}|PH4E_FN_V1|HERMANN`;
    const out = new Uint8Array(src.length);
    for (let i = 0; i < src.length; i++) out[i] = src[i] ^ _phFnKeyByte(key, i);
    const decoded = _bytesToUtf8(out);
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

function inferClassCodeFromName(clsName) {
  const s = String(clsName || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!s) return '4E';
  const m = s.match(/^([3456])E?([A-Z0-9]{1,3})$/);
  if (m) return m[1] + m[2];
  return s.slice(0, 5);
}

/* ==================== AUTO-CONFIG PAR LIEN MAGIQUE (?cloud=...) ==================== */
(function applyMagicCloudParam() {
  try {
    const params = new URLSearchParams(window.location.search);
    const enc = params.get('cloud');
    if (enc) {
      const jsonStr = _bytesToUtf8(_base64ToBytes(enc));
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
      if (k && k.startsWith(PH_EX_PREFIX) && !PH_EX_PREF_KEYS.has(k)) {
        const v = JSON.parse(localStorage.getItem(k) || '{}');
        if ((Number(v.xp) || 0) > 0 || (Number(v.bestScore) || 0) > 0) return true;
      }
    }
    const checkNonEmpty = ['ph_maths4e_belts_v1', 'ph_maths4e_boss_v1', 'ph_maths4e_padlock_v1', 'ph_maths4e_student_objectifs_v1', 'ph_maths4e_leitner_v1', 'ph_maths4e_games_ai_v1', 'ph_maths4e_mini_rounds_v1', 'ph_maths4e_meth_read_v1'];
    for (const k of checkNonEmpty) {
      const raw = localStorage.getItem(k);
      if (raw && raw.length > 12 && raw !== '{"beaten":{}}' && raw !== '{"total":0,"byCh":{}}') return true;
    }
  } catch (e) {}
  return false;
}

function clearLocalStudentProgress() {
  _phWithInternalWrite(() => {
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
      document.body && document.body.classList.remove('dys-mode');
    } catch (e) {}
  });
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
  try { if (typeof window.onExerciseurCloudSynced === 'function') window.onExerciseurCloudSynced(); } catch (e) {}
  try { updateStudentSyncBadgeUi(); } catch (e) {}
}

/* ==================== CAPTURE & FUSION COMPLÈTE DU COMPTE ÉLÈVE (ZERO PII) ==================== */
function captureStudentCloudState() {
  const state = { v: 2, updatedAt: new Date().toISOString(), keys: {}, ex: {} };
  const curCode = getStudentCloudCode();
  const curFn = getStudentCloudFirstName();
  if (curFn && curCode) {
    const enc = encodeStudentFirstName(curFn, curCode);
    if (enc) state.fnEnc = enc;
  } else if (curCode && window._phLastRemoteFnEnc && window._phLastRemoteFnEnc.code === curCode) {
    state.fnEnc = window._phLastRemoteFnEnc.val;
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
      if (k && k.startsWith(PH_EX_PREFIX) && !PH_EX_PREF_KEYS.has(k)) {
        const exId = k.slice(PH_EX_PREFIX.length);
        try {
          const parsed = JSON.parse(localStorage.getItem(k));
          if (parsed && typeof parsed === 'object') state.ex[exId] = parsed;
        } catch (e) {}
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

  _phWithInternalWrite(() => {
    // 1. Merge 12 exerciseurs + ateliers XP / bestScore (toujours conserver le max)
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
        updatedAt: (r.updatedAt && (!loc.updatedAt || r.updatedAt > loc.updatedAt)) ? r.updatedAt : (loc.updatedAt || new Date().toISOString())
      };
      if (merged.xp !== (Number(loc.xp) || 0) || merged.bestScore !== (Number(loc.bestScore) || 0)) {
        changed = true;
      }
      try { localStorage.setItem(PH_EX_PREFIX + exId, JSON.stringify(merged)); } catch (e) {}
    });

    // 2. Merge Ceintures & 3 DAN (union, meilleur score, union badges)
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

    // 3. Merge Gamification Ceintures (badges, combos, astuces, quêtes, bugs réparés)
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

    // 4. Merge Boss (beaten par chapitre + rebounds + memWins)
    if (rKeys.ph_maths4e_boss_v1 && typeof rKeys.ph_maths4e_boss_v1 === 'object') {
      let loc = { beaten: {}, rebounds: 0, memWins: 0 };
      try { loc = { ...loc, ...(JSON.parse(localStorage.getItem('ph_maths4e_boss_v1') || '{}') || {}) }; } catch (e) {}
      const rb = rKeys.ph_maths4e_boss_v1;
      const beaten = { ...(rb.beaten || {}) };
      Object.keys(loc.beaten || {}).forEach(ch => {
        const lEntry = loc.beaten[ch];
        const rEntry = beaten[ch];
        if (!rEntry || (Number(lEntry && lEntry.pct) || 0) >= (Number(rEntry && rEntry.pct) || 0)) {
          beaten[ch] = lEntry;
        }
      });
      const mergedBoss = {
        beaten,
        rebounds: Math.max(Number(loc.rebounds) || 0, Number(rb.rebounds) || 0),
        memWins: Math.max(Number(loc.memWins) || 0, Number(rb.memWins) || 0)
      };
      try { localStorage.setItem('ph_maths4e_boss_v1', JSON.stringify(mergedBoss)); } catch (e) {}
      changed = true;
    }

    // 5. Merge Cadenas, Fiches méthodes lues, Énigmes (unions)
    ['ph_maths4e_padlock_v1', 'ph_maths4e_meth_read_v1', 'ph_maths4e_enigmes_v1'].forEach(k => {
      if (rKeys[k] && typeof rKeys[k] === 'object') {
        let loc = {};
        try { loc = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) {}
        try { localStorage.setItem(k, JSON.stringify({ ...rKeys[k], ...loc })); changed = true; } catch (e) {}
      }
    });

    // 6. Merge Objectifs 4e & Flashcards 3D (conserver le niveau max par item)
    ['ph_maths4e_student_objectifs_v1', 'ph_maths4e_fc_mastery_v1'].forEach(k => {
      if (rKeys[k] && typeof rKeys[k] === 'object') {
        let loc = {};
        try { loc = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) {}
        const merged = { ...loc };
        Object.keys(rKeys[k]).forEach(id => {
          merged[id] = Math.max(Number(merged[id]) || 0, Number(rKeys[k][id]) || 0);
        });
        try { localStorage.setItem(k, JSON.stringify(merged)); changed = true; } catch (e) {}
      }
    });

    // 7. Merge Boîtes Leitner (Rituel 5 min)
    if (rKeys.ph_maths4e_leitner_v1 && typeof rKeys.ph_maths4e_leitner_v1 === 'object') {
      let loc = { streak: 0, lastDay: '', ritualsDone: 0, boxes: {} };
      try { loc = { ...loc, ...(JSON.parse(localStorage.getItem('ph_maths4e_leitner_v1') || '{}') || {}) }; } catch (e) {}
      const rl = rKeys.ph_maths4e_leitner_v1;
      const newerL = (rl.lastDay || '') > (loc.lastDay || '') ? rl : loc;
      const mergedBoxes = { ...(rl.boxes || {}) };
      Object.keys(loc.boxes || {}).forEach(num => {
        const lb = loc.boxes[num];
        const rb = mergedBoxes[num];
        if (!rb) { mergedBoxes[num] = lb; return; }
        const lTot = (Number(lb.ok) || 0) + (Number(lb.err) || 0);
        const rTot = (Number(rb.ok) || 0) + (Number(rb.err) || 0);
        if (lTot > rTot || (lTot === rTot && (Number(lb.box) || 1) >= (Number(rb.box) || 1))) {
          mergedBoxes[num] = lb;
        }
      });
      const mergedLeitner = {
        streak: (rl.lastDay === loc.lastDay) ? Math.max(Number(loc.streak) || 0, Number(rl.streak) || 0) : (Number(newerL.streak) || 0),
        lastDay: newerL.lastDay || '',
        ritualsDone: Math.max(Number(loc.ritualsDone) || 0, Number(rl.ritualsDone) || 0),
        boxes: mergedBoxes
      };
      try { localStorage.setItem('ph_maths4e_leitner_v1', JSON.stringify(mergedLeitner)); changed = true; } catch (e) {}
    }

    // 8. Merge Défi du jour (done + flamme quotidienne)
    if (rKeys.ph_maths4e_daily_done_v1 && typeof rKeys.ph_maths4e_daily_done_v1 === 'object') {
      let loc = {};
      try { loc = JSON.parse(localStorage.getItem('ph_maths4e_daily_done_v1') || '{}') || {}; } catch (e) {}
      const rd = rKeys.ph_maths4e_daily_done_v1;
      if (!loc.date || (rd.date || '') > loc.date || (rd.date === loc.date && (Number(rd.ok) || 0) > (Number(loc.ok) || 0))) {
        try { localStorage.setItem('ph_maths4e_daily_done_v1', JSON.stringify(rd)); changed = true; } catch (e) {}
      }
    }
    if (rKeys.ph_maths4e_daily_streak_v1 && typeof rKeys.ph_maths4e_daily_streak_v1 === 'object') {
      let loc = { streak: 0, bestStreak: 0, lastDoneDate: '', shieldUsedWeek: '', totalDays: 0 };
      try { loc = { ...loc, ...(JSON.parse(localStorage.getItem('ph_maths4e_daily_streak_v1') || '{}') || {}) }; } catch (e) {}
      const rs = rKeys.ph_maths4e_daily_streak_v1;
      const newer = (rs.lastDoneDate || '') > (loc.lastDoneDate || '') ? rs : loc;
      const mergedS = {
        ...newer,
        streak: (rs.lastDoneDate === loc.lastDoneDate) ? Math.max(Number(loc.streak) || 0, Number(rs.streak) || 0) : (Number(newer.streak) || 0),
        bestStreak: Math.max(Number(loc.bestStreak) || 0, Number(rs.bestStreak) || 0),
        totalDays: Math.max(Number(loc.totalDays) || 0, Number(rs.totalDays) || 0)
      };
      try { localStorage.setItem('ph_maths4e_daily_streak_v1', JSON.stringify(mergedS)); changed = true; } catch (e) {}
    }

    // 9. Merge Jeux vs IA
    if (rKeys.ph_maths4e_games_ai_v1 && typeof rKeys.ph_maths4e_games_ai_v1 === 'object') {
      let loc = { wins: 0, played: 0, byGame: {} };
      try { loc = { ...loc, ...(JSON.parse(localStorage.getItem('ph_maths4e_games_ai_v1') || '{}') || {}) }; } catch (e) {}
      const rg = rKeys.ph_maths4e_games_ai_v1;
      const byGame = { ...(loc.byGame || {}) };
      Object.keys(rg.byGame || {}).forEach(g => { byGame[g] = Math.max(Number(byGame[g]) || 0, Number(rg.byGame[g]) || 0); });
      const mergedAi = {
        wins: Math.max(Number(loc.wins) || 0, Number(rg.wins) || 0),
        played: Math.max(Number(loc.played) || 0, Number(rg.played) || 0),
        byGame
      };
      try { localStorage.setItem('ph_maths4e_games_ai_v1', JSON.stringify(mergedAi)); changed = true; } catch (e) {}
    }

    // 9b. Merge Mini-évals Flash (ph_maths4e_flash_evals_v1 — union par evalId, sans écraser les copies)
    if (rKeys.ph_maths4e_flash_evals_v1 && typeof rKeys.ph_maths4e_flash_evals_v1 === 'object') {
      let loc = {};
      try { loc = JSON.parse(localStorage.getItem('ph_maths4e_flash_evals_v1') || '{}') || {}; } catch (e) {}
      const rfe = rKeys.ph_maths4e_flash_evals_v1;
      Object.keys(rfe).forEach(evId => {
        const rv = rfe[evId];
        if (!rv || typeof rv !== 'object') return;
        const lv = loc[evId];
        if (!lv) {
          loc[evId] = rv;
          changed = true;
        } else {
          const maxAtt = Math.max(Number(lv.attempts) || 1, Number(rv.attempts) || 1);
          const best = (Number(rv.score) || 0) > (Number(lv.score) || 0) ? rv : lv;
          loc[evId] = { ...best, attempts: maxAtt };
          if (maxAtt !== lv.attempts || best !== lv) changed = true;
        }
      });
      try { localStorage.setItem('ph_maths4e_flash_evals_v1', JSON.stringify(loc)); } catch (e) {}
    }

    // 9c. Merge Compteur de Pièges Diagnostiqués (ph_maths4e_diag_counts_v1 — v235)
    if (rKeys.ph_maths4e_diag_counts_v1 && typeof rKeys.ph_maths4e_diag_counts_v1 === 'object') {
      let loc = {};
      try { loc = JSON.parse(localStorage.getItem('ph_maths4e_diag_counts_v1') || '{}') || {}; } catch (e) {}
      const rd = rKeys.ph_maths4e_diag_counts_v1;
      Object.keys(rd).forEach(tag => {
        const nextV = Math.max(Number(loc[tag]) || 0, Number(rd[tag]) || 0);
        if (nextV !== (Number(loc[tag]) || 0)) { loc[tag] = nextV; changed = true; }
      });
      try { localStorage.setItem('ph_maths4e_diag_counts_v1', JSON.stringify(loc)); } catch (e) {}
    }

    // 9d. Merge Calendrier d'assiduité 12 semaines (ph_maths4e_activity_days_v1 — v240)
    if (rKeys.ph_maths4e_activity_days_v1 && typeof rKeys.ph_maths4e_activity_days_v1 === 'object') {
      let loc = {};
      try { loc = JSON.parse(localStorage.getItem('ph_maths4e_activity_days_v1') || '{}') || {}; } catch (e) {}
      const rh = rKeys.ph_maths4e_activity_days_v1;
      Object.keys(rh).forEach(dayK => {
        const nextV = Math.max(Number(loc[dayK]) || 0, Number(rh[dayK]) || 0);
        if (nextV !== (Number(loc[dayK]) || 0)) { loc[dayK] = nextV; changed = true; }
      });
      try { localStorage.setItem('ph_maths4e_activity_days_v1', JSON.stringify(loc)); } catch (e) {}
    }

    // 10. Merge Parcours 4e Mini-défis (mini_rounds)
    if (rKeys.ph_maths4e_mini_rounds_v1 && typeof rKeys.ph_maths4e_mini_rounds_v1 === 'object') {
      let loc = { total: 0, byCh: {} };
      try { loc = { ...loc, ...(JSON.parse(localStorage.getItem('ph_maths4e_mini_rounds_v1') || '{}') || {}) }; } catch (e) {}
      const rm = rKeys.ph_maths4e_mini_rounds_v1;
      const byCh = { ...(loc.byCh || {}) };
      Object.keys(rm.byCh || {}).forEach(c => { byCh[c] = Math.max(Number(byCh[c]) || 0, Number(rm.byCh[c]) || 0); });
      const sumByCh = Object.values(byCh).reduce((a, b) => a + (Number(b) || 0), 0);
      const mergedMr = { total: Math.max(Number(loc.total) || 0, Number(rm.total) || 0, sumByCh), byCh };
      try { localStorage.setItem('ph_maths4e_mini_rounds_v1', JSON.stringify(mergedMr)); changed = true; } catch (e) {}
    }

    // 11. Merge Carnet d'erreurs / Bugs à réparer (avec sanitisation XSS stricte)
    if (Array.isArray(rKeys.ph_maths4e_error_notebook_v1)) {
      let loc = [];
      try { loc = JSON.parse(localStorage.getItem('ph_maths4e_error_notebook_v1') || '[]') || []; } catch (e) {}
      if (!loc.length && rKeys.ph_maths4e_error_notebook_v1.length) {
        const safeErrs = rKeys.ph_maths4e_error_notebook_v1.slice(0, 12).map(it => {
          if (!it || typeof it !== 'object') return null;
          return {
            key: String(it.key || '').slice(0, 80),
            source: String(it.source || 'Entraînement').slice(0, 64),
            title: String(it.title || 'Notion à revoir').slice(0, 100),
            autoNum: it.autoNum ? Number(it.autoNum) : null,
            question: phSanitizeMathHtml(it.question || ''),
            answer: phSanitizeMathHtml(it.answer || ''),
            detail: phSanitizeMathHtml(it.detail || ''),
            streakOk: Math.max(0, Math.min(2, Number(it.streakOk) || 0)),
            savedAt: String(it.savedAt || '').slice(0, 20)
          };
        }).filter(Boolean);
        try { localStorage.setItem('ph_maths4e_error_notebook_v1', JSON.stringify(safeErrs)); changed = true; } catch (e) {}
      }
    }

    // 12. Thème, dernière activité & préférences confort (si absents localement)
    if (typeof rKeys.ph_maths4e_stu_theme_v1 === 'string' && (!localStorage.getItem('ph_maths4e_stu_theme_v1') || localStorage.getItem('ph_maths4e_stu_theme_v1') === 'classic')) {
      try { localStorage.setItem('ph_maths4e_stu_theme_v1', rKeys.ph_maths4e_stu_theme_v1); changed = true; } catch (e) {}
    }
    ['ph_maths4e_stu_last_act_v1', 'ph_maths4e_stu_last_tab_v1', 'ph_maths4e_student_dys', 'ph_maths4e_student_mute_v1', 'ph_maths4e_zen_mode_v1', 'paul_hermann_exerciceur_v1_dysMode', 'paul_hermann_exerciceur_v1_ttsSlow'].forEach(k => {
      if (rKeys[k] !== undefined && localStorage.getItem(k) === null) {
        try {
          const val = (typeof rKeys[k] === 'string') ? rKeys[k] : JSON.stringify(rKeys[k]);
          localStorage.setItem(k, val);
          changed = true;
        } catch (e) {}
      }
    });
    if (localStorage.getItem('ph_maths4e_student_dys') === '1' && document.body) {
      document.body.classList.add('dys-mode');
    }
  });
  return changed;
}

/* ==================== COUCHE TRANSPORT : SUPABASE RPC + WEBHOOK N8N ==================== */
async function callSupabaseRpc(cfg, rpcName, payload, keepalive) {
  const url = `${cfg.supabaseUrl}/rest/v1/rpc/${rpcName}`;
  const bodyStr = JSON.stringify(payload || {});
  const fetchOpts = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': cfg.supabaseAnonKey,
      'Authorization': `Bearer ${cfg.supabaseAnonKey}`
    },
    body: bodyStr
  };
  if (keepalive && bodyStr.length < 55000) fetchOpts.keepalive = true;
  const resp = await fetch(url, fetchOpts);
  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    throw new Error(`Supabase ${resp.status}: ${txt.slice(0, 140)}`);
  }
  const ct = resp.headers.get('content-type') || '';
  if (ct.includes('application/json')) return await resp.json();
  return null;
}

async function callN8nWebhook(cfg, action, payload, teacherSecret, keepalive) {
  if (!cfg.webhookUrl) throw new Error('URL Webhook n8n non renseignée.');
  const bodyStr = JSON.stringify({
    action,
    payload,
    publicToken: cfg.webhookPublicToken || '',
    teacherSecret: teacherSecret || '',
    ts: new Date().toISOString()
  });
  const fetchOpts = {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: bodyStr
  };
  if (keepalive && bodyStr.length < 55000) fetchOpts.keepalive = true;
  // Requête CORS simple (text/plain sans en-tête personnalisé) : évite le blocage preflight OPTIONS sur n8n
  const resp = await fetch(cfg.webhookUrl, fetchOpts);
  if (!resp.ok) {
    const txt = await resp.text().catch(() => '');
    throw new Error(`Webhook n8n ${resp.status}: ${txt.slice(0, 140)}`);
  }
  const ct = resp.headers.get('content-type') || '';
  if (ct.includes('application/json')) return await resp.json();
  return { ok: true };
}

async function dispatchCloudAction(action, payload, teacherSecret, keepalive) {
  const cfg = getCloudConfig();
  if (!isCloudConfigured(cfg)) throw new Error('Cloud non configuré');

  if (cfg.mode === 'webhook') {
    return await callN8nWebhook(cfg, action, payload, teacherSecret, keepalive);
  }

  const rpcMap = {
    pull_profile: 'ph_pull_profile',
    push_profile: 'ph_push_profile',
    log_activity: 'ph_log_activity',
    teacher_dashboard: 'ph_teacher_dashboard',
    teacher_purge: 'ph_teacher_purge_all',
    teacher_register_codes: 'ph_teacher_register_codes',
    teacher_set_strict: 'ph_teacher_set_strict_codes',
    get_class_access: 'ph_get_class_access',
    teacher_set_class_access: 'ph_teacher_set_class_access',
    check_student_code: 'ph_check_student_code'
  };
  const rpcName = rpcMap[action];
  const res = await callSupabaseRpc(cfg, rpcName, payload, keepalive);

  // Mode Dual : miroir silencieux des écritures vers n8n sans bloquer l'élève
  if (cfg.mode === 'dual' && cfg.webhookUrl && (action === 'push_profile' || action === 'log_activity')) {
    callN8nWebhook(cfg, action, payload, null, keepalive).catch(() => {});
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

let phCloudFlushing = false;
async function flushCloudQueue(keepalive) {
  const cfg = getCloudConfig();
  if (!isCloudConfigured(cfg) || !navigator.onLine) {
    if (loadCloudQueue().length) phCloudStatusState = 'offline';
    updateStudentSyncBadgeUi();
    return;
  }
  if (phCloudFlushing && !keepalive) return;
  const q = loadCloudQueue();
  if (!q.length) return;
  phCloudFlushing = true;
  phCloudStatusState = 'syncing';
  updateStudentSyncBadgeUi();

  const remaining = [];
  for (let i = 0; i < q.length; i++) {
    try {
      await dispatchCloudAction(q[i].action, q[i].payload, null, !!keepalive);
    } catch (e) {
      remaining.push(...q.slice(i));
      phCloudStatusState = navigator.onLine ? 'error' : 'offline';
      phCloudLastMsg = e.message || 'Erreur réseau';
      break;
    }
  }
  _phWithInternalWrite(() => { saveCloudQueue(remaining); });
  if (!remaining.length) {
    phCloudStatusState = 'ok';
    _phWithInternalWrite(() => {
      try { localStorage.setItem(PH_CLOUD_META_KEY, JSON.stringify({ lastSync: new Date().toISOString() })); } catch (e) {}
    });
  }
  phCloudFlushing = false;
  updateStudentSyncBadgeUi();
}

function flushPendingCloudSyncNow(keepalive) {
  if (phPushDebounceTimer) {
    clearTimeout(phPushDebounceTimer);
    phPushDebounceTimer = null;
    const code = getStudentCloudCode();
    const cfg = getCloudConfig();
    if (code && isCloudConfigured(cfg)) {
      _phWithInternalWrite(() => {
        enqueueCloudItem({
          action: 'push_profile',
          payload: {
            p_student_code: code,
            p_class_code: inferClassCodeFromStudentCode(code),
            p_state: captureStudentCloudState()
          }
        });
      });
    }
  }
  flushCloudQueue(!!keepalive);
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
    _phWithInternalWrite(() => { enqueueCloudItem({ action: 'push_profile', payload }); });
    flushCloudQueue(false);
  };
  if (phPushDebounceTimer) clearTimeout(phPushDebounceTimer);
  if (immediate) doPush();
  else phPushDebounceTimer = setTimeout(doPush, 1200);
}

function logStudentCloudActivity(activityType, activityId, score, total, pct, badges) {
  try { if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1); } catch (e) {}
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
  _phWithInternalWrite(() => { enqueueCloudItem({ action: 'log_activity', payload }); });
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
        window._phLastRemoteFnEnc = { code, val: remote.fnEnc };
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

window.addEventListener('online', () => { flushCloudQueue(false); });
window.addEventListener('pagehide', () => { flushPendingCloudSyncNow(true); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushPendingCloudSyncNow(true);
});

/* ==================== INTERCEPTEUR AUTO-SYNC 100 % COMPTE ÉLÈVE ==================== */
(function installStudentAutoSyncInterceptor() {
  if (window._phCloudStorageHooked) return;
  if (typeof Storage === 'undefined' || !Storage.prototype || !Storage.prototype.setItem) return;
  window._phCloudStorageHooked = true;
  const origSetItem = Storage.prototype.setItem;
  const origRemoveItem = Storage.prototype.removeItem;

  function detectAndLogStudentMilestone(key, prevRaw, nextRaw) {
    try {
      if (key === 'ph_maths4e_boss_v1') {
        const prevB = (prevRaw ? JSON.parse(prevRaw).beaten : {}) || {};
        const nextB = (nextRaw ? JSON.parse(nextRaw).beaten : {}) || {};
        Object.keys(nextB).forEach(chId => {
          if (!prevB[chId] || (Number(nextB[chId].pct) || 0) > (Number(prevB[chId].pct) || 0)) {
            logStudentCloudActivity('BOSS', chId, Number(nextB[chId].ok) || 5, 5, Number(nextB[chId].pct) || 100, []);
          }
        });
      } else if (key === 'ph_maths4e_padlock_v1') {
        const prevP = prevRaw ? JSON.parse(prevRaw) : {};
        const nextP = nextRaw ? JSON.parse(nextRaw) : {};
        Object.keys(nextP).forEach(chId => {
          if (!prevP[chId]) logStudentCloudActivity('CADENAS', chId, 4, 4, 100, []);
        });
      } else if (key === 'ph_maths4e_games_ai_v1') {
        const prevG = prevRaw ? JSON.parse(prevRaw) : { wins: 0, byGame: {} };
        const nextG = nextRaw ? JSON.parse(nextRaw) : { wins: 0, byGame: {} };
        if ((Number(nextG.wins) || 0) > (Number(prevG.wins) || 0)) {
          let wonGame = 'ia';
          Object.keys(nextG.byGame || {}).forEach(g => {
            if ((Number(nextG.byGame[g]) || 0) > (Number((prevG.byGame || {})[g]) || 0)) wonGame = g;
          });
          logStudentCloudActivity('JEU_IA', wonGame, Number(nextG.wins) || 1, Number(nextG.played) || 1, Math.round(((Number(nextG.wins) || 1) / Math.max(1, Number(nextG.played) || 1)) * 100), []);
        }
      } else if (key === 'ph_maths4e_mini_rounds_v1') {
        const prevM = prevRaw ? JSON.parse(prevRaw) : { total: 0, byCh: {} };
        const nextM = nextRaw ? JSON.parse(nextRaw) : { total: 0, byCh: {} };
        if ((Number(nextM.total) || 0) > (Number(prevM.total) || 0)) {
          let chId = 'parcours';
          Object.keys(nextM.byCh || {}).forEach(c => {
            if ((Number(nextM.byCh[c]) || 0) > (Number((prevM.byCh || {})[c]) || 0)) chId = c;
          });
          logStudentCloudActivity('PARCOURS', chId, Number(nextM.total) || 1, 19, Math.min(100, Math.round(((Number(nextM.total) || 1) / 19) * 100)), []);
        }
      } else if (key === PH_EX_PREFIX + 'ex_dnb_automatismes' || key === PH_EX_PREFIX + 'ex_course_nombres' || key === PH_EX_PREFIX + 'ex_automatismes') {
        const prevE = prevRaw ? JSON.parse(prevRaw) : { xp: 0 };
        const nextE = nextRaw ? JSON.parse(nextRaw) : { xp: 0, bestScore: 0 };
        if ((Number(nextE.xp) || 0) > (Number(prevE.xp) || 0)) {
          const pct = Number(nextE.bestScore) || 0;
          if (key.endsWith('ex_dnb_automatismes')) logStudentCloudActivity('DNB', 'brevet', Math.round((pct / 100) * 12), 12, pct, []);
          else if (key.endsWith('ex_course_nombres')) logStudentCloudActivity('COURSE_NOMBRES', '30Q', Math.round((pct / 100) * 30), 30, pct, []);
          else logStudentCloudActivity('AUTOMATISMES', 'serie', pct, 100, pct, []);
        }
      }
    } catch (e) {}
  }

  Storage.prototype.setItem = function (key, value) {
    let prevRaw = null;
    const shouldWatch = !_phSyncInternalWrite && this === window.localStorage && _phIsSyncedStudentKey(key) && !(document.getElementById('viewHub') || document.getElementById('hubHomeView')) && !!getStudentCloudCode() && isCloudConfigured();
    if (shouldWatch) {
      try { prevRaw = this.getItem(key); } catch (e) {}
    }
    const res = origSetItem.call(this, key, value);
    if (shouldWatch && String(value) !== prevRaw) {
      detectAndLogStudentMilestone(key, prevRaw, String(value));
      scheduleStudentCloudPush(false);
    }
    return res;
  };

  Storage.prototype.removeItem = function (key) {
    const shouldWatch = !_phSyncInternalWrite && this === window.localStorage && _phIsSyncedStudentKey(key) && !(document.getElementById('viewHub') || document.getElementById('hubHomeView')) && !!getStudentCloudCode() && isCloudConfigured();
    const res = origRemoveItem.call(this, key);
    if (shouldWatch) {
      scheduleStudentCloudPush(false);
    }
    return res;
  };
})();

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
    <div style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:460px; width:100%; padding:18px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px; font-family:system-ui,-apple-system,sans-serif;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="font-size:1.04rem; color:#0f172a;">🔑 Mon compte élève anonyme</strong>
        <button type="button" class="btn btn-secondary" style="padding:4px 10px; border-radius:8px; border:1px solid #cbd5e1; background:#e2e8f0; color:#0f172a; font-weight:800; cursor:pointer;" onclick="document.getElementById('stuCloudCodeOverlay').style.display='none'">✕</button>
      </div>
      <div style="font-size:0.84rem; color:#475569; font-weight:600; line-height:1.45;">
        Saisis le code anonyme donné par ton professeur (ex : <code style="background:#f1f5f9; padding:1px 5px; border-radius:4px;">4A-7K2</code>).<br>
        Il sauvegarde automatiquement <strong>tout ton compte</strong> (parcours, 12 exerciseurs, ceintures, objectifs, boss, badges, thèmes) sur tous tes appareils.
      </div>
      <div style="display:flex; gap:8px;">
        <input type="text" id="stuCloudCodeInp" class="auto-draft-input" style="flex:1; padding:9px 12px; border:2px solid #94a3b8; border-radius:10px; background:#ffffff; color:#0f172a; font-family:monospace; font-weight:900; font-size:1.05rem; text-transform:uppercase; letter-spacing:0.08em; text-align:center;" value="${_cloudEsc(curCode)}" placeholder="Ex : 4A-7K2" onkeydown="if(event.key==='Enter') submitStudentCloudCode();">
        <button type="button" class="btn btn-primary" style="padding:9px 16px; border-radius:10px; border:none; background:#2563eb; color:#ffffff; font-weight:800; cursor:pointer;" onclick="submitStudentCloudCode()">Valider</button>
      </div>
      ${(!curCode && hasLocalStudentProgress()) ? `
        <label style="display:flex; align-items:flex-start; gap:7px; font-size:0.77rem; color:#475569; font-weight:600; background:#f8fafc; border:1px solid #cbd5e1; border-radius:9px; padding:7px 9px; cursor:pointer;">
          <input type="checkbox" id="stuCloudKeepLocalChk" style="margin-top:2px;">
          <span>Fusionner aussi la progression locale déjà présente sur cet appareil <em>(laisser décoché sur une tablette partagée ou pour repartir uniquement de ton profil cloud)</em>.</span>
        </label>` : ''}
      <div id="stuCloudCodeFeedback" style="font-size:0.82rem; font-weight:700; color:#334155;">
        ${!isCloudConfigured(cfg) ? 'ℹ️ La synchronisation classe n’est pas encore activée par le professeur.' : (curCode ? `✅ ${curFn ? `<strong>👋 Bonjour ${_cloudEsc(curFn)} !</strong> ` : ''}Connecté avec le code <code style="background:#f1f5f9; padding:1px 5px; border-radius:4px;">${_cloudEsc(curCode)}</code>.` : 'Saisis ton code pour charger ton compte personnel.')}
      </div>
      <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; border-top:1px solid #e2e8f0; padding-top:8px;">
        ${curCode ? `<button type="button" class="btn btn-secondary" style="padding:6px 11px; border-radius:8px; border:1px solid #fca5a5; background:#fef2f2; font-size:0.78rem; font-weight:800; color:#b91c1c; cursor:pointer;" onclick="disconnectStudentCloudCode()">Déconnecter &amp; vider cet appareil</button>` : '<span></span>'}
        <button type="button" class="btn btn-secondary" style="padding:6px 12px; border-radius:8px; border:1px solid #cbd5e1; background:#e2e8f0; color:#0f172a; font-weight:800; cursor:pointer;" onclick="document.getElementById('stuCloudCodeOverlay').style.display='none'">Fermer</button>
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
  if (window.PH_ACCESS && window.PH_ACCESS.ensureStudentLoginGate) {
    window.PH_ACCESS.ensureStudentLoginGate({ inExerciseur: !!document.getElementById('xp-counter') });
  }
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
  const header = ['Classe', 'Eleve', 'Code', 'Ceintures (/10)', 'Exerciseurs (/12)', 'Boss (/19)', 'Objectifs acquis', 'XP', 'Flamme (j)', 'Bugs en attente', 'Derniere synchro'];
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
    const upd = p.updated_at ? new Date(p.updated_at).toLocaleString('fr-FR') : '';
    lines.push([clsCode, codeToName[code] || code, code, beltsN, exPracticed, bossN, objAcq, xp, streak, bugs, upd].map(escCsv).join(';'));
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
                <span><strong>${_cloudEsc(l.activity_type)}</strong> ${_cloudEsc(l.activity_id || '')} → <strong>${l.score}/${l.total} (${l.pct}%)</strong></span>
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
            return `<tr><td>${_cloudEsc(dt)}</td><td><strong>${_cloudEsc(l.activity_type)}</strong></td><td>${_cloudEsc(l.activity_id || '')}</td><td><strong>${l.score}/${l.total} (${l.pct} %)</strong></td></tr>`;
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
  }
};

function _detectBestDiffThemeForClass() {
  const rows = _getFilteredCloudDashRowsForGroups();
  const scores = { relatifs: 0, fractions: 0, pythagore: 0, litteral: 0, puissances: 0 };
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
    });
  });
  const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  if (best && best[1] > 0) return best[0];
  if (typeof activeChapterId !== 'undefined') {
    if (activeChapterId === 'fractions') return 'fractions';
    if (activeChapterId === 'pythagore') return 'pythagore';
    if (activeChapterId === 'calcul-litteral-equations') return 'litteral';
    if (activeChapterId === 'puissances') return 'puissances';
  }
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
      <div class="corr-box"><strong>⭐ Parcours Soutien :</strong><ol style="margin:5px 0 0 18px;">${pack.n1.map(x => `<li>${_cloudEsc(x.a)}</li>`).join('')}</ol></div>
      <div class="corr-box"><strong>⭐⭐ Parcours Consolidation :</strong><ol style="margin:5px 0 0 18px;">${pack.n2.map(x => `<li>${_cloudEsc(x.a)}</li>`).join('')}</ol></div>
      <div class="corr-box"><strong>⭐⭐⭐ Parcours Approfondissement :</strong><ol style="margin:5px 0 0 18px;">${pack.n3.map(x => `<li>${_cloudEsc(x.a)}</li>`).join('')}</ol></div>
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

window.PH_CLOUD = {
  getConfig: getCloudConfig,
  isConfigured: isCloudConfigured,
  getStudentCode: getStudentCloudCode,
  getStudentFirstName: getStudentCloudFirstName,
  pullProfile: pullStudentCloudProfile,
  schedulePush: scheduleStudentCloudPush,
  logActivity: logStudentCloudActivity,
  flushQueue: flushCloudQueue,
  updateBadge: updateStudentSyncBadgeUi,
  dispatchAction: dispatchCloudAction
};
window.getTeacherSecret = getTeacherSecret;
window.saveTeacherSecret = saveTeacherSecret;
window.isTeacherSecretEphemeral = isTeacherSecretEphemeral;
window.setStudentCloudCode = setStudentCloudCode;
window.refreshStudentPortalUiAfterCloudChange = refreshStudentPortalUiAfterCloudChange;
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
window.openCloudStudentDetailModal = openCloudStudentDetailModal;
window.flushPendingCloudSyncNow = flushPendingCloudSyncNow;
window.toggleCloudStrictCodesFromModal = toggleCloudStrictCodesFromModal;
window.exportCloudDashboardCsv = exportCloudDashboardCsv;
window.launchTbiFlashForBlockingTopic = launchTbiFlashForBlockingTopic;
