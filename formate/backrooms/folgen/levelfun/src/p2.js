// PART 2 – Funkgerät-Geschenk, „Nächste Runde: Fangen“, Bällebad, Rot opfert sich, zwei Türen, graue Tür, Fahrstuhl.
import * as THREE from 'three';
import { makeTrack as T, makePoseKeys as PK, placeActor, camShot, checkShots, shotLights, ease, lerp } from './stage.js';
import { confettiMesh, COLS } from './world.js';

export const DUR = 73.2;
const PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _w = new THREE.Vector3(), _q = new THREE.Quaternion();

export function build(ctx) {
  const { scene, camera, L, OFF, crew, pgs, giftHat, blueBalloon, balloonIn, radio, redBalloon, pool, setDoors } = ctx;
  const party = L.party.userData, rooms = L.rooms.userData, gift = rooms.gift.userData, pit = L.pit.userData;
  const A = OFF.party, B = OFF.rooms, C = OFF.pit;
  const OF = { party: A, rooms: B, pit: C };
  const local = (v, l) => { const o = OF[l]; return [v.x - o[0], v.y - o[1], v.z - o[2]]; };
  const boneW = (obj, name) => obj.userData.bones[name].getWorldPosition(new THREE.Vector3());

  // Konfetti-Spur in B2 (für die Rückblende, voll ausgelegt)
  const trailPath = [[0.1, 13.9], [0.8, 12.8], [2.2, 11.6], [2.6, 10.0], [1.6, 8.6], [0.2, 7.4]];
  const curve = new THREE.CatmullRomCurve3(trailPath.map(([x, z]) => V(x, 0, z)));
  { const trail = confettiMesh(900, r => { const u = r(); const p = curve.getPoint(u); const tg = curve.getTangent(u); const sd = (r() - 0.5) * 0.6; return [p.x + tg.z * sd, 0.005, p.z - tg.x * sd]; }, 333); trail.frustumCulled = false; L.rooms.add(trail); }
  // Party hinter der linken Tür: Licht + Partygoers
  pit.glow.position.z = pit.D + 1.6; pit.glow.scale.set(3, 1.3, 1);
  const partyLight = new THREE.PointLight(0xff5aa0, 0, 5, 2); partyLight.position.set(-1.7 + C[0], 1.6, pit.D + 1.0 + C[2]); scene.add(partyLight);
  // Buntstift-Schrift: erst ab τ 14.2 sichtbar
  const cray = rooms.cray;

  // ---------- Spuren ----------
  const trB = {
    du: T([[0, 2.35, 19.85, { ry: PI, y: -0.3 }], [9.3, 2.35, 19.85, { ry: PI, y: -0.3 }], [9.8, 2.35, 19.75, { ry: PI, y: -0.05 }], [11.7, 2.35, 19.75, { ry: PI, y: -0.05 }], [12.2, 2.35, 19.85, { ry: PI, y: -0.3 }], [13.6, 2.35, 19.85, { ry: PI, y: -0.3 }], [14.2, 2.35, 19.85, { ry: PI, y: -0.05 }], [14.6, 2.35, 19.85, { ry: PI / 2 + 0.6, y: -0.05 }], [18.4, 2.35, 19.85, { ry: PI / 2 + 0.6, y: -0.05 }], [18.7, 2.0, 19.2, { y: 0.5 }], [18.95, 1.5, 18.6, { y: 0.0 }], [19.1, 1.2, 18.4]]),
    rot: T([[0, 3.15, 19.95, { ry: PI, y: -0.3 }], [2.9, 3.15, 19.95, { ry: PI, y: -0.3 }], [3.6, 3.0, 19.55, { ry: PI - 0.3, y: 0.0 }], [5.8, 3.0, 19.45, { ry: PI - 0.3, y: 0.05 }], [6.4, 3.1, 19.85, { ry: PI, y: -0.3 }], [13.6, 3.1, 19.85, { ry: PI, y: -0.3 }], [14.2, 3.1, 19.85, { ry: PI, y: -0.05 }], [14.6, 3.1, 19.85, { ry: PI / 2 + 0.5, y: -0.05 }], [18.3, 3.1, 19.85, { ry: PI / 2 + 0.5, y: -0.05 }], [18.6, 2.9, 19.1, { y: 0.5 }], [18.9, 2.4, 18.5, { y: 0 }], [19.1, 2.0, 18.2]]),
  };
  // Bällebad-Raum: Bad z 4.0..9.6, Oberkante 0.42; Sinkstelle (-0.4, 6.8)
  const trC = {
    du: T([[19.0, 0.2, 0.6, { ry: 0 }], [20.4, -0.1, 3.0, { lin: 1 }], [21.2, -0.3, 4.3, { y: 0.1 }], [22.2, -0.4, 6.0, { y: -0.35 }], [23.2, -0.4, 6.8, { y: -0.8, ry: 0 }], [24.9, -0.4, 6.8, { y: -0.95, ry: PI }], [26.4, -0.4, 6.8, { y: -0.97, ry: PI }], [35.4, -0.4, 6.85, { y: -1.0, ry: PI }], [36.6, -0.35, 7.6, { y: -0.9 }], [38.0, -0.25, 8.9, { y: -0.35 }], [38.7, -0.2, 9.75, { y: 0.0 }], [43.7, -0.2, 9.85, { y: 0.0, ry: PI }], [44.6, -0.1, 10.6, { ry: 0 }], [52.2, -0.1, 10.6, { ry: 0 }], [53.4, -0.1, 10.6, { ry: -0.35 }], [56.9, -0.1, 10.6, { ry: -0.35 }], [57.5, -0.1, 10.6, { ry: PI - 0.4 }], [58.9, -0.1, 10.6, { ry: 0 }], [65.0, -0.1, 10.6, { ry: 0 }], [66.0, 1.2, 14.6, { lin: 1 }], [66.4, 1.6, 15.6, { lin: 1 }], [67.2, 1.7, 17.4, { lin: 1 }], [68.1, 1.7, 19.9], [68.7, 1.7, 20.35, { ry: PI }], [73.2, 1.7, 20.35, { ry: PI }]]),
    rot: T([[19.0, -0.5, 0.3, { ry: 0 }], [20.4, 0.7, 3.0, { lin: 1 }], [21.2, 0.8, 4.4, { y: 0.1 }], [22.3, 0.6, 6.4, { y: -0.45 }], [35.2, 0.6, 6.6, { y: -0.5 }], [36.2, 0.0, 7.0, { y: -0.6, ry: -0.3 }], [38.4, 0.1, 8.4, { y: -0.8, ry: 0 }], [40.2, 0.15, 8.35, { y: -1.2, ry: PI }], [41.1, 0.15, 8.35, { y: -2.5, ry: PI }]]),
  };
  const trPGB = { 0: T([[0, 2.6, 18.45, { ry: -0.12 }], [12.8, 2.6, 18.45, { ry: -0.12 }], [13.3, 2.4, 17.6, { ry: PI }], [15.4, 0.3, 14.6, { ry: PI }], [16.5, 0.1, 14.3, { ry: 0 }], [73, 0.1, 14.3, { ry: 0 }]], { stride: 1.5 }),
    1: T([[0, -0.6, 13.2, { ry: 0.15 }], [73, -0.6, 13.2, { ry: 0.15 }]]), 2: T([[0, 0.8, 13.4, { ry: -0.2 }], [73, 0.8, 13.4, { ry: -0.2 }]]) };
  const trPGC = {
    3: T([[19.0, -2.6, 2.4, { ry: PI / 2 }], [24.6, -2.6, 2.4, { ry: PI / 2 }], [26.4, -0.4, 3.55, { lin: 1 }], [26.7, -0.4, 3.55, { ry: 0 }], [43.5, -0.4, 3.55, { ry: 0 }], [73, -0.4, 3.55, { ry: 0 }]], { stride: 1.5 }),
    4: T([[0, -1.9, 17.3, { ry: 0.2 }], [73, -1.9, 17.3, { ry: 0.2 }]]), 1: T([[0, -1.3, 17.7, { ry: -0.3 }], [73, -1.3, 17.7, { ry: -0.3 }]]),
    5: T([[0, 3.6, 2.0, { ry: 0 }], [57.0, 3.6, 2.0, { ry: 0 }], [58.4, 1.6, 9.0, { lin: 1 }], [58.9, 0.6, 9.35, { ry: -0.15 }], [73, 0.6, 9.35, { ry: -0.15 }]], { stride: 1.7 }),
  };
  // ---------- Posen ----------
  const pk = {
    du: PK([[0, { crouch: 1, lookPitch: -0.6, lean: -0.2 }], [5.6, { crouch: 1, reachR: 0, lookPitch: -0.6 }], [5.9, { crouch: 1, reachR: 0.8, lookYaw: -0.4 }], [6.6, { crouch: 1, reachR: 0.6, lookYaw: -0.2 }], [9.0, { crouch: 1, reachR: 0.3, lookPitch: -0.6, lookYaw: 0 }], [9.6, { crouch: 0.45, reachR: 1.5, lookPitch: -0.7, lean: -0.15 }], [11.5, { crouch: 0.45, reachR: 1.5, lookPitch: -0.7 }], [11.9, { crouch: 1, reachR: 0.2, lookPitch: -0.6 }], [13.3, { crouch: 1, lean: 0.0, breathe: 1 }], [13.6, { crouch: 1, lean: 0.25, lookPitch: 0.3 }], [14.2, { crouch: 0.2, lean: 0, lookPitch: 0 }], [14.7, { crouch: 0.2, lookYaw: 0.3 }], [17.0, { crouch: 0.2, lookYaw: 0.3, flinch: 0 }], [17.3, { flinch: 0.6, crouch: 0.2, lookYaw: -0.5 }], [18.4, { crouch: 0.2, flinch: 0.2 }], [18.7, { crouch: 0 }],
      [21.2, { armsUp: 0 }], [22.2, { armsUp: 0.4 }], [23.0, { armsUp: 0.9, flinch: 0.5, lookPitch: -0.3 }], [26.4, { armsUp: 0.6, flinch: 0.3, lookPitch: -0.5 }], [31.8, { lookPitch: -0.5 }], [32.0, { lookPitch: -0.25 }], [32.3, { lookPitch: -0.5 }], [35.3, { armsUp: 0.6, lookPitch: -0.5 }], [36.5, { armsUp: 1.2, reachR: 0.6, lookPitch: -0.2 }], [38.6, { armsUp: 0.4, reachR: 0, crouch: 0.6 }], [39.0, { crouch: 0.6, lookYaw: PI * 0.6 }], [43.6, { crouch: 0.6, lookYaw: PI * 0.6 }], [44.3, { crouch: 0, lookYaw: 0 }],
      [52.4, { lookYaw: 0 }], [53.4, { lookYaw: -0.6 }], [56.8, { lookYaw: -0.3 }], [57.2, { flinch: 0, lookYaw: 0 }], [57.6, { flinch: 0.6 }], [58.9, { flinch: 0.2 }], [65.0, { flinch: 0, reachR: 0 }], [65.4, { reachR: 0.7 }], [65.8, { reachR: 0 }], [68.6, { lookPitch: 0 }], [69.0, { lookPitch: -0.15 }]]),
    rot: PK([[0, { crouch: 1, lookPitch: -0.5 }], [2.9, { crouch: 1, lookPitch: -0.5 }], [3.6, { crouch: 0.3, lookPitch: -0.3, reachL: 0.8, lean: 0.2 }], [5.8, { crouch: 0.3, reachL: 0.9, lean: 0.25 }], [6.4, { crouch: 1, reachL: 0, lean: 0 }], [13.6, { crouch: 1 }], [14.2, { crouch: 0.2 }], [17.3, { flinch: 0.5, crouch: 0.2 }], [18.3, { crouch: 0.2 }], [18.6, { crouch: 0 }],
      [22.3, { armsUp: 0.4 }], [35.2, { armsUp: 0.4, reachR: 0, reachL: 0 }], [36.2, { reachR: 1.2, reachL: 1.2, lean: 0.4 }], [38.4, { reachR: 1.5, reachL: 1.4, lean: 0.5, armsUp: 0.6 }], [39.0, { reachR: 0.3, reachL: 0.3, armsUp: 1.4, lookPitch: -0.4 }], [40.2, { armsUp: 1.7, reachR: 0.6 }]]),
    pg0: PK([[0, { bow: 0.45, headPitch: 0.9, tilt: 0.8 }], [9.4, { bow: 0.45, headPitch: 0.9, tilt: 0.8, reachR: 0 }], [10.6, { bow: 0.45, reachR: 1.3, headPitch: 0.6, tilt: 0.5 }], [11.6, { bow: 0.4, reachR: 1.3, tilt: 0.2 }], [11.85, { bow: 0, reachR: 0.3, horn: 1, headPitch: -0.2, tilt: 0.3 }], [12.4, { bow: 0, reachR: 0.2, horn: 1, headPitch: 0, tilt: 0.5 }], [13.0, { horn: 0, bow: 0, tilt: 0.3 }], [16.8, { horn: 0, tilt: 0.3 }], [17.0, { horn: 1, headPitch: -0.3, tilt: 0 }], [18.5, { horn: 1, headPitch: -0.2 }]]),
    pgDoor: PK([[0, { tilt: 0.4 }], [16.8, { horn: 0, tilt: 0.4 }], [17.0, { horn: 1, headPitch: -0.3, tilt: 0.1 }], [18.6, { horn: 1 }]]),
    pg3: PK([[19, { tilt: 0.3 }], [26.6, { bow: 0, reachR: 0, tilt: 0.3 }], [28.2, { bow: 1.1, reachR: 1.25, headPitch: 0.6, tilt: 0.3 }], [32.4, { bow: 1.1, reachR: 1.25, headPitch: 0.6, tilt: 0.3 }], [33.2, { tilt: 0.85, bow: 1.1, reachR: 1.25, headPitch: 0.6 }], [40.6, { tilt: 0.85, bow: 1.1, reachR: 1.25, headPitch: 0.6 }], [41.6, { tilt: 0.5, bow: 0.4, reachR: 0.4, headPitch: 0.2 }], [44.9, { horn: 0 }], [45.1, { horn: 1, headPitch: -0.2 }], [46.2, { horn: 0, headPitch: 0 }]]),
    pgBehind: PK([[0, { tilt: 0.2 }], [57.0, { horn: 0 }], [57.1, { horn: 1, headPitch: -0.25 }], [58.2, { horn: 1 }], [58.6, { horn: 0, tilt: 0.7, bow: 0.25 }], [73, { tilt: 0.8, bow: 0.3 }]]),
  };

  // ---------- Shots ----------
  const S = (t0, name, l, p, look, fov = 45, o = {}) => ({ t0, name, loc: l, p, l: look, fov, ...o });
  const F = (t0, name, l, fn, o = {}) => ({ t0, name, loc: l, fn, fov: 40, ...o });
  const pgHeadCam = (i, l, dy, dz, dx = 0.05, fov = 40) => (k) => { const h = local(boneW(pgs[i], 'Head'), l); return { p: [h[0] + dx, h[1] + dy, h[2] + dz], l: [h[0], h[1] - 0.02, h[2] + 0.12] }; };
  const duHead = (l) => local(boneW(crew.du, 'head'), l);
  const notePos = () => { const n = crew.suit.userData.note; n.updateWorldMatrix(true, false); return local(n.getWorldPosition(new THREE.Vector3()), 'party'); };
  const SH = [
    F(0.00, 'Recap: Grinsen über dem Rand', 'rooms', (k) => { const h = local(boneW(pgs[0], 'Head'), 'rooms'); return { p: [h[0] + 0.12, h[1] - 0.2 - 0.04 * k, h[2] + 0.85 + 0.1 * k], l: [h[0], h[1] - 0.02, h[2] + 0.05] }; }, { fov: 44, inside: true }),
    S(0.77, 'Gefunden: weit von außen', 'rooms', [[0.6, 2.6, 16.4], [0.7, 2.55, 16.6]], [[2.7, 1.1, 19.4], [2.7, 1.1, 19.4]], 46),
    S(1.80, 'Er ragt über dem Geschenk', 'rooms', [[2.95, 2.55, 20.3], [2.95, 2.5, 20.2]], [[2.6, 1.75, 18.5], [2.6, 1.8, 18.5]], 50),
    S(2.83, 'Rot will raus', 'rooms', [[1.9, 1.75, 18.9], [1.95, 1.72, 18.95]], [[3.1, 1.1, 19.7], [3.1, 1.2, 19.6]], 46),
    F(4.00, 'Rot richtet sich auf', 'rooms', (k) => { const h = local(boneW(crew.rot, 'head'), 'rooms'); return { p: [h[0] - 0.6, h[1] + 0.35, h[2] - 0.7], l: [h[0], h[1] + 0.05, h[2]] }; }, { fov: 44, inside: true }),
    S(4.90, 'Rot – Hand am Rand', 'rooms', [[3.95, 1.75, 18.4], [3.9, 1.73, 18.5]], [[3.0, 1.3, 19.5], [3.0, 1.3, 19.5]], 46),
    S(5.80, 'Du hältst ihn fest', 'rooms', [[2.75, 2.35, 18.6], [2.75, 2.3, 18.7]], [[2.75, 0.9, 19.8], [2.75, 0.9, 19.8]], 52, { inside: true }),
    F(6.56, 'Erinnerst du dich? – Visier', 'rooms', (k) => { const h = duHead('rooms'); return { p: [2.05, 1.25, 19.0 + 0.03 * k], l: [h[0], h[1] + 0.14, h[2]] }; }, { fov: 50, inside: true }),
    F(7.29, 'Rückblende: Zettel', 'party', (k) => { const n = notePos(); return { p: [n[0] - 0.15, n[1] + 0.05, n[2] - 1.05 + 0.04 * k], l: [n[0], n[1], n[2]] }; }, { fov: 34, flash: true }),
    F(8.25, 'Rückblende: Zettel nah', 'party', (k) => { const n = notePos(); return { p: [n[0] + 0.2, n[1] + 0.1, n[2] - 0.95 + 0.04 * k], l: [n[0], n[1], n[2]] }; }, { fov: 34, flash: true }),
    F(9.23, 'Funkgerät hinhalten', 'rooms', (k) => { const h = duHead('rooms'); const g = local(boneW(pgs[0], 'Head'), 'rooms'); return { p: [h[0] - 0.3, h[1] - 0.05, h[2] + 0.3], l: [g[0], g[1] - 0.1, g[2]] }; }, { fov: 56, inside: true }),
    F(10.51, 'Und lächelst', 'rooms', (k) => { const h = duHead('rooms'); return { p: [h[0] + 0.25, h[1] + 0.75, h[2] - 0.45], l: [h[0], h[1] + 0.15, h[2]] }; }, { fov: 44, inside: true }),
    F(11.19, 'Er nimmt es', 'rooms', (k) => { const r = local(boneW(pgs[0], 'R_Hand'), 'rooms'); return { p: [1.4, 1.6, 17.6], l: [r[0], r[1], r[2]] }; }, { fov: 42 }),
    F(11.88, 'Trötet', 'rooms', (k) => { const h = local(boneW(pgs[0], 'Head'), 'rooms'); return { p: [3.85, 1.95, 19.2], l: [h[0], h[1] + 0.05, h[2]] }; }, { fov: 42 }),
    S(12.39, 'Danke. Er geht.', 'rooms', [[3.8, 2.3, 17.8], [3.75, 2.28, 17.6]], [[0.8, 1.5, 15.2], [0.4, 1.5, 14.8]], 48),
    F(13.29, 'Ihr atmet aus', 'rooms', (k) => { const h = duHead('rooms'); return { p: [3.45, 1.35, 18.98], l: [h[0] + 0.3, h[1] + 0.05, h[2]] }; }, { fov: 60, inside: true }),
    S(14.14, 'Buntstift an der Wand', 'rooms', [[2.2, 1.65, 18.8], [1.95, 1.66, 18.55]], [[-4.0, 1.75, 17.3], [-4.0, 1.75, 17.3]], 46),
    S(15.00, 'Schrift erscheint', 'rooms', [[0.5, 1.75, 17.5], [0.35, 1.75, 17.45]], [[-4.0, 1.75, 17.3], [-4.0, 1.75, 17.3]], 55),
    S(15.72, 'Nächste Runde:', 'rooms', [[-0.6, 1.65, 14.9], [-0.7, 1.65, 15.0]], [[-4.0, 1.75, 17.3], [-4.0, 1.75, 17.3]], 52),
    S(16.44, 'Fangen.', 'rooms', [[-0.3, 1.25, 19.4], [-0.4, 1.25, 19.3]], [[-4.0, 1.7, 17.3], [-4.0, 1.7, 17.3]], 54),
    S(16.88, 'Alle tröten (Durchgang)', 'rooms', [[1.4, 1.35, 18.2], [1.3, 1.35, 18.0]], [[0.0, 1.8, 14.0], [0.0, 1.8, 14.0]], 46),
    F(17.70, 'Tröte nah', 'rooms', pgHeadCam(1, 'rooms', -0.1, 0.8, 0.25), { fov: 38 }),
    S(18.48, 'Ihr rennt (raus aus dem Geschenk)', 'rooms', [[0.4, 0.55, 17.2], [0.5, 0.55, 17.4]], [[2.2, 0.7, 19.0], [1.6, 0.7, 18.4]], 54),
    S(19.02, 'Bällebad-Raum: rein', 'pit', [[0.0, 2.6, 11.5], [0.0, 2.5, 11.0]], [[0.0, 0.8, 1.5], [0.0, 0.8, 2.5]], 50),
    S(20.20, 'Bällebad quer durch den Raum', 'pit', [[-4.4, 2.4, 3.2], [-4.2, 2.35, 3.6]], [[2.0, 0.2, 7.0], [2.0, 0.2, 7.2]], 54),
    S(21.32, 'Der einzige Weg', 'pit', [[0.2, 1.4, 1.3], [0.2, 1.42, 1.8]], [[0.0, 0.9, 8.0], [0.0, 0.9, 8.0]], 50),
    S(22.21, 'kein Boden mehr', 'pit', [[1.6, 0.9, 5.0], [1.55, 0.85, 5.2]], [[-0.4, 0.6, 6.6], [-0.4, 0.4, 6.7]], 46),
    S(23.20, 'Du sinkst (von oben)', 'pit', [[-0.4, 3.0, 7.6], [-0.4, 2.8, 7.4]], [[-0.4, 0.3, 6.8], [-0.4, 0.1, 6.8]], 44),
    F(24.05, 'Du sinkst – Visier', 'pit', (k) => { const h = duHead('pit'); return { p: [h[0] + 0.3, h[1] + 0.4 - 0.05 * k, h[2] - 0.95], l: [h[0], h[1] + 0.15, h[2]] }; }, { fov: 44 }),
    F(24.83, 'Bälle schließen sich', 'pit', (k) => { const h = duHead('pit'); return { p: [h[0] + 0.15, h[1] + 0.75 - 0.05 * k, h[2] - 0.6], l: [h[0], h[1] + 0.1, h[2]] }; }, { fov: 50 }),
    S(25.70, 'Bälle über dir (Aufsicht)', 'pit', [[-0.4, 2.3, 6.1], [-0.4, 2.1, 6.2]], [[-0.4, 0.3, 6.8], [-0.4, 0.3, 6.8]], 48),
    S(26.51, 'Am Rand: Partygoer', 'pit', [[-2.6, 1.0, 6.2], [-2.5, 0.95, 6.0]], [[-0.4, 1.3, 4.0], [-0.4, 1.2, 4.2]], 46),
    S(27.70, 'beugt sich herunter', 'pit', [[0.9, 0.8, 4.9], [0.85, 0.75, 5.0]], [[-0.4, 1.3, 4.3], [-0.4, 1.1, 4.6]], 46),
    F(28.90, 'grinst und greift – POV', 'pit', (k) => { const h = duHead('pit'); return { p: [h[0], h[1] + 0.22, h[2] - 0.2], l: [h[0] + 0.05, h[1] + 1.4, h[2] - 1.9] }; }, { fov: 58 }),
    F(30.03, 'Lächle zurück', 'pit', (k) => { const h = duHead('pit'); return { p: [h[0] + 0.2, h[1] + 0.3, h[2] - 0.9], l: [h[0], h[1] + 0.15, h[2]] }; }, { fov: 42 }),
    F(30.77, 'Während du versinkst', 'pit', (k) => { const h = duHead('pit'); return { p: [h[0] - 0.7, h[1] + 0.35, h[2] + 0.7], l: [h[0], h[1] + 0.15, h[2]] }; }, { fov: 44 }),
    F(31.79, 'Du lächelst', 'pit', (k) => { const h = duHead('pit'); return { p: [h[0] + 0.2, h[1] + 0.28, h[2] - 0.85], l: [h[0], h[1] + 0.15, h[2]] }; }, { fov: 38 }),
    F(32.46, 'Kopf schief', 'pit', pgHeadCam(3, 'pit', -0.35, 0.65, 0.1), { fov: 40 }),
    S(33.74, 'Hand bleibt in der Luft', 'pit', [[0.8, 0.75, 6.2], [0.78, 0.74, 6.1]], [[-0.4, 0.9, 5.0], [-0.4, 0.9, 5.0]], 40),
    S(34.50, 'Hand – über dir', 'pit', [[-1.8, 1.4, 6.9], [-1.75, 1.38, 6.8]], [[-0.35, 0.8, 5.3], [-0.35, 0.8, 5.3]], 44),
    S(35.26, 'Rot packt dich', 'pit', [[2.2, 1.2, 6.4], [2.1, 1.15, 6.6]], [[0.0, 0.4, 7.2], [0.0, 0.4, 7.6]], 48),
    S(36.50, 'stemmt dich hoch', 'pit', [[-1.8, 0.8, 9.9], [-1.7, 0.85, 9.8]], [[-0.2, 0.6, 8.0], [-0.2, 0.7, 8.6]], 50),
    S(37.60, 'an den anderen Rand', 'pit', [[1.2, 1.7, 11.4], [1.1, 1.65, 11.2]], [[-0.2, 0.4, 9.0], [-0.2, 0.4, 9.2]], 46),
    S(38.76, 'Unter ihm geben die Bälle nach', 'pit', [[-1.6, 1.0, 10.4], [-1.55, 0.95, 10.3]], [[0.15, 0.5, 8.35], [0.15, 0.3, 8.35]], 44),
    F(39.60, 'Rot sinkt', 'pit', (k) => { const h = local(boneW(crew.rot, 'head'), 'pit'); return { p: [h[0] - 0.3, 0.9, h[2] + 0.95], l: [h[0], Math.max(0.3, h[1] + 0.1), h[2]] }; }, { fov: 42 }),
    S(40.21, 'Lauf!', 'pit', [[-0.25, 1.55, 10.6], [-0.25, 1.5, 10.5]], [[0.15, 0.6, 8.35], [0.15, 0.5, 8.35]], 50),
    S(40.66, 'Dann ist er weg', 'pit', [[0.2, 3.0, 9.7], [0.2, 2.9, 9.6]], [[0.15, 0.3, 8.35], [0.15, 0.3, 8.36]], 46),
    S(41.42, 'roter Ballon steigt', 'pit', [[1.4, 0.7, 10.2], [1.35, 0.8, 10.1]], [[0.15, 1.0, 8.35], [0.15, 1.9, 8.35]], 48),
    S(42.60, 'Ballon an der Decke', 'pit', [[-1.6, 1.1, 10.8], [-1.55, 1.15, 10.7]], [[0.15, 2.4, 8.35], [0.15, 2.7, 8.35]], 46),
    S(43.78, 'Du kletterst raus', 'pit', [[1.0, 0.45, 11.4], [0.95, 0.5, 11.3]], [[-0.2, 0.7, 9.9], [-0.15, 1.0, 10.3]], 50),
    S(44.59, 'Stille', 'pit', [[4.4, 2.7, 15.4], [4.3, 2.68, 15.3]], [[-0.5, 0.6, 7.0], [-0.5, 0.6, 7.0]], 50),
    S(44.98, 'Tröte weit weg', 'pit', [[0.7, 1.7, 11.5], [0.7, 1.7, 11.3]], [[-0.4, 1.6, 3.5], [-0.4, 1.6, 3.5]], 32),
    S(46.18, 'Vor dir zwei Türen', 'pit', [[0.9, 2.1, 9.3], [0.85, 2.05, 9.6]], [[0.0, 1.3, 16.0], [0.0, 1.3, 16.0]], 50),
    S(47.27, 'Links: Ballons', 'pit', [[-0.2, 1.55, 13.0], [-0.4, 1.6, 13.4]], [[-1.7, 1.9, 16.0], [-1.7, 1.9, 16.0]], 46),
    S(48.20, 'und ein Schild', 'pit', [[-1.2, 2.0, 14.2], [-1.3, 2.05, 14.4]], [[-1.7, 2.5, 16.0], [-1.7, 2.55, 16.0]], 42),
    S(49.04, 'AUSGANG', 'pit', [[-1.6, 2.4, 15.05], [-1.65, 2.45, 15.15]], [[-1.7, 2.6, 16.0], [-1.7, 2.62, 16.0]], 34),
    S(49.64, 'Davor liegt Konfetti', 'pit', [[-0.6, 0.35, 14.0], [-0.7, 0.33, 14.2]], [[-1.7, 0.1, 15.4], [-1.7, 0.1, 15.4]], 46),
    S(50.77, 'Rechts: graue Tür', 'pit', [[0.6, 1.5, 13.6], [0.8, 1.5, 13.9]], [[1.7, 1.2, 16.0], [1.7, 1.2, 16.0]], 46),
    S(52.27, 'Blauer Ballon kommt', 'pit', [[1.2, 1.6, 9.0], [1.15, 1.62, 9.3]], [[-0.2, 1.7, 11.4], [-0.6, 1.8, 12.6]], 48),
    F(53.40, 'Ballon schwebt vorbei', 'pit', (k) => { const b = local(blueBalloon.getWorldPosition(new THREE.Vector3()), 'pit'); return { p: [0.6, 1.75, 10.2], l: [b[0], b[1], b[2]] }; }, { fov: 44 }),
    S(54.40, 'zur linken Tür', 'pit', [[0.3, 1.6, 12.0], [0.2, 1.6, 12.3]], [[-1.7, 1.6, 16.0], [-1.7, 1.6, 16.0]], 44),
    F(55.43, 'als würde er den Weg zeigen', 'pit', (k) => { const b = local(blueBalloon.getWorldPosition(new THREE.Vector3()), 'pit'); return { p: [b[0] + 0.9, b[1] - 0.2, b[2] - 1.3], l: [b[0] - 0.1, b[1] - 0.1, b[2] + 0.3] }; }, { fov: 44 }),
    S(56.20, 'Türspalt: Party dahinter', 'pit', [[-3.0, 1.45, 14.0], [-2.95, 1.45, 14.2]], [[-1.6, 1.5, 16.8], [-1.6, 1.5, 16.8]], 34),
    S(56.99, 'Hinter dir trötet es', 'pit', [[-0.1, 1.75, 12.2], [-0.1, 1.72, 12.0]], [[0.3, 1.5, 6.0], [0.3, 1.5, 6.0]], 44),
    S(58.30, 'Ganz nah', 'pit', [[-0.7, 1.75, 11.9], [-0.65, 1.75, 11.8]], [[0.6, 1.85, 9.35], [0.6, 1.85, 9.35]], 40),
    S(58.89, 'Welche Tür nimmst du?', 'pit', [[0.5, 2.3, 9.4], [0.45, 2.25, 9.7]], [[0.0, 1.25, 16.0], [0.0, 1.25, 16.0]], 52),
    F(59.86, 'Erinnerst du dich? – Visier', 'pit', (k) => { const h = duHead('pit'); return { p: [h[0] - 0.15, h[1] + 0.2, h[2] + 0.75], l: [h[0], h[1] + 0.15, h[2]] }; }, { fov: 40 }),
    S(60.61, 'Rückblende: Konfetti-Spur', 'rooms', [[2.0, 4.2, 9.6], [2.1, 4.0, 10.2]], [[1.5, 0, 10.4], [1.6, 0, 10.8]], 52, { flash: true }),
    S(61.90, 'Konfetti vor der linken Tür', 'pit', [[-1.0, 0.3, 13.6], [-1.1, 0.28, 13.9]], [[-1.7, 0.05, 15.6], [-1.7, 0.05, 15.6]], 44),
    S(63.20, 'Hinter dem Ausgang wartet die Party', 'pit', [[-3.3, 1.5, 13.2], [-3.2, 1.5, 13.5]], [[-1.6, 1.5, 17.0], [-1.6, 1.5, 17.0]], 36),
    S(64.10, 'Partygoers im Spalt', 'pit', [[-2.75, 1.75, 14.6], [-2.7, 1.75, 14.8]], [[-1.6, 1.8, 17.4], [-1.6, 1.8, 17.4]], 30),
    S(65.04, 'Du nimmst die graue Tür', 'pit', [[-0.6, 1.6, 12.0], [-0.4, 1.6, 12.6]], [[1.7, 1.2, 16.0], [1.7, 1.2, 16.0]], 46),
    S(66.27, 'Tür auf: Fahrstuhl', 'pit', [[1.75, 1.75, 14.6], [1.72, 1.72, 15.3]], [[1.7, 1.4, 19.2], [1.7, 1.4, 19.2]], 50),
    S(67.51, 'Anzeige rattert', 'pit', [[1.6, 1.9, 17.6], [1.62, 1.92, 17.8]], [[1.7, 2.75, 19.2], [1.7, 2.75, 19.2]], 42),
    S(68.40, 'Du im Fahrstuhl', 'pit', [[1.6, 1.6, 17.2], [1.62, 1.58, 17.45]], [[1.7, 1.4, 20.3], [1.7, 1.4, 20.3]], 44),
    S(69.60, 'Türen schließen (von außen)', 'pit', [[1.5, 1.5, 16.6], [1.55, 1.5, 16.8]], [[1.7, 1.4, 19.5], [1.7, 1.4, 19.5]], 48),
    S(71.00, 'Schreib es in die Kommentare', 'pit', [[1.75, 1.6, 16.4], [1.75, 1.65, 16.8]], [[1.7, 1.95, 19.3], [1.7, 2.0, 19.3]], 54, { long: true }),
  ];
  SH.forEach((s, i) => s.t1 = i < SH.length - 1 ? SH[i + 1].t0 : DUR);
  const SHOTS = SH;
  function attach(obj, owner, bone, off = [0, 0, 0]) { const b = owner.userData.bones[bone]; b.updateWorldMatrix(true, false); b.getWorldPosition(_w); b.getWorldQuaternion(_q); obj.position.copy(_w).add(new THREE.Vector3(...off).applyQuaternion(_q)); obj.quaternion.copy(_q); }

  function apply(t) {
    const s = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    const l = s.loc;
    // Sichtbarkeit zurücksetzen
    Object.values(crew).forEach(e => e.visible = false); pgs.forEach(p => p.visible = false);
    giftHat.visible = balloonIn.visible = false;
    // Fahrstuhl Party-Raum zu
    setDoors(party.el, 0);
    if (l === 'party') { // Rückblende Zettel
      crew.suit.visible = true; crew.suit.position.set(1.9 + A[0], 0.04, 5.48 + A[2]); crew.suit.rotation.y = PI; ctx.pose(crew.suit, { sit: 1, lean: 0.22, lookPitch: 0.45, lookYaw: 0.2, brace: 0.25, breathe: 0 }, 0);
    }
    if (l === 'rooms') {
      crew.du.visible = crew.rot.visible = !s.flash;
      if (!s.flash) { placeActor(crew.du, trB.du, pk.du, t, B); placeActor(crew.rot, trB.rot, pk.rot, t, B); }
      pgs[0].visible = !s.flash; if (!s.flash) placeActor(pgs[0], trPGB[0], pk.pg0, t, B, true);
      for (const i of [1, 2]) { pgs[i].visible = !s.flash && t > 16.5; if (pgs[i].visible) placeActor(pgs[i], trPGB[i], pk.pgDoor, t, B, true); }
      if (s.flash) { pgs[2].visible = true; placeActor(pgs[2], T([[0, 1.6, 8.6, { ry: PI + 0.6 }], [73, 1.6, 8.6, { ry: PI + 0.6 }]]), PK([[0, { tilt: -0.3 }]]), t, B, true); }
    }
    if (l === 'pit') {
      crew.du.visible = true; placeActor(crew.du, trC.du, pk.du, t, C);
      crew.rot.visible = t < 41.2; if (crew.rot.visible) placeActor(crew.rot, trC.rot, pk.rot, t, C);
      pgs[3].visible = true; placeActor(pgs[3], trPGC[3], pk.pg3, t, C, true);
      pgs[4].visible = pgs[1].visible = true; placeActor(pgs[4], trPGC[4], pk.pgDoor, t, C, true); placeActor(pgs[1], trPGC[1], pk.pgDoor, t, C, true);
      pgs[5].visible = t > 57.0; if (pgs[5].visible) placeActor(pgs[5], trPGC[5], pk.pgBehind, t, C, true);
    }
    // Geschenk: Deckel offen, Schleife offen
    gift.lidP.rotation.x = 1.95; gift.loops.forEach(lp => lp.scale.setScalar(0.25)); gift.tail.scale.z = 1.8; gift.tail.rotation.y = 0.6;
    // Buntstift-Schrift
    cray.visible = t > 14.0; cray.material.opacity = ease((t - 14.15) / 1.3);
    // Funkgerät
    radio.visible = l === 'rooms' && t > 9.2 && t < 16.0;
    if (radio.visible) { if (t < 11.6) attach(radio, crew.du, 'wristR', [0, 0.11 / 1, 0].map(v => v * crew.du.userData.bs)); else attach(radio, pgs[0], 'R_Hand', [0, 0.08 / 0.0094, 0]); }
    // Ballons
    blueBalloon.visible = l === 'pit' && t > 52.0;
    if (blueBalloon.visible) { const u = ease((t - 52.3) / 4.4); const bx = lerp(0.9, -1.85, u), bz = lerp(9.2, 16.25, u), by = 1.8 + Math.sin(t * 2) * 0.03 - (u > 0.85 ? (u - 0.85) * 1.2 : 0); blueBalloon.position.set(bx + C[0], by, bz + C[2]); blueBalloon.rotation.z = Math.sin(t * 1.6) * 0.12; blueBalloon.visible = t < 57.4 || (s.name.includes('Spalt') && t < 64.5); }
    redBalloon.visible = l === 'pit' && t > 41.4;
    if (redBalloon.visible) { const u = t - 41.4; redBalloon.position.set(0.15 + C[0] + Math.sin(u) * 0.05, Math.min(2.7, 0.25 + u * 1.1), 8.35 + C[2]); redBalloon.rotation.z = Math.sin(u * 1.5) * 0.1; }
    // Türen: linke Tür einen Spalt offen, graue Tür öffnet bei 65.5
    pit.doorL.userData.hinge.rotation.y = -(0.18 + (t > 55.0 ? 0.55 * ease((t - 55.0) / 1.5) : 0));
    pit.doorR.userData.hinge.rotation.y = t < 65.4 ? 0 : -1.4 * ease((t - 65.4) / 0.8);
    partyLight.intensity = l === 'pit' ? 6 : 0;
    // Fahrstuhl am Ende
    setDoors(pit.el, t < 65.9 ? 0 : t < 69.7 ? ease((t - 65.9) / 0.9) : 1 - ease((t - 69.75) / 1.0));
    pit.el.userData.setDisp(t < 67.5 ? '?' : String(Math.floor(((t * 13.7) % 1) * 99)), 1);
    // Kamera + Licht
    const off = OF[l];
    const ll = camShot(camera, s, t, off);
    const mood = l === 'pit' ? (t < 43.7 ? 0.9 : t < 58.9 ? 0.75 : t < 65 ? 0.9 : 0.6) : l === 'party' ? 0.3 : 0.85;
    if (s.inside) {
      shotLights(ctx, 'rooms', ll, { k: 1.0, key: 6, rim: 4, hemi: 0.5, lamp: 4, mood: 0.9, fog: 0.01 });
    } else shotLights(ctx, l, ll, { mood, keySide: (SHOTS.indexOf(s) % 2) ? 1 : -1, ...(s.flash ? { k: 0.85 } : {}), ...(t > 67.4 ? { key: 3, rim: 5, lamp: 3 } : {}) });
    ctx.hs.saturation = s.flash ? -0.55 : 0.1; // Rückblenden entsättigt
  }
  const chk = checkShots(SHOTS, DUR); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
