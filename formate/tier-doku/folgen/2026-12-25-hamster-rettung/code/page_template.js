// Tier-Doku Rettungs-Reihe #1 – Frettchen (Seite: Intro-Lootbox, Übergang, Tierheim, Telefon-Outro)
import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack, mat, add as add0, group, canvasTex, rng } from './engine.js';
import { buildWorld, ROOM, RM, BT, AQ, FC, TUBE, PLAT, BOWLS, HAM, PIT, S0 } from './tierheim.js';
import { poseGerbil, poseDragon, poseAxo } from './tiere.js';
import { poseFerretHQ } from './ferret.js';
import { makeCornSnake, poseCornSnake, makeCanary, poseCanary } from './poll3d.js';
import { stateAt, DURATION, SHOTS, toNew, toOld, C, MAIN_T, OUTRO_T, rmY } from './rettung_timeline.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI, INK = '#1a1a21';
const P = new URLSearchParams(location.search);
const QW = parseInt(P.get('w') || '0'), QH = parseInt(P.get('h') || '0');
const SS = QW ? QW / OUT_W : parseFloat(P.get('ss') || '1');
const E = createEngine({ ss: SS, linePx: 5 });
const { scene, camera } = E;
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
const O = buildWorld(scene);
const SHIFT = 6.5;
const SKY_ROOM = new THREE.Color('#cfe2f0'), SKY_DUSK = new THREE.Color('#2c3150'), SKY_PHONE = new THREE.Color('#1e2440');
const U = (t, a, b) => clamp01((t - a) / (b - a)), Rr = (t, a, b) => smooth(U(t, a, b)), UD = (t, a, b, c, d) => Math.min(Rr(t, a, b), 1 - Rr(t, c, d));

// ================= Intro-Set: Haustür (verschiebbar), Karton + Effekte (fest am Landepunkt) =================
const IN = {};
const IS = group(scene, [S0.x, 0, S0.z + 0.35]);      // Haustür-Kulisse (fährt beim Übergang nach links weg)
const FX = group(scene, [S0.x, 0, S0.z + 0.35]);      // Karton, Strahlen, Konfetti (bleiben stehen)
function buildIntro() {
%INTRO_BUILD%
  // Rauchwolke beim Aufploppen
  IN.smoke = []; for (let k = 0; k < 12; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: '#f4f2ee', transparent: true, opacity: 0, depthWrite: false })); m.userData = { a: k / 12 * PI * 2, r: 0.18 + (k % 3) * 0.05 }; m.userData.noPass = true; FX.add(m); IN.smoke.push(m); }
  // Staubring bei der Landung
  IN.dust = []; for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#efe6d6', transparent: true, opacity: 0, depthWrite: false })); m.userData = { a: k / 10 * PI * 2 }; m.userData.noPass = true; scene.add(m); IN.dust.push(m); }
}
buildIntro();

// ================= Outro-Set: rotes Telefon (weit unter der Welt) =================
const OU = {};
const OS = group(scene, [0, -100, 0]);
function buildOutro() {
%OUTRO_BUILD%
}
buildOutro();
function cordGeo(a, b) {
  const pts = []; const n = 160, A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); const up = new THREE.Vector3(0, 1, 0), sag = Math.max(0, 0.25 - L * 0.4);
  const dn = d.clone().normalize(), s1 = new THREE.Vector3().crossVectors(dn, up).normalize(); if (s1.lengthSq() < 0.01) s1.set(1, 0, 0); const s2 = new THREE.Vector3().crossVectors(s1, dn).normalize();
  for (let i = 0; i <= n; i++) { const u = i / n, p = A.clone().addScaledVector(d, u); p.y -= Math.sin(u * PI) * sag; const ang = u * 22 * PI * 2; p.addScaledVector(s1, Math.cos(ang) * 0.009).addScaledVector(s2, Math.sin(ang) * 0.009); pts.push(p); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.0032, 6, false);
}

// ================= Zustand anwenden =================
const words = await (await fetch('words.json')).json();
const WC = await (await fetch('words_cut.json')).json();
const wc = i => WC[i];                                   // Schnitt-Zeiten der Wörter
const OUTW = WC.map((w, i) => [w[0], w[1], w[2], i]).filter(w => w[1] >= toNew(OUTRO_T) - 0.01);
const O0 = toNew(OUTRO_T), PICK = OUTW[4][1] - 0.05, BUB = PICK + 0.3, OPT_A = OUTW.find(w => w[0].startsWith('Kornnatter'))[1], OPT_B = OUTW.find(w => w[0].startsWith('Kanarien'))[1], ODER = OUTW.find(w => w[0] === 'oder')[1], SCHREIB = OUTW.find(w => w[0] === 'Schreib')[1];
const RINGS = [[O0 - 0.05, O0 + 0.45], [O0 + 0.62, O0 + 1.05]];
const ROLL_C = [toNew(1.103), C.BURST];
let FRAME_SKY = SKY_ROOM;
function sunAt(ct, half) {
  const LDIR = new THREE.Vector3(10, 6, 2).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
  const texel = 2 * half / 2048, pu = Math.round((ct[0] * LU.x + ct[1] * LU.y + ct[2] * LU.z) / texel) * texel, pv = Math.round((ct[0] * LV.x + ct[1] * LV.y + ct[2] * LV.z) / texel) * texel, pd = ct[0] * LDIR.x + ct[1] * LDIR.y + ct[2] * LDIR.z;
  const c = new THREE.Vector3().addScaledVector(LU, pu).addScaledVector(LV, pv).addScaledVector(LDIR, pd);
  O.sun.position.copy(c).addScaledVector(LDIR, 60); O.sun.target.position.copy(c);
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 10, far: 120 }); O.sun.shadow.camera.updateProjectionMatrix();
}
function applyRoomAnimals(s) {
  const tf = s.tf;
  // Rennmaus-Umzug
  O.brackets.forEach((b, k) => { b.visible = s.brackets[k] > 0.02; b.scale.setScalar(Math.max(0.001, easeOutBack(s.brackets[k]))); });
  O.shelf.visible = s.shelf > 0.02; O.shelf.userData.x0 ??= O.shelf.position.x; O.shelf.position.x = O.shelf.userData.x0 + (1 - smooth(s.shelf)) * -1.2; O.shelf.scale.x = Math.max(0.001, s.shelf);
  O.rmG.position.y = s.rmY;
  O.rmLid.visible = s.rmLid > 0.02; O.rmLid.position.y = RM.glass + 0.004 + (1 - smooth(s.rmLid)) * 0.35;
  O.lock.visible = s.lock > 0.02; O.lock.scale.setScalar(Math.max(0.001, easeOutBack(s.lock))); O.lock.children[1].position.y = s.lock > 0.95 ? 0 : 0.012;
  poseGerbil(O.ger, { ...s.g1, y: O.rmHy, tf }); poseGerbil(O.ger2, { ...s.g2, y: O.rmHy, tf });
  // Aquarium-Deckel schiebt sich von vorne drauf
  O.aqLid.visible = s.aqLid > 0.02; O.aqLid.userData.z0 ??= O.aqLid.position.z; O.aqLid.position.z = O.aqLid.userData.z0 + (1 - smooth(s.aqLid)) * 1.5;
  poseAxo(O.axo, { x: (AQ.x0 + AQ.x1) / 2 + 0.06, y: O.aqFloor + 0.004, z: -0.2 + Math.sin(tf * 0.4) * 0.05, rot: 0.25 + s.axo.look * 0.6 + Math.sin(tf * 0.3) * 0.1, tf, swim: 0.2 + s.axo.up * 0.6, pitch: -s.axo.up * 0.35, gillFwd: 0 });
  poseDragon(O.drag, { x: BT.x1 - 0.35, y: O.btSurf + 0.026, z: (BT.z0 + BT.z1) / 2 - 0.05, rot: -1.25, flat: 0.8, tf, bob: s.drag.bob, lookUp: s.drag.lookUp, puff: s.drag.puff });
  // Revier
  O.tiles.forEach(m => { const k = clamp01((s.tiles * 1.4 - m.userData.d * 0.4) * 2.5); m.visible = k > 0.02; m.scale.set(easeOutBack(k), 1, easeOutBack(k)); });
  O.posts.forEach(m => { m.visible = s.posts > 0.02; m.scale.y = Math.max(0.001, smooth(s.posts)); });
  O.fence.forEach(({ g, k }) => { g.visible = s.fence[k] > 0.02; g.scale.y = Math.max(0.001, smooth(s.fence[k])); });
  O.door.visible = s.door > 0.02; O.door.rotation.y = (1 - smooth(s.door)) * 1.4; O.door.scale.y = Math.max(0.001, Math.min(1, s.door * 3));
  // Röhren
  O.tubes.forEach((tb, i) => { const k = s.tubes[i]; tb.g.visible = k > 0.01; tb.m.scale.y = Math.max(0.001, k); tb.j.visible = k > 0.98; });
  O.tubeIn.visible = O.tubeHole.visible = s.tubes[0] > 0.1; O.plat.visible = s.plat > 0.02; O.plat.scale.setScalar(Math.max(0.001, easeOutBack(s.plat)));
  // Futterecke
  O.bowls.visible = s.bowlMat > 0.02; O.bowls.children[0].scale.set(Math.max(0.001, easeOutBack(s.bowlMat)), 1, Math.max(0.001, easeOutBack(s.bowlMat)));
  O.bowlA.forEach((b, k) => { b.visible = s.bowls[k] > 0.02; b.scale.setScalar(Math.max(0.001, easeOutBack(s.bowls[k]))); });
  O.meat.forEach((m, k) => { m.visible = s.meat[k] > 0.02; m.userData.y0 ??= m.position.y; m.position.y = m.userData.y0 + (1 - smooth(s.meat[k])) * 0.15; });
  O.water.visible = s.water > 0.02; O.water.position.y = 0.025 + 0.033 * smooth(s.water);
  // Hängematten
  O.hams.forEach((h, k) => { h.visible = s.hams[k] > 0.02; h.scale.setScalar(Math.max(0.001, easeOutBack(s.hams[k]))); });
  // Bällebad
  O.pit.visible = s.pit > 0.02; O.pitFloor.scale.set(Math.max(0.001, easeOutBack(s.pit)), 1, Math.max(0.001, easeOutBack(s.pit)));
  O.pitWalls.forEach((m, k) => { m.visible = s.pitW[k] > 0.02; m.scale.y = Math.max(0.001, smooth(s.pitW[k])); });
  const bt = toNew(s.time) - toNew(66.1), inPit = s.time >= 67.534;
  O.balls.forEach((m, k) => { const u = bt - m.userData.d; m.visible = u > 0; if (!m.visible) return; const [x, y, z] = m.userData.p; const fall = Math.min(1, u / 0.35);
    const yy = fall < 1 ? 0.6 - (0.6 - y) * fall * fall : y + (inPit ? Math.abs(Math.sin(s.tf * 6 + k)) * 0.012 : 0); m.position.set(x, yy, z); });
  // Bartagamen-Lampe flackert leicht
  O.btLampM.color.setRGB(1, 0.82 + 0.03 * Math.sin(tf * 11), 0.48);
}
// Frettchen im Intro/Übergang (Schnitt-Zeit tc)
function ferretIntro(tc) {
  const f = { x: S0.x, y: 0, z: S0.z + 0.02, rot: 0, tf: tc, rear: 1, lookUp: 0.15, show: tc >= C.BURST ? 1 : 0, sniff: 1 };
  const rise = easeOutBack(clamp01((tc - C.BURST - 0.02) / 0.4));
  if (tc < C.LIFT[0]) { f.y = -0.32 + 0.3 * rise; f.look = Math.sin(tc * 2.2) * 0.4 * clamp01((tc - C.BURST - 0.4) * 2); }
  else if (tc < C.DROP[0]) { const u = smooth(U(tc, C.LIFT[0], C.LIFT[1])); f.y = -0.02 + u * 0.36; f.rear = 1 - u * 0.9; f.look = 0; f.lookUp = 0.15 - u * 0.1; }
  else { const u = U(tc, C.DROP[0], C.DROP[1]); f.y = 0.34 * (1 - u * u); f.rear = 0.1 * (1 - u); f.walk = 0; f.lookUp = 0.2; }
  if (tc >= C.DROP[1]) { f.y = 0; f.rear = 0; f.look = Math.sin((tc - C.DROP[1]) * 2.5) * 0.5; f.lookUp = 0.25; }
  poseFerretHQ(O.fer, f);
  const sq = tc >= C.DROP[1] ? Math.exp(-(tc - C.DROP[1]) * 12) * Math.sin((tc - C.DROP[1]) * 30) : 0;
  O.fer.scale.set(1 + sq * 0.12, 1 - sq * 0.18, 1 + sq * 0.08);
}
function applyIntro(tc) {
  const burst = C.BURST, roll = U(tc, ROLL_C[0], burst);
  // Karton: ploppt mit Rauch auf, fällt 5 cm, rappelt + bläht sich, Deckel fliegt
  const app = clamp01(tc / 0.18), dropY = tc < 0.18 ? 0.05 * (1 - smooth(app)) + 0.05 : Math.max(0, 0.05 - (tc - 0.18) * 0.6) * 0, land = tc - 0.26;
  IN.box.visible = tc < C.LIFT[1] + 0.12;
  const a = tc < burst ? Math.max(0.3 + 0.2 * clamp01(tc - 0.3), 0.5 + roll * 0.5) * (tc > 0.3 ? 1 : 0) : 0;
  const f1 = Math.sin(tc * 47), f2 = Math.sin(tc * 61 + 1), f3 = Math.sin(tc * 29 + 2);
  const sh = a * (tc < ROLL_C[0] ? Math.max(0, Math.sin(tc * 9)) ** 4 : 1);
  const swell = tc < burst ? (0.025 + 0.09 * roll * roll) * (0.6 + 0.4 * Math.sin(tc * 22)) * (tc > 0.3 ? 1 : 0) : 0;
  const popS = tc < 0.12 ? easeOutBack(tc / 0.12) : 1, squash = land > 0 && land < 0.2 ? Math.sin(land / 0.2 * PI) * 0.12 : 0;
  const gone = tc > C.LIFT[0] + 0.1 ? 1 - smooth(U(tc, C.LIFT[0] + 0.1, C.LIFT[1] + 0.1)) : 1;
  IN.box.position.set(f1 * 0.008 * sh, 0.016 + (tc < 0.26 ? 0.05 * (1 - smooth(U(tc, 0.12, 0.26))) : 0) + Math.max(0, f2) * 0.01 * sh, -0.35 + f3 * 0.004 * sh);
  IN.box.rotation.set(f2 * 0.04 * sh, 0, f1 * 0.05 * sh);
  IN.box.scale.set(popS * gone * (1 + squash * 0.6), popS * gone * (1 - squash), popS * gone * (1 + squash * 0.6));
  IN.body.scale.set(1 + swell, 1 + swell * 0.6, 1 + swell);
  if (tc < burst) { IN.lid.position.set(0, 0.23 + Math.max(0, Math.sin(tc * 31)) * 0.02 * sh + swell * 0.15, 0); IN.lid.rotation.set(f3 * 0.06 * sh, 0, f2 * 0.08 * sh); }
  else { const u = tc - burst; IN.lid.position.set(-0.35 * u, 0.23 + 3.2 * u - 2.5 * u * u, 0.35 * u); IN.lid.rotation.set(-5 * u, 0.6 * u, 7 * u); }
  IN.lid.visible = tc < burst + 0.9;
  const glow = tc < burst ? 0.15 * clamp01(tc - 0.5) + 0.85 * roll * roll : Math.max(0, 1 - (tc - burst) / 0.4);
  IN.holeM.color.set('#2a1a0e').lerp(new THREE.Color('#ffe9a0'), glow * (0.75 + 0.25 * Math.sin(tc * 40)));
  IN.seamM.opacity = tc < burst ? glow * 0.8 : 0;
  IN.smoke.forEach((m, k) => { const u = tc / 0.55; m.visible = u < 1; if (!m.visible) return; const r = m.userData.r * (0.5 + u * 1.2), a2 = m.userData.a; m.position.set(Math.cos(a2) * r, 0.05 + u * 0.12 + (k % 2) * 0.04, -0.35 + Math.sin(a2) * r * 0.7); m.scale.setScalar(0.05 + u * 0.06); m.material.opacity = 0.85 * (1 - u); });
  IN.rays.visible = tc >= burst && tc < C.SW[1]; IN.rayM.opacity = 0.9 * clamp01((tc - burst) / 0.15); IN.rays.rotation.z = tc * 0.6; IN.rays.scale.setScalar(0.6 + 0.4 * easeOutBack(clamp01((tc - burst) / 0.4)));
  IN.conf.forEach((m, k) => { const u = tc - burst - m.userData.d; m.visible = u > 0 && u < 1.6; if (!m.visible) return; const [vx, vy, vz] = m.userData.v, [ox, oy, oz] = m.userData.o; const drag = 1 - Math.exp(-u * 2.2);
    m.position.set(ox + vx * drag / 2.2, 0.27 + oy + vy * drag / 2.2 - 0.55 * u * u, -0.35 + oz + vz * drag / 2.2); const [a1, a2, a3] = m.userData.s; m.rotation.set(a1 * u + k, a2 * u, a3 * u); });
  IN.spark.forEach((m, k) => { const u = tc - burst - 0.2 - k * 0.05; m.visible = u > 0 && tc < C.SW[0]; if (!m.visible) return; const ph = (u * 1.3) % 1, a2 = k * 2.4; m.position.set(Math.cos(a2) * (0.22 + 0.05 * (k % 3)), 0.35 + Math.sin(a2) * 0.18, -0.25); m.scale.setScalar(Math.sin(ph * PI) * 1.2 + 0.001); m.rotation.y = u * 3; });
  IN.dust.forEach((m, k) => { const u = (tc - C.DROP[1]) / 0.5; m.visible = u > 0 && u < 1; if (!m.visible) return; const a2 = m.userData.a; m.position.set(S0.x + Math.cos(a2) * (0.08 + u * 0.18), 0.02 + u * 0.03, S0.z + Math.sin(a2) * (0.06 + u * 0.14)); m.scale.setScalar(0.025 + u * 0.02); m.material.opacity = 0.7 * (1 - u); });
  // Kulissen-Wechsel (Swoosh nach links)
  const sw = smooth(U(tc, C.SW[0], C.SW[1]));
  IS.position.x = S0.x - sw * SHIFT; IS.visible = sw < 0.999;
  O.room.position.x = (1 - sw) * SHIFT;
  FRAME_SKY = sw < 0.5 ? SKY_DUSK : SKY_ROOM;
  ferretIntro(tc);
  // Kamera
  const push = smooth(U(tc, 0, burst));
  let cp = [S0.x + lerp(0.25, 0.08, push), lerp(0.95, 0.62, push), S0.z + lerp(1.85, 0.95, push)], ct = [S0.x, lerp(0.2, 0.17, push), S0.z];
  if (tc >= burst) { const b = smooth(U(tc, burst, burst + 0.5)); cp = [S0.x + lerp(0.08, 0.0, b), lerp(0.62, 0.55, b), S0.z + lerp(0.95, 1.2, b)]; ct = [S0.x, lerp(0.17, 0.3, b), S0.z]; }
  if (tc >= C.LIFT[0]) { const b = smooth(U(tc, C.LIFT[0], C.MAIN)); cp = [lerp(cp[0], S0.x + 0.45, b), lerp(cp[1], 1.05, b), lerp(cp[2], S0.z + 2.1, b)]; ct = [lerp(ct[0], S0.x - 0.15, b), lerp(ct[1], 0.45, b), lerp(ct[2], S0.z - 0.9, b)]; }
  const cs = sh * 0.004 + (tc >= burst && tc < burst + 0.25 ? (1 - (tc - burst) / 0.25) * 0.02 : 0);
  return { pos: [cp[0] + Math.sin(tc * 53) * cs, cp[1] + Math.sin(tc * 41) * cs, cp[2]], target: ct, fov: 40, dist: 1.0, dusk: 1 - sw };
}
function applyOutro(tc) {
  const ringOn = RINGS.find(([a, b]) => tc >= a && tc < b) ? 1 : 0, r = ringOn * (0.6 + 0.4 * Math.abs(Math.sin(tc * 6)));
  OU.phone.position.set(Math.sin(tc * 90) * 0.004 * r, Math.abs(Math.sin(tc * 70)) * 0.004 * r, -0.3 + Math.sin(tc * 77) * 0.003 * r); OU.phone.rotation.set(0, Math.sin(tc * 83) * 0.03 * r, Math.sin(tc * 97) * 0.025 * r);
  const pk = smooth(U(tc, PICK, PICK + 0.4));
  OU.hand.position.set(-pk * 0.5, 0.172 + Math.abs(Math.sin(tc * 55)) * 0.012 * r + pk * 0.85, -0.04 - pk * 0.35); OU.hand.rotation.set(-pk * 0.4, 0, Math.sin(tc * 60) * 0.05 * r - pk * 0.9);
  OS.updateMatrixWorld(true);
  const a = new THREE.Vector3(-0.13, 0.04, -0.09).applyMatrix4(OU.phone.matrixWorld), b = new THREE.Vector3(-0.115, -0.02, 0).applyMatrix4(OU.handIn.matrixWorld);
  OU.cord.geometry.dispose(); OU.cord.geometry = cordGeo([a.x, a.y, a.z], [b.x, b.y, b.z]);
  const bk = easeOutBack(clamp01((tc - BUB) / 0.4));
  OU.bub.visible = tc >= BUB; OU.bub.scale.setScalar(Math.max(0.001, bk)); OU.bub.position.set(0.02 - (1 - bk) * 0.2, 0.52 + (1 - bk) * 0.15, -0.35);
  const pa = easeOutBack(clamp01((tc - OPT_A + 0.05) / 0.35)), pb = easeOutBack(clamp01((tc - OPT_B + 0.05) / 0.35));
  OU.sWrap.visible = pa > 0.01; OU.sWrap.scale.setScalar(0.62 * Math.max(0.001, pa)); poseCornSnake(OU.snake, { tf: tc, up: Math.max(UD(tc, OPT_A, OPT_A + 0.15, OPT_A + 0.6, OPT_A + 0.8), 0.3) });
  OU.cWrap.visible = pb > 0.01; OU.cWrap.scale.setScalar(1.0 * Math.max(0.001, pb)); poseCanary(OU.canary, { tf: tc, up: UD(tc, OPT_B, OPT_B + 0.15, OPT_B + 0.7, OPT_B + 0.9) });
  const zo = smooth(U(tc, PICK - 0.1, BUB + 0.45));
  const cp = [lerp(0.1, 0.0, zo) + Math.sin(tc * 0.7) * 0.01, lerp(0.42, 0.55, zo), lerp(0.62, 1.25, zo)], ct = [0, lerp(0.1, 0.36, zo), lerp(-0.3, -0.33, zo)];
  const cs = r * 0.0025;
  return { pos: [cp[0] + Math.sin(tc * 50) * cs, cp[1] + Math.sin(tc * 43) * cs - 100, cp[2]], target: [ct[0], ct[1] - 100, ct[2]], fov: 42, dist: 1.0 };
}
function apply(s) {
  const tc = s.tc;
  const intro = tc < C.MAIN, outro = s.time >= OUTRO_T;
  applyRoomAnimals(s);
  let cam;
  if (intro) cam = applyIntro(tc);
  else { IS.visible = false; FX.visible = !outro && false; O.room.position.x = 0; FRAME_SKY = SKY_ROOM; IN.box.visible = false;
    if (!outro) { poseFerretHQ(O.fer, s.f); O.fer.scale.setScalar(1); } else O.fer.visible = false; }
  if (intro) FX.visible = true;
  if (outro) cam = applyOutro(tc); else if (!intro) cam = s.cam;
  OS.visible = outro;
  O.room.visible = !outro;
  // Licht
  const ct = cam.target, half = outro ? 1.5 : (cam.dist > 3 ? 6 : 3.5);
  sunAt(ct, half);
  const dusk = intro ? cam.dusk : 0;
  O.sun.intensity = (outro ? 0.26 : lerp(0.5, 0.22, dusk)) * PI; O.sun.color.set(dusk > 0.5 || outro ? '#ffd9a8' : '#ffd29a');
  O.amb.intensity = (outro ? 0.58 : lerp(0.7, 0.62, dusk)) * PI;
  const Gr = E.post.uniforms.grade.value, GA = E.post.uniforms.gradeAdd.value;
  if (outro) { Gr.set(0.95, 0.93, 1.0); GA.set(0.01, 0.0, 0.02); }
  else if (intro && dusk > 0.5) { const roll = U(tc, ROLL_C[0], C.BURST), fl = tc >= C.BURST ? Math.max(0, 1 - (tc - C.BURST) / 0.25) : 0; Gr.set(0.92 + 0.1 * roll, 0.9 + 0.08 * roll, 0.98); GA.set(0.02 + fl * 0.8, 0.01 + fl * 0.8, 0.02 + fl * 0.75); }
  else { Gr.set(1.03, 1.0, 0.95); GA.set(0.015, 0.008, 0.0); }        // warmes Abendlicht im Tierheim
  scene.background.copy(outro ? SKY_PHONE : FRAME_SKY);
  camera.position.set(...cam.pos); camera.fov = cam.fov;
  camera.near = 0.02; camera.far = 600; camera.updateProjectionMatrix(); camera.lookAt(...cam.target);
  s._cam = cam;
}

// ================= 2D-Overlay =================
function outlined(g, text, x, y, size, fill, stroke = INK, weight = 800) { g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y); }
function star(g, x, y, r, rot) { g.save(); g.translate(x, y); g.rotate(Math.sin(rot) * 0.2); g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = -PI / 2 + i * PI / 5; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.fill(); g.stroke(); g.restore(); }
function heart(g, x, y, s, c) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-12, -4, -6, -14, 0, -6); g.bezierCurveTo(6, -14, 12, -4, 0, 6); g.fill(); g.restore(); }
function sub(g, w, u) { const sc = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u), rot = 1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * PI / 180;
  g.save(); g.globalAlpha = Math.min(1, u / 0.07); g.translate(OUT_W / 2, OUT_H * 0.72); g.rotate(rot); g.scale(sc, sc); outlined(g, w, 0, 0, 72, '#ffffff'); g.restore(); g.globalAlpha = 1; }
const proj = v => { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H]; };
// stilisierte Kommentar-Blasen (PLATZHALTER: vor dem Upload durch echte Top-Kommentare ersetzen)
const COMMENTS = ['Rettet das Frettchen!', 'FRETTCHEN!!', 'Team Frettchen'];
function drawOverlay(g, s) {
  const tc = s.tc, intro = tc < C.MAIN, outro = s.time >= OUTRO_T;
  if (intro && tc < C.BURST) COMMENTS.forEach((txt, k) => { const ta = 0.12 + k * 0.28; const u = clamp01((tc - ta) / 0.25); if (u <= 0) return; const out = clamp01((tc - (C.BURST - 0.2)) / 0.18);
    const sc = (0.84 + 0.16 * easeOutBack(u)) * (1 - out * 0.3), y = 200 + k * 140, x = OUT_W / 2 + (k - 1) * 30;
    g.save(); g.globalAlpha = Math.min(1, u / 0.2) * (1 - out); g.translate(x, y); g.scale(sc, sc); g.rotate((k - 1) * -0.02);
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-330, -52, 660, 104, 30); g.fill(); g.stroke();
    g.fillStyle = ['#ff8fab', '#7fc4ee', '#a6e06a'][k]; g.beginPath(); g.arc(-270, 0, 32, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = INK; g.font = '800 40px Poppins'; g.fillText(txt, -220, 2); heart(g, 285, -4, 2.2, '#fe2c55'); g.restore(); });
  // Name + GERETTET! (vom Knall bis kurz nach dem Swoosh, fliegt mit nach links)
  if (intro && tc >= C.BURST + 0.04 && tc < C.SW[1]) { const u = tc - C.BURST - 0.04, k = easeOutBack(clamp01(u / 0.3)), sw = smooth(U(tc, C.SW[0], C.SW[1])), y = 330;
    g.save(); g.globalAlpha = 1 - sw; g.translate(OUT_W / 2 - sw * 900, y); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k);
    g.font = '800 150px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = INK; g.strokeText('FRETTCHEN', 0, 0);
    const gr = g.createLinearGradient(0, -70, 0, 70); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(0.5, '#ffc531'); gr.addColorStop(1, '#ff9a1f'); g.fillStyle = gr; g.fillText('FRETTCHEN', 0, 0);
    g.save(); g.globalCompositeOperation = 'source-atop'; const sx = -700 + ((u * 1400) % 1600); const sg = g.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(-700, -90, 1400, 180); g.restore();
    const b = easeOutBack(clamp01((u - 0.12) / 0.3)); if (b > 0) { g.save(); g.translate(0, -125); g.scale(b, b); g.fillStyle = '#7ed957'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(-190, -40, 380, 80, 40); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.font = '800 46px Poppins'; g.lineWidth = 10; g.strokeText('GERETTET!', 0, 3); g.fillText('GERETTET!', 0, 3); g.restore(); }
    g.restore(); for (let i = 0; i < 3; i++) { const sk = easeOutBack(clamp01((u - 0.2 - i * 0.08) / 0.25)); if (sk > 0) star(g, OUT_W / 2 + (i - 1) * 110 - sw * 900, y + 120, 34 * sk, u * 2 + i); } }
  // Labels (Tierheim-Teil)
  if (!intro && !outro) s.labels.forEach(L => { const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc2 = L.scale ?? 1; outlined(g, L.text, x, y, 64 * sc2, L.color || '#ffc531'); if (L.sub) outlined(g, L.sub, x, y + 64 * sc2, 42 * sc2, L.color || '#ffc531', INK, 700); g.globalAlpha = 1; });
  // Outro: Klingeln, Sprechblase, Namen, Knopf
  if (outro) {
    if (RINGS.find(([a, b]) => tc >= a && tc < b)) { const [x, y] = proj([0, 0.22 - 100, -0.3]);
      g.save(); g.lineCap = 'round'; for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) { const ph = (tc * 3 + i * 0.33) % 1; g.globalAlpha = 1 - ph; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(x, y, 150 + ph * 120, sgn > 0 ? -0.5 : PI - 0.5, sgn > 0 ? 0.5 : PI + 0.5); g.stroke(); g.strokeStyle = '#ffd23a'; g.lineWidth = 6; g.stroke(); } g.restore();
      const k = 1 + 0.06 * Math.sin(tc * 30); g.save(); g.translate(OUT_W / 2, 330); g.scale(k, k); g.rotate(Math.sin(tc * 25) * 0.04); outlined(g, 'RING RING!', 0, 0, 110, '#ff4b4b'); g.restore(); }
    if (tc >= BUB) { const bk = clamp01((tc - BUB - 0.1) / 0.3); const [x, y] = proj([0.0, 0.52 + 0.19 - 100, -0.33]);
      g.save(); g.globalAlpha = bk; outlined(g, 'Nur EIN Tier', x, y - 30, 64 * (0.84 + 0.16 * easeOutBack(bk)), '#ffffff'); outlined(g, 'kann gerettet werden!', x, y + 40, 50 * (0.84 + 0.16 * easeOutBack(bk)), '#ffc531'); g.restore();
      for (const [nm, tt, xx] of [['KORNNATTER', OPT_A, -0.15], ['KANARIEN-', OPT_B, 0.15]]) { const k = easeOutBack(clamp01((tc - tt) / 0.3)); if (k <= 0) continue; const [nx, ny] = proj([xx, 0.52 + 0.075 - 100, -0.32]);
        g.save(); g.translate(nx, ny); g.scale(k, k); if (nm === 'KANARIEN-') { outlined(g, 'KANARIEN-', 0, -22, 44, '#ffffff'); outlined(g, 'VOGEL', 0, 22, 44, '#ffffff'); } else outlined(g, nm, 0, 0, 48, '#ffffff'); g.restore(); }
      const ok = easeOutBack(clamp01((tc - ODER) / 0.3)); if (ok > 0) { const [ox, oy] = proj([0, 0.52 - 0.06 - 100, -0.3]); g.save(); g.translate(ox, oy); g.scale(ok, ok); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.stroke(); outlined(g, 'oder', 0, 2, 40, INK, '#ffffff'); g.restore(); }
      const ck = easeOutBack(clamp01((tc - SCHREIB) / 0.3)); if (ck > 0) { const k = ck * (1 + 0.04 * Math.sin(tc * 8)); g.save(); g.translate(OUT_W / 2, OUT_H * 0.86); g.scale(k, k); g.fillStyle = '#fe2c55'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(-430, -70, 860, 140, 70); g.fill(); g.stroke(); outlined(g, 'Schreib es in die Kommentare!', 0, 2, 50, '#ffffff'); g.restore(); } } }
  // Untertitel (nicht während Name groß steht, nicht während des Knopfs)
  const nameUp = intro && tc >= C.BURST && tc < C.SW[1];
  if (s.sub && !nameUp && !(outro && tc >= SCHREIB)) sub(g, s.sub, s.subU);
}

// ================= Komposition + Bewegungsunschärfe beim Swoosh =================
const OW = QW || OUT_W, OH = QH || OUT_H, OS2 = OW / OUT_W;
const out = document.createElement('canvas'); out.width = OW; out.height = OH; document.body.appendChild(out);
const og = out.getContext('2d'); og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
const acc = document.createElement('canvas'); acc.width = OW; acc.height = OH; const ag = acc.getContext('2d');
const base = () => ({ cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 });
function stateAtCut(tc) { return stateAt(toOld(tc), base(), words); }
function compose(tc, frame = 0) {
  const blur = tc > C.SW[0] - 0.02 && tc < C.SW[1] + 0.03;
  if (blur) { const N = 7, sh = 1 / 30;
    for (let k = 0; k < N; k++) { const s = stateAtCut(tc - sh * k / N); s.tc = tc - sh * k / N; s.tf = s.tc; apply(s); E.render(frame); ag.globalAlpha = 1 / (k + 1); ag.drawImage(E.renderer.domElement, 0, 0, OW, OH); }
    ag.globalAlpha = 1; og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(acc, 0, 0); }
  const s = stateAtCut(tc); s.tc = tc; s.tf = tc;
  if (!blur) { apply(s); E.render(frame); og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(E.renderer.domElement, 0, 0, OW, OH); } else apply(s);
  og.setTransform(OS2, 0, 0, OS2, 0, 0); drawOverlay(og, s); og.setTransform(1, 0, 0, 1, 0, 0);
}
const NEW_DUR = WC[WC.length - 1][2] + 0.27;
window.NFRAMES = Math.round(NEW_DUR * 30);
window.renderFrame = n => compose(Math.min(n, window.NFRAMES - 1) / 30, n);
window.TD = { frameAt: (tc, f = 0, type = 'image/jpeg', q = 0.9) => { compose(tc, f); return out.toDataURL(type, q); }, DUR: NEW_DUR, O, stateAt, toNew, toOld };
window.__ready = true; window.ready = true;
