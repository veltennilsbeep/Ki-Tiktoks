// analyse: camera jumps inside shots caused by the pause cut + very short shots
import fs from 'fs';
const tl = await import('./' + (process.argv[2] || 'kornnatter_timeline.js'));
const W = JSON.parse(fs.readFileSync('words.json')), W2 = JSON.parse(fs.readFileSync('words_cut.json'));
const KN = []; W.forEach((w, i) => { KN.push([W2[i][1], w[1]], [W2[i][2], w[2]]); }); KN.sort((a, b) => a[0] - b[0]);
const toOld = t => { if (t <= KN[0][0]) return t * KN[0][1] / KN[0][0]; const L = KN[KN.length - 1]; if (t >= L[0]) return L[1] + (t - L[0]);
  let lo = 0, hi = KN.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (KN[m][0] <= t) lo = m; else hi = m; } const [a0, b0] = KN[lo], [a1, b1] = KN[hi]; return a1 > a0 ? b0 + (b1 - b0) * (t - a0) / (a1 - a0) : b0; };
const DUR = W2[W2.length - 1][2] + (tl.DURATION - W[W.length - 1][2]);
const shotOf = r => tl.SHOTS.findIndex(s => r >= s.t0 && r < s.t1);
let prev = null, jumps = [], rawJ = 0, frames = 0;
for (let f = 0; f < Math.round(DUR * 30); f++) {
  const r = toOld(f / 30), c = tl.camAt(r), si = shotOf(r);
  if (prev && prev.si === si) {
    const d = Math.hypot(...c.pos.map((v, k) => v - prev.pos[k])), dr = r - prev.r;
    prev.ds.push(d); if (dr > 0.1) rawJ++;
    prev.list.push([f, d, dr]);
  }
  frames++;
  if (!prev || prev.si !== si) prev = { si, ds: [], list: [] };
  prev.pos = c.pos; prev.r = r;
  if (prev.list.length) { const ds = prev.ds.slice().sort((a, b) => a - b), med = ds[ds.length >> 1] || 0; const [ff, d, dr] = prev.list[prev.list.length - 1]; if (dr > 0.1 && d > 3 * med && d > 1e-4) jumps.push([ff, si, (d / Math.max(med, 1e-6)).toFixed(1), dr.toFixed(2)]); }
}
const toNew = r => { for (let i = 1; i < KN.length; i++) if (r <= KN[i][1]) { const [a0, b0] = KN[i - 1], [a1, b1] = KN[i]; return b1 > b0 ? a0 + (a1 - a0) * (r - b0) / (b1 - b0) : a0; } return r; };
const lens = tl.SHOTS.map(s => toNew(Math.min(s.t1, W[W.length-1][2])) - toNew(s.t0));
const words = s => W.filter(w => w[1] < s.t1 && w[2] > s.t0).length;
console.log('frames', frames, 'cut pauses inside a shot:', rawJ, '(harmless if motion runs in cut time)', 'visible camera jumps:', jumps.length);
console.log('first jumps [frame, shot, xMedianStep, rawSkip]:', JSON.stringify(jumps.slice(0, 12)));
const short = tl.SHOTS.map((s, i) => [i, lens[i], words(s)]).filter(x => x[1] < 1.0);
console.log('shots', tl.SHOTS.length, 'under 1.0 s:', short.length, 'with <=2 words:', short.filter(x => x[2] <= 2).length);
console.log(short.slice(0, 15).map(([i, l, n]) => `#${i} ${l.toFixed(2)}s ${n}w`).join(' | '));
