import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseDragon, FY, T, TI, TB, SURF, TOPI, ROOM, SUN, KB, TT, SAL, BOX } from './bartagame.js';
import { makeStage, makeCarton, makeFerret, poseFerret, makeCornSnake, poseCornSnake, STAGE_Y } from './poll3d.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, POLL_T, toNew, inTerr, OUTSIDE, BR_ROT } from './bartagame_timeline.js';

const P = new URLSearchParams(location.search);
const QW = parseInt(P.get('w') || '0'), QH = parseInt(P.get('h') || '0');
const SS = QW ? QW / OUT_W : parseFloat(P.get('ss') || '1');
const E = createEngine({ ss: SS, linePx: 5 });
const { scene, camera } = E;
camera.far = 900; camera.near = 0.01;
const O = buildWorld(scene);
// Abfrage-Bühne (Nils 13.12.): links Kornnatter (eingerollt, richtet sich auf, züngelt), rechts Frettchen schaut aus dem Karton
const PL = makeStage(scene, '#7fc4ee', '#f4b6cc');
PL.sWrap = new THREE.Group(); PL.sWrap.position.set(-0.25, 0.001, 0.15); PL.sWrap.rotation.y = 1.256 + 0.35; PL.root.add(PL.sWrap); PL.snake = makeCornSnake(); PL.sWrap.add(PL.snake);
PL.carton = makeCarton(PL.root, [0.17, 0.001, 0.14]); PL.carton.rotation.y = -0.22; PL.carton.scale.setScalar(1.25);
PL.fWrap = new THREE.Group(); PL.carton.add(PL.fWrap); PL.fer = makeFerret(); PL.fWrap.add(PL.fer);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LDIR = new THREE.Vector3(30, 40, -18).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
const SKY = new THREE.Color('#c8d9e8'), SKYC = new THREE.Color('#b4c2d0');
scene.background = SKY.clone();

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const popS = (m, k) => { m.visible = k > 0.02; m.userData.s0 ??= m.scale.clone(); const c = pop(k); m.scale.set(m.userData.s0.x * c, m.userData.s0.y * c, m.userData.s0.z * c); };
const C = new THREE.Vector3();

export function apply(s) {
  const tf = s.tf, cp = s.cam.pos;
  // Einzug + Salat
  O.box.visible = !!s.box; O.boxDoorG.rotation.y = smooth(s.boxDoor) * 1.75;
  popS(O.salad, s.salad); O.leaf.visible = s.salad > 0.02; O.leaf.userData.s0 ??= O.leaf.scale.clone(); { const c = Math.max(0.001, s.salad < 1 ? smooth(s.salad) : 1); O.leaf.scale.set(O.leaf.userData.s0.x * c, O.leaf.userData.s0.y * c, O.leaf.userData.s0.z * c); }
  O.puddle.visible = s.salad > 0.5; O.puddle.scale.set(0.05 + 0.012 * (s.drops ? clamp01((tf - 3.4) / 1.5) : 0), 1, 0.035);
  O.drops.forEach((m, k) => { m.visible = !!s.drops; if (!m.visible) return; const ph = (tf * 1.1 + k / 6) % 1; m.position.set(SAL.x - 0.22 + Math.cos(k * 1.05 + 0.4) * 0.07, TT + 0.034 - ph * 0.03, SAL.z + 0.08 + Math.sin(k * 1.05 + 0.4) * 0.056); m.scale.setScalar(0.006 * (1 - ph * 0.4)); });
  // Kräuterbox
  O.kb.visible = s.kbFloor > 0.02; O.kbFloor.scale.set(pop(s.kbFloor), 1, pop(s.kbFloor));
  O.kbWalls.forEach((m, k) => sy(m, s.kbWalls[k]));
  O.kbSoil.visible = O.kbSoilTop.visible = s.kbSoil > 0.02; O.kbSoil.scale.y = Math.max(0.001, smooth(s.kbSoil)); O.kbSoilTop.position.y = 0.014 + (KB.h - 0.03) * smooth(s.kbSoil) + 0.001;
  O.kbPlants.forEach((m, k) => { m.visible = s.kbPlants[k] > 0.02; const c = pop(s.kbPlants[k]); m.scale.set(c, Math.max(0.001, smooth(s.kbPlants[k]) * (1 + 0.05 * Math.sin(tf * 2 + k))), c); });
  // Maßband, Klebeband
  O.tape.visible = !!s.tapeOn; O.tape.position.set(0.07, TT + 0.004, 0.68); O.tapeStrip.scale.x = Math.max(0.001, 0.5 * s.tape);
  O.mark[0].visible = s.mark[0] > 0.01 && s.markOn > 0.5; O.mark[0].scale.x = Math.max(0.001, s.mark[0]); O.mark[0].position.x = T.x1 - (T.x1 - T.x0) * s.mark[0] / 2;
  O.mark[1].visible = s.mark[1] > 0.01 && s.markOn > 0.5; O.mark[1].scale.z = Math.max(0.001, s.mark[1]); O.mark[1].position.z = T.z1 - (T.z1 - T.z0) * s.mark[1] / 2;
  // Terrarium
  O.cab.visible = s.cab > 0.02; O.cabBody.scale.y = Math.max(0.001, smooth(s.cab));
  O.cabDoors.forEach((d, k) => { d.visible = s.cabDoors[k] > 0.02; d.scale.set(pop(s.cabDoors[k]), pop(s.cabDoors[k]), 1); });
  O.cabTop.visible = s.cabTop > 0.02; O.cabTop.scale.set(pop(s.cabTop), 1, pop(s.cabTop));
  O.tFloor.visible = s.tFloor > 0.02; O.tFloor.scale.set(pop(s.tFloor), 1, pop(s.tFloor));
  sy(O.tBack, s.tBack); O.tSides.forEach((g, k) => sy(g, s.tSides[k])); sy(O.tBlende, s.tBlende);
  O.tLid.visible = s.tLid > 0.02; O.tLid.userData.y0 ??= O.tLid.position.y; O.tLid.position.y = O.tLid.userData.y0 + (1 - smooth(s.tLid)) * 0.35;
  O.rails.visible = s.glass[0] > 0.02;
  const camIn = inTerr(cp);
  O.glass.forEach((g, k) => { g.visible = s.glass[k] > 0.02; const sgn = g.userData.s; g.position.x = g.userData.x0 + sgn * (1 - smooth(s.glass[k])) * 0.8; g.userData.sh.forEach(m => { m.visible = !camIn; }); });
  // Lampen
  O.lamp.visible = s.lamp > 0.02; O.lamp.scale.setScalar(Math.max(0.001, pop(s.lamp)));
  O.uv.visible = s.uv > 0.02; O.uv.userData.x0 ??= O.uv.position.x; O.uv.position.x = O.uv.userData.x0 + (1 - smooth(s.uv)) * 0.9; O.uv.scale.set(1, 1, 1);
  const on = s.on, fl = 1 + 0.03 * Math.sin(tf * 13);
  O.bulbM.emissiveIntensity = on * 1.2 * fl; O.uvM.emissiveIntensity = on * 0.9; O.cone.visible = on > 0.02; O.cone.material.opacity = 0.16 * on * fl;
  O.spot.intensity = on * 0.9; O.glow.visible = on > 0.02; O.glowM.opacity = 0.32 * on;
  // Stein, Füllung
  const fillH = 0.1 * smooth(s.fill);
  O.fill.visible = s.fill > 0.01; O.fill.scale.y = Math.max(0.001, smooth(s.fill));
  O.stone.visible = s.stone > 0.02; O.stone.scale.setScalar(Math.max(0.001, pop(s.stone))); O.stone.position.y = TB + fillH - 0.012 * smooth(s.fill);
  O.glow.position.y = TB + fillH + 0.004;
  O.pebbles.forEach(m => popS(m, s.pebbles));
  // Höhle
  O.caveStones.forEach((m, k) => { const u = s.cave[k]; m.visible = u > 0.01; m.position.y = SURF + m.userData.y + (1 - smooth(u)) * 0.25; });
  O.caveDark.visible = s.caveDark > 0.02; O.caveDark.position.y = SURF + 0.07;
  // Felswand, Stufen, Ast
  O.rock.forEach((m, k) => sy(m, s.rock[k])); O.ledges.forEach((m, k) => popS(m, s.ledges[k]));
  O.branch.visible = s.branch > 0.02; O.branchMesh.scale.set(1, Math.max(0.001, smooth(s.branch)), 1);
  // Futter
  popS(O.bowl, s.bowl); popS(O.herb, s.herb); O.herbBits.forEach((m, k) => popS(m, s.herbBits[k]));
  // Bartagame + Heimchen
  poseDragon(O.drag, s.d);
  O.crickets.forEach((c, k) => { const q = s.cr[k]; c.visible = !!q.show; if (!c.visible) return; c.position.set(q.x, q.y + (q.hop || 0) * 0.02, q.z); c.rotation.set(q.pitch || 0, q.rot || 0, 0); c.userData.b.rotation.z = Math.sin(tf * 20 + k) * 0.06; });
  // Wasser fließt
  O.waterT.offset.set(0, tf * 0.01);
  // Abfrage-Bühne
  PL.root.visible = !!s.poll;
  if (s.poll) { const T0 = s.pollT, rise = easeOutBack(clamp01((T0 - 0.15) / 0.5)), pa = s.pollA || 0, pb = s.pollB || 0;
    PL.tex.forEach(x => { x.offset.set(tf * 0.04, tf * 0.03); });
    PL.carton.userData.flaps.forEach((f, k) => { f.rotation.x = -(1.9 + 0.08 * Math.sin(tf * 2 + k)) * clamp01(T0 / 0.25); });
    PL.fWrap.position.set(0, -0.15 + 0.15 * rise + 0.012 * pb, -0.005); PL.fWrap.scale.setScalar(1.05 * (1 + 0.08 * pb));
    poseFerret(PL.fer, { tf, headY: Math.sin(tf * 1.4) * 0.45 * clamp01(T0 - 0.7), headX: -0.08 + Math.sin(tf * 2.2) * 0.07, headZ: Math.sin(tf * 1.0) * 0.14, up: pb });
    PL.sWrap.scale.setScalar(1.25 * (1 + 0.08 * pa));
    poseCornSnake(PL.snake, { tf, up: Math.max(smooth(pa), 0.25 * clamp01(T0 - 0.3)) });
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
  O.sun.intensity = inside ? 0.0 : 0.34 * Math.PI; O.sun.color.set('#f2f4ff');
  O.amb.intensity = (inside ? 0.86 : 0.64) * Math.PI;
  O.shell.visible = !inside;
  O.ceilLampM.emissiveIntensity = 0.5;
  const Gr = E.post.uniforms.grade.value, GA = E.post.uniforms.gradeAdd.value;
  const warm = camIn ? on : 0, cold = camIn ? s.cold : 0;
  if (s.poll) { Gr.set(1, 1, 1); GA.set(0, 0, 0); }
  else if (!inside) { Gr.set(0.9, 0.95, 1.04); GA.set(0.0, 0.01, 0.03); }                          // Wintertag draußen: kühl
  else if (cold > 0) { Gr.set(lerp(1.0, 0.86, cold), lerp(1.0, 0.94, cold), lerp(0.99, 1.08, cold)); GA.set(0, 0.006 * cold, 0.03 * cold); }   // kalt im Terrarium
  else if (warm > 0) { Gr.set(lerp(1.0, 1.05, warm), lerp(1.0, 0.99, warm), lerp(0.99, 0.9, warm)); GA.set(0.02 * warm, 0.008 * warm, 0); }  // Wärmelampe an
  else { Gr.set(1.0, 1.0, 0.99); GA.set(0.006, 0.004, 0.0); }
  scene.background.copy(s.outside ? SKYC : SKY);
  camera.position.set(...cp); camera.fov = s.cam.fov;
  camera.near = cd < 0.6 ? 0.004 : cd < 3 ? 0.02 : cd > 12 ? 0.5 : 0.1; camera.far = cd > 12 ? 1500 : 900; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
  s._redX = s.redX > 0 ? project([SAL.x, TT + 0.09, SAL.z]) : null;
}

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
  outlined(g, 'FRETT-', W2 * 1.5, 560, 74 * ns * (1 + 0.1 * pb), '#ffffff', INK); outlined(g, 'CHEN', W2 * 1.5, 642, 74 * ns * (1 + 0.1 * pb), '#ffffff', INK); g.restore();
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
    outlined(g, 'Deine Bartagame', OUT_W / 2, 250, 80, '#ffffff', INK);
    outlined(g, 'braucht KEINEN', OUT_W / 2, 375, 104, '#ff4b4b', INK);
    outlined(g, 'Salat', OUT_W / 2, 515, 140, '#ffc531', INK);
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
