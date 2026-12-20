/* ==========================================================================
 * PACK ATELIERS CLASSE & RÉFLEXION — COLLÈGE PAUL HERMANN (v241)
 * Partagé entre index.html (TBI Prof) et eleves.html (Portail Élèves)
 *   1. 📐 Atelier « Lire les codages géométriques » (20 figures SVG pièges)
 *   2. 🎙️ Atelier « Expliquer à l’oral » (18 sujets 4e, 100 % local RGPD)
 *   3. 🗳️ Sondage Flash Live Classe ↔ TBI (Histogramme anonyme + Mode Ardoises)
 * ========================================================================== */
(function () {
  'use strict';

  const esc = (s) => (typeof window.escapeHtml === 'function'
    ? window.escapeHtml(s)
    : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));

  const _ff = (s) => (typeof window.formatInlineFractionsHtml === 'function' ? window.formatInlineFractionsHtml(esc(s)) : esc(s));
  function beep(freq, dur) {
    try {
      if (typeof window.stuGameBeep === 'function') window.stuGameBeep(freq, dur);
      else if (typeof window.playPickerTone === 'function') window.playPickerTone(freq, dur, 0.36);
    } catch (e) {}
  }

  function creditV241(exId, actType, actTag, score, total, xp) {
    const pct = total ? Math.round((score / total) * 100) : 100;
    try {
      if (window.PH_HEATMAP && window.PH_HEATMAP.record) window.PH_HEATMAP.record(1);
      if (typeof window.saveLocalExStats === 'function') window.saveLocalExStats(exId, xp, pct);
      if (window.PH_CLOUD && window.PH_CLOUD.logActivity) window.PH_CLOUD.logActivity(actType, actTag, score, total, pct);
      if (window.PH_CLOUD && window.PH_CLOUD.schedulePush) window.PH_CLOUD.schedulePush();
      if (typeof window.renderPassportBar === 'function') window.renderPassportBar();
    } catch (e) {}
  }

  /* ==========================================================================
   * 1. 📐 ATELIER « LIRE LES CODAGES GÉOMÉTRIQUES » (20 FIGURES SVG PIÈGES)
   * ========================================================================== */
  const CODAGES_20 = [
    {
      id: 'cod01', ch: 'Pythagore',
      q: 'Peut-on appliquer le théorème de Pythagore sur ce triangle ABC ?',
      opts: ['Oui, l’angle en A a l’air droit', 'Non, aucun angle droit n’est codé ni donné', 'Oui, car AB = 3 cm et AC = 4 cm'],
      ok: 1,
      explain: 'En géométrie, on ne se fie JAMAIS à l’œil nu ! Sans le petit carré d’angle droit (ou une donnée dans l’énoncé), on n’a pas le droit d’affirmer que ABC est rectangle.',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="48,128 210,128 48,30" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.4"/><text x="34" y="136" font-size="13" font-weight="900">A</text><text x="218" y="136" font-size="13" font-weight="900">B</text><text x="34" y="28" font-size="13" font-weight="900">C</text><text x="128" y="144" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">4 cm</text><text x="28" y="82" text-anchor="end" font-size="11.5" font-weight="800" fill="#334155">3 cm</text></svg>'
    },
    {
      id: 'cod02', ch: 'Pythagore',
      q: 'Ce schéma à main levée est mal dessiné (angle ouvert), MAIS un carré rouge est codé en M. Peut-on appliquer Pythagore ?',
      opts: ['Oui, le codage d’angle droit fait foi : MNP est rectangle en M', 'Non, le dessin n’a pas l’air droit', 'Non, il manque les longueurs des 3 côtés'],
      ok: 0,
      explain: 'Un codage officiel l’emporte TOUJOURS sur l’apparence du dessin ! Ici le carré en M garantit que MNP est rectangle en M (hypoténuse [NP]).',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="95,124 218,108 42,40" fill="#f0fdf4" stroke="#15803d" stroke-width="2.4"/><polyline points="85,112 97,104 108,118" fill="none" stroke="#dc2626" stroke-width="2.4"/><text x="90" y="142" font-size="13" font-weight="900">M</text><text x="224" y="112" font-size="13" font-weight="900">N</text><text x="28" y="38" font-size="13" font-weight="900">P</text></svg>'
    },
    {
      id: 'cod03', ch: 'Triangles',
      q: 'Que permet d’affirmer le codage sur ce triangle RST ?',
      opts: ['RST est équilatéral', 'RST est isocèle en R (RS = RT)', 'RST est rectangle en R'],
      ok: 1,
      explain: 'Les doubles traits sur [RS] et [RT] indiquent RS = RT : le triangle RST est isocèle de sommet principal R.',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="130,24 55,130 205,130" fill="#fef3c7" stroke="#b45309" stroke-width="2.4"/><line x1="86" y1="73" x2="98" y2="81" stroke="#dc2626" stroke-width="2.2"/><line x1="82" y1="79" x2="94" y2="87" stroke="#dc2626" stroke-width="2.2"/><line x1="174" y1="73" x2="162" y2="81" stroke="#dc2626" stroke-width="2.2"/><line x1="178" y1="79" x2="166" y2="87" stroke="#dc2626" stroke-width="2.2"/><text x="130" y="17" text-anchor="middle" font-size="13" font-weight="900">R</text><text x="42" y="136" font-size="13" font-weight="900">S</text><text x="212" y="136" font-size="13" font-weight="900">T</text></svg>'
    },
    {
      id: 'cod04', ch: 'Thalès',
      q: 'Sur cette figure, les droites (MN) et (BC) ont l’air parallèles, sans flèches ni mention. Peut-on appliquer Thalès ?',
      opts: ['Oui, on voit bien que (MN) // (BC)', 'Non, le parallélisme (MN) // (BC) doit être donné ou prouvé', 'Oui, dès que M ∈ [AB] et N ∈ [AC]'],
      ok: 1,
      explain: 'Sans la donnée (MN) // (BC) (ou une preuve par deux perpendiculaires à une même droite), impossible d’appliquer le théorème de Thalès !',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="118,20 42,134 220,134" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2"/><line x1="78" y1="79" x2="171" y2="79" stroke="#2563eb" stroke-width="2.2"/><text x="118" y="14" text-anchor="middle" font-size="12" font-weight="900">A</text><text x="64" y="82" font-size="12" font-weight="900">M</text><text x="178" y="82" font-size="12" font-weight="900">N</text><text x="28" y="140" font-size="12" font-weight="900">B</text><text x="226" y="140" font-size="12" font-weight="900">C</text></svg>'
    },
    {
      id: 'cod05', ch: 'Thalès & Perpendiculaires',
      q: 'Ici (MN) ⊥ (AB) et (BC) ⊥ (AB) sont codées par deux carrés droits. Peut-on en déduire (MN) // (BC) pour appliquer Thalès ?',
      opts: ['Oui : deux droites perpendiculaires à une même 3e sont parallèles', 'Non, des angles droits ne donnent pas de parallèles', 'Seulement si M est le milieu de [AB]'],
      ok: 0,
      explain: 'Propriété clé de 6e/4e : (MN) ⊥ (AB) et (BC) ⊥ (AB) donc (MN) // (BC) ! On peut alors appliquer Thalès en toute rigueur.',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="48,132 224,132 48,26" fill="#f0fdf4" stroke="#15803d" stroke-width="2.2"/><line x1="126" y1="132" x2="126" y2="73" stroke="#2563eb" stroke-width="2.4"/><rect x="48" y="120" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="2"/><rect x="126" y="120" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="2"/><text x="36" y="138" font-size="12" font-weight="900">B</text><text x="230" y="138" font-size="12" font-weight="900">A</text><text x="36" y="25" font-size="12" font-weight="900">C</text><text x="124" y="147" font-size="12" font-weight="900">M</text><text x="130" y="68" font-size="12" font-weight="900">N</text></svg>'
    },
    {
      id: 'cod06', ch: 'Milieu & Médiatrice',
      q: 'Que représente la droite rouge (d) pour le segment [AB] ?',
      opts: ['Seulement une perpendiculaire à [AB]', 'La médiatrice de [AB] (perpendiculaire ET passe par le milieu)', 'Une parallèle à [AB]'],
      ok: 1,
      explain: 'Deux codages sont présents : l’angle droit ET l’égalité des deux demi-segments (traits rouges). La droite (d) est donc la médiatrice de [AB].',
      svg: '<svg viewBox="0 0 260 155" width="250"><line x1="36" y1="86" x2="224" y2="86" stroke="#1e293b" stroke-width="2.8"/><line x1="130" y1="18" x2="130" y2="142" stroke="#dc2626" stroke-width="2.4"/><rect x="130" y="74" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="1.8"/><line x1="80" y1="80" x2="86" y2="92" stroke="#2563eb" stroke-width="2.4"/><line x1="174" y1="80" x2="180" y2="92" stroke="#2563eb" stroke-width="2.4"/><text x="26" y="90" font-size="13" font-weight="900">A</text><text x="230" y="90" font-size="13" font-weight="900">B</text><text x="138" y="28" font-size="13" font-weight="900" fill="#dc2626">(d)</text></svg>'
    },
    {
      id: 'cod07', ch: 'Milieu & Alignement',
      q: 'On a codé AI = IB, mais les points A, I, B ne sont PAS alignés. I est-il le milieu du segment [AB] ?',
      opts: ['Oui, car AI = IB', 'Non ! Pour être le milieu, I doit être à égale distance ET sur [AB]', 'Oui, si l’angle est aigu'],
      ok: 1,
      explain: 'Piège classique ! AI = IB prouve seulement que I appartient à la médiatrice de [AB] (triangle isocèle AIB). Pour être le milieu, A, I, B doivent être alignés !',
      svg: '<svg viewBox="0 0 260 155" width="250"><line x1="42" y1="120" x2="218" y2="120" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5,4"/><line x1="42" y1="120" x2="130" y2="42" stroke="#1d4ed8" stroke-width="2.5"/><line x1="218" y1="120" x2="130" y2="42" stroke="#1d4ed8" stroke-width="2.5"/><line x1="82" y1="77" x2="91" y2="86" stroke="#dc2626" stroke-width="2.4"/><line x1="178" y1="77" x2="169" y2="86" stroke="#dc2626" stroke-width="2.4"/><text x="30" y="126" font-size="13" font-weight="900">A</text><text x="224" y="126" font-size="13" font-weight="900">B</text><text x="130" y="32" text-anchor="middle" font-size="13" font-weight="900">I</text></svg>'
    },
    {
      id: 'cod08', ch: 'Cercle circonscrit',
      q: 'Les 3 sommets du triangle EFG sont sur le cercle de centre O, et O ∈ [EF]. Quelle est la nature de EFG ?',
      opts: ['Isocèle en G', 'Rectangle en G (car [EF] est un diamètre du cercle)', 'On ne peut rien dire'],
      ok: 1,
      explain: 'O est le centre et appartient à [EF], donc [EF] est un diamètre ! Tout triangle inscrit dans un cercle ayant un diamètre pour côté est rectangle en face du diamètre (ici en G).',
      svg: '<svg viewBox="0 0 260 155" width="250"><circle cx="130" cy="82" r="56" fill="#eff6ff" stroke="#2563eb" stroke-width="2"/><line x1="74" y1="82" x2="186" y2="82" stroke="#0f172a" stroke-width="2.5"/><polygon points="74,82 186,82 104,33" fill="rgba(22,163,74,0.16)" stroke="#15803d" stroke-width="2.2"/><circle cx="130" cy="82" r="3.5" fill="#dc2626"/><text x="128" y="98" text-anchor="middle" font-size="12" font-weight="900" fill="#dc2626">O</text><text x="60" y="86" font-size="13" font-weight="900">E</text><text x="192" y="86" font-size="13" font-weight="900">F</text><text x="96" y="25" font-size="13" font-weight="900">G</text></svg>'
    },
    {
      id: 'cod09', ch: 'Cercle circonscrit',
      q: 'Le triangle KLM est inscrit dans le cercle, mais [KL] ne passe PAS par le centre O. Peut-on dire que KLM est rectangle en M ?',
      opts: ['Oui, dès que les 3 points sont sur le cercle', 'Non, [KL] est une simple corde et non un diamètre', 'Oui, si KM = ML'],
      ok: 1,
      explain: 'Piège fréquent ! La propriété du cercle circonscrit exige que l’un des côtés soit un DIAMÈTRE (passant par le centre O). Ici [KL] ne passe pas par O.',
      svg: '<svg viewBox="0 0 260 155" width="250"><circle cx="130" cy="82" r="56" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><polygon points="82,110 178,110 112,29" fill="rgba(37,99,235,0.15)" stroke="#1d4ed8" stroke-width="2.2"/><circle cx="130" cy="82" r="3.5" fill="#dc2626"/><text x="137" y="85" font-size="12" font-weight="900" fill="#dc2626">O</text><text x="68" y="118" font-size="13" font-weight="900">K</text><text x="184" y="118" font-size="13" font-weight="900">L</text><text x="108" y="22" font-size="13" font-weight="900">M</text></svg>'
    },
    {
      id: 'cod10', ch: 'Triangles égaux',
      q: 'Ces deux triangles ont leurs 3 angles deux à deux égaux (même codage d’arcs). Sont-ils forcément égaux ?',
      opts: ['Oui, par le cas AAA', 'Non ! Ils sont seulement semblables : il faut au moins une longueur égale', 'Oui, s’ils sont orientés pareil'],
      ok: 1,
      explain: 'Cas piège AAA : avoir les 3 mêmes angles ne fixe pas la taille (l’un peut être un agrandissement de l’autre). Seuls CCC, CAC et ACA prouvent l’égalité !',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="24,126 102,126 52,66" fill="#dbeafe" stroke="#2563eb" stroke-width="2.2"/><polygon points="122,126 242,126 165,34" fill="#fee2e2" stroke="#dc2626" stroke-width="2.2"/><path d="M 38 126 A 14 14 0 0 0 33 115" fill="none" stroke="#15803d" stroke-width="2.2"/><path d="M 138 126 A 16 16 0 0 0 132 113" fill="none" stroke="#15803d" stroke-width="2.2"/></svg>'
    },
    {
      id: 'cod11', ch: 'Triangles égaux',
      q: 'Deux triangles ont deux côtés égaux (1 trait et 2 traits) et l’angle COMPRIS entre eux égal (arc rouge). Sont-ils égaux ?',
      opts: ['Oui, par le cas CAC (Côté–Angle–Côté)', 'Non, il manque le 3e côté', 'Seulement s’ils sont rectangles'],
      ok: 0,
      explain: 'Exact ! Un angle égal compris ENTRE deux côtés deux à deux de même longueur correspond au cas CAC : les deux triangles sont superposables.',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="24,124 110,124 52,48" fill="#dcfce7" stroke="#15803d" stroke-width="2.2"/><polygon points="145,124 231,124 173,48" fill="#dcfce7" stroke="#15803d" stroke-width="2.2"/><path d="M 42 124 A 18 18 0 0 0 35 110" fill="none" stroke="#dc2626" stroke-width="2.6"/><path d="M 163 124 A 18 18 0 0 0 156 110" fill="none" stroke="#dc2626" stroke-width="2.6"/><line x1="64" y1="119" x2="68" y2="129" stroke="#2563eb" stroke-width="2.2"/><line x1="185" y1="119" x2="189" y2="129" stroke="#2563eb" stroke-width="2.2"/></svg>'
    },
    {
      id: 'cod12', ch: 'Cosinus',
      q: 'Dans ce triangle ABC rectangle en A, on veut calculer cos(B̂). Quel segment est le côté ADJACENT à l’angle B̂ ?',
      opts: ['[BC] (le plus grand côté)', '[AB] (le côté de l’angle droit qui touche B)', '[AC] (en face de B)'],
      ok: 1,
      explain: '[BC] est l’HYPOTÉNUSE (en face de l’angle droit A). Le côté ADJACENT à B̂ est le côté de l’angle droit qui touche B : c’est [AB] !',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="48,128 214,128 48,34" fill="#eff6ff" stroke="#1e293b" stroke-width="2.2"/><rect x="48" y="114" width="14" height="14" fill="none" stroke="#1e293b" stroke-width="1.8"/><path d="M 186 128 A 28 28 0 0 1 190 114" fill="none" stroke="#ea580c" stroke-width="3"/><text x="34" y="135" font-size="13" font-weight="900">A</text><text x="220" y="135" font-size="13" font-weight="900" fill="#ea580c">B</text><text x="34" y="30" font-size="13" font-weight="900">C</text></svg>'
    },
    {
      id: 'cod13', ch: 'Quadrilatères',
      q: 'Ce quadrilatère a 4 angles droits codés, MAIS aucune égalité de côtés n’est codée. Que peut-on affirmer avec certitude ?',
      opts: ['C’est forcément un carré', 'C’est un rectangle (peut-être un carré, mais rien ne le prouve)', 'C’est un losange'],
      ok: 1,
      explain: '4 angles droits prouvent que c’est un RECTANGLE. Pour affirmer que c’est un carré, il faudrait en plus un codage d’égalité entre deux côtés consécutifs.',
      svg: '<svg viewBox="0 0 260 155" width="250"><rect x="78" y="26" width="104" height="104" fill="#eef2ff" stroke="#4f46e5" stroke-width="2.4"/><rect x="78" y="26" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="1.8"/><rect x="170" y="26" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="1.8"/><rect x="78" y="118" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="1.8"/><rect x="170" y="118" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="1.8"/></svg>'
    },
    {
      id: 'cod14', ch: 'Quadrilatères',
      q: 'Ce quadrilatère a ses 4 côtés codés de même longueur, sans angle droit codé. Quelle est sa nature certaine ?',
      opts: ['Un carré', 'Un losange', 'Un trapèze'],
      ok: 1,
      explain: '4 côtés de même longueur = LOSANGE ! Sans codage d’angle droit, on ne peut pas affirmer que c’est un carré.',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="130,20 202,78 130,136 58,78" fill="#fef3c7" stroke="#b45309" stroke-width="2.4"/><line x1="90" y1="45" x2="98" y2="53" stroke="#dc2626" stroke-width="2.2"/><line x1="170" y1="45" x2="162" y2="53" stroke="#dc2626" stroke-width="2.2"/><line x1="90" y1="111" x2="98" y2="103" stroke="#dc2626" stroke-width="2.2"/><line x1="170" y1="111" x2="162" y2="103" stroke="#dc2626" stroke-width="2.2"/></svg>'
    },
    {
      id: 'cod15', ch: 'Parallélogramme',
      q: 'Les diagonales [AC] et [BD] de ce quadrilatère se coupent en leur milieu O (codages sur OA=OC et OB=OD). Que prouve ce codage ?',
      opts: ['ABCD est un parallélogramme', 'ABCD est forcément un rectangle', 'Les diagonales sont perpendiculaires'],
      ok: 0,
      explain: 'Un quadrilatère dont les diagonales se coupent en leur milieu est un PARALLÉLOGRAMME !',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="62,36 210,36 190,124 42,124" fill="#f0fdf4" stroke="#15803d" stroke-width="2.2"/><line x1="62" y1="36" x2="190" y2="124" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="4,3"/><line x1="210" y1="36" x2="42" y2="124" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="4,3"/><circle cx="126" cy="80" r="3.5" fill="#0f172a"/><text x="126" y="70" text-anchor="middle" font-size="11.5" font-weight="900">O</text></svg>'
    },
    {
      id: 'cod16', ch: 'Triangle équilatéral',
      q: 'Les 3 côtés de ce triangle ont le même codage (1 trait). Combien mesure chacun de ses 3 angles ?',
      opts: ['45°', '60° (car 180° ÷ 3 = 60°)', '90°'],
      ok: 1,
      explain: 'Un triangle ayant 3 côtés égaux est équilatéral : ses 3 angles sont égaux et valent chacun 180° ÷ 3 = 60°.',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="130,22 64,132 196,132" fill="#fdf2f8" stroke="#be185d" stroke-width="2.4"/><line x1="92" y1="74" x2="103" y2="80" stroke="#be185d" stroke-width="2.2"/><line x1="168" y1="74" x2="157" y2="80" stroke="#be185d" stroke-width="2.2"/><line x1="130" y1="126" x2="130" y2="138" stroke="#be185d" stroke-width="2.2"/></svg>'
    },
    {
      id: 'cod17', ch: 'Symétrie centrale',
      q: 'On sait que A, O, A\' sont alignés et OA = OA\' (codé par deux traits). Quelle transformation envoie A sur A\' ?',
      opts: ['La symétrie centrale de centre O', 'La translation de vecteur OA', 'Une rotation de 90°'],
      ok: 0,
      explain: 'Dire que O est le milieu de [AA\'] est la définition même de la symétrie centrale de centre O (demi-tour autour de O).',
      svg: '<svg viewBox="0 0 260 155" width="250"><line x1="42" y1="108" x2="218" y2="48" stroke="#334155" stroke-width="2.4"/><circle cx="42" cy="108" r="4.5" fill="#2563eb"/><circle cx="130" cy="78" r="4.5" fill="#dc2626"/><circle cx="218" cy="48" r="4.5" fill="#16a34a"/><line x1="84" y1="88" x2="88" y2="99" stroke="#dc2626" stroke-width="2.2"/><line x1="172" y1="58" x2="176" y2="69" stroke="#dc2626" stroke-width="2.2"/><text x="34" y="126" font-size="13" font-weight="900">A</text><text x="130" y="98" text-anchor="middle" font-size="13" font-weight="900" fill="#dc2626">O</text><text x="216" y="38" font-size="13" font-weight="900" fill="#15803d">A\'</text></svg>'
    },
    {
      id: 'cod18', ch: 'Aire & Hauteur',
      q: 'Pour calculer l’aire du triangle ABC = (Base × Hauteur) ÷ 2 avec la base [BC], quelle longueur est la HAUTEUR ?',
      opts: ['Le côté [AB]', 'Le segment [AH] (perpendiculaire à (BC) codé par l’angle droit)', 'Le côté [AC]'],
      ok: 1,
      explain: 'La hauteur doit TOUJOURS être perpendiculaire à la base choisie ! Le carré d’angle droit en H désigne sans ambiguïté [AH].',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="44,126 220,126 108,30" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2"/><line x1="108" y1="30" x2="108" y2="126" stroke="#dc2626" stroke-width="2.4" stroke-dasharray="5,3"/><rect x="108" y="114" width="12" height="12" fill="none" stroke="#dc2626" stroke-width="1.8"/><text x="108" y="22" text-anchor="middle" font-size="12" font-weight="900">A</text><text x="32" y="132" font-size="12" font-weight="900">B</text><text x="226" y="132" font-size="12" font-weight="900">C</text><text x="108" y="143" text-anchor="middle" font-size="12" font-weight="900" fill="#dc2626">H</text></svg>'
    },
    {
      id: 'cod19', ch: 'Thalès (Papillon)',
      q: 'Les droites (AB) et (CD) sont parallèles (flèches rouges) et (AD), (BC) se coupent en O. Quel rapport est égal à OA / OD ?',
      opts: ['OB / OC et AB / CD', 'OC / OB et CD / AB', 'OA / OB'],
      ok: 0,
      explain: 'En configuration papillon, on garde le même triangle en haut (OAB) et le second en bas (ODC) : OA/OD = OB/OC = AB/CD.',
      svg: '<svg viewBox="0 0 260 155" width="250"><polygon points="44,32 198,32 130,82" fill="rgba(37,99,235,0.16)" stroke="#2563eb" stroke-width="2"/><polygon points="130,82 88,132 214,132" fill="rgba(220,38,38,0.14)" stroke="#dc2626" stroke-width="2"/><text x="122" y="28" font-size="11" font-weight="900" fill="#dc2626">➤</text><text x="150" y="136" font-size="11" font-weight="900" fill="#dc2626">➤</text><text x="32" y="34" font-size="12" font-weight="900">A</text><text x="204" y="34" font-size="12" font-weight="900">B</text><text x="140" y="84" font-size="12" font-weight="900">O</text><text x="74" y="138" font-size="12" font-weight="900">C</text><text x="220" y="138" font-size="12" font-weight="900">D</text></svg>'
    },
    {
      id: 'cod20', ch: 'Angles & Droite plate',
      q: 'Les points A, O, B sont alignés (angle plat = 180°) et l’angle AÔC = 65°. Quelle est la mesure de BÔC ?',
      opts: ['25° (90° − 65°)', '115° (180° − 65°)', '65°'],
      ok: 1,
      explain: 'Deux angles supplémentaires sur une droite forment un angle plat de 180° : BÔC = 180° − 65° = 115°.',
      svg: '<svg viewBox="0 0 260 155" width="250"><line x1="30" y1="118" x2="230" y2="118" stroke="#1e293b" stroke-width="2.6"/><line x1="130" y1="118" x2="88" y2="36" stroke="#2563eb" stroke-width="2.6"/><path d="M 98 118 A 32 32 0 0 1 115 89" fill="none" stroke="#ea580c" stroke-width="2.6"/><text x="82" y="102" font-size="12" font-weight="900" fill="#ea580c">65°</text><text x="160" y="100" font-size="12" font-weight="900" fill="#15803d">?</text><text x="22" y="135" font-size="12" font-weight="900">A</text><text x="130" y="136" text-anchor="middle" font-size="12" font-weight="900">O</text><text x="228" y="135" font-size="12" font-weight="900">B</text><text x="80" y="30" font-size="12" font-weight="900">C</text></svg>'
    }
  ];

  const codSt = { targetId: 'stuCodagesWrap', idx: 0, picked: null, okCnt: 0, doneMap: {} };

  function renderCodagesUI(targetId) {
    if (targetId) codSt.targetId = targetId;
    const host = document.getElementById(codSt.targetId);
    if (!host) return;
    const item = CODAGES_20[codSt.idx % CODAGES_20.length];
    const answered = codSt.picked !== null;
    const isOk = answered && codSt.picked === item.ok;
    const doneCnt = Object.keys(codSt.doneMap).length;

    host.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <strong style="font-size:1rem; color:#1e1b4b;">📐 Atelier « Lire les codages d’une figure » (20 figures pièges)</strong>
          <div style="font-size:0.78rem; color:#475569; font-weight:700;">Figure ${codSt.idx + 1} / ${CODAGES_20.length} (${esc(item.ch)}) • ✅ ${doneCnt} validée${doneCnt > 1 ? 's' : ''}</div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_V241._codGo(${(codSt.idx + CODAGES_20.length - 1) % CODAGES_20.length})">◀</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_V241._codGo(${(codSt.idx + 1) % CODAGES_20.length})">▶</button>
        </div>
      </div>

      <div style="background:#ffffff; border:1.8px solid #cbd5e1; border-radius:15px; padding:12px; display:flex; flex-direction:column; align-items:center; gap:8px;">
        ${item.svg}
        <div style="font-size:0.98rem; font-weight:900; color:#0f172a; text-align:center;">${esc(item.q)}</div>
      </div>

      <div style="display:flex; flex-direction:column; gap:7px;">
        ${item.opts.map((opt, idx) => {
          let bg = '#ffffff', bd = '#cbd5e1', col = '#0f172a';
          if (answered) {
            if (idx === item.ok) { bg = '#dcfce7'; bd = '#16a34a'; col = '#14532d'; }
            else if (idx === codSt.picked) { bg = '#fef2f2'; bd = '#dc2626'; col = '#991b1b'; }
          }
          return `<button type="button" ${answered ? 'disabled' : ''} onclick="window.PH_V241._codPick(${idx})" style="text-align:left; padding:10px 13px; border-radius:11px; border:2px solid ${bd}; background:${bg}; color:${col}; font-size:0.88rem; font-weight:800; cursor:${answered ? 'default' : 'pointer'}; font-family:inherit;">
            ${answered && idx === item.ok ? '✅ ' : (answered && idx === codSt.picked ? '❌ ' : '🔹 ')}${esc(opt)}
          </button>`;
        }).join('')}
      </div>

      ${answered ? `
        <div style="background:${isOk ? '#f0fdf4' : '#fffbeb'}; border:1.8px solid ${isOk ? '#16a34a' : '#f59e0b'}; border-radius:12px; padding:10px 13px; display:flex; flex-direction:column; gap:7px;">
          <div style="font-size:0.88rem; font-weight:900; color:${isOk ? '#14532d' : '#92400e'};">${isOk ? '🏆 Exact (+15 XP) !' : '🔎 Attention au piège visuel !'}</div>
          <div style="font-size:0.85rem; font-weight:700; color:#1e293b; line-height:1.45;">💡 ${esc(item.explain)}</div>
          <div style="display:flex; justify-content:flex-end;">
            <button type="button" class="btn btn-primary" onclick="window.PH_V241._codGo(${(codSt.idx + 1) % CODAGES_20.length})">Figure suivante →</button>
          </div>
        </div>` : ''}`;
  }

  /* ==========================================================================
   * 2. 🎙️ ATELIER « EXPLIQUER À L'ORAL » (18 SUJETS • 100 % LOCAL RGPD)
   * ========================================================================== */
  const ORAL_18 = [
    { id: 'or01', ch: 'Puissances', q: 'Explique à l’oral pourquoi 10⁻³ n’est PAS un nombre négatif.', model: 'Un exposant négatif ne met pas de signe moins devant le nombre : il signifie qu’on divise par 10³. Donc 10⁻³ = 1 / 1000 = 0,001, qui est tout petit mais strictement positif.' },
    { id: 'or02', ch: 'Fractions', q: 'Explique pourquoi on n’a PAS le droit d’écrire 1/2 + 1/3 = 2/5.', model: 'Pour additionner des fractions, il faut des parts de même taille, donc le même dénominateur. Ici 1/2 = 3/6 et 1/3 = 2/6, donc la somme vaut 5/6 (et non 2/5, qui est même plus petit que 1/2 !).' },
    { id: 'or03', ch: 'Pythagore', q: 'Comment savoir si on doit faire une ADDITION ou une SOUSTRACTION dans Pythagore ?', model: 'Je repère d’abord l’hypoténuse, qui est le plus grand côté en face de l’angle droit. Si je cherche l’hypoténuse, j’additionne les carrés ; si je cherche un côté de l’angle droit, je soustrais au carré de l’hypoténuse.' },
    { id: 'or04', ch: 'Relatifs', q: 'Explique la différence entre (−3)² et −3².', model: 'Dans (−3)², le carré porte sur toute la parenthèse donc (−3) × (−3) = +9. Dans −3², seul le 3 est au carré donc −(3 × 3) = −9.' },
    { id: 'or05', ch: 'Relatifs', q: 'Pourquoi (−3) × (−4) donne +12, alors que (−3) + (−4) donne −7 ?', model: 'En addition, on cumule deux pertes : perdre 3 puis perdre 4 fait perdre 7 (−7). En multiplication, la règle des signes s’applique : deux nombres de même signe donnent un produit positif (+12).' },
    { id: 'or06', ch: 'Fractions', q: 'Explique la différence entre l’OPPOSÉ et l’INVERSE de 3/4.', model: 'Deux nombres opposés ont une somme égale à 0 : l’opposé de 3/4 est −3/4. Deux nombres inverses ont un produit égal à 1 : l’inverse de 3/4 est 4/3.' },
    { id: 'or07', ch: 'Littéral', q: 'Explique pourquoi 3x + 5 ne peut PAS se simplifier en 8x.', model: 'On ne peut regrouper que des termes de la même famille : 3x représente 3 paquets de x et 5 représente 5 unités simples. On ne peut pas additionner des boîtes x avec des poids 1.' },
    { id: 'or08', ch: 'Équations', q: 'Comment expliquer la résolution d’une équation avec l’image d’une balance ?', model: 'Une égalité est une balance en équilibre. Pour isoler x, on doit toujours appliquer exactement la même opération inverse sur les deux plateaux en même temps pour conserver l’équilibre.' },
    { id: 'or09', ch: 'Thalès', q: 'Quelles conditions dois-tu vérifier AVANT d’écrire les égalités de Thalès ?', model: 'Il faut deux droites sécantes (points alignés) et surtout deux droites PARALLÈLES. Ensuite j’écris les 3 rapports en mettant toujours le petit triangle au numérateur et le grand au dénominateur.' },
    { id: 'or10', ch: 'Cosinus', q: 'Explique pourquoi le cosinus d’un angle aigu est toujours compris entre 0 et 1.', model: 'Le cosinus est le quotient du côté adjacent par l’hypoténuse. Comme l’hypoténuse est toujours le plus grand côté du triangle rectangle, on divise un nombre plus petit par un plus grand, donc le résultat est entre 0 et 1.' },
    { id: 'or11', ch: 'Volumes', q: 'Pourquoi divise-t-on par 3 pour le volume d’une pyramide ou d’un cône ?', model: 'Parce qu’il faut exactement 3 pyramides (ou 3 cônes) de même base et même hauteur pour remplir un prisme (ou un cylindre) à ras bord. Donc V = (Aire de la base × hauteur) ÷ 3.' },
    { id: 'or12', ch: 'Durées', q: 'Explique pourquoi 1 h 30 min vaut 1,5 h et NON 1,3 h.', model: 'Parce qu’une heure compte 60 minutes et non 100 ! 30 minutes représentent la moitié d’une heure, soit 30 ÷ 60 = 0,5 h. Donc 1 h 30 min = 1,5 h.' },
    { id: 'or13', ch: 'Statistiques', q: 'Quelle est la différence entre la MOYENNE et la MÉDIANE d’une série de notes ?', model: 'La moyenne partage la somme de toutes les notes de façon équitable mais elle est sensible aux notes extrêmes. La médiane est la valeur centrale de la série ordonnée : la moitié des élèves est en dessous, l’autre au-dessus.' },
    { id: 'or14', ch: 'Probabilités', q: 'Si j’ai lancé une pièce équilibrée 5 fois et obtenu 5 fois Pile, ai-je plus de chances d’obtenir Face au 6e lancer ?', model: 'Non ! La pièce n’a pas de mémoire : les lancers sont indépendants. La probabilité d’obtenir Face reste exactement 1/2 (soit 50 %).' },
    { id: 'or15', ch: 'Pourcentages', q: 'Un article augmente de 10 % puis baisse de 10 %. Revient-il à son prix initial ? Explique.', model: 'Non ! La baisse de 10 % s’applique sur le prix déjà augmenté, donc on retire un peu plus que ce qu’on avait ajouté : × 1,10 × 0,90 = × 0,99 (il baisse de 1 %).' },
    { id: 'or16', ch: 'Arithmétique', q: 'Explique pourquoi 1 n’est pas un nombre premier et pourquoi 2 est le seul nombre premier pair.', model: 'Un nombre premier doit avoir exactement deux diviseurs positifs distincts : 1 n’a qu’un seul diviseur (lui-même). Et tous les nombres pairs supérieurs à 2 sont divisibles par 2, donc ils ont au moins 3 diviseurs.' },
    { id: 'or17', ch: 'Triangles égaux', q: 'Explique pourquoi deux triangles ayant les 3 mêmes angles ne sont pas forcément égaux.', model: 'Si on zoome sur un triangle, ses 3 angles ne changent pas mais ses côtés grandissent : ils sont semblables mais pas superposables. Pour prouver qu’ils sont égaux, il faut au moins une longueur égale (CCC, CAC ou ACA).' },
    { id: 'or18', ch: 'Pythagore (Réciproque)', q: 'Pourquoi doit-on faire deux calculs SÉPARÉS pour la réciproque de Pythagore ?', model: 'Parce qu’on ne sait pas encore si le triangle est rectangle, donc on n’a pas le droit d’écrire le signe « = » dès le départ ! On calcule d’une part le carré du plus grand côté, d’autre part la somme des deux autres carrés, puis on compare.' }
  ];

  const orSt = {
    targetId: 'stuOralWrap',
    idx: 0,
    recording: false,
    fallbackTimer: null,
    mediaRecorder: null,
    mediaStream: null,
    chunks: [],
    audioUrl: '',
    elapsedSec: 0,
    checks: [false, false, false],
    showModel: false,
    validated: false,
    doneMap: {},
    micNotice: ''
  };

  function _orCleanupAudio() {
    if (orSt.fallbackTimer) { clearInterval(orSt.fallbackTimer); orSt.fallbackTimer = null; }
    if (orSt.mediaStream) { try { orSt.mediaStream.getTracks().forEach(t => t.stop()); } catch (e) {} orSt.mediaStream = null; }
    orSt.mediaRecorder = null;
    orSt.recording = false;
  }

  function _orLoad(i) {
    _orCleanupAudio();
    if (orSt.audioUrl) { try { URL.revokeObjectURL(orSt.audioUrl); } catch (e) {} orSt.audioUrl = ''; }
    orSt.idx = (i + ORAL_18.length) % ORAL_18.length;
    orSt.elapsedSec = 0;
    orSt.checks = [false, false, false];
    orSt.showModel = false;
    orSt.validated = false;
    orSt.micNotice = '';
  }

  async function startOralRec() {
    if (orSt.recording) { stopOralRec(); return; }
    _orCleanupAudio();
    if (orSt.audioUrl) { try { URL.revokeObjectURL(orSt.audioUrl); } catch (e) {} orSt.audioUrl = ''; }
    orSt.elapsedSec = 0;
    orSt.micNotice = '';

    const startClock = () => {
      orSt.recording = true;
      orSt.fallbackTimer = setInterval(() => {
        orSt.elapsedSec++;
        const el = document.getElementById('phOralSecLbl');
        if (el) el.textContent = `${orSt.elapsedSec} s`;
        if (orSt.elapsedSec >= 60) stopOralRec();
      }, 1000);
      renderOralStudioUI();
    };

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        orSt.mediaStream = stream;
        orSt.chunks = [];
        const rec = new MediaRecorder(stream);
        orSt.mediaRecorder = rec;
        rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) orSt.chunks.push(e.data); };
        rec.onstop = () => {
          const blob = new Blob(orSt.chunks, { type: rec.mimeType || 'audio/webm' });
          if (blob.size > 0) orSt.audioUrl = URL.createObjectURL(blob);
          _orCleanupAudio();
          renderOralStudioUI();
        };
        rec.start();
        startClock();
        return;
      } catch (e) {
        orSt.micNotice = 'Micro non autorisé ou indisponible : mode Chrono Oral silencieux activé (parle à voix haute puis auto-évalue-toi !).';
      }
    } else {
      orSt.micNotice = 'Mode Chrono Oral activé (parle à voix haute 20–40 s puis vérifie les 3 critères).';
    }
    startClock();
  }

  function stopOralRec() {
    if (orSt.mediaRecorder && orSt.mediaRecorder.state !== 'inactive') {
      try { orSt.mediaRecorder.stop(); return; } catch (e) {}
    }
    _orCleanupAudio();
    renderOralStudioUI();
  }

  function renderOralStudioUI(targetId) {
    if (targetId) orSt.targetId = targetId;
    const host = document.getElementById(orSt.targetId);
    if (!host) return;
    const item = ORAL_18[orSt.idx];
    const doneCnt = Object.keys(orSt.doneMap).length;
    const criteria = [
      'J’ai cité un exemple précis ou les données du problème.',
      'J’ai utilisé le bon vocabulaire / la propriété mathématique exacte.',
      'Ma conclusion répond clairement et en une phrase à la question.'
    ];
    const checkedCnt = orSt.checks.filter(Boolean).length;

    host.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <div>
          <strong style="font-size:1rem; color:#1e1b4b;">🎙️ Atelier « Expliquer à l’oral » (18 sujets • 100 % local RGPD)</strong>
          <div style="font-size:0.78rem; color:#475569; font-weight:700;">Sujet ${orSt.idx + 1} / ${ORAL_18.length} (${esc(item.ch)}) • ✅ ${doneCnt} validé${doneCnt > 1 ? 's' : ''} • 🔒 Aucun audio envoyé sur serveur</div>
        </div>
        <div style="display:flex; gap:6px;">
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_V241._orGo(${orSt.idx - 1})">◀</button>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.78rem;" onclick="window.PH_V241._orGo(${orSt.idx + 1})">▶</button>
        </div>
      </div>

      <div style="background:#eef2ff; border:1.8px solid #a5b4fc; border-left:5px solid #4f46e5; border-radius:14px; padding:14px 16px; text-align:center;">
        <div style="font-size:0.74rem; font-weight:900; color:#4338ca; text-transform:uppercase;">🎯 Explique en 20 à 40 secondes comme à un camarade :</div>
        <div style="font-size:1.12rem; font-weight:900; color:#0f172a; margin-top:4px; line-height:1.4;">${_ff(item.q)}</div>
      </div>

      <div style="background:#f8fafc; border:1.6px solid #cbd5e1; border-radius:14px; padding:13px; display:flex; flex-direction:column; gap:10px; align-items:center;">
        <div style="display:flex; gap:9px; flex-wrap:wrap; align-items:center; justify-content:center;">
          <button type="button" class="btn ${orSt.recording ? 'btn-danger' : 'btn-primary'}" style="padding:10px 20px; font-weight:900; font-size:0.94rem;" onclick="window.PH_V241._orToggleRec()">
            ${orSt.recording ? `⏹️ Arrêter (<span id="phOralSecLbl">${orSt.elapsedSec} s</span>)` : '🎙️ Enregistrer ma réponse (100 % local)'}
          </button>
          <button type="button" class="btn btn-secondary" style="padding:9px 14px; font-size:0.84rem;" onclick="window.PH_V241._orToggleModel()">${orSt.showModel ? '🙈 Masquer le modèle' : '👁️ Voir un modèle oral'}</button>
        </div>

        ${orSt.micNotice ? `<div style="font-size:0.77rem; font-weight:700; color:#b45309;">ℹ️ ${esc(orSt.micNotice)}</div>` : ''}

        ${orSt.audioUrl ? `
          <div style="display:flex; flex-direction:column; align-items:center; gap:5px; width:100%;">
            <span style="font-size:0.78rem; font-weight:800; color:#15803d;">🎧 Réécoute ton explication (${orSt.elapsedSec} s) — stockée uniquement sur ton appareil :</span>
            <audio controls src="${orSt.audioUrl}" style="width:100%; max-width:400px;"></audio>
          </div>` : ''}
      </div>

      ${orSt.showModel ? `
        <div style="background:#f0fdf4; border:1.8px solid #86efac; border-radius:13px; padding:11px 14px; display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <strong style="font-size:0.84rem; color:#14532d;">✨ Exemple de réponse orale attendue :</strong>
            ${window.PH_TTS && window.PH_TTS.isSupported && window.PH_TTS.isSupported()
              ? `<button type="button" class="ph-tts-inline-btn" data-tts-label="🔊 Écouter le modèle" data-tts-stop-label="⏹️ Stop" onclick="window.PH_TTS.speak(${JSON.stringify(item.model)}, this)">🔊 Écouter le modèle</button>` : ''}
          </div>
          <div style="font-size:0.88rem; font-weight:700; color:#0f172a; line-height:1.5;">« ${_ff(item.model)} »</div>
        </div>` : ''}

      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:13px; padding:11px 14px; display:flex; flex-direction:column; gap:7px;">
        <strong style="font-size:0.84rem; color:#1e3a8a;">✅ Auto-évaluation de mon oral (${checkedCnt} / 3 critères) :</strong>
        ${criteria.map((c, idx) => `
          <label style="display:flex; align-items:center; gap:8px; font-size:0.84rem; font-weight:700; color:#334155; cursor:pointer;">
            <input type="checkbox" ${orSt.checks[idx] ? 'checked' : ''} onchange="window.PH_V241._orCheck(${idx}, this.checked)" style="width:17px; height:17px;">
            <span>${esc(c)}</span>
          </label>`).join('')}
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:4px;">
          <button type="button" class="btn btn-success" ${checkedCnt < 2 ? 'disabled' : ''} style="font-weight:900;" onclick="window.PH_V241._orValidate()">🏆 Valider mon oral (+25 XP)</button>
          <button type="button" class="btn btn-secondary" onclick="window.PH_V241._orGo(${orSt.idx + 1})">Sujet suivant →</button>
        </div>
        ${orSt.validated ? `<div style="font-size:0.84rem; font-weight:900; color:#15803d;">🎉 Bravo ! Oral validé et enregistré (+25 XP).</div>` : ''}
      </div>`;
  }

  /* ==========================================================================
   * 3. 🗳️ SONDAGE FLASH LIVE CLASSE ↔ TBI (100 % RGPD • ZÉRO MIGRATION SQL)
   * ========================================================================== */
  const LIVE_POLL_BANK = [
    { q: 'Que vaut −3² (sans parenthèses) ?', opts: ['+9', '−9', '−6', '+6'], ok: 1 },
    { q: 'Que vaut (−3)² (avec parenthèses) ?', opts: ['+9', '−9', '−6', '+6'], ok: 0 },
    { q: 'Que vaut −5 + (−4) ?', opts: ['+9', '−9', '−1', '+1'], ok: 1 },
    { q: 'Que vaut (−5) × (−4) ?', opts: ['+20', '−20', '−9', '+9'], ok: 0 },
    { q: 'Que vaut 1/2 + 1/3 ?', opts: ['2/5', '5/6', '1/6', '2/6'], ok: 1 },
    { q: 'Quel est l’INVERSE de 3/4 ?', opts: ['−3/4', '4/3', '−4/3', '0,75'], ok: 1 },
    { q: 'Le nombre 10⁻³ est égal à…', opts: ['−1 000', '−0,001', '0,001', '−30'], ok: 2 },
    { q: 'Que vaut 10³ × 10² ?', opts: ['10⁵', '10⁶', '100⁵', '10¹'], ok: 0 },
    { q: 'Peut-on réduire 3x + 5 en 8x ?', opts: ['Vrai', 'Faux'], ok: 1 },
    { q: 'Que vaut x × x ?', opts: ['2x', 'x²', '2x²', 'x + 2'], ok: 1 },
    { q: 'Développer −(2x − 7) donne…', opts: ['−2x − 7', '−2x + 7', '2x − 7', '−9x'], ok: 1 },
    { q: 'Dans un triangle ABC rectangle en A, quelle est l’hypoténuse ?', opts: ['[AB]', '[AC]', '[BC]'], ok: 2 },
    { q: '1 h 30 min en heures décimales vaut…', opts: ['1,3 h', '1,5 h', '1,30 h', '90 h'], ok: 1 },
    { q: 'Une baisse de 20 % correspond au coefficient multiplicateur…', opts: ['× 0,20', '× 0,80', '× 1,20', '÷ 20'], ok: 1 },
    { q: 'Pour le volume d’un cône ou d’une pyramide, on divise par…', opts: ['2', '3', '4', 'On ne divise pas'], ok: 1 },
    { q: 'Le cosinus d’un angle aigu peut-il valoir 1,2 ?', opts: ['Vrai', 'Faux (toujours entre 0 et 1)'], ok: 1 },
    { q: 'La médiane de la série « 15 ; 8 ; 12 » est…', opts: ['8', '12', '15', '11,6'], ok: 1 },
    { q: '1 dm³ correspond exactement à…', opts: ['1 mL', '10 cL', '1 L', '1 000 L'], ok: 2 },
    { q: 'Le nombre 1 est-il un nombre premier ?', opts: ['Oui', 'Non (un seul diviseur)'], ok: 1 },
    { q: 'Deux triangles ayant les 3 mêmes angles sont forcément égaux.', opts: ['Vrai', 'Faux (seulement semblables)'], ok: 1 }
  ];

  const pollSt = {
    bankIdx: 0,
    clsCode: 'ALL',
    question: LIVE_POLL_BANK[0].q,
    options: [...LIVE_POLL_BANK[0].opts],
    correctIdx: LIVE_POLL_BANK[0].ok,
    activePollId: '',
    revealed: false,
    autoPoll: true,
    pollTimer: null,
    startedAt: 0,
    votes: [0, 0, 0, 0], // comptes en direct (Cloud + Ardoises locales)
    manualVotes: [0, 0, 0, 0],
    totalVoters: 0,
    statusMsg: 'Choisis une question puis clique sur « 🚀 Lancer en Live » (Cloud) ou clique sur les barres (mode Ardoises hors-ligne).',
    isPublishing: false
  };

  function _stopPollTimer() {
    if (pollSt.pollTimer) { clearInterval(pollSt.pollTimer); pollSt.pollTimer = null; }
  }

  function _loadPollPreset(idx) {
    pollSt.bankIdx = (idx + LIVE_POLL_BANK.length) % LIVE_POLL_BANK.length;
    const item = LIVE_POLL_BANK[pollSt.bankIdx];
    pollSt.question = item.q;
    pollSt.options = [...item.opts];
    pollSt.correctIdx = item.ok;
    pollSt.revealed = false;
    pollSt.manualVotes = item.opts.map(() => 0);
    pollSt.votes = item.opts.map(() => 0);
    pollSt.totalVoters = 0;
  }

  async function publishLivePoll(isActive) {
    const sec = (typeof window.getTeacherSecret === 'function') ? window.getTeacherSecret() : '';
    const isCloud = !!(window.PH_CLOUD && window.PH_CLOUD.isConfigured && window.PH_CLOUD.isConfigured() && sec && navigator.onLine);
    const pollId = isActive ? (pollSt.activePollId || ('POLL_' + Date.now().toString(36).toUpperCase())) : '';
    if (isActive) {
      pollSt.activePollId = pollId;
      pollSt.revealed = false;
      pollSt.manualVotes = pollSt.options.map(() => 0);
      pollSt.votes = pollSt.options.map(() => 0);
      pollSt.totalVoters = 0;
    } else {
      _stopPollTimer();
    }

    const payload = isActive ? {
      active: true,
      id: pollId,
      question: String(pollSt.question || '').trim().slice(0, 200),
      options: pollSt.options.filter(Boolean).slice(0, 4),
      correctIdx: pollSt.correctIdx,
      revealed: !!pollSt.revealed,
      createdAt: new Date().toISOString()
    } : null;

    if (isCloud && window.PH_ACCESS && window.PH_ACCESS.publishLivePollForClass) {
      pollSt.isPublishing = true;
      pollSt.statusMsg = isActive ? '⏳ Publication du sondage Live sur les appareils élèves…' : '⏳ Clôture du sondage Live…';
      renderLivePollTbi();
      try {
        await window.PH_ACCESS.publishLivePollForClass(pollSt.clsCode, payload);
        pollSt.statusMsg = isActive
          ? `🟢 Sondage Live ACTIF (${pollSt.clsCode === 'ALL' ? 'Toutes classes' : pollSt.clsCode}) ! Les élèves votent sur eleves.html…`
          : '⏹️ Sondage clôturé sur tous les appareils élèves.';
        if (isActive && pollSt.autoPoll) {
          _stopPollTimer();
          pollSt.startedAt = Date.now();
          pollSt.pollTimer = setInterval(() => {
            if (Date.now() - (pollSt.startedAt || 0) > 600000) {
              _stopPollTimer();
              pollSt.autoPoll = false;
              pollSt.statusMsg = '⏸️ Actualisation automatique mise en pause après 10 min (clique « 🔄 Actualiser » ou « ▶️ Auto »).';
              renderLivePollTbi();
              return;
            }
            fetchLivePollVotes();
          }, 7500);
        }
      } catch (e) {
        pollSt.statusMsg = `⚠️ Erreur Cloud (${e.message || e}) — tu peux utiliser les boutons +1 en mode Ardoises hors-ligne.`;
      }
      pollSt.isPublishing = false;
      if (!isActive) pollSt.activePollId = '';
      renderLivePollTbi();
    } else {
      pollSt.statusMsg = isActive
        ? '🟡 Mode Ardoises / Hors-ligne actif : clique sur « +1 » sur les barres A/B/C/D pour compter les réponses de la classe !'
        : '⏹️ Sondage arrêté.';
      if (!isActive) pollSt.activePollId = '';
      renderLivePollTbi();
    }
  }

  async function revealLivePollAnswer() {
    pollSt.revealed = !pollSt.revealed;
    beep(840, 0.12);
    if (pollSt.activePollId && window.PH_ACCESS && window.PH_ACCESS.publishLivePollForClass && navigator.onLine) {
      try {
        await window.PH_ACCESS.publishLivePollForClass(pollSt.clsCode, {
          active: true,
          id: pollSt.activePollId,
          question: pollSt.question,
          options: pollSt.options.filter(Boolean).slice(0, 4),
          correctIdx: pollSt.correctIdx,
          revealed: pollSt.revealed,
          createdAt: new Date().toISOString()
        });
      } catch (e) {}
    }
    renderLivePollTbi();
  }

  async function fetchLivePollVotes() {
    if (!pollSt.activePollId) return;
    const sec = (typeof window.getTeacherSecret === 'function') ? window.getTeacherSecret() : '';
    if (!window.PH_CLOUD || !window.PH_CLOUD.dispatchAction || !sec || !navigator.onLine) return;
    try {
      const res = await window.PH_CLOUD.dispatchAction('teacher_dashboard', { p_teacher_secret: sec }, sec);
      const logs = (res && Array.isArray(res.logs)) ? res.logs : [];
      const latestByStu = {};
      logs.forEach(l => {
        if (String(l.activity_type || '') !== 'LIVE_POLL') return;
        if (String(l.activity_id || '') !== pollSt.activePollId) return;
        const sc = String(l.student_code || '').toUpperCase();
        if (!sc) return;
        const ts = l.created_at ? Date.parse(l.created_at) : 0;
        if (!latestByStu[sc] || ts >= latestByStu[sc].ts) {
          latestByStu[sc] = { ts, choice: Number(l.score) };
        }
      });
      const counts = pollSt.options.map((_, i) => Number(pollSt.manualVotes[i]) || 0);
      Object.values(latestByStu).forEach(v => {
        if (v.choice >= 0 && v.choice < counts.length) counts[v.choice]++;
      });
      pollSt.votes = counts;
      pollSt.totalVoters = counts.reduce((s, n) => s + n, 0);
      renderLivePollTbi();
    } catch (e) {}
  }

  function openLivePollTbi() {
    let ov = document.getElementById('phLivePollTbiOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phLivePollTbiOverlay';
      ov.className = 'flash-overlay';
      ov.style.zIndex = '488';
      document.body.appendChild(ov);
    }
    ov.classList.add('open');
    renderLivePollTbi();
  }

  function closeLivePollTbi() {
    _stopPollTimer();
    const ov = document.getElementById('phLivePollTbiOverlay');
    if (ov) ov.classList.remove('open');
  }

  function renderLivePollTbi() {
    const ov = document.getElementById('phLivePollTbiOverlay');
    if (!ov) return;
    const letters = ['A', 'B', 'C', 'D'];
    const barColors = ['#2563eb', '#d97706', '#7c3aed', '#db2777'];
    const clsList = (typeof appState !== 'undefined' && Array.isArray(appState.classes))
      ? appState.classes.map(c => ({ name: c.name, code: typeof inferClassCodeFromName === 'function' ? inferClassCodeFromName(c.name) : c.name }))
      : [];
    const tot = pollSt.votes.reduce((s, n) => s + n, 0);
    const maxV = Math.max(1, ...pollSt.votes);

    ov.innerHTML = `
      <header class="flash-topbar" style="border-bottom:4px solid #f59e0b;">
        <div class="flash-topbar-title">
          <span>🗳️ <strong>Sondage Flash Live TBI</strong> — Histogramme anonyme en temps réel</span>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
          <select class="hub-select" style="padding:4px 8px; font-size:0.78rem; font-weight:800;" onchange="window.PH_V241._pollCls(this.value)">
            <option value="ALL" ${pollSt.clsCode === 'ALL' ? 'selected' : ''}>Toutes classes</option>
            ${clsList.map(c => `<option value="${esc(c.code)}" ${pollSt.clsCode === c.code ? 'selected' : ''}>${esc(c.name)} (${esc(c.code)})</option>`).join('')}
          </select>
          <button type="button" class="btn btn-secondary" style="font-size:0.78rem;" onclick="window.PH_V241._pollNext()">🎲 Question suivante (${pollSt.bankIdx + 1}/${LIVE_POLL_BANK.length})</button>
          <button type="button" class="btn btn-pdf" onclick="window.PH_V241.closeLivePoll()">✕ Fermer</button>
        </div>
      </header>

      <div class="flash-body" style="padding:18px 24px; width:100%; overflow:auto;">
        <div style="width:100%; max-width:980px; display:flex; flex-direction:column; gap:14px;">

          <!-- Éditeur rapide de question -->
          <div style="background:var(--bg-card,#ffffff); border:2px solid #f59e0b; border-radius:16px; padding:14px 18px; display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <input type="text" value="${esc(pollSt.question)}" placeholder="Question du sondage…" oninput="window.PH_V241._pollEditQ(this.value)" style="flex:1; min-width:240px; padding:8px 12px; border:1.8px solid #cbd5e1; border-radius:10px; font-size:1.05rem; font-weight:900; font-family:inherit;">
              ${!pollSt.activePollId
                ? `<button type="button" class="btn btn-success" style="padding:9px 18px; font-weight:900; font-size:0.9rem;" onclick="window.PH_V241._pollStart()">🚀 Lancer en Live</button>`
                : `<button type="button" class="btn btn-primary" style="padding:8px 14px; font-weight:900;" onclick="window.PH_V241._pollFetch()">🔄 Actualiser (${tot})</button>
                   <button type="button" class="btn btn-secondary" style="padding:8px 11px; font-size:0.8rem;" onclick="window.PH_V241._pollToggleAuto()" title="Mettre en pause ou reprendre l'actualisation automatique (7,5 s)">${pollSt.autoPoll ? '⏸️ Auto' : '▶️ Auto'}</button>
                   <button type="button" class="btn btn-danger" style="padding:8px 14px; font-weight:900;" onclick="window.PH_V241._pollStop()">⏹️ Clôturer</button>`}
              <button type="button" class="btn btn-secondary" style="padding:8px 14px; font-weight:900;" onclick="window.PH_V241._pollReveal()">${pollSt.revealed ? '🙈 Masquer réponse' : '👁️ Révéler réponse'}</button>
            </div>
            <div style="font-size:0.8rem; font-weight:800; color:#475569;">${esc(pollSt.statusMsg)}</div>
          </div>

          <!-- Grande question + Histogramme anonyme en temps réel -->
          <div style="background:var(--bg-card,#ffffff); border:1.8px solid var(--border-color,#cbd5e1); border-radius:18px; padding:18px 22px; display:flex; flex-direction:column; gap:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <div style="font-size:1.45rem; font-weight:900; color:var(--text-main,#0f172a);">${_ff(pollSt.question)}</div>
              <span style="background:#eef2ff; color:#312e81; border:1.5px solid #a5b4fc; padding:4px 12px; border-radius:999px; font-size:0.9rem; font-weight:900;">👥 ${tot} réponse${tot > 1 ? 's' : ''}</span>
            </div>

            <div style="display:flex; flex-direction:column; gap:11px;">
              ${pollSt.options.map((opt, idx) => {
                const cnt = Number(pollSt.votes[idx]) || 0;
                const pct = tot > 0 ? Math.round((cnt / tot) * 100) : 0;
                const wPct = tot > 0 ? Math.max(4, Math.round((cnt / maxV) * 100)) : 0;
                const isOk = pollSt.revealed && idx === pollSt.correctIdx;
                const col = isOk ? '#16a34a' : barColors[idx % barColors.length];
                return `
                  <div style="border:2px solid ${isOk ? '#16a34a' : '#e2e8f0'}; background:${isOk ? '#f0fdf4' : '#f8fafc'}; border-radius:13px; padding:10px 14px; display:flex; flex-direction:column; gap:6px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                      <div style="display:flex; align-items:center; gap:9px; flex:1; min-width:180px;">
                        <span style="width:32px; height:32px; border-radius:9px; background:${col}; color:#ffffff; font-weight:900; font-size:1rem; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;">${letters[idx]}</span>
                        <input type="text" value="${esc(opt)}" onchange="window.PH_V241._pollEditOpt(${idx}, this.value)" style="flex:1; background:transparent; border:none; font-size:1.12rem; font-weight:900; color:#0f172a; font-family:inherit;">
                        ${isOk ? '<span style="background:#16a34a; color:#fff; padding:2px 9px; border-radius:999px; font-size:0.78rem; font-weight:900;">✅ BONNE RÉPONSE</span>' : ''}
                      </div>
                      <div style="display:flex; align-items:center; gap:8px;">
                        <strong style="font-size:1.15rem; color:${col}; min-width:86px; text-align:right;">${cnt} (${pct} %)</strong>
                        <button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.78rem;" title="Ajouter 1 vote manuel (mode Ardoises)" onclick="window.PH_V241._pollManual(${idx}, 1)">+1</button>
                        <button type="button" class="btn btn-secondary" style="padding:2px 8px; font-size:0.78rem;" title="Retirer 1 vote manuel" onclick="window.PH_V241._pollManual(${idx}, -1)">−1</button>
                      </div>
                    </div>
                    <div style="height:22px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
                      <div style="height:100%; width:${wPct}%; background:${col}; border-radius:999px; transition:width 0.35s ease;"></div>
                    </div>
                  </div>`;
              }).join('')}
            </div>

            <div style="font-size:0.78rem; color:#64748b; font-weight:700; text-align:center;">
              🔒 100 % anonyme au TBI : aucun nom d’élève affiché • Idéal pour lancer le débat scientifique avant de révéler la bonne réponse !
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ==================== MODALE TBI POUR CODAGES & ORAL ==================== */
  function openV241TbiModal(kind) {
    if (kind === 'livepoll') { openLivePollTbi(); return; }
    let ov = document.getElementById('phV241TbiOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phV241TbiOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:479; background:rgba(15,23,42,0.84); align-items:center; justify-content:center; padding:12px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    const title = kind === 'codages' ? '📐 Atelier « Lire les codages géométriques » (20 figures TBI)' : '🎙️ Atelier « Expliquer à l’oral » (18 sujets TBI)';
    ov.innerHTML = `
      <div class="v195-modal-card" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:860px; width:100%; max-height:92vh; overflow:auto; padding:16px 20px; box-shadow:0 24px 60px rgba(0,0,0,0.48); display:flex; flex-direction:column; gap:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong style="font-size:1.06rem; color:#1e3a8a;">${title}</strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phV241TbiOverlay').style.display='none'">✕ Fermer</button>
        </div>
        <div id="phV241TbiHost" style="display:flex; flex-direction:column; gap:11px;"></div>
      </div>`;
    ov.style.display = 'flex';
    if (kind === 'codages') renderCodagesUI('phV241TbiHost');
    else renderOralStudioUI('phV241TbiHost');
  }

  /* ==================== API PUBLIQUE ==================== */
  window.PH_V241 = {
    renderCodages: renderCodagesUI,
    renderOral: renderOralStudioUI,
    openTbiModal: openV241TbiModal,
    openLivePoll: openLivePollTbi,
    closeLivePoll: closeLivePollTbi,

    _codGo: (i) => { codSt.idx = i; codSt.picked = null; renderCodagesUI(); },
    _codPick: (idx) => {
      if (codSt.picked !== null) return;
      const item = CODAGES_20[codSt.idx % CODAGES_20.length];
      codSt.picked = idx;
      const ok = idx === item.ok;
      if (ok) {
        codSt.okCnt++;
        codSt.doneMap[item.id] = true;
        beep(840, 0.12);
        creditV241('ex_codages_geo', 'CODAGES_GEO', item.id, 1, 1, 15);
      } else {
        beep(240, 0.14);
      }
      renderCodagesUI();
    },

    _orGo: (i) => { _orLoad(i); renderOralStudioUI(); },
    _orToggleRec: () => { startOralRec(); },
    _orToggleModel: () => { orSt.showModel = !orSt.showModel; renderOralStudioUI(); },
    _orCheck: (idx, val) => { orSt.checks[idx] = !!val; renderOralStudioUI(); },
    _orValidate: () => {
      const item = ORAL_18[orSt.idx];
      orSt.validated = true;
      orSt.doneMap[item.id] = true;
      beep(880, 0.16);
      creditV241('ex_oral_maths', 'ORAL_MATHS', item.id, orSt.checks.filter(Boolean).length, 3, 25);
      renderOralStudioUI();
    },

    _pollCls: (c) => { pollSt.clsCode = c; renderLivePollTbi(); },
    _pollEditQ: (v) => { pollSt.question = v; },
    _pollEditOpt: (i, v) => { pollSt.options[i] = v; },
    _pollNext: () => { if (pollSt.activePollId) publishLivePoll(false); _loadPollPreset(pollSt.bankIdx + 1); renderLivePollTbi(); },
    _pollStart: () => { pollSt.activePollId = ''; publishLivePoll(true); },
    _pollStop: () => { publishLivePoll(false); },
    _pollReveal: () => { revealLivePollAnswer(); },
    _pollFetch: () => { fetchLivePollVotes(); },
    _pollToggleAuto: () => {
      pollSt.autoPoll = !pollSt.autoPoll;
      _stopPollTimer();
      if (pollSt.autoPoll && pollSt.activePollId) {
        pollSt.startedAt = Date.now();
        pollSt.pollTimer = setInterval(() => fetchLivePollVotes(), 7500);
      }
      renderLivePollTbi();
    },
    _pollManual: (idx, delta) => {
      pollSt.manualVotes[idx] = Math.max(0, (Number(pollSt.manualVotes[idx]) || 0) + delta);
      pollSt.votes[idx] = Math.max(0, (Number(pollSt.votes[idx]) || 0) + delta);
      pollSt.totalVoters = pollSt.votes.reduce((s, n) => s + n, 0);
      renderLivePollTbi();
    }
  };

  if (typeof window.registerCmdTool === 'function') {
    window.registerCmdTool({ id: 'tool_livepoll_v241', cat: '🗳️ TBI', icon: '🗳️', label: 'Sondage Flash Live Classe ↔ TBI (Histogramme anonyme)', kw: 'sondage poll live vote qcm histogramme tbi debat classe', run: openLivePollTbi });
    window.registerCmdTool({ id: 'tool_codages_v241',  cat: '📐 Géo', icon: '📐', label: 'Atelier « Lire les codages géométriques » (20 figures pièges)', kw: 'codages figure geometrie piege angle droit paralleles milieu', run: () => openV241TbiModal('codages') });
    window.registerCmdTool({ id: 'tool_oral_v241',     cat: '🎙️ Oral', icon: '🎙️', label: 'Atelier « Expliquer à l’oral » (18 sujets justification TBI)', kw: 'oral expliquer micro justification dnb raisonnement', run: () => openV241TbiModal('oral') });
  }
})();
