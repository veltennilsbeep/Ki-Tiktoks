// Video „An meiner Schule bekommt jeder mit 12 eine Superkraft“ (Tauben) – Staging + Kamera pro Einstellung, Timing aus tauben/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, BENCH, TREE, STAGE, BUNKER, OFFICE, MENSA } from './world_tauben.js';
import { pose } from './avatar.js';

const E = await createEngine();
const TL = await (await fetch('/tauben/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, lena, ben, jonas, brummer, koechin, kids, pigeons } = R;
const FL = new THREE.PointLight(0xfff0e0, 0, 8, 1.5); E.scene.add(FL);

// ---------- Helfer ----------
const V = (a) => new THREE.Vector3(...a);
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const mv = (p0, p1, t0, t1, fov = 46, o = {}) => k => { const e = ease(k); return { pos: V(p0).lerp(V(p1 || p0), e), target: V(t0).lerp(V(t1 || t0), e), fov: Array.isArray(fov) ? fov[0] + (fov[1] - fov[0]) * e : fov, ...(typeof o === 'function' ? o(k) : o) }; };
const dyn = (f) => k => f(k);
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
const sc = a => a.userData.sc;
function place(a, p, ry = 0, ps = {}, face) { a.visible = true; a.rotation.order = 'YXZ'; a.position.set(p[0], p[1] ?? 0, p[2]); a.rotation.set(0, ry, 0); pose(a, ps); if (face) a.userData.setFace(face); return a; }
const look = (p, q) => Math.atan2(q[0] - p[0], q[2] - p[2]);
const headW = a => { a.updateMatrixWorld(true); return wp(a.userData.head).add(V([0, 0.2 * sc(a), 0])); };
const headTop = a => { a.updateMatrixWorld(true); return wp(a.userData.head).add(V([0, 1.2 * S * sc(a) + 0.02, 0])); };
const talk = (a, t, on = true) => a.userData.setMouthOpen(on && Math.sin(t * 22) > -0.2);
const lerp3 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, (p[1] ?? 0) + ((q[1] ?? 0) - (p[1] ?? 0)) * k, p[2] + (q[2] - p[2]) * k];
function walk(a, p0, p1, k, face, speed = 9, amp = 0.6) { return place(a, lerp3(p0, p1, k), look(p0, p1), { walk: k * speed, amp }, face); }
function run(a, p0, p1, k, face, speed = 30) { place(a, lerp3(p0, p1, k), look(p0, p1), { walk: k * speed, amp: 1.1 }, face); a.userData.torso.rotation.x = 0.35; return a; }
function fly(a, p, ry, t, face = 'grin', tilt = 1.25) { place(a, p, ry, {}, face); a.rotation.x = tilt; const { arms, legs, head } = a.userData; arms[1].rotation.set(-3.0, 0, 0.1); arms[0].rotation.set(-0.2, 0, -0.15); legs.forEach((l, i) => l.rotation.x = 0.15 + 0.08 * Math.sin(t * 6 + i)); head.rotation.x = -0.9; R.cape.rotation.x = 0.15 + 1.0 * tilt + 0.15 * Math.sin(t * 14); return a; }
const armsUp = (a, v = 1) => a.userData.arms.forEach((m, i) => { m.rotation.x = -2.9 * v; m.rotation.z = (i ? 0.25 : -0.25) * v; });
const cheer = (a, t, i = 0) => { armsUp(a, 0.9 + 0.1 * Math.sin(t * 9 + i)); a.position.y += Math.max(0, Math.sin(t * 9 + i * 1.7)) * 0.35; };
const faceCam = (a, d = 1.0, side = 0.35, up = 0.05, fov = 44, o = {}) => dyn(k => { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]);
  return { pos: h.clone().addScaledVector(fw, d - 0.08 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: h.clone().add(V([0, -0.04, 0])), fov, shadow: 6, ...o }; });
// Taube platzieren (p = Füße), fliegend oder sitzend
function pig(i, p, ry, t, flying = false, s = 1) { const g = pigeons[i]; g.visible = true; g.position.set(p[0], p[1] + 0.17 * s, p[2]); g.rotation.set(flying ? -0.3 : 0, ry, 0); g.scale.setScalar(s); if (flying) g.userData.flap(t * 24, 1); else { g.userData.fold(); g.rotation.x = 0.08 * Math.sin(t * 5 + i); } return g; }
const pigOnHead = (i, a, t, s = 0.8, flyK = 1, from = null) => { const h = headTop(a); const p = from ? lerp3(from, [h.x, h.y, h.z], ease(flyK)) : [h.x, h.y, h.z]; return pig(i, p, a.rotation.y, t, flyK < 0.98, s); };
function keyInBeak(g) { g.updateMatrixWorld(true); const p = new THREE.Vector3(0, 0.15, 0.38).applyMatrix4(g.matrixWorld); R.key.visible = true; R.key.position.copy(p); R.key.rotation.set(0, g.rotation.y + Math.PI / 2, Math.PI / 2); R.key.scale.setScalar(g.scale.x * 1.3); }
function beams(on, len = 6) { R.xbeams.visible = on; R.xeyes.forEach(e => e.visible = on); R.xbeams.scale.set(1, 1, len); jonas.userData.setFace('grim'); }

// ---------- Licht ----------
const DAY = { skyTop: 0x2a8cff, skyHor: 0xbfe8ff, fog: 0xcfeaff, fogD: 0.0026, key: [0xfff4e0, 3.1, [-0.5, 0.8, 0.6]], hemi: [0xe4f2ff, 0x9ac070, 1.15], clouds: true, sat: 1.28, con: 1.08, vig: 0.12, bloom: 0.2 };
const LONELY = { ...DAY, sat: 1.0, key: [0xe8eef8, 2.4, [-0.5, 0.8, 0.6]], vig: 0.22 };
const INSIDE = { ...DAY, key: [0xfff4e0, 1.6, [-0.4, 0.8, 0.5]], hemi: [0xffffff, 0xc8b8a0, 1.35], fogD: 0.001, clouds: false };
const BLASS = { ...INSIDE, sat: 0.9 };

// ---------- Orte & Besetzung ----------
const YARD = [[-3, 0, 12], [3, 0, 14], [-5, 0, 18], [5, 0, 19]];
const CAKE = [-1.5, 0, 16];
const ICH_B = [BENCH[0] + Math.sin(0.5) * 0.08, 0.5 - 1.5 * S * 0.85, BENCH[2] + Math.cos(0.5) * 0.08];
function partyRing(t, face = 'grin') { [lena, ben, jonas, ...kids].forEach((a, i) => { const ang = -1.1 + i * 0.37; const p = [CAKE[0] + Math.sin(ang) * 2.4, 0, CAKE[2] - 0.6 - Math.cos(ang) * 2.0]; place(a, p, look(p, CAKE), {}, i % 2 ? 'smile' : face); a.userData.arms.forEach((m, j) => { m.rotation.x = -1.2; m.rotation.z = (j ? -1 : 1) * (0.35 + 0.25 * Math.sin(t * 14 + i)); }); }); }
function cakeOn() { R.cake.visible = true; R.cake.position.set(CAKE[0], 0.85, CAKE[2] + 0.55); }
const cakeTable = () => { /* Kuchen steht auf einer Kiste */ };
function ichParty(face = 'grin', eyes = false) { place(ich, [CAKE[0], 0, CAKE[2] - 0.2], 0, {}, eyes ? 'sleep' : face); R.partyHat.visible = true; cakeOn(); }
const sitBench = (a, off, face, ry = 0.5) => { const x = BENCH[0] + Math.cos(0.5) * off + Math.sin(0.5) * 0.08, z = BENCH[2] - Math.sin(0.5) * off + Math.cos(0.5) * 0.08; place(a, [x, 0.5 - 1.5 * S * sc(a), z], ry, { sit: true }, face); return a; };
const festKids = (t, face = 'grin') => { [[kids[0], -10, 22], [kids[1], -4, 24], [kids[2], 11, 23], [kids[3], 4, 21]].forEach(([a, x, z], i) => place(a, [x + Math.sin(t + i) * 0.4, 0, z], Math.PI + 0.3 * Math.sin(i), { walk: t * 4 * (i % 2), amp: 0.3 }, face)); };
const STG = [STAGE[0], 0.8, STAGE[2]];

// ---------- Shot-Plan ----------
const PL = [
  // 0 An meiner Schule bekommt jeder an seinem zwölften Geburtstag eine Superkraft.
  [{ o: DAY, s(k, t) { R.fest.visible = false; fly(lena, [-30 + 50 * k, 14, 30 - 10 * k], Math.PI / 2 - 0.2, t); YARD.forEach((p, i) => place(kids[i], p, Math.PI + i, {}, 'grin')); run(ben, [-15, 0, 22], [15, 0, 22], k, 'grin', 60); R.setStreaks(lerp3([-15, 0, 22], [15, 0, 22], k), Math.PI / 2, 5, t); },
     c: mv([40, 30, 75], [30, 22, 60], [0, 6, 6], [0, 6, 8], 46, { shadow: 60 }) },
   { o: DAY, s(k, t) { fly(lena, [12 - 16 * k, 6.5, 12], -Math.PI / 2, t); YARD.forEach((p, i) => place(kids[i], p, Math.PI + i * 0.4, {}, 'grin')); },
     c: mv([3, 1.6, 26], [2.4, 1.8, 23.5], [0, 5.5, 0], [0, 6.0, 0], 50, { shadow: 30 }) }],
  // 1 Lena kann fliegen.
  [{ o: DAY, s(k, t) { fly(lena, [-4 + 6 * k, 8, 14], Math.PI / 2, t); }, c: dyn(k => { const x = -4 + 6 * k + 0.8; return { pos: V([x + 1.2, 8.9, 18.2]), target: V([x, 8.3, 14]), fov: 46, shadow: 10 }; }) }],
  // 2 Ben ist so schnell, dass er Fußball alleine spielt.
  [{ o: DAY, s(k, t) { const p0 = [9, 0, 27], p1 = [8.8, 0, 9.5]; run(ben, p0, p1, k, 'grin', 40); R.setStreaks(lerp3(p0, p1, k), Math.PI, 5, t); R.ball.position.set(...lerp3([9.1, 0.18, 26], [8.9, 0.18, 8.0], Math.min(1, k * 1.1))); },
     c: dyn(k => { const p = lerp3([9, 0, 27], [8.8, 0, 9.5], k); return { pos: V([p[0] + 4.2, 1.4, p[2] - 2.5]), target: V([p[0], 0.9, p[2] - 0.6]), fov: 50, shadow: 14 }; }) },
   { o: DAY, s(k, t) { place(ben, [8.6, 0, 7.2], 0, {}, 'grin'); armsUp(ben, 0.65); ben.userData.torso.rotation.x = -0.1; R.ball.position.set(8.6, 2.05, 7.35); },
     c: mv([8.8, 1.3, 11.5], [8.7, 1.25, 10.8], [8.6, 1.1, 7.2], null, 46, { shadow: 8 }) }],
  // 3 Und Jonas sieht durch Wände.
  [{ o: DAY, s(k) { place(jonas, [-4, 0, 6.2], Math.PI, {}, 'grim'); beams(true, 5.2); jonas.userData.head.rotation.x = -0.1; },
     c: mv([-1.9, 1.55, 4.4], [-2.0, 1.5, 4.6], [-4, 1.3, 5.9], null, 46, { shadow: 6 }) }],
  // 4 Deshalb schreiben wir Klassenarbeiten im Bunker.
  [{ o: INSIDE, inside: true, s(k, t) { const B = BUNKER; [[kids[0], -3, -0.5], [ich, 0, -0.5], [kids[1], 3, -0.5], [jonas, -3, 1.9], [lena, 0, 1.9], [ben, 3, 1.9]].forEach(([a, x, z], i) => place(a, [B[0] + x, 0.45 - 1.5 * S * 0.85, B[2] + z + 0.35], Math.PI, { sit: true, desk: true }, a === jonas ? 'grim' : 'nervous'));
      beams(true, 6.5); jonas.userData.head.rotation.x = -0.15; jonas.userData.head.rotation.y = 0.3 * Math.sin(t * 2); },
     c: mv([BUNKER[0] + 3.4, 2.3, BUNKER[2] - 4.0], [BUNKER[0] + 3.0, 2.2, BUNKER[2] - 3.7], [BUNKER[0] - 0.6, 0.9, BUNKER[2] + 1.0], null, 56, { shadow: 12 }) }],
  // 5 Letzten Montag war ich endlich dran.
  [{ o: DAY, s(k, t) { ichParty('grin'); partyRing(t); }, c: mv([CAKE[0] + 1.2, 2.0, CAKE[2] + 4.6], [CAKE[0] + 1.0, 1.8, CAKE[2] + 3.8], [CAKE[0], 1.0, CAKE[2] - 0.3], null, 50, { shadow: 10 }) }],
  // 6 Ich hab die Augen zugemacht und mir was gewünscht.
  [{ o: DAY, s(k, t) { ichParty('grin', true); partyRing(t); ich.userData.arms.forEach((m, i) => { m.rotation.x = -1.5; m.rotation.z = i ? -0.55 : 0.55; }); }, c: faceCam(ich, 1.15, 0.2, 0.1, 44) }],
  // 7 Dann landete eine Taube auf meinem Kopf.
  [{ o: DAY, s(k, t) { ichParty('grin', true); partyRing(t, 'shocked'); const h = headTop(ich); pigOnHead(0, ich, t, 0.8, Math.min(1, k * 1.3), [h.x + 2.5, h.y + 3, h.z - 1.5]); },
     c: mv([CAKE[0] + 1.3, 2.5, CAKE[2] + 2.8], [CAKE[0] + 1.2, 2.45, CAKE[2] + 2.5], [CAKE[0] + 0.3, 1.9, CAKE[2] - 0.3], null, 50, { shadow: 8 }) }],
  // 8 Und sagte:
  [{ o: DAY, s(k, t) { ichParty('nervous'); ich.userData.head.rotation.x = -0.25; partyRing(t, 'shocked'); const g = pigOnHead(0, ich, t, 0.8); g.rotation.y = 0.4; }, c: dyn(k => { const h = headTop(ich); return { pos: h.clone().add(V([0.35, 0.05, 1.05 - 0.08 * k])), target: h.clone().add(V([0, 0.02, 0])), fov: 40, shadow: 4 }; }) }],
  // 9 „Hallo.“
  [{ o: DAY, s(k, t) { ichParty('nervous'); ich.userData.head.rotation.x = -0.25; const g = pigOnHead(0, ich, t, 0.8); g.rotation.y = 0.2; g.rotation.x = -0.25 * Math.abs(Math.sin(t * 10)); g.userData.flap(t * 10, 0.25); }, c: dyn(k => { const h = headTop(ich); return { pos: h.clone().add(V([0.15, 0.25, 0.75 - 0.05 * k])), target: h.clone().add(V([0, 0.18, 0.1])), fov: 36, shadow: 3 }; }) }],
  // 10 Meine Superkraft:
  [{ o: DAY, s(k, t) { ichParty('shocked'); pigOnHead(0, ich, t, 0.8); partyRing(t, 'shocked'); }, c: faceCam(ich, 1.25, -0.25, 0.15, 46, { shake: 0.25 }) }],
  // 11 Ich kann mit Tauben reden.
  [{ o: DAY, s(k, t) { ichParty('nervous'); pigOnHead(0, ich, t, 0.8); partyRing(t); [lena, ben, jonas, ...kids].forEach((a, i) => { a.userData.setFace(i % 3 ? 'grin' : 'smile'); a.userData.arms.forEach(m => { m.rotation.x = -0.6; m.rotation.z = 0; }); a.userData.torso.rotation.x = 0.2 * Math.abs(Math.sin(t * 8 + i)); }); },
     c: mv([CAKE[0] - 3.5, 2.6, CAKE[2] + 4.5], [CAKE[0] - 3.0, 2.4, CAKE[2] + 4.0], [CAKE[0], 0.9, CAKE[2] - 0.5], null, 52, { shadow: 12 }) }],
  // 12 Seitdem sitze ich in der Pause allein.
  [{ o: LONELY, s(k, t) { sitBench(ich, 0, 'sad'); ich.userData.head.rotation.x = 0.3; [lena, ben, ...kids].forEach((a, i) => { const p = [3 + i * 2.2, 0, 16 + (i % 2) * 3]; place(a, p, -1.2 + i, { walk: t * 5, amp: 0.35 }, 'grin'); }); },
     c: mv([BENCH[0] + 6.0, 1.5, BENCH[2] + 3.6], [BENCH[0] + 4.8, 1.4, BENCH[2] + 3.0], [BENCH[0] - 0.2, 0.9, BENCH[2]], null, 46, { shadow: 12 }) }],
  // 13 Nur die Tauben setzen sich zu mir.
  [{ o: LONELY, s(k, t) { sitBench(ich, 0, 'smile'); [[-0.7, 0.0], [0.75, 0.15], [-1.05, 0.3], [1.1, 0.45]].forEach(([off, d], i) => { const kk = Math.min(1, Math.max(0, (k - d) * 2.2)); const x = BENCH[0] + Math.cos(0.5) * off, z = BENCH[2] - Math.sin(0.5) * off; pig(i + 1, lerp3([x + 2 - i, 3, z + 2], [x, 0.56, z], ease(kk)), 0.5, t, kk < 0.98, 0.9); });
      for (let i = 0; i < 3; i++) pig(5 + i, [BENCH[0] + 1.2 + i * 0.6, 0, BENCH[2] + 1.3 + (i % 2) * 0.5], 0.5 + i, t, false, 0.9); },
     c: mv([BENCH[0] + 2.2, 1.0, BENCH[2] + 3.8], [BENCH[0] + 1.9, 0.95, BENCH[2] + 3.4], [BENCH[0] - 0.1, 0.7, BENCH[2]], null, 48, { shadow: 6 }) }],
  // 14 Sie erzählen mir alles, was in der Stadt passiert.
  [{ o: LONELY, s(k, t) { sitBench(ich, 0, 'smile', 0.5 - 0.6); ich.userData.head.rotation.y = 0.3; [[-0.7], [0.75], [-1.05], [1.1]].forEach(([off], i) => { const x = BENCH[0] + Math.cos(0.5) * off, z = BENCH[2] - Math.sin(0.5) * off; const g = pig(i + 1, [x, 0.56, z], 0.5 - 0.8 * Math.sign(off), t, false, 0.9); g.rotation.x = 0.25 * Math.abs(Math.sin(t * 9 + i)); }); },
     c: faceCam(ich, 1.4, 0.45, 0.0, 48) },
   { o: DAY, s(k, t) { R.setSwarm(V([40, 14, 30]), 0.06, t, { count: 40, r0: 10, spread: 0, height: 0, y0: 0 }); for (let i = 0; i < 3; i++) pig(1 + i, [20 + i * 3 - 30 * k, 18 + Math.sin(i) * 2, 36 - 8 * k], -Math.PI / 2 - 0.4, t + i, true, 2.2); },
     c: mv([50, 30, 70], [44, 26, 62], [0, 8, 10], [-4, 8, 10], 46, { shadow: 70 }) }],
  // 15 Interessiert nur keinen.
  [{ o: LONELY, s(k, t) { sitBench(ich, 0, 'sad'); [[lena, -0.6], [ben, 0.2], [jonas, 0.9]].forEach(([a, d], i) => walk(a, [BENCH[0] + 6 + d, 0, BENCH[2] + 4 - d], [BENCH[0] - 2 + d, 0, BENCH[2] + 6 - d], k, 'smile', 9)); lena.userData.head.rotation.y = -0.6; },
     c: mv([BENCH[0] + 0.5, 1.1, BENCH[2] + 10.5], [BENCH[0] + 0.3, 1.1, BENCH[2] + 10.0], [BENCH[0] + 0.5, 0.9, BENCH[2] + 2], null, 50, { shadow: 12 }) }],
  // 16 Doch dann kam das Schulfest.
  [{ o: DAY, s(k, t) { R.fest.visible = true; festKids(t); place(brummer, STG, Math.PI - 0.6, {}, 'grin'); armsUp(brummer, 0.5); },
     c: mv([-14, 7, 38], [-10, 5.5, 34], [2, 2.5, 17], [3, 2.5, 18], 48, { shadow: 40 }) }],
  // 17 Direktor Brummer griff in seine Tasche.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(brummer, STG, Math.PI - 0.6 + 0.6, {}, 'smile'); const a = brummer.userData.arms[1]; a.rotation.set(-0.3 * ease(k), 0, 0.25); brummer.userData.torso.rotation.x = 0.1; festKids(t); },
     c: faceCam(brummer, 2.0, -0.6, -0.4, 46) }],
  // 18 Und wurde ganz blass.
  [{ o: { ...DAY, sat: 1.0 }, s(k, t) { R.fest.visible = true; place(brummer, STG, Math.PI, {}, 'shocked'); brummer.userData.arms.forEach((m, i) => { m.rotation.set(-2.4, 0, i ? -0.5 : 0.5); }); }, c: faceCam(brummer, 1.6, 0.15, 0.0, 44, { shake: 0.4 }) }],
  // 19 Der Schlüssel zum Tresor war weg.
  [{ o: BLASS, inside: true, s(k) { const O = OFFICE; place(brummer, [O[0] - 1.4, 0, O[2] - 1.9], Math.PI + 0.2, {}, 'shocked'); brummer.userData.arms[1].rotation.set(-1.3, 0, 0.2); },
     c: mv([OFFICE[0] + 1.6, 1.8, OFFICE[2] + 1.6], [OFFICE[0] + 1.3, 1.7, OFFICE[2] + 1.2], [OFFICE[0] - 2.0, 1.3, OFFICE[2] - 3.4], null, 50, { shadow: 10 }) }],
  // 20 Und darin:
  [{ o: BLASS, inside: true, s() {}, c: mv([OFFICE[0] - 1.6, 1.8, OFFICE[2] + 0.4], [OFFICE[0] - 1.7, 1.75, OFFICE[2] + 0.0], [OFFICE[0] - 2.2, 1.6, OFFICE[2] - 2.9], null, 50, { shadow: 4 }) }],
  // 21 alle Zeugnisse.
  [{ o: DAY, s(k, t) { R.fest.visible = true; [lena, ben, jonas, ...kids].forEach((a, i) => { const p = [-2 + (i % 4) * 1.3, 0, 20 + Math.floor(i / 4) * 1.4]; place(a, p, Math.PI, {}, 'shocked'); a.userData.arms.forEach((m, j) => { m.rotation.set(-0.4, 0, j ? 1.1 : -1.1); }); }); },
     c: mv([-0.2, 1.6, 15.2], [-0.2, 1.55, 15.8], [-0.2, 1.1, 21], null, 52, { shadow: 10, shake: 0.3 }) }],
  // 22 Lena flog los.
  [{ o: DAY, s(k, t) { R.fest.visible = true; const e = ease(k); fly(lena, [0, 0.0 + 12 * e * e, 20 - 6 * e], Math.PI, t, 'grim', 1.25 * Math.min(1, k * 2)); },
     c: dyn(k => { const e = ease(k); const y = 12 * e * e, z = 20 - 6 * e; return { pos: V([2.6, 1.2 + y * 0.35, 23.2]), target: V([0, 1.2 + y, z - 0.4]), fov: 52, shadow: 20 }; }) }],
  // 23 Ben rannte los.
  [{ o: DAY, s(k, t) { const p0 = [0, 0, 44], p1 = [30, 0, 44]; const p = [2 * Math.sin(0), 0, 0]; run(ben, [-6, 0, 43], [14, 0, 43], k, 'grim', 40); R.setStreaks(lerp3([-6, 0, 43], [14, 0, 43], k), Math.PI / 2, 7, t); },
     c: dyn(k => { const x = -6 + 20 * k; return { pos: V([x + 3.0, 1.3, 47.5]), target: V([x + 0.6, 1.0, 43]), fov: 50, shadow: 14 }; }) }],
  // 24 Jonas schaute durch jede Wand der Stadt.
  [{ o: DAY, s(k, t) { place(jonas, [8, 0, 40], 0.9 - 0.9 * ease(k), {}, 'grim'); beams(true, 16); },
     c: mv([10.2, 1.6, 42.6], [9.9, 1.55, 42.8], [8.2, 1.35, 40.2], null, 46, { shadow: 10 }) }],
  // 25 Nichts.
  [{ o: DAY, s(k, t) { R.fest.visible = true; [[lena, -1.2], [ben, 0], [jonas, 1.2]].forEach(([a, x]) => { place(a, [x, 0, 20], Math.PI, {}, 'sad'); a.userData.arms.forEach((m, i) => { m.rotation.set(-0.6, 0, i ? -0.9 : 0.9); }); }); },
     c: mv([0, 1.5, 15.8], [0, 1.45, 16.2], [0, 1.1, 20], null, 48, { shadow: 8 }) }],
  // 26 Da hab ich auf zwei Fingern gepfiffen.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ich, [-3, 0, 17], 0.3, {}, 'grim'); ich.userData.arms.forEach((m, i) => { m.rotation.set(-1.7, 0, i ? -0.45 : 0.45); }); ich.userData.head.rotation.x = -0.2; ich.userData.setFace('grin'); }, c: faceCam(ich, 1.2, 1.3, 0.25, 48) }],
  // 27 „Leute, habt ihr einen Schlüssel gesehen?“
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ich, [-3, 0, 17], 0.3, {}, 'grin'); ich.userData.head.rotation.x = 0.45; talk(ich, t); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 1.4 - 0.4; pig(i, [-3 + Math.sin(a) * 1.4 + 0.4, 0, 17 + Math.cos(a) * 1.4 + 0.4], a + Math.PI, t + i, false, 1.0).rotation.x = -0.2 * Math.abs(Math.sin(t * 7 + i)); } },
     c: mv([-1.0, 2.2, 20.5], [-1.1, 2.1, 20.0], [-3, 0.6, 17], null, 48, { shadow: 8 }) }],
  // 28 Tausend Tauben flogen gleichzeitig los.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ich, [-3, 0, 17], 0.3, {}, 'grin'); ich.userData.arms[1].rotation.set(-2.8, 0, 0.2); R.setSwarm(V([-3, 0, 17]), 0.15 + 0.35 * k, t, { r0: 14, spread: 70, height: 26, y0: 0.3 }); },
     c: mv([0.5, 1.0, 23], [0.8, 1.2, 23.5], [-3, 5, 14], [-3, 12, 12], 58, { shadow: 40 }) },
   { o: DAY, s(k, t) { R.fest.visible = true; R.setSwarm(V([-3, 0, 17]), 0.5 + 0.5 * k, t, { r0: 14, spread: 70, height: 26, y0: 0.3 }); }, c: mv([60, 55, 90], [70, 60, 100], [0, 10, 10], null, 50, { shadow: 80 }) }],
  // 29 Zwei Minuten später landete eine auf meinem Kopf.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ich, [-3, 0, 17], 0.3, {}, 'grin'); ich.userData.head.rotation.x = -0.2; const h = headTop(ich); const g = pigOnHead(0, ich, t, 0.9, Math.min(1, k * 1.4), [h.x - 3, h.y + 4, h.z - 2]); keyInBeak(g); },
     c: mv([-1.2, 2.2, 20.6], [-1.4, 2.1, 20.0], [-3, 1.5, 17], null, 46, { shadow: 8 }) }],
  // 30 Mit dem Schlüssel im Schnabel.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ich, [-3, 0, 17], 0.3, {}, 'grin'); const g = pigOnHead(0, ich, t, 0.9); g.rotation.y = 0.3 + 0.2 * k; keyInBeak(g); }, c: dyn(k => { const h = headTop(ich); return { pos: h.clone().add(V([0.7 + 0.1 * k, 0.25, 1.4 - 0.1 * k])), target: h.clone().add(V([0.1, 0.15, 0.2])), fov: 40, shadow: 3 }; }) }],
  // 31 Die ganze Schule hat gejubelt.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ich, [-3, 0, 17], 0.3, {}, 'grin'); armsUp(ich, 1); [lena, ben, jonas, ...kids].forEach((a, i) => { const ang = -1.2 + i * 0.4; const p = [-3 + Math.sin(ang) * 2.6, 0, 16.6 - Math.cos(ang) * 2.2]; place(a, p, look(p, [-3, 0, 17]) * 0.4 + 0.2, {}, 'grin'); cheer(a, t, i); }); place(brummer, [-0.6, 0, 15.2], -0.3, {}, 'grin'); cheer(brummer, t, 9); R.key.visible = true; R.key.position.set(-2.65, 2.25 + Math.sin(t * 9) * 0.05, 17.15); R.key.rotation.set(0, 0.3, 0); R.setConfetti(V([-3, 0, 17]), t, 5); },
     c: mv([0.8, 1.6, 22.5], [0.5, 1.8, 21.8], [-3, 1.2, 16.8], null, 54, { shadow: 14 }) }],
  // 32 Lena hat mich hochgehoben.
  [{ o: DAY, s(k, t) { R.fest.visible = true; const e = ease(k); const p = [-3, 2.2 + 6 * e, 17]; fly(lena, p, 0.3, t, 'grin', 0.2); lena.userData.arms.forEach(m => m.rotation.set(-0.5, 0, 0)); place(ich, [p[0] + 0.25, p[1] - 2.1, p[2] + 0.35], 0.3, {}, 'grin'); armsUp(ich, 1); ich.userData.legs.forEach((l, i) => l.rotation.x = 0.3 * Math.sin(t * 12 + i * 3)); R.setConfetti(V([-3, 0, 17]), t, 5); [lena].forEach(() => {}); },
     c: mv([-0.5, 1.4, 23], [-0.8, 2.4, 23.4], [-3, 3.0, 17], [-3, 7.0, 17], 50, { shadow: 16 }) }],
  // 33 Also, richtig hoch.
  [{ o: DAY, s(k, t) { R.fest.visible = true; const p = [-3, 38 + 8 * k, 17]; fly(lena, p, 0.3, t, 'grin', 0.2); lena.userData.arms.forEach(m => m.rotation.set(-0.5, 0, 0)); place(ich, [p[0] + 0.25, p[1] - 2.1, p[2] + 0.35], 0.3, {}, 'shocked'); armsUp(ich, 1); ich.userData.legs.forEach((l, i) => l.rotation.x = 0.5 * Math.sin(t * 14 + i * 3)); },
     c: mv([-3 + 14, 52, 17 + 26], [-3 + 13, 54, 17 + 24], [-3, 42, 17], [-3, 44, 17], 40, { shadow: 30 }) }],
  // 34 Seitdem sitze ich in der Pause nie mehr allein.
  [{ o: DAY, s(k, t) { sitBench(ich, 0, 'grin'); sitBench(lena, -0.75, 'grin'); sitBench(ben, 0.75, 'grin'); place(jonas, [BENCH[0] + 1.9, 0, BENCH[2] - 0.2], 0.5 - 0.9, {}, 'grin'); place(kids[0], [BENCH[0] - 1.9, 0, BENCH[2] + 0.9], 0.5 + Math.PI * 0.7, {}, 'grin'); talk(ben, t);
      [[-1.15, 0], [1.15, 1]].forEach(([off], i) => { const x = BENCH[0] + Math.cos(0.5) * off, z = BENCH[2] - Math.sin(0.5) * off; pig(1 + i, [x, 0.56, z], 0.5, t, false, 0.9); }); pigOnHead(0, ich, t, 0.75); },
     c: mv([BENCH[0] + 2.6, 1.4, BENCH[2] + 4.6], [BENCH[0] + 2.2, 1.3, BENCH[2] + 4.0], [BENCH[0] + 0.1, 0.9, BENCH[2] + 0.4], null, 50, { shadow: 8 }) }],
  // 35 Und die Tauben essen in der Mensa umsonst.
  [{ o: INSIDE, inside: true, s(k, t) { const M0 = MENSA; R.plates.forEach((p, i) => { const g = pig(i, [M0[0] + p.position.x, 0.86, M0[2] + p.position.z + (i % 2 ? 0.25 : -0.25)], i % 2 ? Math.PI : 0, t + i, false, 1.0); g.rotation.x = 0.45 * Math.max(0, Math.sin(t * 10 + i * 1.3)); });
      place(koechin, [M0[0] + 1.5, 0, M0[2] - 2.9], -0.35, {}, 'grin'); koechin.userData.arms[1].rotation.set(0, 0, 2.5 + 0.3 * Math.sin(t * 10)); },
     c: mv([MENSA[0] - 2.4, 2.9, MENSA[2] + 4.8], [MENSA[0] - 2.1, 2.7, MENSA[2] + 4.2], [MENSA[0] + 0.4, 1.0, MENSA[2] - 1.4], null, 56, { shadow: 10 }) }],
];

// ---------- Zeiten ----------
const sents = TL.sentences; if (sents.length !== PL.length) throw new Error(`Sätze ${sents.length} != Plan ${PL.length}`);
export const SHOTS = [];
PL.forEach((list, i) => { const a = i === 0 ? 0 : sents[i].start - 0.04, b = i + 1 < sents.length ? sents[i + 1].start - 0.04 : TL.duration;
  list.forEach((sh, j) => SHOTS.push({ ...sh, t0: a + (b - a) * j / list.length, t1: a + (b - a) * (j + 1) / list.length, sent: i, idx: j })); });
window.SHOTS_INFO = () => SHOTS.map(s => [s.t0, s.t1, s.sent, s.idx]);
window.renderFrame = (n) => {
  const t = n / 30; let sh = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = Math.min(1, Math.max(0, (t - sh.t0) / (sh.t1 - sh.t0)));
  W.reset(); FL.intensity = 0; R.fest.visible = false;
  sh.s?.(k, t);
  const c = sh.c(k);
  const m = E.setMode(sh.m || 'day', sh.o || DAY);
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.ready = true;
