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

if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
