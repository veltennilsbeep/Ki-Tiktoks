// Tier-Doku #17 – Degu: Timeline (Zeiten = Roh-Voice-over words.json; Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { FY, G, TB, EIN, EY, TOP, GI, ETA, WHEEL, BATH, RAUFE, TABLE, BOX } from './degu.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const POLL_T = 67.257;                // „Welches Tier soll als nächstes einziehen?“
export const END_T = 72.284;                 // „Folg mir …“
export const DURATION = 74.304 + 0.27;
export const OUTSIDE = [29.99, 31.0];        // Außen-Totale: Straße mit Straßenbahn am Morgen
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
const TY = FY + TABLE.h, BY = TY + 0.017;
export const LAYER_T = [[24.8, 25.65], [26.34, 26.76], [26.74, 27.16]];
export const floorY = t => TB + 0.1 * LAYER_T.reduce((s, [a, b]) => s + R(t, a, b), 0);
const BATHY = EY + 0.044;                    // Sandoberfläche
const WHY = WHEEL.y - WHEEL.r + 0.004;       // Lauffläche unten im Rad
const HOUSE = { x: (ETA.x0 + ETA.x1) / 2 + 0.03, y: ETA.y + 0.018, z: ETA.z0 + 0.12 };
export const HOLE = [-0.98, -2.22];

// ---------------- Degus ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const yF = 'F';               // Platzhalter: Boden im Gehege (steigt mit der Einstreu)
const bx = l => [BOX.x + 0.94 * l, BOX.z + 0.343 * l];   // Box-lokales x → Welt (Box um −0,35 rad gedreht)
const A1 = [
  // Einzug: in der Transportbox, Tür klappt auf, hüpft auf den Tisch
  K(0, ...[bx(-0.03)[0]], BY, bx(-0.03)[1], { rot: 1.22, sniff: 1 }), K(0.45, bx(-0.02)[0], BY, bx(-0.02)[1], { rot: 1.22, look: 0.2 }),
  K(1.15, 0.93, TY, 0.53, { rot: 1.22, walk: 1 }), K(1.6, 0.935, TY, 0.532, { rot: 1.3, look: -0.15 }),
  // schnuppert am Apfelschnitz – Obst ist falsch
  K(2.6, 0.94, TY, 0.53, { rot: 1.35, sniff: 1, headX: 0.25 }), K(3.5, 0.94, TY, 0.53, { rot: 1.35, sniff: 1, headX: 0.25 }),
  K(3.59, 0.9, TY, 0.6, { tp: true, rot: 2.6, look: 0.3 }), K(5.5, 0.9, TY, 0.6, { rot: 2.9, look: -0.2 }),
  // macht Männchen, schaut dich an
  K(5.6, 0.95, TY, 0.62, { tp: true, rot: 0.7, rear: 1, sniff: 1 }), K(7.7, 0.95, TY, 0.62, { rot: 0.75, rear: 1, look: 0.2 }),
  // am Futterbündel: kaut am Zweig
  K(7.755, 0.66, TY, 0.76, { tp: true, rot: -0.55, chew: 1 }), K(9.95, 0.66, TY, 0.76, { rot: -0.5, chew: 1, look: 0.1 }),
  // „zuerst braucht er ein Zuhause“: Männchen, schaut zur leeren Rückwand
  K(10.04, 0.78, TY, 0.66, { tp: true, rot: PI + 0.5, rear: 0.8, lookUp: 0.1 }), K(12.85, 0.78, TY, 0.66, { rot: PI + 0.45, rear: 0.8 }),
  K(12.887, 0.74, TY, 0.62, { tp: true, rot: PI + 0.42, rear: 0.5, lookUp: 0.05 }), K(15.35, 0.74, TY, 0.62, { rot: PI + 0.5, rear: 0.6, look: 0.2 }),
  // weg, während das Gehege entsteht
  K(15.418, 0, -50, 0, { tp: true, show: 0 }), K(18.5, 0, -50, 0, { show: 0 }),
  // nagt am Plastikhaus
  K(18.55, -0.775, TB, -2.13, { tp: true, rot: PI / 2, chew: 1, headX: 0.1 }), K(20.95, -0.775, TB, -2.13, { rot: PI / 2 - 0.1, chew: 1, headX: 0.05 }),
  K(21.0, -0.95, TB, -2.0, { tp: true, rot: 0.4, look: 0.25 }), K(22.4, -0.95, TB, -2.0, { rot: 0.45, look: -0.2 }),
  // kratzt auf dem glatten Boden
  K(22.51, -0.9, TB, -1.98, { tp: true, rot: -0.6, dig: 1 }), K(24.4, -0.9, TB, -1.98, { rot: -0.55, dig: 1 }),
  // Einstreu steigt unter ihm
  K(24.497, -1.0, yF, -1.98, { tp: true, rot: 0.3, look: 0.2 }), K(28.5, -1.0, yF, -1.98, { rot: 0.4, look: -0.2 }),
  // taucht aus dem Tunnel auf
  K(28.561, HOLE[0], EY - 0.075, HOLE[1], { tp: true, rot: 0.15 }), K(28.95, HOLE[0], EY - 0.012, HOLE[1] + 0.005, { rot: 0.15, sniff: 1 }), K(29.9, HOLE[0], EY - 0.012, HOLE[1] + 0.005, { rot: 0.1, look: 0.25 }),
  // tagsüber wach: rennt an der Scheibe hin und her
  K(31.0, -0.62, yF, -2.0, { tp: true, rot: -PI / 2, walk: 1 }), K(32.0, -0.92, yF, -2.0, { rot: -PI / 2, walk: 1 }),
  // schaut beim Laufrad-Bau zu
  K(32.055, -0.6, yF, -2.05, { tp: true, rot: -1.75, lookUp: 0.15 }), K(35.0, -0.6, yF, -2.05, { rot: -1.85, lookUp: 0.15, look: 0.2 }),
  // rennt im Rad
  K(35.051, WHEEL.x, WHY, WHEEL.z, { tp: true, rot: PI / 2, run: 1 }), K(39.4, WHEEL.x, WHY, WHEEL.z, { rot: PI / 2, run: 1 }),
  // fettiges Fell: putzt sich
  K(39.486, -0.75, yF, -1.95, { tp: true, rot: 0.3, groom: 1 }), K(40.7, -0.75, yF, -1.95, { rot: 0.35, groom: 1 }),
  // schnuppert an der Wasserschale
  K(40.751, -0.95, yF, -2.02, { tp: true, rot: PI / 2, sniff: 1, headX: 0.2 }), K(41.95, -0.95, yF, -2.02, { rot: PI / 2, sniff: 1, headX: 0.2 }),
  // schaut beim Sandbad-Bau zu
  K(42.086, -0.62, yF, -2.1, { tp: true, rot: -1.6, look: 0.1 }), K(45.9, -0.62, yF, -2.1, { rot: -1.5, look: -0.15 }),
  // wälzt sich im Sand
  K(46.103, BATH.x, BATHY, BATH.z, { tp: true, rot: 0.3, roll: 1 }), K(48.3, BATH.x, BATHY, BATH.z, { rot: 0.5, roll: 1 }),
  K(48.483, BATH.x, BATHY, BATH.z, { tp: true, rot: 0.2, groom: 0.3, look: 0.2 }), K(49.9, BATH.x, BATHY, BATH.z, { rot: 0.25, look: -0.1 }),
  // allein, traurig
  K(50.155, -0.7, yF, -2.0, { tp: true, rot: 0.2, sad: 1 }), K(53.8, -0.7, yF, -2.0, { rot: 0.1, sad: 1, look: -0.1 }),
  // zweiter Degu kommt
  K(53.882, -0.72, yF, -2.08, { tp: true, rot: 1.3, look: 0.1 }), K(55.55, -0.72, yF, -2.08, { rot: 1.25, sniff: 1 }),
  // schauen beim Etagen-/Hausbau zu
  K(55.635, -1.25, yF, -1.95, { tp: true, rot: 2.0, lookUp: 0.35 }), K(58.1, -1.25, yF, -1.95, { rot: 1.95, lookUp: 0.4 }),
  // schauen aus dem Schlafhaus
  K(58.178, HOUSE.x - 0.065, HOUSE.y - 0.008, HOUSE.z + 0.045, { tp: true, rot: 0, look: 0.15 }), K(59.5, HOUSE.x - 0.065, HOUSE.y - 0.008, HOUSE.z + 0.045, { rot: 0, look: -0.1 }),
  // „statt Obst“: vorne, schauen dich an
  K(59.629, -0.75, yF, -1.86, { tp: true, rot: 0.2, rear: 0.6 }), K(61.9, -0.75, yF, -1.86, { rot: 0.25, rear: 0.6, look: 0.15 }),
  // schauen beim Bau der Futterecke zu
  K(61.986, -1.2, yF, -1.98, { tp: true, rot: 1.4, lookUp: 0.2 }), K(65.5, -1.2, yF, -1.98, { rot: 1.45, lookUp: 0.1 }),
  // frisst Heu aus der Raufe
  K(65.609, -0.5, yF, -1.95, { tp: true, rot: PI / 2, rear: 0.7, chew: 1 }), K(67.2, -0.5, yF, -1.95, { rot: PI / 2, rear: 0.7, chew: 1 }),
  K(POLL_T, -0.5, yF, -1.95, { tp: true, rot: PI / 2 }),
  // Abspann: beide Köpfe nebeneinander
  K(END_T, -0.82, yF, -1.9, { tp: true, rot: 0.3, look: -0.1 }), K(DURATION, -0.82, yF, -1.9, { rot: 0.25, look: 0.12, lookUp: 0.08 }),
];
const A2 = [
  K(0, 0, -50, 0, { show: 0 }), K(53.8, 0, -50, 0, { show: 0 }),
  K(53.882, -0.42, yF, -1.92, { tp: true, rot: -2.2, walk: 1 }), K(54.9, -0.56, yF, -2.04, { rot: -1.9, walk: 1 }), K(55.55, -0.57, yF, -2.05, { rot: -1.85, sniff: 1 }),
  K(55.635, -1.36, yF, -2.0, { tp: true, rot: 1.9, lookUp: 0.35 }), K(58.1, -1.36, yF, -2.0, { rot: 1.85, lookUp: 0.3 }),
  K(58.178, HOUSE.x + 0.065, HOUSE.y - 0.008, HOUSE.z + 0.045, { tp: true, rot: 0, look: -0.15 }), K(59.5, HOUSE.x + 0.065, HOUSE.y - 0.008, HOUSE.z + 0.045, { rot: 0, look: 0.1 }),
  K(59.629, -0.55, yF, -1.98, { tp: true, rot: -0.15 }), K(61.9, -0.55, yF, -1.98, { rot: -0.1, look: -0.15 }),
  K(61.986, -1.3, yF, -2.05, { tp: true, rot: 1.3, lookUp: 0.15 }), K(65.5, -1.3, yF, -2.05, { rot: 1.35 }),
  K(65.609, -0.7, yF, -1.88, { tp: true, rot: PI / 2, chew: 1 }), K(67.2, -0.7, yF, -1.88, { rot: PI / 2, chew: 1 }),
  K(END_T, -0.72, yF, -1.97, { tp: true, rot: -0.25, look: 0.12 }), K(DURATION, -0.72, yF, -1.97, { rot: -0.1, look: -0.1 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'run', 'rear', 'dig', 'roll', 'sniff', 'look', 'lookUp', 'chew', 'sad', 'sleep', 'groom', 'show', 'headX', 'pitch'];
const DEF = { show: 1, sniff: 0.35 };
const yv = (y, t) => y === yF ? floorY(t) : y;
function animAt(A, t, seed) {
  let i = A.findIndex(k => k.t > t); if (i < 0) i = A.length;
  const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), seed };
  let x, y, z, rot;
  if (i >= A.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = yv(a.y, t); z = a.z; rot = a.rot || 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(yv(a.y, t), yv(b.y, t), lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}
export const deguAt = t => animAt(A1, t, 0);
export const degu2At = t => animAt(A2, t, 2.1);
export function headPos(c) { const up = c.rear || 0; return [c.x + Math.sin(c.rot) * (0.075 - up * 0.03), c.y + 0.075 + up * 0.05, c.z + Math.cos(c.rot) * (0.075 - up * 0.03)]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = f[0] === 'b' ? degu2At(t) : deguAt(t);
  if (f.length > 1 && f[1] === 'h') return headPos(a);
  return [a.x, a.y + 0.05, a.z];
}

// ---------------- Kamera (feste Positionen; was im Gehege passiert, wird IM Gehege gefilmt) ----------------
// [t, ziel, [x,y,z], fov]
const GC = [(G.x0 + G.x1) / 2, 0, (G.z0 + G.z1) / 2];
const IN = (x, y) => [x, 'IN', y];   // Innenkamera an der Frontscheibe: Höhe über dem aktuellen Boden
const MAIN = [
  [0.0, [BOX.x, TY + 0.1, BOX.z], [1.72, FY + 1.22, 1.32], 46], [0.6, 'ah', [1.36, TY + 0.2, 0.88], 44],
  [1.66, [0.97, TY + 0.06, 0.62], [1.62, TY + 0.32, 1.32], 44], [2.6, 'ah', [1.32, TY + 0.12, 0.3], 42],
  [3.587, 'ah', [1.25, TY + 0.14, 1.02], 44], [4.3, [0.97, TY + 0.07, 0.75], [0.45, TY + 0.32, 1.3], 46],
  [5.596, 'ah', [1.48, TY + 0.16, 0.92], 42], [6.6, 'a', [0.42, TY + 0.3, 1.2], 46],
  [7.755, 'ah', [0.98, TY + 0.14, 1.18], 44], [8.8, 'ah', [0.3, TY + 0.12, 1.12], 42],
  [10.043, [-0.9, FY + 0.75, -1.5], [2.35, FY + 2.05, 2.05], 62], [11.2, 'a', [1.15, TY + 0.35, 1.5], 48],
  [12.887, [-0.6, FY + 0.65, -1.7], [1.35, TY + 0.32, 1.35], 52], [14.2, 'ah', [0.95, TY + 0.14, 0.15], 44],
  [15.418, [-0.95, FY + 0.3, -2.05], [-0.15, FY + 0.95, -0.6], 50], [16.2, [-0.95, FY + 0.35, -2.05], [-1.85, FY + 0.85, -0.85], 50],
  [16.777, [-0.95, FY + 0.85, -2.05], [0.1, FY + 1.35, -0.7], 50], [17.752, [-0.95, FY + 1.15, -2.05], [-1.95, FY + 1.85, -0.55], 52],
  [18.611, 'ah', IN(-0.95, 0.12), 50], [19.6, 'ah', IN(-0.5, 0.1), 46], [20.3, [-0.66, TB + 0.08, -2.15], IN(-0.85, 0.2), 52],
  [21.003, [-0.95, FY + 0.85, -2.0], [0.65, FY + 1.6, 0.25], 50],
  [22.512, 'a', IN(-0.6, 0.12), 58], [23.4, 'ah', IN(-1.15, 0.08), 48],
  [24.497, [-0.95, TB + 0.15, -2.05], [-0.45, TB + 0.52, -1.15], 50], [25.7, [-0.95, TB + 0.15, -2.05], [-1.6, TB + 0.42, -1.25], 50],
  [26.343, [-0.95, TB + 0.2, -2.05], [-0.35, TB + 0.36, -1.3], 52], [27.179, [-0.95, TB + 0.15, -1.77], [-0.95, TB + 0.2, -0.92], 50],
  [28.561, 'ah', IN(-0.78, 0.12), 50], [29.1, 'ah', IN(-1.15, 0.06), 44],
  [29.989, [4.5, 3.2, -1.0], [15.5, 11.5, 21.0], 50],
  [31.0, 'a', IN(-1.12, 0.13), 56],
  [32.055, [WHEEL.x, EY + 0.15, WHEEL.z], IN(-0.82, 0.2), 56], [32.833, [WHEEL.x, EY + 0.15, WHEEL.z], IN(-1.05, 0.13), 58],
  [33.704, [WHEEL.x + 0.12, EY + 0.17, WHEEL.z], IN(-0.62, 0.32), 60],
  [35.051, 'ah', IN(-1.18, 0.08), 50], [36.305, 'a', IN(-1.48, 0.15), 56], [37.0, 'ah', IN(-1.05, 0.05), 46],
  [37.872, [-0.95, EY + 0.18, -2.15], IN(-0.42, 0.42), 64],
  [39.486, 'ah', IN(-0.58, 0.06), 46], [40.1, 'ah', IN(-0.98, 0.08), 48],
  [40.751, [-0.85, EY + 0.04, -2.01], IN(-0.72, 0.16), 54],
  [42.086, [BATH.x, EY + 0.04, BATH.z], IN(-0.68, 0.22), 56], [43.549, [BATH.x, EY + 0.04, BATH.z], IN(-1.28, 0.26), 56],
  [44.536, [BATH.x, EY + 0.04, BATH.z], [-0.86, EY + 0.42, -1.81], 52],
  [46.103, 'a', IN(-0.72, 0.12), 52], [47.2, 'a', IN(-1.22, 0.16), 54],
  [48.483, [-0.95, EY + 0.12, -2.1], IN(-0.44, 0.4), 64], [49.2, 'ah', IN(-0.8, 0.08), 46],
  [50.155, 'ah', IN(-0.72, 0.05), 46], [51.1, 'a', IN(-0.45, 0.32), 60], [52.3, 'ah', IN(-1.12, 0.07), 48],
  [53.882, [-0.65, EY + 0.06, -2.06], IN(-0.9, 0.15), 56], [54.6, 'bh', IN(-0.5, 0.07), 48],
  [55.635, [-0.6, EY + 0.28, -2.23], IN(-0.98, 0.3), 58], [56.4, [-0.6, EY + 0.28, -2.23], IN(-0.55, 0.4), 58],
  [56.738, [HOUSE.x, ETA.y + 0.08, HOUSE.z], IN(-0.78, 0.44), 56], [57.5, [HOUSE.x, ETA.y + 0.08, HOUSE.z], IN(-0.4, 0.5), 56],
  [58.178, [HOUSE.x, ETA.y + 0.07, HOUSE.z + 0.09], IN(-0.72, 0.45), 54], [58.9, [HOUSE.x, ETA.y + 0.07, HOUSE.z + 0.09], IN(-0.95, 0.5), 56],
  [59.629, 'ah', IN(-0.88, 0.1), 48], [60.5, 'bh', IN(-0.48, 0.08), 48],
  [61.986, [RAUFE.x - 0.05, EY + 0.22, RAUFE.z], IN(-0.78, 0.25), 56], [62.8, [RAUFE.x - 0.05, EY + 0.22, RAUFE.z], IN(-0.66, 0.36), 54],
  [63.472, [-0.85, EY + 0.12, -2.07], IN(-0.98, 0.2), 56],
  [64.389, [-0.6, EY + 0.05, -1.9], [-0.76, EY + 0.36, -1.81], 50],
  [65.609, [-0.6, EY + 0.12, -1.98], IN(-1.18, 0.4), 64], [66.3, 'ah', IN(-0.68, 0.11), 48],
  [POLL_T, [0, -100 + 0.16, 0], [0, -100 + 0.36, 1.95], 33],
  [END_T, [-0.77, EY + 0.08, -1.93], IN(-0.77, 0.1), 50], [73.3, 'bh', IN(-0.68, 0.08), 44],
];
export const SHOTS = [];
export const HARD = [...new Set([...A1.filter(k => k.tp).map(k => k.t), ...A2.filter(k => k.tp).map(k => k.t), OUTSIDE[0], OUTSIDE[1], POLL_T, END_T, 64.389])].filter(h => h > 0).sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
const IX = [GI.x0 + 0.02, GI.x1 - 0.02], IZ = [GI.z0 + 0.04, GI.z1 - 0.015];
export const inGeh = p => p[0] > GI.x0 && p[0] < GI.x1 && p[2] > GI.z0 && p[2] < GI.z1 + 0.003 && p[1] > TB && p[1] < TOP;
for (const p of PLAN) {
  const [, focus, pos0, fov] = MAIN[p.mi];
  const isIn = pos0[1] === 'IN';
  const f0 = focusPos(focus, p.t0 + 0.001);
  let fx;
  if (isIn) { const xo = p.k % 2 ? (pos0[0] > f0[0] ? -0.07 : 0.07) : 0; fx = [Math.max(IX[0], Math.min(IX[1], pos0[0] + xo)), pos0[2] + (p.k % 2 ? 0.03 : 0), GI.z1 - 0.02]; }
  else { const off = p.k % 2 ? 0.1 : 0; fx = pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov, isIn, k: p.k });
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const ft = focusPos(s.focus, t);
  const base = s.isIn ? [s.fixed[0], floorY(t) + 0.025 + s.fixed[1], s.fixed[2]] : s.fixed;
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (s.isIn ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u - side * d0[1] / L * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u + side * d0[0] / L * sc * u];
  if (s.isIn) pos = [Math.max(IX[0], Math.min(IX[1], pos[0])), Math.min(TOP - 0.03, Math.max(floorY(t) + 0.03, pos[1])), Math.max(IZ[0], Math.min(IZ[1], pos[2]))];
  return { pos, target: ft, fov: s.fov, dist, inT: s.isIn };
}

// ---------------- Untertitel ----------------
export function wordAt(t, words) {
  for (let i = 0; i < words.length; i++) {
    const [w, a, b] = words[i]; const next = words[i + 1];
    const end = next ? Math.min(next[1], Math.max(b, a + 0.2) + 0.08) : b + 0.3;
    if (t >= a - 0.02 && t < end) return [w.replace(/[.,:?!…]/g, ''), a - 0.02];
  }
  return ['', 0];
}

export function stateAt(t, s, words) {
  s.time = t; s.tf = toNew(t);
  // Einzug
  s.boxDoor = R(t, 0.08, 0.45); s.box = t < 12.887 ? 1 : 0;
  s.noFruit = t >= 2.5 && t < 4.9 ? UD(t, 2.6, 2.85, 4.6, 4.9) : 0;
  // Gehege
  s.ub = [R(t, 15.42, 15.62), R(t, 15.55, 15.8), R(t, 15.65, 15.9), R(t, 15.75, 16.0), R(t, 15.95, 16.2)]; s.ubDoors = [R(t, 16.1, 16.3), R(t, 16.2, 16.4)];
  s.tBase = R(t, 16.7, 16.85); s.glass = [0, 1, 2, 3].map(k => R(t, 16.8 + k * 0.1, 17.1 + k * 0.1));
  s.grid = [0, 1, 2, 3].map(k => R(t, 17.75 + k * 0.08, 18.0 + k * 0.08)); s.roof = R(t, 18.05, 18.35);
  s.plastic = t >= 18.0 && t < 22.512 ? 1 : 0; s.noPlastic = t >= 19.5 && t < 21.0 ? UD(t, 19.6, 19.85, 20.7, 21.0) : 0;
  // Einstreu
  s.layers = LAYER_T.map(([a, b]) => R(t, a, b)); s.floor = floorY(t); s.hole = R(t, 27.3, 27.6);
  // Laufrad
  s.wheelStand = R(t, 32.4, 32.65); s.wheelBack = R(t, 32.83, 33.05); s.wheelRim = R(t, 33.0, 33.3); s.wheelLip = R(t, 33.2, 33.45);
  const runOn = t >= 35.05 && t < 39.486 ? 1 : 0; s.wheelSpin = runOn ? -(toNew(t) - toNew(35.05)) * 9 : 0;
  // Sandbad
  s.water = t >= 40.7 && t < 42.086 ? R(t, 40.75, 41.0) : 0; s.noWater = t >= 40.9 && t < 42.086 ? UD(t, 41.05, 41.3, 41.75, 42.05) : 0;
  s.bath = R(t, 42.9, 43.15); s.sand = R(t, 44.54, 45.35);
  s.puffs = t >= 46.1 && t < 48.483 ? 1 : 0;
  // Etage + Schlafhaus
  s.etaLegs = [R(t, 55.7, 55.95), R(t, 55.8, 56.05)]; s.etaBoard = R(t, 55.95, 56.25); s.ramp = R(t, 56.3, 56.6);
  s.hFloor = R(t, 56.9, 57.05); s.hWalls = [0, 1, 2, 3].map(k => R(t, 57.05 + k * 0.08, 57.3 + k * 0.08)); s.hRoof = R(t, 57.5, 57.85);
  // Futterecke
  s.raufeFrame = R(t, 62.0, 62.25); s.raufeBars = [0, 1, 2, 3, 4, 5, 6].map(k => R(t, 62.15 + k * 0.05, 62.35 + k * 0.05)); s.hay = R(t, 62.7, 63.2);
  s.branches = [0, 1, 2].map(k => R(t, 63.47 + k * 0.18, 63.75 + k * 0.18)); s.herbs = R(t, 64.39, 64.6); s.herbLeaves = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => R(t, 64.55 + k * 0.05, 64.75 + k * 0.05));
  // Degus + Kamera
  s.a = deguAt(t); s.b = degu2At(t);
  s.cam = camAt(t);
  if (t >= POLL_T && t < END_T) s.cam = { pos: [0, -100 + 0.36, 1.95], target: [0, -100 + 0.16, 0], fov: 33, dist: 1.97 };
  s.outside = t >= OUTSIDE[0] && t < OUTSIDE[1] ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', F = [540, 640];
  lab(3.59, 4.85, { text: 'Zucker', sub: 'macht krank', screen: F, color: RED, scale: 1.2 });
  lab(5.6, 7.65, { text: 'Diabetes', sub: 'geht schnell', screen: F, color: RED, scale: 1.15 });
  lab(7.76, 9.9, { text: 'Heu, Kräuter', sub: 'und Zweige', screen: F, color: GRN, scale: 1.05 });
  lab(13.84, 15.35, { text: 'großes Gehege', sub: '120 × 75 cm', screen: F, color: GRN, scale: 1.1 });
  lab(15.42, 16.45, { text: 'Unterbau', screen: F, scale: 1.2 });
  lab(16.78, 17.55, { text: 'Glas', screen: F, color: BLUE, scale: 1.3 });
  lab(17.75, 18.5, { text: 'Gitter', screen: F, scale: 1.3 });
  lab(18.61, 20.9, { text: 'kein Plastik', sub: 'nagt alles kaputt', screen: F, color: RED, scale: 1.1 });
  lab(22.51, 24.35, { text: 'gräbt Tunnel', screen: F, color: ORA, scale: 1.15 });
  lab(24.5, 26.3, { text: 'Einstreu', screen: F, scale: 1.25 });
  lab(26.34, 27.15, { text: 'Schicht', sub: 'für Schicht', screen: F, scale: 1.15 });
  lab(27.18, 28.4, { text: '30 cm', sub: 'tief', screen: F, color: GRN, scale: 1.4 });
  lab(30.0, 31.0, { text: 'tagsüber wach', screen: F, color: BLUE, scale: 1.1 });
  lab(31.0, 32.0, { text: 'will rennen', screen: F, color: GRN, scale: 1.15 });
  lab(33.7, 35.0, { text: '30 cm', sub: 'groß', screen: F, color: GRN, scale: 1.4 });
  lab(35.05, 36.25, { text: 'geschlossene', sub: 'Lauffläche', screen: F, scale: 1.05 });
  lab(36.3, 37.65, { text: 'kein Bein', sub: 'bleibt hängen', screen: F, color: GRN, scale: 1.15 });
  lab(39.49, 40.7, { text: 'fettiges Fell', screen: F, color: ORA, scale: 1.1 });
  lab(40.75, 41.9, { text: 'Wasser', sub: 'hilft nicht', screen: F, color: RED, scale: 1.2 });
  lab(43.55, 44.5, { text: 'Tonschale', screen: F, color: ORA, scale: 1.2 });
  lab(44.54, 45.6, { text: 'feiner Sand', screen: F, scale: 1.15 });
  lab(46.1, 48.3, { text: 'wälzt sich', sub: 'Fell wird locker', screen: F, color: GRN, scale: 1.1 });
  lab(50.16, 51.75, { text: 'einsam', screen: F, color: BLUE, scale: 1.3 });
  lab(51.93, 53.45, { text: 'Degus leben', sub: 'in Gruppen', screen: F, color: GRN, scale: 1.1 });
  lab(53.88, 55.55, { text: 'zweiter Degu', screen: F, color: GRN, scale: 1.15 });
  lab(55.64, 56.72, { text: 'Etage', screen: F, scale: 1.3 });
  lab(56.74, 58.1, { text: 'Schlafhaus', sub: 'für zwei', screen: F, color: ORA, scale: 1.15 });
  lab(59.63, 61.0, { text: 'statt Obst', screen: F, color: RED, scale: 1.2 });
  lab(61.99, 63.4, { text: 'Heuraufe', screen: F, color: ORA, scale: 1.2 });
  lab(63.47, 64.3, { text: 'Äste', sub: 'zum Nagen', screen: F, scale: 1.25 });
  lab(64.39, 65.45, { text: 'Kräuter', screen: F, color: GRN, scale: 1.3 });
  [[21.003, 22.4, 'Gehege'], [28.561, 29.85, 'Buddelschicht'], [37.872, 39.35, 'Laufrad'], [48.483, 49.95, 'Sandbad'], [58.178, 59.5, 'Schlafhaus'], [65.609, 67.1, 'Futterecke']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 11 ? 1.05 : 1.2 }));
  s.labels = Lb.filter(l => l.text);
  // Titel (Nils 10.12.): erst beim Hook-Satz
  s.title = UD(t, 1.66, 1.83, 3.35, 3.58); s.titleK = U(t, 1.66, 2.0);
  // Abfrage: links Bartagame, rechts Ratte
  s.poll = t >= POLL_T && t < END_T ? 1 : 0;
  s.pollA = UD(t, 69.35, 69.5, 69.85, 70.0); s.pollB = UD(t, 70.19, 70.34, 70.6, 70.75); s.pollC = R(t, 70.85, 71.15);
  s.pollT = toNew(t) - toNew(POLL_T);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard && !s.poll ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
