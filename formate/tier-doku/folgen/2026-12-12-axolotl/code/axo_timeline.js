// Tier-Doku #15 – Axolotl: Timeline (Zeiten = Roh-Voice-over words.json; Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const POLL_T = 77.568;                // „Welches Tier soll als nächstes einziehen?“
export const END_T = 83.652;                 // „Folg mir …“
export const DURATION = 85.451 + 0.27;
export const OUTSIDE = [31.185, 33.681];     // Außen-Totale: Sommer über den Dächern
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
// Layout (muss zu axolotl.js passen)
const FY = 15.0, TY = FY + 0.75, TB = TY + 0.022, GYT = TB + 0.03, WTOP = TB + 0.4;
const BOX = [-0.2, FY + 0.75 + 0.022, 2.4];   // Box 0,11 m hoch, Wasser 0,075 m   // Boden der Transportbox
export const sandH = t => 0.03 * R(t, 25.75, 27.0);

// ---------------- Axolotl ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const yT = 'T';   // Platzhalter: y = Glas-/Sandboden zur Zeit t
const A0 = [
  // Einzug: liegt in der Transportbox, schaut hoch, schwimmt eine kleine Runde
  K(0, -0.12, BOX[1], 2.4, { rot: PI / 2 }), K(0.9, -0.12, BOX[1], 2.4, { rot: PI / 2, look: 0.15 }), K(1.76, -0.06, BOX[1] + 0.01, 2.37, { rot: PI / 2 - 0.3, swim: 0.7 }),
  K(2.47, -0.05, BOX[1], 2.38, { rot: PI / 2 - 0.15, look: -0.1 }), K(5.2, -0.04, BOX[1], 2.39, { rot: PI / 2 }),
  // saugt Kieselsteine ein
  K(5.9, -0.04, BOX[1], 2.39, { rot: PI / 2 }), K(6.1, -0.035, BOX[1], 2.39, { rot: PI / 2, snap: 1 }), K(6.5, -0.035, BOX[1], 2.39, { rot: PI / 2, snap: 0 }), K(6.75, -0.03, BOX[1], 2.39, { rot: PI / 2, snap: 1 }), K(7.1, -0.03, BOX[1], 2.39, { rot: PI / 2, snap: 0 }),
  K(11.2, -0.03, BOX[1], 2.39, { rot: PI / 2, look: 0.1 }),
  // weg, während das Becken entsteht
  K(11.262, 0, 0, 0, { tp: true, show: 0 }), K(17.4, 0, 0, 0, { show: 0 }),
  // im neuen Becken: schwimmt herein und sinkt ab
  K(17.473, 0.3, TB + 0.16, -2.72, { tp: true, rot: -PI / 2, swim: 1 }), K(19.1, -0.05, TB + 0.05, -2.73, { rot: -PI / 2 - 0.2, swim: 1 }), K(20.5, -0.12, TB + 0.002, -2.72, { rot: -PI / 2 - 0.1 }), K(22.5, -0.12, TB + 0.002, -2.72, { rot: -PI / 2, look: 0.2 }),
  // rutscht auf dem Glas
  K(22.582, 0.2, TB + 0.002, -2.76, { tp: true, rot: PI / 2 + 0.3, slide: 1, walk: 0.6 }), K(24.9, 0.05, TB + 0.002, -2.72, { rot: PI / 2 - 0.4, slide: 1, walk: 0.6 }),
  // Sand: sitzt rechts, wird mit dem Sand angehoben
  K(25.368, 0.28, yT, -2.72, { tp: true, rot: -PI / 2 + 0.3 }), K(29.6, 0.28, yT, -2.72, { rot: -PI / 2 + 0.3, look: 0.2 }),
  K(29.606, 0.0, yT, -2.75, { tp: true, rot: PI / 2 - 0.2, walk: 0.4 }), K(31.1, 0.14, yT, -2.73, { rot: PI / 2, walk: 0.4 }),
  // heiß: liegt flach, schaut matt
  K(33.681, -0.1, yT, -2.72, { tp: true, rot: PI / 2 + 0.2 }), K(38.0, -0.1, yT, -2.72, { rot: PI / 2 + 0.2, look: -0.15 }),
  K(38.058, -0.32, yT, -2.66, { tp: true, rot: PI / 2 + 0.5 }), K(44.8, -0.32, yT, -2.66, { rot: PI / 2 + 0.5, look: 0.2 }),
  // Licht: im Lichtkegel, dreht den Kopf weg
  K(44.827, 0.05, yT, -2.7, { tp: true, rot: -PI / 2 + 0.2 }), K(47.85, 0.0, yT, -2.7, { rot: -PI / 2 - 0.3, walk: 0.3, look: -0.3 }),
  K(47.881, 0.26, yT, -2.7, { tp: true, rot: -PI / 2 - 0.3 }), K(54.3, 0.26, yT, -2.7, { rot: -PI / 2 - 0.3, look: 0.15 }),
  // in der Steinhöhle, Kopf schaut raus
  K(54.347, -0.2, yT, -2.73, { tp: true, rot: PI / 2 }), K(56.4, -0.2, yT, -2.73, { rot: PI / 2, look: 0.2 }),
  // Strömung: Kiemen nach vorne
  K(56.437, 0.18, yT, -2.74, { tp: true, rot: -PI / 2 - 0.1 }), K(58.3, 0.18, yT, -2.74, { rot: -PI / 2 - 0.1 }), K(59.0, 0.17, yT, -2.74, { rot: -PI / 2 - 0.1, gillFwd: 1 }), K(60.5, 0.17, yT, -2.74, { rot: -PI / 2 - 0.1, gillFwd: 1 }),
  K(60.547, -0.05, yT, -2.68, { tp: true, rot: -PI / 2 + 0.4 }), K(67.2, -0.05, yT, -2.68, { rot: -PI / 2 + 0.4, look: 0.15 }),
  // Futter: Wurm vor der Nase -> schnappt
  K(67.269, -0.02, yT, -2.7, { tp: true, rot: PI / 2 }), K(69.3, -0.02, yT, -2.7, { rot: PI / 2, look: 0.1 }), K(69.5, -0.015, yT, -2.7, { rot: PI / 2, snap: 1 }), K(69.85, -0.015, yT, -2.7, { rot: PI / 2, snap: 0 }), K(70.5, -0.015, yT, -2.7, { rot: PI / 2 }),
  K(70.544, 0.02, yT, -2.67, { tp: true, rot: PI / 2 }), K(74.6, 0.02, yT, -2.67, { rot: PI / 2, look: 0.05 }), K(74.85, 0.025, yT, -2.67, { rot: PI / 2, snap: 1 }), K(75.2, 0.025, yT, -2.67, { rot: PI / 2, snap: 0 }), K(77.5, 0.03, yT, -2.67, { rot: PI / 2 }),
  K(POLL_T, 0.03, yT, -2.67, { tp: true, rot: PI / 2 }),
  // Abspann: schaut in die Kamera
  K(END_T, 0.0, yT, -2.7, { tp: true, rot: 0.15, look: 0.1 }), K(DURATION, 0.0, yT, -2.69, { rot: 0.05, look: -0.15 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'swim', 'look', 'snap', 'show', 'gillFwd', 'slide'];
const DEF = { show: 1 };
const yv = (y, t) => y === yT ? TB + 0.002 + sandH(t) : y;
export function axoAt(t) {
  let i = A0.findIndex(k => k.t > t); if (i < 0) i = A0.length;
  const a = A0[Math.max(0, i - 1)], b = A0[Math.min(A0.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t) };
  let x, y, z, rot;
  if (i >= A0.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = yv(a.y, t); z = a.z; rot = a.rot || 0; if (!a.walk) out.walk = 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || a.swim || b.swim) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(yv(a.y, t), yv(b.y, t), lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}
export function headPos(c) { return [c.x + Math.sin(c.rot) * 0.012, c.y + 0.022, c.z + Math.cos(c.rot) * 0.012]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = axoAt(t), fx = Math.sin(a.rot), fz = Math.cos(a.rot);
  if (f === 'ah') return [a.x + fx * 0.01, a.y + 0.022, a.z + fz * 0.01];
  return [a.x - fx * 0.06, a.y + 0.018, a.z - fz * 0.06];   // Körpermitte
}

// ---------------- Kamera (feste Positionen; alles im Becken wird IM Becken gefilmt) ----------------
// [t, ziel, [x,y,z], fov]
const TK = [0, TY + 0.25, -2.73], ROOMV = [0, FY + 0.9, -2.3];
const IN = (x, y, z = -2.545) => [x, TB + y, z];   // Kamera innen an der Frontscheibe
const MAIN = [
  [0.0, [-0.2, FY + 0.82, 2.4], [0.75, FY + 1.5, 1.45], 46], [0.9, 'a', [-0.02, FY + 1.3, 2.12], 42],
  [2.473, [0.0, FY + 0.86, 2.35], [-0.55, FY + 1.45, 1.75], 46], [3.9, [0.2, FY + 0.88, 2.33], [0.55, FY + 1.35, 1.8], 44],
  [5.248, 'ah', [0.1, FY + 1.25, 2.3], 46], [6.4, 'ah', [0.0, FY + 1.28, 2.22], 44], [8.719, 'a', [-0.28, FY + 1.25, 2.12], 42], [9.8, 'a', [0.15, FY + 1.3, 2.55], 44],
  [11.262, [0, FY + 0.7, -2.6], [0.9, FY + 1.7, 1.2], 60], [12.144, [0, FY + 0.5, -2.7], [1.1, FY + 1.3, -1.2], 50],
  [13.282, [0, FY + 0.45, -2.73], [0.9, FY + 1.1, -1.55], 48], [14.3, [0, FY + 0.5, -2.73], [-0.9, FY + 1.2, -1.6], 48],
  [14.966, [0, TY + 0.2, -2.73], [0.75, TY + 0.6, -1.75], 46], [15.941, [0, TY + 0.2, -2.73], [-0.6, TY + 0.75, -1.8], 46], [16.6, [0.3, TY + 0.15, -2.73], [0.62, TY + 0.38, -2.2], 46],
  [17.473, TK, [1.3, FY + 1.3, -1.1], 50], [18.3, 'a', IN(0.38, 0.2), 58], [19.6, 'ah', IN(-0.35, 0.08), 54],
  [20.585, TK, [0.0, FY + 1.25, -1.05], 48], [21.6, TK, [-1.2, FY + 1.35, -1.3], 50],
  [22.582, 'a', IN(-0.35, 0.12), 58], [23.9, 'ah', IN(0.4, 0.06), 54],
  [25.368, [0, TB + 0.06, -2.73], IN(0.0, 0.3), 64], [26.3, [0.0, TB + 0.02, -2.73], IN(-0.42, 0.18), 60], [27.098, 'ah', IN(0.42, 0.07), 52], [28.2, 'a', IN(-0.1, 0.1), 58],
  [29.606, [0, TB + 0.08, -2.73], IN(0.0, 0.32), 64], [30.3, TK, [0.9, FY + 1.3, -1.3], 50],
  [31.185, [0, FY + 2, 0], [26, 34, -30], 46], [32.2, [0, FY + 2, 0], [14, FY + 8, -9], 44],
  [33.681, [0.85, FY + 1.25, -2.98], [0.35, FY + 1.35, -2.2], 44], [34.9, 'ah', IN(0.35, 0.08), 54],
  [36.537, TK, [1.1, FY + 1.35, -1.2], 50], [38.058, [0, TY + 0.45, -2.6], [-0.75, TY + 0.85, -1.85], 46], [38.9, [0.1, TY + 0.47, -2.56], [0.55, TY + 0.65, -2.1], 44],
  [39.986, [-0.2, FY + 0.3, -2.6], [0.6, FY + 0.65, -1.7], 48], [40.8, [-0.24, FY + 0.25, -2.7], [-0.7, FY + 0.6, -1.85], 48],
  [41.867, [0.85, FY + 1.25, -2.98], [0.4, FY + 1.3, -2.25], 44], [42.9, TK, [-1.0, FY + 1.25, -1.4], 50], [43.852, TK, [0.0, FY + 1.4, -0.9], 50],
  [44.827, 'ah', IN(0.33, 0.07), 48], [45.9, [0, TB + 0.3, -2.6], [1.6, FY + 1.7, -0.6], 56], [46.441, 'ah', IN(-0.3, 0.1), 52],
  [47.881, 'a', IN(-0.25, 0.15), 58], [49.285, [-0.29, GYT + 0.06, -2.73], IN(0.05, 0.16), 56], [50.632, [0.12, GYT + 0.05, -2.8], IN(-0.2, 0.15), 54],
  [51.886, [0.0, WTOP, -2.78], [0.0, WTOP + 0.6, -2.3], 54], [53.0, TK, [0.9, FY + 1.3, -1.4], 50],
  [54.347, 'ah', IN(0.05, 0.05), 52], [55.2, [-0.2, GYT + 0.07, -2.73], IN(0.3, 0.2), 60],
  [56.437, [0.42, WTOP - 0.1, -2.87], IN(0.05, 0.25), 58], [57.6, 'ah', IN(-0.1, 0.08), 50], [58.376, 'ah', IN(0.38, 0.06), 48], [59.4, 'a', IN(-0.02, 0.1), 52],
  [60.547, [0.42, GYT + 0.12, -2.86], IN(0.0, 0.2), 56], [61.6, [0.42, GYT + 0.15, -2.86], IN(0.15, 0.12), 50], [62.718, [0.42, GYT + 0.25, -2.86], IN(0.1, 0.28), 52], [63.8, TK, [0.95, FY + 1.35, -1.5], 50],
  [65.191, [0.42, GYT + 0.18, -2.86], IN(-0.05, 0.22), 56],
  [67.269, 'ah', IN(0.15, 0.07), 48], [68.5, 'ah', IN(-0.2, 0.08), 48],
  [70.544, 'a', IN(0.42, 0.15), 58], [72.32, [0.22, GYT + 0.02, -2.66], IN(0.42, 0.12), 52], [73.736, 'ah', IN(0.34, 0.12), 52], [74.6, 'ah', IN(0.3, 0.07), 50],
  [75.791, [0.1, GYT + 0.08, -2.7], IN(-0.3, 0.22), 60], [76.6, TK, [0.85, FY + 1.3, -1.35], 50],
  [POLL_T, TK, [0.85, FY + 1.3, -1.35], 50],
  [END_T, 'ah', IN(0.1, 0.09), 56], [84.6, 'ah', IN(-0.08, 0.08), 54],
];
export const SHOTS = [];
export const HARD = [...new Set([...A0.filter(k => k.tp).map(k => k.t), 31.185, 32.2, 33.681, POLL_T, END_T])].sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
const inTank = p => p[0] > -0.49 && p[0] < 0.49 && p[2] > -2.93 && p[2] < -2.53 && p[1] > TB && p[1] < WTOP + 0.03;
for (const p of PLAN) {
  const [, focus, pos, fov] = MAIN[p.mi];
  const f0 = focusPos(focus, p.t0 + 0.001);
  // Varianten: jede zweite Unter-Einstellung etwas seitlich (innen bleibt innen)
  const off = p.k % 2 ? 0.1 : 0; let fx = pos.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off);
  if (inTank(pos) && p.k % 2) fx = [Math.max(-0.47, Math.min(0.47, pos[0] + (pos[0] > f0[0] ? -0.08 : 0.08))), pos[1], pos[2]];
  SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov, dist: Math.hypot(...fx.map((q, i) => q - f0[i])), k: p.k, inT: inTank(pos) });
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const ft = focusPos(s.focus, t);
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - s.fixed[0], ft[2] - s.fixed[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, s.dist / 3) * 0.12 * (s.inT ? 0.25 : 1);
  let pos = [s.fixed[0] + d0[0] * 0.08 * u - side * d0[1] / L * sc * u, s.fixed[1] - 0.02 * u * Math.min(1, s.dist), s.fixed[2] + d0[1] * 0.08 * u + side * d0[0] / L * sc * u];
  if (s.inT) pos = [Math.max(-0.48, Math.min(0.48, pos[0])), Math.max(TB + 0.035, pos[1]), Math.max(-2.92, Math.min(-2.538, pos[2]))];
  return { pos, target: ft, fov: s.fov, dist: s.dist, inT: s.inT };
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
  s.tboxLid = R(t, 0.15, 0.6); s.tbox = t < 11.262 ? 1 : 0;
  s.kies = t >= 2.4 && t < 11.262 ? R(t, 2.5, 2.8) : 0; s.noKies = t >= 4.0 && t < 5.248 ? R(t, 4.2, 4.45) : 0;
  s.peb = t < 11.262 ? 1 : 0; s.pebIn = [0, 1, 2, 3, 4, 5].map(k => R(t, 6.1 + (k % 3) * 0.08 + (k > 2 ? 0.62 : 0), 6.35 + (k % 3) * 0.08 + (k > 2 ? 0.62 : 0)));
  // Unterschrank
  s.cBase = R(t, 13.3, 13.55); s.cSides = [R(t, 13.5, 13.85), R(t, 13.6, 13.95)]; s.cMid = R(t, 13.75, 14.05); s.cBack = R(t, 13.85, 14.15); s.cTop = R(t, 14.15, 14.4); s.cShelf = R(t, 14.0, 14.2);
  s.cDoors = t < 39.9 ? R(t, 14.35, 14.6) : 1; s.cOpen = R(t, 40.0, 40.35) - R(t, 41.5, 41.85);
  // Becken
  s.tBase = R(t, 14.95, 15.2); s.tEdges = [0, 1, 2, 3].map(k => R(t, 15.05 + k * 0.1, 15.45 + k * 0.1)); s.tTop = R(t, 15.7, 15.95);
  s.water = R(t, 16.25, 17.4); s.hose = t >= 15.95 && t < 17.7 ? Math.min(R(t, 15.95, 16.15), 1 - R(t, 17.45, 17.65)) : 0; s.pour = t >= 16.15 && t < 17.45 ? 1 : 0;
  s.sand = sandH(t) / 0.03; s.sandPour = t >= 25.65 && t < 27.05 ? 1 : 0;
  // Hitze + Kühlung
  s.temp = t < 33.5 ? 21 : t < 41.867 ? 21 + 5 * R(t, 33.9, 35.0) : 26 - 10 * R(t, 41.95, 43.1);
  s.hot = t >= 31.185 && t < 41.9 ? 1 : 0;
  s.fans = [R(t, 38.45, 38.75), R(t, 38.72, 39.02)]; s.fanSpin = t > 39.1 ? 1 : 0;
  s.chiller = R(t, 40.4, 40.95); s.chHoses = [R(t, 41.0, 41.45), R(t, 41.15, 41.6)];
  // Licht + Schatten
  s.beam = Math.min(R(t, 44.9, 45.4), 1 - R(t, 52.2, 53.0)) * (t >= 44.8 && t < 54.3 ? 1 : 0);
  s.stones = [0, 1, 2, 3, 4].map(k => R(t, 49.3 + k * 0.13, 49.55 + k * 0.13)); s.tube = R(t, 50.75, 51.1); s.plants = [0, 1, 2, 3, 4, 5, 6, 7].map(k => R(t, 52.1 + k * 0.08, 52.4 + k * 0.08));
  // Strömung + Schwammfilter
  s.strong = t >= 56.3 && t < 60.9 ? Math.min(R(t, 56.45, 56.7), 1 - R(t, 60.6, 60.85)) : 0; s.jet = t >= 56.8 && t < 60.7 ? R(t, 56.8, 57.1) : 0;
  s.sponge = R(t, 61.05, 61.3); s.spongeBody = R(t, 61.2, 61.65); s.spongePipe = R(t, 61.6, 61.85); s.airline = R(t, 61.8, 62.0); s.bubbles = t > 62.0 ? 1 : 0;
  // Futter
  s.fWorm = t >= 67.2 && t < 69.6 ? 1 : 0;
  s.dish = R(t, 72.5, 72.8); s.dWorms = R(t, 72.85, 73.1);
  s.tweezer = t >= 73.7 && t < 77.5 ? Math.min(R(t, 73.85, 74.55), 1 - R(t, 75.3, 75.8)) : 0; s.tWorm = t < 74.95 ? 1 : 0;
  // Axolotl + Kamera
  s.a = axoAt(t);
  s.cam = camAt(t);
  if (t >= POLL_T && t < END_T) s.cam = { pos: [0, -100 + 0.3, 1.45], target: [0, -100 + 0.13, 0], fov: 32, dist: 1.46 };   // Abfrage-Bühne (poll3d.js stageCam)
  s.outside = t >= OUTSIDE[0] && t < OUTSIDE[1] ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', F = [540, 640];
  lab(5.3, 7.9, { text: 'saugt alles ein', screen: F, color: GRN, scale: 1.05 });
  lab(8.75, 11.1, { text: 'Kies', sub: 'verstopft den Darm', screen: F, color: RED, scale: 1.2 });
  lab(13.35, 14.5, { text: 'Unterschrank', screen: F, scale: 1.05 });
  lab(15.0, 15.9, { text: 'Glas', screen: F, scale: 1.25 });
  lab(16.25, 17.4, { text: 'Wasser', screen: F, color: BLUE, scale: 1.25 });
  lab(17.5, 18.3, { text: '100 Liter', screen: F, color: BLUE, scale: 1.3 });
  lab(18.35, 20.4, { text: 'bis 30 cm', sub: 'lang', screen: F, color: GRN, scale: 1.25 });
  lab(22.7, 24.9, { text: 'rutscht auf Glas', screen: F, color: RED, scale: 1.0 });
  lab(25.75, 27.0, { text: 'feiner Sand', screen: F, color: '#ffd27a', scale: 1.15 });
  lab(27.15, 29.5, { text: 'geht einfach', sub: 'wieder raus', screen: F, color: GRN, scale: 1.1 });
  lab(33.75, 36.3, { text: 'über 22 °C', sub: 'gefährlich', screen: F, color: RED, scale: 1.2 });
  lab(38.5, 39.9, { text: '2 Lüfter', screen: F, color: BLUE, scale: 1.25 });
  lab(40.4, 41.75, { text: 'Kühlgerät', screen: F, color: BLUE, scale: 1.2 });
  lab(42.4, 43.8, { text: '16 °C', screen: F, color: BLUE, scale: 1.4 });
  lab(44.95, 46.35, { text: 'keine', sub: 'Augenlider', screen: F, color: RED, scale: 1.2 });
  lab(46.5, 47.8, { text: 'helles Licht', sub: '= Stress', screen: F, color: RED, scale: 1.1 });
  lab(49.35, 50.55, { text: 'Steinhöhle', screen: F, scale: 1.15 });
  lab(50.7, 51.8, { text: 'Tonröhre', screen: F, color: '#e0a070', scale: 1.15 });
  lab(52.1, 53.6, { text: 'Schwimmpflanzen', screen: F, color: GRN, scale: 0.95 });
  lab(56.6, 58.2, { text: 'starke Strömung', screen: F, color: RED, scale: 1.0 });
  lab(58.45, 60.3, { text: 'Kiemen', sub: 'nach vorne gedrückt', screen: F, color: RED, scale: 1.15 });
  lab(62.75, 64.9, { text: 'ganz langsam', screen: F, color: BLUE, scale: 1.1 });
  lab(68.0, 70.3, { text: 'nur, was', sub: 'sich bewegt', screen: F, color: GRN, scale: 1.15 });
  lab(72.5, 73.6, { text: 'flache Schale', screen: F, scale: 1.05 });
  lab(73.9, 75.6, { text: 'Würmer mit', sub: 'der Pinzette', screen: F, color: '#ff9fb0', scale: 1.05 });
  [[20.585, 22.45, 'Axolotl-Becken'], [29.606, 31.1, 'Sandboden'], [43.852, 44.75, 'Kühlung'], [54.347, 56.3, 'Schattenecke'], [65.191, 67.1, 'Schwammfilter'], [75.791, 77.4, 'Futterstelle']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 12 ? 1.0 : 1.2 }));
  s.labels = Lb.filter(l => l.text);
  // Thermometer-Label an der Wand (Projektion in der Seite)
  s.thermLab = t >= 33.681 && t < 36.4 ? UD(t, 33.9, 34.1, 36.2, 36.4) : 0;
  // Titel (Nils 10.12.): erst beim Hook-Satz
  s.title = UD(t, 2.473, 2.65, 4.9, 5.2); s.titleK = U(t, 2.473, 2.8);
  // Abfrage (Nils 11.12.): links Leopardgecko, rechts Ratte
  s.poll = t >= POLL_T && t < END_T ? 1 : 0; s.pollIn = U(t, POLL_T, POLL_T + 0.35);
  s.pollA = UD(t, 79.7, 79.85, 80.35, 80.5); s.pollB = UD(t, 80.6, 80.75, 81.2, 81.4); s.pollC = R(t, 82.3, 82.6);
  s.pollT = toNew(t) - toNew(POLL_T);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard && !s.poll ? wordAt(t, words) : ['', 0];   // Abfrage: Text steht groß im Bild
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
