/* ==========================================================================
 * MODULES PÉDAGOGIQUES v156 (IIFE ISOLÉE) — Collège Paul Hermann (4e)
 * Partagé entre index.html (TBI) et eleves.html (Portail Élèves)
 *   1. 🏆 Coupe des Îlots (TBI — scores persistants par classe + podium)
 *   2. 🧩 Atelier « Tâche Complexe Guidée » (6 missions 4 étapes + PH-TCX)
 *   3. 📊 Radar « Groupes de Besoin » (Analyse lots Pronote → 3 groupes)
 *   4. ✍️ Créateur « Énoncé Express TBI / PDF » (clavier maths + projection)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  function getActiveClsId() {
    if (typeof appState !== 'undefined' && appState && appState.activeClassId) return appState.activeClassId;
    return '4eA';
  }
  function getActiveClsName() {
    if (typeof getActiveClass === 'function' && getActiveClass()) return getActiveClass().name || getActiveClsId();
    return getActiveClsId();
  }

  /* ========================================================================
   * 1. 🏆 COUPE DES ÎLOTS (TBI — SCORE PERSISTANT PAR CLASSE + PODIUM)
   * ======================================================================== */
  const CUP_KEY = 'ph_maths4e_cup_islands_v1';
  const TEAM_COLORS = ['#2563eb', '#16a34a', '#ea580c', '#7c3aed', '#db2777', '#0891b2', '#ca8a04', '#dc2626'];

  function loadCupAll() {
    try { return JSON.parse(localStorage.getItem(CUP_KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveCupAll(obj) {
    try { localStorage.setItem(CUP_KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function getCupForClass(clsId) {
    const all = loadCupAll();
    if (!all[clsId] || !Array.isArray(all[clsId].teams) || !all[clsId].teams.length) {
      all[clsId] = {
        period: 'Coupe de la Semaine',
        teams: [
          { name: 'Îlot 1', pts: 0 },
          { name: 'Îlot 2', pts: 0 },
          { name: 'Îlot 3', pts: 0 },
          { name: 'Îlot 4', pts: 0 },
          { name: 'Îlot 5', pts: 0 },
          { name: 'Îlot 6', pts: 0 }
        ]
      };
      saveCupAll(all);
    }
    return all[clsId];
  }

  let cupCelebrateFlag = false;

  function openCupIslandsModal() {
    cupCelebrateFlag = false;
    renderCupIslandsModal();
    const m = document.getElementById('cupIslandsModal');
    if (m) m.classList.add('open');
  }
  function closeCupIslandsModal() {
    const m = document.getElementById('cupIslandsModal');
    if (m) m.classList.remove('open');
  }

  function cupAddPoints(teamIdx, delta) {
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    if (!data.teams[teamIdx]) return;
    data.teams[teamIdx].pts = Math.max(0, (Number(data.teams[teamIdx].pts) || 0) + delta);
    all[clsId] = data;
    saveCupAll(all);
    if (delta > 0 && typeof window.playPickerTone === 'function') {
      window.playPickerTone(delta >= 5 ? 880 : 660, 0.1, 0.4);
    }
    renderCupIslandsModal();
  }

  function cupRenameTeam(teamIdx, newName) {
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    if (!data.teams[teamIdx]) return;
    data.teams[teamIdx].name = String(newName || '').trim() || `Îlot ${teamIdx + 1}`;
    all[clsId] = data;
    saveCupAll(all);
  }

  function cupSetPeriod(val) {
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    data.period = String(val || 'Coupe de la Semaine');
    all[clsId] = data;
    saveCupAll(all);
  }

  function cupChangeTeamCount(delta) {
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    if (delta > 0 && data.teams.length < 8) {
      data.teams.push({ name: `Îlot ${data.teams.length + 1}`, pts: 0 });
    } else if (delta < 0 && data.teams.length > 2) {
      data.teams.pop();
    }
    all[clsId] = data;
    saveCupAll(all);
    renderCupIslandsModal();
  }

  function cupResetScores() {
    if (!confirm(`Remettre à zéro tous les scores de la Coupe des Îlots pour ${getActiveClsName()} ?`)) return;
    const clsId = getActiveClsId();
    const all = loadCupAll();
    const data = getCupForClass(clsId);
    data.teams.forEach(t => { t.pts = 0; });
    all[clsId] = data;
    saveCupAll(all);
    cupCelebrateFlag = false;
    renderCupIslandsModal();
  }

  function cupCelebrate() {
    cupCelebrateFlag = true;
    if (typeof window.playPickerTone === 'function') {
      window.playPickerTone(523, 0.12, 0.45);
      setTimeout(() => window.playPickerTone(659, 0.12, 0.45), 130);
      setTimeout(() => window.playPickerTone(784, 0.25, 0.5), 260);
    }
    renderCupIslandsModal();
  }

  function renderCupIslandsModal() {
    const body = document.getElementById('cupIslandsModalBody');
    if (!body) return;
    const clsId = getActiveClsId();
    const clsName = getActiveClsName();
    const data = getCupForClass(clsId);

    const ranked = data.teams.map((t, i) => ({ ...t, origIdx: i, color: TEAM_COLORS[i % TEAM_COLORS.length] }))
      .sort((a, b) => b.pts - a.pts);
    const maxPts = Math.max(10, ranked[0] ? ranked[0].pts : 10);
    const p1 = ranked[0], p2 = ranked[1], p3 = ranked[2];

    const podiumOrder = [
      p2 ? { medal: '🥈', rank: '2e', h: 92, bg: 'linear-gradient(180deg,#94a3b8,#64748b)', team: p2 } : null,
      p1 ? { medal: '🥇', rank: '1er', h: 126, bg: 'linear-gradient(180deg,#f59e0b,#d97706)', team: p1 } : null,
      p3 ? { medal: '🥉', rank: '3e', h: 70, bg: 'linear-gradient(180deg,#b45309,#92400e)', team: p3 } : null
    ].filter(Boolean);

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:12px; padding:8px 12px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="font-weight:900; font-size:0.9rem;">🏫 ${esc(clsName)}</span>
          <input type="text" class="hub-input" style="padding:4px 9px; font-size:0.84rem; width:210px;" value="${esc(data.period)}" oninput="cupSetPeriod(this.value)" title="Période (ex: Semaine 12, Décembre)">
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="cupChangeTeamCount(-1)">− Îlot</button>
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="cupChangeTeamCount(1)">+ Îlot</button>
          <button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.82rem; background:#d97706; border-color:#d97706;" onclick="cupCelebrate()">🎉 Podium</button>
          <button type="button" class="btn btn-danger" style="padding:5px 10px; font-size:0.8rem;" onclick="cupResetScores()">↺ Zéro</button>
        </div>
      </div>

      <div style="background:linear-gradient(135deg,#0f172a,#1e293b); color:#ffffff; border-radius:16px; padding:16px 18px 10px 18px; text-align:center;">
        <div style="font-size:0.82rem; font-weight:900; color:#fde047; text-transform:uppercase; letter-spacing:0.6px; margin-bottom:10px;">
          ${cupCelebrateFlag && p1 && p1.pts > 0 ? `🎊 VICTOIRE DE ${esc(p1.name.toUpperCase())} (${p1.pts} PTS) ! 🎊` : `🏆 PODIUM EN DIRECT — ${esc(data.period)}`}
        </div>
        <div style="display:flex; justify-content:center; align-items:flex-end; gap:14px; min-height:155px;">
          ${podiumOrder.map(s => `
            <div style="display:flex; flex-direction:column; align-items:center; width:150px;">
              <div style="font-size:1.45rem; ${cupCelebrateFlag && s.rank === '1er' ? 'transform:scale(1.25); transition:transform 0.3s;' : ''}">${s.medal}</div>
              <div style="font-weight:900; font-size:0.95rem; margin-bottom:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:145px;">${esc(s.team.name)}</div>
              <div style="width:100%; height:${s.h}px; background:${s.bg}; border-radius:12px 12px 0 0; display:flex; flex-direction:column; justify-content:center; align-items:center; box-shadow:0 8px 20px rgba(0,0,0,0.3);">
                <div style="font-size:1.55rem; font-weight:900; color:#ffffff;">${s.team.pts}</div>
                <div style="font-size:0.72rem; font-weight:800; opacity:0.9;">points</div>
              </div>
            </div>`).join('')}
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:9px;">
        ${data.teams.map((t, i) => {
          const col = TEAM_COLORS[i % TEAM_COLORS.length];
          const pct = Math.min(100, Math.round((t.pts / maxPts) * 100));
          return `
            <div style="background:var(--bg-subtle); border:2px solid ${col}; border-radius:13px; padding:10px 12px; display:flex; flex-direction:column; gap:7px;">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <input type="text" value="${esc(t.name)}" onchange="cupRenameTeam(${i}, this.value)" style="font-weight:900; font-size:0.94rem; border:1px solid transparent; background:transparent; color:var(--text-main); width:145px; font-family:inherit; padding:2px 4px; border-radius:6px;" title="Clique pour renommer l’îlot">
                <span style="font-size:1.25rem; font-weight:900; color:${col};">${t.pts} pts</span>
              </div>
              <div style="height:7px; background:rgba(148,163,184,0.25); border-radius:999px; overflow:hidden;">
                <div style="height:100%; width:${pct}%; background:${col}; border-radius:999px; transition:width 0.25s;"></div>
              </div>
              <div style="display:flex; gap:5px; justify-content:space-between;">
                <button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.8rem;" onclick="cupAddPoints(${i}, -1)">−1</button>
                <button type="button" class="btn btn-success" style="padding:4px 11px; font-size:0.82rem; flex:1;" onclick="cupAddPoints(${i}, 1)">+1</button>
                <button type="button" class="btn btn-primary" style="padding:4px 11px; font-size:0.82rem; flex:1;" onclick="cupAddPoints(${i}, 2)">+2</button>
                <button type="button" class="btn btn-primary" style="padding:4px 11px; font-size:0.82rem; background:#d97706; border-color:#d97706; flex:1;" onclick="cupAddPoints(${i}, 5)">+5 ⭐</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  /* ========================================================================
   * 2. 🧩 ATELIER « TÂCHE COMPLEXE GUIDÉE » (PORTAIL ÉLÈVES — 4 ÉTAPES + PH-TCX)
   * ======================================================================== */
  const TCX_BANK_4E = [
    {
      id: 'tcx_echelle',
      title: '🪜 L’échelle du peintre',
      theme: 'Théorème de Pythagore',
      statement: 'Léo pose une échelle de <strong>5 m</strong> contre un mur vertical (perpendiculaire au sol horizontal). Le pied de l’échelle est placé à <strong>3 m</strong> du mur. Il doit atteindre une fenêtre située à <strong>4,2 m</strong> de hauteur. Son échelle est-elle assez longue ?',
      step1: {
        q: 'Étape 1 — Quelles sont les deux longueurs connues du triangle rectangle ?',
        opts: ['Hypoténuse = 5 m et côté au sol = 3 m', 'Deux côtés de l’angle droit : 5 m et 3 m', 'Hypoténuse = 4,2 m et côté = 3 m'],
        ok: 0,
        fb: 'L’échelle (5 m) est penchée en face de l’angle droit : c’est l’hypoténuse ! La distance au mur (3 m) est un côté de l’angle droit.'
      },
      step2: {
        q: 'Étape 2 — Quel calcul permet de trouver la hauteur h atteinte par l’échelle ?',
        opts: ['h² = 5² + 3²', 'h² = 5² − 3²', 'h = 5 − 3'],
        ok: 1,
        fb: 'On cherche un côté de l’angle droit, donc on SOUSTRAIT : h² = 5² − 3².'
      },
      step3: {
        q: 'Étape 3 — Calcule la hauteur exacte h atteinte par l’échelle (en mètres) :',
        hint: '5² − 3² = 25 − 9 = 16, puis prends √16.',
        ans: 4,
        tol: 0.05,
        unit: 'm'
      },
      step4: {
        q: 'Étape 4 — Conclus : l’échelle atteint-elle la fenêtre à 4,2 m ?',
        opts: ['Non, car 4 m < 4,2 m : il manque 20 cm.', 'Oui, car 4 m > 4,2 m.', 'On ne peut pas savoir.'],
        ok: 0,
        fb: 'Exact ! 4 m < 4,2 m : l’échelle est trop courte de 0,2 m (20 cm).'
      }
    },
    {
      id: 'tcx_soldes',
      title: '👟 Double démarque sur des baskets',
      theme: 'Pourcentages',
      statement: 'Une paire de baskets coûte <strong>120 €</strong>. Pendant les soldes, elle bénéficie d’une réduction de <strong>20 %</strong>, puis d’une deuxième remise supplémentaire de <strong>10 %</strong> sur le prix déjà soldé. Yasmine a un billet de <strong>90 €</strong>. Peut-elle les acheter ?',
      step1: {
        q: 'Étape 1 — La remise totale est-elle de 30 % ?',
        opts: ['Oui, 20 % + 10 % = 30 %', 'Non, la 2e remise s’applique sur le prix déjà baissé', 'Non, les deux remises s’annulent'],
        ok: 1,
        fb: 'Piège évité ! Les pourcentages successifs ne s’additionnent pas : on applique les baisses l’une après l’autre.'
      },
      step2: {
        q: 'Étape 2 — Par quels nombres faut-il multiplier 120 € successivement ?',
        opts: ['× 0,20 puis × 0,10', '× 0,80 puis × 0,90', '× 1,20 puis × 1,10'],
        ok: 1,
        fb: 'Baisser de 20 % → × 0,80. Baisser de 10 % → × 0,90.'
      },
      step3: {
        q: 'Étape 3 — Calcule le prix final des baskets (en €) :',
        hint: '120 × 0,80 = 96 €, puis 96 × 0,90 = ?',
        ans: 86.4,
        tol: 0.05,
        unit: '€'
      },
      step4: {
        q: 'Étape 4 — Yasmine peut-elle acheter les baskets avec son billet de 90 € ?',
        opts: ['Oui, et il lui restera 3,60 €.', 'Non, il lui manque 3,60 €.', 'Oui, pile 90 €.'],
        ok: 0,
        fb: 'Bravo ! 86,40 € < 90 €, il lui reste 90 − 86,40 = 3,60 €.'
      }
    },
    {
      id: 'tcx_piscine',
      title: '🏊 Remplissage de la piscine',
      theme: 'Volumes & Proportionnalité',
      statement: 'Une piscine rectangulaire mesure <strong>5 m</strong> de long, <strong>4 m</strong> de large et on la remplit sur une hauteur de <strong>1,5 m</strong>. Le tuyau d’arrosage a un débit de <strong>2 m³ par heure</strong>. Combien d’heures faut-il pour la remplir ?',
      step1: {
        q: 'Étape 1 — Quelle forme géométrique correspond au volume d’eau ?',
        opts: ['Un cylindre', 'Un pavé droit (parallélépipède rectangle)', 'Une pyramide'],
        ok: 1,
        fb: 'Une piscine rectangulaire correspond à un pavé droit : V = Longueur × largeur × hauteur.'
      },
      step2: {
        q: 'Étape 2 — Quel est le volume total d’eau à verser ?',
        opts: ['5 + 4 + 1,5 = 10,5 m³', '5 × 4 × 1,5 = 30 m³', '5 × 4 = 20 m³'],
        ok: 1,
        fb: 'V = 5 × 4 × 1,5 = 20 × 1,5 = 30 m³.'
      },
      step3: {
        q: 'Étape 3 — Avec un débit de 2 m³ par heure, combien d’heures faut-il pour remplir les 30 m³ ?',
        hint: 'Divise le volume total (30 m³) par le débit horaire (2 m³/h).',
        ans: 15,
        tol: 0.05,
        unit: 'h'
      },
      step4: {
        q: 'Étape 4 — Si on lance le remplissage à 8 h 00, à quelle heure la piscine sera-t-elle prête ?',
        opts: ['À 23 h 00', 'À 18 h 00', 'À 20 h 00'],
        ok: 0,
        fb: '8 h + 15 h = 23 h 00. Démarche complète !'
      }
    },
    {
      id: 'tcx_trajet',
      title: '🚗 Trajet Saint-Pierre → Saint-Denis',
      theme: 'Grandeurs composées (Vitesse)',
      statement: 'Une voiture parcourt <strong>90 km</strong> à la vitesse moyenne de <strong>72 km/h</strong>. Elle part à <strong>8 h 30</strong> pour un rendez-vous à <strong>10 h 00</strong>. Arrivera-t-elle à l’heure ?',
      step1: {
        q: 'Étape 1 — Quelle grandeur doit-on calculer en premier ?',
        opts: ['La distance parcourue', 'La durée du trajet t', 'La vitesse moyenne v'],
        ok: 1,
        fb: 'On connaît d = 90 km et v = 72 km/h : il faut calculer la durée t.'
      },
      step2: {
        q: 'Étape 2 — Quelle formule donne la durée t ?',
        opts: ['t = d ÷ v = 90 ÷ 72', 't = d × v = 90 × 72', 't = v ÷ d = 72 ÷ 90'],
        ok: 0,
        fb: 'Durée = Distance ÷ Vitesse → t = 90 ÷ 72.'
      },
      step3: {
        q: 'Étape 3 — Calcule la durée décimale t = 90 ÷ 72 (en heures) :',
        hint: '90 ÷ 72 = 5 ÷ 4 = ?',
        ans: 1.25,
        tol: 0.02,
        unit: 'h'
      },
      step4: {
        q: 'Étape 4 — 1,25 h = 1 h 15 min. En partant à 8 h 30, arrive-t-elle avant 10 h 00 ?',
        opts: ['Oui, elle arrive à 9 h 45 (15 min d’avance).', 'Non, elle arrive à 9 h 55.', 'Non, elle arrive à 10 h 05.'],
        ok: 0,
        fb: 'Parfait ! 0,25 h = 15 min, donc 8 h 30 + 1 h 15 = 9 h 45.'
      }
    },
    {
      id: 'tcx_crepes',
      title: '🥞 Crêpes pour toute la classe',
      theme: 'Proportionnalité',
      statement: 'Une recette pour <strong>8 personnes</strong> nécessite <strong>240 g de farine</strong>. Tu veux préparer des crêpes pour les <strong>28 élèves</strong> de ta classe de 4<sup>e</sup>. Tu disposes d’un paquet neuf de <strong>1 kg</strong> de farine. En auras-tu assez ?',
      step1: {
        q: 'Étape 1 — Combien de grammes contient un paquet de 1 kg ?',
        opts: ['100 g', '1 000 g', '10 000 g'],
        ok: 1,
        fb: '1 kg = 1 000 g. Toujours mettre dans la même unité !'
      },
      step2: {
        q: 'Étape 2 — Quel calcul donne la masse de farine pour 28 élèves ?',
        opts: ['(240 × 28) ÷ 8', '(240 × 8) ÷ 28', '240 + 20'],
        ok: 0,
        fb: 'Produit en croix (ou passage à l’unité : 240 ÷ 8 = 30 g par élève, puis × 28).'
      },
      step3: {
        q: 'Étape 3 — Calcule la masse totale de farine nécessaire (en grammes) :',
        hint: '240 ÷ 8 = 30 g par élève, puis 30 × 28 = ?',
        ans: 840,
        tol: 0.5,
        unit: 'g'
      },
      step4: {
        q: 'Étape 4 — Le paquet de 1 kg (1 000 g) est-il suffisant ?',
        opts: ['Oui, il restera même 160 g de farine.', 'Non, il manque 160 g.', 'Oui, il n’en restera plus du tout.'],
        ok: 0,
        fb: 'Exact ! 840 g < 1 000 g, il reste 160 g.'
      }
    },
    {
      id: 'tcx_arbre',
      title: '🌳 La hauteur du grand manguier',
      theme: 'Théorème de Thalès',
      statement: 'Pour mesurer la hauteur d’un manguier, Noa plante un bâton vertical de <strong>1,5 m</strong>. L’ombre du bâton au sol mesure <strong>2 m</strong>, et celle du manguier mesure <strong>12 m</strong> au même instant (rayons du soleil parallèles). Quelle est la hauteur du manguier ?',
      step1: {
        q: 'Étape 1 — Pourquoi peut-on appliquer le théorème de Thalès ?',
        opts: ['Car les deux ombres sont de même longueur', 'Car le bâton et l’arbre sont tous deux verticaux (donc parallèles)', 'Car le manguier est plus grand'],
        ok: 1,
        fb: 'Oui ! Deux droites perpendiculaires au sol sont parallèles entre elles → configuration de Thalès.'
      },
      step2: {
        q: 'Étape 2 — Quelle égalité de quotients est correcte (h = hauteur du manguier) ?',
        opts: ['h / 1,5 = 12 / 2', 'h / 2 = 12 / 1,5', 'h = 12 − 2 + 1,5'],
        ok: 0,
        fb: 'Grand triangle / Petit triangle : h / 1,5 = 12 / 2 (= 6).'
      },
      step3: {
        q: 'Étape 3 — Calcule la hauteur h du manguier (en mètres) :',
        hint: '12 ÷ 2 = 6, donc l’arbre est 6 fois plus grand que le bâton de 1,5 m.',
        ans: 9,
        tol: 0.05,
        unit: 'm'
      },
      step4: {
        q: 'Étape 4 — Phrase-réponse complète :',
        opts: ['Le manguier mesure 9 m de hauteur.', 'Le manguier mesure 6 m de hauteur.', 'Le manguier mesure 13,5 m de hauteur.'],
        ok: 0,
        fb: '6 × 1,5 = 9 m. Excellent raisonnement de Thalès !'
      }
    }
  ];

  const tcxState = {
    probIdx: 0,
    step: 1, // 1..4, 5=done
    stepScore: 0,
    fbHtml: '',
    fbOk: false,
    stepLocked: false,
    calcInput: '',
    valCode: ''
  };

  function selectTcxProblem(idx) {
    tcxState.probIdx = Math.max(0, Math.min(TCX_BANK_4E.length - 1, idx));
    tcxState.step = 1;
    tcxState.stepScore = 0;
    tcxState.fbHtml = '';
    tcxState.fbOk = false;
    tcxState.stepLocked = false;
    tcxState.calcInput = '';
    tcxState.valCode = '';
    renderTcxUI();
  }

  function answerTcxChoice(optIdx) {
    if (tcxState.stepLocked) return;
    const p = TCX_BANK_4E[tcxState.probIdx];
    const stObj = tcxState.step === 1 ? p.step1 : (tcxState.step === 2 ? p.step2 : p.step4);
    const isOk = (optIdx === stObj.ok);
    tcxState.stepLocked = true;
    tcxState.fbOk = isOk;
    tcxState.fbHtml = (isOk ? '✅ Bravo ! ' : '❌ Pas tout à fait : ') + stObj.fb;
    if (isOk) {
      tcxState.stepScore++;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(840, 0.09);
    } else {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(220, 0.13);
      if (typeof window.addErrorNotebookItem === 'function') {
        window.addErrorNotebookItem({
          key: `tcx_${p.id}_s${tcxState.step}`,
          source: `🧩 Tâche Complexe (${p.title})`,
          title: p.theme,
          question: stObj.q,
          answer: stObj.opts[stObj.ok],
          detail: stObj.fb
        });
      }
    }
    renderTcxUI();
  }

  function checkTcxCalc() {
    if (tcxState.stepLocked) return;
    const p = TCX_BANK_4E[tcxState.probIdx];
    const raw = String(tcxState.calcInput || '').replace(/,/g, '.').replace(/[^0-9.\-]/g, '');
    const val = parseFloat(raw);
    const isOk = !isNaN(val) && Math.abs(val - p.step3.ans) <= p.step3.tol;
    tcxState.stepLocked = true;
    tcxState.fbOk = isOk;
    tcxState.fbHtml = isOk
      ? `✅ Exact ! La valeur attendue est bien ${String(p.step3.ans).replace('.', ',')} ${p.step3.unit}.`
      : `❌ Attendu : ${String(p.step3.ans).replace('.', ',')} ${p.step3.unit}. (${p.step3.hint})`;
    if (isOk) {
      tcxState.stepScore++;
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(840, 0.09);
    } else if (typeof window.addErrorNotebookItem === 'function') {
      window.addErrorNotebookItem({
        key: `tcx_${p.id}_s3`,
        source: `🧩 Tâche Complexe (${p.title})`,
        title: p.theme,
        question: p.step3.q,
        answer: `${String(p.step3.ans).replace('.', ',')} ${p.step3.unit}`,
        detail: p.step3.hint
      });
    }
    renderTcxUI();
  }

  function nextTcxStep() {
    tcxState.step++;
    tcxState.stepLocked = false;
    tcxState.fbHtml = '';
    tcxState.calcInput = '';
    if (tcxState.step > 4) {
      const pct = Math.round((tcxState.stepScore / 4) * 100);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats('ex_tache_complexe_4e', tcxState.stepScore * 8 + 10, pct);
      if (typeof window.buildAutoValidationCode === 'function') tcxState.valCode = window.buildAutoValidationCode(tcxState.stepScore, 4, 'TCX');
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
      if (typeof window.renderStudentStaircase === 'function') window.renderStudentStaircase();
      if (typeof window.renderCoachRattrapage === 'function') window.renderCoachRattrapage();
    }
    renderTcxUI();
  }

  function copyTcxCode() {
    if (!tcxState.valCode) return;
    const p = TCX_BANK_4E[tcxState.probIdx];
    const txt = `🧩 Tâche Complexe (${p.title}) : ${tcxState.stepScore}/4 étapes — Code : ${tcxState.valCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyTcxCode');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier mon code (Pronote)'; }, 1800); }
  }

  function renderTcxUI() {
    const box = document.getElementById('stuTcxWrap');
    if (!box) return;
    const p = TCX_BANK_4E[tcxState.probIdx] || TCX_BANK_4E[0];

    const selectorHtml = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <strong style="font-size:0.95rem;">🧩 Mission guidée :</strong>
          <select class="auto-select" style="padding:5px 9px;" onchange="selectTcxProblem(Number(this.value))">
            ${TCX_BANK_4E.map((it, i) => `<option value="${i}" ${i === tcxState.probIdx ? 'selected' : ''}>${i + 1}. ${esc(it.title)} (${esc(it.theme)})</option>`).join('')}
          </select>
        </div>
        <span class="flash-cat-pill">Étape ${Math.min(4, tcxState.step)} / 4 • Score ${tcxState.stepScore}/4</span>
      </div>`;

    const stmtHtml = `
      <div class="task-statement" style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:13px; padding:12px 14px; font-size:0.96rem; line-height:1.48; color:#0f172a;">
        <button type="button" class="dys-speak-btn" onclick="window.speakFrMath && window.speakFrMath(this.parentElement, this)">🔊 Lire</button>
        <div style="font-size:0.76rem; font-weight:900; color:#4f46e5; text-transform:uppercase; margin-bottom:4px;">${esc(p.theme)}</div>
        <div>${p.statement}</div>
      </div>`;

    if (tcxState.step > 4) {
      box.innerHTML = selectorHtml + stmtHtml + `
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #16a34a; border-radius:16px; padding:20px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:9px;">
          <div style="font-size:2.2rem;">🧩🏆</div>
          <div style="font-size:1.25rem; font-weight:900; color:#14532d;">Tâche Complexe terminée : ${tcxState.stepScore} / 4 étapes réussies !</div>
          ${tcxState.valCode ? `
            <div class="auto-code-box" style="margin:0; padding:6px 14px;">${esc(tcxState.valCode)}</div>
            <button type="button" class="btn btn-secondary" id="btnCopyTcxCode" onclick="copyTcxCode()">📋 Copier mon code (Pronote)</button>` : ''}
          <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
            <button type="button" class="btn btn-primary" onclick="selectTcxProblem((${tcxState.probIdx} + 1) % ${TCX_BANK_4E.length})">➡️ Mission suivante</button>
            <button type="button" class="btn btn-secondary" onclick="selectTcxProblem(${tcxState.probIdx})">🔄 Recommencer</button>
          </div>
        </div>`;
      return;
    }

    let stepBody = '';
    if (tcxState.step === 3) {
      stepBody = `
        <div style="font-weight:900; font-size:0.96rem; color:#1e1b4b;">🧮 ${esc(p.step3.q)}</div>
        <div style="font-size:0.82rem; color:#475569; font-weight:700;">💡 Indice : ${esc(p.step3.hint)}</div>
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <input type="text" class="auto-input" style="max-width:200px;" ${tcxState.stepLocked ? 'disabled' : ''} placeholder="Ta valeur..." value="${esc(tcxState.calcInput)}" oninput="tcxSetCalc(this.value)" onkeydown="if(event.key==='Enter') checkTcxCalc()">
          <strong style="font-size:0.95rem;">${esc(p.step3.unit)}</strong>
          ${!tcxState.stepLocked ? `<button type="button" class="btn btn-primary" onclick="checkTcxCalc()">Valider le calcul</button>` : ''}
        </div>`;
    } else {
      const stObj = tcxState.step === 1 ? p.step1 : (tcxState.step === 2 ? p.step2 : p.step4);
      stepBody = `
        <div style="font-weight:900; font-size:0.96rem; color:#1e1b4b;">${esc(stObj.q)}</div>
        <div style="display:flex; flex-direction:column; gap:7px;">
          ${stObj.opts.map((opt, idx) => `
            <button type="button" ${tcxState.stepLocked ? 'disabled' : ''} onclick="answerTcxChoice(${idx})" style="text-align:left; padding:10px 13px; border-radius:10px; border:1.5px solid ${tcxState.stepLocked && idx === stObj.ok ? '#16a34a' : '#cbd5e1'}; background:${tcxState.stepLocked && idx === stObj.ok ? '#dcfce7' : '#ffffff'}; color:#0f172a; font-weight:800; font-size:0.88rem; cursor:pointer; font-family:inherit;">
              ${String.fromCharCode(65 + idx)}. ${esc(opt)}
            </button>`).join('')}
        </div>`;
    }

    box.innerHTML = selectorHtml + stmtHtml + `
      <div style="background:#ffffff; border:2px solid #4f46e5; border-radius:14px; padding:14px 16px; display:flex; flex-direction:column; gap:10px;">
        ${stepBody}
        ${tcxState.stepLocked ? `
          <div style="background:${tcxState.fbOk ? '#f0fdf4' : '#fef2f2'}; border:1.5px solid ${tcxState.fbOk ? '#16a34a' : '#dc2626'}; border-radius:10px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <span style="font-weight:800; font-size:0.88rem; color:${tcxState.fbOk ? '#14532d' : '#991b1b'}; flex:1;">${esc(tcxState.fbHtml)}</span>
            <button type="button" class="btn btn-primary" onclick="nextTcxStep()">${tcxState.step < 4 ? 'Étape suivante →' : 'Voir le bilan 🏆'}</button>
          </div>` : ''}
      </div>`;
  }

  /* ========================================================================
   * 3. 📊 RADAR « GROUPES DE BESOIN » (TBI — ANALYSE CODES PRONOTE → 3 GROUPES)
   * ======================================================================== */
  const CODE_THEME_MAP = {
    FRA: 'Fractions', REL: 'Relatifs', PYT: 'Pythagore', LIT: 'Calcul littéral',
    PUI: 'Puissances', PRO: 'Proportionnalité', THA: 'Thalès & Cosinus',
    STA: 'Stats & Probas', ESP: 'Volumes', ARI: 'Arithmétique', GEO: 'Géométrie',
    FSB: 'Fonctions & Scratch', AUT: 'Automatismes', DNB: 'DNB Auto', BOS: 'Boss Chapitre',
    DIA: 'Pièges 4e', DSB: 'DS Blanc', VFX: 'Vrai/Faux', TCX: 'Tâche Complexe', SCR: 'Scratch'
  };

  let radarRawText = '';

  function openNeedGroupsModal() {
    // Récupère automatiquement le lot déjà collé dans le Vérificateur si vide
    const batchEl = document.getElementById('codeBatchInput');
    if (batchEl && batchEl.value.trim()) {
      radarRawText = batchEl.value.trim();
    }
    renderNeedGroupsModal();
    const m = document.getElementById('needGroupsModal');
    if (m) m.classList.add('open');
  }
  function closeNeedGroupsModal() {
    const m = document.getElementById('needGroupsModal');
    if (m) m.classList.remove('open');
  }

  function parseNeedGroupsData(raw) {
    const lines = String(raw || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const students = {}; // name -> { scores: [], codes: [] }
    const byTheme = {};  // codePrefix -> { sum, count, label }
    let anonCount = 0;

    lines.forEach(line => {
      const m = line.match(/PH-([A-Z]{2,4})-(\d+)R-(\d{1,3})-(\d{4})/i);
      if (!m) return;
      const prefix = m[1].toUpperCase();
      const pct = Math.min(100, Math.max(0, parseInt(m[3], 10)));
      const before = line.slice(0, m.index).replace(/[;:|\-–—👤🔐]+/g, ' ').replace(/élève|code|validation|score/gi, '').trim();
      const stuName = before.length >= 2 ? before.slice(0, 32) : `Élève #${++anonCount}`;

      if (!students[stuName]) students[stuName] = { name: stuName, scores: [], themes: [] };
      students[stuName].scores.push(pct);
      students[stuName].themes.push(CODE_THEME_MAP[prefix] || prefix);

      if (!byTheme[prefix]) byTheme[prefix] = { prefix, label: CODE_THEME_MAP[prefix] || prefix, sum: 0, count: 0 };
      byTheme[prefix].sum += pct;
      byTheme[prefix].count++;
    });

    const stuArr = Object.values(students).map(s => {
      const avg = Math.round(s.scores.reduce((a, b) => a + b, 0) / s.scores.length);
      return { ...s, avg };
    }).sort((a, b) => a.avg - b.avg);

    const g1 = stuArr.filter(s => s.avg < 55);
    const g2 = stuArr.filter(s => s.avg >= 55 && s.avg < 80);
    const g3 = stuArr.filter(s => s.avg >= 80);

    const themesArr = Object.values(byTheme).map(t => ({ ...t, avg: Math.round(t.sum / t.count) }))
      .sort((a, b) => a.avg - b.avg);

    return { total: stuArr.length, g1, g2, g3, themesArr };
  }

  function loadRadarDemo() {
    radarRawText = [
      'Aïcha ; PH-FRA-4R-40-1212-AB12',
      'Lucas ; PH-FRA-5R-50-1212-CD34',
      'Inès ; PH-PYT-6R-65-1212-EF56',
      'Enzo ; PH-PYT-7R-75-1212-GH78',
      'Maëlys ; PH-FRA-9R-90-1212-IJ90',
      'Noa ; PH-DSB-9R-90-1212-KL12',
      'Yasmine ; PH-DIA-4R-45-1212-MN34',
      'Ethan ; PH-DSB-7R-70-1212-OP56',
      'Chloé ; PH-TCX-4R-100-1212-QR78'
    ].join('\n');
    renderNeedGroupsModal();
  }

  function copyNeedGroupsSummary() {
    const res = parseNeedGroupsData(radarRawText);
    if (!res.total) return;
    const txt = [
      `📊 GROUPES DE BESOIN — ${getActiveClsName()} (${res.total} élèves)`,
      `🔴 Groupe 1 — Consolidation Socle (<55 %) : ${res.g1.map(s => `${s.name} (${s.avg}%)`).join(', ') || 'Aucun'}`,
      `🟠 Groupe 2 — Attendu 4e (55–79 %) : ${res.g2.map(s => `${s.name} (${s.avg}%)`).join(', ') || 'Aucun'}`,
      `🟢 Groupe 3 — Approfondissement (≥80 %) : ${res.g3.map(s => `${s.name} (${s.avg}%)`).join(', ') || 'Aucun'}`
    ].join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    const b = document.getElementById('btnCopyRadarGroups');
    if (b) { b.textContent = '✓ Copié !'; setTimeout(() => { b.textContent = '📋 Copier les 3 groupes'; }, 1800); }
  }

  function printNeedGroupsPdf() {
    const res = parseNeedGroupsData(radarRawText);
    if (!res.total) return;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Groupes de Besoin — ${esc(getActiveClsName())}</title>
      <style>
        @page { size: A4 portrait; margin: 12mm; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; font-size: 10pt; }
        h1 { font-size: 15pt; color: #1e3a8a; border-bottom: 2px solid #1e3a8a; padding-bottom: 6px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-top: 12px; }
        .card { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 10px; }
        .g1 { border-top: 5px solid #dc2626; } .g2 { border-top: 5px solid #f59e0b; } .g3 { border-top: 5px solid #16a34a; }
        ul { padding-left: 18px; margin: 6px 0; }
      </style></head><body>
      <h1>📊 Plan de Groupes de Besoin — ${esc(getActiveClsName())} (${res.total} élèves)</h1>
      <p><strong>Notions prioritaires à retravailler :</strong> ${res.themesArr.slice(0, 3).map(t => `${esc(t.label)} (${t.avg} %)`).join(' • ')}</p>
      <div class="grid">
        <div class="card g1"><h3>🔴 Groupe 1 — Socle (&lt;55 %)</h3><p><em>Action : reprise guidée avec Fiche Méthode + exercices Palier 1.</em></p><ul>${res.g1.map(s => `<li><strong>${esc(s.name)}</strong> (${s.avg} %)</li>`).join('') || '<li>Aucun élève</li>'}</ul></div>
        <div class="card g2"><h3>🟠 Groupe 2 — Attendu (55–79 %)</h3><p><em>Action : entraînement autonome en îlot + auto-correction.</em></p><ul>${res.g2.map(s => `<li><strong>${esc(s.name)}</strong> (${s.avg} %)</li>`).join('') || '<li>Aucun élève</li>'}</ul></div>
        <div class="card g3"><h3>🟢 Groupe 3 — Expert (≥80 %)</h3><p><em>Action : Tâche Complexe, Défi Boss ou tutorat.</em></p><ul>${res.g3.map(s => `<li><strong>${esc(s.name)}</strong> (${s.avg} %)</li>`).join('') || '<li>Aucun élève</li>'}</ul></div>
      </div>
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderNeedGroupsModal() {
    const body = document.getElementById('needGroupsModalBody');
    if (!body) return;
    const res = parseNeedGroupsData(radarRawText);

    body.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="font-size:0.84rem; color:var(--text-secondary); font-weight:700;">Colle les codes Pronote (<code>Prénom ; PH-XXX-...</code>) ou utilise ceux du Vérificateur en lot :</span>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="loadRadarDemo()">🧪 Exemple démo</button>
          ${res.total ? `<button type="button" id="btnCopyRadarGroups" class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="copyNeedGroupsSummary()">📋 Copier les 3 groupes</button>` : ''}
          ${res.total ? `<button type="button" class="btn btn-primary" style="padding:5px 12px; font-size:0.8rem;" onclick="printNeedGroupsPdf()">🖨️ Fiche Groupes (PDF)</button>` : ''}
        </div>
      </div>

      <textarea class="hub-input" rows="4" style="width:100%; font-family:monospace; font-size:0.82rem; resize:vertical;" placeholder="Aïcha ; PH-FRA-4R-40-1212-AB12&#10;Inès ; PH-PYT-7R-70-1212-CD34&#10;Noa ; PH-DSB-9R-90-1212-EF56" oninput="radarSetText(this.value)">${esc(radarRawText)}</textarea>

      ${!res.total ? `
        <div style="text-align:center; padding:16px; background:var(--bg-subtle); border-radius:12px; color:var(--text-muted); font-weight:700; font-size:0.88rem;">
          Colle au moins un code <code>PH-...</code> ci-dessus (ou clique sur <strong>🧪 Exemple démo</strong>) pour générer instantanément tes 3 groupes de besoin.
        </div>` : `
        <div style="background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:12px; padding:10px 12px;">
          <div style="font-size:0.84rem; font-weight:900; margin-bottom:6px;">🎯 Radar des notions analysées (${res.total} élève(s)) :</div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${res.themesArr.map(t => {
              const col = t.avg < 55 ? '#dc2626' : (t.avg < 80 ? '#d97706' : '#16a34a');
              return `<span style="background:var(--bg-card); border:1.5px solid ${col}; color:${col}; border-radius:999px; padding:3px 10px; font-size:0.78rem; font-weight:900;">${esc(t.label)} : ${t.avg} % (${t.count})</span>`;
            }).join('')}
          </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:10px;">
          <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-top:4px solid #dc2626; border-radius:12px; padding:10px 12px; color:#7f1d1d;">
            <strong style="font-size:0.88rem;">🔴 Groupe 1 — Socle (${res.g1.length})</strong>
            <div style="font-size:0.74rem; margin:3px 0 6px 0;">&lt; 55 % • Reprise guidée + Fiche Méthode</div>
            ${res.g1.map(s => `<div style="font-size:0.82rem; font-weight:800;">• ${esc(s.name)} (${s.avg} %)</div>`).join('') || '<em style="font-size:0.8rem;">Aucun élève</em>'}
          </div>
          <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-top:4px solid #f59e0b; border-radius:12px; padding:10px 12px; color:#78350f;">
            <strong style="font-size:0.88rem;">🟠 Groupe 2 — Attendu (${res.g2.length})</strong>
            <div style="font-size:0.74rem; margin:3px 0 6px 0;">55–79 % • Entraînement ciblé en îlot</div>
            ${res.g2.map(s => `<div style="font-size:0.82rem; font-weight:800;">• ${esc(s.name)} (${s.avg} %)</div>`).join('') || '<em style="font-size:0.8rem;">Aucun élève</em>'}
          </div>
          <div style="background:#f0fdf4; border:1.5px solid #86efac; border-top:4px solid #16a34a; border-radius:12px; padding:10px 12px; color:#14532d;">
            <strong style="font-size:0.88rem;">🟢 Groupe 3 — Expert (${res.g3.length})</strong>
            <div style="font-size:0.74rem; margin:3px 0 6px 0;">≥ 80 % • Tâche Complexe / Tutorat</div>
            ${res.g3.map(s => `<div style="font-size:0.82rem; font-weight:800;">• ${esc(s.name)} (${s.avg} %)</div>`).join('') || '<em style="font-size:0.8rem;">Aucun élève</em>'}
          </div>
        </div>`}`;
  }

  /* ========================================================================
   * 4. ✍️ CRÉATEUR « ÉNONCÉ EXPRESS TBI / PDF » (CLAVIER MATHS + PROJECTION)
   * ======================================================================== */
  const expState = {
    title: 'Exercice Flash — Mise en route',
    timerMin: 5,
    text: '1) Calcule A = (−4)² + 3 × (−5).\n2) Résous l’équation 3x − 7 = 14.\n3) Dans un triangle ABC rectangle en A avec AB = 6 cm et AC = 8 cm, calcule BC.',
    twoUp: true,
    zoom: 1.15
  };

  function formatExpressMarkup(raw) {
    let s = esc(raw || '');
    // Convert [[frac:a|b]] -> HTML fraction
    s = s.replace(/\[\[frac:([^|\]]+)\|([^\]]+)\]\]/g,
      '<span class="frac"><span class="num">$1</span><span class="den">$2</span></span>');
    // Convert [[tab:a|b|c|d]] -> compact 2x2 proportionality table
    s = s.replace(/\[\[tab:([^|\]]+)\|([^|\]]+)\|([^|\]]+)\|([^\]]+)\]\]/g,
      '<table class="exp-mini-tbl"><tr><td>$1</td><td>$2</td></tr><tr><td>$3</td><td>$4</td></tr></table>');
    return s.replace(/\n/g, '<br>');
  }

  function openExpressPromptModal() {
    renderExpressPromptModal();
    const m = document.getElementById('expressPromptModal');
    if (m) m.classList.add('open');
  }
  function closeExpressPromptModal() {
    const m = document.getElementById('expressPromptModal');
    if (m) m.classList.remove('open');
  }

  function expInsertToken(tok) {
    const ta = document.getElementById('expPromptTextarea');
    if (!ta) return;
    const start = ta.selectionStart || 0;
    const end = ta.selectionEnd || 0;
    const v = ta.value;
    ta.value = v.slice(0, start) + tok + v.slice(end);
    expState.text = ta.value;
    ta.focus();
    ta.setSelectionRange(start + tok.length, start + tok.length);
    const pv = document.getElementById('expLivePreview');
    if (pv) pv.innerHTML = formatExpressMarkup(expState.text);
  }

  function projectExpressTbi() {
    closeExpressPromptModal();
    let ov = document.getElementById('expressTbiOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'expressTbiOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:340; background:#0f172a; color:#f8fafc; flex-direction:column;';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderExpressProjection();
  }

  function closeExpressTbi() {
    const ov = document.getElementById('expressTbiOverlay');
    if (ov) ov.style.display = 'none';
  }

  function renderExpressProjection() {
    const ov = document.getElementById('expressTbiOverlay');
    if (!ov || ov.style.display === 'none') return;
    ov.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 20px; background:rgba(15,23,42,0.96); border-bottom:1px solid rgba(148,163,184,0.3);">
        <div style="font-weight:900; font-size:0.98rem;">✍️ ${esc(expState.title)} ${expState.timerMin ? `• ⏱️ ${expState.timerMin} min` : ''}</div>
        <div style="display:flex; gap:8px; align-items:center;">
          <button type="button" class="btn btn-ghost" onclick="expProjZoom(-0.15)">A−</button>
          <button type="button" class="btn btn-ghost" onclick="expProjZoom(0.15)">A+</button>
          <button type="button" class="btn btn-ghost" onclick="window.speakFrMath && window.speakFrMath(document.getElementById('expProjBody'), this)">🔊 Lire</button>
          <button type="button" class="btn btn-ghost" onclick="printExpressPromptPdf()">🖨️ PDF</button>
          <button type="button" class="btn btn-ghost" onclick="closeExpressTbi()">✕ Fermer (Échap)</button>
        </div>
      </div>
      <div style="flex:1; display:flex; align-items:center; justify-content:center; padding:28px 36px; overflow-y:auto;">
        <div id="expProjBody" style="width:100%; max-width:1060px; background:#ffffff; color:#0f172a; border-radius:20px; padding:30px 36px; box-shadow:0 22px 60px rgba(0,0,0,0.45); font-size:${(expState.zoom * 1.45).toFixed(2)}rem; line-height:1.65; font-weight:700;">
          ${formatExpressMarkup(expState.text)}
        </div>
      </div>`;
  }

  function printExpressPromptPdf() {
    const bodyHtml = formatExpressMarkup(expState.text);
    const block = `
      <div class="exp-card">
        <div class="exp-hdr"><strong>✍️ ${esc(expState.title)}</strong> <span>Collège Paul Hermann • 4<sup>e</sup>${expState.timerMin ? ` • ⏱️ ${expState.timerMin} min` : ''}</span></div>
        <div class="exp-txt">${bodyHtml}</div>
      </div>`;
    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>${esc(expState.title)}</title>
      <style>
        @page { size: A4 portrait; margin: 11mm; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; margin: 0; font-size: 11pt; line-height: 1.55; }
        .exp-card { border: 1.5px solid #cbd5e1; border-radius: 10px; padding: 14px 16px; margin-bottom: 12px; page-break-inside: avoid; }
        .exp-hdr { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1e3a8a; padding-bottom: 6px; margin-bottom: 10px; color: #1e3a8a; font-size: 10.5pt; }
        .exp-txt { font-size: 11pt; }
        .cut { border-top: 1.5px dashed #64748b; text-align: center; font-size: 8.5pt; color: #64748b; margin: 14px 0; padding-top: 3px; }
        .frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 3px; line-height: 1.1; font-weight: 700; }
        .frac .num { border-bottom: 1.5px solid #0f172a; padding: 0 3px; }
        .frac .den { padding: 0 3px; }
        .exp-mini-tbl { width: auto; border-collapse: collapse; margin: 8px auto; }
        .exp-mini-tbl td { border: 1.5px solid #334155; padding: 5px 16px; text-align: center; font-weight: 800; }
      </style></head><body>
      ${block}
      ${expState.twoUp ? `<div class="cut">✂️ Découper ici (2 énoncés par feuille A4)</div>${block}` : ''}
      </body></html>`;
    const w = window.open('', '_blank', 'width=940,height=780');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
  }

  function renderExpressPromptModal() {
    const body = document.getElementById('expressPromptModalBody');
    if (!body) return;
    const btns = [
      ['²', '²'], ['³', '³'], ['√', '√'], ['×', '×'], ['÷', '÷'], ['−', '−'],
      ['π', 'π'], ['°', '°'], ['≠', '≠'], ['≤', '≤'], ['≥', '≥'],
      ['a/b Fraction', '[[frac:3|4]]'],
      ['⊞ Tableau 2×2', '\n[[tab:4|10|6|x]]\n']
    ];
    body.innerHTML = `
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <div style="flex:1; min-width:220px;">
          <label style="font-size:0.78rem; font-weight:800; color:var(--text-secondary);">📝 Titre de l’énoncé</label>
          <input type="text" class="hub-input" style="width:100%;" value="${esc(expState.title)}" oninput="expSetField('title', this.value)">
        </div>
        <div style="width:130px;">
          <label style="font-size:0.78rem; font-weight:800; color:var(--text-secondary);">⏱️ Durée (min)</label>
          <input type="number" min="0" max="60" class="hub-input" style="width:100%;" value="${expState.timerMin}" oninput="expSetField('timer', Number(this.value))">
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:5px;">
        ${btns.map(([lbl, tok]) => `<button type="button" class="btn btn-secondary" style="padding:4px 9px; font-size:0.82rem; font-weight:900;" onclick="expInsertToken(${JSON.stringify(tok).replace(/"/g, '&quot;')})">${esc(lbl)}</button>`).join('')}
      </div>

      <textarea id="expPromptTextarea" class="hub-input" rows="5" style="width:100%; font-size:0.92rem; line-height:1.45;" oninput="expSetField('text', this.value)">${esc(expState.text)}</textarea>

      <div style="background:var(--bg-subtle); border:1.5px solid var(--border-color); border-radius:11px; padding:10px 13px;">
        <div style="font-size:0.74rem; font-weight:900; color:var(--text-muted); text-transform:uppercase; margin-bottom:4px;">👀 Aperçu en direct</div>
        <div id="expLivePreview" style="font-size:0.96rem; line-height:1.5;">${formatExpressMarkup(expState.text)}</div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <label style="font-size:0.84rem; font-weight:800; cursor:pointer;"><input type="checkbox" ${expState.twoUp ? 'checked' : ''} onchange="expSetField('twoUp', this.checked)"> ✂️ 2 exemplaires par feuille A4</label>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" onclick="projectExpressTbi()">🖥️ Projeter en plein écran TBI</button>
          <button type="button" class="btn btn-success" onclick="printExpressPromptPdf()">🖨️ Imprimer / PDF</button>
        </div>
      </div>`;
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const ov = document.getElementById('expressTbiOverlay');
      if (ov && ov.style.display === 'flex') closeExpressTbi();
    }
  });

  // Expose minimal clean API on window
  window.openCupIslandsModal = openCupIslandsModal;
  window.closeCupIslandsModal = closeCupIslandsModal;
  window.cupAddPoints = cupAddPoints;
  window.cupRenameTeam = cupRenameTeam;
  window.cupSetPeriod = cupSetPeriod;
  window.cupChangeTeamCount = cupChangeTeamCount;
  window.cupResetScores = cupResetScores;
  window.cupCelebrate = cupCelebrate;

  window.renderTcxUI = renderTcxUI;
  window.selectTcxProblem = selectTcxProblem;
  window.answerTcxChoice = answerTcxChoice;
  window.checkTcxCalc = checkTcxCalc;
  window.nextTcxStep = nextTcxStep;
  window.copyTcxCode = copyTcxCode;
  window.tcxSetCalc = (v) => { tcxState.calcInput = v; };

  window.openNeedGroupsModal = openNeedGroupsModal;
  window.closeNeedGroupsModal = closeNeedGroupsModal;
  window.loadRadarDemo = loadRadarDemo;
  window.copyNeedGroupsSummary = copyNeedGroupsSummary;
  window.printNeedGroupsPdf = printNeedGroupsPdf;
  window.radarSetText = (v) => { radarRawText = v; renderNeedGroupsModal(); };

  window.openExpressPromptModal = openExpressPromptModal;
  window.closeExpressPromptModal = closeExpressPromptModal;
  window.expInsertToken = expInsertToken;
  window.projectExpressTbi = projectExpressTbi;
  window.closeExpressTbi = closeExpressTbi;
  window.printExpressPromptPdf = printExpressPromptPdf;
  window.expProjZoom = (d) => { expState.zoom = Math.max(0.7, Math.min(2.2, expState.zoom + d)); renderExpressProjection(); };
  window.expSetField = (k, v) => {
    if (k === 'title') expState.title = v;
    else if (k === 'timer') expState.timerMin = v;
    else if (k === 'twoUp') expState.twoUp = !!v;
    else {
      expState.text = v;
      const pv = document.getElementById('expLivePreview');
      if (pv) pv.innerHTML = formatExpressMarkup(expState.text);
    }
  };
})();
