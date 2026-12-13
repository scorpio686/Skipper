// Sélecteur de thème Automatique / Clair / Sombre, partagé par la popup et la page de confidentialité.
// Le choix est mémorisé localement (clé « skipper-theme ») ; theme.js l'applique avant le premier affichage.
(() => {
  const KEY = 'skipper-theme';
  const root = document.documentElement;
  const radios = document.querySelectorAll('input[name="theme"]');

  function apply(theme) {
    if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
    else delete root.dataset.theme;
    for (const radio of radios) radio.checked = radio.value === (theme || 'auto');
  }

  let current = 'auto';
  try { current = localStorage.getItem(KEY) || 'auto'; } catch { /* auto */ }
  apply(current);

  for (const radio of radios) {
    radio.addEventListener('change', () => {
      apply(radio.value);
      try { localStorage.setItem(KEY, radio.value); } catch { /* choix non mémorisé */ }
    });
  }

  // Un changement fait dans une autre page de l'extension s'applique ici aussi.
  addEventListener('storage', event => {
    if (event.key === KEY) apply(event.newValue);
  });
})();
