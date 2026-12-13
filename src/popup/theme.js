// Chargé de façon bloquante dans <head> : applique le thème choisi avant le premier affichage, sans flash.
// « auto » (par défaut) laisse le CSS suivre prefers-color-scheme en direct.
(() => {
  let theme = 'auto';
  try { theme = localStorage.getItem('skipper-theme') || 'auto'; } catch { /* stockage indisponible : auto */ }
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
})();
