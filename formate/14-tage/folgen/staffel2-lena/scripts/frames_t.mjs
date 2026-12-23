import fs from 'node:fs'; import { open } from '/home/claude/ki-tiktoks/formate/14-tage/folgen/staffel2-lena/scripts/browser.mjs';
const [page, dir, ...ts] = process.argv.slice(2);
const { p, close } = await open(540, 960, '', page); fs.mkdirSync(dir, { recursive: true });
for (const t of ts) { await p.evaluate(f => window.renderFrame(f), Math.round(+t * 30)); const d = await p.evaluate(() => document.getElementById('out').toDataURL('image/png')); fs.writeFileSync(`${dir}/t${t}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log('ok', t); }
await close();
