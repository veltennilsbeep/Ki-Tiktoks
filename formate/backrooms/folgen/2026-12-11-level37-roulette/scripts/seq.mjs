import { chromium } from 'playwright-core'; import fs from 'fs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 540, height: 960 } }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:8765/index.html?w=540&h=960'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const ts = process.argv[2].split(',').map(Number); let i = 0;
for (const t of ts) { const d = await p.evaluate(n => window.renderFrame(n), Math.round(t * 30)); fs.writeFileSync(`out/seq${i++}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close();
