import fs from 'node:fs'; import { open } from '/home/claude/ki-tiktoks/formate/14-tage/folgen/staffel2-lena/scripts/browser.mjs';
const { p, close } = await open(360, 640, '', 'video2.html'); fs.mkdirSync('out/tw', { recursive: true });
for (let i = 0; i < 6; i++) { await p.evaluate(n => window.TESTW(n), i); const d = await p.evaluate(() => document.getElementById('out').toDataURL('image/png')); fs.writeFileSync(`out/tw/${i}.png`, Buffer.from(d.split(',')[1], 'base64')); }
await close();
