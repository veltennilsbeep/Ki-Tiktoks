// Tier-Doku Rettungs-Reihe #15 – Katze: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Alle Bewohner aus Folge 1–14 fertig.
// Neu: Katze (makeCat/poseCat aus outro_tiere5.js), Kratzbaum vorne links bis fast unter die Decke, Katzenhochweg an der linken Wand
// (Bretter + Hängebrücke + Aussichtsbrett mit Napf), Sisal an den Pfosten, Katzenklo mit Deckel vorne neben dem Sessel (katzbaum.js).
// Mitbewohner: Wellensittiche (Katze springt auf ihre Voliere, Panik), Frettchen klaut das Futter, Meerschweinchen (Katze springt als Klo-Ersatz in ihr Gehege).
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
import { MG, MG_FERTIG, inMG, HOUSES } from './msgehege.js';
import { IG, IH, BOWL as IBOWL, WATER, SCALE, IG_FERTIG } from './igelgehege.js';
import { SV, PERCH, PR, SV_FERTIG, inSV } from './sittvol.js';
import { RT, HAMK as RHAMK, RT_FERTIG, inRT } from './ratturm.js';
import { GT, GY, ROCKS, GT_FERTIG } from './geckoterra.js';
import { MH, MS, MWHEEL, METAGE, MH_FERTIG, inMH } from './mausglas.js';
import { KB, POSTS, PLATS, HAMK, BOARDS, BRIDGE, NAPF, NAPF0, KLO, WB, walkY, KB_FERTIG } from './katzbaum.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Katze“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch Katzen sind Jäger“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'KATZE';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
export const IGS = 0.85;
const PX = PI / 2;
export { MS };
const EVE = t => t >= T(134);

// ---------- Kratzbaum, Hochweg, Klo: Bau-Fortschritt ----------
export function kbAt(t) {
  if (t >= OUTRO_T) return { ...KB_FERTIG };
  const r = (a, b) => R(t, a, b);
  const lift = R(t, T(102), T(103) + 0.15);
  const napf0Pos = t >= T(102) && t < T(104) ? [NAPF0.x, 0.004 + smooth(lift) * 0.55, NAPF0.z] : null;
  const fl = t >= T(132) ? Math.exp(-(toNew(t) - toNew(T(132))) * 3) * Math.sin((toNew(t) - toNew(T(132))) * 11) * 0.6 : 0;
  return {
    base: r(T(43), T(44)), cave: r(T(44), T(45)), posts: [r(T(45), T(47)), r(T(45) + 0.1, T(47) + 0.15)], sisal: [r(T(89), T(91) + 0.3), r(T(90), T(92) + 0.2)],
    plats: [r(T(46), T(47)), r(T(47), T(48)), r(T(48), T(49)), r(T(49), T(50) + 0.1)], topP: r(T(50), T(50) + 0.35), hamk: r(T(50) + 0.15, T(51) + 0.05),
    boards: [r(T(52) - 0.05, T(53)), r(T(53), T(54) + 0.1), r(T(54), T(55) + 0.15), r(T(56), T(57) + 0.05)], bridge: r(T(57), T(58) + 0.3),
    napf: r(T(105), T(106) + 0.05), napf0: t < T(104) ? 1 : 0, napf0Pos, napf0Rot: napf0Pos ? Math.sin(toNew(t) * 9) * 0.15 * lift : 0, fill: t < T(97) ? 1 : 0,
    klo: { tray: r(T(126), T(127)), litter: r(T(127), T(128) + 0.1), hood: r(T(128), T(129) + 0.15), flap: fl }, scr: t >= T(84) ? 1 : 0,
  };
}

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
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || a.run || b.run) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu) + (b.arc || 0) * Math.sin(PI * su); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); out.fl = a.fl || 0; out.air = b.arc ? Math.sin(PI * su) : 0; }
  return { ...out, x, y, z, rot };
}

// ---------- Katze ----------
const CN = ['walk', 'run', 'sit', 'up', 'lie', 'scratch', 'paw', 'crouch', 'head', 'look', 'eyes', 'tailUp', 'tailWrap', 'earsBack', 'pitch', 'sleep', 'show', 'hw', 'eat', 'hide'];
const CD = { show: 1, tailUp: 0.6 };
const ROOF = { x: 1.08, y: SV.top + 0.014, z: 1.14 };
const WAITK = { x: -2.02, z: 1.78 };                         // sitzt vor dem Kratzbaum-Platz (zwischen Schlangenhaus, Gehege und Sessel)
const SCRS = { x: -0.712, z: 1.918, rot: -1.32 };            // steht an der rechten Sessel-Armlehne
const SCRP = { x: -1.9, z: 1.88, rot: 0 };                   // steht am Pfosten B (Sisal)
const FEED = { x: 2.05, z: 2.25, rot: -2.21 };               // sitzt neben ihrem Napf (Boden, vorne rechts)
const MGP = { x: 0.2, z: 0.84 };                             // im Meerschweinchen-Gehege
const KLOW = { x: -0.5, z: 1.76 };                           // vor dem Klo
const HAMP = { x: HAMK.x, y: HAMK.y - 0.1, z: HAMK.z, rot: Math.atan2(POSTS[1].x - POSTS[0].x, POSTS[1].z - POSTS[0].z) };
// Hochweg-Pfad: hw 0..1 (vom Kratzbaum-Podest zur Wand, dann an der Wand entlang nach hinten bis aufs Aussichtsbrett)
const WX = -2.86, HZ0 = 2.29, HX0 = -2.2, HZ1 = 0.0;
const L1 = HX0 - WX, L2 = HZ0 - HZ1, LT = L1 + L2;
export function hwAt(u) {
  const s = clamp01(u) * LT;
  if (s < L1) return { x: HX0 - s, y: BOARDS[0].y + 0.035, z: HZ0, rot: -PX };
  const z = HZ0 - (s - L1);
  const gaps = [[BOARDS[0], BOARDS[1]], [BOARDS[1], BOARDS[2]]];
  for (const [a, b] of gaps) if (z < a.z0 && z > b.z1) { const v = (a.z0 - z) / (a.z0 - b.z1); return { x: WX, y: lerp(a.y, b.y, smooth(v)) + 0.035 + 0.07 * Math.sin(PI * v), z, rot: PI, air: Math.sin(PI * v) }; }
  return { x: WX, y: walkY(z), z, rot: PI };
}
const CA = [
  K(0, S0.x, 0, S0.z, { rot: 1.0 }),
  // Jäger: duckt sich, Blick auf die Sittich-Voliere
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: PI - 0.15, crouch: 0.6, tailUp: 0.35, head: 0.05 }), K(T(19), S0.x, 0, S0.z, { rot: PI - 0.1, crouch: 1, tailUp: 0.2, head: 0.1, look: 0.05 }),
  K(T(20) + 0.05, S0.x, 0, S0.z - 0.03, { rot: PI - 0.08, crouch: 1, tailUp: 0.25, head: 0.0 }),
  // Sprung aufs Voliere-Dach
  K(T(22), ROOF.x, ROOF.y, ROOF.z, { rot: -PX + 0.25, arc: 0.32, tailUp: 0.7, head: 0.3 }), K(T(27), ROOF.x, ROOF.y, ROOF.z, { rot: -PX + 0.2, crouch: 0.6, head: 0.75, look: 0.2, tailUp: 0.5 }),
  K(T(29), ROOF.x, ROOF.y, ROOF.z, { rot: -PX + 0.2, crouch: 0.8, head: 0.8, paw: 1, look: -0.1, tailUp: 0.5 }), K(T(33) - 0.01, ROOF.x, ROOF.y, ROOF.z, { rot: -PX + 0.2, crouch: 0.8, head: 0.85, paw: 1, look: 0.1, tailUp: 0.55 }),
  // eigener Weg: sitzt vor der leeren Ecke und schaut hoch
  K(T(33), WAITK.x, 0, WAITK.z, { tp: true, rot: 0.15, sit: 1, head: -0.35, tailUp: 0.2, tailWrap: 0.5 }), K(T(43), WAITK.x, 0, WAITK.z, { rot: 0.1, sit: 1, head: -0.45, look: 0.1, tailWrap: 0.5 }),
  K(T(50), WAITK.x, 0, WAITK.z, { rot: 0.05, sit: 1, head: -0.75, look: -0.1, tailWrap: 0.5 }), K(T(59) - 0.01, WAITK.x, 0, WAITK.z, { rot: -0.1, sit: 1, head: -0.55, look: 0.15, tailWrap: 0.5 }),
  // „Katzenhochweg“: läuft oben entlang
  K(T(59), 0, 0, 0, { tp: true, hw: 0, walk: 1, tailUp: 0.9 }), K(T(69), 0, 0, 0, { hw: 1, walk: 1, tailUp: 0.9 }),
  // sitzt oben und schaut ins Zimmer
  K(T(69) + 0.01, WX, BOARDS[3].y + 0.035, HZ1, { tp: true, rot: PI - 0.6, sit: 0.2, tailUp: 0.7 }), K(T(71), WX, BOARDS[3].y + 0.035, HZ1, { rot: PX + 0.1, sit: 1, head: 0.55, tailWrap: 0.3 }), K(T(76) - 0.01, WX, BOARDS[3].y + 0.035, HZ1, { rot: PX, sit: 1, head: 0.6, look: -0.25, tailWrap: 0.4 }),
  // kratzt am Sessel
  K(T(76), SCRS.x, 0, SCRS.z, { tp: true, rot: SCRS.rot, up: 0.2, head: 0 }), K(T(79), SCRS.x, 0, SCRS.z, { rot: SCRS.rot, up: 1, scratch: 1, tailUp: 0.8 }), K(T(86) - 0.01, SCRS.x, 0, SCRS.z, { rot: SCRS.rot, up: 1, scratch: 1, tailUp: 0.85, eyes: 0.4 }),
  // Sisal: wartet, dann kratzt am Pfosten
  K(T(86), SCRP.x, 0, SCRP.z - 0.05, { tp: true, rot: SCRP.rot, sit: 1, head: -0.5, tailWrap: 0.4 }), K(T(91), SCRP.x, 0, SCRP.z - 0.05, { rot: SCRP.rot, sit: 1, head: -0.6, tailWrap: 0.4 }),
  K(T(91) + 0.01, SCRP.x, 0, SCRP.z, { tp: true, rot: SCRP.rot, up: 1, scratch: 1, tailUp: 0.9, eyes: 0.5 }), K(T(93) - 0.01, SCRP.x, 0, SCRP.z, { rot: SCRP.rot, up: 1, scratch: 1, tailUp: 0.9, eyes: 0.6 }),
  // Frettchen klaut: sitzt daneben, Ohren zurück
  K(T(93), FEED.x, 0, FEED.z, { tp: true, rot: FEED.rot, sit: 1, head: 0.2, tailWrap: 0.5 }), K(T(96), FEED.x, 0, FEED.z, { rot: FEED.rot, sit: 1, earsBack: 1, head: 0.25, tailWrap: 0.3, tailUp: 0.2 }), K(T(99) - 0.01, FEED.x, 0, FEED.z, { rot: FEED.rot - 0.15, sit: 1, earsBack: 1, head: 0.3, look: 0.3, tailUp: 0.15 }),
  // Napf oben: frisst auf dem Aussichtsbrett
  K(T(99), FEED.x, 0, FEED.z, { tp: true, rot: FEED.rot, sit: 1, head: -0.3, earsBack: 0.2 }), K(T(104) - 0.01, FEED.x, 0, FEED.z, { rot: FEED.rot, sit: 1, head: -0.8, look: 0.2 }),
  K(T(104), WX, BOARDS[3].y + 0.035, -0.02, { tp: true, rot: 0, head: 0.2 }), K(T(106), WX, BOARDS[3].y + 0.035, -0.02, { rot: 0, crouch: 0.6, head: 0.95, eat: 1 }), K(T(111) - 0.01, WX, BOARDS[3].y + 0.035, -0.02, { rot: 0, crouch: 0.6, head: 0.95, eat: 1 }),
  // sucht ein Klo: schnuppert vor dem Meerschweinchen-Gehege, springt hinein, scharrt
  K(T(111), 0.62, 0, 1.79, { tp: true, rot: -PX, walk: 1, head: 0.5 }), K(T(115), 0.34, 0, 1.79, { rot: -PX - 0.4, walk: 1, head: 0.45 }), K(T(118) - 0.01, 0.3, 0, 1.79, { rot: PI - 0.2, crouch: 0.7, head: 0.1 }),
  K(T(118) + 0.3, MGP.x, MG.fy, MGP.z, { rot: PI - 0.1, arc: 0.42, tailUp: 0.7 }), K(T(120), MGP.x, MG.fy, MGP.z, { rot: PI, crouch: 0.5, paw: 1, head: 0.6 }), K(T(123) - 0.01, MGP.x, MG.fy, MGP.z, { rot: PI + 0.2, crouch: 0.5, paw: 1, head: 0.55 }),
  // Katzenklo: sitzt davor, geht hinein
  K(T(123), KLOW.x, 0, KLOW.z, { tp: true, rot: 0.3, sit: 1, head: -0.1, tailWrap: 0.4 }), K(T(129) + 0.1, KLOW.x, 0, KLOW.z, { rot: 0.05, sit: 1, head: 0.0, tailWrap: 0.4 }),
  K(T(130), KLOW.x - 0.05, 0, KLOW.z + 0.02, { rot: 0, head: 0.1 }), K(T(132), KLO.x, 0.02, KLO.z - 0.02, { rot: 0, walk: 1, head: 0.1 }), K(T(132) + 0.01, KLO.x, 0.02, KLO.z, { tp: true, rot: 0, hide: 1, show: 0 }),
  // Abend: Hängematte
  K(T(134), HAMP.x, HAMP.y, HAMP.z, { tp: true, rot: HAMP.rot, lie: 1, tailWrap: 1, eyes: 0.5, head: 0.2 }), K(T(139), HAMP.x, HAMP.y, HAMP.z, { rot: HAMP.rot, lie: 1, tailWrap: 1, eyes: 0.8 }), K(OUTRO_T, HAMP.x, HAMP.y, HAMP.z, { rot: HAMP.rot, lie: 1, tailWrap: 1, eyes: 1, sleep: 1 }),
];
export function catAt(t) {
  const c = animAt(CA, t, CN, CD, 0.3);
  if (c.hw > 0 || (t >= T(59) && t < T(69) + 0.01)) { const p = hwAt(c.hw), q = hwAt(Math.min(1, c.hw + 0.01)); c.x = p.x; c.y = p.y; c.z = p.z; c.rot = Math.abs(q.x - p.x) + Math.abs(q.z - p.z) > 1e-5 ? Math.atan2(q.x - p.x, q.z - p.z) : p.rot; c.air = p.air || 0; }
  c.amp = clamp01(c.walk) * (1 - (c.air || 0)); c.walkPh = c.tf * 9.5;
  if (t >= OUTRO_T) c.show = 0;
  return c;
}
export function catHead(c) { const f = 0.21 * (1 - 0.35 * (c.sit || 0)) + 0.04 * (c.up || 0), h = 0.31 + 0.06 * (c.sit || 0) - 0.16 * (c.lie || 0) - 0.08 * (c.crouch || 0) + 0.18 * (c.up || 0) - 0.06 * Math.max(0, c.head || 0);
  return [c.x + Math.sin(c.rot) * f, c.y + h, c.z + Math.cos(c.rot) * f]; }

// ---------- Kornnatter (ruhig) ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t);
  return { line: raise(coilS(t), 0.035, 0.12), look: 0.25 * Math.sin(tf * 0.8), lift: 0.12, tongue: 0.6, tf, show: 1, milk: 0, sniff: 0 }; }
export const snakeHead = s => { const p = s.line[0]; return [p[0] + TOFF.x, p[1] + 0.01, p[2] + TOFF.z]; };

// ---------- Leopardgecko (fertig) ----------
export const leoAt = t => ({ x: ROCKS[0].x + 0.01, y: GY + 0.124, z: ROCKS[0].z + 0.01, rot: 0.7, sleep: EVE(t) ? 0 : 0.35, look: 0.15 * Math.sin(toNew(t) * 0.5), tf: toNew(t), show: t < OUTRO_T ? 1 : 0, lookUp: 0 });
// ---------- Ratten (fertig) ----------
const HM0 = RHAMK[0];
export const raAt = t => ({ x: HM0.x - 0.015, y: HM0.y + 0.02, z: HM0.z - 0.045, rot: PX + 0.4, curl: 1, sleep: EVE(t) ? 1 : 0.7, headX: -0.2, tf: toNew(t), seed: 0.3, show: t < OUTRO_T ? 1 : 0, sniff: 0.3 });
export const rbAt = t => ({ x: HM0.x + 0.005, y: HM0.y + 0.02, z: HM0.z + 0.05, rot: PX - 0.4, curl: 1, sleep: EVE(t) ? 1 : 0.7, headX: -0.2, tf: toNew(t) + 0.5, seed: 1.7, show: t < OUTRO_T ? 1 : 0, sniff: 0.3 });
// ---------- Farbmäuse (fertig): tagsüber auf den Etagen, abends im Laufrad ----------
const E1 = METAGE[0], E2 = METAGE[1], WCY = MH.sy + 0.02 + MWHEEL.r + 0.008;
const inWheel = (k) => { const a = (k - 1) * 0.72; return { x: MWHEEL.x + (k - 1) * 0.026, y: WCY - MWHEEL.r * Math.cos(a) + 0.002, z: MWHEEL.z + MWHEEL.r * Math.sin(a), pitch: -a }; };
const mouseSpot = (k, t) => { if (EVE(t)) { const w = inWheel(k); return { ...w, rot: PI, run: 1 }; }
  return [{ x: 2.86, y: E2.y, z: 2.14, rot: -PX, sniff: 1 }, { x: 2.86, y: E1.y, z: 1.95, rot: PI, sniff: 1 }, { x: 2.62, y: MH.sy, z: 2.05, rot: -1.2, sniff: 1, look: 0.2 }][k]; };
export const mAt = (k, t) => ({ ...mouseSpot(k, t), tf: toNew(t) + k * 0.7, seed: 0.3 + k, show: t < OUTRO_T ? 1 : 0, scale: MS });
// Igel (fertig): schläft im Igelhaus
const IHX = (IH.x0 + IH.x1) / 2, IHZ = (IH.z0 + IH.z1) / 2;
export const igAnimAt = t => ({ x: IHX - 0.02, y: IG.fy + 0.053, z: IHZ, rot: -PI / 2 + 0.4, fat: 1, roll: 0.6, sleep: 1, sniff: 0, tf: toNew(t), seed: 0.3, scale: IGS, show: t < OUTRO_T ? 1 : 0, walk: 0, look: 0, up: 0, chew: 0, dig: 0, bristle: 0 });
// ---------- Wellensittiche: untere Stange; Panik, als die Katze auf dem Dach sitzt; abends schlafen ----------
const PY0 = PERCH[0].y + PR;
const PAN = t => t >= T(22) && t < T(33);
function sitPanic(k, t) { const tf = toNew(t), ph = k * 2.1;
  return { x: 1.08 + 0.12 * Math.sin(tf * 2.3 + ph), y: 1.0 + 0.12 * Math.sin(tf * 3.1 + ph * 1.3), z: 0.85 + 0.2 * Math.sin(tf * 1.7 + ph * 0.7), rot: Math.sin(tf * 1.9 + ph) * 2.5, fly: 1, squawk: 1, puff: 0.3, tf, ph: 0.3 + k * 1.4, scale: 1, show: 1 }; }
export const saAt = t => PAN(t) ? sitPanic(0, t) : ({ x: 1.03, y: PY0, z: PERCH[0].z, rot: 0, kraul: EVE(t) ? 0 : 0.6, kside: 1, puff: EVE(t) ? 0.6 : 0.2, sleep: EVE(t) ? 1 : 0, tf: toNew(t), ph: 0.3, scale: 1, show: t < OUTRO_T ? 1 : 0 });
export const sbAt = t => PAN(t) ? sitPanic(1, t) : ({ x: 1.1, y: PY0, z: PERCH[0].z, rot: 0, kraul: EVE(t) ? 0 : 0.6, kside: -1, puff: EVE(t) ? 0.6 : 0.2, sleep: EVE(t) ? 1 : 0, tf: toNew(t) + 0.6, ph: 1.7, scale: 1, show: t < OUTRO_T ? 1 : 0 });
export const sitHeadP = c => [c.x, c.y + 0.07, c.z];
// ---------- Meerschweinchen: Gemüsebar; flüchten quiekend in die Häuschen, als die Katze ins Gehege springt ----------
const GN = ['walk', 'run', 'look', 'lookUp', 'chew', 'food', 'sniff', 'squeak', 'sad', 'sleep', 'flat', 'show', 'squint', 'pitch'];
const GD = { show: 1 };
const HX = k => (HOUSES[k].x0 + HOUSES[k].x1) / 2, HZ = k => HOUSES[k].z0 + 0.1;
const mkG = (k) => [K(0, 0.3, MG.fy, k ? 1.27 : 1.1, { rot: PX, chew: 1, food: 1 }), K(T(118) + 0.2, 0.3, MG.fy, k ? 1.27 : 1.1, { rot: PX, chew: 1, food: 1 }),
  K(T(118) + 0.25, HX(k), MG.fy, HZ(k), { tp: true, rot: PI, squeak: 1, flat: 0.4 }), K(T(121), HX(k), MG.fy, HZ(k), { rot: PI, squeak: 0.8, flat: 0.3 }), K(T(123), HX(k), MG.fy, HZ(k), { rot: PI, squeak: 0, look: 0.2 }),
  K(T(134), HX(k), MG.fy, HZ(k), { tp: true, rot: PI, sleep: 1 }), K(OUTRO_T, HX(k), MG.fy, HZ(k), { rot: PI, sleep: 1 })];
const GA = mkG(0), GB2 = mkG(1);
export const gaAt = t => { const c = animAt(GA, t, GN, GD, 0.3); if (t >= OUTRO_T) c.show = 0; return c; };
export const gbAt = t => { const c = animAt(GB2, t, GN, GD, 1.7); c.tf += 0.7; if (t >= OUTRO_T) c.show = 0; return c; };
export const gHead = c => [c.x + Math.sin(c.rot) * 0.1, c.y + 0.085, c.z + Math.cos(c.rot) * 0.1];
export const CS = 1.0;
// ---------- Chinchilla, Hamster, Degu, Schildkröte, Kaninchen, Kanarienvogel (fertig) ----------
export const CHS = 1.05;
export const chinAt = t => ({ x: TREE.x + 0.06, y: TREE.y + 0.012, z: TREE.z - TREE.d / 2 + 0.11, rot: PI + 0.05 * Math.sin(toNew(t) * 0.5), tf: toNew(t), seed: 0.4, sniff: 1, lie: 0.3, show: t < OUTRO_T ? 1 : 0, look: 0.2 * Math.sin(toNew(t) * 0.7) });
const NEST = { x: 2.67, z: 1.645 };
export const hamAt = t => ({ x: NEST.x, y: HG.sy + 0.03, z: NEST.z, rot: -1.3, sleep: 1, tf: toNew(t), seed: 0.4, walk: 0, run: 0, show: t < OUTRO_T ? 1 : 0, pitch: 0, scale: 1 });
export function hamHead(c) { const f = 0.085; return [c.x + Math.sin(c.rot) * f, c.y + 0.055, c.z + Math.cos(c.rot) * f]; }
export const inHGx = p => p[0] > HG.x0 && p[0] < HG.x1 && p[2] > HG.z0 && p[2] < HG.z1;
export const degAt = t => ({ x: WHEEL.x - 0.01, y: DG.fy + DG.soil + 0.035 + 0.004, z: WHEEL.z, rot: PI, run: 1, tf: toNew(t), seed: 0.7, show: t < OUTRO_T ? 1 : 0, soil: 1, wheel: 1, sniff: 0.6 });
export const turtAt = t => ({ x: SUN.x, y: TB.sy + 0.014, z: SUN.z, rot: 0.55, bask: 1, sleep: EVE(t) ? 1 : 0, retract: 0, tf: toNew(t), seed: 0.4, show: t < OUTRO_T ? 1 : 0 });
const KN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint', 'carrot', 'apple'];
const KD = { show: 1, sniff: 0.6 };
const MX = -PI / 2, KY = KG.fy + COOL.t + 0.002;
const LIE = (t, o = {}) => K(t, COOL.x + 0.07, KY, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.6, ...o });
const RA = [LIE(0), LIE(T(134) - 0.01, { squint: 0.7 }), LIE(T(134), { tp: true, squint: 1 }), LIE(OUTRO_T, { squint: 1 })];
export const kanAt = t => animAt(RA, t, KN, KD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07 + (c.alert || 0) * 0.02, c.z + Math.cos(c.rot) * f]; }
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CAN = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(T(130), 1, 0.5, { look: -0.2 }), BRK(T(134), 1, 0.5, { tp: true, puff: 0.6, sleep: 1 }), BRK(OUTRO_T, 1, 0.5, { puff: 0.6, sleep: 1 })];
export const canAt = t => animAt(CAN, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: Hängematte; klaut das Katzenfutter, steht danach unter dem Aussichtsbrett ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HMF = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
const FE = { x: NAPF0.x, z: NAPF0.z - 0.24 };
const F = [HMF(0), HMF(T(93) - 0.01, { sleep: 0.6 }),
  K(T(93), 1.5, 0, 1.5, { tp: true, rot: 0.75, run: 1, sniff: 1 }), K(T(95), FE.x, 0, FE.z, { rot: 0.05, run: 1, sniff: 1 }), K(T(95) + 0.3, FE.x, 0, FE.z, { rot: 0, chew: 1, lookUp: -0.4 }), K(T(99) - 0.01, FE.x, 0, FE.z, { rot: 0, chew: 1, lookUp: -0.45 }),
  K(T(99), FE.x, 0, FE.z, { tp: true, rot: 0, lookUp: -0.3, sniff: 1 }), K(T(102) + 0.2, FE.x, 0, FE.z, { rot: 0, rear: 1, lookUp: 0.6, sniff: 1 }), K(T(104) - 0.01, FE.x, 0, FE.z, { rot: 0, rear: 1, lookUp: 0.9, sniff: 1 }),
  K(T(104), -2.15, 0, 0.5, { tp: true, rot: -PX - 0.3, rear: 1, lookUp: 0.9, sniff: 1 }), K(T(111) - 0.01, -2.15, 0, 0.5, { rot: -PX - 0.35, rear: 1, lookUp: 1, sniff: 1, sad: 0.5 }),
  HMF(T(111), { tp: true }), HMF(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up * 1.2 - Math.max(0, -(c.lookUp || 0)) * 0.05, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'c'/'ch' Katze (Körper/Kopf), 'fh'/'f' Frettchen, 'sa' Sittich, oder [x,y,z]
const FACE = (d, h, ang = 0) => ['FACE', d, h, ang];
const TREEC = [KB.cx, 1.3, KB.cz], HAMC = [HAMP.x, HAMP.y + 0.08, HAMP.z];
const HAMV = [-2.66, 2.72, 1.6];
const MAIN = [
  // Jäger
  [MAIN_T, 'ch', [1.52, 0.3, 1.33], 44], [T(17), [1.1, 0.55, 1.1], [1.55, 0.42, 2.05], 62],
  // Sprung aufs Dach
  [T(19), 'c', [1.72, 0.9, 2.05], 56], [T(22) + 0.1, 'ch', [1.58, 1.82, 1.5], 44],
  // Panik in der Voliere
  [T(26), [1.08, 1.0, 0.85], [0.84, 0.6, 0.36], 70], [T(29), 'ch', [1.75, 1.78, 0.55], 44], [T(31), [1.08, 1.05, 0.85], [1.33, 0.6, 0.36], 70],
  // eigener Weg
  [T(33), 'ch', [-2.0, 0.45, 2.45], 50], [T(36), [-2.2, 1.6, 1.6], [-0.65, 1.15, 0.55], 62], [T(39), [-2.6, 2.1, 1.2], [-1.0, 1.5, 0.2], 60],
  // Kratzbaum
  [T(43), [KB.cx, 0.35, KB.cz], [-1.35, 0.9, 1.05], 50], [T(45), TREEC, [-0.9, 1.25, 0.55], 62], [T(47), [KB.cx, 1.7, KB.cz], [-1.05, 1.0, 0.75], 64], [T(49) + 0.1, [KB.cx, 2.2, KB.cz], [-1.15, 1.6, 1.0], 56],
  // Bretter, Brücke
  [T(52) + 0.05, [-2.86, 2.1, 1.3], [-1.25, 1.55, 0.6], 56], [T(53) + 0.1, [-2.86, 2.15, 1.1], [-1.55, 1.85, 0.0], 54], [T(56), [-2.86, 2.2, 0.55], [-1.6, 1.9, 1.35], 50],
  // „Katzenhochweg“
  [T(59), 'c', [-1.55, 1.75, 1.0], 58], [T(62) + 0.1, 'c', [-1.85, 1.95, -0.55], 54], [T(65), 'ch', [-2.2, 2.45, -0.45], 46],
  // von oben sieht sie alles
  [T(67), [0.5, 0.45, 0.9], [-2.92, 2.68, -0.32], 64], [T(71), 'ch', [-2.3, 2.5, 0.35], 42], [T(73), [0.2, 0.5, 1.0], [-2.75, 2.72, 0.35], 66],
  // Krallen, Sessel
  [T(76), 'c', [-0.35, 0.75, 2.45], 60], [T(79), [-0.88, 0.48, 1.97], [-0.4, 0.62, 2.52], 52], [T(82), 'ch', [-0.3, 0.9, 2.35], 48], [T(84), [-0.92, 0.42, 1.98], [-0.3, 0.85, 2.5], 60],
  // Sisal
  [T(86), [POSTS[1].x, 0.9, POSTS[1].z], [-1.2, 0.95, 1.2], 58], [T(89), [POSTS[0].x, 1.1, POSTS[0].z], [-1.45, 1.05, 1.25], 56], [T(91) + 0.1, 'ch', [-2.12, 0.62, 1.3], 50],
  // Frettchen
  [T(93), 'f', [1.2, 0.55, 1.45], 50], [T(95) + 0.3, [NAPF0.x, 0.1, NAPF0.z], [1.45, 0.42, 2.2], 44], [T(97), 'ch', [1.6, 0.45, 1.75], 40],
  // Napf hoch
  [T(99), [NAPF0.x, 0.4, NAPF0.z], [1.4, 0.6, 1.55], 56], [T(104) + 0.1, 'ch', [-2.45, 2.55, 0.6], 46], [T(106) + 0.1, 'fh', [-1.6, 0.65, 0.9], 56], [T(108), [-2.55, 1.25, 0.35], [-1.35, 1.25, 1.35], 74],
  // Klo-Suche, Meerschweinchen
  [T(111), 'c', [-0.16, 0.5, 1.8], 64], [T(115), 'ch', [-0.16, 0.45, 1.82], 50], [T(118), [0.3, 0.2, 1.3], [0.33, 1.0, 0.1], 56], [T(120), [0.25, 0.25, 1.0], [0.38, 0.72, 0.3], 60],
  // Katzenklo
  [T(123), [-0.52, 0.2, 2.05], [-0.16, 1.1, 1.66], 64], [T(126) + 0.1, [KLO.x, 0.15, KLO.z], [-0.3, 1.15, 1.7], 50], [T(128) + 0.15, [KLO.x, 0.25, KLO.z], [-0.14, 0.5, 1.75], 52], [T(130), [KLO.x - 0.05, 0.3, KLO.z - 0.1], [-0.2, 0.85, 1.68], 58],
  // Abend: Hängematte, schnurrt
  [T(134), TREEC, [-0.75, 1.55, 0.45], 64], [T(137), [0.5, 0.6, 0.5], [-1.2, 2.0, 1.75], 66], [T(139), HAMC, HAMV, 46], [T(142), HAMC, [-2.55, 2.7, 1.72], 40], [T(145), HAMC, HAMV, 38],
];
export const SHOTS = [];
const TPS = [...CA, ...F].filter(k => k.tp && k.t > MAIN_T && k.t < OUTRO_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, T(134), OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'c' || f === 'ch') { const c = catAt(t); return f === 'ch' ? catHead(c) : [c.x, c.y + 0.18 - 0.08 * (c.lie || 0), c.z]; }
  if (f === 'fh') return headPos(ferAt(t));
  if (f === 'f') { const c = ferAt(t); return [c.x, c.y + 0.1, c.z]; }
  if (f === 'sa') return sitHeadP(saAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inHG = p => inHGx(p) && p[1] > HG.cab && p[1] < HG.top;
const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < KG.fy + KG.wh;
const inBT = p => p[0] > BT.x0 + 0.02 && p[0] < BT.x1 - 0.02 && p[2] > BT.z0 + 0.02 && p[2] < BT.z1 && p[1] > BT.cab && p[1] < BT.cab + BT.h;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, inS = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  if (s.pos0[0] === 'FACE') { const c = catAt(s.t0 + 0.001), h = catHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]]; }
  else { const off = s.k % 2 && !inSV(s.pos0) && !inKG(s.pos0) && !inBT(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  if (inSV(base)) inS = true;
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (inS ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (inS ? 0.4 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (inS ? 0.4 : 1) + side * d0[0] / Ld * sc * u];
  if (inS) { const m = 0.03; pos = [Math.min(SV.x1 - m, Math.max(SV.x0 + m, pos[0])), Math.min(SV.top - 0.04, Math.max(SV.fy + 0.05, pos[1])), Math.min(SV.z1 - m, Math.max(SV.z0 + m, pos[2]))]; }
  // außen bleibt außen
  if (!inS && pos[0] > MH.x0 - 0.03 && pos[2] > MH.z0 - 0.03 && pos[2] < MH.z1 + 0.03 && pos[1] > MH.y - 0.05 && pos[1] < MH.top + 0.05) pos[0] = MH.x0 - 0.03;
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
  if (!inS && (pos[0] > SV.x0 - 0.03 && pos[0] < SV.x1 + 0.03 && pos[2] > SV.z0 - 0.03 && pos[2] < SV.z1 + 0.03 && pos[1] < SV.top + 0.05)) pos[1] = Math.max(pos[1], SV.top + 0.05);
  // nie in den Kratzbaum
  if (kbAt(t).base > 0.05 && pos[0] > KB.x0 - 0.05 && pos[0] < KB.x1 + 0.05 && pos[2] > KB.z0 - 0.05 && pos[1] < KB.top) pos[0] = KB.x1 + 0.05;
  pos[2] = Math.min(pos[2], 2.52); pos[2] = Math.max(pos[2], -2.52); pos[1] = Math.max(0.06, Math.min(2.74, pos[1])); pos[0] = Math.min(pos[0], 2.95); pos[0] = Math.max(pos[0], -2.95);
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
  // Bewohner aus Folge 1–14: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.bolt = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T && !EVE(t) ? s.tf : 0 };
  s.hut = 0; s.heat = 0;
  s.dusk = EVE(t) ? 1 : 0;
  s.night = 0; s.nightAll = 0;
  s.tb = { ...TB_FERTIG, lampOn: EVE(t) ? 0 : 1 };
  s.hg = HG_FERTIG; s.ct = CT_FERTIG; s.mg = MG_FERTIG; s.ig = IG_FERTIG; s.sv = { ...SV_FERTIG, cloth: EVE(t) ? 1 : 0 };
  s.pr = { scale: [SCALE.x, IG.fy, SCALE.z, 1], bowl: [IBOWL.x, IG.fy, IBOWL.z, 1], water: [WATER.x, IG.fy, WATER.z, 1], milk: null, grams: 600, press: 0, foodK: 1, leafT: -1, lid: 0, wormEat: 0, tf: s.tf };
  s.rt = RT_FERTIG; s.gt = GT_FERTIG; s.mh = { ...MH_FERTIG, spin: EVE(t) && t < OUTRO_T ? s.tf * 1.6 : 0 }; s.kb = kbAt(t);
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t); s.ham = hamAt(t); s.chin = chinAt(t);
  s.ga = gaAt(t); s.gb = gbAt(t); s.ig1 = igAnimAt(t); s.sa = saAt(t); s.sb = sbAt(t); s.ra = raAt(t); s.rb = rbAt(t); s.leo = leoAt(t);
  s.ma = mAt(0, t); s.mb = mAt(1, t); s.mc = mAt(2, t); s.cat = catAt(t);
  s.drag = { bob: 0.15, lookUp: 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  s.hearts = 0;
  s.zzz = t >= T(142) && t < OUTRO_T ? { p: [HAMP.x, HAMP.y + 0.2, HAMP.z], k: 1 } : null;
  s.purr = t >= T(146) && t < OUTRO_T ? R(t, T(146), T(147)) : 0;
  s.alarm = t >= T(26) && t < T(33) ? R(t, T(26), T(26) + 0.2) : 0; s.alarmP = sitHeadP(saAt(t));
  s.quiek = t >= T(118) + 0.25 && t < T(122) ? [{ w: 'a', k: UD(t, T(118) + 0.25, T(118) + 0.45, T(121) + 0.6, T(122)) }] : null;
  s.xmark = null;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', PINK = '#ff9cc2', GOLD = '#ffc531', GREY = '#c9ced6', BRN = '#e0b27a', Fp = [540, 640];
  lab(T(16), T(19), { text: 'Jäger', screen: Fp, color: ORA, scale: 1.5 }); lab(T(29), T(33), { text: 'Panik', screen: Fp, color: RED, scale: 1.5 });
  lab(T(38), T(43), { text: 'eigener Weg', sub: 'hoch oben', screen: Fp, color: GRN, scale: 1.2 });
  lab(T(45), T(51), { text: 'Kratzbaum', sub: '2,7 m', screen: Fp, color: BRN, scale: 1.3 }); lab(T(52), T(56), { text: 'Wandbretter', screen: Fp, color: BRN, scale: 1.2 }); lab(T(57), T(59), { text: 'Brücke', screen: Fp, color: GOLD, scale: 1.3 });
  lab(T(64), T(69), { text: 'Überblick', screen: Fp, color: BLUE, scale: 1.3 }); lab(T(70), T(76), { text: 'kein Gehege', sub: 'in Reichweite', screen: Fp, color: GRN, scale: 1.15 });
  lab(T(80), T(86), { text: 'Kratzspuren', screen: Fp, color: RED, scale: 1.2 }); lab(T(90), T(93), { text: 'Sisal', screen: Fp, color: GOLD, scale: 1.5 });
  lab(T(95), T(99), { text: 'Futterdieb', screen: Fp, color: ORA, scale: 1.3 }); lab(T(106), T(111), { text: 'nur für sie', sub: 'erreichbar', screen: Fp, color: GRN, scale: 1.2 });
  lab(T(127) + 0.1, T(130), { text: 'Katzenklo', sub: 'mit Deckel', screen: Fp, color: BLUE, scale: 1.25 }); lab(T(131), T(134), { text: 'ruhige Ecke', screen: Fp, color: GRN, scale: 1.2 });
  lab(T(136), T(141), { text: 'alle schlafen', screen: Fp, color: '#e9eefc', scale: 1.2 });
  [[T(59), T(63), 'Katzenhochweg']].forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 15 ? 0.8 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
