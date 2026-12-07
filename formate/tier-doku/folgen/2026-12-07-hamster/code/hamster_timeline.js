// Tier-Doku #9 – Hamster: Timeline (Zeiten = Roh-Voice-over words.json; alle Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 89.106;                 // „Folg mir …“
export const DURATION = 90.79 + 0.27;        // Video endet ~0,27 s nach „Bewohner!“
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
// Layout (muss zu hamster.js passen)
const GEH = { x0: -1.3, x1: -0.1, z0: -2.93, z1: -2.33, h: 0.75 }, GB = 0.04;
const DESK = { x0: -1.3, x1: -0.1, z0: -2.95, z1: -2.35, h: 0.74 };
const BED = { x0: -3.42, x1: -1.45, z0: -2.95, z1: -1.72 }, AIR = { x: -4.2, z: -0.95 };
const WHEEL0 = { x: 0.45, z: -1.6 }, WHEEL1 = { x: -0.31, z: -2.6 }, WCY = 0.19, WR = 0.15;
const NAPF = { x: -0.72, z: -2.47 }, HAY = { x: -0.56, z: -2.48 }, HOUSE = { x: -1.12, z: -2.76 }, SAND = { x: -1.11, z: -2.46 };
const ROLL2 = { x: -0.74, z: -2.45 };
const MINI = { x: -0.65, y: 0.744 + 0.004 + 0.175, z: -2.6 }, MINI_R = 0.1;
const BOX = { x: 0.35, z: -1.25 };
export const NIGHT = [74.594, END_T];

// ---------------- Einstreu / Bodenhöhe ----------------
const LAYER = [[35.3, 36.1], [36.3, 37.05], [37.25, 38.6]];
export const bedLevelAt = t => LAYER.reduce((s, [a, b]) => s + 0.1 * R(t, a, b), 0);
const TOP = GB + 0.003 + 0.3;               // Oberfläche der Einstreu (voll)
const inWheel = (t) => (t >= 15.035 && t < 16.393) || (t >= 18.483 && t < 29.501) || (t >= 34.621 && t < 39.102) || (t >= NIGHT[0] && t < END_T);
export const wheelPos = t => {
  if (t < 27.91) return { x: WHEEL0.x, y: 0, z: WHEEL0.z };
  return { x: WHEEL1.x, y: GB + 0.003 + bedLevelAt(t), z: WHEEL1.z };
};

// ---------------- Hamster ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const RUNW = (t, tp = true, o = {}) => { const w = t < 27.91 ? { x: WHEEL0.x, z: WHEEL0.z } : WHEEL1; return K(t, w.x, null, w.z + 0.005, { tp, rot: PI / 2, run: 1, wheel: 1, ...o }); };
const H0 = [
  // 0: im Mini-Rad, krummer Rücken
  // Intro: wird aus dem Karton ins Zimmer gelassen
  K(0, BOX.x, -0.05, BOX.z, { rot: 0.35, up: 1, head: 0.2 }), K(0.25, BOX.x, -0.05, BOX.z, { rot: 0.35, up: 1, head: 0.2 }), K(0.75, BOX.x, 0.012, BOX.z, { rot: 0.35, up: 1, head: 0.1, sniff: 1 }), K(1.52, BOX.x, 0.02, BOX.z + 0.01, { rot: 0.45, up: 1, head: 0.0, sniff: 1, look: 0.3 }),
  K(1.533, MINI.x, MINI.y - MINI_R + 0.004, MINI.z, { tp: true, rot: PI / 2, run: 1, bend: 1, scale: 0.85, mini: 1 }), K(7.95, MINI.x, MINI.y - MINI_R + 0.004, MINI.z, { rot: PI / 2, run: 1, bend: 1, scale: 0.85, mini: 1 }),
  // 1: sitzt am Boden und schaut beim Bau zu
  K(7.96, 0.12, 0, -1.3, { tp: true, rot: 2.3, head: -0.15, sniff: 1 }), K(12.5, 0.12, 0, -1.3, { rot: 2.3, head: -0.35, sniff: 1 }), K(14.99, 0.12, 0, -1.3, { rot: 2.25, head: -0.3 }),
  // ... läuft im neuen Rad (gerader Rücken)
  RUNW(15.035), RUNW(16.39, false),
  // 2: zurück im Käfig: Rad passt nicht
  K(16.393, -0.86, 0.744 + 0.004 + 0.07, -2.6, { tp: true, rot: 0.5, look: 0.2, head: 0.1 }), K(18.48, -0.86, 0.744 + 0.004 + 0.07, -2.6, { rot: 0.5, look: -0.2 }),
  // ... rennt im großen Rad, während Käfig + Tisch rausfliegen und das Gehege entsteht
  RUNW(18.483), RUNW(27.9, false),
  // Gehege: Rad steht drin
  RUNW(27.91), RUNW(29.5, false),
  // 3: kratzt an der Scheibe, gräbt
  K(29.501, -0.8, GB + 0.003, GEH.z1 - 0.075, { tp: true, rot: 0, up: 1, scratch: 1 }), K(31.52, -0.8, GB + 0.003, GEH.z1 - 0.075, { rot: 0, up: 1, scratch: 1 }),
  K(31.533, -0.95, GB + 0.003, -2.62, { tp: true, rot: 0.6, dig: 1, head: 0.25 }), K(34.6, -0.95, GB + 0.003, -2.62, { rot: 0.6, dig: 1, head: 0.25 }),
  RUNW(34.621), RUNW(39.09, false),
  // 4: Buddelboden – schaut aus dem Loch
  K(39.102, -0.85, TOP - 0.062, -2.6, { tp: true, rot: 0.5, head: 0.15, sniff: 1 }), K(40.25, -0.85, TOP - 0.045, -2.6, { rot: 0.5, head: 0.1, sniff: 1 }),
  // Napf leer
  K(40.263, NAPF.x - 0.02, TOP, NAPF.z - 0.12, { tp: true, rot: 0.1, head: -0.35 }), K(42.37, NAPF.x - 0.02, TOP, NAPF.z - 0.12, { rot: 0.1, head: -0.3 }),
  // Backen voll
  K(42.376, -0.85, TOP, -2.62, { tp: true, rot: 0.25, head: 0.05 }), K(42.5, -0.85, TOP, -2.62, { rot: 0.25, head: 0.05 }), K(43.45, -0.85, TOP, -2.62, { rot: 0.25, head: 0.05, cheeks: 1 }), K(43.6, -0.85, TOP, -2.62, { rot: 0.25, cheeks: 1 }),
  // ... verschwindet im Loch (Vorrat liegt unten im Gang)
  K(43.607, -0.38, 0.072, GEH.z1 - 0.036, { tp: true, rot: -1.15, cheeks: 1, scale: 0.62, head: -0.1 }), K(45.57, -0.40, 0.072, GEH.z1 - 0.036, { rot: -1.15, cheeks: 1, scale: 0.62, head: -0.15 }),
  // kein Napf mehr – schaut zu
  K(45.581, -1.0, TOP, -2.5, { tp: true, rot: 1.25, head: -0.1, look: 0.2 }), K(47.6, -1.0, TOP, -2.5, { rot: 1.25, head: -0.1 }),
  K(47.612, -1.08, TOP, -2.55, { tp: true, rot: 1.35, head: -0.05 }), K(51.72, -1.08, TOP, -2.55, { rot: 1.35, head: -0.1, look: -0.2 }),
  // Futtersuche: schnüffelt im Heu
  K(51.734, HAY.x - 0.02, TOP, HAY.z - 0.115, { tp: true, rot: 0.1, head: -0.35, sniff: 1, cheeks: 0.35 }), K(53.39, HAY.x - 0.02, TOP, HAY.z - 0.115, { rot: 0.1, head: -0.4, sniff: 1, cheeks: 0.5 }),
  // 5: schläft offen im Hellen
  K(53.394, -0.98, TOP, -2.62, { tp: true, rot: -0.5, sleep: 1 }), K(55.55, -0.98, TOP, -2.62, { rot: -0.5, sleep: 1 }), K(55.75, -0.98, TOP, -2.62, { rot: -0.5, sleep: 0, head: 0.2 }), K(56.43, -0.98, TOP, -2.62, { rot: -0.5, sleep: 0, head: 0.25 }),
  // Haus wird gebaut
  K(56.405, -0.72, TOP, -2.6, { tp: true, rot: 0.9, head: 0.1, sniff: 1 }), K(60.2, -0.72, TOP, -2.6, { rot: 0.9, head: 0.1, sniff: 1 }), K(60.7, -0.72, TOP, -2.6, { rot: -2.3, head: -0.05 }), K(64.05, -0.72, TOP, -2.6, { rot: -2.3, head: 0.0 }),
  // schläft in der Klopapierrolle (Kopf drin, Po raus)
  // Schlafhaus: geht durch den linken Eingang hinein
  K(64.064, HOUSE.x - 0.0765, TOP, -2.5, { tp: true, rot: PI, scale: 0.85, run: 0.5 }), K(65.3, HOUSE.x - 0.0765, TOP, -2.7, { rot: PI, scale: 0.85, run: 0.5 }), K(65.68, HOUSE.x - 0.0765, TOP, -2.7, { rot: PI, scale: 0.85 }),
  // 6: fettiges Fell
  K(65.689, -1.05, TOP, -2.58, { tp: true, rot: 0.1, up: 0.35, scratch: 1, head: -0.2 }), K(69.97, -1.05, TOP, -2.58, { rot: 0.1, up: 0.35, scratch: 1, head: -0.2 }),
  K(69.984, -0.93, TOP, -2.56, { tp: true, rot: -1.05, head: -0.25 }), K(73.24, -0.93, TOP, -2.56, { rot: -1.1, head: -0.3 }),
  // Sandbad: wälzt sich
  K(73.247, SAND.x, TOP + 0.006 + 0.032, SAND.z, { tp: true, rot: 0.6, roll: 1, scale: 0.9 }), K(74.59, SAND.x, TOP + 0.006 + 0.032, SAND.z, { rot: 0.6, roll: 1, scale: 0.9 }),
  // 7: Nacht – rennt im Rad (bis zum Abspann)
  RUNW(NIGHT[0]), RUNW(END_T - 0.001, false),
  // Abspann: Nahaufnahmen, sitzt vorm Haus und kaut
  K(END_T, -0.86, TOP, -2.5, { tp: true, rot: 0.15, cheeks: 0.45, sniff: 1, head: 0.1 }), K(DURATION, -0.86, TOP, -2.5, { rot: 0.15, cheeks: 0.45, sniff: 1, head: 0.05, look: 0.15 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['run', 'bend', 'up', 'scratch', 'dig', 'sleep', 'cheeks', 'roll', 'head', 'look', 'sniff', 'scale', 'show'];
const DEF = { scale: 1, show: 1 };
function pathAt(P, t) {
  let i = P.findIndex(k => k.t > t); if (i < 0) i = P.length;
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), wheel: a.wheel || 0, mini: a.mini || 0 };
  const yOf = (k) => k.y == null ? wheelPos(t).y + WCY - WR + 0.004 : k.y;
  if (i >= P.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); return { ...out, x: a.x, y: yOf(a), z: a.z, rot: a.rot, walk: toNew(t) * (a.run ? 22 : 0) }; }
  const u = U(t, a.t, b.t), su = smooth(u);
  NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su));
  return { ...out, x: lerp(a.x, b.x, su), y: lerp(yOf(a), yOf(b), su), z: lerp(a.z, b.z, su), rot: lerpAngle(a.rot, b.rot, su), walk: toNew(t) * (a.run ? 22 : 0) };
}
export const hamAt = t => pathAt(H0, t);

// ---------------- Flugbahnen (Käfig, Tisch, Kissen, Decke) ----------------
function polyAt(P, u) { const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); L.push(l); tot += l; }
  let d = clamp01(u) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = clamp01(d / L[i]); return [lerp(P[i][0], P[i + 1][0], k), lerp(P[i][1], P[i + 1][1], k), lerp(P[i][2], P[i + 1][2], k)]; } d -= L[i]; } }
const CAGE_PATH = [[-0.75, 0.748, -2.6], [-0.75, 1.25, -2.4], [0.5, 1.25, -2.4], [0.5, 1.0, -3.3], [1.6, 0.6, -4.1], [1.6, 0.012, -4.1]];
const DESK_PATH = [[-0.7, 0, -2.65], [-0.7, 0.45, -2.1], [0.5, 0.45, -2.1], [0.5, 0.2, -3.4], [0.2, 0.2, -4.1], [0.2, 0.01, -4.1]];
const BZ = (BED.z0 + BED.z1) / 2;
const PIL_PATH = [[BED.x0 + 0.32, 0.44, BZ], [-3.0, 0.95, -2.1], [-3.2, 1.0, -1.15], [-3.95, 0.95, -1.15], [AIR.x, 0.4, AIR.z - 0.72], [AIR.x, 0.03, AIR.z - 0.72]];
const BLK_PATH = [[BED.x0 + 1.15, 0.44, BZ], [-2.6, 1.05, -1.9], [-3.2, 1.05, -1.15], [-3.95, 1.0, -1.15], [AIR.x, 0.45, AIR.z + 0.25], [AIR.x, 0.03, AIR.z + 0.25]];

// ---------------- Kamera ----------------
const Hf = 'h', HH = 'hh';
const MINIC = [MINI.x, MINI.y - 0.01, MINI.z], DESKC = [-0.7, 0.85, -2.6], WH0C = [WHEEL0.x, 0.2, WHEEL0.z];
const GEHC = [-0.7, 0.35, -2.63], GFRONT = [-0.7, 0.2, -2.45], ROOMC = [-0.9, 0.6, -2.0];
const W1C = () => [WHEEL1.x, 0.0, WHEEL1.z];
const HOUSEC = [HOUSE.x, TOP + 0.06, HOUSE.z], SANDC = [SAND.x, TOP + 0.04, SAND.z], FOODC = [-0.68, TOP + 0.04, -2.6];
const BEDC = [-2.5, 0.55, -2.35], HALLC = [AIR.x, 0.15, AIR.z - 0.3], DOORC = [-3.4, 0.8, -1.2];
// [t, focus, yaw°, dist, elev°, fov, novar]
const MAIN = [
  [0.0, [BOX.x, 0.08, BOX.z], 25, 0.9, 26, 44, 1], [1.533, MINIC, -15, 0.72, 14, 44, 1], [2.4, HH, 25, 0.5, 10, 44, 1], [3.239, DESKC, 15, 1.2, 18, 44], [3.9, HH, 35, 0.48, 6, 44, 1],
  [4.609, Hf, 10, 0.62, 6, 44, 1], [5.48, Hf, 30, 0.56, 6, 44, 1], [6.3, MINIC, -10, 0.72, 16, 44, 1],
  [7.96, [0.25, 0.15, -1.45], 20, 1.3, 20, 46], [8.8, [WHEEL0.x, 0.12, WHEEL0.z], 25, 0.85, 14, 44], [9.5, [WHEEL0.x, 0.19, WHEEL0.z], 0, 0.95, 6, 44, 1],
  [10.38, HH, 160, 0.4, 10, 44], [11.355, WH0C, 45, 0.6, 8, 44], [12.55, WH0C, 10, 0.75, 10, 44, 1], [13.6, WH0C, -25, 0.8, 12, 44], [14.3, WH0C, 20, 1.2, 22, 44, 1],
  [15.035, Hf, 10, 0.55, 6, 44], [15.6, WH0C, 30, 0.9, 14, 44, 1],
  [16.393, [-0.75, 0.88, -2.6], 10, 0.75, 10, 44], [17.1, [-0.7, 0.5, -2.2], 35, 1.7, 14, 46], [17.716, [-0.55, 0.45, -2.15], -20, 1.5, 6, 46, 1],
  [18.483, [0.3, 1.0, -2.7], 25, 3.0, 18, 46], [19.4, [0.6, 0.8, -3.6], 160, 3.4, 22, 46], [19.911, [-0.2, 0.6, -2.6], 30, 3.2, 20, 46], [20.6, [0.5, 0.5, -3.6], 170, 3.6, 24, 46],
  [21.3, Hf, 30, 0.5, 8, 44], [21.919, GEHC, 20, 1.9, 26, 46], [22.6, [-0.7, 0.05, -2.63], 40, 1.2, 24, 44, 1],
  [23.127, GEHC, 10, 2.0, 16, 46], [23.7, [-1.3, 0.4, -2.33], 50, 1.1, 12, 44], [24.172, GEHC, -15, 1.8, 20, 46],
  [24.822, GEHC, 15, 1.9, 40, 46], [25.6, [-0.7, 0.72, -2.63], 30, 1.1, 34, 44, 1], [26.68, GFRONT, 0, 2.2, 18, 46],
  [27.91, GEHC, 20, 2.3, 22, 46], [28.4, Hf, 15, 0.6, 8, 44],
  [29.501, HH, 0, 0.36, 4, 44], [30.1, Hf, 35, 0.48, 10, 44, 1], [30.7, HH, -20, 0.32, 0, 44, 1],
  [31.533, Hf, 30, 0.6, 30, 44], [32.4, Hf, -10, 0.45, 14, 44, 1], [33.263, GEHC, 15, 1.6, 20, 46],
  [34.621, GEHC, 10, 1.6, 16, 46], [35.3, [-0.7, 0.12, -2.4], 20, 0.95, 6, 44], [36.258, [-0.7, 0.22, -2.4], -15, 1.0, 8, 44, 1], [37.245, GEHC, 25, 1.6, 14, 46], [38.0, [-1.0, 0.2, -2.4], 20, 1.1, 8, 44],
  [39.102, HH, 20, 0.36, 22, 44], [39.6, [-0.7, 0.2, -2.4], 10, 1.3, 8, 46],
  [40.263, [NAPF.x, TOP + 0.03, NAPF.z], 20, 0.5, 30, 44], [41.134, HH, 160, 0.4, 16, 44], [41.7, [NAPF.x, TOP + 0.02, NAPF.z], -20, 0.35, 40, 44, 1],
  [42.376, HH, 0, 0.3, 6, 44], [43.0, HH, 25, 0.27, 4, 44, 1],
  [43.607, [-0.43, 0.11, -2.33], 8, 0.42, 4, 44, 1],
  [45.581, [NAPF.x, TOP + 0.03, NAPF.z], 15, 0.55, 25, 44], [46.4, Hf, 30, 0.5, 14, 44],
  [47.612, FOODC, 10, 0.9, 26, 44], [48.3, FOODC, -20, 0.75, 34, 44, 1], [49.238, [-0.64, TOP + 0.05, -2.78], 20, 0.55, 20, 44], [50.027, [HAY.x, TOP + 0.04, HAY.z], -10, 0.5, 22, 44],
  [50.561, [-0.82, TOP + 0.05, -2.48], 15, 0.55, 18, 44], [51.2, FOODC, 5, 1.0, 22, 44],
  [51.734, HH, 30, 0.34, 10, 44], [52.4, GEHC, 15, 1.4, 22, 46],
  [53.394, Hf, -40, 0.45, 30, 44], [54.2, GEHC, -10, 2.4, 18, 46], [54.868, Hf, -55, 0.4, 20, 44, 1], [55.6, HH, -40, 0.3, 8, 44],
  [56.405, [-0.70, TOP + 0.075, -2.54], 65, 0.38, 20, 44], [57.3, [-0.98, TOP + 0.05, -2.62], -15, 0.8, 22, 44], [58.513, [-0.9, TOP + 0.05, -2.65], -30, 0.6, 18, 44], [60.504, HOUSEC, -25, 0.7, 20, 44], [61.406, HOUSEC, -10, 0.7, 18, 44, 1],
  [62.647, HOUSEC, -30, 0.75, 16, 44, 1], [63.3, HOUSEC, -15, 0.6, 14, 44, 1],
  [64.064, [HOUSE.x - 0.07, TOP + 0.05, -2.6], -10, 0.55, 14, 44, 1], [64.75, [HOUSE.x - 0.07, TOP + 0.05, -2.62], 20, 0.75, 22, 44, 1],
  [65.689, HH, -30, 0.32, 6, 44], [66.5, Hf, -50, 0.42, 14, 44, 1], [67.279, HH, -25, 0.3, 4, 44], [68.15, Hf, -45, 0.5, 20, 44, 1],
  [69.984, SANDC, 20, 0.7, 26, 44], [70.913, SANDC, -15, 0.5, 30, 44, 1], [71.621, SANDC, 30, 0.45, 22, 44], [72.4, SANDC, 0, 0.55, 40, 44, 1],
  [73.247, Hf, 25, 0.4, 26, 44], [73.885, SANDC, -20, 0.6, 30, 44, 1],
  [74.594, [-1.2, 0.6, -2.4], 15, 4.2, 26, 46], [75.4, Hf, 20, 0.5, 8, 44], [75.987, [WHEEL1.x, 0.55, WHEEL1.z], -20, 0.7, 10, 44, 1],
  [76.486, Hf, 40, 0.45, 6, 44], [77.287, [-1.45, 0.4, -2.35], 15, 2.3, 24, 46], [77.879, [BED.x0 + 0.4, 0.65, BZ], 70, 0.9, 14, 44],
  [78.506, BEDC, 25, 2.8, 30, 46], [79.702, [-3.0, 0.7, -2.0], 40, 2.3, 22, 46], [80.41, DOORC, 60, 2.3, 18, 46, 1],
  [81.118, [-3.0, 0.7, -1.8], 30, 2.6, 24, 46], [81.919, HALLC, 80, 1.9, 22, 46], [82.697, HALLC, 70, 3.4, 70, 46], [83.4, HALLC, 95, 2.0, 24, 46, 1],
  [84.16, HALLC, 70, 3.6, 72, 46], [84.868, [AIR.x, 0.3, AIR.z - 0.6], 80, 1.3, 30, 44],
  [85.635, Hf, 15, 0.5, 8, 44], [86.296, [-0.7, 0.6, -2.3], 20, 2.6, 20, 46], [87.063, Hf, -20, 0.42, 4, 44, 1], [87.91, [WHEEL1.x, 0.55, WHEEL1.z], 10, 0.8, 12, 44],
  [END_T, HH, 5, 0.27, 6, 44, 1],
];
const VAR = [[0, 1, 0], [35, 0.85, 6], [-30, 1.15, -4], [45, 0.9, 8], [-40, 1.1, -3]];
const DE = [0.001, 0.001, 0.001];
export function focusPos(f, t) {
  if (f === Hf || f === HH) {
    const h = hamAt(t), s = h.scale || 1;
    if (h.wheel && f === Hf) return [h.x, h.y + 0.05, h.z];
    if (f === Hf) return [h.x, h.y + 0.045 * s, h.z];
    return [h.x + Math.sin(h.rot) * 0.06 * s, h.y + (0.075 + 0.05 * (h.up || 0)) * s, h.z + Math.cos(h.rot) * 0.06 * s];
  }
  void DE; return f;
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * PI / 180, e = el * PI / 180, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, base[1] + Math.sin(e) * dist, base[2] + Math.cos(yaw) * h];
}
const inBox = (p, x0, x1, y0, y1, z0, z1) => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1;
const blocked = (p, tg) => {
  const outside = tg && tg[2] < -3.15;
  const hall = tg && tg[0] < -3.5;
  if (inBox(p, -3.7, 3.7, -3.1, 2.62, -3.2, -2.95)) return true;           // Hinterwand
  if (!outside && p[2] < -3.0 && p[1] < 2.7) return true;
  if (inBox(p, -3.7, -3.45, -3.1, 2.62, -3.2, 3.2) && !(hall && p[1] > 2.7)) return true;
  if (p[0] < -3.5 && p[1] < 2.7) return true;                               // Flur nur von oben
  if ((p[0] > 3.45 || p[2] > 2.95) && p[1] < 0.75) return true;
  if (p[1] < 0.03) return true;
  if (Math.hypot(p[0] + 1.6, p[1] - 1.5, p[2] + 7.2) < 2.6) return true;
  if (inBox(p, GEH.x0 - 0.03, GEH.x1 + 0.03, -1, GEH.h + 0.05, GEH.z0 - 0.03, GEH.z1 + 0.03)) return true;
  if (inBox(p, BED.x0, BED.x1 + 0.05, -1, 0.85, BED.z0, BED.z1 + 0.05)) return true;
  if (inBox(p, 3.0, 3.5, -1, 1.1, 0.75, 2.15)) return true;
  if (inBox(p, 2.15, 3.05, -1, 0.75, 2.35, 2.9)) return true;
  if (inBox(p, 1.2, 1.7, -1, 1.0, -2.95, -2.45)) return true;                  // Pflanze
  if (outside && inBox(p, -0.6, 2.6, -0.3, 1.1, -4.75, -3.0)) return true;
  return false;
};
const OCC = [[BED.x0, BED.x1, 0, 0.75, BED.z0, BED.z1], [3.0, 3.5, 0, 1.1, 0.75, 2.15], [2.2, 3.0, 0, 0.7, 2.37, 2.83]];
const occluded = (p, tg) => { for (let i = 1; i < 12; i++) { const u = i / 12, q = [lerp(p[0], tg[0], u), lerp(p[1], tg[1], u), lerp(p[2], tg[2], u)];
  for (const b of OCC) { if (inBox(tg, b[0] - 0.05, b[1] + 0.05, b[2] - 0.05, b[3] + 0.1, b[4] - 0.05, b[5] + 0.05)) continue; if (inBox(q, ...b)) return true; } } return false; };
export const SHOTS = [];
const follow = f => typeof f === 'string';
export const HARD = [...H0.filter(k => k.tp).map(k => k.t), NIGHT[0], END_T];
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
  // 0/1: Laufrad-Bau
  s.wheelOn = t >= 7.96 ? 1 : 0;
  s.wStand = R(t, 8.85, 9.15); s.wPost = R(t, 9.05, 9.45); s.wBack = R(t, 9.5, 10.0);
  s.wHub = R(t, 11.4, 11.95);
  s.wSpokes = U(t, 12.55, 13.2);
  s.wRim = U(t, 13.6, 14.72); s.wLip = R(t, 14.7, 14.95);
  s.wheelPos = wheelPos(t);
  const night = s.night;
  s.wSpin = inWheel(t) ? -toNew(t) * (night ? 9 : 6) : 0.3;
  s.miniSpin = t < 7.96 ? -toNew(t) * 11 : 0;
  // 2: Käfig + Tisch fliegen raus, Balkontür
  s.door = UD(t, 18.45, 18.85, 21.5, 21.9);
  s.cageFly = U(t, 18.75, 19.85); s.deskFly = U(t, 19.95, 21.2);
  s.cagePos = polyAt(CAGE_PATH, smooth(s.cageFly)); s.deskPos = polyAt(DESK_PATH, smooth(s.deskFly));
  // Gehege
  s.gBase = R(t, 22.0, 22.85);
  s.gPosts = [0, 1, 2, 3].map(k => R(t, 23.15 + k * 0.08, 23.45 + k * 0.08));
  s.gPanes = [0, 1, 2, 3].map(k => R(t, 23.35 + k * 0.22, 23.85 + k * 0.22));
  s.gRails = R(t, 24.2, 24.45);
  s.lid = R(t, 24.9, 26.2);
  // 3: Einstreu
  s.layers = LAYER.map(([a, b]) => R(t, a, b));
  s.tunnels = UD(t, 39.1, 39.35, 45.6, 45.9);
  s.hole = t >= 39.102 && t < 40.263 ? 1 : 0;
  // 4: Napf + Futtersuche
  s.napf = t < 40.263 ? 0 : 1 - R(t, 45.95, 46.35);
  s.napfFood = 0;
  s.seeds = U(t, 48.3, 49.1);
  s.corks = [R(t, 49.25, 49.8), R(t, 49.45, 50.0)];
  s.hay = U(t, 50.05, 50.5);
  s.rolls = [0, 1, 2].map(k => R(t, 50.62 + k * 0.22, 50.9 + k * 0.22));
  // 5: Haus
  s.hWalls = [0, 1, 2, 3].map(k => R(t, 60.55 + k * 0.15, 60.95 + k * 0.15));
  s.hInner = [R(t, 61.8, 62.2), R(t, 62.1, 62.5)];
  s.hRoof = R(t, 63.1, 63.6);
  s.hTag = 0;
  s.box = t < 1.533 ? 1 : 0; s.boxFlaps = R(t, 0.03, 0.45);
  // 6: Sandbad
  s.sbowl = R(t, 70.55, 70.95);
  s.sandFill = U(t, 71.75, 73.0); s.sandStream = t >= 71.7 && t < 73.05 ? 1 : 0;
  // 7: Mensch, Kissen, Decke, Luftmatratze
  s.person = t < 78.506 ? 1 : (t >= 84.16 ? 2 : 0);
  s.feetWiggle = t >= 77.287 && t < 78.506 ? 1 : 0;
  s.pilU = U(t, 79.9, 81.0); s.blkU = U(t, 81.2, 82.0);
  s.pilPos = polyAt(PIL_PATH, smooth(s.pilU)); s.blkPos = polyAt(BLK_PATH, smooth(s.blkU));
  s.air = R(t, 82.2, 83.95);
  // Akteure, Kamera
  s.ham = hamAt(t);
  s.cam = camAt(t);
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', F = [540, 440];
  lab(5.48, 7.6, { text: 'krummer Rücken', screen: F, color: RED, scale: 1.15 });
  lab(17.2, 18.4, { text: 'passt nicht!', screen: F, color: RED, scale: 1.3 });
  lab(29.8, 31.45, { text: 'kratz kratz', screen: F, scale: 1.1 });
  lab(32.4, 34.5, { text: 'Gänge', sub: 'bis 1 m tief', screen: F, scale: 1.2 });
  lab(40.9, 42.3, { text: 'leer!', screen: F, color: RED, scale: 1.4 });
  lab(42.6, 43.55, { text: 'Backen voll', screen: F, scale: 1.15 });
  lab(44.4, 45.5, { text: 'Vorrat', sub: 'im Versteck', screen: F, color: GRN, scale: 1.15 });
  lab(54.9, 56.3, { text: 'hell & laut', screen: F, color: RED, scale: 1.2 });
  lab(58.0, 59.75, { text: '4 Kammern', sub: 'mehrere Eingänge', screen: F, scale: 1.2 });
  lab(66.5, 67.2, { text: 'fettig', screen: F, color: RED, scale: 1.3 });
  lab(67.6, 69.8, { text: 'Wasser ✗', sub: 'Sand ✓', screen: F, color: BLUE, scale: 1.2 });
  lab(74.7, 76.4, { text: '3:00 Uhr', screen: F, color: BLUE, scale: 1.3 });
  lab(76.5, 77.25, { text: 'stundenlang', screen: F, color: BLUE, scale: 1.1 });
  lab(85.9, 87.85, { text: 'Wie weit pro Nacht?', screen: F, scale: 1.0 });
  [[15.035, 16.37, 'Laufrad'], [27.91, 29.48, 'Gehege'], [39.102, 40.24, 'Buddelboden'], [51.734, 53.37, 'Futtersuche'],
   [64.064, 65.62, 'Schlafhaus'], [73.247, 74.57, 'Sandbad'], [84.16, 85.6, 'Dein Bett']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.2 }));
  s.labels = Lb;
  // Maß-Linien (Weltkoordinaten)
  s.meas = [];
  const mk = (a, b, k, txt, off = [95, 0]) => { if (k > 0) s.meas.push({ a, b, k, txt, off }); };
  mk([WHEEL0.x - WR, WCY, WHEEL0.z - 0.06], [WHEEL0.x + WR, WCY, WHEEL0.z - 0.06], UD(t, 9.55, 9.9, 10.85, 11.1), '30 cm', [0, -70]);
  mk([GEH.x0, 0.02, GEH.z1 + 0.06], [GEH.x1, 0.02, GEH.z1 + 0.06], UD(t, 26.7, 27.1, 27.85, 28.0), '1,20 m', [0, -60]);
  mk([GEH.x0 - 0.05, GB, GEH.z1 + 0.04], [GEH.x0 - 0.05, TOP, GEH.z1 + 0.04], UD(t, 37.5, 37.9, 38.95, 39.1), '30 cm', [-120, 0]);
  // Titel (Hook) + Kilometer-Zähler
  s.title = t < 4.6 ? 1 - R(t, 4.3, 4.6) : 0;
  s.km = t >= 87.91 && t < END_T ? R(t, 87.91, 88.75) : 0;
  s.zzz = s.ham.sleep > 0.5 ? 1 : 0;
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  return s;
}
