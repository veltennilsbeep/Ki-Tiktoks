import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
// node probe.mjs <seg> [t1,t2,...] -> probe/<seg>/f_NN.jpg (Standard: Mitte jeder 1,5-s-Einstellung)
const [seg, arg] = process.argv.slice(2);
const TL = JSON.parse(fs.readFileSync('/home/claude/sf/code/timeline.json')); const S = TL.segments.find((s) => s.name === seg);
let times = arg && arg.includes(',') ? arg.split(',').map(Number) : [];
if (!times.length) for (let t = S.start + 0.75; t < S.end; t += 1.5) times.push(+t.toFixed(2));
const dir = '/home/claude/sf/code/probe/' + seg; fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f);
const port = 8700 + Math.floor(Math.random() * 90);
const server = spawn('python3', ['-m', 'http.server', String(port)], { cwd: '/home/claude/sf/code', stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 700));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => console.log('[err]', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto(`http://127.0.0.1:${port}/index.html?seg=${seg}&video=1`);
await page.waitForFunction(() => window.__done === true, null, { timeout: 300000 });
const t0 = Date.now();
for (let i = 0; i < times.length; i++) { await page.evaluate((t) => window.__renderAt(t), times[i]);
  await page.locator('#stage').screenshot({ path: `${dir}/f_${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 88 }); }
console.log(seg, times.length, 'Bilder', ((Date.now() - t0) / 1000 / times.length).toFixed(1), 's/Bild', JSON.stringify(times));
await browser.close(); server.kill();
