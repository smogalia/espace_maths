/* ==================== INITIALISATION ==================== */
loadAppState();
applyPrefsToUI();
renderHub();
updateClockAndSchedule();
setInterval(updateClockAndSchedule, 10000);

/* ==================== PWA (SERVICE WORKER & INSTALLATION HORS-LIGNE) ==================== */
let deferredPwaPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPwaPrompt = e;
  const btn = document.getElementById('btnPwaInstall');
  if (btn) btn.style.display = 'inline-flex';
});

window.addEventListener('appinstalled', () => {
  deferredPwaPrompt = null;
  const btn = document.getElementById('btnPwaInstall');
  if (btn) btn.style.display = 'none';
});

async function promptPwaInstall() {
  if (!deferredPwaPrompt) return;
  deferredPwaPrompt.prompt();
  try { await deferredPwaPrompt.userChoice; } catch (e) {}
  deferredPwaPrompt = null;
  const btn = document.getElementById('btnPwaInstall');
  if (btn) btn.style.display = 'none';
}

function showPwaUpdateBanner(waitingWorker) {
  if (!waitingWorker || document.getElementById('pwaUpdateBanner')) return;
  const banner = document.createElement('div');
  banner.id = 'pwaUpdateBanner';
  banner.setAttribute('role', 'status');
  banner.style.cssText = 'position:fixed; bottom:18px; right:18px; z-index:9999; background:#0f172a; color:#ffffff; border:2px solid #38bdf8; border-radius:14px; padding:12px 16px; display:flex; align-items:center; gap:12px; box-shadow:0 12px 32px rgba(15,23,42,0.35); font-size:0.88rem; font-weight:700; max-width:92vw;';
  banner.innerHTML = `
    <span>🚀 Nouvelle version disponible (cache mis à jour)</span>
    <button type="button" class="btn btn-primary" style="padding:6px 12px; font-size:0.82rem;" id="btnApplyPwaUpdate">Mettre à jour</button>
    <button type="button" style="background:none; border:none; color:#94a3b8; cursor:pointer; font-size:1rem; font-weight:900;" aria-label="Fermer" onclick="this.parentElement.remove()">✕</button>`;
  document.body.appendChild(banner);
  const btn = document.getElementById('btnApplyPwaUpdate');
  if (btn) {
    btn.addEventListener('click', () => {
      btn.disabled = true;
      btn.textContent = 'Mise à jour...';
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    });
  }
}

if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
  let pwaRefreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (pwaRefreshing) return;
    pwaRefreshing = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        showPwaUpdateBanner(reg.waiting);
      }
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            showPwaUpdateBanner(newWorker);
          }
        });
      });
      // Vérification périodique discrète (toutes les 60 min)
      setInterval(() => { reg.update().catch(() => {}); }, 60 * 60 * 1000);
    }).catch(() => {});
  });
}

// Restaurer l'état replié du bandeau Essentiels de séance (v209)
try {
  if (localStorage.getItem('ph_maths4e_hub_ess_min_v1') === '1') {
    const g = document.getElementById('hubEssentialsGrid');
    const b = document.getElementById('btnToggleHubEss');
    if (g) g.style.display = 'none';
    if (b) b.textContent = 'Afficher ▾';
  }
} catch (e) {}
