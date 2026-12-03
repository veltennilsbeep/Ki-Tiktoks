// flags camera positions outside the room / behind gehege fences while the focus is inside the gehege
import { SHOTS, camAt, focusPos } from './kan_timeline.js';
const G = { x0: -3.35, x1: -0.95, z0: -2.6, z1: -0.1 };
const inG = p => p[0] > G.x0 && p[0] < G.x1 && p[2] > G.z0 && p[2] < G.z1;
for (const s of SHOTS) for (const u of [0.05, 0.5, 0.95]) {
  const t = s.t0 + (s.t1 - s.t0) * u, c = camAt(t);
  if (c.pos[0] > 30) continue;
  if (inG(c.target) && !inG(c.pos) && c.pos[1] < 0.75 && c.target[1] < 0.5) { console.log('through fence?', t.toFixed(2), c.pos.map(v => v.toFixed(2)).join(','), JSON.stringify(s.focus)); break; }
}
