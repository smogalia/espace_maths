/* ==========================================================================
 * MODULE DIDACTIQUE, LUDO-PÉDAGOGIE, ERGONOMIE & RGPD — COLLÈGE PAUL HERMANN (v208)
 * 1. Détecteur d'erreurs diagnostiques (5 chapitres clés 4e : Relatifs, Fractions,
 *    Pythagore, Calcul littéral / Équations, Puissances)
 * 2. Indices gradués en 3 paliers (Méthode -> Démarrage -> Exemple analogue)
 * 3. Auto-vérification mathématique intelligente (réduit le biais d'auto-déclaration)
 * 4. Bandeau d'accueil guidé « Ma mission maintenant » (3 cartes d'action)
 * 5. Vitrine unifiée « Salle des Trophées » (3 familles) & Cohérence Objectifs/Boss
 * 6. Modale « Mentions RGPD » pour les familles et l'établissement
 * ========================================================================== */
(function () {
  function _esc(s) {
    if (typeof escapeHtml === 'function') return escapeHtml(s);
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function _strip(html) {
    if (typeof stripHtmlToPlain === 'function') return stripHtmlToPlain(html);
    return String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function _parseNum(s) {
    const clean = String(s || '').trim()
      .replace(/\s+/g, '').replace(/−|–/g, '-').replace(',', '.');
    if (/^-?\d+(?:\.\d+)?$/.test(clean)) return parseFloat(clean);
    const fm = clean.match(/^(-?\d+)\/(-?\d+)$/);
    if (fm && Number(fm[2]) !== 0) return Number(fm[1]) / Number(fm[2]);
    return NaN;
  }

  /* ==================== 1. DÉTECTEUR D'ERREURS DIAGNOSTIQUES 4e ==================== */
  function diagnoseMathError4e(questionHtml, userVal, expectedHtml, topicHint) {
    const q = _strip(questionHtml);
    const exp = _strip(expectedHtml);
    const u = String(userVal || '').trim();
    if (!u) return null;

    const uNorm = u.replace(/\s+/g, '').replace(/−|–/g, '-').replace(',', '.').toLowerCase();
    const eNorm = exp.replace(/\s+/g, '').replace(/−|–/g, '-').replace(',', '.').toLowerCase();
    const uNum = _parseNum(uNorm);
    const eNum = _parseNum(eNorm);
    const hay = (q + ' ' + String(topicHint || '')).toLowerCase();

    // A. Piège des relatifs : −a² vs (−a)²
    if (/-\s*\d+\s*²|-\s*\d+\^2/.test(q.replace(/−/g, '-')) && !/\(\s*-\s*\d+\s*\)\s*²/.test(q.replace(/−/g, '-'))) {
      if (!isNaN(uNum) && !isNaN(eNum) && uNum === -eNum && uNum > 0) {
        return {
          tag: 'Piège du carré sans parenthèses',
          msg: 'Sans parenthèses, le carré ne s’applique qu’au nombre, pas au signe « − » : −5² = −(5 × 5) = −25 (alors que (−5)² = +25).'
        };
      }
    }

    // B. Relatifs : règle des signes ×/÷ utilisée dans une addition/soustraction (−a − b = +(a+b))
    const relAdd = q.replace(/−/g, '-').match(/-\s*(\d+)\s*(?:\+\s*\(\s*-\s*(\d+)\s*\)|-\s*(\d+))/);
    if (relAdd && !/[×÷*]/.test(q)) {
      const a = Number(relAdd[1]), b = Number(relAdd[2] || relAdd[3]);
      if (!isNaN(uNum) && !isNaN(eNum) && eNum === -(a + b) && uNum === (a + b)) {
        return {
          tag: 'Confusion addition / multiplication de relatifs',
          msg: `Attention ! La règle « moins par moins = plus » ne vaut QUE pour × et ÷. En addition/soustraction, on cumule deux pertes : −${a} − ${b} = −${a + b}.`
        };
      }
    }

    // C. Erreur de signe simple (exactement l'opposé)
    if (!isNaN(uNum) && !isNaN(eNum) && eNum !== 0 && Math.abs(uNum + eNum) < 1e-6) {
      return {
        tag: 'Erreur de signe (résultat opposé)',
        msg: `Ta valeur numérique (${Math.abs(uNum).toString().replace('.', ',')}) est bonne, mais le signe est inversé ! Vérifie le signe du résultat attendu.`
      };
    }

    // D. Fractions : addition naïve num+num / den+den
    const frAdd = q.match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
    if (frAdd) {
      const n1 = Number(frAdd[1]), d1 = Number(frAdd[2]), n2 = Number(frAdd[3]), d2 = Number(frAdd[4]);
      const naive = `${n1 + n2}/${d1 + d2}`;
      if (uNorm === naive) {
        return {
          tag: 'Addition naïve des dénominateurs',
          msg: `On n’additionne JAMAIS les dénominateurs entre eux ! On met d’abord au même dénominateur, puis on additionne uniquement les numérateurs.`
        };
      }
    }

    // E. Pythagore : oubli de la racine carrée √
    if (hay.includes('pythagore') || hay.includes('hypot') || hay.includes('rectangle')) {
      if (!isNaN(uNum) && !isNaN(eNum) && eNum > 1 && Math.abs(uNum - (eNum * eNum)) < 0.15) {
        return {
          tag: 'Oubli de la racine carrée (√)',
          msg: `Tu as trouvé le carré de la longueur (${uNum}), il ne te manquait plus que la dernière étape : prendre la racine carrée √${uNum} = ${exp} !`
        };
      }
    }

    // F. Puissances : confusion a^n = a × n ou 10^a × 10^b = 10^(a×b)
    const powMul = q.match(/10\^?([²³⁴⁵⁶⁷⁸⁹\d-]+)\s*[×*]\s*10\^?([²³⁴⁵⁶⁷⁸⁹\d-]+)/);
    if (hay.includes('puissance') || powMul) {
      const sm = q.match(/(\d)\s*³/);
      if (sm && !isNaN(uNum) && uNum === Number(sm[1]) * 3) {
        return {
          tag: 'Confusion puissance / multiplication',
          msg: `Attention : ${sm[1]}³ signifie ${sm[1]} × ${sm[1]} × ${sm[1]} (et non ${sm[1]} × 3).`
        };
      }
      if (uNorm.includes('^') && eNorm.includes('^')) {
        return {
          tag: 'Règle sur les exposants',
          msg: 'Rappel : pour multiplier deux puissances de 10, on ADDITIONNE les exposants ; pour diviser, on SOUSTRAIT les exposants.'
        };
      }
    }

    // G. Calcul littéral : fusion illégale ax + b -> (a+b)x
    if (hay.includes('rédui') || hay.includes('développ') || hay.includes('littéral') || /x/.test(eNorm)) {
      if (/^\d+x$/.test(uNorm) && /x[+-]\d+/.test(eNorm)) {
        return {
          tag: 'Termes de familles différentes mélangés',
          msg: 'On ne peut pas additionner des « x » avec des nombres seuls (comme des pommes et des euros) ! Garde-les séparés.'
        };
      }
      if (hay.includes('développ') && /x/.test(uNorm) && /x/.test(eNorm)) {
        return {
          tag: 'Distributivité incomplète',
          msg: 'Pense à distribuer le facteur devant la parenthèse aux DEUX termes à l’intérieur : k(a + b) = k×a + k×b.'
        };
      }
    }

    // H. Division de fractions : oubli d'inverser la 2e fraction
    const frDiv = q.match(/(\d+)\s*\/\s*(\d+)\s*[÷:]\s*(\d+)\s*\/\s*(\d+)/);
    if (frDiv) {
      const n1 = Number(frDiv[1]), d1 = Number(frDiv[2]), n2 = Number(frDiv[3]), d2 = Number(frDiv[4]);
      const directVal = (d1 * d2) ? ((n1 * n2) / (d1 * d2)) : NaN;
      if (!isNaN(uNum) && !isNaN(directVal) && !isNaN(eNum) && Math.abs(uNum - directVal) < 0.01 && Math.abs(eNum - directVal) > 0.01) {
        return {
          tag: 'Division de fractions : 2e fraction non inversée',
          msg: `Diviser par ${n2}/${d2}, c’est MULTIPLIER par son inverse ${d2}/${n2} ! Retourne bien la deuxième fraction avant de multiplier.`
        };
      }
    }

    // I. Tables de multiplication (a × b) : confusion + / × ou glissement d'un cran
    const tblMul = q.match(/(?:^|\s)(\d{1,2})\s*[×*]\s*(\d{1,2})(?:\s|=|$|\?)/);
    if (tblMul && !hay.includes('puissance') && !hay.includes('x')) {
      const a = Number(tblMul[1]), b = Number(tblMul[2]);
      if (a >= 2 && a <= 12 && b >= 2 && b <= 12 && !isNaN(uNum) && eNum === a * b) {
        if (uNum === a + b) {
          return {
            tag: 'Confusion addition / multiplication',
            msg: `Tu as additionné (${a} + ${b} = ${a + b}) au lieu de multiplier ! ${a} × ${b} signifie ${a} paquets de ${b} = ${a * b}.`
          };
        }
        if (Math.abs(uNum - a * b) === a || Math.abs(uNum - a * b) === b) {
          return {
            tag: 'Décalage d’un cran dans la table',
            msg: `Tu es tout proche (à 1 cran dans la table) ! Repars d’un repère connu : par exemple ${a} × ${b} = ${a * b}.`
          };
        }
        if (a >= 6 && b >= 6) {
          return {
            tag: 'Grande table à ancrer (6 à 9)',
            msg: `Astuce rapide : ${a} × ${b} = ${a * b} (pense à décomposer : par ex. ×9 = ×10 − 1×le nombre, ou ×6 = ×5 + 1×le nombre).`
          };
        }
      }
    }

    // J. Conversions d'unités & durées (base 60 vs base 100, facteur 10/100/1000)
    if (hay.includes('converti') || /(km|cm|mm|kg|cl|ml|cm²|m²|cm³|dm³|min)/.test(hay) || /\d+\s*h\s*\d+/.test(q)) {
      const hm = q.match(/(\d+)\s*h\s*(\d{1,2})/);
      if (hm && !isNaN(uNum)) {
        const hh = Number(hm[1]), mm = Number(hm[2]);
        if (uNum === hh * 100 + mm) {
          return {
            tag: 'Piège des durées (base 60, pas 100 !)',
            msg: `Attention : 1 heure = 60 minutes (et non 100 min) ! Donc ${hh} h ${mm} min = ${hh} × 60 + ${mm} = ${hh * 60 + mm} min.`
          };
        }
      }
      if (!isNaN(uNum) && !isNaN(eNum) && uNum > 0 && eNum > 0) {
        const ratio = uNum > eNum ? (uNum / eNum) : (eNum / uNum);
        const nearPow10 = [10, 100, 1000].find(p => Math.abs(ratio - p) < 0.005);
        if (nearPow10) {
          return {
            tag: `Décalage de conversion (facteur ${nearPow10})`,
            msg: `Tes chiffres sont bons, mais tu t’es décalé d’un facteur ${nearPow10} ! Vérifie le tableau de conversion (longueurs : 1 colonne/rang, aires : 2 colonnes/rang, volumes : 3 colonnes/rang).`
          };
        }
      }
    }

    // K. Pourcentages d'évolution (oubli d'appliquer la hausse/baisse ou mauvais sens)
    if (hay.includes('%') || hay.includes('pourcent') || hay.includes('réduction') || hay.includes('augmentation') || hay.includes('solde')) {
      const pctM = q.match(/(\d+(?:[,.]\d+)?)\s*%/);
      const prixM = q.match(/(\d+(?:[,.]\d+)?)\s*€/);
      if (pctM && prixM && !isNaN(uNum) && !isNaN(eNum)) {
        const pct = parseFloat(pctM[1].replace(',', '.'));
        const prix = parseFloat(prixM[1].replace(',', '.'));
        const delta = (prix * pct) / 100;
        if (Math.abs(uNum - delta) < 0.05 && Math.abs(eNum - delta) > 0.5) {
          return {
            tag: 'Montant de l’évolution ≠ Nouveau prix',
            msg: `Tu as calculé uniquement le montant de la variation (${String(Number(delta.toFixed(2))).replace('.', ',')} €) ! Il faut ensuite l’ajouter ou le soustraire au prix de départ (${prix} €).`
          };
        }
        if ((hay.includes('réduction') || hay.includes('baisse') || hay.includes('remise')) && Math.abs(uNum - (prix + delta)) < 0.05) {
          return {
            tag: 'Sens inversé (hausse au lieu de baisse)',
            msg: `C’est une RÉDUCTION : le nouveau prix doit être PLUS PETIT que ${prix} €. Il faut soustraire ${String(Number(delta.toFixed(2))).replace('.', ',')} € (ou multiplier par 1 − ${pct}/100).`
          };
        }
        if ((hay.includes('augmentation') || hay.includes('hausse')) && Math.abs(uNum - (prix - delta)) < 0.05) {
          return {
            tag: 'Sens inversé (baisse au lieu de hausse)',
            msg: `C’est une AUGMENTATION : le nouveau prix doit être PLUS GRAND que ${prix} €. Il faut ajouter ${String(Number(delta.toFixed(2))).replace('.', ',')} € (ou multiplier par 1 + ${pct}/100).`
          };
        }
      }
    }

    // L. Théorème de Thalès (inversion du rapport petit/grand)
    if (hay.includes('thalès') || hay.includes('thales') || hay.includes('parallèles') || q.includes('//')) {
      if (!isNaN(uNum) && !isNaN(eNum) && uNum > 0 && eNum > 0) {
        return {
          tag: 'Ordre des rapports de Thalès',
          msg: 'Vérifie que les 3 rapports sont dans le MÊME sens (toujours Petit triangle / Grand triangle) puis vérifie la cohérence de la taille trouvée sur la figure.'
        };
      }
    }

    // M. Équations : oubli de l'opération inverse
    if (hay.includes('résous') || hay.includes('équation')) {
      return {
        tag: 'Méthode de résolution d’équation',
        msg: 'Pour isoler x, applique l’opération INVERSE des deux côtés du signe « = » (ajouter ↔ soustraire, multiplier ↔ diviser), puis vérifie en remplaçant x.'
      };
    }

    return null;
  }

  /* ==================== 2. INDICES GRADUÉS 1 -> 2 -> 3 ==================== */
  function getGraduatedHints4e(qObj, topicHint) {
    const q = _strip(qObj && qObj.question || '');
    const det = _strip(qObj && qObj.detail || '');
    const hay = (q + ' ' + String(topicHint || '') + ' ' + String(qObj && qObj.title || '')).toLowerCase();

    let h1 = 'Identifie d’abord le type de calcul ou de propriété demandée et les données utiles.';
    let h2 = det ? `Piste de démarrage : ${det.split(/[.!?;]/)[0]}.` : 'Pose la première étape de ton calcul au brouillon sans sauter d’étape.';
    let h3 = 'Vérifie l’ordre de grandeur et le signe de ton résultat avant de valider.';

    if (hay.includes('pythagore') || hay.includes('hypot')) {
      h1 = 'Repère d’abord l’hypoténuse (le côté en face de l’angle droit, toujours le plus grand).';
      h2 = 'Hypoténuse cherchée → on ADDITIONNE les carrés. Côté de l’angle droit cherché → on SOUSTRAIT (Hyp² − Côté²).';
      h3 = 'Exemple analogue : côtés 3 et 4 → 3² + 4² = 9 + 16 = 25, puis √25 = 5.';
    } else if (hay.includes('relatif') || /-\s*\d/.test(q.replace(/−/g, '-'))) {
      h1 = 'Regarde l’opération : est-ce une addition/soustraction (ascenseur) ou un produit/quotient (règle des signes) ?';
      h2 = 'Soustraire un négatif revient à ajouter son opposé : a − (−b) = a + b.';
      h3 = 'Exemples analogues : −4 − 6 = −10 ; (−4) × (−6) = +24 ; 3 − (−5) = 3 + 5 = 8.';
    } else if (hay.includes('fraction') || /\d+\/\d+/.test(q)) {
      h1 = 'Pour +/− : même dénominateur obligatoire. Pour × : num×num et dén×dén. Pour ÷ : multiplier par l’inverse.';
      h2 = det ? `Démarrage : ${det.split(/[.!?;]/)[0]}.` : 'Cherche un dénominateur commun (ou simplifie en croix avant de multiplier).';
      h3 = 'Exemple analogue : 1/2 + 1/4 = 2/4 + 1/4 = 3/4 ; et (2/3) × (3/5) = 2/5.';
    } else if (hay.includes('puissance') || /10\^|10[²³⁴⁵⁶⁷⁸⁹⁻]/.test(q)) {
      h1 = 'Utilise les règles d’exposants : 10ᵃ × 10ᵇ = 10ᵃ⁺ᵇ et 10ᵃ ÷ 10ᵇ = 10ᵃ⁻ᵇ.';
      h2 = 'En écriture scientifique : un seul chiffre non nul avant la virgule (entre 1 et 9), puis × 10ⁿ.';
      h3 = 'Exemple analogue : 10³ × 10⁴ = 10⁷ ; 4 500 = 4,5 × 10³.';
    } else if (hay.includes('équation') || hay.includes('résous')) {
      h1 = 'Objectif : isoler x seul d’un côté du signe « = » en faisant la même opération des deux côtés.';
      h2 = 'Enlève d’abord le terme ajouté/soustrait, puis divise par le coefficient devant x.';
      h3 = 'Exemple analogue : 3x + 4 = 19 → 3x = 15 → x = 15 ÷ 3 = 5.';
    } else if (hay.includes('développ') || hay.includes('factoris') || hay.includes('littéral') || hay.includes('rédui')) {
      h1 = 'Développer = distribuer k(a + b) = ka + kb. Réduire = regrouper les x² ensemble, les x ensemble, les nombres ensemble.';
      h2 = 'Fais bien attention aux signes devant chaque parenthèse ou chaque terme.';
      h3 = 'Exemple analogue : 4(x − 3) = 4x − 12 ; 5x + 2 − 2x + 7 = 3x + 9.';
    } else if (hay.includes('pourcent') || hay.includes('proportion') || hay.includes('croix') || hay.includes('ratio')) {
      h1 = 'Repère les grandeurs proportionnelles : passage à l’unité, coefficient ou produit en croix.';
      h2 = 'Pourcentages repères : 10 % = ÷10 ; 25 % = ÷4 ; 50 % = ÷2 ; +20 % = ×1,2 ; −20 % = ×0,8.';
      h3 = 'Exemple analogue : 25 % de 80 = 80 ÷ 4 = 20 ; +10 % sur 50 € = 50 × 1,1 = 55 €.';
    } else if (hay.includes('thalès') || hay.includes('thales')) {
      h1 = 'Vérifie le parallélisme, puis écris les 3 rapports égaux (petit triangle sur grand triangle).';
      h2 = 'Garde l’égalité contenant 3 longueurs connues et 1 inconnue, puis fais le produit en croix.';
      h3 = 'Exemple analogue : AM/AB = MN/BC → 2/6 = MN/12 → MN = (2 × 12) ÷ 6 = 4.';
    } else if (hay.includes('médiane') || hay.includes('moyenne') || hay.includes('étendue') || hay.includes('stat')) {
      h1 = 'Moyenne = somme ÷ effectif ; Étendue = Max − Min ; Médiane = valeur du milieu APRÈS tri.';
      h2 = 'Pour la médiane, n’oublie jamais de ranger les valeurs dans l’ordre croissant !';
      h3 = 'Exemple analogue : série 2 ; 5 ; 9 → médiane = 5, étendue = 9 − 2 = 7.';
    }

    return [
      { level: 1, label: '💡 Indice 1 (Méthode)', text: h1 },
      { level: 2, label: '🧭 Indice 2 (Démarrage)', text: h2 },
      { level: 3, label: '📝 Indice 3 (Exemple proche)', text: h3 }
    ];
  }

  function renderGraduatedHintsBlock(scopeKey, qObj, topicHint, currentLvl, onAdvanceExpr) {
    const hints = getGraduatedHints4e(qObj, topicHint);
    const lvl = Math.max(0, Math.min(3, Number(currentLvl) || 0));
    const shown = hints.slice(0, lvl);
    const nextBtn = lvl < 3
      ? `<button type="button" class="btn btn-secondary" style="padding:5px 11px; font-size:0.78rem; background:#fffbeb; color:#92400e; border:1px solid #fcd34d;" onclick="${onAdvanceExpr}">💡 ${lvl === 0 ? 'Besoin d’un coup de pouce ? (Indice 1/3)' : `Indice suivant (${lvl + 1}/3)`}</button>`
      : '';
    const cards = shown.map(h => `
      <div class="ph-hint-card">
        <strong>${_esc(h.label)} :</strong> ${_esc(h.text)}
      </div>`).join('');
    return `
      <div class="ph-hints-wrap" data-hint-scope="${_esc(scopeKey)}">
        ${cards}
        ${nextBtn ? `<div style="text-align:center;">${nextBtn}</div>` : ''}
      </div>`;
  }

  /* ==================== 3. AUTO-VÉRIFICATION MATHÉMATIQUE INTELLIGENTE ==================== */
  function evaluateStudentTypedAnswer(userVal, expectedHtml, qObj, topicHint) {
    const rawUser = String(userVal || '').trim();
    const expPlain = _strip(expectedHtml);
    const isNumericLike = /^[\s−\-+0-9.,/xXyY=^²³°%€a-zA-Z()√]+$/.test(expPlain) && expPlain.length <= 28 && !/\b(oui|non|car|donc|parce|droite|triangle|parall)\b/i.test(expPlain);

    if (!rawUser) {
      return { checked: false, ok: false, missingNote: null, diag: null, allowSelfOverride: true };
    }

    let ok = false;
    let missingNote = null;
    if (typeof window.checkFreeMathAnswer === 'function') {
      try {
        const res = window.checkFreeMathAnswer(rawUser, expPlain);
        ok = !!(res && res.ok);
        missingNote = (res && res.missingNote) || null;
      } catch (e) {}
    }
    if (!ok && typeof normMathAnswer === 'function') {
      const nu = normMathAnswer(rawUser);
      const ne = normMathAnswer(expPlain);
      if (nu && ne && (nu === ne || (ne.startsWith('x=') && nu === ne.slice(2)))) ok = true;
    }

    const diag = ok ? null : diagnoseMathError4e(qObj && qObj.question || '', rawUser, expectedHtml, topicHint);
    if (diag && diag.tag) {
      const cnt = recordDiagOccurrence(diag.tag);
      diag.count = cnt;
      const bridge = mapDiagTagToManip(diag.tag);
      if (bridge) {
        diag.manipId = bridge.manipId;
        diag.manipLabel = bridge.label;
      }
    }
    return {
      checked: true,
      ok,
      missingNote,
      diag,
      allowSelfOverride: !isNumericLike
    };
  }

  /* ==================== 4. BANDEAU D'ACCUEIL GUIDÉ « 3 ACTIONS » ==================== */
  const LS_STU_FOCUS_KEY = 'ph_maths4e_stu_focus_v1';
  const LS_STU_WELCOME_KEY = 'ph_maths4e_stu_welcome_done_v1';

  function getStudentFocusState() {
    const cfg = (window.PH_ACCESS && typeof window.PH_ACCESS.getFocusRepConfig === 'function')
      ? window.PH_ACCESS.getFocusRepConfig()
      : { enabled: true, locked: false };
    if (cfg.locked) return { isFocus: true, locked: true };
    const saved = localStorage.getItem(LS_STU_FOCUS_KEY);
    if (saved === '0') return { isFocus: false, locked: false };
    if (saved === '1') return { isFocus: true, locked: false };
    return { isFocus: !!cfg.enabled, locked: false };
  }

  function applyStudentFocusRepMode() {
    if (!document.body || !document.getElementById('studentMissionCards')) return;
    const fs = getStudentFocusState();
    document.body.classList.toggle('ph-stu-focus-mode', fs.isFocus);
    document.body.classList.toggle('ph-stu-focus-locked', fs.locked);
  }

  function toggleStudentFocusRepMode(forceState) {
    const cfg = (window.PH_ACCESS && typeof window.PH_ACCESS.getFocusRepConfig === 'function')
      ? window.PH_ACCESS.getFocusRepConfig()
      : { enabled: true, locked: false };
    if (cfg.locked) return;
    const cur = getStudentFocusState().isFocus;
    const next = typeof forceState === 'boolean' ? forceState : !cur;
    try { localStorage.setItem(LS_STU_FOCUS_KEY, next ? '1' : '0'); } catch (e) {}
    applyStudentFocusRepMode();
    renderStudentMissionCards();
  }

  function dismissStudentWelcomeGuide() {
    try { localStorage.setItem(LS_STU_WELCOME_KEY, '1'); } catch (e) {}
    renderStudentMissionCards();
  }

  window.applyStudentFocusRepMode = applyStudentFocusRepMode;
  window.toggleStudentFocusRepMode = toggleStudentFocusRepMode;
  window.dismissStudentWelcomeGuide = dismissStudentWelcomeGuide;

  function renderStudentMissionCards() {
    const host = document.getElementById('studentMissionCards');
    if (!host) return;
    applyStudentFocusRepMode();
    const focusSt = getStudentFocusState();

    const chList = (typeof CHAPTERS !== 'undefined' && Array.isArray(CHAPTERS)) ? CHAPTERS : [];
    const unlockedList = chList.filter(c => !(window.PH_ACCESS && window.PH_ACCESS.isChapterUnlocked) || window.PH_ACCESS.isChapterUnlocked(c.id));
    const explicitId = (window.PH_ACCESS && window.PH_ACCESS.getCurrentChapter) ? window.PH_ACCESS.getCurrentChapter() : '';
    const activeCh = (explicitId && unlockedList.find(c => c.id === explicitId)) || unlockedList[0] || chList[0] || { id: 'nombres-relatifs', tag: 'Ch. 3', title: 'Nombres relatifs' };
    const dcAcc = (window.PH_ACCESS && window.PH_ACCESS.getDevoirCommunAccess) ? window.PH_ACCESS.getDevoirCommunAccess() : { visible: true, corrige: true };
    const isNew = (window.PH_ACCESS && window.PH_ACCESS.isNewChapter) ? window.PH_ACCESS.isNewChapter(activeCh.id) : false;

    const weeklyM = (window.PH_ACCESS && window.PH_ACCESS.getWeeklyMission) ? window.PH_ACCESS.getWeeklyMission() : null;
    const weeklyTargetMap = {
      belts_tables: { lbl: '✖️ Ouvrir Tables (2–10)', fn: "if(typeof selectStudentBeltLevel==='function') selectStudentBeltLevel('tables_all'); defisSubTab='belts'; switchStudentTab('defis');" },
      belts_4e:     { lbl: '🥋 Ouvrir Ceintures',     fn: "defisSubTab='belts'; switchStudentTab('defis');" },
      daily:        { lbl: '📅 Lancer Défi du jour',  fn: "openStudentDailyChallenge();" },
      automatismes: { lbl: '⚡ Ouvrir Automatismes',  fn: "switchStudentTab('automatismes');" },
      exerciceurs:  { lbl: '🎮 Ouvrir Exerciseurs',   fn: "switchStudentTab('exerciceurs');" },
      aventure:     { lbl: '⛵ Ouvrir Parcours 4e',   fn: "switchStudentTab('aventure');" },
      redaction:    { lbl: '✍️ Ouvrir Rédaction',     fn: "defisSubTab='redaction'; switchStudentTab('defis');" },
      jeux:         { lbl: '🕹️ Ouvrir les Jeux',      fn: "switchStudentTab('jeux');" }
    };
    const wAct = weeklyM && weeklyM.target ? weeklyTargetMap[weeklyM.target] : null;
    const livePollBannerHtml = (window.PH_LIVE_POLL_STU && window.PH_LIVE_POLL_STU.getBannerHtml) ? window.PH_LIVE_POLL_STU.getBannerHtml() : '';
    const flashEvalBannerHtml = (window.PH_FLASH_EVAL && window.PH_FLASH_EVAL.getBannerHtml) ? window.PH_FLASH_EVAL.getBannerHtml() : '';
    const nextExamBannerHtml = (window.PH_V270 && window.PH_V270.getNextExamBannerHtml) ? window.PH_V270.getNextExamBannerHtml() : '';

    const weeklyBannerHtml = weeklyM ? `
      <div class="ph-weekly-mission-banner" role="region" aria-label="Mission de la semaine">
        <div class="ph-wm-left">
          <span class="ph-wm-kicker">📌 MISSION DE LA SEMAINE — TON PROFESSEUR</span>
          <div class="ph-wm-text">${_esc(weeklyM.text)}</div>
        </div>
        ${wAct ? `<button type="button" class="btn btn-primary ph-wm-btn" onclick="${wAct.fn}">${wAct.lbl} →</button>` : ''}
      </div>` : '';

    const hasCloudSession = !!(window.PH_CLOUD && typeof window.PH_CLOUD.getSession === 'function' && window.PH_CLOUD.getSession());
    const showWelcome = localStorage.getItem(LS_STU_WELCOME_KEY) !== '1';
    const welcomeCardHtml = showWelcome ? `
      <div id="studentFirstVisitBanner" class="stu-first-visit-card" role="region" aria-label="Guide première visite">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <strong style="font-size:0.93rem; color:#1e3a8a;">👋 Première visite ? Voici comment réviser en 3 étapes :</strong>
          <button type="button" class="btn btn-secondary" style="padding:2px 9px; font-size:0.74rem;" onclick="window.dismissStudentWelcomeGuide()" aria-label="Fermer ce guide">J’ai compris ✓</button>
        </div>
        <div class="stu-fv-steps">
          <span><strong>①</strong> ${hasCloudSession ? 'Ton code élève est connecté ✅' : 'Clique sur <b>☁️ Code élève</b> tout en haut si ton prof t’en a donné un.'}</span>
          <span><strong>②</strong> Ouvre <b>📘 Préparer mon D.S.</b> sur ton chapitre en cours (<b>${_esc(activeCh.tag)}</b>).</span>
          <span><strong>③</strong> Commence par <b>Je regarde un exemple</b>, puis <b>Avec de l’aide</b>, puis <b>Seul</b> !</span>
        </div>
      </div>` : '';

    const dailySt = typeof loadDailyStreak === 'function' ? loadDailyStreak() : { streak: 0 };
    const ltSum = typeof getLeitnerSummary === 'function' ? getLeitnerSummary() : { doneToday: false, dueCount: 0 };
    const nbBugs = typeof loadErrorNotebook === 'function' ? loadErrorNotebook().length : 0;
    const beltsDone = typeof loadStudentBelts === 'function' ? Object.keys(loadStudentBelts()).length : 0;
    const chEsc = String(activeCh.id || '').replace(/'/g, "\\'");

    host.innerHTML = `
      ${livePollBannerHtml}${flashEvalBannerHtml}${nextExamBannerHtml}${weeklyBannerHtml}${welcomeCardHtml}
      <div class="stu-focus-shell">
        <div class="stu-focus-head">
          <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
            <span class="ph-cur-ch-kicker">📍 CHAPITRE ACTIF</span>
            <strong style="font-size:0.98rem;">${_esc(activeCh.tag)} — ${_esc(activeCh.title)}</strong>
            ${isNew ? '<span class="ph-new-badge">Nouveau</span>' : ''}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            ${dcAcc.visible ? `<button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.75rem; font-weight:800;" onclick="window.PH_DC50_356 && window.PH_DC50_356.open()">📄 Devoir Commun (/50)</button>` : ''}
            ${!focusSt.locked ? `<button type="button" class="btn btn-secondary" style="padding:4px 10px; font-size:0.75rem; font-weight:800;" onclick="window.toggleStudentFocusRepMode()" title="Basculer entre l’Accueil Focus simple (3 cartes) et la vue complète (tous les onglets & jeux)">${focusSt.isFocus ? '🧰 + Tous les ateliers & jeux' : '🎯 Revenir au Mode Focus'}</button>` : '<span class="passport-pill" style="font-size:0.72rem; background:#ede9fe; color:#4c1d95;">🎯 Mode Focus Classe</span>'}
          </div>
        </div>

        <div class="stu-focus-3cards">
          <div class="stu-focus-card is-primary">
            <div class="stu-fc-step">1 • MON CONTRÔLE</div>
            <div class="stu-fc-title">📘 Préparer mon D.S.</div>
            <div class="stu-fc-desc">Cours Seyès, exemples pas-à-pas, 2 essais guidés, Tâches complexes &amp; D.S. blanc (/20).</div>
            <div class="stu-fc-actions">
              <button type="button" class="btn btn-primary" style="font-weight:900;" onclick="window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open('${chEsc}', 'sommaire')">Ouvrir ${_esc(activeCh.tag)} →</button>
              <button type="button" class="btn btn-secondary" style="font-size:0.76rem; font-weight:800;" onclick="window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open('${chEsc}', 'tache')">🧠 Tâche complexe</button>
              <button type="button" class="btn btn-secondary" style="font-size:0.76rem; font-weight:800;" onclick="window.PH_PREP_DS_356 && window.PH_PREP_DS_356.open('${chEsc}', 'ds')">📝 D.S. blanc</button>
            </div>
          </div>

          <div class="stu-focus-card is-amber">
            <div class="stu-fc-step">2 • 5 MIN PAR JOUR</div>
            <div class="stu-fc-title">⚡ Mes Automatismes</div>
            <div class="stu-fc-desc">${ltSum.doneToday ? '✅ Défi du jour validé' : '📅 Défi du jour (3 Q.)'} • 🔥 ${dailySt.streak || 0} j • 🥋 ${beltsDone}/10 ceintures</div>
            <div class="stu-fc-actions">
              <button type="button" class="btn btn-primary" style="background:#d97706; border-color:#d97706; font-weight:900;" onclick="openStudentDailyChallenge()">⚡ Lancer 5 min →</button>
              <button type="button" class="btn btn-secondary" style="font-size:0.76rem; font-weight:800;" onclick="defisSubTab='belts'; switchStudentTab('defis'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#defisPanel');">🥋 Ceintures</button>
              <button type="button" class="btn btn-secondary" style="font-size:0.76rem; font-weight:800;" onclick="switchStudentTab('automatismes'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#autoPanel');">⏱️ Flash</button>
            </div>
          </div>

          <div class="stu-focus-card is-emerald">
            <div class="stu-fc-step">3 • M’ENTRAÎNER</div>
            <div class="stu-fc-title">🎮 Exerciseurs &amp; Méthode</div>
            <div class="stu-fc-desc">12 Exerciseurs autonomes, 18 Rédactions guidées, 153 Trouve l’erreur${nbBugs > 0 ? ` • 🛠️ ${nbBugs} bug(s)` : ''}.</div>
            <div class="stu-fc-actions">
              <button type="button" class="btn btn-success" style="font-weight:900;" onclick="switchStudentTab('exerciceurs'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#portalGrid');">🎮 Exerciseurs</button>
              <button type="button" class="btn btn-secondary" style="font-size:0.76rem; font-weight:800;" onclick="defisSubTab='redaction'; switchStudentTab('defis'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#defisPanel');">✍️ Rédaction (18)</button>
              <button type="button" class="btn btn-secondary" style="font-size:0.76rem; font-weight:800;" onclick="defisSubTab='trouve_erreur'; if(typeof nextStuErrCopy==='function' && (typeof stuErrGame==='undefined' || !stuErrGame.cur)) nextStuErrCopy(); switchStudentTab('defis'); window.scrollToStudentWorkspace && window.scrollToStudentWorkspace('#defisPanel');">🕵️ Erreurs (153)</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ==================== 5. VITRINE UNIFIÉE « SALLE DES TROPHÉES » ==================== */
  function renderUnifiedTrophyRoomHtml() {
    const badges = typeof computeStudentBadges === 'function' ? computeStudentBadges() : [];
    const gamif = typeof loadBeltGamif === 'function' ? loadBeltGamif() : { badges: {} };
    const beltDefs = typeof BELT_BADGES_DEF !== 'undefined' ? BELT_BADGES_DEF : [];
    const beltsDone = typeof loadStudentBelts === 'function' ? Object.keys(loadStudentBelts()).length : 0;
    const cardsUnlocked = Math.min(10, beltsDone);

    const famReg = badges.filter(b => /Premier|Régulier|Mémoire/i.test(b.name));
    const famMeth = [
      ...badges.filter(b => /Rebond|Pilote|Œil/i.test(b.name)),
      ...beltDefs.map(d => ({ icon: d.emoji, name: d.name, desc: d.desc, ok: !!((gamif.badges && gamif.badges[d.id]) > 0) }))
    ];
    const famMait = badges.filter(b => /Boss|Memory|DNB|Ceintures|IA|Escape|Sprinter/i.test(b.name));

    const totAll = famReg.length + famMeth.length + famMait.length + 10;
    const totOk = famReg.filter(x => x.ok).length + famMeth.filter(x => x.ok).length + famMait.filter(x => x.ok).length + cardsUnlocked;
    const pct = totAll ? Math.round((totOk / totAll) * 100) : 0;

    const mkFam = (title, col, list) => `
      <div class="trophy-fam" style="border-top:4px solid ${col};">
        <div class="trophy-fam-hdr"><strong>${title}</strong><span>${list.filter(x => x.ok).length}/${list.length}</span></div>
        <div class="trophy-chips">
          ${list.map(x => `<span class="trophy-chip ${x.ok ? 'ok' : ''}" title="${_esc(x.desc)}">${x.icon} ${_esc(x.name)} ${x.ok ? '✅' : '🔒'}</span>`).join('')}
        </div>
      </div>`;

    return `
      <div class="boss-card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <div style="font-size:1.06rem; font-weight:900; color:#1e1b4b;">🏆 Salle des Trophées Unifiée (${totOk} / ${totAll} • ${pct} %)</div>
            <div style="font-size:0.8rem; color:#475569; font-weight:600;">Tous tes badges de régularité, de méthode, de maîtrise et tes ${cardsUnlocked}/10 cartes de Mathématiciens au même endroit.</div>
          </div>
          <span class="passport-pill" style="background:#fef3c7; color:#92400e; font-weight:900;">⭐ Progression globale : ${pct} %</span>
        </div>
        <div style="height:9px; background:#e2e8f0; border-radius:999px; overflow:hidden;">
          <div style="height:100%; width:${pct}%; background:linear-gradient(90deg,#f59e0b,#4f46e5,#16a34a);"></div>
        </div>
        <div class="trophy-fams-grid">
          ${mkFam('🔥 Régularité & Mémoire', '#f59e0b', famReg)}
          ${mkFam('🧠 Méthode & Persévérance', '#4f46e5', famMeth)}
          ${mkFam('👑 Maîtrise 4e & Défis', '#16a34a', famMait)}
        </div>
      </div>`;
  }

  /* ==================== 6. MODALE MENTIONS RGPD (FAMILLES & DPO) ==================== */
  function openRgpdNoticeModal() {
    let ov = document.getElementById('phRgpdOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'phRgpdOverlay';
      ov.style.cssText = 'display:none; position:fixed; inset:0; z-index:9850; background:rgba(15,23,42,0.82); align-items:center; justify-content:center; padding:14px;';
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.style.display = 'none'; });
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
      <div role="dialog" aria-modal="true" aria-labelledby="phRgpdTitle" style="background:#ffffff; color:#0f172a; border-radius:18px; max-width:620px; width:100%; max-height:90vh; overflow:auto; padding:20px 22px; box-shadow:0 24px 60px rgba(0,0,0,0.5); display:flex; flex-direction:column; gap:12px; font-family:system-ui,-apple-system,sans-serif;">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px solid #e2e8f0; padding-bottom:8px;">
          <strong id="phRgpdTitle" style="font-size:1.06rem; color:#0f172a;">🔒 Mentions RGPD &amp; Protection des Données — Maths 4<sup>e</sup></strong>
          <button type="button" class="btn btn-secondary" style="padding:4px 10px;" onclick="document.getElementById('phRgpdOverlay').style.display='none'">✕</button>
        </div>
        <div style="font-size:0.86rem; color:#334155; line-height:1.55; display:flex; flex-direction:column; gap:8px;">
          <p style="margin:0;"><strong>1. Finalité pédagogique uniquement :</strong> cet outil (Collège Paul Hermann) permet aux élèves de 4<sup>e</sup> de s’entraîner en mathématiques (exerciseurs, automatismes, ceintures de calcul, révisions) et de suivre leur progression.</p>
          <p style="margin:0;"><strong>2. Pseudonymisation stricte (zéro compte nominatif) :</strong> aucune adresse e-mail, aucun nom de famille, aucune date de naissance n’est collecté ni envoyé sur Internet. Chaque élève utilise un <strong>code anonyme</strong> (ex. <code>4A-7K2</code>). La table de correspondance <em>Code ↔ Nom</em> reste exclusivement sur le poste de l’enseignant.</p>
          <p style="margin:0;"><strong>3. Prénom d’accueil chiffré :</strong> lorsque le prénom est affiché sur le portail élève, il est chiffré à partir du code anonyme avant transmission, et reste illisible sans ce code.</p>
          <p style="margin:0;"><strong>4. Hébergement Union Européenne &amp; fonctionnement hors-ligne :</strong> la synchronisation optionnelle est hébergée sur serveur UE (Supabase EU) avec sauvegarde de sécurité maîtrisée par l’enseignant. Sans saisie de code, toutes les données restent à 100 % dans le navigateur de l’appareil.</p>
          <p style="margin:0;"><strong>5. Durée de conservation :</strong> l’ensemble des profils anonymes est purgé en fin d’année scolaire.</p>
          <p style="margin:0;"><strong>6. Droits des familles (RGPD) :</strong> vous pouvez à tout moment demander à l’enseignant de mathématiques la consultation ou la suppression immédiate des données associées au code anonyme de votre enfant, ou utiliser le portail sans saisir de code.</p>
        </div>
        <div style="display:flex; justify-content:flex-end; border-top:1px solid #e2e8f0; padding-top:8px;">
          <button type="button" class="btn btn-primary" onclick="document.getElementById('phRgpdOverlay').style.display='none'">✓ Fermer</button>
        </div>
      </div>`;
    ov.style.display = 'flex';
  }

  window.diagnoseMathError4e = diagnoseMathError4e;
  window.getGraduatedHints4e = getGraduatedHints4e;
  window.renderGraduatedHintsBlock = renderGraduatedHintsBlock;
  window.evaluateStudentTypedAnswer = evaluateStudentTypedAnswer;
  window.renderStudentMissionCards = renderStudentMissionCards;
  window.renderUnifiedTrophyRoomHtml = renderUnifiedTrophyRoomHtml;
  window.openRgpdNoticeModal = openRgpdNoticeModal;


  /* ==================== 6. 🔊 LECTURE AUDIO MATHÉMATIQUE (ACCESSIBILITÉ / MODE DYS — v220) ==================== */
  const TTS_SLOW_KEY = 'ph_maths4e_tts_slow_v1';
  let _phTtsActiveBtn = null;

  function isTtsSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function';
  }

  function isTtsSlow() {
    try {
      const saved = localStorage.getItem(TTS_SLOW_KEY);
      if (saved === '1') return true;
      if (saved === '0') return false;
      return !!(document.body && document.body.classList.contains('dys-mode'));
    } catch (e) { return false; }
  }

  function updateTtsSlowOptionUi() {
    const btn = document.getElementById('btnStudentTtsSlow');
    if (!btn) return;
    const slow = isTtsSlow();
    btn.classList.toggle('active', slow);
    btn.innerHTML = slow
      ? '<span>🐢 Lecture audio lente (Dys) : ON</span>'
      : '<span>🔊 Lecture audio : Vitesse normale</span>';
  }

  function toggleTtsSlow() {
    const next = !isTtsSlow();
    try { localStorage.setItem(TTS_SLOW_KEY, next ? '1' : '0'); } catch (e) {}
    updateTtsSlowOptionUi();
    if (typeof window.phUiToast === 'function') {
      window.phUiToast(next ? '🐢 Lecture audio lente activée (confort Dys).' : '⚡ Lecture audio en vitesse normale.');
    }
  }

  function mathHtmlToFrenchSpeech(rawHtmlOrText) {
    if (!rawHtmlOrText) return '';
    let s = String(rawHtmlOrText);
    try {
      const tmp = document.createElement('div');
      tmp.innerHTML = s;
      tmp.querySelectorAll('.ph-tts-btn, button.ph-tts-inline-btn, script, style').forEach(el => el.remove());
      tmp.querySelectorAll('.frac').forEach(el => {
        const num = el.querySelector('.num');
        const den = el.querySelector('.den');
        if (num && den) {
          el.replaceWith(document.createTextNode(` ${num.textContent.trim()} sur ${den.textContent.trim()} `));
        }
      });
      tmp.querySelectorAll('sup').forEach(el => {
        const t = el.textContent.trim();
        let spoken = ` puissance ${t} `;
        if (t === '2') spoken = ' au carré ';
        else if (t === '3') spoken = ' au cube ';
        else if (t === 'e' || t === 'ème' || t === 're' || t === 'er') spoken = t;
        el.replaceWith(document.createTextNode(spoken));
      });
      s = tmp.textContent || tmp.innerText || '';
    } catch (e) {
      s = s.replace(/<[^>]+>/g, ' ');
    }

    return s
      .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, ' ')
      .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 sur $2')
      .replace(/10\s*\^\s*([−-]?\d+)/g, '10 puissance $1')
      .replace(/(\w+)\s*\^\s*2\b/g, '$1 au carré')
      .replace(/(\w+)\s*\^\s*3\b/g, '$1 au cube')
      .replace(/\^/g, ' puissance ')
      .replace(/cm²/gi, ' centimètres carrés ')
      .replace(/m²/gi, ' mètres carrés ')
      .replace(/dm²/gi, ' décimètres carrés ')
      .replace(/mm²/gi, ' millimètres carrés ')
      .replace(/cm³/gi, ' centimètres cubes ')
      .replace(/m³/gi, ' mètres cubes ')
      .replace(/dm³/gi, ' décimètres cubes ')
      .replace(/km\/h/gi, ' kilomètres par heure ')
      .replace(/m\/s/gi, ' mètres par seconde ')
      .replace(/²/g, ' au carré ')
      .replace(/³/g, ' au cube ')
      .replace(/√/g, ' racine carrée de ')
      .replace(/×/g, ' fois ')
      .replace(/÷/g, ' divisé par ')
      .replace(/≤/g, ' inférieur ou égal à ')
      .replace(/≥/g, ' supérieur ou égal à ')
      .replace(/≠/g, ' différent de ')
      .replace(/≈/g, ' environ égal à ')
      .replace(/=/g, ' égal ')
      .replace(/π/g, ' pi ')
      .replace(/°/g, ' degrés ')
      .replace(/%/g, ' pour cent ')
      .replace(/€/g, ' euros ')
      .replace(/−/g, ' moins ')
      .replace(/(^|[\s(])-(\d)/g, '$1 moins $2')
      .replace(/\+/g, ' plus ')
      .replace(/\.\.\.|…/g, ' pointillés ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stopTts() {
    try { if (isTtsSupported()) window.speechSynthesis.cancel(); } catch (e) {}
    if (_phTtsActiveBtn) {
      _phTtsActiveBtn.classList.remove('is-speaking');
      const defLbl = _phTtsActiveBtn.dataset.ttsLabel || '🔊';
      _phTtsActiveBtn.textContent = defLbl;
      _phTtsActiveBtn = null;
    }
  }

  function pickFrenchVoice() {
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      return voices.find(v => /^fr[-_]FR/i.test(v.lang))
        || voices.find(v => /^fr/i.test(v.lang))
        || null;
    } catch (e) { return null; }
  }

  function speakMathHtml(rawHtmlOrText, btnEl) {
    if (!isTtsSupported()) {
      if (typeof window.phUiToast === 'function') window.phUiToast('🔇 Synthèse vocale non disponible sur ce navigateur.', 'warn');
      return;
    }
    const wasSame = !!(btnEl && _phTtsActiveBtn === btnEl && window.speechSynthesis.speaking);
    stopTts();
    if (wasSame) return;

    const spoken = mathHtmlToFrenchSpeech(rawHtmlOrText);
    if (!spoken) return;

    const utter = new SpeechSynthesisUtterance(spoken.slice(0, 950));
    utter.lang = 'fr-FR';
    utter.rate = isTtsSlow() ? 0.78 : 0.96;
    const frV = pickFrenchVoice();
    if (frV) utter.voice = frV;

    if (btnEl) {
      _phTtsActiveBtn = btnEl;
      btnEl.classList.add('is-speaking');
      btnEl.textContent = btnEl.dataset.ttsStopLabel || '⏹️ Stop';
    }
    utter.onend = () => stopTts();
    utter.onerror = () => stopTts();
    window.speechSynthesis.speak(utter);
  }

  function speakElement(elOrSelector, btnEl) {
    const el = typeof elOrSelector === 'string' ? document.querySelector(elOrSelector) : elOrSelector;
    if (!el) return;
    speakMathHtml(el.innerHTML, btnEl);
  }

  function decorateAudioBoxes(root) {
    if (!isTtsSupported()) return;
    const scope = root || document;
    const targets = scope.querySelectorAll('.auto-question-box, .sg-q-text');
    targets.forEach(box => {
      if (box.querySelector(':scope > .ph-tts-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ph-tts-btn';
      btn.dataset.ttsLabel = '🔊';
      btn.dataset.ttsStopLabel = '⏹️';
      btn.title = 'Écouter l’énoncé à voix haute (Confort / Dys)';
      btn.setAttribute('aria-label', 'Écouter l’énoncé à voix haute');
      btn.textContent = '🔊';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        speakElement(box, btn);
      });
      box.appendChild(btn);
    });
  }

  function initStudentTtsObserver() {
    if (!isTtsSupported() || document.getElementById('viewHub')) return;
    updateTtsSlowOptionUi();
    decorateAudioBoxes(document);
    try {
      const obs = new MutationObserver(() => {
        decorateAudioBoxes(document);
      });
      const mainEl = document.querySelector('main.portal-main') || document.body;
      if (mainEl) obs.observe(mainEl, { childList: true, subtree: true });
    } catch (e) {}
    window.addEventListener('pagehide', stopTts);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStudentTtsObserver);
  } else {
    initStudentTtsObserver();
  }

  window.PH_TTS = {
    isSupported: isTtsSupported,
    isSlow: isTtsSlow,
    toggleSlow: toggleTtsSlow,
    updateSlowUi: updateTtsSlowOptionUi,
    mathHtmlToFrenchSpeech,
    speak: speakMathHtml,
    speakElement,
    stop: stopTts,
    decorate: decorateAudioBoxes
  };
  window.toggleStudentTtsSlow = toggleTtsSlow;

  /* ==================== 7. 🔁 PONT DIAGNOSTIC -> ATELIER DE RÉPARATION (v231) ==================== */
  const DIAG_COUNT_KEY = 'ph_maths4e_diag_counts_v1';

  function recordDiagOccurrence(tag) {
    if (!tag) return 1;
    let map = {};
    try { map = JSON.parse(localStorage.getItem(DIAG_COUNT_KEY) || '{}') || {}; } catch (e) {}
    map[tag] = (Number(map[tag]) || 0) + 1;
    try { localStorage.setItem(DIAG_COUNT_KEY, JSON.stringify(map)); } catch (e) {}
    return map[tag];
  }

  function mapDiagTagToManip(tag) {
    const t = String(tag || '').toLowerCase();
    if (t.includes('relatif') || t.includes('signe') || t.includes('carré sans parenthèses')) {
      return { manipId: 'tokens', label: '🔴🟢 Atelier Relatifs (4 modes)' };
    }
    if (t.includes('dénominateur') || t.includes('fraction')) {
      return { manipId: 'frac_cutter', label: '🍕 Découpeuse de Fractions' };
    }
    if (t.includes('racine carrée') || t.includes('pythagore')) {
      return { manipId: 'pythagore', label: '📐 Pythagore par les Aires' };
    }
    if (t.includes('exposant') || t.includes('puissance') || t.includes('conversion')) {
      return { manipId: 'glisse', label: '📏 Glisse-Nombres & Conversions' };
    }
    if (t.includes('familles') || t.includes('distributivité')) {
      return { manipId: 'tiles', label: '🧱 Tuiles Algébriques v2' };
    }
    if (t.includes('équation')) {
      return { manipId: 'eqbal', label: '🎈 Balance aux Ballons Hélium' };
    }
    if (t.includes('thalès')) {
      return { manipId: 'thales', label: '🔺 Thalès Dynamique' };
    }
    if (t.includes('durées')) {
      return { manipId: 'vitesse', label: '🚗 Simulateur Vitesse & Durées' };
    }
    if (t.includes('évolution') || t.includes('hausse') || t.includes('baisse')) {
      return { manipId: 'propgraph', label: '⚖️ Proportionnalité & %' };
    }
    return null;
  }

  function renderDiagRepairCard(diag, extraStyle) {
    if (!diag) return '';
    const escH = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const count = Number(diag.count) || 1;
    const isRepeat = count >= 2;
    const btnHtml = diag.manipId
      ? `<div style="margin-top:6px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px;">
           ${isRepeat ? `<span style="font-size:0.74rem; font-weight:900; color:#9a3412; background:#ffedd5; border:1px solid #fdba74; padding:2px 8px; border-radius:999px;">⚠️ Piège rencontré ${count} fois</span>` : '<span></span>'}
           <button type="button" class="btn btn-primary" style="padding:4px 11px; font-size:0.76rem; background:#4f46e5; border-color:#4f46e5;" onclick="window.openManipLab && window.openManipLab('${escH(diag.manipId)}')">🛠️ Comprendre ce piège en 1 min (${escH(diag.manipLabel)})</button>
         </div>`
      : '';
    return `<div class="ph-diag-card" style="${extraStyle || ''}">
      <div><strong>🔎 Diagnostic (${escH(diag.tag)}) :</strong> ${escH(diag.msg)}</div>
      ${btnHtml}
    </div>`;
  }

  window.renderDiagRepairCard = renderDiagRepairCard;
  window.mapDiagTagToManip = mapDiagTagToManip;

})();
