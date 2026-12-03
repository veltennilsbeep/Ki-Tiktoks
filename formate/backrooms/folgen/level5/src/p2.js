// PART 2 – Klopfen, die verschwundene Tür, Wäscheschacht, Wartungstür, Heizungsraum, drei Gänge, Fahrstuhl.
import * as THREE from 'three';
import { makeTrack, makePoseKeys, placeActor, camShot, checkShots, ease, lerp } from './stage.js';

export const DUR = 73.6;
const PI = Math.PI;

export function build(ctx) {
  const { scene, camera, L, OFF, crew, page, cart, pool, key, hemi, M } = ctx;
  const hall = L.hall.userData, room = L.room.userData, shaft = L.shaft.userData, boil = L.boiler.userData;
  const O = { hall: OFF.hall, room: OFF.room, shaft: OFF.shaft, boiler: OFF.boiler };

  // ---------- Requisiten ----------
  room.door.userData.hinge.position.y = 0.05;
  const gapLight = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 0.3, 0.15) })); gapLight.position.set(O.room[0], 0.025, O.room[2] - 0.55); scene.add(gapLight);
  const feet = new THREE.Group(); for (const x of [-0.12, 0.12]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.3), new THREE.MeshBasicMaterial({ color: 0x000000 })); f.position.set(x, 0.05, 0); feet.add(f); } scene.add(feet);
  const doorway = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), new THREE.MeshBasicMaterial({ color: 0x050202 })); doorway.position.set(O.hall[0] + 1.596, 1.1, O.hall[2] + 30); doorway.rotation.y = -PI / 2; scene.add(doorway);
  // Anzug-Bündel, das der Page vor den Spion hält
  const suit = new THREE.Group();
  { const g = new THREE.SphereGeometry(0.26, 48, 32); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const n = 1 + 0.22 * Math.sin(v.x * 17 + v.y * 9) * Math.cos(v.z * 13) + 0.08 * Math.sin(v.x * 41 + v.z * 23); v.multiplyScalar(n); v.y *= 0.8; p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); suit.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xcdb825, roughness: 0.6, envMapIntensity: 0.45 })));
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 20), new THREE.MeshStandardMaterial({ color: 0x2f63d8, roughness: 0.7 })); band.position.set(0.15, 0.05, 0.12); band.rotation.set(0.4, 1.2, 0); suit.add(band);
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.25 })); mask.position.set(-0.02, 0.2, 0.15); suit.add(mask); }
  scene.add(suit); suit.visible = false;
  // Gebrochene Sprosse
  const rungIdx = shaft.rungs.findIndex(r => Math.abs(r.position.y - (-4.25)) < 0.16);
  const brokenRung = shaft.rungs[rungIdx >= 0 ? rungIdx : 14];

  // ---------- Musik / Lampen ----------
  const warm = new THREE.Color(0xffb060), red = new THREE.Color(0xff2a12);
  const musicOn = t => (t >= 15.85 && t < 34.7) || t >= 43.0 ? 1 : 0;
  function applyMusic(t) {
    let k = musicOn(t);
    for (const e of [15.85, 34.7, 43.0]) if (t > e - 0.1 && t < e + 0.5) k = [k, 1 - k, k, 1 - k, k][Math.floor((t - e + 0.1) * 10) % 5];
    M.shade.emissive.copy(warm).lerp(red, 1 - k); M.shade.emissiveIntensity = lerp(1.0, 2.2, k);
    M.bulb.emissive.copy(warm).lerp(red, 1 - k); M.bulb.emissiveIntensity = lerp(2.5, 6, k);
    return k;
  }

  // ---------- Spuren ----------
  const T = makeTrack;
  const R = { // Zimmer (room-lokal)
    du: T([[0, -1.0, 1.2, { ry: PI - 0.5 }], [5.9, -1.0, 1.2, { ry: PI - 0.5 }], [7.6, -0.25, 0.75, { ry: PI }], [16.9, -0.25, 0.75, { ry: PI }], [17.6, -0.25, 0.75, { ry: 0 }], [18.0, -0.25, 0.9, { ry: PI }], [18.7, 0.1, 0.4, { ry: PI }], [19.5, 0.1, 0.4, { ry: PI }], [20.6, 3.3, 1.9, { ry: PI / 2 }], [23.4, 3.4, 2.0, { ry: PI / 2 }]]),
    rot: T([[0, 0.15, 0.55, { ry: PI }], [16.9, 0.15, 0.55, { ry: PI }], [17.5, 0.8, 1.3, { ry: -0.6 }], [19.5, 0.9, 1.4, { ry: PI / 2 }], [20.5, 4.15, 2.6, { ry: PI / 2 }], [23.4, 4.15, 2.6, { ry: PI / 2 }]]),
    gruen: T([[0, 1.1, 3.0, { ry: PI + 0.5 }], [17.0, 1.1, 3.0, { ry: PI + 0.5 }], [19.8, 1.4, 2.2, { ry: PI / 2 }], [20.9, 3.4, 3.0, { ry: PI / 2 }], [23.4, 3.4, 3.0, { ry: PI / 2 }]]),
  };
  const RP = {
    du: makePoseKeys([[0, {}], [5.6, { flinch: 0 }], [5.9, { flinch: 0.4 }], [7.6, { flinch: 0, reachL: 0 }], [8.3, { reachL: 0.85 }], [11.9, { reachL: 0.85 }], [12.4, { reachL: 0 }], [13.0, { lookPitch: 0 }], [13.4, { lookPitch: 0.4 }], [14.0, { lookPitch: 0 }], [18.6, { reachR: 0 }], [19.0, { reachR: 0.8 }], [19.5, { reachR: 0 }]]),
    rot: makePoseKeys([[0, { reachR: 0.54, lean: 0.2 }], [5.6, { reachR: 0.54, lean: 0.2 }], [8.3, { reachR: 0.56, lean: 0.2 }], [9.2, { reachR: 0.2, lean: 0 }], [10.0, { reachR: 0 }], [20.6, { reachR: 0 }], [21.1, { reachR: 0.9 }], [21.8, { reachR: 0.9 }], [22.2, { reachR: 0 }]]),
    gruen: makePoseKeys([[0, { crouch: 0.25 }], [16.9, { crouch: 0.25 }], [17.4, { crouch: 0 }]]),
  };
  // Schacht (shaft-lokal); y = Fußhöhe
  const SZ = -0.27;
  const S = {
    du: T([[23.3, 0, SZ, { y: -2.8, ry: PI, lin: 1 }], [32.19, 0, SZ, { y: -6.4, ry: PI }], [32.55, 0, SZ, { y: -7.1, ry: PI }], [38.9, 0, SZ, { y: -7.1, ry: PI }], [39.6, 0.6, -0.1, { y: -7.9, ry: PI / 2 }], [40.3, 1.25, -0.4, { y: -8.8, ry: PI / 2 }], [41.0, 1.3, -0.65, { y: -8.8, ry: -PI / 2 }], [44.5, 1.3, -0.65, { y: -8.8, ry: -PI / 2 }]]),
    rot: T([[23.3, 0, SZ, { y: -3.5, ry: PI, lin: 1 }], [32.19, 0, SZ, { y: -7.4, ry: PI }], [37.3, 0, SZ, { y: -8.6, ry: PI }], [37.9, 1.1, 0.05, { y: -8.8, ry: -PI / 2 }], [39.9, 1.1, 0.05, { y: -8.8, ry: -PI / 2 }], [40.4, 1.6, 0.6, { y: -8.8, ry: -PI / 2 - 0.6 }], [41.2, 1.25, 0.7, { y: -8.8, ry: -PI / 2 - 0.3 }], [44.5, 1.25, 0.7, { y: -8.8, ry: -PI / 2 - 0.3 }]]),
    gruen: T([[23.3, 0, SZ, { y: -4.8, ry: PI, lin: 1 }], [37.3, 0, SZ, { y: -10.2, ry: PI }], [40.3, 0, SZ, { y: -10.2, ry: PI }], [41.0, 2.2, 0.0, { y: -8.8, ry: -PI / 2 }], [44.5, 2.2, 0.0, { y: -8.8, ry: -PI / 2 }]]),
  };
  const SP = {
    du: makePoseKeys([[23.3, { climb: 1 }], [32.1, { climb: 1, hang: 0 }], [32.25, { climb: 0, hang: 1, flinch: 0.6 }], [33.0, { hang: 1, flinch: 0.2 }], [35.8, { hang: 1, lookPitch: 0 }], [36.3, { hang: 1, lookPitch: 0.6 }], [37.4, { hang: 1, lookPitch: -0.3 }], [39.0, { hang: 1 }], [39.6, { hang: 0, flinch: 0.5, brace: 0.6 }], [40.3, { crouch: 0.6, brace: 0.8 }], [44.5, { crouch: 0.35, brace: 0.3 }]]),
    rot: makePoseKeys([[23.3, { climb: 1 }], [37.2, { climb: 1 }], [37.5, { climb: 0, reachR: 0.8 }], [37.9, { reachR: 0.4 }], [38.5, { armsUp: 0.9, reachR: 1, reachL: 1 }], [39.6, { armsUp: 0.9, reachR: 1, reachL: 1, lean: -0.15 }], [40.2, { armsUp: 0, reachR: 0, reachL: 0, crouch: 0.3 }], [44.5, { crouch: 0.2 }]]),
    gruen: makePoseKeys([[23.3, { climb: 1 }], [40.3, { climb: 1 }], [41.0, { climb: 0, crouch: 0.4 }], [44.5, { crouch: 0.4 }]]),
  };
  // Heizungsraum (boiler-lokal)
  const B = {
    du: T([[44.5, 0.6, 5.5, { ry: 0 }], [46.0, 0.6, 7.5, { ry: 0 }], [64.34, 0.6, 7.5, { ry: 0 }], [65.3, 4.3, 11.2, { ry: 0 }], [65.9, 4.4, 12.6, { y: -0.4 }], [68.0, 4.45, 17.2, { y: -0.4 }], [69.7, 4.5, 19.6, { y: -0.4, ry: 0 }], [70.6, 4.5, 21.6, { y: -0.15, ry: 0 }], [71.0, 4.45, 21.6, { y: -0.15, ry: PI }], [73.6, 4.45, 21.6, { y: -0.15, ry: PI }]]),
    rot: T([[44.5, -0.5, 5.2, { ry: 0 }], [46.0, -0.5, 7.8, { ry: 0 }], [64.6, -0.5, 7.8, { ry: 0 }], [65.6, 3.9, 11.0, { ry: 0 }], [66.2, 4.2, 12.6, { y: -0.4 }], [68.2, 4.3, 16.6, { y: -0.4 }], [69.9, 4.35, 19.2, { y: -0.4, ry: 0 }], [70.8, 4.75, 22.0, { y: -0.15, ry: 0 }], [71.1, 4.75, 22.0, { y: -0.15, ry: PI }], [73.6, 4.75, 22.0, { y: -0.15, ry: PI }]]),
    gruen: T([[44.5, 1.4, 5.8, { ry: 0 }], [46.0, 1.4, 8.2, { ry: 0 }], [53.6, 1.4, 8.2, { ry: 0 }], [55.0, 0.1, 12.6, { lin: 1 }], [55.6, 0.0, 13.0, { ry: PI }], [73.6, 0.0, 13.0, { ry: PI }]]),
  };
  const BP = {
    du: makePoseKeys([[44.5, {}], [46.2, { lookYaw: 0 }], [46.6, { lookYaw: 0.6 }], [48.4, { lookYaw: 0.6 }], [48.7, { lookYaw: 0 }], [50.6, { lookYaw: 0 }], [51.0, { lookYaw: -0.6 }], [53.4, { lookYaw: -0.6 }], [53.7, { lookYaw: 0.2 }], [56.1, { lookYaw: 0.2, flinch: 0 }], [57.2, { flinch: 0.5 }], [58.0, { flinch: 0.2 }], [60.2, { lookYaw: 0 }]]),
    rot: makePoseKeys([[44.5, {}], [53.6, { reachR: 0 }], [54.0, { reachR: 0.8 }], [54.6, { reachR: 0.3 }], [57.2, { flinch: 0.6 }], [58.0, { flinch: 0.2 }]]),
    gruen: makePoseKeys([[44.5, {}], [55.6, { flinch: 0 }], [56.4, { flinch: 0.5 }], [57.0, { flinch: 0.7, armsUp: 0.3 }]]),
  };
  // Page: im Flur vor 507 (0–15.7), am Schacht (24.9–38), Rückblenden mit eigenem Zustand
  const PH = T([[0, 0.75, 29.7, { ry: PI / 2 }], [11.8, 0.75, 29.7, { ry: PI / 2 }], [12.6, 0.2, 31.0, { ry: 0 }], [16.0, -0.35, 40.5, { ry: 0, lin: 1 }], [24, -0.35, 41, { ry: 0 }]], { stride: 1.7 });
  const PHP = makePoseKeys([[0, { push: 0, reach: 0, headTilt: 0.45 }], [0.95, { reach: 0.85 }], [1.1, { reach: 0.6 }], [1.2, { reach: 0.85 }], [1.35, { reach: 0.6 }], [1.45, { reach: 0.85 }], [1.8, { reach: 0.2, headTilt: 0.45 }], [4.6, { headTilt: 0.6, headPitch: 0.1 }], [5.6, { headTilt: 0.7, lean: 0.12 }], [11.8, { headTilt: 0.2, push: 0, lean: 0 }], [12.6, { push: 1, headTilt: 0 }]]);
  const PS = T([[24.8, 0, 1.28, { y: -2.45, ry: PI }], [38.5, 0, 1.28, { y: -2.45, ry: PI }]]);
  const PSP = makePoseKeys([[24.8, { bow: 0, headPitch: 0 }], [26.3, { bow: 0, headPitch: 0 }], [26.9, { bow: 1.0, headPitch: 1.1, headTilt: 0.3 }], [28.1, { bow: 1.0, headPitch: 1.1, headTilt: 0.5 }], [31.1, { bow: 1.0, headPitch: 1.15, headTilt: -0.2 }], [36.9, { bow: 1.0, headPitch: 1.1, reach: 0 }], [37.5, { bow: 1.0, headPitch: 1.0, reach: 1.0 }]]);
  // Rückblende (Part-1-Zustand): Page an der Pfütze / außen herum
  const FB1 = T([[60.0, -0.35, 17.6, { ry: 0, lin: 1 }], [60.5, -0.35, 18.9, { ry: 0 }], [61.0, -0.35, 18.9, { ry: 0 }]], { stride: 1.7 });
  const FB2 = T([[61.0, -0.35, 18.9, { ry: 0 }], [61.5, 0.35, 19.6, { lin: 1 }], [62.8, 1.05, 22.6, { lin: 1 }]], { stride: 1.7 });

  // ---------- Shots ----------
  const Sh = (t0, name, loc, p, l, fov = 45, o = {}) => ({ t0, name, loc, p, l, fov, ...o });
  const SH = [
    Sh(0.00, 'Hook: Tür von innen', 'room', [[1.05, 1.8, 2.5], [0.98, 1.75, 2.3]], [[0.3, 1.2, 0.2], [0.3, 1.2, 0.2]], 46),
    Sh(0.85, 'Klopfen nah', 'room', [[0.95, 1.6, 0.95], [0.92, 1.58, 0.88]], [[-0.1, 1.5, 0.0], [-0.1, 1.5, 0.0]], 46),
    Sh(1.70, 'Draußen klopft der Page', 'hall', [[-1.1, 1.5, 27.3], [-1.05, 1.5, 27.5]], [[1.2, 1.9, 29.9], [1.2, 1.9, 29.9]], 44),
    Sh(2.58, 'Füße im Lichtspalt', 'room', [[-0.5, 0.07, 0.9], [-0.48, 0.065, 0.8]], [[0, 0.03, 0], [0, 0.03, 0]], 40),
    Sh(3.30, 'Durch den Spion', 'hall', [[1.5, 1.52, 30.0], [1.5, 1.52, 30.0]], [[-1.0, 1.4, 30.0], [-1.0, 1.42, 30.0]], 110, { peep: true }),
    Sh(4.61, 'Macht auf. Bitte.', 'hall', [[0.15, 2.25, 28.5], [0.2, 2.25, 28.7]], [[0.9, 2.5, 29.75], [0.9, 2.5, 29.75]], 40),
    Sh(5.57, 'Klinke dreht sich', 'room', [[0.95, 0.85, 0.55], [0.92, 0.85, 0.5]], [[0.38, 1.05, 0.1], [0.38, 1.05, 0.1]], 44),
    Sh(6.80, 'Du springst vor', 'room', [[-1.6, 1.7, 3.4], [-1.5, 1.68, 3.2]], [[-0.3, 1.2, 0.7], [-0.2, 1.2, 0.6]], 46),
    Sh(8.27, 'Du packst seine Hand', 'room', [[-0.95, 1.45, 0.3], [-0.92, 1.43, 0.32]], [[0.15, 1.15, 0.35], [0.15, 1.15, 0.35]], 42),
    Sh(9.26, 'Erinnerst du dich: Regel III', 'hall', [[5.75, 1.6, 5.25], [5.9, 1.58, 5.35]], [[7.94, 1.52, 5.4], [7.94, 1.52, 5.4]], 34, { flash: true }),
    Sh(10.60, 'Ihr erstarrt', 'room', [[-1.65, 1.7, 1.6], [-1.6, 1.68, 1.5]], [[0.0, 1.4, 0.5], [0.0, 1.4, 0.5]], 46),
    Sh(12.01, 'Schatten im Spalt', 'room', [[0.75, 0.06, 0.7], [0.72, 0.06, 0.65]], [[0.05, 0.03, 0.0], [0.05, 0.03, 0.0]], 42),
    Sh(13.00, 'Zimmer weit: lauschen', 'room', [[-1.5, 2.0, 3.4], [-1.45, 1.97, 3.25]], [[0.0, 1.15, 0.2], [0.0, 1.15, 0.2]], 48),
    Sh(14.05, 'Er zieht ab', 'hall', [[-0.9, 1.6, 27.5], [-0.85, 1.6, 27.8]], [[0.0, 1.5, 36], [0.0, 1.5, 38]], 42),
    Sh(14.85, 'Räder leiser', 'hall', [[0.2, 0.22, 30.5], [0.2, 0.22, 30.6]], [[-0.3, 0.3, 40], [-0.3, 0.3, 40]], 40),
    Sh(15.71, 'Musik wieder: Lampe', 'room', [[0.15, 1.25, 4.15], [0.2, 1.22, 4.25]], [[0.65, 1.0, 4.95], [0.65, 1.0, 4.95]], 40),
    Sh(16.89, 'Du drehst dich um', 'room', [[0.3, 1.7, 2.2], [0.28, 1.7, 2.1]], [[-0.25, 1.55, 0.75], [-0.25, 1.55, 0.75]], 40),
    Sh(17.77, 'Die Tür ist weg', 'room', [[0.4, 1.7, 3.6], [0.35, 1.68, 3.3]], [[0.0, 1.35, 0], [0.0, 1.35, 0]], 50),
    Sh(18.52, 'Nur noch Tapete', 'room', [[0.95, 1.45, 0.6], [0.92, 1.43, 0.55]], [[0.0, 1.35, 0.05], [0.0, 1.35, 0.05]], 42),
    Sh(19.46, 'Ins Bad', 'room', [[4.45, 1.65, 0.9], [4.4, 1.62, 1.0]], [[2.3, 1.2, 1.5], [2.3, 1.2, 1.5]], 52),
    Sh(20.60, 'Klappe WÄSCHE', 'room', [[3.4, 1.4, 1.6], [3.5, 1.38, 1.75]], [[4.79, 0.95, 2.6], [4.79, 0.95, 2.6]], 42),
    Sh(21.77, 'Blick in den Schacht', 'shaft', [[0.15, 0.25, 0.45], [0.12, 0.2, 0.4]], [[0, -9, -0.25], [0, -9, -0.25]], 50),
    Sh(22.60, 'Schacht: die Leiter', 'shaft', [[0.5, -0.6, 0.45], [0.48, -0.75, 0.42]], [[0, -2.0, -0.6], [0, -2.2, -0.6]], 50),
    Sh(23.36, 'Ihr klettert: von oben', 'shaft', [[0.35, 0.72, 0.6], [0.33, 0.7, 0.58]], [[0, -6, -0.9], [0, -6, -0.9]], 46),
    Sh(24.25, 'Handschuhe an Sprossen', 'shaft', [[0.5, 1.9, 0.2], [0.5, 1.85, 0.2]], [[0, 2.0, -0.55], [0, 1.95, -0.55]], 42, { follow: 'du' }),
    Sh(25.06, 'Die Klappe geht auf', 'shaft', [[0.45, -2.4, 0.5], [0.45, -2.5, 0.5]], [[0, 0.1, 0.7], [0, 0.1, 0.7]], 40),
    Sh(26.51, 'Etwas ohne Gesicht', 'shaft', [[0.35, -2.6, 0.45], [0.33, -2.45, 0.45]], [[0, 0.15, 0.62], [0, 0.15, 0.62]], 26),
    Sh(27.30, 'Kopf in der Klappe, nah', 'shaft', [[0.32, -1.05, 0.3], [0.3, -1.0, 0.31]], [[0, 0.2, 0.62], [0, 0.2, 0.62]], 34),
    Sh(28.10, 'Wartet auf mich: du schaust hoch', 'shaft', [[0.35, -1.6, 0.4], [0.33, -1.65, 0.38]], [[0, -2.55, -0.25], [0, -2.6, -0.25]], 40),
    Sh(28.88, 'Rot unter dir', 'shaft', [[0.45, -8.4, 0.5], [0.45, -8.3, 0.5]], [[0, -4.6, -0.27], [0, -4.7, -0.27]], 40, { hide: ['gruen'] }),
    Sh(30.00, 'Zwei im Schacht', 'shaft', [[0.55, -1.1, 0.55], [0.53, -1.2, 0.53]], [[0, -5.0, -0.3], [0, -5.2, -0.3]], 50),
    Sh(31.14, 'Aber der ist unter dir: von oben', 'shaft', [[0.3, 0.35, 0.25], [0.28, 0.33, 0.24]], [[0, -6, -0.35], [0, -6, -0.35]], 44),
    Sh(32.19, 'Sprosse bricht', 'shaft', [[0.5, -3.95, 0.55], [0.5, -4.05, 0.55]], [[0, -4.7, -0.4], [0, -5.0, -0.4]], 52, { shake: 0.03, shakeDur: 0.4 }),
    Sh(33.12, 'Du hängst: von unten', 'shaft', [[0.45, -8.6, 0.5], [0.45, -8.55, 0.5]], [[0, -5.6, -0.27], [0, -5.6, -0.27]], 46, { hide: ['gruen'] }),
    Sh(33.90, 'Von oben: die Tiefe', 'shaft', [[0.3, 0.7, 0.55], [0.28, 0.68, 0.53]], [[0, -7, -0.3], [0, -7, -0.3]], 44),
    Sh(34.63, 'Musik aus: Lampe rot', 'shaft', [[-0.2, -4.6, 0.55], [-0.22, -4.62, 0.55]], [[-0.67, -4.9, 0.3], [-0.67, -4.9, 0.3]], 40),
    Sh(35.82, 'Du musst in ein Zimmer', 'shaft', [[0.5, -4.9, 0.55], [0.46, -4.95, 0.5]], [[0, -5.35, -0.3], [0, -5.35, -0.3]], 44),
    Sh(36.93, 'Hand aus der Klappe', 'shaft', [[0.3, -1.5, 0.4], [0.3, -1.4, 0.4]], [[0, 0.0, 0.62], [0, -0.05, 0.62]], 36),
    Sh(37.50, 'Wartungstür auf', 'shaft', [[-0.45, -7.3, 0.5], [-0.43, -7.35, 0.48]], [[0.75, -7.6, -0.1], [0.75, -7.6, -0.1]], 52),
    Sh(38.60, 'Rot greift dein Bein', 'shaft', [[-0.45, -8.2, 0.55], [-0.43, -8.2, 0.53]], [[0.3, -6.9, -0.2], [0.3, -6.9, -0.2]], 52),
    Sh(39.70, 'Reingezogen', 'shaft', [[2.3, -7.6, 0.9], [2.25, -7.65, 0.85]], [[0.5, -8.3, -0.1], [0.6, -8.4, -0.05]], 56),
    Sh(40.90, 'Am Boden', 'shaft', [[2.45, -7.35, -0.9], [2.42, -7.4, -0.86]], [[1.2, -8.4, -0.4], [1.2, -8.4, -0.4]], 54),
    Sh(42.27, 'Tür zu', 'shaft', [[2.45, -7.6, 0.85], [2.43, -7.6, 0.83]], [[0.78, -7.7, 0.0], [0.78, -7.7, 0.0]], 50, { shake: 0.025, shakeDur: 0.3 }),
    Sh(42.95, 'Jazz: Erleichterung', 'shaft', [[2.45, -7.0, -0.95], [2.42, -7.05, -0.9]], [[1.3, -8.3, 0.1], [1.3, -8.3, 0.1]], 54),
    Sh(43.75, 'Atmen', 'shaft', [[0.85, -7.45, 0.0], [0.88, -7.47, 0.02]], [[2.0, -7.9, 0.1], [2.0, -7.9, 0.1]], 56),
    Sh(44.54, 'Heizungsraum: weit', 'boiler', [[-5.2, 3.4, 1.4], [-5.0, 3.3, 1.8]], [[1.5, 1.3, 11], [1.5, 1.3, 11]], 52),
    Sh(45.40, 'Drei Gänge', 'boiler', [[0, 3.9, 2.0], [0, 3.8, 2.5]], [[0, 1.3, 12], [0, 1.3, 12]], 66),
    Sh(46.24, 'Links: Licht', 'boiler', [[-3.0, 1.5, 8.6], [-3.3, 1.5, 9.4]], [[-4.5, 1.3, 16], [-4.5, 1.3, 16]], 42),
    Sh(47.40, 'AUSGANG', 'boiler', [[-4.5, 2.0, 10.3], [-4.5, 2.1, 10.7]], [[-4.5, 2.7, 11.9], [-4.5, 2.7, 11.9]], 44),
    Sh(48.50, 'Mitte: Lastenaufzug', 'boiler', [[0.6, 1.5, 9.0], [0.5, 1.5, 9.5]], [[0, 1.3, 13], [0, 1.3, 13]], 44),
    Sh(49.60, 'Aufzug innen hell', 'boiler', [[0.3, 1.7, 11.0], [0.25, 1.7, 11.3]], [[0, 1.4, 13.6], [0, 1.4, 13.6]], 44),
    Sh(50.70, 'Rechts: dunkler Gang', 'boiler', [[4.3, 0.5, 10.7], [4.35, 0.45, 11.2]], [[4.5, 0.0, 16], [4.5, 0.0, 16]], 46),
    Sh(52.00, 'Tropfen ins Wasser', 'boiler', [[4.9, 0.2, 13.3], [4.9, 0.18, 13.5]], [[4.6, -0.2, 15.5], [4.6, -0.2, 15.5]], 40),
    Sh(52.80, 'Mandelwasser', 'boiler', [[4.0, 0.15, 12.9], [4.05, 0.12, 13.1]], [[4.6, -0.3, 17], [4.6, -0.3, 17]], 46),
    Sh(53.59, 'Grün rennt los', 'boiler', [[1.6, 1.7, 5.8], [1.5, 1.7, 6.2]], [[0.5, 1.2, 12.5], [0.3, 1.2, 12.8]], 46),
    Sh(54.80, 'Grün im Aufzug', 'boiler', [[0.2, 1.55, 10.0], [0.18, 1.55, 10.3]], [[0.0, 1.4, 13.0], [0.0, 1.4, 13.0]], 42),
    Sh(56.09, 'Türen schließen', 'boiler', [[0.1, 1.5, 10.6], [0.1, 1.5, 10.8]], [[0.0, 1.35, 12], [0.0, 1.35, 12]], 42),
    Sh(57.16, 'Du und Rot erstarren', 'boiler', [[0.0, 1.65, 11.0], [0.05, 1.65, 10.8]], [[0.1, 1.5, 7.6], [0.1, 1.5, 7.6]], 42),
    Sh(58.10, 'Räder drinnen', 'boiler', [[0.3, 1.45, 9.6], [0.28, 1.45, 9.9]], [[0.0, 1.35, 12], [0.0, 1.35, 12]], 44, { shake: 0.008, shakeDur: 1.0 }),
    Sh(59.10, 'Welchen Gang?', 'boiler', [[0.0, 4.2, 1.4], [0.0, 4.1, 1.8]], [[0.0, 1.3, 12], [0.0, 1.3, 12]], 70),
    Sh(60.17, 'Rückblende: Pfütze', 'hall', [[0.6, 1.6, 28.6], [0.55, 1.6, 28.3]], [[-0.3, 1.4, 19.5], [-0.3, 1.4, 19.5]], 38, { flash: true, fb: 1 }),
    Sh(60.99, 'Rückblende: außen herum', 'hall', [[-1.25, 1.05, 25.0], [-1.2, 1.05, 24.8]], [[0.9, 0.95, 20.6], [0.9, 0.95, 21.8]], 46, { flash: true, fb: 2 }),
    Sh(62.10, 'Rückblende: an der Wand entlang', 'hall', [[-1.0, 2.4, 24.2], [-0.95, 2.35, 24.0]], [[0.9, 0.8, 21.8], [0.9, 0.8, 22.6]], 46, { flash: true, fb: 2 }),
    Sh(62.80, 'Mandelwasser nah', 'boiler', [[4.2, 0.05, 13.0], [4.25, 0.03, 13.3]], [[4.6, -0.35, 15.5], [4.6, -0.35, 15.5]], 44),
    Sh(63.60, 'Du entscheidest', 'boiler', [[1.0, 1.7, 9.6], [0.95, 1.7, 9.5]], [[0.6, 1.6, 7.5], [0.6, 1.6, 7.5]], 40),
    Sh(64.34, 'Rein ins Wasser', 'boiler', [[4.9, 1.4, 14.8], [4.88, 1.38, 14.6]], [[4.4, 0.4, 11.8], [4.4, 0.3, 12.3]], 52),
    Sh(65.30, 'Waten von hinten', 'boiler', [[4.5, 1.6, 9.8], [4.5, 1.55, 10.6]], [[4.5, 0.7, 17], [4.5, 0.7, 18]], 46),
    Sh(66.13, 'Fahrstuhl am Ende', 'boiler', [[4.3, 0.7, 15.0], [4.3, 0.7, 15.6]], [[4.5, 1.2, 21], [4.5, 1.2, 21]], 40),
    Sh(67.10, 'Ihr kommt an', 'boiler', [[4.8, 1.4, 20.6], [4.75, 1.4, 20.5]], [[4.4, 1.0, 16.5], [4.4, 1.0, 17.5]], 46),
    Sh(68.02, 'Anzeige rattert', 'boiler', [[4.45, 1.95, 20.0], [4.45, 1.95, 20.15]], [[4.5, 2.35, 20.92], [4.5, 2.35, 20.92]], 30),
    Sh(69.00, 'Türen öffnen', 'boiler', [[4.5, 1.2, 17.6], [4.5, 1.2, 18.0]], [[4.5, 1.2, 21.5], [4.5, 1.2, 21.5]], 46),
    Sh(69.67, 'Rein in den Fahrstuhl', 'boiler', [[4.5, 1.55, 16.6], [4.5, 1.55, 17.0]], [[4.5, 1.2, 21.5], [4.5, 1.2, 21.5]], 46),
    Sh(70.90, 'Türen zu', 'boiler', [[4.5, 1.3, 18.4], [4.5, 1.3, 18.9]], [[4.5, 1.3, 21], [4.5, 1.3, 21]], 44),
    Sh(72.00, 'Anzeige: nächstes Level', 'boiler', [[4.45, 1.95, 20.05], [4.45, 1.95, 20.2]], [[4.5, 2.35, 20.92], [4.5, 2.35, 20.92]], 30, { long: true }),
  ];
  SH.forEach((s, i) => s.t1 = i < SH.length - 1 ? SH[i + 1].t0 : DUR);
  const SHOTS = SH;

  // ---------- Licht ----------
  const lampsOf = { hall: hall.lamps, room: room.lamps, shaft: shaft.lamps.concat([[1.8, -6.3, 0]]), boiler: boil.lamps };
  const v = new THREE.Vector3();
  function lights(s, t, k) {
    const off = O[s.loc]; const lamps = lampsOf[s.loc];
    const tgt = new THREE.Vector3(...(s._l || s.l[0]));
    const sorted = lamps.map(p => [p, v.set(...p).distanceTo(tgt)]).sort((a, b) => a[1] - b[1]);
    const col = warm.clone().lerp(red, 1 - k);
    const base = { hall: 7, room: 4.5, shaft: 2.0, boiler: 3.2 }[s.loc];
    pool.forEach((l, i) => { const e = sorted[i]; if (!e) { l.intensity = 0; return; } l.position.set(e[0][0] + off[0], e[0][1] + off[1], e[0][2] + off[2]); l.color.copy(col); l.intensity = base * (0.8 + 0.2 * k); l.distance = s.loc === 'boiler' ? 12 : 8; });
    if (s.loc === 'boiler') { pool[5].color.setRGB(1, 0.85, 0.6); pool[5].position.set(off[0] - 4.5, 1.6, off[2] + 15); pool[5].intensity = 9; pool[4].color.setRGB(0.7, 0.85, 1); pool[4].position.set(off[0], 2.2, off[2] + 13.2); pool[4].intensity = 6; }
    key.position.set(camera.position.x + 0.6, camera.position.y + 1.2, camera.position.z + 0.3); key.target.position.copy(tgt).add(new THREE.Vector3(...off));
    const kd = camera.position.distanceTo(key.target.position); key.color.copy(col); key.intensity = 9 * (0.75 + 0.25 * k) * Math.min(1, Math.pow(kd / 3.2, 2)) + 1.2; key.angle = 0.7;
    if (s.loc === 'boiler') key.intensity *= 0.45;
    if (s.loc === 'shaft') { key.intensity *= 0.4; key.color.lerp(new THREE.Color(0.7, 0.8, 1), 0.2); }
    hemi.color.copy(col); hemi.intensity = 0.25 * (0.4 + 0.6 * k);
  }

  // ---------- Frame ----------
  function apply(t) {
    const s = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    let k = applyMusic(t);
    if (s.fb) k = 0;
    ctx.bc.contrast = s.flash ? 0.18 : 0.1;
    const hs = ctx.hsat; if (hs) hs.saturation = s.flash ? -0.55 : 0.05;
    // Flur-Zustand: Pfütze voll, Rohr offen
    const Bst = hall.burst; Bst.spray.visible = true; Bst.group.children[0].visible = true; Bst.shards.forEach(x => x.visible = true); Bst.spray.scale.setScalar(0.9 + 0.12 * Math.sin(t * 37)); Bst.puddle.visible = Bst.wetCarpet.visible = true; Bst.puddle.scale.set(1.25, 1.9, 1); Bst.wetCarpet.scale.set(1.4, 2.2, 1); Bst.puddle.material.normalMap.offset.set(t * 0.05, t * 0.03);
    hall.gram.tone.rotation.z = 0.35;
    // Zimmer: Tür / versiegelt
    const gone = t >= 17.7;
    room.door.visible = !gone; room.sealed.visible = gone;
    const knock = [0.95, 1.2, 1.45].reduce((a, kt) => a + Math.max(0, 1 - Math.abs(t - kt) * 18), 0);
    room.door.userData.hinge.rotation.y = knock * 0.006;
    room.door.userData.knob.rotation.z = t > 5.6 && t < 8.6 ? -Math.min(0.9, (t - 5.6) * 0.5) : 0;
    room.bdoor.rotation.y = t > 19.3 ? lerp(0.9, 1.5, ease((t - 19.3) / 0.8)) : 0.9;
    room.hatch.rotation.x = t > 21.0 ? -lerp(0, 1.45, ease((t - 21.0) / 0.6)) : 0;
    gapLight.visible = !gone; gapLight.material.color.setRGB(1.7, 0.28 + 0.9 * k, 0.15 + 0.4 * k);
    feet.visible = t < 13.6; const fz = t < 12.2 ? 0 : (t - 12.2) * 0.8; feet.position.set(O.room[0] + 0.05 - fz * 0.6, 0, O.room[2] - 0.3 - fz * 0.3);
    // Schacht
    shaft.flap.rotation.x = t > 25.2 ? -lerp(0, 1.5, ease((t - 25.2) / 0.7)) : 0;
    shaft.thLight.visible = t > 25.0;
    brokenRung.visible = true; if (t > 32.3) { const ft = t - 32.3; brokenRung.position.y = -4.25 - 4.9 * ft * ft; brokenRung.rotation.x = ft * 6; if (ft > 1.2) brokenRung.visible = false; } else { brokenRung.position.y = brokenRung.userData.y0 ?? (brokenRung.userData.y0 = brokenRung.position.y); brokenRung.rotation.x = 0; }
    const md = shaft.mdoor; md.rotation.y = t < 37.6 ? 0 : t < 42.3 ? -lerp(0, 1.6, ease((t - 37.6) / 0.5)) : -lerp(1.6, 0, ease((t - 42.3) / 0.18));
    // Heizungsraum: Lastenaufzug-Türen, Endfahrstuhl, Anzeige
    const fo = t < 56.15 ? 1 : 1 - ease((t - 56.15) / 0.8);
    boil.fdoors.forEach(d => { d.position.x = d.userData.s * (0.45 + 0.9 * fo); });
    boil.gates.forEach((g, i) => g.scale.x = 0.25 + 0.75 * (1 - fo));
    const eo = t < 69.0 ? 0 : t < 70.95 ? ease((t - 69.0) / 0.8) : 1 - ease((t - 70.95) / 0.8);
    boil.feDoors.forEach((d, i) => { const sd = i ? 1 : -1; d.position.x = sd * (0.31 + 0.6 * eo); });
    boil.water.material.normalMap.offset.set(t * 0.02, t * 0.035);
    boil.drips.forEach((d, i) => { const ph = ((t * 0.9 + i * 0.37) % 1); d.position.y = 2.1 - ph * ph * 2.3; d.visible = ph < 0.98; });
    const ctx2 = boil.disp.userData.ctx; ctx2.fillStyle = '#120804'; ctx2.fillRect(0, 0, 256, 90); ctx2.fillStyle = '#ff5a20'; ctx2.font = 'bold 70px "Courier New"'; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
    const shown = t < 68.0 ? '5' : t < 72.0 ? String(Math.floor(t * 23) % 99) : (Math.floor(t * 4) % 2 ? '??' : '');
    ctx2.fillText(shown, 128, 49); boil.disp.needsUpdate = true;
    // Figuren
    const seg = t < 23.36 ? 'room' : t < 44.54 ? 'shaft' : 'boiler';
    for (const name of ['du', 'rot', 'gruen']) {
      const ex = crew[name]; ex.visible = !(s.hide && s.hide.includes(name));
      if (s.fb || s.loc === 'hall') { ex.visible = false; continue; }
      if (seg === 'room') placeActor(ex, R[name], RP[name], t, O.room);
      else if (seg === 'shaft') placeActor(ex, S[name], SP[name], t, O.shaft);
      else placeActor(ex, B[name], BP[name], t, O.boiler);
    }
    if (seg === 'boiler' && t > 56.3) crew.gruen.visible = s.name === 'Türen schließen' || t < 57.0;
    crew.blau.visible = !!s.peep;
    // Page + Wagen + Anzug
    suit.visible = false;
    if (s.fb) {
      const tr = s.fb === 1 ? FB1 : FB2; placeActor(page, tr, makePoseKeys([[0, { push: 1, headPitch: s.fb === 1 ? 0.45 : 0.2 }]]), t, O.hall, true);
      page.visible = true; cart.visible = true; const hd = page.rotation.y; cart.position.set(page.position.x + Math.sin(hd) * 1.15, 0, page.position.z + Math.cos(hd) * 1.15); cart.rotation.y = hd;
    } else if (seg === 'shaft' && t > 24.8 && t < 38.5) {
      placeActor(page, PS, PSP, t, O.shaft, true); page.visible = true; cart.visible = false;
    } else if (t < 16.0) {
      placeActor(page, PH, PHP, t, O.hall, true); page.visible = s.loc === 'hall'; cart.visible = page.visible;
      const hd = page.rotation.y;
      if (t < 12.3) { cart.position.set(O.hall[0] + 0.4, 0, O.hall[2] + 31.6); cart.rotation.y = PI; }
      else { cart.position.set(page.position.x + Math.sin(hd) * 1.15, 0, page.position.z + Math.cos(hd) * 1.15); cart.rotation.y = hd; }
      if (s.peep) { page.visible = false; cart.visible = false; const bl = crew.blau; bl.visible = true; bl.position.set(O.hall[0] + 0.85, 0, O.hall[2] + 30.0); bl.rotation.y = PI / 2; ctx.poseEx(bl, { lookPitch: 0.35 + 0.05 * Math.sin(t * 2), lookYaw: 0.5, twist: 0.15, flinch: 0.1 }, t); }
    } else { page.visible = false; cart.visible = false; }
    // Kamera
    const off = O[s.loc];
    let ss = s;
    if (s.follow) { const ex = crew[s.follow]; const y = ex.position.y - off[1]; ss = { ...s, p: s.p.map(p => [p[0], p[1] + y, p[2]]), l: s.l.map(l => [l[0], l[1] + y, l[2]]) }; }
    camShot(camera, ss, t, off);
    s._l = ss.l[0];
    lights(s, t, k);
    if (s.loc === 'room' && t > 15.7 && t < 16.4) pool[0].intensity *= [0.2, 1, 0.4, 1, 1][Math.floor(t * 14) % 5];
    scene.fog.color.setHex(k > 0.5 ? 0x1a0d08 : 0x1a0404);
    scene.fog.density = { hall: 0.035, room: 0.02, shaft: 0.03, boiler: 0.03 }[s.loc];
    ctx.vig.darkness = s.peep ? 0.95 : 0.5; ctx.vig.offset = s.peep ? 0.12 : 0.3;
  }
  const chk = checkShots(SHOTS, DUR); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
