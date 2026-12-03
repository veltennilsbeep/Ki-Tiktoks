// Staging Fünf-Sekunden: alle Zeiten aus plan/timeline.json (Satz-/Wortzeiten der echten Stimme)
import * as THREE from 'three';
import { S, E, W, WE, DUR } from './timeline.js';
import { pose } from './avatar.js';
import { V, PLAZA_Y, TURF_Y, HOLES, CELLAR, GOAL, countTex } from './world.js';
import { smooth, clamp01, ease } from './assets.js';

export const C = {};
// Orte (Weltkoordinaten), von shots.js mitbenutzt
export const P = {
  apple: V(0.6, PLAZA_Y, 7.0),
  breadDrop: V(-0.35, PLAZA_Y, -15.75), kunde0: V(-1.2, PLAZA_Y, -17.4), kunde1: V(-0.6, PLAZA_Y, -16.25), baecker: V(-2.6, PLAZA_Y, -17.3),
  tw: V(31.0, TURF_Y, -10.15), twDive: V(31.05, TURF_Y, -11.4), shooter: V(26.2, TURF_Y, -9.85),
  fall1: V(-3.2, PLAZA_Y, 8.6), fall2: V(-1.6, PLAZA_Y, 3.6),
  matsWalk0: V(-6.5, PLAZA_Y, 5.6), pullTim: V(-0.4, PLAZA_Y, 6.4), pullMats: V(-1.45, PLAZA_Y, 6.1),
  dTim0: V(-1.6, PLAZA_Y, 6.5), dTimFall: V(1.4, PLAZA_Y, 7.3), dMats: V(0.5, PLAZA_Y, 8.35), dMatsFall: V(0.3, PLAZA_Y, 8.6), dCap: V(-1.6, PLAZA_Y, 9.6),
  night: V(0.4, PLAZA_Y, 6.9),
  chuteOut: null, tim1: V(CELLAR.x + 0.4, 0, CELLAR.z - 5.6), timLie: V(CELLAR.x + 0.2, 0, CELLAR.z - 3.9),
  hm0: V(CELLAR.x - 0.6, 0, CELLAR.z + 13), hmStop: V(CELLAR.x + 0.0, 0, CELLAR.z - 3.2), hmLand: V(CELLAR.x + 0.0, 0, CELLAR.z - 4.5),
  keys: V(CELLAR.x + 2.6, 0, CELLAR.z - 6.4),
  home: V(-15.4, PLAZA_Y, 2.2), school: V(HOLES.school.x, PLAZA_Y, HOLES.school.z),
};
export function computeCues() {
  Object.assign(C, {
    appleLand: 0.75, appleSink: W(2, 'versinkt') + 0.05,
    bakery: S(3) - 0.04, drop: W(3, 'runter') - 0.05, breadSink: W(4, 'tschüss') + 0.15,
    goal: S(5) - 0.04, kick: S(5) + 0.15, dive: W(5, 'Ball') - 0.35, emptyGoal: S(6) - 0.04,
    night1: S(7) - 0.04, lightsOut: W(8, 'nach'),
    tim: S(9) - 0.04, f1: S(9) + 0.12, f1up: W(10, 'falle') + 0.05, f2: W(10, 'Tag') - 0.05, f2four: W(11, 'vier'), f2up: W(11, 'steh'),
    mats: S(12) - 0.04, timDown: S(13) + 0.2, pull: W(14, 'hoch') - 0.25,
    dienstag: S(15) - 0.04, trip: W(16, 'gestolpert') + 0.1, pull2: W(16, 'hochgezogen'), slip: W(17, 'selbst') - 0.05, mFall: W(17, 'gefallen') + 0.1,
    timUp: W(18, 'vier'), mSink: W(19, 'nicht'), grab: W(20, 'erwischt'),
    night2: S(21) - 0.04, lie: W(21, 'gelegt') - 0.15, c1: S(22), c2: S(23), c3: S(24), c4: S(25), c5: S(26),
    cellar: S(27) - 0.04, giantWalk: S(28) - 0.04, bread: S(29) - 0.04, torwart: S(30) - 0.04, matsCage: S(31) - 0.04,
    eyes: S(32) + 0.05, stomp: S(33) - 0.04, dive2: W(33, 'fiel') - 0.05, absicht: S(34) - 0.04,
    trip2: S(35) - 0.04, land: S(35) + 0.75, up2: W(36, 'vier'), sink2: W(38, 'behalten') - 0.05, keyGrab: W(39, 'erwischt'),
    open: S(40) - 0.04, dawn: W(40, 'Gully') - 0.15,
    morning: S(41) - 0.04, lie3: W(41, 'hin') - 0.25, sink3: E(42) - 0.1, school: S(43) - 0.04, wink: E(43) - 0.15,
  });
}

const dirTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const ping = (u) => { const f = u - Math.floor(u); return Math.floor(u) % 2 ? 1 - f : f; };
function place(av, p, ry) { av.position.copy(p); av.rotation.set(0, ry, 0); av.visible = true; }
function reset(av) { av.userData.torso.position.set(0, 0, 0); av.userData.torso.rotation.set(0, 0, 0); av.userData.head.rotation.set(0, 0, 0); av.rotation.set(0, 0, 0); av.userData.setMouthOpen(false); pose(av, {}); }
function walkTo(av, a, b, t, t0, t1, amp = 0.55, speed = 7) { const k = clamp01((t - t0) / (t1 - t0)); av.position.lerpVectors(a, b, k); av.rotation.y = dirTo(a, b); av.visible = true; pose(av, { walk: k < 1 && k > 0 ? t * speed : null, amp }); return k; }
const handPt = (av, side = 1) => { av.updateMatrixWorld(true); return av.userData.arms[side].localToWorld(V(0, -1.9 * 0.36, 0.1)); };
/**
 * Hinfallen / Liegen / Aufstehen. dir: 'back' (auf den Rücken, Gesicht oben) | 'front' (aufs Gesicht) | 'side'
 * tFall: Beginn des Sturzes, tUp: Beginn des Aufstehens (null = bleibt liegen). sink: Tiefe unter dem Boden.
 */
function fallState(av, base, ry, t, tFall, tUp = null, dir = 'back', sink = 0, dur = 0.32) {
  const s = av.scale.x; let k = 0;
  if (t >= tFall) k = ease(clamp01((t - tFall) / dur));
  if (tUp != null && t >= tUp) k = 1 - ease(clamp01((t - tUp) / 0.28));
  const ang = (dir === 'front' ? 1 : -1) * Math.PI / 2 * k;
  av.position.copy(base); av.rotation.set(0, 0, 0); av.rotation.y = ry;
  if (dir === 'side') { av.rotation.z = Math.PI / 2 * k; } else av.rotation.x = ang;
  av.position.y += (dir === 'side' ? 0.36 : 0.18) * s * k - sink;
  if (tUp != null && t >= tUp) av.position.y += 0.18 * s * Math.sin(Math.PI * clamp01((t - tUp) / 0.36));   // kleiner Hüpfer
  if (t >= tFall && k > 0.05 && (tUp == null || t < tUp + 0.2)) {   // Arme beim Liegen locker neben dem Körper, Beine leicht gespreizt
    const { arms, legs } = av.userData; arms[0].rotation.z = -0.35 * k; arms[1].rotation.z = 0.35 * k; legs[0].rotation.z = -0.12 * k; legs[1].rotation.z = 0.12 * k;
    if (t < tFall + dur) { arms[0].rotation.x = arms[1].rotation.x = -1.2 * Math.sin(Math.PI * clamp01((t - tFall) / dur)); }
  }
  av.visible = true; return k;
}
/** Versink-Effekt: Mulde + Ringe + Zahl über dem Objekt. tStart: liegt am Boden, tSink: Zahl erreicht 0 -> versinkt */
function sinkFx(Wd, i, pos, radius, t, tStart, tSink, opt = {}) {
  const fx = Wd.sinkFx[i]; if (t < tStart || t > tSink + 0.9) return 0;
  fx.g.visible = true; fx.g.position.copy(pos); fx.g.position.y = pos.y;
  const prog = clamp01((t - tStart) / (tSink - tStart));
  const amp = 0.35 + 0.65 * prog, after = clamp01((t - tSink) / 0.9);
  const R = radius * (1 + 0.25 * smooth(tSink - 0.1, tSink + 0.4, t));
  fx.dip.scale.setScalar(R * 0.85 * (0.5 + 0.5 * amp)); fx.dip.material.opacity = 0.5 * amp * (1 - after);
  fx.rings.forEach((m, k) => { const ph = ((t - tStart) * (1.1 + 0.6 * prog) + k / 3) % 1; m.scale.setScalar(R * (0.35 + 0.95 * ph)); m.material.opacity = 0.85 * (1 - ph) * amp * (1 - after); });
  fx.hi.forEach((m, k) => { const ph = ((t - tStart) * 1.3 + 0.17 + k / 2) % 1; m.scale.setScalar(R * (0.4 + 0.9 * ph)); m.material.opacity = 0.45 * (1 - ph) * amp * (1 - after); });
  // Zahl
  let n; if (opt.digits) { n = 5; for (const [tt, v] of opt.digits) if (t >= tt) n = v; } else n = Math.max(1, 5 - Math.floor(prog * 5 - 1e-6));
  const show = t < tSink && (opt.hideAt == null || t < opt.hideAt) && opt.num !== false;
  fx.num.visible = show;
  if (show) { fx.num.material.map = countTex(n); fx.num.position.copy(pos).add(V(0, opt.numY ?? 0.7, 0)); const lastChange = opt.digits ? Math.max(tStart, ...opt.digits.filter(([tt]) => t >= tt).map(([tt]) => tt)) : tStart + Math.floor(prog * 5) * (tSink - tStart) / 5;
    const u = t - lastChange; const pop = 1 + 0.35 * Math.exp(-u * 14); fx.num.scale.setScalar((opt.numS ?? 0.4) * pop); }
  return prog;
}
const sinkDepth = (t, tSink, depth, dur = 0.45) => depth * ease(clamp01((t - tSink) / dur));

export function stageFrame(Wd, t) {
  const out = { mode: 'day', shake: 0 };
  const people = [Wd.tim, Wd.mats, Wd.hm, Wd.baecker, Wd.kunde, Wd.torwart, Wd.schuetze, ...Wd.adults, ...Wd.prisoners];
  people.forEach(a => { a.visible = false; reset(a); });
  [Wd.apple, Wd.bread, Wd.ball, Wd.cap, Wd.keys, Wd.bag, Wd.mop].forEach(o => { o.visible = false; o.rotation.set(0, 0, 0); o.scale.setScalar(o === Wd.keys ? 1.6 : 1); });
  Wd.sinkFx.forEach(f => { f.g.visible = false; f.num.visible = false; });
  Object.values(Wd.lids).forEach(l => { l.position.y = l.userData.y0 ?? (l.userData.y0 = l.position.y); l.rotation.set(0, 0, 0); });
  Object.values(Wd.holeGlow).forEach(g => g.material.opacity = 0);
  Wd.cages.forEach(c => c.door.rotation.y = 0);
  Wd.ladders.forEach(l => l.beam.material.opacity = 0);
  Wd.mats.userData.beanie.visible = true;
  Wd.hm.userData.face.material.emissive.set(0x000000);
  Wd.updateFountain(t);
  const sc = (a, b) => t >= a && t < b;
  const A = Wd.adults;

  // Stadtleute: gehen vorsichtig über den Platz (Tag)
  const crowd = (t0, n = 10) => {
    const paths = [[V(-9, PLAZA_Y, 4), V(-4, PLAZA_Y, 10.5), 6], [V(6, PLAZA_Y, 10.5), V(9.5, PLAZA_Y, 1), 5], [V(-5, PLAZA_Y, -8), V(4, PLAZA_Y, -9.5), 7],
      [V(11.5, PLAZA_Y, -4), V(6, PLAZA_Y, 4), 8], [V(-12, PLAZA_Y, 9), V(-7, PLAZA_Y, 12), 6], [V(-10.5, PLAZA_Y, -3), V(-6, PLAZA_Y, -10), 7]];
    paths.slice(0, Math.min(6, n)).forEach(([a, b, d], i) => { walkTo(A[i], a, b, ping((t - t0) / d + i * 0.23), 0, 1, 0.45); });
    // stehende Grüppchen, Taschen fest unterm Arm
    if (n > 6) { place(A[6], V(-7.2, PLAZA_Y, -1.6), 0.9); place(A[7], V(-6.2, PLAZA_Y, -0.8), -2.3); A[6].userData.arms[0].rotation.x = -0.6; A[7].userData.setFace('nervous'); }
    if (n > 8) { place(A[8], V(8.2, PLAZA_Y, -2.4), -1.2); place(A[9], V(7.3, PLAZA_Y, -3.2), 0.4); A[9].userData.setFace('smile'); }
  };

  // ---------- S0–S2: Apfel, Countdown, versinkt ----------
  if (t < C.bakery) {
    crowd(0);
    const a = Wd.apple; a.visible = true; a.scale.setScalar(1.35); const k = clamp01(t / C.appleLand);
    a.position.lerpVectors(V(-1.6, PLAZA_Y, 8.4), P.apple, 1 - (1 - k) * (1 - k)); a.position.y += 0.105 * 1.35; a.rotation.z = -(1 - (1 - k) * (1 - k)) * 9; a.rotation.y = 0.6;
    a.position.y -= sinkDepth(t, C.appleSink, 0.3, 0.4);
    sinkFx(Wd, 0, P.apple, 0.45, t, C.appleLand + 0.05, C.appleSink, { numY: 0.55, numS: 0.3 });
    // ein Passant schaut auf den Apfel und weicht aus
    place(A[10], V(1.9, PLAZA_Y, 8.4), dirTo(V(1.9, 0, 8.4), P.apple)); A[10].userData.setFace(t > C.appleSink - 0.8 ? 'scared' : 'nervous'); A[10].userData.head.rotation.x = 0.35;
  }
  // ---------- S3–S4: Bäckerei, Brötchen ----------
  if (sc(C.bakery, C.goal)) {
    place(Wd.baecker, P.baecker, 0.35); Wd.baecker.userData.setFace(t > C.drop + 0.3 ? 'shocked' : 'smile');
    if (t > W(4, 'tschüss') - 0.1) { pose(Wd.baecker, { wave: true }); Wd.baecker.userData.arms[1].rotation.z = 2.4 + 0.35 * Math.sin(t * 12); Wd.baecker.userData.setFace('cry'); }
    const k = walkTo(Wd.kunde, P.kunde0, P.kunde1, t, C.bakery - 0.3, C.drop - 0.05, 0.5);
    Wd.kunde.userData.setFace(t > C.drop + 0.2 ? 'shocked' : 'smile');
    const b = Wd.bread; b.visible = true;
    if (t < C.drop) { Wd.kunde.userData.arms[1].rotation.x = -0.9; b.position.copy(handPt(Wd.kunde, 1)).add(V(0, -0.05, 0.1)); }
    else { const u = clamp01((t - C.drop) / 0.35); const hp = Wd._dropFrom || (Wd._dropFrom = handPt(Wd.kunde, 1).add(V(0, -0.05, 0.1))); b.position.lerpVectors(hp, P.breadDrop, u); b.position.y = hp.y * (1 - u * u) + P.breadDrop.y * u * u; b.rotation.z = u * 3;
      if (u >= 1) { b.rotation.z = 0.1; b.position.y += 0.06 * Math.abs(Math.sin(Math.min(1, (t - C.drop - 0.35) / 0.25) * Math.PI)) * 0.4; }
      Wd.kunde.userData.head.rotation.x = 0.5; Wd.kunde.userData.arms[1].rotation.x = -1.3; }
    b.position.y -= sinkDepth(t, C.breadSink, 0.3, 0.35);
    sinkFx(Wd, 0, P.breadDrop, 0.4, t, C.drop + 0.4, C.breadSink, { numY: 0.55, numS: 0.3 });
    Wd.baecker.userData.head.rotation.x = 0.3;
  } else Wd._dropFrom = null;
  // ---------- S5–S6: Torwart ----------
  if (sc(C.goal, C.night1)) {
    const tw = Wd.torwart, sh = Wd.schuetze, ball = Wd.ball; ball.visible = true;
    // Schütze läuft an und schießt
    if (t < C.kick) walkTo(sh, P.shooter.clone().add(V(-1.4, 0, 0.2)), P.shooter, t, C.goal - 0.5, C.kick, 0.8, 10);
    else { place(sh, P.shooter, Math.PI / 2); const u = clamp01((t - C.kick) / 0.25); sh.userData.legs[1].rotation.x = -1.2 * Math.sin(Math.PI * u); sh.userData.setFace(t > C.dive + 0.4 ? 'shocked' : 'smirk'); }
    const bp0 = P.shooter.clone().add(V(0.45, 0.11, 0.1)), bp1 = P.twDive.clone().add(V(0, 0.55, 0));
    if (t < C.emptyGoal) {
      if (t < C.kick) ball.position.copy(bp0);
      else if (t < C.dive + 0.32) { const u = clamp01((t - C.kick) / (C.dive + 0.32 - C.kick)); ball.position.lerpVectors(bp0, bp1, u); ball.position.y += Math.sin(Math.PI * u) * 0.9; ball.rotation.x = u * 12; }
      // Torwart: steht, hechtet, liegt mit Ball, Countdown, Panik
      const tdive = C.dive;
      if (t < tdive) { place(tw, P.tw, -Math.PI / 2); tw.userData.setFace('grin'); tw.userData.arms.forEach((a, i) => { a.rotation.x = -0.6; a.rotation.z = i ? 0.5 : -0.5; }); tw.position.y = 0.04 * Math.abs(Math.sin(t * 9)); }
      else {
        const u = clamp01((t - tdive) / 0.32); const base = P.tw.clone().lerp(P.twDive, ease(u));
        fallState(tw, base, -Math.PI / 2, t, tdive, null, 'side', 0, 0.32);
        tw.userData.arms.forEach(a => { a.rotation.x = -2.9; a.rotation.z = 0; });
        if (t >= tdive + 0.32) { tw.updateMatrixWorld(true); ball.position.copy(tw.userData.arms[0].localToWorld(V(0.5 * 0.36, -2.0 * 0.36, 0.1))); }
        const tStart = tdive + 0.45, tEnd = C.emptyGoal + 2.0;
        const pr = sinkFx(Wd, 1, P.twDive.clone().setY(TURF_Y), 1.2, t, tStart, tEnd, { numY: 1.25, numS: 0.45 });
        tw.userData.setFace(pr > 0.25 ? 'scared' : 'grin'); if (pr > 0.25) tw.userData.head.rotation.y = -0.4;
      }
    } else {
      // Harter Schnitt: leeres Tor, nur der Ball liegt davor, Kinder stehen ratlos
      ball.position.copy(P.twDive.clone().add(V(-0.6, 0.11, 0.5)));
      sinkFx(Wd, 1, P.twDive.clone().setY(TURF_Y), 1.2, t, C.emptyGoal - 3, C.emptyGoal + 0.05, { num: false });
      place(sh, V(28.9, TURF_Y, -8.45), 2.2); sh.userData.setFace('shocked'); sh.userData.arms.forEach((a, i) => { a.rotation.x = -0.4; a.rotation.z = i ? 0.9 : -0.9; });
      place(A[11], V(29.4, TURF_Y, -7.35), 2.6); A[11].userData.setFace('shocked'); place(A[12], V(28.0, TURF_Y, -7.75), 2.0); A[12].userData.setFace('nervous');
      A[11].scale.setScalar(0.92); A[12].scale.setScalar(0.92);
    }
  } else { A[11].scale.setScalar(1); A[12].scale.setScalar(1); }
  // ---------- S7–S8: Nacht, Gully klappert ----------
  if (sc(C.night1, C.tim)) {
    out.mode = 'night';
    const l = Wd.lids.plaza; const v = Math.max(0, Math.sin(t * 31)) * 0.018 + Math.max(0, Math.sin(t * 13.7 + 1)) * 0.02; l.position.y += v; l.rotation.x = Math.sin(t * 23) * 0.025; l.rotation.z = Math.cos(t * 19) * 0.02;
    Wd.holeGlow.plaza.material.opacity = 0.35 + 0.25 * Math.max(0, Math.sin(t * 17));
    out.lightsOut = t >= C.lightsOut;
  }
  // ---------- S9–S11: Tim fällt jeden Tag hin, steht nach vier Sekunden wieder ----------
  if (sc(C.tim, C.mats)) {
    crowd(3, 6);
    const tim = Wd.tim;
    if (t < C.f2) {
      const base = P.fall1; const ry = 1.2;
      if (t < C.f1) { walkTo(tim, base.clone().add(V(-1.6, 0, -0.6)), base, t, C.tim - 0.4, C.f1, 0.6); tim.userData.setFace('smile'); }
      else { fallState(tim, base, ry, t, C.f1, C.f1up, 'front'); tim.userData.setFace(t < C.f1up ? 'shocked' : 'grin');
        sinkFx(Wd, 0, base, 0.95, t, C.f1 + 0.25, C.f1up + 2.0, { digits: [[C.f1 + 0.25, 5], [C.f1up - 0.15, 4]], hideAt: C.f1up, numY: 0.75 }); }
    } else {
      const base = P.fall2; const ry = Math.PI - 0.4;
      if (t < C.f2 + 0.01) { place(tim, base, ry); }
      fallState(tim, base, ry, t, C.f2, C.f2up, 'back');
      tim.userData.setFace(t < C.f2four ? 'nervous' : t < C.f2up ? 'smirk' : 'grin');
      sinkFx(Wd, 0, base, 0.95, t, C.f2 + 0.25, C.f2up + 2.6, { digits: [[C.f2 + 0.25, 5], [C.f2four, 4]], hideAt: C.f2up, numY: 0.75 });
      if (t > C.f2up + 0.3) { tim.userData.arms[1].rotation.x = -0.4; tim.userData.arms[1].rotation.z = 0.2; }
    }
  }
  // ---------- S12–S14: Mats fällt nie, zieht Tim hoch ----------
  if (sc(C.mats, C.dienstag)) {
    crowd(5, 6);
    const tim = Wd.tim, mats = Wd.mats;
    const mk = walkTo(mats, P.matsWalk0, P.pullMats, t, C.mats - 0.2, C.timDown + 0.9, 0.6);
    mats.userData.setFace('smile');
    if (mk >= 1) { mats.rotation.y = dirTo(P.pullMats, P.pullTim); }
    // Tim liegt schon (gerade wieder hingefallen) und wird hochgezogen
    const tUp = C.pull + 0.1;
    fallState(tim, P.pullTim, dirTo(P.pullTim, P.pullMats) + Math.PI, t, C.mats - 2, tUp, 'back');
    tim.userData.setFace(t < tUp ? 'nervous' : 'grin');
    if (t > C.pull - 0.5 && t < tUp + 0.5) { const g = smooth(C.pull - 0.5, C.pull - 0.1, t) * (1 - smooth(tUp + 0.25, tUp + 0.5, t)); mats.userData.arms[1].rotation.x = -1.3 * g; mats.userData.arms[0].rotation.x = -0.9 * g; mats.userData.torso.rotation.x = 0.25 * g * (t < tUp ? 1 : 0.4); tim.userData.arms[1].rotation.x = t < tUp ? -2.6 * g : -1.2 * g; }
    if (t < C.timDown) sinkFx(Wd, 0, P.pullTim, 0.95, t, C.mats - 1.0, tUp + 2.5, { num: false });
    else sinkFx(Wd, 0, P.pullTim, 0.95, t, C.mats - 1.0, tUp + 2.5, { digits: [[0, 5], [C.pull - 0.3, 4]], hideAt: tUp, numY: 0.75 });
  }
  // ---------- S15–S20: Dienstag – Mats fällt, versinkt; Tim rettet die Mütze ----------
  if (sc(C.dienstag, C.night2)) {
    crowd(8, 6);
    const tim = Wd.tim, mats = Wd.mats;
    const ryT = dirTo(P.dTim0, P.dTimFall);
    // Tim: geht, stolpert (vorwärts), wird hochgezogen
    if (t < C.trip) { walkTo(tim, P.dTim0, P.dTimFall, t, C.dienstag - 0.2, C.trip, 0.6); tim.userData.setFace('smile'); }
    else if (t < C.timUp - 0.05 || t < C.mFall) {
      const tUp1 = C.pull2 - 0.1;
      if (t < C.mFall) { fallState(tim, P.dTimFall, ryT, t, C.trip, tUp1, 'front'); tim.userData.setFace(t < tUp1 ? 'shocked' : 'scared'); if (t > tUp1) { tim.rotation.y = dirTo(P.dTimFall, P.dMatsFall); } }
      else { place(tim, P.dTimFall, dirTo(P.dTimFall, P.dMatsFall)); tim.userData.setFace('shocked'); }
    }
    // (Skript: „Ich war in vier Sekunden oben“ – Tim stand schon, dreht sich um und schaut)
    if (t >= C.mFall && t < C.timUp + 0.6) { place(tim, P.dTimFall, dirTo(P.dTimFall, P.dMatsFall)); tim.userData.setFace(t < C.timUp ? 'shocked' : 'scared'); }
    if (t >= C.timUp + 0.6) {
      // Tim hechtet zur Mütze, hebt sie auf (bei Zahl 1), weint
      const cap0 = P.dTimFall.clone(), capP = P.dCap.clone().add(V(0.55, 0, 0.15));
      const k = walkTo(tim, cap0, capP, t, C.timUp + 0.6, C.grab - 0.25, 0.9, 11);
      if (k >= 1) { tim.rotation.y = dirTo(capP, P.dCap); const g = smooth(C.grab - 0.3, C.grab, t); tim.userData.torso.rotation.x = 0.5 * g * (1 - smooth(C.grab + 0.15, C.grab + 0.5, t)); tim.userData.arms[1].rotation.x = -1.4 * g; tim.userData.arms[0].rotation.x = -1.0 * smooth(C.grab + 0.2, C.grab + 0.6, t); tim.userData.setFace(t > C.grab + 0.25 ? 'cry' : 'scared'); }
      else tim.userData.setFace('scared');
    }
    // Mats: hinter Tim, zieht ihn hoch, rutscht aus, fällt rückwärts, versinkt
    const ryM = dirTo(P.dMats, P.dTimFall);
    if (t < C.slip) {
      place(mats, P.dMats, ryM); mats.userData.setFace(t > C.trip ? 'smile' : 'smile');
      if (t > C.trip - 0.1) { const g = smooth(C.trip, C.pull2 - 0.2, t); mats.userData.arms[1].rotation.x = -1.35 * g; mats.userData.arms[0].rotation.x = -1.0 * g; mats.userData.torso.rotation.x = 0.28 * g; }
    } else {
      const base = P.dMats.clone().lerp(P.dMatsFall, ease(clamp01((t - C.slip) / 0.4)));
      const sk = sinkDepth(t, C.mSink, 1.2, 0.55);
      fallState(mats, base, ryM, t, C.slip, null, 'back', sk, 0.4);
      mats.userData.setFace(t < C.mFall + 0.2 ? 'shocked' : 'scared');
      if (t > C.mFall + 0.3) { const g = smooth(C.mFall + 0.3, C.mFall + 0.7, t); mats.userData.arms[1].rotation.x = -2.6 * g; mats.userData.arms[1].rotation.z = 0.2; mats.userData.head.rotation.x = -0.25 * g; }
      mats.userData.beanie.visible = false; mats.visible = t < C.mSink + 0.6;
      sinkFx(Wd, 1, P.dMatsFall.clone().add(V(-0.75 * Math.sin(ryM), 0, -0.75 * Math.cos(ryM))), 1.25, t, C.mFall, C.mSink, { numY: 0.95, numS: 0.45 });
      // Mütze fliegt weg
      const cap = Wd.cap; const u = clamp01((t - C.slip) / 0.5); const hp = Wd._capFrom || (Wd._capFrom = P.dMats.clone().add(V(0, 1.75, 0)));
      if (t < C.grab) { cap.visible = true; cap.position.lerpVectors(hp, P.dCap, u); cap.position.y = hp.y * (1 - u) + P.dCap.y * u + Math.sin(Math.PI * u) * 0.6 - 0.36 * 0.9 * u; cap.rotation.set(u * 4, u * 3, u * 2); if (u >= 1) cap.rotation.set(Math.PI * 0.5, 0.4, 0); cap.scale.setScalar(0.92); }
      else { const tm = Wd.tim; tm.updateMatrixWorld(true); cap.visible = true; cap.scale.setScalar(0.92); cap.position.copy(handPt(tm, 1)).add(V(0, -0.15, 0)); cap.rotation.set(0.3, 0, 0); if (t > C.grab + 0.4) { cap.position.copy(tm.position).add(V(0, 1.15, 0)).add(V(Math.sin(tm.rotation.y) * 0.35, 0, Math.cos(tm.rotation.y) * 0.35)); cap.rotation.set(Math.PI * 0.5, tm.rotation.y, 0); } }
      sinkFx(Wd, 2, P.dCap, 0.45, t, C.slip + 0.55, C.grab + 0.2, { hideAt: C.grab, numY: 0.6, numS: 0.3, digits: [[C.slip + 0.55, 5], [C.slip + 1.3, 4], [C.slip + 2.2, 3], [C.grab - 1.1, 2], [C.grab - 0.45, 1]] });
    }
  } else Wd._capFrom = null;
  // ---------- S21–S26: Nachts legt sich Tim aufs Pflaster ----------
  if (sc(C.night2, C.cellar)) {
    out.mode = 'night';
    const tim = Wd.tim; const ry = 0.35;
    if (t < C.lie) { walkTo(tim, P.night.clone().add(V(-1.6, 0, 1.4)), P.night, t, C.night2 - 0.3, C.lie - 0.1, 0.5); tim.userData.setFace('angry'); }
    else { fallState(tim, P.night, ry, t, C.lie, null, 'back', sinkDepth(t, C.c5 + 0.1, 1.2, 0.7), 0.55); tim.userData.setFace(t > C.c5 ? 'scared' : 'angry'); }
    // Mats' Mütze auf Tims Kopf
    const cap = Wd.cap; cap.visible = true; cap.scale.setScalar(0.92); tim.updateMatrixWorld(true); tim.userData.head.updateMatrixWorld(true);
    cap.position.copy(tim.userData.head.localToWorld(V(0, 0, 0))); cap.quaternion.copy(tim.userData.head.getWorldQuaternion(new THREE.Quaternion()));
    cap.visible = tim.position.y > -0.9;
    sinkFx(Wd, 0, P.night.clone().add(V(-Math.sin(ry) * 0.75, 0, -Math.cos(ry) * 0.75)), 1.3, t, C.lie + 0.3, C.c5 + 0.1, { digits: [[0, 5], [C.c1, 4], [C.c2, 3], [C.c3, 2], [C.c4, 1]], numY: 0.9, numS: 0.5 });
    Wd.holeGlow.plaza.material.opacity = 0.25;
  }
  // ---------- S27–S31: Keller ----------
  if (sc(C.cellar, C.eyes)) {
    out.mode = 'cellar';
    const tim = Wd.tim, ch = Wd.chute; const land = ch.clone().add(V(0, 0, 3.0));
    if (t < C.giantWalk) {
      // aus der Röhre auf den Bällehaufen, sofort auf
      const u = clamp01((t - C.cellar) / 0.35);
      if (u < 1) { tim.visible = true; tim.position.lerpVectors(ch.clone().add(V(0, 2.4, 2.4)), land.clone().add(V(0, 0.35, 0)), u); tim.rotation.set(-0.9 * (1 - u) - 0.6, Math.PI, 0); tim.rotation.order = 'YXZ'; tim.userData.setFace('shocked'); }
      else { fallState(tim, land.clone().add(V(0, 0.3, 0)), Math.PI, t, C.cellar + 0.3, C.cellar + 0.55, 'back', 0, 0.01); tim.userData.setFace('scared'); }
    } else {
      // geht durch den Gang, schaut sich um
      walkTo(tim, land.clone().add(V(-0.6, 0, 0.6)), P.tim1, t, C.giantWalk, C.matsCage - 0.2, 0.45, 6);
      tim.userData.head.rotation.y = 0.5 * Math.sin((t - C.giantWalk) * 1.6); tim.userData.setFace(t > C.matsCage ? 'shocked' : 'scared');
      if (t > C.matsCage - 0.2) { tim.rotation.y = -Math.PI / 2 - 0.4; tim.userData.head.rotation.y = 0; }
    }
    // Hausmeister: Silhouette, schlurft hinten durchs Bild
    const hm = Wd.hm; walkTo(hm, P.hm0.clone().add(V(-3.5, 0, 0)), P.hm0.clone().add(V(3.5, 0, 0.6)), t, C.cellar, C.eyes + 2, 0.3, 2.6); hm.userData.setFace('blankoff');
    hm.userData.arms[1].rotation.x = -0.15; Wd.bucket.position.copy(hm.userData.arms[1].localToWorld(V(0, -2.0 * 0.36, 0))).setY(0.15); Wd.bucket.position.y = Math.max(0.05, Wd.bucket.position.y);
  } else Wd.bucket.position.set(CELLAR.x + 4.6, 0, CELLAR.z + 8);
  if (sc(C.cellar, C.dawn)) {
    out.mode = 'cellar';
    // Gefangene in den Fächern (bis die Türen aufgehen)
    const inCage = (av, idx, face, hands = true) => { const cg = Wd.cages[idx]; const c = cg.center(); place(av, c.clone().add(V(-Math.sin(cg.ry) * 0.12, 0, -Math.cos(cg.ry) * 0.12)), cg.ry); av.userData.setFace(face); if (hands) av.userData.arms.forEach((a, i) => { a.rotation.x = -1.35 + 0.08 * Math.sin(t * 3 + i); a.rotation.z = i ? -0.15 : 0.15; }); };
    const opened = t >= C.open + 0.15;
    if (!opened) {
      inCage(Wd.torwart, Wd.CAGE.torwart, 'scared'); inCage(Wd.mats, Wd.CAGE.mats, t > C.matsCage + 0.3 ? 'cry' : 'scared'); Wd.mats.userData.beanie.visible = false;
      inCage(Wd.prisoners[0], Wd.CAGE.p1, 'nervous', false); inCage(Wd.prisoners[1], Wd.CAGE.p2, 'scared'); inCage(Wd.prisoners[2], Wd.CAGE.p3, 'nervous', false);
    }
  }
  // ---------- S32–S34: Augen gehen an, Riese stampft, Tim wirft sich vor seine Füße ----------
  const hmOn = (t) => { Wd.hm.userData.setFace(t >= C.eyes ? 'blank' : 'blankoff'); const fm = Wd.hm.userData.face.material; if (t >= C.eyes) { fm.emissive.set(0xffffff); fm.emissiveMap = fm.map; fm.emissiveIntensity = 3.0 * smooth(C.eyes, C.eyes + 0.15, t); fm.needsUpdate = true; } };
  if (sc(C.eyes, C.trip2)) {
    out.mode = 'cellar';
    const hm = Wd.hm, tim = Wd.tim; hmOn(t);
    const hmA = P.hm0.clone().add(V(-0.4, 0, -6)), ryH = dirTo(hmA, P.hmStop);
    if (t < C.stomp) { place(hm, hmA, ryH); hm.userData.head.rotation.y = 0.6 * (1 - smooth(C.eyes + 0.1, C.eyes + 0.6, t)); }
    else { walkTo(hm, hmA, P.hmStop, t, C.stomp, C.trip2 + 0.1, 0.5, 4.5); out.shake = 0.25 * Math.max(0, Math.sin((t - C.stomp) * 4.5 * 2)) ** 8; }
    hm.userData.arms.forEach((a, i) => { a.rotation.x = -0.5; a.rotation.z = i ? 0.3 : -0.3; });
    // Tim: steht, entschlossen, wirft sich quer vor die Füße (auf den Rücken, Gesicht sichtbar)
    if (t < C.dive2) { place(tim, P.tim1, dirTo(P.tim1, hm.position)); tim.userData.setFace(t > C.stomp + 0.3 ? 'angry' : 'scared'); }
    else { const u = clamp01((t - C.dive2) / 0.35); const base = P.tim1.clone().lerp(P.timLie, ease(u)); fallState(tim, base, Math.PI / 2, t, C.dive2, null, 'back', 0, 0.35); tim.userData.setFace('angry');
      sinkFx(Wd, 0, P.timLie.clone().add(V(-0.75, 0, 0)), 0.95, t, C.dive2 + 0.35, C.up2 + 3, { digits: [[0, 5]], hideAt: C.up2, numY: 0.8 }); }
  }
  // ---------- S35–S39: Riese stolpert, fällt, versinkt; Schlüssel ----------
  if (sc(C.trip2, C.open)) {
    out.mode = 'cellar';
    const hm = Wd.hm, tim = Wd.tim; hmOn(t);
    const ryH = Math.PI;   // fällt nach -z
    const base = P.hmStop.clone().lerp(P.hmLand, ease(clamp01((t - C.trip2) / 0.75)));
    // stemmt sich mühsam hoch (zu langsam), dann versinkt er
    const push = smooth(C.land + 0.6, C.land + 1.8, t) * (1 - smooth(C.sink2 - 0.6, C.sink2, t));
    fallState(hm, base, ryH, t, C.trip2, null, 'front', sinkDepth(t, C.sink2, 3.0, 0.9), 0.75);
    if (t > C.land) { hm.rotation.x = Math.PI / 2 - 0.42 * push; hm.position.y += 0.9 * push; hm.userData.arms.forEach((a, i) => { a.rotation.x = -1.6 + 0.4 * push; a.rotation.z = i ? 0.25 : -0.25; }); hm.userData.head.rotation.x = -0.5; }
    else hm.userData.arms.forEach((a, i) => { a.rotation.x = -2.4 * clamp01((t - C.trip2) / 0.6); });
    if (t > C.land && t < C.land + 0.3) out.shake = 1.0 * (1 - (t - C.land) / 0.3);
    hm.visible = hm.position.y > -2.2;
    const fm = hm.userData.face.material; fm.emissiveIntensity = 3.0 * (1 - smooth(C.sink2 + 0.35, C.sink2 + 0.65, t));
    sinkFx(Wd, 1, P.hmLand.clone().add(V(0, 0, -2.4)), 3.4, t, C.land + 0.15, C.sink2, { numY: 3.1, numS: 1.1 });
    // Tim liegt quer hinter den Stiefeln, steht bei „vier“ auf
    if (t < C.up2 + 0.4) { fallState(tim, P.timLie, Math.PI / 2, t, C.trip2 - 5, C.up2, 'back'); tim.userData.setFace(t < C.up2 ? 'angry' : 'grin');
      sinkFx(Wd, 0, P.timLie.clone().add(V(-0.75, 0, 0)), 0.95, t, C.dive2 + 0.35, C.up2 + 3, { digits: [[0, 5], [C.up2 - 0.12, 4]], hideAt: C.up2, numY: 0.8 }); }
    else {
      // läuft um den Riesen herum zum Schlüssel, hebt ihn bei Zahl 1 auf
      const kp = P.keys.clone().add(V(0.55, 0, 0.3));
      const k = walkTo(tim, P.timLie.clone().add(V(0.9, 0, 0)), kp, t, C.up2 + 0.4, C.keyGrab - 0.3, 0.8, 10);
      tim.userData.setFace(t > C.sink2 ? 'smirk' : 'shocked');
      if (k >= 1) { tim.rotation.y = dirTo(kp, P.keys); const g = smooth(C.keyGrab - 0.3, C.keyGrab, t); tim.userData.torso.rotation.x = 0.5 * g * (1 - smooth(C.keyGrab + 0.15, C.keyGrab + 0.5, t)); tim.userData.arms[1].rotation.x = -1.4 * g; if (t > C.keyGrab + 0.3) tim.userData.arms[1].rotation.x = -1.9; tim.userData.setFace(t > C.keyGrab + 0.2 ? 'grin' : 'smirk'); }
      if (t < C.sink2 + 0.2) tim.rotation.y = k < 1 ? tim.rotation.y : tim.rotation.y;
    }
    // Schlüssel fliegt vom Gürtel
    const keys = Wd.keys; keys.visible = true; const u = clamp01((t - C.trip2 - 0.25) / 0.6); const kp0 = P.hmStop.clone().add(V(0.4, 2.2, -0.4));
    if (t < C.keyGrab) { keys.position.lerpVectors(kp0, P.keys, u); keys.position.y = kp0.y * (1 - u) + Math.sin(Math.PI * u) * 1.2 + 0.0; keys.rotation.set(u * 6, u * 4, 0); if (u >= 1) keys.rotation.set(0, 0.6, 0); keys.visible = t > C.trip2 + 0.2; }
    else { tim.updateMatrixWorld(true); keys.position.copy(handPt(tim, 1)); keys.rotation.set(1.3, 0, 0); }
    sinkFx(Wd, 2, P.keys, 0.4, t, C.trip2 + 0.9, C.keyGrab + 0.25, { hideAt: C.keyGrab, numY: 0.55, numS: 0.3, digits: [[0, 5], [C.land + 0.9, 4], [C.sink2 - 0.6, 3], [C.keyGrab - 1.0, 2], [C.keyGrab - 0.4, 1]] });
  }
  // ---------- S40: Türen auf, Mütze zurück, alle durch den Gully raus ----------
  if (sc(C.open, C.dawn)) {
    out.mode = 'cellar';
    const tim = Wd.tim, mats = Wd.mats; const cg = Wd.cages[Wd.CAGE.mats]; const front = cg.front();
    const u = smooth(C.open, C.open + 0.35, t);
    [Wd.CAGE.mats, Wd.CAGE.torwart, Wd.CAGE.p1].forEach(i => Wd.cages[i].door.rotation.y = -1.9 * u);
    const F = V(Math.sin(cg.ry), 0, Math.cos(cg.ry)), Sd = V(F.z, 0, -F.x); const tp = front.clone().addScaledVector(Sd, 1.0).addScaledVector(F, 0.3); place(tim, tp, dirTo(tp, front)); tim.userData.setFace('grin');
    const mk = clamp01((t - C.open - 0.15) / 0.35); const c = cg.center(); place(mats, c.clone().lerp(front, mk), cg.ry); mats.userData.setFace(mk > 0.5 ? 'grin' : 'shocked'); mats.rotation.y = dirTo(mats.position, tim.position);
    mats.userData.beanie.visible = t > C.open + 0.6; if (!mats.userData.beanie.visible) { const cap = Wd.cap; cap.visible = true; cap.scale.setScalar(0.92); tim.updateMatrixWorld(true); cap.position.copy(handPt(tim, 1)).add(V(0, 0.1, 0)); cap.rotation.set(0, 0, 0); tim.userData.arms[1].rotation.x = -1.6 - 0.6 * smooth(C.open + 0.3, C.open + 0.55, t); }
    // Torwart und andere klettern hinten die Leiter hoch
    const ld = Wd.ladders[2]; ld.beam.material.opacity = 0.18; const lb = ld.base();
    place(Wd.torwart, lb.clone().add(V(0.15, 0.6 + 2.2 * clamp01((t - C.open) / 1.6), 0)), -Math.PI / 2); Wd.torwart.userData.arms.forEach((a, i) => a.rotation.x = -2.6 + 0.4 * Math.sin(t * 8 + i * 3)); Wd.torwart.userData.setFace('grin');
    place(Wd.prisoners[0], lb.clone().add(V(1.6, 0, 0.8)), -Math.PI / 2 + 0.3); pose(Wd.prisoners[0], { walk: t * 8, amp: 0.6 }); Wd.prisoners[0].userData.setFace('grin');
  }
  // ---------- Morgengrauen: Gullydeckel heben sich, Köpfe schauen raus ----------
  if (sc(C.dawn, C.morning)) {
    crowd(9, 0);
    const pops = [['plaza', Wd.mats, 0], ['a', Wd.torwart, 0.12], ['b', Wd.prisoners[1], 0.2], ['c', Wd.tim, 0.06]];
    pops.forEach(([k, av, d]) => { const l = Wd.lids[k]; const u = smooth(C.dawn + d, C.dawn + d + 0.3, t); const h = HOLES[k];
      l.position.set(h.x + 0.62 * u, l.userData.y0 + 0.05 + 0.25 * Math.sin(Math.PI * Math.min(1, u)) , h.z); l.rotation.z = -0.5 * u * (1 - u) * 4 * 0.3;
      if (u >= 1) l.position.y = l.userData.y0 + 0.02 + 0.04;
      place(av, V(h.x, h.y - 1.35 + 1.0 * smooth(C.dawn + d + 0.05, C.dawn + d + 0.3, t), h.z), 0.2 + d * 3); av.userData.setFace('grin'); av.userData.arms.forEach((a, i) => { a.rotation.x = -2.5; a.rotation.z = i ? 0.3 : -0.3; }); });
    Wd.mats.userData.beanie.visible = true;
  }
  // ---------- S41–S43: Morgens legt sich Tim hin, Abkürzung zur Schule ----------
  if (sc(C.morning, C.school)) {
    const tim = Wd.tim; const ry = -0.6;
    if (t < C.lie3) { walkTo(tim, P.home.clone().add(V(-1.1, 0, -0.4)), P.home, t, C.morning - 0.2, C.lie3 - 0.05, 0.45); tim.userData.setFace('smile'); }
    else { fallState(tim, P.home, ry, t, C.lie3, null, 'back', sinkDepth(t, C.sink3, 1.2, 0.5), 0.5); tim.userData.setFace('cool'); tim.userData.arms.forEach((a, i) => { if (t > C.lie3 + 0.5) { a.rotation.x = -2.8; a.rotation.z = i ? -0.5 : 0.5; } }); }
    const bag = Wd.bag; bag.visible = true; tim.updateMatrixWorld(true); bag.position.copy(tim.userData.torso.localToWorld(V(0, 1.0 * 0.36, -0.68 * 0.36))); bag.quaternion.copy(tim.getWorldQuaternion(new THREE.Quaternion())); bag.visible = tim.position.y > -0.8;
    sinkFx(Wd, 0, P.home.clone().add(V(-Math.sin(ry) * 0.75, 0, -Math.cos(ry) * 0.75)), 1.2, t, C.lie3 + 0.4, C.sink3, { digits: [[0, 5], [W(42, 'Fünf'), 4], [W(42, 'Fünf') + 0.18, 3], [W(42, 'Sekunden'), 2], [W(42, 'Sekunden') + 0.25, 1]], numY: 0.9, numS: 0.45 });
    // Nachbarin schaut entspannt zu
    place(A[13], P.home.clone().add(V(2.6, 0, 1.6)), dirTo(P.home.clone().add(V(2.6, 0, 1.6)), P.home)); A[13].userData.setFace('smile'); pose(A[13], { wave: true }); A[13].userData.arms[1].rotation.z = 2.3 + 0.3 * Math.sin(t * 10);
  }
  if (t >= C.school) {
    crowd(11, 4);
    const tim = Wd.tim, mats = Wd.mats; const h = HOLES.school; const l = Wd.lids.school;
    const u = smooth(C.school, C.school + 0.3, t); l.position.set(h.x - 0.7 * u, l.userData.y0 + 0.2 * Math.sin(Math.PI * u), h.z + 0.3 * u); if (u >= 1) l.position.y = l.userData.y0 + 0.04;
    const up = smooth(C.school + 0.05, C.school + 0.6, t);
    place(tim, V(h.x, h.y - 1.5 + 1.5 * up, h.z), -Math.PI / 2 + 0.6 * (1 - up)); tim.userData.setFace(t > C.wink ? 'wink' : 'grin');
    if (up < 1) tim.userData.arms.forEach((a, i) => { a.rotation.x = -2.6 + 0.3 * Math.sin(t * 9 + i * 3); });
    else { tim.position.x -= 0.0; tim.rotation.y = dirTo(tim.position, V(h.x - 4, 0, h.z + 1.5)); pose(tim, {}); }
    if (t > C.wink - 0.3) tim.rotation.y = -Math.PI / 2 + 0.35;
    const bag = Wd.bag; bag.visible = true; tim.updateMatrixWorld(true); bag.position.copy(tim.userData.torso.localToWorld(V(0, 1.0 * 0.36, -0.68 * 0.36))); bag.quaternion.copy(tim.getWorldQuaternion(new THREE.Quaternion()));
    place(mats, V(h.x - 1.4, PLAZA_Y, h.z - 1.0), dirTo(V(h.x - 1.4, 0, h.z - 1.0), V(h.x, 0, h.z))); mats.userData.setFace('grin'); if (t > C.school + 0.8) { pose(mats, { wave: true }); mats.userData.arms[1].rotation.z = 2.4 + 0.3 * Math.sin(t * 10); }
  }
  // Haare unter Mützen anpassen: Mats trägt seine Mütze, Tim nur nachts (Mats' Mütze auf dem Kopf)
  Wd.mats.userData.setHat(Wd.mats.userData.beanie.visible && Wd.mats.visible);
  Wd.tim.userData.setHat(out.mode === 'night' && t >= C.night2 && t < C.cellar && Wd.cap.visible);
  return out;
}
