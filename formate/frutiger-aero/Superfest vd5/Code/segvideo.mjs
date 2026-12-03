import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
// Aufruf: node segvideo.mjs <segment> [fps] [nur jeden n-ten Frame]  -> frames_all/f00000.jpg (globale Nummer)
const [seg, fpsArg, stepArg, partArg] = process.argv.slice(2); const fps = Number(fpsArg || 30); const step = Number(stepArg || 1);
const TL = JSON.parse(fs.readFileSync('/home/claude/sf/code/timeline.json'));
const S = TL.segments.find((s) => s.name === seg);
const dir = '/home/claude/sf/code/frames_all'; fs.mkdirSync(dir, { recursive: true });
const port = 8800 + Math.floor(Math.random() * 100);
const server = spawn('python3', ['-m', 'http.server', String(port)], { cwd: '/home/claude/sf/code', stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', async (e) => { console.log('[err]', e.message); await browser.close(); server.kill(); process.exit(1); });
await page.goto(`http://127.0.0.1:${port}/index.html?seg=${seg}&video=1`);
await page.waitForFunction(() => window.__done === true, null, { timeout: 300000 });
let f0 = Math.ceil(S.start * fps), f1 = Math.ceil(S.end * fps);
if (partArg) { const [k, n] = partArg.split('/').map(Number); const len = Math.ceil((f1 - f0) / n); const a = f0 + k * len; f1 = Math.min(f1, a + len); f0 = a; } const t0 = Date.now();
for (let f = f0; f < f1; f += step) {
  await page.evaluate((t) => window.__renderAt(t), f / fps);
  await page.locator('#stage').screenshot({ path: `${dir}/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
}
console.log(seg, 'frames', f0, '-', f1 - 1, 'in', ((Date.now() - t0) / 1000).toFixed(0), 's');
await browser.close(); server.kill();
