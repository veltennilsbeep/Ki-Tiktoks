// Video „Meine Schule – Drachenrennen“ (B6 Wettkampf) – Staging + Kamera pro Einstellung, Timing aus drachen/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, KID, CLASS, STALL, TUN, FOUNT, ARCH, CLIFF, TOWER, DESKS } from './world_drachen.js';
import { pose } from './avatar.js';

const E = await createEngine();
const TL = await (await fetch('/drachen/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, tim, dir, funk, boy, kids, D } = R;
const K = D.kruemel, DO = D.donner;

// ---------- Helfer ----------
const V = (a) => new THREE.Vector3(...a);
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const mv = (p0, p1, t0, t1, fov = 46, o = {}) => k => { const e = ease(k); return { pos: V(p0).lerp(V(p1 || p0), e), target: V(t0).lerp(V(t1 || t0), e), fov: Array.isArray(fov) ? fov[0] + (fov[1] - fov[0]) * e : fov, ...(typeof o === 'function' ? o(k) : o) }; };
const lin = (p0, p1, t0, t1, fov = 46, o = {}) => k => ({ pos: V(p0).lerp(V(p1 || p0), k), target: V(t0).lerp(V(t1 || t0), k), fov, ...o });
const dyn = (f) => k => f(k);
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
const sc = a => a.userData.sc;
const lerp3 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, (p[1] ?? 0) + ((q[1] ?? 0) - (p[1] ?? 0)) * k, p[2] + (q[2] - p[2]) * k];
const look = (p, q) => Math.atan2(q[0] - p[0], q[2] - p[2]);
const A = v => [v.x, v.y, v.z];
const C = (x, y, z) => [CLASS[0] + x, CLASS[1] + y, CLASS[2] + z];
const ST = (x, y, z) => [STALL[0] + x, STALL[1] + y, STALL[2] + z];
function place(a, p, ry = 0, ps = {}, face) { a.visible = true; a.rotation.order = 'YXZ'; a.position.set(p[0], p[1] ?? 0, p[2]); a.rotation.set(0, ry, 0); pose(a, ps); if (face) a.userData.setFace(face); return a; }
const headW = a => { a.updateMatrixWorld(true); return wp(a.userData.head).add(V([0, 0.2 * sc(a), 0])); };
const talk = (a, t, on = true) => a.userData.setMouthOpen(on && Math.sin(t * 22) > -0.2);
const armsUp = (a, v = 1) => a.userData.arms.forEach((m, i) => { m.rotation.x = -2.9 * v; m.rotation.z = (i ? 0.25 : -0.25) * v; });
const laugh = (a, t, i = 0) => { a.userData.setFace('grin'); a.userData.setMouthOpen(Math.sin(t * 18 + i) > -0.3); a.userData.torso.rotation.x = -0.15 + 0.08 * Math.sin(t * 16 + i); a.userData.arms[i % 2].rotation.set(-0.6, 0, i % 2 ? -0.9 : 0.9); };
const faceCam = (a, d = 1.0, side = 0.35, up = 0.05, fov = 44, o = {}) => dyn(k => { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]);
  return { pos: h.clone().addScaledVector(fw, d - 0.08 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: h.clone().add(V([0, -0.04, 0])), fov, shadow: 6, ...o }; });
const sitAt = (a, p, ry, face, ps = {}, seatH = 0.47) => place(a, [p[0], p[1] + seatH - 1.5 * S * sc(a), p[2]], ry, { sit: true, ...ps }, face);
function walk(a, p0, p1, k, face, speed = 9, amp = 0.6) { return place(a, lerp3(p0, p1, k), look(p0, p1), { walk: k * speed, amp }, face); }

// ---------- Drachen-Helfer ----------
// Drache hinstellen: p = Fußpunkt, ry = Blickrichtung, pitch = Nase hoch (+) / runter (-), roll = Kurvenlage
function drag(d, p, ry = 0, o = {}) { d.visible = true; d.rotation.order = 'YXZ'; d.position.set(...p); d.rotation.set(-(o.pitch || 0), ry, o.roll || 0); const U = d.userData; U.reset();
  if (o.neck != null) U.neckPose(o.neck, o.neckY || 0); if (o.head != null) U.headPose(o.head, o.headY || 0, o.headZ || 0); if (o.mouth != null) U.mouth(o.mouth); if (o.eyes != null) U.eyes(o.eyes);
  if (o.lie) { U.tuck(0.75); U.body.position.y = 0.58; } if (o.tuck != null) U.tuck(o.tuck); if (o.flap != null) U.flap(o.flap); if (o.fold) U.fold(); U.tailSwing(o.tail ?? 0.12, o.t || 0); return d; }
// Flug: Flügelschlag mit Frequenz f, Beine eingezogen, Hals nach vorn
function fly(d, p, ry, t, o = {}) { const f = o.f ?? 6, amp = o.amp ?? 0.75; const ph = Math.sin(t * f + (o.ph || 0));
  drag(d, [p[0], p[1] + 0.12 * ph * d.userData.size, p[2]], ry, { neck: o.neck ?? 0.35, head: o.head ?? -0.15, tuck: 1, t, tail: 0.18, ...o, flap: (o.flapBase ?? 0.15) + amp * ph }); if (o.eyes != null) d.userData.eyes(o.eyes); if (o.mouth != null) d.userData.mouth(o.mouth); return d; }
// Reiter in den Sattel setzen (folgt Drehung des Drachen)
function ride(a, d, face = 'grin', o = {}) { d.updateMatrixWorld(true); const q = d.getWorldQuaternion(new THREE.Quaternion()); const p = d.userData.seatW();
  a.visible = true; a.position.copy(p).add(V([0, -1.5 * S * sc(a) + 0.06, -0.02]).applyQuaternion(q)); a.quaternion.copy(q); pose(a, { sit: true });
  a.userData.legs.forEach((l, i) => { l.rotation.x = -1.15; l.rotation.z = i ? -0.5 : 0.5; }); a.userData.arms.forEach((m, i) => m.rotation.set(-0.9, 0, i ? 0.2 : -0.2)); if (face) a.userData.setFace(face); if (o.lean) a.userData.torso.rotation.x = o.lean; return a; }
// Kamera relativ zum Drachen (lokale Offsets, Ziel lokal)
const dcam = (d, off, tgt, fov = 48, o = {}) => dyn(k => { d.updateMatrixWorld(true); const m = d.matrixWorld; const P = V(off).applyMatrix4(m), T = V(tgt).applyMatrix4(m); return { pos: P, target: T, fov, shadow: 10, ...(typeof o === 'function' ? o(k) : o) }; });
// Kamera aufs Drachengesicht
const dface = (d, dist = 2.4, side = 0.5, up = 0.3, fov = 42, o = {}) => dyn(k => { d.updateMatrixWorld(true); const h = d.userData.headW(); const q = d.userData.head.getWorldQuaternion(new THREE.Quaternion());
  const fw = V([0, 0, 1]).applyQuaternion(q); fw.y = 0; fw.normalize(); const rt = V([fw.z, 0, -fw.x]).normalize(); const sz = d.userData.size; const hc = h.clone().addScaledVector(fw, 0.3 * sz).add(V([0, 0.12 * sz, 0]));
  return { pos: hc.clone().addScaledVector(fw, dist - 0.12 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: hc, fov, shadow: 6, ...o }; });
const shake = (a = 1) => ({ shake: a });
// Wasserstrahl des Brunnens (Bogen aus dem Statuenmaul ins Becken)
function jetAnim(t) { R.statue.updateMatrixWorld(true); const m = R.statue.userData.mouthW(); R.jet.children.forEach((d, i) => { const u = ((d.userData.t + t * 0.8) % 1); d.position.set(m.x, m.y + 1.2 * u - 2.6 * u * u, m.z + 2.4 * u); }); }

// ---------- Licht (Licht ist Regie) ----------
// Schule/Training: sonniger Vormittag, warm. Renntag: kräftiger, blauer Himmel. Berg: Nebel, kühl. Tunnel: dunkel mit Kristallen + Laternen.
// Stall „Schäm“: dämmrig, blau-kalt mit warmer Laterne. Foto: Abendsonne, golden. Ende: heller Morgen im Stall. Rückblende 1974: sepia.
const DAY = { skyTop: 0x2a64d0, skyHor: 0xffe6c8, fog: 0xe8eef6, fogD: 0.0014, key: [0xffe4bc, 3.3, [-0.62, 0.56, 0.55]], hemi: [0xd8e6ff, 0xa89878, 0.82], fill: 0.22, rim: [0xffdcaa, 1.1], rimCam: true, env: 0.5, clouds: true, stars: false, sat: 1.16, con: 1.07, vig: 0.24, bloom: 0.22, exp: 0.98 };
const RACE = { ...DAY, skyTop: 0x1f58c8, skyHor: 0xdcecff, fog: 0xdfe9f6, key: [0xfff0d8, 3.4, [-0.5, 0.62, 0.55]], con: 1.08 };
const FOG = { ...DAY, skyTop: 0x9aaab8, skyHor: 0xdfe6ea, fog: 0xd8e0e6, fogD: 0.018, key: [0xf4f0e8, 1.8, [-0.3, 0.8, 0.4]], hemi: [0xe0e8f0, 0x7a8070, 1.1], rim: [0xf0f4ff, 0.8], sat: 1.04, con: 1.05, vig: 0.28, bloom: 0.2, exp: 1.0, clouds: false };
const TUNL = { skyTop: 0x05060a, skyHor: 0x0a0c12, fog: 0x0a0c12, fogD: 0.012, key: [0xffe6c0, 0.2, [0, 1, 0.2]], hemi: [0x8a9ac0, 0x3a2a20, 0.7], fill: 0.0, rim: [0x9ae0ff, 0.9], rimCam: true, env: 0.3, clouds: false, stars: false, vig: 0.32, bloom: 0.38, exp: 1.08, sat: 1.1, con: 1.08 };
const CLS = { ...DAY, key: [0xffdcae, 2.0, [-0.9, 0.5, 0.2]], hemi: [0xfff0e0, 0x7a5a3a, 0.7], fill: 0.16, rim: [0xffd8a0, 0.8], env: 0.4, clouds: false, fogD: 0.0006, sat: 1.14, vig: 0.3, bloom: 0.26, exp: 1.0 };
const SAD = { ...CLS, key: [0x8aa0d8, 0.8, [-0.9, 0.5, 0.1]], hemi: [0x8a9ad0, 0x2a2420, 0.6], fill: 0.12, rim: [0xffa860, 0.7], env: 0.25, sat: 0.92, con: 1.06, vig: 0.38, bloom: 0.25, exp: 1.0 };
const EVE = { ...CLS, key: [0xffa050, 2.3, [-0.95, 0.35, 0.05]], hemi: [0xffd8b0, 0x4a3020, 0.62], fill: 0.12, rim: [0xffb060, 0.9], env: 0.35, sat: 1.14, vig: 0.34, bloom: 0.32, exp: 1.0 };
const MORN = { ...CLS, key: [0xfff0d0, 2.2, [-0.6, 0.6, 0.6]], hemi: [0xfff4e8, 0x8a6a4a, 0.9], env: 0.5, sat: 1.15, vig: 0.26, bloom: 0.24 };
const SEPIA = { ...DAY, sep: 0.82, vig: 0.3, bloom: 0.15 };

// ---------- Standard-Aufstellungen ----------
// Hof: Drachen an den Stalltoren, Kinder dabei. Krümel + ich vorne in der Mitte.
function yard(t, o = {}) {
  drag(D.rubin, [-11, 0, 8], 1.2, { t, neck: -0.4, head: 0.2 }); drag(D.lila, [11, 0, 6], -1.3, { t, neck: -0.6, head: 0.3, mouth: 0.2 }); drag(D.gold, [10, 0, 19], -2.0, { t, neck: -0.3 });
  place(kids[0], [-9.4, 0, 8.6], -1.9, {}, 'smile'); kids[0].userData.arms[1].rotation.set(-1.5, 0, 0.2);
  place(kids[2], [9.6, 0, 7.2], 1.2, {}, 'grin'); kids[2].userData.arms[0].rotation.set(-1.4, 0, -0.2);
  place(kids[3], [8.2, 0, 18.4], 0.9, {}, 'smile');
  if (!o.noK) drag(K, o.kp || [-2.2, 0, 21], o.kr ?? 0.4, { t, neck: -0.45, head: 0.25, eyes: 0.75 + 0.25 * Math.max(0, Math.sin(t * 2)) });
  if (!o.noMe) place(ich, o.mp || [-0.6, 0, 22.2], o.mr ?? -0.3, {}, o.face || 'grin');
  jetAnim(t);
}
// Startaufstellung am Bogen (Drachen schauen nach -z, Richtung Schule/Berg)
const LINE = [[-6, 30.5], [-2.2, 31.5], [2.2, 31.5], [6, 30.5]];
function startLine(t, o = {}) {
  drag(DO, [11, 0, 32.5], Math.PI, { t, neck: -0.3, head: 0.3 }); ride(tim, DO, 'grin');
  [[D.rubin, kids[1]], [D.lila, kids[2]], [D.gold, kids[3]]].forEach(([d, a], i) => { drag(d, [[-3.2, 0, 31], [0.6, 0, 31.5], [4.2, 0, 31.2]][i], Math.PI, { t, neck: -0.35, head: 0.25 }); ride(a, d, 'grin'); });
  if (!o.noK) { drag(K, [-7.4, 0, 31.5], Math.PI, { t, neck: -0.45, head: 0.3, eyes: 0.6 }); ride(ich, K, o.face || 'grin'); }
  crowd(t, o.cheer ?? 0.5);
}
// Zuschauer auf den Tribünen
function crowd(t, cheer = 0.5) { [[-13.6, 12], [-13.6, 15], [-14.6, 19], [13.6, 13], [14.6, 17], [13.6, 21]].forEach(([x, z], i) => { const a = kids[[0, 4, 5, 6, 7, 4][i]]; if (a.visible && i === 5) return; const y = Math.abs(x) > 14 ? 1.1 : 0.55; place(a, [x, y, z], x < 0 ? 1.57 : -1.57, {}, 'grin'); if (Math.sin(t * 7 + i) < cheer * 2 - 1) armsUp(a, 1); a.userData.setMouthOpen(Math.sin(t * 15 + i) > 0); }); }

// ---------- Shot-Plan ----------
const PL = [
  // 0 An meiner Schule bekommt jeder einen eigenen Drachen.
  [{ o: DAY, s(k, t) { yard(t, { noK: true, noMe: true }); fly(D.rubin, lerp3([9, 3.0, 8.5], [-4, 3.6, 8.5], k), -Math.PI / 2 - 0.1, t, { amp: 0.8, roll: 0.15 }); ride(kids[0], D.rubin, 'grin'); tim.visible = false;
       const p = lerp3([-11, 20.5, 3], [5, 21.5, 4], k); fly(D.gold, p, Math.PI / 2 + 0.1, t, { amp: 0.8, roll: -0.12, ph: 1.3 }); ride(kids[3], D.gold, 'grin'); },
     c: mv([0.9, 3.6, 25.4], [0.5, 4.3, 23.8], [0.6, 12.2, -2], [0.6, 13.0, -2], 60, { shadow: 40, dof: false }) },
   { o: DAY, s(k, t) { yard(t, { noK: true, noMe: true }); drag(D.rubin, [-11, 0, 8], 1.2, { t, neck: -0.75 + 0.2 * k, head: 0.55, mouth: 0.15 }); place(kids[0], [-9.4, 0, 8.6], -1.9, {}, 'grin'); kids[0].userData.arms[1].rotation.set(-1.6, 0, 0.1); },
     c: mv([-5.4, 1.9, 13.2], [-5.7, 1.95, 12.8], [-10.0, 1.7, 8.2], null, 50, { shadow: 10 }) }],
  // 1 Meiner ist der kleinste und älteste.
  [{ o: DAY, s(k, t) { drag(DO, [-5.2, 0, 15], 0.5, { t, neck: -0.35, head: 0.2 }); drag(D.rubin, [4.6, 0, 15.5], -0.5, { t, neck: -0.4, head: 0.25 }); drag(K, [-0.2, 0, 19.5], 0.05, { t, neck: -0.55, head: 0.3, eyes: k > 0.55 && k < 0.7 ? 0.1 : 0.7 }); place(ich, [1.3, 0, 20.2], -0.4, {}, 'nervous'); ich.userData.arms[0].rotation.set(-0.9, 0, 0.5); jetAnim(t); },
     c: mv([0.6, 1.5, 30.5], [0.4, 1.7, 28.8], [-0.2, 2.6, 15], [-0.2, 2.4, 16], 58, { shadow: 16 }) }],
  // 2 Er heißt Krümel.
  [{ o: DAY, s(k, t) { yard(t, { kp: [-2.2, 0, 21], kr: 0.4 }); drag(K, [-2.2, 0, 21], 0.4, { t, neck: -0.45, head: 0.15, mouth: 0.15 + 0.15 * k, eyes: 0.8 }); },
     c: dface(K, 3.56, -0.6, 0.25, 40) }],
  // 3 Er schnarcht im Unterricht und niest Funken statt Feuer.
  [{ o: CLS, s(k, t) { classRoom(t); drag(K, C(-2.25, 0, 4.4), Math.PI, { lie: true, neck: 0.1, head: 0.25, eyes: 0, mouth: 0.12 + 0.06 * Math.sin(t * 3), t }); K.userData.body.scale.y = 1 + 0.03 * Math.sin(t * 3); R.setZzz(A(K.userData.headW().add(V([0.3, 0.45, 0.2]))), t, 0.18); },
     c: dyn(k => { const h = K.userData.headW(); return { pos: h.clone().add(V([-2.0 + 0.1 * k, 0.95, -3.4])), target: h.clone().add(V([1.0, 0.25, 0.7])), fov: 50, shadow: 6 }; }) },
   { o: CLS, s(k, t) { classRoom(t, { me: k > 0.4 ? 'shocked' : 'smile' }); const sn = k > 0.35; drag(K, C(-2.25, 0, 4.4), Math.PI, { lie: true, neck: 0.25 - (sn ? 0.3 * Math.min(1, (k - 0.35) * 5) : 0), head: sn ? -0.15 : 0.35, eyes: sn ? 0.25 : 0.0, mouth: k > 0.25 && k < 0.4 ? 0.5 : sn ? 0.35 : 0.1, t });
       if (sn) { const m = K.userData.mouthW(); R.setSparks(A(m), t, 1, 160, 1.4, 0xffa020, [0, 0.12, -1], (k - 0.35) / 0.65); R.setFlash(A(m), 1.1 * Math.max(0, 1 - (k - 0.35) * 2.5)); } },
     c: dyn(k => { const h = K.userData.headW(); return { pos: h.clone().add(V([1.0, 0.55, -2.4])), target: h.clone().add(V([0.2, 0.05, 0.2])), fov: 52, shadow: 6, shake: k > 0.38 && k < 0.6 ? 0.6 : 0 }; }) }],
  // 4 Einmal im Jahr ist das große Drachenrennen.
  [{ o: RACE, s(k, t) { startLine(t, { cheer: 0.6 }); R.setConf([0, 0, 24], t, 10, 12); },
     c: mv([0, 3.0, 45], [0, 3.8, 43], [0, 5.5, 27], [0, 6.5, 27], 58, { shadow: 30 }) },
   { o: RACE, s(k, t) { const dz = -30 - 40 * k; fly(D.rubin, [-8, 48, dz], Math.PI, t, { ph: 0.4 }); ride(kids[1], D.rubin); fly(D.lila, [2, 50, dz - 6], Math.PI, t, { ph: 2 }); ride(kids[2], D.lila); fly(DO, [10, 52, dz + 4], Math.PI, t, { f: 5 }); ride(tim, DO); fly(D.gold, [-2, 46, dz + 8], Math.PI, t, { ph: 1 }); ride(kids[3], D.gold); },
     c: dyn(k => { const dz = -30 - 40 * k; return { pos: V([14, 58, dz + 22]), target: V([0, 46, dz - 6]), fov: 52, shadow: 60 }; }) }],
  // 5 Um die ganze Stadt, über den Berg und zurück.
  [{ o: RACE, s(k, t) { R.setConf([0, 0, 24], t, 10, 12); }, c: mv([30, 70, 90], [20, 110, 40], [0, 20, -40], [0, 40, -250], 56, { shadow: 200 }) }],
  // 6 Wer gewinnt, hat ein Jahr lang keine Hausaufgaben.
  [{ o: RACE, s(k, t) { R.trophyBig.visible = true; R.trophyBig.position.set(0, 1.25, 24.5); R.trophyBig.rotation.y = t * 0.8; R.signHA.visible = true; R.signHA.position.set(0, 3.6, 24.3); jetAnim(t);
       const ped = R.trophyBig; R.setSparks([0, 2.2, 24.5], t, 1.1, 60, 0.7, 0xfff0a0); },
     c: mv([0, 2.7, 35.5], [0, 2.8, 34.2], [0, 2.5, 24.4], [0, 2.8, 24.4], 44, { shadow: 8 }) },
   { o: RACE, s(k, t) { [kids[0], kids[2], kids[5], kids[3]].forEach((a, i) => { place(a, [-2.4 + i * 1.6, 0, 27.5 - (i % 2) * 0.8], Math.PI, {}, 'grin'); armsUp(a, 1); a.userData.setMouthOpen(Math.sin(t * 16 + i) > -0.2); a.position.y = Math.max(0, Math.sin(t * 9 + i * 1.4)) * 0.25; }); R.setConf([0, 0, 26], t, 5, 6); },
     c: mv([0.2, 1.6, 23.2], [0.1, 1.65, 22.6], [0, 1.5, 28], null, 54, { shadow: 8 }) }],
  // 7 Tim fliegt Donner, den größten Drachen der Schule.
  [{ o: DAY, s(k, t) { yard(t, { noK: true, noMe: true }); const e = ease(k); const p = lerp3([4, 9, 4], [2, 0, 15], Math.min(1, e * 1.2)); const fl = e < 0.8; if (fl) fly(DO, p, 0.2, t, { f: 4, amp: 0.9, neck: -0.1 }); else drag(DO, [2, 0, 15], 0.2, { t, neck: -0.2, head: 0.2, flap: 0.9 * (1 - (e - 0.8) * 4), mouth: 0.4 }); ride(tim, DO, 'grin');
       if (k > 0.6) R.setPoof([2, 0.4, 15], (k - 0.6) / 0.4, 1.1, 0xe8dcc8); },
     c: mv([-0.5, 1.0, 26], [-0.4, 1.1, 25], [2.6, 6.5, 13], [2.4, 4.6, 14], 54, { shadow: 20, ...shake(0.4) }) },
   { o: DAY, s(k, t) { yard(t, { noK: true, noMe: true }); drag(DO, [2, 0, 15], 0.2, { t, neck: -0.25, head: 0.2, flap: 0.35, mouth: 0.2 }); ride(tim, DO, 'grin'); tim.userData.arms[1].rotation.set(-2.6, 0, 0.3); },
     c: dyn(k => { DO.updateMatrixWorld(true); const h = headW(tim); return { pos: h.clone().add(V([-0.6 + 0.1 * k, 0.1, 2.0])), target: h.clone().add(V([0, -0.15, 0])), fov: 44, shadow: 8 }; }) }],
  // 8 Er hat jedes Jahr gewonnen.
  [{ o: DAY, s(k, t) { drag(DO, [2, 0, 13], 0.1, { t, neck: -0.45, head: 0.3 }); place(tim, [1.0, 0, 17.4], 0.15, {}, 'grin'); tim.userData.arms.forEach((m, i) => m.rotation.set(-1.4, 0, i ? -0.8 : 0.8));
       R.timCups.forEach((c, i) => { c.visible = true; c.position.set(-0.2 + i * 1.2 + (i === 1 ? 0 : 0), 0, 18.2 - (i === 1 ? 0.3 : 0)); }); jetAnim(t); },
     c: mv([1.2, 1.1, 21.8], [1.15, 1.2, 21.2], [1.1, 1.3, 17.2], null, 46, { shadow: 10 }) }],
  // 9 „Mit dem Opa kommst du nicht mal vom Boden hoch.“
  [{ o: DAY, s(k, t) { yard(t, { kp: [-2.2, 0, 21], kr: 0.4, face: 'sad' }); place(tim, [1.8, 0, 19.0], -1.0, { point: true }, 'grin'); talk(tim, t); tim.userData.arms[1].rotation.set(-1.5, -0.2, 0); drag(DO, [5.5, 0, 14], -0.4, { t, neck: -0.4, head: 0.3 }); },
     c: faceCam(tim, 1.4, -0.5, 0.05, 46, { shadow: 8 }) },
   { o: DAY, s(k, t) { yard(t, { kp: [-2.2, 0, 21], kr: 0.4, face: 'sad' }); drag(K, [-2.2, 0, 21], 0.4, { t, neck: -0.6 - 0.2 * k, head: 0.5, eyes: 0.45 }); place(tim, [1.8, 0, 19.0], -1.0, {}, 'grin'); talk(tim, t); },
     c: dface(K, 3.72, 0.7, 0.3, 42) }],
  // 10 Beim Training schläft Krümel mitten in der Luft ein.
  [{ o: DAY, s(k, t) { const p = lerp3([-50, 10.5, 28], [-50, 10.8, 10], k); fly(K, p, Math.PI, t, { f: 5 }); ride(ich, K, 'grin'); },
     c: dyn(k => { const p = lerp3([-50, 10.5, 28], [-50, 10.8, 10], k); return { pos: V([p[0] + 5.5, p[1] + 1.2, p[2] - 7]), target: V([p[0], p[1] + 0.8, p[2]]), fov: 50, shadow: 14 }; }) },
   { o: DAY, s(k, t) { const p = lerp3([-50, 10.8, 10], [-50, 9.6, 4], k); fly(K, p, Math.PI, t, { f: 4 * (1 - k), amp: 0.6 * (1 - k), flapBase: 0.4, eyes: Math.max(0, 1 - k * 3), neck: 0.2 + 0.4 * k, head: 0.3, pitch: -0.25 * k }); ride(ich, K, k > 0.5 ? 'shocked' : 'smile'); R.setZzz(A(K.userData.headW().add(V([0.2, 0.5, 0]))), t, 0.35); },
     c: dcam(K, [2.2, 2.0, 4.4], [0, 1.9, 1.3], 44) }],
  // 11 Wir landen im Brunnen.
  [{ o: DAY, s(k, t) { yard(t, { noK: true, noMe: true }); const e = Math.min(1, k * 1.8); const p = lerp3([FOUNT[0] - 9, 9, FOUNT[2] + 6], [FOUNT[0] - 1.5, 0.2, FOUNT[2] + 1.5], e * e);
       if (k < 0.55) { fly(K, p, 2.2, t, { f: 0, amp: 0, flapBase: 0.6, eyes: 0, pitch: -0.5, neck: 0.4 }); ride(ich, K, 'shocked'); armsUp(ich, 0.8); }
       else { drag(K, [FOUNT[0] - 1.5, -0.3, FOUNT[2] + 2.2], 2.2, { neck: 0.1, head: -0.2, eyes: 0.4, mouth: 0.3, flap: 0.5, t }); place(ich, [FOUNT[0] + 0.8, 0.45, FOUNT[2] + 3.0], 0.4, {}, 'shocked'); armsUp(ich, 0.6);
         R.setPoof([FOUNT[0] - 0.5, 1.0, FOUNT[2] + 2.5], 0.2 + (k - 0.55) / 0.45 * 0.75, 0.75, 0xbfe8ff); R.setSparks([FOUNT[0] - 0.5, 1.6, FOUNT[2] + 2.5], t, 1.8, 200, 1.6, 0x9ad8ff); } },
     c: mv([FOUNT[0] + 5, 3.2, FOUNT[2] + 10.5], [FOUNT[0] + 4.6, 2.8, FOUNT[2] + 9.6], [FOUNT[0] - 1.5, 2.0, FOUNT[2] + 2], null, 52, k => ({ shadow: 14, shake: k > 0.55 ? 1.2 : 0 })) }],
  // 12 Die ganze Schule lacht.
  [{ o: DAY, s(k, t) { yard(t, { noK: true, noMe: true }); [[-2.1, 19.9], [-0.7, 20.5], [0.8, 20.4], [2.2, 19.8], [-1.4, 21.8], [1.5, 21.8]].forEach(([x, z], i) => { const a = [kids[0], kids[1], kids[2], kids[4], kids[5], kids[6]][i]; place(a, [x, 0, z], look([x, 0, z], [0, 0, 12]), {}, 'grin'); laugh(a, t, i); if (i % 2) a.userData.arms[1].rotation.set(-1.5, 0, 0); });
       drag(K, [FOUNT[0] - 1.5, -0.3, FOUNT[2] + 2.2], 2.2, { neck: 0.1, head: -0.2, eyes: 0.5, flap: 0.4, t }); place(ich, [FOUNT[0] + 0.8, 0.45, FOUNT[2] + 3.0], 0.4, {}, 'cry'); jetAnim(t); },
     c: mv([0.5, 1.8, 16.0], [0.45, 1.8, 16.3], [0, 1.3, 20.8], null, 58, { shadow: 10 }) }],
  // 13 Ich schäm mich so, dass ich ihn ganz hinten in den Stall stelle.
  [{ o: SAD, s(k, t) { place(ich, ST(0.3, 0, 5), Math.PI, {}, 'cry'); ich.userData.head.rotation.x = 0.3; drag(K, ST(-0.6, 0, 7.6), Math.PI, { neck: -0.7, head: 0.6, eyes: 0.5, t }); },
     c: faceCam(ich, 1.3, 0.3, 0.1, 44, { shadow: 6 }) },
   { o: SAD, s(k, t) { const z = 4 - 14 * k; walk(ich, ST(0.5, 0, 4), ST(0.6, 0, -10), k, 'sad', 10, 0.45); drag(K, ST(-0.5, 0, z + 2.2), Math.PI, { neck: -0.75, head: 0.6, eyes: 0.5, t }); K.userData.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 9 + i * 1.6) * 0.35); },
     c: mv(ST(0.2, 2.4, 13.5), ST(0.1, 2.5, 12), ST(0, 1.4, -4), ST(0, 1.3, -10), 46, { shadow: 16 }) }],
  // 14 Neben ein altes, verstaubtes Foto.
  [{ o: SAD, s(k, t) { },
     c: mv(ST(3.6, 2.4, -12.6), ST(4.4, 2.35, -13.2), ST(6.8, 2.25, -14), null, 40, { shadow: 6 }) }],
  // 15 Hab ich nie genau angeschaut.
  [{ o: SAD, s(k, t) { drag(K, ST(4.2, 0, -13.4), -Math.PI / 2 + 0.25, { lie: true, neck: -0.25 + 0.1 * k, head: 0.35, eyes: 0.45, t }); walk(ich, ST(0.6, 0, -7), ST(0.5, 0, 2), k, 'sad', 8, 0.45); },
     c: mv(ST(0.5, 1.4, -16.4), ST(0.5, 1.4, -16.1), ST(0.6, 1.1, -6), null, 50, { shadow: 12 }) }],
  // 16 Renntag.
  [{ o: RACE, s(k, t) { startLine(t, { cheer: 0.8 }); R.setConf([0, 0, 22], t, 12, 12); }, c: mv([-16, 14, 52], [-12, 12, 48], [0, 3, 30], null, 52, { shadow: 30 }) }],
  // 17 Startschuss!
  [{ o: RACE, s(k, t) { startLine(t, { cheer: 0.9 }); place(funk, [-11.2, 0, 28.6], Math.PI / 2 + 0.3, {}, k > 0.3 ? 'grin' : 'smile'); funk.userData.arms[1].rotation.set(-2.9 + 0.8 * Math.max(0, Math.sin(Math.min(1, k * 2) * Math.PI)), 0, 0.2); funk.updateMatrixWorld(true); const h = wp(funk.userData.arms[1]); R.flag.visible = true; R.flag.position.copy(h).add(V([0, 0.65, 0])); R.flag.rotation.z = 0.4 * Math.sin(t * 14);
       if (k > 0.3) R.setConf([-4, 0, 26], t, 3, 6); },
     c: mv([-8.2, 1.7, 30.6], [-8.4, 1.75, 30.4], [-11.2, 2.3, 28.6], null, 48, { shadow: 8 }) }],
  // 18 Donner ist sofort weg.
  [{ o: RACE, s(k, t) { startLine(t, { cheer: 0.9 }); const e = Math.pow(k, 1.6); const p = lerp3([11, 0, 32.5], [11, 16, 16], e); fly(DO, p, Math.PI, t, { f: 7, amp: 0.95, pitch: 0.5 * Math.min(1, k * 3) }); ride(tim, DO, 'grin'); R.setPoof([11, 0.4, 32.0], Math.min(0.95, 0.3 + k * 1.1), 1.3, 0xe8dcc8); },
     c: mv([12.5, 1.8, 44], [12.7, 2.0, 43.6], [11, 4, 30], [11, 9, 22], 56, { shadow: 20, shake: 0.5 }) }],
  // 19 Krümel gähnt.
  [{ o: RACE, s(k, t) { startLine(t, { noK: true }); DO.visible = false; tim.visible = false; drag(K, [-7.4, 0, 31.5], Math.PI, { t, neck: -0.45 + 0.25 * Math.sin(k * Math.PI), head: 0.0 - 0.35 * Math.sin(k * Math.PI), eyes: 0.15, mouth: Math.sin(k * Math.PI) }); ride(ich, K, 'grim'); ich.userData.arms[0].rotation.set(-2.6, 0, 0.6); },
     c: dface(K, 3.72, -0.7, 0.2, 44) }],
  // 20 Wir sind Letzter.
  [{ o: RACE, s(k, t) { const z0 = -20 - 18 * k; fly(K, [-3, 30, z0 + 22], Math.PI, t, { f: 3, amp: 0.45 }); ride(ich, K, 'grim'); fly(D.rubin, [-8, 36, z0 - 8], Math.PI, t, { ph: 1 }); ride(kids[1], D.rubin); fly(D.lila, [3, 38, z0 - 14], Math.PI, t, { ph: 2 }); ride(kids[2], D.lila); fly(D.gold, [-1, 37, z0 - 20], Math.PI, t); ride(kids[3], D.gold); fly(DO, [6, 40, z0 - 30], Math.PI, t, { f: 5 }); ride(tim, DO); },
     c: dcam(K, [0.9, 2.6, -6.5], [0, 2.2, 8], 52, { shadow: 30 }) }],
  // 21 Über der Stadt.
  [{ o: RACE, s(k, t) { const p = lerp3([10, 44, -60], [8, 44, -76], k); fly(K, p, Math.PI + 0.1, t, { f: 4, amp: 0.6, roll: 0.15 }); ride(ich, K, 'smile'); },
     c: dyn(k => { const p = lerp3([10, 44, -60], [8, 44, -76], k); return { pos: V([p[0] + 7, p[1] + 2.5, p[2] + 3]), target: V([p[0], p[1] + 0.6, p[2]]), fov: 48, shadow: 20 }; }) }],
  // 22 Dann der Berg.
  [{ o: RACE, s(k, t) { const p = lerp3([0, 44, -120], [0, 45, -134], k); fly(K, p, Math.PI, t, { f: 4, amp: 0.6 }); ride(ich, K, 'shocked'); fly(D.rubin, [-14, 47, p[2] - 30], Math.PI, t); ride(kids[1], D.rubin); fly(DO, [10, 50, p[2] - 40], Math.PI, t, { f: 5 }); ride(tim, DO); },
     c: dcam(K, [0.5, 1.4, -3.2], [0, 6, 30], 50, { shadow: 30 }) }],
  // 23 Nebel.
  [{ o: FOG, s(k, t) { R.fogBanks.visible = false; const p = lerp3([0, 46, -160], [0, 46, -168], k); fly(K, p, Math.PI, t, { f: 4, amp: 0.6 }); ride(ich, K, 'nervous'); },
     c: dcam(K, [-3.2, 2.0, 5.0], [0, 1.5, 0], 46, { shadow: 20 }) }],
  // 24 Alle fliegen außen rum.
  [{ o: { ...FOG, fogD: 0.009 }, s(k, t) { R.fogBanks.visible = false; const a0 = 0.1 + 0.5 * k; [[DO, tim, 70, 0], [D.rubin, kids[1], 66, 0.12], [D.lila, kids[2], 60, -0.1], [D.gold, kids[3], 63, 0.22]].forEach(([d, a, rad, off], i) => { const ang = a0 + off; const side = i % 2 ? -1 : 1;
       const p = [side * (3 + 2 * i + 9 * k), 47 + i, -186 - 3 * i - 8 * k]; fly(d, p, Math.PI - side * (0.7 + 0.4 * k), t, { ph: i, roll: side * 0.4 }); ride(a, d); });
       fly(K, [0, 46, -172 - 6 * k], Math.PI, t, { f: 4, amp: 0.6 }); ride(ich, K, 'nervous'); },
     c: mv([0, 51, -164], [0, 51.5, -167], [0, 46, -200], null, 60, { shadow: 40 }) }],
  // 25 Krümel nicht.
  [{ o: FOG, s(k, t) { R.fogBanks.visible = false; fly(K, [0, 46, -180 - 4 * k], Math.PI, t, { f: 5, amp: 0.6, eyes: 1, neck: 0.45, head: -0.25 }); ride(ich, K, 'shocked'); },
     c: dface(K, 4.03, 0.6, 0.2, 42) }],
  // 26 Er fliegt direkt auf die Felswand zu.
  [{ o: FOG, s(k, t) { R.fogBanks.visible = false; const p = lerp3([0, 46, -186], [0, 46, -203], k); fly(K, p, Math.PI, t, { f: 7, amp: 0.8, neck: 0.5, head: -0.3 }); ride(ich, K, 'shocked', { lean: 0.15 }); },
     c: dcam(K, [0.6, 2.8, -5.5], [0, 2, 12], 50, { shadow: 30 }) },
   { o: FOG, s(k, t) { R.fogBanks.visible = false; const p = lerp3([0, 46, -203], [0, 46, -208], k); fly(K, p, Math.PI, t, { f: 7, amp: 0.8, neck: 0.5, head: -0.3 }); ride(ich, K, 'scared'); },
     c: dyn(k => { const p = lerp3([0, 46, -203], [0, 46, -208], k); return { pos: V([p[0] - 4.5, p[1] + 1.6, p[2] - 7]), target: V([p[0], p[1] + 1.3, p[2]]), fov: 50, shadow: 14 }; }) }],
  // 27 Ich schrei!
  [{ o: FOG, s(k, t) { R.fogBanks.visible = false; fly(K, [0, 46, -208 - 2 * k], Math.PI, t, { f: 7, amp: 0.8, neck: 0.5, head: -0.3 }); ride(ich, K, 'scared'); armsUp(ich, 0.9); ich.userData.setMouthOpen(true); },
     c: faceCam(ich, 1.25, 0.2, 0.05, 46, { shadow: 6, shake: 1.4 }) }],
  // 28 Da ist ein Spalt.
  [{ o: FOG, s(k, t) { const p = lerp3([0, CLIFF[1] - 1, CLIFF[2] + 9], [0, CLIFF[1] - 1, CLIFF[2] - 3], k); fly(K, p, Math.PI, t, { f: 0, amp: 0, flapBase: -0.2, neck: 0.5, head: -0.3 }); K.userData.fold(); ride(ich, K, 'scared', { lean: 0.5 }); },
     c: mv([3.0, CLIFF[1] + 2, CLIFF[2] + 16], [2.6, CLIFF[1] + 1.5, CLIFF[2] + 13], [0, CLIFF[1], CLIFF[2] - 2], null, 50, { shadow: 20 }) }],
  // 29 Ein alter Tunnel, mitten durch den Berg.
  [{ o: TUNL, s(k, t) { const u = 0.08 + 0.16 * k; const p = R.tunAt(u), d = R.tunDir(u); fly(K, [p.x, p.y - 1.2, p.z], Math.atan2(d.x, d.z), t, { f: 6, amp: 0.55, flapBase: -0.1, neck: 0.45 }); ride(ich, K, 'shocked'); },
     c: dyn(k => { const u = 0.08 + 0.16 * k; const p = R.tunAt(Math.max(0, u - 0.06)); return { pos: p.clone().add(V([1.2, 1.0, 0])), target: R.tunAt(u + 0.04).add(V([0, -0.5, 0])), fov: 58, shadow: 10 }; }) },
   { o: TUNL, s(k, t) { const u = 0.3 + 0.12 * k; const p = R.tunAt(u), d = R.tunDir(u); fly(K, [p.x, p.y - 1.2, p.z], Math.atan2(d.x, d.z), t, { f: 6, amp: 0.55, flapBase: -0.1, neck: 0.45, roll: -0.3 }); ride(ich, K, 'grin'); },
     c: dyn(k => { const u = 0.3 + 0.12 * k; const p = R.tunAt(u + 0.05); return { pos: p.clone().add(V([-1.5, 0.6, 0])), target: R.tunAt(u).add(V([0, -0.4, 0])), fov: 52, shadow: 10 }; }) }],
  // 30 Krümel kennt jede Kurve.
  [{ o: TUNL, s(k, t) { const u = 0.45 + 0.12 * k; const p = R.tunAt(u), d = R.tunDir(u); fly(K, [p.x, p.y - 1.2, p.z], Math.atan2(d.x, d.z), t, { f: 6, amp: 0.55, flapBase: -0.1, neck: 0.4, roll: 0.45 * Math.sin(k * 6), mouth: 0.2 }); ride(ich, K, 'grin'); },
     c: dcam(K, [3.2, 2.4, 5.0], [0, 1.4, -0.3], 50, { shadow: 10 }) }],
  // 31 Auf der anderen Seite:
  [{ o: RACE, s(k, t) { const p = lerp3([0, CLIFF[1] - 1, CLIFF[2] - 6], [0, CLIFF[1] + 1, CLIFF[2] + 14], k); fly(K, p, 0, t, { f: 7, amp: 0.8, neck: 0.4 }); ride(ich, K, 'grin');  },
     c: mv([5, CLIFF[1] + 3, CLIFF[2] + 30], [4.5, CLIFF[1] + 2.5, CLIFF[2] + 27], [0, CLIFF[1], CLIFF[2] + 2], [0, CLIFF[1] + 1, CLIFF[2] + 10], 50, { shadow: 30 }) }],
  // 32 ganz vorne!
  [{ o: RACE, s(k, t) { const z = CLIFF[2] + 30 + 10 * k; fly(K, [0, CLIFF[1] + 1, z], 0, t, { f: 6, amp: 0.7 }); ride(ich, K, 'grin'); armsUp(ich, 1);
       fly(DO, [-5, CLIFF[1] + 3.5, z - 16], 0.2, t, { f: 6, roll: 0.3 }); ride(tim, DO, 'shocked'); fly(D.rubin, [4.5, CLIFF[1] + 2.5, z - 19], -0.2, t, { roll: -0.3 }); ride(kids[1], D.rubin, 'shocked'); },
     c: dcam(K, [-1.6, 2.4, 6.5], [0, 1.6, -10], 54, { shadow: 40 }) }],
  // 33 Ziel.
  [{ o: RACE, s(k, t) { crowd(t, 0.9); const p = lerp3([0, 5.5, 18], [0, 4.5, 38], k); fly(K, p, 0, t, { f: 6, amp: 0.7 }); ride(ich, K, 'grin'); armsUp(ich, 1); },
     c: dyn(k => { const p = lerp3([0, 5.5, 18], [0, 4.5, 38], k); return { pos: V([4.5, 3.2, 41]), target: V([p[0], p[1] + 1, p[2]]), fov: 52, shadow: 30 }; }) }],
  // 34 Gewonnen!
  [{ o: RACE, s(k, t) { crowd(t, 1); drag(K, [0, 0, 31], 0.2, { neck: -0.2, head: 0.0, mouth: 0.5, flap: 0.9, t }); ride(ich, K, 'grin'); armsUp(ich, 1); ich.userData.setMouthOpen(true); R.setConf([0, 0, 31], t, 5, 7); },
     c: mv([1.8, 2.0, 37.5], [1.6, 2.0, 36.6], [0, 2.3, 31], null, 50, { shadow: 10 }) }],
  // 35 Tim landet mit offenem Mund.
  [{ o: RACE, s(k, t) { const e = ease(k); const p = lerp3([10, 6, 42], [6, 0, 34], Math.min(1, e * 1.3)); if (e < 0.75) fly(DO, p, -2.6, t, { f: 5, amp: 0.8 }); else drag(DO, [6, 0, 34], -2.6, { neck: -0.3, head: 0.3, mouth: 0.5, t }); ride(tim, DO, 'shocked'); tim.userData.setMouthOpen(true); drag(K, [0, 0, 31], 0.2, { neck: -0.4, head: 0.2, t }); ride(ich, K, 'grin'); },
     c: faceCam(tim, 1.1, 1.2, 0.35, 46, { shadow: 10 }) }],
  // 36 Am Abend wisch ich den Staub vom Foto.
  [{ o: EVE, s(k, t) { R.photo.userData.set(k > 0.5 ? 1 : 0); place(ich, ST(5.6, 0, -14.4), Math.PI / 2, {}, 'smile'); ich.userData.arms[1].rotation.set(-1.75 + 0.15 * Math.sin(t * 14), 0.2 * Math.sin(t * 9), 0); ich.updateMatrixWorld(true); const h = wp(ich.userData.arms[1]).add(V([0.5, -0.05, 0])); R.cloth.visible = true; R.cloth.position.set(ST(6.76, 0, 0)[0], h.y, h.z + 0.1 * Math.sin(t * 9)); R.cloth.rotation.set(0, Math.PI / 2, Math.PI / 2);
       drag(K, ST(4.0, 0, -16.6), Math.PI / 2, { lie: true, neck: -0.3, head: 0.2, headY: 0.4, eyes: 0.8, t }); R.setSparks(ST(6.5, 2.3, -14), t, 0.35, 70, 0.45, 0xd8c8a8); },
     c: mv(ST(6.2, 1.85, -12.4), ST(6.25, 1.85, -12.6), ST(6.0, 1.75, -14.3), null, 48, { shadow: 6 }) },
   { o: EVE, s(k, t) { R.photo.userData.set(k > 0.45 ? 2 : 1); place(ich, ST(5.6, 0, -14.4), Math.PI / 2, {}, 'smile'); ich.userData.arms[1].rotation.set(-1.75, 0.25 * Math.sin(t * 9), 0); ich.updateMatrixWorld(true); const h = wp(ich.userData.arms[1]).add(V([0.5, -0.05, 0])); R.cloth.visible = true; R.cloth.position.set(ST(6.76, 0, 0)[0], h.y, ST(0, 0, -14.2 + 0.2 * Math.sin(t * 9))[2]); R.cloth.rotation.set(0, Math.PI / 2, Math.PI / 2); },
     c: mv(ST(5.3, 2.5, -13.4), ST(5.5, 2.4, -13.6), ST(6.8, 2.05, -14), null, 44, { shadow: 4 }) }],
  // 37 Ein kleiner Drache mit Pokal.
  [{ o: EVE, s(k, t) { R.photo.userData.set(2); }, c: mv(ST(5.6, 2.32, -14.05), ST(5.95, 2.32, -14.05), ST(6.8, 2.32, -14.05), null, 38, { shadow: 3 }) },
   { o: SEPIA, s(k, t) { flash74(k, t); }, c: faceCam(boy, 1.3, -2.6, 0.35, 50, { shadow: 10 }) }],
  // 38 „Sieger 1974:
  [{ o: EVE, s(k, t) { R.photo.userData.set(2); }, c: mv(ST(5.55, 2.05, -14.05), ST(5.7, 2.05, -14.05), ST(6.8, 2.05, -14.05), null, 40, { shadow: 3 }) }],
  // 39 Krümel.“
  [{ o: EVE, s(k, t) { drag(K, ST(4.4, 0, -12.2), -Math.PI / 2 + 0.3, { lie: true, neck: -0.3, head: 0.1, eyes: 1, mouth: 0.15, t }); }, c: dface(K, 3.56, 0.5, 0.25, 42) }],
  // 40 Auf ihm sitzt ein Junge.
  [{ o: SEPIA, s(k, t) { flash74(k, t); }, c: faceCam(boy, 0.9, -0.95, 0.25, 44, { shadow: 6 }) }],
  // 41 Unser Direktor.
  [{ o: EVE, s(k, t) { place(dir, ST(1.6, 0, -9.6), Math.PI - 0.5, {}, 'smile'); dir.userData.head.rotation.y = 0.2; place(ich, ST(4.6, 0, -13.2), -0.6, {}, 'shocked'); },
     c: faceCam(dir, 1.6, 0.3, 0.05, 44, { shadow: 6 }) }],
  // 42 Er hat mir Krümel gegeben.
  [{ o: EVE, s(k, t) { drag(K, ST(3.6, 0, -12.4), -Math.PI / 2 + 0.2, { lie: true, neck: -0.2, head: 0.1, eyes: 0.9, t }); place(dir, ST(0.7, 0, -13.4), 0.5, {}, 'grin'); dir.userData.arms[1].rotation.set(-1.2, 0, 0.2 + 0.1 * Math.sin(t * 6)); place(ich, ST(4.9, 0, -13.6), -0.75, {}, 'shocked'); },
     c: mv(ST(0.1, 1.75, -10.0), ST(0.15, 1.75, -10.3), ST(1.1, 1.45, -13.0), null, 52, { shadow: 8 }) }],
  // 43 Ich dachte immer, als Strafe.
  [{ o: EVE, s(k, t) { place(ich, ST(4.9, 0, -13.6), -0.75, {}, 'nervous'); ich.userData.arms[1].rotation.set(-2.7, 0, -0.5); ich.userData.head.rotation.z = 0.12; talk(ich, t, k < 0.7); },
     c: faceCam(ich, 1.3, 0.25, 0.05, 44, { shadow: 6 }) }],
  // 44 Jetzt steht Krümel wieder ganz vorne im Stall.
  [{ o: MORN, s(k, t) { frontBox(t); }, c: mv(ST(-1.6, 2.0, 12.8), ST(-1.3, 2.0, 12.5), ST(4.0, 1.6, 9.8), null, 58, { shadow: 10 }) },
   { o: MORN, s(k, t) { frontBox(t); drag(K, ST(4.2, 0, 9.2), -Math.PI / 2 + 0.25, { neck: -0.65, head: 0.15, eyes: 1, mouth: 0.15, t }); },
     c: dface(K, 4.6, -0.5, 0.5, 44) }],
  // 45 Und Tim fragt jeden Tag, ob Krümel ihm den Tunnel zeigt.
  [{ o: MORN, s(k, t) { frontBox(t); place(tim, ST(0.4, 0, 8.6), Math.PI / 2 + 0.25, {}, 'nervous'); tim.userData.arms.forEach((m, i) => m.rotation.set(-1.2, 0, i ? -0.35 : 0.35)); talk(tim, t); },
     c: faceCam(tim, 1.5, 0.4, 0.05, 46, { shadow: 6 }) },
   { o: MORN, s(k, t) { frontBox(t); place(tim, ST(0.4, 0, 8.6), Math.PI / 2 + 0.25, {}, 'nervous'); tim.userData.arms.forEach((m, i) => m.rotation.set(-1.2, 0, i ? -0.35 : 0.35)); talk(tim, t); place(ich, ST(0.9, 0, 12), Math.PI - 0.4, {}, 'grin'); ich.userData.arms.forEach((m, i) => m.rotation.set(-0.3, 0, i ? -0.5 : 0.5)); },
     c: mv(ST(-1.6, 1.9, 5.2), ST(-1.4, 1.9, 5.6), ST(2.0, 1.2, 9.6), null, 52, { shadow: 10 }) }],
  // 46 Krümel schnarcht.
  [{ o: MORN, s(k, t) { frontBox(t, true); place(tim, ST(1.2, 0, 12.0), Math.PI - 0.15, {}, 'grim'); tim.userData.arms.forEach((m, i) => m.rotation.set(-0.15, 0, i ? -0.1 : 0.1)); },
     c: mv(ST(0.1, 1.4, 6.2), ST(0.15, 1.4, 6.5), ST(1.6, 1.0, 10.8), null, 54, { shadow: 8 }) }],
];
// Klassenzimmer: Kinder an den Pulten, Frau Funke an der Tafel, ein paar Drachen liegen in den Gängen
function classRoom(t, o = {}) {
  const seat = (a, d, side, face) => sitAt(a, C(DESKS[d][0] + side * 0.42, 0, DESKS[d][1] + 0.62), Math.PI, face, { desk: true });
  seat(ich, 4, -1, o.me || 'smile'); seat(kids[0], 3, -1, 'grin'); seat(kids[1], 1, -1, 'smile'); seat(kids[2], 1, 1, 'smile'); seat(kids[5], 3, 1, 'grin'); seat(tim, 5, -1, 'grin');
  [kids[0], kids[5]].forEach((a, i) => { a.userData.setMouthOpen(Math.sin(t * 16 + i) > 0); a.userData.head.rotation.y = -0.4; });
  place(funk, C(-2.5, 0, -7.4), 0.25, {}, 'smile'); funk.userData.arms[1].rotation.set(-1.6, 0, 0);
  drag(D.c1, C(7.2, 0, 1.8), -Math.PI / 2, { lie: true, neck: -0.2, head: 0.3, eyes: 0.7, t }); drag(D.c2, C(2.4, 0, -4.6), Math.PI / 2 + 0.4, { lie: true, neck: -0.3, head: 0.3, t });
}
// Rückblende 1974: junger Krümel mit dem Jungen (Direktor) und Pokal am Ziel-Bogen
function flash74(k, t) { drag(D.young, [0, 0, 29], 0.45, { neck: -0.6, head: 0.1, mouth: 0.35, flap: 0.35, t }); D.young.updateMatrixWorld(true); const sp = D.young.userData.seatW();
  ride(boy, D.young, 'grin'); boy.userData.arms[1].rotation.set(-2.75, 0, 0.25); boy.updateMatrixWorld(true); const hp = boy.userData.arms[1].localToWorld(V([0, -1.95 * S, 0])); R.trophy.visible = true; R.trophy.scale.setScalar(0.55); R.trophy.position.copy(hp).add(V([0, 0.02, 0]));
  crowd(t, 0.8); R.setConf([0, 0, 29], t, 5, 6); }
// vorderste Box: Krümel mit goldenem Namensschild, Pokal und sauberem Foto
function frontBox(t, snore = false) { drag(K, ST(4.2, 0, 9.2), -Math.PI / 2 + 0.25, snore ? { lie: true, neck: 0.05, head: 0.25, eyes: 0, mouth: 0.1 + 0.08 * Math.sin(t * 3), t } : { neck: -0.55, head: 0.2, eyes: 1, t });
  if (snore) { K.userData.body.scale.y = 1 + 0.03 * Math.sin(t * 3); R.setZzz(A(K.userData.headW().add(V([0, 0.55, 0.3]))), t, 0.32); }
  R.plateFront.visible = true; R.plateFront.position.set(...ST(2.06, 3.55, 10)); R.plateFront.scale.setScalar(1.3); if (R.plateRubin) R.plateRubin.visible = false; if (R.barsFront) R.barsFront.visible = false; R.plateFront.rotation.y = -Math.PI / 2;
  R.trophyBig.visible = true; R.trophyBig.position.set(...ST(6.2, 1.2, 12.6)); R.photo2.visible = true; R.photo2.position.set(...ST(6.82, 2.4, 11.6)); R.photo2.rotation.y = -Math.PI / 2;
}

// ---------- Zeiten ----------
const sents = TL.sentences; if (sents.length !== PL.length) throw new Error(`Sätze ${sents.length} != Plan ${PL.length}`);
export const SHOTS = [];
PL.forEach((list, i) => { const a = i === 0 ? 0 : sents[i].start - 0.04, b = i + 1 < sents.length ? sents[i + 1].start - 0.04 : TL.duration;
  list.forEach((sh, j) => SHOTS.push({ ...sh, t0: a + (b - a) * j / list.length, t1: a + (b - a) * (j + 1) / list.length, sent: i, idx: j })); });
window.SHOTS_INFO = () => SHOTS.map(s => [s.t0, s.t1, s.sent, s.idx]);
window.renderFrame = (n) => {
  const t = n / 30; let sh = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = Math.min(1, Math.max(0, (t - sh.t0) / (sh.t1 - sh.t0)));
  W.reset(); R.sock.rotation.y = 0.3 * Math.sin(t * 1.5); R.sock.rotation.x = 0.05 * Math.sin(t * 7);
  jetAnim(t);
  sh.s?.(k, t);
  const c = sh.c(k);
  const m = E.setMode('day', sh.o || DAY);
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.ready = true;
