// Tier-Doku Rettungs-Reihe #6 – Schildkröte: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Kornnatter liegt im Terrarium, Kanarienvogel in der Voliere, Kaninchen im Gehege,
// Degu im fertigen Glasgehege (Laufrad). Neu: Schildkrötentisch (tisch.js) + Winterstarre-Kühlschrank.
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { HAM, S0, RM } from './tierheim.js';
import { TOFF, TY, SOIL } from './terra.js';
import { lineCoil, raise } from './snake.js';
import { V, brAt, brYaw } from './voliere.js';
import { KG, COOL } from './gehege.js';
import { DG, WHEEL } from './glas.js';
import { TB, SUN, LAMP, FOOD, WAT, CAVE, EARTH, FR } from './tisch.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Schildkröte“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch das Frettchen beißt …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'SCHILDKRÖTE';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
const FY = KG.fy;
const SY = TB.sy;                            // Oberkante Einstreu im Tisch
export const DUSK = [T(83), T(103)];         // Abend (Lampe vs. Kanarienvogel)

// ---------- Schildkrötentisch: Bau-Fortschritt ----------
export function tischAt(t) {
  const out = t >= OUTRO_T, v = x => out ? 1 : x;
  return {
    legs: v(R(t, T(28), T(33) + 0.1)), box: v(R(t, T(33), T(35) + 0.2)), sub: v(R(t, T(35) + 0.1, T(36) + 0.3)),
    glass: v(R(t, T(37) - 0.05, T(38) + 0.1)), lid: v(R(t, T(39), T(40) + 0.35)), lidOpen: 0, lock: v(R(t, T(41) - 0.25, T(41))),
    lamp: v(R(t, T(66), T(69) + 0.1)), lampOn: out ? 1 : (t < T(101) ? R(t, T(70), T(71) + 0.1) : 1 - R(t, T(101) + 0.05, TE(102))), stone: v(R(t, T(76), T(78))),
    timer: v(R(t, T(95) + 0.1, T(96) + 0.2)), timerT: out ? 0 : R(t, T(97), T(101) + 0.05) * 0.5,
    food: v(R(t, T(118), T(119) + 0.15)), leaves: v(R(t, T(117) - 0.1, T(118) + 0.2)), sepia: v(R(t, T(122) - 0.05, T(122) + 0.3)),
    water: v(R(t, T(141), T(142) + 0.1)), waterFill: v(R(t, T(142), T(143) + 0.15)), ramp: v(R(t, T(142) + 0.15, T(142) + 0.45)),
    earth: v(R(t, T(156) + 0.1, T(160) + 0.1)), cave: v(R(t, T(163), T(165))),
    fridge: v(R(t, T(186) - 0.1, T(188) + 0.1)), fridgeOpen: out ? 0 : UD(t, T(188) + 0.1, T(189) + 0.1, 1e3, 1e3 + 1), frBox: v(R(t, T(189) + 0.05, T(190))),
  };
}

// ---------- Kornnatter (Terrarium, lokale Koordinaten in O.terra) ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t);
  return { line: raise(coilS(t), 0.035, 0.12), look: 0.25 * Math.sin(tf * 0.8), lift: 0.12, tongue: 0.6, tf, show: 1, milk: 0, sniff: 0 }; }

// ---------- Keys ----------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const HIDEK = (t, o = {}) => K(t, 0, -50, 0, { show: 0, ...o });
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
function animAt(A, t, NUM, DEF, seed = 0) {
  let i = A.findIndex(k => k.t > t); if (i < 0) i = A.length;
  const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), seed };
  let x, y, z, rot;
  if (i >= A.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = a.y; z = a.z; rot = a.rot || 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu) + (b.arc || 0) * Math.sin(PI * su); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}

// ---------- Schildkröte ----------
const TN = ['walk', 'retract', 'startle', 'out', 'eat', 'leaf', 'drink', 'bask', 'dig', 'sink', 'sleep', 'squint', 'look', 'lookUp', 'pitch', 'show'];
const TD = { show: 1 };
// Erd-Ecke: Höhe der Erde an einer Stelle (gleiche Formel wie tisch.js), für die Schildkröte auf der Erde
function earthH(x, z) { const ew = EARTH.x1 - EARTH.x0, ed = (TB.z1 - TB.z0) - 2 * TB.t - 0.01, lx = x - (EARTH.x0 + EARTH.x1) / 2, lz = z - TB.cz;
  const ux = Math.min(1, Math.abs(lx + ew * 0.1) / (ew * 0.62)), uz = Math.abs(lz) / (ed / 2), q = Math.max(0, 1 - Math.pow(Math.max(ux, uz), 2.2)); return 0.055 * q * q * (3 - 2 * q); }
const EP = { x: -0.77, z: -0.98 }; const EY = SY - 0.004 + earthH(EP.x, EP.z);
const SUNY = SY + 0.014;                                   // auf dem Sonnenstein
const FLOOR = { x: -0.3, z: -0.42 };                       // vor dem Tisch auf dem Boden (während des Baus)
const FRB = { x: FR.x, y: 0.075 + 0.005 + 0.15, z: FR.z - 0.01 };   // Erdbox im Kühlschrank (Oberkante)
const TA = [
  K(0, S0.x, 0, S0.z, { rot: 0.3 }),
  // Frettchen kommt: sie läuft los, dann zieht sie sich in den Panzer zurück
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: 0.55, walk: 1, out: 0.3 }), K(T(18), S0.x + 0.05, 0, S0.z + 0.035, { rot: 0.6, walk: 1, out: 0.3 }),
  K(T(18) + 0.25, S0.x + 0.05, 0, S0.z + 0.035, { rot: 0.6, startle: 1, retract: 1 }), K(T(27) - 0.01, S0.x + 0.05, 0, S0.z + 0.035, { rot: 0.6, retract: 1, startle: 0.2 }),
  // Tisch wird gebaut: sitzt davor auf dem Boden und schaut hoch
  K(T(27), FLOOR.x, 0, FLOOR.z, { tp: true, rot: PI - 0.3, out: 0.6, lookUp: 0.3 }), K(T(33), FLOOR.x - 0.02, 0, FLOOR.z - 0.04, { rot: PI - 0.2, walk: 1, out: 0.6, lookUp: 0.4 }),
  K(T(35), FLOOR.x - 0.03, 0, FLOOR.z - 0.07, { rot: PI - 0.15, out: 0.8, lookUp: 0.7 }), K(T(41) - 0.01, FLOOR.x - 0.03, 0, FLOOR.z - 0.07, { rot: PI - 0.1, out: 0.8, lookUp: 0.8 }),
  // „Schildkrötentisch“: läuft vorne im Tisch entlang
  K(T(41), TB.x0 + 0.34, SY, TB.z1 + -0.13, { tp: true, rot: PI / 2, walk: 1 }), K(T(45) - 0.01, TB.x0 + 0.62, SY, TB.z1 - 0.13, { rot: PI / 2, walk: 1 }),
  // kalt: träge, Augen halb zu, Kopf halb drin
  K(T(45), -0.25, SY, -1.08, { tp: true, rot: 1.1, squint: 0.8, retract: 0.25 }), K(T(53), -0.25, SY, -1.08, { rot: 1.05, squint: 0.9, retract: 0.35 }),
  K(T(57), -0.245, SY, -1.078, { rot: 1.07, squint: 1, retract: 0.45 }), K(T(63) - 0.01, -0.245, SY, -1.078, { rot: 1.05, squint: 1, retract: 0.45 }),
  // Lampe kommt: schaut hoch ins Licht
  K(T(63), -0.2, SY, -0.95, { tp: true, rot: 2.3, squint: 0.6, retract: 0.2 }), K(T(71), -0.2, SY, -0.95, { rot: 2.3, out: 0.7, lookUp: 0.7 }),
  K(T(74), -0.18, SY, -0.97, { rot: 2.3, walk: 1, out: 0.6, lookUp: 0.3 }), K(T(79) - 0.01, -0.13, SY, -1.01, { rot: 2.3, walk: 1, out: 0.6 }),
  // Sonneninsel: liegt auf dem Stein und sonnt sich
  K(T(79), SUN.x, SUNY, SUN.z, { tp: true, rot: 0.55, bask: 1 }), K(T(101) + 0.1, SUN.x, SUNY, SUN.z, { rot: 0.5, bask: 1 }),
  K(TE(102), SUN.x, SUNY, SUN.z, { rot: 0.5, bask: 0.3, sleep: 1, retract: 0.3 }),
  // Kaninchen bekommt Obst: schaut von vorne im Tisch hinüber
  K(T(103), -0.55, SY, -0.99, { tp: true, rot: 0.15, out: 1, look: 0.2 }), K(T(110), -0.55, SY, -0.99, { rot: 0.1, out: 1, look: -0.2 }),
  K(T(112), -0.55, SY, -0.99, { rot: 0.1, out: 0.6, squint: 0.5, retract: 0.15 }), K(T(114) - 0.01, -0.55, SY, -0.99, { rot: 0.1, out: 0.5, squint: 0.5, retract: 0.2 }),
  // Futterecke: schaut zu, dann frisst sie Kräuter
  K(T(114), FOOD.x - 0.19, SY, FOOD.z + 0.02, { tp: true, rot: PI / 2, out: 0.8, lookUp: 0.2 }), K(T(119) + 0.2, FOOD.x - 0.19, SY, FOOD.z + 0.02, { rot: PI / 2, out: 0.9 }),
  K(T(119) + 0.45, FOOD.x - 0.19, SY, FOOD.z + 0.02, { rot: PI / 2, eat: 1, leaf: 1, out: 0.9 }), K(T(130) - 0.01, FOOD.x - 0.19, SY, FOOD.z + 0.02, { rot: PI / 2 + 0.05, eat: 1, leaf: 1, out: 0.9 }),
  // sucht Wasser: läuft, schaut umher
  K(T(130), 0.05, SY, -0.92, { tp: true, rot: -2.4, walk: 1, out: 0.7 }), K(T(134), -0.03, SY, -1.0, { rot: -2.3, walk: 1, out: 0.7, look: 0.3 }),
  K(T(134) + 0.01, -0.03, SY, -1.0, { rot: -2.3, out: 0.8, look: 0.4 }), K(T(138) - 0.01, -0.03, SY, -1.0, { rot: -2.2, out: 0.8, look: -0.4 }),
  // Wasserschale kommt: sitzt daneben, dann steigt sie hinein und trinkt
  K(T(138), WAT.x + 0.25, SY, WAT.z + 0.02, { tp: true, rot: -PI / 2, out: 0.9 }), K(T(143) - 0.01, WAT.x + 0.25, SY, WAT.z + 0.02, { rot: -PI / 2, out: 0.9, lookUp: -0.1 }),
  K(T(143), WAT.x + 0.01, SY - 0.004, WAT.z, { tp: true, rot: -PI / 2 + 0.2, drink: 1 }), K(T(146) - 0.01, WAT.x + 0.01, SY - 0.004, WAT.z, { rot: -PI / 2 + 0.25, drink: 1 }),
  // will sich eingraben: scharrt im harten Boden
  K(T(146), -0.6, SY, -1.04, { tp: true, rot: 1.2, dig: 1 }), K(T(153) - 0.01, -0.6, SY, -1.04, { rot: 1.15, dig: 1 }),
  // Erde + Höhle kommen: schaut zu
  K(T(153), SUN.x, SUNY, SUN.z, { tp: true, rot: -PI / 2 + 0.2, out: 0.8 }), K(T(166) - 0.01, SUN.x, SUNY, SUN.z, { rot: -PI / 2 + 0.1, out: 0.8, look: 0.2 }),
  // Schlafhöhle: gräbt sich vor der Höhle ein
  K(T(166), EP.x, EY, EP.z, { tp: true, rot: PI - 0.2, dig: 1 }), K(T(167) + 0.2, EP.x, EY, EP.z, { rot: PI - 0.2, dig: 1, sink: 0.4 }),
  K(T(169), EP.x, EY, EP.z, { rot: PI - 0.2, sink: 1, sleep: 1, retract: 0.5 }), K(T(170) - 0.01, EP.x, EY, EP.z, { rot: PI - 0.2, sink: 1, sleep: 1, retract: 0.5 }),
  // Winter: müde, zu warm
  K(T(170), EP.x, EY, EP.z, { tp: true, rot: 1.0, squint: 0.9, retract: 0.2, sink: 0.3 }), K(T(183) - 0.01, EP.x, EY, EP.z, { rot: 0.95, squint: 1, retract: 0.3, sink: 0.3 }),
  K(T(183), EP.x, EY, EP.z, { rot: 0.95, squint: 1, retract: 0.3, sink: 0.3 }), K(T(190) - 0.01, EP.x, EY, EP.z, { rot: 0.95, sleep: 1, retract: 0.4, sink: 0.3 }),
  // im Kühlschrank: schläft in der Erdbox
  K(T(190), FRB.x, FRB.y, FRB.z, { tp: true, rot: 0.25, sleep: 1, retract: 0.6 }), K(OUTRO_T, FRB.x, FRB.y, FRB.z, { rot: 0.25, sleep: 1, retract: 0.6 }),
];
export const turtAt = t => { const c = animAt(TA, t, TN, TD, 0.4); c.show = t >= OUTRO_T ? 0 : 1; return c; };
export function turtHead(c) { const f = 0.125 * (1 - (c.retract || 0) * 0.55) + (c.out || 0) * 0.02; return [c.x + Math.sin(c.rot) * f, c.y + 0.04 - (c.sink || 0) * 0.04, c.z + Math.cos(c.rot) * f]; }
const inTBx = p => p[0] > TB.x0 && p[0] < TB.x1 && p[2] > TB.z0 && p[2] < TB.z1;

// ---------- Degu (fertig: rennt im Laufrad) ----------
export const degAt = t => ({ x: WHEEL.x - 0.01, y: DG.fy + DG.soil + 0.035 + 0.004, z: WHEEL.z, rot: PI, run: 1, tf: toNew(t), seed: 0.7, show: t < OUTRO_T ? 1 : 0, soil: 1, wheel: 1, sniff: 0.6 });

// ---------- Zwergkaninchen (Gehege) ----------
const RN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint', 'carrot', 'apple'];
const RD = { show: 1, sniff: 0.6 };
const MX = -PI / 2, PX = PI / 2;
export const RB = { x: -0.78, z: 0.62 };
const RA = [
  K(0, COOL.x + 0.07, FY + COOL.t + 0.002, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.6 }),
  K(T(103), RB.x, FY, RB.z, { tp: true, rot: PX - 0.25, chew: 1, apple: 1 }), K(T(114) - 0.01, RB.x, FY, RB.z, { rot: PX - 0.15, chew: 1, apple: 1 }),
  K(T(114), COOL.x + 0.07, FY + COOL.t + 0.002, COOL.z + 0.01, { tp: true, rot: MX - 0.3, flat: 1, squint: 0.6, apple: 0 }), K(OUTRO_T, COOL.x + 0.07, FY + COOL.t + 0.002, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.8 }),
];
export const kanAt = t => animAt(RA, t, RN, RD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07, c.z + Math.cos(c.rot) * f]; }

// ---------- Kanarienvogel (sitzt auf dem Ast) ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }),
  BRK(T(83), 1, 0.5, { look: -0.5, tiltH: 0.2 }), BRK(T(88), 1, 0.5, { look: -0.7, tiltH: -0.2, puff: 0.2 }), BRK(T(91), 1, 0.5, { look: -0.6, shake: 0.4, puff: 0.3 }),
  BRK(T(101) + 0.1, 1, 0.5, { look: -0.5, puff: 0.3 }), BRK(TE(102), 1, 0.5, { sleep: 1, puff: 0.8 }), BRK(T(103) - 0.01, 1, 0.5, { sleep: 1, puff: 0.8 }),
  BRK(T(103), 1, 0.5, { tp: true, look: 0.2 }), BRK(OUTRO_T, 1, 0.5, { look: 0.2, puff: 0.3 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: kommt am Anfang zur Schildkröte, danach schläft es in der Hängematte ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HM = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
const F = [HM(0), HM(T(15) - 0.01),
  K(T(15), S0.x + 0.78, 0, S0.z - 0.06, { tp: true, rot: -PI / 2 - 0.08, walk: 1, sniff: 1 }), K(T(18), S0.x + 0.36, 0, S0.z + 0.0, { rot: -PI / 2, walk: 1, sniff: 1 }),
  K(T(18) + 0.3, S0.x + 0.33, 0, S0.z + 0.01, { rot: -PI / 2, sniff: 1, rear: 0.25, chew: 1 }), K(T(24), S0.x + 0.33, 0, S0.z + 0.01, { rot: -PI / 2 + 0.1, sniff: 1, chew: 1, headX: 0.3 }),
  K(T(27) - 0.01, S0.x + 0.34, 0, S0.z + 0.01, { rot: -PI / 2 + 0.15, sniff: 1, chew: 0.5, headX: -0.3 }),
  HM(T(27), { tp: true }), HM(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 't'/'th' Schildkröte (Körper/Kopf), 'k'/'kh' Kaninchen, 'ch' Kanarienvogel, 'fh' Frettchenkopf, oder [x,y,z]
const REL = (dx, dy, dz) => ['REL', dx, dy, dz];
const FACE = (d, h, ang = 0) => ['FACE', d, h, ang];        // vor dem Gesicht der Schildkröte
const TBC = [TB.cx, 0.55, TB.cz];                             // Tischmitte
const IN = (x, z, y = 0.68) => [x, y, z];                     // Kamera im Tisch (unter dem Deckel)
const LOCK = [TB.cx, TB.top - 0.04, TB.z1 + 0.012], TIMER = [TB.x1 - 0.16, TB.leg - 0.04, TB.z1 + 0.03];
const FRC = [FR.x, 0.42, FR.z], BOX = [FRB.x, FRB.y + 0.03, FRB.z];
const MAIN = [
  // Frettchen
  [MAIN_T, [S0.x + 0.22, 0.08, S0.z], [S0.x + 0.05, 0.3, S0.z + 0.72], 46], [T(17), 'fh', [S0.x + 0.08, 0.2, S0.z + 0.42], 44], [T(18), 'th', FACE(0.36, 0.04, 0.5), 42],
  [T(21), [S0.x + 0.2, 0.07, S0.z], [S0.x + 0.36, 0.22, S0.z + 0.55], 44], [T(24), 'th', FACE(0.32, 0.06, -0.4), 40],
  // Tisch wird gebaut
  [T(27), TBC, [0.45, 1.3, 0.35], 52], [T(31), [TB.cx, 0.25, TB.cz], [-0.05, 0.72, 0.22], 52], [T(33), [TB.cx, 0.45, TB.cz], [0.45, 0.95, -0.15], 50],
  [T(35), 'th', [FLOOR.x - 0.35, 0.16, FLOOR.z + 0.32], 46], [T(37), [TB.cx, 0.68, TB.z1], [0.05, 0.98, -0.18], 50], [T(39), [TB.cx, 0.74, TB.cz], [-0.35, 1.45, 0.25], 52],
  [T(40), LOCK, [TB.cx + 0.28, 0.86, TB.z1 + 0.42], 40],
  [T(41), TBC, [0.45, 1.3, 0.45], 50], [T(43), 'th', IN(TB.x0 + 0.08, TB.z1 - 0.06, 0.66), 50],
  // kalt + träge
  [T(45), 'th', FACE(0.3, 0.03, 0.3), 42], [T(49), 'th', IN(0.25, -0.82, 0.68), 46], [T(53), 'th', FACE(0.28, 0.02, -0.4), 40], [T(57), 't', IN(-0.35, -0.8, 0.7), 46], [T(60), 'th', FACE(0.25, 0.02, 0.1), 38],
  // Lampe + Stein
  [T(63), [LAMP.x, 1.0, LAMP.z], [-0.5, 1.15, -0.3], 50], [T(67), [LAMP.x, 0.78, LAMP.z], IN(0.3, -0.8, 0.6), 54], [T(70), 'th', FACE(0.3, 0.0, 0.5), 44],
  [T(72), 'th', FACE(0.3, 0.05, -0.7), 44], [T(74), [SUN.x, SY + 0.08, SUN.z], IN(-0.45, -0.82, 0.74), 50], [T(77), [SUN.x, SY + 0.02, SUN.z], IN(0.3, -0.8, 0.7), 46],
  [T(79), 'th', IN(-0.05, -0.82, 0.64), 44], [T(81), [SUN.x - 0.1, SY + 0.03, SUN.z], IN(-0.5, -0.8, 0.75), 54],
  // Abend: Lampe hält den Kanarienvogel wach
  [T(83), [TB.cx + 0.45, 0.75, TB.cz], [0.95, 1.35, 1.25], 54], [T(86), 'ch', [0.6, 1.31, 1.96], 44], [T(88), 'ch', [0.98, 1.4, 2.42], 46],
  // Zeitschaltuhr
  [T(92), TIMER, [TB.x1 - 0.42, 0.42, TB.z1 + 0.42], 40], [T(96), TIMER, [TB.x1 + 0.12, 0.44, TB.z1 + 0.3], 34], [T(98), TIMER, [TB.x1 - 0.3, 0.4, TB.z1 + 0.28], 30],
  [T(100), [SUN.x, SY + 0.05, SUN.z], IN(-0.2, -0.83, 0.68), 48], [T(101) + 0.5, 'ch', [1.28, 1.25, 2.44], 46],
  // Kaninchen bekommt Obst
  [T(103), 'kh', [RB.x + 0.38, 0.3, RB.z + 0.12], 44], [T(106), 'th', IN(-0.55, -1.32, 0.66), 48], [T(108), 'kh', [RB.x + 0.3, 0.26, RB.z + 0.36], 42], [T(110), 'th', FACE(0.3, 0.03, 1.3), 42], [T(112), 'th', FACE(0.26, 0.02, 1.1), 40],
  // Futterecke
  [T(114), [FOOD.x, SY + 0.02, FOOD.z], IN(-0.05, -0.84, 0.68), 46], [T(117), [FOOD.x, SY + 0.02, FOOD.z], IN(-0.52, -0.82, 0.64), 42], [T(119), 'th', FACE(0.27, 0.03, 0.45), 40],
  [T(122), [FOOD.x + 0.13, SY + 0.01, FOOD.z - 0.02], IN(0.02, -0.82, 0.64), 38], [T(124), 'th', FACE(0.25, 0.02, -0.35), 40], [T(126), [FOOD.x - 0.05, SY + 0.03, FOOD.z], IN(0.15, -0.8, 0.7), 46],
  // Wasser
  [T(130), 'th', FACE(0.3, 0.04, 0.4), 42], [T(133), 't', IN(0.2, -0.82, 0.68), 46], [T(135), 'th', FACE(0.28, 0.03, -0.3), 40],
  [T(138), [-0.16, SY + 0.02, WAT.z + 0.01], IN(-0.62, -0.85, 0.7), 48], [T(141), [-0.17, SY + 0.02, WAT.z + 0.01], IN(-0.12, -0.84, 0.72), 50], [T(143), 'th', IN(-0.12, -0.9, 0.63), 40],
  // Graben, Erde, Höhle
  [T(146), 'th', FACE(0.32, 0.05, 0.6), 42], [T(149), 't', IN(-0.3, -0.82, 0.66), 44], [T(151), 'th', FACE(0.3, 0.04, -0.5), 40],
  [T(153), [-0.73, SY + 0.03, TB.cz], IN(-0.3, -0.82, 0.7), 48], [T(157), [-0.73, SY + 0.03, TB.cz], IN(-0.55, -0.82, 0.66), 46], [T(160), [-0.73, SY + 0.04, TB.cz], IN(-0.2, -0.84, 0.72), 48],
  [T(162), [CAVE.x, SY + 0.05, CAVE.z], IN(-0.55, -0.84, 0.64), 44], [T(166), 'th', IN(-0.6, -0.82, 0.65), 42], [T(168), [-0.7, SY + 0.03, -1.1], IN(0.05, -0.8, 0.75), 54],
  // Winter
  [T(170), 'th', FACE(0.3, 0.04, 0.3), 42], [T(173), TBC, [0.1, 1.2, 0.2], 52], [T(176), 'th', FACE(0.27, 0.03, -0.3), 40], [T(179), [-0.62, 0.58, -1.02], [-0.72, 0.75, -0.38], 50],
  // Kühlschrank
  [T(183), [FR.x, 0.3, FR.z], [-0.85, 0.65, -0.3], 50], [T(186), [FR.x, 0.45, FR.z], [-1.0, 0.7, -0.35], 50], [T(188), [FR.x, 0.35, FR.z + 0.05], [-1.0, 0.62, -0.42], 48],
  [T(190), BOX, [-1.22, 0.5, -0.7], 42], [T(192), BOX, [-1.38, 0.52, -0.74], 40], [T(193), [FR.x, 0.36, FR.z], [-0.92, 0.62, -0.42], 52],
];
export const SHOTS = [];
const TPS = TA.filter(k => k.tp && k.t > MAIN_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, ...RA.filter(k => k.tp && k.t > MAIN_T).map(k => k.t), ...DUSK, OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 't' || f === 'th') { const c = turtAt(t); return f === 'th' ? turtHead(c) : [c.x, c.y + 0.04, c.z]; }
  if (f === 'k' || f === 'kh') { const c = kanAt(t); return f === 'kh' ? kanHead(c) : [c.x, c.y + 0.08, c.z]; }
  if (f === 'ch') return canHead(canAt(t));
  if (f === 'fh') return headPos(ferAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < FY + KG.wh + 0.02;
export const inTB = p => inTBx(p) && p[1] > TB.fy && p[1] < TB.top;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, forceT = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  if (s.pos0[0] === 'FACE') { const c = turtAt(s.t0 + 0.001), h = turtHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]];
    if (inTBx(h) && t >= T(41)) { const cx = Math.min(TB.x1 - 0.035, Math.max(TB.x0 + 0.035, base[0])), cz = Math.min(TB.z1 - 0.035, Math.max(TB.z0 + 0.035, base[2]));
      const lost = Math.max(0, s.pos0[1] - Math.hypot(cx - h[0], cz - h[2])); base = [cx, Math.min(TB.top - 0.035, Math.max(base[1], c.y + 0.07) + lost * 0.7), cz]; forceT = true; } }
  else if (s.pos0[0] === 'REL') { const sd = s.k % 2 ? -1 : 1, c = Math.cos(0.35 * (s.k % 2)), sn = Math.sin(0.35 * (s.k % 2)) * sd; const [dx, , dz] = [s.pos0[1], 0, s.pos0[3]];
    base = [f0[0] + dx * c - dz * sn, f0[1] + s.pos0[2], f0[2] + dx * sn + dz * c]; }
  else { const off = s.k % 2 && !inKG(s.pos0) && !inTB(s.pos0) && !inVol(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  // Ziel im Tisch und Deckel liegt drauf: Kamera muss in den Tisch (nie durch das Gitter filmen)
  const lidOn = t >= T(40) + 0.35;
  let inT = (inTBx(base) && base[1] < TB.top + 0.25 && lidOn) || forceT;
  if (inT) base[1] = Math.min(base[1], TB.top - 0.035);
  const inK = inKG(base), inV = inVol(base);
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, tight = inK || inT || inV, sc = Math.min(1, dist / 3) * 0.12 * (tight ? 0.2 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (tight ? 0.3 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (tight ? 0.3 : 1) + side * d0[0] / Ld * sc * u];
  if (inK) pos = [Math.min(KG.x1 - 0.04, Math.max(KG.x0 + 0.04, pos[0])), Math.min(FY + KG.wh - 0.04, Math.max(FY + 0.08, pos[1])), Math.min(KG.z1 - 0.04, Math.max(KG.z0 + 0.04, pos[2]))];
  if (inT) pos = [Math.min(TB.x1 - 0.035, Math.max(TB.x0 + 0.035, pos[0])), Math.min(TB.top - 0.035, Math.max(SY + 0.06, pos[1])), Math.min(TB.z1 - 0.035, Math.max(TB.z0 + 0.035, pos[2]))];
  if (inV) pos = [Math.min(V.x1 - 0.04, Math.max(V.x0 + 0.04, pos[0])), Math.min(V.y1 - 0.04, Math.max(V.y0 + 0.06, pos[1])), Math.min(V.z1 - 0.04, Math.max(V.z0 + 0.04, pos[2]))];
  // nie ins Glasgehege des Degus oder in den Kühlschrank fahren
  if (pos[0] > DG.x0 - 0.04 && pos[0] < DG.x1 + 0.04 && pos[2] > DG.z0 - 0.04 && pos[2] < DG.z1 + 0.04 && pos[1] < DG.cab + DG.h + 0.05) pos[0] = DG.x0 - 0.04;
  pos[2] = Math.min(pos[2], 2.52); pos[1] = Math.max(0.06, pos[1]);
  return { pos, target: ft, fov: s.fov, dist, inV, inK, inT };
}

// ---------- Untertitel ----------
export function wordAt(t, words) {
  for (let i = 0; i < words.length; i++) { const [w, a, b] = words[i]; const next = words[i + 1];
    const end = next ? Math.min(next[1], Math.max(b, a + 0.2) + 0.08) : b + 0.3;
    if (t >= a - 0.02 && t < end) return [w.replace(/[.,:?!…]/g, ''), a - 0.02]; }
  return ['', 0];
}

const DG_FERTIG = { cab: 1, floor: 1, posts: [1, 1, 1, 1], walls: [1, 1, 1, 1], doors: [1, 1], roof: 1, lock: 1, soil: 1, dig: 1, sand: 1, sandFill: 1, sandT: -1, raufe: 1, hay: 1, herbs: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  stand: 1, wheel: 1, spin: 0, bottle: 1, bites: [0, 0, 0], pBite: 0, chipT: -1, grease: 0, shine: 0 };
export function stateAt(t, s, words) {
  s.time = t; s.tc = toNew(t); s.tf = s.tc;
  // Bewohner aus Folge 1–5: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T ? s.tf : 0 };
  s.hut = 0; s.heat = 0;
  s.tb = tischAt(t);
  // Abend: dunkler, Lampe leuchtet
  s.dusk = UD(t, DUSK[0], DUSK[0] + 0.01, DUSK[1] - 0.01, DUSK[1]);
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t);
  s.drag = { bob: 0.15, lookUp: 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', Fp = [540, 640];
  lab(T(18), T(21), { text: 'beißt', screen: Fp, color: RED, scale: 1.35 });
  lab(T(24), T(27), { text: 'auch Schildkröten', screen: Fp, color: RED, scale: 0.95 });
  lab(T(32), T(35), { text: 'hoher Tisch', screen: Fp, color: ORA, scale: 1.2 });
  lab(T(37), T(39), { text: 'Glasrand', screen: Fp, color: BLUE, scale: 1.25 }); lab(T(39), T(41), { text: 'Gitterdeckel', screen: Fp, color: ORA, scale: 1.15 });
  lab(T(50), T(53), { text: 'kalt', screen: Fp, color: BLUE, scale: 1.4 });
  lab(T(56), T(58), { text: 'träge', screen: Fp, color: RED, scale: 1.35 }); lab(T(59), T(63), { text: 'weicher Panzer', screen: Fp, color: RED, scale: 1.05 });
  lab(T(70), T(72), { text: 'Wärme', screen: Fp, color: ORA, scale: 1.35 }); lab(T(72), T(74), { text: 'UV-Licht', screen: Fp, color: '#e0a8ff', scale: 1.3 });
  lab(T(77), T(79), { text: 'Stein', screen: Fp, color: '#d0d4da', scale: 1.35 });
  lab(T(87), T(89), { text: 'Abend', screen: Fp, color: BLUE, scale: 1.35 }); lab(T(90), T(92), { text: 'hellwach', screen: Fp, color: RED, scale: 1.3 });
  lab(T(96), T(98), { text: 'Zeitschaltuhr', screen: Fp, color: ORA, scale: 1.05 }); lab(T(100), T(103), { text: 'Licht aus', screen: Fp, color: '#ffd23a', scale: 1.25 });
  lab(T(106), T(109), { text: 'Obst', screen: Fp, color: RED, scale: 1.4 }); lab(T(112), T(114), { text: 'Durchfall', screen: Fp, color: RED, scale: 1.25 });
  lab(T(117), T(119), { text: 'Wildkräuter', screen: Fp, color: GRN, scale: 1.15 }); lab(T(122), T(125), { text: 'Sepiaschale', sub: 'Kalk für den Panzer', screen: Fp, color: '#f4efe2', scale: 1.0 });
  lab(T(135), T(138), { text: 'steigt ins Wasser', screen: Fp, color: BLUE, scale: 0.95 });
  lab(T(141), T(143), { text: 'flach', screen: Fp, color: BLUE, scale: 1.35 }); lab(T(144), T(146), { text: 'Rampe', screen: Fp, color: '#d0d4da', scale: 1.35 });
  lab(T(149), T(153), { text: 'Boden zu hart', screen: Fp, color: RED, scale: 1.05 });
  lab(T(159), T(161), { text: 'feuchte Erde', screen: Fp, color: ORA, scale: 1.15 }); lab(T(163), T(166), { text: 'Korkhöhle', screen: Fp, color: ORA, scale: 1.2 });
  lab(T(173), T(176), { text: 'Winterstarre', screen: Fp, color: BLUE, scale: 1.1 }); lab(T(177), T(183), { text: 'Zimmer: 22 °C', sub: 'zu warm', screen: Fp, color: RED, scale: 1.05 });
  lab(T(190), T(193), { text: '6 °C', sub: 'immer', screen: Fp, color: BLUE, scale: 1.45 });
  [[T(41), T(45), 'Schildkrötentisch'], [T(79), T(83), 'Sonneninsel'], [T(126), T(130), 'Futterecke'], [T(166), T(170), 'Schlafhöhle'], [T(193), OUTRO_T, 'Winterstarre-Kühlschrank']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 18 ? 0.72 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
