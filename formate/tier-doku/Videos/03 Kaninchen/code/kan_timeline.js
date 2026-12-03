// Tier-Doku #3 – Kaninchen timeline (times = raw voice-over, words.json; the page maps the tight cut onto these)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words_v2.json' with { type: 'json' };
import WCUT from './words_cut_v2.json' with { type: 'json' };
// raw -> final (tight cut) time, used to merge shots that would collapse inside a cut pause
const KN = []; WRAW.forEach((w, i) => { KN.push([w[1], WCUT[i][1]], [w[2], WCUT[i][2]]); }); KN.sort((a, b) => a[0] - b[0]);
export const toNew = t => { if (t <= KN[0][0]) return t; const L = KN[KN.length - 1]; if (t >= L[0]) return L[1] + (t - L[0]);
  for (let i = 1; i < KN.length; i++) if (t <= KN[i][0]) { const [a0, b0] = KN[i - 1], [a1, b1] = KN[i]; return a1 > a0 ? b0 + (b1 - b0) * (t - a0) / (a1 - a0) : b0; } };

export const END_T = 110.896;              // „Folg mir …“ (new ending, raw time of words_v2)
export const DURATION = 114.67;
export const R = (t, a, b) => smooth((t - a) / (b - a));
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const D2R = Math.PI / 180, PI = Math.PI;
// layout (must match kan.js)
const DZ = 0.26;   // gehege moved forward (keys below are written in the old coordinates, K() adds DZ)
const G = { x0: -3.35, x1: -0.95, z0: -2.6, z1: -0.1 }, GC = { x: -2.15, z: -1.35 }, FL = 0.013;
const CABLE_Z = -2.972, GNAW = { x: -2.05 }, HOUSE = { x: -2.82, z: -2.02 }, BOX = { x: -2.9, z: -0.55 };
const NAPF = { x: -1.32, z: -2.24 }, RAUFE = { z: -1.36 }, PLATE = { x: -2.78, z: -1.16 }, CAGE = { x: -2.05, z: 0.55 }, BURROW = { x: 60, z: 0 };
const ROOF = FL + 0.355, SOIL = FL + 0.16, ONPLATE = FL + 0.03;

export const rugAt = t => R(t, 17.95, 19.3);
const inside = (x, z) => x > G.x0 && x < G.x1 && z > G.z0 && z < G.z1;
const floorY = (t, x, z) => (rugAt(t) > 0.999 && inside(x, z) ? FL : 0.002);

// ---------------- rabbit paths (world) ----------------
// key: [t, x, z, opts]; tp = teleport at a cut; moves are hops (hopLen, hopH); slide = sliding on laminate (splay)
const K = (t, x, z, o = {}) => ({ t, x, z: z + DZ, ...o });
const BIG = { hopLen: 0.8, hopH: 0.2 }, SM = { hopLen: 0.25, hopH: 0.045 };
const P1 = [
  K(0, -3.0, -1.25, { rot: PI / 2, sniff: 1 }), K(2.95, -3.0, -1.25, { rot: PI / 2 }), K(4.75, -0.6, -1.25, { ...BIG, rot: PI / 2 }), K(6.37, -0.6, -1.25, { rot: PI / 2, sniff: 1 }),
  K(6.38, -2.15, -1.6, { tp: true, rot: 0.6, sniff: 1 }), K(13.81, -2.15, -1.6, { rot: 0.6, sniff: 1 }),
  K(13.82, -2.9, -1.2, { tp: true, rot: PI / 2 }), K(14.4, -2.9, -1.2, { rot: PI / 2 }), K(15.3, -2.2, -1.2, { ...SM, hopLen: 0.28, hopH: 0.06 }),
  K(16.1, -1.9, -1.02, { slide: 1, rot: 1.0 }), K(16.5, -1.9, -1.02, { slide: 1, rot: 1.0 }), K(16.75, -1.75, -1.22, { ...SM, rot: 2.6 }), K(17.4, -1.5, -1.5, { slide: 1, rot: 2.3 }), K(17.67, -1.5, -1.5, { slide: 1, rot: 2.3 }),
  K(17.68, -2.4, -0.02, { tp: true, rot: PI, sniff: 1 }), K(21.29, -2.4, -0.02, { rot: PI, sniff: 1 }),
  K(21.3, -2.75, -1.3, { tp: true, rot: PI / 2 }), K(21.55, -2.75, -1.3, { rot: PI / 2 }), K(22.9, -1.95, -1.45, { ...SM, hopLen: 0.27, hopH: 0.06 }),
  K(22.96, -2.1, -1.7, { tp: true, rot: 0, sniff: 1 }), K(26.55, -2.1, -1.7, { rot: 0, sniff: 1 }),
  K(26.56, -2.05, -2.62, { tp: true, rot: PI, sniff: 1 }), K(29.79, -2.05, -2.62, { rot: PI, sniff: 1 }),
  K(29.8, -1.6, -2.3, { tp: true, rot: 2.8, sniff: 1 }), K(33.4, -1.6, -2.3, { rot: 2.8, sniff: 1 }),
  K(33.41, -1.95, -2.25, { tp: true, rot: 2.6, sniff: 1 }), K(39.0, -1.95, -2.25, { rot: 2.6 }),
  K(39.01, -2.15, -1.55, { tp: true, rot: 0.4, lookw: 1, ears: 0.3 }), K(45.65, -2.15, -1.55, { rot: 0.4, lookw: 1, ears: 0.3 }),
  K(45.66, -1.7, -1.4, { tp: true, rot: -2.24, sniff: 1 }), K(50.72, -1.7, -1.4, { rot: -2.24, sniff: 1 }),
  K(50.73, -2.78, -2.28, { tp: true, rot: PI / 2, flat: 1, y: FL + 0.012 }), K(51.77, -2.78, -2.28, { rot: PI / 2, flat: 1, y: FL + 0.012 }),
  K(51.78, -2.8, -2.25, { tp: true, rot: 0.5, up: 1, lookw: 1, y: ROOF }), K(55.08, -2.8, -2.25, { rot: 0.5, up: 1, lookw: 1, y: ROOF }),
  K(55.09, -3.05, -0.7, { tp: true, rot: -0.75, dig: 1 }), K(60.52, -3.05, -0.7, { rot: -0.75, dig: 1 }),
  K(60.53, -2.15, -0.9, { tp: true, rot: -PI / 2, sniff: 1 }), K(62.93, -2.15, -0.9, { rot: -PI / 2, sniff: 1 }),
  K(62.94, -2.9, -0.47, { tp: true, rot: PI / 2, sniff: 1 }), K(64.88, -2.9, -0.47, { rot: PI / 2, sniff: 1 }),
  K(64.89, -2.9, -0.81, { tp: true, rot: 0.4, dig: 1, y: SOIL }), K(66.2, -2.9, -0.81, { rot: 0.4, dig: 1, y: SOIL }),
  K(66.21, -1.32, -2.22, { tp: true, rot: PI, sniff: 1 }), K(71.21, -1.32, -2.22, { rot: PI, sniff: 1 }),
  K(71.22, -1.55, -1.62, { tp: true, rot: PI / 2, sniff: 1 }), K(73.77, -1.55, -1.62, { rot: PI / 2, sniff: 1 }),
  K(73.78, -1.55, -1.62, { rot: PI / 2 }), K(74.5, -1.29, -1.62, { ...SM, rot: PI / 2 }), K(74.6, -1.29, -1.62, { rot: PI / 2, chew: 1 }), K(78.13, -1.29, -1.62, { rot: PI / 2, chew: 1 }),
  K(78.14, -1.9, -1.3, { tp: true, rot: 0.9, flat: 0.35, pant: 1, ears: 1 }), K(87.59, -1.9, -1.3, { rot: 0.9, flat: 0.35, pant: 1, ears: 1 }),
  K(87.6, PLATE.x, PLATE.z - DZ, { tp: true, rot: PI / 2, flat: 1, y: ONPLATE }), K(88.65, PLATE.x, PLATE.z - DZ, { rot: PI / 2, flat: 1, y: ONPLATE }),
  K(88.66, -1.17, -0.56, { tp: true, rot: -2.4, ears: 0.45 }), K(96.13, -1.17, -0.56, { rot: -2.4, ears: 0.45 }),
  K(96.14, -1.17, -0.52, { tp: true, rot: -PI / 2, sniff: 1 }), K(103.19, -1.17, -0.52, { rot: -PI / 2, sniff: 1 }),
  K(103.2, -2.02, -1.36, { tp: true, rot: 0.15, chew: 1 }), K(DURATION, -2.02, -1.36, { rot: 0.15, chew: 1 }),
];
const P2 = [
  K(0, -1.55, -0.5, { rot: PI / 2, hide: true }), K(96.13, -1.55, -0.5, { rot: PI / 2, hide: true }),
  K(96.14, -1.55, -0.52, { tp: true, rot: PI / 2, sniff: 1 }), K(103.19, -1.55, -0.52, { rot: PI / 2, sniff: 1 }),
  K(103.2, -1.74, -1.36, { tp: true, rot: -0.15, sniff: 1, groom: 1, look: -0.55 }), K(104.6, -1.74, -1.36, { rot: -0.15, sniff: 1, groom: 1, look: -0.55 }),
  K(104.61, -1.74, -1.36, { rot: -0.15, sniff: 1 }), K(DURATION, -1.74, -1.36, { rot: -0.15, sniff: 1 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
function pathAt(P, t, mem) {
  let i = P.findIndex(k => k.t > t); if (i < 0) i = P.length;
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)];
  const base = { tm: t, look: 0, sniff: a.sniff ? 1 : 0, chew: a.chew ? 1 : 0, flat: a.flat ?? 0, upright: a.up ?? 0, dig: a.dig ? 1 : 0, pant: a.pant ? 1 : 0, earsBack: a.ears ?? 0, groom: a.groom ? 1 : 0, visible: !a.hide, hop: -1, splay: 0 };
  if (a.look !== undefined) base.look = a.look;
  if (a.lookw) base.look = Math.sin(t * 2.4) * 0.6 * (Math.sin(t * 6.3) > -0.3 ? 1 : 0.4);
  const yOf = (k, x, z) => k.y ?? floorY(t, x, z);
  if (i >= P.length || b.tp || a === b) return { ...base, x: a.x, z: a.z, y: yOf(a, a.x, a.z), rot: a.rot ?? mem.rot };
  const u = clamp01((t - a.t) / (b.t - a.t));
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), moving = d > 0.02;
  let rot = lerpAngle(a.rot ?? mem.rot, b.rot ?? a.rot ?? mem.rot, smooth(u)), x, z, hop = -1, hopH = 0;
  if (moving && !b.slide) {
    rot = Math.atan2(dx, dz); mem.rot = rot;
    const n = Math.max(1, Math.round(d / (b.hopLen ?? 0.25))), q = u * n, k = Math.min(n - 1, Math.floor(q)), f = q - k;
    // each hop: 85 % airborne, 15 % on the ground
    const air = clamp01(f / 0.85); const along = (k + smooth(air)) / n;
    x = lerp(a.x, b.x, along); z = lerp(a.z, b.z, along); hop = f < 0.85 ? air : -1; hopH = b.hopH ?? 0.045;
  } else { x = lerp(a.x, b.x, smooth(u)); z = lerp(a.z, b.z, smooth(u)); }
  const y = lerp(yOf(a, a.x, a.z), yOf(b, b.x, b.z), smooth(u));
  return { ...base, x, z, y, rot, hop, hopH, splay: b.slide && a.slide !== undefined ? 1 : (b.slide ? smooth(u) : 0), flat: lerp(a.flat ?? 0, b.flat ?? 0, u) };
}
const mem1 = { rot: PI / 2 }, mem2 = { rot: PI / 2 };
export const k1At = t => pathAt(P1, t, mem1);
export const k2At = t => pathAt(P2, t, mem2);
// hop landing points for the "3 × 80 cm" arcs
export const HOPS = [0, 1, 2, 3].map(i => [-3.0 + 0.8 * i, -1.25 + DZ]);
export const hopIdx = t => (t < 2.95 ? -1 : Math.min(3, (t - 2.95) / 0.6));

// ---------------- camera ----------------
// focus: 'k1' | 'k2' (body), 'h1' | 'h2' (head, yaw relative to the rabbit), 'hh' (both heads, world yaw), [x,y,z] world
const MAIN = [
  [0.0, 'k1', 35, 1.25, 26], [1.0, 'h1', 35, 0.42, 9, 40, 1],
  [1.87, 'k1', 5, 1.7, 22, 44, 1], [4.8, [-0.9, 0.15, -1.25 + DZ], -15, 1.6, 26],
  [6.38, [GC.x, 0.2, GC.z], 30, 4.5, 52, 46], [8.12, [GC.x, 0.15, G.z0 + 0.3], 12, 3.1, 40, 44],
  [10.11, [GC.x, 0.0, GC.z], 18, 6.0, 76, 44, 1], [12.26, [GC.x, 0.15, GC.z], 30, 3.5, 42, 44],
  [13.82, 'k1', 160, 0.95, 18, 40, 1], [16.1, 'k1', 175, 1.15, 22, 40, 1],
  [17.68, [GC.x, 0.1, GC.z], 25, 3.5, 48, 44, 1], [19.43, [GC.x, 0.0, GC.z], 15, 6.0, 76, 44, 1],
  [21.3, 'k1', 35, 1.3, 32],
  [22.96, 'h1', 0, 0.34, 5, 40, 1], [24.9, 'h1', 22, 0.3, 4, 40, 1],
  [26.56, 'k1', 30, 0.95, 30], [28.2, [-1.0, 0.5, -2.7], 30, 2.6, 25, 44, 1],
  [29.8, [GNAW.x, 0.02, CABLE_Z], 20, 0.55, 50, 40, 1], [31.3, [GNAW.x, 0.03, CABLE_Z], -18, 0.5, 45, 40, 1],
  [33.41, [-1.15, 0.03, -2.95], 78, 0.62, 24, 40, 1], [35.0, [-1.7, 0.03, -2.95], 82, 1.05, 18, 40, 1], [36.0, [-2.1, 0.03, -2.95], 76, 0.8, 22, 40, 1], [36.98, [-1.7, 0.05, -2.95], 76, 1.15, 22, 44, 1],
  [39.01, 'k1', 25, 2.4, 62], [40.5, 'k1', -30, 1.6, 45], [42.11, 'h1', 30, 0.45, 12, 40, 1], [43.4, 'h1', -40, 0.5, 10, 40, 1],
  [45.66, [HOUSE.x, 0.18, HOUSE.z], 30, 1.8, 35], [47.4, [HOUSE.x, 0.15, HOUSE.z], -5, 1.45, 28],
  [48.22, [HOUSE.x, 0.1, HOUSE.z + 0.1], 10, 0.78, 16, 40, 1], [50.73, [HOUSE.x + 0.05, 0.07, HOUSE.z], 4, 0.64, 11, 40, 1],
  [51.78, [HOUSE.x, ROOF + 0.12, HOUSE.z], 35, 0.95, 22], [52.9, [HOUSE.x, 0.25, HOUSE.z], 30, 1.7, 25, 44],
  [54.13, [-1.0, 0.4, -1.2], 30, 6.5, 48, 46],
  [55.09, 'k1', 95, 0.7, 55, 40, 1], [56.56, [G.x0 + 0.2, 0.02, G.z1 - 0.2], 100, 0.62, 55, 40, 1],
  [57.58, [BURROW.x - 0.1, -1.4, 0.1], 0, 4.6, 6, 46, 1], [59.0, [BURROW.x + 0.15, -2.5, 0.1], 12, 1.8, 4, 44, 1],
  [60.53, [BOX.x, 0.1, BOX.z], 135, 1.35, 40, 40, 1], [62.0, [BOX.x, 0.1, BOX.z], 110, 1.2, 50, 40, 1],
  [62.94, [BOX.x, 0.05, BOX.z + 0.15], 150, 1.6, 78, 40, 1], [64.89, 'k1', 130, 0.85, 38, 40, 1],
  [66.21, [NAPF.x, 0.05, NAPF.z], -60, 0.62, 48, 40, 1], [68.38, 'k1', -40, 0.72, 25], [69.9, 'h1', -30, 0.4, 10, 40, 1],
  [71.22, [G.x1, 0.3, RAUFE.z], -70, 1.35, 25], [72.86, [G.x1 - 0.1, 0.3, RAUFE.z], -40, 0.85, 18],
  [73.78, 'k1', -35, 0.75, 20], [75.47, [G.x1 - 0.2, 0.25, RAUFE.z], -55, 1.6, 30, 44],
  [78.14, [0.5, 0.5, -0.5], 15, 10.5, 48, 46, 1], [79.14, [1.25, 1.45, -2.95], 0, 0.9, 8, 40, 1],
  [80.48, 'k1', -50, 0.82, 25], [81.35, 'h1', 30, 0.46, 10, 40, 1], [82.08, [1.25, 1.45, -2.95], 10, 0.75, 5, 40, 1], [83.3, 'k1', -30, 0.95, 30, 40, 1],
  [84.34, [-0.3, 1.5, -2.95], 20, 3.1, 10, 44, 1], [86.07, [PLATE.x, 0.05, PLATE.z], 30, 1.45, 45, 40, 1], [87.6, 'k1', 30, 0.95, 35],
  [88.66, 'k1', -135, 1.7, 45, 40, 1], [90.1, 'k1', -110, 1.05, 30, 40, 1], [92.38, 'h1', 20, 0.46, 8, 40, 1], [93.6, 'h1', -30, 0.5, 12, 40, 1],
  [96.14, [-1.36, 0.08, -0.52 + DZ], 170, 0.95, 25, 40, 1], [97.57, [-1.36, 0.08, -0.52 + DZ], -160, 0.85, 18, 40, 1],
  [99.34, [GC.x, 0.0, GC.z], 15, 6.0, 76, 44, 1], [101.2, [GC.x, 0.1, GC.z], 35, 3.5, 50, 44],
  [103.2, 'hh', 0, 0.58, 16, 40, 1],
  [104.62, [CAGE.x, 0.25, CAGE.z], 20, 2.35, 30, 44], [106.0, [CAGE.x, 0.2, CAGE.z - 0.3], -20, 2.7, 38, 44],
  [106.74, [GC.x, 0.1, GC.z + 0.7], 20, 5.0, 48, 46], [108.6, [CAGE.x, 0.25, CAGE.z], 20, 2.4, 35, 44],
  [END_T, 'hh', 6, 0.85, 20, 40, 1], [112.75, 'h2', 25, 0.36, 6, 40, 1],
];
const VAR = [[0, 1, 0], [40, 0.78, 8], [-35, 1.22, -6], [62, 0.9, 10], [-55, 1.1, -4]];
function headPos(k) { return [k.x + Math.sin(k.rot) * 0.12, k.y + 0.13 + (k.upright ? 0.03 : 0) - (k.flat ? 0.05 * k.flat : 0), k.z + Math.cos(k.rot) * 0.12]; }
export function focusPos(f, t) {
  if (f === 'k1' || f === 'k2') { const k = f === 'k1' ? k1At(t) : k2At(t); return [k.x + Math.sin(k.rot) * 0.05, k.y + 0.09, k.z + Math.cos(k.rot) * 0.05]; }
  if (f === 'h1' || f === 'h2') return headPos(f === 'h1' ? k1At(t) : k2At(t));
  if (f === 'hh') { const a = headPos(k1At(t)), b = headPos(k2At(t)); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }
  return f;
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * D2R, e = el * D2R, h = Math.cos(e) * dist;
  const y = base[1] + Math.sin(e) * dist;
  return [base[0] + Math.sin(yaw) * h, base[0] > 30 ? y : Math.max(0.16, y), base[2] + Math.cos(yaw) * h];
}
// camera must stay in front of the full-height walls (back wall z=-3, living-room left wall x=-3.5), out of the house and dig box
const blocked = p => p[0] < 30 && ((p[1] < 2.8 && (p[2] < -2.93 || (p[0] < -3.42 && p[2] < 3.05))) ||
  (p[1] < 0.4 && Math.abs(p[0] - HOUSE.x) < 0.46 && Math.abs(p[2] - HOUSE.z) < 0.31) || (p[1] < 0.26 && Math.abs(p[0] - BOX.x) < 0.38 && Math.abs(p[2] - BOX.z) < 0.26) ||
  (p[1] < 0.5 && p[0] > G.x1 - 0.2 && p[0] < G.x1 + 0.01 && Math.abs(p[2] - RAUFE.z) < 0.3));
export const SHOTS = [];
const follow = f => f === 'k1' || f === 'k2';
const relYaw = f => f === 'h1' || f === 'h2';
// v1 camera (Ian: keep): new angle at the latest every 1.5 s, each shot = gentle push-in + 7° orbit
for (let i = 0; i < MAIN.length; i++) {
  const [t0, focus, yaw, dist, el, fov = 40, novar = 0] = MAIN[i];
  const t1 = i + 1 < MAIN.length ? MAIN[i + 1][0] : DURATION;
  const n = Math.max(1, Math.ceil((t1 - t0) / 1.5 - 1e-6));
  for (let k = 0; k < n; k++) {
    const v = novar ? [k % 2 ? 14 : 0, k % 2 ? 0.9 : 1, 0] : VAR[k % VAR.length];
    const s = { t0: t0 + (t1 - t0) * k / n, t1: t0 + (t1 - t0) * (k + 1) / n, focus, yaw: yaw + v[0], dist: dist * v[1], el: Math.max(3, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) };
    if (relYaw(focus)) s.yaw += (focus === 'h1' ? k1At(s.t0) : k2At(s.t0)).rot / D2R;
    const f0 = focusPos(focus, s.t0);
    for (const cand of [s.yaw, s.yaw - v[0], s.yaw + 40, s.yaw - 40, s.yaw + 80, s.yaw - 80, s.yaw + 180]) {
      if (!blocked(rawPos(f0, cand, s.el, s.dist * 1.07)) && !blocked(rawPos(f0, cand + s.dir * 7, s.el, s.dist * 0.95))) { s.yaw = cand; break; }
    }
    SHOTS.push(s);
  }
}
// no shot shorter than MIN_SHOT in the final cut: merge into the neighbour, or move the cut so both get the same length
const MIN_SHOT = 0.85;
// cuts at rabbit teleports / scene changes must stay where they are (never merge across them)
const HARD = [...P1.filter(k => k.tp).map(k => k.t), ...P2.filter(k => k.tp).map(k => k.t), 57.58, 60.53, 78.14, 104.62, 106.74, END_T];
const isHard = t => HARD.some(h => Math.abs(h - t) < 1e-6);
for (let i = SHOTS.length - 1; i >= 0; i--) {
  if (i >= SHOTS.length || toNew(SHOTS[i].t1) - toNew(SHOTS[i].t0) >= MIN_SHOT || SHOTS.length < 2) continue;
  let j = i > 0 && !isHard(SHOTS[i].t0) ? i - 1 : (i + 1 < SHOTS.length && !isHard(SHOTS[i].t1) ? i + 1 : -1);
  if (j < 0) continue;
  const a = Math.min(i, j), b = Math.max(i, j), A = SHOTS[a], B = SHOTS[b];
  const n0 = toNew(A.t0), n1 = toNew(B.t1);
  if (n1 - n0 <= 1.5) { A.t1 = B.t1; SHOTS.splice(b, 1); continue; }
  let lo = A.t0, hi = B.t1; const tgt = (n0 + n1) / 2; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (toNew(m) < tgt) lo = m; else hi = m; }
  A.t1 = B.t0 = (lo + hi) / 2;
}
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(clamp01((t - s.t0) / (s.t1 - s.t0)));
  const f0 = focusPos(s.focus, s.t0), ft = focusPos(s.focus, t);
  const base = follow(s.focus) ? [lerp(f0[0], ft[0], 0.7), f0[1], lerp(f0[2], ft[2], 0.7)] : f0;
  const pos = rawPos(base, s.yaw + s.dir * 7 * u, s.el, s.dist * (1.07 - 0.12 * u));
  return { pos, target: follow(s.focus) ? [ft[0], f0[1], ft[2]] : ft, fov: s.fov };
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
  s.panels = Array.from({ length: 16 }, (_, i) => R(t, 6.6 + i * 0.13, 6.95 + i * 0.13));
  s.area = Math.max(UD(t, 10.6, 10.9, 12.0, 12.3), UD(t, 99.5, 99.8, 102.8, 103.1));
  s.rug = rugAt(t);
  s.scratch = R(t, 55.5, 57.2);
  s.bowls = [R(t, 20.55, 20.85), R(t, 20.8, 21.1)];
  s.greens = t < 66.4 ? 1 : t < 78.14 ? 1 - R(t, 66.4, 67.8) : 1;
  s.copper = t >= 29.8 && t < 35.4 ? 1 : 0;
  s.spark = t >= 31.95 && t < 33.3 ? 1 : 0;
  s.chan = [R(t, 33.8, 34.2), R(t, 34.2, 35.3), R(t, 35.3, 35.7)];
  s.house = R(t, 45.9, 48.0);
  s.box = R(t, 60.8, 62.6);
  s.raufe = R(t, 71.6, 72.3); s.hay = R(t, 72.8, 73.5);
  s.summer = t >= 78.14 ? 1 : 0;
  s.blind = R(t, 84.7, 85.7);
  s.thermo = s.summer ? lerp(0.62, 0.97, R(t, 82.15, 82.95)) : 0.48;
  s.plate = t < 86.3 ? -1 : clamp01((t - 86.3) / 0.55);
  s.k2pop = R(t, 96.3, 96.6);
  s.cage = t < 104.9 ? -1 : t < 109.6 ? R(t, 104.9, 105.3) : 1 + R(t, 109.6, 110.6);    // 0..1 pop in, 1..2 lift away
  s.k1 = k1At(t); s.k2 = k2At(t);
  s.k1.teeth = t >= 22.96 && t < 26.56 ? 1 : 0; s.k2.teeth = 0;
  s.digColors = t < 60 ? 'fluff' : 'soil';
  s.cam = camAt(t);
  // labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((t - a) / 0.25))) }); };
  lab(3.0, 6.3, { text: '3 × 80 cm', sub: 'Hoppelsprünge', screen: [540, 440] });
  lab(8.5, 10.05, { text: '2,40 m', sub: 'mindestens', screen: [540, 440], scale: 1.1 });
  lab(10.8, 12.2, { text: '6 m²', sub: 'für 2 Kaninchen', screen: [540, 440], scale: 1.2 });
  lab(18.3, 20.9, { text: 'rutschfest', screen: [540, 440] });
  lab(24.4, 26.5, { text: 'bis 3 mm / Woche', sub: 'Zahnwachstum', screen: [540, 440] });
  lab(31.95, 33.3, { text: 'Stromschlag!', screen: [540, 440], color: '#ff6b5e', scale: 1.1 });
  lab(48.8, 50.65, { text: 'Platz für 2', screen: [540, 440] });
  lab(54.1, 55.05, { text: 'Woche 1', screen: [540, 440], scale: 1.3 });
  lab(58.9, 60.45, { text: 'bis 3 m tief', sub: 'Wildkaninchen-Bau', screen: [540, 440] });
  lab(63.0, 64.85, { text: '2 × Kaninchen', sub: 'Mindestgröße', screen: [540, 440] });
  lab(73.8, 75.4, { text: '24 h', sub: 'Heu immer da', screen: [540, 440], scale: 1.2 });
  lab(78.14, 79.1, { text: 'Juli', screen: [540, 440], scale: 1.3 });
  lab(82.1, 84.25, { text: 'ab 25 °C', sub: 'gefährlich', screen: [540, 440], color: '#ff6b5e', scale: 1.1 });
  lab(92.4, 95.1, { text: 'Gruppentiere', sub: 'nie allein halten', screen: [540, 440] });
  lab(97.6, 99.3, { text: '6 Wochen vorher', sub: 'kastriert', screen: [540, 440] });
  lab(100.3, 103.1, { text: '6 m² = 2 Tiere', screen: [540, 440], scale: 1.05 });
  lab(106.8, 110.5, { text: 'nicht tiergerecht', sub: 'reine Käfighaltung', screen: [540, 440], color: '#ff6b5e' });
  [[12.26, 13.82, 'Gehege'], [21.3, 22.96, 'Teppichboden'], [36.98, 39.01, 'Kabelschutz'], [52.9, 54.13, 'Aussichtshaus'],
   [64.89, 66.21, 'Buddelkiste'], [75.47, 78.14, 'Heuraufe'], [87.6, 88.66, 'Kühlfliese'], [103.2, 104.62, 'Partner']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.25 }));
  s.labels = Lb;
  s.hops = t >= 2.95 && t < 6.38 ? hopIdx(t) : -1;
  s.clock = UD(t, 66.35, 66.55, 67.9, 68.2); s.clockT = t;
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.38) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  return s;
}
