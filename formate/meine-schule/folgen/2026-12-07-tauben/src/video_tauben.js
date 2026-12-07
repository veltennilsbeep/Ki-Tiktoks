// Video v2 „Heldenschule – Tauben“ (mehr Tiefe: Lena/Ich/Ben) – Staging + Kamera pro Einstellung, Timing aus tauben/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, ROOF, SH, BENCH, STAGE, BUNKER, OFFICE, CHURCH, KEY_SPOT } from './world_tauben.js';
import { pose } from './avatar.js';

const E = await createEngine();
const TL = await (await fetch('/tauben/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, lena, ben, jonas, brummer, kids, pigeons } = R;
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
function fly(a, p, ry, t, face = 'grin', tilt = 1.25) { place(a, p, ry, {}, face); a.rotation.x = tilt; const { arms, legs, head } = a.userData; arms[1].rotation.set(-3.0, 0, 0.1); arms[0].rotation.set(-0.2, 0, -0.15); legs.forEach((l, i) => l.rotation.x = 0.15 + 0.08 * Math.sin(t * 6 + i)); head.rotation.x = -0.9 * Math.min(1, tilt); return a; }
const armsUp = (a, v = 1) => a.userData.arms.forEach((m, i) => { m.rotation.x = -2.9 * v; m.rotation.z = (i ? 0.25 : -0.25) * v; });
const cheer = (a, t, i = 0) => { armsUp(a, 0.9 + 0.1 * Math.sin(t * 9 + i)); a.position.y += Math.max(0, Math.sin(t * 9 + i * 1.7)) * 0.35; };
const laugh = (a, t, i = 0) => { a.userData.setFace('grin'); a.userData.torso.rotation.x = 0.15 + 0.12 * Math.abs(Math.sin(t * 9 + i)); a.userData.arms.forEach((m, j) => { m.rotation.x = -0.7; m.rotation.z = (j ? -0.3 : 0.3); }); a.userData.head.rotation.x = -0.15; };
const faceCam = (a, d = 1.0, side = 0.35, up = 0.05, fov = 44, o = {}) => dyn(k => { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]);
  return { pos: h.clone().addScaledVector(fw, d - 0.08 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: h.clone().add(V([0, -0.04, 0])), fov, shadow: 6, ...o }; });
function pig(i, p, ry, t, flying = false, s = 1) { const g = pigeons[i]; g.visible = true; g.position.set(p[0], p[1] + 0.17 * s, p[2]); g.rotation.set(flying ? -0.3 : 0, ry, 0); g.scale.setScalar(s); if (flying) g.userData.flap(t * 24, 1); else { g.userData.fold(); g.rotation.x = 0.08 * Math.sin(t * 5 + i); } return g; }
const pigOnHead = (i, a, t, s = 0.8, flyK = 1, from = null) => { const h = headTop(a); const p = from ? lerp3(from, [h.x, h.y, h.z], ease(flyK)) : [h.x, h.y, h.z]; return pig(i, p, a.rotation.y, t, flyK < 0.98, s); };
function beams(on, len = 6) { R.xbeams.visible = on; R.xeyes.forEach(e => e.visible = on); R.xbeams.scale.set(1, 1, len); }
const sitAt = (a, p, ry, face, seatH = 0.48) => place(a, [p[0], p[1] + seatH - 1.5 * S * sc(a), p[2]], ry, { sit: true }, face);
const BX = (off, fw = 0.08) => [BENCH[0] + Math.cos(0.5) * off + Math.sin(0.5) * fw, 0, BENCH[2] - Math.sin(0.5) * off + Math.cos(0.5) * fw];
const sitBench = (a, off, face) => sitAt(a, BX(off), 0.5, face);
// Lena hält das Ich an der Hand und fliegt (Ich hängt darunter)
function carry(p, t, faceL = 'grin', faceI = 'grin', ry = 0.3) { fly(lena, p, ry, t, faceL, 0.25); lena.userData.arms.forEach(m => m.rotation.set(-0.35, 0, 0)); lena.userData.head.rotation.x = 0.1;
  place(ich, [p[0] + 0.3 * Math.cos(ry), p[1] - 2.05, p[2] - 0.3 * Math.sin(ry) + 0.25], ry, {}, faceI); ich.userData.arms[0].rotation.set(-3.0, 0, 0.1); ich.userData.arms[1].rotation.set(-0.4, 0, -0.3); ich.userData.legs.forEach((l, i) => l.rotation.x = 0.25 * Math.sin(t * 10 + i * 3)); }

// ---------- Licht ----------
const DAY = { skyTop: 0x2f84e8, skyHor: 0xbfdcf4, fog: 0xc8dcee, fogD: 0.0022, key: [0xfff2e0, 2.6, [-0.45, 0.8, 0.6]], hemi: [0xe4eefc, 0x8a9a70, 0.95], clouds: true, sat: 1.2, con: 1.1, vig: 0.15, bloom: 0.12, exp: 0.94 };
const PAST = { ...DAY, sep: 0.35, vig: 0.22 };
const SAD = { ...DAY, sat: 1.0, key: [0xeef2fa, 2.5, [-0.45, 0.8, 0.6]], vig: 0.2 };
const INSIDE = { ...DAY, key: [0xfff4e0, 1.5, [-0.4, 0.8, 0.5]], hemi: [0xffffff, 0xc8b8a0, 1.35], fogD: 0.001, clouds: false };
const TALE = { ...DAY, sep: 0.55, vig: 0.25 };

// ---------- Orte ----------
const PARTY = [2, 0, 14];
function partyRing(t, face = 'grin', list = [ben, jonas, ...kids]) { list.forEach((a, i) => { const ang = -1.3 + i * 0.37; const p = [PARTY[0] + Math.sin(ang) * 2.6, 0, PARTY[2] - 0.6 - Math.cos(ang) * 2.2]; place(a, p, look(p, PARTY) * 0.5, {}, i % 2 ? 'smile' : face); a.userData.arms.forEach((m, j) => { m.rotation.x = -1.2; m.rotation.z = (j ? -1 : 1) * (0.35 + 0.25 * Math.sin(t * 14 + i)); }); }); }
function ichParty(face = 'grin') { place(ich, [PARTY[0], 0, PARTY[2] - 0.2], 0, {}, face); R.partyHat.visible = true; R.cake.visible = true; R.cake.position.set(PARTY[0], 0.85, PARTY[2] + 0.6); }
const ROOFSEAT = (x) => [x, SH + 0.6, -3.35];
function roofPair(t, faceL = 'grin', faceB = 'grin') { sitAt(lena, ROOFSEAT(-3.6), 0, faceL, 0); sitAt(ben, ROOFSEAT(-2.4), -0.2, faceB, 0); ben.userData.arms[1].rotation.set(-1.0 - 0.3 * Math.sin(t * 6), 0, -0.4); talk(ben, t); }
const YARDKIDS = [[-6, 0, 10], [7, 0, 9], [-3, 0, 22], [9, 0, 20], [-9, 0, 6], [4, 0, 24]];
function yardLife(t, face = 'smile', skip = []) { kids.forEach((a, i) => { if (skip.includes(i)) return; const [x, y, z] = YARDKIDS[i]; place(a, [x + Math.sin(t * 0.8 + i) * 0.6, 0, z], i * 1.3, { walk: t * 5 * (i % 2), amp: 0.35 }, face); }); }
const festCrowd = (t, face = 'grin') => { kids.forEach((a, i) => { const p = [-6 + i * 2.2, 0, 21 + (i % 2) * 1.4]; place(a, p, Math.PI + 0.25 * Math.sin(i), {}, face); }); };
const FESTSPOT = [-3, 0, 18];

// ---------- Shot-Plan ----------
const PL = [
  // 0 An meiner Schule bekommt jeder an seinem zwölften Geburtstag eine Superkraft.
  [{ o: DAY, s(k, t) { yardLife(t); fly(lena, [-40 + 60 * k, 22, 20 - 6 * k], Math.PI / 2 - 0.2, t); }, c: mv([70, 48, 110], [55, 38, 88], [0, 8, 0], [0, 7, 4], 46, { shadow: 80 }) },
   { o: DAY, s(k, t) { yardLife(t); run(ben, [-14, 0, 18], [14, 0, 18], k, 'grin', 50); R.setStreaks(lerp3([-14, 0, 18], [14, 0, 18], k), Math.PI / 2, 5, t); }, c: mv([3, 1.7, 32], [2.5, 2.0, 29], [0, 7, -3], [0, 7.5, -3], 52, { shadow: 40 }) }],
  // 1 Ben ist so schnell, dass er Fußball alleine spielt.
  [{ o: DAY, s(k, t) { const p0 = [-46, 0, 26], p1 = [-46, 0, -6]; run(ben, p0, p1, k, 'grin', 40); R.setStreaks(lerp3(p0, p1, k), Math.PI, 5, t); R.ball.position.set(...lerp3([-46, 0.18, 24.8], [-46, 0.18, -8], Math.min(1, k * 1.08))); },
     c: dyn(k => { const p = lerp3([-46, 0, 26], [-46, 0, -6], k); return { pos: V([p[0] + 4.2, 1.5, p[2] + 2.0]), target: V([p[0], 0.9, p[2] - 1.2]), fov: 50, shadow: 14 }; }) },
   { o: DAY, s(k, t) { place(ben, [-46, 0, -8.6], 0, {}, 'grin'); armsUp(ben, 0.65); R.ball.position.set(-46, 2.05, -8.35); }, c: mv([-45.6, 1.4, -4.4], [-45.7, 1.35, -5.0], [-46, 1.15, -8.6], null, 46, { shadow: 8 }) }],
  // 2 Jonas sieht durch Wände.
  [{ o: DAY, s(k) { place(jonas, [12, 0, 2.2], -Math.PI / 2 + 0.25, {}, 'smile'); beams(true, 5.5); }, c: mv([10.4, 1.55, 4.3], [10.5, 1.5, 4.0], [12, 1.3, 2.2], null, 44, { shadow: 6 }) }],
  // 3 Deshalb schreiben wir Arbeiten im Bunker.
  [{ o: INSIDE, s(k, t) { const B = BUNKER; [[kids[0], -3, -0.5], [ich, 0, -0.5], [kids[1], 3, -0.5], [jonas, -3, 1.9], [lena, 0, 1.9], [ben, 3, 1.9]].forEach(([a, x, z]) => place(a, [B[0] + x, 0.45 - 1.5 * S * 0.85, B[2] + z + 0.35], Math.PI, { sit: true, desk: true }, a === jonas ? 'grim' : 'nervous')); beams(true, 6.5); jonas.userData.head.rotation.y = 0.3 * Math.sin(t * 2); },
     c: mv([BUNKER[0] + 3.4, 2.3, BUNKER[2] - 4.0], [BUNKER[0] + 3.0, 2.2, BUNKER[2] - 3.7], [BUNKER[0] - 0.6, 0.9, BUNKER[2] + 1.0], null, 56, { shadow: 12 }) }],
  // 4 Und Lena kann fliegen.
  [{ o: DAY, s(k, t) { fly(lena, [-6 + 7 * k, 9, 10], Math.PI / 2, t); }, c: dyn(k => { const x = -6 + 7 * k + 0.8; return { pos: V([x + 1.6, 9.9, 15.2]), target: V([x, 9.3, 10]), fov: 46, shadow: 10 }; }) }],
  // 5 Lena war meine beste Freundin.
  [{ o: PAST, s(k, t) { sitBench(ich, -0.45, 'grin'); sitBench(lena, 0.45, 'grin'); ich.userData.head.rotation.y = -0.4; lena.userData.head.rotation.y = 0.4; talk(lena, t); ich.userData.arms[1].rotation.set(-0.9, 0, -0.5); },
     c: mv([BENCH[0] + 2.4, 1.2, BENCH[2] + 3.6], [BENCH[0] + 2.1, 1.15, BENCH[2] + 3.2], [BENCH[0] + 0.1, 0.85, BENCH[2] + 0.1], null, 46, { shadow: 8 }) }],
  // 6 Bis zu ihrem Geburtstag.
  [{ o: PAST, s(k, t) { R.cake.visible = true; R.cake.position.set(PARTY[0], 0.85, PARTY[2] + 0.6); const e = ease(k); place(lena, [PARTY[0], 1.6 * e, PARTY[2] - 0.2], 0, {}, k > 0.3 ? 'shocked' : 'grin'); armsUp(lena, 0.6 * e); place(ich, [PARTY[0] + 1.3, 0, PARTY[2] + 0.4], -0.6, {}, 'grin'); armsUp(ich, 0.9); partyRing(t, 'shocked', [ben, ...kids.slice(0, 4)]); },
     c: mv([PARTY[0] + 0.6, 1.4, PARTY[2] + 4.8], [PARTY[0] + 0.5, 1.6, PARTY[2] + 4.4], [PARTY[0], 1.4, PARTY[2]], [PARTY[0], 2.4, PARTY[2]], 50, { shadow: 10 }) }],
  // 7 Seitdem sitzt sie in der Pause bei Ben.
  [{ o: SAD, s(k, t) { roofPair(t); place(ich, [-2.5, 0, 7], Math.PI, {}, 'sad'); ich.userData.head.rotation.x = -0.6; }, c: mv([-2.2, 1.2, 10.2], [-2.3, 1.15, 10.0], [-3.0, 7.0, -3.3], [-3.0, 7.4, -3.3], 60, { shadow: 30 }) }],
  // 8 Oben auf dem Dach.
  [{ o: SAD, s(k, t) { roofPair(t); laugh(lena, t, 2); }, c: mv([-1.2, SH + 2.0, 2.8], [-1.4, SH + 1.9, 2.4], [-3.0, SH + 0.7, -3.3], null, 46, { shadow: 8 }) }],
  // 9 Dann war ich dran.
  [{ o: DAY, s(k, t) { ichParty('grin'); partyRing(t); }, c: mv([PARTY[0] + 1.0, 2.0, PARTY[2] + 4.6], [PARTY[0] + 0.8, 1.8, PARTY[2] + 3.8], [PARTY[0], 1.0, PARTY[2] - 0.3], null, 50, { shadow: 10 }) }],
  // 10 Ich hab mir so sehr gewünscht, auch zu fliegen.
  [{ o: DAY, s(k, t) { ichParty('sleep'); partyRing(t); ich.userData.arms.forEach((m, i) => { m.rotation.x = -1.5; m.rotation.z = i ? -0.55 : 0.55; }); }, c: faceCam(ich, 1.15, 0.2, 0.1, 44) },
   { o: DAY, s(k, t) { ichParty('sleep'); partyRing(t); ich.userData.arms.forEach((m, i) => { m.rotation.x = -1.5; m.rotation.z = i ? -0.55 : 0.55; }); roofPair(t, 'smile'); }, c: mv([PARTY[0] + 1.0, 2.3, PARTY[2] + 6.0], [PARTY[0] + 0.8, 3.0, PARTY[2] + 6.5], [PARTY[0] - 1, 3.0, PARTY[2] - 4], [PARTY[0] - 2, 8.0, PARTY[2] - 8], 54, { shadow: 30 }) }],
  // 11 Dann landete eine Taube auf meinem Kopf.
  [{ o: DAY, s(k, t) { ichParty('sleep'); partyRing(t, 'shocked'); const h = headTop(ich); pigOnHead(0, ich, t, 0.8, Math.min(1, k * 1.3), [h.x + 2.5, h.y + 3, h.z - 1.5]); },
     c: mv([PARTY[0] + 1.3, 2.5, PARTY[2] + 2.8], [PARTY[0] + 1.2, 2.45, PARTY[2] + 2.5], [PARTY[0] + 0.3, 1.9, PARTY[2] - 0.3], null, 50, { shadow: 8 }) }],
  // 12 Und sagte:
  [{ o: DAY, s(k, t) { ichParty('nervous'); ich.userData.head.rotation.x = -0.25; partyRing(t, 'shocked'); pigOnHead(0, ich, t, 0.8).rotation.y = 0.4; }, c: dyn(k => { const h = headTop(ich); return { pos: h.clone().add(V([0.35, 0.05, 1.05 - 0.08 * k])), target: h.clone().add(V([0, 0.02, 0])), fov: 40, shadow: 4 }; }) }],
  // 13 „Hallo.“
  [{ o: DAY, s(k, t) { ichParty('nervous'); ich.userData.head.rotation.x = -0.25; const g = pigOnHead(0, ich, t, 0.8); g.rotation.y = 0.2; g.rotation.x = -0.25 * Math.abs(Math.sin(t * 10)); g.userData.flap(t * 10, 0.25); }, c: dyn(k => { const h = headTop(ich); return { pos: h.clone().add(V([0.15, 0.25, 0.75 - 0.05 * k])), target: h.clone().add(V([0, 0.18, 0.1])), fov: 36, shadow: 3 }; }) }],
  // 14 Meine Superkraft:
  [{ o: DAY, s(k, t) { ichParty('shocked'); pigOnHead(0, ich, t, 0.8); partyRing(t, 'shocked'); }, c: faceCam(ich, 1.3, -0.25, 0.15, 46, { shake: 0.25 }) }],
  // 15 Ich kann mit Tauben reden.
  [{ o: DAY, s(k, t) { ichParty('nervous'); pigOnHead(0, ich, t, 0.8); partyRing(t); }, c: mv([PARTY[0] + 0.8, 1.6, PARTY[2] + 3.2], [PARTY[0] + 0.7, 1.55, PARTY[2] + 2.9], [PARTY[0], 1.3, PARTY[2] - 0.2], null, 46, { shadow: 8 }) }],
  // 16 Die ganze Schule hat gelacht.
  [{ o: SAD, s(k, t) { ichParty('sad'); pigOnHead(0, ich, t, 0.8); partyRing(t); [ben, jonas, ...kids].forEach((a, i) => laugh(a, t, i)); }, c: mv([PARTY[0] + 0.6, 1.9, PARTY[2] + 2.6], [PARTY[0] + 0.5, 2.0, PARTY[2] + 3.0], [PARTY[0], 1.2, PARTY[2] - 2.5], null, 56, { shadow: 12 }) }],
  // 17 Auch Lena.
  [{ o: SAD, s(k, t) { place(lena, [PARTY[0] + 2.4, 0, PARTY[2] - 2.0], -0.7, {}, 'grin'); laugh(lena, t); place(ben, [PARTY[0] + 3.4, 0, PARTY[2] - 2.4], -0.8, {}, 'grin'); laugh(ben, t, 2); }, c: faceCam(lena, 1.4, 0.4, 0.05, 46) }],
  // 18 Seitdem sitze ich allein.
  [{ o: SAD, s(k, t) { sitBench(ich, 0, 'sad'); ich.userData.head.rotation.x = 0.3; yardLife(t, 'grin'); }, c: mv([BENCH[0] + 6.0, 1.5, BENCH[2] + 3.6], [BENCH[0] + 4.8, 1.4, BENCH[2] + 3.0], [BENCH[0] - 0.2, 0.9, BENCH[2]], null, 46, { shadow: 12 }) }],
  // 19 Nur die Tauben setzen sich zu mir.
  [{ o: SAD, s(k, t) { sitBench(ich, 0, 'smile'); [[-0.7, 0.0], [0.75, 0.15], [-1.05, 0.3], [1.1, 0.45]].forEach(([off, d], i) => { const kk = Math.min(1, Math.max(0, (k - d) * 2.2)); const [x, , z] = BX(off, 0); pig(i + 1, lerp3([x + 2 - i, 3, z + 2], [x, 0.53, z], ease(kk)), 0.5, t, kk < 0.98, 0.9); });
      for (let i = 0; i < 3; i++) pig(5 + i, [BENCH[0] + 1.2 + i * 0.6, 0, BENCH[2] + 1.3 + (i % 2) * 0.5], 0.5 + i, t, false, 0.9); },
     c: mv([BENCH[0] + 2.2, 1.0, BENCH[2] + 3.8], [BENCH[0] + 1.9, 0.95, BENCH[2] + 3.4], [BENCH[0] - 0.1, 0.7, BENCH[2]], null, 48, { shadow: 6 }) }],
  // 20 Sie erzählen mir alles, was in der Stadt passiert.
  [{ o: SAD, s(k, t) { sitBench(ich, 0, 'smile'); ich.userData.head.rotation.y = 0.35; [[-0.7], [0.75], [-1.05], [1.1]].forEach(([off], i) => { const [x, , z] = BX(off, 0); const g = pig(i + 1, [x, 0.53, z], 0.5 - 0.8 * Math.sign(off), t, false, 0.9); g.rotation.x = 0.25 * Math.abs(Math.sin(t * 9 + i)); }); }, c: faceCam(ich, 1.4, 0.45, 0.0, 48) },
   { o: DAY, s(k, t) { for (let i = 0; i < 3; i++) pig(1 + i, [30 + i * 3 - 30 * k, 26 + Math.sin(i) * 2, 70 - 8 * k], -Math.PI / 2 - 0.4, t + i, true, 2.2); }, c: mv([60, 45, 110], [50, 40, 100], [-20, 10, 60], [-25, 10, 60], 46, { shadow: 80 }) }],
  // 21 Interessiert nur keinen.
  [{ o: SAD, s(k, t) { sitBench(ich, 0, 'sad'); [[lena, -0.6], [ben, 0.4]].forEach(([a, d]) => walk(a, [BENCH[0] + 6 + d, 0, BENCH[2] + 4 - d], [BENCH[0] - 2 + d, 0, BENCH[2] + 6 - d], k, 'grin', 9)); talk(ben, t); },
     c: mv([BENCH[0] + 0.5, 1.1, BENCH[2] + 10.5], [BENCH[0] + 0.3, 1.1, BENCH[2] + 10.0], [BENCH[0] + 0.5, 0.9, BENCH[2] + 2], null, 50, { shadow: 12 }) }],
  // 22 Doch dann kam das Schulfest.
  [{ o: DAY, s(k, t) { R.fest.visible = true; festCrowd(t); place(brummer, [STAGE[0], 0.8, STAGE[2]], Math.PI - 0.5, {}, 'grin'); armsUp(brummer, 0.5); }, c: mv([7, 6.5, 41], [5, 5.2, 37], [0, 3, 16], [-1, 3, 17], 48, { shadow: 40 }) }],
  // 23 Der Schlüssel zum Tresor war weg.
  [{ o: INSIDE, s(k) { const O = OFFICE; place(brummer, [O[0] - 1.4, 0, O[2] - 1.9], Math.PI + 0.2, {}, 'shocked'); brummer.userData.arms.forEach((m, i) => m.rotation.set(-2.2, 0, i ? -0.5 : 0.5)); },
     c: mv([OFFICE[0] + 1.6, 1.8, OFFICE[2] + 1.6], [OFFICE[0] + 1.3, 1.7, OFFICE[2] + 1.2], [OFFICE[0] - 2.0, 1.3, OFFICE[2] - 3.4], null, 50, { shadow: 10 }) }],
  // 24 Und darin:
  [{ o: INSIDE, s() {}, c: mv([OFFICE[0] - 1.6, 1.8, OFFICE[2] + 0.4], [OFFICE[0] - 1.7, 1.75, OFFICE[2] + 0.0], [OFFICE[0] - 2.2, 1.6, OFFICE[2] - 2.9], null, 50, { shadow: 4 }) }],
  // 25 alle Zeugnisse.
  [{ o: DAY, s(k, t) { R.fest.visible = true; [lena, jonas, ...kids].forEach((a, i) => { const p = [-4 + (i % 4) * 1.4, 0, 20 + Math.floor(i / 4) * 1.4]; place(a, p, Math.PI, {}, 'shocked'); a.userData.arms.forEach((m, j) => m.rotation.set(-0.4, 0, j ? 1.1 : -1.1)); }); },
     c: mv([-2, 1.6, 15.2], [-2, 1.55, 15.8], [-2, 1.1, 21], null, 52, { shadow: 10, shake: 0.3 }) }],
  // 26 Ben rief:
  [{ o: DAY, s(k, t) { R.fest.visible = true; festCrowd(t, 'smile'); const e = ease(Math.min(1, k * 2)); place(ben, [-2, 0.6 * Math.sin(e * Math.PI), 17], Math.PI, {}, 'grin'); ben.userData.arms[1].rotation.set(-3.0, 0, 0.1); }, c: mv([-1.6, 1.1, 13.6], [-1.7, 1.15, 13.9], [-2, 1.5, 17], null, 48, { shadow: 8 }) }],
  // 27 „Keine Panik, ich find ihn!“
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ben, [-2, 0, 17], Math.PI, {}, 'grin'); talk(ben, t); ben.userData.arms[1].rotation.set(-1.6, 0, 0.2); ben.userData.arms[0].rotation.set(0, 0, -0.6); }, c: faceCam(ben, 1.2, -0.3, 0.05, 44) }],
  // 28 Er rannte los.
  [{ o: DAY, s(k, t) { run(ben, [-8, 0, 41.5], [12, 0, 41.5], k, 'grim', 40); R.setStreaks(lerp3([-8, 0, 41.5], [12, 0, 41.5], k), Math.PI / 2, 7, t); }, c: dyn(k => { const x = -8 + 20 * k; return { pos: V([x + 3.0, 1.3, 46.2]), target: V([x + 0.6, 1.0, 41.5]), fov: 50, shadow: 14 }; }) }],
  // 29 Lena flog los.
  [{ o: DAY, s(k, t) { R.fest.visible = true; const e = ease(k); fly(lena, [0, 12 * e * e, 20 - 6 * e], Math.PI, t, 'grim', 1.25 * Math.min(1, k * 2)); }, c: dyn(k => { const e = ease(k); const y = 12 * e * e, z = 20 - 6 * e; return { pos: V([2.4, 1.2 + y * 0.5, 23.2 - y * 0.1]), target: V([0, 1.2 + y, z - 0.4]), fov: 52, shadow: 20 }; }) }],
  // 30 Jonas schaute durch jede Wand.
  [{ o: DAY, s(k, t) { place(jonas, [-6, 0, 44.5], 0.9 - 0.9 * ease(k), {}, 'grim'); beams(true, 14); }, c: mv([-3.8, 1.6, 47.1], [-4.1, 1.55, 47.3], [-5.8, 1.35, 44.7], null, 46, { shadow: 10 }) }],
  // 31 Nichts.
  [{ o: DAY, s(k, t) { R.fest.visible = true; [[lena, -1.3], [ben, 0], [jonas, 1.3]].forEach(([a, x]) => { place(a, [x - 2, 0, 20], Math.PI, {}, 'sad'); a.userData.arms.forEach((m, i) => m.rotation.set(-0.6, 0, i ? -0.9 : 0.9)); }); }, c: mv([-2, 1.6, 14.0], [-2, 1.55, 14.4], [-2, 1.1, 20], null, 54, { shadow: 8 }) }],
  // 32 Da landete eine Taube neben mir und flüsterte:
  [{ o: SAD, s(k, t) { R.fest.visible = true; sitBench(ich, 0, 'sad'); const [x, , z] = BX(0.75, 0); const kk = Math.min(1, k * 1.6); pig(1, lerp3([x + 2.5, 3, z + 2], [x, 0.53, z], ease(kk)), 0.5, t, kk < 0.98, 0.9); },
     c: mv([BENCH[0] + 2.4, 1.0, BENCH[2] + 3.6], [BENCH[0] + 2.1, 0.95, BENCH[2] + 3.2], [BENCH[0] + 0.2, 0.75, BENCH[2]], null, 48, { shadow: 6 }) },
   { o: SAD, s(k, t) { R.fest.visible = true; sitBench(ich, 0, 'nervous'); ich.userData.head.rotation.y = -0.45; const [x, , z] = BX(0.45, 0); const g = pig(1, [x, 0.53, z], 0.5 - 1.2, t, false, 0.9); g.rotation.x = -0.3; g.position.y += 0.25; }, c: dyn(k => { const b = BX(0.25); return { pos: V([b[0] + 1.3, 1.45, b[2] + 1.9 - 0.1 * k]), target: V([b[0], 1.0, b[2]]), fov: 46, shadow: 4 }; }) }],
  // 33 „Ben hat ihn selbst versteckt.
  [{ o: TALE, s(k, t) { const K = KEY_SPOT; place(ben, [K[0] + 1.6, K[1] - 0.2, K[2] - 0.1], -Math.PI / 2 - 0.3, {}, 'grin'); ben.userData.arms[1].rotation.set(-1.4 + 0.3 * k, 0, 0.3); R.key.visible = true; R.key.position.set(K[0] + 0.3 + 0.6 * (1 - k), K[1] + 0.12 + 0.25 * (1 - k), K[2]); R.key.rotation.set(Math.PI / 2, 0, 0.4); R.keyGlow.scale.setScalar(1.6); },
     c: mv([KEY_SPOT[0] - 1.4, KEY_SPOT[1] + 1.0, KEY_SPOT[2] + 3.6], [KEY_SPOT[0] - 1.2, KEY_SPOT[1] + 0.95, KEY_SPOT[2] + 3.3], [KEY_SPOT[0] + 1.0, KEY_SPOT[1] + 0.7, KEY_SPOT[2]], null, 46, { shadow: 8 }) }],
  // 34 Oben auf dem Kirchturm.“
  [{ o: DAY, s(k, t) { R.key.visible = true; R.key.position.set(KEY_SPOT[0] + 0.3, KEY_SPOT[1] + 0.12, KEY_SPOT[2]); R.key.rotation.set(Math.PI / 2, 0, 0.4); R.keyGlow.scale.setScalar(2.5); }, c: mv([CHURCH[0] + 18, 20, CHURCH[2] + 40], [CHURCH[0] + 14, 26, CHURCH[2] + 30], [CHURCH[0], 38, CHURCH[2]], [CHURCH[0], 44, CHURCH[2]], 44, { shadow: 60 }) }],
  // 35 Er wollte der Held sein.
  [{ o: DAY, s(k, t) { R.fest.visible = true; festCrowd(t, 'smile'); place(ben, [-2, 0, 17], Math.PI, {}, 'grin'); ben.userData.arms.forEach((m, i) => m.rotation.set(-0.3, 0, i ? 0.9 : -0.9)); ben.userData.torso.rotation.x = -0.12; }, c: mv([-0.3, 0.7, 15.0], [-0.5, 0.75, 15.4], [-2, 1.5, 17], null, 48, { shadow: 8 }) }],
  // 36 Ich hätte es allen sagen können.
  [{ o: DAY, s(k, t) { R.fest.visible = true; festCrowd(t, 'smile'); place(ben, [-2, 0, 17], Math.PI, {}, 'grin'); place(ich, [-4.5, 0, 13.4], 0.5, {}, 'grim'); place(brummer, [STAGE[0], 0.8, STAGE[2]], Math.PI - 0.5, {}, 'nervous'); }, c: mv([-6.0, 1.45, 10.8], [-5.9, 1.45, 11.1], [-3.0, 1.2, 17.5], null, 50, { shadow: 10 }) }],
  // 37 Aber ich bin zu Lena gegangen.
  [{ o: DAY, s(k, t) { R.fest.visible = true; walk(ich, [-4.5, 0, 13.4], [8.0, 0, 11.6], 0.25 + 0.6 * k, 'smile', 8); place(lena, [9.6, 0, 11.0], -Math.PI / 2 - 0.3, {}, 'sad'); }, c: dyn(k => { const p = lerp3([-4.5, 0, 13.4], [8.0, 0, 11.6], 0.25 + 0.6 * k); return { pos: V([p[0] - 0.8, 1.6, p[2] + 4.2]), target: V([p[0] + 1.4, 1.0, p[2] - 0.8]), fov: 52, shadow: 10 }; }) }],
  // 38 „Kirchturm.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ich, [8.4, 0, 11.4], Math.PI / 2 + 0.25, {}, 'grim'); talk(ich, t); place(lena, [9.6, 0, 11.0], -Math.PI / 2 - 0.25, {}, 'sad'); }, c: faceCam(ich, 1.3, -0.5, 0.05, 44) }],
  // 39 Ganz oben.“
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ich, [8.4, 0, 11.4], Math.PI / 2 + 0.25, {}, 'grim'); ich.userData.arms[1].rotation.set(-2.6, 0, -0.2); talk(ich, t); place(lena, [9.6, 0, 11.0], -Math.PI / 2 - 0.25, {}, 'nervous'); }, c: mv([7.0, 1.6, 13.8], [7.1, 1.65, 13.6], [9.0, 1.6, 11.2], null, 46, { shadow: 6 }) }],
  // 40 Sie hat mich lange angeschaut.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(lena, [9.6, 0, 11.0], -Math.PI / 2 - 0.25, {}, k < 0.6 ? 'sad' : 'tearsmile'); place(ich, [8.4, 0, 11.4], Math.PI / 2 + 0.25, {}, 'smile'); }, c: faceCam(lena, 1.0, 0.25, 0.0, 42) }],
  // 41 Dann hat sie meine Hand genommen.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(lena, [9.4, 0, 11.05], -Math.PI / 2 - 0.25, {}, 'grin'); place(ich, [8.4, 0, 11.4], Math.PI / 2 + 0.25, {}, 'smile'); const e = ease(Math.min(1, k * 1.5)); lena.userData.arms[1].rotation.set(-1.0 * e, 0, -0.25 * e); ich.userData.arms[0].rotation.set(-1.0 * e, 0, 0.25 * e); },
     c: mv([8.7, 1.5, 14.4], [8.75, 1.45, 14.1], [8.9, 1.15, 11.2], null, 50, { shadow: 6 }) }],
  // 42 Und ist mit mir hochgeflogen.
  [{ o: DAY, s(k, t) { R.fest.visible = true; festCrowd(t, 'shocked'); const e = ease(k); carry([9.0, 2.2 + 10 * e * e, 11.2], t, 'grin', 'shocked', -Math.PI / 2); R.setConfetti(V([9, 0, 11]), t, 0, false); }, c: mv([5.0, 1.2, 17.5], [4.6, 3.0, 18.0], [9, 2.8, 11.2], [9, 10, 11.2], 50, { shadow: 20 }) }],
  // 43 Zusammen haben wir den Schlüssel geholt.
  [{ o: DAY, s(k, t) { const K = KEY_SPOT; const p = [K[0] + 0.5, K[1] + 1.95, K[2] + 0.75]; carry(p, t, 'grin', 'grin', Math.PI); ich.userData.arms[0].rotation.set(-2.2, 0, 0.1); R.key.visible = true; if (k < 0.45) { R.key.position.set(K[0] + 0.3, K[1] + 0.12, K[2]); R.key.rotation.set(Math.PI / 2, 0, 0.4); } else { ich.updateMatrixWorld(true); const hp = wp(ich.userData.arms[0]).add(V([0, -0.62, 0.15])); R.key.position.copy(hp); R.key.rotation.set(0, 0, 0); } },
     c: mv([KEY_SPOT[0] + 3.8, KEY_SPOT[1] + 1.2, KEY_SPOT[2] + 4.6], [KEY_SPOT[0] + 3.4, KEY_SPOT[1] + 1.0, KEY_SPOT[2] + 4.0], [KEY_SPOT[0] + 0.4, KEY_SPOT[1] + 0.6, KEY_SPOT[2] + 0.6], null, 48, { shadow: 10 }) }],
  // 44 Die ganze Schule hat gejubelt.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ich, FESTSPOT, 0.3, {}, 'grin'); armsUp(ich, 1); place(lena, [FESTSPOT[0] + 0.9, 0, FESTSPOT[2] + 0.2], 0.1, {}, 'grin'); armsUp(lena, 0.8); [jonas, ...kids].forEach((a, i) => { const ang = -1.2 + i * 0.4; const p = [FESTSPOT[0] + Math.sin(ang) * 2.8, 0, FESTSPOT[2] - 0.4 - Math.cos(ang) * 2.2]; place(a, p, 0.2, {}, 'grin'); cheer(a, t, i); });
      place(brummer, [FESTSPOT[0] + 2.4, 0, FESTSPOT[2] - 1.6], -0.3, {}, 'grin'); cheer(brummer, t, 9); R.key.visible = true; R.key.position.set(FESTSPOT[0] + 0.32, 2.25 + Math.sin(t * 9) * 0.05, FESTSPOT[2] + 0.15); R.key.rotation.set(0, 0.3, 0); R.setConfetti(V(FESTSPOT), t, 5); },
     c: mv([FESTSPOT[0] + 2.2, 1.6, FESTSPOT[2] + 5.4], [FESTSPOT[0] + 1.9, 1.8, FESTSPOT[2] + 4.8], [FESTSPOT[0], 1.2, FESTSPOT[2] - 0.3], null, 54, { shadow: 14 }) }],
  // 45 Nur Ben nicht.
  [{ o: SAD, s(k, t) { R.fest.visible = true; place(ben, [FESTSPOT[0] - 4.5, 0, FESTSPOT[2] + 2.5], 0.9, {}, 'sad'); ben.userData.head.rotation.x = 0.35; R.setConfetti(V(FESTSPOT), t, 5); }, c: mv([FESTSPOT[0] - 2.6, 1.3, FESTSPOT[2] + 5.0], [FESTSPOT[0] - 2.7, 1.3, FESTSPOT[2] + 4.7], [FESTSPOT[0] - 4.5, 1.0, FESTSPOT[2] + 2.5], null, 46, { shadow: 8 }) }],
  // 46 Er hat mich angeschaut.
  [{ o: SAD, s(k, t) { R.fest.visible = true; place(ben, [FESTSPOT[0] - 4.5, 0, FESTSPOT[2] + 2.5], 0.9 + 0.4 * ease(k), {}, 'nervous'); }, c: faceCam(ben, 1.1, 0.25, 0.0, 44) }],
  // 47 Und ganz leise „Danke“ gesagt.
  [{ o: DAY, s(k, t) { R.fest.visible = true; place(ben, [FESTSPOT[0] - 1.25, 0, FESTSPOT[2] + 1.45], 1.4, {}, k > 0.4 ? 'tearsmile' : 'nervous'); talk(ben, t, k > 0.45 && k < 0.85); place(ich, [FESTSPOT[0] - 0.5, 0, FESTSPOT[2] + 1.6], -1.6, {}, 'smile'); },
     c: mv([FESTSPOT[0] - 0.9, 1.4, FESTSPOT[2] + 5.6], [FESTSPOT[0] - 0.9, 1.38, FESTSPOT[2] + 5.2], [FESTSPOT[0] - 0.9, 1.1, FESTSPOT[2] + 1.5], null, 52, { shadow: 6 }) }],
  // 48 Seitdem sitzt Lena in der Pause wieder neben mir.
  [{ o: DAY, s(k, t) { sitBench(ich, -0.45, 'grin'); sitBench(lena, 0.45, 'grin'); ich.userData.head.rotation.y = -0.35; lena.userData.head.rotation.y = 0.35; talk(lena, t); yardLife(t); }, c: mv([BENCH[0] + 6.0, 1.6, BENCH[2] + 5.0], [BENCH[0] + 4.8, 1.4, BENCH[2] + 4.0], [BENCH[0] + 0.1, 0.9, BENCH[2] + 0.1], null, 46, { shadow: 10 }) },
   { o: DAY, s(k, t) { sitBench(ich, -0.45, 'grin'); sitBench(lena, 0.45, 'grin'); laugh(lena, t); laugh(ich, t, 2); }, c: mv([BENCH[0] + 2.0, 1.15, BENCH[2] + 2.9], [BENCH[0] + 1.8, 1.1, BENCH[2] + 2.6], [BENCH[0] + 0.1, 0.95, BENCH[2] + 0.1], null, 46, { shadow: 6 }) }],
  // 49 Bei den Tauben.
  [{ o: DAY, s(k, t) { sitBench(ich, -0.45, 'grin'); sitBench(lena, 0.45, 'grin'); [[-1.15], [1.15]].forEach(([off], i) => { const [x, , z] = BX(off, 0); pig(1 + i, [x, 0.53, z], 0.5, t, false, 0.9); }); pigOnHead(0, ich, t, 0.75); for (let i = 0; i < 4; i++) pig(4 + i, [BENCH[0] + 0.6 + i * 0.6, 0, BENCH[2] + 1.6 + (i % 2) * 0.5], 0.5 + i, t, false, 0.9); },
     c: mv([BENCH[0] + 2.6, 0.7, BENCH[2] + 3.4], [BENCH[0] + 2.4, 0.75, BENCH[2] + 3.1], [BENCH[0] + 0.2, 0.8, BENCH[2] + 0.4], null, 48, { shadow: 6 }) }],
  // 50 Und Ben?
  [{ o: DAY, s(k, t) { walk(ben, [BENCH[0] + 6, 0, BENCH[2] + 5], [BENCH[0] + 4, 0, BENCH[2] + 3.5], 0.3 + 0.5 * k, 'smile', 7); R.breadBag.visible = true; ben.updateMatrixWorld(true); R.breadBag.position.copy(wp(ben.userData.arms[1]).add(V([0, -0.55, 0]))); }, c: faceCam(ben, 2.0, 0.3, 0.2, 48) }],
  // 51 Der füttert sie jeden Tag.
  [{ o: DAY, s(k, t) { place(ben, [BENCH[0] + 3.4, 0, BENCH[2] + 3.0], -2.3, {}, 'grin'); const a = ben.userData.arms[1]; a.rotation.set(-1.1 - 0.4 * Math.sin(t * 8), 0, -0.2); R.breadBag.visible = true; ben.userData.arms[0].rotation.set(-0.8, 0, 0.2); ben.updateMatrixWorld(true); R.breadBag.position.copy(wp(ben.userData.arms[0]).add(V([0.1, -0.55, 0.3])));
      R.crumbs.visible = true; R.crumbs.position.set(BENCH[0] + 2.4, 0, BENCH[2] + 2.2); for (let i = 0; i < 9; i++) { const ang = i / 9 * Math.PI * 2; const g = pig(i, [BENCH[0] + 2.4 + Math.sin(ang) * 1.1, 0, BENCH[2] + 2.2 + Math.cos(ang) * 1.1], ang + Math.PI, t + i, false, 0.95); g.rotation.x = 0.45 * Math.max(0, Math.sin(t * 9 + i * 1.3)); } },
     c: mv([BENCH[0] + 6.4, 1.6, BENCH[2] + 6.0], [BENCH[0] + 6.0, 1.5, BENCH[2] + 5.5], [BENCH[0] + 2.8, 0.7, BENCH[2] + 2.6], null, 48, { shadow: 10 }) }],
  // 52 Freiwillig.
  [{ o: DAY, s(k, t) { place(ben, [BENCH[0] + 3.4, 0, BENCH[2] + 3.0], -2.3 + Math.PI * 0.75, {}, 'grin'); pigOnHead(0, ben, t, 0.8); for (let i = 1; i < 6; i++) { const ang = i / 6 * Math.PI * 2; pig(i, [BENCH[0] + 3.4 + Math.sin(ang) * 1.0, 0, BENCH[2] + 3.0 + Math.cos(ang) * 1.0], ang + Math.PI, t + i, false, 0.9); } }, c: faceCam(ben, 1.6, 0.35, 0.15, 46) }],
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
  W.reset(); FL.intensity = 0; R.fest.visible = false; R.keyGlow.scale.setScalar(0.7);
  sh.s?.(k, t);
  const c = sh.c(k);
  const m = E.setMode('day', sh.o || DAY);
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.ready = true;
