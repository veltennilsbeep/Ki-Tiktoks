// Staging: alle Zeiten aus plan/timeline.json (Satz-/Wortzeiten der echten Stimme)
import * as THREE from 'three';
import { S, E, W, WE, DUR, TL } from './timeline.js';
import { pose } from './avatar.js';
import { V, ROOM, TIN, TOWER, CLOCK, CABLE_U, setBattery, setTube } from './world.js';
import { PAL } from './art.js';
import { smooth, clamp01 } from './assets.js';

export const C = {};
export function computeCues() {
  Object.assign(C, {
    lachst: W(2, 'lachst'), flach: WE(4, 'Flachwitz'), fuenf: W(5, 'fünf'), comedy: W(6, 'Comedyshow'), null: W(6, 'null'), fall: W(6, 'gefallen'),
    witz0: S(10) - 0.7, gelacht: W(10, 'gelacht'), night: S(13) - 0.04, aufwach: W(13, 'auf'), situp: W(16, 'meinen') - 0.25,
    peel0: W(18, 'Aufkleber'), peel1: WE(18, 'Aufkleber'), peel2: W(19, 'zwei'), turn: W(19, 'Darunter'), cry: S(20),
    hatch: S(21), down0: S(22) - 0.04, alley: (S(22) + S(23)) / 2 - 0.04, eyeOpen: W(24, 'Auge'), roots: S(25), laugh27: W(27, 'Lachen'),
    snake0: S(28), contact: W(28, 'leergesaugt'), nichts: W(29, 'nichts'), retract: W(29, 'holen'), tower: S(30) - 0.04,
    grab: W(31, 'Stecker'), pull: W(31, 'gezogen'), morning: S(32) - 0.04, fifty: W(32, 'fünfzig'), lach35: W(35, 'gelacht'), n49: W(36, 'Neunundvierzig'),
  });
}
const dirTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const ping = (u) => { const f = u - Math.floor(u); return Math.floor(u) % 2 ? 1 - f : f; };
function place(av, p, ry) { av.position.copy(p); av.rotation.set(0, ry, 0); av.visible = true; }
function laughBob(av, t, amt = 1) { const h = av.userData.head; h.rotation.x = (-0.16 - 0.07 * Math.sin(t * 26)) * amt; av.userData.torso.position.y = 0.015 * Math.abs(Math.sin(t * 26)) * amt; }
function resetExtra(av) { av.userData.torso.position.y = 0; av.userData.head.rotation.z = 0; }
function sitPose(av) { pose(av, { sit: true }); av.userData.arms.forEach(a => { a.rotation.x = -0.5; }); }
function walkTo(av, a, b, t, t0, t1) { const k = clamp01((t - t0) / (t1 - t0)); av.position.lerpVectors(a, b, k); av.rotation.y = dirTo(a, b); pose(av, { walk: k < 1 && k > 0 ? t * 7 : null, amp: 0.55 }); return k; }
function backPoint(av, y = 1.15, z = -0.2) { av.updateMatrixWorld(true); return V(0, y, z).applyMatrix4(av.matrixWorld); }

let berndCable = null;
export function stageFrame(Wd, t) {
  const out = { mode: 'day', shake: 0, blackout: 1 };
  const all = [Wd.finn, Wd.mama, Wd.bernd, Wd.komiker, Wd.morgen, Wd.witz, ...Wd.audience, ...Wd.extras];
  all.forEach(a => { a.visible = false; resetExtra(a); a.userData.setMouthOpen(false); });
  Wd.finnBedPivot.visible = false; Wd.zzz.visible = false; Wd.pigeon.visible = false; Wd.suck.forEach(m => m.visible = false); Wd.bedCable.visible = false;
  if (!berndCable) { berndCable = new THREE.Mesh(new THREE.BufferGeometry(), Wd.cables.ground); berndCable.castShadow = true; Wd.charger.parent.parent.add(berndCable); }
  berndCable.visible = false;
  const sent = TL.sentences.findIndex((s, i) => t < (i + 1 < TL.sentences.length ? TL.sentences[i + 1].start - 0.04 : 1e9));

  // ---------- Kabel / Auge / Nacht-Zustand ----------
  const nightPhase = t >= C.down0 + 0.0 && t < C.morning;
  CABLE_U.time.value = t;
  let pulse = 0; if (t >= C.alley && t < C.pull) pulse = 0.55 + (t > C.laugh27 && t < C.laugh27 + 1.6 ? 1.0 * Math.sin(clamp01((t - C.laugh27) / 1.6) * Math.PI) : 0) + (t > C.snake0 && t < C.retract ? 0.4 : 0);
  if (t >= C.night && t < C.down0) pulse = 0.5;           // Bett-Kabel pulsiert
  if (t >= C.tower && t < C.pull) pulse = 0.9;
  CABLE_U.pulse.value = pulse;
  const dead = t >= C.pull; const cc = dead ? PAL.cableDead : PAL.cable;
  [Wd.cables.aerial, Wd.cables.ground, Wd.cables.roots, Wd.cables.inner].forEach(m => m.color.set(cc));
  Wd.cableGroups.aerial.visible = nightPhase; Wd.cableGroups.roots.visible = true;
  // Auge
  const open = t < C.pull ? smooth(C.eyeOpen - 0.1, C.eyeOpen + 0.45, t) : 1 - smooth(C.pull, C.pull + 0.4, t);
  Wd.eye.lids.forEach(l => { l.rotation.y = l.userData.sg * 1.75 * open; });
  Wd.eye.light.intensity = open * 55; Wd.eye.irisM.emissiveIntensity = 0.4 + 1.6 * open;
  { const f = Wd.finn.position.clone().add(V(0, 1.5, 0)); const d = f.sub(CLOCK); Wd.eye.ball.rotation.set(-Math.atan2(d.y, d.z) * 0.5 + 0.0, Math.atan2(d.x, d.z) * 0.6, 0); }
  // Luke
  Wd.hatch.rotation.z = t >= C.hatch - 0.3 && t < C.morning ? -1.9 : 0;

  // ---------- Statisten auf dem Platz (Tag) ----------
  const day1 = t < C.night, day2 = t >= C.morning;
  if (day1 && !(t >= S(3) - 0.04 && t < S(7) - 0.04)) {
    const E_ = Wd.extras; const vals = [87, 64, 92, 53, 78, 69, 81, 58];
    place(E_[0], V(-2.2, 0, 4.4), Math.PI - 0.3); pose(E_[0], { look: 0.2 });
    walkTo(E_[1], V(-3, 0, -6.2), V(5, 0, -7.2), ping(t / 12), 0, 1); E_[1].visible = true;
    walkTo(E_[2], V(8.5, 0, 8), V(2.5, 0, 10.5), ping(t / 9 + 0.3), 0, 1); E_[2].visible = true;
    place(E_[3], V(-2.4, 0, 9.0), 2.4); pose(E_[3], {}); place(E_[4], V(-1.3, 0, 8.2), -0.9); pose(E_[4], { point: Math.sin(t * 3) > 0.3 });
    walkTo(E_[5], V(10.5, 0, -1), V(6.5, 0, -8.5), ping(t / 10 + 0.6), 0, 1); E_[5].visible = true;
    place(E_[6], V(6.2, 0, -4.2), -2.2); pose(E_[6], {});
    walkTo(E_[7], V(-1, 0, 11.5), V(-9, 0, 12.5), ping(t / 11 + 0.1), 0, 1); E_[7].visible = true;
    E_.forEach((e, i) => setBattery(e, t, vals[i]));
  }
  // Tauben pecken
  Wd.pigeons.forEach((p, i) => { p.position.y = 0.12 + 0.03 * Math.max(0, Math.sin(t * 6 + i * 2)); p.rotation.x = 0.3 * Math.max(0, Math.sin(t * 6 + i * 2)); p.visible = !nightPhase; });

  // ---------- Szene 1–2: Morgen-Mann ----------
  if (t >= S(1) - 0.04 && t < S(3) - 0.04) {
    const d = Wd.morgenDoor; const out0 = V(d.x + 0.3, 0, d.z), out1 = V(d.x - 1.3, 0, d.z);
    const k = walkTo(Wd.morgen, out0, out1, t, S(1), S(1) + 0.9); Wd.morgen.visible = true; Wd.morgen.rotation.y = -Math.PI / 2;
    if (k >= 1) { const up = smooth(S(1) + 0.9, S(1) + 1.3, t) * (1 - smooth(C.lachst - 0.3, C.lachst, t)); Wd.morgen.userData.arms.forEach((a, i) => { a.rotation.x = -2.9 * up; a.rotation.z = (i ? 0.25 : -0.25) * up; }); }
    if (t >= C.lachst) { Wd.morgen.userData.setFace('grin'); laughBob(Wd.morgen, t); } else Wd.morgen.userData.setFace('smile');
    setBattery(Wd.morgen, t, t >= C.lachst + 0.15 ? 99 : 100, { tc: C.lachst + 0.15 });
  }
  // ---------- Szene 3–6: Comedy-Bühne ----------
  if (t >= S(3) - 0.04 && t < S(7) - 0.04) {
    place(Wd.komiker, V(-8, 0.45, -9.0), 0); pose(Wd.komiker, { wave: Math.sin(t * 2.2) > 0.2, point: Math.sin(t * 2.2 + 2) > 0.5, look: 0.25 * Math.sin(t * 1.3) });
    setBattery(Wd.komiker, t, 100);
    const seats = Wd.seats; const order = [0, 1, 3, 4, 5, 6, 7];   // Sitz 2 = Bernd
    const base = [62, 48, 55, 71, 39, 58, 44];
    Wd.audience.forEach((a, i) => {
      place(a, V(seats[order[i]].x, -0.03, seats[order[i]].z), Math.PI); sitPose(a);
      const t1 = C.flach + 0.06 * i, t2 = C.fuenf + 0.15 + 0.06 * i;
      const v = base[i] - (t >= t1 ? 1 : 0) - (t >= t2 ? 5 : 0);
      setBattery(a, t, v, { tc: t >= t2 ? t2 : t1 });
      const laughing = (t >= t1 && t < t1 + 0.9) || t >= t2;
      a.userData.setFace(laughing ? 'grin' : 'smile'); if (laughing) laughBob(a, t + i, t >= t2 ? 1 : 0.5);
    });
    // Bernd
    const bs = seats[2]; place(Wd.bernd, V(bs.x, -0.03, bs.z), Math.PI); sitPose(Wd.bernd);
    let bv = 12 - (t >= C.flach + 0.1 ? 1 : 0) - (t >= C.fuenf + 0.2 ? 5 : 0); let tc = t >= C.fuenf + 0.2 ? C.fuenf + 0.2 : C.flach + 0.1;
    if (t >= C.comedy) { bv = 3; tc = C.comedy; } if (t >= C.null) { bv = 0; tc = C.null; }
    setBattery(Wd.bernd, t, bv, { tc });
    Wd.bernd.userData.setFace(t >= C.null ? 'shocked' : (t >= C.flach || t > S(6) - 0.1) ? 'grin' : 'smile');
    if (t < C.null && (t >= C.flach)) laughBob(Wd.bernd, t, 1.2);
    if (t >= C.fall) { const k = smooth(C.fall, C.fall + 0.35, t); Wd.bernd.rotation.z = -1.35 * k; Wd.bernd.position.x += 0.55 * k; Wd.bernd.position.y = -0.03 - 0.25 * k; const d = t - C.fall - 0.33; if (d > 0 && d < 0.3) out.shake = 1 - d / 0.3; }
  }
  // ---------- Szene 7 + 14 (Morgen): Bernd schläft an der Ladesäule ----------
  const benchPos = V(4.2, -0.04, 4.0), benchRy = -0.5;
  if ((t >= S(7) - 0.04 && t < C.night) || day2) {
    place(Wd.bernd, benchPos, benchRy); sitPose(Wd.bernd); Wd.bernd.userData.arms.forEach(a => a.rotation.x = -0.25);
    const awake = day2 && t >= C.fifty + 0.25;
    if (!awake) { Wd.bernd.userData.setFace('sleep'); Wd.bernd.userData.head.rotation.set(0.32, 0, 0.3); Wd.bernd.userData.torso.position.y = 0.01 * Math.sin(t * 2.4);
      Wd.zzz.visible = true; Wd.zzz.position.copy(Wd.bernd.position).add(V(0.35 + 0.05 * Math.sin(t * 2), 2.25 + 0.08 * ((t * 0.8) % 1), 0.1)); Wd.zzz.material.opacity = 0.6 + 0.4 * Math.sin(t * 3); }
    else { Wd.bernd.userData.setFace('smile'); Wd.bernd.userData.head.rotation.set(-0.05, 0, 0); }
    const hp = backPoint(Wd.bernd, 1.95, 0.02); Wd.pigeon.visible = true;
    if (!awake) { Wd.pigeon.position.copy(hp); Wd.pigeon.rotation.set(0, 0.8 + 0.2 * Math.sin(t * 1.7), 0); }
    else { const k = (t - C.fifty - 0.25); Wd.pigeon.position.copy(hp).add(V(k * 2.5, k * 3.0, k * -1.2)); Wd.pigeon.visible = k < 1.8; }
    setBattery(Wd.bernd, t, day2 && t >= C.fifty ? 50 : 0, { tc: C.fifty });
    // Kabel Ladesäule -> Rücken
    const a = Wd.charger.localToWorld(V(0.36, 0.9, 0)), b = backPoint(Wd.bernd, 1.05, -0.2);
    setTube(berndCable, [a, a.clone().add(V(0.3, -0.6, 0.1)), a.clone().lerp(b, 0.5).add(V(0, -0.75, 0)), b.clone().add(V(0, -0.3, -0.25)), b], 0.06, 30); berndCable.visible = true;
  }
  // ---------- Szene 5–6: Finn, Witz-Erzählerin, Mama (Tag) ----------
  const FP = V(-5.5, 0, 6.2);
  if (t >= S(8) - 0.04 && t < C.night) {
    place(Wd.finn, FP, 0.35); pose(Wd.finn, { look: 0 }); Wd.finn.userData.arms.forEach((a, i) => { a.rotation.x = -0.32; a.rotation.z = i ? -0.18 : 0.18; });
    Wd.finn.userData.setFace(t >= S(12) - 0.04 ? 'smile' : 'nervous');
    if (t >= C.gelacht) Wd.finn.rotation.y = 0.35 - 0.9 * smooth(C.gelacht, C.gelacht + 0.3, t) * (1 - smooth(S(11) - 0.1, S(11) + 0.2, t));
    setBattery(Wd.finn, t, 1);
    if (t >= C.witz0 && t < S(12)) {
      const a0 = V(-1.8, 0, 9.2), a1 = V(-4.3, 0, 7.1);
      if (t < S(11) - 0.04) { walkTo(Wd.witz, a0, a1, t, C.witz0, C.gelacht - 0.15); Wd.witz.visible = true; if (t >= C.gelacht - 0.15) { Wd.witz.rotation.y = dirTo(a1, FP); pose(Wd.witz, { wave: true }); Wd.witz.userData.setFace('wink'); } }
      else { walkTo(Wd.witz, a1, V(-0.5, 0, 10.5), t, S(11) - 0.04, S(12) + 1); Wd.witz.visible = true; }
      setBattery(Wd.witz, t, 72);
    }
    if (t >= S(11) - 0.04) {
      place(Wd.mama, V(-6.75, 0, 5.75), 0.7); pose(Wd.mama, {}); Wd.mama.userData.setFace('grin'); laughBob(Wd.mama, t);
      if (t >= S(12) - 0.04) { const k = smooth(S(12) - 0.04, S(12) + 0.3, t); Wd.mama.userData.arms[1].rotation.z = 1.25 * k; Wd.mama.userData.arms[1].rotation.x = -0.4 * k; Wd.finn.rotation.y = 0.35 - 0.25 * k; Wd.finn.userData.head.rotation.y = -0.35 * k; }
      setBattery(Wd.mama, t, 100, { sticker: true, peel: 0 });
    }
  }
  // ---------- Szene 7–9: Kinderzimmer ----------
  if (t >= C.night && t < C.down0) {
    out.mode = 'room';
    const piv = Wd.finnBedPivot; piv.visible = true; piv.position.set(ROOM.x + 1.28, 0.73, ROOM.z - 0.81);
    const u = smooth(C.situp, C.situp + 0.45, t);   // 0 = liegt, 1 = sitzt
    piv.rotation.set(-Math.PI / 2 * (1 - u), 0, 0);
    const fb = Wd.finnBed; pose(fb, {}); fb.userData.legs.forEach(l => l.rotation.x = -1.5708 * u); fb.userData.arms.forEach(a => { a.rotation.x = -0.2 * u; });
    fb.userData.setFace(t < C.aufwach ? 'sleep' : t < C.situp ? 'scared' : t < C.cry ? 'shocked' : 'cry');
    setBattery(fb, t, 1, { scale: 0.85 }); fb.userData.bat.position.set(0, 2.3, 0); if (u < 0.5) fb.userData.bat.position.set(0, 2.1, 0.25);
    Wd.blanket.position.set(1.28, 0.97, -0.33);
    // Mama auf der Bettkante, Rücken zu Finn
    const turn = smooth(C.turn, C.turn + 0.55, t);
    if (turn <= 0) { place(Wd.mama, V(ROOM.x + 0.52, -0.02, ROOM.z - 0.75), -Math.PI / 2); sitPose(Wd.mama); Wd.mama.userData.arms.forEach(a => a.rotation.x = -0.6); Wd.mama.userData.head.rotation.set(0.28, 0, 0); }
    else { place(Wd.mama, V(ROOM.x + 0.52 - 0.42 * turn, 0, ROOM.z - 0.75 - 0.25 * turn), -Math.PI / 2 + (Math.PI - 0.2) * turn); pose(Wd.mama, {}); Wd.mama.userData.arms.forEach((a, i) => { a.rotation.x = -0.5 * turn; a.rotation.z = (i ? -0.2 : 0.2) * turn; }); Wd.mama.userData.head.rotation.set(0.12, 0, 0); }
    Wd.mama.userData.setFace(t >= C.turn + 0.2 ? 'tearsmile' : 'smile');
    const peel = t < C.peel0 ? 0 : t < C.peel1 ? 0.55 * smooth(C.peel0, C.peel1, t) : t < C.peel2 ? 0.55 : 0.55 + 0.45 * smooth(C.peel2 - 0.2, C.peel2 + 0.2, t);
    setBattery(Wd.mama, t, 100, { sticker: true, peel: +peel.toFixed(2), real: 2 });
    // Kabel Mama-Rücken -> Finns Rücken
    const a = backPoint(Wd.mama, 1.1, -0.2), b = backPoint(fb, 1.1, -0.19);
    const m1 = a.clone().add(V(0.22, -0.35, 0)), m2 = V((a.x + b.x) / 2, Math.min(a.y, b.y) - 0.3 + 0.2 * u, (a.z + b.z) / 2), m3 = b.clone().add(u > 0.5 ? V(0, -0.1, -0.25) : V(-0.3, -0.05, 0));
    setTube(Wd.bedCable, [a, m1, m2, m3, b], 0.045, 36); Wd.bedCable.visible = true;
  }
  // ---------- Szene 10: Luke, Gasse ----------
  if (t >= C.hatch - 0.04 && t < C.alley) {
    out.mode = 'room';
    const hp = V(ROOM.x - 0.9, 0, ROOM.z + 1.1);
    if (t < C.down0) { place(Wd.finn, V(ROOM.x - 0.1, 0, ROOM.z + 1.45), dirTo(V(-0.1, 0, 1.45), V(-0.9, 0, 1.1))); pose(Wd.finn, {}); Wd.finn.userData.head.rotation.x = 0.35; Wd.finn.userData.setFace('nervous'); }
    else { const k = smooth(C.down0, C.alley - 0.1, t); place(Wd.finn, hp.clone().add(V(0, -1.9 * k, 0)), Math.PI * 0.5); pose(Wd.finn, { walk: t * 6, amp: 0.4 }); Wd.finn.userData.setFace('scared'); }
    setBattery(Wd.finn, t, 1);
    Wd.mama.visible = false;
  }
  if (t >= C.alley && t < C.tower) {
    out.mode = 'night';
    const p0 = V(6.0, 0, -15.0), p1 = V(6.0, 0, -26.8);
    walkTo(Wd.finn, p0, p1, t, C.alley, S(24) - 0.2); Wd.finn.visible = true;
    if (t >= S(24) - 0.2) { place(Wd.finn, p1, Math.PI); pose(Wd.finn, {}); }
    Wd.finn.userData.setFace(t >= C.nichts ? 'angry' : t >= C.eyeOpen ? 'scared' : 'nervous');
    Wd.finn.userData.head.rotation.x = t >= S(24) - 0.2 ? -0.35 : 0.1;
    setBattery(Wd.finn, t, 1);
    // Saug-Kabel
    if (t >= C.snake0 && t < C.retract + 0.8) {
      const tip = backPoint(Wd.finn, 1.1, -0.2); const reach = smooth(C.snake0, C.contact, t) * (1 - smooth(C.retract - 0.1, C.retract + 0.6, t));
      Wd.suck.forEach((m, i) => { const sg = i ? 1 : -1; const base = TOWER.clone().add(V(sg * 1.2, 0.1, 3.1)); const end = base.clone().lerp(tip, reach);
        const mid = base.clone().lerp(end, 0.5).add(V(sg * 1.2 + Math.sin(t * 7 + i) * 0.25, 0.9 + Math.sin(t * 5 + i * 2) * 0.3, 0));
        // Spitze = Ende -> Puls läuft vom Turm weg? Punkte so, dass u=1 am Turm
        setTube(m, [end, end.clone().lerp(mid, 0.5).add(V(0, 0.2, 0)), mid, base.clone().add(V(0, 0.5, 0.6)), base], 0.075, 40); m.visible = reach > 0.02; });
      if (t >= C.contact && t < C.retract) { Wd.finn.userData.torso.position.x = 0.012 * Math.sin(t * 60); }
    }
  }
  if (nightPhase && t >= C.alley) out.mode = 'night';
  // ---------- Szene 13: Turm innen ----------
  if (t >= C.tower && t < C.morning) {
    out.mode = 'tower';
    const lit = t < C.pull + 0.05; Wd.towerLights.forEach(l => l.intensity = lit ? 7 : 0); Wd.plugLight.intensity = lit ? 9 : 0;
    if (t < S(31) - 0.04) {
      const k = smooth(C.tower, S(31) - 0.2, t); const st = 14 + k * 25; const a = st * 0.32; const r = 2.15;
      place(Wd.finn, V(TIN.x + Math.cos(a) * r, TIN.y + st * 0.25 + 0.1, TIN.z + Math.sin(a) * r), -a + Math.PI); pose(Wd.finn, { walk: t * 9, amp: 0.9 }); Wd.finn.userData.setFace('angry');
    } else {
      const pull = smooth(C.pull, C.pull + 0.22, t);
      place(Wd.finn, V(TIN.x, TIN.y + 10.22, TIN.z - 1.15 + 0.9 * pull), Math.PI); pose(Wd.finn, {});
      const grab = smooth(C.grab - 0.2, C.grab + 0.1, t); Wd.finn.userData.arms.forEach((a, i) => { a.rotation.x = -1.45 * grab + 0.35 * pull; a.rotation.z = (i ? -0.15 : 0.15) * grab; });
      Wd.finn.userData.legs[0].rotation.x = -0.35 * grab; Wd.finn.userData.legs[1].rotation.x = 0.35 * grab;
      Wd.finn.userData.setFace(t >= C.pull + 0.25 ? 'shocked' : 'angry');
      const d = t - C.pull - 0.05; if (d > 0 && d < 0.3) out.shake = 1 - d / 0.3;
    }
    Wd.plug.position.set(TIN.x, TIN.y + 11.6, TIN.z - 2.6 + 1.5 * smooth(C.pull, C.pull + 0.22, t));
    setBattery(Wd.finn, t, 1);
    if (t > C.pull + 0.25) out.blackout = Math.max(0.35, 1 - smooth(C.pull + 0.25, C.pull + 0.7, t) * 0.65);
  } else { Wd.towerLights.forEach(l => l.intensity = 0); Wd.plugLight.intensity = 0; Wd.plug.position.set(TIN.x, TIN.y + 11.6, TIN.z - 2.6); }
  // ---------- Szene 14–16: Morgen ----------
  if (day2) {
    const pop = (p) => C.fifty + 0.05 + Math.min(0.8, p.distanceTo(V(0, 0, 4)) * 0.04);
    const FPm = V(-1.1, 0, 5.4), MPm = V(-2.35, 0, 5.15);
    place(Wd.finn, FPm, 0.12); pose(Wd.finn, {}); place(Wd.mama, MPm, 0.55); pose(Wd.mama, {});
    const f50 = t >= pop(FPm) ? (t >= C.n49 ? 49 : 50) : 1;
    setBattery(Wd.finn, t, f50, { tc: t >= C.n49 ? C.n49 : pop(FPm) });
    setBattery(Wd.mama, t, t >= pop(MPm) ? 50 : 2, { tc: pop(MPm) });
    Wd.finn.userData.setFace(t >= C.lach35 ? 'grin' : t >= S(34) ? 'smile' : 'nervous'); Wd.mama.userData.setFace(t >= C.lach35 ? 'grin' : 'smile');
    if (t >= C.lach35) { laughBob(Wd.finn, t); laughBob(Wd.mama, t + 0.3, 0.7); const k = smooth(C.lach35, C.lach35 + 0.35, t); Wd.mama.userData.arms[1].rotation.z = 1.2 * k; Wd.mama.userData.arms[1].rotation.x = -0.4 * k; }
    const E_ = Wd.extras; const spots = [[2.4, 7.2, 3.3], [7.2, 5.6, -2.4], [-4.6, 8.6, 2.5], [3.6, 9.4, 3.0], [-6.8, 3.2, 1.6], [6.5, 1.0, -1.8], [-3.6, -3.6, 0.6], [3.2, -4.4, -0.6]];
    E_.forEach((e, i) => { const p = V(spots[i][0], 0, spots[i][1]); place(e, p, spots[i][2]); pose(e, { wave: i % 3 === 0 && t > C.fifty + 0.5 }); e.userData.setFace(t >= pop(p) ? 'grin' : 'smile'); setBattery(e, t, t >= pop(p) ? 50 : [3, 7, 2, 5, 4, 6, 8, 3][i], { tc: pop(p) }); });
    [[Wd.morgen, V(5.8, 0, 3.0), -1.0], [Wd.witz, V(2.6, 0, 7.9), -2.6], [Wd.komiker, V(-4.4, 0, 1.2), 1.4]].forEach(([a, p, ry]) => { place(a, p, ry); pose(a, {}); a.userData.setFace(t >= pop(p) ? 'grin' : 'smile'); setBattery(a, t, t >= pop(p) ? 50 : 4, { tc: pop(p) }); });
  }
  return out;
}
