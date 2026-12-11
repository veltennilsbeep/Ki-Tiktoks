// node scripts/still.mjs prefix "t1,t2,..." [w h] -> out/prefix_sheet.jpg
import { chromium } from 'playwright-core'; import fs from 'fs'; import { execSync } from 'child_process';
const [pre, ts, w = 540, h = 960] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); }); p.on('console', m => { if (m.type() === 'error' && !m.text().includes('404')) console.log('LOG', m.text().slice(0, 300)); });
const t0 = Date.now(); await p.goto(`http://localhost:8765/index.html?w=${w}&h=${h}`); await p.waitForFunction(() => window.READY, null, { timeout: 600000 }); console.log('load', (Date.now() - t0) / 1000);
const files = [];
for (const t of ts.split(',').map(Number)) { const s = Date.now(); const d = await p.evaluate(n => window.renderFrame(n), Math.round(t * 30)); const f = `out/${pre}_${t.toFixed(2)}.jpg`; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); files.push(f); console.log(t, (Date.now() - s) / 1000); }
await b.close(); execSync(`python3 scripts/sheet.py out/${pre}_sheet.jpg ${files.join(' ')}`);
