// Tests du design : contrastes WCAG AA, page de confidentialité, sélecteur de thème.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { source } from './helpers.mjs';

// ---------- Contrastes WCAG AA des deux thèmes de la popup ----------
test('popup : contrastes WCAG AA en thème clair et sombre', () => {
  const css = source('src/popup/tokens.css');
  const tokens = { light: {}, dark: {} };
  for (const [, name, light, dark] of css.matchAll(/--([\w-]+):\s*light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)/g)) {
    tokens.light[name] = light;
    tokens.dark[name] = dark;
  }
  const lum = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  // [premier plan, fonds possibles, minimum]
  const pairs = [
    ['fg', ['bg', 'key-top', 'key-bot', 'well'], 4.5],
    ['muted', ['bg', 'key-top', 'key-bot', 'well'], 4.5],
    ['accent', ['key-top', 'key-bot'], 3], // pictogrammes
    ['on-accent', ['accent'], 4.5],
    ['led-on', ['key-top', 'key-bot'], 3],
    ['led-off', ['key-top', 'key-bot', 'bg'], 3],
    ['focus', ['bg', 'key-top', 'key-bot'], 3],
  ];
  for (const theme of ['light', 'dark']) {
    const t = tokens[theme];
    for (const [fg, bgs, min] of pairs) {
      for (const bg of bgs) {
        const r = ratio(t[fg], t[bg]);
        assert.ok(r >= min, `${theme} : --${fg} sur --${bg} = ${r.toFixed(2)}:1 (minimum ${min}:1)`);
      }
    }
  }
});

test('page de confidentialité : uniquement les jetons partagés, aucune couleur codée en dur', () => {
  const css = source('src/privacy/privacy.css');
  assert.doesNotMatch(css.replace(/\/\*[\s\S]*?\*\//g, ''), /#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  const html = source('PRIVACY.html');
  for (const ref of ['src/popup/theme.js', 'src/popup/tokens.css', 'src/privacy/privacy.css', 'src/popup/theme-picker.js']) {
    assert.ok(html.includes(ref), `PRIVACY.html charge ${ref}`);
  }
});

test('sélecteur de thème : applique, mémorise et suit les autres pages', () => {
  const store = { 'skipper-theme': 'dark' };
  const radios = ['auto', 'light', 'dark'].map(value => ({
    value, checked: false,
    addEventListener(event, callback) { this.change = callback; },
  }));
  let onStorage;
  const root = { dataset: {} };
  const context = vm.createContext({
    document: { documentElement: root, querySelectorAll: () => radios },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    addEventListener: (event, callback) => { if (event === 'storage') onStorage = callback; },
  });
  vm.runInContext(source('src/popup/theme-picker.js'), context);
  assert.equal(root.dataset.theme, 'dark');
  assert.deepEqual(radios.map(r => r.checked), [false, false, true]);

  radios[1].checked = true; radios[1].change();
  assert.equal(root.dataset.theme, 'light');
  assert.equal(store['skipper-theme'], 'light');

  radios[0].change();
  assert.equal(root.dataset.theme, undefined, 'auto laisse le CSS suivre le système');
  assert.equal(store['skipper-theme'], 'auto');

  onStorage({ key: 'skipper-theme', newValue: 'dark' });
  assert.equal(root.dataset.theme, 'dark');
  assert.deepEqual(radios.map(r => r.checked), [false, false, true]);
});
