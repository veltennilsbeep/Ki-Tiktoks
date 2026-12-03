// node fstills.mjs 1.0,17.5,... [old|new] [ss] -> stills/t_<t>.jpg  (old = raw voice-over time)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process';
import fs from 'fs';
const tsS = process.argv[2].split(','), ts = tsS.map(Number);
const mode = process.argv[3] || 'old', ss = process.argv[4] || '1.0';
fs.mkdirSync('stills', { recursive: true });
const server = spawn('python3', ['-m', 'http.server', '8768'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto(`http://localhost:8768/fisch.html?ss=${ss}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
for (const [i, t] of ts.entries()) {
  const d = await page.evaluate(([t, mode]) => mode === 'old' ? window.TD.oldAt(t) : window.TD.frameAt(t, Math.round(t * 30), 'image/jpeg', 0.9), [t, mode]);
  fs.writeFileSync(`stills/t_${tsS[i]}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
}
await browser.close(); server.kill();
console.log('done');
