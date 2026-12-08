// Video „Meine Schule – Noten-Geld“ (B1 Switch-up) – Staging + Kamera pro Einstellung, Timing aus geld/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, CLASS, CELLAR, MENSA, VILLA, POOL, DESKS } from './world_geld.js';
import { pose } from './avatar.js';

const E = await createEngine();
const TL = await (await fetch('/geld/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, emil, pfen, koch, rich, norm, ichJ, emilJ } = R;
const [lara, kofi, moritz, sophie] = rich;
// mobiles Kartenlesegerät (Frau Pfennig) mit rotem Fehler-Bildschirm
const READER = new THREE.Group(); { const b = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.2), new THREE.MeshStandardMaterial({ color: 0x2a2a30, roughness: 0.4 })); READER.add(b); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.07), new THREE.MeshBasicMaterial({ color: 0xff2a2a })); sc.rotation.x = -Math.PI / 2; sc.position.set(0, 0.016, -0.05); READER.add(sc); READER.userData.scr = sc; for (let i = 0; i < 9; i++) { const kb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.008, 0.016), new THREE.MeshStandardMaterial({ color: 0xdddddd })); kb.position.set(-0.025 + (i % 3) * 0.025, 0.017, 0.02 + Math.floor(i / 3) * 0.022); READER.add(kb); } } E.scene.add(READER);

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
const talk = (a, t, on = true) => a.userData.setMouthOpen(on && Math.sin(t * 22) > -0.2);
const lerp3 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, (p[1] ?? 0) + ((q[1] ?? 0) - (p[1] ?? 0)) * k, p[2] + (q[2] - p[2]) * k];
function walk(a, p0, p1, k, face, speed = 9, amp = 0.6) { return place(a, lerp3(p0, p1, k), look(p0, p1), { walk: k * speed, amp }, face); }
const armsUp = (a, v = 1) => a.userData.arms.forEach((m, i) => { m.rotation.x = -2.9 * v; m.rotation.z = (i ? 0.25 : -0.25) * v; });
const laugh = (a, t, i = 0) => { a.userData.setFace('grin'); a.userData.setMouthOpen(Math.sin(t * 18 + i) > -0.3); a.userData.torso.rotation.x = -0.15 + 0.08 * Math.sin(t * 16 + i); a.userData.arms[i % 2].rotation.set(-0.6, 0, i % 2 ? -0.9 : 0.9); };
const faceCam = (a, d = 1.0, side = 0.35, up = 0.05, fov = 44, o = {}) => dyn(k => { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]);
  return { pos: h.clone().addScaledVector(fw, d - 0.08 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: h.clone().add(V([0, -0.04, 0])), fov, shadow: 6, ...o }; });
const sitAt = (a, p, ry, face, ps = {}, seatH = 0.47) => place(a, [p[0], p[1] + seatH - 1.5 * S * sc(a), p[2]], ry, { sit: true, ...ps }, face);
// Hand-Position (Ende des Arms) in Weltkoordinaten
function hand(a, side = 1, off = 0) { a.updateMatrixWorld(true); const arm = a.userData.arms[side]; const q = arm.getWorldQuaternion(new THREE.Quaternion()); return { p: wp(arm).add(V([0, -(1.75 + off) * S * sc(a), 0]).applyQuaternion(q)), q }; }
function holdIn(obj, a, side = 1, rx = 0, ry = 0, off = 0) { const h = hand(a, side, off); obj.visible = true; obj.position.copy(h.p); obj.quaternion.copy(h.q); obj.rotateX(rx); obj.rotateY(ry); return obj; }
// Blatt vor der Brust zeigen (zur Kamera = Blickrichtung der Figur)
function showSheet(sh, a, s = 1.4, up = 0) { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]); sh.visible = true; sh.scale.setScalar(s); sh.position.copy(h).addScaledVector(fw, 0.38).add(V([0, -0.5 + up, 0])); sh.rotation.set(-0.1, ry, 0); a.userData.arms.forEach((m, i) => m.rotation.set(-1.25, 0, i ? 0.45 : -0.45)); }

// Klassenzimmer
const C = (x, y, z) => [CLASS[0] + x, CLASS[1] + y, CLASS[2] + z];
const seatP = (d, side) => C(DESKS[d][0] + side * 0.42, 0, DESKS[d][1] + 0.62);
const deskTop = (d, side, dx = 0, dz = 0) => C(DESKS[d][0] + side * 0.42 + dx, 0.79, DESKS[d][1] + dz);
const seat = (a, d, side, face, ps = { desk: true }) => sitAt(a, seatP(d, side), Math.PI, face, ps);
const ME = [4, -1], EM = [4, 1];
function classAll(face = 'smile', o = {}) {
  seat(lara, 1, -1, o.rich || face); seat(kofi, 1, 1, o.rich || face); seat(moritz, 3, -1, o.rich || face); seat(sophie, 3, 1, o.rich || face);
  seat(norm[0], 5, -1, o.norm || face); seat(norm[1], 5, 1, o.norm || face);
  if (!o.noMe) seat(ich, ...ME, o.ich || face); if (!o.noEmil) seat(emil, ...EM, o.emil || face);
  if (o.calcs !== false) { [[1, -1], [1, 1], [3, -1]].forEach(([d, s], i) => { const c = R.calcs2[i]; c.visible = true; c.position.set(...deskTop(d, s, -0.2, 0.08)); c.rotation.set(0, 0.2, 0); }); if (!o.noEmil) { R.calcEmil.visible = true; R.calcEmil.position.set(...deskTop(...EM, -0.2, 0.08)); R.calcEmil.rotation.set(0, 0.2, 0); } }
}
// Mensa
const MN = (x, y, z) => [MENSA[0] + x, MENSA[1] + y, MENSA[2] + z];
// Fahrradkeller
const CE = (x, y, z) => [CELLAR[0] + x, CELLAR[1] + y, CELLAR[2] + z];
const EPOS = CE(-2.55, 0, 2.55);
const inBox = (face, ps = {}) => sitAt(ich, CE(-2.0, 0, 0.45), 0, face, ps, 0.17);
// Schulhof
const YARD = [[-6, 0, 10], [7, 0, 9], [-3, 0, 20], [9, 0, 18], [-9, 0, 6], [4, 0, 22]];
function yardKids(t, face = 'smile', skip = []) { [...rich, ...norm].forEach((a, i) => { if (skip.includes(i)) return; const [x, y, z] = YARD[i]; place(a, [x + Math.sin(t * 0.7 + i) * 0.7, 0, z], i * 1.3 + 0.4, { walk: t * 5 * (i % 2), amp: 0.35 }, face); }); }
// Pool-Party: Kinder im Wasser (nur Oberkörper), Emil am Rand
function poolParty(t) { const P = POOL; [[kofi, -2.5, 1.4], [sophie, 2.0, 0.6], [lara, -0.5, -1.2]].forEach(([a, dx, dz], i) => { place(a, [P[0] + dx, -0.95 + 0.04 * Math.sin(t * 3 + i), P[2] + dz], i * 1.7 + 0.3, {}, 'grin'); armsUp(a, 0.55 + 0.2 * Math.sin(t * 4 + i)); });
  place(moritz, [P[0] + 7.6, 0.2, P[2] - 1.5], -0.2, { sit: true }, 'grin'); moritz.userData.torso.rotation.x = -0.5; }

// ---------- Licht ----------
// Licht-Konzept Talerschule (Nils 08.12.: Licht als Regie): draußen goldene Stunde (tiefe warme Sonne, lange Schatten, Gold glänzt, Bloom),
// Mensa/Klasse warm-golden, Stromausfall kalt-blau mit Fensterlicht, Fahrradkeller kalt und karg mit einer warmen Glühbirne (Arm vs. Reich), Rückblende sepia.
const DAY = { skyTop: 0x2f62c8, skyHor: 0xffc890, fog: 0xffd8b0, fogD: 0.0032, key: [0xffc080, 2.6, [-0.65, 0.38, 0.62]], hemi: [0xc8c8f0, 0x7a6a48, 0.75], fill: 0.25, rim: [0xffd0a0, 0.6], env: 0.45, clouds: true, sat: 1.26, con: 1.15, vig: 0.22, bloom: 0.16, exp: 0.9 };
const SUN = { ...DAY, key: [0xffd090, 3.0, [-0.5, 0.45, 0.7]], bloom: 0.22 };
const INSIDE = { ...DAY, key: [0xffd8a8, 1.4, [-0.6, 0.5, 0.5]], hemi: [0xfff0dc, 0xc8a878, 1.2], fill: 0.3, rim: [0xffc890, 0.4], env: 0.6, fogD: 0.0008, clouds: false, sat: 1.22, vig: 0.22, bloom: 0.14, exp: 0.95 };
const DARK = { ...INSIDE, key: [0x9ab8ff, 0.7, [-0.9, 0.45, 0.15]], hemi: [0x7a90c8, 0x2a2a34, 0.5], rim: [0x8ab0ff, 0.8], sat: 1.05, vig: 0.4, bloom: 0.2, exp: 0.85, env: 0.25, fill: 0.12, blackout: 0.18 };
const CEL = { ...INSIDE, key: [0xa8c0e8, 0.55, [-0.4, 0.9, -0.6]], hemi: [0x9aa8c8, 0x4a4438, 0.7], fill: 0.2, rim: [0xffc890, 0.4], env: 0.35, sat: 1.1, vig: 0.38, bloom: 0.3, exp: 1.02 };
const SEP = { ...DAY, sep: 0.82, sat: 1.0, vig: 0.3 };

// ---------- Shot-Plan ----------
const PL = [
  // 0 An meiner Schule kriegst du für jede Note Geld.
  [{ o: DAY, s(k, t) { yardKids(t); walk(ich, [-1, 0, 16], [-1, 0, 18], k, 'smile', 6); walk(emil, [5, 0, 12], [4.5, 0, 13], k, 'grin', 6); }, c: mv([0.4, 8.5, 54], [0.3, 8.0, 44], [0, 13.5, 0], [0, 12.5, 2], 50, { shadow: 50 }) },
   { o: DAY, s(k, t) { yardKids(t, 'smile', [4]); }, c: mv([-6.75, 3.3, 15.0], [-6.95, 3.3, 14.4], [-9.5, 3.3, 7.5], null, 48, { shadow: 10 }) }],
  // 1 Für eine Eins:
  [{ o: SUN, s(k, t) { yardKids(t, 'smile', [0]); place(lara, [-2, 0, 12], 0.3, {}, 'grin'); showSheet(R.sheet1, lara, 1.6, 0.12); }, c: faceCam(lara, 1.9, 0.3, -0.3, 48) }],
  // 2 tausend Euro.
  [{ o: SUN, s(k, t) { yardKids(t, 'smile', [0]); place(lara, [-2, 0, 12], 0.3, {}, 'grin'); armsUp(lara, 0.9); lara.userData.setMouthOpen(true); R.setBills([-2, 0.6, 12], t, true, 2.4, 2.2); },
     c: mv([-0.9, 1.3, 15.2], [-1.0, 1.4, 14.7], [-2, 1.4, 12], null, 50, { shadow: 8 }) }],
  // 3 Für eine Sechs musst du zahlen.
  [{ o: DAY, s(k, t) { yardKids(t, 'smile', [2]); place(moritz, [1, 0, 11], 0.1, {}, 'shocked'); showSheet(R.sheet6, moritz, 1.4, 0.12); moritz.userData.arms[1].rotation.set(-1.1, 0, 0.1); place(pfen, [-0.3, 0, 11.2], 1.4, {}, 'grim'); pfen.userData.arms[1].rotation.set(-1.35 + 0.1 * Math.sin(t * 6), 0, 0.15); holdIn(R.stack1000, moritz, 1, 0, 0, 0.1); R.stack1000.position.lerp(V(hand(pfen, 1).p.toArray()), ease(k) * 0.7); },
     c: mv([1.7, 1.4, 14.0], [1.6, 1.38, 13.6], [0.5, 1.1, 11.0], null, 50, { shadow: 8 }) }],
  // 4 Ich hab nur Fünfen.
  [{ o: DAY, s(k, t) { yardKids(t, 'smile', [4, 5]); place(ich, [-1, 0, 18], 0.2, {}, k < 0.3 ? 'smile' : 'nervous'); showSheet(R.sheet5, ich, 1.5, 0.12); ich.userData.head.rotation.z = 0.15 * ease(k); }, c: faceCam(ich, 1.8, 0.25, -0.3, 48) }],
  // 5 Emil hat nur Einsen.
  [{ o: SUN, s(k, t) { yardKids(t, 'smile', [0, 1]); place(emil, [4.5, 0, 13], -0.35, {}, 'grin'); showSheet(R.sheet1, emil, 1.4, 0.12); R.sheet1b.visible = true; R.sheet1b.scale.setScalar(1.3); R.sheet1b.position.copy(R.sheet1.position).add(V([0.14, 0.05, 0.01])); R.sheet1b.rotation.set(-0.1, emil.rotation.y, -0.25);
      place(lara, [3.2, 0, 12], 0.5, {}, 'grin'); place(kofi, [5.9, 0, 12.2], -0.7, {}, 'grin'); [lara, kofi].forEach((a, i) => a.userData.arms[i].rotation.set(-2.6, 0, i ? -0.3 : 0.3)); },
     c: mv([3.65, 1.35, 16.4], [3.75, 1.35, 16.0], [4.5, 1.3, 13], null, 50, { shadow: 8 }) }],
  // 6 Er wohnt in einer Villa mit Pool, direkt neben dem Schulhof.
  [{ o: SUN, s(k, t) { yardKids(t, 'smile', [0, 1, 2, 3]); poolParty(t); walk(emil, [36, 0, 7], [40, 0, 8], k, 'grin', 6); }, c: mv([29, 5.5, 27], [32, 5.2, 26], [48, 2.5, 6], [50, 2.0, 8], 54, { shadow: 40 }) },
   { o: SUN, s(k, t) { poolParty(t); place(emil, [45.5, 0.25, 7.6], 0.3, {}, 'grin'); armsUp(emil, 0.35); emil.userData.arms[0].rotation.set(-2.7, 0, 0.3); },
     c: mv([44.5, 2.4, 19.5], [45.0, 2.3, 19.0], [50, 0.8, 10], null, 52, { shadow: 16 }) }],
  // 7 Ich mach meine Hausaufgaben im Fahrradkeller.
  [{ o: CEL, s(k, t) { walk(ich, CE(1.6, 0, -2.0), CE(-0.6, 0, 1.8), k, 'smile', 8); }, c: mv(CE(4.4, 1.9, 3.8), CE(4.0, 1.85, 3.5), CE(-0.5, 0.9, 0.0), CE(-1.2, 0.9, 0.8), 56, { shadow: 10 }) },
   { o: CEL, s(k, t) { inBox('smile', { desk: true }); ich.userData.arms[1].rotation.x = -1.2 + 0.12 * Math.sin(t * 12); }, c: mv(CE(-0.5, 1.25, 2.9), CE(-0.7, 1.2, 2.6), CE(-2.0, 0.6, 0.8), null, 50, { shadow: 6 }) }],
  // 8 In einem Karton.
  [{ o: CEL, s(k, t) { inBox('grin', { desk: true }); }, c: mv(CE(-2.0, 1.0, 3.8), CE(-2.0, 0.95, 3.4), CE(-2.0, 0.8, 0.4), null, 50, { shadow: 6 }) }],
  // 9 Das Schnitzel in der Mensa kostet dreihundert Euro.
  [{ o: INSIDE, s(k, t) { place(koch, MN(-4.0, 0, -5.0), 0, {}, 'grin'); }, c: mv(MN(-4.0, 1.75, -1.9), MN(-4.25, 1.7, -2.4), MN(-4.5, 1.55, -3.72), null, 46, { shadow: 6 }) },
   { o: INSIDE, s(k, t) { [[lara, -1, -0.95, 0], [kofi, 0, -0.95, 0], [sophie, 1, 0.95, Math.PI]].forEach(([a, x, z, ry], i) => { sitAt(a, MN(-3.5 + x, 0, 1.5 + z), ry, 'grin', { desk: true }); talk(a, t + i, i === 1); }); place(ich, MN(0.5, 0, -1.4), Math.PI + 0.3, {}, 'shocked'); ich.userData.head.rotation.x = -0.35; },
     c: faceCam(ich, 1.4, 0.35, 0.25, 46) }],
  // 10 Also zähl ich jeden Cent.
  [{ o: INSIDE, s(k, t) { sitAt(ich, MN(3.5, 0, 2.95), Math.PI, 'nervous', { desk: true }); R.coins.visible = true; R.coins.position.set(...MN(3.5, 0.81, 2.3)); ich.userData.arms[1].rotation.set(-1.1 + 0.15 * Math.sin(t * 14), 0, -0.1); },
     c: mv(MN(3.1, 1.6, 1.3), MN(3.2, 1.55, 1.45), MN(3.5, 1.0, 2.7), null, 50, { shadow: 4 }) }],
  // 11 Jeden Tag.
  [{ o: CEL, s(k, t) { inBox('nervous', { desk: true }); R.coins.visible = true; R.coins.position.set(...CE(-2.0, 0.41, 1.5)); ich.userData.arms[1].rotation.set(-1.0 + 0.15 * Math.sin(t * 14), 0, -0.1); }, c: mv(CE(-1.4, 1.45, 2.95), CE(-1.5, 1.4, 2.75), CE(-2.0, 0.72, 1.0), null, 48, { shadow: 4 }) }],
  // 12 Im Kopf.
  [{ o: CEL, s(k, t) { inBox('grin', { desk: true }); ich.userData.head.rotation.x = -0.25; ich.userData.head.rotation.z = 0.15; }, c: faceCam(ich, 0.95, 0.15, 0.1, 42) }],
  // 13 Emil rechnet nie selbst.
  [{ o: INSIDE, s(k, t) { classAll('smile', { noMe: true }); seat(emil, ...EM, 'smile', {}); emil.userData.torso.rotation.x = -0.3; emil.userData.arms.forEach((m, i) => m.rotation.set(-2.8, 0, i ? -0.5 : 0.5)); },
     c: mv(C(1.6, 1.5, -1.0), C(1.5, 1.45, -0.8), C(0.42, 1.1, 1.3), null, 48, { shadow: 6 }) }],
  // 14 Er hat einen goldenen Taschenrechner.
  [{ o: INSIDE, s(k, t) { classAll('grin'); R.calcEmil.scale.setScalar(2.0); R.calcEmil.rotation.set(0, Math.PI + 0.2, 0); },
     c: dyn(k => { const p = R.calcEmil.position.clone(); return { pos: p.clone().add(V([0.1, 0.42 - 0.04 * k, -0.42])), target: p.clone().add(V([0, 0.0, 0.05])), fov: 40, shadow: 3 }; }) }],
  // 15 Dabei waren Emil und ich mal beste Freunde. (Rückblende, sepia)
  [{ o: SEP, s(k, t) { sitAt(ichJ, [-12.45, 0, 16.2], 0.5, 'grin', {}, 0.5); sitAt(emilJ, [-11.55, 0, 15.7], 0.5, 'grin', {}, 0.5); ichJ.userData.head.rotation.y = 0.4; emilJ.userData.head.rotation.y = -0.4; talk(emilJ, t); },
     c: mv([-9.0, 1.4, 20.6], [-9.4, 1.35, 20.0], [-12, 0.8, 16], null, 48, { shadow: 8 }) },
   { o: SEP, s(k, t) { sitAt(ichJ, [-12.45, 0, 16.2], 0.5, 'grin', {}, 0.5); sitAt(emilJ, [-11.55, 0, 15.7], 0.5, 'grin', {}, 0.5); ichJ.userData.arms[1].rotation.set(-0.5, 0, -1.5); emilJ.userData.arms[0].rotation.set(-0.5, 0, 1.5); laugh(ichJ, t); laugh(emilJ, t, 1); },
     c: mv([-10.4, 1.2, 18.9], [-10.6, 1.15, 18.6], [-12, 0.95, 16], null, 46, { shadow: 6 }) }],
  // 16 Wir haben jeden Tag unser Pausenbrot geteilt.
  [{ o: SEP, s(k, t) { sitAt(ichJ, [-12.45, 0, 16.2], 0.5, 'smile', {}, 0.5); sitAt(emilJ, [-11.55, 0, 15.7], 0.5, 'grin', {}, 0.5); ichJ.userData.arms[1].rotation.set(-1.3, 0, -0.5); emilJ.userData.arms[0].rotation.set(-1.3, 0, 0.5); const e = ease(k);
      const a = hand(ichJ, 1).p, b = hand(emilJ, 0).p; const m = a.clone().lerp(b, 0.5); R.sandwich.visible = R.sandwich2.visible = true; R.sandwich.scale.setScalar(1.3); R.sandwich2.scale.setScalar(1.3); R.sandwich.position.copy(m).add(V([-0.05 - 0.08 * e, 0, 0])); R.sandwich2.position.copy(m).add(V([0.05 + 0.08 * e, 0, 0])); R.sandwich.rotation.set(0, 0.5, -0.3 * e); R.sandwich2.rotation.set(0, 0.5, 0.3 * e); },
     c: dyn(k => { const m = R.sandwich.position.clone(); return { pos: m.clone().add(V([0.65, 0.35, 0.95 - 0.05 * k])), target: m.clone().add(V([0, 0.05, 0])), fov: 44, shadow: 4 }; }) },
   { o: SEP, s(k, t) { sitAt(ichJ, [-12.45, 0, 16.2], 0.5, 'grin', {}, 0.5); sitAt(emilJ, [-11.55, 0, 15.7], 0.5, 'grin', {}, 0.5); [ichJ, emilJ].forEach((a, i) => { a.userData.arms[i ? 0 : 1].rotation.set(-2.2, 0, 0); a.userData.setMouthOpen(Math.sin(t * 9 + i) > 0); }); ichJ.userData.head.rotation.y = 0.4; emilJ.userData.head.rotation.y = -0.4; },
     c: mv([-10.2, 1.0, 19.0], [-10.5, 1.0, 18.6], [-12, 0.9, 16], null, 44, { shadow: 6 }) }],
  // 17 Seit er reich ist, kennt er mich nicht mehr.
  [{ o: DAY, s(k, t) { walk(emil, [-6, 0, 22], [-1, 0, 18], k * 0.8, 'grim', 7); walk(lara, [-7, 0, 23], [-2, 0, 19.2], k * 0.8, 'grin', 7); walk(kofi, [-5, 0, 23.4], [0, 0, 19.6], k * 0.8, 'grin', 7); place(ich, [-2.5, 0, 15], 0.3, { wave: true }, 'grin'); ich.userData.arms[1].rotation.z = 2.6 + 0.3 * Math.sin(t * 12); },
     c: mv([0.6, 1.6, 12.8], [0.5, 1.55, 13.1], [-3.4, 1.2, 20.5], null, 52, { shadow: 12 }) },
   { o: DAY, s(k, t) { place(ich, [-2.5, 0, 15], 0.3, {}, 'sad'); ich.userData.arms[1].rotation.set(-0.3, 0, 0.6 * (1 - ease(k))); walk(emil, [-1, 0, 18], [2, 0, 15.5], k * 0.5, 'grim', 7); }, c: faceCam(ich, 1.2, -0.3, 0.0, 44) }],
  // 18 Heute hat er mir einen Cent hingeworfen.
  [{ o: INSIDE, s(k, t) { sitAt(ich, MN(3.5, 0, 2.95), Math.PI, 'nervous', { desk: true }); place(emil, MN(3.3, 0, 0.4), 0.1, {}, 'grin'); emil.userData.arms[1].rotation.set(-1.2 - 0.8 * ease(k), 0, -0.2); place(lara, MN(2.4, 0, 0.1), 0.4, {}, 'grin'); const st = hand(emil, 1).p, en = V(MN(3.45, 0.82, 2.35)); const e = Math.min(1, Math.max(0, (k - 0.25) / 0.6)); R.coin.visible = true; R.coin.position.copy(st.clone().lerp(en, e)).add(V([0, Math.sin(e * Math.PI) * 0.5, 0])); R.coin.rotation.set(t * 25, 0, t * 9); },
     c: mv(MN(3.95, 1.75, -0.95), MN(3.9, 1.7, -0.8), MN(3.4, 0.95, 2.4), null, 50, { shadow: 8 }) }],
  // 19 „Für dein Schnitzel.“
  [{ o: INSIDE, s(k, t) { place(emil, MN(3.3, 0, 0.4), 0.1, {}, 'grin'); talk(emil, t); emil.userData.arms[1].rotation.set(-1.0, 0, -0.3); place(lara, MN(2.4, 0, 0.1), 0.4, {}, 'grin'); }, c: faceCam(emil, 1.3, 0.25, 0.0, 44) }],
  // 20 Alle haben gelacht.
  [{ o: INSIDE, s(k, t) { [[lara, -1, -0.95, 0], [kofi, 0, -0.95, 0], [sophie, 1, 0.95, Math.PI], [moritz, -1, 0.95, Math.PI]].forEach(([a, x, z, ry], i) => { sitAt(a, MN(-3.5 + x, 0, 1.5 + z), ry + (ry ? -0.6 : 0.6), 'grin'); laugh(a, t, i); }); place(emil, MN(3.3, 0, 0.4), 0.5, {}, 'grin'); laugh(emil, t, 2); sitAt(ich, MN(3.5, 0, 2.95), Math.PI, 'cry', { desk: true }); ich.userData.head.rotation.x = 0.3;
      R.coin.visible = true; R.coin.position.set(...MN(3.45, 0.81, 2.35)); },
     c: mv(MN(0.4, 1.45, 3.9), MN(0.2, 1.4, 3.7), MN(-3.3, 1.0, 1.4), null, 50, { shadow: 10, shake: 0.3 }) }],
  // 21 Dann kam der große Mathetest.
  [{ o: INSIDE, s(k, t) { classAll('smile'); walk(pfen, C(-3, 0, -3.6), C(1, 0, -3.6), k, 'grim', 6); }, c: mv(C(4.5, 2.6, 4.8), C(4.0, 2.45, 4.2), C(-1, 1.4, -3.5), null, 56, { shadow: 14 }) }],
  // 22 Für eine Eins gibt's zehntausend Euro.
  [{ o: INSIDE, s(k, t) { classAll('smile'); }, c: mv(C(-2.3, 2.05, 0.6), C(-2.2, 2.0, 0.2), C(-2.3, 2.0, -5.4), null, 44, { shadow: 6 }) },
   { o: INSIDE, s(k, t) { classAll('grin'); [lara, kofi, emil].forEach((a, i) => armsUp(a, 0.5 + 0.1 * Math.sin(t * 8 + i))); }, c: mv(C(-1.2, 1.8, -4.4), C(-1.0, 1.75, -4.2), C(-0.6, 0.9, 0.4), null, 56, { shadow: 10 }) }],
  // 23 Und plötzlich:
  [{ o: INSIDE, s(k, t) { classAll('smile', { ich: 'nervous' }); }, c: mv(C(-0.2, 1.85, -1.0), C(-0.1, 1.75, -0.6), C(0, 1.4, 1.3), C(0, 1.2, 1.3), 52, { shadow: 6 }) }],
  // 24 Stromausfall!
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked'); [lara, kofi, moritz, sophie, emil].forEach((a, i) => armsUp(a, 0.6 + 0.1 * Math.sin(t * 20 + i))); }, c: mv(C(-1.0, 2.0, -4.6), C(-1.1, 2.05, -4.5), C(0, 0.9, 1.0), null, 58, { shadow: 12, shake: 0.7 }) }],
  // 25 Taschenrechner aus.
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked'); }, c: dyn(k => { R.calcEmil.scale.setScalar(2.0); R.calcEmil.rotation.set(0, Math.PI + 0.2, 0); const p = R.calcEmil.position.clone(); return { pos: p.clone().add(V([0.1, 0.42 - 0.04 * k, -0.42])), target: p.clone().add(V([0, 0.0, 0.05])), fov: 40, shadow: 3 }; }) }],
  // 26 Tablets aus.
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked'); }, c: mv(C(-3.0, 1.35, -1.2), C(-3.2, 1.3, -1.0), C(-4.2, 0.8, 0.5), null, 46, { shadow: 4 }) }],
  // 27 Kartenzahlung aus.
  [{ o: DARK, s(k, t) { R.term.userData.scr.material.color.set(0x050505); place(koch, MN(3.4, 0, -4.9), 0, {}, 'shocked'); koch.userData.arms.forEach((m, i) => m.rotation.set(-0.5, 0, i ? 0.9 : -0.9)); place(sophie, MN(3.3, 0, -2.9), Math.PI, {}, 'shocked'); R.card.visible = true; holdIn(R.card, sophie, 1, -Math.PI / 2, 0); sophie.userData.arms[1].rotation.set(-1.3, 0, 0.2); holdIn(R.card, sophie, 1, -Math.PI / 2, 0); },
     c: mv(MN(4.15, 1.5, -2.85), MN(4.05, 1.48, -2.95), MN(3.35, 1.2, -3.95), null, 48, { shadow: 4 }) }],
  // 28 Frau Pfennig sagt nur:
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked'); place(pfen, C(0.4, 0, -3.6), 0, {}, 'grim'); }, c: faceCam(pfen, 1.6, 0.35, -0.1, 46) }],
  // 29 „Dann eben Kopfrechnen.“
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked'); place(pfen, C(0.4, 0, -3.6), 0, {}, 'smile'); talk(pfen, t); pfen.userData.arms[1].rotation.set(-2.75, 0, 0.5); }, c: faceCam(pfen, 1.15, -0.25, 0.0, 44) }],
  // 30 Die reichen Kinder werden kreidebleich.
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked', { rich: 'scared' }); [lara, kofi, moritz, sophie].forEach((a, i) => armsUp(a, 0.55 + 0.05 * Math.sin(t * 20 + i))); }, c: mv(C(-4.0, 1.65, -1.65), C(-4.0, 1.6, -1.35), C(-4.0, 1.15, 1.25), null, 50, { shadow: 6 }) }],
  // 31 Emil starrt auf seinen Taschenrechner.
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked', { emil: 'shocked' }); R.calcEmil.scale.setScalar(1.6); emil.userData.head.rotation.x = 0.35; },
     c: faceCam(emil, 1.25, 0.3, 0.0, 44) }],
  // 32 Der ist tot.
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked'); R.calcEmil.scale.setScalar(2.0); R.calcEmil.rotation.set(0.12 * Math.sin(t * 40), Math.PI + 0.2, 0.12 * Math.sin(t * 33)); R.calcEmil.position.y += 0.03 + 0.03 * Math.abs(Math.sin(t * 20)); },
     c: dyn(k => { const p = R.calcEmil.position.clone(); return { pos: p.clone().add(V([-0.25, 0.4, -0.38])), target: p.clone().add(V([0, 0.0, 0.05])), fov: 40, shadow: 3 }; }) }],
  // 33 Und ich?
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked', { ich: 'smile' }); ich.userData.head.rotation.y = -0.3 * (1 - k); }, c: faceCam(ich, 1.0, -0.2, 0.05, 44) }],
  // 34 Ich rechne.
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked', { ich: 'grin' }); ich.userData.arms[1].rotation.set(-1.15 + 0.12 * Math.sin(t * 16), 0, -0.25); R.sheet5.visible = false; R.sheet1b.visible = true; R.sheet1b.position.set(...deskTop(...ME, 0, 0.0)); R.sheet1b.position.y += 0.01; R.sheet1b.rotation.set(-Math.PI / 2, 0, Math.PI); R.sheet1b.visible = false; },
     c: mv(C(-1.4, 1.5, -0.6), C(-1.3, 1.45, -0.4), C(-0.42, 1.0, 1.0), null, 46, { shadow: 6 }) }],
  // 35 Jeden Tag, jeden Cent.  (kurz zurück in den Keller: ich zähle Münzen)
  [{ o: CEL, s(k, t) { inBox('grin', { desk: true }); R.coins.visible = true; R.coins.position.set(...CE(-2.0, 0.41, 1.5)); ich.userData.arms[1].rotation.set(-1.0 + 0.15 * Math.sin(t * 16), 0, -0.1); }, c: mv(CE(-2.9, 1.1, 2.7), CE(-2.7, 1.05, 2.5), CE(-2.0, 0.7, 0.8), null, 46, { shadow: 4 }) }],
  // 36 Das hier ist leicht.
  [{ o: DARK, s(k, t) { R.setPower(false); classAll('shocked', { ich: 'grin', emil: 'nervous' }); seat(ich, ...ME, 'grin', {}); ich.userData.torso.rotation.x = -0.25; ich.userData.arms.forEach((m, i) => m.rotation.set(-2.8, 0, i ? -0.5 : 0.5)); emil.userData.head.rotation.y = 0.6; },
     c: mv(C(0.0, 1.95, -0.7), C(0.0, 1.9, -0.5), C(0, 1.0, 1.2), null, 50, { shadow: 6 }) }],
  // 37 Ich krieg die einzige Eins.
  [{ o: INSIDE, s(k, t) { classAll('shocked', { ich: 'grin', calcs: false }); place(pfen, C(-1.55, 0, 1.05), Math.PI / 2, {}, 'smile'); pfen.userData.arms[1].rotation.set(-1.2, 0, 0); seat(ich, ...ME, 'grin', {}); showSheet(R.sheet1, ich, 1.3, 0.25); },
     c: mv(C(-0.3, 1.75, -0.55), C(-0.32, 1.7, -0.35), C(-0.42, 1.1, 1.3), null, 48, { shadow: 6 }) }],
  // 38 Zehntausend Euro!
  [{ o: INSIDE, s(k, t) { classAll('shocked', { ich: 'grin', calcs: false }); seat(ich, ...ME, 'grin', {}); armsUp(ich, 0.95); ich.userData.setMouthOpen(true); R.setBills(C(-0.42, 1.0, 1.2), t, true, 2.6, 2.4); R.stackBig.visible = true; R.stackBig.position.set(...deskTop(...ME, 0, -0.05)); R.stackBig.scale.setScalar(1.3); },
     c: mv(C(-0.42, 2.0, -0.45), C(-0.42, 2.1, -0.7), C(-0.42, 1.15, 1.2), null, 54, { shadow: 8 }) }],
  // 39 Emil kriegt eine Sechs.
  [{ o: INSIDE, s(k, t) { classAll('smile', { emil: 'shocked', calcs: false }); seat(emil, ...EM, 'shocked', {}); showSheet(R.sheet6, emil, 1.3, 0.25); }, c: faceCam(emil, 1.4, -0.25, -0.05, 46) }],
  // 40 Er muss tausend Euro zahlen.
  [{ o: INSIDE, s(k, t) { classAll('smile', { emil: 'nervous', calcs: false }); place(pfen, C(1.35, 0, 1.0), -Math.PI / 2, {}, 'grim'); pfen.userData.arms[1].rotation.set(-1.4, 0, 0.1); seat(emil, ...EM, 'nervous', {}); emil.userData.arms[1].rotation.set(-1.3, 0, -0.2); holdIn(R.card, emil, 1, -Math.PI / 2, 0); R.card.scale.setScalar(1.6); },
     c: mv(C(-0.1, 1.6, -0.7), C(0.0, 1.55, -0.55), C(0.8, 1.1, 1.1), null, 52, { shadow: 6 }) }],
  // 41 Aber seine Karte geht nicht.
  [{ o: INSIDE, s(k, t) { classAll('smile', { emil: 'shocked', calcs: false }); place(pfen, C(1.35, 0, 1.0), -Math.PI / 2, {}, 'grim'); seat(emil, ...EM, 'shocked', {}); READER.visible = true; READER.scale.setScalar(2.2); READER.position.set(...deskTop(...EM, 0.05, -0.05)); READER.position.y += 0.035; READER.rotation.set(0, Math.PI, 0); READER.userData.scr.material.color.set(Math.sin(t * 18) > 0 ? 0xff2a2a : 0x7a0a0a);
      R.card.visible = true; R.card.scale.setScalar(2.2); R.card.position.copy(READER.position).add(V([0, 0.1, 0.12])); R.card.rotation.set(-0.5, 0, 0); },
     c: dyn(k => { const p = READER.position.clone(); return { pos: p.clone().add(V([0.12, 0.45 - 0.04 * k, -0.45])), target: p.clone().add(V([0, 0.05, 0.05])), fov: 42, shadow: 3 }; }) }],
  // 42 Jetzt lachen alle über ihn.
  [{ o: INSIDE, s(k, t) { classAll('grin', { calcs: false, noMe: true }); [lara, kofi, moritz, sophie, ...norm].forEach((a, i) => { a.rotation.y = Math.PI + (i % 2 ? -0.5 : 0.5) + Math.PI; laugh(a, t, i); }); seat(emil, ...EM, 'cry', {}); emil.userData.head.rotation.x = 0.3; },
     c: mv(C(1.4, 1.95, 3.4), C(1.35, 1.9, 3.2), C(-0.8, 0.9, -1.2), null, 54, { shadow: 10 }) }],
  // 43 Und er sitzt da, ganz allein.
  [{ o: INSIDE, s(k, t) { seat(emil, ...EM, 'sad', {}); emil.userData.head.rotation.x = 0.35; R.sheet6.visible = true; R.sheet6.position.set(...deskTop(...EM, 0, 0)); R.sheet6.position.y += 0.012; R.sheet6.rotation.set(-Math.PI / 2, 0, Math.PI); },
     c: mv(C(-3.2, 2.6, -3.6), C(-2.6, 2.3, -3.0), C(0.42, 0.9, 1.2), null, 50, { shadow: 10 }) }],
  // 44 Ich leg ihm tausend Euro hin.
  [{ o: INSIDE, s(k, t) { seat(emil, ...EM, 'sad', {}); emil.userData.head.rotation.x = 0.3; place(ich, C(-0.6, 0, -0.35), 0.9, {}, 'smile'); const e = ease(Math.min(1, k * 1.3)); ich.userData.arms[1].rotation.set(-1.0 - 0.35 * e, 0, 0.0); ich.userData.torso.rotation.x = 0.25 * e;
      R.stack1000.visible = true; R.stack1000.scale.setScalar(1.3); const hp = hand(ich, 1).p; const dst = V(deskTop(...EM, -0.05, -0.12)); R.stack1000.position.copy(hp.lerp(dst, e)); R.stack1000.rotation.set(0, 0.3, 0); R.sheet6.visible = true; R.sheet6.position.set(...deskTop(...EM, 0.15, 0.05)); R.sheet6.position.y += 0.012; R.sheet6.rotation.set(-Math.PI / 2, 0, Math.PI); },
     c: mv(C(3.0, 1.75, -1.6), C(2.8, 1.7, -1.4), C(-0.1, 0.95, 0.45), null, 50, { shadow: 6 }) }],
  // 45 „Für deine Sechs.“
  [{ o: INSIDE, s(k, t) { seat(emil, ...EM, 'tearsmile', {}); emil.userData.head.rotation.y = -0.5; place(ich, C(-0.6, 0, -0.35), 0.9, {}, 'smile'); talk(ich, t); R.stack1000.visible = true; R.stack1000.scale.setScalar(1.3); R.stack1000.position.set(...deskTop(...EM, -0.05, -0.12)); },
     c: faceCam(ich, 1.25, 0.35, -0.05, 44) }],
  // 46 Am nächsten Tag steht Emil vor meinem Karton.
  [{ o: CEL, s(k, t) { inBox('smile', { desk: true }); walk(emil, CE(4.5, 0, 2.2), CE(-2.5, 0, 2.55), k, 'nervous', 9); }, c: mv(CE(1.6, 1.75, 4.2), CE(1.3, 1.7, 4.0), CE(-1.6, 0.9, 1.4), CE(-2.0, 0.9, 1.4), 56, { shadow: 10 }) },
   { o: CEL, s(k, t) { inBox('shocked', {}); ich.userData.head.rotation.x = -0.35; place(emil, EPOS, Math.PI - 0.25, {}, 'nervous'); emil.userData.arms.forEach((m, i) => m.rotation.set(-0.3, 0, i ? 0.3 : -0.3)); },
     c: mv(CE(0.6, 1.6, 4.6), CE(0.45, 1.55, 4.4), CE(-2.2, 0.9, 1.9), null, 54, { shadow: 6 }) }],
  // 47 „Gibst du mir Nachhilfe?“
  [{ o: CEL, s(k, t) { inBox('shocked', {}); place(emil, EPOS, Math.PI - 0.25, {}, 'nervous'); talk(emil, t); emil.userData.arms[1].rotation.set(-0.9, 0, 0.2); }, c: dyn(k => { const h = headW(emil); return { pos: h.clone().add(V([-0.5, -0.55, -1.15 + 0.06 * k])), target: h.clone().add(V([0, -0.05, 0])), fov: 44, shadow: 4 }; }) }],
  // 48 „Klar.
  [{ o: CEL, s(k, t) { inBox('grin', {}); talk(ich, t); ich.userData.head.rotation.x = -0.3; place(emil, EPOS, Math.PI - 0.25, {}, 'nervous'); }, c: dyn(k => { const h = headW(ich); return { pos: h.clone().add(V([0.25, 0.08, 0.85])), target: h.clone().add(V([0, -0.02, 0])), fov: 46, shadow: 4 }; }) }],
  // 49 Kostet dreihundert Euro.“
  [{ o: CEL, s(k, t) { inBox('grin', {}); talk(ich, t); ich.userData.head.rotation.x = -0.25; ich.userData.arms[1].rotation.set(-2.3, 0, -0.2); place(emil, EPOS, Math.PI - 0.25, {}, 'shocked'); }, c: mv(CE(0.3, 1.5, 4.2), CE(0.2, 1.48, 4.05), CE(-2.2, 0.95, 1.6), null, 54, { shadow: 6 }) }],
  // 50 Er schluckt.
  [{ o: CEL, s(k, t) { inBox('grin', {}); place(emil, EPOS, Math.PI - 0.25, {}, 'shocked'); emil.userData.head.rotation.x = 0.15 * Math.sin(k * Math.PI); }, c: faceCam(emil, 0.95, 0.2, 0.0, 42) }],
  // 51 „Oder ein halbes Pausenbrot.“
  [{ o: CEL, s(k, t) { inBox('grin', {}); talk(ich, t, k < 0.75); ich.userData.arms[1].rotation.set(-1.6, 0, -0.1); place(emil, EPOS, Math.PI - 0.25, {}, k > 0.35 ? 'tearsmile' : 'shocked'); emil.userData.arms[0].rotation.set(-1.3 * ease(k), 0, 0.2);
      R.sandwich.visible = true; R.sandwich.scale.setScalar(1.9); holdIn(R.sandwich, ich, 1, Math.PI / 2, 0, 0.05); },
     c: mv(CE(-1.45, 1.3, 3.75), CE(-1.5, 1.28, 3.55), CE(-2.0, 0.8, 1.4), null, 52, { shadow: 6 }) }],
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
  W.reset(); READER.visible = false; READER.scale.setScalar(1.6);
  sh.s?.(k, t);
  const c = sh.c(k);
  const m = E.setMode('day', sh.o || DAY);
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  R.sch.userData.coin.rotation.y = t * 1.4; E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.ready = true;
