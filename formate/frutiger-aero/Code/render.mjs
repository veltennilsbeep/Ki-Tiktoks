import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';

const out = process.argv[2] || 'probebild.png';
const server = spawn('python3', ['-m', 'http.server', '8765'], { cwd: '/home/claude/aero', stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('console', (m) => console.log('[page]', m.text()));
page.on('pageerror', (e) => console.log('[err]', e.message));
await page.goto('http://127.0.0.1:8765/index.html' + (process.argv[3] || ''));
await page.waitForFunction(() => window.__done === true, null, { timeout: 300000 });
await page.waitForTimeout(500);
await page.locator('#stage').screenshot({ path: out });
await browser.close();
server.kill();
console.log('saved', out);
