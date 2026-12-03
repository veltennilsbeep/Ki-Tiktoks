// Prüft die Shot-Liste: keine Einstellung > 2,0 s, keine Lücken/Überlappungen, Ende = Audiolänge
import fs from 'node:fs'; import { open } from './browser.mjs';
const { p, close } = await open(108, 192);
const info = await p.evaluate(() => window.SHOTS_INFO()); const tl = JSON.parse(fs.readFileSync('plan/timeline.json'));
let ok = true, prev = 0; const lens = [];
for (const [a, b, s, i, re] of info) { const L = b - a; lens.push(L); if (Math.abs(a - prev) > 1e-6) { ok = false; console.log('Lücke/Überlappung bei', a.toFixed(2)); } if (L > 2.0) { ok = false; console.log('ZU LANG', s, i, L.toFixed(2)); } if (re) console.log('wiederverwendet: Satz', s, 'Shot', i); prev = b; }
if (Math.abs(prev - tl.duration) > 0.01) { ok = false; console.log('Ende', prev, '!= Dauer', tl.duration); }
console.log(`${info.length} Einstellungen, Ø ${(lens.reduce((x, y) => x + y) / lens.length).toFixed(2)} s, max ${Math.max(...lens).toFixed(2)} s, min ${Math.min(...lens).toFixed(2)} s ->`, ok ? 'OK' : 'FEHLER');
fs.writeFileSync('plan/shots.json', JSON.stringify(info.map(([a, b, s, i]) => ({ t0: +a.toFixed(3), t1: +b.toFixed(3), satz: s, shot: i })), null, 1));
await close();
