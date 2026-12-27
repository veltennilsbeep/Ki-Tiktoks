// Tier-Doku Rettungs-Reihe #9 – Meerschweinchen: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Alle Bewohner aus Folge 1–8 fertig (Chinchilla schaut aus dem Baumhaus, Hamster schläft).
// Neu: zweites Meerschweinchen, offenes Meerschweinchen-Gehege in der Raummitte (msgehege.js) mit Etage, Gemüsebar, zwei Häuschen.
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
import { CT, TREE, CT_FERTIG } from './chinturm.js';
import { MG, META, MRAMP, GB, HOUSES, MG_FERTIG, inMG } from './msgehege.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Meerschweinchen“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch ein Meerschweinchen allein …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'MEERSCHWEINCHEN';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
const KFY = KG.fy, FY = MG.fy;

// ---------- Meerschweinchen-Gehege: Bau-Fortschritt ----------
export function mgAt(t) {
  if (t >= OUTRO_T) return MG_FERTIG;
  const r = (a, b) => R(t, a, b);
  const fd = [0, 1, 2, 3, 4, 5, 6, 7].map(k => k < 3 || k === 8 ? 0 : 0);
  // Futter schwebt erst als „Bestellung“ über der Bar (Paprika, Gurke, Kräuter), fällt dann aufs Brett (siehe foodAt)
  return {
    floor: r(T(61) - 0.05, T(63) + 0.1), posts: [0, 1, 2, 3, 4, 5].map(k => r(T(64) - 0.05 + k * 0.06, T(65) + 0.1 + k * 0.06)),
    walls: [0, 1, 2, 3].map(k => r(T(65) + k * 0.1, T(66) + 0.2 + k * 0.1)),
    etaL: r(T(67), T(68) + 0.1), eta: r(T(68), T(69) + 0.15), ramp: r(T(70) - 0.05, T(71) + 0.1), bottle: r(T(72) - 0.1, T(72) + 0.15),
    gb: { board: r(T(94) - 0.1, T(95) + 0.05), rack: r(T(97) - 0.1, T(98) + 0.05), hay: r(T(98), T(98) + 0.45), roof: r(T(100) - 0.1, T(101) + 0.05), food: fd.map(() => 1) },
    houses: [0, 1].map(k => { const o = k * 0.55; return { floor: r(T(119) - 0.1 + o, T(119) + 0.15 + o), walls: [0, 1, 2, 3].map(j => r(T(119) + 0.1 + o + j * 0.07, T(120) + 0.1 + o + j * 0.07)), roof: r(T(121) - 0.05 + o * 0.6, T(121) + 0.3 + o * 0.6), hay: r(T(122) + o * 0.4, T(123) + o * 0.4) }; }),
  };
}
// Futter: ploppt einzeln in der Luft über der Bar auf (Paprika T89, Gurke T90, Kräuter T92), fällt nach dem Brett darauf
export const FOOD_POP = () => [T(89), T(90) - 0.05, T(89) + 0.2, T(90) + 0.1, T(90) + 0.2, T(92), T(92) + 0.15, T(89) + 0.35];
export const FOOD_DROP = () => T(95) + 0.15;

// ---------- Kornnatter (Terrarium, lokale Koordinaten in O.terra): riecht die Meerschweinchen, hebt den Kopf ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t), sn = UD(t, T(107) - 0.2, T(108) + 0.2, T(116), T(117));
  return { line: raise(coilS(t), 0.035 + 0.08 * sn, 0.12 + 0.06 * sn), look: 0.25 * Math.sin(tf * 0.8) * (1 - sn) + 0.45 * sn, lift: 0.12 + 0.14 * sn, tongue: 0.6 + 0.4 * sn, tf, show: 1, milk: 0, sniff: sn }; }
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

// ---------- Meerschweinchen A (gerettet, dreifarbig) + B (zweites, gold) ----------
const GN = ['walk', 'run', 'look', 'lookUp', 'chew', 'food', 'sniff', 'squeak', 'sad', 'sleep', 'flat', 'show', 'squint', 'pitch'];
const GD = { show: 1, sniff: 0.5 };
const PX = PI / 2;
const RA_ = Math.atan2(-0.06, -0.32);                        // Ramp-Richtung (nach +z abwärts) → rot 0
const HA = HOUSES[0], HB = HOUSES[1];
const HXA = (HA.x0 + HA.x1) / 2, HXB = (HB.x0 + HB.x1) / 2;
const RX = (MRAMP.x0 + MRAMP.x1) / 2, RANG = Math.atan2(META.h, MRAMP.zb - MRAMP.zt);
const GA = [
  K(0, S0.x, 0, S0.z, { rot: 0.3 }),
  // allein: traurig, still
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: 0.3, sad: 1, sniff: 0.1 }), K(T(22), S0.x, 0, S0.z, { rot: 0.2, sad: 1, sniff: 0.1, look: -0.2 }),
  K(T(25), S0.x, 0, S0.z, { rot: 0.3, sad: 0.6, look: 0.5 }), K(T(28), S0.x, 0, S0.z, { rot: 1.4, sad: 0, look: 0.3, sniff: 1 }),
  // zu zweit: quieken
  K(T(29) - 0.01, S0.x, 0, S0.z, { rot: 1.9, look: 0.1, sniff: 1 }),
  K(T(29), S0.x - 0.02, 0, S0.z + 0.02, { tp: true, rot: 2.14, sniff: 1 }), K(T(30), S0.x - 0.02, 0, S0.z + 0.02, { rot: 2.14, squeak: 1, lookUp: 0.3 }), K(T(31) + 0.1, S0.x - 0.02, 0, S0.z + 0.02, { rot: 2.14, squeak: 0, sniff: 1 }),
  K(T(34) - 0.01, S0.x - 0.02, 0, S0.z + 0.02, { rot: 2.1, squeak: 0.6, lookUp: 0.2 }),
  // Kaninchen nebenan: schauen hin, erschrecken beim Treten
  K(T(34), 0.03, 0, 1.33, { tp: true, rot: -PX + 0.15, sniff: 1, look: 0.1 }), K(T(44), 0.03, 0, 1.33, { rot: -PX + 0.05, sniff: 1, lookUp: 0.2 }),
  K(T(45) + 0.15, 0.07, 0, 1.33, { rot: -PX - 0.2, flat: 0.6, squeak: 1 }), K(T(50) - 0.01, 0.08, 0, 1.33, { rot: -PX - 0.25, flat: 0.5, squeak: 0.5 }),
  // warten hinter dem Bauplatz
  K(T(50), 0.24, 0, -0.16, { tp: true, rot: 0.15, sniff: 1, lookUp: 0.15 }), K(T(72) - 0.01, 0.24, 0, -0.16, { rot: 0.1, sniff: 1, lookUp: 0.3, look: 0.2 }),
  // „Meerschweinchen-Gehege“: oben auf der Etage
  K(T(72), 0.2, FY + META.h, META.z0 + 0.16, { tp: true, rot: 0.25, sniff: 1, lookUp: 0.2 }), K(T(76) - 0.01, 0.2, FY + META.h, META.z0 + 0.16, { rot: 0.45, sniff: 1, look: 0.2 }),
  // Vitamin C
  K(T(76), 0.2, FY, 1.18, { tp: true, rot: PX - 0.25, sniff: 1 }), K(T(83) - 0.01, 0.2, FY, 1.18, { rot: PX - 0.1, sniff: 1, squint: 0.3 }),
  K(T(83), 0.22, FY, 1.17, { tp: true, rot: PX, lookUp: 0.35, sniff: 1 }), K(T(102) - 0.01, 0.22, FY, 1.17, { rot: PX + 0.05, lookUp: 0.3, sniff: 1 }),
  // „Gemüsebar“: frisst Paprika
  K(T(102), 0.3, FY, 1.1, { tp: true, rot: PX, chew: 1, food: 1, sniff: 0 }), K(T(112) - 0.01, 0.3, FY, 1.1, { rot: PX + 0.05, chew: 1, food: 1, sniff: 0 }),
  // Kornnatter → Fluchttier: erstarrt, flach
  K(T(112), 0.17, FY, 0.98, { tp: true, rot: 0.6, flat: 0.8, squeak: 0.6, look: -0.4 }), K(T(116) - 0.01, 0.17, FY, 0.98, { rot: 0.6, flat: 0.8, squeak: 0, look: -0.5 }),
  K(T(116), 0.12, FY, 0.95, { tp: true, rot: 0.3, sniff: 1, lookUp: 0.15 }), K(T(131) - 0.01, 0.12, FY, 0.95, { rot: 0.2, sniff: 1, lookUp: 0.2 }),
  // „Verstecke“: schaut aus Häuschen A
  K(T(131), HXA, FY + 0.008, HA.z0 + 0.1, { tp: true, rot: PI, sniff: 1, look: 0.2 }), K(T(135) - 0.01, HXA, FY + 0.008, HA.z0 + 0.1, { rot: PI, sniff: 1, look: -0.2 }),
  // Popcornen
  K(T(135), 0.18, FY, 0.95, { tp: true, rot: PX - 0.2, sniff: 1 }), K(T(140), 0.18, FY, 0.95, { rot: PX, sniff: 1, look: 0.2 }), K(OUTRO_T, 0.19, FY, 0.95, { rot: PX + 0.2, sniff: 1 }),
];
const GBK = [
  HIDEK(0),
  // kommt dazu: läuft von hinten rechts zu A
  K(T(24), 0.62, 0, 0.47, { tp: true, rot: -0.5, walk: 1, sniff: 1 }), K(T(28) + 0.1, 0.46, 0, 0.8, { rot: -0.55, walk: 1, sniff: 1 }), K(T(29) - 0.01, 0.46, 0, 0.8, { rot: -0.8, sniff: 1 }),
  K(T(29), 0.45, 0, 0.84, { tp: true, rot: 2.14 - PI, sniff: 1 }), K(T(31) + 0.1, 0.45, 0, 0.84, { rot: 2.14 - PI, sniff: 1 }), K(T(32), 0.45, 0, 0.84, { rot: 2.14 - PI, squeak: 1, lookUp: 0.3 }), K(T(34) - 0.01, 0.45, 0, 0.84, { rot: 2.14 - PI, squeak: 1, lookUp: 0.2 }),
  K(T(34), 0.06, 0, 1.53, { tp: true, rot: -PX + 0.35, sniff: 1 }), K(T(44), 0.06, 0, 1.53, { rot: -PX + 0.3, sniff: 1 }),
  K(T(45) + 0.15, 0.1, 0, 1.55, { rot: -PX + 0.1, flat: 0.6, squeak: 1 }), K(T(50) - 0.01, 0.11, 0, 1.55, { rot: -PX + 0.05, flat: 0.5, squeak: 0.3 }),
  K(T(50), 0.43, 0, -0.2, { tp: true, rot: -0.2, sniff: 1, lookUp: 0.1 }), K(T(72) - 0.01, 0.43, 0, -0.2, { rot: -0.3, sniff: 1, lookUp: 0.25 }),
  // läuft die Rampe hinunter
  K(T(72), RX, FY + META.h * (1 - 0.03 / (MRAMP.zb - MRAMP.zt)) + 0.004, MRAMP.zt + 0.03, { tp: true, rot: 0, walk: 1, pitch: RANG, sniff: 1 }), K(T(76) - 0.01, RX, FY + 0.004 + 0.06 * Math.tan(RANG), MRAMP.zb - 0.06, { rot: 0, walk: 1, pitch: RANG, sniff: 1 }),
  K(T(76), 0.3, FY, 0.74, { tp: true, rot: 0.7, sniff: 1 }), K(T(83) - 0.01, 0.3, FY, 0.74, { rot: 0.6, sniff: 1, look: -0.2 }),
  K(T(83), 0.2, FY, 0.86, { tp: true, rot: PX + 0.35, lookUp: 0.3, sniff: 1 }), K(T(102) - 0.01, 0.2, FY, 0.86, { rot: PX + 0.4, lookUp: 0.35, sniff: 1 }),
  K(T(102), 0.3, FY, 1.27, { tp: true, rot: PX, chew: 1, food: 1, sniff: 0 }), K(T(112) - 0.01, 0.3, FY, 1.27, { rot: PX - 0.05, chew: 1, food: 1, sniff: 0 }),
  K(T(112), 0.3, FY, 0.76, { tp: true, rot: -0.3, flat: 0.8, squeak: 0, look: 0.3 }), K(T(116) - 0.01, 0.3, FY, 0.76, { rot: -0.3, flat: 0.8, squeak: 0.5, look: 0.4 }),
  K(T(116), 0.3, FY, 0.7, { tp: true, rot: 0.2, sniff: 1, lookUp: 0.15 }), K(T(131) - 0.01, 0.3, FY, 0.7, { rot: 0.1, sniff: 1, lookUp: 0.2 }),
  K(T(131), HXB, FY + 0.008, HB.z0 + 0.1, { tp: true, rot: PI, sniff: 1, look: -0.2 }), K(T(135) - 0.01, HXB, FY + 0.008, HB.z0 + 0.1, { rot: PI, sniff: 1, look: 0.2 }),
  K(T(135), 0.27, FY, 0.66, { tp: true, rot: -PX + 0.2, sniff: 1 }), K(T(140), 0.27, FY, 0.66, { rot: -PX, sniff: 1, look: -0.2 }), K(OUTRO_T, 0.27, FY, 0.67, { rot: -PX - 0.2, sniff: 1 }),
];
// Popcorn-Sprünge (Roh-Zeit des Starts), Dauer 0,42 s in Schnitt-Zeit
const POPA = () => [T(140), T(143) + 0.05, T(146), T(148) - 0.1], POPB = () => [T(141) + 0.1, T(144) + 0.1, T(147) - 0.05];
function popAt(t, list) { const tc = toNew(t); for (const p of list) { const u = (tc - toNew(p)) / 0.42; if (u > 0 && u < 1) return u; } return 0; }
export function gaAt(t) { const c = animAt(GA, t, GN, GD, 0.3); c.pop = popAt(t, POPA()); c.show = t >= OUTRO_T ? 0 : 1; return c; }
export function gbAt(t) { const c = animAt(GBK, t, GN, GD, 1.7); c.pop = popAt(t, POPB()); if (t >= OUTRO_T) c.show = 0; return c; }
export function gHead(c) { const f = 0.15 * (1 + 0.05 * (c.flat || 0)), cp = Math.cos(c.pitch || 0); return [c.x + Math.sin(c.rot) * f * cp, c.y + 0.085 - (c.flat || 0) * 0.02 - Math.sin(c.pitch || 0) * f + (c.pop ? Math.sin(PI * c.pop) * 0.1 : 0), c.z + Math.cos(c.rot) * f * cp]; }
// Kompatibilität für die Seite (Intro nutzt CS)
export const CS = 1.0;

// ---------- Chinchilla (fertig: schaut aus dem Baumhaus) ----------
export const CHS = 1.05;
export const chinAt = t => ({ x: TREE.x + 0.06, y: TREE.y + 0.012, z: TREE.z - TREE.d / 2 + 0.11, rot: PI + 0.05 * Math.sin(toNew(t) * 0.5), tf: toNew(t), seed: 0.4, sniff: 1, lie: 0.3, show: t < OUTRO_T ? 1 : 0, look: 0.2 * Math.sin(toNew(t) * 0.7) });
// ---------- Hamster (fertig: schläft in der Schlafkammer) ----------
const NEST = { x: 2.67, z: 1.645 };
export const hamAt = t => ({ x: NEST.x, y: HG.sy + 0.03, z: NEST.z, rot: -1.3, sleep: 1, tf: toNew(t), seed: 0.4, walk: 0, run: 0, show: t < OUTRO_T ? 1 : 0, pitch: 0, scale: 1 });
export function hamHead(c) { const f = 0.085; return [c.x + Math.sin(c.rot) * f, c.y + 0.055, c.z + Math.cos(c.rot) * f]; }
export const inHGx = p => p[0] > HG.x0 && p[0] < HG.x1 && p[2] > HG.z0 && p[2] < HG.z1;
// ---------- Degu (fertig: rennt im Laufrad) ----------
export const degAt = t => ({ x: WHEEL.x - 0.01, y: DG.fy + DG.soil + 0.035 + 0.004, z: WHEEL.z, rot: PI, run: 1, tf: toNew(t), seed: 0.7, show: t < OUTRO_T ? 1 : 0, soil: 1, wheel: 1, sniff: 0.6 });
// ---------- Schildkröte (fertig: sonnt sich) ----------
export const turtAt = t => ({ x: SUN.x, y: TB.sy + 0.014, z: SUN.z, rot: 0.55, bask: 1, sleep: 0, retract: 0, tf: toNew(t), seed: 0.4, show: t < OUTRO_T ? 1 : 0 });

// ---------- Zwergkaninchen: liegt auf der Kühlplatte; will zu den Meerschweinchen, tritt beim Spielen ----------
const RN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint', 'carrot', 'apple'];
const RD = { show: 1, sniff: 0.6 };
const MX = -PI / 2, KY = KFY + COOL.t + 0.002;
const LIE = (t, o = {}) => K(t, COOL.x + 0.07, KY, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.6, ...o });
const KX = COOL.x + 0.1;
const RA = [LIE(0), LIE(T(34) - 0.01),
  K(T(34), KX, KY, 1.36, { tp: true, rot: PX - 0.1, alert: 0.7, sniff: 1 }), K(T(41), KX + 0.02, KY, 1.37, { rot: PX, alert: 1, sniff: 1, look: 0.1 }),
  K(T(44), KX + 0.02, KY, 1.37, { rot: PX, alert: 0.4, sniff: 1, startle: 0 }), K(T(45) + 0.1, KX + 0.02, KY, 1.37, { rot: PX + 0.1, startle: 1, earsBack: 0.4 }),
  K(T(47), KX + 0.02, KY, 1.37, { rot: PX - 0.1, startle: 0, earsBack: 0.2 }), K(T(48) + 0.2, KX + 0.02, KY, 1.37, { rot: PX, startle: 1, earsBack: 0.3 }), K(T(50) - 0.01, KX + 0.02, KY, 1.37, { rot: PX, startle: 1, alert: 0.5 }),
  LIE(T(50), { tp: true }), LIE(OUTRO_T, { squint: 0.8 })];
export const kanAt = t => animAt(RA, t, RN, RD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07 + (c.alert || 0) * 0.02, c.z + Math.cos(c.rot) * f]; }

// ---------- Kanarienvogel ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(OUTRO_T, 1, 0.5, { look: -0.2, puff: 0.2 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: schläft in der Hängematte ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HM = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
const F = [HM(0), HM(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up * 1.2, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'a'/'ah' Meerschweinchen A (Körper/Kopf), 'b'/'bh' B, 'pp' Mitte zwischen beiden Köpfen, 'kh' Kaninchenkopf, 'sh' Schlangenkopf, oder [x,y,z]
// pos ['FACE', d, h, ang, wer] = vor dem Gesicht von A ('a') oder B ('b')
const FACE = (d, h, ang = 0, who = 'a') => ['FACE', d * 1.3, h, ang, who];
const GBC = [(GB.x0 + GB.x1) / 2, FY + 0.12, (GB.z0 + GB.z1) / 2], HSC = [MG.cx, FY + 0.1, HA.z0 + 0.14], MGC = [MG.cx, FY + 0.05, MG.cz];
const MAIN = [
  // allein
  [MAIN_T, 'a', [0.95, 0.72, 1.72], 46], [T(18), 'ah', FACE(0.42, 0.03, 0.45), 40], [T(20), [S0.x, 0.08, S0.z], [-0.12, 1.45, 0.25], 52], [T(22), 'ah', FACE(0.4, 0.02, -0.5), 40],
  // zweites kommt
  [T(24), [0.5, 0.08, 0.66], [0.02, 0.36, 1.42], 46], [T(27), 'pp', [1.02, 0.42, 1.45], 42],
  [T(29), 'pp', [0.74, 0.27, 1.38], 44], [T(31), 'pp', [0.02, 0.27, 0.46], 42],
  // Kaninchen
  [T(34), 'pp', [0.52, 0.5, 1.78], 48], [T(37), 'kh', [-0.22, 0.28, 1.13], 50], [T(39), 'pp', [-0.1, 0.42, 0.85], 52],
  [T(42), 'kh', [-0.24, 0.36, 1.58], 54], [T(44), [KX, 0.13, 1.37], [-0.22, 0.42, 0.82], 56], [T(46), 'pp', [0.0, 0.42, 0.85], 50], [T(48), [KX + 0.1, 0.14, 1.37], [-0.75, 0.42, 1.58], 54],
  // Bau
  [T(50), [0.33, 0.04, 0.55], [0.56, 0.85, -0.72], 54], [T(53), 'pp', [0.33, 0.25, 0.5], 46], [T(57), [-0.05, 0.1, 0.95], [0.92, 1.35, 1.62], 50],
  [T(61), MGC, [1.05, 1.15, 1.82], 50], [T(64), [MG.cx, 0.15, 0.95], [0.55, 0.58, -0.48], 50], [T(66), [0.05, 0.2, 1.4], [0.86, 0.5, 1.7], 48],
  [T(67), [MG.cx, 0.14, 0.4], [0.33, 0.62, 1.25], 52], [T(70), [0.5, 0.12, 0.76], [0.12, 0.44, 1.15], 48],
  [T(72), MGC, [0.98, 0.88, 1.6], 48],
  // Vitamin C
  [T(76), 'pp', [MG.cx, 0.75, 1.55], 50], [T(79), 'ah', [0.48, 0.42, 0.78], 42], [T(81), 'bh', FACE(0.4, 0.03, -0.4, 'b'), 40],
  [T(83), 'pp', [0.5, 0.6, 1.58], 48], [T(88), [0.5, FY + 0.18, 1.17], [0.36, 0.55, 1.62], 50],
  [T(93), GBC, [0.1, 0.52, 0.72], 48], [T(96), [0.6, 0.2, 1.17], [0.18, 0.42, 0.85], 46], [T(99), GBC, [0.12, 0.62, 0.72], 50],
  [T(102), 'pp', [0.08, 0.42, 0.78], 46], [T(104), 'ah', FACE(0.28, 0.03, 1.3), 44],
  // Kornnatter
  [T(106), 'sh', [-1.85, 1.0, 1.75], 40], [T(109), 'sh', [-1.92, 0.92, 1.22], 34],
  [T(112), 'pp', [MG.cx, 0.55, 1.5], 46], [T(114), 'ah', FACE(0.4, 0.04, 0.5), 40],
  // Häuschen
  [T(116), HSC, [0.45, 0.8, 0.5], 50], [T(119), [HXA, 0.12, 1.5], [0.36, 0.5, 0.95], 46], [T(121), [HXB, 0.12, 1.5], [0.3, 0.55, 1.0], 46],
  [T(124), [MG.cx, 0.1, 1.5], [0.42, 0.7, 0.55], 48], [T(127), HSC, [MG.cx, 0.45, 0.9], 50],
  [T(131), 'ah', FACE(0.34, 0.02, 0.2), 42], [T(133), [MG.cx, 0.12, HA.z0], [MG.cx, 0.42, 0.42], 50],
  // Popcornen
  [T(135), 'pp', [0.22, 0.55, 1.45], 48], [T(138), 'pp', [0.24, 0.62, 0.3], 46], [T(140), 'pp', [0.22, 0.6, 1.5], 46],
  [T(142), 'pp', [0.38, 0.5, 0.36], 46], [T(145), 'pp', [0.33, 1.15, -0.28], 46], [T(147), 'ah', [0.3, 0.42, 1.35], 44],
];
export const SHOTS = [];
const TPS = [...GA, ...GBK, ...RA].filter(k => k.tp && k.t > MAIN_T && k.t < OUTRO_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'a' || f === 'ah') { const c = gaAt(t); return f === 'ah' ? gHead(c) : [c.x, c.y + 0.07, c.z]; }
  if (f === 'b' || f === 'bh') { const c = gbAt(t); return f === 'bh' ? gHead(c) : [c.x, c.y + 0.07, c.z]; }
  if (f === 'pp') { const a = gHead(gaAt(t)), b = gHead(gbAt(t)); return a.map((q, i) => (q + b[i]) / 2); }
  if (f === 'kh') return kanHead(kanAt(t));
  if (f === 'sh') return snakeHead(snakeAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inHG = p => inHGx(p) && p[1] > HG.cab && p[1] < HG.top;
const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < KG.fy + KG.wh;
// Kamera im Meerschweinchen-Gehege (unterhalb der Wandoberkante): innen halten, nicht in Etage, Bar oder Häuschen
function clampMG(q, t) {
  const g = mgAt(t), top = MG.fy + MG.wh + 0.03;
  if (g.walls[0] < 0.5 || q[1] > top) return q;
  const m = 0.035; q = [Math.min(MG.x1 - m, Math.max(MG.x0 + m, q[0])), Math.max(MG.fy + 0.05, q[1]), Math.min(MG.z1 - m, Math.max(MG.z0 + m, q[2]))];
  if (g.eta > 0.5 && q[2] < META.z1 + 0.05 && q[1] < MG.fy + META.h + 0.12) q[1] = MG.fy + META.h + 0.12;
  if (g.gb.roof > 0.5 && q[0] > GB.x0 - 0.03 && q[2] > GB.z0 - 0.03 && q[2] < GB.z1 + 0.03 && q[1] < MG.fy + 0.36) q[0] = GB.x0 - 0.03;
  for (const H of HOUSES) if (g.houses[0].walls[0] > 0.5 && q[0] > H.x0 - 0.03 && q[0] < H.x1 + 0.03 && q[2] > H.z0 - 0.03 && q[1] < MG.fy + H.h + 0.12) q[2] = H.z0 - 0.03;
  return q;
}
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, inM = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  if (s.pos0[0] === 'FACE') { const c = s.pos0[4] === 'b' ? gbAt(s.t0 + 0.001) : gaAt(s.t0 + 0.001), h = gHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]];
    if (inMG(h) && mgAt(t).walls[0] > 0.5) { base = clampMG(base, t); inM = true; } }
  else { const off = s.k % 2 && !inVol(s.pos0) && !inMG(s.pos0) && !inKG(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  const inK = inKG(base);
  if (inMG(base)) inM = true;
  const inV = inVol(base);
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, tight = inV || inK || (inM && base[1] < MG.fy + MG.wh + 0.03), sc = Math.min(1, dist / 3) * 0.12 * (tight ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (tight ? 0.4 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (tight ? 0.4 : 1) + side * d0[0] / Ld * sc * u];
  if (inM) pos = clampMG(pos, t);
  if (inK) pos = [Math.min(KG.x1 - 0.04, Math.max(KG.x0 + 0.04, pos[0])), Math.min(KG.fy + KG.wh - 0.04, Math.max(KG.fy + 0.06, pos[1])), Math.min(KG.z1 - 0.04, Math.max(KG.z0 + 0.04, pos[2]))];
  // außen bleibt außen: nie im Turm, im Aquarium, in den Glasgehegen
  if (pos[0] < CT.x1 + 0.04 && pos[2] > CT.z0 - 0.04 && pos[2] < CT.z1 + 0.04 && pos[1] < CT.top + 0.06) pos[0] = CT.x1 + 0.04;
  if (pos[0] < AQ.x1 + 0.04 && pos[2] > AQ.z0 - 0.04 && pos[2] < AQ.z1 + 0.04 && pos[1] < AQ.stand + AQ.h + 0.05) pos[0] = AQ.x1 + 0.04;
  if (pos[0] > DG.x0 - 0.04 && pos[0] < DG.x1 + 0.04 && pos[2] > DG.z0 - 0.04 && pos[2] < DG.z1 + 0.04 && pos[1] < DG.cab + DG.h + 0.05) pos[0] = DG.x0 - 0.04;
  if (pos[0] > HG.x0 - 0.03 && pos[2] > HG.z0 - 0.03 && pos[1] < HG.top + 0.05 && pos[1] > 0.02) pos[0] = Math.min(pos[0], HG.x0 - 0.03);
  pos[2] = Math.min(pos[2], 2.52); pos[1] = Math.max(0.06, pos[1]);
  return { pos, target: ft, fov: s.fov, dist, inV, inC: inM };
}

// ---------- Untertitel ----------
export function wordAt(t, words) {
  for (let i = 0; i < words.length; i++) { const [w, a, b] = words[i]; const next = words[i + 1];
    const end = next ? Math.min(next[1], Math.max(b, a + 0.2) + 0.08) : b + 0.3;
    if (t >= a - 0.02 && t < end) return [w.replace(/[.,:?!…]/g, ''), a - 0.02]; }
  return ['', 0];
}

const HG_FERTIG = { cab: 1, floor: 1, posts: [1, 1, 1, 1], walls: [1, 1, 1, 1], doors: [1, 1], roof: 1, lock: 1, soil: 1, dig: 1, flakeT: -1, stand: 1, wheel: 1, corkW: 1, bear: 1, spin: 0,
  bowl: 1, bowlFill: 0.6, house: { floor: 1, walls: [1, 1, 1, 1], div: 1, roof: 1, nest: 1, seeds: 1 }, dropT: -1, corkWall: [1, 1, 1], bottle: 1, squeak: -1 };
const DG_FERTIG = { cab: 1, floor: 1, posts: [1, 1, 1, 1], walls: [1, 1, 1, 1], doors: [1, 1], roof: 1, lock: 1, soil: 1, dig: 1, sand: 1, sandFill: 1, sandT: -1, raufe: 1, hay: 1, herbs: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  stand: 1, wheel: 1, spin: 0, bottle: 1, bites: [0, 0, 0], pBite: 0, chipT: -1, grease: 0, shine: 0 };
export function stateAt(t, s, words) {
  s.time = t; s.tc = toNew(t); s.tf = s.tc;
  // Bewohner aus Folge 1–8: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T ? s.tf : 0 };
  s.hut = 0; s.heat = 0; s.dusk = 0;
  s.tb = { ...TB_FERTIG, lampOn: 1 };
  s.hg = HG_FERTIG; s.ct = CT_FERTIG; s.mg = mgAt(t);
  s.foodPop = FOOD_POP().map(a => t >= OUTRO_T ? 1 : R(t, a - 0.05, a + 0.25)); s.foodDrop = t >= OUTRO_T ? 1 : R(t, FOOD_DROP(), FOOD_DROP() + 0.3); s.foodT = t >= OUTRO_T ? 99 : toNew(t) - toNew(T(89));
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t); s.ham = hamAt(t); s.chin = chinAt(t);
  s.ga = gaAt(t); s.gb = gbAt(t);
  s.drag = { bob: 0.15, lookUp: 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  s.hearts = UD(t, T(29) + 0.1, T(30), T(33) + 0.2, T(34) - 0.05);
  s.quiek = [[T(30), T(31) + 0.1, 'a'], [T(32), T(34) - 0.05, 'b'], [T(45) + 0.05, T(47), 'a'], [T(112), T(113) + 0.2, 'a']].map(([a, b, w]) => ({ k: UD(t, a, a + 0.1, b - 0.1, b), w }));
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', PINK = '#ffb6c8', Fp = [540, 640];
  lab(T(18), T(23), { text: 'einsam', screen: Fp, color: BLUE, scale: 1.4 });
  lab(T(27), T(29), { text: 'Nr. 2', screen: Fp, color: GRN, scale: 1.4 });
  lab(T(37), T(42), { text: 'Kaninchen', screen: Fp, color: PINK, scale: 1.3 }); lab(T(45), T(50), { text: 'tritt kräftig', screen: Fp, color: RED, scale: 1.25 });
  lab(T(57), T(61), { text: 'Abstand', screen: Fp, color: BLUE, scale: 1.35 });
  lab(T(62), T(64), { text: 'Boden', screen: Fp, color: '#f4e6c4', scale: 1.3 }); lab(T(65), T(67), { text: 'Wände', screen: Fp, color: '#8fd3c0', scale: 1.3 }); lab(T(68), T(72), { text: 'Etage + Rampe', screen: Fp, color: ORA, scale: 1.1 });
  lab(T(78), T(83), { text: 'kein Vitamin C', screen: Fp, color: RED, scale: 1.1 });
  lab(T(86), T(89), { text: 'jeden Tag frisch', screen: Fp, color: GRN, scale: 1.0 });
  lab(T(89), T(90) + 0.05, { text: 'Paprika', screen: Fp, color: RED, scale: 1.3 }); lab(T(90) + 0.05, T(92), { text: 'Gurke', screen: Fp, color: GRN, scale: 1.3 }); lab(T(92), T(93) + 0.2, { text: 'Kräuter', screen: Fp, color: GRN, scale: 1.3 });
  lab(T(94), T(96), { text: 'Brett', screen: Fp, color: '#f4e6c4', scale: 1.3 }); lab(T(97), T(99), { text: 'Heuraufe', screen: Fp, color: '#e3cf7a', scale: 1.25 }); lab(T(100), T(102), { text: 'Dach', screen: Fp, color: RED, scale: 1.3 });
  lab(T(108), T(112), { text: 'Kornnatter', screen: Fp, color: ORA, scale: 1.25 }); lab(T(113), T(116), { text: 'Fluchttiere', screen: Fp, color: ORA, scale: 1.25 });
  lab(T(121), T(124), { text: 'voller Heu', screen: Fp, color: '#e3cf7a', scale: 1.25 }); lab(T(126), T(131), { text: 'Eingang', sub: 'weg von der Schlange', screen: Fp, color: GRN, scale: 1.15 });
  lab(T(139), T(145), { text: 'vor Freude', screen: Fp, color: ORA, scale: 1.3 });
  [[T(72), T(76), 'Meerschweinchen-Gehege'], [T(102), T(106), 'Gemüsebar'], [T(131), T(135), 'Verstecke'], [T(145), OUTRO_T, 'Popcornen']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 18 ? 0.72 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
