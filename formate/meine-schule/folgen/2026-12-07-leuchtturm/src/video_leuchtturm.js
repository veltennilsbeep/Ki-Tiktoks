// Video „Meine Schule ist ein Leuchtturm“ – Staging + Kamera pro Einstellung, Timing aus leuchtturm/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, R1, FLOOR, CEIL, GAL, LB, LAMP_Y, PLAT, JETTY, BOAT, STAIR, ARCH, WIN_A, FINN_WIN, wave } from './world_leuchtturm.js';
import { pose } from './avatar.js';

const E = await createEngine();
const TL = await (await fetch('/leuchtturm/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, finn, jensen, lars, vater, kids } = R;
const FL = new THREE.PointLight(0xffe2b8, 0, 7, 1.5); E.scene.add(FL);          // Aufheller pro Einstellung

// ---------- Helfer ----------
const V = (a) => new THREE.Vector3(...a);
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const mv = (p0, p1, t0, t1, fov = 46, o = {}) => k => { const e = ease(k); return { pos: V(p0).lerp(V(p1 || p0), e), target: V(t0).lerp(V(t1 || t0), e), fov: Array.isArray(fov) ? fov[0] + (fov[1] - fov[0]) * e : fov, ...(typeof o === 'function' ? o(k) : o) }; };
const dyn = (f) => k => f(k);
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
const sc = a => a.userData.sc;
function place(a, p, ry = 0, ps = {}, face) { a.visible = true; a.position.set(p[0], p[1], p[2]); a.rotation.set(0, ry, 0); pose(a, ps); if (face) a.userData.setFace(face); return a; }
const look = (p, q) => Math.atan2(q[0] - p[0], q[2] - p[2]);
const headW = a => { a.updateMatrixWorld(true); return wp(a.userData.head).add(V([0, 0.2 * sc(a), 0])); };
const talk = (a, t, on = true) => a.userData.setMouthOpen(on && Math.sin(t * 22) > -0.2);
function walk(a, p0, p1, k, face, speed = 9, amp = 0.6) { const x = p0[0] + (p1[0] - p0[0]) * k, y = p0[1] + (p1[1] - p0[1]) * k, z = p0[2] + (p1[2] - p0[2]) * k; return place(a, [x, y, z], look(p0, p1), { walk: k * speed, amp }, face); }
const faceCam = (a, d = 1.0, side = 0.35, up = 0.05, fov = 44, o = {}) => dyn(k => { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]);
  return { pos: h.clone().addScaledVector(fw, d - 0.08 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: h.clone().add(V([0, -0.04, 0])), fov, shadow: 6, ...o }; });
const polar = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
const armsUp = (a, v = 1) => a.userData.arms.forEach((m, i) => { m.rotation.x = -2.9 * v; m.rotation.z = (i ? 0.15 : -0.15) * v; });
const wave1 = (a, t, amt = 1) => { const m = a.userData.arms[1]; m.rotation.set(0, 0, 2.5 * amt + 0.3 * Math.sin(t * 12) * amt); };

// ---------- Klassenzimmer ----------
const SEATY = (a) => FLOOR + 0.45 - 1.5 * S * sc(a);
function seat(a, d, face = 'smile', o = {}) { const [x, z] = R.DESKS[d]; place(a, [x, SEATY(a), z + 0.67], Math.PI, { sit: true, desk: true, ...o }, face); return a; }
const SEATS = [[kids[0], 0], [kids[1], 2], [kids[2], 3], [kids[3], 6], [ich, 4], [finn, 5]];
function classKids(face = 'smile', skip = []) { SEATS.forEach(([a, d], i) => { if (!skip.includes(a)) seat(a, d, Array.isArray(face) ? face[i % face.length] : face); }); }
function teacher(face = 'smile', p = [-0.4, FLOOR, -3.7], ry = 0.15) { return place(jensen, p, ry, {}, face); }
const WA = WIN_A[FINN_WIN];                                                      // Finns Fenster (Richtung)
const WIN_IN = polar(WA, 4.35, FLOOR);                                          // Standplatz vor dem Fenster
const FINN_SEAT = () => { const [x, z] = R.DESKS[5]; return [x, FLOOR, z + 0.67]; };
const winView = (a, r0 = 2.2, k = 0) => ({ pos: V(polar(a, r0 + 0.4 * k, FLOOR + 1.75)), target: V(polar(a, 40, FLOOR - 6)), fov: 50, shadow: 8 });

// ---------- Licht-Modi ----------
const DAY = { skyTop: 0x3a8ae0, skyHor: 0xd8ecf8, fog: 0xcfe2f0, fogD: 0.0032, key: [0xfff0d8, 2.9, [-0.5, 0.75, 0.6]], hemi: [0xdcecff, 0x8a9aa0, 1.1], clouds: true, sat: 1.12 };
const INSIDE = { ...DAY, key: [0xfff0d8, 2.4, [-0.4, 0.55, 0.7]], hemi: [0xeef4ff, 0xb8a890, 1.25], fogD: 0.004 };
const STORM = { skyTop: 0x2a323e, skyHor: 0x55606a, fog: 0x4a545e, fogD: 0.011, key: [0xc8d4e0, 0.9, [-0.4, 0.8, 0.4]], hemi: [0x9aa8b8, 0x3a3a40, 0.95], fill: 0.25, rim: [0xb8c8e0, 0.4], env: 0.4, clouds: false, stars: false, vig: 0.26, bloom: 0.3, exp: 1.0, sat: 0.95, con: 1.07 };
const CLASS_STORM = { ...STORM, hemi: [0xdde4f0, 0x8a7a68, 1.1], key: [0xc8d4e0, 0.8, [-0.4, 0.6, 0.6]], fogD: 0.012 };
const DARKIN = { skyTop: 0x0a1222, skyHor: 0x1c2840, fog: 0x141c2c, fogD: 0.012, key: [0x8aa4e0, 0.7, [0.6, 0.5, 0.3]], hemi: [0x6a7cb8, 0x1c1c2c, 0.75], fill: 0.12, rim: [0x9ab0ff, 0.45], env: 0.25, clouds: false, stars: false, vig: 0.32, bloom: 0.4, exp: 1.1, sat: 0.95, con: 1.08 };
const NSEA = { skyTop: 0x060a16, skyHor: 0x1a2438, fog: 0x121a2a, fogD: 0.0075, key: [0x8aa0d8, 1.0, [0.4, 0.8, -0.3]], hemi: [0x4a5a88, 0x101018, 0.75], fill: 0.15, rim: [0xa8b8ff, 0.55], env: 0.3, clouds: false, stars: false, vig: 0.28, bloom: 0.5, exp: 1.08, sat: 1.0, con: 1.07 };
const GALN = { ...NSEA, hemi: [0x5a6a98, 0x1a1a28, 0.95], key: [0x9ab0e0, 1.2, [0.3, 0.8, 0.6]] };
const DAWN = { skyTop: 0x6a8ad0, skyHor: 0xffc8a0, fog: 0xf0d0c0, fogD: 0.004, key: [0xffc890, 2.4, [0.85, 0.3, 0.4]], hemi: [0xd8d0f0, 0x8a8090, 1.05], fill: 0.3, rim: [0xffd8b0, 0.6], env: 0.6, clouds: true, stars: false, vig: 0.2, bloom: 0.28, exp: 1.0, sat: 1.1, con: 1.05 };
const SEP = (o = {}) => ({ ...DAY, sep: 0.82, ...o });
const SEPN = (o = {}) => ({ ...NSEA, sep: 0.75, hemi: [0x8a8aa8, 0x403830, 1.15], key: [0xb8b8d8, 1.3, [0.4, 0.8, -0.3]], ...o });
const flashAt = (k, at, len = 0.12) => (k > at && k < at + len) ? 1 - Math.abs((k - at) / len * 2 - 1) : 0;

// ---------- Außen-Helfer ----------
const BEAM_DIR = WA - Math.PI / 2;                                              // Strahl Richtung Finns Fenster / Meer
const CRE = polar(WA, 58, 0);                                                    // Position des Dings
const creRy = Math.atan2(-CRE[0], -CRE[2]);
function boatAt(z, t, amp = 0.15) { R.placeBoat(BOAT[0], z, Math.PI, t, amp); R.boat.updateMatrixWorld(true); }
const onBoat = (lx, lz) => { const p = new THREE.Vector3(lx, 1.29, lz).applyMatrix4(R.boat.matrixWorld); return [p.x, p.y, p.z]; };
function boatKids(t, face = 'grin') { [[kids[0], -0.6, 0.6], [kids[1], 0.6, 0.2], [kids[3], -0.5, -0.4]].forEach(([a, x, z], i) => place(a, onBoat(x, z), Math.PI + 0.3 * (i - 1), {}, i % 2 ? 'smile' : face)); place(ich, onBoat(0, 1.9), Math.PI, {}, 'grin'); }
const galPos = (a, r = 5.8) => polar(a, r, GAL);
const LARS_P = [0.9, LB + 0.11, 2.0];

// ---------- Shot-Plan ----------
const PL = [
  // 0 Meine Schule ist ein Leuchtturm.
  [{ m: 'day', o: DAY, sea: 0.15, s(k, t) { boatAt(46 - 6 * k, t); boatKids(t); R.lamp(0.6, t * 0.6, 0); }, c: mv([62, 30, 80], [52, 26, 66], [0, 24, 0], [0, 25, 2], 44, { shadow: 70 }) },
   { m: 'day', o: DAY, sea: 0.15, s(k, t) { boatAt(40 - 4 * k, t); boatKids(t); R.lamp(0.6, t * 0.6, 0); }, c: mv([9, 1.8, 34], [8.2, 2.1, 31], [0, 30, 0], [0, 31, 0], 52, { shadow: 50 }) }],
  // 1 Mitten im Meer.
  [{ m: 'day', o: DAY, sea: 0.18, s(k, t) { boatAt(36, t); }, c: mv([-115, 42, 150], [-108, 40, 140], [0, 16, 0], null, 40, { shadow: 80 }) }],
  // 2 Zur Schule fahren wir mit dem Fischerboot.
  [{ m: 'day', o: DAY, sea: 0.18, s(k, t) { boatAt(36 - 5 * k, t); boatKids(t); }, c: dyn(k => { const z = 36 - 5 * k; return { pos: V([9.5, 2.4, z - 4.5]), target: V([BOAT[0], 1.9, z + 0.5]), fov: 46, shadow: 14 }; }) }],
  // 3 Jede Klasse hat ein eigenes Stockwerk.
  [{ m: 'day', o: DAY, sea: 0.15, s() { R.towerWins.forEach(w => w.material = R.mats.glow); }, c: mv([14, 6, 20], [14, 20, 20], [0, 8, 0], [0, 26, 0], 48, { shadow: 40 }) },
   { m: 'day', o: { ...INSIDE, fogD: 0.002 }, noSea: true, s(k) { const kk = 30 + 14 * k; const p = R.stairPos(kk, 2.1); walk(kids[1], p, R.stairPos(kk + 1.5, 2.1), 0.5, 'smile', 6 + 8 * k); kids[1].rotation.y = R.stairDir(kk); },
     c: dyn(k => { const kk = 30 + 14 * k; const p = R.stairPos(kk - 5, 2.0); const q = R.stairPos(kk + 1, 2.0); return { pos: V([p[0], p[1] + 1.6, p[2]]), target: V([q[0], q[1] + 1.0, q[2]]), fov: 52, shadow: 8 }; }) }],
  // 4 Wir sind ganz oben.
  [{ m: 'day', o: DAY, sea: 0.15, s(k, t) { const a = WIN_A[0]; place(ich, polar(a, 4.6, FLOOR), a, {}, 'grin'); wave1(ich, t); },
     c: mv(polar(WIN_A[0], 9.4, FLOOR + 2.0), polar(WIN_A[0], 8.8, FLOOR + 1.9), polar(WIN_A[0], 4.6, FLOOR + 1.45), null, 34, { shadow: 12 }) }],
  // 5 Zweihundert Stufen.
  [{ m: 'day', o: { ...INSIDE, fogD: 0.002 }, noSea: true, s(k) { [kids[0], ich, finn].forEach((a, i) => { const kk = 26 + i * 4 + 6 * k; const p = R.stairPos(kk, 2.0); place(a, p, R.stairDir(kk), { walk: k * 8 + i, amp: 0.5 }, i === 1 ? 'nervous' : 'smile'); a.userData.torso.rotation.x = 0.2; }); },
     c: mv([STAIR[0] + 0.3, 1.3, STAIR[2] + 0.2], [STAIR[0] + 0.3, 1.6, STAIR[2] + 0.2], [STAIR[0] + 0.1, 40, STAIR[2] - 0.4], [STAIR[0] - 0.2, 40, STAIR[2] - 0.3], 72, { shadow: 12 }) }],
  // 6 Pause machen wir draußen auf dem Balkon.
  [{ m: 'day', o: DAY, sea: 0.15, s(k, t) { [[kids[0], 0.15], [kids[1], 0.55], [kids[2], 0.95], [ich, 0.35]].forEach(([a, ang], i) => { const p = galPos(ang + Math.sin(t + i) * 0.03, 5.4 + (i % 2) * 0.8); place(a, p, ang + Math.PI * 0.5 * (i % 2 ? 1 : -1), { walk: t * 6 * (i % 2), amp: 0.4 }, i === 3 ? 'grin' : 'smile'); }); place(finn, galPos(0.75, 6.5), 0.75, {}, 'smile'); },
     c: mv(polar(-0.55, 6.6, GAL + 1.7), polar(-0.48, 6.6, GAL + 1.8), polar(0.6, 5.6, GAL + 0.6), null, 50, { shadow: 14 }) }],
  // 7 Wer da was fallen lässt, sieht es nie wieder.
  [{ m: 'day', o: DAY, sea: 0.15, s(k) { const a = 0.6; const p = galPos(a, 6.7); place(kids[2], p, a, { lean: 0.35 }, k > 0.5 ? 'shocked' : 'smile'); kids[2].userData.arms[1].rotation.x = -1.6; R.ball.visible = true; R.ball.scale.setScalar(1); const e = Math.max(0, k - 0.45) / 0.55; const hp = polar(a, 7.4 + e * 0.3, GAL + 1.25 - 2.5 * e * e); R.ball.position.set(...hp); },
     c: mv(polar(0.95, 5.6, GAL + 1.5), polar(0.92, 5.5, GAL + 1.45), polar(0.6, 7.0, GAL + 1.1), null, 46, { shadow: 8 }) },
   { m: 'day', o: DAY, sea: 0.15, s(k) { const a = 0.6; R.ball.visible = k < 0.85; const e = k / 0.85; const p = polar(a, 7.7 + e * 7.5, GAL - 0.5 - (GAL + 0.5) * e * e); R.ball.position.set(...p); R.ball.scale.setScalar(2); R.setSplash(V(polar(a, 15.2, 0.1)), (k - 0.83) / 0.17 * 0.9, 1.6); },
     c: mv(polar(0.6, 7.25, GAL + 1.8), polar(0.6, 7.3, GAL + 1.75), polar(0.6, 15, 0), null, 54, { shadow: 30 }) }],
  // 8 Nur die Tür zum Lampenraum ist immer abgeschlossen.
  [{ m: 'day', o: DAY, sea: 0.15, s(k) { walk(kids[3], galPos(-0.5, 5.3), galPos(0.4, 5.3), k, 'smile', 6); kids[3].rotation.y += 0; },
     c: mv([2.6, GAL + 1.4, 6.6], [2.2, GAL + 1.35, 6.2], [0, GAL + 1.0, 3.4], null, 46, { shadow: 8 }) },
   { m: 'day', o: DAY, sea: 0.15, s() {}, c: mv([0.55, GAL + 1.15, 4.35], [0.5, GAL + 1.1, 4.15], [0.25, GAL + 0.85, 3.5], null, 42, { shadow: 4 }) }],
  // 9 Seit siebzig Jahren.
  [{ m: 'day', o: DAY, sea: 0.15, s() {}, c: mv([-0.7, GAL + 0.55, 5.4], [-0.6, GAL + 0.6, 4.9], [0, GAL + 1.15, 3.4], null, 44, { shadow: 6 }) }],
  // 10 Und Frau Jensen sagt jeden Tag dasselbe:
  [{ m: 'inside', o: INSIDE, sea: 0.15, s(k, t) { classKids('smile'); teacher('smile'); talk(jensen, t); R.classLights(true); jensen.userData.arms[1].rotation.x = -1.2; },
     c: mv([-2.2, FLOOR + 2.4, 3.9], [-2.0, FLOOR + 2.3, 3.6], [0.3, FLOOR + 1.2, -3.2], null, 54, { shadow: 10 }) },
   { m: 'inside', o: INSIDE, sea: 0.15, s(k, t) { classKids('smile'); teacher('grim', [-0.4, FLOOR, -3.7], 0.15 + 0.2 * k); R.classLights(true); }, c: faceCam(jensen, 1.6, 0.4, -0.1, 46) }],
  // 11 „Wenn das Licht ausgeht, schaut niemals aufs Meer.“
  [{ m: 'inside', o: INSIDE, sea: 0.15, s(k, t) { classKids('smile'); teacher('grim', [-0.4, FLOOR, -3.7], 0.35, { lean: 0.15 }); talk(jensen, t); R.classLights(true); }, c: faceCam(jensen, 0.95, 0.15, -0.08, 44) },
   { m: 'inside', o: INSIDE, sea: 0.2, s() { classKids('smile'); R.classLights(true); }, c: dyn(k => winView(WA, 2.4, k)) }],
  // 12 Doch letzten Freitag kam ein Sturm.
  [{ m: 'day', o: STORM, sea: 0.75, rain: 1, s(k, t) { R.lamp(1, t * 1.2 + 1, 0.6); boatAt(60, t, 0.75); R.boat.visible = false; }, c: mv([48, 14, 58], [44, 13, 52], [0, 22, 0], null, 46, k => ({ shadow: 70, flash: flashAt(k, 0.6, 0.16) })) },
   { m: 'inside', o: CLASS_STORM, sea: 0.75, rain: 1, s(k) { classKids(['nervous', 'smile']); teacher('smile'); R.classLights(true); }, c: dyn(k => { const v = winView(WA, 2.0, k); v.pos = V([-2.0 + 0.1 * k, FLOOR + 1.9, 3.2]); v.target = V(polar(WA, 5, FLOOR + 1.2)); v.fov = 54; return v; }) }],
  // 13 Mitten in Mathe gab es einen Knall.
  [{ m: 'inside', o: CLASS_STORM, sea: 0.75, rain: 1, s(k) { const f = k > 0.3 ? 'shocked' : 'smile'; classKids(f); teacher(f); R.classLights(true); if (k > 0.3) SEATS.forEach(([a]) => a.userData.head.rotation.y = 0.5); },
     c: mv([1.0, FLOOR + 1.6, -3.3], [1.05, FLOOR + 1.6, -3.25], [0.4, FLOOR + 0.9, 1.6], null, 54, k => ({ shadow: 10, flash: flashAt(k, 0.25, 0.25), shake: k > 0.3 ? 0.6 : 0 })) }],
  // 14 Und alle Lichter gingen aus.
  [{ m: 'inside', o: CLASS_STORM, sea: 0.75, rain: 1, s(k) { classKids('scared'); teacher('scared'); R.classLights(k < 0.4); },
     c: mv([0.2, FLOOR + 2.8, 3.2], [0.2, FLOOR + 2.9, 3.0], [-1.2, CEIL - 0.6, -0.8], null, 50, k => ({ shadow: 10, dark: k >= 0.4 })) }],
  // 15 Auch oben in der Lampe.
  [{ m: 'day', o: STORM, sea: 0.75, rain: 1, s(k, t) { const on = k < 0.35 ? 1 : 0; R.lamp(on, 1.6 + t * 0.3, on * 0.6); }, c: mv([6, GAL + 4, 12], [5.6, GAL + 3.8, 11.4], [0, LAMP_Y, 0], null, 44, k => ({ shadow: 20, dark: k >= 0.35 })) }],
  // 16 Es war stockdunkel.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s() { classKids('scared'); teacher('scared'); }, c: mv([-2.4, FLOOR + 1.8, 3.4], [-2.2, FLOOR + 1.75, 3.1], [0.5, FLOOR + 1.0, -1.0], null, 52, { shadow: 10 }) }],
  // 17 „Augen auf den Boden“, flüsterte Frau Jensen.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k, t) { classKids('scared'); teacher('grim', [-0.4, FLOOR, -3.4], 0.2, { lean: 0.2 }); talk(jensen, t, k < 0.7); FL.intensity = 1.2; FL.position.set(-0.2, FLOOR + 2.2, -2.0); }, c: faceCam(jensen, 0.9, -0.2, -0.05, 44) },
   { m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k) { classKids(['nervous', 'scared']); SEATS.forEach(([a]) => a.userData.head.rotation.x = 0.55 * ease(Math.min(1, k * 2))); }, c: mv([-1.0, FLOOR + 1.6, -2.6], [-1.1, FLOOR + 1.55, -2.4], [0.4, FLOOR + 0.8, 1.6], null, 52, { shadow: 8 }) }],
  // 18 Dann hörte ich es.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k) { classKids('scared'); ich.userData.setFace('nervous'); ich.userData.head.rotation.y = -0.4 * ease(k); ich.userData.head.rotation.x = 0.2; FL.intensity = 0.8; FL.position.set(0.3, FLOOR + 1.8, 0.0); }, c: faceCam(ich, 0.85, -0.15, 0.02, 44) }],
  // 19 Ein Singen.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k, t) { classKids('scared'); R.setLights(0.25, WA, 60, 0, t, 0.75); }, c: dyn(k => winView(WA, 2.6, k)) }],
  // 20 Draußen, vom Wasser.
  [{ m: 'night', o: NSEA, sea: 0.75, rain: 1, s(k, t) { R.setLights(0.55, WA, 45, 0.05 * k, t, 0.75, 0.7); }, c: mv(polar(WA, 34, 1.6), polar(WA, 33, 1.7), polar(WA, 80, 0.8), null, 44, { shadow: 30 }) }],
  // 21 Finn ist aufgestanden.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k) { classKids('scared', [finn]); const p = FINN_SEAT(); if (k < 0.35) seat(finn, 5, 'grim'); else place(finn, [p[0], FLOOR, p[2] - 0.15 * (k - 0.35)], Math.PI + 1.2 * ease((k - 0.35) / 0.65), {}, 'grim'); FL.intensity = 0.8; FL.position.set(2.0, FLOOR + 2.0, 2.4); },
     c: mv([-0.2, FLOOR + 1.3, 2.9], [-0.25, FLOOR + 1.35, 2.75], [1.6, FLOOR + 1.0, 1.0], null, 50, { shadow: 8 }) }],
  // 22 Er ging zum Fenster.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k, t) { classKids('scared', [finn]); const p0 = FINN_SEAT(); walk(finn, [p0[0] + 0.3, FLOOR, p0[2]], [WIN_IN[0] - 0.5, FLOOR, WIN_IN[2] - 0.15], k * 0.8, 'grim', 6, 0.35); R.setLights(0.25, WA, 60, 0, t, 0.75); },
     c: mv([-1.2, FLOOR + 2.0, 3.0], [-1.0, FLOOR + 2.0, 3.1], [3.0, FLOOR + 1.1, 1.4], [3.6, FLOOR + 1.2, 1.5], 50, { shadow: 8 }) }],
  // 23 Ich hab ihn am Ärmel gepackt.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k) { const fp = [WIN_IN[0] - 0.9, FLOOR, WIN_IN[2] - 0.3]; place(finn, fp, WA - 0.1, {}, 'grim'); const ip = [fp[0] - 0.75, FLOOR, fp[2] + 0.55]; place(ich, ip, look(ip, fp), {}, 'scared'); const e = ease(Math.min(1, k * 1.6)); ich.userData.arms[1].rotation.set(-1.35 * e, 0, -0.15 * e); FL.intensity = 1.0; FL.position.set(fp[0] - 1.2, FLOOR + 2.0, fp[2] + 1.6); },
     c: mv([WIN_IN[0] - 0.6, FLOOR + 1.45, WIN_IN[2] + 1.9], [WIN_IN[0] - 0.65, FLOOR + 1.4, WIN_IN[2] + 1.75], [WIN_IN[0] - 1.25, FLOOR + 0.95, WIN_IN[2] - 0.05], null, 50, { shadow: 6 }) }],
  // 24 Er hat sich losgerissen.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k) { const fp = [WIN_IN[0] - 0.9 + 0.5 * ease(k), FLOOR, WIN_IN[2] - 0.3 + 0.15 * ease(k)]; place(finn, fp, WA - 0.1, {}, 'grim'); finn.userData.arms[0].rotation.set(0.6 * Math.sin(Math.min(1, k * 2) * Math.PI), 0, -0.4); const ip = [WIN_IN[0] - 1.65, FLOOR, WIN_IN[2] + 0.25]; place(ich, ip, look(ip, fp) + 0.3 * k, {}, 'shocked'); ich.userData.torso.rotation.x = -0.15 * k; ich.userData.arms[1].rotation.x = -1.3 * (1 - k); FL.intensity = 1.0; FL.position.set(WIN_IN[0] - 2.2, FLOOR + 2.0, WIN_IN[2] + 1.4); },
     c: mv([WIN_IN[0] - 1.1, FLOOR + 1.3, WIN_IN[2] + 1.8], [WIN_IN[0] - 1.15, FLOOR + 1.32, WIN_IN[2] + 1.7], [WIN_IN[0] - 1.0, FLOOR + 1.0, WIN_IN[2] - 0.1], null, 52, k => ({ shadow: 6, shake: 0.4 })) }],
  // 25 Ich hab nur auf seine Brille geschaut.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s() { const fp = [WIN_IN[0] - 0.4, FLOOR, WIN_IN[2] - 0.15]; place(finn, fp, WA - 0.1, {}, 'grim'); const ip = [WIN_IN[0] - 1.65, FLOOR, WIN_IN[2] + 0.25]; place(ich, ip, look(ip, fp) - 0.25, {}, 'nervous'); ich.userData.head.rotation.x = 0.25; FL.intensity = 1.0; FL.position.set(ip[0] - 0.4, FLOOR + 1.8, ip[2] + 1.3); },
     c: faceCam(ich, 0.95, 0.2, 0.0, 44) }],
  // 26 Darin spiegelte sich das Meer.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k) { const fp = [WIN_IN[0] - 0.4, FLOOR, WIN_IN[2] - 0.15]; place(finn, fp, WA + Math.PI - 0.1, {}, 'grim'); R.lensM.opacity = Math.min(1, 0.4 + k); },
     c: faceCam(finn, 0.95, 0.08, 0.02, 34, { shadow: 4 }) }],
  // 27 Hunderte kleine Lichter.
  [{ m: 'night', o: NSEA, sea: 0.75, rain: 1, s(k, t) { R.setLights(1, WA, 30, 0.15 * k, t, 0.75); }, c: mv(polar(WA, 8, FLOOR + 1.8), polar(WA, 8.5, FLOOR + 1.6), polar(WA, 60, 0), polar(WA, 58, 0), 52, { shadow: 30 }) }],
  // 28 Und sie kamen näher.
  [{ m: 'night', o: NSEA, sea: 0.75, rain: 1, s(k, t) { R.setLights(1, WA, 30, 0.15 + 0.5 * k, t, 0.75); }, c: mv(polar(WA + 0.25, 22, 1.4), polar(WA + 0.25, 21, 1.5), polar(WA - 0.1, 50, 0.5), null, 50, { shadow: 30 }) }],
  // 29 Finn hat das Fenster aufgemacht.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k, t) { const fp = [...polar(WA, 4.55, FLOOR)]; place(finn, fp, WA, {}, 'grim'); const e = ease(Math.min(1, k * 1.4)); finn.userData.arms.forEach(m => m.rotation.x = -1.4 + 0.2 * e); R.openWin(FINN_WIN, e); R.setLights(1, WA, 30, 0.65, t, 0.75); FL.intensity = 0.8; FL.position.set(...polar(WA - 0.4, 3.0, FLOOR + 2.0)); },
     c: mv(polar(WA - 0.5, 3.6, FLOOR + 1.6), polar(WA - 0.47, 3.5, FLOOR + 1.6), polar(WA, 5.2, FLOOR + 1.5), null, 52, { shadow: 8 }) }],
  // 30 Da ging oben das Licht wieder an.
  [{ m: 'night', o: NSEA, sea: 0.75, rain: 1, s(k, t) { const on = k < 0.3 ? 0 : Math.min(1, (k - 0.3) * 4); R.lamp(on, BEAM_DIR - 0.8 + 0.3 * k, on); R.setLights(1, WA, 30, 0.65, t, 0.75); }, c: mv([3.5, GAL + 0.3, 9.5], [3.3, GAL + 0.4, 9.0], [0, LAMP_Y + 0.5, 0], null, 50, k => ({ shadow: 20, flash: k > 0.3 && k < 0.45 ? 0.5 : 0 })) }],
  // 31 Der Strahl fiel aufs Meer.
  [{ m: 'night', o: NSEA, sea: 0.75, rain: 1, s(k, t) { R.lamp(1, BEAM_DIR - 0.5 + 0.5 * ease(k), 0.8, 0.25, 0); R.beam.children[1].visible = false; R.setLights(1 - 0.5 * k, WA, 30, 0.65, t, 0.75); }, c: mv(polar(WA + Math.PI - 0.4, 30, 58), polar(WA + Math.PI - 0.42, 28, 56), polar(WA, 40, 4), null, 52, { shadow: 80 }) }],
  // 32 Und für eine Sekunde sah ich es ganz.
  [{ m: 'night', o: NSEA, sea: 0.75, rain: 1, s(k, t) { R.lamp(1, BEAM_DIR, 0.35, 0.22, 900); R.beam.children[1].visible = false; R.setCre(CRE[0], CRE[2], 0.55 + 0.45 * ease(k), creRy); R.setLights(Math.max(0, 0.5 - k), WA, 30, 0.65, t, 0.75); },
     c: mv(polar(WA - 0.2, 12, FLOOR + 3), polar(WA - 0.2, 12.5, FLOOR + 2.6), [CRE[0], 4, CRE[2]], null, 46, { shadow: 80 }) }],
  // 33 Riesig.
  [{ m: 'night', o: NSEA, sea: 0.75, rain: 1, s() { R.lamp(1, BEAM_DIR, 0, 0.22, 450); R.setCre(CRE[0], CRE[2], 1, creRy); }, c: mv(polar(WA - 0.3, 22, 1.5), polar(WA - 0.3, 22.5, 1.3), [CRE[0], 9, CRE[2]], [CRE[0], 10.5, CRE[2]], 56, { shadow: 80 }) }],
  // 34 Voller Augen.
  [{ m: 'night', o: NSEA, sea: 0.75, rain: 1, s() { R.lamp(1, BEAM_DIR, 0, 0.22, 900); R.setCre(CRE[0], CRE[2], 1, creRy); }, c: mv(polar(WA - 0.03, 29, 10), polar(WA - 0.03, 29.6, 9.8), polar(WA, 58, 9), null, 40, { shadow: 40 }) }],
  // 35 Dann ist es abgetaucht.
  [{ m: 'night', o: NSEA, sea: 0.75, rain: 1, s(k) { R.lamp(1, BEAM_DIR, 0.35, 0.22, 900); R.beam.children[1].visible = false; R.setCre(CRE[0], CRE[2], 1 - ease(k), creRy); R.setSplash(V([CRE[0], 0, CRE[2]]), Math.max(0, k - 0.15) * 0.9, 9); },
     c: mv(polar(WA - 0.2, 14, FLOOR + 2.5), polar(WA - 0.2, 14.3, FLOOR + 2.4), [CRE[0], 5, CRE[2]], [CRE[0], 2, CRE[2]], 46, k => ({ shadow: 80, shake: 0.3 })) }],
  // 36 Finn blinzelte.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k) { const fp = [...polar(WA, 4.45, FLOOR)]; place(finn, fp, WA + Math.PI, {}, k < 0.3 || (k > 0.5 && k < 0.6) ? 'sleep' : 'nervous'); R.openWin(FINN_WIN, 1); R.lamp(1, BEAM_DIR, 0, 0.22, 0); FL.intensity = 1.2; FL.position.set(...polar(WA, 3.0, FLOOR + 1.9)); },
     c: faceCam(finn, 0.95, 0.2, 0.0, 44) }],
  // 37 Er wusste von nichts.
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k) { const fp = [...polar(WA, 4.45, FLOOR)]; place(finn, fp, WA + Math.PI + 0.3, {}, 'nervous'); finn.userData.arms.forEach((m, i) => { m.rotation.z = (i ? 1 : -1) * 0.5; m.rotation.x = -0.4; }); const ip = [...polar(WA + 0.35, 3.3, FLOOR)]; place(ich, ip, look(ip, fp), {}, 'scared'); R.openWin(FINN_WIN, 1); FL.intensity = 1.2; FL.position.set(...polar(WA + 0.2, 2.6, FLOOR + 2.0)); },
     c: faceCam(finn, 1.5, -0.55, 0.05, 50) }],
  // 38 Aber wer hatte das Licht angemacht?
  [{ m: 'night', o: DARKIN, sea: 0.75, rain: 1, s(k) { const ip = [...polar(WA + 0.35, 3.3, FLOOR)]; place(ich, ip, WA + Math.PI + 0.4, {}, 'nervous'); ich.userData.head.rotation.x = -0.45 * ease(k); R.openWin(FINN_WIN, 1); FL.intensity = 1.0; FL.position.set(...polar(WA + 0.1, 2.0, FLOOR + 2.2)); },
     c: faceCam(ich, 1.0, -0.25, -0.15, 44) }],
  // 39 Die Tür war doch abgeschlossen.
  [{ m: 'night', o: GALN, sea: 0.75, rain: 1, s(k, t) { R.lamp(1, t * 0.8, 1, 0.04, 0); FL.intensity = 2.5; FL.position.set(0.6, GAL + 2.0, 5.2); }, c: mv([0.45, GAL + 1.1, 4.5], [0.42, GAL + 1.1, 4.3], [0.25, GAL + 0.95, 3.5], null, 44, { shadow: 4 }) }],
  // 40 Ich bin raus auf den Balkon und hab hochgeschaut.
  [{ m: 'night', o: GALN, sea: 0.75, rain: 1, s(k, t) { R.lamp(1, t * 0.8, 1); walk(ich, galPos(-0.7, 5.6), galPos(-0.1, 5.8), 0.3 + 0.6 * k, 'nervous', 7); FL.intensity = 2.0; FL.position.set(...polar(-0.3, 6.8, GAL + 2.2)); },
     c: dyn(k => { const a = -0.7 + 0.6 * (0.3 + 0.6 * k) - 0.55; return { pos: V(polar(a, 6.4, GAL + 1.5)), target: V(polar(a + 0.6, 5.7, GAL + 0.9)), fov: 48, shadow: 8 }; }) },
   { m: 'night', o: GALN, sea: 0.75, rain: 1, s(k, t) { R.lamp(1, t * 0.8, 1); const p = galPos(0.0, 6.0); place(ich, p, Math.PI, {}, 'nervous'); ich.userData.head.rotation.x = -0.55 * ease(Math.min(1, k * 1.5)); FL.intensity = 0.6; FL.position.set(0.3, GAL + 1.8, 4.2); },
     c: faceCam(ich, 1.1, 0.25, -0.35, 46) }],
  // 41 Hinter dem Glas stand ein Junge.
  [{ m: 'night', o: GALN, sea: 0.75, rain: 1, s(k, t) { R.lamp(0.55, t * 0.8 + 2, 0.5); place(lars, LARS_P, 0.2, {}, 'smile'); place(ich, galPos(0.05, 6.1), Math.PI, {}, 'nervous'); ich.userData.head.rotation.x = -0.5; FL.intensity = 1.2; FL.position.set(1.0, LB + 1.6, 3.0); },
     c: mv([-1.2, GAL + 1.0, 6.6], [-1.1, GAL + 1.05, 6.4], [0.8, LB + 0.9, 2.0], null, 46, { shadow: 10 }) }],
  // 42 In einer gelben Regenjacke.
  [{ m: 'night', o: GALN, sea: 0.75, rain: 1, s(k, t) { R.lamp(0.35, t * 0.8 + 2, 0.25); place(lars, LARS_P, 0.2, {}, 'smile'); FL.intensity = 1.2; FL.position.set(1.0, LB + 1.6, 3.0); },
     c: mv([1.3, GAL + 1.8, 4.9], [1.25, GAL + 1.85, 4.6], [0.9, LB + 0.75, 2.0], [0.9, LB + 0.85, 2.0], 40, { shadow: 6 }) }],
  // 43 Er hat mir zugewinkt.
  [{ m: 'night', o: GALN, sea: 0.75, rain: 1, s(k, t) { R.lamp(0.35, t * 0.8 + 2, 0.25); place(lars, LARS_P, 0.2, {}, 'smile'); wave1(lars, t, Math.min(1, k * 3)); FL.intensity = 1.2; FL.position.set(1.0, LB + 1.6, 3.0); },
     c: mv([1.1, GAL + 1.6, 4.7], [1.05, GAL + 1.62, 4.55], [0.9, LB + 0.95, 2.0], null, 44, { shadow: 6 }) }],
  // 44 Im Schularchiv hab ich ihn gefunden.
  [{ m: 'inside', o: { ...INSIDE, hemi: [0xeef0ff, 0xb8a890, 0.8], key: [0xfff0d8, 0.6, [-0.4, 0.8, 0.5]], fogD: 0.001 }, noSea: true, photo: true, s(k) { const p = [ARCH[0] + 0.3, 0, ARCH[2] + 0.25]; place(ich, p, Math.PI, {}, 'sad'); ich.userData.head.rotation.x = 0.45; ich.userData.arms.forEach(m => m.rotation.x = -0.9); },
     c: mv([ARCH[0] + 2.5, 2.0, ARCH[2] + 1.3], [ARCH[0] + 2.3, 1.95, ARCH[2] + 1.1], [ARCH[0] + 0.2, 0.95, ARCH[2] - 0.45], null, 48, { shadow: 6 }) }],
  // 45 Lars.
  [{ m: 'inside', o: { ...INSIDE, hemi: [0xeef0ff, 0xb8a890, 0.8], key: [0xfff0d8, 0.6, [-0.4, 0.8, 0.5]], fogD: 0.001 }, noSea: true, photo: true, s() {}, c: mv([ARCH[0] + 0.3, 1.85, ARCH[2] - 0.2], [ARCH[0] + 0.28, 1.7, ARCH[2] - 0.3], [ARCH[0] + 0.25, 0.9, ARCH[2] - 0.56], null, 40, { shadow: 3 }) }],
  // 46 Der Sohn vom letzten Leuchtturmwärter.
  [{ m: 'day', o: SEP({ sep: 0.7 }), sea: 0.15, s(k, t) { const y = JETTY.y + 0.09; place(vater, [-0.45, y, 14], 0.05, {}, 'smile'); place(lars, [0.45, y, 14.1], -0.1, {}, 'grin'); vater.userData.arms[0].rotation.set(-0.2, 0, -0.9); lars.userData.arms[1].rotation.set(0, 0, 0.0); R.boat.visible = false; },
     c: mv([0.6, 2.6, 18.6], [0.5, 2.5, 18.0], [0, 2.1, 14], [0, 2.2, 14], 46, { shadow: 12 }) }],
  // 47 Vor siebzig Jahren ging im Sturm das Licht aus.
  [{ m: 'night', o: SEPN(), sea: 0.75, rain: 1, s(k, t) { R.lamp(k < 0.45 ? 1 : 0, t * 0.8, k < 0.45 ? 0.6 : 0); R.boat.visible = false; }, c: mv([40, 12, 50], [37, 12, 46], [0, 26, 0], null, 46, k => ({ shadow: 70, flash: flashAt(k, 0.4, 0.2) })) },
   { m: 'night', o: SEPN(), sea: 0.75, rain: 1, s() { R.boat.visible = false; }, c: mv([-1.2, GAL + 1.0, 6.6], [-1.1, GAL + 1.05, 6.3], [0.3, LB + 1.2, 1.0], null, 46, { shadow: 10 }) }],
  // 48 Sein Vater war noch draußen auf dem Meer.
  [{ m: 'night', o: SEPN(), sea: 0.75, rain: 1, s(k, t) { R.boat.visible = false; const p = [26, 0, 44]; R.rowboat.visible = true; R.rowboat.position.set(p[0], wave(p[0], p[2], t, 0.75) * 0.8 - 0.1, p[2]); R.rowboat.rotation.set(0.12 * Math.sin(t * 1.6), 2.6, 0.1 * Math.sin(t * 1.3)); R.rowboat.updateMatrixWorld(true);
      const q = new THREE.Vector3(0, 0.45, 0.2).applyMatrix4(R.rowboat.matrixWorld); place(vater, [q.x, q.y - 1.5 * S + 0.05, q.z], 2.6 + Math.PI, { sit: true }, 'scared'); vater.rotation.x = R.rowboat.rotation.x; vater.userData.arms.forEach(m => m.rotation.x = -1.1 + 0.4 * Math.sin(t * 4)); },
     c: dyn(k => { const p = V([26, 0, 44]); return { pos: p.clone().add(V([-4.5 - 0.3 * k, 1.8, 3.5])), target: p.clone().add(V([0, 1.0, 0])), fov: 46, shadow: 14 }; }) }],
  // 49 Lars ist hochgerannt und hat die Lampe wieder angemacht.
  [{ m: 'night', o: SEPN({ hemi: [0x9a9aa8, 0x403830, 1.3] }), noSea: true, s(k, t) { const kk = 140 + 12 * k; place(lars, R.stairPos(kk, 2.0), R.stairDir(kk), { walk: t * 16, amp: 1.0 }, 'scared'); lars.userData.torso.rotation.x = 0.3; },
     c: dyn(k => { const kk = 140 + 12 * k; const p = R.stairPos(kk - 4, 2.3); const q = R.stairPos(kk, 2.0); return { pos: V([p[0], p[1] + 1.5, p[2]]), target: V([q[0], q[1] + 1.0, q[2]]), fov: 52, shadow: 8 }; }) },
   { m: 'night', o: SEPN(), sea: 0.75, rain: 1, s(k, t) { const on = k < 0.4 ? 0 : Math.min(0.3, (k - 0.4) * 2); R.lamp(on, 0.5, 0); E.halo.visible = false; place(lars, [-0.5, LB + 0.11, 1.35], look([-0.5, 0, 1.35], [0, 0, 0]) + 0.9, { reach: true }, on > 0.2 ? 'tearsmile' : 'scared'); FL.intensity = 0.7; FL.position.set(1.2, LB + 1.6, 2.4); },
     c: faceCam(lars, 1.1, 0.3, 0.1, 50) }],
  // 50 Sein Vater kam nach Hause.
  [{ m: 'night', o: SEPN(), sea: 0.6, rain: 0.6, s(k, t) { R.boat.visible = false; FL.intensity = 5; FL.position.set(1.6, 3.4, 22.8); R.lamp(1, t * 0.8, 1); R.rowboat.visible = true; R.rowboat.position.set(2.4, wave(2.4, 23, t, 0.3) * 0.5 - 0.1, 23); R.rowboat.rotation.set(0, 0.1, 0); place(vater, [0.2, JETTY.y + 0.09, 21.5 - 1.5 * k], Math.PI, { walk: k * 7, amp: 0.4 }, 'sad'); vater.userData.head.rotation.x = -0.35; },
     c: mv([2.2, 2.4, 24.8], [2.1, 2.5, 24.4], [0, 3.5, 0], [0, 4.5, 0], 50, { shadow: 30 }) }],
  // 51 Lars nicht.
  [{ m: 'night', o: SEPN(), sea: 0.75, rain: 1, s(k, t) { R.lamp(1, t * 0.8 + 2, 0.6); }, c: mv([-1.2, GAL + 1.0, 6.6], [-1.15, GAL + 1.02, 6.45], [0.8, LB + 0.9, 2.0], null, 46, { shadow: 10 }) }],
  // 52 Seitdem winke ich jeden Morgen nach oben.
  [{ m: 'day', o: DAWN, sea: 0.15, s(k, t) { boatAt(42 - 5 * k, t); boatKids(t); ich.userData.head.rotation.x = -0.4; wave1(ich, t, 1); }, c: dyn(k => { const z = 42 - 5 * k; return { pos: V([-6.5, 3.2, z + 7]), target: V([BOAT[0] - 0.5, 4, z - 4]), fov: 46, shadow: 20 }; }) },
   { m: 'day', o: DAWN, sea: 0.15, s(k, t) { boatAt(36.5 - 2 * k, t); boatKids(t); ich.userData.setFace('tearsmile'); ich.userData.head.rotation.x = -0.45; wave1(ich, t, 1); }, c: faceCam(ich, 1.2, -0.35, -0.25, 46) }],
  // 53 Und manchmal blinkt es zurück.
  [{ m: 'day', o: DAWN, sea: 0.15, s(k, t) { boatAt(34, t); const b = (k > 0.35 && k < 0.5) || (k > 0.62 && k < 0.77) ? 1 : 0; R.lamp(b, 0.3, b * 0.4); }, c: mv([3.5, 2.0, 30], [3.3, 2.0, 29.2], [0, LAMP_Y, 0], [0, LAMP_Y + 0.5, 0], 30, { shadow: 30 }) }],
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
  W.reset(); FL.intensity = 0;
  sh.s?.(k, t);
  const c = sh.c(k);
  const o = { ...(sh.o || {}) };
  if (c.dark) { o.exp = (o.exp || 1) * 0.55; o.hemi = [o.hemi?.[0] ?? 0x8090b0, o.hemi?.[1] ?? 0x202020, (o.hemi?.[2] ?? 1) * 0.55]; }
  if (c.flash) { o.exp = (o.exp || 1) + 1.4 * c.flash; o.key = [0xe8f0ff, (o.key?.[1] ?? 1) + 5 * c.flash, o.key?.[2] ?? [-0.4, 0.8, 0.4]]; }
  const m = E.setMode(sh.m, o);
  const noSea = !!sh.noSea; R.sea.visible = !noSea; R.seaFar.visible = !noSea; R.foam.visible = !noSea;
  if (!noSea) { R.setSea(Math.round(t * 30) / 30, sh.sea ?? 0.15, c.pos.x, c.pos.z); R.foam.children.forEach(f => { f.position.y = 0.15 + 0.1 * Math.sin(t * 2 + f.userData.ph); f.scale.x = f.scale.z = 1 + 0.25 * Math.sin(t * 1.5 + f.userData.ph); }); }
  R.setRain(c.pos, t, sh.rain || 0);
  if (sh.photo) R.photoRender();
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.ready = true;
