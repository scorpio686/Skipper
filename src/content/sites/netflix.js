// Netflix : le lecteur expose des attributs data-uia stables sur ses boutons.
// Vérifiés le 2 novembre 2026 (voir README, « Sélecteurs »).
(globalThis.SKIPPER_SITES ??= []).push({
  key: 'netflix',
  host: /(^|\.)netflix\.com$/,
  actions: {
    skipIntro: { selector: '[data-uia="player-skip-intro"]' },
    skipRecap: { selector: '[data-uia="player-skip-recap"]' },
    // « control-next » (barre de contrôle) et « watch-credits-seamless-button » sont volontairement exclus.
    nextEpisode: {
      selector: '[data-uia="next-episode-seamless-button"], [data-uia="next-episode-seamless-button-draining"]',
    },
  },
});
