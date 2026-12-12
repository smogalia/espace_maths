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
}
