import fs from 'node:fs'; import { open } from './browser.mjs';
const [page, out, w='540', h='960', frames='0'] = process.argv.slice(2);
const { p, close } = await open(w, h, '', page);
for (const f of frames.split(',')) { await p.evaluate(n => window.renderFrame(+n), f); const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png')); fs.writeFileSync(out.replace('%', f), Buffer.from(d.split(',')[1], 'base64')); }
await close();
