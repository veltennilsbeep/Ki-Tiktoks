// node camdbg.mjs t1,t2 (Schnitt-Zeit) -> Kamera + Schildkröte
import { camAt, toOld, turtAt, SHOTS, stateAt } from './rettung_timeline.js';
const f = a => a.map(v => v.toFixed(2)).join(',');
for (const tc of process.argv[2].split(',').map(Number)) { const t = toOld(tc), c = camAt(t), tu = turtAt(t), sh = SHOTS.find(s => t >= s.t0 && t < s.t1);
  console.log(tc, 'shot', sh && sh.mi, JSON.stringify(sh && sh.pos0), 'pos', f(c.pos), 'tgt', f(c.target), 'inT', c.inT, 'turt', f([tu.x, tu.y, tu.z])); }
