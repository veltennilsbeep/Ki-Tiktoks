import { chromium } from 'playwright-core';
import fs from 'fs';
const exe = fs.readdirSync('/opt/pw-browsers').filter(d=>d.startsWith('chromium-'))[0];
const browser = await chromium.launch({ executablePath: `/opt/pw-browsers/${exe}/chrome-linux64/chrome`, args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
await page.goto('http://127.0.0.1:8765/index.html');
await page.waitForFunction(() => window.VIDEO_READY || window.LOAD_ERR, null, { timeout: 120000 });
const r = await page.evaluate(() => window.voicePan());
const by = {}; for (const x of r) { (by[x.k] ??= []).push(x); }
const out = {}; for (const [k, a] of Object.entries(by)) out[k] = { pan: +(a.reduce((s, x) => s + x.pan, 0) / a.length).toFixed(2), dist: +(a.reduce((s, x) => s + x.dist, 0) / a.length).toFixed(2) };
fs.writeFileSync('voicepan.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
await browser.close();
