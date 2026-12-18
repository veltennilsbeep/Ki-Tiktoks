import { chromium } from 'playwright-core'; import fs from 'fs';
const exe = fs.readdirSync('/opt/pw-browsers').filter(d=>d.startsWith('chromium-'))[0];
const b = await chromium.launch({ executablePath: `/opt/pw-browsers/${exe}/chrome-linux64/chrome`, args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const page = await b.newPage({ viewport: { width: 540, height: 960 } });
await page.goto('http://127.0.0.1:8765/index.html'); await page.waitForFunction(() => window.VIDEO_READY || window.LOAD_ERR, null, { timeout: 120000 });
const views = JSON.parse(process.argv[2]);
for (const [i, v] of views.entries()) fs.writeFileSync(`/tmp/dv${i}.jpg`, Buffer.from((await page.evaluate(v => window.debugView(...v), v)).split(',')[1], 'base64'));
await b.close();
