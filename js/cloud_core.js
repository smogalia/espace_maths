/* ==========================================================================
 * MODULE DE SYNCHRONISATION CLOUD PSEUDONYMISÉE — COLLÈGE PAUL HERMANN (v248 — Socle Commun & Élève)
 * Compte élève complet : Parcours, 12 Exerciseurs, Ceintures, Boss, Cadenas,
 * Objectifs, Flashcards 3D, Leitner, Jeux vs IA, Thèmes & Confort (0 PII)
 * Architecture découplée : Supabase (EU) principal + Copie/Plan B Webhook n8n
 * ========================================================================== */

/* --- CONFIGURATION PUBLIQUE CHARGÉE DEPUIS js/cloud_config.js ---
 * Important : la configuration publique (URL Supabase, clé anon, URL Webhook n8n)
 * est isolée dans js/cloud_config.js (window.PH_CLOUD_DEFAULTS) afin de ne jamais
 * être écrasée lors des mises à jour de js/cloud_core.js.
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
  'ph_maths4e_scratch_turtle_done_v1',
  'ph_maths4e_escape_fournaise_v1',
  'ph_maths4e_reperage_stats_v1',
  'ph_maths4e_motus_stats_v1',
  'ph_maths4e_bataille_frac_v1',
  'ph_maths4e_barres_stats_v1',
  'ph_maths4e_fonctions_stats_v1',
  'ph_maths4e_cercle_stats_v1',
  'ph_maths4e_vitesse_stats_v1',
  'ph_maths4e_triangles_stats_v1',
  'ph_maths4e_probas_stats_v1',
  'ph_maths4e_volumes_stats_v1',
  'ph_maths4e_stats_ch08_v1',
  'ph_maths4e_arithmetique_stats_v1',
  'ph_maths4e_puissances_stats_v1',
  'ph_maths4e_cosinus_stats_v1',
  'ph_maths4e_prop_stats_v1',
  'ph_maths4e_pythagore_stats_v1',
  'ph_maths4e_relatifs_stats_v1',
  'ph_maths4e_litteral_stats_v1',
  'ph_maths4e_thales_stats_v1',
  'ph_maths4e_escape_mafate_v1',
  'ph_maths4e_studio_dnl_v1',
  'ph_maths4e_exam_retro_v1',
  'ph_maths4e_passerelle_v1',
  'ph_maths4e_formules_sprint_v1',
  'ph_maths4e_geo_const_v1',
  'ph_maths4e_prepare_ds_v1',
  'ph_maths4e_dc50_v1',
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
  try { if (typeof window.applyStudentFocusRepMode === 'function') window.applyStudentFocusRepMode(); } catch (e) {}
  try { if (typeof window.renderStudentMissionCards === 'function') window.renderStudentMissionCards(); } catch (e) {}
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
    ['ph_maths4e_padlock_v1', 'ph_maths4e_meth_read_v1', 'ph_maths4e_enigmes_v1', 'ph_maths4e_scratch_turtle_done_v1'].forEach(k => {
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

    // 6b. Merge Palmarès Escape Game Fournaise & Repérage sur Quadrillage (v275–v278)
    if (rKeys.ph_maths4e_escape_fournaise_v1 && typeof rKeys.ph_maths4e_escape_fournaise_v1 === 'object') {
      const re = rKeys.ph_maths4e_escape_fournaise_v1;
      let le = { runs: 0, bestFullSec: 0, bestExpressSec: 0, lastDate: '' };
      try { le = { ...le, ...(JSON.parse(localStorage.getItem('ph_maths4e_escape_fournaise_v1') || '{}') || {}) }; } catch (e) {}
      const pickMinPos = (a, b) => (a > 0 && b > 0) ? Math.min(a, b) : (a > 0 ? a : (b > 0 ? b : 0));
      const mergedE = {
        runs: Math.max(Number(le.runs) || 0, Number(re.runs) || 0),
        bestFullSec: pickMinPos(Number(le.bestFullSec) || 0, Number(re.bestFullSec) || 0),
        bestExpressSec: pickMinPos(Number(le.bestExpressSec) || 0, Number(re.bestExpressSec) || 0),
        lastDate: le.lastDate || re.lastDate || ''
      };
      try { localStorage.setItem('ph_maths4e_escape_fournaise_v1', JSON.stringify(mergedE)); changed = true; } catch (e) {}
    }
    if (rKeys.ph_maths4e_reperage_stats_v1 && typeof rKeys.ph_maths4e_reperage_stats_v1 === 'object') {
      const rr = rKeys.ph_maths4e_reperage_stats_v1;
      let lr = { ok: 0, total: 0, bestStreak: 0 };
      try { lr = { ...lr, ...(JSON.parse(localStorage.getItem('ph_maths4e_reperage_stats_v1') || '{}') || {}) }; } catch (e) {}
      const mergedR = {
        ok: Math.max(Number(lr.ok) || 0, Number(rr.ok) || 0),
        total: Math.max(Number(lr.total) || 0, Number(rr.total) || 0),
        bestStreak: Math.max(Number(lr.bestStreak) || 0, Number(rr.bestStreak) || 0)
      };
      try { localStorage.setItem('ph_maths4e_reperage_stats_v1', JSON.stringify(mergedR)); changed = true; } catch (e) {}
    }

    if (rKeys.ph_maths4e_motus_stats_v1 && typeof rKeys.ph_maths4e_motus_stats_v1 === 'object') {
      const rm = rKeys.ph_maths4e_motus_stats_v1;
      let lm = { played: 0, wins: 0, streak: 0, bestStreak: 0, dailyDoneDate: '' };
      try { lm = { ...lm, ...(JSON.parse(localStorage.getItem('ph_maths4e_motus_stats_v1') || '{}') || {}) }; } catch (e) {}
      const mergedM = {
        played: Math.max(Number(lm.played) || 0, Number(rm.played) || 0),
        wins: Math.max(Number(lm.wins) || 0, Number(rm.wins) || 0),
        streak: Math.max(Number(lm.streak) || 0, Number(rm.streak) || 0),
        bestStreak: Math.max(Number(lm.bestStreak) || 0, Number(rm.bestStreak) || 0),
        dailyDoneDate: (String(lm.dailyDoneDate || '') >= String(rm.dailyDoneDate || '')) ? String(lm.dailyDoneDate || '') : String(rm.dailyDoneDate || '')
      };
      try { localStorage.setItem('ph_maths4e_motus_stats_v1', JSON.stringify(mergedM)); changed = true; } catch (e) {}
    }

    if (rKeys.ph_maths4e_bataille_frac_v1 && typeof rKeys.ph_maths4e_bataille_frac_v1 === 'object') {
      const rb = rKeys.ph_maths4e_bataille_frac_v1;
      let lb = { played: 0, bestScore: 0, bestStreak: 0 };
      try { lb = { ...lb, ...(JSON.parse(localStorage.getItem('ph_maths4e_bataille_frac_v1') || '{}') || {}) }; } catch (e) {}
      const mergedBf = {
        played: Math.max(Number(lb.played) || 0, Number(rb.played) || 0),
        bestScore: Math.max(Number(lb.bestScore) || 0, Number(rb.bestScore) || 0),
        bestStreak: Math.max(Number(lb.bestStreak) || 0, Number(rb.bestStreak) || 0)
      };
      try { localStorage.setItem('ph_maths4e_bataille_frac_v1', JSON.stringify(mergedBf)); changed = true; } catch (e) {}
    }

    if (rKeys.ph_maths4e_barres_stats_v1 && typeof rKeys.ph_maths4e_barres_stats_v1 === 'object') {
      const rbr = rKeys.ph_maths4e_barres_stats_v1;
      let lbr = { ok: 0, total: 0, bestStreak: 0 };
      try { lbr = { ...lbr, ...(JSON.parse(localStorage.getItem('ph_maths4e_barres_stats_v1') || '{}') || {}) }; } catch (e) {}
      const mergedBr = {
        ok: Math.max(Number(lbr.ok) || 0, Number(rbr.ok) || 0),
        total: Math.max(Number(lbr.total) || 0, Number(rbr.total) || 0),
        bestStreak: Math.max(Number(lbr.bestStreak) || 0, Number(rbr.bestStreak) || 0)
      };
      try { localStorage.setItem('ph_maths4e_barres_stats_v1', JSON.stringify(mergedBr)); changed = true; } catch (e) {}
    }

    ['ph_maths4e_fonctions_stats_v1', 'ph_maths4e_cercle_stats_v1', 'ph_maths4e_vitesse_stats_v1', 'ph_maths4e_triangles_stats_v1', 'ph_maths4e_probas_stats_v1', 'ph_maths4e_volumes_stats_v1', 'ph_maths4e_stats_ch08_v1', 'ph_maths4e_arithmetique_stats_v1', 'ph_maths4e_puissances_stats_v1', 'ph_maths4e_cosinus_stats_v1', 'ph_maths4e_prop_stats_v1', 'ph_maths4e_pythagore_stats_v1', 'ph_maths4e_relatifs_stats_v1', 'ph_maths4e_litteral_stats_v1', 'ph_maths4e_thales_stats_v1'].forEach(k => {
      if (rKeys[k] && typeof rKeys[k] === 'object') {
        const rr = rKeys[k];
        let lr = { ok: 0, total: 0, bestStreak: 0 };
        try { lr = { ...lr, ...(JSON.parse(localStorage.getItem(k) || '{}') || {}) }; } catch (e) {}
        const merged = {
          ok: Math.max(Number(lr.ok) || 0, Number(rr.ok) || 0),
          total: Math.max(Number(lr.total) || 0, Number(rr.total) || 0),
          bestStreak: Math.max(Number(lr.bestStreak) || 0, Number(rr.bestStreak) || 0)
        };
        try { localStorage.setItem(k, JSON.stringify(merged)); changed = true; } catch (e) {}
      }
    });

    if (rKeys.ph_maths4e_escape_mafate_v1 && typeof rKeys.ph_maths4e_escape_mafate_v1 === 'object') {
      const re = rKeys.ph_maths4e_escape_mafate_v1;
      let le = { runs: 0, bestFullSec: 0, bestExpressSec: 0, lastDate: '' };
      try { le = { ...le, ...(JSON.parse(localStorage.getItem('ph_maths4e_escape_mafate_v1') || '{}') || {}) }; } catch (e) {}
      const minP = (a, b) => (a > 0 && b > 0) ? Math.min(a, b) : (a > 0 ? a : (b > 0 ? b : 0));
      try {
        localStorage.setItem('ph_maths4e_escape_mafate_v1', JSON.stringify({
          runs: Math.max(Number(le.runs) || 0, Number(re.runs) || 0),
          bestFullSec: minP(Number(le.bestFullSec) || 0, Number(re.bestFullSec) || 0),
          bestExpressSec: minP(Number(le.bestExpressSec) || 0, Number(re.bestExpressSec) || 0),
          lastDate: le.lastDate || re.lastDate || ''
        })); changed = true;
      } catch (e) {}
    }
    if (rKeys.ph_maths4e_studio_dnl_v1 && typeof rKeys.ph_maths4e_studio_dnl_v1 === 'object') {
      const rd = rKeys.ph_maths4e_studio_dnl_v1;
      let ld = { audioOk: 0, audioTot: 0, sprintBest: 0 };
      try { ld = { ...ld, ...(JSON.parse(localStorage.getItem('ph_maths4e_studio_dnl_v1') || '{}') || {}) }; } catch (e) {}
      try {
        localStorage.setItem('ph_maths4e_studio_dnl_v1', JSON.stringify({
          audioOk: Math.max(Number(ld.audioOk) || 0, Number(rd.audioOk) || 0),
          audioTot: Math.max(Number(ld.audioTot) || 0, Number(rd.audioTot) || 0),
          sprintBest: Math.max(Number(ld.sprintBest) || 0, Number(rd.sprintBest) || 0)
        })); changed = true;
      } catch (e) {}
    }
    if (rKeys.ph_maths4e_exam_retro_v1 && typeof rKeys.ph_maths4e_exam_retro_v1 === 'object') {
      let lr = {};
      try { lr = JSON.parse(localStorage.getItem('ph_maths4e_exam_retro_v1') || '{}') || {}; } catch (e) {}
      const merged = { ...lr };
      Object.keys(rKeys.ph_maths4e_exam_retro_v1).forEach(ek => {
        merged[ek] = { ...(rKeys.ph_maths4e_exam_retro_v1[ek] || {}), ...(merged[ek] || {}) };
      });
      try { localStorage.setItem('ph_maths4e_exam_retro_v1', JSON.stringify(merged)); changed = true; } catch (e) {}
    }

    if (rKeys.ph_maths4e_passerelle_v1 && typeof rKeys.ph_maths4e_passerelle_v1 === 'object') {
      const rp = rKeys.ph_maths4e_passerelle_v1;
      let lp = { doneIds: [], totalStepsOk: 0 };
      try { lp = { ...lp, ...(JSON.parse(localStorage.getItem('ph_maths4e_passerelle_v1') || '{}') || {}) }; } catch (e) {}
      try {
        localStorage.setItem('ph_maths4e_passerelle_v1', JSON.stringify({
          doneIds: Array.from(new Set([...(lp.doneIds || []), ...(rp.doneIds || [])])),
          totalStepsOk: Math.max(Number(lp.totalStepsOk) || 0, Number(rp.totalStepsOk) || 0)
        })); changed = true;
      } catch (e) {}
    }

    if (rKeys.ph_maths4e_formules_sprint_v1 && typeof rKeys.ph_maths4e_formules_sprint_v1 === 'object') {
      const rf = rKeys.ph_maths4e_formules_sprint_v1;
      let lf = { best60: 0, revOk: 0 };
      try { lf = { ...lf, ...(JSON.parse(localStorage.getItem('ph_maths4e_formules_sprint_v1') || '{}') || {}) }; } catch (e) {}
      try {
        localStorage.setItem('ph_maths4e_formules_sprint_v1', JSON.stringify({
          best60: Math.max(Number(lf.best60) || 0, Number(rf.best60) || 0),
          revOk: Math.max(Number(lf.revOk) || 0, Number(rf.revOk) || 0)
        })); changed = true;
      } catch (e) {}
    }

    if (rKeys.ph_maths4e_geo_const_v1 && typeof rKeys.ph_maths4e_geo_const_v1 === 'object') {
      const rg = rKeys.ph_maths4e_geo_const_v1;
      let lg = { ok: 0, total: 0 };
      try { lg = { ...lg, ...(JSON.parse(localStorage.getItem('ph_maths4e_geo_const_v1') || '{}') || {}) }; } catch (e) {}
      try {
        localStorage.setItem('ph_maths4e_geo_const_v1', JSON.stringify({
          ok: Math.max(Number(lg.ok) || 0, Number(rg.ok) || 0),
          total: Math.max(Number(lg.total) || 0, Number(rg.total) || 0)
        })); changed = true;
      } catch (e) {}
    }

    if (rKeys.ph_maths4e_prepare_ds_v1 && typeof rKeys.ph_maths4e_prepare_ds_v1 === 'object') {
      let lp = {};
      try { lp = JSON.parse(localStorage.getItem('ph_maths4e_prepare_ds_v1') || '{}') || {}; } catch (e) {}
      const merged = { ...lp };
      Object.keys(rKeys.ph_maths4e_prepare_ds_v1).forEach(cid => {
        const rc = rKeys.ph_maths4e_prepare_ds_v1[cid] || {};
        const lc = merged[cid] || { parts: {}, dsNote: null };
        const parts = { ...(lc.parts || {}) };
        Object.keys(rc.parts || {}).forEach(pid => {
          const rp = rc.parts[pid] || {};
          const lp2 = parts[pid] || { done: 0, ok: 0 };
          parts[pid] = { done: Math.max(Number(lp2.done) || 0, Number(rp.done) || 0), ok: Math.max(Number(lp2.ok) || 0, Number(rp.ok) || 0) };
        });
        const bestNote = (lc.dsNote !== null && lc.dsNote !== undefined && rc.dsNote !== null && rc.dsNote !== undefined)
          ? Math.max(Number(lc.dsNote), Number(rc.dsNote))
          : (lc.dsNote !== null && lc.dsNote !== undefined ? lc.dsNote : rc.dsNote);
        const tcDone = !!(lc.tcDone || rc.tcDone);
        const tcHints = (lc.tcHints !== undefined && lc.tcHints !== null && rc.tcHints !== undefined && rc.tcHints !== null)
          ? Math.min(Number(lc.tcHints), Number(rc.tcHints))
          : (lc.tcHints !== undefined && lc.tcHints !== null ? lc.tcHints : rc.tcHints);
        const tc2Done = !!(lc.tc2Done || rc.tc2Done);
        const tc2Hints = (lc.tc2Hints !== undefined && lc.tc2Hints !== null && rc.tc2Hints !== undefined && rc.tc2Hints !== null)
          ? Math.min(Number(lc.tc2Hints), Number(rc.tc2Hints))
          : (lc.tc2Hints !== undefined && lc.tc2Hints !== null ? lc.tc2Hints : rc.tc2Hints);
        merged[cid] = { parts, dsNote: bestNote, dsSub: lc.dsSub || rc.dsSub || 'A', tcDone, tcHints, tc2Done, tc2Hints };
      });
      try { localStorage.setItem('ph_maths4e_prepare_ds_v1', JSON.stringify(merged)); changed = true; } catch (e) {}
    }

    if (rKeys.ph_maths4e_dc50_v1 && typeof rKeys.ph_maths4e_dc50_v1 === 'object') {
      let ld = {};
      try { ld = JSON.parse(localStorage.getItem('ph_maths4e_dc50_v1') || '{}') || {}; } catch (e) {}
      const mergedDc = { ...ld };
      Object.keys(rKeys.ph_maths4e_dc50_v1).forEach(k => {
        mergedDc[k] = Math.max(Number(mergedDc[k]) || 0, Number(rKeys.ph_maths4e_dc50_v1[k]) || 0);
      });
      try { localStorage.setItem('ph_maths4e_dc50_v1', JSON.stringify(mergedDc)); changed = true; } catch (e) {}
    }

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
window.clearLocalStudentProgress = clearLocalStudentProgress;
window.flushPendingCloudSyncNow = flushPendingCloudSyncNow;
