// Tier-Doku #19 – Rennmaus: Timeline (Zeiten = Roh-Voice-over words.json; Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { FY, G, GI, TB, TF0, SURF, GT, TOP, SLAB, TUN, SAND, GNAW, RACK, HAY, HOUSE, CART, TT, CAGE, BOX, ROOM } from './rennmaus.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const POLL_T = 66.363;                // „Welches Tier soll als nächstes einziehen?“
export const END_T = 71.413;                 // „Folg mir …“
export const DURATION = 73.468 + 0.27;
export const EVE_T = 56.958;                 // „Zum Schluss …“ – ab hier Abend
export const OUTSIDE = [56.958, 58.166];     // Außen-Totale: Bergdorf in der Dämmerung
export const FILL = [21.5, 23.35];           // Buddelschicht steigt
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
const BY = TT + 0.013;                                     // Boden in der Transportbox
const bx = l => [BOX.x + 0.969 * l, BOX.z - 0.247 * l];    // Box-lokales x → Welt (Box um +0,25 rad gedreht)
const BOXROT = 1.82;                                       // Blickrichtung aus der Boxtür
const CL = TT + 0.04;                                      // Einstreu im Gitterkäfig
const TZ = GI.z1 - SLAB / 2 + 0.001;                       // Gang-Mitte (Tiefe) in der Scheibe
const tunY = py => TB + 0.002 + py - 0.035;
// Punkt auf dem Gang (u = 0..10, Index in TUN) → [x, y, rot, pitch]
const tunP = u => { const i = Math.max(0, Math.min(TUN.length - 2, Math.floor(u))), f = u - i, a = TUN[i], b = TUN[i + 1];
  const x = lerp(a[0], b[0], f), y = lerp(a[1], b[1], f), dx = b[0] - a[0], dy = b[1] - a[1];
  return [x, tunY(Math.min(y, 0.35)), dx >= 0 ? PI / 2 : -PI / 2, Math.atan2(dy, Math.abs(dx)) * 0.8]; };
const TK = (t, u, o = {}) => { const [x, y, rot, pitch] = tunP(u); return { t, x, y, z: TZ, rot, pitch, ...o }; };

// ---------------- Rennmäuse ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const HIDE = (t, o = {}) => K(t, 0, -50, 0, { show: 0, ...o });
const A1 = [
  // Einzug: in der Transportbox, Tür klappt auf, hoppelt auf den Tisch
  K(0, ...[bx(-0.06)[0]], BY, bx(-0.06)[1], { rot: BOXROT, sniff: 1 }), K(0.45, bx(-0.04)[0], BY, bx(-0.04)[1], { rot: BOXROT, look: 0.2 }),
  K(1.15, bx(0.26)[0], TT, bx(0.26)[1], { rot: BOXROT, walk: 1 }), K(1.95, bx(0.3)[0], TT, bx(0.3)[1], { rot: BOXROT + 0.4, rear: 0.6, look: -0.2 }),
  // Hook: vor dem Gitterkäfig, Männchen, schaut in die Kamera
  K(2.009, 0.6, TT, 0.06, { tp: true, rot: 0.15, rear: 0.9, look: 0.1 }), K(4.5, 0.6, TT, 0.06, { rot: 0.1, rear: 0.9, look: -0.25, sniff: 1 }),
  // im Käfig: scharrt die Einstreu raus (nach +x durch die Stäbe)
  K(4.598, 0.6, CL, -0.2, { tp: true, rot: -PI / 2 + 0.1, dig: 1 }), K(6.85, 0.6, CL, -0.2, { rot: -PI / 2 + 0.05, dig: 1 }),
  // nagt an den Stäben (Front)
  K(6.896, 0.72, CL, -0.105, { tp: true, rot: 0, rear: 1, chew: 1, headX: 0.1 }), K(8.35, 0.72, CL, -0.105, { rot: 0.05, rear: 1, chew: 1, headX: 0.12 }),
  // Käfig verschwindet: sitzt auf dem Tisch, schaut zur Wand
  K(8.417, 0.55, TT, -0.3, { tp: true, rot: PI + 0.5, rear: 0.9, lookUp: 0.3 }), K(10.6, 0.55, TT, -0.3, { rot: PI + 0.45, rear: 0.9, lookUp: 0.35, sniff: 1 }),
  HIDE(10.67), HIDE(15.2),
  // „Das ist das Glasgehege“: im Becken auf dünner Einstreu
  K(15.255, -0.62, TF0, -2.06, { tp: true, rot: 0.2, sniff: 1 }), K(16.0, -0.55, TF0, -2.0, { rot: 0.5, walk: 1 }), K(16.75, -0.5, TF0, -1.98, { rot: 0.4, rear: 0.7, look: 0.2 }),
  // „graben in der Wüste“: scharrt in der Ecke, kommt nicht tief
  K(17.624, -1.06, TF0, -2.25, { tp: true, rot: -2.3, dig: 1 }), K(19.45, -1.06, TF0, -2.25, { rot: -2.35, dig: 1 }),
  K(19.6, -0.98, TF0, -2.18, { rot: 0.9, walk: 1 }), K(20.4, -0.55, TF0, -1.95, { rot: 1.0, walk: 1 }), K(20.6, -0.5, TF0, -1.93, { rot: 0.4, sad: 0.6, look: -0.2 }),
  K(20.6, -0.3, TF0, -1.9, { rot: 0.35, sad: 1, look: 0.15 }), K(21.15, -0.3, TF0, -1.9, { rot: 0.35, sad: 1, look: 0.2 }),
  HIDE(21.188), HIDE(24.95),
  // Gänge an der Scheibe: läuft durch die Röhre (Stufe 1, dann 2)
  TK(25.008, 0.6, { tp: true, walk: 1 }), TK(26.75, 5.4, { walk: 1 }),
  // „Das ist die Buddelschicht“: schaut aus dem Eingang oben
  K(26.796, -0.95, SURF + 0.0, -1.95, { tp: true, rot: 0.4, rear: 0.8, look: 0.2 }), K(28.25, -0.95, SURF, -1.95, { rot: 0.45, rear: 0.8, look: -0.2, sniff: 1 }),
  // nie allein: sitzt allein in der Mitte, traurig
  K(29.095, -0.62, SURF, -2.05, { tp: true, rot: 0.1, sad: 1 }), K(31.1, -0.62, SURF, -2.05, { rot: 0.05, sad: 1, look: 0.2 }),
  // Bruder kommt: schaut zum Karton
  K(31.138, -0.7, SURF, -2.0, { tp: true, rot: 1.2, rear: 0.7, look: 0.1 }), K(32.45, -0.7, SURF, -2.0, { rot: 1.1, rear: 0.7, sniff: 1, look: -0.1 }),
  // zu zweit graben: im Gang (außen), dann oben beide scharren
  TK(32.914, 4.8, { tp: true, walk: 1 }), TK(34.9, 6.6, { walk: 1 }),
  // Fell fettig: putzt sich
  K(34.935, -0.6, SURF, -2.02, { tp: true, rot: 0.25, rear: 0.85, groom: 1 }), K(36.5, -0.6, SURF, -2.02, { rot: 0.3, rear: 0.85, groom: 1 }),
  // Schale + Sand kommen: sitzt daneben
  K(36.548, -0.99, SURF, -2.2, { tp: true, rot: 0.6, look: 0.1 }), K(38.8, -0.99, SURF, -2.2, { rot: 0.5, rear: 0.5, sniff: 1 }),
  // wälzt sich im Sand
  K(38.859, SAND.x, SURF + 0.028, SAND.z, { tp: true, rot: 0.5, roll: 1 }), K(41.8, SAND.x, SURF + 0.028, SAND.z, { rot: 0.6, roll: 1 }),
  // Zähne: Nahaufnahme, nagt
  K(42.179, -0.6, SURF, -2.03, { tp: true, rot: 0.1, rear: 0.6, chew: 1 }), K(43.7, -0.6, SURF, -2.03, { rot: 0.12, rear: 0.6, chew: 1 }),
  // Äste + Korkröhre kommen: schaut zu
  K(43.782, -0.92, SURF, -1.97, { tp: true, rot: -1.6, look: -0.2 }), K(46.2, -0.92, SURF, -1.97, { rot: -1.7, look: -0.3, sniff: 1 }),
  // Nage-Ecke: nagt am Ast
  K(46.347, GNAW.x + 0.13, SURF, GNAW.z + 0.04, { tp: true, rot: -2.2, rear: 0.75, chew: 1, headX: 0.05 }), K(47.6, GNAW.x + 0.13, SURF, GNAW.z + 0.04, { rot: -2.25, rear: 0.75, chew: 1 }),
  // sucht Futter: schnuppert + scharrt
  K(48.449, -0.75, SURF, -2.0, { tp: true, rot: 0.6, sniff: 1, walk: 0.5 }), K(49.6, -0.62, SURF, -1.98, { rot: 1.2, sniff: 1, walk: 0.5 }), K(50.85, -0.62, SURF, -1.98, { rot: 1.3, dig: 0.8 }),
  // Heuraufe + Körner: schaut zu
  K(51.444, -0.31, SURF, -2.08, { tp: true, rot: PI + 0.35, rear: 0.8, lookUp: 0.3 }), K(54.45, -0.31, SURF, -2.08, { rot: PI + 0.3, rear: 0.8, lookUp: 0.25, sniff: 1 }),
  // Futterstelle: frisst an der Raufe
  K(54.799, RACK.x + 0.05, SURF, RACK.z + 0.09, { tp: true, rot: PI + 0.1, rear: 1, chew: 1, lookUp: 0.15 }), K(56.1, RACK.x + 0.05, SURF, RACK.z + 0.09, { rot: PI + 0.15, rear: 1, chew: 1, lookUp: 0.15 }),
  HIDE(56.958),
  // müde neben dem Bauplatz
  K(58.166, -0.6, SURF, -2.12, { tp: true, rot: 0.6, sleep: 0.35, sad: 0.3 }), K(59.12, -0.6, SURF, -2.12, { rot: 0.65, sleep: 0.3, sad: 0.3 }),
  // Haus-Bau: schaut zu
  K(59.164, -0.6, SURF, -2.12, { rot: 0.65, look: 0.1, sleep: 0.2 }), K(62.2, -0.5, SURF, -2.08, { rot: 0.8, look: -0.1, sniff: 1 }),
  // buddeln das Haus ein
  K(62.276, HOUSE.x - 0.27, SURF, HOUSE.z - 0.12, { tp: true, rot: 0.9, dig: 1 }), K(63.8, HOUSE.x - 0.27, SURF, HOUSE.z - 0.12, { rot: 0.95, dig: 1 }),
  // schlafen im Haus (Querschnitt an der Scheibe)
  K(63.855, HOUSE.x - 0.052, SURF + 0.028, HOUSE.z - 0.012, { tp: true, rot: 0.45, curl: 1, sleep: 1 }), K(65.3, HOUSE.x - 0.052, SURF + 0.028, HOUSE.z - 0.012, { rot: 0.45, curl: 1, sleep: 1 }),
  HIDE(POLL_T, { tp: true }),
  // Abspann: beide Köpfe nebeneinander auf der Buddelschicht
  K(END_T, -0.9, SURF, -2.0, { tp: true, rot: 0.25, look: -0.1 }), K(DURATION, -0.9, SURF, -2.0, { rot: 0.15, look: 0.12, lookUp: 0.08 }),
];
const A2 = [
  HIDE(0), HIDE(31.1),
  // Bruder steigt aus dem Karton
  K(31.138, CART.x, SURF + 0.006, CART.z, { tp: true, rot: -1.4, rear: 0.0, show: 1, inBox: 1 }), K(31.7, CART.x, SURF + 0.006, CART.z, { rot: -1.4, rear: 0.9, inBox: 1, look: 0.2 }),
  K(32.15, CART.x - 0.04, SURF + 0.07, CART.z + 0.01, { rot: -1.4, rear: 0.3 }), K(32.45, CART.x - 0.16, SURF, CART.z + 0.03, { rot: -1.5, walk: 1 }),
  TK(32.914, 2.4, { tp: true, walk: 1 }), TK(34.9, 4.0, { walk: 1 }),
  K(34.935, -0.42, SURF, -2.15, { tp: true, rot: -0.6, sniff: 1 }), K(36.5, -0.42, SURF, -2.15, { rot: -0.55, look: 0.2 }),
  K(36.548, -0.72, SURF, -2.2, { tp: true, rot: -0.6, rear: 0.4 }), K(38.8, -0.72, SURF, -2.2, { rot: -0.65, rear: 0.6, look: 0.1 }),
  K(38.859, SAND.x + 0.2, SURF, SAND.z + 0.04, { tp: true, rot: -1.6, rear: 0.7, look: 0.1 }), K(41.8, SAND.x + 0.2, SURF, SAND.z + 0.04, { rot: -1.65, rear: 0.7, look: -0.1, sniff: 1 }),
  K(42.179, -0.48, SURF, -2.2, { tp: true, rot: -0.5, groom: 1, rear: 0.7 }), K(43.7, -0.48, SURF, -2.2, { rot: -0.5, groom: 1, rear: 0.7 }),
  K(43.782, -0.6, SURF, -2.12, { tp: true, rot: -2.0, rear: 0.5 }), K(46.2, -0.6, SURF, -2.12, { rot: -2.05, rear: 0.6, sniff: 1 }),
  // schaut aus der Korkröhre
  K(46.347, GNAW.x + 0.2, SURF + 0.006, GNAW.z + 0.085, { tp: true, rot: 1.92, sniff: 1, look: 0.1 }), K(47.6, GNAW.x + 0.2, SURF + 0.006, GNAW.z + 0.085, { rot: 1.92, sniff: 1, look: -0.15 }),
  K(48.449, -0.45, SURF, -2.12, { tp: true, rot: -0.4, dig: 0.7 }), K(50.85, -0.45, SURF, -2.12, { rot: -0.45, dig: 0.7 }),
  K(51.444, -0.5, SURF, -2.08, { tp: true, rot: PI - 0.35, rear: 0.7, lookUp: 0.3 }), K(54.45, -0.5, SURF, -2.08, { rot: PI - 0.4, rear: 0.7, lookUp: 0.3 }),
  // wühlt im Heuhaufen nach Körnern
  K(54.799, HAY.x - 0.1, SURF + 0.004, HAY.z + 0.05, { tp: true, rot: 2.0, dig: 0.8, sniff: 1 }), K(56.1, HAY.x - 0.1, SURF + 0.004, HAY.z + 0.05, { rot: 2.05, dig: 0.8, chew: 0.5 }),
  HIDE(56.958),
  K(58.166, -0.8, SURF, -2.18, { tp: true, rot: 0.5, sleep: 0.5, curl: 0.3 }), K(59.12, -0.8, SURF, -2.18, { rot: 0.55, sleep: 0.45, curl: 0.3 }),
  K(59.164, -0.8, SURF, -2.18, { rot: 0.6, rear: 0.3, sleep: 0.3 }), K(62.2, -0.75, SURF, -2.05, { rot: 1.05, rear: 0.5, sniff: 1 }),
  K(62.276, HOUSE.x + 0.22, SURF, HOUSE.z - 0.2, { tp: true, rot: -0.6, dig: 1 }), K(63.8, HOUSE.x + 0.22, SURF, HOUSE.z - 0.2, { rot: -0.6, dig: 1 }),
  K(63.855, HOUSE.x + 0.052, SURF + 0.028, HOUSE.z - 0.02, { tp: true, rot: -0.5, curl: 1, sleep: 1 }), K(65.3, HOUSE.x + 0.052, SURF + 0.028, HOUSE.z - 0.02, { rot: -0.5, curl: 1, sleep: 1 }),
  HIDE(POLL_T, { tp: true }),
  K(END_T, -0.8, SURF, -2.03, { tp: true, rot: -0.3, look: 0.12 }), K(DURATION, -0.8, SURF, -2.03, { rot: -0.15, look: -0.1 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['tunnel', 'walk', 'rear', 'dig', 'sniff', 'look', 'lookUp', 'chew', 'sad', 'sleep', 'curl', 'groom', 'roll', 'show', 'headX', 'pitch', 'inBox'];
const DEF = { show: 1, sniff: 0.35 };
function animAt(A, t, seed) {
  let i = A.findIndex(k => k.t > t); if (i < 0) i = A.length;
  const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t), seed };
  let x, y, z, rot;
  if (i >= A.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = a.y; z = a.z; rot = a.rot || 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  // im Gang: Höhe + Neigung folgen der Röhre
  if (Math.abs(z - TZ) < 1e-6 && out.show) { const xs = TUN.map(p => p[0]); let uu = 0; for (let k = 0; k < xs.length - 1; k++) if (x >= Math.min(xs[k], xs[k + 1]) - 1e-6 && x <= Math.max(xs[k], xs[k + 1]) + 1e-6) { uu = k + (x - xs[k]) / ((xs[k + 1] - xs[k]) || 1); break; }
    const p = tunP(uu); y = p[1] - 0.004; out.pitch = p[3]; rot = p[2]; out.tunnel = 1; out.headX = 0.3; out.rear = 0; out.sad = 0.6; }
  return { ...out, x, y, z, rot };
}
export const gerAt = t => animAt(A1, t, 0);
export const ger2At = t => animAt(A2, t, 2.1);
export function headPos(c) { const up = c.rear || 0; return [c.x + Math.sin(c.rot) * (0.055 - up * 0.025), c.y + 0.05 + up * 0.04, c.z + Math.cos(c.rot) * (0.055 - up * 0.025)]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = f[0] === 'b' ? ger2At(t) : gerAt(t);
  if (f.length > 1 && f[1] === 'h') return headPos(a);
  return [a.x, a.y + 0.035, a.z];
}

// ---------------- Kamera (feste Positionen; was im Gehege passiert, wird IM Gehege gefilmt) ----------------
// [t, ziel, [x,y,z], fov];  IN(x, y) = Innenkamera hinter der Frontscheibe (absolute Höhe y)
const IN = (x, y) => [x, y, 'IN'];
const IB = (x, y) => [x, y, 'IB'];   // Innenkamera an der Rückscheibe, schaut nach vorne
const GCX = (G.x0 + G.x1) / 2, GCZ = (G.z0 + G.z1) / 2;
const S1 = SURF;
const MAIN = [
  // Einzug: Box auf dem Couchtisch
  [0.0, [BOX.x + 0.08, TT + 0.07, BOX.z], [1.05, FY + 0.95, 0.75], 44], [0.6, 'ah', [0.62, TT + 0.09, 0.32], 40],
  // Hook: vor dem Käfig, Gesicht
  [2.009, 'ah', [0.62, TT + 0.08, 0.42], 40], [3.2, 'ah', [0.98, TT + 0.16, 0.3], 44],
  // im Käfig scharren (Innenansicht von der Seite), Streu fliegt raus
  [4.598, 'ah', [0.47, CL + 0.12, -0.08], 54], [5.561, [0.82, TT + 0.06, -0.2], [1.3, TT + 0.25, 0.25], 46],
  // nagt an den Stäben: von vorne außen
  [6.896, 'ah', [0.74, CL + 0.07, 0.12], 40], [7.6, 'ah', [0.55, CL + 0.12, 0.08], 44],
  // Käfig weg, Blick zur leeren Rückwand
  [8.417, [0.6, TT + 0.1, -0.26], [1.0, TT + 0.26, 0.3], 50], [9.311, [-0.6, FY + 0.85, -2.2], [0.95, TT + 0.22, 0.2], 52],
  // Bau
  [10.67, [GCX, FY + 0.45, GCZ], [0.45, FY + 1.15, -0.55], 52], [11.35, [GCX, FY + 0.6, GCZ], [-1.6, FY + 0.95, -0.9], 52],
  [12.028, [GCX, TB + 0.25, GCZ], [0.3, TB + 0.55, -0.85], 52], [12.8, [GCX, TB + 0.25, GCZ], [-1.55, TB + 0.6, -1.0], 50],
  [13.433, [GCX, GT + 0.1, GCZ], [0.25, GT + 0.55, -0.7], 54], [14.3, [GCX, GT + 0.15, GCZ], [-1.45, GT + 0.4, -0.9], 54],
  // Das ist das Glasgehege
  [15.255, [GCX, FY + 0.95, GCZ], [0.75, FY + 1.35, -0.35], 52], [15.9, 'ah', IN(-0.75, TF0 + 0.12), 52],
  // graben in der Wüste
  [17.624, 'ah', IN(-0.95, TF0 + 0.1), 50], [18.6, 'a', IN(-0.6, TF0 + 0.2), 58],
  [19.516, 'a', IN(-0.3, TF0 + 0.12), 50], [20.3, 'ah', IN(-0.35, TF0 + 0.08), 44],
  // Befüllen: von außen, Streu steigt an der Scheibe
  [21.188, [GCX, TB + 0.22, GCZ], [-0.2, TB + 0.45, -1.05], 50], [22.0, [GCX, TB + 0.25, GCZ], [-1.3, TB + 0.5, -1.2], 50],
  [23.034, [GCX, TB + 0.25, G.z1], [-0.45, TB + 0.3, -1.05], 54], [23.8, [GCX, S1 + 0.03, GCZ], IN(-0.35, S1 + 0.18), 62],
  // Gänge an der Scheibe (außen, nah)
  [25.008, [-0.62, TB + 0.21, TZ], [-0.6, TB + 0.23, -0.98], 46],
  // Das ist die Buddelschicht: ganzes Becken von vorne
  [26.796, [GCX, TB + 0.32, G.z1], [-0.5, TB + 0.42, -0.62], 50], [27.6, 'ah', IN(-0.75, S1 + 0.1), 46],
  // nie allein
  [29.095, 'ah', IN(-0.62, S1 + 0.1), 44], [29.9, 'a', IN(-0.95, S1 + 0.2), 58],
  // Bruder aus dem Karton
  [31.138, [CART.x, S1 + 0.07, CART.z], IN(-0.3, S1 + 0.2), 54], [31.742, 'bh', IN(-0.6, S1 + 0.13), 48],
  // zu zweit graben: Gänge außen, dann oben
  [32.914, [-0.55, TB + 0.2, TZ], [-0.55, TB + 0.23, -0.95], 54],
  // Fell fettig
  [34.935, 'ah', IN(-0.6, S1 + 0.09), 40], [35.7, 'ah', IN(-0.75, S1 + 0.08), 42],
  // Sandbad entsteht
  [36.548, [SAND.x, S1 + 0.03, SAND.z], IN(-0.75, S1 + 0.26), 60], [37.431, [SAND.x, S1 + 0.02, SAND.z], IN(-1.0, S1 + 0.22), 58],
  // wälzen
  [38.859, [SAND.x, S1 + 0.05, SAND.z], IN(-0.85, S1 + 0.15), 50], [39.5, [SAND.x, S1 + 0.05, SAND.z], IN(-1.05, S1 + 0.13), 48],
  // Das ist das Sandbad
  [40.519, [SAND.x + 0.06, S1 + 0.04, SAND.z], IN(-0.6, S1 + 0.15), 54], [41.15, [SAND.x, S1 + 0.05, SAND.z], IN(-1.02, S1 + 0.1), 48],
  // Zähne
  [42.179, 'ah', IN(-0.6, S1 + 0.08), 36], [42.9, 'ah', IN(-0.66, S1 + 0.06), 38],
  // Äste + Korkröhre
  [43.782, [GNAW.x + 0.1, S1 + 0.08, GNAW.z + 0.05], IN(-0.78, S1 + 0.17), 54], [44.536, [GNAW.x + 0.1, S1 + 0.08, GNAW.z + 0.04], IN(-0.68, S1 + 0.25), 62],
  [45.233, [GNAW.x + 0.1, S1 + 0.05, GNAW.z + 0.08], IN(-0.72, S1 + 0.25), 66],
  // Das ist die Nage-Ecke
  [46.347, [GNAW.x + 0.1, S1 + 0.08, GNAW.z + 0.08], IN(-0.75, S1 + 0.16), 56], [47.0, 'ah', IN(-0.95, S1 + 0.1), 42],
  // Futter suchen
  [48.449, 'ah', IN(-0.5, S1 + 0.09), 44], [49.5, 'a', IN(-0.85, S1 + 0.16), 54],
  // Heuraufe + Körner
  [51.444, [RACK.x, RACK.y + 0.0, RACK.z], IN(-0.45, S1 + 0.24), 60], [52.141, [RACK.x, RACK.y + 0.02, RACK.z], IN(-0.33, S1 + 0.22), 58],
  [53.151, [HAY.x, S1 + 0.03, HAY.z], IN(-0.42, S1 + 0.25), 58], [53.719, [HAY.x, S1 + 0.02, HAY.z], IN(-0.36, S1 + 0.23), 54],
  // Das ist die Futterstelle
  [54.799, [RACK.x, S1 + 0.1, RACK.z + 0.06], IN(-0.65, S1 + 0.22), 58], [55.45, 'ah', IN(-0.25, S1 + 0.12), 48],
  // Abend: Außen-Totale über das Dorf
  [OUTSIDE[0], [1.5, 3.2, 0], [26, 11, 14], 58],
  // müde, Haus-Bau
  [58.166, 'ah', IN(-0.6, S1 + 0.11), 48],
  [59.164, [HOUSE.x, S1 + 0.03, HOUSE.z], IB(-0.25, S1 + 0.2), 50], [60.151, [HOUSE.x, S1 + 0.06, HOUSE.z], IB(-0.1, S1 + 0.17), 50],
  [61.068, [HOUSE.x, S1 + 0.09, HOUSE.z], IB(-0.32, S1 + 0.25), 50],
  // einbuddeln
  [62.276, [HOUSE.x, S1 + 0.08, HOUSE.z - 0.04], IB(-0.78, S1 + 0.26), 52], [62.9, [HOUSE.x, S1 + 0.08, HOUSE.z], [HOUSE.x + 0.35, S1 + 0.32, -1.5], 50],
  // Das ist das Schlafhaus: Querschnitt durch die Scheibe
  [63.855, [HOUSE.x, S1 + 0.06, HOUSE.z], [HOUSE.x + 0.02, S1 + 0.1, -1.3], 36], [64.5, [HOUSE.x, S1 + 0.08, HOUSE.z], [HOUSE.x - 0.25, S1 + 0.22, -1.2], 40],
  [POLL_T, [0, -100 + 0.16, 0], [0, -100 + 0.36, 1.95], 33],
  // Abspann: beide Köpfe nebeneinander
  [END_T, [-0.86, S1 + 0.06, -2.02], IN(-0.86, S1 + 0.09), 46], [72.4, 'bh', IN(-0.72, S1 + 0.09), 44],
];
export const SHOTS = [];
export const HARD = [...new Set([...A1.filter(k => k.tp).map(k => k.t), ...A2.filter(k => k.tp).map(k => k.t), OUTSIDE[0], OUTSIDE[1], POLL_T, END_T, 21.188, 25.008])].filter(h => h > 0).sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT);
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
const IX = [GI.x0 + 0.03, GI.x1 - 0.03], IZ = [GI.z0 + 0.02, GI.z1 - 0.012];
export const surfAt = t => (t >= FILL[0] ? SURF : TF0);
export const inGeh = p => p[0] > GI.x0 && p[0] < GI.x1 && p[2] > GI.z0 && p[2] < GI.z1 + 0.003 && p[1] > TB && p[1] < TOP;
for (const p of PLAN) {
  const [, focus, pos0, fov] = MAIN[p.mi];
  const isIn = pos0[2] === 'IN' || pos0[2] === 'IB';
  const f0 = focusPos(focus, p.t0 + 0.001);
  let fx;
  if (isIn) { const xo = p.k % 2 ? (pos0[0] > f0[0] ? -0.05 : 0.05) : 0; fx = [Math.max(IX[0], Math.min(IX[1], pos0[0] + xo)), pos0[1] + (p.k % 2 ? 0.02 : 0), pos0[2] === 'IB' ? GI.z0 + 0.025 : GI.z1 - 0.018]; }
  else { const off = p.k % 2 ? 0.1 : 0; fx = pos0.map((q, i) => i === 1 ? q : q + (f0[i] - q) * off); }
  SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov, isIn, k: p.k });
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const ft = focusPos(s.focus, t);
  const base = s.fixed;
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12 * (s.isIn ? 0.25 : 1);
  let pos = [base[0] + d0[0] * 0.08 * u - side * d0[1] / L * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.08 * u + side * d0[0] / L * sc * u];
  if (s.isIn) pos = [Math.max(IX[0], Math.min(IX[1], pos[0])), Math.min(TOP - 0.03, Math.max(surfAt(t) + 0.035, pos[1])), Math.max(IZ[0], Math.min(IZ[1], pos[2]))];
  return { pos, target: ft, fov: s.fov, dist, inT: s.isIn };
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
  // Einzug + Gitterkäfig
  s.boxDoor = R(t, 0.1, 0.45); s.box = t < 8.417 ? 1 : 0;
  s.cage = t < 8.417 ? 1 : 1 - R(t, 8.45, 8.8);
  s.spill = t < 4.598 ? 0 : R(t, 4.8, 6.9);
  s.fly = t >= 4.598 && t < 6.85 ? 1 : 0;
  // Glasgehege: Unterschrank, Türen, Becken, Glas, Gitter, Dach
  s.cab = R(t, 10.8, 11.3); s.cabDoors = [R(t, 11.35, 11.6), R(t, 11.5, 11.75)]; s.cabTop = R(t, 11.62, 11.85);
  s.tankBase = R(t, 12.05, 12.3); s.glass = [R(t, 12.45, 12.75), R(t, 12.3, 12.6), R(t, 12.6, 12.9), R(t, 12.75, 13.05)]; s.thin = R(t, 13.05, 13.3);
  s.grid = [R(t, 13.95, 14.2), R(t, 13.5, 13.75), R(t, 13.65, 13.9), R(t, 13.8, 14.05)]; s.roof = R(t, 14.25, 14.65);
  // Buddelschicht
  s.fill = R(t, FILL[0], FILL[1]); s.hay = [...Array(26)].map((_, k) => R(t, 23.4 + k * 0.022, 23.6 + k * 0.022));
  s.tun = t < 24.95 ? 0 : t < 32.914 ? 2 : 3;
  s.mounds = [t >= 24.95 ? 1 : 0, t >= 32.914 ? 1 : 0];
  // Bruder-Karton
  s.cart = t >= 31.138 && t < 32.914 ? R(t, 31.15, 31.4) : 0; s.cartFlaps = R(t, 31.35, 31.65);
  // Sandbad
  s.bowl = R(t, 37.35, 37.65); s.sandF = R(t, 38.0, 38.5); s.puff = t >= 38.859 && t < 41.84 ? 1 : 0;
  // Nage-Ecke
  s.branches = [R(t, 44.55, 44.8), R(t, 44.7, 44.95)]; s.kork = R(t, 45.25, 45.55);
  // Futterstelle
  s.rack = R(t, 52.15, 52.45); s.rackHay = R(t, 52.45, 52.8); s.hayPile = R(t, 53.3, 53.6);
  s.seeds = [...Array(9)].map((_, k) => R(t, 53.72 + k * 0.05, 53.9 + k * 0.05)); s.seedSink = R(t, 54.1, 54.45);
  // Schlafhaus
  s.hFloor = R(t, 59.5, 59.8); s.hWalls = [0, 1, 2, 3].map(k => R(t, 60.42 + k * 0.1, 60.7 + k * 0.1)); s.hRoof = R(t, 61.35, 61.7); s.dome = R(t, 62.5, 63.5);
  // Rennmäuse + Kamera
  s.a = gerAt(t); s.b = ger2At(t);
  s.dirt = (t >= 17.624 && t < 20.6) || (t >= 62.276 && t < 63.8) ? 1 : 0;
  s.cam = camAt(t);
  if (t >= POLL_T && t < END_T) s.cam = { pos: [0, -100 + 0.36, 1.95], target: [0, -100 + 0.16, 0], fov: 33, dist: 1.97 };
  s.outside = t >= OUTSIDE[0] && t < OUTSIDE[1] ? 1 : 0;
  s.eve = t >= EVE_T ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', F = [540, 640];
  lab(4.75, 6.75, { text: 'scharrt', sub: 'Einstreu raus', screen: F, color: RED, scale: 1.15 });
  lab(7.1, 8.35, { text: 'nagt', sub: 'an den Stäben', screen: F, color: RED, scale: 1.2 });
  lab(9.3, 10.6, { text: 'Gehege aus Glas', screen: F, color: BLUE, scale: 1.05 });
  lab(10.9, 11.95, { text: 'Unterschrank', screen: F, scale: 1.15 });
  lab(12.1, 13.3, { text: 'Glaswände', screen: F, color: BLUE, scale: 1.2 });
  lab(13.5, 15.0, { text: 'Gitteraufsatz', screen: F, color: ORA, scale: 1.1 });
  lab(17.8, 19.4, { text: 'graben gern', screen: F, color: ORA, scale: 1.15 });
  lab(19.5, 20.8, { text: 'lange Gänge', sub: 'unter der Erde', screen: F, color: GRN, scale: 1.1 });
  lab(21.8, 22.95, { text: 'Einstreu + Heu', screen: F, scale: 1.1 });
  lab(23.0, 24.3, { text: '40 cm', sub: 'hoch', screen: F, color: ORA, scale: 1.45 });
  lab(25.1, 26.6, { text: 'Gänge', sub: 'an der Scheibe', screen: F, color: GRN, scale: 1.2 });
  lab(29.3, 30.8, { text: 'nie allein', screen: F, color: RED, scale: 1.25 });
  lab(31.6, 32.45, { text: 'Bruder', sub: 'zieht mit ein', screen: F, color: GRN, scale: 1.2 });
  lab(33.0, 34.4, { text: 'zu zweit', sub: 'graben', screen: F, color: ORA, scale: 1.2 });
  lab(35.2, 36.45, { text: 'fettiges Fell', screen: F, color: RED, scale: 1.1 });
  lab(37.4, 38.6, { text: 'feiner Sand', screen: F, color: ORA, scale: 1.15 });
  lab(39.0, 40.2, { text: 'wälzen', sub: 'sich sauber', screen: F, color: BLUE, scale: 1.2 });
  lab(42.4, 43.7, { text: 'Zähne wachsen', sub: 'immer weiter', screen: F, color: RED, scale: 1.05 });
  lab(44.5, 45.2, { text: 'Äste', screen: F, scale: 1.3 });
  lab(45.25, 46.2, { text: 'Korkröhre', screen: F, color: ORA, scale: 1.2 });
  lab(48.7, 50.85, { text: 'Futter suchen', sub: 'selbst', screen: F, color: GRN, scale: 1.1 });
  lab(52.1, 53.1, { text: 'Heuraufe', screen: F, color: ORA, scale: 1.2 });
  lab(53.7, 54.5, { text: 'Körner', sub: 'im Heu', screen: F, color: GRN, scale: 1.2 });
  lab(57.2, 58.15, { text: 'Haus', sub: 'unter der Erde', screen: F, color: BLUE, scale: 1.15 });
  lab(59.45, 60.1, { text: 'Boden', screen: F, scale: 1.3 });
  lab(60.35, 61.0, { text: 'Wände', screen: F, scale: 1.3 });
  lab(61.2, 61.9, { text: 'Dach', screen: F, color: ORA, scale: 1.3 });
  lab(62.4, 63.7, { text: 'ganz', sub: 'eingebuddelt', screen: F, color: GRN, scale: 1.2 });
  [[15.255, 16.8, 'Glasgehege'], [26.796, 28.27, 'Buddelschicht'], [40.519, 41.84, 'Sandbad'], [46.347, 47.62, 'Nage-Ecke'], [54.799, 56.13, 'Futterstelle'], [63.855, 65.24, 'Schlafhaus']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 11 ? 1.0 : 1.15 }));
  s.labels = Lb.filter(l => l.text);
  // Titel (Nils 10.12.): erst beim Hook-Satz
  s.title = UD(t, 2.009, 2.18, 4.3, 4.55); s.titleK = U(t, 2.009, 2.33);
  // Abfrage: links Bartagame, rechts Frettchen
  s.poll = t >= POLL_T && t < END_T ? 1 : 0;
  s.pollA = UD(t, 68.35, 68.5, 68.95, 69.1); s.pollB = UD(t, 69.3, 69.45, 69.8, 69.95); s.pollC = R(t, 70.0, 70.3);
  s.pollT = toNew(t) - toNew(POLL_T);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard && !s.poll ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
