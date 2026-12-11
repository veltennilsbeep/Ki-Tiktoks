import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process'; import fs from 'fs';
const shots = JSON.parse(fs.readFileSync(process.argv[2]));
const port = 8850 + Math.floor(Math.random() * 100);
const server = spawn('python3', ['-m', 'http.server', String(port)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('[err]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto(`http://localhost:${port}/look.html?ss=0.5`); await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
fs.mkdirSync('stills', { recursive: true });
for (const [i, s] of shots.entries()) { const d = await page.evaluate(s => window.shot(...s), s); fs.writeFileSync(`stills/look_${i}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await browser.close(); server.kill(); console.log('done');
