// Tests du content script (src/content/) : détection, délai, plateformes.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { CONTENT_SCRIPTS, flush, source } from './helpers.mjs';

function button(visible = true) {
  return {
    isConnected: true, visible, disabled: false, clicks: 0,
    getClientRects() { return this.visible ? [1] : []; },
    matches(selector) { return selector.startsWith(':disabled') ? this.disabled : selector.includes('player-skip-intro'); },
    click() { this.clicks++; },
  };
}

async function player(buttons, { hostname = 'www.netflix.com', query } = {}) {
  let mutate, change, observation, tick;
  let clock = 0;
  const timers = new Map();
  let timerId = 0;
  const context = vm.createContext({
    console,
    location: { hostname },
    document: { body: {}, querySelectorAll: query ?? (selector => selector.includes('player-skip-intro') ? buttons : []) },
    getComputedStyle: () => ({ visibility: 'visible', opacity: '1' }),
    MutationObserver: class {
      constructor(callback) { mutate = callback; }
      observe(target, options) { observation = options; }
    },
    Date: { now: () => (clock += 1000) },
    setInterval: callback => { tick = callback; return 0; },
    setTimeout: callback => { timers.set(++timerId, callback); return timerId; },
    clearTimeout: id => timers.delete(id),
    chrome: { storage: {
      sync: { get: async defaults => ({ ...defaults }) },
      onChanged: { addListener: callback => { change = callback; } },
    } },
  });
  for (const file of CONTENT_SCRIPTS) vm.runInContext(source(file), context);
  await flush();
  return {
    mutate: () => mutate(),
    change: (key, newValue) => change({ [key]: { newValue } }, 'sync'),
    tick: () => tick(),
    runTimers() {
      while (timers.size) {
        const callbacks = [...timers.values()];
        timers.clear();
        callbacks.forEach(callback => callback());
      }
    },
    observation,
  };
}

test('un clic annulé peut être reprogrammé après réactivation', async () => {
  const target = button();
  const app = await player([target]);
  app.change('enabled', false);
  app.runTimers();
  assert.equal(target.clicks, 0);
  app.change('enabled', true);
  app.runTimers();
  assert.equal(target.clicks, 1);
  app.mutate(); app.runTimers();
  assert.equal(target.clicks, 1, 'une mutation sans rapport ne doit pas répéter un clic réussi');
});

test('un premier bouton masqué ne cache pas un second bouton visible', async () => {
  const hidden = button(false), visible = button();
  const app = await player([hidden, visible]);
  app.runTimers();
  assert.equal(hidden.clicks, 0);
  assert.equal(visible.clicks, 1);
});

test('un bouton qui disparaît est revérifié à son retour', async () => {
  const target = button();
  const app = await player([target]);
  target.visible = false;
  app.runTimers();
  assert.equal(target.clicks, 0);
  target.visible = true;
  app.mutate(); app.runTimers();
  assert.equal(target.clicks, 1);
  assert.equal(app.observation.attributes, true);
  assert.ok(app.observation.attributeFilter.includes('style'));
});

test("un bouton désactivé avant la fin du délai n'est pas cliqué", async () => {
  const target = button();
  const app = await player([target]);
  target.disabled = true;
  app.runTimers();
  assert.equal(target.clicks, 0);
  target.disabled = false;
  app.mutate(); app.runTimers();
  assert.equal(target.clicks, 1);
});

function primeButton(ariaLabel, { id = '', inPlayer = true } = {}) {
  return {
    ...button(), id, inPlayer,
    getAttribute: name => (name === 'aria-label' ? ariaLabel : null),
    textContent: ariaLabel,
    matches(selector) { return selector.startsWith(':disabled') ? this.disabled : this.inPlayer; },
  };
}

const primeQuery = buttons => selector =>
  selector.endsWith(' button') ? buttons.filter(b => b.inPlayer) : [];

test('Prime Video : intro et résumé reconnus par leur libellé dans le lecteur', async () => {
  const intro = primeButton("Passer l'intro"), recap = primeButton('Passer le résumé');
  const app = await player([], { hostname: 'www.primevideo.com', query: primeQuery([intro, recap]) });
  app.runTimers();
  assert.equal(intro.clicks, 1);
  assert.equal(recap.clicks, 1);
});

test('Prime Video : barre de contrôle et autres boutons jamais cliqués', async () => {
  const forward = primeButton('Avancer de 10 secondes', { id: 'atvwebplayersdk-skip-forward-button' });
  const next = primeButton('Épisode suivant', { id: 'atvwebplayersdk-next-episode-button' });
  const fake = primeButton('Passer l’intro', { id: 'atvwebplayersdk-skip-intro' });
  const ad = primeButton('Passer la pub');
  const carousel = primeButton('Passer au numéro de titre 2', { inPlayer: false });
  const all = [forward, next, fake, ad, carousel];
  const app = await player([], { hostname: 'www.primevideo.com', query: primeQuery(all) });
  app.runTimers();
  assert.deepEqual(all.map(b => b.clicks), [0, 0, 0, 0, 0]);
});

test('Prime Video : la carte « À suivre » est cliquée, pas son bouton « Masquer »', async () => {
  const card = primeButton(null), hide = primeButton('Masquer');
  const app = await player([], {
    hostname: 'www.amazon.fr',
    query: selector => (selector.endsWith('.atvwebplayersdk-nextupcard-button') ? [card]
      : selector.endsWith(' button') ? [hide] : []),
  });
  app.runTimers();
  assert.equal(card.clicks, 1);
  assert.equal(hide.clicks, 0);
});

test("une plateforme désactivée est ignorée, l'autre continue", async () => {
  const target = button();
  const app = await player([target]);
  app.change('netflix', false);
  app.runTimers();
  assert.equal(target.clicks, 0);
  app.change('primeVideo', false);
  app.change('netflix', true);
  app.runTimers();
  assert.equal(target.clicks, 1);
});

test('la détection ne dépend pas de requestAnimationFrame', async () => {
  const target = button(false);
  const app = await player([target]);
  target.visible = true;
  app.tick(); app.runTimers();
  assert.equal(target.clicks, 1, 'la vérification périodique trouve un bouton apparu sans mutation');
});

test('les sites non pris en charge sont ignorés', async () => {
  const target = button();
  const app = await player([target], { hostname: 'www.example.com' });
  assert.equal(app.observation, undefined);
  assert.equal(target.clicks, 0);
});

test('chaque domaine du manifest correspond à une plateforme déclarée', () => {
  const context = vm.createContext({});
  for (const file of CONTENT_SCRIPTS.filter(f => f.includes('/sites/'))) vm.runInContext(source(file), context);
  const sites = vm.runInContext('globalThis.SKIPPER_SITES', context);
  const { matches } = JSON.parse(source('manifest.json')).content_scripts[0];
  for (const pattern of matches) {
    const host = new URL(pattern.replace('/*', '/')).hostname;
    assert.ok(sites.some(site => site.host.test(host)), `${host} n'est reconnu par aucune plateforme`);
  }
});
