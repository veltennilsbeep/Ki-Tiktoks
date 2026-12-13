// Tier-Doku #16 – Leopardgecko: Timeline (Zeiten = Roh-Voice-over words.json; Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { FY, T, TB, LEHM, GY, TI, FBOX, DESK } from './gecko.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const POLL_T = 74.025;                // „Welches Tier soll als nächstes einziehen?“
export const END_T = 78.611;                 // „Folg mir …“
export const DURATION = 80.48 + 0.27;
export const EVE = 53.917;                   // „Aber abends …“ – ab hier Abend
export const OUTSIDE = [53.917, 55.704];     // Außen-Totale: Siedlung am Abend
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
const BY = FY + DESK.h + 0.014 + 0.03;       // Sand in der Faunabox (Oberfläche)
export const floorY = t => t < 21.95 ? TB + 0.0025 : TB + 0.0005 + LEHM * R(t, 22.6, 23.6);
const ROOT = { c: [(T.x0 + T.x1) / 2, GY + 0.16, TI.z0 + 0.2], a: 0.32 };
export const rootPt = (s, up = 0.019) => [ROOT.c[0] + Math.cos(ROOT.a) * s - Math.sin(ROOT.a) * up, ROOT.c[1] + Math.sin(ROOT.a) * s + Math.cos(ROOT.a) * up, ROOT.c[2]];

// ---------------- Gecko ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const yF = 'F', yP = 'P';    // Platzhalter: Boden (steigt mit dem Lehm) / auf den Steinplatten
const BK = GY + 0.048;       // Sonnenstein oben
const A0 = [
  // Einzug: in der Faunabox (Sand!), schaut hoch, schaut umher
  K(0, FBOX.x - 0.02, BY, FBOX.z + 0.02, { rot: PI, curl: 0.5, lookUp: 0.15 }), K(0.75, FBOX.x - 0.02, BY + 0.065, FBOX.z + 0.02, { rot: PI, curl: 0.5, pitch: 0.42, lookUp: 0.1, look: 0.35 }),
  K(1.6, FBOX.x - 0.02, BY + 0.065, FBOX.z + 0.02, { rot: PI, curl: 0.5, pitch: 0.42, lookUp: 0.1, look: -0.3 }), K(2.6, FBOX.x - 0.02, BY, FBOX.z + 0.01, { rot: PI - 0.15, curl: 0.4, lookUp: 0.1, look: 0.1 }),
  K(4.5, FBOX.x - 0.015, BY, FBOX.z, { rot: PI - 0.1, curl: 0.4, walk: 0.3 }), K(4.95, FBOX.x - 0.015, BY, FBOX.z - 0.01, { rot: PI - 0.1, curl: 0.4 }),
  K(5.15, FBOX.x - 0.015, BY, FBOX.z - 0.02, { rot: PI - 0.1, curl: 0.4, snap: 1 }), K(5.5, FBOX.x - 0.015, BY, FBOX.z - 0.02, { rot: PI - 0.1, curl: 0.4, snap: 0 }), K(5.9, FBOX.x - 0.015, BY, FBOX.z - 0.02, { rot: PI - 0.1, curl: 0.4, lick: 1 }), K(6.3, FBOX.x - 0.015, BY, FBOX.z - 0.02, { rot: PI - 0.1, curl: 0.4, lick: 0 }),
  K(8.2, FBOX.x - 0.015, BY, FBOX.z - 0.02, { rot: PI - 0.1, curl: 0.4, look: -0.2 }),
  // weg, während das Terrarium entsteht
  K(8.255, 0, -50, 0, { tp: true, show: 0 }), K(15.6, 0, -50, 0, { show: 0 }),
  // läuft durchs neue Terrarium
  K(15.65, -0.33, yF, -1.760, { tp: true, rot: -PI / 2, walk: 1 }), K(17.3, -0.6, yF, -1.770, { rot: -PI / 2 - 0.15, walk: 1 }),
  K(17.357, -0.62, yF, -1.760, { tp: true, rot: -0.35, look: 0.25 }), K(19.15, -0.62, yF, -1.760, { rot: -0.35, look: -0.2 }),
  // rutscht auf dem glatten Boden
  K(19.214, -0.45, yF, -1.770, { tp: true, rot: -PI / 2 + 0.35, slip: 1, walk: 0.5 }), K(21.9, -0.53, yF, -1.760, { rot: -PI / 2 + 0.1, slip: 1, walk: 0.5 }),
  // Lehm steigt unter ihm, Platten kommen
  K(21.954, -0.6, yF, -1.790, { tp: true, rot: 0.35 }), K(25.9, -0.6, yF, -1.790, { rot: 0.35, look: 0.25 }),
  // läuft über die Platten
  K(25.948, -0.86, yP, -1.700, { tp: true, rot: PI / 2, walk: 1 }), K(27.65, -0.58, yP, -1.700, { rot: PI / 2 - 0.1, walk: 1 }),
  K(27.713, -0.5, yP, -1.730, { tp: true, rot: -0.3, look: 0.15 }), K(29.5, -0.5, yP, -1.730, { rot: -0.3, look: -0.15 }),
  // kalt, träge
  K(29.547, -0.42, yP, -1.750, { tp: true, rot: 0.25, sleep: 0.45, curl: 0.3 }), K(33.15, -0.42, yP, -1.750, { rot: 0.25, sleep: 0.55, curl: 0.3, look: 0.1 }),
  // schaut zur Lampe
  K(33.193, -0.52, yP, -1.730, { tp: true, rot: -PI / 2 - 0.35, lookUp: 0.35 }), K(37.85, -0.52, yP, -1.730, { rot: -PI / 2 - 0.35, lookUp: 0.3, look: 0.15 }),
  // auf dem Sonnenstein
  K(37.883, -0.75, BK, -1.596, { tp: true, rot: PI / 2, curl: 0.2 }), K(42.3, -0.75, BK, -1.596, { rot: PI / 2, curl: 0.2, look: 0.25 }),
  // schläft tagsüber (offen, hell)
  K(42.342, -0.62, yP, -1.66, { tp: true, rot: -PI / 2 + 0.25, sleep: 1, curl: 0.7 }), K(45.33, -0.62, yP, -1.66, { rot: -PI / 2 + 0.25, sleep: 1, curl: 0.7 }), K(45.383, 0, -50, 0, { tp: true, show: 0 }), K(51.3, 0, -50, 0, { show: 0 }),
  // Kopf schaut aus der Feuchthöhle
  K(51.351, -0.64, yP, -1.762, { tp: true, rot: 0, curl: 1, look: 0.15 }), K(53.85, -0.64, yP, -1.762, { rot: 0, curl: 1, look: -0.2 }),
  // abends wach, schaut zur Rückwand hoch
  K(53.917, -0.42, yP, -1.690, { tp: true, rot: PI - 0.25, lookUp: 0.45 }), K(62.0, -0.42, yP, -1.690, { rot: PI - 0.15, lookUp: 0.5, look: -0.1 }),
  // klettert auf der Wurzel
  K(62.055, ...rootPt(-0.12), { tp: true, rot: PI / 2, pitch: ROOT.a, walk: 0.7 }), K(63.3, ...rootPt(0.12), { rot: PI / 2, pitch: ROOT.a, walk: 0.7 }),
  // Heimchen: schaut, schnappt
  K(63.355, -0.62, yP, -1.66, { tp: true, rot: 0.55 }), K(64.6, -0.6, yP, -1.66, { rot: 0.6, look: 0.2 }), K(64.85, -0.6, yP, -1.655, { rot: 0.6, look: 0.2, snap: 1 }), K(65.2, -0.6, yP, -1.655, { rot: 0.6, snap: 0 }), K(65.46, -0.6, yP, -1.655, { rot: 0.6 }),
  // schaut beim Bau der Futterstelle zu, frisst aus der Schale
  K(65.514, -0.58, yP, -1.710, { tp: true, rot: PI / 2 }), K(69.5, -0.58, yP, -1.710, { rot: PI / 2, look: 0.15 }),
  K(69.578, -0.5, yP, -1.6, { tp: true, rot: PI / 2 + 0.05 }), K(70.4, -0.5, yP, -1.6, { rot: PI / 2 + 0.05, look: 0.05 }), K(70.6, -0.49, yP, -1.6, { rot: PI / 2 + 0.05, snap: 1 }), K(70.9, -0.5, yP, -1.6, { rot: PI / 2 + 0.05, snap: 0 }), K(72.2, -0.5, yP, -1.6, { rot: PI / 2 + 0.05 }),
  // trinkt
  K(72.283, -0.43, yP, -1.67, { tp: true, rot: PI / 2, lickOn: 1 }), K(74.0, -0.43, yP, -1.67, { rot: PI / 2, lickOn: 1 }),
  K(POLL_T, -0.43, yP, -1.745, { tp: true, rot: PI / 2 }),
  // Abspann: schaut in die Kamera
  K(END_T, -0.42, yP, -1.72, { tp: true, rot: -0.8, look: 0.1, lookUp: 0.1 }), K(DURATION, -0.42, yP, -1.72, { rot: -0.7, look: -0.15, lookUp: 0.15 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'look', 'lookUp', 'snap', 'show', 'sleep', 'slip', 'curl', 'lick', 'lickOn', 'pitch'];
const DEF = { show: 1 };
const yv = (y, t) => y === yF ? floorY(t) : y === yP ? GY + 0.004 : y;
export function leoAt(t) {
  let i = A0.findIndex(k => k.t > t); if (i < 0) i = A0.length;
  const a = A0[Math.max(0, i - 1)], b = A0[Math.min(A0.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t) };
  let x, y, z, rot;
  if (i >= A0.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = yv(a.y, t); z = a.z; rot = a.rot || 0; if (!a.walk) out.walk = 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(yv(a.y, t), yv(b.y, t), lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  if (out.lickOn) out.lick = Math.max(0, Math.sin(out.tf * 7)) ** 2;
  const blink = Math.sin(out.tf * 1.3 + 0.4) > 0.992 ? 1 : 0; out.blink = blink;
  return { ...out, x, y, z, rot };
}
export function headPos(c) { const up = c.pitch || 0; return [c.x + Math.sin(c.rot) * 0.02 * Math.cos(up), c.y + 0.026 + 0.02 * Math.sin(up), c.z + Math.cos(c.rot) * 0.02 * Math.cos(up)]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = leoAt(t), fx = Math.sin(a.rot), fz = Math.cos(a.rot);
  if (f === 'ah') return headPos(a);
  return [a.x - fx * 0.07, a.y + 0.024 + Math.sin(a.pitch || 0) * -0.05, a.z - fz * 0.07];   // Körpermitte
}

// ---------------- Kamera (feste Positionen; alles im Terrarium wird IM Terrarium gefilmt) ----------------
// [t, ziel, [x,y,z], fov]
const TK = [(T.x0 + T.x1) / 2, T.y + 0.2, (T.z0 + T.z1) / 2];
const IN = (x, y) => [x, TB + 0.025 + y, TI.z1 - 0.02];   // Kamera innen an der Frontscheibe
const FB = [FBOX.x, FY + DESK.h + 0.08, FBOX.z];
const MAIN = [
  [0.0, FB, [1.08, FY + 1.36, -0.42], 46], [0.9, 'ah', [1.42, FY + 1.22, -0.18], 44],
  [1.95, [FBOX.x, FY + 0.86, FBOX.z + 0.18], [1.18, FY + 1.28, 0.78], 46], [3.1, 'ah', [1.45, FY + 1.22, -0.12], 44],
  [3.831, 'ah', [1.44, FY + 1.2, 0.32], 42],
  [4.621, 'ah', [1.48, FY + 1.18, -0.2], 42], [5.4, 'ah', [1.46, FY + 1.16, 0.25], 40],
  [6.362, 'a', [1.36, FY + 1.28, -0.08], 44], [7.2, FB, [1.15, FY + 1.3, 0.62], 46],
  [8.255, [-0.6, FY + 0.6, -1.7], [0.7, FY + 1.75, 0.75], 56], [9.172, [-0.6, FY + 0.85, -1.74], [0.15, FY + 1.3, -0.6], 48],
  [10.228, [-0.6, FY + 0.92, -1.74], [0.25, FY + 1.38, -0.72], 46], [11.0, [-0.6, FY + 0.95, -1.74], [-1.35, FY + 1.42, -0.72], 46],
  [11.494, [-0.6, FY + 0.97, -1.6], [-0.12, FY + 1.15, -0.85], 44], [12.2, [-0.6, FY + 0.97, -1.6], [-0.98, FY + 1.2, -0.88], 44],
  [12.968, [-0.6, FY + 1.2, -1.74], [-0.3, FY + 1.78, -0.92], 46], [13.8, [-0.6, FY + 1.0, -1.74], [0.42, FY + 1.45, -0.7], 48],
  [14.431, [-0.6, FY + 1.0, -1.74], [-0.6, FY + 1.33, -0.52], 46],
  [15.65, 'a', IN(-0.9, 0.12), 58], [16.5, 'ah', IN(-0.88, 0.06), 46],
  [17.357, TK, [-0.12, FY + 1.36, -0.6], 48], [18.2, TK, [-1.1, FY + 1.3, -0.68], 48],
  [19.214, 'a', IN(-0.9, 0.12), 58], [20.3, 'ah', IN(-0.72, 0.17), 48],
  [21.954, [-0.6, TB + 0.02, -1.74], IN(-0.26, 0.19), 64], [22.9, [-0.6, TB + 0.02, -1.74], IN(-0.88, 0.12), 60],
  [23.777, [-0.6, GY, -1.66], IN(-0.4, 0.16), 60], [24.6, [-0.6, GY, -1.66], IN(-0.9, 0.18), 62],
  [25.948, 'a', IN(-0.26, 0.08), 56], [26.9, 'ah', IN(-0.3, 0.05), 46],
  [27.713, TK, [-0.2, FY + 1.36, -0.64], 48], [28.5, [-0.6, GY, -1.68], IN(-0.6, 0.25), 62],
  [29.547, 'ah', IN(-0.62, 0.1), 50], [30.6, 'a', IN(-0.85, 0.14), 58], [31.533, 'ah', IN(-0.25, 0.08), 48],
  [33.193, TK, [-0.6, FY + 1.42, -0.6], 48], [34.3, [-0.83, TB + 0.3, -1.72], IN(-0.42, 0.3), 58],
  [35.747, [-0.83, GY + 0.12, -1.65], IN(-0.42, 0.28), 60], [36.641, [-0.83, T.y + T.h - 0.05, -1.6], [-0.5, FY + 1.62, -0.98], 46],
  [37.883, [-0.83, GY + 0.04, -1.71], IN(-0.6, 0.12), 54], [38.6, 'ah', IN(-0.3, 0.12), 48],
  [38.998, [-0.3, TB + 0.28, -1.86], IN(-0.52, 0.2), 56],
  [40.542, TK, [-0.6, FY + 1.36, -0.58], 48], [41.3, 'a', IN(-0.3, 0.16), 58],
  [42.342, 'ah', IN(-0.9, 0.13), 48], [43.909, 'a', IN(-0.3, 0.14), 58],
  [45.383, [-0.6, GY + 0.05, -1.82], IN(-0.6, 0.22), 64], [46.951, [-0.87, GY + 0.04, -1.82], IN(-0.35, 0.2), 54],
  [48.216, [-0.33, GY + 0.04, -1.84], IN(-0.5, 0.15), 56], [49.482, [-0.64, GY + 0.05, -1.83], IN(-0.58, 0.12), 54], [50.4, [-0.64, GY + 0.09, -1.83], IN(-0.5, 0.18), 54],
  [51.351, 'ah', IN(-0.5, 0.06), 48], [52.616, TK, [-0.6, FY + 1.36, -0.55], 48],
  [53.917, [0.5, 3.2, -3.0], [17.0, 14.5, 11.0], 44],
  [55.704, 'a', IN(-0.8, 0.12), 58], [56.471, TK, [-0.2, FY + 1.36, -0.64], 48],
  [57.167, [-0.6, GY + 0.18, -1.9], IN(-0.5, 0.2), 64], [58.0, [-0.6, GY + 0.18, -1.9], IN(-0.86, 0.12), 60],
  [58.758, [-0.55, GY + 0.22, -1.88], IN(-0.34, 0.15), 58], [59.884, [-0.6, GY + 0.16, -1.73], IN(-0.6, 0.22), 62], [60.9, [-0.6, GY + 0.16, -1.73], IN(-0.3, 0.1), 58],
  [62.055, [-0.6, GY + 0.17, -1.82], IN(-0.6, 0.27), 66], [62.7, 'a', IN(-0.3, 0.2), 54],
  [63.355, 'a', IN(-0.3, 0.1), 58],
  [65.514, TK, [-0.2, FY + 1.36, -0.7], 48], [66.3, 'a', IN(-0.28, 0.12), 56],
  [67.117, [-0.4, GY + 0.02, -1.586], IN(-0.78, 0.16), 54], [68.452, [-0.4, GY + 0.02, -1.586], IN(-0.62, 0.13), 48],
  [69.578, [-0.29, GY + 0.02, -1.566], IN(-0.6, 0.14), 50], [70.3, 'ah', IN(-0.27, 0.07), 46],
  [71.052, [-0.34, GY + 0.02, -1.666], IN(-0.5, 0.12), 52],
  [72.283, [-0.37, GY + 0.03, -1.66], IN(-0.62, 0.22), 60], [73.1, 'ah', IN(-0.25, 0.08), 46],
  [POLL_T, TK, [-0.6, FY + 1.36, -0.58], 48],
  [END_T, 'ah', IN(-0.68, 0.07), 50], [79.6, 'ah', IN(-0.6, 0.06), 46],
];
export const SHOTS = [];
export const HARD = [...new Set([...A0.filter(k => k.tp).map(k => k.t), 53.917, 55.704, POLL_T, END_T])].sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
const IX = [TI.x0 + 0.02, TI.x1 - 0.02], IZ = [TI.z0 + 0.05, TI.z1 - 0.012];
export const inTerr = p => p[0] > TI.x0 && p[0] < TI.x1 && p[2] > TI.z0 && p[2] < TI.z1 + 0.003 && p[1] > TB && p[1] < T.y + T.h;
for (const p of PLAN) {
  const [, focus, pos, fov] = MAIN[p.mi];
  const f0 = focusPos(focus, p.t0 + 0.001);
  const off = p.k % 2 ? 0.1 : 0; let fx = pos.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off);
  if (inTerr(pos) && p.k % 2) fx = [Math.max(IX[0], Math.min(IX[1], pos[0] + (pos[0] > f0[0] ? -0.08 : 0.08))), pos[1], pos[2]];
  SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov, dist: Math.hypot(...fx.map((q, i) => q - f0[i])), k: p.k, inT: inTerr(pos) });
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const ft = focusPos(s.focus, t);
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - s.fixed[0], ft[2] - s.fixed[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, s.dist / 3) * 0.12 * (s.inT ? 0.25 : 1);
  let pos = [s.fixed[0] + d0[0] * 0.08 * u - side * d0[1] / L * sc * u, s.fixed[1] - 0.02 * u * Math.min(1, s.dist), s.fixed[2] + d0[1] * 0.08 * u + side * d0[0] / L * sc * u];
  if (s.inT) pos = [Math.max(IX[0], Math.min(IX[1], pos[0])), Math.max(floorY(t) + 0.03, pos[1]), Math.max(IZ[0], Math.min(IZ[1], pos[2]))];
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

// Heimchen: [x, y, z, rot, hop] je Tier
export function cricketsAt(t, tf) {
  const C = [];
  if (t >= 4.4 && t < 5.2) C.push([FBOX.x - 0.02, BY, FBOX.z - 0.1 + 0.01 * Math.sin(tf * 5), 0.4, 0]);
  if (t >= 63.2 && t < 65.0) [[-0.46, -1.58, 0], [-0.36, -1.62, 1], [-0.52, -1.55, 2]].forEach(([x, z, k]) => { const h = (tf * 1.3 + k * 0.37) % 1; C.push([x + Math.sin(tf * 0.8 + k) * 0.03, GY + 0.004 + Math.max(0, Math.sin(h * PI * 3)) * 0.02 * (h < 0.33 ? 1 : 0), z + Math.cos(tf * 0.7 + k * 2) * 0.02, tf * 0.5 + k, 0]); });
  if (t >= 68.0 && t < POLL_T) [[0.012, 0.008, 0], [-0.015, -0.006, 1], [0.0, -0.015, 2]].forEach(([dx, dz, k]) => { if (k === 0 && t > 70.6) return; C.push([T.x1 - 0.2 + dx + Math.sin(tf * 2 + k) * 0.004, GY + 0.01, TI.z1 - 0.13 + dz, tf * 0.8 + k * 2, 0]); });
  return C;
}

export function stateAt(t, s, words) {
  s.time = t; s.tf = toNew(t);
  // Einzug
  s.fboxLid = R(t, 0.12, 0.55); s.fbox = t < 8.255 ? 1 : 0;
  s.noSand = t >= 3.7 && t < 6.3 ? UD(t, 3.85, 4.1, 6.0, 6.3) : 0;
  s.grains = t >= 5.0 && t < 5.6 ? [0, 1, 2, 3, 4, 5, 6].map(k => R(t, 5.05 + k * 0.04, 5.3 + k * 0.04)) : null;
  // Terrarium
  s.tBase = R(t, 10.25, 10.5); s.tSides = [R(t, 10.45, 10.8), R(t, 10.55, 10.9)]; s.tBack = R(t, 10.75, 11.1); s.tRailB = R(t, 10.95, 11.2); s.tTop = [0, 1, 2, 3].map(k => R(t, 11.1 + k * 0.07, 11.35 + k * 0.07));
  s.glass = [R(t, 11.9, 12.35), R(t, 12.1, 12.55)]; s.mesh = R(t, 13.3, 13.95);
  s.lehm = R(t, 22.6, 23.6); s.plates = [0, 1, 2, 3, 4, 5, 6, 7].map(k => R(t, 24.1 + k * 0.1, 24.35 + k * 0.1));
  // Wärme
  s.cold = t >= 29.5 && t < 33.19 ? UD(t, 29.55, 29.9, 32.9, 33.19) : 0;
  s.lamp = R(t, 36.65, 36.95); s.lampOn = R(t, 37.0, 37.35); s.bask = [R(t, 37.9, 38.15), R(t, 38.0, 38.25), R(t, 38.2, 38.5)];
  s.therm = [R(t, 36.9, 37.2), R(t, 39.1, 39.4)];
  s.warm = s.lampOn * (t >= EVE ? 0.5 : 1);
  // Verstecke
  s.caveW = R(t, 47.0, 47.45); s.caveC = R(t, 48.25, 48.7); s.caveF = R(t, 49.55, 49.9); s.caveFLid = R(t, 49.95, 50.2); s.moss = [0, 1, 2, 3, 4, 5].map(k => R(t, 50.6 + k * 0.06, 50.8 + k * 0.06));
  // Kletterwand
  s.rocks = [0, 1, 2, 3, 4, 5, 6, 7].map(k => R(t, 57.45 + k * 0.11, 57.75 + k * 0.11)); s.ledges = [0, 1, 2, 3, 4].map(k => R(t, 59.1 + k * 0.12, 59.35 + k * 0.12)); s.root = R(t, 60.35, 61.05);
  // Futterstelle
  s.dishes = [R(t, 67.25, 67.55), R(t, 69.62, 69.92), R(t, 71.1, 71.4)];
  // Abend
  s.eve = t >= EVE ? 1 : 0;
  // Gecko + Kamera
  s.a = leoAt(t);
  s.crickets = cricketsAt(t, s.tf);
  s.cam = camAt(t);
  if (t >= POLL_T && t < END_T) s.cam = { pos: [0, -100 + 0.36, 1.95], target: [0, -100 + 0.16, 0], fov: 33, dist: 1.97 };   // Abfrage-Bühne (poll3d.js stageCam)
  s.outside = t >= OUTSIDE[0] && t < OUTSIDE[1] ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', F = [540, 640];
  lab(4.65, 6.25, { text: 'schluckt Sand', sub: 'beim Jagen mit', screen: F, color: '#ffd27a', scale: 1.05 });
  lab(6.4, 8.15, { text: 'Sand', sub: 'verstopft den Darm', screen: F, color: RED, scale: 1.2 });
  lab(10.3, 11.4, { text: 'Holzkasten', screen: F, scale: 1.1 });
  lab(11.9, 12.85, { text: 'Glas', screen: F, color: BLUE, scale: 1.25 });
  lab(13.3, 14.3, { text: 'Gitter', screen: F, scale: 1.25 });
  lab(14.45, 16.1, { text: '80 cm', sub: 'breit', screen: F, color: GRN, scale: 1.35 });
  lab(19.3, 21.5, { text: 'kein Halt', screen: F, color: RED, scale: 1.2 });
  lab(22.6, 23.75, { text: 'Lehm', screen: F, color: ORA, scale: 1.3 });
  lab(24.1, 25.6, { text: 'Steinplatten', screen: F, scale: 1.05 });
  lab(26.0, 27.55, { text: 'wie in', sub: 'der Natur', screen: F, color: GRN, scale: 1.15 });
  lab(29.6, 31.45, { text: 'kann sich nicht', sub: 'selbst wärmen', screen: F, color: BLUE, scale: 1.0 });
  lab(31.55, 33.1, { text: 'ohne Wärme', sub: 'keine Verdauung', screen: F, color: RED, scale: 1.05 });
  lab(36.65, 37.8, { text: 'Lampe', sub: 'von oben', screen: F, color: ORA, scale: 1.2 });
  lab(37.95, 38.95, { text: 'Sonnenstein', screen: F, color: ORA, scale: 1.05 });
  lab(42.4, 43.85, { text: 'schläft', sub: 'tagsüber', screen: F, color: BLUE, scale: 1.2 });
  lab(43.95, 45.3, { text: 'braucht', sub: 'dunkle Verstecke', screen: F, color: '#d9b8ff', scale: 1.1 });
  lab(47.0, 48.15, { text: 'warm', screen: F, color: ORA, scale: 1.3 });
  lab(48.25, 49.4, { text: 'kühl', screen: F, color: BLUE, scale: 1.3 });
  lab(49.55, 51.25, { text: 'feucht', sub: 'mit Moos', screen: F, color: GRN, scale: 1.25 });
  lab(51.4, 52.55, { text: 'zum Häuten', screen: F, color: GRN, scale: 1.1 });
  lab(55.75, 57.1, { text: 'will klettern', screen: F, color: GRN, scale: 1.1 });
  lab(57.45, 58.7, { text: 'Felsplatten', screen: F, scale: 1.1 });
  lab(58.8, 59.85, { text: 'Vorsprünge', screen: F, scale: 1.1 });
  lab(60.35, 61.75, { text: 'Wurzel', screen: F, color: ORA, scale: 1.25 });
  lab(63.4, 65.3, { text: 'nur lebende', sub: 'Insekten', screen: F, color: GRN, scale: 1.15 });
  lab(67.25, 69.4, { text: 'glattes Schälchen', sub: 'Heimchen bleiben drin', screen: F, scale: 0.95 });
  lab(69.62, 71.0, { text: 'Kalk', sub: 'für die Knochen', screen: F, color: '#ffffff', scale: 1.2 });
  lab(71.1, 72.2, { text: 'Wasser', screen: F, color: BLUE, scale: 1.25 });
  [[17.357, 19.1, 'Terrarium'], [27.713, 29.45, 'Steinboden'], [40.542, 42.25, 'Wärmegefälle'], [52.616, 53.85, 'Verstecke'], [62.055, 63.3, 'Kletterwand'], [72.283, 73.95, 'Futterstelle']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 11 ? 1.05 : 1.2 }));
  s.labels = Lb.filter(l => l.text);
  // Temperatur-Labels an den Thermometern (Projektion in der Seite)
  s.tempL = t >= 36.9 && t < 42.3 ? UD(t, 36.95, 37.15, 42.0, 42.3) : 0;
  s.tempR = t >= 39.1 && t < 42.3 ? UD(t, 39.15, 39.35, 42.0, 42.3) : 0;
  // Titel (Nils 10.12.): erst beim Hook-Satz
  s.title = UD(t, 1.95, 2.12, 4.35, 4.62); s.titleK = U(t, 1.95, 2.3);
  // Abfrage: links Bartagame, rechts Degu
  s.poll = t >= POLL_T && t < END_T ? 1 : 0; s.pollIn = U(t, POLL_T, POLL_T + 0.35);
  s.pollA = UD(t, 75.86, 76.0, 76.4, 76.55); s.pollB = UD(t, 76.6, 76.75, 77.1, 77.25); s.pollC = R(t, 77.2, 77.5);
  s.pollT = toNew(t) - toNew(POLL_T);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard && !s.poll ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
