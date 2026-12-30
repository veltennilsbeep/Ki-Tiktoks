// Tier-Doku Rettungs-Reihe #12 – Ratten: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Alle Bewohner aus Folge 1–11 fertig (Sittiche kraulen sich auf der Stange).
// Neu: zwei Ratten (A = gerettet, Agouti; B = Freundin, Husky-weiß), Rattenturm an der Rückwand (ratturm.js) mit Unterschrank, Gitter,
// 2 Etagen + Leitern, Metalldach (Frettchen schaut von seiner Röhren-Plattform hinein), Hängematten, Buddelkiste, Nage-Äste,
// Kabelschutz (Metallrohr) am Kabel der Schildkrötenlampe. Abends kuscheln beide in einer Hängematte.
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { HAM, S0, RM, FC, AQ, BT, PLAT, TUBE } from './tierheim.js';
import { TOFF, TY, SOIL } from './terra.js';
import { lineCoil, raise } from './snake.js';
import { V, brAt, brYaw } from './voliere.js';
import { KG, COOL } from './gehege.js';
import { DG, WHEEL } from './glas.js';
import { TB, SUN, FR, TB_FERTIG } from './tisch.js';
import { HG } from './hamglas.js';
import { CT, TREE, CT_FERTIG } from './chinturm.js';
import { MG, MG_FERTIG, inMG } from './msgehege.js';
import { IG, IH, BOWL as IBOWL, WATER, SCALE, IG_FERTIG } from './igelgehege.js';
import { SV, PERCH, PR, SV_FERTIG, inSV } from './sittvol.js';
import { RT, ET, LAD, HAMK, DIG, GNAW, CABLE, STRIP, RT_FERTIG, inRT } from './ratturm.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Ratte“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch eine Ratte allein …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'RATTE';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
export const IGS = 0.85;
const PX = PI / 2;

// ---------- Rattenturm: Bau-Fortschritt ----------
export function rtAt(t) {
  if (t >= OUTRO_T) return { ...RT_FERTIG };
  const r = (a, b) => R(t, a, b);
  return {
    cab: { base: r(T(60) - 0.05, T(61) + 0.1), walls: [0, 1, 2, 3].map(k => r(T(61) + k * 0.08, T(61) + 0.45 + k * 0.08)), top: r(T(61) + 0.55, T(62) + 0.05) },
    tray: r(T(62), T(63) + 0.05), bed: r(T(63), T(64)),
    posts: [0, 1, 2, 3].map(k => r(T(63) + k * 0.07, T(64) + 0.15 + k * 0.07)), grids: [0, 1, 2, 3].map(k => r(T(64) + k * 0.12, T(64) + 0.55 + k * 0.12)),
    et: [r(T(66), T(67) + 0.1), r(T(67), T(68) + 0.1)], lad: [r(T(68), T(69) + 0.1), r(T(68) + 0.2, T(69) + 0.3)],
    bottle: r(T(69) + 0.15, T(70)), bowl: r(T(69) + 0.3, T(70) + 0.1),
    roof: r(T(91), T(93) + 0.25),
    ham: [r(T(103), T(105)), r(T(105) + 0.1, T(107) + 0.1)],
    dig: { box: r(T(110), T(112)), soil: r(T(112), T(113)), treats: r(T(114), T(115) + 0.1) },
    sleeve: r(T(133), T(137) + 0.1), branches: [r(T(140), T(141) + 0.05), r(T(141) + 0.1, T(142) + 0.2)], bites: t >= T(143) ? 1 : 0,
  };
}

// ---------- Kornnatter (Terrarium, lokale Koordinaten in O.terra): riecht die Ratten, hebt den Kopf, züngelt ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t), sn = UD(t, T(38) - 0.2, T(40) + 0.1, T(47), T(47) + 0.3);
  return { line: raise(coilS(t), 0.035 + 0.09 * sn, 0.12 + 0.07 * sn), look: 0.25 * Math.sin(tf * 0.8) * (1 - sn) + 0.5 * sn * Math.sin(tf * 1.3), lift: 0.12 + 0.16 * sn, tongue: 0.6 + 0.4 * sn * (0.5 + 0.5 * Math.sin(tf * 9)), tf, show: 1, milk: 0, sniff: sn }; }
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

// ---------- Ratten ----------
// A = gerettet (Agouti), B = Freundin (Husky). Keys mit tp nur an Schnitten.
const RN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'chew', 'sad', 'sleep', 'curl', 'groom', 'climb', 'lie', 'headX', 'pitch', 'show'];
const RD = { show: 1, sniff: 0.8 };
const FY = RT.fy, E1 = ET[0].y, E2 = ET[1].y;
const HM0 = HAMK[0];
const SBY = { x: -1.06, y: RM.cab, z: -2.18 };            // oben auf dem Rennmaus-Sideboard (frei, Gehege hängt am Wandregal)
const A_ = [
  K(0, S0.x, 0, S0.z, { rot: 1.0 }),
  // allein: traurig vor dem vollen Napf
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: 1.0, sad: 1, sniff: 0.2, look: 0.2 }), K(T(20), S0.x, 0, S0.z, { rot: 1.0, sad: 1, sniff: 0.2, look: -0.25, curl: 0.3 }),
  K(T(22), S0.x, 0, S0.z, { rot: 1.0, sad: 1, sniff: 0.3, look: 0.05, headX: 0.25, curl: 0.3 }), K(T(25) - 0.01, S0.x, 0, S0.z, { rot: 1.0, sad: 1, sniff: 0.2, look: -0.1, headX: 0.3, curl: 0.4 }),
  // Freundin kommt: schaut auf, dreht sich zu ihr, putzen
  K(T(25), S0.x, 0, S0.z, { tp: true, rot: 1.0, sad: 0.6, look: 0.4, curl: 0.2 }), K(T(29), S0.x, 0, S0.z, { rot: PX, sad: 0, look: 0.2, rear: 0.4 }), K(T(31), S0.x, 0, S0.z, { rot: PX, look: 0, rear: 0.2 }),
  K(T(34), S0.x, 0, S0.z, { rot: PX, groom: 1, headX: 0.15, sniff: 1 }), K(T(38) - 0.01, S0.x, 0, S0.z, { rot: PX, groom: 1, headX: 0.2, sniff: 1, look: 0.15 }),
  // Schlange riecht sie: beide wach, aufgerichtet
  K(T(38), S0.x, 0, S0.z, { tp: true, rot: PX, look: 0.2 }), K(T(44), S0.x, 0, S0.z, { rot: PX + 0.6, rear: 0.9, lookUp: 0.2, look: -0.3, sniff: 1 }), K(T(47) - 0.01, S0.x, 0, S0.z, { rot: PX + 0.6, rear: 0.9, look: 0.2, sniff: 1 }),
  // „ganz nach hinten“: warten im Gang vor der Rückwand (rechts neben dem Turm-Platz), schauen zu
  K(T(47), SBY.x, SBY.y, SBY.z, { tp: true, rot: PX + 0.2, look: 0.2, sniff: 1 }), K(T(59), SBY.x, SBY.y, SBY.z, { rot: PX + 0.1, rear: 0.5, look: -0.2 }), K(T(65), SBY.x, SBY.y, SBY.z, { rot: PX + 0.2, rear: 0.7, lookUp: 0.3, look: 0.2 }), K(T(70) - 0.01, SBY.x, SBY.y, SBY.z, { rot: PX + 0.1, rear: 0.3 }),
  // „Rattenturm“: A auf Etage 1, schaut nach vorne
  K(T(70), -0.62, E1, -2.2, { tp: true, rot: 0.2, look: 0.2, sniff: 1 }), K(T(74) - 0.01, -0.62, E1, -2.2, { rot: 0.1, look: -0.2, rear: 0.4 }),
  // Frettchen schaut von oben: A unten, aufgerichtet, schaut hoch
  K(T(74), -0.8, E1, -2.4, { tp: true, rot: 0.3, look: 0.1 }), K(T(80), -0.8, E1, -2.4, { rot: 0.3, look: -0.2 }),
  K(T(82), -0.8, E1, -2.4, { rot: 0.9, rear: 1, lookUp: 1.1, sniff: 1 }), K(T(90), -0.8, E1, -2.4, { rot: 1.0, rear: 1, lookUp: 1.1, sniff: 1, look: 0.2 }), K(T(94) - 0.01, -0.8, E1, -2.4, { rot: 0.6, rear: 0.3, lookUp: 0.4 }),
  // langweilig: sitzt rum
  K(T(94), -0.5, FY, -2.2, { tp: true, rot: 0.4, sad: 0.6, curl: 0.3, look: -0.3 }), K(T(102) - 0.01, -0.5, FY, -2.2, { rot: 0.4, sad: 0.6, curl: 0.3, look: 0.3 }),
  // Hängematten + Buddelkiste: schaut zu, hüpft in die Hängematte
  K(T(102), -0.3, E2, -2.36, { tp: true, rot: -0.6, headX: 0.5, look: 0.2 }), K(T(108) - 0.01, -0.3, E2, -2.36, { rot: -0.7, headX: 0.6, look: -0.2 }),
  K(T(108), -0.74, E1, -2.2, { tp: true, rot: 0.9, look: 0.1, sniff: 1, headX: 0.3 }), K(T(116) - 0.01, -0.74, E1, -2.2, { rot: 1.0, look: 0.3, sniff: 1, headX: 0.35 }),
  // „Hängematten-Hotel“: liegt in der Hängematte
  K(T(116), HM0.x - 0.02, HM0.y, HM0.z, { tp: true, rot: PX + 0.25, lie: 1, curl: 0.3, look: 0.3 }), K(T(120) - 0.01, HM0.x - 0.02, HM0.y, HM0.z, { rot: PX + 0.25, lie: 1, curl: 0.3, look: -0.2 }),
  // Auslauf: nagt am Kabel
  K(T(120), 0.1, 0, -1.6, { tp: true, rot: PX - 0.1, walk: 1, sniff: 1 }), K(T(123), 0.165, 0, -1.6, { rot: PX - 0.1, sniff: 1 }),
  K(T(123) + 0.15, 0.165, 0, -1.6, { rot: PX - 0.05, chew: 1, headX: 0.45, sniff: 0.3 }), K(T(130) - 0.01, 0.165, 0, -1.6, { rot: PX, chew: 1, headX: 0.45, sniff: 0.3 }),
  // Metallrohr: zurückgesetzt, schaut zu
  K(T(130), 0.0, 0, -1.62, { tp: true, rot: PX + 0.4, rear: 0.5, look: 0.2 }), K(T(137) - 0.01, 0.0, 0, -1.62, { rot: PX + 0.3, rear: 0.7, look: -0.2, lookUp: 0.2 }),
  // dicke Äste: nagt am Ast im Turm
  K(T(137), -0.56, FY, -2.225, { tp: true, rot: 0.3, sniff: 1, look: 0.2 }), K(T(141) + 0.2, -0.56, FY, -2.225, { rot: 0.3, sniff: 1, look: -0.1 }),
  K(T(141) + 0.4, -0.565, FY, -2.235, { rot: 0.3, chew: 1, headX: 0.5, sniff: 0.3 }), K(T(145) - 0.01, -0.565, FY, -2.235, { rot: 0.3, chew: 1, headX: 0.5, sniff: 0.3 }),
  // „Kabelschutz“: schnuppert am Rohr, nagt nicht mehr
  K(T(145), 0.12, 0, -1.6, { tp: true, rot: PX, sniff: 1, headX: 0.3 }), K(T(149) - 0.01, 0.13, 0, -1.6, { rot: PX + 0.3, sniff: 1, headX: 0.1, look: 0.3 }),
  // abends: kuscheln in der Hängematte
  K(T(149), HM0.x - 0.015, HM0.y + 0.02, HM0.z - 0.045, { tp: true, rot: PX + 0.35, curl: 0.9, sleep: 0.6, headX: -0.2 }), K(OUTRO_T, HM0.x - 0.015, HM0.y + 0.02, HM0.z - 0.045, { rot: PX + 0.4, curl: 1, sleep: 1, headX: -0.2 }),
];
const SB = { x: S0.x + 0.25, z: S0.z };
const B_ = [
  K(0, 1.6, 0, 1.5, { show: 0 }),
  K(T(25), 1.62, 0, 1.45, { tp: true, rot: -PI / 2 - 0.35, walk: 1, sniff: 1, show: 1 }), K(T(29), SB.x + 0.04, 0, SB.z - 0.01, { rot: -PI / 2 - 0.1, walk: 1, sniff: 1 }), K(T(31), SB.x, 0, SB.z, { rot: -PI / 2, sniff: 1, look: -0.2 }),
  K(T(34), SB.x, 0, SB.z, { rot: -PI / 2, groom: 1, headX: 0.15, sniff: 1 }), K(T(38) - 0.01, SB.x, 0, SB.z, { rot: -PI / 2, groom: 1, headX: 0.2, sniff: 1, look: -0.15 }),
  K(T(38), SB.x, 0, SB.z, { tp: true, rot: -PI / 2, look: -0.2 }), K(T(44), SB.x, 0, SB.z, { rot: -PI / 2 + 0.5, rear: 0.8, look: 0.3, sniff: 1 }), K(T(47) - 0.01, SB.x, 0, SB.z, { rot: -PI / 2 + 0.5, rear: 0.8, sniff: 1 }),
  K(T(47), SBY.x - 0.13, SBY.y, SBY.z - 0.12, { tp: true, rot: PX + 0.5, look: -0.2, sniff: 1 }), K(T(59), SBY.x - 0.13, SBY.y, SBY.z - 0.12, { rot: PX + 0.4, look: 0.2 }), K(T(65), SBY.x - 0.13, SBY.y, SBY.z - 0.12, { rot: PX + 0.5, rear: 0.6, lookUp: 0.3 }), K(T(70) - 0.01, SBY.x - 0.13, SBY.y, SBY.z - 0.12, { rot: PX + 0.4 }),
  K(T(70), -0.3, FY, -2.2, { tp: true, rot: -0.5, rear: 0.6, sniff: 1, look: 0.3 }), K(T(74) - 0.01, -0.3, FY, -2.2, { rot: -0.6, rear: 0.4, sniff: 1 }),
  K(T(74), -0.2, E2, -2.32, { tp: true, rot: -0.4, look: -0.1 }), K(T(80), -0.2, E2, -2.32, { rot: -0.4, look: 0.2 }),
  K(T(82), -0.2, E2, -2.32, { rot: -1.2, rear: 1, lookUp: 1.1, sniff: 1 }), K(T(90), -0.2, E2, -2.32, { rot: -1.3, rear: 1, lookUp: 1.1, sniff: 1 }), K(T(94) - 0.01, -0.2, E2, -2.32, { rot: -0.9, rear: 0.3, lookUp: 0.4 }),
  K(T(94), -0.7, E1, -2.3, { tp: true, rot: 0.5, lie: 1, sad: 0.6, look: 0.2 }), K(T(102) - 0.01, -0.7, E1, -2.3, { rot: 0.5, lie: 1, sad: 0.6, look: -0.2 }),
  K(T(102), -0.78, FY, -2.42, { tp: true, rot: 0.6, rear: 0.7, lookUp: 0.7 }), K(T(108) - 0.01, -0.78, FY, -2.42, { rot: 0.7, rear: 0.7, lookUp: 0.6, look: 0.2 }),
  K(T(108), -0.42, FY, -2.36, { tp: true, rot: PX + 0.6, sniff: 1, look: 0.2 }), K(T(116) - 0.01, -0.42, FY, -2.36, { rot: PX + 0.7, sniff: 1, rear: 0.4 }),
  // „Hotel“: buddelt in der Kiste
  K(T(116), (DIG.x0 + DIG.x1) / 2, FY + DIG.h - 0.012, (DIG.z0 + DIG.z1) / 2, { tp: true, rot: 0.3, dig: 1, sniff: 1 }), K(T(120) - 0.01, (DIG.x0 + DIG.x1) / 2, FY + DIG.h - 0.012, (DIG.z0 + DIG.z1) / 2, { rot: 0.3, dig: 1, sniff: 1 }),
  // Auslauf: am Kabel weiter hinten
  K(T(120), -0.04, 0, -1.62, { tp: true, rot: 2.2, sniff: 1, walk: 1 }), K(T(123), 0.03, 0, -1.68, { rot: 2.21, sniff: 1 }), K(T(123) + 0.25, 0.03, 0, -1.68, { rot: 2.21, chew: 1, headX: 0.5, sniff: 0.3 }), K(T(130) - 0.01, 0.03, 0, -1.68, { rot: 2.21, chew: 1, headX: 0.5, sniff: 0.3 }),
  K(T(130), -0.02, 0, -1.76, { tp: true, rot: PX + 0.1, rear: 0.4, look: -0.2 }), K(T(137) - 0.01, -0.02, 0, -1.76, { rot: PX + 0.2, rear: 0.6, look: 0.2 }),
  K(T(137), -0.3, E2, -2.35, { tp: true, rot: PI - 0.06, sniff: 1 }), K(T(141) + 0.6, -0.3, E2, -2.35, { rot: PI - 0.06, sniff: 1 }), K(T(141) + 0.8, -0.3, E2, -2.36, { rot: PI - 0.06, chew: 1, headX: 0.4 }), K(T(145) - 0.01, -0.3, E2, -2.36, { rot: PI - 0.06, chew: 1, headX: 0.4 }),
  K(T(145), 0.0, 0, -1.7, { tp: true, rot: PX + 0.2, sniff: 1, look: 0.2 }), K(T(149) - 0.01, 0.0, 0, -1.7, { rot: PX + 0.3, sniff: 1, look: -0.2 }),
  K(T(149), HM0.x + 0.005, HM0.y + 0.02, HM0.z + 0.05, { tp: true, rot: PX - 0.35, curl: 0.9, sleep: 0.6, headX: -0.2 }), K(OUTRO_T, HM0.x + 0.005, HM0.y + 0.02, HM0.z + 0.05, { rot: PX - 0.4, curl: 1, sleep: 1, headX: -0.2 }),
];
export function aAt(t) { const c = animAt(A_, t, RN, RD, 0.3); if (t >= OUTRO_T) c.show = 0; return c; }
export function bAt(t) { const c = animAt(B_, t, RN, RD, 1.7); if (t >= OUTRO_T) c.show = 0; return c; }
export function ratHead(c) { const r = c.rear || 0, f = 0.1 - r * 0.03 - (c.curl || 0) * 0.02; return [c.x + Math.sin(c.rot) * f, c.y + 0.065 + r * 0.06 - (c.lie || 0) * 0.015, c.z + Math.cos(c.rot) * f]; }
export const aHead = ratHead;
// Napf vor der einsamen Ratte (Folge 12 Abschnitt 1)
export const DISH = { x: S0.x + Math.sin(1.0) * 0.17, z: S0.z + Math.cos(1.0) * 0.17, show: t => t >= MAIN_T && t < T(25) };

// Igel (fertig): schläft im Igelhaus (Dach zu)
const IHX = (IH.x0 + IH.x1) / 2, IHZ = (IH.z0 + IH.z1) / 2;
export const igAnimAt = t => ({ x: IHX - 0.02, y: IG.fy + 0.053, z: IHZ, rot: -PI / 2 + 0.4, fat: 1, roll: 0.6, sleep: 1, sniff: 0, tf: toNew(t), seed: 0.3, scale: IGS, show: t < OUTRO_T ? 1 : 0, walk: 0, look: 0, up: 0, chew: 0, dig: 0, bristle: 0 });
// ---------- Wellensittiche (fertig: untere Stange, kraulen; abends schlafen) ----------
const PY0 = PERCH[0].y + PR;
export const saAt = t => ({ x: 1.03, y: PY0, z: PERCH[0].z, rot: 0, kraul: 0.6, kside: 1, puff: t >= T(149) ? 0.6 : 0.2, sleep: t >= T(149) ? 1 : 0, tf: toNew(t), ph: 0.3, scale: 1, show: t < OUTRO_T ? 1 : 0 });
export const sbAt = t => ({ x: 1.1, y: PY0, z: PERCH[0].z, rot: 0, kraul: 0.6, kside: -1, puff: t >= T(149) ? 0.6 : 0.2, sleep: t >= T(149) ? 1 : 0, tf: toNew(t) + 0.6, ph: 1.7, scale: 1, show: t < OUTRO_T ? 1 : 0 });
// ---------- Meerschweinchen (fertig: fressen an der Gemüsebar) ----------
export const gaAt = t => ({ x: 0.3, y: MG.fy, z: 1.1, rot: PX, chew: 1, food: 1, sniff: 0, tf: toNew(t), seed: 0.3, show: t < OUTRO_T ? 1 : 0 });
export const gbAt = t => ({ x: 0.3, y: MG.fy, z: 1.27, rot: PX, chew: 1, food: 1, sniff: 0, tf: toNew(t) + 0.7, seed: 1.7, show: t < OUTRO_T ? 1 : 0 });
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
// ---------- Zwergkaninchen: liegt auf der Kühlplatte ----------
const KN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint', 'carrot', 'apple'];
const KD = { show: 1, sniff: 0.6 };
const MX = -PI / 2, KY = KG.fy + COOL.t + 0.002;
const LIE = (t, o = {}) => K(t, COOL.x + 0.07, KY, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.6, ...o });
const RA = [LIE(0), LIE(OUTRO_T, { squint: 0.8 })];
export const kanAt = t => animAt(RA, t, KN, KD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07 + (c.alert || 0) * 0.02, c.z + Math.cos(c.rot) * f]; }
// ---------- Kanarienvogel: auf dem Ast, abends schläft er ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(T(140), 1, 0.5, { look: -0.2 }), BRK(T(149), 1, 0.5, { tp: true, puff: 0.6, sleep: 1 }), BRK(OUTRO_T, 1, 0.5, { puff: 0.6, sleep: 1 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: Hängematte; kriecht durch die Röhre auf die Plattform und schaut in den Turm ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HMF = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
const PLY = PLAT.y + 0.03, PZ = PLAT.z + 0.0;
const F = [HMF(0), HMF(T(74) - 0.01),
  // in der Röhre (nur der Kopf schaut am Ende heraus) → auf die Plattform → beugt sich über den Rand
  K(T(74), 0.22, TUBE[5][1] - 0.06, TUBE[5][2], { tp: true, rot: -PI / 2, walk: 1, sniff: 1 }), K(T(78), 0.02, PLY, PZ, { rot: -PI / 2, walk: 1, sniff: 1 }),
  K(T(80) + 0.2, -0.13, PLY, PZ, { rot: -PI / 2, walk: 1, sniff: 1 }), K(T(82), -0.16, PLY, PZ, { rot: -PI / 2, sniff: 1, rear: 0.3 }),
  K(T(83), -0.17, PLY, PZ, { rot: -PI / 2, rear: 0.55, lookUp: -1.2, headX: 0.35, sniff: 1 }), K(T(91), -0.17, PLY, PZ, { rot: -PI / 2 - 0.1, rear: 0.55, lookUp: -1.2, headX: 0.35, sniff: 1, look: 0.2 }),
  K(T(93) + 0.2, -0.15, PLY, PZ, { rot: -PI / 2, rear: 0.2, lookUp: -0.6, headX: 0.2, sniff: 1, sad: 0.5 }), K(T(94) - 0.01, -0.15, PLY, PZ, { rot: -PI / 2, rear: 0.1, sad: 0.5 }),
  HMF(T(94), { tp: true }), HMF(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up * 1.2 - Math.max(0, -(c.lookUp || 0)) * 0.05, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'a'/'ah' Ratte A (Körper/Kopf), 'b'/'bh' Ratte B, 'ab' Mitte beider Köpfe, 'fh' Frettchenkopf, 'sh' Schlangenkopf, oder [x,y,z]
// pos ['FACE', d, h, ang] = vor dem Gesicht von A
const FACE = (d, h, ang = 0) => ['FACE', d, h, ang];
const RTC = [RT.cx, 0.82, RT.cz], CABC = [RT.cx, 0.3, RT.cz], TOPC = [RT.cx - 0.1, 1.05, RT.cz];
const GN = [GNAW[0], 0.03, GNAW[2]];
const MAIN = [
  // allein, frisst kaum
  [MAIN_T, 'ah', FACE(0.34, 0.06, 0.25), 40], [T(18), 'a', [1.62, 0.28, 1.95], 42], [T(20), 'ah', FACE(0.28, 0.03, -0.35), 38], [T(22), [DISH.x, 0.03, DISH.z], [1.5, 0.22, 1.98], 38], [T(23), 'ah', FACE(0.27, 0.08, 0.6), 38],
  // Freundin
  [T(25), 'ah', FACE(0.32, 0.05, -0.2), 40], [T(27), 'bh', [1.25, 0.28, 1.85], 46], [T(29), 'ab', [1.3, 0.32, 1.36], 42], [T(31), 'ab', [1.1, 0.28, 1.4], 40], [T(34), 'ab', [1.3, 0.2, 1.42], 38], [T(36), 'ab', [1.5, 0.25, 1.36], 38],
  // Kornnatter riecht sie
  [T(38), 'sh', [-1.85, 1.0, 1.75], 40], [T(41), 'sh', [-1.92, 0.92, 1.22], 34], [T(43), 'ab', [1.55, 0.25, 1.95], 42], [T(45), 'sh', [-1.88, 0.95, 1.55], 32],
  // ganz nach hinten, weit weg von der Schlange: leerer Platz an der Rückwand
  [T(47), [RT.cx, 0.6, RT.cz], [-0.2, 1.45, -0.95], 52], [T(51), 'ab', [-0.45, 0.86, -1.6], 40], [T(54), [RT.cx, 0.5, RT.cz], [-1.25, 1.2, -1.6], 50], [T(55), 'ab', [-0.55, 0.8, -1.72], 38],
  // Bau
  [T(59), CABC, [-0.3, 0.9, -1.55], 48], [T(61), CABC, [-1.2, 0.85, -1.7], 48], [T(62), [RT.cx, 0.55, RT.cz], [0.3, 0.95, -1.7], 48],
  [T(63), RTC, [-0.25, 1.35, -1.0], 54], [T(64) + 0.3, [RT.x0 + 0.1, 0.8, RT.z1], [-1.25, 1.25, -1.65], 46], [T(65), [RT.x1, 0.9, RT.z1], [0.3, 1.2, -1.75], 50],
  [T(66), [-0.6, 0.75, -2.3], [-0.12, 0.85, -2.07], 58], [T(67) + 0.2, [-0.32, 0.98, -2.3], [-0.86, 1.05, -2.07], 58], [T(68) + 0.2, [-0.4, 0.62, -2.44], [-0.14, 0.56, -2.08], 60],
  [T(69) + 0.2, RTC, [-0.3, 1.4, -1.1], 54],
  // „Rattenturm“
  [T(70), RTC, [-0.45, 1.45, -0.85], 56], [T(72), RTC, [-1.2, 1.15, -1.6], 50],
  // Frettchen
  [T(74), [0.1, 1.42, -2.38], [0.45, 1.55, -1.9], 44], [T(76), 'fh', [0.25, 1.62, -1.95], 46], [T(78), 'fh', [-0.55, 1.6, -1.85], 46], [T(80), 'fh', [-0.1, 1.75, -1.75], 44],
  [T(82), 'fh', [-0.5, 1.5, -1.6], 45], [T(84), [-0.45, 1.1, -2.3], [-0.3, 1.75, -1.5], 52], [T(86), 'fh', [-0.35, 1.62, -1.6], 46],
  [T(87), [RT.cx, 1.3, RT.cz], [-0.4, 1.75, -1.35], 50], [T(90), [RT.cx, RT.top, RT.cz], [-1.15, 1.6, -1.6], 48], [T(92), 'fh', [0.15, 1.7, -1.75], 44],
  // langweilig
  [T(94), 'ah', [-0.15, 0.62, -2.08], 54], [T(97), 'bh', [-0.86, 0.95, -2.08], 54], [T(99), 'ah', [-0.22, 0.6, -2.4], 50],
  // Hängematten
  [T(102), [-0.5, 0.75, -2.27], [-0.13, 0.6, -2.08], 60], [T(103) + 0.2, [HAMK[0].x, 0.68, HAMK[0].z], [-0.3, 0.6, -2.07], 54], [T(105) + 0.2, [HAMK[1].x, 0.9, HAMK[1].z], [-0.8, 0.84, -2.07], 54],
  // Buddelkiste
  [T(108), [(DIG.x0 + DIG.x1) / 2, FY + 0.05, (DIG.z0 + DIG.z1) / 2], [-0.62, 0.68, -2.08], 54], [T(111), [(DIG.x0 + DIG.x1) / 2, FY + 0.04, (DIG.z0 + DIG.z1) / 2], [-0.18, 0.62, -2.5], 50], [T(113) + 0.2, [(DIG.x0 + DIG.x1) / 2, FY + 0.06, (DIG.z0 + DIG.z1) / 2], [-0.45, 0.66, -2.12], 46],
  // „Hängematten-Hotel“
  [T(116), RTC, [-0.45, 1.25, -1.15], 50], [T(118), RTC, [-1.2, 1.1, -1.6], 50],
  // Auslauf: Kabel
  [T(120), GN, [0.6, 0.28, -1.76], 46], [T(122), 'ah', [0.55, 0.2, -1.7], 44], [T(124), 'ab', [0.62, 0.45, -1.62], 42], [T(126), 'bh', [0.5, 0.16, -1.95], 40], [T(127) + 0.3, [GNAW[0] - 0.02, 0.3, -1.58], [0.78, 0.6, -1.74], 48],
  // Metallrohr
  [T(130), [0.22, 0.05, -1.66], [0.62, 0.48, -1.42], 46], [T(133), [0.25, 0.02, -1.64], [0.05, 0.14, -1.56], 40], [T(135), [0.3, 0.15, -1.55], [0.6, 0.35, -1.8], 44],
  // dicke Äste
  [T(137), [-0.53, 0.6, -2.2], [-0.15, 0.82, -2.07], 54], [T(140), [-0.53, FY + 0.05, -2.12], [-0.25, 0.65, -2.08], 50], [T(142), 'ah', [-0.15, 0.6, -2.1], 46], [T(143) + 0.2, 'bh', [-0.13, 1.12, -2.08], 50],
  // „Kabelschutz“
  [T(145), [0.24, 0.14, -1.6], [0.75, 0.38, -1.72], 46], [T(147), 'ah', [0.6, 0.3, -1.75], 40],
  // abends
  [T(149), RTC, [-0.45, 1.3, -1.1], 52], [T(151), [HM0.x, HM0.y + 0.03, HM0.z], [-0.14, 0.68, -2.12], 40], [T(154), [HM0.x, HM0.y + 0.035, HM0.z], [-0.16, 0.665, -2.24], 34],
];
export const SHOTS = [];
const TPS = [...A_, ...B_, ...F].filter(k => k.tp && k.t > MAIN_T && k.t < OUTRO_T).map(k => k.t);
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
  if (f === 'a' || f === 'ah') { const c = aAt(t); return f === 'ah' ? ratHead(c) : [c.x, c.y + 0.05, c.z]; }
  if (f === 'b' || f === 'bh') { const c = bAt(t); return f === 'bh' ? ratHead(c) : [c.x, c.y + 0.05, c.z]; }
  if (f === 'ab') { const a = ratHead(aAt(t)), b = ratHead(bAt(t)); return a.map((q, i) => (q + b[i]) / 2); }
  if (f === 'fh') return headPos(ferAt(t));
  if (f === 'sh') return snakeHead(snakeAt(t));
  if (f === 'ch') return canHead(canAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inHG = p => inHGx(p) && p[1] > HG.cab && p[1] < HG.top;
const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < KG.fy + KG.wh;
// Kamera im Rattenturm: innen halten (Abstand zu Gitter, Boden, Dach, Etagen-Brettern)
function clampRT(q) { const m = 0.03; let [x, y, z] = [Math.min(RT.x1 - m, Math.max(RT.x0 + m, q[0])), Math.min(RT.top - 0.03, Math.max(RT.fy + 0.05, q[1])), Math.min(RT.z1 - m, Math.max(RT.z0 + m, q[2]))];
  for (const e of ET) if (x > e.x0 - 0.02 && x < e.x1 + 0.02 && Math.abs(y - (e.y - ETT / 2)) < 0.05) y = y > e.y - ETT / 2 ? e.y + 0.05 : e.y - ETT - 0.05;
  return [x, y, z]; }
const ETT = 0.018;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, inS = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  const rt = rtAt(t), rtUp = rt.grids[3] > 0.5;
  if (s.pos0[0] === 'FACE') { const c = aAt(s.t0 + 0.001), h = ratHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]]; }
  else { const off = s.k % 2 && !inRT(s.pos0) && !inSV(s.pos0) && !inKG(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  if (rtUp && inRT(base)) { base = clampRT(base); inS = true; }
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (inS ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (inS ? 0.4 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (inS ? 0.4 : 1) + side * d0[0] / Ld * sc * u];
  if (inS) pos = clampRT(pos);
  // außen bleibt außen (Turm)
  if (!inS && rt.cab.base > 0.5 && pos[0] > RT.x0 - 0.04 && pos[0] < RT.x1 + 0.04 && pos[2] > RT.z0 - 0.04 && pos[2] < RT.z1 + 0.04 && pos[1] < RT.top + 0.06) pos[2] = RT.z1 + 0.04;
  if (pos[0] < CT.x1 + 0.04 && pos[2] > CT.z0 - 0.04 && pos[2] < CT.z1 + 0.04 && pos[1] < CT.top + 0.06) pos[0] = CT.x1 + 0.04;
  if (pos[0] < AQ.x1 + 0.04 && pos[2] > AQ.z0 - 0.04 && pos[2] < AQ.z1 + 0.04 && pos[1] < AQ.stand + AQ.h + 0.05) pos[0] = AQ.x1 + 0.04;
  if (pos[0] > DG.x0 - 0.04 && pos[0] < DG.x1 + 0.04 && pos[2] > DG.z0 - 0.04 && pos[2] < DG.z1 + 0.04 && pos[1] < DG.cab + DG.h + 0.05) pos[0] = DG.x0 - 0.04;
  if (pos[0] > HG.x0 - 0.03 && pos[2] > HG.z0 - 0.03 && pos[1] < HG.top + 0.05 && pos[1] > 0.02) pos[0] = Math.min(pos[0], HG.x0 - 0.03);
  if (inMG(pos) && pos[1] < MG.fy + MG.wh + 0.06) pos[1] = MG.fy + MG.wh + 0.06;
  if (inKG(pos)) pos[1] = KG.fy + KG.wh + 0.03;
  if (inSV(pos) || (pos[0] > SV.x0 - 0.03 && pos[0] < SV.x1 + 0.03 && pos[2] > SV.z0 - 0.03 && pos[2] < SV.z1 + 0.03 && pos[1] < SV.top + 0.05)) pos[1] = Math.max(pos[1], SV.top + 0.05);
  pos[2] = Math.min(pos[2], 2.52); pos[2] = Math.max(pos[2], -2.52); pos[1] = Math.max(0.06, pos[1]); pos[0] = Math.min(pos[0], 2.9);
  return { pos, target: ft, fov: s.fov, dist, inV: false, inC: inS, inS };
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
  // Bewohner aus Folge 1–11: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.bolt = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T ? s.tf : 0 };
  s.hut = 0; s.heat = 0;
  s.dusk = t >= T(149) ? 1 : 0;   // Abend (harter Schnitt bei „Am Abend“)
  s.night = 0; s.nightAll = 0;
  s.tb = { ...TB_FERTIG, lampOn: 1 };
  s.hg = HG_FERTIG; s.ct = CT_FERTIG; s.mg = MG_FERTIG; s.ig = IG_FERTIG; s.sv = { ...SV_FERTIG, cloth: t >= T(149) ? 1 : 0 };
  s.pr = { scale: [SCALE.x, IG.fy, SCALE.z, 1], bowl: [IBOWL.x, IG.fy, IBOWL.z, 1], water: [WATER.x, IG.fy, WATER.z, 1], milk: null, grams: 600, press: 0, foodK: 1, leafT: -1, lid: 0, wormEat: 0, tf: s.tf };
  s.rt = rtAt(t);
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t); s.ham = hamAt(t); s.chin = chinAt(t);
  s.ga = gaAt(t); s.gb = gbAt(t); s.ig1 = igAnimAt(t); s.sa = saAt(t); s.sb = sbAt(t); s.ra = aAt(t); s.rb = bAt(t);
  s.drag = { bob: 0.15, lookUp: 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  s.dish = DISH.show(t);
  // Effekte: Kabel-/Holzkrümel (nagen), Erde (buddeln), Herzen (putzen), Zzz (schlafen), Schreck (Frettchen)
  const ah = ratHead(s.ra), bh = ratHead(s.rb);
  s.rtfx = { chewT: t >= T(123) + 0.2 && t < T(130) ? toNew(t) - toNew(T(123)) : (t >= T(141) + 0.45 && t < T(145) ? toNew(t) - toNew(T(141)) : -1),
    chewAt: t < T(131) ? [ah[0] + Math.sin(s.ra.rot) * 0.02, ah[1] - 0.05, ah[2] + Math.cos(s.ra.rot) * 0.02, 0.006] : [ah[0], ah[1] - 0.04, ah[2], FY + 0.004],
    digT: t >= T(116) && t < T(120) ? toNew(t) - toNew(T(116)) : -1, digAt: [s.rb.x + Math.sin(s.rb.rot) * 0.05, s.rb.y + 0.01, s.rb.z + Math.cos(s.rb.rot) * 0.05, s.rb.y + 0.002] };
  s.hearts = (t >= T(34) && t < T(38)) ? R(t, T(34), T(34) + 0.3) : (t >= T(150) && t < OUTRO_T ? R(t, T(150), T(150) + 0.3) * 0.7 : 0);
  s.zzz = t >= T(152) && t < OUTRO_T ? { p: [HM0.x, HM0.y + 0.08, HM0.z], k: 1 } : null;
  s.alarm = t >= T(83) && t < T(91) ? UD(t, T(83), T(83) + 0.2, T(90), T(91)) : 0;
  s.alarmAt = 'rats';
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', PINK = '#ff9cc2', GOLD = '#ffc531', GREY = '#c9ced6', Fp = [540, 640];
  lab(T(17), T(20), { text: 'allein', screen: Fp, color: BLUE, scale: 1.4 }); lab(T(20), T(25), { text: 'frisst kaum noch', screen: Fp, color: RED, scale: 1.05 });
  lab(T(29), T(34), { text: 'Freundin', screen: Fp, color: PINK, scale: 1.3 }); lab(T(34), T(38), { text: 'putzen sich', screen: Fp, color: PINK, scale: 1.25 });
  lab(T(40), T(44), { text: 'Kornnatter', screen: Fp, color: GOLD, scale: 1.2 }); lab(T(44), T(47), { text: 'riecht sie', screen: Fp, color: RED, scale: 1.3 });
  lab(T(51), T(54), { text: 'ganz hinten', screen: Fp, color: GRN, scale: 1.25 }); lab(T(54), T(59), { text: 'weit weg', sub: 'von der Schlange', screen: Fp, color: GRN, scale: 1.25 });
  lab(T(60), T(62), { text: 'Unterschrank', screen: Fp, color: '#f4e6c4', scale: 1.15 }); lab(T(63), T(65), { text: 'Gitterwände', screen: Fp, color: GREY, scale: 1.2 }); lab(T(66), T(70), { text: '2 Etagen', sub: 'mit Leitern', screen: Fp, color: '#f4e6c4', scale: 1.3 });
  lab(T(76), T(81), { text: 'Frettchen', screen: Fp, color: ORA, scale: 1.3 }); lab(T(82), T(87), { text: 'schaut hinein', screen: Fp, color: RED, scale: 1.2 });
  lab(T(90), T(94), { text: 'Metalldach', screen: Fp, color: GREY, scale: 1.25 });
  lab(T(96), T(102), { text: 'langweilig', screen: Fp, color: BLUE, scale: 1.3 });
  lab(T(103), T(108), { text: 'Hängematten', screen: Fp, color: PINK, scale: 1.15 }); lab(T(110), T(116), { text: 'Buddelkiste', sub: 'mit Leckerlis', screen: Fp, color: GOLD, scale: 1.2 });
  lab(T(121), T(124), { text: 'Auslauf', screen: Fp, color: GRN, scale: 1.3 }); lab(T(125), T(130), { text: 'Kabel!', screen: Fp, color: RED, scale: 1.5 });
  lab(T(132), T(137), { text: 'Metallrohr', screen: Fp, color: GREY, scale: 1.25 }); lab(T(139), T(145), { text: 'dicke Äste', sub: 'zum Nagen', screen: Fp, color: '#d9b47c', scale: 1.25 });
  lab(T(151), OUTRO_T, { text: 'Gute Nacht', screen: Fp, color: '#e9eefc', scale: 1.3 });
  [[T(70), T(74), 'Rattenturm'], [T(116), T(120), 'Hängematten-Hotel'], [T(145), T(149), 'Kabelschutz']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 15 ? 0.8 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
