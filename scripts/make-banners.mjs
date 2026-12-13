// Rend les visuels du Chrome Web Store depuis store/banner.html avec Chrome ou Edge en mode headless.
// Sorties : store/marquee-1400x560.png et store/small-440x280.png
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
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

const page = pathToFileURL(resolve('store/banner.html')).href;
const shots = [
  { file: 'store/marquee-1400x560.png', w: 1400, h: 560, hash: '' },
  { file: 'store/small-440x280.png', w: 440, h: 280, hash: '#small' },
];

for (const { file, w, h, hash } of shots) {
  const profile = mkdtempSync(join(tmpdir(), 'skipper-shot-'));
  try {
    execFileSync(browser, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--user-data-dir=${profile}`,
      `--window-size=${w},${h}`,
      '--virtual-time-budget=2000',
      `--screenshot=${resolve(file)}`,
      page + hash,
    ], { stdio: 'ignore' });
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
  console.log(`${file} (${w} × ${h})`);
}
