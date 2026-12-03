// PART 1 – Ankunft, Zettel, Partygoers, Blau wird zum Ballon, Verstecken, Geschenk, „Gefunden.“
// τ = 0 direkt nach dem importierten Intro-Clip (VO ab „Du landest in Level Fun.“).
import * as THREE from 'three';
import { makeTrack as T, makePoseKeys as PK, placeActor, camShot, checkShots, shotLights, ease, lerp } from './stage.js';
import { confettiMesh, COLS } from './world.js';

export const DUR = 68.6;
const PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const _w = new THREE.Vector3(), _q = new THREE.Quaternion();

export function build(ctx) {
  const { scene, camera, L, OFF, crew, pgs, giftHat, blueBalloon, balloonIn, radio, redBalloon, pool, setDoors } = ctx;
  const party = L.party.userData, rooms = L.rooms.userData, gift = rooms.gift.userData;
  const A = OFF.party, B = OFF.rooms;
  const loc = (o) => o === 'rooms' ? B : A;
  const local = (v, l) => { const o = loc(l); return [v.x - o[0], v.y - o[1], v.z - o[2]]; };
  const boneW = (obj, name) => obj.userData.bones[name].getWorldPosition(new THREE.Vector3());

  // ---------- Konfetti-Spur (Plant) in Raum B2: wächst hinter pg2 her ----------
  const trailPath = [[0.2, 7.4], [1.6, 8.6], [2.6, 10.0], [2.2, 11.6], [0.8, 12.8], [0.1, 13.9]];
  const trailCurve = new THREE.CatmullRomCurve3(trailPath.slice().reverse().map(([x, z]) => V(x, 0, z)));
  const NTR = 900; const trail = confettiMesh(NTR, r => { const u = r(); const p = trailCurve.getPoint(u); const side = (r() - 0.5) * 0.55; const tg = trailCurve.getTangent(u); return [p.x + tg.z * side, 0.005, p.z - tg.x * side, u]; }, 333);
  // nach u sortiert anlegen, damit count = Fortschritt
  { const r = (() => { let a = 333; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })(); const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < NTR; i++) { const u = i / NTR; const p = trailCurve.getPoint(u); const tg = trailCurve.getTangent(u); const side = (r() - 0.5) * 0.6; e.set(-PI / 2 + (r() - 0.5) * 0.3, 0, r() * 6.28); q.setFromEuler(e); mm.compose(V(p.x + tg.z * side + (r() - 0.5) * 0.1, 0.005, p.z - tg.x * side + (r() - 0.5) * 0.1), q, V(1, 1, 1)); trail.setMatrixAt(i, mm); trail.setColorAt(i, new THREE.Color(COLS[i % 7])); } }
  trail.frustumCulled = false; L.rooms.add(trail);
  // Konfetti, das auf den Deckel rieselt (fallende Teilchen)
  const NF = 160; const fall = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.035, 0.022), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), NF);
  const fallSeed = []; for (let i = 0; i < NF; i++) { fallSeed.push([Math.sin(i * 12.9) * 0.6, Math.cos(i * 7.3) * 0.6, (i * 0.137) % 1.6, i]); fall.setColorAt(i, new THREE.Color(COLS[i % 7])); }
  fall.frustumCulled = false; L.rooms.add(fall);
  const giftPos = rooms.gift.position.clone(); // lokal in rooms

  // ---------- Spuren ----------
  // Party-Raum: Kabine z<0, Tisch bei (1.9, 4.6), Anzug bei (1.9, 5.45)
  const trA = {
    du: T([[0, 0.05, -1.25, { ry: 0 }], [4.9, 0.05, -1.25, { ry: 0 }], [6.6, 0.4, 1.4], [7.6, 0.45, 2.4, { ry: 0.25 }], [13.9, 0.45, 2.4, { ry: 0.25 }], [14.6, 0.45, 2.4, { ry: -0.35 }], [19.0, 0.45, 2.4, { ry: 0 }], [40.7, 0.45, 2.4, { ry: 0 }], [41.0, 0.9, 2.6, { lin: 1 }], [41.7, 3.6, 3.15, { lin: 1 }], [42.5, 4.25, 6.4, { lin: 1 }], [43.1, 4.9, 10.4, { lin: 1 }], [43.5, 6.4, 10.4]]),
    blau: T([[0, -0.6, -1.55, { ry: 0 }], [5.3, -0.6, -1.55, { ry: 0 }], [7.0, -0.45, 1.6], [8.0, -0.5, 2.55, { ry: 0.15 }], [13.9, -0.5, 2.55, { ry: 0.15 }], [14.7, -0.5, 2.55, { ry: -0.4 }], [19.0, -0.5, 2.55, { ry: 0 }], [60, -0.5, 2.55, { ry: 0 }]]),
    rot: T([[0, 0.62, -1.5, { ry: 0 }], [5.1, 0.62, -1.5, { ry: 0 }], [6.9, 1.0, 1.3], [7.9, 1.3, 2.35, { ry: 0.1 }], [13.9, 1.3, 2.35, { ry: 0.1 }], [14.65, 1.3, 2.35, { ry: -0.45 }], [19.0, 1.3, 2.35, { ry: -0.1 }], [40.75, 1.3, 2.35, { ry: 0 }], [41.0, 1.7, 2.5, { lin: 1 }], [41.55, 3.85, 2.75, { lin: 1 }], [42.4, 4.55, 6.2, { lin: 1 }], [43.0, 4.95, 10.0, { lin: 1 }], [43.4, 6.4, 10.0]]),
  };
  // Räume B: B1 z0..7, B2 7..14, B3 14..21; Durchgänge bei x=0
  const trB = {
    du: T([[41.0, 0.3, 1.5, { ry: 0 }], [41.3, 0.3, 1.9, { lin: 1 }], [42.6, 0.2, 6.0, { lin: 1 }], [43.4, 0.0, 8.0, { lin: 1 }], [44.4, -2.9, 10.9], [44.6, -3.1, 11.1, { ry: PI / 2 }], [48.0, -3.1, 11.1, { ry: PI / 2 }], [48.2, -2.6, 11.6], [48.9, -0.3, 13.6, { lin: 1 }], [49.9, 0.3, 15.6, { lin: 1 }], [50.9, 1.95, 18.2], [51.6, 2.05, 18.55, { ry: 0.2 }], [51.85, 2.3, 19.3, { y: 0.6 }], [52.1, 2.35, 19.85, { y: -0.3, ry: PI }], [68.6, 2.35, 19.85, { ry: PI, y: -0.3 }]]),
    rot: T([[41.0, -0.4, 1.2, { ry: 0 }], [41.35, -0.4, 1.6, { lin: 1 }], [42.7, -0.3, 5.8, { lin: 1 }], [43.5, -0.2, 8.2, { lin: 1 }], [44.5, -3.0, 11.9], [44.7, -3.2, 12.0, { ry: PI / 2 }], [48.1, -3.2, 12.0, { ry: PI / 2 }], [48.3, -2.6, 12.4], [49.1, -0.4, 13.8, { lin: 1 }], [50.1, 0.2, 15.8, { lin: 1 }], [51.0, 1.6, 18.0], [51.4, 1.7, 18.3, { ry: 0.3 }], [51.7, 2.6, 19.3, { y: 0.6 }], [52.0, 3.15, 19.95, { y: -0.3, ry: PI }], [68.6, 3.15, 19.95, { ry: PI, y: -0.3 }]]),
  };
  // Partygoers: kommen durch die Tür (x=-2.5, z=13) herein
  const trPG = [
    T([[0, -2.5, 14.5, { ry: PI }], [14.9, -2.5, 14.0, { ry: PI }], [15.5, -2.5, 12.3, { lin: 1 }], [17.6, -0.6, 7.0], [19.7, 0.05, 4.4, { ry: PI }], [20.6, 0.38, 3.3, { ry: PI }], [23.9, 0.38, 3.3, { ry: PI }], [24.6, 0.2, 3.35, { ry: PI + 0.45 }], [36.6, 0.2, 3.35, { ry: PI + 0.45 }], [37.2, 0.25, 3.35, { ry: PI - 0.08 }], [60, 0.25, 3.35, { ry: PI - 0.08 }]], { stride: 1.5 }),
    T([[0, -2.5, 14.5, { ry: PI }], [15.3, -2.5, 14.0, { ry: PI }], [15.9, -2.5, 12.3, { lin: 1 }], [18.6, -1.7, 5.0, { ry: PI + 0.3 }], [30.4, -1.7, 5.0, { ry: PI + 0.3 }], [30.6, -1.7, 5.0, { ry: PI - 0.6 }], [60, -1.7, 5.0, { ry: PI - 0.6 }]], { stride: 1.5 }),
    T([[0, -2.5, 14.5, { ry: PI }], [15.7, -2.5, 14.0, { ry: PI }], [16.3, -2.4, 12.3, { lin: 1 }], [19.0, -0.7, 6.1, { ry: PI + 0.1 }], [30.4, -0.7, 6.1, { ry: PI + 0.1 }], [30.6, -0.7, 6.1, { ry: PI - 0.1 }], [60, -0.7, 6.1, { ry: PI - 0.1 }]], { stride: 1.5 }),
    T([[0, -2.5, 14.5, { ry: PI }], [16.0, -2.5, 14.0, { ry: PI }], [16.6, -2.6, 12.3, { lin: 1 }], [19.3, -2.6, 3.9, { ry: PI / 2 + 0.6 }], [30.4, -2.6, 3.9, { ry: PI / 2 + 0.6 }], [30.6, -2.6, 3.9, { ry: PI / 2 + 0.25 }], [60, -2.6, 3.9, { ry: PI / 2 + 0.25 }]], { stride: 1.5 }),
    T([[0, -2.5, 14.5, { ry: PI }], [16.3, -2.5, 14.0, { ry: PI }], [16.9, -2.3, 12.3, { lin: 1 }], [19.6, 0.55, 6.7, { ry: PI - 0.2 }], [30.4, 0.55, 6.7, { ry: PI - 0.2 }], [30.6, 0.55, 6.7, { ry: PI + 0.25 }], [60, 0.55, 6.7, { ry: PI + 0.25 }]], { stride: 1.5 }),
  ];
  // Räume B: pg1 quer durch B3 (gesehen durch den Durchgang), pg2 zieht die Konfetti-Spur durch B2, pg0 kommt zum Geschenk
  const trPGB = {
    1: T([[44.4, -3.6, 16.6, { ry: PI / 2 }], [46.4, 3.6, 16.2, { lin: 1 }], [47.0, 4.2, 16.2]], { stride: 1.5 }),
    2: T([[44.3, 0.0, 14.6, { ry: PI }], ...trailPath.slice().reverse().map(([x, z], i) => [44.6 + i * 0.85, x, z, { lin: 1 }]), [49.4, 0.1, 6.0]], { stride: 1.5 }),
    0: T([[56.2, 0.0, 13.2, { ry: 0 }], [57.0, 0.3, 14.8, { lin: 1 }], [58.6, 2.2, 17.9], [59.0, 2.6, 18.45, { ry: -0.12 }], [68.6, 2.6, 18.45, { ry: -0.12 }]], { stride: 1.5 }),
  };

  // ---------- Posen ----------
  const nod = (t0) => [[t0, { lookPitch: 0 }], [t0 + 0.2, { lookPitch: 0.25 }], [t0 + 0.45, { lookPitch: 0 }]];
  const pk = {
    du: PK([[0, { lookYaw: 0 }], [1.6, { lookYaw: 0 }], [2.4, { lookYaw: 0.25, lookPitch: -0.1 }], [3.55, { flinch: 0 }], [3.75, { flinch: 0.6, lookPitch: 0.1 }], [4.3, { flinch: 0.1 }], [5.4, { lookYaw: 0 }], [9.3, { lookPitch: 0 }], [9.8, { lookPitch: 0.25, lean: 0.12 }], [13.6, { lookPitch: 0.2, lean: 0.1 }], [13.95, { lookYaw: 0, lookPitch: 0 }], [14.3, { lookYaw: -0.5, flinch: 0.3 }], [15.2, { flinch: 0 }], [19.8, { lookYaw: 0 }], [20.5, { lookYaw: 0, lookPitch: -0.15, lean: -0.08 }], [22.2, { lookPitch: -0.15 }], [22.4, { lookPitch: 0.2 }], [22.7, { lookPitch: -0.12 }], [24.0, { lookYaw: 0 }], [24.6, { lookYaw: 0.45 }], [30.3, { lookYaw: 0.45 }], [30.6, { lookYaw: 0.7 }], [33.0, { flinch: 0 }], [33.5, { flinch: 0.7, lookYaw: 0.7 }], [36.6, { flinch: 0.2, lookYaw: 0.4 }], [37.0, { lookYaw: 0, lookPitch: -0.15 }], [40.2, { flinch: 0 }], [40.45, { flinch: 0.5 }], [41.0, { flinch: 0 }], [44.6, { crouch: 0 }], [45.0, { crouch: 0.8, lookYaw: 0.6 }], [48.2, { crouch: 0.8, lookYaw: 0.6 }], [48.6, { crouch: 0, lookYaw: 0 }], [51.6, { crouch: 0 }], [52.2, { crouch: 1, lookPitch: -0.2, brace: 0.4 }], [62.0, { crouch: 1, lookPitch: -0.2 }], [63.0, { crouch: 1, lookPitch: -0.55, lean: -0.15 }], [68.6, { crouch: 1, lookPitch: -0.6, lean: -0.2, flinch: 0.2 }]]),
    blau: PK([[0, {}], [3.6, { flinch: 0 }], [3.8, { flinch: 0.3 }], [4.4, { flinch: 0 }], [14.0, { lookYaw: 0 }], [14.4, { lookYaw: -0.5 }], [19.5, { lookYaw: 0 }], [23.06, ...[{}]], [23.2, { lookPitch: 0 }], [23.4, { lookPitch: 0.25 }], [23.7, { lookPitch: 0 }], [24.4, { lookYaw: 0.3 }], [27.5, { lookYaw: 0.3 }], [27.75, { lookYaw: -0.1 }], [28.0, { lookYaw: 0.25 }], [28.25, { lookYaw: 0.0, reachR: 0 }], [28.5, { reachR: 0 }], [29.1, { reachR: 0.9, lean: 0.12 }], [29.5, { reachR: 0.55, lean: 0 }], [33.4, { reachR: 0.55 }]]),
    rot: PK([[0, {}], [3.6, { flinch: 0 }], [3.85, { flinch: 0.3 }], [4.4, { flinch: 0 }], [14.0, { lookYaw: 0 }], [14.5, { lookYaw: -0.55 }], [19.5, { lookYaw: -0.1 }], [23.3, { lookPitch: 0 }], [23.5, { lookPitch: 0.25 }], [23.8, { lookPitch: 0 }], [30.4, { lookYaw: -0.1 }], [30.7, { lookYaw: -0.8 }], [33.4, { flinch: 0 }], [33.6, { flinch: 0.6, lookYaw: -0.8 }], [36.6, { flinch: 0.2, lookYaw: -0.4 }], [37.2, { lookYaw: -0.2 }], [44.7, { crouch: 0 }], [45.1, { crouch: 0.8, lookYaw: 0.4 }], [48.3, { crouch: 0.8 }], [48.7, { crouch: 0 }], [51.4, { crouch: 0 }], [52.0, { crouch: 1, lookPitch: -0.2, brace: 0.4 }], [62.0, { crouch: 1 }], [63.0, { crouch: 1, lookPitch: -0.5, lean: -0.1 }], [68.6, { crouch: 1, lookPitch: -0.5 }]]),
    suit: PK([[0, { sit: 1, lean: 0.22, lookPitch: 0.45, lookYaw: 0.2, brace: 0.25, breathe: 0 }]]),
  };
  const pkPG = [
    PK([[0, { horn: 0 }], [13.7, { horn: 1, hornUp: 0.0 }], [15.0, { horn: 1 }], [15.2, { horn: 0 }], [19.7, { bow: 0 }], [20.6, { bow: 0.5, headPitch: 0.15 }], [20.75, { tilt: 0 }], [21.4, { tilt: 0.55, bow: 0.5, headPitch: 0.15 }], [23.9, { tilt: 0.55, bow: 0.5, offer: 0 }], [24.8, { tilt: 0.3, bow: 0.3, offer: 0.85, headYaw: 0 }], [28.4, { offer: 0.85, tilt: 0.4 }], [29.3, { offer: 0.0, tilt: 0.4 }], [30.3, { headYaw: 0, tilt: 0.4 }], [30.5, { headYaw: 0.25, tilt: 0.7 }], [36.6, { headYaw: 0.25, tilt: 0.7, horn: 0 }], [37.2, { headYaw: 0, tilt: 0.35, horn: 1 }], [39.3, { horn: 1, reachL: 0, reachR: 0, bow: 0.3 }], [39.8, { horn: 0, reachL: 1.05, reachR: 1.05, bow: 0.55, headPitch: 0.35, tilt: 0 }], [53.9, { reachL: 1.05, reachR: 1.05, bow: 0.55, headPitch: 0.35 }], [54.2, { reachL: 0, reachR: 0, bow: 0, headPitch: -0.2, horn: 1, tilt: 0.3 }]]),
    PK([[0, {}], [18.6, { tilt: 0 }], [19.2, { tilt: -0.35 }], [30.3, { tilt: -0.35, headYaw: 0 }], [30.5, { tilt: 0.5, headYaw: 0.3 }]]),
    PK([[0, {}], [19.0, { tilt: 0 }], [19.6, { tilt: 0.3 }], [30.3, { tilt: 0.3, headYaw: 0 }], [30.5, { tilt: -0.4, headYaw: 0.2 }]]),
    PK([[0, {}], [19.3, { tilt: 0 }], [19.9, { tilt: 0.45 }], [30.3, { tilt: 0.45, headYaw: 0 }], [30.5, { tilt: 0.6, headYaw: -0.2 }]]),
    PK([[0, {}], [19.6, { tilt: 0 }], [20.2, { tilt: -0.5 }], [30.3, { tilt: -0.5, headYaw: 0 }], [30.5, { tilt: 0.45, headYaw: -0.3 }]]),
  ];
  const pkPGB = {
    1: PK([[44, { tilt: 0.4 }]]), 2: PK([[44, { tilt: -0.3 }]]),
    0: PK([[56, { horn: 0, tilt: 0.2 }], [59.0, { tilt: 0.2, bow: 0 }], [59.6, { tilt: 0.55, bow: 0.25, headPitch: 0.3 }], [60.7, { reachR: 0, bow: 0.25 }], [61.2, { reachR: 0.75, bow: 0.55, headPitch: 0.5 }], [62.9, { reachR: 0.8, bow: 0.6 }], [63.3, { reachR: 1.1, reachL: 0.9, bow: 0.5, headPitch: 0.6 }], [64.2, { reachR: 0.4, reachL: 0.4, bow: 0.45, headPitch: 0.9, tilt: 0.6 }], [66.2, { bow: 0.45, headPitch: 0.9, tilt: 0.75 }], [68.6, { bow: 0.45, headPitch: 0.9, tilt: 0.8 }]]),
  };

  // ---------- Shots ----------
  const S = (t0, name, l, p, look, fov = 45, o = {}) => ({ t0, name, loc: l, p, l: look, fov, ...o });
  const F = (t0, name, l, fn, o = {}) => ({ t0, name, loc: l, fn, fov: 40, ...o });
  // Hilfs-Kameras an Figuren (lokale Koordinaten)
  const headCam = (obj, bone, dist, dy, side, lo = 'party', yawOff = 0, ldy = 0) => (k) => {
    const h = local(boneW(obj, bone), lo); const a = obj.rotation.y + yawOff;
    return { p: [h[0] + Math.sin(a) * dist + Math.cos(a) * side, h[1] + dy, h[2] + Math.cos(a) * dist - Math.sin(a) * side], l: [h[0], h[1] + ldy, h[2]] };
  };
  const notePos = () => { const n = crew.suit.userData.note; n.updateWorldMatrix(true, false); return local(n.getWorldPosition(new THREE.Vector3()), 'party'); };
  const noteCam = (dx, dy, dz, ly, push = 0) => (k) => { const n = notePos(); const d = 1 - push * k; return { p: [n[0] + dx * d, n[1] + dy * d, n[2] + dz * d], l: [n[0], n[1] + ly, n[2]] }; };
  const SH = [
    S(0.00, 'A: Fahrstuhltür von außen', 'party', [[0.95, 1.45, 4.3], [0.8, 1.42, 3.7]], [[0, 1.3, -0.5], [0, 1.3, -0.5]], 50),
    S(1.25, 'B1: Kabine von hinten, Ballon kommt', 'party', [[0.35, 1.95, -2.5], [0.3, 1.92, -2.25]], [[0.1, 1.55, 2.5], [0.1, 1.6, 2.5]], 58),
    S(2.45, 'B2: Ballon nähert sich', 'party', [[-0.6, 1.72, 0.75], [-0.55, 1.72, 0.6]], [[0.12, 1.76, -0.65], [0.1, 1.75, -0.8]], 42),
    S(3.60, 'B3: Stups aufs Visier', 'party', [[0.75, 1.82, 0.05], [0.7, 1.8, -0.05]], [[0.05, 1.75, -0.95], [0.05, 1.75, -0.95]], 44),
    S(4.75, 'B4: Follow raus', 'party', [[0.45, 1.95, -2.6], [0.4, 1.9, -1.85]], [[0.3, 1.2, 4], [0.5, 1.2, 6]], 56),
    S(5.95, 'C1: Partytisch weit', 'party', [[-3.3, 1.8, 1.3], [-3.1, 1.78, 1.55]], [[1.9, 0.95, 4.9], [1.9, 0.95, 4.9]], 48),
    S(7.25, 'C2: leerer Anzug', 'party', [[1.95, 1.3, 3.15], [1.95, 1.28, 3.35]], [[1.9, 1.05, 5.4], [1.9, 1.05, 5.4]], 40),
    F(8.52, 'C3: Partyhut', 'party', (k) => { const h = local(boneW(crew.suit, 'head'), 'party'); return { p: [h[0] - 0.55 + 0.08 * k, h[1] + 0.35, h[2] - 0.9 + 0.1 * k], l: [h[0], h[1] + 0.3, h[2]] }; }, { fov: 34 }),
    F(9.36, 'C4: Zettel auf der Brust', 'party', noteCam(-0.35, 0.2, -1.25, 0, 0.12), { fov: 34 }),
    F(10.78, 'R1: Lächle zurück', 'party', noteCam(0.0, 0.08, -1.0, 0.0, 0.04), { fov: 34 }),
    F(11.39, 'R2: Nimm nichts an', 'party', noteCam(0.22, 0.12, -0.95, 0.0, 0.03), { fov: 34 }),
    F(12.23, 'R3: Wenn sie dich finden', 'party', noteCam(-0.18, 0.02, -1.0, 0.0, 0.05), { fov: 34 }),
    F(13.10, 'R3b: dein Visier liest', 'party', headCam(crew.du, 'head', 0.95, 0.22, 0.3, 'party', 0, 0.17), { fov: 38 }),
    S(13.88, 'T1: Tröte – Köpfe drehen', 'party', [[1.0, 1.7, 5.9], [0.95, 1.7, 5.7]], [[0.3, 1.5, 2.4], [0.3, 1.5, 2.4]], 46),
    S(14.69, 'T2: Tür geht auf', 'party', [[-0.9, 1.45, 8.0], [-1.0, 1.45, 8.35]], [[-2.5, 1.3, 13], [-2.5, 1.3, 13]], 42),
    S(15.66, 'G1: Gestalten kommen rein (unten)', 'party', [[-1.7, 0.55, 9.6], [-1.75, 0.5, 9.3]], [[-2.5, 1.7, 12.4], [-2.4, 1.7, 12.0]], 52),
    S(16.62, 'G2: über die Schultern', 'party', [[1.15, 2.1, 0.7], [1.05, 2.05, 0.95]], [[-1.5, 1.5, 8], [-1.0, 1.5, 7]], 46),
    F(17.65, 'G3: aufgemaltes Grinsen', 'party', (k) => { const h = local(boneW(pgs[1], 'Head'), 'party'); const a = pgs[1].rotation.y; return { p: [h[0] + Math.sin(a) * (1.1 - 0.25 * k) + Math.cos(a) * 0.2, h[1] - 0.05, h[2] + Math.cos(a) * (1.1 - 0.25 * k) - Math.sin(a) * 0.2], l: [h[0], h[1] + 0.02, h[2]] }; }, { fov: 36 }),
    S(18.91, 'G4: Die Partygoers', 'party', [[-1.55, 0.45, 2.1], [-1.5, 0.5, 2.3]], [[-0.9, 1.9, 6], [-0.9, 1.95, 6]], 54),
    S(19.76, 'N1: einer kommt ganz nah', 'party', [[0.85, 1.88, 1.55], [0.8, 1.86, 1.75]], [[0.25, 1.8, 3.8], [0.3, 1.75, 3.4]], 44),
    F(20.73, 'N2: Kopf schief (Profil)', 'party', headCam(pgs[0], 'Head', 1.0, 0.05, 0, 'party', -1.25, 0.05), { fov: 38 }),
    F(21.69, 'N3: Grinst', 'party', headCam(pgs[0], 'Head', 0.6, -0.04, 0.05, 'party', 0, 0.03), { fov: 34 }),
    S(22.21, 'N4: Du lächelst zurück', 'party', [[-0.05, 2.0, 3.95], [-0.02, 1.98, 3.85]], [[0.45, 1.7, 2.4], [0.45, 1.7, 2.4]], 36),
    S(23.06, 'N5: Kollegen auch', 'party', [[-1.7, 1.9, 4.3], [-1.6, 1.88, 4.15]], [[0.4, 1.55, 2.45], [0.4, 1.55, 2.45]], 46),
    S(23.92, 'H1: Hut hinhalten', 'party', [[-1.75, 1.45, 3.7], [-1.65, 1.45, 3.6]], [[-0.15, 1.45, 2.9], [-0.15, 1.45, 2.9]], 44),
    F(25.15, 'H2: Hut nah', 'party', (k) => { const h = local(giftHat.getWorldPosition(new THREE.Vector3()), 'party'); return { p: [h[0] - 0.55 + 0.1 * k, h[1] + 0.12, h[2] + 0.35], l: [h[0], h[1] + 0.08, h[2]] }; }, { fov: 34 }),
    F(26.48, 'H3: Für unseren Gast', 'party', headCam(pgs[0], 'Head', 0.75, -0.08, -0.35, 'party', 0.4, 0.0), { fov: 36 }),
    F(27.44, 'H4: Blau zögert', 'party', headCam(crew.blau, 'head', 0.95, 0.2, 0.15, 'party', 0.3, 0.17), { fov: 36 }),
    S(28.46, 'H5: er nimmt ihn', 'party', [[-1.6, 1.45, 3.05], [-1.55, 1.43, 3.0]], [[-0.2, 1.3, 2.95], [-0.2, 1.3, 2.95]], 36),
    S(29.38, 'H6: Aus Höflichkeit', 'party', [[-1.3, 1.7, 4.7], [-1.25, 1.7, 4.5]], [[-0.5, 1.4, 2.55], [-0.5, 1.4, 2.55]], 42),
    S(30.21, 'K1: alle Köpfe', 'party', [[-4.1, 2.6, 1.0], [-4.0, 2.55, 1.25]], [[0.0, 1.3, 3.3], [0.0, 1.3, 3.3]], 52),
    S(31.45, 'K2: Köpfe aus Blaus Sicht', 'party', [[-0.4, 1.78, 2.7], [-0.42, 1.78, 2.82]], [[-0.8, 1.85, 5.6], [-0.8, 1.85, 5.6]], 52),
    S(32.81, 'F1: Licht flackert', 'party', [[-3.2, 1.35, 1.0], [-3.15, 1.38, 1.1]], [[0.4, 2.3, 4.6], [0.4, 2.3, 4.6]], 54),
    S(33.72, 'F2: wo Blau stand', 'party', [[-1.5, 1.55, 4.5], [-1.45, 1.55, 4.35]], [[-0.5, 1.55, 2.55], [-0.5, 1.6, 2.55]], 42),
    F(34.90, 'F3: blauer Ballon nah', 'party', (k) => { const b = local(blueBalloon.getWorldPosition(new THREE.Vector3()), 'party'); return { p: [b[0] + 0.75 - 0.1 * k, b[1] - 0.2, b[2] + 0.95 - 0.1 * k], l: [b[0], b[1], b[2]] }; }, { fov: 36 }),
    F(35.80, 'F3b: Ballon vor den Partygoers', 'party', (k) => { const b = local(blueBalloon.getWorldPosition(new THREE.Vector3()), 'party'); return { p: [b[0] - 0.3 + 0.1 * k, b[1] - 0.45, b[2] - 1.3], l: [b[0] + 0.2, b[1] + 0.05, b[2] + 1.0] }; }, { fov: 44 }),
    S(36.65, 'V1: Jetzt spielen wir Verstecken', 'party', [[0.95, 1.5, 1.95], [0.9, 1.5, 2.05]], [[0.3, 1.9, 3.4], [0.3, 1.9, 3.4]], 40),
    S(37.95, 'V2: sagt der Partygoer (weit)', 'party', [[-2.9, 1.75, 7.6], [-2.8, 1.75, 7.4]], [[0.3, 1.4, 3.0], [0.3, 1.4, 3.0]], 44),
    S(39.38, 'V3: Ich zähle bis zehn', 'party', [[-1.9, 1.5, 2.3], [-1.85, 1.5, 2.4]], [[0.25, 1.7, 3.35], [0.25, 1.7, 3.35]], 40),
    F(40.24, 'V4: Eins – Visier', 'party', headCam(crew.du, 'head', 0.9, 0.2, 0.2, 'party', 0, 0.17), { fov: 36 }),
    S(40.69, 'Run1: Ihr rennt', 'party', [[4.2, 0.55, 8.3], [4.3, 0.55, 8.8]], [[1.6, 1.0, 3.8], [2.6, 1.0, 5.6]], 54),
    S(41.25, 'RB1: Jeder Raum gleich', 'rooms', [[0.0, 2.25, 0.25], [0.0, 2.2, 0.7]], [[0, 1.2, 20], [0, 1.2, 20]], 50, { lt: [0, 1.2, 4] }),
    S(42.66, 'RB2a: gleiche Ballons', 'rooms', [[-1.6, 1.9, 8.6], [-1.3, 1.95, 9.3]], [[1.2, 2.75, 11.5], [1.6, 2.75, 12.3]], 50),
    S(43.60, 'RB2b: gleiche Girlanden', 'rooms', [[3.2, 2.0, 12.8], [3.0, 2.0, 12.4]], [[-1.0, 2.6, 9.0], [-1.0, 2.6, 9.3]], 50),
    S(44.58, 'RB3: Partygoer im Durchgang', 'rooms', [[0.5, 1.3, 9.0], [0.45, 1.3, 9.4]], [[0, 1.45, 16.5], [0, 1.45, 16.5]], 40),
    S(45.40, 'RB4: Partygoer in B2', 'rooms', [[-2.3, 1.0, 12.9], [-2.25, 1.0, 12.75]], [[1.0, 1.3, 12.6], [2.0, 1.3, 11.6]], 46),
    S(46.17, 'P1: Konfetti-Spur von oben', 'rooms', [[2.0, 4.2, 9.2], [2.2, 4.0, 10.0]], [[2.0, 0, 10.2], [2.2, 0, 11.0]], 50),
    S(47.30, 'P2: Spur flach', 'rooms', [[3.2, 0.25, 12.6], [3.0, 0.25, 12.4]], [[1.0, 0.1, 9.0], [1.0, 0.15, 9.0]], 46),
    S(48.44, 'Vier: Durchgang', 'rooms', [[0.4, 1.4, 16.6], [0.35, 1.4, 16.4]], [[-1.2, 1.2, 12.0], [-0.8, 1.2, 12.0]], 50),
    S(48.86, 'Fünf: Füße', 'rooms', [[1.2, 0.3, 15.6], [1.15, 0.3, 15.8]], [[-0.8, 0.35, 13.4], [-0.3, 0.35, 14.2]], 52),
    S(49.27, 'Geschenk in der Ecke', 'rooms', [[-1.6, 1.75, 15.0], [-1.4, 1.72, 15.3]], [[2.7, 0.9, 19.7], [2.7, 0.9, 19.7]], 46),
    S(50.40, 'Schleife', 'rooms', [[1.6, 2.2, 18.0], [1.75, 2.15, 18.25]], [[2.72, 1.55, 19.6], [2.72, 1.55, 19.6]], 36),
    S(51.62, 'Ihr klettert rein (Aufsicht)', 'rooms', [[2.0, 3.6, 18.2], [2.1, 3.55, 18.4]], [[2.75, 0.6, 19.6], [2.75, 0.6, 19.6]], 50),
    S(52.57, 'Deckel zu', 'rooms', [[1.2, 0.7, 17.3], [1.25, 0.72, 17.4]], [[2.75, 1.4, 19.6], [2.75, 1.4, 19.6]], 44, { shake: 0.02, shakeAt: 52.62, shakeDur: 0.3 }),
    F(53.18, 'Neun: im Geschenk', 'rooms', (k) => { const h = local(boneW(crew.du, 'head'), 'rooms'); return { p: [3.45, 1.38, 18.98 + 0.03 * k], l: [h[0] + 0.25, h[1] + 0.08, h[2]] }; }, { fov: 62, inside: true }),
    S(53.67, 'Zehn: Partygoer zählt', 'party', [[1.25, 1.5, 2.2], [1.2, 1.5, 2.25]], [[0.25, 1.75, 3.35], [0.25, 1.75, 3.35]], 40),
    S(54.08, 'Ich komme!', 'party', [[0.6, 1.0, 2.3], [0.58, 0.98, 2.4]], [[0.25, 1.95, 3.35], [0.25, 2.0, 3.35]], 48),
    S(54.65, 'Stille: B3 mit Geschenk', 'rooms', [[-3.4, 2.5, 14.6], [-3.35, 2.48, 14.7]], [[2.6, 0.7, 19.6], [2.6, 0.7, 19.6]], 44),
    F(55.55, 'Atem im Helm', 'rooms', (k) => { const h = local(boneW(crew.du, 'head'), 'rooms'); return { p: [2.05, 1.3, 19.0 + 0.03 * k], l: [h[0], h[1] + 0.14, h[2]] }; }, { fov: 50, inside: true }),
    S(56.36, 'Schritte (Füße)', 'rooms', [[0.9, 0.15, 16.6], [0.9, 0.15, 16.9]], [[0.2, 0.25, 14.2], [0.4, 0.25, 15.0]], 50),
    S(57.17, 'Konfetti rieselt auf den Deckel', 'rooms', [[1.85, 1.75, 18.6], [1.9, 1.72, 18.7]], [[2.7, 1.45, 19.6], [2.7, 1.45, 19.6]], 40),
    S(58.50, 'Schritte bleiben stehen', 'rooms', [[1.3, 0.2, 18.9], [1.32, 0.2, 18.92]], [[2.4, 0.15, 18.2], [2.4, 0.15, 18.2]], 46),
    S(59.64, 'Direkt vor dem Geschenk', 'rooms', [[-0.6, 1.6, 16.2], [-0.5, 1.6, 16.35]], [[2.6, 1.3, 19.0], [2.6, 1.3, 19.0]], 44),
    S(60.75, 'zieht an der Schleife', 'rooms', [[2.0, 2.05, 19.0], [2.05, 2.0, 19.1]], [[2.73, 1.58, 19.62], [2.73, 1.58, 19.62]], 34),
    F(62.20, 'Ganz langsam (innen)', 'rooms', (k) => { const h = local(boneW(crew.du, 'head'), 'rooms'); return { p: [2.1, 1.05, 19.05 + 0.03 * k], l: [h[0], h[1] + 0.2, h[2]] }; }, { fov: 50, inside: true }),
    S(63.08, 'Deckel hebt sich (innen)', 'rooms', [[2.8, 0.75, 19.75], [2.8, 0.74, 19.78]], [[2.65, 2.0, 19.0], [2.65, 2.2, 19.0]], 60, { inside: true }),
    F(64.04, 'Grinsen schaut herein', 'rooms', (k) => { const h = local(boneW(pgs[0], 'Head'), 'rooms'); return { p: [2.8, 0.75 + 0.05 * k, 19.75 - 0.05 * k], l: [h[0], h[1] + 0.05, h[2]] }; }, { fov: 52, inside: true }),
    F(65.20, 'Grinsen näher', 'rooms', (k) => { const h = local(boneW(pgs[0], 'Head'), 'rooms'); return { p: [h[0] + 0.12, h[1] - 0.24 + 0.03 * k, h[2] + 1.05 - 0.06 * k], l: [h[0], h[1] + 0.0, h[2]] }; }, { fov: 44, inside: true }),
    F(66.18, 'Gefunden.', 'rooms', (k) => { const h = local(boneW(pgs[0], 'Head'), 'rooms'); return { p: [h[0] + 0.12, h[1] - 0.22, h[2] + 0.95], l: [h[0], h[1] - 0.02, h[2] + 0.05] }; }, { fov: 44, inside: true }),
    F(66.78, 'Folge für Part 2', 'rooms', (k) => { const h = local(boneW(pgs[0], 'Head'), 'rooms'); return { p: [h[0] + 0.12, h[1] - 0.2, h[2] + 0.9], l: [h[0], h[1] - 0.02, h[2] + 0.05] }; }, { fov: 42, inside: true, long: true }),
  ];
  SH.forEach((s, i) => s.t1 = i < SH.length - 1 ? SH[i + 1].t0 : DUR);
  const SHOTS = SH;

  function attach(obj, owner, bone, off = [0, 0, 0]) { const b = owner.userData.bones[bone]; b.updateWorldMatrix(true, false); b.getWorldPosition(_w); b.getWorldQuaternion(_q); obj.position.copy(_w).add(new THREE.Vector3(...off).applyQuaternion(_q)); }

  function apply(t) {
    const s = SHOTS.find(x => t >= x.t0 && t < x.t1) || SHOTS[SHOTS.length - 1];
    const inB = s.loc === 'rooms';
    // Fahrstuhl
    setDoors(party.el, ease((t - 0.15) / 0.8));
    party.el.userData.setDisp(t < 0.9 ? (Math.floor(t * 12) % 2 ? '=)' : '') : '=)', 1);
    // Eingangstür
    party.entry.userData.hinge.rotation.y = t < 14.75 ? 0 : -1.35 * ease((t - 14.75) / 0.7);
    // Crew
    const showParty = !inB;
    for (const n of ['du', 'blau', 'rot']) {
      const ex = crew[n]; ex.visible = true;
      if (inB && trB[n]) placeActor(ex, trB[n], pk[n], t, B);
      else placeActor(ex, trA[n], pk[n], t, A);
      if (inB && !trB[n]) ex.visible = false;
    }
    crew.blau.visible = showParty && t < 33.45;
    if (inB && t < 41.0) { crew.du.visible = crew.rot.visible = false; }
    // im Geschenk: geduckt, Rot dreht sich mit
    crew.suit.visible = showParty; crew.suit.position.set(1.9 + A[0], 0.04, 5.48 + A[2]); crew.suit.rotation.y = PI; ctx.pose(crew.suit, pk.suit(t), 0);
    // Partygoers
    pgs.forEach((p, i) => { p.visible = false; });
    if (showParty) { for (let i = 0; i < 5; i++) { const p = pgs[i]; placeActor(p, trPG[i], pkPG[i], t, A, true); p.visible = t > 15.3 + i * 0.3; } }
    else { for (const k of ['0', '1', '2']) { const p = pgs[+k]; const tr = trPGB[k]; const st = { 0: 56.0, 1: 44.4, 2: 44.3 }[k]; if (t >= st) { placeActor(p, tr, pkPGB[k], t, B, true); p.visible = !(k === '1' && t > 47) && !(k === '2' && t > 49.3); } } }
    // Hut: in pg0s Hand, dann bei Blau
    giftHat.visible = showParty && t > 23.9 && t < 33.45;
    if (giftHat.visible) { if (t < 29.05) attach(giftHat, pgs[0], 'R_Hand', [0, 0.06 / 0.0094 * 0.0094, 0]); else attach(giftHat, crew.blau, 'wristR', [0, 0.1 / crew.blau.userData.bs, 0]); giftHat.rotation.set(0.3, 0, 0.4); }
    // Blauer Ballon
    blueBalloon.visible = showParty && t > 33.42;
    if (blueBalloon.visible) { const u = t - 33.42; blueBalloon.position.set(-0.5 + A[0] + Math.sin(u * 1.3) * 0.03, 1.45 + Math.min(0.35, u * 0.25) + Math.sin(u * 2.1) * 0.02, 2.55 + A[2]); blueBalloon.rotation.z = Math.sin(u * 1.7) * 0.1; }
    // Ballon schwebt in die Kabine (τ 1.2–4.4), dann treibt er davon
    balloonIn.visible = showParty && t < 8;
    { const u = ease((t - 1.3) / 2.3); const bp = [lerp(0.6, 0.06, u), lerp(2.0, 1.8, u), lerp(2.2, -0.78, u)]; if (t > 3.6) { const w = ease((t - 3.6) / 2.5); bp[0] += w * 0.5; bp[1] += w * 0.4; bp[2] += Math.sin((t - 3.6) * 3) * 0.04 * (1 - w) + w * 0.6; } balloonIn.position.set(bp[0] + A[0], bp[1], bp[2] + A[2]); balloonIn.rotation.z = Math.sin(t * 1.5) * 0.12; }
    redBalloon.visible = false; radio.visible = false;
    // Konfetti-Spur wächst hinter pg2
    trail.count = Math.max(0, Math.min(NTR, Math.floor(NTR * (t - 44.6) / (5 * 0.85 + 0.1))));
    // Geschenk: Deckel auf/zu/auf, Schleife aufziehen
    let lid = 0; if (t > 51.2 && t < 52.7) lid = 1.9 * (1 - ease((t - 52.55) / 0.2)) * ease((t - 51.2) / 0.3); if (t >= 63.1) lid = 1.95 * ease((t - 63.1) / 1.2);
    gift.lidP.rotation.x = lid;
    const pull = ease((t - 61.0) / 2.0); gift.loops.forEach((l, i) => { l.scale.setScalar(1 - 0.75 * pull); l.position.x = (i ? 1 : -1) * 0.15 * (1 - pull * 0.8); }); gift.tail.rotation.y = pull * 0.6; gift.tail.scale.z = 1 + pull * 0.8;
    // Fallendes Konfetti über dem Deckel (57–60)
    { const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let n = 0;
      for (const [dx, dz, ph, i] of fallSeed) { const age = t - 56.9 - ph; if (age < 0 || t > 61) continue; const y = Math.max(1.53, 2.2 - age * 0.45); e.set(age * 3 + i, age * 2, i); q.setFromEuler(e); mm.compose(V(giftPos.x + dx, y, giftPos.z + dz), q, V(1, 1, 1)); fall.setMatrixAt(n++, mm); }
      fall.count = n; fall.instanceMatrix.needsUpdate = true; }
    // Kamera + Licht
    const off = loc(s.loc);
    const ll0 = camShot(camera, s, t, off); const ll = s.lt || ll0;
    let k = 1; if (t > 32.85 && t < 33.75) k = [1, 0.1, 0.8, 0.0, 0.6, 0.05, 1, 0][Math.floor((t - 32.85) * 13) % 8];
    if (s.inside) {
      const lidOpen = Math.max(0, gift.lidP.rotation.x);
      shotLights(ctx, 'rooms', ll, { k: 0.3 + lidOpen * 0.45, key: 5, rim: 3, hemi: 0.7, lamp: 3, mood: 1, fog: 0.01 });
      // Lichtschlitz am Deckel
      pool[0].position.set(giftPos.x + B[0], 2.6, giftPos.z + B[2] - 0.5); pool[0].intensity = 1.5 + lidOpen * 3.0; pool[0].color.setHex(0xffc8d8); pool[0].distance = 4;
    } else { const mood = t < 30 ? 0 : t < 33.5 ? (t - 30) / 3.5 * 0.6 : t < 40.6 ? 0.6 : 0.85; shotLights(ctx, s.loc, ll, { k, mood, col: 0xfff0f2, keySide: (SHOTS.indexOf(s) % 2) ? 1 : -1 }); }
    scene.fog.density = 0.025;
  }
  const chk = checkShots(SHOTS, DUR); console.log('SHOTCHECK', JSON.stringify(chk));
  return { DUR, SHOTS, apply };
}
