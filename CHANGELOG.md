# Changelog

Toutes les modifications notables de ce projet sont documentées ici.
Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet respecte le [versionnage sémantique](https://semver.org/lang/fr/).

## [2.0.1] - 2026-12-13

### Interne
- Content script découpé : un fichier par plateforme (`src/content/sites/netflix.js`, `src/content/sites/prime-video.js`) et un moteur commun (`src/content/main.js`) ; réglages par défaut dans `src/shared/defaults.js` (`SKIPPER_DEFAULTS`). Les clés de stockage ne changent pas.
- Tests répartis dans `test/` (content script, popup, design) ; nouveau test : chaque domaine du manifest correspond à une plateforme.
- Dépôt prêt à publier : licence MIT, licence OFL de la police Archivo, `CONTRIBUTING.md`, `SECURITY.md`, modèles d'issues et de pull request, `.editorconfig`, `.gitattributes`, `.nvmrc`.
- CI GitHub Actions (lint, tests, audit, cohérence des versions, build) et release automatique à chaque tag `v*` avec l'archive pour le Chrome Web Store ; Dependabot mensuel.
- Captures d'écran du README générées par `npm run screenshots` (popup et confidentialité, deux thèmes).
- `homepage_url` dans le manifest ; métadonnées du dépôt dans `package.json`.

### Sécurité
- ESLint 10.17.0 et `globals` 17.15.0 ; correctifs de `cross-spawn` (GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f) et de `minimatch` (GHSA-cf2h-pxjq-68xw, GHSA-c859-jr93-m5j4, GHSA-hqmv-qgp3-jx75), outils de développement uniquement : `npm audit` donne 0 vulnérabilité.

### Modifié
- Page de confidentialité redessinée dans le langage de la popup : en-tête Skipper, résumé « En bref » à voyants, thèmes clair et sombre, sélecteur Automatique / Clair / Sombre partagé avec la popup.
- Jetons de couleur et police extraits dans `src/popup/tokens.css`, sélecteur de thème dans `src/popup/theme-picker.js`, utilisés par la popup et la page de confidentialité.

### Accessibilité (WCAG 2.1 AA)
- Page de confidentialité : lien d'évitement, titres hiérarchisés, focus visible, cibles d'au moins 24 px, aucun défilement horizontal à 320 px ni avec le texte à 200 %, mode contraste élevé de Windows.
- Tests : la page n'utilise que les jetons dont les contrastes sont vérifiés ; le sélecteur de thème est testé.

### Corrigé
- Prime Video en vue fractionnée : les boutons n'étaient plus cliqués. La détection attendait `requestAnimationFrame`, que le navigateur peut suspendre pour un lecteur jugé inactif ; elle passe par une temporisation (au plus une analyse toutes les 100 ms), avec une vérification de secours chaque seconde.

## [2.0.0] - 2026-12-12

### Modifié
- Extension renommée **Skipper** (nom du store : « Skipper : génériques, résumés et épisode suivant », paquet npm : `skipper`).
- Nouveau logo : touche de télécommande graphite, symbole « suivant » ambre et voyant (`icons/*.png`, `icons/logo.svg`), sans reprendre les couleurs de Netflix ni d'Amazon.
- Popup entièrement redessinée façon télécommande : touches à voyant (anneau vide = éteint, disque plein = allumé), touche marche/veille, bascule −/+ pour le délai, police Archivo embarquée.
- Thème **Automatique / Clair / Sombre** : suit le système en direct par défaut, choix mémorisé localement et appliqué avant le premier affichage.
- Chrome 123 minimum (fonction CSS `light-dark()`).

### Ajouté
- Visuels du Chrome Web Store (`store/`) et script `npm run banners`.
- Test des contrastes WCAG AA des deux thèmes de la popup.

## [1.2.0] - 2026-12-12

### Ajouté
- Prise en charge de **Prime Video** (`www.primevideo.com` et `www.amazon.*/gp/video/*` : .com, .ca, .co.uk, .de, .fr, .it, .es, .nl, .com.be, .co.jp).
  - « Passer l'intro » et « Passer le résumé » reconnus par leur libellé (plusieurs langues), uniquement dans le lecteur `.atvwebplayersdk-player-container`.
  - « Épisode suivant » : carte « À suivre » `.atvwebplayersdk-nextupcard-button`.
  - Les boutons permanents de la barre de contrôle (`#atvwebplayersdk-…` : ±10 s, épisode suivant) et le bouton « Masquer » de la carte ne sont jamais cliqués.
- Popup : section « Plateformes » avec un interrupteur Netflix et un interrupteur Prime Video (réglages `netflix` et `primeVideo`, activés par défaut).
- Tests de régression pour Prime Video, l'activation par plateforme et les sites non pris en charge.

### Modifié
- Extension renommée « Auto Skip pour Netflix et Prime Video » (popup : « Auto Skip », paquet npm : `auto-skip`).
- Sélecteurs regroupés par site dans `src/content.js` (`SITES`).
- Politique de confidentialité mise à jour pour Prime Video.

## [1.1.1] - 2026-11-02

### Corrigé
- Annulation des clics en attente lors des changements de réglages, sans bloquer les tentatives suivantes.
- Recherche parmi les boutons correspondants et vérification de leur disponibilité au moment du clic.
- Surveillance des attributs du lecteur ; prévention des clics répétés sur un bouton déjà traité.
- Exclusion du bouton « regarder le générique » de l’action « épisode suivant ».
- Erreurs de lecture et de sauvegarde affichées dans le popup ; restauration du réglage précédent en cas d’échec.

### Ajouté
- Politique de confidentialité embarquée, accessible depuis le popup, précisant la synchronisation Chrome.
- Tests de régression automatisés pour les clics et les erreurs de stockage.

### Documentation
- Objectif WCAG 2.1 AA distingué d’une conformité complète, qui reste à auditer.
- Le test de bout en bout sur Netflix et la préparation du tableau de bord du Store restent nécessaires.

## [1.1.0] - 2026-11-02

### Ajouté
- En-tête du popup avec l'icône de l'extension, le titre et une courte description.
- Pied de page avec le **numéro de version** (lu dans `manifest.json` via `chrome.runtime.getManifest()`, donc toujours à jour) et la mention « Projet indépendant, non affilié à Netflix ».
- Texte d'état « Activée » / « Désactivée » à côté de l'interrupteur principal, annoncé par les lecteurs d'écran (`aria-live`).
- Sélecteur `[data-uia="watch-credits-seamless-button"]`, observé en fin d'épisode, pour l'option « Épisode suivant ».
- `README.md` : installation, structure, sélecteurs vérifiés, méthode pour les retrouver, limites connues.
- Ce fichier `CHANGELOG.md`.

### Modifié
- Refonte complète du popup aux couleurs de Netflix : fond `#141414`, cartes `#1f1f1f`, rouge `#e50914`, largeur 340 px.
- Les cases à cocher deviennent de vrais interrupteurs (`role="switch"`) rattachés à leur libellé.
- Les options sont regroupées dans un `fieldset` avec une légende ; elles sont désactivées (et non seulement grisées) quand l'extension est coupée.
- Le champ « Délai » affiche sa plage (0 à 5000 ms) et son unité, reliés par `aria-describedby`.

### Accessibilité (objectif WCAG 2.1 AA, non audité)
- Contrastes calculés et documentés dans `popup.css` : texte blanc sur fond 18,4:1 ; texte secondaire 8,8:1 ; blanc sur rouge 4,8:1 ; rouge sur fond 3,8:1 (composants d'interface ≥ 3:1) ; bordure des interrupteurs éteints 5,5:1.
- Le rouge n'est jamais utilisé seul pour du petit texte.
- L'état d'un réglage n'est pas transmis par la seule couleur : la position du bouton et le texte d'état le complètent.
- Focus clavier visible (contour blanc de 3 px) sur tous les contrôles.
- Zones cliquables d'au moins 48 px de haut, libellé cliquable en entier.
- Prise en charge de `prefers-reduced-motion` (transitions supprimées) et du mode contraste élevé de Windows (`forced-colors`).
- Langue du document déclarée (`lang="fr"`), icône décorative masquée aux lecteurs d'écran (`alt=""`).

## [1.0.0] - 2026-11-02

### Ajouté
- Extension Chrome Manifest V3 active sur `https://www.netflix.com/*`.
- Clic automatique sur « Passer l'introduction » (`player-skip-intro`), « Passer le résumé » (`player-skip-recap`) et « Épisode suivant » (`next-episode-seamless-button`, `next-episode-seamless-button-draining`).
- Détection par `MutationObserver`, avec un délai configurable avant le clic.
- Popup de réglages (activation globale, une option par bouton, délai) synchronisés via `chrome.storage.sync` et appliqués sans recharger la page.
- Permission unique : `storage`. CSP stricte pour les pages de l'extension.
- Icônes PNG générées sans dépendance (`npm run icons`) et script de packaging (`npm run package`).
- Outillage : ESLint 10.14.0, `@eslint/js` 10.0.1, `globals` 17.14.0.

### Sécurité
- Aucune dépendance à l'exécution.
- Correction d'une faille de déni de service dans `minimatch` (GHSA-g3hv-75wg-m249), embarquée par eslint, via un `overrides` vers `minimatch ^11.0.4` : `npm audit` donne 0 vulnérabilité.

### Vérifié
- Sélecteurs `player-skip-intro` et `next-episode-seamless-button-draining` confirmés dans Chrome sur un épisode de série.

[2.0.1]: https://github.com/scorpio686/Skipper/releases/tag/v2.0.1
[2.0.0]: https://github.com/scorpio686/Skipper/blob/main/CHANGELOG.md
[1.2.0]: https://github.com/scorpio686/Skipper/blob/main/CHANGELOG.md
[1.1.1]: https://github.com/scorpio686/Skipper/blob/main/CHANGELOG.md
[1.1.0]: https://github.com/scorpio686/Skipper/blob/main/CHANGELOG.md
[1.0.0]: https://github.com/scorpio686/Skipper/blob/main/CHANGELOG.md
