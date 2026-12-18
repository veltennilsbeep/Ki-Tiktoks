// Tier-Doku Rettungs-Reihe #1 – Frettchen: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { ROOM, RM, BT, AQ, FC, TUBE, PLAT, BOWLS, HAM, PIT, S0 } from './tierheim.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen (Intro + Übergang in SCHNITT-Zeit, Rest in Roh-Zeit) ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Frettchen“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = 4.644;                 // „Doch hier wohnen …“ (roh)
export const OUTRO_T = 69.334;               // „Das Telefon klingelt erneut“
export const DURATION = 76.393 + 0.27;
export const ROLL = [1.103, 2.566];          // Trommelwirbel (roh)
const GZ = (RM.z0 + RM.z1) / 2, GX = (RM.x0 + RM.x1) / 2;
// Höhe des Rennmaus-Gehege-Bodens (zieht hoch aufs Regal)
export const LIFT_RM = [11.62, 12.1];
export const rmY = t => lerp(RM.cab + 0.024, RM.up + 0.037, R(t, LIFT_RM[0], LIFT_RM[1]));

// ---------- Frettchen ----------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const HIDE = (t, o = {}) => K(t, 0, -50, 0, { show: 0, ...o });
const TY = 0.016;                                            // auf den Fliesen
const AQX = AQ.x1 - 0.05;
const F = [
  // (Intro/Übergang steuert die Seite selbst, ab MAIN_T diese Keys)
  K(4.4, S0.x, 0, S0.z, { rot: -0.5, look: 0.3, lookUp: 0.2 }),
  // Rennmäuse wohnen schon hier: sitzt, schaut zum Gehege
  K(MAIN_T, -0.3, 0, -0.4, { tp: true, rot: -2.4, lookUp: 0.4, sniff: 1 }), K(6.4, -0.32, 0, -0.42, { rot: -2.45, lookUp: 0.45 }),
  // jagen: schleicht hin, richtet sich am Sideboard auf
  K(6.525, -0.7, 0, -0.9, { tp: true, rot: -2.6, walk: 1, lie: 0.4 }), K(7.5, -1.25, 0, -1.6, { rot: -2.75, walk: 1, lie: 0.4 }), K(7.7, -1.3, 0, -1.68, { rot: PI, rear: 1, lookUp: 0.6 }), K(8.1, -1.3, 0, -1.68, { rot: PI, rear: 1, lookUp: 0.7 }),
  // Umzug: schaut zu
  K(8.127, -1.2, 0, -0.9, { tp: true, rot: PI - 0.3, lookUp: 0.8, sit: 1 }), K(14.4, -1.22, 0, -0.95, { rot: PI - 0.25, lookUp: 0.9 }),
  // Mäuse sicher: richtet sich am Sideboard auf, kommt nicht hin
  K(14.535, -1.6, 0, -1.7, { tp: true, rot: PI + 0.1, rear: 1, lookUp: 0.9 }), K(16.4, -1.6, 0, -1.7, { rot: PI + 0.05, rear: 1, lookUp: 1.0, sad: 0.4 }),
  // springt überall rein: oben auf dem Aquarium-Rand
  K(16.486, -2.05, 0, -0.25, { tp: true, rot: -PI / 2, rear: 1, lookUp: 0.9 }), K(18.8, -2.05, 0, -0.25, { rot: -PI / 2, rear: 1, lookUp: 1.0 }),
  K(18.866, AQX + 0.02, AQ.stand + AQ.h + 0.01, -0.25, { tp: true, rot: -PI / 2, pitch: -0.45, headX: 0.4, sniff: 1 }), K(20.7, AQX + 0.02, AQ.stand + AQ.h + 0.01, -0.22, { rot: -PI / 2 + 0.1, pitch: -0.45, headX: 0.45, look: 0.3 }),
  // Deckel: sitzt davor, schaut hoch
  K(20.828, -1.9, 0, 0.15, { tp: true, rot: -PI / 2 - 0.3, lookUp: 0.6 }), K(23.5, -1.92, 0, 0.12, { rot: -PI / 2 - 0.2, lookUp: 0.7 }),
  // Auslauf: rennt durchs Zimmer
  K(23.603, -1.5, 0, 0.3, { tp: true, rot: 0.6, run: 1 }), K(24.6, -0.6, 0, 1.25, { rot: 1.4, run: 1 }), K(25.6, 0.5, 0, 1.3, { rot: 2.2, run: 1 }), K(26.5, 0.9, 0, 0.3, { rot: 3.0, run: 1 }), K(26.66, 0.82, 0, 0.12, { rot: 3.2, run: 1 }),
  // eigene Ecke: schaut aus dem Zimmer zur leeren Ecke
  K(27.62, 0.9, 0, 0.6, { tp: true, rot: 1.9, look: 0.2 }), K(34.7, 0.95, 0, 0.6, { rot: 1.8, look: -0.2 }),
  // Revier: Kriegstanz auf den Fliesen
  K(34.794, 2.25, TY, -0.4, { tp: true, rot: 0.4, dance: 1 }), K(36.6, 2.2, TY, -0.3, { rot: 1.4, dance: 1 }),
  // jedes Loch: kriecht unter den Sessel
  K(36.687, -1.6, 0, 1.25, { tp: true, rot: -2.4, walk: 1, lie: 0.6 }), K(38.0, -2.05, 0, 1.6, { rot: -2.4, walk: 1, lie: 0.9 }), K(39.3, -2.15, 0, 1.7, { rot: -2.4, lie: 1 }),
  // Röhren: schaut zu
  K(39.438, 2.15, TY, -1.25, { tp: true, rot: -0.5, lookUp: 0.6 }), K(44.5, 2.15, TY, -1.25, { rot: -0.8, lookUp: 0.9 }),
  // Tunnelbahn: Kopf schaut am Ende raus, über dem Terrarium
  K(44.651, PLAT.x + 0.04, PLAT.y + 0.03, PLAT.z, { tp: true, rot: -PI / 2, headX: 0.35, look: 0.2 }), K(46.5, PLAT.x + 0.02, PLAT.y + 0.03, PLAT.z, { rot: -PI / 2, headX: 0.45, look: -0.3 }),
  // Fleisch: schnuppert
  K(46.671, 1.95, TY, 0.7, { tp: true, rot: 0.3, sniff: 1, yawn: 0.6 }), K(49.1, 1.95, TY, 0.7, { rot: 0.2, sniff: 1, yawn: 0 }),
  HIDE(49.125),
  // Näpfe: schaut zu
  K(50.944, 2.45, TY, -0.45, { tp: true, rot: 0.2, look: 0.3 }), K(54.2, 2.45, TY, -0.45, { rot: 0.25, look: 0.1 }),
  // Futterecke: frisst
  K(54.322, BOWLS.x - 0.11, TY, BOWLS.z - 0.27, { tp: true, rot: 0, chew: 1, headX: 0.35 }), K(56.2, BOWLS.x - 0.11, TY, BOWLS.z - 0.27, { rot: 0.05, chew: 1, headX: 0.35 }),
  // schlafen: gähnt, rollt sich ein
  K(56.319, 2.25, TY, -0.2, { tp: true, rot: 0.6, yawn: 1, lie: 0.5 }), K(57.6, 2.25, TY, -0.2, { rot: 0.6, yawn: 0, lie: 1 }), K(58.2, 2.25, TY, -0.2, { rot: 0.6, curl: 1, sleep: 1 }), K(59.4, 2.25, TY, -0.2, { rot: 0.6, curl: 1, sleep: 1 }),
  // Hängematten: schläft weiter / dann in der oberen Hängematte
  K(61.474, HAM.x - 0.02, HAM.y[1] + 0.004, HAM.z, { tp: true, rot: 0.2, curl: 1, sleep: 1 }), K(63.2, HAM.x - 0.02, HAM.y[1] + 0.004, HAM.z, { rot: 0.25, curl: 1, sleep: 1 }),
  // buddeln
  K(63.274, 2.1, TY, 0.75, { tp: true, rot: 0.2, dig: 1 }), K(64.9, 2.1, TY, 0.75, { rot: 0.25, dig: 1 }),
  // Kiste + Bälle: schaut zu
  K(64.969, 1.85, TY, -0.35, { tp: true, rot: 0.9, look: 0.2 }), K(67.4, 1.85, TY, -0.35, { rot: 0.95, look: 0.0 }),
  // Bällebad: steckt im Bälleberg, Kopf + Pfoten raus
  K(67.534, PIT.x + 0.02, 0.0, PIT.z, { tp: true, rot: -0.3, rear: 0.85, lookUp: 0.2 }), K(69.2, PIT.x + 0.02, 0.0, PIT.z, { rot: 0.2, rear: 0.85, look: -0.3 }),
  HIDE(OUTRO_T, { tp: true }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit'];
const DEF = { show: 1, sniff: 0.4 };
function animAt(A, t, seed) {
  let i = A.findIndex(k => k.t > t); if (i < 0) i = A.length;
  const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), seed };
  let x, y, z, rot;
  if (i >= A.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = a.y; z = a.z; rot = a.rot || 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || a.run || b.run) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}
export const ferAt = t => animAt(F, t, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f, c.y + 0.06 + up, c.z + Math.cos(c.rot) * f]; }

// ---------- Rennmäuse (im Gehege, lokal zur Gehege-Gruppe) ----------
const G1 = [
  K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(6.6, -0.25, 0, 0.05, { rot: 0.6, look: 0.2 }),
  K(6.9, -0.25, 0, 0.05, { rot: 0.0, rear: 1, look: 0.0 }), K(8.0, -0.3, 0, 0.08, { rot: 0.0, rear: 1, lookUp: 0.1 }),
  K(8.127, -0.2, 0, 0.0, { rot: 0.3, sniff: 1 }), K(14.4, -0.1, 0, 0.02, { rot: 0.8, walk: 1 }),
  K(14.535, 0.0, 0, 0.1, { tp: true, rot: 0.2, groom: 1, rear: 0.8 }), K(16.2, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 }),
  K(48.378, 0.02, 0, 0.06, { tp: true, rot: 0.4, rear: 0.7, chew: 1 }), K(50.9, 0.02, 0, 0.06, { rot: 0.45, rear: 0.7, chew: 1 }),
];
const G2 = [
  K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(6.6, 0.25, 0, -0.05, { rot: -0.4 }),
  K(6.9, 0.2, 0, 0.02, { rot: 0.2, rear: 1 }), K(8.0, 0.2, 0, 0.02, { rot: 0.1, rear: 1 }),
  K(8.127, 0.3, 0, -0.05, { rot: -0.4, sniff: 1 }), K(14.4, 0.3, 0, -0.05, { rot: -0.5 }),
  K(48.378, 0.14, 0, 0.1, { tp: true, rot: -0.3, chew: 1 }), K(50.9, 0.14, 0, 0.1, { rot: -0.25, chew: 1 }),
];
export const g1At = t => animAt(G1, t, 0.5), g2At = t => animAt(G2, t, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'f'/'fh' Frettchen, 'g' Rennmäuse (Weltpos.), 'd' Bartagame, 'x' Axolotl, oder [x,y,z]
// pos: [x,y,z] oder ['RMIN', x, dy] (Innenkamera im Rennmaus-Gehege, vorne an der Scheibe)
const RMIN = (x, dy) => ['RMIN', x, dy];
const BTS = (BT.x0 + BT.x1) / 2, BTZ = (BT.z0 + BT.z1) / 2;
const MAIN = [
  [MAIN_T, 'g', RMIN(-0.4, 0.16), 58], [5.875, 'g', RMIN(0.4, 0.13), 54],
  [6.525, 'f', [0.1, 0.55, 0.3], 50], [7.245, 'fh', [-0.6, 0.35, -0.95], 46],
  [8.127, [GX, 0.9, GZ], [0.3, 1.2, 0.4], 50], [9.369, [GX, 1.3, RM.z0], [-0.6, 1.2, -0.3], 52],
  [10.844, [GX, 1.3, GZ], [0.0, 1.5, -0.5], 50], [11.62, [GX, 1.1, GZ], [-1.4, 0.9, 0.2], 54], [12.457, [GX, 1.65, GZ], [-0.9, 1.95, -0.6], 50],
  [13.061, [GX, 1.8, RM.z1 + 0.02], [-1.35, 1.8, -1.2], 44],
  [14.535, [GX, 1.1, GZ], [-0.8, 0.5, 0.4], 56], [15.313, 'g', RMIN(0.2, 0.1), 46],
  [16.486, 'fh', [-1.5, 0.35, 0.3], 48], [17.589, [AQ.x1, 0.95, -0.25], [-1.6, 0.6, 0.6], 54],
  [18.866, 'fh', [-1.8, 1.4, 0.4], 46], [19.562, [AQ.x0 + 0.25, 0.9, -0.25], [-1.6, 1.45, -0.35], 48],
  [20.828, [(AQ.x0 + AQ.x1) / 2, 1.2, -0.25], [-1.4, 1.5, 0.9], 50], [21.594, [(AQ.x0 + AQ.x1) / 2, 1.2, -0.25], [-1.6, 1.35, -1.0], 52], [22.476, [(AQ.x0 + AQ.x1) / 2, 1.0, -0.25], [-1.0, 1.25, 0.6], 56],
  [23.603, 'f', [-0.6, 0.7, 2.1], 56], [25.182, 'f', [1.4, 0.6, 2.0], 52], [26.064, 'f', [1.6, 0.8, 0.8], 54],
  [27.62, [2.1, 0.15, -0.7], [0.15, 0.85, 1.75], 56], [28.699, 'fh', [0.4, 0.35, 0.0], 46],
  [30.22, [2.25, 0.0, -0.6], [0.6, 1.7, 1.3], 54], [31.033, [2.3, 0.0, -0.4], [2.9, 1.6, 2.2], 52],
  [31.613, [1.6, 0.3, -0.6], [0.4, 0.8, 0.9], 52], [32.217, [2.2, 0.3, 1.45], [1.0, 0.9, 2.4], 52], [33.239, [1.6, 0.3, 0.45], [0.6, 0.7, 1.3], 50],
  [34.794, [2.25, 0.3, -0.6], [0.5, 1.6, 2.2], 54], [35.282, 'f', [2.05, 0.5, 0.95], 48],
  [36.687, 'f', [-0.8, 0.5, 0.6], 50], [37.836, [-2.15, 0.1, 1.7], [-1.3, 0.45, 0.8], 50],
  [39.438, [2.5, 0.2, -2.0], [2.2, 0.9, 0.4], 56], [40.24, [2.6, 0.6, -2.2], [2.3, 0.6, 0.6], 56], [41.168, [2.78, 1.1, -2.38], [1.4, 0.9, 0.3], 56],
  [42.039, [1.6, 1.4, -2.38], [1.9, 1.2, -0.2], 54], [42.619, [0.6, 1.35, -2.3], [0.2, 1.0, 0.2], 54], [43.374, 'd', [0.8, 1.0, -0.6], 50],
  [44.651, [PLAT.x + 0.05, 1.42, PLAT.z + 0.02], [0.35, 1.75, -1.15], 48], [45.429, [0.2, 1.1, -2.2], [0.9, 1.25, -0.9], 52],
  [46.671, 'fh', [2.25, 0.3, 1.3], 44], [48.378, 'g', RMIN(-0.15, 0.1), 46], [49.585, 'g', RMIN(0.3, 0.14), 50],
  [50.944, [BOWLS.x, 0.1, BOWLS.z], [1.85, 0.8, 0.2], 50], [51.977, [BOWLS.x, 0.05, BOWLS.z], [2.0, 0.55, 0.4], 46], [52.569, [0.5, 1.0, -0.8], [2.6, 1.6, 2.4], 60],
  [54.322, 'fh', [2.0, 0.4, 1.4], 46], [55.123, 'f', [1.75, 0.65, 1.35], 50],
  [56.319, 'fh', [1.85, 0.3, 0.3], 44], [57.608, 'f', [1.75, 0.75, 0.7], 48],
  [59.466, [HAM.x, 0.7, HAM.z], [1.7, 0.9, 0.2], 54], [60.592, [HAM.x, 0.7, HAM.z], [1.75, 1.1, -0.4], 54],
  [61.474, 'f', [1.95, 1.4, -0.15], 44], [62.217, [HAM.x, 0.65, HAM.z], [1.75, 0.85, 0.4], 56],
  [63.274, 'fh', [1.7, 0.3, 1.25], 44], [64.26, 'f', [2.6, 0.45, 1.3], 46],
  [64.969, [PIT.x, 0.1, PIT.z], [1.75, 0.85, 1.3], 52], [65.921, [PIT.x, 0.12, PIT.z], [1.9, 0.75, 1.2], 48], [66.49, [PIT.x, 0.12, PIT.z], [1.75, 0.55, 0.75], 46],
  [67.534, 'fh', [1.75, 0.45, 0.85], 44], [68.196, [PIT.x, 0.15, PIT.z], [1.8, 0.75, 1.1], 50],
];
export const SHOTS = [];
export const HARD = [...new Set([MAIN_T, ...F.filter(k => k.tp && k.t > MAIN_T).map(k => k.t), OUTRO_T])].sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'f' || f === 'fh') { const a = ferAt(t); return f === 'fh' ? headPos(a) : [a.x, a.y + 0.05 + (a.rear || 0) * 0.08, a.z]; }
  if (f === 'g') { const a = g1At(t), b = g2At(t); return [GX + (a.x + b.x) / 2, rmY(t) + 0.014 + RM.fill + 0.04, GZ + (a.z + b.z) / 2]; }
  if (f === 'd') return [BT.x1 - 0.35, BT.cab + 0.2, BTZ - 0.05];
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k }); }
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base;
  if (s.pos0[0] === 'RMIN') base = [GX + s.pos0[1] + (s.k % 2 ? 0.06 : 0), rmY(t) + 0.014 + RM.fill + s.pos0[2], RM.z1 - 0.03];
  else { const f0 = focusPos(s.focus, s.t0 + 0.001), off = s.k % 2 ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  const dist = Math.hypot(...base.map((q, i) => q - ft[i])); const inR = s.pos0[0] === 'RMIN';
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (inR ? 0.2 : 1);
  const pos = [base[0] + d0[0] * 0.08 * u - side * d0[1] / L * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u + side * d0[0] / L * sc * u];
  return { pos, target: ft, fov: s.fov, dist, inR };
}

// ---------- Untertitel ----------
export function wordAt(t, words) {
  for (let i = 0; i < words.length; i++) { const [w, a, b] = words[i]; const next = words[i + 1];
    const end = next ? Math.min(next[1], Math.max(b, a + 0.2) + 0.08) : b + 0.3;
    if (t >= a - 0.02 && t < end) return [w.replace(/[.,:?!…]/g, ''), a - 0.02]; }
  return ['', 0];
}

export function stateAt(t, s, words) {
  s.time = t; s.tc = toNew(t); s.tf = s.tc;
  // Umzug Rennmäuse
  s.brackets = [R(t, 10.15, 10.4), R(t, 10.3, 10.55)]; s.shelf = R(t, 11.2, 11.55); s.rmY = rmY(t); s.rmLid = R(t, 12.45, 12.85); s.lock = R(t, 13.06, 13.3);
  // Aquarium-Deckel
  s.aqLid = R(t, 21.55, 22.35);
  // Revier
  s.tiles = R(t, 30.35, 31.45); s.posts = R(t, 31.62, 31.95); s.fence = [0, 1, 2, 3, 4].map(k => R(t, 31.85 + k * 0.17, 32.15 + k * 0.17)); s.door = R(t, 33.45, 33.95);
  // Röhren
  s.tubes = [39.85, 40.3, 41.2, 42.05, 42.55, 43.15].map(a => R(t, a, a + 0.35)); s.plat = R(t, 43.5, 43.75);
  // Futterecke
  s.bowlMat = R(t, 51.6, 51.85); s.bowls = [R(t, 51.85, 52.1), R(t, 52.0, 52.25)]; s.meat = [0, 1, 2, 3, 4].map(k => R(t, 52.3 + k * 0.06, 52.45 + k * 0.06)); s.water = R(t, 52.7, 53.0);
  // Hängematten
  s.hams = [R(t, 60.05, 60.4), R(t, 60.5, 60.85)];
  // Bällebad
  s.pit = R(t, 65.45, 65.7); s.pitW = [0, 1, 2, 3].map(k => R(t, 65.6 + k * 0.08, 65.85 + k * 0.08)); s.balls = t; s.ballT0 = 66.1;
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t);
  s.drag = { bob: (t > 42.6 && t < 46.6) ? 1 : 0.15, lookUp: (t > 42.6 && t < 46.6) ? 0.5 : 0, puff: (t > 44.6 && t < 46.6) ? 0.6 : 0.15 };
  s.axo = { look: t > 18.8 && t < 20.8 ? 0.5 : 0, up: t > 18.8 && t < 20.8 ? 1 : 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  // Labels
  const Lb = []; const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', Fp = [540, 640];
  lab(7.2, 8.1, { text: 'Jäger!', screen: Fp, color: RED, scale: 1.4 });
  lab(10.2, 10.85, { text: 'Halterung', screen: Fp, scale: 1.2 }); lab(11.2, 11.95, { text: 'Regalbrett', screen: Fp, color: ORA, scale: 1.2 });
  lab(12.45, 13.0, { text: 'Gitterdeckel', screen: Fp, scale: 1.1 }); lab(13.06, 14.0, { text: 'Schloss', screen: Fp, color: '#ffd23a', scale: 1.3 });
  lab(14.6, 16.1, { text: 'sicher', screen: Fp, color: GRN, scale: 1.4 });
  lab(17.2, 18.4, { text: 'springt', sub: 'überall rein', screen: Fp, color: RED, scale: 1.15 });
  lab(21.6, 22.9, { text: 'fester Deckel', screen: Fp, color: BLUE, scale: 1.1 });
  lab(25.0, 26.7, { text: 'Auslauf', sub: 'stundenlang', screen: Fp, color: ORA, scale: 1.25 });
  lab(30.35, 31.5, { text: 'Fliesen', screen: Fp, scale: 1.3 }); lab(31.7, 32.9, { text: 'Gitter', sub: 'rundherum', screen: Fp, color: ORA, scale: 1.25 }); lab(33.4, 34.1, { text: 'Tür', screen: Fp, color: '#ffd23a', scale: 1.4 });
  lab(37.4, 38.9, { text: 'jedes Loch', screen: Fp, color: RED, scale: 1.2 });
  lab(40.2, 41.1, { text: 'Röhren', screen: Fp, color: BLUE, scale: 1.3 }); lab(42.1, 44.1, { text: 'über das', sub: 'Terrarium', screen: Fp, color: ORA, scale: 1.15 });
  lab(47.4, 48.3, { text: 'Fleisch', screen: Fp, color: RED, scale: 1.4 }); lab(48.5, 50.4, { text: 'Körner', sub: 'nur für Mäuse', screen: Fp, color: ORA, scale: 1.2 });
  lab(51.8, 53.9, { text: 'eigene Näpfe', screen: Fp, color: BLUE, scale: 1.1 });
  lab(57.9, 59.2, { text: '20 Stunden', sub: 'Schlaf', screen: Fp, color: BLUE, scale: 1.15 });
  lab(60.0, 61.3, { text: 'Hängematten', screen: Fp, color: ORA, scale: 1.1 });
  lab(63.8, 64.9, { text: 'buddeln', screen: Fp, color: ORA, scale: 1.35 }); lab(66.0, 67.3, { text: 'bunte Bälle', screen: Fp, color: '#ff8fab', scale: 1.15 });
  [[34.794, 36.1, 'Frettchen-Revier'], [44.651, 46.1, 'Tunnelbahn'], [54.322, 55.85, 'Futterecke'], [61.474, 63.05, 'Schlafecke'], [67.534, 69.05, 'Bällebad']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 11 ? 0.95 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
