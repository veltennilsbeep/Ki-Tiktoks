import fs from 'node:fs'; import { open } from './browser.mjs';
const [scene, w, h, tag, extra = ''] = process.argv.slice(2); process.env.EXTRA = extra;
const { p, close } = await open(w, h); const t0 = Date.now(); await p.evaluate(n => window.renderScene(n), scene); const t1 = Date.now();
await p.evaluate(n => window.renderScene(n), scene); const t2 = Date.now();
const d = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png')); fs.writeFileSync(`out/aa_${tag}.png`, Buffer.from(d.split(',')[1], 'base64'));
console.log(tag, 'frame', ((t2 - t1) / 1000).toFixed(2) + 's'); await close();
