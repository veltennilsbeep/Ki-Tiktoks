// Tier-Doku #20 – Bartagame: Timeline (Zeiten = Roh-Voice-over words.json; Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { FY, T, TI, TB, SURF, TOPI, SUN, CAVE, BOWL, HERB, LEDGES, BRANCH, TABLE, TT, BOX, SAL, KB, ROOM } from './bartagame.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const POLL_T = 67.268;                // „Welches Tier soll als nächstes einziehen?“
export const END_T = 71.61;                  // „Folg mir …“
export const DURATION = 73.375 + 0.27;
export const OUTSIDE = [31.62, 32.62];     // Außen-Totale: Speicherstadt im Winter („Im Kalten“)
export const COLD = [31.62, 36.0];           // kühles Licht im Terrarium bis die Lampen angehen
export const LAMP_ON = 36.0;
export const FILL = [43.35, 44.55];          // Sand-Lehm steigt
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
const gx = (T.x0 + T.x1) / 2, gz = (T.z0 + T.z1) / 2;
export const surfAt = t => TB + 0.1 * R(t, FILL[0], FILL[1]);
const SY = SURF;
// Transportbox: lokales x (entlang der Box) → Welt; Box um −0,12 rad gedreht
const bx = l => [BOX.x + 0.9928 * l, BOX.z + 0.1197 * l];
const BROT = Math.atan2(0.9928, 0.1197);
const BY = TT + 0.014;
// Ast: Punkt bei Anteil f
const BA = BRANCH.a, BB = BRANCH.b, BDX = BB[0] - BA[0], BDY = BB[1] - BA[1], BDZ = BB[2] - BA[2], BH = Math.hypot(BDX, BDZ);
export const BR_ROT = Math.atan2(BDX, BDZ), BR_PITCH = Math.atan2(BDY, BH);
const onBranch = f => [BA[0] + BDX * f, SURF + BA[1] + BDY * f + 0.03, BA[2] + BDZ * f];

// ---------------- Bartagame ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const HIDE = (t, o = {}) => K(t, 0, -50, 0, { show: 0, ...o });
const D = [
  // Einzug: in der Transportbox, Tür klappt auf, läuft auf den Tisch
  K(0, ...[bx(0.12)[0]], BY, bx(0.12)[1], { rot: BROT, look: 0.1 }), K(0.5, bx(0.13)[0], BY, bx(0.13)[1], { rot: BROT, look: -0.15 }),
  K(1.65, bx(0.5)[0], TT, bx(0.5)[1], { rot: BROT, walk: 1 }), K(1.8, bx(0.52)[0], TT, bx(0.52)[1], { rot: BROT + 0.1 }),
  // Hook: neben der Salatschale, schaut in die Kamera, Bart leicht gespreizt
  K(1.834, 0.72, TT, 0.42, { tp: true, rot: 0.55, bob: 1, look: -0.25 }), K(4.6, 0.72, TT, 0.42, { rot: 0.5, bob: 0.4, look: 0.1, puff: 0.4 }),
  // schnuppert am Salatblatt (Wasser tropft)
  K(4.807, 0.58, TT, 0.33, { tp: true, rot: PI / 2, headX: 0.15 }), K(6.7, 0.61, TT, 0.33, { rot: PI / 2 - 0.05, headX: 0.18, tongue: 0 }),
  // dreht sich weg, nicht satt
  K(6.85, 0.6, TT, 0.33, { tp: true, rot: PI / 2 }), K(7.6, 0.56, TT, 0.36, { rot: PI / 2 + 1.6, walk: 1 }), K(9.6, 0.52, TT, 0.4, { rot: PI / 2 + 1.7, sad: 1, sleepy: 0.4 }),
  // schaut zu, wie die Schale verschwindet und die Kräuterbox entsteht
  K(10.089, 0.5, TT, 0.3, { tp: true, rot: 1.75, look: -0.1 }), K(16.6, 0.5, TT, 0.3, { rot: 1.75, look: 0.12, bob: 0.3 }),
  // Das ist die Kräuterbox: knabbert am Löwenzahn
  K(16.672, 0.6, TT + 0.02, 0.24, { tp: true, rot: PI / 2, pitch: 0.38, up: 1, headX: 0.45 }), K(18.45, 0.6, TT + 0.02, 0.24, { rot: PI / 2, pitch: 0.38, up: 1, headX: 0.5 }),
  // über einen halben Meter: liegt gestreckt neben dem Maßband
  K(18.541, 0.42, TT, 0.56, { tp: true, rot: PI / 2, look: 0.0 }), K(21.0, 0.44, TT, 0.56, { rot: PI / 2, look: 0.25 }),
  HIDE(21.084), HIDE(28.4),
  // Das ist das Terrarium: auf dem leeren Holzboden
  K(28.479, -0.95, TB, -2.12, { tp: true, rot: 0.35 }), K(29.3, -0.88, TB, -2.08, { rot: 0.55, walk: 1 }), K(29.9, -0.84, TB, -2.06, { rot: 0.6, look: 0.2 }),
  // Wüste: schaut zum leeren Deckel
  K(30.023, -0.7, TB, -2.18, { tp: true, rot: 0.2, lookUp: 0.5 }), K(31.8, -0.7, TB, -2.18, { rot: 0.15, lookUp: 0.55 }),
  // träge im Kalten
  K(32.62, -0.75, TB, -2.2, { tp: true, rot: 0.3, flat: 0.6, sleepy: 1, sad: 0.6 }), K(33.3, -0.75, TB, -2.2, { rot: 0.3, flat: 0.6, sleepy: 1, sad: 0.6 }),
  // Lampen kommen: schaut nach oben
  K(33.947, -0.62, TB, -2.12, { tp: true, rot: 0.9, flat: 0.4, sleepy: 0.6, lookUp: 0.3 }), K(36.0, -0.6, TB, -2.12, { rot: 0.95, lookUp: 0.5, sleepy: 0.3 }), K(36.5, -0.6, TB, -2.12, { rot: 1.0, lookUp: 0.4 }),
  // Stein: schaut zu
  K(36.571, -0.55, TB, -2.05, { tp: true, rot: 1.6, look: 0.2 }), K(39.4, -0.52, TB, -2.05, { rot: 1.75, look: 0.1, bob: 0.5 }),
  // Sonnenplatz: liegt flach auf dem Stein
  K(39.567, SUN.x, TB + 0.036, SUN.z, { tp: true, rot: 0.55, flat: 1, puff: 0.2 }), K(41.0, SUN.x, TB + 0.036, SUN.z, { rot: 0.55, flat: 1, puff: 0.3, bob: 0.3 }),
  // graben gern: kratzt am Holzboden
  K(41.122, -0.95, TB, -2.3, { tp: true, rot: -0.5, dig: 1, headX: 0.25 }), K(43.0, -0.95, TB, -2.3, { rot: -0.45, dig: 1, headX: 0.25 }),
  HIDE(43.108),
  // zehn Zentimeter: buddelt im Sand
  K(44.733, -0.9, SY, -2.3, { tp: true, rot: -0.6, dig: 1, headX: 0.3 }), K(46.2, -0.9, SY, -2.3, { rot: -0.65, dig: 1, headX: 0.3 }),
  // Steine stapeln sich: schaut zu
  K(46.266, -0.78, SY, -2.22, { tp: true, rot: -1.75, look: 0.1 }), K(48.7, -0.78, SY, -2.22, { rot: -1.85, look: -0.1, bob: 0.4 }),
  // Wüstenhöhle: schaut aus der Höhle
  K(48.797, CAVE.x, SY, CAVE.z - 0.02, { tp: true, rot: 0.1, curl: 1, look: 0.15 }), K(50.5, CAVE.x, SY, CAVE.z - 0.02, { rot: 0.12, curl: 1, look: -0.2 }),
  // klettert gern nach oben: richtet sich an der Rückwand auf
  K(50.608, -0.45, SY, -2.36, { tp: true, rot: PI - 0.2, up: 1, lookUp: 0.5 }), K(52.0, -0.45, SY, -2.36, { rot: PI - 0.25, up: 1, lookUp: 0.6 }),
  // Felswand + Ast: schaut zu
  K(52.059, -0.62, SY, -2.0, { tp: true, rot: -2.6, look: 0.2 }), K(55.4, -0.6, SY, -2.0, { rot: -2.7, look: -0.1 }),
  // Kletterwand: klettert den Ast hoch
  K(55.519, ...onBranch(0.18), { tp: true, rot: BR_ROT, pitch: BR_PITCH, walk: 1 }), K(57.5, ...onBranch(0.62), { rot: BR_ROT, pitch: BR_PITCH, walk: 1 }),
  // Futter, das sich bewegt: Heimchen läuft vor ihr
  K(57.655, -0.98, SY, -2.12, { tp: true, rot: 0.9, headX: 0.1 }), K(59.9, -0.95, SY, -2.1, { rot: 1.2, headX: 0.15 }),
  // Schale + Heimchen: schaut zu
  K(60.035, -0.9, SY, -2.12, { tp: true, rot: 1.35, look: 0.05 }), K(63.4, -0.9, SY, -2.12, { rot: 1.3, look: 0.2, bob: 0.3 }),
  // Kräuter-Teller: schaut
  K(63.518, -0.85, SY, -2.05, { tp: true, rot: 1.55, look: 0.0 }), K(65.6, -0.85, SY, -2.05, { rot: 1.6, look: 0.1 }),
  // Futterstelle: schnappt nach Heimchen in der Schale
  K(65.759, BOWL.x - 0.17, SY, BOWL.z - 0.01, { tp: true, rot: PI / 2, up: 0.45, headX: 0.35 }), K(67.2, BOWL.x - 0.17, SY, BOWL.z - 0.01, { rot: PI / 2, up: 0.45, headX: 0.35 }),
  HIDE(POLL_T, { tp: true }),
  // Abspann: auf dem Sonnenstein, Nahaufnahmen
  K(END_T, SUN.x, SY + 0.036, SUN.z, { tp: true, rot: 0.25, flat: 0.5, bob: 0.6, puff: 0.4 }), K(DURATION, SUN.x, SY + 0.036, SUN.z, { rot: 0.15, flat: 0.5, bob: 0.6, puff: 0.5 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'up', 'dig', 'look', 'lookUp', 'headX', 'headY', 'bob', 'puff', 'flat', 'sleepy', 'sad', 'tongue', 'curl', 'show', 'pitch'];
const DEF = { show: 1 };
function animAt(A, t, seed) {
  let i = A.findIndex(k => k.t > t); if (i < 0) i = A.length;
  const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), seed };
  let x, y, z, rot;
  if (i >= A.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = a.y; z = a.z; rot = a.rot || 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}
export const dragAt = t => { const d = animAt(D, t, 0);
  // Zunge: schnappt beim Knabbern / Fressen
  const tg = (t >= 16.75 && t < 18.45) || (t >= 65.8 && t < 67.2) ? Math.max(0, Math.sin(toNew(t) * 4.2)) ** 3 : 0;
  d.tongue = Math.max(d.tongue, tg); return d; };
export function headPos(c) { const up = c.up || 0, cp = Math.cos(c.pitch || 0), sp = Math.sin(c.pitch || 0), f = 0.1 - up * 0.01; return [c.x + Math.sin(c.rot) * f * cp, c.y + 0.045 + up * 0.03 + f * sp, c.z + Math.cos(c.rot) * f * cp]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = dragAt(t);
  if (f === 'dh') return headPos(a);
  return [a.x + Math.sin(a.rot) * 0.0, a.y + 0.035, a.z];
}

// ---------------- Heimchen ----------------
// 0: läuft frei vor der Agame (57,6–60); 1–6: in der Schale, hüpfen, rutschen an der glatten Wand ab
export function cricketAt(k, t) {
  const tf = toNew(t);
  if (k === 0) { if (t < 57.655 || t >= 60.035) return { show: 0 }; const u = U(t, 57.655, 60.0); const a = 0.6 + u * 2.4;
    return { show: 1, x: -0.98 + 0.16 * Math.cos(1.15) + Math.sin(a) * 0.03 + u * 0.05, y: SY, z: -2.12 + 0.16 * Math.sin(1.15) * 0.8 - 0.02 + Math.cos(a) * 0.03, rot: a + 1.2, hop: Math.max(0, Math.sin(tf * 6 + 1)) ** 6 }; }
  const ti = 61.0 + (k - 1) * 0.1; if (t < ti || t >= POLL_T) return { show: 0 };
  const fall = clamp01((toNew(t) - toNew(ti)) / 0.25), ang = k * 1.1 + Math.sin(tf * 0.6 + k) * 0.6, rr = 0.025 + ((k * 37) % 5) * 0.008;
  const ph = (tf * 0.9 + k * 0.37) % 1, climb = t > 62.1 && t < 63.3 && k % 2 ? Math.sin(ph * PI) * 0.03 : 0;
  const hop = Math.max(0, Math.sin(tf * 5 + k * 1.7)) ** 8 * 0.02;
  return { show: 1, x: BOWL.x + Math.cos(ang) * (rr + climb * 0.6), y: SY + 0.006 + (1 - smooth(fall)) * 0.12 + hop + climb, z: BOWL.z + Math.sin(ang) * (rr + climb * 0.6), rot: ang + PI / 2 + Math.sin(tf * 2 + k) * 0.5, pitch: climb > 0.005 ? -1.0 : 0 };
}

// ---------------- Kamera ----------------
// [t, ziel, [x,y,z], fov];  IN(x, y) = Innenkamera hinter der Glasfront (absolute Höhe y)
const IN = (x, y) => [x, y, 'IN'];
const RX = ROOM.x1, ST = TT;
const MAIN = [
  // Einzug: Transportbox auf dem Couchtisch
  [0.0, [BOX.x + 0.38, TT + 0.08, BOX.z + 0.06], [1.2, TT + 0.32, 1.3], 46], [0.75, 'dh', [1.05, TT + 0.1, 0.78], 40],
  // Hook: Gesicht + Salatschale
  [1.834, [0.8, TT + 0.07, 0.42], [0.6, TT + 0.22, 1.08], 42], [3.1, 'dh', [0.95, TT + 0.12, 0.98], 40],
  // Eisbergsalat: Blatt mit Tropfen
  [4.807, [SAL.x - 0.24, TT + 0.035, SAL.z + 0.07], [SAL.x - 0.3, TT + 0.2, SAL.z + 0.52], 42], [5.759, [SAL.x - 0.08, TT + 0.06, SAL.z + 0.02], [SAL.x + 0.3, TT + 0.22, SAL.z + 0.42], 44],
  // nicht satt, kaum Vitamine
  [6.85, [0.62, TT + 0.05, 0.38], [0.45, TT + 0.3, 1.3], 44], [8.092, [0.7, TT + 0.06, 0.35], [0.6, TT + 0.45, 1.5], 46],
  // Salat weg, Kräuterkasten entsteht
  [10.089, [KB.x - 0.2, TT + 0.06, KB.z], [0.55, TT + 0.75, 1.75], 46], [11.122, [KB.x, TT + 0.06, KB.z], [2.05, TT + 0.6, 1.35], 44],
  [12.19, [KB.x, TT + 0.05, KB.z], [0.75, TT + 0.72, 1.6], 44], [13.131, [KB.x, TT + 0.08, KB.z], [1.8, TT + 0.75, 1.4], 42],
  [14.118, [KB.x - 0.16, TT + 0.14, KB.z], [0.92, TT + 0.42, 1.05], 42], [15.476, [KB.x + 0.06, TT + 0.14, KB.z], [1.4, TT + 0.42, 1.0], 42],
  // Das ist die Kräuterbox
  [16.672, [KB.x - 0.26, TT + 0.12, KB.z], [1.0, TT + 0.48, 1.25], 44], [17.322, 'dh', [1.1, TT + 0.22, 0.85], 40],
  // halber Meter: Maßband
  [18.541, [0.32, TT + 0.04, 0.6], [0.36, TT + 0.72, 1.65], 46], [19.888, [0.32, TT + 0.04, 0.62], [-0.45, TT + 0.48, 1.5], 46],
  // Platz an der Rückwand, Klebeband 150 × 80
  [21.084, [gx, FY + 0.5, gz], [0.65, FY + 1.35, 0.4], 52], [22.744, [gx, FY + 0.05, gz + 0.3], [-0.6, FY + 1.6, 0.3], 52], [24.195, [T.x1, FY + 0.05, gz], [-0.35, FY + 1.1, -0.6], 50],
  // Unterschrank, Holzwände, Glas
  [25.31, [gx, FY + 0.35, gz], [0.45, FY + 1.05, -0.4], 52], [26.424, [gx, FY + 0.9, gz], [-0.1, FY + 1.6, -0.55], 52],
  [27.0, [gx, FY + 1.0, gz], [0.6, FY + 1.25, -0.75], 52], [27.411, [gx, FY + 1.0, gz], [-1.6, FY + 1.15, -0.55], 54],
  // Das ist das Terrarium: ganz, dann innen
  [28.479, [gx, FY + 0.85, gz], [1.0, FY + 1.55, 1.3], 50], [29.199, 'dh', IN(-0.6, TB + 0.1), 50],
  // Wüste: Agame schaut zum Deckel
  [30.023, [-0.7, TB + 0.15, -2.18], IN(-0.95, TB + 0.07), 58],
  // Außen: Speicherstadt im Winter
  [OUTSIDE[0], [9, 2, -30], [14.5, 13, 22], 52],
  // träge
  [32.62, 'dh', IN(-0.55, TB + 0.1), 46],
  // Lampen unter dem Deckel
  [33.947, [SUN.x, TOPI - 0.08, SUN.z], IN(-0.2, TB + 0.3), 58],
  [34.923, [gx + 0.1, TOPI - 0.05, T.z1 - 0.12], [TI.x0 + 0.06, TB + 0.3, TI.z0 + 0.08], 60], [35.642, [SUN.x, TB + 0.2, SUN.z], IN(-0.85, TB + 0.16), 60],
  // Stein, 45 °C
  [36.571, [SUN.x, TB + 0.02, SUN.z], IN(-0.5, TB + 0.18), 56], [37.674, [SUN.x, TB + 0.03, SUN.z], IN(-0.12, TB + 0.14), 52], [38.8, [SUN.x, TB + 0.05, SUN.z], IN(-0.42, TB + 0.1), 48],
  // Sonnenplatz
  [39.567, [SUN.x, TB + 0.1, SUN.z], IN(-0.7, TB + 0.35), 58], [40.263, 'dh', IN(-0.15, TB + 0.08), 44],
  // graben gern
  [41.122, 'dh', IN(-0.7, TB + 0.1), 46], [42.144, 'd', IN(-1.3, TB + 0.2), 54],
  // Füllen: Sand steigt an der Front (außen, nah)
  [43.108, [gx, TB + 0.05, gz], IN(-0.15, TB + 0.45), 64], [43.711, [gx - 0.1, TB + 0.06, gz], IN(-1.45, TB + 0.42), 62],
  // zehn Zentimeter
  [44.733, 'dh', IN(-0.65, SY + 0.1), 46], [45.43, 'd', IN(-1.3, SY + 0.2), 54],
  // Steine stapeln
  [46.266, [CAVE.x, SY + 0.08, CAVE.z], IN(-0.95, SY + 0.2), 56], [47.38, [CAVE.x, SY + 0.12, CAVE.z], IN(-1.35, SY + 0.14), 50],
  // Wüstenhöhle
  [48.797, [CAVE.x, SY + 0.1, CAVE.z], IN(-1.0, SY + 0.17), 52], [49.54, 'dh', IN(-1.22, SY + 0.06), 42],
  // klettert gern
  [50.608, 'dh', IN(-0.3, SY + 0.14), 48], [51.409, 'd', IN(-0.75, SY + 0.22), 52],
  // Felswand + Stufen + Ast
  [52.059, [-0.75, SY + 0.25, TI.z0], IN(-0.35, SY + 0.2), 62], [53.197, [-0.75, SY + 0.22, TI.z0 + 0.1], IN(-1.15, SY + 0.28), 60],
  [53.858, [-0.88, SY + 0.14, -2.27], IN(-0.3, SY + 0.3), 60], [54.474, [-0.88, SY + 0.16, -2.27], IN(-1.45, SY + 0.32), 60],
  // Kletterwand
  [55.519, 'd', IN(-1.4, SY + 0.36), 60], [56.157, 'dh', IN(-0.35, SY + 0.3), 50],
  // Futter, das sich bewegt
  [57.655, 'dh', IN(-0.7, SY + 0.07), 44], [58.479, [-0.9, SY + 0.03, -2.0], IN(-1.25, SY + 0.12), 50],
  // Schale + Heimchen
  [60.035, [BOWL.x - 0.08, SY + 0.03, BOWL.z - 0.1], IN(-0.2, SY + 0.3), 56], [61.0, [BOWL.x, SY + 0.03, BOWL.z], IN(-0.85, SY + 0.28), 46], [62.113, [BOWL.x, SY + 0.03, BOWL.z], IN(-0.4, SY + 0.24), 44],
  // Kräuter-Teller
  [63.518, [HERB.x - 0.1, SY + 0.02, HERB.z - 0.08], IN(-0.15, SY + 0.32), 54], [64.273, [HERB.x - 0.1, SY + 0.03, HERB.z - 0.05], IN(-0.75, SY + 0.3), 54],
  // Futterstelle
  [65.759, [BOWL.x - 0.05, SY + 0.05, BOWL.z], IN(-0.95, SY + 0.17), 54], [66.386, 'dh', IN(-0.5, SY + 0.1), 42],
  [POLL_T, [0, -100 + 0.16, 0], [0, -100 + 0.36, 1.95], 33],
  // Abspann: Nahaufnahmen auf dem Sonnenstein
  [END_T, 'dh', IN(-0.18, SY + 0.09), 40], [72.4, 'dh', IN(-0.38, SY + 0.08), 38],
];
export const SHOTS = [];
export const HARD = [...new Set([...D.filter(k => k.tp).map(k => k.t), OUTSIDE[0], OUTSIDE[1], POLL_T, END_T, 21.084, 43.108])].filter(h => h > 0).sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
const IX = [TI.x0 + 0.04, TI.x1 - 0.04], IZ = [TI.z0 + 0.03, TI.z1 - 0.014];
export const inTerr = p => p[0] > TI.x0 && p[0] < TI.x1 && p[2] > TI.z0 && p[2] < TI.z1 + 0.003 && p[1] > TB - 0.01 && p[1] < TOPI;
for (const p of PLAN) {
  const [, focus, pos0, fov] = MAIN[p.mi];
  const isIn = pos0[2] === 'IN';
  const f0 = focusPos(focus, p.t0 + 0.001);
  let fx;
  if (isIn) { const xo = p.k % 2 ? (pos0[0] > f0[0] ? -0.06 : 0.06) : 0; fx = [Math.max(IX[0], Math.min(IX[1], pos0[0] + xo)), pos0[1] + (p.k % 2 ? 0.02 : 0), TI.z1 - 0.02]; }
  else { const off = p.k % 2 ? 0.12 : 0; fx = pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov, isIn, k: p.k });
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const ft = focusPos(s.focus, t);
  const base = s.fixed;
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (s.isIn ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u - side * d0[1] / L * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u + side * d0[0] / L * sc * u];
  if (s.isIn) pos = [Math.max(IX[0], Math.min(IX[1], pos[0])), Math.min(TOPI - 0.03, Math.max(surfAt(t) + 0.03, pos[1])), Math.max(IZ[0], Math.min(IZ[1], pos[2]))];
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
  // Einzug + Salat
  s.boxDoor = R(t, 0.15, 0.55); s.box = t < 1.834 ? 1 : 0;
  s.salad = t < 10.089 ? 1 : 1 - R(t, 10.12, 10.45);
  s.drops = t >= 4.807 && t < 6.85 ? 1 : 0; s.redX = UD(t, 8.1, 8.3, 9.5, 9.8);
  // Kräuterbox
  s.kbFloor = R(t, 12.3, 12.5); s.kbWalls = [0, 1, 2, 3].map(k => R(t, 12.45 + k * 0.12, 12.7 + k * 0.12)); s.kbSoil = R(t, 13.4, 13.95);
  s.kbPlants = [R(t, 14.75, 15.3), R(t, 15.45, 15.95), R(t, 15.98, 16.5)];
  // Maßband, Klebeband
  s.tape = t >= 18.541 && t < 21.084 ? R(t, 19.4, 20.3) : 0; s.tapeOn = t >= 18.541 && t < 21.084 ? 1 : 0;
  s.mark = [R(t, 22.75, 23.75), R(t, 24.4, 24.95)]; s.markOn = t < 26.5 ? 1 : 1 - R(t, 26.5, 26.6);
  // Terrarium
  s.cab = R(t, 25.45, 25.95); s.cabDoors = [0, 1, 2].map(k => R(t, 25.95 + k * 0.1, 26.15 + k * 0.1)); s.cabTop = R(t, 26.25, 26.45);
  s.tFloor = R(t, 26.45, 26.65); s.tBack = R(t, 26.6, 26.9); s.tSides = [R(t, 26.75, 27.05), R(t, 26.85, 27.15)]; s.tLid = R(t, 27.05, 27.4); s.tBlende = R(t, 27.25, 27.45);
  s.glass = [R(t, 27.6, 28.0), R(t, 27.8, 28.2)];
  // Lampen
  s.lamp = R(t, 33.95, 34.3); s.uv = R(t, 34.95, 35.45); s.on = R(t, LAMP_ON, LAMP_ON + 0.25);
  s.cold = t >= COLD[0] && t < COLD[1] + 0.3 ? 1 - R(t, COLD[1], COLD[1] + 0.3) : 0;
  // Stein, Füllung, Höhle, Felswand, Ast, Futter
  s.stone = R(t, 37.35, 37.65); s.fill = R(t, FILL[0], FILL[1]); s.pebbles = R(t, 44.6, 45.0);
  s.cave = [...Array(8)].map((_, k) => R(t, 46.45 + k * 0.2, 46.7 + k * 0.2)); s.caveDark = R(t, 48.2, 48.4);
  s.rock = [0, 1, 2].map(k => R(t, 52.55 + k * 0.12, 52.95 + k * 0.12)); s.ledges = [0, 1, 2].map(k => R(t, 53.15 + k * 0.13, 53.4 + k * 0.13));
  s.branch = R(t, 54.0, 54.65);
  s.bowl = R(t, 60.65, 60.95); s.herb = R(t, 64.05, 64.35); s.herbBits = [...Array(11)].map((_, k) => R(t, 64.3 + k * 0.05, 64.5 + k * 0.05));
  // Agame, Heimchen, Kamera
  s.d = dragAt(t); s.cr = [0, 1, 2, 3, 4, 5, 6].map(k => cricketAt(k, t));
  s.cam = camAt(t);
  if (t >= POLL_T && t < END_T) s.cam = { pos: [0, -100 + 0.36, 1.95], target: [0, -100 + 0.16, 0], fov: 33, dist: 1.97 };
  s.outside = t >= OUTSIDE[0] && t < OUTSIDE[1] ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', F = [540, 640];
  lab(5.0, 6.75, { text: '96 % Wasser', screen: F, color: BLUE, scale: 1.15 });
  lab(7.0, 7.95, { text: 'nicht satt', screen: F, color: RED, scale: 1.2 });
  lab(8.1, 9.6, { text: 'kaum Vitamine', screen: F, color: RED, scale: 1.05 });
  lab(10.3, 12.1, { text: 'Kräuterkasten', screen: F, color: GRN, scale: 1.05 });
  lab(12.3, 13.05, { text: 'Kasten', screen: F, scale: 1.3 });
  lab(13.35, 14.0, { text: 'Erde', screen: F, color: ORA, scale: 1.3 });
  lab(14.75, 15.4, { text: 'Löwenzahn', screen: F, color: '#ffd23a', scale: 1.2 });
  lab(15.45, 15.95, { text: 'Klee', screen: F, color: GRN, scale: 1.3 });
  lab(15.98, 16.6, { text: 'Wegerich', screen: F, color: GRN, scale: 1.2 });
  lab(19.3, 21.0, { text: '50 cm', sub: 'lang', screen: F, color: ORA, scale: 1.45 });
  lab(22.75, 24.1, { text: '150 cm', sub: 'breit', screen: F, color: ORA, scale: 1.4 });
  lab(24.35, 25.2, { text: '80 cm', sub: 'tief', screen: F, color: ORA, scale: 1.4 });
  lab(25.5, 26.4, { text: 'Unterschrank', screen: F, scale: 1.1 });
  lab(26.5, 27.4, { text: 'Holzwände', screen: F, color: ORA, scale: 1.2 });
  lab(27.5, 28.35, { text: 'Glasscheiben', screen: F, color: BLUE, scale: 1.1 });
  lab(30.3, 31.6, { text: 'Wüste', sub: 'Australien', screen: F, color: ORA, scale: 1.3 });
  lab(32.7, 33.9, { text: 'träge', screen: F, color: BLUE, scale: 1.35 });
  lab(33.95, 34.85, { text: 'Wärmelampe', screen: F, color: ORA, scale: 1.15 });
  lab(34.95, 35.9, { text: 'UV-Lampe', screen: F, color: '#c9b8ff', scale: 1.2 });
  lab(37.4, 38.15, { text: 'flacher Stein', screen: F, scale: 1.1 });
  lab(38.2, 39.45, { text: '45 °C', screen: F, color: RED, scale: 1.6 });
  lab(41.3, 42.9, { text: 'graben gern', screen: F, color: ORA, scale: 1.15 });
  lab(43.5, 44.65, { text: 'Sand + Lehm', screen: F, color: ORA, scale: 1.15 });
  lab(44.75, 45.9, { text: '10 cm', sub: 'hoch', screen: F, color: ORA, scale: 1.45 });
  lab(46.5, 48.3, { text: 'Steine', sub: 'zur Höhle', screen: F, scale: 1.2 });
  lab(50.85, 51.95, { text: 'klettert gern', screen: F, color: GRN, scale: 1.1 });
  lab(52.6, 53.15, { text: 'Felswand', screen: F, color: ORA, scale: 1.2 });
  lab(53.2, 53.85, { text: 'Stufen', screen: F, scale: 1.3 });
  lab(54.0, 55.1, { text: 'dicker Ast', screen: F, color: ORA, scale: 1.2 });
  lab(58.4, 59.9, { text: 'Futter', sub: 'das sich bewegt', screen: F, color: GRN, scale: 1.15 });
  lab(60.7, 61.95, { text: 'Heimchen', screen: F, color: ORA, scale: 1.2 });
  lab(62.1, 63.3, { text: 'glatte Schale', sub: 'kein Entkommen', screen: F, color: BLUE, scale: 1.05 });
  lab(64.1, 65.2, { text: 'frische Kräuter', screen: F, color: GRN, scale: 1.1 });
  [[16.672, 18.04, 'Kräuterbox'], [28.479, 29.8, 'Terrarium'], [39.567, 40.96, 'Sonnenplatz'], [48.797, 50.3, 'Wüstenhöhle'], [55.519, 56.85, 'Kletterwand'], [65.759, 67.05, 'Futterstelle']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 11 ? 1.0 : 1.15 }));
  s.labels = Lb.filter(l => l.text);
  // Titel (Nils 10.12.): erst beim Hook-Satz
  s.title = UD(t, 1.834, 2.0, 4.3, 4.55); s.titleK = U(t, 1.834, 2.15);
  // Abfrage: links Kornnatter, rechts Frettchen
  s.poll = t >= POLL_T && t < END_T ? 1 : 0;
  s.pollA = UD(t, 68.85, 69.0, 69.45, 69.6); s.pollB = UD(t, 69.68, 69.83, 70.2, 70.35); s.pollC = R(t, 70.32, 70.6);
  s.pollT = toNew(t) - toNew(POLL_T);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard && !s.poll ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
