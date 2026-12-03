// Staging Glückszahl: alle Zeiten aus plan/timeline.json (Satz-/Wortzeiten der echten Stimme)
import * as THREE from 'three';
import { S, E, W, DUR } from './timeline.js';
import { pose } from './avatar.js';
import { V, PLAZA_Y, STAGE, STAGE_Y, WHEEL_C, WHEEL_R, GULLY, FOUNT, FD, F_WATER, Z0, KITCHEN, HOSP, BAKERY_TABLE, PUDDLE, luckTex, luckState } from './world.js';
import { smooth, clamp01, ease } from './assets.js';

export const C = {};
const Y = PLAZA_Y;
// Orte (Weltkoordinaten), von shots.js mitbenutzt
export const P = {
  potWoman: V(10.2, Y, -16.6), potFrom: V(10.2, 7.25, -17.5), tripMan: V(4.6, Y, -11.5),
  baecker: V(-4.5, Y, -17.95), basket: V(-4.5, Y, -17.0), kundeA: V(-4.4, Y, -16.0), kundeB: V(-2.3, Y, -16.6),
  kev0: V(-5.5, Y, 4.2), kev1: V(2.6, Y, 6.2), puddle: PUDDLE,
  nilsF: V(6.0, Y, 2.45), omaF: V(7.05, Y, 2.55),
  nilsT: V(-3.3, Y, -16.75), table: BAKERY_TABLE,
  kOma: V(KITCHEN.x - 0.9, 0, KITCHEN.z + 1.55), kNils: V(KITCHEN.x + 0.25, 0, KITCHEN.z + 1.45), kBucket: V(KITCHEN.x + 0.6, 0, KITCHEN.z + 0.4), kBucket2: V(KITCHEN.x + 1.05, 0, KITCHEN.z + 0.75), kTin: V(KITCHEN.x - 0.45, 0.835, KITCHEN.z + 0.75),
  kevStage: V(-10.7, STAGE_Y, -0.1), ansager: V(-13.7, STAGE_Y, 0.2), kevFall: V(-10.2, STAGE_Y, 0.75),
  omaFest: V(2.4, Y, Z0), nilsFest: V(4.6, Y, 2.7), nilsJump: V(1.0, Y, Z0),
  roof: V(-24.6, 0, 5.0), hChair: V(HOSP.x - 1.0, 0, HOSP.z + 0.2),
};
export function computeCues() {
  Object.assign(C, {
    pot: W(1, 'Glück') - 0.1, catch: W(1, 'hoch') - 0.15, trip: S(2) - 0.05,
    bakery: S(3) - 0.04, gift: W(3, 'umsonst') - 0.1,
    kevin: S(4) - 0.04, bend: W(5, 'findet') + 0.1, coin: W(5, 'Euro') - 0.05,
    nils: S(6) - 0.04, bread: S(8) - 0.04, drop: W(8, 'fällt') - 0.05, land: W(8, 'Marmeladenseite') + 0.1,
    last: S(9) - 0.04, take: W(9, 'letzte') + 0.15, weg: W(9, 'weg'),
    oma: S(10) - 0.04, hug: W(10, 'hält'), tausend: S(11) - 0.04, hoechste: S(12) - 0.04,
    kitchen: S(13) - 0.04, bucket2: S(14) + 0.1, tin: S(15) - 0.04, tinOpen: W(15, 'Keksdose') - 0.2, cookie: W(15, 'Oma'), leer: S(16) - 0.04, photo: W(16, 'leer'),
    fest: S(17) - 0.04, spin: W(17, 'drehte'), win: S(18), k1000: W(19, 'tausend'),
    rel: W(20, 'riss') - 0.12, roll: S(21) - 0.04, stuck: S(22) - 0.04,
    slow0: S(23) - 0.04, slow1: S(28) - 0.04, angry: S(26), alle: S(27) - 0.04,
    jump: S(28) - 0.04, hit: W(29, 'Gullydeckel') + 0.05, landF: W(29, 'Brunnen') - 0.05,
    zahl: S(30) - 0.04, hundert: W(31, 'Hundert') - 0.05, schlag: S(32) - 0.04,
    weint: S(33) - 0.04, flash: S(34) - 0.04, spend: W(34, 'verbraucht'), frueh: S(35) - 0.04,
    roof: S(36) - 0.04, memEnd: S(25) + 0.55, kev2: S(37) - 0.04, drop2: W(38, 'fällt'), land2: W(38, 'Marmeladenseite') + 0.15, wink: Math.min(E(38) + 0.3, DUR() - 0.95),
  });
  // Rad: Rollstrecke so bemessen, dass das Rad genau auf „Gullydeckel“ den Deckel trifft (Zeitlupe während der Erkenntnis)
  const sp = t => (t >= C.slow0 && t < C.slow1 ? 0.08 : t >= C.slow1 ? 1.5 : 1);
  C.speed = sp; C.r0 = C.rel + 0.35;
  let d = 0; for (let t = C.r0; t < C.hit; t += 0.002) d += sp(t) * 0.002; C.dUnit = d;
}
// zurückgelegte „Einheiten“ seit Rollbeginn
function rollDist(t) { if (t <= C.r0) return 0; let d = 0; const t1 = Math.min(t, C.hit); for (let x = C.r0; x < t1; x += 0.004) d += C.speed(x) * 0.004; return d; }
const ROLL_LEN = WHEEL_C.x < GULLY.x ? GULLY.x - WHEEL_C.x : 11;
const STAGE_EDGE = STAGE.x + 2.75;
const LAND = V(6.4, F_WATER + 0.32, Z0 + 0.1);
/** Zustand des Glücksrads zum Zeitpunkt t */
export function wheelState(t) {
  const spin0 = C.spin, spin1 = C.win; const TOT = Math.PI * 2 * 4;
  let ang = 0;
  if (t > spin0) ang = -TOT * (1 - Math.pow(1 - clamp01((t - spin0) / (spin1 - spin0)), 3)); // im Uhrzeigersinn, endet auf Hauptgewinn
  const pos = WHEEL_C.clone(); let tiltX = 0, tiltZ = 0, onStage = true;
  if (t > C.rel) {
    const u = clamp01((t - C.rel) / 0.35); onStage = false;
    pos.y = WHEEL_C.y - (WHEEL_C.y - (STAGE_Y + WHEEL_R)) * u * u; pos.z = WHEEL_C.z + 0.25 * u; tiltZ = -0.08 * Math.sin(Math.PI * u);
    const x = WHEEL_C.x + ROLL_LEN * rollDist(t) / C.dUnit; pos.x = x;
    if (x > STAGE_EDGE) { const k = clamp01((x - STAGE_EDGE) / 0.9); pos.y = STAGE_Y + WHEEL_R - (STAGE_Y - PLAZA_Y) * k * k; }
    if (x > STAGE_EDGE + 0.9) pos.y = PLAZA_Y + WHEEL_R + 0.05 * Math.abs(Math.sin((x - STAGE_EDGE) * 1.7)) * clamp01((x - STAGE_EDGE - 0.9) / 2);
    ang -= (x - WHEEL_C.x) / WHEEL_R;
    tiltX = 0.05 * Math.sin(x * 1.3);
    if (t > C.hit) {   // Sprung über Nils und Oma in den Brunnen
      const k = clamp01((t - C.hit) / (C.landF - C.hit)); const a = V(GULLY.x, PLAZA_Y + WHEEL_R, Z0);
      pos.lerpVectors(a, LAND, k); pos.y = a.y + (LAND.y - a.y) * k + 4 * 4.3 * k * (1 - k);
      ang -= (k * 7.4) / WHEEL_R * 0.8; tiltX = 0.15 * Math.sin(k * 3);
      if (t > C.landF) { const q = ease(clamp01((t - C.landF) / 0.35)); tiltX = -1.2 * q; tiltZ = 0.25 * q; pos.copy(LAND); pos.y = LAND.y + 0.9 * (1 - q) - 0.05 * Math.sin(Math.min(1, (t - C.landF) / 1.2) * Math.PI * 3) * (1 - clamp01((t - C.landF - 1) / 1.5)); }
    }
  }
  return { pos, ang, tiltX, tiltZ, onStage };
}

const dirTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const ping = (u) => { const f = u - Math.floor(u); return Math.floor(u) % 2 ? 1 - f : f; };
function place(av, p, ry) { av.position.copy(p); av.rotation.set(0, ry, 0); av.visible = true; }
function reset(av) { const u = av.userData; u.torso.position.set(0, 0, 0); u.torso.rotation.set(0, 0, 0); u.head.rotation.set(0, 0, 0); av.rotation.set(0, 0, 0); u.setMouthOpen(false); pose(av, {}); u.legs.forEach(l => l.rotation.set(0, 0, 0)); u.arms.forEach(a => a.rotation.set(0, 0, 0)); u.luck.hide = false; u.luck.wob = 0; u.luck.glow = 0; }
function walkTo(av, a, b, t, t0, t1, amp = 0.55, speed = 7) { const k = clamp01((t - t0) / (t1 - t0)); av.position.lerpVectors(a, b, k); av.rotation.y = dirTo(a, b); av.visible = true; pose(av, { walk: k < 1 && k > 0 ? t * speed : null, amp }); return k; }
const handPt = (av, side = 1) => { av.updateMatrixWorld(true); return av.userData.arms[side].localToWorld(V(0, -1.9 * 0.36, 0.12)); };
/** Glückszahl setzen. tc = Zeitpunkt der letzten Änderung (Pop) */
function luck(av, val, tc = -9, state = null) { const L = av.userData.luck; L.val = val; L.tc = tc; L.state = state || luckState(val); }
function fallState(av, base, ry, t, tFall, tUp = null, dir = 'side', dur = 0.32) {
  const s = av.scale.x; let k = 0;
  if (t >= tFall) k = ease(clamp01((t - tFall) / dur));
  if (tUp != null && t >= tUp) k = 1 - ease(clamp01((t - tUp) / 0.28));
  av.position.copy(base); av.rotation.set(0, ry, 0);
  if (dir === 'side') av.rotation.z = Math.PI / 2 * k; else av.rotation.x = (dir === 'front' ? 1 : -1) * Math.PI / 2 * k;
  av.position.y += (dir === 'side' ? 0.36 : 0.18) * s * k;
  av.visible = true; return k;
}
const bend = (av, a) => { const u = av.userData; av.rotation.x += a; u.legs.forEach(l => l.rotation.x -= a); const fw = V(Math.sin(av.rotation.y), 0, Math.cos(av.rotation.y)); av.position.addScaledVector(fw, -0.72 * av.scale.x * Math.sin(a)); };
const armsUp = (av, a = 2.6) => { const u = av.userData; u.arms[0].rotation.z = -a; u.arms[1].rotation.z = a; };
const armsWide = (av, a = 1.35) => { const u = av.userData; u.arms[0].rotation.z = -a; u.arms[1].rotation.z = a; };

export function stageFrame(Wd, t) {
  const out = { mode: 'day', shake: 0, sep: 0, flash: 0 };
  const people = [Wd.nils, Wd.oma, Wd.omaJung, Wd.kevin, Wd.baecker, Wd.ansager, ...Wd.adults];
  people.forEach(a => { a.visible = false; reset(a); });
  [Wd.bread, Wd.splat, Wd.coin, Wd.flowerpot, Wd.roll, Wd.bag, Wd.tin, Wd.bucket, Wd.bucket2, Wd.dropRing, Wd.ladder, Wd.tile, Wd.sunBeam, Wd.confetti, Wd.splash, Wd.sparkle, Wd.screw, ...Wd.drops].forEach(o => { o.visible = false; o.rotation.set(o === Wd.splat || o === Wd.dropRing ? -Math.PI / 2 : 0, 0, 0); });
  Wd.rolls.forEach(r => r.visible = true);
  Wd.updateFountain(t); Wd.updateFerris(t);
  const sc = (a, b) => t >= a && t < b;
  const A = Wd.adults;
  const festOn = t >= C.fest && t < C.roof; Wd.fest.visible = festOn;
  // Rad (auf der Bühne nur beim Stadtfest)
  const ws = wheelState(t); Wd.wheel.visible = festOn; Wd.wheel.position.copy(ws.pos); Wd.wheel.rotation.set(ws.tiltX, 0, ws.tiltZ); Wd.wheelSpin.rotation.z = ws.ang;
  Wd.pointer.rotation.z = (t > C.spin && t < C.win + 0.3) ? 0.35 * Math.abs(Math.sin(ws.ang * 8)) : 0;

  // Stadtleute (Tag): gehen über den Platz
  const crowd = (t0, n = 8, skip = []) => {
    const paths = [[V(-14, Y, 6), V(-6, Y, 10.5), 9], [V(8, Y, 10.5), V(14, Y, -2), 9], [V(-10, Y, -8), V(-2, Y, -12.5), 8], [V(15, Y, -11), V(9, Y, -5), 8],
      [V(-16, Y, 1), V(-11, Y, -6), 7], [V(-3, Y, 11.5), V(4, Y, 9.5), 7], [V(13.5, Y, 7.5), V(18, Y, 3), 6], [V(-20, Y, -14), V(-12, Y, -15.5), 8]];
    paths.slice(0, n).forEach(([a, b, d], i) => { if (skip.includes(i)) return; walkTo(A[i + 10], a, b, ping((t - t0) / d + i * 0.23), 0, 1, 0.45); });
    place(A[18], V(-12.5, Y, 3.2), 0.9); place(A[19], V(-11.6, Y, 3.9), -2.2); A[19].userData.setFace('grin');
    place(A[20], V(15.2, Y, 1.0), -1.4); place(A[21], V(14.2, Y, 0.2), 0.8);
  };

  // ---------- S0–S2: Zahlen über den Köpfen, Blumentopf, Stolpern ----------
  if (t < C.bakery) {
    crowd(0, 8, [3]);
    // Frau unter dem Balkon fängt den Blumentopf (+1)
    const w = A[0]; place(w, P.potWoman, 0.2); luck(w, t >= C.catch ? 413 : 412, C.catch);
    if (t > C.pot - 0.3) { w.userData.setFace(t < C.catch ? 'shocked' : 'grin'); w.userData.head.rotation.x = t < C.catch ? -0.5 : -0.1; }
    if (t > C.pot) { const fp = Wd.flowerpot; fp.visible = true; const u = clamp01((t - C.pot) / (C.catch - C.pot)); const hp = P.potWoman.clone().add(V(0, 1.55, 0.35));
      fp.position.lerpVectors(P.potFrom, hp, u); fp.position.y = P.potFrom.y + (hp.y - P.potFrom.y) * u * u; fp.rotation.z = u * 2.5 * (1 - (t > C.catch ? 1 : 0)); if (t >= C.catch) { fp.position.copy(hp); fp.rotation.z = 0; }
      const g = smooth(C.pot + 0.1, C.catch - 0.05, t); w.userData.arms[0].rotation.x = -2.6 * g; w.userData.arms[1].rotation.x = -2.6 * g; }
    // Mann stolpert („Nie runter“) – Zahl wackelt, bleibt
    const m = A[1]; luck(m, 523); m.userData.setFace(t > C.trip + 0.15 ? 'nervous' : 'smile');
    if (t < C.trip) walkTo(m, P.tripMan.clone().add(V(-2.5, 0, 1.0)), P.tripMan, t, C.trip - 2.2, C.trip, 0.5);
    else { const k = clamp01((t - C.trip) / 0.22) * (1 - clamp01((t - C.trip - 0.45) / 0.3)); place(m, P.tripMan, dirTo(P.tripMan.clone().add(V(-2.5, 0, 1)), P.tripMan) + Math.PI); m.rotation.y = 1.95; m.rotation.x = 0.55 * k; m.userData.arms.forEach(a => a.rotation.x = -1.5 * k);
      m.userData.luck.wob = Math.exp(-(t - C.trip - 0.25) * 3) * (t > C.trip + 0.2 ? 1 : 0); }
    place(A[2], V(14.2, Y, -12.2), 2.6); place(A[3], V(13.3, Y, -13.0), 0.6); A[3].userData.setFace('smile');
  }
  // ---------- S3: Bäckerei ----------
  if (sc(C.bakery, C.kevin)) {
    crowd(3, 8, [2, 7]);
    place(Wd.baecker, P.baecker, 0); Wd.baecker.userData.setFace('smile'); luck(Wd.baecker, 640);
    const ka = A[2]; place(ka, P.kundeA, Math.PI - 0.15); luck(ka, 720); ka.userData.setFace(t > C.gift ? 'grin' : 'smile');
    const kb = A[3]; place(kb, P.kundeB, Math.PI + 0.5); luck(kb, 120); kb.userData.setFace('nervous'); kb.userData.arms[1].rotation.x = -0.8;
    Wd.coin.visible = true; Wd.coin.position.copy(handPt(kb, 1)); Wd.coin.rotation.set(0, 0.5, 0);
    const g = smooth(C.gift - 0.5, C.gift, t); Wd.baecker.userData.arms[1].rotation.x = -1.3 * g; ka.userData.arms[1].rotation.x = -1.1 * smooth(C.gift - 0.1, C.gift + 0.25, t);
    Wd.bag.visible = true; Wd.bag.position.copy(t < C.gift + 0.2 ? handPt(Wd.baecker, 1) : handPt(ka, 1)).add(V(0, -0.1, 0)); Wd.bag.rotation.y = 0.2;
    if (t > C.gift + 0.2) Wd.baecker.userData.setFace('wink');
  }
  // ---------- S4–S5: Kevin, 999, Münze aus der Pfütze ----------
  if (sc(C.kevin, C.nils)) {
    crowd(6, 8, [5]);
    const kv = Wd.kevin; luck(kv, 999); kv.userData.luck.glow = 1; kv.userData.setFace('smirk');
    const stop = P.puddle.clone().add(V(-0.75, 0, -0.3));
    if (t < C.bend) walkTo(kv, P.kev0, stop, t, C.kevin - 0.3, C.bend, 0.5, 6);
    else { place(kv, stop, dirTo(stop, P.puddle)); const g = smooth(C.bend, C.bend + 0.35, t) * (1 - smooth(C.coin + 0.1, C.coin + 0.45, t)); bend(kv, 0.5 * g); kv.userData.arms[1].rotation.x = -1.1 * g - (t > C.coin + 0.3 ? 1.6 * smooth(C.coin + 0.3, C.coin + 0.6, t) : 0); kv.userData.head.rotation.x = 0.3 * g; }
    Wd.coin.visible = true;
    if (t < C.coin - 0.15) { Wd.coin.position.copy(P.puddle).add(V(-0.25, 0.04, -0.05)); Wd.coin.rotation.set(Math.PI / 2, 0, 0); }
    else { Wd.coin.position.copy(handPt(kv, 1)); Wd.coin.rotation.set(0.3, t * 4, 0); if (t > C.coin + 0.3) kv.userData.setFace('grin'); }
  }
  // ---------- S6–S7: Nils, null ----------
  if (sc(C.nils, C.bread)) {
    crowd(9, 8);
    const n = Wd.nils; place(n, P.nilsF, 0.25); n.userData.setFace('nervous'); luck(n, 0); n.userData.arms.forEach(a => { a.rotation.x = -0.35; });
    if (t > S(7)) { n.rotation.y = 0.25 + 0.4 * smooth(S(7), S(7) + 0.6, t); n.userData.head.rotation.x = 0.25; }
  }
  // ---------- S8: Brot auf die Marmeladenseite ----------
  if (sc(C.bread, C.last)) {
    crowd(12, 8, [2, 7]);
    const n = Wd.nils; const ry = 0.35; place(n, P.nilsT, ry); luck(n, 0); n.userData.setFace(t > C.land + 0.1 ? 'grim' : 'smile');
    const b = Wd.bread; b.visible = true; const tableTop = P.table.clone().add(V(0.25, 0.8, 0.1)); const floor = P.nilsT.clone().add(V(0.75, 0.025, 0.15));
    if (t < C.drop) { n.userData.arms[1].rotation.x = -1.2; b.position.copy(handPt(n, 1)).add(V(0, 0.05, 0)); b.rotation.set(0, ry, 0); }
    else { const u = clamp01((t - C.drop) / (C.land - C.drop)); const hp = Wd._bFrom || (Wd._bFrom = handPt(n, 1).add(V(0, 0.05, 0)));
      b.position.lerpVectors(hp, floor, u); b.position.y = hp.y + (floor.y - hp.y) * u * u; b.rotation.set(Math.PI * u, ry + u * 0.6, 0.3 * Math.sin(u * 6));
      n.userData.arms[1].rotation.x = -1.2 + 0.6 * u; n.userData.head.rotation.x = 0.55 * u;
      if (u >= 1) { b.rotation.set(Math.PI, ry + 0.6, 0); b.position.y = floor.y; Wd.splat.visible = true; Wd.splat.position.copy(floor).setY(PLAZA_Y + 0.021); Wd.splat.scale.setScalar(0.4 + 0.6 * clamp01((t - C.land) / 0.15)); } }
    place(Wd.baecker, P.baecker, 0.3); luck(Wd.baecker, 640);
  } else Wd._bFrom = null;
  // ---------- S9: Das letzte Brötchen ist weg ----------
  if (sc(C.last, C.oma)) {
    crowd(15, 8, [2, 7]);
    place(Wd.baecker, P.baecker, 0); luck(Wd.baecker, 640);
    Wd.rolls.forEach((r, i) => r.visible = i === 1 && t < C.take);
    const kc = A[4]; luck(kc, 455); kc.userData.setFace('smile');
    const kp = P.basket.clone().add(V(0.15, 0, 0.75));
    if (t < C.take + 0.3) { place(kc, kp, Math.PI); kc.userData.arms[1].rotation.x = -1.3 * smooth(C.take - 0.4, C.take, t); if (t > C.take) { Wd.roll.visible = true; Wd.roll.position.copy(handPt(kc, 1)); } }
    else { walkTo(kc, kp, kp.clone().add(V(-3.2, 0, 1.6)), t, C.take + 0.3, C.take + 2.3, 0.5); if (t > C.take + 0.9) kc.visible = false; kc.userData.arms[1].rotation.x = -0.9; Wd.roll.visible = true; Wd.roll.position.copy(handPt(kc, 1)); }
    const n = Wd.nils; luck(n, 0); const np0 = V(-1.6, Y, -14.6), np1 = P.basket.clone().add(V(0.95, 0, 0.3));
    const k = walkTo(n, np0, np1, t, C.last, C.weg - 0.1, 0.55); if (k >= 1) n.rotation.y = -Math.PI / 2; n.userData.setFace(t > C.weg ? 'grim' : 'smile');
    if (t > C.weg + 0.1) { const u = Wd.baecker.userData; const g = smooth(C.weg + 0.1, C.weg + 0.4, t); u.arms[0].rotation.z = -0.9 * g; u.arms[1].rotation.z = 0.9 * g; u.setFace('nervous'); n.userData.head.rotation.x = 0.35; }
  }
  // ---------- S10–S12: Oma ----------
  if (sc(C.oma, C.kitchen)) {
    crowd(18, 8);
    const n = Wd.nils, o = Wd.oma; luck(n, 0); luck(o, 1000);
    place(n, P.nilsF, 0.15); n.userData.setFace(t > C.hug ? 'smile' : 'nervous');
    const k = walkTo(o, V(9.6, Y, 4.6), P.omaF, t, C.oma - 0.3, C.hug, 0.45, 6); o.userData.setFace('smile');
    if (k >= 1) { o.rotation.y = -0.35; const g = smooth(C.hug, C.hug + 0.4, t); o.userData.arms[0].rotation.z = -1.25 * g; o.userData.arms[0].rotation.x = -0.35 * g; n.userData.head.rotation.y = 0.35 * g; n.userData.head.rotation.x = -0.15 * g; }
    if (t > C.hoechste) { // Leute drehen sich ehrfürchtig nach ihr um
      [[A[5], V(9.8, Y, 6.2)], [A[6], V(4.4, Y, 5.4)], [A[7], V(11.0, Y, 4.0)], [A[8], V(3.2, Y, 3.8)]].forEach(([a, p], i) => { place(a, p, dirTo(p, P.omaF)); luck(a, [340, 560, 220, 615][i]); a.userData.setFace(i % 2 ? 'shocked' : 'smile'); if (i === 1) { a.userData.arms[1].rotation.x = -1.4; } });
    }
  }
  // ---------- S13–S16: Omas Küche ----------
  if (sc(C.kitchen, C.fest)) {
    out.mode = 'kitchen';
    const n = Wd.nils, o = Wd.oma; luck(n, 0); luck(o, 1000);
    place(o, P.kOma, Math.PI * 0.35); place(n, P.kNils, -0.6); o.userData.setFace('smile'); n.userData.setFace('smile');
    Wd.bucket.visible = true; Wd.bucket.position.copy(P.kBucket);
    // Tropfen fallen im Takt (Decke -> Eimer)
    Wd.drops.forEach((d, i) => { const per = 0.9, ph = ((t + i * per / 3) % per) / per; d.visible = true; d.position.set(P.kBucket.x, 2.78 - (2.78 - 0.3) * ph * ph, P.kBucket.z); d.scale.set(1, 1.4, 1); });
    { const ph = ((t + 0.05) % 0.3) / 0.3; Wd.dropRing.visible = true; Wd.dropRing.position.set(P.kBucket.x, 0.325, P.kBucket.z); Wd.dropRing.scale.setScalar(1 + ph * 2.2); Wd.dropRing.material.opacity = 0.6 * (1 - ph); }
    if (t > C.bucket2 - 0.6) { Wd.bucket2.visible = true; const u = ease(clamp01((t - C.bucket2 + 0.6) / 0.6)); const hand = P.kBucket2.clone().add(V(-0.3, 0.65, 0.2));
      Wd.bucket2.position.lerpVectors(hand, P.kBucket2, u); if (t < C.tin) { place(o, P.kBucket2.clone().add(V(0.65, 0, -0.3)), -1.14); o.userData.torso.rotation.x = 0.45 * (1 - u * 0.2); o.userData.arms[1].rotation.x = -1.0; } }
    Wd.tin.visible = true; Wd.tin.position.copy(P.kTin);
    const open = smooth(C.tinOpen, C.tinOpen + 0.35, t); Wd.tinLid.rotation.z = 1.9 * open; Wd.cookie.visible = t < C.cookie;
    if (t > C.tin) { place(o, P.kOma, 0.95); o.userData.arms[1].rotation.x = -0.9 * open; place(n, P.kNils, -1.1);
      if (t > C.cookie - 0.3) { const g = smooth(C.cookie - 0.3, C.cookie + 0.1, t); o.userData.arms[1].rotation.x = -1.3 * g; n.userData.arms[0].rotation.x = -1.1 * smooth(C.cookie, C.cookie + 0.3, t); } }
    if (t > C.leer) { o.userData.setFace('smile'); if (t > C.photo) { o.rotation.y = 0.95 + 1.6 * smooth(C.photo, C.photo + 0.5, t); o.userData.setFace('nervous'); } }
  }
  // ---------- S17–S19: Stadtfest, Glücksrad, Hauptgewinn ----------
  const festCrowd = (panic = 0) => {
    const spots = [[-15.5, 2.8], [-14.0, 3.6], [-12.5, 3.0], [-11.0, 3.8], [-9.6, 3.0], [-8.2, 3.9], [-13.2, 5.0], [-10.2, 5.2], [-7.0, 2.4], [-16.6, 0.8], [-6.0, 4.6], [-15.0, 6.2], [-17.2, -3.8], [-6.6, -4.4], [8.0, 4.8], [10.6, 5.0], [12.2, 3.6], [-3.0, 6.0]];
    spots.forEach(([x, z], i) => { const a = A[i]; const p = V(x, Y, z); place(a, p, dirTo(p, i < 14 ? V(-12, Y, -1) : V(-2, Y, 0))); luck(a, 80 + ((i * 151 + 37) % 820));
      if (panic > 0) { a.userData.setFace(i % 3 ? 'scared' : 'shocked'); const g = panic; a.userData.arms[0].rotation.z = -2.2 * g; a.userData.arms[1].rotation.z = 2.2 * g; a.position.z += 0.5 * g * (i % 2 ? 1 : -0.3); }
      else { a.userData.setFace(['grin', 'smile', 'grin', 'wink'][i % 4]); if (t > C.win && t < C.rel) armsUp(a, 2.3 + 0.3 * Math.sin(t * 9 + i)); } });
  };
  if (sc(C.fest, C.rel)) {
    festCrowd(0);
    const kv = Wd.kevin; place(kv, P.kevStage, -0.5); luck(kv, t >= C.k1000 ? 1000 : 999, C.k1000); kv.userData.luck.glow = t < C.k1000 ? 1 : 0; kv.userData.setFace(t > C.win ? 'grin' : 'smirk');
    if (t > C.spin - 0.4 && t < C.spin + 0.3) { const g = smooth(C.spin - 0.4, C.spin - 0.05, t) * (1 - smooth(C.spin + 0.05, C.spin + 0.3, t)); kv.userData.arms[1].rotation.x = -2.4 * g; }
    if (t > C.win) armsUp(kv, 2.5 + 0.3 * Math.sin(t * 10));
    const an = Wd.ansager; place(an, P.ansager, 0.6); luck(an, 410); an.userData.setFace(t > C.win ? 'grin' : 'smile'); if (t < C.win) an.userData.arms[1].rotation.x = -1.4; else armsUp(an, 2.2);
    const o = Wd.oma, n = Wd.nils; place(o, P.omaFest, -Math.PI / 2 + 0.25); luck(o, 1000); o.userData.setFace('smile'); place(n, P.nilsFest, -1.2); luck(n, 0); n.userData.setFace('smile');
    // Konfetti beim Hauptgewinn
    if (t > C.win && t < C.win + 3.5) { const cf = Wd.confetti; cf.visible = true; cf.position.set(STAGE.x, STAGE_Y, STAGE.z + 0.6); const u = t - C.win; cf.children.forEach(m => { const d = m.userData; m.position.set(d.x + 0.3 * Math.sin(u * 3 + d.ph), Math.max(0.05, d.y0 * (u < 0.3 ? u / 0.3 : 1) - (u > 0.3 ? (u - 0.3) * d.v : 0)), d.z); m.rotation.set(u * 5 + d.ph, u * 3, d.ph); }); }
  }
  // ---------- S20–S29: Rad reißt los, rollt, Erkenntnis, Sprung, Brunnen ----------
  if (sc(C.rel, C.zahl)) {
    // Erinnerungsblitz: leere Keksdose (Küche, leicht vergilbt)
    if (sc(S(25) - 0.04, C.memEnd)) { out.mode = 'kitchen'; out.sep = 0.4; Wd.tin.visible = true; Wd.tin.position.copy(P.kTin); Wd.tinLid.rotation.z = 1.9; Wd.cookie.visible = false; }
    const panic = t < C.slow0 ? smooth(C.rel + 0.3, C.rel + 1.0, t) : 1;
    festCrowd(panic);
    // Schraube springt ab
    if (t < C.rel + 0.8) { const u = t - C.rel + 0.12; Wd.screw.visible = u > 0; Wd.screw.position.set(WHEEL_C.x + 0.15 + u * 1.2, WHEEL_C.y + u * 2.4 - 4.9 * u * u, WHEEL_C.z - 0.2 + u * 0.8); Wd.screw.rotation.set(u * 14, u * 9, 0); }
    if (t < C.rel + 0.25) out.shake = 0.6;
    // Kevin springt zur Seite und fällt (Bühne)
    const kv = Wd.kevin; luck(kv, 1000); kv.userData.setFace('shocked');
    const kb = P.kevStage.clone().lerp(P.kevFall, ease(clamp01((t - C.rel) / 0.35))); fallState(kv, kb, -0.2, t, C.rel + 0.15, null, 'side', 0.35); kv.userData.arms.forEach(a => a.rotation.x = -1.4);
    const an = Wd.ansager; place(an, P.ansager, 0.6); luck(an, 410); an.userData.setFace('shocked'); armsWide(an, 1.8);
    // Oma: steht auf der Linie, will weg, Schuh klemmt
    const o = Wd.oma; place(o, P.omaFest, -Math.PI / 2); luck(o, 1000); o.userData.setFace(t > C.roll + 0.3 ? 'scared' : 'shocked');
    if (t > C.stuck) { const w2 = t > C.slow0 ? 0.15 : 1; const g = smooth(C.stuck, C.stuck + 0.3, t); o.rotation.y = -Math.PI / 2 + 1.3 * g; o.userData.legs[0].rotation.x = -0.5 * g; o.userData.legs[1].rotation.x = 0.25 * g; o.userData.torso.rotation.x = 0.15 * g * Math.sin(t * 9 * w2); armsWide(o, 0.9 * g); }
    // Nils: schaut zu, Erkenntnis, springt vor Oma
    const n = Wd.nils; luck(n, 0); n.userData.luck.glow = t > C.alle ? 0.4 + 0.3 * Math.sin(t * 6) : 0;
    if (t < C.jump) { place(n, P.nilsFest, -1.2 + 0.4 * smooth(C.roll, C.roll + 0.5, t)); n.userData.setFace(t > C.angry ? 'angry' : t > C.slow0 ? 'shocked' : t > C.rel + 0.2 ? 'shocked' : 'smile'); }
    else { const k = walkTo(n, P.nilsFest, P.nilsJump, t, C.jump, C.jump + 0.6, 0.95, 13); n.userData.setFace('angry');
      if (k >= 1) { n.rotation.y = -Math.PI / 2; armsWide(n, 1.45); n.userData.legs[0].rotation.x = 0.25; n.userData.legs[1].rotation.x = -0.25; if (t > C.hit + 0.2) { n.userData.head.rotation.x = -0.6 * smooth(C.hit + 0.2, C.hit + 0.8, t); n.userData.setFace(t > C.landF ? 'shocked' : 'scared'); } }
      if (t > C.jump + 0.4 && t < C.jump + 0.65) n.position.y += 0.25 * Math.sin(Math.PI * (t - C.jump - 0.4) / 0.25); }
    if (t > C.hit) { o.userData.head.rotation.x = -0.55 * smooth(C.hit + 0.2, C.hit + 0.8, t); }
    // Gullydeckel klappert beim Aufprall
    if (t > C.hit - 0.05 && t < C.hit + 0.5) { const u = (t - C.hit + 0.05) / 0.55; Wd.lid.position.y = PLAZA_Y + 0.03 + 0.12 * Math.sin(Math.PI * u) * (1 - u); Wd.lid.rotation.x = 0.3 * Math.sin(u * 12) * (1 - u); out.shake = 0.5; } else { Wd.lid.position.y = PLAZA_Y + 0.03; Wd.lid.rotation.set(0, 0, 0); }
    if (t > C.landF && t < C.landF + 0.3) out.shake = 0.8;
    // Spritzwasser
    if (t > C.landF - 0.02) { const u = t - C.landF + 0.02; const sp = Wd.splash; sp.visible = u < 2.2; sp.position.copy(LAND).setY(F_WATER);
      sp.children.forEach(m => { const d = m.userData; if (m === Wd.splashCol) { m.scale.set(1 + u * 1.5, Math.max(0.01, 3.5 * Math.sin(Math.min(1, u / 0.9) * Math.PI)), 1 + u * 1.5); m.position.y = m.scale.y / 2; m.material.opacity = 0.5 * (1 - clamp01(u / 1.0)); return; }
        m.position.set(d.vx * u, Math.max(0, d.vy * u - 4.9 * u * u), d.vz * u); m.visible = d.vy * u - 4.9 * u * u > -0.05; }); }
  }
  // ---------- S30–S33: Zahl springt auf hundert, Oma weint ----------
  if (sc(C.zahl, C.flash)) {
    festCrowd(0); A.slice(0, 18).forEach((a, i) => { a.userData.setFace(i % 2 ? 'shocked' : 'smile'); a.position.lerp(V(1.6, Y, Z0), 0.12); a.rotation.y = dirTo(a.position, V(1.6, Y, Z0)); a.userData.arms.forEach(x => x.rotation.set(0, 0, 0)); });
    const n = Wd.nils, o = Wd.oma; place(n, P.nilsJump, Math.PI * 0.62); place(o, P.omaFest, -Math.PI / 2 - 0.3);
    const ws2 = wheelState(t);
    let val = 0; if (t > C.hundert - 0.35) val = Math.min(100, Math.floor(100 * clamp01((t - C.hundert + 0.35) / 0.45)));
    luck(n, val, t > C.hundert + 0.1 ? C.hundert + 0.1 : t, val >= 100 ? 'bloom' : val === 0 ? 'zero' : 'norm'); if (val > 0 && val < 100) n.userData.luck.tc = t - 0.01; n.userData.luck.glow = val >= 100 ? 1 : 0;
    luck(o, 1000); n.userData.setFace(t > C.hundert ? 'shocked' : 'nervous'); o.userData.setFace(t > C.weint ? 'tearsmile' : 'shocked');
    if (t > C.hundert + 0.1 && t < C.hundert + 2.0) { const sp = Wd.sparkle; sp.visible = true; const hp = new THREE.Vector3(); n.userData.head.getWorldPosition(hp); sp.position.copy(hp).add(V(0, 0.95, 0)); const u = t - C.hundert;
      sp.children.forEach(m => { const d = m.userData; const a = d.a + u * d.v * 2; m.position.set(Math.cos(a) * d.r * (0.6 + u), d.y + u * 0.5 * d.v, Math.sin(a) * d.r * 0.4); m.scale.setScalar(0.09 * (1 - clamp01(u / 1.9))); }); }
    if (t > C.weint) { const g = smooth(C.weint, C.weint + 0.5, t); o.position.lerp(P.nilsJump.clone().add(V(0.75, 0, 0.1)), g); o.rotation.y = -Math.PI / 2 + 0.7; o.userData.torso.rotation.x = 0.35 * g; o.userData.arms[0].rotation.x = -1.3 * g; o.userData.arms[1].rotation.x = -1.3 * g; n.rotation.y = Math.PI / 2 - 0.7; n.userData.setFace('cry'); n.userData.arms.forEach(a => a.rotation.x = -1.0 * g); }
  }
  // ---------- S34–S35: Rückblende Krankenhaus (vergilbt) ----------
  if (sc(C.flash, C.roof)) {
    out.mode = 'hosp'; out.sep = 1;
    const oj = Wd.omaJung; place(oj, P.hChair.clone().add(V(0.15, 0, 0.0)), 1.0 + 0.2); oj.userData.setFace(t > C.spend ? 'tearsmile' : 'nervous'); oj.userData.arms[1].rotation.x = -1.2; oj.userData.torso.rotation.x = 0.2;
    // sitzend
    oj.userData.legs.forEach(l => l.rotation.x = -1.45); oj.position.y = -0.18;
    let v = 200; if (t > C.spend) v = Math.min(1000, 200 + Math.floor(800 * clamp01((t - C.spend) / 0.7)));
    luck(oj, v, v >= 1000 ? C.spend + 0.7 : t, v >= 1000 ? 'spent' : 'norm'); if (v < 1000 && t > C.spend) oj.userData.luck.tc = t - 0.01;
  }
  // ---------- S36: Jetzt bin ich dran (Omas Dach) ----------
  if (sc(C.roof, C.kev2)) {
    const n = Wd.nils, o = Wd.oma; const base = P.roof.clone().add(V(1.55, 0, -1.6));
    Wd.ladder.visible = true; Wd.ladder.position.copy(base); Wd.ladder.rotation.set(0, Math.PI / 2, 0); Wd.ladder.rotation.order = 'YXZ'; Wd.ladder.rotation.x = -0.2;
    place(n, base.clone().add(V(0.3, 4.6, 0)), -Math.PI / 2); n.userData.setFace('smile'); n.userData.arms[1].rotation.x = -2.6; n.userData.arms[0].rotation.x = -2.2;
    const g = smooth(C.roof + 0.2, C.roof + 0.7, t); n.userData.arms[1].rotation.x = -2.6 - 0.3 * g;
    Wd.tile.visible = true; Wd.tile.position.copy(handPt(n, 1)).add(V(0, 0.05, 0)); if (g > 0.95) { Wd.tile.position.set(P.roof.x - 0.6, 7.4, base.z); Wd.tile.rotation.set(0, 0, 0.55); }
    luck(n, t > C.roof + 0.75 ? 101 : 100, C.roof + 0.75, 'bloom');
    place(o, P.roof.clone().add(V(3.2, Y - 0.15, 0.9)), -1.9); luck(o, 1000); o.userData.setFace('smile'); o.userData.head.rotation.x = -0.45; armsUp(o, 0.6);
    Wd.sunBeam.visible = true; Wd.sunBeam.position.set(P.roof.x - 3, 15, P.roof.z); Wd.sunBeam.rotation.set(0, 0, 0.25); Wd.sunBeam.material.opacity = 0.22 * smooth(C.roof + 0.5, C.roof + 0.9, t);
  }
  // ---------- S37–S38: Kevin, Marmeladenseite ----------
  if (t >= C.kev2) {
    crowd(40, 8, [2, 7]);
    const kv = Wd.kevin; const ry = 0.35; place(kv, P.nilsT, ry); luck(kv, 1000); kv.userData.setFace(t > C.land2 + 0.1 ? 'grim' : 'smirk');
    const b = Wd.bread; b.visible = true; const floor = P.nilsT.clone().add(V(0.55, 0.025, 0.4));
    if (t < C.drop2) { kv.userData.arms[1].rotation.x = -1.2; b.position.copy(handPt(kv, 1)).add(V(0, 0.05, 0)); b.rotation.set(0, ry, 0); }
    else { const u = clamp01((t - C.drop2) / (C.land2 - C.drop2)); const hp = Wd._b2From || (Wd._b2From = handPt(kv, 1).add(V(0, 0.05, 0)));
      b.position.lerpVectors(hp, floor, u); b.position.y = hp.y + (floor.y - hp.y) * u * u; b.rotation.set(Math.PI * u, ry + u * 0.6, 0.3 * Math.sin(u * 6)); kv.userData.head.rotation.x = 0.55 * u;
      if (u >= 1) { b.rotation.set(Math.PI, ry + 0.6, 0); b.position.y = floor.y; Wd.splat.visible = true; Wd.splat.position.copy(floor).setY(PLAZA_Y + 0.021); Wd.splat.scale.setScalar(0.4 + 0.6 * clamp01((t - C.land2) / 0.15)); } }
    const n = Wd.nils, o = Wd.oma; const np = P.nilsT.clone().add(V(1.35, 0, 0.55)); place(n, np, dirTo(np, P.nilsT)); luck(n, 101, -9, 'bloom'); n.userData.setFace(t > C.land2 + 0.3 ? 'grin' : 'smile');
    { const op = P.nilsT.clone().add(V(-1.15, 0, 0.35)); place(o, op, dirTo(op, P.nilsT) + 0.4); } luck(o, 1000); o.userData.setFace('grin');
    if (t > C.land2 + 0.5) { const g = smooth(C.land2 + 0.5, C.land2 + 0.9, t); n.userData.arms[1].rotation.x = -1.3 * g; Wd.roll.visible = true; Wd.roll.position.copy(handPt(n, 1)); }
    if (t > C.wink) { n.rotation.y = 0.47; n.userData.setFace('wink'); n.userData.arms[1].rotation.x = -0.4; Wd.roll.visible = false; }
    place(Wd.baecker, V(-6.6, Y, -17.6), 0.4); luck(Wd.baecker, 640);
  } else Wd._b2From = null;

  // ---------- Glückszahlen über den Köpfen ----------
  const hp = new THREE.Vector3();
  people.forEach(a => { const L = a.userData.luck; const sp = L.sprite; sp.visible = a.visible && !L.hide; if (!sp.visible) return;
    a.updateMatrixWorld(true); a.userData.head.getWorldPosition(hp);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(a.quaternion); const lying = up.y < 0.6;
    sp.position.copy(hp).add(V(0, (lying ? 0.5 : 0.62 + 0.38) * a.scale.x + (lying ? 0.15 : 0), 0));
    sp.material.map = luckTex(L.val, L.state || luckState(L.val));
    const u = t - L.tc; const pop = u >= 0 && u < 1.2 ? 1 + 0.3 * Math.exp(-u * 11) : 1; const glow = 1 + 0.04 * (L.glow || 0) * Math.sin(t * 7);
    const s = 0.34 * pop * glow; sp.scale.set(s * 2.5, s, 1);
    sp.material.rotation = (L.wob || 0) * 0.35 * Math.sin(t * 38); sp.position.x += (L.wob || 0) * 0.04 * Math.sin(t * 51);
  });
  return out;
}
