// node scripts/render_t.mjs list.json dir w h  – list = [[name, t_alt], …]; rendert Zeitpunkte der alten Zeitachse (v2-Zusatzbilder)
import { chromium } from 'playwright-core'; import fs from 'fs';
const [lf, dir, w, h] = process.argv.slice(2); const L = JSON.parse(fs.readFileSync(lf)); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('pageerror', e => { console.log('ERR', e.message); process.exit(1); });
await p.goto(`http://localhost:8765/index.html?w=${w}&h=${h}&part=1&q=0.94`); await p.waitForFunction(() => window.READY, null, { timeout: 600000 });
let i = 0; for (const [name, t] of L) { if (fs.existsSync(`${dir}/${name}.jpg`) && fs.statSync(`${dir}/${name}.jpg`).size > 50000) continue; const d = await p.evaluate(n => window.renderFrame(n), Math.round(t * 30)); fs.writeFileSync(`${dir}/${name}.jpg`, Buffer.from(d.split(',')[1], 'base64')); if (++i % 40 === 0) console.log(i, '/', L.length); }
console.log('DONE'); await b.close();
