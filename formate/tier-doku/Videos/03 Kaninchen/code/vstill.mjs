// node vstill.mjs out.jpg t px,py,pz tx,ty,tz [fov]   free-camera check still (raw time)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process'; import fs from 'fs';
const [out, t, p, tg, fov] = process.argv.slice(2);
const port = 8900 + Math.floor(Math.random() * 90);
const server = spawn('python3', ['-m', 'http.server', String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message));
await page.goto(`http://localhost:${port}/kan.html?ss=1`); await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
const views = t.split(';').map((tt, i) => [Number(tt), p.split(';')[i].split(',').map(Number), tg.split(';')[i].split(',').map(Number)]);
for (const [i, [tt, pp, gg]] of views.entries()) { const d = await page.evaluate(([a, b, c, f]) => window.TD.view(a, b, c, f), [tt, pp, gg, Number(fov || 40)]); fs.writeFileSync(out.replace('.jpg', `_${i}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
await browser.close(); server.kill();
