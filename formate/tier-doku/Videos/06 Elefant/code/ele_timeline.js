// Tier-Doku #6 – Elefant: Timeline (Zeiten = Roh-Voice-over words.json; alle Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 116.89;
// Abriss/Bau-Zeitplan (Roh-Zeit): Hecke k, Segment j; Zaun k (Dominostart); neue Pfosten [Start, Ende]
export const HEDGE_T = [0, 1, 2, 3, 4].map(k => [0, 1, 2, 3, 4, 5, 6].map(j => 9.25 + k * 0.2 + j * 0.12));
export const FENCE_T = [0, 1, 2, 3, 4].map(k => 11.7 + k * 0.18);
export const POST_T = [13.6, 15.9];                // „Folg mir …“
export const DURATION = 120.5;              // ~1,8 s nach „Bewohner!“
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const D2R = Math.PI / 180, PI = Math.PI;
// Layout (muss zu elefant.js passen)
const XC = i => -27.5 + 11 * i;
const WIN = { x: -7.3, y: 4.3 };
const POOL = { x0: 0.6, x1: 10.6, z0: 12, z1: 18 }, PC = [5.6, 15];
const WALLOW = { x: -18.6, z: 14.5 }, SAND = { x: -13.3, z: 14.5 }, LOGT = { x: -15.5, z: 25.5 };
const GAR = { x: -1.5, z: 0.1 }, TROUGH = { x: 0, z: 27.5 }, STALL = { x0: -22, x1: 12, zc: -11 }, SHED = { x: -28.5, z: 28.5 }, TRAMP = { x: 15.5, z: 22.5 };
const TREES = [[-17.5, 30.5], [-6.5, 31], [20, 31], [28.5, 16]];
export const NETS = TREES.map(([x, z]) => [x + 1.3, z - 1.6]);
const PADDLE = [XC(2) + 1.5, 15.5];

// ---------------- Elefant 0 ----------------
// key: [t, x, z, opts]; tp = Teleport an einem Schnitt
const K = (t, x, z, o = {}) => ({ t, x, z, ...o });
const TRUNK_REST = { tA: 0.12, tC: 0.04, tTip: 0.3 };
const P0 = [
  // 0: Rüssel im Fenster
  K(0, WIN.x, 9.35, { rot: PI, tA: 2.75, tC: 0.03, tTip: 0.4, ear: 0.7 }), K(2.67, WIN.x, 9.35, { rot: PI, tA: 2.75, tC: 0.03, tTip: 0.4, ear: 0.7 }),
  // zu kleiner Garten
  K(2.68, -5.6, 21, { tp: true, rot: 0.25, ear: 0.5 }), K(8.43, -5.6, 21, { rot: 0.25 }),
  K(8.44, -5.5, 22, { tp: true, rot: 0.6 }), K(16.2, -5.5, 22, { rot: 0.6, look: 0.3 }),
  K(17.0, -4.6, 22.7), K(19.9, -1.0, 24.6, { rot: 1.1 }),
  // 2: Hitze, Planschbecken
  K(20.36, PADDLE[0] - 0.68, PADDLE[1] + 3.6, { tp: true, rot: PI, ear: 1, nod: -0.05 }), K(23.4, PADDLE[0] - 0.68, PADDLE[1] + 3.6, { rot: PI, ear: 1 }),
  K(24.5, PADDLE[0] - 0.68, PADDLE[1] + 1.45, { rot: PI, nod: 0.2 }), K(24.65, PADDLE[0] - 0.68, PADDLE[1] + 1.45, { rot: PI, nod: 0.25, liftFL: 0 }),
  K(25.05, PADDLE[0] - 0.68, PADDLE[1] + 1.45, { rot: PI, nod: 0.25, liftFL: 1 }), K(25.32, PADDLE[0] - 0.68, PADDLE[1] + 1.45, { rot: PI, nod: 0.2, liftFL: 0.35 }), K(26.34, PADDLE[0] - 0.68, PADDLE[1] + 1.45, { rot: PI, nod: 0.1, liftFL: 0.35, look: 0.25 }),
  K(26.35, -1.6, 14.5, { tp: true, rot: PI / 2, look: 0.2 }), K(35.75, -1.6, 14.5, { rot: PI / 2, look: 0.15 }),
  // im Pool, spritzt
  K(35.76, 5.2, 15.2, { tp: true, y: -0.95, rot: 2.2, tA: 2.5, tC: 0.12, tTip: 0.5, ear: 1, spray: 1 }), K(41.15, 5.4, 15.0, { y: -0.95, rot: 2.0, tA: 2.6, tC: 0.12, tTip: 0.5, ear: 1, spray: 1 }),
  // 3: Sonne brennt
  K(41.16, -9.5, 15.5, { tp: true, rot: -0.7, ear: 0.2, nod: 0.12, earFlat: 0.5 }), K(45.49, -9.5, 15.5, { rot: -0.7, ear: 0.2, nod: 0.12 }),
  K(45.5, -10.5, 19.6, { tp: true, rot: -1.2, look: -0.2 }), K(48.69, -10.5, 19.6, { rot: -1.2, look: -0.25 }),
  K(48.7, WALLOW.x + 3.6, WALLOW.z + 0.2, { tp: true, rot: -PI / 2, tA: 0.55, tC: 0.05, tTip: 0.2, nod: 0.15 }), K(49.2, WALLOW.x + 3.6, WALLOW.z + 0.2, { rot: -PI / 2, tA: 0.6, tC: 0.05, nod: 0.2 }),
  K(49.75, WALLOW.x + 3.6, WALLOW.z + 0.2, { rot: -PI / 2, tA: 2.95, tC: 0.16, tTip: 0.6, nod: -0.15 }), K(50.42, WALLOW.x + 3.6, WALLOW.z + 0.2, { rot: -PI / 2, tA: 2.95, tC: 0.16, tTip: 0.6, nod: -0.15 }),
  K(50.7, WALLOW.x + 3.6, WALLOW.z + 0.2, { rot: -PI / 2, ear: 0.9 }), K(53.05, WALLOW.x + 3.7, WALLOW.z + 0.1, { rot: -PI / 2, ear: 0.9 }),
  K(53.06, LOGT.x - 4.0, LOGT.z - 3.6, { tp: true, rot: 0.75, look: 0.25 }), K(55.45, LOGT.x - 4.0, LOGT.z - 3.6, { rot: 0.75, look: 0.25 }),
  K(55.46, LOGT.x - 1.65, LOGT.z - 0.2, { tp: true, rot: 0, scrub: 1, ear: 0.9 }), K(59.31, LOGT.x - 1.65, LOGT.z - 0.2, { rot: 0, scrub: 1, ear: 0.9 }),
  // 4: frisst die Blumen
  K(59.32, XC(2) - 1, 24.2, { tp: true, rot: PI, tA: 0.4, tC: 0.04, nod: 0.25 }), K(61.9, XC(2) - 1, 24.2, { rot: PI, tA: 0.4, tC: 0.04, nod: 0.25, eat: 1 }), K(64.15, XC(2) - 1, 24.2, { rot: PI, tA: 0.2, tC: -0.3, nod: 0.05 }),
  K(64.16, XC(2) - 1, 24.2, { tp: true, hide: true }), K(70.36, XC(2) - 1, 24.2, { hide: true }),
  // 5: steht herum, dann Parcours
  K(70.37, XC(2) + 1.5, 23.4, { tp: true, rot: 0.05, nod: 0.3, earFlat: 0.6, ear: 0.1, tA: 0.0, tC: 0.02 }), K(75.99, XC(2) + 1.5, 23.4, { rot: 0.05, nod: 0.3, earFlat: 0.6, ear: 0.1, tA: 0.0, tC: 0.02 }),
  K(76.0, XC(2) + 1.5, 23.4, { tp: true, hide: true }), K(80.44, XC(2) + 1.5, 23.4, { hide: true }),
  K(80.45, NETS[1][0] + 0.2, NETS[1][1] - 5.6, { tp: true, rot: 0.05, ear: 0.8 }), K(81.0, NETS[1][0] + 0.1, NETS[1][1] - 3.3, { rot: 0.02 }),
  K(81.45, NETS[1][0] + 0.05, NETS[1][1] - 3.05, { rot: 0, tA: 2.6, tC: 0.08, tTip: 0.6, rear: 0.6, nod: -0.25 }), K(83.86, NETS[1][0] + 0.05, NETS[1][1] - 3.05, { rot: 0, tA: 2.65, tC: 0.1, tTip: 0.7, rear: 0.6, nod: -0.25 }),
  // 6: Durst, Tränke
  K(83.87, TROUGH.x + 0.3, TROUGH.z - 4.2, { tp: true, rot: 0.1, nod: 0.25, tA: 0.3, ear: 0.3, earFlat: 0.4 }), K(89.07, TROUGH.x + 0.3, TROUGH.z - 4.2, { rot: 0.1, nod: 0.25, tA: 0.3, ear: 0.3 }),
  K(89.08, TROUGH.x + 0.3, TROUGH.z - 4.6, { tp: true, rot: 0.05, look: 0.2 }), K(91.0, TROUGH.x + 0.2, TROUGH.z - 4.2, { rot: 0 }),
  K(91.4, TROUGH.x + 0.1, TROUGH.z - 3.3, { rot: 0, tA: 0.75, tC: 0.03, nod: 0.25 }), K(93.74, TROUGH.x + 0.1, TROUGH.z - 3.3, { rot: 0, tA: 0.8, tC: 0.03, nod: 0.25, ear: 0.8 }),
  // 7: Winter
  K(93.75, -5, 17, { tp: true, rot: -0.5, shiver: 1, earFlat: 1, ear: 0, nod: 0.15, tA: -0.1, tC: -0.06 }), K(101.69, -5, 17, { rot: -0.5, shiver: 1, earFlat: 1, ear: 0, nod: 0.15, tA: -0.1, tC: -0.06 }),
  K(101.7, -5, 17, { tp: true, hide: true }), K(109.86, -5, 17, { hide: true }),
  K(109.87, -12, -11.2, { tp: true, rot: -PI / 2, ear: 0.9, tA: 1.2, tC: 0.1 }), K(113.27, -12, -11.2, { rot: -PI / 2, ear: 0.9, tA: 1.2, tC: 0.1 }),
  K(113.28, -19.5, -11, { tp: true, rot: -PI / 2, ear: 1, tA: 1.6, tC: 0.12, tTip: 0.6 }), K(116.88, -19.5, -11, { rot: -PI / 2, ear: 1, tA: 1.9, tC: 0.12, tTip: 0.6 }),
  // Abspann: Köpfe zusammen
  K(END_T, -6, -11.4, { tp: true, rot: -PI / 2, ear: 1, tA: 1.1, tC: 0.12, tTip: 0.6, look: 0.1 }), K(DURATION, -6, -11.4, { rot: -PI / 2, ear: 1, tA: 1.4, tC: 0.12, tTip: 0.6, look: -0.1 }),
];
// Elefanten 1–3 (Freunde, erst am Ende)
const P1 = [K(0, -80, -11, { hide: true }), K(114.69, -80, -11, { hide: true }), K(114.7, -40, -10.2, { tp: true, rot: PI / 2 }), K(116.88, -30.5, -10.2, { rot: PI / 2, ear: 0.9 }), K(END_T, -6.6, -8.6, { tp: true, rot: -PI / 2 + 0.45, ear: 1, tA: 0.9, tC: 0.1 }), K(DURATION, -6.6, -8.6, { rot: -PI / 2 + 0.45, ear: 1, tA: 1.2 })];
const P2 = [K(0, -80, -11, { hide: true }), K(114.69, -80, -11, { hide: true }), K(114.7, -45.5, -11.8, { tp: true, rot: PI / 2 }), K(116.88, -36.0, -11.8, { rot: PI / 2, ear: 0.9 }), K(END_T, -6.6, -14.0, { tp: true, rot: -PI / 2 - 0.45, ear: 1, tA: 0.8, tC: 0.1 }), K(DURATION, -6.6, -14.0, { rot: -PI / 2 - 0.45, ear: 1, tA: 1.0 })];
const P3 = [K(0, -80, -11, { hide: true }), K(114.69, -80, -11, { hide: true }), K(114.7, -36.6, -10.9, { tp: true, rot: PI / 2 }), K(116.88, -27.0, -10.9, { rot: PI / 2, ear: 1 }), K(END_T, -9.4, -11.6, { tp: true, rot: -PI / 2 - 0.2, ear: 1, tA: 2.2, tC: 0.12, tTip: 0.6 }), K(DURATION, -9.4, -11.6, { rot: -PI / 2 - 0.2, ear: 1, tA: 2.5, tTip: 0.6 })];

function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['y', 'tA', 'tC', 'tTip', 'ear', 'nod', 'look', 'liftFL', 'rear', 'earFlat', 'shiver', 'spray', 'scrub', 'eat'];
const DEF = { tA: TRUNK_REST.tA, tC: TRUNK_REST.tC, tTip: TRUNK_REST.tTip, ear: 0.4 };
function pathAt(P, t, mem) {
  let i = P.findIndex(k => k.t > t); if (i < 0) i = P.length;
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)];
  const out = { visible: !a.hide, tf: toNew(t) };
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  if (i >= P.length || b.tp || a === b) {
    if (a.rot !== undefined) mem.rot = a.rot;
    NUM.forEach(k => out[k] = val(k, a));
    return { ...out, x: a.x, z: a.z, rot: a.rot ?? mem.rot, amp: 0, walk: 0 };
  }
  const u = U(t, a.t, b.t), su = smooth(u);
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
  let rot = a.rot ?? mem.rot;
  if (d > 0.05 && b.rot === undefined) { const tgt = Math.atan2(dx, dz); rot = lerpAngle(a.rot ?? mem.rot, tgt, clamp01(u * 3)); if (u > 0.34) mem.rot = tgt; }
  else if (b.rot !== undefined) { rot = lerpAngle(a.rot ?? mem.rot, b.rot, su); if (u > 0.99) mem.rot = b.rot; }
  NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su));
  const moving = d > 0.05;
  const amp = moving ? Math.min(1, u * 5, (1 - u) * 5) : 0;
  return { ...out, x: lerp(a.x, b.x, su), z: lerp(a.z, b.z, su), rot, amp, walk: toNew(t) * 4.2 };
}
const MEM = [{ rot: PI }, { rot: 0 }, { rot: 0 }, { rot: 0 }];
export const eleAt = (k, t) => pathAt([P0, P1, P2, P3][k], t, MEM[k]);

// Auto: aus der Garage rückwärts auf die Straße
export function carAt(t) {
  if (t >= 93.75) return { x: -44, z: -12.4, rot: PI / 2 };
  const a = U(t, 62.55, 63.3), b = U(t, 63.3, 64.1);
  if (b <= 0) return { x: GAR.x, z: lerp(GAR.z, -8.2, smooth(a)), rot: 0 };
  const sb = smooth(b);
  return { x: lerp(GAR.x, -7.5, sb), z: lerp(-8.2, -12.3, Math.sin(sb * PI / 2)), rot: lerp(0, PI / 2, sb) };
}

// ---------------- Kamera ----------------
const E0 = 'e0', EH = 'eh';
const HOUSES = [XC(2) - 1.25, 3, 1.5], OURG = [XC(2), 0.5, 20], ALL = [0, 0, 20], MUEL = [PC[0], -0.3, PC[1]], POOLE = [POOL.x0 + 0.6, -0.8, POOL.z0 + 0.6];
const PAD = [PADDLE[0], 0.3, PADDLE[1]], WAL = [WALLOW.x, 0, WALLOW.z], SANDP = [SAND.x, 0.1, SAND.z], LOGP = [LOGT.x, 1.5, LOGT.z];
const GARP = [GAR.x, 1.2, 0.2], GARIN = [GAR.x, 1.1, 0.6], STREET = [-6, 0.5, -11], FLOW = [XC(2) - 1, 0.4, 21.5], PILE = [XC(2) + 1.5, 0.8, 26];
const NETP = k => [NETS[k][0], 3.6, NETS[k][1]], BASK = [SHED.x - 0.5, 2.7, SHED.z], TRAMPP = [TRAMP.x, 1.0, TRAMP.z], TROUGHP = [TROUGH.x, 0.5, TROUGH.z], PIPES = [-8, 0.2, 16];
const STALLC = [(STALL.x0 + STALL.x1) / 2, 2, STALL.zc], STALLIN = [-6, 3.2, STALL.zc], DOOR = [STALL.x0, 2, STALL.zc], WINP = [WIN.x, 4.2, 6.6];
const MAIN = [
  [0.0, WINP, 48, 12, 20, 46], [1.5, EH, 75, 5.4, 6, 44],
  [2.68, OURG, 10, 32, 58, 46], [4.95, E0, 25, 13, 30, 44], [6.0, OURG, 0, 36, 70, 46],
  [8.44, ALL, 0, 62, 56, 46], [9.36, [0, 0.5, 14], 8, 40, 38, 46], [10.18, [11, 1, 13], -30, 16, 30, 44],
  [11.58, [11, 0.7, 27], -110, 15, 26, 44], [12.4, [-22, 0.7, 27], 120, 14, 26, 44],
  [13.51, [-32.6, 1, 22], 70, 16, 24, 44], [14.3, [-12, 1, 35.6], 160, 20, 26, 44], [15.0, [14, 1, 35.6], 200, 20, 26, 44], [15.55, [32.6, 1, 22], -70, 16, 24, 44],
  [16.2, ALL, -8, 64, 62, 46], [17.3, E0, 35, 16, 26, 44], [18.37, ALL, 18, 58, 50, 46],
  [20.36, OURG, -15, 34, 46, 46], [21.2, EH, 210, 6.5, 12, 44],
  [22.72, PAD, 160, 9, 34, 44], [24.45, PAD, 120, 6.5, 22, 44], [25.32, PAD, 150, 5.5, 18, 44, 1],
  [26.35, MUEL, 15, 22, 38, 46], [27.6, [8.8, 0.4, 9.2], 30, 3.2, 14, 44],
  [28.96, MUEL, -20, 19, 45, 46], [30.2, MUEL, 30, 16, 40, 44, 1],
  [30.71, POOLE, 45, 9, 34, 44], [31.6, MUEL, -30, 18, 44, 46], [32.16, [POOL.x1 - 1, -0.6, POOL.z1 - 1], 220, 9, 36, 44],
  [33.83, MUEL, 15, 20, 46, 46], [34.33, [PC[0], -0.5, POOL.z0], 0, 8, 26, 44],
  [35.76, E0, 130, 13, 26, 44], [36.9, [POOL.x0 + 0.2, -0.6, PC[1] + 1.5], 55, 7, 14, 44], [38.94, MUEL, 20, 22, 36, 46],
  [41.16, E0, -30, 11, 24, 44], [42.2, EH, -40, 5.5, 14, 44], [43.92, E0, 30, 9, 34, 44],
  [45.5, WAL, 20, 18, 40, 46], [46.35, WAL, -20, 13, 34, 44], [47.07, [SAND.x - 2.5, 0, SAND.z], 15, 17, 40, 46],
  [48.7, E0, 10, 12, 22, 44], [49.6, E0, -30, 10, 30, 44, 1], [50.71, E0, 30, 9.5, 20, 44], [51.76, EH, -70, 5.8, 10, 44],
  [53.06, LOGP, 20, 9, 22, 44], [54.0, LOGP, -20, 8, 16, 44, 1], [55.46, E0, 15, 11, 18, 44], [56.2, E0, -20, 10, 14, 44, 1], [57.41, LOGP, 25, 14, 26, 46],
  [59.32, FLOW, 200, 9, 30, 44], [60.6, EH, 220, 5.5, 8, 44], [61.67, E0, 160, 12, 24, 44],
  [62.15, GARP, 180, 13, 22, 46], [63.3, STREET, 160, 18, 50, 46], [64.16, GARIN, 180, 5.6, 5, 62], [65.1, GARIN, 195, 4.4, 8, 62, 1],
  [66.42, GARIN, 170, 4.8, 4, 62], [67.9, GARIN, 185, 3.8, 10, 62, 1], [68.78, GARP, 170, 11, 16, 46],
  [70.37, PILE, 30, 12, 30, 44], [71.47, EH, 15, 5.6, 6, 44],
  [73.53, ALL, 5, 56, 56, 46], [76.0, NETP(1), 120, 11, 12, 44], [76.65, NETP(0), 130, 10, 10, 44],
  [77.34, BASK, 170, 9, 22, 44], [78.87, TRAMPP, 200, 8, 30, 44], [79.5, TRAMPP, 150, 7, 22, 44, 1],
  [80.45, E0, 40, 15, 22, 44], [81.0, NETP(1), 100, 8, 8, 44], [82.25, ALL, 10, 60, 60, 46],
  [83.87, E0, 25, 12, 22, 44], [84.9, EH, 15, 5.5, 8, 44],
  [86.6, PIPES, 15, 30, 46, 46], [87.76, [XC(1) - 3.5, 0.3, 12], 30, 12, 24, 44], [88.38, ALL, 0, 52, 58, 46],
  [89.08, TROUGHP, 20, 9, 32, 44], [90.06, TROUGHP, -25, 7, 26, 44, 1], [91.3, E0, 30, 13, 24, 44], [92.4, EH, 20, 5.5, 10, 44],
  [93.75, ALL, 0, 56, 50, 46], [94.6, E0, -40, 13, 22, 44], [95.5, EH, -30, 5.6, 8, 44], [97.55, E0, 20, 11, 18, 44],
  [99.14, STREET, 262, 34, 30, 46], [101.7, STREET, 80, 30, 28, 46],
  [102.5, [STALL.x1 + 3.5, 0.8, -11], 60, 9, 20, 44], [103.61, STALLC, 285, 32, 34, 46], [104.5, STALLC, 250, 30, 30, 46, 1],
  [105.68, STALLC, 75, 32, 30, 46], [106.4, [STALL.x0 + 3, 2.5, STALL.zc], 270, 13, 18, 44], [107.0, STALLC, 100, 30, 32, 46, 1],
  [107.9, STALLC, 290, 33, 36, 46], [108.82, STALLC, 260, 34, 44, 46, 1],
  [109.87, E0, 270, 9.5, 12, 58], [110.6, [-5, 3.4, STALL.zc + 3.3], 105, 5.5, -14, 52], [111.43, DOOR, 272, 14, 12, 46],
  [113.28, [-4, 0, 6], 190, 80, 62, 46], [114.7, [-34, 1.5, -11], 90, 10, 12, 44],
  [END_T, 'h0', 265, 6.5, 6, 44], [119.0, 'h3', 275, 4.6, 5, 44],
];
const VAR = [[0, 1, 0], [40, 0.82, 8], [-35, 1.18, -6], [55, 0.9, 10], [-50, 1.1, -4]];
export function focusPos(f, t) {
  if (f === 'e0' || f === 'eh' || /^h\d$/.test(f)) {
    const k = f[0] === 'h' ? +f[1] : 0, e = eleAt(k, t), s = [1, 0.97, 0.92, 0.68][k];
    if (f === 'e0') return [e.x, (e.y || 0) + 2.0 * s, e.z];
    const hs = 2.4 * s; return [e.x + Math.sin(e.rot) * hs, (e.y || 0) + 2.75 * s, e.z + Math.cos(e.rot) * hs];
  }
  return f;
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * D2R, e = el * D2R, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, Math.max(0.35, base[1] + Math.sin(e) * dist), base[2] + Math.cos(yaw) * h];
}
// Kamera nie in Häusern, Garage-Wänden, Baumkronen, Hecken, Bäumen
const inBox = (p, x0, x1, y0, y1, z0, z1) => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1;
const blocked = (p, tg) => {
  for (let i = 0; i < 6; i++) if (inBox(p, XC(i) - 5.4, XC(i) + 2.9, -1, 9.2, -3.4, 6.5)) return true;
  if (inBox(p, -40, 70, -1, 9, -28, -18.5)) return true;
  if (inBox(p, -3.1, 0.1, -1, 3.0, -3.0, 3.4) && !(tg && Math.abs(tg[0] - GAR.x) < 1 && tg[2] > -3 && tg[2] < 3.5)) return true;
  if (inBox(p, -34.2, 34.2, -1, 2.4, 36, 37.2) || Math.abs(Math.abs(p[0]) - 33.6) < 0.7 && p[2] > 5 && p[2] < 37 && p[1] < 2.4) return true;
  for (const [x, z] of [[-17.5, 30.5], [-6.5, 31], [20, 31], [28.5, 16], [-30, 15]]) if (Math.hypot(p[0] - x, p[2] - z) < 4.3 && p[1] < 9.2) return true;
  if (inBox(p, SHED.x - 1.9, SHED.x + 1.9, -1, 2.6, SHED.z - 1.6, SHED.z + 1.6)) return true;
  return false;
};
export const SHOTS = [];
const follow = f => typeof f === 'string';
const HARD = [...[P0, P1, P2, P3].flatMap(P => P.filter(k => k.tp).map(k => k.t)), 20.36, 41.16, 59.32, 62.15, 70.37, 83.87, 93.75, 101.7, 113.28, END_T];
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;   // erster Schnitt exakt bei 0 (sonst zeigt Bild 0 die letzte Einstellung)
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
for (const p of PLAN) {
  const [, focus, yaw, dist, el, fov = 44, novar = 0] = MAIN[p.mi], k = p.k;
  const v = novar ? [k % 2 ? 14 : 0, k % 2 ? 0.88 : 1, 0] : VAR[k % VAR.length];
  const s = { t0: p.t0, t1: p.t1, focus, yaw: yaw + v[0], dist: dist * v[1], el: Math.max(-12, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) };
  const f0 = focusPos(focus, s.t0);
  let ok = false; const y0 = s.yaw;
  for (const [del, dm] of [[0, 1], [12, 1], [24, 1], [12, 0.8], [30, 1.3]]) {
    for (const cand of [y0, y0 - v[0], y0 + 25, y0 - 25, y0 + 50, y0 - 50, y0 + 90, y0 - 90]) {
      const el = Math.min(80, s.el + del), dd = s.dist * dm;
      if (!blocked(rawPos(f0, cand, el, dd * 1.07), f0) && !blocked(rawPos(f0, cand + s.dir * 7, el, dd * 0.95), f0)) { s.yaw = cand; s.el = el; s.dist = dd; ok = true; break; }
    }
    if (ok) break;
  }
  s.blocked = !ok;
  SHOTS.push(s);
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const f0 = focusPos(s.focus, s.t0), ft = focusPos(s.focus, t);
  const base = follow(s.focus) ? [lerp(f0[0], ft[0], 0.7), lerp(f0[1], ft[1], 0.5), lerp(f0[2], ft[2], 0.7)] : f0;
  const pos = rawPos(base, s.yaw + s.dir * 7 * u, s.el, s.dist * (1.07 - 0.12 * u));
  return { pos, target: follow(s.focus) ? [ft[0], lerp(f0[1], ft[1], 0.5), ft[2]] : ft, fov: s.fov, dist: s.dist };
}

// ---------------- Untertitel ----------------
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
  const env = t < 20.36 ? 'day' : t < 59.32 ? 'hot' : t < 93.75 ? 'day' : t < END_T ? 'winter' : 'warm';
  s.env = env; s.hot = env === 'hot' ? 1 : 0; s.winter = env === 'winter' || env === 'warm' ? 1 : 0; s.warm = env === 'warm' ? 1 : 0;
  s.sunburn = t >= 41.16 && t < 48.7 ? R(t, 41.8, 43.4) : 0;
  // 1: Hecken, Zäune, neuer Zaun
  s.hedgeSeg = HEDGE_T.map(row => row.map(a => R(t, a, a + 0.32)));
  s.fenceBoard = FENCE_T.map(a => u => { const c = toNew(a) + u * 0.75; return smooth(clamp01((s.tf - c) / 0.18)); });
  s.fenceRail = FENCE_T.map(a => R(t, a + 0.05, a + 0.4));
  s.fenceSink = FENCE_T.map(a => R(t, 13.05, 13.45));
  s.postT = t; s.posts = POST_T; s.rails = R(t, 15.25, 16.15);
  s.gapPosts = R(t, 15.3, 15.8);
  // 2: Planschbecken + Pool
  s.paddle = t < 23.35 ? 0 : t < 35.76 ? R(t, 23.35, 23.75) : 0;
  s.squash = R(t, 25.15, 25.4);
  s.splashT = t >= 25.2 && t < 26.35 ? t : -1;
  s.plug = R(t, 29.0, 30.4);
  s.tiles = [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(w => R(t, 31.2 + r * 0.5 + w * 0.1, 31.55 + r * 0.5 + w * 0.1)));
  s.coping = R(t, 33.1, 33.5); s.steps = [0, 1, 2].map(k => R(t, 33.3 + k * 0.1, 33.6 + k * 0.1));
  s.water = R(t, 34.25, 35.35);
  s.sprayT = t >= 35.76 && t < 41.16 ? t : -1;
  // 3: Suhle, Sand, Schlamm, Säule
  s.wPlug = R(t, 46.25, 46.8); s.mud = R(t, 46.8, 47.5); s.sand = R(t, 47.6, 48.4);
  s.mudBlowT = t >= 49.35 && t < 50.6 ? t : -1;
  s.muddy = t < 49.4 ? 0 : t < 93.75 ? R(t, 49.4, 50.5) : 0;
  s.dry = t < 50.7 ? 0 : R(t, 50.9, 52.4);
  s.logs = Array.from({ length: 20 }, (_, i) => R(t, 53.45 + i * 0.085, 53.75 + i * 0.085));
  s.scrub = t >= 55.46 && t < 59.32 ? R(t, 55.6, 55.9) : 0;
  // 4: Blumen, Garage
  s.flowers = Array.from({ length: 9 }, (_, i) => t < 59.32 ? 1 : 1 - R(t, 59.7 + i * 0.22, 59.9 + i * 0.22));
  s.gdoor = t < 62.15 ? 0 : R(t, 62.2, 62.55);
  s.car = carAt(t);
  s.rackUp = Array.from({ length: 16 }, (_, i) => R(t, 64.35 + i * 0.05, 64.7 + i * 0.05));
  s.boards = [0, 1, 2, 3].map(l => R(t, 65.0 + l * 0.28, 65.35 + l * 0.28));
  s.bales = [0, 1, 2].map(l => [0, 1, 2, 3].map(q => R(t, 66.6 + l * 0.6 + q * 0.09, 66.95 + l * 0.6 + q * 0.09)));
  // 5: Parcours
  s.pile = t < 73.6 ? 1 : 1 - R(t, 73.7, 75.6);
  s.nets = [0, 1, 2, 3].map(k => R(t, 76.0 + k * 0.22, 76.55 + k * 0.22));
  s.basket = R(t, 77.4, 77.85);
  s.branches = [0, 1, 2, 3, 4].map(k => R(t, 78.9 + k * 0.16, 79.3 + k * 0.16));
  s.trampBounce = t > 78.9 && t < 80.6 ? Math.sin((toNew(t) - toNew(78.9)) * 14) * Math.exp(-(toNew(t) - toNew(78.9)) * 2.2) : 0;
  s.route = UD(t, 82.3, 82.7, 83.6, 83.86);
  s.netTug = t >= 81.4 && t < 83.87 ? 1 : 0;
  // 6: Leitungen + Trog
  s.pipes = U(t, 86.95, 89.0);
  s.trough = R(t, 89.25, 89.5); s.troughBlocks = U(t, 89.45, 90.4); s.troughWater = R(t, 90.4, 91.1);
  // 7: Winter, Stall
  s.barriers = R(t, 102.15, 102.6);
  s.slab = R(t, 104.15, 105.0);
  s.arches = U(t, 105.9, 107.75);
  s.walls = R(t, 108.05, 108.6);
  s.roof = U(t, 108.75, 109.65);
  s.heat = t < 110.35 ? 0 : R(t, 110.35, 110.9);
  s.inside = 0;
  // Akteure
  s.e = [0, 1, 2, 3].map(k => eleAt(k, t));
  s.cam = camAt(t);
  s.inside = s.cam.pos[0] > STALL.x0 && s.cam.pos[0] < STALL.x1 && Math.abs(s.cam.pos[2] - STALL.zc) < 4.6 && s.roof > 0.99 ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fb8ff', ORA = '#ffb347', F = [540, 440];
  lab(2.75, 5.9, { text: '2.000 m²', sub: 'braucht er', screen: F, scale: 1.25 });
  lab(6.0, 8.4, { text: '350 m²', sub: 'hast du', screen: F, color: RED, scale: 1.25 });
  lab(16.25, 18.3, { text: '6 Gärten', sub: '= 2.100 m²', screen: F, scale: 1.25 });
  lab(20.4, 22.6, { text: 'Hitze!', screen: F, color: ORA, scale: 1.2 });
  lab(25.35, 26.3, { text: 'zu klein!', screen: F, color: RED, scale: 1.1 });
  lab(27.6, 28.9, { text: 'Nachbar Müller', screen: F });
  lab(35.76, 36.85, { text: '60 m²', screen: F, scale: 1.25 });
  lab(36.92, 38.85, { text: '1,20 m', sub: 'tief', screen: F, scale: 1.2 });
  lab(42.2, 43.85, { text: 'Sonnenbrand!', screen: F, color: RED, scale: 1.1 });
  lab(51.9, 53.0, { text: 'Sonnencreme', screen: F, color: ORA });
  lab(60.6, 62.1, { text: '150 kg', sub: 'pro Tag', screen: F, scale: 1.25 });
  lab(71.5, 73.45, { text: 'langweilig …', screen: F, color: BLUE });
  lab(84.9, 86.55, { text: '150 Liter', sub: 'pro Tag', screen: F, scale: 1.25 });
  lab(94.6, 95.45, { text: 'Winter', screen: F, scale: 1.3 });
  lab(95.5, 99.1, { text: 'mind. 15 °C', sub: 'am liebsten 20 °C', screen: F, scale: 1.15 });
  lab(99.15, 101.65, { text: '300+ m²', sub: 'Stall', screen: F, scale: 1.2 });
  lab(102.6, 103.55, { text: 'gesperrt', screen: F, color: RED, scale: 1.15 });
  lab(114.7, 116.85, { text: 'mind. 4', sub: 'Elefanten', screen: F, scale: 1.35 });
  [[18.37, 20.3, 'Elefantenweide'], [38.94, 41.1, 'Elefantenbad'], [57.41, 59.3, 'Scheuersäule'], [68.78, 70.33, 'Heulager'],
   [82.25, 83.84, 'Futterparcours'], [91.3, 93.7, 'Tränke'], [111.43, 113.25, 'Elefantenstall']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.2 }));
  s.labels = Lb;
  // Overlays in Weltkoordinaten
  s.rects = [];
  const rk = UD(t, 6.0, 6.4, 8.2, 8.43); if (rk > 0) s.rects.push({ x0: XC(2) - 5.5, x1: XC(2) + 5.5, z0: 6.3, z1: 35.8, k: rk, col: '#ff6b5e' });
  const rk2 = UD(t, 16.25, 16.6, 18.3, 18.36); if (rk2 > 0) s.rects.push({ x0: -32.6, x1: 32.6, z0: 6.4, z1: 35.6, k: rk2, col: '#ffc531' });
  s.meas = [];
  const mk = (a, b, k) => { if (k > 0) s.meas.push({ a, b, k }); };
  mk([POOL.x0 + 0.2, 0.05, PC[1]], [POOL.x0 + 0.2, -1.3, PC[1]], UD(t, 37.0, 37.3, 38.6, 38.85));
  s.shimmer = t >= 41.16 && t < 45.5 ? UD(t, 41.6, 42.0, 45.1, 45.45) : t >= 20.36 && t < 22.7 ? UD(t, 20.5, 20.9, 22.3, 22.7) * 0.8 : 0;
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.38) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  return s;
}
