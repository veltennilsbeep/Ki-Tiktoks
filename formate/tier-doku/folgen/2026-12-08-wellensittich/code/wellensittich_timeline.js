// Tier-Doku #10 – Wellensittich: Timeline (Zeiten = Roh-Voice-over words.json; alle Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 96.49;                  // „Folg mir …“
export const DURATION = 98.267 + 0.27;       // Video endet ~0,27 s nach „Bewohner!“
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
// Layout (muss zu wellensittich.js passen)
const DESK_H = 0.744, CAGE = { x: -0.75, z: -2.64 }, BOX = { x: -0.3, z: -2.62 };
const CP_Y = 0.744 + 0.05 + 0.13 + 0.007;                 // Füße auf der Käfigstange
const V = { x0: 1.2, x1: 2.3, z0: -2.92, z1: -2.3, y0: 0.40, y1: 1.90 }, VCX = 1.75, VCZ = -2.61;
const VP1 = { y: 0.86 + 0.008, z: -2.62 }, VP2 = { y: 1.36 + 0.008, z: -2.56 };
const FLOOR = 0.404;                                       // Sand in der Wanne
const NAPF = { x: 2.1, z: -2.44 }, BATH = { x: 1.55, z: -2.56 }, MILLET = { x: 1.98, z: -2.66 };
const LAND = { x: 3.15, y: 2.0 + 0.17 + 0.012, z: -1.4 }, KT = { x: 2.45, z: -1.45 };
// Punkt auf einem Voliere-Ast (wie in wellensittich.js)
const VBR = [[[V.x0 + 0.03, 0.72, V.z1 - 0.08], [V.x1 - 0.03, 1.02, V.z0 + 0.1], 0.016], [[V.x0 + 0.03, 1.32, V.z0 + 0.08], [V.x1 - 0.03, 1.12, V.z1 - 0.1], 0.011], [[V.x0 + 0.25, 1.62, V.z0 + 0.06], [V.x1 - 0.2, 1.48, V.z1 - 0.08], 0.008]];
const onBr = (k, s) => { const [a, b, r] = VBR[k]; const dx = b[0] - a[0], dz = b[2] - a[2]; return { x: lerp(a[0], b[0], s), y: lerp(a[1], b[1], s) + r * 0.95, z: lerp(a[2], b[2], s), rot: Math.atan2(-dz, dx) }; };
// Kletterbaum-Ast 2 (y 1,05, Winkel 4,2)
const KTB = (() => { const a = 4.2, s = 0.28, y = 1.05; return { x: KT.x + 0.932 * Math.cos(a) * s, y: y + 0.362 * s + 0.016, z: KT.z - 0.932 * Math.sin(a) * s, rot: 1.06 }; })();
export const NIGHT = [-1, -1];

// ---------------- Vögel ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const P = (t, p, o = {}) => K(t, p.x, p.y, p.z, { rot: p.rot, ...o });
const FL = {
  room: (t, ph) => { const u = toNew(t) * 0.62 + ph; return { x: 0.0 + 2.25 * Math.cos(u), y: 1.55 + 0.12 * Math.sin(2 * u), z: -0.55 + 1.55 * Math.sin(u), rot: Math.atan2(-2.25 * Math.sin(u), 1.55 * Math.cos(u)) }; },
  win: (t) => { const u = U(t, 39.125, 40.62), q = [[-0.1, 1.45, -1.3], [-1.25, 1.65, -2.95], [-2.5, 1.35, -1.4]];
    const pt = k => (1 - u) * (1 - u) * q[0][k] + 2 * u * (1 - u) * q[1][k] + u * u * q[2][k];
    const d = k => 2 * (1 - u) * (q[1][k] - q[0][k]) + 2 * u * (q[2][k] - q[1][k]);
    return { x: pt(0), y: pt(1), z: pt(2), rot: Math.atan2(d(0), d(2)) }; },
};
const inCage = (x) => ({ x, y: CP_Y, z: CAGE.z, rot: 0 });
const A0 = [
  // Einzug: steckt in der Box, schaut raus
  K(0, BOX.x, 0.69, BOX.z, { rot: 0.3, head: 0.2 }), K(2.3, BOX.x, 0.69, BOX.z, { rot: 0.3 }), K(2.75, BOX.x, 0.81, BOX.z, { rot: 0.3, look: 0.3 }), K(3.16, BOX.x, 0.81, BOX.z, { rot: 0.4, look: -0.2 }),
  // allein im Käfig
  P(3.17, inCage(-0.78), { tp: true }), P(4.7, inCage(-0.78), { head: 0.1 }), P(7.8, inCage(-0.78), { head: 0.35, look: 0.2 }),
  P(7.883, inCage(-0.78), { tp: true, head: 0.35 }), P(8.85, inCage(-0.78), { head: 0.35 }), P(9.6, inCage(-0.78), { head: 0.4, puff: 1 }), P(12.67, inCage(-0.78), { head: 0.4, puff: 1 }),
  P(12.678, inCage(-0.82), { tp: true, head: 0.1, puff: 0.6, look: 0.5 }), P(15.2, inCage(-0.82), { head: -0.1, look: 0.6, puff: 0 }),
  // zu zweit, zwitschern
  P(15.243, inCage(-0.83), { tp: true, look: 0.4, ph: 1 }), P(15.95, inCage(-0.83), { look: 0.4, ph: 1 }), P(16.1, inCage(-0.83), { look: 0.5, sing: 1, ph: 1 }), P(18.8, inCage(-0.83), { look: 0.3, sing: 1, ph: 1 }),
  // zu eng: Flügel ausbreiten
  P(18.819, inCage(-0.83), { tp: true, look: 0.3 }), P(21.0, inCage(-0.83), { look: 0.2 }), P(21.3, inCage(-0.83), { spread: 1 }), P(22.95, inCage(-0.83), { spread: 1 }),
  // schaut beim Bau zu (aus dem Käfig)
  P(22.976, inCage(-0.83), { tp: true, look: -0.6, head: -0.1 }), P(29.58, inCage(-0.83), { look: -0.7 }),
  // in der Voliere
  K(29.594, 1.55, VP1.y, VP1.z, { tp: true, rot: 0.15 }), K(30.93, 1.55, VP1.y, VP1.z, { rot: 0.15, look: 0.3 }),
  K(30.94, 1.55, VP1.y, VP1.z, { tp: true, rot: 0.15 }), K(31.2, 1.55, VP1.y, VP1.z, { rot: 0.15, spread: 1 }), K(32.79, 1.55, VP1.y, VP1.z, { rot: 0.15, spread: 1 }),
  // Freiflug
  K(32.798, 0, 0, 0, { tp: true, fl: 'room', ph: 0, fly: 1 }), K(37.61, 0, 0, 0, { fl: 'room', ph: 0, fly: 1 }),
  K(37.616, 1.55, VP1.y, VP1.z, { tp: true, rot: 0.15 }), K(44.83, 1.55, VP1.y, VP1.z, { rot: 0.15 }),
  // Landeplatz
  K(44.837, LAND.x, LAND.y, LAND.z, { tp: true, rot: -PI / 2 + 0.2, look: 0.2 }), K(46.3, LAND.x, LAND.y, LAND.z, { rot: -PI / 2 + 0.2, look: -0.2 }),
  // Füße auf der Plastikstange
  K(46.311, 1.55, VP1.y, VP1.z, { tp: true, rot: 0.15, head: 0.25 }), K(50.61, 1.55, VP1.y, VP1.z, { rot: 0.15, head: 0.3, look: 0.3 }),
  // während Äste + Baum gebaut werden: sitzt auf dem Landeplatz
  K(50.619, LAND.x, LAND.y, LAND.z - 0.08, { tp: true, rot: -PI / 2 + 0.3 }), K(58.28, LAND.x, LAND.y, LAND.z - 0.08, { rot: -PI / 2 + 0.3, look: 0.3 }),
  // Napf: langweilig
  K(58.293, NAPF.x - 0.1, FLOOR, NAPF.z, { tp: true, rot: 0.9, head: 0.2, look: 0.3 }), K(60.49, NAPF.x - 0.1, FLOOR, NAPF.z, { rot: 0.9, head: 0.35, look: 0.5 }),
  // Futtersuche in der Natur / sieht zu
  P(60.499, onBr(0, 0.45), { tp: true, look: 0.4 }), P(62.67, onBr(0, 0.45), { look: -0.3 }),
  P(62.682, onBr(0, 0.45), { tp: true, look: 0.3, head: -0.2 }), P(67.37, onBr(0, 0.45), { look: 0.2, head: -0.2 }),
  // Futterstation: pickt an der Kolbenhirse
  K(67.384, MILLET.x - 0.01, onBr(1, 0.72).y, onBr(1, 0.72).z, { tp: true, rot: PI, head: -0.5, peck: 1 }), K(69.0, MILLET.x - 0.01, onBr(1, 0.72).y, onBr(1, 0.72).z, { rot: PI, head: -0.5, peck: 1 }),
  // staubig: schüttelt sich
  P(69.009, onBr(0, 0.4), { tp: true, shake: 1, dusty: 1 }), P(70.79, onBr(0, 0.4), { shake: 1, dusty: 1 }),
  P(70.797, onBr(0, 0.4), { tp: true, look: 0.4, dusty: 1 }), P(78.86, onBr(0, 0.4), { look: 0.2, dusty: 1 }),
  // badet in den Salatblättern
  K(78.866, BATH.x, FLOOR + 0.022, BATH.z, { tp: true, rot: 0.4, shake: 1, puff: 0.3 }), K(80.74, BATH.x, FLOOR + 0.022, BATH.z, { rot: 0.4, shake: 1, puff: 0.3 }),
  // UV, Lampe, Sonne für drinnen, Wörter, Abspann
  P(80.747, onBr(1, 0.38), { tp: true, look: 0.3 }), P(91.46, onBr(1, 0.38), { look: -0.2 }),
  P(91.474, onBr(1, 0.3), { tp: true, look: 0.2, head: -0.15 }), P(END_T - 0.001, onBr(1, 0.3), { look: 0.4, sing: 0.6 }),
  P(END_T, onBr(1, 0.4), { tp: true, look: 0.45 }), P(DURATION, onBr(1, 0.4), { look: 0.35 }),
];
const B0 = [
  K(0, 0, -5, 0, { show: 0 }), K(12.67, 0, -5, 0, { show: 0 }),
  // zweiter Vogel in der Box
  K(12.678, BOX.x, 0.69, BOX.z, { rot: -0.2, ph: 2 }), K(13.9, BOX.x, 0.69, BOX.z, { rot: -0.2, ph: 2 }), K(14.5, BOX.x, 0.81, BOX.z, { rot: -0.3, look: -0.3, ph: 2 }), K(15.23, BOX.x, 0.81, BOX.z, { rot: -0.4, look: -0.4, ph: 2 }),
  P(15.243, inCage(-0.69), { tp: true, look: -0.4, ph: 2 }), P(15.9, inCage(-0.69), { look: -0.4, ph: 2 }), P(16.05, inCage(-0.69), { look: -0.5, sing: 1, ph: 2 }), P(18.8, inCage(-0.69), { look: -0.4, sing: 1, ph: 2 }),
  P(18.819, inCage(-0.69), { tp: true, look: -0.4, ph: 2 }), P(22.95, inCage(-0.69), { look: -0.5, ph: 2 }),
  P(22.976, inCage(-0.69), { tp: true, look: -0.6, ph: 2 }), P(29.58, inCage(-0.69), { look: -0.5, ph: 2 }),
  K(29.594, 1.95, VP2.y, VP2.z, { tp: true, rot: -0.2, ph: 2 }), K(32.79, 1.95, VP2.y, VP2.z, { rot: -0.2, look: -0.3, ph: 2 }),
  K(32.798, 0, 0, 0, { tp: true, fl: 'room', ph: PI, fly: 1 }), K(37.61, 0, 0, 0, { fl: 'room', ph: PI, fly: 1 }),
  K(37.616, 1.95, VP2.y, VP2.z, { tp: true, rot: -0.2, ph: 2 }), K(39.12, 1.95, VP2.y, VP2.z, { rot: -0.2, ph: 2 }),
  K(39.125, 0, 0, 0, { tp: true, fl: 'win', fly: 1, ph: 2 }), K(40.68, 0, 0, 0, { fl: 'win', fly: 1, ph: 2 }),
  K(40.693, 1.95, VP2.y, VP2.z, { tp: true, rot: -0.2, ph: 2 }), K(44.83, 1.95, VP2.y, VP2.z, { rot: -0.2, ph: 2 }),
  K(44.837, 0, 0, 0, { tp: true, fl: 'room', ph: 2.2, fly: 1 }), K(46.3, 0, 0, 0, { fl: 'room', ph: 2.2, fly: 1 }),
  K(46.311, 1.95, VP2.y, VP2.z, { tp: true, rot: -0.2, ph: 2 }), K(50.61, 1.95, VP2.y, VP2.z, { rot: -0.2, ph: 2 }),
  K(50.619, LAND.x, LAND.y, LAND.z + 0.1, { tp: true, rot: -PI / 2 - 0.2, ph: 2 }), K(57.03, LAND.x, LAND.y, LAND.z + 0.1, { rot: -PI / 2 - 0.2, ph: 2, look: -0.3 }),
  // erster Besuch auf dem Kletterbaum
  K(57.039, KTB.x, KTB.y, KTB.z, { tp: true, rot: KTB.rot, ph: 2, look: -0.3 }), K(58.28, KTB.x, KTB.y, KTB.z, { rot: KTB.rot, ph: 2, look: 0.2 }),
  P(58.293, onBr(1, 0.6), { tp: true, ph: 2, look: -0.3 }), P(60.49, onBr(1, 0.6), { ph: 2, look: -0.4 }),
  // sucht im Sand nach Futter
  K(60.499, 1.75, FLOOR, -2.48, { tp: true, rot: 0.6, peck: 1, head: 0.2, ph: 2 }), K(62.67, 1.75, FLOOR, -2.48, { rot: 0.6, peck: 1, head: 0.2, ph: 2 }),
  P(62.682, onBr(1, 0.3), { tp: true, ph: 2, look: -0.4 }), P(67.37, onBr(1, 0.3), { ph: 2, look: -0.2 }),
  // pickt am Papierpäckchen
  K(67.384, 1.82, FLOOR, -2.66, { tp: true, rot: 0.3, peck: 1, head: 0.3, ph: 2 }), K(69.0, 1.82, FLOOR, -2.66, { rot: 0.3, peck: 1, head: 0.3, ph: 2 }),
  P(69.009, onBr(1, 0.62), { tp: true, ph: 2, look: -0.3 }), P(78.86, onBr(1, 0.62), { ph: 2, look: -0.2 }),
  P(78.866, onBr(0, 0.62), { tp: true, ph: 2, look: -0.6 }), P(80.74, onBr(0, 0.62), { ph: 2, look: -0.5 }),
  P(80.747, onBr(1, 0.62), { tp: true, ph: 2, look: -0.3 }), P(91.46, onBr(1, 0.62), { ph: 2, look: 0.1 }),
  P(91.474, onBr(1, 0.66), { tp: true, ph: 2, look: -0.3, head: -0.15 }), P(END_T - 0.001, onBr(1, 0.66), { ph: 2, look: -0.4, sing: 0.6 }),
  P(END_T, onBr(1, 0.6), { tp: true, ph: 2, look: -0.45 }), P(DURATION, onBr(1, 0.6), { ph: 2, look: -0.35 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['fly', 'puff', 'spread', 'peck', 'sing', 'shake', 'head', 'look', 'tiltH', 'scale', 'show', 'dusty'];
const DEF = { scale: 1, show: 1 };
function pathAt(PP, t) {
  let i = PP.findIndex(k => k.t > t); if (i < 0) i = PP.length;
  const a = PP[Math.max(0, i - 1)], b = PP[Math.min(PP.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), ph: a.ph || 0 };
  let pos;
  if (a.fl) pos = FL[a.fl](t, a.ph || 0);
  if (i >= PP.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); return { ...out, ...(pos || { x: a.x, y: a.y, z: a.z, rot: a.rot || 0 }) }; }
  const u = U(t, a.t, b.t), su = smooth(u);
  NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su));
  return { ...out, ...(pos || { x: lerp(a.x, b.x, su), y: lerp(a.y, b.y, su), z: lerp(a.z, b.z, su), rot: lerpAngle(a.rot || 0, b.rot || 0, su) }) };
}
export const birdA = t => pathAt(A0, t), birdB = t => pathAt(B0, t);

// ---------------- Kamera ----------------
const BOXC = [BOX.x, 0.86, BOX.z], CAGEC = [CAGE.x, 0.95, CAGE.z], DESKC = [-0.6, 0.9, -2.6];
const VC = [VCX, 1.15, VCZ], VLOW = [VCX, 0.5, VCZ], ROOMC = [0.3, 0.9, -0.9];
const WINC = [-1.3, 1.5, -3.0], DOORC = [0.5, 1.2, -3.0], DUCTC = [3.45, 0.34, 0.15], LANDC = [3.15, 2.15, -1.4];
const KTC = [KT.x, 0.8, KT.z], KTTOP = [KT.x, 1.15, KT.z], NAPFC = [NAPF.x - 0.05, 0.46, NAPF.z], MILC = [MILLET.x, 1.42, MILLET.z];
const BATHC = [BATH.x, 0.45, BATH.z], LAMPC = [VCX, 2.0, -2.7], FLOCKC = [-0.5, 3.6, -10.5], WINOUT = [-1.3, 1.5, -3.1];
// [t, focus, yaw°, dist, elev°, fov, novar]
const MAIN = [
  [0.0, BOXC, 20, 0.8, 24, 44, 1], [0.9, BOXC, -15, 0.7, 18, 44, 1], [1.765, BOXC, 15, 0.7, 25, 44, 1], [2.5, 'aa', 10, 0.32, 8, 44, 1],
  [3.17, CAGEC, 10, 0.9, 10, 44], [3.9, 'aa', 15, 0.36, 6, 44, 1],
  [4.748, DESKC, 20, 1.7, 16, 46], [5.6, 'aa', -10, 0.33, 4, 44, 1], [6.385, CAGEC, 35, 2.3, 20, 46], [7.233, 'aa', 0, 0.3, 4, 44, 1],
  [7.883, 'a', 20, 0.42, 8, 44, 1], [8.928, 'a', -15, 0.38, 6, 44, 1], [9.567, 'aa', 5, 0.3, 4, 44, 1],
  [10.17, FLOCKC, 15, 6.5, -15, 50, 1], [11.0, FLOCKC, 28, 6.0, -12, 50, 1], [11.8, FLOCKC, 5, 6.2, -18, 50, 1],
  [12.678, BOXC, 20, 0.8, 24, 44, 1], [13.5, BOXC, -15, 0.7, 22, 44, 1], [14.21, 'bb', 10, 0.32, 8, 44, 1],
  [15.243, CAGEC, 5, 0.8, 8, 44], [16.0, 'aa', 25, 0.32, 4, 44], [16.7, 'bb', -25, 0.32, 4, 44],
  [17.647, CAGEC, 0, 1.05, 12, 44], [18.819, CAGEC, 25, 0.85, 10, 44], [19.8, CAGEC, -20, 0.7, 6, 44, 1],
  [20.898, 'a', 15, 0.45, 6, 44], [21.826, 'a', -10, 0.5, 6, 44, 1],
  [22.976, [0.6, 0.9, -2.5], 10, 3.4, 18, 50], [23.6, [VCX, 0.6, VCZ], 25, 2.2, 15, 46], [24.311, [1.5, 1.0, VCZ], 0, 3.4, 8, 50],
  [25.635, [VCX, 0.35, VCZ], 20, 1.8, 30, 44], [26.587, [VCX, 1.0, VCZ], 20, 3.0, 16, 46], [27.155, [1.3, 0.9, -2.3], 35, 1.5, 10, 44],
  [28.015, [VCX, 1.85, VCZ], 10, 2.4, 32, 46], [28.85, [VCX, 1.1, VCZ], -15, 3.2, 18, 46],
  [29.594, VC, 5, 3.4, 12, 46], [30.17, 'a', 15, 0.45, 8, 44],
  [30.94, 'a', 20, 0.5, 8, 44], [31.9, 'b', -20, 0.5, 6, 44],
  [32.798, ROOMC, 10, 4.4, 30, 50], [33.6, [0.0, 1.5, -0.5], 60, 2.8, 12, 48, 1], [34.5, ROOMC, -30, 4.1, 24, 50], [35.2, [0.0, 1.5, -0.5], -55, 2.8, 14, 48, 1],
  [35.758, ROOMC, 0, 6.0, 55, 50], [36.6, ROOMC, 30, 5.2, 45, 50],
  [37.616, WINC, 0, 1.6, 0, 44], [38.3, WINC, 20, 1.3, 5, 44, 1], [38.85, DOORC, -10, 1.8, 5, 44],
  [39.125, 'b', 20, 1.0, 10, 46], [40.0, WINC, -15, 1.9, 8, 46],
  [40.693, DUCTC, -90, 1.0, 22, 44], [41.5, DUCTC, -65, 0.75, 18, 44, 1], [41.9, [3.45, 0.36, 0.45], -115, 0.6, 15, 44],
  [42.539, LANDC, -90, 1.6, 5, 46], [43.3, LANDC, -70, 1.1, 6, 44, 1], [44.0, LANDC, -110, 0.9, 8, 44, 1],
  [44.837, [2.0, 1.2, -1.4], -30, 4.2, 35, 50], [45.44, 'aa', -80, 0.36, 4, 44],
  [46.311, 'af', 15, 0.34, 32, 44, 1], [47.4, 'a', -35, 0.45, 10, 44, 1], [48.552, 'af', 40, 0.3, 22, 44, 1], [49.48, 'a', -10, 0.55, 6, 44, 1],
  [50.619, VC, 10, 2.1, 10, 46], [51.42, [VCX, 0.95, VCZ], 15, 0.85, 8, 44], [52.36, [VCX, 1.25, VCZ], -15, 0.9, 10, 44], [53.022, VC, 0, 2.3, 14, 46],
  [54.264, KTC, 20, 2.5, 15, 46], [54.9, [KT.x, 0.4, KT.z], 30, 1.5, 18, 44], [55.367, [KT.x, 1.0, KT.z], -10, 1.9, 10, 46], [55.913, KTTOP, 25, 1.4, 14, 44], [56.4, KTC, -15, 2.7, 16, 46],
  [57.039, 'b', 30, 0.5, 8, 44], [57.6, KTC, 10, 2.9, 14, 46],
  [58.293, NAPFC, 20, 0.6, 20, 44], [59.1, 'aa', 40, 0.36, 8, 44, 1], [59.675, NAPFC, -10, 0.5, 28, 44, 1],
  [60.499, 'b', 25, 0.45, 18, 44], [61.4, 'bb', -20, 0.34, 10, 44, 1],
  [62.682, MILC, 10, 0.9, 8, 44], [63.3, MILC, 30, 0.6, 4, 44, 1],
  [64.179, [V.x0 + 0.18, 0.98, V.z1], 15, 1.05, 8, 44], [64.7, [V.x1 - 0.2, 0.9, V.z1], -15, 1.05, 8, 44],
  [65.352, [1.8, 0.46, -2.7], 15, 0.85, 30, 44], [66.2, [1.6, 0.46, -2.7], -20, 0.8, 26, 44, 1],
  [67.384, VC, 5, 2.2, 10, 46], [68.0, 'aa', 20, 0.36, 8, 44],
  [69.009, 'a', 20, 0.45, 8, 44], [69.9, 'a', -20, 0.4, 6, 44, 1],
  [70.797, 'b', 15, 0.45, 8, 44], [71.83, 'bb', -30, 0.36, 4, 44, 1], [72.5, VC, 10, 1.9, 10, 46],
  [73.409, BATHC, 20, 0.8, 30, 44], [74.315, BATHC, -10, 0.55, 25, 44, 1],
  [75.522, BATHC, 15, 0.5, 20, 44], [76.4, BATHC, 30, 0.45, 35, 44, 1],
  [76.799, BATHC, -20, 0.5, 30, 44], [77.6, BATHC, 10, 0.42, 40, 44, 1],
  [78.866, 'a', 20, 0.4, 15, 44], [79.4, BATHC, -15, 0.7, 25, 44, 1],
  [80.747, WINC, 15, 2.0, 5, 46], [82.0, 'a', -40, 0.5, 6, 44], [83.08, WINC, -20, 1.8, 5, 46], [84.52, 'a', -35, 0.45, 6, 44],
  [85.89, VC, 10, 2.8, 15, 46], [86.7, VC, -15, 2.6, 20, 46],
  [88.247, LAMPC, 55, 1.4, 12, 46], [89.0, LAMPC, -55, 1.4, 14, 46], [89.559, LAMPC, 45, 1.15, 10, 44, 1], [90.36, [VCX, 1.75, VCZ], 0, 2.4, 10, 50],
  [91.474, 'a', -30, 0.45, 6, 44], [92.125, 'b', 30, 0.45, 6, 44],
  [93.007, 'ab', 10, 0.95, 8, 44, 1], [94.0, 'aa', 20, 0.33, 4, 44], [95.109, 'bb', -20, 0.33, 4, 44],
  [END_T, 'aa', 5, 0.28, 6, 44, 1], [97.4, 'bb', -5, 0.28, 6, 44, 1],
];
const VAR = [[0, 1, 0], [35, 0.85, 6], [-30, 1.15, -4], [45, 0.9, 8], [-40, 1.1, -3]];
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'ab') { const a = birdA(t), b = birdB(t); return [(a.x + b.x) / 2, (a.y + b.y) / 2 + 0.09, (a.z + b.z) / 2]; }
  const bd = f[0] === 'a' ? birdA(t) : birdB(t), sub = f.slice(1);
  if (sub === 'f') return [bd.x, bd.y + 0.012, bd.z];
  if (sub === 'a' || sub === 'b') return [bd.x + Math.sin(bd.rot) * 0.012, bd.y + (bd.fly ? 0.06 : 0.11), bd.z + Math.cos(bd.rot) * 0.012];
  return [bd.x, bd.y + (bd.fly ? 0.05 : 0.07), bd.z];
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * PI / 180, e = el * PI / 180, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, base[1] + Math.sin(e) * dist, base[2] + Math.cos(yaw) * h];
}
const inBox = (p, x0, x1, y0, y1, z0, z1) => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1;
const blocked = (p, tg, t) => {
  const outside = tg && tg[2] < -3.15;
  if (inBox(p, -3.7, 3.7, -3.1, 2.62, -3.2, -2.95)) return true;           // Hinterwand
  if (!outside && p[2] < -3.0 && p[1] < 2.7) return true;
  if (inBox(p, -3.7, -3.45, -3.1, 2.62, -3.2, 3.2)) return true;
  if (p[0] < -3.5 && p[1] < 2.7) return true;
  if ((p[0] > 3.45 || p[2] > 2.95) && p[1] < 0.75) return true;
  if (p[1] < 0.06) return true;
  if (p[0] > -3.5 && p[0] < 3.5 && p[2] > -3.0 && p[2] < 3.0 && p[1] > 2.5 && p[1] < 2.75) return true;   // Decke
  if (Math.hypot(p[0] + 1.6, p[1] - 1.5, p[2] + 7.2) < 2.6) return true;
  if (inBox(p, -3.45, -1.4, -1, 0.85, -3.0, -1.65)) return true;                                       // Bett
  if (inBox(p, -1.35, -0.05, -1, 0.8, -3.0, -2.3)) return true;                                        // Schreibtisch
  if (inBox(p, CAGE.x - 0.3, CAGE.x + 0.3, 0.7, 1.2, CAGE.z - 0.2, CAGE.z + 0.2)) return true;         // kleiner Käfig
  // Voliere: drinnen erlaubt (Abstand zu den Gittern), Gitter-Ebenen gesperrt
  const inV = inBox(p, V.x0 - 0.12, V.x1 + 0.12, 0, 2.0, V.z0 - 0.12, V.z1 + 0.12);
  if (inV) { if (!inBox(p, V.x0 + 0.07, V.x1 - 0.07, V.y0 + 0.08, V.y1 - 0.06, V.z0 + 0.07, V.z1 - 0.07)) return true;
    const tin = tg && inBox(tg, V.x0, V.x1, 0, 2.0, V.z0, V.z1); if (!tin) return true; }
  { const tin = tg && inBox(tg, V.x0, V.x1, 0.3, 2.0, V.z0, V.z1), pin = inBox(p, V.x0, V.x1, 0.3, 2.0, V.z0, V.z1);
    if (tin && !pin && Math.hypot(p[0] - tg[0], p[1] - tg[1], p[2] - tg[2]) < 1.0 && p[2] < V.z1 + 0.1) return true; }   // Nahaufnahmen in der Voliere: drinnen oder von vorne (Frontgitter wird dann ausgeblendet)
  if (inBox(p, 2.98, 3.5, -1, 2.05, -2.02, -0.78)) return true;                                       // Schrank
  if (inBox(p, 3.0, 3.5, -1, 1.1, 0.75, 2.15)) return true;                                           // TV
  if (inBox(p, 2.15, 3.05, -1, 0.75, 2.35, 2.9)) return true;
  if (inBox(p, -3.3, -1.5, -1, 0.9, 2.0, 2.9)) return true;                                           // Sofa
  if (t > 54.2 && Math.hypot(p[0] - KT.x, p[2] - KT.z) < 0.55 && p[1] < 1.65 && !(tg && Math.hypot(tg[0] - KT.x, tg[2] - KT.z) < 0.6)) return true;
  if (t > 54.2 && Math.hypot(p[0] - KT.x, p[2] - KT.z) < 0.12) return true;
  if (outside && inBox(p, -0.6, 2.6, -0.3, 1.1, -4.75, -3.0)) return true;
  return false;
};
const OCC = [[-3.42, -1.45, 0, 0.75, -2.95, -1.72], [2.98, 3.5, 0, 2.0, -2.0, -0.8], [-1.3, -0.1, 0, 0.74, -2.95, -2.35]];
const occluded = (p, tg) => { for (let i = 1; i < 12; i++) { const u = i / 12, q = [lerp(p[0], tg[0], u), lerp(p[1], tg[1], u), lerp(p[2], tg[2], u)];
  for (const b of OCC) { if (inBox(tg, b[0] - 0.05, b[1] + 0.05, b[2] - 0.05, b[3] + 0.3, b[4] - 0.05, b[5] + 0.05)) continue; if (inBox(q, ...b)) return true; } } return false; };
export const SHOTS = [];
const follow = f => typeof f === 'string';
export const HARD = [...new Set([...A0.filter(k => k.tp).map(k => k.t), ...B0.filter(k => k.tp).map(k => k.t), 10.17, 54.264, END_T])].sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
for (const p of PLAN) {
  const [, focus, yaw, dist, el, fov = 44, novar = 0] = MAIN[p.mi], k = p.k;
  const v = novar ? [k % 2 ? 14 : 0, k % 2 ? 0.88 : 1, 0] : VAR[k % VAR.length];
  const s = { t0: p.t0, t1: p.t1, focus, yaw: yaw + v[0], dist: dist * v[1], el: Math.max(-12, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) };
  const f0 = focusPos(focus, s.t0), f1 = focusPos(focus, s.t1 - 0.01);
  let ok = false; const y0 = s.yaw;
  for (const [del, dm] of [[0, 1], [10, 1], [20, 1], [10, 0.8], [0, 0.7], [30, 0.8], [-10, 0.8]]) {
    for (const cand of [y0, y0 - v[0], y0 + 20, y0 - 20, y0 + 40, y0 - 40, y0 + 70, y0 - 70, y0 + 110, y0 - 110]) {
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
  const f0 = focusPos(s.focus, s.t0), ft = focusPos(s.focus, t);
  const flying = follow(s.focus) && s.focus !== 'ab' && (s.focus[0] === 'a' ? birdA(t) : birdB(t)).fly > 0.5;
  const kk = flying ? 1 : 0.7;
  const base = follow(s.focus) ? [lerp(f0[0], ft[0], kk), lerp(f0[1], ft[1], flying ? 1 : 0.5), lerp(f0[2], ft[2], kk)] : f0;
  const pos = rawPos(base, s.yaw + s.dir * 7 * u, s.el, s.dist * (1.07 - 0.12 * u));
  return { pos, target: follow(s.focus) ? [ft[0], lerp(f0[1], ft[1], flying ? 1 : 0.5), ft[2]] : ft, fov: s.fov, dist: s.dist };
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
  // Intro + zweiter Vogel: Transportbox
  s.box = t < 3.17 || (t >= 12.678 && t < 15.243) ? 1 : 0;
  s.boxFlaps = t < 12.678 ? R(t, 1.9, 2.4) : R(t, 13.3, 13.8);
  s.boxWobble = t < 1.9 ? Math.sin(toNew(t) * 18) * 0.04 : (t >= 12.678 && t < 13.3 ? Math.sin(toNew(t) * 18) * 0.04 : 0);
  // Voliere
  s.vLegs = [0, 1, 2, 3].map(k => R(t, 23.3 + k * 0.12, 23.6 + k * 0.12));
  s.vTray = R(t, 25.9, 26.5);
  s.vPosts = [0, 1, 2, 3].map(k => R(t, 26.62 + k * 0.08, 26.95 + k * 0.08));
  s.vWalls = [0, 1, 2, 3].map(k => R(t, 26.85 + k * 0.25, 27.45 + k * 0.25));
  s.vRoof = R(t, 28.2, 29.1);
  s.vPerch = t < 50.9 ? R(t, 29.15, 29.4) : 1 - R(t, 50.9, 51.35);
  s.vNapf = R(t, 29.25, 29.5);
  s.vBr = [R(t, 51.4, 52.2), R(t, 52.35, 52.95), R(t, 53.05, 53.8)];
  // Flugzimmer
  s.stickers = [0, 1, 2, 3, 4].map(k => R(t, 38.1 + k * 0.25, 38.35 + k * 0.25));
  s.duct = U(t, 41.0, 42.25); s.duct2 = R(t, 42.0, 42.35);
  s.landBoard = R(t, 43.3, 43.6); s.landPosts = R(t, 43.6, 43.95); s.landPerch = R(t, 44.0, 44.3); s.landRail = R(t, 44.25, 44.45); s.landCup = R(t, 44.5, 44.7);
  // Kletterbaum
  s.ktBase = R(t, 54.3, 54.6); s.ktTrunk = R(t, 54.6, 55.25);
  s.ktBr = [0, 1, 2, 3, 4].map(k => R(t, 55.25 + k * 0.17, 55.6 + k * 0.17));
  s.ktTw = U(t, 56.0, 56.75);
  // Futterstation
  s.millet = R(t, 63.0, 63.85); s.grass = [0, 1, 2].map(k => R(t, 64.3 + k * 0.28, 64.6 + k * 0.28)); s.papers = [0, 1, 2].map(k => R(t, 65.55 + k * 0.3, 65.85 + k * 0.3));
  // Badestelle
  s.bath = R(t, 74.25, 74.7); s.water = U(t, 75.85, 76.75); s.stream = t >= 75.8 && t < 76.8 ? 1 : 0;
  s.leaves = [0, 1, 2].map(k => R(t, 77.45 + k * 0.3, 77.8 + k * 0.3));
  // UV + Lampe
  s.uv = t >= 80.747 && t < 85.89 ? 1 : 0;
  s.lampArms = R(t, 88.35, 88.95); s.lampH = R(t, 88.9, 89.15); s.tube = R(t, 89.6, 90.05);
  s.light = t < 90.7 ? 0 : (t < 90.95 ? (Math.sin(toNew(t) * 60) > 0 ? 0.6 : 0.1) : 1);
  // Schwarm
  s.flock = t >= 10.17 && t < 12.678 ? 1 : 0;
  // Vögel, Kamera
  s.A = birdA(t); s.B = birdB(t);
  s.cam = camAt(t);
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', F = [540, 440];
  lab(8.9, 9.98, { text: 'aufgeplustert', screen: F, color: RED, scale: 1.1 });
  lab(10.35, 12.5, { text: 'Schwärme', sub: 'mit Hunderten Vögeln', screen: F, color: GRN, scale: 1.15 });
  lab(19.8, 22.65, { text: 'zu eng!', screen: F, color: RED, scale: 1.3 });
  lab(31.3, 32.6, { text: 'Flieger', screen: F, color: BLUE, scale: 1.2 });
  lab(33.1, 35.62, { text: 'Freiflug', sub: 'mind. 2 Std. / Tag', screen: F, scale: 1.15 });
  lab(41.2, 42.35, { text: 'Kabelkanal', screen: F, scale: 1.1 });
  lab(46.9, 48.5, { text: 'glatt', screen: F, color: RED, scale: 1.3 });
  lab(48.6, 50.32, { text: 'immer gleich dick', screen: F, color: RED, scale: 1.05 });
  lab(51.95, 53.85, { text: 'dick & dünn', screen: F, color: GRN, scale: 1.15 });
  lab(59.5, 60.45, { text: 'langweilig', screen: F, color: RED, scale: 1.2 });
  lab(61.3, 62.45, { text: 'stundenlang', screen: F, color: BLUE, scale: 1.15 });
  lab(70.0, 70.75, { text: 'staubig', screen: F, color: RED, scale: 1.3 });
  lab(71.4, 73.0, { text: 'nasse Blätter', screen: F, color: GRN, scale: 1.15 });
  lab(90.9, 91.45, { text: 'UV ✓', screen: F, color: GRN, scale: 1.3 });
  lab(83.1, 84.45, { text: 'Glas schluckt UV', screen: F, color: RED, scale: 1.05 });
  lab(84.6, 85.85, { text: 'Vögel sehen UV', screen: F, color: BLUE, scale: 1.1 });
  [[17.647, 18.79, 'Der Schwarm'], [29.594, 30.9, 'Voliere'], [44.837, 46.29, 'Flugzimmer'], [57.039, 58.27, 'Kletterbaum'], [67.384, 68.98, 'Futterstation'],
   [78.866, 80.72, 'Badestelle'], [91.474, 92.98, 'Sonne für drinnen']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 300], scale: 1.2 }));
  lab(4.85, 7.75, { text: 'allein', screen: [540, 760], color: RED, scale: 1.25 });
  s.labels = Lb.filter(l => l.text);
  // Maß-Linien (Weltkoordinaten)
  s.meas = [];
  const mk = (a, b, k, txt, off = [95, 0]) => { if (k > 0) s.meas.push({ a, b, k, txt, off }); };
  mk([V.x0 - 0.12, 0.0, V.z1 + 0.05], [V.x0 - 0.12, V.y1, V.z1 + 0.05], UD(t, 24.3, 24.75, 25.4, 25.6), '1,90 m', [150, 0]);
  // Titel (Hook)
  s.title = t < 7.9 ? 1 - R(t, 7.6, 7.9) : 0;
  s.notes = t >= 16.0 && t < 18.7 ? 1 : (t >= 93.0 && t < END_T ? 0 : 0);
  s.dust = t >= 69.1 && t < 70.79 ? 1 : 0;
  s.drops = t >= 78.9 && t < 80.74 ? 1 : 0;
  s.bubbles = t >= 93.1 && t < 95.1 ? [R(t, 93.2, 93.45), R(t, 93.9, 94.15), R(t, 94.6, 94.85)] : [0, 0, 0];
  s.count = t >= 95.109 && t < END_T ? R(t, 95.109, 95.9) : 0;
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  s.sub = words && !s.endCard ? wordAt(t, words) : '';
  return s;
}
