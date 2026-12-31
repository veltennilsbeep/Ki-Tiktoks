import { SHOTS, toOld, toNew, aAt, bAt, ferAt, canAt, OUTRO_T, MAIN_T, HARD } from './rettung_timeline.js';
import W from './words.json' with { type: 'json' };
const wi = r => W.findIndex(w => w[1] > r) - 1;
SHOTS.forEach((s, i) => { const d = toNew(s.t1) - toNew(s.t0); if (d < 0.95 || d > 1.55) console.log('shot', i, 'w', wi(s.t0), toNew(s.t0).toFixed(2), d.toFixed(2), JSON.stringify(s.focus)); });
const shotOf = r => SHOTS.findIndex(s => r >= s.t0 && r < s.t1);
let p = null, n = 0;
for (let f = Math.ceil(toNew(MAIN_T) * 30); f < toNew(OUTRO_T) * 30; f++) { const r = toOld(f / 30), si = shotOf(r), a = aAt(r), b = bAt(r), k = ferAt(r), c = canAt(r);
  if (p && p.si === si) for (const [nm, cc, q] of [['A', a, p.a], ['B', b, p.b], ['F', k, p.k], ['C', c, p.c]]) { const d = Math.hypot(cc.x - q.x, cc.y - q.y, cc.z - q.z); const lim = (cc.fly > 0.3) ? 0.12 : 0.03; if (d > lim && cc.show !== 0) { console.log(nm, 'jump', f, (f / 30).toFixed(2), 'w', wi(r), d.toFixed(3)); n++; } }
  p = { si, a, b, k, c }; }
console.log('Sprünge:', n, 'shots', SHOTS.length);
