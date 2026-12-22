// Tier-Doku Rettungs-Reihe #5 – Degu: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Kornnatter liegt im Terrarium, Kanarienvogel in der Voliere, Kaninchen im fertigen Gehege.
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { BT, HAM, S0, RM } from './tierheim.js';
import { TOFF, TY, SOIL, TER } from './terra.js';
import { lineCoil, raise } from './snake.js';
import { V, brAt, brYaw } from './voliere.js';
import { KG, KC, COOL } from './gehege.js';
import { DG, SAND, WHEEL, RAUFE, HUT, TUN, tunAt } from './glas.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Degu“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch ein Degu nagt alles an“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'DEGU';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
const FY = KG.fy;

// ---------- Glasgehege: Bau-Fortschritt ----------
export const soilK = t => R(t, T(88), T(94) + 0.3);
export const soilY = t => DG.fy + DG.soil * soilK(t);
export const digU = t => U(t, T(95) - 0.1, T(101) + 0.25);                  // Tunnel-Grabfront 0..1

// ---------- Kornnatter (Terrarium, lokale Koordinaten in O.terra) ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t), sm = UD(t, T(50) - 0.2, T(51), T(56), T(57));
  return { line: raise(coilS(t), 0.035 + 0.1 * sm, 0.12 + 0.1 * sm), look: 0.25 * Math.sin(tf * 0.8) * (1 - sm) - 0.9 * sm, lift: 0.12 + 0.25 * sm, tongue: 0.6 + 0.4 * sm, tf, show: 1, milk: 0, sniff: sm }; }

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

// ---------- Degu ----------
const DN = ['walk', 'run', 'sniff', 'chew', 'herb', 'dig', 'rear', 'alert', 'roll', 'lookUp', 'look', 'flat', 'groom', 'shake', 'scared', 'squint', 'show', 'soil', 'sleep'];
const DD = { show: 1, sniff: 0.6 };
const MX = -PI / 2, PX = PI / 2;                       // Blick -x (zur Kamera vor der Scheibe) / +x
const IN = { x0: DG.x0 + 0.08, x1: DG.x1 - 0.08 };     // Innenraum (Laufbereich)
const HF = { x: HUT.x - 0.14 - 0.085, z: HUT.z + 0.075 }; // vor der Holzhaus-Front
const PL = { x: HUT.x + 0.26, z: HUT.z + 0.04 + 0.155 };  // vor dem Plastikhaus
const SY = DG.fy;                                     // Glasboden (vor der Erde)
const WY = WHEEL.r;
const DA = [
  // Landung → nagt am Holzhäuschen, dann am Plastikhaus
  K(0, S0.x, 0, S0.z, { rot: 0.3 }),
  K(T(15), HF.x, 0, HF.z, { tp: true, rot: PX + 0.05, chew: 1, sniff: 1 }), K(T(23) - 0.01, HF.x + 0.003, 0, HF.z + 0.005, { rot: PX, chew: 1 }),
  K(T(23), PL.x, 0, PL.z, { tp: true, rot: PI, chew: 1 }), K(T(29) - 0.01, PL.x, 0, PL.z - 0.005, { rot: PI + 0.05, chew: 1, look: 0.2 }),
  // Gehege wird gebaut: Degu sitzt davor auf dem Boden und schaut zu (macht Männchen)
  K(T(29), DG.x0 - 0.3, 0, DG.cz + 0.2, { tp: true, rot: PX - 0.5, alert: 0.4, sniff: 1 }), K(T(41), DG.x0 - 0.3, 0, DG.cz + 0.2, { rot: PX - 0.4, rear: 1, alert: 1 }),
  K(T(47), DG.x0 - 0.3, 0, DG.cz + 0.2, { rot: PX - 0.3, rear: 1, alert: 1, lookUp: 0.6 }), K(T(50) - 0.01, DG.x0 - 0.3, 0, DG.cz + 0.2, { rot: PX - 0.3, rear: 0.4, lookUp: 0.3 }),
  // im leeren Glasgehege: Schlange riecht ihn → erschrickt, duckt sich
  K(T(50), DG.cx - 0.05, SY, DG.cz - 0.15, { tp: true, rot: MX + 0.5, sniff: 1, soil: 1 }), K(T(56), DG.cx - 0.05, SY, DG.cz - 0.15, { rot: MX + 0.6, alert: 0.6, soil: 1 }),
  K(T(57), DG.cx - 0.03, SY, DG.cz - 0.13, { rot: MX + 0.9, scared: 1, alert: 1, arc: 0.03, soil: 1 }), K(T(61) - 0.01, DG.cx - 0.03, SY, DG.cz - 0.13, { rot: MX + 0.9, scared: 1, soil: 1 }),
  K(T(61), DG.cx, SY, DG.z0 + 0.3, { tp: true, rot: MX + 0.3, sniff: 1, soil: 1 }), K(T(75) - 0.01, DG.cx, SY, DG.z0 + 0.3, { rot: MX, sniff: 1, look: -0.3, soil: 1 }),
  // „Das ist das Glasgehege“: läuft an der Scheibe entlang
  K(T(75), DG.x0 + 0.1, SY, DG.z0 + 0.25, { tp: true, rot: 0.1, walk: 1, soil: 1 }), K(T(79) - 0.01, DG.x0 + 0.1, SY, DG.z1 - 0.35, { rot: 0.0, walk: 1, soil: 1 }),
  // will graben: kratzt am Glasboden
  K(T(79), DG.cx - 0.05, SY, DG.cz + 0.1, { tp: true, rot: MX + 0.4, dig: 1, soil: 1 }), K(T(88) - 0.01, DG.cx - 0.05, SY, DG.cz + 0.1, { rot: MX + 0.5, dig: 1, soil: 1 }),
  // Erde steigt: sitzt oben drauf
  K(T(88), DG.cx + 0.05, SY, DG.cz + 0.3, { tp: true, rot: MX + 0.3, alert: 0.5, soil: 1 }), K(T(95) - 0.11, DG.cx + 0.05, SY, DG.cz + 0.3, { rot: MX + 0.1, rear: 0.7, alert: 1, soil: 1 }),
  // Tunnel: Position kommt aus tunAt (siehe degAt)
  K(T(95) - 0.1, 0, 0, 0, { tp: true, rot: 0, walk: 1, tun: 1 }), K(T(102) - 0.01, 0, 0, 0, { rot: 0, walk: 1, tun: 1 }),
  // „Buddelschicht“: schaut oben aus dem zweiten Ausgang
  K(T(102), DG.x0 + 0.06, SY, TUN[TUN.length - 1][0] + 0.02, { tp: true, rot: MX + 0.3, rear: 0.5, alert: 0.8, soil: 1 }), K(T(106) - 0.01, DG.x0 + 0.06, SY, TUN[TUN.length - 1][0] + 0.02, { rot: MX + 0.1, rear: 0.7, alert: 1, soil: 1 }),
  // Fell fettig: putzt sich, schüttelt sich; Wasser mag er nicht
  K(T(106), DG.cx - 0.03, SY, DG.cz + 0.3, { tp: true, rot: MX + 0.4, groom: 1, soil: 1 }), K(T(112) - 0.01, DG.cx - 0.03, SY, DG.cz + 0.3, { rot: MX + 0.3, groom: 1, soil: 1 }),
  K(T(112), DG.cx - 0.03, SY, DG.cz + 0.3, { rot: MX + 0.3, shake: 1, soil: 1, squint: 0.5 }), K(T(116) - 0.01, DG.cx - 0.03, SY, DG.cz + 0.3, { rot: MX + 0.2, shake: 1, soil: 1, squint: 0.5 }),
  // Sandbad kommt: schaut zu, dann wälzt er sich darin
  K(T(116), SAND.x - 0.05, SY, SAND.z + 0.22, { tp: true, rot: PI - 0.3, alert: 0.6, soil: 1 }), K(T(121) - 0.01, SAND.x - 0.05, SY, SAND.z + 0.22, { rot: PI - 0.2, alert: 0.4, sniff: 1, soil: 1 }),
  K(T(121), SAND.x, SY + 0.04, SAND.z, { tp: true, rot: MX + 0.6, roll: 1, soil: 1 }), K(T(129), SAND.x + 0.01, SY + 0.04, SAND.z, { rot: MX + 0.9, roll: 1, soil: 1 }),
  K(T(129) + 0.3, SAND.x + 0.01, SY + 0.04, SAND.z, { rot: MX + 0.5, shake: 1, soil: 1 }), K(T(131) - 0.01, SAND.x + 0.01, SY + 0.04, SAND.z, { rot: MX + 0.3, sniff: 1, soil: 1 }),
  K(T(131), SAND.x + 0.02, SY + 0.04, SAND.z + 0.02, { tp: true, rot: MX + 0.4, sniff: 1, soil: 1 }), K(T(135) - 0.01, SAND.x + 0.02, SY + 0.04, SAND.z + 0.02, { rot: MX + 0.2, groom: 0.6, soil: 1 }),
  // Kaninchen bekommt Möhre: Degu schaut durch die Scheibe hinüber
  K(T(135), DG.x0 + 0.1, SY, DG.cz + 0.25, { tp: true, rot: MX - 0.4, rear: 1, alert: 1, soil: 1, look: -0.2 }), K(T(145) - 0.01, DG.x0 + 0.1, SY, DG.cz + 0.25, { rot: MX - 0.5, rear: 1, alert: 1, soil: 1, look: -0.3 }),
  // Raufe wird gebaut: sitzt davor
  K(T(145), RAUFE.x - 0.25, SY, RAUFE.z - 0.14, { tp: true, rot: MX + 0.9, alert: 0.5, lookUp: 0.3, soil: 1 }), K(T(156) - 0.01, RAUFE.x - 0.2, SY, RAUFE.z - 0.12, { rot: MX + 1.1, sniff: 1, lookUp: 0.5, soil: 1 }),
  // frisst Kräuter (Männchen an der Raufe)
  K(T(156), RAUFE.x - 0.17, SY, RAUFE.z - 0.02, { tp: true, rot: PX, rear: 0.85, chew: 1, herb: 1, soil: 1 }), K(T(160) - 0.01, RAUFE.x - 0.17, SY, RAUFE.z - 0.02, { rot: PX - 0.05, rear: 0.85, chew: 1, herb: 1, soil: 1 }),
  // den ganzen Tag wach: flitzt hin und her, macht Männchen
  K(T(160), DG.x0 + 0.12, SY, DG.z0 + 0.42, { tp: true, rot: 0.1, walk: 1, soil: 1 }), K(T(165), DG.x0 + 0.14, SY, DG.cz + 0.25, { rot: 0.1, walk: 1, soil: 1 }),
  K(T(165) + 0.25, DG.x0 + 0.15, SY, DG.cz + 0.27, { rot: MX + 0.6, rear: 1, alert: 1, soil: 1 }), K(T(168) - 0.01, DG.x0 + 0.15, SY, DG.cz + 0.27, { rot: MX + 0.5, rear: 1, alert: 1, soil: 1 }),
  K(T(168), DG.cx, SY, DG.cz - 0.3, { tp: true, rot: PI - 0.1, walk: 1, soil: 1 }), K(T(171) - 0.01, DG.cx + 0.02, SY, DG.z0 + 0.42, { rot: PI - 0.05, walk: 1, soil: 1 }),
  // Laufrad kommt: schaut zu
  K(T(171), WHEEL.x - 0.12, SY, WHEEL.z - 0.3, { tp: true, rot: 0.2, alert: 0.7, soil: 1 }), K(T(179) - 0.01, WHEEL.x - 0.12, SY, WHEEL.z - 0.3, { rot: 0.3, alert: 0.7, sniff: 1, soil: 1 }),
  // rennt im Rad
  K(T(179), WHEEL.x - 0.01, SY + 0.035 + 0.004, WHEEL.z, { tp: true, rot: PI, run: 1, soil: 1, wheel: 1 }), K(OUTRO_T, WHEEL.x - 0.01, SY + 0.035 + 0.004, WHEEL.z, { rot: PI, run: 1, soil: 1, wheel: 1 }),
];
export function degAt(t) { const c = animAt(DA, t, [...DN, 'tun', 'wheel'], DD, 0.7);
  if (c.soil > 0) c.y = lerp(c.y, soilY(t) + (c.y - SY), c.soil);
  if (c.tun > 0.5) { const u = clamp01(digU(t) * 1.04 - 0.06), p = tunAt(u), q = tunAt(Math.min(1, u + 0.02)), r = tunAt(Math.max(0, u - 0.02));
    c.x = DG.x0 + DG.t + 0.002 + DG.tx * 0.5; c.y = DG.fy + p[1] - p[2] + 0.003; c.z = p[0]; c.rot = Math.atan2(0, q[0] - r[0]) > 0 ? 0 : 0; c.pitch = Math.atan2(q[1] - r[1], q[0] - r[0]); c.walk = 1; c.flat = 0.25; }
  else c.pitch = 0;
  return c; }
export function degHead(c) { const f = 0.075 - (c.rear || 0) * 0.04; return [c.x + Math.sin(c.rot) * f, c.y + 0.07 + (c.rear || 0) * 0.06, c.z + Math.cos(c.rot) * f]; }

// ---------- Zwergkaninchen (im fertigen Gehege) ----------
const RN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint', 'carrot'];
const RD = { show: 1, sniff: 0.6 };
const RA = [
  K(0, COOL.x + 0.07, FY + COOL.t + 0.002, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.6 }),
  K(T(135), -0.62, FY, 0.95, { tp: true, rot: PX - 0.3, chew: 1, carrot: 1 }), K(T(141) - 0.01, -0.62, FY, 0.95, { rot: PX - 0.2, chew: 1, carrot: 1 }),
  K(T(141), COOL.x + 0.07, FY + COOL.t + 0.002, COOL.z + 0.01, { tp: true, rot: MX - 0.3, flat: 1, squint: 0.6, carrot: 0 }), K(OUTRO_T, COOL.x + 0.07, FY + COOL.t + 0.002, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.8 }),
];
export const kanAt = t => animAt(RA, t, RN, RD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07, c.z + Math.cos(c.rot) * f]; }

// ---------- Kanarienvogel (sitzt auf dem Ast) ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(T(100), 1, 0.5, { look: -0.3 }), BRK(OUTRO_T, 1, 0.5, { look: 0.2, puff: 0.3 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen (schläft in der Hängematte) ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const F = [K(0, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1 }), K(OUTRO_T - 0.01, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.25, curl: 1, sleep: 1 }), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f, c.y + 0.06 + up, c.z + Math.cos(c.rot) * f]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(T(90), -0.2, 0, 0.02, { rot: 0.7, rear: 0.6 }), K(T(90) + 0.01, 0.02, 0, 0.06, { tp: true, rot: 0.4, rear: 0.7, chew: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(T(90), 0.3, 0, -0.05, { rot: -0.4 }), K(T(90) + 0.01, 0.14, 0, 0.1, { tp: true, rot: -0.3, chew: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'd'/'dh' Degu (Körper/Kopf), 'k'/'kh' Kaninchen, 's' Schlangenkopf, oder [x,y,z]
const REL = (dx, dy, dz) => ['REL', dx, dy, dz];
const FACE = (d, h, ang = 0) => ['FACE', d, h, ang];        // vor dem Gesicht des Degus
const GL = [DG.cx, DG.cab + 0.3, DG.cz];                      // Glasgehege-Mitte
const SNK = [TOFF.x - 2.2, TY + 0.2, TOFF.z - 0.05];         // Schlangenkopf-Gegend (Raum)
const FRONT = (z, y = 0.82, x = 0.42) => [x, y, z];          // Kamera vor der Frontscheibe
const SLY = (y) => [DG.x0 + 0.1, y, DG.cz];
const MAIN = [
  [MAIN_T, 'dh', [HF.x - 0.06, 0.13, HF.z + 0.44], 42], [T(19), [HUT.x - 0.12, 0.1, HUT.z + 0.02], [HUT.x - 0.5, 0.26, HUT.z + 0.45], 46], [T(21), 'dh', [HF.x + 0.06, 0.09, HF.z - 0.32], 40],
  [T(23), 'dh', [PL.x + 0.42, 0.11, PL.z - 0.1], 42], [T(25), [PL.x, 0.07, PL.z - 0.05], [PL.x - 0.28, 0.15, PL.z - 0.02], 42], [T(27), [HUT.x + 0.13, 0.08, HUT.z + 0.05], [HUT.x - 0.1, 0.42, HUT.z + 0.75], 48],
  [T(29), GL, [0.05, 1.4, 0.95], 52], [T(33), 'dh', [DG.x0 - 0.75, 0.22, DG.cz + 0.5], 46], [T(36), GL, [-0.25, 1.2, 0.5], 52],
  [T(39), [DG.cx, 0.53, DG.cz], [0.1, 1.45, 0.9], 50], [T(42), [DG.cx, 0.7, DG.cz], [-0.3, 1.35, 0.3], 52], [T(44), [DG.x0, 0.8, DG.cz], [0.15, 1.2, 0.75], 50],
  [T(46), [DG.cx, 0.85, DG.cz], [-0.35, 1.55, 0.4], 52], [T(48), [DG.cx, 1.0, DG.cz], [0.1, 1.5, 0.85], 50],
  [T(50), 's', [TOFF.x - 1.55, 1.05, TOFF.z + 0.45], 44], [T(52), 's', [TOFF.x - 1.6, 1.0, TOFF.z - 0.25], 40], [T(55), 'dh', FRONT(DG.cz + 0.1, 0.72, 0.3), 44],
  [T(57), 'dh', FRONT(DG.cz - 0.4, 0.68, 0.32), 42], [T(59), 'dh', FRONT(DG.cz + 0.2, 0.66, 0.36), 40],
  [T(61), 'PAN', [-1.15, 1.45, 2.42], 56], [T(68), GL, [-0.25, 1.25, 0.6], 52],
  [T(70), [DG.x0, DG.fy + DG.low + 0.18, DG.cz], [0.25, 0.95, -0.35], 44], [T(73), [DG.x0 - 0.016, DG.fy + DG.low + 0.17, DG.cz], [0.4, 0.88, -0.5], 38],
  [T(75), GL, [-0.2, 1.25, 0.6], 50], [T(77), 'd', FRONT(DG.cz + 0.2, 0.72, 0.25), 46],
  [T(79), 'dh', FRONT(DG.cz - 0.15, 0.7, 0.32), 44], [T(82), 'd', [DG.x0 + 0.08, 0.9, DG.z1 - 0.1], 50], [T(85), 'dh', FRONT(DG.cz + 0.4, 0.7, 0.32), 42],
  [T(88), [DG.cx, 0.62, DG.cz], [0.0, 1.0, 0.15], 50], [T(91), [DG.cx, 0.62, DG.cz], [0.05, 0.8, 0.55], 50], [T(93), 'dh', FRONT(DG.cz + 0.35, 0.92, 0.3), 44],
  [T(95), 'd', REL(-0.5, 0.06, 0.1), 46], [T(97), 'd', REL(-0.48, 0.04, -0.12), 44], [T(99), 'd', REL(-0.5, 0.05, 0.12), 46], [T(101), [DG.x0, DG.fy + 0.12, DG.cz], [-0.05, 0.7, DG.cz + 0.15], 52],
  [T(102), 'dh', FRONT(-0.2, 0.86, 0.38), 42], [T(104), [DG.x0, 0.66, DG.cz], [-0.05, 0.78, DG.cz - 0.35], 52],
  [T(106), 'dh', FACE(0.42, 0.02, 0.4), 42], [T(109), 'dh', FACE(0.4, 0.0, -0.4), 40], [T(112), 'dh', FACE(0.42, 0.03, 0.3), 42], [T(114), 'd', FACE(0.52, 0.1, -0.3), 46],
  [T(116), [SAND.x, DG.sy + 0.05, SAND.z], [DG.x0 - 0.45, 1.05, SAND.z + 0.4], 46], [T(118), [SAND.x, DG.sy + 0.05, SAND.z], [DG.x0 - 0.35, 0.95, SAND.z - 0.05], 42],
  [T(121), 'd', [DG.x0 + 0.06, 0.98, SAND.z + 0.34], 48], [T(124), 'd', FRONT(SAND.z + 0.05, 0.9, 0.38), 42], [T(127), 'dh', [DG.x0 + 0.08, 0.95, SAND.z + 0.3], 44], [T(129), 'dh', FRONT(SAND.z - 0.05, 0.9, 0.4), 40],
  [T(131), [SAND.x, DG.sy + 0.05, SAND.z], [DG.x0 - 0.4, 1.05, SAND.z + 0.38], 46],
  [T(135), 'kh', [-0.24, 0.38, 0.66], 48], [T(137), 'kh', [-0.24, 0.3, 1.2], 46], [T(141), 'dh', FRONT(DG.cz + 0.25, 0.86, 0.3), 44], [T(143), [-0.55, 0.3, 0.95], [0.6, 0.95, -0.5], 50],
  [T(145), [RAUFE.x, DG.sy + 0.14, RAUFE.z], [DG.x0 - 0.3, 1.02, RAUFE.z - 0.3], 46], [T(149), [RAUFE.x, DG.sy + 0.14, RAUFE.z], FRONT(RAUFE.z - 0.2, 0.95, 0.35), 42],
  [T(152), [RAUFE.x, DG.sy + 0.15, RAUFE.z], [DG.x0 + 0.08, 0.98, RAUFE.z - 0.3], 48], [T(154), [RAUFE.x - 0.04, DG.sy + 0.18, RAUFE.z], FRONT(RAUFE.z - 0.1, 0.98, 0.42), 40],
  [T(156), 'dh', FACE(0.4, 0.02, 0.3), 42], [T(158), [RAUFE.x - 0.06, DG.sy + 0.12, RAUFE.z], FRONT(RAUFE.z - 0.25, 0.95, 0.25), 46],
  [T(160), 'd', REL(-0.5, 0.15, 0.1), 46], [T(163), 'd', REL(-0.48, 0.12, -0.2), 46], [T(165), 'dh', FACE(0.42, 0.0, 0.2), 42], [T(168), 'd', REL(-0.52, 0.16, 0.15), 46],
  [T(171), [WHEEL.x - 0.08, DG.sy + 0.1, WHEEL.z - 0.15], [DG.x0 - 0.5, 1.02, WHEEL.z - 0.35], 46], [T(174), [WHEEL.x, DG.sy + 0.18, WHEEL.z], FRONT(WHEEL.z + 0.05, 0.95, 0.32), 46],
  [T(177), [WHEEL.x - 0.03, DG.sy + 0.18, WHEEL.z], FRONT(WHEEL.z - 0.08, 0.92, 0.45), 40], [T(179), 'd', FRONT(WHEEL.z + 0.1, 0.88, 0.4), 42],
  [T(182), [WHEEL.x, DG.sy + 0.05, WHEEL.z], [WHEEL.x - 0.24, 0.84, WHEEL.z - 0.3], 42], [T(184), 'd', FRONT(WHEEL.z - 0.15, 0.9, 0.38), 44], [T(186), [WHEEL.x, DG.sy + 0.15, WHEEL.z], [DG.x0 - 0.55, 1.1, WHEEL.z - 0.45], 48],
  [T(188), GL, [-0.25, 1.3, 0.55], 52],
];
export const SHOTS = [];
const TPS = DA.filter(k => k.tp && k.t > MAIN_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, ...RA.filter(k => k.tp && k.t > MAIN_T).map(k => k.t), OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'd' || f === 'dh') { const c = degAt(t); return f === 'dh' ? degHead(c) : [c.x, c.y + 0.05, c.z]; }
  if (f === 'k' || f === 'kh') { const c = kanAt(t); return f === 'kh' ? kanHead(c) : [c.x, c.y + 0.08, c.z]; }
  if (f === 's') { const s = snakeAt(t); const h = s.line[0]; return [h[0] + TOFF.x, h[1], h[2] + TOFF.z]; }
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < FY + KG.wh + 0.02;
export const inDG = p => p[0] > DG.x0 && p[0] < DG.x1 && p[2] > DG.z0 && p[2] < DG.z1 && p[1] > DG.cab && p[1] < DG.top;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  if (s.focus === 'PAN') { const u = smooth(clamp01((toNew(t) - toNew(s.t0) - 0.15) / (toNew(s.t1) - toNew(s.t0) - 0.3))), A = [-2.55, 1.0, 1.45], B = [DG.cx, 0.75, DG.cz];
    return { pos: s.pos0, target: A.map((q, i) => lerp(q, B[i], u)), fov: s.fov, dist: 3, inV: false, inK: false, inD: false }; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  if (s.pos0[0] === 'FACE') { const c = degAt(s.t0 + 0.001), h = degHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]]; }
  else if (s.pos0[0] === 'REL') { const sd = s.k % 2 ? -1 : 1, c = Math.cos(0.35 * (s.k % 2)), sn = Math.sin(0.35 * (s.k % 2)) * sd; const [dx, , dz] = [s.pos0[1], 0, s.pos0[3]];
    base = [f0[0] + dx * c - dz * sn, f0[1] + s.pos0[2], f0[2] + dx * sn + dz * c]; }
  else { const off = s.k % 2 && !inKG(s.pos0) && !inDG(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  const inK = inKG(base), inD = inDG(base);
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (inK || inD ? 0.2 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (inK || inD ? 0.3 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (inK || inD ? 0.3 : 1) + side * d0[0] / Ld * sc * u];
  if (inK) pos = [Math.min(KG.x1 - 0.04, Math.max(KG.x0 + 0.04, pos[0])), Math.min(FY + KG.wh - 0.04, Math.max(FY + 0.08, pos[1])), Math.min(KG.z1 - 0.04, Math.max(KG.z0 + 0.04, pos[2]))];
  if (inD) pos = [Math.min(DG.x1 - 0.04, Math.max(DG.x0 + 0.04, pos[0])), Math.min(DG.top - 0.04, Math.max(soilY(t) + 0.06, pos[1])), Math.min(DG.z1 - 0.04, Math.max(DG.z0 + 0.04, pos[2]))];
  // vor dem Glasgehege nie in den Schrank/die Scheibe fahren
  if (!inD && pos[0] > DG.x0 - 0.04 && pos[0] < DG.x1 + 0.04 && pos[2] > DG.z0 - 0.04 && pos[2] < DG.z1 + 0.04 && pos[1] < DG.top + 0.05) pos[0] = DG.x0 - 0.04;
  pos[2] = Math.min(pos[2], 2.52); pos[1] = Math.max(0.06, pos[1]);
  return { pos, target: ft, fov: s.fov, dist, inV: false, inK, inD };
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
  // Bewohner aus Folge 1–4: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  // ---- Glasgehege
  const out = t >= OUTRO_T;
  const v = x => out ? 1 : x;
  s.dg = {
    cab: v(R(t, T(30), T(33))), floor: v(R(t, T(40) - 0.1, T(41) + 0.15)),
    posts: [0, 1, 2, 3].map(k => v(R(t, T(43) - 0.15 + k * 0.06, T(43) + 0.2 + k * 0.06))),
    walls: [0, 1, 2, 3].map(k => v(R(t, T(44) - 0.15 + k * 0.1, T(44) + 0.25 + k * 0.1))),
    doors: [0, 1].map(k => v(R(t, T(45) + k * 0.12, T(45) + 0.45 + k * 0.12))),
    roof: v(R(t, T(47) - 0.1, T(49) + 0.1)), lock: v(R(t, T(73), T(74))),
    soil: v(soilK(t)), dig: out ? 1 : (t < T(95) - 0.1 ? 0 : digU(t)),
    sand: v(R(t, T(117), T(118) + 0.2)), sandFill: v(R(t, T(119), T(120) + 0.2)), sandT: t >= T(121) && t < T(131) ? toNew(t) - toNew(T(121)) : -1,
    raufe: v(R(t, T(147), T(151))), hay: v(R(t, T(152), T(153) + 0.2)), herbs: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => v(R(t, T(154) - 0.1 + k * 0.05, T(154) + 0.2 + k * 0.05))),
    stand: v(R(t, T(173), T(174))), wheel: v(R(t, T(174), T(176))), spin: t >= T(179) && !out ? (toNew(t) - toNew(T(179))) : 0, bottle: v(R(t, T(41) + 0.2, T(41) + 0.5)),
    bites: [R(t, T(18), T(19)), R(t, T(19) + 0.1, T(21)), R(t, T(21), T(23))], pBite: R(t, T(24), T(27)),
    chipT: t >= T(15) && t < T(29) ? toNew(t) - toNew(T(15)) : -1, grease: UD(t, T(107), T(109), T(126), T(129)), shine: UD(t, T(129), T(129) + 0.2, T(131) + 0.3, T(134)),
  };
  s.hut = t < T(29) || out ? 1 : 0;
  s.heat = 0;
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t);
  s.drag = { bob: 0.15, lookUp: 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', Fp = [540, 640];
  lab(T(18), T(20), { text: 'nagt alles an', screen: Fp, color: RED, scale: 1.1 });
  lab(T(21), T(23), { text: 'Holz', screen: Fp, color: ORA, scale: 1.35 }); lab(T(23), T(26), { text: 'Plastik', screen: Fp, color: BLUE, scale: 1.35 });
  lab(T(34), T(39), { text: 'Glas + Metall', screen: Fp, color: BLUE, scale: 1.05 });
  lab(T(41), T(43), { text: 'Boden', screen: Fp, scale: 1.3 }); lab(T(44), T(46), { text: 'Glaswände', screen: Fp, color: BLUE, scale: 1.2 }); lab(T(47), T(50), { text: 'Gitterdach', screen: Fp, color: ORA, scale: 1.2 });
  lab(T(52), T(56), { text: 'riecht ihn', screen: Fp, color: RED, scale: 1.25 });
  lab(T(57), T(61), { text: 'Beute', screen: Fp, color: RED, scale: 1.4 });
  lab(T(64), T(69), { text: 'weit weg', screen: Fp, color: GRN, scale: 1.3 });
  lab(T(72), T(75), { text: 'Schloss', screen: Fp, color: '#ffd23a', scale: 1.35 });
  lab(T(84), T(88), { text: 'lange Gänge', screen: Fp, color: ORA, scale: 1.2 });
  lab(T(91), T(95), { text: 'tiefe Erde', screen: Fp, color: ORA, scale: 1.25 });
  lab(T(98), T(102), { text: 'Tunnel', screen: Fp, color: GRN, scale: 1.35 });
  lab(T(109), T(112), { text: 'fettig', screen: Fp, color: RED, scale: 1.35 });
  lab(T(112), T(116), { text: 'kein Wasser', screen: Fp, color: RED, scale: 1.2 });
  lab(T(122), T(126), { text: 'wälzen', screen: Fp, color: ORA, scale: 1.35 });
  lab(T(128), T(131), { text: 'sauber', screen: Fp, color: GRN, scale: 1.35 });
  lab(T(137), T(141), { text: 'Möhren', screen: Fp, color: ORA, scale: 1.35 });
  lab(T(142), T(145), { text: 'kein Zucker', screen: Fp, color: RED, scale: 1.25 });
  lab(T(152), T(154), { text: 'Heu', screen: Fp, color: '#e6d07a', scale: 1.35 }); lab(T(154), T(156), { text: 'Kräuter', screen: Fp, color: GRN, scale: 1.3 });
  lab(T(165), T(168), { text: 'den ganzen Tag', sub: 'wach', screen: Fp, color: ORA, scale: 1.05 });
  lab(T(177), T(180), { text: 'geschlossen', screen: Fp, color: BLUE, scale: 1.2 });
  lab(T(182), T(186), { text: 'Schwanz', sub: 'sicher', screen: Fp, color: GRN, scale: 1.2 });
  [[T(75), T(79), 'Glasgehege'], [T(102), T(106), 'Buddelschicht'], [T(131), T(135), 'Sandbad'], [T(156), T(160), 'Kräuterraufe'], [T(186), OUTRO_T, 'Laufrad']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 10 ? 1.0 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
