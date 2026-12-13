// node scripts/stills.mjs [szene,szene|all] [w h]  -> out/stills/<szene>.png
import fs from 'node:fs'; import { open } from './browser.mjs';
const [list = 'all', w = '540', h = '960'] = process.argv.slice(2);
const { p, close } = await open(w, h); fs.mkdirSync('out/stills', { recursive: true });
const names = list === 'all' ? await p.evaluate(() => window.SCENE_NAMES) : list.split(',');
for (const n of names) { const t0 = Date.now(); await p.evaluate(n => window.renderScene(n), n);
  const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png')); fs.writeFileSync(`out/stills/${n}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(n, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
await close();
