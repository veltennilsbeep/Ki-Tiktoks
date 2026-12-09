// node scripts/still.mjs part outprefix "t1,t2,..." [w h ao]
import { chromium } from 'playwright-core'; import fs from 'fs'; import { execSync } from 'child_process';
const [part, pre, ts, w = 540, h = 960, ao = 1] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('response', r => { if (r.status() >= 400) console.log('404', r.url()); }); p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); }); p.on('console', m => { const t = m.text(); if (m.type() === 'error' || t.startsWith('SHOT')) console.log('LOG', t.slice(0, 600)); });
const t0 = Date.now();
await p.goto(`http://localhost:8765/index.html?w=${w}&h=${h}&part=${part}&ao=${ao}&hys=${process.env.HYS ?? 1}&rays=${process.env.RAYS ?? 1}`); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
console.log('load', (Date.now() - t0) / 1000);
const files = [];
for (const t of ts.split(',').map(Number)) { const s = Date.now(); const d = await p.evaluate(t => window.renderAt(t), t); const f = `${pre}_${t.toFixed(2)}.jpg`; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); files.push(f); console.log(t, ((Date.now() - s) / 1000).toFixed(1) + 's'); }
await b.close();
execSync(`python3 scripts/sheet.py ${pre}_sheet.jpg ${files.join(' ')}`);
