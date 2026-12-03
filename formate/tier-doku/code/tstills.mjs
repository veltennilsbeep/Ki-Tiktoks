// node tstills.mjs 1.0,17.5,... [ss]  -> stills/t_<t>.png ; also a sheet
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process';
import fs from 'fs';
const ts = process.argv[2].split(',').map(Number);
const ss = process.argv[3] || '1.5';
const server = spawn('python3', ['-m', 'http.server', '8768'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message));
await page.goto(`http://localhost:8768/igel.html?ss=${ss}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
for (const t of ts) {
  const d = await page.evaluate(t => window.TD.frameAt(t, Math.round(t * 30), 'image/jpeg', 0.9), t);
  fs.writeFileSync(`stills/t_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
}
await browser.close(); server.kill();
console.log('done');
