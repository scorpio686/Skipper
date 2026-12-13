// Réglages par défaut, partagés par le content script et la popup.
// Les clés sont celles de chrome.storage.sync : ne pas les renommer sans migration.
globalThis.SKIPPER_DEFAULTS = Object.freeze({
  enabled: true,
  netflix: true,
  primeVideo: true,
  skipIntro: true,
  skipRecap: true,
  nextEpisode: true,
  delayMs: 300,
});
