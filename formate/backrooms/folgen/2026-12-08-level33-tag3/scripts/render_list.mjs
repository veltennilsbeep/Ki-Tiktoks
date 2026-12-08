// node scripts/render_list.mjs list.json dir w h  – rendert genau diese Frames (überschreibt)
import { chromium } from 'playwright-core'; import fs from 'fs';
const [lf, dir, w, h] = process.argv.slice(2); const L = JSON.parse(fs.readFileSync(lf));
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); });
await p.goto(`http://localhost:8765/index.html?w=${w}&h=${h}&part=1&q=0.94`); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const t0 = Date.now(); let i = 0;
for (const n of L) { const d = await p.evaluate(n => window.renderFrame(n), n); fs.writeFileSync(`${dir}/${String(n).padStart(5, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); if (++i % 50 === 0) console.log(i, '/', L.length, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
console.log('DONE'); await b.close();
