// node scripts/redo.mjs dir "Name1|Name2" [tvon,tbis]  – löscht Frames dieser Einstellungen (Namensanfang) bzw. Zeitbereichs
import { chromium } from 'playwright-core'; import fs from 'fs';
const [dir, names, range] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 90, height: 160 } });
await p.goto('http://localhost:8765/index.html?w=90&h=160&ao=0'); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const L = await p.evaluate(() => window.SHOTLIST); await b.close();
const N = names ? names.split('|') : []; let del = 0; const rs = range ? range.split(',').map(Number) : null;
for (const [t0, t1, name] of L) if (N.some(n => name.startsWith(n)) || (rs && t1 > rs[0] && t0 < rs[1])) { for (let n = Math.ceil(t0 * 30 - 1e-6); n < t1 * 30; n++) { const f = `${dir}/${String(n).padStart(5, '0')}.jpg`; if (fs.existsSync(f)) { fs.unlinkSync(f); del++; } } console.log('neu:', t0.toFixed(2), name); }
console.log('gelöscht', del);
