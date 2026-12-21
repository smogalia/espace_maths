/* ==================== js/bundle_outils.js (v209 — 5 modules regroupés) ==================== */

/* --- BEGIN js/v136_addons.js --- */
/* ==========================================================================
 * MODULES v136 : CALCUL MENTAL DICTÉ (AUDIO), ROUE TBI, GLOSSAIRE FR/EN & MOTS MÊLÉS
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves) — 100 % hors-ligne
 * ========================================================================== */

/* ==========================================================================
 * 1. 🎙️ RITUEL « CALCUL MENTAL DICTÉ » (100 % AUDIO — WEB SPEECH fr-FR)
 * ========================================================================== */
const dictState = {
  targetElId: 'dictationModalBody', // 'dictationModalBody' (TBI) | 'stuDictationWrap' (Élèves)
  isStudent: false,
  phase: 'setup', // 'setup' | 'playing' | 'summary'
  theme: 'mix_mental',
  diff: 0,
  count: 10,
  tempoSec: 10,
  slowRate: false,
  questions: [],
  idx: 0,
  remSec: 10,
  speaking: false,
  speechSeq: 0,
  paused: false,
  timer: null,
  fallbackTimer: null,
  selfScore: null,
  valCode: ''
};

const DICT_THEMES = [
  { id: 'mix_mental',     label: '🧠 Mix Calcul Mental 4e (100 % oral)' },
  { id: 'tables',         label: '✖️ Tables, doubles, moitiés & compléments' },
  { id: 'relatifs_add',   label: '± Relatifs (+ et − uniquement)' },
  { id: 'relatifs_mul',   label: '± Relatifs (× et ÷ uniquement)' },
  { id: 'relatifs',       label: '± Relatifs (Toutes opérations)' },
  { id: 'mental_frac',    label: '🍰 Fractions simples & quotients mentaux' },
  { id: 'carres',         label: '√ Carrés & Racines carrées exactes' },
  { id: 'mental_pow10',   label: '🔟 Multiplier / Diviser par 10, 100, 1 000 & 10ⁿ' },
  { id: 'mental_pct',     label: '🏷️ Pourcentages mentaux (10 %, 25 %, 50 %, 20 %)' },
  { id: 'mental_eq',      label: '⚖️ Petites équations mentales (ax = b, x + a = b)' },
  { id: 'mix_all',        label: '🔀 Mix élargi (tout le programme 4e)' }
];

function genOralMentalQuestion(theme, diff = 0) {
  const rInt = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pk = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const mkFrac = (n, d) => (typeof window.frac === 'function' ? window.frac(n, d) : `${n}/${d}`);
  const fR = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const fP = (n) => (n < 0 ? `(−${Math.abs(n)})` : String(n));
  const spR = (n) => (n < 0 ? `moins ${Math.abs(n)}` : String(n));

  let t = theme;
  if (t === 'mix_mental') {
    t = pk(['tables', 'relatifs_add', 'relatifs_mul', 'mental_frac', 'carres', 'mental_pow10', 'mental_pct', 'mental_eq']);
  }

  if (t === 'mental_frac') {
    const mode = pk(['sameDenAdd', 'fracOfNum', 'quotient']);
    if (mode === 'sameDenAdd') {
      const d = pk([4, 5, 6, 7, 8, 9, 10]);
      const a = rInt(1, d - 1), b = rInt(1, d - 1);
      const op = pk(['+', '−']);
      const n1 = op === '−' ? Math.max(a, b) + 1 : a;
      const n2 = op === '−' ? Math.min(a, b) : b;
      const resN = op === '+' ? n1 + n2 : n1 - n2;
      const g = ((x, y) => { while (y) { const z = y; y = x % y; x = z; } return x || 1; })(resN, d);
      const ans = (d / g === 1) ? String(resN / g) : mkFrac(resN / g, d / g);
      return {
        q: `Calcule : ${mkFrac(n1, d)} ${op} ${mkFrac(n2, d)}`,
        a: ans,
        cat: '🍰 Fractions (oral)',
        explain: `Même dénominateur ${d} : ${n1} ${op} ${n2} = ${resN}, soit ${ans}.`,
        speech: `Combien font ${n1} sur ${d} ${op === '+' ? 'plus' : 'moins'} ${n2} sur ${d} ?`
      };
    }
    if (mode === 'fracOfNum') {
      const c = pk([
        { label: 'la moitié', n: 1, d: 2, v: pk([18, 24, 34, 46, 54, 72, 86]) },
        { label: 'le tiers', n: 1, d: 3, v: pk([15, 21, 27, 36, 45, 60]) },
        { label: 'le quart', n: 1, d: 4, v: pk([16, 24, 32, 48, 60, 80, 100]) },
        { label: 'les trois quarts', n: 3, d: 4, v: pk([12, 20, 24, 40, 80]) },
        { label: 'les deux tiers', n: 2, d: 3, v: pk([12, 18, 24, 30, 45]) }
      ]);
      const ans = (c.v / c.d) * c.n;
      return {
        q: `Calcule ${c.label} de ${c.v} (${mkFrac(c.n, c.d)} × ${c.v})`,
        a: String(ans),
        cat: '🍰 Fractions (oral)',
        explain: `(${c.v} ÷ ${c.d}) × ${c.n} = ${c.v / c.d} × ${c.n} = ${ans}.`,
        speech: `Combien vaut ${c.label} de ${c.v} ?`
      };
    }
    const d = pk([3, 4, 5, 7, 8, 9]);
    let n = rInt(2, 11);
    while (n % d === 0) n++;
    return {
      q: `Calcule : ${d} × ${mkFrac(n, d)}`,
      a: String(n),
      cat: '🍰 Fractions (oral)',
      explain: `Par définition du quotient, ${d} × ${mkFrac(n, d)} = ${n}.`,
      speech: `Combien font ${d} fois ${n} sur ${d} ?`
    };
  }

  if (t === 'mental_pow10') {
    const mode = pk(['mul10', 'div10', 'powProd']);
    if (mode === 'mul10') {
      const x = pk([2.4, 3.7, 0.45, 1.25, 0.08, 6.3, 12.5]);
      const k = pk([10, 100, 1000]);
      const ans = Math.round(x * k * 1000) / 1000;
      const xFr = String(x).replace('.', ',');
      const aFr = String(ans).replace('.', ',');
      return {
        q: `Calcule : ${xFr} × ${k}`,
        a: aFr,
        cat: '🔟 Puissances de 10',
        explain: `Multiplier par ${k} décale la virgule vers la droite → ${aFr}.`,
        speech: `Combien font ${xFr} fois ${k} ?`
      };
    }
    if (mode === 'div10') {
      const x = pk([45, 320, 7.5, 180, 64, 9]);
      const k = pk([10, 100]);
      const ans = Math.round((x / k) * 1000) / 1000;
      const xFr = String(x).replace('.', ',');
      const aFr = String(ans).replace('.', ',');
      return {
        q: `Calcule : ${xFr} ÷ ${k}`,
        a: aFr,
        cat: '🔟 Puissances de 10',
        explain: `Diviser par ${k} décale la virgule vers la gauche → ${aFr}.`,
        speech: `Combien font ${xFr} divisé par ${k} ?`
      };
    }
    const a = rInt(2, 5), b = rInt(1, 4);
    return {
      q: `Écris sous la forme d’une puissance de 10 : 10<sup>${a}</sup> × 10<sup>${b}</sup>`,
      a: `10<sup>${a + b}</sup>`,
      cat: '🔟 Puissances de 10',
      explain: `On additionne les exposants : ${a} + ${b} = ${a + b} → 10<sup>${a + b}</sup>.`,
      speech: `Écris sous la forme d'une puissance de 10 : 10 puissance ${a} fois 10 puissance ${b}.`
    };
  }

  if (t === 'mental_pct') {
    const c = pk([
      { p: 10, base: pk([30, 45, 60, 70, 85, 120, 250]) },
      { p: 50, base: pk([18, 26, 44, 68, 90, 140]) },
      { p: 25, base: pk([16, 24, 40, 60, 80, 120, 200]) },
      { p: 20, base: pk([25, 30, 40, 50, 80, 150]) }
    ]);
    const ans = Math.round(((c.p * c.base) / 100) * 100) / 100;
    const aFr = String(ans).replace('.', ',');
    return {
      q: `Calcule ${c.p} % de ${c.base} €`,
      a: `${aFr} €`,
      cat: '🏷️ Pourcentages (oral)',
      explain: `${c.p} % de ${c.base} = ${aFr} €`,
      speech: `Combien font ${c.p} pour cent de ${c.base} euros ?`
    };
  }

  if (t === 'mental_eq') {
    const mode = pk(['mul', 'add', 'sub']);
    if (mode === 'mul') {
      const a = pk([2, 3, 4, 5, 6, 7, 8, 9]);
      const x = rInt(2, 9);
      return {
        q: `Résous mentalement : ${a}x = ${a * x}`,
        a: `x = ${x}`,
        cat: '⚖️ Équation mentale',
        explain: `x = ${a * x} ÷ ${a} = ${x}.`,
        speech: `Trouve le nombre x tel que ${a} fois x égale ${a * x}.`
      };
    }
    if (mode === 'add') {
      const a = rInt(3, 14), x = rInt(2, 15);
      return {
        q: `Résous mentalement : x + ${a} = ${x + a}`,
        a: `x = ${x}`,
        cat: '⚖️ Équation mentale',
        explain: `x = ${x + a} − ${a} = ${x}.`,
        speech: `Trouve le nombre x tel que x plus ${a} égale ${x + a}.`
      };
    }
    const a = rInt(3, 12), x = rInt(8, 22);
    return {
      q: `Résous mentalement : x − ${a} = ${x - a}`,
      a: `x = ${x}`,
      cat: '⚖️ Équation mentale',
      explain: `x = ${x - a} + ${a} = ${x}.`,
      speech: `Trouve le nombre x tel que x moins ${a} égale ${x - a}.`
    };
  }

  if (t === 'relatifs_add') {
    const a = pk([-12, -9, -8, -7, -6, -5, -4, -3, 3, 4, 5, 6, 7, 8, 9]);
    const b = pk([-9, -8, -7, -6, -5, -4, -3, 4, 5, 6, 7, 8, 9]);
    const op = pk(['+', '−']);
    const ans = op === '+' ? a + b : a - b;
    return {
      q: `Calcule : ${fR(a)} ${op} ${fP(b)}`,
      a: fR(ans),
      cat: '± Relatifs (+ / −)',
      explain: `${fR(a)} ${op} ${fP(b)} = ${fR(ans)}.`,
      speech: `Combien font ${spR(a)} ${op === '+' ? 'plus' : 'moins'} ${spR(b)} ?`
    };
  }

  if (t === 'relatifs_mul') {
    const a = pk([-9, -8, -7, -6, -5, -4, -3, -2, 3, 4, 5, 6, 7, 8]);
    const b = pk([-8, -7, -6, -5, -4, -3, -2, 3, 4, 5, 6]);
    const ans = a * b;
    return {
      q: `Calcule : ${fR(a)} × ${fP(b)}`,
      a: fR(ans),
      cat: '± Relatifs (×)',
      explain: `${fR(a)} × ${fP(b)} = ${fR(ans)}.`,
      speech: `Combien font ${spR(a)} fois ${spR(b)} ?`
    };
  }

  // Fallback sur le moteur partagé (tables, carres, relatifs ou mix_all)
  const duelKey = (t === 'mix_all') ? 'mix' : t;
  const q = genDuelQuestion(duelKey, diff);
  return { q: q.q, a: q.options[q.correctIdx], cat: q.cat, explain: q.explain || '', speech: mathHtmlToFrenchSpeech(q.q) };
}

function mathHtmlToFrenchSpeech(html) {
  let s = String(html || '');
  s = s.replace(/<mfrac>\s*<mn>([^<]+)<\/mn>\s*<mn>([^<]+)<\/mn>\s*<\/mfrac>/gi, (_, a, b) => `${a} sur ${b}`);
  s = s.replace(/<mfrac>\s*<mrow>([\s\S]*?)<\/mrow>\s*<mrow>([\s\S]*?)<\/mrow>\s*<\/mfrac>/gi, (_, a, b) => `${a} sur ${b}`);
  s = s.replace(/<sup>\s*2\s*<\/sup>/gi, ' au carré ');
  s = s.replace(/<sup>\s*3\s*<\/sup>/gi, ' au cube ');
  s = s.replace(/<sup>([^<]+)<\/sup>/gi, ' puissance $1 ');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&nbsp;/g, ' ').replace(/&times;/g, ' fois ').replace(/&divide;/g, ' divisé par ').replace(/&minus;/g, ' moins ');
  s = s.replace(/√\s*(\d+)/g, 'racine carrée de $1');
  s = s.replace(/²/g, ' au carré ').replace(/³/g, ' au cube ');
  s = s.replace(/×/g, ' fois ').replace(/÷/g, ' divisé par ');
  s = s.replace(/(\d+)\s*\/\s*(\d+)/g, '$1 sur $2');
  s = s.replace(/[−–-]/g, ' moins ').replace(/\+/g, ' plus ').replace(/=/g, ' égale ');
  s = s.replace(/%/g, ' pour cent ').replace(/°/g, ' degrés ').replace(/€/g, ' euros ');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function stopDictationAudioAndTimer() {
  dictState.speechSeq++;
  dictState.speaking = false;
  if (dictState.timer) { clearInterval(dictState.timer); dictState.timer = null; }
  if (dictState.fallbackTimer) { clearTimeout(dictState.fallbackTimer); dictState.fallbackTimer = null; }
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
}

function speakDictationText(text, onFinished) {
  const seq = dictState.speechSeq;
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    if (dictState.fallbackTimer) { clearTimeout(dictState.fallbackTimer); dictState.fallbackTimer = null; }
    if (seq !== dictState.speechSeq) return;
    if (typeof onFinished === 'function') onFinished();
  };

  try {
    if (!window.speechSynthesis) {
      setTimeout(finish, 300);
      return false;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    u.rate = dictState.slowRate ? 0.82 : 0.96;
    u.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const frVoice = voices.find(v => /fr[-_]?FR/i.test(v.lang)) || voices.find(v => /^fr/i.test(v.lang));
    if (frVoice) u.voice = frVoice;
    u.onend = finish;
    u.onerror = finish;
    // Filet de sécurité si le moteur vocal ne déclenche pas onend
    const estMs = Math.max(4500, Math.round(String(text || '').length * (dictState.slowRate ? 135 : 105)));
    dictState.fallbackTimer = setTimeout(finish, estMs);
    window.speechSynthesis.speak(u);
    return true;
  } catch (e) {
    setTimeout(finish, 300);
    return false;
  }
}

function openDictationModal() {
  dictState.targetElId = 'dictationModalBody';
  dictState.isStudent = false;
  if (dictState.phase !== 'playing') dictState.phase = 'setup';
  renderDictationUI();
  const m = document.getElementById('dictationModal');
  if (m) m.classList.add('open');
}

function closeDictationModal() {
  stopDictationAudioAndTimer();
  dictState.phase = 'setup';
  const m = document.getElementById('dictationModal');
  if (m) m.classList.remove('open');
}

function startDictationSession(isStu = false) {
  stopDictationAudioAndTimer();
  dictState.isStudent = !!isStu;
  dictState.targetElId = isStu ? 'stuDictationWrap' : 'dictationModalBody';
  dictState.questions = Array.from({ length: dictState.count }, () => genOralMentalQuestion(dictState.theme, dictState.diff));
  dictState.idx = 0;
  dictState.paused = false;
  dictState.selfScore = null;
  dictState.valCode = '';
  dictState.phase = 'playing';
  runDictationStep();
}

function startDictationCountdownInterval() {
  if (dictState.timer) { clearInterval(dictState.timer); dictState.timer = null; }
  if (dictState.phase !== 'playing') return;
  dictState.speaking = false;
  const stEl = document.getElementById('dictStatusBadge');
  const cEl = document.getElementById('dictCountdownNum');
  if (stEl) stEl.textContent = '✍️ À vos ardoises ! Décompte en cours…';
  if (cEl) cEl.textContent = `${dictState.remSec} s`;

  dictState.timer = setInterval(() => {
    if (dictState.paused || dictState.speaking) return;
    dictState.remSec--;
    const numEl = document.getElementById('dictCountdownNum');
    const bEl = document.getElementById('dictCountdownBar');
    if (numEl) numEl.textContent = `${dictState.remSec} s`;
    if (bEl) bEl.style.width = `${Math.max(0, Math.round((dictState.remSec / dictState.tempoSec) * 100))}%`;
    if (dictState.remSec <= 0) {
      nextDictationStep();
    }
  }, 1000);
}

function runDictationStep() {
  stopDictationAudioAndTimer();
  if (dictState.phase !== 'playing') return;
  dictState.remSec = dictState.tempoSec;
  dictState.speaking = true;
  renderDictationUI();
  const cur = dictState.questions[dictState.idx];
  if (cur) {
    speakDictationText(`Question ${dictState.idx + 1}. ${cur.speech}`, () => {
      if (dictState.phase !== 'playing') return;
      startDictationCountdownInterval();
    });
  } else {
    startDictationCountdownInterval();
  }
}

function replayDictationCurrent() {
  const cur = dictState.questions[dictState.idx];
  if (!cur || dictState.phase !== 'playing') return;
  if (dictState.timer) { clearInterval(dictState.timer); dictState.timer = null; }
  dictState.speechSeq++;
  dictState.speaking = true;
  const stEl = document.getElementById('dictStatusBadge');
  if (stEl) stEl.textContent = '🎙️ Relecture de l’énoncé en cours… (chrono en pause)';
  speakDictationText(`Question ${dictState.idx + 1}. ${cur.speech}`, () => {
    if (dictState.phase !== 'playing') return;
    startDictationCountdownInterval();
  });
}

function toggleDictationPause() {
  dictState.paused = !dictState.paused;
  renderDictationUI();
}

function nextDictationStep() {
  stopDictationAudioAndTimer();
  if (dictState.idx < dictState.questions.length - 1) {
    dictState.idx++;
    runDictationStep();
  } else {
    dictState.phase = 'summary';
    speakDictationText('Dictée terminée ! Posez les stylos, voici la correction.');
    if (typeof playPickerWinner === 'function') playPickerWinner();
    renderDictationUI();
  }
}

function saveStudentDictationScore(val) {
  const s = Math.max(0, Math.min(dictState.count, parseInt(val, 10) || 0));
  dictState.selfScore = s;
  const pct = Math.round((s / dictState.count) * 100);
  if (typeof saveLocalExStats === 'function') saveLocalExStats('ex_calcul_dicte', s * 4 + 15, pct);
  if (typeof buildAutoValidationCode === 'function') dictState.valCode = buildAutoValidationCode(s, dictState.count, 'DIC');
  if (typeof renderPassportBar === 'function') renderPassportBar();
  renderDictationUI();
}

function copyDictationCode() {
  if (!dictState.valCode) return;
  const txt = `🎙️ Calcul Mental Dicté 4e : ${dictState.selfScore}/${dictState.count} — Code : ${dictState.valCode}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById('btnCopyDicCode');
  if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
}

function renderDictationUI() {
  const box = document.getElementById(dictState.targetElId);
  if (!box) return;
  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const selCls = dictState.isStudent ? 'auto-select' : 'hub-select';

  if (dictState.phase === 'setup') {
    box.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:14px; align-items:center; text-align:center; padding:8px 4px;">
        <div style="font-size:2.5rem;">🎙️</div>
        <div style="font-size:1.15rem; font-weight:900; color:#1e1b4b;">Calcul Mental Dicté — 100 % Audio (Ardoise / Cahier)</div>
        <div style="font-size:0.86rem; color:#475569; max-width:580px; font-weight:600; line-height:1.45;">
          Les calculs sont <strong>dictés à voix haute</strong> sans s'afficher à l'écran. Le <strong>chronomètre démarre automatiquement à la fin de l'énoncé</strong> pour laisser tout le temps de réflexion prévu !
        </div>
        ${!hasSpeech ? `<div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:10px; padding:8px 12px; font-size:0.82rem; color:#991b1b; font-weight:700;">⚠️ Synthèse vocale non détectée sur ce navigateur (essaie Chrome / Edge / Safari).</div>` : ''}
        <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; align-items:center; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px 14px; width:100%;">
          <select class="${selCls}" style="max-width:270px;" onchange="dictState.theme=this.value;">
            ${DICT_THEMES.map(t => `<option value="${t.id}" ${dictState.theme === t.id ? 'selected' : ''}>${t.label}</option>`).join('')}
          </select>
          <select class="${selCls}" onchange="dictState.count=Number(this.value);">
            ${[5, 10, 15].map(n => `<option value="${n}" ${dictState.count === n ? 'selected' : ''}>${n} questions</option>`).join('')}
          </select>
          <select class="${selCls}" onchange="dictState.tempoSec=Number(this.value);">
            <option value="6" ${dictState.tempoSec === 6 ? 'selected' : ''}>⚡ Rapide (6 s après lecture)</option>
            <option value="10" ${dictState.tempoSec === 10 ? 'selected' : ''}>⏱️ Standard (10 s après lecture)</option>
            <option value="15" ${dictState.tempoSec === 15 ? 'selected' : ''}>🐢 Confort (15 s après lecture)</option>
          </select>
          <label style="display:inline-flex; align-items:center; gap:5px; font-size:0.82rem; font-weight:800; cursor:pointer;">
            <input type="checkbox" ${dictState.slowRate ? 'checked' : ''} onchange="dictState.slowRate=this.checked;"> Voix lente
          </label>
        </div>
        <button type="button" class="btn btn-primary" style="padding:12px 28px; font-size:1.05rem;" onclick="startDictationSession(${dictState.isStudent})">🔊 Lancer la dictée audio</button>
      </div>`;
    return;
  }

  if (dictState.phase === 'playing') {
    const pct = Math.max(0, Math.round((dictState.remSec / dictState.tempoSec) * 100));
    box.innerHTML = `
      <div class="dict-stage">
        <div id="dictStatusBadge" style="font-size:0.86rem; font-weight:900; color:#7dd3fc; text-transform:uppercase; letter-spacing:0.5px;">
          ${dictState.speaking ? '🎙️ Lecture de l’énoncé en cours… (le chrono part juste après)' : '✍️ À vos ardoises ! Décompte en cours…'}
        </div>
        <div style="font-size:2.4rem; font-weight:900; color:#ffffff;">Question ${dictState.idx + 1} / ${dictState.questions.length}</div>
        <div id="dictCountdownNum" style="font-family:monospace; font-size:3.1rem; font-weight:900; color:#fde047;">${dictState.speaking ? '🔊 …' : `${dictState.remSec} s`}</div>
        <div style="width:100%; max-width:440px; height:12px; background:rgba(255,255,255,0.18); border-radius:999px; overflow:hidden;">
          <div id="dictCountdownBar" style="height:100%; width:${pct}%; background:linear-gradient(90deg,#38bdf8,#22c55e); transition:width 0.9s linear;"></div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; margin-top:6px;">
          <button type="button" class="btn btn-primary" onclick="replayDictationCurrent()">🔊 Répéter</button>
          <button type="button" class="btn ${dictState.paused ? 'btn-success' : 'btn-secondary'}" onclick="toggleDictationPause()">${dictState.paused ? '▶ Reprendre' : '⏸ Pause'}</button>
          <button type="button" class="btn btn-secondary" onclick="nextDictationStep()">⏭ Suivante</button>
          <button type="button" class="btn btn-danger" onclick="stopDictationAudioAndTimer(); dictState.phase='setup'; renderDictationUI();">✕ Arrêter</button>
        </div>
      </div>`;
    return;
  }

  // Summary / Full Correction
  box.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f0fdf4; border:2px solid #16a34a; border-radius:12px; padding:10px 14px;">
        <div style="font-size:1.02rem; font-weight:900; color:#14532d;">✅ Dictée terminée — Correction des ${dictState.questions.length} calculs</div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-primary" onclick="startDictationSession(${dictState.isStudent})">🔄 Nouvelle dictée</button>
          <button type="button" class="btn btn-secondary" onclick="dictState.phase='setup'; renderDictationUI();">⚙️ Réglages</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:8px; max-height:46vh; overflow-y:auto;">
        ${dictState.questions.map((it, i) => `
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-left:4px solid #4f46e5; border-radius:10px; padding:8px 11px;">
            <div style="font-size:0.74rem; font-weight:900; color:#4f46e5;">#${i + 1} • ${escapeHtml(it.cat)}</div>
            <div style="font-size:0.9rem; font-weight:700; color:#0f172a; margin:3px 0;">${it.q}</div>
            <div style="font-size:0.96rem; font-weight:900; color:#15803d;">➔ ${it.a}</div>
            ${it.explain ? `<div style="font-size:0.75rem; color:#64748b; margin-top:2px;">💡 ${it.explain}</div>` : ''}
          </div>`).join('')}
      </div>

      ${dictState.isStudent ? `
        <div style="background:#eef2ff; border:1.5px solid #818cf8; border-radius:12px; padding:10px 14px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
          ${dictState.selfScore === null ? `
            <div style="font-size:0.88rem; font-weight:800; color:#1e1b4b;">Combien de bonnes réponses as-tu trouvées sur ton ardoise ?</div>
            <div style="display:flex; gap:6px; align-items:center;">
              <input type="number" id="stuDictScoreIn" min="0" max="${dictState.count}" value="${Math.round(dictState.count * 0.8)}" class="auto-draft-input" style="width:72px; padding:5px 8px;">
              <strong>/ ${dictState.count}</strong>
              <button type="button" class="btn btn-success" onclick="saveStudentDictationScore(document.getElementById('stuDictScoreIn').value)">🏅 Enregistrer (+XP)</button>
            </div>
          ` : `
            <div style="font-weight:900; color:#15803d;">🏅 Score enregistré : ${dictState.selfScore} / ${dictState.count} (+${dictState.selfScore * 4 + 15} XP) !</div>
            ${dictState.valCode ? `<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <span style="font-family:monospace; font-weight:900; background:#fff; border:1px dashed #4f46e5; padding:4px 9px; border-radius:7px;">${escapeHtml(dictState.valCode)}</span>
              <button type="button" class="btn btn-primary" id="btnCopyDicCode" style="padding:5px 10px; font-size:0.8rem;" onclick="copyDictationCode()">📋 Copier mon code (Pronote)</button>
            </div>` : ''}
          `}
        </div>` : ''}
    </div>`;
}

/* ==========================================================================
 * 2. 🎡 ROUE DE LA FORTUNE TBI (ÉLÈVES PRÉSENTS, DÉFIS & THÈMES — v136)
 * ========================================================================== */
const wheelState = {
  mode: 'students', // 'students' | 'bonus' | 'themes'
  removeAfterPick: true,
  removedNames: new Set(),
  items: [],
  angle: 0,
  spinning: false,
  winner: ''
};

const WHEEL_COLORS = ['#ef4444','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ec4899','#14b8a6','#f97316','#6366f1','#84cc16','#06b6d4','#d946ef'];
const WHEEL_BONUS_ITEMS = [
  '⚡ Question Flash (+1 pt)', '🏆 +2 pts pour l’Îlot !', '✏️ Défi au tableau',
  '🛡️ Bouclier anti-erreur', '🔄 Vol de 1 pt à un îlot', '🎮 Choix du prochain jeu',
  '🎲 Double ou quitte !', '🤝 Joker aide d’un camarade'
];

function getWheelItemsForMode() {
  if (wheelState.mode === 'bonus') return [...WHEEL_BONUS_ITEMS];
  if (wheelState.mode === 'themes') {
    return (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS))
      ? CHAPTERS.map(c => `${c.tag.replace('Chapitre ', 'Ch.')} ${c.title.slice(0, 18)}`)
      : ['Relatifs', 'Fractions', 'Pythagore', 'Équations', 'Puissances', 'Thalès'];
  }
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : null;
  const abs = new Set((cls && cls.absent) || []);
  const present = ((cls && cls.students) || []).filter(s => !abs.has(s) && !wheelState.removedNames.has(s));
  return present.length ? present : ['Élève 1', 'Élève 2', 'Élève 3', 'Élève 4', 'Élève 5', 'Élève 6'];
}

function openWheelModal(mode = 'students') {
  wheelState.mode = mode;
  wheelState.winner = '';
  wheelState.spinning = false;
  wheelState.items = getWheelItemsForMode();
  const m = document.getElementById('wheelModal');
  if (m) m.classList.add('open');
  renderWheelModalUI();
  setTimeout(drawWheelCanvas, 20);
}

function closeWheelModal() {
  wheelState.spinning = false;
  const m = document.getElementById('wheelModal');
  if (m) m.classList.remove('open');
}

function setWheelMode(mode) {
  if (wheelState.spinning) return;
  wheelState.mode = mode;
  wheelState.winner = '';
  wheelState.items = getWheelItemsForMode();
  renderWheelModalUI();
  setTimeout(drawWheelCanvas, 20);
}

function resetWheelRemoved() {
  wheelState.removedNames.clear();
  wheelState.winner = '';
  wheelState.items = getWheelItemsForMode();
  renderWheelModalUI();
  setTimeout(drawWheelCanvas, 20);
}

function drawWheelCanvas() {
  const cvs = document.getElementById('wheelCanvas');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  const W = cvs.width, H = cvs.height;
  const cx = W / 2, cy = H / 2, R = Math.min(cx, cy) - 12;
  ctx.clearRect(0, 0, W, H);

  const items = wheelState.items.length ? wheelState.items : ['—'];
  const N = items.length;
  const slice = (Math.PI * 2) / N;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(wheelState.angle);

  for (let i = 0; i < N; i++) {
    const a0 = i * slice;
    const a1 = a0 + slice;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R, a0, a1);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.rotate(a0 + slice / 2);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    const fs = N > 22 ? 10 : (N > 14 ? 12 : 14);
    ctx.font = `900 ${fs}px system-ui, Arial, sans-serif`;
    const lbl = items[i].length > 18 ? items[i].slice(0, 17) + '…' : items[i];
    ctx.fillText(lbl, R - 14, 0);
    ctx.restore();
  }
  ctx.restore();

  // Moyeu central
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fde047';
  ctx.font = '900 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('★', cx, cy + 1);

  // Curseur flèche rouge en haut (à -PI/2)
  ctx.beginPath();
  ctx.moveTo(cx, 6);
  ctx.lineTo(cx - 14, 0);
  ctx.lineTo(cx + 14, 0);
  ctx.closePath();
  ctx.fillStyle = '#dc2626';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, 26);
  ctx.lineTo(cx - 12, 2);
  ctx.lineTo(cx + 12, 2);
  ctx.closePath();
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
}

function spinWheelTbi() {
  if (wheelState.spinning) return;
  wheelState.items = getWheelItemsForMode();
  if (!wheelState.items.length) return;
  wheelState.spinning = true;
  wheelState.winner = '';
  const winBox = document.getElementById('wheelWinnerBox');
  if (winBox) winBox.innerHTML = `<span style="color:#475569;">🎡 La roue tourne...</span>`;

  const startAng = wheelState.angle;
  const extraTurns = (5 + Math.random() * 3) * Math.PI * 2;
  const targetAng = startAng + extraTurns;
  const duration = 3600;
  const t0 = performance.now();
  const N = wheelState.items.length;
  const slice = (Math.PI * 2) / N;
  let lastSeg = -1;

  function step(now) {
    if (!wheelState.spinning) return;
    const p = Math.min(1, (now - t0) / duration);
    const ease = 1 - Math.pow(1 - p, 3.2);
    wheelState.angle = startAng + (targetAng - startAng) * ease;
    drawWheelCanvas();

    const norm = ((-Math.PI / 2 - wheelState.angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const seg = Math.floor(norm / slice) % N;
    if (seg !== lastSeg) {
      lastSeg = seg;
      if (typeof playPickerTone === 'function') playPickerTone(520 + (seg % 6) * 45, 0.03, 0.25);
    }

    if (p < 1) {
      requestAnimationFrame(step);
    } else {
      wheelState.spinning = false;
      const picked = wheelState.items[seg];
      wheelState.winner = picked;
      if (wheelState.mode === 'students' && wheelState.removeAfterPick) {
        wheelState.removedNames.add(picked);
      }
      if (typeof playPickerWinner === 'function') playPickerWinner();
      renderWheelModalUI();
      setTimeout(drawWheelCanvas, 15);
    }
  }
  requestAnimationFrame(step);
}

function renderWheelModalUI() {
  const body = document.getElementById('wheelModalBody');
  if (!body) return;
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : null;
  const clsName = cls ? cls.name : 'Classe';
  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn ${wheelState.mode === 'students' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setWheelMode('students')">👥 Élèves (${escapeHtml(clsName)})</button>
        <button type="button" class="btn ${wheelState.mode === 'bonus' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setWheelMode('bonus')">🎁 Défis &amp; Bonus Îlots</button>
        <button type="button" class="btn ${wheelState.mode === 'themes' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setWheelMode('themes')">📚 Thèmes 4e</button>
      </div>
      ${wheelState.mode === 'students' ? `
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <label style="font-size:0.8rem; font-weight:800; display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
            <input type="checkbox" ${wheelState.removeAfterPick ? 'checked' : ''} onchange="wheelState.removeAfterPick=this.checked;"> Retirer après passage
          </label>
          ${wheelState.removedNames.size ? `<button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.78rem;" onclick="resetWheelRemoved()">↺ Remettre (${wheelState.removedNames.size})</button>` : ''}
        </div>` : ''}
    </div>

    <div style="display:flex; flex-direction:column; align-items:center; gap:12px;">
      <canvas id="wheelCanvas" width="380" height="380" style="max-width:100%; height:auto; cursor:pointer;" onclick="spinWheelTbi()"></canvas>
      <div id="wheelWinnerBox" style="min-height:46px; display:flex; align-items:center; justify-content:center; width:100%; max-width:520px; background:${wheelState.winner ? 'linear-gradient(135deg,#fef3c7,#dcfce7)' : '#f8fafc'}; border:2px solid ${wheelState.winner ? '#16a34a' : '#cbd5e1'}; border-radius:12px; padding:8px 16px; font-size:1.18rem; font-weight:900; color:#14532d; text-align:center;">
        ${wheelState.winner ? `🎉 Résultat : ${escapeHtml(wheelState.winner)}` : 'Clique sur « Tourner la roue » ou directement sur la roue !'}
      </div>
      <button type="button" class="btn btn-flash" style="padding:12px 30px; font-size:1.08rem;" onclick="spinWheelTbi()">🎡 Tourner la roue !</button>
    </div>`;
}

/* ==========================================================================
 * 3. 📖 GLOSSAIRE MATHÉMATIQUE 4e (57 TERMES • OPTION BILINGUE FR / EN DNL)
 * ========================================================================== */
const GLOSSARY_4E = [
  { term: 'Proportionnalité', word: 'PROPORTIONNALITE', en: 'Proportionality', ch: 'produit-en-croix', def: 'Deux grandeurs dont on passe de l’une à l’autre en multipliant toujours par le même nombre.', ex: '3 kg → 12 € et 5 kg → 20 € (×4)' },
  { term: 'Coefficient', word: 'COEFFICIENT', en: 'Multiplier / Coefficient', ch: 'produit-en-croix', def: 'Nombre par lequel on multiplie une grandeur (ex : ×1,20 pour +20 %, ×0,80 pour −20 %).', ex: 'Augmenter de 15 % ⇔ ×1,15' },
  { term: 'Ratio', word: 'RATIO', en: 'Ratio', ch: 'produit-en-croix', def: 'Partage d’une quantité en parts égales selon une proportion a : b.', ex: 'Ratio 2 : 3 sur 50 € → 20 € et 30 €' },
  { term: 'Pourcentage', word: 'POURCENTAGE', en: 'Percentage', ch: 'produit-en-croix', def: 'Fraction de dénominateur 100 exprimant une part ou une évolution.', ex: '25 % = 25/100 = 0,25 = 1/4' },

  { term: 'Hypoténuse', word: 'HYPOTENUSE', en: 'Hypotenuse', ch: 'pythagore', def: 'Le plus long côté d’un triangle rectangle, situé en face de l’angle droit.', ex: 'Dans ABC rectangle en A, [BC] est l’hypoténuse' },
  { term: 'Réciproque', word: 'RECIPROQUE', en: 'Converse', ch: 'pythagore', def: 'Propriété « dans l’autre sens » permettant de prouver qu’un triangle est rectangle.', ex: 'Si BC² = AB² + AC² alors ABC est rectangle en A' },
  { term: 'Contraposée', word: 'CONTRAPOSEE', en: 'Contrapositive', ch: 'pythagore', def: 'Raisonnement permettant de prouver qu’un triangle n’est PAS rectangle lorsque l’égalité est fausse.', ex: 'Si BC² ≠ AB² + AC² alors ABC n’est pas rectangle' },
  { term: 'Racine carrée', word: 'RACINE', en: 'Square root', ch: 'pythagore', def: 'Nombre positif dont le carré donne le nombre de départ (noté √a).', ex: '√49 = 7 car 7² = 49' },

  { term: 'Opposé', word: 'OPPOSE', en: 'Opposite / Additive inverse', ch: 'nombres-relatifs', def: 'Nombre ayant la même distance à zéro mais le signe contraire (leur somme vaut 0).', ex: 'L’opposé de −7 est +7' },
  { term: 'Relatif', word: 'RELATIF', en: 'Signed number / Integer', ch: 'nombres-relatifs', def: 'Nombre muni d’un signe positif (+) ou négatif (−).', ex: '−12 ; −3,5 ; 0 ; +8' },
  { term: 'Produit', word: 'PRODUIT', en: 'Product', ch: 'nombres-relatifs', def: 'Résultat d’une multiplication (mêmes signes → +, signes contraires → −).', ex: '(−4) × (−5) = +20' },
  { term: 'Quotient', word: 'QUOTIENT', en: 'Quotient', ch: 'nombres-relatifs', def: 'Résultat d’une division.', ex: '−18 ÷ 3 = −6' },

  { term: 'Numérateur', word: 'NUMERATEUR', en: 'Numerator', ch: 'fractions', def: 'Nombre situé au-dessus de la barre de fraction (nombre de parts prises).', ex: 'Dans 5/8, le numérateur est 5' },
  { term: 'Dénominateur', word: 'DENOMINATEUR', en: 'Denominator', ch: 'fractions', def: 'Nombre non nul situé sous la barre de fraction (nombre de parts égales dans l’unité).', ex: 'Dans 5/8, le dénominateur est 8' },
  { term: 'Inverse', word: 'INVERSE', en: 'Reciprocal', ch: 'fractions', def: 'Deux nombres non nuls dont le produit vaut 1 : l’inverse de a/b est b/a.', ex: 'L’inverse de 3/7 est 7/3' },
  { term: 'Irréductible', word: 'IRREDUCTIBLE', en: 'Simplified / Irreducible', ch: 'fractions', def: 'Fraction qu’on ne peut plus simplifier (numérateur et dénominateur sans diviseur commun > 1).', ex: '12/18 simplifiée donne 2/3' },

  { term: 'Développer', word: 'DEVELOPPER', en: 'Expand', ch: 'calcul-litteral-equations', def: 'Transformer un produit en somme ou en différence grâce à la distributivité.', ex: '3(x + 4) = 3x + 12' },
  { term: 'Factoriser', word: 'FACTORISER', en: 'Factorise', ch: 'calcul-litteral-equations', def: 'Transformer une somme ou une différence en un produit en mettant un facteur commun devant.', ex: '5x + 15 = 5(x + 3)' },
  { term: 'Réduire', word: 'REDUIRE', en: 'Collect like terms / Simplify', ch: 'calcul-litteral-equations', def: 'Regrouper les termes de même famille (x², x, nombres) pour écrire plus simplement.', ex: '4x + 3 + 2x − 1 = 6x + 2' },
  { term: 'Équation', word: 'EQUATION', en: 'Equation', ch: 'calcul-litteral-equations', def: 'Égalité contenant une inconnue (souvent x) dont on cherche la ou les valeurs solutions.', ex: '3x + 2 = 14 ⇒ x = 4' },
  { term: 'Inconnue', word: 'INCONNUE', en: 'Unknown', ch: 'calcul-litteral-equations', def: 'Lettre représentant un nombre cherché dans une équation.', ex: 'Dans 2x − 5 = 9, l’inconnue est x' },

  { term: 'Exposant', word: 'EXPOSANT', en: 'Exponent / Index', ch: 'puissances', def: 'Petit nombre placé en haut à droite indiquant combien de fois on multiplie la base.', ex: 'Dans 10⁴, l’exposant est 4' },
  { term: 'Puissance', word: 'PUISSANCE', en: 'Power', ch: 'puissances', def: 'Produit d’un même facteur répété n fois (aⁿ).', ex: '2⁵ = 2×2×2×2×2 = 32' },
  { term: 'Scientifique', word: 'SCIENTIFIQUE', en: 'Standard form / Scientific notation', ch: 'puissances', def: 'Écriture d’un nombre sous la forme a × 10ⁿ avec 1 ≤ a < 10.', ex: '45 000 = 4,5 × 10⁴' },

  { term: 'Parallèles', word: 'PARALLELES', en: 'Parallel lines', ch: 'thales', def: 'Droites qui ne se coupent jamais (condition indispensable pour appliquer Thalès).', ex: '(MN) // (BC)' },
  { term: 'Sécantes', word: 'SECANTES', en: 'Intersecting lines', ch: 'thales', def: 'Droites qui se coupent en un point unique (le sommet commun dans Thalès).', ex: '(BM) et (CN) sont sécantes en A' },
  { term: 'Rapport', word: 'RAPPORT', en: 'Ratio / Scale factor', ch: 'thales', def: 'Quotient de deux longueurs correspondantes dans deux triangles emboîtés.', ex: 'AM / AB = AN / AC = MN / BC' },

  { term: 'Moyenne', word: 'MOYENNE', en: 'Mean / Average', ch: 'statistiques', def: 'Somme de toutes les valeurs divisée par l’effectif total.', ex: 'Moyenne de 8 ; 12 ; 16 = 12' },
  { term: 'Médiane', word: 'MEDIANE', en: 'Median', ch: 'statistiques', def: 'Valeur qui partage une série RANGÉE dans l’ordre croissant en deux moitiés de même effectif.', ex: 'Médiane de 4 ; 9 ; 15 = 9' },
  { term: 'Étendue', word: 'ETENDUE', en: 'Range', ch: 'statistiques', def: 'Différence entre la plus grande valeur et la plus petite valeur d’une série.', ex: 'Max 18 − Min 5 = 13' },
  { term: 'Effectif', word: 'EFFECTIF', en: 'Frequency', ch: 'statistiques', def: 'Nombre de fois qu’une valeur apparaît dans une série statistique.', ex: 'Effectif total N = 25 élèves' },

  { term: 'Issue', word: 'ISSUE', en: 'Outcome', ch: 'probabilites', def: 'Résultat possible d’une expérience aléatoire.', ex: 'Dé à 6 faces → 6 issues (1 à 6)' },
  { term: 'Événement', word: 'EVENEMENT', en: 'Event', ch: 'probabilites', def: 'Ensemble d’issues réalisant une condition donnée.', ex: '« Obtenir un nombre pair » = {2 ; 4 ; 6}' },
  { term: 'Fréquence', word: 'FREQUENCE', en: 'Relative frequency', ch: 'probabilites', def: 'Effectif d’une issue divisé par le nombre total de répétitions (tend vers P quand N grandit).', ex: '48 piles sur 100 lancers → f = 0,48' },
  { term: 'Contraire', word: 'CONTRAIRE', en: 'Complementary event', ch: 'probabilites', def: 'Événement « non A » qui se réalise quand A ne se réalise pas : P(non A) = 1 − P(A).', ex: 'Si P(A) = 0,3 alors P(non A) = 0,7' },

  { term: 'Pyramide', word: 'PYRAMIDE', en: 'Pyramid', ch: 'espace-volumes', def: 'Solide pointu ayant un polygone pour base et des faces latérales triangulaires : V = (B×h)÷3.', ex: 'Base carrée 4 cm, h = 6 cm → V = 32 cm³' },
  { term: 'Cône', word: 'CONE', en: 'Cone', ch: 'espace-volumes', def: 'Solide de révolution à base circulaire et sommet pointu : V = (π × r² × h) ÷ 3.', ex: 'Rayon 3 cm, h = 5 cm → V = 15π cm³' },
  { term: 'Hauteur', word: 'HAUTEUR', en: 'Height / Altitude', ch: 'espace-volumes', def: 'Segment perpendiculaire à la base reliant le sommet au plan de la base.', ex: 'SO ⊥ base' },
  { term: 'Patron', word: 'PATRON', en: 'Net (of a 3D solid)', ch: 'espace-volumes', def: 'Figure plane qui, après découpage et pliage, permet de reconstruire un solide en 3D.', ex: 'Patron d’une pyramide : 1 carré + 4 triangles' },

  { term: 'Cosinus', word: 'COSINUS', en: 'Cosine', ch: 'cosinus', def: 'Dans un triangle rectangle, quotient du côté adjacent à l’angle aigu par l’hypoténuse.', ex: 'cos(60°) = 0,5' },
  { term: 'Adjacent', word: 'ADJACENT', en: 'Adjacent side', ch: 'cosinus', def: 'Côté de l’angle droit qui touche l’angle aigu étudié.', ex: 'Dans ABC rect. en A, [AB] est adjacent à B̂' },
  { term: 'Aigu', word: 'AIGU', en: 'Acute angle', ch: 'cosinus', def: 'Angle dont la mesure est strictement comprise entre 0° et 90°.', ex: '35° est un angle aigu' },

  { term: 'Translation', word: 'TRANSLATION', en: 'Translation', ch: 'transformations', def: 'Glissement rectiligne d’une figure sans la tourner ni la retourner.', ex: 'Glisser de 4 carreaux vers la droite' },
  { term: 'Rotation', word: 'ROTATION', en: 'Rotation', ch: 'transformations', def: 'Mouvement qui fait tourner une figure autour d’un centre, d’un angle et dans un sens donnés.', ex: 'Quart de tour = rotation de 90°' },

  { term: 'Vitesse', word: 'VITESSE', en: 'Speed', ch: 'grandeurs-composees', def: 'Grandeur quotient égale à la distance parcourue divisée par la durée : v = d ÷ t.', ex: '120 km en 1,5 h → v = 80 km/h' },
  { term: 'Distance', word: 'DISTANCE', en: 'Distance', ch: 'grandeurs-composees', def: 'Longueur parcourue pendant un trajet : d = v × t.', ex: '90 km/h pendant 2 h → 180 km' },

  { term: 'Premier', word: 'PREMIER', en: 'Prime number', ch: 'arithmetique', def: 'Nombre entier qui n’a exactement que deux diviseurs : 1 et lui-même.', ex: '2, 3, 5, 7, 11, 13, 17, 19…' },
  { term: 'Diviseur', word: 'DIVISEUR', en: 'Divisor / Factor', ch: 'arithmetique', def: 'Entier b qui divise a avec un reste égal à 0.', ex: '6 est un diviseur de 24 car 24 = 6 × 4' },
  { term: 'Multiple', word: 'MULTIPLE', en: 'Multiple', ch: 'arithmetique', def: 'Nombre obtenu en multipliant un entier par un autre entier.', ex: '35 est un multiple de 5 et de 7' },

  { term: 'Homologue', word: 'HOMOLOGUE', en: 'Corresponding', ch: 'triangles-egaux', def: 'Côté, sommet ou angle qui se superpose à un autre dans deux triangles égaux.', ex: 'Si ABC et DEF sont égaux, [AB] et [DE] sont homologues' },
  { term: 'Égaux', word: 'EGAUX', en: 'Congruent triangles', ch: 'triangles-egaux', def: 'Triangles superposables ayant les mêmes longueurs de côtés et les mêmes angles (CCC, CAC, ACA).', ex: 'Cas CAC : 2 côtés + angle compris' },

  { term: 'Image', word: 'IMAGE', en: 'Output / Image f(x)', ch: 'notion-fonction', def: 'Résultat f(x) obtenu en sortie de la fonction pour un nombre x donné.', ex: 'Pour f(x) = 3x, l’image de 4 est 12' },
  { term: 'Antécédent', word: 'ANTECEDENT', en: 'Input / Pre-image', ch: 'notion-fonction', def: 'Nombre de départ x dont l’image par la fonction vaut une valeur donnée.', ex: 'Pour f(x) = 3x, l’antécédent de 12 est 4' },
  { term: 'Abscisse', word: 'ABSCISSE', en: 'x-coordinate', ch: 'notion-fonction', def: 'Première coordonnée d’un point, lue sur l’axe horizontal.', ex: 'Dans A(−2 ; 5), l’abscisse est −2' },
  { term: 'Ordonnée', word: 'ORDONNEE', en: 'y-coordinate', ch: 'notion-fonction', def: 'Seconde coordonnée d’un point, lue sur l’axe vertical.', ex: 'Dans A(−2 ; 5), l’ordonnée est 5' },

  { term: 'Médiane (géom.)', word: 'MEDIANE', en: 'Median (geometry)', ch: 'milieux-cercle-circonscrit', def: 'Segment reliant un sommet d’un triangle au milieu du côté opposé (= Hypoténuse ÷ 2 si rect.).', ex: 'OC = OA = OB = Rayon' },
  { term: 'Circonscrit', word: 'CIRCONSCRIT', en: 'Circumcircle', ch: 'milieux-cercle-circonscrit', def: 'Cercle qui passe par les 3 sommets d’un triangle (centre = milieu de l’hypoténuse si rect.).', ex: 'Diamètre = hypoténuse [BC]' },
  { term: 'Variable', word: 'VARIABLE', en: 'Variable', ch: 'pensee-informatique-scratch', def: 'Boîte mémoire nommée dans un programme Scratch pouvant stocker et modifier un nombre.', ex: 'mettre score à 0 ; ajouter 1 à score' },
  { term: 'Boucle', word: 'BOUCLE', en: 'Loop', ch: 'pensee-informatique-scratch', def: 'Instruction permettant de répéter automatiquement plusieurs fois les mêmes blocs.', ex: 'répéter 4 fois [avancer ; tourner 90°]' }
];

const glossaryUIState = {
  tab: 'glossary', // 'glossary' | 'wordsearch'
  chFilter: 'all',
  search: '',
  bilingual: false,
  isStudent: false
};

function openGlossaryModal(tab = 'glossary', isStu = false) {
  glossaryUIState.tab = tab;
  glossaryUIState.isStudent = !!isStu;
  const m = document.getElementById('glossaryModal');
  if (m) m.classList.add('open');
  if (tab === 'wordsearch' && !wsState.grid.length) regenerateWordSearch();
  renderGlossaryModal();
}

function closeGlossaryModal() {
  const m = document.getElementById('glossaryModal');
  if (m) m.classList.remove('open');
}

/* ---------- 4. 🔤 GÉNÉRATEUR DE MOTS MÊLÉS 12×12 (DÉFINITIONS + PDF + INTERACTIF) ---------- */
const wsState = {
  theme: 'mix', // 'mix' | 'geom' | 'calc' | 'alg' | 'data'
  grid: [],     // 12×12 chars
  placed: [],   // [{ word, term, en, def, cells: [[r,c],...], color }]
  foundWords: new Set(),
  selStart: null, // [r, c]
  showWords: false,
  showEnHints: false, // Anti-spoiler DNL : masqué par défaut (v279)
  valCode: ''
};

const WS_THEMES = {
  mix:  { label: '🔀 Mix 4e (Tous domaines)', chs: null },
  geom: { label: '📐 Géométrie (Pythagore, Thalès, Cosinus, Transfo)', chs: ['pythagore', 'thales', 'cosinus', 'transformations', 'triangles-egaux', 'milieux-cercle-circonscrit'] },
  calc: { label: '🔢 Nombres & Calculs (Relatifs, Fractions, Puissances, Arith.)', chs: ['nombres-relatifs', 'fractions', 'puissances', 'arithmetique'] },
  alg:  { label: '🔤 Algèbre, Fonctions & Scratch', chs: ['calcul-litteral-equations', 'notion-fonction', 'pensee-informatique-scratch', 'produit-en-croix'] },
  data: { label: '📊 Stats, Probas & Volumes', chs: ['statistiques', 'probabilites', 'espace-volumes', 'grandeurs-composees'] }
};

function buildWordSearch12x12(themeKey) {
  const SIZE = 12;
  const cfg = WS_THEMES[themeKey] || WS_THEMES.mix;
  const pool = GLOSSARY_4E.filter(g => g.word.length >= 4 && g.word.length <= 11 && (!cfg.chs || cfg.chs.includes(g.ch)));
  const uniqueByWord = [];
  const seenW = new Set();
  for (const it of shuffle([...pool])) {
    if (!seenW.has(it.word)) { seenW.add(it.word); uniqueByWord.push(it); }
  }
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(''));
  const placed = [];
  const dirs = [[0,1], [1,0], [1,1], [-1,1]];
  const colors = ['#fecaca','#fde68a','#bbf7d0','#bfdbfe','#e9d5ff','#fbcfe8','#99f6e4','#fed7aa'];

  for (const item of uniqueByWord) {
    if (placed.length >= 8) break;
    const w = item.word;
    let okPlaced = false;
    for (let attempt = 0; attempt < 90 && !okPlaced; attempt++) {
      const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
      const r0 = Math.floor(Math.random() * SIZE);
      const c0 = Math.floor(Math.random() * SIZE);
      const rEnd = r0 + dr * (w.length - 1);
      const cEnd = c0 + dc * (w.length - 1);
      if (rEnd < 0 || rEnd >= SIZE || cEnd < 0 || cEnd >= SIZE) continue;
      let fits = true;
      const cells = [];
      for (let k = 0; k < w.length; k++) {
        const rr = r0 + dr * k, cc = c0 + dc * k;
        if (grid[rr][cc] !== '' && grid[rr][cc] !== w[k]) { fits = false; break; }
        cells.push([rr, cc]);
      }
      if (fits) {
        cells.forEach(([rr, cc], k) => { grid[rr][cc] = w[k]; });
        placed.push({ word: w, term: item.term, en: item.en, def: item.def, cells, color: colors[placed.length % colors.length] });
        okPlaced = true;
      }
    }
  }
  const letters = 'ABCDEEFGHIILMNOPQRSTUV';
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!grid[r][c]) grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
    }
  }
  return { grid, placed };
}

function regenerateWordSearch(themeKey) {
  if (themeKey) wsState.theme = themeKey;
  const built = buildWordSearch12x12(wsState.theme);
  wsState.grid = built.grid;
  wsState.placed = built.placed;
  wsState.foundWords = new Set();
  wsState.selStart = null;
  wsState.valCode = '';
  if (document.getElementById('glossaryModal') && document.getElementById('glossaryModal').classList.contains('open')) {
    renderGlossaryModal();
  }
  if (typeof renderStudentGamesPanel === 'function' && typeof stuGameRoom !== 'undefined' && stuGameRoom.activeGame === 'wordsearch') {
    renderStudentGamesPanel();
  }
}

function clickStudentWsCell(r, c) {
  if (!wsState.grid.length) return;
  if (!wsState.selStart) {
    wsState.selStart = [r, c];
    if (typeof stuGameBeep === 'function') stuGameBeep(520, 0.04);
    if (typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
    return;
  }
  const [r0, c0] = wsState.selStart;
  wsState.selStart = null;
  // Vérifier si (r0,c0) -> (r,c) correspond à un mot placé (dans un sens ou l'autre)
  const hit = wsState.placed.find(p => {
    const first = p.cells[0], last = p.cells[p.cells.length - 1];
    return (first[0] === r0 && first[1] === c0 && last[0] === r && last[1] === c)
        || (last[0] === r0 && last[1] === c0 && first[0] === r && first[1] === c);
  });
  if (hit && !wsState.foundWords.has(hit.word)) {
    wsState.foundWords.add(hit.word);
    if (typeof window.phAnnounce === 'function') window.phAnnounce(`Mot trouvé : ${hit.term} (${wsState.foundWords.size} sur ${wsState.placed.length})`);
    if (typeof stuGameBeep === 'function') stuGameBeep(840, 0.1);
    if (wsState.foundWords.size === wsState.placed.length && typeof recordStuGameOutcome === 'function') {
      wsState.valCode = recordStuGameOutcome('wordsearch', true, 45, wsState.placed.length, wsState.placed.length);
      if (typeof stuGameBeep === 'function') stuGameBeep(980, 0.18);
    }
  } else {
    if (typeof stuGameBeep === 'function') stuGameBeep(240, 0.08);
  }
  if (typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
}

function renderStudentWordSearchHtml() {
  if (!wsState.grid.length) regenerateWordSearch();
  const cellColors = {};
  wsState.placed.forEach(p => {
    if (wsState.foundWords.has(p.word)) {
      p.cells.forEach(([r, c]) => { cellColors[`${r},${c}`] = p.color; });
    }
  });
  const allFound = wsState.placed.length > 0 && wsState.foundWords.size === wsState.placed.length;

  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="regenerateWordSearch(this.value)">
          ${Object.entries(WS_THEMES).map(([k, v]) => `<option value="${k}" ${wsState.theme === k ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
        <label style="font-size:0.8rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
          <input type="checkbox" ${wsState.showWords ? 'checked' : ''} onchange="wsState.showWords=this.checked; renderStudentGamesPanel();"> Aide (liste mots)
        </label>
        <label style="font-size:0.8rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;" title="Afficher la traduction anglaise à côté des définitions non trouvées (désactivé par défaut pour éviter de donner la réponse)">
          <input type="checkbox" ${wsState.showEnHints ? 'checked' : ''} onchange="wsState.showEnHints=this.checked; renderStudentGamesPanel();"> 🇬🇧 Indice EN
        </label>
      </div>
      <div class="sg-bar-group">
        <span class="passport-pill" style="background:#dcfce7; color:#166534;">✅ ${wsState.foundWords.size} / ${wsState.placed.length} trouvés</span>
        <button type="button" class="btn btn-secondary" onclick="regenerateWordSearch()">🎲 Nouvelle grille</button>
      </div>
    </div>
    ${allFound ? `
      <div class="sg-end-card" style="padding:14px;">
        <div style="font-size:1.15rem; font-weight:900; color:#15803d;">🏆 Bravo ! Tous les mots mathématiques trouvés (+45 XP) !</div>
        ${wsState.valCode ? `<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; justify-content:center;"><span class="auto-code-box" style="margin:0; padding:5px 12px; font-size:0.86rem;">${escapeHtml(wsState.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyWsCode" onclick="copyStuGameCode('${escapeHtml(wsState.valCode)}','Mots Mêlés 4e','btnCopyWsCode')">📋 Copier code</button></div>` : ''}
      </div>` : ''}
    <div class="sg-split">
      <div>
        <div class="ws-grid">
          ${wsState.grid.map((row, r) => row.map((ch, c) => {
            const isStart = wsState.selStart && wsState.selStart[0] === r && wsState.selStart[1] === c;
            const bg = cellColors[`${r},${c}`] || (isStart ? '#fef08a' : '#ffffff');
            return `<button type="button" class="ws-cell ${isStart ? 'is-start' : ''}" style="background:${bg};" aria-label="Case ligne ${r + 1} colonne ${c + 1} lettre ${ch}" onclick="clickStudentWsCell(${r},${c})">${ch}</button>`;
          }).join('')).join('')}
        </div>
        <div style="font-size:0.76rem; color:#64748b; font-weight:700; text-align:center; margin-top:6px;">
          💡 Clique sur la <strong>1<sup>re</sup> lettre</strong> puis sur la <strong>dernière lettre</strong> d’un mot pour le surligner !
        </div>
      </div>
      <div style="display:flex; flex-direction:column; gap:7px; text-align:left;">
        <div style="font-size:0.86rem; font-weight:900; color:#1e1b4b;">📖 Définitions à retrouver (${wsState.placed.length} mots) :</div>
        ${wsState.placed.map((p, i) => {
          const ok = wsState.foundWords.has(p.word);
          return `<div class="ws-clue-card ${ok ? 'is-found' : ''}" style="background:${ok ? '#f0fdf4' : '#ffffff'}; border:1.5px solid ${ok ? '#16a34a' : '#cbd5e1'}; border-radius:10px; padding:7px 10px; font-size:0.81rem;">
            <div style="display:flex; justify-content:space-between; gap:6px; font-weight:900; color:${ok ? '#15803d' : '#312e81'};">
              <span>${ok ? '✅ ' + escapeHtml(p.term) : `Mot #${i + 1} (${p.word.length} lettres)${wsState.showWords ? ' : ' + p.word : ''}`}</span>
              ${(ok || wsState.showEnHints) ? `<span class="ws-en-tag" style="font-size:0.72rem; color:#64748b;">🇬🇧 ${escapeHtml(p.en)}</span>` : ''}
            </div>
            <div class="ws-clue-def" style="color:#334155; font-weight:600; margin-top:2px;">${escapeHtml(p.def)}</div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
}

function printWordSearchPdf() {
  if (!wsState.grid.length) regenerateWordSearch();
  const cfg = WS_THEMES[wsState.theme] || WS_THEMES.mix;
  const solColors = {};
  wsState.placed.forEach(p => { p.cells.forEach(([r, c]) => { solColors[`${r},${c}`] = p.color; }); });

  const mkGrid = (colored) => `
    <table class="wsp-tbl">
      ${wsState.grid.map((row, r) => `<tr>${row.map((ch, c) => `<td style="${colored && solColors[`${r},${c}`] ? `background:${solColors[`${r},${c}`]};` : ''}">${ch}</td>`).join('')}</tr>`).join('')}
    </table>`;

  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .wsp-page { page-break-after: always; }
    .wsp-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 10px; }
    .wsp-head h1 { margin: 0; font-size: 13.5pt; color: #1e3a8a; }
    .wsp-tbl { border-collapse: collapse; margin: 10px auto; }
    .wsp-tbl td { width: 11.5mm; height: 11.5mm; border: 1.2px solid #475569; text-align: center; font-weight: 900; font-size: 11.5pt; font-family: monospace; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .wsp-clues { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; margin-top: 12px; font-size: 8.6pt; }
    .wsp-clue { border: 1px solid #cbd5e1; border-left: 3.5px solid #4f46e5; border-radius: 6px; padding: 6px 8px; background: #f8fafc; }
  `;
  const body = `
    <div class="wsp-page">
      <div class="wsp-head"><h1>🔤 Mots Mêlés Vocabulaire 4<sup>e</sup> — ${escapeHtml(cfg.label)}</h1><span>Nom : .............................</span></div>
      <div style="font-size:8.8pt; color:#475569;">Retrouve dans la grille (horizontal, vertical ou diagonal) les <strong>${wsState.placed.length} mots mathématiques</strong> correspondant aux définitions ci-dessous :</div>
      ${mkGrid(false)}
      <div class="wsp-clues">
        ${wsState.placed.map((p, i) => `<div class="wsp-clue"><strong>#${i + 1} (${p.word.length} lettres) :</strong> ${escapeHtml(p.def)}<br><em>Mot trouvé : ................................</em></div>`).join('')}
      </div>
    </div>
    <div>
      <div class="wsp-head"><h1 style="color:#065f46;">✅ CORRIGÉ ENSEIGNANT — Mots Mêlés (${escapeHtml(cfg.label)})</h1><span>${wsState.placed.length} mots</span></div>
      ${mkGrid(true)}
      <div style="margin-top:10px; font-size:9pt; font-weight:700;">Mots cachés : ${wsState.placed.map(p => `${p.word} (🇬🇧 ${p.en})`).join(' • ')}</div>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Mots Mêlés Maths 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

function renderGlossaryModal() {
  const body = document.getElementById('glossaryModalBody');
  if (!body) return;
  const selCls = glossaryUIState.isStudent ? 'auto-select' : 'hub-select';
  const chOpts = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS))
    ? CHAPTERS.map(c => `<option value="${c.id}" ${glossaryUIState.chFilter === c.id ? 'selected' : ''}>${c.tag} — ${escapeHtml(c.title)}</option>`).join('')
    : '';

  const tabsBar = !glossaryUIState.isStudent ? `
    <div style="display:flex; gap:8px; flex-wrap:wrap; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
      <button type="button" class="btn ${glossaryUIState.tab === 'glossary' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 13px; font-size:0.84rem;" onclick="glossaryUIState.tab='glossary'; renderGlossaryModal();">📖 Glossaire 4e (${GLOSSARY_4E.length} termes FR/EN)</button>
      <button type="button" class="btn ${glossaryUIState.tab === 'wordsearch' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 13px; font-size:0.84rem;" onclick="glossaryUIState.tab='wordsearch'; if(!wsState.grid.length) regenerateWordSearch(); else renderGlossaryModal();">🔤 Générateur de Mots Mêlés (PDF)</button>
    </div>` : '';

  if (glossaryUIState.tab === 'wordsearch' && !glossaryUIState.isStudent) {
    if (!wsState.grid.length) regenerateWordSearch();
    const solColors = {};
    wsState.placed.forEach(p => { p.cells.forEach(([r, c]) => { solColors[`${r},${c}`] = p.color; }); });
    body.innerHTML = `
      ${tabsBar}
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <select class="${selCls}" onchange="regenerateWordSearch(this.value)">
            ${Object.entries(WS_THEMES).map(([k, v]) => `<option value="${k}" ${wsState.theme === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-secondary" onclick="regenerateWordSearch()">🎲 Nouvelle grille</button>
        </div>
        <button type="button" class="btn btn-primary" onclick="printWordSearchPdf()">🖨️ Imprimer (Fiche élève + Corrigé couleur)</button>
      </div>
      <div style="display:grid; grid-template-columns:minmax(270px, 340px) 1fr; gap:14px; align-items:start;">
        <div>
          <div class="ws-grid">
            ${wsState.grid.map((row, r) => row.map((ch, c) => `<div class="ws-cell" style="background:${solColors[`${r},${c}`] || '#ffffff'};">${ch}</div>`).join('')).join('')}
          </div>
          <div style="font-size:0.74rem; color:#64748b; text-align:center; margin-top:4px;">Aperçu corrigé (grille vierge sur la fiche élève)</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; max-height:360px; overflow-y:auto;">
          ${wsState.placed.map((p, i) => `
            <div style="background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #4f46e5; border-radius:8px; padding:6px 9px; font-size:0.8rem;">
              <strong>#${i + 1} ${escapeHtml(p.term)}</strong> <span style="color:#4338ca; font-size:0.74rem;">(${p.word} • 🇬🇧 ${escapeHtml(p.en)})</span><br>
              <span style="color:#475569;">${escapeHtml(p.def)}</span>
            </div>`).join('')}
        </div>
      </div>`;
    return;
  }

  // Glossaire view
  const qNorm = typeof normSearch === 'function' ? normSearch(glossaryUIState.search) : glossaryUIState.search.toLowerCase();
  const filtered = GLOSSARY_4E.filter(it => {
    if (glossaryUIState.chFilter !== 'all' && it.ch !== glossaryUIState.chFilter) return false;
    if (!qNorm) return true;
    const hay = `${it.term} ${it.en} ${it.def} ${it.ex}`;
    return (typeof normSearch === 'function' ? normSearch(hay) : hay.toLowerCase()).includes(qNorm);
  });

  body.innerHTML = `
    ${tabsBar}
    <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; flex:1;">
        <input type="search" class="${glossaryUIState.isStudent ? 'auto-draft-input' : 'hub-input'}" style="min-width:190px; flex:1; padding:6px 10px; font-size:0.86rem;" placeholder="Rechercher un mot (ex: hypoténuse, ratio, inverse...)" value="${escapeHtml(glossaryUIState.search)}" oninput="glossaryUIState.search=this.value; renderGlossaryModal();">
        <select class="${selCls}" style="max-width:220px;" onchange="glossaryUIState.chFilter=this.value; renderGlossaryModal();">
          <option value="all" ${glossaryUIState.chFilter === 'all' ? 'selected' : ''}>📚 Tous les 19 chapitres (${GLOSSARY_4E.length})</option>
          ${chOpts}
        </select>
      </div>
      <label style="display:inline-flex; align-items:center; gap:6px; background:${glossaryUIState.bilingual ? '#dbeafe' : '#ffffff'}; border:1.5px solid ${glossaryUIState.bilingual ? '#2563eb' : '#cbd5e1'}; color:#1e3a8a; border-radius:999px; padding:5px 12px; font-size:0.8rem; font-weight:900; cursor:pointer;">
        <input type="checkbox" ${glossaryUIState.bilingual ? 'checked' : ''} onchange="glossaryUIState.bilingual=this.checked; renderGlossaryModal();">
        <span>🇬🇧 Bilingue FR / EN (DNL)</span>
      </label>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:9px; max-height:52vh; overflow-y:auto; padding-right:2px;">
      ${filtered.length ? filtered.map(it => `
        <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-top:4px solid #4f46e5; border-radius:11px; padding:10px 12px; display:flex; flex-direction:column; gap:4px;">
          <div style="display:flex; justify-content:space-between; align-items:baseline; gap:6px;">
            <strong style="font-size:0.96rem; color:#1e1b4b;">${escapeHtml(it.term)}</strong>
            ${glossaryUIState.bilingual ? `<span style="font-size:0.75rem; font-weight:900; background:#dbeafe; color:#1d4ed8; padding:1px 7px; border-radius:999px;">🇬🇧 ${escapeHtml(it.en)}</span>` : ''}
          </div>
          <div style="font-size:0.82rem; color:#334155; font-weight:600; line-height:1.4;">${escapeHtml(it.def)}</div>
          <div style="font-size:0.76rem; color:#065f46; background:#f0fdf4; border-radius:6px; padding:4px 7px; font-weight:700; margin-top:2px;">Ex : ${escapeHtml(it.ex)}</div>
        </div>`).join('') : `<div style="grid-column:1/-1; text-align:center; padding:24px; color:#64748b; font-weight:700;">Aucun terme ne correspond à cette recherche.</div>`}
    </div>`;
};
/* --- END js/v136_addons.js --- */

/* --- BEGIN js/v137_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v137 — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🌙 Mode Sombre Confort (TBI & Portail Élèves)
 *   2. 📊 Simulateur Tableur Collège (Labo #19 • 10 défis type DNB)
 *   3. 📏 Tableau de Conversion Interactif (Labo #20 • Long., Aires, Vol./L, Durées)
 *   4. 🧩 Atelier 12 Tâches Complexes (3 Coups de pouce, 6 compétences, PDF)
 *   5. 🔺 Puzzles Tarsia / Triominos (Hexagone 6 pièces • PDF + Interactif)
 *   6. 🔢 Carrés Magiques 3×3 & Sudomaths 4×4 (TBI + Élèves + PDF 4/A4)
 * ========================================================================== */

/* ==========================================================================
 * 1. 🌙 MODE SOMBRE CONFORT (MÉMORISÉ EN LOCAL, DÉSACTIVÉ À L'IMPRESSION)
 * ========================================================================== */
const DARK_MODE_KEY = 'ph_maths4e_dark_mode_v1';

function applyDarkModeUI(isDark) {
  document.body.classList.toggle('dark-mode', !!isDark);
  ['btnHubDark', 'btnSessionDark', 'btnStudentDark'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = (id === 'btnHubDark') ? (isDark ? '☀️' : '🌙') : (isDark ? '☀️ Clair' : '🌙 Sombre');
    el.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  });
}

function toggleDarkMode(forceVal) {
  const next = typeof forceVal === 'boolean' ? forceVal : !document.body.classList.contains('dark-mode');
  try { localStorage.setItem(DARK_MODE_KEY, next ? '1' : '0'); } catch (e) {}
  applyDarkModeUI(next);
}

(function initDarkMode() {
  let saved = false;
  try { saved = localStorage.getItem(DARK_MODE_KEY) === '1'; } catch (e) {}
  if (document.body) applyDarkModeUI(saved);
  else document.addEventListener('DOMContentLoaded', () => applyDarkModeUI(saved));
})();

/* ==========================================================================
 * 2. 📊 SIMULATEUR « TABLEUR COLLÈGE » (LABO MODULE #19 — 10 DÉFIS DNB)
 * ========================================================================== */
const TABL_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const TABL_ROWS = 8;

const TABLEUR_CHALLENGES = [
  {
    id: 'prog_calc', title: '1. Programme de calcul (3x + 5)',
    desc: 'En B2, écris la formule calculant le triple de A2 augmenté de 5, puis étire-la jusqu’en B6.',
    hint: 'En B2 : =A2*3+5 (ou =3*A2+5), puis clique sur « ⬇ Étirer bas ».',
    solution: '=A2*3+5',
    cells: { A1:'x', B1:'3x + 5', A2:'-2', A3:'0', A4:'1', A5:'4', A6:'10' },
    check: { cell: 'B6', expected: 35, mustFormula: true }
  },
  {
    id: 'eq_essais', title: '2. Résoudre 5x − 3 = 2x + 9 par essais',
    desc: 'En B2 écris =5*A2-3, en C2 écris =2*A2+9, étire vers le bas jusqu’à la ligne 6 et repère la solution !',
    hint: 'B2 : =5*A2-3 • C2 : =2*A2+9 → elles sont égales (17 = 17) pour x = 4 (ligne 5) !',
    solution: 'B2: =5*A2-3 | C2: =2*A2+9',
    cells: { A1:'x', B1:'5x − 3', C1:'2x + 9', A2:'1', A3:'2', A4:'3', A5:'4', A6:'5' },
    check: { cell: 'B5', expected: 17, mustFormula: true }
  },
  {
    id: 'facture_somme', title: '3. Facture & fonction SOMME',
    desc: 'En D2 écris =B2*C2 (sous-total), étire jusqu’en D4, puis en D5 écris =SOMME(D2:D4).',
    hint: 'D2 : =B2*C2 puis ⬇ Étirer bas (D2→D4). En D5 : =SOMME(D2:D4) → 49,5.',
    solution: 'D2: =B2*C2 | D5: =SOMME(D2:D4)',
    cells: { A1:'Article', B1:'Qté', C1:'Prix (€)', D1:'Total (€)', A2:'Cahiers', B2:'4', C2:'2.5', A3:'Compas', B3:'3', C3:'6.5', A4:'Équerres', B4:'5', C4:'4', A5:'TOTAL' },
    check: { cell: 'D5', expected: 49.5, mustFormula: true }
  },
  {
    id: 'solde_pct', title: '4. Soldes −20 % (Coeff. multiplicateur)',
    desc: 'En C2, écris la formule qui applique une réduction de 20 % au prix B2, puis étire jusqu’en C5.',
    hint: 'Réduire de 20 % revient à multiplier par 0,8 : en C2 écris =B2*0.8 (ou =B2-B2*0.2).',
    solution: '=B2*0.8',
    cells: { A1:'Produit', B1:'Prix init.', C1:'Prix −20 %', A2:'Sac', B2:'45', A3:'Baskets', B3:'80', A4:'Sweat', B4:'35', A5:'Casque', B5:'60' },
    check: { cell: 'C5', expected: 48, mustFormula: true }
  },
  {
    id: 'moyenne_notes', title: '5. Moyenne d’un élève (MOYENNE)',
    desc: 'En B7, calcule la moyenne des 5 notes (B2 à B6) à l’aide de la fonction MOYENNE.',
    hint: 'En B7 : =MOYENNE(B2:B6) → 14.',
    solution: '=MOYENNE(B2:B6)',
    cells: { A1:'Devoir', B1:'Note /20', A2:'DS 1', B2:'12', A3:'DS 2', B3:'15', A4:'Interro', B4:'11', A5:'DM', B5:'18', A6:'Oral', B6:'14', A7:'Moyenne' },
    check: { cell: 'B7', expected: 14, mustFormula: true }
  },
  {
    id: 'moy_ponderee', title: '6. Moyenne pondérée (Effectifs)',
    desc: 'En C2 écris =A2*B2 et étire jusqu’en C5. En B6 écris =SOMME(B2:B5), en C6 =SOMME(C2:C5) et en D6 =C6/B6.',
    hint: 'Somme des effectifs = 20, somme des produits = 260 → moyenne D6 = 13.',
    solution: 'C2:=A2*B2 | B6:=SOMME(B2:B5) | C6:=SOMME(C2:C5) | D6:=C6/B6',
    cells: { A1:'Note', B1:'Effectif', C1:'Note×Eff', D1:'Moy.', A2:'8', B2:'4', A3:'12', B3:'6', A4:'15', B4:'6', A5:'17', B5:'4', A6:'Total' },
    check: { cell: 'D6', expected: 13, mustFormula: true }
  },
  {
    id: 'puiss_deux', title: '7. Puissances de 2 (2^n)',
    desc: 'En B2, écris la formule =2^A2 (ou =B1*2 après B2=1) et étire jusqu’en B7 pour voir 2⁵.',
    hint: 'En B2 : =2^A2, puis étire jusqu’en B7 → 2⁵ = 32.',
    solution: '=2^A2',
    cells: { A1:'n', B1:'2^n', A2:'0', A3:'1', A4:'2', A5:'3', A6:'4', A7:'5' },
    check: { cell: 'B7', expected: 32, mustFormula: true }
  },
  {
    id: 'carre_pyth', title: '8. Vérifier Pythagore au tableur',
    desc: 'En D2 calcule AB² + AC² (=A2^2+B2^2) et en E2 calcule BC² (=C2^2). Étire jusqu’à la ligne 4 : quels triangles sont rectangles ?',
    hint: 'D2 : =A2^2+B2^2 • E2 : =C2^2 → lignes 2 (25=25) et 4 (169=169) sont rectangles !',
    solution: 'D2: =A2^2+B2^2 | E2: =C2^2',
    cells: { A1:'AB', B1:'AC', C1:'BC', D1:'AB²+AC²', E1:'BC²', A2:'3', B2:'4', C2:'5', A3:'4', B3:'5', C3:'7', A4:'5', B4:'12', C4:'13' },
    check: { cell: 'D4', expected: 169, mustFormula: true }
  },
  {
    id: 'vitesse_trajet', title: '9. Vitesse moyenne (v = d / t)',
    desc: 'En D2, calcule la vitesse en km/h (=B2/C2) puis étire jusqu’en D4.',
    hint: 'En D2 : =B2/C2 → 180 / 2 = 90 km/h en D4.',
    solution: '=B2/C2',
    cells: { A1:'Trajet', B1:'Dist.(km)', C1:'Durée(h)', D1:'Vit.(km/h)', A2:'St-Pierre→St-Denis', B2:'84', C2:'1.2', A3:'Cilaos', B3:'36', C3:'1.5', A4:'Autoroute', B4:'180', C4:'2' },
    check: { cell: 'D4', expected: 90, mustFormula: true }
  },
  {
    id: 'forfait_comp', title: '10. Comparer 2 tarifs de cinéma',
    desc: 'Tarif A : 9 € la place (=9*A2 en B2). Tarif B : carte 15 € + 6 € la place (=15+6*A2 en C2). À partir de combien de places B devient avantageux ?',
    hint: 'B2 : =9*A2 • C2 : =15+6*A2 → égalité pour 5 places (45 €), avantageux dès 6 places !',
    solution: 'B2: =9*A2 | C2: =15+6*A2',
    cells: { A1:'Places', B1:'Tarif A', C1:'Tarif B', A2:'2', A3:'4', A4:'5', A5:'6', A6:'8' },
    check: { cell: 'C5', expected: 51, mustFormula: true }
  }
];

const vlabTablState = {
  challengeIdx: 0,
  cells: {},
  selected: 'B2',
  showHint: false,
  feedback: ''
};

function loadTablChallenge(idx) {
  const c = TABLEUR_CHALLENGES[idx] || TABLEUR_CHALLENGES[0];
  vlabTablState.challengeIdx = idx;
  vlabTablState.cells = { ...c.cells };
  vlabTablState.selected = c.check ? c.check.cell.replace(/\d+$/, '2') : 'B2';
  vlabTablState.showHint = false;
  vlabTablState.feedback = '';
  renderVLabTableur();
}

function parseCellRef(ref) {
  const m = String(ref || '').toUpperCase().match(/^([A-F])(\d+)$/);
  if (!m) return null;
  const col = TABL_COLS.indexOf(m[1]);
  const row = parseInt(m[2], 10);
  if (col < 0 || row < 1 || row > TABL_ROWS) return null;
  return { col, row };
}

function shiftFormulaRefs(formula, dCol, dRow) {
  if (!String(formula || '').startsWith('=')) return formula;
  return String(formula).replace(/(\$?)([A-Fa-f])(\$?)(\d+)/g, (m, aC, colL, aR, rowS) => {
    const ci = TABL_COLS.indexOf(colL.toUpperCase());
    const ri = parseInt(rowS, 10);
    if (ci < 0 || ri < 1 || ri > TABL_ROWS) return m;
    const nci = aC ? ci : Math.max(0, Math.min(TABL_COLS.length - 1, ci + dCol));
    const nri = aR ? ri : Math.max(1, Math.min(TABL_ROWS, ri + dRow));
    return `${aC}${TABL_COLS[nci]}${aR}${nri}`;
  });
}

function evalTablCell(ref, cellsMap, depth = 0) {
  if (depth > 12) return '#CIRC!';
  const raw = cellsMap[ref];
  if (raw === undefined || raw === null || String(raw).trim() === '') return '';
  const str = String(raw).trim();
  if (!str.startsWith('=')) {
    const n = Number(str.replace(',', '.'));
    return !isNaN(n) && str !== '' ? n : str;
  }
  let expr = str.slice(1).trim().replace(/,/g, '.');

  const expandRange = (a, b) => {
    const p1 = parseCellRef(a), p2 = parseCellRef(b);
    if (!p1 || !p2) return [];
    const vals = [];
    for (let r = Math.min(p1.row, p2.row); r <= Math.max(p1.row, p2.row); r++) {
      for (let c = Math.min(p1.col, p2.col); c <= Math.max(p1.col, p2.col); c++) {
        const v = evalTablCell(`${TABL_COLS[c]}${r}`, cellsMap, depth + 1);
        if (typeof v === 'number' && !isNaN(v)) vals.push(v);
      }
    }
    return vals;
  };

  try {
    expr = expr.replace(/(SOMME|SUM|MOYENNE|AVERAGE|MIN|MAX)\s*\(\s*([A-Fa-f]\d+)\s*:\s*([A-Fa-f]\d+)\s*\)/gi, (_, fn, c1, c2) => {
      const arr = expandRange(c1, c2);
      if (!arr.length) return '0';
      const f = fn.toUpperCase();
      if (f === 'SOMME' || f === 'SUM') return String(arr.reduce((s, x) => s + x, 0));
      if (f === 'MOYENNE' || f === 'AVERAGE') return String(arr.reduce((s, x) => s + x, 0) / arr.length);
      if (f === 'MIN') return String(Math.min(...arr));
      return String(Math.max(...arr));
    });
    expr = expr.replace(/\b\$?([A-Fa-f])\$?(\d+)\b/g, (m, colL, rowS) => {
      const key = `${colL.toUpperCase()}${rowS}`;
      const v = evalTablCell(key, cellsMap, depth + 1);
      return typeof v === 'number' ? `(${v})` : '0';
    });
    expr = expr.replace(/RACINE\s*\(/gi, 'Math.sqrt(').replace(/ABS\s*\(/gi, 'Math.abs(').replace(/\^/g, '**');
    const checkSafe = expr.replace(/Math\.(sqrt|abs)/g, '');
    if (!/^[0-9+\-*/().\s*]+$/.test(checkSafe)) return '#ERR!';
    const val = Function(`"use strict"; return (${expr});`)();
    if (typeof val !== 'number' || !isFinite(val)) return '#ERR!';
    return Math.round(val * 10000) / 10000;
  } catch (e) {
    return '#ERR!';
  }
}

function tablSetFormulaFromBar() {
  const inp = document.getElementById('vlabTablFormulaIn');
  if (!inp) return;
  vlabTablState.cells[vlabTablState.selected] = inp.value;
  vlabTablState.feedback = '';
  renderVLabTableur();
}

function tablDragFormula(dir) {
  const cur = parseCellRef(vlabTablState.selected);
  if (!cur) return;
  const srcRaw = vlabTablState.cells[vlabTablState.selected];
  if (!srcRaw || !String(srcRaw).trim().startsWith('=')) {
    vlabTablState.feedback = '⚠️ Écris d’abord une formule commençant par = dans la cellule sélectionnée !';
    renderVLabTableur();
    return;
  }
  if (dir === 'down') {
    for (let r = cur.row + 1; r <= TABL_ROWS; r++) {
      const leftVal = String(vlabTablState.cells[`A${r}`] || '').trim();
      if (!leftVal || /^(total|moy)/i.test(leftVal)) break;
      const targetRef = `${TABL_COLS[cur.col]}${r}`;
      vlabTablState.cells[targetRef] = shiftFormulaRefs(srcRaw, 0, r - cur.row);
    }
  } else {
    for (let c = cur.col + 1; c < TABL_COLS.length; c++) {
      const topVal = String(vlabTablState.cells[`${TABL_COLS[c]}1`] || '').trim();
      if (!topVal) break;
      const targetRef = `${TABL_COLS[c]}${cur.row}`;
      vlabTablState.cells[targetRef] = shiftFormulaRefs(srcRaw, c - cur.col, 0);
    }
  }
  vlabTablState.feedback = `✅ Formule étirée ${dir === 'down' ? 'vers le bas' : 'vers la droite'} avec adaptation automatique des références !`;
  renderVLabTableur();
}

function tablCheckChallenge() {
  const ch = TABLEUR_CHALLENGES[vlabTablState.challengeIdx];
  if (!ch || !ch.check) return;
  const ref = ch.check.cell;
  const raw = String(vlabTablState.cells[ref] || '').trim();
  const val = evalTablCell(ref, vlabTablState.cells);
  if (ch.check.mustFormula && !raw.startsWith('=')) {
    vlabTablState.feedback = `⚠️ En ${ref}, il faut saisir une FORMULE commençant par « = » (et non taper le résultat à la main) !`;
  } else if (typeof val === 'number' && Math.abs(val - ch.check.expected) < 0.02) {
    vlabTablState.feedback = `🎉 BRAVO ! Défi « ${ch.title} » validé : ${ref} = ${fmtFr(val)} grâce à ta formule ${escapeHtml(raw)} !`;
    if (typeof playPickerWinner === 'function') playPickerWinner();
  } else {
    vlabTablState.feedback = `❌ Pas encore : en ${ref}, on obtient « ${val === '' ? 'vide' : val} » au lieu de ${fmtFr(ch.check.expected)}. Vérifie ta formule ou clique sur 💡 Indice.`;
  }
  renderVLabTableur();
}

function renderVLabTableur() {
  if (!Object.keys(vlabTablState.cells).length) {
    const c0 = TABLEUR_CHALLENGES[0];
    vlabTablState.cells = { ...c0.cells };
  }
  const ch = TABLEUR_CHALLENGES[vlabTablState.challengeIdx] || TABLEUR_CHALLENGES[0];
  const rawSel = vlabTablState.cells[vlabTablState.selected] || '';
  const body = document.getElementById('visualLabBody');
  if (!body) return;

  body.innerHTML = `
    <div class="vlab-controls-bar" style="gap:8px;">
      <div class="vlab-inputs" style="gap:6px;">
        <strong style="font-size:0.84rem;">📊 Défi DNB :</strong>
        <select class="vlab-num-in" style="width:auto; max-width:290px; text-align:left; font-size:0.84rem;" onchange="loadTablChallenge(Number(this.value))">
          ${TABLEUR_CHALLENGES.map((c, i) => `<option value="${i}" ${i === vlabTablState.challengeIdx ? 'selected' : ''}>${escapeHtml(c.title)}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.78rem;" onclick="vlabTablState.cells={}; vlabTablState.feedback='Feuille vierge prête !'; renderVLabTableur();">📄 Feuille vierge</button>
      </div>
      <div class="vlab-inputs" style="gap:6px;">
        <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.78rem;" onclick="vlabTablState.showHint=!vlabTablState.showHint; renderVLabTableur();">💡 Indice</button>
        <button type="button" class="btn btn-success" style="padding:5px 11px; font-size:0.8rem;" onclick="tablCheckChallenge()">✅ Vérifier défi</button>
      </div>
    </div>

    <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:10px; padding:9px 12px; font-size:0.84rem; font-weight:700; color:#1e1b4b; margin-bottom:10px;">
      <strong>Consigne :</strong> ${escapeHtml(ch.desc)}
      ${vlabTablState.showHint ? `<div style="margin-top:5px; color:#15803d;">💡 ${escapeHtml(ch.hint)}</div>` : ''}
    </div>

    <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:7px 10px;">
      <span style="font-family:monospace; font-weight:900; background:#1e293b; color:#fde047; padding:4px 9px; border-radius:7px; font-size:0.88rem;">${vlabTablState.selected}</span>
      <span style="font-weight:900; color:#4f46e5; font-style:italic;">fx</span>
      <input type="text" id="vlabTablFormulaIn" class="vlab-num-in" style="flex:1; min-width:190px; text-align:left; font-family:monospace; font-size:0.92rem;" value="${escapeHtml(rawSel)}" placeholder="Nombre ou formule (=A2*3+5, =SOMME(B2:B6)...)" onkeydown="if(event.key==='Enter') tablSetFormulaFromBar();">
      <button type="button" class="btn btn-primary" style="padding:5px 11px; font-size:0.82rem;" onclick="tablSetFormulaFromBar()">✓ Valider</button>
      <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="tablDragFormula('down')" title="Recopie la formule sélectionnée vers le bas en adaptant les numéros de lignes">⬇ Étirer bas</button>
      <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="tablDragFormula('right')" title="Recopie la formule vers la droite">➡ Étirer droite</button>
    </div>

    <div style="overflow-x:auto;">
      <table class="tabl-grid">
        <thead>
          <tr>
            <th class="tabl-corner"></th>
            ${TABL_COLS.map(c => `<th>${c}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${Array.from({ length: TABL_ROWS }, (_, ri) => {
            const r = ri + 1;
            return `<tr>
              <th class="tabl-rowhdr">${r}</th>
              ${TABL_COLS.map(c => {
                const ref = `${c}${r}`;
                const isSel = ref === vlabTablState.selected;
                const isTarget = ch.check && ch.check.cell === ref;
                const raw = vlabTablState.cells[ref] || '';
                const isF = String(raw).trim().startsWith('=');
                const val = evalTablCell(ref, vlabTablState.cells);
                const disp = typeof val === 'number' ? fmtFr(val) : escapeHtml(String(val));
                return `<td class="tabl-cell ${isSel ? 'is-sel' : ''} ${isF ? 'is-formula' : ''} ${isTarget ? 'is-target' : ''}" onclick="vlabTablState.selected='${ref}'; renderVLabTableur(); setTimeout(()=>{const x=document.getElementById('vlabTablFormulaIn'); if(x) x.focus();},20);" title="${isF ? escapeHtml(raw) : ref}">${disp}</td>`;
              }).join('')}
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
    ${vlabTablState.feedback ? `<div class="vlab-explain" style="margin-top:10px;">${vlabTablState.feedback}</div>` : ''}`;
}

/* ==========================================================================
 * 3. 📏 TABLEAU DE CONVERSION INTERACTIF (LABO MODULE #20)
 * ========================================================================== */
const vlabConvState = {
  cat: 'volumes',
  valStr: '2,4',
  fromIdx: 0,
  toIdx: 1,
  timeH: 1,
  timeMin: 45,
  timeDec: '1,75'
};

const CONV_SCHEMAS = {
  length: { label: '📏 Longueurs (1 col. / unité)', subCols: 1, units: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'] },
  area:   { label: '📐 Aires (2 col. / unité)', subCols: 2, units: ['km²', 'hm²', 'dam²', 'm²', 'dm²', 'cm²', 'mm²'] },
  volumes: {
    label: '🧊 Volumes & Litres (3 col. / unité • 1 dm³ = 1 L)',
    subCols: 3,
    units: ['m³', 'dm³', 'cm³', 'mm³'],
    literLabels: ['', '', '', 'hL', 'daL', 'L', 'dL', 'cL', 'mL', '', '', '']
  }
};

function setVLabConvCat(cat) {
  vlabConvState.cat = cat;
  if (cat === 'length') { vlabConvState.valStr = '3,5'; vlabConvState.fromIdx = 0; vlabConvState.toIdx = 3; }
  else if (cat === 'area') { vlabConvState.valStr = '4,2'; vlabConvState.fromIdx = 3; vlabConvState.toIdx = 5; }
  else if (cat === 'volumes') { vlabConvState.valStr = '2,4'; vlabConvState.fromIdx = 0; vlabConvState.toIdx = 1; }
  renderVLabConversions();
}

function renderVLabConversions() {
  const st = vlabConvState;
  const body = document.getElementById('visualLabBody');
  if (!body) return;

  const tabsHtml = `
    <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-bottom:12px;">
      <button type="button" class="btn ${st.cat === 'length' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setVLabConvCat('length')">📏 Longueurs</button>
      <button type="button" class="btn ${st.cat === 'area' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setVLabConvCat('area')">📐 Aires (×100)</button>
      <button type="button" class="btn ${st.cat === 'volumes' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setVLabConvCat('volumes')">🧊 Volumes &amp; Litres (×1 000)</button>
      <button type="button" class="btn ${st.cat === 'time' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.82rem;" onclick="setVLabConvCat('time')">⏱️ Durées (h min ↔ décimal)</button>
    </div>`;

  if (st.cat === 'time') {
    const h = Math.max(0, parseInt(st.timeH, 10) || 0);
    const m = Math.max(0, Math.min(59, parseInt(st.timeMin, 10) || 0));
    const decFromHM = Math.round((h + m / 60) * 1000) / 1000;
    const decParsed = Math.max(0, parseFloat(String(st.timeDec).replace(',', '.')) || 0);
    const hFromDec = Math.floor(decParsed);
    const mFromDec = Math.round((decParsed - hFromDec) * 60);
    body.innerHTML = `
      ${tabsHtml}
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(290px, 1fr)); gap:14px;">
        <div class="vlab-stage" style="margin:0; gap:10px;">
          <div class="vlab-step-badge">1️⃣ Heures &amp; minutes ➔ Heures décimales</div>
          <div style="display:flex; gap:6px; align-items:center; justify-content:center; flex-wrap:wrap;">
            <input type="number" min="0" max="24" value="${h}" class="vlab-num-in" onchange="vlabConvState.timeH=this.value; renderVLabConversions();"> <strong>h</strong>
            <input type="number" min="0" max="59" value="${m}" class="vlab-num-in" onchange="vlabConvState.timeMin=this.value; renderVLabConversions();"> <strong>min</strong>
          </div>
          <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:12px; padding:12px; text-align:center; font-weight:900;">
            ${h} h ${m} min = ${h} + ${frac(String(m), '60')} = <span class="ans-value">${fmtFr(decFromHM)} h</span>
          </div>
          <div style="font-size:0.8rem; color:#991b1b; font-weight:800; text-align:center;">⚠️ Piège classique : ${h} h ${m} min ≠ ${h},${String(m).padStart(2,'0')} h (1 h = 60 min) !</div>
        </div>
        <div class="vlab-stage" style="margin:0; gap:10px;">
          <div class="vlab-step-badge">2️⃣ Heures décimales ➔ Heures &amp; minutes</div>
          <div style="display:flex; gap:6px; align-items:center; justify-content:center;">
            <input type="text" value="${escapeHtml(st.timeDec)}" class="vlab-num-in" style="width:90px;" onchange="vlabConvState.timeDec=this.value; renderVLabConversions();"> <strong>h</strong>
          </div>
          <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:12px; padding:12px; text-align:center; font-weight:900;">
            ${fmtFr(decParsed)} h = ${hFromDec} h + (${fmtFr(Math.round((decParsed - hFromDec) * 1000) / 1000)} × 60 min) = <span class="ans-value">${hFromDec} h ${mFromDec} min</span>
          </div>
          <div style="display:flex; gap:6px; justify-content:center; flex-wrap:wrap;">
            ${[['0,25','15 min'],['0,5','30 min'],['0,75','45 min'],['1,2','1 h 12'],['2,4','2 h 24']].map(([v, l]) =>
              `<button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.74rem;" onclick="vlabConvState.timeDec='${v}'; renderVLabConversions();">${v} h (${l})</button>`
            ).join('')}
          </div>
        </div>
      </div>`;
    return;
  }

  const schema = CONV_SCHEMAS[st.cat];
  const totalCols = schema.units.length * schema.subCols;
  const cleanStr = String(st.valStr || '1').replace(',', '.').replace(/[^0-9.]/g, '');
  const numVal = Math.max(0, parseFloat(cleanStr) || 0);
  const parts = (cleanStr || '0').split('.');
  const intPart = (parts[0] || '0').replace(/^0+(?=\d)/, '') || '0';
  const decPart = parts[1] || '';

  const fromUnitCol = (st.fromIdx + 1) * schema.subCols - 1;
  const toUnitCol = (st.toIdx + 1) * schema.subCols - 1;
  const colShift = toUnitCol - fromUnitCol;
  const convertedVal = numVal * Math.pow(10, colShift);

  const cells = Array.from({ length: totalCols }, () => ({ ch: '', kind: '' }));
  for (let i = 0; i < intPart.length; i++) {
    const col = fromUnitCol - (intPart.length - 1 - i);
    if (col >= 0 && col < totalCols) cells[col] = { ch: intPart[i], kind: 'orig' };
  }
  for (let i = 0; i < decPart.length; i++) {
    const col = fromUnitCol + 1 + i;
    if (col >= 0 && col < totalCols) cells[col] = { ch: decPart[i], kind: 'orig' };
  }
  const firstUsed = cells.findIndex(c => c.ch !== '');
  const lastUsed = totalCols - 1 - [...cells].reverse().findIndex(c => c.ch !== '');
  if (firstUsed !== -1) {
    if (toUnitCol > lastUsed) {
      for (let c = lastUsed + 1; c <= toUnitCol; c++) cells[c] = { ch: '0', kind: 'zero' };
    }
    if (toUnitCol < firstUsed) {
      for (let c = toUnitCol; c < firstUsed; c++) cells[c] = { ch: '0', kind: 'zero' };
    }
  }

  const fmtConv = (v) => {
    if (v === 0) return '0';
    return Number(v.toPrecision(12)).toString().replace('.', ',');
  };

  const literEqHtml = (st.cat === 'volumes')
    ? `<div style="font-size:0.84rem; font-weight:800; color:#0369a1; text-align:center;">💧 Équivalence en litres : <strong>${fmtConv(numVal * Math.pow(10, (2 * 3 - 1) - fromUnitCol))} L</strong> (car 1 dm³ = 1 L et 1 m³ = 1 000 L)</div>`
    : '';

  body.innerHTML = `
    ${tabsHtml}
    <div class="vlab-controls-bar" style="justify-content:center;">
      <div class="vlab-inputs">
        <span>Convertir</span>
        <input type="text" class="vlab-num-in" style="width:92px;" value="${escapeHtml(st.valStr)}" onchange="vlabConvState.valStr=this.value; renderVLabConversions();">
        <select class="vlab-num-in" style="width:auto;" onchange="vlabConvState.fromIdx=Number(this.value); renderVLabConversions();">
          ${schema.units.map((u, i) => `<option value="${i}" ${i === st.fromIdx ? 'selected' : ''}>${u}</option>`).join('')}
        </select>
        <span>en</span>
        <select class="vlab-num-in" style="width:auto;" onchange="vlabConvState.toIdx=Number(this.value); renderVLabConversions();">
          ${schema.units.map((u, i) => `<option value="${i}" ${i === st.toIdx ? 'selected' : ''}>${u}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="vlab-stage" style="gap:12px;">
      <div style="overflow-x:auto;">
        <table class="conv-tbl">
          <thead>
            <tr>
              ${schema.units.map((u, i) => `<th colspan="${schema.subCols}" class="${i === st.fromIdx ? 'from-u' : ''} ${i === st.toIdx ? 'to-u' : ''}">${u}</th>`).join('')}
            </tr>
            ${schema.literLabels ? `<tr class="conv-liter-row">${schema.literLabels.map(l => `<th>${l}</th>`).join('')}</tr>` : ''}
          </thead>
          <tbody>
            <tr>
              ${cells.map((c, idx) => {
                const isUnitBorder = (idx + 1) % schema.subCols === 0 && idx < totalCols - 1;
                const commaNew = idx === toUnitCol && cells.some((x, j) => j > toUnitCol && x.ch !== '');
                return `<td class="${isUnitBorder ? 'u-end' : ''} ${c.kind === 'zero' ? 'z-add' : ''} ${idx === toUnitCol ? 'to-col' : ''}">${c.ch}${commaNew ? '<span class="conv-comma">,</span>' : ''}</td>`;
              }).join('')}
            </tr>
          </tbody>
        </table>
      </div>
      <div style="background:#eef2ff; border:2px solid #4f46e5; border-radius:12px; padding:12px 16px; text-align:center; font-size:1.18rem; font-weight:900; color:#1e1b4b;">
        ${escapeHtml(st.valStr)} ${schema.units[st.fromIdx]} = <span class="ans-value">${fmtConv(convertedVal)} ${schema.units[st.toIdx]}</span>
        <span style="font-size:0.84rem; font-weight:800; color:#4338ca; margin-left:8px;">(${colShift >= 0 ? `× 10<sup>${colShift}</sup>` : `÷ 10<sup>${Math.abs(colShift)}</sup>`})</span>
      </div>
      ${literEqHtml}
      <div class="vlab-explain">
        💡 On place le chiffre des unités de <strong>${escapeHtml(st.valStr)}</strong> dans la colonne de droite de <strong>${schema.units[st.fromIdx]}</strong>, puis on déplace la virgule jusqu’à la colonne de droite de <strong>${schema.units[st.toIdx]}</strong> en complétant avec des zéros verts.
      </div>
    </div>`;
}

/* ==========================================================================
 * 4. 🧩 ATELIER « 12 TÂCHES COMPLEXES & PROBLÈMES OUVERTS » (TBI + ÉLÈVES + PDF)
 * ========================================================================== */
const COMPLEX_TASKS_4E = [
  {
    id: 'tc_cilaos', title: '1. Randonnée vers Cilaos (Vitesse & Horaires)', ch: 'Vitesses • Ch. 13',
    skills: ['Chercher', 'Modéliser', 'Calculer', 'Communiquer'],
    context: 'Un groupe de 4e part de Saint-Pierre à 7 h 45 pour une randonnée de 9 km vers un point de vue à Cilaos. Ils marchent à 4 km/h à la montée (6 km) puis à 6 km/h sur le plat final (3 km), avec une pause pique-nique de 25 min.',
    question: 'À quelle heure précise arriveront-ils au point de vue ? Pourront-ils prendre le bus retour de 11 h 00 s’il faut 15 min pour rejoindre l’arrêt ?',
    hints: [
      'Calcule séparément la durée de la montée (t = d ÷ v) et celle du plat final en heures décimales.',
      'Convertis chaque durée décimale en heures et minutes (ex : 0,5 h = 30 min), puis ajoute les 25 min de pause.',
      'Montée : 6 ÷ 4 = 1,5 h = 1 h 30. Plat : 3 ÷ 6 = 0,5 h = 30 min. Additionne tout à 7 h 45 !'
    ],
    solution: 'Durée montée = 6 ÷ 4 = 1,5 h = 1 h 30 min. Durée plat = 3 ÷ 6 = 0,5 h = 30 min. Pause = 25 min. Temps total = 2 h 25 min. Arrivée : 7 h 45 + 2 h 25 = 10 h 10. Avec 15 min vers l’arrêt → 10 h 25 < 11 h 00 : OUI, ils auront largement leur bus (35 min d’avance) !'
  },
  {
    id: 'tc_voile', title: '2. Voile d’ombrage au collège (Pythagore & Cosinus)', ch: 'Pythagore & Cosinus • Ch. 2 / 11',
    skills: ['Représenter', 'Raisonner', 'Calculer', 'Communiquer'],
    context: 'Le collège veut installer une voile triangulaire rectangle ABC (rectangle en A) dans la cour : AB = 4,8 m et AC = 6,4 m. Le câble tendeur doit longer l’hypoténuse [BC], vendu 8,50 € le mètre. La notice exige que l’angle B̂ soit inférieur à 55°.',
    question: 'Quel sera le coût du câble [BC] et la voile respecte-t-elle la consigne de sécurité sur l’angle B̂ ?',
    hints: [
      'Commence par calculer la longueur de l’hypoténuse BC avec le théorème de Pythagore.',
      'Une fois BC connue, multiplie par 8,50 € pour le coût, puis utilise cos(B̂) = AB / BC.',
      'BC² = 4,8² + 6,4² = 23,04 + 40,96 = 64 ⇒ BC = 8 m. Ensuite cos(B̂) = 4,8 ÷ 8 = 0,6.'
    ],
    solution: 'Dans ABC rectangle en A : BC² = 4,8² + 6,4² = 64 ⇒ BC = √64 = 8 m. Coût du câble = 8 × 8,50 = 68 €. Angle : cos(B̂) = 4,8 / 8 = 0,6 ⇒ B̂ = arccos(0,6) ≈ 53,1° < 55° : OUI, la consigne est respectée !'
  },
  {
    id: 'tc_reservoir', title: '3. Réservoir conique d’eau de pluie (Volumes & Litres)', ch: 'Espace & Volumes • Ch. 10',
    skills: ['Modéliser', 'Calculer', 'Raisonner'],
    context: 'Un récupérateur d’eau de pluie a la forme d’un cône de révolution de rayon r = 60 cm et de hauteur h = 1,5 m. On souhaite arroser un jardin qui consomme 45 L d’eau par jour. (Prendre π ≈ 3,14).',
    question: 'Pendant combien de jours entiers ce réservoir plein permettra-t-il d’arroser le jardin ?',
    hints: [
      'Convertis d’abord toutes les dimensions dans la même unité : les décimètres (dm) pour obtenir directement des dm³ = Litres !',
      'r = 6 dm et h = 15 dm. Utilise V = (π × r² × h) ÷ 3.',
      'V = (3,14 × 36 × 15) ÷ 3 = 3,14 × 180 = 565,2 L. Divise par 45 L/jour.'
    ],
    solution: 'r = 6 dm, h = 15 dm. V = (3,14 × 6² × 15) ÷ 3 = 565,2 dm³ = 565,2 L. Nombre de jours : 565,2 ÷ 45 = 12,56. On pourra arroser le jardin pendant 12 jours entiers.'
  },
  {
    id: 'tc_carrelage', title: '4. Carrelage de la terrasse (Arithmétique & PGCD)', ch: 'Arithmétique • Ch. 14',
    skills: ['Chercher', 'Modéliser', 'Calculer'],
    context: 'On veut carreler une terrasse rectangulaire de 420 cm sur 300 cm avec des dalles carrées toutes identiques, sans aucune découpe et les plus grandes possibles. Les dalles sont vendues par boîtes de 6 à 29 € la boîte.',
    question: 'Quelle est la taille d’une dalle, combien de dalles faut-il et quel est le budget total ?',
    hints: [
      'Décompose 420 et 300 en produits de facteurs premiers pour trouver leur plus grand diviseur commun (PGCD).',
      '420 = 2² × 3 × 5 × 7 et 300 = 2² × 3 × 5² → PGCD = 2² × 3 × 5 = 60 cm.',
      'Calcule combien de dalles de 60 cm tiennent en longueur et en largeur, multiplie, puis divise par 6 (en arrondissant à la boîte supérieure).'
    ],
    solution: 'PGCD(420 ; 300) = 60 cm. En longueur : 420 ÷ 60 = 7 dalles ; en largeur : 300 ÷ 60 = 5 dalles. Total : 7 × 5 = 35 dalles. Boîtes : 35 ÷ 6 ≈ 5,83 → 6 boîtes obligatoires. Budget = 6 × 29 = 174 €.'
  },
  {
    id: 'tc_soldes', title: '5. Double démarque : piège des pourcentages !', ch: 'Proportionnalité • Ch. 1',
    skills: ['Chercher', 'Raisonner', 'Calculer', 'Communiquer'],
    context: 'Une paire de baskets affichée à 120 € subit une première remise de −20 %, puis une deuxième démarque de −10 % sur le prix déjà soldé. Lucas affirme : « Super, ça fait −30 % donc elles coûtent 84 € ! »',
    question: 'Lucas a-t-il raison ? Quel est le vrai prix final et le pourcentage global exact de réduction ?',
    hints: [
      'Calcule le prix après −20 % (× 0,8), puis applique −10 % (× 0,9) sur ce NOUVEAU prix.',
      'Multiplie directement les deux coefficients : 0,8 × 0,9 = 0,72.',
      'Un coefficient de 0,72 correspond à 1 − 0,72 = 0,28 soit −28 % (et non −30 % !).'
    ],
    solution: 'Prix final = 120 × 0,8 × 0,9 = 120 × 0,72 = 86,40 € (et non 84 €). Lucas a tort : deux remises successives ne s’additionnent pas ! La réduction globale exacte est de 28 %.'
  },
  {
    id: 'tc_thales_arbre', title: '6. Mesurer un arbre géant avec un bâton (Thalès)', ch: 'Thalès • Ch. 7',
    skills: ['Modéliser', 'Représenter', 'Calculer'],
    context: 'Pour mesurer un filao trop haut, Inès plante verticalement un bâton [MN] de 1,6 m à 18 m du pied B de l’arbre. Elle recule jusqu’au point A (à 2 m derrière le bâton) pour que son œil au sol, le sommet N du bâton et le sommet C de l’arbre soient alignés.',
    question: 'Quelle est la hauteur BC de l’arbre ? (Les droites (MN) et (BC) sont verticales, donc parallèles.)',
    hints: [
      'Fais un schéma des deux triangles emboîtés AMN et ABC de sommet commun A. Attention à la distance totale AB !',
      'AM = 2 m et AB = 2 + 18 = 20 m (ne pas prendre 18 m !).',
      'Applique Thalès : AM / AB = MN / BC ⇒ 2 / 20 = 1,6 / BC.'
    ],
    solution: 'A, M, B et A, N, C sont alignés et (MN) // (BC). D’après le théorème de Thalès : AM / AB = MN / BC ⇒ 2 / 20 = 1,6 / BC ⇒ BC = (20 × 1,6) ÷ 2 = 16 m.'
  },
  {
    id: 'tc_maquette', title: '7. Maquette de piscine (Agrandissement k² et k³)', ch: 'Espace & Volumes • Ch. 10',
    skills: ['Modéliser', 'Raisonner', 'Calculer'],
    context: 'Un architecte fabrique la maquette d’une piscine à l’échelle 1/50 (donc la vraie piscine est un agrandissement de rapport k = 50). Le fond de la maquette a une aire de 18 cm² et la maquette contient 0,36 L d’eau.',
    question: 'Quelle sera l’aire réelle du fond (en m²) et le volume réel d’eau nécessaire (en m³) ?',
    hints: [
      'Pour un agrandissement de rapport k = 50, les aires sont multipliées par k² et les volumes par k³ !',
      'Aire réelle = 18 × 50² cm². Rappelle-toi que 1 m² = 10 000 cm².',
      'Volume réel = 0,36 × 50³ Litres. Rappelle-toi que 1 m³ = 1 000 L.'
    ],
    solution: 'Aire réelle = 18 × 2 500 = 45 000 cm² = 4,5 m². Volume réel = 0,36 × 125 000 = 45 000 L = 45 m³.'
  },
  {
    id: 'tc_forfait', title: '8. Choisir le meilleur abonnement sport (Équations / Fonctions)', ch: 'Équations & Fonctions • Ch. 5 / 16',
    skills: ['Modéliser', 'Calculer', 'Communiquer'],
    context: 'Une salle d’escalade propose deux formules : Formule Libre à 11 € la séance, ou Formule Pass à 36 € d’abonnement annuel + 7 € la séance.',
    question: 'Pour combien de séances les deux formules coûtent-elles exactement le même prix ? Quelle formule conseiller à un élève qui vient 12 fois dans l’année ?',
    hints: [
      'Appelle x le nombre de séances et exprime le prix de chaque formule en fonction de x.',
      'Résous l’équation 11x = 36 + 7x.',
      '4x = 36 ⇒ x = 9 séances (99 €). Au-delà de 9 séances, le Pass est plus économique.'
    ],
    solution: 'Équation : 11x = 36 + 7x ⇒ 4x = 36 ⇒ x = 9 séances (coût identique : 99 €). Pour 12 séances : Libre = 132 €, Pass = 36 + 84 = 120 € → le Pass fait économiser 12 €.'
  },
  {
    id: 'tc_stats_classe', title: '9. Comparer deux classes de 4e (Moyenne, Médiane, Étendue)', ch: 'Statistiques • Ch. 8',
    skills: ['Chercher', 'Raisonner', 'Communiquer'],
    context: 'Notes sur 20 de deux groupes de 7 élèves : Groupe A : 11 ; 12 ; 12 ; 13 ; 13 ; 14 ; 16. Groupe B : 4 ; 6 ; 13 ; 14 ; 17 ; 18 ; 19.',
    question: 'Compare la moyenne, la médiane et l’étendue des deux groupes. Lequel est le plus homogène et pourquoi ?',
    hints: [
      'Les deux séries sont déjà triées par ordre croissant (7 valeurs → la médiane est la 4e valeur).',
      'Calcule la somme des 7 notes ÷ 7 pour chaque groupe : surprise, la moyenne est identique !',
      'Compare les étendues (Max − Min) : 5 pour le Groupe A contre 15 pour le Groupe B.'
    ],
    solution: 'Groupe A : Moyenne = 91/7 = 13 • Médiane = 13 • Étendue = 16 − 11 = 5. Groupe B : Moyenne = 91/7 = 13 • Médiane = 14 • Étendue = 19 − 4 = 15. Les moyennes sont égales, mais le Groupe A est beaucoup plus homogène (étendue 3 fois plus petite).'
  },
  {
    id: 'tc_tombola', title: '10. Tombola équitable du FSE (Probabilités)', ch: 'Probabilités • Ch. 9',
    skills: ['Modéliser', 'Raisonner', 'Calculer'],
    context: 'Une urne du FSE contient 12 boules bleues (petit lot), 6 boules rouges (gros lot) et des boules blanches (perdu). On veut que la probabilité de gagner un lot (bleu ou rouge) soit exactement égale à 3/5.',
    question: 'Combien de boules blanches faut-il mettre dans l’urne ? Quelle sera alors la probabilité de remporter le gros lot ?',
    hints: [
      'Il y a 12 + 6 = 18 boules gagnantes, qui doivent représenter 3/5 du total.',
      'Si 3 parts (3/5) valent 18 boules, combien vaut 1 part (1/5) ? Puis les 5 parts ?',
      '1 part = 18 ÷ 3 = 6 boules → Total = 5 × 6 = 30 boules → donc 30 − 18 = 12 boules blanches.'
    ],
    solution: '18 boules gagnantes = 3/5 du total ⇒ total = (18 × 5) ÷ 3 = 30 boules. Il faut donc 30 − 18 = 12 boules blanches. P(gros lot) = 6/30 = 1/5 = 0,2 (20 %).'
  },
  {
    id: 'tc_barres_equipes', title: '11. Partage des fonds du voyage Erasmus+ (Modèles en barres)', ch: 'Modèles en barres • Ch. 19',
    skills: ['Représenter', 'Modéliser', 'Calculer'],
    context: 'Trois classes ont récolté ensemble 690 € pour le projet Erasmus+. La 4e B a récolté 50 € de plus que la 4e A, et la 4e C a récolté le double de la 4e A.',
    question: 'Quelle somme exacte chaque classe a-t-elle récoltée ?',
    hints: [
      'Représente la somme de la 4e A par 1 bloc x. Alors 4e B = 1 bloc x + 50 €, et 4e C = 2 blocs x.',
      'En tout, cela fait 4 blocs x + 50 € = 690 €.',
      'Retire 50 € (reste 640 €), puis partage en 4 parts égales : x = 640 ÷ 4 = 160 €.'
    ],
    solution: '4x + 50 = 690 ⇒ 4x = 640 ⇒ x = 160 €. Donc : 4e A = 160 €, 4e B = 210 € et 4e C = 320 €. Vérification : 160 + 210 + 320 = 690 € ✓ !'
  },
  {
    id: 'tc_fractions_budget', title: '12. Budget de la sortie scolaire (Fractions de reste)', ch: 'Fractions • Ch. 4',
    skills: ['Modéliser', 'Représenter', 'Calculer'],
    context: 'Sur le budget d’une sortie, 2/5 servent à payer le bus, 1/3 du RESTE sert pour les entrées du musée, et il reste enfin 160 € pour le goûter.',
    question: 'Quelle fraction du budget total représente le goûter ? Quel était le budget total de la sortie ?',
    hints: [
      'Après avoir payé 2/5 pour le bus, il reste 3/5 du budget total.',
      'Le musée coûte 1/3 de ce reste : (1/3) × (3/5) = 1/5 du budget total.',
      'Il reste donc 1 − 2/5 − 1/5 = 2/5 du budget pour le goûter, et ces 2/5 valent 160 € !'
    ],
    solution: 'Reste après bus = 3/5. Musée = (1/3)×(3/5) = 1/5. Goûter = 1 − 2/5 − 1/5 = 2/5 du total. Puisque 2/5 = 160 €, 1/5 = 80 € et le budget total (5/5) = 5 × 80 = 400 €.'
  },
  {
    id: 'tc13_thales_phare',
    title: 'La hauteur du phare de Sainte-Suzanne',
    ch: 'Thalès',
    skills: ['Modéliser', 'Représenter', 'Calculer', 'Communiquer'],
    context: 'Par temps ensoleillé, un élève de 1,60 m se place à 18 m du pied du phare. Son ombre mesure 2,40 m et le bout de son ombre coïncide exactement avec le bout de l’ombre du phare.',
    question: 'Quelle est la hauteur réelle du phare (arrondie au décimètre près) ?',
    hints: [
      'Les rayons du soleil sont parallèles : on obtient une configuration de Thalès avec deux triangles rectangles emboîtés.',
      'La distance totale entre le bout de l’ombre et le pied du phare est 2,40 + 18 = 20,40 m.',
      'Écris l’égalité des rapports : 2,40 / 20,40 = 1,60 / H, puis fais un produit en croix.'
    ],
    solution: 'Distance totale = 20,40 m. D’après Thalès : 2,40 / 20,40 = 1,60 / H → H = (20,40 × 1,60) ÷ 2,40 = 13,6 m.'
  },
  {
    id: 'tc14_cosinus_toit',
    title: 'La pente du toit en tôle à Saint-Pierre',
    ch: 'Cosinus',
    skills: ['Modéliser', 'Calculer', 'Raisonner'],
    context: 'Pour résister aux vents cycloniques, la charpente d’une maison a une demi-portée horizontale de 4,50 m et des chevrons (côté incliné) de longueur 5,20 m.',
    question: 'Quel est l’angle d’inclinaison du toit par rapport à l’horizontale (au degré près) ? Est-il conforme à la norme locale (entre 25° et 35°) ?',
    hints: [
      'Schématise un triangle rectangle : le côté horizontal (4,50 m) est adjacent à l’angle cherché, et le chevron (5,20 m) est l’hypoténuse.',
      'Calcule cos(α) = 4,50 ÷ 5,20 ≈ 0,8654.',
      'Utilise la touche arccos (cos⁻¹) de la calculatrice en mode Degrés.'
    ],
    solution: 'cos(α) = 4,50 / 5,20 ≈ 0,8654 → α = arccos(4,50 / 5,20) ≈ 30°. Comme 25° ≤ 30° ≤ 35°, la pente est parfaitement conforme.'
  },
  {
    id: 'tc15_relatifs_piton',
    title: 'Expédition météo au Piton des Neiges',
    ch: 'Nombres relatifs',
    skills: ['Chercher', 'Calculer', 'Communiquer'],
    context: 'À 16 h, au gîte de la Caverne Dufour (2 479 m), il fait +4 °C. Entre 16 h et 22 h, la température baisse de 1,5 °C par heure. Entre 22 h et 5 h, elle baisse encore de 0,5 °C par heure, puis remonte de 6,5 °C au lever du soleil à 8 h.',
    question: 'Quelle température fera-t-il à 5 h du matin, puis à 8 h ? À quel moment aura-t-il gelé (< 0 °C) ?',
    hints: [
      'De 16 h à 22 h, il y a 6 heures : calcule 4 + 6 × (−1,5).',
      'De 22 h à 5 h, il y a 7 heures : retranche encore 7 × 0,5 °C.',
      'À 8 h, ajoute +6,5 °C à la température de 5 h.'
    ],
    solution: 'À 22 h : 4 + 6 × (−1,5) = 4 − 9 = −5 °C (il gèle dès 19 h). À 5 h : −5 + 7 × (−0,5) = −8,5 °C. À 8 h : −8,5 + 6,5 = −2 °C.'
  },
  {
    id: 'tc16_puissances_stockage',
    title: 'Le disque dur du club photo du collège',
    ch: 'Puissances',
    skills: ['Modéliser', 'Calculer', 'Raisonner'],
    context: 'Le club photo stocke 2 400 photos de 4 Mo chacune et 35 vidéos de 120 Mo chacune sur une clé USB de 16 Go (1 Go = 10³ Mo).',
    question: 'La clé USB est-elle suffisante ? Donne l’espace occupé en Mo puis en Go, en notation scientifique.',
    hints: [
      'Calcule la taille totale des photos (2 400 × 4 Mo) et celle des vidéos (35 × 120 Mo).',
      'Additionne les deux tailles en Mo et compare avec 16 Go = 16 × 10³ Mo = 16 000 Mo.',
      'Écris la taille totale sous la forme a × 10ⁿ avec 1 ≤ a < 10.'
    ],
    solution: 'Photos = 9 600 Mo ; Vidéos = 4 200 Mo ; Total = 13 800 Mo = 1,38 × 10⁴ Mo = 13,8 Go = 1,38 × 10¹ Go. Comme 13,8 Go < 16 Go, la clé suffit (il reste 2,2 Go).'
  },
  {
    id: 'tc17_stats_bus',
    title: 'Ponctualité de la ligne Car Jaune',
    ch: 'Statistiques',
    skills: ['Chercher', 'Calculer', 'Communiquer'],
    context: 'Sur 7 trajets matinaux vers le collège, on relève les temps de parcours (en min) : 28 ; 35 ; 24 ; 42 ; 29 ; 31 ; 28.',
    question: 'Calcule la moyenne, la médiane et l’étendue de cette série. Le transporteur affirme « moins de 30 min dans au moins la moitié des cas » : a-t-il raison ?',
    hints: [
      'Range d’abord les 7 durées dans l’ordre croissant : 24 ; 28 ; 28 ; 29 ; 31 ; 35 ; 42.',
      'La médiane est la 4e valeur (le milieu) et l’étendue est Max − Min.',
      'La moyenne est la somme des 7 valeurs divisée par 7.'
    ],
    solution: 'Moyenne = 217 ÷ 7 = 31 min. Médiane = 29 min (4e valeur). Étendue = 42 − 24 = 18 min. Comme la médiane est 29 min (< 30 min), au moins la moitié des trajets durent moins de 30 min : il a raison !'
  },
  {
    id: 'tc18_probas_tombola',
    title: 'La tombola du voyage Erasmus+',
    ch: 'Probabilités',
    skills: ['Modéliser', 'Calculer', 'Raisonner'],
    context: 'Pour financer le voyage en Sicile, les 4e vendent 200 tickets : 1 gros lot, 9 paniers garnis, 30 lots surprise et le reste est perdant. Léa achète 1 ticket.',
    question: 'Quelle est la probabilité que Léa gagne un lot ? Quelle est la probabilité qu’elle ne gagne rien ? Combien de tickets faut-il vendre à 2 € pour récolter 320 € net après 80 € de frais ?',
    hints: [
      'Additionne d’abord tous les tickets gagnants : 1 + 9 + 30 = 40 tickets.',
      'P(gagner) = 40 / 200 (à simplifier), et P(perdre) = 1 − P(gagner).',
      'Pour 320 € net + 80 € de frais = 400 € de recette totale, divise par 2 €.'
    ],
    solution: 'Gagnants = 40/200 = 1/5 = 0,20 (20 %). Perdants = 1 − 0,20 = 0,80 (80 %). Recette nécessaire = 320 + 80 = 400 €, soit 400 ÷ 2 = 200 tickets (tous les tickets !).'
  },
  {
    id: 'tc19_arith_sachets',
    title: 'Les sachets de bonbons piment & samoussas',
    ch: 'Arithmétique',
    skills: ['Chercher', 'Raisonner', 'Calculer'],
    context: 'Pour la fête du collège, la cantine prépare 84 samoussas et 60 bonbons piment. On veut composer le plus grand nombre possible de barquettes identiques sans aucun reste.',
    question: 'Combien de barquettes peut-on préparer au maximum, et que contiendra chaque barquette ?',
    hints: [
      'Décompose 84 et 60 en produits de facteurs premiers.',
      'Repère les facteurs premiers communs pour trouver le plus grand diviseur commun (PGCD).',
      'Divise 84 et 60 par ce nombre de barquettes pour connaître le contenu d’une barquette.'
    ],
    solution: '84 = 2² × 3 × 7 et 60 = 2² × 3 × 5. PGCD(84 ; 60) = 2² × 3 = 12 barquettes maximum. Chaque barquette contient 84 ÷ 12 = 7 samoussas et 60 ÷ 12 = 5 bonbons piment.'
  },
  {
    id: 'tc20_fonctions_forfait',
    title: 'Choisir le meilleur abonnement cinéma',
    ch: 'Notion de fonction',
    skills: ['Modéliser', 'Représenter', 'Calculer', 'Raisonner'],
    context: 'Le cinéma Rex propose deux formules : Tarif A = 8,50 € la séance ; Tarif B = carte annuelle à 22 € puis 5,50 € la séance.',
    question: 'Exprime le prix payé f(x) et g(x) en fonction du nombre x de séances. À partir de combien de séances par an le Tarif B devient-il plus avantageux ?',
    hints: [
      'Tarif A : f(x) = 8,5x. Tarif B : g(x) = 5,5x + 22.',
      'Cherche pour quelle valeur de x on a 5,5x + 22 = 8,5x.',
      'Teste avec x = 7 puis x = 8 séances pour conclure proprement.'
    ],
    solution: 'f(x) = 8,5x et g(x) = 5,5x + 22. Égalité : 3x = 22 → x ≈ 7,33. Pour 7 séances : A = 59,50 € < B = 60,50 €. Pour 8 séances : B = 66 € < A = 68 €. Le Tarif B est plus avantageux dès 8 séances.'
  },
  {
    id: 'tc21_transformations_frise',
    title: 'Créer une frise de lambrequins créoles',
    ch: 'Transformations',
    skills: ['Représenter', 'Raisonner', 'Communiquer'],
    context: 'Un artisan découpe un motif de lambrequin en bois de largeur 15 cm et de hauteur 24 cm pour décorer une varangue de 4,80 m de long. Il répète le motif par translation horizontale, puis réalise un retour symétrique à l’angle.',
    question: 'Combien de motifs entiers composent la frise de 4,80 m ? Quelle translation permet de passer du 1er motif au 10e motif ?',
    hints: [
      'Convertis 4,80 m en centimètres : 480 cm.',
      'Divise 480 cm par la largeur d’un motif (15 cm).',
      'Pour passer du 1er au 10e motif, il y a 9 décalages (pas 10 !).'
    ],
    solution: '480 ÷ 15 = 32 motifs exacts. Du 1er au 10e motif, on effectue 9 translations de 15 cm, soit une translation horizontale de 9 × 15 = 135 cm (1,35 m).'
  },
  {
    id: 'tc22_triangles_egaux_pont',
    title: 'La charpente symétrique d’une passerelle',
    ch: 'Triangles égaux',
    skills: ['Raisonner', 'Représenter', 'Communiquer'],
    context: 'Sur le plan d’une passerelle, deux poutres [AB] et [CD] se coupent en leur milieu O. On sait que OA = OB = 2,6 m, OC = OD = 1,8 m et AC = 3,1 m.',
    question: 'Sans mesurer, explique pourquoi les triangles OAC et OBD sont égaux et déduis-en la longueur de la poutre [BD].',
    hints: [
      'Repère les longueurs égales données par le milieu O : OA = OB et OC = OD.',
      'Que peux-tu dire des angles AÔC et BÔD ? Ils sont opposés par le sommet !',
      'Applique le cas d’égalité CAC (deux côtés égaux et l’angle compris entre eux égal).'
    ],
    solution: 'OA = OB, OC = OD et AÔC = BÔD (opposés par le sommet). D’après le cas CAC, les triangles OAC et OBD sont égaux. Leurs côtés homologues sont égaux, donc BD = AC = 3,1 m.'
  },
  {
    id: 'tc23_cercle_antenne',
    title: 'Installer une borne Wi-Fi équidistante',
    ch: 'Milieux & Cercle circonscrit',
    skills: ['Modéliser', 'Représenter', 'Raisonner'],
    context: 'Trois salles informatiques A, B et C forment un triangle rectangle en A avec AB = 12 m et AC = 16 m. On veut poser une unique borne Wi-Fi à égale distance des trois salles.',
    question: 'Où exactement doit-on placer la borne ? Quelle distance la séparera de chacune des trois salles ?',
    hints: [
      'Le point équidistant des 3 sommets d’un triangle est le centre de son cercle circonscrit.',
      'Dans un triangle rectangle, le centre du cercle circonscrit est le MILIEU de l’hypoténuse [BC] !',
      'Calcule BC par Pythagore (12² + 16²), puis divise par 2 pour obtenir le rayon.'
    ],
    solution: 'BC² = 12² + 16² = 144 + 256 = 400 → BC = 20 m. La borne doit être placée au milieu de [BC], à 20 ÷ 2 = 10 m de chacune des trois salles.'
  },
  {
    id: 'tc24_scratch_polygone',
    title: 'Le robot traceur de l’atelier Scratch',
    ch: 'Scratch & Algo',
    skills: ['Modéliser', 'Chercher', 'Calculer', 'Communiquer'],
    context: 'Un script Scratch contient : « Répéter 6 fois : [Avancer de 45 pas ; Tourner à droite de ? degrés] ». L’élève souhaite tracer un hexagone régulier fermé, puis calculer son périmètre en cm (1 pas = 0,2 cm).',
    question: 'Quel angle de rotation doit-il saisir ? Quel est le périmètre total en cm, et comment modifier le script pour tracer un octogone régulier de même périmètre ?',
    hints: [
      'Pour fermer un polygone régulier, le lutin effectue un tour complet de 360° réparti sur 6 sommets.',
      'Calcule le périmètre en pas (6 × 45) puis convertis en cm (× 0,2).',
      'Pour un octogone (8 côtés) de même périmètre (270 pas), calcule 270 ÷ 8 pas et 360° ÷ 8.'
    ],
    solution: 'Angle hexagone = 360 ÷ 6 = 60°. Périmètre = 6 × 45 = 270 pas = 54 cm. Pour un octogone : « Répéter 8 fois : Avancer de 33,75 pas ; Tourner de 45° ».'
  }
];

const tcState = { idx: 0, themeFilter: 'all', hintsShown: 0, showSol: false, isStudent: false };

function openComplexTasksModal() {
  tcState.isStudent = false;
  tcState.hintsShown = 0;
  tcState.showSol = false;
  renderComplexTasksUI('tachesComplexesBody');
  const m = document.getElementById('tachesComplexesModal');
  if (m) m.classList.add('open');
}
function closeComplexTasksModal() {
  const m = document.getElementById('tachesComplexesModal');
  if (m) m.classList.remove('open');
}

function filterComplexTasks(themeVal, targetId) {
  tcState.themeFilter = themeVal || 'all';
  const filtered = tcState.themeFilter === 'all'
    ? COMPLEX_TASKS_4E.map((item, i) => ({ item, i }))
    : COMPLEX_TASKS_4E.map((item, i) => ({ item, i })).filter(x => x.item.ch === tcState.themeFilter);
  if (filtered.length) tcState.idx = filtered[0].i;
  tcState.hintsShown = 0;
  tcState.showSol = false;
  renderComplexTasksUI(targetId || 'tachesComplexesBody');
}

function selectComplexTask(idx, targetId) {
  tcState.idx = idx;
  tcState.hintsShown = 0;
  tcState.showSol = false;
  renderComplexTasksUI(targetId || 'tachesComplexesBody');
}

function renderComplexTasksUI(targetId = 'tachesComplexesBody') {
  const box = document.getElementById(targetId);
  if (!box) return;
  const t = COMPLEX_TASKS_4E[tcState.idx] || COMPLEX_TASKS_4E[0];
  const allSkills = ['Chercher', 'Modéliser', 'Représenter', 'Raisonner', 'Calculer', 'Communiquer'];

  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <select class="${tcState.isStudent ? 'auto-select' : 'hub-select'}" style="max-width:210px; font-weight:800;" onchange="filterComplexTasks(this.value, '${targetId}')">
        <option value="all" ${tcState.themeFilter === 'all' ? 'selected' : ''}>📚 Tous thèmes (${COMPLEX_TASKS_4E.length})</option>
        ${Array.from(new Set(COMPLEX_TASKS_4E.map(x => x.ch))).map(ch => `<option value="${escapeHtml(ch)}" ${tcState.themeFilter === ch ? 'selected' : ''}>${escapeHtml(ch)}</option>`).join('')}
      </select>
      <select class="${tcState.isStudent ? 'auto-select' : 'hub-select'}" style="flex:1; min-width:220px;" onchange="selectComplexTask(Number(this.value), '${targetId}')">
        ${COMPLEX_TASKS_4E.map((item, i) => ({ item, i })).filter(x => tcState.themeFilter === 'all' || x.item.ch === tcState.themeFilter).map(({ item, i }) => `<option value="${i}" ${i === tcState.idx ? 'selected' : ''}>${escapeHtml(item.title)} (${escapeHtml(item.ch)})</option>`).join('')}
      </select>
      ${!tcState.isStudent ? `<button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.82rem;" onclick="printComplexTaskPdf()">🖨️ PDF (Sujet + 3 Coups de pouce + Corrigé)</button>` : ''}
    </div>

    <div style="background:#ffffff; border:2px solid #6366f1; border-radius:16px; padding:18px; display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <strong style="font-size:1.12rem; color:#1e1b4b;">🧩 ${escapeHtml(t.title)}</strong>
        <span class="flash-cat-pill">${escapeHtml(t.ch)}</span>
      </div>
      <div style="font-size:0.96rem; line-height:1.55; color:#1e293b; background:#f8fafc; border-radius:10px; padding:12px 14px; border-left:4px solid #4f46e5;">
        ${escapeHtml(t.context)}
      </div>
      <div style="font-size:1.02rem; font-weight:900; color:#0f172a;">❓ ${escapeHtml(t.question)}</div>

      <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
        <span style="font-size:0.74rem; font-weight:900; color:#64748b;">6 compétences travaillées :</span>
        ${allSkills.map(sk => {
          const active = t.skills.includes(sk);
          return `<span style="font-size:0.74rem; font-weight:800; padding:2px 9px; border-radius:999px; background:${active ? '#dbeafe' : '#f1f5f9'}; color:${active ? '#1d4ed8' : '#94a3b8'}; border:1px solid ${active ? '#93c5fd' : '#e2e8f0'};">${active ? '✓ ' : ''}${sk}</span>`;
        }).join('')}
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" ${tcState.hintsShown >= 3 ? 'disabled' : ''} onclick="tcState.hintsShown=Math.min(3,tcState.hintsShown+1); renderComplexTasksUI('${targetId}');">
          💡 Révéler Coup de pouce ${Math.min(3, tcState.hintsShown + 1)} / 3
        </button>
        <button type="button" class="btn ${tcState.showSol ? 'btn-success' : 'btn-primary'}" onclick="tcState.showSol=!tcState.showSol; renderComplexTasksUI('${targetId}');">
          ${tcState.showSol ? '🙈 Masquer la solution' : '✅ Afficher la solution rédigée'}
        </button>
      </div>

      ${tcState.hintsShown > 0 ? `
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${t.hints.slice(0, tcState.hintsShown).map((h, i) => `
            <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-left:4px solid #f59e0b; border-radius:9px; padding:8px 12px; font-size:0.86rem; font-weight:700; color:#92400e;">
              <strong>💡 Coup de pouce n°${i + 1} :</strong> ${escapeHtml(h)}
            </div>`).join('')}
        </div>` : ''}

      ${tcState.showSol ? `
        <div style="background:#f0fdf4; border:2px solid #22c55e; border-radius:11px; padding:12px 14px; font-size:0.9rem; font-weight:700; color:#14532d; line-height:1.5;">
          <strong>✅ Correction rédigée :</strong><br>${escapeHtml(t.solution)}
        </div>` : ''}
    </div>`;
}

function printComplexTaskPdf() {
  const t = COMPLEX_TASKS_4E[tcState.idx] || COMPLEX_TASKS_4E[0];
  const css = `
    @page { size: A4 portrait; margin: 12mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .tc-box { border: 2px solid #1e3a8a; border-radius: 10px; padding: 14px 16px; margin-bottom: 12mm; }
    .tc-box h1 { margin: 0 0 6px 0; font-size: 14pt; color: #1e3a8a; }
    .tc-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; margin-bottom: 12mm; }
    .tc-card { border: 1.6px dashed #d97706; border-radius: 9px; padding: 9px 10px; background: #fffbeb; font-size: 8.8pt; }
    .tc-corr { border: 2px solid #16a34a; border-radius: 10px; padding: 12px 14px; background: #f0fdf4; page-break-before: always; }
  `;
  const body = `
    <div class="tc-box">
      <div style="display:flex; justify-content:space-between; font-size:8.5pt; color:#475569; margin-bottom:5px;">
        <strong>COLLÈGE PAUL HERMANN • TÂCHE COMPLEXE 4<sup>e</sup> (${escapeHtml(t.ch)})</strong><span>Îlot / Nom : ........................</span>
      </div>
      <h1>🧩 ${escapeHtml(t.title)}</h1>
      <p style="font-size:10.5pt; line-height:1.5;">${escapeHtml(t.context)}</p>
      <p style="font-size:11pt; font-weight:900;">❓ ${escapeHtml(t.question)}</p>
      <p style="font-size:8.5pt; color:#475569;"><em>Compétences : ${t.skills.join(' • ')}. Explique toute ta démarche (même si elle n’est pas terminée !).</em></p>
      <div style="height:68mm; border:1px dotted #94a3b8; border-radius:8px; margin-top:8px; padding:6px; font-size:8pt; color:#94a3b8;">Espace de recherche / schéma / calculs :</div>
    </div>
    <div style="font-size:8.5pt; font-weight:800; color:#92400e; margin-bottom:4px;">✂ CARTES « COUP DE POUCE » À DÉCOUPER (à distribuer aux îlots bloqués) :</div>
    <div class="tc-cards">
      ${t.hints.map((h, i) => `<div class="tc-card"><strong>💡 Coup de pouce n°${i + 1}</strong><hr style="border:none; border-top:1px solid #fcd34d;">${escapeHtml(h)}</div>`).join('')}
    </div>
    <div class="tc-corr">
      <h2 style="margin:0 0 8px 0; color:#065f46;">✅ CORRIGÉ ENSEIGNANT — ${escapeHtml(t.title)}</h2>
      <p style="font-size:10.5pt; line-height:1.55;">${escapeHtml(t.solution)}</p>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Tâche Complexe — ${escapeHtml(t.title)}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 5. 🔺 PUZZLES « TARSIA / TRIOMINOS » (HEXAGONE 6 PIÈCES — PDF + ÉLÈVES)
 * ========================================================================== */
const TARSIA_BANKS = {
  relatifs: {
    label: '± Nombres relatifs',
    pairs: [
      ['−7 + 12', '5'], ['−4 − 9', '−13'], ['−3 × (−6)', '18'], ['−24 ÷ 4', '−6'],
      ['5 − (−4)', '9'], ['(−4)²', '16'], ['−4²', '−16'], ['−2 + 3 × (−4)', '−14']
    ]
  },
  fractions: {
    label: '🍰 Fractions',
    pairs: [
      ['1/2 + 1/4', '3/4'], ['1 − 2/5', '3/5'], ['2/3 × 3/5', '2/5'], ['1/2 ÷ 1/4', '2'],
      ['3/4 × 8', '6'], ['5/6 − 1/3', '1/2'], ['Inverse de 3/7', '7/3'], ['3/5 de 25', '15']
    ]
  },
  litteral: {
    label: '🔤 Calcul littéral',
    pairs: [
      ['3x + 5x', '8x'], ['3(x + 4)', '3x + 12'], ['−2(x − 5)', '−2x + 10'], ['4x × 2x', '8x²'],
      ['6x + 6', '6(x + 1)'], ['7x − 9x', '−2x'], ['x(x + 3)', 'x² + 3x'], ['5x + 2 − 2x', '3x + 2']
    ]
  },
  equations: {
    label: '⚖️ Équations',
    pairs: [
      ['3x = 18', 'x = 6'], ['x + 7 = 12', 'x = 5'], ['2x + 1 = 9', 'x = 4'], ['5x − 3 = 12', 'x = 3'],
      ['4x = −28', 'x = −7'], ['x − 4 = 11', 'x = 15'], ['3x + 2 = 2x + 9', 'x = 7'], ['2x = 1', 'x = 0,5']
    ]
  },
  puissances: {
    label: '🔟 Puissances & Carrés',
    pairs: [
      ['10³ × 10²', '10⁵'], ['10⁶ ÷ 10²', '10⁴'], ['(10²)³', '10⁶'], ['10⁰', '1'],
      ['2⁴', '16'], ['√144', '12'], ['10⁻²', '0,01'], ['3³', '27']
    ]
  },
  pourcentages: {
    label: '🏷️ Pourcentages & Coeff.',
    pairs: [
      ['+20 %', '× 1,2'], ['−20 %', '× 0,8'], ['+50 %', '× 1,5'], ['−25 %', '× 0,75'],
      ['+5 %', '× 1,05'], ['−10 %', '× 0,9'], ['25 % de 80', '20'], ['10 % de 350', '35']
    ]
  }
};

const tarsiaState = {
  theme: 'relatifs',
  pieces: [],
  slots: [],
  rots: [0,0,0,0,0,0],
  selSlot: null,
  solved: false,
  valCode: ''
};

function buildTarsiaPuzzle(themeKey) {
  const bank = TARSIA_BANKS[themeKey] || TARSIA_BANKS.relatifs;
  const six = shuffle([...bank.pairs]).slice(0, 6);
  const pieces = [];
  for (let i = 0; i < 6; i++) {
    const prevEdge = (i + 5) % 6;
    pieces.push({
      id: i,
      edges: [
        { text: six[prevEdge][1], pairId: prevEdge },
        { text: six[i][0],        pairId: i },
        { text: '★',              pairId: -1 }
      ]
    });
  }
  tarsiaState.theme = themeKey;
  tarsiaState.pieces = pieces;
  tarsiaState.slots = shuffle([0, 1, 2, 3, 4, 5]);
  tarsiaState.rots = Array.from({ length: 6 }, () => Math.floor(Math.random() * 3));
  tarsiaState.selSlot = null;
  tarsiaState.solved = false;
  tarsiaState.valCode = '';
}

function getSlotEdge(slotIdx, edgePos) {
  const pid = tarsiaState.slots[slotIdx];
  const rot = tarsiaState.rots[slotIdx] || 0;
  const piece = tarsiaState.pieces[pid];
  return piece.edges[(edgePos + rot) % 3];
}

function buildTarsiaHexSvg(assembledMode) {
  const cx = 220, cy = 200, R = 172;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const colors = ['#eff6ff','#f0fdf4','#fefce8','#faf5ff','#fff7ed','#fdf2f8'];
  let parts = '';
  let matchedInternal = 0;

  for (let s = 0; s < 6; s++) {
    const a0 = (-Math.PI / 2) + s * (Math.PI / 3);
    const a1 = a0 + (Math.PI / 3);
    const x1 = cx + R * Math.cos(a0), y1 = cy + R * Math.sin(a0);
    const x2 = cx + R * Math.cos(a1), y2 = cy + R * Math.sin(a1);

    const pid = assembledMode ? s : tarsiaState.slots[s];
    const eLeft  = assembledMode ? tarsiaState.pieces[s].edges[0] : getSlotEdge(s, 0);
    const eRight = assembledMode ? tarsiaState.pieces[s].edges[1] : getSlotEdge(s, 1);
    const eOut   = assembledMode ? tarsiaState.pieces[s].edges[2] : getSlotEdge(s, 2);

    const nextRightLeft = assembledMode ? tarsiaState.pieces[(s + 1) % 6].edges[0] : getSlotEdge((s + 1) % 6, 0);
    const edgeOk = eRight.pairId >= 0 && eRight.pairId === nextRightLeft.pairId && eRight.text !== nextRightLeft.text;
    if (edgeOk) matchedInternal++;

    const isSel = !assembledMode && tarsiaState.selSlot === s;
    const fill = isSel ? '#fef08a' : colors[pid % colors.length];
    const stroke = isSel ? '#d97706' : '#334155';

    const mxL = (cx + x1) / 2, myL = (cy + y1) / 2;
    const mxR = (cx + x2) / 2, myR = (cy + y2) / 2;
    const mxO = (x1 + x2) / 2, myO = (y1 + y2) / 2;
    const gX = (cx + x1 + x2) / 3, gY = (cy + y1 + y2) / 3;

    const pull = (mx, my, k = 0.34) => [mx + (gX - mx) * k, my + (gY - my) * k];
    const [txL, tyL] = pull(mxL, myL, 0.36);
    const [txR, tyR] = pull(mxR, myR, 0.36);
    const [txO, tyO] = pull(mxO, myO, 0.34);

    const clickAttr = assembledMode ? '' : `style="cursor:pointer;" onclick="clickStuTarsiaSlot(${s})"`;

    parts += `<g ${clickAttr}>
      <polygon points="${cx},${cy} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 3.5 : 2}"/>
      <text x="${txL.toFixed(1)}" y="${(tyL + 4).toFixed(1)}" text-anchor="middle" font-size="10.2" font-weight="900" fill="#1e3a8a">${esc(eLeft.text)}</text>
      <text x="${txR.toFixed(1)}" y="${(tyR + 4).toFixed(1)}" text-anchor="middle" font-size="10.2" font-weight="900" fill="#6b21a8">${esc(eRight.text)}</text>
      <text x="${txO.toFixed(1)}" y="${(tyO + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="${eOut.text === '★' ? '#94a3b8' : '#0f172a'}">${esc(eOut.text)}</text>
      <circle cx="${gX.toFixed(1)}" cy="${gY.toFixed(1)}" r="9" fill="rgba(15,23,42,0.08)"/>
      <text x="${gX.toFixed(1)}" y="${(gY + 3.5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="900" fill="#475569">${pid + 1}</text>
    </g>`;

    if (edgeOk && !assembledMode) {
      parts += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#16a34a" stroke-width="4" stroke-linecap="round"/>`;
    }
  }

  return {
    matchedInternal,
    svg: `<svg viewBox="0 0 440 400" width="100%" style="max-width:430px; height:auto; display:block; margin:0 auto; font-family:system-ui,Arial,sans-serif;" xmlns="http://www.w3.org/2000/svg">${parts}</svg>`
  };
}

function openTarsiaModal() {
  if (!tarsiaState.pieces.length) buildTarsiaPuzzle(tarsiaState.theme);
  renderTarsiaTbiModal();
  const m = document.getElementById('tarsiaModal');
  if (m) m.classList.add('open');
}
function closeTarsiaModal() {
  const m = document.getElementById('tarsiaModal');
  if (m) m.classList.remove('open');
}

function renderTarsiaTbiModal() {
  const body = document.getElementById('tarsiaModalBody');
  if (!body) return;
  const built = buildTarsiaHexSvg(true);
  body.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <strong style="font-size:0.84rem;">Thème :</strong>
        <select class="hub-select" onchange="buildTarsiaPuzzle(this.value); renderTarsiaTbiModal();">
          ${Object.entries(TARSIA_BANKS).map(([k, v]) => `<option value="${k}" ${tarsiaState.theme === k ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-secondary" onclick="buildTarsiaPuzzle(tarsiaState.theme); renderTarsiaTbiModal();">🎲 Nouvelles paires</button>
      </div>
      <button type="button" class="btn btn-primary" onclick="printTarsiaPdf()">🖨️ Imprimer (Planche à découper + Corrigé)</button>
    </div>
    <div style="display:grid; grid-template-columns:minmax(280px, 430px) 1fr; gap:14px; align-items:center;">
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:14px; padding:10px;">
        ${built.svg}
        <div style="font-size:0.75rem; color:#64748b; text-align:center; font-weight:700;">Aperçu assemblé (les pièces sont mélangées sur la fiche élève à découper)</div>
      </div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        <div style="font-weight:900; font-size:0.9rem; color:#1e1b4b;">🔗 6 paires reliées dans cet hexagone :</div>
        ${tarsiaState.pieces.map((p, i) => `
          <div style="background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #4f46e5; border-radius:8px; padding:6px 10px; font-size:0.84rem; font-weight:800;">
            Arête #${i + 1} : <span style="color:#6b21a8;">${escapeHtml(p.edges[1].text)}</span> ⟷ <span style="color:#15803d;">${escapeHtml(tarsiaState.pieces[(i + 1) % 6].edges[0].text)}</span>
          </div>`).join('')}
        <div style="font-size:0.78rem; color:#475569; margin-top:4px;">💡 Les 6 bords marqués « ★ » forment le contour extérieur de l’hexagone.</div>
      </div>
    </div>`;
}

function printTarsiaPdf() {
  if (!tarsiaState.pieces.length) buildTarsiaPuzzle(tarsiaState.theme);
  const bank = TARSIA_BANKS[tarsiaState.theme] || TARSIA_BANKS.relatifs;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const shuffledPieces = shuffle([...tarsiaState.pieces]);

  const drawSingleTriSvg = (p) => `
    <svg viewBox="0 0 220 195" width="76mm" height="67mm" xmlns="http://www.w3.org/2000/svg" style="font-family:Arial,sans-serif;">
      <polygon points="110,12 18,178 202,178" fill="#ffffff" stroke="#0f172a" stroke-width="2.2" stroke-dasharray="6,3"/>
      <text x="68" y="106" text-anchor="middle" font-size="13" font-weight="900" fill="#1e3a8a" transform="rotate(-60 68 106)">${esc(p.edges[0].text)}</text>
      <text x="152" y="106" text-anchor="middle" font-size="13" font-weight="900" fill="#6b21a8" transform="rotate(60 152 106)">${esc(p.edges[1].text)}</text>
      <text x="110" y="164" text-anchor="middle" font-size="14" font-weight="900" fill="#64748b">${esc(p.edges[2].text)}</text>
    </svg>`;

  const assembled = buildTarsiaHexSvg(true).svg;
  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .tp-page { page-break-after: always; }
    .tp-hdr { display: flex; justify-content: space-between; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 8px; }
    .tp-hdr h1 { margin: 0; font-size: 13.5pt; color: #1e3a8a; }
    .tp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; justify-items: center; margin-top: 8mm; }
  `;
  const body = `
    <div class="tp-page">
      <div class="tp-hdr"><h1>🔺 Puzzle Tarsia / Triominos 4<sup>e</sup> — ${escapeHtml(bank.label)}</h1><span>✂ À découper par îlot</span></div>
      <div style="font-size:9pt; color:#475569;">Découpe les 6 triangles puis assemble-les en <strong>Hexagone</strong> en faisant correspondre chaque calcul avec sa réponse (les étoiles ★ vont sur le bord extérieur) !</div>
      <div class="tp-grid">${shuffledPieces.map(drawSingleTriSvg).join('')}</div>
    </div>
    <div>
      <div class="tp-hdr"><h1 style="color:#065f46;">✅ CORRIGÉ ASSEMBLÉ — Tarsia (${escapeHtml(bank.label)})</h1><span>Hexagone 6 pièces</span></div>
      <div style="margin-top:14mm;">${assembled}</div>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Puzzle Tarsia 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

function clickStuTarsiaSlot(slotIdx) {
  if (tarsiaState.solved) return;
  if (tarsiaState.selSlot === null) {
    tarsiaState.selSlot = slotIdx;
    if (typeof stuGameBeep === 'function') stuGameBeep(520, 0.05);
  } else if (tarsiaState.selSlot === slotIdx) {
    tarsiaState.rots[slotIdx] = (tarsiaState.rots[slotIdx] + 1) % 3;
    if (typeof stuGameBeep === 'function') stuGameBeep(640, 0.06);
  } else {
    const a = tarsiaState.selSlot, b = slotIdx;
    [tarsiaState.slots[a], tarsiaState.slots[b]] = [tarsiaState.slots[b], tarsiaState.slots[a]];
    [tarsiaState.rots[a], tarsiaState.rots[b]] = [tarsiaState.rots[b], tarsiaState.rots[a]];
    tarsiaState.selSlot = null;
    if (typeof stuGameBeep === 'function') stuGameBeep(700, 0.06);
  }
  const chk = buildTarsiaHexSvg(false);
  if (chk.matchedInternal === 6) {
    tarsiaState.solved = true;
    tarsiaState.selSlot = null;
    if (typeof recordStuGameOutcome === 'function') {
      tarsiaState.valCode = recordStuGameOutcome('tarsia', true, 50, 6, 6);
    }
    if (typeof stuGameBeep === 'function') stuGameBeep(960, 0.18);
  }
  if (typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
}

function rotateSelectedStuTarsia() {
  if (tarsiaState.selSlot === null || tarsiaState.solved) return;
  tarsiaState.rots[tarsiaState.selSlot] = (tarsiaState.rots[tarsiaState.selSlot] + 1) % 3;
  const chk = buildTarsiaHexSvg(false);
  if (chk.matchedInternal === 6) {
    tarsiaState.solved = true;
    tarsiaState.selSlot = null;
    if (typeof recordStuGameOutcome === 'function') tarsiaState.valCode = recordStuGameOutcome('tarsia', true, 50, 6, 6);
  }
  if (typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
}

function renderStuTarsiaHtml() {
  if (!tarsiaState.pieces.length) buildTarsiaPuzzle('relatifs');
  const built = buildTarsiaHexSvg(false);
  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="buildTarsiaPuzzle(this.value); renderStudentGamesPanel();">
          ${Object.entries(TARSIA_BANKS).map(([k, v]) => `<option value="${k}" ${tarsiaState.theme === k ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
        <span class="passport-pill" style="background:#dcfce7; color:#166534;">✅ Arêtes justes : ${built.matchedInternal} / 6</span>
      </div>
      <div class="sg-bar-group">
        <button type="button" class="btn btn-primary" ${tarsiaState.selSlot === null || tarsiaState.solved ? 'disabled' : ''} onclick="rotateSelectedStuTarsia()">🔄 Pivoter triangle</button>
        <button type="button" class="btn btn-secondary" onclick="buildTarsiaPuzzle(tarsiaState.theme); renderStudentGamesPanel();">🎲 Nouveau puzzle</button>
      </div>
    </div>
    ${tarsiaState.solved ? `
      <div class="sg-end-card" style="padding:14px;">
        <div style="font-size:1.15rem; font-weight:900; color:#15803d;">🏆 HEXAGONE TARSIA ASSEMBLÉ (6/6 arêtes • +50 XP) !</div>
        ${tarsiaState.valCode ? `<div style="display:flex; gap:8px; justify-content:center; align-items:center; flex-wrap:wrap;"><span class="auto-code-box" style="margin:0; padding:5px 12px; font-size:0.86rem;">${escapeHtml(tarsiaState.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyTarCode" onclick="copyStuGameCode('${escapeHtml(tarsiaState.valCode)}','Puzzle Tarsia 4e','btnCopyTarCode')">📋 Copier code</button></div>` : ''}
      </div>` : ''}
    <div style="background:#ffffff; border:2px solid #cbd5e1; border-radius:16px; padding:14px; text-align:center;">
      ${built.svg}
      <div style="font-size:0.82rem; color:#475569; font-weight:700; margin-top:6px;">
        💡 Clique sur <strong>un triangle puis sur un autre</strong> pour les échanger. Clique <strong>deux fois sur le même triangle</strong> (ou sur 🔄 Pivoter) pour le faire tourner ! Les <strong>★</strong> vont à l’extérieur.
      </div>
    </div>`;
}

/* ==========================================================================
 * 6. 🔢 CARRÉS MAGIQUES 3×3 & SUDOMATHS 4×4 (TBI + ÉLÈVES + PDF 4/A4)
 * ========================================================================== */
const LO_SHU_BASE = [
  [[8,1,6],[3,5,7],[4,9,2]],
  [[4,9,2],[3,5,7],[8,1,6]],
  [[6,1,8],[7,5,3],[2,9,4]],
  [[2,7,6],[9,5,1],[4,3,8]]
];

function buildMagicSquareData(theme = 'relatifs') {
  const base = LO_SHU_BASE[Math.floor(Math.random() * LO_SHU_BASE.length)];
  const pk = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const fR = (n) => (n < 0 ? `−${Math.abs(n)}` : String(n));
  const fF = (n, d) => typeof pyrFmtFrac === 'function' ? pyrFmtFrac(n, d) : `${n}/${d}`;

  let grid, magicSumText, label;
  if (theme === 'fractions') {
    const den = pk([4, 5, 6]);
    const step = pk([1, 2]);
    const shift = pk([-3, -2, 0, 1]);
    grid = base.map(r => r.map(v => fF((v - 5) * step + shift, den)));
    magicSumText = fF(3 * shift, den);
    label = '🍰 Carré Magique Fractions';
  } else if (theme === 'entiers') {
    const a = pk([2, 3]);
    const b = pk([1, 2, 4, 5]);
    grid = base.map(r => r.map(v => String(v * a + b)));
    magicSumText = String(3 * (5 * a + b));
    label = '🔢 Carré Magique Entiers';
  } else {
    const a = pk([1, 2]);
    const shift = pk([-6, -5, -4, -3]);
    grid = base.map(r => r.map(v => fR((v + shift) * a)));
    magicSumText = fR(3 * ((5 + shift) * a));
    label = '± Carré Magique Relatifs';
  }
  const patterns = [
    ['0,0', '1,1', '0,2', '2,1'],
    ['0,1', '1,1', '2,0', '1,2'],
    ['0,0', '1,0', '1,1', '2,2']
  ];
  const given = new Set(pk(patterns));
  return { kind: 'magic', theme, label, size: 3, grid, given, magicSumText };
}

function buildSudomath4x4Data() {
  let g = [[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]];
  const perm = shuffle([1, 2, 3, 4]);
  g = g.map(r => r.map(v => perm[v - 1]));
  if (Math.random() < 0.5) [g[0], g[1]] = [g[1], g[0]];
  if (Math.random() < 0.5) [g[2], g[3]] = [g[3], g[2]];

  const cagesDef = [
    { cells: [[0,0],[0,1]], color: '#dbeafe' },
    { cells: [[0,2],[0,3],[1,3]], color: '#dcfce7' },
    { cells: [[1,0],[2,0]], color: '#fef3c7' },
    { cells: [[1,1],[1,2],[2,1]], color: '#f3e8ff' },
    { cells: [[2,2],[2,3],[3,3]], color: '#fee2e2' },
    { cells: [[3,0],[3,1],[3,2]], color: '#cffafe' }
  ];
  const cages = cagesDef.map((cg, idx) => ({
    id: idx,
    color: cg.color,
    cells: cg.cells,
    sum: cg.cells.reduce((s, [r, c]) => s + g[r][c], 0)
  }));
  const given = new Set(['0,0', '1,2', '2,3', '3,1']);
  return { kind: 'sudo', label: '🧩 Sudomath 4×4 (Sommes + 1 à 4)', size: 4, grid: g.map(r => r.map(String)), given, cages };
}

const magicSudoState = {
  kind: 'magic',
  theme: 'relatifs',
  data: null,
  inputs: {},
  status: {},
  solved: false,
  msg: '',
  teamIdx: 0,
  awarded: false,
  valCode: ''
};

function initMagicSudo(isStudent = false) {
  magicSudoState.data = magicSudoState.kind === 'sudo'
    ? buildSudomath4x4Data()
    : buildMagicSquareData(magicSudoState.theme);
  magicSudoState.inputs = {};
  magicSudoState.status = {};
  magicSudoState.solved = false;
  magicSudoState.awarded = false;
  magicSudoState.valCode = '';
  magicSudoState.msg = magicSudoState.kind === 'sudo'
    ? 'Place 1, 2, 3 et 4 une seule fois par ligne et par colonne en respectant la somme indiquée dans chaque zone colorée !'
    : `Complète la grille pour que chaque ligne, colonne et diagonale ait la somme magique : ${magicSudoState.data.magicSumText}`;
  if (isStudent && typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
  else if (typeof renderMagicSudoTbiUI === 'function') renderMagicSudoTbiUI();
}

function checkMagicSudo(isStudent = false) {
  const d = magicSudoState.data;
  if (!d) return;
  let tot = 0, ok = 0;
  const modeNorm = d.theme === 'fractions' ? 'fractions' : 'relatifs';
  for (let r = 0; r < d.size; r++) {
    for (let c = 0; c < d.size; c++) {
      const k = `${r},${c}`;
      if (d.given.has(k)) continue;
      tot++;
      const el = document.getElementById(`msIn_${r}_${c}`);
      const val = el ? el.value.trim() : (magicSudoState.inputs[k] || '');
      magicSudoState.inputs[k] = val;
      const uN = typeof normalizeCalcPyrAnswer === 'function' ? normalizeCalcPyrAnswer(val, modeNorm) : val;
      const eN = typeof normalizeCalcPyrAnswer === 'function' ? normalizeCalcPyrAnswer(d.grid[r][c], modeNorm) : d.grid[r][c];
      if (uN && uN === eN) { magicSudoState.status[k] = 'ok'; ok++; }
      else magicSudoState.status[k] = 'err';
    }
  }
  if (ok === tot) {
    magicSudoState.solved = true;
    magicSudoState.msg = `🏆 BRAVO ! Grille 100 % réussie (${ok}/${tot}) !`;
    if (isStudent && typeof recordStuGameOutcome === 'function') {
      magicSudoState.valCode = recordStuGameOutcome('magicsudo', true, 45, ok, tot);
      if (typeof stuGameBeep === 'function') stuGameBeep(950, 0.16);
    } else if (typeof playPickerWinner === 'function') playPickerWinner();
  } else {
    magicSudoState.msg = `🔍 ${ok} / ${tot} cases justes : corrige les cases en rouge !`;
    if (isStudent && typeof stuGameBeep === 'function') stuGameBeep(260, 0.1);
  }
  if (isStudent && typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
  else renderMagicSudoTbiUI();
}

function revealOneMagicSudoHint(isStudent = false) {
  const d = magicSudoState.data;
  if (!d || magicSudoState.solved) return;
  for (let r = 0; r < d.size; r++) {
    for (let c = 0; c < d.size; c++) {
      const k = `${r},${c}`;
      if (!d.given.has(k) && magicSudoState.status[k] !== 'ok') {
        magicSudoState.inputs[k] = d.grid[r][c];
        magicSudoState.status[k] = 'ok';
        magicSudoState.msg = `💡 Indice : la case (${r + 1} ; ${c + 1}) vaut ${d.grid[r][c]}.`;
        if (isStudent && typeof renderStudentGamesPanel === 'function') renderStudentGamesPanel();
        else renderMagicSudoTbiUI();
        return;
      }
    }
  }
}

function buildMagicSudoBoardHtml(isStudent) {
  const d = magicSudoState.data;
  const cageColorMap = {}, cageTopLabel = {};
  if (d.kind === 'sudo' && d.cages) {
    d.cages.forEach(cg => {
      cg.cells.forEach(([r, c], idx) => {
        cageColorMap[`${r},${c}`] = cg.color;
        if (idx === 0) cageTopLabel[`${r},${c}`] = `Σ=${cg.sum}`;
      });
    });
  }
  return `
    <div class="ms-grid size-${d.size}">
      ${d.grid.map((row, r) => row.map((val, c) => {
        const k = `${r},${c}`;
        const bg = cageColorMap[k] || '';
        const badge = cageTopLabel[k] ? `<span class="ms-cage-tag">${cageTopLabel[k]}</span>` : '';
        if (d.given.has(k)) {
          return `<div class="ms-cell given" style="${bg ? `background:${bg};` : ''}">${badge}<span>${escapeHtml(val)}</span></div>`;
        }
        const st = magicSudoState.status[k] || '';
        return `<div class="ms-cell edit ${st}" style="${bg && !st ? `background:${bg};` : ''}">
          ${badge}
          <input type="text" id="msIn_${r}_${c}" class="ms-in" value="${escapeHtml(magicSudoState.inputs[k] || '')}" placeholder="?" oninput="magicSudoState.inputs['${k}']=this.value" onkeydown="if(event.key==='Enter') checkMagicSudo(${isStudent});">
        </div>`;
      }).join('')).join('')}
    </div>`;
}

function printMagicSudo4UpPdf() {
  const items = Array.from({ length: 4 }, () =>
    magicSudoState.kind === 'sudo' ? buildSudomath4x4Data() : buildMagicSquareData(magicSudoState.theme)
  );
  const mkTable = (d, showSol) => {
    const cMap = {}, cLbl = {};
    if (d.cages) d.cages.forEach(cg => cg.cells.forEach(([r, c], idx) => { cMap[`${r},${c}`] = cg.color; if (idx === 0) cLbl[`${r},${c}`] = `Σ=${cg.sum}`; }));
    return `<table class="msp-t">
      ${d.grid.map((row, r) => `<tr>${row.map((val, c) => {
        const k = `${r},${c}`;
        const bg = cMap[k] ? `background:${cMap[k]};` : (d.given.has(k) ? 'background:#eef2ff;' : '');
        const txt = (showSol || d.given.has(k)) ? escapeHtml(val) : '';
        return `<td style="${bg}"><div class="msp-tag">${cLbl[k] || ''}</div><b>${txt}</b></td>`;
      }).join('')}</tr>`).join('')}
    </table>`;
  };
  const css = `
    @page { size: A4 portrait; margin: 8mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .msp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; page-break-after: always; }
    .msp-card { border: 1.5px dashed #475569; border-radius: 10px; padding: 8px 10px; text-align: center; }
    .msp-t { border-collapse: collapse; margin: 8px auto; }
    .msp-t td { width: 17mm; height: 17mm; border: 1.5px solid #1e293b; text-align: center; vertical-align: middle; position: relative; font-size: 11pt; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .msp-tag { position: absolute; top: 1px; left: 2px; font-size: 6.5pt; font-weight: 800; color: #334155; }
  `;
  const mkPage = (showSol) => `
    <div class="msp-grid">
      ${items.map((d, i) => `
        <div class="msp-card">
          <div style="font-size:9pt; font-weight:900; color:${showSol ? '#065f46' : '#1e3a8a'};">${showSol ? '✅ CORRIGÉ' : ''} ${escapeHtml(d.label)} #${i + 1}</div>
          <div style="font-size:7.6pt; color:#475569;">${d.kind === 'sudo' ? 'Chiffres 1 à 4 par ligne/colonne + sommes Σ' : `Somme magique (lignes, col., diag.) = <strong>${escapeHtml(d.magicSumText)}</strong>`}</div>
          ${mkTable(d, showSol)}
        </div>`).join('')}
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${mkPage(false)}${mkPage(true)}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Carrés Magiques & Sudomaths 4e</title><style>${css}</style></head><body>${mkPage(false)}${mkPage(true)}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

function awardMagicSudoTbi() {
  if (magicSudoState.awarded || !magicSudoState.solved) return;
  const scores = ensureClassScores();
  while (scores.length <= magicSudoState.teamIdx) scores.push(0);
  addScoreToTeam(magicSudoState.teamIdx, 2);
  magicSudoState.awarded = true;
  toggleScoreboard(true);
  renderMagicSudoTbiUI();
}

function renderMagicSudoTbiUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!magicSudoState.data) { initMagicSudo(false); return; }
  const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${magicSudoState.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <select class="hub-select" onchange="magicSudoState.kind=this.value; initMagicSudo(false);">
            <option value="magic" ${magicSudoState.kind === 'magic' ? 'selected' : ''}>🔢 Carré Magique 3×3</option>
            <option value="sudo" ${magicSudoState.kind === 'sudo' ? 'selected' : ''}>🧩 Sudomath 4×4 (Zones Σ)</option>
          </select>
          ${magicSudoState.kind === 'magic' ? `
            <select class="hub-select" onchange="magicSudoState.theme=this.value; initMagicSudo(false);">
              <option value="relatifs" ${magicSudoState.theme === 'relatifs' ? 'selected' : ''}>± Nombres relatifs</option>
              <option value="fractions" ${magicSudoState.theme === 'fractions' ? 'selected' : ''}>🍰 Fractions</option>
              <option value="entiers" ${magicSudoState.theme === 'entiers' ? 'selected' : ''}>🔢 Entiers</option>
            </select>` : ''}
          <select class="hub-select" onchange="magicSudoState.teamIdx=Number(this.value)">${ilotOpts}</select>
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" ${magicSudoState.solved ? 'disabled' : ''} onclick="revealOneMagicSudoHint(false)">💡 1 Indice</button>
          <button type="button" class="btn btn-secondary" onclick="printMagicSudo4UpPdf()">🖨️ PDF (4 grilles / A4)</button>
          <button type="button" class="btn btn-primary" onclick="initMagicSudo(false)">🎲 Nouvelle grille</button>
        </div>
      </div>

      <div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:18px; padding:20px 16px; display:flex; flex-direction:column; align-items:center; gap:14px;">
        <div style="font-size:0.94rem; font-weight:800; color:${magicSudoState.solved ? '#15803d' : 'var(--text-main)'}; text-align:center;">
          ${magicSudoState.kind === 'magic' ? `<span class="flash-cat-pill" style="margin-right:8px;">Somme magique = <strong>${escapeHtml(magicSudoState.data.magicSumText)}</strong></span>` : ''}
          ${magicSudoState.msg}
        </div>
        ${buildMagicSudoBoardHtml(false)}
        <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
          ${!magicSudoState.solved
            ? `<button type="button" class="btn btn-success" style="padding:10px 24px; font-size:1rem;" onclick="checkMagicSudo(false)">✅ Vérifier la grille</button>`
            : `<button type="button" class="btn ${magicSudoState.awarded ? 'btn-success' : 'btn-flash'}" ${magicSudoState.awarded ? 'disabled' : ''} onclick="awardMagicSudoTbi()">${magicSudoState.awarded ? '✓ Crédité !' : `🏆 +2 pts à Îlot ${magicSudoState.teamIdx + 1}`}</button>
               <button type="button" class="btn btn-primary" onclick="initMagicSudo(false)">🎲 Rejouer</button>`}
        </div>
      </div>
    </div>`;
}

function renderStuMagicSudoHtml() {
  if (!magicSudoState.data) { initMagicSudo(true); return ''; }
  return `
    <div class="sg-bar">
      <div class="sg-bar-group">
        <select class="auto-select" onchange="magicSudoState.kind=this.value; initMagicSudo(true);">
          <option value="magic" ${magicSudoState.kind === 'magic' ? 'selected' : ''}>🔢 Carré Magique 3×3</option>
          <option value="sudo" ${magicSudoState.kind === 'sudo' ? 'selected' : ''}>🧩 Sudomath 4×4 (Zones Σ)</option>
        </select>
        ${magicSudoState.kind === 'magic' ? `
          <select class="auto-select" onchange="magicSudoState.theme=this.value; initMagicSudo(true);">
            <option value="relatifs" ${magicSudoState.theme === 'relatifs' ? 'selected' : ''}>± Nombres relatifs</option>
            <option value="fractions" ${magicSudoState.theme === 'fractions' ? 'selected' : ''}>🍰 Fractions</option>
            <option value="entiers" ${magicSudoState.theme === 'entiers' ? 'selected' : ''}>🔢 Entiers</option>
          </select>` : ''}
      </div>
      <div class="sg-bar-group">
        <button type="button" class="btn btn-secondary" ${magicSudoState.solved ? 'disabled' : ''} onclick="revealOneMagicSudoHint(true)">💡 1 Indice</button>
        <button type="button" class="btn btn-secondary" onclick="initMagicSudo(true)">🎲 Nouvelle</button>
      </div>
    </div>
    <div class="sg-q-card" style="align-items:center;">
      <div style="font-size:0.88rem; font-weight:800; color:${magicSudoState.solved ? '#15803d' : '#334155'};">
        ${magicSudoState.kind === 'magic' ? `<span class="passport-pill" style="margin-right:6px;">Somme magique = <strong>${escapeHtml(magicSudoState.data.magicSumText)}</strong></span>` : ''}
        ${magicSudoState.msg}
      </div>
      ${buildMagicSudoBoardHtml(true)}
      <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center; align-items:center;">
        ${!magicSudoState.solved
          ? `<button type="button" class="btn btn-success" onclick="checkMagicSudo(true)">✅ Vérifier ma grille</button>`
          : `${magicSudoState.valCode ? `<span class="auto-code-box" style="margin:0; padding:5px 12px; font-size:0.86rem;">${escapeHtml(magicSudoState.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyMsCode" onclick="copyStuGameCode('${escapeHtml(magicSudoState.valCode)}','Carré Magique / Sudomath','btnCopyMsCode')">📋 Copier code</button>` : ''}
             <button type="button" class="btn btn-primary" onclick="initMagicSudo(true)">🎲 Autre grille</button>`}
      </div>
    </div>`;
};
/* --- END js/v137_modules.js --- */

/* --- BEGIN js/v138_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v138 — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 📏 Droite Graduée Interactive (Labo #21 : Relatifs, Fractions, Racines √n)
 *   2. 📄 Générateur de « Devoir Maison (DM) Clé en main » (PDF + Corrigé + QR)
 *   3. ✍️ Aide aux Appréciations de Bulletin Pronote (Classe + Variantes + CSV)
 * ========================================================================== */

/* ==========================================================================
 * 1. 📏 DROITE GRADUÉE INTERACTIVE (LABO MODULE #21 — TBI & PORTAIL ÉLÈVES)
 * ========================================================================== */
const vlabDroiteState = {
  mode: 'relatifs', // 'relatifs' | 'fractions' | 'racines'
  // Mode Relatifs
  relA: -4.5,
  relB: 3,
  showDist: true,
  showOpp: false,
  // Mode Fractions
  fracDen: 4,
  fracNumA: 3,
  fracNumB: 11,
  // Mode Racines carrées
  sqrtN: 20,
  sqrtZoom: 0 // 0 = unités, 1 = dixièmes, 2 = centièmes
};

function renderVLabDroite() {
  const st = vlabDroiteState;
  const body = document.getElementById('visualLabBody');
  if (!body) return;

  const modeTabs = `
    <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-bottom:12px;">
      <button type="button" class="btn ${st.mode === 'relatifs' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="vlabDroiteState.mode='relatifs'; renderVLabDroite();">± Nombres relatifs &amp; Distance</button>
      <button type="button" class="btn ${st.mode === 'fractions' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="vlabDroiteState.mode='fractions'; renderVLabDroite();">🍰 Fractions &amp; Subdivisions</button>
      <button type="button" class="btn ${st.mode === 'racines' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="vlabDroiteState.mode='racines'; renderVLabDroite();">√ Encadrer &amp; Zoomer √n</button>
    </div>`;

  if (st.mode === 'relatifs') {
    const a = Math.max(-10, Math.min(10, Number(st.relA) || 0));
    const b = Math.max(-10, Math.min(10, Number(st.relB) || 0));
    const minX = -10, maxX = 10, padL = 36, padR = 36, W = 760, H = 195, axisY = 108;
    const toX = (v) => padL + ((v - minX) / (maxX - minX)) * (W - padL - padR);
    const xA = toX(a), xB = toX(b), x0 = toX(0), xOpp = toX(-a);
    const dist = Math.round(Math.abs(b - a) * 100) / 100;
    const cmp = a < b ? '<' : (a > b ? '>' : '=');
    const fRel = (n) => (n < 0 ? `−${fmtFr(Math.abs(n))}` : fmtFr(n));

    let ticks = '';
    for (let v = minX; v <= maxX; v++) {
      const tx = toX(v);
      const isZero = v === 0;
      ticks += `<line x1="${tx.toFixed(1)}" y1="${axisY - (isZero ? 14 : 8)}" x2="${tx.toFixed(1)}" y2="${axisY + (isZero ? 14 : 8)}" stroke="${isZero ? '#dc2626' : '#334155'}" stroke-width="${isZero ? 2.8 : 1.5}"/>`;
      ticks += `<text x="${tx.toFixed(1)}" y="${axisY + 28}" text-anchor="middle" font-size="${isZero ? 13 : 11}" font-weight="${isZero ? 900 : 700}" fill="${isZero ? '#dc2626' : '#334155'}">${v < 0 ? '−' + Math.abs(v) : v}</text>`;
      if (v < maxX) {
        const halfX = toX(v + 0.5);
        ticks += `<line x1="${halfX.toFixed(1)}" y1="${axisY - 4}" x2="${halfX.toFixed(1)}" y2="${axisY + 4}" stroke="#94a3b8" stroke-width="1"/>`;
      }
    }

    const distSvg = st.showDist && a !== b ? `
      <line x1="${xA.toFixed(1)}" y1="${axisY - 36}" x2="${xB.toFixed(1)}" y2="${axisY - 36}" stroke="#16a34a" stroke-width="3" stroke-dasharray="5,3"/>
      <line x1="${xA.toFixed(1)}" y1="${axisY - 44}" x2="${xA.toFixed(1)}" y2="${axisY - 28}" stroke="#16a34a" stroke-width="2.5"/>
      <line x1="${xB.toFixed(1)}" y1="${axisY - 44}" x2="${xB.toFixed(1)}" y2="${axisY - 28}" stroke="#16a34a" stroke-width="2.5"/>
      <rect x="${((xA + xB) / 2 - 48).toFixed(1)}" y="${axisY - 64}" width="96" height="22" rx="6" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
      <text x="${((xA + xB) / 2).toFixed(1)}" y="${axisY - 49}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#14532d">AB = ${fmtFr(dist)}</text>` : '';

    const oppSvg = st.showOpp ? `
      <path d="M ${xA.toFixed(1)},${axisY + 40} Q ${x0.toFixed(1)},${axisY + 80} ${xOpp.toFixed(1)},${axisY + 40}" fill="none" stroke="#9333ea" stroke-width="2" stroke-dasharray="4,3"/>
      <circle cx="${xOpp.toFixed(1)}" cy="${axisY}" r="6.5" fill="#9333ea" stroke="#ffffff" stroke-width="2"/>
      <text x="${xOpp.toFixed(1)}" y="${axisY + 52}" text-anchor="middle" font-size="11" font-weight="900" fill="#6b21a8">Opposé A'(${fRel(-a)})</text>` : '';

    const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:760px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
      <line x1="${padL - 14}" y1="${axisY}" x2="${W - padR + 18}" y2="${axisY}" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="${W - padR + 22},${axisY} ${W - padR + 12},${axisY - 6} ${W - padR + 12},${axisY + 6}" fill="#0f172a"/>
      ${ticks}${distSvg}${oppSvg}
      <circle cx="${xA.toFixed(1)}" cy="${axisY}" r="8" fill="#2563eb" stroke="#ffffff" stroke-width="2.2"/>
      <text x="${xA.toFixed(1)}" y="${axisY - 14}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#1d4ed8">A(${fRel(a)})</text>
      <circle cx="${xB.toFixed(1)}" cy="${axisY}" r="8" fill="#ea580c" stroke="#ffffff" stroke-width="2.2"/>
      <text x="${xB.toFixed(1)}" y="${axisY - 14}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#c2410c">B(${fRel(b)})</text>
    </svg>`;

    body.innerHTML = `
      ${modeTabs}
      <div class="vlab-controls-bar" style="justify-content:center; gap:12px;">
        <div class="vlab-inputs">
          <span style="color:#1d4ed8;">🔵 A =</span>
          <input type="range" min="-10" max="10" step="0.5" value="${a}" oninput="vlabDroiteState.relA=Number(this.value); renderVLabDroite();">
          <strong style="min-width:42px;">${fRel(a)}</strong>
        </div>
        <div class="vlab-inputs">
          <span style="color:#c2410c;">🟠 B =</span>
          <input type="range" min="-10" max="10" step="0.5" value="${b}" oninput="vlabDroiteState.relB=Number(this.value); renderVLabDroite();">
          <strong style="min-width:42px;">${fRel(b)}</strong>
        </div>
        <label style="font-size:0.82rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
          <input type="checkbox" ${st.showDist ? 'checked' : ''} onchange="vlabDroiteState.showDist=this.checked; renderVLabDroite();"> Distance AB
        </label>
        <label style="font-size:0.82rem; font-weight:800; display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
          <input type="checkbox" ${st.showOpp ? 'checked' : ''} onchange="vlabDroiteState.showOpp=this.checked; renderVLabDroite();"> Opposé de A
        </label>
      </div>
      <div class="vlab-stage" style="gap:10px;">
        ${svg}
        <div class="vlab-explain">
          📏 <strong>Comparaison :</strong> ${fRel(a)} <strong>${cmp}</strong> ${fRel(b)} (plus un point est à droite, plus son abscisse est grande).
          ${st.showDist ? `<br>📐 <strong>Distance :</strong> AB = ${fRel(Math.max(a, b))} − (${fRel(Math.min(a, b))}) = <strong>${fmtFr(dist)}</strong>.` : ''}
        </div>
      </div>`;
    return;
  }

  if (st.mode === 'fractions') {
    const d = Math.max(2, Math.min(12, parseInt(st.fracDen, 10) || 4));
    const maxUnit = 4;
    const nA = Math.max(0, Math.min(maxUnit * d, parseInt(st.fracNumA, 10) || 0));
    const nB = Math.max(0, Math.min(maxUnit * d, parseInt(st.fracNumB, 10) || 0));
    const padL = 36, padR = 36, W = 760, H = 175, axisY = 104;
    const toX = (val) => padL + (val / maxUnit) * (W - padL - padR);
    const xA = toX(nA / d), xB = toX(nB / d);

    let ticks = '';
    for (let k = 0; k <= maxUnit * d; k++) {
      const tx = toX(k / d);
      const isInt = k % d === 0;
      ticks += `<line x1="${tx.toFixed(1)}" y1="${axisY - (isInt ? 14 : 7)}" x2="${tx.toFixed(1)}" y2="${axisY + (isInt ? 14 : 7)}" stroke="${isInt ? '#0f172a' : '#64748b'}" stroke-width="${isInt ? 2.5 : 1.2}"/>`;
      if (isInt) {
        ticks += `<text x="${tx.toFixed(1)}" y="${axisY + 31}" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0f172a">${k / d}</text>`;
      }
    }

    const decomp = (n) => {
      const q = Math.floor(n / d), r = n % d;
      return r === 0 ? `${q}` : (q === 0 ? `${n}/${d}` : `${q} + ${r}/${d}`);
    };
    const decA = fmtFr(Math.round((nA / d) * 1000) / 1000);
    const decB = fmtFr(Math.round((nB / d) * 1000) / 1000);

    const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:760px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
      <line x1="${padL - 10}" y1="${axisY}" x2="${W - padR + 18}" y2="${axisY}" stroke="#0f172a" stroke-width="2.5"/>
      <polygon points="${W - padR + 22},${axisY} ${W - padR + 12},${axisY - 6} ${W - padR + 12},${axisY + 6}" fill="#0f172a"/>
      ${ticks}
      <circle cx="${xA.toFixed(1)}" cy="${axisY}" r="8" fill="#2563eb" stroke="#ffffff" stroke-width="2.2"/>
      <text x="${xA.toFixed(1)}" y="${axisY - 18}" text-anchor="middle" font-size="13" font-weight="900" fill="#1d4ed8">A = ${nA}/${d}</text>
      <circle cx="${xB.toFixed(1)}" cy="${axisY}" r="8" fill="#16a34a" stroke="#ffffff" stroke-width="2.2"/>
      <text x="${xB.toFixed(1)}" y="${axisY - 40}" text-anchor="middle" font-size="13" font-weight="900" fill="#15803d">B = ${nB}/${d}</text>
      <line x1="${xB.toFixed(1)}" y1="${axisY - 34}" x2="${xB.toFixed(1)}" y2="${axisY - 8}" stroke="#16a34a" stroke-width="1.6" stroke-dasharray="3,2"/>
    </svg>`;

    body.innerHTML = `
      ${modeTabs}
      <div class="vlab-controls-bar" style="justify-content:center; gap:12px;">
        <div class="vlab-inputs">
          <span>Subdivisions (dénominateur) :</span>
          <input type="number" min="2" max="12" value="${d}" class="vlab-num-in" onchange="vlabDroiteState.fracDen=Math.max(2,Math.min(12,Number(this.value)||4)); renderVLabDroite();">
        </div>
        <div class="vlab-inputs">
          <span style="color:#1d4ed8;">🔵 A =</span>
          <input type="range" min="0" max="${maxUnit * d}" step="1" value="${nA}" oninput="vlabDroiteState.fracNumA=Number(this.value); renderVLabDroite();">
          <strong>${nA}/${d}</strong>
        </div>
        <div class="vlab-inputs">
          <span style="color:#15803d;">🟢 B =</span>
          <input type="range" min="0" max="${maxUnit * d}" step="1" value="${nB}" oninput="vlabDroiteState.fracNumB=Number(this.value); renderVLabDroite();">
          <strong>${nB}/${d}</strong>
        </div>
      </div>
      <div class="vlab-stage" style="gap:10px;">
        ${svg}
        <div class="vlab-explain">
          🍰 Chaque unité est partagée en <strong>${d} parts égales</strong> (1 graduation = ${frac('1', String(d))}).<br>
          🔵 <strong>A = ${frac(String(nA), String(d))}</strong> = <strong>${decomp(nA)}</strong> ≈ ${decA} &nbsp;•&nbsp;
          🟢 <strong>B = ${frac(String(nB), String(d))}</strong> = <strong>${decomp(nB)}</strong> ≈ ${decB}
        </div>
      </div>`;
    return;
  }

  // Mode Racines carrées √n avec 3 niveaux de zoom (Unités -> Dixièmes -> Centièmes)
  const n = Math.max(2, Math.min(150, parseInt(st.sqrtN, 10) || 20));
  const val = Math.sqrt(n);
  const kInt = Math.floor(val);
  const kTenth = Math.floor(val * 10) / 10;
  const kHund = Math.floor(val * 100) / 100;
  const z = st.sqrtZoom || 0;

  let minV, maxV, stepV, titleZoom;
  if (z === 0) {
    minV = Math.max(0, kInt - 2);
    maxV = kInt + 3;
    stepV = 1;
    titleZoom = `Zoom 1 : Unités (${kInt} < √${n} < ${kInt + 1})`;
  } else if (z === 1) {
    minV = kInt;
    maxV = kInt + 1;
    stepV = 0.1;
    titleZoom = `Zoom 2 : Dixièmes (${fmtFr(kTenth)} < √${n} < ${fmtFr(Math.round((kTenth + 0.1) * 10) / 10)})`;
  } else {
    minV = kTenth;
    maxV = Math.round((kTenth + 0.1) * 10) / 10;
    stepV = 0.01;
    titleZoom = `Zoom 3 : Centièmes (${fmtFr(kHund)} < √${n} < ${fmtFr(Math.round((kHund + 0.01) * 100) / 100)})`;
  }

  const padL = 42, padR = 42, W = 760, H = 175, axisY = 104;
  const toX = (v) => padL + ((v - minV) / (maxV - minV)) * (W - padL - padR);
  const xVal = toX(val);

  let ticks = '';
  const stepsCnt = Math.round((maxV - minV) / stepV);
  for (let i = 0; i <= stepsCnt; i++) {
    const v = Math.round((minV + i * stepV) * 1000) / 1000;
    const tx = toX(v);
    const isMajor = (z === 0) || (i === 0 || i === stepsCnt || i === 5);
    ticks += `<line x1="${tx.toFixed(1)}" y1="${axisY - (isMajor ? 14 : 8)}" x2="${tx.toFixed(1)}" y2="${axisY + (isMajor ? 14 : 8)}" stroke="${isMajor ? '#0f172a' : '#64748b'}" stroke-width="${isMajor ? 2.4 : 1.3}"/>`;
    ticks += `<text x="${tx.toFixed(1)}" y="${axisY + 29}" text-anchor="middle" font-size="${z === 2 && !isMajor ? 9.5 : 11.5}" font-weight="${isMajor ? 900 : 700}" fill="#1e293b">${fmtFr(v)}</text>`;
    if (z === 0) {
      ticks += `<text x="${tx.toFixed(1)}" y="${axisY + 45}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#64748b">(√${Math.round(v * v)})</text>`;
    }
  }

  const svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:760px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
    <line x1="${padL - 10}" y1="${axisY}" x2="${W - padR + 18}" y2="${axisY}" stroke="#0f172a" stroke-width="2.5"/>
    <polygon points="${W - padR + 22},${axisY} ${W - padR + 12},${axisY - 6} ${W - padR + 12},${axisY + 6}" fill="#0f172a"/>
    ${ticks}
    <line x1="${xVal.toFixed(1)}" y1="${axisY - 46}" x2="${xVal.toFixed(1)}" y2="${axisY}" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="4,2"/>
    <circle cx="${xVal.toFixed(1)}" cy="${axisY}" r="8" fill="#dc2626" stroke="#ffffff" stroke-width="2.2"/>
    <rect x="${(xVal - 58).toFixed(1)}" y="${axisY - 70}" width="116" height="24" rx="7" fill="#fee2e2" stroke="#dc2626" stroke-width="1.6"/>
    <text x="${xVal.toFixed(1)}" y="${axisY - 54}" text-anchor="middle" font-size="12.5" font-weight="900" fill="#991b1b">√${n} ≈ ${fmtFr(Math.round(val * 1000) / 1000)}</text>
  </svg>`;

  const isPerfect = kInt * kInt === n;
  body.innerHTML = `
    ${modeTabs}
    <div class="vlab-controls-bar" style="justify-content:center; gap:10px;">
      <div class="vlab-inputs">
        <span>Nombre n =</span>
        <input type="number" min="2" max="150" value="${n}" class="vlab-num-in" onchange="vlabDroiteState.sqrtN=Math.max(2,Math.min(150,Number(this.value)||20)); renderVLabDroite();">
        ${[2, 10, 20, 45, 75, 110].map(preset => `<button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.76rem;" onclick="vlabDroiteState.sqrtN=${preset}; renderVLabDroite();">√${preset}</button>`).join('')}
      </div>
      <div class="vlab-inputs">
        <button type="button" class="btn ${z === 0 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.78rem;" onclick="vlabDroiteState.sqrtZoom=0; renderVLabDroite();">🔍 Unités</button>
        <button type="button" class="btn ${z === 1 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.78rem;" onclick="vlabDroiteState.sqrtZoom=1; renderVLabDroite();">🔍 Dixièmes</button>
        <button type="button" class="btn ${z === 2 ? 'btn-primary' : 'btn-secondary'}" style="padding:4px 9px; font-size:0.78rem;" onclick="vlabDroiteState.sqrtZoom=2; renderVLabDroite();">🔍 Centièmes</button>
      </div>
    </div>
    <div class="vlab-stage" style="gap:10px;">
      <div class="vlab-step-badge">${titleZoom}</div>
      ${svg}
      <div class="vlab-explain">
        ${isPerfect
          ? `✅ <strong>${n} est un carré parfait !</strong> ${kInt}² = ${n}, donc √${n} = <strong>${kInt}</strong> (nombre entier exact).`
          : `📐 Car <strong>${kInt}² = ${kInt * kInt}</strong> &lt; <strong>${n}</strong> &lt; <strong>${(kInt + 1) * (kInt + 1)} = ${kInt + 1}²</strong>, on a l’encadrement à l’unité : <strong>${kInt} &lt; √${n} &lt; ${kInt + 1}</strong> (arrondi au dixième : <strong>${fmtFr(Math.round(val * 10) / 10)}</strong>).`}
      </div>
    </div>`;
}

/* ==========================================================================
 * 2. 📄 GÉNÉRATEUR DE « DEVOIR MAISON (DM) CLÉ EN MAIN » (PDF + CORRIGÉ + QR)
 * ========================================================================== */
const dmGenState = {
  title: 'Devoir Maison n°1 — Mathématiques 4e',
  dueDate: '',
  chId: '',
  exo1Key: '',
  exo2Key: '',
  taskIdx: 0,
  bonusKind: 'magic', // 'magic' | 'maze' | 'none'
  includeQr: true
};

function getFlatExercisesForChapter(chId) {
  const ch = typeof getChapterById === 'function' ? getChapterById(chId) : null;
  if (!ch || !Array.isArray(ch.sheets)) return [];
  const list = [];
  ch.sheets.forEach((sh, si) => {
    (sh.exercises || []).forEach((exo, ei) => {
      list.push({
        key: `${si}_${ei}`,
        label: `${sh.shortName || 'F' + (si + 1)} • Ex.${exo.num} — ${exo.title} (${exo.level || ''})`,
        sheet: sh,
        exo
      });
    });
  });
  return list;
}

function openDmGeneratorModal() {
  if (!dmGenState.chId) {
    dmGenState.chId = (typeof activeChapterId !== 'undefined' && activeChapterId)
      || (Array.isArray(CHAPTERS) && CHAPTERS[0] ? CHAPTERS[0].id : 'pythagore');
  }
  const exos = getFlatExercisesForChapter(dmGenState.chId);
  if (!dmGenState.exo1Key && exos[0]) dmGenState.exo1Key = exos[0].key;
  if (!dmGenState.exo2Key && exos[1]) dmGenState.exo2Key = exos[Math.min(4, exos.length - 1)].key;
  renderDmGeneratorModal();
  const m = document.getElementById('dmGeneratorModal');
  if (m) m.classList.add('open');
}

function closeDmGeneratorModal() {
  const m = document.getElementById('dmGeneratorModal');
  if (m) m.classList.remove('open');
}

function onDmChapterChange(chId) {
  dmGenState.chId = chId;
  const exos = getFlatExercisesForChapter(chId);
  dmGenState.exo1Key = exos[0] ? exos[0].key : '';
  dmGenState.exo2Key = exos[Math.min(4, exos.length - 1)] ? exos[Math.min(4, exos.length - 1)].key : '';
  renderDmGeneratorModal();
}

function renderDmGeneratorModal() {
  const body = document.getElementById('dmGeneratorBody');
  if (!body) return;
  const exos = getFlatExercisesForChapter(dmGenState.chId);
  const tasks = (typeof COMPLEX_TASKS_4E !== 'undefined' && Array.isArray(COMPLEX_TASKS_4E)) ? COMPLEX_TASKS_4E : [];
  const selTask = tasks[dmGenState.taskIdx] || tasks[0];

  body.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:10px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px;">
      <div style="display:flex; flex-direction:column; gap:4px;">
        <label style="font-size:0.78rem; font-weight:800; color:#334155;">📝 Titre du Devoir Maison</label>
        <input type="text" class="hub-input" value="${escapeHtml(dmGenState.title)}" oninput="dmGenState.title=this.value">
      </div>
      <div style="display:flex; flex-direction:column; gap:4px;">
        <label style="font-size:0.78rem; font-weight:800; color:#334155;">📅 À rendre pour le (facultatif)</label>
        <input type="text" class="hub-input" placeholder="Ex : Lundi 12 janvier" value="${escapeHtml(dmGenState.dueDate)}" oninput="dmGenState.dueDate=this.value">
      </div>
      <div style="display:flex; flex-direction:column; gap:4px;">
        <label style="font-size:0.78rem; font-weight:800; color:#334155;">📚 Chapitre principal</label>
        <select class="hub-input" onchange="onDmChapterChange(this.value)">
          ${(CHAPTERS || []).map(c => `<option value="${c.id}" ${c.id === dmGenState.chId ? 'selected' : ''}>${c.tag} — ${escapeHtml(c.title)}</option>`).join('')}
        </select>
      </div>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(250px, 1fr)); gap:10px;">
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:11px; display:flex; flex-direction:column; gap:6px;">
        <strong style="font-size:0.84rem; color:#1e3a8a;">1️⃣ Exercice 1 (Consolidation)</strong>
        <select class="hub-input" onchange="dmGenState.exo1Key=this.value;">
          ${exos.map(e => `<option value="${e.key}" ${e.key === dmGenState.exo1Key ? 'selected' : ''}>${escapeHtml(e.label)}</option>`).join('')}
        </select>
        <strong style="font-size:0.84rem; color:#1e3a8a; margin-top:4px;">2️⃣ Exercice 2 (Approfondissement)</strong>
        <select class="hub-input" onchange="dmGenState.exo2Key=this.value;">
          ${exos.map(e => `<option value="${e.key}" ${e.key === dmGenState.exo2Key ? 'selected' : ''}>${escapeHtml(e.label)}</option>`).join('')}
        </select>
      </div>

      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:11px; display:flex; flex-direction:column; gap:6px;">
        <strong style="font-size:0.84rem; color:#6b21a8;">3️⃣ Exercice 3 : Tâche complexe (Prise d'initiative)</strong>
        <select class="hub-input" onchange="dmGenState.taskIdx=Number(this.value); renderDmGeneratorModal();">
          ${tasks.map((t, i) => `<option value="${i}" ${i === dmGenState.taskIdx ? 'selected' : ''}>${escapeHtml(t.title)}</option>`).join('')}
        </select>
        ${selTask ? `<div style="font-size:0.76rem; color:#475569; background:#f8fafc; border-radius:7px; padding:6px 8px;">${escapeHtml(selTask.context.slice(0, 145))}…</div>` : ''}
      </div>
    </div>

    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:12px; padding:10px 14px;">
      <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:center;">
        <span style="font-size:0.84rem; font-weight:900; color:#312e81;">🎁 Défi Bonus (+2 pts) :</span>
        <select class="hub-select" onchange="dmGenState.bonusKind=this.value">
          <option value="magic" ${dmGenState.bonusKind === 'magic' ? 'selected' : ''}>🔢 Carré Magique 3×3 (Relatifs)</option>
          <option value="sudo" ${dmGenState.bonusKind === 'sudo' ? 'selected' : ''}>🧩 Sudomath 4×4 (Zones Σ)</option>
          <option value="none" ${dmGenState.bonusKind === 'none' ? 'selected' : ''}>Aucun bonus</option>
        </select>
        <label style="font-size:0.82rem; font-weight:800; display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
          <input type="checkbox" ${dmGenState.includeQr ? 'checked' : ''} onchange="dmGenState.includeQr=this.checked;"> 📱 Inclure QR Code Exerciseur &amp; Méthode
        </label>
      </div>
      <button type="button" class="btn btn-primary" style="padding:9px 18px; font-size:0.94rem;" onclick="printDmKeyInHandPdf()">🖨️ Générer le DM PDF (Sujet + Corrigé)</button>
    </div>`;
}

function printDmKeyInHandPdf() {
  const ch = typeof getChapterById === 'function' ? getChapterById(dmGenState.chId) : null;
  const clsName = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';
  const exos = getFlatExercisesForChapter(dmGenState.chId);
  const e1 = exos.find(x => x.key === dmGenState.exo1Key) || exos[0];
  const e2 = exos.find(x => x.key === dmGenState.exo2Key) || exos[1] || exos[0];
  const tasks = (typeof COMPLEX_TASKS_4E !== 'undefined' && Array.isArray(COMPLEX_TASKS_4E)) ? COMPLEX_TASKS_4E : [];
  const task = tasks[dmGenState.taskIdx] || tasks[0];

  let bonusData = null;
  if (dmGenState.bonusKind === 'magic' && typeof buildMagicSquareData === 'function') bonusData = buildMagicSquareData('relatifs');
  else if (dmGenState.bonusKind === 'sudo' && typeof buildSudomath4x4Data === 'function') bonusData = buildSudomath4x4Data();

  let qrHtml = '';
  if (dmGenState.includeQr && typeof window.generateQrSvg === 'function') {
    const exObj = (typeof getExerciceurForChapter === 'function') ? getExerciceurForChapter(dmGenState.chId) : null;
    const rel = exObj && exObj.file ? `${exObj.file}?from=eleves` : `eleves.html?tab=methodes&ch=${encodeURIComponent(dmGenState.chId)}`;
    let full = rel;
    try { full = new URL(rel, window.location.href).href; } catch (e) {}
    const svg = window.generateQrSvg(full, 62);
    if (svg) qrHtml = `<div style="border:1px solid #cbd5e1; border-radius:7px; padding:4px 6px; text-align:center; background:#fff;">${svg}<div style="font-size:6.5pt; font-weight:800; color:#1e3a8a;">Aide &amp; Entraînement</div></div>`;
  }

  const renderExoBlock = (entry, num, isCorr) => {
    if (!entry) return '';
    const exo = entry.exo;
    const itemsCorr = (exo.items || []).map(it => `<li><strong>${it.badge || ''} :</strong> ${it.html || ''}</li>`).join('');
    return `
      <div class="dm-exo">
        <div class="dm-exo-h"><strong>Exercice ${num} — ${escapeHtml(exo.title)}</strong><span>${isCorr ? 'Corrigé' : '/ 6 points'}</span></div>
        <div class="dm-stmt">${exo.statement || ''}</div>
        ${isCorr ? `<ul class="dm-corr-ul">${itemsCorr}</ul>` : (exo.hint ? `<div class="dm-hint">💡 <em>Coup de pouce :</em> ${exo.hint}</div>` : '')}
      </div>`;
  };

  const renderBonus = (d, isCorr) => {
    if (!d) return '';
    const cMap = {}, cLbl = {};
    if (d.cages) d.cages.forEach(cg => cg.cells.forEach(([r, c], idx) => { cMap[`${r},${c}`] = cg.color; if (idx === 0) cLbl[`${r},${c}`] = `Σ=${cg.sum}`; }));
    return `
      <div class="dm-exo" style="border-left-color:#d97706;">
        <div class="dm-exo-h" style="color:#92400e;"><strong>🎁 Défi Bonus (+2 pts) — ${escapeHtml(d.label)}</strong><span>${d.kind === 'magic' ? `Somme magique = ${escapeHtml(d.magicSumText)}` : 'Chiffres 1 à 4 + sommes Σ'}</span></div>
        <table class="dm-bt">
          ${d.grid.map((row, r) => `<tr>${row.map((val, c) => {
            const k = `${r},${c}`;
            const bg = cMap[k] ? `background:${cMap[k]};` : (d.given.has(k) ? 'background:#eef2ff;' : '');
            return `<td style="${bg}"><span class="dm-btag">${cLbl[k] || ''}</span><b>${(isCorr || d.given.has(k)) ? escapeHtml(val) : ''}</b></td>`;
          }).join('')}</tr>`).join('')}
        </table>
      </div>`;
  };

  const css = `
    @page { size: A4 portrait; margin: 10mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9.5pt; line-height: 1.42; }
    .dm-hdr { display: flex; justify-content: space-between; align-items: center; gap: 10px; border-bottom: 2.5px solid #1e3a8a; padding-bottom: 7px; margin-bottom: 10px; }
    .dm-hdr h1 { margin: 2px 0; font-size: 14pt; color: #1e3a8a; }
    .dm-exo { border: 1.4px solid #cbd5e1; border-left: 4px solid #4f46e5; border-radius: 8px; padding: 9px 11px; margin-bottom: 9px; break-inside: avoid; }
    .dm-exo-h { display: flex; justify-content: space-between; font-size: 10pt; color: #1e1b4b; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; margin-bottom: 5px; }
    .dm-hint { font-size: 8.2pt; color: #475569; background: #fffbeb; border-radius: 5px; padding: 4px 7px; margin-top: 5px; }
    .dm-corr-ul { margin: 6px 0 0 0; padding-left: 18px; font-size: 8.8pt; color: #14532d; }
    .dm-bt { border-collapse: collapse; margin: 6px auto 2px auto; }
    .dm-bt td { width: 13mm; height: 13mm; border: 1.4px solid #334155; text-align: center; vertical-align: middle; position: relative; font-size: 10pt; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .dm-btag { position: absolute; top: 1px; left: 2px; font-size: 6pt; font-weight: 800; color: #334155; }
    .dm-corr-page { page-break-before: always; }
  `;

  const bodyHtml = `
    <div class="dm-hdr">
      <div>
        <div style="font-size:8pt; font-weight:800; color:#475569;">COLLÈGE PAUL HERMANN • ${escapeHtml(clsName)} • ${ch ? escapeHtml(ch.title) : 'Mathématiques 4e'}</div>
        <h1>📄 ${escapeHtml(dmGenState.title)}</h1>
        <div style="font-size:8.4pt; color:#334155;">Nom &amp; Prénom : ............................................... ${dmGenState.dueDate ? `• <strong>À rendre le : ${escapeHtml(dmGenState.dueDate)}</strong>` : ''}</div>
      </div>
      ${qrHtml}
    </div>
    <div style="font-size:8.2pt; color:#475569; margin-bottom:8px;"><em>Soigne la présentation et rédige toutes tes étapes de calcul. Toute trace de recherche, même incomplète, sera valorisée !</em></div>
    ${renderExoBlock(e1, 1, false)}
    ${renderExoBlock(e2, 2, false)}
    ${task ? `
      <div class="dm-exo" style="border-left-color:#7c3aed;">
        <div class="dm-exo-h" style="color:#581c87;"><strong>Exercice 3 — Tâche complexe : ${escapeHtml(task.title)}</strong><span>/ 8 points</span></div>
        <p style="margin:4px 0;">${escapeHtml(task.context)}</p>
        <p style="margin:4px 0; font-weight:900;">❓ ${escapeHtml(task.question)}</p>
        <div style="font-size:7.8pt; color:#64748b;">Compétences évaluées : ${task.skills.join(' • ')}.</div>
      </div>` : ''}
    ${renderBonus(bonusData, false)}

    <div class="dm-corr-page">
      <div class="dm-hdr" style="border-bottom-color:#16a34a;">
        <div>
          <div style="font-size:8pt; font-weight:800; color:#065f46;">CORRIGÉ ENSEIGNANT — ${escapeHtml(clsName)}</div>
          <h1 style="color:#065f46;">✅ Corrigé : ${escapeHtml(dmGenState.title)}</h1>
        </div>
      </div>
      ${renderExoBlock(e1, 1, true)}
      ${renderExoBlock(e2, 2, true)}
      ${task ? `
        <div class="dm-exo" style="border-left-color:#16a34a; background:#f0fdf4;">
          <div class="dm-exo-h" style="color:#14532d;"><strong>Exercice 3 — Corrigé : ${escapeHtml(task.title)}</strong><span>/ 8 points</span></div>
          <p style="margin:4px 0; color:#14532d;">${escapeHtml(task.solution)}</p>
        </div>` : ''}
      ${renderBonus(bonusData, true)}
    </div>`;

  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${bodyHtml}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${escapeHtml(dmGenState.title)}</title><style>${css}</style></head><body>${bodyHtml}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 3. ✍️ AIDE AUX APPRÉCIATIONS DE BULLETIN PRONOTE (CLASSE + VARIANTES + CSV)
 * ========================================================================== */
const BULL_LEVELS = {
  excellent: [
    'Excellent trimestre en mathématiques ! Les notions de 4e sont solidement maîtrisées et la démarche est rigoureuse.',
    'Très bon trimestre : un travail remarquable, de la finesse dans le raisonnement et des résultats très solides.',
    'Trimestre exemplaire, porté par une excellente compréhension des attendus et une grande aisance en calcul comme en géométrie.'
  ],
  solide: [
    'Bon trimestre. Les notions essentielles sont acquises et le travail fourni porte ses fruits.',
    'Ensemble satisfaisant et régulier : les méthodes vues en classe sont globalement bien réinvesties.',
    'Un trimestre sérieux et positif, avec de bons acquis sur les chapitres étudiés.'
  ],
  convenable: [
    'Trimestre convenable dans l’ensemble, mais encore un peu irrégulier selon les notions.',
    'Des acquis corrects mais perfectibles : il faut gagner en rigueur pour franchir un cap.',
    'Ensemble juste correct ; les bases sont présentes mais demandent à être davantage consolidées.'
  ],
  fragile: [
    'Trimestre fragile. Certaines notions fondamentales restent encore hésitantes malgré des efforts.',
    'Des difficultés persistent sur les automatismes et l’application des méthodes ; il ne faut pas se décourager.',
    'Résultats trop justes ce trimestre : un travail plus régulier et ciblé est indispensable pour progresser.'
  ],
  difficulte: [
    'Trimestre très fragile en mathématiques, avec d’importantes lacunes qui freinent la progression.',
    'Les résultats restent insuffisants ; il est urgent de reprendre les bases et de s’appuyer sur les aides proposées.',
    'De réelles difficultés ce trimestre, mais des progrès restent possibles avec un investissement plus soutenu.'
  ]
};

const BULL_ATTITUDES = {
  moteur:   ['Élève moteur et dynamique en classe, toujours prêt à participer.', 'Participation pertinente et attitude exemplaire face au travail.'],
  serieux:  ['Attitude sérieuse et investissement régulier en classe.', 'Élève appliqué et attentif, soucieux de bien faire.'],
  discret:  ['Élève discret mais sérieux ; il ne faut pas hésiter à poser des questions à l’oral.', 'Comportement irréprochable, gagne à participer davantage en classe.'],
  irregulier: ['L’investissement reste trop irrégulier selon les séances.', 'Attention parfois fluctuante : davantage de constance permettrait de bien meilleurs résultats.'],
  bavard:   ['Les bavardages nuisent à la concentration et freinent la mise au travail.', 'Une attitude plus calme et concentrée en classe est attendue au prochain trimestre.']
};

const BULL_STRENGTHS = {
  none:    '',
  calcul:  'De bonnes capacités en calcul mental et automatismes.',
  geom:    'Une bonne aisance dans les raisonnements de géométrie.',
  progres: 'Des progrès encourageants constatés au fil du trimestre.',
  autonomie: 'Un travail autonome efficace sur les outils numériques.'
};

const BULL_ADVICE = {
  continuer: 'Continue ainsi !',
  approfondir: 'Poursuis dans cette dynamique en relevant les défis d’approfondissement.',
  redaction: 'Veille à mieux structurer la rédaction des démonstrations.',
  methodes:  'Appuie-toi régulièrement sur les fiches méthodes et les exerciseurs en ligne.',
  bases:     'Reprends systématiquement les automatismes quotidiens pour consolider tes bases.',
  concentration: 'Gagne en concentration en classe et relis bien tes exercices avant les évaluations.'
};

const bulletinState = {
  rows: [], // [{ name, avgPct, level, attitude, strength, advice, variantIdx, text }]
  quick: { level: 'solide', attitude: 'serieux', strength: 'progres', advice: 'methodes', variantIdx: 0 }
};

function composeBulletinText(cfg) {
  const lvls = BULL_LEVELS[cfg.level] || BULL_LEVELS.solide;
  const atts = BULL_ATTITUDES[cfg.attitude] || BULL_ATTITUDES.serieux;
  const v = cfg.variantIdx || 0;
  const parts = [
    lvls[v % lvls.length],
    atts[v % atts.length],
    BULL_STRENGTHS[cfg.strength] || '',
    BULL_ADVICE[cfg.advice] || ''
  ].filter(Boolean);
  return parts.join(' ');
}

function getStudentAvgPctFromClass(cls, stuName) {
  const recs = (cls && cls.exRecords && cls.exRecords[stuName]) ? cls.exRecords[stuName] : null;
  if (!recs) return null;
  const vals = Object.values(recs).map(r => Number(r && r.bestPct)).filter(v => !isNaN(v) && v >= 0);
  if (!vals.length) return null;
  return Math.round(vals.reduce((s, x) => s + x, 0) / vals.length);
}

function openBulletinModal() {
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : { name: '4e', students: [] };
  const students = Array.isArray(cls.students) && cls.students.length ? cls.students : ['Élève 1', 'Élève 2', 'Élève 3'];
  bulletinState.rows = students.map((name, idx) => {
    const avg = getStudentAvgPctFromClass(cls, name);
    let level = 'solide';
    if (avg !== null) {
      if (avg >= 85) level = 'excellent';
      else if (avg >= 70) level = 'solide';
      else if (avg >= 55) level = 'convenable';
      else if (avg >= 40) level = 'fragile';
      else level = 'difficulte';
    }
    const row = {
      name,
      avgPct: avg,
      level,
      attitude: 'serieux',
      strength: avg !== null && avg >= 75 ? 'autonomie' : 'none',
      advice: level === 'excellent' ? 'approfondir' : (level === 'solide' ? 'continuer' : 'methodes'),
      variantIdx: idx % 3,
      text: ''
    };
    row.text = composeBulletinText(row);
    return row;
  });
  renderBulletinModal();
  const m = document.getElementById('bulletinModal');
  if (m) m.classList.add('open');
}

function closeBulletinModal() {
  const m = document.getElementById('bulletinModal');
  if (m) m.classList.remove('open');
}

function updateBulletinRow(idx, field, val) {
  const row = bulletinState.rows[idx];
  if (!row) return;
  if (field === 'variant') row.variantIdx = (row.variantIdx + 1) % 3;
  else row[field] = val;
  if (field !== 'text') row.text = composeBulletinText(row);
  renderBulletinModal();
}

function copyBulletinRow(idx) {
  const row = bulletinState.rows[idx];
  if (!row) return;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(row.text).catch(() => {});
  const b = document.getElementById(`btnCopyBull_${idx}`);
  if (b) { b.textContent = '✓'; setTimeout(() => { b.textContent = '📋'; }, 1400); }
}

function exportBulletinCsv() {
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : { name: '4e' };
  const escCsv = (s) => `"${String(s || '').replace(/"/g, '""')}"`;
  const lines = ['Eleve;Moyenne_Exerciseurs;Appreciation_Pronote'];
  bulletinState.rows.forEach(r => {
    lines.push(`${escCsv(r.name)};${r.avgPct !== null ? r.avgPct + '%' : ''};${escCsv(r.text)}`);
  });
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `appreciations_${(cls.name || '4e').replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function copyAllBulletinText() {
  const txt = bulletinState.rows.map(r => `${r.name} : ${r.text}`).join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById('btnCopyAllBull');
  if (b) { b.textContent = '✓ Tout copié !'; setTimeout(() => { b.textContent = '📋 Copier toute la classe'; }, 1800); }
}

function renderBulletinModal() {
  const body = document.getElementById('bulletinModalBody');
  if (!body) return;
  const cls = typeof getActiveClass === 'function' ? getActiveClass() : { name: '4e' };

  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 12px;">
      <div style="font-size:0.84rem; font-weight:700; color:#334155;">
        <strong>Classe : ${escapeHtml(cls.name)} (${bulletinState.rows.length} élèves)</strong> — Les profils sont pré-remplis depuis le suivi des exerciseurs quand il existe. Clique sur <strong>🎲</strong> pour varier la formulation !
      </div>
      <div style="display:flex; gap:7px; flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" id="btnCopyAllBull" style="padding:6px 12px; font-size:0.8rem;" onclick="copyAllBulletinText()">📋 Copier toute la classe</button>
        <button type="button" class="btn btn-secondary" style="padding:6px 12px; font-size:0.8rem;" onclick="exportBulletinCsv()">⬇️ Export CSV</button>
      </div>
    </div>

    <div style="display:flex; flex-direction:column; gap:9px; max-height:58vh; overflow-y:auto; padding-right:2px;">
      ${bulletinState.rows.map((r, i) => `
        <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-left:4px solid #4f46e5; border-radius:11px; padding:9px 11px; display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px; justify-content:space-between;">
            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
              <strong style="font-size:0.92rem; color:#1e1b4b;">${escapeHtml(r.name)}</strong>
              ${r.avgPct !== null ? `<span class="flash-cat-pill" style="font-size:0.72rem;">🎮 ${r.avgPct} %</span>` : ''}
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
              <select class="hub-select" style="padding:3px 6px; font-size:0.76rem;" onchange="updateBulletinRow(${i},'level',this.value)">
                <option value="excellent" ${r.level === 'excellent' ? 'selected' : ''}>⭐ Excellent</option>
                <option value="solide" ${r.level === 'solide' ? 'selected' : ''}>🟢 Solide</option>
                <option value="convenable" ${r.level === 'convenable' ? 'selected' : ''}>🟡 Convenable</option>
                <option value="fragile" ${r.level === 'fragile' ? 'selected' : ''}>🟠 Fragile</option>
                <option value="difficulte" ${r.level === 'difficulte' ? 'selected' : ''}>🔴 En difficulté</option>
              </select>
              <select class="hub-select" style="padding:3px 6px; font-size:0.76rem;" onchange="updateBulletinRow(${i},'attitude',this.value)">
                <option value="moteur" ${r.attitude === 'moteur' ? 'selected' : ''}>Moteur</option>
                <option value="serieux" ${r.attitude === 'serieux' ? 'selected' : ''}>Sérieux</option>
                <option value="discret" ${r.attitude === 'discret' ? 'selected' : ''}>Discret</option>
                <option value="irregulier" ${r.attitude === 'irregulier' ? 'selected' : ''}>Irrégulier</option>
                <option value="bavard" ${r.attitude === 'bavard' ? 'selected' : ''}>Bavard</option>
              </select>
              <select class="hub-select" style="padding:3px 6px; font-size:0.76rem;" onchange="updateBulletinRow(${i},'strength',this.value)">
                <option value="none" ${r.strength === 'none' ? 'selected' : ''}>+ Point fort…</option>
                <option value="calcul" ${r.strength === 'calcul' ? 'selected' : ''}>Calcul mental</option>
                <option value="geom" ${r.strength === 'geom' ? 'selected' : ''}>Géométrie</option>
                <option value="progres" ${r.strength === 'progres' ? 'selected' : ''}>Progrès</option>
                <option value="autonomie" ${r.strength === 'autonomie' ? 'selected' : ''}>Autonomie</option>
              </select>
              <select class="hub-select" style="padding:3px 6px; font-size:0.76rem;" onchange="updateBulletinRow(${i},'advice',this.value)">
                <option value="continuer" ${r.advice === 'continuer' ? 'selected' : ''}>Continuer</option>
                <option value="approfondir" ${r.advice === 'approfondir' ? 'selected' : ''}>Approfondir</option>
                <option value="redaction" ${r.advice === 'redaction' ? 'selected' : ''}>Rédaction</option>
                <option value="methodes" ${r.advice === 'methodes' ? 'selected' : ''}>Fiches/Exos</option>
                <option value="bases" ${r.advice === 'bases' ? 'selected' : ''}>Bases/Auto.</option>
                <option value="concentration" ${r.advice === 'concentration' ? 'selected' : ''}>Concentration</option>
              </select>
              <button type="button" class="btn btn-secondary" style="padding:3px 7px; font-size:0.76rem;" onclick="updateBulletinRow(${i},'variant',0)" title="Autre formulation">🎲</button>
              <button type="button" class="btn btn-primary" id="btnCopyBull_${i}" style="padding:3px 8px; font-size:0.76rem;" onclick="copyBulletinRow(${i})" title="Copier pour Pronote">📋</button>
            </div>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <textarea class="hub-input" rows="2" style="flex:1; font-size:0.82rem; line-height:1.35; resize:vertical;" oninput="bulletinState.rows[${i}].text=this.value; document.getElementById('bullLen_${i}').textContent=this.value.length+' car.';">${escapeHtml(r.text)}</textarea>
            <span id="bullLen_${i}" style="font-size:0.72rem; font-weight:800; color:${r.text.length > 300 ? '#dc2626' : '#64748b'}; min-width:52px; text-align:right;">${r.text.length} car.</span>
          </div>
        </div>`).join('')}
    </div>`;
};
/* --- END js/v138_modules.js --- */

/* --- BEGIN js/v139_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v139 — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. ⏱️ Gestionnaire de Rotations d'Ateliers en Îlots (Plein écran TBI)
 *   2. 🇬🇧 Atelier « Maths in English » (DNL 4e • Audio en-GB • TBI & Élèves)
 *   3. 🧩 Générateur de « Dominos Mathématiques » (12 / 16 pièces • PDF 1 A4)
 *   4. 💡 Rituel « Énigme de la Semaine » (36 énigmes • TBI, Affiche A4 & Élèves)
 *   5. 📋 Comparateur de Copies / 2 Méthodes au TBI (Photos, Tampons, 6 Comp.)
 * ========================================================================== */

/* ==========================================================================
 * 1. ⏱️ GESTIONNAIRE DE ROTATIONS D'ATELIERS EN ÎLOTS (PLEIN ÉCRAN TBI)
 * ========================================================================== */
const ROT_COLORS = ['#2563eb', '#16a34a', '#9333ea', '#ea580c', '#0891b2', '#db2777'];
const ROT_PRESETS = {
  classique4: [
    { title: '📱 Atelier 1 — Tablettes / Exerciseur', desc: 'Avancer sur l’exerciseur du chapitre en autonomie' },
    { title: '🔺 Atelier 2 — Manipulation (Tarsia / Dominos)', desc: 'Assembler le puzzle ou la chaîne de dominos en îlot' },
    { title: '🧩 Atelier 3 — Tâche complexe', desc: 'Chercher ensemble sur feuille A3 (coups de pouce au bureau)' },
    { title: '👨‍🏫 Atelier 4 — Coup de pouce Prof', desc: 'Remédiation ciblée & correction de méthode avec le prof' }
  ],
  remediation3: [
    { title: '⚡ Atelier 1 — Automatismes & Ceintures', desc: 'Série chronométrée sans calculatrice' },
    { title: '📖 Atelier 2 — Fiche Méthode & Exercices', desc: 'Appliquer la méthode pas-à-pas sur le cahier' },
    { title: '👨‍🏫 Atelier 3 — Groupe guidé', desc: 'Reprise des bases au tableau avec l’enseignant' }
  ],
  revision5: [
    { title: '🎮 Atelier 1 — Exerciseur PC/Tablette', desc: 'Objectif : 80 % de réussite minimum' },
    { title: '🃏 Atelier 2 — Flashcards & Glossaire', desc: 'S’interroger par binômes sur les formules' },
    { title: '🌀 Atelier 3 — Labyrinthe / Pixel Art', desc: 'Fiche d’entraînement autocorrective' },
    { title: '📝 Atelier 4 — Exercices type Contrôle', desc: 'Rédaction soignée sur feuille double' },
    { title: '👨‍🏫 Atelier 5 — Questions au Prof', desc: 'Déblocage des points difficiles avant le DS' }
  ]
};

const rotState = {
  ateliers: ROT_PRESETS.classique4.map(a => ({ ...a })),
  durationMin: 10,
  remSec: 600,
  round: 1,
  running: false,
  editMode: false,
  timer: null
};

function stopRotTimer() {
  if (rotState.timer) { clearInterval(rotState.timer); rotState.timer = null; }
  rotState.running = false;
}

function openRotationModal() {
  renderRotationModal();
  const m = document.getElementById('rotationModal');
  if (m) m.classList.add('open');
}

function closeRotationModal() {
  stopRotTimer();
  const m = document.getElementById('rotationModal');
  if (m) m.classList.remove('open');
}

function applyRotPreset(key) {
  stopRotTimer();
  const list = ROT_PRESETS[key] || ROT_PRESETS.classique4;
  rotState.ateliers = list.map(a => ({ ...a }));
  rotState.round = 1;
  rotState.remSec = rotState.durationMin * 60;
  renderRotationModal();
}

function setRotAtelierCount(n) {
  stopRotTimer();
  const target = Math.max(3, Math.min(6, Number(n) || 4));
  while (rotState.ateliers.length < target) {
    const idx = rotState.ateliers.length + 1;
    rotState.ateliers.push({ title: `🔹 Atelier ${idx}`, desc: 'Activité en autonomie' });
  }
  rotState.ateliers = rotState.ateliers.slice(0, target);
  rotState.round = 1;
  rotState.remSec = rotState.durationMin * 60;
  renderRotationModal();
}

function setRotDuration(mins) {
  stopRotTimer();
  rotState.durationMin = Math.max(1, Math.min(45, Number(mins) || 10));
  rotState.remSec = rotState.durationMin * 60;
  renderRotationModal();
}

function toggleRotTimer() {
  if (rotState.running) {
    stopRotTimer();
    renderRotationModal();
    return;
  }
  if (rotState.remSec <= 0) rotState.remSec = rotState.durationMin * 60;
  rotState.running = true;
  renderRotationModal();
  rotState.timer = setInterval(() => {
    rotState.remSec--;
    const ck = document.getElementById('rotClockDisplay');
    const bar = document.getElementById('rotProgressFill');
    const mm = String(Math.floor(Math.max(0, rotState.remSec) / 60)).padStart(2, '0');
    const ss = String(Math.max(0, rotState.remSec) % 60).padStart(2, '0');
    if (ck) ck.textContent = `${mm}:${ss}`;
    if (bar) bar.style.width = `${Math.max(0, Math.round((rotState.remSec / (rotState.durationMin * 60)) * 100))}%`;
    if (rotState.remSec <= 0) {
      stopRotTimer();
      if (typeof playPickerWinner === 'function') playPickerWinner();
      renderRotationModal();
    }
  }, 1000);
}

function nextRotRound() {
  stopRotTimer();
  const N = rotState.ateliers.length;
  rotState.round = (rotState.round % N) + 1;
  rotState.remSec = rotState.durationMin * 60;
  if (typeof playPickerTone === 'function') playPickerTone(680, 0.12, 0.5);
  renderRotationModal();
}

function renderRotationModal() {
  const body = document.getElementById('rotationModalBody');
  if (!body) return;
  const N = rotState.ateliers.length;
  const mm = String(Math.floor(Math.max(0, rotState.remSec) / 60)).padStart(2, '0');
  const ss = String(Math.max(0, rotState.remSec) % 60).padStart(2, '0');
  const pct = Math.max(0, Math.round((rotState.remSec / Math.max(1, rotState.durationMin * 60)) * 100));
  const isOver = rotState.remSec <= 0;

  body.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
        <select class="hub-select" onchange="applyRotPreset(this.value)">
          <option value="classique4">Modèle : 4 Ateliers classiques</option>
          <option value="remediation3">Modèle : 3 Ateliers remédiation</option>
          <option value="revision5">Modèle : 5 Ateliers révision DS</option>
        </select>
        <select class="hub-select" onchange="setRotAtelierCount(this.value)">
          ${[3, 4, 5, 6].map(n => `<option value="${n}" ${n === N ? 'selected' : ''}>${n} ateliers / îlots</option>`).join('')}
        </select>
        <select class="hub-select" onchange="setRotDuration(this.value)">
          ${[5, 8, 10, 12, 15, 20].map(m => `<option value="${m}" ${m === rotState.durationMin ? 'selected' : ''}>⏱️ ${m} min / tour</option>`).join('')}
        </select>
      </div>
      <button type="button" class="btn ${rotState.editMode ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 11px; font-size:0.8rem;" onclick="rotState.editMode=!rotState.editMode; renderRotationModal();">
        ${rotState.editMode ? '✓ Terminer édition' : '✏️ Personnaliser les textes'}
      </button>
    </div>

    <div class="rot-hero ${isOver ? 'is-over' : ''}">
      <div style="display:flex; flex-direction:column; align-items:flex-start; gap:2px;">
        <span style="font-size:0.82rem; font-weight:900; text-transform:uppercase; color:#93c5fd;">Rotation en cours</span>
        <strong style="font-size:1.5rem; color:#ffffff;">Tour ${rotState.round} / ${N}</strong>
      </div>
      <div id="rotClockDisplay" style="font-family:monospace; font-size:3rem; font-weight:900; color:${isOver ? '#f87171' : '#fde047'}; letter-spacing:2px;">${mm}:${ss}</div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn ${rotState.running ? 'btn-secondary' : 'btn-success'}" style="padding:10px 18px; font-size:0.96rem;" onclick="toggleRotTimer()">
          ${rotState.running ? '⏸ Pause' : '▶ Démarrer'}
        </button>
        <button type="button" class="btn btn-flash" style="padding:10px 18px; font-size:0.96rem;" onclick="nextRotRound()">🔄 Tour suivant</button>
        <button type="button" class="btn btn-secondary" style="padding:10px 12px;" onclick="stopRotTimer(); rotState.remSec=rotState.durationMin*60; renderRotationModal();" title="Réinitialiser le chrono">↺</button>
      </div>
    </div>

    <div style="height:10px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
      <div id="rotProgressFill" style="height:100%; width:${pct}%; background:linear-gradient(90deg,#22c55e,#3b82f6); transition:width 0.8s linear;"></div>
    </div>
    ${isOver ? `<div style="background:#fef2f2; border:2px solid #dc2626; border-radius:11px; padding:10px 14px; text-align:center; font-weight:900; color:#991b1b; font-size:1rem;">🔔 Temps écoulé ! Rangez le matériel puis cliquez sur <strong>« 🔄 Tour suivant »</strong> !</div>` : ''}

    <div class="rot-grid">
      ${rotState.ateliers.map((at, idx) => {
        // Îlot assigné à cet atelier : décale à chaque tour !
        const ilotNum = ((idx - (rotState.round - 1)) % N + N) % N + 1;
        const col = ROT_COLORS[(ilotNum - 1) % ROT_COLORS.length];
        return `
          <div class="rot-card" style="border-top:5px solid ${col};">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
              <span class="rot-ilot-pill" style="background:${col};">👥 Îlot ${ilotNum}</span>
              <span style="font-size:0.74rem; font-weight:800; color:#64748b;">Poste #${idx + 1}</span>
            </div>
            ${rotState.editMode ? `
              <input type="text" class="hub-input" style="font-weight:800; font-size:0.88rem;" value="${escapeHtml(at.title)}" oninput="rotState.ateliers[${idx}].title=this.value">
              <input type="text" class="hub-input" style="font-size:0.8rem;" value="${escapeHtml(at.desc)}" oninput="rotState.ateliers[${idx}].desc=this.value">
            ` : `
              <div style="font-size:1.05rem; font-weight:900; color:#0f172a;">${escapeHtml(at.title)}</div>
              <div style="font-size:0.84rem; font-weight:600; color:#475569; line-height:1.4;">${escapeHtml(at.desc)}</div>
            `}
          </div>`;
      }).join('')}
    </div>`;
}

/* ==========================================================================
 * 2. 🇬🇧 ATELIER « MATHS IN ENGLISH » (DNL 4e — AUDIO en-GB — TBI & ÉLÈVES)
 * ========================================================================== */
const DNL_QUIZ_BANK = [
  // Pythagoras
  { theme: 'pythagoras', en: 'In a right-angled triangle, what is the name of the longest side opposite the right angle?', fr: 'Dans un triangle rectangle, comment s’appelle le plus long côté en face de l’angle droit ?', opts: ['Hypotenuse', 'Adjacent', 'Median', 'Diameter'], ok: 0 },
  { theme: 'pythagoras', en: 'Triangle ABC is right-angled at A with AB = 3 cm and AC = 4 cm. Calculate the hypotenuse BC.', fr: 'ABC est rectangle en A avec AB = 3 cm et AC = 4 cm. Calcule l’hypoténuse BC.', opts: ['5 cm', '7 cm', '12 cm', '25 cm'], ok: 0 },
  { theme: 'pythagoras', en: 'What is the square root of 144?', fr: 'Quelle est la racine carrée de 144 ?', opts: ['12', '14', '72', '11'], ok: 0 },
  { theme: 'pythagoras', en: 'A triangle has sides 5 cm, 12 cm and 13 cm. Is it a right-angled triangle?', fr: 'Un triangle a pour côtés 5 cm, 12 cm et 13 cm. Est-il rectangle ?', opts: ['Yes (5² + 12² = 13²)', 'No (5 + 12 ≠ 13)', 'Only if it is isosceles', 'Cannot be determined'], ok: 0 },
  { theme: 'pythagoras', en: 'Which operation do you use in Pythagoras’ theorem to find a shorter leg?', fr: 'Quelle opération utilise-t-on dans Pythagore pour trouver un côté de l’angle droit ?', opts: ['Subtraction (Hyp² − Leg²)', 'Addition (Hyp² + Leg²)', 'Multiplication', 'Division by 2'], ok: 0 },
  { theme: 'pythagoras', en: 'Evaluate 11 squared (11²).', fr: 'Calcule 11 au carré (11²).', opts: ['121', '22', '111', '144'], ok: 0 },

  // Signed numbers
  { theme: 'signed', en: 'Calculate: (−4) × (−7).', fr: 'Calcule : (−4) × (−7).', opts: ['28', '−28', '−11', '11'], ok: 0 },
  { theme: 'signed', en: 'What is the opposite (additive inverse) of −9?', fr: 'Quel est l’opposé de −9 ?', opts: ['+9', '1/9', '−1/9', '0'], ok: 0 },
  { theme: 'signed', en: 'Calculate: 5 − (−8).', fr: 'Calcule : 5 − (−8).', opts: ['13', '−3', '−13', '3'], ok: 0 },
  { theme: 'signed', en: 'What is the difference between (−5)² and −5²?', fr: 'Quelle différence entre (−5)² et −5² ?', opts: ['(−5)² = 25 and −5² = −25', 'Both equal 25', 'Both equal −25', '(−5)² = −10 and −5² = 10'], ok: 0 },
  { theme: 'signed', en: 'Calculate: −3 + 4 × (−2).', fr: 'Calcule : −3 + 4 × (−2).', opts: ['−11', '−2', '2', '11'], ok: 0 },
  { theme: 'signed', en: 'The product of three negative numbers is always...', fr: 'Le produit de trois nombres négatifs est toujours...', opts: ['Negative', 'Positive', 'Zero', 'Greater than 1'], ok: 0 },

  // Fractions
  { theme: 'fractions', en: 'In the fraction 5/8, what is the number 8 called?', fr: 'Dans la fraction 5/8, comment s’appelle le nombre 8 ?', opts: ['Denominator', 'Numerator', 'Quotient', 'Factor'], ok: 0 },
  { theme: 'fractions', en: 'What is the reciprocal (inverse) of 3/7?', fr: 'Quel est l’inverse de 3/7 ?', opts: ['7/3', '−3/7', '3/7', '1/21'], ok: 0 },
  { theme: 'fractions', en: 'Simplify the fraction 12/18 to its lowest terms.', fr: 'Simplifie la fraction 12/18 au maximum.', opts: ['2/3', '3/4', '4/6', '6/9'], ok: 0 },
  { theme: 'fractions', en: 'Calculate: 1/2 + 1/4.', fr: 'Calcule : 1/2 + 1/4.', opts: ['3/4', '2/6', '1/3', '2/4'], ok: 0 },
  { theme: 'fractions', en: 'To divide by a fraction, you multiply by its...', fr: 'Pour diviser par une fraction, on multiplie par son...', opts: ['Reciprocal', 'Opposite', 'Denominator', 'Square'], ok: 0 },
  { theme: 'fractions', en: 'Calculate three quarters (3/4) of 80.', fr: 'Calcule les trois quarts (3/4) de 80.', opts: ['60', '20', '40', '64'], ok: 0 },

  // Equations & Algebra
  { theme: 'equations', en: 'Expand the expression: 3(x + 4).', fr: 'Développe l’expression : 3(x + 4).', opts: ['3x + 12', '3x + 4', 'x + 12', '12x'], ok: 0 },
  { theme: 'equations', en: 'Collect like terms: 5x + 3 + 2x − 1.', fr: 'Réduis l’expression : 5x + 3 + 2x − 1.', opts: ['7x + 2', '7x² + 2', '9x', '10x + 2'], ok: 0 },
  { theme: 'equations', en: 'Solve the equation: 2x + 5 = 17.', fr: 'Résous l’équation : 2x + 5 = 17.', opts: ['x = 6', 'x = 11', 'x = 12', 'x = 5'], ok: 0 },
  { theme: 'equations', en: 'Factorise the expression: 6x + 6.', fr: 'Factorise l’expression : 6x + 6.', opts: ['6(x + 1)', '6(x + 6)', '6x', '12x'], ok: 0 },
  { theme: 'equations', en: 'Solve: 4x = −28.', fr: 'Résous : 4x = −28.', opts: ['x = −7', 'x = 7', 'x = −24', 'x = −32'], ok: 0 },
  { theme: 'equations', en: 'Evaluate 3x − 2 when x = 5.', fr: 'Calcule 3x − 2 pour x = 5.', opts: ['13', '15', '9', '17'], ok: 0 },

  // Proportions & Percentages
  { theme: 'proportions', en: 'To increase a price by 20%, you multiply it by...', fr: 'Pour augmenter un prix de 20 %, on le multiplie par...', opts: ['1.20', '0.80', '0.20', '20'], ok: 0 },
  { theme: 'proportions', en: 'A €50 jacket is reduced by 20%. What is the new price?', fr: 'Une veste à 50 € est soldée à −20 %. Quel est son nouveau prix ?', opts: ['€40', '€30', '€45', '€60'], ok: 0 },
  { theme: 'proportions', en: 'Share €50 in the ratio 2 : 3.', fr: 'Partage 50 € dans le ratio 2 : 3.', opts: ['€20 and €30', '€25 and €25', '€10 and €40', '€15 and €35'], ok: 0 },
  { theme: 'proportions', en: 'A car travels 180 km in 2 hours. What is its average speed?', fr: 'Une voiture parcourt 180 km en 2 heures. Quelle est sa vitesse moyenne ?', opts: ['90 km/h', '360 km/h', '60 km/h', '120 km/h'], ok: 0 },
  { theme: 'proportions', en: 'Convert 1 hour 30 minutes into decimal hours.', fr: 'Convertis 1 heure 30 minutes en heures décimales.', opts: ['1.5 h', '1.3 h', '1.30 h', '1.75 h'], ok: 0 },
  { theme: 'proportions', en: 'What is 25% of 120?', fr: 'Combien font 25 % de 120 ?', opts: ['30', '25', '40', '60'], ok: 0 },

  // Geometry
  { theme: 'geometry', en: 'In a right-angled triangle, cos(angle) equals...', fr: 'Dans un triangle rectangle, le cosinus d’un angle vaut...', opts: ['Adjacent ÷ Hypotenuse', 'Hypotenuse ÷ Adjacent', 'Opposite ÷ Adjacent', 'Adjacent × Hypotenuse'], ok: 0 },
  { theme: 'geometry', en: 'What is the volume of a pyramid with base area B and height h?', fr: 'Quel est le volume d’une pyramide d’aire de base B et de hauteur h ?', opts: ['(B × h) ÷ 3', 'B × h', '(B × h) ÷ 2', '3 × B × h'], ok: 0 },
  { theme: 'geometry', en: 'Sliding a shape without turning or flipping it is called a...', fr: 'Faire glisser une figure sans la tourner ni la retourner s’appelle une...', opts: ['Translation', 'Rotation', 'Reflection', 'Enlargement'], ok: 0 },
  { theme: 'geometry', en: 'A regular hexagon has 6 equal sides. What is the angle of rotation for a 6-petal rosette?', fr: 'Quel est l’angle de rotation d’une rosace régulière à 6 pétales ?', opts: ['60° (360° ÷ 6)', '90°', '45°', '120°'], ok: 0 },
  { theme: 'geometry', en: 'How many litres are in 1 cubic metre (1 m³)?', fr: 'Combien de litres y a-t-il dans 1 mètre cube (1 m³) ?', opts: ['1,000 L', '100 L', '10 L', '1 L'], ok: 0 },
  { theme: 'geometry', en: 'If a 3D shape is enlarged by a scale factor of k = 2, its volume is multiplied by...', fr: 'Si on agrandit un solide par un rapport k = 2, son volume est multiplié par...', opts: ['8 (2³)', '4 (2²)', '2', '6'], ok: 0 }
];

const DNL_CLASSROOM_INSTRUCTIONS = [
  { en: 'Open your notebooks and write today’s date.', fr: 'Ouvrez vos cahiers et écrivez la date du jour.' },
  { en: 'Work in pairs and compare your methods.', fr: 'Travaillez par deux et comparez vos méthodes.' },
  { en: 'Show all your working steps clearly.', fr: 'Montrez clairement toutes les étapes de votre calcul.' },
  { en: 'Round your answer to the nearest tenth.', fr: 'Arrondissez votre réponse au dixième près.' },
  { en: 'Put your calculators away for this mental maths ritual.', fr: 'Rangez vos calculatrices pour ce rituel de calcul mental.' },
  { en: 'Raise your mini-whiteboards in 3, 2, 1!', fr: 'Levez vos ardoises dans 3, 2, 1 !' },
  { en: 'Check the sign carefully before multiplying.', fr: 'Vérifiez bien le signe avant de multiplier.' },
  { en: 'Reduce the fraction to its simplest form.', fr: 'Simplifiez la fraction au maximum.' },
  { en: 'Expand the brackets and collect like terms.', fr: 'Développez les parenthèses et réduisez les termes semblables.' },
  { en: 'Isolate the unknown x on the left-hand side.', fr: 'Isolez l’inconnue x dans le membre de gauche.' },
  { en: 'Check your solution by substituting x back into the equation.', fr: 'Vérifiez votre solution en remplaçant x dans l’équation.' },
  { en: 'Draw a labelled sketch of the right-angled triangle.', fr: 'Tracez un schéma codé du triangle rectangle.' },
  { en: 'Identify the hypotenuse opposite the right angle.', fr: 'Repérez l’hypoténuse en face de l’angle droit.' },
  { en: 'Take the square root to find the exact length.', fr: 'Prenez la racine carrée pour trouver la longueur exacte.' },
  { en: 'Make sure your calculator is set to Degrees mode (DEG).', fr: 'Vérifiez que votre calculatrice est réglée en mode Degrés (DEG).' },
  { en: 'Use your compass and protractor to construct the image.', fr: 'Utilisez votre compas et votre rapporteur pour construire l’image.' },
  { en: 'Sort the data in ascending order before finding the median.', fr: 'Rangez les données par ordre croissant avant de chercher la médiane.' },
  { en: 'Convert all lengths to the same unit first.', fr: 'Convertissez d’abord toutes les longueurs dans la même unité.' },
  { en: 'Do not forget the units in your concluding sentence!', fr: 'N’oubliez pas les unités dans votre phrase de conclusion !' },
  { en: 'Well done! Who can explain their reasoning to the class?', fr: 'Bravo ! Qui peut expliquer son raisonnement à la classe ?' }
];

const dnlState = {
  tab: 'quiz', // 'quiz' | 'instructions' | 'lexicon'
  theme: 'all',
  lexChFilter: 'all',
  lexSearch: '',
  lexHideEn: false,
  lexRevealed: {},
  isStudent: false,
  targetId: 'dnlModalBody',
  questions: [],
  idx: 0,
  score: 0,
  answered: null,
  showFr: false,
  showInstFr: true,
  done: false,
  valCode: ''
};

function speakEnglishDnl(text) {
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text || ''));
    u.lang = 'en-GB';
    u.rate = 0.92;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const enV = voices.find(v => /en[-_]?GB/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
    if (enV) u.voice = enV;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

function startDnlSeries(themeKey, isStu, targetId) {
  if (themeKey !== undefined) dnlState.theme = themeKey;
  if (isStu !== undefined) dnlState.isStudent = !!isStu;
  if (targetId) dnlState.targetId = targetId;
  const pool = dnlState.theme === 'all' ? [...DNL_QUIZ_BANK] : DNL_QUIZ_BANK.filter(q => q.theme === dnlState.theme);
  dnlState.questions = shuffle(pool).slice(0, 6).map(q => {
    const tagged = q.opts.map((txt, i) => ({ txt, isOk: i === q.ok }));
    const sh = shuffle(tagged);
    return { ...q, shuffledOpts: sh.map(x => x.txt), okIdx: sh.findIndex(x => x.isOk) };
  });
  dnlState.idx = 0;
  dnlState.score = 0;
  dnlState.answered = null;
  dnlState.showFr = false;
  dnlState.done = false;
  dnlState.valCode = '';
  renderDnlUI();
}

function openDnlModal() {
  dnlState.tab = 'quiz';
  startDnlSeries(dnlState.theme, false, 'dnlModalBody');
  const m = document.getElementById('dnlModal');
  if (m) m.classList.add('open');
}

function closeDnlModal() {
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
  const m = document.getElementById('dnlModal');
  if (m) m.classList.remove('open');
}

function answerDnlQuiz(optIdx) {
  if (dnlState.answered !== null || dnlState.done) return;
  const q = dnlState.questions[dnlState.idx];
  dnlState.answered = optIdx;
  if (optIdx === q.okIdx) {
    dnlState.score++;
    if (typeof stuGameBeep === 'function') stuGameBeep(820, 0.1);
    else if (typeof playPickerTone === 'function') playPickerTone(820, 0.1, 0.45);
  } else {
    if (typeof stuGameBeep === 'function') stuGameBeep(240, 0.12);
    else if (typeof playPickerTone === 'function') playPickerTone(240, 0.12, 0.45);
    if (dnlState.isStudent && typeof window.addErrorNotebookItem === 'function') {
      window.addErrorNotebookItem({
        key: `dnl_${q.theme}_${q.en.slice(0, 18)}`,
        source: '🇬🇧 Maths in English',
        title: `DNL (${q.theme})`,
        question: q.en,
        answer: q.shuffledOpts[q.okIdx],
        detail: `🇫🇷 ${q.fr}`
      });
    }
  }
  renderDnlUI();
}

function nextDnlQuestion() {
  if (dnlState.idx < dnlState.questions.length - 1) {
    dnlState.idx++;
    dnlState.answered = null;
    dnlState.showFr = false;
    renderDnlUI();
  } else {
    dnlState.done = true;
    const pct = Math.round((dnlState.score / Math.max(1, dnlState.questions.length)) * 100);
    if (dnlState.isStudent) {
      if (typeof saveLocalExStats === 'function') saveLocalExStats('ex_dnl_english', dnlState.score * 6 + 10, pct);
      if (typeof buildAutoValidationCode === 'function') dnlState.valCode = buildAutoValidationCode(dnlState.score, dnlState.questions.length, 'DNL');
      if (typeof renderPassportBar === 'function') renderPassportBar();
    }
    renderDnlUI();
  }
}

function copyDnlCode() {
  if (!dnlState.valCode) return;
  const txt = `🇬🇧 Maths in English (DNL 4e) : ${dnlState.score}/${dnlState.questions.length} — Code : ${dnlState.valCode}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById('btnCopyDnlCode');
  if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
}

function renderDnlUI() {
  const box = document.getElementById(dnlState.targetId);
  if (!box) return;
  const selCls = dnlState.isStudent ? 'auto-select' : 'hub-select';

  const topBar = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button type="button" class="btn ${dnlState.tab === 'quiz' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="dnlState.tab='quiz'; renderDnlUI();">🇬🇧 Bilingual Quiz (36 Q)</button>
        <button type="button" class="btn ${dnlState.tab === 'instructions' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="dnlState.tab='instructions'; renderDnlUI();">🗣️ Classroom Instructions (20)</button>
        <button type="button" class="btn ${dnlState.tab === 'lexicon' ? 'btn-primary' : 'btn-secondary'}" style="padding:6px 12px; font-size:0.82rem;" onclick="dnlState.tab='lexicon'; renderDnlUI();">📖 Lexique Audio FR/EN (59)</button>
      </div>
      ${dnlState.tab === 'quiz' ? `
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <select class="${selCls}" onchange="startDnlSeries(this.value, dnlState.isStudent, dnlState.targetId)">
            <option value="all" ${dnlState.theme === 'all' ? 'selected' : ''}>🔀 All topics (Mix 4e)</option>
            <option value="pythagoras" ${dnlState.theme === 'pythagoras' ? 'selected' : ''}>📐 Pythagoras</option>
            <option value="signed" ${dnlState.theme === 'signed' ? 'selected' : ''}>± Signed Numbers</option>
            <option value="fractions" ${dnlState.theme === 'fractions' ? 'selected' : ''}>🍰 Fractions</option>
            <option value="equations" ${dnlState.theme === 'equations' ? 'selected' : ''}>⚖️ Algebra &amp; Equations</option>
            <option value="proportions" ${dnlState.theme === 'proportions' ? 'selected' : ''}>📊 Proportions &amp; %</option>
            <option value="geometry" ${dnlState.theme === 'geometry' ? 'selected' : ''}>🔺 Geometry &amp; Volumes</option>
          </select>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="startDnlSeries(dnlState.theme, dnlState.isStudent, dnlState.targetId)">🔄 New 6 Q</button>
        </div>` : (dnlState.tab === 'instructions' ? `
        <label style="font-size:0.8rem; font-weight:800; display:inline-flex; align-items:center; gap:5px; cursor:pointer;">
          <input type="checkbox" ${dnlState.showInstFr ? 'checked' : ''} onchange="dnlState.showInstFr=this.checked; renderDnlUI();"> 🇫🇷 Afficher traduction FR
        </label>` : `
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <label style="font-size:0.8rem; font-weight:800; display:inline-flex; align-items:center; gap:5px; cursor:pointer; background:${dnlState.lexHideEn ? '#fef3c7' : '#ffffff'}; border:1.5px solid ${dnlState.lexHideEn ? '#f59e0b' : '#cbd5e1'}; padding:4px 10px; border-radius:999px;">
            <input type="checkbox" ${dnlState.lexHideEn ? 'checked' : ''} onchange="dnlState.lexHideEn=this.checked; dnlState.lexRevealed={}; renderDnlUI();"> 🙈 Auto-test EN
          </label>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.78rem;" onclick="printDnlLexiconPdf()">🖨️ Fiche Lexique PDF</button>
        </div>`)}
    </div>`;

  if (dnlState.tab === 'lexicon') {
    const bank = (typeof GLOSSARY_4E !== 'undefined' && Array.isArray(GLOSSARY_4E)) ? GLOSSARY_4E : [];
    const chOpts = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS))
      ? CHAPTERS.map(c => `<option value="${c.id}" ${dnlState.lexChFilter === c.id ? 'selected' : ''}>${c.tag} — ${escapeHtml(c.title)}</option>`).join('')
      : '';
    const qNorm = typeof normSearch === 'function' ? normSearch(dnlState.lexSearch) : dnlState.lexSearch.toLowerCase();
    const filtered = bank.filter(it => {
      if (dnlState.lexChFilter !== 'all' && it.ch !== dnlState.lexChFilter) return false;
      if (!qNorm) return true;
      const hay = `${it.term} ${it.en} ${it.def} ${it.ex}`;
      return (typeof normSearch === 'function' ? normSearch(hay) : hay.toLowerCase()).includes(qNorm);
    });

    box.innerHTML = `
      ${topBar}
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:10px; padding:8px 10px;">
        <input type="search" class="${dnlState.isStudent ? 'auto-draft-input' : 'hub-input'}" style="flex:1; min-width:180px; padding:5px 9px; font-size:0.84rem;" placeholder="Rechercher un mot FR ou EN (ex: hypotenuse, inverse...)" value="${escapeHtml(dnlState.lexSearch)}" oninput="dnlState.lexSearch=this.value; renderDnlUI();">
        <select class="${selCls}" style="max-width:240px;" onchange="dnlState.lexChFilter=this.value; renderDnlUI();">
          <option value="all" ${dnlState.lexChFilter === 'all' ? 'selected' : ''}>📚 Tous les 19 chapitres (${bank.length})</option>
          ${chOpts}
        </select>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(265px, 1fr)); gap:9px; max-height:50vh; overflow-y:auto; padding-right:2px;">
        ${filtered.length ? filtered.map((it, idx) => {
          const isRev = !dnlState.lexHideEn || !!dnlState.lexRevealed[it.term];
          return `
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-top:4px solid #2563eb; border-radius:11px; padding:10px 12px; display:flex; flex-direction:column; gap:5px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong style="font-size:0.94rem; color:#1e1b4b;">🇫🇷 ${escapeHtml(it.term)}</strong>
              <button type="button" class="btn btn-secondary" style="padding:2px 7px; font-size:0.74rem; flex-shrink:0;" onclick="speakEnglishDnl('${escapeHtml(it.en).replace(/'/g, "\\'")}')" title="Écouter en anglais (en-GB)">🔊</button>
            </div>
            <div onclick="if(dnlState.lexHideEn){ dnlState.lexRevealed['${escapeHtml(it.term).replace(/'/g, "\\'")}']=true; speakEnglishDnl('${escapeHtml(it.en).replace(/'/g, "\\'")}'); renderDnlUI(); }" style="background:${isRev ? '#dbeafe' : '#fef3c7'}; color:${isRev ? '#1d4ed8' : '#92400e'}; border:1px dashed ${isRev ? '#93c5fd' : '#f59e0b'}; border-radius:7px; padding:4px 8px; font-size:0.84rem; font-weight:900; cursor:${dnlState.lexHideEn && !isRev ? 'pointer' : 'default'};">
              ${isRev ? `🇬🇧 ${escapeHtml(it.en)}` : '🙈 Cliquer pour révéler &amp; écouter (EN)'}
            </div>
            <div style="font-size:0.8rem; color:#334155; font-weight:600; line-height:1.38;">${escapeHtml(it.def)}</div>
            <div style="font-size:0.74rem; color:#065f46; background:#f0fdf4; border-radius:6px; padding:3px 7px; font-weight:700;">Ex : ${escapeHtml(it.ex)}</div>
          </div>`;
        }).join('') : `<div style="grid-column:1/-1; text-align:center; padding:22px; color:#64748b; font-weight:700;">Aucun terme ne correspond à cette recherche.</div>`}
      </div>`;
    return;
  }

  if (dnlState.tab === 'instructions') {
    box.innerHTML = `
      ${topBar}
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(290px, 1fr)); gap:8px; max-height:54vh; overflow-y:auto;">
        ${DNL_CLASSROOM_INSTRUCTIONS.map((it, i) => `
          <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-left:4px solid #2563eb; border-radius:10px; padding:9px 11px; display:flex; flex-direction:column; gap:5px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
              <strong style="font-size:0.9rem; color:#0f172a;">🇬🇧 ${escapeHtml(it.en)}</strong>
              <button type="button" class="btn btn-secondary" style="padding:3px 8px; font-size:0.74rem; flex-shrink:0;" onclick="speakEnglishDnl(DNL_CLASSROOM_INSTRUCTIONS[${i}].en)" title="Écouter en anglais (en-GB)">🔊</button>
            </div>
            ${dnlState.showInstFr ? `<div style="font-size:0.8rem; color:#475569; font-weight:600;">🇫🇷 ${escapeHtml(it.fr)}</div>` : ''}
          </div>`).join('')}
      </div>`;
    return;
  }

  if (!dnlState.questions.length) { startDnlSeries(dnlState.theme, dnlState.isStudent, dnlState.targetId); return; }

  if (dnlState.done) {
    box.innerHTML = `
      ${topBar}
      <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #4f46e5; border-radius:16px; padding:22px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:10px;">
        <div style="font-size:2.6rem;">🇬🇧🏆</div>
        <div style="font-size:1.25rem; font-weight:900; color:#1e1b4b;">Well done! Score: ${dnlState.score} / ${dnlState.questions.length}</div>
        ${dnlState.valCode ? `
          <div style="font-family:monospace; font-weight:900; font-size:1rem; background:#ffffff; border:1.5px dashed #4f46e5; padding:6px 14px; border-radius:9px;">${escapeHtml(dnlState.valCode)}</div>
          <button type="button" class="btn btn-secondary" id="btnCopyDnlCode" onclick="copyDnlCode()">📋 Copier mon code (Pronote)</button>` : ''}
        <button type="button" class="btn btn-primary" onclick="startDnlSeries(dnlState.theme, dnlState.isStudent, dnlState.targetId)">🔄 Play again (6 new questions)</button>
      </div>`;
    return;
  }

  const q = dnlState.questions[dnlState.idx];
  box.innerHTML = `
    ${topBar}
    <div style="background:#ffffff; border:2px solid #cbd5e1; border-radius:16px; padding:18px; display:flex; flex-direction:column; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill">Question ${dnlState.idx + 1} / ${dnlState.questions.length} • Score: ${dnlState.score}</span>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="speakEnglishDnl(dnlState.questions[dnlState.idx].en)">🔊 Listen (en-GB)</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="dnlState.showFr=!dnlState.showFr; renderDnlUI();">${dnlState.showFr ? '🙈 Masquer FR' : '🇫🇷 Aide traduction'}</button>
        </div>
      </div>

      <div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:16px; font-size:1.12rem; font-weight:900; color:#0f172a; text-align:center;">
        ${escapeHtml(q.en)}
        ${dnlState.showFr ? `<div style="margin-top:8px; font-size:0.88rem; font-weight:700; color:#4338ca; border-top:1px dashed #cbd5e1; padding-top:6px;">🇫🇷 ${escapeHtml(q.fr)}</div>` : ''}
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:8px;">
        ${q.shuffledOpts.map((opt, i) => {
          let bg = '#ffffff', bd = '#cbd5e1', col = '#0f172a';
          if (dnlState.answered !== null) {
            if (i === q.okIdx) { bg = '#dcfce7'; bd = '#16a34a'; col = '#14532d'; }
            else if (i === dnlState.answered) { bg = '#fee2e2'; bd = '#dc2626'; col = '#991b1b'; }
          }
          return `<button type="button" ${dnlState.answered !== null ? 'disabled' : ''} onclick="answerDnlQuiz(${i})" style="padding:12px; border:2px solid ${bd}; background:${bg}; color:${col}; border-radius:11px; font-size:0.98rem; font-weight:800; cursor:pointer; font-family:inherit;">${escapeHtml(opt)}</button>`;
        }).join('')}
      </div>

      ${dnlState.answered !== null ? `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:${dnlState.answered === q.okIdx ? '#f0fdf4' : '#fef2f2'}; border-radius:10px; padding:10px 14px;">
          <strong style="color:${dnlState.answered === q.okIdx ? '#15803d' : '#991b1b'};">
            ${dnlState.answered === q.okIdx ? '✅ Correct! Great job!' : `❌ Not quite — Correct answer: ${escapeHtml(q.shuffledOpts[q.okIdx])}`}
          </strong>
          <button type="button" class="btn btn-primary" onclick="nextDnlQuestion()">${dnlState.idx < dnlState.questions.length - 1 ? 'Next question →' : 'See results 🏆'}</button>
        </div>` : ''}
    </div>`;
}


function printDnlLexiconPdf() {
  const bank = (typeof GLOSSARY_4E !== 'undefined' && Array.isArray(GLOSSARY_4E)) ? GLOSSARY_4E : [];
  const list = dnlState.lexChFilter === 'all' ? bank : bank.filter(it => it.ch === dnlState.lexChFilter);
  const chObj = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS.find(c => c.id === dnlState.lexChFilter) : null;
  const subTitle = chObj ? `${chObj.tag} — ${chObj.title}` : `Programme complet 4e (${list.length} mots)`;
  const css = `
    @page { size: A4 portrait; margin: 11mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; font-size: 9pt; }
    .lx-hdr { display: flex; justify-content: space-between; border-bottom: 2px solid #1e3a8a; padding-bottom: 5px; margin-bottom: 10px; }
    .lx-hdr h1 { margin: 0; font-size: 13.5pt; color: #1e3a8a; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; vertical-align: top; }
    th { background: #eef2ff; color: #1e1b4b; font-size: 8.5pt; }
    .en-col { font-weight: 800; color: #1d4ed8; }
  `;
  const body = `
    <div class="lx-hdr"><h1>🇬🇧 Fiche Lexique Mathématique FR / EN (DNL 4<sup>e</sup>)</h1><span>${escapeHtml(subTitle)}</span></div>
    <table>
      <thead><tr><th style="width:18%;">🇫🇷 Français</th><th style="width:22%;">🇬🇧 English</th><th>Définition &amp; Exemple</th></tr></thead>
      <tbody>
        ${list.map(it => `<tr><td><strong>${escapeHtml(it.term)}</strong></td><td class="en-col">${escapeHtml(it.en)}</td><td>${escapeHtml(it.def)} <em>(Ex : ${escapeHtml(it.ex)})</em></td></tr>`).join('')}
      </tbody>
    </table>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Lexique Maths FR/EN 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 3. 🧩 GÉNÉRATEUR DE « DOMINOS MATHÉMATIQUES » (12 / 16 PIÈCES • PDF 1 A4)
 * ========================================================================== */
const DOMINO_BANKS = {
  relatifs: {
    label: '± Nombres relatifs',
    pairs: [
      ['−7 + 12', '5'], ['−4 − 9', '−13'], ['−3 × (−6)', '18'], ['−24 ÷ 4', '−6'],
      ['5 − (−4)', '9'], ['(−4)²', '16'], ['−4²', '−16'], ['−2 + 3 × (−4)', '−14'],
      ['−15 + 8', '−7'], ['(−2)³', '−8'], ['−30 ÷ (−5)', '6'], ['10 − 18', '−8b'],
      ['−1 − 11', '−12'], ['7 × (−3)', '−21'], ['−9 − (−9)', '0'], ['(−5)² − 1', '24']
    ].map(([q, a]) => [q, a.replace('b', '')])
  },
  fractions: {
    label: '🍰 Fractions',
    pairs: [
      ['1/2 + 1/4', '3/4'], ['1 − 2/5', '3/5'], ['2/3 × 3/5', '2/5'], ['1/2 ÷ 1/4', '2'],
      ['3/4 × 8', '6'], ['5/6 − 1/3', '1/2'], ['Inverse de 3/7', '7/3'], ['3/5 de 25', '15'],
      ['1/3 + 1/6', '1/2b'], ['4/5 × 10', '8'], ['2/7 + 3/7', '5/7'], ['9/12 simplifiée', '3/4b'],
      ['1/5 de 45', '9'], ['2 ÷ 1/3', '6b'], ['7/8 − 3/8', '1/2c'], ['3/2 × 4/9', '2/3']
    ].map(([q, a]) => [q, a.replace(/[bc]$/, '')])
  },
  litteral: {
    label: '🔤 Calcul littéral',
    pairs: [
      ['3x + 5x', '8x'], ['3(x + 4)', '3x + 12'], ['−2(x − 5)', '−2x + 10'], ['4x × 2x', '8x²'],
      ['6x + 6', '6(x + 1)'], ['7x − 9x', '−2x'], ['x(x + 3)', 'x² + 3x'], ['5x + 2 − 2x', '3x + 2'],
      ['2(3x − 1)', '6x − 2'], ['−(x + 7)', '−x − 7'], ['3x × (−4)', '−12x'], ['10x − 4x', '6x'],
      ['5(2x + 3)', '10x + 15'], ['x + x + x', '3x'], ['4(x − 2) + 8', '4x'], ['9x² − 5x²', '4x²']
    ]
  },
  equations: {
    label: '⚖️ Équations',
    pairs: [
      ['3x = 18', 'x = 6'], ['x + 7 = 12', 'x = 5'], ['2x + 1 = 9', 'x = 4'], ['5x − 3 = 12', 'x = 3'],
      ['4x = −28', 'x = −7'], ['x − 4 = 11', 'x = 15'], ['3x + 2 = 2x + 9', 'x = 7'], ['2x = 1', 'x = 0,5'],
      ['6x = 48', 'x = 8'], ['x + 13 = 10', 'x = −3'], ['4x − 1 = 35', 'x = 9'], ['7x = 0', 'x = 0'],
      ['x/2 = 6', 'x = 12'], ['3x − 4 = 2x + 6', 'x = 10'], ['−2x = 14', 'x = −7b'], ['5x + 5 = 60', 'x = 11']
    ].map(([q, a]) => [q, a.replace('b', '')])
  },
  puissances: {
    label: '🔟 Puissances & Carrés',
    pairs: [
      ['10³ × 10²', '10⁵'], ['10⁶ ÷ 10²', '10⁴'], ['(10²)³', '10⁶'], ['10⁰', '1'],
      ['2⁴', '16'], ['√144', '12'], ['10⁻²', '0,01'], ['3³', '27'],
      ['11²', '121'], ['√81', '9'], ['2⁵', '32'], ['10⁻¹', '0,1'],
      ['15²', '225'], ['√169', '13'], ['10⁵ ÷ 10⁵', '10⁰'], ['5³', '125']
    ]
  },
  pourcentages: {
    label: '🏷️ Pourcentages & Coeff.',
    pairs: [
      ['+20 %', '× 1,2'], ['−20 %', '× 0,8'], ['+50 %', '× 1,5'], ['−25 %', '× 0,75'],
      ['+5 %', '× 1,05'], ['−10 %', '× 0,9'], ['25 % de 80', '20'], ['10 % de 350', '35'],
      ['+100 %', '× 2'], ['−50 %', '× 0,5'], ['50 % de 90', '45'], ['+15 %', '× 1,15'],
      ['−30 %', '× 0,7'], ['20 % de 60', '12'], ['+1 %', '× 1,01'], ['−5 %', '× 0,95']
    ]
  }
};

const dominoState = {
  theme: 'relatifs',
  count: 12, // 12 | 16
  chain: []  // [{ idx, left, right }]
};

function buildDominoChain() {
  const bank = DOMINO_BANKS[dominoState.theme] || DOMINO_BANKS.relatifs;
  const n = dominoState.count === 16 ? 16 : 12;
  // Filtrer réponses uniques pour éviter toute ambiguïté dans la boucle !
  const picked = [], usedAns = new Set();
  for (const p of shuffle([...bank.pairs])) {
    if (!usedAns.has(p[1])) { picked.push(p); usedAns.add(p[1]); }
    if (picked.length >= n) break;
  }
  // Chaîne fermée : domino i porte [réponse de (i-1), question de i]
  dominoState.chain = picked.map((p, i) => ({
    idx: i + 1,
    left: picked[(i - 1 + picked.length) % picked.length][1],
    right: p[0],
    nextAns: p[1]
  }));
}

function openDominoModal() {
  buildDominoChain();
  renderDominoModal();
  const m = document.getElementById('dominoModal');
  if (m) m.classList.add('open');
}
function closeDominoModal() {
  const m = document.getElementById('dominoModal');
  if (m) m.classList.remove('open');
}

function renderDominoModal() {
  const body = document.getElementById('dominoModalBody');
  if (!body) return;
  body.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <select class="hub-select" onchange="dominoState.theme=this.value; buildDominoChain(); renderDominoModal();">
          ${Object.entries(DOMINO_BANKS).map(([k, v]) => `<option value="${k}" ${dominoState.theme === k ? 'selected' : ''}>${v.label}</option>`).join('')}
        </select>
        <select class="hub-select" onchange="dominoState.count=Number(this.value); buildDominoChain(); renderDominoModal();">
          <option value="12" ${dominoState.count === 12 ? 'selected' : ''}>12 dominos (boucle rapide)</option>
          <option value="16" ${dominoState.count === 16 ? 'selected' : ''}>16 dominos (boucle complète)</option>
        </select>
        <button type="button" class="btn btn-secondary" onclick="buildDominoChain(); renderDominoModal();">🎲 Régénérer</button>
      </div>
      <button type="button" class="btn btn-primary" onclick="printDominoPdf()">🖨️ Imprimer (1 page A4 à découper + Corrigé)</button>
    </div>
    <div style="font-size:0.8rem; font-weight:700; color:#475569;">
      Aperçu de la chaîne fermée dans l’ordre corrigé (${dominoState.chain.length} dominos — ils sont mélangés automatiquement sur la planche élève) :
    </div>
    <div class="dom-preview-grid">
      ${dominoState.chain.map(d => `
        <div class="dom-tile">
          <div class="dom-half left"><span class="dom-num">#${d.idx}</span>${escapeHtml(d.left)}</div>
          <div class="dom-half right">${escapeHtml(d.right)}</div>
        </div>`).join('')}
    </div>`;
}

function printDominoPdf() {
  if (!dominoState.chain.length) buildDominoChain();
  const bank = DOMINO_BANKS[dominoState.theme] || DOMINO_BANKS.relatifs;
  const shuffled = shuffle([...dominoState.chain]);
  const css = `
    @page { size: A4 portrait; margin: 9mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .dm-page { page-break-after: always; }
    .dm-hdr { display: flex; justify-content: space-between; border-bottom: 2px solid #1e3a8a; padding-bottom: 4px; margin-bottom: 7px; }
    .dm-hdr h1 { margin: 0; font-size: 13pt; color: #1e3a8a; }
    .dm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5mm; margin-top: 6mm; }
    .dm-card { display: grid; grid-template-columns: 1fr 1fr; border: 1.8px dashed #1e293b; border-radius: 7px; min-height: 27mm; background: #fff; }
    .dm-l { border-right: 2px solid #1e293b; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 11pt; color: #15803d; padding: 4px; text-align: center; }
    .dm-r { display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 10.5pt; color: #1e3a8a; padding: 4px; text-align: center; }
    .dm-corr-list { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; font-size: 9pt; margin-top: 8px; }
    .dm-corr-it { border: 1px solid #cbd5e1; border-left: 3.5px solid #16a34a; border-radius: 5px; padding: 5px 8px; background: #f0fdf4; }
  `;
  const body = `
    <div class="dm-page">
      <div class="dm-hdr"><h1>🧩 Dominos Mathématiques 4<sup>e</sup> — ${escapeHtml(bank.label)} (${shuffled.length} pièces)</h1><span>✂ À découper par îlot</span></div>
      <div style="font-size:8.5pt; color:#475569;">Découpe tous les dominos puis forme une <strong>grande boucle fermée</strong> en collant chaque calcul (droite, bleu) face à son résultat (gauche, vert) !</div>
      <div class="dm-grid">
        ${shuffled.map(d => `<div class="dm-card"><div class="dm-l">${escapeHtml(d.left)}</div><div class="dm-r">${escapeHtml(d.right)}</div></div>`).join('')}
      </div>
    </div>
    <div>
      <div class="dm-hdr"><h1 style="color:#065f46;">✅ CORRIGÉ — Ordre de la boucle (${escapeHtml(bank.label)})</h1><span>${dominoState.chain.length} dominos</span></div>
      <div class="dm-corr-list">
        ${dominoState.chain.map(d => `<div class="dm-corr-it"><strong>#${d.idx}</strong> [ <b>${escapeHtml(d.left)}</b> | ${escapeHtml(d.right)} ] ➔ <em>${escapeHtml(d.nextAns)}</em></div>`).join('')}
      </div>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Dominos Maths 4e</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

/* ==========================================================================
 * 4. 💡 RITUEL « ÉNIGME DE LA SEMAINE » (36 ÉNIGMES — TBI, AFFICHE A4 & ÉLÈVES)
 * ========================================================================== */
const WEEKLY_RIDDLES_4E = [
  { w:1, title:'L’escargot du puits', text:'Un escargot au fond d’un puits de 10 m monte de 3 m chaque jour et glisse de 2 m chaque nuit. Au bout de combien de jours atteint-il le sommet ?', hint:'Le dernier jour, dès qu’il atteint 10 m, il sort sans glisser la nuit !', ans:['8','8 jours'], sol:'Après 7 jours et 7 nuits il est à 7 m. Le 8e jour il monte de 3 m et atteint 10 m → 8 jours !' },
  { w:2, title:'Les nénuphars du bassin', text:'Un nénuphar double de surface chaque jour. Il recouvre tout le bassin en 24 jours. En combien de jours recouvrait-il exactement la moitié du bassin ?', hint:'Ne divise pas 24 par 2 ! Pense à ce qu’il se passe la veille du 24e jour.', ans:['23','23 jours'], sol:'Puisqu’il double chaque jour, il couvrait la moitié du bassin la veille du 24e jour, soit au bout de 23 jours !' },
  { w:3, title:'La balle et la raquette', text:'Une raquette et une balle coûtent ensemble 11 €. La raquette coûte 10 € de plus que la balle. Combien coûte la balle (en €) ?', hint:'Si la balle coûtait 1 €, la raquette coûterait 11 € (total 12 € ≠ 11 €) ! Pose x + (x + 10) = 11.', ans:['0,5','0.5','0,50','0.50','50 centimes'], sol:'2x + 10 = 11 ⇒ 2x = 1 ⇒ x = 0,50 € (balle = 0,50 € et raquette = 10,50 €).' },
  { w:4, title:'Les poignées de main', text:'6 élèves d’un îlot se serrent tous la main exactement une fois chacun. Combien de poignées de main sont échangées au total ?', hint:'Le 1er serre 5 mains, le 2e en serre 4 nouvelles, le 3e en serre 3...', ans:['15'], sol:'5 + 4 + 3 + 2 + 1 = 15 poignées de main (ou 6 × 5 ÷ 2 = 15).' },
  { w:5, title:'Les âges du père et du fils', text:'Aujourd’hui un père a 38 ans et son fils a 12 ans. Dans combien d’années le père aura-t-il exactement le double de l’âge de son fils ?', hint:'Pose l’équation : 38 + x = 2(12 + x).', ans:['14','14 ans'], sol:'38 + x = 24 + 2x ⇒ x = 14 ans (ils auront 52 ans et 26 ans).' },
  { w:6, title:'Le code du cadenas', text:'Je suis un nombre entier de 3 chiffres. Mon chiffre des centaines est le double de celui des unités. La somme de mes 3 chiffres vaut 14 et celui des dizaines est 5. Qui suis-je ?', hint:'Centaines + Unités = 14 − 5 = 9, et Centaines = 2 × Unités.', ans:['653'], sol:'Unités = 3, Centaines = 6, Dizaines = 5 → le nombre est 653.' },
  { w:7, title:'Les 3 interrupteurs', text:'Un cycliste parcourt 60 km à 20 km/h à l’aller puis revient sur les mêmes 60 km à 30 km/h. Quelle est sa vitesse moyenne sur l’aller-retour (en km/h) ?', hint:'Attention, ce n’est PAS 25 km/h ! Calcule la distance totale (120 km) et le temps total (t1 + t2).', ans:['24','24 km/h'], sol:'Aller = 60÷20 = 3 h ; Retour = 60÷30 = 2 h. Total = 120 km en 5 h → 120 ÷ 5 = 24 km/h.' },
  { w:8, title:'La tablette de chocolat', text:'Une tablette a 4 × 6 = 24 carrés. Quel est le nombre MINIMUM de cassures droites pour séparer les 24 carrés un par un (sans empiler les morceaux) ?', hint:'Chaque cassure augmente le nombre de morceaux de exactement +1.', ans:['23'], sol:'On passe de 1 morceau à 24 morceaux : il faut exactement 24 − 1 = 23 cassures !' },
  { w:9, title:'Le nombre mystère', text:'Je pense à un nombre. Je le multiplie par 3, j’ajoute 7, je trouve 28. Quel était mon nombre de départ ?', hint:'Remonte le programme à l’envers : − 7 puis ÷ 3.', ans:['7'], sol:'(28 − 7) ÷ 3 = 21 ÷ 3 = 7.' },
  { w:10, title:'Les poules et les lapins', text:'Dans une cour il y a des poules et des lapins. On compte 10 têtes et 28 pattes. Combien y a-t-il de lapins ?', hint:'Si tous étaient des poules il y aurait 20 pattes. Chaque lapin rajoute 2 pattes !', ans:['4','4 lapins'], sol:'28 − 20 = 8 pattes en plus → 8 ÷ 2 = 4 lapins (et 6 poules : 4×4 + 6×2 = 28 ✓).' },
  { w:11, title:'Le carré découpé', text:'Un carré a un périmètre de 36 cm. Quelle est son aire (en cm²) ?', hint:'Trouve d’abord la longueur d’un côté (÷ 4), puis élève au carré.', ans:['81','81 cm²'], sol:'Côté = 36 ÷ 4 = 9 cm → Aire = 9² = 81 cm².' },
  { w:12, title:'Le livre des pages', text:'Un livre est numéroté à partir de la page 1. Pour écrire tous les numéros de pages, on a utilisé 35 chiffres. Combien de pages a ce livre ?', hint:'Les pages 1 à 9 utilisent 9 chiffres. Il reste 26 chiffres pour des nombres à 2 chiffres !', ans:['22','22 pages'], sol:'9 pages (1 chiffre) + 26÷2 = 13 pages (2 chiffres) → 9 + 13 = 22 pages.' },
  { w:13, title:'Les 3 frères', text:'Trois entiers consécutifs ont une somme égale à 54. Quel est le plus grand des trois ?', hint:'Pose (n − 1) + n + (n + 1) = 3n = 54.', ans:['19'], sol:'54 ÷ 3 = 18 → les nombres sont 17, 18 et 19. Le plus grand est 19.' },
  { w:14, title:'La ficelle coupée', text:'On plie une ficelle en deux, puis encore en deux, puis on donne 1 coup de ciseaux bien au milieu. Combien de morceaux obtient-on ?', hint:'Dessine la ficelle en accordéon (4 brins) et coupe au milieu !', ans:['5','5 morceaux'], sol:'On obtient 5 morceaux (2 petits bouts aux extrémités + 3 grands morceaux pliés).' },
  { w:15, title:'L’horloge en retard', text:'Il est 14 h 35. Quelle heure sera-t-il dans 200 minutes ? (format ex : 17h55)', hint:'200 min = 3 × 60 + 20 = 3 h 20 min.', ans:['17h55','17 h 55','17:55'], sol:'14 h 35 + 3 h 20 = 17 h 55.' },
  { w:16, title:'La pyramide de cubes', text:'Un cube de 3×3×3 est entièrement peint en rouge puis découpé en 27 petits cubes de 1×1×1. Combien de petits cubes n’ont AUCUNE face peinte ?', hint:'Seuls les cubes strictement à l’intérieur ne touchent aucune face extérieure.', ans:['1'], sol:'Un seul petit cube (celui tout au centre du 3×3×3) n’a aucune face peinte !' },
  { w:17, title:'Le piège des soldes', text:'Un jeu vidéo à 60 € augmente de +20 %, puis baisse de −20 %. Quel est son prix final (en €) ?', hint:'Calcule 60 × 1,20 × 0,80.', ans:['57,6','57.6','57,60','57.60'], sol:'60 × 1,2 = 72 € puis 72 × 0,8 = 57,60 € (et non 60 € !).' },
  { w:18, title:'La suite logique', text:'Trouve le nombre suivant dans la suite : 2 ; 6 ; 12 ; 20 ; 30 ; 42 ; …', hint:'Regarde les écarts : +4, +6, +8, +10, +12…', ans:['56'], sol:'Écart suivant = +14 → 42 + 14 = 56 (c’est aussi 7 × 8).' },
  { w:19, title:'Le partage de la pizza', text:'Léo mange 1/3 de la pizza, Maya mange la moitié de ce qui RESTE. Quelle fraction de la pizza reste-t-il à la fin ? (ex: 1/4)', hint:'Après Léo il reste 2/3 ; la moitié de 2/3 vaut 1/3.', ans:['1/3'], sol:'Reste = 2/3 ; Maya prend 1/3 → il reste 1/3 de la pizza.' },
  { w:20, title:'Le digicode premier', text:'Le code à 2 chiffres est le plus grand nombre premier inférieur à 50. Quel est-il ?', hint:'Teste 49 (=7×7), 48 (pair), 47…', ans:['47'], sol:'47 n’est divisible ni par 2, ni par 3, ni par 5 → c’est 47.' },
  { w:21, title:'La balance en équilibre', text:'Sur une balance : 3 billes + 10 g équilibrent 1 bille + 42 g. Combien pèse 1 bille (en g) ?', hint:'Retire 1 bille et 10 g de chaque côté : 2 billes = 32 g.', ans:['16','16 g'], sol:'3x + 10 = x + 42 ⇒ 2x = 32 ⇒ x = 16 g.' },
  { w:22, title:'Le rectangle doublé', text:'Un rectangle a une aire de 15 cm². Si on double sa longueur ET sa largeur, quelle est sa nouvelle aire (en cm²) ?', hint:'Agrandissement de rapport k = 2 → aire multipliée par k² !', ans:['60','60 cm²'], sol:'15 × 2² = 15 × 4 = 60 cm².' },
  { w:23, title:'Les marches de l’escalier', text:'Je suis sur la marche du milieu d’un escalier. Je monte 4 marches, je descends 6 marches, puis je monte 7 marches et j’arrive tout en haut. Combien l’escalier a-t-il de marches ?', hint:'Par rapport au milieu : +4 − 6 + 7 = +5 marches au-dessus du milieu.', ans:['11','11 marches'], sol:'5 marches au-dessus + 1 milieu + 5 en dessous = 11 marches !' },
  { w:24, title:'La diagonale du stade', text:'Un terrain rectangulaire mesure 80 m sur 60 m. Quelle distance économise-t-on en coupant par la diagonale au lieu de longer deux côtés (en m) ?', hint:'Calcule la diagonale avec Pythagore (6-8-10 × 10 = 100 m), puis compare à 80 + 60.', ans:['40','40 m'], sol:'Diagonale = √(80²+60²) = 100 m. Contour = 140 m → économie = 40 m.' },
  { w:25, title:'Les puissances cachées', text:'Quel est le chiffre des unités de 2¹⁰ ?', hint:'Calcule 2¹=2, 2²=4, 2³=8, 2⁴=16… ou directement 2¹⁰ = 1 024.', ans:['4'], sol:'2¹⁰ = 1 024 → son chiffre des unités est 4.' },
  { w:26, title:'Le train et le tunnel', text:'Un train de 200 m de long roule à 20 m/s et traverse un tunnel de 600 m. Combien de secondes s’écoulent entre l’entrée de la locomotive et la sortie du dernier wagon ?', hint:'La locomotive doit parcourir 600 m + les 200 m du train !', ans:['40','40 s'], sol:'Distance totale = 600 + 200 = 800 m → 800 ÷ 20 = 40 secondes.' },
  { w:27, title:'La moyenne visée', text:'Après 3 contrôles, Inès a 12 de moyenne. Quelle note doit-elle avoir au 4e contrôle pour passer à 14 de moyenne ?', hint:'Pour 14 de moyenne sur 4 notes, il faut un total de 4 × 14 = 56 points.', ans:['20','20/20'], sol:'Actuellement 3 × 12 = 36 pts. Il faut 56 pts → 56 − 36 = 20/20 !' },
  { w:28, title:'Le flacon magique', text:'Un cube a un volume de 8 cm³. Si on triple la longueur de ses arêtes, quel sera son nouveau volume (en cm³) ?', hint:'Volume multiplié par k³ = 3³ = 27.', ans:['216','216 cm³'], sol:'8 × 3³ = 8 × 27 = 216 cm³.' },
  { w:29, title:'Les chaussettes dans le noir', text:'Dans un tiroir dans le noir, il y a 6 chaussettes bleues et 6 chaussettes rouges. Combien dois-tu en prendre au MINIMUM pour être 100 % sûr d’avoir une paire de la même couleur ?', hint:'Pense au pire cas : tu tires 1 bleue puis 1 rouge…', ans:['3'], sol:'Avec 3 chaussettes, tu as forcément au moins 2 bleues ou 2 rouges (principe des tiroirs) !' },
  { w:30, title:'Le produit mystère', text:'Deux nombres entiers positifs ont une somme égale à 13 et un produit égal à 36. Quel est le plus grand des deux ?', hint:'Cherche deux diviseurs de 36 dont la somme vaut 13 (1×36, 2×18, 3×12, 4×9…).', ans:['9'], sol:'4 + 9 = 13 et 4 × 9 = 36 → le plus grand est 9.' },
  { w:31, title:'La somme de Gauss', text:'Combien vaut la somme de tous les entiers de 1 à 20 : 1 + 2 + 3 + … + 20 ?', hint:'Regroupe par paires : (1+20) + (2+19) + … il y a 10 paires de 21 !', ans:['210'], sol:'10 paires × 21 = 210 (formule n(n+1)/2).' },
  { w:32, title:'Le nombre inversé', text:'Un nombre de 2 chiffres a une somme de chiffres égale à 9. Si on inverse ses deux chiffres, il augmente de 27. Quel est ce nombre ?', hint:'Teste 18→81 (+63), 27→72 (+45), 36→63 (+27) !', ans:['36'], sol:'3 + 6 = 9 et 63 − 36 = 27 → le nombre est 36.' },
  { w:33, title:'Les deux dés', text:'On lance deux dés classiques à 6 faces et on additionne les points. Quelle est la somme la PLUS probable ?', hint:'Il y a 6 façons d’obtenir 7 (1+6, 2+5, 3+4, 4+3, 5+2, 6+1).', ans:['7'], sol:'La somme 7 a 6 issues sur 36 (probabilité 1/6), plus que toute autre somme.' },
  { w:34, title:'L’arbre généalogique', text:'Combien d’arrière-arrière-grands-parents (4 générations au-dessus de toi) possède une personne au maximum ?', hint:'2 parents, 4 grands-parents, 8 arrière-grands-parents… c’est 2⁴ !', ans:['16'], sol:'2⁴ = 16 arrière-arrière-grands-parents.' },
  { w:35, title:'Le bassin aux deux robinets', text:'Un robinet remplit un bassin en 3 heures. Un second robinet le remplit en 6 heures. En combien d’heures les deux robinets ouverts ensemble le remplissent-ils ?', hint:'En 1 heure, le 1er remplit 1/3 et le 2e remplit 1/6 : 1/3 + 1/6 = 1/2 !', ans:['2','2 heures','2h'], sol:'Ensemble ils remplissent 1/3 + 1/6 = 3/6 = 1/2 du bassin par heure → 2 heures au total.' },
  { w:36, title:'Le défi final 4e', text:'Quel est le seul nombre entier dont le carré augmenté de lui-même vaut 72 (avec n > 0) ?', hint:'Résous n² + n = n(n + 1) = 72 : deux entiers consécutifs dont le produit vaut 72 !', ans:['8'], sol:'8 × 9 = 72 (8² + 8 = 64 + 8 = 72) → le nombre est 8 !' }
];

const ENIGMA_STORAGE_KEY = 'ph_maths4e_enigmes_v1';

function getCurrentSchoolWeekIndex() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diffDays = Math.floor((now - start) / 86400000);
  const isoWeek = Math.floor(diffDays / 7);
  return isoWeek % WEEKLY_RIDDLES_4E.length;
}

function loadSolvedEnigmas() {
  try {
    const raw = localStorage.getItem(ENIGMA_STORAGE_KEY);
    if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object') return p; }
  } catch (e) {}
  return {};
}
function saveSolvedEnigmas(map) {
  try { localStorage.setItem(ENIGMA_STORAGE_KEY, JSON.stringify(map || {})); } catch (e) {}
}

const enigmaState = {
  idx: getCurrentSchoolWeekIndex(),
  showHint: false,
  showSol: false,
  feedback: '',
  valCode: ''
};

function openEnigmaModal() {
  enigmaState.showHint = false;
  enigmaState.showSol = false;
  renderEnigmaTbiModal();
  const m = document.getElementById('enigmaModal');
  if (m) m.classList.add('open');
}
function closeEnigmaModal() {
  const m = document.getElementById('enigmaModal');
  if (m) m.classList.remove('open');
}

function renderEnigmaTbiModal() {
  const body = document.getElementById('enigmaModalBody');
  if (!body) return;
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  body.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:10px; padding:9px 12px;">
      <select class="hub-select" style="flex:1; min-width:240px;" onchange="enigmaState.idx=Number(this.value); enigmaState.showHint=false; enigmaState.showSol=false; renderEnigmaTbiModal();">
        ${WEEKLY_RIDDLES_4E.map((it, i) => `<option value="${i}" ${i === enigmaState.idx ? 'selected' : ''}>Semaine #${it.w} — ${escapeHtml(it.title)}</option>`).join('')}
      </select>
      <button type="button" class="btn btn-primary" onclick="printEnigmaPosterPdf()">🖨️ Imprimer Affiche A4 (Porte de classe)</button>
    </div>

    <div style="background:linear-gradient(135deg,#fffbeb,#eef2ff); border:2.5px solid #f59e0b; border-radius:18px; padding:22px; display:flex; flex-direction:column; gap:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span class="flash-cat-pill" style="background:#fef3c7; color:#92400e; border-color:#fcd34d;">💡 Énigme de la semaine #${r.w} / 36</span>
        <strong style="font-size:1.25rem; color:#1e1b4b;">${escapeHtml(r.title)}</strong>
      </div>
      <div style="font-size:1.18rem; font-weight:800; color:#0f172a; line-height:1.55; background:#ffffff; border-radius:12px; padding:16px 18px; border:1.5px solid #cbd5e1;">
        ${escapeHtml(r.text)}
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary" onclick="enigmaState.showHint=!enigmaState.showHint; renderEnigmaTbiModal();">${enigmaState.showHint ? '🙈 Masquer indice' : '💡 Afficher l’indice'}</button>
        <button type="button" class="btn btn-success" onclick="enigmaState.showSol=!enigmaState.showSol; renderEnigmaTbiModal();">${enigmaState.showSol ? '🙈 Masquer réponse' : '✅ Révéler la solution'}</button>
      </div>
      ${enigmaState.showHint ? `<div style="background:#fef9c3; border-left:4px solid #eab308; padding:10px 14px; border-radius:8px; font-weight:700; color:#713f12;">💡 <strong>Indice :</strong> ${escapeHtml(r.hint)}</div>` : ''}
      ${enigmaState.showSol ? `<div style="background:#dcfce7; border-left:4px solid #16a34a; padding:10px 14px; border-radius:8px; font-weight:800; color:#14532d;">✅ <strong>Solution :</strong> ${escapeHtml(r.sol)}</div>` : ''}
    </div>`;
}

function printEnigmaPosterPdf() {
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  let qrHtml = '';
  if (typeof window.generateQrSvg === 'function') {
    let url = 'eleves.html';
    try { url = new URL('eleves.html', window.location.href).href; } catch (e) {}
    const svg = window.generateQrSvg(url, 110);
    if (svg) qrHtml = `<div style="display:inline-block; background:#fff; border:2px solid #cbd5e1; border-radius:12px; padding:8px;">${svg}<div style="font-size:8.5pt; font-weight:800; color:#1e3a8a; margin-top:4px;">Réponds sur le Portail Élèves !</div></div>`;
  }
  const css = `
    @page { size: A4 portrait; margin: 14mm; }
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 0; }
    .ep-frame { border: 5px solid #1e3a8a; border-radius: 18px; padding: 22px 26px; min-height: 245mm; display: flex; flex-direction: column; justify-content: space-between; text-align: center; }
    .ep-badge { display: inline-block; background: #f59e0b; color: #0f172a; font-weight: 900; font-size: 14pt; padding: 6px 20px; border-radius: 999px; margin-bottom: 12px; }
    .ep-title { font-size: 26pt; font-weight: 900; color: #1e1b4b; margin: 10px 0 18px 0; }
    .ep-box { background: #f8fafc; border: 3px dashed #4f46e5; border-radius: 16px; padding: 24px; font-size: 18pt; font-weight: 700; line-height: 1.55; color: #0f172a; }
  `;
  const body = `
    <div class="ep-frame">
      <div>
        <div style="font-size:11pt; font-weight:800; color:#475569; margin-bottom:10px;">COLLÈGE PAUL HERMANN • MATHÉMATIQUES 4<sup>e</sup></div>
        <div class="ep-badge">💡 ÉNIGME DE LA SEMAINE #${r.w}</div>
        <div class="ep-title">${escapeHtml(r.title)}</div>
        <div class="ep-box">${escapeHtml(r.text)}</div>
      </div>
      <div style="margin-top:16px;">
        ${qrHtml}
        <p style="font-size:12pt; font-weight:800; color:#1e3a8a; margin-top:12px;">🏆 Sauras-tu trouver la réponse avant vendredi ? Dépose ta réponse ou tente le défi en ligne (+35 XP) !</p>
      </div>
    </div>`;
  const win = window.open('', '_blank', 'width=940,height=780');
  if (!win) { const pa = document.getElementById('print-area'); if (pa) { pa.innerHTML = `<style>${css}</style>${body}`; window.print(); } return; }
  win.document.open();
  win.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Affiche Énigme #${r.w}</title><style>${css}</style></head><body>${body}</body></html>`);
  win.document.close(); win.focus();
  setTimeout(() => win.print(), 300);
}

function submitStudentEnigmaAnswer() {
  const inp = document.getElementById('stuEnigmaInput');
  const raw = (inp ? inp.value : '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/€|euros?/g, '').trim();
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  const ok = r.ans.some(a => {
    const na = a.toLowerCase().replace(/\s+/g, ' ').trim();
    return raw === na || raw.replace(',', '.') === na.replace(',', '.');
  });
  if (ok) {
    const solvedMap = loadSolvedEnigmas();
    solvedMap[r.w] = true;
    saveSolvedEnigmas(solvedMap);
    if (typeof saveLocalExStats === 'function') saveLocalExStats('ex_enigme_semaine', 35, 100);
    if (typeof buildAutoValidationCode === 'function') enigmaState.valCode = buildAutoValidationCode(1, 1, 'ENI');
    if (typeof renderPassportBar === 'function') renderPassportBar();
    enigmaState.feedback = `<div class="sg-fb ok">🎉 BRAVO ! Bonne réponse (+35 XP) ! ${escapeHtml(r.sol)}</div>`;
    if (typeof stuGameBeep === 'function') stuGameBeep(940, 0.16);
  } else {
    enigmaState.feedback = `<div class="sg-fb err">❌ Ce n’est pas encore ça ! Réessaie ou clique sur <strong>💡 Indice</strong>.</div>`;
    if (typeof stuGameBeep === 'function') stuGameBeep(240, 0.12);
  }
  if (typeof renderDefisPanel === 'function') renderDefisPanel();
}

function copyStuEnigmaCode() {
  if (!enigmaState.valCode) return;
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  const txt = `💡 Énigme de la semaine #${r.w} (${r.title}) réussie — Code : ${enigmaState.valCode}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById('btnCopyEniCode');
  if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
}

function renderStudentEnigmaHtml() {
  const r = WEEKLY_RIDDLES_4E[enigmaState.idx] || WEEKLY_RIDDLES_4E[0];
  const solvedMap = loadSolvedEnigmas();
  const isSolved = !!solvedMap[r.w];
  const solvedCount = Object.keys(solvedMap).length;

  return `
    <div class="boss-card" style="gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <strong style="font-size:1rem; color:#1e1b4b;">💡 Énigme de la Semaine (${solvedCount} / 36 résolues)</strong>
          <select class="auto-select" onchange="enigmaState.idx=Number(this.value); enigmaState.showHint=false; enigmaState.feedback=''; enigmaState.valCode=''; renderDefisPanel();">
            ${WEEKLY_RIDDLES_4E.map((it, i) => `<option value="${i}" ${i === enigmaState.idx ? 'selected' : ''}>${solvedMap[it.w] ? '✅ ' : ''}Semaine #${it.w} — ${escapeHtml(it.title)}</option>`).join('')}
          </select>
        </div>
        <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="enigmaState.showHint=!enigmaState.showHint; renderDefisPanel();">💡 Indice</button>
      </div>

      <div style="background:linear-gradient(135deg,#fffbeb,#eef2ff); border:2px solid #f59e0b; border-radius:14px; padding:16px; display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:1.06rem; font-weight:900; color:#1e1b4b;">#${r.w} — ${escapeHtml(r.title)} ${isSolved ? '✅' : ''}</div>
        <div style="font-size:0.98rem; font-weight:700; color:#0f172a; line-height:1.5; background:#ffffff; border-radius:10px; padding:12px 14px; border:1px solid #cbd5e1;">${escapeHtml(r.text)}</div>
        ${enigmaState.showHint ? `<div style="background:#fef9c3; border-left:4px solid #eab308; padding:8px 12px; border-radius:8px; font-size:0.84rem; font-weight:700; color:#713f12;">💡 <strong>Indice :</strong> ${escapeHtml(r.hint)}</div>` : ''}
        <div class="auto-draft-row" style="justify-content:flex-start;">
          <input type="text" id="stuEnigmaInput" class="auto-draft-input" style="max-width:240px;" placeholder="Ta réponse..." onkeydown="if(event.key==='Enter') submitStudentEnigmaAnswer();">
          <button type="button" class="btn btn-primary" onclick="submitStudentEnigmaAnswer()">✅ Vérifier (+35 XP)</button>
        </div>
        ${enigmaState.feedback}
        ${enigmaState.valCode ? `<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;"><span class="auto-code-box" style="margin:0; padding:5px 12px; font-size:0.86rem;">${escapeHtml(enigmaState.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyEniCode" onclick="copyStuEnigmaCode()">📋 Copier mon code (Pronote)</button></div>` : ''}
      </div>
    </div>`;
}

/* ==========================================================================
 * 5. 📋 MODE « COMPARATEUR DE COPIES / 2 MÉTHODES » AU TBI
 * ========================================================================== */
const compState = {
  panes: {
    A: { title: 'Copie / Méthode A', imgUrl: '', rot: 0, text: '', notes: [] },
    B: { title: 'Copie / Méthode B', imgUrl: '', rot: 0, text: '', notes: [] }
  },
  skills: { Chercher: false, Modéliser: false, Représenter: false, Raisonner: false, Calculer: false, Communiquer: false }
};

function openComparatorModal() {
  renderComparatorModal();
  const m = document.getElementById('comparatorModal');
  if (m) m.classList.add('open');
}
function closeComparatorModal() {
  const m = document.getElementById('comparatorModal');
  if (m) m.classList.remove('open');
}

function handleCompPhotoUpload(side, ev) {
  const file = ev.target.files && ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    compState.panes[side].imgUrl = String(reader.result || '');
    compState.panes[side].rot = 0;
    renderComparatorModal();
  };
  reader.readAsDataURL(file);
}

function addCompStamp(side, kind) {
  const labels = { ok: '✅ Point fort', warn: '⚠️ Erreur à corriger', tip: '💡 Astuce / Conseil' };
  const txt = prompt(`${labels[kind]} pour ${compState.panes[side].title} :`, '');
  if (!txt || !txt.trim()) return;
  compState.panes[side].notes.push({ kind, text: txt.trim() });
  renderComparatorModal();
}

function resetComparatorAll() {
  ['A', 'B'].forEach(s => {
    compState.panes[s] = { title: `Copie / Méthode ${s}`, imgUrl: '', rot: 0, text: '', notes: [] };
  });
  Object.keys(compState.skills).forEach(k => { compState.skills[k] = false; });
  renderComparatorModal();
}

function renderComparatorModal() {
  const body = document.getElementById('comparatorModalBody');
  if (!body) return;

  const renderPane = (side) => {
    const p = compState.panes[side];
    const borderCol = side === 'A' ? '#2563eb' : '#7c3aed';
    return `
      <div class="comp-pane" style="border-top:5px solid ${borderCol};">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <input type="text" class="hub-input" style="font-weight:900; font-size:0.92rem; max-width:210px; padding:4px 8px;" value="${escapeHtml(p.title)}" oninput="compState.panes['${side}'].title=this.value">
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <label class="btn btn-primary" style="padding:4px 9px; font-size:0.76rem; cursor:pointer; margin:0;">
              📷 Photo copie
              <input type="file" accept="image/*" style="display:none;" onchange="handleCompPhotoUpload('${side}', event)">
            </label>
            ${p.imgUrl ? `
              <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.76rem;" onclick="compState.panes['${side}'].rot=(compState.panes['${side}'].rot+90)%360; renderComparatorModal();" title="Pivoter 90°">🔄</button>
              <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.76rem;" onclick="compState.panes['${side}'].imgUrl=''; renderComparatorModal();" title="Retirer photo">🗑️</button>
            ` : ''}
          </div>
        </div>

        ${p.imgUrl ? `
          <div style="background:#0f172a; border-radius:10px; padding:8px; min-height:240px; max-height:360px; overflow:auto; display:flex; align-items:center; justify-content:center;">
            <img src="${p.imgUrl}" alt="${escapeHtml(p.title)}" style="max-width:100%; max-height:340px; transform:rotate(${p.rot}deg); transition:transform 0.2s ease; border-radius:6px;">
          </div>
        ` : `
          <textarea class="hub-input" rows="8" style="width:100%; font-size:0.95rem; font-weight:700; line-height:1.5; resize:vertical;" placeholder="Écris ici la méthode ${side} (ex : étapes de calcul, rédaction d'élève...) ou importe une photo de copie avec le bouton 📷 ci-dessus !" oninput="compState.panes['${side}'].text=this.value">${escapeHtml(p.text)}</textarea>
        `}

        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.75rem; background:#dcfce7; color:#14532d; border-color:#86efac;" onclick="addCompStamp('${side}','ok')">+ ✅ Point fort</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.75rem; background:#fee2e2; color:#991b1b; border-color:#fca5a5;" onclick="addCompStamp('${side}','warn')">+ ⚠️ Erreur</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 8px; font-size:0.75rem; background:#fef3c7; color:#92400e; border-color:#fcd34d;" onclick="addCompStamp('${side}','tip')">+ 💡 Astuce</button>
        </div>

        ${p.notes.length ? `
          <div style="display:flex; flex-direction:column; gap:4px;">
            ${p.notes.map((n, i) => {
              const st = n.kind === 'ok' ? 'background:#f0fdf4; border-color:#22c55e; color:#14532d;'
                : (n.kind === 'warn' ? 'background:#fef2f2; border-color:#ef4444; color:#991b1b;' : 'background:#fffbeb; border-color:#f59e0b; color:#92400e;');
              const ico = n.kind === 'ok' ? '✅' : (n.kind === 'warn' ? '⚠️' : '💡');
              return `<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; border:1.2px solid; border-radius:8px; padding:5px 8px; font-size:0.8rem; font-weight:800; ${st}">
                <span>${ico} ${escapeHtml(n.text)}</span>
                <button type="button" style="border:none; background:none; cursor:pointer; font-weight:900; color:inherit;" onclick="compState.panes['${side}'].notes.splice(${i},1); renderComparatorModal();">✕</button>
              </div>`;
            }).join('')}
          </div>` : ''}
      </div>`;
  };

  body.innerHTML = `
    <div class="comp-split">
      ${renderPane('A')}
      ${renderPane('B')}
    </div>
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
        <strong style="font-size:0.8rem; color:#334155;">6 compétences travaillées :</strong>
        ${Object.entries(compState.skills).map(([k, v]) => `
          <button type="button" onclick="compState.skills['${k}']=!compState.skills['${k}']; renderComparatorModal();" style="border:1.5px solid ${v ? '#16a34a' : '#cbd5e1'}; background:${v ? '#dcfce7' : '#ffffff'}; color:${v ? '#14532d' : '#475569'}; border-radius:999px; padding:3px 10px; font-size:0.78rem; font-weight:800; cursor:pointer; font-family:inherit;">
            ${v ? '✅ ' : ''}${k}
          </button>`).join('')}
      </div>
      <button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.8rem;" onclick="resetComparatorAll()">↺ Effacer tout</button>
    </div>`;
};
/* --- END js/v139_modules.js --- */

/* --- BEGIN js/v143_modules.js --- */
/* ==========================================================================
 * MODULES PÉDAGOGIQUES v143 — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 📐 Instruments de Géométrie Virtuels au TBI (Règle, Équerre, Rapporteur)
 *   2. 📋 Écran « Fin de Séance & Devoirs pour Pronote » (TBI + QR Code)
 *   3. 🐱 Atelier « Blocs Scratch dans l'ordre » (10 défis DNB • TBI & Élèves)
 *   4. 🗣️ Jeu Oral « Taboo Maths 4e » (40 cartes • 14e jeu TBI en Îlots)
 *   5. 📊 Labo « Diagrammes & Angles » (22e module Labo • TBI & Élèves)
 * ========================================================================== */

/* ==========================================================================
 * 1. 📐 INSTRUMENTS DE GÉOMÉTRIE VIRTUELS AU TBI (RÈGLE, ÉQUERRE, RAPPORTEUR)
 * ========================================================================== */
const v143GeoToolsState = {
  dockOpen: false,
  tools: {
    ruler:      { open: false, x: 140, y: 170, angle: 0, z: 220 },
    setsquare:  { open: false, x: 200, y: 190, angle: 0, z: 221 },
    protractor: { open: false, x: 260, y: 160, angle: 0, z: 222 }
  },
  topZ: 225
};

function buildRulerSvg() {
  const pxPerCm = 32;
  const cmMax = 15;
  const W = cmMax * pxPerCm + 24;
  const H = 64;
  let ticks = '';
  for (let mm = 0; mm <= cmMax * 10; mm++) {
    const x = 12 + mm * (pxPerCm / 10);
    const isCm = mm % 10 === 0;
    const isHalf = mm % 5 === 0 && !isCm;
    const th = isCm ? 20 : (isHalf ? 13 : 8);
    ticks += `<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="${th}" stroke="#0f172a" stroke-width="${isCm ? 1.5 : 0.9}"/>`;
    if (isCm) {
      ticks += `<text x="${x.toFixed(1)}" y="34" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">${mm / 10}</text>`;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="display:block; user-select:none;">
    <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="6" fill="rgba(254, 249, 195, 0.84)" stroke="#b45309" stroke-width="1.8"/>
    ${ticks}
    <text x="${W - 14}" y="53" text-anchor="end" font-size="9.5" font-weight="800" fill="#92400e">cm • Règle TBI</text>
  </svg>`;
}

function buildSetSquareSvg() {
  const pxPerCm = 30;
  const baseCm = 10, heightCm = 7;
  const W = baseCm * pxPerCm + 16;
  const H = heightCm * pxPerCm + 16;
  const ox = 8, oy = H - 8;
  let ticks = '';
  for (let mm = 0; mm <= baseCm * 10; mm++) {
    const x = ox + mm * (pxPerCm / 10);
    const isCm = mm % 10 === 0;
    const th = isCm ? 14 : (mm % 5 === 0 ? 9 : 5);
    ticks += `<line x1="${x.toFixed(1)}" y1="${oy}" x2="${x.toFixed(1)}" y2="${oy - th}" stroke="#1e3a8a" stroke-width="${isCm ? 1.3 : 0.8}"/>`;
    if (isCm && mm > 0 && mm < baseCm * 10) {
      ticks += `<text x="${x.toFixed(1)}" y="${oy - 17}" text-anchor="middle" font-size="10" font-weight="800" fill="#1e3a8a">${mm / 10}</text>`;
    }
  }
  for (let mm = 0; mm <= heightCm * 10; mm++) {
    const y = oy - mm * (pxPerCm / 10);
    const isCm = mm % 10 === 0;
    const tw = isCm ? 14 : (mm % 5 === 0 ? 9 : 5);
    ticks += `<line x1="${ox}" y1="${y.toFixed(1)}" x2="${ox + tw}" y2="${y.toFixed(1)}" stroke="#1e3a8a" stroke-width="${isCm ? 1.3 : 0.8}"/>`;
    if (isCm && mm > 0 && mm < heightCm * 10) {
      ticks += `<text x="${ox + 22}" y="${(y + 3.5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" fill="#1e3a8a">${mm / 10}</text>`;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="display:block; user-select:none;">
    <polygon points="${ox},${oy} ${ox + baseCm * pxPerCm},${oy} ${ox},${oy - heightCm * pxPerCm}" fill="rgba(219, 234, 254, 0.78)" stroke="#1d4ed8" stroke-width="2"/>
    <polygon points="${ox + 34},${oy - 30} ${ox + 155},${oy - 30} ${ox + 34},${oy - 115}" fill="rgba(255,255,255,0.45)" stroke="#93c5fd" stroke-width="1.2"/>
    <rect x="${ox}" y="${oy - 16}" width="16" height="16" fill="none" stroke="#dc2626" stroke-width="2"/>
    ${ticks}
    <text x="${ox + 28}" y="${oy - 38}" font-size="10" font-weight="900" fill="#dc2626">90°</text>
  </svg>`;
}

function buildProtractorSvg() {
  const R = 155, cx = 175, cy = 172, W = 350, H = 192;
  let marks = '';
  for (let deg = 0; deg <= 180; deg++) {
    const rad = (deg * Math.PI) / 180;
    const isTen = deg % 10 === 0;
    const isFive = deg % 5 === 0 && !isTen;
    const rOut = R;
    const rIn = isTen ? R - 18 : (isFive ? R - 12 : R - 6);
    const x1 = cx + rOut * Math.cos(rad), y1 = cy - rOut * Math.sin(rad);
    const x2 = cx + rIn * Math.cos(rad),  y2 = cy - rIn * Math.sin(rad);
    marks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#0f172a" stroke-width="${isTen ? 1.4 : 0.75}"/>`;
    if (isTen) {
      const rTxt = R - 30;
      const tx = cx + rTxt * Math.cos(rad), ty = cy - rTxt * Math.sin(rad);
      marks += `<text x="${tx.toFixed(1)}" y="${(ty + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1e3a8a">${deg}°</text>`;
      if (deg > 0 && deg < 180 && deg !== 90) {
        const rInTxt = R - 46;
        const ix = cx + rInTxt * Math.cos(rad), iy = cy - rInTxt * Math.sin(rad);
        marks += `<text x="${ix.toFixed(1)}" y="${(iy + 3).toFixed(1)}" text-anchor="middle" font-size="8" font-weight="700" fill="#7c3aed">${180 - deg}</text>`;
      }
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="display:block; user-select:none;">
    <path d="M ${cx - R},${cy} A ${R},${R} 0 0,1 ${cx + R},${cy} L ${cx + R},${cy + 14} L ${cx - R},${cy + 14} Z" fill="rgba(236, 253, 245, 0.76)" stroke="#047857" stroke-width="2"/>
    <path d="M ${cx - 88},${cy} A 88,88 0 0,1 ${cx + 88},${cy} Z" fill="rgba(255,255,255,0.42)" stroke="#6ee7b7" stroke-width="1.2"/>
    <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="4,3"/>
    <line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + 10}" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="4,3"/>
    <circle cx="${cx}" cy="${cy}" r="5" fill="#dc2626"/>
    ${marks}
  </svg>`;
}

function ensureGeoToolsLayer() {
  let layer = document.getElementById('geoToolsLayer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'geoToolsLayer';
    layer.className = 'geo-tools-layer';
    document.body.appendChild(layer);
  }
  let dock = document.getElementById('geoToolsDock');
  if (!dock) {
    dock = document.createElement('div');
    dock.id = 'geoToolsDock';
    dock.className = 'geo-tools-dock';
    document.body.appendChild(dock);
  }
  return { layer, dock };
}

function toggleGeoToolsDock(forceState) {
  ensureGeoToolsLayer();
  v143GeoToolsState.dockOpen = typeof forceState === 'boolean' ? forceState : !v143GeoToolsState.dockOpen;
  const dock = document.getElementById('geoToolsDock');
  if (dock) dock.classList.toggle('open', v143GeoToolsState.dockOpen);
  const btn = document.getElementById('btnGeoTools');
  if (btn) btn.classList.toggle('active-tool', v143GeoToolsState.dockOpen);
  renderGeoToolsDock();
}

function toggleGeoInstrument(kind) {
  ensureGeoToolsLayer();
  const t = v143GeoToolsState.tools[kind];
  if (!t) return;
  t.open = !t.open;
  if (t.open) t.z = ++v143GeoToolsState.topZ;
  renderGeoToolsDock();
  renderGeoInstruments();
}

function rotateGeoInstrument(kind, deltaDeg, absolute = false) {
  const t = v143GeoToolsState.tools[kind];
  if (!t) return;
  t.angle = absolute ? deltaDeg : ((t.angle + deltaDeg) % 360 + 360) % 360;
  if (t.angle > 180) t.angle -= 360;
  renderGeoInstruments();
}

function closeAllGeoInstruments() {
  Object.keys(v143GeoToolsState.tools).forEach(k => { v143GeoToolsState.tools[k].open = false; });
  renderGeoToolsDock();
  renderGeoInstruments();
}

function renderGeoToolsDock() {
  const dock = document.getElementById('geoToolsDock');
  if (!dock) return;
  const t = v143GeoToolsState.tools;
  dock.innerHTML = `
    <span style="font-size:0.78rem; font-weight:900; color:#fde047;">📐 Instruments TBI :</span>
    <button type="button" class="geo-dock-btn ${t.ruler.open ? 'is-on' : ''}" onclick="toggleGeoInstrument('ruler')">📏 Règle</button>
    <button type="button" class="geo-dock-btn ${t.setsquare.open ? 'is-on' : ''}" onclick="toggleGeoInstrument('setsquare')">📐 Équerre</button>
    <button type="button" class="geo-dock-btn ${t.protractor.open ? 'is-on' : ''}" onclick="toggleGeoInstrument('protractor')">🧭 Rapporteur</button>
    <button type="button" class="geo-dock-btn" onclick="closeAllGeoInstruments()" title="Masquer tous les instruments">🗑️ Tout ranger</button>
    <button type="button" class="geo-dock-btn" onclick="toggleGeoToolsDock(false)" title="Fermer la barre">✕</button>
  `;
}

function renderGeoInstruments() {
  const { layer } = ensureGeoToolsLayer();
  const defs = [
    { key: 'ruler',      label: '📏 Règle',      svg: buildRulerSvg() },
    { key: 'setsquare',  label: '📐 Équerre',    svg: buildSetSquareSvg() },
    { key: 'protractor', label: '🧭 Rapporteur', svg: buildProtractorSvg() }
  ];
  layer.innerHTML = defs.filter(d => v143GeoToolsState.tools[d.key].open).map(d => {
    const t = v143GeoToolsState.tools[d.key];
    return `
      <div class="geo-item" id="geoItem_${d.key}" data-geo="${d.key}" style="left:${t.x}px; top:${t.y}px; z-index:${t.z}; transform:rotate(${t.angle}deg);">
        <div class="geo-item-bar">
          <span class="geo-item-lbl">${d.label} (${Math.round(t.angle)}°)</span>
          <button type="button" class="geo-mini-btn" onclick="rotateGeoInstrument('${d.key}', -5)" title="Tourner −5°">↺5</button>
          <button type="button" class="geo-mini-btn" onclick="rotateGeoInstrument('${d.key}', -1)" title="Tourner −1°">−1°</button>
          <button type="button" class="geo-mini-btn" onclick="rotateGeoInstrument('${d.key}', 0, true)" title="Remettre à 0°">0°</button>
          <button type="button" class="geo-mini-btn" onclick="rotateGeoInstrument('${d.key}', 1)" title="Tourner +1°">+1°</button>
          <button type="button" class="geo-mini-btn" onclick="rotateGeoInstrument('${d.key}', 5)" title="Tourner +5°">↻5</button>
          <button type="button" class="geo-mini-btn geo-rot-handle" data-rot="${d.key}" title="Glisser pour faire pivoter librement">🔄</button>
          <button type="button" class="geo-mini-btn" onclick="toggleGeoInstrument('${d.key}')" title="Ranger cet instrument">✕</button>
        </div>
        <div class="geo-item-body" data-drag="${d.key}">${d.svg}</div>
      </div>`;
  }).join('');

  // Bind drag & free-rotation handles
  defs.filter(d => v143GeoToolsState.tools[d.key].open).forEach(d => {
    const el = document.getElementById(`geoItem_${d.key}`);
    if (!el) return;
    const t = v143GeoToolsState.tools[d.key];

    const dragTarget = el.querySelector(`[data-drag="${d.key}"]`);
    if (dragTarget) {
      dragTarget.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        t.z = ++v143GeoToolsState.topZ;
        el.style.zIndex = t.z;
        const startX = e.clientX, startY = e.clientY;
        const origX = t.x, origY = t.y;
        const onMove = (ev) => {
          t.x = origX + (ev.clientX - startX);
          t.y = origY + (ev.clientY - startY);
          el.style.left = t.x + 'px';
          el.style.top = t.y + 'px';
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    }

    const rotBtn = el.querySelector(`[data-rot="${d.key}"]`);
    if (rotBtn) {
      rotBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const startRad = Math.atan2(e.clientY - cy, e.clientX - cx);
        const origAngle = t.angle;
        const onMove = (ev) => {
          const curRad = Math.atan2(ev.clientY - cy, ev.clientX - cx);
          const deg = Math.round(origAngle + ((curRad - startRad) * 180) / Math.PI);
          t.angle = ((deg + 180) % 360 + 360) % 360 - 180;
          el.style.transform = `rotate(${t.angle}deg)`;
          const lbl = el.querySelector('.geo-item-lbl');
          if (lbl) lbl.textContent = `${d.label} (${Math.round(t.angle)}°)`;
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
    }
  });
}

/* ==========================================================================
 * 2. 📋 ÉCRAN « FIN DE SÉANCE & DEVOIRS POUR PRONOTE » (TBI + QR CODE)
 * ========================================================================== */
const endSessionState = {
  dueDate: '',
  chId: '',
  checks: {
    methode: true,
    exerciseur: true,
    cahier: false,
    auto: false,
    eval: false
  },
  exoNum: 'n°3 et n°4',
  customNote: '',
  qrTarget: 'exerciseur' // 'exerciseur' | 'methode' | 'portail'
};

function openEndSessionModal() {
  if (!endSessionState.chId) {
    endSessionState.chId = (typeof activeChapterId !== 'undefined' && activeChapterId)
      || (Array.isArray(CHAPTERS) && CHAPTERS[0] ? CHAPTERS[0].id : 'pythagore');
  } else if (typeof activeChapterId !== 'undefined' && activeChapterId) {
    endSessionState.chId = activeChapterId;
  }
  if (!endSessionState.dueDate) {
    const next = new Date(Date.now() + 2 * 86400000);
    endSessionState.dueDate = next.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  renderEndSessionModal();
  const m = document.getElementById('endSessionModal');
  if (m) m.classList.add('open');
}
function closeEndSessionModal() {
  const m = document.getElementById('endSessionModal');
  if (m) m.classList.remove('open');
}

function buildPronoteHomeworkText() {
  const ch = typeof getChapterById === 'function' ? getChapterById(endSessionState.chId) : null;
  const chTitle = ch ? ch.title : 'Mathématiques 4e';
  const lines = [];
  lines.push(`📌 Mathématiques 4e (${chTitle}) — Pour ${endSessionState.dueDate || 'le prochain cours'} :`);
  if (endSessionState.checks.methode) lines.push(`• Relire et apprendre la fiche méthode « ${chTitle} ».`);
  if (endSessionState.checks.exerciseur) lines.push(`• S'entraîner 10 min sur l'exerciseur en ligne (objectif : 80 % minimum) et noter le code de validation.`);
  if (endSessionState.checks.cahier) lines.push(`• Terminer sur le cahier : exercice(s) ${endSessionState.exoNum || 'du jour'}.`);
  if (endSessionState.checks.auto) lines.push(`• Réviser les automatismes de la semaine sur le Portail Élèves (Flashcards / Défi du jour).`);
  if (endSessionState.checks.eval) lines.push(`• Préparer l'évaluation du chapitre (refaire les exercices types + fiche méthode).`);
  if (endSessionState.customNote && endSessionState.customNote.trim()) {
    lines.push(`• ${endSessionState.customNote.trim()}`);
  }
  return lines.join('\n');
}

function copyEndSessionPronote() {
  const txt = buildPronoteHomeworkText();
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById('btnCopyPronoteHw');
  if (b) { b.textContent = '✓ Copié pour Pronote !'; setTimeout(() => { b.textContent = '📋 Copier pour Pronote'; }, 1800); }
}

function renderEndSessionModal() {
  const body = document.getElementById('endSessionModalBody');
  if (!body) return;
  const ch = typeof getChapterById === 'function' ? getChapterById(endSessionState.chId) : null;
  const chTitle = ch ? ch.title : 'Mathématiques 4e';
  const clsName = (typeof getActiveClass === 'function' && getActiveClass()) ? getActiveClass().name : '4e';

  const items = [];
  if (endSessionState.checks.methode) items.push(`📖 Relire et apprendre la fiche méthode <strong>« ${escapeHtml(chTitle)} »</strong>.`);
  if (endSessionState.checks.exerciseur) items.push(`🎮 S'entraîner 10 min sur l'<strong>exerciseur en ligne</strong> (objectif : 80 %) et noter son code.`);
  if (endSessionState.checks.cahier) items.push(`✏️ Terminer sur le cahier : <strong>exercice(s) ${escapeHtml(endSessionState.exoNum || 'du jour')}</strong>.`);
  if (endSessionState.checks.auto) items.push(`⚡ Réviser les <strong>automatismes</strong> sur le Portail Élèves (Défi du jour / Flashcards).`);
  if (endSessionState.checks.eval) items.push(`📝 <strong>Préparer l'évaluation</strong> sur ${escapeHtml(chTitle)} !`);
  if (endSessionState.customNote.trim()) items.push(`📌 ${escapeHtml(endSessionState.customNote.trim())}`);

  let qrUrl = 'eleves.html', qrLabel = 'Portail Élèves 4e';
  if (endSessionState.qrTarget === 'exerciseur') {
    const exObj = typeof getExerciceurForChapter === 'function' ? getExerciceurForChapter(endSessionState.chId) : null;
    if (exObj && exObj.file) { qrUrl = `${exObj.file}?from=eleves`; qrLabel = `Exerciseur : ${exObj.title || chTitle}`; }
  } else if (endSessionState.qrTarget === 'methode') {
    qrUrl = `eleves.html?tab=methodes&ch=${encodeURIComponent(endSessionState.chId)}`;
    qrLabel = `Fiche Méthode : ${chTitle}`;
  }
  let fullUrl = qrUrl;
  try { fullUrl = new URL(qrUrl, window.location.href).href; } catch (e) {}
  const qrSvg = typeof window.generateQrSvg === 'function' ? window.generateQrSvg(fullUrl, 138) : '';

  body.innerHTML = `
    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:10px 12px;">
      <div>
        <label style="font-size:0.74rem; font-weight:800; color:#475569;">📅 Pour le prochain cours</label>
        <input type="text" class="hub-input" style="width:100%;" value="${escapeHtml(endSessionState.dueDate)}" oninput="endSessionState.dueDate=this.value; renderEndSessionModal();">
      </div>
      <div>
        <label style="font-size:0.74rem; font-weight:800; color:#475569;">📚 Chapitre concerné</label>
        <select class="hub-input" style="width:100%;" onchange="endSessionState.chId=this.value; renderEndSessionModal();">
          ${(CHAPTERS || []).map(c => `<option value="${c.id}" ${c.id === endSessionState.chId ? 'selected' : ''}>${c.tag} — ${escapeHtml(c.title)}</option>`).join('')}
        </select>
      </div>
      <div>
        <label style="font-size:0.74rem; font-weight:800; color:#475569;">📱 Destination du QR Code</label>
        <select class="hub-input" style="width:100%;" onchange="endSessionState.qrTarget=this.value; renderEndSessionModal();">
          <option value="exerciseur" ${endSessionState.qrTarget === 'exerciseur' ? 'selected' : ''}>🎮 Exerciseur du chapitre</option>
          <option value="methode" ${endSessionState.qrTarget === 'methode' ? 'selected' : ''}>📖 Fiche Méthode du chapitre</option>
          <option value="portail" ${endSessionState.qrTarget === 'portail' ? 'selected' : ''}>🎓 Portail Élèves général</option>
        </select>
      </div>
    </div>

    <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; background:#ffffff; border:1.5px solid #cbd5e1; border-radius:11px; padding:8px 12px; font-size:0.82rem; font-weight:800;">
      <label style="cursor:pointer;"><input type="checkbox" ${endSessionState.checks.methode ? 'checked' : ''} onchange="endSessionState.checks.methode=this.checked; renderEndSessionModal();"> 📖 Fiche méthode</label>
      <label style="cursor:pointer;"><input type="checkbox" ${endSessionState.checks.exerciseur ? 'checked' : ''} onchange="endSessionState.checks.exerciseur=this.checked; renderEndSessionModal();"> 🎮 Exerciseur (10 min)</label>
      <label style="cursor:pointer;"><input type="checkbox" ${endSessionState.checks.cahier ? 'checked' : ''} onchange="endSessionState.checks.cahier=this.checked; renderEndSessionModal();"> ✏️ Exercice cahier :</label>
      <input type="text" class="hub-input" style="width:110px; padding:2px 6px; font-size:0.78rem;" value="${escapeHtml(endSessionState.exoNum)}" oninput="endSessionState.exoNum=this.value; renderEndSessionModal();">
      <label style="cursor:pointer;"><input type="checkbox" ${endSessionState.checks.auto ? 'checked' : ''} onchange="endSessionState.checks.auto=this.checked; renderEndSessionModal();"> ⚡ Automatismes</label>
      <label style="cursor:pointer;"><input type="checkbox" ${endSessionState.checks.eval ? 'checked' : ''} onchange="endSessionState.checks.eval=this.checked; renderEndSessionModal();"> 📝 Évaluation</label>
      <input type="text" class="hub-input" style="flex:1; min-width:170px; padding:4px 8px; font-size:0.8rem;" placeholder="+ Consigne libre (facultatif)..." value="${escapeHtml(endSessionState.customNote)}" oninput="endSessionState.customNote=this.value; renderEndSessionModal();">
    </div>

    <!-- Aperçu TBI projeté en grand -->
    <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; border-radius:18px; padding:22px 24px; display:grid; grid-template-columns:1fr auto; gap:18px; align-items:center;">
      <div style="display:flex; flex-direction:column; gap:10px;">
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <span style="background:#f59e0b; color:#0f172a; font-weight:900; font-size:0.84rem; padding:4px 12px; border-radius:999px;">📌 POUR LE PROCHAIN COURS (${escapeHtml(clsName)})</span>
          <span style="font-size:0.98rem; font-weight:800; color:#fde047;">📅 ${escapeHtml(endSessionState.dueDate)}</span>
        </div>
        <div style="font-size:1.3rem; font-weight:900; color:#ffffff;">${escapeHtml(chTitle)}</div>
        <ul style="margin:4px 0 0 0; padding-left:20px; display:flex; flex-direction:column; gap:8px; font-size:1.06rem; line-height:1.45; color:#f1f5f9;">
          ${items.length ? items.map(it => `<li>${it}</li>`).join('') : '<li>Coche au moins une consigne ci-dessus !</li>'}
        </ul>
      </div>
      ${qrSvg ? `
        <div style="background:#ffffff; color:#0f172a; border-radius:14px; padding:10px; text-align:center; max-width:170px;">
          ${qrSvg}
          <div style="font-size:0.72rem; font-weight:900; color:#1e3a8a; margin-top:4px; line-height:1.25;">${escapeHtml(qrLabel)}</div>
        </div>` : ''}
    </div>

    <div style="display:flex; justify-content:flex-end; gap:8px; flex-wrap:wrap;">
      <button type="button" class="btn btn-primary" id="btnCopyPronoteHw" style="padding:9px 18px; font-size:0.92rem;" onclick="copyEndSessionPronote()">📋 Copier pour Pronote</button>
    </div>`;
}

/* ==========================================================================
 * 3. 🐱 ATELIER « BLOCS SCRATCH DANS L'ORDRE » (10 DÉFIS DNB • TBI & ÉLÈVES)
 * ========================================================================== */
const SCRATCH_ORDER_CHALLENGES = [
  {
    id: 'scr1', title: '1. Programme de calcul : 3x + 5',
    goal: 'Ordonne les blocs pour demander un nombre x, le multiplier par 3, ajouter 5, puis dire le résultat.',
    trace: 'Test avec x = 4 → 4 × 3 = 12 → 12 + 5 = 17 → le lutin dit « 17 ».',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'sensing', text: 'demander [Choisis un nombre] et attendre' },
      { kind: 'var', text: 'mettre [x] à (réponse)' },
      { kind: 'var', text: 'mettre [x] à ((x) * (3))' },
      { kind: 'var', text: 'ajouter (5) à [x]' },
      { kind: 'looks', text: 'dire (x) pendant (2) secondes' }
    ]
  },
  {
    id: 'scr2', title: '2. Programme de calcul : (x + 4) × 2',
    goal: 'Attention à l’ordre ! On ajoute d’abord 4 au nombre choisi, PUIS on multiplie le résultat par 2.',
    trace: 'Test avec x = 5 → 5 + 4 = 9 → 9 × 2 = 18 → le lutin dit « 18 ».',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'sensing', text: 'demander [Nombre de départ ?] et attendre' },
      { kind: 'var', text: 'mettre [n] à (réponse)' },
      { kind: 'var', text: 'ajouter (4) à [n]' },
      { kind: 'var', text: 'mettre [n] à ((n) * (2))' },
      { kind: 'looks', text: 'dire (n)' }
    ]
  },
  {
    id: 'scr3', title: '3. Tracer un carré de côté 80 pas',
    goal: 'Place les blocs dans le bon ordre pour tracer un carré complet (stylo posé avant la boucle !).',
    trace: '4 répétitions de (avancer 80 + tourner 90°) = un carré fermé (4 × 90° = 360°).',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'pen', text: 'effacer tout et stylo en position d’écriture' },
      { kind: 'control', text: 'répéter (4) fois :' },
      { kind: 'motion', text: '   avancer de (80) pas' },
      { kind: 'motion', text: '   tourner ↻ de (90) degrés' },
      { kind: 'pen', text: 'relever le stylo' }
    ]
  },
  {
    id: 'scr4', title: '4. Tracer un triangle équilatéral (Piège de l’angle !)',
    goal: 'Pour tourner à l’extérieur d’un triangle équilatéral, l’angle de rotation est 180° − 60° = 120°.',
    trace: '3 répétitions de (avancer 100 + tourner 120°) = 360° → triangle équilatéral parfait.',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'motion', text: 's’orienter à (90)' },
      { kind: 'pen', text: 'stylo en position d’écriture' },
      { kind: 'control', text: 'répéter (3) fois :' },
      { kind: 'motion', text: '   avancer de (100) pas' },
      { kind: 'motion', text: '   tourner ↺ de (120) degrés' }
    ]
  },
  {
    id: 'scr5', title: '5. Tester si un nombre est positif ou négatif (Si… sinon)',
    goal: 'Ordonne la structure conditionnelle pour afficher « Positif » si x > 0, sinon « Négatif ou nul ».',
    trace: 'Si x = −7 → la condition (−7 > 0) est fausse → on passe dans « sinon » → « Négatif ou nul ».',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'sensing', text: 'demander [Entre un nombre] et attendre' },
      { kind: 'control', text: 'si <(réponse) > (0)> alors :' },
      { kind: 'looks', text: '   dire [Positif]' },
      { kind: 'control', text: 'sinon :' },
      { kind: 'looks', text: '   dire [Négatif ou nul]' }
    ]
  },
  {
    id: 'scr6', title: '6. Calculer une réduction de −20 % (Prix soldé)',
    goal: 'Demande le prix initial, multiplie par le coefficient 0,8, puis annonce le prix soldé.',
    trace: 'Test avec Prix = 50 € → 50 × 0,8 = 40 €.',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'sensing', text: 'demander [Prix avant soldes (€) ?] et attendre' },
      { kind: 'var', text: 'mettre [prix] à (réponse)' },
      { kind: 'var', text: 'mettre [prix] à ((prix) * (0.8))' },
      { kind: 'looks', text: 'dire (regrouper [Prix soldé : ] et (prix))' }
    ]
  },
  {
    id: 'scr7', title: '7. Escalier de 5 marches (Boucle Répéter)',
    goal: 'Construis un escalier qui monte vers la droite en répétant 5 fois le motif « monter puis avancer ».',
    trace: 'À chaque marche : orienter haut (0°) + avancer 20, puis orienter droite (90°) + avancer 30.',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'pen', text: 'stylo en position d’écriture' },
      { kind: 'control', text: 'répéter (5) fois :' },
      { kind: 'motion', text: '   s’orienter à (0) et avancer de (20) pas' },
      { kind: 'motion', text: '   s’orienter à (90) et avancer de (30) pas' }
    ]
  },
  {
    id: 'scr8', title: '8. Vérifier Pythagore (Triangle rectangle ?)',
    goal: 'Calcule AB² + AC² puis compare avec BC² pour dire si le triangle est rectangle en A.',
    trace: 'Avec 3, 4, 5 : somme = 9 + 16 = 25 et BC² = 25 → égalité vraie → « Rectangle ! ».',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'var', text: 'mettre [somme] à (((AB)*(AB)) + ((AC)*(AC)))' },
      { kind: 'var', text: 'mettre [hyp2] à ((BC) * (BC))' },
      { kind: 'control', text: 'si <(somme) = (hyp2)> alors :' },
      { kind: 'looks', text: '   dire [Triangle rectangle !]' },
      { kind: 'control', text: 'sinon : dire [Non rectangle]' }
    ]
  },
  {
    id: 'scr9', title: '9. Double variable : Calculer 2x² − 3',
    goal: 'Stocke x, calcule le carré (x × x), multiplie par 2, puis enlève 3.',
    trace: 'Test avec x = 5 → carré = 25 → × 2 = 50 → − 3 = 47.',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'sensing', text: 'demander [Valeur de x ?] et attendre' },
      { kind: 'var', text: 'mettre [x] à (réponse)' },
      { kind: 'var', text: 'mettre [res] à ((x) * (x))' },
      { kind: 'var', text: 'mettre [res] à (((res) * (2)) - (3))' },
      { kind: 'looks', text: 'dire (res)' }
    ]
  },
  {
    id: 'scr10', title: '10. Rosace de 6 carrés (Boucles imbriquées DNB)',
    goal: 'Pour une rosace de 6 figures identiques, on répète 6 fois : tracer 1 carré puis tourner de 60° (360° ÷ 6).',
    trace: '6 × 60° = 360° : les 6 carrés forment une rosace complète autour du centre !',
    blocks: [
      { kind: 'event', text: 'quand ⚑ est cliqué' },
      { kind: 'pen', text: 'effacer tout et stylo en position d’écriture' },
      { kind: 'control', text: 'répéter (6) fois :' },
      { kind: 'motion', text: '   [bloc] Tracer un carré de côté 60' },
      { kind: 'motion', text: '   tourner ↻ de (60) degrés' }
    ]
  }
];

const scratchOrdState = {
  idx: 0,
  order: [], // array of original block indices
  checked: false,
  ok: false,
  solvedSet: {},
  isStudent: false,
  targetId: 'scratchOrderBody',
  valCode: ''
};

function loadScratchChallenge(idx, isStu, targetId) {
  if (idx !== undefined) scratchOrdState.idx = idx;
  if (isStu !== undefined) scratchOrdState.isStudent = !!isStu;
  if (targetId) scratchOrdState.targetId = targetId;
  const ch = SCRATCH_ORDER_CHALLENGES[scratchOrdState.idx] || SCRATCH_ORDER_CHALLENGES[0];
  let arr = ch.blocks.map((_, i) => i);
  // Mélanger jusqu'à ne plus être déjà dans l'ordre exact
  for (let tries = 0; tries < 8; tries++) {
    arr = shuffle(arr);
    if (arr.some((v, i) => v !== i)) break;
  }
  scratchOrdState.order = arr;
  scratchOrdState.checked = false;
  scratchOrdState.ok = false;
  scratchOrdState.valCode = '';
  renderScratchOrderUI();
}

function openScratchOrderModal() {
  loadScratchChallenge(scratchOrdState.idx, false, 'scratchOrderBody');
  const m = document.getElementById('scratchOrderModal');
  if (m) m.classList.add('open');
}
function closeScratchOrderModal() {
  const m = document.getElementById('scratchOrderModal');
  if (m) m.classList.remove('open');
}

function moveScratchBlock(pos, dir) {
  const next = pos + dir;
  if (next < 0 || next >= scratchOrdState.order.length) return;
  [scratchOrdState.order[pos], scratchOrdState.order[next]] = [scratchOrdState.order[next], scratchOrdState.order[pos]];
  scratchOrdState.checked = false;
  scratchOrdState.ok = false;
  renderScratchOrderUI();
}

function verifyScratchOrder() {
  const ch = SCRATCH_ORDER_CHALLENGES[scratchOrdState.idx];
  const allOk = scratchOrdState.order.every((origIdx, pos) => origIdx === pos);
  scratchOrdState.checked = true;
  scratchOrdState.ok = allOk;
  if (allOk) {
    scratchOrdState.solvedSet[ch.id] = true;
    const solvedCnt = Object.keys(scratchOrdState.solvedSet).length;
    if (scratchOrdState.isStudent) {
      if (typeof saveLocalExStats === 'function') saveLocalExStats('ex_scratch_ordre', 30, 100);
      if (typeof buildAutoValidationCode === 'function') scratchOrdState.valCode = buildAutoValidationCode(solvedCnt, 10, 'SCR');
      if (typeof renderPassportBar === 'function') renderPassportBar();
      if (typeof stuGameBeep === 'function') stuGameBeep(920, 0.16);
    } else if (typeof playPickerWinner === 'function') playPickerWinner();
  } else {
    if (scratchOrdState.isStudent && typeof stuGameBeep === 'function') stuGameBeep(240, 0.12);
  }
  renderScratchOrderUI();
}

function copyScratchCode() {
  if (!scratchOrdState.valCode) return;
  const solvedCnt = Object.keys(scratchOrdState.solvedSet).length;
  const txt = `🐱 Blocs Scratch dans l'ordre (${solvedCnt}/10 défis) — Code : ${scratchOrdState.valCode}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  const b = document.getElementById('btnCopyScrCode');
  if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
}

function renderScratchOrderUI() {
  const box = document.getElementById(scratchOrdState.targetId);
  if (!box) return;
  const ch = SCRATCH_ORDER_CHALLENGES[scratchOrdState.idx] || SCRATCH_ORDER_CHALLENGES[0];
  if (!scratchOrdState.order.length) { loadScratchChallenge(scratchOrdState.idx, scratchOrdState.isStudent, scratchOrdState.targetId); return; }
  const selCls = scratchOrdState.isStudent ? 'auto-select' : 'hub-select';
  const solvedCnt = Object.keys(scratchOrdState.solvedSet).length;

  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:9px 12px;">
      <select class="${selCls}" style="flex:1; min-width:230px;" onchange="loadScratchChallenge(Number(this.value), scratchOrdState.isStudent, scratchOrdState.targetId)">
        ${SCRATCH_ORDER_CHALLENGES.map((c, i) => `<option value="${i}" ${i === scratchOrdState.idx ? 'selected' : ''}>${scratchOrdState.solvedSet[c.id] ? '✅ ' : ''}${escapeHtml(c.title)}</option>`).join('')}
      </select>
      <span class="flash-cat-pill">🏆 Réussis : ${solvedCnt} / 10</span>
    </div>

    <div style="background:#eef2ff; border:1.5px solid #c7d2fe; border-radius:11px; padding:10px 13px; font-size:0.88rem; font-weight:800; color:#1e1b4b;">
      🎯 <strong>Objectif :</strong> ${escapeHtml(ch.goal)}
    </div>

    <div style="display:flex; flex-direction:column; gap:6px;">
      ${scratchOrdState.order.map((origIdx, pos) => {
        const blk = ch.blocks[origIdx];
        const statusCls = scratchOrdState.checked ? (origIdx === pos ? 'is-ok' : 'is-err') : '';
        return `
          <div class="scr-row ${statusCls}">
            <span class="scr-step-num">${pos + 1}</span>
            <div class="scr-block scr-${blk.kind}">${escapeHtml(blk.text)}</div>
            <div style="display:flex; gap:4px; flex-shrink:0;">
              <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.8rem;" ${pos === 0 ? 'disabled' : ''} onclick="moveScratchBlock(${pos}, -1)" title="Monter ce bloc">▲</button>
              <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.8rem;" ${pos === scratchOrdState.order.length - 1 ? 'disabled' : ''} onclick="moveScratchBlock(${pos}, 1)" title="Descendre ce bloc">▼</button>
            </div>
          </div>`;
      }).join('')}
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <button type="button" class="btn btn-secondary" onclick="loadScratchChallenge(scratchOrdState.idx, scratchOrdState.isStudent, scratchOrdState.targetId)">🔀 Remélanger</button>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-success" style="padding:8px 18px; font-size:0.94rem;" onclick="verifyScratchOrder()">▶ Exécuter &amp; Vérifier</button>
        ${scratchOrdState.ok && scratchOrdState.idx < SCRATCH_ORDER_CHALLENGES.length - 1 ? `<button type="button" class="btn btn-primary" onclick="loadScratchChallenge(${scratchOrdState.idx + 1}, scratchOrdState.isStudent, scratchOrdState.targetId)">Défi suivant →</button>` : ''}
      </div>
    </div>

    ${scratchOrdState.checked ? (scratchOrdState.ok ? `
      <div style="background:#f0fdf4; border:2px solid #16a34a; border-radius:12px; padding:12px 14px; display:flex; flex-direction:column; gap:7px; color:#14532d; font-weight:800;">
        <div>🎉 BRAVO ! Script Scratch 100 % valide !</div>
        <div style="font-size:0.84rem;">🔎 <strong>Trace d'exécution :</strong> ${escapeHtml(ch.trace)}</div>
        ${scratchOrdState.valCode ? `<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:2px;"><span class="auto-code-box" style="margin:0; padding:4px 12px; font-size:0.86rem;">${escapeHtml(scratchOrdState.valCode)}</span><button type="button" class="btn btn-secondary" id="btnCopyScrCode" onclick="copyScratchCode()">📋 Copier mon code (Pronote)</button></div>` : ''}
      </div>` : `
      <div style="background:#fef2f2; border:2px solid #dc2626; border-radius:12px; padding:10px 14px; color:#991b1b; font-weight:800; font-size:0.88rem;">
        ❌ Certains blocs (encadrés en rouge) ne sont pas encore à la bonne place. Utilise ▲ / ▼ pour corriger l'ordre !
      </div>`) : ''}`;
}

/* ==========================================================================
 * 4. 🗣️ JEU ORAL « TABOO MATHS 4e » (40 CARTES • 14e JEU TBI EN ÎLOTS)
 * ========================================================================== */
const TABOO_CARDS_4E = [
  { word: 'HYPOTÉNUSE',     taboo: ['Triangle', 'Rectangle', 'Long'],           cat: 'Pythagore' },
  { word: 'RACINE CARRÉE',  taboo: ['Carré', 'Symbole', 'Nombre'],              cat: 'Pythagore' },
  { word: 'CARRÉ PARFAIT',  taboo: ['Entier', 'Multiplier', 'Lui-même'],        cat: 'Pythagore' },
  { word: 'RÉCIPROQUE',     taboo: ['Inverse', 'Prouver', 'Rectangle'],         cat: 'Pythagore / Thalès' },
  { word: 'ANGLE DROIT',    taboo: ['90', 'Équerre', 'Perpendiculaire'],        cat: 'Géométrie' },
  { word: 'OPPOSÉ',         taboo: ['Signe', 'Moins', 'Zéro'],                  cat: 'Relatifs' },
  { word: 'NOMBRE NÉGATIF', taboo: ['Moins', 'Zéro', 'Petit'],                  cat: 'Relatifs' },
  { word: 'PRODUIT',        taboo: ['Multiplication', 'Fois', 'Résultat'],      cat: 'Calcul' },
  { word: 'QUOTIENT',       taboo: ['Division', 'Fraction', 'Résultat'],        cat: 'Calcul' },
  { word: 'NUMÉRATEUR',     taboo: ['Haut', 'Fraction', 'Trait'],               cat: 'Fractions' },
  { word: 'DÉNOMINATEUR',   taboo: ['Bas', 'Fraction', 'Part'],                 cat: 'Fractions' },
  { word: 'INVERSE',        taboo: ['Fraction', 'Retourner', 'Un'],             cat: 'Fractions' },
  { word: 'IRRÉDUCTIBLE',   taboo: ['Simplifier', 'Fraction', 'Diviser'],       cat: 'Fractions' },
  { word: 'DÉVELOPPER',     taboo: ['Parenthèses', 'Distribuer', 'Produit'],    cat: 'Calcul littéral' },
  { word: 'FACTORISER',     taboo: ['Facteur', 'Parenthèses', 'Commun'],        cat: 'Calcul littéral' },
  { word: 'RÉDUIRE',        taboo: ['Simplifier', 'Court', 'Regrouper'],        cat: 'Calcul littéral' },
  { word: 'ÉQUATION',       taboo: ['Égal', 'Inconnue', 'x'],                   cat: 'Équations' },
  { word: 'SOLUTION',       taboo: ['Trouver', 'Vrai', 'Équation'],             cat: 'Équations' },
  { word: 'INCONNUE',       taboo: ['Lettre', 'x', 'Chercher'],                 cat: 'Équations' },
  { word: 'EXPOSANT',       taboo: ['Puissance', 'Haut', 'Petit'],              cat: 'Puissances' },
  { word: 'NOTATION SCIENTIFIQUE', taboo: ['Puissance', 'Dix', 'Virgule'],      cat: 'Puissances' },
  { word: 'PARALLÈLES',     taboo: ['Droites', 'Couper', 'Jamais'],             cat: 'Thalès' },
  { word: 'PROPORTIONNALITÉ', taboo: ['Tableau', 'Coefficient', 'Croix'],       cat: 'Proportionnalité' },
  { word: 'POURCENTAGE',    taboo: ['Cent', 'Soldes', 'Symbole'],               cat: 'Proportionnalité' },
  { word: 'RATIO',          taboo: ['Partage', 'Parts', 'Deux points'],         cat: 'Proportionnalité' },
  { word: 'MOYENNE',        taboo: ['Notes', 'Somme', 'Diviser'],               cat: 'Statistiques' },
  { word: 'MÉDIANE',        taboo: ['Milieu', 'Ranger', 'Moitié'],              cat: 'Statistiques' },
  { word: 'ÉTENDUE',        taboo: ['Grand', 'Petit', 'Différence'],            cat: 'Statistiques' },
  { word: 'FRÉQUENCE',      taboo: ['Effectif', 'Total', 'Pourcentage'],        cat: 'Statistiques' },
  { word: 'PROBABILITÉ',    taboo: ['Chance', 'Hasard', 'Dé'],                  cat: 'Probabilités' },
  { word: 'ÉVÉNEMENT',      taboo: ['Issue', 'Possible', 'Expérience'],         cat: 'Probabilités' },
  { word: 'PYRAMIDE',       taboo: ['Égypte', 'Sommet', 'Base'],                cat: 'Volumes' },
  { word: 'CÔNE',           taboo: ['Glace', 'Disque', 'Sommet'],               cat: 'Volumes' },
  { word: 'COSINUS',        taboo: ['Angle', 'Adjacent', 'Hypoténuse'],         cat: 'Cosinus' },
  { word: 'CÔTÉ ADJACENT',  taboo: ['Touche', 'Angle', 'Cosinus'],              cat: 'Cosinus' },
  { word: 'TRANSLATION',    taboo: ['Glisser', 'Flèche', 'Vecteur'],            cat: 'Transformations' },
  { word: 'ROTATION',       taboo: ['Tourner', 'Angle', 'Centre'],              cat: 'Transformations' },
  { word: 'NOMBRE PREMIER', taboo: ['Diviseur', 'Un', 'Lui-même'],              cat: 'Arithmétique' },
  { word: 'VITESSE MOYENNE', taboo: ['Distance', 'Temps', 'Kilomètres'],        cat: 'Grandeurs' },
  { word: 'VARIABLE',       taboo: ['Scratch', 'Boîte', 'Valeur'],              cat: 'Scratch' }
];

const tabooState = {
  deck: [],
  idx: 0,
  running: false,
  remSec: 60,
  timer: null,
  roundScore: 0,
  foulCount: 0,
  teamIdx: 0,
  awarded: false
};

function stopTabooTimer() {
  if (tabooState.timer) { clearInterval(tabooState.timer); tabooState.timer = null; }
  tabooState.running = false;
}

function initTabooTbi() {
  stopTabooTimer();
  tabooState.deck = shuffle([...TABOO_CARDS_4E]);
  tabooState.idx = 0;
  tabooState.remSec = 60;
  tabooState.roundScore = 0;
  tabooState.foulCount = 0;
  tabooState.awarded = false;
  renderTabooTbiUI();
}

function startTabooRound() {
  stopTabooTimer();
  if (!tabooState.deck.length) tabooState.deck = shuffle([...TABOO_CARDS_4E]);
  tabooState.remSec = 60;
  tabooState.roundScore = 0;
  tabooState.foulCount = 0;
  tabooState.awarded = false;
  tabooState.running = true;
  renderTabooTbiUI();
  tabooState.timer = setInterval(() => {
    tabooState.remSec--;
    const clk = document.getElementById('tabooClock');
    if (clk) clk.textContent = `${tabooState.remSec} s`;
    if (tabooState.remSec <= 0) {
      stopTabooTimer();
      if (typeof playPickerWinner === 'function') playPickerWinner();
      renderTabooTbiUI();
    }
  }, 1000);
}

function tabooAction(kind) {
  if (!tabooState.running) return;
  if (kind === 'ok') {
    tabooState.roundScore++;
    if (typeof playPickerTone === 'function') playPickerTone(840, 0.09, 0.45);
  } else if (kind === 'foul') {
    tabooState.foulCount++;
    if (typeof playPickerTone === 'function') playPickerTone(200, 0.18, 0.5);
  }
  tabooState.idx = (tabooState.idx + 1) % tabooState.deck.length;
  renderTabooTbiUI();
}

function awardTabooScoreTbi() {
  if (tabooState.awarded || tabooState.roundScore <= 0) return;
  const scores = ensureClassScores();
  while (scores.length <= tabooState.teamIdx) scores.push(0);
  addScoreToTeam(tabooState.teamIdx, tabooState.roundScore);
  tabooState.awarded = true;
  toggleScoreboard(true);
  renderTabooTbiUI();
}

function renderTabooTbiUI() {
  const container = document.getElementById('gamesContainer');
  if (!container) return;
  if (!tabooState.deck.length) { initTabooTbi(); return; }
  const card = tabooState.deck[tabooState.idx];
  const ilotOpts = Array.from({ length: 8 }, (_, i) => `<option value="${i}" ${tabooState.teamIdx === i ? 'selected' : ''}>Îlot ${i + 1}</option>`).join('');

  container.innerHTML = `
    <div class="games-wrap">
      <div class="games-bar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <select class="hub-select" onchange="tabooState.teamIdx=Number(this.value)">${ilotOpts}</select>
          <span class="flash-cat-pill">⏱️ <strong id="tabooClock">${tabooState.remSec} s</strong></span>
          <span class="flash-cat-pill" style="background:#dcfce7; color:#166534;">✅ Trouvés : ${tabooState.roundScore}</span>
          ${tabooState.foulCount ? `<span class="flash-cat-pill" style="background:#fee2e2; color:#991b1b;">🚫 Fautes : ${tabooState.foulCount}</span>` : ''}
        </div>
        <div style="display:flex; gap:7px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" onclick="startTabooRound()">${tabooState.running ? '↺ Relancer 60 s' : '▶ Lancer manche (60 s)'}</button>
          ${!tabooState.running && tabooState.roundScore > 0 ? `<button type="button" class="btn ${tabooState.awarded ? 'btn-success' : 'btn-flash'}" ${tabooState.awarded ? 'disabled' : ''} onclick="awardTabooScoreTbi()">${tabooState.awarded ? '✓ Crédité !' : `🏆 +${tabooState.roundScore} pts à Îlot ${tabooState.teamIdx + 1}`}</button>` : ''}
        </div>
      </div>

      <div style="background:var(--bg-card); border:2px solid var(--border-color); border-radius:20px; padding:24px 18px; display:flex; flex-direction:column; align-items:center; gap:16px;">
        <div style="font-size:0.86rem; font-weight:800; color:var(--text-secondary); text-align:center;">
          🗣️ Un élève tourne le dos au TBI : son îlot lui fait deviner le mot en <strong>VERT</strong> sans prononcer les 3 mots en <strong>ROUGE</strong> !
        </div>

        <div style="width:100%; max-width:440px; border:3px solid #1e3a8a; border-radius:18px; overflow:hidden; box-shadow:0 12px 28px rgba(15,23,42,0.12); background:#ffffff;">
          <div style="background:linear-gradient(135deg,#15803d,#16a34a); color:#ffffff; padding:16px 14px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:800; opacity:0.9; text-transform:uppercase; letter-spacing:0.8px;">${escapeHtml(card.cat)}</div>
            <div style="font-size:1.75rem; font-weight:900; margin-top:4px; letter-spacing:0.5px;">${tabooState.running ? escapeHtml(card.word) : '🔒 PRÊT ?'}</div>
          </div>
          <div style="padding:16px; display:flex; flex-direction:column; gap:8px; text-align:center;">
            <div style="font-size:0.74rem; font-weight:900; color:#dc2626; text-transform:uppercase;">🚫 MOTS INTERDITS :</div>
            ${tabooState.running ? card.taboo.map(w => `
              <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:10px; padding:8px; font-size:1.15rem; font-weight:900; color:#991b1b;">${escapeHtml(w)}</div>
            `).join('') : `<div style="padding:26px 10px; color:#64748b; font-weight:800;">Clique sur « ▶ Lancer manche (60 s) » quand l'élève est dos au tableau !</div>`}
          </div>
        </div>

        ${tabooState.running ? `
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-success" style="padding:11px 22px; font-size:1.02rem;" onclick="tabooAction('ok')">✅ Trouvé (+1 pt)</button>
            <button type="button" class="btn btn-secondary" style="padding:11px 18px; font-size:0.96rem; background:#fee2e2; color:#991b1b; border-color:#fca5a5;" onclick="tabooAction('foul')">🚫 Mot interdit</button>
            <button type="button" class="btn btn-secondary" style="padding:11px 18px; font-size:0.96rem;" onclick="tabooAction('skip')">⏭️ Passer</button>
          </div>` : ''}
      </div>
    </div>`;
}

/* ==========================================================================
 * 5. 📊 LABO « DIAGRAMMES & ANGLES » (22e MODULE LABO • TBI & PORTAIL ÉLÈVES)
 * ========================================================================== */
const DIAG_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#9333ea', '#0891b2'];
const DIAG_PRESETS = {
  sports: {
    name: '⚽ Sports préférés (24 élèves)',
    rows: [{ label: 'Football', val: 9 }, { label: 'Basket', val: 6 }, { label: 'Natation', val: 5 }, { label: 'Athlétisme', val: 4 }]
  },
  transports: {
    name: '🚌 Transports vers le collège (30 élèves)',
    rows: [{ label: 'Bus', val: 12 }, { label: 'Voiture', val: 9 }, { label: 'À pied', val: 6 }, { label: 'Vélo', val: 3 }]
  },
  ecrans: {
    name: '📱 Temps d’écran / jour (36 élèves)',
    rows: [{ label: '< 1 h', val: 6 }, { label: '1 h à 2 h', val: 15 }, { label: '2 h à 3 h', val: 9 }, { label: '> 3 h', val: 6 }]
  },
  notes: {
    name: '📝 Répartition notes 4e (20 élèves)',
    rows: [{ label: '0 à 8', val: 3 }, { label: '8 à 12', val: 6 }, { label: '12 à 16', val: 7 }, { label: '16 à 20', val: 4 }]
  }
};

const vlabDiagState = {
  preset: 'sports',
  rows: DIAG_PRESETS.sports.rows.map(r => ({ ...r }))
};

function loadVLabDiagPreset(key) {
  const p = DIAG_PRESETS[key] || DIAG_PRESETS.sports;
  vlabDiagState.preset = key;
  vlabDiagState.rows = p.rows.map(r => ({ ...r }));
  renderVLabDiagrammes();
}

function renderVLabDiagrammes() {
  const body = document.getElementById('visualLabBody');
  if (!body) return;
  const rows = vlabDiagState.rows;
  const total = rows.reduce((s, r) => s + Math.max(0, Number(r.val) || 0), 0);
  const maxVal = Math.max(1, ...rows.map(r => Math.max(0, Number(r.val) || 0)));

  // 1. SVG Diagramme en bâtons
  const bW = 340, bH = 220, padL = 34, padB = 34, padT = 22, padR = 14;
  const plotW = bW - padL - padR, plotH = bH - padT - padB;
  const slotW = plotW / Math.max(1, rows.length);
  const barW = Math.min(42, slotW * 0.62);
  let barsSvg = `<line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#334155" stroke-width="2"/>
                 <line x1="${padL}" y1="${padT + plotH}" x2="${bW - padR}" y2="${padT + plotH}" stroke="#334155" stroke-width="2"/>`;
  rows.forEach((r, i) => {
    const v = Math.max(0, Number(r.val) || 0);
    const h = (v / maxVal) * (plotH - 12);
    const x = padL + i * slotW + (slotW - barW) / 2;
    const y = padT + plotH - h;
    const col = DIAG_COLORS[i % DIAG_COLORS.length];
    barsSvg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${col}"/>`;
    barsSvg += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="900" fill="#0f172a">${v}</text>`;
    barsSvg += `<text x="${(x + barW / 2).toFixed(1)}" y="${(padT + plotH + 17).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#334155">${escapeHtml(r.label.slice(0, 10))}</text>`;
  });
  const barChartSvg = `<svg viewBox="0 0 ${bW} ${bH}" width="100%" style="max-width:340px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${barsSvg}</svg>`;

  // 2. SVG Diagramme circulaire (camembert)
  const cx = 115, cy = 110, R = 92;
  let curAngle = -Math.PI / 2;
  let slicesSvg = '';
  if (total > 0) {
    rows.forEach((r, i) => {
      const v = Math.max(0, Number(r.val) || 0);
      if (v <= 0) return;
      const fracA = v / total;
      const col = DIAG_COLORS[i % DIAG_COLORS.length];
      if (fracA >= 0.9999) {
        slicesSvg += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${col}" stroke="#ffffff" stroke-width="2"/>`;
      } else {
        const nextAngle = curAngle + fracA * 2 * Math.PI;
        const x1 = cx + R * Math.cos(curAngle), y1 = cy + R * Math.sin(curAngle);
        const x2 = cx + R * Math.cos(nextAngle), y2 = cy + R * Math.sin(nextAngle);
        const largeArc = fracA > 0.5 ? 1 : 0;
        slicesSvg += `<path d="M ${cx},${cy} L ${x1.toFixed(1)},${y1.toFixed(1)} A ${R},${R} 0 ${largeArc},1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${col}" stroke="#ffffff" stroke-width="2"/>`;
        const mid = (curAngle + nextAngle) / 2;
        if (fracA >= 0.07) {
          const tx = cx + (R * 0.62) * Math.cos(mid), ty = cy + (R * 0.62) * Math.sin(mid);
          slicesSvg += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#ffffff">${Math.round(fracA * 360)}°</text>`;
        }
        curAngle = nextAngle;
      }
    });
  } else {
    slicesSvg = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#e2e8f0"/>`;
  }
  const pieChartSvg = `<svg viewBox="0 0 230 220" width="100%" style="max-width:230px; height:auto; display:block; margin:0 auto;" xmlns="http://www.w3.org/2000/svg">${slicesSvg}</svg>`;

  body.innerHTML = `
    <div class="vlab-controls-bar" style="justify-content:space-between; gap:8px;">
      <div class="vlab-inputs" style="gap:6px;">
        <strong style="font-size:0.84rem;">📊 Jeu de données :</strong>
        <select class="vlab-num-in" style="width:auto; max-width:280px; text-align:left;" onchange="loadVLabDiagPreset(this.value)">
          ${Object.entries(DIAG_PRESETS).map(([k, p]) => `<option value="${k}" ${k === vlabDiagState.preset ? 'selected' : ''}>${p.name}</option>`).join('')}
        </select>
      </div>
      <div class="vlab-inputs" style="gap:6px;">
        <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.78rem;" ${rows.length >= 6 ? 'disabled' : ''} onclick="vlabDiagState.rows.push({label:'Cat. '+(vlabDiagState.rows.length+1), val:4}); renderVLabDiagrammes();">+ Catégorie</button>
        <button type="button" class="btn btn-secondary" style="padding:5px 9px; font-size:0.78rem;" ${rows.length <= 2 ? 'disabled' : ''} onclick="vlabDiagState.rows.pop(); renderVLabDiagrammes();">− Retirer</button>
      </div>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:12px; margin-bottom:10px;">
      <div class="vlab-stage" style="margin:0; gap:6px;">
        <div class="vlab-step-badge">📊 Diagramme en bâtons</div>
        ${barChartSvg}
      </div>
      <div class="vlab-stage" style="margin:0; gap:6px;">
        <div class="vlab-step-badge">🥧 Diagramme circulaire (360°)</div>
        ${pieChartSvg}
      </div>
    </div>

    <div style="overflow-x:auto;">
      <table class="tabl-grid">
        <thead>
          <tr>
            <th>Catégorie</th>
            <th>Effectif</th>
            <th>Fréquence (%)</th>
            <th>Angle = (Eff ÷ Total) × 360°</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((r, i) => {
            const v = Math.max(0, Number(r.val) || 0);
            const pct = total > 0 ? Math.round((v / total) * 1000) / 10 : 0;
            const deg = total > 0 ? Math.round((v / total) * 3600) / 10 : 0;
            const col = DIAG_COLORS[i % DIAG_COLORS.length];
            return `<tr>
              <td class="tabl-cell" style="text-align:left;"><span style="display:inline-block; width:10px; height:10px; border-radius:3px; background:${col}; margin-right:6px;"></span><input type="text" value="${escapeHtml(r.label)}" style="width:110px; border:1px solid #cbd5e1; border-radius:5px; padding:2px 5px; font-weight:800; font-size:0.82rem;" onchange="vlabDiagState.rows[${i}].label=this.value; renderVLabDiagrammes();"></td>
              <td class="tabl-cell"><input type="number" min="0" max="999" value="${v}" style="width:62px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; padding:2px; font-weight:900;" onchange="vlabDiagState.rows[${i}].val=Math.max(0,Number(this.value)||0); renderVLabDiagrammes();"></td>
              <td class="tabl-cell" style="font-weight:800; color:#1d4ed8;">${fmtFr(pct)} %</td>
              <td class="tabl-cell" style="font-weight:900; color:#15803d;">${fmtFr(deg)}°</td>
            </tr>`;
          }).join('')}
          <tr style="background:#eef2ff;">
            <td class="tabl-cell" style="font-weight:900;">TOTAL</td>
            <td class="tabl-cell" style="font-weight:900;">${total}</td>
            <td class="tabl-cell" style="font-weight:900; color:#1d4ed8;">100 %</td>
            <td class="tabl-cell" style="font-weight:900; color:#15803d;">360°</td>
          </tr>
        </tbody>
      </table>
    </div>`;
};
/* --- END js/v143_modules.js --- */
