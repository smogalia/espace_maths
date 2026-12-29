/* ==========================================================================
 * 🎓 BILAN DES 6 COMPÉTENCES DU SOCLE CYCLE 4 & ÉCHELLE LSU — v247 / v248
 * Partagé entre eleves.html (Portail Élèves) et index.html (Cloud Prof)
 *   • Chercher • Modéliser • Représenter • Raisonner • Calculer • Communiquer
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const SOCLE_META = [
    { id: 'chercher',    label: 'Chercher',    icon: '🔍', color: '#2563eb', desc: 'Tâches complexes, énigmes, essais et démarche d’investigation.' },
    { id: 'modeliser',   label: 'Modéliser',   icon: '🧩', color: '#7c3aed', desc: 'Traduire un problème (équations, barres, tableur, proportionnalité).' },
    { id: 'representer', label: 'Représenter', icon: '📐', color: '#059669', desc: 'Figures géométriques, codages, repères, graphiques et solides 3D.' },
    { id: 'raisonner',   label: 'Raisonner',   icon: '🧠', color: '#d97706', desc: 'Démonstrations (Pythagore, Thalès), réciproques et esprit critique.' },
    { id: 'calculer',    label: 'Calculer',    icon: '⚡', color: '#dc2626', desc: 'Ceintures de calcul, relatifs, fractions, puissances et littéral.' },
    { id: 'communiquer', label: 'Communiquer', icon: '🎙️', color: '#0891b2', desc: 'Rédaction guidée, explication à l’oral, vocabulaire et DNL.' }
  ];

  function scoreToLsu(pct) {
    const p = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    if (p >= 85) return { code: 4, short: 'TBM', label: 'Très bonne maîtrise', color: '#15803d', bg: '#dcfce7', border: '#22c55e', emoji: '🏆' };
    if (p >= 60) return { code: 3, short: 'MS',  label: 'Maîtrise satisfaisante', color: '#047857', bg: '#ecfdf5', border: '#34d399', emoji: '🟢' };
    if (p >= 35) return { code: 2, short: 'MF',  label: 'Maîtrise fragile', color: '#b45309', bg: '#fffbeb', border: '#f59e0b', emoji: '🟠' };
    return { code: 1, short: 'MI', label: 'Maîtrise insuffisante', color: '#b91c1c', bg: '#fef2f2', border: '#f87171', emoji: '🔴' };
  }

  function _readLocalStateForSocle() {
    const keys = {};
    const ex = {};
    try {
      [
        'ph_maths4e_belts_v1', 'ph_maths4e_boss_v1', 'ph_maths4e_padlock_v1',
        'ph_maths4e_student_objectifs_v1', 'ph_maths4e_fc_mastery_v1',
        'ph_maths4e_daily_streak_v1', 'ph_maths4e_mini_rounds_v1',
        'ph_maths4e_enigmes_v1', 'ph_maths4e_games_ai_v1',
        'ph_maths4e_flash_evals_v1', 'ph_maths4e_diag_counts_v1'
      ].forEach(k => {
        const raw = localStorage.getItem(k);
        if (raw) { try { keys[k] = JSON.parse(raw); } catch (e) {} }
      });
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('paul_hermann_exerciceur_v1_') && !k.endsWith('dysMode') && !k.endsWith('ttsSlow')) {
          try { ex[k.slice('paul_hermann_exerciceur_v1_'.length)] = JSON.parse(localStorage.getItem(k)); } catch (e) {}
        }
      }
    } catch (e) {}
    return { keys, ex };
  }

  function _avgBest(exMap, ids) {
    let sum = 0, cnt = 0;
    ids.forEach(id => {
      const r = exMap && exMap[id];
      if (r && (Number(r.xp) > 0 || Number(r.bestScore) > 0)) {
        sum += Math.max(0, Math.min(100, Number(r.bestScore) || 50));
        cnt++;
      }
    });
    return { avg: cnt ? (sum / cnt) : 0, cnt };
  }

  function computeSocle6FromState(stateObj) {
    const st = (stateObj && typeof stateObj === 'object') ? stateObj : _readLocalStateForSocle();
    const keys = st.keys || {};
    const ex = st.ex || {};

    const beltsN = Object.keys(keys.ph_maths4e_belts_v1 || {}).length;
    const bossBeaten = Object.keys((keys.ph_maths4e_boss_v1 && keys.ph_maths4e_boss_v1.beaten) || {}).length;
    const padN = Object.keys((keys.ph_maths4e_padlock_v1 && keys.ph_maths4e_padlock_v1.solved) || {}).length;
    const enigmesN = Object.keys(keys.ph_maths4e_enigmes_v1 || {}).length;
    const objMap = keys.ph_maths4e_student_objectifs_v1 || {};
    const objAcquis = Object.values(objMap).filter(v => Number(v) === 2).length;
    const objRevoir = Object.values(objMap).filter(v => Number(v) === 1).length;
    const objRatio = (objAcquis + objRevoir) > 0 ? Math.min(100, Math.round(((objAcquis + objRevoir * 0.45) / Math.max(12, objAcquis + objRevoir)) * 100)) : 0;
    const fcMastered = Object.values(keys.ph_maths4e_fc_mastery_v1 || {}).filter(v => Number(v) >= 3).length;
    const miniRounds = Number((keys.ph_maths4e_mini_rounds_v1 && keys.ph_maths4e_mini_rounds_v1.total) || 0);
    const aiWins = Number((keys.ph_maths4e_games_ai_v1 && keys.ph_maths4e_games_ai_v1.wins) || 0);

    const calcEx = _avgBest(ex, ['ex_relatifs_prog', 'ex_fractions', 'ex_puissances', 'ex_calcul_litteral', 'ex_arithmetique', 'ex_vitesse_ch13', 'ex_volumes_ch10', 'ex_stats_ch08', 'ex_arithmetique_ch14', 'ex_puissances_ch06', 'ex_cosinus_ch11', 'ex_relatifs_ch03', 'ex_litteral_ch05', 'ex_prop_ch01']);
    const modEx  = _avgBest(ex, ['ex_proportionnalite', 'ex_calcul_litteral', 'ex_fonctions_scratch_barres', 'ex_tableur_brevet', 'ex_decortiquer', 'ex_barres_ch19', 'ex_fonctions_ch16', 'ex_vitesse_ch13', 'ex_probas_ch09', 'ex_prop_ch01', 'ex_litteral_ch05', 'ex_passerelle_dnb', 'ex_tache_complexe']);
    const repEx  = _avgBest(ex, ['ex_geometrie_plane', 'ex_espace_volumes', 'ex_thales_cosinus', 'ex_stats_probas', 'ex_codages_geo', 'ex_reperage_geo', 'ex_fonctions_ch16', 'ex_cercle_ch17', 'ex_scratch_tortue', 'ex_triangles_ch15', 'ex_probas_ch09', 'ex_volumes_ch10', 'ex_stats_ch08', 'ex_arithmetique_ch14']);
    const raiEx  = _avgBest(ex, ['ex_pythagore', 'ex_thales_cosinus', 'ex_geometrie_plane', 'ex_trouve_erreur', 'ex_codages_geo', 'ex_mini_brevet', 'ex_cercle_ch17', 'ex_triangles_ch15', 'ex_cosinus_ch11', 'ex_pythagore_ch02', 'ex_thales_ch07', 'ex_passerelle_dnb']);
    const comEx  = _avgBest(ex, ['ex_redaction_guidee', 'ex_oral_maths', 'ex_dnl_en', 'ex_flashcards_3d', 'ex_motus_maths', 'ex_studio_dnl', 'ex_formules_4e']);
    const cheEx  = _avgBest(ex, ['ex_arithmetique', 'ex_taches_complexes', 'ex_stats_probas', 'ex_decortiquer', 'ex_mini_brevet', 'ex_escape_fournaise', 'ex_escape_mafate', 'ex_passerelle_dnb', 'ex_prepare_ds', 'ex_prepare_ds_repair', 'ex_auto_revenge', 'ex_capsule_tuto', 'ex_ds_blanc_hybride', 'ex_tache_complexe', 'ex_devoir_commun_50', 'ex_probas_ch09', 'ex_volumes_ch10', 'ex_stats_ch08', 'ex_cosinus_ch11', 'ex_pythagore_ch02', 'ex_thales_ch07', 'ex_geo_const']);

    const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));

    // 1. Calculer
    const pCalc = clamp(
      Math.min(50, beltsN * 6.5) +
      (calcEx.cnt ? (calcEx.avg * 0.42) : 0) +
      Math.min(12, miniRounds * 2)
    );
    // 2. Chercher
    const pCher = clamp(
      Math.min(30, (padN + enigmesN) * 7) +
      Math.min(28, bossBeaten * 3.5) +
      (cheEx.cnt ? (cheEx.avg * 0.35) : 0) +
      Math.min(12, aiWins * 2.5)
    );
    // 3. Modéliser
    const pMod = clamp(
      (modEx.cnt ? (modEx.avg * 0.58) : 0) +
      Math.min(24, modEx.cnt * 7) +
      Math.min(18, objRatio * 0.25)
    );
    // 4. Représenter
    const pRep = clamp(
      (repEx.cnt ? (repEx.avg * 0.58) : 0) +
      Math.min(24, repEx.cnt * 7) +
      Math.min(18, objRatio * 0.25)
    );
    // 5. Raisonner
    const pRai = clamp(
      (raiEx.cnt ? (raiEx.avg * 0.52) : 0) +
      Math.min(26, bossBeaten * 3.5) +
      Math.min(22, (ex.ex_redaction_guidee ? 14 : 0) + (ex.ex_codages_geo ? 10 : 0) + (objRatio * 0.15))
    );
    // 6. Communiquer
    const pCom = clamp(
      (comEx.cnt ? (comEx.avg * 0.48) : 0) +
      Math.min(28, fcMastered * 1.4) +
      Math.min(24, (ex.ex_redaction_guidee ? 16 : 0) + (ex.ex_oral_maths ? 14 : 0) + (ex.ex_dnl_en ? 10 : 0))
    );

    const scoresById = {
      chercher: pCher,
      modeliser: pMod,
      representer: pRep,
      raisonner: pRai,
      calculer: pCalc,
      communiquer: pCom
    };

    return SOCLE_META.map(m => {
      const pct = scoresById[m.id] || 0;
      return { ...m, pct, lsu: scoreToLsu(pct) };
    });
  }

  function buildSocle6RadarSvg(items) {
    const list = Array.isArray(items) && items.length === 6 ? items : computeSocle6FromState();
    const cx = 150, cy = 138, R = 86;
    const pt = (idx, ratio) => {
      const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / 6;
      return [cx + R * ratio * Math.cos(ang), cy + R * ratio * Math.sin(ang)];
    };
    const hexPath = (r) => Array.from({ length: 6 }, (_, i) => pt(i, r).map(v => v.toFixed(1)).join(',')).join(' ');
    const dataPoly = list.map((it, i) => pt(i, Math.max(0.08, it.pct / 100)).map(v => v.toFixed(1)).join(',')).join(' ');

    return `
      <svg viewBox="0 0 300 276" style="width:100%; max-width:295px; height:auto; display:block; margin:0 auto;" role="img" aria-label="Radar des 6 compétences mathématiques">
        ${[0.25, 0.5, 0.75, 1].map(r => `<polygon points="${hexPath(r)}" fill="none" stroke="#cbd5e1" stroke-width="${r === 1 ? 1.6 : 1}"/>`).join('')}
        ${list.map((_, i) => {
          const [x, y] = pt(i, 1);
          return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#cbd5e1" stroke-width="1"/>`;
        }).join('')}
        <polygon points="${dataPoly}" fill="rgba(79,70,229,0.24)" stroke="#4f46e5" stroke-width="2.6"/>
        ${list.map((it, i) => {
          const [px, py] = pt(i, Math.max(0.08, it.pct / 100));
          const [lx, ly] = pt(i, 1.24);
          return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.5" fill="${it.color}" stroke="#ffffff" stroke-width="1.6"/>
            <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="900" fill="#1e293b">${it.icon} ${it.label}</text>`;
        }).join('')}
      </svg>`;
  }

  function renderSocle6WidgetHtml(stateObj, opts) {
    const items = computeSocle6FromState(stateObj);
    const compact = !!(opts && opts.compact);
    if (compact) {
      return `
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(128px, 1fr)); gap:6px;">
          ${items.map(it => `
            <div style="background:${it.lsu.bg}; border:1.3px solid ${it.lsu.border}; border-radius:9px; padding:6px 8px; text-align:center;" title="${esc(it.desc)}">
              <div style="font-size:0.72rem; font-weight:900; color:#1e293b;">${it.icon} ${esc(it.label)}</div>
              <div style="font-size:0.86rem; font-weight:900; color:${it.lsu.color}; margin-top:2px;">${it.lsu.emoji} ${it.lsu.short} (${it.pct}%)</div>
            </div>`).join('')}
        </div>`;
    }
    return `
      <div class="radar-layout">
        <div>${buildSocle6RadarSvg(items)}</div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${items.map(it => `
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:0.82rem; font-weight:800; color:#1e293b;">
                <span>${it.icon} ${esc(it.label)}</span>
                <span style="font-size:0.73rem; font-weight:900; background:${it.lsu.bg}; color:${it.lsu.color}; border:1px solid ${it.lsu.border}; padding:1px 8px; border-radius:999px;">${it.lsu.emoji} ${it.lsu.label} (${it.pct} %)</span>
              </div>
              <div style="height:7px; background:#e2e8f0; border-radius:999px; overflow:hidden; margin-top:3px;">
                <div style="height:100%; width:${it.pct}%; background:${it.color};"></div>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  window.PH_SOCLE6 = {
    META: SOCLE_META,
    scoreToLsu,
    compute: computeSocle6FromState,
    buildRadarSvg: buildSocle6RadarSvg,
    renderWidgetHtml: renderSocle6WidgetHtml
  };
})();
