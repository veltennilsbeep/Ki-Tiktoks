// PART 1 – Ankunft, Anrufbeantworter, der Abteilungsleiter, Blau am hellen Fenster, Spiegelung, Tür weg, Toilette, Schuhe unter der Tür.
// τ = 0 direkt nach dem importierten Intro-Clip (VO ab „Du landest in Level 4.“).
import * as THREE from 'three';
import { makeTrack as T, makePoseKeys as PK, placeActor, camShot, checkShots, shotLights, ease, lerp } from './stage.js';
import { S1, DUR1 } from './tl.js';
export const DUR = DUR1;
const PI = Math.PI;
const s = i => S1[i][0], e = i => S1[i][1];

export function build(ctx) {
  const { scene, camera, L, OFF, crew, man, pose, poseSuit, cams, cards, setDoors, setClock, flash, day, pool, M } = ctx;
  const o = L.office.userData; const A = OFF.office;
  const boneW = (obj, name) => obj.userData.bones[name].getWorldPosition(new THREE.Vector3());

  // ---------- Spuren (Büro-Koordinaten) ----------
  const ZW = -5.0; // helles Fenster
  const tr = {
    du: T([[0, -2.75, 0.15, { ry: PI / 2 }], [0.9, -2.75, 0.15, { ry: PI / 2 }], [2.3, -0.1, 0.5], [3.0, -0.45, 1.45, { ry: -PI / 2 + 0.4 }], [11.6, -0.45, 1.45, { ry: -PI / 2 + 0.4 }], [13.3, 0.05, 1.35, { ry: 0 }], [21.4, 0.05, 1.35, { ry: 0, keepRy: 1 }], [30.4, 0.15, -2.9, { ry: 0, keepRy: 1 }], [33.0, 0.15, -3.2, { ry: 0, keepRy: 1 }], [39.8, 0.15, -3.3, { ry: 0, keepRy: 1 }], [44.4, 0.3, -13.9, { ry: 0, keepRy: 1 }], [52.2, 0.3, -14.1, { ry: 0, keepRy: 1 }], [53.6, -0.4, -20.3, { ry: 0.6, keepRy: 1 }], [54.3, -2.2, -20.0, { ry: PI / 2, keepRy: 1 }], [55.0, -4.0, -20.8, { ry: PI / 2, keepRy: 1 }], [55.5, -5.1, -21.0, { ry: PI / 2 }], [DUR, -5.1, -21.0, { ry: PI / 2 }]]),
    blau: T([[0, -3.25, -0.4, { ry: PI / 2 }], [1.2, -3.25, -0.4, { ry: PI / 2 }], [2.7, -0.7, -0.35], [3.3, -0.85, 0.75, { ry: 0.2 }], [12.8, -0.85, 0.75, { ry: 0.2 }], [13.6, -0.6, 0.95, { ry: 0 }], [21.4, -0.6, 0.95, { ry: 0, keepRy: 1 }], [26.0, -0.2, -2.6, { ry: 0.3, keepRy: 1 }], [27.6, 0.85, -4.75, { ry: PI / 2 }], [DUR, 0.85, -4.75, { ry: PI / 2 }]]),
    rot: T([[0, -3.25, 0.65, { ry: PI / 2 }], [1.4, -3.25, 0.65, { ry: PI / 2 }], [2.9, 0.4, 0.95], [3.5, 0.15, 2.2, { ry: -PI / 2 - 0.5 }], [12.9, 0.15, 2.2, { ry: -PI / 2 - 0.5 }], [13.7, 0.7, 1.1, { ry: 0 }], [21.4, 0.7, 1.1, { ry: 0, keepRy: 1 }], [30.4, 0.75, -3.1, { ry: 0, keepRy: 1 }], [39.8, 0.75, -3.4, { ry: 0, keepRy: 1 }], [44.4, 0.95, -14.0, { ry: 0, keepRy: 1 }], [52.2, 0.95, -14.2, { ry: 0, keepRy: 1 }], [53.5, -0.1, -20.1, { ry: 0.5, keepRy: 1 }], [54.2, -2.1, -20.25, { ry: PI / 2, keepRy: 1 }], [54.9, -3.9, -20.75, { ry: PI / 2, keepRy: 1 }], [55.4, -5.15, -20.45, { ry: PI / 2 }], [DUR, -5.15, -20.45, { ry: PI / 2 }]]),
  };
  const pk = {
    du: PK([[0, {}], [2.4, { crouch: 0 }], [3.1, { crouch: 0.85, lookPitch: 0.5, reachR: 0 }], [5.0, { crouch: 0.85, lookPitch: 0.5, reachR: 0.55 }], [5.4, { crouch: 0.85, lookPitch: 0.45, reachR: 0.2 }], [11.6, { crouch: 0.85, lookPitch: 0.3 }], [13.0, { crouch: 0, lookPitch: 0 }], [14.0, { lookYaw: 0.9, lookPitch: -0.1 }], [15.3, { lookYaw: 0.9 }], [15.7, { lookYaw: 0, flinch: 0.6 }], [16.6, { flinch: 0.1 }], [23.0, { flinch: 0 }], [23.4, { flinch: 0.4 }], [24.2, { flinch: 0 }], [30.5, { lookYaw: 0 }], [30.9, { lookYaw: 1.3, twist: 0.5 }], [32.6, { lookYaw: 1.3, twist: 0.5 }], [32.9, { lookYaw: 0, twist: 0 }], [37.3, { lookYaw: 0 }], [37.8, { lookYaw: 0.9, flinch: 0.5 }], [39.3, { lookYaw: 0.2, flinch: 0.1 }], [44.4, { lookYaw: 0 }], [44.9, { lookYaw: 2.2, twist: 0.6 }], [48.6, { lookYaw: 2.2, twist: 0.6 }], [48.95, { lookYaw: 0, twist: 0 }], [49.6, { lookYaw: 0 }], [50.0, { lookYaw: 2.2, twist: 0.6 }], [51.9, { lookYaw: 2.2, twist: 0.6 }], [52.3, { lookYaw: 0, twist: 0 }], [55.5, { crouch: 0 }], [56.2, { crouch: 0.55, lookPitch: 0.2 }], [58.6, { crouch: 0.6, lookPitch: 0.45 }], [60.6, { crouch: 0.75, lookPitch: 0.6, brace: 0.3 }], [DUR, { crouch: 0.75, lookPitch: 0.6, brace: 0.3 }]]),
    blau: PK([[0, {}], [3.3, { lookPitch: 0.4 }], [12.8, { lookPitch: 0.3 }], [13.6, { lookPitch: 0 }], [15.7, { flinch: 0.5 }], [16.6, { flinch: 0 }], [26.0, { lookYaw: 0 }], [26.4, { lookYaw: 0.2 }], [27.6, { reachR: 0, reachL: 0 }], [28.2, { reachR: 0.7, reachL: 0.7, lean: 0.1 }], [DUR, { reachR: 0.7, reachL: 0.7, lean: 0.1 }]]),
    rot: PK([[0, {}], [3.5, { lookPitch: 0.35 }], [12.9, { lookPitch: 0.3 }], [13.7, { lookPitch: 0 }], [15.7, { flinch: 0.5 }], [16.6, { flinch: 0 }], [30.5, { lookYaw: 0 }], [30.9, { lookYaw: 0.9, twist: 0.3 }], [32.6, { lookYaw: 0.9, twist: 0.3 }], [32.9, { lookYaw: 0, twist: 0 }], [44.4, { lookYaw: 0 }], [44.9, { lookYaw: 2.0, twist: 0.5 }], [48.6, { lookYaw: 2.0, twist: 0.5 }], [48.95, { lookYaw: 0, twist: 0 }], [55.4, { crouch: 0 }], [56.0, { crouch: 0.5 }], [60.6, { crouch: 0.65, lookPitch: 0.5 }], [DUR, { crouch: 0.65, lookPitch: 0.5 }]]),
  };
  // Der Abteilungsleiter: statische Posen, wechseln nur bei „Klack“/Schnitt (Position, Pose)
  const MANK = [
    [-1, null],
    [s(11), { x: 0, z: 20.0, ry: PI, p: { headTilt: 0.18 } }],
    [s(19), { x: 0.15, z: 15.6, ry: PI, p: { headTilt: -0.22, armDrop: 0.95 } }],
    [s(28), null],
    [s(32), { x: -0.55, z: -3.05, ry: PI / 2 + 0.25, p: { headTilt: 0.35, bow: 0.25, headPitch: 0.25 } }],
    [42.4, { x: -0.1, z: -7.2, ry: PI, p: { headTilt: -0.15 } }],
    [44.4, { x: 0.05, z: -9.8, ry: PI, p: { headTilt: 0.3, headPitch: 0.1 } }],
    [52.3, { x: 0.0, z: -12.0, ry: PI, p: { headTilt: -0.25 } }],
    [s(48), { x: -1.8, z: -19.9, ry: -PI / 2 + 0.3, p: { headTilt: 0.2 } }],
    [s(49), { x: -2.7, z: -20.1, ry: -PI / 2 + 0.2, p: { headTilt: -0.3 } }],
    [s(50), { x: -3.85, z: -20.8, ry: -PI / 2, p: { headTilt: 0.12, headPitch: 0.35, bow: 0.15 } }],
  ];
  const manAt = t => { let m = null; for (const [t0, v] of MANK) if (t >= t0) m = v; return m; };

  // ---------- Shots ----------
  const SH = []; const S = (t0, name, p, l, fov = 45, x = {}) => SH.push({ t0, name, loc: 'office', p, l, fov, ...x });
  const F = (t0, name, fn, fov = 40, x = {}) => SH.push({ t0, name, loc: 'office', fn, fov, ...x });
  const head = (obj, b = 'head') => { const h = boneW(obj, b); return [h.x - A[0], h.y, h.z - A[2]]; };
  const amP = [-CWX(), 0.08, 1.75];
  function CWX() { return 1.4 - 0.33; }
  S(0.00, 'A: Fahrstuhltür von außen', [[1.05, 1.42, -2.3], [0.9, 1.4, -1.95]], [[-1.5, 1.3, 0.2], [-1.5, 1.3, 0.2]], 50);
  S(1.20, 'B1: Follow von hinten tief', [[-4.1, 2.3, 0.1], [-3.9, 2.28, 0.1]], [[0.5, 1.1, 0.25], [1.0, 1.1, 0.25]], 58);
  S(s(2), 'B2: aus dem Flur seitlich', [[1.15, 1.05, 2.4], [1.1, 1.05, 2.15]], [[-1.2, 1.35, -0.2], [-1.2, 1.35, -0.2]], 50);
  S(s(3), 'Anrufbeantworter piept (nah)', [[-0.55, 0.45, 1.15], [-0.6, 0.42, 1.25]], [[-1.07, 0.05, 1.75], [-1.07, 0.05, 1.75]], 36);
  S(s(3) + 0.9, 'Du gehst in die Hocke', [[0.9, 1.35, 3.6], [0.85, 1.3, 3.45]], [[-0.6, 0.7, 1.5], [-0.6, 0.65, 1.5]], 44);
  F(s(4), 'Eine neue Nachricht: LED', () => ({ p: [-0.85, 0.3, 1.95], l: [-1.07, 0.06, 1.75] }), 28);
  S(s(5), 'Hier ist die M.E.G. (Gruppe von oben)', [[-0.3, 2.45, 2.3], [-0.32, 2.4, 2.2]], [[-0.8, 0.3, 1.55], [-0.8, 0.3, 1.55]], 48);
  S(s(6), 'Lasst den Mann: leerer Flur', [[0.3, 1.55, 3.2], [0.3, 1.55, 3.9]], [[0, 1.4, 26], [0, 1.4, 26]], 40);
  S(s(6) + 1.1, 'nie aus den Augen: Visier', [[-1.25, 0.25, 2.4], [-1.24, 0.27, 2.35]], [[-0.45, 1.0, 1.45], [-0.45, 1.0, 1.45]], 44);
  S(s(7), 'Schaut nicht aus den hellen Fenstern', [[-0.6, 1.5, -1.2], [-0.6, 1.5, -1.6]], [[1.4, 1.5, -5.0], [1.4, 1.5, -5.0]], 46);
  S(s(7) + 0.8, 'helles Fenster (Glühen nah)', [[0.3, 1.6, -3.4], [0.35, 1.6, -3.6]], [[1.4, 1.6, -5.0], [1.4, 1.6, -5.0]], 36);
  S(s(8), 'Jede volle Minute: Deckenlicht', [[-0.2, 1.4, 0.4], [-0.15, 1.45, 0.6]], [[0.3, 2.7, 3.5], [0.3, 2.7, 3.5]], 52);
  S(s(8) + 0.9, 'Licht aus: Kollegen hören zu', [[1.15, 1.2, -0.3], [1.1, 1.2, -0.15]], [[-0.6, 0.9, 1.5], [-0.6, 0.9, 1.5]], 46);
  F(s(9), 'Dann blitzt: Kamera an deiner Brust', () => { const c = cams.du.position, ry = crew.du.rotation.y; return { p: [c.x + Math.sin(ry) * 0.42 + 0.08, c.y + 0.1, c.z + Math.cos(ry) * 0.42], l: [c.x, c.y, c.z] }; }, 34);
  S(s(10), 'Die Uhr an der Wand', [[0.35, 1.95, 0.95], [0.37, 1.95, 0.85]], [[1.36, 2.08, 0.2], [1.36, 2.08, 0.2]], 40);
  S(s(10) + 1.0, 'noch sechzig Sekunden (Uhr nah)', [[0.75, 2.05, 0.2], [0.82, 2.06, 0.2]], [[1.36, 2.08, 0.2], [1.36, 2.08, 0.2]], 34);
  S(s(11), 'Klack: Ende des Flurs', [[0.2, 1.5, 4.0], [0.2, 1.5, 4.2]], [[0, 1.3, 20], [0, 1.3, 20]], 24);
  S(s(12), 'Am Ende steht ein Mann (über die Schultern)', [[0.35, 1.85, -0.3], [0.33, 1.84, -0.05]], [[0, 1.2, 20], [0, 1.2, 20]], 30);
  S(s(12) + 0.8, 'Mann von unten fern', [[0.6, 0.35, 14.5], [0.58, 0.36, 14.8]], [[0, 1.4, 20], [0, 1.4, 20]], 34);
  S(s(13), 'Grauer Anzug', [[0.55, 1.4, 17.6], [0.5, 1.4, 17.8]], [[0, 1.25, 20], [0, 1.25, 20]], 36);
  S(s(14), 'Krawatte', [[0.15, 1.6, 19.15], [0.14, 1.6, 19.2]], [[0, 1.55, 20], [0, 1.55, 20]], 34);
  F(s(15), 'Statt Gesicht: glatte Haut', () => { const h = head(man); return { p: [h[0] + 0.12, h[1] + 0.0, h[2] - 0.62], l: [h[0], h[1] - 0.01, h[2]] }; }, 34);
  S(s(16), 'Der Abteilungsleiter (unten, total)', [[-0.9, 0.3, 17.0], [-0.85, 0.32, 17.2]], [[0, 1.5, 20], [0, 1.55, 20]], 46);
  S(s(17), 'Ihr starrt ihn an (Gesichter)', [[0.2, 1.5, 4.6], [0.2, 1.5, 4.3]], [[0.1, 1.5, 1.2], [0.1, 1.5, 0.7]], 40);
  S(s(17) + 0.8, 'geht rückwärts (Füße)', [[1.2, 0.25, -1.6], [1.2, 0.25, -1.9]], [[0.2, 0.2, 0.6], [0.2, 0.2, 0.3]], 50);
  F(s(18), 'Du blinzelst', () => { const h = head(crew.du); return { p: [h[0] + 0.1, h[1] + 0.02, h[2] + 0.55], l: [h[0], h[1], h[2]] }; }, 34, { blink: [s(18) + 0.3, s(18) + 0.45] });
  S(s(19), 'Klack: näher', [[0.3, 1.55, 1.0], [0.3, 1.55, 1.1]], [[0.1, 1.35, 15.6], [0.1, 1.35, 15.6]], 26);
  S(s(20), 'einen Schritt näher (über Rot)', [[1.05, 1.8, -0.4], [1.0, 1.78, -0.3]], [[0.15, 1.4, 15.6], [0.15, 1.4, 15.6]], 30);
  S(s(21), 'Noch vierzig Sekunden', [[0.75, 2.05, 0.2], [0.8, 2.05, 0.2]], [[1.36, 2.08, 0.2], [1.36, 2.08, 0.2]], 34);
  S(s(22), 'Blau ruft', [[1.2, 1.6, -6.6], [1.15, 1.6, -6.4]], [[-0.1, 1.5, -2.8], [0.2, 1.5, -3.2]], 44);
  S(s(22) + 0.9, 'Blau dreht sich zum Licht', [[0.9, 1.6, -7.2], [0.88, 1.6, -7.0]], [[0.85, 1.5, -4.75], [0.85, 1.5, -4.75]], 38);
  S(s(23), 'Leute! (Blau am Fenster)', [[-1.0, 1.6, -8.6], [-0.95, 1.6, -8.4]], [[0.9, 1.5, -4.8], [0.9, 1.5, -4.8]], 40);
  S(s(24), 'Ein Fenster!', [[-0.2, 1.75, -3.8], [-0.25, 1.75, -3.95]], [[1.4, 1.55, -5.1], [1.4, 1.55, -5.1]], 40);
  S(s(25), 'Tageslicht (Gegenlicht)', [[-0.7, 1.4, -5.3], [-0.7, 1.4, -5.15]], [[1.4, 1.6, -4.8], [1.4, 1.6, -4.8]], 44);
  S(s(26), 'Ihr dreht euch um', [[0.2, 1.6, -0.6], [0.2, 1.6, -0.9]], [[0.3, 1.5, -3.5], [0.3, 1.5, -3.5]], 44);
  S(s(27), 'Nur eine Sekunde (ins Licht)', [[0.2, 1.6, -3.6], [0.35, 1.6, -3.9]], [[1.4, 1.6, -5.0], [1.4, 1.6, -5.0]], 48);
  S(s(28), 'Klack: zurück', [[0.0, 1.6, -6.8], [0.0, 1.6, -6.7]], [[0.1, 1.4, -2.5], [0.1, 1.4, -2.5]], 46, { shake: 0.02, shakeAt: s(28), shakeDur: 0.3 });
  S(s(29), 'Dein Kollege ist weg', [[-0.5, 1.4, -2.9], [-0.45, 1.4, -3.1]], [[1.0, 1.0, -4.9], [1.0, 1.0, -4.9]], 44);
  S(s(30), 'Am Fenster liegt eine Stempelkarte', [[-0.4, 1.5, -3.5], [-0.35, 1.45, -3.65]], [[0.95, 0.0, -4.85], [0.95, 0.0, -4.85]], 40);
  S(s(30) + 1.2, 'mit blauem Rand (nah)', [[0.55, 0.6, -4.45], [0.58, 0.57, -4.5]], [[0.95, 0.0, -4.85], [0.95, 0.0, -4.85]], 34);
  S(s(31), 'Feierabend', [[0.93, 0.36, -4.72], [0.935, 0.34, -4.74]], [[0.95, 0.0, -4.85], [0.95, 0.0, -4.85]], 30);
  S(s(32), 'Und der Abteilungsleiter…', [[1.2, 1.3, -5.6], [1.15, 1.3, -5.45]], [[-0.2, 1.5, -3.1], [-0.2, 1.5, -3.1]], 48);
  F(s(32) + 1.2, 'direkt neben dir', () => { const h = head(man); return { p: [h[0] + 0.85, h[1] - 0.25, h[2] - 0.6], l: [h[0] - 0.1, h[1] - 0.15, h[2] - 0.1] }; }, 40);
  S(s(33), 'rückwärts weiter (Front)', [[0.0, 1.6, -13.0], [0.0, 1.6, -12.0]], [[0.2, 1.4, -5.5], [0.2, 1.4, -6.5]], 40);
  S(s(33) + 1.4, 'vorbei an schwarzen Fenstern', [[-1.1, 1.9, -6.5], [-1.1, 1.9, -8.5]], [[1.4, 1.4, -10.5], [1.4, 1.4, -12.0]], 50);
  S(s(34), 'Da vorne: die Tür', [[-0.7, 1.6, -11.0], [-0.7, 1.6, -11.3]], [[1.4, 1.3, -15.0], [1.4, 1.3, -15.0]], 44);
  S(s(34) + 0.9, 'zum Treppenhaus (Schild)', [[0.4, 1.9, -12.9], [0.45, 1.9, -13.0]], [[1.4, 2.4, -14.4], [1.4, 2.4, -14.4]], 36);
  S(s(35), 'Ihr schaut beide hin', [[0.9, 1.6, -15.2], [0.85, 1.6, -15.0]], [[0.4, 1.55, -12.5], [0.4, 1.55, -12.5]], 44);
  S(s(36), 'Im schwarzen Fenster…', [[-1.1, 1.55, -14.6], [-1.05, 1.55, -14.5]], [[1.4, 1.6, -12.0], [1.4, 1.6, -12.0]], 38);
  S(s(36) + 1.2, '…spiegelt sich der Flur', [[-0.9, 1.6, -14.5], [-0.85, 1.6, -14.4]], [[1.4, 1.6, -11.6], [1.4, 1.6, -11.6]], 30);
  S(s(37), 'Er steht still (Spiegel nah)', [[-0.7, 1.7, -14.3], [-0.68, 1.7, -14.28]], [[1.4, 1.65, -11.45], [1.4, 1.65, -11.45]], 22);
  S(s(38), 'Du schaust zurück zu ihm', [[0.9, 1.65, -14.6], [0.85, 1.65, -14.4]], [[0.0, 1.6, -10.0], [0.0, 1.6, -10.0]], 40);
  S(s(39), 'Dann wieder zur Tür', [[-0.4, 1.7, -10.9], [-0.4, 1.7, -11.1]], [[0.4, 1.4, -14.0], [0.4, 1.4, -14.0]], 44);
  S(s(40), 'Sie ist weg', [[-0.6, 1.5, -12.0], [-0.6, 1.5, -12.3]], [[1.4, 1.3, -14.4], [1.4, 1.3, -14.4]], 42);
  S(s(41), 'Nur Wand', [[0.6, 1.4, -14.3], [0.7, 1.4, -14.35]], [[1.4, 1.3, -14.4], [1.4, 1.3, -14.4]], 40);
  S(s(42), 'Noch zwanzig Sekunden (Uhr)', [[0.75, 2.05, 0.2], [0.8, 2.05, 0.2]], [[1.36, 2.08, 0.2], [1.36, 2.08, 0.2]], 34);
  S(s(43), 'Rückwärts in die Toilette', [[0.9, 1.7, -22.3], [0.9, 1.7, -22.0]], [[-0.8, 1.2, -19.0], [-1.2, 1.2, -19.8]], 50);
  S(s(44), 'In eine Kabine', [[-1.9, 1.9, -17.6], [-1.95, 1.88, -17.8]], [[-4.6, 1.0, -20.6], [-4.8, 1.0, -20.7]], 50);
  S(s(45), 'Riegel zu', [[-4.9, 1.25, -20.6], [-4.9, 1.25, -20.62]], [[-4.48, 1.05, -20.41], [-4.48, 1.05, -20.41]], 36, { inside: 1 });
  S(s(46), 'Stille (Toilette leer)', [[-1.8, 2.3, -17.3], [-1.82, 2.28, -17.35]], [[-4.6, 0.9, -21.5], [-4.6, 0.9, -21.5]], 50);
  S(s(47), 'Summen der Neonröhren', [[-3.0, 2.0, -19.0], [-3.0, 2.05, -19.1]], [[-3.0, 2.7, -21.0], [-3.0, 2.7, -21.0]], 46);
  F(s(47) + 0.75, 'Visiere in der Kabine', () => { return { p: [-4.6, 2.05, -20.3], l: [-5.2, 0.9, -20.8] }; }, 70, { inside: 1 });
  S(s(48), 'Klack 1 (Tür)', [[-4.2, 1.6, -18.0], [-4.2, 1.6, -18.05]], [[-1.4, 1.3, -20.0], [-1.4, 1.3, -20.0]], 40);
  S(s(49), 'Klack 2 (Raum)', [[-5.6, 1.9, -17.2], [-5.6, 1.9, -17.25]], [[-2.7, 1.2, -20.1], [-2.7, 1.2, -20.1]], 44);
  S(s(50), 'Klack 3 (vor der Kabine)', [[-2.2, 1.0, -22.6], [-2.25, 1.0, -22.55]], [[-3.85, 1.2, -20.8], [-3.85, 1.25, -20.8]], 42);
  S(s(51), 'Unter der Tür: Schuhe (innen)', [[-4.9, 0.2, -20.78], [-4.85, 0.2, -20.78]], [[-4.0, 0.06, -20.8], [-4.0, 0.06, -20.8]], 56, { inside: 1 });
  S(s(51) + 1.0, 'zwei schwarze Schuhe (außen tief)', [[-2.6, 0.12, -21.4], [-2.65, 0.12, -21.35]], [[-4.0, 0.15, -20.8], [-4.0, 0.15, -20.8]], 40);
  F(s(52), 'Du starrst sie an', () => ({ p: [-4.75, 2.35, -21.3], l: [-4.6, 0.2, -20.85] }), 62, { inside: 1 });
  F(s(53), 'Du zählst mit', () => { const h = head(crew.du); return { p: [-5.75, 2.25, -20.35], l: [h[0], h[1] - 0.1, h[2]] }; }, 50, { inside: 1 });
  S(s(54), 'Drei (Schuhe)', [[-4.85, 0.2, -20.7], [-4.83, 0.2, -20.7]], [[-4.0, 0.06, -20.85], [-4.0, 0.06, -20.85]], 56, { inside: 1 });
  S(s(55), 'Zwei (Lampe)', [[-3.6, 1.8, -20.3], [-3.6, 1.8, -20.35]], [[-3.5, 2.7, -21.3], [-3.5, 2.7, -21.3]], 50);
  S(s(56), 'Das Summen hört auf (Kabine von oben)', [[-3.5, 2.6, -21.7], [-3.52, 2.6, -21.68]], [[-4.6, 0.8, -20.8], [-4.6, 0.8, -20.8]], 58);
  S(s(57), 'Was machst du… (Tür, Schatten)', [[-2.5, 1.5, -21.8], [-2.55, 1.5, -21.75]], [[-4.0, 1.3, -20.8], [-4.0, 1.3, -20.8]], 44);
  S(s(57) + 0.85, 'Licht aus – Folge für Part 2', [[-4.9, 0.2, -20.82], [-4.89, 0.2, -20.82]], [[-4.0, 0.06, -20.8], [-4.0, 0.06, -20.8]], 56, { inside: 1, long: 1 });
  SH.forEach((x, i) => x.t1 = i < SH.length - 1 ? SH[i + 1].t0 : DUR);
  const SHOTS = SH;

  // Uhr: Anker (τ -> Restsekunden)
  const CLK = [[0, 62], [s(10), 60], [s(21), 40], [s(42), 20], [s(54), 3], [s(55), 2], [s(56) + 0.6, 0]];
  const clockAt = t => { for (let i = 0; i < CLK.length - 1; i++) if (t <= CLK[i + 1][0]) return lerp(CLK[i][1], CLK[i + 1][1], (t - CLK[i][0]) / (CLK[i + 1][0] - CLK[i][0])); return 0; };
  const OUT = e(57) + 0.2; // Licht geht aus (letzte Einstellung: Schwarz mit Schuhen im Restlicht)

  function apply(t) {
    const sh = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    setDoors(o.elA, ease((t - 0.15) / 0.8)); o.elA.userData.setDisp(t < 0.9 ? (Math.floor(t * 12) % 2 ? '4' : '') : '4', 1);
    setDoors(o.elF, 0);
    for (const n of ['du', 'blau', 'rot']) placeActor(crew[n], tr[n], pk[n], t, A);
    crew.du.visible = crew.rot.visible = true; crew.blau.visible = t < s(28);
    // Verdeckung: Figuren direkt an der Kamera ausblenden
    camShot(camera, sh, t, A);
    for (const n of ['du', 'blau', 'rot']) { const ex = crew[n]; if (!ex.visible) continue; const dx = camera.position.x - ex.position.x, dz = camera.position.z - ex.position.z; if (Math.hypot(dx, dz) < 0.42 && camera.position.y < 2.05) ex.visible = false; }
    // Kameras an der Brust
    for (const n of ['du', 'rot']) { const c = cams[n], ex = crew[n]; const ch = ex.userData.bones.chest; ch.updateWorldMatrix(true, false); c.position.copy(new THREE.Vector3(0, -0.05 * ex.userData.bs, 0.3 * ex.userData.bs).applyMatrix4(ch.matrixWorld)); c.quaternion.copy(ch.getWorldQuaternion(new THREE.Quaternion())); }
    // Stempelkarte Blau
    cards.blau.visible = t >= s(28); cards.blau.position.set(0.95 + A[0], 0.004, -4.85 + A[2]); cards.blau.rotation.set(-PI / 2, 0, PI / 2 + 0.3);
    cards.rot.visible = false;
    // Mann
    const m = manAt(t); man.visible = !!m;
    if (m) { man.position.set(m.x + A[0], 0, m.z + A[2]); man.rotation.y = m.ry; poseSuit(man, m.p); }
    // Kabinentür: offen, während ihr hineingeht, zu bei „Riegel zu“
    o.stalls[1].hinge.rotation.y = (t > 53.6 && t < s(45)) ? 1.35 * ease((t - 53.6) / 0.4) * (1 - ease((t - (s(45) - 0.45)) / 0.45)) : 0;
    // Treppenhaustür verschwindet (während du zurückschaust)
    const gone = t >= s(38) + 0.3; o.stair.visible = !gone; o.stSign.visible = !gone; o.stWall.visible = gone;
    // Uhr, Anrufbeantworter-LED
    setClock(o.clock, Math.max(0, clockAt(t)));
    o.am.userData.led.material.emissiveIntensity = (t > s(3) && t < s(10)) ? (Math.floor(t * 3) % 2 ? 3 : 0.3) : 2;
    // Licht
    const off = A; const ll0 = camShot(camera, sh, t, off);
    let k = 1; if (t > s(8) + 0.2 && t < s(8) + 0.9) k = [1, 0.3, 1, 0.15, 1][Math.floor((t - s(8) - 0.2) * 9) % 5];
    if (t > s(56) && t < OUT) k = [1, 0.6, 1, 0.85, 1, 0.4, 1][Math.floor((t - s(56)) * 8) % 7] * (1 - 0.15 * (t - s(56)) / (OUT - s(56)));
    if (t >= OUT) k = 0.0;
    M.panel.emissiveIntensity = 2.4 * k;
    const mood = t < s(11) ? 0 : t < s(28) ? 0.4 : 0.8;
    const inWC = camera.position.x - A[0] < -1.6 || sh.inside;
    shotLights(ctx, 'office', ll0, { k: Math.max(0.0, k), mood, key: inWC ? 14 : 16, rim: 10, lamp: inWC ? 8 : 7, hemi: 0.05, fog: 0.05, keySide: (SHOTS.indexOf(sh) % 2) ? 1 : -1 });
    if (sh.inside) { ctx.key.intensity *= 0.35; }
    // Tageslicht durch das helle Fenster
    day.position.set(1.9 + A[0], 2.0, -5.0 + A[2]); day.target.position.set(-0.6 + A[0], 0.2, -4.6 + A[2]); day.intensity = 9 * (t >= s(22) - 0.5 ? 1 : 0.6); day.angle = 0.75;
    M.daylight.emissiveIntensity = 2.6;
    // Blinzeln
    if (sh.blink && t > sh.blink[0] && t < sh.blink[1]) { M.panel.emissiveIntensity = 0; ctx.key.intensity = 0; ctx.rim.intensity = 0; pool.forEach(l => l.intensity = 0); ctx.hemi.intensity = 0; day.intensity = 0; }
    if (t >= OUT) { day.intensity = 0; ctx.key.intensity = 0; ctx.rim.intensity = 0.4; ctx.hemi.intensity = 0.004; pool.forEach(l => l.intensity = 0); }
    flash.intensity = 0; L.pit.userData.fills.forEach(l => l.intensity = 0);
  }
  const chk = checkShots(SHOTS, DUR); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
