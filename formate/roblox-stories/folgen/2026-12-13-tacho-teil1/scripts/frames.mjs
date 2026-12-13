// node scripts/frames.mjs <ordner> <t:liste|frames> [w h]  -> Einzelbilder
import fs from 'node:fs'; import { open, grab } from './browser.mjs';
const [dir, list, w = '540', h = '960'] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const fr = list.startsWith('t:') ? list.slice(2).split(',').map(x => Math.round(+x * 30)) : list.split(',').map(Number);
const { p, close } = await open(w, h);
for (const f of fr) { const buf = await grab(p, f); fs.writeFileSync(`${dir}/f_${String(f).padStart(5, '0')}.png`, buf); }
await close();
