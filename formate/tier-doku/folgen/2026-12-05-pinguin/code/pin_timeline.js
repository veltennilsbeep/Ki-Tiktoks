// Tier-Doku #7 – Kaiserpinguin: Timeline (Zeiten = Roh-Voice-over words.json; alle Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 111.94;                // „Folg mir …“
export const DURATION = 115.525;               // ~1,8 s nach „Bewohner!“
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const D2R = Math.PI / 180, PI = Math.PI;
// Layout (muss zu pinguin.js passen)
const XC = i => -27.5 + 11 * i;
const POOL = { x0: 0.6, x1: 10.6, z0: 12, z1: 18, D: 1.3 }, PC = [5.6, 15];
const GAR = { x: -1.5, z: 0.1 }, STALL = { x0: -22, x1: 12, zc: -11 };
const COOL = { x0: -9.6, x1: -3.6, z0: 22, z1: 28 }, CC = [-6.6, 25];
const CANNON = { x: -1.6, z: 19.8 }, FAN = { x: -3.4, z: 18.4 };
const ROOF = { cx: -6.75, half: 4.05, ridge: 8.8, eave: 6.0 };
const STAIR = { x: -6.75, z0: 6.25, step: 0.6, h: 0.52, n: 17 };
const CHUTE = { x: -2.4, y0: 5.75, z0: 6.2, y1: 0.45, z1: 13.8 }, PILE = { x: -2.4, z: 15.4 };
const BUS_Z = -12.6, BUS_STOP = -6;
const IG = { x: 8.25, z: 27.5, R: 7.5 };
const roofY = x => ROOF.ridge - (x - ROOF.cx) * (ROOF.ridge - ROOF.eave) / ROOF.half;

// ---------------- Kaiserpinguin ----------------
// key: [t, x, z, opts]; tp = Teleport an einem Schnitt
const K = (t, x, z, o = {}) => ({ t, x, z, ...o });
const SLOPE = Math.atan2(ROOF.ridge - ROOF.eave, ROOF.half), CHA = Math.atan2(CHUTE.y0 - CHUTE.y1, CHUTE.z1 - CHUTE.z0);
const P0 = [
  // 0: Hitze, Ventilator
  K(0, -4.6, 18.5, { rot: 0.35, beak: 1, flap: 0.3, nod: 0.1 }), K(9.42, -4.6, 18.5, { rot: 0.35, beak: 1, flap: 0.6, nod: 0.05 }),
  // 1: Kühlhaus bauen, dann drinnen
  K(9.43, -2.4, 20.6, { tp: true, rot: -1.0, look: -0.2, beak: 0.6 }), K(18.33, -2.4, 20.6, { rot: -1.0, look: -0.25, beak: 0.4 }),
  K(18.34, -6.6, 25.6, { tp: true, rot: PI, flap: 1, nod: -0.15 }), K(22.2, -6.6, 25.6, { rot: PI, flap: 1, nod: -0.15 }),
  // 2: Schnee
  K(22.21, -4.2, 17.4, { tp: true, rot: 0.25, nod: 0.45 }), K(25.0, -4.2, 17.4, { rot: 0.25, nod: 0.45 }), K(25.6, -4.2, 17.4, { rot: 1.1, nod: 0 }),
  K(28.3, -4.2, 17.4, { rot: 1.1, flap: 1 }), K(30.4, -4.9, 15.9), K(32.9, -4.9, 15.9, { rot: 0.4, flap: 1 }), K(38.07, -4.9, 15.9, { rot: 0.4, flap: 0.6 }),
  // 3: Pool
  K(38.08, 3.0, 11.25, { tp: true, y: 0.1, rot: 0, nod: 0.5 }), K(47.75, 3.0, 11.25, { y: 0.1, rot: 0, nod: 0.5 }),
  K(47.76, 3.0, 11.25, { tp: true, y: 0.1, rot: 0, nod: 0.55, flap: 0.5 }), K(50.86, 3.0, 11.25, { y: 0.1, rot: 0, nod: 0.5, flap: 1 }),
  K(50.87, 4.2, 15.6, { tp: true, y: -0.5, rot: 1.2, slide: 1, flap: 0.4 }), K(53.05, 6.0, 15.0, { y: -0.5, rot: 1.9, slide: 1, flap: 0.4 }),
  // 4: Fisch
  K(53.06, 0.9, -6.7, { tp: true, y: 0.12, rot: PI - 0.3, fish: 1, nod: -0.25 }), K(55.3, 0.9, -6.7, { y: 0.12, rot: PI - 0.3, fish: 1, nod: -0.3 }),
  K(55.4, 0.9, -6.7, { y: 0.12, rot: PI * 0.75, look: -0.3 }), K(66.26, 0.9, -6.7, { y: 0.12, rot: PI * 0.75, look: -0.3 }),
  // 5: Bauchrutschen im Schnee, Treppe/Dach, Rutsche
  K(66.27, -4.0, 13.2, { tp: true, rot: 0.05, slide: 1, flap: 0.3 }), K(68.4, -4.3, 17.6, { rot: 0.05, slide: 1, flap: 0.3 }),
  K(68.42, -4.4, 18.6, { tp: true, rot: -0.6, nod: -0.2 }), K(75.69, -4.4, 18.6, { rot: -0.6, nod: -0.25 }),
  K(75.7, STAIR.x, 6.55, { tp: true, y: 8.84, rot: PI, flap: 1 }), K(75.95, STAIR.x, 6.0, { y: 8.82, rot: PI, flap: 1 }),
  K(76.1, ROOF.cx + 0.05, 5.5, { y: roofY(ROOF.cx + 0.05) + 0.05, rot: PI / 2, slide: 1, pitch: SLOPE }), K(76.75, -2.85, 5.5, { y: roofY(-2.85) + 0.05, rot: PI / 2, slide: 1, pitch: SLOPE }),
  K(76.95, CHUTE.x, 6.35, { y: CHUTE.y0 + 0.06, rot: 0, slide: 1, pitch: CHA }), K(77.55, CHUTE.x, 13.6, { y: CHUTE.y1 + 0.06, rot: 0, slide: 1, pitch: CHA }),
  K(77.8, PILE.x, 15.0, { y: 0.35, rot: 0, slide: 1, flap: 1 }), K(78.53, PILE.x, 15.1, { y: 0.35, rot: 0, slide: 1, flap: 0.6 }),
  // 6: allein, Bus
  K(78.54, -4.4, 18.2, { tp: true, rot: 0.3, nod: 0.45 }), K(84.42, -4.4, 18.2, { rot: 0.3, nod: 0.4 }),
  K(84.43, -9.0, -8.4, { tp: true, rot: PI * 0.85, flap: 0.5 }), K(87.9, -9.0, -8.4, { rot: PI * 0.85, flap: 0.5 }),
  K(87.92, -5.2, -9.6, { tp: true, rot: PI * 0.1, flap: 0.3 }), K(106.36, -5.2, -9.6, { rot: PI * 0.1, flap: 0.3 }),
  // 7: Kuscheln (Mitte), Abspann
  K(106.37, IG.x, IG.z, { tp: true, rot: 0.1, nod: -0.1, beak: 0.6 }), K(111.88, IG.x, IG.z, { rot: 0.1, nod: -0.1, beak: 0.8 }),
  K(END_T, IG.x + 2.95, IG.z, { tp: true, rot: PI / 2, nod: 0.05, flap: 0.5 }), K(DURATION, IG.x + 2.95, IG.z, { rot: PI / 2 + 0.05, nod: -0.1, look: 0.15, flap: 0.8 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['y', 'beak', 'flap', 'nod', 'look', 'slide', 'pitch', 'fish'];
function pathAt(P, t, mem) {
  let i = P.findIndex(k => k.t > t); if (i < 0) i = P.length;
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)];
  const out = { visible: !a.hide, tf: toNew(t) };
  const val = (k, o) => o[k] ?? 0;
  if (i >= P.length || b.tp || a === b) {
    if (a.rot !== undefined) mem.rot = a.rot;
    NUM.forEach(k => out[k] = val(k, a));
    return { ...out, x: a.x, z: a.z, rot: a.rot ?? mem.rot, amp: 0, walk: 0 };
  }
  const u = U(t, a.t, b.t), su = smooth(u);
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
  let rot = a.rot ?? mem.rot;
  const sliding = (a.slide || 0) > 0.5;
  if (d > 0.05 && b.rot === undefined) { const tgt = Math.atan2(dx, dz); rot = lerpAngle(a.rot ?? mem.rot, tgt, clamp01(u * 3)); if (u > 0.34) mem.rot = tgt; }
  else if (b.rot !== undefined) { rot = lerpAngle(a.rot ?? mem.rot, b.rot, sliding ? clamp01(u * 4) : su); if (u > 0.99) mem.rot = b.rot; }
  NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su));
  const lin = sliding ? u : su;
  const amp = d > 0.05 && !sliding ? Math.min(1, u * 5, (1 - u) * 5) : 0;
  return { ...out, x: lerp(a.x, b.x, lin), z: lerp(a.z, b.z, lin), y: lerp(val('y', a), val('y', b), lin), rot, amp, walk: toNew(t) * 9 };
}
const MEM = { rot: 0 };
export const penAt = t => pathAt(P0, t, MEM);

// ---------------- Kolonie (49) ----------------
const COL = [];
{ let k = 0; for (let r = 0; r < 3; r++) for (let c = 0; c < 17 && k < 49; c++, k++) COL.push([-14 + c * 1.1 + (r % 2) * 0.55, -8.6 - r * 0.85]); }
const HUD = [];
{ // dichter Kuschelhaufen um (-5, -11), Mitte frei für den Haupt-Pinguin
  const pts = []; for (let q = -6; q <= 6; q++) for (let p = -6; p <= 6; p++) { const x = p * 0.58 + (q % 2) * 0.29, z = q * 0.5; if (Math.hypot(x, z) > 0.4) pts.push([x, z]); }
  pts.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); for (let k = 0; k < 49; k++) HUD.push([IG.x + pts[k][0], IG.z + pts[k][1]]); }
const EXIT0 = 85.55;
export function colonyAt(k, t) {
  const seed = (k * 0.618) % 1;
  if (t < EXIT0) return { visible: false };
  if (t >= 106.37) { const [x, z] = HUD[k]; return { visible: true, x, z, rot: Math.atan2(IG.x - x, IG.z - z) + 0.4 * (seed - 0.5), rock: Math.sin(toNew(t) * 3 + k) * 0.05 }; }
  const te = EXIT0 + k * 0.045, door = [busAt(Math.min(t, 87.85)).x + 3.9, -10.9];
  const [tx, tz] = COL[k];
  if (t < te) return { visible: false };
  const dTot = Math.hypot(tx - door[0], tz - door[1]), dur = 1.2 + dTot / 5.5;
  const u = clamp01((toNew(t) - toNew(te)) / dur);
  const x = lerp(door[0], tx, smooth(u)), z = lerp(door[1], tz, smooth(u));
  const walking = u < 1;
  return { visible: true, x, z, rot: walking ? Math.atan2(tx - door[0], tz - door[1]) : PI + (seed - 0.5) * 0.8, rock: walking ? Math.sin(toNew(t) * 12 + k) * 0.18 : Math.sin(toNew(t) * 2 + k) * 0.03 };
}

// Auto: aus der Garage rückwärts auf die Straße, dann weg
export function carAt(t) {
  if (t < 55.9) return { x: GAR.x, z: GAR.z, rot: 0 };
  const a = U(t, 55.95, 56.75), b = U(t, 56.75, 57.5), c = U(t, 57.6, 59.6);
  if (b <= 0) return { x: GAR.x, z: lerp(GAR.z, -8.2, smooth(a)), rot: 0 };
  if (c <= 0) { const sb = smooth(b); return { x: lerp(GAR.x, -7.5, sb), z: lerp(-8.2, -12.3, Math.sin(sb * PI / 2)), rot: lerp(0, PI / 2, sb) }; }
  return { x: lerp(-7.5, 75, c * c), z: -12.3, rot: PI / 2 };
}
export function busAt(t) {
  if (t < 84.0) return { x: -90, z: BUS_Z, v: 0 };
  if (t < 87.9) { const u = U(t, 84.0, 85.45); return { x: lerp(-70, BUS_STOP, 1 - (1 - u) * (1 - u)), z: BUS_Z, v: 1 - u }; }
  const u = U(t, 87.9, 89.6); return { x: lerp(BUS_STOP, 80, u * u), z: BUS_Z, v: u };
}

// ---------------- Kamera ----------------
const P = 'p', PH = 'ph';
const OURG = [XC(2), 0.5, 20], ALL = [0, 0, 20], POOLC = [PC[0], -0.4, PC[1]], SH = [PC[0], -2.5, PC[1]];
const COOLC = [CC[0], 1.4, CC[1]], COOLIN = [CC[0], 0.75, 25.6], CAN = [CANNON.x, 1.2, CANNON.z];
const GARP = [GAR.x, 1.2, 0.2], GARIN = [GAR.x, 1.2, 1.4], STREET = [-6, 0.5, -11], HOUSE = [ROOF.cx + 1, 5, 7];
const STAIRC = [STAIR.x, 3.5, 11], CHUTEC = [CHUTE.x, 2.6, 10.5], PILEC = [PILE.x, 0.4, PILE.z];
const STALLC = [(STALL.x0 + STALL.x1) / 2, 2, STALL.zc], HUDC = [IG.x, 0.6, IG.z], IGC = [IG.x, 2.5, IG.z], IGTOP = [IG.x, 7.0, IG.z];
// [t, focus, yaw°, dist, elev°, fov, novar]
const MAIN = [
  [0.0, PH, 25, 2.4, 10, 44], [1.0, P, 35, 4.6, 18, 44],
  [1.99, OURG, 40, 26, 52, 46], [3.0, PH, -30, 2.4, 8, 44], [4.33, OURG, 35, 20, 40, 46],
  [5.63, P, -60, 4.2, 22, 44], [6.65, [FAN.x - 0.4, 0.8, FAN.z], -40, 3.0, 16, 44], [7.82, P, -60, 3.4, 10, 44, 1],
  [9.43, COOLC, 200, 13, 34, 46], [10.2, COOLC, 160, 11, 40, 46], [11.13, [COOL.x0, 1.2, COOL.z0], 35, 6.5, 20, 44], [11.84, COOLC, 190, 14, 36, 46],
  [13.17, [COOL.x1, 1.4, 25], 70, 6.5, 22, 44], [13.93, COOLC, 215, 13, 30, 46], [15.3, COOLC, 165, 12, 44, 46], [16.38, [CC[0], 3.3, CC[1] - 0.6], 200, 7, 40, 44],
  [17.04, COOLC, 185, 14, 38, 46], [18.34, COOLIN, 180, 2.0, 10, 62], [19.3, COOLIN, 170, 1.7, 14, 62, 1], [20.34, COOLC, 205, 15, 34, 46],
  [22.22, P, 10, 4.2, 30, 44], [23.13, [-4.2, 0.2, 17.6], 15, 2.6, 40, 44], [25.22, CAN, -40, 5.5, 18, 44], [26.0, CAN, 30, 5.0, 20, 44, 1],
  [26.98, OURG, 40, 24, 46, 46], [28.0, P, 20, 3.8, 22, 44], [28.97, [2, 0.5, 20], 20, 30, 50, 46], [30.78, ALL, 0, 52, 52, 46], [31.8, ALL, 10, 60, 60, 46, 1],
  [32.95, [-9.6, 1.5, 10.5], 30, 7, 22, 44], [34.3, [XC(1) + 1, 0.4, 17], 70, 4, 16, 44], [35.18, [XC(4) - 1, 0.4, 15], 20, 4.5, 26, 44], [36.2, ALL, -5, 58, 56, 46],
  [38.08, P, 20, 3.2, 20, 44], [39.28, PH, -20, 2.4, 10, 44], [40.2, POOLC, 15, 12, 40, 46],
  [41.17, POOLC, 25, 10, 32, 46], [43.2, POOLC, 10, 13, 52, 46], [44.21, POOLC, -15, 11, 60, 46, 1],
  [44.86, SH, 20, 9, 66, 44], [45.57, SH, 100, 8, 62, 44], [46.24, SH, 200, 8.5, 66, 44, 1], [47.0, POOLC, 30, 14, 50, 46],
  [47.76, POOLC, -10, 13, 44, 46], [48.7, POOLC, 30, 11, 40, 44, 1], [49.45, [7.7, -0.2, 16.6], 40, 6, 32, 44], [50.87, P, 35, 4, 30, 44], [51.94, POOLC, 15, 16, 46, 46],
  [53.06, PH, 175, 2.3, 8, 44], [54.0, P, 160, 3.6, 16, 44, 1],
  [55.4, GARP, 180, 11, 18, 46], [56.06, [-4, 0.5, -8], 165, 15, 34, 46], [57.69, GARIN, 180, 5.4, 10, 60], [58.9, GARIN, 195, 4.6, 12, 60, 1],
  [59.9, GARIN, 168, 4.9, 6, 60], [60.48, GARIN, 185, 4.2, 14, 60, 1], [61.39, GARIN, 175, 4.4, 8, 60, 1], [62.83, STREET, 270, 22, 28, 46], [64.0, STREET, 95, 22, 30, 46, 1],
  [64.75, GARP, 175, 10, 16, 46],
  [66.27, P, 15, 4, 22, 44], [67.3, P, -25, 3.4, 18, 44, 1], [68.42, HOUSE, 20, 20, 30, 46],
  [70.07, STAIRC, 60, 13, 24, 46], [70.9, STAIRC, 20, 14, 30, 46, 1], [72.21, HOUSE, 35, 17, 40, 46], [72.95, HOUSE, -10, 16, 34, 46, 1],
  [73.68, CHUTEC, 60, 10, 22, 46], [74.64, PILEC, 30, 6, 26, 44],
  [75.7, P, 10, 8, 16, 46], [76.1, P, 20, 9, 12, 46], [76.95, P, 70, 7, 12, 46], [77.8, PILEC, 20, 5.5, 30, 44, 1],
  [77.38, HOUSE, 30, 22, 34, 46],
  [78.54, P, 20, 5, 24, 44], [79.6, PH, 10, 2.5, 8, 44], [80.55, OURG, 35, 30, 54, 46], [82.0, P, -30, 6, 30, 44, 1], [82.83, PH, 15, 2.4, 8, 44],
  [84.43, STREET, 75, 24, 26, 46], [85.4, [-3, 1, -11], 160, 7, 14, 46], [86.38, [-1.1, 2.05, -13.1], 90, 5, 4, 44], [87.4, STREET, 100, 22, 30, 46],
  [87.92, STREET, 285, 18, 34, 46], [89.9, COOLC, 200, 12, 30, 46],
  [91.16, IGC, 150, 30, 50, 46], [92.88, IGC, 120, 26, 44, 46, 1], [93.88, [11, 0.6, 27], 70, 9, 22, 44], [94.75, IGC, 200, 32, 56, 46],
  [96.08, IGC, 140, 22, 34, 46], [96.9, [IG.x + 4, 0.6, IG.z - 6], 160, 7, 20, 44], [97.46, IGC, 110, 20, 30, 46, 1],
  [98.36, IGC, 150, 22, 38, 46], [99.29, IGC, 210, 23, 40, 46], [100.19, IGC, 120, 24, 44, 46, 1],
  [101.51, IGC, 160, 30, 34, 46], [102.53, IGTOP, 150, 10, 30, 46], [103.5, IGTOP, 190, 9, 20, 46, 1],
  [104.63, IGC, 135, 30, 40, 46], [105.5, [IG.x + 9.5, 1.0, IG.z], 90, 7, 10, 46],
  [106.37, HUDC, 90, 5.6, 26, 56], [107.48, HUDC, 60, 5, 24, 56, 1], [108.78, HUDC, 20, 4.5, 50, 56], [109.88, HUDC, 100, 5.2, 34, 56],
  [END_T, 'pe', 90, 2.6, 6, 44], [113.28, 'pe', 112, 2.2, 4, 44], [114.48, 'pe', 70, 2.4, 8, 44],
];
const VAR = [[0, 1, 0], [40, 0.82, 8], [-35, 1.18, -6], [55, 0.9, 10], [-50, 1.1, -4]];
export function focusPos(f, t) {
  if (f === 'pe') { const e = penAt(t); return [e.x + Math.sin(e.rot) * 0.15, 1.35, e.z + Math.cos(e.rot) * 0.15]; }
  if (f === P || f === PH) {
    const e = penAt(t), y = e.y || 0;
    if (f === P) return [e.x, y + 0.6, e.z];
    return [e.x + Math.sin(e.rot) * 0.15, y + 0.95 - (e.slide || 0) * 0.5, e.z + Math.cos(e.rot) * 0.15];
  }
  return f;
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * D2R, e = el * D2R, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, Math.max(0.25, base[1] + Math.sin(e) * dist), base[2] + Math.cos(yaw) * h];
}
const inBox = (p, x0, x1, y0, y1, z0, z1) => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1;
const blocked = (p, tg) => {
  for (let i = 0; i < 6; i++) if (inBox(p, XC(i) - 5.4, XC(i) + 2.9, -1, 9.2, -3.4, 6.5)) return true;
  if (inBox(p, -40, 70, -1, 9, -28, -18.5)) return true;
  if (inBox(p, -3.1, 0.1, -1, 3.0, -3.0, 3.4) && !(tg && Math.abs(tg[0] - GAR.x) < 1 && tg[2] > -3 && tg[2] < 3.5)) return true;
  const inCool = tg && tg[0] > COOL.x0 && tg[0] < COOL.x1 && tg[2] > COOL.z0 && tg[2] < COOL.z1;
  if (!inCool && inBox(p, COOL.x0 - 0.3, COOL.x1 + 0.3, -1, 4.2, COOL.z0 - 0.3, COOL.z1 + 0.3)) return true;
  for (const [x, z] of [[-17.5, 30.5], [-6.5, 31], [20, 31], [28.5, 16], [-30, 15]]) if (Math.hypot(p[0] - x, p[2] - z) < 4.3 && p[1] < 9.2) return true;
  if (Math.abs(p[0]) > 0.3 && HEDGE_HIT(p)) return true;
  return false;
};
const HEDGE_HIT = p => [-22, -11, 0, 11, 22].some(x => Math.abs(p[0] - x) < 0.7 && p[2] > 5.5 && p[2] < 36 && p[1] < 2.3);
export const SHOTS = [];
const follow = f => typeof f === 'string';
const HARD = [...P0.filter(k => k.tp).map(k => k.t), 22.22, 38.08, 53.06, 66.27, 78.54, 87.92, 106.37, END_T];
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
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

export const SNOW_T = [[27.2, 28.4], [29.3, 30.4], [31.1, 31.9], [31.7, 32.6]];   // Garten 2 | 3 | 1+4 | 0+5
export function stateAt(t, s, words) {
  s.time = t; s.tf = toNew(t);
  s.hot = t < 22.22 ? 1 : 0;
  // 0: Ventilator
  s.fan = R(t, 6.6, 6.95); s.fanSpin = t > 7.0 && t < 22.22 ? 1 : 0;
  s.fanHeat = t >= 7.82 && t < 9.43 ? UD(t, 7.9, 8.2, 9.1, 9.4) : 0;
  s.sweat = t < 9.43 ? 1 : t < 18.34 ? 0.6 : 0;
  // 1: Kühlhaus
  s.cSlab = R(t, 10.25, 10.85);
  s.cPosts = U(t, 11.45, 12.75);
  s.cBeams = R(t, 12.6, 13.05);
  s.cPanels = U(t, 13.5, 15.15);
  s.cRoof = R(t, 15.8, 16.6);
  s.cAggs = [0, 1, 2].map(k => R(t, 16.72 + k * 0.32, 17.0 + k * 0.32));
  s.aggSpin = t > 17.9 ? 1 : 0;
  // 2: Schneekanone + Schnee
  s.cnBase = R(t, 25.3, 25.65); s.cnMast = R(t, 25.65, 26.05); s.cnHead = R(t, 26.05, 26.5);
  s.cnSpray = t >= 27.1 ? 1 : 0;
  s.cnYaw = t < 28.9 ? lerp(0.9, 0.2, R(t, 27.0, 27.4)) : t < 30.7 ? lerp(0.2, 1.75, R(t, 28.95, 29.4)) : 1.75 + Math.sin(toNew(t) * 0.9) * 1.6 * R(t, 30.8, 31.3);
  const sn = SNOW_T.map(([a, b]) => R(t, a, b));
  s.snow = [sn[3], sn[2], sn[0], sn[1], sn[2], sn[3]];
  s.sleds = [R(t, 34.4, 34.75), R(t, 34.75, 35.1)];
  s.sledRun = U(t, 35.3, 38.0);
  // 3: Polarbecken
  s.drain = R(t, 43.4, 44.6);
  s.lid = R(t, 44.62, 44.95);
  s.rings = Array.from({ length: 10 }, (_, k) => R(t, 44.95 + k * 0.22, 45.35 + k * 0.22));
  s.iceWater = R(t, 48.0, 49.3);
  s.floes = Array.from({ length: 6 }, (_, k) => R(t, 49.7 + k * 0.16, 50.05 + k * 0.16));
  // 4: Fischlager
  s.gdoor = R(t, 55.45, 55.9);
  s.car = carAt(t);
  s.frz = Array.from({ length: 24 }, (_, i) => R(t, 57.95 + i * 0.12, 58.25 + i * 0.12));
  s.stink = t >= 62.83 && t < 66.27 ? UD(t, 62.9, 63.3, 65.9, 66.26) : t >= 64.75 && t < 66.27 ? 0.5 : 0;
  // 5: Rutsche
  s.steps = Array.from({ length: 17 }, (_, k) => R(t, 70.25 + k * 0.1, 70.55 + k * 0.1));
  s.roofIce = R(t, 72.5, 73.35);
  s.icicles = Array.from({ length: 12 }, (_, k) => R(t, 72.9 + k * 0.05, 73.15 + k * 0.05));
  s.chute = U(t, 73.0, 73.7);
  s.chuteP = R(t, 72.85, 73.2);
  s.pile = R(t, 74.05, 74.65);
  s.puffT = t >= 77.75 && t < 78.54 ? t : -1;
  // 6: Bus + Kolonie
  s.bus = busAt(t);
  s.col = Array.from({ length: 49 }, (_, k) => colonyAt(k, t));
  // 7: Eishalle
  s.barriers = 0; s.arches = 0; s.walls = 0; s.roof = 0; s.ice = 0;
  // 7: Riesen-Iglu
  s.circle = UD(t, 92.9, 93.3, 95.6, 96.0);
  s.fenceBoard = u => { const c = toNew(93.95) + u * 0.6; return smooth(clamp01((s.tf - c) / 0.16)); };
  s.fenceSink = R(t, 94.9, 95.4);
  s.igluRing = r => r === 0 ? U(t, 96.3, 97.95) : U(t, 98.35 + (r - 1) * 0.255, 98.35 + (r - 1) * 0.255 + 0.42);
  s.tunnel = R(t, 97.6, 98.0);
  s.crane = R(t, 101.5, 101.95); s.jib = R(t, 101.9, 102.3);
  s.capDrop = U(t, 102.45, 104.0); s.cable = t >= 101.95 && t < 104.35 ? 1 : 0;
  s.warm = t >= 106.37 && t < END_T ? UD(t, 108.88, 109.48, 111.48, 111.88) : 0;
  // Akteure, Kamera
  s.p = penAt(t);
  s.cam = camAt(t);
  s.inside = (Math.hypot(s.cam.pos[0] - IG.x, s.cam.pos[2] - IG.z) < IG.R - 0.6 && s.cam.pos[1] < 6 && t > 104.0) ||
    (s.cam.pos[0] > COOL.x0 && s.cam.pos[0] < COOL.x1 && s.cam.pos[2] > COOL.z0 && s.cam.pos[2] < COOL.z1 && s.cRoof > 0.99) ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', ORA = '#ffb347', GRN = '#a6e06a', F = [540, 440];
  lab(2.6, 3.95, { text: '−40 °C', sub: 'seine Heimat', screen: F, color: BLUE, scale: 1.3 });
  lab(4.33, 5.6, { text: '+30 °C', sub: 'dein Garten', screen: F, color: RED, scale: 1.3 });
  lab(7.85, 9.38, { text: 'warme Luft', screen: F, color: ORA, scale: 1.15 });
  lab(18.4, 20.3, { text: '−20 °C', sub: 'drinnen', screen: F, color: BLUE, scale: 1.3 });
  lab(24.3, 25.15, { text: 'Rasen?', screen: F, color: RED, scale: 1.15 });
  lab(32.95, 34.25, { text: 'im Juli', screen: F, color: ORA, scale: 1.3 });
  lab(39.75, 41.1, { text: '500 m', sub: 'taucht er', screen: F, scale: 1.3 });
  lab(42.25, 43.15, { text: '1,30 m', sub: 'Müllers Pool', screen: F, color: RED, scale: 1.2 });
  lab(46.25, 47.7, { text: '−7 m', sub: 'und tiefer', screen: F, scale: 1.2 });
  lab(54.25, 55.35, { text: '2 kg', sub: 'Fisch pro Tag', screen: F, scale: 1.25 });
  lab(61.39, 62.8, { text: '500 kg', sub: 'Hering', screen: F, scale: 1.3 });
  lab(63.25, 64.7, { text: 'Fischgeruch', screen: F, color: GRN, scale: 1.1 });
  lab(76.15, 77.35, { text: '40× am Tag', screen: F, scale: 1.2 });
  lab(81.0, 82.75, { text: 'Kolonie', sub: 'tausende Tiere', screen: F, scale: 1.2 });
  lab(83.3, 84.4, { text: '+49', screen: F, scale: 1.5 });
  lab(88.25, 89.8, { text: '50 Pinguine', screen: F, scale: 1.2 });
  lab(90.05, 90.95, { text: 'zu klein!', screen: F, color: RED, scale: 1.15 });
  lab(93.3, 95.5, { text: '15 m', sub: 'Durchmesser', screen: F, scale: 1.3 });
  lab(97.5, 98.3, { text: 'Ring 1', screen: F, scale: 1.1 });
  lab(100.2, 101.4, { text: '11 Ringe', screen: F, scale: 1.2 });
  lab(109.78, 111.83, { text: '37 °C', sub: 'in der Mitte', screen: F, color: ORA, scale: 1.4 });
  [[20.34, 22.18, 'Pinguin-Kühlhaus'], [36.2, 38.04, 'Schneelandschaft'], [51.94, 53.02, 'Polarbecken'], [64.75, 66.22, 'Fischlager'],
   [77.38, 78.5, 'Bauchrutsche'], [104.63, 106.3, 'Riesen-Iglu']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.2 }));
  s.labels = Lb;
  s.meas = [];
  const mk = (a, b, k) => { if (k > 0) s.meas.push({ a, b, k }); };
  mk([POOL.x0 + 0.25, 0.05, PC[1] + 1.5], [POOL.x0 + 0.25, -1.3, PC[1] + 1.5], UD(t, 41.4, 41.7, 42.95, 43.15));
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.38) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  return s;
}
