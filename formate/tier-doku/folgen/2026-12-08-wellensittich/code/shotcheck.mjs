import { SHOTS, DURATION } from './wellensittich_timeline.js';
const d = SHOTS.map(s => s.t1 - s.t0);
console.log('shots', SHOTS.length, 'max', Math.max(...d).toFixed(2), 'min', Math.min(...d).toFixed(2), 'avg', (d.reduce((a, b) => a + b) / d.length).toFixed(2));
let gap = 0; for (let i = 1; i < SHOTS.length; i++) if (Math.abs(SHOTS[i].t0 - SHOTS[i - 1].t1) > 1e-6) gap++;
console.log('gaps', gap, 'end', SHOTS[SHOTS.length - 1].t1, DURATION);
