// Tier-Doku Rettungs-Reihe #7 – Hamster: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Kornnatter im Terrarium, Kanarienvogel in der Voliere, Kaninchen im Gehege,
// Degu im Glasgehege (Laufrad), Schildkröte im fertigen Tisch. Neu: Hamster-Glasgehege in der rechten vorderen Ecke (hamglas.js).
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { HAM, S0, RM, FC } from './tierheim.js';
import { TOFF, TY, SOIL } from './terra.js';
import { lineCoil, raise } from './snake.js';
import { V, brAt, brYaw } from './voliere.js';
import { KG, COOL } from './gehege.js';
import { DG, WHEEL } from './glas.js';
import { TB, SUN, FR, TB_FERTIG } from './tisch.js';
import { HG, HWHEEL, HHOUSE, HBOWL, HTUN, htunAt } from './hamglas.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Hamster“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch die Kornnatter riecht ihn …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'HAMSTER';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
const FY = KG.fy;
export const NIGHT = [T(75), T(112)];        // Nacht (Laufrad, Kanarienvogel)

// ---------- Hamster-Glasgehege: Bau-Fortschritt ----------
const soilK = t => R(t, T(55) + 0.05, T(59) + 0.2);
const digU = t => R(t, T(65), T(70) + 0.15);
export const soilY = t => HG.fy + HG.soil * soilK(t);
export function hgAt(t) {
  const out = t >= OUTRO_T, v = x => out ? 1 : x;
  return {
    cab: v(R(t, T(28), T(31))), floor: v(R(t, T(31) + 0.05, T(32) + 0.2)),
    posts: [0, 1, 2, 3].map(k => v(R(t, T(33) - 0.05 + k * 0.07, T(33) + 0.3 + k * 0.07))),
    walls: [0, 1, 2, 3].map(k => v(R(t, T(35) - 0.05 + k * 0.1, T(35) + 0.35 + k * 0.1))),
    doors: [0, 1].map(k => v(R(t, T(37) + k * 0.12, T(38) + 0.25 + k * 0.12))),
    roof: v(R(t, T(39) + 0.05, T(40) + 0.4)), lock: v(R(t, T(42) - 0.05, T(42) + 0.25)),
    soil: v(soilK(t)), dig: out ? 1 : (t < T(65) ? 0 : digU(t)), flakeT: t >= T(55) - 0.1 && t < T(60) ? toNew(t) - toNew(T(55) - 0.1) : -1,
    stand: v(R(t, T(83), T(84) + 0.1)), wheel: v(R(t, T(84) + 0.05, T(85) + 0.1)), corkW: v(R(t, T(104) + 0.05, T(105) + 0.1)), bear: v(R(t, T(103), T(104) + 0.2)),
    spin: t >= T(88) && t < T(112) ? (toNew(t) - toNew(T(88))) : 0,
    bowl: v(R(t, T(112) - 0.2, T(112) + 0.15)), bowlFill: out ? 0.35 : (t < T(114) ? 1 : 1 - 0.65 * R(t, T(114), T(119))),
    house: { floor: v(R(t, T(127) - 0.1, T(128))), walls: [0, 1, 2, 3].map(k => v(R(t, T(128) + k * 0.08, T(129) + 0.15 + k * 0.08))), div: v(R(t, T(130), T(131) + 0.1)),
      roof: v(R(t, T(141) - 0.1, T(142) + 0.1)), nest: v(R(t, T(133), T(134) + 0.15)), seeds: out ? 1 : Math.max(0.35 * R(t, T(137), T(138)), R(t, T(139) + 0.2, T(141))) },
    dropT: t >= T(139) && t < T(143) ? toNew(t) - toNew(T(139)) : -1,
    corkWall: [0, 1, 2].map(k => v(R(t, T(155) - 0.1 + k * 0.12, T(156) + 0.2 + k * 0.12))), bottle: v(R(t, T(43) - 0.2, T(43) + 0.1)),
    squeak: t >= T(93) && t < T(104) + 0.1 ? toNew(t) - toNew(T(93)) : -1,
  };
}

// ---------- Kornnatter (Terrarium, lokale Koordinaten in O.terra): riecht den Hamster, hebt den Kopf, Zunge ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t), sn = UD(t, T(16), T(18), T(27), T(29));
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

// ---------- Hamster ----------
const HN = ['walk', 'up', 'sleep', 'cheeks', 'bend', 'dig', 'head', 'look', 'sniff', 'blink', 'scratch', 'tun', 'wheel', 'soil', 'show', 'jump'];
const HD = { show: 1, sniff: 0.6 };
const FL = HG.fy, SY = HG.sy;
const RSN = -1.41;                                           // Blick vom Landeplatz zur Kornnatter
const FRONT = { x: 2.05, z: 1.98 };                          // vor dem Gehege auf dem Boden (während des Baus)
const WHY = HG.sy + 0.03 + 0.012 + 0.004;                    // unten im Laufrad
const NEST = { x: 2.67, z: 1.645 }, STORE = { x: 2.67, z: 1.8 };
const HA = [
  K(0, S0.x, 0, S0.z, { rot: 0.3 }),
  // Kornnatter riecht ihn: schnuppert, erstarrt, macht Männchen
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: RSN + 0.5, sniff: 1 }), K(T(18), S0.x, 0, S0.z, { rot: RSN + 0.3, sniff: 1, look: 0.2 }),
  K(T(19), S0.x, 0, S0.z, { rot: RSN, up: 0.6, sniff: 0.3 }), K(T(21), S0.x, 0, S0.z, { rot: RSN, up: 1, sniff: 0 }), K(T(27) - 0.01, S0.x, 0, S0.z, { rot: RSN + 0.1, up: 0.9, blink: 0 }),
  // Gehege wird gebaut: sitzt davor und schaut hoch
  K(T(27), FRONT.x, 0, FRONT.z, { tp: true, rot: PI / 2 - 0.2, sniff: 1 }), K(T(33), FRONT.x, 0, FRONT.z, { rot: PI / 2 - 0.1, up: 0.6, head: -0.2 }),
  K(T(38), FRONT.x, 0, FRONT.z, { rot: PI / 2, up: 1, head: -0.35 }), K(T(43) - 0.01, FRONT.x, 0, FRONT.z, { rot: PI / 2 + 0.1, up: 1, head: -0.4 }),
  // „Hamsterhaus“: läuft auf dem leeren Glasboden an der Scheibe entlang
  K(T(43), HG.x0 + 0.08, FL, 1.72, { tp: true, rot: 0.05, walk: 1 }), K(T(47) - 0.01, HG.x0 + 0.09, FL, 2.02, { rot: 0.05, walk: 1 }),
  // will graben: scharrt am Glasboden
  K(T(47), 2.55, FL, 2.0, { tp: true, rot: 0.75, dig: 1, bend: 0.4 }), K(T(54) - 0.01, 2.55, FL, 2.0, { rot: 0.7, dig: 1, bend: 0.4 }),
  // Einstreu rieselt: sitzt oben drauf (y folgt der Einstreu), macht Männchen bei „so hoch“
  K(T(54), 2.6, FL, 1.98, { tp: true, rot: -PI / 2 - 0.3, sniff: 1, soil: 1 }), K(T(60), 2.6, FL, 1.98, { rot: -PI / 2 - 0.2, up: 0.4, soil: 1 }),
  K(T(61), 2.6, FL, 1.98, { rot: -PI / 2 - 0.1, up: 1, head: -0.25, soil: 1 }), K(T(65) - 0.11, 2.6, FL, 1.98, { rot: -PI / 2, up: 0.8, soil: 1 }),
  // gräbt Gänge: Position aus htunAt (siehe hamAt)
  K(T(65) - 0.1, 0, 0, 0, { tp: true, walk: 1, tun: 1 }), K(T(71) - 0.01, 0, 0, 0, { walk: 1, tun: 1 }),
  // „Hamsterbau“: schaut oben aus dem zweiten Ausgang
  K(T(71), HG.x0 + 0.075, SY - 0.03, HTUN[HTUN.length - 1][0] + 0.005, { tp: true, rot: 0.9, up: 0.5, soil: 0 }), K(T(75) - 0.01, HG.x0 + 0.075, SY - 0.03, HTUN[HTUN.length - 1][0] + 0.005, { rot: 1.1, up: 0.7, look: -0.3 }),
  // Nacht: flitzt an der Scheibe hin und her
  K(T(75), HG.x0 + 0.09, SY, 1.62, { tp: true, rot: 0.05, walk: 1 }), K(T(77) + 0.1, HG.x0 + 0.09, SY, 1.97, { rot: 0.05, walk: 1 }),
  K(T(77) + 0.4, HG.x0 + 0.1, SY, 2.0, { rot: PI - 0.1, walk: 1 }), K(T(80) - 0.01, HG.x0 + 0.1, SY, 1.68, { rot: PI - 0.05, walk: 1 }),
  // Laufrad kommt: schaut zu
  K(T(80), 2.42, SY, 1.85, { tp: true, rot: 0.4, sniff: 1 }), K(T(88) - 0.01, 2.42, SY, 1.85, { rot: 0.45, up: 0.6, sniff: 1 }),
  // rennt im Rad (die ganze Nacht)
  K(T(88), HWHEEL.x - 0.005, WHY, HWHEEL.z, { tp: true, rot: PI, walk: 1, wheel: 1 }), K(T(112) - 0.01, HWHEEL.x - 0.005, WHY, HWHEEL.z, { rot: PI, walk: 1, wheel: 1 }),
  // Morgen: frisst am Napf, Backen werden dick
  K(T(112), HBOWL.x, SY, HBOWL.z + 0.1, { tp: true, rot: PI, sniff: 1, head: 0.35 }), K(T(114), HBOWL.x, SY, HBOWL.z + 0.1, { rot: PI, head: 0.45, cheeks: 0.1 }),
  K(T(119), HBOWL.x, SY, HBOWL.z + 0.1, { rot: PI + 0.1, head: 0.3, cheeks: 1 }), K(T(119) + 0.3, HBOWL.x + 0.01, SY, HBOWL.z + 0.1, { rot: PI + 0.5, cheeks: 1, walk: 1 }),
  K(T(123) - 0.01, HG.x0 + 0.11, SY, 1.94, { rot: PI + 0.4, cheeks: 1, walk: 1 }),
  // Haus wird gebaut: sitzt davor (dicke Backen)
  K(T(123), 2.44, SY, 1.97, { tp: true, rot: 2.42, cheeks: 1, sniff: 1 }), K(T(139) - 0.01, 2.44, SY, 1.97, { rot: 2.45, cheeks: 1, up: 0.4, sniff: 1 }),
  // „Vorratskammer“: leert die Backen in der Kammer
  K(T(139), STORE.x - 0.03, SY + 0.01, STORE.z, { tp: true, rot: 0.2, cheeks: 1, head: 0.4 }), K(T(142), STORE.x - 0.03, SY + 0.01, STORE.z, { rot: 0.25, cheeks: 0, head: 0.3 }),
  K(T(143) - 0.01, STORE.x - 0.03, SY + 0.01, STORE.z, { rot: 0.25, cheeks: 0 }),
  // Frettchen kratzt nebenan: erschrickt an der Seitenscheibe
  K(T(143), 2.44, SY, 1.66, { tp: true, rot: PI - 0.2, sniff: 1 }), K(T(148), 2.44, SY, 1.66, { rot: PI - 0.3, up: 0.6, sniff: 1 }),
  K(T(149), 2.44, SY, 1.66, { rot: PI - 0.3, up: 1, blink: 0 }), K(T(149) + 0.2, 2.44, SY, 1.76, { rot: PI - 0.3, up: 0.3, jump: 1, arc: 0.04 }), K(T(152) - 0.01, 2.44, SY, 1.78, { rot: PI - 0.2, up: 0.2 }),
  // Korkwand kommt: schaut zu
  K(T(152), 2.71, SY, 2.0, { tp: true, rot: PI + 0.1, sniff: 1, up: 0.3 }), K(T(160) - 0.01, 2.71, SY, 2.0, { rot: PI + 0.05, up: 0.6, sniff: 1 }),
  // schläft in Ruhe in der Schlafkammer
  K(T(160), NEST.x, SY + 0.03, NEST.z, { tp: true, rot: -1.3, sleep: 1 }), K(OUTRO_T, NEST.x, SY + 0.03, NEST.z, { rot: -1.3, sleep: 1 }),
];
export function hamAt(t) { const c = animAt(HA, t, HN, HD, 0.4);
  if (c.soil > 0) c.y = lerp(c.y, soilY(t) + (c.y - FL), c.soil);
  if (c.tun > 0.5) { const u = clamp01(digU(t) * 1.04 - 0.06), p = htunAt(u), q = htunAt(Math.min(1, u + 0.02)), r = htunAt(Math.max(0, u - 0.02));
    c.x = HG.x0 + HG.t + 0.002 + HG.tx * 0.5; c.y = HG.fy + p[1] - p[2] + 0.004; c.z = p[0]; c.rot = 0; c.pitch = Math.atan2(q[1] - r[1], q[0] - r[0]); c.scale = 0.92; }
  else { c.pitch = 0; c.scale = 1; }
  c.run = c.walk; c.walk = c.tf * 15 * (c.wheel > 0.5 ? 1.3 : 1);
  c.show = t >= OUTRO_T ? 0 : 1;
  return c; }
export function hamHead(c) { const f = 0.085 * (c.scale || 1) - (c.up || 0) * 0.04; return [c.x + Math.sin(c.rot) * f, c.y + 0.075 + (c.up || 0) * 0.05 - (c.sleep || 0) * 0.02, c.z + Math.cos(c.rot) * f]; }
export const inHGx = p => p[0] > HG.x0 && p[0] < HG.x1 && p[2] > HG.z0 && p[2] < HG.z1;

// ---------- Degu (fertig: rennt im Laufrad) ----------
export const degAt = t => ({ x: WHEEL.x - 0.01, y: DG.fy + DG.soil + 0.035 + 0.004, z: WHEEL.z, rot: PI, run: 1, tf: toNew(t), seed: 0.7, show: t < OUTRO_T ? 1 : 0, soil: 1, wheel: 1, sniff: 0.6 });
// ---------- Schildkröte (fertig: sonnt sich, nachts schläft sie) ----------
export const turtAt = t => { const nt = UD(t, NIGHT[0], NIGHT[0] + 0.01, NIGHT[1] - 0.01, NIGHT[1]);
  return { x: SUN.x, y: TB.sy + 0.014, z: SUN.z, rot: 0.55, bask: 1 - nt, sleep: nt, retract: 0.4 * nt, tf: toNew(t), seed: 0.4, show: t < OUTRO_T ? 1 : 0 }; };

// ---------- Zwergkaninchen (Gehege, liegt auf der Kühlplatte) ----------
const RN = ['hop', 'sniff', 'chew', 'hay', 'dig', 'alert', 'earsBack', 'flat', 'startle', 'lookUp', 'look', 'headX', 'teeth', 'pant', 'groom', 'show', 'squint', 'carrot', 'apple'];
const RD = { show: 1, sniff: 0.6 };
const MX = -PI / 2;
const RA = [K(0, COOL.x + 0.07, FY + COOL.t + 0.002, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.6 }), K(OUTRO_T, COOL.x + 0.07, FY + COOL.t + 0.002, COOL.z + 0.01, { rot: MX - 0.3, flat: 1, squint: 0.8 })];
export const kanAt = t => animAt(RA, t, RN, RD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07, c.z + Math.cos(c.rot) * f]; }

// ---------- Kanarienvogel: schläft nachts, das Rad weckt ihn, mit dem Flüsterrad schläft er wieder ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }),
  BRK(T(75), 1, 0.5, { tp: true, sleep: 1, puff: 0.8 }), BRK(T(97) + 0.1, 1, 0.5, { sleep: 1, puff: 0.8 }),
  BRK(T(98) + 0.2, 1, 0.5, { look: -0.6, puff: 0.2, tiltH: 0.25 }), BRK(T(99) + 0.2, 1, 0.5, { look: -0.7, shake: 0.6, puff: 0.3 }), BRK(T(101), 1, 0.5, { look: -0.5, puff: 0.3, tiltH: -0.2 }),
  BRK(T(106), 1, 0.5, { look: -0.4, puff: 0.5 }), BRK(T(107) + 0.3, 1, 0.5, { sleep: 1, puff: 0.8 }), BRK(T(112) - 0.01, 1, 0.5, { sleep: 1, puff: 0.8 }),
  BRK(T(112), 1, 0.5, { tp: true, look: 0.2 }), BRK(OUTRO_T, 1, 0.5, { look: 0.2, puff: 0.3 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: schläft in der Hängematte, klettert ans Gitter und kratzt ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HM = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
export const FSCR = { x: 2.58, y: 0.27, z: FC.z1 - 0.12 };
const F = [HM(0), HM(T(143) - 0.01),
  K(T(143), FSCR.x, FSCR.y, FSCR.z, { tp: true, rot: 0, rear: 1, sniff: 1, lookUp: 0.4 }), K(T(148), FSCR.x + 0.01, FSCR.y + 0.01, FSCR.z, { rot: 0.05, rear: 1, dig: 1, lookUp: 0.5 }),
  K(T(152) - 0.01, FSCR.x - 0.01, FSCR.y, FSCR.z, { rot: -0.05, rear: 1, dig: 1, lookUp: 0.5 }),
  HM(T(152), { tp: true }), HM(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up * 1.2, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'h'/'hh' Hamster (Körper/Kopf), 'sh' Kornnatter-Kopf, 'ch' Kanarienvogel, 'fh' Frettchenkopf, oder [x,y,z]
const HF = (d, h, ang = 0) => ['FACE', d, h, ang];          // vor dem Gesicht des Hamsters
const IN = (x, z, y) => [x, y, z];                           // Kamera im Gehege (unter dem Gitterdach)
const HGC = [HG.cx, 0.75, HG.cz];
const LOCKP = [HG.x0 - 0.016, HG.fy - 0.02 + HG.low + 0.12, HG.cz];
const WHC = [HWHEEL.x, HG.sy + 0.19, HWHEEL.z], BEAR = [HWHEEL.x + HWHEEL.w / 2 + 0.004, HG.sy + 0.192, HWHEEL.z];
const HOUSEC = [(HHOUSE.x0 + HHOUSE.x1) / 2, HG.sy + 0.06, HHOUSE.zm];
const NESTP = [NEST.x, HG.sy + 0.03, NEST.z], STOREP = [STORE.x, HG.sy + 0.03, STORE.z];
const CORKC = [HG.cx, 0.82, HG.z0];
const MAIN = [
  // Kornnatter riecht ihn
  [MAIN_T, 'hh', HF(0.36, 0.04, 0.5), 46], [T(17), 'sh', [-2.36, 0.84, 1.66], 44], [T(19), 'sh', [-2.3, 0.8, 1.3], 40],
  [T(21), 'hh', HF(0.34, 0.06, -0.45), 44], [T(24), 'sh', [-2.33, 0.86, 1.56], 36],
  // Glasgehege wird gebaut
  [T(27), 'hh', [1.72, 0.17, 2.2], 46], [T(29), HGC, [1.25, 1.35, 1.3], 52], [T(31), [HG.cx, 0.55, HG.cz], [1.0, 1.2, 1.65], 52],
  [T(33), [HG.x0, 0.75, 1.8], [1.82, 0.86, 2.38], 48], [T(35), [HG.cx, 0.8, HG.cz], [1.05, 1.35, 1.75], 54], [T(37), [HG.x0, 0.85, 2.1], [1.1, 1.15, 1.6], 50],
  [T(39), [HG.cx, 1.1, HG.cz], [1.55, 1.62, 1.85], 50], [T(42), LOCKP, [1.92, 0.96, 2.28], 36],
  // „Hamsterhaus“
  [T(43), HGC, [1.3, 1.18, 1.55], 52], [T(45), 'hh', IN(2.36, 2.42, 0.6), 52],
  // lebt unter der Erde
  [T(47), 'hh', IN(2.82, 2.3, 0.66), 50], [T(50), 'h', IN(2.82, 1.56, 0.78), 58], [T(52), 'hh', HF(0.3, 0.03, -0.6), 46],
  // Einstreu
  [T(54), [HG.cx, 0.68, HG.cz], [1.98, 0.92, 1.72], 50], [T(57), [HG.cx, 0.8, HG.cz], [1.55, 1.1, 2.38], 50], [T(60), 'hh', HF(0.3, 0.06, 0.4), 46],
  [T(62), [HG.x0 + 0.15, 0.74, 2.15], [1.85, 0.9, 2.5], 48],
  // Gänge
  [T(65), [HG.x0 + 0.06, 0.66, 2.0], [1.75, 0.72, 2.05], 50], [T(67), 'h', [1.9, 0.68, 1.95], 40], [T(69), 'h', [2.12, 0.64, 2.24], 38],
  // „Hamsterbau“
  [T(71), [HG.cx, 0.7, HG.cz], [1.68, 0.96, 2.02], 48], [T(73), 'hh', IN(2.75, 2.48, 0.92), 50],
  // Nacht
  [T(75), [HG.cx, 0.75, HG.cz], [0.95, 1.5, 1.25], 52], [T(77), 'hh', HF(0.32, 0.04, 0.6), 46], [T(79), 'h', IN(2.34, 2.46, 0.92), 52],
  // Laufrad
  [T(80), WHC, IN(2.36, 2.0, 1.04), 52], [T(84), WHC, IN(2.8, 1.6, 1.05), 54], [T(86), 'hh', IN(2.36, 2.1, 0.9), 44],
  [T(88), 'h', [2.0, 0.98, 2.3], 40], [T(90), 'h', IN(2.36, 1.95, 1.02), 44],
  // quietscht, Kanarienvogel wacht auf
  [T(92), WHC, IN(2.36, 2.04, 1.0), 46], [T(94), 'h', [2.02, 0.94, 2.4], 38], [T(96), 'ch', [0.92, 1.36, 2.44], 44], [T(99), 'ch', [0.98, 1.4, 2.42], 46],
  // Kugellager
  [T(101), 'h', [2.02, 0.94, 2.4], 38], [T(104), BEAR, IN(2.82, 2.44, 0.97), 34], [T(106), 'ch', [1.02, 1.34, 2.36], 44],
  [T(108), WHC, IN(2.34, 1.9, 1.02), 50], [T(110), 'h', [2.1, 0.94, 2.3], 38],
  // Morgen: Backen voll
  [T(112), [HG.cx, 0.82, HG.cz], [1.2, 1.4, 1.5], 52], [T(114), 'hh', HF(0.28, 0.03, 0.5), 44], [T(117), 'hh', HF(0.26, 0.03, -0.35), 40], [T(120), 'h', IN(2.34, 1.6, 0.95), 50],
  // Zwei-Kammer-Haus (von oben, Dach kommt erst bei „Vorratskammer“)
  [T(123), HOUSEC, IN(2.36, 2.3, 1.06), 56], [T(127), HOUSEC, IN(2.82, 1.98, 1.07), 56], [T(129), HOUSEC, IN(2.36, 1.54, 1.06), 56], [T(131), HOUSEC, IN(2.8, 2.2, 1.07), 54],
  [T(133), NESTP, IN(2.4, 1.6, 1.05), 40], [T(136), [STORE.x + 0.01, HG.sy + 0.01, STORE.z - 0.01], IN(2.6, 1.9, 1.07), 56],
  // „Vorratskammer“
  [T(139), 'hh', IN(2.4, 1.96, 1.04), 40], [T(141), HOUSEC, IN(2.36, 2.44, 1.04), 52],
  // Frettchen kratzt
  [T(143), 'fh', [2.94, 0.62, 1.0], 54], [T(146), 'hh', IN(2.8, 2.1, 1.0), 46], [T(148), 'fh', [2.2, 0.46, 1.2], 46], [T(150), 'hh', IN(2.82, 1.95, 0.92), 44],
  // Korkwand
  [T(152), CORKC, IN(2.36, 2.46, 1.04), 50], [T(155), [2.42, 0.86, HG.z0], IN(2.38, 2.05, 0.98), 48], [T(158), [HG.cx, 0.8, HG.z0 + 0.1], [1.5, 1.25, 0.95], 50],
  [T(160), 'hh', [2.05, 0.9, 1.62], 30], [T(163), 'hh', [2.1, 0.86, 1.82], 28],
  // „Sichtwand“
  [T(165), [HG.cx, 0.8, HG.cz], [1.45, 1.25, 2.2], 50], [T(167), 'hh', [2.08, 0.92, 1.55], 30],
];
export const SHOTS = [];
const TPS = HA.filter(k => k.tp && k.t > MAIN_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, ...F.filter(k => k.tp && k.t > MAIN_T && k.t < OUTRO_T).map(k => k.t), ...NIGHT, OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'h' || f === 'hh') { const c = hamAt(t); return f === 'hh' ? hamHead(c) : [c.x, c.y + 0.05, c.z]; }
  if (f === 'sh') return snakeHead(snakeAt(t));
  if (f === 'ch') return canHead(canAt(t));
  if (f === 'fh') return headPos(ferAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inHG = p => inHGx(p) && p[1] > HG.cab && p[1] < HG.top;
const inHouse = p => p[0] > HHOUSE.x0 - 0.03 && p[0] < HHOUSE.x1 + 0.03 && p[2] > HHOUSE.z0 - 0.03 && p[2] < HHOUSE.z1 + 0.03 && p[1] < HG.sy + HHOUSE.h + 0.06;
const inWheel = p => p[0] > HWHEEL.x - HWHEEL.w / 2 - 0.03 && p[0] < HWHEEL.x + HWHEEL.w / 2 + 0.05 && Math.hypot(p[2] - HWHEEL.z, p[1] - (HG.sy + 0.19)) < HWHEEL.r + 0.04;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, forceH = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  const roofOn = t >= T(40) + 0.4, floorY = t < T(59) ? HG.fy + 0.06 : HG.sy + 0.05;
  if (s.pos0[0] === 'FACE') { const c = hamAt(s.t0 + 0.001), h = hamHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]];
    if (inHGx(h) && roofOn) { const cx = Math.min(HG.x1 - 0.035, Math.max(HG.x0 + 0.035, base[0])), cz = Math.min(HG.z1 - 0.035, Math.max(HG.z0 + 0.035, base[2]));
      const lost = Math.max(0, s.pos0[1] - Math.hypot(cx - h[0], cz - h[2])); base = [cx, Math.min(HG.top - 0.035, Math.max(base[1], floorY) + lost * 0.5), cz]; forceH = true; } }
  else { const off = s.k % 2 && !inHG(s.pos0) && !inVol(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  // Ziel im Gehege und Dach liegt drauf: Kamera muss ins Gehege (nie durch das Gitterdach filmen)
  let inH = (inHGx(base) && base[1] > HG.cab && base[1] < HG.top + 0.3 && roofOn) || forceH;
  const inV = inVol(base);
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, tight = inH || inV, sc = Math.min(1, dist / 3) * 0.12 * (tight ? 0.2 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (tight ? 0.3 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (tight ? 0.3 : 1) + side * d0[0] / Ld * sc * u];
  if (inH) { pos = [Math.min(HG.x1 - 0.035, Math.max(HG.x0 + 0.035, pos[0])), Math.min(HG.top - 0.035, Math.max(floorY, pos[1])), Math.min(HG.z1 - 0.035, Math.max(HG.z0 + 0.035, pos[2]))];
    if (inHouse(pos)) pos[0] = HHOUSE.x0 - 0.035; if (inWheel(pos)) pos[0] = HWHEEL.x - HWHEEL.w / 2 - 0.035; }
  if (inV) pos = [Math.min(V.x1 - 0.04, Math.max(V.x0 + 0.04, pos[0])), Math.min(V.y1 - 0.04, Math.max(V.y0 + 0.06, pos[1])), Math.min(V.z1 - 0.04, Math.max(V.z0 + 0.04, pos[2]))];
  // nie ins Glasgehege des Degus, nie von außen durch die Wände des Hamstergeheges (außen bleibt außen)
  if (pos[0] > DG.x0 - 0.04 && pos[0] < DG.x1 + 0.04 && pos[2] > DG.z0 - 0.04 && pos[2] < DG.z1 + 0.04 && pos[1] < DG.cab + DG.h + 0.05) pos[0] = DG.x0 - 0.04;
  if (!inH && pos[0] > HG.x0 - 0.03 && pos[2] > HG.z0 - 0.03 && pos[1] < HG.top + 0.05 && pos[1] > 0.02) pos[0] = Math.min(pos[0], HG.x0 - 0.03);
  pos[2] = Math.min(pos[2], 2.52); pos[1] = Math.max(0.06, pos[1]);
  return { pos, target: ft, fov: s.fov, dist, inV, inH };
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
  // Bewohner aus Folge 1–6: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T ? s.tf : 0 };
  s.hut = 0; s.heat = 0;
  // Nacht: dunkel, Schildkrötenlampe aus (Zeitschaltuhr)
  s.dusk = UD(t, NIGHT[0], NIGHT[0] + 0.01, NIGHT[1] - 0.01, NIGHT[1]);
  s.tb = { ...TB_FERTIG, lampOn: 1 - s.dusk };
  s.hg = hgAt(t);
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t); s.ham = hamAt(t);
  s.drag = { bob: 0.15, lookUp: 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', Fp = [540, 640];
  lab(T(18), T(21), { text: 'riecht ihn', screen: Fp, color: RED, scale: 1.25 });
  lab(T(25), T(27), { text: 'Futter', screen: Fp, color: RED, scale: 1.45 });
  lab(T(32), T(35), { text: 'Glasgehege', screen: Fp, color: BLUE, scale: 1.2 });
  lab(T(35), T(39), { text: 'weit weg', sub: 'von der Schlange', screen: Fp, color: GRN, scale: 1.15 });
  lab(T(40), T(42), { text: 'Gitterdach', screen: Fp, color: ORA, scale: 1.15 }); lab(T(42), T(43) + 0.2, { text: 'Schloss', screen: Fp, color: '#ffd23a', scale: 1.3 });
  lab(T(51), T(54), { text: 'unter der Erde', screen: Fp, color: ORA, scale: 1.05 });
  lab(T(59), T(61), { text: 'Einstreu', screen: Fp, color: '#f4e6c4', scale: 1.3 }); lab(T(61), T(65), { text: '30 cm', sub: 'tief', screen: Fp, color: ORA, scale: 1.45 });
  lab(T(68), T(71), { text: 'eigene Gänge', screen: Fp, color: ORA, scale: 1.15 });
  lab(T(76), T(79), { text: 'nachts', screen: Fp, color: BLUE, scale: 1.4 }); lab(T(79), T(80) + 0.2, { text: 'kilometerweit', screen: Fp, color: ORA, scale: 1.05 });
  lab(T(84), T(86), { text: 'Ø 30 cm', screen: Fp, color: ORA, scale: 1.35 }); lab(T(89), T(92), { text: 'Rücken gerade', screen: Fp, color: GRN, scale: 1.1 });
  lab(T(99), T(101), { text: 'hellwach', screen: Fp, color: RED, scale: 1.3 });
  lab(T(105), T(107), { text: 'Kugellager', screen: Fp, color: '#d0d4da', scale: 1.2 }); lab(T(107), T(108) + 0.15, { text: 'leise', screen: Fp, color: GRN, scale: 1.4 });
  lab(T(117), T(120), { text: 'Backen voll', screen: Fp, color: ORA, scale: 1.25 }); lab(T(120), T(123), { text: 'versteckt', screen: Fp, color: ORA, scale: 1.25 });
  lab(T(130), T(132), { text: '2 Kammern', screen: Fp, color: ORA, scale: 1.3 }); lab(T(134), T(135) + 0.1, { text: 'Schlafen', screen: Fp, color: BLUE, scale: 1.3 }); lab(T(137), T(139), { text: 'Vorräte', screen: Fp, color: ORA, scale: 1.35 });
  lab(T(146), T(149), { text: 'Frettchen', screen: Fp, color: RED, scale: 1.3 }); lab(T(149), T(152), { text: 'kratzt', screen: Fp, color: RED, scale: 1.4 });
  lab(T(156), T(159), { text: 'Korkwand', screen: Fp, color: ORA, scale: 1.25 }); lab(T(162), T(165), { text: 'Ruhe', screen: Fp, color: BLUE, scale: 1.45 });
  [[T(43), T(47), 'Hamsterhaus'], [T(71), T(75), 'Hamsterbau'], [T(108), T(112), 'Flüsterrad'], [T(139), T(143), 'Vorratskammer'], [T(165), OUTRO_T, 'Sichtwand']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 18 ? 0.72 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
