// Tier-Doku #5 – Landschildkröte timeline (times = raw voice-over, words.json; all motion evaluated in CUT time)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 114.74;               // „Folg mir …“
export const DURATION = 118.18;            // ~1.8 s after „Bewohner!“
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const D2R = Math.PI / 180, PI = Math.PI;
// layout (must match schildi.js)
const ENC = { x0: -1.25, x1: 1.25, z0: -2.45, z1: 1.55 };
const FB = { x: 0.55, z: -1.85, W: 1.0, D: 0.6 }, PIT = { x: 0.3, z: -1.86, w: 0.3, d: 0.24 }, LAMP = { x: 0.74, z: -1.9 };
const DISH = { x: -0.55, z: 0.85 }, SCALE_P = { x: 0.4, z: 0.95 }, HERB = { x: -0.62, z: -0.55 }, PEN = { x: -0.2, z: -0.35 };
const WBOX = { x: -0.9, z: 3.35 }, FRIDGE = { x: -2.0, z: 4.42 };
export const BOX_IN = { x: FRIDGE.x, y: 0.392, z: FRIDGE.z - 0.01 };
const LEAF_TOP_PIT = -0.10;

// ---------------- tortoise path ----------------
// key: [t, x, z, opts]; tp = teleport at a cut. opts: rot, y, pitch, retract, chew, humps, nod, look, hide, box (coords local to the winter box)
const K = (t, x, z, o = {}) => ({ t, x, z, ...o });
const P = [
  // 0: in the little bed, walks to the edging and digs under it
  K(0, -0.05, -0.32, { rot: -1.65 }), K(2.3, -0.4, -0.3), K(2.72, -0.52, -0.3, { rot: -PI / 2 }),
  K(2.75, -0.52, -0.3, { rot: -PI / 2, dig: 1 }), K(4.4, -0.64, -0.3, { rot: -PI / 2, y: -0.15, pitch: 0.5, dig: 1 }),
  K(4.75, -0.64, -0.3, { tp: true, hide: true }), K(12.99, -0.64, -0.3, { hide: true }),
  // 1: inside the finished enclosure
  K(13.0, -0.25, 0.55, { tp: true, rot: 0.9 }), K(14.56, -0.08, 0.68),
  // 2: April – stiff, does not eat; then warms up and walks into the cold frame
  K(14.57, 0.62, -0.95, { tp: true, rot: 2.9, retract: 0.55 }), K(23.3, 0.62, -0.95, { rot: 2.9, retract: 0.55 }),
  K(24.0, 0.64, -1.0, { rot: 2.9, retract: 0 }), K(25.1, 0.8, -1.33, { retract: 0 }), K(26.83, 0.83, -1.74, { retract: 0 }),
  // 3: rain – cold inside the frame, then basks under the lamp
  K(26.84, 0.5, -1.8, { tp: true, rot: 1.75, retract: 0.5 }), K(32.5, 0.5, -1.8, { rot: 1.75, retract: 0.5 }), K(33.0, 0.52, -1.82, { retract: 0.1 }),
  K(34.6, 0.71, -1.9, { rot: 1.6 }), K(41.55, 0.72, -1.9, { rot: 1.6, nod: -0.25 }),
  // 4: salad plate -> humps; then the herb meadow
  K(41.56, 0.12, 0.3, { tp: true, rot: PI }), K(43.2, 0.11, 0.08, { rot: PI }), K(43.3, 0.11, 0.08, { rot: PI, chew: 1, nod: 0.3 }),
  K(45.0, 0.11, 0.08, { rot: PI, chew: 1, nod: 0.3 }), K(46.3, 0.11, 0.08, { rot: PI, nod: 0.05 }), K(47.6, 0.11, 0.08, { rot: PI, humps: 1 }), K(48.45, 0.11, 0.08, { rot: PI, humps: 1 }),
  K(48.46, -0.62, -1.08, { tp: true, rot: 0 }), K(52.8, -0.62, -0.8, { rot: 0 }), K(53.1, -0.62, -0.8, { rot: 0, chew: 1, nod: 0.35 }), K(56.78, -0.62, -0.8, { rot: 0, chew: 1, nod: 0.35 }),
  // 5: summer – walks into the sunken water dish
  K(57.12, -0.02, 0.6, { tp: true, rot: -2.0 }), K(58.6, -0.02, 0.6, { rot: -2.0, look: 0.4 }), K(60.0, -0.02, 0.6, { rot: -2.0, look: 0 }),
  K(62.1, -0.08, 0.66, { rot: -1.9 }), K(63.6, -0.47, 0.83), K(66.63, -0.5, 0.84, { nod: 0.25 }),
  // 6: night – into the frame, later into the leaf-filled pit
  K(66.64, 0.84, -1.0, { tp: true, rot: PI }), K(69.3, 0.84, -1.0, { rot: PI }), K(70.55, 0.83, -1.8, { rot: PI }), K(75.71, 0.76, -1.86, { rot: -2.2 }),
  K(75.72, PIT.x, PIT.z, { tp: true, rot: 1.2, y: LEAF_TOP_PIT - 0.045, retract: 0.3 }), K(77.35, PIT.x, PIT.z, { rot: 1.2, y: LEAF_TOP_PIT - 0.045, retract: 0.3 }),
  // 7: October – sluggish, food left; on the scale
  K(77.36, 0.27, 0.66, { tp: true, rot: -2.6, retract: 0.2 }), K(88.18, 0.27, 0.66, { rot: -2.6, retract: 0.25 }),
  K(88.19, SCALE_P.x, SCALE_P.z - 0.015, { tp: true, rot: 0.5, y: 0.066, retract: 0.15, onScale: 1 }), K(93.22, SCALE_P.x, SCALE_P.z - 0.015, { rot: 0.5, y: 0.066, retract: 0.15, onScale: 1 }),
  // 8: winter – in the pit (frost), wakes too early; into the winter box
  K(93.23, PIT.x, PIT.z, { tp: true, rot: 1.2, y: LEAF_TOP_PIT - 0.05, retract: 1 }), K(96.9, PIT.x, PIT.z, { rot: 1.2, y: LEAF_TOP_PIT - 0.05, retract: 1 }),
  K(97.5, PIT.x, PIT.z, { rot: 1.2, y: LEAF_TOP_PIT - 0.04, retract: 0.15, look: 0.3 }), K(100.18, PIT.x, PIT.z, { rot: 1.2, y: LEAF_TOP_PIT - 0.04, retract: 0.15 }),
  K(100.19, 0, 0, { tp: true, box: 1, rot: 0.3, y: 0.062, retract: 1 }), K(END_T - 0.01, 0, 0, { box: 1, rot: 0.3, y: 0.062, retract: 1 }),
  // end card: spring, munching dandelion, looks into the camera
  K(END_T, HERB.x, -0.8, { tp: true, rot: 0, chew: 1, nod: 0.3 }), K(115.85, HERB.x, -0.8, { rot: 0, chew: 1, nod: 0.3 }),
  K(116.3, HERB.x, -0.8, { rot: 0, nod: -0.1, look: 0.15 }), K(DURATION, HERB.x, -0.79, { rot: 0, nod: -0.12, look: -0.15 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['y', 'pitch', 'retract', 'chew', 'humps', 'nod', 'look'];
const mem = { rot: -1.65 };
export function turtleAt(t) {
  let i = P.findIndex(k => k.t > t); if (i < 0) i = P.length;
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)];
  const out = { visible: !a.hide, box: !!a.box, onScale: !!a.onScale, dig: a.dig ?? 0, tf: toNew(t) };
  if (i >= P.length || b.tp || a === b) {
    if (a.rot !== undefined) mem.rot = a.rot;
    NUM.forEach(k => out[k] = a[k] ?? 0);
    return { ...out, x: a.x, z: a.z, rot: a.rot ?? mem.rot, amp: 0, walk: 0 };
  }
  const u = U(t, a.t, b.t), su = smooth(u);
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
  let rot = a.rot ?? mem.rot;
  if (d > 0.015 && b.rot === undefined) { const tgt = Math.atan2(dx, dz); rot = lerpAngle(a.rot ?? mem.rot, tgt, clamp01(u * 3)); if (u > 0.34) mem.rot = tgt; }
  else if (b.rot !== undefined) { rot = lerpAngle(a.rot ?? mem.rot, b.rot, su); if (u > 0.99) mem.rot = b.rot; }
  NUM.forEach(k => out[k] = lerp(a[k] ?? 0, b[k] ?? 0, su));
  const moving = d > 0.015 && !a.dig;
  const amp = moving ? Math.min(1, u * 5, (1 - u) * 5) : (a.dig ? 0.6 : 0);
  return { ...out, x: lerp(a.x, b.x, su), z: lerp(a.z, b.z, su), rot, amp, walk: toNew(t) * (a.dig ? 3.2 : 1.3) };
}

// night visitors
export function ratAt(t) { const u = U(t, 66.8, 71.4); return { visible: t >= 66.64 && t < 75.72, x: lerp(-1.1, 0.7, u), z: 1.74 + Math.sin(u * 9) * 0.02, rot: PI / 2, walk: toNew(t) * 3 }; }
export function marderAt(t) { const u = U(t, 67.2, 71.4); return { visible: t >= 66.64 && t < 75.72, x: lerp(1.2, -0.6, u), z: 2.0, rot: -PI / 2, walk: toNew(t) * 2.4 }; }

// winter box position (floats into the fridge)
export function boxAt(t) {
  const up = R(t, 106.9, 107.6), mv = R(t, 107.6, 108.75), inn = R(t, 108.8, 109.4);
  let x = WBOX.x, y = 0.004, z = WBOX.z;
  y += up * 0.5;
  x = lerp(x, BOX_IN.x, mv); z = lerp(z, BOX_IN.z - 0.55, mv); y = lerp(y, BOX_IN.y + 0.03, mv);
  z = lerp(z, BOX_IN.z, inn); y = lerp(y, BOX_IN.y, inn);
  return { x, y, z, rot: Math.sin(toNew(t) * 3) * 0.04 * (up - inn) };
}

// ---------------- camera ----------------
const GARDEN = [0, 0, -0.35], PENC = [PEN.x, 0.05, PEN.z], DIG = [-0.6, 0.05, -0.3], ESC = [-0.75, 0.03, -0.3], ENCC = [0, 0.2, -0.45];
const WALLF = [0.6, 0.15, 1.55], CORNER = [1.25, 0.25, 1.55], FBC = [FB.x, 0.25, FB.z], FBDOOR = [0.83, 0.08, -1.5], LAMPP = [LAMP.x, 0.22, LAMP.z];
const STONE = [LAMP.x, 0.05, LAMP.z], PLATE = [0.1, 0.04, -0.12], HERBC = [HERB.x - 0.05, 0.05, HERB.z], DISHP = [DISH.x, 0.02, DISH.z], PITP = [PIT.x, -0.02, PIT.z];
const FDISH = [0.15, 0.04, 0.45], SCALEP = [SCALE_P.x, 0.08, SCALE_P.z], WBOXP = [WBOX.x, 0.12, WBOX.z], FRIDGEP = [FRIDGE.x, 0.45, FRIDGE.z - 0.25], TERR = [-1.4, 0.35, 3.75];
const MAIN = [
  [0.0, PENC, 25, 1.5, 34, 44], [1.0, 'tt', 40, 0.65, 22, 40],
  [2.33, DIG, 10, 0.72, 24, 40], [3.55, DIG, 30, 0.6, 30, 40, 1],
  [4.75, ESC, -40, 1.3, 38, 44],
  [5.82, GARDEN, 18, 7.5, 48, 46], [7.35, ENCC, 22, 5.6, 56, 46],
  [8.57, WALLF, 25, 1.9, 12, 44], [10.23, WALLF, 38, 1.7, 7, 44, 1],
  [12.18, CORNER, 35, 1.7, 28, 44], [13.0, 'tt', 30, 1.15, 30, 44],
  [14.57, GARDEN, 14, 9.5, 48, 46], [15.8, 'tt', 35, 1.0, 26, 44],
  [16.65, 'th', 200, 0.42, 10, 40], [17.62, 'th', 160, 0.4, 16, 40, 1], [18.44, 'tt', 145, 0.95, 26, 44],
  [21.4, FBC, 25, 2.0, 34, 44], [23.2, FBC, -20, 1.7, 30, 44], [24.0, 'tt', 30, 0.75, 22, 40], [25.07, FBDOOR, 18, 1.3, 32, 44],
  [26.84, GARDEN, 24, 9.0, 46, 46], [27.8, FBC, 30, 1.45, 40, 44], [28.4, 'tt', 25, 0.62, 58, 40],
  [29.28, LAMPP, 25, 1.2, 50, 44], [31.0, LAMPP, -25, 0.62, 32, 40, 1],
  [32.44, STONE, 20, 0.78, 58, 40], [34.4, 'tt', 35, 0.58, 56, 40], [35.03, 'th', 15, 0.72, 60, 40, 1],
  [37.5, FBC, 20, 1.35, 42, 44], [39.56, LAMPP, 25, 1.0, 46, 44],
  [41.56, GARDEN, 20, 9.0, 46, 46], [42.4, PLATE, 30, 0.8, 30, 40], [43.3, 'th', 140, 0.45, 18, 40],
  [45.08, 'tt', 210, 0.62, 30, 40], [46.31, 'tt', 160, 0.46, 42, 40, 1],
  [48.46, HERBC, 25, 1.45, 36, 44], [50.03, [HERB.x, 0.04, HERB.z], 30, 0.6, 30, 40], [50.85, [HERB.x - 0.14, 0.04, HERB.z + 0.45], 20, 0.55, 30, 40, 1],
  [51.57, [HERB.x + 0.3, 0.03, HERB.z - 0.3], 40, 0.5, 36, 40, 1], [52.04, [HERB.x - 0.38, 0.05, HERB.z - 0.32], -20, 0.5, 30, 40, 1],
  [53.16, 'th', 30, 0.45, 15, 40], [54.5, 'th', -35, 0.4, 20, 40, 1], [55.7, HERBC, 20, 1.5, 40, 44],
  [57.12, GARDEN, 25, 9.0, 46, 46], [58.0, 'tt', 30, 0.9, 30, 44], [58.63, 'th', -110, 0.42, 12, 40],
  [60.1, DISHP, 30, 0.9, 36, 40], [61.3, DISHP, -20, 0.6, 30, 40, 1], [62.1, 'tt', 35, 0.78, 25, 40], [63.5, DISHP, 25, 0.82, 30, 40], [65.12, DISHP, 20, 1.3, 36, 44],
  [66.64, GARDEN, 20, 9.0, 46, 46], [67.5, 'rat', 25, 0.75, 22, 40], [68.0, 'marder', -20, 0.9, 24, 40],
  [69.25, FBDOOR, 20, 1.0, 30, 40], [70.6, FBDOOR, -15, 0.62, 22, 40, 1],
  [71.54, PITP, 25, 1.05, 56, 44], [73.0, PITP, -15, 0.78, 64, 40, 1], [74.5, PITP, 20, 0.72, 60, 40, 1], [75.72, PITP, 30, 0.75, 60, 40], [76.4, FBC, 20, 1.45, 40, 44],
  [77.36, GARDEN, 15, 9.0, 46, 46], [78.4, 'th', 230, 0.45, 15, 40], [79.0, FDISH, 30, 0.7, 30, 40], [79.66, 'tt', 200, 0.9, 30, 44],
  [80.9, 'th', 215, 0.5, 15, 40], [82.5, 'tt', 30, 0.8, 30, 44], [83.2, LAMPP, 20, 0.95, 42, 40], [85.5, FDISH, -70, 0.72, 36, 40], [86.48, DISHP, 20, 0.82, 36, 40],
  [88.19, SCALEP, 30, 0.85, 30, 40], [89.21, [SCALE_P.x, 0.03, SCALE_P.z + 0.13], 8, 0.36, 14, 40, 1], [90.5, 'th', 40, 0.45, 15, 40], [91.8, SCALEP, 20, 1.05, 30, 44],
  [93.23, GARDEN, 20, 9.5, 48, 46], [94.12, PITP, 25, 0.72, 62, 40], [95.77, FBC, 20, 2.0, 36, 44], [96.9, PITP, -20, 0.72, 64, 40, 1],
  [98.26, WBOXP, 200, 1.2, 36, 44], [99.82, WBOXP, 165, 0.82, 46, 40, 1], [100.19, WBOXP, 195, 0.7, 52, 40], [101.5, WBOXP, 150, 0.62, 42, 40, 1],
  [102.74, WBOXP, 205, 0.92, 36, 44], [104.69, WBOXP, 150, 1.4, 32, 44], [106.78, TERR, 140, 2.7, 24, 44],
  [108.07, FRIDGEP, 195, 1.65, 14, 44], [109.0, FRIDGEP, 160, 1.2, 10, 40, 1], [110.29, FRIDGEP, 200, 1.05, 12, 40], [112.3, FRIDGEP, 168, 1.45, 15, 44],
  [END_T, 'th', 25, 0.3, 8, 40, 1], [115.9, 'th', 30, 0.26, 10, 40, 1], [117.0, 'th', -25, 0.32, 6, 40, 1],
];
const VAR = [[0, 1, 0], [40, 0.78, 8], [-35, 1.22, -6], [62, 0.9, 10], [-55, 1.1, -4]];
export function focusPos(f, t) {
  if (f === 'tt' || f === 'th') {
    const k = turtleAt(t); const p = k.box ? boxLocal(k, t) : { x: k.x, y: k.y, z: k.z };
    if (f === 'tt') return [p.x, p.y + 0.06, p.z];
    const hs = 0.12 * (1 - 0.35 * k.retract); return [p.x + Math.sin(k.rot) * hs, p.y + 0.065, p.z + Math.cos(k.rot) * hs];
  }
  if (f === 'rat') { const r = ratAt(t); return [r.x, 0.05, r.z]; }
  if (f === 'marder') { const r = marderAt(t); return [r.x, 0.07, r.z]; }
  return f;
}
export function boxLocal(k, t) { const b = boxAt(t); return { x: b.x + k.x, y: b.y + k.y, z: b.z + k.z }; }
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * D2R, e = el * D2R, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, Math.max(0.16, base[1] + Math.sin(e) * dist), base[2] + Math.cos(yaw) * h];
}
const inBox = (p, x0, x1, y0, y1, z0, z1) => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1;
const inEnc = p => p[0] > ENC.x0 && p[0] < ENC.x1 && p[2] > ENC.z0 && p[2] < ENC.z1;
const inFB = p => Math.abs(p[0] - FB.x) < FB.W / 2 && Math.abs(p[2] - FB.z) < FB.D / 2;
const blocked = (p, tg) => (tg && inEnc(tg) && !inEnc(p) && p[1] < 0.8) || (tg && inFB(tg) && p[1] < 0.74) || (p[2] > 4.62 && p[1] < 3.2) ||                                         // house wall
  inBox(p, FB.x - 0.56, FB.x + 0.56, -1, 0.56, FB.z - 0.34, FB.z + 0.34) ||                 // cold frame
  inBox(p, FRIDGE.x - 0.34, FRIDGE.x + 0.34, -1, 0.92, FRIDGE.z - 0.32, 5) ||               // fridge
  Math.hypot(p[0] + 1.3, p[1] - 1.55, p[2] - 2.42) < 0.62 || (Math.hypot(p[0] + 1.3, p[2] - 2.42) < 0.3 && p[1] < 1.4) ||                                 // garden tree crown
  (Math.abs(p[0]) > 1.6 && Math.abs(p[2]) < 2.72 && p[1] < 1.05) ||                           // side fences / neighbours
  (p[2] < -2.68 && p[2] > -3.4 && p[1] < 1.05) ||                                            // back fence
  (p[1] < 0.58 && ((Math.abs(p[0] - ENC.x0) < 0.07 || Math.abs(p[0] - ENC.x1) < 0.07) && p[2] > ENC.z0 - 0.07 && p[2] < ENC.z1 + 0.07 ||
    (Math.abs(p[2] - ENC.z0) < 0.07 || Math.abs(p[2] - ENC.z1) < 0.07) && p[0] > ENC.x0 - 0.07 && p[0] < ENC.x1 + 0.07));
export const SHOTS = [];
const follow = f => f === 'tt' || f === 'th' || f === 'rat' || f === 'marder';
const HARD = [...P.filter(k => k.tp).map(k => k.t), 4.75, 14.57, 26.84, 41.56, 57.12, 66.64, 77.36, 93.23, END_T];
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
// snap cut times onto the exact hard-cut keys (toOld bisection lands a hair early -> focus of the previous scene)
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(p.t0 - h) < 0.02) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
for (const p of PLAN) {
  const [, focus, yaw, dist, el, fov = 40, novar = 0] = MAIN[p.mi], k = p.k;
  const v = novar ? [k % 2 ? 16 : 0, k % 2 ? 0.88 : 1, 0] : VAR[k % VAR.length];
  const s = { t0: p.t0, t1: p.t1, focus, yaw: yaw + v[0], dist: dist * v[1], el: Math.max(2, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) };
  const f0 = focusPos(focus, s.t0);
  let ok = false; const y0 = s.yaw;
  for (const [del, dm] of [[0, 1], [18, 1], [32, 1], [18, 1.35], [28, 1.7], [35, 2.1]]) {
    for (const cand of [y0, y0 - v[0], y0 - 2 * v[0], y0 + 30, y0 - 30, y0 + 55, y0 - 55, y0 + 90, y0 - 90]) {
      const el = Math.min(80, s.el + del), dd = s.dist * dm;
      if (!blocked(rawPos(f0, cand, el, dd * 1.07), f0) && !blocked(rawPos(f0, cand + s.dir * 7, el, dd * 0.95), f0)) { s.yaw = cand; s.el = el; s.dist = dd; ok = true; break; }
    }
    if (ok) break;
  }
  s.blocked = !ok;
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
    if (t >= a - 0.02 && t < end) return w.replace(/[.,:?!…]/g, '').replace('U-V-B-Licht', 'UV-B-Licht').replace('U-V-B', 'UV-B');
  }
  return '';
}

export function stateAt(t, s, words) {
  s.time = t; s.tf = toNew(t);
  // environment (step changes only at hard cuts)
  const env = t < 14.57 ? 'day' : t < 26.84 ? 'cool' : t < 41.56 ? 'rain' : t < 57.12 ? 'day' : t < 66.64 ? 'summer' : t < 77.36 ? 'night' : t < 93.23 ? 'autumn' : t < END_T ? 'winter' : 'spring';
  s.env = env;
  s.night = env === 'night' ? 1 : 0; s.rain = env === 'rain' ? 1 : 0; s.summer = env === 'summer' ? 1 : 0;
  s.cool = env === 'cool' ? 1 - 0.6 * R(t, 23.2, 24.4) : 0; s.autumn = env === 'autumn' ? 1 : 0; s.frost = env === 'winter' ? 1 : 0;
  s.warmDay = env === 'winter' ? UD(t, 95.9, 96.4, 97.6, 98.2) : 0;
  s.spring = env === 'spring' ? 1 : 0;
  // stage 0: bed + escape
  s.pen = t < 5.82 ? 1 : 1 - R(t, 5.85, 6.35);
  s.escHole = t < 4.4 ? 0 : t < 5.82 ? R(t, 4.4, 4.75) : 1 - R(t, 5.85, 6.35);
  s.escMound = t < 2.9 ? 0 : t < 5.82 ? R(t, 2.9, 4.4) : 1 - R(t, 5.85, 6.35);
  s.dirtT = t >= 2.85 && t < 4.5 ? t : -1;
  // stage 1: walls
  s.trench = t < 5.9 ? 0 : t < 8.3 ? R(t, 5.9, 6.3) : 1 - R(t, 8.3, 8.6);
  s.walls = [0, 1, 2, 3].map(i => R(t, 6.3 + i * 0.42, 6.85 + i * 0.42));
  // stage 2: cold frame build
  s.fbWalls = [0, 1, 2, 3].map(i => R(t, 21.6 + i * 0.16, 21.95 + i * 0.16));
  s.fbGlass = R(t, 22.25, 22.75); s.fbLid = R(t, 22.6, 23.1);
  s.springLeaf = t >= 14.57 && t < 26.84 ? 1 : 0;
  s.shimmer = UD(t, 23.3, 23.5, 24.8, 25.05);
  s.flap = t < 66.64 ? 0 : t < 77.36 ? R(t, 70.6, 71.0) : 0;
  s.lidOpen = t < 71.54 ? 0 : t < 77.36 ? UD(t, 71.6, 72.0, 76.55, 77.0) : 0;
  // stage 3: lamp
  s.lampDrop = R(t, 29.5, 30.2);
  s.lampOn = t < 30.5 ? 0 : t < 30.75 ? R(t, 30.5, 30.75) : t >= 66.64 && t < 77.36 ? 0 : t >= 77.36 && t < 93.23 ? 1 - 0.85 * R(t, 83.9, 85.3) : t >= 93.23 && t < END_T ? 0 : 1;
  s.glowWarm = t < 32.4 ? 0.35 : t < 34.5 ? lerp(0.35, 1, R(t, 32.5, 33.5)) : 1;
  // stage 4: plate + herbs
  s.plate = t >= 41.56 && t < 48.46 ? R(t, 41.9, 42.25) : 0;
  s.herbs = [50.03, 50.85, 51.57, 52.04].map(a => R(t, a, a + 0.55));
  // stage 5: dish
  s.dishHole = t < 60.1 ? 0 : R(t, 60.25, 60.6);
  s.dish = R(t, 60.65, 61.05); s.dishWater = R(t, 61.15, 61.8);
  s.can = t >= 63.4 && t < 65.12 ? UD(t, 63.45, 63.75, 64.75, 65.05) : 0;
  s.pour = t >= 63.4 && t < 65.12 ? UD(t, 63.8, 64.0, 64.55, 64.75) : 0;
  // stage 6: pit
  s.pitDig = t < 71.54 ? 0 : R(t, 71.9, 73.6);
  s.pitLeaves = t < 74.5 ? 0 : R(t, 74.6, 75.35);
  s.frostPit = t < 93.23 ? 0 : R(t, 94.25, 95.5);
  // stage 7
  s.fdish = t >= 77.36 && t < 93.23 ? 1 - R(t, 85.7, 86.1) : 0;
  s.scale = t < 88.19 ? 0 : t < 93.23 ? R(t, 88.19, 88.5) : 0;
  s.weight = t >= 88.9 && t < 93.23;
  s.vet = UD(t, 81.0, 81.3, 82.9, 83.15);
  // stage 8: winter box + fridge
  s.wbWalls = [0, 1, 2, 3].map(i => R(t, 98.55 + i * 0.14, 98.85 + i * 0.14));
  s.wbBase = R(t, 98.35, 98.6);
  s.wbSoil = R(t, 99.85, 100.15);
  s.wbLeavesT = t >= 100.19 ? t : -1;
  s.wbLeaves = R(t, 100.35, 101.0);
  s.wbox = t >= 98.26 && t < END_T;
  s.box = boxAt(t);
  s.fridge = t < 108.07 ? 0 : t < END_T ? R(t, 108.07, 108.35) : 0;
  s.fDoor = t < 108.07 || t >= END_T ? 0 : UD(t, 108.3, 108.75, 113.9, 114.5);
  // actors
  s.turtle = turtleAt(t); s.rat = ratAt(t); s.marder = marderAt(t);
  s.carX = s.night ? -30 : ((toNew(t) * 2.3) % 46) - 23;
  s.cam = camAt(t);
  // labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fb8ff', ORA = '#ffb347', F = [540, 440];
  lab(4.75, 5.75, { text: 'weg!', screen: F, color: RED, scale: 1.2 });
  lab(7.35, 8.5, { text: '10 m²', sub: 'Gehege', screen: F, scale: 1.2 });
  lab(8.57, 10.15, { text: '50 cm', sub: 'hoch', screen: F, scale: 1.15 });
  lab(10.23, 12.9, { text: '20 cm', sub: 'tief im Boden', screen: F, scale: 1.15 });
  lab(14.57, 15.7, { text: 'April', screen: F, scale: 1.3 });
  lab(16.65, 18.35, { text: 'zu kalt!', screen: F, color: BLUE });
  lab(19.55, 21.35, { text: '24–30 °C', sub: 'braucht ihr Körper', screen: F, scale: 1.15 });
  lab(23.25, 25.0, { text: 'heizt sich auf', screen: F, color: ORA });
  lab(26.84, 27.75, { text: 'Regen', screen: F, scale: 1.3 });
  lab(27.85, 29.2, { text: 'kalt!', screen: F, color: BLUE });
  lab(31.0, 32.4, { text: 'Wärme + UV-B', screen: F });
  lab(33.6, 34.95, { text: '40 °C', sub: 'unter der Lampe', screen: F, scale: 1.2 });
  lab(35.03, 37.4, { text: 'ohne UV-B', sub: 'kein Vitamin D', screen: F, color: RED });
  lab(37.5, 39.45, { text: 'Kalzium', sub: 'wird nicht eingelagert', screen: F, color: RED });
  lab(45.08, 46.25, { text: 'zu viel Eiweiß', screen: F, color: RED });
  lab(46.4, 48.4, { text: 'Höcker!', sub: 'im Panzer', screen: F, color: RED, scale: 1.1 });
  lab(49.1, 50.0, { text: 'Wiesenkräuter', screen: F });
  lab(53.16, 54.5, { text: 'max. 10 %', sub: 'Eiweiß', screen: F, scale: 1.15 });
  lab(54.53, 55.6, { text: 'Obst', sub: 'nur selten', screen: F });
  lab(57.12, 58.5, { text: 'Juli', screen: F, scale: 1.3 });
  lab(61.3, 62.05, { text: 'flach', sub: 'zum Trinken & Baden', screen: F });
  lab(63.5, 65.0, { text: 'täglich frisch', screen: F });
  lab(66.64, 67.5, { text: 'Nacht', screen: F, scale: 1.3 });
  lab(67.56, 69.2, { text: 'Ratten & Marder', screen: F, color: RED });
  lab(70.6, 71.5, { text: 'abends zu', screen: F });
  lab(73.2, 75.6, { text: '40 cm', sub: 'tief', screen: F, scale: 1.15 });
  lab(77.36, 78.35, { text: 'Oktober', screen: F, scale: 1.3 });
  lab(79.66, 80.85, { text: 'Winterstarre', sub: 'kündigt sich an', screen: F });
  lab(81.0, 83.1, { text: 'Tierarzt-Check', sub: 'Reptilien-Tierarzt', screen: F });
  lab(83.2, 85.4, { text: '3 Wochen', sub: 'Licht & Wärme runter', screen: F, scale: 1.1 });
  lab(85.5, 86.4, { text: 'kein Futter', screen: F });
  lab(86.48, 88.1, { text: 'Wasser bleibt', screen: F });
  lab(89.21, 91.7, { text: 'max. −10 %', sub: 'Gewicht bis zum Frühling', screen: F, scale: 1.1 });
  lab(93.23, 94.1, { text: 'Winter', screen: F, scale: 1.3 });
  lab(94.12, 95.7, { text: 'Frost!', screen: F, color: BLUE, scale: 1.1 });
  lab(96.9, 98.2, { text: 'zu früh wach!', screen: F, color: RED });
  lab(100.94, 102.7, { text: '4–6 °C', sub: 'konstant', screen: F, scale: 1.2 });
  lab(102.74, 104.6, { text: '3–5 Monate', screen: F, scale: 1.1 });
  lab(108.07, 110.2, { text: 'eigener Kühlschrank', screen: F });
  lab(110.29, 114.6, { text: 'beste & sicherste Methode', sub: 'laut Bundestierärztekammer', screen: F, scale: 0.9 });
  [[13.0, 14.55, 'Einfassung'], [25.07, 26.8, 'Frühbeet'], [39.56, 41.5, 'Sonnenplatz'], [55.7, 57.1, 'Kräuterwiese'], [65.12, 66.6, 'Wasserstelle'],
   [75.72, 77.3, 'Schlafhöhle'], [91.8, 93.2, 'Waage'], [104.69, 106.7, 'Winterbox']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.25 }));
  s.labels = Lb;
  // measuring brackets (world points), drawn by the page
  s.meas = [];
  const mk = (a, b, k, dashed = false) => { if (k > 0) s.meas.push({ a, b, k, dashed }); };
  mk([0.6, 0.0, 1.575], [0.6, 0.5, 1.575], UD(t, 8.7, 9.0, 9.95, 10.15));
  mk([0.6, 0.0, 1.575], [0.6, -0.2, 1.575], UD(t, 10.35, 10.6, 12.7, 12.9), true);
  s.ghost = UD(t, 10.35, 10.6, 12.7, 12.9);
  mk([PIT.x + PIT.w / 2 - 0.01, 0.006, PIT.z - PIT.d / 2 + 0.01], [PIT.x + PIT.w / 2 - 0.01, -0.4, PIT.z - PIT.d / 2 + 0.01], UD(t, 73.3, 73.6, 74.4, 74.6));
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.38) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  return s;
}
