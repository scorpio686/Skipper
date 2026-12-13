// Utilitaires partagés par les tests : lecture des sources et exécution dans un contexte isolé.
import { readFileSync } from 'node:fs';

export const source = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
export const flush = () => new Promise(resolve => setImmediate(resolve));

/** Fichiers du content script, dans l'ordre de manifest.json. */
export const CONTENT_SCRIPTS = JSON.parse(source('manifest.json')).content_scripts[0].js;
