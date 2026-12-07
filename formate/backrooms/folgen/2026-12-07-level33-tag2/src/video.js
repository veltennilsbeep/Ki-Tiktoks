// Level 33 – Liminal Retail, TAG 2: das Kino. Zeit t = absolute Videozeit (kein Intro, Hook ab Frame 0).
import * as THREE from 'three';
import { makeTrack as T, makePoseKeys as PK, placeActor, camShot, checkShots, shotLights, ease, lerp } from './stage.js';
import { rampY, ROW_Z, ROW_Y, SEAT_X, TOP_Y } from './kino.js';
const PI = Math.PI;
const TL = await (await fetch('./plan/timeline.json')).json();
export const DUR = TL.dur; const EXT = 49.2; // v2: Ende um den neuen Schlusssatz verlängert
const s = i => TL.sentences[i].t0;
const W = (i, k) => TL.sentences[i].words[k][1];
const [P0, P1] = TL.pause;
const ry = (z) => rampY(z);

export function build(ctx) {
  const { scene, camera, L, crew, dolls, lamps, pose, poseMannequin, pool, M, scrL, exitL, hallL, key, rim, hemi } = ctx; const U = L.kino.userData; const A = [0, 0, 0];
  const DARK = s(12), TEAR = W(11, 1), BURN = W(11, 3), LAMPON = W(12, 2) + 0.15, RUN = s(14) + 0.05, GRAB = 32.86, GONE = s(16), ROLL0 = s(17), ROLL1 = s(17) + 1.5;
  const LY = -0.75; // Blick nach links zur Puppe am Gang
  const BACK0 = s(18), LAST = s(20), DOOR0 = W(21, 2), OUT = s(22);

  // ---------- Crew ----------
  const duT = T([[-2.7, 0.25, 13.9, { y: TOP_Y, ry: PI }], [-0.4, 0.25, 11.2, { y: TOP_Y, ry: PI, lin: 1 }], [2.4, 0.25, 9.2, { y: ry(9.2), ry: PI }], [8.15, 0.25, 9.2, { y: ry(9.2), ry: PI }], [10.6, 0.25, 7.2, { y: ry(7.2), ry: PI }], [11.4, 0.25, 7.2, { y: ry(7.2), ry: PI }], [13.4, 0.25, 7.2, { y: ry(7.2), ry: PI }], [14.0, 0.25, 7.2, { y: ry(7.2), ry: 0, keepRy: 1 }],
    [BACK0, 0.25, 7.2, { y: ry(7.2), ry: 0, keepRy: 1 }], [39.6, 0.3, 3.4, { y: ry(3.4), ry: 0, keepRy: 1 }], [40.7, 2.0, 2.2, { y: 0, ry: -PI / 2, keepRy: 1 }], [DOOR0 - 0.1, 2.0, 2.2, { y: 0, ry: -PI / 2, keepRy: 1 }],
    [OUT - 0.2, 3.5, 1.75, { y: 0, ry: -PI / 2, keepRy: 1 }], [OUT + 0.6, 4.3, 1.7, { y: 0, ry: -PI / 2, keepRy: 1 }], [DUR, 4.35, 1.7, { y: 0, ry: -PI / 2, keepRy: 1 }], [DUR + 0.25, 4.35, 1.7, { y: 0, ry: -PI / 2, keepRy: 1 }], [DUR + 0.95, 3.75, 1.75, { y: 0, ry: PI / 2, keepRy: 1 }], [EXT, 3.72, 1.75, { y: 0, ry: PI / 2, keepRy: 1 }]]);
  const blT = T([[-2.7, -0.3, 14.6, { y: TOP_Y - 0.05, ry: PI }], [-0.3, -0.3, 11.8, { y: TOP_Y, ry: PI, lin: 1 }], [2.6, -0.3, 9.75, { y: ry(9.75), ry: PI }], [8.3, -0.3, 9.75, { y: ry(9.75), ry: PI }], [10.8, -0.35, 7.75, { y: ry(7.75), ry: PI }], [11.6, -0.35, 7.75, { y: ry(7.75), ry: PI }], [13.45, -0.35, 7.75, { y: ry(7.75), ry: PI }], [14.05, -0.35, 7.75, { y: ry(7.75), ry: 0.1, keepRy: 1 }],
    [RUN, -0.35, 7.75, { y: ry(7.75), ry: 0.1, keepRy: 1 }], [RUN + 0.35, -0.3, 7.3, { y: ry(7.3) }], [31.4, -0.15, 6.3, { y: ry(6.3), lin: 1 }], [32.5, 0.1, 5.4, { y: ry(5.4) }], [DUR, 0.1, 5.4, { y: ry(5.4) }]], { stride: 1.5 });
  const tr = { du: duT, blau: blT };
  const pk = {
    du: PK([[0, {}], [2.3, {}], [2.5, { flinch: 0.75, brace: 0.3, lookYaw: LY }], [3.2, { flinch: 0.15, brace: 0.2, lookYaw: LY * 0.7 }], [3.7, { lookPitch: 0.1 }], [6.9, { lookPitch: 0.1 }], [7.25, { lookYaw: LY, brace: 0.2 }], [7.9, { lookYaw: LY * 0.8, brace: 0.2 }], [8.1, { lookPitch: 0.05 }], [11.4, { lookPitch: 0.12 }], [13.4, { lookPitch: 0.1 }], [13.7, { flinch: 0.8, brace: 0.3 }], [14.4, { flinch: 0.3, brace: 0.4 }], [DARK, { brace: 0.4, crouch: 0.15 }], [LAMPON, { brace: 0.3, crouch: 0.2, reachR: 0.55 }], [LAST, { brace: 0.3, crouch: 0.2, reachR: 0.55 }], [LAST + 0.2, { flinch: 0.6, brace: 0.5, reachR: 0.55 }], [42.6, { flinch: 0.2, brace: 0.5, reachR: 0.55 }], [OUT, { brace: 0.3, reachR: 0.5 }], [DUR, { brace: 0.3, reachR: 0.5 }], [DUR + 0.9, { brace: 0.2, reachR: 0.3, lookPitch: 0.2 }], [47.9, { crouch: 0.55, reachR: 0.25, lookPitch: 0.35 }], [EXT, { crouch: 0.6, reachR: 0.25, lookPitch: 0.4 }]]),
    blau: PK([[0, {}], [2.5, { flinch: 0.5 }], [3.0, {}], [4.2, {}], [4.55, { reachL: 1.15, lookPitch: 0.08 }], [5.8, { reachL: 1.05, lookPitch: 0.08 }], [6.3, {}], [13.45, { lookPitch: 0.1 }], [13.75, { flinch: 0.9, brace: 0.3 }], [14.4, { flinch: 0.3, brace: 0.4 }], [LAMPON, { brace: 0.3, crouch: 0.2, reachR: 0.55 }], [RUN, { brace: 0.3, reachR: 0.55 }], [RUN + 0.4, { reachR: 0.45, lean: 0.15 }], [32.4, { reachR: 0.45, lean: 0.15 }], [32.6, { flinch: 1.0, reachR: 0.2 }], [DUR, { flinch: 1.0 }]]),
  };

  // ---------- Puppen ----------
  const seatOf = (i, x) => U.seats.find(q => q.i === i && Math.abs(q.x - x) < 0.01);
  const plan = [];
  // Schritt-Tracks: [[t, x, z, ry, pose]] – Sprung bei Schnitt (bewegen sich nur ungesehen)
  const steps = (keys) => t => { let k = keys[0]; for (const q of keys) if (t >= q[0]) k = q; return k; };
  const special = new Map();
  const st = (i, x) => seatOf(i, x);
  // Trio (Reihe 5 links/rechts, Reihe 4 rechts)
  const trio = [[5, -1.3, [-0.3, 9.0], [-0.25, 8.4], [-0.2, 7.4], [-0.35, 6.4]], [5, 1.3, [0.35, 9.4], [0.3, 8.8], [0.25, 7.9], [0.3, 6.9]], [4, 1.3, [0.0, 9.95], [0.05, 9.3], [0.0, 8.4], [0.05, 7.4]]];
  trio.forEach(([i, x, a, b, c, d], k) => { const q = st(i, x); special.set(q, steps([[0, 'sit'], [10.85, x, q.z + 0.12, PI, { stand: 1, y: q.y }], [12.0, a[0], a[1], PI, { armL: 0.35, armR: 0.3 }], [38.13, b[0], b[1], PI, { armL: 0.6, armR: 0.5 }], [39.32, c[0], c[1], PI, { armL: 0.9, armR: 0.8, lean: 0.12 }], [40.77, d[0], d[1], PI, { armL: 1.0, armR: 0.9, lean: 0.15 }]])); });
  // Greifer (Reihe 1/2 am Gang)
  const grab = [[1, -1.3, [-0.85, 5.25], [-0.45, 5.6], [-1.0, 5.05]], [1, 1.3, [0.9, 5.15], [0.6, 5.1], [1.0, 4.9]], [2, -1.3, [-0.9, 6.1], [-0.4, 5.95], [-1.0, 6.25]], [2, 1.3, [0.95, 6.15], [0.55, 6.05], [1.0, 6.3]]];
  grab.forEach(([i, x, a, b, c], k) => { const q = st(i, x); const fz = (p) => Math.atan2(0.1 - p[0], 5.5 - p[1]);
    special.set(q, steps([[0, 'sit'], [31.76, a[0], a[1], fz(a), { armL: 0.7, armR: 0.6, walk: 1 }], [GRAB, b[0], b[1], fz(b), { armL: 1.1, armR: 1.0, lean: 0.15 }], [GONE, c[0], c[1], fz(c) + PI * 0.15, { armL: 0.5, armR: 0.4, headTilt: 0.3 }], [39.32, c[0], c[1], fz(c) + PI * 0.15, { armL: 0.8, armR: 0.7, headTilt: 0.25 }]])); });
  // die Letzte (Reihe 0 rechts innen)
  { const q = st(0, 1.3); special.set(q, steps([[0, 'sit'], [LAST, 1.35, 2.3, PI / 2, { armL: 0.5, armR: 0.7, headTilt: 0.15 }], [s(23), 2.75, 1.95, PI / 2, { armL: 0.9, armR: 1.0, headTilt: 0.2 }]])); }
  const LOOKER = st(3, -1.3);
  U.seats.forEach((q, k) => plan.push({ doll: dolls[k], seat: q, fn: special.get(q) || null, tilt: ((k * 7) % 5 - 2) * 0.05, look: q === LOOKER ? [-9, W(3, 3)] : null }));

  // ---------- Shots ----------
  const SHOTS = []; const S = (t0, name, p, l, fov = 48, x = {}) => SHOTS.push({ t0, name, loc: 'kino', p, l, fov, ...x });
  const F = (t0, name, fn, fov = 46, x = {}) => SHOTS.push({ t0, name, loc: 'kino', fn, fov, ...x });
  const pos = n => crew[n].position; const hd = (n, dy = 1.3) => [pos(n).x, pos(n).y + dy, pos(n).z];
  // v2 (Nils 07.12.): neuer Einstieg „Du bist in den Backrooms gefangen. Tag 2.“ – 2,7 s vor dem alten Anfang (negative Zeit)
  // v3 (Nils 07.12.: Anfang zu langsam): zügig rein, Ereignisse ab dem ersten Satz
  S(-2.7, 'v3 Hook: Forscher kommen zügig durch die Kinotür', [[0.0, 2.9, 6.6], [0.0, 2.95, 7.2]], [[0, 3.0, 13.3], [0, 3.0, 13.3]], 50);
  S(-1.35, 'v3: seitlich über die Reihen, Forscher im Gang', [[-2.9, 4.2, 7.8], [-2.75, 4.1, 8.5]], [[0.2, 2.6, 11.2], [0.2, 2.5, 10.8]], 50);
  F(0, 'v3: von vorn unten, sie kommen auf dich zu', k => ({ p: [0.3, 1.95, 5.3 + k * 0.5], l: hd('du', 1.3) }), 48);
  S(1.42, 'v3: Puppe am Gang dreht den Kopf zu dir', [[-1.95, 2.55, 5.75], [-1.85, 2.6, 6.0]], [[-0.45, 2.55, 8.8], [-0.45, 2.55, 8.8]], 48);
  S(s(1), 'v3: Projektor flackert auf', [[-2.4, 4.6, 11.8], [-2.0, 4.45, 10.9]], [[0.6, 3.0, 1.0], [0.6, 3.0, 1.0]], 54);
  S(s(2), 'v3: Blau zeigt auf die Leinwand', [[-0.6, 4.4, 12.4], [-0.55, 4.3, 11.9]], [[0.0, 2.9, 0.3], [0.0, 2.9, 0.3]], 50);
  S(W(2, 3), 'v3: Visiere im Leinwandlicht', [[0.3, 2.85, 6.5], [0.3, 2.85, 6.85]], [[0, 3.0, 9.6], [0, 3.0, 9.6]], 46);
  S(s(3), 'v3: Leinwand lesbar (Push-in)', [[0, 4.1, 11.3], [0, 4.0, 10.5]], [[0, 3.45, 0.3], [0, 3.45, 0.3]], 52);
  S(W(3, 3), 'v3: Puppe schaut wieder nach vorn – du zuckst', [[-1.85, 2.6, 6.0], [-1.95, 2.55, 5.8]], [[-0.45, 2.55, 8.8], [-0.45, 2.55, 8.8]], 48);
  F(s(4), 'Gang hinunter: Follow von hinten', k => ({ p: [hd('du')[0] + 0.7, hd('du')[1] + 1.0, Math.min(12.9, hd('du')[2] + 2.3)], l: [0, 1.0, 3.0] }), 52);
  F(W(4, 4) - 0.1, 'Gang von vorn unten', k => ({ p: [0.25, ry(4.3) + 1.05, 4.3], l: hd('du', 1.2) }), 50);
  F(s(5), 'Blau mit Band (seitlich)', k => ({ p: [-2.1, ry(7.0) + 1.75, 6.0 + k * 0.2], l: hd('blau', 1.25) }), 44);
  S(W(5, 5), 'Beide schauen zur Leinwand (von vorn)', [[0.1, 2.75, 4.4], [0.1, 2.75, 4.2]], [[0, 2.3, 7.6], [0, 2.3, 7.6]], 46);
  S(W(5, 8) + 0.1, 'Hinter ihnen: Puppen im Gang', [[0.95, 3.5, 12.0], [0.9, 3.5, 11.8]], [[0, 2.0, 6.5], [0, 2.0, 6.5]], 50);
  S(s(6), 'Umdrehen (seitlich)', [[-2.3, 4.5, 5.6], [-2.25, 4.5, 5.8]], [[0, 2.2, 8.4], [0, 2.2, 8.4]], 52);
  S(W(6, 4), 'Drei Puppen im Gang (über die Schulter)', [[1.1, ry(4.8) + 2.6, 4.8], [1.08, ry(4.9) + 2.6, 4.95]], [[0, 2.55, 9.4], [0, 2.55, 9.4]], 46);
  S(s(7), 'Direkt hinter euch (von oben)', [[2.4, 4.7, 10.6], [2.35, 4.75, 10.7]], [[0, 1.9, 8.2], [0, 1.9, 8.2]], 50, { shake: 0.04, shakeDur: 0.3 });
  S(s(8), 'Ihre Sessel sind leer', [[0.1, 5.6, 12.6], [0.15, 5.55, 12.4]], [[0.5, 1.6, 8.8], [0.5, 1.6, 8.8]], 52);
  S(s(9), 'Alle Köpfe gedreht (von vorn)', [[2.9, 2.0, 2.4], [2.8, 2.0, 2.6]], [[0, 1.5, 6.6], [0, 1.5, 6.6]], 50);
  S(W(9, 4), 'Gesichter schauen zu euch', [[-0.3, 2.6, 6.4], [-0.35, 2.6, 6.25]], [[-2.2, 1.0, 4.6], [-2.2, 1.0, 4.6]], 48);
  S(s(10), 'Notausgang unten rechts (Totale)', [[-2.4, 5.4, 10.6], [-2.3, 5.4, 10.4]], [[2.6, 0.9, 2.0], [2.6, 0.9, 2.0]], 52);
  S(W(10, 4), 'Notausgang-Schild', [[0.4, 1.8, 4.6], [0.5, 1.8, 4.4]], [[3.3, 1.7, 1.7], [3.3, 1.7, 1.7]], 48);
  S(s(11), 'Leinwand: Film reißt', [[-1.7, 3.7, 9.2], [-1.7, 3.7, 8.9]], [[0, 3.45, 0.3], [0, 3.45, 0.3]], 52, { shake: 0.015, shakeAt: TEAR, shakeDur: 0.3 });
  S(s(12), 'Es wird dunkel (Totale)', [[2.1, 4.0, 11.8], [2.0, 4.0, 11.6]], [[0, 1.8, 6.6], [0, 1.8, 6.6]], 54);
  S(s(13), 'Lampen an, auf die Puppen', [[-1.4, 2.6, 5.6], [-1.35, 2.6, 5.8]], [[0, 2.4, 8.4], [0, 2.4, 8.4]], 50);
  S(W(13, 4) + 0.1, 'A: Weg zum Ausgang im Dunkeln', [[0.8, 3.1, 7.6], [0.85, 3.1, 7.3]], [[2.6, 0.9, 2.0], [2.6, 0.9, 2.0]], 50);
  S(W(13, 8), 'B: Puppen im Lichtkegel', [[-1.6, 3.4, 6.0], [-1.6, 3.4, 6.2]], [[0, 2.5, 9.5], [0, 2.5, 9.5]], 46);
  S(W(13, 12), 'Visiere frontal (Entscheidung)', [[1.25, 3.5, 9.9], [1.2, 3.5, 9.75]], [[0, 2.5, 7.4], [0, 2.5, 7.4]], 50);
  S(P0 + 0.5, 'Countdown: dunkle Reihen', [[-3.0, 2.5, 4.0], [-2.95, 2.5, 4.3]], [[-0.5, 1.3, 7.2], [-0.5, 1.3, 7.2]], 50);
  S(P0 + 1.5, 'Countdown: Notausgang fern', [[-0.3, 2.6, 6.6], [-0.3, 2.6, 6.4]], [[2.8, 1.1, 1.8], [2.8, 1.1, 1.8]], 50);
  F(s(14), 'Blau rennt los', k => ({ p: [0.65, 1.45, 3.5], l: hd('blau', 1.0) }), 50);
  F(s(15), 'Im Dunkeln: Strahl, weiße Gestalten', k => ({ p: [0.95, ry(8.6) + 2.5, 8.9], l: [0, 1.0, 4.8] }), 50);
  S(W(15, 3) - 0.05, 'Plastikfüße auf dem Teppich', [[-0.95, 1.6, 3.3], [-0.9, 1.6, 3.45]], [[0.1, 0.7, 5.6], [0.1, 0.7, 5.6]], 48);
  S(s(16), 'Still: Lampe liegt im Gang', [[-1.3, 2.9, 8.2], [-1.3, 2.9, 8.0]], [[0, 1.3, 5.2], [0, 1.3, 5.2]], 50);
  F(s(17), 'Lampe rollt (von vorn unten)', k => ({ p: [lampPos.x + 0.35, lampPos.y + 0.8, lampPos.z - 1.7], l: [lampPos.x, lampPos.y + 0.1, lampPos.z + 0.4] }), 50);
  S(W(17, 4), 'Lampe stoppt: Puppen im Licht', [[1.3, 2.4, 1.2], [1.35, 2.45, 1.35]], [[-0.2, 1.4, 5.6], [-0.2, 1.4, 5.6]], 50);
  F(s(18), 'Du leuchtest die Puppen an', k => ({ p: [hd('du')[0] + 0.75, hd('du')[1] + 0.55, hd('du')[2] - 1.5], l: [0, 2.3, 8.4] }), 50);
  F(W(18, 5), 'Du gehst rückwärts (von vorn unten)', k => ({ p: [0.95, hd('du')[1] + 0.2, hd('du')[2] - 2.5], l: [0.1, hd('du')[1] + 0.2, hd('du')[2] + 1.5] }), 50);
  S(s(19), 'Puppen im Licht erstarrt', [[1.9, 3.1, 5.6], [1.85, 3.1, 5.8]], [[0, 2.1, 7.6], [0, 2.1, 7.6]], 50);
  S(W(19, 3) - 0.1, 'Strahl wandert: nächste erstarrt', [[-2.4, 2.3, 3.4], [-2.35, 2.3, 3.6]], [[-0.6, 1.2, 5.6], [-0.6, 1.2, 5.6]], 48);
  S(s(20), 'Die Letzte vor deinem Visier (seitlich)', [[1.75, 1.75, 4.1], [1.75, 1.75, 4.0]], [[1.7, 1.45, 2.2], [1.7, 1.45, 2.2]], 46);
  S(W(20, 3), 'Puppengesicht im Lichtkegel', [[2.95, 1.95, 2.75], [2.95, 1.95, 2.65]], [[1.35, 1.55, 2.3], [1.35, 1.55, 2.3]], 44);
  S(s(21), 'Licht fällt in den Saal', [[0.3, 2.5, 4.6], [0.35, 2.5, 4.4]], [[2.9, 1.2, 1.9], [2.9, 1.2, 1.9]], 50);
  S(W(21, 4), 'Tür auf: aus dem Flur', [[5.6, 1.7, 0.4], [5.55, 1.7, 0.5]], [[3.2, 1.3, 1.85], [3.2, 1.3, 1.85]], 52);
  S(s(22), 'Du bist draußen', [[4.75, 1.75, 0.0], [4.7, 1.75, 0.1]], [[3.6, 1.3, 2.0], [3.6, 1.3, 2.0]], 54);
  S(s(23), 'Tür fällt zu, Puppe im Spalt', [[5.6, 1.6, -0.4], [5.5, 1.6, -0.3]], [[3.2, 1.35, 1.9], [3.2, 1.35, 1.9]], 48);
  // v2: Ende verlängert („Kommentiere, wenn du überlebt hättest. Folge für Tag 3.“)
  S(DUR, 'v2: Tür fällt zu, du lehnst dich dagegen (von vorn)', [[6.0, 1.7, 0.75], [5.95, 1.7, 0.9]], [[3.7, 1.35, 1.75], [3.7, 1.35, 1.75]], 50);
  S(47.45, 'v2: du rutschst an der Tür runter (von oben)', [[5.7, 2.9, 3.6], [5.65, 2.95, 3.7]], [[3.7, 0.9, 1.7], [3.7, 0.9, 1.7]], 50);
  S(48.4, 'v2: Visier von vorn unten, Folge für Tag 3', [[6.2, 1.25, 0.55], [6.15, 1.27, 0.65]], [[3.75, 1.05, 1.75], [3.75, 1.05, 1.75]], 50);
  SHOTS.forEach((x, i) => { x.t1 = i < SHOTS.length - 1 ? SHOTS[i + 1].t0 : EXT; });

  // ---------- Lampen ----------
  const lampPos = new THREE.Vector3();
  const trioC = () => { const ds = plan.filter(p => p.fn && p.seat.i >= 4 && Math.abs(p.seat.x) < 1.4); const c = new THREE.Vector3(); ds.forEach(p => c.add(p.doll.position)); return c.multiplyScalar(1 / ds.length).add(new THREE.Vector3(0, 1.3, 0)); };
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  function aimDu(t) {
    if (t < LAST) { if (t < s(19) + 0.55 || t >= W(19, 3) - 0.1 && false) return trioC(); const u = ease((t - (s(19) + 0.55)) / 0.5); return trioC().lerp(v3(-0.4, 1.3, 5.6), u); }
    if (t >= DUR) { const p = pos('du'); return v3(p.x + 1.6, 0.0, p.z + 0.4); }
    return v3(1.35, 1.6, 2.3);
  }
  function aimBl(t) { if (t < RUN) return trioC(); const p = pos('blau'); return v3(p.x + Math.sin(t * 9) * 0.15, p.y + 0.4 + Math.sin(t * 13) * 0.15, p.z - 3); }
  function placeLamp(n, on, aim) {
    const l = lamps[n]; const hp = crew[n].userData.bones.wristR.getWorldPosition(new THREE.Vector3());
    l.position.copy(hp); l.lookAt(aim); l.userData.setOn(on); l.visible = true;
  }

  function apply(t) {
    const sh = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    for (const n of ['du', 'blau']) { placeActor(crew[n], tr[n], pk[n], t, A); crew[n].visible = true; }
    if (t >= GRAB) crew.blau.visible = false;
    U.setDoor(t < DOOR0 ? 0 : t < s(23) ? ease((t - DOOR0) / 0.5) : t < DUR ? lerp(1, 0.28, ease((t - s(23)) / 1.2)) : lerp(0.28, 0, ease((t - DUR) / 0.45)));
    // Puppen
    const duHead = crew.du.position.clone().setY(crew.du.position.y + 1.5);
    for (const p of plan) {
      const d = p.doll; d.visible = true; const q = p.seat; const k = p.fn ? p.fn(t) : null;
      if (!k || k[1] === 'sit') {
        d.position.set(q.x, q.y - 0.42, q.z + 0.02); d.rotation.y = PI;
        let headYaw = 0, headPitch = 0, twist = 0;
        if (t >= s(9) || (p.look && t >= p.look[0] && t < p.look[1])) { const dx = duHead.x - d.position.x, dz = duHead.z - d.position.z; let a = Math.atan2(dx, dz) - PI; a = Math.atan2(Math.sin(a), Math.cos(a)); headYaw = Math.max(-1.3, Math.min(1.3, a)); const ek = t >= s(9) ? ease((t - s(9)) / 0.15) : 1; twist = Math.max(-0.8, Math.min(0.8, a - headYaw)) * ek; headYaw *= ek; headPitch = -0.15; }
        poseMannequin(d, { sit: 1, headTilt: p.tilt, headYaw, headPitch, twist });
      } else {
        const o = k[4] || {}; const y = o.y ?? (Math.abs(k[1]) <= 0.8 ? rampY(k[2]) : (k[2] < 3.3 ? 0 : ROW_Y(Math.max(0, Math.min(5, Math.round((k[2] - 3.9) / 1.15))))));
        d.position.set(k[1], y, k[2]); d.rotation.y = k[3];
        const wk = o.walk ? (t - k[0]) : 0;
        poseMannequin(d, { walk: { ph: wk * 4.0, amp: o.walk ? 0.6 : 0 }, armL: o.armL || 0, armR: o.armR || 0, lean: o.lean || 0, headTilt: o.headTilt ?? p.tilt, headPitch: o.stand ? 0.1 : 0.05 });
        if (o.walk) { const f = Math.min(1, wk / 1.0); d.position.x = lerp(q.x, k[1], f); d.position.z = lerp(q.z, k[2], f); d.position.y = lerp(q.y, y, f); }
      }
    }
    // Lampen
    const on = t < LAMPON ? 0 : t < LAMPON + 0.12 ? 0.6 : 1;
    placeLamp('du', on, aimDu(t));
    if (t < GRAB) placeLamp('blau', t < LAMPON + 0.25 ? 0 : 1, aimBl(t));
    else { // Lampe liegt / rollt
      const l = lamps.blau; const u = ease((t - ROLL0) / (ROLL1 - ROLL0)); const z = t < ROLL0 ? 5.4 : lerp(5.4, 2.7, u); const x = t < ROLL0 ? 0.1 : lerp(0.1, -0.1, u);
      lampPos.set(x, rampY(z) + 0.045, z); l.position.copy(lampPos);
      const a = t < ROLL0 ? 0 : u * 1.75; l.lookAt(lampPos.x + Math.cos(a), lampPos.y + 0.12 * u, lampPos.z + Math.sin(a)); l.rotateZ(t < ROLL0 ? 0 : (t - ROLL0) * 9 * (1 - u)); l.userData.setOn(1);
    }
    camShot(camera, sh, t, A);
    for (const n of ['du', 'blau']) { const ex = crew[n]; if (!ex.visible) continue; if (camera.position.distanceTo(ex.position.clone().setY(ex.position.y + 1.0)) < 0.7) ex.visible = false; }
    for (const p of plan) { const d = p.doll; if (camera.position.distanceTo(d.position.clone().setY(d.position.y + 1.0)) < 0.65) d.visible = false; }
    // Licht
    const ll = camShot(camera, sh, t, A);
    const film = t < DARK;
    if (film) {
      let kk = 1, kind = 'title';
      if (t >= TEAR) { kind = t < BURN ? 'white' : 'burn'; kk = t < BURN ? 1.5 : [1.3, 0.5, 1.1, 0.25, 0.9, 0.1][Math.floor((t - BURN) * 14) % 6]; }
      let fl = 1 + 0.035 * Math.sin(t * 47) * Math.sin(t * 13.3);
      if (t >= W(1, 2) - 0.05 && t < W(1, 2) + 0.55) fl *= [1.7, 0.55, 1.45, 0.8, 1.3, 1.0][Math.floor((t - W(1, 2) + 0.05) * 11) % 6];
      U.setScreen(kind, kk * fl); scrL.intensity = (t >= TEAR ? 70 : 38) * kk * fl; scrL.color.setHex(t >= BURN ? 0xffe2b8 : 0xd4dcff);
      U.projBeam.visible = true; U.projBeam.userData.mat.uniforms.k.value = 0.05 * kk * fl; U.lens.material.emissiveIntensity = 6 * kk;
      shotLights(ctx, 'kino', ll, { lamp: 2.2, key: 7, rim: 10, hemi: 0.06, fog: 0.028, col: 0xffc890, keySide: (SHOTS.indexOf(sh) % 2) ? 1 : -1 });
      M.sconce.emissiveIntensity = 2.0; M.led.emissiveIntensity = 1.6;
    } else {
      U.setScreen('off', 0); scrL.intensity = 0; U.projBeam.visible = false; U.lens.material.emissiveIntensity = 0;
      shotLights(ctx, 'kino', ll, { lamp: 0, key: 6.0, rim: 8, hemi: 0.12, fog: 0.03, keySide: (SHOTS.indexOf(sh) % 2) ? 1 : -1 });
      key.color.setHex(0x9fb8ff); rim.color.setHex(0x7fa6ff);
      M.sconce.emissiveIntensity = 0.0; M.led.emissiveIntensity = 0.7;
    }
    scene.fog.color.setHex(0x07080c); scene.environmentIntensity = film ? 0.16 : 0.06;
    exitL.intensity = 1.8; hallL.intensity = t < DOOR0 ? 0 : 9 * ease((t - DOOR0) / 0.4);
  }
  const chk = checkShots(SHOTS, EXT); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
