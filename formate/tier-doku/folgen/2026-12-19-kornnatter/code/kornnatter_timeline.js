// Tier-Doku #22 – Kornnatter: Timeline (Zeiten = Roh-Voice-over words.json; Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { FY, ROOM, TER, TY, SOIL, BOX, MOUSE, FRZ, TRAY, DOOR, DORM, ceilAt, CAVE_W, CAVE_C, MOULT, BATH, LAMP, BRANCH, HOUSE } from './kornnatter.js';
import { SN, prepPath, pathAt, lineOnPath, lineCoil, mixLines, raise } from './snake.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const POLL_T = 75.779;                // „Welches Tier soll als nächstes einziehen?“
export const END_T = 80.574;                 // „Folg mir …“
export const DURATION = 82.153 + 0.27;
export const OUTSIDE = [31.417, 32.6];       // Außen-Totale: Villa im Advent („Schlange kann sich nicht selbst wärmen“)
export const COLD = [32.6, 35.5];            // Terrarium kalt (blaugrau), bis die Lampe angeht
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
const FS = FY + 0.0125, RS = FY + 0.0205;                 // Schlangen-Mitte auf Dielen / Teppich
const soilAt = t => SOIL * R(t, 48.3, 49.25);
const TS = t => TY + soilAt(t) + 0.0125;                   // Schlangen-Mitte im Terrarium
export const soilH = soilAt;

// ---------------- Kornnatter: Abschnitte mit Posen ----------------
// Jeder Abschnitt [t0, t1, (t, u) => { line, look, lift, tongue, milk }]; Abschnittsgrenzen sind Teleports (harte Schnitte)
const P = pts => prepPath(pts);
// Einzug: Spirale in der Faunabox, dann über den vorderen Rand (+z) auf den Teppich
const boxY = FY + 0.04;
const spiral = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * PI * 2 * 2.45 + 0.4, r = 0.095 - u * 0.066; spiral.push([BOX.x + Math.cos(a) * r * 1.4, boxY + u * 0.012, BOX.z + Math.sin(a) * r * 0.92]); }
const P_IN = P([...spiral, [BOX.x + 0.03, boxY + 0.05, BOX.z + 0.07], [BOX.x + 0.05, FY + 0.19, BOX.z + 0.135], [BOX.x + 0.07, FY + 0.13, BOX.z + 0.2], [BOX.x + 0.09, RS, BOX.z + 0.3], [BOX.x + 0.14, RS, BOX.z + 0.5], [BOX.x + 0.25, RS, BOX.z + 0.66]]);
const S_IN0 = (() => { let s = 0; for (let i = 1; i < spiral.length; i++) s += Math.hypot(...spiral[i].map((v, k) => v - spiral[i - 1][k])); return s; })();
// Hook: auf dem Teppich vor der Mäusebox
const P_HOOK = P([[-0.45, RS, 0.75], [-0.1, RS, 0.62], [0.12, RS, 0.4], [0.3, RS, 0.22], [0.42, RS, 0.12], [0.5, RS, 0.06]]);
// Futter: auf den Dielen vor dem Futterbrett
const P_FEED = P([[0.1, FS, 0.15], [0.45, FS, -0.28], [0.78, FS, -0.62], [1.0, FS, -0.84], [1.12, FS, -0.96]]);
// Ausbruch: quer durchs Zimmer zur Tür, durch den Spalt in den Flur
const P_ESC1 = P([[-0.2, RS, 0.85], [0.35, RS, 0.75], [0.9, FS, 0.62], [1.45, FS, 0.42], [1.85, FS, 0.25]]);
const P_ESC2 = P([[1.3, FS, 0.7], [1.75, FS, 0.42], [2.15, FS, 0.16], [2.45, FS, 0.03], [2.7, FS, 0.0], [3.0, FS, -0.02], [3.25, FS, 0.05]]);
// Terrarium
const TZ = TY + 0.0125;
const P_T1 = P([[-1.94, TZ, 0.5], [-2.0, TZ, 0.3], [-2.08, TZ, 0.05], [-2.16, TZ, -0.2], [-2.24, TZ, -0.38], [-2.3, TZ, -0.48]]);
const P_STONE = t => P([[-1.95, TS(t), 0.35], [-2.0, TS(t), 0.05], [-2.12, TS(t), -0.2], [-2.22, TY + 0.045, -0.33], [-2.3, TY + 0.045, -0.38], [-2.38, TY + 0.045, -0.4]]);
const caveDir = [Math.sin(0.35), Math.cos(0.35)];
const P_CAVE = t => { const y = TS(t); return P([[-1.97, y, -0.36], [-2.12, y, -0.56], [-2.42, y, -0.5], [CAVE_W.x - caveDir[0] * 0.14, y, CAVE_W.z - caveDir[1] * 0.14], [CAVE_W.x, y, CAVE_W.z], [CAVE_W.x + caveDir[0] * 0.16, y, CAVE_W.z + caveDir[1] * 0.16]]); };
const P_REAR = t => P([[-2.3, TS(t), -0.35], [-2.15, TS(t), -0.05], [-2.0, TS(t), 0.25], [-1.95, TS(t), 0.42]]);
const BR0 = BRANCH[0], brY = TY + SOIL;
const P_CLIMB = P([[-2.0, TY + SOIL + 0.0125, -0.55], [-2.28, TY + SOIL + 0.0125, -0.56], [BR0[0][0] + 0.02, brY + 0.03, BR0[0][2] + 0.02], ...[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(u => [lerp(BR0[0][0], BR0[1][0], u), brY + lerp(BR0[0][1], BR0[1][1], u) + 0.03, lerp(BR0[0][2], BR0[1][2], u)])]);
const mY = TY + SOIL;
const P_MOULT = P([[-2.28, mY + 0.0125, -0.5], [-2.2, mY + 0.0125, -0.2], [-2.1, mY + 0.0125, 0.05], [MOULT.x - 0.03, mY + 0.06, MOULT.z - 0.12], [MOULT.x, mY + 0.11, MOULT.z - 0.02], [MOULT.x + 0.005, mY + 0.06, MOULT.z + 0.01], [MOULT.x + 0.01, mY + 0.02, MOULT.z + 0.04]]);
const P_FRESH = P([[-2.18, mY + 0.0125, 0.42], [-2.24, mY + 0.0125, 0.15], [-2.25, mY + 0.0125, -0.1], [-2.2, mY + 0.0125, -0.25], [-2.08, mY + 0.0125, -0.3], [-2.0, mY + 0.0125, -0.27]]);
const bathY = TY + SOIL + 0.034;
const breath = (L, tf, a = 0.0015) => L.map((p, i) => [p[0], p[1] + Math.sin(tf * 2.2 - i * 0.1) * a * (i > 10 ? 1 : 0), p[2]]);
const SEG = [
  // Einzug: liegt eingerollt in der Box, Deckel klappt auf, kriecht über den Rand
  [0, 2.287, (t, u) => ({ line: lineOnPath(P_IN, S_IN0 + 0.42 * R(t, 0.75, 2.287) + 0.03 * U(t, 0.0, 0.75), { amp: 0.012 }), lift: 0.15 * UD(t, 0.6, 0.9, 1.6, 2.0), look: 0.2 * Math.sin(toNew(t) * 2) })],
  // Hook: schaut die lebende Maus an
  [2.287, 8.371, (t, u) => { const s = 1.0 + 0.06 * U(t, 2.287, 5.6) - 0.09 * R(t, 6.55, 6.85) + 0.04 * R(t, 7.6, 8.3); return { line: raise(lineOnPath(P_HOOK, s, { amp: 0.02 }), 0.045 + 0.03 * UD(t, 6.55, 6.8, 7.6, 8.2), 0.2), lift: 0.1, look: 0.15 * Math.sin(toNew(t) * 1.3) }; }],
  // Frostfutter + Auftauen + Pinzette: liegt vor dem Futterbrett, schnappt zu
  [8.371, 18.263, (t, u) => { const st = R(t, 15.93, 16.06) - R(t, 16.15, 16.5); const s = 1.32 + 0.04 * U(t, 8.4, 15.8) + 0.075 * st;
    return { line: raise(lineOnPath(P_FEED, s, { amp: 0.024 }), 0.03 + 0.035 * st + 0.02 * R(t, 14.8, 15.6) * (1 - R(t, 16.1, 16.6)), 0.2), lift: 0.12 - 0.2 * st, look: 0.12 * Math.sin(toNew(t) * 1.1), tongue: st > 0.1 ? 0 : 1 }; }],
  // Ausbrecher: kriecht zur Tür …
  [18.263, 20.492, (t, u) => ({ line: lineOnPath(P_ESC1, 0.75 + 0.42 * U(t, 18.263, 20.492)), look: 0.1 * Math.sin(toNew(t) * 1.7) })],
  // … und quetscht sich durch den Türspalt
  [20.492, 22.605, (t, u) => ({ line: lineOnPath(P_ESC2, 0.82 + 0.5 * U(t, 20.492, 22.605), { amp: 0.02 }) })],
  // Terrarium entsteht: liegt eingerollt vor der Westwand und schaut zu
  [22.605, 29.722, (t, u) => ({ line: breath(lineCoil(-1.5, FY, 1.0, 0.4 + 0.08 * Math.sin(toNew(t) * 0.5)), toNew(t)), look: 0.4 * Math.sin(toNew(t) * 0.6) - 0.3, lift: 0.15 })],
  // Schlangenhaus: kriecht im fertigen Terrarium an der Front entlang
  [29.722, 32.6, (t, u) => ({ line: lineOnPath(P_T1, 0.85 + 0.25 * U(t, 29.722, 32.6), { amp: 0.026 }) })],
  // kalt: eng eingerollt, grau-blau
  [32.6, 36.514, (t, u) => ({ line: breath(lineCoil(-2.18, TY, 0.12, 2.2, { r0: 0.12, r1: 0.04, turns: 2.7 }), toNew(t), 0.0008), look: 0.2, lift: -0.1, tongue: 0.4 })],
  // warm: sonnt sich auf dem Wärmestein
  [36.514, 41.831, (t, u) => ({ line: lineOnPath(P_STONE(t), 0.98 + 0.06 * U(t, 36.514, 41.8), { amp: 0.03 }), lift: 0.1, look: 0.2 * Math.sin(toNew(t) * 0.8) })],
  // will sich verstecken: hebt den Kopf, schaut sich um
  [41.831, 43.654, (t, u) => ({ line: raise(lineOnPath(P_REAR(t), 0.95, { amp: 0.03 }), 0.05, 0.18), look: 0.55 * Math.sin(toNew(t) * 3.2), lift: 0.15 })],
  // Höhlen + Erde entstehen: liegt vorne eingerollt, wird von der Erde mit angehoben, wühlt den Kopf hinein
  [43.654, 50.225, (t, u) => { const L = lineCoil(-2.02, TY + soilAt(t), 0.14, 1.0, { r0: 0.13, r1: 0.04, turns: 2.5 }); const dig = R(t, 49.4, 49.9);
    return { line: dig > 0 ? L.map((p, i) => i < 22 ? [p[0], p[1] - dig * 0.05 * (1 - i / 22) - dig * 0.012, p[2]] : p) : breath(L, toNew(t)), look: 0.3 * Math.sin(toNew(t) * 0.9), lift: 0.1 - dig * 0.5 }; }],
  // Verstecke: Kopf schaut aus der warmen Höhle
  [50.225, 51.885, (t, u) => ({ line: lineOnPath(P_CAVE(t), 1.06 + 0.03 * U(t, 50.225, 51.885), { amp: 0.018 }), look: 0.25 * Math.sin(toNew(t) * 1.5), lift: 0.05 })],
  // klettert gern: richtet sich an der Seitenscheibe auf
  [51.885, 54.266, (t, u) => ({ line: raise(lineOnPath(P_REAR(t), 0.92 + 0.08 * U(t, 51.885, 54.2), { amp: 0.024 }), 0.06 + 0.2 * R(t, 52.2, 53.4), 0.4), lift: 0.25 * R(t, 52.2, 53.4), look: 0.2 * Math.sin(toNew(t) * 1.4) })],
  // Äste/Ranken/Pflanzen entstehen: liegt vorne eingerollt
  [54.266, 58.968, (t, u) => ({ line: breath(lineCoil(-2.02, TY + SOIL, 0.2, 1.7, { r0: 0.13, r1: 0.04, turns: 2.5 }), toNew(t)), look: 0.4 * Math.sin(toNew(t) * 0.7), lift: 0.25 })],
  // Kletterwald: klettert den dicken Ast hinauf
  [58.968, 60.628, (t, u) => ({ line: lineOnPath(P_CLIMB, 1.05 + 0.12 * U(t, 58.968, 60.628), { amp: 0.012, ampHead: 0.3 }), look: 0.15 * Math.sin(toNew(t) * 1.3) })],
  // Häutung kündigt sich an: trübe Augen
  [60.628, 62.753, (t, u) => ({ line: breath(lineCoil(-2.16, TY + SOIL, -0.24, 3.6, { r0: 0.13, r1: 0.04, turns: 2.5 }), toNew(t)), look: 0.15 * Math.sin(toNew(t) * 0.8), lift: 0.05, milk: 1, tongue: 0.5 })],
  // Box entsteht: liegt daneben (noch trüb), schaut zu
  [62.753, 65.156, (t, u) => ({ line: breath(lineCoil(-2.2, TY + SOIL, -0.25, 3.0, { r0: 0.13, r1: 0.04, turns: 2.5 }), toNew(t)), look: 0.3, lift: 0.2, milk: 1, tongue: 0.5 })],
  // kriecht in die Box
  [65.156, 66.259, (t, u) => ({ line: lineOnPath(P_MOULT, 0.72 + 0.28 * U(t, 65.156, 66.259), { amp: 0.014, ampHead: 0 }), milk: 1, tongue: 0.3 })],
  // frisch gehäutet: kräftige Farben, kriecht weg, die alte Haut liegt neben der Box
  [66.259, 68.825, (t, u) => ({ line: lineOnPath(P_FRESH, 0.8 + 0.1 * U(t, 66.259, 68.825), { amp: 0.02 }), look: 0.15 * Math.sin(toNew(t) * 1.2), lift: 0.08 })],
  // trinken: züngelt, sucht
  [68.825, 73.213, (t, u) => ({ line: raise(lineOnPath(P_FRESH, 0.9 + 0.03 * U(t, 68.825, 73.2), { amp: 0.02 }), 0.025, 0.15), look: 0.35 * Math.sin(toNew(t) * 1.6), lift: 0.15 })],
  // badet in der Wasserschale
  [73.213, POLL_T, (t, u) => ({ line: breath(raise(lineCoil(BATH.x, bathY - 0.012, BATH.z, 0.6, { r0: 0.1, r1: 0.035, turns: 2.6, headOut: 0.14 }), 0.025, 0.12), toNew(t)), look: 0.25 * Math.sin(toNew(t) * 0.9), lift: 0.15 })],
  [POLL_T, END_T, () => ({ show: 0, line: null })],
  // Abspann: in der Schale, Kopf über dem Rand
  [END_T, DURATION + 1, (t, u) => ({ line: breath(raise(lineCoil(BATH.x, bathY - 0.012, BATH.z, 0.6, { r0: 0.1, r1: 0.035, turns: 2.6, headOut: 0.14 }), 0.045, 0.14), toNew(t)), look: 0.3 * Math.sin(toNew(t) * 1.1), lift: 0.2 })],
];
export const TPS = SEG.map(s => s[0]).filter(t => t > 0);
const cache = new Map();
export function snakeAt(t) {
  const k = Math.round(t * 1e5); if (cache.has(k)) return cache.get(k);
  const sg = SEG.find(s => t >= s[0] && t < s[1]) || SEG[SEG.length - 1];
  const r = { tf: toNew(t), tongue: 1, look: 0, lift: 0, milk: 0, show: 1, ...sg[2](t, 0) };
  if (cache.size > 400) cache.clear(); cache.set(k, r); return r;
}
export function headPos(t) { const s = snakeAt(t); return s.line ? s.line[0] : [0, -50, 0]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const s = snakeAt(t); if (!s.line) return [0, -50, 0];
  if (f === 'h') { const a = s.line[0], b = s.line[3]; return [a[0] + (a[0] - b[0]) * 0.5, a[1] + 0.008, a[2] + (a[2] - b[2]) * 0.5]; }
  if (f === 'b') { const a = s.line[0], b = s.line[Math.round(SN.N * 0.35)]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.01, (a[2] + b[2]) / 2]; }
  return s.line[0];
}

// ---------------- Frostmaus + Pinzette ----------------
const FRZC = [(FRZ.x0 + FRZ.x1) / 2, (FRZ.z0 + FRZ.z1) / 2];
const BOWL = [TRAY.x + 0.1, FY + 0.02, TRAY.z - 0.02];
export function fmouseAt(t) {
  if (t < 10.45 || t >= 16.06) return null;
  const fr = [FRZC[0] + 0.05, FY + 0.5, FRZC[1]], outP = [FRZ.x0 - 0.22, FY + 0.52, FRZC[1] + 0.02], tray = [TRAY.x - 0.1, FY + 0.032, TRAY.z + 0.02];
  const bowl = [BOWL[0], FY + 0.05, BOWL[2]];
  const mouth = headPos(15.9); const front = (() => { const L = snakeAt(15.9).line, a = L[0], b = L[4], d = Math.hypot(a[0] - b[0], a[2] - b[2]) || 1; return [a[0] + (a[0] - b[0]) / d * 0.07, a[1] + 0.02, a[2] + (a[2] - b[2]) / d * 0.07]; })();
  let p, rot = 0.3, frost = 1 - R(t, 12.9, 14.3);
  if (t < 11.0) { const u = R(t, 10.45, 11.0); p = fr.map((v, i) => lerp(v, outP[i], u)); }
  else if (t < 12.4) { const u = R(t, 11.0, 11.6); p = outP.map((v, i) => lerp(v, tray[i], u)); p[1] += Math.sin(u * PI) * 0.06; }
  else if (t < 15.0) { const u = R(t, 12.4, 12.85); p = tray.map((v, i) => lerp(v, bowl[i], u)); p[1] += Math.sin(u * PI) * 0.06 - 0.012 * R(t, 12.8, 13.1); rot = 0.3 + u * 1.2; }
  else { const lift = R(t, 15.0, 15.25), mv = R(t, 15.25, 15.85); const up = [bowl[0], bowl[1] + 0.14 * lift, bowl[2]]; p = up.map((v, i) => lerp(v, front[i] + (i === 1 ? 0.0 : 0), mv)); rot = 1.5 + mv * 0.8; }
  return { p, rot, frost, hang: t >= 15.0 };
}
export function tweezAt(t) {
  if (t < 14.72 || t >= 16.5) return null;
  const m = fmouseAt(Math.min(t, 16.0)); const mp = m ? m.p : headPos(16.0);
  const down = R(t, 14.72, 15.0); const away = R(t, 16.08, 16.45);
  const tip = [mp[0], mp[1] + 0.012 + (1 - down) * 0.2 + away * 0.25, mp[2]];
  return { tip, a: 0.9 };
}

// ---------------- Kamera ----------------
// [t, ziel, [x,y,z], fov]
const Y = FY, T0 = TY;
const MAIN = [
  // Einzug: Faunabox auf dem Teppich
  [0.0, [BOX.x, Y + 0.1, BOX.z + 0.05], [0.95, Y + 0.62, 1.2], 44], [0.95, 'h', [0.78, Y + 0.3, 0.88], 44],
  // Hook: lebende Maus in der Kleintierbox
  [2.287, [0.4, Y + 0.04, 0.2], [0.68, Y + 0.17, 0.68], 46], [3.56, [MOUSE.x, Y + 0.08, MOUSE.z], [0.78, Y + 0.22, 0.55], 38],
  // zurückbeißen, verletzen
  [5.631, [0.5, Y + 0.06, 0.12], [0.64, Y + 0.16, 0.62], 46], [6.49, [0.52, Y + 0.06, 0.1], [0.12, Y + 0.2, 0.42], 40], [7.3, [MOUSE.x - 0.05, Y + 0.09, MOUSE.z], [0.75, Y + 0.42, 0.75], 40],
  // Frostfutter
  [8.371, [1.55, Y + 0.25, -1.0], [0.55, Y + 0.75, 0.15], 48], [9.149, [TRAY.x, Y + 0.05, TRAY.z], [0.95, Y + 0.48, -0.45], 42],
  // aus dem Gefrierfach
  [10.112, [2.12, Y + 0.45, -1.15], [1.15, Y + 0.72, -1.75], 48], [11.0, [1.32, Y + 0.1, -1.1], [0.82, Y + 0.5, -1.6], 48],
  // warmes Wasser, auftauen
  [12.365, [BOWL[0], Y + 0.06, BOWL[2]], [1.15, Y + 0.32, -0.75], 36], [13.42, [BOWL[0], Y + 0.06, BOWL[2]], [1.8, Y + 0.36, -0.8], 34], [14.2, [1.3, Y + 0.08, -1.0], [1.75, Y + 0.55, 0.0], 54],
  // Pinzette, reicht sie ihr
  [15.2, 'h', [1.4, Y + 0.18, -0.55], 40],
  // Futterstation
  [16.486, [1.22, Y + 0.02, -0.97], [1.3, Y + 1.0, -0.2], 60], [17.15, 'h', [1.25, Y + 0.25, -0.45], 40],
  // Ausbruchkünstler
  [18.263, 'b', [1.2, Y + 0.55, 1.6], 46], [19.424, 'h', [1.2, Y + 0.25, -0.3], 42],
  // jeder Spalt (Türspalt)
  [20.492, 'h', [1.55, Y + 0.3, -0.45], 42], [21.548, 'h', [2.2, Y + 0.12, -0.5], 40],
  // Terrarium: leere Westwand, dann Unterschrank, Holzwände, Glastüren, Schloss
  [22.605, [-1.75, Y + 0.25, 0.55], [-0.2, Y + 0.9, -0.6], 54], [23.789, 'h', [-0.95, Y + 0.3, 0.45], 38],
  [24.799, [-2.2, Y + 0.32, 0.0], [-0.65, Y + 0.85, 0.75], 46], [25.5, [-2.2, Y + 0.35, 0.0], [-1.05, Y + 0.6, -0.55], 44],
  [26.099, [-2.2, Y + 0.95, 0.0], [-0.55, Y + 1.25, 0.55], 50], [26.8, [-2.2, Y + 1.0, 0.1], [-0.85, Y + 1.0, -0.75], 48],
  [27.388, [-1.86, Y + 1.0, 0.0], [-0.8, Y + 1.15, 0.85], 46], [28.433, [TER.x1, Y + TER.cab + 0.1, 0.0], [-1.3, Y + 0.85, 0.35], 36],
  // Schlangenhaus
  [29.722, [-2.2, Y + 0.98, 0.0], [0.35, Y + 1.2, 0.55], 48], [30.244, 'h', [-1.92, T0 + 0.2, -0.45], 56],
  // Außen: Villa im Advent
  [OUTSIDE[0], [0.6, FY - 0.9, 2.4], [7.5, FY + 0.9, 16.6], 50],
  // kalt
  [COLD[0], [-2.18, T0 + 0.05, 0.12], [-1.92, T0 + 0.3, -0.38], 58], [33.24, 'h', [-1.93, T0 + 0.12, 0.38], 50],
  // Wärmelampe oben in der Ecke
  [33.762, [LAMP.x, T0 + 0.55, LAMP.z], [-1.93, T0 + 0.35, 0.3], 60], [35.446, [LAMP.x, T0 + 0.5, LAMP.z], [-1.92, T0 + 0.25, -0.05], 58],
  // warm / kühl
  [36.514, 'h', [-1.93, T0 + 0.22, -0.05], 50], [37.675, [-2.25, T0 + 0.08, 0.35], [-1.92, T0 + 0.32, -0.5], 60],
  // Wärmegefälle (Totale)
  [39.486, [-2.2, T0 + 0.36, 0.0], [0.4, Y + 1.08, 0.05], 48], [40.287, [-2.25, T0 + 0.25, -0.1], [-1.92, T0 + 0.45, 0.45], 60],
  // will sich verstecken
  [41.831, 'h', [-1.92, T0 + 0.18, -0.25], 48],
  // zwei Höhlen: warm, kühl
  [43.654, [-2.25, T0 + 0.05, 0.0], [-1.92, T0 + 0.3, 0.42], 58], [44.652, [CAVE_W.x, T0 + 0.06, CAVE_W.z], [-1.93, T0 + 0.22, -0.4], 46],
  [45.755, [CAVE_W.x, T0 + 0.06, CAVE_W.z], [-1.95, T0 + 0.18, 0.15], 42], [46.556, [CAVE_C.x, T0 + 0.06, CAVE_C.z], [-1.93, T0 + 0.22, -0.05], 44],
  // weiche Erde zum Wühlen
  [48.077, [-2.2, T0 + 0.06, 0.0], [-1.92, T0 + 0.35, 0.45], 60], [49.192, 'h', [-1.93, T0 + 0.2, -0.15], 42],
  // Verstecke
  [50.225, 'h', [-1.95, T0 + 0.18, 0.2], 44], [50.887, [-2.3, T0 + 0.12, 0.05], [-1.92, T0 + 0.42, -0.45], 60],
  // klettern gern
  [51.885, 'h', [-1.93, T0 + 0.3, 0.0], 52],
  // Äste kreuz und quer bis unter den Deckel
  [54.266, [-2.3, T0 + 0.35, 0.0], [-1.92, T0 + 0.3, -0.45], 62], [55.183, [-2.3, T0 + 0.42, 0.0], [-1.92, T0 + 0.4, 0.45], 62],
  [56.17, [-2.35, T0 + 0.6, 0.1], [-1.93, T0 + 0.22, -0.2], 60],
  // Ranken und Pflanzen
  [57.157, [-2.25, T0 + 0.38, 0.0], [0.4, Y + 1.12, 0.25], 48], [58.109, [-2.2, T0 + 0.15, -0.45], [-1.93, T0 + 0.3, 0.2], 56],
  // Kletterwald
  [58.968, 'h', [-1.92, T0 + 0.62, -0.4], 52], [59.386, [-2.2, T0 + 0.38, 0.0], [0.35, Y + 1.15, -0.3], 48],
  // Häutung: trübe Augen
  [60.628, 'h', [-1.92, T0 + 0.2, 0.08], 42], [61.533, 'h', [-1.93, T0 + 0.14, -0.48], 36],
  // Box mit feuchtem Moos
  [62.753, [-2.1, T0 + 0.08, 0.02], [-1.92, T0 + 0.34, 0.58], 56], [64.041, [MOULT.x, T0 + 0.12, MOULT.z], [-1.93, T0 + 0.35, 0.55], 44],
  // streift die alte Haut ab
  [65.156, 'h', [-1.92, T0 + 0.3, -0.1], 50], [66.259, [-2.2, T0 + 0.06, 0.5], [-1.93, T0 + 0.3, 0.05], 56],
  // Häutungsbox
  [67.037, [-2.15, T0 + 0.12, 0.35], [-0.95, Y + 1.0, 0.65], 40], [67.722, [MOULT.x, T0 + 0.12, MOULT.z], [-1.93, T0 + 0.28, -0.25], 50],
  // trinken
  [68.825, 'h', [-1.93, T0 + 0.12, -0.02], 40], [69.6, 'h', [-1.93, T0 + 0.2, -0.35], 48],
  // große Wasserschale
  [71.089, [BATH.x, T0 + 0.1, BATH.z], [-1.92, T0 + 0.35, 0.4], 52], [72.018, [BATH.x, T0 + 0.1, BATH.z], [-1.93, T0 + 0.28, -0.42], 46],
  // baden
  [73.213, 'h', [-1.93, T0 + 0.18, 0.25], 44],
  // Badebecken (Totale)
  [74.293, [-2.2, T0 + 0.33, 0.0], [0.3, Y + 1.05, 0.35], 48],
  [POLL_T, [0, -100 + 0.16, 0], [0, -100 + 0.36, 1.95], 33],
  // Abspann: Nahaufnahmen in der Schale
  [END_T, 'h', [-1.93, T0 + 0.14, 0.15], 36],
];
export const SHOTS = [];
export const HARD = [...new Set([...TPS, OUTSIDE[0], OUTSIDE[1], POLL_T, END_T])].filter(h => h > 0 && h < DURATION).sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT, { KEY_BONUS: 1.0 });
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { if (MAIN.some(m => Math.abs(m[0] - p.t0) < 0.06)) { p.mi = MAIN.findIndex(m => Math.abs(m[0] - p.t0) < 0.06); return; } const lim = toOldT(toNew(p.t0) + 0.6 * (toNew(p.t1) - toNew(p.t0))); let best = -1; MAIN.forEach((m, i) => { if (best < 0 && m[0] > p.t0 + 1e-6 && m[0] <= lim) best = i; }); if (best >= 0) { p.mi = best; p.k = 0; } });
const inRoom = p => p[0] > ROOM.x0 - 0.3 && p[0] < ROOM.x1 + 0.3 && p[2] > ROOM.z0 - 0.3 && p[2] < DORM.z1 + 0.3 && p[1] > FY - 0.3 && p[1] < FY + ROOM.h + 0.3;
const inTer = p => p[0] > TER.x0 && p[0] < TER.x1 + 0.01 && p[2] > TER.z0 && p[2] < TER.z1 && p[1] > FY + TER.cab && p[1] < FY + TER.cab + TER.h + 0.05;
const TB = { x0: TER.x0 + 0.06, x1: TER.x1 - 0.035, z0: TER.z0 + 0.05, z1: TER.z1 - 0.05, y1: TY + TER.h - 0.1 };
for (const p of PLAN) {
  const [, focus, pos0, fov] = MAIN[p.mi];
  const f0 = focusPos(focus, p.t0 + 0.001);
  const off = p.k % 2 ? 0.14 : 0, side = p.k % 2 ? 1 : 0;
  const d = [f0[0] - pos0[0], f0[2] - pos0[2]], L = Math.hypot(...d) || 1;
  const fx = [pos0[0] + d[0] * off + side * (-d[1] / L) * 0.12 * L * 0.3, pos0[1] + (f0[1] - pos0[1]) * off * 0.5, pos0[2] + d[1] * off + side * (d[0] / L) * 0.12 * L * 0.3];
  SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov, k: p.k });
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const ft = focusPos(s.focus, t);
  const base = s.fixed;
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12;
  let pos = [base[0] + d0[0] * 0.07 * u - side * d0[1] / L * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.07 * u + side * d0[0] / L * sc * u];
  if (inTer(base) && t > 27.4) pos = [Math.max(TB.x0, Math.min(TB.x1, pos[0])), Math.max(TS(t) + 0.04, Math.min(TB.y1, pos[1])), Math.max(TB.z0, Math.min(TB.z1, pos[2]))];
  else if (inRoom(base)) { pos[0] = Math.max(ROOM.x0 + 0.1, Math.min(ROOM.x1 - 0.1, pos[0])); pos[2] = Math.max(ROOM.z0 + 0.1, Math.min((pos[0] > DORM.x0 + 0.1 && pos[0] < DORM.x1 - 0.1 ? DORM.z1 : ROOM.z1) - 0.1, pos[2])); pos[1] = Math.max(FY + 0.05, Math.min(FY + ceilAt(pos[0], pos[2]) - 0.15, pos[1])); }
  return { pos, target: ft, fov: s.fov, dist };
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
  // Einzug + Hook
  s.box = t < 2.287 ? 1 : 0; s.boxLid = R(t, 0.25, 0.65);
  s.mbox = t < 8.4 ? 1 : 1 - R(t, 8.42, 8.62); s.mRear = UD(t, 6.4, 6.62, 7.25, 7.6); s.redX = UD(t, 7.3, 7.5, 8.15, 8.37);
  // Futterstation
  s.tray = R(t, 8.65, 8.9); s.bowl = R(t, 8.95, 9.2);
  s.frzDoor = UD(t, 10.15, 10.55, 12.0, 12.35); s.mistT = t >= 10.3 && t < 12.2 ? U(t, 10.3, 12.2) : -1;
  s.fm = fmouseAt(t); s.tw = tweezAt(t); s.steamK = UD(t, 12.6, 13.0, 16.4, 17.2);
  // Terrarium-Bau
  s.cabB = R(t, 24.95, 25.15); s.cabS = [R(t, 25.1, 25.35), R(t, 25.18, 25.43)]; s.cabBk = R(t, 25.2, 25.42); s.cabT = R(t, 25.38, 25.58); s.cabD = [R(t, 25.55, 25.75), R(t, 25.65, 25.85)];
  s.tF = R(t, 26.3, 26.48); s.tBk = R(t, 26.42, 26.72); s.tS = [R(t, 26.55, 26.85), R(t, 26.62, 26.92)]; s.tT = R(t, 26.9, 27.2); s.tFr = R(t, 27.15, 27.35);
  s.gl = [R(t, 27.75, 28.2), R(t, 27.95, 28.4)]; s.lock = R(t, 28.58, 28.8);
  // Wärme
  s.cold = t >= COLD[0] && t < COLD[1] + 0.6 ? 1 - R(t, COLD[1], COLD[1] + 0.6) : 0;
  s.lamp = R(t, 34.35, 34.75); s.bulb = R(t, 35.5, 35.9); s.therm = [R(t, 36.9, 37.1), R(t, 38.2, 38.4)];
  // Höhlen + Erde
  s.caveW = [R(t, 44.35, 44.6), R(t, 44.48, 44.73), R(t, 44.72, 44.98)]; s.caveC = R(t, 46.72, 46.98); s.soil = soilAt(t);
  // Äste, Ranken, Pflanzen
  s.br = [R(t, 54.6, 55.1), R(t, 55.0, 55.5), R(t, 55.45, 55.95), R(t, 55.95, 56.5)];
  s.vine = u => R(t, 57.6 + u * 0.55, 57.75 + u * 0.55); s.plants = [0, 1, 2, 3].map(k => R(t, 58.1 + k * 0.12, 58.32 + k * 0.12));
  // Häutungsbox
  s.mo = R(t, 63.45, 63.75); s.moss = R(t, 64.35, 64.85); s.moLid = R(t, 64.88, 65.12); s.shed = t >= 66.259 ? 1 : 0;
  // Wasserschale
  s.bath = R(t, 71.72, 72.0); s.bathW = R(t, 72.25, 72.9);
  // Schlange, Kamera
  s.sn = snakeAt(t);
  s.cam = camAt(t);
  if (t >= POLL_T && t < END_T) s.cam = { pos: [0, -100 + 0.36, 1.95], target: [0, -100 + 0.16, 0], fov: 33, dist: 1.97 };
  s.outside = t >= OUTSIDE[0] && t < OUTSIDE[1] ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', F = [540, 640];
  lab(6.3, 7.25, { text: 'beißt zurück', screen: F, color: RED, scale: 1.15 });
  lab(7.3, 8.3, { text: 'verletzt sie', screen: F, color: RED, scale: 1.15 });
  lab(8.7, 10.0, { text: 'Frostfutter', screen: F, color: BLUE, scale: 1.2 });
  lab(11.2, 12.3, { text: '−18 °C', sub: 'Gefrierfach', screen: F, color: BLUE, scale: 1.3 });
  lab(12.9, 14.3, { text: 'warmes Wasser', screen: F, color: ORA, scale: 1.1 });
  lab(14.9, 15.9, { text: 'Pinzette', screen: F, scale: 1.25 });
  lab(19.4, 20.4, { text: 'Ausbruch-', sub: 'künstler', screen: F, color: ORA, scale: 1.25 });
  lab(21.2, 22.45, { text: 'jeder Spalt', screen: F, color: RED, scale: 1.2 });
  lab(25.1, 25.95, { text: 'Unterschrank', screen: F, scale: 1.05 });
  lab(26.4, 27.3, { text: 'Holzwände', screen: F, scale: 1.15 });
  lab(27.85, 28.5, { text: '2 Glastüren', screen: F, color: BLUE, scale: 1.15 });
  lab(28.55, 29.55, { text: '+ Schloss', screen: F, color: GRN, scale: 1.3 });
  lab(32.65, 33.7, { text: 'kalt', screen: F, color: BLUE, scale: 1.45 });
  lab(35.45, 36.4, { text: 'Wärmelampe', screen: F, color: ORA, scale: 1.1 });
  lab(36.9, 37.6, { text: 'warm', sub: '30 °C', screen: F, color: RED, scale: 1.3 });
  lab(38.2, 39.3, { text: 'kühl', sub: '24 °C', screen: F, color: BLUE, scale: 1.3 });
  lab(44.4, 45.15, { text: '2 Höhlen', screen: F, color: ORA, scale: 1.25 });
  lab(45.7, 46.25, { text: 'warm', screen: F, color: RED, scale: 1.3 });
  lab(46.95, 47.65, { text: 'kühl', screen: F, color: BLUE, scale: 1.3 });
  lab(48.4, 49.45, { text: 'weiche Erde', screen: F, color: ORA, scale: 1.15 });
  lab(49.5, 50.15, { text: 'zum Wühlen', screen: F, color: ORA, scale: 1.15 });
  lab(52.8, 53.7, { text: 'klettert gern', screen: F, color: GRN, scale: 1.1 });
  lab(54.9, 56.1, { text: 'Äste', sub: 'kreuz und quer', screen: F, scale: 1.3 });
  lab(56.15, 57.05, { text: 'bis unter', sub: 'den Deckel', screen: F, color: ORA, scale: 1.2 });
  lab(57.6, 58.75, { text: 'Ranken', sub: '+ Pflanzen', screen: F, color: GRN, scale: 1.25 });
  lab(61.4, 62.45, { text: 'Häutung', sub: 'alle paar Wochen', screen: F, color: BLUE, scale: 1.2 });
  lab(63.5, 64.3, { text: 'Box', screen: F, scale: 1.35 });
  lab(64.35, 65.05, { text: 'feuchtes Moos', screen: F, color: GRN, scale: 1.05 });
  lab(66.0, 66.85, { text: 'alte Haut', screen: F, color: ORA, scale: 1.2 });
  lab(69.0, 70.0, { text: 'trinken', screen: F, color: BLUE, scale: 1.3 });
  lab(71.9, 73.05, { text: 'Wasserschale', screen: F, color: BLUE, scale: 1.05 });
  lab(73.4, 74.2, { text: 'zum Baden', screen: F, color: BLUE, scale: 1.2 });
  [[16.486, 17.95, 'Futterstation'], [29.722, 31.0, 'Schlangenhaus'], [39.486, 41.1, 'Wärmegefälle'], [50.225, 51.75, 'Verstecke'], [58.968, 60.3, 'Kletterwald'], [67.037, 68.6, 'Häutungsbox'], [74.293, 75.65, 'Badebecken']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 13 ? 0.92 : n.length > 10 ? 1.0 : 1.15 }));
  s.labels = Lb.filter(l => l.text);
  // Titel (Nils 10.12.): erst beim Hook-Satz
  s.title = UD(t, 2.287, 2.45, 5.3, 5.6); s.titleK = U(t, 2.287, 2.6);
  // Abfrage: links Kanarienvogel, rechts Zwergkaninchen
  s.poll = t >= POLL_T && t < END_T ? 1 : 0;
  s.pollA = UD(t, 77.5, 77.65, 78.1, 78.25); s.pollB = UD(t, 78.38, 78.53, 79.1, 79.25); s.pollC = R(t, 79.3, 79.55);
  s.pollT = toNew(t) - toNew(POLL_T);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard && !s.poll ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
