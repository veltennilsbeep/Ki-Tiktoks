import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
// node fixframes.mjs <seg> <f0> <f1>  – rendert die Bilder f0..f1 (global, 30 fps) neu nach frames_all
const [seg, a, b] = process.argv.slice(2);
const port = 8600 + Math.floor(Math.random() * 90);
const server = spawn('python3', ['-m', 'http.server', String(port)], { cwd: '/home/claude/sf/code', stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 700));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(`http://127.0.0.1:${port}/index.html?seg=${seg}&video=1`);
await page.waitForFunction(() => window.__done === true, null, { timeout: 300000 });
for (let f = +a; f <= +b; f++) { await page.evaluate((t) => window.__renderAt(t), f / 30);
  await page.locator('#stage').screenshot({ path: `/home/claude/sf/code/frames_all/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
console.log('neu', seg, a, b); await browser.close(); server.kill();
