// Moteur commun : repère les boutons de la plateforme courante et clique dessus.
// Les plateformes sont décrites dans sites/*.js, chargés avant ce fichier (voir manifest.json) :
//   { key, host, actions: { skipIntro | skipRecap | nextEpisode: { selector, test? } } }
(() => {
  const DEFAULTS = globalThis.SKIPPER_DEFAULTS;
  const MAX_DELAY_MS = 5000;
  // Au plus une analyse toutes les 100 ms, et une de secours chaque seconde.
  const SCAN_INTERVAL_MS = 100;
  const SAFETY_SCAN_MS = 1000;

  const site = (globalThis.SKIPPER_SITES ?? []).find(s => s.host.test(location.hostname));
  if (!site) return;

  let settings = { ...DEFAULTS };
  const pending = new Map();
  const clicked = new Map();

  const isActive = key => settings.enabled && settings[site.key] && settings[key];
  const clickDelay = () => Math.min(MAX_DELAY_MS, Math.max(0, Number(settings.delayMs) || 0));

  function isAvailable(el, action) {
    if (!el.isConnected || !el.matches(action.selector) || !el.getClientRects().length) return false;
    if (action.test && !action.test(el)) return false;
    const style = getComputedStyle(el);
    return style.visibility === 'visible' && style.opacity !== '0'
      && !el.matches(':disabled, [aria-disabled="true"]');
  }

  function cancelPending() {
    for (const timer of pending.values()) clearTimeout(timer);
    pending.clear();
  }

  let lastScan = -Infinity;
  function scan() {
    lastScan = Date.now();
    // Un bouton déjà cliqué redevient candidat quand il a disparu puis réapparu.
    for (const [button, action] of clicked) {
      if (!isAvailable(button, action)) clicked.delete(button);
    }
    if (!settings.enabled || !settings[site.key]) return;
    for (const [key, action] of Object.entries(site.actions)) {
      if (!settings[key]) continue;
      const button = [...document.querySelectorAll(action.selector)].find(el => isAvailable(el, action));
      if (!button || pending.has(button) || clicked.has(button)) continue;
      const timer = setTimeout(() => {
        pending.delete(button);
        if (isActive(key) && isAvailable(button, action)) {
          clicked.set(button, action);
          button.click();
        }
      }, clickDelay());
      pending.set(button, timer);
    }
  }

  // Pas de requestAnimationFrame : il est suspendu quand le navigateur juge le lecteur
  // inactif (vue fractionnée, fenêtre masquée), et plus rien ne serait détecté.
  let trailing = null;
  function requestScan() {
    if (trailing !== null) return;
    const wait = lastScan + SCAN_INTERVAL_MS - Date.now();
    if (wait <= 0) {
      scan();
      return;
    }
    trailing = setTimeout(() => {
      trailing = null;
      scan();
    }, wait);
  }

  async function init() {
    try {
      settings = { ...settings, ...(await chrome.storage.sync.get(DEFAULTS)) };
    } catch (err) {
      console.warn('[Skipper] Lecture des réglages impossible', err);
    }
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'sync') return;
      cancelPending();
      for (const [k, { newValue }] of Object.entries(changes)) {
        if (Object.hasOwn(DEFAULTS, k)) settings[k] = newValue ?? DEFAULTS[k];
      }
      scan();
    });
    new MutationObserver(requestScan).observe(document.body, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'disabled', 'aria-disabled', 'aria-label', 'data-uia'],
    });
    // Filet de sécurité : un bouton rendu visible par une simple transition CSS ne produit aucune mutation.
    setInterval(requestScan, SAFETY_SCAN_MS);
    scan();
  }

  init();
})();
