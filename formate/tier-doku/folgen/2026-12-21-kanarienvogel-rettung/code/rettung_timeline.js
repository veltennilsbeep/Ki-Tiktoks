// Tier-Doku Rettungs-Reihe #3 – Kanarienvogel: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Kornnatter liegt fertig im Terrarium (lokal terra.js + TOFF).
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { RM, BT, HAM, S0 } from './tierheim.js';
import { TOFF, TY, SOIL } from './terra.js';
import { prepPath, lineOnPath, lineCoil, raise } from './snake.js';
import { V, VC, VDOOR, BATH, BOWL, SPROUT, CAGE, PERCH, brAt, brYaw } from './voliere.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen (Intro + Übergang in SCHNITT-Zeit, Rest in Roh-Zeit) ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Kanarienvogel“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch ein Vogel will fliegen …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'KANARIENVOGEL';
const GZ = (RM.z0 + RM.z1) / 2, GX = (RM.x0 + RM.x1) / 2;
export const rmY = () => RM.up + 0.037;
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];

// ---------- Kornnatter (fertig im Terrarium): liegt vorne an der Scheibe, schaut bei „Kornnatter“ hoch zur Voliere ----------
const TSY = TY + SOIL + 0.0125;
const P_FRONT = prepPath([[-2.45, TSY, -0.45], [-2.45, TSY, 0.3], [-2.38, TSY, 0.47], [-2.2, TSY, 0.48], [-2.06, TSY, 0.25], [-1.98, TSY, 0.02], [-1.93, TSY, -0.1]]);
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) {
  const tf = toNew(t);
  if (t >= T(51) && t < T(56)) { const up = R(t, T(52), T(53)); return { line: raise(lineOnPath(P_FRONT, P_FRONT.len - 0.06 + 0.04 * U(t, T(51), T(56)), { amp: 0.022 }), 0.05 + 0.08 * up, 0.22), look: 0.2 * Math.sin(tf * 1.3), lift: 0.12 + 0.15 * up, tongue: 1, tf, show: 1, milk: 0 }; }
  return { line: raise(coilS(t), 0.035, 0.12), look: 0.25 * Math.sin(tf * 0.8), lift: 0.12, tongue: 0.6, tf, show: 1, milk: 0 };
}
export const snakeLocal2World = Ln => Ln.map(p => [p[0] + TOFF.x, p[1], p[2] + TOFF.z]);
export function snakeHead(t) { const Ln = snakeAt(t).line, a = Ln[0], b = Ln[3]; return [a[0] + (a[0] - b[0]) * 0.5 + TOFF.x, a[1] + 0.008, a[2] + (a[2] - b[2]) * 0.5 + TOFF.z]; }

// ---------- Keys ----------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const HIDE = (t, o = {}) => K(t, 0, -50, 0, { show: 0, ...o });
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
function animAt(A, t, NUM, DEF, seed = 0) {
  let i = A.findIndex(k => k.t > t); if (i < 0) i = A.length;
  const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), seed };
  let x, y, z, rot;
  if (i >= A.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = a.y; z = a.z; rot = a.rot || 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || a.run || b.run) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu) + (b.arc || 0) * Math.sin(PI * su); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}

// ---------- Kanarienvogel ----------
const CN = ['fly', 'hop', 'puff', 'sleep', 'peck', 'sing', 'shake', 'look', 'tiltH', 'bump', 'show', 'pitch', 'close', 'head'];
const CD = { show: 1 };
const FL = 0.0;                                 // Boden
const CY = 0.1 + 0.006 - 0.06;                       // Sitzstange im kleinen Käfig
const P1 = (x, o = {}) => K(0, x, PERCH[0].y + 0.009, PERCH[0].z, o);
const BR = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const at = (t, k) => ({ ...k, t });
const FACE_V = 0;                                // Blick +z (zur Voliere)
const FACE_R = PI;                               // Blick -z (in den Raum)
const CA = [
  // nach der Landung: hüpft, schaut sich um, flattert bei „fliegen“ kurz hoch
  K(0, S0.x, FL, S0.z, { rot: 0.4 }), K(T(17), S0.x + 0.03, FL, S0.z + 0.02, { rot: 0.1, hop: 1 }),
  K(T(18) + 0.05, S0.x + 0.05, FL, S0.z + 0.03, { rot: 0.0, look: 0.3 }),
  K(T(19), S0.x + 0.1, FL + 0.22, S0.z + 0.06, { rot: -0.3, fly: 1, arc: 0.1 }), K(TE(20), S0.x + 0.0, FL, S0.z + 0.02, { rot: -0.6, fly: 0, arc: 0.12 }),
  // kleiner Käfig ploppt um ihn herum (bei „kleinen Käfig“), dann sitzt er auf der Stange, hüpft, Flügel stoßen an
  K(T(22), S0.x + 0.0, FL, S0.z + 0.02, { rot: -0.6 }), K(T(22) + 0.3, S0.x + 0.0, FL + 0.035, S0.z + 0.02, { rot: -0.6 }),
  K(T(24), CAGE.x, CY + 0.06, CAGE.z, { rot: -0.9, hop: 0.6, bump: 0.4, arc: 0.04 }), K(T(28), CAGE.x, CY + 0.06, CAGE.z, { rot: -1.1, hop: 1, bump: 1 }),
  // schaut zu, wie die Voliere entsteht
  K(T(29), CAGE.x, CY + 0.06, CAGE.z, { tp: true, rot: 0.2, look: 0.2 }), K(T(47) - 0.01, CAGE.x, CY + 0.06, CAGE.z, { rot: 0.1, look: -0.3 }),
  // in der Voliere auf der Plastikstange; Frettchen + Kornnatter: plustert sich auf, rückt nach hinten
  K(T(47), 0.85, PERCH[0].y + 0.009, PERCH[0].z, { tp: true, rot: FACE_R + 0.4 }), K(T(50), 0.85, PERCH[0].y + 0.009, PERCH[0].z, { rot: FACE_R, puff: 0.5, look: -0.2 }),
  K(T(51) + 0.3, 0.95, PERCH[1].y + 0.009, PERCH[1].z, { rot: FACE_R + 0.3, fly: 1, puff: 0.3, arc: 0.12 }), K(T(53), 0.98, PERCH[1].y + 0.009, PERCH[1].z, { rot: FACE_R + 0.2, fly: 0, puff: 0.6 }),
  K(T(56), 0.98, PERCH[1].y + 0.009, PERCH[1].z, { rot: FACE_R + 0.2, puff: 0.5 }), K(T(68) - 0.01, 0.98, PERCH[1].y + 0.009, PERCH[1].z, { rot: FACE_R - 0.1, puff: 0.0 }),
  K(T(68), 0.6, PERCH[0].y + 0.009, PERCH[0].z, { tp: true, rot: FACE_R + 0.2 }),
  // Plastikstange: rutscht, tritelt
  K(T(72), 0.6, PERCH[0].y + 0.009, PERCH[0].z, { tp: true, rot: FACE_R + 0.5 }), K(T(78) - 0.01, 0.62, PERCH[0].y + 0.009, PERCH[0].z, { rot: FACE_R + 0.4, shake: 0.15 }),
  // Stangen raus: sitzt im Sand, Äste wachsen
  K(T(78), 0.62, V.y0 + 0.006, 2.16, { tp: true, rot: FACE_R + 0.3, look: 0.4 }), K(T(86) - 0.01, 0.62, V.y0 + 0.006, 2.16, { rot: FACE_R + 0.2, look: -0.3 }),
  // auf dem dicken Ast
  BR(T(86), 0, 0.42, { tp: true }), at(T(88), BR(0, 0, 0.42, { look: 0.3 })), BR(T(88) + 0.6, 0, 0.5, { hop: 0.4 }), BR(T(90) - 0.01, 0, 0.52),
  // baden: wartet auf dem Ast nahe der Tür
  BR(T(90), 1, 0.15, { tp: true, look: 0.3 }), BR(T(103) - 0.01, 1, 0.15, { look: -0.3 }),
  // im Badehaus: steht im Wasser, schüttelt sich
  K(T(103), BATH.x + 0.02, BATH.y + 0.03, BATH.z + 0.01, { tp: true, rot: PI - 0.5, shake: 1 }), K(T(113) - 0.01, BATH.x - 0.02, BATH.y + 0.03, BATH.z + 0.01, { rot: PI - 0.2, shake: 1 }),
  // am Napf: pickt, wirft Schalen raus
  K(T(113), BOWL.x, V.y0 + 0.045, BOWL.z, { tp: true, rot: FACE_R + 0.3, peck: 1 }), K(T(121) - 0.01, BOWL.x, V.y0 + 0.045, BOWL.z, { rot: FACE_R - 0.2, peck: 1 }),
  K(T(121), BOWL.x, V.y0 + 0.045, BOWL.z, { tp: true, rot: FACE_R + 0.1, peck: 0.5 }), K(T(128) - 0.01, BOWL.x, V.y0 + 0.045, BOWL.z, { rot: FACE_R + 0.2, peck: 0.6 }),
  // Futterhaus wird gebaut: wartet auf dem Ast
  BR(T(128), 0, 0.72, { tp: true, look: 0.3 }), BR(T(135) - 0.01, 0, 0.72, { look: -0.4 }),
  // pickt durch die Öffnung im Futterhaus
  K(T(135), BOWL.x, V.y0, BOWL.z - 0.16, { tp: true, rot: FACE_V, peck: 1 }), K(T(144) - 0.01, BOWL.x + 0.01, V.y0, BOWL.z - 0.16, { rot: FACE_V + 0.05, peck: 1 }),
  // Keimfutter
  K(T(144), SPROUT.x - 0.02, V.y0, SPROUT.z - 0.11, { tp: true, rot: FACE_V + 0.2, peck: 1 }), K(T(148) - 0.01, SPROUT.x - 0.02, V.y0, SPROUT.z - 0.11, { rot: FACE_V + 0.1, peck: 1 }),
  // Abend: auf dem mittleren Ast, müde
  BR(T(148), 1, 0.5, { tp: true, puff: 0.2 }), BR(T(158), 1, 0.5, { puff: 0.5, close: 0.3 }), BR(T(164) - 0.01, 1, 0.5, { puff: 0.7, close: 0.6 }),
  BR(T(164), 1, 0.5, { tp: true, puff: 0.8, close: 0.8 }), BR(T(172), 1, 0.5, { puff: 1, sleep: 1 }), BR(T(177) - 0.01, 1, 0.5, { puff: 1, sleep: 1 }),
  // Morgen: wacht auf, plustert sich aus, singt
  BR(T(177), 1, 0.5, { puff: 0.8, sleep: 0.6 }), BR(T(179), 1, 0.5, { puff: 0.2, sleep: 0 }), BR(T(180), 1, 0.5, { tp: true, sing: 1, head: -0.15 }), BR(OUTRO_T, 1, 0.5, { sing: 1, head: -0.15 }),
];
export const canAt = t => animAt(CA, t, CN, CD, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + c.fly * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const F = [
  K(0, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1 }), K(T(47) - 0.01, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.25, curl: 1, sleep: 1 }),
  // „Frettchen … jagen kleine Tiere“: läuft zur Voliere, richtet sich auf
  K(T(47), 1.15, 0, 1.2, { tp: true, rot: -0.6, walk: 1, sniff: 1 }), K(T(49), 0.85, 0, 1.6, { rot: -0.4, walk: 1, sniff: 1 }),
  K(T(49) + 0.35, 0.8, 0, 1.66, { rot: 0.0, rear: 1, lookUp: 0.9, sniff: 1 }), K(T(56) - 0.01, 0.8, 0, 1.67, { rot: 0.05, rear: 1, lookUp: 1, sniff: 1 }),
  // Schloss: sitzt davor, schaut hoch, enttäuscht
  K(T(56), 0.5, 0, 1.32, { tp: true, rot: 0.3, lookUp: 0.8, sit: 1 }), K(T(68) - 0.01, 0.5, 0, 1.32, { rot: 0.25, lookUp: 0.9, sit: 1, sad: 0.5 }),
  K(T(68), HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { tp: true, rot: 0.2, curl: 1, sleep: 1 }), K(T(121) - 0.01, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.25, curl: 1, sleep: 1 }),
  // frisst die Schalen vom Boden
  K(T(121), 0.95, 0, 1.25, { tp: true, rot: -0.3, walk: 1, sniff: 1 }), K(T(123), 0.72, 0, 1.5, { rot: -0.1, sniff: 1, dig: 0.5, chew: 1, pitch: 0.3 }), K(T(128) - 0.01, 0.62, 0, 1.52, { rot: 0.2, sniff: 1, dig: 0.5, chew: 1, pitch: 0.3 }),
  K(T(128), HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { tp: true, rot: 0.2, curl: 1, sleep: 1 }), K(OUTRO_T - 0.01, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.25, curl: 1, sleep: 1 }),
  HIDE(OUTRO_T, { tp: true }),
];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f, c.y + 0.06 + up, c.z + Math.cos(c.rot) * f]; }
// Rennmäuse (oben auf dem Regal, wie in Folge 2)
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(T(90), -0.2, 0, 0.02, { rot: 0.7, rear: 0.6 }), K(T(90) + 0.01, 0.02, 0, 0.06, { tp: true, rot: 0.4, rear: 0.7, chew: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(T(90), 0.3, 0, -0.05, { rot: -0.4 }), K(T(90) + 0.01, 0.14, 0, 0.1, { tp: true, rot: -0.3, chew: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'c'/'ch' Kanarienvogel (Körper/Kopf), 'f'/'fh' Frettchen, 'd' Bartagame, 'h' Schlange, oder [x,y,z]
// pos: [x,y,z] fest | ['REL', dx, dy, dz] relativ zum Ziel beim Schnitt
const REL = (dx, dy, dz) => ['REL', dx, dy, dz];
const INR = (x, y, z) => [x, y, z];
const VM = [VC.x, 1.25, VC.z];
const MAIN = [
  [MAIN_T, 'c', REL(0.35, 0.12, 0.45), 44], [T(17), 'ch', REL(-0.3, 0.06, 0.42), 44], [T(19), 'c', REL(0.15, 0.25, 0.7), 50],
  [T(22), [CAGE.x, 0.17, CAGE.z], REL(0.4, 0.25, 0.65), 46], [T(25), 'c', REL(-0.3, 0.06, 0.45), 44], [T(27), 'c', REL(0.32, 0.14, 0.42), 44],
  [T(29), 'c', REL(0.1, 0.25, -0.55), 52], [T(33), 'c', REL(0.32, 0.12, 0.34), 46],
  [T(38), [VC.x, 0.35, VC.z], [VC.x - 0.9, 1.25, 0.0], 54], [T(41), [VC.x, 1.1, VC.z], [VC.x + 1.0, 1.5, -0.3], 56], [T(43), [VC.x, 1.3, VC.z], [VC.x - 0.9, 1.7, -0.2], 56],
  [T(44), [VC.x, 1.95, VC.z], [VC.x + 0.5, 2.45, 0.75], 56], [T(46), VM, [VC.x - 0.2, 1.5, -0.75], 56],
  [T(47), 'f', REL(0.5, 0.35, -0.6), 48], [T(49), [0.8, 0.38, 1.65], [0.3, 0.42, 0.75], 56], [T(51), 'c', INR(1.28, 1.25, 2.44), 56],
  [T(52), 'h', [-2.33, 1.02, 1.98], 52], [T(54), 'h', [-1.5, 0.78, 1.95], 46],
  [T(56), [VC.x, 1.25, V.z0], [VC.x + 0.7, 1.5, 0.6], 54], [T(59), [0.95, 1.3, V.z0], [1.05, 1.32, 1.35], 46],
  [T(64), [VDOOR.x1, 0.86, V.z0 - 0.02], [VDOOR.x1 + 0.3, 1.02, 1.32], 44],
  [T(68), VM, [VC.x + 0.5, 1.45, -0.8], 56],
  [T(72), 'c', INR(0.4, 1.06, 1.96), 52], [T(75), 'c', INR(1.28, 1.15, 2.44), 50],
  [T(78), [VC.x, 1.2, VC.z], [VC.x - 0.3, 1.45, -0.6], 56], [T(80), [0.9, 1.05, 2.25], INR(-0.05, 1.35, 2.0), 60], [T(83), [VC.x, 1.35, VC.z], [VC.x + 0.6, 1.55, -0.2], 56],
  [T(86), 'c', INR(0.15, 1.15, 1.96), 52], [T(88), 'ch', REL(-0.22, 0.05, -0.22), 44],
  [T(90), 'c', INR(1.28, 1.25, 2.0), 50], [T(92), 'ch', REL(0.3, 0.03, -0.1), 44],
  [T(95), [BATH.x, 0.88, V.z0], [BATH.x + 0.6, 1.1, 1.05], 50], [T(98), [BATH.x, BATH.y + 0.1, BATH.z], [BATH.x + 0.5, 1.2, 1.05], 48], [T(100), [BATH.x, BATH.y + 0.12, BATH.z], [BATH.x - 0.4, 1.05, 1.25], 46],
  [T(103), 'c', REL(0.12, 0.12, -0.4), 44], [T(106), 'c', REL(-0.1, 0.1, -0.38), 42], [T(109), [BATH.x + 0.15, 0.95, V.z0], [BATH.x + 0.6, 1.25, 0.7], 52],
  [T(113), 'c', INR(1.3, 0.7, 2.42), 50], [T(115), 'c', REL(-0.25, 0.08, -0.15), 46], [T(118), [BOWL.x - 0.2, 0.3, 1.75], [BOWL.x + 0.55, 0.75, 1.2], 50],
  [T(121), 'fh', [1.2, 0.32, 1.78], 50], [T(124), 'fh', [0.25, 0.3, 1.8], 48],
  [T(128), [BOWL.x, 0.55, BOWL.z], INR(0.5, 0.85, 2.42), 52], [T(131), [BOWL.x, 0.55, BOWL.z], INR(1.3, 0.8, 2.45), 52], [T(133), [BOWL.x, 0.52, BOWL.z], INR(0.95, 0.72, 2.46), 50],
  [T(135), 'c', INR(0.75, 0.6, 2.0), 46], [T(137), [BOWL.x, 0.52, BOWL.z], INR(1.15, 0.68, 2.46), 48],
  [T(139), [SPROUT.x, 0.48, SPROUT.z], INR(0.95, 0.66, 1.98), 46], [T(142), 'c', INR(0.4, 0.6, 2.2), 44],
  [T(144), [BOWL.x - 0.15, 0.52, 2.1], INR(0.25, 0.78, 1.95), 54],
  [T(148), [1.0, 0.9, -1.5], [0.0, 1.7, 1.6], 60], [T(152), 'd', [1.25, 1.25, -1.05], 50], [T(155), [-0.3, 1.0, 0.3], [2.2, 1.7, -1.6], 56],
  [T(158), 'c', INR(1.28, 1.35, 2.0), 50], [T(160), 'ch', REL(0.26, 0.04, -0.2), 44],
  [T(164), [VC.x, 2.15, V.z0 - 0.03], [VC.x + 0.3, 1.6, 0.9], 50], [T(167), VM, [VC.x - 0.3, 1.45, -0.6], 56], [T(170), VM, [VC.x - 0.5, 1.35, -0.5], 56],
  [T(172), VM, [VC.x + 0.2, 1.45, -0.8], 56], [T(174), 'c', INR(0.42, 1.4, 1.95), 50],
  [T(176), VM, [VC.x + 0.1, 1.5, -0.9], 58],
  [T(180), 'ch', REL(0.28, 0.05, -0.2), 44],
];
export const SHOTS = [];
const TPS = CA.filter(k => k.tp && k.t > MAIN_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, ...F.filter(k => k.tp && k.t > MAIN_T).map(k => k.t), OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
// Schlüssel-Einstellung übernehmen, die im ersten Teil der Einstellung beginnt (sonst geht der Bauschritt verloren)
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'c' || f === 'ch') { const c = canAt(t); return f === 'ch' ? canHead(c) : [c.x, c.y + 0.06 + c.fly * 0.03, c.z]; }
  if (f === 'h') return snakeHead(t);
  if (f === 'f' || f === 'fh') { const a = ferAt(t); return f === 'fh' ? headPos(a) : [a.x, a.y + 0.05 + (a.rear || 0) * 0.08, a.z]; }
  if (f === 'd') return [BT.x1 - 0.35, BT.cab + 0.2, (BT.z0 + BT.z1) / 2 - 0.05];
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
// Kamera im Terrarium bzw. in der Voliere -> nur kleine Bewegung, innen festhalten
const inTer = p => p[0] < -2.27 && p[0] > -2.95 && p[2] > 0.86 && p[2] < 2.08 && p[1] > 0.66 && p[1] < 1.38;
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  if (s.pos0[0] === 'REL') { const sd = s.k % 2 ? -1 : 1, c = Math.cos(0.35 * (s.k % 2)), sn = Math.sin(0.35 * (s.k % 2)) * sd; const [dx, , dz] = [s.pos0[1], 0, s.pos0[3]];
    base = [f0[0] + dx * c - dz * sn, f0[1] + s.pos0[2], f0[2] + dx * sn + dz * c]; }
  else { const off = s.k % 2 && !inTer(s.pos0) && !inVol(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  const inT = inTer(base), inV = inVol(base);
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (inT || inV ? 0.15 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (inT || inV ? 0.3 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (inT || inV ? 0.3 : 1) + side * d0[0] / Ld * sc * u];
  if (inT) pos = [Math.min(-2.29, Math.max(-2.93, pos[0])), Math.min(1.36, Math.max(0.7, pos[1])), Math.min(2.06, Math.max(0.88, pos[2]))];
  if (inV) pos = [Math.min(V.x1 - 0.04, Math.max(V.x0 + 0.04, pos[0])), Math.min(V.y1 - 0.05, Math.max(V.y0 + 0.06, pos[1])), Math.min(V.z1 - 0.04, Math.max(V.z0 + 0.04, pos[2]))];
  // nie hinter die Vorderwand / in die Möbel
  pos[2] = Math.min(pos[2], 2.52); pos[1] = Math.max(0.12, pos[1]);
  return { pos, target: ft, fov: s.fov, dist, inV };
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
  // Bewohner aus Folge 1+2: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = rmY(t); s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  // ---- Voliere
  const a = T(40), b = T(43), c = T(46);
  s.vBase = R(t, T(38), T(38) + 0.35); s.vTray = R(t, a, a + 0.35);
  s.vPosts = [0, 1, 2, 3].map(k => R(t, b - 0.15 + k * 0.08, b + 0.2 + k * 0.08));
  s.vWalls = [0, 1, 2, 3].map(k => R(t, b + 0.1 + k * 0.12, b + 0.5 + k * 0.12));
  s.vRoof = R(t, c - 0.1, c + 0.25); s.vDoor = R(t, c + 0.1, c + 0.3);
  s.vPerch = R(t, c + 0.2, c + 0.4) * (1 - R(t, T(79), T(79) + 0.35));
  s.vFine = R(t, T(59), T(61)); s.vLock = R(t, T(66), T(66) + 0.3);
  s.cage = R(t, T(22), T(22) + 0.25) * (t < T(47) ? 1 : 0);
  s.br = [0, 1, 2].map(k => R(t, T(80) + k * 0.35, T(80) + 0.6 + k * 0.35));
  // Tür auf fürs Badehaus, Badehaus baut sich
  s.vDoorOpen = t < T(113) ? R(t, T(96), T(96) + 0.4) : 0;
  s.bathOn = t < T(113); s.bath = { tub: R(t, T(99), T(99) + 0.25), water: R(t, T(99) + 0.25, T(99) + 0.7), walls: [0, 1, 2].map(k => R(t, T(102) - 0.3 + k * 0.1, T(102) + k * 0.1)), roof: R(t, T(102) + 0.15, T(102) + 0.45) };
  s.drops = t >= T(103) && t < T(113) ? toNew(t) - toNew(T(103)) : -1;
  // Schalen fliegen raus (T(115)…T(121)), liegen auf dem Boden, Frettchen frisst sie (ab T(123))
  s.huskT = t >= T(115) ? toNew(t) - toNew(T(115)) : -1; s.huskEat = t >= T(123) ? U(t, T(123), T(128)) : 0; s.huskOut = t < T(128);
  s.huskIn = t >= T(136) && t < T(144) ? toNew(t) - toNew(T(136)) : -1;
  s.fh = { base: R(t, T(132), T(132) + 0.25), walls: [0, 1, 2, 3].map(k => R(t, T(132) + 0.2 + k * 0.1, T(132) + 0.5 + k * 0.1)), roof: R(t, T(134) - 0.05, T(134) + 0.3) };
  s.sprout = R(t, T(143), T(143) + 0.3);
  // Abend, Rollo, Morgen
  s.dusk = R(t, T(148), T(153)) * (1 - R(t, T(176), T(178)));
  s.rollBox = R(t, T(165), T(165) + 0.3); s.cloth = R(t, T(166), T(171) + 0.2) * (1 - R(t, T(177) + 0.1, T(179) + 0.2));
  s.night = R(t, T(171), T(172)) * (1 - R(t, T(177), T(178)));
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t);
  const bt = t > T(150) && t < T(158);
  s.drag = { bob: bt ? 0.6 : 0.15, lookUp: bt ? 0.4 : 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = t >= T(180) && t < OUTRO_T ? toNew(t) - toNew(T(180)) : -1;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', Fp = [540, 640];
  lab(T(19), T(21), { text: 'fliegen', screen: Fp, color: GRN, scale: 1.35 });
  lab(T(24), T(29), { text: 'zu klein', screen: Fp, color: RED, scale: 1.35 });
  lab(T(40), T(41) + 0.2, { text: 'Bodenwanne', screen: Fp, scale: 1.1 }); lab(T(43), T(44), { text: 'Gitterwände', screen: Fp, color: ORA, scale: 1.1 }); lab(T(46), T(47), { text: 'Dach', screen: Fp, color: BLUE, scale: 1.4 });
  lab(T(49), T(56), { text: 'Jäger', screen: Fp, color: RED, scale: 1.4 });
  lab(T(59), T(62), { text: 'feines Gitter', sub: '1,2 cm', screen: Fp, color: BLUE, scale: 1.1 });
  lab(T(65), T(68), { text: 'Schloss', screen: Fp, color: '#ffd23a', scale: 1.35 });
  lab(T(73), T(76), { text: 'glatt', screen: Fp, color: RED, scale: 1.4 }); lab(T(76), T(78), { text: 'wunde Füße', screen: Fp, color: RED, scale: 1.15 });
  lab(T(80), T(82), { text: 'Naturäste', screen: Fp, color: ORA, scale: 1.2 }); lab(T(82), T(86), { text: 'dick & dünn', screen: Fp, color: ORA, scale: 1.2 });
  lab(T(92), T(95), { text: 'jeden Tag', screen: Fp, color: BLUE, scale: 1.3 });
  lab(T(104), T(109), { text: 'kein Wasser', sub: 'im Zimmer', screen: Fp, color: BLUE, scale: 1.15 });
  lab(T(117), T(121), { text: 'Körnerschalen', screen: Fp, color: ORA, scale: 1.0 });
  lab(T(123), T(128), { text: 'frisst mit', screen: Fp, color: RED, scale: 1.3 });
  lab(T(133), T(135) + 0.2, { text: 'Glaswände', screen: Fp, color: BLUE, scale: 1.2 }); lab(T(136), T(139), { text: 'bleibt drin', screen: Fp, color: GRN, scale: 1.25 });
  lab(T(142), T(144), { text: 'Keimfutter', screen: Fp, color: GRN, scale: 1.2 });
  lab(T(150), T(157), { text: 'Wärmelampe', sub: 'bis abends', screen: Fp, color: ORA, scale: 1.15 });
  lab(T(161), T(164), { text: '12 Stunden', sub: 'Schlaf', screen: Fp, color: BLUE, scale: 1.2 });
  lab(T(177), T(181), { text: 'Guten Morgen', screen: Fp, color: '#ffd23a', scale: 1.1 });
  [[T(68), T(72), 'Voliere'], [T(86), T(90), 'Sitzäste'], [T(109), T(113), 'Badehaus'], [T(144), T(148), 'Futterstation'], [T(172), T(176), 'Nachtrollo']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 11 ? 0.95 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
