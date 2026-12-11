// Tier-Doku #13 – Pferd: Timeline (Zeiten = Roh-Voice-over words.json; alle Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const END_T = 80.504;                 // „Folg mir …“
export const DURATION = 82.338 + 0.27;       // Video endet ~0,27 s nach „Bewohner!“
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
// Layout (muss zu pferd.js passen)
const STALL = { x0: -6, x1: 6, z0: -16, z1: -11, hf: 3.0, hb: 2.4 };
const PAD = { x0: -7, x1: 7, z0: -11, z1: -1 };
const WEIDE = { x0: 7, x1: 27, z0: -25, z1: -1 };
const WAELZ = { x0: 21.5, x1: 25.5, z0: -23.5, z1: -19.5 };
const RAUFE = { x: -4, z: -5.5 };
const EIMER = { x: 1.6, z: -9.2 };
const TROG = { x: 4.7, z: -10.6 };
const BOXST = { x0: -5.5, x1: -1.5, z0: 9, z1: 13.5, h: 2.7 };
const TR = { x: 3.2, z0: 3.6, z1: 7.4 };
const NATUR = { x: -22, z: -46 };
export const RAIN = [23.371, 28.224];
// Anhänger-Rampe: 0 = zu, 1 = unten
export const rampAt = t => t < 64 ? R(t, 0.05, 0.55) * (1 - R(t, 6.0, 6.5)) : 1;
// Höhe auf der Rampe/Anhängerboden (Pferdemitte z)
const trailerY = z => (z >= TR.z0 + 0.9 ? 0.42 : z <= TR.z0 - 1.6 ? 0 : 0.42 * (z - (TR.z0 - 1.6)) / 2.5);

// ---------------- Pferde ----------------
const K = (t, x, z, o = {}) => ({ t, x, z, ...o });
const A0 = [
  // Einzug: rückwärts aus dem Anhänger
  K(0, TR.x, 4.9, { rot: 0, earsBack: 0.3 }), K(0.6, TR.x, 4.9, { rot: 0, look: 0.2 }), K(2.78, TR.x, 2.3, { rot: 0.15, walk: 1, back: 1, trailer: 1 }),
  // in der Box: Kopf zur Klöntür raus
  K(2.786, -3.5, 10.3, { tp: true, rot: PI, earsBack: 0.6, look: 0.15 }), K(3.82, -3.5, 10.3, { rot: PI, earsBack: 0.7, look: -0.1 }),
  K(3.831, -3.45, 10.45, { tp: true, rot: PI - 0.1, earsBack: 1, sleep: 0.3 }), K(6.99, -3.45, 10.45, { rot: PI - 0.1, earsBack: 1, sleep: 0.4, look: 0.1 }),
  // in der Natur: trabt über die Wiese
  K(7.001, NATUR.x - 6, NATUR.z + 2.2, { tp: true, rot: PI / 2 - 0.25, walk: 1.3 }), K(10.04, NATUR.x + 2.5, NATUR.z - 0.2, { rot: PI / 2 - 0.25, walk: 1.3 }),
  // Offenstall-Bau: schaut zu (westlich)
  K(10.054, -9.2, -9.5, { tp: true, rot: PI / 2 + 0.5, look: 0.1 }), K(19.69, -9.2, -9.5, { rot: PI / 2 + 0.5, look: -0.15 }),
  // rein ...
  K(19.702, 0, -7.2, { tp: true, rot: PI, walk: 0.8 }), K(20.58, 0, -12.6, { rot: PI, walk: 0.8 }),
  // ... und raus
  K(20.585, 1.6, -13.4, { tp: true, rot: 0, walk: 0.8 }), K(21.82, 1.6, -8.6, { rot: 0, walk: 0.8 }),
  K(21.827, 1.6, -8.4, { tp: true, rot: 0.3 }), K(23.36, 1.6, -8.4, { rot: 0.3, look: 0.2 }),
  // Regen: tritt den Boden zu Matsch
  K(23.371, -2.2, -8.6, { tp: true, rot: PI / 2 + 0.3, walk: 0.6, rain: 1 }), K(26.33, 2.0, -6.4, { rot: PI / 2 + 0.6, walk: 0.6 }),
  K(26.343, 0.3, -6.1, { tp: true, rot: 0.5, sink: 1, earsBack: 0.8 }), K(28.21, 0.3, -6.1, { rot: 0.5, sink: 1, earsBack: 1 }),
  // Paddock-Bau: steht draußen (West)
  K(28.224, -9.4, -4.5, { tp: true, rot: PI / 2 + 0.2 }), K(33.82, -9.4, -4.5, { rot: PI / 2 + 0.2, look: 0.2 }),
  K(33.832, -2.0, -4.2, { tp: true, rot: 0.9, walk: 0.5 }), K(35.43, -0.9, -3.5, { rot: 0.9, walk: 0.5 }),
  // frisst Heu vom Boden
  K(35.445, -1.5, -4.85, { tp: true, rot: PI, eat: 1 }), K(41.81, -1.5, -4.85, { rot: PI, eat: 1, look: 0.15 }),
  // Heuraufe-Bau: schaut zu
  K(41.82, 0.4, -2.5, { tp: true, rot: -2.2, look: 0.1 }), K(45.14, 0.4, -2.5, { rot: -2.2, look: -0.15 }),
  // zupft Heu aus dem Netz
  K(45.152, RAUFE.x + 0.15, RAUFE.z + 1.82, { tp: true, rot: PI, eat: 0.42, chew: 1 }), K(50.57, RAUFE.x + 0.15, RAUFE.z + 1.82, { rot: PI, eat: 0.42, chew: 1, look: 0.1 }),
  // trinkt aus dem Eimer
  K(50.585, EIMER.x, EIMER.z + 1.38, { tp: true, rot: PI, drink: 1 }), K(54.49, EIMER.x, EIMER.z + 1.38, { rot: PI, drink: 1, look: 0.1 }),
  // Trog-Bau: schaut zu
  K(54.498, 2.0, -7.4, { tp: true, rot: 2.55, look: 0.1 }), K(57.39, 2.0, -7.4, { rot: 2.55 }),
  // trinkt am Trog
  K(57.4, TROG.x, -9.05, { tp: true, rot: PI, drink: 0.62 }), K(59.18, TROG.x, -9.05, { rot: PI, drink: 0.62 }),
  // am Zaun, wiehert
  K(59.188, 1.5, -2.35, { tp: true, rot: 0, headUp: 1 }), K(60.9, 1.5, -2.35, { rot: 0, headUp: 1, look: 0.2 }), K(61.15, 1.5, -2.35, { rot: 0, headUp: 1, whinny: 1 }), K(61.6, 1.5, -2.35, { rot: 0, headUp: 1, whinny: 1 }),
  K(62.0, 1.5, -2.35, { rot: 0, headUp: 0.6, earsBack: 0.4 }), K(64.54, 1.5, -2.35, { rot: 0, headUp: 0.3, earsBack: 1, look: -0.2 }),
  K(64.552, 1.5, -2.35, { tp: true, rot: 0.4, headUp: 1, look: 0.3 }), K(66.02, 1.5, -2.35, { rot: 0.4, headUp: 1, look: 0.4 }),
  // passt auf, während B schläft
  K(66.026, 1.3, -5.6, { tp: true, rot: -2.2, headUp: 1 }), K(68.63, 1.3, -5.6, { rot: -2.2, headUp: 1, look: 0.25 }),
  // kein Gras: schnuppert im Sand
  K(68.639, -0.4, -4.6, { tp: true, rot: 0.3, eat: 1, chew: 0 }), K(70.71, -0.4, -4.6, { rot: 0.3, eat: 1, chew: 0, look: 0.2 }),
  // Weide-Bau: beide stehen im Paddock und schauen zu
  K(70.717, 4.4, -5.8, { tp: true, rot: PI / 2 + 0.3, headUp: 0.6 }), K(74.4, 4.4, -5.8, { rot: PI / 2 + 0.3, headUp: 0.6 }), K(74.75, 5.4, -6.1, { rot: PI / 2, walk: 0.6 }),
  K(74.757, 20.5, -13.8, { tp: true, rot: 2.6, headUp: 0.4 }), K(77.27, 20.5, -13.8, { rot: 2.6, headUp: 0.5, look: 0.1 }),
  // wälzt sich
  K(77.276, 23.5, -21.4, { tp: true, rot: 1.2, lie: 1, roll: 1 }), K(79.38, 23.5, -21.4, { rot: 1.2, lie: 1, roll: 1 }),
  // grast auf der Weide
  K(79.389, 15.0, -12.0, { tp: true, rot: 0.7, eat: 1, walk: 0.25 }), K(80.5, 15.25, -11.75, { rot: 0.7, eat: 1, walk: 0.25 }),
  // Abspann: Köpfe nebeneinander
  K(END_T, 14.6, -10.2, { tp: true, rot: 0.25, headUp: 0.25, look: 0.15 }), K(DURATION, 14.6, -10.2, { rot: 0.25, headUp: 0.25, look: -0.1 }),
];
const B0 = [
  K(0, 0, 0, { show: 0 }),
  // zweites Pferd: rückwärts aus dem Anhänger
  K(64.552, TR.x, 4.4, { tp: true, show: 1, rot: 0, walk: 1, back: 1, trailer: 1 }), K(66.02, TR.x, 2.1, { show: 1, rot: -0.15, walk: 1, back: 1, trailer: 1 }),
  // schläft im Sand
  K(66.026, -1.3, -7.6, { tp: true, show: 1, rot: 0.9, lie: 1, sleep: 1 }), K(68.63, -1.3, -7.6, { show: 1, rot: 0.9, lie: 1, sleep: 1 }),
  K(68.639, 1.9, -6.6, { tp: true, show: 1, rot: -0.6, eat: 1 }), K(70.71, 1.9, -6.6, { show: 1, rot: -0.6, eat: 1, look: -0.2 }),
  K(70.717, 4.0, -8.0, { tp: true, show: 1, rot: PI / 2 + 0.6, headUp: 0.5 }), K(74.75, 4.0, -8.0, { show: 1, rot: PI / 2 + 0.6, headUp: 0.5, look: 0.2 }),
  K(74.757, 16.6, -18.2, { tp: true, show: 1, rot: 2.2, eat: 1 }), K(77.27, 16.6, -18.2, { show: 1, rot: 2.2, eat: 1 }),
  K(77.276, 20.6, -18.6, { tp: true, show: 1, rot: 2.6, headUp: 0.5, look: -0.2 }), K(79.38, 20.6, -18.6, { show: 1, rot: 2.6, headUp: 0.5, look: 0.2 }),
  K(79.389, 17.6, -14.4, { tp: true, show: 1, rot: -0.5, eat: 1, walk: 0.2 }), K(80.5, 17.45, -14.2, { show: 1, rot: -0.5, eat: 1, walk: 0.2 }),
  K(END_T, 15.85, -10.55, { tp: true, show: 1, rot: -0.45, headUp: 0.2, look: -0.15 }), K(DURATION, 15.85, -10.55, { show: 1, rot: -0.45, headUp: 0.2, look: 0.1 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'eat', 'drink', 'headUp', 'whinny', 'lie', 'sleep', 'roll', 'look', 'earsBack', 'chew', 'show', 'sink'];
const DEF = { show: 1 };
function pathAt(PP, t, ph) {
  let i = PP.findIndex(k => k.t > t); if (i < 0) i = PP.length;
  const a = PP[Math.max(0, i - 1)], b = PP[Math.min(PP.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), ph, back: b.back || 0 };
  let x, z, rot;
  if (i >= PP.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; z = a.z; rot = a.rot || 0; out.back = a.back || 0; if (!(a.walk)) out.walk = 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su;
    NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  let y = 0; if (a.trailer || b.trailer) y = trailerY(z); if (t < 0.6) y = 0.42;
  y -= 0.07 * (out.sink || 0);
  return { ...out, x, y, z, rot };
}
export const hA = t => pathAt(A0, t, 0);
export const hB = t => pathAt(B0, t, 1.9);

// ---------------- Kamera ----------------
export function headPos(c) { const fx = Math.sin(c.rot), fz = Math.cos(c.rot);
  const g = Math.max(c.eat, c.drink), hy = lerp(1.95, 0.55, g) + c.headUp * 0.12 - c.lie * 1.0 - c.sleep * 0.2 + c.whinny * 0.15, fwd = lerp(1.05, 1.25, g) + c.lie * 0.1;
  return [c.x + fx * fwd, c.y + hy, c.z + fz * fwd]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = hA(t), b = hB(t);
  if (f === 'ah') return headPos(a);
  if (f === 'bh') return headPos(b);
  if (f === 'b') return [b.x, b.y + 1.0 - b.lie * 0.6, b.z];
  if (f === 'hoof') return [a.x + Math.sin(a.rot) * 0.6, 0.25, a.z + Math.cos(a.rot) * 0.6];
  if (f === 'ab') { const p = headPos(a), q = headPos(b); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.08, (p[2] + q[2]) / 2]; }
  if (f === 'am') { const h = headPos(a); return [(a.x + h[0]) / 2, (a.y + 1.0 + h[1]) / 2, (a.z + h[2]) / 2]; }
  if (f === 'AB') return [(a.x + b.x) / 2, 0.9, (a.z + b.z) / 2];
  return [a.x, a.y + 1.0 - a.lie * 0.6, a.z];
}
function rawPos(base, yawDeg, el, dist) {
  const yaw = yawDeg * PI / 180, e = el * PI / 180, h = Math.cos(e) * dist;
  return [base[0] + Math.sin(yaw) * h, base[1] + Math.sin(e) * dist, base[2] + Math.cos(yaw) * h];
}
const inBox = (p, x0, x1, y0, y1, z0, z1) => p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1 && p[2] > z0 && p[2] < z1;
import { BLOCKS } from './pferd_blocks.js';
const STALLBOX = [STALL.x0 - 0.15, STALL.x1 + 0.15, 0, STALL.hf + 0.5, STALL.z0 - 0.15, STALL.z1 + 0.15];
const STALLIN = [STALL.x0 + 0.35, STALL.x1 - 0.35, 0.5, 2.15, STALL.z0 + 0.35, STALL.z1 - 0.3];
const PADIN = [PAD.x0 + 0.35, PAD.x1 - 0.35, 0.2, 60, PAD.z0 + 0.1, PAD.z1 - 0.35];
const WIN = [WEIDE.x0 + 0.4, WEIDE.x1 - 0.4, 0.2, 60, WEIDE.z0 + 0.4, WEIDE.z1 - 0.4];
const BOXIN = [BOXST.x0 + 0.25, BOXST.x1 - 0.25, 0.3, BOXST.h - 0.15, BOXST.z0 + 0.25, BOXST.z1 - 0.25];
const STATIC_OBS = [[BOXST.x0 - 0.1, BOXST.x1 + 0.1, 0, BOXST.h + 1.2, BOXST.z0 - 0.1, BOXST.z1 + 0.1], [TR.x - 1.1, TR.x + 1.1, 0, 3.0, TR.z0 - 0.1, TR.z1 + 5.6]];
const blocked = (p, tg, t) => {
  if (p[1] < 0.2) return true;
  for (const c of [hA(t), hB(t)]) if (c.show && Math.hypot(p[0] - c.x, p[2] - c.z) < 1.35 && p[1] < 2.35) return true;
  for (const b of BLOCKS) if (inBox(p, b[0] - 0.4, b[1] + 0.4, b[2], b[3] + 0.6, b[4] - 0.4, b[5] + 0.4)) return true;
  for (const b of STATIC_OBS) if (inBox(p, ...b)) return true;
  if (t > 15.4) { const tIn = inBox(tg, STALL.x0, STALL.x1, 0, 4, STALL.z0, STALL.z1); if (inBox(p, ...STALLBOX) && !(tIn && inBox(p, ...STALLIN))) return true; }
  if (t > 42.3 && inBox(p, RAUFE.x - 1.2, RAUFE.x + 1.2, 0, 2.6, RAUFE.z - 1.0, RAUFE.z + 1.0)) return true;
  if (t > 54.9 && inBox(p, TROG.x - 1.1, TROG.x + 1.1, 0, 1.4, TROG.z - 0.6, TROG.z + 0.6)) return true;
  // Nils 10.12.: was im Gehege passiert, filmt die Kamera von innen (oder hoch von oben, nie durch den Zaun)
  if (t > 33.7 && inBox(tg, PAD.x0, PAD.x1, 0, 9, PAD.z0, PAD.z1) && !inBox(p, ...PADIN) && p[1] < 4.0 && !inBox(tg, STALL.x0, STALL.x1, 0, 4, STALL.z0, STALL.z1)) return true;
  if (t > 74.5 && inBox(tg, WEIDE.x0, WEIDE.x1, 0, 9, WEIDE.z0, WEIDE.z1) && !inBox(p, ...WIN) && p[1] < 4.0) return true;
  // Fence posts/rails: Kamera nicht direkt im Zaun
  if (t > 32.4 && p[1] < 1.8) { const nearX = Math.abs(p[0] - PAD.x0) < 0.35 || Math.abs(p[0] - PAD.x1) < 0.35, nearZ = Math.abs(p[2] - PAD.z1) < 0.35;
    if ((nearX && p[2] > PAD.z0 - 0.3 && p[2] < PAD.z1 + 0.3) || (nearZ && p[0] > PAD.x0 - 0.3 && p[0] < PAD.x1 + 0.3)) return true; }
  return false;
};
const occluded = (p, tg, t) => {
  for (let i = 1; i < 16; i++) { const u = i / 16, q = [lerp(p[0], tg[0], u), lerp(p[1], tg[1], u), lerp(p[2], tg[2], u)];
    for (const b of BLOCKS) if (inBox(q, ...b) && !inBox(tg, ...b)) return true;
    for (const b of STATIC_OBS) if (inBox(q, ...b) && !inBox(tg, ...b)) return true;
    if (t > 15.4 && !inBox(tg, ...STALLBOX)) { if (inBox(q, STALL.x0, STALL.x1, 0, STALL.hf + 0.2, STALL.z0, STALL.z1 - 0.3)) return true; }
    if (t > 15.4 && inBox(tg, ...STALLBOX)) { if (inBox(q, STALL.x0 - 1, STALL.x1 + 1, STALL.hb - 0.1, STALL.hf + 0.4, STALL.z0 - 1, STALL.z1 + 0.6) && !inBox(q, ...STALLIN)) return true;
      if ((inBox(q, STALL.x0 - 0.2, STALL.x0 + 0.2, 0, 3.2, STALL.z0, STALL.z1) || inBox(q, STALL.x1 - 0.2, STALL.x1 + 0.2, 0, 3.2, STALL.z0, STALL.z1))) return true; }
    if (t > 43.0 && inBox(q, RAUFE.x - 0.9, RAUFE.x + 0.9, 0, 2.2, RAUFE.z - 0.65, RAUFE.z + 0.65) && !inBox(tg, RAUFE.x - 0.9, RAUFE.x + 0.9, 0, 2.2, RAUFE.z - 0.65, RAUFE.z + 0.65)) return true; }
  return false; };

const FARM = [0, 1, -6], HOF = [2.5, 1.0, 4], BOXC = [-3.5, 1.7, 9.0], STC = [0, 1.2, -13.4], STF = [0, 1.4, -11.5], PADC = [0, 0.4, -6], RAUFEC = [RAUFE.x, 1.0, RAUFE.z], TROGC = [TROG.x, 0.8, TROG.z], EIMC = [EIMER.x, 0.3, EIMER.z];
const WEIDEC = [17, 0.5, -13], WAELZC = [23.5, 0.3, -21.5], NAT = [NATUR.x, 1.0, NATUR.z];
// [t, focus, yaw°, dist, elev°, fov, novar]  (Fokus-String: Yaw relativ zur Blickrichtung des Pferdes, 0 = Gesicht)
// Fixe Kamera: [t, ziel, [x,y,z], 0, 0, fov]
const MAIN = [
  [0.0, [TR.x, 1.4, 4.6], [4.6, 2.3, -3.4], 0, 0, 46, 1], [1.2, 'a', 120, 4.6, 12, 46, 1],
  [2.786, BOXC, [-1.1, 2.2, 5.6], 0, 0, 44, 1], [3.831, [-3.5, 0.9, 11.2], [-0.2, 7.2, 15.6], 0, 0, 44, 1], [5.6, 'ah', [-2.2, 1.95, 7.4], 0, 0, 44, 1],
  [7.001, [-28, 0.5, -50], [-9, 8, -37], 0, 0, 48, 1], [8.3, 'a', 80, 6.5, 14, 46, 1],
  [10.054, [-6.5, 0.7, -11], [3, 5.5, 0.5], 0, 0, 50, 1], [11.0, [0, 0.3, -13.5], [-9, 6, -3], 0, 0, 50, 1],
  [11.947, [0, 0.2, -13.5], [-8.5, 5.5, -5.0], 0, 0, 50, 1], [13.189, [0, 1.0, -13.5], [8.5, 5.5, -4.5], 0, 0, 54, 1], [14.408, [0, 1.0, -14.5], [-6.0, 3.8, -6.0], 0, 0, 52, 1],
  [15.267, [0, 1.6, -13.5], [10, 7.5, -2.5], 0, 0, 50, 1], [16.184, STF, [2.5, 1.9, -4.8], 0, 0, 52, 1],
  [17.403, [0, 0.3, -14.5], [-4.8, 2.05, -11.6], 0, 0, 56, 1], [18.4, [1, 0.3, -14.6], [5.2, 2.0, -12.0], 0, 0, 58, 1],
  [19.702, 'a', 120, 5.2, 14, 46, 1], [20.585, 'a', 60, 5.4, 12, 46, 1],
  [21.827, STC, [9.5, 6.5, -1.0], 0, 0, 50, 1], [22.6, 'ah', 35, 2.4, 6, 44, 1],
  [23.371, PADC, [12, 9.5, 5], 0, 0, 50, 1], [24.6, 'a', 60, 5.2, 18, 46, 1], [25.4, [0, 0.1, -6], [6.5, 4.5, -1.5], 0, 0, 50, 1],
  [26.343, 'hoof', 40, 1.4, 25, 44, 1], [27.3, 'hoof', 70, 1.2, 30, 44, 1],
  [28.224, PADC, [-12, 11, -3], 0, 0, 50, 1], [29.617, [0, 0.05, -6], [9.5, 5.5, 2.5], 0, 0, 50, 1], [30.952, [1, 0.1, -5], [-8, 4.2, 1.5], 0, 0, 50, 1],
  [32.427, [-4, 0.7, -3], [3.5, 4.6, 6.5], 0, 0, 50, 1], [33.1, [3, 0.7, -5], [-2.5, 4.8, 4.5], 0, 0, 52, 1],
  [33.832, PADC, [9.5, 11, -0.5], 0, 0, 50, 1], [34.5, 'ah', 40, 2.6, 5, 44, 1],
  [35.445, 'am', 80, 4.2, 14, 46, 1], [36.4, 'am', 50, 3.2, 18, 44, 1], [37.3, 'am', -75, 4.0, 16, 46, 1],
  [38.708, [-1.5, 0.2, -6.4], [1.6, 2.3, -9.8], 0, 0, 48, 1], [40.194, 'am', -40, 3.0, 22, 44, 1],
  [41.82, RAUFEC, [-1.0, 3.0, -1.8], 0, 0, 50, 1], [42.55, RAUFEC, [-0.6, 2.4, -8.8], 0, 0, 52, 1], [43.294, [RAUFE.x, 1.6, RAUFE.z], [-6.2, 3.0, -2.4], 0, 0, 52, 1],
  [44.118, RAUFEC, [-1.3, 1.9, -2.3], 0, 0, 52, 1],
  [45.152, 'ah', [-2.4, 1.75, -3.3], 0, 0, 44, 1], [46.0, 'ah', [-5.6, 1.7, -3.4], 0, 0, 44, 1], [47.218, 'a', 140, 4.6, 16, 46, 1], [48.0, 'a', 80, 4.8, 12, 46, 1],
  [49.18, [-3.8, 1.0, -5.0], [-7.8, 3.2, -8.8], 0, 0, 50, 1],
  [50.585, 'am', 70, 3.0, 16, 44, 1], [51.6, 'a', -70, 4.4, 14, 46, 1], [53.058, EIMC, [0.2, 1.6, -8.4], 0, 0, 46, 1],
  [54.498, TROGC, [1.8, 2.0, -6.4], 0, 0, 50, 1], [55.496, TROGC, [6.6, 1.7, -7.8], 0, 0, 48, 1], [56.332, [TROG.x, 0.9, TROG.z], [3.2, 1.9, -8.6], 0, 0, 46, 1],
  [57.4, 'am', 60, 3.0, 14, 44, 1], [58.2, 'a', -60, 4.8, 14, 46, 1],
  [59.188, 'a', 200, 5.0, 12, 46, 1], [60.4, 'ah', 40, 2.4, 5, 44, 1], [61.614, 'a', -45, 5.0, 6, 46, 1], [63.008, 'ah', 30, 1.8, 4, 44, 1],
  [64.552, [TR.x, 1.2, 2.5], [9.5, 4.2, -2.5], 0, 0, 48, 1], [65.4, 'b', 140, 5.2, 14, 46, 1],
  [66.026, [0, 0.8, -6.6], [-4.5, 3.4, -2.2], 0, 0, 48, 1], [66.9, 'ah', 40, 2.4, 6, 44, 1], [67.6, [-0.4, 0.8, -7.4], [1.8, 2.6, -2.8], 0, 0, 46, 1],
  [68.639, 'am', 55, 3.6, 22, 44, 1], [69.5, 'AB', 30, 6.5, 20, 46, 1],
  [70.717, WEIDEC, [-2, 14, 4], 0, 0, 50, 1], [72.412, [20, 0.3, -3.0], [4.5, 5.5, -9.5], 0, 0, 52, 1], [73.2, [24, 0.6, -10], [16, 5.0, 2.5], 0, 0, 50, 1], [73.9, WEIDEC, [0, 13, -3], 0, 0, 52, 1],
  [74.757, WAELZC, [14.5, 5.2, -11.5], 0, 0, 48, 1], [75.767, WAELZC, [20.0, 3.4, -26.5], 0, 0, 50, 1],
  [77.276, 'a', 100, 4.6, 16, 46, 1], [78.2, 'a', 30, 4.2, 12, 46, 1],
  [79.389, [16, 0.8, -13], [8.5, 6.5, -2.6], 0, 0, 48, 1],
  [END_T, 'ab', 30, 3.1, 4, 44, 1], [81.4, 'ab', 10, 2.7, 2, 44, 1],
];
const VAR = [[0, 1, 0], [35, 0.85, 6], [-30, 1.15, -4], [45, 0.9, 8], [-40, 1.1, -3]];
export const SHOTS = [];
const follow = f => typeof f === 'string';
export const HARD = [...new Set([...A0.filter(k => k.tp).map(k => k.t), ...B0.filter(k => k.tp).map(k => k.t), 11.0, 72.412, 73.45, END_T])].sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
for (const p of PLAN) {
  const [, focus, yaw, dist, el, fov = 44, novar = 0] = MAIN[p.mi], k = p.k;
  const v = novar ? [k % 2 ? 14 : 0, k % 2 ? 0.88 : 1, 0] : VAR[k % VAR.length];
  if (Array.isArray(yaw)) { const off = k % 2 ? 0.1 : 0; const fx = yaw.map((q, i) => i === 1 ? q : q + (focusPos(focus, p.t0)[i] - q) * off);
    SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov, dist: Math.hypot(...fx.map((q, i) => q - focusPos(focus, p.t0)[i])), k }); continue; }
  const ch = focus === 'b' || focus === 'bh' ? hB : hA;  // 'am' = Mitte Körper/Kopf
  const rel = typeof focus === 'string' && focus !== 'AB' ? ch(p.t0 + 0.001).rot * 180 / PI : 0;
  const s = { t0: p.t0, t1: p.t1, focus, yaw: yaw + rel + v[0], dist: dist * v[1], el: Math.max(-12, el + v[2]), fov, dir: (SHOTS.length % 2 ? 1 : -1) };
  const f0 = focusPos(focus, s.t0 + 0.001), f1 = focusPos(focus, s.t1 - 0.01);
  let ok = false; const y0 = s.yaw;
  for (const [del, dm] of [[0, 1], [10, 1], [0, 1.2], [20, 1], [10, 0.85], [30, 1.2], [-5, 0.8], [35, 1.4]]) {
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
  if (s.fixed) { const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - s.fixed[0], ft[2] - s.fixed[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, s.dist / 6);
    const pos = [s.fixed[0] + d0[0] * 0.07 * u - side * d0[1] / L * 0.35 * sc * u, s.fixed[1] - 0.05 * u, s.fixed[2] + d0[1] * 0.07 * u + side * d0[0] / L * 0.35 * sc * u]; return { pos, target: ft, fov: s.fov, dist: s.dist }; }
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
  s.ramp = rampAt(t);
  // Matsch (Regen) – verschwindet unter dem Kies
  s.rain = t >= RAIN[0] && t < RAIN[1] ? 1 : 0;
  s.mud = R(t, 24.3, 26.1); s.puddle = R(t, 25.2, 26.2);
  s.hayPile = t >= 35.4 && t < 41.82 ? 1 - R(t, 39.6, 40.3) : 0;
  // Offenstall
  s.found = R(t, 12.0, 12.85);
  s.sPosts = Array.from({ length: 8 }, (_, k) => R(t, 13.3 + k * 0.1, 13.75 + k * 0.1));
  s.back = Array.from({ length: 6 }, (_, k) => R(t, 14.45 + k * 0.12, 14.75 + k * 0.12));
  s.beams = R(t, 15.15, 15.45);
  s.roof = R(t, 15.5, 16.0);
  s.straw = R(t, 17.9, 19.0);
  // Paddock
  s.kies = R(t, 29.7, 30.8); s.sand = R(t, 30.95, 31.95);
  s.pPosts = U(t, 32.4, 33.25); s.pRails = U(t, 33.0, 33.75); s.gate = R(t, 33.6, 33.8);
  // Heuraufe
  s.rBase = R(t, 41.95, 42.35); s.rPosts = [0, 1, 2, 3].map(k => R(t, 42.35 + k * 0.1, 42.75 + k * 0.1)); s.rHay = R(t, 42.9, 43.35) * (1 - 0.35 * R(t, 47.2, 48.8));
  s.rRoof = R(t, 43.3, 43.8); s.rNet = [0, 1, 2, 3].map(k => R(t, 44.1 + k * 0.1, 44.45 + k * 0.1));
  // Wasser
  s.bucket = t >= 50.5 && t < 54.498 ? R(t, 50.6, 50.9) : 0; s.bucketW = 1 - R(t, 53.1, 54.1);
  s.trogLegs = R(t, 54.75, 55.1); s.trog = R(t, 55.0, 55.4); s.pipe = R(t, 55.9, 56.3); s.trogW = R(t, 56.6, 57.25);
  // Weide
  s.wPosts = U(t, 72.4, 73.35); s.wBands = U(t, 73.45, 74.5); s.gateOpen = R(t, 74.0, 74.6);
  s.wBeams = [0, 1, 2, 3].map(k => R(t, 75.0 + k * 0.12, 75.3 + k * 0.12)); s.wSand = R(t, 75.9, 76.9);
  s.trail = t >= 7.0 && t < 10.054 ? 0.45 + 0.55 * U(t, 7.0, 9.7) : 0;
  s.timelapse = U(t, 47.218, 48.797) * (t < 49.18 ? 1 : 0);
  // Pferde + Kamera
  s.a = hA(t); s.b = hB(t);
  s.cam = camAt(t);
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', F = [540, 640];
  lab(3.9, 5.25, { text: '23 h am Tag', sub: 'in der Box', screen: F, color: RED, scale: 1.1 });
  lab(5.25, 6.95, { text: 'allein', sub: 'kaum Bewegung', screen: F, color: RED, scale: 1.15 });
  lab(8.0, 9.95, { text: 'viele km', sub: 'jeden Tag', screen: F, color: GRN, scale: 1.2 });
  lab(12.3, 13.15, { text: 'Fundament', screen: F, scale: 1.1 });
  lab(13.5, 14.35, { text: 'Pfosten', screen: F, scale: 1.15 });
  lab(14.75, 15.5, { text: 'Rückwand', screen: F, scale: 1.1 });
  lab(15.55, 16.15, { text: 'Dach', screen: F, scale: 1.2 });
  lab(16.25, 17.3, { text: 'vorne offen', screen: F, color: GRN, scale: 1.1 });
  lab(18.25, 19.6, { text: 'Stroh', sub: 'Liegehalle', screen: F, scale: 1.15 });
  lab(20.1, 21.75, { text: 'rein + raus', sub: 'wann es will', screen: F, color: GRN, scale: 1.05 });
  lab(25.4, 26.3, { text: 'Matsch', screen: F, color: '#d9a56a', scale: 1.3 });
  lab(26.9, 28.15, { text: 'Hufe:', sub: 'weich + krank', screen: F, color: RED, scale: 1.15 });
  lab(30.05, 30.95, { text: 'Kies', screen: F, scale: 1.25 });
  lab(31.55, 32.35, { text: 'Sand', screen: F, scale: 1.25 });
  lab(33.0, 33.8, { text: 'Holzzaun', screen: F, scale: 1.15 });
  lab(36.85, 38.6, { text: '16 h', sub: 'fressen am Tag', screen: F, color: GRN, scale: 1.25 });
  lab(39.15, 40.1, { text: 'nur 2× Heu', screen: F, scale: 1.1 });
  lab(40.15, 41.75, { text: 'Magen leer', screen: F, color: RED, scale: 1.2 });
  lab(43.3, 44.05, { text: 'mit Dach', screen: F, scale: 1.1 });
  lab(44.15, 45.1, { text: 'enges Netz', screen: F, scale: 1.1 });
  lab(45.95, 47.1, { text: 'langsam', sub: 'zupfen', screen: F, color: GRN, scale: 1.15 });
  lab(47.4, 49.1, { text: 'den ganzen Tag', screen: F, color: GRN, scale: 1.05 });
  lab(51.75, 53.0, { text: '50 L', sub: 'am Tag', screen: F, color: BLUE, scale: 1.3 });
  lab(53.7, 54.45, { text: 'leer', screen: F, color: RED, scale: 1.3 });
  lab(56.3, 57.35, { text: 'füllt sich', sub: 'selbst nach', screen: F, color: BLUE, scale: 1.1 });
  lab(62.05, 62.95, { text: 'Herdentier', screen: F, color: GRN, scale: 1.15 });
  lab(63.0, 64.5, { text: 'allein', sub: 'nie sicher', screen: F, color: RED, scale: 1.15 });
  lab(66.55, 67.2, { text: 'eins schläft', screen: F, color: BLUE, scale: 1.05 });
  lab(67.3, 68.55, { text: 'eins passt auf', screen: F, color: GRN, scale: 1.0 });
  lab(69.4, 70.65, { text: 'kein Gras', screen: F, color: RED, scale: 1.25 });
  lab(72.6, 73.4, { text: 'Pfosten', screen: F, scale: 1.15 });
  lab(73.55, 74.65, { text: '2 Reihen Band', screen: F, scale: 1.05 });
  lab(76.15, 77.2, { text: 'weicher Sand', screen: F, scale: 1.1 });
  lab(77.7, 79.3, { text: 'wälzen', sub: 'jeden Tag', screen: F, color: GRN, scale: 1.15 });
  [[21.827, 23.3, 'Offenstall'], [33.832, 35.35, 'Paddock'], [49.18, 50.5, 'Heuraufe'], [57.4, 59.1, 'Tränke'], [79.389, 80.45, 'Weide']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: 1.25 }));
  s.labels = Lb.filter(l => l.text);
  // Nils 10.12.: Titel erst, wenn der Satz gesprochen wird („Aber dein Pferd braucht KEINE Box“)
  s.title = UD(t, 1.58, 1.76, 4.0, 4.3); s.titleK = U(t, 1.58, 1.9);
  s.zzz = t >= 66.026 && t < 68.639 ? 1 : 0;
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
