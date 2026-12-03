import fs from 'fs';
import { SHOTS, DURATION } from './kan_timeline.js';
const W = JSON.parse(fs.readFileSync('words_v2.json')), C = JSON.parse(fs.readFileSync('words_cut_v2.json'));
const K = []; W.forEach((w, i) => { K.push([w[1], C[i][1]], [w[2], C[i][2]]); }); K.sort((a, b) => a[0] - b[0]);
const N = t => { if (t <= K[0][0]) return t; if (t >= K[K.length - 1][0]) return K[K.length - 1][1] + (t - K[K.length - 1][0]); for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a0, b0] = K[i - 1], [a1, b1] = K[i]; return a1 > a0 ? b0 + (b1 - b0) * (t - a0) / (a1 - a0) : b0; } };
const d = SHOTS.map(s => N(s.t1) - N(s.t0));
console.log('final: shots', d.length, 'max', Math.max(...d).toFixed(2), 'min', Math.min(...d).toFixed(2), 'avg', (d.reduce((a, b) => a + b) / d.length).toFixed(2), 'dur', N(DURATION).toFixed(2), 'first Also', N(6.38).toFixed(2));
SHOTS.forEach((s, i) => { const dd = N(s.t1) - N(s.t0); if (dd < 0.45) console.log('short', i, s.t0.toFixed(2), s.t1.toFixed(2), '->', dd.toFixed(2), JSON.stringify(s.focus)); });
