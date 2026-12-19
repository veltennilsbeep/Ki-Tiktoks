import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseSnake, FY, ROOM, DORM, TER, TY, SOIL, HOUSE, LAMP } from './kornnatter.js';
import { makeStage, makeCanary, poseCanary, makeBunny, poseBunny, makeCarton } from './poll3d.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, POLL_T, toNew, OUTSIDE } from './kornnatter_timeline.js';

const P = new URLSearchParams(location.search);
const QW = parseInt(P.get('w') || '0'), QH = parseInt(P.get('h') || '0');
const SS = QW ? QW / OUT_W : parseFloat(P.get('ss') || '1');
const E = createEngine({ ss: SS, linePx: 5 });
const { scene, camera } = E;
camera.far = 900; camera.near = 0.01;
const O = buildWorld(scene);
// Licht
O.amb = new THREE.AmbientLight('#ffffff', 0.62 * Math.PI); scene.add(O.amb);
O.hemi = new THREE.HemisphereLight('#ffffff', '#c8b89a', 0.14 * Math.PI); scene.add(O.hemi);
O.sun = new THREE.DirectionalLight('#ffffff', 0.42 * Math.PI); O.sun.castShadow = true; O.sun.shadow.mapSize.set(4096, 4096); O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0004; scene.add(O.sun); scene.add(O.sun.target);
// Abfrage-Bühne: links Kanarienvogel (Kopf dreht sich, flattert beim Namen), rechts Zwergkaninchen (schaut aus dem Karton)
const PL = makeStage(scene, '#f7d36a', '#9fd8b0');
PL.bWrap = new THREE.Group(); PL.bWrap.position.set(-0.24, 0.001, 0.12); PL.bWrap.rotation.y = 0.35; PL.bWrap.scale.setScalar(1.25); PL.root.add(PL.bWrap); PL.bird = makeCanary(); PL.bWrap.add(PL.bird);
PL.cWrap = new THREE.Group(); PL.cWrap.position.set(0.25, 0.001, 0.14); PL.cWrap.rotation.y = -0.3; PL.cWrap.scale.setScalar(1.5); PL.root.add(PL.cWrap);
PL.carton = makeCarton(PL.cWrap, [0, 0, 0]); PL.bunny = makeBunny(); PL.bunny.position.set(0, 0.035, 0.0); PL.cWrap.add(PL.bunny);
PL.carton.userData.flaps.forEach((f, k) => { f.rotation.x = -[1.9, 1.9, 1.85, 1.85][k]; });
const PI = Math.PI;
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LDIR = new THREE.Vector3(-20, 34, 30).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
scene.background = new THREE.Color('#2a3860');

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }
const sy = (m, k) => { m.visible = k > 0.02; m.userData.sy0 ??= m.scale.y; m.scale.y = Math.max(0.001, smooth(k)) * m.userData.sy0; };
const popS = (m, k) => { m.visible = k > 0.02; m.userData.s0 ??= m.scale.clone(); const c = pop(k); m.scale.set(m.userData.s0.x * c, m.userData.s0.y * c, m.userData.s0.z * c); };
const V = new THREE.Vector3();
const DOORS0 = O.doors.map(d => d.position.z), CABD0 = O.cab.doors.map(d => d.position.clone());
const VINE0 = O.vines.map(v => v.scale.clone());

export function apply(s) {
  const tf = s.tf, cp = s.cam.pos;
  // Einzug
  O.box.visible = !!s.box; O.boxLid.rotation.x = -smooth(s.boxLid) * 1.9;
  O.mbox.visible = s.mbox > 0.02; O.mbox.scale.setScalar(pop(s.mbox));
  { const m = O.mouse.userData; m.body.rotation.x = -s.mRear * 0.7; m.body.position.y = s.mRear * 0.01; m.head.rotation.x = -s.mRear * 0.3 + Math.sin(tf * 9) * 0.04; m.head.rotation.y = Math.sin(tf * 1.7) * 0.4 * (1 - s.mRear); O.mouse.rotation.y = -1.9 + Math.sin(tf * 0.6) * 0.3; }
  // Futterstation
  popS(O.tray, s.tray); popS(O.bowl, s.bowl);
  O.frzDoor.rotation.y = smooth(s.frzDoor) * 1.65;
  O.mist.forEach((m, k) => { if (s.mistT < 0) { m.visible = false; return; } const ph = (s.mistT * 2.2 + k / 9) % 1; m.visible = true;
    m.position.set(FRZ0[0] - 0.18 - ph * 0.35, FY + 0.15 + (k % 4) * 0.15 - ph * 0.12, FRZ0[1] + Math.sin(k * 2.3) * 0.16); m.scale.setScalar(0.6 + ph * 1.4); m.material.opacity = 0.42 * (1 - ph) * Math.min(1, s.mistT * 6) * (1 - Math.max(0, (s.mistT - 0.8) * 5)); });
  if (s.fm) { O.fmouse.visible = true; O.fmouse.position.set(...s.fm.p); O.fmouse.rotation.set(s.fm.hang ? -0.9 : 0, s.fm.rot, 0); const fz = O.fmouse.userData; fz.frost.material.opacity = 0.6 * s.fm.frost; fz.frost.visible = s.fm.frost > 0.02;
    fz.fur.color.setRGB(lerp(0.96, 0.85, s.fm.frost), lerp(0.88, 0.84, s.fm.frost), lerp(0.86, 0.86, s.fm.frost)); } else O.fmouse.visible = false;
  O.bag.visible = !!s.fm && s.time >= 11.55 && s.time < 12.45; if (O.bag.visible) O.bag.position.set(s.fm.p[0], FY + 0.021, s.fm.p[2]);
  if (s.tw) { O.tweez.visible = true; O.tweez.position.set(...s.tw.tip); O.tweez.rotation.set(-1.0, -0.6, 0); } else O.tweez.visible = false;
  O.steam.forEach((m, k) => { const ph = (tf * 0.45 + k / 6) % 1; m.visible = s.steamK > 0.02; m.position.set(BOWLW[0] + Math.sin(k * 2.1 + tf) * 0.03, FY + 0.09 + ph * 0.22, BOWLW[2] + Math.cos(k * 1.7) * 0.03); m.scale.setScalar(0.5 + ph * 1.2); m.material.opacity = 0.35 * s.steamK * (1 - ph); });
  // Unterschrank
  { const c = O.cab; c.base.visible = s.cabB > 0.02; c.base.scale.set(pop(s.cabB), 1, pop(s.cabB)); c.sides.forEach((m, k) => sy(m, s.cabS[k])); sy(c.back, s.cabBk);
    c.top.visible = s.cabT > 0.02; c.top.position.y = FY + TER.cab - 0.02 + (1 - smooth(s.cabT)) * 0.35;
    c.doors.forEach((d, k) => { d.visible = s.cabD[k] > 0.02; d.scale.setScalar(pop(s.cabD[k])); }); }
  // Terrarium
  O.tFloor.visible = s.tF > 0.02; O.tFloor.scale.set(pop(s.tF), 1, pop(s.tF)); sy(O.tBack, s.tBk); O.tRock.visible = s.tBk > 0.95; O.tSides.forEach((m, k) => sy(m, s.tS[k]));
  O.tTop.visible = s.tT > 0.02; O.tTop.position.y = TY - 0.01 + TER.h + (1 - smooth(s.tT)) * 0.4; O.tFront.forEach(m => popS(m, s.tFr));
  O.doors.forEach((d, k) => { d.visible = s.gl[k] > 0.02; d.position.z = DOORS0[k] + (k ? 1 : -1) * (1 - smooth(s.gl[k])) * 0.7; });
  popS(O.lock, s.lock); O.therm.forEach((m, k) => popS(m, s.therm[k]));
  // Erde + alles, was darauf steht
  O.soil.visible = s.soil > 0.002; O.soil.scale.y = Math.max(0.001, s.soil);
  const sh = s.soil;
  O.caveW.position.y = TY + sh; O.caveWp.forEach((m, k) => { m.visible = s.caveW[k] > 0.02; if (k < 2) { m.userData.sy0 ??= 1; m.scale.y = Math.max(0.001, smooth(s.caveW[k])); } else { m.position.y = 0.08 + (1 - smooth(s.caveW[k])) * 0.3; } });
  O.caveC.position.y = TY + sh; O.caveC.visible = s.caveC > 0.02; O.caveC.scale.setScalar(pop(s.caveC));
  O.sunStone.position.y = TY + sh; O.sunStone.visible = s.tF > 0.5;
  // Lampe
  O.lamp.visible = s.lamp > 0.02; O.lamp.scale.setScalar(pop(s.lamp));
  O.bulbM.emissiveIntensity = 0.95 * s.bulb; O.glow.material.opacity = 0.13 * s.bulb; O.glow.visible = s.bulb > 0.02; O.spot.intensity = 2.2 * s.bulb;
  // Äste, Ranken, Pflanzen
  O.branches.forEach((g, k) => { const u = s.br[k]; g.visible = u > 0.01; g.scale.set(1, Math.max(0.001, smooth(u)), 1); });
  O.vines.forEach((v, k) => { const u = s.vine(v.userData.u); v.visible = u > 0.02; const c = pop(u); v.scale.set(VINE0[k].x * c, VINE0[k].y * c, VINE0[k].z * c); });
  O.plants.forEach((g, k) => popS(g, s.plants[k]));
  // Häutungsbox
  O.moult.visible = s.mo > 0.02; O.moult.scale.set(1, Math.max(0.001, pop(s.mo)), 1);
  O.moss.scale.y = Math.max(0.001, 0.07 * smooth(s.moss)); O.moss.visible = s.moss > 0.02; O.mossBits.forEach((m, k) => { m.visible = s.moss > 0.3 + k * 0.06; m.position.y = 0.06 * smooth(s.moss) + 0.004; });
  O.moultLid.visible = s.moLid > 0.02; O.moultLid.position.y = 0.09 + (1 - smooth(s.moLid)) * 0.2;
  O.shed.visible = !!s.shed;
  // Wasserschale
  O.bath.visible = s.bath > 0.02; O.bath.scale.setScalar(pop(s.bath)); O.bathW.visible = s.bathW > 0.02; O.bathW.scale.y = Math.max(0.001, 0.038 * smooth(s.bathW));
  O.bathW.material.emissiveIntensity = 0.22 + 0.04 * Math.sin(tf * 2.5);
  // Lichter blinken leicht (Baum, Lichterkette, Stern)
  O.treeLights.forEach((m, k) => { const b = 0.75 + 0.25 * Math.sin(tf * 2.2 + k * 1.7); m.material.color.setRGB(1 * b, (0.8 + (k % 3) * 0.06) * b, (0.5 + (k % 3) * 0.12) * b); });
  O.fairy.forEach((m, k) => { const b = 0.7 + 0.3 * Math.sin(tf * 1.8 + k * 2.1); m.material.color.setRGB(b, 0.85 * b, 0.55 * b); });
  O.star.rotation.y = Math.sin(tf * 0.5) * 0.3;
  // Kornnatter
  if (s.sn.show === 0 || !s.sn.line) O.snake.visible = false; else poseSnake(O.snake, s.sn);
  // Abfrage-Bühne
  PL.root.visible = !!s.poll;
  if (s.poll) { const T0 = s.pollT, pa = s.pollA || 0, pb = s.pollB || 0;
    PL.tex.forEach(x => { x.offset.set(tf * 0.04, tf * 0.03); });
    PL.bWrap.scale.setScalar(1.25 * (1 + 0.08 * pa) * (0.84 + 0.16 * easeOutBack(clamp01((T0 - 0.1) / 0.4))));
    poseCanary(PL.bird, { tf, up: smooth(pa), sing: clamp01(T0 - 0.6) * (Math.sin(tf * 0.9) > 0.3 ? 1 : 0) });
    PL.cWrap.scale.setScalar(1.5 * (1 + 0.06 * pb));
    poseBunny(PL.bunny, { tf, up: smooth(pb), peek: smooth(clamp01((T0 - 0.25) / 0.45)) });
  }
  // Licht
  const ct = s.cam.target, cd = s.cam.dist || 1;
  const half = [0.3, 0.6, 1, 1.6, 3, 4.5, 6, 9, 13, 20, 30, 45, 70].find(h => h >= cd * 1.1) || 70;
  { const texel = 2 * half / 4096, d = LDIR, aa = LU, b = LV;
    const pu = Math.round((ct[0] * aa.x + ct[1] * aa.y + ct[2] * aa.z) / texel) * texel, pv = Math.round((ct[0] * b.x + ct[1] * b.y + ct[2] * b.z) / texel) * texel;
    const pd = ct[0] * d.x + ct[1] * d.y + ct[2] * d.z;
    const c = new THREE.Vector3().addScaledVector(aa, pu).addScaledVector(b, pv).addScaledVector(d, pd);
    O.sun.position.copy(c).addScaledVector(d, 120); O.sun.target.position.copy(c); }
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 40, far: 220 }); O.sun.shadow.camera.updateProjectionMatrix();
  const inside = cp[0] > ROOM.x0 - 0.05 && cp[0] < ROOM.x1 + 0.05 && cp[2] > ROOM.z0 - 0.05 && cp[2] < DORM.z1 + 0.05 && cp[1] > FY - 0.3 && cp[1] < FY + ROOM.h + 0.3;
  const Gr = E.post.uniforms.grade.value, GA = E.post.uniforms.gradeAdd.value;
  O.shell.visible = !inside;
  if (s.poll) { O.sun.intensity = 0.42 * PI; O.sun.color.set('#ffffff'); O.amb.intensity = 0.62 * PI; O.amb.color.set('#ffffff'); O.hemi.intensity = 0.14 * PI; Gr.set(1, 1, 1); GA.set(0, 0, 0); scene.background.set('#2a3860'); }
  else if (!inside) {   // Winterabend, blaue Stunde: kühles Mondlicht, warme Fenster
    O.sun.intensity = 0.16 * PI; O.sun.color.set('#9fb4e8'); O.amb.intensity = 0.44 * PI; O.amb.color.set('#8a9ccc'); O.hemi.intensity = 0.1 * PI; Gr.set(0.98, 1.0, 1.06); GA.set(0.0, 0.0, 0.01); }
  else {   // warmes Zimmerlicht; im Terrarium kalt, bis die Lampe angeht
    O.sun.intensity = 0.2 * PI; O.sun.color.set('#ffe2b8'); O.amb.intensity = 0.8 * PI; O.amb.color.set('#fff2e0'); O.hemi.intensity = 0.12 * PI;
    const c = s.cold, w = s.bulb * (1 - c) * (cp[0] < TER.x1 + 0.05 ? 1 : 0.4);
    Gr.set(lerp(1.03, 0.78, c) + 0.02 * w, lerp(1.0, 0.92, c), lerp(0.96, 1.12, c) - 0.03 * w); GA.set(lerp(0.01, -0.015, c) + 0.012 * w, lerp(0.006, 0.0, c) + 0.004 * w, lerp(0.0, 0.045, c)); }
  camera.position.set(...cp); camera.fov = s.cam.fov;
  camera.near = cd < 0.6 ? 0.004 : cd < 3 ? 0.015 : cd > 12 ? 0.5 : 0.08; camera.far = cd > 12 ? 1500 : 900; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
  camera.updateMatrixWorld();
  s._redX = s.redX > 0 ? project([O.mbox.position.x, FY + 0.05, O.mbox.position.z]) : null;
}
const FRZ0 = [2.0, -1.15], BOWLW = [O.tray.position.x + 0.1, 0, O.tray.position.z - 0.02];

// ---------- 2D overlay ----------
function project(v) { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H, p.z]; }
function outlined(g, text, x, y, size, fill, stroke, weight = 800) {
  g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
}
function plusButton(g, x, y, k, t) {
  const r = 62 * easeOutBack(k) * (1 + 0.05 * Math.sin(t * 6)); if (r <= 0) return;
  g.save(); g.fillStyle = '#fe2c55'; g.strokeStyle = '#1a1a21'; g.lineWidth = 12;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = r * 0.2;
  g.beginPath(); g.moveTo(x - r * 0.45, y); g.lineTo(x + r * 0.45, y); g.moveTo(x, y - r * 0.45); g.lineTo(x, y + r * 0.45); g.stroke(); g.restore();
}
const INK = '#1a1a21';
function drawPoll(g, s) {
  const Tq = s.pollT, pa = s.pollA, pb = s.pollB, W2 = OUT_W / 2;
  const q = clamp01((Tq - 0.05) / 0.3), qs = 0.84 + 0.16 * easeOutBack(q);
  g.save(); g.globalAlpha = q; outlined(g, 'Welches Tier', W2, 215, 100 * qs, '#ffffff', INK); outlined(g, 'als nächstes?', W2, 335, 100 * qs, '#ffc531', INK); g.restore();
  const n = clamp01((Tq - 0.3) / 0.3), ns = 0.84 + 0.16 * easeOutBack(n);
  g.save(); g.globalAlpha = n;
  outlined(g, 'KANARIEN-', W2 * 0.5, 560, 62 * ns * (1 + 0.1 * pa), '#ffffff', INK); outlined(g, 'VOGEL', W2 * 0.5, 642, 74 * ns * (1 + 0.1 * pa), '#ffffff', INK);
  outlined(g, 'ZWERG-', W2 * 1.5, 560, 70 * ns * (1 + 0.1 * pb), '#ffffff', INK); outlined(g, 'KANINCHEN', W2 * 1.5, 642, 58 * ns * (1 + 0.1 * pb), '#ffffff', INK); g.restore();
  const o = clamp01((Tq - 0.6) / 0.3); if (o > 0) { g.save(); g.globalAlpha = o; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(W2, 600, 66 * easeOutBack(o), 0, 7); g.fill(); g.stroke(); outlined(g, 'oder', W2, 600, 48, INK, '#ffffff'); g.restore(); }
  if (s.pollC > 0) { const c = easeOutBack(s.pollC), x = W2, y = 1620; g.save(); g.translate(x, y); g.scale(c, c);
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(-380, -80, 760, 160, 50); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-60, 78); g.lineTo(-110, 150); g.lineTo(10, 78); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(-58, 66, 66, 14);
    g.font = '800 64px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('Schreib es mir!', 0, 2); g.restore(); }
}
function redX(g, p, k, r0 = 140) { if (p[2] >= 1) return; const r = r0 * easeOutBack(k);
  g.save(); g.lineCap = 'round'; for (const [w, c] of [[44, INK], [26, '#ff4b4b']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0] - r, p[1] - r); g.lineTo(p[0] + r, p[1] + r); g.moveTo(p[0] + r, p[1] - r); g.lineTo(p[0] - r, p[1] + r); g.stroke(); } g.restore(); }
export function drawOverlay(g, s) {
  if (s.poll) drawPoll(g, s);
  if (s._redX) redX(g, [s._redX[0], Math.max(s._redX[1], 820), s._redX[2]], s.redX, 110);
  if (s.title > 0) {
    const u = s.titleK ?? 1, k = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
    g.save(); g.globalAlpha = s.title; g.translate(OUT_W / 2, 380); g.scale(k, k); g.translate(-OUT_W / 2, -380);
    outlined(g, 'Deine Kornnatter', OUT_W / 2, 250, 84, '#ffffff', INK);
    outlined(g, 'braucht KEINE', OUT_W / 2, 375, 100, '#ff4b4b', INK);
    outlined(g, 'lebenden Mäuse', OUT_W / 2, 505, 112, '#ffc531', INK);
    g.restore(); g.globalAlpha = 1;
  }
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc2 = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc2, L.color || '#ffc531', INK);
    if (L.sub) outlined(g, L.sub, x, y + 64 * sc2, 42 * sc2, L.color || '#ffc531', INK, 700);
    g.globalAlpha = 1;
  });
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['schuppige Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 78 : 100) * k, cc, INK));
    g.globalAlpha = 1;
    plusButton(g, OUT_W / 2, OUT_H * 0.11 + 3 * 112 + 30, clamp01((s.tf - toNew(END_T) - 0.28) / 0.45), s.tf);
  }
  if (s.sub) {   // Untertitel: subtiles Aufploppen (Nils 09.12.), unteres Drittel (Nils 13.12.: Wortmitte ~72 % Bildhöhe)
    const u = s.subU, sc3 = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u), rot = 1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * Math.PI / 180;
    g.save(); g.globalAlpha = Math.min(1, u / 0.07); g.translate(OUT_W / 2, OUT_H * 0.72); g.rotate(rot); g.scale(sc3, sc3);
    outlined(g, s.sub, 0, 0, 72, '#ffffff', INK); g.restore(); g.globalAlpha = 1;
  }
}

const OW = QW || OUT_W, OH = QH || OUT_H, OS = OW / OUT_W;
const out = document.createElement('canvas'); out.width = OW; out.height = OH; document.body.appendChild(out);
const og = out.getContext('2d'); og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
export function compose(s, frame = 0) {
  apply(s); E.render(frame);
  og.setTransform(1, 0, 0, 1, 0, 0); og.drawImage(E.renderer.domElement, 0, 0, OW, OH);
  og.setTransform(OS, 0, 0, OS, 0, 0); drawOverlay(og, s); og.setTransform(1, 0, 0, 1, 0, 0);
}
export function renderState(s, frame = 0, type = 'image/png', q) { compose(s, frame); return out.toDataURL(type, q); }
const words = await (await fetch('words.json')).json();
const words2 = await (await fetch('words_cut.json')).json();
const KN = []; words.forEach((w, i) => { KN.push([words2[i][1], w[1]], [words2[i][2], w[2]]); });
KN.sort((a, b) => a[0] - b[0]);
const TAIL = DURATION - words[words.length - 1][2];
const NEW_DURATION = Math.round((words2[words2.length - 1][2] + TAIL) * 1000) / 1000;
export function toOld(t) {
  if (t <= KN[0][0]) return t * KN[0][1] / Math.max(1e-6, KN[0][0]);
  const last = KN[KN.length - 1]; if (t >= last[0]) return last[1] + (t - last[0]);
  let lo = 0, hi = KN.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (KN[m][0] <= t) lo = m; else hi = m; }
  const [a0, b0] = KN[lo], [a1, b1] = KN[hi]; return a1 > a0 ? b0 + (b1 - b0) * (t - a0) / (a1 - a0) : b0;
}
export function frameAt(t, frame, type = 'image/jpeg', q = 0.92) { return renderState(stateAt(toOld(t), baseState(), words), frame, type, q); }
function oldAt(t) { return renderState(stateAt(t, baseState(), words), 0, 'image/jpeg', 0.9); }
window.TD = { baseState, renderState, apply, O, E, frameAt, oldAt, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS, focusPos };
window.NFRAMES = Math.round(NEW_DURATION * 30);
window.renderFrame = n => compose(stateAt(toOld(Math.min(n, window.NFRAMES - 1) / 30), baseState(), words), n);
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true; window.ready = true;
