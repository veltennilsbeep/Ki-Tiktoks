// node scripts/frames_test.mjs <seite> <ordner> <w> <h> <f1,f2,...> – rendert einzelne Bildnummern (Prüfen)
import fs from 'node:fs'; import { open } from './browser.mjs';
const [page, dir, w, h, list] = process.argv.slice(2); const { p, close } = await open(w, h, '', page); fs.mkdirSync(dir, { recursive: true });
for (const f of list.split(',').map(Number)) { await p.evaluate(n => window.renderFrame(n), f); const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png')); fs.writeFileSync(`${dir}/f_${f}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('ok', f); }
await close();
