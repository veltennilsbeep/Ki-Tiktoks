// node scripts/shots.mjs part outprefix [from to] [w h]  -> rendert Mitte jeder Einstellung, Kontaktblätter à 12
import { chromium } from 'playwright-core'; import fs from 'fs'; import { execSync } from 'child_process';
const [part, pre, from = 0, to = 999, w = 360, h = 640] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); }); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !t.includes('404') || t.startsWith('SHOT')) console.log('LOG', t.slice(0, 900)); });
await p.goto(`http://localhost:8765/index.html?w=${w}&h=${h}&part=${part}`); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const SL = await p.evaluate(() => window.SHOTLIST); const files = [];
for (let i = +from; i < Math.min(SL.length, +to); i++) { const [a, c, n] = SL[i]; const t = (a + c) / 2; const d = await p.evaluate(t => window.renderAt(t), t); const f = `${pre}_${String(i).padStart(3, '0')}_${t.toFixed(2)}.jpg`; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); files.push(f); }
await b.close();
for (let k = 0; k < files.length; k += 12) execSync(`python3 scripts/sheet2.py ${pre}_sheet${k / 12}.jpg ${files.slice(k, k + 12).join(' ')}`);
console.log('shots', SL.length);
