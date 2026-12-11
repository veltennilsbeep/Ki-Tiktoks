// Tier-Doku #14 – Feuersalamander: Timeline (Zeiten = Roh-Voice-over words.json; Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const POLL_T = 72.203;                // „Welches Tier soll als nächstes einziehen?“
export const END_T = 77.729;                 // „Folg mir …“
export const DURATION = 79.506 + 0.27;
export const WINTER = [61.069, 63.367];      // Außen-Totale im Schnee
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
// Layout (muss zu salamander.js passen)
const FY = 2.6, LT = { x: 0.6, z: -1.8, h: 0.45 }, TY = FY + LT.h;            // Couchtisch-Oberkante
const TER = { x0: 0.0, x1: 1.0, z0: -4.0, z1: -3.5 }, TCX = 0.5, TCZ = -3.75, TF = 0.825, GYT = 0.895;   // Terrarium: Glasboden / Waldboden
const WB0 = [3.05, 1.455, -3.75], WB1 = [3.05, 0.472, -3.82];                  // Winterbox: Tisch -> Kühlschrank
export const wbPos = t => { const u = R(t, 68.55, 69.1); return [lerp(WB0[0], WB1[0], u), lerp(WB0[1], WB1[1], u), lerp(WB0[2], WB1[2], u) + Math.sin(u * PI) * 0.5]; };

// ---------------- Salamander ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const A0 = [
  // Einzug: in der Transportbox, krabbelt raus auf den Couchtisch
  K(0, 0.3, TY + 0.012, -1.8, { rot: PI / 2 }), K(0.7, 0.3, TY + 0.012, -1.8, { rot: PI / 2, look: 0.2 }),
  K(1.25, 0.5, TY + 0.09, -1.8, { rot: PI / 2, walk: 0.8 }), K(1.6, 0.6, TY + 0.06, -1.8, { rot: PI / 2, walk: 0.8 }), K(2.12, 0.7, TY + 0.002, -1.8, { rot: PI / 2, walk: 0.8 }),
  K(2.6, 0.72, TY + 0.002, -1.82, { rot: PI / 2 + 0.2, look: 0.2 }), K(7.0, 0.72, TY + 0.002, -1.82, { rot: PI / 2 + 0.3, look: -0.2 }),
  // Keller: sitzt im neuen Terrarium (Glasboden)
  K(17.415, TCX - 0.05, TF, TCZ, { tp: true, rot: 0.5 }), K(24.13, TCX + 0.05, TF, TCZ + 0.02, { rot: 0.9, walk: 0.25 }),
  // Bodengrund: rausgenommen, kommt danach zurück
  K(24.138, 0, 0, 0, { tp: true, show: 0 }), K(29.86, 0, 0, 0, { show: 0 }),
  K(29.873, 0.35, GYT + 0.004, -3.72, { tp: true, rot: 1.0 }), K(33.43, 0.42, GYT + 0.004, -3.7, { rot: 1.2, walk: 0.3 }),
  // tagsüber: läuft offen herum
  K(33.437, 0.25, GYT + 0.004, -3.66, { tp: true, rot: PI / 2 - 0.2, walk: 0.6 }), K(36.6, 0.55, GYT + 0.004, -3.72, { rot: PI / 2 + 0.2, walk: 0.6 }),
  K(36.607, 0.7, GYT + 0.004, -3.82, { tp: true, rot: 2.6, look: 0.3 }), K(39.26, 0.7, GYT + 0.004, -3.82, { rot: 2.6, look: -0.3 }),
  // Verstecke-Bau: sitzt rechts
  K(39.265, 0.62, GYT + 0.004, -3.6, { tp: true, rot: -2.2 }), K(44.21, 0.62, GYT + 0.004, -3.6, { rot: -2.2, look: 0.2 }),
  // unter der Rinde, Kopf schaut raus
  K(44.223, 0.07, GYT + 0.004, -3.81, { tp: true, rot: -PI / 2 }), K(45.68, 0.07, GYT + 0.004, -3.81, { rot: -PI / 2, look: 0.25 }),
  // an der tiefen Schüssel
  K(45.685, 0.4, GYT + 0.004, -3.86, { tp: true, rot: 1.25, look: 0.1 }), K(48.85, 0.4, GYT + 0.004, -3.86, { rot: 1.25, look: -0.1 }),
  // Schale-Bau: wartet am Stein
  K(48.855, 0.33, GYT + 0.004, -3.6, { tp: true, rot: 2.0 }), K(52.29, 0.33, GYT + 0.004, -3.6, { rot: 2.0, look: 0.2 }),
  // sitzt in der Badestelle
  K(52.303, 0.56, GYT + 0.02, -3.77, { tp: true, rot: 0.9 }), K(53.92, 0.56, GYT + 0.02, -3.77, { rot: 0.9, look: 0.2 }),
  // Wurm bewegt sich -> schnappt
  K(53.928, 0.44, GYT + 0.004, -3.61, { tp: true, rot: -PI / 2 }), K(55.15, 0.44, GYT + 0.004, -3.61, { rot: -PI / 2, look: 0.05 }), K(55.3, 0.43, GYT + 0.004, -3.61, { rot: -PI / 2, snap: 1 }), K(55.6, 0.43, GYT + 0.004, -3.61, { rot: -PI / 2, snap: 0 }),
  K(55.879, 0.62, GYT + 0.004, -3.6, { tp: true, rot: 1.6 }), K(61.06, 0.62, GYT + 0.004, -3.6, { rot: 1.6, look: 0.2 }),
  // Winter: in die Box mit Moos (folgt der Box), schläft
  K(61.069, 0.62, GYT + 0.004, -3.6, { tp: true, rot: 1.6, sleep: 0.4 }), K(67.43, 0.62, GYT + 0.004, -3.6, { rot: 1.6, sleep: 0.5 }),
  K(67.443, 0, 0, 0, { tp: true, inBox: 1, rot: 0.4, curl: 1, sleep: 1 }), K(72.2, 0, 0, 0, { inBox: 1, rot: 0.4, curl: 1, sleep: 1 }),
  // Abspann: zurück im Frühlings-Terrarium, schaut in die Kamera
  K(END_T, 0.56, GYT + 0.02, -3.74, { tp: true, rot: 0.1, look: 0.15 }), K(DURATION, 0.56, GYT + 0.02, -3.74, { rot: 0.05, look: -0.15 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'look', 'snap', 'curl', 'sleep', 'show', 'inBox'];
const DEF = { show: 1 };
export function salAt(t) {
  let i = A0.findIndex(k => k.t > t); if (i < 0) i = A0.length;
  const a = A0[Math.max(0, i - 1)], b = A0[Math.min(A0.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), ph: 0 };
  let x, y, z, rot;
  if (i >= A0.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = a.y; z = a.z; rot = a.rot || 0; if (!a.walk) out.walk = 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  if (out.inBox > 0.5) { const p = wbPos(t); x = p[0] - 0.08; y = p[1] + 0.03; z = p[2] + 0.02; }
  return { ...out, x, y, z, rot };
}
export function headPos(c) { return [c.x, c.y + 0.02, c.z]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = salAt(t), fx = Math.sin(a.rot), fz = Math.cos(a.rot);
  if (f === 'ah') return [a.x + fx * 0.005, a.y + 0.018, a.z + fz * 0.005];
  return [a.x - fx * 0.06, a.y + 0.015, a.z - fz * 0.06];   // Körpermitte
}

// ---------------- Kamera (fast nur feste Positionen; Innenaufnahmen IM Terrarium) ----------------
const LIVC = [0.5, TY + 0.05, -1.8], THL = [3.69, FY + 1.45, -0.6], HOUSEC = [0.6, 2.6, -4.5], CEL = [0.6, 0.95, -3.7], THC = [-0.7, 1.45, -4.19];
const TERC = [TCX, 0.95, TCZ], KIST = [1.42, 0.92, -3.77], FRC = [3.05, 0.55, -3.8], WBC = [3.05, 1.5, -3.75];
// [t, ziel, [x,y,z], fov]
const MAIN = [
  [0.0, [0.38, TY + 0.06, -1.8], [1.15, TY + 0.45, -1.15], 46], [1.2, 'a', [0.98, TY + 0.2, -1.55], 44],
  [2.276, LIVC, [1.6, TY + 0.75, -0.55], 46], [3.4, [0.75, TY + 0.3, -1.85], [1.6, TY + 0.6, -0.9], 46],
  [4.957, 'ah', [0.95, TY + 0.1, -1.62], 40], [6.0, 'ah', [0.66, TY + 0.05, -1.58], 40],
  [7.79, THL, [2.75, FY + 1.5, -0.35], 44], [8.6, [-0.4, FY + 1.0, -4.6], [2.6, FY + 1.6, 0.4], 56],
  [9.741, [0, 4.0, -2], [10, 9, -20], 50], [11.0, CEL, [2.5, 1.6, -0.9], 52],
  [12.063, [0.5, 0.85, -3.75], [1.4, 1.35, -2.8], 46], [13.189, TERC, [-0.3, 1.25, -2.85], 46], [14.223, TERC, [1.35, 1.55, -2.9], 46],
  [15.813, THC, [-0.15, 1.5, -3.05], 44], [17.415, TERC, [0.75, 1.45, -2.3], 46], [18.1, 'a', [0.6, 1.0, -3.05], 40],
  [19.203, 'a', [0.16, 1.04, -3.56], 56], [20.341, 'ah', [0.82, 0.92, -3.56], 52], [22.083, 'a', [0.85, 1.1, -3.92], 56], [23.0, 'ah', [0.22, 0.9, -3.6], 50],
  [24.138, TERC, [0.5, 1.4, -2.75], 46], [26.436, TERC, [1.3, 1.3, -2.9], 46], [27.42, [0.5, 0.9, -3.75], [0.08, 1.2, -3.54], 62], [28.6, [0.5, 0.9, -3.75], [0.93, 1.2, -3.55], 62],
  [29.873, 'a', [0.12, 1.12, -3.56], 58], [30.8, 'ah', [0.66, 0.96, -3.56], 50], [31.661, [0.5, 0.92, -3.75], [0.5, 1.26, -3.53], 64],
  [33.437, 'a', [0.08, 1.05, -3.54], 58], [34.5, 'a', [0.9, 1.08, -3.54], 58], [36.607, 'ah', [0.93, 0.98, -3.62], 50], [37.8, 'a', [0.95, 1.15, -3.95], 56],
  [39.265, [0.5, 0.92, -3.75], [0.5, 1.26, -3.53], 64], [41.158, [0.22, 0.92, -3.8], [0.94, 1.2, -3.54], 60], [42.028, [0.72, 0.92, -3.84], [0.06, 1.2, -3.54], 58], [43.027, [0.82, 0.93, -3.7], [0.5, 1.27, -3.53], 62],
  [44.223, 'ah', [0.07 - 0.16, 0.0, 0.0], 0], [44.9, [0.25, 0.92, -3.78], [0.94, 1.2, -3.54], 58],
  [45.685, [0.5, 0.93, -3.78], [0.06, 1.2, -3.54], 58], [46.986, [0.5, 0.92, -3.78], [0.5, 1.27, -3.53], 62],
  [48.855, [0.55, 0.92, -3.77], [0.5, 1.27, -3.53], 62], [50.759, [0.6, 0.92, -3.77], [0.06, 1.2, -3.54], 56],
  [52.303, 'ah', [0.56, 0.99, -3.55], 50], [53.0, [0.55, 0.92, -3.77], [0.94, 1.2, -3.54], 58],
  [53.928, [0.36, 0.92, -3.61], [0.12, 1.05, -3.55], 54], [54.9, 'ah', [0.2, 0.96, -3.57], 46],
  [55.879, KIST, [1.9, 1.5, -2.8], 46], [56.6, KIST, [1.0, 1.5, -2.95], 46], [57.574, [1.42, 0.97, -3.77], [1.45, 1.5, -3.2], 50], [58.4, [1.42, 0.97, -3.77], [1.7, 1.42, -3.25], 48],
  [59.188, [0.95, 0.95, -3.75], [1.3, 1.5, -2.55], 48],
  [61.069, [0, 4.0, -2], [-11, 10, -21], 50], [62.0, [0, 4.5, 0], [10, 6.5, 14], 50],
  [63.367, THC, [-0.1, 1.55, -3.1], 44], [64.5, CEL, [2.6, 1.7, -0.7], 54],
  [66.201, WBC, [2.4, 2.05, -2.9], 46], [67.443, WBC, [2.75, 1.85, -3.2], 44], [68.116, [3.0, 1.0, -3.6], [1.6, 1.8, -1.9], 50],
  [69.045, FRC, [3.05, 0.95, -2.75], 50], [70.392, FRC, [2.7, 0.8, -2.85], 50],
  [POLL_T, CEL, [2.5, 1.6, -0.9], 52],
  [END_T, 'ah', [0.55, 0.98, -3.55], 44], [78.6, 'ah', [0.62, 0.96, -3.56], 42],
];
export const SHOTS = [];
export const HARD = [...new Set([...A0.filter(k => k.tp).map(k => k.t), 9.741, 11.0, 15.813, 61.069, 63.367, 66.201, POLL_T, END_T])].sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
for (const p of PLAN) {
  const [, focus, pos, fov] = MAIN[p.mi];
  let fx = pos;
  if (fov === 0) { const a = salAt(p.t0 + 0.001); fx = [a.x - 0.17, a.y + 0.06, a.z + 0.06]; }   // Versteck: seitlich vor dem Kopf
  const f0 = focusPos(focus, p.t0 + 0.001);
  const off = p.k % 2 ? 0.12 : 0; fx = fx.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off);
  SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov: fov || 46, dist: Math.hypot(...fx.map((q, i) => q - f0[i])), k: p.k });
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const ft = focusPos(s.focus, t);
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - s.fixed[0], ft[2] - s.fixed[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, s.dist / 3) * 0.12;
  const pos = [s.fixed[0] + d0[0] * 0.08 * u - side * d0[1] / L * sc * u, s.fixed[1] - 0.02 * u * Math.min(1, s.dist), s.fixed[2] + d0[1] * 0.08 * u + side * d0[0] / L * sc * u];
  return { pos, target: ft, fov: s.fov, dist: s.dist };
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
  s.tboxLid = R(t, 0.15, 0.6); s.tbox = t < 9.74 ? 1 : 0;
  s.heat = t >= 2.2 && t < 9.74 ? R(t, 2.9, 3.2) : 0; s.noLamp = t >= 3.9 && t < 4.96 ? R(t, 3.95, 4.2) : 0;
  s.lTherm = 0.45 + 0.42 * R(t, 7.9, 8.7);
  // Keller-Thermometer: 16 °C, im Winter 12 °C (zu warm für Winterruhe)
  s.cTherm = t < 63.0 ? 0.15 + 0.25 * R(t, 15.9, 16.5) : 0.33;
  // Terrarium
  s.tBase = R(t, 12.1, 12.5); s.tEdges = [0, 1, 2, 3].map(k => R(t, 13.25 + k * 0.1, 13.7 + k * 0.1)); s.tTop = R(t, 13.8, 14.1); s.tLid = R(t, 14.6, 15.3);
  s.tSoil = R(t, 26.5, 27.3); s.leaves = Array.from({ length: 26 }, (_, k) => R(t, 27.45 + k * 0.035, 27.65 + k * 0.035)); s.moss = Array.from({ length: 9 }, (_, k) => R(t, 28.62 + k * 0.07, 28.85 + k * 0.07));
  s.spray = t >= 29.87 && t < 31.6 ? 1 : 0;
  s.bark = R(t, 41.2, 41.5); s.stone = R(t, 42.1, 42.4); s.roots = [0, 1, 2, 3, 4].map(k => R(t, 43.05 + k * 0.12, 43.35 + k * 0.12));
  s.deep = t >= 45.6 && t < 49.2 ? R(t, 45.75, 46.0) * (1 - R(t, 48.9, 49.15)) : 0; s.noDeep = t >= 46.99 && t < 48.85 ? R(t, 47.05, 47.3) : 0;
  s.dish = R(t, 49.2, 49.5); s.dishW = R(t, 49.7, 50.3); s.exitStone = R(t, 51.1, 51.4);
  s.fWorm = t >= 53.9 && t < 55.4 ? 1 : 0;
  s.kBase = R(t, 55.95, 56.2); s.kWalls = [0, 1, 2, 3].map(k => R(t, 56.2 + k * 0.08, 56.5 + k * 0.08)); s.kSoil = R(t, 56.6, 57.2); s.kLeaves = R(t, 57.2, 57.5);
  s.worms = [0, 1, 2, 3].map(k => R(t, 57.6 + k * 0.12, 57.85 + k * 0.12)); s.asseln = [0, 1, 2, 3].map(k => R(t, 58.4 + k * 0.1, 58.65 + k * 0.1));
  s.wb = R(t, 66.3, 66.55); s.wbWalls = R(t, 66.55, 66.85); s.wbMoss = R(t, 66.9, 67.3); s.wbLid = R(t, 67.9, 68.15); s.wbPos = wbPos(t);
  s.fDoor = t < POLL_T ? R(t, 68.1, 68.5) : 0;
  s.snow = t >= WINTER[0] && t < WINTER[1] ? 1 : 0;
  // Salamander + Kamera
  s.a = salAt(t);
  s.cam = camAt(t);
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', F = [540, 640];
  lab(5.0, 6.35, { text: 'kein Reptil', screen: F, color: RED, scale: 1.15 });
  lab(6.4, 7.6, { text: 'Lurch', sub: '(Amphibie)', screen: F, color: GRN, scale: 1.25 });
  lab(8.0, 9.7, { text: 'über 20 °C', sub: 'gefährlich', screen: F, color: RED, scale: 1.2 });
  lab(12.3, 13.15, { text: 'Bodenplatte', screen: F, scale: 1.05 });
  lab(13.5, 14.2, { text: 'Glas', screen: F, scale: 1.25 });
  lab(14.7, 15.7, { text: 'Lüftungsgitter', screen: F, scale: 1.0 });
  lab(16.0, 17.35, { text: '16 °C', sub: 'kühl', screen: F, color: BLUE, scale: 1.3 });
  lab(20.2, 21.95, { text: 'Haut trocknet aus', screen: F, color: RED, scale: 0.95 });
  lab(22.2, 24.0, { text: 'atmet über', sub: 'die Haut', screen: F, color: GRN, scale: 1.1 });
  lab(26.6, 27.4, { text: 'Walderde', screen: F, scale: 1.15 });
  lab(27.85, 28.6, { text: 'Laub', screen: F, color: '#e0a050', scale: 1.25 });
  lab(28.7, 29.7, { text: 'Moos', screen: F, color: GRN, scale: 1.25 });
  lab(30.0, 31.6, { text: '1× am Tag', sub: 'sprühen', screen: F, color: BLUE, scale: 1.15 });
  lab(33.8, 35.5, { text: 'tagsüber:', sub: 'verstecken', screen: F, color: GRN, scale: 1.1 });
  lab(36.9, 39.1, { text: 'im Wald: unter', sub: 'Steinen + Holz', screen: F, color: GRN, scale: 1.0 });
  lab(41.25, 42.0, { text: 'Rinde', screen: F, color: '#e0a050', scale: 1.25 });
  lab(42.1, 42.95, { text: 'flacher Stein', screen: F, scale: 1.05 });
  lab(43.1, 44.15, { text: 'Wurzelhöhle', screen: F, color: '#e0a050', scale: 1.05 });
  lab(46.2, 46.95, { text: 'kann kaum', sub: 'schwimmen', screen: F, color: RED, scale: 1.1 });
  lab(49.3, 50.7, { text: 'flach!', sub: '1–2 cm Wasser', screen: F, color: BLUE, scale: 1.2 });
  lab(51.2, 52.25, { text: 'Ausstieg', screen: F, scale: 1.15 });
  lab(54.3, 55.85, { text: 'nur lebendes', sub: 'Futter', screen: F, color: GRN, scale: 1.05 });
  lab(57.7, 58.6, { text: 'Regenwürmer', screen: F, color: '#ff9fb0', scale: 1.05 });
  lab(58.6, 59.2, { text: 'Asseln', screen: F, scale: 1.2 });
  lab(61.5, 63.35, { text: 'Winterruhe', screen: F, color: BLUE, scale: 1.2 });
  lab(63.6, 65.3, { text: 'Keller: 12 °C', sub: 'zu warm', screen: F, color: RED, scale: 1.1 });
  lab(67.4, 68.1, { text: 'Moos', screen: F, color: GRN, scale: 1.2 });
  lab(69.1, 70.35, { text: '4–6 °C', screen: F, color: BLUE, scale: 1.4 });
  [[17.415, 19.1, 'Kellerterrarium'], [31.661, 33.3, 'Waldboden'], [44.223, 45.6, 'Versteck-Ecke'], [52.303, 53.85, 'Badestelle'], [59.188, 60.9, 'Futterzucht'], [70.392, 72.1, 'Winterquartier']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 12 ? 1.0 : 1.2 }));
  s.labels = Lb.filter(l => l.text);
  // Nils 10.12.: Titel erst, wenn der Satz gesprochen wird
  s.title = UD(t, 2.276, 2.45, 4.75, 5.05); s.titleK = U(t, 2.276, 2.6);
  s.zzz = (t >= 70.392 && t < POLL_T) || (t >= 67.5 && t < 68.1) ? 1 : 0;
  // Abfrage (Nils 11.12.): links Axolotl, rechts Leopardgecko
  s.poll = t >= POLL_T && t < END_T ? 1 : 0; s.pollIn = U(t, POLL_T, POLL_T + 0.35);
  s.pollA = UD(t, 74.0, 74.15, 74.95, 75.1); s.pollB = UD(t, 75.0, 75.15, 76.3, 76.45); s.pollC = R(t, 76.4, 76.7);
  s.pollT = toNew(t) - toNew(POLL_T);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
