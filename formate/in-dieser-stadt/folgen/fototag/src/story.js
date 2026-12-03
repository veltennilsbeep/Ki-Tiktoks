// Staging Fototag: alle Zeiten aus plan/timeline.json (Satz-/Wortzeiten der echten Stimme)
import * as THREE from 'three';
import { S, E, W, WE, TL } from './timeline.js';
import { pose } from './avatar.js';
import { V, SCHOOL, HALL, HOME, OMA, RISER, TOWNCAM, SCHOOLCAM, RISER_SLOTS, portraitTex } from './world.js';
import { smooth, clamp01 } from './assets.js';
import { CAST } from './cast.js';

export const C = {};
export const FREEZES = [];
const FZ = 0.33;   // Dauer eines Foto-Standbilds
export function computeCues() {
  Object.assign(C, {
    school1: S(1) - 0.04, klickUp: S(2) - 0.04, breit: W(3, 'breitesten'), flash1: W(3, 'verschwindet') + 0.12, hall1: S(6) - 0.04, town2: S(8) - 0.04, eis: S(9) - 0.04,
    witz: S(10) - 0.04, oma: S(11) - 0.04, cakeFlash: WE(11, 'böse') - 0.25, klickWalk: S(12) - 0.04, ben0: S(14) - 0.04,
    bf1: W(15, 'blinzle') + 0.1, bf2: S(16) + 0.08, bf3: W(16, 'Foto') + 0.05, point: S(17) - 0.04, home: S(18) - 0.04,
    emil: S(21) - 0.04, emilTw: W(21, 'Emil'), emilFlash: W(21, 'erwischt') + 0.15, hallN: S(24) - 0.04, mama: S(25) - 0.04, anniFr: S(27) - 0.04,
    flashback: S(29) - 0.04, anniFlash: W(30, 'ihr') + 0.05, stadt: S(31) - 0.04, hob: W(32, 'hob'), augen: S(33) - 0.04, spiegel: W(34, 'Spiegel'),
    blitz: S(35) + 0.02, selbst: S(36) - 0.04, card: S(37) - 0.04, hall2: S(38) - 0.04, back: S(39) - 0.04, emilRun: S(40) - 0.04, anni: S(41) - 0.04, hug: S(43) - 0.04,
    final: S(44) - 0.04, lachen: W(44, 'lachen'), ich: S(45) - 0.04, finalFlash: W(46, 'Augen') + 0.05,
  });
  FREEZES.length = 0;
  [C.flash1, C.cakeFlash, C.bf1, C.bf2, C.bf3, C.emilFlash, C.anniFlash].forEach(a => FREEZES.push([a, FZ]));
  FREEZES.push([C.finalFlash, 99]);
}
const FLASHES = () => [C.flash1, C.cakeFlash, C.bf1, C.bf2, C.bf3, C.emilFlash, C.anniFlash, C.finalFlash];

const dirTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const ping = (u) => { const f = u - Math.floor(u); return Math.floor(u) % 2 ? 1 - f : f; };
function place(av, p, ry) { av.position.copy(p); av.rotation.set(0, ry, 0); av.visible = true; }
function laughBob(av, t, amt = 1) { const h = av.userData.head; h.rotation.x = (-0.16 - 0.07 * Math.sin(t * 26)) * amt; av.userData.torso.position.y = 0.015 * Math.abs(Math.sin(t * 26)) * amt; }
function reset(av) { av.userData.torso.position.set(0, 0, 0); av.userData.head.rotation.set(0, 0, 0); av.rotation.set(0, 0, 0); av.userData.setMouthOpen(false); pose(av, {}); }
function sitPose(av) { pose(av, { sit: true }); av.userData.arms.forEach(a => { a.rotation.x = -0.5; }); }
function walkTo(av, a, b, t, t0, t1, amp = 0.55) { const k = clamp01((t - t0) / (t1 - t0)); av.position.lerpVectors(a, b, k); av.rotation.y = dirTo(a, b); av.visible = true; pose(av, { walk: k < 1 && k > 0 ? t * 7 : null, amp }); return k; }
const handPt = (av, side = 1) => { av.updateMatrixWorld(true); return av.userData.arms[side].localToWorld(V(0, -0.7, 0.12)); };
/** Figur auf Podest-Platz: rows: -1 = Boden davor, 0..2 = Stufen */
function onRiser(av, base, row, i, n, w = 1.05) {
  const p = row < 0 ? V((i - (n - 1) / 2) * w, 0, 0.95) : RISER_SLOTS(n, row, w)[i];
  place(av, base.clone().add(p), 0); pose(av, {}); av.userData.arms.forEach((a, k) => { a.rotation.z = k ? 0.08 : -0.08; });
}
function cardFall(card, p0, t, t0, spec, face, knockT = null, gy = 0.012) {
  const k = clamp01((t - t0) / 0.8); if (t < t0) { card.visible = false; return; }
  card.visible = true; const e = 1 - (1 - k) * (1 - k);
  card.position.set(p0.x + Math.sin(k * 7) * 0.25 * (1 - k), p0.y * (1 - e) + gy * e + 0.012, p0.z + 0.35 * e);
  card.rotation.set(-0.0 + Math.sin(k * 9) * 0.8 * (1 - k), k * 2.2, Math.cos(k * 8) * 0.6 * (1 - k));
  const knock = knockT != null && t > knockT ? (Math.floor((t - knockT) * 5) % 2 ? 1 : 2) : 0;
  card.userData.pic.material.map = portraitTex(spec, face, { knock }); card.userData.pic.material.needsUpdate = true;
}
function knockArm(av, t, side = 1) { const a = av.userData.arms[side]; a.rotation.x = -2.0 + 0.25 * Math.max(0, Math.sin(t * 16)); a.rotation.z = (side ? 1 : -1) * -0.25; }

export function stageFrame(Wd, tr, t) {
  const out = { mode: 'day', shake: 0, blackout: 1, sepia: 0, flash: 0, border: 0, leaves: false };
  const people = [Wd.ben, Wd.mama, Wd.klick, Wd.emil, Wd.anni, Wd.mamaYoung, Wd.oma, Wd.eismann, ...Wd.kids, ...Wd.adults];
  people.forEach(a => { a.visible = false; reset(a); });
  Object.values(Wd.minis).forEach(m => { m.visible = false; reset(m); });
  Wd.cards.forEach(c => c.visible = false); Wd.mirror.visible = false; Wd.beam.visible = false; Wd.torch.intensity = 0; Wd.torchProp.visible = false;
  Wd.hats.forEach(h => h.visible = false); Wd.townRisers.visible = false; Wd.finalTable.visible = false;
  const cam = Wd.camera; cam.visible = false; cam.userData.tip.rotation.set(0, 0, 0); cam.userData.light.intensity = 0; cam.userData.bulbM.emissiveIntensity = 0.1;
  Wd.updateFountain(t);
  // Blitz-Helligkeit (echte Zeit, damit er auch im Standbild abklingt)
  for (const f of FLASHES()) { const d = tr - f; if (d >= 0 && d < 0.5) out.flash = Math.max(out.flash, 0.85 * Math.exp(-d * 9)); if (d >= -0.02 && d < 0.12) { cam.userData.light.intensity = 60; cam.userData.bulbM.emissiveIntensity = 8; } }
  for (const [a, dd] of FREEZES) if (tr >= a && tr < a + dd) out.border = smooth(a, a + 0.05, tr);

  // Rahmen im Flur: Standard = Porträts
  Wd.frames.forEach(f => { const m = f.userData.back.material; if (m.map !== f.userData.portrait) { m.map = f.userData.portrait; m.needsUpdate = true; } });
  const setBack = (i, tex) => { const m = Wd.frames[i].userData.back.material; if (m.map !== tex) { m.map = tex; m.needsUpdate = true; } };
  const FR = Wd.FRAME; const frPos = i => { const f = Wd.frames[i]; f.updateMatrixWorld(true); return f.getWorldPosition(V(0, 0, 0)); };
  const inFrame = (mini, i) => { const p = frPos(i); place(mini, V(p.x, 1.02, p.z + 0.2), 0); pose(mini, {}); };
  if (!Wd._bd) Wd._bd = { a: Wd.backdropTex('#9ab0c8'), s: Wd.backdropTex('#c8b088') };
  const plate = Wd.frames[FR.klick].userData.plateM; if (!Wd._plates) Wd._plates = { orig: plate.map };

  // ================= Szenen =================
  const sc = (a, b) => t >= a && t < b;
  // ---------- 0: Stadt im Herbst, alle grimmig ----------
  const townCrowd = (t0) => {
    const A = Wd.adults;
    walkTo(A[0], V(-9, 0, 4), V(-3, 0, 9.5), ping((t - t0) / 6), 0, 1); walkTo(A[1], V(6, 0, 9), V(9, 0, 1), ping((t - t0) / 5 + 0.3), 0, 1);
    walkTo(A[2], V(-4, 0, -8), V(4, 0, -9.5), ping((t - t0) / 7 + 0.5), 0, 1); place(A[3], V(-3.4, 0, 4.6), 2.6); place(A[4], V(-2.4, 0, 4.9), -2.5);
    place(A[5], V(4.3, 0, 4.6), -0.6); place(A[6], V(10.5, 0, 2.2), -1.6); walkTo(A[7], V(12, 0, -4), V(5, 0, 6), ping((t - t0) / 8 + 0.1), 0, 1);
    place(A[8], V(-10.2, 0, -6), 1.2); walkTo(A[9], V(-12, 0, 9), V(-6, 0, 12), ping((t - t0) / 6 + 0.7), 0, 1);
    A.slice(0, 10).forEach(a => a.userData.setFace('grim'));
  };
  if (t < C.school1) { townCrowd(0); out.leaves = true; }
  if (sc(C.town2, C.oma) || sc(C.klickWalk, C.ben0 + 0.0) || sc(C.ben0, S(15) - 0.04)) { townCrowd(5); out.leaves = true; }
  // ---------- 1–5: Schulhof, Klassenfoto, ein Kind verschwindet ----------
  const schoolSetup = (klickMode = 'under') => {
    cam.visible = true; cam.position.copy(SCHOOLCAM); cam.rotation.set(0, Math.PI, 0);
    place(Wd.klick, SCHOOLCAM.clone().add(V(0.05, 0, -0.95 + 0.0)), Math.PI);
    Wd.klick.position.z = SCHOOLCAM.z + 0.95; Wd.klick.userData.setFace('creepysmile');
    if (klickMode === 'under') { Wd.klick.userData.torso.rotation.x = 0; Wd.klick.userData.head.rotation.x = 0.55; Wd.klick.position.z = SCHOOLCAM.z + 0.75; Wd.klick.userData.arms.forEach(a => a.rotation.x = -1.2); }
    else if (klickMode === 'stand') { Wd.klick.userData.arms[1].rotation.x = -0.9; Wd.klick.userData.arms[1].rotation.z = 0.2; }
  };
  const SB = SCHOOL.clone().add(V(0, 0, -3.2));
  if (sc(C.school1, C.hall1)) {
    out.leaves = true;
    schoolSetup(t < C.klickUp ? 'under' : 'stand');
    const K = Wd.kids; const L = [[0, 0, 0, 4], [2, 0, 1, 4], [3, 0, 2, 4], [4, 0, 3, 4], [5, 1, 0, 4], [6, 1, 1, 4], [7, 1, 2, 4], [8, 1, 3, 4], [9, 2, 0, 3], [10, 2, 1, 3], [11, 2, 2, 3]];
    L.forEach(([k, row, i, n]) => { onRiser(K[k], SB, row, i, n, 1.15); K[k].userData.setFace(t > C.flash1 + 0.3 ? (k % 3 ? 'scared' : 'shocked') : 'grim'); });
    // Opfer: vorne in der Mitte am Boden
    const v = K[1]; if (t < C.flash1) { onRiser(v, SB, -1, 0, 1); v.userData.setFace(t >= C.breit ? 'smile' : 'grim'); if (t >= C.breit) v.userData.head.rotation.x = -0.06; }
    cardFall(Wd.cards[0], SB.clone().add(V(0, 1.35, 0.95)), t, C.flash1 + 0.02, Wd.victimSpec, 'scared', C.flash1 + 0.9);
  }
  // ---------- 6–7: Rathausflur (Tag) ----------
  if (sc(C.hall1, C.town2)) {
    out.mode = 'hallDay';
    inFrame(Wd.minis.victim, FR.victim); Wd.minis.victim.userData.setFace('scared'); knockArm(Wd.minis.victim, t); setBack(FR.victim, Wd._bd.a);
    inFrame(Wd.minis.waveA, FR.waveA); setBack(FR.waveA, Wd._bd.s); inFrame(Wd.minis.waveB, FR.waveB); setBack(FR.waveB, Wd._bd.a);
    [Wd.minis.waveA, Wd.minis.waveB].forEach((m, i) => { m.userData.setFace(i ? 'cry' : 'smile'); const a = m.userData.arms[1]; a.rotation.z = 2.3 + 0.35 * Math.sin(t * 5 + i * 2); });
  }
  // ---------- 9: Eiswagen ----------
  if (sc(C.eis, C.witz)) { place(Wd.eismann, V(9.2, 0, -6.4), -0.2); pose(Wd.eismann, {}); Wd.eismann.userData.setFace('grim'); Wd.eismann.userData.arms.forEach((a, i) => { a.rotation.x = -1.35; a.rotation.z = i ? -0.75 : 0.75; }); }
  else { place(Wd.eismann, V(9.2, 0, -6.4), -0.2); Wd.eismann.userData.setFace('grim'); }
  if (!(t < C.oma || sc(C.klickWalk, S(15) - 0.04))) Wd.eismann.visible = false;
  // ---------- 10: Witze verboten ----------
  if (sc(C.witz, C.oma)) {
    const a = Wd.adults[3], b = Wd.adults[4]; place(a, V(-6.7, 0, -0.7), 0.25); place(b, V(-7.55, 0, 0.05), 2.29);
    const k = smooth(C.witz + 0.25, C.witz + 0.5, t); a.userData.setFace(t < W(10, 'verboten') ? 'smirk' : 'scared'); a.userData.arms[1].rotation.x = -1.3 * k * (t < W(10, 'verboten') ? 1 : 0.2); a.userData.arms[1].rotation.z = 0.4 * Math.sin(t * 6);
    b.userData.setFace('angry'); if (t >= W(10, 'verboten') - 0.1) { b.userData.arms[1].rotation.x = -2.3; b.userData.arms[1].rotation.z = 0.35; }
  }
  // ---------- 11: Omas Geburtstagsfoto ----------
  if (sc(C.oma, C.klickWalk)) {
    out.mode = 'indoor';
    const fam = [[Wd.oma, V(0, 0, -1.4)], [Wd.adults[10], V(-1.05, 0, -1.45)], [Wd.adults[11], V(1.05, 0, -1.45)], [Wd.kids[6], V(-0.55, 0, -0.95)]];
    fam.forEach(([a, p], i) => { place(a, OMA.clone().add(p), 0); pose(a, {}); a.userData.setFace(i === 0 ? 'grim' : i === 3 ? 'grim' : 'grim');
      const h = Wd.hats[i]; h.visible = true; a.updateMatrixWorld(true); a.userData.head.getWorldPosition(h.position); h.position.y += 0.42 * a.scale.x + 0.15; });
    Wd.kids[6].scale.setScalar(0.92);
  }
  // ---------- 12–13: Herr Klick geht über den Platz ----------
  if (sc(C.klickWalk, C.ben0)) {
    walkTo(Wd.klick, V(-7, 0, 1.2), V(1.5, 0, 7.6), t, C.klickWalk - 0.3, C.ben0 + 0.6, 0.5); Wd.klick.userData.setFace('creepysmile');
    // Leute weichen zurück
    [Wd.adults[3], Wd.adults[4], Wd.adults[5]].forEach((a, i) => { a.userData.setFace('scared'); const d = a.position.clone().sub(Wd.klick.position); if (d.length() < 3.5) a.position.addScaledVector(d.setY(0).normalize(), (3.5 - d.length()) * 0.5); a.rotation.y = dirTo(a.position, Wd.klick.position); });
  }
  // ---------- 14: Und ich? ----------
  if (sc(C.ben0, S(15) - 0.04)) { place(Wd.ben, V(-5.0, 0, 8.6), 0.5); pose(Wd.ben, {}); Wd.ben.userData.setFace('nervous'); Wd.ben.userData.arms.forEach((a, i) => { a.rotation.x = -0.3; a.rotation.z = i ? -0.15 : 0.15; }); Wd.ben.userData.head.rotation.y = -0.25 + 0.3 * Math.sin(t * 2); }
  // ---------- 15–17: Ben blinzelt auf jedem Foto ----------
  if (sc(S(15) - 0.04, C.home)) {
    out.leaves = true; schoolSetup('stand');
    const K = Wd.kids; const photo = t < C.bf2 - 0.1 ? 0 : t < C.bf3 - 0.1 ? 1 : 2;
    const sets = [
      { ben: [1, 1, 4], kids: [[0, 0, 0, 4], [2, 0, 1, 4], [3, 0, 2, 4], [4, 0, 3, 4], [5, 1, 0, 4], [6, 1, 2, 4], [7, 1, 3, 4], [9, 2, 0, 3], [10, 2, 1, 3], [11, 2, 2, 3]] },
      { ben: [-1, 1, 3], kids: [[3, -1, 0, 3], [4, -1, 2, 3], [0, 0, 0, 4], [2, 0, 1, 4], [5, 0, 2, 4], [6, 0, 3, 4], [7, 1, 0, 3], [8, 1, 1, 3], [9, 1, 2, 3]] },
      { ben: [2, 1, 3], kids: [[0, 0, 0, 4], [2, 0, 1, 4], [3, 0, 2, 4], [4, 0, 3, 4], [5, 1, 0, 4], [6, 1, 1, 4], [7, 1, 2, 4], [8, 1, 3, 4], [9, 2, 0, 3], [11, 2, 2, 3]] }][photo];
    sets.kids.forEach(([k, row, i, n]) => { onRiser(K[k], SB, row, i, n, 1.15); K[k].userData.setFace('grim'); });
    onRiser(Wd.ben, SB, sets.ben[0], sets.ben[1], sets.ben[2], 1.15); Wd.ben.userData.setFace('blink');
    if (t >= C.point) {   // alle zeigen auf Ben
      Wd.ben.userData.setFace('nervous');
      sets.kids.forEach(([k], j) => { const a = K[k]; a.rotation.y = dirTo(a.position, Wd.ben.position) * smooth(C.point, C.point + 0.3, t); if (j % 2 === 0) a.userData.arms[1].rotation.x = -1.5 * smooth(C.point + 0.1, C.point + 0.35, t); a.userData.setFace(j % 3 ? 'smirk' : 'wink'); });
      Wd.klick.visible = t < C.point + 0.2;
    }
  }
  // ---------- 18–20: Bens Zimmer, Taschenspiegel ----------
  if (sc(C.home, C.emil)) {
    out.mode = 'room';
    const hb = HOME.clone();
    place(Wd.mama, hb.clone().add(V(0.62, 0.0, -0.45)), -Math.PI / 2 - 0.55); sitPose(Wd.mama); Wd.mama.userData.setFace('smile');
    place(Wd.ben, hb.clone().add(V(0.62, 0.045, -1.45)), -Math.PI / 2 + 0.55); sitPose(Wd.ben);
    // Mama hält den Spiegel vor Bens Gesicht; Spiegel so gedreht, dass die Kamera Bens Gesicht darin sieht
    Wd.ben.updateMatrixWorld(true); Wd.mama.updateMatrixWorld(true);
    const bh = Wd.ben.userData.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.2, 0)), mh = Wd.mama.userData.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.2, 0));
    const fwB = V(Math.sin(Wd.ben.rotation.y), 0, Math.cos(Wd.ben.rotation.y));
    const mp = bh.clone().addScaledVector(fwB, 0.6).add(V(0, -0.1, 0)); Wd.mirror.visible = true; Wd.mirror.position.copy(mp);
    const side = V(-fwB.z, 0, fwB.x); if (side.dot(Wd.mama.position.clone().sub(Wd.ben.position)) > 0) side.negate(); Wd.mirrorCam = bh.clone().addScaledVector(fwB, -0.12).addScaledVector(side, 0.5).add(V(0, 0.1, 0));
    const nb = bh.clone().sub(mp).normalize().add(Wd.mirrorCam.clone().sub(mp).normalize()); Wd.mirror.lookAt(mp.clone().add(nb));
    const arm = Wd.mama.userData.arms[0]; arm.rotation.x = -1.3; arm.rotation.z = 0.35; Wd.mama.userData.head.rotation.x = 0.1;
    const blinkOn = t >= C.home + 0.5 && (Math.floor((t - C.home) * 1.6) % 2 === 1 || t >= W(20, 'Augen'));
    Wd.ben.userData.setFace(t >= W(20, 'zählt') ? (t >= WE(20, 'nicht') - 0.2 ? 'smile' : 'blink') : blinkOn ? 'blink' : 'nervous');
    Wd.ben.userData.head.rotation.y = -0.15;
    if (t >= S(20)) Wd.mama.userData.setFace(t >= W(20, 'zählt') ? 'grin' : 'smile');
  }
  // ---------- 21–23: Emil verschwindet ----------
  if (sc(C.emil, C.hallN)) {
    out.leaves = true; schoolSetup('stand');
    const K = Wd.kids; [[0, 0, 0, 4], [2, 0, 1, 4], [3, 0, 2, 4], [4, 0, 3, 4], [5, 1, 0, 4], [6, 1, 1, 4], [7, 1, 2, 4], [8, 1, 3, 4], [9, 2, 0, 3], [10, 2, 1, 3], [11, 2, 2, 3]].forEach(([k, row, i, n]) => { onRiser(K[k], SB, row, i, n, 1.15); K[k].userData.setFace(t > C.emilFlash + 0.3 ? 'shocked' : 'grim'); });
    onRiser(Wd.ben, SB, -1, 1, 3, 1.15);
    if (t < C.emilFlash) { onRiser(Wd.emil, SB, -1, 0, 3, 1.15); Wd.emil.rotation.y = 0.12; Wd.emil.userData.setFace(t >= C.emilTw && Math.floor(t * 7) % 3 !== 0 ? 'smirk' : 'grim'); if (t >= C.emilTw) Wd.emil.userData.torso.position.y = 0.01 * Math.sin(t * 40); }
    Wd.ben.userData.setFace(t < C.emilFlash + 0.25 ? 'blink' : t < S(22) + 0.2 ? 'shocked' : 'cry');
    if (t >= C.emilFlash + 0.3) { const k = smooth(C.emilFlash + 0.3, C.emilFlash + 0.7, t); Wd.ben.rotation.y = -0.9 * k; Wd.ben.userData.head.rotation.x = 0.35 * smooth(S(23) - 0.2, S(23) + 0.2, t); }
    const p0 = SB.clone().add(V(-1.15, 1.35, 0.95));
    cardFall(Wd.cards[1], p0, t, C.emilFlash + 0.02, CAST.emil, 'scared', C.emilFlash + 1.0);
  }
  // ---------- 24–28: Flur nachts ----------
  if (sc(C.hallN, C.flashback)) {
    out.mode = 'hallNight';
    const pe = frPos(FR.emil), pa = frPos(FR.anni);
    inFrame(Wd.minis.emil, FR.emil); setBack(FR.emil, Wd._bd.a); Wd.minis.emil.userData.setFace('scared'); { const a = Wd.minis.emil.userData.arms[1]; a.rotation.x = -1.9; a.rotation.z = -0.35; }
    inFrame(Wd.minis.anni, FR.anni); setBack(FR.anni, Wd._bd.s); Wd.minis.anni.userData.setFace('smile'); Wd.minis.anni.userData.arms[1].rotation.z = 2.3 + 0.3 * Math.sin(t * 3);
    inFrame(Wd.minis.waveA, FR.waveA); setBack(FR.waveA, Wd._bd.s); Wd.minis.waveA.userData.arms[1].rotation.z = 2.3 + 0.3 * Math.sin(t * 4);
    inFrame(Wd.minis.victim, FR.victim); setBack(FR.victim, Wd._bd.a); Wd.minis.victim.userData.setFace('cry');
    // Ben schleicht vom Ostende zu Emils Bild
    const b0 = V(pe.x + 2.6, 0, 0.2), b1 = V(pe.x + 0.15, 0, -1.15);
    if (t < C.mama) { walkTo(Wd.ben, b0, b1, t, C.hallN - 0.2, C.mama - 0.3, 0.35); if (t >= C.mama - 0.3) { place(Wd.ben, b1, Math.PI); pose(Wd.ben, {}); } Wd.ben.userData.setFace(t > C.mama - 0.5 ? 'cry' : 'nervous'); }
    else { place(Wd.ben, b1, t < C.mama + 0.35 ? Math.PI : -Math.PI / 2 - 0.2); pose(Wd.ben, {}); Wd.ben.userData.setFace(t < S(26) ? 'shocked' : 'scared');
      if (t >= S(26)) { walkTo(Wd.ben, b1, V(pa.x + 1.7, 0, -0.9), t, S(26) + 0.1, S(27) + 0.4, 0.35); Wd.ben.userData.setFace('scared'); } }
    if (t < C.mama + 0.35) { Wd.ben.userData.arms[0].rotation.x = -1.2; }
    // Mama mit Taschenlampe vor Annis Bild
    place(Wd.mama, V(pa.x + 0.75, 0, -0.7), -2.68); pose(Wd.mama, {}); Wd.mama.userData.setFace(t >= S(28) ? 'cry' : 'grim');
    const am = Wd.mama.userData.arms[1]; am.rotation.x = -1.2; am.rotation.z = 0.05;
    if (t >= S(28)) { const al = Wd.mama.userData.arms[0]; al.rotation.x = -1.75 * smooth(S(28), S(28) + 0.4, t); al.rotation.z = -0.2; }
    const hp = handPt(Wd.mama, 1); Wd.torchProp.visible = true; Wd.torchProp.position.copy(hp); const tgt = V(pa.x, 1.9, pa.z); Wd.torchProp.lookAt(tgt);
    Wd.torch.position.copy(hp); Wd.torch.target.position.copy(tgt); Wd.torch.intensity = 26;
  }
  // ---------- 29–30: Rückblende 1996 (Sepia) ----------
  if (sc(C.flashback, C.stadt)) {
    out.sepia = 1; out.leaves = true; schoolSetup('stand');
    const K = Wd.kids; [[0, 0, 0, 4], [2, 0, 1, 4], [3, 0, 2, 4], [4, 0, 3, 4], [5, 1, 0, 4], [6, 1, 1, 4], [7, 1, 2, 4], [8, 1, 3, 4], [9, 2, 0, 3], [11, 2, 2, 3]].forEach(([k, row, i, n]) => { onRiser(K[k], SB, row, i, n, 1.15); K[k].userData.setFace('grim'); });
    onRiser(Wd.mamaYoung, SB, -1, 0, 2, 1.15); Wd.mamaYoung.userData.setFace(t < C.anniFlash + 0.3 ? 'blink' : 'shocked');
    if (t < C.anniFlash) { onRiser(Wd.anni, SB, -1, 1, 2, 1.15); Wd.anni.userData.setFace('smile'); }
    if (t >= C.anniFlash + 0.3) Wd.mamaYoung.rotation.y = 0.9 * smooth(C.anniFlash + 0.3, C.anniFlash + 0.6, t);
  }
  // ---------- 31–37: großes Stadtfoto ----------
  const townPhoto = (happy) => {
    Wd.townRisers.visible = true; const A = Wd.adults, K = Wd.kids;
    const ground = happy ? [K[0], K[1], K[2], Wd.emil, Wd.ben, Wd.anni, K[3], K[4]] : [K[0], K[2], K[3], Wd.ben, K[4], K[5], K[7]];
    const r0 = [A[0], A[1], A[2], A[3], A[4], A[5], A[6]], r1 = [A[7], A[8], A[9], Wd.mama, A[10], A[11], A[12]], r2 = [A[13], A[14], Wd.oma, A[15], Wd.eismann, A[16]];
    if (happy) { r1.splice(3, 1, A[17]); ground.splice(5, 0, Wd.mama); }
    ground.forEach((a, i) => onRiser(a, RISER, -1, i, ground.length, 1.02)); r0.forEach((a, i) => onRiser(a, RISER, 0, i, r0.length, 1.15)); r1.forEach((a, i) => onRiser(a, RISER, 1, i, r1.length, 1.15)); r2.forEach((a, i) => onRiser(a, RISER, 2, i, r2.length, 1.3));
    [...ground, ...r0, ...r1, ...r2].forEach((a, i) => { a.userData.setFace(happy ? 'grin' : 'grim'); if (happy && t >= C.lachen) laughBob(a, t + i * 0.37, 0.8); });
  };
  if (sc(C.stadt, C.hall2)) {
    out.leaves = true; townPhoto(false);
    cam.visible = true; cam.position.copy(TOWNCAM); cam.rotation.set(0, Math.PI, 0);
    const kl = t < C.blitz + 0.04;
    if (kl) { place(Wd.klick, TOWNCAM.clone().add(V(0.0, 0, 0.85)), Math.PI); Wd.klick.userData.setFace('creepysmile');
      if (t >= C.hob) { const k = smooth(C.hob, C.hob + 0.35, t); Wd.klick.userData.arms[1].rotation.z = 2.3 * k; Wd.klick.userData.arms[1].rotation.x = -0.3 * k; Wd.klick.userData.arms[0].rotation.x = -1.0 * k; Wd.klick.userData.head.rotation.x = 0.25 * k; Wd.klick.position.z -= 0.15 * k; } }
    // Ben: Augen offen, Spiegel hoch
    Wd.ben.userData.setFace(t < C.augen ? 'blink' : t < C.blitz + 0.5 ? 'angry' : t < C.card ? 'shocked' : 'smile');
    const up = smooth(C.spiegel - 0.15, C.spiegel + 0.25, t) * (1 - smooth(C.card, C.card + 0.4, t));
    const arm = Wd.ben.userData.arms[1]; arm.rotation.x = -2.05 * up; arm.rotation.z = 0.12 * up;
    if (up > 0.02) { Wd.mirror.visible = true; const mp = handPt(Wd.ben, 1).add(V(0, 0.06, 0.03)); Wd.mirror.position.copy(mp);
      Wd.klick.updateMatrixWorld(true); Wd.mirrorCam = mp.clone().add(V(0.32, 0.12, 0.42)); const kh = Wd.klick.visible ? Wd.klick.userData.head.getWorldPosition(V(0, 0, 0)).add(V(0, 0.15, 0)) : cam.userData.flashPos();
      const nb = kh.sub(mp).normalize().add(Wd.mirrorCam.clone().sub(mp).normalize()); Wd.mirror.lookAt(mp.clone().add(nb)); }
    else if (t >= C.augen) { Wd.mirror.visible = true; Wd.mirror.position.copy(handPt(Wd.ben, 1)).add(V(0, 0.05, 0.08)); Wd.mirror.rotation.set(-Math.PI / 2, 0, 0); }
    if (t >= C.spiegel) Wd.mama.userData.setFace(t < C.card ? 'shocked' : 'tearsmile');
    // Blitz: Strahl zum Spiegel und zurück
    const d = t - C.blitz;
    if (d >= -0.03 && d < 0.35) { cam.userData.light.intensity = 90 * Math.exp(-Math.max(0, d) * 8); cam.userData.bulbM.emissiveIntensity = 10;
      const a = cam.userData.flashPos(), b = Wd.mirror.position.clone(); const L = a.distanceTo(b); Wd.beam.visible = true; Wd.beam.position.copy(a).lerp(b, 0.5); Wd.beam.scale.set(1, L, 1);
      Wd.beam.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); Wd.beam.material.opacity = 0.85 * Math.exp(-Math.max(0, d) * 7); }
    if (d >= 0 && d < 0.55) out.flash = Math.max(out.flash, 0.95 * Math.exp(-d * 6.5));
    if (d > 0.02 && d < 0.32) out.shake = 1 - (d - 0.02) / 0.3;
    // Kamera kippt um, Foto flattert
    if (t >= C.blitz + 0.05) { const k = smooth(C.blitz + 0.15, C.blitz + 0.75, t); cam.userData.tip.rotation.x = -1.45 * k * k; }
    if (t >= C.blitz) { cardFall(Wd.cards[0], TOWNCAM.clone().add(V(0.2, 1.7, -0.3)), t, C.blitz + 0.1, CAST.klick, 'creepysmile', C.card + 0.3, 0.085); Wd.cards[0].position.z = TOWNCAM.z - 1.0 + 0.35 * clamp01((t - C.blitz - 0.1) / 0.8); }
    if (t >= C.selbst) [Wd.adults[0], Wd.adults[1], Wd.kids[0]].forEach(a => a.userData.setFace('shocked'));
  }
  // ---------- 38: Herr Klick hängt im Flur ----------
  if (sc(C.hall2, C.back)) {
    out.mode = 'hallDay';
    Wd.frames.forEach((f, i) => { const m = f.userData.back.material; if (m.map !== Wd.emptyTex) { m.map = Wd.emptyTex; m.needsUpdate = true; } });
    inFrame(Wd.minis.klick, FR.klick); setBack(FR.klick, Wd._bd.a); Wd.minis.klick.userData.setFace('creepysmile'); knockArm(Wd.minis.klick, t, 1); knockArm(Wd.minis.klick, t + 0.1, 0);
    if (!Wd._plates.klick) { Wd._plates.klick = Wd.frames[FR.klick].userData.plateM.map.constructor; }
  }
  { const pm = Wd.frames[FR.klick].userData.plateM; const want = t >= C.hall2 ? (Wd._plates.k ||= (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#b8933f'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#2a1e0a'; x.font = 'bold 62px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HERR KLICK', 256, 68); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })()) : Wd._plates.orig; if (pm.map !== want) { pm.map = want; pm.needsUpdate = true; } }
  // ---------- 39–43: alle sind zurück ----------
  if (sc(C.back, C.final)) {
    out.leaves = true;
    const kidsBack = [Wd.kids[1], Wd.kids[8], Wd.kids[9], Wd.kids[10], Wd.kids[11], Wd.kids[5]];
    const spots = [[-5.8, 7.8, 0.6], [-2.4, 8.6, 2.6], [3.2, 7.8, -0.6], [4.4, 8.9, -2.2], [-4.6, 9.6, 1.6], [2.0, 10.4, 3.4]];
    kidsBack.forEach((a, i) => { place(a, V(spots[i][0], 0, spots[i][1]), spots[i][2] + 0.4 * Math.sin(t * 0.8 + i)); pose(a, { look: 0.4 * Math.sin(t * 1.1 + i) }); a.userData.setFace(t < C.hug ? 'shocked' : 'smile'); });
    const BP = V(-0.6, 0, 6.6); place(Wd.ben, BP, 0.25); pose(Wd.ben, {}); Wd.ben.userData.setFace('shocked');
    // Emil rennt zu Ben
    if (t >= C.emilRun - 0.6) { const k = walkTo(Wd.emil, V(4.5, 0, 10.5), V(0.45, 0, 7.4), t, C.emilRun - 0.6, C.emilRun + 0.5, 0.9); Wd.emil.userData.setFace('grin');
      if (k >= 1) { Wd.emil.rotation.y = dirTo(Wd.emil.position, BP); Wd.emil.userData.arms.forEach((a, i) => { a.rotation.x = -1.3; a.rotation.z = i ? -0.5 : 0.5; }); Wd.ben.userData.setFace('grin'); Wd.ben.rotation.y = dirTo(BP, Wd.emil.position); Wd.ben.userData.arms.forEach((a, i) => { a.rotation.x = -1.2; a.rotation.z = i ? -0.4 : 0.4; }); } }
    else { place(Wd.emil, V(4.5, 0, 10.5), -2.6); pose(Wd.emil, {}); Wd.emil.userData.setFace('shocked'); }
    // Anni steht da, schaut sich um; Mama kommt und umarmt sie
    const AP = V(-4.2, 0, 4.6); place(Wd.anni, AP, 1.0 + 0.5 * Math.sin(t * 0.9) * (t < C.hug ? 1 : 0)); pose(Wd.anni, {}); Wd.anni.userData.setFace(t < S(42) + 0.3 ? 'shocked' : 'smile');
    if (t >= S(42)) Wd.anni.userData.head.rotation.y = -0.4 * smooth(S(42), S(42) + 0.4, t);
    if (t >= S(42) - 0.2) { const MP0 = V(-8.5, 0, 2.6), MP1 = AP.clone().add(V(-0.75, 0, -0.15)); const k = walkTo(Wd.mama, MP0, MP1, t, S(42) - 0.2, C.hug + 0.15, 0.8);
      Wd.mama.userData.setFace(t < C.hug ? 'cry' : 'tearsmile');
      if (k >= 1) { Wd.mama.rotation.y = dirTo(MP1, AP); Wd.anni.rotation.y = dirTo(AP, MP1); Wd.mama.userData.arms.forEach((a, i) => { a.rotation.x = -1.35; a.rotation.z = i ? -0.65 : 0.65; }); Wd.anni.userData.arms.forEach((a, i) => { a.rotation.x = -1.2; a.rotation.z = i ? -0.5 : 0.5; }); Wd.mama.userData.head.rotation.x = 0.25; Wd.anni.userData.head.rotation.x = -0.2; Wd.anni.userData.setFace('tearsmile'); } }
    [Wd.adults[5], Wd.adults[6], Wd.adults[1]].forEach((a, i) => { place(a, V([5.5, 7.4, -7.2][i], 0, [5.2, 3.8, 6.8][i]), [-1.6, -2.0, 1.8][i]); pose(a, {}); a.userData.setFace('shocked'); });
  }
  // ---------- 44–46: neues Stadtfoto, alle lachen ----------
  if (t >= C.final) {
    out.leaves = true; townPhoto(true); Wd.finalTable.visible = true;
    cam.visible = true; cam.position.copy(TOWNCAM); cam.rotation.set(0, Math.PI, 0);
    Wd.ben.userData.setFace(t >= C.ich ? 'grin' : 'smile'); if (t >= C.ich) laughBob(Wd.ben, t, 1);
    Wd.anni.userData.setFace('grin');
  }
  return out;
}
