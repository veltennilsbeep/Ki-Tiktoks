// Tier-Doku Rettungs-Reihe #2 – Kornnatter: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Schlange: Linien in LOKALEN Terrarium-Koordinaten (terra.js); Welt = lokal + TOFF. Kamera/Frettchen/Rennmäuse in Raum-Koordinaten.
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { RM, BT, AQ, HAM, S0 } from './tierheim.js';
import { TOFF, TER, TY, SOIL, FRZ, TRAY, CAVE_W, CAVE_C, MOULT, LAMP, BRANCH } from './terra.js';
import { SN, prepPath, lineOnPath, lineCoil, raise } from './snake.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen (Intro + Übergang in SCHNITT-Zeit, Rest in Roh-Zeit) ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Kornnatter“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch Kornnattern fressen Mäuse …“ (roh)
export const OUTRO_T = WRAW[196][1];         // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const ROLL = [WRAW[3][1], WRAW[9][1]];  // Trommelwirbel (roh)
export const NAME = 'KORNNATTER';
const GZ = (RM.z0 + RM.z1) / 2, GX = (RM.x0 + RM.x1) / 2;
// Rennmaus-Gehege steht seit Folge 1 oben auf dem Regal
export const rmY = t => RM.up + 0.037;
const W = (x, z) => [x + TOFF.x, z + TOFF.z];               // lokal -> Raum
const L = (x, z) => [x - TOFF.x, z - TOFF.z];               // Raum -> lokal

// ---------- Kornnatter ----------
const FLY = 0.0125;                                         // Mitte auf dem Boden
const TSY = TY + SOIL + 0.0125;                             // Mitte im Terrarium (auf der Erde)
const P = pts => prepPath(pts);
const breath = (Ln, tf, a = 0.0015) => Ln.map((p, i) => [p[0], p[1] + Math.sin(tf * 2.2 - i * 0.1) * a * (i > 10 ? 1 : 0), p[2]]);
const [s0x, s0z] = L(S0.x, S0.z);
const [wx, wz] = L(-1.8, 1.25);                             // Warteplatz vor dem Terrarium
// quer durchs Zimmer: vom Landeplatz zur linken Wand vorne
const P_ROOM = P([[s0x + 0.5, FLY, s0z + 0.35], [s0x + 0.15, FLY, s0z + 0.12], [s0x - 0.2, FLY, s0z - 0.05], ...[[0.0, 1.1], [-0.6, 1.3], [-1.1, 1.22], [-1.55, 1.2], [-1.8, 1.25]].map(([x, z]) => { const [a, b] = L(x, z); return [a, FLY, b]; })]);
const P_FRONT = P([[-2.45, TSY, -0.45], [-2.45, TSY, 0.3], [-2.38, TSY, 0.47], [-2.2, TSY, 0.48], [-2.06, TSY, 0.25], [-1.98, TSY, 0.02], [-1.93, TSY, -0.1]]);
const FL = P_FRONT.len;
const P_STONE = P([[-1.95, TSY, 0.35], [-2.0, TSY, 0.05], [-2.12, TSY, -0.2], [-2.22, TSY + 0.033, -0.33], [-2.3, TSY + 0.033, -0.38], [-2.38, TSY + 0.033, -0.4]]);
const caveDir = [Math.sin(0.35), Math.cos(0.35)];
const P_CAVE = P([[-1.97, TSY, -0.36], [-2.12, TSY, -0.56], [-2.42, TSY, -0.5], [CAVE_W.x - caveDir[0] * 0.14, TSY, CAVE_W.z - caveDir[1] * 0.14], [CAVE_W.x, TSY, CAVE_W.z], [CAVE_W.x + caveDir[0] * 0.16, TSY, CAVE_W.z + caveDir[1] * 0.16]]);
const P_REAR = P([[-2.3, TSY, -0.35], [-2.15, TSY, -0.05], [-2.0, TSY, 0.25], [-1.95, TSY, 0.42]]);
const BR0 = BRANCH[0], brY = TY + SOIL;
const P_CLIMB = P([[-2.0, TSY, -0.55], [-2.28, TSY, -0.56], [BR0[0][0] + 0.02, brY + 0.03, BR0[0][2] + 0.02], ...[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(u => [lerp(BR0[0][0], BR0[1][0], u), brY + lerp(BR0[0][1], BR0[1][1], u) + 0.03, lerp(BR0[0][2], BR0[1][2], u)])]);
const mY = TY + SOIL;
const P_MOULT = P([[-2.28, mY + 0.0125, -0.5], [-2.2, mY + 0.0125, -0.2], [-2.1, mY + 0.0125, 0.05], [MOULT.x - 0.03, mY + 0.06, MOULT.z - 0.12], [MOULT.x, mY + 0.11, MOULT.z - 0.02], [MOULT.x + 0.005, mY + 0.06, MOULT.z + 0.01], [MOULT.x + 0.01, mY + 0.02, MOULT.z + 0.04]]);
const P_FRESH = P([[-2.18, mY + 0.0125, 0.42], [-2.24, mY + 0.0125, 0.15], [-2.25, mY + 0.0125, -0.1], [-2.2, mY + 0.0125, -0.25], [-2.08, mY + 0.0125, -0.3], [-2.0, mY + 0.0125, -0.27]]);
const ang0 = Math.atan2(-0.6, -1.0);                         // Kopf Richtung Rennmäuse (hinten links)
// Wortzeiten (roh), damit die Abschnitte genau an den Wörtern hängen
const T = i => WRAW[i][1];
const SEG = [
  // Intro/Übergang: Liniendaten kommen von der Seite (snakeIntro); danach liegt sie eingerollt am Landeplatz
  [0, T(24), t => ({ line: breath(raise(lineCoil(s0x, 0, s0z, ang0 + 0.25 * Math.sin(toNew(t) * 0.6), { r0: 0.13, r1: 0.04, turns: 2.4 }), 0.06 + 0.04 * UD(t, T(19), T(20), T(23), T(24)), 0.14), toNew(t)), look: 0.25 * Math.sin(toNew(t) * 1.3), lift: 0.15 })],
  // „Also kommt sie ans andere Ende vom Zimmer“: schlängelt zur linken Wand vorne
  [T(24), T(36), t => ({ line: lineOnPath(P_ROOM, 1.0 + (P_ROOM.len - 1.05) * R(t, T(24) + 0.1, T(35) + 0.4), { amp: 0.03 }), look: 0.1 * Math.sin(toNew(t) * 1.5) })],
  // wartet vor dem Bauplatz, schaut zu
  [T(36), T(42), t => ({ line: breath(raise(lineCoil(wx, 0, wz, PI + 0.3 + 0.2 * Math.sin(toNew(t) * 0.5), { r0: 0.13, r1: 0.04, turns: 2.4 }), 0.07, 0.15), toNew(t)), look: 0.3 * Math.sin(toNew(t) * 0.9), lift: 0.2 })],
  // im fertigen Terrarium (Glastüren gleiten ein)
  [T(42), T(45), t => ({ line: breath(raise(lineCoil(-2.2, TY + SOIL, 0.1, 0.2, { r0: 0.12, r1: 0.04, turns: 2.6 }), 0.04, 0.12), toNew(t)), look: 0.3 * Math.sin(toNew(t) * 0.8), lift: 0.15 })],
  // Frettchen schnüffelt draußen: Schlange kommt nach vorne an die Scheibe, schaut runter
  [T(45), T(60), t => ({ line: raise(lineOnPath(P_FRONT, FL - 0.08 + 0.06 * U(t, T(45), T(52)), { amp: 0.024 }), 0.05 + 0.04 * R(t, T(49), T(51)), 0.2), look: 0.25 * Math.sin(toNew(t) * 1.4), lift: -0.15 * R(t, T(49), T(51)) + 0.05 })],
  // Schlangenhaus fertig
  [T(60), T(64), t => ({ line: breath(raise(lineCoil(-2.15, TY + SOIL, 0.05, 0.8, { r0: 0.12, r1: 0.04, turns: 2.6 }), 0.035, 0.12), toNew(t)), look: 0.25 * Math.sin(toNew(t) * 0.8), lift: 0.12 })],
  // kalt: eng eingerollt auf der kühlen Seite
  [T(64), T(85), t => ({ line: breath(lineCoil(-2.18, TY + SOIL, 0.22, 2.2, { r0: 0.11, r1: 0.04, turns: 2.8 }), toNew(t), 0.0008), look: 0.2 + 0.5 * R(t, T(76) + 0.4, T(79)), lift: -0.1 + 0.3 * R(t, T(76) + 0.4, T(79)), tongue: 0.4 })],
  // „Dort wird es warm“: kriecht auf den Wärmestein
  [T(85), T(100), t => ({ line: lineOnPath(P_STONE, 0.98 + 0.06 * U(t, T(85), T(99)), { amp: 0.03 }), lift: 0.1, look: 0.2 * Math.sin(toNew(t) * 0.8) })],
  // Futter: wartet vorne, richtet sich zur Tür auf, schnappt zu
  [T(100), T(132), t => { const up = R(t, T(121), T(125)), eat = R(t, T(126) + 0.2, T(127)); return { line: raise(lineOnPath(P_FRONT, FL - 0.03 + 0.02 * up, { amp: 0.02 }), 0.03 + 0.1 * up * (1 - eat * 0.6), 0.22), look: 0.15 * Math.sin(toNew(t) * 1.2) * (1 - up), lift: 0.1 + 0.15 * up, tongue: up > 0.3 && up < 0.95 ? 1 : 0.6 }; }],
  // „klettern gern“: richtet sich an der Rückwand auf
  [T(132), T(139), t => ({ line: raise(lineOnPath(P_REAR, 0.92 + 0.08 * U(t, T(132), T(139)), { amp: 0.024 }), 0.05 + 0.12 * R(t, T(133), T(135)), 0.4), lift: 0.2 * R(t, T(133), T(135)), look: 0.2 * Math.sin(toNew(t) * 1.4) })],
  // Äste wachsen: wartet
  [T(139), T(146) + 0.3, t => ({ line: breath(lineCoil(-2.02, TY + SOIL, 0.2, 1.7, { r0: 0.12, r1: 0.04, turns: 2.5 }), toNew(t)), look: 0.4 * Math.sin(toNew(t) * 0.7), lift: 0.25 })],
  // klettert den dicken Ast hinauf
  [T(146) + 0.3, T(151), t => ({ line: lineOnPath(P_CLIMB, 1.05 + 0.14 * U(t, T(146) + 0.3, T(151)), { amp: 0.012, ampHead: 0.3 }), look: 0.15 * Math.sin(toNew(t) * 1.3) })],
  // verstecken: schaut sich um, Höhlen ploppen
  [T(151), T(166), t => ({ line: breath(raise(lineCoil(-2.06, TY + SOIL, 0.36, 2.4, { r0: 0.11, r1: 0.04, turns: 2.6 }), 0.03, 0.12), toNew(t)), look: 0.5 * Math.sin(toNew(t) * 1.1), lift: 0.15 })],
  // Kopf schaut aus der warmen Höhle
  [T(166), T(170), t => ({ line: lineOnPath(P_CAVE, 1.06 + 0.03 * U(t, T(166), T(170)), { amp: 0.018 }), look: 0.25 * Math.sin(toNew(t) * 1.5), lift: 0.05 })],
  // Häutung: trübe Augen
  [T(170), T(185), t => ({ line: breath(lineCoil(-2.2, TY + SOIL, -0.25, 3.0, { r0: 0.12, r1: 0.04, turns: 2.5 }), toNew(t)), look: 0.3 * Math.sin(toNew(t) * 0.6), lift: 0.15, milk: 1, tongue: 0.5 })],
  // kriecht in die Box
  [T(185), T(190), t => ({ line: lineOnPath(P_MOULT, 0.72 + 0.28 * U(t, T(185), T(190)), { amp: 0.014, ampHead: 0 }), milk: 1, tongue: 0.3 })],
  // frisch gehäutet, alte Haut liegt daneben
  [T(190), 999, t => ({ line: raise(lineOnPath(P_FRESH, 0.85 + 0.08 * U(t, T(190), OUTRO_T), { amp: 0.02 }), 0.025, 0.15), look: 0.3 * Math.sin(toNew(t) * 1.4), lift: 0.12 })],
];
export const TPS = SEG.map(s => s[0]).filter(t => t > MAIN_T);
const cache = new Map();
export function snakeAt(t) {
  const k = Math.round(t * 1e5); if (cache.has(k)) return cache.get(k);
  const sg = SEG.find(s => t >= s[0] && t < s[1]) || SEG[SEG.length - 1];
  const r = { tf: toNew(t), tongue: 1, look: 0, lift: 0, milk: 0, show: 1, ...sg[1 + 1](t) };
  if (cache.size > 400) cache.clear(); cache.set(k, r); return r;
}
export function snakeWorld(t, f = 'h') {
  const s = snakeAt(t), Ln = s.line; let p;
  if (f === 'b') { const a = Ln[0], b = Ln[Math.round(SN.N * 0.35)]; p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.01, (a[2] + b[2]) / 2]; }
  else { const a = Ln[0], b = Ln[3]; p = [a[0] + (a[0] - b[0]) * 0.5, a[1] + 0.008, a[2] + (a[2] - b[2]) * 0.5]; }
  return [p[0] + TOFF.x, p[1], p[2] + TOFF.z];
}

// ---------- Frostmaus + Pinzette (lokal) ----------
const FRZC = [(FRZ.x0 + FRZ.x1) / 2, (FRZ.z0 + FRZ.z1) / 2];
export const BOWLW = [TRAY.x + 0.1, 0, TRAY.z - 0.02];
const tEat = T(126) + 0.25;
function mouthAt() { const Ln = snakeAt(tEat).line, a = Ln[0], b = Ln[4], d = Math.hypot(a[0] - b[0], a[2] - b[2]) || 1; return [a[0] + (a[0] - b[0]) / d * 0.06, a[1] + 0.01, a[2] + (a[2] - b[2]) / d * 0.06]; }
export function fmouseAt(t) {
  if (t < T(112) + 0.25 || t >= tEat) return null;
  const fr = [FRZC[0] - 0.05, 0.5, FRZC[1]], outP = [FRZ.x1 + 0.22, 0.52, FRZC[1] - 0.02], tray = [TRAY.x - 0.1, 0.032, TRAY.z + 0.02], bowl = [BOWLW[0], 0.05, BOWLW[2]];
  const gap = [TER.x1 + 0.03, TY + 0.2, -0.02], mouth = mouthAt();
  let p, rot = 0.3, frost = 1 - R(t, T(116), T(119) + 0.3);
  const a0 = T(112) + 0.25;
  if (t < a0 + 0.5) { const u = R(t, a0, a0 + 0.5); p = fr.map((v, i) => lerp(v, outP[i], u)); }
  else if (t < T(113)) { const u = R(t, a0 + 0.5, a0 + 1.0); p = outP.map((v, i) => lerp(v, tray[i], u)); p[1] += Math.sin(u * PI) * 0.06; }
  else if (t < T(121)) { const u = R(t, T(113), T(114)); p = tray.map((v, i) => lerp(v, bowl[i], u)); p[1] += Math.sin(u * PI) * 0.06 - 0.012 * R(t, T(114) - 0.05, T(114) + 0.2); rot = 0.3 + u * 1.2; }
  else { const lift = R(t, T(121), T(122)), mv = R(t, T(122), T(125)), inn = R(t, T(125), tEat - 0.05); const up = [bowl[0], bowl[1] + 0.25 * lift, bowl[2]];
    const g1 = up.map((v, i) => lerp(v, gap[i], mv)); p = g1.map((v, i) => lerp(v, mouth[i], inn)); rot = 1.5 + mv * 0.8; }
  return { p, rot, frost, hang: t >= T(121) };
}
export function tweezAt(t) {
  if (t < T(120) || t >= tEat + 0.5) return null;
  const m = fmouseAt(Math.min(t, tEat - 0.01)); const mp = m ? m.p : mouthAt();
  const down = R(t, T(120), T(121)); const away = R(t, tEat, tEat + 0.45);
  return { tip: [mp[0] + away * 0.25, mp[1] + 0.012 + (1 - down) * 0.2 + away * 0.1, mp[2]] };
}

// ---------- Frettchen (Raum-Koordinaten) ----------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const HIDE = (t, o = {}) => K(t, 0, -50, 0, { show: 0, ...o });
const FTY = 0.016;
const F = [
  // schläft in der unteren Hängematte (Folge 1: Schlafecke)
  K(0, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1 }), K(T(45) - 0.01, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.25, curl: 1, sleep: 1 }),
  // „neugierig, schnüffelt überall“: läuft zum Terrarium, richtet sich am Unterschrank auf
  K(T(45), -1.5, 0, 1.22, { tp: true, rot: -2.0, walk: 1, sniff: 1 }), K(T(48), -1.86, 0, 1.42, { rot: -PI / 2 - 0.15, walk: 1, sniff: 1 }),
  K(T(49), -1.95, 0, 1.45, { rot: -PI / 2, rear: 1, lookUp: 0.7, sniff: 1 }), K(T(53) - 0.01, -1.95, 0, 1.5, { rot: -PI / 2 + 0.1, rear: 1, lookUp: 0.9, sniff: 1 }),
  // Schloss: sitzt davor, schaut hoch
  K(T(53), -1.82, 0, 1.55, { tp: true, rot: -PI / 2 - 0.2, lookUp: 0.7, sit: 1 }), K(T(60) - 0.01, -1.82, 0, 1.55, { rot: -PI / 2 - 0.1, lookUp: 0.8, sit: 1, sad: 0.3 }),
  // danach zurück in die Schlafecke
  K(T(60), HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { tp: true, rot: 0.2, curl: 1, sleep: 1 }), K(OUTRO_T - 0.01, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.25, curl: 1, sleep: 1 }),
  HIDE(OUTRO_T, { tp: true }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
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

// ---------- Rennmäuse (im Gehege oben auf dem Regal) ----------
const G1 = [
  K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(T(19), -0.25, 0, 0.05, { rot: 0.6, look: 0.2 }),
  K(T(20), -0.25, 0, 0.05, { rot: 0.0, rear: 1, look: 0.0 }), K(T(24), -0.3, 0, 0.08, { rot: 0.0, rear: 1, lookUp: 0.1 }),
  K(T(24) + 0.05, -0.2, 0, 0.0, { tp: true, rot: 0.3, sniff: 1 }), K(T(100), -0.1, 0, 0.02, { rot: 0.8 }),
  K(T(100) + 0.01, 0.02, 0, 0.06, { tp: true, rot: 0.4, rear: 0.7, chew: 1 }), K(T(106), 0.02, 0, 0.06, { rot: 0.45, rear: 0.7, chew: 1 }),
  K(T(106) + 0.01, 0.0, 0, 0.1, { tp: true, rot: 0.2, groom: 1, rear: 0.8 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 }),
];
const G2 = [
  K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(T(19), 0.25, 0, -0.05, { rot: -0.4 }),
  K(T(20), 0.2, 0, 0.02, { rot: 0.2, rear: 1 }), K(T(24), 0.2, 0, 0.02, { rot: 0.1, rear: 1 }),
  K(T(24) + 0.05, 0.3, 0, -0.05, { tp: true, rot: -0.4, sniff: 1 }), K(T(100), 0.3, 0, -0.05, { rot: -0.5 }),
  K(T(100) + 0.01, 0.14, 0, 0.1, { tp: true, rot: -0.3, chew: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 }),
];
export const g1At = t => animAt(G1, t, 0.5), g2At = t => animAt(G2, t, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'h'/'b' Schlange (Kopf/Körper), 'f'/'fh' Frettchen, 'g' Rennmäuse, 'd' Bartagame, oder [x,y,z] (Raum)
const RMIN = (x, dy) => ['RMIN', x, dy];
const BTZ = (BT.z0 + BT.z1) / 2;
const TC = [-2.61, 0.0, 1.47];                               // Terrarium-Mitte (Raum)
const tw = (x, y, z) => { const [a, b] = W(x, z); return [a, y, b]; };   // lokal -> Raum mit Höhe
const INR = (x, y, z) => [x, y, z];                          // Kamera im Terrarium (Raum-Koordinaten, x -2.94 … -2.28)
const MAIN = [
  [MAIN_T, 'h', [0.8, 0.3, 1.6], 46], [T(17), 'h', [0.0, 0.42, 1.65], 46],
  [T(19), 'g', RMIN(-0.4, 0.16), 56], [T(21), 'g', RMIN(0.35, 0.13), 50],
  [T(24), 'h', [0.9, 0.75, 2.25], 54], [T(30), 'h', [-0.3, 0.6, 2.35], 52],
  [T(33), [-2.0, 0.12, 1.4], [-0.6, 0.7, 0.45], 52], [T(35), 'h', [-1.0, 0.45, 0.65], 50],
  [T(36), [TC[0], 0.35, TC[2]], [-1.0, 0.9, 2.0], 54], [T(38), [TC[0] + 0.2, 0.4, TC[2]], [-1.4, 0.55, 1.0], 52],
  [T(39), [TC[0], 0.95, TC[2]], [-0.75, 1.35, 1.65], 54], [T(41), [TC[0], 1.0, TC[2]], [-1.2, 1.2, 0.9], 52],
  [T(42), [-2.27, 0.95, TC[2]], [-1.25, 1.05, 1.3], 52], [T(44), 'h', [-1.5, 0.95, 2.05], 48],
  [T(45), 'f', [-0.6, 0.55, 0.35], 50], [T(47), 'fh', [-1.35, 0.55, 0.95], 46],
  [T(51), [-2.0, 0.45, 1.45], INR(-2.86, 0.98, 1.25), 58], [T(52), 'h', [-1.45, 0.75, 1.95], 46],
  [T(53), [-2.25, 0.73, TC[2]], [-1.55, 0.85, 1.7], 42], [T(57), [-2.25, 0.8, TC[2]], [-1.7, 1.0, 1.15], 46],
  [T(60), [TC[0], 0.85, TC[2]], [-0.45, 1.5, 0.45], 56],
  [T(64), 'h', INR(-2.33, 1.02, 1.98), 54], [T(68), 'b', INR(-2.33, 0.98, 1.0), 54],
  [T(72), tw(LAMP.x, 1.25, LAMP.z), INR(-2.33, 0.92, 1.95), 56], [T(77), tw(LAMP.x, 1.2, LAMP.z), [-1.55, 1.3, 1.35], 50],
  [T(80), 'd', [0.8, 1.0, -0.6], 50], [T(83), 'd', [1.25, 1.25, -1.05], 50],
  [T(85), 'b', INR(-2.33, 1.02, 1.85), 54], [T(89), [-2.85, 0.75, 1.95], INR(-2.33, 1.0, 1.0), 56],
  [T(96), [TC[0], 0.95, TC[2]], [-1.05, 1.15, 1.0], 50],
  [T(100), 'g', RMIN(-0.2, 0.12), 52], [T(103), 'h', INR(-2.85, 1.02, 1.95), 50],
  [T(106), tw((FRZ.x0 + FRZ.x1) / 2, 0.45, (FRZ.z0 + FRZ.z1) / 2), [-1.35, 0.95, 1.85], 52], [T(110), tw((FRZ.x0 + FRZ.x1) / 2, 0.5, (FRZ.z0 + FRZ.z1) / 2), [-1.75, 0.75, 2.2], 54],
  [T(113), tw(BOWLW[0], 0.05, BOWLW[2]), [-1.4, 0.5, 1.95], 46], [T(117), tw(BOWLW[0], 0.05, BOWLW[2]), [-1.62, 0.3, 2.02], 40],
  [T(120), 'h', INR(-2.33, 0.88, 1.05), 50], [T(125), 'h', [-1.55, 0.9, 1.3], 46],
  [T(128), [-2.35, 0.45, 2.05], [-0.85, 1.2, 1.25], 58],
  [T(132), 'h', INR(-2.85, 1.0, 1.0), 56],
  [T(136), tw(-2.4, 1.0, -0.1), INR(-2.33, 1.05, 2.0), 60], [T(140), [TC[0], 1.0, TC[2]], [-1.5, 1.2, 1.0], 54], [T(143), tw(-2.35, 1.35, -0.1), INR(-2.33, 1.25, 1.95), 58],
  [T(147), 'h', INR(-2.33, 1.0, 1.1), 52],
  [T(151), 'h', INR(-2.55, 0.95, 1.0), 50],
  [T(156), tw(CAVE_W.x, 0.75, CAVE_W.z), INR(-2.33, 0.95, 1.95), 52], [T(161), tw(CAVE_W.x, 0.72, CAVE_W.z), INR(-2.35, 0.85, 1.72), 46], [T(163), tw(CAVE_C.x, 0.72, CAVE_C.z), INR(-2.33, 0.88, 1.15), 48],
  [T(166), 'h', INR(-2.35, 0.82, 1.62), 44],
  [T(170), 'h', INR(-2.33, 0.88, 1.9), 44], [T(174), 'h', INR(-2.36, 0.86, 1.72), 40],
  [T(177), tw(MOULT.x, 0.75, MOULT.z), [-1.6, 1.0, 1.6], 46], [T(182), tw(MOULT.x, 0.72, MOULT.z), INR(-2.33, 1.2, 1.55), 50],
  [T(185), tw(MOULT.x, 0.75, MOULT.z), [-1.7, 0.9, 1.45], 46], [T(189), tw(-2.3, 0.72, 0.5), INR(-2.33, 0.95, 1.2), 48],
  [T(192), [TC[0], 0.85, TC[2]], [-0.8, 1.2, 1.1], 54],
];
export const SHOTS = [];
export const HARD = [...new Set([MAIN_T, ...TPS, ...F.filter(k => k.tp && k.t > MAIN_T).map(k => k.t), OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'h' || f === 'b') return snakeWorld(t, f);
  if (f === 'f' || f === 'fh') { const a = ferAt(t); return f === 'fh' ? headPos(a) : [a.x, a.y + 0.05 + (a.rear || 0) * 0.08, a.z]; }
  if (f === 'g') { const a = g1At(t), b = g2At(t); return [GX + (a.x + b.x) / 2, rmY(t) + 0.014 + RM.fill + 0.04, GZ + (a.z + b.z) / 2]; }
  if (f === 'd') return [BT.x1 - 0.35, BT.cab + 0.2, BTZ - 0.05];
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k }); }
const inTer = p => p[0] < -2.27 && p[0] > -2.95 && p[2] > 0.86 && p[2] < 2.08 && p[1] > 0.66 && p[1] < 1.38;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base;
  if (s.pos0[0] === 'RMIN') base = [GX + s.pos0[1] + (s.k % 2 ? 0.06 : 0), rmY(t) + 0.014 + RM.fill + s.pos0[2], RM.z1 - 0.03];
  else { const f0 = focusPos(s.focus, s.t0 + 0.001), off = s.k % 2 && !inTer(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  const dist = Math.hypot(...base.map((q, i) => q - ft[i])); const inR = s.pos0[0] === 'RMIN', inT = inTer(base);
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (inR || inT ? 0.15 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (inT ? 0.3 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (inT ? 0.3 : 1) + side * d0[0] / Ld * sc * u];
  if (inT) pos = [Math.min(-2.29, Math.max(-2.93, pos[0])), Math.min(1.36, Math.max(0.7, pos[1])), Math.min(2.06, Math.max(0.88, pos[2]))];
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
  // Bewohner aus Folge 1: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = rmY(t); s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  // Schlangenhaus
  const a = T(38), b = T(41), c = T(43);
  s.cabB = R(t, a, a + 0.2); s.cabS = [R(t, a + 0.15, a + 0.4), R(t, a + 0.23, a + 0.48)]; s.cabBk = R(t, a + 0.25, a + 0.47); s.cabT = R(t, a + 0.43, a + 0.63); s.cabD = [R(t, a + 0.6, a + 0.8), R(t, a + 0.7, a + 0.9)];
  s.tF = R(t, b - 0.05, b + 0.13); s.tBk = R(t, b + 0.07, b + 0.37); s.tS = [R(t, b + 0.2, b + 0.5), R(t, b + 0.27, b + 0.57)]; s.tT = R(t, b + 0.55, b + 0.85); s.tFr = R(t, b + 0.8, b + 1.0); s.soil = SOIL * R(t, b + 0.3, b + 0.9);
  s.gl = [R(t, c, c + 0.45), R(t, c + 0.2, c + 0.65)]; s.slock = R(t, T(56), T(56) + 0.25);
  // Futter: Tür gleitet kurz auf
  if (t >= T(122) && t < tEat + 0.6) s.gl[1] = 1 - 0.35 * UD(t, T(122), T(123), tEat + 0.1, tEat + 0.5);
  // Wärme
  s.cold = t >= T(64) && t < T(79) + 0.4 ? 1 - R(t, T(78), T(79) + 0.4) : 0;
  s.lamp = R(t, T(76), T(76) + 0.4); s.bulb = R(t, T(78), T(78) + 0.4); s.therm = [R(t, T(88), T(88) + 0.2), R(t, T(95), T(95) + 0.2)];
  // Futterstation
  s.frz = R(t, T(108), T(108) + 0.3); s.tray = R(t, T(109), T(109) + 0.25); s.bowl = R(t, T(109) + 0.2, T(109) + 0.45);
  s.frzDoor = UD(t, T(112) - 0.1, T(112) + 0.25, T(113) - 0.2, T(113) + 0.15); s.mistT = t >= T(112) && t < T(113) + 0.2 ? U(t, T(112), T(113) + 0.2) : -1;
  s.fm = fmouseAt(t); s.tw = tweezAt(t); s.steamK = UD(t, T(114) - 0.2, T(114) + 0.2, T(127), T(128));
  // Kletterwald
  s.br = [R(t, T(139), T(139) + 0.5), R(t, T(140), T(140) + 0.5), R(t, T(142), T(142) + 0.5), R(t, T(143), T(143) + 0.55)];
  s.vine = u => R(t, T(144) + u * 0.5, T(144) + 0.15 + u * 0.5); s.plants = [0, 1, 2, 3].map(k => R(t, T(145) + k * 0.12, T(145) + 0.22 + k * 0.12));
  // Verstecke
  s.caveW = [R(t, T(160), T(160) + 0.25), R(t, T(160) + 0.13, T(160) + 0.38), R(t, T(160) + 0.37, T(160) + 0.63)]; s.caveC = R(t, T(165) - 0.1, T(165) + 0.2);
  // Häutungsbox
  s.mo = R(t, T(180), T(180) + 0.3); s.moss = R(t, T(182), T(183) + 0.2); s.moLid = R(t, T(184), T(184) + 0.25); s.shed = t >= T(190) ? 1 : 0;
  s.bath = 0; s.bathW = 0;
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t);
  const bt = t > T(80) && t < T(85);
  s.drag = { bob: bt ? 1 : 0.15, lookUp: bt ? 0.5 : 0, puff: bt ? 0.5 : 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', Fp = [540, 640];
  lab(T(17), T(19), { text: 'Mäusejäger', screen: Fp, color: RED, scale: 1.2 });
  lab(T(38), T(39), { text: 'Unterschrank', screen: Fp, scale: 1.1 }); lab(T(41), T(42), { text: 'Holzwände', screen: Fp, color: ORA, scale: 1.15 }); lab(T(43), T(45), { text: '2 Glastüren', screen: Fp, color: BLUE, scale: 1.15 });
  lab(T(49), T(52) + 0.3, { text: 'neugierig', screen: Fp, color: RED, scale: 1.3 });
  lab(T(56), T(60), { text: 'Schloss', screen: Fp, color: '#ffd23a', scale: 1.35 });
  lab(T(68), T(72), { text: 'kalt', screen: Fp, color: BLUE, scale: 1.5 });
  lab(T(76), T(80), { text: 'Wärmelampe', screen: Fp, color: ORA, scale: 1.15 });
  lab(T(81), T(85), { text: 'wie bei der', sub: 'Bartagame', screen: Fp, color: ORA, scale: 1.1 });
  lab(T(88), T(89) + 0.2, { text: 'warm', sub: '30 °C', screen: Fp, color: RED, scale: 1.35 }); lab(T(92), T(96), { text: 'kühl', sub: '24 °C', screen: Fp, color: BLUE, scale: 1.35 });
  lab(T(103), T(106), { text: 'kein Futter', screen: Fp, color: RED, scale: 1.2 });
  lab(T(109), T(113), { text: 'Frostfutter', sub: '−18 °C', screen: Fp, color: BLUE, scale: 1.2 });
  lab(T(117), T(120), { text: 'warmes Wasser', screen: Fp, color: ORA, scale: 1.1 });
  lab(T(126), T(128), { text: 'Pinzette', screen: Fp, scale: 1.3 });
  lab(T(134), T(136), { text: 'klettert', screen: Fp, color: GRN, scale: 1.3 });
  lab(T(139), T(143), { text: 'Äste', screen: Fp, color: ORA, scale: 1.4 }); lab(T(143), T(147), { text: 'bis unter', sub: 'den Deckel', screen: Fp, color: ORA, scale: 1.1 });
  lab(T(159), T(161), { text: '2 Höhlen', screen: Fp, scale: 1.3 }); lab(T(162), T(163), { text: 'warm', screen: Fp, color: RED, scale: 1.4 }); lab(T(165), T(166), { text: 'kühl', screen: Fp, color: BLUE, scale: 1.4 });
  lab(T(173), T(177), { text: 'Häutung', sub: 'alle paar Wochen', screen: Fp, color: BLUE, scale: 1.2 });
  lab(T(182), T(185), { text: 'feuchtes Moos', screen: Fp, color: GRN, scale: 1.1 });
  lab(T(189), T(192), { text: 'alte Haut', screen: Fp, scale: 1.2 });
  [[T(60), T(64), 'Schlangenhaus'], [T(96), T(100), 'Wärmegefälle'], [T(128), T(132), 'Futterstation'], [T(147), T(151), 'Kletterwald'], [T(166), T(170), 'Verstecke'], [T(192), OUTRO_T, 'Häutungsbox']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 11 ? 0.95 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
