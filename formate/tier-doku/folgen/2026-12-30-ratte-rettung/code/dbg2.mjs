import fs from 'fs';
// Node-Import der Timeline braucht JSON-Import-Attribute: ok in Node 22
const TL = await import('./rettung_timeline.js');
for (const s of TL.SHOTS) console.log(TL.toNew(s.t0).toFixed(2), TL.toNew(s.t1).toFixed(2), JSON.stringify(s.focus).slice(0,30), JSON.stringify(s.pos0), s.fov, s.k);
