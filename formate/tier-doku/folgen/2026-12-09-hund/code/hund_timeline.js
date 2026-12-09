// Tier-Doku #11 – Hund: Timeline (Zeiten = Roh-Voice-over words.json; alle Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 107.124;                // „Folg mir …“
export const DURATION = 108.947 + 0.27;      // Video endet ~0,27 s nach „Bewohner!“
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
// Layout (muss zu hund.js passen)
const FY = 0.8, WH = 2.7;
const CRATE = { x: 1.3, z: 1.4 }, MAT = { x: 1.6, z: 0.5 }, BOWL = { x: 0.35, z: 3.35 }, BOARD = { x: 0.95, z: 2.55 };
const POT = { x: 3.55, z: 3.5 }, DIG = { x: 1.35, z: -3.9, top: FY + 0.006 + 0.008 + 0.24 }, DEN = { x: -0.85, z: -2.55 };
const LP = { x: -9, z: 4.95 }, GARDEN = { x: -38, z: -8.5 };
const CART = Array.from({ length: 10 }, (_, k) => ({ x: k % 2 ? -2.35 : -3.2, z: -2.45 + k * 0.48 }));

// ---------------- Hund ----------------
const K = (t, x, z, o = {}) => ({ t, x, z, ...o });
const D0 = [
  // Einzug: in der Box, Tür geht auf, tapst raus
  K(0, CRATE.x + 0.02, CRATE.z, { rot: -PI / 2, look: 0.2, wag: 0.2 }), K(2.3, CRATE.x + 0.02, CRATE.z, { rot: -PI / 2, look: -0.2, wag: 0.6 }),
  K(2.45, CRATE.x, CRATE.z, { rot: -PI / 2, walk: 1, wag: 0.8 }), K(3.95, 0.45, CRATE.z, { rot: -PI / 2, walk: 1, wag: 0.8, look: 0.3 }), K(4.2, 0.4, CRATE.z, { rot: -PI / 2, look: 0.4, wag: 0.8 }),
  // draußen vor dem Haus, kein Garten
  K(4.226, -6.0, 5.45, { tp: true, rot: 0.2, sit: 1, look: -0.4, wag: 0.3 }), K(5.9, -6.0, 5.45, { rot: 0.2, sit: 1, look: 0.4, wag: 0.3 }),
  K(5.944, -6.0, 5.45, { tp: true, rot: 0.1, sit: 1, look: 0.1, wag: 0.9, pant: 1 }), K(8.3, -6.0, 5.45, { rot: 0.1, sit: 1, look: -0.1, wag: 0.9, pant: 1 }),
  // im Garten: liegt nur herum
  K(8.348, GARDEN.x, GARDEN.z, { tp: true, rot: 0.6, lie: 1, wag: 0, look: 0.3 }), K(11.0, GARDEN.x, GARDEN.z, { rot: 0.6, lie: 1, wag: 0, look: -0.3 }),
  // Nase: schnüffelt am Laternenpfahl
  K(11.041, LP.x - 0.42, LP.z + 0.12, { tp: true, rot: PI / 2, sniff: 1, wag: 0.7 }), K(13.9, LP.x - 0.36, LP.z + 0.12, { rot: PI / 2, sniff: 1, wag: 0.7, walk: 0.2 }),
  // hellwach im Wohnzimmer
  K(13.92, 0.9, 1.0, { tp: true, rot: 0.6, pant: 1, wag: 1, headUp: 1 }), K(15.0, 1.1, 1.2, { rot: 0.9, walk: 1, pant: 1, wag: 1 }), K(16.0, 1.25, 1.35, { rot: 0.5, pant: 1, wag: 1, headUp: 1, look: 0.3 }), K(16.58, 1.25, 1.35, { rot: 0.5, pant: 1, wag: 1, headUp: 1, look: -0.3 }),
  // kaut den Schuh
  K(16.602, 2.3, 2.7, { tp: true, rot: -2.4, lie: 1, chew: 1, wag: 0.5 }), K(18.2, 2.3, 2.7, { rot: -2.4, lie: 1, chew: 1, wag: 0.5 }),
  // sieht beim Bau zu
  K(18.216, MAT.x - 0.05, -0.32, { tp: true, rot: 0, sit: 1, look: 0.2, wag: 0.5 }), K(27.79, MAT.x - 0.05, -0.32, { rot: 0, sit: 1, look: -0.2, wag: 0.8 }),
  // schnüffelt im Teppich
  K(27.794, MAT.x - 0.32, MAT.z + 0.02, { tp: true, rot: PI / 2, sniff: 1, walk: 0.25, wag: 1 }), K(32.3, MAT.x + 0.2, MAT.z - 0.04, { rot: PI / 2, sniff: 1, walk: 0.25, wag: 1 }),
  // nach einer Woche: sofort gefunden (frisst schnell)
  K(32.31, MAT.x - 0.05, MAT.z - 0.28, { tp: true, rot: 0.15, sniff: 1, wag: 1 }), K(34.9, MAT.x - 0.05, MAT.z - 0.28, { rot: 0.15, sniff: 1, wag: 1, look: 0.2 }),
  // Flur: sitzt und schaut den Kartons zu
  K(34.934, -2.0, 2.75, { tp: true, rot: -2.6, sit: 1, look: 0.2, wag: 0.6 }), K(40.1, -2.0, 2.75, { rot: -2.6, sit: 1, look: -0.2, wag: 0.6 }),
  // schnüffelt die Reihe ab
  K(40.124, -2.78, 2.45, { tp: true, rot: PI, walk: 0.6, sniff: 1, look: 0.3, wag: 0.8 }), K(41.8, -2.78, 1.45, { rot: PI, walk: 0.6, sniff: 1, look: -0.3, wag: 0.8 }),
  K(41.819, -2.66, 1.0, { tp: true, rot: PI / 2 + 0.3, sniff: 1, wag: 1 }), K(43.9, -2.66, 1.0, { rot: PI / 2 + 0.3, sniff: 0.4, chew: 1, wag: 1 }),
  // schlingt aus dem Napf
  K(43.966, BOWL.x, BOWL.z - 0.4, { tp: true, rot: 0, sniff: 1, chew: 0.6, wag: 0.8 }), K(47.1, BOWL.x, BOWL.z - 0.4, { rot: 0, sniff: 1, chew: 0.6, wag: 0.8 }),
  // sieht dem Futterbrett-Bau zu
  K(47.159, BOARD.x + 0.05, BOARD.z - 0.72, { tp: true, rot: 0, sit: 1, look: 0.1, wag: 0.7 }), K(54.66, BOARD.x + 0.05, BOARD.z - 0.72, { rot: 0, sit: 1, look: -0.1, wag: 0.7 }),
  // schiebt mit der Nase
  K(54.683, BOARD.x + 0.12, BOARD.z - 0.52, { tp: true, rot: 0, sniff: 1, wag: 1 }), K(55.88, BOARD.x + 0.12, BOARD.z - 0.52, { rot: 0, sniff: 1, wag: 1 }),
  // gräbt im Blumentopf
  K(55.902, POT.x - 0.58, POT.z - 0.12, { tp: true, rot: PI / 2, dig: 1, wag: 1 }), K(58.46, POT.x - 0.58, POT.z - 0.12, { rot: PI / 2, dig: 1, wag: 1 }),
  // Balkon: sitzt daneben
  K(58.479, 2.5, -3.95, { tp: true, rot: -PI / 2, sit: 1, look: 0.1, wag: 0.6 }), K(66.0, 2.5, -3.95, { rot: -PI / 2, sit: 1, look: -0.2, wag: 0.8 }),
  // buddelt in der Kiste
  K(66.014, DIG.x, DIG.z, { tp: true, y: DIG.top, rot: -PI / 2 + 0.3, dig: 1, wag: 1 }), K(67.18, DIG.x, DIG.z, { y: DIG.top, rot: -PI / 2 + 0.3, dig: 1, wag: 1 }),
  // schläft auf dem Teppich (18 Std.)
  K(67.186, 1.3, 1.0, { tp: true, rot: 2.2, lie: 1, sleep: 1, wag: 0 }), K(69.97, 1.3, 1.0, { rot: 2.2, lie: 1, sleep: 1, wag: 0 }),
  // liegt im Flur vor der Tür, wird gestört
  K(69.984, -2.92, 3.05, { tp: true, rot: -PI / 2, lie: 1, sleep: 1, wag: 0 }), K(72.3, -2.92, 3.05, { rot: -PI / 2, lie: 1, sleep: 1, wag: 0 }),
  K(72.5, -2.92, 3.05, { rot: -PI / 2, lie: 1, headUp: 1, look: -0.4, wag: 0 }), K(73.0, -2.92, 3.05, { rot: -PI / 2, lie: 1, headUp: 1, look: 0.5, wag: 0 }), K(73.74, -2.92, 3.05, { rot: -PI / 2, lie: 1, headUp: 1, look: 0.2, wag: 0 }),
  K(73.746, -2.92, 3.05, { tp: true, rot: -PI / 2, lie: 1, look: 0.1, wag: 0 }), K(83.12, -2.92, 3.05, { rot: -PI / 2, lie: 1, look: 0.1, wag: 0 }),
  // schläft in der Höhle
  K(83.127, DEN.x, DEN.z, { tp: true, y: FY + 0.105, rot: 0, lie: 1, sleep: 1, wag: 0 }), K(84.79, DEN.x, DEN.z, { y: FY + 0.105, rot: 0, lie: 1, sleep: 1, wag: 0 }),
  // dieselbe Runde (Gehweg)
  K(84.798, -10.4, 5.3, { tp: true, rot: -PI / 2, walk: 1, wag: 0.1, sniff: 0.2 }), K(87.1, -11.9, 5.3, { rot: -PI / 2, walk: 1, wag: 0.1, sniff: 0.2 }),
  K(87.109, LP.x - 0.42, LP.z + 0.12, { tp: true, rot: PI / 2, sniff: 1, wag: 0.1, look: 0.2 }), K(88.65, LP.x - 0.42, LP.z + 0.12, { rot: PI / 2, sniff: 1, wag: 0.1, look: -0.1 }),
  // Übersicht: Hund am Hauseingang
  K(88.664, -6.2, 5.2, { tp: true, rot: 0, sit: 1, wag: 0.8, look: 0.3 }), K(96.4, -6.2, 5.2, { rot: 0, sit: 1, wag: 0.8, look: -0.3 }),
  // neue Wege: Park, Kanal, Bäcker
  K(96.408, -30, -10, { tp: true, rot: PI, walk: 1, sniff: 0.6, wag: 1 }), K(97.27, -30, -10.45, { rot: PI, walk: 1, sniff: 0.6, wag: 1 }),
  K(97.28, 37.6, -6, { tp: true, rot: PI, walk: 1, sniff: 0.5, wag: 1, look: -0.3 }), K(98.18, 37.6, -6.45, { rot: PI, walk: 1, sniff: 0.5, wag: 1, look: -0.3 }),
  K(98.19, 11.3, 13.1, { tp: true, rot: PI / 2, walk: 1, sniff: 0.7, wag: 1 }), K(99.15, 11.75, 13.1, { rot: PI / 2, walk: 1, sniff: 0.7, wag: 1 }),
  K(99.16, 11.8, 13.1, { tp: true, rot: PI, sit: 1, wag: 1, look: 0.2 }), K(101.55, 11.8, 13.1, { rot: PI, sit: 1, wag: 1, look: -0.2 }),
  // Payoff: Nase in Nahaufnahme (Wohnzimmer, Teppich)
  K(101.563, 1.0, 1.1, { tp: true, rot: 0.3, sniff: 0.5, wag: 0.8, headUp: 0.5 }), K(107.12, 1.0, 1.1, { rot: 0.3, sniff: 0.5, wag: 0.8, headUp: 0.5 }),
  // Abspann: sitzt, legt den Kopf schief
  K(END_T, 1.0, 1.1, { tp: true, rot: 0.3, sit: 1, wag: 1, pant: 1, tilt: 0.25 }), K(DURATION, 1.0, 1.1, { rot: 0.3, sit: 1, wag: 1, pant: 1, tilt: -0.2 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'sniff', 'lie', 'sleep', 'dig', 'wag', 'chew', 'sit', 'look', 'headUp', 'pant', 'tilt', 'show'];
const DEF = { show: 1, wag: 0.4 };
function pathAt(PP, t) {
  let i = PP.findIndex(k => k.t > t); if (i < 0) i = PP.length;
  const a = PP[Math.max(0, i - 1)], b = PP[Math.min(PP.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t) };
  const yA = a.y ?? FY, yB = b.y ?? FY;
  const outside = p => !(p.x > -4.1 && p.x < 4.1 && p.z > -4.8 && p.z < 4.1);
  const yy = (p, y) => outside(p) ? (p.y ?? 0) + (Math.abs(p.z - 5.4) < 1.3 || Math.abs(p.z - 13.6) < 1.3 ? 0.12 : (p.x > 35 && p.x < 40 ? 0.012 : 0.018)) : y;
  if (i >= PP.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); return { ...out, x: a.x, y: yy(a, yA), z: a.z, rot: a.rot || 0 }; }
  const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su;
  NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su));
  return { ...out, x: lerp(a.x, b.x, lu), y: lerp(yy(a, yA), yy(b, yB), su), z: lerp(a.z, b.z, lu), rot: lerpAngle(a.rot || 0, b.rot || 0, su) };
}
export const dogAt = t => pathAt(D0, t);

// ---------------- Kamera ----------------
const Y = FY;
const CRATEC = [CRATE.x - 0.1, Y + 0.25, CRATE.z], ROOM = [1.0, Y + 0.6, 0.8], MATC = [MAT.x, Y + 0.05, MAT.z];
const FLUR = [-2.78, Y + 0.25, -0.2], BOWLC = [BOWL.x, Y + 0.1, BOWL.z - 0.1], BOARDC = [BOARD.x, Y + 0.05, BOARD.z], POTC = [POT.x - 0.25, Y + 0.3, POT.z - 0.1];
const BALC = [1.6, Y + 0.3, -3.9], DIGC = [DIG.x, Y + 0.2, DIG.z], DENC = [DEN.x, Y + 0.3, DEN.z], DOORC = [-3.4, Y + 0.6, 3.0];
const STREET = [-5, 1.5, 5.4], GARDENC = [GARDEN.x, 0.4, GARDEN.z], LPC = [LP.x, 0.5, LP.z];
const MAP = [-4, 0, 3], MAPW = [-30, 0, -6], MAPE = [36, 0, 0], MAPS = [6, 0, 26];
// [t, focus, yaw°, dist, elev°, fov, novar]
const MAIN = [
  [0.0, CRATEC, -60, 1.1, 14, 44, 1], [0.7, CRATEC, -95, 0.75, 8, 44, 1],
  [1.556, CRATEC, -75, 1.3, 12, 44, 1], [2.3, [CRATE.x - 0.55, Y + 0.3, CRATE.z], -60, 2.1, 20, 48, 1], [3.088, [0.6, Y + 0.3, CRATE.z], -100, 1.8, 16, 48],
  [4.226, STREET, 0, 12, 50, 50, 1], [5.0, STREET, 25, 13, 46, 50, 1],
  [5.944, 'dh', 20, 0.75, 6, 44, 1], [6.9, 'd', -30, 1.4, 10, 44, 1],
  [8.348, 'd', 40, 1.8, 28, 46], [9.4, 'd', 10, 1.1, 10, 44, 1], [10.15, 'dh', -20, 0.7, 6, 44, 1],
  [11.041, 'dn', 30, 0.6, 10, 44, 1], [11.9, 'd', -70, 1.1, 12, 46, 1], [12.75, 'dn', 70, 0.5, 6, 44, 1],
  [13.92, 'd', 20, 1.4, 14, 46], [14.8, ROOM, -30, 3.0, 22, 50], [15.5, 'dh', 30, 0.7, 6, 44, 1],
  [16.602, 'dh', 40, 0.7, 8, 44, 1], [17.38, 'd', -20, 1.0, 16, 44, 1],
  [18.216, MATC, 20, 2.0, 30, 46], [19.191, 'd', -10, 1.3, 16, 44, 1],
  [20.306, MATC, 10, 1.4, 42, 44], [21.3, MATC, -25, 1.1, 30, 44, 1],
  [22.442, MATC, 15, 1.2, 38, 44], [23.243, [MAT.x - 0.2, Y + 0.05, MAT.z], 40, 0.7, 22, 44, 1], [24.0, MATC, -20, 1.0, 34, 44, 1], [24.532, [MAT.x + 0.15, Y + 0.05, MAT.z], -45, 0.7, 25, 44, 1],
  [25.588, MATC, 10, 0.9, 45, 44], [26.5, MATC, -15, 0.75, 35, 44, 1],
  [27.794, 'dn', 50, 0.5, 10, 44], [28.5, 'd', -20, 1.1, 22, 44], [29.4, 'dn', -60, 0.45, 8, 44, 1],
  [30.871, MATC, 25, 1.9, 30, 46], [31.5, 'd', -30, 1.3, 18, 44, 1],
  [32.31, 'dh', 30, 0.65, 10, 44], [33.3, 'dn', -40, 0.5, 12, 44, 1],
  [34.934, FLUR, -10, 3.0, 28, 50], [35.8, [-2.78, Y + 0.15, 1.0], 20, 1.6, 22, 46], [36.6, [-2.78, Y + 0.15, -1.2], -15, 1.8, 26, 46],
  [37.326, [CART[7].x, Y + 0.1, CART[7].z], 30, 0.9, 55, 44], [38.2, [CART[7].x, Y + 0.1, CART[7].z], -10, 0.75, 62, 44, 1],
  [40.124, 'd', 10, 1.2, 18, 46], [40.9, 'dn', -35, 0.55, 10, 44, 1],
  [41.819, FLUR, 0, 3.2, 30, 50], [42.457, [CART[7].x, Y + 0.25, CART[7].z], 70, 0.9, 25, 44],
  [43.966, BOWLC, -20, 0.8, 30, 44], [44.9, 'dh', -50, 0.6, 15, 44, 1], [45.7, BOWLC, 20, 0.6, 40, 44, 1],
  [47.159, 'd', 160, 1.5, 24, 46], [48.0, 'dh', 0, 0.8, 8, 44, 1],
  [49.191, BOARDC, -160, 1.2, 45, 44], [50.05, BOARDC, -140, 0.9, 50, 44, 1], [50.8, BOARDC, -175, 0.8, 55, 44, 1],
  [51.246, BOARDC, -150, 0.85, 40, 44], [52.1, BOARDC, -190, 0.75, 35, 44, 1],
  [52.964, [BOARD.x - 0.2, Y + 0.05, BOARD.z - 0.05], -160, 0.5, 35, 44], [53.8, BOARDC, -140, 0.9, 45, 44, 1],
  [54.683, 'dn', 40, 0.6, 18, 44], [55.2, BOARDC, -170, 1.4, 30, 46, 1],
  [55.902, POTC, 180, 1.4, 16, 46], [56.8, 'd', 80, 1.0, 12, 44, 1], [57.771, POTC, 200, 1.1, 20, 44, 1],
  [58.479, BALC, 180, 3.4, 48, 50], [59.419, BALC, 0, 2.6, 22, 50, 1],
  [60.813, DIGC, 0, 2.0, 35, 46], [61.6, DIGC, 15, 1.7, 42, 46, 1],
  [62.426, DIGC, -10, 1.6, 50, 44], [63.4, DIGC, 10, 1.4, 38, 44, 1],
  [64.354, [DIG.x + 0.15, Y + 0.25, DIG.z - 0.05], 20, 0.7, 40, 44], [65.0, DIGC, 20, 1.6, 40, 44, 1],
  [66.014, 'd', 50, 1.0, 22, 44], [66.6, 'dh', -30, 0.6, 15, 44, 1],
  [67.186, 'dh', 30, 0.6, 12, 44], [68.4, 'd', -40, 1.2, 25, 46, 1],
  [69.984, DOORC, 150, 1.6, 18, 46], [71.0, 'dh', 40, 0.65, 8, 44, 1],
  [72.26, DOORC, 110, 1.9, 15, 48], [72.9, 'dh', -30, 0.65, 10, 44, 1],
  [73.746, DENC, 30, 3.0, 22, 50], [74.9, DENC, -10, 2.6, 18, 46, 1],
  [76.033, DENC, 20, 2.9, 25, 46], [77.739, DENC, -20, 2.6, 32, 46], [78.6, DENC, 25, 2.4, 24, 46, 1],
  [79.156, DENC, 10, 2.6, 28, 46], [80.12, DENC, -15, 2.7, 34, 46, 1],
  [81.06, [DEN.x, Y + 0.15, DEN.z], 10, 1.7, 30, 44], [81.9, DENC, -25, 2.4, 24, 46, 1],
  [83.127, 'dh', 15, 0.7, 12, 44], [83.719, DENC, 0, 2.6, 18, 46, 1],
  [84.798, 'd', -60, 2.4, 25, 46], [86.0, 'd', -100, 4.0, 45, 50, 1],
  [87.109, 'd', -60, 1.2, 12, 44, 1], [87.736, LPC, 30, 1.5, 15, 46, 1],
  [88.664, MAP, 0, 38, 62, 50, 1], [89.5, MAP, -15, 44, 66, 50, 1],
  [91.021, MAPW, 20, 30, 58, 50, 1], [92.38, MAPE, -15, 32, 58, 50, 1], [94.191, MAPS, 10, 34, 60, 50, 1], [95.4, MAPS, -10, 30, 56, 50, 1],
  [96.408, 'd', 30, 1.8, 18, 46], [97.28, 'd', -40, 1.8, 18, 46], [98.19, 'd', 40, 2.0, 16, 46],
  [99.16, [4, 0, 4], 0, 52, 68, 50, 1], [100.0, [4, 0, 4], 8, 56, 70, 50, 1],
  [101.563, 'dn', 0, 0.42, 4, 44, 1], [102.585, 'dn', 30, 0.34, 2, 44, 1],
  [103.838, 'dh', -20, 0.55, 6, 44, 1], [104.79, 'dn', 15, 0.32, 3, 44, 1], [105.626, 'dh', 25, 0.6, 8, 44, 1],
  [END_T, 'dh', 5, 0.5, 6, 44, 1], [108.0, 'dh', -12, 0.42, 4, 44, 1],
];
const VAR = [[0, 1, 0], [35, 0.85, 6], [-30, 1.15, -4], [45, 0.9, 8], [-40, 1.1, -3]];
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const d = dogAt(t), fx = Math.sin(d.rot), fz = Math.cos(d.rot);
  const hy = d.y + 0.47 - d.lie * 0.16 + d.sit * 0.03 - d.sniff * 0.15 + d.headUp * 0.04 - d.dig * 0.05;
  if (f === 'dh') return [d.x + fx * 0.32, hy, d.z + fz * 0.32];
  if (f === 'dn') return [d.x + fx * 0.42, hy - 0.04, d.z + fz * 0.42];
  return [d.x + fx * 0.05, d.y + 0.28 - d.lie * 0.14, d.z + fz * 0.05];
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * PI / 180, e = el * PI / 180, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, base[1] + Math.sin(e) * dist, base[2] + Math.cos(yaw) * h];
}
const inBox = (p, x0, x1, y0, y1, z0, z1) => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1;
// Gebäude (grob, wie hund.js)
const BL = [];
{ const add = (x0, x1, z0, z1, h = 17) => BL.push([x0, x1, 0, h, z0, z1]);
  add(-24.3, -4.3, -3.2, 4.2); add(4.3, 27.5, -3.2, 4.2); add(-4.3, 4.3, -3.2, 4.2, 14.5);
  add(-24.3, -18.3, -24, -3.2); add(21.5, 27.5, -24, -3.2); add(-18.3, 21.5, -24, -17);
  for (const [z0, z1] of [[14.8, 23.4], [28.6, 37], [42, 52]]) for (const [a, b] of [[-24.3, -8.5], [-3.5, 19.5], [24.5, 27.5]]) add(a, b, z0, z1);
  for (const [z0, z1] of [[-24, -3.2], [14.8, 30], [36, 52]]) add(40, 66, z0, z1);
  for (const [z0, z1] of [[-60, -40], [-28, -3.2], [14.8, 40]]) add(-88, -64, z0, z1); }
const APT = p => inBox(p, -4.0, 4.0, FY - 0.1, FY + WH + 0.1, -3.0, 4.0);
const FURN = [[3.0, 4.0, 0, Y + 0.95, -0.7, 1.55], [PART() - 0.1, PART() + 0.55, 0, Y + 2.1, -1.95, -0.25], [PART() - 0.1, PART() + 0.6, 0, Y + 1.15, 1.6, 3.2],
  [2.05, 3.15, 0, Y + 0.85, -2.6, -1.45], [3.3, 3.8, 0, Y + 1.5, 3.2, 3.8], [-4.0, -3.55, 0, Y + 1.8, 1.2, 2.3], [3.4, 3.8, 0, Y + 1.9, -2.8, -2.4]];
function PART() { return -1.6; }
const blocked = (p, tg, t) => {
  if (p[1] < 0.08) return true;
  { const d = dogAt(t); if (Math.hypot(p[0] - d.x, p[2] - d.z) < 0.42 && p[1] < d.y + 0.6) return true; }
  const tIn = tg && APT(tg), pIn = APT(p);
  const tBal = tg && inBox(tg, 0.2, 3.0, FY - 0.2, FY + 2.5, -4.8, -3.0);
  if (tIn && !tBal) {
    if (!pIn) return true;
    if (!inBox(p, -3.85, 3.85, FY + 0.12, FY + WH - 0.15, -2.85, 3.85)) return true;
    const tFlur = tg[0] < -1.6, pFlur = p[0] < -1.6;
    if (Math.abs(p[0] - (-1.6)) < 0.2) return true;
    if (tFlur !== pFlur) return true;
    for (const b of FURN) if (inBox(p, ...b)) return true;
    if (t > 77.7 && inBox(p, -1.45, -0.25, 0, FY + 0.75, -3.0, -2.1)) return true;
    return false;
  }
  if (tBal) {   // Balkon: Kamera auf dem Balkon, im Wohnzimmer (durch die Tür) oder darüber im Hof
    if (inBox(p, 0.35, 2.85, FY + 0.15, FY + 2.6, -4.65, -3.05)) return false;
    if (p[2] < -4.8 && p[1] > FY + 1.2 && p[1] < 12) return false;
    return true;
  }
  if (pIn) return true;
  if (inBox(p, -4.3, 4.3, 0, 14.6, -3.2, 4.25)) return true;
  for (const b of BL) if (inBox(p, b[0] - 0.3, b[1] + 0.3, b[2], b[3] + 0.5, b[4] - 0.3, b[5] + 0.3)) return true;
  return false;
};
const occluded = (p, tg) => { for (let i = 1; i < 14; i++) { const u = i / 14, q = [lerp(p[0], tg[0], u), lerp(p[1], tg[1], u), lerp(p[2], tg[2], u)];
  if (!APT(tg) && APT(q)) return true;
  if (APT(tg)) { for (const b of FURN) { if (inBox(tg, b[0] - 0.05, b[1] + 0.05, b[2], b[3] + 0.3, b[4] - 0.05, b[5] + 0.05)) continue; if (inBox(q, ...b)) return true; } if (Math.abs(q[0] + 1.6) < 0.08 && !(q[2] > -0.5 && q[2] < 0.6)) return true; }
  else for (const b of BL) if (inBox(q, ...b)) return true; } return false; };
export const SHOTS = [];
const follow = f => typeof f === 'string';
export const HARD = [...new Set([...D0.filter(k => k.tp).map(k => k.t), 4.226, 88.664, 91.021, 92.38, 94.191, 99.16, END_T])].sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
for (const p of PLAN) {
  const [, focus, yaw, dist, el, fov = 44, novar = 0] = MAIN[p.mi], k = p.k;
  const v = novar ? [k % 2 ? 14 : 0, k % 2 ? 0.88 : 1, 0] : VAR[k % VAR.length];
  const rel = typeof focus === 'string' ? dogAt(p.t0 + 0.001).rot * 180 / PI : 0;
  const s = { t0: p.t0, t1: p.t1, focus, yaw: yaw + rel + v[0], dist: dist * v[1], el: Math.max(-12, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) };
  const f0 = focusPos(focus, s.t0 + 0.001), f1 = focusPos(focus, s.t1 - 0.01);
  let ok = false; const y0 = s.yaw;
  for (const [del, dm] of [[0, 1], [10, 1], [20, 1], [10, 0.8], [0, 0.7], [30, 0.8], [-10, 0.8], [20, 0.6], [35, 0.55]]) {
    for (const cand of [y0, y0 - v[0], y0 + 20, y0 - 20, y0 + 40, y0 - 40, y0 + 70, y0 - 70, y0 + 110, y0 - 110, y0 + 180]) {
      const el = Math.min(80, s.el + del), dd = s.dist * dm;
      const pa = rawPos(f0, cand, el, dd * 1.07), pb = rawPos(f1, cand + s.dir * 7, el, dd * 0.95);
      if (!blocked(pa, f0, s.t0) && !blocked(pb, f1, s.t0) && !occluded(pa, f0) && !occluded(pb, f1)) { s.yaw = cand; s.el = el; s.dist = dd; ok = true; break; }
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
  const f0 = focusPos(s.focus, s.t0 + 0.001), ft = focusPos(s.focus, t);
  const kk = 0.7;
  const base = follow(s.focus) ? [lerp(f0[0], ft[0], kk), lerp(f0[1], ft[1], 0.5), lerp(f0[2], ft[2], kk)] : f0;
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
  // Einzug: Box
  s.crate = t < 4.226 ? 1 : 0; s.crateDoor = R(t, 1.75, 2.25); s.crateWobble = t < 1.6 ? Math.sin(toNew(t) * 16) * 0.025 : 0;
  // Schuh + Erde
  s.shoe = t >= 16.602 && t < 18.216 ? 1 : 0;
  s.soil = [0, 1, 2, 3, 4].map(k => R(t, 56.3 + k * 0.35, 56.5 + k * 0.35));
  // Schnüffelteppich
  s.smBase = R(t, 20.4, 21.3);
  s.smRows = [0, 1, 2, 3, 4, 5, 6].map(r => R(t, 22.8 + r * 0.31, 23.15 + r * 0.31));
  s.kibble = Array.from({ length: 14 }, (_, k) => R(t, 25.9 + k * 0.09, 26.25 + k * 0.09) * (t > 32.31 ? 1 - R(t, 32.4 + (k % 7) * 0.12, 32.6 + (k % 7) * 0.12) : 1));
  // Kartons
  s.cartons = Array.from({ length: 10 }, (_, k) => { const a = 35.1 + k * 0.2;
    const fl = k === 7 ? R(t, 38.65, 39.0) * (1 - R(t, 42.2, 42.55)) : R(t, a + 0.35, a + 0.6);
    return { floor: R(t, a, a + 0.15), walls: R(t, a + 0.08, a + 0.4), flaps: fl }; });
  s.treat = R(t, 37.9, 38.5);
  // Napf + Futterbrett
  s.bowlFood = t < 43.966 ? 1 : 1 - U(t, 44.3, 46.5);
  s.fbBoard = R(t, 49.25, 49.85);
  s.fbPits = Array.from({ length: 12 }, (_, k) => R(t, 50.1 + k * 0.06, 50.3 + k * 0.06));
  s.fbFood = Array.from({ length: 12 }, (_, k) => R(t, 50.5 + k * 0.04, 50.7 + k * 0.04));
  s.fbLids = Array.from({ length: 12 }, (_, k) => R(t, 51.35 + k * 0.11, 51.6 + k * 0.11));
  s.fbOpen = Array.from({ length: 12 }, (_, k) => k === 4 ? UD(t, 53.1, 53.5, 54.3, 54.6) : k === 7 ? R(t, 54.75, 55.35) : k === 2 ? UD(t, 53.5, 53.9, 54.4, 54.7) : 0);
  // Buddelkiste
  s.digBoards = [0, 1, 2, 3].map(k => R(t, 60.9 + k * 0.25, 61.3 + k * 0.25));
  s.digLiner = R(t, 62.3, 62.5); s.sand = U(t, 62.8, 64.1);
  s.toy = R(t, 64.45, 64.95); s.heaps = [0, 1, 2].map(k => R(t, 65.0 + k * 0.18, 65.35 + k * 0.18));
  // Höhle
  s.denBase = R(t, 77.85, 78.45); s.denWalls = [0, 1, 2].map(k => R(t, 79.05 + k * 0.28, 79.45 + k * 0.28));
  s.denRoof = R(t, 80.15, 80.75); s.cushion = R(t, 81.1, 81.5); s.blanket = R(t, 81.6, 81.95);
  // Wohnungstür
  s.fdoor = UD(t, 72.3, 72.65, 73.1, 73.45) * 0.7;
  // Routen
  s.routes = { a: U(t, 91.0, 92.3), b: U(t, 92.4, 93.95), c: U(t, 94.2, 96.2) };
  s.dog = dogAt(t);
  s.cam = camAt(t);
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', F = [540, t < 8.3 ? 720 : 640];
  lab(4.3, 5.9, { text: 'kein Garten', screen: F, color: RED, scale: 1.15 });
  lab(9.2, 10.95, { text: 'langweilig', screen: F, color: RED, scale: 1.2 });
  lab(11.7, 13.85, { text: 'die Nase!', screen: F, color: GRN, scale: 1.3 });
  lab(15.0, 16.55, { text: 'hellwach', screen: F, color: RED, scale: 1.2 });
  lab(17.2, 18.15, { text: 'angekaut', screen: F, color: RED, scale: 1.2 });
  lab(27.9, 30.7, { text: '10 Min. Schnüffeln', sub: '= 1 Std. Spaziergang', screen: F, color: BLUE, scale: 1.05 });
  lab(33.0, 34.85, { text: 'sofort', screen: F, color: RED, scale: 1.3 });
  lab(35.9, 37.25, { text: '10 Kartons', screen: F, scale: 1.15 });
  lab(37.4, 39.9, { text: 'nur 1 Leckerli', screen: F, color: GRN, scale: 1.1 });
  lab(44.4, 46.9, { text: `${Math.min(10, Math.max(0, Math.floor(U(t, 44.3, 46.5) * 10 + 0.001)))} Sek.`, screen: F, color: RED, scale: 1.4 });
  lab(50.1, 51.1, { text: '12 Mulden', screen: F, scale: 1.1 });
  lab(51.4, 52.95, { text: 'Klappen + Schieber', screen: F, scale: 1.0 });
  lab(56.0, 58.4, { text: 'buddeln!', screen: F, color: RED, scale: 1.2 });
  lab(62.9, 64.3, { text: '100 L Sand', screen: F, scale: 1.15 });
  lab(67.6, 69.9, { text: 'bis 18 Std.', sub: 'Ruhe am Tag', screen: F, color: BLUE, scale: 1.2 });
  lab(72.3, 73.7, { text: 'laut & unruhig', screen: F, color: RED, scale: 1.1 });
  lab(85.0, 86.95, { text: 'jeden Tag gleich', screen: F, color: RED, scale: 1.05 });
  lab(87.3, 88.6, { text: 'kennt jeden Pfahl', screen: F, color: RED, scale: 1.0 });
  lab(96.5, 99.1, { text: 'neue Gerüche', sub: '= neue Zeitung', screen: F, color: GRN, scale: 1.1 });
  [[30.871, 32.29, 'Schnüffelteppich'], [41.819, 43.95, 'Suchstrecke'], [54.683, 55.88, 'Futterbrett'], [66.014, 67.17, 'Buddelkiste'], [83.127, 84.78, 'Rückzugsort'], [99.16, 101.5, 'Gassi-Plan']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: 1.2 }));
  s.labels = Lb.filter(l => l.text);
  s.dayLabels = [['Mo', 'Park', '#7fd04a', [-38, 0.5, -16], R(t, 91.1, 91.5)], ['Di', 'Kanal', '#3fa9f5', [37.6, 0.5, -16], R(t, 92.5, 92.9)], ['Mi', 'Bäcker', '#ff9f1a', [8, 0.5, 26], R(t, 94.3, 94.7)]]
    .filter(d => t >= 91.0 && t < 101.5 && !(t >= 96.408 && t < 99.16)).map(d => ({ txt: d[0], sub: d[1], col: d[2], p: d[3], k: d[4] }));
  s.meas = [];
  // Titel (Hook)
  s.title = t < 8.3 ? 1 - R(t, 8.0, 8.3) : 0;
  s.fluff = s.shoe;
  s.soilFly = t >= 56.0 && t < 58.47 ? 1 : 0;
  s.sandFly = t >= 66.014 && t < 67.18 ? 1 : 0;
  s.zzz = (t >= 67.186 && t < 72.3) || (t >= 83.127 && t < 84.79) ? 1 : 0;
  s.sniffLines = (t >= 11.041 && t < 13.9) || (t >= 27.794 && t < 30.86) || (t >= 101.563 && t < 103.83) ? 1 : 0;
  s.count = t >= 103.838 && t < END_T ? R(t, 103.838, 104.8) : 0;
  s.you = t >= 105.626 && t < END_T ? R(t, 105.626, 105.9) : 0;
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  return s;
}
