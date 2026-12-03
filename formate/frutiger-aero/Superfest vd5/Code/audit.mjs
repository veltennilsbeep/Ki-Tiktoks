import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
const segs = process.argv.slice(2);
const port = 8500 + Math.floor(Math.random() * 90);
const server = spawn('python3', ['-m', 'http.server', String(port)], { cwd: '/home/claude/sf/code', stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 700));
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const seg of segs) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', (e) => console.log('[err]', e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?seg=${seg}&video=1`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 300000 });
  const r = await page.evaluate(() => window.__audit());
  console.log(`=== ${seg}: ${r.length} Treffer`); r.forEach((x) => console.log('  ' + x));
  await page.close();
}
await browser.close(); server.kill();
