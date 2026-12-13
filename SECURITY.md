# Sécurité

## Versions prises en charge

Seule la dernière version publiée reçoit des correctifs.

## Signaler une faille

Merci de **ne pas** ouvrir d'issue publique. Utilisez le signalement privé de GitHub :
[Security → Report a vulnerability](https://github.com/scorpio686/Skipper/security/advisories/new).

Indiquez la version de Skipper, le navigateur et les étapes pour reproduire. Vous recevrez une réponse dès que possible.

## Surface d'attaque

- Une seule permission : `storage`. Aucune requête réseau, aucun script distant, CSP stricte pour les pages de l'extension.
- Les content scripts ne s'exécutent que sur Netflix et Prime Video (voir `manifest.json`) et ne lisent que les boutons du lecteur.
- Aucune dépendance à l'exécution ; les dépendances de développement sont auditées par la CI (`npm audit`).
