// Tier-Doku Rettungs-Reihe #14 – Farbmaus: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Alle Bewohner aus Folge 1–13 fertig (Gecko sonnt sich auf dem warmen Felsen).
// Neu: 3 Farbmäuse (makeRatHQ('m'/'m2'/'m3'), Skalierung MS), Mäusehaus hoch an der rechten Wand über dem Hamster (mausglas.js):
// Wandregal, Glasbecken, Gitterdeckel, Einstreu mit Gängen + Heu-Nest, 2 Freundinnen, Riegel, Etagen + Seil + Laufrad.
// Mitbewohner: Kornnatter (Mäuse = Futter → weit weg), Frettchen richtet sich am Hamstergehege auf → Riegel. Abends: alle schlafen, die drei rennen im Rad.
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
import { RT, HAMK, RT_FERTIG, inRT } from './ratturm.js';
import { GT, GY, ROCKS, GT_FERTIG } from './geckoterra.js';
import { MH, MS, MWHEEL, METAGE, MBOWL, MTUN, mtunAt, MH_FERTIG, inMH } from './mausglas.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Farbmaus“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch hier wohnt auch die Kornnatter …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'FARBMAUS';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
export const IGS = 0.85;
const PX = PI / 2;
export { MS };

// ---------- Mäusehaus: Bau-Fortschritt ----------
export function mhAt(t) {
  if (t >= OUTRO_T) return { ...MH_FERTIG };
  const r = (a, b) => R(t, a, b);
  return {
    brackets: [r(T(47) - 0.15, T(48)), r(T(47), T(48) + 0.15)], shelf: r(T(48), T(50) + 0.1),
    floor: r(T(51), T(52) + 0.1), walls: [r(T(53) - 0.05, T(54)), r(T(53) + 0.05, T(54) + 0.1), r(T(54), T(55) + 0.05), r(T(54) + 0.1, T(55) + 0.15)],
    lid: r(T(57), T(58) + 0.15), lidOpen: UD(t, T(89) + 0.1, T(90) + 0.1, T(93) + 0.05, T(94)), bolt: r(T(113), T(115)),
    soil: r(T(70), T(73) + 0.1), flakeT: t >= T(69) && t < T(73) + 0.4 ? toNew(t) - toNew(T(69)) : -1, nest: r(T(75), T(76) + 0.15),
    dig: R(t, T(73) + 0.1, T(78) + 0.1),
    etage: [r(T(127) - 0.05, T(128)), r(T(127) + 0.2, T(128) + 0.25)], ladder: r(T(128), T(129)), rope: r(T(129) - 0.05, T(130) + 0.05),
    wheel: r(T(132), T(133) + 0.1), spin: t >= T(135) && t < T(139) ? toNew(t) * 0.6 : t >= T(139) ? toNew(t) * 1.6 : 0, bowl: r(T(74), T(75)), bottle: r(T(76), T(77)),
  };
}
// Bodenhöhe im Becken (Glasboden bzw. Einstreu)
export function floorH(t) { const g = mhAt(t); return MH.soil * g.soil; }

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
  if (i >= A.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = a.y; z = a.z; rot = a.rot || 0; out.fl = a.fl || 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || a.run || b.run) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu) + (b.arc || 0) * Math.sin(PI * su); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); out.fl = a.fl || 0; }
  return { ...out, x, y, z, rot };
}

// ---------- Farbmäuse ----------
// fl: 1 = steht im Becken (y = Glasboden + Einstreuhöhe)
const MN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'chew', 'sad', 'sleep', 'curl', 'groom', 'climb', 'lie', 'headX', 'pitch', 'show', 'shiver', 'tun'];
const MD = { show: 1, sniff: 0.8 };
const FY = MH.fy;
const XT = MH.x0 + MH.t + 0.002 + MH.tx * 0.5;               // Gang-Mitte hinter der Frontscheibe
const WAIT = { x: 2.08, z: 2.22 };                           // wartet am Boden vor dem Hamster-Gehege
const SAD = { x: 2.62, z: 2.02 };                            // sitzt allein auf der Einstreu
const HUD = { x: 2.78, z: 1.93 };                            // kuscheln hinten links
const WR = MWHEEL, WCY = MH.sy + 0.02 + WR.r + 0.008;         // Laufrad-Achse
const inWheel = (k) => { const a = (k - 1) * 0.72; return { x: WR.x + (k - 1) * 0.026, y: WCY - WR.r * Math.cos(a) + 0.002, z: WR.z + WR.r * Math.sin(a), pitch: -a }; };
const E1 = METAGE[0], E2 = METAGE[1];
const MA = [
  K(0, S0.x, 0, S0.z, { rot: 1.0 }),
  // Kornnatter-Abschnitt: schnuppert am Boden, dann erstarrt sie
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: 0.6, look: 0.3 }), K(T(27) - 0.01, S0.x, 0, S0.z, { rot: 0.5, look: -0.3, sniff: 1 }),
  K(T(27), S0.x, 0, S0.z, { tp: true, rot: -1.2, rear: 0.35, lookUp: 0.1, shiver: 1, sniff: 0, sad: 0.5 }), K(T(33) - 0.01, S0.x, 0, S0.z, { rot: -1.2, rear: 0.3, lookUp: 0.15, shiver: 1, sniff: 0, sad: 0.6, look: 0.1 }),
  // läuft nach rechts zum Hamster-Gehege
  K(T(33), S0.x + 0.05, 0, S0.z + 0.02, { tp: true, rot: 1.35, run: 1 }), K(T(38), 1.55, 0, 1.78, { rot: 1.25, run: 1 }), K(T(42), 1.9, 0, 2.02, { rot: 0.9, run: 1 }), K(T(44), WAIT.x, 0, WAIT.z, { rot: 0.7, walk: 1 }),
  K(T(45) - 0.01, WAIT.x, 0, WAIT.z, { rot: 0.9, lookUp: 0.3 }),
  // schaut zu, wie das Mäusehaus hoch an der Wand entsteht
  K(T(45), WAIT.x, 0, WAIT.z, { tp: true, rot: 1.0, rear: 0.9, lookUp: 0.7, look: 0.1 }), K(T(52), WAIT.x, 0, WAIT.z, { rot: 1.05, rear: 1, lookUp: 0.8, look: -0.15 }), K(T(59) - 0.01, WAIT.x, 0, WAIT.z, { rot: 1.0, rear: 0.9, lookUp: 0.75, look: 0.1 }),
  // „Mäusehaus“: sitzt im leeren Becken
  K(T(59), 2.62, FY, 2.12, { tp: true, fl: 1, rot: -0.6, look: 0.2 }), K(T(63) - 0.01, 2.62, FY, 2.12, { fl: 1, rot: -0.7, look: -0.2 }),
  // Glasboden: scharrt vergeblich in der Ecke
  K(T(63), 2.5, FY, 1.9, { tp: true, fl: 1, rot: PI + 0.5, dig: 1 }), K(T(67), 2.5, FY, 1.9, { fl: 1, rot: PI + 0.6, dig: 1, look: 0.2 }), K(T(69) - 0.01, 2.5, FY, 1.9, { fl: 1, rot: PI + 0.5, dig: 0.5, lookUp: 0.3 }),
  // Einstreu rieselt: sitzt hinten und schaut hoch
  K(T(69), 2.82, FY, 2.36, { tp: true, fl: 1, rot: -2.4, lookUp: 0.5 }), K(T(73), 2.82, FY, 2.36, { fl: 1, rot: -2.3, lookUp: 0.3, look: 0.2 }),
  // gräbt sich durch den Gang zum Nest (Pfad MTUN, Kopf voraus)
  K(T(73) + 0.1, 0, 0, 0, { tp: true, tun: 0, dig: 1 }), K(T(78) + 0.1, 0, 0, 0, { tun: 0.42, dig: 1 }), K(T(79) - 0.01, 0, 0, 0, { tun: 0.42, dig: 0.2, curl: 0.3 }),
  // allein traurig
  K(T(79), SAD.x, FY, SAD.z, { tp: true, fl: 1, rot: -1.4, sad: 1, curl: 0.5, sniff: 0.2 }), K(T(89) - 0.01, SAD.x, FY, SAD.z, { fl: 1, rot: -1.45, sad: 1, curl: 0.55, sniff: 0.2, look: 0.1 }),
  K(T(89), SAD.x, FY, SAD.z, { tp: true, fl: 1, rot: -1.5, sad: 0.8, curl: 0.3, lookUp: 0.3 }), K(T(91), SAD.x, FY, SAD.z, { fl: 1, rot: -1.2, sad: 0, lookUp: 0.6, rear: 0.5 }), K(T(94) - 0.01, SAD.x, FY, SAD.z, { fl: 1, rot: -0.6, rear: 0.2, look: 0.3 }),
  // kuscheln
  K(T(94), HUD.x, FY, HUD.z, { tp: true, fl: 1, rot: -0.3, curl: 1, sleep: 0.6, sniff: 0.3 }), K(T(98) - 0.01, HUD.x, FY, HUD.z, { fl: 1, rot: -0.3, curl: 1, sleep: 0.8, sniff: 0.3 }),
  // Frettchen unten: erstarren vorne an der Scheibe und schauen runter
  K(T(98), 2.5, FY, 2.0, { tp: true, fl: 1, rot: -PX, sniff: 1, look: 0.2 }), K(T(104), 2.5, FY, 2.0, { fl: 1, rot: -PX, lookUp: -0.45, rear: 0.2, shiver: 0.8 }), K(T(111) - 0.01, 2.5, FY, 2.0, { fl: 1, rot: -PX, lookUp: -0.5, rear: 0.25, shiver: 1 }),
  // Riegel: schauen hoch zum Deckel
  K(T(111), 2.55, FY, 2.08, { tp: true, fl: 1, rot: -1.2, rear: 0.6, lookUp: 0.6 }), K(T(118) - 0.01, 2.55, FY, 2.08, { fl: 1, rot: -1.1, rear: 0.5, lookUp: 0.4, look: 0.2 }),
  // nachts: will klettern – steht an der Scheibe hoch
  K(T(118), 2.43, FY, 1.98, { tp: true, fl: 1, rot: -PX, rear: 1, lookUp: 0.9, climb: 0.0 }), K(T(125) - 0.01, 2.43, FY, 1.98, { fl: 1, rot: -PX, rear: 1, lookUp: 0.95, look: 0.2 }),
  // Etagen kommen: wartet, dann oben auf Etage 2
  K(T(125), 2.66, FY, 2.12, { tp: true, fl: 1, rot: -2.3, lookUp: 0.4 }), K(T(135) - 0.01, 2.66, FY, 2.12, { fl: 1, rot: -2.1, lookUp: 0.3, look: -0.2 }),
  K(T(135), 2.86, E2.y, 2.14, { tp: true, rot: -PX, look: 0.2, sniff: 1 }), K(T(139) - 0.01, 2.86, E2.y, 2.14, { rot: -PX - 0.2, look: -0.2, sniff: 1 }),
  // Abend: alle drei rennen im Laufrad
  K(T(139), inWheel(1).x, inWheel(1).y, inWheel(1).z, { tp: true, rot: PI, run: 1, pitch: inWheel(1).pitch }), K(OUTRO_T, inWheel(1).x, inWheel(1).y, inWheel(1).z, { rot: PI, run: 1, pitch: inWheel(1).pitch }),
];
// Freundinnen: erscheinen beim Deckel-Öffnen (fallen von oben auf die Einstreu)
const mk2 = (k) => { const sx = k === 1 ? 2.52 : 2.74, sz = k === 1 ? 2.2 : 2.18, hx = HUD.x + (k === 1 ? -0.05 : 0.02), hz = HUD.z + (k === 1 ? 0.05 : 0.07);
  const e1p = k === 1 ? { x: 2.86, y: E1.y, z: 1.95, rot: PI } : inWheel(2);
  return [HIDEK(0), HIDEK(T(90) + (k - 1) * 0.35 - 0.01),
    K(T(90) + (k - 1) * 0.35, sx, MH.top + 0.02, sz, { tp: true, rot: -PX - 0.5 * k, rear: 0.3 }), K(T(91) + (k - 1) * 0.35, sx, FY, sz, { fl: 1, rot: -PX - 0.3 * k, look: 0.3, sniff: 1 }),
    K(T(93), sx + 0.02, FY, sz - 0.02, { fl: 1, rot: -1.0 * k, walk: 0, look: -0.2, sniff: 1 }), K(T(94) - 0.01, sx + 0.02, FY, sz - 0.02, { fl: 1, rot: -1.0 * k, sniff: 1 }),
    K(T(94), hx, FY, hz, { tp: true, fl: 1, rot: k === 1 ? 0.6 : -0.9, curl: 1, sleep: 0.7 }), K(T(98) - 0.01, hx, FY, hz, { fl: 1, rot: k === 1 ? 0.6 : -0.9, curl: 1, sleep: 0.9 }),
    K(T(98), 2.5, FY, 2.0 + (k === 1 ? -0.11 : 0.12), { tp: true, fl: 1, rot: -PX + (k === 1 ? 0.3 : -0.3), lookUp: -0.4, rear: 0.2, shiver: 1 }), K(T(111) - 0.01, 2.5, FY, 2.0 + (k === 1 ? -0.11 : 0.12), { fl: 1, rot: -PX + (k === 1 ? 0.25 : -0.25), lookUp: -0.5, shiver: 1 }),
    K(T(111), 2.55 + (k === 1 ? 0.12 : 0.05), FY, 2.08 + (k === 1 ? -0.14 : 0.16), { tp: true, fl: 1, rot: -1.3, lookUp: 0.5, rear: 0.4 }), K(T(118) - 0.01, 2.55 + (k === 1 ? 0.12 : 0.05), FY, 2.08 + (k === 1 ? -0.14 : 0.16), { fl: 1, rot: -1.2, lookUp: 0.4 }),
    K(T(118), k === 1 ? 2.62 : 2.78, FY, k === 1 ? 1.9 : 2.3, { tp: true, fl: 1, rot: k === 1 ? 2.2 : -0.5, dig: k === 1 ? 1 : 0, run: 0, sniff: 1 }), K(T(125) - 0.01, k === 1 ? 2.62 : 2.66, FY, k === 1 ? 1.9 : 2.1, { fl: 1, rot: k === 1 ? 2.3 : -1.6, dig: k === 1 ? 1 : 0, walk: k === 1 ? 0 : 1 }),
    K(T(125), k === 1 ? 2.55 : 2.48, FY, k === 1 ? 1.88 : 2.02, { tp: true, fl: 1, rot: k === 1 ? 0.3 : 0.8, lookUp: 0.3 }), K(T(135) - 0.01, k === 1 ? 2.55 : 2.48, FY, k === 1 ? 1.88 : 2.02, { fl: 1, rot: k === 1 ? 0.4 : 0.9, lookUp: 0.3 }),
    K(T(135), e1p.x, e1p.y, e1p.z, { tp: true, rot: e1p.rot ?? PI, pitch: e1p.pitch || 0, run: k === 2 ? 1 : 0, sniff: 1, look: 0.2 }), K(T(139) - 0.01, e1p.x, e1p.y, e1p.z, { rot: e1p.rot ?? PI, pitch: e1p.pitch || 0, run: k === 2 ? 1 : 0, sniff: 1 }),
    K(T(139), inWheel(k === 1 ? 0 : 2).x, inWheel(k === 1 ? 0 : 2).y, inWheel(k === 1 ? 0 : 2).z, { tp: true, rot: PI, run: 1, pitch: inWheel(k === 1 ? 0 : 2).pitch }), K(OUTRO_T, inWheel(k === 1 ? 0 : 2).x, inWheel(k === 1 ? 0 : 2).y, inWheel(k === 1 ? 0 : 2).z, { rot: PI, run: 1, pitch: inWheel(k === 1 ? 0 : 2).pitch }),
  ]; };
const MB = mk2(1), MC = mk2(2);
function mouseFrom(A, t, seed) { const c = animAt(A, t, MN, MD, seed); if (c.fl) c.y += floorH(t); c.scale = MS; if (t >= OUTRO_T) c.show = 0;
  if (c.tun > 0 || (A === MA && t >= T(73) + 0.1 && t < T(79))) { const u = c.tun, p = mtunAt(u), q = mtunAt(Math.min(1, u + 0.02)); c.x = XT; c.z = p[0]; c.y = FY + p[1] - p[2] + 0.002; c.rot = Math.atan2(0, q[0] - p[0]) || 0; c.pitch = Math.atan2(q[1] - p[1], Math.abs(q[0] - p[0]) + 1e-4) * 0.8; }
  return c; }
export const maAt = t => mouseFrom(MA, t, 0.3), mbAt = t => mouseFrom(MB, t, 1.3), mcAt = t => mouseFrom(MC, t, 2.1);
export function mHead(c) { const f = 0.12 * MS, up = (c.rear || 0) * 0.06 * MS; return [c.x + Math.sin(c.rot) * f * (1 - (c.rear || 0) * 0.5), c.y + 0.075 * MS + up, c.z + Math.cos(c.rot) * f * (1 - (c.rear || 0) * 0.5)]; }

// ---------- Kornnatter: hebt den Kopf, züngelt (Mäuse = Futter) ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t), k = UD(t, T(15) + 0.1, T(17), T(32), T(33));
  return { line: raise(coilS(t), 0.035 + 0.12 * k, 0.12 + 0.1 * k), look: 0.25 * Math.sin(tf * 0.8) * (1 - k) + 0.5 * k, lift: 0.12 + 0.2 * k, tongue: 0.6 + 0.4 * k, tf, show: 1, milk: 0, sniff: k }; }
export const snakeHead = s => { const p = s.line[0]; return [p[0] + TOFF.x, p[1] + 0.01, p[2] + TOFF.z]; };

// ---------- Leopardgecko (fertig): sonnt sich auf dem warmen Felsen, abends wach ----------
export const leoAt = t => ({ x: ROCKS[0].x + 0.01, y: GY + 0.124, z: ROCKS[0].z + 0.01, rot: 0.7, sleep: t >= T(139) ? 0 : 0.35, look: 0.15 * Math.sin(toNew(t) * 0.5), tf: toNew(t), show: t < OUTRO_T ? 1 : 0, lookUp: 0 });

// ---------- Ratten (fertig): dösen zusammen in der Hängematte, abends schlafen ----------
const RN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'chew', 'sad', 'sleep', 'curl', 'groom', 'climb', 'lie', 'headX', 'pitch', 'show'];
const HM0 = HAMK[0];
export const raAt = t => ({ x: HM0.x - 0.015, y: HM0.y + 0.02, z: HM0.z - 0.045, rot: PX + 0.4, curl: 1, sleep: t >= T(139) ? 1 : 0.7, headX: -0.2, tf: toNew(t), seed: 0.3, show: t < OUTRO_T ? 1 : 0, sniff: 0.3 });
export const rbAt = t => ({ x: HM0.x + 0.005, y: HM0.y + 0.02, z: HM0.z + 0.05, rot: PX - 0.4, curl: 1, sleep: t >= T(139) ? 1 : 0.7, headX: -0.2, tf: toNew(t) + 0.5, seed: 1.7, show: t < OUTRO_T ? 1 : 0, sniff: 0.3 });

// Igel (fertig): schläft im Igelhaus (Dach zu)
const IHX = (IH.x0 + IH.x1) / 2, IHZ = (IH.z0 + IH.z1) / 2;
export const igAnimAt = t => ({ x: IHX - 0.02, y: IG.fy + 0.053, z: IHZ, rot: -PI / 2 + 0.4, fat: 1, roll: 0.6, sleep: 1, sniff: 0, tf: toNew(t), seed: 0.3, scale: IGS, show: t < OUTRO_T ? 1 : 0, walk: 0, look: 0, up: 0, chew: 0, dig: 0, bristle: 0 });
// ---------- Wellensittiche (fertig: untere Stange, kraulen; abends schlafen) ----------
const PY0 = PERCH[0].y + PR;
const EVE = t => t >= T(139);
export const saAt = t => ({ x: 1.03, y: PY0, z: PERCH[0].z, rot: 0, kraul: EVE(t) ? 0 : 0.6, kside: 1, puff: EVE(t) ? 0.6 : 0.2, sleep: EVE(t) ? 1 : 0, tf: toNew(t), ph: 0.3, scale: 1, show: t < OUTRO_T ? 1 : 0 });
export const sbAt = t => ({ x: 1.1, y: PY0, z: PERCH[0].z, rot: 0, kraul: EVE(t) ? 0 : 0.6, kside: -1, puff: EVE(t) ? 0.6 : 0.2, sleep: EVE(t) ? 1 : 0, tf: toNew(t) + 0.6, ph: 1.7, scale: 1, show: t < OUTRO_T ? 1 : 0 });
// ---------- Meerschweinchen (fertig: fressen an der Gemüsebar; abends schlafen im Häuschen-Eingang) ----------
export const gaAt = t => ({ x: 0.3, y: MG.fy, z: 1.1, rot: PX, chew: EVE(t) ? 0 : 1, food: EVE(t) ? 0 : 1, sleep: EVE(t) ? 1 : 0, sniff: 0, tf: toNew(t), seed: 0.3, show: t < OUTRO_T ? 1 : 0 });
export const gbAt = t => ({ x: 0.3, y: MG.fy, z: 1.27, rot: PX, chew: EVE(t) ? 0 : 1, food: EVE(t) ? 0 : 1, sleep: EVE(t) ? 1 : 0, sniff: 0, tf: toNew(t) + 0.7, seed: 1.7, show: t < OUTRO_T ? 1 : 0 });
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
export const turtAt = t => ({ x: SUN.x, y: TB.sy + 0.014, z: SUN.z, rot: 0.55, bask: 1, sleep: EVE(t) ? 1 : 0, retract: 0, tf: toNew(t), seed: 0.4, show: t < OUTRO_T ? 1 : 0 });
// ---------- Zwergkaninchen: liegt auf der Kühlplatte ----------
const KN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint', 'carrot', 'apple'];
const KD = { show: 1, sniff: 0.6 };
const MX = -PI / 2, KY = KG.fy + COOL.t + 0.002;
const LIE = (t, o = {}) => K(t, COOL.x + 0.07, KY, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.6, ...o });
const RA = [LIE(0), LIE(T(139) - 0.01, { squint: 0.7 }), LIE(T(139), { tp: true, squint: 1 }), LIE(OUTRO_T, { squint: 1 })];
export const kanAt = t => animAt(RA, t, KN, KD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07 + (c.alert || 0) * 0.02, c.z + Math.cos(c.rot) * f]; }
// ---------- Kanarienvogel: auf dem Ast, abends schläft er ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(T(130), 1, 0.5, { look: -0.2 }), BRK(T(139), 1, 0.5, { tp: true, puff: 0.6, sleep: 1 }), BRK(OUTRO_T, 1, 0.5, { puff: 0.6, sleep: 1 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: Hängematte; richtet sich am Hamster-Gehege auf (hat die Mäuse entdeckt) ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HMF = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
const F = [HMF(0), HMF(T(98) - 0.01, { sleep: 0.6 }),
  K(T(98), 1.7, 0, 1.72, { tp: true, rot: 0.95, run: 1, sniff: 1 }), K(T(102), 2.1, 0, 2.0, { rot: 1.2, run: 1, sniff: 1 }), K(T(103), 2.12, 0, 2.02, { rot: PX, sniff: 1, lookUp: 0.3 }),
  K(T(106), 2.12, 0, 2.02, { rot: PX, rear: 1, lookUp: 0.6, sniff: 1 }), K(T(111) - 0.01, 2.12, 0, 2.02, { rot: PX - 0.1, rear: 1, lookUp: 0.7, sniff: 1 }),
  HMF(T(111), { tp: true }), HMF(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up * 1.2 - Math.max(0, -(c.lookUp || 0)) * 0.05, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'm'/'mh' gerettete Maus (Körper/Kopf), 'fh'/'f' Frettchen, 'sh' Schlangenkopf, oder [x,y,z]
const FACE = (d, h, ang = 0) => ['FACE', d, h, ang];
const SY = MH.sy, TK = [MH.cx, MH.fy + 0.13, MH.cz], TKH = [MH.cx, MH.fy + 0.2, MH.cz], WC = [WR.x, WCY, WR.z];
const HUDP = [HUD.x - 0.03, SY + 0.02, HUD.z + 0.04];
const MAIN = [
  // Kornnatter: Mäuse sind ihr Futter
  [MAIN_T, 'sh', [-1.85, 0.98, 1.62], 40], [T(18), 'sh', [-2.05, 0.9, 1.05], 34], [T(21), 'sh', [-1.92, 0.86, 1.5], 28], [T(24), 'mh', FACE(0.36, 0.06, 0.3), 40],
  // erstarrt vor Angst
  [T(27), 'mh', FACE(0.26, 0.04, 0.15), 36], [T(30), 'mh', FACE(0.22, 0.03, -0.45), 32],
  // läuft nach rechts, weit weg
  [T(33), 'm', [0.74, 0.22, 1.58], 46], [T(36), 'm', [1.5, 0.3, 1.42], 50], [T(40), 'm', [1.62, 0.36, 2.42], 48], [T(43), 'mh', FACE(0.3, 0.05, 0.5), 42],
  // Regal, Becken, Deckel
  [T(45), [2.7, 1.38, 2.15], [1.55, 1.5, 1.3], 50], [T(47) + 0.1, [2.62, 1.2, 2.1], [1.25, 1.3, 1.1], 48], [T(49), 'mh', FACE(0.26, -0.02, 0.6), 44],
  [T(51), [2.62, 1.3, 2.1], [1.2, 1.45, 1.15], 50], [T(53) + 0.1, TK, [1.45, 1.38, 1.55], 46], [T(55) + 0.1, TKH, [1.3, 1.75, 1.35], 48], [T(57), [MH.cx, MH.top - 0.05, MH.cz], [1.5, 2.0, 1.5], 46],
  // „Mäusehaus“
  [T(59), TK, [1.48, 1.62, 1.2], 50],
  // Glasboden: scharrt vergeblich
  [T(63), 'mh', [2.76, 1.42, 2.22], 40], [T(65) + 0.1, 'mh', FACE(0.17, 0.02, 0.6), 40], [T(67), 'm', [2.2, 1.4, 1.72], 38],
  // Einstreu + Heu
  [T(69), TK, [2.08, 1.62, 1.7], 46], [T(71), [MH.cx, MH.fy + 0.08, MH.cz], [2.05, 1.42, 1.8], 44],
  [T(73) + 0.1, 'm', [2.05, 1.38, 1.92], 34], [T(75) + 0.1, 'm', [2.08, 1.35, 2.18], 32], [T(77), 'm', [2.02, 1.42, 2.02], 30],
  // allein traurig
  [T(79), 'mh', FACE(0.2, 0.03, 0.3), 38], [T(82), 'm', [2.46, 1.62, 2.44], 44], [T(85), 'mh', FACE(0.19, 0.02, -0.35), 36],
  // zwei Freundinnen
  [T(89), TK, [2.12, 1.88, 1.62], 48], [T(91), 'm', [2.05, 1.68, 2.15], 44], [T(92) + 0.2, 'm', [2.45, 1.6, 1.84], 44],
  // kuscheln
  [T(94), HUDP, [2.16, 1.57, 2.05], 34], [T(96), HUDP, [2.2, 1.62, 1.95], 30],
  // Frettchen
  [T(98), 'fh', [1.72, 0.34, 1.5], 44], [T(100), 'f', [1.55, 0.26, 2.3], 48], [T(102) + 0.1, [2.52, SY + 0.03, 2.0], [2.2, 1.36, 1.72], 40], [T(104) + 0.2, 'fh', [1.86, 0.58, 1.72], 44], [T(107), [2.35, 0.9, 2.05], [0.75, 0.9, 1.45], 62],
  // Riegel
  [T(111), [MH.x0 - 0.01, MH.top, MH.cz], [2.05, 1.9, 1.9], 40], [T(114), [MH.x0 - 0.02, MH.top, MH.cz], [2.1, 1.86, 1.98], 32],
  // nachts: klettern + rennen
  [T(118), 'mh', [2.78, 1.6, 2.3], 42], [T(121), 'm', [2.16, 1.5, 2.38], 44],
  // Etagen, Seil, Laufrad
  [T(125), [2.78, SY + 0.07, 2.02], [2.46, 1.7, 2.44], 50], [T(127) + 0.1, [2.84, SY + 0.11, 1.98], [2.47, 1.7, 2.42], 44], [T(129), [2.66, SY + 0.07, 2.08], [2.9, 1.71, 1.84], 48], [T(132), WC, [2.48, 1.62, 1.98], 44],
  // „Mäusespielplatz“
  [T(135), TK, [1.5, 1.7, 1.25], 48],
  // Abend: alle schlafen, die drei rennen im Laufrad
  [T(139), [2.62, 1.35, 2.12], [1.15, 1.75, -0.25], 50], [T(141) + 0.2, [HM0.x, HM0.y + 0.03, HM0.z], [-0.14, 0.68, -2.12], 42],
  [T(144), WC, [2.12, 1.62, 2.32], 36], [T(146), WC, [2.47, 1.6, 2.02], 44], [T(148), WC, [2.08, 1.55, 2.36], 30],
];
export const SHOTS = [];
const TPS = [...MA, ...F].filter(k => k.tp && k.t > MAIN_T && k.t < OUTRO_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, T(139), OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'm' || f === 'mh') { const c = maAt(t); return f === 'mh' ? mHead(c) : [c.x, c.y + 0.035 * MS, c.z]; }
  if (f === 'fh') return headPos(ferAt(t));
  if (f === 'f') { const c = ferAt(t); return [c.x, c.y + 0.1, c.z]; }
  if (f === 'sh') return snakeHead(snakeAt(t));
  if (f === 'ch') return canHead(canAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inHG = p => inHGx(p) && p[1] > HG.cab && p[1] < HG.top;
const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < KG.fy + KG.wh;
// Kamera im Mäusehaus: innen halten (Abstand zu Glas, Einstreu, Deckel)
function clampMH(q, t) { const m = 0.025, fh = MH.fy + floorH(t); return [Math.min(MH.x1 - m, Math.max(MH.x0 + m, q[0])), Math.min(MH.top - 0.03, Math.max(fh + 0.03, q[1])), Math.min(MH.z1 - m, Math.max(MH.z0 + m, q[2]))]; }
const inBT = p => p[0] > BT.x0 + 0.02 && p[0] < BT.x1 - 0.02 && p[2] > BT.z0 + 0.02 && p[2] < BT.z1 && p[1] > BT.cab && p[1] < BT.cab + BT.h;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, inS = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  const mh = mhAt(t), mhUp = mh.walls[3] > 0.5;
  if (s.pos0[0] === 'FACE') { const c = maAt(s.t0 + 0.001), h = mHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]]; }
  else { const off = s.k % 2 && !inMH(s.pos0) && !inSV(s.pos0) && !inKG(s.pos0) && !inBT(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  if (mhUp && inMH(base)) { base = clampMH(base, t); inS = true; }
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (inS ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (inS ? 0.4 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (inS ? 0.4 : 1) + side * d0[0] / Ld * sc * u];
  if (inS) pos = clampMH(pos, t);
  // außen bleibt außen (Mäusehaus, Rattenturm, Sideboard, Gehege)
  if (!inS && mh.floor > 0.5 && pos[0] > MH.x0 - 0.03 && pos[2] > MH.z0 - 0.03 && pos[2] < MH.z1 + 0.03 && pos[1] > MH.y - 0.05 && pos[1] < MH.top + 0.05) pos[0] = MH.x0 - 0.03;
  if (pos[0] > RM.x0 - 0.03 && pos[0] < RM.x1 + 0.03 && pos[2] < RM.z1 + 0.03 && pos[1] < RM.cab + 0.03) pos[2] = RM.z1 + 0.03;
  if (pos[0] > RT.x0 - 0.04 && pos[0] < RT.x1 + 0.04 && pos[2] > RT.z0 - 0.04 && pos[2] < RT.z1 + 0.04 && pos[1] < RT.top + 0.06) pos[2] = RT.z1 + 0.04;
  if (pos[0] > GT.x0 - 0.03 && pos[0] < GT.x1 + 0.03 && pos[2] > GT.z0 - 0.03 && pos[2] < GT.z1 + 0.03 && pos[1] < GT.top + 0.05) pos[2] = GT.z1 + 0.03;
  if (pos[0] > FR.x - FR.w / 2 - 0.04 && pos[0] < FR.x + FR.w / 2 + 0.04 && pos[2] > FR.z - FR.d / 2 - 0.04 && pos[2] < FR.z + FR.d / 2 + 0.04) pos[1] = Math.max(pos[1], FR.h + 0.2);
  if (pos[0] > TB.x0 - 0.03 && pos[0] < TB.x1 + 0.03 && pos[2] > TB.z0 - 0.03 && pos[2] < TB.z1 + 0.03) pos[1] = Math.max(pos[1], 0.9);
  if (pos[0] < CT.x1 + 0.04 && pos[2] > CT.z0 - 0.04 && pos[2] < CT.z1 + 0.04 && pos[1] < CT.top + 0.06) pos[0] = CT.x1 + 0.04;
  if (pos[0] < AQ.x1 + 0.04 && pos[2] > AQ.z0 - 0.04 && pos[2] < AQ.z1 + 0.04 && pos[1] < AQ.stand + AQ.h + 0.05) pos[0] = AQ.x1 + 0.04;
  if (pos[0] > DG.x0 - 0.04 && pos[0] < DG.x1 + 0.04 && pos[2] > DG.z0 - 0.04 && pos[2] < DG.z1 + 0.04 && pos[1] < DG.cab + DG.h + 0.05) pos[0] = DG.x0 - 0.04;
  if (pos[0] > HG.x0 - 0.03 && pos[2] > HG.z0 - 0.03 && pos[1] < HG.top + 0.05 && pos[1] > 0.02) pos[0] = Math.min(pos[0], HG.x0 - 0.03);
  if (inMG(pos) && pos[1] < MG.fy + MG.wh + 0.06) pos[1] = MG.fy + MG.wh + 0.06;
  if (inKG(pos)) pos[1] = KG.fy + KG.wh + 0.03;
  if (inSV(pos) || (pos[0] > SV.x0 - 0.03 && pos[0] < SV.x1 + 0.03 && pos[2] > SV.z0 - 0.03 && pos[2] < SV.z1 + 0.03 && pos[1] < SV.top + 0.05)) pos[1] = Math.max(pos[1], SV.top + 0.05);
  pos[2] = Math.min(pos[2], 2.52); pos[2] = Math.max(pos[2], -2.52); pos[1] = Math.max(0.06, pos[1]); pos[0] = Math.min(pos[0], 2.95);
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
  // Bewohner aus Folge 1–13: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.bolt = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T && t < T(139) ? s.tf : 0 };
  s.hut = 0; s.heat = 0;
  s.dusk = t >= T(139) ? 1 : 0;   // Abend (harter Schnitt bei „Am Abend“)
  s.night = 0; s.nightAll = 0;
  s.tb = { ...TB_FERTIG, lampOn: t >= T(139) ? 0 : 1 };
  s.hg = HG_FERTIG; s.ct = CT_FERTIG; s.mg = MG_FERTIG; s.ig = IG_FERTIG; s.sv = { ...SV_FERTIG, cloth: t >= T(139) ? 1 : 0 };
  s.pr = { scale: [SCALE.x, IG.fy, SCALE.z, 1], bowl: [IBOWL.x, IG.fy, IBOWL.z, 1], water: [WATER.x, IG.fy, WATER.z, 1], milk: null, grams: 600, press: 0, foodK: 1, leafT: -1, lid: 0, wormEat: 0, tf: s.tf };
  s.rt = RT_FERTIG; s.gt = GT_FERTIG; s.mh = mhAt(t);
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t); s.ham = hamAt(t); s.chin = chinAt(t);
  s.ga = gaAt(t); s.gb = gbAt(t); s.ig1 = igAnimAt(t); s.sa = saAt(t); s.sb = sbAt(t); s.ra = raAt(t); s.rb = rbAt(t); s.leo = leoAt(t);
  s.ma = maAt(t); s.mb = mbAt(t); s.mc = mcAt(t);
  s.drag = { bob: 0.15, lookUp: 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  s.hearts = t >= T(95) && t < T(98) + 0.3 ? R(t, T(95), T(95) + 0.3) * 0.8 : 0;
  s.zzz = t >= T(141) && t < T(143) + 0.2 ? { p: [HM0.x, HM0.y + 0.08, HM0.z], k: 1 } : null;
  s.alarm = t >= T(27) && t < T(33) ? R(t, T(27), T(27) + 0.2) : 0;
  s.xmark = null;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', PINK = '#ff9cc2', GOLD = '#ffc531', GREY = '#c9ced6', Fp = [540, 640];
  lab(T(17), T(21), { text: 'Kornnatter', screen: Fp, color: ORA, scale: 1.3 }); lab(T(22), T(27), { text: 'Mäuse = Futter', screen: Fp, color: RED, scale: 1.1 }); lab(T(29), T(33), { text: 'Angst', screen: Fp, color: BLUE, scale: 1.5 });
  lab(T(38), T(45), { text: 'weit weg', sub: 'von der Schlange', screen: Fp, color: GRN, scale: 1.3 });
  lab(T(47), T(51), { text: 'Wandregal', screen: Fp, color: '#e0b27a', scale: 1.25 }); lab(T(53), T(56), { text: 'Glasbecken', screen: Fp, color: BLUE, scale: 1.2 }); lab(T(57) + 0.1, T(59), { text: 'Gitterdeckel', screen: Fp, color: GREY, scale: 1.1 });
  lab(T(64), T(69), { text: 'Glasboden', sub: 'kein Graben', screen: Fp, color: RED, scale: 1.2 });
  lab(T(71), T(75), { text: 'dicke Einstreu', screen: Fp, color: GOLD, scale: 1.05 }); lab(T(75), T(79), { text: 'Heu-Nest', sub: 'mit Gängen', screen: Fp, color: GRN, scale: 1.2 });
  lab(T(80), T(84), { text: 'allein', screen: Fp, color: BLUE, scale: 1.5 }); lab(T(85), T(89), { text: 'Gruppentier', screen: Fp, color: ORA, scale: 1.2 }); lab(T(92), T(95), { text: '+ 2 Freundinnen', screen: Fp, color: PINK, scale: 1.05 });
  lab(T(100), T(106), { text: 'Frettchen', screen: Fp, color: ORA, scale: 1.3 }); lab(T(114), T(118), { text: 'Riegel', screen: Fp, color: GOLD, scale: 1.4 });
  lab(T(119), T(125), { text: 'nachtaktiv', screen: Fp, color: BLUE, scale: 1.3 }); lab(T(127), T(129), { text: 'Etagen', screen: Fp, color: '#e0b27a', scale: 1.3 }); lab(T(129), T(131), { text: 'Seil', screen: Fp, color: '#d8c2a0', scale: 1.4 });
  lab(T(132), T(135), { text: 'Laufrad', sub: 'geschlossen', screen: Fp, color: PINK, scale: 1.3 });
  lab(T(140), T(144), { text: 'alle schlafen', screen: Fp, color: '#e9eefc', scale: 1.2 }); lab(T(145), OUTRO_T, { text: 'nur die drei nicht', screen: Fp, color: GOLD, scale: 1.0 });
  [[T(59), T(63), 'Mäusehaus'], [T(135), T(139), 'Mäusespielplatz']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 15 ? 0.8 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
