// PART 2 – Dunkelheit + Blitze in der Kabine, Großraumbüro mit Stahlträger (Beinahe-Tod), Finale am Fahrstuhl mit Spiegel-Stahltüren.
import * as THREE from 'three';
import { makeTrack as T, makePoseKeys as PK, placeActor, camShot, checkShots, shotLights, ease, lerp } from './stage.js';
import { S2, DUR2 } from './tl.js';
export const DUR = DUR2;
const PI = Math.PI;
const s = i => S2[i][0];

export function build(ctx) {
  const { scene, camera, L, OFF, crew, man, poseSuit, cams, cards, setDoors, setClock, flash, day, pool, M, hs } = ctx;
  const o = L.office.userData, pt = L.pit.userData; const A = OFF.office, B = OFF.pit;
  const boneW = (obj, name) => obj.userData.bones[name].getWorldPosition(new THREE.Vector3());
  const BZ = 9.6, BX = 0.4; // Stelle am Träger, an der du abrutschst

  // ---------- Phasen ----------
  const P_WC = s(22), P_PIT = s(41); // < P_WC Toilette, < P_PIT Großraumbüro, sonst Flur-Ende
  // ---------- Spuren ----------
  const trWC = {
    du: T([[0, -5.1, -21.0, { ry: PI / 2 }], [s(20), -5.1, -21.0, { ry: PI / 2 }], [s(20) + 1.0, -4.0, -20.6, { ry: -PI / 2, keepRy: 1 }], [s(21) + 1.4, -2.0, -20.2, { ry: -PI / 2, keepRy: 1 }], [P_WC, -1.6, -20.0, { ry: -PI / 2 }]]),
    rot: T([[0, -5.15, -20.45, { ry: PI / 2 }], [s(20), -5.15, -20.45, { ry: PI / 2 }], [s(20) + 1.1, -3.9, -21.2, { ry: -PI / 2, keepRy: 1 }], [s(21) + 1.4, -2.1, -20.9, { ry: -PI / 2, keepRy: 1 }], [P_WC, -1.7, -20.6, { ry: -PI / 2 }]]),
  };
  const trPit = {
    rot: T([[P_WC, -0.5, 1.2, { ry: PI, keepRy: 1 }], [s(24), 0.2, 3.6, { ry: PI, keepRy: 1 }], [s(25), BX, 4.6, { ry: 0 }], [s(25) + 2.4, BX, 10.6, { ry: 0, lin: 1 }], [s(25) + 2.9, BX, 11.5, { ry: PI }], [DUR, BX, 11.5, { ry: PI }]], { stride: 1.0 }),
    du: T([[P_WC, 0.5, 0.8, { ry: PI, keepRy: 1 }], [s(24), 0.6, 3.4, { ry: PI, keepRy: 1 }], [s(26), BX, 4.5, { ry: PI, keepRy: 1 }], [s(27), BX, BZ, { ry: PI, keepRy: 1, lin: 1 }], [s(29) + 0.6, BX, BZ, { ry: PI }], [s(40) + 0.8, BX, BZ, { ry: PI }], [s(40) + 2.0, BX, 11.2, { ry: PI }], [DUR, BX, 11.4, { ry: PI }]], { stride: 0.8 }),
  };
  const trEnd = {
    du: T([[P_PIT, 0.1, 17.0, { ry: 0 }], [s(42), 0.15, 19.6, { ry: 0 }], [s(44), 0.15, 19.7, { ry: 0 }], [s(52), -0.25, 19.8, { ry: 0 }], [s(59), -0.25, 19.8, { ry: 0 }], [s(62) - 0.3, 0.0, 25.6, { ry: 0 }], [s(62) + 0.2, -0.35, 26.1, { ry: PI }], [DUR, -0.35, 26.1, { ry: PI }]]),
    rot: T([[P_PIT, 0.75, 17.3, { ry: 0 }], [s(42), 0.7, 19.9, { ry: 0 }], [s(46) + 0.2, 0.7, 20.0, { ry: 0 }], [s(48) + 0.6, 0.4, 23.2, { ry: 0 }], [DUR, 0.4, 23.2, { ry: 0 }]]),
  };
  const pk = {
    duWC: PK([[0, { crouch: 0.75, lookPitch: 0.4, brace: 0.3 }], [s(6), { crouch: 0.75, lookPitch: 0.2, reachR: 0.0 }], [s(6) + 0.4, { crouch: 0.75, lookPitch: 0.1, reachR: 0.9 }], [s(15), { crouch: 0.75, lookPitch: 0.0, reachR: 0.9, flinch: 0.6 }], [s(17), { crouch: 0.3, reachR: 0.3, flinch: 0.3 }], [s(19), { crouch: 0, reachR: 0, flinch: 0 }]]),
    rotWC: PK([[0, { crouch: 0.65, lookPitch: 0.5 }], [s(15), { crouch: 0.65, flinch: 0.7 }], [s(17), { crouch: 0.2, flinch: 0.2 }], [s(19), { crouch: 0 }]]),
    duPit: PK([[P_WC, {}], [s(26), { balance: 1 }], [s(29), { brace: 0.6, reachR: 0.0 }], [s(29) + 0.35, { reachR: 1.0, flinch: 0.4 }], [s(29) + 0.9, { hang: 1, reachR: 0.3, flinch: 0.6 }], [s(40) + 0.8, { hang: 1, reachR: 0.5 }], [s(40) + 2.0, { hang: 0, crouch: 0.4, flinch: 0.3 }], [s(41), { crouch: 0 }]]),
    rotPit: PK([[P_WC, {}], [s(25) + 2.9, { lookPitch: 0.1 }], [s(29), { lookPitch: 0.2 }], [s(35) - 0.3, { reachR: 0.95, crouch: 0.3 }], [s(40) - 0.3, { reachR: 0.95, crouch: 0.3 }], [s(40) + 0.2, { reachR: 1.2, reachL: 1.2, crouch: 0.8, lean: 0.35 }], [s(40) + 2.0, { reachR: 0.2, reachL: 0.2, crouch: 0.3, lean: 0 }], [s(41), {}]]),
    duEnd: PK([[P_PIT, {}], [s(44), { lookYaw: 0 }], [s(44) + 0.3, { lookYaw: 2.4, twist: 0.7 }], [s(45), { lookYaw: 2.4, twist: 0.7 }], [s(45) + 0.3, { lookYaw: 0, twist: 0 }], [s(48), { lookYaw: 0, lookPitch: 0 }], [s(49) + 0.2, { flinch: 0.6 }], [s(51), { flinch: 0 }]]),
    rotEnd: PK([[P_PIT, {}], [s(44), { lookYaw: 0 }], [s(44) + 0.3, { lookYaw: -2.4, twist: -0.7 }], [s(45), { lookYaw: -2.4, twist: -0.7 }], [s(45) + 0.3, { lookYaw: 0, twist: 0 }]]),
  };
  // Mann: [t, {loc, x, z, y, ry, p}]
  const MANK = [
    [0, { loc: 'office', x: -3.85, z: -20.8, ry: -PI / 2, p: { headTilt: 0.12, headPitch: 0.35, bow: 0.15 } }],
    [s(10), { loc: 'office', x: -4.25, z: -20.55, ry: -PI / 2, p: { headTilt: -0.3, headPitch: 0.3, bow: 0.3, reachR: 0.3 } }],
    [s(13), { loc: 'office', x: -4.68, z: -20.78, ry: -PI / 2, p: { headTilt: 0.35, headPitch: 0.5, bow: 0.45, reachR: 0.55, reachL: 0.3 } }],
    [s(20), { loc: 'office', x: -4.68, z: -20.78, ry: -PI / 2 - 0.3, p: { headTilt: 0.35, headPitch: 0.35, bow: 0.35, reachR: 0.4 } }],
    [P_WC, { loc: 'pit', x: 0.1, z: 1.4, ry: 0, p: { headTilt: 0.2 } }],
    [s(29), null],
    [s(35), { loc: 'pit', x: BX, z: BZ - 0.75, ry: 0, p: { bow: 0.9, headPitch: 0.6, reachR: 0.7, headTilt: 0.2 } }],
    [s(38), { loc: 'pit', x: BX, z: BZ - 0.55, ry: 0, p: { bow: 1.1, headPitch: 0.7, reachR: 0.9, reachL: 0.5, headTilt: -0.3 } }],
    [s(39), { loc: 'pit', x: BX, z: BZ - 0.45, ry: 0, p: { bow: 1.2, headPitch: 0.8, reachR: 1.05, reachL: 0.7, headTilt: 0.4 } }],
    [P_PIT, { loc: 'office', x: 0.0, z: 15.0, ry: 0, p: { headTilt: 0.15 } }],
    [s(43), { loc: 'office', x: 0.1, z: 17.4, ry: 0, p: { headTilt: -0.25 } }],
    [s(49), { loc: 'office', x: 0.75, z: 18.5, ry: 0, p: { headTilt: 0.3, headPitch: 0.2 } }],
  ];
  const manAt = t => { let m = null; for (const [t0, v] of MANK) if (t >= t0) m = v; return m; };

  // ---------- Shots ----------
  const SH = []; const S = (t0, name, loc, p, l, fov = 45, x = {}) => SH.push({ t0, name, loc, p, l, fov, ...x });
  const F = (t0, name, loc, fn, fov = 40, x = {}) => SH.push({ t0, name, loc, fn, fov, ...x });
  const lc = (obj, b, off) => { const h = boneW(obj, b); return [h.x - off[0], h.y, h.z - off[2]]; };
  // Toilette
  S(0.00, 'Recap: Schuhe unter der Tür', 'office', [[-4.9, 0.2, -20.78], [-4.86, 0.2, -20.78]], [[-4.0, 0.06, -20.8], [-4.0, 0.06, -20.8]], 56, { inside: 1 });
  S(0.73, 'Vor deiner Klokabine…', 'office', [[-2.3, 1.5, -22.5], [-2.35, 1.5, -22.4]], [[-3.9, 1.4, -20.8], [-3.9, 1.4, -20.8]], 42);
  S(1.9, '…steht der Abteilungsleiter (Rücken)', 'office', [[-2.6, 1.95, -20.0], [-2.65, 1.94, -20.1]], [[-4.2, 1.5, -20.8], [-4.2, 1.5, -20.8]], 44);
  F(2.95, 'Kopf nah (von der Seite)', 'office', () => { const h = lc(man, 'head', A); return { p: [h[0] + 0.45, h[1] + 0.05, h[2] - 0.6], l: [h[0], h[1], h[2]] }; }, 40);
  S(s(2), 'Und das Licht geht aus (Lampe)', 'office', [[-3.6, 1.8, -20.3], [-3.6, 1.8, -20.35]], [[-3.5, 2.7, -21.3], [-3.5, 2.7, -21.3]], 50, { lightOut: s(2) + 0.6 });
  S(s(2) + 0.85, 'Dunkel in der Kabine', 'office', [[-4.6, 2.05, -20.3], [-4.6, 2.05, -20.32]], [[-5.2, 0.9, -20.8], [-5.2, 0.9, -20.8]], 70, { inside: 1, faint: 1 });
  S(s(4), 'Rückblende: Anrufbeantworter', 'office', [[-0.85, 0.3, 1.95], [-0.85, 0.29, 1.93]], [[-1.07, 0.06, 1.75], [-1.07, 0.06, 1.75]], 28, { flashback: 1 });
  S(s(5), 'Rückblende: blitzt mit der Kamera', 'office', [[-0.2, 1.45, 3.1], [-0.25, 1.42, 3.0]], [[-0.7, 0.4, 1.6], [-0.7, 0.4, 1.6]], 40, { flashback: 1 });
  S(s(5) + 1.0, 'Rückblende: Uhr', 'office', [[0.75, 2.05, 0.2], [0.8, 2.05, 0.2]], [[1.36, 2.08, 0.2], [1.36, 2.08, 0.2]], 34, { flashback: 1 });
  F(s(6), 'Du drückst ab (Kamera hoch)', 'office', () => ({ p: [-4.7, 1.45, -20.25], l: [-5.1, 1.2, -20.9] }), 60, { inside: 1, faint: 1 });
  S(s(7), 'Blitz 1: Tür von innen', 'office', [[-5.2, 1.0, -20.8], [-5.2, 1.0, -20.8]], [[-4.0, 0.7, -20.8], [-4.0, 0.7, -20.8]], 62, { inside: 1 });
  S(s(8), 'Er steht vor der Kabine (Schuhe im Blitz)', 'office', [[-4.9, 0.2, -20.78], [-4.88, 0.2, -20.78]], [[-4.0, 0.06, -20.8], [-4.0, 0.06, -20.8]], 56, { inside: 1 });
  S(s(9), 'Klack (dunkel)', 'office', [[-5.2, 1.0, -20.8], [-5.2, 1.0, -20.8]], [[-4.0, 0.9, -20.8], [-4.0, 0.9, -20.8]], 62, { inside: 1 });
  S(s(11), 'Die Tür ist offen', 'office', [[-5.25, 1.1, -20.85], [-5.24, 1.1, -20.85]], [[-4.0, 1.3, -20.6], [-4.0, 1.3, -20.6]], 62, { inside: 1 });
  S(s(12), 'Klack (dunkel)', 'office', [[-5.25, 1.1, -20.85], [-5.25, 1.1, -20.85]], [[-4.0, 1.3, -20.6], [-4.0, 1.3, -20.6]], 62, { inside: 1 });
  F(s(14), 'Er ist drin (Gesicht vor dem Visier)', 'office', () => { const h = lc(man, 'head', A); return { p: [h[0] - 0.62, h[1] - 0.18, h[2] - 0.05], l: [h[0], h[1] - 0.02, h[2]] }; }, 52, { inside: 1 });
  F(s(15), 'Direkt vor deinem Visier', 'office', () => { const h = lc(man, 'head', A); return { p: [h[0] - 0.45, h[1] - 0.1, h[2] + 0.02], l: [h[0], h[1], h[2]] }; }, 46, { inside: 1 });
  S(s(16), 'Dann summen die Neonröhren', 'office', [[-3.6, 1.8, -20.3], [-3.6, 1.8, -20.35]], [[-3.5, 2.7, -21.3], [-3.5, 2.7, -21.3]], 50);
  S(s(17), 'Licht.', 'office', [[-4.6, 2.3, -21.35], [-4.6, 2.3, -21.33]], [[-4.9, 0.9, -20.7], [-4.9, 0.9, -20.7]], 66, { inside: 1 });
  S(s(18), 'Er steht mit euch in der Kabine (oben)', 'office', [[-3.9, 2.65, -19.8], [-3.92, 2.64, -19.85]], [[-4.9, 0.9, -20.8], [-4.9, 0.9, -20.8]], 60);
  F(s(19), 'Reglos', 'office', () => { const h = lc(man, 'head', A); return { p: [h[0] - 0.55, h[1] + 0.05, h[2] - 0.35], l: [h[0], h[1], h[2]] }; }, 40, { inside: 1 });
  S(s(20), 'Ihr schiebt euch vorbei', 'office', [[-2.6, 1.5, -21.8], [-2.65, 1.5, -21.7]], [[-4.4, 1.2, -20.8], [-4.4, 1.2, -20.8]], 50);
  S(s(20) + 0.65, 'Schulter an Schulter (nah)', 'office', [[-3.6, 1.7, -19.8], [-3.6, 1.7, -19.9]], [[-4.6, 1.5, -20.8], [-4.6, 1.5, -20.8]], 46);
  S(s(21), 'Rückwärts, den Blick auf ihm', 'office', [[-4.3, 1.6, -18.0], [-4.3, 1.6, -18.2]], [[-2.4, 1.3, -20.4], [-2.2, 1.3, -20.3]], 50);
  S(s(21) + 0.75, 'Mann im Kabineneingang', 'office', [[-1.9, 1.5, -20.2], [-1.95, 1.5, -20.2]], [[-4.6, 1.5, -20.8], [-4.6, 1.5, -20.8]], 36);
  // Großraumbüro
  S(s(22), 'Dahinter: Großraumbüro', 'pit', [[-5.0, 2.4, 0.8], [-4.6, 2.35, 1.1]], [[1.0, 0.0, 8.0], [1.0, 0.0, 8.0]], 56);
  S(s(22) + 1.3, 'mit eingestürztem Boden (Kante)', 'pit', [[2.6, 1.6, 4.2], [2.6, 1.6, 4.4]], [[2.0, -2.0, 8.0], [2.0, -2.2, 8.0]], 52);
  S(s(23), 'Darunter das gleiche Büro', 'pit', [[-2.5, 1.8, 6.0], [-2.5, 1.7, 6.2]], [[-3.6, -3.4, 10.5], [-3.6, -3.4, 10.8]], 50);
  S(s(23) + 0.75, '…und noch eins (Tiefe von oben)', 'pit', [[1.6, 2.5, 7.0], [1.6, 2.5, 7.2]], [[1.6, -6.5, 8.0], [1.6, -6.5, 8.2]], 48, { up: 1 });
  S(s(24), 'Nur ein Stahlträger', 'pit', [[BX - 1.2, 1.3, 3.2], [BX - 1.1, 1.3, 3.5]], [[BX, -0.1, 11.0], [BX, -0.1, 11.0]], 40);
  S(s(24) + 0.9, 'führt rüber (Mann am Eingang)', 'pit', [[2.5, 1.7, 5.0], [2.45, 1.7, 4.8]], [[0.2, 1.4, 1.4], [0.2, 1.4, 1.4]], 40);
  S(s(25), 'Rot geht zuerst (Füße auf dem Träger)', 'pit', [[1.3, 0.25, 7.0], [1.3, 0.25, 7.6]], [[BX, 0.1, 6.0], [BX, 0.1, 7.2]], 50);
  S(s(25) + 1.2, 'Rot balanciert (Seite)', 'pit', [[3.4, 0.9, 9.2], [3.4, 0.9, 9.6]], [[BX, 0.9, 8.6], [BX, 0.9, 10.0]], 46);
  S(s(26), 'Dann du, rückwärts', 'pit', [[BX + 0.3, 1.6, 2.4], [BX + 0.3, 1.6, 2.8]], [[BX, 1.1, 6.0], [BX, 1.1, 6.6]], 46);
  S(s(26) + 1.1, 'die Augen auf ihm (über die Schulter)', 'pit', [[BX + 0.35, 1.85, 8.3], [BX + 0.35, 1.85, 8.6]], [[0.1, 1.3, 1.4], [0.1, 1.3, 1.4]], 40);
  S(s(26) + 2.1, 'unter dir nur Tiefe', 'pit', [[-1.2, -1.5, 8.6], [-1.2, -1.6, 8.6]], [[BX, 0.6, 8.8], [BX, 0.7, 8.9]], 54);
  S(s(27), 'In der Mitte… (Deckenlampe)', 'pit', [[1.5, 1.3, 9.5], [1.5, 1.32, 9.5]], [[0.4, 2.8, 12.5], [0.4, 2.8, 12.5]], 50);
  S(s(28), 'Licht aus', 'pit', [[BX + 1.6, 0.6, BZ + 0.4], [BX + 1.6, 0.6, BZ + 0.4]], [[BX, 1.2, BZ], [BX, 1.2, BZ]], 52, { faint: 1 });
  S(s(29), 'Du reißt die Kamera hoch', 'pit', [[BX + 1.2, 1.4, BZ - 0.9], [BX + 1.2, 1.4, BZ - 0.8]], [[BX, 1.4, BZ], [BX, 1.4, BZ]], 50, { faint: 1 });
  S(s(29) + 0.8, 'rutschst ab', 'pit', [[BX - 1.0, -0.6, BZ + 0.8], [BX - 1.0, -0.65, BZ + 0.8]], [[BX, 0.0, BZ], [BX, -0.2, BZ]], 56, { faint: 1, shake: 0.05, shakeAt: s(29) + 0.85, shakeDur: 0.4 });
  S(s(30), 'Die Kamera fällt', 'pit', [[BX + 0.6, -0.4, BZ - 0.6], [BX + 0.6, -0.4, BZ - 0.6]], [[BX, -4.5, BZ], [BX, -5.5, BZ]], 60, { faint: 1, up: 1 });
  S(s(31), 'Du hängst an einer Hand', 'pit', [[BX + 0.7, -0.15, BZ - 0.3], [BX + 0.72, -0.17, BZ - 0.3]], [[BX, -0.1, BZ], [BX, -0.15, BZ]], 46, { faint: 1 });
  S(s(32), 'Klack (dunkel)', 'pit', [[BX, 0.5, BZ - 3.0], [BX, 0.5, BZ - 3.0]], [[BX, 0.5, BZ], [BX, 0.5, BZ]], 50, { faint: 1 });
  S(s(34), 'Der Träger zittert', 'pit', [[BX + 0.8, 0.15, BZ - 1.4], [BX + 0.8, 0.15, BZ - 1.4]], [[BX, -0.05, BZ - 0.2], [BX, -0.05, BZ - 0.2]], 40, { faint: 1, shake: 0.02, shakeAt: s(34), shakeDur: 0.8 });
  S(s(35), 'Blitz: Mann über dir', 'pit', [[BX + 1.8, -0.6, BZ + 0.9], [BX + 1.8, -0.6, BZ + 0.9]], [[BX, 0.8, BZ - 0.4], [BX, 0.8, BZ - 0.4]], 54);
  S(s(36), 'Rot blitzt von drüben', 'pit', [[BX - 0.9, 1.3, 13.3], [BX - 0.9, 1.3, 13.2]], [[BX, 1.0, 10.8], [BX, 1.0, 10.8]], 46);
  S(s(36) + 0.75, 'Blitz von Rots Seite', 'pit', [[BX + 0.2, 1.4, 12.1], [BX + 0.2, 1.4, 12.0]], [[BX, 0.6, BZ - 0.4], [BX, 0.6, BZ - 0.4]], 44);
  F(s(37), 'direkt über dir (von unten)', 'pit', () => ({ p: [BX + 0.35, -0.9, BZ + 0.25], l: [BX, 1.0, BZ - 0.5] }), 62);
  F(s(37) + 1.0, 'seine Hand', 'pit', () => { const h = lc(man, 'handR', B); return { p: [h[0] + 0.6, h[1] - 0.25, h[2] + 0.5], l: [h[0], h[1] - 0.2, h[2] + 0.2] }; }, 44);
  S(s(38), 'Blitz', 'pit', [[BX + 1.8, -0.6, BZ + 0.9], [BX + 1.8, -0.6, BZ + 0.9]], [[BX, 0.8, BZ - 0.4], [BX, 0.8, BZ - 0.4]], 50);
  S(s(39), 'Blitz', 'pit', [[BX - 1.5, 0.4, BZ - 1.2], [BX - 1.5, 0.4, BZ - 1.2]], [[BX, 0.3, BZ - 0.3], [BX, 0.3, BZ - 0.3]], 50);
  S(s(40), 'Bis das Licht zurückkommt', 'pit', [[BX - 2.5, 1.5, 6.0], [BX - 2.4, 1.5, 6.2]], [[BX, 0.4, BZ], [BX, 0.4, BZ]], 48);
  S(s(40) + 1.0, '…und Rot dich rüberzieht', 'pit', [[BX + 1.9, 0.7, 12.6], [BX + 1.85, 0.75, 12.5]], [[BX, 0.4, 10.6], [BX, 0.6, 10.8]], 48);
  S(s(40) + 1.8, 'Mann eingefroren auf dem Träger', 'pit', [[BX + 1.3, 1.4, 12.8], [BX + 1.3, 1.4, 12.6]], [[BX, 1.0, BZ - 0.6], [BX, 1.0, BZ - 0.6]], 34);
  // Flur-Ende
  S(s(41), 'Am Ende des Flurs', 'office', [[0.6, 1.7, 14.0], [0.6, 1.7, 14.6]], [[0, 1.4, 26], [0, 1.4, 26]], 44);
  S(s(41) + 1.0, 'ein offener Fahrstuhl', 'office', [[-0.9, 1.5, 23.0], [-0.85, 1.5, 23.2]], [[0.2, 1.3, 26], [0.2, 1.3, 26]], 50);
  S(s(41) + 2.0, 'mit Stahltüren (nah)', 'office', [[0.6, 1.4, 24.6], [0.55, 1.4, 24.75]], [[-0.3, 1.2, 25.9], [-0.3, 1.2, 25.9]], 44);
  S(s(42), 'Hinter euch:', 'office', [[0.5, 1.6, 21.8], [0.5, 1.6, 21.6]], [[0, 1.4, 17], [0, 1.4, 17]], 40);
  S(s(43), 'Klack (Mann näher)', 'office', [[-0.7, 1.7, 21.3], [-0.7, 1.7, 21.2]], [[0.1, 1.5, 17.4], [0.1, 1.5, 17.4]], 34);
  S(s(44), 'Schaut ihr ihn an…', 'office', [[-1.1, 1.6, 17.9], [-1.05, 1.6, 18.0]], [[0.4, 1.5, 20.0], [0.4, 1.5, 20.0]], 46);
  S(s(44) + 0.9, '…verschwindet der Fahrstuhl', 'office', [[0.2, 1.6, 21.5], [0.2, 1.6, 21.7]], [[0, 1.3, 26], [0, 1.3, 26]], 46, { noLift: 1 });
  S(s(45), 'Schaut ihr zum Fahrstuhl…', 'office', [[0.9, 1.5, 22.8], [0.85, 1.5, 22.6]], [[0.3, 1.5, 19.8], [0.3, 1.5, 19.8]], 46);
  S(s(45) + 0.8, '…kommt er (näher)', 'office', [[0.5, 1.5, 19.0], [0.5, 1.5, 19.1]], [[0.1, 1.5, 17.4], [0.1, 1.5, 17.4]], 30);
  S(s(46), 'Lauf!', 'office', [[-0.9, 1.4, 22.4], [-0.85, 1.4, 22.2]], [[0.6, 1.4, 20.0], [0.6, 1.4, 20.0]], 44);
  S(s(47), 'Rot dreht sich um und rennt', 'office', [[0.0, 1.3, 25.0], [0.0, 1.3, 24.8]], [[0.6, 1.2, 21.0], [0.6, 1.2, 21.0]], 50);
  S(s(47) + 0.8, 'Rot rennt (Füße)', 'office', [[1.0, 0.25, 21.2], [1.0, 0.25, 21.6]], [[0.5, 0.2, 22.8], [0.5, 0.2, 23.2]], 52);
  S(s(48), 'Du schaust ihm nach', 'office', [[0.4, 1.8, 18.6], [0.42, 1.8, 18.8]], [[0.3, 1.4, 23.5], [0.3, 1.4, 23.5]], 44);
  S(s(49), 'Klack', 'office', [[0.4, 1.4, 25.3], [0.4, 1.4, 25.2]], [[0.3, 1.0, 21.0], [0.3, 1.0, 21.0]], 48, { shake: 0.02, shakeAt: s(49), shakeDur: 0.3 });
  S(s(50), 'Auf dem Teppich: Stempelkarte', 'office', [[1.0, 1.4, 21.6], [1.0, 1.35, 21.8]], [[0.4, 0.0, 23.2], [0.4, 0.0, 23.2]], 40);
  S(s(50) + 1.2, 'mit rotem Rand (nah)', 'office', [[0.75, 0.5, 22.7], [0.73, 0.48, 22.75]], [[0.4, 0.0, 23.2], [0.4, 0.0, 23.2]], 34);
  S(s(51), 'Feierabend', 'office', [[0.42, 0.36, 22.85], [0.42, 0.34, 22.87]], [[0.4, 0.0, 23.2], [0.4, 0.0, 23.2]], 30);
  S(s(52), 'Wohin schaust du? (Mann – du – Fahrstuhl)', 'office', [[-1.1, 2.6, 15.6], [-1.05, 2.6, 15.9]], [[0.3, 1.0, 22.5], [0.3, 1.0, 22.5]], 58, { long: 1 });
  S(s(53), 'Rückblende: Spiegel-Fenster', 'office', [[-0.9, 1.6, -14.5], [-0.85, 1.6, -14.4]], [[1.4, 1.6, -11.6], [1.4, 1.6, -11.6]], 30, { flashback: 'mirror' });
  S(s(54), 'Rückblende: Er steht still', 'office', [[-0.7, 1.7, -14.3], [-0.68, 1.7, -14.28]], [[1.4, 1.65, -11.45], [1.4, 1.65, -11.45]], 22, { flashback: 'mirror' });
  S(s(54) + 1.0, 'Rückblende: im schwarzen Fenster', 'office', [[-1.1, 1.55, -14.6], [-1.05, 1.55, -14.5]], [[1.4, 1.6, -12.0], [1.4, 1.6, -12.0]], 38, { flashback: 'mirror' });
  S(s(55), 'Sein Spiegelbild zählt (Stahltür)', 'office', [[0.9, 1.7, 22.5], [0.9, 1.7, 22.6]], [[0.86, 1.5, 25.9], [0.86, 1.5, 25.9]], 34);
  S(s(56), 'Du schaust in die Stahltüren', 'office', [[0.7, 1.75, 18.6], [0.68, 1.75, 18.75]], [[0.0, 1.5, 25.9], [0.0, 1.5, 25.9]], 34);
  F(s(57), 'Darin: der Abteilungsleiter', 'office', () => ({ p: [0.9, 1.75, 20.6], l: [0.85, 1.45, 25.92] }), 26);
  F(s(57) + 0.8, 'Darin: näher', 'office', () => ({ p: [0.9, 1.75, 20.62], l: [0.85, 1.5, 25.92] }), 20);
  F(s(58), 'Still.', 'office', () => ({ p: [0.9, 1.75, 20.65], l: [0.85, 1.6, 25.92] }), 16);
  S(s(59), 'Du gehst los', 'office', [[0.6, 1.6, 18.4], [0.6, 1.6, 19.2]], [[0.0, 1.2, 26.0], [0.0, 1.2, 26.0]], 46);
  S(s(60), 'Der Fahrstuhl bleibt', 'office', [[0.3, 1.8, 22.0], [0.3, 1.8, 22.6]], [[0, 1.3, 26], [0, 1.3, 26]], 44);
  F(s(61), 'Er auch (Spiegel)', 'office', () => ({ p: [0.95, 1.75, 21.6], l: [0.86, 1.45, 25.92] }), 24);
  S(s(62), 'Die Türen schließen sich (innen)', 'office', [[0.2, 1.7, 27.4], [0.2, 1.7, 27.35]], [[0.0, 1.3, 20.0], [0.0, 1.3, 20.0]], 50);
  S(s(62) + 0.6, 'letzter Spalt: er', 'office', [[0.3, 1.6, 27.0], [0.3, 1.6, 27.0]], [[0.6, 1.5, 18.0], [0.6, 1.5, 18.0]], 30);
  S(s(63), 'Die Anzeige rattert', 'office', [[0.15, 2.3, 24.6], [0.15, 2.32, 24.7]], [[0, 2.8, 25.9], [0, 2.8, 25.9]], 30);
  S(s(64), 'Outro: Fahrstuhl zu, Mann davor', 'office', [[0.9, 1.6, 15.6], [0.85, 1.6, 16.1]], [[0, 1.4, 26], [0, 1.4, 26]], 40);
  S(s(64) + 1.3, 'Outro: Mann von hinten', 'office', [[0.3, 1.2, 16.6], [0.32, 1.25, 16.9]], [[0, 1.6, 26], [0, 1.6, 26]], 46);
  S(s(65), 'Outro: Anzeige', 'office', [[0.5, 1.9, 22.8], [0.5, 1.92, 23.0]], [[0, 2.8, 25.9], [0, 2.8, 25.9]], 34, { long: 1 });
  SH.forEach((x, i) => x.t1 = i < SH.length - 1 ? SH[i + 1].t0 : DUR);
  const SHOTS = SH;

  // Licht-Zeiten
  const DARK = [[s(2) + 0.6, s(16) + 0.3], [s(28), s(40) + 0.15]];
  const FL = []; // Blitze: [t, wer]
  [7, 10, 13].forEach(i => FL.push([s(i) + 0.02, 'du'])); [35, 36, 38, 39].forEach(i => FL.push([s(i) + 0.02, 'rot']));
  FL.push([s(36) + 0.78, 'rot']); FL.push([s(37) + 0.1, 'rot']); FL.push([s(37) + 1.05, 'rot']); FL.push([s(40) + 0.05, 'rot']);
  const flashAt = t => { let best = 0, who = null; for (const [t0, w] of FL) { const u = t - t0; if (u >= 0 && u < 2.2) { const v = u < 0.08 ? 1 : 0.5 * Math.exp(-(u - 0.08) * 1.6); if (v > best) { best = v; who = w; } } } return [best, who]; };
  const inDark = t => DARK.some(([a, b]) => t >= a && t < b);
  const flick = (t, t0) => { const u = t - t0; return u < 0 ? 1 : u < 0.9 ? [0, 0.6, 0, 1, 0.2, 1, 0.7, 1][Math.floor(u * 9) % 8] : 1; };

  function apply(t) {
    const sh = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    const fb = sh.flashback;
    const phase = fb === 'mirror' ? 'mirrorFB' : fb ? 'amFB' : (t < P_WC ? 'wc' : t < P_PIT ? 'pit' : 'end');
    const off = sh.loc === 'pit' ? B : A;
    // Fahrstühle
    setDoors(o.elA, 0); o.elA.userData.setDisp('4', 1);
    let fo = 0.5; if (t >= s(62)) fo = 0.5 * (1 - ease((t - s(62)) / 1.0));
    setDoors(o.elF, fo);
    const rattle = t >= s(63) - 0.1; o.elF.userData.setDisp(rattle ? String((Math.floor(t * 14) * 7) % 99) : '4', 1);
    const noLift = !!sh.noLift; o.fWall.visible = noLift; o.elF.visible = !noLift;
    o.stair.visible = phase === 'mirrorFB'; o.stSign.visible = o.stair.visible; o.stWall.visible = !o.stair.visible;
    // Figuren
    for (const n of ['du', 'blau', 'rot']) crew[n].visible = false;
    cams.du.visible = cams.rot.visible = false; cards.blau.visible = false; cards.rot.visible = false;
    if (phase === 'wc') { crew.du.visible = crew.rot.visible = true; placeActor(crew.du, trWC.du, pk.duWC, t, A); placeActor(crew.rot, trWC.rot, pk.rotWC, t, A); }
    if (phase === 'pit') {
      crew.du.visible = crew.rot.visible = true; placeActor(crew.du, trPit.du, pk.duPit, t, B); placeActor(crew.rot, trPit.rot, pk.rotPit, t, B);
      // Hängen: Körper unter den Träger absenken
      const hang = pk.duPit(t).hang || 0; if (hang > 0) { crew.du.position.y = -2.25 * hang; crew.du.position.x = B[0] + BX - 0.05 * hang; }
      const bal = pk.duPit(t).balance || 0; if (bal) { /* Arme leicht seitlich */ }
    }
    if (phase === 'end') { crew.du.visible = true; crew.rot.visible = t < s(49); placeActor(crew.du, trEnd.du, pk.duEnd, t, A); placeActor(crew.rot, trEnd.rot, pk.rotEnd, t, A); cards.rot.visible = t >= s(49); cards.rot.position.set(0.4 + A[0], 0.004, 23.2 + A[2]); cards.rot.rotation.set(-PI / 2, 0, 0.4); }
    if (phase === 'amFB') { crew.du.visible = true; crew.du.position.set(-0.45 + A[0], 0, 1.45 + A[2]); crew.du.rotation.y = -PI / 2 + 0.4; ctx.pose(crew.du, { crouch: 0.85, lookPitch: 0.45, reachR: 0.2 }, t); }
    if (phase === 'mirrorFB') { crew.du.visible = crew.rot.visible = true; crew.du.position.set(0.3, 0, -13.95); crew.du.rotation.y = 0; ctx.pose(crew.du, { lookYaw: 2.2, twist: 0.6 }, 0); crew.rot.position.set(0.95, 0, -14.05); crew.rot.rotation.y = 0; ctx.pose(crew.rot, { lookYaw: 2.0, twist: 0.5 }, 0); }
    // Kameras: am Handgelenk, wenn erhoben
    camShot(camera, sh, t, off);
    for (const n of ['du', 'rot']) {
      const ex = crew[n]; if (!ex.visible) continue; const c = cams[n]; c.visible = true;
      const raised = (pk[n + (phase === 'wc' ? 'WC' : phase === 'pit' ? 'Pit' : 'End')]?.(t).reachR || 0) > 0.5;
      const bone = raised ? ex.userData.bones.wristR || ex.userData.bones.chest : ex.userData.bones.chest; bone.updateWorldMatrix(true, false);
      c.position.copy(new THREE.Vector3(0, raised ? 0.12 * ex.userData.bs : -0.05 * ex.userData.bs, raised ? 0.05 * ex.userData.bs : 0.3 * ex.userData.bs).applyMatrix4(bone.matrixWorld)); c.quaternion.copy(ex.getWorldQuaternion(new THREE.Quaternion()));
    }
    // Kamera fällt in die Tiefe
    if (phase === 'pit' && t > s(29) + 0.7) { const u = t - (s(29) + 0.7); cams.du.position.set(B[0] + BX + 0.25, 1.2 - 4.9 * u * u, B[2] + BZ - 0.1); cams.du.rotation.set(u * 7, u * 3, u * 5); cams.du.visible = cams.du.position.y > -9; }
    // Verdeckung
    for (const n of ['du', 'rot']) { const ex = crew[n]; if (!ex.visible) continue; const dx = camera.position.x - ex.position.x, dz = camera.position.z - ex.position.z; if (Math.hypot(dx, dz) < 0.42 && Math.abs(camera.position.y - ex.position.y - 1.2) < 1.0) ex.visible = false; }
    // Mann
    let m = phase === 'amFB' ? null : phase === 'mirrorFB' ? { loc: 'office', x: 0.05, z: -9.8, ry: PI, p: { headTilt: 0.3, headPitch: 0.1 } } : manAt(t);
    man.visible = !!m;
    if (m) { const mo = m.loc === 'pit' ? B : A; man.position.set(m.x + mo[0], m.y || 0, m.z + mo[2]); man.rotation.y = m.ry; poseSuit(man, m.p); }
    // Kabinentür: ab dem zweiten Blitz offen (nach außen)
    o.stalls[1].hinge.rotation.y = (phase === 'wc' && t >= s(10)) ? 1.35 : 0;
    // Träger zittert
    pt.beam.position.y = -0.02 + (t > s(32) && t < s(35) ? Math.sin(t * 70) * 0.006 : 0);
    // Licht
    const ll0 = camShot(camera, sh, t, off);
    let k = 1;
    if (!fb) {
      if (sh.lightOut) k = t < sh.lightOut ? [1, 0.6, 1, 0.3, 1, 0.1][Math.floor((t - sh.t0) * 9) % 6] : 0;
      if (inDark(t)) k = 0;
      if (t >= s(16) && t < s(16) + 1.2) k = flick(t, s(16));
      if (t >= s(27) && t < s(28)) k = [1, 0.7, 1, 0.4, 1, 0.15][Math.floor((t - s(27)) * 7) % 6];
      if (t >= s(40) + 0.15 && t < s(40) + 1.0) k = flick(t, s(40) + 0.15);
    }
    M.panel.emissiveIntensity = 2.4 * k;
    pt.fills.forEach(l => l.intensity = sh.loc === 'pit' ? l.userData.base * k : 0);
    const mood = phase === 'end' ? 0.6 : 0.85;
    shotLights(ctx, sh.loc, ll0, { k, mood: phase === 'pit' ? 0.5 : mood, key: phase === 'pit' ? 22 : 15, rim: 10, lamp: phase === 'pit' ? 14 : 7.5, hemi: phase === 'pit' ? 0.14 : 0.05, fog: phase === 'pit' ? 0.03 : 0.05, keySide: (SHOTS.indexOf(sh) % 2) ? 1 : -1 });
    if (sh.inside) ctx.key.intensity *= 0.4;
    if (sh.up) scene.fog.density = 0.04;
    day.intensity = 0; M.daylight.emissiveIntensity = 2.6;
    if (phase === 'end' && t >= s(52) && t < s(63)) { day.position.set(0.75 + A[0], 2.9, 20.2 + A[2]); day.target.position.set(0.75 + A[0], 1.4, 18.5 + A[2]); day.angle = 0.5; day.intensity = 10; day.color.setHex(0xdfe8ff); }
    // Dunkelheit: Restlicht
    if (k < 0.05) { ctx.key.intensity = 0; pool.forEach(l => l.intensity = 0); ctx.hemi.intensity = sh.faint ? 0.06 : 0.006; ctx.rim.intensity = sh.faint ? 5 : 0.4; ctx.rim.color.setHex(0x6f8fc0); scene.environmentIntensity = 0.004; }
    // Blitz
    const [fv, who] = flashAt(t); flash.intensity = 0;
    if (fv > 0.01 && who && crew[who].visible !== undefined) { const c = cams[who].position; flash.position.copy(c).add(new THREE.Vector3(0, 0.1, 0)); flash.intensity = 50 * fv; flash.distance = 14; }
    else if (fv > 0.01 && who) { flash.position.copy(camera.position); flash.intensity = 60 * fv; }
    // Blitz-Leuchte an der Kamera
    cams.du.userData.fl.material.emissiveIntensity = who === 'du' ? 8 * fv : 0; cams.rot.userData.fl.material.emissiveIntensity = who === 'rot' ? 8 * fv : 0;
    // Rückblenden entsättigt
    ctx.hs.saturation = fb ? -0.75 : -0.05; ctx.bc.brightness = fb ? 0.02 : -0.02;
  }
  const chk = checkShots(SHOTS, DUR); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
