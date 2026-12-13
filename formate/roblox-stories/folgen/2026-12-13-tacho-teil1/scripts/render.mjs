// node scripts/render.mjs <von> <bis(exkl.)> <w> <h> <ordner>  -> PNG-Sequenz
import fs from 'node:fs'; import { open, grab } from './browser.mjs';
const [a, b, w, h, dir] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const { p, close } = await open(w, h); const t0 = Date.now();
for (let f = +a; f < +b; f++) { const o = `${dir}/f_${String(f).padStart(5, '0')}.png`; if (fs.existsSync(o)) continue; { const buf = await grab(p, f); fs.writeFileSync(o + ".tmp", buf); fs.renameSync(o + ".tmp", o); } if (f % 30 === 0) console.log('frame', f, ((Date.now() - t0) / 1000 / (f - +a + 1)).toFixed(2), 's/frame'); }
await close(); console.log('done', a, b);
