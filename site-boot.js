// --- boot.js ---
function initialiseApp() {
  initialiseLanguageScreen();
  bindNavigationDismissal();
  bindModalDismissal();
  bindMotionPreferenceChanges();
  bindSafetyRecovery();
  document.querySelectorAll(".language[data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      chooseLanguage(button.dataset.lang, true);
      window.scrollTo({ top: 0 });
      $("#main").focus({ preventScroll: true });
    });
  });
  window.addEventListener("popstate", () => {
    if (app.hidden) return;
    if (location.hash.startsWith("#guide-") && ["home", "guide"].includes(page)) return;
    page = validPage(location.hash.slice(1));
    render();
  });
  startNewsRotation();
  startSafetyUpdates();
  refreshSafety();
}

initialiseApp();
