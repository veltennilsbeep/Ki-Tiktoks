// Tier-Doku Rettungs-Reihe #8 – Chinchilla: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Alle Bewohner aus Folge 1–7 fertig (Hamster schläft im Glasgehege).
// Neu: Chinchilla-Kletterturm in der linken hinteren Ecke hinter dem Axolotl-Aquarium (chinturm.js).
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { HAM, S0, RM, FC, AQ } from './tierheim.js';
import { TOFF, TY, SOIL } from './terra.js';
import { lineCoil, raise } from './snake.js';
import { V, brAt, brYaw } from './voliere.js';
import { KG, COOL } from './gehege.js';
import { DG, WHEEL } from './glas.js';
import { TB, SUN, FR, TB_FERTIG } from './tisch.js';
import { HG } from './hamglas.js';
import { CT, SHELVES, GRAN, SANDH, TREE, inCT } from './chinturm.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Chinchilla“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch ein Chinchilla springt …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'CHINCHILLA';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
const KFY = KG.fy;

// ---------- Chinchilla-Kletterturm: Bau-Fortschritt ----------
const TH = t => { const h = UD(t, T(50), T(53), T(70), T(76)); return 21 + 5 * h - 3 * R(t, T(70), T(76)); };   // Thermometer °C
export function ctAt(t) {
  const out = t >= OUTRO_T, v = x => out ? 1 : x;
  return {
    base: v(R(t, T(24), T(26) + 0.1)), ghost: out ? 0 : R(t, T(27) - 0.1, T(27) + 0.1) * (1 - R(t, T(34) + 0.1, T(36))), ghostH: R(t, T(27), T(31)),
    posts: [0, 1, 2, 3].map(k => v(R(t, T(34) + k * 0.08, T(36) + 0.2 + k * 0.08))),
    back: v(R(t, T(37), T(38) + 0.2)), grids: [0, 1, 2].map(k => v(R(t, T(38) + k * 0.12, T(39) + 0.25 + k * 0.12))),
    door: v(R(t, T(39) + 0.15, T(40) + 0.15)),
    shelves: [0, 1, 2, 3].map(k => v(R(t, T(41) - 0.05 + k * 0.17, T(41) + 0.3 + k * 0.17))), roof: v(R(t, T(44) - 0.1, T(45) + 0.05)),
    gran: v(R(t, T(88) - 0.05, T(90) + 0.1)),
    sandHouse: [v(R(t, T(108), T(109) + 0.15)), v(R(t, T(114) - 0.05, T(116))), v(R(t, T(116), T(117) + 0.1))],
    sand: v(R(t, T(111) - 0.05, T(113) + 0.2)), dustT: t >= T(117) && t < T(125) ? toNew(t) - toNew(T(117)) : -1,
    tree: { floor: v(R(t, T(139) - 0.05, T(140) + 0.1)), walls: [0, 1, 2, 3].map(k => v(R(t, T(141) - 0.05 + k * 0.1, T(142) + 0.15 + k * 0.1))), roof: v(R(t, T(143) - 0.05, T(144) + 0.15)) },
    therm: out ? 18 : TH(t),
  };
}
const HG_FERTIG = { cab: 1, floor: 1, posts: [1, 1, 1, 1], walls: [1, 1, 1, 1], doors: [1, 1], roof: 1, lock: 1, soil: 1, dig: 1, flakeT: -1, stand: 1, wheel: 1, corkW: 1, bear: 1, spin: 0,
  bowl: 1, bowlFill: 0.6, house: { floor: 1, walls: [1, 1, 1, 1], div: 1, roof: 1, nest: 1, seeds: 1 }, dropT: -1, corkWall: [1, 1, 1], bottle: 1, squeak: -1 };

// ---------- Kornnatter (Terrarium, lokale Koordinaten in O.terra): riecht den Hamster, hebt den Kopf, Zunge ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t), sn = 0;
  return { line: raise(coilS(t), 0.035 + 0.06 * sn, 0.12 + 0.04 * sn), look: 0.25 * Math.sin(tf * 0.8) * (1 - sn) + 0.35 * sn, lift: 0.12 + 0.1 * sn, tongue: 0.6 + 0.4 * sn, tf, show: 1, milk: 0, sniff: sn }; }
export const snakeHead = s => { const p = s.line[0]; return [p[0] + TOFF.x, p[1] + 0.01, p[2] + TOFF.z]; };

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

// ---------- Chinchilla ----------
export const CS = 1.05;                                      // Skalierung (~0,3 m)
const CN = ['walk', 'sitUp', 'roll', 'lie', 'sleep', 'chew', 'look', 'earsDown', 'sniff', 'air', 'show', 'squint'];
const CD = { show: 1, sniff: 0.6 };
const FRONTC = { x: -1.8, z: -1.3 };                        // vor dem Turm auf dem Boden (während des Baus)
const SH = k => ({ x: CT.cx + 0.02, y: SHELVES[k].y + 0.002, z: (SHELVES[k].z0 + SHELVES[k].z1) / 2 });
const S1 = SH(0), S2 = SH(1), S3 = SH(2);
const FY = CT.fy + 0.002;
const PX = PI / 2;                                           // Blick nach vorne (+x)
const CA_ = [
  K(0, S0.x, 0, S0.z, { rot: 0.3 }),
  // springt höher als einen Meter
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: 0.6, sniff: 1 }), K(T(18), S0.x, 0, S0.z, { rot: 0.6, sitUp: 0.3, sniff: 1 }),
  K(T(19), S0.x, 0, S0.z, { rot: 0.6, air: 0.5 }), K(T(21) + 0.1, S0.x, 0, S0.z, { rot: 0.6, air: 0.5, arc: 1.05 }), K(T(22), S0.x, 0, S0.z, { rot: 0.6 }), K(T(23) - 0.01, S0.x, 0, S0.z, { rot: 0.7, sitUp: 0.4 }),
  // Turm wird gebaut: sitzt davor und schaut hoch
  K(T(23), FRONTC.x, 0, FRONTC.z, { tp: true, rot: -PX + 0.25, sniff: 1 }), K(T(29), FRONTC.x, 0, FRONTC.z, { rot: -PX + 0.2, sitUp: 0.8, look: -0.15 }),
  K(T(45) - 0.01, FRONTC.x, 0, FRONTC.z, { rot: -PX + 0.1, sitUp: 0.9, look: 0.1 }),
  // „Kletterturm“: springt von Brett 1 auf Brett 2
  K(T(45), S1.x, S1.y, S1.z, { tp: true, rot: 0.25, sniff: 1 }), K(T(46) + 0.05, S1.x, S1.y, S1.z + 0.02, { rot: 0.2, air: 0.4 }),
  K(T(47) + 0.25, S2.x, S2.y, S2.z, { rot: 0.2, air: 0.4, arc: 0.18 }), K(T(48), S2.x, S2.y, S2.z, { rot: 0.6, sitUp: 0.3 }), K(T(49) - 0.01, S2.x, S2.y, S2.z, { rot: 1.2, sitUp: 0.4 }),
  // Hitze: liegt platt auf Brett 2
  K(T(49), S2.x, S2.y, S2.z + 0.02, { tp: true, rot: PI - 0.35, lie: 1, earsDown: 0.7, squint: 0.6 }), K(T(69) - 0.01, S2.x, S2.y, S2.z + 0.02, { rot: PI - 0.35, lie: 1, earsDown: 0.8, squint: 0.7 }),
  // kühlste Ecke: setzt sich auf, frischer
  K(T(69), S2.x, S2.y, S2.z + 0.02, { tp: true, rot: PI - 0.35, lie: 0.6, earsDown: 0.4 }), K(T(76), S2.x, S2.y, S2.z + 0.02, { rot: PI - 0.4, sitUp: 0.4, sniff: 1 }), K(T(86) - 0.01, S2.x, S2.y, S2.z + 0.02, { rot: PI - 0.45, sitUp: 0.5 }),
  // Granit kommt: schaut von Brett 1 herunter
  K(T(86), S1.x + 0.03, S1.y, S1.z + 0.04, { tp: true, rot: 0.35, sniff: 1, look: 0.2 }), K(T(92) - 0.01, S1.x + 0.03, S1.y, S1.z + 0.04, { rot: 0.4, sniff: 1, look: 0.3 }),
  // „Kühlecke“: liegt entspannt auf der Granitplatte
  K(T(92), GRAN.x, FY + GRAN.t + 0.003, GRAN.z - 0.01, { tp: true, rot: 0.25, lie: 1, squint: 0.8 }), K(T(96) - 0.01, GRAN.x, FY + GRAN.t + 0.003, GRAN.z - 0.01, { rot: 0.25, lie: 1, squint: 1 }),
  // dichtes Fell: sitzt auf Brett 1, putzt sich
  K(T(96), S1.x + 0.02, S1.y, S1.z, { tp: true, rot: 0.35, sitUp: 0.35, sniff: 1, look: 0.2 }), K(T(108) - 0.01, S1.x + 0.02, S1.y, S1.z, { rot: 0.4, sitUp: 0.35, sniff: 1, look: -0.2 }),
  // Sandbad wird gebaut: sitzt davor (Eingang zeigt nach -z)
  K(T(108), SANDH.x - 0.08, FY, SANDH.z - SANDH.d / 2 - 0.17, { tp: true, rot: 0.25, sniff: 1 }), K(T(117) - 0.01, SANDH.x - 0.08, FY, SANDH.z - SANDH.d / 2 - 0.16, { rot: 0.15, sniff: 1, sitUp: 0.3 }),
  // wälzt sich im Sand
  K(T(117), SANDH.x, SANDH.y + 0.012 + SANDH.sand - 0.03, SANDH.z, { tp: true, rot: PX - 0.1, roll: 1, squint: 0.6 }), K(T(125) - 0.01, SANDH.x, SANDH.y + 0.012 + SANDH.sand - 0.03, SANDH.z, { rot: PX + 0.1, roll: 1, squint: 0.7 }),
  // Frettchen schleicht: sitzt auf Brett 2, erschrickt, springt auf Brett 3
  K(T(125), S2.x, S2.y, S2.z + 0.02, { tp: true, rot: PI - 0.5, sniff: 1 }), K(T(129), S2.x, S2.y, S2.z + 0.02, { rot: PI - 0.7, sitUp: 0.6, sniff: 1 }),
  K(T(131), S2.x, S2.y, S2.z + 0.02, { rot: PI - 0.8, sitUp: 0.9, earsDown: 0.8 }), K(T(132) + 0.1, S2.x, S2.y, S2.z - 0.02, { rot: PI, air: 0.5, earsDown: 0.8 }),
  K(T(133) + 0.35, S3.x, S3.y, S3.z, { rot: PI, air: 0.5, arc: 0.18, earsDown: 0.8 }), K(T(134) + 0.1, S3.x, S3.y, S3.z, { rot: 0.4, earsDown: 0.9, lie: 0.4 }), K(T(137) - 0.01, S3.x, S3.y, S3.z, { rot: 0.35, earsDown: 0.9, lie: 0.5 }),
  // Baumhaus wird gebaut: sitzt auf Brett 3, schaut hoch
  K(T(137), S3.x, S3.y, S3.z + 0.02, { tp: true, rot: 0.3, sitUp: 0.6, sniff: 1, look: 0.1 }), K(T(147) - 0.01, S3.x, S3.y, S3.z + 0.02, { rot: 0.35, sitUp: 0.8, sniff: 1, look: 0.2 }),
  // „Baumhaus“: schaut aus dem Ausgang zur Mitte (-z)
  K(T(147), TREE.x + 0.06, TREE.y + 0.012, TREE.z - TREE.d / 2 + 0.11, { tp: true, rot: PI - 0.05, sniff: 1, squint: 0.2 }), K(OUTRO_T, TREE.x + 0.06, TREE.y + 0.012, TREE.z - TREE.d / 2 + 0.11, { rot: PI + 0.1, sniff: 1 }),
];
export function chinAt(t) { const c = animAt(CA_, t, CN, CD, 0.4); c.show = t >= OUTRO_T ? 0 : 1; return c; }
export function chinHead(c) { const sit = c.sitUp || 0, f = (0.11 - sit * 0.03) * CS; return [c.x + Math.sin(c.rot) * f, c.y + (0.15 + sit * 0.045 - (c.lie || 0) * 0.035) * CS, c.z + Math.cos(c.rot) * f]; }

// ---------- Hamster (fertig: schläft in der Schlafkammer) ----------
const NEST = { x: 2.67, z: 1.645 };
export const hamAt = t => ({ x: NEST.x, y: HG.sy + 0.03, z: NEST.z, rot: -1.3, sleep: 1, tf: toNew(t), seed: 0.4, walk: 0, run: 0, show: t < OUTRO_T ? 1 : 0, pitch: 0, scale: 1 });
export function hamHead(c) { const f = 0.085; return [c.x + Math.sin(c.rot) * f, c.y + 0.055, c.z + Math.cos(c.rot) * f]; }
export const inHGx = p => p[0] > HG.x0 && p[0] < HG.x1 && p[2] > HG.z0 && p[2] < HG.z1;

// ---------- Degu (fertig: rennt im Laufrad) ----------
export const degAt = t => ({ x: WHEEL.x - 0.01, y: DG.fy + DG.soil + 0.035 + 0.004, z: WHEEL.z, rot: PI, run: 1, tf: toNew(t), seed: 0.7, show: t < OUTRO_T ? 1 : 0, soil: 1, wheel: 1, sniff: 0.6 });
// ---------- Schildkröte (fertig: sonnt sich, nachts schläft sie) ----------
export const turtAt = t => ({ x: SUN.x, y: TB.sy + 0.014, z: SUN.z, rot: 0.55, bask: 1, sleep: 0, retract: 0, tf: toNew(t), seed: 0.4, show: t < OUTRO_T ? 1 : 0 });

// ---------- Zwergkaninchen (Gehege, liegt auf der Kühlplatte) ----------
const RN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint', 'carrot', 'apple'];
const RD = { show: 1, sniff: 0.6 };
const MX = -PI / 2;
const RA = [K(0, COOL.x + 0.07, KFY + COOL.t + 0.002, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.6 }), K(OUTRO_T, COOL.x + 0.07, KFY + COOL.t + 0.002, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.8 })];
export const kanAt = t => animAt(RA, t, RN, RD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07, c.z + Math.cos(c.rot) * f]; }

// ---------- Kanarienvogel: schläft nachts, das Rad weckt ihn, mit dem Flüsterrad schläft er wieder ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(OUTRO_T, 1, 0.5, { look: -0.2, puff: 0.2 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: schläft in der Hängematte, klettert ans Gitter und kratzt ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HM = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
export const FSCR = { x: -1.95, y: 0, z: -1.42 };            // vor dem Turm, richtet sich am Gitter auf
const F = [HM(0), HM(T(125) - 0.01),
  K(T(125), -1.6, 0, -0.75, { tp: true, rot: -2.2, walk: 1, sniff: 1 }), K(T(129), FSCR.x + 0.08, 0, FSCR.z + 0.05, { rot: -PI / 2 - 0.35, walk: 1, sniff: 1 }),
  K(T(129) + 0.35, FSCR.x, 0, FSCR.z, { rot: -PI / 2 - 0.1, rear: 1, sniff: 1, lookUp: 0.6 }), K(T(137) - 0.01, FSCR.x, 0, FSCR.z, { rot: -PI / 2 + 0.05, rear: 1, sniff: 1, lookUp: 0.8 }),
  HM(T(137), { tp: true }), HM(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up * 1.2, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'c'/'cc' Chinchilla (Körper/Kopf), 'fh' Frettchenkopf, oder [x,y,z]
const CF = (d, h, ang = 0) => ['FACE', d * 1.1, h, ang * 0.6];          // vor dem Gesicht des Chinchillas
const IN = (x, y, z) => [x, y, z];                           // Kamera im Turm
const CTC = (y = 0.9) => [CT.cx, y, CT.cz];
const SHC = [SANDH.x, SANDH.y + 0.08, SANDH.z], TRC = [TREE.x, TREE.y + 0.1, TREE.z], GRC = [GRAN.x, CT.fy + 0.02, GRAN.z];
const THM = [CT.x1 + 0.035, 0.93, CT.z0 + CT.p + 0.06];
const BTL = [1.1, 1.12, -2.2], TBL = [SUN.x, 1.0, SUN.z], AXC = [-2.64, 0.8, -0.2];
const MAIN = [
  // springt höher als einen Meter
  [MAIN_T, 'c', [1.05, 0.38, 1.62], 46], [T(18), [S0.x, 0.6, S0.z], [1.62, 0.62, 1.72], 54], [T(22), 'cc', CF(0.6, 0.08, 0.5), 44],
  // Turm wird gebaut
  [T(23), [-2.2, 0.22, -1.38], [-1.2, 0.62, -0.62], 50], [T(26), 'cc', [-1.55, 0.24, -0.95], 42],
  [T(28), [CT.cx, 1.55, CT.cz], [-1.25, 0.75, -0.55], 58], [T(31), [CT.cx, 1.35, CT.cz], [-1.1, 1.65, -0.2], 56],
  [T(34), CTC(0.95), [-1.2, 1.3, -0.3], 54], [T(36), [CT.x1, 0.8, CT.z1], [-1.7, 0.6, -0.72], 48],
  [T(38), CTC(0.9), [-1.25, 1.4, -0.6], 54], [T(41), CTC(0.7), [-1.75, 0.95, -1.05], 54], [T(43), CTC(1.3), [-1.7, 1.55, -0.85], 54],
  // „Kletterturm“
  [T(45), 'c', IN(-2.24, 0.3, -1.08), 60], [T(47), CTC(0.95), [-1.05, 1.05, -0.4], 50],
  // Hitze
  [T(49), 'cc', IN(-2.25, 0.92, -1.62), 46], [T(51), [1.1, 0.9, -2.2], [0.62, 0.98, -1.3], 44], [T(53), TBL, [-0.45, 1.45, -0.2], 46],
  [T(56), [-0.9, 0.8, -1.5], [1.25, 1.95, 1.35], 58], [T(60), THM, [-1.95, 0.98, -1.62], 30], [T(63), 'cc', CF(0.5, 0.05, 0.5), 42], [T(66), 'cc', CF(0.48, 0.08, -0.4), 40],
  // kühlste Ecke, Axolotl
  [T(69), [-2.6, 0.85, -0.9], [-0.85, 1.4, 0.65], 52], [T(73), [-1.3, 0.6, -1.3], [1.0, 2.25, 1.7], 58], [T(77), [-2.65, 0.95, -0.95], [-1.85, 1.05, -0.15], 52],
  [T(79), AXC, [-2.05, 0.98, -0.1], 36], [T(82), THM, [-1.97, 0.92, -1.6], 30], [T(84), 'cc', CF(0.5, 0.06, 0.4), 44],
  // Granit
  [T(86), GRC, IN(-2.25, 0.3, -1.28), 54], [T(89), 'cc', IN(-2.27, 0.62, -1.32), 46], [T(92), 'cc', IN(-2.26, 0.27, -1.42), 46], [T(94), 'c', IN(-2.25, 0.36, -1.32), 50],
  // dichtes Fell
  [T(96), 'cc', CF(0.5, 0.04, 0.4), 40], [T(100), 'cc', CF(0.48, 0.0, -0.5), 38], [T(104), 'c', IN(-2.25, 0.62, -1.05), 52],
  // Sandbad
  [T(108), SHC, IN(-2.24, 0.37, -1.46), 56], [T(111), SHC, IN(-2.25, 0.6, -1.46), 52], [T(114), SHC, IN(-2.24, 0.34, -1.47), 56],
  [T(117), 'c', IN(-2.25, 0.36, -1.46), 46], [T(119), 'c', IN(-2.26, 0.62, -1.45), 42], [T(121), SHC, IN(-2.24, 0.5, -1.47), 54],
  // Frettchen
  [T(125), 'fh', [-0.95, 0.42, -0.2], 44], [T(127), 'fh', [-1.72, 0.3, -1.78], 44], [T(129), 'cc', IN(-2.25, 1.0, -1.6), 50],
  [T(131), 'fh', [-1.62, 0.38, -1.0], 44], [T(132), 'c', IN(-2.25, 0.86, -1.06), 60], [T(134), 'cc', IN(-2.3, 1.24, -1.3), 48],
  // Baumhaus
  [T(137), TRC, IN(-2.24, 1.6, -1.62), 54], [T(141), TRC, IN(-2.25, 1.66, -1.84), 56], [T(143), TRC, IN(-2.85, 1.66, -1.6), 56], [T(145), TRC, IN(-2.25, 1.64, -1.62), 54],
  [T(147), 'cc', IN(-2.27, 1.52, -1.8), 42], [T(149), 'cc', IN(-2.82, 1.62, -1.75), 46],
];
export const SHOTS = [];
const TPS = CA_.filter(k => k.tp && k.t > MAIN_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, ...F.filter(k => k.tp && k.t > MAIN_T && k.t < OUTRO_T).map(k => k.t), OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'c' || f === 'cc') { const c = chinAt(t); return f === 'cc' ? chinHead(c) : [c.x, c.y + 0.1 * CS, c.z]; }
  if (f === 'fh') return headPos(ferAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inHG = p => inHGx(p) && p[1] > HG.cab && p[1] < HG.top;
const ctIn = p => p[0] > CT.x0 && p[0] < CT.x1 && p[2] > CT.z0 && p[2] < CT.z1 && p[1] > CT.base && p[1] < CT.top + 0.02;
// Kamera im Turm: an den Wänden innen halten, nicht in Brettern, Sandhaus oder Baumhaus
function clampCT(pos, t) {
  const m = 0.04, q = [Math.min(CT.x1 - CT.p - 0.012, Math.max(CT.x0 + 0.05, pos[0])), Math.min(CT.top - 0.04, Math.max(CT.fy + 0.06, pos[1])), Math.min(CT.z1 - CT.p - 0.012, Math.max(CT.z0 + CT.p + 0.012, pos[2]))];
  const st = ctAt(t);
  SHELVES.forEach((s, k) => { if (st.shelves[k] < 0.5) return; if (q[2] > s.z0 - 0.02 && q[2] < s.z1 + 0.02 && q[1] > s.y - 0.024 - m && q[1] < s.y + m) q[1] = q[1] > s.y - 0.012 ? s.y + m : s.y - 0.024 - m; });
  if (st.sandHouse[1] > 0.5 && Math.abs(q[0] - SANDH.x) < SANDH.w / 2 + 0.02 && Math.abs(q[2] - SANDH.z) < SANDH.d / 2 + 0.02 && q[1] < SANDH.y + SANDH.h + 0.04) q[1] = SANDH.y + SANDH.h + 0.04;
  if (st.tree.walls[0] > 0.5 && Math.abs(q[0] - TREE.x) < TREE.w / 2 + 0.02 && Math.abs(q[2] - TREE.z) < TREE.d / 2 + 0.02 && q[1] > TREE.y - 0.03 && q[1] < TREE.y + TREE.h + 0.12) q[2] = TREE.z - TREE.d / 2 - 0.03;
  return q;
}
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, forceC = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  const gridOn = t >= T(39) + 0.4;
  if (s.pos0[0] === 'FACE') { const c = chinAt(s.t0 + 0.001), h = chinHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]];
    if (ctIn(h) && gridOn) { let q = clampCT(base, t); const lost = s.pos0[1] - Math.hypot(q[0] - h[0], q[2] - h[2]);
      if (lost > 0.02) { const sz = Math.sign(base[2] - h[2]) || 1; q = clampCT([q[0], q[1], q[2] + sz * lost], t); }
      base = q; forceC = true; } }
  else { const off = s.k % 2 && !ctIn(s.pos0) && !inVol(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  let inC = (ctIn(base) && gridOn) || forceC;
  const inV = inVol(base);
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, tight = inC || inV, sc = Math.min(1, dist / 3) * 0.12 * (tight ? 0.2 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (tight ? 0.3 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (tight ? 0.3 : 1) + side * d0[0] / Ld * sc * u];
  if (inC) pos = clampCT(pos, t);
  if (inV) pos = [Math.min(V.x1 - 0.04, Math.max(V.x0 + 0.04, pos[0])), Math.min(V.y1 - 0.04, Math.max(V.y0 + 0.06, pos[1])), Math.min(V.z1 - 0.04, Math.max(V.z0 + 0.04, pos[2]))];
  // außen bleibt außen: nie in den Turm-Wänden, nie ins Aquarium, nie in die Glasgehege
  if (!inC && pos[0] < CT.x1 + 0.04 && pos[2] > CT.z0 - 0.04 && pos[2] < CT.z1 + 0.04 && pos[1] < CT.top + 0.06) pos[0] = CT.x1 + 0.04;
  if (pos[0] < AQ.x1 + 0.04 && pos[2] > AQ.z0 - 0.04 && pos[2] < AQ.z1 + 0.04 && pos[1] < AQ.stand + AQ.h + 0.05) pos[0] = AQ.x1 + 0.04;
  if (pos[0] > DG.x0 - 0.04 && pos[0] < DG.x1 + 0.04 && pos[2] > DG.z0 - 0.04 && pos[2] < DG.z1 + 0.04 && pos[1] < DG.cab + DG.h + 0.05) pos[0] = DG.x0 - 0.04;
  if (pos[0] > HG.x0 - 0.03 && pos[2] > HG.z0 - 0.03 && pos[1] < HG.top + 0.05 && pos[1] > 0.02) pos[0] = Math.min(pos[0], HG.x0 - 0.03);
  pos[2] = Math.min(pos[2], 2.52); pos[1] = Math.max(0.06, pos[1]);
  return { pos, target: ft, fov: s.fov, dist, inV, inC };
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
  // Bewohner aus Folge 1–7: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T ? s.tf : 0 };
  s.hut = 0;
  // Hitze durch die Lampen (warmes Grading), dann kühle Ecke
  s.heat = t < OUTRO_T ? 0.9 * UD(t, T(49) + 0.1, T(51), T(69), T(72)) : 0;
  s.dusk = 0;
  s.tb = { ...TB_FERTIG, lampOn: 1 };
  s.hg = HG_FERTIG; s.ct = ctAt(t);
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t); s.ham = hamAt(t); s.chin = chinAt(t);
  s.drag = { bob: 0.15, lookUp: 0, puff: 0.15 };
  s.axo = { look: 0.6 * UD(t, T(79), T(80), T(85), T(86)), up: 0.5 * UD(t, T(79), T(80) + 0.2, T(85), T(86)) };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', Fp = [540, 640];
  lab(T(19), T(23), { text: 'über 1 m', screen: Fp, color: ORA, scale: 1.4 });
  lab(T(29), T(34), { text: '1,75 m', sub: 'hoch', screen: Fp, color: ORA, scale: 1.4 });
  lab(T(35), T(37), { text: 'Pfosten', screen: Fp, color: '#f4e6c4', scale: 1.25 }); lab(T(38), T(40), { text: 'Gitter', screen: Fp, color: '#d0d4da', scale: 1.3 }); lab(T(41), T(45), { text: '4 Etagen', screen: Fp, color: ORA, scale: 1.3 });
  lab(T(51), T(56), { text: 'Wärmelampen', screen: Fp, color: RED, scale: 1.05 }); lab(T(56), T(60), { text: 'heiß', screen: Fp, color: RED, scale: 1.5 });
  lab(T(60), T(66), { text: 'ab 25 °C', screen: Fp, color: RED, scale: 1.4 }); lab(T(67), T(69) + 0.2, { text: 'gefährlich', screen: Fp, color: RED, scale: 1.2 });
  lab(T(73), T(77), { text: 'kühlste Ecke', screen: Fp, color: BLUE, scale: 1.15 }); lab(T(79), T(82), { text: 'Axolotl', screen: Fp, color: '#ffb6c8', scale: 1.3 }); lab(T(82), T(86), { text: '18 °C', sub: 'mögen beide', screen: Fp, color: BLUE, scale: 1.4 });
  lab(T(89), T(92), { text: 'Granit', sub: 'bleibt kühl', screen: Fp, color: '#d0d4da', scale: 1.3 });
  lab(T(98), T(102), { text: 'dichtes Fell', screen: Fp, color: ORA, scale: 1.2 }); lab(T(104), T(108), { text: 'nie nass', screen: Fp, color: BLUE, scale: 1.4 });
  lab(T(111), T(114), { text: 'feiner Sand', screen: Fp, color: '#f4e6c4', scale: 1.2 }); lab(T(115), T(117), { text: 'Glashaus', screen: Fp, color: BLUE, scale: 1.25 }); lab(T(118), T(121), { text: 'Staub bleibt drin', screen: Fp, color: GRN, scale: 1.0 });
  lab(T(127), T(131), { text: 'Frettchen', screen: Fp, color: RED, scale: 1.3 }); lab(T(134), T(137), { text: 'Fluchttier', screen: Fp, color: ORA, scale: 1.25 });
  lab(T(141), T(144), { text: 'Versteck', screen: Fp, color: GRN, scale: 1.3 }); lab(T(144), T(147), { text: '2 Ausgänge', screen: Fp, color: ORA, scale: 1.25 });
  [[T(45), T(49), 'Kletterturm'], [T(92), T(96), 'Kühlecke'], [T(121), T(125), 'Sandbad'], [T(147), OUTRO_T, 'Baumhaus']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 18 ? 0.72 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
