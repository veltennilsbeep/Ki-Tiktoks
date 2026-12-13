// node scripts/vrender.mjs <von> <bis(exkl.)> <ordner> : rendert 1620x2880 (Supersampling 1,5) + SMAA, rechnet mit Lanczos auf 1080x1920 runter
import fs from 'node:fs'; import sharp from 'sharp'; import { open, grab } from './browser.mjs';
const [a, b, dir] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const { p, close } = await open(1620, 2880); const t0 = Date.now(); let n = 0;
for (let f = +a; f < +b; f++) { const o = `${dir}/f_${String(f).padStart(5, '0')}.png`; if (fs.existsSync(o)) continue;
  const buf = await grab(p, f); const st = await sharp(buf).stats(); if (st.channels[0].mean + st.channels[1].mean + st.channels[2].mean < 6) { console.log('SCHWARZ bei', f, '-> Neustart'); await close(); process.exit(3); }
  await sharp(buf).resize(1080, 1920, { kernel: 'lanczos3' }).png({ compressionLevel: 3 }).toFile(o + '.tmp'); fs.renameSync(o + '.tmp', o); n++;
  if (n >= 90) { console.log('Teil fertig, Neustart', f); await close(); process.exit(0); }
  if (n % 20 === 0) console.log('frame', f, ((Date.now() - t0) / 1000 / n).toFixed(2), 's/frame'); }
await close(); console.log('done', a, b);
