import { SHOTS, toNew } from './rettung_timeline.js';
for (const s of SHOTS) console.log(toNew(s.t0).toFixed(2), toNew(s.t1).toFixed(2), s.mi, JSON.stringify(s.focus), JSON.stringify(s.pos0), s.fov, s.k);
