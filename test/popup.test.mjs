// Tests de la popup (src/popup/popup.js) : lecture, enregistrement et erreurs de stockage.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { source } from './helpers.mjs';

async function popup({ readFails = false, saveFails = false } = {}) {
  const inputs = ['enabled', 'netflix', 'primeVideo', 'skipIntro', 'skipRecap', 'nextEpisode', 'delayMs'].map(key => ({
    dataset: { key }, type: key === 'delayMs' ? 'number' : 'checkbox', disabled: false,
    addEventListener(event, callback) { this.change = callback; },
  }));
  const elements = Object.fromEntries(['platforms', 'options', 'enabled-state', 'enabled-title', 'save-status', 'version', 'delayMs'].map(id => [id, { textContent: '' }]));
  const context = vm.createContext({
    document: {
      documentElement: { dataset: {} },
      querySelectorAll: selector => (selector === '[data-key]' ? inputs : []),
      getElementById: id => elements[id],
    },
    chrome: {
      storage: { sync: {
        get: async defaults => { if (readFails) throw Error('read'); return { ...defaults }; },
        set: async () => { if (saveFails) throw Error('quota'); },
      } },
      runtime: { getManifest: () => ({ version: '1.1.1' }) },
    },
  });
  vm.runInContext(source('src/shared/defaults.js'), context);
  await vm.runInContext(source('src/popup/popup.js'), context);
  return { inputs, elements };
}

test("popup : restaure le réglage et annonce l'échec d'enregistrement", async () => {
  const { inputs, elements } = await popup({ saveFails: true });
  inputs[0].checked = false;
  await inputs[0].change();
  assert.equal(inputs[0].checked, true);
  assert.equal(elements.options.disabled, false);
  assert.match(elements['save-status'].textContent, /Enregistrement impossible/);
  assert.ok(inputs.every(input => !input.disabled));
});

test("popup : désactive les contrôles et annonce l'échec de lecture", async () => {
  const { inputs, elements } = await popup({ readFails: true });
  assert.ok(inputs.every(input => input.disabled));
  assert.match(elements['save-status'].textContent, /Impossible de lire/);
});

test("popup : met à jour l'état général après un enregistrement réussi", async () => {
  const { inputs, elements } = await popup();
  inputs[0].checked = false;
  await inputs[0].change();
  assert.equal(elements.options.disabled, true);
  assert.equal(elements.platforms.disabled, true);
  assert.equal(elements['enabled-title'].textContent, 'En veille');
  assert.equal(elements['enabled-state'].textContent, 'Aucun clic automatique.');
  assert.equal(elements['save-status'].textContent, 'Réglage enregistré.');
});
