# Contribuer à Skipper

Merci de votre intérêt ! Les contributions sont les bienvenues, en particulier les sélecteurs à jour quand Netflix ou Prime Video changent leur lecteur.

## Mise en place

```bash
npm ci
npm run package   # prépare dist/
```

Chargez `dist/` (ou la racine du projet) dans `chrome://extensions` → **Mode développeur** → **Charger l'extension non empaquetée**. Après une modification, rechargez l'extension **puis** l'onglet du lecteur : un content script n'est injecté que dans les pages chargées après lui.

## Avant d'ouvrir une pull request

```bash
npm run lint
npm test
```

- Une plateforme = un fichier dans `src/content/sites/`, ajouté à `manifest.json` (`matches` et `js`) avant `src/content/main.js`.
- Un sélecteur modifié est documenté dans le tableau « Sélecteurs » du `README.md`, avec la date et la langue de l'interface vérifiées.
- Toute couleur passe par `src/popup/tokens.css` : `npm test` vérifie les contrastes WCAG AA des deux thèmes.
- Ajoutez une entrée dans `CHANGELOG.md` (format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/)).
- Code et commentaires en français, indentation de 2 espaces, fins de ligne LF (voir `.editorconfig`).

## Publier une version

1. Mettre la même version dans `manifest.json` et `package.json` (vérifié par la CI), compléter `CHANGELOG.md`.
2. `git tag vX.Y.Z && git push --tags` : la CI crée la release GitHub avec l'archive à envoyer au Chrome Web Store.

## Code de conduite

Ce projet applique le [Contributor Covenant 2.1](https://www.contributor-covenant.org/fr/version/2/1/code_of_conduct/). Soyez respectueux ; tout comportement inacceptable peut être signalé à la personne qui maintient le projet via les signalements de GitHub.
