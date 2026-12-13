// Captures d'écran du README (docs/screenshots/) avec Chrome ou Edge en mode headless.
// La popup est rendue avec une fausse API chrome.storage (réglages par défaut), dans les deux thèmes.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) {
  console.error('Chrome ou Edge introuvable. Définissez CHROME_PATH.');
  process.exit(1);
}

const { version } = JSON.parse(readFileSync('manifest.json', 'utf8'));
const stub = `<script>
  window.chrome = {
    storage: { sync: { get: async d => ({ ...d }), set: async () => {} }, onChanged: { addListener() {} } },
    runtime: { getManifest: () => ({ version: ${JSON.stringify(version)} }) },
  };
</script>`;
// Le thème est mémorisé comme si l'utilisateur l'avait choisi : theme.js et le sélecteur le reprennent.
const forceTheme = theme => `<script>localStorage.setItem('skipper-theme', ${JSON.stringify(theme)});</script>`;

// Copie temporaire de la page, à côté de l'originale pour garder les chemins relatifs.
function harness(source, theme, withStub) {
  const html = readFileSync(source, 'utf8')
    .replace('<meta charset="utf-8">', `<meta charset="utf-8">\n${forceTheme(theme)}`)
    .replace(/(<script src="[^"]*defaults\.js"><\/script>)/, `${withStub ? stub : ''}\n$1`);
  const file = source.replace(/\.html$/, `.__shot-${theme}.html`);
  writeFileSync(file, html);
  return file;
}

const shots = [
  { source: 'src/popup/popup.html', theme: 'light', out: 'popup-light.png', w: 344, h: 548, stub: true },
  { source: 'src/popup/popup.html', theme: 'dark', out: 'popup-dark.png', w: 344, h: 548, stub: true },
  { source: 'PRIVACY.html', theme: 'light', out: 'privacy-light.png', w: 900, h: 1180 },
  { source: 'PRIVACY.html', theme: 'dark', out: 'privacy-dark.png', w: 900, h: 1180 },
];

mkdirSync('docs/screenshots', { recursive: true });
for (const { source, theme, out, w, h, stub: withStub } of shots) {
  const page = harness(source, theme, withStub);
  const profile = mkdtempSync(join(tmpdir(), 'skipper-shot-'));
  try {
    execFileSync(browser, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      '--force-device-scale-factor=2',
      `--user-data-dir=${profile}`,
      `--window-size=${w},${h}`,
      '--virtual-time-budget=3000',
      `--screenshot=${resolve('docs/screenshots', out)}`,
      pathToFileURL(resolve(page)).href,
    ], { stdio: 'ignore' });
  } finally {
    rmSync(page, { force: true });
    rmSync(profile, { recursive: true, force: true });
  }
  console.log(`docs/screenshots/${out} (${w} × ${h}, thème ${theme === 'light' ? 'clair' : 'sombre'})`);
}
