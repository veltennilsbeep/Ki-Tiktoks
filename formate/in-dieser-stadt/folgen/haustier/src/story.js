// Staging Haustier: alle Zeiten aus plan/timeline.json (Satz-/Wortzeiten der echten Stimme)
import * as THREE from 'three';
import { S, E, W, WE, DUR } from './timeline.js';
import { pose, createAvatar } from './avatar.js';
import { createDog, createHamster, createCat, createFish, createBudgie, createRabbit, animalPose } from './animals.js';
import { CAST, PETS, extraSpec } from './cast.js';
import { V, PLAZA_Y, STALL, ARCH, SCHOOLYARD, YARD_Y, KY, GHOST, LOS, TRUCK, CANDY, WURST, GATE, HOME } from './world.js';
import { smooth, clamp01, ease, rng } from './assets.js';

export const C = {};
const Y = PLAZA_Y, SKIN = 0.36;
const H = (x, y, z) => V(HOME.x + x, y, HOME.z + z);
// Orte (Weltkoordinaten), von shots.js mitbenutzt
export const P = {
  dMan: V(3.55, Y, 4.75), kid: V(2.55, Y, 5.9), fount: V(6, Y, 3),
  catBench: V(-13.0, Y + 0.46, 8.5), bagDog0: V(-6, Y, -2), bagDog1: V(-1, Y, 7),
  haendler: V(-20.75, Y, -4.65), kunde: V(-18.35, Y, -3.65),
  braut: V(-0.55, Y + 0.04, ARCH.z + 0.3), braeut: V(0.55, Y + 0.04, ARCH.z + 0.3),
  sofaLeo: H(-2.15, 0, 1.85), sofaBello: H(-1.05, 0, 1.85), carpetDog: H(-1.3, 0.03, 0.2), milaSit: H(-0.55, 0.03, 0.55), door: H(5.2, 0, 1.6),
  yard: V(2, YARD_Y, 31.6), bikeSpot: V(-3.5, Y, 10.5),
  leoGhost: V(-63.6, KY, -5.4), cartIn: V(-64.4, KY + 0.35, -8.2), cashier: V(-61.4, KY + 0.35, -7.1), tie: V(-63.25, 0.085, -5.75),
  parentsA: V(-69.5, KY, 1.4), pile: V(LOS.x - 1.3, KY, LOS.z - 1.6), losmann: V(-76.4, KY, 6.0), truckBed: V(TRUCK.x + 1.2, 1.1, TRUCK.z),
  dogStart: V(-63.4, KY, -4.9), dogMid: V(-67.5, KY, -0.6), dogNear: V(LOS.x - 0.2, KY, LOS.z - 3.1),
};
export function computeCues() {
  Object.assign(C, {
    s0: S(0), haustier: W(0, 'Haustier') - 0.05, tearMan: S(1) - 0.04, puffMan: W(1, 'reicht') - 0.05, pet: S(2) + 0.25, puffBack: W(2, 'Lächeln') - 0.05,
    stall: S(3) - 0.04, flap: W(3, 'unterm') - 0.15,
    wed: S(4) - 0.04, puffBride: W(4, 'Hochzeit') + 0.1, ja: W(4, 'Ja') - 0.1,
    room: S(5) - 0.04, tvTear: W(7, 'Hundewelpen') - 0.05, puffLeo: S(8) - 0.02, bello: W(9, 'zwei') - 0.1,
    yard: S(10) - 0.04, mila: S(11) - 0.04, bike: S(14) - 0.04, fall: W(14, 'noch') - 0.05, up: W(14, 'geweint') - 0.05, wag: S(15) - 0.04, laugh: W(15, 'lacht'),
    kirmes: S(16) - 0.04, cart: S(17) - 0.04, allein: S(18) - 0.04, inside: S(18) + 1.0, leer: S(19) - 0.04, out: W(19, 'Wagen') - 0.2,
    search: S(20) - 0.04, tie: S(21) - 0.04, paws: S(22) - 0.04, clock: S(23) - 0.04, closeB: W(23, 'zieht'),
    weinen: S(24) - 0.04, tear2: W(24, 'weinen') - 0.25, puffDog: W(25, 'leicht') - 0.1,
    smell: S(26) - 0.04, candy: S(27) - 0.04, wurst: S(28) - 0.04, milaScent: W(29, 'Mila') - 0.25,
    nase: S(30) - 0.04, teddy: S(31) - 0.04, push: W(31, 'zitterte') - 0.35, flog: S(32) - 0.04, raus: S(33) - 0.04, wedel: S(34) - 0.04,
    lach: S(35) - 0.04, auch: S(36) - 0.04, puff2: S(37) - 0.02, wir: S(38) - 0.04, eltern: S(39) - 0.04, puffEl: W(39, 'geweint') - 0.05,
    end: S(40) - 0.04, wink: Math.min(E(41) + 0.15, DUR() - 0.75),
  });
}

// ---------- Helfer ----------
const dirTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const ping = (u) => { const f = u - Math.floor(u); return Math.floor(u) % 2 ? 1 - f : f; };
function place(o, p, ry) { o.position.copy(p); o.rotation.set(0, ry, 0); o.visible = true; return o; }
function reset(av) { const u = av.userData; u.torso.position.set(0, 0, 0); u.torso.rotation.set(0, 0, 0); u.head.rotation.set(0, 0, 0); av.rotation.set(0, 0, 0); u.setMouthOpen(false); pose(av, {}); u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.arms.forEach(a => a.rotation.set(0, 0, 0)); u.setFace(u.baseFace); }
function resetA(a) { a.rotation.set(0, 0, 0); a.scale.setScalar(a.userData.s0 || 1); animalPose(a, {}, 0); a.userData.setFace('normal'); if (a.userData.body) a.userData.body.position.x = 0; }
function walkTo(av, a, b, t, t0, t1, amp = 0.55, speed = 7) { const k = clamp01((t - t0) / (t1 - t0)); av.position.lerpVectors(a, b, k); av.rotation.y = dirTo(a, b); av.visible = true; pose(av, { walk: k < 1 && k > 0 ? t * speed : null, amp }); return k; }
function walkAnimal(an, a, b, t, t0, t1, wag = 0.6, speed = 13) { const k = clamp01((t - t0) / (t1 - t0)); an.position.lerpVectors(a, b, k); an.rotation.y = dirTo(a, b); an.visible = true; animalPose(an, { walk: k < 1 && k > 0 ? t * speed : null, amp: 0.7, wag }, t); return k; }
const handPt = (av, side = 1) => { av.updateMatrixWorld(true); return av.userData.arms[side].localToWorld(V(0, -1.9 * SKIN, 0.12)); };
const headPt = (av, x, y, z) => { av.updateMatrixWorld(true); return av.userData.head.localToWorld(V(x * SKIN, y * SKIN, z * SKIN)); };
function sitOn(av, seat, ry) { place(av, V(seat.x, seat.y - 2 * SKIN * av.scale.x + 0.17 * av.scale.x, seat.z), ry); av.userData.legs.forEach(l => l.rotation.x = -1.57); }
function sitFloor(av, p, ry) { place(av, V(p.x, p.y - 2 * SKIN * av.scale.x + 0.17 * av.scale.x, p.z), ry); av.userData.legs.forEach(l => l.rotation.x = -1.57); }
const armsUp = (av, a = 2.6) => { const u = av.userData; u.arms[0].rotation.z = -a; u.arms[1].rotation.z = a; };
const hug = (av, a = 1.25) => { const u = av.userData; u.arms[0].rotation.x = -a; u.arms[1].rotation.x = -a; u.arms[0].rotation.z = 0.35; u.arms[1].rotation.z = -0.35; };
function fallSide(av, base, ry, t, t0, t1 = null, dur = 0.3) {
  let k = t >= t0 ? ease(clamp01((t - t0) / dur)) : 0; if (t1 != null && t >= t1) k = 1 - ease(clamp01((t - t1) / 0.3));
  place(av, base, ry); av.rotation.order = 'YXZ'; av.rotation.z = Math.PI / 2 * k; av.position.y += 0.36 * av.scale.x * k; return k;
}
/** Puff-Wolke i am Ort p, startet t0 */
function puff(Wd, i, p, t, t0, s = 1) {
  const g = Wd.puffs[i]; const u = t - t0; if (u < 0 || u > 0.75) return; g.visible = true; g.position.copy(p); const k = u / 0.75;
  g.children.forEach(m => { const d = m.userData.d; if (m.userData.star) { m.position.copy(d).multiplyScalar(s * (0.2 + 1.6 * Math.sqrt(k))); m.scale.setScalar(s * 0.3 * (1 - k)); m.material.opacity = 1 - k; }
    else { m.position.copy(d).multiplyScalar(s * 0.75 * Math.sqrt(k)); m.scale.setScalar(s * m.userData.s * (0.5 + 1.3 * Math.sqrt(k)) * (1 - 0.6 * k)); m.material.opacity = 0.95 * (1 - k * k); } });
}
function confetti(Wd, i, p, t, t0) {
  const g = Wd.confetti[i]; const u = t - t0; if (u < 0 || u > 1.6) return; g.visible = true; g.position.copy(p);
  g.children.forEach(m => { const d = m.userData.d; m.position.set(d.x * u * 1.2, d.y * u - 2.6 * u * u + 0.4, d.z * u * 1.2); if (m.position.y < -p.y + 0.02) m.position.y = -p.y + 0.02; m.rotation.set(u * 9 + m.userData.r, u * 7, m.userData.r); });
}
/** Träne über die Wange (side: -1 = rechtes Auge der Figur) */
function tear(Wd, av, t, t0, dur = 0.55, side = 1) { const u = t - t0; if (u < 0 || u > dur) return; const k = u / dur; const tr = Wd.tear; tr.visible = true;
  tr.position.copy(headPt(av, side * (0.18 + 0.04 * k), 0.68 - 0.42 * k, 0.66)); tr.scale.set(av.scale.x, av.scale.x * 1.4, av.scale.x * 0.7); }

// ---------- Figuren erzeugen ----------
export function makeCast(scene, Wd) {
  const mk = (spec, s = 1) => { const a = createAvatar(spec); a.rotation.order = 'YXZ'; a.scale.setScalar(s); a.userData.baseFace = spec.face || 'smile'; a.visible = false; scene.add(a); return a; };
  const mkA = (fn, o, s = 1) => { const a = fn(o); a.scale.setScalar(s); a.userData.s0 = s; a.rotation.order = 'YXZ'; a.visible = false; scene.add(a); return a; };
  Object.assign(Wd, {
    leo: mk(CAST.leo, 0.92), mila: mk(CAST.mila, 0.72), mama: mk(CAST.mama), papa: mk(CAST.papa), haendler: mk(CAST.haendler), kunde: mk(CAST.kunde),
    braut: mk(CAST.braut), braeut: mk(CAST.braeutigam), dMan: mk(CAST.dackelmann), losmann: mk(CAST.losmann), kassierer: mk(CAST.kassierer),
    dogLeo: mkA(createDog, PETS.leo, 1.0), bello: mkA(createDog, PETS.bello, 1.0), hamster: mkA(createHamster, PETS.mila, 1.25), cat: mkA(createCat, PETS.mama, 1.0), fish: mkA(createFish, PETS.papa, 1.0),
    dackel: mkA(createDog, PETS.dackel, 0.9), budgie: mkA(createBudgie, {}, 1.2),
    pCat: mkA(createCat, { fur: 0xe8a050, collar: 0xd8342a }, 1.0), pDog: mkA(createDog, { fur: 0x2a2420, belly: 0xf2f2f2, collar: 0x2ab08a }, 0.9), pRab: mkA(createRabbit, { collar: 0xe86aa0 }, 1.3),
    kCat: mkA(createCat, { fur: 0x2a2a2e, collar: 0xf2c43a }, 1.0),
  });
  Wd.adults = [...Array(26)].map((_, i) => mk(extraSpec(i + 3)));
  Wd.kids = [...Array(7)].map((_, i) => mk(extraSpec(i + 40), 0.82));
  Wd.people = [Wd.leo, Wd.mila, Wd.mama, Wd.papa, Wd.haendler, Wd.kunde, Wd.braut, Wd.braeut, Wd.dMan, Wd.losmann, Wd.kassierer, ...Wd.adults, ...Wd.kids];
  Wd.animals = [Wd.dogLeo, Wd.bello, Wd.hamster, Wd.cat, Wd.fish, Wd.dackel, Wd.budgie, Wd.pCat, Wd.pDog, Wd.pRab, Wd.kCat];
}

// ---------- Fernseher (Welpen-Werbung) ----------
function drawTV(Wd, t) {
  const c = Wd.tvCanvas, x = c.getContext('2d'); const w = c.width, h = c.height;
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9ad8ff'); g.addColorStop(1, '#e8f8ff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#7ad05a'; x.fillRect(0, h * 0.72, w, h);
  for (let i = 0; i < 3; i++) { const bx = 90 + i * 160, by = h * 0.62 - Math.abs(Math.sin(t * 6 + i * 1.7)) * 40;
    x.fillStyle = ['#e0a84a', '#f2f2f2', '#8a5a3a'][i]; x.beginPath(); x.ellipse(bx, by, 50, 34, 0, 0, 7); x.fill(); x.beginPath(); x.arc(bx + 38, by - 30, 30, 0, 7); x.fill();
    x.fillStyle = '#2a1a14'; x.beginPath(); x.arc(bx + 30, by - 36, 6, 0, 7); x.arc(bx + 48, by - 36, 6, 0, 7); x.fill(); x.beginPath(); x.arc(bx + 62, by - 26, 7, 0, 7); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(bx + 14, by - 50, 14, 30); }
  x.fillStyle = '#ffffff'; x.strokeStyle = '#e8443a'; x.lineWidth = 8; x.font = 'bold 48px Poppins, sans-serif'; x.textAlign = 'center'; x.strokeText('WUFFI-FUTTER', w / 2, 64); x.fillText('WUFFI-FUTTER', w / 2, 64);
  for (let i = 0; i < 5; i++) { x.fillStyle = '#ff6a8a'; const hx = 60 + i * 100 + Math.sin(t * 3 + i) * 10, hy = 120 + ((t * 40 + i * 30) % 60); x.beginPath(); x.arc(hx - 8, hy, 9, 0, 7); x.arc(hx + 8, hy, 9, 0, 7); x.fill(); x.beginPath(); x.moveTo(hx - 17, hy + 3); x.lineTo(hx, hy + 22); x.lineTo(hx + 17, hy + 3); x.fill(); }
  Wd.tvTex.needsUpdate = true;
}

// ---------- Szenen ----------
export function stageFrame(Wd, t) {
  const out = { mode: 'day', shake: 0, flash: 0 };
  Wd.people.forEach(a => { a.visible = false; reset(a); });
  Wd.animals.forEach(a => { a.visible = false; resetA(a); });
  [Wd.onion, Wd.tear, Wd.hairTie, Wd.photo, Wd.bag, Wd.bike, Wd.tag, Wd.schoolbag, ...Wd.paws, ...Wd.puffs, ...Wd.confetti, ...Wd.scents].forEach(o => o.visible = false);
  Wd.wedding.visible = false; Wd.flap.rotation.x = 0;
  Wd.updateFerris(t); Wd.updateScooter(t); Wd.updatePigeons(t); Wd.carousel.rotation.y = t * 0.5;
  Wd.ghostDoors.forEach(d => d.rotation.y = 0); Wd.cart.visible = false; Wd.setClock(11, 40);
  Wd.truck.position.copy(TRUCK); Wd.teddies.forEach(td => { td.position.copy(td.userData.home); td.rotation.set(td.userData.rot.x, td.userData.rot.y, td.userData.rot.z); td.visible = true; });
  Wd.smoke.children.forEach(p => { const k = (t * 0.35 + p.userData.ph) % 1; p.position.set(Math.sin(p.userData.ph * 20 + t) * 0.3, KY + 1.6 + k * 2.4, 0.9); p.scale.setScalar(0.6 + k * 1.8); p.material.opacity = 0.3 * (1 - k); });
  const sc = (a, b) => t >= a && t < b; const A = Wd.adults, K = Wd.kids;

  // Stadt-Leute (Tag) über den Platz
  const crowd = (t0, n = 8, skip = []) => {
    const paths = [[V(-14, Y, 6), V(-6, Y, 11.5), 9], [V(9, Y, 11.5), V(15, Y, -2), 9], [V(-10, Y, -9), V(-2, Y, -14), 8], [V(15, Y, -11), V(10, Y, -5), 8],
      [V(-16, Y, 1), V(-11, Y, -6), 7], [V(-3, Y, 13), V(4, Y, 9.5), 7], [V(13.5, Y, 7.5), V(18, Y, 3), 6], [V(-17, Y, -15), V(-12, Y, -16), 8]];
    paths.slice(0, n).forEach(([a, b, d], i) => { if (skip.includes(i)) return; walkTo(A[i], a, b, ping((t - t0) / d + i * 0.23), 0, 1, 0.45); });
    place(A[8], V(-12.3, Y, 3.4), 0.9); place(A[9], V(-11.4, Y, 4.1), -2.2); A[9].userData.setFace('grin');
    place(A[10], V(15.2, Y, 1.0), -1.4); place(A[11], V(14.2, Y, 0.2), 0.8);
    // verweinte Leute als Haustiere (mit Halsband)
    place(Wd.pCat, P.catBench, Math.PI / 2 + 0.3); Wd.pCat.position.x += 0.0; animalPose(Wd.pCat, {}, t);
    const dk = walkAnimal(Wd.pDog, P.bagDog0, P.bagDog1, ping((t - t0) / 7), 0, 1, 0.3, 13);
    place(Wd.pRab, V(14.6, Y, -8.0), -0.6); animalPose(Wd.pRab, {}, t);
  };

  // ---------- S0–S2: Hook, Träne, Dackel, Lächeln ----------
  if (t < C.stall) {
    crowd(0, 8, []);
    const m = Wd.dMan, dk = Wd.dackel; const ry = dirTo(P.dMan, P.fount) - 0.25;
    const isDog = t >= C.puffMan + 0.12 && t < C.puffBack + 0.12;
    if (!isDog) { place(m, P.dMan, ry); if (t < C.tearMan) { walkTo(m, P.dMan.clone().add(V(-2.2, 0, 1.4)), P.dMan, t, C.tearMan - 1.6, C.tearMan - 0.05, 0.5); }
      else if (t < C.puffMan + 0.12) { m.userData.setFace('cry'); m.userData.legs[1].rotation.x = -0.4 * smooth(C.tearMan, C.tearMan + 0.15, t); m.userData.head.rotation.x = 0.1; tear(Wd, m, t, C.tearMan + 0.2, 0.55, 1); }
      else { m.userData.setFace('grin'); armsUp(m, 0.5 * smooth(C.puffBack + 0.15, C.puffBack + 0.4, t)); } }
    else { place(dk, P.dMan.clone().add(V(0.15, 0, 0.1)), ry + 0.5); dk.userData.setFace(t > C.pet + 0.55 ? 'smile' : 'sad'); animalPose(dk, { wag: t > C.pet + 0.55 ? 1 : 0, earsDown: t < C.pet + 0.55 ? 1 : 0 }, t); }
    puff(Wd, 0, P.dMan.clone().add(V(0, 0.75, 0)), t, C.puffMan); puff(Wd, 1, P.dMan.clone().add(V(0, 0.55, 0)), t, C.puffBack);
    // Kind krault den Dackel
    if (t > C.puffMan) { const kd = K[0]; const kp = P.kid; place(kd, kp, dirTo(kp, P.dMan)); kd.userData.setFace(t > C.pet ? 'grin' : 'shocked');
      if (t > C.pet && t < C.puffBack + 0.1) { const g = smooth(C.pet, C.pet + 0.25, t); kd.userData.torso.rotation.x = 0.55 * g; kd.userData.arms[1].rotation.x = -1.3 * g + 0.15 * Math.sin(t * 14) * g; } }
  }
  // ---------- S3: Zwiebeln unterm Ladentisch ----------
  if (sc(C.stall, C.wed)) {
    crowd(3, 8, [2, 4, 7]);
    const hd = Wd.haendler, ku = Wd.kunde; place(hd, P.haendler, 0.95); place(ku, P.kunde, -Math.PI / 2 - 0.1);
    ku.userData.torso.rotation.x = 0.2; ku.userData.head.rotation.x = 0.1; ku.userData.setMouthOpen(t < C.flap - 0.1 && Math.sin(t * 40) > 0);
    hd.userData.head.rotation.y = 0.5 * Math.sin(Math.min(1, (t - C.stall) / 0.9) * Math.PI * 2) * (t < C.flap ? 1 : 0);
    const g = smooth(C.flap, C.flap + 0.3, t); Wd.flap.rotation.x = -1.35 * g; hd.userData.torso.rotation.x = 0.7 * g * (1 - smooth(C.flap + 0.6, C.flap + 0.9, t));
    hd.userData.arms[1].rotation.x = -1.0 * g - 0.3 * smooth(C.flap + 0.6, C.flap + 0.9, t);
    if (t > C.flap + 0.45) { Wd.onion.visible = true; const k = smooth(C.flap + 0.75, C.flap + 1.15, t); Wd.onion.position.lerpVectors(handPt(hd, 1), handPt(ku, 1), k * 0.0).copy(k < 1 ? handPt(hd, 1) : handPt(ku, 1)); ku.userData.arms[1].rotation.x = -1.2 * smooth(C.flap + 0.7, C.flap + 1.0, t);
      if (k >= 1) { ku.userData.setFace('grin'); } }
  }
  // ---------- S4: Hochzeit ----------
  if (sc(C.wed, C.room)) {
    Wd.wedding.visible = true;
    const br = Wd.braut, bg = Wd.braeut; place(bg, P.braeut, -Math.PI / 2 + 0.15);
    if (t < C.puffBride + 0.12) { place(br, P.braut, Math.PI / 2 - 0.15); br.userData.setFace(t > C.puffBride - 0.5 ? 'tearsmile' : 'smile'); tear(Wd, br, t, C.puffBride - 0.55, 0.5, -1); br.userData.arms[0].rotation.x = -0.4; br.userData.arms[1].rotation.x = -0.4; }
    else { place(Wd.budgie, P.braut, Math.PI / 2); animalPose(Wd.budgie, { flap: t < C.puffBride + 0.9 ? 1 : 0, look: 0.3 * Math.sin(t * 5) }, t); }
    puff(Wd, 0, P.braut.clone().add(V(0, 0.8, 0)), t, C.puffBride);
    bg.userData.setFace(t < C.puffBride + 0.1 ? 'smile' : t < C.ja - 0.1 ? 'shocked' : 'smile'); if (t > C.ja) { bg.userData.head.rotation.x = 0.15 * Math.abs(Math.sin((t - C.ja) * 9)) + 0.25; bg.userData.setMouthOpen(t < C.ja + 0.3); }
    if (t > C.puffBride + 0.15 && t < C.ja) bg.userData.head.rotation.x = 0.45;
    // Gäste sitzen (Blick zum Bogen, -z)
    let k = 0; for (let row = 0; row < 3; row++) [-1, 1].forEach(sd => { for (let c = 0; c < 3; c++) { if ((row + c) % 2 && row > 0) continue; const a = A[k++]; if (!a) return; sitOn(a, V(sd * (1.6 + c * 0.75), Y + 0.46, ARCH.z + 3.0 + row * 1.6 - 0.05), Math.PI); a.userData.setFace(t > C.ja ? 'grin' : t > C.puffBride + 0.2 ? 'shocked' : 'smile'); if (t > C.ja + 0.2) armsUp(a, 0.9 + 0.3 * Math.sin(t * 16 + k)); } });
  }
  // ---------- S5–S9: Wohnzimmer (Abend) ----------
  if (sc(C.room, C.yard)) {
    out.mode = 'room'; drawTV(Wd, t);
    const l = Wd.leo, dg = Wd.dogLeo; const isDog = t >= C.puffLeo + 0.12;
    if (!isDog) { sitOn(l, V(P.sofaLeo.x, 0.6, P.sofaLeo.z), Math.PI); l.userData.setFace(t > C.tvTear - 0.4 ? 'cry' : t > S(6) ? 'nervous' : 'nervous'); l.userData.head.rotation.x = 0.05;
      l.userData.arms.forEach(a => a.rotation.x = -0.5); tear(Wd, l, t, C.tvTear - 0.3, 0.6, 1); }
    else { place(dg, V(P.sofaLeo.x, 0.6, P.sofaLeo.z - 0.1), Math.PI); dg.userData.setFace(t > C.bello ? 'smile' : 'normal'); animalPose(dg, { wag: t > C.bello + 0.2 ? 0.6 : 0, look: t > C.bello - 0.2 && t < C.bello + 0.5 ? -0.5 : 0 }, t); }
    puff(Wd, 0, V(P.sofaLeo.x, 1.25, P.sofaLeo.z), t, C.puffLeo);
    // Bello springt aufs Sofa
    const bl = Wd.bello; if (t < C.bello) place(bl, H(1.5, 0, -1.6), -2.3); else { const k = clamp01((t - C.bello) / 0.45); const a = H(0.6, 0, 0.6), b = V(P.sofaBello.x, 0.6, P.sofaBello.z - 0.1);
      place(bl, a.clone().lerp(b, k), k < 1 ? dirTo(a, b) : Math.PI); bl.position.y = a.y + (b.y - a.y) * k + 0.9 * 4 * k * (1 - k); animalPose(bl, { wag: 0.6, walk: k < 1 ? t * 14 : null }, t); bl.userData.setFace('smile'); }
  }
  // ---------- S10: Schulhof ----------
  if (sc(C.yard, C.mila)) {
    const dg = Wd.dogLeo; place(dg, P.yard, Math.PI - 0.3); dg.userData.setFace('sad'); animalPose(dg, { earsDown: 1, nod: 0.25 }, t);
    Wd.schoolbag.visible = true; dg.updateMatrixWorld(true); Wd.schoolbag.position.copy(dg.localToWorld(V(0, 0.82, -0.05))); Wd.schoolbag.rotation.set(0, dg.rotation.y, 0);
    for (let i = 0; i < 5; i++) { const kd = K[i]; const a = [-1.4, -0.8, 0.85, 1.45, 2.3][i]; const p = P.yard.clone().add(V(Math.sin(Math.PI - 0.3 + a) * 2.3, 0, Math.cos(Math.PI - 0.3 + a) * 2.3));
      place(kd, p, dirTo(p, P.yard)); kd.userData.setFace(i % 2 ? 'grin' : 'smirk'); if (i % 2 === 0) kd.userData.arms[1].rotation.x = -1.5; kd.userData.torso.rotation.x = -0.08 + 0.06 * Math.sin(t * 18 + i); kd.userData.setMouthOpen(Math.sin(t * 22 + i * 2) > 0.1); }
    place(A[12], V(-6, YARD_Y, 38), 2.5); place(A[13], V(10, YARD_Y, 39), -2.2); place(K[5], V(-4.5, YARD_Y, 30.5), 0.2);
  }
  // ---------- S11–S13, S15: Mila und Hund-Leo auf dem Teppich ----------
  if (sc(C.mila, C.bike) || sc(C.wag, C.kirmes)) {
    out.mode = 'room'; drawTV(Wd, t);
    const dg = Wd.dogLeo, mi = Wd.mila; place(dg, P.carpetDog, 0.6); sitFloor(mi, P.milaSit, -2.2);
    const wag = t >= C.wag; dg.userData.setFace(wag ? 'smile' : 'normal'); animalPose(dg, { wag: wag ? 1 : 0.2, look: wag ? 0.3 * Math.sin(t * 6) : -0.4 }, t);
    mi.userData.setFace(wag && t > C.laugh ? 'grin' : 'smile'); mi.userData.setMouthOpen(wag && t > C.laugh && Math.sin(t * 24) > -0.2);
    if (!wag) { hug(mi, 1.1); mi.userData.torso.rotation.x = 0.35; } else { armsUp(mi, 0.8 + 0.25 * Math.sin(t * 12)); mi.userData.torso.rotation.x = -0.12 + 0.08 * Math.sin(t * 20); }
    place(Wd.bello, H(4.6, 0.25, -2.6), 0.4); Wd.bello.userData.setFace('normal');
  }
  // ---------- S14: Mila fällt vom Fahrrad (Einschub, Platz am Tag) ----------
  if (sc(C.bike, C.wag)) {
    crowd(20, 6, [0, 5]);
    const mi = Wd.mila; const ry = 0.9; const base = P.bikeSpot;
    Wd.bike.visible = true; Wd.bike.position.copy(base).add(V(0.25, 0, 0.1)); Wd.bike.rotation.set(0, ry + Math.PI / 2, 0); Wd.bike.rotation.order = 'YXZ'; Wd.bike.rotation.z = -Math.PI / 2 * smooth(C.fall, C.fall + 0.25, t); Wd.bike.position.y = base.y + 0.04 * smooth(C.fall, C.fall + 0.25, t);
    if (t < C.fall) { place(mi, base.clone().add(V(-0.1, 0.35, 0)), ry); mi.userData.legs[0].rotation.x = -1.0; mi.userData.legs[1].rotation.x = -0.6; mi.userData.arms.forEach(a => a.rotation.x = -1.2); mi.userData.setFace('grin'); }
    else { const k = fallSide(mi, base.clone().add(V(-0.5, 0, 0.2)), ry, t, C.fall, C.up, 0.25); mi.userData.setFace(t > C.up ? 'smile' : 'shocked');
      if (t > C.up + 0.35) { mi.userData.arms[1].rotation.x = -0.4 + 0.3 * Math.sin(t * 20); mi.userData.torso.rotation.x = 0.2; } }
    out.shake = t > C.fall + 0.2 && t < C.fall + 0.45 ? 0.6 : 0;
  }
  // ---------- S16–S22: Kirmes, Geisterbahn, Suche ----------
  if (t >= C.kirmes) out.mode = 'night';
  const kCrowd = (n = 12, skip = []) => {
    const paths = [[V(-48, KY, -2.5), V(-60, KY, -1.5), 12], [V(-58, KY, 2.8), V(-72, KY, 2.2), 14], [V(-80, KY, -2.8), V(-66, KY, -3.0), 13], [V(-52, KY, 3.2), V(-62, KY, 3.6), 10],
      [V(-84, KY, 1.5), V(-74, KY, 0.6), 10], [V(-70, KY, -3.6), V(-56, KY, -3.2), 13]];
    paths.forEach(([a, b, d], i) => { if (skip.includes(i)) return; walkTo(A[i], a, b, ping(t / d + i * 0.31), 0, 1, 0.45); });
    place(A[6], V(CANDY.x - 1.7, KY, CANDY.z + 1.2), Math.PI + 0.5); place(A[7], V(CANDY.x + 1.8, KY, CANDY.z + 1.1), Math.PI - 0.6);
    place(A[8], V(WURST.x - 0.7, KY, WURST.z - 1.1), 0.2); place(A[9], V(WURST.x + 0.8, KY, WURST.z - 1.2), -0.3); A[9].userData.setFace('grin');
    place(A[10], V(-57, KY, -10.5), 0.5); place(A[11], V(-56, KY, -10.8), -0.4); place(K[1], V(-82, KY, 4.2), 2.6); place(K[2], V(-81, KY, 4.8), -2.2);
    place(Wd.kCat, V(-68.5, KY, 3.7), -1.2); animalPose(Wd.kCat, {}, t);
  };
  const leo = Wd.leo, mi = Wd.mila, dg = Wd.dogLeo, ham = Wd.hamster;
  const cartPath = (u) => { // u: 0 = vor dem Eingang, 1 = drinnen
    const a = V(-64.4, KY + 0.35, -8.2), b = V(-66.2, KY + 0.35, -8.2), c = V(-66.2, KY + 0.35, -11.5);
    if (u < 0.5) return { p: a.clone().lerp(b, u * 2), ry: -Math.PI / 2 }; return { p: b.clone().lerp(c, (u - 0.5) * 2), ry: Math.PI }; };
  const cartOut = (u) => { const a = V(-59.8, KY + 0.35, -11.5), b = V(-59.8, KY + 0.35, -8.2), c = V(-61.8, KY + 0.35, -8.2);
    if (u < 0.5) return { p: a.clone().lerp(b, u * 2), ry: 0 }; return { p: b.clone().lerp(c, (u - 0.5) * 2), ry: -Math.PI / 2 }; };
  if (sc(C.kirmes, C.weinen)) {
    kCrowd(12, t >= C.cart && t < C.search ? [0, 3, 5] : []);
    const lp = P.leoGhost;
    place(Wd.kassierer, P.cashier, -0.4); Wd.kassierer.userData.setFace('smirk');
    if (t < C.cart) { // Totale: Leo und Mila gehen zur Geisterbahn
      walkTo(leo, V(-56, KY, -1.4), lp, t, C.kirmes, C.cart, 0.5); walkTo(mi, V(-55.6, KY, -0.4), lp.clone().add(V(-0.75, 0, -0.2)), t, C.kirmes, C.cart, 0.5); mi.userData.setFace('grin'); leo.userData.setFace('smile');
      Wd.cart.visible = true; const cp = cartPath(0); Wd.cart.position.copy(cp.p); Wd.cart.rotation.y = cp.ry;
    } else if (t < C.leer) {
      place(leo, lp, dirTo(lp, P.cartIn) + 0.1); leo.userData.setFace(t > C.allein ? 'nervous' : 'smile');
      const u = clamp01((t - C.allein - 0.15) / 0.85); const cp = cartPath(u); Wd.cart.visible = true; Wd.cart.position.copy(cp.p); Wd.cart.rotation.y = cp.ry;
      if (u < 0.97) { // Mila sitzt im Wagen
        Wd.cart.updateMatrixWorld(true); const seat = Wd.cart.localToWorld(V(0, 0.5, -0.15)); sitOn(mi, seat, cp.ry); mi.userData.setFace('smile');
        if (t < C.allein) { mi.userData.arms[0].rotation.x = -0.9; } else { mi.userData.arms[1].rotation.z = 2.4 + 0.3 * Math.sin(t * 14); mi.userData.arms[0].rotation.x = -0.6; mi.userData.setFace('grin'); }
        if (t > C.allein - 0.1 && t < C.allein + 0.45) { leo.userData.arms[1].rotation.x = -1.2; } }
      Wd.ghostDoors[0].rotation.y = u > 0.45 ? -1.2 * Math.sin(Math.min(1, (u - 0.45) / 0.55) * Math.PI) : 0;
      if (t > C.allein) { leo.userData.arms[1].rotation.x = t < C.allein + 0.45 ? -1.2 * (1 - smooth(C.allein + 0.2, C.allein + 0.45, t)) : 0; }
    } else if (t < C.search) {
      place(leo, lp, dirTo(lp, V(-59.8, 0.4, -8.2))); leo.userData.setFace(t > C.out + 0.55 ? 'shocked' : 'nervous');
      const u = clamp01((t - C.out) / 1.1); const cp = cartOut(u); Wd.cart.visible = true; Wd.cart.position.copy(cp.p); Wd.cart.rotation.y = cp.ry;
      Wd.ghostDoors[1].rotation.y = u < 0.5 ? -1.2 * Math.sin(Math.min(1, u / 0.5) * Math.PI) : 0;
      if (t > C.out + 0.8) { Wd.kassierer.userData.setFace('nervous'); armsUp(Wd.kassierer, 0.6); Wd.kassierer.userData.arms.forEach(a => a.rotation.x = -0.5); }
    } else { // Suche, Haargummi, Pfotenspuren
      Wd.cart.visible = true; const cp = cartOut(1); Wd.cart.position.copy(cp.p); Wd.cart.rotation.y = cp.ry;
      const pa = P.parentsA; const ma = Wd.mama, pa_ = Wd.papa;
      if (t < C.tie) { walkTo(ma, pa.clone().add(V(3, 0, -1.2)), pa, t, C.search - 0.4, C.search + 1.0, 0.55); place(pa_, pa.clone().add(V(-1.6, 0, 0.7)), 1.4);
        ma.userData.setFace('scared'); pa_.userData.setFace('scared'); ma.userData.setMouthOpen(Math.sin(t * 15) > 0); pa_.userData.arms[1].rotation.x = -1.4;
        Wd.photo.visible = true; Wd.photo.position.copy(handPt(pa_, 1)).add(V(0, 0.12, 0)); Wd.photo.rotation.set(0, pa_.rotation.y, 0);
        place(A[12], pa.clone().add(V(-1.2, 0, 2.0)), dirTo(pa.clone().add(V(-1.2, 0, 2.0)), pa)); A[12].userData.head.rotation.y = 0.45 * Math.sin(t * 9); A[12].userData.setFace('nervous');
        place(A[13], pa.clone().add(V(0.6, 0, 2.2)), dirTo(pa.clone().add(V(0.6, 0, 2.2)), pa)); A[13].userData.head.rotation.y = 0.45 * Math.sin(t * 9 + 1); A[13].userData.setFace('nervous');
      } else { place(ma, pa.clone().add(V(-3, 0, -0.5)), 1.8); place(pa_, pa.clone().add(V(-3.6, 0, 0.6)), 2.4); ma.userData.setFace('scared'); pa_.userData.setFace('scared'); }
      Wd.hairTie.visible = true; Wd.hairTie.position.copy(P.tie);
      const kn = t > C.tie ? 1 : 0; place(leo, t > C.tie ? V(-63.55, KY, -5.05) : lp, Math.PI + 0.25); leo.userData.setFace(t > C.paws ? 'shocked' : 'scared');
      if (kn) { leo.userData.torso.rotation.x = 0.5; leo.userData.arms[1].rotation.x = -0.9; leo.userData.arms[0].rotation.x = -0.3; leo.userData.head.rotation.x = 0.3; }
    }
    // Pfotenspuren (ab „Daneben“ sichtbar, liegen ab dann bis zur Losbude)
    if (t >= C.paws) showPaws(Wd, t, C.paws);
    if (t > C.clock) { const k = smooth(C.clock + 0.15, C.clock + 0.4, t); Wd.setClock(11, 40 + Math.floor(5 * k)); }
  }
  // ---------- S23–S25: Uhr, Leo weint, wird Hund ----------
  if (sc(C.clock, C.weinen)) { /* Uhr-Einstellung: Figuren vom Suche-Block */ }
  if (sc(C.weinen, C.smell)) {
    kCrowd(12, []); showPaws(Wd, t, -9); Wd.hairTie.visible = true; Wd.hairTie.position.copy(P.tie); Wd.setClock(11, 45);
    const lp = V(-63.55, KY, -5.05);
    if (t < C.puffDog + 0.1) { place(leo, lp, Math.PI + 0.25); leo.userData.setFace(t > C.tear2 - 0.2 ? 'cry' : 'nervous'); leo.userData.torso.rotation.x = 0.3;
      leo.userData.arms[1].rotation.x = -0.6; tear(Wd, leo, t, C.tear2, 0.8, 1); }
    else { place(dg, P.dogStart, Math.PI + 0.25); dg.userData.setFace('sniff'); animalPose(dg, { sniff: smooth(C.puffDog + 0.2, C.puffDog + 0.5, t), wag: 0.3 }, t); }
    puff(Wd, 0, lp.clone().add(V(0, 0.8, 0)), t, C.puffDog);
    place(Wd.mama, V(-69, KY, 1.2), 2.0); Wd.mama.userData.setFace('scared'); place(Wd.papa, V(-70.2, KY, 0.4), 1.6); Wd.papa.userData.setFace('scared');
  }
  // ---------- S26–S30: Hundenase, Duftfäden, zur Losbude ----------
  if (sc(C.smell, C.teddy)) {
    kCrowd(12, [0, 1, 2, 3, 4, 5]); showPaws(Wd, t, -9); Wd.setClock(11, 50);
    // Weg des Hundes: Start -> Mitte (bis Mila-Duft), dann zur Losbude
    let p, ry;
    if (t < C.milaScent) { const k = smooth(C.smell, C.milaScent, t); p = P.dogStart.clone().lerp(P.dogMid, k * 0.55); ry = dirTo(P.dogStart, P.dogMid); }
    else { const k = clamp01((t - C.milaScent) / (C.teddy - C.milaScent)); const a = P.dogStart.clone().lerp(P.dogMid, 0.55); p = k < 0.5 ? a.lerp(P.dogMid, k * 2) : P.dogMid.clone().lerp(P.dogNear, (k - 0.5) * 2); ry = k < 0.5 ? dirTo(P.dogStart, P.dogMid) : dirTo(P.dogMid, P.dogNear); }
    place(dg, p, ry); const lookC = t > C.candy && t < C.wurst ? 0.9 : t > C.wurst && t < C.milaScent ? -0.8 : 0;
    animalPose(dg, { walk: t * 13, amp: 0.55, sniff: t < C.candy ? 0.7 : 0.2, wag: t > C.milaScent ? 0.7 : 0.3, look: lookC }, t); dg.userData.setFace(t > C.wurst && t < C.milaScent ? 'smile' : 'sniff');
    // Duftfäden
    const nose = () => { dg.updateMatrixWorld(true); return dg.userData.head.localToWorld(V(0, 0.09, 0.44)); };
    if (t > C.candy - 0.1) scent(Wd, 0, V(CANDY.x + 0.2, KY + 1.9, CANDY.z + 0.3), nose(), t, C.candy - 0.1, t > C.milaScent ? 0.25 : 1);
    if (t > C.wurst - 0.1) scent(Wd, 1, V(WURST.x, KY + 1.8, WURST.z - 0.6), nose(), t, C.wurst - 0.1, t > C.milaScent ? 0.25 : 1);
    if (t > C.milaScent - 0.1) scent(Wd, 2, nose(), P.pile.clone().add(V(0, 0.6, 0)), t, C.milaScent - 0.1, 1);
  }
  // ---------- S31–S34: Teddyberg, Hamster, Lastwagen, rausholen, wedeln ----------
  if (t >= C.teddy && t < C.end) {
    kCrowd(12, [1, 4, 5]);
    Wd.setClock(11, t < C.flog ? 55 : t < C.puff2 ? 58 : 0);
    if (t >= C.puff2 && t < C.end) Wd.setClock(12, 0);
    // Losbudenmann wirft Teddys in den Lastwagen (ab C.flog)
    const lm = Wd.losmann; place(lm, P.losmann, dirTo(P.losmann, P.pile)); lm.userData.setFace('grim');
    const order = Wd.teddies.slice().sort((a, b) => b.userData.order - a.userData.order);
    const rate = 6.5; const thrown = t > C.flog ? Math.floor((t - C.flog) * rate) : 0;
    order.forEach((td, i) => { if (i >= 34) return; const t0 = C.flog + i / rate; if (t < t0) return; const u = clamp01((t - t0) / 0.6); const a = td.userData.home, b = P.truckBed.clone().add(V((i % 5 - 2) * 0.35, 0.1 + Math.floor(i / 5) * 0.06, (i % 3 - 1) * 0.5));
      td.position.lerpVectors(a, b, u); td.position.y = a.y + (b.y - a.y) * u + 2.0 * 4 * u * (1 - u); td.rotation.set(td.userData.rot.x + u * 6, td.userData.rot.y + u * 3, td.userData.rot.z); });
    if (t > C.flog && t < C.puff2) { const sw = Math.sin((t - C.flog) * rate * Math.PI); lm.userData.torso.rotation.x = 0.5 + 0.25 * sw; lm.userData.arms.forEach(a => a.rotation.x = -1.2 - 1.0 * Math.max(0, sw)); lm.rotation.y += 0.6 * Math.max(0, -sw); }
    else lm.userData.torso.rotation.x = 0.2;
    // Lastwagen fährt los (nach Puff)
    if (t > C.puff2 + 0.4) { const k = clamp01((t - C.puff2 - 0.4) / 3); Wd.truck.position.x = TRUCK.x - 9 * k * k; place(lm, P.losmann.clone().add(V(-1.0, 0, 1.8)), -1.2); lm.userData.arms[1].rotation.z = 2.4; }
    // Hamster im Teddyberg, Hund schiebt
    const hp = P.pile.clone().add(V(0.15, 0.02, -0.35));
    if (t < C.raus) {
      place(ham, hp, Math.PI / 2); ham.userData.setFace('sad'); animalPose(ham, { tremble: 1 }, t);
      const k = smooth(C.teddy - 0.2, C.push, t); place(dg, P.dogNear.clone().lerp(hp.clone().add(V(0, 0, -0.95)), k), dirTo(P.dogNear, hp)); animalPose(dg, { walk: k < 1 ? t * 13 : null, sniff: 0.6, wag: 0.4 }, t); dg.userData.setFace('sniff');
      // Teddys über dem Hamster weggeschoben
      if (t > C.push) Wd.teddies.forEach(td => { const d = td.userData.home.clone().sub(hp); d.y = 0; if (d.length() < 0.95) { const g = smooth(C.push, C.push + 0.35, t); td.position.copy(td.userData.home).addScaledVector(d.normalize(), 0.75 * g); td.position.y = KY + 0.02 + (td.userData.home.y - KY) * (1 - g); } });
      else Wd.teddies.forEach(td => { if (td.userData.home.distanceTo(hp) < 0.45) td.visible = true; });
      if (t > C.flog) dg.userData.setFace('shock');
    } else if (t < C.puff2 + 0.1) {
      // Hund trägt den Hamster raus und setzt ihn ab
      const spot = V(-71.0, KY, 3.0); const from = hp.clone().add(V(0, 0, -0.95));
      const k = smooth(C.raus, C.raus + 0.9, t); const dp = from.clone().lerp(spot, k); place(dg, dp, k < 0.05 ? dirTo(P.dogNear, hp) : dirTo(from, spot) + Math.PI * smooth(C.raus + 0.8, C.raus + 1.1, t));
      dp.y += 0.25 * Math.sin(Math.PI * Math.min(1, k * 1.6)); dg.position.copy(dp);
      animalPose(dg, { walk: k < 1 ? t * 13 : null, wag: t > C.wedel ? 1 : 0.4 }, t); dg.userData.setFace(t > C.auch ? 'smile' : 'normal');
      dg.updateMatrixWorld(true);
      const mouth = dg.userData.head.localToWorld(V(0, -0.12, 0.46));
      if (t < C.raus + 1.0) { place(ham, mouth.clone().add(V(0, -0.12, 0)), dg.rotation.y); animalPose(ham, { tremble: 0.5 }, t); ham.userData.setFace('shock'); }
      else { const hs = spot.clone().add(V(Math.sin(dg.rotation.y) * 0.75, 0, Math.cos(dg.rotation.y) * 0.75)); place(ham, hs, dirTo(hs, dp)); ham.userData.setFace(t > C.lach ? 'smile' : 'normal'); ham.scale.setScalar(1.25 * (1 + (t > C.lach && t < C.lach + 0.4 ? 0.12 * Math.sin((t - C.lach) * 20) : 0))); animalPose(ham, { nod: t > C.lach ? -0.15 : 0 }, t); }
    } else {
      // Zurückverwandelt: Leo + Mila umarmen sich
      const spot = V(-71.0, KY, 3.0); const ms = spot.clone().add(V(0.55, 0, 0.35)); const ls = spot.clone().add(V(-0.25, 0, -0.1));
      place(leo, ls, dirTo(ls, ms)); place(mi, ms, dirTo(ms, ls)); hug(leo, 1.0); hug(mi, 1.3); leo.userData.torso.rotation.x = 0.25; leo.userData.setFace('grin'); mi.userData.setFace('grin');
      if (t > C.eltern) { // Eltern kommen, weinen, Puff -> Katze + Goldfisch
        const pm = V(-68.6, KY, 1.6), pp = V(-69.2, KY, 0.9); const ma = Wd.mama, pa = Wd.papa;
        if (t < C.puffEl + 0.12) { walkTo(ma, V(-65, KY, 0.2), pm, t, C.eltern - 0.2, C.puffEl - 0.6, 0.85, 10); walkTo(pa, V(-65.4, KY, -0.6), pp, t, C.eltern - 0.2, C.puffEl - 0.5, 0.85, 10);
          if (t > C.puffEl - 0.6) { ma.rotation.y = dirTo(pm, ls); pa.rotation.y = dirTo(pp, ls); ma.userData.setFace('cry'); pa.userData.setFace('cry'); pose(ma, {}); pose(pa, {}); armsUp(ma, 0.5); } else { ma.userData.setFace('scared'); pa.userData.setFace('scared'); } }
        else { place(Wd.cat, pm, dirTo(pm, ls)); animalPose(Wd.cat, {}, t); Wd.cat.userData.setFace('happy');
          const fk = smooth(C.puffEl + 0.6, C.puffEl + 1.1, t); Wd.fish.visible = true;
          if (fk < 1) { place(Wd.fish, pp.clone().add(V(0, 0.12 + 0.18 * Math.abs(Math.sin(t * 12)) * (1 - fk), 0)), 0); Wd.fish.rotation.z = Math.PI / 2 * (1 - fk); animalPose(Wd.fish, {}, t); }
          // Mila hält die Tüte mit dem Goldfisch
          if (fk >= 1 || t > C.puffEl + 0.6) { const bp = handPt(mi, 1).add(V(0, -0.05, 0)); Wd.bag.visible = true; Wd.bag.position.copy(bp); place(Wd.fish, bp.clone().add(V(0, 0.0, 0)), t * 0.8); animalPose(Wd.fish, {}, t); Wd.fish.scale.setScalar(0.85); mi.userData.arms[1].rotation.x = -1.0; mi.userData.arms[0].rotation.x = -0.3; mi.userData.arms[1].rotation.z = 0; } }
        puff(Wd, 2, pm.clone().add(V(0, 0.8, 0)), t, C.puffEl); puff(Wd, 3, pp.clone().add(V(0, 0.8, 0)), t, C.puffEl + 0.05);
        if (t > C.puffEl + 0.3) { leo.userData.setMouthOpen(Math.sin(t * 22) > 0); mi.userData.setMouthOpen(Math.sin(t * 24 + 1) > 0); leo.userData.arms.forEach(a => { a.rotation.x = -0.3; }); leo.userData.torso.rotation.x = -0.1; }
      }
    }
    puff(Wd, 0, V(-71.0, KY + 0.55, 3.0).add(V(0.45, 0, 0.35)), t, C.puff2); puff(Wd, 1, V(-71.0, KY + 0.8, 3.0), t, C.puff2 + 0.04, 1.2);
    confetti(Wd, 0, V(-71.0, KY + 0.3, 3.0), t, C.puff2); confetti(Wd, 1, V(-70.4, KY + 0.3, 3.4), t, C.puff2 + 0.1);
  }
  // ---------- S40–S41: Schulhof, Spürnase ----------
  if (t >= C.end) {
    out.mode = 'day'; Wd.teddies.forEach(td => td.visible = true);
    const lp = P.yard.clone().add(V(0.3, 0, 0.2)); place(leo, lp, Math.PI - 0.15); leo.userData.setFace('grin');
    Wd.tag.visible = true; Wd.tag.position.copy(headPt(leo, 0, -0.9, 0.62)); Wd.tag.rotation.set(0, leo.rotation.y, 0);
    for (let i = 0; i < 4; i++) { const kd = K[i]; const a = [1.5, 2.3, -1.5, -2.3][i]; const p = lp.clone().add(V(Math.sin(Math.PI - 0.15 + a) * 1.6, 0, Math.cos(Math.PI - 0.15 + a) * 1.6)); place(kd, p, dirTo(p, lp)); kd.userData.setFace('grin');
      const ph = (t - C.end) * 2.2 + i * 0.6; if (Math.floor(ph) % 2 === 0) { kd.userData.arms[1].rotation.x = -2.4; kd.userData.arms[1].rotation.z = 0.4; } }
    leo.userData.arms[1].rotation.x = -2.3 * (0.6 + 0.4 * Math.abs(Math.sin((t - C.end) * 4.4))); leo.userData.arms[0].rotation.x = -2.0 * Math.abs(Math.sin((t - C.end) * 4.4 + 1.5));
    // Mila winkt am Zaun, Bello daneben
    const mp = V(5.0, 0.18, 26.55); place(mi, mp, Math.PI); mi.userData.setFace('grin'); mi.userData.arms[1].rotation.z = 2.5 + 0.35 * Math.sin(t * 13);
    place(Wd.bello, mp.clone().add(V(0.9, 0, -0.15)), Math.PI - 0.3); animalPose(Wd.bello, { wag: 1 }, t); Wd.bello.userData.setFace('smile');
    if (t > C.wink) { leo.rotation.y = Math.PI + 0.35; leo.userData.setFace('wink'); leo.userData.arms.forEach(a => a.rotation.x = 0); leo.userData.arms[1].rotation.x = -0.3; }
    place(A[12], V(-6, YARD_Y, 38), 2.5); place(A[13], V(10, YARD_Y, 39), -2.2);
  }
  return out;
}
/** Pfotenspuren vom Haargummi zur Losbude; t0 = Beginn der Einblendung (-9 = alle sichtbar) */
function showPaws(Wd, t, t0) {
  const pts = [P.tie.clone().add(V(0.0, 0, 0.35)), V(-63.6, KY, -3.6), V(-65.2, KY, -1.6), V(-67.6, KY, 0.6), V(-70.2, KY, 2.6), V(-72.6, KY, 3.9)];
  const curve = new THREE.CatmullRomCurve3(pts);
  Wd.paws.forEach((p, i) => { const u = i / (Wd.paws.length - 1); if (t0 > 0 && t < t0 + u * 1.0) return; const q = curve.getPoint(u); const tg = curve.getTangent(u);
    const side = (i % 2 ? 1 : -1) * 0.045; p.visible = true; p.position.set(q.x - tg.z * side, (q.z < -4.5 ? 0.05 : KY) + 0.022, q.z + tg.x * side); p.rotation.set(-Math.PI / 2, 0, -Math.atan2(tg.x, tg.z) + Math.PI); });
}
/** Duftfaden i von a nach b, wächst ab t0 */
function scent(Wd, i, a, b, t, t0, alpha = 1) {
  const m = Wd.scents[i]; const k = smooth(t0, t0 + 0.45, t); if (k <= 0) return; m.visible = true;
  const pts = []; for (let j = 0; j <= 8; j++) { const u = j / 8 * k; const p = a.clone().lerp(b, u); p.y += Math.sin(u * Math.PI) * 0.6 + 0.12 * Math.sin(u * 14 + t * 5); p.x += 0.15 * Math.sin(u * 9 + t * 3); pts.push(p); }
  m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.04, 5, false); m.material.opacity = 0.85 * alpha;
}
