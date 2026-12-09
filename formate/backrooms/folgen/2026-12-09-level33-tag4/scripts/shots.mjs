// node scripts/shots.mjs prefix w h [pos=0.5]  – ein Standbild pro Einstellung (Mitte), Kontaktblatt
import { chromium } from 'playwright-core'; import fs from 'fs'; import { execSync } from 'child_process';
const [pre, w = 360, h = 640, pos = 0.5] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); }); p.on('console', m => { const t = m.text(); if (t.startsWith('SHOT') || m.type() === 'error') console.log(t.slice(0, 900)); });
await p.goto(`http://localhost:8765/index.html?w=${w}&h=${h}&part=1`); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const L = await p.evaluate(() => window.SHOTLIST); const files = [];
for (const [t0, t1, name] of L) { const t = t0 + (t1 - t0) * +pos; const d = await p.evaluate(t => window.renderAt(t), t); const f = `${pre}_${t.toFixed(2)}.jpg`; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); files.push(f); }
await b.close(); console.log(L.map((s, i) => `${i} ${s[0].toFixed(2)} ${s[2]}`).join('\n'));
for (let i = 0; i < files.length; i += 15) execSync(`python3 scripts/sheet.py ${pre}_sheet${i / 15}.jpg ${files.slice(i, i + 15).join(' ')}`);
fs.writeFileSync('plan/cuts.json', JSON.stringify(L.map(s => Math.ceil(s[0] * 30 - 1e-6))));
