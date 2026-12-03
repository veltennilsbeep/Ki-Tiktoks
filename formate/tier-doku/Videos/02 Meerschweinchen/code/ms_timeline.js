// Tier-Doku #2 – Meerschweinchen timeline (times = cut voice-over, words_cut.json)
import { lerp, smooth, clamp01 } from './engine_math.js';

export const DURATION = 91.9;
export const R = (t, a, b) => smooth((t - a) / (b - a));
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const D2R = Math.PI / 180;
const GH0 = { x: -0.3, z: -1.7 }, SHIFT = 1.7;
export const shiftAt = t => SHIFT * R(t, 61.85, 63.15);
export const ghOff = t => [GH0.x, 0, GH0.z + shiftAt(t)];
const PI = Math.PI;

// ---------------- guinea pig paths (gehege-local coordinates) ----------------
// key: [t, x, z, opts]; tp = teleport at a cut, rot, run, sniff, chew, flat, lookw (nervous looking), hide
const K = (t, x, z, o = {}) => ({ t, x, z, ...o });
const M1 = [
  K(0, -0.15, 0.0, { rot: 1.6 }), K(1.0, -0.15, 0.0, { rot: 1.6, sniff: 1 }), K(2.6, 0.12, 0.02), K(3.2, 0.12, 0.02, { rot: 1.6, sniff: 1 }),
  K(3.27, -0.12, -0.02, { tp: true, rot: 1.57 }), K(4.3, 0.2, -0.02), K(4.35, 0.2, -0.02, { rot: 1.57 }), K(4.9, 0.2, -0.02, { rot: 1.57, sniff: 1 }), K(5.6, 0.2, -0.02, { rot: 2.6, sniff: 1 }),
  K(8.4, 0.2, -0.02, { rot: 2.6, sniff: 1 }), K(10.25, 0.6, 0.2),
  K(10.29, -0.82, 0.0, { tp: true, rot: 1.57 }), K(10.6, -0.82, 0.0, { rot: 1.57 }), K(12.39, 0.05, 0.0, { run: 1 }),
  K(12.4, 0.1, 0.0, { tp: true, rot: 1.57 }), K(13.35, 0.82, 0.0, { run: 1 }), K(13.95, 0.82, 0.0, { rot: 1.57, sniff: 1 }),
  K(13.96, 0.7, 0.15, { tp: true, rot: 0.2, sniff: 1 }), K(15.2, 0.7, 0.15, { rot: 0.2 }), K(16.4, 0.82, 0.69), K(16.6, 0.82, 0.69, { rot: -1.57 }),
  K(16.65, 0.82, 0.69, { tp: true, rot: -1.57 }), K(17.75, 0.0, 0.69, { run: 1 }),
  K(17.81, 0.0, 0.0, { tp: true, rot: 0.4, lookw: 1, flat: 0.25 }), K(22.5, 0.0, 0.0, { rot: 0.4, lookw: 1, flat: 0.25 }),
  K(22.54, 0.15, 0.05, { tp: true, rot: -1.2, sniff: 1 }), K(24.3, 0.15, 0.05, { rot: -1.2 }), K(24.95, -0.1, -0.2), K(26.4, -0.82, -0.2),
  K(26.49, -0.36, -0.2, { tp: true, rot: 1.57, sniff: 1 }), K(27.9, -0.36, -0.2, { rot: 1.57, sniff: 1 }),
  K(27.91, 0.1, 0.1, { tp: true, rot: 0.3 }), K(34.0, 0.1, 0.1, { rot: 0.3 }),
  K(34.03, 0.35, 0.15, { tp: true, rot: PI, sniff: 1 }), K(35.8, 0.35, 0.15, { rot: PI }), K(36.9, 0.35, -0.33, { rot: PI }), K(37.0, 0.35, -0.33, { rot: PI, chew: 1 }), K(41.35, 0.35, -0.33, { rot: PI, chew: 1 }),
  K(41.36, 0.0, 0.12, { tp: true, rot: 0.9, sniff: 1 }), K(47.1, 0.0, 0.12, { rot: 0.9, sniff: 1 }),
  K(47.11, -0.3, 0.15, { tp: true, rot: 1.57, sniff: 1 }), K(49.6, -0.3, 0.15, { rot: 1.57 }), K(50.3, -0.04, 0.15, { rot: 1.57 }), K(50.35, -0.04, 0.15, { rot: 1.57, chew: 1 }), K(56.2, -0.04, 0.15, { rot: 1.57, chew: 1 }),
  K(56.24, 0.1, -0.15, { tp: true, rot: 0.6, flat: 1 }), K(63.2, 0.1, -0.15, { rot: 0.6, flat: 1 }), K(63.9, 0.1, -0.15, { rot: 0.6 }), K(64.76, 0.1, -0.15, { rot: 0.6 }), K(66.2, 0.4, 0.05),
  K(66.23, 0.3, 0.1, { tp: true, rot: -0.6, sniff: 1 }), K(68.4, 0.3, 0.1, { rot: -0.6 }), K(69.0, 0.3, 0.1, { rot: 0.4 }), K(69.6, 0.3, 0.1, { rot: -1.4 }), K(70.1, 0.3, 0.1, { rot: -1.0 }),
  K(70.11, -0.2, 0.05, { tp: true, rot: -1.2, lookw: 1 }), K(73.28, -0.2, 0.05, { rot: -1.2, lookw: 1 }),
  K(73.29, 0.0, 0.66, { tp: true, rot: 1.57, sniff: 1 }), K(81.0, 0.0, 0.66, { rot: 1.57, sniff: 1 }),
  K(81.01, -0.04, 0.15, { tp: true, rot: 1.57, chew: 1 }), K(DURATION, -0.04, 0.15, { rot: 1.57, chew: 1 }),
];
const M2 = [
  K(0, 0.3, 0.66, { rot: -1.57, hide: true }), K(74.0, 0.3, 0.66, { rot: -1.57, hide: true }),
  K(74.07, 0.3, 0.66, { tp: true, rot: -1.57, sniff: 1 }), K(81.0, 0.3, 0.66, { rot: -1.57, sniff: 1 }),
  K(81.01, 0.15, 0.37, { tp: true, rot: PI, chew: 1 }), K(DURATION, 0.15, 0.37, { rot: PI, chew: 1 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
function pathAt(P, t, mem) {
  let i = P.findIndex(k => k.t > t); if (i < 0) i = P.length;
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)];
  const base = { tm: t, look: 0, sniff: a.sniff ? 1 : 0, chew: a.chew ? 1 : 0, flat: a.flat ?? 0, visible: !a.hide };
  if (a.lookw) base.look = Math.sin(t * 2.6) * 0.55 * (Math.sin(t * 7.1) > -0.3 ? 1 : 0.4);
  if (i >= P.length || b.tp || a === b) return { ...base, x: a.x, z: a.z, rot: a.rot ?? mem.rot, walk: 0 };
  const u = clamp01((t - a.t) / (b.t - a.t));
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), moving = d > 0.02;
  let rot;
  if (moving) { rot = Math.atan2(dx, dz); if (b.rot !== undefined && u > 0.85) rot = lerpAngle(rot, b.rot, (u - 0.85) / 0.15); mem.rot = rot; }
  else rot = lerpAngle(a.rot ?? mem.rot, b.rot ?? a.rot ?? mem.rot, smooth(u));
  return { ...base, x: lerp(a.x, b.x, u), z: lerp(a.z, b.z, u), rot, flat: lerp(a.flat ?? 0, b.flat ?? 0, u), walk: moving ? t * (b.run ? 3.2 : 2.2) : 0, run: !!b.run && moving };
}
const mem1 = { rot: 1.6 }, mem2 = { rot: -1.57 };
const POPS = [[17.05, 0.45]];   // popcorn jump (start, duration)
export function ms1At(t) { const s = pathAt(M1, t, mem1); for (const [a, d] of POPS) if (t >= a && t < a + d) s.pop = (t - a) / d; return s; }
export function ms2At(t) { return pathAt(M2, t, mem2); }

// ---------------- camera ----------------
// focus: 'ms' | 'ms2' | L([x,y,z]) gehege-local | [x,y,z] world
const L = (x, y, z) => ({ l: [x, y, z] });
const MAIN = [
  [0.0, [-0.3, 0.3, -0.6], 25, 6.0, 50, 46], [1.0, 'ms', 30, 0.9, 30],
  [1.996, L(0, 0.2, 0), -20, 1.4, 38], [3.27, 'ms', 70, 0.7, 22], [4.4, 'ms', -10, 0.55, 18],
  [5.6, L(0, 0.2, 0), 25, 2.0, 42], [6.95, L(0, 0.1, 0), -30, 2.8, 50], [7.9, L(0, 0.1, 0), 10, 3.2, 64, 44],
  [9.026, L(0, 0.1, 0), 35, 3.2, 40, 44],
  [10.289, 'ms', 80, 1.0, 25], [11.3, L(0, 0.05, 0), 15, 2.4, 50], [12.4, 'ms', -60, 0.8, 22], [13.3, 'ms', 20, 0.7, 30],
  [13.956, L(0, 0.1, 0.55), 30, 2.6, 45], [15.2, L(0.55, 0.05, 0.69), 60, 1.1, 35], [15.965, L(0, 0.05, 0.69), 5, 2.6, 62, 44],
  [16.649, 'ms', 75, 1.1, 30], [17.15, 'ms', 20, 0.9, 40],
  [17.808, 'ms', 40, 0.7, 25], [19.0, 'ms', -30, 0.55, 15], [19.943, L(0, 0, 0.1), 0, 3.4, 82, 44], [21.2, 'ms', 60, 0.6, 20],
  [22.542, L(-0.5, 0.1, -0.2), 30, 1.4, 40], [23.645, L(-0.5, 0.1, -0.2), -25, 1.0, 32], [24.25, L(-0.5, 0.08, -0.2), 80, 1.1, 28],
  [25.03, L(-0.45, 0.05, -0.2), 5, 1.3, 38], [26.488, L(-0.5, 0.1, -0.2), 55, 1.0, 28],
  [27.913, 'ms', 15, 0.45, 12], [28.9, 'mouth', 40, 0.3, 6, 40, 1], [29.9, 'mouth', 5, 0.24, 4, 40, 1], [30.9, 'mouth', 30, 0.27, 8, 40, 1],
  [31.9, 'mouth', -5, 0.22, 3, 40, 1], [32.9, 'mouth', 20, 0.2, 2, 40, 1],
  [34.029, L(0.35, 0.2, -0.6), 25, 1.3, 55], [35.2, L(0.35, 0.2, -0.6), -45, 1.0, 50], [36.0, L(0.35, 0.15, -0.35), 60, 1.0, 38],
  [37.395, 'ms', 30, 0.55, 32], [38.5, 'ms', -40, 0.5, 22], [39.97, L(0.35, 0.2, -0.5), 15, 1.6, 42],
  [41.361, 'ms', 30, 0.6, 25], [42.6, 'ms', -50, 0.5, 18], [43.796, 'ms', 10, 0.8, 45], [45.3, 'ms', 70, 0.6, 25], [46.4, 'ms', -20, 0.7, 35],
  [47.115, L(0.15, 0.05, 0.15), 30, 0.9, 50], [48.3, L(0.15, 0.05, 0.15), -30, 0.55, 45], [49.553, 'ms', 60, 0.6, 30],
  [50.26, 'ms', 0, 0.55, 35], [51.4, L(0.1, 0.05, 0.15), 80, 0.6, 25], [52.6, 'ms', -40, 0.5, 30],
  [53.754, L(0.1, 0.05, 0.15), 20, 1.3, 40],
  [54.925, [0.5, 0.5, -0.5], 15, 10.5, 48, 46],
  [56.243, [-0.3, 1.0, -2.2], 20, 3.6, 28, 44], [57.2, L(0.1, 0.05, -0.15), 30, 1.0, 52], [58.1, 'ms', -40, 0.5, 25],
  [58.889, [1.25, 1.45, -2.95], 0, 0.9, 8], [60.0, 'ms', 50, 0.5, 30], [60.75, 'ms', -20, 0.45, 20],
  [61.499, L(0, 0.1, 0.2), 35, 3.6, 45, 44], [62.9, [-0.3, 1.6, -3.0], 15, 2.8, 14, 44], [63.9, [-0.3, 0.9, -2.0], 40, 4.0, 30, 44],
  [64.758, [-0.3, 0.9, -1.4], 22, 4.4, 26, 44],
  [66.23, [0.5, 0.4, -0.3], 25, 9.5, 50, 46], [67.3, L(0.1, 0.05, 0.2), -20, 2.4, 45],
  [68.016, 'ms', 30, 0.55, 20], [69.0, 'ms', -50, 0.6, 30],
  [70.111, L(0, 0.05, 0.2), 10, 2.6, 72, 44], [71.4, 'ms', 50, 0.6, 20], [72.5, 'ms', -20, 0.8, 35],
  [73.291, L(0.15, 0.05, 0.64), 20, 1.0, 38], [74.6, L(0.65, 0.1, 0.25), 40, 1.0, 38], [75.6, L(0.65, 0.1, 0.25), -20, 0.9, 32],
  [76.327, L(0.15, 0.07, 0.66), 180, 0.75, 22], [77.5, 'ms', 150, 0.55, 25], [78.6, 'ms2', -150, 0.55, 25], [79.357, L(0.15, 0.07, 0.66), 170, 1.0, 40],
  [81.016, L(0.08, 0.05, 0.25), 25, 1.2, 40],
  [82.417, L(0, 0.05, 0.2), 20, 3.0, 56, 44], [84.0, L(0.1, 0.05, 0.25), -40, 1.0, 35],
  [85.781, [0.3, 0.4, -0.6], 20, 8.5, 48, 46], [87.2, L(0.05, 0.05, 0.25), 40, 1.6, 40],
  [88.624, [0.5, 0.4, -0.5], 18, 10.5, 50, 46], [90.3, [0.5, 0.4, -0.5], 32, 11, 52, 46],
];
const VAR = [[0, 1, 0], [40, 0.78, 8], [-35, 1.22, -6], [70, 0.9, 10], [-60, 1.1, -4]];
function focusPos(f, t) {
  const o = ghOff(t);
  if (f === 'mouth') { const g = ms1At(t); return [o[0] + g.x + Math.sin(g.rot) * 0.135, 0.06, o[2] + g.z + Math.cos(g.rot) * 0.135]; }
  if (f === 'ms' || f === 'ms2') { const g = f === 'ms' ? ms1At(t) : ms2At(t); return [o[0] + g.x + Math.sin(g.rot) * 0.06, 0.085, o[2] + g.z + Math.cos(g.rot) * 0.06]; }
  if (f.l) return [o[0] + f.l[0], f.l[1], o[2] + f.l[2]];
  return f;
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * D2R, e = el * D2R, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, Math.max(0.16, base[1] + Math.sin(e) * dist), base[2] + Math.cos(yaw) * h];
}
// camera must not sit behind the full-height walls (back wall z=-3, living-room left wall x=-3.5) below their top
const blocked = p => p[1] < 2.8 && (p[2] < -2.85 || (p[0] < -3.38 && p[2] < 3.05));
const laneBuilt = t => t >= 15.7;
// gehege walls (local): [axis, coord, from, to] ; height 0.36
function wallsAt(t) {
  const zf = laneBuilt(t) ? 0.889 : (t >= 14.2 ? null : 0.509);
  const zmax = laneBuilt(t) ? 0.889 : 0.509;
  const W = [['z', -0.509, -1.02, 1.02], ['x', 1.009, -0.5, zmax], ['x', -1.009, -0.5, zmax]];
  if (zf !== null) W.push(['z', zf, -1.02, 1.02]);
  return t < 6.4 ? [] : W;
}
function segBlocked(cam, tg, t) {
  const o = ghOff(t);
  const c = [cam[0] - o[0], cam[1], cam[2] - o[2]], g = [tg[0] - o[0], tg[1], tg[2] - o[2]];
  for (const [ax, v, a, b] of wallsAt(t)) {
    const i = ax === 'z' ? 2 : 0, j = ax === 'z' ? 0 : 2;
    const den = g[i] - c[i]; if (Math.abs(den) < 1e-6) continue;
    const s = (v - c[i]) / den; if (s <= 0.0 || s >= 0.97) continue;
    const y = c[1] + (g[1] - c[1]) * s, q = c[j] + (g[j] - c[j]) * s;
    if (y < 0.39 && q > a && q < b) return true;
  }
  return false;
}
function occluded(s) {
  for (const u of [0, 0.35, 0.7, 1]) {
    const t = s.t0 + (s.t1 - s.t0) * u - (u === 1 ? 1e-3 : 0);
    const f0 = focusPos(s.focus, s.t0), ft = focusPos(s.focus, t), follow = s.focus === 'ms' || s.focus === 'ms2';
    const base = follow ? [lerp(f0[0], ft[0], 0.7), f0[1], lerp(f0[2], ft[2], 0.7)] : f0;
    const uu = smooth(u), pos = rawPos(base, s.yaw + s.dir * 7 * uu, s.el, s.dist * (1.07 - 0.12 * uu));
    if (segBlocked(pos, ft, t)) return true;
  }
  return false;
}
export const SHOTS = [];
for (let i = 0; i < MAIN.length; i++) {
  const [t0, focus, yaw, dist, el, fov = 40, novar = 0] = MAIN[i];
  const t1 = i + 1 < MAIN.length ? MAIN[i + 1][0] : DURATION;
  const n = Math.max(1, Math.ceil((t1 - t0) / 1.5 - 1e-6));
  for (let k = 0; k < n; k++) {
    const v = novar ? [k % 2 ? 12 : 0, k % 2 ? 0.9 : 1, 0] : VAR[k % VAR.length];
    // 'mouth' shots: yaw is relative to the animal's facing direction

    const s = { t0: t0 + (t1 - t0) * k / n, t1: t0 + (t1 - t0) * (k + 1) / n, focus, yaw: yaw + v[0], dist: dist * v[1], el: Math.max(5, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) };
    const f0 = focusPos(focus, s.t0);
    for (const cand of [s.yaw, yaw, -s.yaw, s.yaw + 180, yaw + 90]) {
      if (!blocked(rawPos(f0, cand, s.el, s.dist * 1.07)) && !blocked(rawPos(f0, cand + s.dir * 7, s.el, s.dist * 0.95))) { s.yaw = cand; break; }
    }
    if (focus === 'mouth') s.yaw += ms1At(s.t0).rot / D2R;
    // raise the camera until no gehege wall sits between camera and subject
    for (let tries = 0; tries < 14 && occluded(s); tries++) s.el = Math.min(85, s.el + 6);
    SHOTS.push(s);
  }
}
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(clamp01((t - s.t0) / (s.t1 - s.t0)));
  const f0 = focusPos(s.focus, s.t0), ft = focusPos(s.focus, t);
  const follow = s.focus === 'ms' || s.focus === 'ms2';
  const base = follow ? [lerp(f0[0], ft[0], 0.7), f0[1], lerp(f0[2], ft[2], 0.7)] : f0;
  const pos = rawPos(base, s.yaw + s.dir * 7 * u, s.el, s.dist * (1.07 - 0.12 * u));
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
  s.cage = t < 6.4 ? R(t, 5.7, 6.4) : -1;               // -1 = gone, 0..1 lifting away
  s.ghFloor = R(t, 6.0, 6.35);
  s.ghWalls = [0, 1, 2, 3].map(i => R(t, 6.4 + i * 0.42, 6.78 + i * 0.42));
  s.bowl = R(t, 8.3, 8.6);
  s.frontDown = R(t, 14.2, 14.7);
  s.lane = R(t, 14.6, 14.9);
  s.laneWalls = [0, 1, 2].map(i => R(t, 14.9 + i * 0.25, 15.25 + i * 0.25));
  s.house1 = R(t, 22.6, 24.8);
  s.raufePiece = R(t, 34.25, 34.8);
  s.raufe = R(t, 34.8, 35.5); s.hay = R(t, 35.5, 36.5);
  s.teeth = t >= 27.9 && t < 34.03 ? lerp(1, 1.9, R(t, 31.4, 33.4)) : 0;
  s.plate = R(t, 47.35, 47.7);
  s.veg = [R(t, 48.0, 48.3), R(t, 48.45, 48.75), R(t, 49.55, 49.85), R(t, 48.7, 49.0)];
  s.summer = t >= 54.925 && t < 66.23 ? 1 : 0;
  s.shift = shiftAt(t);
  s.blind = R(t, 63.5, 64.4);
  s.thermo = s.summer ? lerp(0.62, 0.97, R(t, 58.95, 59.7)) : 0.48;
  s.ms2pop = R(t, 74.07, 74.42);
  s.house2 = R(t, 75.0, 76.2);
  s.ms1 = ms1At(t); s.ms2 = ms2At(t);
  s.squeak = Math.max(UD(t, 68.35, 68.45, 68.85, 68.95), UD(t, 69.3, 69.4, 69.8, 69.9));
  s.ms1.squeak = s.squeak; s.ms1.teeth = s.teeth; s.ms2.teeth = 0;
  s.cam = camAt(t);
  // labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((t - a) / 0.25))) }); };
  lab(7.6, 9.0, { text: '2 m²', sub: 'Mindestfläche', screen: [540, 440], scale: 1.15 });
  lab(15.96, 16.62, { text: '2 m', sub: 'Rennstrecke', screen: [540, 440] });
  lab(24.3, 26.4, { text: '2 Ausgänge', screen: [540, 460] });
  lab(29.9, 31.2, { text: '≈ 2 mm / Woche', sub: 'Zahnwachstum', screen: [540, 440] });
  lab(37.4, 39.9, { text: '1 g Heu', sub: 'bis 14 Minuten kauen', screen: [540, 440] });
  lab(41.6, 43.7, { text: 'Vitamin C', sub: 'kann es nicht selbst bilden', screen: [540, 440] });
  lab(44.3, 47.0, { text: '≈ 15 mg / kg', sub: 'Vitamin C pro Tag', screen: [540, 440] });
  lab(51.2, 53.6, { text: 'über 14 Tage', sub: 'langsam umstellen', screen: [540, 440] });
  lab(59.1, 61.4, { text: 'über 28 °C', sub: 'Hitzschlag-Gefahr', screen: [540, 440], color: '#ff6b5e', scale: 1.1 });
  lab(70.7, 73.2, { text: 'ab 2 Tieren', sub: 'Gruppentiere', screen: [540, 440] });
  lab(77.5, 78.95, { text: 'Bock kastriert', screen: [540, 460] });
  lab(79.3, 80.95, { text: 'ab 3–4 Wochen', sub: 'geschlechtsreif', screen: [540, 440] });
  lab(83.3, 85.7, { text: '2 m² = bis 4 Tiere', screen: [540, 440], scale: 1.05 });
  lab(86.0, 88.55, { text: 'Einzelhaltung verboten', sub: 'Schweiz', screen: [540, 440], flag: true });
  [[9.026, 10.289, 'Gehege'], [16.649, 17.808, 'Rennbahn'], [26.488, 27.913, 'Schlafhöhle'], [39.97, 41.361, 'Heuraufe'],
   [53.754, 54.925, 'Gemüseteller'], [64.758, 66.23, 'Sonnenschutz'], [81.016, 82.417, 'Partner']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.25 }));
  s.labels = Lb;
  s.bubble = s.squeak > 0 ? { k: s.squeak, text: 'Quiek!' } : null;
  s.endCard = t >= 88.624 ? R(t, 88.624, 88.95) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  return s;
}
