import { chromium } from 'playwright-core'; import fs from 'fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8767/index.html'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const d = await p.evaluate(process.argv[2]); fs.writeFileSync(process.argv[3], Buffer.from(d.split(',')[1], 'base64')); await b.close();
