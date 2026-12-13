// node scripts/still.mjs out/x.png <frame|liste 0,30,60|t:1.5,3> [w h]
import fs from 'node:fs'; import path from 'node:path'; import { open, grab } from './browser.mjs';
let [out = 'out/test.png', frames = '60', w = '540', h = '960'] = process.argv.slice(2);
const list = frames.startsWith('t:') ? frames.slice(2).split(',').map(s => Math.round(+s * 30)) : frames.split(',').map(Number);
const { p, close } = await open(w, h); fs.mkdirSync(path.dirname(out), { recursive: true });
for (const f of list) { const t0 = Date.now(); const buf = await grab(p, f); const o = list.length > 1 ? out.replace('.png', `_${String(f).padStart(5, '0')}.png`) : out; fs.writeFileSync(o, buf); console.log('wrote', o, ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
await close();
