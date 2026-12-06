// Tier-Doku #8 – Katze: Timeline (Zeiten = Roh-Voice-over words.json; alle Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 104.42;                 // „Folg mir …“
export const DURATION = 106.162 + 0.27;      // Video endet ~0,27 s nach „Bewohner!“
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI, D2R = PI / 180;
// Layout (muss zu katze.js passen)
const SOFA = { x0: -3.42, x1: -2.55, z0: 0.65, z1: 2.15, seat: 0.42 };
const KB = { x: 1.1, z: 2.15 }, FOOD = { x: 2.55, z: 0.45 }, WATER = { x: 2.9, z: 0.45 };
const KLO0 = { x: 2.75, z: 1.1 }, KLO1 = { x: -3.05, z: 2.62 }, KLO2 = { x: 3.08, z: 2.62 };
const FOUNT = { x: 2.55, z: -0.75 }, FUM = { x0: 1.75, x1: 3.15 };
const BAL = { x0: -0.5, x1: 2.5, z0: -3.15, z1: -4.65, par: 0.95 };
const BED = { x: 1.1, z: 1.1 }, KARTON = { x: 0.35, z: 1.05 };
const BRIDGE = { x: -3.36, z0: -2.5, z1: 0.2, y: 2.26 };
const CURT = { x: -2.12, z: -2.9 };
export const NIGHT = [48.26, 54.9];

// ---------------- Katze ----------------
const K = (t, x, z, o = {}) => ({ t, x, z, ...o });
const bridgeY = z => BRIDGE.y + 0.013 - Math.sin(clamp01((z - BRIDGE.z0) / (BRIDGE.z1 - BRIDGE.z0)) * PI) * 0.07;
const C0 = [
  // 0: Transportbox -> raus
  K(0, 0.5, 0.5, { rot: 0, head: 0.1, tailUp: 0.0, tailWrap: 0.9 }), K(0.3, 0.5, 0.5, { rot: 0, head: 0.05, tailUp: 0.0, tailWrap: 0.9 }), K(1.2, 0.5, 0.97, { rot: 0, tailUp: 0.0, tailWrap: 0.3 }), K(1.6, 0.5, 1.15, { rot: 0, tailUp: 0.4 }),
  // 1: hängt an der Gardine
  K(1.66, CURT.x, -2.95, { tp: true, y: 1.5, rot: PI, hang: 1, head: 0.3, tailUp: 0 }), K(4.75, CURT.x, -2.95, { y: 1.56, rot: PI, hang: 1, head: 0.35, tailUp: 0 }),
  // 2: sitzt unten, schaut den Brettern zu
  K(4.76, -2.35, -2.05, { tp: true, rot: PI - 0.5, sit: 1, head: -0.55, look: 0 }), K(9.0, -2.35, -2.05, { rot: PI - 0.5, sit: 1, head: -0.7, look: 0.2 }),
  K(11.1, -2.35, -2.05, { rot: PI - 0.5, sit: 1, head: -0.75, look: 0.6 }),
  K(11.16, -2.6, -1.0, { tp: true, rot: -PI / 2 - 0.4, sit: 1, head: -0.9, look: 0 }), K(14.09, -2.6, -1.0, { rot: -PI / 2 - 0.4, sit: 1, head: -0.9, look: -0.2 }),
  // ... läuft über die Brücke
  K(14.1, BRIDGE.x, -1.45, { tp: true, y: bridgeY(-1.45), rot: 0, tailUp: 1 }), K(15.84, BRIDGE.x, -0.3, { y: bridgeY(-0.3), rot: 0, tailUp: 1 }),
  // 3: kratzt am Sofa
  K(15.85, -2.95, 0.44, { tp: true, rot: 0, up: 1, scratch: 1, earsBack: 0.3 }), K(20.6, -2.95, 0.44, { rot: 0, up: 1, scratch: 1, earsBack: 0.3 }),
  // 4: Kratzbaum – schaut zu, dann oben drauf
  K(20.62, 0.15, 1.55, { tp: true, rot: 1.0, sit: 1, head: -0.3 }), K(26.0, 0.15, 1.55, { rot: 1.0, sit: 1, head: -0.6 }), K(27.2, 0.15, 1.55, { rot: 1.0, sit: 1, head: -0.75 }),
  K(27.24, KB.x - 0.05, KB.z, { tp: true, y: 1.885, rot: -0.6, lie: 1, head: 0.1, look: -0.3, tailUp: 0.2 }), K(28.57, KB.x - 0.05, KB.z, { y: 1.885, rot: -0.6, lie: 1, head: 0.1, look: -0.3 }),
  // 5: kratzt trotzdem am Sofa, das dann eingewickelt wird
  K(28.58, -2.95, 0.44, { tp: true, rot: 0, up: 1, scratch: 1 }), K(32.49, -2.95, 0.44, { rot: 0, up: 1, scratch: 1 }),
  // 6: Wassernapf, dann Brunnen
  K(32.5, 2.9, 0.15, { tp: true, rot: 0, head: 0.55 }), K(33.8, 2.9, 0.15, { rot: 0, head: 0.6 }), K(34.6, 2.9, 0.15, { rot: 0, head: 0, look: -0.9, sit: 1 }),
  K(38.6, 2.9, 0.15, { rot: 0, sit: 1, look: -0.8 }),
  K(38.7, 2.9, 0.12, { tp: true, rot: 0, crouch: 1, head: 0.45, paw: 1 }), K(40.86, 2.9, 0.12, { rot: 0, crouch: 1, head: 0.45, paw: 1 }),
  K(40.87, 1.95, -0.62, { tp: true, rot: PI / 2 + 0.4, sit: 1, head: -0.1 }), K(46.76, 1.95, -0.62, { rot: PI / 2 + 0.3, sit: 1, head: 0 }),
  K(46.77, FOUNT.x, FOUNT.z + 0.36, { tp: true, rot: PI, head: 0.75, crouch: 0.6 }), K(48.25, FOUNT.x, FOUNT.z + 0.36, { rot: PI, head: 0.75, crouch: 0.6 }),
  // 7: Nacht – rast, jagt Füße
  K(48.26, 2.15, 0.3, { tp: true, rot: -PI / 2, run: 1, tailUp: 0.8 }), K(50.18, -1.7, 0.3, { rot: -PI / 2, run: 1, tailUp: 0.8 }),
  K(50.19, -2.15, 1.82, { tp: true, rot: -PI / 2, crouch: 1, head: -0.1, earsBack: 0.4 }), K(50.55, -2.15, 1.82, { rot: -PI / 2, crouch: 1, earsBack: 0.4 }),
  K(51.0, -2.62, 1.82, { y: 0.47, rot: -PI / 2, up: 0.5, earsBack: 0.4 }), K(51.35, -2.62, 1.82, { y: 0.47, rot: -PI / 2, crouch: 1, earsBack: 0.3 }),
  K(51.36, -2.62, 1.75, { tp: true, y: 0.47, rot: -PI / 2 + 0.3, crouch: 1, head: 0.1, earsBack: 0.3 }), K(54.89, -2.62, 1.75, { y: 0.47, rot: -PI / 2 + 0.3, crouch: 1, head: 0.15 }),
  // 8: Fummelbrett
  K(54.9, 2.45, -2.25, { tp: true, rot: PI, sit: 1, head: -0.3 }), K(59.9, 2.45, -2.25, { rot: PI, sit: 1, head: -0.35 }),
  K(60.0, FUM.x0 + 0.2, -2.72, { tp: true, rot: PI, sit: 1, paw: 1, head: -0.25 }), K(63.19, FUM.x0 + 0.2, -2.72, { rot: PI, sit: 1, paw: 1, head: -0.25 }),
  // 9: Fensterbank, Vögel
  K(63.2, -1.55, -2.88, { tp: true, y: 0.85, rot: PI, sit: 1, head: -0.15, tailUp: 0.1 }), K(66.12, -1.55, -2.88, { y: 0.85, rot: PI, sit: 1, head: -0.2, look: 0.2 }),
  K(66.13, -2.25, -2.5, { tp: true, rot: PI - 0.4, sit: 1, head: -0.6 }), K(69.02, -2.25, -2.5, { rot: PI - 0.4, sit: 1, head: -0.6 }),
  K(69.03, 0.5, -2.2, { tp: true, rot: PI, sit: 1, head: -0.2 }), K(75.36, 0.5, -2.2, { rot: PI, sit: 1, head: -0.25 }),
  K(75.37, 1.0, -4.38, { tp: true, y: BAL.par - 0.1, rot: PI, lie: 1, head: -0.1, look: 0.4 }), K(76.78, 1.0, -4.38, { y: BAL.par - 0.1, rot: PI, lie: 1, head: -0.1, look: 0.3 }),
  // 10: schläft (Sofa) -> Bett -> Karton
  K(76.79, SOFA.x0 + 0.45, 1.25, { tp: true, y: SOFA.seat, rot: 0.8, lie: 1, sleep: 1 }), K(79.39, SOFA.x0 + 0.45, 1.25, { y: SOFA.seat, rot: 0.8, lie: 1, sleep: 1 }),
  K(79.4, 0.2, 1.75, { tp: true, rot: PI - 0.3, sit: 1, head: -0.1 }), K(84.18, 0.2, 1.75, { rot: PI - 0.3, sit: 1, head: 0 }),
  K(84.19, KARTON.x, KARTON.z, { tp: true, y: 0.012, rot: 0.9, lie: 1, sleep: 1 }), K(87.6, KARTON.x, KARTON.z, { y: 0.012, rot: 0.9, lie: 1, sleep: 1 }),
  // 11: Klo
  K(87.61, KLO0.x - 0.45, KLO0.z - 0.25, { tp: true, rot: 0.5, sit: 1, look: -0.4, earsBack: 0.3 }), K(93.64, KLO0.x - 0.45, KLO0.z - 0.25, { rot: 0.5, sit: 1, look: -0.5 }),
  K(93.65, -1.4, 2.5, { tp: true, rot: PI / 2, sit: 1, look: 0, head: 0 }), K(97.21, -1.4, 2.5, { rot: PI / 2, sit: 1, look: -0.6 }),
  K(97.22, -2.45, 2.62, { tp: true, rot: -PI / 2, sit: 1, head: 0.1, tailUp: 0.9 }), K(98.55, -2.45, 2.62, { rot: -PI / 2, sit: 1, head: 0.1, tailUp: 0.9 }),
  // 12: Payoff
  K(98.56, 0.3, 2.0, { tp: true, rot: 0.2, sit: 1, look: 0.4 }), K(100.6, 0.3, 2.0, { rot: 0.2, sit: 1, look: 0.9 }), K(101.3, 0.3, 2.0, { rot: 0.2, sit: 1, look: 0.2 }), K(104.41, 0.3, 2.0, { rot: 0.2, sit: 1, look: 0 }),
  // Abspann: Nahaufnahmen
  K(END_T, 0.4, 1.9, { tp: true, rot: 0.25, sit: 1, head: -0.05 }), K(DURATION, 0.4, 1.9, { rot: 0.25, sit: 1, head: -0.1, look: 0.2 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['y', 'sit', 'up', 'lie', 'hang', 'crouch', 'run', 'head', 'look', 'paw', 'earsBack', 'tailUp', 'scratch', 'sleep'];
const DEF = { tailUp: 0.6 };
function pathAt(P, t) {
  let i = P.findIndex(k => k.t > t); if (i < 0) i = P.length;
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t) };
  if (i >= P.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); return { ...out, x: a.x, z: a.z, rot: a.rot, amp: 0, walk: 0 }; }
  const u = U(t, a.t, b.t), su = smooth(u);
  const d = Math.hypot(b.x - a.x, b.z - a.z);
  NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su));
  const lin = d > 0.05 ? u : su;
  const amp = d > 0.05 ? Math.min(1, u * 8, (1 - u) * 8) : 0;
  const spd = (a.run ? 15 : 9);
  return { ...out, x: lerp(a.x, b.x, lin), z: lerp(a.z, b.z, lin), y: a.t === 14.1 ? bridgeY(lerp(a.z, b.z, lin)) : lerp(val('y', a), val('y', b), d > 0.05 ? lin : su), rot: lerpAngle(a.rot, b.rot, su), amp, walk: toNew(t) * spd };
}
export const catAt = t => pathAt(C0, t);

// Klo-Weg (Umzug in die ruhige Ecke) – um Bett, Karton und Kratzbaum herum
const KLO_PATH = [[KLO0.x, KLO0.z], [1.95, 1.68], [0.2, 1.68], [-2.25, 2.62], [KLO1.x, KLO1.z]];
function polyAt(P, u) { const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); tot += l; }
  let d = u * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = clamp01(d / L[i]); return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k), Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])]; } d -= L[i]; } }

// ---------------- Kamera ----------------
const C = 'c', CH = 'ch';
const ROOMC = [0, 0.6, 0], WINC = [-1.3, 1.4, -2.9], HWY = [-3.0, 1.4, -1.6], BRC = [-3.3, 2.1, -1.1];
const SOFAC = [-2.95, 0.4, 0.6], KBC = [KB.x, 0.95, KB.z], KBTOP = [KB.x, 1.9, KB.z], FEEDC = [2.75, 0.2, 0.7];
const FOUC = [FOUNT.x, 0.18, FOUNT.z], FUMC = [2.45, 0.5, -2.95], BALC = [1.0, 1.0, -3.9], BEDC = [0.75, 0.25, 1.1];
const KLOC = [KLO1.x, 0.25, KLO1.z], KLOW = [0, 0.3, 2.0];
// [t, focus, yaw°, dist, elev°, fov, novar]
const MAIN = [
  [0.0, [0.5, 0.22, 0.75], 20, 1.25, 12, 44], [0.9, C, 35, 1.4, 16, 44, 1],
  [1.66, [CURT.x, 1.75, -2.8], 55, 1.7, 4, 44], [2.85, [CURT.x, 1.4, -2.85], 25, 2.6, 10, 46], [3.85, [CURT.x, 1.75, -2.8], 20, 1.3, 10, 44],
  [4.76, [-2.4, 0.3, -2.05], 40, 1.4, 22, 44], [6.73, HWY, 35, 3.6, 18, 46], [7.6, [-2.95, 0.9, -2.9], 40, 2.0, 12, 46],
  [8.38, HWY, 50, 3.4, 22, 46, 1], [9.7, [-3.2, 1.9, -2.6], 45, 2.3, 6, 46], [10.3, HWY, 30, 4.2, 10, 46],
  [11.16, BRC, 70, 2.2, -18, 46], [12.06, BRC, 100, 2.0, -14, 46, 1], [12.7, [-3.3, 2.15, -0.4], 60, 1.7, -12, 46], [13.4, BRC, 85, 3.0, -10, 46],
  [14.1, CH, 80, 1.3, -10, 44], [14.83, [-3.0, 1.8, -1.0], 60, 4.4, 4, 46],
  [15.85, C, 70, 1.3, 14, 44], [16.46, [-2.95, 0.3, 0.52], 110, 0.85, 8, 44], [17.66, C, 40, 1.4, 20, 44], [18.7, [-2.95, 0.33, 0.52], 120, 0.75, 6, 44, 1], [19.35, C, 110, 1.5, 18, 44],
  [20.62, KBC, 30, 3.6, 20, 46], [21.6, C, 220, 1.2, 14, 44], [22.4, [KB.x, 0.1, KB.z], 30, 1.6, 24, 44], [23.36, KBC, 15, 3.0, 14, 46],
  [24.26, [KB.x, 0.6, KB.z], 50, 1.8, 10, 44, 1], [24.86, KBC, 25, 3.4, 18, 46], [25.46, [KB.x, 1.5, KB.z], 40, 2.2, 6, 46], [26.12, KBC, 15, 3.8, 10, 46],
  [27.24, KBTOP, 30, 1.6, 22, 44], [27.84, KBTOP, -20, 1.3, 30, 44, 1],
  [28.58, C, 70, 1.3, 14, 44], [29.36, SOFAC, 45, 2.4, 22, 46], [30.35, SOFAC, 60, 3.2, 30, 46], [31.1, [-3.0, 0.4, 1.4], 30, 2.6, 26, 46, 1], [31.8, SOFAC, 80, 2.8, 22, 46],
  [32.5, CH, 40, 0.9, 16, 44], [33.6, FEEDC, 20, 1.4, 22, 44], [34.25, CH, -10, 0.8, 6, 44, 1],
  [35.1, C, 60, 1.6, 14, 44], [36.4, CH, 20, 0.85, 6, 44], [37.4, C, -20, 1.5, 18, 44, 1],
  [38.7, [2.9, 0.12, 0.35], 30, 0.9, 20, 44], [39.5, [2.9, 0.12, 0.35], -15, 1.0, 14, 44, 1], [40.87, FOUC, 40, 2.2, 22, 46],
  [42.52, FOUC, 30, 1.2, 26, 44], [43.45, FOUC, -10, 1.0, 16, 44, 1], [44.4, FOUC, 40, 1.1, 14, 44], [45.2, FOUC, 15, 0.9, 8, 44, 1], [45.9, FOUC, 60, 1.6, 26, 46],
  [46.77, CH, 60, 0.75, 10, 44], [47.4, FOUC, 20, 1.5, 18, 44, 1],
  [48.26, C, 0, 1.3, 18, 46], [49.1, C, 0, 1.2, 12, 44, 1], [50.19, [-2.4, 0.4, 1.82], 60, 1.7, 34, 46], [50.9, [-2.6, 0.5, 1.82], 80, 1.4, 38, 44, 1],
  [51.36, [-2.75, 0.55, 1.8], 25, 1.2, 40, 44], [52.12, [-2.75, 0.5, 1.7], 10, 1.8, 46, 46], [53.2, CH, 10, 0.9, 34, 44], [54.0, [-2.75, 0.5, 1.7], 0, 2.2, 40, 46, 1],
  [54.9, FUMC, 20, 2.4, 14, 46], [56.63, FUMC, 30, 2.0, 10, 46, 1], [57.6, FUMC, -15, 1.9, 8, 46], [58.28, FUMC, 15, 1.7, 16, 46, 1], [59.16, FUMC, -30, 1.6, 6, 46],
  [60.0, [FUM.x0 + 0.2, 0.45, -2.95], 30, 0.8, 4, 44], [60.95, CH, 50, 0.8, 8, 44], [61.74, FUMC, 15, 2.2, 10, 46],
  [63.2, [-1.4, 1.2, -2.95], 0, 1.4, 10, 44], [64.3, [-1.55, 1.15, -4.3], 0, 2.4, 6, 44], [65.0, CH, 30, 0.8, 6, 44, 1],
  [66.13, WINC, 25, 1.9, 6, 46], [67.0, WINC, 60, 1.5, 4, 46, 1], [68.0, WINC, -10, 2.2, 10, 46],
  [69.03, [0.6, 0.9, -2.9], 15, 3.0, 16, 46], [70.7, BALC, 150, 5.2, 22, 46], [71.35, BALC, 135, 4.6, 16, 46, 1], [72.0, BALC, 165, 5.6, 30, 46], [72.9, BALC, 140, 4.4, 14, 46, 1],
  [73.63, [1.0, 0.85, -4.5], 170, 1.9, 14, 46], [74.6, BALC, 150, 5.4, 26, 46], [75.37, CH, 172, 0.8, 10, 44], [76.0, BALC, 160, 4.2, 20, 46],
  [76.79, C, 60, 1.0, 26, 44], [77.6, C, 20, 0.85, 40, 44, 1], [78.4, [-2.9, 0.4, 1.3], 70, 2.6, 30, 46],
  [79.4, BEDC, -35, 2.4, 22, 46], [80.28, [BED.x, 0.2, BED.z], 30, 1.4, 20, 44], [81.1, [BED.x, 0.2, BED.z], -10, 1.3, 26, 44, 1], [81.78, [BED.x, 0.2, BED.z], 40, 1.2, 14, 44, 1],
  [82.36, [BED.x, 0.2, BED.z], 0, 1.1, 30, 44], [83.15, [BED.x, 0.25, BED.z], 30, 1.6, 18, 44],
  [84.19, C, 40, 1.0, 34, 44], [85.0, BEDC, 20, 2.0, 30, 46], [85.8, C, -20, 0.8, 44, 44, 1], [86.3, BEDC, 30, 2.6, 26, 46],
  [87.62, FEEDC, 30, 2.0, 24, 46], [88.6, [KLO0.x - 0.35, 0.05, KLO0.z + 0.05], -60, 0.9, 30, 44], [89.4, CH, 40, 0.8, 8, 44],
  [90.0, FEEDC, 10, 1.9, 30, 46], [91.17, FEEDC, 50, 1.6, 22, 46, 1], [92.0, CH, -20, 0.9, 8, 44],
  [93.65, 'klo', 30, 2.6, 50, 46], [94.4, 'klo', -10, 2.2, 58, 46, 1], [95.25, KLOC, 50, 1.6, 22, 44], [95.9, KLOC, 80, 1.4, 16, 44, 1], [96.36, KLOC, 30, 1.2, 40, 44],
  [97.22, KLOC, 70, 1.7, 14, 44], [97.8, CH, 100, 0.8, 6, 44],
  [98.56, [-0.3, 0.2, 2.45], 82, 5.6, 30, 46], [99.5, CH, 20, 0.9, 6, 44], [100.69, [KLO2.x, 0.25, KLO2.z], 250, 1.7, 25, 44], [101.34, [-0.3, 0.2, 2.45], 95, 6.4, 28, 46], [102.15, [-0.3, 0.2, 2.45], 75, 6.8, 34, 46], [103.2, CH, -20, 0.9, 6, 44],
];
const VAR = [[0, 1, 0], [40, 0.82, 8], [-35, 1.18, -6], [55, 0.9, 10], [-50, 1.1, -4]];
export function focusPos(f, t) {
  if (f === 'ce') { const c = catAt(t); return [c.x + Math.sin(c.rot) * 0.2, (c.y || 0) + 0.44, c.z + Math.cos(c.rot) * 0.2]; }
  if (f === 'klo') { const k = polyAt(KLO_PATH, U(t, 93.95, 95.15)); return [k[0], 0.2, k[1]]; }
  if (f === C || f === CH) {
    const c = catAt(t), y = c.y || 0;
    if (c.hang) return [c.x, y + (f === CH ? 0.35 : 0.2), c.z];
    if (f === C) return [c.x, y + 0.17 - 0.08 * c.lie + 0.12 * c.up, c.z];
    return [c.x + Math.sin(c.rot) * 0.2, y + 0.3 - 0.18 * c.lie + 0.12 * c.up + 0.04 * c.sit, c.z + Math.cos(c.rot) * 0.2];
  }
  return f;
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * D2R, e = el * D2R, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, base[1] + Math.sin(e) * dist, base[2] + Math.cos(yaw) * h];
}
const inBox = (p, x0, x1, y0, y1, z0, z1) => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1;
const blocked = (p, tg) => {
  const outside = tg && tg[2] < -3.15;            // Ziel auf dem Balkon / draußen
  if (inBox(p, -3.7, 3.7, -3.1, 2.62, -3.2, -2.95)) return true;           // Hinterwand
  if (!outside && p[2] < -3.0 && p[1] < 2.7) return true;                   // nicht hinter die Wand
  if (inBox(p, -3.7, -3.45, -3.1, 2.62, -3.2, 3.2)) return true;           // linke Wand
  if (p[0] < -3.5 && p[1] < 2.7) return true;
  if ((p[0] > 3.45 || p[2] > 2.95) && p[1] < 0.75) return true;            // niedrige Schnittwände
  if (p[1] < 0.07) return true;
  if (Math.hypot(p[0] + 1.6, p[1] - 1.5, p[2] + 7.2) < 2.6) return true;     // Baumkrone
  if (inBox(p, SOFA.x0, SOFA.x1, -1, 0.95, SOFA.z0, SOFA.z1)) return true;
  if (inBox(p, KB.x - 0.35, KB.x + 0.35, -1, 1.95, KB.z - 0.35, KB.z + 0.35)) return true;
  if (inBox(p, 3.0, 3.5, -1, 1.1, 0.75, 2.15)) return true;                  // TV
  if (outside && inBox(p, BAL.x0 - 0.1, BAL.x1 + 0.1, -0.3, 2.45, BAL.z1 - 0.1, BAL.z0) && !(p[1] > 0.1 && p[0] > BAL.x0 + 0.1 && p[0] < BAL.x1 - 0.1 && p[2] > BAL.z1 + 0.1)) return true;
  return false;
};
const OCC = [[SOFA.x0, SOFA.x1, 0, 0.9, SOFA.z0, SOFA.z1], [KB.x - 0.33, KB.x + 0.33, 0, 1.95, KB.z - 0.33, KB.z + 0.33], [3.0, 3.5, 0, 1.1, 0.75, 2.15]];
const occluded = (p, tg) => { for (let i = 1; i < 12; i++) { const u = i / 12, q = [lerp(p[0], tg[0], u), lerp(p[1], tg[1], u), lerp(p[2], tg[2], u)];
  for (const b of OCC) { if (inBox(tg, b[0] - 0.05, b[1] + 0.05, b[2] - 0.05, b[3] + 0.1, b[4] - 0.05, b[5] + 0.05)) continue; if (inBox(q, ...b)) return true; } } return false; };
export const SHOTS = [];
const follow = f => typeof f === 'string';
export const HARD = [...C0.filter(k => k.tp).map(k => k.t), NIGHT[0], NIGHT[1], END_T];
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
  for (const [del, dm] of [[0, 1], [10, 1], [20, 1], [10, 0.8], [0, 0.7], [30, 0.8]]) {
    for (const cand of [y0, y0 - v[0], y0 + 20, y0 - 20, y0 + 40, y0 - 40, y0 + 70, y0 - 70]) {
      const el = Math.min(80, s.el + del), dd = s.dist * dm;
      const pa = rawPos(f0, cand, el, dd * 1.07), pb = rawPos(f0, cand + s.dir * 7, el, dd * 0.95);
      if (!blocked(pa, f0) && !blocked(pb, f0) && !occluded(pa, f0) && !occluded(pb, f0)) { s.yaw = cand; s.el = el; s.dist = dd; ok = true; break; }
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
  s.night = t >= NIGHT[0] && t < NIGHT[1] ? 1 : 0;
  // 0: Transportbox
  s.carrier = t < 1.66 ? 1 : 0; s.carrierDoor = R(t, 0.05, 0.4);
  s.curtSway = t >= 1.66 && t < 4.76 ? 1 : 0;
  // 2: Highway
  s.shelves = Array.from({ length: 5 }, (_, k) => R(t, 7.0 + k * 0.4, 7.3 + k * 0.4));
  s.corner = R(t, 9.8, 10.25);
  s.bridge = U(t, 11.5, 13.65);
  s.endp = R(t, 13.55, 13.95);
  // 3: Kratzspuren
  s.scr = t < 15.85 ? 0 : clamp01((toNew(t) - toNew(16.4)) / 1.5);
  // 4: Kratzbaum
  s.kbBase = R(t, 22.6, 23.1);
  s.kbCols = U(t, 23.55, 24.8);
  s.kbPlats = [0, 1, 2].map(k => R(t, 25.1 + k * 0.28, 25.45 + k * 0.28));
  s.kbToy = R(t, 26.0, 26.3);
  // 5: Sisal
  s.wrap = U(t, 30.7, 32.3);
  // 6: Brunnen
  s.fBowl = R(t, 42.75, 43.15); s.fWater = R(t, 43.0, 43.3);
  s.fPump = R(t, 43.75, 44.2);
  s.fTiers = [0, 1, 2].map(k => R(t, 44.6 + k * 0.4, 44.9 + k * 0.4));
  s.fFlow = t > 44.9 ? 1 : 0;
  // 7: Füße zappeln
  s.feetWiggle = t >= 50.5 && t < 54.9 ? 1 : 0;
  // 8: Fummelbrett
  s.fumB = R(t, 57.0, 57.55);
  s.fumParts = Array.from({ length: 7 }, (_, k) => R(t, 58.15 + k * 0.22, 58.45 + k * 0.22));
  s.kibble = R(t, 59.75, 60.0);
  // 9: Fenster + Balkon
  s.tilt = UD(t, 66.3, 66.75, 69.4, 69.9);
  s.door = R(t, 69.5, 70.3);
  s.poles = Array.from({ length: 8 }, (_, k) => R(t, 70.95 + k * 0.11, 71.3 + k * 0.11));
  s.nets = [0, 1, 2, 3].map(k => R(t, 72.25 + k * 0.3, 72.75 + k * 0.3));
  s.liege = R(t, 74.0, 74.55);
  // 10: Bett
  s.bedBox = t >= 79.4 ? (t < 80.28 ? R(t, 79.55, 79.95) : 0) : 0;
  s.karton = t >= 80.28 ? 1 : 0; s.flaps = R(t, 80.28, 80.6);
  s.bed = [R(t, 80.35, 80.75), R(t, 81.15, 81.5), R(t, 81.8, 82.15), R(t, 82.4, 82.8)];
  s.tag = R(t, 83.1, 83.45);
  // 11: Klo
  s.poop = t >= 87.62 && t < 93.65 ? R(t, 88.6, 88.85) : 0;
  s.kloMove = U(t, 93.95, 95.15);
  s.hood = R(t, 95.45, 95.85); s.kdoor = R(t, 95.9, 96.25); s.sand = R(t, 96.4, 97.0);
  s.klo2 = R(t, 100.72, 101.05);
  s.stink = t >= 87.62 && t < 93.65 ? UD(t, 88.7, 89.1, 93.2, 93.6) : 0;
  // Akteure, Kamera
  s.cat = catAt(t);
  s.cam = camAt(t);
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', ORA = '#ffb347', GRN = '#a6e06a', F = [540, 440];
  lab(1.9, 2.85, { text: 'nach 5 Minuten', screen: F, scale: 1.1 });
  lab(9.75, 10.75, { text: 'bis zur Decke', screen: F, scale: 1.1 });
  lab(18.1, 19.15, { text: 'Krallen schärfen', screen: F, scale: 1.05 });
  lab(19.35, 20.5, { text: 'Revier markieren', screen: F, scale: 1.05 });
  lab(28.7, 30.2, { text: 'trotzdem!', screen: F, color: RED, scale: 1.25 });
  lab(33.95, 34.95, { text: 'kaum getrunken', screen: F, color: RED, scale: 1.05 });
  lab(35.4, 38.3, { text: 'Vorfahren', sub: 'aus der Wüste', screen: F, color: ORA, scale: 1.2 });
  lab(39.0, 40.75, { text: 'fließend > stehend', screen: F, color: BLUE, scale: 1.0 });
  lab(45.6, 46.7, { text: '3 Etagen', screen: F, scale: 1.2 });
  lab(48.35, 50.1, { text: '3:00 Uhr', screen: F, color: BLUE, scale: 1.3 });
  lab(52.75, 54.8, { text: '10 Mahlzeiten', sub: 'pro Tag', screen: F, scale: 1.2 });
  lab(66.4, 68.95, { text: 'Kippfenster', sub: 'tödliche Falle', screen: F, color: RED, scale: 1.2 });
  lab(77.9, 79.35, { text: '16 Stunden', sub: 'Schlaf pro Tag', screen: F, color: BLUE, scale: 1.2 });
  lab(83.15, 84.15, { text: '80 €', screen: F, scale: 1.5 });
  lab(90.2, 91.7, { text: 'neben dem Futter', screen: F, color: RED, scale: 1.05 });
  lab(99.0, 100.6, { text: 'Wie viele Klos?', screen: F, scale: 1.1 });
  lab(100.69, 101.4, { text: '2', screen: F, scale: 2.2 });
  lab(101.5, 104.38, { text: 'Katzen + 1', sub: '= Anzahl Klos', screen: F, scale: 1.25 });
  [[14.1, 15.82, 'Katzen-Highway'], [27.24, 28.55, 'Kratzbaum'], [46.77, 48.22, 'Trinkbrunnen'], [61.74, 63.17, 'Fummelbrett'],
   [75.37, 76.76, 'Katzenbalkon'], [86.3, 87.58, 'Ihr Bett'], [97.22, 98.53, 'Katzenklo']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.2 }));
  s.labels = Lb;
  s.meas = [];
  const mk = (a, b, k) => { if (k > 0) s.meas.push({ a, b, k }); };
  mk([KB.x + 0.42, 0.0, KB.z + 0.3], [KB.x + 0.42, 1.88, KB.z + 0.3], UD(t, 26.1, 26.45, 27.0, 27.2));
  s.zzz = s.cat.sleep > 0.5 ? 1 : 0;
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  s.kloPos = polyAt(KLO_PATH, s.kloMove);
  return s;
}
