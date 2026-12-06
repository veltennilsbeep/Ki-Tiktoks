// node view.mjs '<json array of [name,pos,tgt,fov,pose]>'
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process'; import fs from 'fs';
const views = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
fs.mkdirSync('stills', { recursive: true });
const port = 8890 + Math.floor(Math.random() * 90);
const server = spawn('python3', ['-m', 'http.server', String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto(`http://localhost:${port}/view.html`); await page.waitForFunction(() => window.__ready === true, null, { timeout: 90000 });
for (const [n, pos, tgt, fov, pose] of views) { const d = await page.evaluate(a => window.V(...a), [pos, tgt, fov, pose]); fs.writeFileSync(`stills/v_${n}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await browser.close(); server.kill(); console.log('ok');
