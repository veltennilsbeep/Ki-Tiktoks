import { SHOTS, toOld, toNew, chinAt, ferAt, OUTRO_T, MAIN_T } from './rettung_timeline.js';
const shotOf = r => SHOTS.findIndex(s => r >= s.t0 && r < s.t1);
let p = null, n = 0;
for (let f = Math.ceil(toNew(MAIN_T) * 30); f < toNew(OUTRO_T) * 30; f++) { const r = toOld(f / 30), si = shotOf(r), c = chinAt(r), fe = ferAt(r);
  if (p && p.si === si) { const d = Math.hypot(c.x - p.c.x, c.z - p.c.z), df = Math.hypot(fe.x - p.f.x, fe.z - p.f.z); if (d > 0.05) { console.log('CHIN jump', f, (f / 30).toFixed(2), d.toFixed(3)); n++; } if (df > 0.06 && fe.show) { console.log('FER jump', f, (f / 30).toFixed(2), df.toFixed(3)); n++; } }
  p = { si, c, f: fe }; }
console.log('Sprünge:', n);
