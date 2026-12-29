import * as T from './rettung_timeline.js';
const ts = process.argv[2].split(',').map(Number);
for (const tc of ts) { const t = T.toOld(tc); const s = T.stateAt(t, {}, null); const c = s.cam; if (!c) { console.log(tc, 'nocam'); continue; }
  console.log(tc.toFixed(1), 'raw', t.toFixed(2), 'pos', c.pos.map(v => v.toFixed(2)).join(','), 'tgt', c.target.map(v => v.toFixed(2)).join(','), 'inC', !!c.inC, 'chin', [s.chin.x, s.chin.y, s.chin.z].map(v => v.toFixed(2)).join(',')); }
