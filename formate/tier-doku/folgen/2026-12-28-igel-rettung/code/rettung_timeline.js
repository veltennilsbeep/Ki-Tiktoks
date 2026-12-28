// Tier-Doku Rettungs-Reihe #10 – Igel: Timeline (Keys in Roh-Zeit words.json, Bewegung in Schnitt-Zeit)
// Alles in Raum-Koordinaten des Tierheims. Alle Bewohner aus Folge 1–9 fertig (Meerschweinchen an der Gemüsebar, Chinchilla im Baumhaus, Hamster schläft).
// Neu: Fundigel (300 g → 600 g), Küchenwaage, Futterstelle (Katzenfutter + Rührei, keine Milch), Igel-Gehege im Mittelgang (igelgehege.js)
// mit glatten Wänden + Tür mit Riegel, Wühlkiste voller Laub mit Mehlwürmern, Igelhaus mit dicken Wänden + Gang. Nacht-Abschnitt (läuft nachts weit).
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
import { IG, WK, IH, GANG, IDOOR, BOWL, WATER, SCALE, IG_FERTIG, inIG } from './igelgehege.js';
import { igelHead } from './igel.js';
export const { toNew, toOld, U, R } = makeWarp(WRAW, WCUT);
const PI = Math.PI;
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
// ---------- Phasen ----------
const B0 = WCUT[9][1];                       // Knall genau auf „Igel“
export const C = { BOX: 0.0, BURST: B0, SW: [B0 + 0.4, B0 + 0.75], LIFT: [B0 + 0.72, B0 + 1.02], DROP: [B0 + 1.02, B0 + 1.28], MAIN: WCUT[15][1] };   // Schnitt-Zeit
export const MAIN_T = WRAW[15][1];           // „Doch der kleine Igel …“ (roh)
const OI = WRAW.findIndex(w => w[0].startsWith('Telefon')) - 1;
export const OUTRO_T = WRAW[OI][1];          // „Das Telefon klingelt erneut“
export const DURATION = WRAW[WRAW.length - 1][2] + 0.27;
export const NAME = 'IGEL';
const T = i => WRAW[i][1];
const TE = i => WRAW[i][2];
export const IGS = 0.85;                     // Igel-Skalierung (~0,21 m lang)
const FY = IG.fy;
const IN_Y = FY;                             // Einstreu-Oberkante im Igel-Gehege
const SC_Y = 0.038;                          // Wiegeplatte (Oberkante) über dem Waagen-Fuß
const WK_Y = FY + WK.fill - 0.012;           // im Laub der Wühlkiste
const NEST_Y = FY + 0.018 + 0.035;           // im Laubnest des Igelhauses
const IHX = (IH.x0 + IH.x1) / 2, IHZ = (IH.z0 + IH.z1) / 2, WKX = (WK.x0 + WK.x1) / 2, WKZ = (WK.z0 + WK.z1) / 2;

// ---------- Igel-Gehege: Bau-Fortschritt ----------
export function igAt(t) {
  if (t >= OUTRO_T) return IG_FERTIG;
  const r = (a, b) => R(t, a, b);
  return {
    floor: r(T(70) - 0.05, T(72) + 0.25),
    walls: [0, 1, 2, 3].map(k => r(T(73) + k * 0.12, T(75) + 0.15 + k * 0.12)),
    door: r(T(77) - 0.05, T(78) + 0.25), latch: r(T(79) - 0.1, T(80) + 0.35),
    wk: { base: r(T(96) - 0.05, T(97) + 0.1), walls: [0, 1, 2, 3].map(k => r(T(98) + k * 0.08, T(99) + 0.1 + k * 0.08)), leaves: r(T(100) - 0.05, T(101) + 0.25), worms: r(T(103) - 0.1, T(104) + 0.2) },
    house: { floor: r(T(129) - 0.05, T(130) + 0.15), walls: [0, 1, 2, 3].map(k => r(T(131) + k * 0.1, T(132) + 0.15 + k * 0.1)), roof: r(T(134) - 0.05, T(135) + 0.1),
      gang: [r(T(135) + 0.1, T(136) + 0.05), r(T(136), T(137) + 0.05), r(T(137), T(138) + 0.2)], leaves: r(T(144) + 0.1, T(145) + 0.25) },
  };
}
// Laub rieselt in die Wühlkiste (Schnitt-Zeit seit Start)
export const LEAF_T = t => t >= T(100) - 0.1 && t < T(105) ? toNew(t) - toNew(T(100) - 0.1) : -1;
// Dach des Igelhauses wird zum Hineinschauen angehoben (0 zu, 1 offen)
export const lidAt = t => t < T(139) - 0.01 ? 0 : t < T(147) ? 1 : t < T(159) - 0.01 ? 0 : t < OUTRO_T ? 1 : 0;   // Dach nur an Schnitten auf/zu (sonst füllt es beim Zuklappen das Bild)
// Requisiten: Küchenwaage, Futterschale, Wasser, Milch (Raum-Koordinaten + Sichtbarkeit 0..1)
const SC0 = [0.02, 0, -0.32], B1 = [-0.26, 0, -0.02], M1 = [-0.52, 0, 0.0];
export function propsAt(t) {
  const pin = (a, b) => R(t, a, b);
  const pre = t < T(61), inG = t >= T(81) || t >= OUTRO_T;
  const sc = pre ? [...SC0, pin(T(29) + 0.05, T(30) + 0.1)] : inG ? [SCALE.x, FY, SCALE.z, pin(T(81), T(81) + 0.3)] : null;
  const bowl = pre ? [...B1, pin(T(37), T(39) + 0.1)] : inG ? [BOWL.x, FY, BOWL.z, pin(T(81) + 0.08, T(81) + 0.38)] : null;
  const water = inG ? [WATER.x, FY, WATER.z, pin(T(81) + 0.16, T(81) + 0.46)] : null;
  const milk = t >= T(43) - 0.1 && t < T(49) ? [M1[0], 0, M1[2], Math.min(pin(T(43) - 0.1, T(43) + 0.2), 1 - pin(T(48) + 0.1, T(49) - 0.02))] : null;
  // Anzeige der Waage: zählt beim ersten Wiegen 0 → 300 g, nach drei Wochen 300 → 600 g
  let grams = 0, press = 0;
  if (t >= T(34) && t < T(61)) { grams = 300 * clamp01(U(t, T(34) + 0.1, T(36) + 0.15)); press = 1; }
  else if (t >= T(151) && t < OUTRO_T) { grams = 300 + 300 * smooth(U(t, T(154), T(158))); press = 1; }
  else if (t >= T(61)) grams = 0;
  return { scale: sc, bowl, water, milk, grams, press, foodK: 1 };
}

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
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu) + (b.arc || 0) * Math.sin(PI * su); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}

// ---------- Igel ----------
const GN = ['walk', 'sniff', 'look', 'up', 'roll', 'fat', 'chew', 'sleep', 'dig', 'bristle', 'show'];
const GD = { show: 1, sniff: 0.6 };
const PX = PI / 2;
const IA = [
  K(0, S0.x, 0, S0.z, { rot: 1.0 }),
  // zu leicht: sitzt klein da, schnuppert, schaut sich um
  K(T(15), S0.x, 0, S0.z, { tp: true, rot: 1.0, sniff: 1 }), K(T(19), S0.x, 0, S0.z, { rot: 0.8, sniff: 1, look: 0.3 }), K(T(23), S0.x, 0, S0.z, { rot: 0.9, sniff: 0.6, look: -0.3, up: 0.2 }), K(T(29) - 0.01, S0.x, 0, S0.z, { rot: 1.0, sniff: 1 }),
  // auf der Waage
  K(T(29), S0.x + 0.04, 0, S0.z + 0.02, { tp: true, rot: 1.3, sniff: 1, look: 0.2 }), K(T(34) - 0.01, S0.x + 0.04, 0, S0.z + 0.02, { rot: 1.4, sniff: 1, up: 0.25 }),
  K(T(34), SC0[0], SC_Y, SC0[2] + 0.005, { tp: true, rot: 0.5, sniff: 1, up: 0.1 }), K(T(37), SC0[0], SC_Y, SC0[2] + 0.005, { rot: 0.4, sniff: 1, look: 0.25 }),
  K(T(40) - 0.01, SC0[0], SC_Y, SC0[2] + 0.005, { rot: 0.9, sniff: 1, up: 0.25, look: 0.3 }),
  // frisst Katzenfutter + Rührei
  K(T(40), B1[0], 0, B1[2] - 0.19, { tp: true, rot: 0, chew: 1, sniff: 0.3 }), K(T(49) - 0.01, B1[0], 0, B1[2] - 0.19, { rot: 0.05, chew: 1, sniff: 0.3 }),
  // Frettchen kommt → rollt sich zur Stachelkugel
  K(T(49), B1[0], 0, B1[2] - 0.19, { tp: true, rot: 0.1, chew: 1, sniff: 0.3 }), K(T(54), B1[0], 0, B1[2] - 0.19, { rot: 0.5, chew: 0, sniff: 1, look: 0.4, up: 0.2 }),
  K(T(56), B1[0], 0, B1[2] - 0.19, { rot: 0.5, look: 0.2, bristle: 0.6 }), K(T(58), B1[0], 0, B1[2] - 0.19, { rot: 0.5, roll: 1, bristle: 1 }), K(T(61) - 0.01, B1[0], 0, B1[2] - 0.19, { rot: 0.5, roll: 1, bristle: 1 }),
  // wartet neben dem Bauplatz
  K(T(61), 0.67, 0, -0.3, { tp: true, rot: -PX + 0.2, roll: 0.6, bristle: 0.5 }), K(T(64), 0.67, 0, -0.3, { rot: -PX + 0.2, roll: 0, sniff: 1 }), K(T(81) - 0.01, 0.67, 0, -0.3, { rot: -PX + 0.1, sniff: 1, up: 0.2, look: 0.2 }),
  // „Igel-Gehege“: frisst an der neuen Futterstelle
  K(T(81), BOWL.x, IN_Y, BOWL.z + 0.18, { tp: true, rot: PI, chew: 1, sniff: 0.3 }), K(T(85) - 0.01, BOWL.x, IN_Y, BOWL.z + 0.18, { rot: PI - 0.05, chew: 1, sniff: 0.3 }),
  // nachts: läuft weit, sucht Futter
  K(T(85), 0.34, IN_Y, -0.04, { tp: true, rot: -PX, walk: 1, sniff: 1 }), K(T(89) - 0.01, 0.06, IN_Y, -0.06, { rot: -PX, walk: 1, sniff: 1 }),
  K(T(89), -0.04, IN_Y, -0.2, { tp: true, rot: -PX - 0.1, walk: 1, sniff: 1, dig: 0.4 }), K(T(95) - 0.01, -0.38, IN_Y, -0.24, { rot: -PX + 0.1, walk: 1, sniff: 1, dig: 0.5 }),
  // schaut beim Bau der Wühlkiste zu
  K(T(95), 0.02, IN_Y, -0.16, { tp: true, rot: -PX, sniff: 1, up: 0.2 }), K(T(105) - 0.01, 0.02, IN_Y, -0.16, { rot: -PX - 0.1, sniff: 1, up: 0.25, look: 0.2 }),
  // Bartagame-Schnitt: Igel steht schon in der Kiste
  K(T(105), WKX - 0.02, WK_Y, WKZ + 0.04, { tp: true, rot: -PX + 0.4, dig: 1, sniff: 1 }), K(T(109) - 0.01, WKX - 0.02, WK_Y, WKZ + 0.04, { rot: -PX + 0.2, dig: 1, sniff: 1 }),
  // „Wühlkiste“: wühlt, findet einen Mehlwurm, kaut
  K(T(109), WKX + 0.02, WK_Y, WKZ - 0.02, { tp: true, rot: -PX + 0.5, dig: 1, sniff: 1 }), K(T(111), WKX + 0.02, WK_Y, WKZ - 0.02, { rot: -PX + 0.3, dig: 0, chew: 1, up: 0.15 }), K(T(113) - 0.01, WKX + 0.02, WK_Y, WKZ - 0.02, { rot: -PX + 0.3, chew: 1, up: 0.1 }),
  // tagsüber: will schlafen, Kanarienvogel singt → schreckt hoch
  K(T(113), 0.03, IN_Y, -0.1, { tp: true, rot: 0.5, sleep: 1, roll: 0.45 }), K(T(124) - 0.01, 0.03, IN_Y, -0.1, { rot: 0.5, sleep: 1, roll: 0.45 }),
  K(T(124) + 0.15, 0.03, IN_Y, -0.1, { rot: 0.5, sleep: 0, roll: 0.15, bristle: 1, up: 0.3, look: 0.3 }), K(T(125), 0.03, IN_Y, -0.1, { rot: 0.4, roll: 0, bristle: 0.7, up: 0.3, look: -0.3 }),
  // schaut beim Hausbau zu (dreht sich zum Bauplatz)
  K(T(127), 0.03, IN_Y, -0.1, { rot: -PX + 0.25, sniff: 1, up: 0.15 }), K(T(139) - 0.01, 0.03, IN_Y, -0.1, { rot: -PX + 0.1, sniff: 1, up: 0.2, look: 0.25 }),
  // drinnen: dunkel, still, Laub → rollt sich ins Nest
  K(T(139), IHX - 0.02, NEST_Y, IHZ, { tp: true, rot: -PX + 0.6, sniff: 1, sleep: 0 }), K(T(143), IHX - 0.02, NEST_Y, IHZ, { rot: -PX + 0.4, sniff: 0.3, roll: 0.3, sleep: 1 }), K(T(147) - 0.01, IHX - 0.02, NEST_Y, IHZ, { rot: -PX + 0.4, roll: 0.45, sleep: 1 }),
  // „Igelhaus“: schaut aus dem Gang
  K(T(147), GANG.x1 - 0.105, FY + 0.018, GANG.zc, { tp: true, rot: PX, sniff: 1, look: 0.2 }), K(T(151) - 0.01, GANG.x1 - 0.105, FY + 0.018, GANG.zc, { rot: PX, sniff: 1, look: -0.2 }),
  // drei Wochen später: 600 g, rund
  K(T(151), SCALE.x, FY + SC_Y, SCALE.z + 0.005, { tp: true, rot: 0.25, fat: 1, sniff: 1 }), K(T(159) - 0.01, SCALE.x, FY + SC_Y, SCALE.z + 0.005, { rot: 0.35, fat: 1, sniff: 1, up: 0.2 }),
  // Winterschlaf im Laubnest
  K(T(159), IHX - 0.02, NEST_Y, IHZ, { tp: true, rot: -PX + 0.4, fat: 1, roll: 0.55, sleep: 1, sniff: 0 }), K(OUTRO_T, IHX - 0.02, NEST_Y, IHZ, { rot: -PX + 0.4, fat: 1, roll: 0.6, sleep: 1, sniff: 0 }),
];
export function igAnimAt(t) { const c = animAt(IA, t, GN, GD, 0.3); c.scale = IGS; c.show = t >= OUTRO_T ? 0 : 1; return c; }
export const iHead = c => igelHead(c);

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

// ---------- Kanarienvogel: singt morgens laut ----------
const CNK = ['sing', 'puff', 'look', 'head', 'hop', 'show', 'fly', 'sleep', 'peck', 'shake', 'tiltH', 'bump', 'pitch', 'close'];
const BRK = (t, k, u, o = {}) => { const p = brAt(k, u); return K(t, p[0], p[1], p[2], { rot: brYaw(k) + PI / 2, ...o }); };
const SING0 = T(119) - 0.1, SING1 = T(125) + 0.2;
const CA = [BRK(0, 1, 0.5, { look: 0.2 }), BRK(SING0, 1, 0.5, { look: 0.0 }), BRK(SING0 + 0.3, 1, 0.5, { sing: 1, puff: 0.4, look: -0.3 }), BRK(SING1 - 0.3, 1, 0.5, { sing: 1, puff: 0.4, look: 0.3 }), BRK(SING1, 1, 0.5, { sing: 0, look: 0.1 }), BRK(OUTRO_T, 1, 0.5, { look: -0.2, puff: 0.2 })];
export const canAt = t => animAt(CA, t, CNK, { show: 1 }, 0);
export function canHead(c) { return [c.x + Math.sin(c.rot) * 0.02, c.y + 0.1 + (c.fly || 0) * 0.03, c.z + Math.cos(c.rot) * 0.02]; }

// ---------- Frettchen: schläft in der Hängematte; kommt zum Futter des Igels ----------
const FN = ['walk', 'run', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'pitch', 'lie', 'dance', 'show', 'sit', 'groom'];
const FD = { show: 1, sniff: 0.4 };
const HM = (t, o = {}) => K(t, HAM.x - 0.02, HAM.y[0] + 0.004, HAM.z, { rot: 0.2, curl: 1, sleep: 1, ...o });
const F = [HM(0), HM(T(49) - 0.01),
  K(T(49), 0.78, 0, 0.02, { tp: true, rot: -PX, walk: 1, sniff: 1 }), K(T(53), 0.12, 0, -0.01, { rot: -PX, walk: 1, sniff: 1 }),
  K(T(54), 0.1, 0, -0.01, { rot: -PX - 0.15, sniff: 1, headX: 0.25 }), K(T(56), 0.1, 0, -0.02, { rot: -PX - 0.35, sniff: 1, headX: 0.3, look: -0.2 }),
  K(T(58), 0.16, 0, 0.0, { rot: -PX - 0.25, sniff: 0.4, rear: 0.35, look: 0.2 }), K(T(61) - 0.01, 0.18, 0, 0.0, { rot: -PX - 0.2, sniff: 0.6, sit: 0.6, look: -0.2 }),
  HM(T(61), { tp: true }), HM(OUTRO_T - 0.01), HIDEK(OUTRO_T, { tp: true })];
export const ferAt = t => animAt(F, t, FN, FD, 0);
export function headPos(c) { const f = 0.2 * (1 - (c.rear || 0) * 0.6), up = (c.rear || 0) * 0.17; return [c.x + Math.sin(c.rot) * f * 1.2, c.y + 0.08 + up * 1.2, c.z + Math.cos(c.rot) * f * 1.2]; }
const G1 = [K(0, -0.25, 0, 0.05, { rot: 0.4, sniff: 1 }), K(OUTRO_T, 0.0, 0, 0.1, { rot: 0.25, groom: 1, rear: 0.8 })];
const G2 = [K(0, 0.25, 0, -0.05, { rot: -0.6, sniff: 1 }), K(OUTRO_T, 0.14, 0, 0.1, { rot: -0.25, chew: 1 })];
export const g1At = t => animAt(G1, t, FN, FD, 0.5), g2At = t => animAt(G2, t, FN, FD, 2.1);

// ---------- Kamera ----------
// [t, ziel, pos, fov]; Ziel: 'i'/'ih' Igel (Körper/Kopf), 'fh' Frettchenkopf, 'pp' Mitte Frettchenkopf/Igelkopf, 'ch' Kanarienvogel, 'dh' Bartagame, 'disp' Waagen-Anzeige, oder [x,y,z]
// pos ['FACE', d, h, ang] = vor dem Gesicht des Igels
const FACE = (d, h, ang = 0) => ['FACE', d * 1.3, h, ang];
const IGC = [IG.cx, FY + 0.06, IG.cz], WKC = [WKX, FY + 0.08, WKZ], IHC = [IHX + 0.08, FY + 0.12, IHZ], LONG = [1.2, 1.6, 0.2];
const MAIN = [
  // zu leicht
  [MAIN_T, 'i', [0.28, 0.5, 0.2], 48], [T(18), 'ih', FACE(0.4, 0.03, 0.3), 40], [T(21), 'ih', FACE(0.34, 0.05, -0.45), 38], [T(25), 'i', [-0.12, 1.05, 0.32], 50],
  // Waage + Futter
  [T(29), [-0.15, 0.05, -0.3], [0.35, 0.55, 0.12], 46], [T(34), [0.0, 0.07, -0.3], [0.45, 0.65, 0.15], 44], [T(40), 'ih', [0.1, 0.3, 0.12], 40], [T(42), [B1[0], 0.03, B1[2]], [-0.05, 0.36, 0.14], 40],
  [T(43), [M1[0], 0.12, M1[2] - 0.03], [-0.38, 0.45, 0.15], 44], [T(46), 'ih', [-0.12, 0.32, 0.12], 40],
  // Frettchen
  [T(49), 'fh', [1.25, 0.85, 0.17], 42], [T(51), 'fh', [1.2, 0.8, 0.17], 40], [T(53), 'pp', [0.05, 0.6, 0.16], 46],
  [T(56), 'ih', [-0.05, 0.3, 0.15], 40], [T(58), 'ih', [-0.5, 0.35, 0.1], 40], [T(59) + 0.1, 'pp', [0.3, 0.7, 0.16], 48],
  // Gehege-Bau
  [T(61), 'i', [0.72, 0.42, 0.28], 44], [T(64), IGC, LONG, 50], [T(67), 'ih', [0.15, 0.3, -0.35], 40],
  [T(70), IGC, LONG, 52], [T(72), [-0.4, FY, -0.26], [-0.15, 0.8, 0.16], 48], [T(73), IGC, [-2.28, 1.15, -0.2], 48],
  [T(75), [-0.2, 0.25, -0.1], [0.75, 0.6, 0.15], 46], [T(76) + 0.1, [0.29, 0.22, IG.z1], [0.06, 0.5, -0.56], 50],
  [T(81), IGC, LONG, 50],
  // Nacht: läuft weit, sucht Futter
  [T(85), IGC, LONG, 50], [T(89), 'ih', FACE(0.4, 0.06, 0.4), 40], [T(92), 'i', [-0.22, 0.78, 0.32], 46],
  // Wühlkiste
  [T(95), WKC, [0.1, 1.3, 0.18], 50], [T(98), WKC, [-0.95, 0.72, 0.36], 48], [T(100), WKC, [-0.58, 1.0, 0.3], 50], [T(103), [WKX, FY + 0.1, WKZ], [-0.42, 0.4, 0.04], 42],
  [T(105), 'dh', [0.72, 1.02, -1.52], 40], [T(109), 'ih', [-0.3, 0.6, -0.02], 44], [T(111), 'ih', FACE(0.34, 0.1, 0.5), 40],
  // tagsüber: Kanarienvogel singt
  [T(113), 'ih', [0.32, 0.42, 0.08], 44], [T(117), 'i', [0.35, 0.95, 0.17], 46], [T(120), 'ch', [1.28, 1.25, 2.44], 52], [T(122) + 0.1, 'ch', [0.15, 1.15, 1.96], 50], [T(124), 'ih', FACE(0.36, 0.05, -0.4), 40],
  // Igelhaus
  [T(125), IHC, [-0.5, 0.85, 0.17], 48], [T(129), IHC, [-0.75, 0.95, 0.17], 46], [T(132), [IH.x1, FY + 0.12, IH.z1], [-0.85, 0.62, 0.05], 44], [T(136), [GANG.x1, FY + 0.1, GANG.zc], [-0.6, 0.4, 0.04], 42],
  [T(139), IHC, [-1.15, 0.98, 0.05], 50], [T(142), 'ih', [-1.3, 0.72, -0.1], 42], [T(145), IHC, [-1.05, 0.88, 0.02], 46],
  [T(147), [GANG.x1 - 0.05, FY + 0.1, GANG.zc], [-0.35, 0.42, -0.15], 44],
  // drei Wochen später
  [T(151), 'ih', [0.42, 0.75, 0.05], 44], [T(154), 'disp', [0.44, 0.4, 0.07], 36], [T(157), 'ih', [0.5, 0.6, 0.15], 40],
  // Winterschlaf
  [T(159), IHC, [-1.15, 0.92, 0.0], 48], [T(162), 'ih', [-1.25, 0.62, -0.16], 40], [T(164), 'ih', [-1.18, 0.8, -0.1], 40],
];
export const SHOTS = [];
const TPS = [...IA, ...F].filter(k => k.tp && k.t > MAIN_T && k.t < OUTRO_T).map(k => k.t);
export const HARD = [...new Set([MAIN_T, ...TPS, OUTRO_T])].filter(h => h >= MAIN_T && h <= OUTRO_T).sort((a, b) => a - b);
MAIN.sort((a, b) => a[0] - b[0]);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
const PLAN = planShots(MAIN.map(m => [m[0] - MAIN_T, ...m.slice(1)]), HARD.map(h => h - MAIN_T).filter(h => h > 0), OUTRO_T - MAIN_T, x => toNew(x + MAIN_T) - toNew(MAIN_T), (x, lo, hi) => toOldT(x + toNew(MAIN_T)) - MAIN_T);
PLAN.forEach(p => { p.t0 += MAIN_T; p.t1 += MAIN_T; });
PLAN[0].t0 = MAIN_T;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { const mid = toNew(p.t0) + 0.45 * (toNew(p.t1) - toNew(p.t0)); for (let m = 0; m < MAIN.length; m++) { const x = toNew(MAIN[m][0]); if (x > toNew(p.t0) + 1e-3 && x <= mid && m > p.mi) { p.mi = m; p.k = 0; } } });
const DISP = (t) => { const p = propsAt(t), s = p.scale || [SCALE.x, FY, SCALE.z]; return [s[0], s[1] + 0.02, s[2] + 0.1]; };
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  if (f === 'i' || f === 'ih') { const c = igAnimAt(t); return f === 'ih' ? iHead(c) : [c.x, c.y + 0.07 * IGS, c.z]; }
  if (f === 'fh') return headPos(ferAt(t));
  if (f === 'pp') { const a = iHead(igAnimAt(t)), b = headPos(ferAt(t)); return a.map((q, i) => (q + b[i]) / 2); }
  if (f === 'ch') return canHead(canAt(t));
  if (f === 'dh') return [BT.x1 - 0.3, BT.cab + 0.2, (BT.z0 + BT.z1) / 2 - 0.05];
  if (f === 'disp') return DISP(t);
  if (f === 'sh') return snakeHead(snakeAt(t));
  return [0, 0, 0];
}
for (const p of PLAN) { const [, focus, pos0, fov] = MAIN[p.mi]; SHOTS.push({ t0: p.t0, t1: p.t1, focus, pos0, fov, k: p.k, mi: p.mi }); }
export const inVol = p => p[0] > V.x0 && p[0] < V.x1 && p[2] > V.z0 && p[2] < V.z1 && p[1] > V.y0 && p[1] < V.y1;
export const inHG = p => inHGx(p) && p[1] > HG.cab && p[1] < HG.top;
const inKG = p => p[0] > KG.x0 && p[0] < KG.x1 && p[2] > KG.z0 && p[2] < KG.z1 && p[1] < KG.fy + KG.wh;
// Kamera im Igel-Gehege (unterhalb der Wandoberkante): innen halten, nicht in Wühlkiste, Haus oder Gang
function clampIG(q, t) {
  const g = igAt(t), top = IG.fy + IG.wh + 0.03;
  if (g.walls[0] < 0.5 || q[1] > top) return q;
  const m = IG.t + 0.03; q = [Math.min(IG.x1 - m, Math.max(IG.x0 + m, q[0])), Math.max(IG.fy + 0.06, q[1]), Math.min(IG.z1 - m, Math.max(IG.z0 + m, q[2]))];
  if (g.wk.walls[0] > 0.5 && q[0] > WK.x0 - 0.03 && q[0] < WK.x1 + 0.03 && q[2] > WK.z0 - 0.03 && q[2] < WK.z1 + 0.03 && q[1] < FY + WK.h + 0.12) q[1] = FY + WK.h + 0.12;
  if (g.house.walls[0] > 0.5 && q[0] < GANG.x1 + 0.03 && q[2] > IH.z0 - 0.03 && q[2] < IH.z1 + 0.03 && q[1] < FY + IH.h + 0.1) q[2] = IH.z1 + 0.03;
  return q;
}
export function camAt(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1)); const ft = focusPos(s.focus, t);
  let base, inI = false;
  const f0 = focusPos(s.focus, s.t0 + 0.001);
  if (s.pos0[0] === 'FACE') { const c = igAnimAt(s.t0 + 0.001), h = iHead(c), sd = s.k % 2 ? -1 : 1, a = c.rot + s.pos0[3] * (s.k % 2 ? -1 : 1) + 0.25 * sd * (s.k > 1 ? 1 : 0);
    base = [h[0] + Math.sin(a) * s.pos0[1], h[1] + s.pos0[2], h[2] + Math.cos(a) * s.pos0[1]];
    if (inIG(h) && igAt(t).walls[0] > 0.5) { base = clampIG(base, t); inI = true; } }
  else { const off = s.k % 2 && !inVol(s.pos0) && !inIG(s.pos0) && !inKG(s.pos0) ? 0.12 : 0; base = s.pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  if (inIG(base) && base[1] < IG.fy + IG.wh + 0.03 && igAt(t).walls[0] > 0.5) inI = true;
  const inV = inVol(base);
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], Ld = Math.hypot(...d0) || 1, tight = inV || inI, sc = Math.min(1, dist / 3) * 0.12 * (tight ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u * (tight ? 0.4 : 1) - side * d0[1] / Ld * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u * (tight ? 0.4 : 1) + side * d0[0] / Ld * sc * u];
  if (inI) pos = clampIG(pos, t);
  // außen bleibt außen: nie im Turm, im Aquarium, in den Glasgehegen, im Meerschweinchen-/Kaninchen-Gehege unter der Wandoberkante
  if (pos[0] < CT.x1 + 0.04 && pos[2] > CT.z0 - 0.04 && pos[2] < CT.z1 + 0.04 && pos[1] < CT.top + 0.06) pos[0] = CT.x1 + 0.04;
  if (pos[0] < AQ.x1 + 0.04 && pos[2] > AQ.z0 - 0.04 && pos[2] < AQ.z1 + 0.04 && pos[1] < AQ.stand + AQ.h + 0.05) pos[0] = AQ.x1 + 0.04;
  if (pos[0] > DG.x0 - 0.04 && pos[0] < DG.x1 + 0.04 && pos[2] > DG.z0 - 0.04 && pos[2] < DG.z1 + 0.04 && pos[1] < DG.cab + DG.h + 0.05) pos[0] = DG.x0 - 0.04;
  if (pos[0] > HG.x0 - 0.03 && pos[2] > HG.z0 - 0.03 && pos[1] < HG.top + 0.05 && pos[1] > 0.02) pos[0] = Math.min(pos[0], HG.x0 - 0.03);
  if (inMG(pos) && pos[1] < MG.fy + MG.wh + 0.06) pos[1] = MG.fy + MG.wh + 0.06;
  if (inKG(pos)) pos[1] = KG.fy + KG.wh + 0.03;
  pos[2] = Math.min(pos[2], 2.52); pos[1] = Math.max(0.06, pos[1]);
  return { pos, target: ft, fov: s.fov, dist, inV, inC: inI };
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
  // Bewohner aus Folge 1–9: alles fertig
  s.brackets = [1, 1]; s.shelf = 1; s.rmY = RM.up + 0.037; s.rmLid = 1; s.lock = 1; s.aqLid = 1;
  s.tiles = 1; s.posts = 1; s.fence = [1, 1, 1, 1, 1]; s.door = 1; s.tubes = [1, 1, 1, 1, 1, 1]; s.plat = 1;
  s.bowlMat = 1; s.bowls = [1, 1]; s.meat = [1, 1, 1, 1, 1]; s.water = 1; s.hams = [1, 1]; s.pit = 1; s.pitW = [1, 1, 1, 1]; s.balls = 999; s.ballT0 = -10;
  s.dg = { ...DG_FERTIG, spin: t < OUTRO_T ? s.tf : 0 };
  s.hut = 0; s.heat = 0;
  s.dusk = t >= T(85) && t < T(113) ? 1 : 0;     // Nacht-Abschnitt („läuft nachts weit“)
  s.night = s.dusk * 0.5; s.nightAll = 1;
  s.tb = { ...TB_FERTIG, lampOn: 1 };
  s.hg = HG_FERTIG; s.ct = CT_FERTIG; s.mg = MG_FERTIG; s.ig = igAt(t);
  s.pr = { ...propsAt(t), leafT: LEAF_T(t), lid: lidAt(t), wormEat: t >= T(111) && t < T(113) ? 1 : 0, tf: s.tf };
  // Tiere
  s.f = ferAt(t); s.g1 = g1At(t); s.g2 = g2At(t); s.sn = snakeAt(t); s.can = canAt(t); s.kan = kanAt(t); s.deg = degAt(t); s.turt = turtAt(t); s.ham = hamAt(t); s.chin = chinAt(t);
  s.ga = gaAt(t); s.gb = gbAt(t); s.ig1 = igAnimAt(t);
  s.drag = { bob: t >= T(105) && t < T(109) ? 0.6 : 0.15, lookUp: t >= T(105) && t < T(109) ? 0.4 : 0, puff: 0.15 };
  s.axo = { look: 0, up: 0 };
  if (t >= MAIN_T && t < OUTRO_T) s.cam = camAt(t);
  s.notes = t >= SING0 + 0.2 && t < SING1 ? toNew(t) - toNew(SING0) : -1;
  // rotes X über der Milch, Zzz über dem schlafenden Igel
  s.xmark = t >= T(43) && t < T(49) ? { p: [M1[0], 0.07, M1[2]], k: UD(t, T(43) + 0.1, T(43) + 0.3, T(48) + 0.1, T(48) + 0.4) } : null;
  s.zzz = (t >= T(113) && t < T(124)) || (t >= T(143) && t < T(147)) || (t >= T(160) && t < OUTRO_T) ? { p: iHead(s.ig1), k: 1 } : null;
  s.alarm = t >= T(124) && t < T(125) + 0.2 ? UD(t, T(124), T(124) + 0.1, T(125), T(125) + 0.2) : 0;
  // Labels
  const Lb = []; const lab = (a2, b2, o) => { const k = UD(t, a2, a2 + 0.2, b2 - 0.2, b2); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a2)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', Fp = [540, 640];
  lab(T(21), T(25), { text: '300 g', screen: Fp, color: '#ffc531', scale: 1.5 }); lab(T(25), T(29), { text: 'zu leicht', sub: 'für den Winter', screen: Fp, color: RED, scale: 1.3 });
  lab(T(32), T(36) + 0.1, { text: 'jeden Morgen', screen: Fp, color: BLUE, scale: 1.2 });
  lab(T(40), T(41) + 0.1, { text: 'Katzenfutter', screen: Fp, color: ORA, scale: 1.15 }); lab(T(41) + 0.1, T(43), { text: 'Rührei', screen: Fp, color: '#ffe27a', scale: 1.3 });
  lab(T(43), T(46), { text: 'keine Milch', screen: Fp, color: RED, scale: 1.25 }); lab(T(46), T(49), { text: 'Bauchweh', screen: Fp, color: RED, scale: 1.3 });
  lab(T(51), T(55), { text: 'Frettchen', screen: Fp, color: ORA, scale: 1.3 }); lab(T(58), T(61), { text: 'Stachelkugel', screen: Fp, color: '#ffc531', scale: 1.2 });
  lab(T(67), T(70), { text: 'glatte Wände', screen: Fp, color: '#e9eef5', scale: 1.2 });
  lab(T(71), T(73), { text: 'Boden', screen: Fp, color: '#f4e6c4', scale: 1.3 }); lab(T(74), T(76), { text: 'Wände', screen: Fp, color: '#e9eef5', scale: 1.3 });
  lab(T(77), T(79), { text: 'Tür', screen: Fp, color: '#f4e6c4', scale: 1.3 }); lab(T(79), T(81), { text: 'Riegel', screen: Fp, color: '#c9ced6', scale: 1.3 });
  lab(T(88), T(92), { text: 'nachtaktiv', screen: Fp, color: BLUE, scale: 1.3 }); lab(T(92), T(95), { text: 'sucht Futter', screen: Fp, color: ORA, scale: 1.2 });
  lab(T(100), T(102), { text: 'Laub', screen: Fp, color: ORA, scale: 1.3 }); lab(T(103), T(105), { text: 'Mehlwürmer', screen: Fp, color: '#ffe27a', scale: 1.2 });
  lab(T(106), T(109), { text: 'wie die Bartagame', screen: Fp, color: ORA, scale: 1.0 });
  lab(T(114), T(119), { text: 'tagsüber schlafen', screen: Fp, color: BLUE, scale: 1.05 }); lab(T(121), T(125), { text: 'Kanarienvogel', sub: 'singt laut', screen: Fp, color: ORA, scale: 1.15 });
  lab(T(131), T(135), { text: 'dicke Wände', screen: Fp, color: '#f4e6c4', scale: 1.25 }); lab(T(136), T(139), { text: 'Gang', sub: 'als Eingang', screen: Fp, color: GRN, scale: 1.3 });
  lab(T(142), T(145), { text: 'dunkel + still', screen: Fp, color: BLUE, scale: 1.2 }); lab(T(145), T(147), { text: 'voller Laub', screen: Fp, color: ORA, scale: 1.2 });
  lab(T(151), T(154), { text: '3 Wochen später', screen: Fp, color: '#ffffff', scale: 1.1 }); lab(T(157), T(159), { text: '600 g', screen: Fp, color: GRN, scale: 1.6 });
  lab(T(162), OUTRO_T, { text: 'Winterschlaf', screen: Fp, color: BLUE, scale: 1.3 });
  [[T(81), T(85), 'Igel-Gehege'], [T(109), T(113), 'Wühlkiste'], [T(147), T(151), 'Igelhaus']]
    .forEach(([a2, b2, n]) => lab(a2, b2, { text: n, screen: [540, 430], scale: n.length > 18 ? 0.72 : n.length > 12 ? 0.9 : 1.15 }));
  s.labels = Lb;
  const [w, wt] = words ? wordAt(t, words) : ['', 0]; s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
