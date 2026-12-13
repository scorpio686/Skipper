<div align="center">

<img src="icons/logo.svg" alt="" width="96" height="96">

# Skipper

**Passe les génériques, les résumés et enchaîne l'épisode suivant sur Netflix et Prime Video.**

[![Version](https://img.shields.io/github/manifest-json/v/scorpio686/Skipper?label=version&color=b45309)](CHANGELOG.md)
[![Release](https://img.shields.io/github/v/release/scorpio686/Skipper?label=release&color=b45309)](https://github.com/scorpio686/Skipper/releases/latest)
[![CI](https://github.com/scorpio686/Skipper/actions/workflows/ci.yml/badge.svg)](https://github.com/scorpio686/Skipper/actions/workflows/ci.yml)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-1c1b19)](LICENSE)
<br>
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-1c1b19?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
[![Chrome 123+](https://img.shields.io/badge/Chrome-123%2B-1c1b19?logo=googlechrome&logoColor=white)](manifest.json)
[![Permissions : storage](https://img.shields.io/badge/permissions-storage-1c1b19)](manifest.json)
[![WCAG 2.1 AA](https://img.shields.io/badge/WCAG_2.1-AA-1c1b19)](#accessibilité)

<img src="store/marquee-1400x560.png" alt="Skipper : une télécommande qui passe le générique pour vous" width="760">

</div>

> *In English:* Skipper is a Chrome extension (Manifest V3) that automatically clicks “Skip intro”, “Skip recap” and “Next episode” on Netflix and Prime Video. One permission (`storage`), no network requests, no tracking. The interface is in French; Prime Video buttons are recognized in several languages.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Captures d'écran](#captures-décran)
- [Installation](#installation)
- [Utilisation](#utilisation)
- [Plateformes et sélecteurs](#plateformes-et-sélecteurs)
- [Confidentialité](#confidentialité)
- [Accessibilité](#accessibilité)
- [Développement](#développement)
- [Limites connues](#limites-connues)
- [Contribuer](#contribuer)
- [Licence](#licence)

## Fonctionnalités

| | Netflix | Prime Video |
|---|:---:|:---:|
| Passer le générique | ✅ | ✅ |
| Passer le résumé | ✅ ¹ | ✅ |
| Épisode suivant | ✅ | ✅ |

¹ Sélecteur en place mais pas encore observé sur Netflix (voir [Plateformes et sélecteurs](#plateformes-et-sélecteurs)).

- **Popup façon télécommande** : une touche par réglage avec son voyant (anneau vide = éteint, disque plein = allumé), touche marche/veille, bascule −/+ pour le délai.
- **Activation par plateforme** : Netflix et Prime Video s'allument et s'éteignent séparément.
- **Délai réglable** avant chaque clic, de 0 à 5 000 ms (300 ms par défaut).
- **Réglages synchronisés** entre vos navigateurs via `chrome.storage.sync`, appliqués en direct sans recharger la page.
- **Thème Automatique, Clair ou Sombre** : suit le système en direct par défaut, choix mémorisé et appliqué avant le premier affichage, sans flash.
- **Détection indépendante de l'affichage** : pas de `requestAnimationFrame`, que le navigateur suspend pour un lecteur jugé inactif (vue fractionnée, fenêtre en arrière-plan).
- **Sobre** : une seule permission (`storage`), aucune requête réseau, aucune dépendance à l'exécution, CSP stricte.

## Captures d'écran

<table>
  <tr>
    <th>Popup, thème clair</th>
    <th>Popup, thème sombre</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/popup-light.png" alt="Popup Skipper en thème clair : touche En marche, plateformes Netflix et Prime Video, trois actions allumées et délai de 300 ms" width="344"></td>
    <td><img src="docs/screenshots/popup-dark.png" alt="La même popup en thème sombre, voyants ambre" width="344"></td>
  </tr>
  <tr>
    <th>Confidentialité, thème clair</th>
    <th>Confidentialité, thème sombre</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/privacy-light.png" alt="Page de confidentialité en thème clair avec l'encadré En bref" width="420"></td>
    <td><img src="docs/screenshots/privacy-dark.png" alt="Page de confidentialité en thème sombre" width="420"></td>
  </tr>
</table>

Les captures sont générées par `npm run screenshots`.

## Installation

### Depuis une release

1. Télécharger `skipper-vX.Y.Z.zip` depuis les [releases](https://github.com/scorpio686/Skipper/releases) et le décompresser.
2. Ouvrir `chrome://extensions` (ou `brave://extensions`, `edge://extensions`) et activer le **mode développeur**.
3. Cliquer sur **Charger l'extension non empaquetée** et choisir le dossier décompressé.
4. Recharger les onglets Netflix ou Prime Video déjà ouverts.

### Depuis les sources

```bash
git clone https://github.com/scorpio686/Skipper.git
cd Skipper
npm ci
npm run package   # prépare dist/
```

Puis charger le dossier `dist/` comme ci-dessus.

Navigateurs : Chrome 123 ou plus récent et ses dérivés Chromium (Brave, Edge, Opera, Vivaldi).

## Utilisation

Lancez un épisode : Skipper clique pour vous dès que le bouton apparaît, après le délai choisi. L'icône de la barre d'outils ouvre la popup :

| Réglage | Effet |
|---|---|
| **En marche / En veille** | Active ou suspend tous les clics automatiques |
| **Plateformes** | Netflix, Prime Video |
| **Cliquer automatiquement sur** | Passer le générique, Passer le résumé, Épisode suivant |
| **Délai avant le clic** | 0 à 5 000 ms, par pas de 100 ms |
| **Thème** | Automatique (système), Clair ou Sombre |

> [!TIP]
> Après une installation ou une mise à jour de l'extension, rechargez l'onglet du lecteur : le navigateur n'injecte le script que dans les pages chargées après coup.

## Plateformes et sélecteurs

Aucune de ces plateformes n'a d'API publique : Skipper lit les boutons du lecteur. Chaque plateforme est décrite dans son propre fichier de [`src/content/sites/`](src/content/sites/) ; c'est le seul endroit à modifier si un lecteur change.

### Netflix

Attributs `data-uia` du lecteur, vérifiés le 2 novembre 2026 dans Chrome (interface en français).

| Bouton | Sélecteur | État |
|---|---|---|
| Passer le générique | `[data-uia="player-skip-intro"]` | Confirmé |
| Épisode suivant | `[data-uia="next-episode-seamless-button-draining"]` | Confirmé (apparaît à la toute fin) |
| Épisode suivant (variante) | `[data-uia="next-episode-seamless-button"]` | Cité par des scripts communautaires, non observé |
| Passer le résumé | `[data-uia="player-skip-recap"]` | Non vérifié (l'épisode testé n'en avait pas) |
| Regarder le générique | `[data-uia="watch-credits-seamless-button"]` | Exclu |
| Épisode suivant (barre de contrôle) | `[data-uia="control-next"]` | Exclu : toujours présent, il sauterait l'épisode sans condition |

### Prime Video

Vérifiés le 12 décembre 2026 dans Brave (interface en français) sur plusieurs séries, y compris en vue fractionnée. Les boutons « Passer » n'ont ni `data-*` ni classe stable (leurs classes `f13imzm1…` sont générées) : ils sont reconnus par leur `aria-label`, uniquement dans `.atvwebplayersdk-player-container`.

| Bouton | Repère | État |
|---|---|---|
| Passer l'intro | libellé « passer / skip / … » + « intro / générique / … » | Confirmé |
| Passer le résumé | libellé « passer / skip / … » + « résumé / recap / … » | Confirmé |
| Épisode suivant | `.atvwebplayersdk-nextupcard-button` (carte « À suivre ») | Confirmé |
| Masquer la carte | `.atvwebplayersdk-nextupcardhide-button` | Exclu |
| Barre de contrôle | `#atvwebplayersdk-skip-backward-button`, `#atvwebplayersdk-skip-forward-button`, `#atvwebplayersdk-next-episode-button` | Exclus : toujours présents |
| Passer la pub | — | Non géré |

Langues reconnues pour les libellés : français, anglais, allemand, espagnol, italien, portugais et néerlandais (seul le français a été observé). Domaines : `www.primevideo.com` et `/gp/video/*` sur les sites Amazon listés dans [`manifest.json`](manifest.json).

<details>
<summary>Retrouver un sélecteur qui a changé</summary>

1. Ouvrir un épisode dans Chrome, puis la console des outils de développement.
2. Enregistrer les boutons qui apparaissent :
   ```js
   window.__seen = [];
   new MutationObserver(() => {
     for (const b of document.querySelectorAll('button, [data-uia]')) {
       const text = `${b.getAttribute('aria-label') ?? ''} ${b.getAttribute('data-uia') ?? ''} ${b.textContent}`;
       if (/skip|passer|intro|recap|résumé|next|suivant/i.test(text) && !window.__seen.includes(b)) {
         window.__seen.push(b);
         console.log(b.outerHTML.slice(0, 300));
       }
     }
   }).observe(document.body, { childList: true, subtree: true, attributes: true });
   ```
3. Se placer au bon moment : générique et résumé au début, épisode suivant dans la dernière minute.
4. Reporter le sélecteur dans `src/content/sites/`, et la date de vérification dans ce tableau.

</details>

## Confidentialité

Skipper n'enregistre que vos réglages. Aucun historique de visionnage, aucun identifiant, aucune requête réseau, aucun outil d'analyse. Les réglages passent par `chrome.storage.sync`, que Chrome peut synchroniser via votre compte Google ; le choix du thème reste sur l'appareil. Détails dans la [politique de confidentialité](PRIVACY.html), accessible aussi depuis la popup.

Skipper est un projet indépendant, non affilié à Netflix ni à Amazon.

## Accessibilité

La popup et la page de confidentialité visent **WCAG 2.1 AA** dans les deux thèmes :

- contrastes vérifiés automatiquement par `npm test` (texte ≥ 4,5:1, éléments d'interface ≥ 3:1) ;
- navigation complète au clavier, focus toujours visible, lien d'évitement sur la page de confidentialité ;
- l'état d'un réglage n'est jamais porté par la couleur seule ;
- rôles et libellés pour les lecteurs d'écran (`role="switch"`, annonces `aria-live`) ;
- pas de défilement horizontal à 320 px ni avec le texte agrandi à 200 % ;
- respect de `prefers-reduced-motion` et du mode contraste élevé de Windows.

Ces points sont testés, mais aucun audit complet n'a été mené par un tiers.

## Développement

Prérequis : Node.js 20.19 ou plus récent (22 recommandé, voir `.nvmrc`).

```bash
npm ci
npm run lint          # ESLint (configuration plate)
npm test              # tests node:test, DOM et stockage simulés
npm run audit         # npm audit --audit-level=low
npm run package       # dist/ : uniquement les fichiers de l'extension
npm run screenshots   # docs/screenshots/ avec Chrome ou Edge headless
npm run banners       # visuels du Chrome Web Store (store/)
npm run icons         # icônes PNG et logo SVG
```

### Structure

```text
manifest.json              Manifest V3, domaines ciblés, CSP stricte
PRIVACY.html               Politique de confidentialité
src/
  shared/defaults.js       Réglages par défaut (clés de chrome.storage.sync)
  content/
    sites/netflix.js       Sélecteurs Netflix
    sites/prime-video.js   Sélecteurs Prime Video
    main.js                Moteur commun : détection, délai, clic
  popup/                   Popup : HTML, CSS, JS, jetons de thème, police Archivo
  privacy/privacy.css      Styles de la page de confidentialité
test/                      Tests (content script, popup, design)
scripts/                   Packaging, icônes, visuels, captures
store/                     Visuels du Chrome Web Store
docs/screenshots/          Captures du README
```

Les content scripts MV3 ne peuvent pas être des modules ES : chaque fichier de `src/content/sites/` ajoute sa plateforme à `globalThis.SKIPPER_SITES`, puis `main.js` choisit celle du domaine courant. L'ordre de chargement est fixé dans `manifest.json`.

### Ajouter une plateforme

1. Créer `src/content/sites/ma-plateforme.js` sur le modèle de [`netflix.js`](src/content/sites/netflix.js) : une clé de réglage, un motif de domaine et un sélecteur (et éventuellement un `test`) par action.
2. L'ajouter dans `manifest.json`, dans `matches` et dans `js` avant `main.js`.
3. Ajouter la clé dans `src/shared/defaults.js` et un interrupteur dans la popup.
4. Ajouter des tests dans `test/content.test.mjs` ; `npm test` vérifie aussi que chaque domaine du manifest est couvert.

### Publier une version

1. Même version dans `manifest.json` et `package.json` (vérifié par la CI), entrée dans [`CHANGELOG.md`](CHANGELOG.md).
2. `git tag vX.Y.Z && git push origin vX.Y.Z` : la CI vérifie le tout et crée la release GitHub avec l'archive pour le Chrome Web Store.

## Limites connues

- Les sélecteurs dépendent des lecteurs Netflix et Prime Video et peuvent changer sans préavis.
- Prime Video : détection par libellé, donc sensible à la langue de l'interface. Une vidéo ouverte depuis une page produit Amazon (`/dp/…`) n'est pas couverte. Les publicités ne sont pas passées.
- Netflix : seul `www.netflix.com` est ciblé ; l'écran « Êtes-vous toujours là ? » n'est pas géré.
- Pas encore publié sur le Chrome Web Store : il faut alors héberger la politique de confidentialité à une URL publique, avec `src/popup/` (thème, jetons, police), `src/privacy/` et `icons/logo.svg` aux mêmes chemins.

## Contribuer

Les issues et pull requests sont les bienvenues, en particulier pour un sélecteur qui ne fonctionne plus. Voir [CONTRIBUTING.md](CONTRIBUTING.md) ; pour une faille de sécurité, [SECURITY.md](SECURITY.md).

## Licence

[MIT](LICENSE). La police [Archivo](https://github.com/Omnibus-Type/Archivo) est distribuée sous [SIL Open Font License 1.1](src/popup/fonts/OFL.txt).

Netflix est une marque de Netflix, Inc. Prime Video et Amazon sont des marques d'Amazon.com, Inc. ou de ses filiales.
