// Video „Meine Schule – Zauberschule“ (B3 rückwärts erzählt) – Staging + Kamera pro Einstellung, Timing aus zauber/plan/timeline.json
import * as THREE from 'three';
import { createEngine } from './engine.js';
import { build, S, KID, CLASS, CELLAR, DESKS, WIN } from './world_zauber.js';
import { pose } from './avatar.js';

const E = await createEngine();
const TL = await (await fetch('/zauber/plan/timeline.json?' + Date.now())).json();
const W = build(E); const R = W.R;
const { ich, mika, knurz, eisen, dir, kids } = R;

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


// ---------- Zauber-Helfer ----------
const C = (x, y, z) => [CLASS[0] + x, CLASS[1] + y, CLASS[2] + z];
const CE = (x, y, z) => [CELLAR[0] + x, CELLAR[1] + y, CELLAR[2] + z];
const seatP = (d, side) => C(DESKS[d][0] + side * 0.42, 0, DESKS[d][1] + 0.62);
const deskTop = (d, side, dx = 0, dz = 0) => C(DESKS[d][0] + side * 0.42 + dx, 0.8, DESKS[d][1] + dz);
const seat = (a, d, side, face, ps = { desk: true }) => sitAt(a, seatP(d, side), Math.PI, face, ps);
const ME = [4, -1], MK = [4, 1];
const KSEAT = [[1, -1], [1, 1], [3, 1], [5, -1]];
const KN = C(-1.6, 0, -4.3), EI = C(1.2, 0, -4.2), DI = C(5.6, 0, -3.4);
const tipW = (w) => { w.updateMatrixWorld(true); return wp(w.userData.tip); };
const A = v => [v.x, v.y, v.z];
// Stab in die rechte Hand, Arm zeigt nach vorn (lift = wie hoch)
function aim(a, wandObj, lift = 1.45, side = 1) { a.userData.arms[side].rotation.set(-lift, 0, 0); a.updateMatrixWorld(true); return holdIn(wandObj, a, side); }
function classAll(face = 'smile', o = {}) {
  KSEAT.forEach(([d, s], i) => seat(kids[i], d, s, o.kids || face, o.kp || { desk: true }));
  if (!o.noMe) seat(ich, ...ME, o.ich || face, o.mep || { desk: true }); if (!o.noMika) seat(mika, ...MK, o.mika || face);
  if (o.tests) [[1, -1], [1, 1], [3, 1], [5, -1], [4, -1], [4, 1]].forEach(([d, s], i) => { const t = R.tests[i]; t.visible = true; t.position.set(...deskTop(d, s, 0, -0.05)); t.rotation.set(-Math.PI / 2, 0, 0.1 * (i % 3 - 1)); });
}
function heftOn(h, d, s, full = true) { h.visible = true; h.position.set(...deskTop(d, s, 0, -0.05)); h.rotation.set(0, 0.05, 0); h.userData.set(full); }
function knurzFront(face = 'grim', ps = {}) { return place(knurz, KN, 0.75, ps, face); }
// Besen reiten: ich sitze quer auf dem Besen, Blickrichtung ry, tilt = Nase hoch
function ride(p, ry, face = 'shocked', tilt = 0, t = 0) { place(ich, p, ry, { sit: true }, face); ich.userData.legs.forEach((l, i) => { l.rotation.x = -0.6; l.rotation.z = i ? -0.18 : 0.18; }); ich.userData.arms.forEach((m, i) => m.rotation.set(-1.0 + 0.1 * Math.sin(t * 9 + i), 0, i ? 0.25 : -0.25)); ich.rotation.x = -tilt;
  const fw = V([Math.sin(ry), 0, Math.cos(ry)]); const b = R.broom; b.visible = true; b.rotation.order = 'YXZ'; b.rotation.set(Math.PI / 2 - tilt, ry, 0); b.position.copy(V(p)).add(V([0, 2 * S * KID - 0.06, 0])).addScaledVector(fw, 0.15); }
// Lehrer verpufft: bis kk sichtbar (schrumpft), dann Puff
function vanish(a, k, kk = 0.25, ps = 1.3) { if (k < kk) { a.scale.setScalar(sc(a) * (1 - 0.6 * k / kk)); } else a.visible = false; a.updateMatrixWorld(true); R.setPoof(A(headW(a).add(V([0, -0.6, 0]))), Math.max(0, (k - kk * 0.6) / (1 - kk * 0.6)), ps); }
function appear(a, k, kk = 0.4) { const e = Math.min(1, k / kk); a.scale.setScalar(sc(a) * (0.3 + 0.7 * e)); a.updateMatrixWorld(true); R.setPoof(A(headW(a).add(V([0, -0.6, 0]))), Math.min(1, 0.45 + k * 0.9), 0.45); }
const shake = (a = 1) => ({ shake: a });

// ---------- Licht (Nils 08.12.: Licht ist Regie) ----------
// Draußen sonniger Vormittag mit rosa-violettem Horizont (Märchen), Klasse warm durch Kerzen + Buntglas-Gegenlicht, Fundbüro kalt-blau mit warmer Laterne,
// „Und das Fundbüro?“ kühl und bewölkt (Stimmung kippt), Zurückzaubern mit viel Glanz.
const DAY = { skyTop: 0x2a62d8, skyHor: 0xffd4ea, fog: 0xf4def0, fogD: 0.0028, key: [0xfff0d4, 3.0, [-0.55, 0.72, 0.62]], hemi: [0xd8e4ff, 0xa89878, 0.95], fill: 0.3, rim: [0xffc8ff, 0.7], env: 0.55, clouds: true, stars: false, sat: 1.24, con: 1.1, vig: 0.2, bloom: 0.2, exp: 0.95 };
const MAGIC = { ...DAY, bloom: 0.3, exp: 0.97 };
const CLS = { ...DAY, key: [0xffe2b8, 1.5, [-0.9, 0.55, 0.15]], hemi: [0xffe8d0, 0x6a4a30, 0.7], fill: 0.18, rim: [0xb48aff, 0.55], env: 0.35, clouds: false, fogD: 0.0008, sat: 1.22, con: 1.1, vig: 0.3, bloom: 0.3, exp: 1.0 };
const CLSZAP = { ...CLS, bloom: 0.55, exp: 1.06 };
const CEL = { ...CLS, key: [0x9ab0ff, 0.8, [0.3, 0.9, 0.5]], hemi: [0x8a94d0, 0x2a2430, 0.75], fill: 0.15, rim: [0xffb060, 0.55], env: 0.25, sat: 1.15, vig: 0.38, bloom: 0.22, exp: 1.0 };
const GLOOM = { ...DAY, skyTop: 0x6a80a8, skyHor: 0xc8ccd8, fog: 0xc8ccd4, key: [0xdde4f0, 1.3, [-0.4, 0.8, 0.5]], hemi: [0xc0c8d8, 0x6a6a60, 1.0], rim: [0xcfd8ff, 0.4], sat: 1.0, vig: 0.32, bloom: 0.12, exp: 0.95 };

// Außen-Kamerapositionen
const SIGNCAM = mv([1.5, 4.5, 40], [1.2, 5.0, 34], [0, 13.5, 0], [0, 13.0, 0], 54, { shadow: 45 });
const kidsMeadow = (t, face = 'shocked', o = {}) => { [[-2.2, -4.5], [2.4, -4.8], [-3.6, -2.0], [3.8, -2.2]].forEach(([x, z], i) => place(kids[i], [x, 0, z], 0.2 * (i % 2 ? -1 : 1), {}, face)); if (!o.noMe) place(ich, [0, 0, -3.2], 0, o.mep || {}, o.ich || face); if (!o.noMika) place(mika, [1.3, 0, -1.6], -0.4, {}, o.mika || face); };

// ---------- Shot-Plan ----------
const PL = [
  // 0 Heute bin ich von der Zauberschule geflogen.
  [{ o: DAY, s(k, t) { R.sch.visible = true; const p = lerp3([WIN[0] - 0.2, WIN[1] - 1.3, WIN[2] + 0.4], [WIN[0] + 6.0, WIN[1] + 0.6, WIN[2] + 15.5], Math.pow(k, 0.7)); ride(p, 0.4, 'shocked', 0.2, t); R.setSparks([p[0] - 0.4, p[1] + 0.4, p[2] - 1.6], t, 1.2, 160, 1.6); place(dir, [WIN[0], WIN[1] - 2.33, 0.75], 0, { point: true }, 'grim'); talk(dir, t); },
     c: mv([-1.0, 9.5, 36.5], [-1.2, 9.7, 34.5], [-1.2, 11.2, 0], [-1.6, 11.0, 3], 50, { shadow: 30 }) },
   { o: DAY, s(k, t) { const p = lerp3([WIN[0] + 6.0, WIN[1] + 0.6, WIN[2] + 15.5], [WIN[0] + 7.0, WIN[1] + 1.0, WIN[2] + 18.5], k); ride(p, 0.4, 'shocked', 0.2, t); R.setSparks([p[0] - 0.4, p[1] + 0.3, p[2] - 1.4], t, 0.8, 120, 0.8); },
     c: dyn(k => { const p = lerp3([WIN[0] + 6.0, WIN[1] + 0.6, WIN[2] + 15.5], [WIN[0] + 7.0, WIN[1] + 1.0, WIN[2] + 18.5], k); return { pos: V(p).add(V([1.6, 1.2, 2.2])), target: V(p).add(V([-0.2, 0.75, 0])), fov: 48, shadow: 8 }; }) }],
  // 1 Weil ich die ganze Schule weggezaubert hab.
  [{ o: MAGIC, s(k, t) { R.sch.scale.y = Math.max(0.001, 1 - ease(Math.min(1, k * 1.15))); R.setPoof([0, 3, 4], Math.min(0.99, k * 0.9), 6); R.setFlash([0, 8, 2], 12 * Math.sin(Math.min(1, k * 1.3) * Math.PI)); }, c: mv([3, 12, 38], [3, 12.5, 36], [0, 11, -6], null, 56, { shadow: 60 }) },
   { o: DAY, s(k, t) { R.sch.visible = false; kidsMeadow(t, 'shocked', { noMe: true, noMika: true }); }, c: mv([0.5, 2.2, 6], [0.5, 2.3, 4.8], [0, 1.8, -20], null, 54, { shadow: 30 }) }],
  // 2 Mit allen Lehrern drin.
  [{ o: CLSZAP, s(k, t) { place(knurz, C(-0.85, 0, -3.5), 0.15, { reach: true }, 'shocked'); place(eisen, C(0.2, 0, -3.9), 0, { reach: true }, 'shocked'); place(dir, C(1.3, 0, -3.5), -0.15, { reach: true }, 'shocked'); R.setSparks(C(0.2, 1.6, -3.3), t, 1.6, 200, 0.8, 0xe8c8ff); R.setFlash(C(0.2, 2.6, -4.3), 1.6 + 0.4 * Math.sin(t * 20)); },
     c: mv(C(0.2, 1.9, 1.6), C(0.2, 1.95, 1.2), C(0.2, 1.6, -3.6), null, 58, { shadow: 8, ...shake(0.8) }) }],
  // 3 Und so ist es passiert.
  [{ o: DAY, s(k, t) { R.setSparks([WIN[0], WIN[1], WIN[2] + 1], t, 1.6, 120, 1); }, c: mv([-3, 6, 30], [-6.8, 8.9, 5], [-6, 9.5, 0], [-7.5, 9.2, 0], 50, { shadow: 30 }) }],
  // 4 An meiner Schule darf jeder seine Hausaufgaben wegzaubern.
  [{ o: CLS, s(k, t) { classAll('grin', { noMe: false }); [0, 1, 3].forEach(i => { const w = [R.wandMika, R.wandDir, R.wandMe][[0, 1, 3].indexOf(i)]; const a = kids[i]; aim(a, w, 1.2 + 0.2 * Math.sin(t * 8 + i)); const tp = tipW(w); R.setFlash(A(tp), 0.4 + 0.25 * Math.sin(t * 20 + i)); }); R.setSparks(C(0, 1.3, -1.2), t, 3.5, 240, 1.0); },
     c: mv(C(-5.8, 2.6, -5.2), C(-5.2, 2.5, -4.8), C(1, 0.9, 1.0), null, 52, { shadow: 10 }) },
   { o: CLS, s(k, t) { classAll('smile'); seat(kids[2], 3, 1, 'grin'); const w = aim(kids[2], R.wandMika, 1.0); const hf = R.heftMika; heftOn(hf, 3, 1, k < 0.5); const tp = tipW(w); if (k > 0.35 && k < 0.65) R.setBeam(A(tp), deskTop(3, 1, 0, -0.05)); if (k > 0.45) { R.setFlash(deskTop(3, 1, 0, -0.05), 0.9 * (1 - (k - 0.45) * 1.5)); R.setSparks(deskTop(3, 1, 0, 0), t, 0.35, 80, 0.7); } },
     c: mv(C(-2.5, 1.75, -0.4), C(-2.6, 1.7, -0.2), C(-3.18, 1.05, 1.25), null, 48, { shadow: 4 }) }],
  // 5 Ein Schwung, „Weg!“, und das Heft ist leer.
  [{ o: CLS, s(k, t) { classAll('smile', { ich: 'grin' }); heftOn(R.heftMe, ...ME, k < 0.48); const w = aim(ich, R.wandMe, 1.0 + (k < 0.4 ? 0.6 * Math.sin(k * 8) : 0)); const tp = tipW(w); if (k > 0.36 && k < 0.55) R.setBeam(A(tp), deskTop(...ME, 0, -0.05)); if (k > 0.45) { R.setFlash(deskTop(...ME, 0, -0.04), 1.1 * Math.max(0, 1 - (k - 0.45) * 2.2)); R.setSparks(deskTop(...ME, 0, 0), t, 0.3, 90, 0.6); } },
     c: mv(C(-0.2, 1.55, 0.2), C(-0.25, 1.5, 0.3), C(-0.42, 0.95, 1.2), null, 50, { shadow: 3 }) }],
  // 6 Alles Weggezauberte landet im Fundbüro im Keller.
  [{ o: CEL, s(k, t) { for (let i = 0; i < 3; i++) { const sh = [R.doneSheet, R.heftKnurz, R.testBig][i]; sh.visible = true; const y = 4.3 - ((k * 1.4 + i * 0.33) % 1) * 2.0; sh.position.set(...CE(-0.8 + i * 0.8, y, 0.4 + (i - 1) * 0.5)); sh.rotation.set(t * 3 + i, t * 2, i); } R.setSparks(CE(0, 3.6, 0), t, 1.4, 140, 0.9); },
     c: mv(CE(2.4, 1.4, 6.0), CE(2.0, 1.5, 5.4), CE(0, 2.4, 0), null, 54, { shadow: 10 }) },
   { o: CEL, s(k, t) { R.setSparks(CE(0, 3.2, -0.5), t, 2.4, 100, 0.7); }, c: mv(CE(0.4, 2.2, 5.6), CE(0.2, 2.4, 4.8), CE(0, 2.6, -6), null, 52, { shadow: 10 }) }],
  // 7 Ich bin der Beste darin.
  [{ o: CLS, s(k, t) { classAll('smile', { ich: 'grin' }); const w = aim(ich, R.wandMe, 1.9); ich.userData.arms[1].rotation.z = 0.3 * Math.sin(t * 10); ich.userData.torso.rotation.x = -0.08; R.setFlash(A(tipW(w)), 0.5); R.setSparks(A(tipW(w)), t, 0.5, 90, 0.35); },
     c: faceCam(ich, 1.55, 0.35, 0.05, 46, { shadow: 4 }) }],
  // 8 Mein Zauberstab ist mit Klebeband geflickt, aber er trifft.
  [{ o: CLS, s(k, t) { classAll('smile', { ich: 'grin' }); aim(ich, R.wandMe, 0.9); ich.userData.arms[1].rotation.y = 0.0; },
     c: dyn(k => { const tp = tipW(R.wandMe); const mid = tp.clone().lerp(wp(R.wandMe), 0.5); return { pos: mid.clone().add(V([-0.35 + 0.05 * k, 0.12, -0.32])), target: mid, fov: 40, shadow: 3 }; }) },
   { o: CLS, s(k, t) { classAll('smile', { ich: 'grin' }); heftOn(R.heftKnurz, 5, -1, k < 0.45); const w = aim(ich, R.wandMe, 1.3); ich.rotation.y = Math.PI + 0.6; const tp = tipW(w); if (k > 0.3 && k < 0.5) R.setBeam(A(tp), deskTop(5, -1, 0, -0.05)); if (k > 0.42) { R.setFlash(deskTop(5, -1, 0, -0.05), 1.0 * Math.max(0, 1 - (k - 0.42) * 2)); armsUp(kids[3], 1); kids[3].userData.setFace('grin'); kids[3].userData.setMouthOpen(true); } },
     c: mv(C(4.8, 1.8, -1.2), C(4.6, 1.75, -1.0), C(2.2, 1.0, 1.4), null, 54, { shadow: 6 }) }],
  // 9 Meistens.
  [{ o: CLS, s(k, t) { classAll('smile', { ich: 'nervous' }); seat(kids[1], 1, 1, 'shocked'); kids[1].userData.hat.visible = false; R.setPoof(A(headW(kids[1]).add(V([0, 0.3, 0]))), 0.35 + k * 0.6, 0.6); kids[1].userData.hat.visible = true; kids[1].userData.hat.scale.setScalar(0.001); },
     c: faceCam(kids[1], 1.35, -0.2, 0.15, 48, { shadow: 4 }) }],
  // 10 Mein bester Freund Mika macht seine Hausaufgaben noch selbst.
  [{ o: CLS, s(k, t) { classAll('smile'); heftOn(R.heftMika, ...MK, true); mika.userData.arms[1].rotation.set(-1.25, 0.2, -0.3 + 0.08 * Math.sin(t * 14)); R.redPen.visible = true; R.redPen.material.color.set(0x1a2a6a); holdIn(R.redPen, mika, 1, 0.3); mika.userData.head.rotation.x = 0.25; },
     c: mv(C(1.5, 1.55, -0.3), C(1.35, 1.5, -0.1), C(0.42, 0.85, 1.05), null, 46, { shadow: 4 }) },
   { o: CLS, s(k, t) { classAll('smile'); heftOn(R.heftMika, ...MK, true); mika.userData.arms[1].rotation.set(-1.25, 0.2, -0.3 + 0.08 * Math.sin(t * 14)); holdIn(R.redPen, mika, 1, 0.3); R.redPen.material.color.set(0x1a2a6a); mika.userData.head.rotation.x = 0.18; },
     c: faceCam(mika, 1.25, -0.3, -0.05, 44, { shadow: 4 }) }],
  // 11 Ich lach ihn jeden Tag aus.
  [{ o: CLS, s(k, t) { classAll('smile'); laugh(ich, t, 1); ich.userData.arms[1].rotation.set(-1.4, 0, 0.9); ich.userData.head.rotation.y = -0.45; heftOn(R.heftMika, ...MK, true); mika.userData.setFace('sad'); },
     c: mv(C(-0.1, 1.6, -0.7), C(-0.05, 1.55, -0.5), C(0.0, 1.25, 1.6), null, 50, { shadow: 5 }) }],
  // 12 Er sagt nur:
  [{ o: CLS, s(k, t) { classAll('smile', { ich: 'grin' }); mika.userData.head.rotation.y = 0.5; },
     c: faceCam(mika, 1.3, 0.55, 0.0, 44, { shadow: 4 }) }],
  // 13 „Wer selbst lernt, kann irgendwann zurückzaubern.“
  [{ o: CLS, s(k, t) { classAll('smile'); mika.userData.head.rotation.y = 0.45; talk(mika, t); },
     c: faceCam(mika, 1.05, 0.45, 0.0, 42, { shadow: 4 }) },
   { o: CLS, s(k, t) { classAll('smile'); const w = aim(mika, R.wandMika, 2.2); talk(mika, t); R.setSparks(A(tipW(w)), t, 0.45, 120, 0.7, 0x9af0ff); R.setFlash(A(tipW(w)), 0.7); },
     c: mv(C(1.4, 1.1, -0.6), C(1.3, 1.0, -0.4), C(0.42, 1.55, 1.6), null, 52, { shadow: 5 }) }],
  // 14 Ja, ja.
  [{ o: CLS, s(k, t) { classAll('smile', { ich: 'grim' }); ich.userData.head.rotation.set(-0.15, -0.3, 0.12); ich.userData.arms[0].rotation.set(-0.9, 0, 0.6); talk(ich, t); },
     c: faceCam(ich, 1.15, -0.25, 0.0, 44, { shadow: 4 }) }],
  // 15 Montag.
  [{ o: DAY, s(k, t) { }, c: mv([-10, 3, 34], [-8, 3.6, 31], [0, 16, -6], [0, 17, -6], 56, { shadow: 50 }) }],
  // 16 Mathearbeit bei Herrn Knurz.
  [{ o: CLS, s(k, t) { classAll('nervous', { tests: true }); knurzFront('grim'); R.stacks[0].visible = true; R.stacks[0].position.set(...C(-4.6, 0.9, -4.4)); knurz.userData.arms[0].rotation.set(-0.9, 0, 0.2); talk(knurz, t); },
     c: mv(C(0.9, 1.75, -2.5), C(0.7, 1.75, -2.6), C(-1.6, 1.6, -4.4), null, 50, { shadow: 8 }) }],
  // 17 Ich zieh den Stab.
  [{ o: CLS, s(k, t) { classAll('nervous', { tests: true, ich: 'grin' }); aim(ich, R.wandMe, 0.6 + 1.0 * ease(k)); },
     c: faceCam(ich, 1.3, 0.4, -0.1, 46, { shadow: 4 }) }],
  // 18 „Weg!“
  [{ o: CLSZAP, s(k, t) { classAll('shocked', { tests: true, ich: 'grin' }); knurzFront('grim'); const w = aim(ich, R.wandMe, 1.55); ich.userData.setMouthOpen(true); R.setBeam(A(tipW(w)), deskTop(...ME, 0, -0.05), 1.3); R.setFlash(A(tipW(w)), 0.45); R.setFlash(deskTop(...ME, 0, -0.05), 0.4, R.flash2); },
     c: mv(C(-1.3, 1.35, -0.5), C(-1.25, 1.35, -0.4), C(-0.42, 1.15, 1.4), null, 50, { shadow: 6, ...shake(0.5) }) }],
  // 19 Die Arbeit liegt noch da.
  [{ o: CLS, s(k, t) { classAll('shocked', { tests: true, ich: 'shocked' }); R.setSparks(deskTop(...ME, 0, 0), t, 0.25, 40, 0.5); },
     c: mv(C(-0.42, 1.45, 1.35), C(-0.42, 1.38, 1.25), deskTop(...ME, 0, -0.05), null, 44, { shadow: 3 }) }],
  // 20 Herr Knurz ist weg!
  [{ o: CLSZAP, s(k, t) { classAll('shocked', { tests: true }); place(knurz, KN, 0.15, { reach: true }, 'shocked'); vanish(knurz, k, 0.18, 0.3); },
     c: mv(C(-0.6, 1.6, -1.2), C(-0.7, 1.62, -1.5), C(-1.6, 1.4, -4.3), null, 50, { shadow: 6 }) }],
  // 21 Die Klasse jubelt.
  [{ o: CLS, s(k, t) { classAll('grin', { tests: true }); [...kids, ich, mika].forEach((a, i) => { if (a === mika) return; armsUp(a, 0.85 + 0.15 * Math.sin(t * 9 + i)); a.userData.setMouthOpen(Math.sin(t * 16 + i) > 0); }); mika.userData.setFace('nervous'); },
     c: mv(C(1.5, 2.2, -4.6), C(1.2, 2.1, -4.2), C(-0.5, 1.0, 1.8), null, 54, { shadow: 8 }) }],
  // 22 Dann kommt die Vertretung, Frau Eisenberg.
  [{ o: CLS, s(k, t) { classAll('shocked', { tests: true }); walk(eisen, C(6.9, 0, -3.6), C(4.4, 0, -4.0), k, 'grim', 6, 0.4); R.doorG.rotation.y = -1.2; },
     c: mv(C(1.4, 1.9, -1.4), C(1.6, 1.85, -1.6), C(5.6, 1.6, -3.7), C(4.6, 1.6, -3.9), 44, { shadow: 6 }) },
   { o: CLS, s(k, t) { classAll('shocked', { tests: true }); place(eisen, EI, 0.05, {}, 'grim'); },
     c: faceCam(eisen, 1.5, 0.3, -0.1, 44, { shadow: 4 }) }],
  // 23 „Jetzt schreibt ihr zwei Arbeiten.“
  [{ o: CLS, s(k, t) { classAll('shocked', { tests: true }); place(eisen, EI, 0.05, {}, 'grim'); talk(eisen, t); eisen.userData.arms.forEach((m, i) => m.rotation.set(-1.45, 0, i ? 0.35 : -0.35)); const h0 = hand(eisen, 0), h1 = hand(eisen, 1); R.stacks[0].visible = true; R.stacks[0].position.copy(h0.p).add(V([0, 0.02, 0])); R.stacks[1].visible = true; R.stacks[1].position.copy(h1.p).add(V([0, 0.02, 0])); R.stacks[0].rotation.y = 0.1; R.stacks[1].rotation.y = -0.1; },
     c: mv(C(1.1, 1.75, -2.2), C(1.1, 1.75, -2.4), C(1.2, 1.5, -4.2), null, 50, { shadow: 5 }) }],
  // 24 Ich ziel noch mal.
  [{ o: CLS, s(k, t) { classAll('shocked', { tests: true, ich: 'grim' }); place(eisen, EI, 0.05, {}, 'grim'); const w = aim(ich, R.wandMe, 1.5); ich.rotation.y = Math.PI - 0.12; R.setFlash(A(tipW(w)), 0.35 + 0.1 * Math.sin(t * 30)); },
     c: faceCam(ich, 1.25, -0.4, 0.05, 46, { shadow: 5 }) }],
  // 25 Der Stab knackt.
  [{ o: CLS, s(k, t) { classAll('shocked', { tests: true, ich: 'shocked' }); ich.userData.arms[1].rotation.set(-1.35, 0, 0.35); ich.updateMatrixWorld(true); holdIn(R.wandBroken, ich, 1); R.wandBroken.scale.setScalar(1.4); R.wandBroken.children[2].rotation.x = 0.4 + 0.9 * Math.min(1, k * 3); R.setFlash(A(wp(R.wandBroken).add(V([0, -0.05, 0.12]))), 0.3 * (1 - k)); },
     c: dyn(k => { const h = headW(ich); const p = wp(R.wandBroken); return { pos: h.clone().add(V([-0.35, 0.0, -2.2])), target: h.clone().lerp(p, 0.8), fov: 46, shadow: 4 }; }) }],
  // 26 Frau Eisenberg:
  [{ o: CLSZAP, s(k, t) { classAll('shocked', { tests: true }); place(eisen, EI, 0.05, {}, k < 0.5 ? 'grim' : 'shocked'); eisen.userData.arms.forEach((m, i) => m.rotation.set(-1.45, 0, i ? 0.35 : -0.35)); const h0 = hand(eisen, 0), h1 = hand(eisen, 1); R.stacks[0].visible = true; R.stacks[0].position.copy(h0.p); R.stacks[1].visible = true; R.stacks[1].position.copy(h1.p); if (k > 0.35) { R.setBeam(C(-0.1, 1.2, 1.0), A(headW(eisen).add(V([0, -0.5, 0]))), 1.4); R.setFlash(A(headW(eisen).add(V([0, -0.4, 0.3]))), 0.8); } },
     c: faceCam(eisen, 1.8, -0.2, -0.15, 46, { shadow: 5 }) }],
  // 27 weg.
  [{ o: CLSZAP, s(k, t) { classAll('shocked', { tests: true }); place(eisen, EI, 0.05, {}, 'shocked'); vanish(eisen, k, 0.12, 0.3); for (let i = 0; i < 2; i++) { const s = R.stacks[i]; s.visible = true; s.position.set(...C(0.8 + i * 0.8, 1.3 - k * 0.5, -3.8)); s.rotation.set(k * 2, i, k); } },
     c: mv(C(1.2, 1.7, -1.6), C(1.2, 1.7, -1.7), C(1.2, 1.5, -4.2), null, 50, { shadow: 5, ...shake(0.6) }) }],
  // 28 Dann stürmt der Direktor rein.
  [{ o: CLS, s(k, t) { classAll('shocked', { tests: true }); R.doorG.rotation.y = -1.6; walk(dir, C(7.6, 0, -3.6), C(4.6, 0, -3.4), Math.min(1, k * 1.3), 'grim', 8, 0.6); R.setSparks(C(6.6, 1.8, -3.5), t, 1.0, 60, 0.8, 0xffd23f); },
     c: mv(C(1.6, 1.5, 0.3), C(1.9, 1.45, 0.0), C(5.8, 2.0, -3.4), C(4.8, 2.0, -3.4), 48, { shadow: 6, ...shake(0.3) }) }],
  // 29 „Wer zaubert hier Lehrer weg?“
  [{ o: CLS, s(k, t) { classAll('shocked', { tests: true }); place(dir, C(4.4, 0, -3.3), -0.35, {}, 'grim'); talk(dir, t); dir.userData.arms[0].rotation.set(-2.4, 0, -0.3); },
     c: dyn(k => { const h = headW(dir); return { pos: h.clone().add(V([-0.6 - 0.05 * k, -0.05, 1.6 - 0.1 * k])), target: h.clone().add(V([0, -0.2, 0])), fov: 46, shadow: 5 }; }) }],
  // 30 Alle zeigen auf mich.
  [{ o: CLS, s(k, t) { classAll('grim', { tests: true, ich: 'shocked' }); place(dir, C(4.4, 0, -3.3), -0.6, { point: true }, 'grim'); [0, 1, 2, 3].forEach(i => { const a = kids[i]; const p = a.position; a.rotation.y = Math.atan2(ich.position.x - p.x, ich.position.z - p.z); a.userData.arms[1].rotation.set(-1.5, 0, 0); }); mika.rotation.y = -Math.PI / 2; },
     c: mv(C(-2.3, 1.85, -3.1), C(-2.2, 1.8, -2.9), C(-0.6, 1.2, 1.6), null, 50, { shadow: 7 }) }],
  // 31 Ich krieg Panik und schrei:
  [{ o: CLS, s(k, t) { classAll('grim', { tests: true, ich: 'shocked' }); ich.userData.arms.forEach((m, i) => m.rotation.set(-2.6, 0, i ? -0.5 : 0.5)); talk(ich, t, k > 0.5); },
     c: faceCam(ich, 0.95, 0.1, 0.0, 46, { shadow: 4, ...shake(0.5) }) }],
  // 32 „Alles weg!“
  [{ o: CLSZAP, s(k, t) { classAll('shocked', { tests: true, ich: 'shocked' }); place(ich, seatP(...ME), Math.PI, {}, 'shocked'); const w = aim(ich, R.wandMe, 2.7); ich.userData.setMouthOpen(true); R.setFlash(A(tipW(w)), 3 + 6 * k); R.setSparks(A(tipW(w)), t, 1.5 + k * 2, 240, 1.4); },
     c: mv(C(-0.4, 1.0, -0.6), C(-0.4, 0.95, -0.8), C(-0.42, 1.7, 1.6), null, 56, { shadow: 6, ...shake(1.2) }) }],
  // 33 Zack.
  [{ o: MAGIC, s(k, t) { R.sch.scale.y = Math.max(0.001, 1 - ease(Math.min(1, k * 1.2))); R.setPoof([0, 3, 4], Math.min(0.99, 0.2 + k * 0.8), 7); R.setFlash([0, 10, 4], 40 * (1 - k)); }, c: mv([-3, 9, 37], [-3, 9.3, 36], [0, 10, -6], null, 56, { shadow: 60, ...shake(0.8) }) }],
  // 34 Keine Schule mehr.
  [{ o: DAY, s(k, t) { R.sch.visible = false; kidsMeadow(t, 'shocked'); }, c: mv([-6, 9, 24], [-5, 10, 22], [0, 0, -10], null, 56, { shadow: 40 }) }],
  // 35 Nur noch Wiese.
  [{ o: DAY, s(k, t) { R.sch.visible = false; kidsMeadow(t, 'shocked'); }, c: mv([2.5, 0.35, 3.5], [1.8, 0.4, 3.2], [0, 1.0, -6], null, 52, { shadow: 15 }) }],
  // 36 Und das Fundbüro?
  [{ o: GLOOM, s(k, t) { R.sch.visible = false; kidsMeadow(t, 'shocked', { ich: 'sad' }); ich.userData.head.rotation.x = 0.2 * k; },
     c: faceCam(ich, 1.2, 0.25, 0.05, 44, { shadow: 6 }) }],
  // 37 Das war in der Schule.
  [{ o: GLOOM, s(k, t) { R.sch.visible = false; kidsMeadow(t, 'sad'); const sh = R.doneSheet; sh.visible = true; sh.position.set(-0.8 + k * 1.6, 0.4 + 0.3 * Math.sin(k * 6), -1.0); sh.rotation.set(-1.2 + k, k * 2, 0.4); }, c: mv([0, 1.8, 2.5], [0, 2.4, 2.2], [0, 0, -2.5], [0, 0.2, -3.0], 50, { shadow: 8 }) }],
  // 38 Alle starren mich an.
  [{ o: GLOOM, s(k, t) { R.sch.visible = false; kidsMeadow(t, 'grim'); [[-1.0, -5.0], [1.0, -5.2], [-1.9, -4.3], [1.9, -4.4]].forEach(([x, z], i) => kids[i].position.set(x, 0, z)); [0, 1, 2, 3].forEach(i => { const p = kids[i].position; kids[i].rotation.y = Math.atan2(ich.position.x - p.x, ich.position.z - p.z); }); ich.userData.setFace('nervous'); mika.rotation.y = 0.4; },
     c: mv([-1.2, 2.2, 0.4], [-1.1, 2.15, 0.1], [0, 1.0, -4.5], null, 56, { shadow: 8 }) }],
  // 39 Nur Mika nicht.
  [{ o: GLOOM, s(k, t) { R.sch.visible = false; kidsMeadow(t, 'grim', { mika: 'smile' }); mika.rotation.y = 0.1; mika.userData.head.rotation.x = 0.25; aim(mika, R.wandMika, 0.7); },
     c: faceCam(mika, 1.3, -0.3, 0.05, 44, { shadow: 5 }) }],
  // 40 Er hebt seinen Stab.
  [{ o: DAY, s(k, t) { R.sch.visible = false; kidsMeadow(t, 'shocked', { mika: 'smile' }); mika.rotation.y = 0.1; const w = aim(mika, R.wandMika, 0.8 + 2.0 * ease(k)); R.setFlash(A(tipW(w)), 0.4 + k * 1.2); R.setSparks(A(tipW(w)), t, 0.4 + k * 0.6, 120, 0.8, 0x9af0ff); },
     c: mv([1.0, 0.5, 0.2], [1.0, 0.45, 0.0], [1.3, 2.6, -1.6], null, 54, { shadow: 6 }) }],
  // 41 Und zaubert alles zurück.
  [{ o: MAGIC, s(k, t) { kidsMeadow(t, 'shocked', { mika: 'grin' }); mika.rotation.y = 0.0; const w = aim(mika, R.wandMika, 2.9); R.sch.visible = k > 0.3; R.sch.scale.y = Math.max(0.001, ease(Math.min(1, (k - 0.3) / 0.7))); R.setBeam(A(tipW(w)), [1.4, 40, -12], 6); R.setFlash(A(tipW(w)), 2.5); R.setSparks([0, 8, -8], t, 16, 240, 6, 0x9af0ff); },
     c: mv([3, 1.0, 16], [3, 1.6, 14], [0, 7, -8], [0, 9, -8], 58, { shadow: 50 }) }],
  // 42 Die Schule.
  [{ o: MAGIC, s(k, t) { R.setSparks([0, 14, -4], t, 18, 240, 8, 0xfff0a0); }, c: SIGNCAM }],
  // 43 Den Direktor.
  [{ o: MAGIC, s(k, t) { place(dir, [-2.5, 0, 23], 0.4, {}, 'shocked'); appear(dir, k, 0.3); dir.rotation.z = 0.15 * Math.sin(t * 8) * (1 - k); },
     c: mv([0.6, 2.4, 30], [0.4, 2.35, 29.3], [-2.5, 2.1, 23], null, 48, { shadow: 8 }) }],
  // 44 Die Lehrer.
  [{ o: MAGIC, s(k, t) { place(eisen, [3.0, 0, 22], -0.3, {}, 'shocked'); appear(eisen, k, 0.3); R.stacks[0].visible = true; R.stacks[0].position.set(3.6, 0.02, 22.6); R.stacks[0].rotation.set(0, 0.6, 0); },
     c: mv([1.0, 2.2, 28.5], [1.2, 2.15, 27.8], [3.0, 2.0, 22], null, 48, { shadow: 8 }) }],
  // 45 Herr Knurz war übrigens bester Laune.
  [{ o: CEL, s(k, t) { sitAt(knurz, CE(0, 2.05, -0.5), 0.2, 'grin', { desk: true }, 0.2); knurz.userData.head.rotation.x = 0.1; R.setSparks(CE(0, 3.0, -0.5), t, 1.8, 60, 0.5); },
     c: mv(CE(0.8, 2.2, 4.2), CE(0.6, 2.3, 3.6), CE(0, 2.8, -0.5), null, 50, { shadow: 8 }) }],
  // 46 Er saß drei Stunden im Fundbüro, auf einem Berg aus Hausaufgaben.
  [{ o: CEL, s(k, t) { sitAt(knurz, CE(0, 2.05, -0.5), 0.2, 'grin', { desk: true }, 0.2); },
     c: mv(CE(-3.0, 1.0, 5.8), CE(-2.2, 1.3, 5.6), CE(0, 1.7, -0.5), null, 56, { shadow: 12 }) },
   { o: CEL, s(k, t) { sitAt(knurz, CE(0, 2.05, -0.5), 0.2, 'grin', { desk: true }, 0.2); knurz.updateMatrixWorld(true); const h = hand(knurz, 1); R.redPen.visible = true; R.redPen.material.color.set(0xe8222a); R.redPen.position.copy(h.p); R.redPen.rotation.set(0.6, 0, 0.3 + 0.2 * Math.sin(t * 18)); const d = R.doneSheet; d.visible = true; const h0 = hand(knurz, 0); d.position.copy(h0.p).add(V([0.15, 0.03, 0.1])); d.rotation.set(-1.2, 0.2, 0); talk(knurz, t, Math.sin(t * 3) > 0); },
     c: faceCam(knurz, 1.4, 0.35, -0.15, 46, { shadow: 5 }) }],
  // 47 Und hat alle korrigiert.
  [{ o: CEL, s(k, t) { sitAt(knurz, CE(0, 2.05, -0.5), 0.2, 'grin', { desk: true }, 0.2); R.stacks[0].visible = true; R.stacks[0].position.set(...CE(4.2, 0.02, 3.2)); R.stacks[1].visible = true; R.stacks[1].position.set(...CE(4.7, 0.02, 2.9)); const d = R.doneSheet; d.visible = true; d.position.set(...CE(4.2, 0.21, 3.2)); d.rotation.set(-Math.PI / 2, 0, 0.2); },
     c: mv(CE(4.7, 0.95, 4.3), CE(4.6, 0.9, 4.15), CE(4.4, 0.15, 3.1), null, 46, { shadow: 3 }) }],
  // 48 Meine waren leer.
  [{ o: CEL, s(k, t) { sitAt(knurz, CE(0, 2.05, -0.5), 0.2, k < 0.4 ? 'grin' : 'grim', {}, 0.2); knurz.userData.arms.forEach((m, i) => m.rotation.set(-1.3, 0, i ? 0.35 : -0.35)); knurz.updateMatrixWorld(true); const h = headW(knurz); const fw = V([Math.sin(0.2), 0, Math.cos(0.2)]); const hf = R.heftMe; hf.visible = true; hf.userData.set(false); hf.position.copy(h).addScaledVector(fw, 0.5).add(V([0, -0.55, 0])); hf.rotation.set(Math.PI / 2 - 0.25, 0, 0); hf.rotation.order = 'YXZ'; hf.rotation.y = 0.2; },
     c: dyn(k => { const h = headW(knurz); return { pos: h.clone().add(V([0.55, -0.35, 1.7 - 0.15 * k])), target: h.clone().add(V([0.1, -0.4, 0])), fov: 44, shadow: 5 }; }) }],
  // 49 Deshalb bin ich heute geflogen.
  [{ o: CLSZAP, s(k, t) { classAll('grin', { tests: true, noMe: true }); place(dir, C(-1.2, 0, -3.6), 0.1, {}, 'grim'); const w = aim(dir, R.wandDir, 1.4); const p = lerp3(C(-0.42, 0.25, 1.62), C(-0.42, 1.0, 1.62), ease(k)); ride(p, Math.PI, 'shocked', 0.1, t); R.setBeam(A(tipW(w)), [p[0], p[1] + 1.0, p[2]], 1.2); R.setSparks([p[0], p[1] + 0.6, p[2]], t, 0.8, 140, 0.8); },
     c: mv(C(1.4, 1.6, -1.3), C(1.3, 1.65, -1.5), C(-0.6, 1.3, 1.0), null, 52, { shadow: 7 }) }],
  // 50 Auf einem Besen.
  [{ o: CLS, s(k, t) { classAll('grin', { tests: true, noMe: true }); const p = lerp3(C(-0.42, 1.0, 1.62), C(-3.5, 1.7, 1.2), ease(k)); ride(p, -Math.PI / 2 + 0.3, 'shocked', 0.1, t); R.setSparks([p[0], p[1] + 0.5, p[2]], t, 0.6, 100, 0.6); },
     c: dyn(k => { const p = lerp3(C(-0.42, 1.0, 1.62), C(-3.5, 1.7, 1.2), ease(k)); return { pos: V(p).add(V([-2.2, 0.9, -0.6])), target: V(p).add(V([0, 0.7, 0])), fov: 50, shadow: 5 }; }) }],
  // 51 Durchs Fenster.
  [{ o: DAY, s(k, t) { const p = lerp3([WIN[0] - 0.1, WIN[1] - 1.25, WIN[2] + 0.2], [WIN[0] + 2.0, WIN[1] + 0.2, WIN[2] + 7], k); ride(p, 0.3, 'shocked', 0.25, t); R.setSparks([p[0] - 0.3, p[1] + 0.4, p[2] - 1.2], t, 1.0, 150, 1.0); place(mika, [WIN[0] + 0.2, WIN[1] - 2.33, 0.8], 0, { wave: true }, 'grin'); mika.userData.arms[1].rotation.z = 2.5 + 0.4 * Math.sin(t * 12); },
     c: mv([-4.5, 6.8, 13], [-4.2, 7.0, 12.2], [-6.6, 9.0, 1.5], [-6.2, 9.2, 2.5], 52, { shadow: 12 }) }],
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
  W.reset(); R.doorG.rotation.y = 0; R.kids.forEach(a => a.userData.hat.scale.setScalar(1)); R.books.rotation.y = t * 0.25; R.books.position.y = 28 + 0.3 * Math.sin(t * 1.3);
  R.orb.position.y = 4.4 + 0.15 * Math.sin(t * 2);
  sh.s?.(k, t);
  const c = sh.c(k);
  const m = E.setMode('day', sh.o || DAY);
  if (c.shake) { const a = c.shake; c.target = c.target.clone().add(new THREE.Vector3(Math.sin(t * 83) * 0.05 * a, Math.sin(t * 71) * 0.05 * a, 0)); }
  E.render(c, m); return [sh.sent, sh.idx];
};
window.R = R; window.ready = true;
