// node ostills.mjs 1.0,17.5,... [ss] [raw]  -> stills/t_<t>.jpg   (raw = timeline times, else final video times)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process';
import fs from 'fs';
const tss = process.argv[2].split(','), ts = tss.map(Number);
const ss = process.argv[3] || '1.0', raw = process.argv[4] === 'raw';
const port = 8790 + Math.floor(Math.random() * 100);
const server = spawn('python3', ['-m', 'http.server', String(port)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto(`http://localhost:${port}/kan.html?ss=${ss}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
fs.mkdirSync('stills', { recursive: true });
for (const [i, t] of ts.entries()) {
  const d = await page.evaluate(([t, raw]) => raw ? window.TD.oldAt(t) : window.TD.frameAt(t, Math.round(t * 30), 'image/jpeg', 0.9), [t, raw]);
  fs.writeFileSync(`stills/t_${tss[i]}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
}
await browser.close(); server.kill();
console.log('done');
