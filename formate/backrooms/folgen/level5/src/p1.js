// PART 1 – Ankunft, Hausordnung, der Page, Flucht, Zimmer 507, Cliffhanger.
// Zeit τ = 0 direkt nach dem importierten Intro-Clip.
import * as THREE from 'three';
import { makeTrack, makePoseKeys, placeActor, camShot, checkShots, ease, lerp } from './stage.js';

export const DUR = 65.2;
const PI = Math.PI;

export function build(ctx) {
  const { scene, camera, L, OFF, crew, page, cart, pool, key, hemi, M } = ctx;
  const hall = L.hall.userData, room = L.room.userData;
  const H0 = OFF.hall, R0 = OFF.room;

  // ---------- Extra-Requisiten ----------
  // Zusammengeknüllter gelber Anzug mit blauem Band (liegt später auf dem Wagen)
  const suit = new THREE.Group();
  { const g = new THREE.SphereGeometry(0.26, 48, 32); const p = g.attributes.position; const r = (i) => Math.sin(i * 12.9898) * 43758.5453 % 1;
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const n = 1 + 0.22 * Math.sin(v.x * 17 + v.y * 9) * Math.cos(v.z * 13) + 0.08 * Math.sin(v.x * 41 + v.z * 23); v.multiplyScalar(n); v.y *= 0.45; p.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xcdb825, roughness: 0.6, envMapIntensity: 0.45 })); m.castShadow = true; suit.add(m);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 20), new THREE.MeshStandardMaterial({ color: 0x2f63d8, roughness: 0.7 })); band.position.set(0.12, 0.08, 0.05); band.rotation.set(1.2, 0.3, 0); suit.add(band);
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.3 })); mask.position.set(-0.15, 0.1, -0.05); mask.scale.set(1, 0.8, 1.1); suit.add(mask); }
  cart.add(suit); suit.position.set(0.0, 1.2, 0.25); suit.visible = false;
  // Lichtspalt unter der Tür 507 (Zimmerseite) + Schatten-Füße
  const gapLight = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.5, 0.3) })); gapLight.position.set(R0[0], 0.025, R0[2] - 0.55); scene.add(gapLight);
  const feet = new THREE.Group(); for (const x of [-0.12, 0.12]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.3), new THREE.MeshBasicMaterial({ color: 0x000000 })); f.position.set(x, 0.05, 0); feet.add(f); } feet.position.set(R0[0] + 0.05, 0, R0[2] - 0.3); scene.add(feet);
  room.door.userData.hinge.position.y = 0.05; // kleiner Spalt unter der Tür
  // Türöffnung 507 von außen: dunkles Zimmer mit Lampenschein (hinter dem Türblatt, vor der Flurwand)
  const doorway = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.2), new THREE.MeshBasicMaterial({ map: ctx.textTexPub(64, 128, (c, w, h) => { const g = c.createRadialGradient(w * 0.6, h * 0.62, 4, w * 0.5, h * 0.6, h * 0.7); g.addColorStop(0, '#5a2a10'); g.addColorStop(0.4, '#1e0c06'); g.addColorStop(1, '#050202'); c.fillStyle = g; c.fillRect(0, 0, w, h); }) })); doorway.position.set(H0[0] + 1.596, 1.1, H0[2] + 30); doorway.rotation.y = -PI / 2; scene.add(doorway);
  const corrBehind = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.04, 0.03) })); corrBehind.position.set(R0[0], 1.2, R0[2] - 0.4); scene.add(corrBehind);

  // ---------- Musik / Lampen ----------
  const musicOn = t => t < 35.55 ? 1 : 0;
  const warm = new THREE.Color(0xffb060), red = new THREE.Color(0xff2a12);
  function applyMusic(t) {
    let k = musicOn(t); if (t > 35.45 && t < 36.1) k = [1, 0.2, 0.8, 0, 0.5, 0, 0][Math.floor((t - 35.45) * 11) % 7];
    M.shade.emissive.copy(warm).lerp(red, 1 - k); M.shade.emissiveIntensity = lerp(1.0, 2.2, k);
    M.bulb.emissive.copy(warm).lerp(red, 1 - k); M.bulb.emissiveIntensity = lerp(2.5, 6, k);
    scene.fog.color.setHex(k > 0.5 ? 0x1a0d08 : 0x1a0404);
    return k;
  }

  // ---------- Figuren-Spuren (Flur-Koordinaten, ab 51.55 im Zimmer) ----------
  const T = makeTrack;
  const tr = {
    du: T([[0, 0.1, -1.0, { ry: 0 }], [0.9, 0.1, -0.9], [1.7, 0.05, 0.15, { lin: 1 }], [2.6, 0.2, 1.5], [4.2, 0.3, 2.8], [7.6, 0.4, 3.6, { ry: 0 }], [9.4, 4.6, 6.2, { ry: PI / 2 }], [15.3, 4.6, 6.2, { ry: PI / 2 }], [15.9, 4.6, 6.2, { ry: -PI / 2 }], [17.4, 0.45, 7.0, { ry: 0 }], [25.6, 0.45, 7.0, { ry: 0 }], [28.4, 0.45, 7.0, { ry: PI }], [32.9, 0.45, 7.0, { ry: PI }], [33.6, 0.45, 7.0, { ry: 0 }], [36.45, 0.45, 7.0, { ry: 0 }], [37.15, -1.0, 12.9, { ry: -PI / 2 }], [37.8, -1.0, 12.9, { ry: -PI / 2 }], [39.2, -0.1, 18.0, { lin: 1 }], [40.6, 0.15, 21.4, { lin: 1 }], [42.3, 0.2, 24.0, { lin: 1 }], [44.3, 0.25, 27.0], [46.5, 0.3, 28.2, { ry: PI }], [50.3, 0.4, 28.6, { ry: 0 }], [51.4, 1.05, 29.8, { ry: PI / 2 }]]),
    blau: T([[0, -0.55, -1.15, { ry: 0 }], [3.0, -0.5, -0.9], [3.9, 0.0, 0.2, { lin: 1 }], [4.8, -0.6, 1.8], [7.4, -0.5, 3.4], [9.6, 4.9, 7.3, { ry: PI / 2 + 0.3 }], [15.3, 4.9, 7.3, { ry: PI / 2 }], [17.6, -1.3, 5.2, { ry: 0 }], [25.6, -1.3, 5.2, { ry: 0 }], [28.4, -1.3, 5.2, { ry: PI }], [32.64, -1.3, 5.2, { ry: PI }], [33.5, -1.3, 5.2, { ry: 0 }], [36.6, -1.3, 5.2, { ry: 0 }], [38.2, -0.9, 11.5, { lin: 1 }], [39.6, -0.6, 15.5]]),
    rot: T([[0, 0.55, -1.1, { ry: 0 }], [1.9, 0.5, -0.9], [2.7, 0.05, 0.2, { lin: 1 }], [3.6, 0.9, 2.2], [7.5, 0.9, 3.2], [9.5, 4.3, 5.2, { ry: PI / 2 - 0.3 }], [15.3, 4.3, 5.2, { ry: PI / 2 }], [17.5, 1.15, 8.6, { ry: 0 }], [25.6, 1.15, 8.6, { ry: 0 }], [28.4, 1.15, 8.6, { ry: PI }], [33.1, 1.15, 8.6, { ry: PI }], [33.8, 1.15, 8.6, { ry: 0 }], [36.4, 1.15, 8.6, { ry: 0 }], [37.6, 1.0, 13.9, { ry: PI / 2 }], [38.3, 1.0, 13.9, { ry: PI / 2 }], [40.0, 0.7, 19.5, { lin: 1 }], [42.0, 0.6, 23.5, { lin: 1 }], [44.6, 0.8, 27.4], [46.6, 0.9, 28.0, { ry: PI }], [51.0, 0.9, 28.6, { ry: PI / 2 }]]),
    gruen: T([[0, 0.0, -1.7, { ry: 0 }], [4.6, 0.0, -1.2], [5.5, 0.0, 0.2, { lin: 1 }], [6.3, -0.3, 1.8], [7.6, -0.3, 2.8], [9.8, 3.8, 6.8, { ry: PI / 2 }], [15.3, 3.8, 6.8, { ry: PI / 2 }], [17.2, 1.3, 4.6, { ry: 0 }], [25.6, 1.3, 4.6, { ry: 0 }], [28.4, 1.3, 4.6, { ry: PI }], [33.3, 1.3, 4.6, { ry: PI }], [34.0, 1.3, 4.6, { ry: 0 }], [36.5, 1.3, 4.6, { ry: 0 }], [38.6, 0.9, 13.5, { lin: 1 }], [40.4, -0.3, 19.5, { lin: 1 }], [42.4, -0.4, 23.8, { lin: 1 }], [44.8, -0.5, 27.2], [46.6, -0.6, 27.8, { ry: PI }], [51.2, -0.3, 28.8, { ry: PI / 2 }]]),
    page: T([[0, -0.35, 22.5, { ry: PI }], [15.0, -0.35, 21.5, { lin: 1 }], [16.3, -0.35, 19.6, { lin: 1 }], [18.48, -0.35, 16.4, { lin: 1 }], [20.75, -0.35, 13.0, { lin: 1 }], [22.27, -0.35, 10.6, { ry: PI }], [25.9, -0.35, 10.6, { ry: PI }], [28.0, -0.35, 4.4, { lin: 1 }], [28.9, -1.4, 3.0, { lin: 1 }], [30.6, -6.5, 3.0, { ry: -PI / 2 }], [38.0, -6.0, 3.0, { ry: PI / 2 }], [38.9, -1.6, 3.0, { lin: 1 }], [39.6, -0.35, 4.6, { lin: 1 }], [44.2, -0.35, 17.9, { lin: 1 }], [44.8, -0.35, 18.9, { ry: 0 }], [46.3, -0.35, 18.9, { ry: 0 }], [47.1, 1.05, 20.3, { lin: 1 }], [48.8, 1.05, 23.6, { lin: 1 }], [50.2, 0.6, 25.8], [55.0, 0.6, 29.3], [55.4, 0.75, 29.7, { ry: PI / 2 }], [65, 0.75, 29.7, { ry: PI / 2 }]], { stride: 1.7 }),
  };
  const trRoom = {
    du: T([[51.55, 0.05, -0.6, { ry: 0 }], [52.1, 0.35, 1.4, { lin: 1 }], [52.5, 0.15, 0.6, { ry: PI }], [53.4, 0.15, 0.6, { ry: PI }], [58.6, 0.15, 0.6, { ry: PI }], [59.5, -1.0, 1.2, { ry: PI - 0.5 }], [65, -1.0, 1.2, { ry: PI - 0.5 }]]),
    rot: T([[51.55, -0.2, -1.2, { ry: 0 }], [52.3, -0.7, 2.0, { lin: 1 }], [53.0, -0.8, 2.6, { ry: PI - 0.4 }], [60.47, -0.8, 2.6, { ry: PI - 0.4 }], [61.7, 0.15, 0.55, { ry: PI }], [65, 0.15, 0.55, { ry: PI }]]),
    gruen: T([[51.55, 0.1, -1.6, { ry: 0 }], [52.5, 0.9, 2.4, { lin: 1 }], [53.2, 1.1, 3.0, { ry: PI + 0.5 }], [65, 1.1, 3.0, { ry: PI + 0.5 }]]),
  };
  const pk = {
    du: makePoseKeys([[0, {}], [1.3, { dry: 0 }], [1.55, { dry: PI / 2, lean: 0.1 }], [1.9, { dry: PI / 2 }], [2.2, { dry: 0, lean: 0 }], [9.6, { lookPitch: 0 }], [10.2, { lookPitch: -0.12 }], [15.0, { lookPitch: -0.12, lookYaw: 0 }], [15.4, { lookYaw: -0.9, lookPitch: 0 }], [16.0, { lookYaw: 0 }], [20.7, { lookPitch: 0 }], [21.6, { lookPitch: -0.3 }], [24.4, { lookPitch: -0.3, flinch: 0 }], [24.6, { flinch: 0.3, lookPitch: -0.2 }], [27.0, { flinch: 0.5, lookYaw: 0 }], [27.6, { flinch: 0.1, lookYaw: 0 }], [36.9, { reachR: 0 }], [37.1, { reachR: 1 }], [37.75, { reachR: 1 }], [37.95, { reachR: 0, lookYaw: 0 }], [43.5, { lookYaw: 0 }], [43.9, { lookYaw: 1.4 }], [44.3, { lookYaw: 0.4 }], [52.4, { reachR: 0 }], [52.6, { reachR: 1 }], [53.1, { reachR: 1, lean: 0 }], [53.5, { reachR: 0, lean: 0.15, lookYaw: 0.3 }], [56, { lean: 0.15, flinch: 0 }], [56.2, { flinch: 0.6 }], [56.8, { flinch: 0.2 }], [58.6, { lean: 0 }]]),
    blau: makePoseKeys([[0, {}], [3.3, { dry: 0 }], [3.6, { dry: PI / 2 }], [4.1, { dry: PI / 2 }], [4.4, { dry: 0 }], [24.5, { flinch: 0.4 }], [26, { flinch: 0.2 }], [31.2, { lookYaw: 0 }], [31.7, { lookYaw: -0.6 }], [32.6, { lookYaw: -0.3 }], [34.7, { lookPitch: 0, reachL: 0 }], [35.0, { lookPitch: -0.1, reachL: 0.4 }], [35.5, { reachL: 0 }]]),
    rot: makePoseKeys([[0, {}], [2.0, { dry: 0 }], [2.3, { dry: PI / 2 }], [2.7, { dry: PI / 2 }], [3.0, { dry: 0 }], [37.6, { reachR: 0 }], [37.8, { reachR: 1 }], [38.2, { reachR: 0 }]]),
    gruen: makePoseKeys([[0, {}], [4.7, { dry: 0 }], [5.0, { dry: PI / 2 }], [5.4, { dry: PI / 2 }], [5.7, { dry: 0 }]]),
    page: makePoseKeys([[0, { push: 1 }], [22.27, { push: 1, bow: 0 }], [23.3, { push: 0.7, bow: 0.5, headTilt: 0.35, headPitch: 0.3 }], [24.3, { push: 0.7, bow: 0.5, headTilt: 0.4, headPitch: 0.35 }], [25.5, { push: 1, bow: 0, headTilt: 0, headPitch: 0 }], [26.6, { headYaw: 0 }], [27.0, { headYaw: -0.6 }], [27.7, { headYaw: 0 }], [44.6, { push: 1, headPitch: 0 }], [45.0, { headPitch: 0.5 }], [46.2, { headPitch: 0.3 }], [55.0, { push: 1, reach: 0 }], [55.4, { push: 0, reach: 0.3 }], [55.55, { reach: 0.85 }], [55.7, { reach: 0.6 }], [55.8, { reach: 0.85 }], [55.95, { reach: 0.6 }], [56.05, { reach: 0.85 }], [56.4, { reach: 0, headTilt: 0 }], [57.0, { headTilt: 0.45 }], [65, { headTilt: 0.45 }]]),
  };
  const rpk = {
    rot: makePoseKeys([[51.55, {}], [57.7, { lookYaw: 0 }], [58.2, { lookYaw: -0.4 }], [60.4, { lookYaw: 0, reachR: 0 }], [61.6, { reachR: 0.3 }], [62.7, { reachR: 0.52, lean: 0.2 }], [65, { reachR: 0.54, lean: 0.2 }]]),
    gruen: makePoseKeys([[51.55, {}], [53.2, { crouch: 0.25 }], [65, { crouch: 0.25 }]]),
  };

  // ---------- Shots ----------
  const S = (t0, name, loc, p, l, fov = 45, o = {}) => ({ t0, name, loc, p, l, fov, ...o });
  const SH = [
    S(0.00, 'A: Fahrstuhltür von außen', 'hall', [[0.4, 1.45, 3.7], [0.32, 1.42, 3.2]], [[0, 1.35, 0], [0, 1.35, 0]], 46),
    S(1.25, 'B: von hinten raus', 'hall', [[0.3, 2.15, -2.45], [0.2, 2.1, -1.7]], [[0.0, 1.1, 3], [0.1, 1.2, 5]], 62),
    S(2.12, 'B2: Follow in den Flur', 'hall', [[-0.35, 1.25, 0.5], [-0.25, 1.3, 1.5]], [[0.2, 1.4, 8], [0.3, 1.45, 10]], 52),
    S(3.02, 'C: Blau quetscht sich durch', 'hall', [[-1.05, 1.35, 2.7], [-0.95, 1.35, 2.4]], [[0, 1.2, 0], [0, 1.2, 0]], 46),
    S(4.30, 'D: Gruppe im Flur, weit', 'hall', [[0.6, 1.65, 10], [0.5, 1.6, 9.3]], [[0, 1.3, 1], [0, 1.3, 1]], 46),
    S(5.20, 'E: Grün als Letzter', 'hall', [[-0.55, 1.55, 2.7], [-0.48, 1.5, 2.35]], [[0.05, 1.3, 0.4], [0.05, 1.3, 0.4]], 44),
    S(6.05, 'F: leerer Flur, Jazz', 'hall', [[0, 1.2, 4.6], [0, 1.25, 5.8]], [[0, 1.45, 40], [0, 1.5, 40]], 42),
    S(7.42, 'G: Rezeption, Gruppe kommt', 'hall', [[6.9, 1.75, 7.7], [6.8, 1.7, 7.25]], [[3.0, 1.3, 5.6], [3.6, 1.3, 5.8]], 50),
    S(8.50, 'H: Schild Push-in', 'hall', [[6.3, 1.95, 5.4], [6.95, 1.95, 5.4]], [[7.94, 1.95, 5.4], [7.94, 1.95, 5.4]], 42),
    S(9.50, 'R1: Regel I', 'hall', [[5.75, 2.07, 5.25], [5.9, 2.07, 5.35]], [[7.94, 2.07, 5.4], [7.94, 2.07, 5.4]], 34),
    S(10.40, 'R1b: dein Visier liest', 'hall', [[5.65, 1.72, 5.85], [5.55, 1.7, 5.95]], [[4.6, 1.62, 6.2], [4.6, 1.62, 6.2]], 40),
    S(11.17, 'R2: Regel II', 'hall', [[5.75, 1.79, 5.55], [5.9, 1.79, 5.45]], [[7.94, 1.79, 5.4], [7.94, 1.79, 5.4]], 34),
    S(12.15, 'R2b: Grammophon', 'hall', [[3.15, 1.4, 9.2], [3.0, 1.35, 9.35]], [[2.35, 1.0, 10.05], [2.35, 1.0, 10.05]], 40),
    S(13.08, 'R3: Regel III', 'hall', [[5.75, 1.6, 5.25], [5.9, 1.58, 5.35]], [[7.94, 1.52, 5.4], [7.94, 1.52, 5.4]], 34),
    S(14.10, 'R3b: Zimmertür im Flur', 'hall', [[0.2, 1.45, 11.8], [0.45, 1.45, 12.3]], [[1.6, 1.4, 14], [1.6, 1.4, 14]], 44),
    S(15.15, 'Q: Quietschen, Köpfe drehen', 'hall', [[0.2, 1.6, 6.3], [0.35, 1.6, 6.5]], [[4.5, 1.45, 6.4], [4.5, 1.45, 6.4]], 46),
    S(16.30, 'W1: Räder am Teppich', 'hall', [[-0.05, 0.16, 12.6], [-0.05, 0.16, 12.9]], [[-0.35, 0.25, 22], [-0.35, 0.25, 22]], 40),
    S(17.40, 'W2: Silhouette kommt', 'hall', [[0.1, 1.72, 4.3], [0.1, 1.72, 4.6]], [[-0.3, 1.7, 18], [-0.3, 1.7, 18]], 44),
    S(18.48, 'U1: rote Uniform', 'hall', [[0.85, 0.75, 12.7], [0.85, 0.72, 12.4]], [[-0.35, 1.9, 15.7], [-0.35, 1.95, 15.2]], 46),
    S(19.60, 'U2: Beine + Wagen', 'hall', [[1.3, 0.5, 11.2], [1.3, 0.5, 11.0]], [[-0.35, 0.6, 13.6], [-0.35, 0.6, 13.0]], 44),
    S(20.75, 'Gesicht: kein Gesicht', 'hall', [[-0.05, 1.8, 9.7], [-0.08, 1.85, 9.8]], [[-0.35, 2.6, 12.3], [-0.35, 2.6, 11.6]], 34),
    S(21.68, 'Der Page: Untersicht', 'hall', [[0.35, 1.05, 7.6], [0.3, 1.0, 7.7]], [[-0.35, 1.9, 11], [-0.35, 1.95, 11]], 52),
    S(22.27, 'Stopp: über die Schulter', 'hall', [[-0.95, 2.35, 12.3], [-0.9, 2.3, 12.05]], [[0.3, 1.4, 7], [0.3, 1.4, 7]], 46),
    S(23.29, 'Darf ich...: über deine Schulter', 'hall', [[0.85, 1.98, 5.95], [0.8, 1.98, 6.1]], [[-0.3, 2.15, 10.2], [-0.3, 2.2, 10.2]], 44),
    S(24.39, 'Niemand sagt etwas: Visiere', 'hall', [[0.05, 1.75, 8.55], [-0.35, 1.75, 8.55]], [[0.8, 1.6, 7.0], [-1.1, 1.55, 5.2]], 50),
    S(25.49, 'Wagen fährt vorbei', 'hall', [[1.45, 1.05, 5.9], [1.42, 1.05, 6.0]], [[-0.3, 1.1, 9.6], [-0.3, 1.1, 8.3]], 50),
    S(26.60, 'Arm streift', 'hall', [[0.85, 2.4, 6.05], [0.82, 2.35, 6.15]], [[0.0, 1.0, 7.2], [0.0, 1.0, 7.2]], 42),
    S(27.60, 'Er zieht weiter', 'hall', [[0.65, 1.7, 9.4], [0.6, 1.7, 9.1]], [[-0.6, 1.4, 2], [-0.6, 1.4, 2]], 46),
    S(28.58, 'Um die Ecke', 'hall', [[0.95, 1.3, 6.8], [0.9, 1.3, 6.5]], [[-1.9, 1.1, 3.0], [-2.3, 1.0, 3.0]], 44),
    S(29.80, 'Leerer Flur hinter euch', 'hall', [[0, 1.5, 9.0], [0, 1.5, 9.8]], [[0, 1.4, 40], [0, 1.4, 40]], 40),
    S(31.13, 'Hilfe: Rücken der Gruppe', 'hall', [[0.2, 1.65, 11.4], [0.2, 1.65, 10.7]], [[0, 1.4, 4], [0, 1.4, 4]], 46),
    S(32.64, 'Blau dreht sich um', 'hall', [[-1.2, 1.6, 7.0], [-1.15, 1.6, 6.9]], [[-1.3, 1.5, 5.2], [-1.3, 1.5, 5.2]], 38),
    S(33.70, 'Weit vom Flurende', 'hall', [[0, 1.55, 16.5], [0, 1.55, 15.6]], [[-0.4, 1.3, 7], [-0.4, 1.3, 7]], 40),
    S(34.70, 'Wo bist du: Visier Blau', 'hall', [[-1.15, 1.66, 6.55], [-1.14, 1.65, 6.45]], [[-1.3, 1.58, 5.2], [-1.3, 1.58, 5.2]], 32),
    S(35.45, 'Musik aus: Grammophon', 'hall', [[2.85, 1.2, 9.5], [2.78, 1.17, 9.58]], [[2.35, 0.97, 10.05], [2.35, 0.97, 10.05]], 36),
    S(36.38, 'Ihr rennt', 'hall', [[0.15, 0.65, 14.2], [0.15, 0.65, 14.6]], [[0, 1.2, 8], [0, 1.2, 8.5]], 50),
    S(36.98, 'Klinke 1', 'hall', [[0.25, 1.75, 14.4], [0.18, 1.72, 14.3]], [[-1.35, 1.1, 12.7], [-1.35, 1.1, 12.7]], 44, { shake: 0.012, shakeDur: 0.6 }),
    S(37.60, 'Klinke 2: Rot', 'hall', [[0.15, 1.6, 12.5], [0.2, 1.58, 12.65]], [[1.45, 1.05, 14.35], [1.45, 1.05, 14.35]], 42),
    S(38.23, 'Er kommt um die Ecke', 'hall', [[0.6, 1.25, 8.2], [0.6, 1.2, 8.0]], [[-1.6, 1.4, 3.1], [-0.6, 1.3, 3.8]], 46),
    S(39.40, 'Räder schnell', 'hall', [[0.55, 0.3, 7.6], [0.55, 0.3, 10.6]], [[-0.35, 0.2, 5.6], [-0.35, 0.2, 8.6]], 50),
    S(40.55, 'Rohr platzt', 'hall', [[0.9, 1.2, 24.6], [0.85, 1.2, 24.3]], [[-1.5, 0.8, 22], [-1.5, 0.8, 22]], 44, { shake: 0.03, shakeDur: 0.35, shakeAt: 40.9 }),
    S(41.70, 'Mandelwasser flutet', 'hall', [[-0.55, 0.5, 23.9], [-0.5, 0.45, 23.7]], [[-1.4, 0.55, 22], [-1.4, 0.4, 22]], 46),
    S(42.60, 'Durch die Pfütze', 'hall', [[0.25, 0.7, 28.6], [0.25, 0.7, 28.9]], [[-0.2, 0.6, 22], [-0.2, 0.6, 22.5]], 46),
    S(43.48, 'Du schaust zurück', 'hall', [[0.3, 1.75, 27.9], [0.35, 1.75, 28.9]], [[0.15, 1.6, 25.6], [0.2, 1.6, 27.0]], 46),
    S(44.31, 'Page stoppt vor der Pfütze', 'hall', [[-1.1, 2.05, 28.4], [-1.05, 2.0, 28.1]], [[-0.3, 1.5, 19.5], [-0.3, 1.5, 19.5]], 38),
    S(45.50, 'Räder an der Wasserkante', 'hall', [[0.35, 0.32, 21.8], [0.33, 0.3, 21.7]], [[-0.35, 0.15, 20.1], [-0.35, 0.15, 20.1]], 40),
    S(46.40, 'Außen herum an der Wand', 'hall', [[-1.25, 1.05, 25.0], [-1.2, 1.05, 24.8]], [[0.9, 0.95, 20.6], [0.9, 0.95, 21.6]], 46),
    S(47.48, 'Blau fehlt', 'hall', [[-0.35, 1.5, 31.6], [-0.3, 1.5, 31.3]], [[0.2, 1.3, 27.5], [0.2, 1.3, 27.5]], 44),
    S(48.70, 'Anzug auf dem Wagen', 'hall', [[-0.1, 1.75, 26.8], [-0.05, 1.72, 26.6]], [[0.9, 0.9, 24.4], [0.85, 0.9, 25.0]], 40),
    S(50.01, 'Zimmer 507 offen', 'hall', [[-0.7, 1.65, 33.0], [-0.65, 1.62, 32.7]], [[1.5, 1.25, 30.0], [1.5, 1.25, 30.0]], 44),
    S(51.00, 'Zur Tür', 'hall', [[-1.25, 1.6, 32.4], [-1.2, 1.6, 32.3]], [[1.1, 1.2, 29.6], [1.1, 1.2, 29.6]], 46),
    S(51.55, 'Rein ins Zimmer', 'room', [[1.45, 1.6, 3.4], [1.35, 1.6, 3.2]], [[0, 1.2, 0], [0, 1.2, 0]], 50),
    S(52.40, 'Tür zu, abschließen', 'room', [[1.0, 1.42, 0.5], [0.97, 1.4, 0.46]], [[0.38, 1.05, 0.1], [0.38, 1.05, 0.1]], 40, { shake: 0.02, shakeDur: 0.3 }),
    S(53.19, 'Stille: Zimmer weit', 'room', [[-1.7, 2.35, 4.7], [-1.65, 2.32, 4.6]], [[0.2, 1.0, 1.0], [0.2, 1.0, 1.0]], 50),
    S(53.64, 'Du lauschst an der Tür', 'room', [[-0.95, 1.62, 1.35], [-0.9, 1.6, 1.3]], [[0.15, 1.55, 0.35], [0.15, 1.55, 0.35]], 44),
    S(54.55, 'Lampe flackert rot', 'room', [[0.15, 1.25, 4.15], [0.2, 1.22, 4.25]], [[0.65, 1.0, 4.95], [0.65, 1.0, 4.95]], 40),
    S(55.47, 'Es klopft', 'room', [[-0.45, 1.55, 1.8], [-0.4, 1.52, 1.65]], [[0.15, 1.35, 0], [0.15, 1.35, 0]], 52),
    S(56.63, 'Draußen: der Page', 'hall', [[-1.1, 1.5, 27.2], [-1.05, 1.5, 27.45]], [[1.2, 1.9, 29.9], [1.2, 1.9, 29.9]], 44),
    S(57.74, 'Rot dreht den Kopf', 'room', [[-0.35, 1.7, 1.6], [-0.38, 1.7, 1.55]], [[-0.8, 1.6, 2.6], [-0.8, 1.6, 2.6]], 36),
    S(58.26, 'Schatten unterm Türspalt', 'room', [[-0.1, 0.07, 0.95], [-0.1, 0.065, 0.8]], [[0, 0.03, 0], [0, 0.03, 0]], 40),
    S(59.30, 'Du starrst', 'room', [[-0.6, 1.62, 0.3], [-0.62, 1.62, 0.34]], [[-1.0, 1.58, 1.2], [-1.0, 1.58, 1.2]], 44),
    S(60.47, 'Rot geht zur Tür', 'room', [[-1.3, 1.65, 3.7], [-1.25, 1.62, 3.5]], [[0.0, 1.3, 1.0], [0.1, 1.25, 0.6]], 46),
    S(61.60, 'Hand zur Klinke', 'room', [[1.05, 1.38, 0.8], [1.0, 1.35, 0.72]], [[0.38, 1.05, 0.12], [0.38, 1.04, 0.12]], 40),
    S(62.84, 'Machst du auf?', 'room', [[1.05, 1.8, 2.6], [0.98, 1.75, 2.35]], [[0.3, 1.15, 0.2], [0.3, 1.12, 0.2]], 44, { long: true }),
  ];
  SH.forEach((s, i) => s.t1 = i < SH.length - 1 ? SH[i + 1].t0 : DUR);
  const SHOTS = SH;

  // ---------- Licht pro Shot ----------
  const lampsOf = { hall: hall.lamps, room: room.lamps };
  const v = new THREE.Vector3();
  function lights(s, t, k) {
    const off = s.loc === 'room' ? R0 : H0; const lamps = lampsOf[s.loc];
    const tgt = new THREE.Vector3(s.l[0][0], s.l[0][1], s.l[0][2]);
    const sorted = lamps.map(p => [p, v.set(...p).distanceTo(tgt)]).sort((a, b) => a[1] - b[1]);
    const col = warm.clone().lerp(red, 1 - k);
    pool.forEach((l, i) => { const e = sorted[i]; if (!e) { l.intensity = 0; return; } l.position.set(e[0][0] + off[0], e[0][1] + off[1], e[0][2] + off[2]); l.color.copy(col); l.intensity = (s.loc === 'room' ? 4.5 : 7) * (0.8 + 0.2 * k); l.distance = s.loc === 'room' ? 6 : 9; });
    // Key-Spot: über/neben der Kamera auf das Ziel
    key.position.set(camera.position.x + 0.6, camera.position.y + 1.2, camera.position.z + 0.3); key.target.position.copy(tgt).add(new THREE.Vector3(...off));
    const kd = camera.position.distanceTo(key.target.position); key.color.copy(col); key.intensity = 9 * (0.75 + 0.25 * k) * Math.min(1, Math.pow(kd / 3.2, 2)) + 1.2; key.angle = 0.7;
    hemi.color.copy(col); hemi.intensity = 0.25 * (0.4 + 0.6 * k);
  }

  // ---------- Frame anwenden ----------
  function apply(t) {
    const s = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    const k = applyMusic(t);
    // Fahrstuhltüren
    let d = 0; if (t > 0.15) d = ease((t - 0.15) / 0.7) * 0.4 + (t < 1.1 ? Math.sin(t * 40) * 0.01 : 0);
    if (t > 3.0 && t < 4.4) d += Math.sin((t - 3) * 30) * 0.02 * (1 - (t - 3) / 1.4);
    hall.elevatorDoors.forEach((m, i) => { const sd = i ? 1 : -1; m.position.x = sd * (0.36 + 0.72 * d); });
    // Grammophon
    hall.gram.disc.rotation.y = t * (k > 0.5 ? 8 : 0) + (t > 35.6 ? 35.6 * 8 : 0);
    hall.gram.tone.rotation.z = t > 35.5 ? Math.min(0.35, (t - 35.5) * 2) : 0;
    // Rohrbruch
    const B = hall.burst, bt = t - 40.9;
    B.spray.visible = bt > 0; B.pipe.visible = true; B.group.children[0].visible = bt > 0; B.shards.forEach(x => x.visible = bt > 0);
    B.spray.scale.setScalar(bt > 0 ? (0.9 + 0.12 * Math.sin(t * 37)) * Math.min(1, bt * 6) : 0.001);
    const pk2 = bt > 0 ? ease(bt / 1.6) : 0; B.puddle.visible = B.wetCarpet.visible = pk2 > 0.01; B.puddle.scale.set(1.25 * pk2 + 0.01, 1.9 * pk2 + 0.01, 1); B.wetCarpet.scale.set(1.4 * pk2 + 0.01, 2.2 * pk2 + 0.01, 1);
    B.puddle.material.normalMap.offset.set(t * 0.05, t * 0.03);
    // Türen 507 (Flur) und Zimmer
    hall.doors[507].userData.hinge.rotation.y = t < 50.9 ? 0.12 : (t < 51.6 ? -lerp(0.12, 1.2, ease((t - 50.9) / 0.5)) : 0);
    hall.doors[507].userData.hinge.rotation.y = -Math.abs(hall.doors[507].userData.hinge.rotation.y);
    const rd = room.door.userData.hinge; let ro = t < 51.55 ? 0 : t < 52.4 ? 1.1 : t < 52.6 ? lerp(1.1, 0, ease((t - 52.4) / 0.2)) : 0;
    const knock = [55.55, 55.8, 56.05].reduce((a, kt) => a + Math.max(0, 1 - Math.abs(t - kt) * 18), 0);
    rd.rotation.y = -ro * 1.0 + knock * 0.006;
    // Figuren
    const inRoom = t >= 51.55 && s.loc === 'room';
    for (const name of ['du', 'blau', 'rot', 'gruen']) {
      const ex = crew[name];
      if (inRoom && trRoom[name]) { ex.visible = true; placeActor(ex, trRoom[name], (rpk[name] || pk[name]), t, R0); }
      else { ex.visible = !(name === 'blau' && t > 40.5) && !(t >= 51.55 && s.loc === 'hall'); placeActor(ex, tr[name], pk[name], t, H0); }
    }
    if (inRoom) crew.blau.visible = false;
    // Page + Wagen
    const ps = placeActor(page, tr.page, pk.page, t, H0, true);
    page.visible = t > 15.0 && !(t > 30.4 && t < 38.0);
    const hd = page.rotation.y; const ahead = t > 55.3 ? -1.4 : 1.15; cart.position.set(page.position.x + Math.sin(hd) * ahead, 0, page.position.z + Math.cos(hd) * ahead); cart.rotation.y = hd;
    if (t > 55.3) { cart.position.set(H0[0] + 0.4, 0, H0[2] + 31.6); cart.rotation.y = PI; }
    cart.visible = page.visible;
    suit.visible = t > 41.0;
    // Schatten unterm Türspalt (Zimmerseite)
    feet.visible = t > 55.2; gapLight.visible = true; gapLight.material.color.setRGB(1.7, 0.28 + 0.9 * k, 0.15 + 0.4 * k);
    // Kamera + Licht
    const off = s.loc === 'room' ? R0 : H0;
    const sh = s.shakeAt ? { ...s, t0: s.shakeAt } : s;
    camShot(camera, { ...s, shake: (s.shake && t >= (s.shakeAt || s.t0)) ? s.shake : 0, t0: s.t0 }, t, off);
    lights(s, t, k);
    // Zimmerlampe flackert ab 54.5
    if (s.loc === 'room' && t > 54.5 && t < 55.4) pool[0].intensity *= [1, 0.2, 0.7, 0.1, 1, 0.4][Math.floor(t * 14) % 6];
    // Nebel dichter im Flur weit
    scene.fog.density = s.loc === 'room' ? 0.02 : 0.035;
  }
  const chk = checkShots(SHOTS, DUR); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
