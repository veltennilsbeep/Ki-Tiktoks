// Staging „Simon sagt“: alle Zeiten aus plan/timeline.json (Satz-/Wortzeiten der echten Stimme)
import * as THREE from 'three';
import { S, E, W, WE, DUR } from './timeline.js';
import { pose, createAvatar } from './avatar.js';
import { createDog, createBudgie, animalPose } from './animals.js';
import { CAST, extraSpec, grey } from './cast.js';
import { V, PLAZA_Y, PROM_Y, FOUNT, TOWER, TOWER_H, BENCH_X, ROADZ, SEATS, HOME } from './world.js';
import { smooth, clamp01, ease, rng } from './assets.js';

export const C = {};
const Y = PLAZA_Y, SK = 0.36, SIM = 8;     // Simon: 8-fache Größe (ca. 14 m)
const H = (x, y, z) => V(HOME.x + x, y, HOME.z + z);
// Orte (Weltkoordinaten), von shots.js mitbenutzt
export const P = {
  ich: V(5.4, Y, 10.6), phil: V(6.55, Y, 10.66), mama: V(4.1, Y, 9.5),
  simTop: V(0, Y + TOWER_H + 0.5, TOWER.z + 3.6),            // Sitzpunkt Simon (Vorderkante Turm)
  nose0: V(-1.2, Y, 13.2),
  roomIch: H(1.0, 0, 0.9), roomPhil: H(2.2, 0.62, 0.6),
  arch: V(0, Y, TOWER.z + 7.2),
  bus0: V(-26, 0, 41.5), bus1: V(30, 0, 41.5),
};
export function computeCues() {
  Object.assign(C, {
    freeze0: W(0, 'Simon') - 0.05, raise: S(3) + 0.1, zuck: W(4, 'zuckt') - 0.1, ploff4: W(4, 'kommt') - 0.05,
    hup: W(7, 'Hüpfen') - 0.05, wed: S(10) - 0.04, kiss: W(10, 'küssen') - 0.05, ploffG: S(11) + 0.05,
    bench: S(12) - 0.04, walk15: S(15) - 0.04, mamaPat: W(16, 'Denkmal') - 0.3, raise18: S(18) - 0.2,
    room: S(19) - 0.04, curtain: S(19) + 0.1, spring: W(20, 'Spring') - 0.02, jump: S(21) - 0.05,
    market: S(23) - 0.04, freeze: W(24, 'Einfrieren') - 0.05, hick: S(26) + 0.05, turn: S(27) + 0.1, ploffP: S(28) - 0.02,
    flash: S(30) - 0.04, flashEnd: S(31) - 0.04, call: S(32) - 0.04, flinch: W(32, 'Gib') - 0.05, jumpDown: W(32, 'Megafon') - 0.25,
    land: E(32) + 0.1, give: S(33) - 0.04, inHands: W(33, 'Hände') - 0.05,
    stand: W(34, 'steht') - 0.05, papa: S(35) - 0.02, up: W(36, 'Hände') - 0.1, down: S(37) + 0.05, ploffS: E(37) - 0.15,
    party: S(38) - 0.04, onBench: S(39) - 0.04, blink: Math.min(E(39) + 0.25, DUR() - 0.5),
  });
}

// ---------- Helfer ----------
export const dirTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const ping = (u) => { const f = u - Math.floor(u); return Math.floor(u) % 2 ? 1 - f : f; };
function place(o, p, ry) { o.position.copy(p); o.rotation.set(0, ry, 0); o.visible = true; return o; }
function reset(av) { const u = av.userData; u.torso.position.set(0, 0, 0); u.torso.rotation.set(0, 0, 0); u.head.rotation.set(0, 0, 0); av.rotation.set(0, 0, 0); u.setMouthOpen(false); pose(av, {}); u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.arms.forEach(a => a.rotation.set(0, 0, 0)); u.setFace(u.baseFace); }
function walkTo(av, a, b, t, t0, t1, amp = 0.55, speed = 7) { const k = clamp01((t - t0) / (t1 - t0)); av.position.lerpVectors(a, b, k); av.rotation.y = dirTo(a, b); av.visible = true; pose(av, { walk: k < 1 && k > 0 ? t * speed : null, amp }); return k; }
export const handPt = (av, side = 1) => { av.updateMatrixWorld(true); return av.userData.arms[side].localToWorld(V(0, -1.95 * SK, 0)); };
export const headPt = (av, x, y, z) => { av.updateMatrixWorld(true); return av.userData.head.localToWorld(V(x * SK, y * SK, z * SK)); };
function sitOn(av, seat, ry) { const s = av.scale.x; place(av, V(seat.x, seat.y - 2 * SK * s + 0.17 * s, seat.z), ry); av.userData.legs.forEach(l => l.rotation.x = -1.57); }
const armsUp = (av, a = 2.6) => { const u = av.userData; u.arms[0].rotation.z = -a; u.arms[1].rotation.z = a; };
/** Ploff-Wolke i am Ort p, startet t0 */
function puff(Wd, i, p, t, t0, s = 1) {
  const g = Wd.puffs[i]; const u = t - t0; if (u < 0 || u > 0.75) return; g.visible = true; g.position.copy(p); const k = u / 0.75;
  g.children.forEach(m => { const d = m.userData.d; m.position.copy(d).multiplyScalar(s * 0.8 * Math.sqrt(k)); m.scale.setScalar(s * m.userData.s * (0.5 + 1.4 * Math.sqrt(k)) * (1 - 0.6 * k)); m.material.opacity = 0.95 * (1 - k * k); });
}
function dust(Wd, i, p, t, s = 1, fall = false) { const g = Wd.dust[i]; g.visible = true; g.position.copy(p);
  g.children.forEach(m => { const d = m.userData.d; const ph = (t * (fall ? 0.9 : 0.12) + d.y * 0.3 + m.userData.ph) % 1; m.position.set(d.x * s, (fall ? (1 - ph) * 1.8 : d.y + Math.sin(t + m.userData.ph * 9) * 0.05) * s, d.z * s); m.material.opacity = fall ? 0.8 * (1 - ph) : 0.6; }); }
function confetti(Wd, i, p, t, t0) { const g = Wd.confetti[i]; const u = t - t0; if (u < 0 || u > 3.5) return; g.visible = true; g.position.copy(p);
  g.children.forEach(m => { const d = m.userData.d; const uu = (u + m.userData.r * 0.1) % 3.5; m.position.set(d.x * uu * 1.5, Math.max(0.02, d.y * uu * 1.6 - 2.0 * uu * uu + 0.5), d.z * uu * 1.5); m.rotation.set(uu * 9 + m.userData.r, uu * 7, m.userData.r); }); }
const hop = (t, ph = 0, f = 2.6) => Math.abs(Math.sin((t * f + ph) * Math.PI)) * 0.55;

// ---------- Figuren erzeugen ----------
export function makeCast(scene, Wd) {
  const mk = (spec, s = 1) => { const a = createAvatar(spec); a.rotation.order = 'YXZ'; a.scale.setScalar(s); a.userData.baseFace = spec.face || 'smile'; a.visible = false; scene.add(a); return a; };
  Object.assign(Wd, {
    ich: mk(CAST.ich, 0.88), phil: mk(CAST.philipp, 0.72), philG: mk(grey(CAST.philipp), 0.72), papa: mk(CAST.papa), papaG: mk(grey(CAST.papa)), mama: mk(CAST.mama),
    simon: mk(CAST.simon, SIM), simonG: mk(grey(CAST.simon, 0.45), SIM), pfarrer: mk(CAST.pfarrer), braut: mk(CAST.braut), braeut: mk(CAST.braeutigam), braeutG: mk(grey(CAST.braeutigam)),
    oma: mk(grey(CAST.oma)), nase: mk(CAST.nase), naseG: mk(grey(CAST.nase)),
  });
  Wd.simon.userData.baseFace = Wd.simonG.userData.baseFace = 'baby';
  // Hund der Oma (verstaubt)
  Wd.dog = createDog({ fur: 0xb0a898, belly: 0xd8d0c4, collar: 0x8a8a8a }); Wd.dog.scale.setScalar(0.9); Wd.dog.visible = false; scene.add(Wd.dog);
  // Taube (Wellensittich-Modell, grau umgefärbt)
  Wd.pigeon = createBudgie({}); Wd.pigeon.traverse(o => { if (o.isMesh && o.material && o.material.color) { o.material = o.material.clone(); const c = o.material.color.getHex(); o.material.color.set(c === 0xe8a040 ? 0xe8a040 : (o.material.color.r > 0.8 ? 0xd8d8e0 : 0x8a8f9a)); } }); Wd.pigeon.scale.setScalar(1.3); Wd.pigeon.visible = false; scene.add(Wd.pigeon);
  // Bank-Leute (nah, voll modelliert, entsättigt): Plätze 2..13 außer den Hauptfiguren
  Wd.benchG = []; for (let i = 0; i < 14; i++) Wd.benchG.push([0, 1, 2, 3, 4].includes(i) ? null : mk(grey(extraSpec(i + 60))));
  // Stadt-Leute (bunt)
  Wd.adults = [...Array(18)].map((_, i) => mk(extraSpec(i + 3)));
  Wd.kids = [...Array(4)].map((_, i) => mk(extraSpec(i + 40), 0.8));
  Wd.people = [Wd.ich, Wd.phil, Wd.philG, Wd.papa, Wd.papaG, Wd.mama, Wd.simon, Wd.simonG, Wd.pfarrer, Wd.braut, Wd.braeut, Wd.braeutG, Wd.oma, Wd.nase, Wd.naseG, ...Wd.benchG.filter(Boolean), ...Wd.adults, ...Wd.kids];
}

// ---------- Bausteine der Szenen ----------
const CROWD = [ // Laufwege auf dem Platz (nie durch die Hauptfiguren-Ecke bei x 3..8, z 9..12)
  [V(-14, Y, 9), V(-6, Y, 15.5), 9], [V(15, Y, 15), V(10, Y, -3), 9], [V(-12, Y, -6), V(-3, Y, -10), 8], [V(15, Y, -10), V(9, Y, -15), 8],
  [V(-16, Y, 2), V(-10, Y, -4), 7], [V(-2, Y, 18), V(1, Y, 14), 6], [V(12.5, Y, 4), V(16, Y, 9), 6], [V(-15, Y, -14), V(-9, Y, -17), 8],
  [V(2, Y, -6), V(7, Y, -9), 6], [V(-7, Y, 6), V(-6.5, Y, -2), 7], [V(9, Y, 1.5), V(12, Y, -6), 7], [V(-1, Y, 22), V(3, Y, 30), 8, PROM_Y],
];
/** mode: 'walk' | 'freeze' | 'hop' | 'dance' ; tf: Zeitpunkt, ab dem eingefroren ist (Pose von dort) */
function crowd(Wd, t, mode, tf = 0, n = 12) {
  const A = Wd.adults;
  CROWD.slice(0, n).forEach(([a, b, d, y], i) => { const av = A[i]; const tt = mode === 'walk' ? t : tf; const k = ping(tt / d + i * 0.23); const p = a.clone().lerp(b, k); if (y != null) p.y = y;
    place(av, p, dirTo(a, b) + (ping(tt / d + i * 0.23 + 0.001) < k ? Math.PI : 0)); pose(av, { walk: tt * 7, amp: mode === 'walk' || mode === 'freeze' ? 0.45 : 0 });
    if (mode === 'hop') { av.position.y += hop(t, i * 0.13); pose(av, {}); armsUp(av, 0.5 + 0.5 * Math.abs(Math.sin(t * 8 + i))); av.userData.setFace('grin'); }
    if (mode === 'dance') { pose(av, {}); av.position.y += hop(t, i * 0.31, 2.1) * 0.6; armsUp(av, 1.6 + 0.9 * Math.sin(t * 9 + i)); av.rotation.y += Math.sin(t * 3 + i) * 0.6; av.userData.setFace(i % 2 ? 'grin' : 'smile'); }
    if (mode === 'freeze') av.userData.setFace(['nervous', 'scared', 'nervous'][i % 3]); });
  // zwei Grüppchen am Rand
  [[12, V(-12.6, Y, 12.2), 0.9], [13, V(-11.5, Y, 13.0), -2.2], [14, V(14.6, Y, -1.5), -1.4], [15, V(13.7, Y, -2.3), 0.8]].forEach(([i, p, ry]) => { const av = A[i]; place(av, p, ry);
    if (mode === 'hop') { av.position.y += hop(t, i * 0.2); armsUp(av, 0.7); av.userData.setFace('grin'); } else if (mode === 'dance') { av.position.y += hop(t, i * 0.37, 2.1) * 0.6; armsUp(av, 2.0 + 0.6 * Math.sin(t * 9 + i)); av.userData.setFace('grin'); } else if (mode === 'freeze') av.userData.setFace('nervous'); });
}
/** Bank: verstaubte Leute auf den Plätzen. opt: {papa, phil, braeut, oma, nase, standT} */
function benchPeople(Wd, t, opt = {}) {
  const seatAv = (av, i) => { sitOn(av, SEATS[i], Math.PI / 2); av.userData.arms.forEach(a => a.rotation.x = -0.25); av.userData.setFace('nervous'); };
  const standK = (i) => opt.standT == null ? 0 : smooth(opt.standT + i * 0.035, opt.standT + i * 0.035 + 0.3, t);
  const doSeat = (av, i) => { const k = standK(i); if (k <= 0) { seatAv(av, i); return; }
    const s = av.scale.x, sp = SEATS[i]; place(av, V(sp.x + 0.35 * k, sp.y - 0.46 + (k < 1 ? -0.0 : 0) - (1 - k) * (2 * SK * s - 0.17 * s - 0.46) * 0, sp.z), Math.PI / 2);
    av.position.y = THREE.MathUtils.lerp(sp.y - 2 * SK * s + 0.17 * s, sp.y - 0.46, k); av.userData.legs.forEach(l => l.rotation.x = -1.57 * (1 - k)); armsUp(av, 2.4 * k); av.userData.setFace(k > 0.6 ? 'grin' : 'shocked'); };
  if (opt.papa !== false) doSeat(Wd.papaG, 0);
  if (opt.oma) { doSeat(Wd.oma, 2); if (standK(2) <= 0) { place(Wd.dog, V(SEATS[2].x + 0.9, PLAZA_Y, SEATS[2].z + 0.1), Math.PI / 2 + 0.4); animalPose(Wd.dog, { earsDown: 1 }, 0); } }
  if (opt.braeut) doSeat(Wd.braeutG, 3);
  if (opt.nase) doSeat(Wd.naseG, 4);
  if (opt.phil) doSeat(Wd.philG, 1);
  Wd.benchG.forEach((av, i) => { if (av) doSeat(av, i); });
  Wd.lodPeople.forEach(g => { const i = g.userData.i, sp = g.userData.seat; const k = standK(i); g.visible = true;
    g.position.set(sp.x + 0.35 * k, THREE.MathUtils.lerp(sp.y - 2 * SK + 0.17, sp.y - 0.46, k), sp.z); g.rotation.set(0, Math.PI / 2, 0); g.userData.legs.forEach(l => l.rotation.x = -1.57 * (1 - k)); });
}
/** Simon auf dem Turm. o: {mega: 0..1 (Megafon am Mund), look: Kopf-Yaw, lookX, face, talk} */
function simonTop(Wd, t, o = {}) {
  const s = Wd.simon; sitOn(s, P.simTop, 0); s.userData.legs.forEach((l, i) => l.rotation.x = -1.05 + Math.sin(t * 1.3 + i * 2) * 0.12);   // Beine baumeln
  const u = s.userData; u.setFace(o.face || 'baby'); u.head.rotation.y = o.look || 0; u.head.rotation.x = o.lookX ?? 0.18;
  const k = o.mega || 0; u.arms[1].rotation.x = THREE.MathUtils.lerp(-0.55, -2.15, k); u.arms[1].rotation.z = THREE.MathUtils.lerp(0.1, -0.45, k); u.arms[0].rotation.x = -0.5; u.arms[0].rotation.z = -0.1;
  const m = Wd.megaS; m.visible = true; m.scale.setScalar(SIM * 0.55);
  const rest = handPt(s, 1), mouth = headPt(s, 0, 0.35, 0.95); m.position.lerpVectors(rest, mouth, ease(k)); s.updateMatrixWorld(true);
  m.rotation.set(THREE.MathUtils.lerp(-0.9, -0.25, k), (o.look || 0) * k, 0);
}
/** Erzähler + Philipp an ihrem Platz. o: {hold, phFace, ichFace, zap} */
function duo(Wd, t, o = {}) {
  const I = Wd.ich, F = Wd.phil; place(I, P.ich, o.ichRy ?? 0.25); place(F, P.phil, o.phRy ?? -0.3);
  I.userData.setFace(o.ichFace || 'nervous'); F.userData.setFace(o.phFace || 'grin');
  I.userData.arms.forEach(a => a.rotation.z = 0); I.userData.arms[0].rotation.z = -0.04; I.userData.arms[1].rotation.z = 0.04;
  if (o.zap) { const z = o.zap; F.userData.torso.rotation.z = Math.sin(t * 11) * 0.12 * z; F.userData.head.rotation.y = Math.sin(t * 7) * 0.4 * z; F.userData.arms[0].rotation.x = Math.sin(t * 9) * 0.9 * z; F.userData.arms[1].rotation.x = Math.sin(t * 9 + 2) * 0.9 * z; F.position.y += Math.abs(Math.sin(t * 6)) * 0.08 * z; }
  if (o.hold) { const h = o.hold; I.userData.arms[1].rotation.x = -0.25 * h; I.userData.arms[1].rotation.z = 0.42 * h; F.userData.arms[0].rotation.x = -0.25 * h; F.userData.arms[0].rotation.z = -0.5 * h; }
}

// ---------- Szenen ----------
export function stageFrame(Wd, t) {
  const out = { mode: 'day', shake: 0, flash: 0, sep: 0 };
  Wd.people.forEach(a => { a.visible = false; reset(a); });
  [Wd.dog, Wd.pigeon, Wd.tear, Wd.megaS, Wd.megaL, Wd.apple, ...Wd.puffs, ...Wd.dust, ...Wd.confetti, ...Wd.lodPeople].forEach(o => o.visible = false);
  Wd.wedding.visible = false; Wd.market.visible = t >= C.market && t < C.room + 100 && t >= C.market;
  Wd.bus.visible = true; Wd.bus.position.set(-40, 0, 41.5 + 1.6 * 0); Wd.bus.rotation.set(0, 0, 0);
  Wd.curtain.position.x = -0.6; Wd.curtain.scale.x = 1;
  const busX = t < C.wed ? THREE.MathUtils.lerp(-34, 40, ((t * 0.12) % 1)) : -70; Wd.bus.position.set(busX, 0, 43.2);
  Wd.lodPeople.forEach(g => g.visible = false);

  // ---------- S0–S9: Hook, Regel, Hüpfen ----------
  if (t < C.wed) {
    simonTop(Wd, t, { mega: t < C.raise ? 0 : smooth(C.raise, C.raise + 0.6, t), look: t > C.zuck && t < C.ploff4 + 0.6 ? -0.45 * smooth(C.zuck, C.zuck + 0.25, t) : 0, lookX: t > C.zuck && t < C.ploff4 + 0.6 ? 0.42 : 0.18 });
    if (t >= C.hup - 0.4) simonTop(Wd, t, { mega: 1 - smooth(E(7) + 0.2, E(7) + 0.7, t) });
    const hopping = t >= C.hup;
    crowd(Wd, t, hopping ? 'hop' : t < C.freeze0 ? 'walk' : 'freeze', C.freeze0);
    benchPeople(Wd, t, { oma: true, nase: t >= C.ploff4 + 0.1 });
    // Nase-Mann: steht steif, kratzt sich (zuckt) -> Ploff -> Bank
    if (t < C.ploff4 + 0.1) { const n = Wd.nase; place(n, P.nose0, -0.5); n.userData.setFace(t > C.zuck ? 'nervous' : 'smile'); if (t > C.zuck) { n.userData.arms[1].rotation.x = -2.3 * smooth(C.zuck, C.zuck + 0.15, t); n.userData.arms[1].rotation.z = 0.5; } }
    puff(Wd, 0, P.nose0.clone().add(V(0, 0.9, 0)), t, C.ploff4, 0.8); puff(Wd, 1, SEATS[4].clone().add(V(0.2, 0.3, 0)), t, C.ploff4 + 0.08, 0.8);
    if (hopping) { Wd.bus.position.x = THREE.MathUtils.lerp(-8, 8, clamp01((t - S(8)) / (E(9) - S(8) + 0.5))); Wd.bus.position.y = hop(t, 0, 2.6) * 1.4; Wd.bus.rotation.z = Math.sin(t * Math.PI * 2.6) * 0.04; }
    if (t > C.zuck && t < C.ploff4 + 0.5) out.shake = 0;
    return out;
  }
  // ---------- S10–S11: Hochzeit vor dem Portal ----------
  if (t < C.bench) {
    Wd.wedding.visible = true; simonTop(Wd, t, { mega: 0, look: t > C.kiss && t < C.ploffG + 0.5 ? 0 : 0, lookX: t > C.kiss - 0.1 ? 0.6 : 0.25 });
    const az = P.arch.z; place(Wd.pfarrer, V(0, Y, az - 1.0), 0); Wd.pfarrer.userData.arms[1].rotation.x = -1.2; Wd.pfarrer.userData.arms[0].rotation.x = -1.2; Wd.pfarrer.userData.setFace(t > C.ploffG ? 'shocked' : 'smile');
    const br = Wd.braut; place(br, V(-0.75, Y + 0.04, az + 0.3), 1.2); br.userData.setFace(t > C.ploffG ? 'shocked' : 'smile');
    if (t < C.ploffG) { const g = Wd.braeut; place(g, V(0.75, Y + 0.04, az + 0.3), -1.2); g.userData.setFace('grin'); const k = smooth(C.kiss, C.kiss + 0.35, t); g.userData.torso.rotation.x = 0.35 * k; g.position.x -= 0.15 * k; }
    puff(Wd, 0, V(0.75, Y + 1.0, az + 0.3), t, C.ploffG); puff(Wd, 1, SEATS[3].clone().add(V(0.2, 0.3, 0)), t, C.ploffG + 0.06, 0.8);
    // Gäste auf den Stühlen
    let k = 0; for (let row = 0; row < 4; row++) [-1, 1].forEach(sd => { for (let c = 0; c < 3; c++) { if ((row + c + (sd > 0 ? 1 : 0)) % 2) continue; const a = Wd.adults[k++]; if (!a) return; sitOn(a, V(sd * (1.6 + c * 1.45), Y + 0.46, az + 3.2 + row * 1.6 - 0.04), Math.PI); a.userData.setFace(t > C.ploffG + 0.1 ? 'shocked' : 'smile'); } });
    benchPeople(Wd, t, { oma: true, nase: true, braeut: t >= C.ploffG });
    return out;
  }
  // ---------- S12–S14: Die Bank bis zum Bahnhof, Papa ----------
  if (t < C.walk15) {
    simonTop(Wd, t, {}); crowd(Wd, t, 'walk', 0, 8); benchPeople(Wd, t, { oma: true, nase: true, braeut: true });
    dust(Wd, 0, SEATS[0].clone().add(V(0.1, -0.2, 0)), t);
    return out;
  }
  // ---------- S15–S18: Denkmal, Mama, Philipp zappelt ----------
  if (t < C.room) {
    const frz = t >= C.raise18 + 0.5;
    simonTop(Wd, t, { mega: smooth(C.raise18, C.raise18 + 0.5, t) });
    crowd(Wd, t, frz ? 'freeze' : 'walk', C.raise18 + 0.5, 11); benchPeople(Wd, t, { oma: true, nase: true, braeut: true });
    duo(Wd, t, { zap: t < C.raise18 + 0.3 ? 1 : 0.15, hold: smooth(C.raise18 + 0.15, C.raise18 + 0.45, t), ichFace: t > C.raise18 ? 'nervous' : 'nervous', phFace: t > C.raise18 + 0.3 ? 'nervous' : 'grin' });
    if (t < S(17)) { Wd.phil.visible = t > S(16) + 0.6; }
    // Taube landet auf dem Kopf (S15)
    if (t < S(16) + 0.3) { const hp = headPt(Wd.ich, 0, 1.15, 0); const k = smooth(S(15), S(15) + 0.7, t); const p = hp.clone().add(V(-2.2 * (1 - k), 1.6 * (1 - k), 1.0 * (1 - k))); place(Wd.pigeon, p, 2.4); animalPose(Wd.pigeon, { flap: k < 1 ? 1 : 0, look: 0.4 * Math.sin(t * 4) }, t); }
    // Mama tätschelt den Kopf (S16)
    if (t >= S(16) - 0.4 && t < S(17)) { const m = Wd.mama; place(m, P.mama, dirTo(P.mama, P.ich) + 0.7); m.userData.setFace('smile'); const pat = smooth(C.mamaPat - 0.3, C.mamaPat, t); m.userData.arms[1].rotation.x = -2.1 * pat + Math.sin(t * 14) * 0.12 * pat; m.userData.torso.rotation.x = 0.12 * pat; }
    return out;
  }
  // ---------- S19–S22: Kinderzimmer (heimlich) ----------
  if (t < C.market) { out.mode = 'room'; roomScene(Wd, t, out); return out; }
  // ---------- S23–S31: Markttag, Einfrieren, Schluckauf, Bank ----------
  if (t < C.call) {
    if (t >= C.flash && t < C.flashEnd) { out.mode = 'room'; out.sep = 0.85; roomScene(Wd, C.jump - 0.25 + (t - C.flash) * 0.9, out); return out; }
    const frz = t >= C.freeze;
    simonTop(Wd, t, { mega: smooth(C.freeze - 0.6, C.freeze - 0.1, t) * (1 - smooth(E(24) + 0.15, E(24) + 0.6, t)), look: t > C.turn ? 0.42 * smooth(C.turn, C.turn + 0.9, t) : 0, lookX: t > C.turn ? 0.18 + 0.3 * smooth(C.turn, C.turn + 0.9, t) : 0.18 });
    crowd(Wd, t, frz ? 'freeze' : 'walk', C.freeze, 12);
    benchPeople(Wd, t, { oma: true, nase: true, braeut: true, phil: t >= C.ploffP + 0.08 });
    const hk = t >= C.hick && t < C.hick + 0.18 ? Math.sin((t - C.hick) / 0.18 * Math.PI) : 0;
    duo(Wd, t, { zap: frz ? 0 : 0.6, hold: frz ? 1 : 0.3, ichFace: t > C.hick ? (t > C.ploffP ? 'cry' : 'scared') : 'nervous', phFace: t > S(25) ? 'shocked' : 'grin' });
    if (t >= C.ploffP) { Wd.phil.visible = false; Wd.ich.userData.arms[1].rotation.set(-0.5, 0, 0.45); }
    if (hk) { Wd.phil.position.y += 0.12 * hk; Wd.phil.userData.head.rotation.x = -0.15 * hk; }
    if (t > S(25) && t < C.hick) Wd.phil.userData.head.rotation.x = Math.sin(t * 30) * 0.03;
    puff(Wd, 0, P.phil.clone().add(V(0, 0.7, 0)), t, C.ploffP, 0.8); puff(Wd, 1, SEATS[1].clone().add(V(0.2, 0.2, 0)), t, C.ploffP + 0.06, 0.7);
    // Apfel bleibt in der Luft hängen (Stand OBST)
    if (frz) { Wd.apple.visible = true; Wd.apple.position.set(13.6, Y + 1.9, -4.0); } else if (t > C.market) { Wd.apple.visible = true; const u = (t - C.market) % 0.9; Wd.apple.position.set(13.6, Y + 1.5 + Math.sin(u / 0.9 * Math.PI) * 0.6, -4.0); }
    if (t > C.ploffP + 0.5) { Wd.tear.visible = true; const k = ((t - C.ploffP) % 0.8) / 0.8; Wd.tear.position.copy(headPt(Wd.ich, 0.2, 0.62 - 0.4 * k, 0.66)); }
    return out;
  }
  // ---------- S32–S37: Megafon, Befreiung, Hände runter ----------
  if (t < C.party) {
    crowd(Wd, t, 'freeze', C.freeze, 12);
    const I = Wd.ich; place(I, P.ich, t < C.give ? 2.6 : 3.14); I.userData.setFace(t < C.stand ? 'angry' : 'grin');
    // Erzähler spricht (Mund) bei seinen Befehlen
    const talk = (a, b) => t > a && t < b - 0.06 && Math.floor((t - a) * 7.5) % 2 === 0;
    const sk = t < C.give && talk(W(32, 'Simon'), E(32)) || talk(S(34), E(34)) || talk(S(36), E(36)) || talk(S(37), E(37)); I.userData.setMouthOpen(sk);
    const papaUp = t >= C.papa;
    benchPeople(Wd, t, { papa: !papaUp, oma: true, nase: true, braeut: true, phil: !papaUp, standT: C.stand });
    if (papaUp) { const pp = Wd.papa, k = smooth(C.papa, C.papa + 0.35, t); place(pp, V(SEATS[0].x + 0.6, Y, SEATS[0].z + 0.2), Math.PI / 2 + 0.3); pp.userData.setFace('grin');
      const ph = Wd.phil; const kj = smooth(C.papa + 0.3, C.papa + 0.8, t); place(ph, V(SEATS[0].x + 1.4 - 0.55 * kj, Y + 0.5 * Math.sin(kj * Math.PI) + 0.55 * kj, SEATS[0].z + 0.3), -Math.PI / 2 - 0.3); ph.userData.setFace('grin');
      pp.userData.arms.forEach(a => { a.rotation.x = -1.3 * kj; }); pp.userData.arms[0].rotation.z = 0.35 * kj; pp.userData.arms[1].rotation.z = -0.35 * kj; armsUp(ph, 1.2 * kj);
      dust(Wd, 0, SEATS[0].clone().add(V(0.6, -0.4, 0.2)), t, 1, true); puff(Wd, 2, SEATS[0].clone().add(V(0.5, 0.4, 0.2)), t, C.papa, 0.9); }
    else dust(Wd, 0, SEATS[0].clone().add(V(0.1, -0.2, 0)), t);
    // Simon
    if (t < C.jumpDown) { simonTop(Wd, t, { mega: 1, look: 0.42, lookX: 0.48, face: t > C.flinch ? 'baby' : 'baby' }); if (t > C.flinch) Wd.simon.userData.torso.rotation.x = -0.12 * Math.sin(clamp01((t - C.flinch) / 0.35) * Math.PI); }
    else simonGround(Wd, t, out);
    // Megafon: in den Händen des Erzählers ab inHands
    if (t >= C.inHands) { const m = Wd.megaL; m.visible = true; m.scale.setScalar(0.9); I.userData.arms.forEach(a => { a.rotation.x = -1.35; }); I.userData.arms[0].rotation.z = 0.32; I.userData.arms[1].rotation.z = -0.32;
      const mp = headPt(I, 0, 0.35, 1.0); m.position.copy(mp); m.rotation.set(t > S(34) ? -0.35 : 0.1, I.rotation.y, 0); }
    if (t > C.ploffS - 0.02) puff(Wd, 3, Wd.simon.position.clone().add(V(0, 6, 0)), t, C.ploffS, 7);
    return out;
  }
  // ---------- S38–S39: Party – außer Simon ----------
  crowd(Wd, t, 'dance', 0, 12); confetti(Wd, 0, V(2, Y, 6), t, C.party); confetti(Wd, 1, V(-6, Y, -6), t, C.party + 0.4);
  const I = Wd.ich; place(I, P.ich.clone().add(V(0, hop(t, 0, 2.2) * 0.7, 0)), 2.8); I.userData.setFace('grin'); armsUp(I, 2.2 + 0.4 * Math.sin(t * 10));
  const pp = Wd.papa; place(pp, V(1.6, Y, 12.2), 2.9); pp.userData.setFace('grin'); armsUp(pp, 1.6 + 0.5 * Math.sin(t * 8));
  const ph = Wd.phil; place(ph, V(3.1, Y + hop(t, 0.5, 2.6) * 0.8, 13.0), 2.7); ph.userData.setFace('grin'); armsUp(ph, 2.4);
  const mm = Wd.mama; place(mm, V(7.4, Y, 12.6), -2.8); mm.userData.setFace('grin'); armsUp(mm, 1.8 + 0.4 * Math.sin(t * 9 + 1));
  // Simon sitzt auf der Bank (verstaubt), blinzelt zum ersten Mal
  const sg = Wd.simonG; sitOn(sg, V(BENCH_X, PLAZA_Y + 0.46, 13.5), Math.PI / 2); sg.userData.arms.forEach(a => a.rotation.x = -0.3); sg.userData.setFace(t > C.blink && t < C.blink + 0.25 ? 'babyblink' : 'babycry');
  dust(Wd, 1, V(BENCH_X + 1, PLAZA_Y + 1, 13.5), t, 6);
  return out;
}
/** Simon springt vom Turm, kniet vor dem Erzähler, legt das Megafon in seine Hände, steht auf, Hände hoch/runter */
function simonGround(Wd, t, out) {
  const s = Wd.simon, u = s.userData; const m = Wd.megaS; m.scale.setScalar(SIM * 0.55);
  const front = V(P.ich.x + 0.6, Y, P.ich.z - 13.0);             // Standplatz vor dem Erzähler (frei vom Brunnen)
  if (t < C.land) { // Sprung: vom Turm in einem Bogen herunter
    const k = clamp01((t - C.jumpDown) / (C.land - C.jumpDown)); const a = P.simTop.clone().add(V(0, -2 * SK * SIM + 0.17 * SIM, 0)); const p = a.lerp(front, k); p.y += Math.sin(k * Math.PI) * 4 - 0;
    place(s, p, 0); u.legs.forEach(l => l.rotation.x = -0.6 * (1 - k)); armsUp(s, 2.6); u.setFace('baby');
    m.visible = true; m.position.copy(handPt(s, 1)); m.rotation.set(-1.2, 0, 0); return; }
  const tl = t - C.land; if (tl < 0.3) out.shake = 1 - tl / 0.3;
  if (t < C.stand) { // knien + Megafon übergeben
    const kd = smooth(C.give - 0.3, C.give + 0.4, t);              // Bücken
    place(s, front, 0); u.legs.forEach(l => l.rotation.x = -1.57 * kd); s.position.y = Y - (2 * SK * SIM - 0.17 * SIM) * kd; u.torso.rotation.x = 0.55 * kd; u.head.rotation.x = 0.3 * kd;
    u.arms[1].rotation.x = -0.5 - 0.95 * kd; u.arms[0].rotation.x = -0.3; u.setFace('baby');
    if (t < C.inHands) { const hp = handPt(s, 1); const ip = headPt(Wd.ich, 0, 0.35, 1.0); const kk = smooth(C.give, C.inHands, t); m.visible = true; m.position.lerpVectors(hp, ip, kk * kk); m.scale.setScalar(THREE.MathUtils.lerp(SIM * 0.55, 0.9, kk)); m.rotation.set(-0.9 + 0.9 * kk, Math.PI * kk, 0); }
    return; }
  // stehen, Hände hoch (S36), Hände runter (S37) -> Ploff
  if (t > C.ploffS + 0.15) return;
  place(s, front, 0); const st = smooth(C.stand, C.stand + 0.5, t); u.legs.forEach(l => l.rotation.x = -1.57 * (1 - st)); s.position.y = Y - (2 * SK * SIM - 0.17 * SIM) * (1 - st); u.torso.rotation.x = 0.55 * (1 - st);
  const up = smooth(C.up, C.up + 0.35, t), dn = smooth(C.down, C.down + 0.25, t); armsUp(s, 2.7 * up * (1 - dn)); u.setFace(t > C.down + 0.2 ? 'babycry' : 'baby');
}
function roomScene(Wd, t, out) {
  const I = Wd.ich, F = Wd.phil; place(I, P.roomIch, Math.PI / 2 - 0.6); place(F, P.roomPhil, -Math.PI / 2 + 0.6);
  Wd.curtain.position.x = THREE.MathUtils.lerp(-0.6, 0.85, smooth(C.curtain, C.curtain + 0.6, t));
  F.userData.setFace('grin'); I.userData.setFace('smile');
  if (t < C.curtain + 0.6) { F.userData.arms[1].rotation.x = -1.7; F.userData.torso.rotation.y = 0.5; }
  const callT = W(20, 'Simon'); F.userData.setMouthOpen(t > callT && t < E(20) - 0.06 && Math.floor((t - callT) * 7.5) % 2 === 0);
  if (t > callT) { F.userData.arms[1].rotation.x = -2.5; F.userData.arms[1].rotation.z = 0.3; F.position.y += hop(t, 0, 2.2) * 0.25; }
  const j = clamp01((t - C.jump) / 0.55); if (j > 0 && j < 1) { I.position.y += Math.sin(j * Math.PI) * 0.85; armsUp(I, 2.4 * Math.sin(j * Math.PI)); I.userData.setFace('shocked'); }
  if (t > C.jump + 0.55) { I.userData.setFace('grin'); F.userData.setFace('grin'); }
  if (t > S(22) + 0.3) { I.userData.head.rotation.y = -0.6; F.userData.head.rotation.y = 0.6; }
}
