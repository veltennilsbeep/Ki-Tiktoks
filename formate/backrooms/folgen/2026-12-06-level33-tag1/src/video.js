// Level 33 – Liminal Retail, TAG 1. Zeit t = absolute Videozeit (0–4,2 s = importiertes Intro, wird nicht gerendert).
import * as THREE from 'three';
import { makeTrack as T, makePoseKeys as PK, placeActor, camShot, checkShots, shotLights, ease, lerp } from './stage.js';
const PI = Math.PI;
const TL = await (await fetch('./plan/timeline.json')).json();
export const DUR = TL.dur;
const s = i => TL.sentences[i].t0, e = i => TL.sentences[i].t1;
const W = (i, k) => TL.sentences[i].words[k][1]; // Wortbeginn

export function build(ctx) {
  const { scene, camera, L, crew, dolls, helm, pose, poseMannequin, pool, M } = ctx; const U = L.mall.userData; const A = [0, 0, 0];
  const stairY = z => 0.195 + Math.max(0, (z - 4.2)) * 0.457;
  const escY = z => z < 1.2 ? 0.0 : z > 7.8 ? 5.0 : (z - 1.2) / 6.6 * 5.0;
  const KL = s(14); // Klong (Gitter)

  // ---------- Crew (Segmente: Schnitt-Sprünge erlaubt) ----------
  const seg = (parts) => t => { let tr = parts[0][1]; for (const [t0, f] of parts) if (t >= t0) tr = f; return tr; };
  const du1 = T([[0, 0, -25.6], [4.9, 0, -25.6], [7.0, 0.0, -21.2], [12.6, 0.7, -16.6], [15.3, 2.1, -13.6, { ry: 0 }], [19.36, 2.1, -13.6, { ry: 0 }], [23.4, 0.3, -8.6], [24.3, 0.2, -7.7], [24.9, 0.2, -7.7, { ry: 0.3 }], [26.4, 2.4, -1.9, { ry: PI }], [27.9, 2.4, -1.9, { ry: PI, keepRy: 1 }], [28.4, 2.4, -1.9, { ry: 0.4, keepRy: 1 }], [41.5, 2.4, -1.9, { ry: 0.4, keepRy: 1 }], [43.5, 5.0, 2.0], [46.0, 7.6, 8.4], [46.8, 9.0, 9.6], [49.3, 11.6, 9.6], [50.6, 12.3, 9.6], [51.36, 12.9, 9.6]]);
  const du2 = T([[51.37, 14.6, 7.4, { ry: PI }], [52.39, 14.6, 5.2]]);
  const du3 = T([[52.40, 17.0, 3.75], [52.9, 18.2, 3.9], [53.43, 18.2, 5.0, { y: stairY(5.0) }]]);
  const du4 = T([[53.44, 18.2, 10.6, { y: stairY(10.6) }], [54.18, 18.2, 12.4, { y: stairY(12.4) }]]);
  const du5 = T([[54.19, 18.2, 15.2, { y: 4.98 }], [55.4, 18.2, 17.4, { y: 4.98 }]]);
  const duT = seg([[0, du1], [51.37, du2], [52.40, du3], [53.44, du4], [54.19, du5]]);
  const bl1 = T([[0, -0.55, -26.2], [5.1, -0.55, -26.2], [7.2, -0.7, -21.9], [12.8, 0.0, -17.2], [15.4, 1.35, -14.25, { ry: 0.1 }], [19.36, 1.35, -14.25, { ry: 0.1 }], [22.0, 0.2, -10.2], [24.0, -0.95, -7.05], [24.38, -1.0, -6.55, { ry: 0.2 }], [24.95, -1.0, -6.55, { ry: 0.6 }], [26.5, 1.65, -1.9, { ry: PI }], [27.9, 1.65, -1.9, { ry: PI, keepRy: 1 }], [28.4, 1.65, -1.9, { ry: 0.3, keepRy: 1 }], [42.1, 1.65, -1.9, { ry: 0.3, keepRy: 1 }], [44.1, 4.2, 2.2], [46.6, 7.0, 8.6], [47.5, 8.4, 9.4], [50.0, 10.7, 9.5], [51.0, 11.3, 9.5], [51.36, 11.6, 9.5]]);
  const bl2 = T([[51.37, 14.6, 8.5, { ry: PI }], [52.39, 14.6, 6.4]]);
  const bl3 = T([[52.40, 16.0, 3.7], [53.43, 17.4, 3.75, { ry: PI / 2 }]]);
  const bl4 = T([[53.44, 18.2, 8.9, { y: stairY(8.9) }], [54.18, 18.2, 10.7, { y: stairY(10.7) }]]);
  const bl5 = T([[54.19, 18.2, 13.6, { y: stairY(13.6) }], [55.4, 18.2, 15.6, { y: 4.98 }]]);
  const blT = seg([[0, bl1], [51.37, bl2], [52.40, bl3], [53.44, bl4], [54.19, bl5]]);
  const RS = s(23) + 0.1; // Rot rennt los
  const rotT = T([[0, 0.55, -26.2], [5.0, 0.55, -26.2], [7.1, 0.75, -21.7], [12.7, 1.5, -17.0], [15.35, 2.9, -14.1, { ry: -0.15 }], [19.36, 2.9, -14.1, { ry: -0.15 }], [23.6, 1.1, -8.3], [24.38, 1.0, -8.0, { ry: 0 }], [24.9, 1.0, -8.0, { ry: 0 }], [26.3, 3.2, -1.9, { ry: PI }], [27.9, 3.2, -1.9, { ry: PI, keepRy: 1 }], [28.4, 3.2, -1.9, { ry: 0.5, keepRy: 1 }], [RS, 3.2, -1.9, { ry: 0.5, keepRy: 1 }], [RS + 1.0, 0.3, -0.9, { lin: 1 }], [RS + 1.35, 0.0, 0.3, { lin: 1 }], [W(24, 0), 0.0, 2.2, { y: escY(2.2), lin: 1 }], [W(25, 0), 0.0, 3.0, { y: escY(3.0), lin: 1 }], [W(26, 0), 0.0, 3.8, { y: escY(3.8), lin: 1 }], [44.6, 0.0, 5.6, { y: escY(5.6), lin: 1 }], [45.2, 0.0, 6.4, { y: escY(6.4) }]], { stride: 1.5 });
  const tr = { du: duT, blau: blT, rot: () => rotT };
  const pk = {
    du: PK([[0, {}], [15.3, { lookPitch: 0.15 }], [19.3, { lookPitch: 0 }], [19.7, { crouch: 0.45, lean: 0.1 }], [24.3, { crouch: 0.45 }], [KL, { crouch: 0.2, flinch: 0.7 }], [KL + 0.5, { flinch: 0.2, crouch: 0.2 }], [26.4, { crouch: 0.75, flinch: 0 }], [29.0, { crouch: 0.7, lookYaw: -0.6 }], [31.8, { crouch: 0.7, lookYaw: 0.7 }], [34.8, { crouch: 0.7, lookYaw: 0 }], [41.5, { crouch: 0.7 }], [42.0, { crouch: 0.5, lean: 0.12 }], [49.6, { crouch: 0.5 }], [49.9, { crouch: 0.3, flinch: 0.5, brace: 0.4 }], [50.9, { crouch: 0.3, flinch: 0.1, brace: 0.3 }], [51.36, { crouch: 0.45 }], [53.4, { crouch: 0.1 }], [DUR, { crouch: 0.1 }]]),
    blau: PK([[0, {}], [19.7, { crouch: 0.45, lean: 0.1 }], [24.1, { crouch: 0.4 }], [KL, { crouch: 0.1, flinch: 0.9, lookPitch: 0.5 }], [KL + 0.5, { flinch: 0.3, lookPitch: 0.4 }], [26.5, { crouch: 0.75, flinch: 0, lookPitch: 0 }], [42.1, { crouch: 0.7 }], [42.6, { crouch: 0.5, lean: 0.12 }], [53.4, { crouch: 0.1 }], [DUR, { crouch: 0.1 }]]),
    rot: PK([[0, {}], [19.7, { crouch: 0.45, lean: 0.1 }], [24.3, { crouch: 0.45 }], [KL, { flinch: 0.7 }], [KL + 0.5, { flinch: 0.1 }], [26.3, { crouch: 0.75, flinch: 0 }], [RS - 0.2, { crouch: 0.75 }], [RS + 0.3, { crouch: 0, lean: 0.2 }], [W(26, 0) + 0.2, { lean: 0.2 }], [44.6, { flinch: 0.8, lookPitch: -0.3 }], [DUR, { flinch: 0.8 }]]),
  };

  // ---------- Puppen ----------
  const D = U.displays; const ring = (k, n, r = 1.7) => [-1.0 + Math.sin(k / n * PI * 2 + 0.4) * r, -6.5 + Math.cos(k / n * PI * 2 + 0.4) * r];
  const ESC = [0, -1.4];
  const dollPlan = []; let di = 0;
  const walkers = [[1, 0], [1, 1], [1, 2], [2, 0], [2, 2], [6, 0], [6, 1], [6, 2], [0, 0], [0, 2]]; // [display, spot]
  const isWalker = (d, j) => walkers.findIndex(w => w[0] === d && w[1] === j);
  D.forEach((d, k) => { const n = (k === 3 || k === 8) ? 2 : 3; for (let j = 0; j < n; j++) {
    const sp = d.spots[j]; const wi = isWalker(k, j); const doll = dolls[di++]; if (!doll) continue;
    if (wi < 0) { dollPlan.push({ doll, static: { x: sp.x, y: 0.45, z: sp.z, ry: d.face }, tilt: ((k + j) % 3 - 1) * 0.18 }); continue; }
    const t0 = KL + 0.3 + wi * 0.1; const front = [d.sx * 8.05, sp.z], down = [d.sx * 7.3, sp.z + (j - 1) * 0.4]; const rg = ring(wi, walkers.length);
    const arrive = t0 + 1.0 + Math.hypot(rg[0] - down[0], rg[1] - down[1]) / 1.8;
    const escP = [ESC[0] + Math.sin(wi * 0.63) * 1.6, ESC[1] - 0.6 - (wi % 4) * 0.55];
    const t2 = W(26, 0) + 0.1 + wi * 0.05; const arrive2 = t2 + Math.hypot(escP[0] - rg[0], escP[1] - rg[1]) / 1.35;
    dollPlan.push({ doll, wi, track: T([[0, sp.x, sp.z, { y: 0.45, ry: d.face }], [t0, sp.x, sp.z, { y: 0.45, ry: d.face }], [t0 + 0.55, front[0], front[1], { y: 0.45 }], [t0 + 1.0, down[0], down[1], { y: 0 }], [arrive, rg[0], rg[1], { ry: Math.atan2(-1.0 - rg[0], -6.5 - rg[1]) }], [t2, rg[0], rg[1], { ry: Math.atan2(-1.0 - rg[0], -6.5 - rg[1]) }], [arrive2, escP[0], escP[1], { ry: Math.atan2(0 - escP[0], 1.0 - escP[1]) }], [DUR, escP[0], escP[1]]], { stride: 1.1 }), tilt: (wi % 3 - 1) * 0.25 });
  } });
  // Laden-Puppen
  const SS = [[11.0, 6.6], [13.4, 6.6], [10.6, 10.5], [13.2, 10.5], [11.6, 13.4], [13.8, 13.4]];
  SS.forEach((p, i) => { const doll = dolls[di++]; if (!doll) return; const ry = [0.4, -0.6, PI / 2 + 0.3, -PI / 2, PI, PI - 0.5][i];
    if (i === 3) dollPlan.push({ doll, store: 1, track: T([[0, p[0], p[1], { ry }], [49.25, p[0], p[1], { ry }], [50.0, 12.2, 10.15], [52.0, 9.6, 10.3], [DUR, 8.0, 10.3]], { stride: 1.1 }), tilt: 0.3 });
    else dollPlan.push({ doll, store: 1, static: { x: p[0], y: 0.04, z: p[1], ry }, tilt: (i % 3 - 1) * 0.2 }); });
  // Brücke oben
  [[-1.0, 10.9, 0.15], [1.05, 11.2, -0.2]].forEach(([x, z, r], i) => { const doll = dolls[di++]; if (!doll) return; dollPlan.push({ doll, top: 1, track: T([[0, x, z, { y: 5.0, ry: PI + r }], [43.9, x, z, { y: 5.0, ry: PI + r }], [44.9, x * 0.45, 10.0, { y: 5.0, ry: PI }], [DUR, x * 0.45, 10.0, { y: 5.0, ry: PI }]], { stride: 1.1 }), tilt: r }); });
  for (; di < dolls.length; di++) dolls[di].visible = false;

  // ---------- Shots ----------
  const SHOTS = []; const S = (t0, name, p, l, fov = 45, x = {}) => SHOTS.push({ t0, name, loc: 'mall', p, l, fov, ...x });
  const F = (t0, name, fn, fov = 40, x = {}) => SHOTS.push({ t0, name, loc: 'mall', fn, fov, ...x });
  const pos = n => crew[n].position; const hd = (n, dy = 1.3) => [pos(n).x, pos(n).y + dy, pos(n).z];
  S(4.2, 'A: Fahrstuhl von außen, Tür geht auf', [[2.6, 1.9, -15.8], [2.4, 1.85, -16.6]], [[0, 1.6, -24.2], [0, 1.6, -24.2]], 50);
  F(5.3, 'B1: Follow von hinten aus der Kabine', k => ({ p: [0.3, 2.2, -27.5 + k * 0.9], l: [0, 1.0, -19.5] }), 60);
  S(s(1), 'B2: Follow seitlich höher', [[-2.9, 2.6, -22.6], [-2.7, 2.6, -22.1]], [[0, 1.0, -20.8], [0, 1.0, -20.4]], 52);
  S(s(2), 'TAG 1: Totale aus der Höhe', [[3.4, 6.8, -14.0], [3.3, 6.7, -14.5]], [[0, 0.6, -21.0], [0, 0.6, -21.0]], 52);
  S(s(3), 'Endlose Halle (leer)', [[-3.0, 4.0, -9.0], [-3.0, 4.0, -7.8]], [[-1.0, 2.4, 24], [-1.0, 2.4, 24]], 48);
  S(s(3) + 0.9, 'Halle von der Galerie', [[-6.3, 6.4, -12.0], [-6.2, 6.4, -10.8]], [[2, 3.0, 14], [2, 3.0, 15]], 50);
  S(s(4), 'Rolltreppe läuft', [[3.8, 1.8, -0.8], [3.7, 1.8, -0.4]], [[0, 1.5, 3.4], [0, 1.7, 3.8]], 46);
  F(s(5), 'Trio kommt auf die Kamera zu', k => ({ p: [0.4, 0.85, -12.6 - k * 0.3], l: [0.6, 1.35, -16.8] }), 48);
  S(s(6), 'Fast niemand: Schaufenster SCHUHE', [[-3.2, 1.7, -9.2], [-3.7, 1.7, -9.4]], [[-9.6, 1.5, -10.0], [-9.6, 1.5, -10.0]], 52);
  S(s(7), 'Puppen ELEKTRO gegenüber', [[4.6, 1.7, -16.6], [4.9, 1.7, -17.0]], [[9.7, 1.4, -18.0], [9.7, 1.4, -18.0]], 46);
  S(s(7) + 0.85, 'Trio vor dem Schaufenster mit Puppen', [[4.4, 1.6, -19.5], [4.3, 1.6, -19.2]], [[-9.5, 1.4, -8.0], [-9.5, 1.4, -8.0]], 46);
  F(s(8), 'Info-Säule, Trio kommt an', k => ({ p: [5.6, 1.8, -15.2 + k * 0.3], l: [2.0, 1.2, -13.4] }), 46);
  F(s(8) + 1.1, 'Über die Schulter zum Zettel', k => ({ p: [3.4, 2.3, -16.2 + k * 0.25], l: [2.3, 1.45, -12.45] }), 42);
  S(s(9), 'Zettel lesbar', [[2.3, 1.47, -13.8], [2.3, 1.47, -13.72]], [[2.3, 1.25, -12.45], [2.3, 1.25, -12.45]], 42);
  S(s(10), 'Puppen-Gesicht (Schaufenster)', [[-7.4, 2.05, -10.6], [-7.5, 2.05, -10.5]], [[-10.0, 2.05, -10.0], [-10.0, 2.05, -10.0]], 34);
  S(s(10) + 0.9, 'Abflussgitter (Metall) im Boden', [[0.4, 2.2, -8.6], [0.3, 2.1, -8.4]], [[-1.0, 0, -6.5], [-1.0, 0, -6.5]], 42);
  F(s(11), 'Schleichen über die Fliesen (seitlich)', k => ({ p: [hd('du')[0] - 2.6, 1.6, hd('du')[2] + 2.6], l: hd('du', 0.8) }), 48);
  F(s(12), 'Ganz leise: Füße auf Fliesen', k => ({ p: [hd('du')[0] + 2.0, 0.55, hd('du')[2] + 2.2], l: hd('du', 0.25) }), 44);
  F(s(13), 'Follow Blau von hinten', k => ({ p: [hd('blau')[0] + 0.9, 2.5, hd('blau')[2] - 3.4], l: [-1.0, 0.6, -6.5] }), 50);
  F(s(13) + 1.0, 'Trio von vorn, Blau links', k => ({ p: [-0.6, 1.3, -3.6 - k * 0.3], l: [0.2, 0.9, -8.6] }), 50);
  S(s(13) + 2.0, 'Gitter, Blaus Stiefel', [[-2.4, 0.55, -5.1], [-2.35, 0.55, -5.2]], [[-1.0, 0.15, -6.5], [-1.0, 0.15, -6.5]], 42);
  S(s(14), 'KLONG: Totale von oben', [[2.0, 8.6, -11.0], [2.0, 8.7, -11.0]], [[-0.6, 0, -6.4], [-0.6, 0, -6.4]], 52, { shake: 0.06, shakeDur: 0.35 });
  S(s(15), 'Puppen steigen aus SCHUHE', [[-4.6, 1.3, -7.0], [-4.8, 1.35, -7.3]], [[-8.3, 1.2, -10.0], [-8.0, 1.2, -10.0]], 48);
  S(s(15) + 1.0, 'Puppen steigen aus SPIELWAREN', [[4.0, 1.5, -6.6], [4.3, 1.5, -6.9]], [[8.0, 1.1, -10.0], [7.7, 1.1, -10.0]], 48);
  S(s(16), 'Sie laufen zum Geräusch (von oben)', [[-1.0, 8.5, -0.6], [-1.0, 8.5, -1.0]], [[-3.6, 0, -7.6], [-3.6, 0, -7.6]], 56);
  S(s(17), 'Zwei Wege von oben', [[-3.4, 8.4, -6.6], [-3.6, 8.4, -6.4]], [[4.4, 0.6, 3.8], [4.4, 0.6, 3.8]], 56);
  S(s(17) + 0.75, 'Hinter dem Kübel: Blick auf beide Wege', [[-3.0, 7.0, 14.5], [-2.8, 7.0, 14.2]], [[3.2, 0.5, 1.0], [3.2, 0.5, 1.0]], 56);
  S(s(18), 'A: Rolltreppe aus Metall', [[0.9, 0.7, -2.8], [0.85, 0.75, -2.6]], [[0, 2.5, 5.5], [0, 2.6, 5.5]], 48);
  S(s(19), 'Stufen aus Metall (laut)', [[0.0, 1.9, -1.6], [0.0, 1.9, -1.4]], [[0, 0.6, 1.6], [0, 0.9, 2.0]], 44);
  S(s(20), 'B: Modeladen-Eingang', [[5.0, 1.8, 7.0], [5.4, 1.8, 7.3]], [[11.0, 1.3, 10.0], [11.0, 1.3, 10.0]], 48);
  S(s(20) + 0.85, 'Teppich im Laden', [[9.4, 1.0, 9.0], [9.7, 1.0, 9.1]], [[14.5, 0.7, 10.0], [14.5, 0.7, 10.0]], 50);
  S(s(21), 'Puppen zwischen den Ständern', [[9.3, 2.1, 8.6], [9.4, 2.1, 8.9]], [[12.8, 1.3, 11.2], [12.8, 1.3, 11.2]], 48);
  S(s(22), 'Frage: Trio hinter dem Kübel (vorn)', [[2.6, 1.6, 1.7], [2.6, 1.6, 1.5]], [[2.4, 1.0, -1.9], [2.4, 1.0, -1.9]], 50);
  S(s(22) + 1.3, 'Frage: von oben, beide Wege', [[1.0, 7.4, -7.8], [1.2, 7.4, -7.6]], [[3.4, 0.4, 3.0], [3.4, 0.4, 3.0]], 56);
  S(s(22) + 2.6, 'Puppen-Ring am Gitter', [[2.8, 1.9, -11.8], [2.7, 1.9, -11.6]], [[-1.0, 1.3, -6.5], [-1.0, 1.3, -6.5]], 46);
  S(TL.pause[0] + 0.7, 'Countdown: Visier', [[3.6, 1.45, -0.3], [3.55, 1.45, -0.4]], [[2.4, 0.95, -1.9], [2.4, 0.95, -1.9]], 46);
  S(TL.pause[0] + 1.35, 'Countdown: Rolltreppe wartet', [[4.8, 1.3, -0.2], [4.7, 1.3, 0.0]], [[0, 1.6, 2.8], [0, 1.6, 2.8]], 50);
  F(s(23), 'Rot rennt los', k => ({ p: [6.3, 1.7, -0.8], l: hd('rot', 0.9) }), 48);
  F(s(23) + 1.3, 'Rot auf der Rolltreppe (von unten)', k => ({ p: [0.9, 0.9, -2.6], l: hd('rot', 1.0) }), 46);
  F(s(24), 'KLONG 1: Stiefel auf Stufe', k => ({ p: [3.0, pos('rot').y + 1.1, pos('rot').z - 1.9], l: [0, pos('rot').y + 0.35, pos('rot').z] }), 44, { shake: 0.03, shakeDur: 0.25 });
  S(s(25), 'KLONG 2: Puppen-Kopf dreht sich', [[-3.2, 1.75, -6.3], [-3.2, 1.75, -6.2]], [[-1.0, 1.65, -4.8], [-1.0, 1.65, -4.8]], 38, { shake: 0.02, shakeDur: 0.2 });
  S(s(26), 'KLONG 3: alle Köpfe', [[2.2, 2.5, -10.2], [2.2, 2.5, -10.0]], [[-0.8, 1.2, -6.0], [-0.8, 1.2, -6.0]], 52, { shake: 0.02, shakeDur: 0.2 });
  F(s(27), 'Von oben: Puppen warten am Ende der Rolltreppe', k => ({ p: [0.5, 7.3, 13.4], l: hd('rot', 0.8) }), 50);
  S(s(27) + 0.8, 'Puppen strömen zur Rolltreppe', [[-3.4, 2.2, -5.4], [-3.4, 2.2, -5.0]], [[0, 1.2, 0.5], [0, 1.4, 1.0]], 50, { flick: [44.6, 45.21] });
  S(s(28), 'Oben: leere Rolltreppe, Haube kommt an', [[1.9, 6.3, 11.6], [1.8, 6.25, 11.4]], [[0.1, 5.0, 7.4], [0.1, 5.05, 8.2]], 44);
  S(s(28) + 0.8, 'Haube auf der Metallplatte', [[-1.5, 6.0, 11.2], [-1.45, 5.95, 11.05]], [[0.1, 5.2, 9.0], [0.1, 5.2, 9.3]], 40);
  F(s(29), 'Teppich: du + Blau schleichen rein', k => ({ p: [5.6, 2.1, 9.7], l: hd('du', 0.6) }), 50);
  F(s(30), 'Zwischen den Puppen (von oben)', k => ({ p: [12.6, 4.2, 6.3 + k * 0.2], l: hd('du', 0.2) }), 58);
  F(s(31), 'Eine streift deinen Arm', k => ({ p: [14.7, 1.7, 9.8], l: [12.0, 1.3, 9.9] }), 46);
  F(s(31) + 0.65, 'Arm an Arm (Visier)', k => ({ p: [14.0, 1.9, 8.4], l: [12.2, 1.35, 9.9] }), 44);
  F(s(32), 'Sie hört dich nicht – geht weiter', k => ({ p: [9.6, 1.6, 8.2], l: [lerp(11.8, 10.6, k), 1.6, 10.2] }), 46);
  F(s(33), 'Umkleiden-Vorhänge, ihr schleicht vorbei', k => ({ p: [12.0, 1.7, 3.8 + k * 0.2], l: [14.8, 1.1, 7.0] }), 50);
  F(s(33) + 1.03, 'Treppe hinter den Umkleiden', k => ({ p: [14.8, 3.4, 3.25 + k * 0.08], l: [18.2, 1.0, 4.8] }), 56);
  F(s(34), 'Du bist durch (von oben)', k => ({ p: [18.25, 7.3, 15.6], l: hd('du', 0.6) }), 52);
  F(s(35), 'Oben, Notlicht, Folge für Tag 2', k => ({ p: [18.35, 6.5, 12.9 + k * 0.4], l: [18.2, 5.9, 19.6] }), 50);
  SHOTS.forEach((x, i) => { x.t1 = i < SHOTS.length - 1 ? SHOTS[i + 1].t0 : DUR; });

  const RULE_T = s(10); // ab hier gilt die Regel (Einblendung im Overlay)
  function apply(t) {
    const sh = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    U.setDoors(ease((t - 4.25) / 0.75)); U.escalator.setTime(t);
    for (const n of ['du', 'blau', 'rot']) { const f = tr[n](t); placeActor(crew[n], f, pk[n], t, A); }
    crew.du.visible = true; crew.blau.visible = true; crew.rot.visible = t < 45.2;
    // Puppen
    for (const p of dollPlan) {
      const d = p.doll; d.visible = true;
      if (p.static) { d.position.set(p.static.x, p.static.y, p.static.z); d.rotation.y = p.static.ry; }
      else { const st = p.track(t); d.position.set(st.x, st.y, st.z); d.rotation.y = st.heading; p._v = st.v; p._ph = st.ph; }
      const v = p._v || 0; let headYaw = 0, headPitch = 0;
      if (t > W(25, 0) && !p.store) { const dx = 0 - d.position.x, dz = 2.6 - d.position.z; let a = Math.atan2(dx, dz) - d.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); headYaw = Math.max(-1.3, Math.min(1.3, a)) * ease((t - W(25, 0)) / 0.12); }
      else if (t > KL && !p.store && !p.top) headPitch = 0.15;
      if (p.store && p.track && t > 50.4) headPitch = 0.1;
      poseMannequin(d, { walk: { ph: p._ph || 0, amp: Math.min(1, v / 1.0) }, headYaw, headPitch, headTilt: p.tilt + (t > KL ? Math.sin(t * 0.7 + (p.wi || 0)) * 0.05 : 0), armOut: 0.02 });
    }
    // Maske („Helm“) fährt nach oben
    const HM0 = 45.21; helm.visible = t >= HM0 - 0.2;
    if (helm.visible) { const u = Math.min(1, (t - (HM0 - 0.2)) / 1.0); const z = lerp(6.6, 7.85, u); const z2 = t > HM0 + 0.8 ? lerp(7.85, 9.5, ease((t - HM0 - 0.8) / 0.7)) : z;
      helm.rotation.set(-1.2 - 0.4 * ease((t - HM0 - 0.8) / 0.7), 0.7, 0.2); helm.position.set(0, 0, 0); pose(helm, { phase: 2, breathe: 0, lookPitch: 0.6 }, 0); const hb = helm.userData.bones; hb.hip.scale.setScalar(0.04); hb.neck.scale.setScalar(25); helm.updateMatrixWorld(true);
      const hp = helm.userData.bones.head.getWorldPosition(new THREE.Vector3()); helm.position.set(0.05 - hp.x, escY(Math.min(z2, 7.8)) + 0.2 - hp.y, z2 - hp.z); }
    // Verdeckung an der Kamera
    camShot(camera, sh, t, A);
    for (const n of ['du', 'blau', 'rot']) { const ex = crew[n]; if (!ex.visible) continue; if (camera.position.distanceTo(ex.position.clone().setY(ex.position.y + 1.0)) < 0.7) ex.visible = false; }
    for (const p of dollPlan) { const d = p.doll; if (camera.position.distanceTo(d.position.clone().setY(d.position.y + 1.0)) < 0.7) d.visible = false; }
    // Licht
    const ll = camShot(camera, sh, t, A);
    const mood = t < KL ? 0 : t < s(28) ? 0.6 : 0.5;
    let k = 1; if (sh.flick && t > sh.flick[0]) k = [1, 0.2, 0.8, 0.05, 0.6, 0.0][Math.floor((t - sh.flick[0]) * 12) % 6];
    shotLights(ctx, 'mall', ll, { k, mood, key: 20, rim: 14, lamp: 9, hemi: 0.1, fog: 0.022, keySide: (SHOTS.indexOf(sh) % 2) ? 1 : -1 });
    scene.fog.color.setHex(0x0a0c16); scene.environmentIntensity = 0.22;
    ctx.neonFill.forEach(l => l.intensity = 3.5 * (sh.flick && t > sh.flick[0] ? k : 1));
    M.panel.emissiveIntensity = 2.2 * (sh.flick && t > sh.flick[0] ? k : 1);
  }
  const chk = checkShots(SHOTS.filter(x => x.t0 >= 4.2), DUR); chk.errs = chk.errs.filter(x => !x.startsWith('Lücke/Überlappung vor Shot 0')); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply, RULE_T };
}
