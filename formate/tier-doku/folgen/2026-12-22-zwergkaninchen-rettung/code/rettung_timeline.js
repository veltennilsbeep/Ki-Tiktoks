// Tier-Doku Rettungs-Reihe #4 – Zwergkaninchen: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Kornnatter liegt fertig im Terrarium, Kanarienvogel sitzt in der fertigen Voliere.
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { BT, HAM, S0, RM } from './tierheim.js';
import { TOFF, TY, SOIL } from './terra.js';
import { lineCoil, raise } from './snake.js';
import { V, brAt, brYaw } from './voliere.js';
import { KG, KC, KDOOR, ETA, RAMP, HAY, DIG, HIDE, COOL, WAT, SCAGE } from './gehege.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen (Intro + Übergang in SCHNITT-Zeit, Rest in Roh-Zeit) ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Zwergkaninchen“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch ein Kaninchen will rennen …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'ZWERGKANINCHEN';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
const FY = KG.fy;

// ---------- Kornnatter (fertig im Terrarium, liegt eingerollt) ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t); return { line: raise(coilS(t), 0.035, 0.12), look: 0.25 * Math.sin(tf * 0.8), lift: 0.12, tongue: 0.6, tf, show: 1, milk: 0 }; }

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
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || a.run || b.run || a.hop || b.hop) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu) + (b.arc || 0) * Math.sin(PI * su); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}

// ---------- Zwergkaninchen ----------
const RN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint'];
const RD = { show: 1, sniff: 0.6 };
const PX = PI / 2, MX = -PI / 2;                       // Blick +x / -x
const RY = FY + ETA.h + 0.006;                          // Etage oben
const rampP = u => [lerp(RAMP.x1 - 0.04, RAMP.x0 + 0.03, u), FY + 0.012 + (ETA.h - 0.004) * clamp01((lerp(RAMP.x1 - 0.04, RAMP.x0 + 0.03, u) - RAMP.x1) / (RAMP.x0 - RAMP.x1)), (RAMP.z0 + RAMP.z1) / 2];
const SC = { x: SCAGE.x, y: 0.044, z: SCAGE.z };
const RA = [
  // Landung im Zimmer → hoppelt los, schlägt Haken
  K(0, S0.x, 0, S0.z, { rot: 0.3 }), K(T(17), S0.x + 0.02, 0, S0.z + 0.02, { rot: 0.5, alert: 0.4 }),
  K(T(18), S0.x + 0.06, 0, S0.z + 0.05, { rot: 0.7, hop: 1 }), K(T(20), 0.75, 0, 1.4, { rot: 0.7, hop: 1 }),
  K(T(21), 0.8, 0, 1.42, { rot: -0.9, hop: 1 }), K(T(22) + 0.2, 0.95, 0, 0.75, { rot: -0.3, hop: 1 }), K(TE(22), 0.97, 0, 0.7, { rot: 0.6, hop: 0, alert: 0.3 }),
  // im kleinen Käfig: sitzt, Ohren stoßen oben an, will hoppeln, geht nicht
  K(T(23), SC.x, SC.y, SC.z, { tp: true, rot: 0.4, look: 0.3 }), K(T(28), SC.x + 0.01, SC.y, SC.z, { rot: 0.5, look: -0.3, alert: 0.6 }),
  K(T(29), SC.x + 0.03, SC.y, SC.z + 0.01, { rot: 0.6, startle: 0.25, earsBack: 0.5 }), K(T(31), SC.x + 0.04, SC.y, SC.z + 0.01, { rot: 0.7, earsBack: 0.7, squint: 0.3 }),
  K(T(32), SC.x + 0.04, SC.y, SC.z + 0.01, { tp: true, rot: -1.1, look: 0.2 }), K(T(51) - 0.01, SC.x + 0.04, SC.y, SC.z + 0.01, { rot: -1.3, look: -0.3, alert: 0.4 }),
  // im Gehege: Frettchen kommt → erstarrt, Ohren angelegt, duckt sich
  K(T(51), -0.6, FY, 0.62, { tp: true, rot: PX - 0.2, sniff: 1 }), K(T(53), -0.6, FY, 0.62, { rot: PX, alert: 1 }),
  K(T(54), -0.75, FY, 0.66, { rot: PX + 0.2, earsBack: 1, flat: 0.25, startle: 0.6, arc: 0.03 }), K(T(56), -0.78, FY, 0.68, { rot: PX + 0.2, earsBack: 1, flat: 0.3 }),
  K(T(61), -0.78, FY, 0.68, { rot: PX + 0.15, earsBack: 0.4, flat: 0.1 }), K(T(67) - 0.01, -0.76, FY, 0.7, { rot: PX, sniff: 1 }),
  // „Das ist das Gehege“: hoppelt die Rampe hoch auf die Etage
  K(T(67), ...rampP(0), { tp: true, rot: MX, hop: 1 }), K(T(69), ...rampP(1), { rot: MX, hop: 1 }), K(T(69) + 0.25, ETA.x1 - 0.2, RY, (ETA.z0 + ETA.z1) / 2 - 0.05, { rot: MX + 0.5, hop: 0.6 }),
  K(T(71) - 0.01, ETA.x1 - 0.22, RY, (ETA.z0 + ETA.z1) / 2 - 0.04, { rot: PX + 0.3, alert: 0.4 }),
  // Zähne wachsen
  K(T(71), -0.72, FY, 0.72, { tp: true, rot: PX - 0.2, sniff: 1 }), K(T(73), -0.72, FY, 0.72, { rot: PX - 0.1, teeth: 0.2 }), K(T(76) + 0.2, -0.72, FY, 0.72, { rot: PX - 0.1, teeth: 1 }),
  K(T(77) - 0.01, -0.72, FY, 0.72, { rot: PX - 0.1, teeth: 1, look: 0.3 }),
  // Heuraufe wird gebaut: schaut zu (dreht sich zur Rückwand)
  K(T(77), -0.98, FY, 0.78, { tp: true, rot: PI - 0.6, teeth: 1, lookUp: 0.3 }), K(T(86) - 0.01, -0.98, FY, 0.76, { rot: PI - 0.7, teeth: 1, lookUp: 0.4, sniff: 1 }),
  // frisst Heu: Zähne schleifen sich ab
  K(T(86), HAY.x + 0.02, FY, KG.z0 + 0.25, { tp: true, rot: PI, chew: 1, hay: 1, teeth: 1, lookUp: 0.35 }), K(T(91), HAY.x + 0.02, FY, KG.z0 + 0.25, { rot: PI - 0.1, chew: 1, hay: 1, teeth: 0.3, lookUp: 0.35 }),
  K(T(93), HAY.x + 0.03, FY, KG.z0 + 0.26, { rot: PI - 0.2, chew: 1, hay: 1, teeth: 0, lookUp: 0.3 }), K(T(97) - 0.01, HAY.x + 0.03, FY, KG.z0 + 0.26, { rot: PI - 0.25, chew: 1, hay: 1, lookUp: 0.3 }),
  // buddelt im Einstreu
  K(T(97), -1.4, FY, 0.98, { tp: true, rot: PX - 0.5, dig: 1 }), K(T(106) - 0.01, -1.38, FY, 0.98, { rot: PX - 0.4, dig: 1 }),
  // Buddelkiste wird gebaut: schaut zu
  K(T(106), -1.1, FY, 0.72, { tp: true, rot: -0.7, alert: 0.5, look: -0.2 }), K(T(115) - 0.01, -1.1, FY, 0.72, { rot: -0.8, alert: 0.4, look: 0.3 }),
  // gräbt in der Erde
  K(T(115), (DIG.x0 + DIG.x1) / 2 - 0.06, FY + 0.016 + 0.1, (DIG.z0 + DIG.z1) / 2, { tp: true, rot: PX - 0.5, dig: 1 }), K(T(127) - 0.01, (DIG.x0 + DIG.x1) / 2 - 0.05, FY + 0.016 + 0.1, (DIG.z0 + DIG.z1) / 2, { rot: PX - 0.4, dig: 1 }),
  // Kanarienvogel singt: Kaninchen sitzt ruhig (wird erst bei „schreckhaft“ gezeigt), dann Schreck-Sprung
  K(T(127), -0.55, FY, 0.95, { tp: true, rot: PX + 0.4, groom: 1 }), K(T(134) - 0.01, -0.55, FY, 0.95, { rot: PX + 0.4, groom: 1 }),
  K(T(134), -0.55, FY, 0.95, { rot: PX + 0.4, alert: 0.8 }), K(T(136), -0.6, FY, 0.98, { rot: PX + 0.6, startle: 1, alert: 1, arc: 0.06 }), K(T(138) - 0.01, -0.62, FY, 0.98, { rot: PX + 0.7, alert: 1, earsBack: 0.3 }),
  // Versteck wird gebaut: sitzt daneben
  K(T(138), -0.5, FY, 0.62, { tp: true, rot: MX + 0.6, alert: 0.6 }), K(T(145) - 0.01, -0.5, FY, 0.62, { rot: MX + 0.4, alert: 0.3, look: 0.3 }),
  // hoppelt hinein (Eingang x0-Seite) … und schaut am anderen Ausgang heraus
  K(T(145), HIDE.x0 - 0.3, FY, (HIDE.z0 + HIDE.z1) / 2, { tp: true, rot: PX, alert: 0.5 }), K(T(146), HIDE.x0 - 0.26, FY, (HIDE.z0 + HIDE.z1) / 2, { rot: PX, hop: 1 }), K(T(149), HIDE.x0 + 0.08, FY, (HIDE.z0 + HIDE.z1) / 2, { rot: PX, hop: 1 }), K(T(149) + 0.15, HIDE.x0 + 0.1, FY, (HIDE.z0 + HIDE.z1) / 2, { rot: PX }),
  K(T(150), HIDE.x1 - 0.12, FY, (HIDE.z0 + HIDE.z1) / 2, { tp: true, rot: PX, sniff: 1, flat: 0.1 }), K(T(155) - 0.01, HIDE.x1 - 0.1, FY, (HIDE.z0 + HIDE.z1) / 2, { rot: PX + 0.1, sniff: 1, look: 0.4 }),
  // Wärme: liegt hechelnd, Ohren angelegt
  K(T(155), -0.5, FY, 1.3, { tp: true, rot: MX + 0.5, pant: 1, earsBack: 0.8, flat: 0.35, squint: 0.4 }), K(T(169) - 0.01, -0.52, FY, 1.3, { rot: MX + 0.5, pant: 1, earsBack: 0.8, flat: 0.4, squint: 0.5 }),
  // Kühlplatte: legt sich lang aus
  K(T(169), -0.42, FY, 0.98, { tp: true, rot: 0.15, pant: 1, earsBack: 0.6, flat: 0.2 }), K(T(174) - 0.01, -0.42, FY, 0.98, { rot: 0.2, pant: 1, earsBack: 0.6, flat: 0.2, look: 0.4 }),
  K(T(174), COOL.x + 0.02, FY, 0.98, { rot: 0.2, hop: 0.7 }), K(T(176), COOL.x + 0.02, FY + COOL.t + 0.002, COOL.z - 0.01, { rot: 0.0, hop: 0.7 }),
  K(T(177), COOL.x + 0.03, FY + COOL.t + 0.002, COOL.z, { rot: MX + 0.4, pant: 0.5 }), K(T(178) + 0.2, COOL.x + 0.06, FY + COOL.t + 0.002, COOL.z, { rot: MX + 0.4, flat: 1, squint: 0.5 }), K(OUTRO_T, COOL.x + 0.06, FY + COOL.t + 0.002, COOL.z, { rot: MX + 0.4, flat: 1, squint: 0.8 }),
];
export const kanAt = t => animAt(RA, t, RN, RD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07 + Math.sin(PI * Math.min(1, c.startle || 0)) * 0.12, c.z + Math.cos(c.rot) * f]; }

// ---------- Kanarienvogel (fertig in der Voliere, singt bei „Kanarienvogel singt“) ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(T(128), 1, 0.5, { look: -0.2 }), BRK(T(129), 1, 0.5, { tp: true, sing: 1, head: -0.15 }), BRK(T(134), 1, 0.5, { sing: 1, head: -0.15 }), BRK(T(134) + 0.01, 1, 0.5, { tp: true, sing: 0, look: 0.3 }), BRK(OUTRO_T, 1, 0.5, { look: -0.3 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const FWX = KG.x1 + 0.22, FWZ = 0.55;                // vor der Vorderwand (links der Tür)
const F = [
  K(0, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1 }), K(T(51) - 0.01, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.25, curl: 1, sleep: 1 }),
  // „Frettchen jagt Kaninchen“: rennt zum Gehege, klettert am Gitter hoch
  K(T(51), 0.65, 0, 0.35, { tp: true, rot: -1.75, run: 1, sniff: 1 }), K(T(53), FWX + 0.1, 0, FWZ, { rot: -PI / 2, run: 1, sniff: 1 }),
  K(T(53) + 0.25, FWX - 0.02, 0, FWZ, { rot: -PI / 2, rear: 1, lookUp: 0.6, sniff: 1 }), K(T(56), FWX - 0.03, 0.2, FWZ, { rot: -PI / 2, rear: 1, lookUp: 0.2, sniff: 1 }),
  K(T(59), FWX - 0.03, 0.24, FWZ, { rot: -PI / 2, rear: 1, lookUp: 0.2, sniff: 1 }), K(T(60) + 0.2, FWX + 0.02, 0, FWZ + 0.02, { rot: -PI / 2 + 0.2, sit: 1, lookUp: 0.6 }),
  K(T(67) - 0.01, FWX + 0.04, 0, FWZ + 0.04, { rot: -PI / 2 + 0.3, sit: 1, lookUp: 0.5, sad: 0.6 }),
  K(T(67), HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { tp: true, rot: 0.2, curl: 1, sleep: 1 }), K(OUTRO_T - 0.01, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.25, curl: 1, sleep: 1 }),
  HIDEK(OUTRO_T, { tp: true }),
];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f, c.y + 0.06 + up, c.z + Math.cos(c.rot) * f]; }
// Rennmäuse (oben auf dem Regal)
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(T(90), -0.2, 0, 0.02, { rot: 0.7, rear: 0.6 }), K(T(90) + 0.01, 0.02, 0, 0.06, { tp: true, rot: 0.4, rear: 0.7, chew: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(T(90), 0.3, 0, -0.05, { rot: -0.4 }), K(T(90) + 0.01, 0.14, 0, 0.1, { tp: true, rot: -0.3, chew: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'k'/'kh' Kaninchen (Körper/Kopf), 'f'/'fh' Frettchen, 'c'/'ch' Kanarienvogel, 'd' Bartagame, oder [x,y,z]
// pos: [x,y,z] fest | ['REL', dx, dy, dz] relativ zum Ziel beim Schnitt
const REL = (dx, dy, dz) => ['REL', dx, dy, dz];
const FACE = (d, h, ang = 0) => ['FACE', d, h, ang];        // vor dem Gesicht des Kaninchens (Abstand, Höhe über dem Kopf, Winkel zur Blickrichtung)
const GM = [KC.x, 0.2, KC.z];                         // Gehege-Mitte
const HZ = (HIDE.z0 + HIDE.z1) / 2;
const MAIN = [
  [MAIN_T, 'k', REL(0.45, 0.2, 0.5), 46], [T(18), 'k', REL(-0.5, 0.25, 0.45), 50], [T(20), 'k', REL(0.55, 0.3, -0.35), 52], [T(21), 'k', REL(-0.4, 0.2, -0.45), 48],
  [T(23), [SC.x, 0.15, SC.z], REL(0.5, 0.32, 0.55), 46], [T(26), 'kh', REL(0.3, 0.06, 0.32), 44], [T(29), [SC.x, 0.15, SC.z], REL(-0.45, 0.2, 0.45), 46],
  [T(32), [-0.35, 0.08, 0.95], [1.0, 1.3, 1.55], 54], [T(36), [SC.x, 0.15, SC.z], REL(-0.4, 0.25, 0.4), 46],
  [T(41), [KC.x, 0.04, KC.z], [0.2, 1.2, 1.9], 54], [T(43), [KG.x1, 0.1, KG.z1], [0.35, 0.55, 2.0], 48],
  [T(44), [KC.x, 0.25, KC.z], [0.45, 1.1, -0.45], 54], [T(46), [KG.x0, 0.3, KC.z], [-0.4, 0.9, 1.95], 52],
  [T(47), [(ETA.x0 + ETA.x1) / 2, 0.22, (ETA.z0 + ETA.z1) / 2], [0.2, 1.45, 1.2], 50], [T(49), [RAMP.x1 - 0.15, 0.2, RAMP.z1], [-0.25, 0.95, 1.3], 52],
  [T(51), 'f', REL(0.5, 0.3, 0.55), 50], [T(53), [FWX - 0.05, 0.35, FWZ], [0.55, 0.45, 1.05], 50], [T(54), 'kh', FACE(0.38, 0.05, 0.3), 46],
  [T(56), [KC.x, 0.45, KC.z], [0.6, 1.25, 1.6], 54], [T(58), [KC.x, 0.6, KC.z], [0.45, 1.05, -0.35], 54], [T(60), 'fh', REL(0.4, 0.1, 0.35), 46],
  [T(62), [KG.x1, 0.4, KDOOR.z1], [0.35, 0.62, 1.55], 44], [T(65), [KG.x1 + 0.03, FY + KG.wh * 0.6, KDOOR.z1], [0.12, 0.6, 1.45], 40],
  [T(67), [KC.x, 0.2, KC.z], [0.75, 1.35, 1.85], 56],
  [T(71), 'kh', FACE(0.36, 0.0, 0.35), 46], [T(74), 'kh', FACE(0.3, -0.02, -0.3), 42],
  [T(77), [HAY.x, 0.3, KG.z0], [-0.45, 0.5, 1.05], 52], [T(81), [HAY.x, 0.3, KG.z0], [-0.62, 0.45, 0.95], 50], [T(83), [HAY.x, 0.32, KG.z0], [-0.4, 0.5, 0.85], 46],
  [T(86), 'kh', [-0.28, 0.3, 0.64], 50], [T(89), 'kh', [-0.9, 0.24, 0.5], 46], [T(93), [HAY.x, 0.24, KG.z0 + 0.15], [-0.3, 0.5, 1.15], 52],
  [T(97), 'k', FACE(0.45, 0.15, 0.6), 48], [T(101), 'kh', FACE(0.42, 0.08, -0.5), 46],
  [T(106), [(DIG.x0 + DIG.x1) / 2, 0.1, (DIG.z0 + DIG.z1) / 2], [-0.95, 0.5, 1.15], 50], [T(110), [(DIG.x0 + DIG.x1) / 2, 0.12, (DIG.z0 + DIG.z1) / 2], [-0.85, 0.48, 1.5], 50],
  [T(115), 'k', FACE(0.45, 0.2, 0.5), 48], [T(119), 'kh', FACE(0.48, 0.12, -0.4), 50], [T(123), [(DIG.x0 + DIG.x1) / 2, 0.12, (DIG.z0 + DIG.z1) / 2], [-0.85, 0.5, 1.0], 54],
  [T(127), 'ch', [0.98, 1.42, 2.02], 50], [T(130), 'ch', [1.28, 1.35, 2.0], 50], [T(132), 'ch', [0.15, 1.2, 2.02], 46],
  [T(134), 'k', [-0.28, 0.3, 0.7], 50], [T(136), 'kh', [-0.3, 0.25, 1.25], 46],
  [T(138), [(HIDE.x0 + HIDE.x1) / 2, 0.12, HZ], [-0.4, 0.5, 1.45], 52], [T(142), [(HIDE.x0 + HIDE.x1) / 2, 0.12, HZ], [-0.35, 0.48, 0.45], 50], [T(144), [(HIDE.x0 + HIDE.x1) / 2, 0.14, HZ], [-1.5, 0.5, 1.45], 50],
  [T(145), 'k', [-1.2, 0.33, 1.42], 50], [T(150), [HIDE.x1, 0.12, HZ], [-0.36, 0.2, 1.08], 44], [T(152), [(HIDE.x0 + HIDE.x1) / 2, 0.14, HZ], [-0.32, 0.5, 0.5], 50],
  [T(155), [BT.x1 - 0.35, BT.cab + 0.4, (BT.z0 + BT.z1) / 2], [1.05, 1.25, -0.85], 50], [T(159), [BT.x1 - 0.35, BT.cab + 0.5, (BT.z0 + BT.z1) / 2], [0.2, 1.35, -1.0], 48],
  [T(164), 'kh', FACE(0.36, 0.06, 0.3), 46], [T(167), 'k', FACE(0.45, 0.2, -0.6), 48],
  [T(169), [COOL.x + 0.02, 0.1, COOL.z - 0.15], [-1.0, 0.45, 1.45], 48], [T(172), [COOL.x, 0.08, COOL.z], [-0.95, 0.42, 1.1], 46],
  [T(174), 'k', [-1.0, 0.4, 1.3], 48], [T(177), 'kh', FACE(0.36, 0.06, 0.4), 46], [T(180), 'k', [-0.95, 0.36, 1.08], 48],
  [T(182), 'k', [-0.92, 0.44, 1.62 - 0.06], 52],
];
export const SHOTS = [];
const TPS = RA.filter(k => k.tp && k.t > MAIN_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, ...F.filter(k => k.tp && k.t > MAIN_T).map(k => k.t), OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'k' || f === 'kh') { const c = kanAt(t); return f === 'kh' ? kanHead(c) : [c.x, c.y + 0.08 + Math.sin(PI * Math.min(1, c.startle || 0)) * 0.1, c.z]; }
  if (f === 'c' || f === 'ch') { const c = canAt(t); return f === 'ch' ? canHead(c) : [c.x, c.y + 0.06, c.z]; }
  if (f === 'f' || f === 'fh') { const a = ferAt(t); return f === 'fh' ? headPos(a) : [a.x, a.y + 0.05 + (a.rear || 0) * 0.08, a.z]; }
  if (f === 'd') return [BT.x1 - 0.35, BT.cab + 0.2, (BT.z0 + BT.z1) / 2 - 0.05];
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
// Kamera im Gehege (unter dem Deckel) bzw. in der Voliere -> nur kleine Bewegung, innen festhalten
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < FY + KG.wh + 0.02;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  if (s.pos0[0] === 'FACE') { const c = kanAt(s.t0 + 0.001), h = kanHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]]; }
  else if (s.pos0[0] === 'REL') { const sd = s.k % 2 ? -1 : 1, c = Math.cos(0.35 * (s.k % 2)), sn = Math.sin(0.35 * (s.k % 2)) * sd; const [dx, , dz] = [s.pos0[1], 0, s.pos0[3]];
    base = [f0[0] + dx * c - dz * sn, f0[1] + s.pos0[2], f0[2] + dx * sn + dz * c]; }
  else { const off = s.k % 2 && !inKG(s.pos0) && !inVol(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  const kIn = (s.focus === 'k' || s.focus === 'kh') && (() => { const c = kanAt(t); return inKG([c.x, c.y + 0.1, c.z]); })() && t > T(51);
  const inK = inKG(base) || (s.pos0[0] === 'FACE' && kIn), inV = inVol(base);
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (inK || inV ? 0.2 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (inK || inV ? 0.3 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (inK || inV ? 0.3 : 1) + side * d0[0] / Ld * sc * u];
  if (inK) pos = [Math.min(KG.x1 - 0.04, Math.max(KG.x0 + 0.04, pos[0])), Math.min(FY + KG.wh - 0.04, Math.max(FY + 0.08, pos[1])), Math.min(KG.z1 - 0.04, Math.max(KG.z0 + 0.04, pos[2]))];
  if (inV) pos = [Math.min(V.x1 - 0.04, Math.max(V.x0 + 0.04, pos[0])), Math.min(V.y1 - 0.05, Math.max(V.y0 + 0.06, pos[1])), Math.min(V.z1 - 0.04, Math.max(V.z0 + 0.04, pos[2]))];
  pos[2] = Math.min(pos[2], 2.52); pos[1] = Math.max(0.12, pos[1]);
  return { pos, target: ft, fov: s.fov, dist, inV, inK };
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
  // Bewohner aus Folge 1–3: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  // ---- Gehege
  s.cage = R(t, T(26), T(26) + 0.25) * (t < T(51) ? 1 : 0);
  s.kFloor = R(t, T(42), T(43) + 0.1);
  s.kPosts = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => R(t, T(45) - 0.2 + k * 0.05, T(45) + 0.15 + k * 0.05));
  s.kWalls = [0, 1, 2, 3, 4].map(k => R(t, T(46) - 0.1 + k * 0.1, T(46) + 0.3 + k * 0.1)); s.kDoor = R(t, T(46) + 0.35, T(46) + 0.6);
  s.kEtaL = R(t, T(48), T(49)); s.kEta = R(t, T(49) + 0.1, T(50)); s.kRamp = R(t, T(50), T(50) + 0.35); s.kWater = R(t, T(50) + 0.2, T(50) + 0.45);
  s.kLid = R(t, T(58), T(60)); s.kLock = R(t, T(65), T(65) + 0.3);
  s.hay = { back: R(t, T(80), T(80) + 0.3), sides: [0, 1].map(k => R(t, T(80) + 0.2 + k * 0.1, T(80) + 0.5 + k * 0.1)), bars: R(t, T(81), T(81) + 0.4), roof: R(t, T(82), T(82) + 0.3), fill: R(t, T(83), T(85) + 0.2) };
  s.hayT = t >= T(83) && t < T(86) ? toNew(t) - toNew(T(83)) : -1;
  s.dig = { base: R(t, T(108), T(108) + 0.25), walls: [0, 1, 2, 3].map(k => R(t, T(109) - 0.1 + k * 0.1, T(109) + 0.25 + k * 0.1)), soil: R(t, T(110) + 0.1, T(111) + 0.3) };
  s.chipT = t >= T(97) && t < T(106) ? toNew(t) - toNew(T(97)) : -1;
  s.crumbT = t >= T(115) && t < T(127) ? toNew(t) - toNew(T(115)) : -1;
  s.hide = { floor: R(t, T(141), T(141) + 0.2), walls: [0, 1, 2, 3].map(k => R(t, T(142) + k * 0.1, T(142) + 0.35 + k * 0.1)), roof: R(t, T(143) + 0.1, T(144)) };
  s.cool = R(t, T(172), T(173)); s.frostT = t >= T(172) && t < OUTRO_T ? toNew(t) - toNew(T(172)) : -1;
  s.heat = R(t, T(156), T(158)) * (1 - R(t, T(169), T(172)));
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t);
  const bt = t > T(155) && t < T(161);
  s.drag = { bob: bt ? 0.6 : 0.15, lookUp: bt ? 0.4 : 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = t >= T(129) && t < T(134) ? toNew(t) - toNew(T(129)) : -1;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', Fp = [540, 640];
  lab(T(19), T(20), { text: 'rennen', screen: Fp, color: GRN, scale: 1.35 }); lab(T(21), T(23), { text: 'Haken', sub: 'schlagen', screen: Fp, color: GRN, scale: 1.25 });
  lab(T(28), T(32), { text: 'zu klein', screen: Fp, color: RED, scale: 1.35 });
  lab(T(37), T(41), { text: 'mitten im Zimmer', screen: Fp, color: ORA, scale: 0.95 });
  lab(T(42), T(44), { text: 'Boden', screen: Fp, scale: 1.3 }); lab(T(45), T(47), { text: 'Wände', screen: Fp, color: ORA, scale: 1.3 }); lab(T(48), T(51), { text: '2. Etage', screen: Fp, color: BLUE, scale: 1.3 });
  lab(T(53), T(56), { text: 'Jäger', screen: Fp, color: RED, scale: 1.4 });
  lab(T(58), T(61), { text: 'Gitterdeckel', screen: Fp, color: BLUE, scale: 1.05 });
  lab(T(64), T(67), { text: 'Schloss', screen: Fp, color: '#ffd23a', scale: 1.35 });
  lab(T(73), T(77), { text: 'wachsen', sub: 'jeden Tag', screen: Fp, color: RED, scale: 1.25 });
  lab(T(83), T(86), { text: 'immer voll', screen: Fp, color: GRN, scale: 1.25 });
  lab(T(88), T(93), { text: 'Zähne', sub: 'schleifen ab', screen: Fp, color: GRN, scale: 1.2 });
  lab(T(99), T(103), { text: 'buddeln', screen: Fp, color: ORA, scale: 1.35 });
  lab(T(110), T(115), { text: 'Erde', screen: Fp, color: ORA, scale: 1.4 });
  lab(T(119), T(123), { text: 'erlaubt', screen: Fp, color: GRN, scale: 1.35 });
  lab(T(130), T(134), { text: 'laut', screen: Fp, color: RED, scale: 1.4 });
  lab(T(136), T(138), { text: 'schreckhaft', screen: Fp, color: RED, scale: 1.15 });
  lab(T(144), T(146), { text: '2 Ausgänge', screen: Fp, color: BLUE, scale: 1.2 });
  lab(T(148), T(151), { text: 'Fluchtweg', screen: Fp, color: GRN, scale: 1.25 });
  lab(T(157), T(161), { text: 'Wärmelampe', screen: Fp, color: ORA, scale: 1.15 });
  lab(T(165), T(169), { text: 'keine Hitze', screen: Fp, color: RED, scale: 1.2 });
  lab(T(172), T(176), { text: 'kühler Stein', screen: Fp, color: BLUE, scale: 1.15 });
  [[T(67), T(71), 'Gehege'], [T(93), T(97), 'Heuraufe'], [T(123), T(127), 'Buddelkiste'], [T(151), T(155), 'Versteck'], [T(182), OUTRO_T, 'Kühlplatte']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 10 ? 1.0 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
