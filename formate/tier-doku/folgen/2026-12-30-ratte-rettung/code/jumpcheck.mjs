import { SHOTS, toOld, toNew, aAt as gaAt, bAt as gbAt, ferAt as kanAt, OUTRO_T, MAIN_T } from './rettung_timeline.js';
const shotOf = r => SHOTS.findIndex(s => r >= s.t0 && r < s.t1);
let p = null, n = 0;
for (let f = Math.ceil(toNew(MAIN_T) * 30); f < toNew(OUTRO_T) * 30; f++) { const r = toOld(f / 30), si = shotOf(r), a = gaAt(r), b = gbAt(r), k = kanAt(r);
  if (p && p.si === si) for (const [nm, c, q] of [['A', a, p.a], ['B', b, p.b], ['K', k, p.k]]) { const d = Math.hypot(c.x - q.x, c.y - q.y, c.z - q.z); if (d > 0.03 && c.show !== 0) { console.log(nm, 'jump', f, (f / 30).toFixed(2), d.toFixed(3)); n++; } }
  p = { si, a, b, k }; }
console.log('Sprünge:', n);
