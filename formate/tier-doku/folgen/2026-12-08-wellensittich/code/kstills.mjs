// node sstills.mjs t1,t2,... [raw|cut] [ss] -> stills/t_<t>.jpg  (raw = authoring time, default)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process';
import fs from 'fs';
const ts = process.argv[2].split(',').map(Number), mode = process.argv[3] || 'raw', ss = process.argv[4] || '1';
fs.mkdirSync('stills', { recursive: true });
const port = 8790 + Math.floor(Math.random() * 100);
const server = spawn('python3', ['-m', 'http.server', String(port)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto(`http://localhost:${port}/wellensittich.html?ss=${ss}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
for (const t of ts) {
  const d = await page.evaluate(([t, mode]) => mode === 'raw' ? window.TD.oldAt(t) : window.TD.frameAt(t, Math.round(t * 30), 'image/jpeg', 0.9), [t, mode]);
  fs.writeFileSync(`stills/t_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
}
await browser.close(); server.kill();
console.log('done');
