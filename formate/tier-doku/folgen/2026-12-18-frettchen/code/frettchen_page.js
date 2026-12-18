import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseFerretHQ, FY, ROOM, NAPF, TILE_Y, BUD, CAGE } from './frettchen.js';
import { makeStage, makeCornSnake, poseCornSnake, makeCanary, poseCanary } from './poll3d.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, POLL_T, toNew, OUTSIDE } from './frettchen_timeline.js';

const P = new URLSearchParams(location.search);
const QW = parseInt(P.get('w') || '0'), QH = parseInt(P.get('h') || '0');
const SS = QW ? QW / OUT_W : parseFloat(P.get('ss') || '1');
const E = createEngine({ ss: SS, linePx: 5 });
const { scene, camera } = E;
camera.far = 900; camera.near = 0.01;
const O = buildWorld(scene);
// Abfrage-Bühne (Nils 13.12.): links Kornnatter (eingerollt, richtet sich auf, züngelt), rechts Kanarienvogel auf der Sitzstange
const PL = makeStage(scene, '#7fc4ee', '#c7b3f2');
PL.sWrap = new THREE.Group(); PL.sWrap.position.set(-0.25, 0.001, 0.15); PL.sWrap.rotation.y = 1.256 + 0.35; PL.root.add(PL.sWrap); PL.snake = makeCornSnake(); PL.sWrap.add(PL.snake);
PL.bWrap = new THREE.Group(); PL.bWrap.position.set(0.24, 0.001, 0.12); PL.bWrap.rotation.y = -0.35; PL.bWrap.scale.setScalar(1.25); PL.root.add(PL.bWrap); PL.bird = makeCanary(); PL.bWrap.add(PL.bird);
const PI = Math.PI;
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LDIR = new THREE.Vector3(30, 40, -18).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
const SKY = new THREE.Color('#bfe0f2');
scene.background = SKY.clone();

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const popS = (m, k) => { m.visible = k > 0.02; m.userData.s0 ??= m.scale.clone(); const c = pop(k); m.scale.set(m.userData.s0.x * c, m.userData.s0.y * c, m.userData.s0.z * c); };

export function apply(s) {
  const tf = s.tf, cp = s.cam.pos;
  // Einzug
  O.box.visible = !!s.box; O.box.scale.setScalar(pop(s.boxPop)); O.boxDoorG.rotation.y = -smooth(s.boxDoor) * 1.75;
  popS(O.napf, s.napf);
  // Futterstelle
  O.feed.position.y = FY + 0.0015;
  O.board.visible = s.board > 0.02; O.board.scale.set(pop(s.board), 1, pop(s.board)); sy(O.boardRim, s.rim);
  O.bowls.forEach((b, k) => { popS(b, s.bowls[k]); b.position.y = FY + 0.0015 + 0.025; });
  O.meat.forEach((m, k) => { const u = s.meat[k]; m.visible = u > 0.001; m.position.y = m.userData.y0 - 0.004 + (1 - u * u) * 0.22; });
  popS(O.water, s.water); O.water.position.y = FY + 0.0015; O.waterSurf.material.emissiveIntensity = 0.22 + 0.04 * Math.sin(tf * 3);
  // Käfig
  O.cage.visible = s.cage > 0.02; O.cage.scale.set(1, Math.max(0.001, s.cage < 1 ? smooth(s.cage) : 1), 1);
  O.cageBars.forEach((g, k) => { const u = smooth(s.cageBars[k]); g.rotation.z = 0; g.visible = u < 0.98;
    // Seitenwände klappen nach außen um (lokal um die Unterkante)
    g.userData.r0 ??= g.rotation.y; g.rotation.set(0, g.userData.r0, 0); g.rotateZ([1, -1, -1, 1][k] * u * (PI2 / 4)); });
  O.cageTop.visible = false;
  // Teppich rollt sich ein (von links nach rechts)
  { const u = s.rug; O.rug.visible = s.rugGone < 0.98; O.rug.scale.setScalar(s.rugGone > 0 ? Math.max(0.001, 1 - s.rugGone) : 1);
    O.rugM.scale.x = Math.max(0.001, 1 - u); O.rugM.position.x = -0.8 * (1 - u);
    const rr = 0.012 + 0.045 * Math.sqrt(u); O.rugRoll.visible = u > 0.02; O.rugRoll.scale.set(rr, rr, 1); O.rugRoll.position.set(-1.6 * (1 - u) - 0.0, rr, 0); }
  // Fliesen
  O.tiles.forEach((g, k) => { const u = s.tiles[k]; g.visible = u > 0.001; g.scale.z = Math.max(0.001, smooth(u)); });
  O.floorWood.visible = s.tiles[7] < 0.999;
  // Türgitter, Netze, Stiefel
  O.gateBars.forEach((m, k) => sy(m, s.gate[k])); O.gateRails.forEach(m => popS(m, s.gateR));
  O.nets.forEach((g, k) => { g.visible = s.nets[k] > 0.02; g.scale.y = Math.max(0.001, smooth(s.nets[k])); });
  popS(O.boot, s.boot);
  // Tunnelbahn
  O.tubeA.visible = s.tubeA > 0.01; O.tubeA.scale.y = Math.max(0.001, s.tubeA);
  O.tubeFeet.forEach((m, k) => sy(m, s.feet[k]));
  O.tubeB.visible = s.tubeB > 0.01; O.tubeB.scale.y = Math.max(0.001, s.tubeB);
  popS(O.elb1, s.elb[0]); popS(O.elb2, s.elb[1]); popS(O.exit, s.exit); popS(O.plat, s.plat);
  // Buddelkiste
  O.bud.visible = s.budF > 0.02; O.budFloor.scale.set(pop(s.budF), 1, pop(s.budF));
  O.budWalls.forEach((m, k) => sy(m, s.budW[k])); O.budCaps.forEach((m, k) => { m.visible = s.budW[k] > 0.95; });
  O.soil.visible = s.soil > 0.02; O.soil.scale.y = Math.max(0.001, smooth(s.soil));
  O.balls.forEach((m, k) => { const u = s.balls[k]; m.visible = u > 0.001; const dig = s.digging ? Math.max(0, Math.sin(tf * 7 + k * 1.3)) ** 6 * 0.02 * (k % 3 === 0 ? 1 : 0) : 0;
    m.position.y = m.userData.y0 + (1 - u * u) * 0.4 + (u >= 1 ? 0 : 0) + dig; });
  O.dirt.forEach((m, k) => { if (!s.digging) { m.visible = false; return; } const ph = (tf * 1.6 + k / 10) % 1, a = k * 2.1 + s.f.rot + PI;
    m.visible = true; const bk = 0.1 + ph * 0.3; m.position.set(s.f.x + Math.sin(s.f.rot) * 0.12 + Math.sin(a) * 0.04 + Math.sin(s.f.rot + PI) * bk, s.f.y + 0.06 + Math.sin(ph * Math.PI) * 0.16, s.f.z + Math.cos(s.f.rot) * 0.12 + Math.cos(a) * 0.04 + Math.cos(s.f.rot + PI) * bk); m.scale.setScalar(0.009 * (1 - ph * 0.3)); });
  // Schlafecke
  O.hams.forEach((h, k) => { h.g.visible = s.hamB[k] > 0.02; h.brk.forEach(b => { b.scale.setScalar(pop(s.hamB[k])); });
    h.cloth.visible = s.hamC[k] > 0.02; h.cloth.position.y = 0.03 + (1 - smooth(s.hamC[k])) * 0.25; h.cloth.scale.set(1, Math.max(0.001, pop(s.hamC[k])), 1);
    h.cloth.rotation.x = s.hamC[k] >= 1 ? Math.sin(tf * 1.2 + k) * 0.02 : 0; });
  O.house.visible = s.hF > 0.02; O.hFloor.scale.set(pop(s.hF), 1, pop(s.hF)); O.hWalls.forEach((m, k) => sy(m, s.hW[k]));
  popS(O.blanket, s.blk[0]); popS(O.blanket2, s.blk[1]);
  O.hRoof.visible = s.hRoof > 0.02; O.hRoof.position.y = 0.28 + 0.015 + (1 - smooth(s.hRoof)) * 0.3;
  // Kletterregal
  O.posts.forEach((m, k) => sy(m, s.posts[k])); O.boards.forEach((g, k) => popS(g, s.boards[k]));
  O.ramps.forEach((g, k) => { g.visible = s.ramps[k] > 0.02; g.scale.set(Math.max(0.001, smooth(s.ramps[k])), 1, 1); });
  O.rope.visible = s.rope > 0.02; O.rope.scale.y = Math.max(0.001, smooth(s.rope)); O.rope.rotation.z = Math.sin(tf * 1.4) * 0.05; popS(O.bell, s.rope);
  // Frettchen
  poseFerretHQ(O.fer, s.f); poseFerretHQ(O.fer2, s.g);
  // Abfrage-Bühne
  PL.root.visible = !!s.poll;
  if (s.poll) { const T0 = s.pollT, pa = s.pollA || 0, pb = s.pollB || 0;
    PL.tex.forEach(x => { x.offset.set(tf * 0.04, tf * 0.03); });
    PL.sWrap.scale.setScalar(1.25 * (1 + 0.08 * pa));
    poseCornSnake(PL.snake, { tf, up: Math.max(smooth(pa), 0.25 * clamp01(T0 - 0.3)) });
    PL.bWrap.scale.setScalar(1.25 * (1 + 0.08 * pb) * (0.84 + 0.16 * easeOutBack(clamp01((T0 - 0.1) / 0.4))));
    poseCanary(PL.bird, { tf, up: smooth(pb), sing: clamp01(T0 - 0.6) * (Math.sin(tf * 0.9) > 0.3 ? 1 : 0) });
  }
  // Licht: Sonne folgt dem Ziel (Schattenkarte)
  const ct = s.cam.target, cd = s.cam.dist || 1;
  const half = [0.3, 0.6, 1, 1.6, 3, 4.5, 6, 9, 13, 20, 30, 45, 70].find(h => h >= cd * 1.1) || 70;
  { const texel = 2 * half / 2048, d = LDIR, aa = LU, b = LV;
    const pu = Math.round((ct[0] * aa.x + ct[1] * aa.y + ct[2] * aa.z) / texel) * texel, pv = Math.round((ct[0] * b.x + ct[1] * b.y + ct[2] * b.z) / texel) * texel;
    const pd = ct[0] * d.x + ct[1] * d.y + ct[2] * d.z;
    const c = new THREE.Vector3().addScaledVector(aa, pu).addScaledVector(b, pv).addScaledVector(d, pd);
    O.sun.position.copy(c).addScaledVector(d, 120); O.sun.target.position.copy(c); }
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 40, far: 220 }); O.sun.shadow.camera.updateProjectionMatrix();
  const inside = cp[0] > ROOM.x0 - 0.05 && cp[0] < ROOM.x1 + 0.05 && cp[2] > ROOM.z0 - 0.05 && cp[2] < ROOM.z1 + 0.05 && cp[1] > FY - 0.3 && cp[1] < FY + ROOM.h + 0.3;
  O.sun.intensity = inside ? 0.0 : 0.42 * Math.PI;
  O.amb.intensity = (inside ? 0.86 : 0.62) * Math.PI;
  O.shell.visible = !inside;
  const Gr = E.post.uniforms.grade.value, GA = E.post.uniforms.gradeAdd.value;
  if (s.poll) { Gr.set(1, 1, 1); GA.set(0, 0, 0); }
  else if (!inside) { Gr.set(1.0, 1.0, 1.0); GA.set(0.0, 0.0, 0.0); }
  else { Gr.set(1.02, 1.0, 0.97); GA.set(0.008, 0.005, 0.0); }        // warmes Zimmerlicht
  scene.background.copy(SKY);
  camera.position.set(...cp); camera.fov = s.cam.fov;
  camera.near = cd < 0.6 ? 0.004 : cd < 3 ? 0.02 : cd > 12 ? 0.5 : 0.1; camera.far = cd > 12 ? 1500 : 900; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
  s._redX = s.redX > 0 ? project([NAPF.x, FY + 0.1, NAPF.z]) : null;
}
const PI2 = Math.PI * 2;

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
  outlined(g, 'KORN-', W2 * 0.5, 560, 74 * ns * (1 + 0.1 * pa), '#ffffff', INK); outlined(g, 'NATTER', W2 * 0.5, 642, 74 * ns * (1 + 0.1 * pa), '#ffffff', INK);
  outlined(g, 'KANARIEN-', W2 * 1.5, 560, 62 * ns * (1 + 0.1 * pb), '#ffffff', INK); outlined(g, 'VOGEL', W2 * 1.5, 642, 74 * ns * (1 + 0.1 * pb), '#ffffff', INK); g.restore();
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
  if (s._redX) redX(g, s._redX, s.redX, 120);
  if (s.title > 0) {
    const u = s.titleK ?? 1, k = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
    g.save(); g.globalAlpha = s.title; g.translate(OUT_W / 2, 380); g.scale(k, k); g.translate(-OUT_W / 2, -380);
    outlined(g, 'Dein Frettchen', OUT_W / 2, 250, 84, '#ffffff', INK);
    outlined(g, 'ist KEIN', OUT_W / 2, 375, 108, '#ff4b4b', INK);
    outlined(g, 'Nagetier', OUT_W / 2, 515, 140, '#ffc531', INK);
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
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['flauschige Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 76 : 100) * k, cc, INK));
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
