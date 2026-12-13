// Prépare dist/ avec uniquement les fichiers de l'extension.
import { cpSync, rmSync, mkdirSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const p of ['manifest.json', 'PRIVACY.html', 'src', 'icons']) cpSync(p, `dist/${p}`, { recursive: true });
console.log('dist/ prêt : chargez-le via chrome://extensions > Charger l’extension non empaquetée');
