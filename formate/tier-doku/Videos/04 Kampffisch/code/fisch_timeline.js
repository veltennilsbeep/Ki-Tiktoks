// Tier-Doku #4 – Kampffisch timeline (times = raw voice-over, words.json; the page maps the tight cut onto these)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 105.35;               // „Folg mir …“
export const DURATION = 107.49;              // video ends right after „… Bewohner!“ (Ian: cut at 1:26)
// all motion is evaluated in CUT time (R/U from timewarp.js), so removed voice pauses never make the camera/objects jump
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const D2R = Math.PI / 180, PI = Math.PI;
// layout (must match fisch.js)
const TX = -2.3, TZ = -2.77, Y0 = 0.795, KX = -2.3;
const Y = k => Y0 + k;
const FILTER = { x: TX - 0.25, z: TZ - 0.095 }, HEATER = { x: TX + 0.215, z: TZ - 0.095 }, CAL = { x: -2.98, y: 1.38 };
const FOOD = { x: -1.9, z: -2.62 }, BUCKET = { x: -1.42, z: -2.5 }, BOWL = { x: -2.735, z: -2.66 };
const REST = { x: TX - 0.011, y: Y0 + 0.2745, z: TZ - 0.003 };
const BAG = [TX + 0.05, Y(0.29), TZ + 0.02], BAG2 = [TX - 0.14, Y(0.285), TZ + 0.03];

// ---------------- fish path (world) ----------------
// key: [t, x, y, z, opts]; tp = teleport at a cut. opts: rot, swim, pitch, rest, gulp, flare, jump: [t0, t1, peakY]
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const P1 = [
  // hook: the fish plops into the small starter tank right away
  K(0, TX - 0.005, Y(0.31), TZ + 0.03, { rot: 1.3, pitch: -0.9, swim: 0.9, mini: 1 }), K(0.55, TX, Y(0.115), TZ + 0.03, { fall: 1, pitch: -0.2, swim: 0.8, mini: 1 }),
  K(1.35, TX + 0.04, Y(0.125), TZ + 0.045, { swim: 0.5, mini: 1 }), K(2.8, TX - 0.04, Y(0.1), TZ + 0.0, { swim: 0.5, mini: 1 }), K(4.4, TX + 0.035, Y(0.135), TZ + 0.05, { swim: 0.6, mini: 1 }),
  K(5.8, TX - 0.03, Y(0.09), TZ + 0.01, { swim: 0.6, mini: 1 }), K(7.2, TX, Y(0.11), TZ + 0.03, { swim: 0.5, mini: 1 }),
  K(7.21, TX, Y(0.2), TZ, { tp: true, hide: true }), K(31.54, TX, Y(0.2), TZ, { hide: true }),
  K(31.55, BAG[0], BAG[1] - 0.012, BAG[2], { tp: true, rot: 0.5, swim: 0.15 }), K(32.94, BAG[0], BAG[1] - 0.012, BAG[2], { rot: 0.9, swim: 0.15 }),
  K(32.95, TX - 0.1, Y(0.085), TZ + 0.05, { tp: true, rot: 1.3, swim: 0.05, pitch: 0.12 }), K(36.5, TX - 0.03, Y(0.08), TZ + 0.06, { swim: 0.05, pitch: 0.12 }),
  K(38.3, TX - 0.01, Y(0.09), TZ + 0.06, { swim: 0.15 }), K(40.85, TX + 0.12, Y(0.19), TZ + 0.05, { swim: 0.55 }),
  K(40.86, TX + 0.16, Y(0.2), TZ + 0.05, { tp: true, rot: -1.6, swim: 0.5 }), K(42.99, TX + 0.0, Y(0.21), TZ + 0.06, { swim: 0.5 }),
  K(43.0, TX + 0.1, Y(0.265), TZ + 0.07, { tp: true, rot: 0.7, swim: 0.6 }), K(43.75, TX + 0.12, Y(0.27), TZ + 0.07, { swim: 0.7 }),
  K(44.65, TX + 0.19, Y(0.27), TZ + 0.06, { jump: [43.75, 44.65, Y(0.37)], swim: 0.9 }), K(45.8, TX + 0.03, Y(0.25), TZ + 0.08, { swim: 0.5 }), K(46.5, TX + 0.06, Y(0.27), TZ + 0.085, { swim: 0.7 }),
  K(47.5, TX + 0.17, Y(0.27), TZ + 0.09, { jump: [46.5, 47.5, Y(0.395)], swim: 0.9 }), K(48.49, TX + 0.12, Y(0.22), TZ + 0.07, { swim: 0.4 }),
  K(48.5, TX - 0.12, Y(0.19), TZ + 0.05, { tp: true, rot: 1.6, swim: 0.35 }), K(50.83, TX + 0.06, Y(0.2), TZ + 0.06, { swim: 0.35 }),
  K(50.84, TX - 0.02, Y(0.276), TZ + 0.075, { tp: true, rot: 0.25, swim: 0.3 }), K(52.4, TX + 0.0, Y(0.28), TZ + 0.08, { swim: 0.3 }),
  K(52.5, TX + 0.0, Y(0.284), TZ + 0.08, { rot: 0.25, gulp: 1, swim: 0.2 }), K(54.54, TX + 0.01, Y(0.284), TZ + 0.08, { gulp: 1, swim: 0.2 }),
  K(54.55, TX - 0.16, Y(0.18), TZ + 0.06, { tp: true, rot: 1.5, swim: 0.35 }), K(58.37, TX + 0.12, Y(0.19), TZ + 0.05, { swim: 0.35 }),
  K(58.38, TX + 0.12, Y(0.17), TZ + 0.05, { tp: true, rot: -1.6, swim: 0.2 }), K(61.3, TX - 0.12, Y(0.16), TZ + 0.06, { swim: 0.2 }),
  K(61.31, TX - 0.07, Y(0.15), TZ + 0.06, { tp: true, rot: 1.4, swim: 0.15, pitch: 0.06 }), K(64.0, TX + 0.1, Y(0.16), TZ + 0.07, { swim: 0.15, pitch: 0.06 }),
  K(66.47, TX + 0.17, Y(0.2), TZ + 0.08, { swim: 0.2 }),
  K(66.48, REST.x, REST.y, REST.z, { tp: true, rot: -0.5, rest: 1, swim: 0.05 }), K(70.79, REST.x, REST.y, REST.z, { rot: -0.5, rest: 1, swim: 0.05 }),
  K(70.8, TX + 0.06, Y(0.28), TZ + 0.06, { tp: true, rot: -1.5, swim: 0.4 }), K(72.62, TX - 0.1, Y(0.28), TZ + 0.06, { swim: 0.4 }),
  K(72.63, TX - 0.02, Y(0.22), TZ + 0.06, { tp: true, rot: 1.3, swim: 0.3 }), K(75.47, TX + 0.06, Y(0.23), TZ + 0.05, { swim: 0.3 }),
  K(75.48, TX - 0.06, Y(0.27), TZ + 0.06, { tp: true, rot: 1.5, swim: 0.35 }), K(76.8, TX + 0.0, Y(0.282), TZ + 0.06, { swim: 0.4 }),
  K(77.0, TX + 0.02, Y(0.284), TZ + 0.06, { rot: PI / 2, gulp: 0.8, swim: 0.3 }), K(77.8, TX + 0.07, Y(0.284), TZ + 0.05, { rot: PI / 2, gulp: 0.8, swim: 0.35 }), K(78.6, TX + 0.12, Y(0.284), TZ + 0.06, { rot: PI / 2, gulp: 0.8, swim: 0.35 }), K(79.45, TX + 0.14, Y(0.27), TZ + 0.06, { swim: 0.35 }),
  K(79.46, TX + 0.1, Y(0.2), TZ + 0.05, { tp: true, rot: -1.6, swim: 0.35 }), K(81.09, TX - 0.06, Y(0.2), TZ + 0.06, { swim: 0.35 }),
  K(81.1, TX - 0.14, Y(0.18), TZ + 0.04, { tp: true, rot: 1.6, swim: 0.3 }), K(84.84, TX + 0.08, Y(0.17), TZ + 0.06, { swim: 0.3 }),
  K(84.85, TX + 0.08, Y(0.15), TZ + 0.06, { tp: true, rot: -1.5, swim: 0.3 }), K(91.26, TX - 0.12, Y(0.15), TZ + 0.06, { swim: 0.3 }),
  K(91.27, TX + 0.08, Y(0.24), TZ + 0.04, { tp: true, rot: -PI / 2, swim: 0.3 }), K(93.79, TX + 0.03, Y(0.245), TZ + 0.04, { rot: -PI / 2, swim: 0.3 }),
  K(93.8, TX - 0.025, Y(0.27), TZ + 0.035, { tp: true, rot: -PI / 2, flare: 1, swim: 0.6 }), K(96.43, TX - 0.03, Y(0.27), TZ + 0.035, { rot: -PI / 2, flare: 1, swim: 0.6 }),
  K(96.44, TX + 0.0, Y(0.19), TZ + 0.06, { tp: true, rot: 1.5, swim: 0.3 }), K(99.72, TX + 0.12, Y(0.2), TZ + 0.05, { swim: 0.3 }),
  K(99.73, TX - 0.15, Y(0.2), TZ + 0.07, { tp: true, rot: 1.5, swim: 0.3 }), K(105.34, TX + 0.05, Y(0.21), TZ + 0.06, { swim: 0.3 }),
  K(END_T, TX - 0.075, Y(0.2), TZ + 0.11, { tp: true, rot: 0.0, swim: 0.25 }), K(DURATION, TX - 0.065, Y(0.205), TZ + 0.11, { rot: 0.0, swim: 0.25 }),
];
const P2 = [
  K(0, BAG2[0], BAG2[1] - 0.012, BAG2[2], { hide: true }), K(91.26, BAG2[0], BAG2[1] - 0.012, BAG2[2], { hide: true }),
  K(91.27, BAG2[0], BAG2[1] - 0.012, BAG2[2], { tp: true, rot: PI / 2, swim: 0.3 }), K(93.79, BAG2[0], BAG2[1] - 0.012, BAG2[2], { rot: PI / 2, swim: 0.3 }),
  K(93.8, BAG2[0], BAG2[1] - 0.012, BAG2[2], { tp: true, rot: PI / 2, flare: 1, swim: 0.6 }), K(96.43, BAG2[0], BAG2[1] - 0.012, BAG2[2], { rot: PI / 2, flare: 1, swim: 0.6 }),
  K(96.44, BAG2[0], BAG2[1], BAG2[2], { tp: true, hide: true }), K(DURATION, BAG2[0], BAG2[1], BAG2[2], { hide: true }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
function pathAt(P, t, mem) {
  let i = P.findIndex(k => k.t > t); if (i < 0) i = P.length;
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)];
  const base = { tm: toNew(t), swim: a.swim ?? 0.3, pitch: a.pitch ?? 0, rest: a.rest ?? 0, gulp: a.gulp ?? 0, flare: a.flare ?? 0, visible: !a.hide, roll: 0, mini: a.mini ?? 0 };
  if (i >= P.length || b.tp || a === b) { if (a.rot !== undefined) mem.rot = a.rot; return { ...base, x: a.x, y: a.y, z: a.z, rot: a.rot ?? mem.rot }; }
  const u = U(t, a.t, b.t), su = smooth(u);
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
  let rot = a.rot ?? mem.rot;
  if (d > 0.015 && b.rot === undefined) { const tgt = Math.atan2(dx, dz); rot = lerpAngle(mem.rot, tgt, clamp01(u * 4)); if (u > 0.25) mem.rot = tgt; }
  else if (b.rot !== undefined) rot = lerpAngle(a.rot ?? mem.rot, b.rot, su);
  let x = lerp(a.x, b.x, su), y = lerp(a.y, b.y, b.fall ? u * u : su), z = lerp(a.z, b.z, su), pitch = lerp(base.pitch, b.pitch ?? 0, su);
  if (b.jump && t >= b.jump[0] && t <= b.jump[1]) {
    const ju = U(t, b.jump[0], b.jump[1]), base0 = lerp(a.y, b.y, ju);
    y = base0 + 4 * (b.jump[2] - base0) * ju * (1 - ju); pitch = (0.5 - ju) * 1.8; x = lerp(a.x, b.x, ju); z = lerp(a.z, b.z, ju);
    rot = Math.atan2(dx, dz);
  }
  // small idle drift so the fish never stands still
  const dr = 0.004 * (1 - base.rest);
  const tf = toNew(t); x += Math.sin(tf * 0.9 + a.t) * dr; y += Math.sin(tf * 1.3 + a.t) * dr * 0.6;
  return { ...base, x, y, z, rot, pitch, swim: lerp(base.swim, b.swim ?? base.swim, su), gulp: lerp(base.gulp, b.gulp ?? 0, su), flare: lerp(base.flare, b.flare ?? 0, su), rest: base.rest, mini: base.mini };
}
const mem1 = { rot: 0.5 }, mem2 = { rot: PI / 2 };
export const f1At = t => pathAt(P1, t, mem1);
export const f2At = t => pathAt(P2, t, mem2);

// ---------------- camera ----------------
const ROOM = [-2.0, 0.8, -2.1], KOM = [TX, 0.95, TZ], MINI = [TX, Y(0.11), TZ + 0.02], TANKC = [TX, Y(0.17), TZ];
const FILTERP = [FILTER.x + 0.03, Y(0.16), FILTER.z], CALP = [CAL.x, CAL.y, -2.95], KNOB = [FILTER.x, Y(0.3), FILTER.z];
const THERMOP = [TX - 0.24, Y(0.12), TZ + 0.14], HEATP = [HEATER.x - 0.05, Y(0.18), HEATER.z], GAP = [TX + 0.03, Y(0.318), TZ + 0.15];
const LIDP = [TX, Y(0.36), TZ], BOTTOM = [TX, Y(0.07), TZ + 0.03], FOODP = [FOOD.x - 0.12, 0.92, FOOD.z], BUCKETP = [BUCKET.x - 0.3, 0.6, BUCKET.z - 0.1];
const BUCKETTH = [BUCKET.x + 0.06, 0.3, BUCKET.z + 0.03], FIGHT = [TX - 0.085, Y(0.27), TZ + 0.035], SNAILP = [TX + 0.07, Y(0.16), TZ + 0.13];
const BOWLP = [BOWL.x, 0.86, BOWL.z], BOWLTANK = [-2.58, 0.92, -2.69], BAGP = [BAG[0], BAG[1] - 0.01, BAG[2]];
const MAIN = [
  [0.0, MINI, 20, 0.62, 14, 40, 1], [1.35, KOM, 25, 1.6, 22, 44],
  [2.83, MINI, 20, 0.75, 18, 40, 1], [4.4, MINI, -25, 0.55, 12, 40, 1],
  [6.83, TANKC, 25, 1.45, 22, 44], [8.4, TANKC, -15, 1.2, 15, 44, 1], [10.3, TANKC, 30, 0.95, 12, 40, 1], [12.0, KOM, 15, 2.6, 25, 44],
  [14.77, TANKC, 20, 1.3, 18, 44, 1],
  [16.7, TANKC, -20, 0.9, 10, 40, 1], [18.4, TANKC, 35, 0.7, 8, 40, 1],
  [20.82, FILTERP, 30, 0.75, 20, 40, 1], [21.7, CALP, 10, 0.9, 5, 40, 1], [23.6, TANKC, 10, 1.2, 15, 44],
  [24.17, FILTERP, 50, 0.45, 15, 40, 1], [26.0, KNOB, 40, 0.3, 35, 40, 1],
  [28.0, [TX - 0.1, Y(0.17), TZ], -15, 1.05, 18, 44, 1],
  [30.0, ROOM, 15, 6.0, 40, 46, 1], [31.55, BAGP, 20, 0.55, 18, 40, 1],
  [32.95, 'f1', 30, 0.42, 10, 40, 1], [34.6, THERMOP, 15, 0.35, 5, 40, 1],
  [36.57, HEATP, 30, 0.8, 18, 40, 1], [38.3, THERMOP, 10, 0.3, 5, 40, 1], [39.5, 'f1', -30, 0.4, 8, 40, 1],
  [40.86, [TX + 0.1, Y(0.17), TZ], 20, 1.05, 16, 44, 1],
  [43.0, 'f1', 20, 0.55, 10, 40, 1], [45.8, [TX + 0.12, Y(0.3), TZ + 0.08], 30, 1.1, 14, 44, 1],
  [48.5, TANKC, 20, 1.35, 22, 44, 1], [50.84, GAP, 15, 0.4, 3, 40, 1], [52.4, 'fh', 40, 0.25, 8, 40, 1],
  [54.55, TANKC, -20, 1.0, 14, 44, 1], [56.0, [TX, Y(0.31), TZ + 0.05], 20, 0.6, -6, 40, 1],
  [57.07, TANKC, 20, 1.35, 20, 44, 1],
  [58.38, ROOM, 25, 6.0, 40, 46, 1], [59.7, TANKC, 25, 1.4, 18, 44],
  [61.3, 'f1', -30, 0.45, 8, 40, 1],
  [64.04, TANKC, 15, 1.1, 14, 44, 1], [66.48, 'f1', 30, 0.33, 2, 40, 1],
  [68.7, TANKC, -20, 1.3, 16, 44, 1],
  [70.8, ROOM, 15, 6.0, 40, 46, 1], [72.0, 'fh', 20, 0.3, 6, 40, 1],
  [72.63, [TX, Y(0.14), TZ + 0.03], 20, 0.75, 14, 40, 1], [74.2, BOTTOM, -25, 0.45, 12, 40, 1],
  [75.48, FOODP, 30, 0.75, 20, 40, 1], [76.6, 'fh', 25, 0.3, 6, 40, 1], [78.0, 'f1', -30, 0.4, 10, 40, 1],
  [79.46, [TX + 0.2, 0.95, TZ], 20, 1.45, 18, 44, 1],
  [81.1, ROOM, 25, 6.0, 40, 46, 1], [82.0, TANKC, 25, 1.0, 14, 44, 1],
  [84.85, BUCKETP, 25, 2.0, 22, 44, 1], [86.3, TANKC, 15, 0.9, 10, 40, 1], [88.3, BUCKETTH, 25, 0.5, 30, 40, 1],
  [89.77, BUCKETP, 30, 1.9, 20, 44, 1],
  [91.27, [BAG2[0] + 0.05, BAG2[1] - 0.02, BAG2[2]], 25, 0.6, 12, 40, 1], [93.8, FIGHT, 0, 0.45, 8, 40, 1], [95.0, FIGHT, 25, 0.38, 6, 40, 1],
  [96.44, TANKC, -20, 1.0, 12, 44, 1], [97.8, SNAILP, 20, 0.25, 5, 40, 1],
  [98.68, TANKC, 20, 1.3, 16, 44, 1],
  [99.73, BOWLP, 25, 0.55, 18, 40, 1], [101.0, BOWLTANK, 22, 0.9, 14, 44, 1], [102.6, BOWLP, -15, 0.42, 12, 40, 1], [104.0, [-2.4, 1.0, -2.72], 15, 1.7, 18, 44, 1],
  [END_T, 'fh', 28, 0.2, 5, 40, 1], [106.4, 'fh', 48, 0.17, 8, 40, 1],
];
const VAR = [[0, 1, 0], [40, 0.78, 8], [-35, 1.22, -6], [62, 0.9, 10], [-55, 1.1, -4]];
function headPos(k) { const s = 0.8 * 0.02; return [k.x + Math.sin(k.rot) * s, k.y + 0.002, k.z + Math.cos(k.rot) * s]; }
export function focusPos(f, t) {
  if (f === 'f1' || f === 'f2') { const k = f === 'f1' ? f1At(t) : f2At(t); return [k.x, k.y, k.z]; }
  if (f === 'fh') return headPos(f1At(t));
  return f;
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * D2R, e = el * D2R, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, Math.max(0.16, base[1] + Math.sin(e) * dist), base[2] + Math.cos(yaw) * h];
}
// camera never behind the back wall, in the left wall, inside the tank (incl. lid), the dresser, the bucket
const blocked = p => (p[1] < 2.8 && (p[2] < -2.93 || p[0] < -3.42)) ||
  (Math.abs(p[0] - TX) < 0.33 && Math.abs(p[2] - TZ) < 0.18 && p[1] > Y0 - 0.01 && p[1] < Y0 + 0.42) ||
  (Math.abs(p[0] - KX) < 0.58 && p[2] < -2.49 && p[1] < 0.82) ||
  (Math.hypot(p[0] - BUCKET.x, p[2] - BUCKET.z) < 0.17 && p[1] < 0.31) || (Math.hypot(p[0] - BOWL.x, p[2] - BOWL.z) < 0.09 && p[1] < 0.98 && p[1] > 0.79);
// ---- shot list, planned in CUT time ----
// Cuts may only sit on MAIN keyword starts (preferred) or anywhere in between; every shot 1.0–1.5 s (cut time).
// Hard cuts (teleports, environment changes) are always kept. A DP picks the cut set that keeps the most
// keyword cuts and lengths close to 1.25 s. Camera of a shot = MAIN entry active at its start.
export const SHOTS = [];
const follow = f => f === 'f1' || f === 'f2' || f === 'fh';
const HARD = [...P1.filter(k => k.tp).map(k => k.t), ...P2.filter(k => k.tp).map(k => k.t), 30.0, 58.38, 70.8, 81.1, 99.73, END_T];
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
for (const p of planShots(MAIN, HARD, DURATION, toNew, toOldT)) {
  const [, focus, yaw, dist, el, fov = 40, novar = 0] = MAIN[p.mi], k = p.k;
  const v = novar ? [k % 2 ? 16 : 0, k % 2 ? 0.88 : 1, 0] : VAR[k % VAR.length];
  const s = { t0: p.t0, t1: p.t1, focus, yaw: yaw + v[0], dist: dist * v[1], el: Math.max(2, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) };
  const f0 = focusPos(focus, s.t0);
  for (const cand of [s.yaw, s.yaw - v[0], s.yaw - 2 * v[0], s.yaw + 30, s.yaw - 30, s.yaw + 55, s.yaw - 55, 0]) {
    if (!blocked(rawPos(f0, cand, s.el, s.dist * 1.07)) && !blocked(rawPos(f0, cand + s.dir * 7, s.el, s.dist * 0.95))) { s.yaw = cand; break; }
  }
  SHOTS.push(s);
}
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const f0 = focusPos(s.focus, s.t0), ft = focusPos(s.focus, t);
  const base = follow(s.focus) ? [lerp(f0[0], ft[0], 0.7), lerp(f0[1], ft[1], 0.5), lerp(f0[2], ft[2], 0.7)] : f0;
  const pos = rawPos(base, s.yaw + s.dir * 7 * u, s.el, s.dist * (1.07 - 0.12 * u));
  return { pos, target: follow(s.focus) ? [ft[0], lerp(f0[1], ft[1], 0.5), ft[2]] : ft, fov: s.fov };
}

// ---------------- subtitles ----------------
export function wordAt(t, words) {
  for (let i = 0; i < words.length; i++) {
    const [w, a, b] = words[i]; const next = words[i + 1];
    const end = next ? Math.min(next[1], Math.max(b, a + 0.2) + 0.08) : b + 0.3;
    if (t >= a - 0.02 && t < end) return w.replace(/[.,:?!…]/g, '');
  }
  return '';
}

export function stateAt(t, s, words) {
  s.time = t; s.tf = toNew(t);
  // build progress values
  s.mini = t < 6.9 ? 1 : 1 - R(t, 6.9, 7.2);
  s.miniWobble = UD(t, 3.5, 3.7, 6.8, 6.9);
  s.tankBase = R(t, 7.2, 7.45);
  s.panes = [0, 1, 2, 3].map(i => R(t, 7.45 + i * 0.2, 7.8 + i * 0.2));
  s.rim = R(t, 8.3, 8.7); s.gravel = R(t, 8.7, 9.1);
  s.level = t < 85.3 ? R(t, 9.2, 10.3) : 1 - R(t, 85.3, 86.3) / 3 + R(t, 86.9, 87.8) / 3;
  s.cloudy = t < 21.7 ? R(t, 16.7, 17.6) : 1 - R(t, 21.8, 23.5);
  s.cold = t >= 32.95 && t < 38.3 ? 1 : t < 40.5 && t >= 38.3 ? 1 - R(t, 38.3, 40.5) : 0;
  s.dirt = t >= 74.0 && t < 75.48 ? R(t, 74.1, 75.1) : 0;
  s.yellow = t < 81.1 ? 0 : t < 86.9 ? R(t, 81.9, 84.4) : 1 - R(t, 86.9, 87.8);
  s.filter = R(t, 20.9, 21.4); s.knob = R(t, 26.1, 27.0);
  s.flow = t < 21.4 ? 0 : 1 - 0.75 * s.knob;
  const fp1 = 3 * U(t, 21.7, 23.5), fp2 = 4 * U(t, 81.1, 81.62);   // calendar flips, in cut time
  s.week = t < 21.7 ? 1 : t < 81.1 ? 1 + Math.min(3, Math.floor(fp1) + (fp1 > 0 ? 1 : 0)) : 4 + Math.min(4, Math.floor(fp2) + 1);
  s.calFlip = t >= 21.7 && t < 23.5 ? fp1 % 1 : t >= 81.1 && t < 81.62 ? fp2 % 1 : -1;
  s.bag = t >= 31.55 && t < 32.95 ? R(t, 31.55, 31.9) : 0;
  s.bag2 = t >= 91.27 && t < 96.44 ? R(t, 91.27, 91.62) : 0;
  s.heater = R(t, 36.7, 37.3); s.heatOn = t > 37.3;
  s.thermoPop = R(t, 34.7, 35.0);
  s.thermo = t < 38.3 ? 0.35 : lerp(0.35, 0.78, R(t, 38.3, 40.4));
  s.lid = R(t, 48.6, 49.5);
  s.lamp = t >= 54.7 && t < 58.38 ? R(t, 54.7, 54.9) : t >= 70.8 ? 1 : 0;
  s.night = t >= 58.38 && t < 70.8 ? 1 : 0;
  s.morning = t >= 70.8 && t < 81.1 ? 1 : 0;
  s.plants = [0, 1, 2].map(i => R(t, 64.3 + i * 0.45, 64.95 + i * 0.45));
  s.food = R(t, 72.7, 73.0);
  s.pelletsA = t >= 72.8 && t < 75.48 ? t : -1;     // too much food: all sink
  s.pelletsB = t >= 76.0 && t < 79.46 ? t : -1;     // dosed: 3 pellets, eaten
  s.leftovers = t >= 74.4 && t < 75.48 ? R(t, 74.4, 74.8) : 0;
  s.bucket = R(t, 84.9, 85.2);
  s.snails = [0, 1, 2].map(i => R(t, 96.9 + i * 0.3, 97.2 + i * 0.3));
  s.bowl = R(t, 100.1, 100.4);
  s.f1 = f1At(t); s.f2 = f2At(t);
  s.cam = camAt(t);
  // labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  lab(4.0, 6.75, { text: 'schwankt!', sub: 'Temperatur & Wasserwerte', screen: [540, 440], color: '#ff6b5e' });
  lab(8.3, 10.2, { text: '60 cm', sub: 'Kantenlänge', screen: [540, 440], scale: 1.15 });
  lab(10.3, 14.6, { text: '54 Liter', sub: 'absolute Untergrenze', screen: [540, 440], scale: 1.1 });
  lab(17.6, 20.7, { text: 'noch keine', sub: 'Bakterien im Wasser', screen: [540, 440] });
  lab(21.8, 23.9, { text: '4 Wochen', sub: 'einlaufen lassen', screen: [540, 440], scale: 1.15 });
  lab(26.8, 27.95, { text: 'kleinste Stufe', screen: [540, 440] });
  lab(30.0, 31.25, { text: 'Woche 4', screen: [540, 440], scale: 1.3 });
  lab(34.7, 36.5, { text: 'zu kalt!', sub: 'Zimmertemperatur', screen: [540, 440], color: '#7fb8ff' });
  lab(38.5, 40.75, { text: '24–26 °C', screen: [540, 440], scale: 1.2 });
  lab(45.9, 48.4, { text: 'Sprunggefahr!', screen: [540, 440], color: '#ff6b5e', scale: 1.05 });
  lab(51.7, 54.45, { text: 'Luftspalt', sub: 'zum Luftholen', screen: [540, 440] });
  lab(55.6, 57.0, { text: 'max. 10 h', sub: 'Licht pro Tag', screen: [540, 440], scale: 1.1 });
  lab(58.38, 59.65, { text: 'Nacht', screen: [540, 440], scale: 1.3 });
  lab(59.75, 61.25, { text: 'mind. 8 h', sub: 'Dunkelheit', screen: [540, 440], scale: 1.1 });
  lab(70.8, 71.95, { text: 'Morgen', screen: [540, 440], scale: 1.3 });
  lab(74.3, 75.4, { text: 'verdirbt das Wasser', screen: [540, 440], color: '#ff6b5e' });
  lab(76.2, 77.1, { text: '1× täglich', screen: [540, 440], scale: 1.15 });
  lab(81.1, 82.0, { text: 'Woche 8', screen: [540, 440], scale: 1.3 });
  lab(86.1, 88.0, { text: '⅓ pro Woche', sub: 'Wasserwechsel', screen: [540, 440], scale: 1.1 });
  lab(88.3, 89.7, { text: 'gleiche Temperatur', screen: [540, 440] });
  lab(94.0, 96.35, { text: '2 Männchen', sub: 'kämpfen bis zum Tod', screen: [540, 440], color: '#ff6b5e' });
  lab(102.0, 105.3, { text: 'Tierquälerei', sub: 'laut Tierschützern', screen: [540, 440], color: '#ff6b5e', scale: 1.05 });
  [[14.77, 16.69, 'Aquarium'], [28.0, 29.99, 'Filter'], [40.86, 42.99, 'Heizstab'], [57.07, 58.37, 'Abdeckung'],
   [68.7, 70.79, 'Pflanzenbeet'], [79.46, 81.09, 'Futterdose'], [89.77, 91.26, 'Wassereimer'], [98.68, 99.72, 'Schnecken']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.25 }));
  s.labels = Lb;
  s.gapArrow = UD(t, 51.7, 51.9, 54.3, 54.45);
  s.jumpArc = UD(t, 47.3, 47.5, 48.3, 48.45);
  s.redX = UD(t, 94.4, 94.6, 96.2, 96.4);
  s.clock = UD(t, 77.15, 77.35, 79.2, 79.45); s.clockP = U(t, 77.2, 79.1);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.38) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  return s;
}
