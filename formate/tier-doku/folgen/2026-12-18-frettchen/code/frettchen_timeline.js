// Tier-Doku #21 – Frettchen: Timeline (Zeiten = Roh-Voice-over words.json; Bewegung in Schnitt-Zeit)
import { lerp, smooth, clamp01 } from './engine_math.js';
import WRAW from './words.json' with { type: 'json' };
import WCUT from './words_cut.json' with { type: 'json' };
import { makeWarp, planShots } from './timewarp.js';
import { FY, ROOM, BOX, NAPF, CAGE, FEED, BOWLS, WATER, TILE_Y, TUBE, PLAT, BUD, HAM, HOUSE, SHELF, BOOT, FRONT } from './frettchen.js';
export const { toNew, U, R } = makeWarp(WRAW, WCUT);

export const POLL_T = 66.71;                 // „Welches Tier soll als nächstes einziehen?“
export const END_T = 71.70;                  // „Folg mir …“
export const DURATION = 73.515 + 0.27;
export const OUTSIDE = [23.05, 24.83];       // Außen-Totale: Friesenhaus an der Dorfstraße („eigenes Zimmer“)
const UD = (t, a, b, c, d) => Math.min(R(t, a, b), 1 - R(t, c, d));
const PI = Math.PI;
const TY = TILE_Y + 0.002;
const floorY = t => t < 26.4 ? FY + 0.002 : TY;
const BUDY = TILE_Y + 0.002 + 0.02 + 0.2;
const SH = (k) => TILE_Y + SHELF.lv[k] + 0.042;
const HZ = ROOM.z0 + (HAM.d + 0.05) / 2;
// Stiefel-Öffnung (Gruppe um −0,4 gedreht): Frettchen steckt den Kopf hinein
const BD = [Math.cos(-0.4), -Math.sin(-0.4)], BO = [BOOT.x + 0.17 * BD[0], BOOT.z + 0.17 * BD[1]];
const BROT = Math.atan2(-BD[0], -BD[1]), BR = [BO[0] + BD[0] * 0.1, BO[1] + BD[1] * 0.1];
const EXY = TUBE.yt + 0.15;

// ---------------- Frettchen 1 (Iltisfarben) ----------------
const K = (t, x, y, z, o = {}) => ({ t, x, y, z, ...o });
const HIDE = (t, o = {}) => K(t, 0, -50, 0, { show: 0, ...o });
const D = [
  // Einzug: in der Transportbox, Tür klappt auf, läuft heraus
  K(0, BOX.x, FY + 0.017, BOX.z - 0.06, { rot: 0, look: 0.2 }), K(0.55, BOX.x, FY + 0.017, BOX.z - 0.04, { rot: 0, look: -0.2 }),
  K(0.6, BOX.x, FY + 0.017, BOX.z - 0.03, { rot: 0, walk: 1 }), K(1.05, BOX.x, FY + 0.017, BOX.z + 0.2, { rot: 0, walk: 1 }), K(1.95, BOX.x + 0.02, FY + 0.002, BOX.z + 0.36, { rot: 0.1, walk: 1 }),
  // Hook: schnuppert am Körnernapf
  K(2.11, 0.69, FY + 0.002, NAPF.z, { tp: true, rot: PI / 2, headX: 0.35, sniff: 1 }), K(4.5, 0.7, FY + 0.002, NAPF.z, { rot: PI / 2, headX: 0.3, look: 0.2 }),
  // Raubtier: gähnt, Zähne
  K(4.67, 0.55, FY + 0.002, 0.72, { tp: true, rot: 0.45, look: 0.1 }), K(5.35, 0.55, FY + 0.002, 0.72, { rot: 0.45, look: 0 }), K(5.85, 0.55, FY + 0.002, 0.72, { rot: 0.45, yawn: 1, lookUp: 0.3 }),
  K(6.5, 0.55, FY + 0.002, 0.72, { rot: 0.45, yawn: 0, lookUp: 0.1 }), K(7.2, 0.55, FY + 0.002, 0.72, { rot: 0.45, look: -0.3 }),
  // Körner machen krank: schnuppert, dreht sich weg
  K(7.27, 0.69, FY + 0.002, NAPF.z, { tp: true, rot: PI / 2, headX: 0.35 }), K(8.4, 0.69, FY + 0.002, NAPF.z, { rot: PI / 2, headX: 0.3 }),
  K(8.9, 0.66, FY + 0.002, NAPF.z + 0.02, { rot: PI / 2 + 1.5, walk: 1, sad: 0.6 }), K(9.55, 0.6, FY + 0.002, NAPF.z + 0.18, { rot: PI / 2 + 2.6, walk: 1, sad: 1 }),
  // Futterstelle: schaut zu
  K(9.6, 0.0, FY + 0.002, -1.15, { tp: true, rot: 2.15, look: 0.1 }), K(13.0, 0.0, FY + 0.002, -1.15, { rot: 2.2, look: -0.2, lookUp: 0.1 }), K(17.1, 0.02, FY + 0.002, -1.15, { rot: 2.1, look: 0.2 }),
  // Fleischbar: frisst
  K(17.15, BOWLS[0][0], FY + 0.012, -1.47, { tp: true, rot: PI, chew: 1, headX: 0.45, pitch: 0.04 }), K(18.4, BOWLS[0][0], FY + 0.012, -1.47, { rot: PI, chew: 1, headX: 0.45, pitch: 0.04 }),
  // Käfig zu eng: hin und her
  K(18.45, -0.66, FY + 0.126, -1.735, { tp: true, rot: PI / 2, walk: 1, headX: 0.1 }), K(19.0, -0.54, FY + 0.126, -1.735, { rot: PI / 2, walk: 1 }), K(19.15, -0.54, FY + 0.126, -1.735, { rot: PI / 2, rear: 0.6, lookUp: 0.4 }),
  K(19.9, -0.55, FY + 0.126, -1.735, { rot: PI / 2, rear: 0.4, lookUp: 0.6, sad: 0.4 }),
  // rennen und toben
  K(19.97, -1.25, FY + 0.002, -0.15, { tp: true, rot: 1.2, run: 1 }), K(21.55, 0.75, FY + 0.002, 0.55, { rot: 1.2, run: 1 }),
  K(21.62, 0.78, FY + 0.002, 0.57, { rot: -0.4, dance: 1 }), K(22.95, 0.75, FY + 0.002, 0.6, { rot: 0.3, dance: 1 }),
  HIDE(23.05),
  // Umbau: sitzt auf dem Sessel und schaut zu
  K(24.83, 1.78, FY + 0.404, -0.95, { tp: true, rot: -PI / 2, look: 0.3 }), K(27.0, 1.78, FY + 0.404, -0.95, { rot: -PI / 2, look: -0.4 }), K(29.6, 1.78, FY + 0.404, -0.95, { rot: -PI / 2, look: 0.6, lookUp: 0.3 }),
  // Frettchenzimmer: rennt über die Fliesen
  K(29.73, 1.25, TY, 0.75, { tp: true, rot: -2.12, run: 1 }), K(31.05, -0.7, TY, -0.45, { rot: -2.12, run: 1 }),
  // jedes Loch: Kopf im Gummistiefel
  K(31.1, BR[0] + BD[0] * 0.12, TY, BR[1] + BD[1] * 0.12, { tp: true, rot: BROT, walk: 1 }), K(31.7, BR[0], TY, BR[1], { rot: BROT, walk: 1, wag: 1 }), K(32.9, BR[0], TY, BR[1], { rot: BROT, wag: 1 }),
  // Röhren entstehen: schaut zu
  K(32.93, -1.0, TY, 0.15, { tp: true, rot: -2.0, look: 0.2 }), K(36.0, -1.0, TY, 0.15, { rot: -2.2, lookUp: 0.3 }), K(39.35, -1.0, TY, 0.15, { rot: -2.4, lookUp: 0.6, look: 0.3 }),
  // Tunnelbahn: Kopf kommt oben aus dem Ausgang
  K(39.39, TUBE.xe - 0.2, EXY - 0.052, TUBE.zr, { tp: true, rot: PI / 2, walk: 1 }), K(39.95, TUBE.xe - 0.04, EXY - 0.052, TUBE.zr, { rot: PI / 2, walk: 0.3, look: -0.3 }),
  K(40.35, -1.62, PLAT.y + 0.002, TUBE.zr + 0.02, { rot: PI / 2, walk: 1, look: -0.6 }),
  // buddelt gern: kratzt an den Fliesen
  K(40.39, 1.42, TY, 0.18, { tp: true, rot: 0.4, dig: 1, headX: 0.3 }), K(41.9, 1.42, TY, 0.18, { rot: 0.45, dig: 1, headX: 0.3 }),
  // Kiste entsteht: schaut zu
  K(41.95, 0.55, TY, 0.35, { tp: true, rot: 1.25, look: 0.1 }), K(46.45, 0.55, TY, 0.35, { rot: 1.1, look: -0.2, lookUp: 0.15 }),
  // Buddelkiste: gräbt in der Erde
  K(46.51, 1.47, BUDY, 0.97, { tp: true, rot: -2.0, dig: 1, headX: 0.3 }), K(48.25, 1.47, BUDY, 0.97, { rot: -1.9, dig: 1, headX: 0.3 }),
  // zwanzig Stunden Schlaf: gähnt, rollt sich ein
  K(48.3, 0.1, TY, -0.6, { tp: true, rot: 0.45 }), K(48.8, 0.1, TY, -0.6, { rot: 0.45, yawn: 1, lookUp: 0.3 }), K(49.4, 0.1, TY, -0.6, { rot: 0.45, yawn: 0 }),
  K(49.69, 0.1, TY, -0.6, { tp: true, rot: 0.45, curl: 1, sleep: 1, lie: 1 }), K(56.6, 0.1, TY, -0.6, { rot: 0.45, curl: 1, sleep: 1, lie: 1 }),
  // Schlafecke: schläft eingerollt in der unteren Hängematte
  K(56.66, (HAM.x0 + HAM.x1) / 2 - 0.02, HAM.y[0] - 0.052, HZ - 0.03, { tp: true, rot: -0.5, curl: 0.55, sleep: 1, lie: 1 }), K(58.3, (HAM.x0 + HAM.x1) / 2 - 0.02, HAM.y[0] - 0.052, HZ - 0.03, { rot: -0.5, curl: 0.55, sleep: 1, lie: 1 }),
  // einsam: sitzt allein im großen Zimmer
  K(58.33, -0.3, TY, -0.25, { tp: true, rot: 0.6, sad: 1, look: -0.2 }), K(60.3, -0.3, TY, -0.25, { rot: 0.6, sad: 1, look: 0.3 }),
  // zweites Frettchen kommt: schaut zur Box
  K(60.35, -0.3, TY, -0.25, { tp: true, rot: 0.9, sad: 0.6, look: 0.3 }), K(61.2, -0.3, TY, -0.25, { rot: 0.95, sad: 0, look: 0.1, lookUp: 0.1 }),
  K(61.3, -0.28, TY, -0.2, { rot: 0.3, walk: 1 }), K(61.95, -0.12, TY, 0.5, { rot: 0.4, walk: 1 }), K(62.05, -0.1, TY, 0.55, { rot: 1.3, dance: 1 }), K(62.5, -0.1, TY, 0.55, { rot: 1.7, dance: 1 }),
  // Regal entsteht: schaut zu
  K(62.53, 0.05, TY, 0.4, { tp: true, rot: -0.35, lookUp: 0.3 }), K(65.05, 0.05, TY, 0.4, { rot: -0.3, lookUp: 0.7 }),
  // Spielturm + Abspann: oben auf dem Regal
  K(65.1, -0.85, SH(2), 1.775, { tp: true, rot: -PI / 2, look: -1.0 }), K(66.65, -0.85, SH(2), 1.775, { rot: -PI / 2, look: -1.2 }),
  HIDE(POLL_T, { tp: true }),
  K(END_T, -0.85, SH(2), 1.775, { tp: true, rot: -PI / 2, look: -1.25, lookUp: 0.1 }), K(DURATION, -0.85, SH(2), 1.775, { rot: -PI / 2, look: -1.1 }),
];
// ---------------- Frettchen 2 (Champagner) ----------------
const D2 = [
  HIDE(0), HIDE(60.3),
  K(60.35, BOX.x, FY + 0.017, BOX.z - 0.06, { tp: true, rot: 0, look: 0.2, seed: 2 }), K(60.95, BOX.x, FY + 0.017, BOX.z - 0.05, { rot: 0, look: -0.2, seed: 2 }), K(61.05, BOX.x, FY + 0.017, BOX.z - 0.03, { rot: 0, walk: 1, seed: 2 }), K(61.75, BOX.x + 0.04, TY, BOX.z + 0.45, { rot: 0.2, walk: 1, seed: 2 }),
  K(61.95, 0.45, TY, 0.68, { rot: -1.2, walk: 1, seed: 2 }), K(62.05, 0.46, TY, 0.68, { rot: -1.6, dance: 1, seed: 2 }), K(62.5, 0.46, TY, 0.68, { rot: -1.9, dance: 1, seed: 2 }),
  K(62.53, 0.45, TY, 0.3, { tp: true, rot: -0.15, lookUp: 0.4, seed: 2 }), K(65.05, 0.45, TY, 0.3, { rot: -0.2, lookUp: 0.7, seed: 2 }),
  K(65.1, -0.07, SH(1), 1.775, { tp: true, rot: PI / 2, look: 1.0, seed: 2 }), K(66.65, -0.07, SH(1), 1.775, { rot: PI / 2, look: 1.2, seed: 2 }),
  HIDE(POLL_T, { tp: true }),
  K(END_T, -0.07, SH(1), 1.775, { tp: true, rot: PI / 2, look: 1.2, seed: 2 }), K(DURATION, -0.07, SH(1), 1.775, { rot: PI / 2, look: 1.0, seed: 2 }),
];
function lerpAngle(a, b, u) { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * clamp01(u); }
const NUM = ['walk', 'run', 'rear', 'dig', 'look', 'lookUp', 'headX', 'chew', 'sleep', 'curl', 'yawn', 'sad', 'lie', 'dance', 'wag', 'show', 'pitch', 'sniff', 'seed'];
const DEF = { show: 1, sniff: 1 };
function animAt(A, t) {
  let i = A.findIndex(k => k.t > t); if (i < 0) i = A.length;
  const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i)];
  const val = (k, o) => o[k] ?? DEF[k] ?? 0;
  const out = { tf: toNew(t) };
  let x, y, z, rot;
  if (i >= A.length || b.tp || a === b) { NUM.forEach(k => out[k] = val(k, a)); x = a.x; y = a.y; z = a.z; rot = a.rot || 0; }
  else { const u = U(t, a.t, b.t), su = smooth(u), lu = (a.walk || b.walk || a.run || b.run) ? u : su; NUM.forEach(k => out[k] = lerp(val(k, a), val(k, b), su)); x = lerp(a.x, b.x, lu); y = lerp(a.y, b.y, lu); z = lerp(a.z, b.z, lu); rot = lerpAngle(a.rot || 0, b.rot || 0, su); }
  return { ...out, x, y, z, rot };
}
export const ferAt = t => animAt(D, t);
export const fer2At = t => animAt(D2, t);
export function headPos(c) { const f = 0.19, up = (c.rear || 0); return [c.x + Math.sin(c.rot) * f * (1 - up * 0.45), c.y + 0.07 + up * 0.12 - (c.lie || 0) * 0.02, c.z + Math.cos(c.rot) * f * (1 - up * 0.45)]; }
export function focusPos(f, t) {
  if (typeof f !== 'string') return f;
  const a = f[0] === 'g' ? fer2At(t) : ferAt(t);
  if (f.endsWith('h')) return headPos(a);
  return [a.x, a.y + 0.05, a.z];
}

// ---------------- Kamera ----------------
// [t, ziel, [x,y,z], fov]
const Y = FY;
const MAIN = [
  // Einzug: Transportbox
  [0.0, [BOX.x, Y + 0.1, BOX.z + 0.3], [0.62, Y + 0.5, 1.78], 44], [0.8, [0.36, Y + 0.06, 0.72], [0.62, Y + 0.5, 1.78], 44],
  // Hook: am Körnernapf
  [2.11, [0.85, Y + 0.07, NAPF.z], [0.55, Y + 0.34, 1.78], 42], [3.3, 'fh', [1.35, Y + 0.17, 1.5], 36],
  // Raubtier: Gähnen
  [4.67, 'fh', [0.85, Y + 0.15, 1.3], 34], [5.57, 'fh', [0.5, Y + 0.11, 1.18], 30], [6.21, 'fh', [1.05, Y + 0.22, 1.3], 36],
  // Körner + Nagerfutter
  [7.27, [NAPF.x, Y + 0.05, NAPF.z], [1.25, Y + 0.36, 1.55], 40], [8.45, [0.85, Y + 0.06, NAPF.z], [0.75, Y + 0.5, 1.8], 44],
  // Futterstelle
  [9.6, [0.4, Y + 0.12, -1.35], [1.65, Y + 1.0, 0.35], 56], [11.57, [0.8, Y + 0.04, FEED.z], [0.95, Y + 0.75, -0.75], 48],
  [12.63, [0.8, Y + 0.05, FEED.z], [0.35, Y + 0.7, -0.85], 46], [14.01, [BOWLS[0][0], Y + 0.05, FEED.z], [0.62, Y + 0.5, -1.2], 40], [15.0, [BOWLS[0][0], Y + 0.05, FEED.z], [0.4, Y + 0.32, -1.2], 36],
  [15.96, [WATER[0] - 0.1, Y + 0.04, WATER[1]], [1.2, Y + 0.45, -1.1], 40],
  // Fleischbar
  [17.15, [0.75, Y + 0.08, -1.6], [0.95, Y + 0.34, -0.95], 42], [17.8, 'fh', [0.3, Y + 0.18, -1.15], 34],
  // Käfig zu eng (von oben in den offenen Käfig)
  [18.45, 'f', [-0.6, Y + 0.98, -1.45], 44], [19.1, 'fh', [-0.32, Y + 0.85, -1.48], 40],
  // rennen und toben
  [19.97, 'f', [-0.3, Y + 0.75, 1.55], 50], [20.9, 'f', [0.9, Y + 0.45, 1.6], 46], [21.62, 'fh', [0.45, Y + 0.24, 1.35], 40],
  // Außen: Friesenhaus an der Dorfstraße
  [OUTSIDE[0], [FRONT - 2.5, 3.2, 0], [17.5, 9.5, 13.5], 50],
  // Umbau: Käfig weg, Teppich rollt, Fliesen
  [24.83, [-0.1, Y + 0.25, -0.5], [1.55, Y + 1.95, 1.75], 60], [25.6, [-0.6, Y, -0.1], [1.15, Y + 1.35, 1.65], 56],
  // Gitter vor der Tür
  [26.59, [ROOM.x0 + 0.06, Y + 0.45, 1.0], [-0.45, Y + 0.95, 0.15], 50],
  // Netze vor den Fenstern
  [27.99, [ROOM.x1, Y + 1.45, 0.0], [-0.7, Y + 1.3, -0.1], 58],
  // Frettchenzimmer
  [29.73, [-1.0, Y + 0.3, 0.5], [1.9, Y + 1.5, -1.6], 60], [30.4, 'f', [0.6, Y + 0.6, 1.3], 50],
  // jedes Loch: Stiefel
  [31.1, [BOOT.x + 0.1, Y + 0.08, BOOT.z], [-0.85, Y + 0.38, 0.15], 40], [31.96, [BOOT.x + 0.15, Y + 0.08, BOOT.z], [-1.05, Y + 0.2, -1.05], 36],
  // Röhren durch das ganze Zimmer
  [32.93, [-2.0, Y + 0.55, -0.8], [0.45, Y + 1.4, 0.95], 54], [34.13, [-2.1, Y + 0.4, -0.9], [-0.6, Y + 1.0, 1.1], 52],
  [35.18, [-2.2, Y + 0.1, -0.6], [-1.2, Y + 0.62, 0.65], 50], [35.78, [-2.2, Y + 0.6, -1.6], [-1.1, Y + 0.75, -0.4], 52],
  [36.28, [-2.2, Y + 0.3, -1.7], [-1.15, Y + 0.85, -0.65], 48], [36.9, [-2.1, Y + 1.3, -1.77], [-1.0, Y + 1.2, -0.75], 48],
  [37.3, [-1.75, Y + 1.35, -1.77], [-0.85, Y + 1.6, -0.65], 46], [38.16, [-1.9, Y + 0.7, -1.2], [0.3, Y + 1.5, 0.6], 56],
  // Tunnelbahn
  [39.39, 'fh', [-1.15, Y + 1.48, -1.05], 40], [39.85, [-1.9, Y + 0.65, -0.9], [0.6, Y + 1.35, 0.85], 56],
  // buddelt gern
  [40.39, 'fh', [1.0, Y + 0.3, 0.85], 40], [41.0, 'f', [1.95, Y + 0.35, 0.55], 40],
  // Holzkiste, Erde, Bälle
  [41.95, [1.5, Y + 0.15, 0.95], [0.3, Y + 0.95, 0.3], 48], [42.61, [1.5, Y + 0.15, 0.95], [0.4, Y + 0.85, 1.45], 46],
  [43.7, [1.5, Y + 0.2, 0.95], [0.8, Y + 0.78, 0.35], 44], [44.85, [1.5, Y + 0.25, 0.95], [0.65, Y + 0.62, 1.25], 44], [45.65, [1.5, Y + 0.25, 0.95], [1.0, Y + 0.85, 0.3], 44],
  // Buddelkiste
  [46.51, 'fh', [0.8, Y + 0.58, 0.65], 40], [47.17, 'fh', [0.95, Y + 0.45, 1.35], 38],
  // zwanzig Stunden
  [48.3, 'fh', [0.3, Y + 0.17, -0.12], 34], [49.69, 'f', [0.3, Y + 0.55, 0.0], 40],
  // Hängematten
  [51.32, [-0.7, Y + 0.78, -1.85], [-0.2, Y + 0.95, -0.9], 50], [52.3, [-0.7, Y + 0.7, -1.8], [0.15, Y + 0.98, -0.55], 48], [53.15, [-0.7, Y + 0.8, -1.78], [-1.35, Y + 0.92, -0.8], 48],
  // Schlafhaus mit Decken
  [54.39, [HOUSE.x, Y + 0.12, HOUSE.z], [-0.15, Y + 0.62, -0.95], 48], [55.24, [HOUSE.x, Y + 0.08, HOUSE.z], [-0.75, Y + 0.78, -1.05], 46], [55.84, [HOUSE.x, Y + 0.14, HOUSE.z], [-1.2, Y + 0.42, -1.1], 44],
  // Schlafecke
  [56.66, [-0.55, Y + 0.56, -1.8], [-0.25, Y + 0.85, -1.3], 38], [57.32, [-0.6, Y + 0.55, -1.8], [-0.05, Y + 0.95, -1.15], 46],
  // allein
  [58.33, 'fh', [0.05, Y + 0.2, 0.3], 36], [59.09, 'f', [1.25, Y + 1.35, 1.5], 56],
  // zweites Frettchen
  [60.35, [BOX.x, Y + 0.12, BOX.z + 0.2], [0.85, Y + 0.45, 1.35], 44], [61.31, 'gh', [-0.05, Y + 0.25, 1.4], 40], [61.85, [0.2, Y + 0.08, 0.64], [0.25, Y + 0.4, 1.4], 44],
  // Kletterregal bis unter die Decke
  [62.53, [-0.2, Y + 0.55, 1.2], [0.7, Y + 0.32, -0.4], 58], [63.32, [-0.45, Y + 0.6, 1.77], [0.9, Y + 0.75, -0.35], 56], [64.03, [-0.45, Y + 1.6, 1.77], [0.55, Y + 0.65, -0.25], 60],
  // Spielturm
  [65.1, [-0.45, Y + 1.05, 1.77], [0.9, Y + 1.2, -0.9], 56], [65.76, 'fh', [-0.75, Y + 1.32, 1.12], 36],
  [POLL_T, [0, -100 + 0.16, 0], [0, -100 + 0.36, 1.95], 33],
  // Abspann: Nahaufnahmen auf dem Regal
  [END_T, 'fh', [-0.8, Y + 1.28, 1.3], 34], [72.4, 'gh', [0.0, Y + 0.88, 1.28], 34],
];
export const SHOTS = [];
export const HARD = [...new Set([...D.filter(k => k.tp).map(k => k.t), ...D2.filter(k => k.tp).map(k => k.t), OUTSIDE[0], OUTSIDE[1], POLL_T, END_T])].filter(h => h > 0).sort((a, b) => a - b);
const toOldT = (x, lo = 0, hi = DURATION) => { for (let q = 0; q < 50; q++) { const m = (lo + hi) / 2; if (toNew(m) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
MAIN.sort((a, b) => a[0] - b[0]);
const PLAN = planShots(MAIN, HARD, DURATION, toNew, toOldT, { KEY_BONUS: 1.0 });
// Schlüssel-Einstellung, die im ersten Teil der Einstellung beginnt, übernimmt die Einstellung (sonst fehlen Bauschritte im Bild)
PLAN[0].t0 = 0;
PLAN.forEach((p, i) => { for (const h of HARD) { if (Math.abs(toNew(p.t0) - toNew(h)) < 0.06) { p.t0 = h; if (i) PLAN[i - 1].t1 = h; } } });
PLAN.forEach(p => { if (MAIN.some(m => Math.abs(m[0] - p.t0) < 0.06)) { p.mi = MAIN.findIndex(m => Math.abs(m[0] - p.t0) < 0.06); return; } const lim = toOldT(toNew(p.t0) + 0.6 * (toNew(p.t1) - toNew(p.t0))); let best = -1; MAIN.forEach((m, i) => { if (best < 0 && m[0] > p.t0 + 1e-6 && m[0] <= lim) best = i; }); if (best >= 0) { p.mi = best; p.k = 0; } });
const RM = { x0: ROOM.x0 + 0.08, x1: ROOM.x1 - 0.12, z0: ROOM.z0 + 0.08, z1: ROOM.z1 - 0.08, y0: FY + 0.06, y1: FY + ROOM.h - 0.22 };
const inRoom = p => p[0] > ROOM.x0 - 0.5 && p[0] < ROOM.x1 + 0.5 && p[2] > ROOM.z0 - 0.5 && p[2] < ROOM.z1 + 0.5 && p[1] < FY + ROOM.h + 0.5;
for (const p of PLAN) {
  const [, focus, pos0, fov] = MAIN[p.mi];
  const f0 = focusPos(focus, p.t0 + 0.001);
  // Unter-Einstellungen: leicht versetzter Winkel (gleiche Seite), etwas näher
  const off = p.k % 2 ? 0.14 : 0, side = p.k % 2 ? 1 : 0;
  const d = [f0[0] - pos0[0], f0[2] - pos0[2]], L = Math.hypot(...d) || 1;
  const fx = [pos0[0] + d[0] * off + side * (-d[1] / L) * 0.12 * L * 0.3, pos0[1] + (f0[1] - pos0[1]) * off * 0.5, pos0[2] + d[1] * off + side * (d[0] / L) * 0.12 * L * 0.3];
  SHOTS.push({ t0: p.t0, t1: p.t1, focus, fixed: fx, fov, k: p.k });
}
export function camAt(t) {
  let s = t < SHOTS[0].t1 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = smooth(U(t, s.t0, s.t1));
  const ft = focusPos(s.focus, t);
  const base = s.fixed;
  const dist = Math.hypot(...base.map((q, i) => q - ft[i]));
  const side = s.k % 2 ? -1 : 1, d0 = [ft[0] - base[0], ft[2] - base[2]], L = Math.hypot(...d0) || 1, sc = Math.min(1, dist / 3) * 0.12;
  let pos = [base[0] + d0[0] * 0.07 * u - side * d0[1] / L * sc * u, base[1] - 0.02 * u * Math.min(1, dist), base[2] + d0[1] * 0.07 * u + side * d0[0] / L * sc * u];
  if (inRoom(base)) pos = [Math.max(RM.x0, Math.min(RM.x1, pos[0])), Math.max(RM.y0, Math.min(RM.y1, pos[1])), Math.max(RM.z0, Math.min(RM.z1, pos[2]))];
  return { pos, target: ft, fov: s.fov, dist };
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
  // Einzug
  s.box = t < 2.11 || (t >= 60.35 && t < 62.53) ? 1 : 0;
  s.boxDoor = t < 30 ? R(t, 0.15, 0.55) : R(t, 60.6, 60.95);
  s.boxPop = t >= 60.35 ? R(t, 60.35, 60.6) : 1;
  s.napf = t < 9.6 ? 1 : 1 - R(t, 9.62, 9.85); s.redX = UD(t, 8.45, 8.65, 9.35, 9.6);
  // Futterstelle
  s.board = R(t, 11.85, 12.25); s.rim = R(t, 12.15, 12.4); s.bowls = [R(t, 12.9, 13.15), R(t, 13.12, 13.38)];
  s.meat = [...Array(14)].map((_, k) => U(t, 14.4 + k * 0.07, 14.62 + k * 0.07)); s.water = R(t, 16.25, 16.5);
  // Käfig weg, Teppich rollt, Fliesen
  s.cageBars = [0, 1, 2, 3].map(k => R(t, 24.95 + k * 0.08, 25.25 + k * 0.08)); s.cage = t < 25.3 ? 1 : 1 - R(t, 25.3, 25.5);
  s.rug = R(t, 25.0, 25.6); s.rugGone = R(t, 25.6, 25.75);
  s.tiles = [...Array(8)].map((_, k) => U(t, 25.55 + k * 0.11, 25.85 + k * 0.11));
  s.gate = [...Array(17)].map((_, k) => R(t, 27.0 + k * 0.025, 27.25 + k * 0.025)); s.gateR = R(t, 27.4, 27.6);
  s.nets = [R(t, 28.3, 28.8), R(t, 28.5, 29.0)];
  s.boot = R(t, 26.6, 26.8);
  // Tunnelbahn
  s.tubeA = R(t, 35.4, 36.0); s.feet = [0, 1, 2].map(k => R(t, 35.45 + k * 0.12, 35.65 + k * 0.12)); s.tubeB = R(t, 35.85, 36.35);
  s.elb = [R(t, 36.6, 36.85), R(t, 36.85, 37.1)]; s.exit = R(t, 37.62, 37.9); s.plat = R(t, 37.95, 38.2);
  // Buddelkiste
  s.budF = R(t, 42.6, 42.8); s.budW = [0, 1, 2, 3].map(k => R(t, 42.75 + k * 0.1, 43.0 + k * 0.1)); s.soil = R(t, 43.75, 44.35);
  s.balls = [...Array(16)].map((_, k) => U(t, 45.25 + k * 0.045, 45.5 + k * 0.045));
  s.digging = t >= 46.51 && t < 48.3 ? 1 : 0;
  // Schlafecke
  s.hamB = [R(t, 51.85, 52.05), R(t, 52.05, 52.25)]; s.hamC = [R(t, 52.3, 52.6), R(t, 52.6, 52.9)];
  s.hF = R(t, 54.7, 54.85); s.hW = [0, 1, 2, 3].map(k => R(t, 54.85 + k * 0.08, 55.05 + k * 0.08)); s.blk = [R(t, 55.15, 55.35), R(t, 55.3, 55.5)]; s.hRoof = R(t, 55.5, 55.8);
  // Kletterregal
  s.posts = [...Array(6)].map((_, k) => R(t, 63.3 + k * 0.05, 63.7 + k * 0.05)); s.boards = [0, 1, 2, 3, 4].map(k => R(t, 63.95 + k * 0.13, 64.15 + k * 0.13));
  s.ramps = [0, 1, 2, 3].map(k => R(t, 64.35 + k * 0.1, 64.55 + k * 0.1)); s.rope = R(t, 64.85, 65.05);
  // Frettchen, Kamera
  s.f = ferAt(t); s.g = fer2At(t);
  s.cam = camAt(t);
  if (t >= POLL_T && t < END_T) s.cam = { pos: [0, -100 + 0.36, 1.95], target: [0, -100 + 0.16, 0], fov: 33, dist: 1.97 };
  s.outside = t >= OUTSIDE[0] && t < OUTSIDE[1] ? 1 : 0;
  // Labels
  const Lb = [];
  const lab = (a, b, o) => { const k = UD(t, a, a + 0.2, b - 0.2, b); if (k > 0) Lb.push({ ...o, alpha: k, scale: (o.scale ?? 1) * (0.85 + 0.15 * smooth(clamp01((toNew(t) - toNew(a)) / 0.25))) }); };
  const RED = '#ff6b5e', BLUE = '#7fd0ff', GRN = '#a6e06a', ORA = '#ffb347', F = [540, 640];
  lab(5.57, 6.2, { text: 'Raubtier', screen: F, color: RED, scale: 1.3 });
  lab(6.21, 7.2, { text: 'frisst Fleisch', screen: F, color: RED, scale: 1.1 });
  lab(7.3, 8.4, { text: 'Körner', sub: 'Nagerfutter', screen: F, color: ORA, scale: 1.2 });
  lab(8.45, 9.55, { text: 'macht krank', screen: F, color: RED, scale: 1.15 });
  lab(11.6, 12.55, { text: 'Brett', screen: F, scale: 1.3 });
  lab(12.85, 13.95, { text: '2 Näpfe', screen: F, color: BLUE, scale: 1.3 });
  lab(14.3, 15.85, { text: 'frisches Fleisch', screen: F, color: RED, scale: 1.05 });
  lab(16.0, 17.05, { text: 'Wasser', screen: F, color: BLUE, scale: 1.3 });
  lab(19.0, 19.9, { text: 'zu eng', screen: F, color: RED, scale: 1.35 });
  lab(20.35, 22.9, { text: 'rennen', sub: '+ toben', screen: F, color: ORA, scale: 1.3 });
  lab(25.5, 26.5, { text: 'Fliesen', screen: F, scale: 1.3 });
  lab(27.0, 27.95, { text: 'Gitter', sub: 'vor der Tür', screen: F, scale: 1.3 });
  lab(28.25, 29.6, { text: 'Netze', sub: 'vor den Fenstern', screen: F, color: BLUE, scale: 1.3 });
  lab(31.95, 32.85, { text: 'jedes Loch', screen: F, color: ORA, scale: 1.2 });
  lab(35.4, 36.25, { text: 'gerade Rohre', screen: F, color: BLUE, scale: 1.1 });
  lab(36.6, 37.25, { text: 'Kurven', screen: F, color: BLUE, scale: 1.3 });
  lab(37.6, 38.9, { text: 'Ausgang', sub: 'ganz oben', screen: F, color: GRN, scale: 1.25 });
  lab(40.7, 41.85, { text: 'buddelt gern', screen: F, color: ORA, scale: 1.15 });
  lab(42.6, 43.3, { text: 'Holzkiste', screen: F, scale: 1.2 });
  lab(43.8, 44.8, { text: 'Erde', screen: F, color: ORA, scale: 1.35 });
  lab(45.6, 46.45, { text: 'bunte Bälle', screen: F, color: GRN, scale: 1.15 });
  lab(49.6, 51.2, { text: '20 Stunden', sub: 'Schlaf am Tag', screen: F, color: BLUE, scale: 1.2 });
  lab(51.95, 53.05, { text: 'Hängematten', screen: F, color: '#ffa0c8', scale: 1.1 });
  lab(55.1, 56.6, { text: 'Schlafhaus', sub: 'mit Decken', screen: F, color: ORA, scale: 1.2 });
  lab(59.1, 60.25, { text: 'einsam', screen: F, color: BLUE, scale: 1.35 });
  lab(60.9, 62.4, { text: '2. Frettchen', screen: F, color: GRN, scale: 1.15 });
  lab(63.4, 64.0, { text: 'Kletterregal', screen: F, scale: 1.1 });
  lab(64.2, 65.05, { text: 'bis zur Decke', screen: F, color: ORA, scale: 1.15 });
  [[17.15, 18.4, 'Fleischbar'], [29.73, 31.0, 'Frettchenzimmer'], [39.39, 40.35, 'Tunnelbahn'], [46.51, 48.2, 'Buddelkiste'], [56.66, 58.25, 'Schlafecke'], [65.1, 66.6, 'Spielturm']]
    .forEach(([a, b, n]) => lab(a, b, { text: n, screen: [540, 430], scale: n.length > 13 ? 0.92 : n.length > 10 ? 1.0 : 1.15 }));
  s.labels = Lb.filter(l => l.text);
  // Titel (Nils 10.12.): erst beim Hook-Satz
  s.title = UD(t, 2.11, 2.3, 4.45, 4.66); s.titleK = U(t, 2.11, 2.45);
  // Abfrage: links Kornnatter, rechts Kanarienvogel
  s.poll = t >= POLL_T && t < END_T ? 1 : 0;
  s.pollA = UD(t, 68.45, 68.6, 69.0, 69.15); s.pollB = UD(t, 69.28, 69.43, 70.2, 70.35); s.pollC = R(t, 70.44, 70.7);
  s.pollT = toNew(t) - toNew(POLL_T);
  s.endCard = t >= END_T ? R(t, END_T, END_T + 0.3) : 0;
  const [w, wt] = words && !s.endCard && !s.poll ? wordAt(t, words) : ['', 0];
  s.sub = w; s.subU = Math.max(0, toNew(t) - toNew(wt));
  return s;
}
