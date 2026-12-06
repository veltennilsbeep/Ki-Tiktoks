// node scripts/render.mjs part outdir w h [from to]
import { chromium } from 'playwright-core'; import fs from 'fs';
const [part, dir, w = 540, h = 960, from = 0, to = -1] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); });
await p.goto(`http://localhost:8765/index.html?w=${w}&h=${h}&part=${part}&q=0.94`); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
const N = Math.round(await p.evaluate(() => window.DUR * window.FPS)); const end = +to < 0 ? N : +to; const t0 = Date.now();
for (let n = +from; n < end; n++) { const f = `${dir}/${String(n).padStart(5, '0')}.jpg`; if (fs.existsSync(f)) continue; const d = await p.evaluate(n => window.renderFrame(n), n); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); if (n % 50 === 0) console.log(n, '/', end, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
console.log('DONE'); await b.close();
