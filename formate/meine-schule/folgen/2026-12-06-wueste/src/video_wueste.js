// Video „Meine Schule liegt in einer Wüste, die nachts wandert“ – Staging + Kamera pro Einstellung, Timing aus wueste/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, H, FENCE, SPORT, HIGH, DOOR, TANK, BUS, STAIR_X, lanternX } from './world_wueste.js';
import { pose } from './avatar.js';

const E = await createEngine();
const TL = await (await fetch('/wueste/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, mira, kaya, kayaY, emre, kids } = R;

// ---------- Helfer ----------
const V = (a) => new THREE.Vector3(...a);
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const mv = (p0, p1, t0, t1, fov = 46, o = {}) => k => { const e = ease(k); return { pos: V(p0).lerp(V(p1 || p0), e), target: V(t0).lerp(V(t1 || t0), e), fov: Array.isArray(fov) ? fov[0] + (fov[1] - fov[0]) * e : fov, ...o }; };
const dyn = (f) => k => f(k);
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
const G = (x, z, dy = 0) => [x, H(x, z) + dy, z];                 // Punkt auf dem Gelände
const sc = a => a.userData.sc;
function place(a, p, ry = 0, ps = {}, face) { a.visible = true; a.position.set(p[0], p.length > 2 && p[1] ? p[1] : H(p[0], p[2]), p[2]); a.rotation.set(0, ry, 0); pose(a, ps); if (face) a.userData.setFace(face); return a; }
const look = (p, q) => Math.atan2(q[0] - p[0], q[2] - p[2]);
const headW = a => wp(a.userData.head).add(V([0, 0.2 * sc(a), 0]));
const talk = (a, t, on = true) => a.userData.setMouthOpen(on && Math.sin(t * 22) > -0.2);
function walk(a, p0, p1, k, face, speed = 9, amp = 0.6) { const x = p0[0] + (p1[0] - p0[0]) * k, z = p0[2] + (p1[2] - p0[2]) * k; place(a, [x, null, z], look(p0, p1), { walk: k * speed, amp }, face); a.position.y = H(x, z); return a; }
function run(a, p0, p1, k, face, hf = H) { const x = p0[0] + (p1[0] - p0[0]) * k, z = p0[2] + (p1[2] - p0[2]) * k; place(a, [x, hf(x, z), z], look(p0, p1), { walk: k * 16, amp: 1.0 }, face); a.userData.torso.rotation.x = 0.25; return a; }
function crouch(a, p, ry, face) { place(a, p, ry, {}, face); const { legs, arms, torso, head } = a.userData; a.position.y += (-2 * S + 0.6 * S) * sc(a);
  legs.forEach(l => l.rotation.x = 1.45); torso.rotation.x = 0.35; head.rotation.x = -0.3; arms.forEach((m, i) => { m.rotation.x = -0.9; m.rotation.z = i ? -0.35 : 0.35; }); return a; }
function coverEyes(a) { a.userData.arms.forEach((m, i) => { m.rotation.x = -2.15; m.rotation.z = i ? -0.5 : 0.5; }); a.userData.head.rotation.x = 0.12; }
function cupMouth(a) { a.userData.arms.forEach((m, i) => { m.rotation.x = -2.2; m.rotation.z = i ? -0.22 : 0.22; }); }
const armsUp = (a, v = 1) => a.userData.arms.forEach((m, i) => { m.rotation.x = -2.9 * v; m.rotation.z = (i ? 0.15 : -0.15) * v; });
// Sitzen auf dem Sand (Beine nach vorn)
function sitSand(a, p, ry, face, hf = H) { place(a, [p[0], hf(p[0], p[2]), p[2]], ry, { sit: true }, face); a.position.y += -2 * S * sc(a) + 0.12; return a; }
// Rutschen am Hang (sitzend, Arme hoch, Körper entlang des Hangs geneigt)
function slide(a, x0, x1, z, k, face) { const x = x0 + (x1 - x0) * k; sitSand(a, [x, 0, z], -Math.PI / 2, face); a.userData.torso.rotation.x = -0.25; armsUp(a, 0.7); return a; }
// Gesicht von vorn
const faceCam = (a, d = 1.0, side = 0.35, up = 0.05, fov = 44, o = {}) => dyn(k => { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]);
  return { pos: h.clone().addScaledVector(fw, d - 0.08 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: h.clone().add(V([0, -0.04, 0])), fov, shadow: 6, ...o }; });

// ---------- Die wandernde Düne ----------
const CR0 = [-3, -28], CR1 = [-3, -24.5], CRN = [-3, -24];             // Tag (hinter dem Zaun), Abend (näher), Nacht
const CS = 1.0;
// Höhe auf der Düne (Weltkoordinaten), solange sie nicht gehoben ist
const creH = (cx, cz, s = CS) => (x, z) => { const lx = (x - cx) / s, lz = (z - cz) / s; return Math.max(H(x, z), s * (7.0 * Math.exp(-((lx / 7.2) ** 2) - (lz / (lz > 0 ? 4.4 : 6.0)) ** 2) - 0.13)); };
const HN = creH(CRN[0], CRN[1]);
const SHOE = [CRN[0] + 1.2, 0, CRN[1] + 4.6];                            // Schuh mitten am Hang
const TRAIL0 = [CRN[0] + 2.4, 0, CRN[1] + 9.5], TRAIL1 = [CRN[0] + 0.3, 0, CRN[1] + 2.6];
const TOPP = [CRN[0] - 0.2, 0, CRN[1] + 2.9];                            // „oben“: Ich kurz unter dem Kamm
const night = () => { R.lightsOn(true, V([CRN[0], 0, CRN[1] + 8])); R.schWins.forEach(w => w.material = R.mats.glow); R.sch.userData.light.intensity = 3; };

// ---------- Licht-Modi ----------
const DAY = { skyTop: 0x2f7fd8, skyHor: 0xf2dcb4, fog: 0xeed8b0, fogD: 0.0028, key: [0xfff0d6, 3.0, [-0.5, 0.75, 0.55]], hemi: [0xdde8ff, 0xc8a070, 1.05], clouds: false, sat: 1.1 };
const MORN = { ...DAY, skyTop: 0x5a8ad0, skyHor: 0xffd8b0, fog: 0xf4d4b0, key: [0xffd8a8, 2.6, [0.75, 0.35, 0.5]], hemi: [0xe8dcf0, 0xb8906a, 1.0] };
const DUSK = { skyTop: 0x34407e, skyHor: 0xff9a5a, fog: 0xe0906a, fogD: 0.004, key: [0xff9a50, 2.3, [0.85, 0.18, -0.35]], hemi: [0xb8a8d8, 0x7a5040, 0.95], fill: 0.25, rim: [0xffb880, 0.8], clouds: false, stars: false, vig: 0.24, bloom: 0.32, sat: 1.12 };
const NIGHT = { skyTop: 0x060c22, skyHor: 0x22305c, fog: 0x18203e, fogD: 0.006, key: [0xa8b8ff, 1.35, [0.45, 0.8, -0.35]], hemi: [0x6a7ac8, 0x3a3048, 1.0], fill: 0.25, rim: [0xa8b8ff, 0.6], vig: 0.26, bloom: 0.4, exp: 1.08 };
const SEP = (o = {}) => ({ ...DAY, sep: 0.85, ...o });
const SEPN = (o = {}) => ({ ...NIGHT, sep: 0.8, hemi: [0x8a8aa8, 0x403830, 1.2], ...o });

// ---------- Bausteine ----------
const YARD = [[-4, 9], [3, 11], [-7, 12], [6, 6], [1, 6]];
function yardKids(k, list = [mira, ...kids], face = 'grin') { list.forEach((a, i) => { const [x, z] = YARD[i % YARD.length]; place(a, [x + Math.sin(k * 3 + i) * 0.3, 0, z], look([x, 0, z], [-1, 0, 7.5]) , {}, i % 2 ? 'smile' : face); }); }
const ICHC = [-10.2, 0, 5.4];                                             // Zähl-Platz am Tank
function counting(t, open = true) { place(ich, ICHC, -Math.PI / 2 - 0.1, {}, 'grin'); coverEyes(ich); if (open) talk(ich, t); }
function shovelPose(k) { const p = [-1.5, 0, 2.7]; place(kaya, p, 1.87, {}, 'smile'); const ph = (k * 2.2) % 1; const sw = Math.sin(ph * Math.PI * 2);
  const { arms, torso } = kaya.userData; arms[0].rotation.set(-0.9 - 0.4 * sw, 0, 0.5); arms[1].rotation.set(-1.3 - 0.4 * sw, 0, -0.3); torso.rotation.x = 0.3 + 0.15 * sw;
  R.shovel.visible = true; const hand = wp(arms[1]).add(V([0, -0.5, 0])); R.shovel.position.copy(hand); R.shovel.rotation.set(-2.2 - 0.4 * sw, kaya.rotation.y, 0);
  R.doorDune.visible = true; R.doorDune.scale.set(2.2 - 0.4 * k, 1.3 - 0.35 * k, 1.5); R.doorDune.position.set(0, 0, 1.0);
  if (ph > 0.45) { R.shovelSand.visible = true; const u = (ph - 0.45) / 0.55; R.shovelSand.position.set(0.2 + u * 2.6, 1.0 + Math.sin(u * Math.PI) * 1.4, 2.6 + u * 1.2); R.shovelSand.scale.setScalar(1 - u * 0.5); } }
const morningDune = () => { R.doorDune.visible = true; R.doorDune.scale.set(2.2, 1.3, 1.5); R.doorDune.position.set(0, 0, 1.0); };
// Rückblende-Ort (nahe der Schule, westlich)
const FB = [-30, 0, 18];

// ---------- Shot-Plan ----------
const PL = [
  // 0 Meine Schule liegt in einer Wüste, die nachts wandert.
  [{ m: 'day', o: DAY, s(k) { yardKids(k); place(ich, [-1, 0, 8], Math.PI, { walk: k * 8 }, 'grin'); }, c: mv([42, 24, 58], [30, 15, 42], [0, 2, -3], [0, 2.5, -2], 44, { shadow: 60 }) },
   { m: 'day', o: DAY, s(k) { yardKids(k); walk(ich, [2, 0, 15], [1, 0, 10], k, 'grin', 8); }, c: mv([5, 1.6, 21], [4.2, 1.7, 18.5], [0, 3.6, -1], [0, 3.9, -2], 46, { shadow: 30 }) }],
  // 1 Jeden Morgen liegt eine neue Düne vor der Tür.
  [{ m: 'day', o: MORN, s() { morningDune(); }, c: mv([5.5, 2.4, 12], [4.2, 2.0, 9.2], [0, 1.0, 0.5], null, 46, { shadow: 16 }) },
   { m: 'day', o: MORN, s() { morningDune(); }, c: mv([-4.2, 0.6, 7.5], [-3.6, 0.6, 6.6], [0, 1.4, 0.2], [0, 1.2, 0.3], 46, { shadow: 10 }) }],
  // 2 Herr Kaya, unser Hausmeister, schaufelt dann den Eingang frei.
  [{ m: 'day', o: MORN, s(k) { shovelPose(k * 0.5); }, c: mv([2.8, 1.5, 5.6], [2.4, 1.45, 5.0], [-0.6, 1.0, 2.2], null, 46, { shadow: 12 }) },
   { m: 'day', o: MORN, s(k) { shovelPose(0.5 + k * 0.5); kaya.userData.setFace('grin'); }, c: faceCam(kaya, 1.5, -0.5, -0.1, 46) }],
  // 3 Sport heißt bei uns: Dünen runterrutschen.
  [{ m: 'day', o: DAY, s(k) { [ich, ...kids.slice(0, 3)].forEach((a, i) => slide(a, 33 - i * 1.5, 23 - i * 1.5, -2 + i * 2.2, Math.min(1, k * 0.9 + i * 0.05), 'grin')); },
     c: mv([22, H(22, 12) + 2.0, 12], [21, H(21, 11) + 1.8, 11], [28, H(28, 1) + 0.6, 1], [25, H(25, 1) + 0.5, 1], 46, { shadow: 25 }) },
   { m: 'day', o: DAY, s(k) { slide(ich, 30, 22, 0.2, 0.3 + 0.6 * k, 'grin'); slide(kids[0], 31.5, 23, 2.6, 0.2 + 0.6 * k, 'grin'); }, c: dyn(k => { const x = 30 - 8 * (0.3 + 0.6 * k); return { pos: V([x - 3.2, H(x - 3.2, 0.8) + 1.1, 0.8]), target: V([x, H(x, 0.2) + 0.7, 0.2]), fov: 46, shadow: 10 }; }) }],
  // 4 Nach Hause finden wir nur an Laternen entlang.
  [{ m: 'day', o: DUSK, s(k) { R.lightsOn(true, V([lanternX(30), 0, 30])); [ich, mira, kids[1]].forEach((a, i) => { const z = 22 + 8 * k + i * 1.4; walk(a, [lanternX(z - 1) + (i - 1) * 0.8, 0, z - 1], [lanternX(z) + (i - 1) * 0.8, 0, z], 0.5, 'smile', 6 + k * 8); }); },
     c: mv([lanternX(46) + 4, 4.5, 50], [lanternX(44) + 3.5, 3.8, 46], [lanternX(26), 1.5, 26], [lanternX(28), 1.2, 28], 44, { shadow: 30 }) },
   { m: 'day', o: DUSK, s(k) { R.lightsOn(true, V([lanternX(60), 0, 60])); [ich, mira, kids[1]].forEach((a, i) => { const z = 31 + 3 * k + i * 1.4; walk(a, [lanternX(z - 1) + (i - 1) * 0.8, 0, z - 1], [lanternX(z) + (i - 1) * 0.8, 0, z], 0.5, 'smile', 6 + k * 8); }); },
     c: mv([lanternX(27) + 1.2, 1.5, 27], [lanternX(27) + 1.1, 1.6, 27.8], [lanternX(36), 1.2, 36], [lanternX(38), 1.3, 38], 44, { shadow: 20 }) }],
  // 5 Doch letzten Dienstag haben wir in der Pause Verstecken gespielt.
  [{ m: 'day', o: DAY, s(k) { [mira, ...kids].forEach((a, i) => { const ang = i / 5 * Math.PI * 1.6 - 0.8; const p = [-6 + Math.sin(ang) * 2.4, 0, 8 + Math.cos(ang) * 2.4]; place(a, p, look(p, [-6, 0, 8]), {}, 'grin'); }); place(ich, [-6, 0, 7.6], 0.3, {}, 'grin'); ich.userData.arms[1].rotation.x = -1.3 * k; },
     c: mv([-1.5, 2.4, 14], [-2.5, 2.2, 13], [-6, 0.9, 8], null, 46, { shadow: 12 }) },
   { m: 'day', o: DAY, s(k) { [mira, ...kids].forEach((a, i) => { const ang = i / 5 * Math.PI * 1.6 - 0.8; const p0 = [-6 + Math.sin(ang) * 2.4, 0, 8 + Math.cos(ang) * 2.4]; const p1 = [-6 + Math.sin(ang) * 9, 0, 8 + Math.cos(ang) * 7]; run(a, p0, p1, k * 0.8, 'grin'); }); place(ich, [-6, 0, 7.6], 0.3, {}, 'grin'); },
     c: mv([-6.5, 5.5, 17], [-6.4, 6.5, 18], [-6, 0.5, 7], null, 46, { shadow: 16 }) }],
  // 6 Ich war dran.
  [{ m: 'day', o: DAY, s(k, t) { place(ich, [-6, 0, 7.6], 0.3, {}, 'grin'); ich.userData.arms[1].rotation.set(-1.1, 0, 0.6); }, c: faceCam(ich, 1.15, 0.25, 0.0, 44) }],
  // 7 Ich hab die Augen zugemacht und laut gezählt.
  [{ m: 'day', o: DAY, s(k, t) { counting(t); [mira, ...kids].forEach((a, i) => run(a, [-8, 0, 7 + i * 0.6], [-1 + i * 2.5, 0, 12 - i * 3], Math.min(1, k + 0.2), 'grin')); },
     c: mv([-14.5, 1.6, 9.5], [-14.2, 1.55, 8.9], [-9.5, 1.3, 5.6], [-8.5, 1.1, 6], 46, { shadow: 12 }) },
   { m: 'day', o: DAY, s(k, t) { counting(t); }, c: mv([-9.6, 1.5, 8.4], [-9.7, 1.45, 8.0], [-10.6, 1.0, 5.4], null, 46, { shadow: 8 }) }],
  // 8 Bis zwanzig.
  [{ m: 'day', o: DAY, s(k, t) { counting(t); }, c: mv([-8.0, 1.6, 6.9], [-8.2, 1.55, 6.7], [-10.4, 1.1, 5.4], null, 44, { shadow: 8 }) }],
  // 9 Als ich sie aufgemacht hab, war der Schulhof leer.
  [{ m: 'day', o: DAY, s(k) { place(ich, ICHC, -Math.PI / 2 - 0.1 + 1.8 * ease(k), {}, 'smile'); const a = Math.max(0, 1 - k * 2); ich.userData.arms.forEach((m, i) => { m.rotation.x = -2.15 * a; m.rotation.z = (i ? -0.5 : 0.5) * a; }); }, c: mv([-9.5, 1.3, 7.9], [-9.6, 1.28, 7.6], [-10.2, 1.1, 5.4], null, 46, { shadow: 6 }) },
   { m: 'day', o: DAY, s() {}, c: mv([-10, 1.5, 6], [-9.5, 1.5, 7.2], [4, 1, 9], [6, 1, 10], 50, { shadow: 30 }) }],
  // 10 Und hinter dem Zaun lag eine Düne, die vorher nicht da war.
  [{ m: 'day', o: DAY, s(k) { R.setCre(CR0[0], CR0[1]); place(ich, [-14.2, 0, -9.5], look([-14.2, 0, -9.5], [-3, 0, -28]), {}, 'nervous'); }, c: mv([-16.6, 1.5, -6.4], [-16.4, 1.55, -7.2], [-3, 3, -27], null, 46, { shadow: 30 }) },
   { m: 'day', o: DAY, s(k) { R.setCre(CR0[0], CR0[1]); }, c: mv([-12, 0.9, -11.5], [-11, 0.95, -12.2], [-3, 3.5, -28], null, 44, { shadow: 30 }) }],
  // 11 Herr Kaya ließ die Schaufel fallen.
  [{ m: 'day', o: DAY, s(k) { place(kaya, [-8, 0, 1.8], -2.4, {}, 'shocked'); R.setCre(CR0[0], CR0[1]); kaya.userData.arms[1].rotation.x = -0.4; R.shovel.visible = true; const e = Math.min(1, k * 1.6); R.shovel.position.set(-8.35 - 0.2 * e, 0.9 - 0.75 * e * e, 1.55 - 0.3 * e); R.shovel.rotation.set(0.2 + 1.2 * e * e, 0, 0.3); },
     c: mv([-10.4, 1.35, 0.4], [-10.2, 1.3, 0.6], [-8.1, 1.0, 1.8], null, 46, { shadow: 8 }) }],
  // 12 Er packte meinen Arm.
  [{ m: 'day', o: DAY, s(k) { place(ich, [-9.8, 0, 3.6], look([-9.8, 0, 3.6], [-9.0, 0, 2.6]), {}, 'scared'); place(kaya, [-9.0, 0, 2.6], look([-9.0, 0, 2.6], [-9.8, 0, 3.6]), {}, 'scared'); const e = ease(Math.min(1, k * 2)); kaya.userData.arms[1].rotation.set(-0.3 - 1.0 * e, 0, -0.35 * e); ich.userData.arms[0].rotation.x = -0.4 * e; },
     c: mv([-6.8, 1.4, 5.6], [-7.0, 1.4, 5.3], [-9.4, 0.95, 3.1], null, 46, { shadow: 8 }) }],
  // 13 „Zähl niemals laut in der Wüste.“
  [{ m: 'day', o: DAY, s(k, t) { place(kaya, [-9.0, 0, 2.6], -0.55, { lean: 0.25 }, 'grim'); place(ich, [-9.8, 0, 3.6], Math.PI + 0.6, {}, 'scared'); talk(kaya, t); kaya.userData.arms[1].rotation.set(-1.3, 0, -0.35); },
     c: faceCam(kaya, 0.95, 0.2, -0.12, 44) }],
  // 14 Einen nach dem anderen hab ich gefunden.
  [{ m: 'day', o: DAY, s(k) { walk(ich, [-8, 0, 10], [-3, 0, 12], k, 'grin', 9); }, c: mv([-1, 1.3, 15], [0, 1.3, 15.5], [-6, 1.0, 10.5], [-3, 1.0, 12], 46, { shadow: 12 }) }],
  // 15 Hinter dem Wassertank.
  [{ m: 'day', o: DAY, s() { crouch(kids[0], [TANK[0] - 1.6, 0, TANK[2] - 0.4], 1.2, 'grin'); place(ich, [TANK[0] + 1.6, 0, TANK[2] + 1.0], -2.0, {}, 'grin'); ich.userData.arms[1].rotation.x = -1.5; },
     c: mv([TANK[0] - 2.2, 1.0, TANK[2] + 2.8], [TANK[0] - 2.0, 1.0, TANK[2] + 2.6], [TANK[0] - 1.4, 0.6, TANK[2] - 0.4], null, 46, { shadow: 6 }) }],
  // 16 Unter der Treppe.
  [{ m: 'day', o: DAY, s() { crouch(kids[1], [STAIR_X - 0.05, 0, -2.7], Math.PI * 0.5 + 0.35, 'grin'); }, c: mv([STAIR_X + 5.0, 1.5, 2.2], [STAIR_X + 4.6, 1.45, 1.8], [STAIR_X, 1.5, -2.8], null, 50, { shadow: 10 }) }],
  // 17 Im Schulbus.
  [{ m: 'day', o: DAY, s() { const b = R.bus; b.updateMatrixWorld(true); const p = new THREE.Vector3(-0.55, 1.79, -0.76).applyMatrix4(b.matrixWorld); crouch(kids[2], [p.x, p.y, p.z], b.rotation.y - Math.PI / 2, 'grin'); kids[2].position.y = p.y - 0.55; kids[2].userData.torso.rotation.x = 0.1; kids[2].userData.head.rotation.x = 0; kids[2].userData.arms[1].rotation.set(-2.7, 0, 0.3); kids[2].userData.arms[0].rotation.set(-1.4, 0, 0.2); },
     c: dyn(k => { const b = R.bus; const p = new THREE.Vector3(-5.2 - 0.3 * k, 2.2, 0.4).applyMatrix4(b.matrixWorld); const q = new THREE.Vector3(0, 2.25, -0.7).applyMatrix4(b.matrixWorld); return { pos: p, target: q, fov: 46, shadow: 8 }; }) }],
  // 18 Nur Mira nicht.
  [{ m: 'day', o: DAY, s(k) { place(ich, [-2, 0, 10], 0.4 - 0.9 * ease(k), {}, 'nervous'); ich.userData.head.rotation.y = 0.4 - 0.8 * k; [kids[0], kids[1], kids[2]].forEach((a, i) => place(a, [-4.5 + i * 1.3, 0, 7.6 - (i % 2) * 0.5], 0.5, {}, 'smile')); }, c: faceCam(ich, 1.5, 0.5, 0.1, 46) }],
  // 19 Die Sonne ging unter.
  [{ m: 'day', o: DUSK, s() { R.setCre(CR1[0], CR1[1]); R.lightsOn(true); }, c: mv([30, 6, 40], [27, 5.2, 36], [-10, 3, -20], null, 44, { shadow: 60 }) }],
  // 20 Und die Düne kam näher.
  [{ m: 'day', o: DUSK, s(k) { R.setCre(CR1[0], CR1[1] + 0.8 * k); }, c: mv([-6.5, 1.3, -9.0], [-6.2, 1.35, -9.6], [-3, 3.0, -22], null, 44, { shadow: 30 }) }],
  // 21 Immer nur, wenn keiner hinsah.
  [{ m: 'day', o: DUSK, s(k) { R.setCre(CR1[0], CR1[1] + 0.8 + 1.4 * ease(Math.max(0, (k - 0.35) / 0.65))); [ich, ...kids.slice(0, 3)].forEach((a, i) => place(a, [-7.8 + i * 1.1, 0, -11.6 - (i % 2) * 0.5], 0.15 * (i - 1.5), {}, i ? 'nervous' : 'scared')); },
     c: mv([-6.6, 1.3, -8.4], [-6.5, 1.32, -8.7], [-5, 2.6, -18], null, 48, { shadow: 20 }) }],
  // 22 Dann sah ich es.
  [{ m: 'night', o: NIGHT, s() { night(); R.setCre(CRN[0], CRN[1]); R.setEyes(0); place(ich, [CRN[0] + 1.2, 0, FENCE.z0 + 0.8], Math.PI + 0.1, {}, 'shocked'); ich.userData.head.rotation.x = -0.35; }, c: faceCam(ich, 1.4, -0.3, -0.25, 46) }],
  // 23 Zwei Augen.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.setCre(CRN[0], CRN[1]); R.eyesAt(1, 1.1); R.setEyes(Math.min(1, k * 3), 0.6); }, c: mv([CRN[0] + 0.3, 6.6, CRN[1] + 6.5], [CRN[0] + 0.3, 6.6, CRN[1] + 5.9], [CRN[0], 6.4, CRN[1] + 0.6], null, 42, { shadow: 12 }) }],
  // 24 Ganz oben auf dem Kamm.
  [{ m: 'night', o: NIGHT, s() { night(); R.setCre(CRN[0], CRN[1]); R.eyesAt(1, 1.1); R.setEyes(1, 0.6); place(ich, [CRN[0] + 1.2, 0, FENCE.z0 + 0.8], Math.PI + 0.1, {}, 'scared'); }, c: mv([CRN[0] + 4.5, 1.4, FENCE.z0 + 4.5], [CRN[0] + 4.2, 1.5, FENCE.z0 + 4.0], [CRN[0], 5.2, CRN[1]], null, 46, { shadow: 25 }) }],
  // 25 Sie schauten zu mir.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.setCre(CRN[0], CRN[1]); R.eyesAt(1, 1.1); R.setEyes(1, 0.7); }, c: mv([CRN[0] + 0.6, 2.0, FENCE.z0 + 0.9], [CRN[0] + 0.5, 2.3, FENCE.z0 + 0.2], [CRN[0], 6.8, CRN[1] + 0.6], null, 40, { shadow: 12 }) }],
  // 26 Und duckten sich weg.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.setCre(CRN[0], CRN[1]); R.eyesAt(1 - ease(Math.min(1, k * 1.5)), 1.1); R.setEyes(1, 0.7); }, c: mv([CRN[0] + 0.3, 5.0, CRN[1] + 9], [CRN[0] + 0.3, 5.1, CRN[1] + 8.6], [CRN[0], 6.4, CRN[1] + 0.6], null, 40, { shadow: 12 }) }],
  // 27 Wie ein Kind hinter dem Sofa.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.setCre(CRN[0], CRN[1]); R.eyesAt(0.25 + 0.3 * Math.sin(Math.min(1, k * 1.3) * Math.PI), 1.1); R.setEyes(1, 0.6); }, c: mv([CRN[0] - 4, 3.0, CRN[1] + 11], [CRN[0] - 3.4, 3.1, CRN[1] + 10.4], [CRN[0], 6.3, CRN[1]], null, 42, { shadow: 16 }) }],
  // 28 Mitten im Hang lag Miras Schuh.
  [{ m: 'night', o: NIGHT, s() { night(); R.setCre(CRN[0], CRN[1]); R.shoe.visible = true; R.shoe.position.set(SHOE[0], HN(SHOE[0], SHOE[2]) - 0.02, SHOE[2]); R.shoe.rotation.set(-0.5, 0.8, 0.3); R.setPrints(TRAIL0, TRAIL1, 1, HN); },
     c: mv([SHOE[0] + 1.2, HN(SHOE[0], SHOE[2]) + 0.9, SHOE[2] + 1.8], [SHOE[0] + 1.0, HN(SHOE[0], SHOE[2]) + 0.8, SHOE[2] + 1.5], [SHOE[0], HN(SHOE[0], SHOE[2]) + 0.05, SHOE[2]], null, 44, { shadow: 5 }) }],
  // 29 Ihre Spur führte direkt in den Sand.
  [{ m: 'night', o: NIGHT, s() { night(); R.setCre(CRN[0], CRN[1]); R.shoe.visible = true; R.shoe.position.set(SHOE[0], HN(SHOE[0], SHOE[2]) - 0.02, SHOE[2]); R.shoe.rotation.set(-0.5, 0.8, 0.3); R.setPrints(TRAIL0, TRAIL1, 1, HN); place(ich, [TRAIL0[0] + 0.6, 0, TRAIL0[2] + 1.0], Math.PI - 0.15, {}, 'scared'); },
     c: dyn(k => { const t = 0.3 + 0.35 * ease(k); const x = TRAIL0[0] + (TRAIL1[0] - TRAIL0[0]) * t, z = TRAIL0[2] + (TRAIL1[2] - TRAIL0[2]) * t; const t2 = Math.min(1, t + 0.3); const x2 = TRAIL0[0] + (TRAIL1[0] - TRAIL0[0]) * t2, z2 = TRAIL0[2] + (TRAIL1[2] - TRAIL0[2]) * t2; return { pos: V([x + 0.9, HN(x, z) + 1.0, z + 1.5]), target: V([x2, HN(x2, z2), z2]), fov: 46, shadow: 6 }; }) }],
  // 30 Da hab ich es kapiert.
  [{ m: 'night', o: NIGHT, s() { night(); R.setCre(CRN[0], CRN[1]); place(ich, [TRAIL0[0] + 0.6, 0, TRAIL0[2] + 1.0], Math.PI - 0.15, {}, 'shocked'); }, c: faceCam(ich, 1.0, 0.2, 0.0, 44) }],
  // 31 Es hatte sich versteckt.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.setCre(CRN[0], CRN[1]); R.eyesAt(0.35, 1.1); R.setEyes(1, 0.5); }, c: mv([CRN[0] + 7, 2.2, CRN[1] + 12], [CRN[0] + 6.4, 2.2, CRN[1] + 11.4], [CRN[0], 5.0, CRN[1]], null, 44, { shadow: 20 }) }],
  // 32 Und es wollte gefunden werden.
  [{ m: 'night', o: NIGHT, s() { night(); R.setCre(CRN[0], CRN[1]); place(ich, [TRAIL0[0] + 0.6, 0, TRAIL0[2] + 1.0], Math.PI - 0.15, {}, 'grim'); }, c: faceCam(ich, 1.2, -0.35, 0.1, 44) }],
  // 33 Ich bin den Hang hochgerannt.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.setCre(CRN[0], CRN[1]); R.setPrints(TRAIL0, TRAIL1, 1, HN); run(ich, TRAIL0, TOPP, 0.1 + 0.85 * k, 'grim', HN); ich.userData.torso.rotation.x = 0.45; },
     c: dyn(k => { const t = 0.1 + 0.85 * k; const x = TRAIL0[0] + (TOPP[0] - TRAIL0[0]) * t, z = TRAIL0[2] + (TOPP[2] - TRAIL0[2]) * t; return { pos: V([x + 3.2, HN(x, z) + 1.0, z + 3.2]), target: V([x, HN(x, z) + 0.9, z]), fov: 46, shadow: 10 }; }) }],
  // 34 Oben hab ich so laut ich konnte gerufen:
  [{ m: 'night', o: NIGHT, s(k, t) { night(); R.setCre(CRN[0], CRN[1]); place(ich, [TOPP[0], HN(TOPP[0], TOPP[2]), TOPP[2]], Math.PI, {}, 'grim'); cupMouth(ich); },
     c: mv([TOPP[0] + 2.4, HN(TOPP[0], TOPP[2]) + 0.6, TOPP[2] + 3.0], [TOPP[0] + 2.1, HN(TOPP[0], TOPP[2]) + 0.7, TOPP[2] + 2.6], [TOPP[0], HN(TOPP[0], TOPP[2]) + 1.0, TOPP[2] - 0.5], null, 46, { shadow: 8 }) }],
  // 35 „Ich hab dich gefunden!“
  [{ m: 'night', o: NIGHT, s(k, t) { night(); R.setCre(CRN[0], CRN[1]); place(ich, [TOPP[0], HN(TOPP[0], TOPP[2]), TOPP[2]], Math.PI, {}, 'shocked'); cupMouth(ich); ich.userData.setMouthOpen(true); }, c: faceCam(ich, 1.0, 0.0, 0.05, 44, { shake: 0.6 }) }],
  // 36 Stille.
  [{ m: 'night', o: NIGHT, s() { night(); R.setCre(CRN[0], CRN[1]); place(ich, [TOPP[0], HN(TOPP[0], TOPP[2]), TOPP[2]], Math.PI, {}, 'nervous'); }, c: mv([CRN[0] + 16, 4, CRN[1] + 16], [CRN[0] + 15.6, 4, CRN[1] + 15.6], [CRN[0], 3.5, CRN[1]], null, 40, { shadow: 30 }) }],
  // 37 Dann hob sich die ganze Düne.
  [{ m: 'night', o: NIGHT, s(k) { night(); const e = ease(k); R.setCre(CRN[0], CRN[1], 1, e); R.eyesAt(0.4 * e, 1.1 + 0.8 * e); R.setEyes(e, 0.7); const p = [TOPP[0] + 0.3, 0, TOPP[2] + 1.0 + 4.5 * e]; place(ich, [p[0], Math.max(0, HN(p[0], p[2]) * (1 - e)), p[2]], Math.PI, {}, 'scared'); armsUp(ich, 0.6 * e); R.setBurst(V([CRN[0], 0, CRN[1]]), 0.15 + 0.2 * k, 8, 2); },
     c: mv([CRN[0] + 14, 2.0, CRN[1] + 17], [CRN[0] + 16, 1.6, CRN[1] + 20], [CRN[0], 5, CRN[1]], [CRN[0], 7, CRN[1]], 46, { shadow: 30, shake: 0.5 }) }],
  // 38 Riesig.
  [{ m: 'night', o: NIGHT, s() { night(); R.setCre(CRN[0], CRN[1], 1, 1); R.eyesAt(0.4, 1.9); R.setEyes(1, 0.8); place(ich, [TOPP[0] + 0.3, 0, CRN[1] + 9.5], Math.PI, {}, 'scared'); }, c: mv([CRN[0] + 1.2, 0.5, CRN[1] + 12.5], [CRN[0] + 1.1, 0.45, CRN[1] + 12.2], [CRN[0], 8.5, CRN[1]], [CRN[0], 9.0, CRN[1]], 54, { shadow: 30 }) }],
  // 39 Zwei Augen, direkt vor mir.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.setCre(CRN[0], CRN[1], 1, 1); R.eyesAt(0.4, 1.9); R.cre.updateMatrixWorld(); R.setEyes(1, 0.9); place(ich, [TOPP[0] + 0.3, 0, CRN[1] + 9.5], Math.PI, {}, 'scared'); },
     c: mv([CRN[0] + 1.4, 0.9, CRN[1] + 13.5], [CRN[0] + 1.3, 1.0, CRN[1] + 13.0], [CRN[0], 8.0, CRN[1] + 2], [CRN[0], 8.8, CRN[1] + 1], 54, { shadow: 20 }) }],
  // 40 Dann fiel sie in sich zusammen.
  [{ m: 'night', o: NIGHT, s(k) { night(); const e = ease(Math.min(1, k * 1.15)); R.setCre(CRN[0], CRN[1], 1, 1 - 1.15 * e); R.creBody.scale.y = Math.max(0.06, (1 + 0.9) * (1 - e)); R.eyesAt(0.4, 1.9 * (1 - e)); R.setEyes(1 - e, 0.8, e); R.setBurst(V([CRN[0], 0, CRN[1]]), 0.05 + 0.9 * k, 7, 12); place(ich, [TOPP[0] + 0.3, 0, CRN[1] + 9.5], Math.PI, {}, 'scared'); armsUp(ich, 0.5); },
     c: mv([CRN[0] + 15, 2.5, CRN[1] + 15], [CRN[0] + 16, 2.8, CRN[1] + 16.5], [CRN[0], 4.5, CRN[1]], [CRN[0], 2.5, CRN[1]], 46, { shadow: 30, shake: 0.4 }) }],
  // 41 Und in einer Mulde saß Mira.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.hollow.visible = true; R.hollow.position.set(CRN[0], 0, CRN[1]); sitSand(mira, [CRN[0], 0, CRN[1] + 0.3], 0.5, 'sleep', () => 0); place(ich, [CRN[0] + 1.5, 0.45, CRN[1] + 4.3], Math.PI + 0.3, {}, 'shocked'); },
     c: mv([CRN[0] + 3.5, 4.2, CRN[1] + 7.5], [CRN[0] + 3.2, 3.6, CRN[1] + 6.8], [CRN[0], 0.4, CRN[1] + 0.5], null, 46, { shadow: 12 }) }],
  // 42 Verschlafen.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.hollow.visible = true; R.hollow.position.set(CRN[0], 0, CRN[1]); sitSand(mira, [CRN[0], 0, CRN[1] + 0.3], 0.5, k < 0.45 ? 'sleep' : 'smile', () => 0); mira.userData.head.rotation.x = 0.25 * (1 - k); }, c: faceCam(mira, 1.0, 0.15, 0.05, 44) }],
  // 43 In der Hand eine alte, ausgeblichene Mütze.
  [{ m: 'night', o: NIGHT, s(k) { night(); R.hollow.visible = true; R.hollow.position.set(CRN[0], 0, CRN[1]); sitSand(mira, [CRN[0], 0, CRN[1] + 0.3], 0.5, 'smile', () => 0); const ar = mira.userData.arms[1]; ar.rotation.set(-1.1, 0, -0.2); mira.updateMatrixWorld(true); const hp = wp(ar).add(V([0, 0, 0])); const fw = V([Math.sin(0.5), 0, Math.cos(0.5)]);
      R.capOld.visible = true; R.capOld.position.copy(hp).addScaledVector(fw, 0.55).add(V([0, -0.08, 0])); R.capOld.rotation.set(-0.45, 0.5, 0.15); place(ich, [CRN[0] + 1.5, 0.45, CRN[1] + 4.3], Math.PI + 0.3, {}, 'nervous'); },
     c: mv([CRN[0] + 1.6, 1.4, CRN[1] + 4.0], [CRN[0] + 1.5, 1.35, CRN[1] + 3.8], [CRN[0], 0.9, CRN[1] + 1.0], null, 46, { shadow: 8 }) },
   { m: 'night', o: NIGHT, s(k) { night(); R.hollow.visible = true; R.hollow.position.set(CRN[0], 0, CRN[1]); sitSand(mira, [CRN[0], 0, CRN[1] + 0.3], 0.5, 'smile', () => 0); const ar = mira.userData.arms[1]; ar.rotation.set(-1.1, 0, -0.2); mira.updateMatrixWorld(true); const hp = wp(ar); const fw = V([Math.sin(0.5), 0, Math.cos(0.5)]);
      R.capOld.visible = true; R.capOld.position.copy(hp).addScaledVector(fw, 0.55).add(V([0, -0.08, 0])); R.capOld.rotation.set(-0.45, 0.5, 0.15); },
     c: dyn(k => { const p = R.capOld.position.clone(); return { pos: p.clone().add(V([0.55, 0.55 - 0.05 * k, 1.05 - 0.1 * k])), target: p.clone().add(V([-0.1, 0.1, 0])), fov: 44, shadow: 4 }; }) }],
  // 44 Herr Kaya hat sie lange angeschaut.
  [{ m: 'night', o: NIGHT, s() { night(); R.hollow.visible = true; R.hollow.position.set(CRN[0], 0, CRN[1]); const p = [CRN[0] + 3.2, 0.3, CRN[1] + 5.5]; place(kaya, p, Math.PI + 0.5, {}, 'sad'); kaya.userData.head.rotation.x = 0.35; const ar = kaya.userData.arms[1]; ar.rotation.set(-1.2, 0, -0.25); kaya.updateMatrixWorld(true);
      R.capOld.visible = true; const hp = wp(ar); R.capOld.position.copy(hp).add(V([Math.sin(kaya.rotation.y) * 0.62, -0.05, Math.cos(kaya.rotation.y) * 0.62])); R.capOld.rotation.set(-0.2, kaya.rotation.y + Math.PI, 0); },
     c: faceCam(kaya, 1.3, 0.25, -0.15, 44) }],
  // 45 Sie gehörte Emre.
  [{ m: 'day', o: SEP(), s(k) { place(emre, FB, 0.3, {}, 'grin'); emre.userData.arms[1].rotation.z = 2.4 * Math.min(1, k * 2); }, c: faceCam(emre, 1.2, 0.3, 0.05, 44) }],
  // 46 Seinem besten Freund.
  [{ m: 'day', o: SEP(), s() { place(emre, [FB[0] + 0.4, 0, FB[2]], -0.2, {}, 'grin'); place(kayaY, [FB[0] - 0.4, 0, FB[2]], 0.2, {}, 'grin'); kayaY.userData.arms[1].rotation.set(-0.3, 0, 1.0); emre.userData.arms[0].rotation.set(-0.3, 0, -1.0); },
     c: mv([FB[0] + 0.5, 1.2, FB[2] + 3.4], [FB[0] + 0.4, 1.15, FB[2] + 3.1], [FB[0], 0.75, FB[2]], null, 44, { shadow: 6 }) }],
  // 47 Vor dreißig Jahren haben sie hier Verstecken gespielt.
  [{ m: 'day', o: SEP(), s(k) { run(emre, [FB[0], 0, FB[2]], [FB[0] - 6, 0, FB[2] - 7], k, 'grin'); run(kayaY, [FB[0] + 1, 0, FB[2] + 1], [FB[0] - 4.5, 0, FB[2] - 5], k * 0.9, 'grin'); }, c: mv([FB[0] + 2.5, 1.6, FB[2] + 3.5], [FB[0] + 1.5, 1.5, FB[2] + 2.5], [FB[0] - 2.5, 0.7, FB[2] - 3], [FB[0] - 4, 0.7, FB[2] - 5], 46, { shadow: 14 }) },
   { m: 'day', o: SEP(), s(k) { crouch(emre, [FB[0] - 7, 0, FB[2] - 9], 0.8, 'grin'); }, c: mv([FB[0] - 4.5, 1.0, FB[2] - 6.2], [FB[0] - 4.8, 0.95, FB[2] - 6.6], [FB[0] - 7, 0.5, FB[2] - 9], null, 46, { shadow: 8 }) }],
  // 48 Kaya hat gezählt.
  [{ m: 'day', o: SEP(), s(k, t) { const l = R.lanterns[0]; place(kayaY, [FB[0] + 2, 0, FB[2] + 2], -0.9, {}, 'grin'); coverEyes(kayaY); talk(kayaY, t); }, c: faceCam(kayaY, 1.1, -0.3, 0.05, 44) }],
  // 49 In der Nacht ist die Wüste gewandert.
  [{ m: 'night', o: SEPN(), s(k) { R.setCre(FB[0] - 7 + 9 - 9 * k, FB[2] - 9 - 3 + 3 * k, 0.85); R.capOld.visible = k < 0.75; R.capOld.position.set(FB[0] - 7, 0.12, FB[2] - 7.2); R.capOld.rotation.set(0, 1, 0); R.setBurst(V([FB[0] - 7 + 9 - 9 * k, 0.5, FB[2] - 9]), 0.1 + 0.3 * k, 9, 3); },
     c: mv([FB[0] - 3, 2.2, FB[2] + 2], [FB[0] - 3.5, 2.0, FB[2] + 1.2], [FB[0] - 7, 1.5, FB[2] - 8], null, 46, { shadow: 25 }) }],
  // 50 Emre hat er nie gefunden.
  [{ m: 'night', o: SEPN(), s(k, t) { R.lightsOn(true, V([FB[0], 0, FB[2]])); walk(kayaY, [FB[0] - 4, 0, FB[2] - 4], [FB[0] - 5.5, 0, FB[2] - 6], k, 'cry', 6); cupMouth(kayaY); talk(kayaY, t); }, c: faceCam(kayaY, 1.5, 0.3, 0.05, 46) }],
  // 51 Seitdem geht Herr Kaya jeden Abend auf die höchste Düne.
  [{ m: 'day', o: DUSK, s(k) { R.lightsOn(true, V(HIGH)); const a = [HIGH[0] + 14, 0, HIGH[2] + 14], b = [HIGH[0] + 5.5, 0, HIGH[2] + 5.5]; walk(kaya, a, b, k * 0.5, 'sad', 7); },
     c: mv([HIGH[0] + 26, 4, HIGH[2] + 30], [HIGH[0] + 24, 4.6, HIGH[2] + 27], [HIGH[0] + 4, 12, HIGH[2] + 4], null, 44, { shadow: 40 }) },
   { m: 'day', o: DUSK, s(k) { R.lightsOn(true, V(HIGH)); const a = [HIGH[0] + 5, 0, HIGH[2] + 5], b = [HIGH[0] + 1.8, 0, HIGH[2] + 1.8]; walk(kaya, a, b, k, 'sad', 6); R.capOld.visible = false; },
     c: dyn(k => { const x = HIGH[0] + 5 - 3.2 * k; return { pos: V([x + 2.2, H(x + 2.2, x - HIGH[0] + HIGH[2] + 2.8) + 1.4, x - HIGH[0] + HIGH[2] + 2.8]), target: V([x - 0.2, H(x, x - HIGH[0] + HIGH[2]) + 1.4, x - HIGH[0] + HIGH[2]]), fov: 46, shadow: 10 }; }) }],
  // 52 Und sagt leise: „Ich hab dich gefunden.“
  [{ m: 'day', o: DUSK, s(k, t) { R.lightsOn(true, V(HIGH)); const p = [HIGH[0] + 1.6, 0, HIGH[2] + 1.6]; place(kaya, p, Math.PI + 0.785, {}, 'tearsmile'); kaya.userData.head.rotation.x = 0.3; talk(kaya, t, k > 0.35); }, c: faceCam(kaya, 1.25, -0.3, -0.15, 44) },
   { m: 'day', o: DUSK, s(k) { R.lightsOn(true, V(HIGH)); const p = [HIGH[0] + 1.6, 0, HIGH[2] + 1.6]; place(kaya, p, Math.PI + 0.785, {}, 'tearsmile'); kaya.userData.head.rotation.x = 0.35;
      const ex = HIGH[0] - 0.5, ez = HIGH[2] - 0.5; R.setCre(ex, ez, 0.26); R.creBody.visible = false; R.cre.rotation.y = -3 * Math.PI / 4; R.eyesAt(1, 1); R.cre.position.y = H(ex, ez) - 7.0 * 0.26 + 0.05; R.highL.visible = false; R.setEyes(1, 0.45, Math.max(0, (k - 0.45) / 0.5)); },
     c: mv([HIGH[0] - 3.4, H(HIGH[0], HIGH[2]) + 1.0, HIGH[2] - 3.4], [HIGH[0] - 3.0, H(HIGH[0], HIGH[2]) + 1.05, HIGH[2] - 3.0], [HIGH[0] + 0.8, H(HIGH[0], HIGH[2]) + 0.6, HIGH[2] + 0.8], null, 46, { shadow: 8 }) }],
];

// ---------- Zeiten: Satz i läuft vom eigenen Start bis zum Start des nächsten Satzes ----------
const sents = TL.sentences; if (sents.length !== PL.length) throw new Error(`Sätze ${sents.length} != Plan ${PL.length}`);
export const SHOTS = [];
PL.forEach((list, i) => { const a = i === 0 ? 0 : sents[i].start - 0.04, b = i + 1 < sents.length ? sents[i + 1].start - 0.04 : TL.duration;
  list.forEach((sh, j) => SHOTS.push({ ...sh, t0: a + (b - a) * j / list.length, t1: a + (b - a) * (j + 1) / list.length, sent: i, idx: j })); });
window.SHOTS_INFO = () => SHOTS.map(s => [s.t0, s.t1, s.sent, s.idx]);
window.renderFrame = (n) => {
  const t = n / 30; let sh = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = Math.min(1, Math.max(0, (t - sh.t0) / (sh.t1 - sh.t0)));
  W.reset();
  sh.s?.(k, t);
  const m = E.setMode(sh.m, sh.o || {});
  const c = sh.c(k);
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.HN = HN; window.ready = true;
