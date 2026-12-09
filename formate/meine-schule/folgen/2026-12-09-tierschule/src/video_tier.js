// Video „Meine Schule – Tierschule Pfotenhof“ (B2 Krimi zum Mitraten) – Staging + Kamera pro Einstellung, Timing aus tier/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, KID, HALL, MENSA, LINE, CAMO } from './world_tier.js';
import { pose } from './avatar.js';

const E = await createEngine();
const TL = await (await fetch('/tier/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, hugo, elsa, moritz, cleo, uhl, kids } = R;

// ---------- Helfer ----------
const V = (a) => new THREE.Vector3(...a);
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const mv = (p0, p1, t0, t1, fov = 46, o = {}) => k => { const e = ease(k); return { pos: V(p0).lerp(V(p1 || p0), e), target: V(t0).lerp(V(t1 || t0), e), fov: Array.isArray(fov) ? fov[0] + (fov[1] - fov[0]) * e : fov, ...(typeof o === 'function' ? o(k) : o) }; };
const dyn = (f) => k => f(k);
const wp = (o) => o.getWorldPosition(new THREE.Vector3());
const sc = a => a.userData.sc;
const F = (a, f) => a.userData.mood(f);
function place(a, p, ry = 0, ps = {}, face) { a.visible = true; a.rotation.order = 'YXZ'; a.position.set(p[0], p[1] ?? 0, p[2]); a.rotation.set(0, ry, 0); pose(a, ps); if (face) F(a, face); return a; }
const look = (p, q) => Math.atan2(q[0] - p[0], q[2] - p[2]);
const headW = a => { a.updateMatrixWorld(true); return wp(a.userData.head).add(V([0, 0.2 * sc(a), 0])); };
const talk = (a, t, on = true, sp = 22) => a.userData.setMouthOpen(on && Math.sin(t * sp) > -0.2);
const lerp3 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, (p[1] ?? 0) + ((q[1] ?? 0) - (p[1] ?? 0)) * k, p[2] + (q[2] - p[2]) * k];
function walk(a, p0, p1, k, face, speed = 9, amp = 0.6) { return place(a, lerp3(p0, p1, k), look(p0, p1), { walk: k * speed, amp }, face); }
const armsUp = (a, v = 1) => a.userData.arms.forEach((m, i) => { m.rotation.x = -2.9 * v; m.rotation.z = (i ? 0.25 : -0.25) * v; });
const faceCam = (a, d = 1.0, side = 0.35, up = 0.05, fov = 44, o = {}) => dyn(k => { const h = headW(a); const ry = a.rotation.y; const fw = V([Math.sin(ry), 0, Math.cos(ry)]), rt = V([Math.cos(ry), 0, -Math.sin(ry)]);
  return { pos: h.clone().addScaledVector(fw, d - 0.08 * k).addScaledVector(rt, side).add(V([0, up, 0])), target: h.clone().add(V([0, -0.04, 0])), fov, shadow: 6, ...o }; });
function hand(a, side = 1, off = 0) { a.updateMatrixWorld(true); const arm = a.userData.arms[side]; const q = arm.getWorldQuaternion(new THREE.Quaternion()); return { p: wp(arm).add(V([0, -(1.75 + off) * S * sc(a), 0]).applyQuaternion(q)), q }; }
function holdIn(obj, a, side = 1, rx = 0, ry = 0, off = 0) { const h = hand(a, side, off); obj.visible = true; obj.position.copy(h.p); obj.quaternion.copy(h.q); obj.rotateX(rx); obj.rotateY(ry); return obj; }
const point = (a, tgt, side = 1) => { const p = a.position; a.userData.arms[side].rotation.set(-1.5, 0, 0); };
const shake = (a = 1) => ({ shake: a });
const A = v => [v.x, v.y, v.z];

// ---------- Orte ----------
const H = (x, y, z) => [HALL[0] + x, y, HALL[2] + z];
const MN = (x, y, z) => [MENSA[0] + x, y, MENSA[2] + z];
const LN = (x, y, z) => [LINE[0] + x, y, LINE[2] + z];
const VIT = H(-0.8, 0, -4.7), HOLE = H(-0.8, 0, -3.6);
const CL = H(CAMO[0], 0, CAMO[1]);
// Cleo getarnt an der Tapete (in JEDER Hallen-Einstellung mit Blick auf die Rückwand – das ist der gepflanzte Hinweis)
function camoCleo(t = 0, blink = false, eyes = 'smile') { place(cleo, CL, 0, {}, null); cleo.userData.setCamo(true, R.camoM); cleo.userData.setFace((blink ? 'blink' : eyes) + '+camo'); cleo.userData.arms.forEach((m, i) => m.rotation.set(0.15, 0, i ? -0.05 : 0.05)); R.pokal.visible = false; }
const ME0 = H(-0.6, 0, 0.2), HU0 = H(0.5, 0, 0.5);
// Zuschauer-Kreis vorn (zeigen auf mich)
function crowd(face = 'grim', pointAt = ME0, o = {}) { const spots = [H(-2.6, 0, 2.6), H(-1.3, 0, 3.2), H(0.4, 0, 3.3), H(1.8, 0, 2.8)]; kids.forEach((a, i) => { place(a, spots[i], look(spots[i], pointAt), {}, face); if (!o.noPoint) a.userData.arms[1].rotation.set(-1.5, 0, 0); });
  if (!o.noElsa) { place(elsa, H(-3.4, 0, 1.4), look(H(-3.4, 0, 1.4), pointAt), {}, face); if (!o.noPoint) elsa.userData.arms[1].rotation.set(-1.5, 0, 0); }
  if (!o.noMoritz) { place(moritz, H(3.0, 0, 1.6), look(H(3.0, 0, 1.6), pointAt) + 0.7, {}, 'smile'); } }
function duo(meFace = 'shocked', huFace = 'smile', o = {}) { place(ich, o.me || ME0, o.mry ?? 0, o.mp || {}, meFace); place(hugo, o.hu || HU0, o.hry ?? -0.2, o.hp || {}, huFace); }
function hang(t = 0, face = 'smile') { place(hugo, H(1.2, 3.18, -1.5), 0, {}, face); armsUp(hugo, 1.0); hugo.userData.arms.forEach(m => m.rotation.z *= 0.4); hugo.userData.legs.forEach((l, i) => l.rotation.x = 0.1 * Math.sin(t * 1.5 + i)); hugo.rotation.z = 0.04 * Math.sin(t * 1.2); }
// Lupe in die rechte Hand
function lupe(a, lift = 1.3, side = 1) { a.userData.arms[side].rotation.set(-lift, 0, 0.1); a.updateMatrixWorld(true); const h = hand(a, side, 0.1); const L = R.lupe; L.visible = true; L.position.copy(h.p); L.quaternion.copy(h.q); L.rotateX(Math.PI / 2); L.translateY(-0.12); L.rotateX(-Math.PI / 2 + 0.2); return L; }
// Gegenüberstellung: wer steht da, welche Spots an
function lineup(on = [1, 1, 1], who = [true, true, false], faces = ['grin', 'smile']) { R.lineSpots.forEach((s, i) => s.intensity = on[i] ? 45 : 0);
  if (who[0]) { place(elsa, LN(-2.2, 0, -2.0), 0, {}, faces[0]); elsa.userData.arms[0].rotation.set(0, 0, -0.5); }
  if (who[1]) { place(moritz, LN(0, 0, -2.0), 0.5, {}, faces[1]); } R.lineQ.visible = !!on[2]; }

// ---------- Licht (Nils 08.12.: Licht ist Regie) ----------
// Draußen klarer, sonniger Morgen. Pokalhalle = Krimi: dunkles Holz, kühles Fensterlicht, warmer Spot auf der leeren Vitrine.
// Mensa warm und hell (lustig). Gegenüberstellung dunkel mit harten Spots. Erinnerungen sepia. Auflösung: Halle wird wärmer.
const DAY = { skyTop: 0x2f86e8, skyHor: 0xd4ecff, fog: 0xdcecff, fogD: 0.0026, key: [0xfff0d4, 3.0, [-0.6, 0.62, 0.62]], hemi: [0xd8ecff, 0xa89878, 1.0], fill: 0.32, rim: [0xfff0c8, 0.6], env: 0.6, clouds: true, stars: false, sat: 1.24, con: 1.08, vig: 0.18, bloom: 0.18, exp: 0.97 };
const HALLM = { ...DAY, key: [0xbcd8ff, 0.9, [0.95, 0.45, 0.1]], hemi: [0xc0d4f0, 0x3a2818, 0.82], fill: 0.12, rim: [0x9ac4ff, 0.6], rimDir: [0.8, 0.5, 0.6], env: 0.42, clouds: false, fogD: 0.0008, sat: 1.16, con: 1.12, vig: 0.36, bloom: 0.3, exp: 1.02 };
const HALLW = { ...HALLM, hemi: [0xffe8d0, 0x4a3420, 0.85], env: 0.45, rim: [0xffd8a0, 0.6], vig: 0.26, sat: 1.22, bloom: 0.32, exp: 1.05 };
const SEP = { ...HALLM, hemi: [0xffe8d0, 0x4a3420, 0.9], env: 0.45, sep: 0.78, vig: 0.3, exp: 1.06 };
const MENSAM = { ...DAY, key: [0xfff0d0, 1.0, [-0.3, 0.9, 0.3]], hemi: [0xfff4e0, 0x8a6a40, 1.05], fill: 0.25, rim: [0xffe0b0, 0.5], env: 0.55, clouds: false, fogD: 0.0008, sat: 1.26, con: 1.08, vig: 0.2, bloom: 0.2, exp: 1.02 };
const LINEM = { ...HALLM, key: [0xffffff, 0.0, [0, 1, 0.3]], hemi: [0x8090b0, 0x101018, 0.28], fill: 0.0, rim: [0xff4a5a, 0.9], rimDir: [-0.4, 0.6, -1], env: 0.16, vig: 0.42, sat: 1.12, con: 1.16, bloom: 0.25, exp: 1.05 };
const FREEZE = { ...LINEM, sat: 0.85, rim: [0xff2a3a, 1.2], vig: 0.5 };
const PHOTO = { ...DAY, bloom: 0.28, exp: 1.0 };

// Außen: Schüler kommen durch das Tor
function arrive(k, t) { const P = [[-1.6, 22, -1.2, 15], [1.4, 23.5, 1.2, 16.5], [-0.4, 25.5, -0.3, 18.5], [2.2, 26.5, 1.6, 20]]; kids.forEach((a, i) => { const [x0, z0, x1, z1] = P[i]; walk(a, [x0, 0, z0], [x1, 0, z1], Math.min(1, k * 0.9 + i * 0.03), 'grin', 8 + i, 0.55); }); place(uhl, [-3.0, 0, 4.0], 0.5, {}, 'smile'); place(elsa, [5.5, 0, 8], -0.6, { wave: true }, 'grin'); }

// ---------- Shot-Plan ----------
const PL = [
  // 0 An meiner Schule gehen nur Tiere.
  [{ o: DAY, s(k, t) { arrive(k, t); }, c: mv([1.8, 2.0, 31.0], [1.2, 2.9, 28.5], [0, 8.6, 0], [0, 9.6, 0], 58, { shadow: 40 }) }],
  // 1 Und alle glauben, ich hab den goldenen Pokal geklaut.
  [{ o: HALLM, s(k, t) { camoCleo(t); duo('shocked', 'smile'); crowd('grim'); }, c: mv(H(2.4, 2.7, 4.8), H(2.0, 2.6, 4.2), H(-0.4, 1.1, -2.2), null, 50, { shadow: 8 }) },
   { o: HALLM, s(k, t) { camoCleo(t, k > 0.62 && k < 0.78); }, c: mv(H(0.2, 1.65, -1.4), H(0.15, 1.7, -1.9), H(0.1, 1.5, -5.0), null, 44, { shadow: 6 }) }],
  // 2 Weil ich ein Waschbär bin.
  [{ o: HALLM, s(k, t) { camoCleo(t); duo('nervous', 'smile'); crowd('grim'); }, c: faceCam(ich, 1.15, 0.25, 0.0, 44, { shadow: 5 }) }],
  // 3 Wir haben halt diese Maske.
  [{ o: HALLM, s(k, t) { duo('grin', 'smile'); crowd('grim'); ich.userData.arms[1].rotation.set(-2.5, 0, 0.75); ich.userData.arms[0].rotation.set(-0.2, 0, -0.9); ich.userData.head.rotation.z = 0.15; if (ich.userData.tail) ich.userData.tail.rotation.y = 0.4 * Math.sin(t * 6); }, c: faceCam(ich, 0.95, -0.3, 0.05, 44, { shadow: 5 }) }],
  // 4 Und mein bester Freund Hugo soll mir geholfen haben.
  [{ o: HALLM, s(k, t) { camoCleo(t); duo('shocked', 'smile'); crowd('grim', HU0); }, c: mv(H(-2.4, 1.6, 4.2), H(-2.0, 1.6, 3.8), H(0.0, 1.2, 0.3), null, 50, { shadow: 8 }) },
   { o: HALLM, s(k, t) { duo('shocked', 'smile', { hry: -0.2 + 0.25 * k }); crowd('grim', HU0); hugo.userData.arms[1].rotation.set(-0.3 * k, 0, 0); }, c: faceCam(hugo, 1.3, 0.3, 0.0, 44, { shadow: 5 }) }],
  // 5 Hugo ist ein Faultier.
  [{ o: HALLM, s(k, t) { duo('grim', k > 0.4 && k < 0.75 ? 'sleep' : 'smile'); crowd('grim', HU0, { noPoint: true }); hugo.userData.head.rotation.z = 0.12 * k; }, c: faceCam(hugo, 0.95, -0.2, 0.0, 44, { shadow: 5 }) }],
  // 6 Für einen Satz braucht er einen ganzen Vormittag.
  [{ o: HALLM, s(k, t) { duo('grim', 'smile'); crowd('grim', HU0, { noPoint: true }); hugo.userData.arms[1].rotation.set(-0.4 * k, 0, 0.1 * k); hugo.userData.setMouthOpen(k > 0.3); }, c: mv(H(1.6, 1.4, 2.2), H(1.4, 1.4, 2.0), H(0.4, 1.15, 0.5), null, 46, { shadow: 6 }) },
   { o: HALLM, s(k, t) { duo('grim', 'smile'); crowd('grim', HU0, { noPoint: true }); ich.userData.head.rotation.y = 0.5; hugo.userData.arms[1].rotation.set(-0.4 - 0.1 * k, 0, 0.1); hugo.userData.setMouthOpen(true); }, c: faceCam(ich, 1.1, -0.45, 0.05, 44, { shadow: 5 }) }],
  // 7 Heute früh wollte er mir was sagen.  (Erinnerung, sepia: Hugo hängt seit gestern am Deckenbalken)
  [{ o: SEP, s(k, t) { camoCleo(t); hang(t, 'sleep'); walk(ich, H(3.0, 0, 3.0), H(1.6, 0, 0.4), k, 'smile', 8, 0.6); R.hallDoor.rotation.y = -1.2; }, c: mv(H(-1.8, 1.6, 3.4), H(-1.5, 1.7, 3.0), H(1.0, 2.2, -0.8), H(1.2, 2.6, -1.3), 54, { shadow: 10 }) }],
  // 8 Er hat zwei Wörter geschafft:
  [{ o: SEP, s(k, t) { hang(t, k < 0.5 ? 'sleep' : 'smile'); hugo.userData.setMouthOpen(k > 0.7); }, c: dyn(k => { const h = headW(hugo); return { pos: h.clone().add(V([0.35, -0.6, 1.3 - 0.1 * k])), target: h.clone().add(V([0, -0.1, 0])), fov: 46, shadow: 5 }; }) }],
  // 9 „Die… Wand…“
  [{ o: SEP, s(k, t) { hang(t, 'smile'); talk(hugo, t, true, 6); hugo.userData.head.rotation.y = -0.25 * k; }, c: dyn(k => { const h = headW(hugo); return { pos: h.clone().add(V([-0.2, -0.3, 1.0])), target: h.clone().add(V([0, -0.05, 0])), fov: 44, shadow: 5 }; }) },
   { o: SEP, s(k, t) { hang(t, 'smile'); camoCleo(t, k > 0.6 && k < 0.8); }, c: mv(H(1.0, 3.2, -0.9), H(1.0, 3.0, -1.0), H(0.6, 1.4, -5.6), null, 52, { shadow: 8 }) }],
  // 10 Ich hatte keine Zeit.
  [{ o: SEP, s(k, t) { hang(t, 'shocked'); talk(hugo, t, true, 5); walk(ich, H(1.4, 0, 0.6), H(4.6, 0, 5.0), k, 'grin', 12, 0.8); R.hallDoor.rotation.y = -1.3; }, c: mv(H(0.2, 1.9, -2.6), H(0.3, 1.9, -2.3), H(3.4, 1.4, 3.6), null, 52, { shadow: 8 }) }],
  // 11 Direktorin Uhl, die Eule, sagt:   (Eulen-Gag: Kopf dreht sich nach hinten)
  [{ o: HALLM, s(k, t) { camoCleo(t); place(uhl, H(-0.3, 0, 1.6), Math.PI, {}, 'grim'); uhl.userData.head.rotation.y = Math.PI * Math.min(1, ease(Math.min(1, k * 1.6))); duo('shocked', 'smile', { me: H(-0.8, 0, -1.0), hu: H(0.4, 0, -0.8) }); }, c: mv(H(-0.4, 1.9, 4.4), H(-0.4, 1.95, 4.0), H(-0.3, 1.8, 1.6), null, 48, { shadow: 8 }) }],
  // 12 „Bis Schulschluss findet ihr den Dieb.
  [{ o: HALLM, s(k, t) { place(uhl, H(-0.3, 0, 1.6), Math.PI, { point: true }, 'grim'); talk(uhl, t); duo('shocked', 'smile', { me: H(-0.8, 0, -1.0), hu: H(0.4, 0, -0.8) }); }, c: dyn(k => { const h = headW(uhl); return { pos: h.clone().add(V([0.45, -0.25, -1.5 + 0.1 * k])), target: h.clone().add(V([0, -0.15, 0])), fov: 46, shadow: 6 }; }) }],
  // 13 Sonst fliegt ihr.“
  [{ o: HALLM, s(k, t) { camoCleo(t); place(uhl, H(-0.3, 0, 1.6), Math.PI, { point: true }, 'grim'); talk(uhl, t); duo('shocked', k > 0.6 ? 'shocked' : 'smile', { me: H(-0.8, 0, -1.0), hu: H(0.4, 0, -0.8) }); }, c: mv(H(-1.4, 2.4, 2.6), H(-1.3, 2.3, 2.4), H(-0.2, 1.1, -0.9), null, 50, { shadow: 7, ...shake(0.3) }) }],
  // 14 Also ermitteln wir.
  [{ o: HALLM, s(k, t) { camoCleo(t); duo('grin', 'smile', { me: H(-0.8, 0, -1.0), hu: H(0.4, 0, -0.8), mry: 0.1, hry: -0.1 }); lupe(ich, 0.9 + 0.9 * ease(k)); }, c: mv(H(-0.4, 0.55, 1.2), H(-0.45, 0.6, 0.9), H(-0.5, 1.45, -1.0), null, 52, { shadow: 6 }) }],
  // 15 Verdächtige Nummer eins:
  [{ o: LINEM, s(k, t) { lineup([1, 0, 0], [true, true, false], ['grin', 'smile']); }, c: mv(LN(-0.8, 1.5, 4.2), LN(-1.6, 1.5, 3.4), LN(-2.2, 1.3, -2.2), null, 50, { shadow: 8 }) }],
  // 16 Elsa, die Elster.
  [{ o: LINEM, s(k, t) { lineup([1, 0, 0], [true, false, false], ['grin']); elsa.userData.arms[1].rotation.set(-0.5, 0, 0.4); elsa.userData.head.rotation.y = 0.2; R.setSparks(A(headW(elsa).add(V([0, -0.5, 0.2]))), t, 0.4, 30, 0.5); }, c: faceCam(elsa, 1.25, 0.25, 0.0, 42, { shadow: 5 }) }],
  // 17 Sie klaut alles, was glänzt.
  [{ o: HALLM, s(k, t) { duo('shocked', 'smile', { me: H(-4.0, 0, 0.4), mry: -0.9, hu: H(-3.2, 0, 1.4), hry: -1.3 }); place(elsa, H(-5.3, 0, 1.3), 2.1, {}, 'grin'); if (k < 0.45) lupe(ich, 1.3); else { elsa.userData.arms[1].rotation.set(-1.5 + 0.6 * (k - 0.45), 0, 0); holdIn(R.lupe, elsa, 1, 0, 0, 0.1); R.setSparks(A(wp(R.lupe)), t, 0.2, 40, 0.5); } if (k > 0.3 && k < 0.5) elsa.userData.arms[1].rotation.set(-1.4, 0, 0); }, c: mv(H(-3.2, 1.5, 3.4), H(-3.4, 1.5, 3.1), H(-4.6, 1.15, 0.6), null, 48, { shadow: 6 }) }],
  // 18 In ihrem Spind:
  [{ o: HALLM, s(k, t) { place(ich, H(-6.4, 0, R.elsaZ - 0.1), -Math.PI / 2, {}, 'grin'); ich.userData.arms[1].rotation.set(-1.4, 0, 0); R.lockers[5].rotation.y = -1.9 * ease(k); place(hugo, H(-6.0, 0, R.elsaZ + 1.2), -2.2, {}, 'smile'); }, c: mv(H(-4.6, 1.5, R.elsaZ - 1.6), H(-4.9, 1.5, R.elsaZ - 1.4), H(-7.4, 1.4, R.elsaZ), null, 50, { shadow: 6 }) }],
  // 19 Löffel, Schlüssel, die Brille vom Hausmeister.
  [{ o: HALLM, s(k, t) { R.lockers[5].rotation.y = -1.9; R.setSparks(H(-7.4, 1.5, R.elsaZ), t, 0.4, 40, 0.35); }, c: mv(H(-6.6, 1.6, R.elsaZ - 0.4), H(-6.65, 1.75, R.elsaZ - 0.1), H(-7.5, 1.45, R.elsaZ - 0.2), H(-7.5, 1.7, R.elsaZ + 0.1), 46, { shadow: 3 }) },
   { o: HALLM, s(k, t) { R.lockers[5].rotation.y = -1.9; }, c: mv(H(-6.8, 1.35, R.elsaZ + 0.5), H(-6.85, 1.3, R.elsaZ + 0.4), H(-7.4, 1.0, R.elsaZ - 0.1), H(-7.4, 0.85, R.elsaZ - 0.1), 46, { shadow: 3 }) }],
  // 20 Kein Pokal.
  [{ o: HALLM, s(k, t) { R.lockers[5].rotation.y = -1.9; place(ich, H(-6.4, 0, R.elsaZ - 0.3), -Math.PI / 2, {}, 'grim'); place(hugo, H(-6.4, 0, R.elsaZ + 0.6), -Math.PI / 2, {}, 'smile'); }, c: mv(H(-4.9, 1.6, R.elsaZ + 1.9), H(-5.1, 1.6, R.elsaZ + 1.7), H(-7.0, 1.25, R.elsaZ), null, 50, { shadow: 5 }) }],
  // 21 „Der ist viel zu schwer zum Fliegen“, sagt sie.
  [{ o: HALLM, s(k, t) { place(elsa, H(-5.0, 0, 1.4), 2.5, {}, 'grin'); talk(elsa, t); const fl = Math.sin(t * 16); elsa.userData.arms.forEach((m, i) => m.rotation.set(0, 0, (i ? 1 : -1) * (0.9 + 0.5 * fl))); elsa.position.y = 0.06 + 0.06 * fl; }, c: dyn(k => { const h = headW(elsa); return { pos: h.clone().add(V([1.2, -0.2, -1.0])), target: h.clone().add(V([0, -0.3, 0])), fov: 50, shadow: 5 }; }) },
   { o: HALLM, s(k, t) { place(elsa, H(-5.0, 0, 1.4), 2.5, {}, 'grin'); talk(elsa, t, k < 0.6); elsa.userData.arms[0].rotation.set(-0.3, 0, -0.6); duo('grim', 'smile', { me: H(-3.6, 0, 0.6), mry: -1.6, hu: H(-3.4, 0, 1.6), hry: -1.8 }); }, c: mv(H(-2.0, 1.5, 3.4), H(-2.2, 1.5, 3.3), H(-4.3, 1.2, 1.0), null, 50, { shadow: 6 }) }],
  // 22 Verdächtiger Nummer zwei:
  [{ o: LINEM, s(k, t) { lineup([1, 1, 0], [true, true, false], ['grim', 'smile']); }, c: mv(LN(-1.6, 1.5, 4.6), LN(-0.6, 1.5, 4.0), LN(-0.4, 1.4, -2.2), LN(0, 1.4, -2.2), 50, { shadow: 8 }) }],
  // 23 Moritz, der Maulwurf.
  [{ o: LINEM, s(k, t) { lineup([0, 1, 0], [false, true, false], [null, 'smile']); moritz.rotation.y = 0.5 + 0.4 * k; }, c: dyn(k => { const h = headW(moritz); return { pos: h.clone().add(V([0.1, -0.05, 1.3 - 0.1 * k])), target: h.clone().add(V([0, -0.1, 0])), fov: 44, shadow: 5 }; }) }],
  // 24 Unter der Vitrine ist ein Loch!
  [{ o: HALLM, s(k, t) { camoCleo(t); place(ich, H(-1.5, 0, -2.6), 2.6, { point: true }, 'shocked'); ich.userData.arms[1].rotation.set(-0.9, 0, 0); place(hugo, H(0.2, 0, -2.4), -2.7, {}, 'smile'); }, c: mv(H(-0.4, 0.55, -1.0), H(-0.5, 0.6, -1.3), H(-0.8, 0.2, -3.7), null, 54, { shadow: 6 }) },
   { o: HALLM, s(k, t) { camoCleo(t); }, c: mv(H(-0.75, 2.0, -3.3), H(-0.78, 1.5, -3.45), H(-0.8, 0, -3.6), null, 50, { shadow: 4 }) }],
  // 25 Aber das Loch führt in die Mensa.
  [{ o: MENSAM, s(k, t) { R.pud.scale.y = 1 + 0.02 * Math.sin(t * 9); }, c: mv(MN(4.5, 2.6, 5.0), MN(3.6, 2.4, 4.4), MN(0.2, 0.8, -0.9), null, 52, { shadow: 10 }) }],
  // 26 Zum Pudding.
  [{ o: MENSAM, s(k, t) { R.pud.scale.set(1 - 0.02 * Math.sin(t * 11), 1 + 0.04 * Math.sin(t * 11), 1 - 0.02 * Math.sin(t * 11)); }, c: mv(MN(-0.4, 2.4, 2.2), MN(-0.6, 2.6, 1.8), MN(-1.6, 2.1, -1.4), MN(-1.6, 2.4, -1.4), 48, { shadow: 6 }) }],
  // 27 Moritz sagt:
  [{ o: MENSAM, s(k, t) { const up = ease(Math.min(1, k * 1.8)); place(moritz, MN(1.3, -1.45 + 1.45 * up, -0.4), -0.9, {}, 'smile'); armsUp(moritz, 0.6); R.blob.visible = true; R.blob.position.copy(headW(moritz)).add(V([0, 0.25, 0])); R.clods.forEach((c, i) => { const a = i * 0.63; const kk = Math.max(0, k - 0.1); c.visible = kk > 0; c.position.set(...MN(1.3 + Math.cos(a) * kk * 1.4, 0.1 + 2.2 * kk - 3.2 * kk * kk, -0.4 + Math.sin(a) * kk * 1.4)); }); }, c: mv(MN(2.6, 0.7, 2.2), MN(2.5, 0.8, 2.0), MN(1.3, 0.8, -0.4), null, 50, { shadow: 5, ...shake(0.25) }) }],
  // 28 „Welcher Pokal?
  [{ o: MENSAM, s(k, t) { place(moritz, MN(1.3, 0, -0.4), -0.9, {}, 'smile'); moritz.userData.arms.forEach((m, i) => m.rotation.set(-0.5, 0, i ? -0.4 : 0.4)); talk(moritz, t); R.blob.visible = true; R.blob.position.copy(headW(moritz)).add(V([0, 0.25, 0])); }, c: faceCam(moritz, 1.15, 0.2, 0.0, 44, { shadow: 5 }) }],
  // 29 Ich seh nicht mal dich.“  (redet mit dem Pudding)
  [{ o: MENSAM, s(k, t) { place(moritz, MN(1.3, 0, -0.4), -1.4, {}, 'grin'); talk(moritz, t); moritz.userData.arms[1].rotation.set(-1.3, 0, 0); R.blob.visible = true; R.blob.position.copy(headW(moritz)).add(V([0, 0.25, 0])); place(ich, MN(3.0, 0, 1.4), -2.2, {}, 'grim'); place(hugo, MN(3.8, 0, 0.8), -2.0, {}, 'smile'); }, c: mv(MN(3.6, 1.7, 4.4), MN(3.3, 1.7, 4.1), MN(0.4, 1.1, -0.8), null, 52, { shadow: 8 }) }],
  // 30 Verdächtige Nummer drei:
  [{ o: LINEM, s(k, t) { lineup([0, 0, 1], [false, false, false]); }, c: mv(LN(1.4, 1.5, 3.6), LN(1.8, 1.5, 3.0), LN(2.2, 1.4, -2.4), null, 48, { shadow: 6 }) }],
  // 31 Cleo, das Chamäleon.  (Wahlplakat in der Halle → Erinnerung)
  [{ o: HALLM, s(k, t) { }, c: mv(H(-6.0, 2.9, 4.9), H(-6.5, 2.95, 4.9), H(-7.8, 2.95, 4.9), null, 44, { shadow: 4 }) },
   { o: SEP, s(k, t) { place(cleo, H(-1.0, 0, 1.0), 0.2, {}, 'grin'); cleo.userData.arms[1].rotation.set(0, 0, 2.6 + 0.3 * Math.sin(t * 8)); }, c: faceCam(cleo, 1.5, 0.3, 0.0, 46, { shadow: 5 }) }],
  // 32 Klassensprecherin.
  [{ o: SEP, s(k, t) { place(cleo, H(-1.0, 0, 1.0), 0.2, {}, 'grin'); armsUp(cleo, 0.9); }, c: faceCam(cleo, 1.7, 0.45, 0.1, 48, { shadow: 6 }) }],
  // 33 Seit heute früh hat sie keiner gesehen.
  [{ o: HALLM, s(k, t) { camoCleo(t, false); R.spot.intensity = 30; walk(ich, H(-2.6, 0, -2.4), H(0.2, 0, -3.4), k, 'nervous', 6, 0.4); lupe(ich, 1.2); place(hugo, H(-2.4, 0, -1.4), 1.6, {}, 'smile'); }, c: mv(H(-3.6, 1.4, 0.6), H(-3.0, 1.45, 0.2), H(-0.6, 1.3, -4.0), H(0.6, 1.3, -4.8), 50, { shadow: 8 }) },
   { o: HALLM, s(k, t) { camoCleo(t, false); R.spot.intensity = 30; place(ich, H(0.4, 0, -3.6), 0.2, {}, 'nervous'); lupe(ich, 1.2); ich.userData.head.rotation.y = -0.5 + 0.8 * k; }, c: mv(H(2.0, 1.5, -1.4), H(1.9, 1.5, -1.6), H(0.4, 1.2, -3.7), null, 50, { shadow: 5 }) }],
  // 34 Na?
  [{ o: FREEZE, s(k, t) { lineup([1, 1, 1], [true, true, false], ['grin', 'smile']); }, c: mv(LN(0, 1.3, 6.0), LN(0, 1.4, 5.0), LN(0, 1.5, -2.2), null, 52, { shadow: 8 }) }],
  // 35 Wer war's?
  [{ o: FREEZE, s(k, t) { lineup([1, 1, 1], [true, true, false], ['grin', 'smile']); }, c: mv(LN(-2.4, 1.4, 2.0), LN(2.4, 1.4, 2.0), LN(-2.2, 1.4, -2.2), LN(2.2, 1.4, -2.2), 46, { shadow: 6 }) }],
  // 36 Schreibt's in die Kommentare.
  [{ o: HALLM, s(k, t) { camoCleo(t); place(ich, H(-0.6, 0, -1.0), 0, {}, 'grin'); lupe(ich, 1.5); ich.userData.arms[0].rotation.set(-1.4, 0, 0.3); talk(ich, t, false); }, c: dyn(k => { const h = headW(ich); return { pos: h.clone().add(V([0.15, -0.05, 1.25 - 0.15 * k])), target: h.clone().add(V([0, -0.15, 0])), fov: 46, shadow: 5 }; }) }],
  // 37 Dann denk ich an Hugo.
  [{ o: HALLM, s(k, t) { place(ich, H(-0.6, 0, -1.0), 0.3, {}, 'nervous'); ich.userData.arms[1].rotation.set(-2.2, 0, 0.9); ich.userData.head.rotation.x = -0.15; ich.userData.head.rotation.y = -0.3; }, c: faceCam(ich, 1.0, 0.45, 0.05, 44, { shadow: 5 }) }],
  // 38 „Die Wand.“
  [{ o: SEP, s(k, t) { hang(t, 'smile'); talk(hugo, t, true, 6); }, c: dyn(k => { const h = headW(hugo); return { pos: h.clone().add(V([0.25, -0.35, 1.05 - 0.15 * k])), target: h.clone().add(V([0, -0.05, 0])), fov: 44, shadow: 5 }; }) },
   { o: HALLM, s(k, t) { place(ich, H(-0.6, 0, -1.0), 0.3, {}, 'shocked'); ich.userData.arms.forEach(m => m.rotation.set(-0.3, 0, 0)); }, c: faceCam(ich, 0.8, 0.1, 0.0, 46, { shadow: 5, ...shake(0.4) }) }],
  // 39 Ich renn zurück zur Vitrine.
  [{ o: HALLM, s(k, t) { camoCleo(t); R.hallDoor.rotation.y = -1.4; walk(ich, H(4.8, 0, 4.8), H(1.2, 0, -1.6), k, 'shocked', 14, 0.9); place(hugo, H(5.2, 0, 4.4), -2.4, {}, 'smile'); }, c: mv(H(-2.4, 1.2, -2.6), H(-2.3, 1.25, -2.4), H(3.4, 1.0, 3.0), H(1.4, 1.0, -0.8), 52, { shadow: 8 }) },
   { o: HALLM, s(k, t) { camoCleo(t); walk(ich, H(1.6, 0, -1.0), H(1.6, 0, -3.8), Math.min(1, k * 1.2), 'shocked', 12, 0.9); }, c: dyn(k => { const p = ich.position; return { pos: V([p.x + 0.4, 1.4, p.z + 1.8]), target: V([HALL[0] + 1.7, 1.2, HALL[2] - 5.6]), fov: 50, shadow: 6 }; }) }],
  // 40 Ich starr die Wand an.
  [{ o: HALLM, s(k, t) { camoCleo(t); place(ich, H(1.75, 0, -4.1), Math.PI, {}, 'grim'); ich.userData.head.rotation.x = -0.1; }, c: mv(H(2.4, 1.45, -2.9), H(2.3, 1.45, -3.1), H(1.8, 1.25, -5.6), null, 46, { shadow: 5 }) },
   { o: HALLM, s(k, t) { camoCleo(t); place(ich, H(1.75, 0, -4.1), Math.PI, {}, 'grim'); }, c: dyn(k => { const h = headW(ich); return { pos: h.clone().add(V([0.15, 0.0, -0.95 + 0.08 * k])), target: h.clone().add(V([0, -0.08, 0])), fov: 42, shadow: 5 }; }) }],
  // 41 Und die Wand starrt zurück.
  [{ o: HALLM, s(k, t) { camoCleo(t, k < 0.35, k > 0.6 ? 'shocked' : 'smile'); R.spot.intensity = 70; }, c: dyn(k => { const h = headW(cleo); return { pos: h.clone().add(V([0, -0.02, 1.25 - 0.4 * ease(k)])), target: h.clone().add(V([0, -0.1, 0])), fov: 40, shadow: 4 }; }) }],
  // 42 Es ist Cleo.  (tritt getarnt aus der Wand)
  [{ o: HALLM, s(k, t) { camoCleo(t, false, 'nervous'); cleo.position.z += 0.55 * ease(k); place(ich, H(1.75, 0, -3.9), Math.PI, {}, 'shocked'); ich.userData.arms.forEach(m => m.rotation.set(-0.5, 0, 0)); ich.position.z += 0.2 * k; }, c: mv(H(3.6, 1.3, -2.6), H(3.5, 1.3, -2.8), H(1.8, 1.0, -5.0), null, 52, { shadow: 6, ...shake(0.25) }) }],
  // 43 Gestreift wie die Tapete.
  [{ o: HALLM, s(k, t) { camoCleo(t, false, 'nervous'); cleo.position.z += 0.55; cleo.rotation.y = -0.25; }, c: mv(H(0.4, 1.0, -3.6), H(0.6, 1.05, -3.7), H(2.0, 1.0, -5.1), null, 46, { shadow: 5 }) }],
  // 44 Mit dem Pokal im Arm.  (Farbe kommt zurück, Pokal nach vorn)
  [{ o: HALLW, s(k, t) { place(cleo, [CL[0], 0, CL[2] + 0.55], -0.15, {}, 'nervous'); const on = k > 0.3; cleo.userData.setCamo(!on, R.camoM); if (!on) cleo.userData.setFace('smile+camo'); cleo.userData.arms.forEach((m, i) => m.rotation.set(-0.9, 0, i ? 0.55 : -0.55)); cleo.updateMatrixWorld(true); const h = headW(cleo); const fw = V([Math.sin(-0.15), 0, Math.cos(-0.15)]); R.pokal.visible = on; R.pokal.position.copy(h).addScaledVector(fw, 0.3).add(V([0, -0.95, 0])); R.pokal.rotation.y = -0.15; if (on) { R.setSparks(A(R.pokal.position.clone().add(V([0, 0.5, 0]))), t, 0.5, 80, 0.6, 0xffe080); R.setFlash(A(R.pokal.position.clone().add(V([0, 0.5, 0.2]))), 1.2 * Math.max(0, 1 - (k - 0.3) * 2)); } },
     c: mv(H(1.6, 1.2, -3.0), H(1.6, 1.15, -3.2), H(1.75, 1.0, -5.0), null, 48, { shadow: 5 }) }],
  // 45 Sie hat noch nie was gewonnen.
  [{ o: HALLW, s(k, t) { place(cleo, [CL[0], 0, CL[2] + 0.55], -0.15, {}, 'sad'); cleo.userData.arms.forEach((m, i) => m.rotation.set(-0.9, 0, i ? 0.55 : -0.55)); cleo.updateMatrixWorld(true); const h = headW(cleo); const fw = V([Math.sin(-0.15), 0, Math.cos(-0.15)]); R.pokal.visible = true; R.pokal.position.copy(h).addScaledVector(fw, 0.3).add(V([0, -0.95, 0])); R.pokal.rotation.y = -0.15; cleo.userData.head.rotation.x = 0.15; R.pokal.position.y -= 0.13; }, c: faceCam(cleo, 1.35, -0.3, 0.05, 46, { shadow: 5 }) }],
  // 46 Weil sie nie einer sieht.  (Erinnerung: alle laufen an ihr vorbei)
  [{ o: SEP, s(k, t) { place(cleo, H(-2.6, 0, -5.4), 0.4, { wave: true }, 'smile'); cleo.userData.arms[1].rotation.z = 2.5 + 0.4 * Math.sin(t * 10); kids.forEach((a, i) => walk(a, H(-5 + i * 0.9, 0, -3.0 + (i % 2) * 0.8), H(3 + i * 0.9, 0, -3.0 + (i % 2) * 0.8), k, 'smile', 8, 0.5)); }, c: mv(H(-0.4, 2.3, -1.2), H(-0.5, 2.25, -1.5), H(-2.6, 1.0, -5.3), null, 50, { shadow: 8 }) }],
  // 47 Sie wollte ihn nur einmal halten.
  [{ o: HALLW, s(k, t) { place(cleo, [CL[0], 0, CL[2] + 0.55], -0.15, {}, 'tearsmile'); cleo.userData.arms.forEach((m, i) => m.rotation.set(-0.9, 0, i ? 0.6 : -0.6)); cleo.updateMatrixWorld(true); const h = headW(cleo); const fw = V([Math.sin(-0.15), 0, Math.cos(-0.15)]); R.pokal.visible = true; R.pokal.position.copy(h).addScaledVector(fw, 0.28).add(V([0, -1.08, 0])); R.pokal.rotation.y = -0.15; place(ich, H(0.5, 0, -3.7), Math.PI - 0.9, {}, 'sad'); place(hugo, H(-0.3, 0, -3.3), Math.PI - 0.9, {}, 'smile'); },
     c: mv(H(2.9, 1.45, -2.9), H(2.8, 1.4, -3.1), H(1.5, 1.05, -4.8), null, 50, { shadow: 6 }) }],
  // 48 Direktorin Uhl lässt sie.
  [{ o: HALLW, s(k, t) { place(cleo, [CL[0], 0, CL[2] + 0.55], -0.15, {}, k > 0.4 ? 'grin' : 'nervous'); cleo.userData.arms.forEach((m, i) => m.rotation.set(-0.9, 0, i ? 0.6 : -0.6)); cleo.updateMatrixWorld(true); const h = headW(cleo); const fw = V([Math.sin(-0.15), 0, Math.cos(-0.15)]); R.pokal.visible = true; R.pokal.position.copy(h).addScaledVector(fw, 0.28).add(V([0, -1.08, 0])); R.pokal.rotation.y = -0.15;
     place(uhl, H(0.6, 0, -4.4), 1.3, {}, 'smile'); uhl.userData.arms[0].rotation.set(-1.2, 0, -0.5); uhl.userData.head.rotation.x = 0.15 * Math.sin(k * 6); }, c: mv(H(1.2, 1.7, -2.2), H(1.1, 1.7, -2.4), H(1.3, 1.4, -4.8), null, 50, { shadow: 6 }) }],
  // 49 Für das Schulfoto.
  [{ o: PHOTO, s(k, t) { photo(t); R.camera.visible = false; }, c: mv([0.4, 3.2, 15.5], [0.4, 3.0, 14.6], [0.3, 1.5, 5.6], null, 44, { shadow: 16 }) },
   { o: PHOTO, s(k, t) { photo(t); R.setFlash([0.25, 1.5, 9.2], k < 0.35 ? 3.5 * Math.sin(k / 0.35 * Math.PI) : 0); }, c: mv([0.2, 1.6, 9.6], [0.2, 1.6, 9.4], [0, 1.25, 6.0], null, 46, { shadow: 10 }) }],
  // 50 Und Hugo?
  [{ o: PHOTO, s(k, t) { photo(t); }, c: faceCam(hugo, 1.4, 0.4, 0.05, 44, { shadow: 6 }) }],
  // 51 Der ist gerade mit seinem Satz fertig:
  [{ o: PHOTO, s(k, t) { photo(t); hugo.userData.setMouthOpen(k > 0.5); }, c: faceCam(hugo, 1.05, -0.25, 0.0, 44, { shadow: 5 }) }],
  // 52 „Die Wand… hat… den Pokal.“
  [{ o: PHOTO, s(k, t) { photo(t); talk(hugo, t, true, 5); }, c: faceCam(hugo, 0.9, 0.15, 0.0, 42, { shadow: 5 }) },
   { o: PHOTO, s(k, t) { photo(t); talk(hugo, t, true, 5); F(ich, 'grim'); ich.rotation.y = 0.9 * ease(Math.min(1, k * 2)); }, c: mv([2.0, 1.5, 9.2], [2.0, 1.5, 9.0], [2.4, 1.2, 6.4], null, 46, { shadow: 8 }) }],
  // 53 Danke, Hugo.
  [{ o: PHOTO, s(k, t) { photo(t); F(ich, 'grin'); ich.rotation.y = 0.5; ich.userData.arms[1].rotation.set(-1.7, 0, 0.6); talk(ich, t, k < 0.7); }, c: dyn(k => { const h = headW(ich); return { pos: h.clone().add(V([0.35, -0.05, 1.15 - 0.1 * k])), target: h.clone().add(V([0.2, -0.1, 0])), fov: 44, shadow: 5 }; }) }],
];
// Schulfoto vor der Schule: alle in zwei Reihen, Cleo mit Pokal in der Mitte, Hugo am Rand (noch mitten im Satz)
function photo(t) { R.camera.visible = true; R.camera.position.set(0.25, 0, 9.6); R.camera.rotation.y = Math.PI;
  place(cleo, [0, 0, 6.0], 0, {}, 'grin'); armsUp(cleo, 0.75); cleo.updateMatrixWorld(true); const h = headW(cleo); R.pokal.visible = true; R.pokal.position.copy(h).add(V([0, 0.25, 0.05])); R.pokal.scale.setScalar(0.8);
  place(ich, [1.9, 0, 6.4], -0.1, {}, 'grin'); place(uhl, [0.95, 0, 5.4], -0.1, {}, 'smile'); place(elsa, [-1.8, 0, 5.6], 0.2, { wave: true }, 'grin'); place(moritz, [-0.95, 0, 5.9], 0.3, {}, 'grin');
  kids.forEach((a, i) => place(a, [-1.4 + i * 0.95, 0, 4.6], 0, {}, 'grin')); place(hugo, [2.9, 0, 6.2], -0.35, {}, 'smile'); hugo.userData.arms[1].rotation.set(-0.5, 0, 0.3); }

// ---------- Zeiten ----------
const sents = TL.sentences; if (sents.length !== PL.length) throw new Error(`Sätze ${sents.length} != Plan ${PL.length}`);
export const SHOTS = [];
PL.forEach((list, i) => { const a = i === 0 ? 0 : sents[i].start - 0.04, b = i + 1 < sents.length ? sents[i + 1].start - 0.04 : TL.duration;
  list.forEach((sh, j) => SHOTS.push({ ...sh, t0: a + (b - a) * j / list.length, t1: a + (b - a) * (j + 1) / list.length, sent: i, idx: j })); });
window.SHOTS_INFO = () => SHOTS.map(s => [s.t0, s.t1, s.sent, s.idx]);
window.renderFrame = (n) => {
  const t = n / 30; let sh = SHOTS.find(s => t >= s.t0 && t < s.t1) || SHOTS[SHOTS.length - 1];
  const k = Math.min(1, Math.max(0, (t - sh.t0) / (sh.t1 - sh.t0)));
  W.reset(); R.pud.scale.set(1, 1, 1); if (ich.userData.tail) ich.userData.tail.rotation.y = 0.15 * Math.sin(t * 3);
  sh.s?.(k, t);
  const c = sh.c(k);
  const m = E.setMode('day', sh.o || DAY);
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.ready = true;
