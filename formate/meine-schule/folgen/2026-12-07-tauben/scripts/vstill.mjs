// node scripts/vstill.mjs <outdir> <frames,comma|shots> [w h]  – Standbilder aus dem Video
import fs from 'node:fs'; import { open } from './browser.mjs';
const [dir = 'out/vt', list = 'shots', w = '540', h = '960'] = process.argv.slice(2);
const { p, close } = await open(w, h, '', 'video.html'); fs.mkdirSync(dir, { recursive: true });
let frames; if (list.startsWith('idx:')) { const info = await p.evaluate(() => window.SHOTS_INFO()); frames = list.slice(4).split(',').map(i => Math.round((info[+i][0] + info[+i][1]) / 2 * 30)); } else if (list === 'shots') { const info = await p.evaluate(() => window.SHOTS_INFO()); frames = info.map(([a, b]) => Math.round((a + b) / 2 * 30)); } else frames = list.split(',').map(Number);
for (const f of frames) { await p.evaluate(n => window.renderFrame(n), f); const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  fs.writeFileSync(`${dir}/f_${String(f).padStart(5, '0')}.png`, Buffer.from(d.split(',')[1], 'base64')); }
console.log('done', frames.length); await close();
