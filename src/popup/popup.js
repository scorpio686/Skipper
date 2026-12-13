// ---------- Réglages ----------
(async () => {
  const MIN_DELAY = 0;
  const MAX_DELAY = 5000;
  const inputs = document.querySelectorAll('[data-key]');
  const groups = [document.getElementById('platforms'), document.getElementById('options')];
  const masterState = document.getElementById('enabled-state');
  const masterTitle = document.getElementById('enabled-title');
  const status = document.getElementById('save-status');
  const delay = document.getElementById('delayMs');
  const steps = document.querySelectorAll('.step');
  let values;
  try {
    values = await chrome.storage.sync.get(globalThis.SKIPPER_DEFAULTS);
  } catch {
    for (const input of inputs) input.disabled = true;
    for (const step of steps) step.disabled = true;
    status.textContent = 'Impossible de lire les réglages. Fermez puis rouvrez cette fenêtre.';
    return;
  }

  document.getElementById('version').textContent = chrome.runtime.getManifest().version;

  // Ordre d'allumage des voyants quand l'extension se met en marche.
  document.querySelectorAll('.group .led').forEach((led, i) => led.style.setProperty('--i', i + 1));

  function renderMaster(enabled, animate = false) {
    for (const group of groups) group.disabled = !enabled;
    masterTitle.textContent = enabled ? 'En marche' : 'En veille';
    masterState.textContent = enabled ? 'Les boutons sont cliqués pour vous.' : 'Aucun clic automatique.';
    if (animate && enabled) {
      // Les voyants se rallument l'un après l'autre, comme un appareil qui démarre.
      const leds = document.querySelectorAll('.group .led');
      for (const led of leds) led.style.setProperty('--delay', `${Number(led.style.getPropertyValue('--i')) * 45}ms`);
      setTimeout(() => { for (const led of leds) led.style.removeProperty('--delay'); }, 700);
    }
  }

  const clampDelay = (n) => Math.min(MAX_DELAY, Math.max(MIN_DELAY, Math.round(Number(n)) || 0));

  async function save(key, value, restore) {
    status.textContent = 'Enregistrement…';
    try {
      await chrome.storage.sync.set({ [key]: value });
      values[key] = value;
      status.textContent = 'Réglage enregistré.';
    } catch {
      restore();
      status.textContent = 'Enregistrement impossible. Le réglage précédent a été conservé. Réessayez.';
    } finally {
      renderMaster(Boolean(values.enabled), key === 'enabled' && value === true);
    }
  }

  for (const input of inputs) {
    const key = input.dataset.key;
    const isCheckbox = input.type === 'checkbox';
    if (isCheckbox) input.checked = Boolean(values[key]);
    else input.value = values[key];

    input.addEventListener('change', () => {
      if (isCheckbox) {
        return save(key, input.checked, () => { input.checked = Boolean(values[key]); });
      } else {
        const value = clampDelay(input.value);
        input.value = value;
        return save(key, value, () => { input.value = values[key]; });
      }
    });
  }

  for (const step of steps) {
    step.addEventListener('click', () => {
      const value = clampDelay(Number(delay.value) + Number(step.dataset.step));
      if (value === Number(values.delayMs)) return;
      delay.value = value;
      save('delayMs', value, () => { delay.value = values.delayMs; });
    });
  }

  renderMaster(Boolean(values.enabled));
})();
