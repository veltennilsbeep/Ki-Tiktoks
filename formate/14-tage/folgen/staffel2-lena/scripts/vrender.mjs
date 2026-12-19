// node scripts/vrender.mjs <von> <bis> <w> <h> <ordner>
import fs from 'node:fs'; import { open } from './browser.mjs';
const [a, b, w, h, dir] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const { p, close } = await open(w, h, '', process.env.PAGE || 'video.html'); const t0 = Date.now(); let n = 0;
for (let f = +a; f < +b; f++) { const o = `${dir}/f_${String(f).padStart(5, '0')}.png`; if (fs.existsSync(o)) continue;
  await p.evaluate(n => window.renderFrame(n), f); const d = await p.evaluate(() => document.getElementById('out').toDataURL('image/png'));
  fs.writeFileSync(o + '.tmp', Buffer.from(d.split(',')[1], 'base64')); fs.renameSync(o + '.tmp', o); n++;
  if (n % 30 === 0) console.log('frame', f, ((Date.now() - t0) / 1000 / n).toFixed(2), 's/frame'); }
await close(); console.log('done', a, b);
