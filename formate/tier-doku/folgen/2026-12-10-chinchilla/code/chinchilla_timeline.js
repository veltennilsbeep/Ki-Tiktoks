// Tier-Doku #12 – Chinchilla: Timeline (Zeiten = Roh-Voice-over words.json; alle Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 99.985;                 // „Folg mir …“
export const DURATION = 101.749 + 0.27;      // Video endet ~0,27 s nach „Bewohner!“
export const NIGHT_T = 82.477;               // „Erst abends …“
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
// Layout (muss zu chinchilla.js passen)
const FY = 0.3, FYG = FY + 0.035;
const BOX = { x: -0.4, z: -2.3 }, BOWLW = { x: -1.05, z: -2.0 }, SAND = { x: -0.15, z: -1.55 };
const G = { x0: 1.75, x1: 2.9, z0: 0.8, z1: 3.2, h: 2.25 };
const E = [{ z0: 0.85, z1: 1.55, y: 0.5 }, { z0: 1.25, z1: 1.95, y: 1.1 }, { z0: 2.45, z1: 3.15, y: 1.1 }, { z0: 0.85, z1: 1.5, y: 1.65 }];
const BOX2 = { x: 1.15, z: 2.0 };
const PARC = { ramp: { x: 0.55, z0: 0.9, z1: 1.4 }, box1: { z: 1.62 }, tube: { z0: 1.95, z1: 2.65 }, box2: { z: 2.95 }, top: 0.302 };
export const FURN_OUT = [[32.88, 'kist'], [33.0, 'rug'], [33.12, 'arm'], [33.26, 'shelf'], [33.42, 'chair'], [33.58, 'desk']];

// ---------------- Chinchillas ----------------
const K = (t, x, z, o = {}) => ({ t, x, z, ...o });
const yE = k => FY + E[k].y + 0.025;
const A0 = [
  // Einzug: im Karton, Klappen auf, schaut raus, springt raus
  K(0, BOX.x, BOX.z, { y: FY + 0.016, rot: -PI / 2, earsDown: 0.3 }), K(0.8, BOX.x, BOX.z, { y: FY + 0.016, rot: -PI / 2, sitUp: 1, look: 0.3 }), K(1.25, BOX.x, BOX.z, { y: FY + 0.016, rot: -PI / 2, sitUp: 1, look: -0.2 }),
  K(1.8, BOX.x - 0.42, BOX.z, { y: FY, rot: -PI / 2, jump: 0.3, air: 1 }), K(1.9, BOX.x - 0.44, BOX.z, { y: FY, rot: -PI / 2 + 0.3 }),
  K(3.5, BOX.x - 0.44, BOX.z, { y: FY, rot: -PI / 4 - 0.2, look: 0.2 }), K(4.6, BOX.x - 0.44, BOX.z, { y: FY, rot: -PI / 4 - 0.2, sniff: 1, look: -0.1 }),
  K(5.6, BOX.x - 0.44, BOX.z, { y: FY, rot: -PI / 4 - 0.2, earsDown: 1, look: 0.4 }), K(7.4, BOX.x - 0.44, BOX.z, { y: FY, rot: -PI / 4 - 0.2, earsDown: 1, look: 0.5 }),
  // Fell-Nahaufnahme (gleicher Platz), krank: Ohren runter
  K(11.5, BOX.x - 0.44, BOX.z, { y: FY, rot: -PI / 4 - 0.2, earsDown: 1, look: 0.1 }),
  // schaut zum Sandbad
  K(11.91, -0.55, -1.75, { tp: true, y: FY, rot: 1.25, sitUp: 0.6, look: 0.1 }), K(16.9, -0.55, -1.75, { y: FY, rot: 1.25, sitUp: 0.6, look: -0.2 }),
  // wälzt sich im Sand
  K(17.12, SAND.x, SAND.z, { tp: true, y: FY + 0.11, rot: 0.6, roll: 1, lie: 0.6 }), K(20.6, SAND.x, SAND.z, { y: FY + 0.11, rot: 1.4, roll: 1, lie: 0.6 }),
  K(20.66, SAND.x, SAND.z, { tp: true, y: FY + 0.11, rot: 0.9, sitUp: 1, look: 0.2 }), K(22.0, SAND.x, SAND.z, { y: FY + 0.11, rot: 0.9, sitUp: 1, look: -0.2 }),
  // Poster Anden: sitzt davor
  K(22.06, -2.35, -1.25, { tp: true, y: FY, rot: -PI / 2 - 0.25, sitUp: 1, look: 0.2 }), K(25.2, -2.35, -1.25, { y: FY, rot: -PI / 2 - 0.25, sitUp: 1, look: -0.2 }),
  // Thermometer – Chinchilla unten davor
  K(25.23, -0.35, -0.35, { tp: true, y: FY, rot: PI + 0.2, sitUp: 1, look: 0.1 }), K(27.6, -0.35, -0.35, { y: FY, rot: PI + 0.2, sitUp: 1, look: -0.1 }),
  // in der Sonne: liegt platt
  K(28.2, 1.45, -3.75, { tp: true, y: FY, rot: 2.6, lie: 1, earsDown: 1 }), K(31.27, 1.45, -3.75, { y: FY, rot: 2.6, lie: 1, earsDown: 1 }),
  // Nordzimmer: sitzt an der Tür und schaut beim Ausräumen zu
  K(31.266, -0.2, 1.3, { tp: true, y: FY, rot: PI / 2 - 0.2, sitUp: 0.7, look: 0.2 }), K(37.0, -0.2, 1.3, { y: FY, rot: PI / 2 - 0.2, sitUp: 0.7, look: -0.2 }),
  // liegt auf dem Granit (kühl)
  K(37.024, 2.25, 2.1, { tp: true, y: FYG, rot: -2.2, lie: 1 }), K(38.69, 2.25, 2.1, { y: FYG, rot: -2.2, lie: 1, look: 0.2 }),
  // Sofa: Boden -> Sitz -> Lehne
  K(38.696, 1.75, -1.6, { tp: true, y: FY, rot: PI / 2, look: 0.1 }), K(39.5, 1.75, -1.6, { y: FY, rot: PI / 2 }),
  K(39.95, 2.42, -1.6, { y: FY + 0.42, rot: PI / 2, jump: 0.3, air: 1 }), K(40.15, 2.44, -1.6, { y: FY + 0.42, rot: PI / 2 }),
  K(40.6, 2.86, -1.6, { y: FY + 0.86, rot: PI / 2, jump: 0.3, air: 1 }), K(41.3, 2.86, -1.6, { y: FY + 0.86, rot: -PI / 2 + 0.3, sitUp: 0.6 }),
  // im kleinen Käfig
  K(41.366, 1.02, 2.2, { tp: true, y: FY + 0.084, rot: 1.3, earsDown: 1, lie: 0.4 }), K(43.9, 1.02, 2.2, { y: FY + 0.084, rot: 1.5, earsDown: 1, lie: 0.4 }),
  // sieht dem Gehege-Bau zu (Boden vor dem Gehege)
  K(43.92, 0.85, 3.7, { tp: true, y: FY, rot: 2.1, sitUp: 0.5, look: 0.1 }), K(54.66, 0.85, 3.7, { y: FY, rot: 2.1, sitUp: 0.5, look: -0.2 }),
  // springt die Etagen hoch
  K(54.671, 2.0, 1.15, { tp: true, y: FYG, rot: PI / 2 }), K(54.9, 2.0, 1.15, { y: FYG, rot: PI / 2 }),
  K(55.25, 2.5, 1.2, { y: yE(0), rot: 0.4, jump: 0.25, air: 1 }), K(55.35, 2.5, 1.2, { y: yE(0), rot: 0.5 }),
  K(55.75, 2.55, 1.62, { y: yE(1), rot: 0.2, jump: 0.3, air: 1 }), K(56.02, 2.55, 1.62, { y: yE(1), rot: -0.4, sitUp: 0.6 }),
  // allein in der Ecke
  K(56.029, 1.98, 0.98, { tp: true, y: FYG, rot: 0.7, earsDown: 1, lie: 0.5, look: 0.3 }), K(62.44, 1.98, 0.98, { y: FYG, rot: 0.7, earsDown: 1, lie: 0.5, look: -0.1 }),
  // Trenngitter: schnuppert
  K(62.449, 2.45, 2.02, { tp: true, y: FYG, rot: 0, look: 0.1 }), K(63.7, 2.45, 2.02, { y: FYG, rot: 0, sniff: 0.6 }), K(65.5, 2.45, 2.04, { y: FYG, rot: 0, sniff: 1 }),
  // ein paar Tage später: zusammen
  K(65.839, 2.45, 1.95, { tp: true, y: FYG, rot: 0.3, look: 0.2 }), K(67.4, 2.45, 1.95, { y: FYG, rot: 0.3 }), K(67.9, 2.45, 2.08, { y: FYG, rot: 0.1, walk: 0.6 }),
  // Zähne: Nahaufnahme, kaut
  K(67.917, 2.6, 1.95, { tp: true, y: FYG, rot: -PI / 2 + 0.2, sitUp: 1, chew: 1, teeth: 1 }), K(70.5, 2.6, 1.95, { y: FYG, rot: -PI / 2 + 0.2, sitUp: 1, chew: 1, teeth: 1 }),
  K(71.4, 2.6, 1.95, { y: FYG, rot: -PI / 2 + 0.2, sitUp: 1, chew: 0, teeth: 1.9, earsDown: 0.6 }), K(72.1, 2.6, 1.95, { y: FYG, rot: -PI / 2 + 0.2, sitUp: 1, teeth: 1.9, earsDown: 0.6 }),
  // sieht dem Nage-Ecke-Bau zu (Etage 1)
  K(72.12, 2.55, 1.2, { tp: true, y: yE(0), rot: -1.3, sitUp: 0.4, look: 0.1 }), K(79.19, 2.55, 1.2, { y: yE(0), rot: -1.3, sitUp: 0.4, look: -0.2 }),
  // nagt am Haselnuss-Ast (auf Etage 2)
  K(79.203, 2.52, 1.36, { tp: true, y: yE(1), rot: 0.15, sitUp: 1, chew: 1 }), K(80.95, 2.52, 1.36, { y: yE(1), rot: 0.15, sitUp: 1, chew: 1 }),
  // schläft im Holzhaus (tagsüber)
  K(80.956, 2.38, 1.82, { tp: true, y: FYG + 0.023, rot: PI / 2 + 0.5, lie: 1, sleep: 1 }), K(82.47, 2.38, 1.82, { y: FYG + 0.023, rot: PI / 2 + 0.5, lie: 1, sleep: 1 }),
  // abends: hellwach auf Etage 1
  K(83.6, 2.05, 2.45, { tp: true, y: FYG, rot: PI / 2 - 0.2, sitUp: 1, look: 0.4 }), K(84.4, 2.05, 2.45, { y: FYG, rot: PI / 2, sitUp: 1, look: -0.4 }),
  // Tür auf, springt raus
  K(85.42, 2.05, 2.45, { y: FYG, rot: PI / 2, sitUp: 1 }), K(85.7, 1.93, 2.2, { y: FYG, rot: -PI / 2, walk: 0.6 }),
  K(86.05, 1.43, 2.15, { y: FY, rot: -PI / 2, jump: 0.22, air: 1 }), K(86.15, 1.4, 2.15, { y: FY, rot: -PI / 2 }), K(86.6, 1.0, 1.4, { y: FY, rot: -2.4, walk: 1 }),
  // schnuppert am Kabel
  K(86.866, 1.2, 4.5, { tp: true, y: FY, rot: 0.2, sniff: 1, walk: 0.3 }), K(87.5, 1.25, 4.62, { y: FY, rot: 0.2, sniff: 1 }), K(88.44, 1.25, 4.5, { y: FY, rot: PI - 0.3, look: 0.3 }),
  // sitzt vor dem Parcours-Bau
  K(88.445, 1.2, 0.85, { tp: true, y: FY, rot: -1.2, sitUp: 0.5, look: -0.2 }), K(91.42, 1.2, 0.85, { y: FY, rot: -1.2, sitUp: 0.5, look: 0.2 }),
  // läuft die Rampe hoch und über das Brett
  K(91.428, PARC.ramp.x, 0.7, { tp: true, y: FY, rot: 0, walk: 1 }), K(91.75, PARC.ramp.x, 0.95, { y: FY + 0.02, rot: 0, walk: 1 }), K(92.35, PARC.ramp.x, 1.52, { y: FY + PARC.top + 0.004, rot: 0, walk: 1 }),
  K(92.9, PARC.ramp.x, 2.1, { y: FY + PARC.top + 0.03, rot: 0, walk: 1 }),
  // Payoff: Fell-Nahaufnahmen (auf dem Granit, abends)
  // Abspann: beide nebeneinander
  K(END_T, 1.25, 1.72, { tp: true, y: FY, rot: -1.25, sitUp: 1, look: 0.2 }), K(DURATION, 1.25, 1.72, { y: FY, rot: -1.25, sitUp: 1, look: -0.2 }),
];
const B0 = [
  K(0, 0, 0, { show: 0 }),
  // Partner: im Karton, springt raus
  K(60.325, BOX2.x, BOX2.z, { tp: true, show: 1, y: FY + 0.015, rot: -PI / 2, earsDown: 0.3 }), K(61.0, BOX2.x, BOX2.z, { show: 1, y: FY + 0.015, rot: -PI / 2, sitUp: 1, look: 0.3 }),
  K(61.35, BOX2.x, BOX2.z, { show: 1, y: FY + 0.015, rot: -PI / 2, sitUp: 1 }), K(61.85, BOX2.x - 0.42, BOX2.z, { show: 1, y: FY, rot: -PI / 2, jump: 0.28, air: 1 }), K(62.44, BOX2.x - 0.45, BOX2.z, { show: 1, y: FY, rot: -PI / 2 + 0.3 }),
  // auf der anderen Seite des Trenngitters
  K(62.449, 2.45, 2.38, { tp: true, show: 1, y: FYG, rot: PI, look: -0.1 }), K(63.7, 2.45, 2.38, { show: 1, y: FYG, rot: PI, sniff: 0.6 }), K(65.5, 2.45, 2.36, { show: 1, y: FYG, rot: PI, sniff: 1 }),
  // zusammen
  K(65.839, 2.45, 2.45, { tp: true, show: 1, y: FYG, rot: PI + 0.2 }), K(67.35, 2.45, 2.45, { show: 1, y: FYG, rot: PI + 0.2 }), K(67.9, 2.45, 2.3, { show: 1, y: FYG, rot: PI - 0.2, walk: 0.6 }),
  K(67.917, 2.45, 2.85, { tp: true, show: 1, y: FYG + 0.08, rot: -PI / 2, roll: 1, lie: 0.6 }), K(72.11, 2.4, 2.75, { show: 1, y: FYG + 0.08, rot: -PI / 2 + 0.6, roll: 1, lie: 0.6 }),
  // auf Etage 3 (rechts) beim Nage-Bau
  K(72.12, 2.55, 2.85, { tp: true, show: 1, y: yE(2), rot: PI + 0.6, sitUp: 0.4 }), K(80.95, 2.55, 2.85, { show: 1, y: yE(2), rot: PI + 0.6, sitUp: 0.4, look: 0.2 }),
  // schläft neben dem Holzhaus
  K(80.956, 2.25, 2.45, { tp: true, show: 1, y: FYG, rot: -0.4, lie: 1, sleep: 1 }), K(82.47, 2.25, 2.45, { show: 1, y: FYG, rot: -0.4, lie: 1, sleep: 1 }),
  K(83.6, 2.55, 2.85, { tp: true, show: 1, y: yE(2), rot: -1.9, sitUp: 1, look: 0.2 }), K(88.44, 2.55, 2.85, { show: 1, y: yE(2), rot: -1.7, sitUp: 0.5, look: -0.2 }),
  // schaut aus der Röhre
  K(88.445, 2.15, 2.6, { tp: true, show: 1, y: FYG, rot: -PI / 2, look: 0.2 }), K(91.42, 2.15, 2.6, { show: 1, y: FYG, rot: -PI / 2 }),
  K(91.428, PARC.ramp.x, 2.08, { tp: true, show: 1, y: FY + 0.005, rot: PI, sniff: 0.5 }), K(92.9, PARC.ramp.x, 2.02, { show: 1, y: FY + 0.005, rot: PI, sniff: 0.5, look: 0.3 }),
  K(END_T, 1.32, 2.0, { tp: true, show: 1, y: FY, rot: -1.9, sitUp: 1, look: -0.2 }), K(DURATION, 1.32, 2.0, { show: 1, y: FY, rot: -1.9, sitUp: 1, look: 0.15 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'sitUp', 'roll', 'lie', 'sleep', 'chew', 'look', 'earsDown', 'sniff', 'show', 'teeth'];
const DEF = { show: 1 };
function pathAt(PP, t, ph) {
  let i = PP.findIndex(k => k.t > t); if (i < 0) i = PP.length;
  const a = PP[Math.max(0, i - 1)], b = PP[Math.min(PP.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), ph, air: 0 };
  if (i >= PP.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); return { ...out, x: a.x, y: a.y ?? FY, z: a.z, rot: a.rot || 0 }; }
  const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || b.jump) ? u : su;
  NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su));
  let y = lerp(a.y ?? FY, b.y ?? FY, b.jump ? u : su);
  if (b.jump) { y += 4 * b.jump * u * (1 - u); out.air = Math.sin(u * PI); out.sitUp = 0; }
  return { ...out, x: lerp(a.x, b.x, lu), y, z: lerp(a.z, b.z, lu), rot: lerpAngle(a.rot || 0, b.rot || 0, su) };
}
export const chA = t => pathAt(A0, t, 0);
export const chB = t => pathAt(B0, t, 1.7);

// ---------------- Kamera ----------------
const P1 = [BOX.x, FY + 0.18, BOX.z], LIV = [0.3, FY + 0.5, -2.4], SANDC = [SAND.x, FY + 0.1, SAND.z], POSTER = [-2.97, FY + 1.5, -1.3], THERM = [-0.4, FY + 1.35, 0.18];
const NORD = [1.25, FY + 0.6, 2.6], GRANC = [2.3, FY + 0.05, 2.05], SOFA = [2.4, FY + 0.6, -1.6], CAGEC = [1.0, FY + 0.25, 2.2];
const GC = [2.32, FY + 1.1, 2.0], GLOW = [2.32, FY + 0.35, 2.0], GMID = [2.32, FY + 0.8, 2.0], DIVC = [2.45, FYG + 0.12, 2.2], HUTC = [2.35, FYG + 0.18, 1.8];
const CABLE = [1.0, FY + 0.05, 4.8], PARCC = [0.6, FY + 0.2, 1.9], DOORC = [1.55, FY + 0.3, 2.15];
const IN1 = [1.83, FY + 1.95, 3.12], IN2 = [1.83, FY + 1.95, 0.88], IN3 = [1.83, FY + 0.7, 3.12], IN4 = [2.82, FY + 1.9, 3.1];
const NW = [-0.25, FY + 1.6, 4.7], SW = [-0.25, FY + 1.55, 0.55], NW2 = [0.35, FY + 1.3, 3.9], SW2 = [0.45, FY + 1.2, 0.75];
const GARDEN = [0, 2.5, -5.2], STREET = [-0.5, 2.6, 5.2];
// [t, focus, yaw°, dist, elev°, fov, novar]  (Fokus-String: 'a' Körper, 'ah' Kopf A, 'b', 'bh', 'ab' zwischen beiden; Yaw dann relativ zur Blickrichtung, 0 = Gesicht)
const MAIN = [
  [0.0, P1, -40, 1.75, 26, 46, 1], [1.2, [-0.65, FY + 0.22, -2.3], 0, 1.4, 12, 46, 1],
  [1.916, 'ah', 20, 0.72, 10, 44, 1], [2.9, 'a', 60, 0.9, 20, 44, 1], [3.6, [BOWLW.x + 0.2, FY + 0.15, BOWLW.z - 0.1], 30, 1.3, 30, 44],
  [4.911, 'ah', -25, 0.55, 10, 44, 1], [5.8, [BOWLW.x + 0.15, FY + 0.12, BOWLW.z - 0.1], 10, 1.25, 28, 44, 1],
  [7.512, 'a', 120, 0.34, 15, 44, 1], [8.6, 'a', 85, 0.42, 18, 44, 1], [9.5, 'ah', 40, 0.4, 8, 44, 1],
  [10.333, 'ah', -10, 0.42, 6, 44, 1], [10.98, 'a', 30, 0.9, 25, 44, 1],
  [11.912, [-0.35, FY + 0.1, -1.65], 95, 1.25, 25, 46, 1], [12.9, 'ah', 20, 0.5, 8, 44, 1],
  [13.851, SANDC, 180, 0.8, 35, 44], [14.6, SANDC, 150, 0.6, 30, 44, 1],
  [15.186, [SAND.x, FY + 0.38, SAND.z], 170, 1.25, 18, 46, 1], [16.0, SANDC, 200, 0.6, 35, 44, 1],
  [17.124, 'a', 40, 0.55, 30, 44], [18.262, 'a', -30, 0.45, 25, 44, 1], [19.4, 'a', 80, 0.6, 35, 44, 1],
  [20.665, SANDC, 20, 0.95, 26, 44, 1], [21.3, 'ah', 10, 0.5, 8, 44, 1],
  [22.059, [-2.62, FY + 0.78, -1.28], 92, 2.3, 4, 50, 1], [23.3, 'ah', 140, 0.65, 12, 44, 1], [24.3, [-2.62, FY + 0.75, -1.3], 70, 2.3, 8, 50, 1],
  [25.228, THERM, 180, 0.6, 5, 44, 1], [26.3, THERM, 160, 0.75, 15, 44, 1],
  [26.68, GARDEN, 180, 14, 20, 50, 1], [28.2, 'a', 30, 0.9, 30, 44, 1],
  [29.478, STREET, 0, 15, 22, 50, 1], [30.5, STREET, 20, 13, 18, 50, 1],
  [31.266, [1.3, FY + 0.6, 3.5], [2.15, FY + 2.0, 0.5], 0, 0, 58], [32.786, [1.4, FY + 0.4, 2.6], [-0.25, FY + 1.9, 4.75], 0, 0, 58],
  [33.797, GRANC, -100, 2.0, 40, 46], [34.737, GRANC, -60, 1.6, 45, 46, 1], [35.666, GRANC, -120, 1.3, 30, 46, 1],
  [37.024, 'a', 50, 0.6, 25, 44], [37.6, GRANC, -110, 2.4, 35, 46, 1],
  [38.696, SOFA, 185, 1.9, 15, 48, 1], [39.9, SOFA, 205, 1.7, 12, 48, 1],
  [41.366, CAGEC, -110, 1.1, 25, 44, 1], [42.4, CAGEC, -70, 1.0, 30, 44, 1],
  [43.92, [1.5, FY + 0.35, 2.9], NW, 0, 0, 50], [45.964, GLOW, -80, 2.0, 32, 48, 1], [46.6, GLOW, -55, 2.2, 38, 48, 1],
  [47.345, GMID, SW, 0, 0, 56], [48.2, GC, NW, 0, 0, 58],
  [49.725, GC, SW, 0, 0, 58], [50.4, GC, NW, 0, 0, 58],
  [52.035, GMID, IN1, 0, 0, 62], [52.9, GMID, IN2, 0, 0, 62], [53.7, [2.3, FY + 0.6, 2.2], IN3, 0, 0, 60],
  [54.671, [2.5, FY + 0.85, 1.35], IN1, 0, 0, 56],
  [56.029, 'ah', 20, 0.5, 12, 44, 1], [57.2, [2.05, FYG + 0.1, 1.0], IN1, 0, 0, 58],
  [58.304, [2.2, FY + 0.6, 1.4], IN4, 0, 0, 62], [59.4, 'ah', -10, 0.55, 10, 44, 1],
  [60.325, [BOX2.x, FY + 0.2, BOX2.z], -50, 1.35, 28, 46, 1], [61.3, 'bh', 40, 0.65, 12, 44, 1],
  [62.449, DIVC, -75, 0.66, 14, 50, 1], [63.355, DIVC, -100, 0.68, 26, 48, 1], [64.4, DIVC, -80, 0.62, 22, 46, 1],
  [65.839, DIVC, -100, 0.66, 14, 50, 1], [66.687, DIVC, -78, 0.62, 18, 50, 1],
  [67.917, 'ah', 0, 0.36, 6, 44, 1], [68.9, 'ah', 25, 0.33, 4, 44, 1], [69.937, 'ah', -20, 0.35, 5, 44, 1], [70.9, 'ah', 10, 0.3, 3, 44, 1],
  [72.12, GMID, IN1, 0, 0, 62], [73.665, GMID, IN2, 0, 0, 62], [74.6, GC, IN3, 0, 0, 62], [75.4, GMID, IN4, 0, 0, 60],
  [76.219, [2.62, FY + 1.15, 2.2], -110, 1.2, 30, 46, 1], [77.415, HUTC, -95, 1.2, 25, 46, 1], [78.2, HUTC, -125, 1.0, 20, 46, 1],
  [79.203, 'ah', -20, 0.45, 8, 44, 1], [80.0, 'ah', 30, 0.42, 6, 44, 1],
  [80.956, [2.3, FYG + 0.15, 2.15], -55, 1.15, 22, 46, 1], [81.676, [2.3, FYG + 0.12, 2.2], -75, 0.95, 15, 44, 1],
  [82.477, STREET, 10, 14, 20, 50, 1], [83.6, 'ah', -55, 0.5, 8, 44, 1],
  [84.381, DOORC, -55, 1.3, 16, 46, 1], [85.414, DOORC, -75, 1.25, 14, 46, 1], [86.1, [1.2, FY + 0.12, 1.5], -30, 1.3, 28, 46, 1],
  [86.866, [1.15, FY + 0.05, 4.75], 195, 1.0, 50, 46, 1], [87.562, [0.7, FY, 4.84], 175, 1.15, 58, 46, 1], [88.0, [-0.15, FY + 0.02, 4.45], 135, 1.1, 50, 46, 1],
  [88.445, PARCC, -120, 2.0, 30, 48, 1], [89.733, PARCC, -80, 1.6, 26, 46, 1], [90.5, PARCC, -140, 1.7, 28, 46, 1],
  [91.428, 'a', 70, 0.9, 20, 44, 1], [92.113, PARCC, -95, 1.7, 22, 46, 1],
  [END_T, 'ab', 0, 0.62, 8, 44, 1], [101.0, 'ab', 15, 0.55, 6, 44, 1],
];
const VAR = [[0, 1, 0], [35, 0.85, 6], [-30, 1.15, -4], [45, 0.9, 8], [-40, 1.1, -3]];
export function headPos(c) { const fx = Math.sin(c.rot), fz = Math.cos(c.rot); return [c.x + fx * (0.1 - c.sitUp * 0.03), c.y + 0.15 + c.sitUp * 0.07 - c.lie * 0.03, c.z + fz * (0.1 - c.sitUp * 0.03)]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = chA(t), b = chB(t);
  if (f === 'ah') return headPos(a);
  if (f === 'bh') return headPos(b);
  if (f === 'b') return [b.x, b.y + 0.1, b.z];
  if (f === 'ab') { const p = headPos(a), q = headPos(b); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.02, (p[2] + q[2]) / 2]; }
  return [a.x, a.y + 0.1, a.z];
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * PI / 180, e = el * PI / 180, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, base[1] + Math.sin(e) * dist, base[2] + Math.cos(yaw) * h];
}
const inBox = (p, x0, x1, y0, y1, z0, z1) => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1;
// Räume (innen, mit Abstand zu Wänden/Decke)
const ROOMS = { liv: [-2.9, 2.9, FY + 0.08, FY + 2.48, -4.9, 0.12], flur: [-2.9, -0.68, FY + 0.08, FY + 2.48, 0.42, 4.9], nord: [-0.4, 2.92, FY + 0.08, FY + 2.48, 0.42, 4.9] };
const roomOf = p => Object.keys(ROOMS).find(k => inBox(p, ...ROOMS[k]));
const roomOfT = p => Object.keys(ROOMS).find(k => { const r = ROOMS[k]; return inBox(p, r[0] - 0.12, r[1] + 0.12, 0, r[3] + 0.1, r[4] - 0.12, r[5] + 0.12); });
const HOUSEBOX = [-3.25, 3.25, -0.1, 8.7, -5.25, 5.25];
// Hindernisse innen (statisch)
const FURN = [[2.1, 3.0, 0, FY + 0.9, -2.75, -0.65], [0.75, 1.75, 0, FY + 0.45, -1.98, -1.42], [-3.0, -2.6, 0, FY + 2.05, -4.3, -2.9], [0.1, 1.7, 0, FY + 1.15, -0.05, 0.2],
  [2.55, 3.0, 0, FY + 1.75, 4.5, 4.95], [0.0, 0.4, FY + 1.95, 9, -2.6, -2.2], [1.05, 1.45, FY + 1.95, 9, 2.5, 2.9], [-2.0, -1.6, FY + 1.95, 9, 2.4, 2.8], [2.45, 3.0, 0, FY + 0.5, -4.9, -4.4], [-3.0, -2.65, 0, FY + 1.8, 1.3, 4.1]];
const FURN_N = [[0.73, 2.07, 0, FY + 1.1, 4.23, 4.87], [1.15, 1.65, 0, FY + 1.0, 3.5, 4.0], [2.58, 2.98, 0, FY + 1.95, 1.03, 2.17], [2.1, 2.9, 0, FY + 0.85, 2.55, 3.35], [2.28, 2.82, 0, FY + 0.75, 0.53, 0.97]];
const GBOX = [G.x0 - 0.04, G.x1 + 0.04, 0, FY + G.h + 0.1, G.z0 - 0.04, G.z1 + 0.04];
const GIN = [G.x0 + 0.06, G.x1 - 0.06, FYG + 0.1, FY + G.h - 0.05, G.z0 + 0.06, G.z1 - 0.06];
import { BLOCKS } from './chinchilla_blocks.js';
const blocked = (p, tg, t) => {
  if (p[1] < 0.06) return true;
  for (const c of [chA(t), chB(t)]) if (c.show && Math.hypot(p[0] - c.x, p[2] - c.z) < 0.16 && p[1] < c.y + 0.25) return true;
  const rt = roomOfT(tg);
  if (rt) {
    const rp = roomOf(p); if (rp !== rt) return true;
    for (const b of FURN) if (inBox(p, ...b)) return true;
    if (t < 33.6) for (const b of FURN_N) if (inBox(p, ...b)) return true;
    if (t > 45.9) {   // Gehege steht
      const tIn = inBox(tg, G.x0, G.x1, 0, 9, G.z0, G.z1), pIn = inBox(p, ...GIN);
      if (t > 51.0 && tIn && !pIn) return true;   // Nils 10.12.: was im Gehege passiert, filmt die Kamera von innen
      if (pIn && t > 77.6 && inBox(p, 2.0, 2.7, 0, FYG + 0.45, 1.45, 2.15)) return true;
      if (pIn && t > 62.4 && t < 67.4 && Math.abs(p[2] - 2.2) < 0.06) return true;
      if (tIn && pIn) { for (const e of E) if (inBox(p, 2.26, 2.92, FY + e.y - 0.12, FY + e.y + 0.1, e.z0 - 0.04, e.z1 + 0.04)) return true; return false; }
      if (inBox(p, ...GBOX)) return true;
    }
    if (t > 41.0 && t < 43.95 && inBox(p, 0.66, 1.34, 0, FY + 0.6, 1.96, 2.44)) return true;
    if (t < 11.9 && inBox(p, -0.98, 0.18, 0, FY + 0.95, -2.62, -1.98)) return true;          // Karton + offene Klappen
    if (t > 3.5 && t < 11.9 && inBox(p, -1.3, -0.8, 0, FY + 0.16, -2.25, -1.75)) return true; // Schüssel
    if (t > 13.8 && inBox(p, SAND.x - 0.24, SAND.x + 0.24, 0, FY + 0.2, SAND.z - 0.24, SAND.z + 0.24)) return true;
    if (t > 60.2 && t < 62.5 && inBox(p, BOX2.x - 0.3, BOX2.x + 0.3, 0, FY + 0.4, BOX2.z - 0.24, BOX2.z + 0.24)) return true;
    if (t > 89.0 && inBox(p, 0.3, 0.8, 0, FY + 0.45, 0.85, 3.15)) return true;
    return false;
  }
  if (inBox(p, ...HOUSEBOX)) return true;
  for (const b of BLOCKS) if (inBox(p, b[0] - 0.3, b[1] + 0.3, b[2], b[3] + 0.5, b[4] - 0.3, b[5] + 0.3)) return true;
  return false;
};
const occluded = (p, tg, t) => { const rt = roomOfT(tg);
  for (let i = 1; i < 14; i++) { const u = i / 14, q = [lerp(p[0], tg[0], u), lerp(p[1], tg[1], u), lerp(p[2], tg[2], u)];
    if (rt && t > 52.5 && inBox(p, ...GIN)) for (const e of E) if (inBox(q, 2.28, 2.9, FY + e.y - 0.07, FY + e.y + 0.03, e.z0, e.z1)) return true;
    if (rt) { for (const b of FURN) { if (inBox(tg, b[0] - 0.05, b[1] + 0.05, b[2], b[3] + 0.3, b[4] - 0.05, b[5] + 0.05)) continue; if (inBox(q, ...b)) return true; }
      if (t < 33.6) for (const b of FURN_N) if (inBox(q, ...b)) return true; }
    else { if (inBox(q, ...HOUSEBOX) && !inBox(tg, ...HOUSEBOX)) return true; for (const b of BLOCKS) if (inBox(q, ...b)) return true; } } return false; };
export const SHOTS = [];
const follow = f => typeof f === 'string';
export const HARD = [...new Set([...A0.filter(k => k.tp).map(k => k.t), ...B0.filter(k => k.tp).map(k => k.t), 26.68, 28.2, 29.478, 31.266, 82.477, 83.6, END_T])].sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
for (const p of PLAN) {
  const [, focus, yaw, dist, el, fov = 44, novar = 0] = MAIN[p.mi], k = p.k;
  const v = novar ? [k % 2 ? 14 : 0, k % 2 ? 0.88 : 1, 0] : VAR[k % VAR.length];
  if (Array.isArray(yaw)) { SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: yaw, fov, dist: Math.hypot(...yaw.map((v, i) => v - focusPos(focus, p.t0)[i])), k }); continue; }
  const ch = focus === 'b' || focus === 'bh' ? chB : chA;
  const rel = typeof focus === 'string' ? ch(p.t0 + 0.001).rot * 180 / PI : 0;
  const s = { t0: p.t0, t1: p.t1, focus, yaw: yaw + rel + v[0], dist: dist * v[1], el: Math.max(-12, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) };
  const f0 = focusPos(focus, s.t0 + 0.001), f1 = focusPos(focus, s.t1 - 0.01);
  let ok = false; const y0 = s.yaw;
  for (const [del, dm] of [[0, 1], [10, 1], [20, 1], [10, 0.8], [0, 0.7], [30, 0.8], [-10, 0.8], [20, 0.6], [35, 0.55]]) {
    for (const cand of [y0, y0 - v[0], y0 + 20, y0 - 20, y0 + 40, y0 - 40, y0 + 70, y0 - 70, y0 + 110, y0 - 110, y0 + 180]) {
      const el = Math.min(80, s.el + del), dd = s.dist * dm;
      const pa = rawPos(f0, cand, el, dd * 1.07), pb = rawPos(f1, cand + s.dir * 7, el, dd * 0.95);
      if (!blocked(pa, f0, s.t0) && !blocked(pb, f1, s.t0) && !occluded(pa, f0, s.t0) && !occluded(pb, f1, s.t0)) { s.yaw = cand; s.el = el; s.dist = dd; ok = true; break; }
    }
    if (ok) break;
  }
  s.blocked = !ok;
  SHOTS.push(s);
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const f0 = focusPos(s.focus, s.t0 + 0.001), ft = focusPos(s.focus, t);
  if (s.fixed) { const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - s.fixed[0], ft[2] - s.fixed[2]], L = Math.hypot(...d0) || 1; const pos = [s.fixed[0] + d0[0] * 0.08 * u - side * d0[1] / L * 0.12 * u, s.fixed[1] - 0.05 * u, s.fixed[2] + d0[1] * 0.08 * u + side * d0[0] / L * 0.12 * u]; return { pos, target: ft, fov: s.fov, dist: s.dist }; }
  const kk = 0.7;
  const base = follow(s.focus) ? [lerp(f0[0], ft[0], kk), lerp(f0[1], ft[1], 0.5), lerp(f0[2], ft[2], kk)] : f0;
  const pos = rawPos(base, s.yaw + s.dir * 7 * u, s.el, s.dist * (1.07 - 0.12 * u));
  return { pos, target: follow(s.focus) ? [ft[0], lerp(f0[1], ft[1], 0.5), ft[2]] : ft, fov: s.fov, dist: s.dist };
}

// ---------------- Untertitel ----------------
export function wordAt(t, words) {
  for (let i = 0; i < words.length; i++) {
    const [w, a, b] = words[i]; const next = words[i + 1];
    const end = next ? Math.min(next[1], Math.max(b, a + 0.2) + 0.08) : b + 0.3;
    if (t >= a - 0.02 && t < end) return [w.replace(/[.,:?!…]/g, ''), a - 0.02];
  }
  return ['', 0];
}

export function stateAt(t, s, words) {
  s.time = t; s.tf = toNew(t);
  // Karton + Wasserschüssel
  s.box = t < 11.9 ? 1 : 0; s.boxFlaps = R(t, 0.25, 0.75);
  s.bowlW = R(t, 3.6, 3.95) * (1 - R(t, 11.45, 11.85));
  // Sandbad
  s.sbBase = R(t, 13.88, 14.25); s.sbWall = R(t, 14.3, 14.85); s.sbRim = R(t, 14.85, 15.1);
  s.sand = U(t, 15.25, 16.8); s.stream = t > 15.22 && t < 16.85 ? 1 : 0; s.bag = UD(t, 14.95, 15.2, 16.85, 17.1); s.bagTilt = R(t, 15.0, 15.25);
  // Thermometer (Wohnzimmer)
  s.thermo = t < 25.3 ? 0.45 : 0.45 + 0.4 * R(t, 25.3, 26.5);
  // Ausräumen + Granit
  s.furn = FURN_OUT.map(([a]) => U(t, a, a + 0.55));
  s.gran = Array.from({ length: 8 }, (_, k) => R(t, 34.3 + k * 0.16, 34.55 + k * 0.16));
  // Käfig (zu klein)
  s.cage = t > 41.0 && t < 44.3 ? 1 : 0; s.cageBars = 1 - R(t, 43.4, 43.85); s.cageTray = 1 - R(t, 43.8, 44.2);
  // Gehege
  s.tray = [0, 1, 2, 3].map(k => R(t, 46.0 + k * 0.2, 46.4 + k * 0.2));
  s.posts = [0, 1, 2, 3].map(k => R(t, 47.4 + k * 0.28, 47.9 + k * 0.28));
  s.walls = [0, 1, 2].map(k => R(t, 49.8 + k * 0.18, 50.25 + k * 0.18));
  s.front = [0, 1, 2].map(k => R(t, 50.35 + k * 0.15, 50.8 + k * 0.15)); s.door = R(t, 50.6, 51.0);
  s.roof = R(t, 50.95, 51.4);
  s.etagen = [0, 1, 2, 3].map(k => R(t, 52.05 + k * 0.22, 52.45 + k * 0.22));
  s.sprung = [0, 1, 2].map(k => R(t, 53.0 + k * 0.18, 53.3 + k * 0.18));
  s.sb2 = R(t, 54.0, 54.3);
  s.doorOpen = R(t, 85.45, 85.8);
  // Partner-Karton + Trenngitter
  s.box2 = t >= 60.3 && t < 62.449 ? 1 : 0; s.box2Flaps = R(t, 60.5, 60.95);
  s.divider = t < 62.4 ? 0 : 1 - R(t, 62.55, 63.35) + R(t, 66.7, 67.35);   // 1 = oben/weg, 0 = unten
  s.dividerVis = t > 62.4 && t < 67.4 ? 1 : 0;
  // Nage-Ecke
  s.branches = [0, 1, 2].map(k => R(t, 74.0 + k * 0.6, 74.5 + k * 0.6));
  s.bridge = Array.from({ length: 8 }, (_, k) => R(t, 76.45 + k * 0.08, 76.65 + k * 0.08)); s.rails = R(t, 77.1, 77.4);
  s.hutBase = R(t, 77.6, 77.85); s.hutWalls = [0, 1, 2, 3].map(k => R(t, 77.85 + k * 0.14, 78.2 + k * 0.14)); s.hutRoof = R(t, 78.45, 78.9);
  // Kabelkanal + Parcours
  s.ducts = [U(t, 87.4, 87.95), U(t, 87.95, 88.4)];
  s.ramp = R(t, 89.1, 89.45); s.k1 = [R(t, 89.7, 89.85), R(t, 89.82, 90.1), R(t, 90.05, 90.25)];
  s.tube = R(t, 90.25, 90.6); s.k2 = [R(t, 90.75, 90.9), R(t, 90.87, 91.12), R(t, 91.1, 91.25)]; s.plank = R(t, 91.15, 91.4);
  // Tiere + Kamera
  s.a = chA(t); s.b = chB(t);
  s.cam = camAt(t);
  // Tageszeit: 0 Tag, 1 Abend innen, 2 Nacht außen
  s.night = t >= NIGHT_T && t < 83.6 ? 2 : t >= 83.6 ? 1 : 0;
  s.outside = !roomOfT(s.cam.target);
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', F = [540, 640];
  lab(2.4, 4.3, { text: 'staubig', screen: [540, 720], color: '#e6c48a', scale: 1.2 });
  lab(7.7, 9.35, { text: 'super dichtes Fell', screen: F, scale: 1.05 });
  lab(9.4, 10.25, { text: 'trocknet kaum', screen: F, color: BLUE, scale: 1.1 });
  lab(10.9, 11.85, { text: 'krank', screen: F, color: RED, scale: 1.3 });
  lab(14.3, 15.1, { text: 'Tonschale', screen: F, scale: 1.1 });
  lab(15.6, 16.95, { text: 'Badesand', screen: F, scale: 1.15 });
  lab(18.5, 20.4, { text: 'Fett + Schmutz', sub: 'raus aus dem Fell', screen: F, color: GRN, scale: 1.0 });
  lab(24.25, 25.15, { text: 'kühl', screen: F, color: BLUE, scale: 1.3 });
  lab(25.4, 26.68, { text: 'ab 25 °C', sub: 'Hitzschlag', screen: F, color: RED, scale: 1.2 });
  lab(28.3, 29.45, { text: '28 °C', screen: F, color: RED, scale: 1.4 });
  lab(30.0, 31.25, { text: 'Nordseite', sub: 'keine Sonne', screen: F, color: BLUE, scale: 1.1 });
  lab(32.9, 33.75, { text: 'leer räumen', screen: F, scale: 1.1 });
  lab(34.6, 35.7, { text: 'Granit', screen: F, scale: 1.2 });
  lab(35.75, 36.85, { text: 'bleibt kühl', screen: F, color: BLUE, scale: 1.1 });
  lab(39.5, 40.95, { text: 'springt bis', sub: '1,5 m hoch', screen: F, color: GRN, scale: 1.1 });
  lab(42.3, 43.85, { text: 'viel zu klein', screen: F, color: RED, scale: 1.1 });
  lab(48.1, 49.6, { text: '2,3 m hoch', screen: F, scale: 1.15 });
  lab(52.3, 53.3, { text: '4 Etagen', screen: F, scale: 1.15 });
  lab(53.35, 54.6, { text: 'Sprungbretter', screen: F, scale: 1.05 });
  lab(56.4, 58.15, { text: 'allein', screen: F, color: RED, scale: 1.3 });
  lab(58.4, 60.2, { text: 'in der Natur:', sub: 'große Gruppen', screen: F, color: GRN, scale: 1.05 });
  lab(62.75, 64.45, { text: 'Trenngitter', screen: F, scale: 1.1 });
  lab(65.9, 67.2, { text: '3 Tage später', screen: F, color: '#ffffff', scale: 1.05 });
  lab(68.7, 69.85, { text: 'wachsen', sub: 'ein Leben lang', screen: F, scale: 1.1 });
  lab(70.9, 71.95, { text: 'zu lang', screen: F, color: RED, scale: 1.3 });
  lab(74.4, 75.95, { text: 'Haselnuss-Äste', screen: F, color: GRN, scale: 1.0 });
  lab(77.8, 79.0, { text: '2 Eingänge', screen: F, scale: 1.1 });
  lab(79.25, 80.9, { text: 'unbehandeltes Holz', screen: F, color: GRN, scale: 0.95 });
  lab(81.1, 82.4, { text: 'tagsüber: schlafen', screen: F, color: BLUE, scale: 1.0 });
  lab(83.65, 84.9, { text: 'abends: hellwach', screen: F, color: GRN, scale: 1.0 });
  lab(87.6, 88.5, { text: 'Kabelkanal', screen: F, scale: 1.1 });
  [[20.665, 22.0, 'Sandbad'], [37.024, 38.65, 'Kühlzone'], [54.671, 56.0, 'Kletter-Gehege'], [72.9, 73.65, 'Nage-Ecke'], [91.428, 93.25, 'Abend-Auslauf']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: 1.2 }));
  s.labels = Lb.filter(l => l.text);
  s.noWater = t >= 4.9 && t < 7.4 ? R(t, 4.95, 5.25) : 0;
  // Nils 10.12.: Titel NICHT ab Bild 1 – erst wenn der Satz gesprochen wird („Aber dein Chinchilla braucht KEIN Wasser“)
  s.title = UD(t, 4.9, 5.08, 7.45, 7.7); s.titleK = U(t, 4.9, 5.2);
  s.dust = t >= 1.9 && t < 4.3 ? 1 : 0;
  s.sandFly = t >= 17.12 && t < 20.6 ? 1 : 0;
  s.sunRays = t >= 26.68 && t < 28.2 ? 1 : 0;
  s.zzz = t >= 80.956 && t < 82.477 ? 1 : 0;
  s.count = 0; s.you = 0;   // Nils 10.12.: keine Payoff-Frage / kein Fakt am Ende
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
