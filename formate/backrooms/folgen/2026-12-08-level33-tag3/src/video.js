// Level 33 – Liminal Retail, TAG 3: der Food-Court. Zeit t = absolute Videozeit (Hook ab Frame 0, kein Fahrstuhl).
// Gefahr: Verstecken (Köche-Puppen ohne Augen riechen alles Warme). Regel: „Iss nichts, das noch warm ist.“
import * as THREE from 'three';
import { makeTrack as T, makePoseKeys as PK, placeActor, camShot, checkShots, shotLights, ease, lerp } from './stage.js';
import { animSteam, steamTex, GT } from './foodcourt.js';
import { animDeko } from './deko.js';
const PI = Math.PI;
const TL = await (await fetch('./plan/timeline.json')).json();
export const DUR = +(TL.dur + 0.2).toFixed(3);
const s = i => TL.sentences[i].t0;
const W = (i, k) => TL.sentences[i].words[k][1];
const angTo = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);

export function build(ctx) {
  const { scene, camera, L, crew, cooks, dressCooks, pose, poseMannequin, M, key, rim, hemi, kitL, kitL2, coldL, ruleL } = ctx; const U = L.fc.userData; const A = [0, 0, 0];
  const SY = -0.43; // Sitzhöhe Explorer (Wurzel abgesenkt)
  const GX = GT[0], GZ = GT[1] - 0.72; // Stuhl des grünen Kollegen (schaut nach +z)
  const DOCH = s(4), EAT = s(7), RULE_ON = W(8, 3), LOOKB = W(9, 0), FORK = W(10, 3) + 0.05, BELL = W(11, 1) + 0.05, DOORS = W(12, 1), SNIFF = s(15), SMELL = s(17), HIDE = s(18), Q = s(20);
  const RUN = s(21) + 0.12, DUCK = W(21, 8), STOP = s(22), TURN = W(23, 0), POT = W(24, 1) + 0.12, GONE = s(25), COLD = s(26), FOG = s(27), SNIFF2 = s(28), AWAY = s(29), SLIDE = s(30);
  // ---------- Crew ----------
  const duT = T([[0, 0.3, 12.5, { ry: PI }], [2.5, 0.3, 9.4, { ry: PI }], [6.3, 0.75, 5.3, { ry: PI }], [7.4, 1.05, 4.3, { ry: 2.75 }], [HIDE, 1.05, 4.3, { ry: 2.75 }], [RUN + 0.4, 1.1, 4.25, { ry: 2.4 }],
    [38.5, 3.6, 3.9], [41.5, 6.0, 3.3], [43.6, 7.2, 2.2, { ry: PI / 2 }], [44.3, 7.55, 2.05, { ry: PI / 2 }], [45.0, 8.6, 2.05, { ry: -PI / 2, keepRy: 1 }], [COLD + 0.7, 9.3, 2.15, { ry: -PI / 2, keepRy: 1 }],
    [FOG - 0.2, 10.25, 2.25, { ry: -PI / 2, keepRy: 1 }], [DUR + 1, 10.3, 2.25, { ry: -PI / 2, keepRy: 1 }]], { stride: 1.3 });
  const grT = T([[0, GX, GZ, { y: SY, ry: 0 }], [RUN, GX, GZ, { y: SY, ry: 0 }], [RUN + 0.25, GX + 0.25, GZ - 0.2, { y: 0 }], [35.0, 3.9, -0.6, { lin: 1 }], [35.7, 3.65, -3.4, { lin: 1 }], [36.3, 0.6, -4.35, { lin: 1 }],
    [36.6, 0.3, -5.6, { lin: 1 }], [36.95, 0.75, -7.6], [37.35, 1.05, -9.35, { ry: 0.3 }], [DUR + 1, 1.05, -9.35, { ry: 0.3 }]], { stride: 1.6 });
  const tr = { du: duT, gruen: grT };
  const pk = {
    du: PK([[0, {}], [DOCH - 0.05, {}], [DOCH + 0.1, { flinch: 0.85, brace: 0.35 }], [DOCH + 0.6, { flinch: 0.2, brace: 0.3 }], [s(5) + 0.4, { lookPitch: 0.12 }], [s(8), { lookPitch: 0.1 }], [RULE_ON, { lookPitch: -0.25, lookYaw: 0.25 }], [s(10), { lookPitch: -0.2, lookYaw: 0.2 }],
      [BELL, { lookPitch: -0.1, lookYaw: 0.35 }], [BELL + 0.2, { flinch: 0.5, brace: 0.3, lookYaw: 0.35 }], [DOORS + 0.5, { brace: 0.45, lookYaw: 0.4 }], [SMELL, { brace: 0.5, lookYaw: -0.2 }], [HIDE, { brace: 0.5 }], [HIDE + 0.35, { crouch: 0.7, brace: 0.5, lookYaw: -0.3 }], [RUN + 0.4, { crouch: 0.75, brace: 0.5, lookYaw: -0.6 }],
      [37.0, { crouch: 0.55, brace: 0.4 }], [43.6, { crouch: 0.4, brace: 0.4 }], [44.3, { crouch: 0.2, brace: 0.3, reachL: 0.6 }], [45.0, { brace: 0.3, reachL: 0.95, reachR: 0.4 }], [COLD + 1.1, { brace: 0.3, reachL: 0.95, reachR: 0.4 }], [COLD + 1.5, { brace: 0.45, flinch: 0.3 }],
      [FOG, { brace: 0.5, lookPitch: 0.05 }], [SNIFF2, { brace: 0.6, flinch: 0.4 }], [AWAY + 0.3, { brace: 0.5, flinch: 0.25 }], [SLIDE, { brace: 0.4 }], [SLIDE + 1.1, { crouch: 0.75, brace: 0.25, lookPitch: 0.25 }], [DUR + 1, { crouch: 0.8, brace: 0.2, lookPitch: 0.35 }]]),
    gruen: PK([[0, { sit: 1, reachR: 0.35, lookPitch: 0.3 }], [3.0, { sit: 1, reachR: 0.95, lookPitch: 0.05 }], [3.5, { sit: 1, reachR: 0.4, lookPitch: 0.3 }], [6.6, { sit: 1, reachR: 0.4, lookPitch: 0.3 }], [DOCH + 0.3, { sit: 1, reachR: 0.4, lookPitch: 0.1, lookYaw: -0.35 }],
      [s(6) + 0.3, { sit: 1, reachR: 0.5, lookYaw: -0.45, reachL: 0.3 }], [EAT, { sit: 1, reachR: 0.5, lookPitch: 0.2 }], [EAT + 0.35, { sit: 1, reachR: 1.0, lookPitch: 0.0 }], [EAT + 0.7, { sit: 1, reachR: 0.55, lookPitch: 0.2 }], [EAT + 1.0, { sit: 1, reachR: 1.0, lookPitch: 0.0 }],
      [LOOKB, { sit: 1, reachR: 0.9, lookYaw: 0.2 }], [LOOKB + 0.4, { sit: 1, reachR: 0.85, lookYaw: 1.25, twist: 0.45 }], [FORK - 0.05, { sit: 1, reachR: 0.85, lookYaw: 1.25, twist: 0.45 }], [FORK + 0.25, { sit: 1, reachR: 0.3, lookYaw: 0.6, twist: 0.2, flinch: 0.4 }],
      [BELL + 0.1, { sit: 1, reachR: 0.3, lookYaw: 0.8, twist: 0.35, flinch: 0.7 }], [DOORS + 0.6, { sit: 1, reachR: 0.2, lookYaw: 1.0, twist: 0.4, brace: 0.4 }], [SMELL, { sit: 1, brace: 0.5, lookYaw: -0.6 }], [SMELL + 0.3, { sit: 1, brace: 0.7, flinch: 0.8, lookYaw: -0.8 }],
      [RUN, { sit: 1, brace: 0.6, flinch: 0.5 }], [RUN + 0.25, { sit: 0, brace: 0.2 }], [DUCK, { brace: 0.3 }], [37.35, { crouch: 1, brace: 0.6 }], [POT, { crouch: 1, brace: 0.6 }], [POT + 0.2, { crouch: 1, brace: 0.8, flinch: 0.9 }], [DUR + 1, { crouch: 1, brace: 0.8, flinch: 0.9 }]]),
  };
  // ---------- Köche: Segmente (Schnitt-Sprünge erlaubt) ----------
  const seg = (list) => t => { let f = list[0][1]; for (const [t0, tr] of list) if (t >= t0) f = tr; return f(t); };
  const K = (x, z, ry) => [0, x, z, { ry }];
  const OFFSTAGE = T([[0, 0, -10.6, { ry: 0 }], [1, 0.0, -10.6, { ry: 0 }]]);
  const tK = (k) => angTo(k[0], k[1], 0, -5.2);
  const cT = [
    seg([[0, T([[0, -0.3, -10.3, { ry: 0 }], [DOORS - 0.2, -0.3, -6.4, { ry: 0 }], [20.7, -0.3, -4.0], [23.0, -1.75, -1.6, { ry: -PI / 2 }], [TURN + 0.2, -1.75, -1.6, { ry: -PI / 2 }], [TURN + 0.5, -1.75, -1.6, { ry: tK([-1.75, -1.6]) }], [43.5, -0.6, -2.9], [46.2, 3.6, 0.4], [48.8, 7.25, 1.75], [SNIFF2 - 0.1, 7.35, 1.75, { ry: PI / 2 }], [AWAY + 0.2, 7.35, 1.75, { ry: PI / 2 }], [AWAY + 0.45, 7.4, 2.0, { ry: PI }], [55, 6.8, -1.6], [DUR + 1, 6.8, -1.7]], { stride: 1.2 })]]),
    seg([[0, T([[0, 0.3, -10.3, { ry: 0 }], [DOORS - 0.1, 0.3, -6.8, { ry: 0 }], [21.1, 0.3, -4.0], [23.3, 1.75, -1.6, { ry: PI / 2 }], [TURN + 0.7, 1.75, -1.6, { ry: PI / 2 }], [TURN + 1.0, 1.75, -1.6, { ry: tK([1.75, -1.6]) }], [POT - 0.3, 1.75, -1.6, { ry: tK([1.75, -1.6]) }], [GONE, 0.6, -4.2]], { stride: 1.2 })],
      [GONE - 0.01, T([[0, 0.35, -9.95, { ry: 0.9 }], [DUR + 1, 0.35, -9.95, { ry: 0.9 }]])]]),
    seg([[0, T([[0, -0.3, -10.6, { ry: 0 }], [DOORS + 0.1, -0.3, -7.2, { ry: 0 }], [21.9, -0.2, -3.5], [24.4, -1.75, 1.6, { ry: -PI / 2 }], [TURN + 1.2, -1.75, 1.6, { ry: -PI / 2 }], [TURN + 1.5, -1.75, 1.6, { ry: tK([-1.75, 1.6]) }]], { stride: 1.2 })],
      [GONE - 0.01, T([[0, -1.4, -6.7, { ry: 2.6 }], [DUR + 1, -1.4, -6.7, { ry: 2.6 }]])]]),
    seg([[0, T([[0, 0.3, -10.8, { ry: 0 }], [DOORS + 0.3, 0.3, -7.6, { ry: 0 }], [22.4, 0.2, -3.0], [24.8, 0.95, 0.3, { ry: 0.6 }], [SMELL + 0.5, 0.95, 0.3, { ry: 0.9 }], [SMELL + 1.6, 1.55, 0.72, { ry: 1.4 }], [TURN + 1.7, 1.55, 0.72, { ry: 1.4 }], [TURN + 2.0, 1.55, 0.72, { ry: tK([1.55, 0.72]) }]], { stride: 1.2 })],
      [GONE - 0.01, T([[0, 1.75, -10.35, { ry: -0.63 }], [DUR + 1, 1.75, -10.35, { ry: -0.63 }]])]]),
  ];
  // Kopf-/Körperhaltung der Köche
  function cookPose(i, t, st) {
    const o = { headYaw: 0, headPitch: 0.05, lean: 0, armL: 0.15, armR: 0.15, headTilt: 0 };
    const sniff = (a, k = 1) => { o.headPitch = 0.35 * k; o.lean = 0.28 * k; o.headYaw = Math.sin(t * 7 + i) * 0.1 * k; o.headTilt = Math.sin(t * 3.1 + i * 2) * 0.08 * k; };
    if (t >= SNIFF - 0.1 + i * 0.25 && t < SMELL) sniff(1, Math.min(1, (t - SNIFF + 0.1 - i * 0.25) / 0.35));
    if (t >= SMELL && t < TURN + 0.2 + 0.5 * i) { // Köpfe zum grünen Kollegen
      const c = cooks[i].position; const a = angTo(c.x, c.z, GX, GZ) - cooks[i].rotation.y; const aa = Math.atan2(Math.sin(a), Math.cos(a)); const k = Math.min(1, (t - SMELL) / 0.18);
      o.headYaw = Math.max(-1.2, Math.min(1.2, aa)) * k; o.twist = Math.max(-0.5, Math.min(0.5, aa - o.headYaw)) * k; o.headPitch = 0.12; o.lean = 0.06; o.armL = o.armR = 0.3;
      if (t >= STOP) { o.headYaw += 0; }
    }
    if (t >= GONE && t < COLD) { o.headPitch = 0.45; o.lean = 0.2; o.armL = 0.35; o.armR = 0.3; }
    if (i === 0 && t >= SNIFF2 - 0.2 && t < AWAY + 0.2) sniff(1, 1.2);
    if (st.v > 0.2) { o.armL = 0.1; o.armR = 0.1; }
    return o;
  }

  // ---------- Shots ----------
  const SHOTS = []; const S = (t0, name, p, l, fov = 48, x = {}) => SHOTS.push({ t0, name, loc: 'fc', p, l, fov, ...x });
  const F = (t0, name, fn, fov = 46, x = {}) => SHOTS.push({ t0, name, loc: 'fc', fn, fov, ...x });
  const v = new THREE.Vector3();
  const hp = (n) => { crew[n].userData.bones.head.getWorldPosition(v); return [v.x, v.y, v.z]; };
  const ch = (i) => { cooks[i].userData.bones['head_07'].getWorldPosition(v); return [v.x, v.y, v.z]; };
  const face = (i, d = 1.5, side = 0, dy = 0) => { const c = ch(i); const r = cooks[i].rotation.y + side; return { p: [c[0] + Math.sin(r) * d, c[1] + dy, c[2] + Math.cos(r) * d], l: [c[0], c[1] - 0.05, c[2]] }; };
  // Hook
  F(0, 'Hook: du kommst zügig rein, dampfende Tabletts vorn', k => ({ p: [-3.45, 1.6, 4.9 + k * 0.5], l: [hp('du')[0] * 0.62 - 2.6 * 0.38, 1.25, hp('du')[2] * 0.62 + 8.0 * 0.38] }), 52, { z: 'hall' });
  F(1.2, 'seitlich mitfahren zwischen den Tischen', k => ({ p: [hp('du')[0] - 2.9, 1.75, hp('du')[2] - 0.3], l: hp('du') }), 46, { z: 'hall' });
  S(s(1), 'Tag 3: Totale von oben über alle Tische', [[-6.6, 3.7, 10.0], [-6.3, 3.6, 9.6]], [[0.6, 0.6, 2.4], [0.6, 0.6, 2.4]], 54, { z: 'hall' });
  S(s(2), 'Food-Court: Reihen mit Tabletts (Kran)', [[-3.4, 1.75, 2.0], [-3.15, 1.95, 2.5]], [[-1.6, 0.6, 6.6], [-1.6, 0.6, 6.6]], 50, { z: 'hall', keep: 1 });
  S(W(2, 5), 'Tablett mit Burger dampft', [[-1.5, 1.6, 6.1], [-1.6, 1.55, 5.9]], [[-2.6, 0.85, 4.8], [-2.6, 0.85, 4.8]], 46, { z: 'hall' });
  S(W(2, 10), 'Dampf im Gegenlicht, du im Hintergrund', [[3.45, 1.4, 5.75], [3.4, 1.35, 5.6]], [[2.55, 0.95, 4.75], [2.55, 0.95, 4.75]], 46, { z: 'hall' });
  S(s(3), 'Aber hier ist niemand (von der Theke)', [[0.0, 2.5, -3.4], [0.0, 2.5, -2.8]], [[0.6, 1.1, 5.0], [0.6, 1.1, 5.0]], 50, { z: 'hall' });
  F(DOCH, 'Doch! – über die Schulter zum Grünen', k => ({ p: [2.45, 1.95, 6.1 - k * 0.2], l: [GX, 1.0, GZ] }), 48, { z: 'hall', shake: 0.03, shakeDur: 0.3 });
  S(s(5), 'Grüner sitzt am Tisch (von vorn)', [[2.2, 1.5, 3.25], [2.25, 1.45, 2.95]], [[GX, 1.0, GZ], [GX, 1.0, GZ]], 46, { z: 'hall' });
  S(W(5, 5), 'grünes Band am Arm (seitlich)', [[4.6, 1.65, 2.1], [4.5, 1.65, 1.9]], [[GX, 1.15, GZ], [GX, 1.15, GZ]], 44, { z: 'hall' });
  S(s(6), 'anderes Team: beide im Bild (seitlich)', [[3.55, 1.85, -1.25], [3.5, 1.85, -1.05]], [[1.05, 1.3, 4.3], [1.05, 1.3, 4.3]], 46, { z: 'hall' });
  S(s(7), 'Und er isst (von vorn, Gabel zum Visier)', [[1.85, 1.45, 2.75], [1.9, 1.42, 2.55]], [[GX, 1.1, GZ], [GX, 1.1, GZ]], 46, { z: 'hall' });
  S(s(8), 'Blick zur Theke', [[0.4, 1.7, 3.8], [0.4, 1.75, 3.2]], [[0, 2.5, -5], [0, 2.5, -5]], 50, { z: 'hall' });
  S(RULE_ON - 0.05, 'Regel-Tafel geht flackernd an', [[-0.6, 2.4, 1.1], [-0.5, 2.45, 0.7]], [[0, 3.05, -5], [0, 3.05, -5]], 50, { z: 'hall' });
  S(s(9), 'Regel lesbar (frontal)', [[0, 2.15, 1.3], [0, 2.2, 0.95]], [[0, 3.0, -5], [0, 3.0, -5]], 50, { z: 'hall' });
  S(W(9, 4), 'Grüner dreht sich zur Tafel um', [[3.35, 1.35, 2.35], [3.3, 1.37, 2.2]], [[0.3, 2.2, -4.6], [0.3, 2.2, -4.6]], 52, { z: 'hall' });
  S(s(10), 'Gabel fällt aufs Tablett', [[4.1, 1.65, 2.7], [4.0, 1.62, 2.6]], [[2.4, 0.95, 1.1], [GX, 0.9, GZ + 0.5]], 46, { z: 'hall' });
  S(s(11), 'Küchenglocke klingelt (niemand da)', [[2.25, 1.55, -3.4], [2.15, 1.52, -3.55]], [[1.25, 1.15, -4.4], [1.25, 1.15, -4.4]], 44, { z: 'hall' });
  S(W(11, 2), 'Totale: beide schauen zur Theke', [[1.6, 2.8, 7.6], [1.6, 2.75, 7.2]], [[1.4, 1.0, -3.0], [1.4, 1.0, -3.0]], 52, { z: 'hall' });
  S(s(12), 'Schwingtüren schlagen auf (von vorn unten)', [[0.25, 1.15, 0.6], [0.25, 1.2, 0.2]], [[0, 1.78, -5.5], [0, 1.78, -5.5]], 50, { z: 'hall', keep: 1 });
  S(W(12, 4), 'Köche kommen raus (über die Theke)', [[-3.3, 2.2, -2.1], [-3.2, 2.2, -2.2]], [[0, 2.6, -4.96], [0, 2.6, -4.96]], 62, { z: 'hall' });
  S(W(12, 6), 'Köche gehen in die Halle (von vorn)', [[1.9, 1.3, 2.4], [1.85, 1.33, 2.2]], [[0.15, 1.95, -4.6], [0.15, 1.95, -4.6]], 52, { z: 'hall' });
  F(s(13), 'Puppen: Gesicht ohne Augen', k => face(1, 1.55, 0.25 - k * 0.1, 0.05), 44, { z: 'hall' });
  F(s(14), 'Ohne Augen: zweites Gesicht seitlich', k => face(0, 1.6, -0.6 + k * 0.1, 0.0), 44, { z: 'hall' });
  S(s(15), 'Koch beugt sich übers Tablett', [[-3.75, 1.45, -1.05], [-3.7, 1.42, -1.15]], [[-1.95, 1.35, -1.6], [-1.95, 1.35, -1.6]], 46, { z: 'hall', lk: 0.5 });
  S(W(15, 6) - 0.05, 'zweiter Koch schnüffelt', [[3.7, 1.5, -2.2], [3.6, 1.48, -2.1]], [[1.95, 1.3, -1.6], [1.95, 1.3, -1.6]], 46, { z: 'hall', lk: 0.5 });
  S(W(15, 8), 'Totale: alle vier über den Tabletts', [[-6.8, 3.6, 0.6], [-6.6, 3.55, 0.4]], [[0, 0.9, -0.6], [0, 0.9, -0.6]], 50, { z: 'hall' });
  S(s(16), 'Sie sehen nichts: Koch am Tisch des Grünen', [[3.85, 1.55, 2.75], [3.8, 1.52, 2.6]], [[1.2, 1.4, 0.3], [1.2, 1.4, 0.3]], 46, { z: 'hall' });
  S(s(17), 'Köpfe schnappen zum Grünen (über seine Schulter)', [[3.05, 1.7, 0.1], [3.0, 1.7, 0.2]], [[0.2, 1.45, -0.8], [0.2, 1.45, -0.8]], 48, { z: 'hall', shake: 0.025, shakeDur: 0.25 });
  S(W(17, 2), 'Koch tritt ganz nah an den Grünen', [[1.6, 1.55, 3.0], [1.65, 1.52, 2.85]], [[2.05, 1.25, 0.8], [2.05, 1.25, 0.8]], 46, { z: 'hall' });
  F(HIDE, 'du duckst dich hinter den Tisch', k => ({ p: [hp('du')[0] - 3.0, 1.35, hp('du')[2] + 2.3 + k * 0.1], l: [hp('du')[0], hp('du')[1] - 0.2, hp('du')[2]] }), 48, { z: 'hall' });
  S(s(19), 'Sofort: Push-in über den Raum', [[0.2, 3.7, 8.2], [0.2, 3.4, 7.0]], [[0.6, 0.8, 0.2], [0.6, 0.8, 0.2]], 52, { z: 'hall', keep: 1 });
  S(Q, 'Frage: du und der Grüne zwischen den Köchen', [[4.4, 1.95, 6.2], [4.25, 1.95, 5.9]], [[0.8, 0.7, 2.6], [0.8, 0.7, 2.6]], 50, { z: 'hall' });
  S(W(20, 4) - 0.05, 'A: warme Küche (durch die Tür)', [[0.05, 1.6, -2.9], [0.05, 1.6, -3.4]], [[0.2, 1.2, -8.5], [0, 1.2, -8.5]], 50, { z: 'kitchen' });
  S(W(20, 8), 'A: Herd, Töpfe dampfen', [[-2.0, 1.85, -6.5], [-1.8, 1.8, -6.7]], [[0.4, 1.0, -8.6], [0.4, 1.0, -8.6]], 48, { z: 'kitchen' });
  S(W(20, 9), 'B: Kühlraum-Tür', [[4.9, 1.7, 3.8], [5.05, 1.7, 3.6]], [[8.0, 1.75, 2.0], [8.0, 1.75, 2.0]], 54, { z: 'hall' });
  S(W(20, 11) + 0.06, 'B: eiskalt innen', [[11.0, 2.2, 0.35], [10.9, 2.15, 0.45]], [[8.6, 1.0, 2.6], [8.6, 1.0, 2.6]], 54, { z: 'cold' });
  F(s(21), 'Grüner springt auf und rennt', k => ({ p: [2.1, 1.45, -2.7], l: [hp('gruen')[0], hp('gruen')[1] - 0.25, hp('gruen')[2]] }), 50, { z: 'hall' });
  F(W(21, 4), 'er rennt an den Köchen vorbei', k => { const g = hp('gruen'); return { p: [-1.0, 1.5, -2.2], l: [g[0], 1.1, g[2]] }; }, 44, { z: 'hall' });
  S(W(21, 7), 'Küche: er duckt sich hinter den Herd', [[-2.7, 1.7, -10.3], [-2.6, 1.65, -10.2]], [[0.6, 0.8, -7.6], [0.8, 0.75, -8.6]], 52, { z: 'kitchen' });
  S(STOP, 'Köche bleiben stehen (tief zwischen ihnen)', [[-4.3, 1.5, 3.4], [-4.2, 1.5, 3.2]], [[1.0, 1.3, -1.4], [1.0, 1.3, -1.4]], 50, { z: 'hall' });
  S(s(23), 'einer nach dem anderen dreht sich (von der Küche aus)', [[0.7, 1.7, -4.4], [0.65, 1.7, -4.2]], [[-1.75, 1.3, -0.6], [-1.75, 1.3, -0.6]], 50, { z: 'hall' });
  F(W(23, 4), 'Gesicht dreht sich zur Küche', k => face(3, 1.6, 0.35, 0.05), 46, { z: 'hall' });
  S(s(24), 'Topf scheppert hinter dem Herd', [[3.15, 1.95, -10.6], [3.1, 1.92, -10.5]], [[1.3, 0.85, -9.0], [1.3, 0.85, -9.0]], 50, { z: 'kitchen', shake: 0.03, shakeAt: POT + 0.35, shakeDur: 0.3 });
  S(s(25), 'nur das Funkgerät auf den Fliesen', [[2.75, 1.25, -10.1], [2.7, 1.2, -10.05]], [[1.05, 0.05, -9.4], [1.05, 0.12, -9.4]], 48, { z: 'kitchen' });
  S(W(25, 4), 'Köche stehen um den Herd (von der Tür)', [[-0.6, 1.75, -5.6], [-0.55, 1.75, -5.8]], [[1.0, 1.0, -9.4], [1.0, 1.0, -9.4]], 48, { z: 'kitchen' });
  S(COLD, 'Kühlraum: du ziehst die Tür zu (innen)', [[11.0, 1.7, 3.8], [10.95, 1.7, 3.7]], [[8.5, 1.3, 2.0], [8.5, 1.3, 2.0]], 52, { z: 'cold' });
  S(W(26, 3), 'Tür fällt zu (von der Halle)', [[5.2, 1.65, 0.2], [5.3, 1.65, 0.35]], [[8.0, 1.65, 2.0], [8.0, 1.65, 2.0]], 54, { z: 'hall' });
  F(FOG, 'Visier beschlägt (frontal, eisblau)', k => ({ p: [8.75, 1.6, 2.65 - k * 0.1], l: hp('du') }), 46, { z: 'cold' });
  F(W(27, 2), 'Atem friert (seitlich)', k => ({ p: [hp('du')[0] - 0.4, 1.65, hp('du')[2] + 1.6], l: hp('du') }), 44, { z: 'cold' });
  F(SNIFF2, 'Koch am Türspalt (über deine Schulter)', k => ({ p: [10.65, 2.15, 3.55], l: [8.2, 1.35, 1.85] }), 54, { z: 'cold' });
  F(W(28, 2), 'Koch schnüffelt an der Tür (Halle)', k => ({ p: [5.2, 1.9, 4.2 - k * 0.1], l: [7.43, 1.8, 2.19] }), 50, { z: 'hall' });
  F(AWAY, 'und geht weiter', k => ({ p: [4.6, 2.0, 4.6], l: [ch(0)[0], 1.6, ch(0)[2]] }), 52, { z: 'hall' });
  F(SLIDE, 'du atmest aus (innen)', k => ({ p: [8.8, 1.9, 3.7], l: [hp('du')[0], hp('du')[1] - 0.15, hp('du')[2]] }), 48, { z: 'cold' });
  F(W(30, 3), 'du rutschst am Regal runter', k => ({ p: [9.0, 1.2, 1.0], l: [hp('du')[0], hp('du')[1] - 0.2, hp('du')[2]] }), 48, { z: 'cold' });
  S(s(31), 'Kommentiere: von oben, Frost', [[9.2, 2.75, 3.6], [9.3, 2.8, 3.5]], [[10.3, 0.6, 2.2], [10.3, 0.6, 2.2]], 54, { z: 'cold' });
  F(W(31, 3), 'frontal tief', k => ({ p: [8.7, 0.95, 2.0 + k * 0.15], l: hp('du') }), 50, { z: 'cold' });
  S(s(32), 'Folge für Tag 4: Halle leer, Dampf', [[0.2, 2.6, 9.6], [0.2, 2.7, 9.2]], [[0.6, 1.0, 0.0], [0.6, 1.0, 0.0]], 52, { z: 'hall' });
  F(W(32, 2), 'Schluss: Visier im Eislicht', k => ({ p: [8.7, 1.25, 2.45], l: hp('du') }), 46, { z: 'cold' });
  SHOTS.forEach((x, i) => { x.t1 = i < SHOTS.length - 1 ? SHOTS[i + 1].t0 : DUR; });
  // v2 Standbild-Stil (Nils 08.12.): Figuren frieren pro Einstellung ein (Moment tf), nur Kamera + Welt (Dampf, Licht, Nebel) leben.
  // Kamerabewegungen kräftiger: feste Fahrten x1,8, Verfolger-Einstellungen bekommen einen Push-in.
  SHOTS.forEach(x => { if (x.p && x.p[1] && !x.keep) { const a = x.p[0], b = x.p[1]; x.p = [a, a.map((v, j) => v + (b[j] - v) * 1.8)]; } });
  const byName = n => SHOTS.find(x => x.name.startsWith(n));
  byName('Gabel fällt').tf = FORK + 0.12; Object.assign(byName('Gabel fällt'), { orbit: 1, fn: k => { const c = U.fork.position; const a = 0.25 + k * 0.8; return { p: [c.x + Math.sin(a) * 1.45, c.y + 0.5, c.z + Math.cos(a) * 1.45], l: [c.x, c.y - 0.05, c.z] }; }, p: null, fov: 44 });
  Object.assign(byName('Topf scheppert'), { tf: POT + 0.24, shake: 0, p: [[3.45, 2.7, -10.7], [3.2, 2.55, -10.55]], l: [[1.2, 0.6, -8.9], [1.2, 0.6, -8.9]], fov: 54 });
  byName('Grüner springt auf').tf = RUN + 0.55; byName('er rennt an den Köchen').tf = 35.95; byName('Küche: er duckt').tf = 37.7;
  byName('Doch!').tf = DOCH + 0.15; byName('Schwingtüren schlagen').tf = DOORS + 0.25; 
  byName('Kühlraum: du ziehst').tf = 45.2; byName('Tür fällt zu (von der Halle)').tf = 46.6;

  // ---------- Atem / Visier-Beschlag ----------
  const breath = []; for (let i = 0; i < 4; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex(), transparent: true, depthWrite: false, opacity: 0, color: 0xdff4ff })); sp.renderOrder = 7; scene.add(sp); breath.push(sp); }
  const fogV = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex(), transparent: true, depthWrite: false, opacity: 0, color: 0xeaf6ff })); fogV.renderOrder = 8; scene.add(fogV);
  const _hq = new THREE.Quaternion(), _f = new THREE.Vector3();

  function apply(t) {
    const sh = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    const T0 = t; const tf = sh.tf ?? (sh.t0 + (sh.t1 - sh.t0) * 0.5); t = tf; // eingefrorener Moment dieser Einstellung
    for (const n of ['du', 'gruen']) { placeActor(crew[n], tr[n], pk[n], t, A); crew[n].visible = true; }
    if (t >= GONE) crew.gruen.visible = false;
    // Köche
    cooks.forEach((c, i) => {
      const st = cT[i](t); c.position.set(st.x, 0, st.z); c.rotation.y = st.heading; c.visible = t >= DOORS - 0.3;
      const o = cookPose(i, t, st); poseMannequin(c, { walk: { ph: st.ph * 1.0, amp: Math.min(1, st.v / 0.9) }, ...o });
    });
    dressCooks();
    // Gabel
    crew.gruen.userData.bones.wristR.getWorldPosition(v); const fp0 = v.clone().add(new THREE.Vector3(0, 0.02, 0.06));
    if (t < FORK) { U.fork.position.copy(fp0); U.fork.rotation.set(-0.6, 0, 0); }
    else { const u = Math.min(1, (t - FORK) / 0.28); const p0 = fp0; U.fork.position.set(p0.x, lerp(p0.y, 0.8, u * u), lerp(p0.z, GZ + 0.55, u)); U.fork.rotation.set(lerp(-0.6, 0, u), u * 1.2, 0); if (u >= 1) U.fork.position.y = 0.8 + Math.abs(Math.sin((t - FORK - 0.28) * 25)) * 0.01 * Math.max(0, 1 - (t - FORK - 0.28) * 4); }
    // Glocke
    { const u = t - BELL; const a = u > 0 ? Math.exp(-u * 5) : 0; U.bellDome.scale.setScalar(1 + 0.04 * a * Math.sin(u * 90)); U.bell.rotation.z = 0.06 * a * Math.sin(u * 40); }
    // Türen
    U.setDoors(t < DOORS - 0.1 ? 0 : t < DOORS + 0.3 ? ease((t - DOORS + 0.1) / 0.4) : 1 - 0.08 * Math.sin((t - DOORS) * 3) * Math.exp(-(t - DOORS) * 0.6));
    U.setCold(t < 43.4 ? 0 : t < 44.0 ? ease((t - 43.4) / 0.6) : t < 45.3 ? 1 : t < COLD + 1.0 ? 1 - ease((t - 45.3) / (COLD + 1.0 - 45.3)) : 0);
    // Stuhl dreht sich noch (jemand ist gerade aufgestanden) – Tisch (-2.6, 1.6)
    { const c = U.tables[5].chairs[1]; c.userData.r0 ??= c.rotation.y; c.rotation.y = c.userData.r0 + 0.5 * Math.exp(-Math.max(0, t - 5.6) * 0.35) * Math.sin(Math.max(0, t - 5.6) * 1.4) + (t < 5.6 ? 0.5 * Math.sin(0) : 0); }
    // Regel-Tafel
    { let k = 0; if (T0 >= RULE_ON) { const u = T0 - RULE_ON; k = u < 0.45 ? [0.2, 1.0, 0.1, 0.8, 0.0, 1.0, 0.6, 1.0, 1.0][Math.floor(u * 20)] ?? 1 : 1; } U.rule.userData.mat.emissiveIntensity = 1.7 * k; ruleL.intensity = 3 * k; }
    // Topf fällt
    { const p = U.fallPot, p0 = U.fallPot0; const u = (t - POT); if (u < 0) { p.position.copy(p0); p.rotation.set(0, 0, 0); } else { const a = Math.min(1, u / 0.12), b = Math.max(0, Math.min(1, (u - 0.12) / 0.32)); p.position.set(p0.x - 0.05 * a, lerp(p0.y, 0.08, b * b), p0.z - 0.35 * a - 0.25 * b); p.rotation.set(-1.4 * b - 0.2 * a, 0, 0.3 * b); } }
    // Funkgerät
    U.radio.visible = t >= GONE; U.radio.position.set(1.05, 0.0, -9.42); U.radio.rotation.set(0, 0.7, 0); U.radioLed.material.emissiveIntensity = (Math.floor(t * 4) % 2) ? 5 : 0.5;
    t = T0; animSteam(U, t, 1); animDeko(U, t);
    // Kamera
    const ll = camShot(camera, sh, t, A);
    if (sh.fn && !sh.orbit) { const kl = (t - sh.t0) / (sh.t1 - sh.t0); const d = new THREE.Vector3(ll[0], ll[1], ll[2]).sub(camera.position); const L = d.length(); camera.position.addScaledVector(d.normalize(), Math.min(0.45, L * 0.18) * (kl - 0.5)); }
    for (const n of ['du', 'gruen']) { const ex = crew[n]; if (!ex.visible) continue; if (camera.position.distanceTo(ex.position.clone().setY(ex.position.y + 1.0)) < 0.7) ex.visible = false; }
    // Atem / Beschlag (nur im Kühlraum)
    crew.du.userData.bones.head.getWorldPosition(v); crew.du.getWorldQuaternion(_hq); _f.set(0, 0, 1).applyQuaternion(_hq);
    breath.forEach((b, i) => { const u = ((t * 0.55 + i * 0.25) % 1); const on = t >= COLD + 0.8 ? 1 : 0; b.position.copy(v).addScaledVector(_f, 0.22 + u * 0.45).add(new THREE.Vector3(0, -0.05 + u * 0.2, 0)); const sc = 0.12 + u * 0.35; b.scale.set(sc, sc, sc); b.material.opacity = on * 0.55 * Math.sin(u * PI) * (0.6 + 0.4 * Math.sin(t * 2.3 + i)); });
    const fk = t < FOG ? 0 : Math.min(1, (t - FOG) / 1.0); fogV.position.copy(v).addScaledVector(_f, 0.17).add(new THREE.Vector3(0, -0.02, 0)); fogV.scale.set(0.22, 0.2, 1); fogV.material.opacity = 0.6 * fk;
    // Licht
    const z = sh.z || 'hall'; const side = (SHOTS.indexOf(sh) % 2) ? 1 : -1;
    if (z === 'hall') shotLights(ctx, 'fc', ll, { lamp: 7, key: 13, rim: 12, hemi: 0.12, fog: 0.032, col: 0xffdcb4, keySide: side, k: sh.lk ?? 1 });
    else if (z === 'kitchen') { shotLights(ctx, 'fc', ll, { lamp: 7, key: 12, rim: 10, hemi: 0.1, fog: 0.035, col: 0xffc890, keySide: side }); }
    else { shotLights(ctx, 'fc', ll, { lamp: 7, key: 8, rim: 12, hemi: 0.14, fog: 0.04, col: 0xd6ecff, keySide: side }); key.color.setHex(0xf0f6ff); rim.color.setHex(0xa8d8ff); scene.fog.color.setHex(0x0a141c); }
    kitL.intensity = 10; kitL2.intensity = 4; coldL.intensity = z === 'cold' ? 6 : 3; coldL.color.setHex(0xbfe0ff);
    // Neon-Schild NUDELN flackert im Hook
    M.panel.emissiveIntensity = 2.4 * (t > 0.9 && t < 1.5 ? [1, 0.3, 1, 0.1, 1, 0.6, 1, 1, 0.2, 1, 1, 1, 1, 1, 1, 1, 1, 1][Math.floor((t - 0.9) * 30)] ?? 1 : 1);
    scene.environmentIntensity = z === 'cold' ? 0.12 : 0.16;
  }
  const chk = checkShots(SHOTS, DUR); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
