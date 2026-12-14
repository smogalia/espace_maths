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
            return `<button type="button" class="ws-cell ${isStart ? 'is-start' : ''}" style="background:${bg};" onclick="clickStudentWsCell(${r},${c})">${ch}</button>`;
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
          return `<div style="background:${ok ? '#f0fdf4' : '#ffffff'}; border:1.5px solid ${ok ? '#16a34a' : '#cbd5e1'}; border-radius:10px; padding:7px 10px; font-size:0.81rem;">
            <div style="display:flex; justify-content:space-between; gap:6px; font-weight:900; color:${ok ? '#15803d' : '#312e81'};">
              <span>${ok ? '✅ ' + escapeHtml(p.term) : `Mot #${i + 1} (${p.word.length} lettres)${wsState.showWords ? ' : ' + p.word : ''}`}</span>
              <span style="font-size:0.72rem; color:#64748b;">🇬🇧 ${escapeHtml(p.en)}</span>
            </div>
            <div style="color:#334155; font-weight:600; margin-top:2px;">${escapeHtml(p.def)}</div>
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
}
