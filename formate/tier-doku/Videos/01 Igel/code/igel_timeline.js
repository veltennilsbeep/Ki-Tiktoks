// Tier-Doku #1 – Igel v2 timeline (times = cut voice-over, words_cut.json)
import { lerp, smooth, clamp01 } from './engine_math.js';

export const DURATION = 124.2;
const R = (t, a, b) => smooth((t - a) / (b - a));
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const D2R = Math.PI / 180;

// ---------------- hedgehog path ----------------
// key: [t, x, z, opts]; opts.tp = teleport (no interpolation from the previous key), hide, rot, y, roll, thin, sniff, tilt, slow
const K = (t, x, z, o = {}) => ({ t, x, z, ...o });
const IG = [
  K(0, -0.55, 1.15), K(5.0, -0.25, 0.5),
  K(5.03, -0.25, 0.5, { sniff: 1 }), K(7.0, -0.05, 0.25, { sniff: 1 }), K(8.5, 0.05, 0.1, { sniff: 1 }), K(10.15, 0.15, -0.1, { sniff: 1 }),
  K(10.27, 0.75, -2.45, { tp: true, rot: Math.PI }), K(11.8, 0.75, -2.45, { rot: Math.PI }), K(13.48, 1.25, -2.45),
  K(13.66, 0.15, -3.62, { tp: true }), K(14.75, 0.45, -3.7),
  K(14.8, 0.45, -3.7, { tp: true, hide: true }), K(19.85, 0.45, -3.7, { hide: true }),
  K(19.89, 0.43, -3.15, { tp: true, rot: 0 }), K(22.2, 0.43, -2.35), K(23.9, 0.28, -2.0),
  K(24.01, 0.25, 0.35, { tp: true, rot: 2.6 }), K(25.0, 0.25, 0.35, { rot: 2.0 }), K(26.1, 0.15, 0.22, { rot: 1.2 }), K(28.45, 0.0, -0.05, { rot: -2.6 }),
  K(28.53, -0.35, -1.2, { tp: true }), K(29.9, -0.78, -1.72), K(30.0, -0.78, -1.72, { hide: true }),
  K(41.45, -0.78, -1.72, { hide: true }),
  K(41.49, -0.45, -0.25, { tp: true }), K(42.9, -0.86, -0.64), K(43.55, -0.96, -0.77),
  K(43.65, -0.93, -0.73, { tp: true, rot: 0.67 }), K(45.1, -0.93, -0.73, { rot: 0.67 }),
  K(45.22, 0.75, 0.75, { tp: true, slow: true }), K(48.4, 0.12, 0.05, { slow: true }),
  K(49.8, 0.12, 0.05, { rot: -1.6 }), K(50.6, -0.12, 0.0, { rot: -1.6 }), K(50.65, -0.12, 0.0, { rot: -1.6, sniff: 1, tilt: 0.25 }), K(53.66, -0.12, 0.0, { rot: -1.6, sniff: 1, tilt: 0.25 }),
  K(53.78, 0.25, -0.45, { tp: true }), K(54.95, 0.52, -0.86), K(55.35, 0.64, -1.05, { y: -0.13, tilt: 0.35 }), K(58.67, 0.72, -1.12, { y: -0.13, tilt: 0.3, paddle: 1 }),
  K(58.79, 0.02, -1.28, { tp: true, rot: 1.3 }), K(63.3, 0.02, -1.28, { rot: 1.3 }),
  K(63.42, 0.15, 0.6, { tp: true, rot: 0.5, sniff: 1 }), K(66.0, 0.15, 0.6, { rot: 0.5 }), K(67.3, 0.15, 0.6, { rot: 0.5 }), K(67.9, 0.15, 0.6, { rot: 0.5, roll: 1 }), K(74.17, 0.15, 0.6, { rot: 0.5, roll: 1 }),
  K(74.29, -0.3, 0.3, { tp: true }), K(77.8, -0.75, 0.75),
  K(77.93, 0.4, 0.2, { tp: true, rot: -0.5, sniff: 1 }), K(79.88, 0.25, 0.0, { sniff: 1 }),
  K(80.0, 0.2, 0.53, { tp: true, y: 0.068, thin: 1, rot: 0.9 }), K(85.06, 0.2, 0.53, { y: 0.068, thin: 1, rot: 0.9 }),
  K(85.18, 0.05, 0.2, { tp: true, thin: 1 }), K(86.6, -0.33, -0.27, { thin: 1, rot: -2.27 }), K(87.0, -0.33, -0.27, { thin: 1, rot: -2.27, sniff: 1, tilt: 0.2 }), K(91.81, -0.33, -0.27, { thin: 0, rot: -2.27, sniff: 1, tilt: 0.2 }),
  K(91.93, 0.15, 0.95, { tp: true }), K(94.0, -0.05, 1.2), K(96.4, -0.1, 1.25, { rot: -1.3 }), K(97.9, -0.62, 1.62), K(98.0, -0.62, 1.62, { hide: true }),
  K(107.5, -0.62, 1.62, { hide: true }),
  K(107.54, 0.95, 1.05, { tp: true }), K(110.9, 0.47, 0.82, { rot: -1.6 }),
  K(111.06, 0.47, 0.82, { rot: -1.6, sniff: 1, tilt: 0.2 }), K(115.73, 0.47, 0.82, { rot: -1.6, sniff: 1, tilt: 0.2 }),
  K(115.85, 0.47, 0.82, { rot: -1.6, sniff: 1, tilt: 0.25 }), K(117.4, 0.47, 0.82, { rot: -1.6, sniff: 1, tilt: 0.25 }), K(121.6, 0.85, 0.35),
  K(124.2, 1.0, 0.1),
];
let lastRot = 0.4;
function igelAt(t) {
  let i = IG.findIndex(k => k.t > t); if (i < 0) i = IG.length;
  const a = IG[Math.max(0, i - 1)], b = IG[Math.min(IG.length - 1, i)];
  if (i >= IG.length || b.tp || a === b) {           // hold a (teleport keys never interpolate)
    return { x: a.x, z: a.z, rot: a.rot ?? lastRot, y: a.y ?? 0, roll: a.roll ?? 0, thin: a.thin ?? 0, sniff: a.sniff ? 0.5 + 0.5 * Math.sin(t * 9) : 0, tilt: a.tilt ?? 0, walk: 0, visible: !a.hide };
  }
  const u = clamp01((t - a.t) / (b.t - a.t));
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
  const moving = d > 0.02;
  let rot = moving ? Math.atan2(dx, dz) : (a.rot ?? lastRot);
  if (moving && b.rot !== undefined && u > 0.85) rot = lerpAngle(rot, b.rot, (u - 0.85) / 0.15);
  if (moving) lastRot = rot;
  const sn = (a.sniff || b.sniff) ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
  const pad = a.paddle || b.paddle ? Math.sin(t * 7) * 0.012 : 0;
  return {
    x: lerp(a.x, b.x, u), z: lerp(a.z, b.z, u), rot,
    y: lerp(a.y ?? 0, b.y ?? 0, u) + pad, roll: lerp(a.roll ?? 0, b.roll ?? 0, u), thin: lerp(a.thin ?? 0, b.thin ?? 0, u),
    sniff: sn, tilt: lerp(a.tilt ?? 0, b.tilt ?? 0, u),
    walk: moving ? t * (a.slow ? 1.4 : 2.4) : (pad ? t * 2 : 0),
    visible: !(a.hide && b.hide) && !(a.hide && u < 1),
  };
}
function lerpAngle(a, b, u) { let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * clamp01(u); }

// ---------------- mower ----------------
// drives around the pond (behind it, then down the left side) - never across it
const MOWER_PATH = [[1.15, -1.95], [0.05, -1.95], [0.02, -0.55], [0.32, 0.22]];
const MP_LEN = MOWER_PATH.slice(1).map((p, i) => Math.hypot(p[0] - MOWER_PATH[i][0], p[1] - MOWER_PATH[i][1]));
const MP_TOT = MP_LEN.reduce((a, b) => a + b, 0);
function pathPoint(d) {
  d = Math.max(0, Math.min(MP_TOT, d));
  for (let i = 0; i < MP_LEN.length; i++) {
    if (d <= MP_LEN[i] || i === MP_LEN.length - 1) { const u = MP_LEN[i] ? d / MP_LEN[i] : 0; const a = MOWER_PATH[i], b = MOWER_PATH[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }
    d -= MP_LEN[i];
  }
}
function mowerAt(t) {
  if (t < 63.42) return null;
  if (t < 74.29) {
    const d = MP_TOT * R(t, 63.5, 67.6);
    const p = pathPoint(d), q = pathPoint(Math.min(MP_TOT, d + 0.12)), b = pathPoint(Math.max(0, d - 0.12));
    const dx = q[0] - b[0], dz = q[1] - b[1];
    return { x: p[0], z: p[1], rot: Math.atan2(-dz, dx) };
  }
  return { x: 1.2, z: -2.25, rot: 0.2 };
}

// ---------------- camera ----------------
const G = [0, 0, -0.4];
// [t, focus ('igel' | 'mower' | [x,y,z]), yawDeg, dist, elevDeg, fov]
const MAIN = [
  [0.0, 'igel', 20, 6.0, 52, 46], [1.0, 'igel', -35, 1.0, 30],
  [1.85, [0, 0, -1.5], 25, 9.5, 42, 46], [3.44, 'igel', 70, 0.8, 16], [3.99, [0, 0.45, -2.7], 15, 2.0, 22], [4.38, [0, 0, -0.5], 35, 8.5, 55, 46],
  [5.03, 'igel', 40, 0.9, 35], [6.5, 'igel', -50, 0.7, 25], [7.3, 'igel', 10, 1.5, 50], [8.8, 'igel', 90, 0.6, 18],
  [10.27, [0.85, 0.15, -2.55], 15, 1.2, 30], [11.8, 'igel', -60, 0.9, 28],
  [13.66, [0.4, 0.1, -3.8], 180, 2.2, 32], [14.2, [0.4, 0.1, -3.8], 140, 1.4, 25],
  [14.8, [0.43, 0.12, -2.7], 15, 1.0, 22], [15.6, [0.43, 0.12, -2.7], -35, 0.7, 18], [16.4, [0.43, 0.1, -2.7], 35, 0.6, 15],
  [17.58, [0.43, 0.12, -2.7], 30, 0.65, 14], [18.7, [0.43, 0.12, -2.7], -10, 1.2, 32],
  [19.89, 'igel', 165, 0.9, 30], [21.0, 'igel', 20, 0.9, 28],
  [22.25, [0.43, 0.1, -2.6], 40, 1.3, 32], [23.1, 'igel', -30, 0.8, 30],
  [24.01, [0, 0, -0.6], 20, 8.5, 50, 46], [25.1, 'igel', 30, 1.2, 40],
  [26.24, [-0.9, 0.2, -1.6], 25, 3.4, 42, 44], [27.4, [-1.05, 0.3, -2.0], -20, 1.8, 25],
  [28.53, 'igel', 60, 0.9, 25], [29.4, [-1.05, 0.3, -2.0], 40, 2.1, 40],
  [30.26, [-1.0, 0.3, -2.0], 10, 2.5, 40], [31.1, [-1.0, 0.3, -2.0], 55, 1.6, 30],
  [32.08, [-0.8, 0.05, -0.7], 30, 2.0, 50, 44], [33.2, [-0.95, 0.1, -0.85], -20, 0.8, 55], [34.1, [-0.95, 0.12, -0.85], 60, 0.7, 35],
  [35.01, [-0.4, 0, -0.6], 25, 5.0, 50, 44], [35.9, [-0.95, 0.1, -0.85], -40, 0.75, 40],
  [37.16, [-0.9, 0.1, -0.8], 35, 1.7, 45], [38.2, [-1.0, 0.12, -0.9], -10, 0.9, 35],
  [39.09, [-1.0, 0.15, -0.9], 60, 1.2, 30], [40.3, [-0.88, 0.1, -0.66], 40, 0.55, 14],
  [41.49, 'igel', 80, 0.8, 30], [42.6, [-0.9, 0.1, -0.68], 30, 0.7, 25],
  [43.65, [-0.93, 0.1, -0.75], 40, 0.8, 30], [44.4, [-0.95, 0.12, -0.8], -10, 1.4, 45],
  [45.22, [0, 0, -0.5], 20, 8, 48, 46], [46.3, 'igel', 30, 1.0, 35], [47.4, 'igel', -40, 0.6, 20],
  [48.49, [-0.2, 0.05, 0.0], 20, 1.4, 45], [49.5, [-0.3, 0.05, -0.03], -40, 0.7, 30],
  [50.84, 'igel', 60, 0.55, 25], [52.17, [-0.25, 0.05, 0], 10, 1.2, 40], [52.95, 'igel', -50, 0.6, 30],
  [53.78, [0.3, 0, -0.8], 25, 7.5, 50, 46], [54.55, 'igel', 40, 0.9, 35], [55.1, [0.68, -0.02, -1.08], 20, 0.9, 40],
  [56.06, 'igel', -30, 0.6, 45], [57.3, 'igel', 50, 0.75, 55],
  [58.79, [0.4, 0, -1.1], 20, 1.6, 40], [59.4, [0.45, 0, -1.02], 25, 1.0, 40], [60.5, [0.45, 0, -1.02], 75, 0.7, 25],
  [61.54, [0.45, 0, -1.02], -10, 1.1, 40], [62.4, [0.45, 0, -1.02], 40, 1.6, 50],
  [63.42, [0.6, 0, -0.7], 25, 4.6, 55, 44], [64.5, 'mower', 0, 1.6, 38],
  [65.78, 'igel', 20, 0.75, 25], [66.6, 'mower', -40, 1.5, 38], [67.27, 'igel', 40, 0.6, 30],
  [68.42, [0.3, 0, 0.35], 10, 4.2, 58, 44], [69.8, 'igel', -50, 0.65, 25], [70.9, 'mower', 40, 1.4, 32], [72.1, [0.3, 0, 0.2], 30, 4.5, 65, 44], [73.2, 'igel', 10, 0.55, 30],
  [74.29, [0.3, 0, -0.8], 20, 8, 48, 46], [75.2, [1.1, 0.15, -2.1], -30, 1.5, 30], [76.24, [1.1, 0.15, -2.1], 15, 2.2, 42],
  [77.93, [0, 0, -1.0], 30, 9, 45, 46], [79.0, 'igel', 40, 0.9, 35],
  [80.0, [0.2, 0.1, 0.55], 30, 1.3, 42], [81.2, [0.2, 0.1, 0.55], -40, 0.6, 30], [82.4, [0.2, 0.1, 0.55], 70, 0.7, 50], [83.33, [0.2, 0.1, 0.55], 10, 1.0, 35],
  [85.18, [-0.3, 0.05, -0.2], 30, 1.6, 45], [86.23, [-0.5, 0.05, -0.4], -30, 0.7, 35],
  [87.4, 'igel', 60, 0.55, 25], [88.6, 'igel', -10, 0.8, 45], [90.22, [-0.45, 0.05, -0.35], 20, 1.2, 40],
  [91.93, [0, 0, 0], 40, 8, 50, 46], [93.0, [-0.7, 0.1, 1.5], 40, 1.6, 40], [94.05, [-0.75, 0.1, 1.6], -20, 1.3, 35], [95.4, [-0.75, 0.15, 1.6], 60, 1.4, 32], [96.5, 'igel', 85, 1.0, 40], [97.6, [-0.4, 0, 0.8], 30, 6.5, 52, 46],
  [98.28, [-0.72, 0.15, 1.6], 40, 2.3, 38], [99.1, [-0.72, 0.1, 1.68], 38, 0.95, 25], [100.0, [-0.72, 0.08, 1.68], 52, 0.65, 18], [101.1, [-0.72, 0.1, 1.68], 25, 1.2, 35],
  [102.47, [-0.72, 0.08, 1.68], 45, 0.55, 15], [103.8, [-0.72, 0.1, 1.68], 32, 1.0, 40],
  [105.61, [-0.72, 0.15, 1.6], 40, 2.6, 40], [106.5, [-0.5, 0, 1.0], 30, 5.5, 50, 46],
  [107.54, [0.2, 0, 0.2], 20, 7.5, 50, 46], [108.4, [0.25, 0.05, 0.75], 20, 1.0, 45], [109.4, 'igel', 60, 0.75, 30], [110.2, [0.3, 0.05, 0.75], -30, 0.8, 40],
  [111.06, [0.3, 0.05, 0.75], 10, 1.0, 50], [112.3, 'igel', 70, 0.6, 25], [113.26, [0.3, 0.05, 0.75], -20, 0.9, 45], [114.5, 'igel', 30, 0.7, 30],
  [115.85, [0.25, 0.05, 0.75], 20, 0.7, 55], [116.8, 'igel', 50, 0.6, 25],
  [117.47, [0, 0, 0.1], 20, 3.8, 55, 44], [118.7, [0, 0, -1.2], 12, 10, 45, 46], [119.9, [0, 0, -1.0], 30, 11, 48, 46],
  [121.65, [0, 0, -1.0], 20, 10.5, 46, 46],
];
// split shots longer than 1.5 s into fresh angles
const VAR = [[0, 1, 0], [40, 0.78, 8], [-35, 1.22, -6], [70, 0.9, 10], [-60, 1.1, -4]];
export const SHOTS = [];
for (let i = 0; i < MAIN.length; i++) {
  const [t0, focus, yaw, dist, el, fov = 40] = MAIN[i];
  const t1 = i + 1 < MAIN.length ? MAIN[i + 1][0] : DURATION;
  const n = Math.max(1, Math.ceil((t1 - t0) / 1.5 - 1e-6));
  for (let k = 0; k < n; k++) {
    const v = VAR[k % VAR.length];
    SHOTS.push({ t0: t0 + (t1 - t0) * k / n, t1: t0 + (t1 - t0) * (k + 1) / n, focus, yaw: yaw + v[0], dist: dist * v[1], el: Math.max(10, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) });
  }
}

function focusPos(f, t) {
  if (f === 'igel') { const g = igelAt(t); return [g.x, (g.y || 0) + 0.07, g.z]; }
  if (f === 'mower') { const m = mowerAt(t) || { x: 1.2, z: -2.25 }; return [m.x, 0.1, m.z]; }
  return f;
}
function camAt(t) {
  let s = SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(clamp01((t - s.t0) / (s.t1 - s.t0)));
  const f0 = focusPos(s.focus, s.t0), ft = focusPos(s.focus, t);
  // camera keeps its spot relative to where the subject was at the start of the shot; the target follows the subject
  const base = s.focus === 'igel' || s.focus === 'mower' ? [lerp(f0[0], ft[0], 0.7), f0[1], lerp(f0[2], ft[2], 0.7)] : f0;
  const yaw = (s.yaw + s.dir * 7 * u) * D2R, el = s.el * D2R, dist = s.dist * (1.07 - 0.12 * u);
  const h = Math.cos(el) * dist;
  const pos = [base[0] + Math.sin(yaw) * h, Math.max(0.16, base[1] + Math.sin(el) * dist), base[2] + Math.cos(yaw) * h];
  return { pos, target: ft, fov: s.fov };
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
  s.time = t;
  const loop = false;
  s.holeCut = loop ? 0 : R(t, 15.5, 16.9);
  s.wild = loop ? 0 : R(t, 26.35, 29.8);
  s.carton = t >= 32.08 && t < 37.16 ? 1 : 0;
  s.cartonFold = R(t, 32.2, 33.95); s.pillowDrop = R(t, 33.95, 34.45); s.soak = R(t, 35.4, 36.9);
  s.house = loop ? 0 : R(t, 37.2, 41.3);
  s.leavesInHouse = t > 42.5 && !loop ? 1 : 0;
  s.water = loop ? 0 : R(t, 49.5, 50.0);
  s.ramp = loop ? 0 : R(t, 59.5, 60.9);
  s.station = loop ? 0 : R(t, 63.42, 63.8);
  s.mower = mowerAt(t);
  s.scale = t >= 80.0 && t < 85.18 ? R(t, 80.0, 80.3) : 0;
  s.food = loop ? 0 : R(t, 86.45, 86.95);
  s.pile = loop ? 0 : R(t, 94.2, 96.6);
  s.milk = loop ? 0 : R(t, 107.7, 108.2);
  s.milkToWater = R(t, 115.9, 116.6);
  // time of day / weather / season
  s.night = (t < 24.0 || (t >= 53.78 && t < 74.29)) ? 1 : 0;
  s.rain = UD(t, 34.95, 35.3, 36.8, 37.15);
  s.summer = UD(t, 45.22, 45.6, 53.4, 53.78);
  s.autumn = (t >= 77.93 && t < 107.54) ? 1 : 0;
  s.frost = (t >= 77.93 && t < 107.54) ? R(t, 97.0, 98.4) : 0;
  s.leaves = (t >= 77.93 && t < 107.54) ? 0.3 + 0.7 * R(t, 92.0, 93.8) : 0;
  s.carX = (t > 13.6 && t < 14.85) ? lerp(-7, 7, R(t, 13.66, 14.8)) : -14;
  s.igel = igelAt(t);
  s.igel2 = t >= 98.0 && t < 107.54;
  const c = camAt(t); s.cam = c;
  // labels
  const L = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) L.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((t - a) / 0.25))) }); };
  lab(17.58, 19.77, { text: '13 × 13 cm', screen: [540, 470] });
  lab(39.09, 41.31, { text: 'ca. 40 × 30 cm', screen: [540, 470] });
  lab(50.84, 52.05, { text: 'jeden Tag frisch', screen: [540, 470] });
  lab(68.9, 74.1, { text: '~400 verletzte Igel', sub: 'Leipzig, 2024', screen: [540, 440], scale: 1.1 });
  lab(74.5, 76.1, { text: 'nur tagsüber', screen: [540, 470] });
  lab(80.3, 82.0, { text: '420 g', sub: 'zu dünn', screen: [540, 440] });
  lab(82.05, 85.0, { text: 'min. 500 g', sub: 'bis Mitte November', screen: [540, 440] });
  lab(99.2, 102.3, { text: '36 °C → 5 °C', sub: 'Körpertemperatur', screen: [540, 440] });
  lab(102.5, 105.5, { text: '~8 Schläge/min', sub: 'Herzschlag', screen: [540, 440] });
  lab(111.06, 113.2, { text: 'Kein Milchzucker!', screen: [540, 440], scale: 1.05 });
  lab(113.3, 115.75, { text: 'Durchfall!', screen: [540, 440], scale: 1.05 });
  lab(119.9, 121.6, { text: 'Keine Milch!', screen: [540, 420], scale: 1.3 });
  s.endCard = 0;
  [[22.25, 23.89, 'Igel-Durchgang'], [30.26, 31.96, 'Wilde Ecke'], [43.65, 45.1, 'Igelhaus'], [52.17, 53.66, 'Wasserstelle'],
   [61.54, 63.3, 'Ausstiegshilfe'], [76.24, 77.81, 'Mähpause'], [90.22, 91.81, 'Futterstelle'], [105.61, 107.42, 'Winterquartier']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.25 }));
  s.labels = L;
  s.redX = t >= 111.3 && t < 115.85 ? { world: [0.25, 0.05, 0.75], k: 0.55 + 0.15 * smooth(clamp01((t - 111.3) / 0.25)) } : null;
  s.endCard = R(t, 121.75, 122.25);
  s.sub = words && t < 121.65 ? wordAt(t, words) : '';
  return s;
}
