// Tier-Doku Rettungs-Reihe #11 – Wellensittich: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Alle Bewohner aus Folge 1–10 fertig (Igel schläft im Igelhaus).
// Neu: zwei Wellensittiche (sittich.js), Sittich-Voliere mit Unterschrank, Gitter, Dach, Knabberbaum, Leiter, Pickstein (sittvol.js),
// Freiflug (Frettchen springt nach), Frettchen ins Revier + Riegel, Freiflug-Spielplatz mit Kolbenhirse, abends Tuch über die Voliere.
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { HAM, S0, RM, FC, AQ, BT } from './tierheim.js';
import { TOFF, TY, SOIL } from './terra.js';
import { lineCoil, raise } from './snake.js';
import { V, brAt, brYaw } from './voliere.js';
import { KG, COOL } from './gehege.js';
import { DG, WHEEL } from './glas.js';
import { TB, SUN, FR, TB_FERTIG } from './tisch.js';
import { HG } from './hamglas.js';
import { CT, TREE, CT_FERTIG } from './chinturm.js';
import { MG, META, GB, HOUSES, MG_FERTIG, inMG } from './msgehege.js';
import { IG, IH, BOWL, WATER, SCALE, IG_FERTIG } from './igelgehege.js';
import { SV, SDOOR, PERCH, PR, TREE as STREE, LADDER, STONE, PLAY, SV_FERTIG, inSV, brAtS, brYawS } from './sittvol.js';
import { sitHead } from './sittich.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Wellensittich“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch der kleine Igel …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'WELLENSITTICH';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
export const IGS = 0.85;
const PX = PI / 2;

// ---------- Sittich-Voliere: Bau-Fortschritt ----------
const r01 = (t, a, b) => R(t, a, b);
export function svAt(t) {
  if (t >= OUTRO_T) return { ...SV_FERTIG, cloth: 1 };
  const r = (a, b) => r01(t, a, b);
  return {
    cab: { base: r(T(57) - 0.05, T(57) + 0.3), walls: [0, 1, 2, 3].map(k => r(T(58) + k * 0.1, T(59) + 0.25 + k * 0.1)), top: r(T(59) + 0.45, T(60) + 0.05) },
    tray: r(T(60), T(60) + 0.3),
    posts: [0, 1, 2, 3].map(k => r(T(60) + 0.15 + k * 0.08, T(61) + 0.2 + k * 0.08)), grids: [0, 1, 2, 3].map(k => r(T(61) + 0.1 + k * 0.12, T(62) + 0.4 + k * 0.12)),
    door: r(T(62) + 0.5, T(63)), doorOpen: t < T(93) ? 0 : t < T(139) ? r(T(93), T(94) + 0.1) : 1 - r(T(139), T(139) + 0.5),
    roof: r(T(63) + 0.05, T(65) + 0.15), perch: [r(T(65) + 0.05, T(66) - 0.05), r(T(65) + 0.2, T(66) + 0.05)], cups: r(T(65) + 0.15, T(66) + 0.1),
    bites: t >= T(75) ? 1 : 0,
    tree: { trunk: r(T(79), T(80) + 0.25), br: [0, 1, 2].map(k => r(T(80) + 0.1 + k * 0.13, T(81) + 0.25 + k * 0.13)), leaves: r(T(81) + 0.4, T(82) + 0.3) },
    ladder: r(T(83) + 0.05, T(84) + 0.25), stone: r(T(86), T(87) + 0.2),
    play: { base: r(T(119), T(120) + 0.2), posts: [r(T(121), T(122) + 0.15), r(T(121) + 0.12, T(122) + 0.27)], ladder: r(T(123), T(124) + 0.1), bar: r(T(124) + 0.15, T(125) + 0.3), hirse: r(T(127) - 0.1, T(127) + 0.35),
      eaten: r(T(128), T(134)) },
    cloth: r(T(140) + 0.1, T(143) + 0.2),
  };
}
// Riegel an der Revier-Tür (Frettchen): Tür schwingt zu, Riegel ploppt + schiebt sich vor
export const fenceDoorAt = t => t < T(101) ? 1 : t < T(114) ? 0 : R(t, T(114), T(115) + 0.3);
export const boltAt = t => t < T(116) - 0.1 ? 0 : R(t, T(116) - 0.1, T(117) + 0.3);

// ---------- Kornnatter (Terrarium, lokale Koordinaten in O.terra): ruhig eingerollt ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t);
  return { line: raise(coilS(t), 0.035, 0.12), look: 0.25 * Math.sin(tf * 0.8), lift: 0.12, tongue: 0.6, tf, show: 1, milk: 0, sniff: 0 }; }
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
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || ((a.fly || 0) > 0.5 && (b.fly || 0) > 0.5)) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu) + (b.arc || 0) * Math.sin(PI * su); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}

// ---------- Wellensittiche ----------
// A = gerettet (grün), B = Partnerin (blau). Keys mit tp nur an Schnitten.
const BN = ['fly', 'puff', 'sleep', 'peck', 'kraul', 'chew', 'shake', 'look', 'head', 'tiltH', 'hop', 'show', 'sad', 'pitch', 'close', 'squawk', 'kside'];
const BD = { show: 1 };
const RA0 = 1.0, AX = Math.cos(RA0), AZ = -Math.sin(RA0);                // lokale +x-Richtung des Vogels bei rot 1,0
const SB = { x: S0.x + 0.075 * AX, z: S0.z + 0.075 * AZ };              // Platz der Partnerin neben A
const PY = i => PERCH[i].y + PR;                                          // Füße auf der Sitzstange
const ROOFY = SV.top + 0.012;
const VR = { y: V.y1 + 0.018, z: V.z0 + 0.2 };                           // auf dem Dach der Kanarien-Voliere (vorne)
const DOOR_IN = [SV.x1 - 0.08, SDOOR.y0 + 0.02, (SDOOR.z0 + SDOOR.z1) / 2], DOOR_OUT = [SV.x1 + 0.2, SDOOR.y0 + 0.12, (SDOOR.z0 + SDOOR.z1) / 2];
const brS = (k, u) => brAtS(k, u);
const A_ = [
  K(0, S0.x, 0, S0.z, { rot: RA0 }),
  // allein: plustert sich, rupft sich Federn
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: RA0, sad: 1, puff: 0.35, look: 0.2 }), K(T(19), S0.x, 0, S0.z, { rot: RA0, sad: 1, puff: 0.5, look: -0.3 }),
  K(T(21) + 0.2, S0.x, 0, S0.z, { rot: RA0, sad: 0.8, puff: 0.3, head: 0.95, chew: 1, look: 0.35, tiltH: 0.3 }), K(T(26) - 0.01, S0.x, 0, S0.z, { rot: RA0, sad: 0.8, puff: 0.3, head: 0.95, chew: 1, look: -0.35, tiltH: -0.2 }),
  // Partnerin kommt: schaut auf, dann kraulen
  K(T(26), S0.x, 0, S0.z, { tp: true, rot: RA0, sad: 0.5, puff: 0.2, look: 0.5 }), K(T(31), S0.x, 0, S0.z, { rot: RA0 + 0.3, look: 0.6, hop: 0.6 }), K(T(33), S0.x, 0, S0.z, { rot: RA0, look: 0.2 }),
  K(T(35), S0.x, 0, S0.z, { rot: RA0, kraul: 1, kside: 1 }), K(T(38) - 0.01, S0.x, 0, S0.z, { rot: RA0, kraul: 1, kside: 1 }),
  // auf dem Dach der Kanarien-Voliere: schaut hinunter, pickt durchs Gitter
  K(T(38), 1.02, VR.y, VR.z, { tp: true, rot: PI - 0.2, look: 0.2, head: 0.5 }), K(T(44), 1.02, VR.y, VR.z, { rot: PI - 0.2, head: 0.9, look: -0.2 }),
  K(T(45), 1.0, VR.y, VR.z + 0.05, { rot: PI, peck: 1, head: 0.7, squawk: 0.5 }), K(T(51) - 0.01, 1.0, VR.y, VR.z + 0.05, { rot: PI, peck: 1, head: 0.7 }),
  // wartet beim Bau (neben der Partnerin), schaut zu
  K(T(51), S0.x, 0, S0.z, { tp: true, rot: PI + 0.3, look: 0.2 }), K(T(58), S0.x, 0, S0.z, { rot: PI + 0.2, look: -0.3, tiltH: 0.3 }), K(T(62), S0.x, 0, S0.z, { rot: PI + 0.3, look: 0.3, hop: 0.5 }), K(T(66) - 0.01, S0.x, 0, S0.z, { rot: PI + 0.3, look: 0 }),
  // „Sittich-Voliere“: sitzen auf der unteren Stange
  K(T(66), 1.02, PY(0), PERCH[0].z, { tp: true, rot: 0, look: 0.3 }), K(T(70) - 0.01, 1.02, PY(0), PERCH[0].z, { rot: 0, look: -0.2, kraul: 0.4, kside: 1 }),
  // nagt die Sitzstange an
  K(T(70), 1.0, PY(0), PERCH[0].z, { tp: true, rot: 0, chew: 1, head: 1.0, look: 0.15 }), K(T(78) - 0.01, 1.0, PY(0), PERCH[0].z, { rot: 0, chew: 1, head: 1.0, look: -0.15 }),
  // schaut dem Knabberbaum-Bau zu (obere Stange)
  K(T(78), 1.0, PY(1), PERCH[1].z, { tp: true, rot: PI, look: 0.2 }), K(T(88) - 0.01, 1.0, PY(1), PERCH[1].z, { rot: PI, look: -0.3, tiltH: 0.3 }),
  // „Knabberbaum“: knabbert am Ast
  K(T(88), ...brS(0, 0.62), { tp: true, rot: brYawS(0), chew: 1, head: 0.8 }), K(T(92) - 0.01, ...brS(0, 0.62), { rot: brYawS(0), chew: 1, head: 0.8, look: 0.2 }),
  // Freiflug: Tür geht auf, fliegt raus, Runde durchs Zimmer, tief über dem Gang → Frettchen springt
  K(T(92), ...brS(0, 0.62), { tp: true, rot: brYawS(0), look: 0.5 }), K(T(94), DOOR_IN[0] - 0.06, PY(0), PERCH[0].z, { rot: PI / 2, fly: 0.7 }),
  K(T(95), ...DOOR_IN, { rot: PI / 2, fly: 1 }), K(T(96) + 0.2, ...DOOR_OUT, { rot: PI / 2, fly: 1 }), K(T(98) + 0.2, 1.75, 1.25, 1.95, { rot: 0.3, fly: 1 }), K(T(101) - 0.01, 1.35, 1.1, 1.95, { rot: -PI / 2, fly: 1 }),
  K(T(101), 1.75, 0.55, 1.98, { tp: true, rot: PI - 0.3, fly: 1 }), K(T(104), 1.6, 0.6, 1.7, { rot: PI - 0.2, fly: 1 }), K(T(106) + 0.1, 1.52, 0.6, 1.62, { rot: PI - 0.1, fly: 1 }), K(T(107) - 0.01, 1.5, 0.7, 1.4, { rot: PI, fly: 1 }),
  // wartet auf dem Voliere-Dach, Spielplatz entsteht
  K(T(107), SV.x0 + 0.12, ROOFY, SV.z0 + 0.09, { tp: true, rot: PI / 2 + 0.3, look: 0.2 }), K(T(119), SV.x0 + 0.12, ROOFY, SV.z0 + 0.09, { rot: PI / 2 + 0.4, look: -0.3 }), K(T(127) + 0.39, SV.x0 + 0.12, ROOFY, SV.z0 + 0.09, { rot: PI / 2 + 0.3, look: 0.4, hop: 0.4 }),
  // „Freiflug-Spielplatz“: auf der Stange, frisst Kolbenhirse
  K(T(127) + 0.4, PLAY.hirse[0] - 0.055, PLAY.bar + 0.009, PLAY.z, { tp: true, rot: 0.15, peck: 1, head: 0.3, look: 0.5 }), K(T(132) - 0.01, PLAY.hirse[0] - 0.055, PLAY.bar + 0.009, PLAY.z, { rot: 0.15, peck: 1, head: 0.3, look: 0.6 }),
  // abends: fliegen von selbst zurück (Spielplatz → Tür → Stange)
  K(T(132), PLAY.hirse[0] - 0.055, PLAY.bar + 0.009, PLAY.z, { tp: true, rot: 0.2, look: 0.3 }), K(T(134) - 0.1, PLAY.hirse[0] - 0.055, PLAY.bar + 0.009, PLAY.z, { rot: PI / 2, look: 0 }),
  K(T(134) + 0.1, PLAY.hirse[0] + 0.02, PLAY.bar + 0.05, PLAY.z, { rot: PI / 2, fly: 1 }), K(T(134) + 0.55, DOOR_OUT[0] + 0.12, DOOR_OUT[1] + 0.12, DOOR_OUT[2], { rot: -PI / 2, fly: 1 }),
  K(T(134) + 0.85, ...DOOR_OUT, { rot: -PI / 2, fly: 1 }), K(T(134) + 1.1, ...DOOR_IN, { rot: -PI / 2, fly: 1 }), K(T(134) + 1.4, 1.0, PY(0), PERCH[0].z, { rot: 0, fly: 0 }),
  K(T(139) + 0.5, 1.03, PY(0), PERCH[0].z, { rot: 0, puff: 0.3, kraul: 0.6, kside: 1 }), K(T(143), 1.03, PY(0), PERCH[0].z, { rot: 0, puff: 0.6, sleep: 0.6 }), K(OUTRO_T, 1.03, PY(0), PERCH[0].z, { rot: 0, puff: 0.7, sleep: 1 }),
];
const B_ = [
  K(0, SB.x, 0, SB.z, { show: 0 }),
  K(T(26), 2.15, 1.05, 1.35, { tp: true, rot: -PI / 2 - 0.4, fly: 1, show: 1 }), K(T(30) + 0.05, SB.x + 0.08, 0.12, SB.z - 0.02, { rot: RA0 - 0.6, fly: 1 }), K(T(31) - 0.05, SB.x, 0, SB.z, { rot: RA0 - 0.3, fly: 0 }),
  K(T(33), SB.x, 0, SB.z, { rot: RA0, look: -0.4 }), K(T(35), SB.x, 0, SB.z, { rot: RA0, kraul: 1, kside: -1 }), K(T(38) - 0.01, SB.x, 0, SB.z, { rot: RA0, kraul: 1, kside: -1 }),
  K(T(38), 1.15, VR.y, VR.z, { tp: true, rot: PI + 0.25, look: -0.3, head: 0.6 }), K(T(51) - 0.01, 1.15, VR.y, VR.z, { rot: PI + 0.1, head: 0.8, look: 0.2 }),
  K(T(51), S0.x + 0.06, 0, S0.z - 0.06, { tp: true, rot: PI + 0.1, look: -0.2 }), K(T(66) - 0.01, S0.x + 0.06, 0, S0.z - 0.06, { rot: PI, look: 0.3, tiltH: -0.3 }),
  K(T(66), 1.11, PY(0), PERCH[0].z, { tp: true, rot: 0, look: -0.3 }), K(T(70) - 0.01, 1.11, PY(0), PERCH[0].z, { rot: 0, look: 0.2, kraul: 0.4, kside: -1 }),
  K(T(70), 1.14, PY(1), PERCH[1].z, { tp: true, rot: PI, chew: 1, head: 1.0 }), K(T(78) - 0.01, 1.14, PY(1), PERCH[1].z, { rot: PI, chew: 1, head: 1.0 }),
  K(T(78), 1.12, PY(1), PERCH[1].z, { tp: true, rot: PI, look: -0.2 }), K(T(88) - 0.01, 1.12, PY(1), PERCH[1].z, { rot: PI, look: 0.3 }),
  K(T(88), ...brS(2, 0.6), { tp: true, rot: brYawS(2), chew: 1, head: 0.7, look: -0.2 }), K(T(92) - 0.01, ...brS(2, 0.6), { rot: brYawS(2), chew: 1, head: 0.7 }),
  K(T(92), ...brS(2, 0.6), { tp: true, rot: brYawS(2), look: -0.4 }), K(T(94) + 0.3, DOOR_IN[0] - 0.08, PY(0), PERCH[0].z + 0.02, { rot: PI / 2, fly: 0.7 }),
  K(T(95) + 0.35, DOOR_IN[0], DOOR_IN[1] + 0.03, DOOR_IN[2] - 0.03, { rot: PI / 2, fly: 1 }), K(T(96) + 0.6, DOOR_OUT[0], DOOR_OUT[1] + 0.05, DOOR_OUT[2] - 0.05, { rot: PI / 2, fly: 1 }),
  K(T(98) + 0.6, 1.85, 1.35, 1.75, { rot: 0.4, fly: 1 }), K(T(101) - 0.01, 1.5, 1.2, 2.0, { rot: -PI / 2, fly: 1 }),
  K(T(101), 1.92, 0.62, 2.08, { tp: true, rot: PI - 0.3, fly: 1 }), K(T(104), 1.72, 0.66, 1.76, { rot: PI - 0.2, fly: 1 }), K(T(106) + 0.1, 1.64, 0.68, 1.66, { rot: PI - 0.1, fly: 1 }), K(T(107) - 0.01, 1.6, 0.78, 1.44, { rot: PI, fly: 1 }),
  K(T(107), SV.x0 + 0.2, ROOFY, SV.z0 + 0.13, { tp: true, rot: PI / 2 + 0.1, look: -0.2 }), K(T(127) + 0.39, SV.x0 + 0.2, ROOFY, SV.z0 + 0.13, { rot: PI / 2, look: 0.3, kraul: 0.3, kside: -1 }),
  K(T(127) + 0.4, PLAY.hirse[0] + 0.055, PLAY.bar + 0.009, PLAY.z, { tp: true, rot: -0.15, peck: 1, head: 0.3, look: -0.5 }), K(T(132) - 0.01, PLAY.hirse[0] + 0.055, PLAY.bar + 0.009, PLAY.z, { rot: -0.15, peck: 1, head: 0.3, look: -0.6 }),
  K(T(132), PLAY.hirse[0] + 0.055, PLAY.bar + 0.009, PLAY.z, { tp: true, rot: -0.2, look: -0.3 }), K(T(134) + 0.2, PLAY.hirse[0] + 0.055, PLAY.bar + 0.009, PLAY.z, { rot: PI / 2, look: 0 }),
  K(T(134) + 0.4, PLAY.hirse[0] + 0.12, PLAY.bar + 0.05, PLAY.z + 0.04, { rot: PI / 2, fly: 1 }), K(T(134) + 0.8, DOOR_OUT[0] + 0.15, DOOR_OUT[1] + 0.14, DOOR_OUT[2] + 0.04, { rot: -PI / 2, fly: 1 }),
  K(T(134) + 1.1, DOOR_OUT[0], DOOR_OUT[1] + 0.03, DOOR_OUT[2] + 0.03, { rot: -PI / 2, fly: 1 }), K(T(134) + 1.35, DOOR_IN[0], DOOR_IN[1] + 0.02, DOOR_IN[2] + 0.02, { rot: -PI / 2, fly: 1 }), K(T(134) + 1.65, 1.1, PY(0), PERCH[0].z, { rot: 0, fly: 0 }),
  K(T(139) + 0.5, 1.1, PY(0), PERCH[0].z, { rot: 0, puff: 0.3, kraul: 0.6, kside: -1 }), K(T(143), 1.1, PY(0), PERCH[0].z, { rot: 0, puff: 0.6, sleep: 0.6 }), K(OUTRO_T, 1.1, PY(0), PERCH[0].z, { rot: 0, puff: 0.7, sleep: 1 }),
];
export const SITS = 1.0;
export function aAt(t) { const c = animAt(A_, t, BN, BD, 0.3); c.ph = 0.3; c.scale = SITS; if (t >= OUTRO_T) c.show = 0; return c; }
export function bAt(t) { const c = animAt(B_, t, BN, BD, 1.7); c.ph = 1.7; c.scale = SITS; if (t >= OUTRO_T) c.show = 0; return c; }
export const aHead = c => sitHead(c);
// Igel (fertig): schläft im Igelhaus (Dach zu)
const IHX = (IH.x0 + IH.x1) / 2, IHZ = (IH.z0 + IH.z1) / 2;
export const igAnimAt = t => ({ x: IHX - 0.02, y: IG.fy + 0.053, z: IHZ, rot: -PI / 2 + 0.4, fat: 1, roll: 0.6, sleep: 1, sniff: 0, tf: toNew(t), seed: 0.3, scale: IGS, show: t < OUTRO_T ? 1 : 0, walk: 0, look: 0, up: 0, chew: 0, dig: 0, bristle: 0 });

// ---------- Meerschweinchen (fertig: fressen an der Gemüsebar) ----------
export const gaAt = t => ({ x: 0.3, y: MG.fy, z: 1.1, rot: PX, chew: 1, food: 1, sniff: 0, tf: toNew(t), seed: 0.3, show: t < OUTRO_T ? 1 : 0 });
export const gbAt = t => ({ x: 0.3, y: MG.fy, z: 1.27, rot: PX, chew: 1, food: 1, sniff: 0, tf: toNew(t) + 0.7, seed: 1.7, show: t < OUTRO_T ? 1 : 0 });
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

// ---------- Zwergkaninchen: liegt auf der Kühlplatte ----------
const RN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint', 'carrot', 'apple'];
const RD = { show: 1, sniff: 0.6 };
const MX = -PI / 2, KY = KG.fy + COOL.t + 0.002;
const LIE = (t, o = {}) => K(t, COOL.x + 0.07, KY, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.6, ...o });
const RA = [LIE(0), LIE(OUTRO_T, { squint: 0.8 })];
export const kanAt = t => animAt(RA, t, RN, RD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07 + (c.alert || 0) * 0.02, c.z + Math.cos(c.rot) * f]; }

// ---------- Kanarienvogel: oben auf dem Ast; schreckt auf, als die Sittiche aufs Dach kommen ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(T(38), 2, 0.85, { tp: true, look: 0.1, head: -0.4 }), BRK(T(42), 2, 0.85, { look: -0.2, head: -0.6 }),
  BRK(T(44) + 0.2, 2, 0.85, { bump: 1, puff: 0.4, head: -0.5, look: 0.3 }), BRK(T(48), 2, 0.85, { bump: 1, puff: 0.5, head: -0.6, look: -0.3 }), BRK(T(51) - 0.01, 2, 0.85, { puff: 0.4, head: -0.3 }),
  BRK(T(51), 1, 0.5, { tp: true, look: 0.1 }), BRK(T(132), 1, 0.5, { look: -0.2 }), BRK(T(140), 1, 0.5, { puff: 0.5, sleep: 0.8 }), BRK(OUTRO_T, 1, 0.5, { puff: 0.6, sleep: 1 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: Hängematte; springt den Sittichen nach; geht ins Revier, Tür zu ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HM = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
const FDZ = (FC.door[0] + FC.door[1]) / 2;
const F = [HM(0), HM(T(101) - 0.01),
  K(T(101), 1.58, 0, 1.78, { tp: true, rot: -PI / 2, sniff: 1, lookUp: 0.6 }), K(T(103), 1.5, 0, 1.76, { rot: -PI / 2 - 0.1, sniff: 1, lookUp: 0.9, rear: 0.3 }),
  K(T(104), 1.48, 0, 1.75, { rot: -PI / 2 - 0.1, rear: 1, lookUp: 1 }), K(T(105), 1.45, 0, 1.74, { rot: -PI / 2 - 0.1, rear: 1, lookUp: 1, arc: 0.14 }), K(T(107) - 0.01, 1.43, 0, 1.73, { rot: -PI / 2, rear: 0.3, lookUp: 0.6 }),
  // geht ins Revier: durch die Tür im Zaun
  K(T(107), 1.48, 0, 0.78, { tp: true, rot: PI, walk: 1, sniff: 1 }), K(T(110), 1.48, 0, FDZ + 0.06, { rot: PI, walk: 1, sniff: 1 }), K(T(111), 1.52, 0, FDZ, { rot: PI / 2, walk: 1, sniff: 1 }),
  K(T(113) + 0.2, 1.86, 0, FDZ - 0.02, { rot: PI / 2, walk: 1, sniff: 1 }), K(T(114) - 0.01, 1.88, 0, FDZ - 0.03, { rot: PI / 2 - 0.3, sniff: 1 }),
  K(T(114), 1.95, 0, FDZ - 0.05, { tp: true, rot: -PI / 2 + 0.4, sit: 0.6, sniff: 1, look: 0.2 }), K(T(119) - 0.01, 1.95, 0, FDZ - 0.05, { rot: -PI / 2 + 0.3, sit: 0.6, sniff: 1, look: -0.2 }),
  HM(T(119), { tp: true }), HM(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up * 1.2, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'a'/'ah' Sittich A (Körper/Kopf), 'b'/'bh' Partnerin, 'ab' Mitte beider Köpfe, 'fh' Frettchenkopf, 'ch' Kanarienvogel, oder [x,y,z]
// pos ['FACE', d, h, ang] = vor dem Gesicht von A
const FACE = (d, h, ang = 0) => ['FACE', d, h, ang];
const SVC = [SV.cx, 0.95, SV.cz], CABC = [SV.cx, 0.3, SV.cz], ROOFC = [SV.cx, SV.top + 0.1, 0.8], PLC = [PLAY.x, PLAY.bar - 0.04, PLAY.z];
const IN1 = [SV.x0 + 0.06, 1.3, SV.z1 - 0.06], IN2 = [SV.x1 - 0.06, 1.05, SV.z0 + 0.06], IN3 = [SV.x0 + 0.06, 0.75, SV.z0 + 0.08], IN4 = [SV.x1 - 0.07, 1.32, SV.z1 - 0.06], IN5 = [SV.x0 + 0.05, 1.08, SV.cz + 0.05], IN6 = [SV.x1 - 0.05, 0.78, SV.z1 - 0.05], FP0 = [0.93, 0.87, 1.0], FP0B = [1.3, 0.82, 1.0];
const MAIN = [
  // allein, rupft sich
  [MAIN_T, 'ah', FACE(0.32, 0.05, 0.2), 40], [T(18), 'a', [1.55, 0.55, 1.95], 44], [T(20), 'ah', FACE(0.26, 0.02, -0.4), 38], [T(22), 'ah', FACE(0.22, 0.08, 0.5), 36], [T(24), 'ah', FACE(0.25, 0.09, 0.7), 40],
  // Partnerin
  [T(26), 'ah', FACE(0.3, 0.04, -0.2), 40], [T(28), 'bh', [1.45, 0.42, 1.95], 48], [T(31), 'ab', [1.62, 0.3, 1.95], 42], [T(33), 'ab', [1.5, 0.18, 1.72], 36], [T(35), 'ab', [1.42, 0.14, 1.88], 34], [T(37), 'ab', [1.25, 0.2, 1.98], 36],
  // Kanarienvogel: Dach der Voliere
  [T(38), [1.08, V.y1 + 0.03, V.z0 + 0.22], [1.6, 2.62, 1.55], 44], [T(42), [0.95, 1.8, 2.08], [0.7, 1.6, 1.95], 55], [T(46), 'ah', [0.62, 2.55, 1.62], 40],
  // Voliere-Bau
  [T(51), 'ab', [1.6, 0.28, 1.95], 44], [T(54), CABC, [1.95, 1.1, 1.95], 46], [T(57), CABC, [1.75, 0.75, 0.15], 46], [T(59), CABC, [1.95, 0.95, 1.85], 48],
  [T(60), SVC, [2.2, 1.55, 1.95], 52], [T(61) + 0.2, [SV.x1, 0.95, SV.z0], [1.85, 1.2, -0.2], 46], [T(62) + 0.3, 'ab', [1.55, 0.35, 1.95], 44], [T(63), SVC, [2.25, 1.85, 1.75], 52], [T(65), [SV.cx, SV.top, SV.cz], [1.9, 1.75, 0.0], 46],
  [T(66), SVC, [2.3, 1.45, 1.9], 50],
  // nagen
  [T(70), 'ah', FP0, 44], [T(72), [1.0, PY(0) + 0.01, PERCH[0].z], [0.93, 0.98, 0.78], 40], [T(74), 'bh', [1.12, 1.24, 0.86], 44], [T(76), [1.0, PY(0), PERCH[0].z], [1.25, 0.96, 0.74], 40],
  // Knabberbaum
  [T(78), [STREE.x, 1.05, STREE.z + 0.1], IN2, 56], [T(80), [STREE.x, 1.0, STREE.z], IN1, 56], [T(82), [STREE.x, 1.0, STREE.z], [SV.x0 + 0.05, 1.2, SV.z0 + 0.05], 58], [T(84), [LADDER.x, 0.9, 1.05], [SV.x0 + 0.05, 1.0, SV.z0 + 0.05], 56], [T(86), [STONE.x, STONE.y, STONE.z], [1.26, 1.12, 0.76], 46],
  [T(88), [STREE.x, 1.02, STREE.z], [SV.x1 - 0.05, 1.3, SV.z0 + 0.05], 60],
  // Freiflug
  [T(92), [SV.x1, SDOOR.y0 + 0.15, 0.87], [1.95, 1.05, 1.25], 44], [T(94), 'a', IN1, 54], [T(95) + 0.3, 'a', [1.95, 1.15, 0.2], 50], [T(97), 'a', [1.05, 1.5, 2.2], 52], [T(99), 'b', [2.15, 1.7, 1.2], 52],
  [T(101), 'fa', [0.82, 0.3, 1.6], 60], [T(103), [1.52, 0.4, 1.7], [0.85, 0.28, 1.62], 62], [T(105), 'fh', [1.85, 0.75, 1.3], 48],
  // Frettchen ins Revier, Tür + Riegel
  [T(107), 'fh', [1.5, 0.5, 1.35], 46], [T(109), 'fh', [1.3, 0.55, 0.12], 48], [T(111), 'fh', [2.35, 0.75, 0.85], 46], [T(114), [1.6, 0.3, 0.45], [1.15, 0.65, 1.55], 50], [T(116), [1.585, 0.32, 0.74], [1.5, 0.45, 1.1], 38],
  // Spielplatz
  [T(118), ROOFC, [1.95, 2.05, 1.85], 48], [T(120), PLC, [1.9, 1.85, 0.3], 46], [T(122), PLC, [0.3, 1.95, 1.3], 46], [T(124), 'ab', [1.6, 1.8, 0.0], 44], [T(126), [PLAY.hirse[0], PLAY.hirse[1] - 0.06, PLAY.z], [1.55, 1.72, 1.2], 40],
  [T(128), PLC, [1.9, 1.95, 1.55], 46], [T(130), 'ab', [1.45, 1.7, 1.25], 38],
  // abends zurück, Tuch
  [T(132), PLC, [2.0, 2.0, 1.6], 48], [T(134), 'a', [1.95, 1.4, 1.5], 50], [T(136), 'a', [1.95, 1.0, 1.4], 46], [T(138), [1.08, 0.95, 0.56], [0.88, 0.86, 1.25], 52],
  [T(140) - 0.1, SVC, [2.3, 1.75, 1.95], 52],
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
  if (f === 'a' || f === 'ah') { const c = aAt(t); return f === 'ah' ? aHead(c) : [c.x, c.y + 0.06, c.z]; }
  if (f === 'b' || f === 'bh') { const c = bAt(t); return f === 'bh' ? aHead(c) : [c.x, c.y + 0.06, c.z]; }
  if (f === 'ab') { const a = aHead(aAt(t)), b = aHead(bAt(t)); return a.map((q, i) => (q + b[i]) / 2); }
  if (f === 'fh') return headPos(ferAt(t));
  if (f === 'fa') { const a = headPos(ferAt(t)), b = aHead(aAt(t)); return a.map((q, i) => q * 0.62 + b[i] * 0.38); }
  if (f === 'ch') return canHead(canAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inHG = p => inHGx(p) && p[1] > HG.cab && p[1] < HG.top;
const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < KG.fy + KG.wh;
// Kamera in der Sittich-Voliere: innen halten (Abstand zu Gitter, Boden, Dach)
function clampSV(q) { const m = 0.035; return [Math.min(SV.x1 - m, Math.max(SV.x0 + m, q[0])), Math.min(SV.top - 0.03, Math.max(SV.fy + 0.06, q[1])), Math.min(SV.z1 - m, Math.max(SV.z0 + m, q[2]))]; }
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, inS = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  const svUp = svAt(t).roof > 0.5;
  if (s.pos0[0] === 'FACE') { const c = aAt(s.t0 + 0.001), h = aHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]]; }
  else { const off = s.k % 2 && !inVol(s.pos0) && !inSV(s.pos0) && !inKG(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  if (svUp && inSV(base)) { base = clampSV(base); inS = true; }
  const inV = inVol(base);
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, tight = inV || inS, sc = Math.min(1, dist / 3) * 0.12 * (tight ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (tight ? 0.4 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (tight ? 0.4 : 1) + side * d0[0] / Ld * sc * u];
  if (inS) pos = clampSV(pos);
  // außen bleibt außen
  if (!inS && svAt(t).cab.base > 0.5 && pos[0] > SV.x0 - 0.04 && pos[0] < SV.x1 + 0.04 && pos[2] > SV.z0 - 0.04 && pos[2] < SV.z1 + 0.04 && pos[1] < SV.top + 0.06) pos[1] = SV.top + 0.06;
  if (pos[0] < CT.x1 + 0.04 && pos[2] > CT.z0 - 0.04 && pos[2] < CT.z1 + 0.04 && pos[1] < CT.top + 0.06) pos[0] = CT.x1 + 0.04;
  if (pos[0] < AQ.x1 + 0.04 && pos[2] > AQ.z0 - 0.04 && pos[2] < AQ.z1 + 0.04 && pos[1] < AQ.stand + AQ.h + 0.05) pos[0] = AQ.x1 + 0.04;
  if (pos[0] > DG.x0 - 0.04 && pos[0] < DG.x1 + 0.04 && pos[2] > DG.z0 - 0.04 && pos[2] < DG.z1 + 0.04 && pos[1] < DG.cab + DG.h + 0.05) pos[0] = DG.x0 - 0.04;
  if (pos[0] > HG.x0 - 0.03 && pos[2] > HG.z0 - 0.03 && pos[1] < HG.top + 0.05 && pos[1] > 0.02) pos[0] = Math.min(pos[0], HG.x0 - 0.03);
  if (inMG(pos) && pos[1] < MG.fy + MG.wh + 0.06) pos[1] = MG.fy + MG.wh + 0.06;
  if (inKG(pos)) pos[1] = KG.fy + KG.wh + 0.03;
  pos[2] = Math.min(pos[2], 2.52); pos[1] = Math.max(0.06, pos[1]); pos[0] = Math.min(pos[0], 2.9);
  return { pos, target: ft, fov: s.fov, dist, inV, inC: inS, inS };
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
  // Bewohner aus Folge 1–10: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = fenceDoorAt(t); s.bolt = boltAt(t); s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T ? s.tf : 0 };
  s.hut = 0; s.heat = 0;
  s.dusk = t >= T(132) ? R(t, T(132), T(132) + 0.01) : 0;   // Abend (harter Schnitt bei „Am Abend“)
  s.night = 0; s.nightAll = 0;
  s.tb = { ...TB_FERTIG, lampOn: 1 };
  s.hg = HG_FERTIG; s.ct = CT_FERTIG; s.mg = MG_FERTIG; s.ig = IG_FERTIG;
  s.pr = { scale: [SCALE.x, IG.fy, SCALE.z, 1], bowl: [BOWL.x, IG.fy, BOWL.z, 1], water: [WATER.x, IG.fy, WATER.z, 1], milk: null, grams: 600, press: 0, foodK: 1, leafT: -1, lid: 0, wormEat: 0, tf: s.tf };
  s.sv = svAt(t); s.night = s.sv.cloth > 0.55 ? 0.75 : 0;
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t); s.ham = hamAt(t); s.chin = chinAt(t);
  s.ga = gaAt(t); s.gb = gbAt(t); s.ig1 = igAnimAt(t); s.sa = aAt(t); s.sb = bAt(t);
  s.drag = { bob: 0.15, lookUp: 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  // Effekte: Federn (rupft sich), Holzspäne (nagt), Herzen (kraulen), Zzz (schlafen), Schreck (Kanarienvogel)
  const ah = aHead(s.sa);
  s.svfx = { featherT: t >= T(22) && t < T(26) ? toNew(t) - toNew(T(22)) : -1, featherAt: [S0.x + 0.01, 0.07, S0.z + 0.01], featherFloor: 0.004,
    chipT: t >= T(70) + 0.1 && t < T(78) ? toNew(t) - toNew(T(70)) : -1, chipAt: [ah[0], PY(0) + 0.005, ah[2] + 0.01] };
  s.hearts = (t >= T(35) && t < T(38)) ? R(t, T(35), T(35) + 0.3) : 0;
  s.zzz = t >= T(143) + 0.2 && t < OUTRO_T ? { p: ah, k: 1 } : null;
  s.alarm = t >= T(44) + 0.2 && t < T(51) ? UD(t, T(44) + 0.2, T(44) + 0.4, T(50), T(51) - 0.05) : 0;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', PINK = '#ff9cc2', GOLD = '#ffc531', Fp = [540, 640];
  lab(T(17), T(21), { text: 'allein', screen: Fp, color: BLUE, scale: 1.4 }); lab(T(21), T(26), { text: 'rupft sich', sub: 'die Federn', screen: Fp, color: RED, scale: 1.25 });
  lab(T(30), T(34), { text: 'Partnerin', screen: Fp, color: PINK, scale: 1.3 }); lab(T(35), T(38), { text: 'kraulen', screen: Fp, color: PINK, scale: 1.3 });
  lab(T(40), T(44), { text: 'Kanarienvogel', screen: Fp, color: GOLD, scale: 1.15 }); lab(T(45), T(51), { text: 'beißen', sub: 'in die Füße', screen: Fp, color: RED, scale: 1.35 });
  lab(T(52), T(57), { text: 'eigene Voliere', screen: Fp, color: GRN, scale: 1.15 });
  lab(T(58), T(60), { text: 'Unterschrank', screen: Fp, color: '#f4e6c4', scale: 1.15 }); lab(T(61), T(63), { text: 'Gitterwände', screen: Fp, color: '#c9ced6', scale: 1.2 }); lab(T(64), T(66), { text: 'Dach', screen: Fp, color: '#c9ced6', scale: 1.4 });
  lab(T(71), T(75), { text: 'nagen alles an', screen: Fp, color: ORA, scale: 1.1 }); lab(T(75), T(78), { text: 'Sitzstangen', screen: Fp, color: RED, scale: 1.2 });
  lab(T(80), T(83), { text: 'frische Äste', screen: Fp, color: GRN, scale: 1.2 }); lab(T(84), T(86), { text: 'Leiter', screen: Fp, color: '#f4e6c4', scale: 1.4 }); lab(T(86), T(88), { text: 'Pickstein', sub: 'für den Schnabel', screen: Fp, color: '#ffd9cf', scale: 1.2 });
  lab(T(94), T(99), { text: 'Freiflug', sub: 'jeden Tag', screen: Fp, color: BLUE, scale: 1.35 }); lab(T(102), T(107), { text: 'Frettchen', screen: Fp, color: ORA, scale: 1.3 });
  lab(T(108), T(113), { text: 'ins Revier', screen: Fp, color: ORA, scale: 1.25 }); lab(T(115), T(118), { text: 'verriegelt', screen: Fp, color: '#c9ced6', scale: 1.25 });
  lab(T(120), T(125), { text: 'Landeplatz', screen: Fp, color: GRN, scale: 1.25 }); lab(T(125), T(128), { text: 'Kolbenhirse', screen: Fp, color: GOLD, scale: 1.25 });
  lab(T(133), T(139), { text: 'fliegen', sub: 'von selbst zurück', screen: Fp, color: BLUE, scale: 1.25 }); lab(T(141), OUTRO_T, { text: 'Gute Nacht', screen: Fp, color: '#e9eefc', scale: 1.3 });
  [[T(66), T(70), 'Sittich-Voliere'], [T(88), T(92), 'Knabberbaum'], [T(128), T(132), 'Freiflug-Spielplatz']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 18 ? 0.72 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}

