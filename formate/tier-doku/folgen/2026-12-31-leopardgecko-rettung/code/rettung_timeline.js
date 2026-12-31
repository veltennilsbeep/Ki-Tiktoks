// Tier-Doku Rettungs-Reihe #13 – Leopardgecko: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Alle Bewohner aus Folge 1–12 fertig (Ratten dösen in der Hängematte).
// Neu: Leopardgecko (makeLeo/poseLeo), Wüstenhaus auf dem Rennmaus-Sideboard (geckoterra.js): Glaswände, Schiebetüren, Wärmeplatte links,
// Sand → Lehm + Steinplatten, Felsen, feuchte Häutungshöhle mit Moos, Heimchen-Dose → Heimchen-Box mit Deckel, Pinzette.
// Mitbewohner: Frettchen jagt die Heimchen durchs Zimmer, Bartagame bekommt auch Heimchen. Abends: alle schlafen, der Gecko wird wach.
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
import { GT, GI, GY, SAND, LEHM, MAT, CAVE, ROCKS, BOXP, SB, GT_FERTIG, inGT } from './geckoterra.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Leopardgecko“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch er ist ganz kalt …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'LEOPARDGECKO';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
export const IGS = 0.85;
const PX = PI / 2;
export const LS = 1.0;                        // Gecko-Skalierung (~25 cm)

// ---------- Wüstenhaus: Bau-Fortschritt ----------
export function gtAt(t) {
  if (t >= OUTRO_T) return { ...GT_FERTIG };
  const r = (a, b) => R(t, a, b);
  const doorOpen = UD(t, T(122) - 0.1, T(123), T(127) + 0.2, T(128) + 0.1);
  return {
    base: r(T(39) - 0.1, T(40) + 0.05), back: r(T(40), T(41) + 0.1), sides: [r(T(40) + 0.1, T(41) + 0.25), r(T(40) + 0.2, T(41) + 0.35)], rail: r(T(41), T(42)),
    doors: [r(T(43), T(44) + 0.1), r(T(44) - 0.05, T(44) + 0.35)], doorOpen,
    mat: r(T(46), T(47) + 0.25), heat: r(T(48), T(50) + 0.1), therm: r(T(50) + 0.1, T(51) + 0.1), lid: r(T(51) + 0.05, T(52)),
    sand: r(T(56) + 0.05, T(58) + 0.1) * (1 - r(T(63), T(64) + 0.1)), bag: t >= T(56) - 0.1 && t < T(59) + 0.2 ? clamp01((toNew(t) - toNew(T(56) - 0.1)) / (toNew(T(59) + 0.2) - toNew(T(56) - 0.1))) : 0,
    lehm: r(T(64), T(66) + 0.2), plates: r(T(68) - 0.1, T(70) + 0.3),
    rocks: [r(T(71), T(72)), r(T(71) + 0.25, T(72) + 0.3), r(T(72) + 0.2, T(73)), r(T(73), T(73) + 0.3), r(T(73) + 0.15, T(74))],
    cave: { floor: r(T(90), T(91)), walls: r(T(91) - 0.05, T(92) + 0.1), roof: r(T(92) + 0.05, T(93)), moss: r(T(93), T(94) + 0.2) },
    mist: -1, shedOnFloor: t >= T(95) ? 1 : 0,
    dose: t < T(114) ? 1 : 1 - r(T(114), T(115)), doseLid: t >= T(101) ? clamp01((toNew(t) - toNew(T(101))) / 0.45) : 0,
    box: r(T(118), T(119) + 0.15), boxLid: r(T(120), T(121) + 0.1), heatFx: t >= T(48) && t < T(56),
  };
}
// Bodenhöhe im Terrarium (Sand bzw. Lehm), relativ zur Bodenplatte
export function floorH(t, x = 0) { const g = gtAt(t); if (g.lehm > 0.02) return LEHM * smooth(g.lehm); if (g.sand > 0.02) return SAND * g.sand; return x < MAT.x1 ? 0.005 * smooth(g.mat) : 0; }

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
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu) + (b.arc || 0) * Math.sin(PI * su); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); out.fl = a.fl || 0; }
  return { ...out, x, y, z, rot };
}

// ---------- Leopardgecko ----------
// fl: 1 = steht auf dem Terrarien-Boden (y relativ zur Bodenplatte, + Sand-/Lehmhöhe)
const LN = ['walk', 'snap', 'look', 'lookUp', 'sleep', 'slip', 'lick', 'curl', 'pitch', 'shiver', 'shed', 'show', 'blink'];
const LD = { show: 1 };
const WAIT = { x: -1.62, z: -1.7 };
const FYB = GT.fy;                               // Bodenplatte innen
const RK0 = ROCKS[0], RK1 = ROCKS[1];
const CAVEIN = { x: CAVE.x, z: CAVE.z + 0.035 };
const FEED = { x: -1.36, z: -2.1 };
const L_ = [
  K(0, S0.x, 0, S0.z, { rot: 1.0 }),
  // kalt, frisst nicht: zittert vor dem Heimchen-Napf
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: PX, shiver: 1, look: 0.1, sleep: 0.3 }), K(T(22), S0.x, 0, S0.z, { rot: PX, shiver: 1, look: -0.25, sleep: 0.45, curl: 0.3 }),
  K(T(25), S0.x, 0, S0.z, { rot: PX, shiver: 1, look: 0.15, sleep: 0.55, curl: 0.4 }), K(T(30) - 0.01, S0.x, 0, S0.z, { rot: PX, shiver: 1, look: -0.1, sleep: 0.6, curl: 0.45 }),
  // wartet vor dem Sideboard und schaut zu
  K(T(30), WAIT.x, 0, WAIT.z, { tp: true, rot: PI - 0.25, shiver: 0.6, lookUp: 0.35, look: 0.2 }), K(T(39), WAIT.x, 0, WAIT.z, { rot: PI - 0.15, shiver: 0.5, lookUp: 0.45, look: -0.15 }),
  K(T(45), WAIT.x, 0, WAIT.z, { rot: PI - 0.2, shiver: 0.4, lookUp: 0.5, look: 0.25 }), K(T(52) - 0.01, WAIT.x, 0, WAIT.z, { rot: PI - 0.2, shiver: 0.3, lookUp: 0.45, look: 0.0 }),
  // „Wüstenhaus“: liegt auf der warmen linken Seite (Wärmeplatte)
  K(T(52), -1.8, FYB, -2.2, { tp: true, fl: 1, rot: 0.55, look: 0.2, sleep: 0.25 }), K(T(56) - 0.01, -1.8, FYB, -2.2, { fl: 1, rot: 0.55, look: -0.2, sleep: 0.35 }),
  // Sand: steht auf dem Sand, schnappt nach einem Heimchen (Körner fliegen mit)
  K(T(56), -1.52, FYB, -2.18, { tp: true, fl: 1, rot: 0.45, look: 0.1 }), K(T(60), -1.52, FYB, -2.18, { fl: 1, rot: 0.45, look: 0.0, lookUp: -0.15 }),
  K(T(61) - 0.05, -1.5, FYB, -2.16, { fl: 1, rot: 0.45, snap: 1, lookUp: -0.25 }), K(T(61) + 0.25, -1.5, FYB, -2.16, { fl: 1, rot: 0.45, snap: 0.2, lick: 1 }), K(T(63) - 0.01, -1.5, FYB, -2.16, { fl: 1, rot: 0.45, lick: 0.3, look: -0.2 }),
  // Lehm + Steinplatten: wartet hinten rechts, Boden steigt unter ihm
  K(T(63), -1.42, FYB, -2.25, { tp: true, fl: 1, rot: 0.25, look: 0.25 }), K(T(70), -1.42, FYB, -2.25, { fl: 1, rot: 0.15, look: -0.25 }),
  // Felsen: läuft zum mittleren Felsen und klettert hinauf
  K(T(72), -1.44, FYB, -2.25, { fl: 1, rot: -0.6, walk: 1 }), K(T(73) + 0.1, -1.5, FYB, -2.3, { fl: 1, rot: -0.8, walk: 1 }),
  K(T(74) + 0.3, RK1.x + 0.03, GY + 0.075, RK1.z + 0.0, { rot: -1.1, walk: 1, arc: 0.03, pitch: 0.0 }), K(T(75) - 0.01, RK1.x + 0.01, GY + 0.075, RK1.z, { rot: -1.2, look: 0.3 }),
  // Häutung: alte Haut hängt an den Zehen
  K(T(75), -1.64, FYB, -2.12, { tp: true, fl: 1, rot: 0.35, shed: 1, look: 0.1 }), K(T(80), -1.64, FYB, -2.12, { fl: 1, rot: 0.35, shed: 1, look: -0.3, lookUp: -0.25, slip: 0.4 }),
  K(T(83), -1.64, FYB, -2.12, { fl: 1, rot: 0.4, shed: 1, look: 0.25, lookUp: -0.3, slip: 0.6 }), K(T(86) - 0.01, -1.64, FYB, -2.12, { fl: 1, rot: 0.4, shed: 1, look: 0.0, slip: 0.3 }),
  // Höhle wird gebaut: schaut zu, dreht sich zur Höhle
  K(T(86), -1.56, FYB, -2.13, { tp: true, fl: 1, rot: 1.6, shed: 1, look: 0.2 }), K(T(92), -1.56, FYB, -2.13, { fl: 1, rot: 1.9, shed: 1, look: 0.25, lookUp: 0.15 }), K(T(95) - 0.01, -1.53, FYB, -2.15, { fl: 1, rot: 2.0, shed: 1, look: 0.0, walk: 0 }),
  // „Häutungshöhle“: Kopf schaut aus der Öffnung, alte Haut liegt davor
  K(T(95), CAVEIN.x, FYB, CAVEIN.z, { tp: true, fl: 1, rot: 0, curl: 1, look: 0.2 }), K(T(99) - 0.01, CAVEIN.x, FYB, CAVEIN.z, { fl: 1, rot: 0, curl: 1, look: -0.25 }),
  // Heimchen-Szene: bleibt in der Höhle
  K(T(99), CAVEIN.x, FYB, CAVEIN.z, { tp: true, fl: 1, rot: 0, curl: 1, look: 0.1 }), K(T(122) - 0.01, CAVEIN.x, FYB, CAVEIN.z, { fl: 1, rot: 0, curl: 1, look: -0.1 }),
  // Pinzette: vorne rechts, schnappt
  K(T(122), FEED.x, FYB, FEED.z, { tp: true, fl: 1, rot: 0.1, look: 0.0, lookUp: 0.1 }), K(T(125) + 0.2, FEED.x, FYB, FEED.z, { fl: 1, rot: 0.1, lookUp: 0.2 }),
  K(T(126), FEED.x, FYB, FEED.z + 0.015, { fl: 1, rot: 0.1, snap: 1, lookUp: 0.15 }), K(T(126) + 0.35, FEED.x, FYB, FEED.z + 0.01, { fl: 1, rot: 0.1, snap: 0.15, lick: 1 }), K(T(128) - 0.01, FEED.x, FYB, FEED.z, { fl: 1, rot: 0.1, lick: 0.4, look: 0.2 }),
  K(T(128), FEED.x, FYB, FEED.z, { tp: true, fl: 1, rot: 0.3, lick: 0.6, look: 0.3 }), K(T(133) - 0.01, FEED.x, FYB, FEED.z, { fl: 1, rot: 0.35, lick: 0.2, look: -0.2 }),
  // „Futterstation“: sonnt sich oben auf dem warmen Felsen
  K(T(133), RK0.x + 0.01, GY + 0.124, RK0.z + 0.01, { tp: true, rot: 0.7, sleep: 0.3, look: 0.1 }), K(T(137) - 0.01, RK0.x + 0.01, GY + 0.124, RK0.z + 0.01, { rot: 0.7, sleep: 0.45, look: -0.1 }),
  // Abend: schläft in der Höhle, wird wach, schaut heraus
  K(T(137), CAVEIN.x, FYB, CAVEIN.z - 0.02, { tp: true, fl: 1, rot: 0, curl: 1, sleep: 1 }), K(T(143), CAVEIN.x, FYB, CAVEIN.z - 0.02, { fl: 1, rot: 0, curl: 1, sleep: 1 }),
  K(T(145) + 0.1, CAVEIN.x, FYB, CAVEIN.z - 0.01, { fl: 1, rot: 0, curl: 1, sleep: 0, lookUp: 0.1 }), K(T(147), CAVEIN.x, FYB, CAVEIN.z + 0.02, { fl: 1, rot: 0, curl: 0.9, look: 0.35 }),
  K(T(149), CAVEIN.x, FYB, CAVEIN.z + 0.03, { fl: 1, rot: 0, curl: 0.9, look: -0.35, lookUp: 0.15 }), K(OUTRO_T, CAVEIN.x, FYB, CAVEIN.z + 0.03, { fl: 1, rot: 0, curl: 0.9, look: 0.1 }),
];
export function leoAt(t) { const c = animAt(L_, t, LN, LD, 0.3); if (c.fl) c.y += floorH(t, c.x); c.scale = LS; if (t >= OUTRO_T) c.show = 0; return c; }
export function leoHead(c) { const f = 0.04 * LS; return [c.x + Math.sin(c.rot) * f, c.y + 0.026 * LS, c.z + Math.cos(c.rot) * f]; }
// Heimchen-Napf vor dem frierenden Gecko (Abschnitt 1)
export const DISH = { x: S0.x + 0.12, z: S0.z + 0.11, show: t => t >= MAIN_T && t < T(30) };

// ---------- Heimchen ----------
// 0: auf dem Sand (wird geschnappt); 1–5: hüpfen aus der Dose, vom Sideboard auf den Boden und quer durchs Zimmer
function hopPath(pts, tc, dur = 0.26) { const n = pts.length - 1; const f = tc / dur; if (f <= 0) return { p: pts[0], rot: 0 }; if (f >= n) return { p: pts[n], rot: Math.atan2(pts[n][0] - pts[n - 1][0], pts[n][2] - pts[n - 1][2]) };
  const i = Math.floor(f), u = f - i, a = pts[i], b = pts[i + 1], hh = Math.max(0.035, (a[1] - b[1]) * 0.25 + 0.04);
  return { p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + hh * Math.sin(PI * u), lerp(a[2], b[2], u)], rot: Math.atan2(b[0] - a[0], b[2] - a[2]) }; }
const CPATH = [0, 1, 2, 3, 4].map(k => { const z = -1.76 + (k % 3 - 1) * 0.06, sx = -1.04 + k * 0.012;
  const pts = [[BOXP.x + (k - 2) * 0.012, SB + 0.004, BOXP.z + (k % 2) * 0.02], [BOXP.x + (k - 2) * 0.02, SB + 0.09, BOXP.z + 0.06], [sx + 0.02, SB + 0.002, -1.97], [sx + 0.06, 0.002, z - 0.04]];
  for (let j = 1; j < 14; j++) pts.push([sx + 0.06 + j * (0.11 + (k % 2) * 0.02), 0.002, z + Math.sin(j * 1.7 + k) * 0.05]); return pts; });
export function crickAt(t) {
  const out = []; const tc = toNew(t);
  // 0: auf dem Sand vor dem Gecko
  { const c = leoAt(Math.min(t, T(61) - 0.06)); const h = leoHead(c); const show = t >= T(56) && t < T(61) - 0.02;
    out.push({ show, p: [h[0] + Math.sin(c.rot) * 0.05, GT.fy + floorH(t, h[0]) + 0.001 + (t < T(60) ? Math.max(0, Math.sin(tc * 7)) * 0.01 : 0), h[2] + Math.cos(c.rot) * 0.05], rot: c.rot + 2.2 }); }
  for (let k = 0; k < 5; k++) { const t0 = toNew(T(102)) + k * 0.16, u = tc - t0; const show = t >= T(101) && t < T(114);
    const q = hopPath(CPATH[k], Math.max(0, u), 0.24 + (k % 2) * 0.03); out.push({ show, p: q.p, rot: q.rot }); }
  return out;
}
// Pinzette: Gecko (T122–T128), Bartagame (T128–T133)
const DRAG = () => ({ x: BT.x1 - 0.35, z: (BT.z0 + BT.z1) / 2 - 0.05 });
export function twAt(t) {
  if (t >= T(122) - 0.1 && t < T(128)) { const c = leoAt(T(125)), h = leoHead(c); const tip = [h[0] + Math.sin(c.rot) * 0.05, h[1] + 0.005, h[2] + Math.cos(c.rot) * 0.05];
    const inn = R(t, T(122) - 0.1, T(124)), out = R(t, T(126) + 0.3, T(128));
    const p = [tip[0] + 0.02 * (1 - inn) + out * 0.03, tip[1] + 0.06 * (1 - inn) + out * 0.08, tip[2] + 0.28 * (1 - inn) + out * 0.25];
    return { p, rot: PI + 0.3, tilt: 1.0, crick: t < T(126) + 0.08 }; }
  if (t >= T(128) && t < T(133)) { const D = DRAG(), y0 = BT.cab + 0.004 + 0.114 + 0.026, inn = R(t, T(128), T(130)), out = R(t, T(131) + 0.3, T(133));
    const tip = [D.x - 0.2, y0 + 0.08, D.z + 0.08];
    return { p: [tip[0] + 0.03 * (1 - inn) + out * 0.03, tip[1] + 0.08 * (1 - inn) + out * 0.08, tip[2] + 0.3 * (1 - inn) + out * 0.3], rot: PI + 0.35, tilt: 0.85, crick: t < T(131) + 0.05 }; }
  return null;
}
export const dragHead = () => { const D = DRAG(); return [D.x - 0.15, BT.cab + 0.004 + 0.114 + 0.026 + 0.07, D.z + 0.04]; };

// ---------- Kornnatter (fertig, ruhig) ----------
const coilS = t => lineCoil(-2.2, TY + SOIL, -0.05, 2.6 + 0.15 * Math.sin(toNew(t) * 0.4), { r0: 0.12, r1: 0.04, turns: 2.6 });
export function snakeAt(t) { const tf = toNew(t);
  return { line: raise(coilS(t), 0.035, 0.12), look: 0.25 * Math.sin(tf * 0.8), lift: 0.12, tongue: 0.6, tf, show: 1, milk: 0, sniff: 0 }; }
export const snakeHead = s => { const p = s.line[0]; return [p[0] + TOFF.x, p[1] + 0.01, p[2] + TOFF.z]; };

// ---------- Ratten (fertig): dösen zusammen in der Hängematte, abends schlafen ----------
const RN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'chew', 'sad', 'sleep', 'curl', 'groom', 'climb', 'lie', 'headX', 'pitch', 'show'];
const HM0 = HAMK[0];
export const raAt = t => ({ x: HM0.x - 0.015, y: HM0.y + 0.02, z: HM0.z - 0.045, rot: PX + 0.4, curl: 1, sleep: t >= T(137) ? 1 : 0.7, headX: -0.2, tf: toNew(t), seed: 0.3, show: t < OUTRO_T ? 1 : 0, sniff: 0.3 });
export const rbAt = t => ({ x: HM0.x + 0.005, y: HM0.y + 0.02, z: HM0.z + 0.05, rot: PX - 0.4, curl: 1, sleep: t >= T(137) ? 1 : 0.7, headX: -0.2, tf: toNew(t) + 0.5, seed: 1.7, show: t < OUTRO_T ? 1 : 0, sniff: 0.3 });

// Igel (fertig): schläft im Igelhaus (Dach zu)
const IHX = (IH.x0 + IH.x1) / 2, IHZ = (IH.z0 + IH.z1) / 2;
export const igAnimAt = t => ({ x: IHX - 0.02, y: IG.fy + 0.053, z: IHZ, rot: -PI / 2 + 0.4, fat: 1, roll: 0.6, sleep: 1, sniff: 0, tf: toNew(t), seed: 0.3, scale: IGS, show: t < OUTRO_T ? 1 : 0, walk: 0, look: 0, up: 0, chew: 0, dig: 0, bristle: 0 });
// ---------- Wellensittiche (fertig: untere Stange, kraulen; abends schlafen) ----------
const PY0 = PERCH[0].y + PR;
const EVE = t => t >= T(137);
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
const RA = [LIE(0), LIE(T(137) - 0.01, { squint: 0.7 }), LIE(T(137), { tp: true, squint: 1 }), LIE(OUTRO_T, { squint: 1 })];
export const kanAt = t => animAt(RA, t, KN, KD, 0.4);
export function kanHead(c) { const f = 0.1 + (c.flat || 0) * 0.06; return [c.x + Math.sin(c.rot) * f, c.y + 0.15 - (c.flat || 0) * 0.07 + (c.alert || 0) * 0.02, c.z + Math.cos(c.rot) * f]; }
// ---------- Kanarienvogel: auf dem Ast, abends schläft er ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const CA = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(T(130), 1, 0.5, { look: -0.2 }), BRK(T(137), 1, 0.5, { tp: true, puff: 0.6, sleep: 1 }), BRK(OUTRO_T, 1, 0.5, { puff: 0.6, sleep: 1 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: Hängematte; jagt die Heimchen quer durchs Zimmer ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HMF = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
const FZ = -1.7;
const F = [HMF(0), HMF(T(107) - 0.01, { sleep: 0.6 }),
  K(T(107), -1.72, 0, FZ, { tp: true, rot: PX, run: 1, sniff: 1 }), K(T(110), -1.05, 0, FZ + 0.03, { rot: PX - 0.05, run: 1, sniff: 1 }), K(T(113) + 0.2, -0.22, 0, FZ - 0.02, { rot: PX + 0.05, run: 1, sniff: 1, lookUp: -0.2 }),
  K(T(114) - 0.01, -0.12, 0, FZ - 0.02, { rot: PX + 0.05, run: 0.6, sniff: 1 }),
  HMF(T(114), { tp: true }), HMF(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up * 1.2 - Math.max(0, -(c.lookUp || 0)) * 0.05, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'g'/'gh' Gecko (Körper/Kopf), 'fh' Frettchenkopf, 'cr' Heimchen-Mitte, 'dh' Bartagamen-Kopf, oder [x,y,z]
// pos ['FACE', d, h, ang] = vor dem Gesicht des Geckos
const FACE = (d, h, ang = 0) => ['FACE', d, h, ang];
const GTC = [GT.cx, 0.76, GT.cz], GTL = [GT.cx - 0.18, 0.66, GT.cz], SBC = [GT.cx, 0.62, GT.cz + 0.05];
const BXC = [BOXP.x, SB + 0.05, BOXP.z];
const MAIN = [
  // kalt, frisst nicht
  [MAIN_T, 'gh', FACE(0.5, 0.1, 0.12), 40], [T(18), 'g', [1.5, 0.34, 1.25], 40], [T(20), 'gh', FACE(0.42, 0.07, -0.12), 38], [T(23), [DISH.x - 0.08, 0.03, DISH.z], [1.62, 0.3, 1.8], 40], [T(26), 'gh', FACE(0.44, 0.09, 0.15), 38],
  // Terrarium kommt: leeres Sideboard, Gecko schaut hoch
  [T(30), 'gh', [-2.0, 0.22, -1.2], 54], [T(33), 'gh', [-1.42, 0.16, -1.58], 40], [T(35), 'gh', [-1.2, 0.26, -1.52], 56],
  // Bau
  [T(39), SBC, [-2.08, 0.98, -1.38], 54], [T(40) + 0.25, [GT.x0 + 0.1, 0.75, GT.cz], [-1.05, 0.95, -1.72], 50], [T(41) + 0.1, GTC, [-1.6, 1.4, -1.05], 54],
  [T(42) + 0.1, [GT.cx + 0.2, 0.72, GT.z1], [-1.0, 0.85, -1.62], 48], [T(44), GTC, [-2.0, 1.05, -1.6], 50],
  [T(45) + 0.1, GTL, [-1.5, 1.2, -1.55], 52], [T(47), [MAT.x0 + 0.15, GT.fy, GT.cz], [-1.62, 0.92, -1.72], 46], [T(48) + 0.2, [(MAT.x0 + MAT.x1) / 2, GT.fy + 0.05, GT.cz], [-1.48, 0.8, -2.02], 54], [T(50) + 0.1, GTC, [-1.25, 1.15, -1.5], 52],
  // „Wüstenhaus“
  [T(52), GTC, [-1.55, 1.42, -0.95], 54], [T(54), GTC, [-0.95, 1.12, -1.5], 50],
  // Sand
  [T(56), [GT.cx, GT.fy + 0.12, GT.cz], [-1.2, 0.98, -1.68], 52], [T(58) + 0.1, 'gh', [-1.35, 0.68, -2.02], 46], [T(60), 'gh', FACE(0.3, 0.08, 0.6), 42], [T(61) + 0.15, 'gh', FACE(0.28, 0.07, -0.5), 40],
  // Lehm + Steinplatten
  [T(63), [GT.cx, GT.fy, GT.cz], [-1.22, 0.93, -2.03], 58], [T(65), [GT.cx - 0.05, GT.fy + 0.02, GT.cz], [-1.3, 1.22, -1.55], 52], [T(67) + 0.2, [GT.cx, GT.fy, GT.cz - 0.03], [-1.96, 0.92, -2.03], 58], [T(69), [GT.cx + 0.05, GY, -2.15], [-1.28, 0.84, -2.03], 56],
  // Felsen
  [T(71), [GT.cx - 0.05, GY + 0.06, GT.cz], [-1.25, 0.92, -1.75], 50], [T(72) + 0.3, [RK0.x, GY + 0.08, RK0.z], [-1.65, 0.75, -2.02], 54], [T(73) + 0.3, 'gh', [-1.3, 0.72, -2.06], 50],
  // Häutung
  [T(75), 'gh', [-1.36, 0.7, -2.02], 46], [T(77), 'g', [-1.4, 0.7, -2.02], 46], [T(79), [-1.62, GY + 0.01, -2.1], [-1.42, 0.7, -2.03], 46], [T(81) + 0.1, 'g', [-1.98, 0.74, -2.02], 50], [T(83) + 0.1, [-1.66, GY + 0.01, -2.1], [-1.76, 0.64, -2.02], 44],
  // Höhle
  [T(86), 'g', [-1.22, 0.78, -2.03], 54], [T(88), [CAVE.x, GY + 0.04, CAVE.z], [-1.45, 0.76, -2.02], 54], [T(90), [CAVE.x, GY + 0.04, CAVE.z], [-1.3, 0.68, -2.02], 52], [T(92) + 0.1, [CAVE.x, GY + 0.06, CAVE.z], [-1.18, 0.75, -2.03], 50],
  // „Häutungshöhle“
  [T(95), GTC, [-1.25, 1.2, -1.4], 54], [T(97), [CAVE.x, GY + 0.04, CAVE.z + 0.04], [-1.34, 0.66, -2.03], 46],
  // Heimchen hüpfen aus der Dose
  [T(99), BXC, [-0.86, 0.82, -1.7], 44], [T(101) + 0.1, BXC, [-0.97, 0.76, -1.64], 34], [T(103), 'cr', [0.2, 0.28, -1.66], 48], [T(105), 'cr', [-0.3, 0.32, -1.58], 50],
  // Frettchen jagt sie
  [T(107), 'fh', [-0.55, 0.32, -1.55], 50], [T(109), 'cr', [-0.1, 0.22, -1.6], 48], [T(111), 'fh', [-1.15, 0.38, -1.55], 50], [T(112) + 0.1, 'cr', [0.45, 0.32, -1.62], 50],
  // Box mit Deckel
  [T(114), BXC, [-0.8, 0.84, -1.78], 44], [T(117), BXC, [-0.86, 0.78, -1.9], 42], [T(119) + 0.1, BXC, [-1.0, 0.82, -1.86], 42],
  // Pinzette
  [T(122), 'gh', [-1.17, 0.76, -2.28], 54], [T(124), 'gh', [-1.62, 0.7, -2.03], 44], [T(126) - 0.1, 'gh', [-1.2, 0.68, -2.2], 40],
  // Bartagame
  [T(128), 'dh', [0.75, 0.95, -1.55], 46], [T(130), 'dh', [0.5, 0.86, -1.62], 40], [T(131) + 0.15, 'dh', [0.82, 0.84, -1.65], 38],
  // „Futterstation“
  [T(133), [GT.cx + 0.25, 0.72, GT.cz], [-0.95, 1.32, -1.05], 52], [T(135), [GT.cx + 0.35, 0.68, GT.cz], [-1.0, 1.05, -1.5], 52],
  // Abend: alle schlafen, er wird wach
  [T(137), [0.2, 0.7, -0.4], [2.2, 1.85, 1.9], 52], [T(139), [HM0.x, HM0.y + 0.03, HM0.z], [-0.14, 0.68, -2.12], 42],
  [T(143), [CAVE.x, GY + 0.04, CAVE.z + 0.03], [-1.24, 0.76, -1.82], 40], [T(147), 'gh', [-1.36, 0.66, -2.02], 50],
];
export const SHOTS = [];
const TPS = [...L_, ...F].filter(k => k.tp && k.t > MAIN_T && k.t < OUTRO_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, T(137), OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'g' || f === 'gh') { const c = leoAt(t); return f === 'gh' ? leoHead(c) : [c.x, c.y + 0.02, c.z]; }
  if (f === 'fh') return headPos(ferAt(t));
  if (f === 'dh') return dragHead();
  if (f === 'cr') { const cs = crickAt(t).slice(1).filter(c => c.show); if (!cs.length) return [-0.8, 0.05, -1.75]; const m = [0, 1, 2].map(i => cs.reduce((a, c) => a + c.p[i], 0) / cs.length); return [m[0], Math.max(0.04, m[1]), m[2]]; }
  if (f === 'sh') return snakeHead(snakeAt(t));
  if (f === 'ch') return canHead(canAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inHG = p => inHGx(p) && p[1] > HG.cab && p[1] < HG.top;
const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < KG.fy + KG.wh;
// Kamera im Wüstenhaus: innen halten (Abstand zu Glas, Boden, Deckel)
function clampGT(q, t) { const m = 0.025, fh = GT.fy + floorH(t, q[0]); return [Math.min(GT.x1 - m, Math.max(GT.x0 + m, q[0])), Math.min(GT.top - 0.05, Math.max(fh + 0.035, q[1])), Math.min(GT.z1 - 0.03, Math.max(GI.z0 + 0.02, q[2]))]; }
const inBT = p => p[0] > BT.x0 + 0.02 && p[0] < BT.x1 - 0.02 && p[2] > BT.z0 + 0.02 && p[2] < BT.z1 && p[1] > BT.cab && p[1] < BT.cab + BT.h;
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, inS = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  const gt = gtAt(t), gtUp = gt.sides[1] > 0.5;
  if (s.pos0[0] === 'FACE') { const c = leoAt(s.t0 + 0.001), h = leoHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]]; }
  else { const off = s.k % 2 && !inGT(s.pos0) && !inSV(s.pos0) && !inKG(s.pos0) && !inBT(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  if (gtUp && inGT(base)) { base = clampGT(base, t); inS = true; }
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (inS ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (inS ? 0.4 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (inS ? 0.4 : 1) + side * d0[0] / Ld * sc * u];
  if (inS) pos = clampGT(pos, t);
  // außen bleibt außen (Wüstenhaus, Rattenturm, Sideboard)
  if (!inS && gt.base > 0.5 && pos[0] > GT.x0 - 0.03 && pos[0] < GT.x1 + 0.03 && pos[2] > GT.z0 - 0.03 && pos[2] < GT.z1 + 0.03 && pos[1] < GT.top + 0.05) pos[2] = GT.z1 + 0.03;
  if (pos[0] > RM.x0 - 0.03 && pos[0] < RM.x1 + 0.03 && pos[2] < RM.z1 + 0.03 && pos[1] < RM.cab + 0.03) pos[2] = RM.z1 + 0.03;
  if (pos[0] > RT.x0 - 0.04 && pos[0] < RT.x1 + 0.04 && pos[2] > RT.z0 - 0.04 && pos[2] < RT.z1 + 0.04 && pos[1] < RT.top + 0.06) pos[2] = RT.z1 + 0.04;
  if (pos[0] > FR.x - FR.w / 2 - 0.04 && pos[0] < FR.x + FR.w / 2 + 0.04 && pos[2] > FR.z - FR.d / 2 - 0.04 && pos[2] < FR.z + FR.d / 2 + 0.04) pos[1] = Math.max(pos[1], FR.h + 0.2);
  if (pos[0] > TB.x0 - 0.03 && pos[0] < TB.x1 + 0.03 && pos[2] > TB.z0 - 0.03 && pos[2] < TB.z1 + 0.03) pos[1] = Math.max(pos[1], 0.9);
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
  // Bewohner aus Folge 1–12: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.bolt = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T && t < T(137) ? s.tf : 0 };
  s.hut = 0; s.heat = 0;
  s.dusk = t >= T(137) ? 1 : 0;   // Abend (harter Schnitt bei „Am Abend“)
  s.night = 0; s.nightAll = 0;
  s.tb = { ...TB_FERTIG, lampOn: t >= T(137) ? 0 : 1 };
  s.hg = HG_FERTIG; s.ct = CT_FERTIG; s.mg = MG_FERTIG; s.ig = IG_FERTIG; s.sv = { ...SV_FERTIG, cloth: t >= T(137) ? 1 : 0 };
  s.pr = { scale: [SCALE.x, IG.fy, SCALE.z, 1], bowl: [IBOWL.x, IG.fy, IBOWL.z, 1], water: [WATER.x, IG.fy, WATER.z, 1], milk: null, grams: 600, press: 0, foodK: 1, leafT: -1, lid: 0, wormEat: 0, tf: s.tf };
  s.rt = RT_FERTIG; s.gt = gtAt(t);
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t); s.ham = hamAt(t); s.chin = chinAt(t);
  s.ga = gaAt(t); s.gb = gbAt(t); s.ig1 = igAnimAt(t); s.sa = saAt(t); s.sb = sbAt(t); s.ra = raAt(t); s.rb = rbAt(t); s.leo = leoAt(t);
  const dragSnap = UD(t, T(130) + 0.2, T(131), T(131) + 0.2, T(132));
  s.drag = { bob: 0.15 + 0.6 * UD(t, T(128), T(129), T(132), T(133)), lookUp: 0.25 * UD(t, T(128) + 0.3, T(129) + 0.3, T(131), T(131) + 0.3) - 0.15 * dragSnap, puff: 0.15 + 0.35 * dragSnap };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = -1;
  s.dish = DISH.show(t);
  // Effekte: Sandkörner beim Schnappen, Heimchen, Pinzette, Wärme
  const lh = leoHead(s.leo);
  s.gtfx = { tf: s.tf, crick: crickAt(t), tw: twAt(t), heatFx: t >= T(48) && t < T(56),
    grainT: t >= T(61) - 0.05 && t < T(63) ? toNew(t) - toNew(T(61) - 0.05) : -1, grainAt: [lh[0] + Math.sin(s.leo.rot) * 0.012, lh[1] - 0.008, lh[2] + Math.cos(s.leo.rot) * 0.012, GT.fy + floorH(t, lh[0]) + 0.002] };
  s.hearts = t >= T(127) && t < T(128) + 0.6 ? R(t, T(127), T(127) + 0.3) * 0.8 : 0;
  s.zzz = t >= T(139) && t < T(141) + 0.2 ? { p: [HM0.x, HM0.y + 0.08, HM0.z], k: 1 } : null;
  s.alarm = 0;
  s.xmark = t >= T(62) - 0.1 && t < T(63) ? { p: [lh[0], lh[1] + 0.02, lh[2]], k: R(t, T(62) - 0.1, T(62) + 0.15) } : null;
  s.shiver = s.leo.shiver || 0;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', PINK = '#ff9cc2', GOLD = '#ffc531', GREY = '#c9ced6', SANDC = '#f4dc9a', Fp = [540, 640];
  lab(T(17), T(21), { text: 'kalt', screen: Fp, color: BLUE, scale: 1.5 }); lab(T(21), T(24), { text: 'frisst nicht', screen: Fp, color: RED, scale: 1.15 }); lab(T(25), T(30), { text: 'ohne Wärme', sub: 'keine Verdauung', screen: Fp, color: ORA, scale: 1.1 });
  lab(T(40), T(42), { text: 'Glaswände', screen: Fp, color: BLUE, scale: 1.2 }); lab(T(43), T(45), { text: 'Schiebetüren', screen: Fp, color: BLUE, scale: 1.1 }); lab(T(47), T(52), { text: 'Wärmeplatte', sub: '32 °C', screen: Fp, color: ORA, scale: 1.15 });
  lab(T(57), T(61), { text: 'Sand', screen: Fp, color: GOLD, scale: 1.5 }); lab(T(61), T(63), { text: 'verschluckt!', screen: Fp, color: RED, scale: 1.15 });
  lab(T(68), T(71), { text: 'Lehm', sub: '+ Steinplatten', screen: Fp, color: '#e0a878', scale: 1.3 }); lab(T(72), T(75), { text: 'Felsen', sub: 'zum Klettern', screen: Fp, color: '#d8c2a0', scale: 1.3 });
  lab(T(77), T(82), { text: 'Häutung', screen: Fp, color: '#f2ead8', scale: 1.3 }); lab(T(82), T(86), { text: 'Haut bleibt hängen', screen: Fp, color: RED, scale: 1.0 });
  lab(T(91), T(95), { text: 'feucht', sub: 'mit Moos', screen: Fp, color: GRN, scale: 1.3 });
  lab(T(101), T(106), { text: 'Heimchen', screen: Fp, color: GOLD, scale: 1.3 }); lab(T(107), T(114), { text: 'Frettchen', sub: 'jagt sie', screen: Fp, color: ORA, scale: 1.25 });
  lab(T(119), T(122), { text: 'Box mit Deckel', screen: Fp, color: GRN, scale: 1.05 }); lab(T(123), T(128), { text: 'Pinzette', screen: Fp, color: GREY, scale: 1.25 }); lab(T(129), T(133), { text: 'Bartagame', sub: 'auch', screen: Fp, color: ORA, scale: 1.2 });
  lab(T(139), T(143), { text: 'alle schlafen', screen: Fp, color: '#e9eefc', scale: 1.2 }); lab(T(144), OUTRO_T, { text: 'er wird wach', screen: Fp, color: GOLD, scale: 1.15 });
  [[T(52), T(56), 'Wüstenhaus'], [T(95), T(99), 'Häutungshöhle'], [T(133), T(137), 'Futterstation']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 15 ? 0.8 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
