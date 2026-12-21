// node scripts/fps1.mjs <seite> <ordner> [schritt_s=1] – 1 Bild pro Sekunde (540x960) zum Prüfen
import fs from 'node:fs'; import { open } from './browser.mjs';
const [page, dir, step = '1'] = process.argv.slice(2); const { p, close } = await open(540, 960, '', page); fs.mkdirSync(dir, { recursive: true });
const N = await p.evaluate(() => window.FRAMES);
for (let f = 0, i = 0; f < N; f += Math.round(30 * +step), i++) { await p.evaluate(n => window.renderFrame(n), f); const d = await p.evaluate(() => document.getElementById('out').toDataURL('image/jpeg', 0.85)); fs.writeFileSync(`${dir}/${String(i).padStart(3, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
await close();
