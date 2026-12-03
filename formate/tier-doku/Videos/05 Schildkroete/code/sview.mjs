// node sview.mjs <t> <px,py,pz> <tx,ty,tz> [fov] [name]  -> stills/v_<name>.jpg (free camera, raw time)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process';
import fs from 'fs';
const views = JSON.parse(process.argv[2]);   // [[t,[p],[tg],fov,name],...]
fs.mkdirSync('stills', { recursive: true });
const port = 8890 + Math.floor(Math.random() * 100);
const server = spawn('python3', ['-m', 'http.server', String(port)], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message));
await page.goto(`http://localhost:${port}/schildi.html?ss=1`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 180000 });
for (const [t, p, tg, fov, name] of views) {
  const d = await page.evaluate(([t, p, tg, fov]) => window.TD.view(t, p, tg, fov), [t, p, tg, fov]);
  fs.writeFileSync(`stills/v_${name}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
}
await browser.close(); server.kill();
console.log('done');
