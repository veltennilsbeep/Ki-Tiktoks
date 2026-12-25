import { SHOTS, toOld, toNew, kanAt, ferAt, OUTRO_T, MAIN_T } from './rettung_timeline.js';
const shotOf = r => SHOTS.findIndex(s => r >= s.t0 && r < s.t1);
let p = null, pf = null;
for (let f = Math.ceil(toNew(MAIN_T) * 30); f < toNew(OUTRO_T) * 30; f++) { const r = toOld(f / 30), si = shotOf(r), k = kanAt(r), fe = ferAt(r);
  if (p && p.si === si) { const d = Math.hypot(k.x - p.k.x, k.y - p.k.y, k.z - p.k.z), df = Math.hypot(fe.x - p.f.x, fe.z - p.f.z); if (d > 0.04) console.log('KAN jump', f, (f / 30).toFixed(2), d.toFixed(3)); if (df > 0.06 && fe.show) console.log('FER jump', f, (f / 30).toFixed(2), df.toFixed(3)); }
  p = { si, k, f: fe }; }
