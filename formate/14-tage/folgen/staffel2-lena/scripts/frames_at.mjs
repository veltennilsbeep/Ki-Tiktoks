// node scripts/frames_at.mjs <seite> <ordner> <t1,t2,...> [w h] – einzelne Zeitpunkte (Sekunden) als PNG
import fs from 'node:fs'; import { open } from './browser.mjs';
const [page, dir, list, w = '540', h = '960'] = process.argv.slice(2); const { p, close } = await open(w, h, '', page); fs.mkdirSync(dir, { recursive: true });
for (const ts of list.split(',')) { await p.evaluate(n => window.renderFrame(n), Math.round(+ts * 30)); const d = await p.evaluate(() => document.getElementById('out').toDataURL('image/png')); fs.writeFileSync(`${dir}/t${(+ts).toFixed(2).padStart(6, '0')}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('ok', ts); }
await close();
