// node scripts/render.mjs <von> <bis(exkl.)> <w> <h> <ordner>  -> PNG-Sequenz
// Browser wird alle 300 Frames neu gestartet (sonst verliert SwiftShader nach ~750 Frames den WebGL-Kontext -> schwarze Bilder)
import fs from 'node:fs'; import { open, grab } from './browser.mjs';
const [a, b, w, h, dir] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const t0 = Date.now(); let ses = null, n = 0;
for (let f = +a; f < +b; f++) { const o = `${dir}/f_${String(f).padStart(5, '0')}.png`; if (fs.existsSync(o)) continue;
  if (!ses || n >= 300) { if (ses) await ses.close(); ses = await open(w, h); n = 0; }
  const buf = await grab(ses.p, f); fs.writeFileSync(o + '.tmp', buf); fs.renameSync(o + '.tmp', o); n++;
  if (f % 30 === 0) console.log('frame', f, ((Date.now() - t0) / 1000 / (f - +a + 1)).toFixed(2), 's/frame'); }
if (ses) await ses.close(); console.log('done', a, b);
