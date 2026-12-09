// node scripts/still.mjs <seite.html> <ausgabeordner> [w h] [liste]  – rendert window.VIEWS (oder Liste) als PNG
import fs from 'node:fs'; import { open } from './browser.mjs';
const [page = 'look.html', dir = 'out/look', w = '720', h = '1280', list] = process.argv.slice(2);
const { p, close } = await open(w, h, '', page); fs.mkdirSync(dir, { recursive: true });
const n = await p.evaluate(() => window.VIEWS.length); const idx = list ? list.split(',').map(Number) : [...Array(n).keys()];
for (const i of idx) { const name = await p.evaluate(async k => { await window.renderView(k); return window.VIEWS[k].name; }, i);
  const d = await p.evaluate(() => document.getElementById('out').toDataURL('image/png'));
  fs.writeFileSync(`${dir}/${String(i).padStart(2, '0')}_${name}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('ok', i, name); }
await close();
