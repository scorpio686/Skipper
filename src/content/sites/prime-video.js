// Prime Video : les boutons « Passer » n'ont que des classes générées, qui changent d'une
// version à l'autre. On les reconnaît par leur libellé, et seulement dans le lecteur.
// Vérifiés le 12 décembre 2026 (voir README, « Sélecteurs »).
(() => {
  const PLAYER = '.atvwebplayersdk-player-container';
  const SKIP_WORD = /passer|skip|ignorer|überspringen|saltar|omitir|salta|pular|overslaan/i;
  const INTRO_WORD = /intro|générique|vorspann|opening|abertura|sigla/i;
  const RECAP_WORD = /résumé|r[ée]cap|rückblick|zusammenfassung|resumen|riepilogo|resumo|samenvatting/i;

  const label = el => (el.getAttribute('aria-label') || el.textContent || '').trim();
  // Boutons permanents de la barre de contrôle (±10 s, épisode suivant) : jamais cliqués.
  const isControlBar = el => el.id.startsWith('atvwebplayersdk-');
  const skipButton = word => ({
    selector: `${PLAYER} button`,
    test: el => !isControlBar(el) && SKIP_WORD.test(label(el)) && word.test(label(el)),
  });

  (globalThis.SKIPPER_SITES ??= []).push({
    key: 'primeVideo',
    host: /(^|\.)(primevideo\.com|amazon\.[a-z.]+)$/,
    actions: {
      skipIntro: skipButton(INTRO_WORD),
      skipRecap: skipButton(RECAP_WORD),
      // Carte « À suivre » de fin d'épisode (et non le bouton « Masquer » qu'elle contient).
      nextEpisode: { selector: `${PLAYER} .atvwebplayersdk-nextupcard-button` },
    },
  });
})();
