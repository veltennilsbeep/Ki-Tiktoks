// Video „Meine Schule – Direktor für einen Tag“ (B1 Switch-up, Ich = Star) – Staging + Kamera pro Einstellung, Timing aus direktor/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, KID, OFFICE, CLASS, MENSA, TOWER, BALC, DESKS } from './world_direktor.js';
import { pose } from './avatar.js';

const E = await createEngine();
const TL = await (await fetch('/direktor/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, bock, insp, mama, hm, kids } = R;

// ---------- Helfer ----------
const V = (a) => new THREE.Vector3(...a);
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const mv = (p0, p1, t0, t1, fov = 46, o = {}) => k => { const e = ease(k); return { pos: V(p0).lerp(V(p1 || p0), e), target: V(t0).lerp(V(t1 || t0), e), fov: Array.isArray(fov) ? fov[0] + (fov[1] - fov[0]) * e : fov, ...(typeof o === 'function' ? o(k) : o) }; };
const dyn = (f) => k => f(k);
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
const sc = a => a.userData.sc;
const lerp3 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, (p[1] ?? 0) + ((q[1] ?? 0) - (p[1] ?? 0)) * k, p[2] + (q[2] - p[2]) * k];
const look = (p, q) => Math.atan2(q[0] - p[0], q[2] - p[2]);
const A = v => [v.x, v.y, v.z];
const O = (x, y, z) => [OFFICE[0] + x, OFFICE[1] + y, OFFICE[2] + z];
const C = (x, y, z) => [CLASS[0] + x, CLASS[1] + y, CLASS[2] + z];
const MN = (x, y, z) => [MENSA[0] + x, MENSA[1] + y, MENSA[2] + z];
function place(a, p, ry = 0, ps = {}, face) { a.visible = true; a.rotation.order = 'YXZ'; a.position.set(p[0], p[1] ?? 0, p[2]); a.rotation.set(0, ry, 0); pose(a, ps); if (face) a.userData.setFace(face); return a; }
const headW = a => { a.updateMatrixWorld(true); return wp(a.userData.head).add(V([0, 0.2 * sc(a), 0])); };
const talk = (a, t, on = true) => a.userData.setMouthOpen(on && Math.sin(t * 22) > -0.2);
const armsUp = (a, v = 1) => a.userData.arms.forEach((m, i) => { m.rotation.x = -2.9 * v; m.rotation.z = (i ? 0.25 : -0.25) * v; });
const handUp = (a, i = 1) => { a.userData.arms[i].rotation.set(-3.0, 0, i ? 0.15 : -0.15); };
const handsHead = (a) => a.userData.arms.forEach((m, i) => m.rotation.set(-2.6, 0, i ? 0.5 : -0.5));
const laugh = (a, t, i = 0) => { a.userData.setFace('grin'); a.userData.setMouthOpen(Math.sin(t * 18 + i) > -0.3); a.userData.torso.rotation.x = -0.15 + 0.08 * Math.sin(t * 16 + i); };
const cheer = (a, t, i = 0) => { armsUp(a, 1); a.userData.setFace('grin'); a.userData.setMouthOpen(Math.sin(t * 16 + i) > -0.2); a.position.y += Math.max(0, Math.sin(t * 9 + i * 1.4)) * 0.25; };
const faceCam = (a, d = 1.0, side = 0.35, up = 0.05, fov = 44, o = {}) => dyn(k => { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]);
  return { pos: h.clone().addScaledVector(fw, d - 0.08 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: h.clone().add(V([0, -0.04, 0])), fov, shadow: 6, ...(typeof o === 'function' ? o(k) : o) }; });
const sitAt = (a, p, ry, face, ps = {}, seatH = 0.47) => place(a, [p[0], p[1] + seatH - 1.5 * S * sc(a), p[2]], ry, { sit: true, ...ps }, face);
function walk(a, p0, p1, k, face, speed = 9, amp = 0.6) { return place(a, lerp3(p0, p1, k), look(p0, p1), { walk: k * speed, amp }, face); }
const shake = (a = 1) => ({ shake: a });

// ---------- Licht (Licht ist Regie) ----------
// Los-Morgen: tiefe, warme Morgensonne. Tag: knallig sonnig. Büro: warm, Holz. Klasse/Mensa: hell und frisch.
// Inspektorin/Chaos: kühler, härter, mehr Vignette. Aufgeräumt: goldenes Nachmittagslicht mit Glanz. Neuer Morgen: rosa-weiches Licht.
const MORN = { skyTop: 0x3a7ae0, skyHor: 0xffd8b0, fog: 0xf4e6d8, fogD: 0.0016, key: [0xffd8a8, 3.0, [-0.75, 0.45, 0.6]], hemi: [0xd8e4ff, 0xb09070, 1.0], fill: 0.3, rim: [0xffc890, 0.8], env: 0.55, clouds: true, stars: false, sat: 1.24, con: 1.08, vig: 0.2, bloom: 0.24, exp: 0.98 };
const DAY = { skyTop: 0x2a6ad8, skyHor: 0xe8f4ff, fog: 0xeaf0f8, fogD: 0.0013, key: [0xfff4e0, 3.1, [-0.4, 0.8, 0.55]], hemi: [0xd8e8ff, 0xb0a080, 1.0], fill: 0.32, rim: [0xffe0b0, 0.55], env: 0.6, clouds: true, stars: false, sat: 1.25, con: 1.08, vig: 0.17, bloom: 0.2, exp: 0.97 };
const OFF = { ...DAY, key: [0xffe0b0, 1.9, [-0.2, 0.6, -0.8]], hemi: [0xfff0e0, 0x6a4a2a, 0.9], fill: 0.22, rim: [0xffd8a0, 0.5], env: 0.5, clouds: false, fogD: 0.0005, sat: 1.22, vig: 0.24, bloom: 0.26, exp: 1.0 };
const CLS = { ...DAY, key: [0xfff0d8, 2.0, [-0.9, 0.55, 0.2]], hemi: [0xf0f8ff, 0x8a7a6a, 1.05], fill: 0.25, rim: [0xffe8c0, 0.45], env: 0.6, clouds: false, fogD: 0.0005, sat: 1.22, vig: 0.2, bloom: 0.22, exp: 1.0 };
const MNS = { ...CLS, key: [0xfff0d8, 1.8, [0.2, 0.6, 0.9]] };
const TENSE = { ...OFF, key: [0xc8d8ff, 1.8, [0.6, 0.5, 0.6]], hemi: [0xc8d4f4, 0x4a4040, 0.9], fill: 0.12, rim: [0xffa860, 0.6], env: 0.3, sat: 1.02, con: 1.12, vig: 0.36, bloom: 0.18, exp: 0.98 };
const MESS = { ...MNS, key: [0xd8e4ff, 1.5, [0.3, 0.6, 0.8]], hemi: [0xc8d4f0, 0x4a4040, 0.85], sat: 1.08, con: 1.1, vig: 0.32 };
const MESSOUT = { ...DAY, skyTop: 0x5a7aa8, skyHor: 0xc8d4e0, key: [0xe0e8ff, 2.0, [0.5, 0.7, 0.5]], hemi: [0xc8d4e8, 0x6a6050, 1.0], clouds: true, sat: 1.06, con: 1.1, vig: 0.3, bloom: 0.15 };
const GOLD = { ...DAY, skyTop: 0x3a6ad0, skyHor: 0xffd8a0, key: [0xffc880, 3.0, [0.8, 0.4, 0.5]], hemi: [0xffe8d0, 0x9a7a50, 1.0], rim: [0xffc070, 0.9], sat: 1.26, bloom: 0.34, exp: 1.0 };
const GOLDIN = { ...OFF, key: [0xffc880, 2.2, [0.2, 0.45, -0.8]], rim: [0xffc070, 0.8], bloom: 0.32 };
const NEXT = { ...MORN, skyTop: 0x6a8ad8, skyHor: 0xffc8c0, fog: 0xf8e0e0, key: [0xffc8a8, 2.8, [0.75, 0.4, 0.6]], rim: [0xffb0b0, 0.8], sat: 1.22 };
const SEPIA = { ...CLS, sep: 0.8, vig: 0.32, bloom: 0.15 };

// ---------- Standard-Aufstellungen ----------
// Los-Ziehung im Hof: Kinder schauen zur Trommel, Lehrer + Eltern dazwischen
const CROWD = [[-6, 14], [-3, 13], [0, 12.5], [3, 13], [6, 14], [-7.5, 17.5], [-4.5, 17], [4.5, 17], [7.5, 17.5], [1.5, 16.5]];
function crowd(t, o = {}) { kids.forEach((a, i) => { const [x, z] = CROWD[i]; place(a, [x, 0, z], look([x, 0, z], [0, 0, -4]) + Math.PI * 0, {}, 'grin'); a.userData.head.rotation.x = -0.35; if (o.cheer) cheer(a, t, i); else a.userData.setMouthOpen(Math.sin(t * 6 + i) > 0.6); });
  if (!o.noMe) { place(ich, o.mp || [0, 0, 15.2], Math.PI, {}, o.face || 'smile'); ich.userData.head.rotation.x = -0.35; }
  if (o.adults) { place(bock, [-9.5, 0, 12], look([-9.5, 0, 12], [0, 0, -4]), {}, 'grim'); bock.userData.head.rotation.x = -0.3; place(mama, [9.6, 0, 12.5], look([9.6, 0, 12.5], [0, 0, -4]), {}, 'smile'); mama.userData.head.rotation.x = -0.3; place(hm, [-11.5, 0, 15], look([-11.5, 0, 15], [0, 0, -4]), {}, 'smile'); } }
function drumSpin(t, speed = 1) { R.drum.rotation.x = t * 1.4 * speed; R.crank.rotation.x = t * 2.2 * speed; }
// Büro: ich im großen Sessel hinter dem Schreibtisch
function office(t, o = {}) { const cy = 0.75; place(ich, O(0, 0.78 - 1.5 * S * KID + 0.05, -3.4), 0, { sit: true, desk: o.desk ?? true }, o.face || 'grin'); ich.userData.gtie.visible = true; R.chair.rotation.y = o.chairRy || 0; }
function deskMic(on = true) { R.onAir.material.emissiveIntensity = on ? 3 : 0.4; R.onAirSign.material.emissiveIntensity = on ? 1.6 : 0; }
// Klasse: Kinder an den Pulten, Bock allein hinten, Lehrerin vorne (Frau = mama nicht; hm nicht) – Lehrkraft: insp nie hier
function classRoom(t, o = {}) {
  const seat = (a, d, side, face) => sitAt(a, C(DESKS[d][0] + side * 0.42, 0, DESKS[d][1] + 0.62), Math.PI, face, { desk: true });
  seat(kids[0], 0, -1, 'smile'); seat(kids[1], 0, 1, 'smile'); seat(kids[2], 1, -1, 'smile'); seat(kids[4], 2, 1, 'smile'); seat(kids[5], 3, -1, 'grin'); seat(kids[6], 4, 1, 'smile'); seat(kids[7], 5, -1, 'grin');
  sitAt(bock, C(-0.42, 0, 3.6 + 0.62), Math.PI, o.bface || 'grim', { desk: true }); bock.userData.bag.visible = true;
  if (o.hand) { handUp(bock, 1); bock.position.y += 0.05 * Math.abs(Math.sin(t * 10)); bock.userData.torso.rotation.z = 0.06 * Math.sin(t * 8); }
}
// Hof voller Pizza-Chaos
function messYard(t) { R.yardMess.visible = true; R.slides.visible = true; R.pizzaSign.visible = true; }
// Rutschen-Stau: Beine schauen aus dem Ausgang
function jam(t, n = 3) { const cv = R.slideCurves[1]; const p = cv.getPointAt(1), tg = cv.getTangentAt(1).normalize(); const q = new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), tg.clone().negate());
  [kids[3], kids[8], kids[9]].slice(0, n).forEach((a, i) => { a.visible = true; a.quaternion.copy(q); a.position.copy(p).addScaledVector(tg, 0.55 + i * 0.05).add(V([(i - 1) * 0.32, 0.0 + i * 0.12, 0])); pose(a, {}); a.userData.legs.forEach((l, j) => l.rotation.x = 0.4 * Math.sin(t * 14 + i + j * 2)); }); }
// Kind rutscht: u = 0..1 entlang der Rutsche
function slideKid(a, ci, u, face = 'grin') { const cv = R.slideCurves[ci]; const p = cv.getPointAt(Math.min(1, u)), tg = cv.getTangentAt(Math.min(1, u)).normalize(); a.visible = true;
  const q = new THREE.Quaternion().setFromUnitVectors(V([0, 0, 1]), V([tg.x, 0, tg.z]).normalize()); a.quaternion.copy(q); a.rotateX(-0.9); a.position.copy(p).add(V([0, -0.7, 0])); pose(a, { sit: true }); armsUp(a, 0.9); a.userData.setFace(face); a.userData.setMouthOpen(true); return a; }
function clockAt(pos, ry, h, m = 0, s = 1) { const c = R.bigClock; c.visible = true; c.position.set(...pos); c.rotation.set(0, ry, 0); c.scale.setScalar(s); R.hands[0].rotation.z = -(h % 12 + m / 60) / 12 * Math.PI * 2; R.hands[1].rotation.z = -m / 60 * Math.PI * 2; }

// ---------- Shot-Plan ----------
const PL = [
  // 0 An meiner Schule wird jeden Morgen ausgelost, wer einen Tag lang Direktor ist.
  [{ o: MORN, s(k, t) { crowd(t, { adults: true }); drumSpin(t); }, c: mv([3, 2.2, 31.5], [2, 5, 28], [0, 13, 0], [0, 17, -2], [62, 58], { shadow: 45 }) },
   { o: MORN, s(k, t) { drumSpin(t, 1.6); }, c: mv([9, 27.5, 12], [7, 26.5, 10.5], [0, 25.6, -4], [0, 25.4, -4], 46, { shadow: 16 }) },
   { o: MORN, s(k, t) { crowd(t, { adults: true }); drumSpin(t, 0.6); const e = Math.min(1, k * 1.3); R.ball.visible = true; R.ball.position.set(0, 21.4 - e * 3.4, -2.4 + e * 5.0); kids.forEach((a, i) => { if (k > 0.5) armsUp(a, 0.6); }); }, c: mv([0, 3.2, 26], [0, 3.6, 24.5], [0, 16, 2], [0, 15, 2], 50, { shadow: 40 }) }],
  // 1 Heute bin ich's.
  [{ o: MORN, s(k, t) { crowd(t, { cheer: true, face: 'grin', mp: [0, 0, 15.2] }); place(ich, [0, 0, 15.2], 0, {}, 'grin'); cheer(ich, t, 3); ich.userData.setMouthOpen(true); ich.updateMatrixWorld(true);
       R.slip.visible = true; const h = wp(ich.userData.arms[1]); R.slip.position.copy(h).add(V([-0.45, 0.85, 0.1])); R.slip.scale.setScalar(0.7); R.setConf([0, 0, 15], t, 5, 7); },
     c: mv([0.6, 1.5, 19.2], [0.5, 1.45, 18.6], [0, 1.6, 15.2], [0, 1.7, 15.2], 50, { shadow: 8 }) }],
  // 2 Im Lostopf sind alle:
  [{ o: MORN, s(k, t) { drumSpin(t, 1.2); }, c: mv([0, 24.8, 7.6], [1.6, 25.6, 7.0], [0, 25.2, 0], null, 50, { shadow: 12 }) }],
  // 3 Schüler, Lehrer, sogar Eltern. (Galerie der Los-Direktoren)
  [{ o: OFF, s(k, t) { }, c: mv(O(0.6, 2.6, -2.0), O(0.6, 2.6, 1.2), O(-5.8, 2.6, -1.6), O(-5.8, 2.6, 1.8), 56, { shadow: 8 }) }],
  // 4 Ich krieg die goldene Krawatte, das Chefbüro und das Mikro für die ganze Schule.
  [{ o: OFF, s(k, t) { place(ich, O(0.8, 0, 1.4), Math.PI, {}, 'grin'); place(bock, O(0.8, 0, -0.1), 0, {}, 'grim'); bock.userData.arms.forEach((m, i) => m.rotation.set(-1.5, 0, i ? 0.35 : -0.35)); ich.userData.gtie.visible = k > 0.45; ich.userData.gtie.scale.setScalar(1); if (k > 0.45) R.setSparks(A(headW(ich).add(V([0, -0.5, -0.15]))), t, 0.4, 40, 0.6, 0xfff0a0); },
     c: dyn(k => { const h = headW(ich); return { pos: h.clone().add(V([0.55, -0.05, -1.25 + 0.1 * k])), target: h.clone().add(V([0, -0.3, 0])), fov: 46, shadow: 6 }; }) },
   { o: OFF, s(k, t) { office(t, { desk: false, chairRy: Math.sin(k * Math.PI * 2) * 0.6 }); ich.rotation.y = R.chair.rotation.y; armsUp(ich, 0.8); ich.userData.setMouthOpen(true); }, c: mv(O(2.4, 2.4, 3.6), O(1.8, 2.2, 3.0), O(0, 1.3, -2.8), null, 54, { shadow: 8 }) },
   { o: OFF, s(k, t) { office(t); deskMic(k > 0.4); }, c: mv(O(-1.5, 1.35, -0.6), O(-1.4, 1.3, -0.9), O(-0.9, 1.6, -2.0), O(-0.6, 1.5, -2.6), 44, { shadow: 4 }) }],
  // 5 Erste Durchsage:
  [{ o: OFF, s(k, t) { office(t, { face: 'grin' }); deskMic(true); talk(ich, t); ich.userData.torso.rotation.x = 0.2; }, c: mv(O(-0.4, 1.5, -0.4), O(-0.35, 1.5, -0.6), O(-0.3, 1.65, -3.3), null, 48, { shadow: 5 }) }],
  // 6 Hausaufgaben sind abgeschafft!
  [{ o: DAY, s(k, t) { crowd(t, { cheer: k > 0.5, noMe: true }); }, c: mv([-8.6, 1.3, 19.5], [-8.9, 1.5, 19.0], [-12, 6.2, 14], [-12, 6.6, 14], 50, { shadow: 14 }) }],
  // 7 Die ganze Schule jubelt.
  [{ o: DAY, s(k, t) { crowd(t, { cheer: true, noMe: true, adults: false }); place(hm, [-9, 0, 13], 0.6, {}, 'grin'); cheer(hm, t, 7); R.setConf([0, 0, 15], t, 9, 9); }, c: mv([0.5, 2.6, 8.0], [0.3, 2.8, 8.8], [0, 1.2, 16], [0, 1.4, 16], 62, { shadow: 16 }) }],
  // 8 Zweite:
  [{ o: OFF, s(k, t) { office(t); deskMic(true); talk(ich, t); handUp(ich, 0); ich.userData.arms[0].rotation.x = -2.4; }, c: faceCam(ich, 1.7, -0.6, 0.15, 46) }],
  // 9 In der Mensa gibt's nur noch Pizza.
  [{ o: MNS, s(k, t) { [[kids[0], -5, -0.45], [kids[1], -3.6, -0.45], [kids[2], 3.6, 0.45], [kids[4], 5, 0.45]].forEach(([a, x, s], i) => { sitAt(a, MN(x, 0, -1.5 + s * 2.3), s < 0 ? 0 : Math.PI, 'grin', { desk: true }); a.userData.setMouthOpen(Math.sin(t * 12 + i) > 0); }); },
     c: mv(MN(-6.6, 2.0, 4.2), MN(-6.3, 1.8, 3.4), MN(-4.4, 0.9, -2.2), null, 52, { shadow: 12 }) },
   { o: DAY, s(k, t) { R.pizzaSign.visible = true; R.pizzaSign.rotation.y = 0; R.pizzaSign.children[0].rotation.z = t * 1.2; place(kids[5], [44, 0, 17], Math.PI, {}, 'grin'); place(kids[6], [49, 0, 16.5], Math.PI, { walk: t * 8 }, 'grin'); place(kids[7], [46.5, 0, 19], Math.PI, { walk: t * 8 + 1 }, 'grin'); },
     c: mv([47, 2.0, 26], [47, 2.6, 24.5], [47, 6.5, 12], [47, 7.4, 12], 52, { shadow: 18 }) }],
  // 10 Dritte:
  [{ o: OFF, s(k, t) { office(t); deskMic(true); talk(ich, t); armsUp(ich, 0.9); }, c: mv(O(1.6, 1.9, 0.2), O(1.4, 1.85, 0.0), O(0, 1.7, -3.3), null, 46, { shadow: 5 }) }],
  // 11 Statt Treppen gibt's Rutschen.
  [{ o: DAY, s(k, t) { R.slides.visible = true; slideKid(kids[1], 1, 0.55 + 0.45 * k, 'grin'); slideKid(kids[2], 0, 0.35 + 0.5 * k, 'grin'); place(kids[0], [19.6, 0, 13], 0.3, {}, 'grin'); cheer(kids[0], t, 1); },
     c: mv([24, 2.2, 19], [23, 2.6, 18], [16, 3.6, 4], [17, 2.6, 6], 56, { shadow: 20 }) }],
  // 12 Und der echte Direktor, Herr Bock?
  [{ o: DAY, s(k, t) { R.slides.visible = true; R.pizzaSign.visible = true; walk(bock, [-4, 0, 24], [-2, 0, 18], k, 'grim', 6, 0.4); bock.userData.bag.visible = true; },
     c: mv([-1.2, 1.4, 14.5], [-1.4, 1.5, 14.0], [-3, 1.8, 22], [-2.2, 2.0, 18], 48, { shadow: 10 }) },
   { o: DAY, s(k, t) { place(bock, [-2, 0, 18], Math.PI * 0.85, {}, 'grim'); bock.userData.bag.visible = true; bock.userData.head.rotation.y = 0.2 * Math.sin(k * 3); }, c: faceCam(bock, 1.3, 0.35, 0.05, 44) }],
  // 13 Der sitzt heute in meiner Klasse.
  [{ o: CLS, s(k, t) { classRoom(t); }, c: mv(C(2.2, 2.6, -6.2), C(1.6, 2.4, -5.6), C(-0.4, 1.0, 3.6), null, 54, { shadow: 12 }) },
   { o: CLS, s(k, t) { classRoom(t); }, c: mv(C(-3.0, 1.7, 1.2), C(-2.2, 1.7, 2.0), C(-0.42, 1.55, 4.2), null, 46, { shadow: 6 }) }],
  // 14 Letzte Reihe.
  [{ o: CLS, s(k, t) { classRoom(t); }, c: mv(C(0.9, 1.3, 0.9), C(0.8, 1.35, 1.4), C(-0.42, 1.55, 4.2), null, 44, { shadow: 5 }) }],
  // 15 Mit Ranzen.
  [{ o: CLS, s(k, t) { classRoom(t); }, c: mv(C(1.4, 1.9, 6.4), C(1.0, 1.8, 6.0), C(-0.42, 1.35, 4.5), null, 44, { shadow: 5 }) }],
  // 16 Von ihm hab ich letzte Woche eine Sechs gekriegt. (Rückblende sepia)
  [{ o: SEPIA, s(k, t) { sitAt(ich, C(DESKS[1][0] - 0.42, 0, DESKS[1][1] + 0.62), Math.PI, k > 0.5 ? 'cry' : 'nervous', { desk: true }); place(bock, C(0.6, 0, DESKS[1][1] - 0.9), -0.3, {}, 'grim'); bock.userData.arms[1].rotation.set(-1.4, 0, 0); bock.updateMatrixWorld(true);
       R.test.visible = true; const h = wp(bock.userData.arms[1]); R.test.position.copy(h).lerp(V(C(-0.42, 0.82, DESKS[1][1] + 0.1)), ease(Math.min(1, k * 1.6))); R.test.rotation.set(-Math.PI / 2 * Math.min(1, k * 1.6), Math.PI, 0); },
     c: mv(C(-2.6, 2.2, DESKS[1][1] - 2.4), C(-2.4, 2.1, DESKS[1][1] - 2.1), C(0.0, 1.2, DESKS[1][1] - 0.2), null, 54, { shadow: 6 }) },
   { o: SEPIA, s(k, t) { sitAt(ich, C(DESKS[1][0] - 0.42, 0, DESKS[1][1] + 0.62), Math.PI, 'cry', { desk: true }); R.test.visible = true; R.test.position.set(...C(-0.42, 0.81, DESKS[1][1] + 0.05)); R.test.rotation.set(-Math.PI / 2, 0, Math.PI); },
     c: mv(C(-0.3, 1.75, DESKS[1][1] - 0.75), C(-0.32, 1.6, DESKS[1][1] - 0.6), C(-0.42, 0.85, DESKS[1][1] + 0.1), null, 48, { shadow: 4 }) }],
  // 17 Jetzt muss er sich melden, wenn er aufs Klo will.
  [{ o: CLS, s(k, t) { classRoom(t, { hand: true, bface: 'nervous' }); }, c: mv(C(-0.3, 1.8, 1.2), C(-0.35, 1.85, 1.6), C(-0.42, 1.9, 4.2), null, 48, { shadow: 6 }) },
   { o: OFF, s(k, t) { office(t, { desk: false, face: 'grin' }); ich.userData.arms.forEach((m, i) => m.rotation.set(-2.6, 0, i ? -1.1 : 1.1)); laugh(ich, t); deskMic(true); }, c: mv(O(0.6, 1.9, 0.6), O(0.5, 1.85, 0.2), O(0, 1.5, -3.4), null, 48, { shadow: 5 }) }],
  // 18 Um zehn ist die Pizza alle.
  [{ o: MNS, s(k, t) { R.pizzaStacks.forEach(g => g.visible = false); R.tablePizzas.forEach(p => p.visible = false); clockAt(MN(0, 3.3, -7.8), 0, 10, 0, 0.8);
       [[kids[0], -3, -4.6], [kids[1], -1, -4.8], [kids[4], 1, -4.6], [kids[5], 3, -4.8]].forEach(([a, x, z], i) => { place(a, MN(x, 0, z), Math.PI, {}, 'sad'); a.userData.arms.forEach(m => m.rotation.set(-1.2, 0, 0)); }); },
     c: mv(MN(0, 2.0, 1.5), MN(0, 2.1, 0.6), MN(0, 2.2, -7), null, 50, { shadow: 10 }) }],
  // 19 Um elf steckt die halbe Klasse in der Rutsche.
  [{ o: DAY, s(k, t) { R.slides.visible = true; clockAt([10, 10.8, -5.7], 0, 11, 0, 1.3); }, c: mv([13, 8.6, 4.5], [12.6, 8.8, 3.6], [10.5, 10.2, -5.7], null, 52, { shadow: 12 }) },
   { o: DAY, s(k, t) { R.slides.visible = true; jam(t, 3); place(hm, [14.6, 0, 10.4], look([14.6, 0, 10.4], [17, 0, 8.8]), {}, 'shocked'); hm.userData.arms.forEach(m => m.rotation.set(-1.4, 0, 0)); hm.userData.torso.rotation.x = 0.3 + 0.1 * Math.sin(t * 9); },
     c: mv([19.6, 1.6, 13.6], [19.2, 1.5, 13.0], [17, 0.8, 8.6], null, 50, { shadow: 10 }) }],
  // 20 Um zwölf muss ich als Direktor Mama anrufen.
  [{ o: OFF, s(k, t) { office(t, { face: 'nervous' }); clockAt(O(-4.3, 3.0, -4.84), 0, 12, 0, 0.5); }, c: mv(O(-3.2, 2.6, -2.2), O(-3.4, 2.7, -2.7), O(-4.3, 3.0, -4.8), null, 46, { shadow: 5 }) },
   { o: OFF, s(k, t) { office(t, { face: 'nervous', desk: false }); ich.userData.arms[1].rotation.set(-2.5, 0, 0.35); ich.updateMatrixWorld(true); const h = headW(ich); R.handset.visible = true; R.handset.position.set(0.0, 0.0, 0); R.phone.updateMatrixWorld(true);
       const loc = R.phone.worldToLocal(h.clone().add(V([0.22, -0.12, 0.05]))); R.handset.position.copy(loc); R.handset.rotation.set(0, 0, 1.3); },
     c: faceCam(ich, 2.2, 0.6, 0.3, 46) }],
  // 21 Wegen meiner Sechs.
  [{ o: OFF, s(k, t) { office(t, { face: 'nervous' }); R.test.visible = true; R.test.position.set(...O(0.3, 1.11, -2.0)); R.test.rotation.set(-Math.PI / 2, 0, Math.PI + 0.2); }, c: mv(O(0.5, 1.75, -0.6), O(0.45, 1.65, -0.8), O(0.3, 1.1, -2.0), null, 46, { shadow: 4 }) }],
  // 22 Ich verstell meine Stimme.
  [{ o: OFF, s(k, t) { office(t, { face: 'grim', desk: false }); ich.userData.arms[1].rotation.set(-2.5, 0, 0.35); ich.userData.arms[0].rotation.set(-1.2, 0, -0.2); ich.userData.torso.rotation.x = -0.15; ich.userData.head.rotation.x = -0.15; ich.updateMatrixWorld(true); const h = headW(ich); R.phone.updateMatrixWorld(true);
       R.handset.position.copy(R.phone.worldToLocal(h.clone().add(V([0.22, -0.12, 0.05])))); R.handset.rotation.set(0, 0, 1.3); talk(ich, t); },
     c: faceCam(ich, 1.9, -0.6, 0.25, 44) }],
  // 23 Dann steht die Schulinspektorin in der Tür.
  [{ o: TENSE, s(k, t) { office(t, { face: k > 0.5 ? 'shocked' : 'nervous' }); place(insp, O(3.4, 0, 4.4), Math.PI, {}, 'grim'); R.clip.visible = true; insp.updateMatrixWorld(true); R.clip.position.copy(wp(insp.userData.arms[0])).add(V([0.25, -0.35, -0.25])); R.clip.rotation.set(-0.3, Math.PI, 0); },
     c: mv(O(-0.6, 1.5, -2.6), O(-0.4, 1.55, -2.2), O(3.4, 1.7, 4.4), null, 44, { shadow: 10 }) },
   { o: TENSE, s(k, t) { place(insp, O(3.4, 0, 4.4), Math.PI, {}, 'grim'); R.clip.visible = true; insp.updateMatrixWorld(true); R.clip.position.copy(wp(insp.userData.arms[0])).add(V([0.25, -0.35, -0.25])); R.clip.rotation.set(-0.3, Math.PI, 0); }, c: faceCam(insp, 1.6, 0.3, -0.25, 44) }],
  // 24 „Wenn hier Chaos ist, wird das Los abgeschafft.“
  [{ o: TENSE, s(k, t) { place(insp, O(3.0, 0, 3.4), Math.PI - 0.3, {}, 'grim'); talk(insp, t); insp.userData.arms[1].rotation.set(-1.5, 0, 0.2); }, c: faceCam(insp, 1.25, -0.35, 0.0, 44) },
   { o: TENSE, s(k, t) { office(t, { face: 'shocked', desk: false }); handsHead(ich); }, c: faceCam(ich, 2.0, 0.3, 0.3, 46, shake(0.5)) }],
  // 25 „Für immer.“
  [{ o: TENSE, s(k, t) { place(insp, O(3.0, 0, 3.4), Math.PI - 0.3, {}, 'grim'); talk(insp, t); }, c: faceCam(insp, 0.95, 0.15, -0.35, 40) }],
  // 26 Überall Pizza.
  [{ o: MESS, s(k, t) { R.mess.visible = true; R.pizzaStacks.forEach(g => g.visible = false); R.tablePizzas.forEach(p => p.visible = false); [[kids[0], -4, 2, 'grin'], [kids[5], 3, -2, 'grin']].forEach(([a, x, z, f], i) => { place(a, MN(x, 0, z), 0.5 + i * 2, { walk: t * 10 + i }, f); armsUp(a, 0.7); }); },
     c: mv(MN(5.6, 3.4, 6.6), MN(4.8, 3.0, 6.0), MN(-1, 0.2, -2), null, 56, { shadow: 14, ...shake(0.3) }) }],
  // 27 Kinder in der Rutsche.
  [{ o: MESSOUT, s(k, t) { messYard(t); jam(t, 3); place(hm, [14.6, 0, 10.4], look([14.6, 0, 10.4], [17, 0, 8.8]), {}, 'shocked'); hm.userData.arms.forEach(m => m.rotation.set(-1.4, 0, 0)); hm.userData.torso.rotation.x = 0.35 + 0.12 * Math.sin(t * 9); },
     c: mv([17.6, 1.6, 13.2], [17.4, 1.5, 12.6], [17, 0.7, 8.6], null, 52, { shadow: 10 }) }],
  // 28 Ich hab keine Ahnung.
  [{ o: TENSE, s(k, t) { office(t, { face: 'shocked', desk: false }); handsHead(ich); ich.userData.head.rotation.y = 0.35 * Math.sin(t * 7); }, c: mv(O(0, 2.3, 0.2), O(0, 2.0, -0.6), O(0, 1.2, -3.4), null, 52, k => ({ shadow: 6, shake: 0.4 })) }],
  // 29 Da meldet sich Herr Bock.
  [{ o: TENSE, s(k, t) { office(t, { face: 'shocked' }); place(insp, O(3.0, 0, 3.4), Math.PI - 0.3, {}, 'grim'); place(bock, O(1.6, 0, 3.6), Math.PI + 0.2, {}, 'smile'); bock.userData.bag.visible = true; handUp(bock, 1); },
     c: mv(O(-1.4, 1.6, -2.2), O(-1.2, 1.6, -1.9), O(2.2, 1.9, 3.6), null, 46, { shadow: 8 }) }],
  // 30 „Ein Direktor muss nicht alles allein machen.“
  [{ o: OFF, s(k, t) { place(bock, O(1.2, 0, 2.0), Math.PI + 0.35, {}, 'smile'); bock.userData.bag.visible = true; talk(bock, t); bock.userData.arms[0].rotation.set(-0.8, 0, 0.3); }, c: faceCam(bock, 1.2, -0.3, 0.05, 44) },
   { o: OFF, s(k, t) { office(t, { face: k > 0.4 ? 'smile' : 'nervous' }); }, c: faceCam(ich, 1.35, 0.35, 0.05, 44) }],
  // 31 Ich nehm das Mikro.
  [{ o: OFF, s(k, t) { office(t, { face: 'grim' }); ich.userData.torso.rotation.x = 0.25 * ease(k); R.deskMic.rotation.y = 0.3 * k; deskMic(k > 0.6); }, c: mv(O(-1.8, 1.3, -1.4), O(-1.7, 1.3, -1.7), O(-0.7, 1.4, -2.4), O(-0.5, 1.6, -2.9), 46, { shadow: 4 }) }],
  // 32 Letzte Durchsage:
  [{ o: OFF, s(k, t) { office(t, { face: 'grim' }); deskMic(true); talk(ich, t); ich.userData.torso.rotation.x = 0.25; }, c: mv(O(0, 3.2, 3.4), O(0, 2.6, 2.4), O(0, 2.4, -4.8), O(0, 2.0, -3.5), 52, { shadow: 8 }) }],
  // 33 Wer jetzt aufräumt, kommt morgen zweimal in den Lostopf!
  [{ o: MESSOUT, s(k, t) { messYard(t); }, c: mv([14.5, 4.2, 21], [14.2, 4.5, 20.4], [11.5, 6.0, 13.6], [11.5, 6.3, 13.6], 46, { shadow: 14 }) },
   { o: MESSOUT, s(k, t) { messYard(t); R.yardMess.children.forEach((c, i) => { if (i % 3 === 0) c.visible = k < 0.4 + (i % 7) * 0.08; }); [0, 1, 2, 4, 5, 6, 7].forEach((n, i) => { const a = kids[n]; const x0 = -10 + i * 3.2; walk(a, [x0, 0, 26 - (i % 2) * 3], [x0 + 2.5, 0, 10 + (i % 3) * 2], (k + i * 0.13) % 1, 'grin', 14, 0.9); a.userData.arms.forEach(m => m.rotation.set(-1.3, 0, 0)); }); },
     c: mv([0, 3.0, 4.6], [0, 3.4, 3.4], [0, 0.8, 22], null, 58, { shadow: 20 }) }],
  // 34 Zwei Minuten später glänzt die ganze Schule.
  [{ o: GOLD, s(k, t) { R.slides.visible = true; R.pizzaSign.visible = true; drumSpin(t, 0.5); R.setSparks([0, 6, 10], t, 14, 240, 2.2, 0xfff6c0); }, c: mv([-14, 4, 38], [-10, 8, 34], [0, 9, 2], [0, 11, 0], 58, { shadow: 45 }) },
   { o: GOLDIN, s(k, t) { R.setSparks(MN(0, 1.5, 0), t, 6, 200, 1.4, 0xfff6c0); }, c: mv(MN(-6, 2.6, 6.6), MN(-4, 2.4, 6.4), MN(0, 1.0, -3), MN(1.5, 1.0, -3), 54, { shadow: 12 }) }],
  // 35 Die Inspektorin nickt.
  [{ o: GOLD, s(k, t) { R.slides.visible = true; place(insp, [1.6, 0, 18], -0.4, {}, k > 0.5 ? 'smile' : 'grim'); insp.userData.head.rotation.x = 0.3 * Math.max(0, Math.sin(k * Math.PI * 2)); R.clip.visible = true; insp.updateMatrixWorld(true); R.clip.position.copy(wp(insp.userData.arms[0])).add(V([0.1, -0.35, 0.25])); R.clip.rotation.set(-0.3, -0.4, 0); }, c: faceCam(insp, 1.3, 0.3, 0.0, 44) }],
  // 36 Das Los bleibt.
  [{ o: GOLD, s(k, t) { crowd(t, { cheer: true, noMe: true }); drumSpin(t, 1.5); R.setConf([0, 0, 15], t, 9, 10); }, c: mv([0, 4, 30], [0, 7, 28], [0, 22, -2], [0, 24, -3], 52, { shadow: 40 }) }],
  // 37 Herr Bock gibt mir die Hand.
  [{ o: GOLD, s(k, t) { place(ich, [-0.6, 0, 18], Math.PI / 2, {}, 'smile'); ich.userData.gtie.visible = true; place(bock, [0.75, 0, 18], -Math.PI / 2, {}, 'smile'); bock.userData.bag.visible = true;
       const sh = 0.12 * Math.sin(t * 14); ich.userData.arms[1].rotation.set(-1.25 + sh, 0, 0.25); bock.userData.arms[0].rotation.set(-1.15 + sh, 0, -0.2); R.slides.visible = true; },
     c: mv([0.2, 1.4, 21.6], [0.1, 1.4, 20.9], [0.05, 1.3, 18], null, 46, { shadow: 8 }) },
   { o: GOLD, s(k, t) { place(ich, [-0.6, 0, 18], Math.PI / 2, {}, 'smile'); ich.userData.gtie.visible = true; place(bock, [0.75, 0, 18], -Math.PI / 2, {}, 'grin'); bock.userData.bag.visible = true; R.slides.visible = true; const sh = 0.12 * Math.sin(t * 14); ich.userData.arms[1].rotation.set(-1.25 + sh, 0, 0.25); bock.userData.arms[0].rotation.set(-1.15 + sh, 0, -0.2); }, c: faceCam(bock, 1.25, -0.4, 0.05, 44) }],
  // 38 „Bester Schultag seit vierzig Jahren.“ – Bock rutscht mit Ranzen aus der Rutsche
  [{ o: GOLD, s(k, t) { R.slides.visible = true; if (k < 0.45) slideKid(bock, 0, 0.9 + 0.1 * k / 0.45, 'grin'); else { const ep = R.slideCurves[0].getPointAt(1); place(bock, [ep.x, 0.25, ep.z + 1.4], 0.4, {}, 'grin'); armsUp(bock, 0.9); } bock.userData.bag.visible = true; talk(bock, t); kids.slice(0, 3).forEach((a, i) => { place(a, [-20.4 + i * 1.3, 0, 10.6 + i * 0.4], 0.9, {}, 'grin'); laugh(a, t, i); }); },
     c: mv([-15.6, 1.6, 14.4], [-15.9, 1.5, 13.8], [-17, 1.1, 9.4], null, 50, { shadow: 10 }) }],
  // 39 Am nächsten Morgen wird neu gelost.
  [{ o: NEXT, s(k, t) { crowd(t, { adults: true }); drumSpin(t, 1.4); }, c: mv([-6, 2.0, 36], [-4, 3.4, 33], [0, 18, -2], [0, 22, -3], 56, { shadow: 45 }) },
   { o: NEXT, s(k, t) { crowd(t, { adults: true }); drumSpin(t, 0.8); const e = Math.min(1, k * 1.3); R.ball.visible = true; R.ball.position.set(0, 21.4 - e * 3.4, -2.4 + e * 5.0); }, c: mv([6, 1.4, 20], [5, 1.8, 18.5], [0, 14, -1], [0, 18, -2], 50, { shadow: 40 }) }],
  // 40 Die neue Direktorin ist … meine Mama.
  [{ o: NEXT, s(k, t) { crowd(t, { face: 'nervous' }); place(ich, [0, 0, 15.2], 0, {}, k > 0.6 ? 'shocked' : 'nervous'); R.slip.visible = true; R.setSlip(1); R.slip.position.set(0, 1.6, 15.8); R.slip.rotation.set(0, 0, 0.04 * Math.sin(t * 3)); ich.userData.arms.forEach(m => m.rotation.set(-1.4, 0, 0)); R.slip.scale.setScalar(0.65); },
     c: mv([0.15, 1.75, 18.0], [0.1, 1.7, 17.4], [0, 1.6, 15.8], null, 44, { shadow: 6 }) },
   { o: NEXT, s(k, t) { crowd(t, { cheer: true }); place(mama, [BALC[0], BALC[1], BALC[2]], 0, {}, 'grin'); mama.userData.gtie.visible = true; mama.userData.arms[1].rotation.set(-2.9 + 0.4 * Math.sin(t * 8), 0, 0.3); place(ich, [0.6, 0, 15.6], Math.PI, {}, 'shocked'); ich.userData.head.rotation.x = -0.4; R.setConf([0, 9, 6], t, 4, 6); },
     c: mv([1.8, 9.4, 12.4], [1.6, 9.5, 11.6], [0, 9.7, 4.4], null, 46, { shadow: 10 }) }],
  // 41 Erste Durchsage:
  [{ o: OFF, s(k, t) { place(mama, O(0, 0.78 - 1.5 * S + 0.05, -3.4), 0, { sit: true, desk: true }, 'grin'); mama.userData.gtie.visible = true; deskMic(true); talk(mama, t); mama.userData.torso.rotation.x = 0.2; }, c: mv(O(-0.4, 1.7, -0.3), O(-0.35, 1.7, -0.6), O(-0.3, 1.85, -3.3), null, 48, { shadow: 5 }) }],
  // 42 Hausaufgaben.
  [{ o: DAY, s(k, t) { crowd(t, { face: 'shocked' }); place(ich, [0, 0, 15.2], 0, {}, 'shocked'); kids.forEach(a => a.userData.setFace('shocked')); }, c: mv([0.3, 1.45, 17.6], [0.25, 1.45, 17.3], [0, 1.45, 15.2], null, 46, { shadow: 6, shake: 0.5 }) }],
  // 43 Doppelt.
  [{ o: OFF, s(k, t) { place(mama, O(0, 0.78 - 1.5 * S + 0.05, -3.4), 0, { sit: true, desk: false }, 'grin'); mama.userData.gtie.visible = true; deskMic(true); talk(mama, t); handUp(mama, 1); mama.userData.arms[1].rotation.set(-2.7, 0, -0.2); }, c: faceCam(mama, 1.5, 0.4, 0.05, 46) }],
  // 44 Für mich.
  [{ o: DAY, s(k, t) { place(ich, [0, 0, 15.2], 0, {}, 'cry'); ich.userData.head.rotation.x = 0.15; ich.userData.torso.rotation.x = 0.1; kids.slice(0, 4).forEach((a, i) => { place(a, [-2.4 + i * 1.6, 0, 12.6 - (i % 2) * 0.5], 0.0, {}, 'grin'); laugh(a, t, i); }); }, c: faceCam(ich, 1.4, 0.0, 0.15, 46) }],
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
  W.reset(); R.drum.rotation.x = t * 0.5;
  sh.s?.(k, t);
  const c = sh.c(k);
  const m = E.setMode('day', sh.o || DAY);
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.ready = true;
