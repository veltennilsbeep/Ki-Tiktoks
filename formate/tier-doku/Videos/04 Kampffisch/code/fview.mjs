// node fview.mjs out.jpg t "px,py,pz;tx,ty,tz;fov" ...   -> sheet of views
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process';
import fs from 'fs';
const [out, t, ...vs] = process.argv.slice(2);
fs.mkdirSync('stills', { recursive: true });
const server = spawn('python3', ['-m', 'http.server', '8769'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message));
await page.goto(`http://localhost:8769/fisch.html?ss=1.0`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
const names = [];
for (const [i, v] of vs.entries()) {
  const [p, tg, fov] = v.split(';'); const P = p.split(',').map(Number), T = tg.split(',').map(Number);
  const d = await page.evaluate(([t, P, T, f]) => window.TD.view(t, P, T, f), [Number(t), P, T, Number(fov || 40)]);
  fs.writeFileSync(`stills/t_v${i}.jpg`, Buffer.from(d.split(',')[1], 'base64')); names.push('v' + i);
}
await browser.close(); server.kill();
spawn('python3', ['sheet.py', out, names.join(','), String(Math.min(4, names.length))], { stdio: 'inherit' });
