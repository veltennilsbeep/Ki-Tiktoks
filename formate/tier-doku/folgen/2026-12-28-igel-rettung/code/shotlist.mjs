import { SHOTS, toNew } from './rettung_timeline.js';
for (const s of SHOTS) console.log(toNew(s.t0).toFixed(2), (toNew(s.t1) - toNew(s.t0)).toFixed(2), s.mi, s.k, JSON.stringify(s.focus).slice(0, 30), JSON.stringify(s.pos0));
