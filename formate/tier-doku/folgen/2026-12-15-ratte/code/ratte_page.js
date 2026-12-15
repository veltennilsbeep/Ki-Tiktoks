import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseRat, FY, G, TB, TF, TOP, GI, ROOM, BOX, DIG, E1, E2, E3, HOUSE } from './ratte.js';
import { makeStage, makeCarton, makeDragon, poseDragon, makeGerbil, poseGerbil, STAGE_Y } from './poll3d.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, POLL_T, toNew, inGeh, OUTSIDE } from './ratte_timeline.js';

const P = new URLSearchParams(location.search);
const QW = parseInt(P.get('w') || '0'), QH = parseInt(P.get('h') || '0');
const SS = QW ? QW / OUT_W : parseFloat(P.get('ss') || '1');
const E = createEngine({ ss: SS, linePx: 5 });
const { scene, camera } = E;
camera.far = 900; camera.near = 0.01;
const O = buildWorld(scene);
// Abfrage-Bühne (Nils 13.12.): links Bartagame bewegt den Kopf (nickt, Bart), rechts Rennmaus schaut aus dem Karton
const PL = makeStage(scene, '#ffb04f', '#8fb4ea');
PL.dWrap = new THREE.Group(); PL.dWrap.position.set(-0.19, 0.001, 0.2); PL.dWrap.rotation.y = 0.55; PL.root.add(PL.dWrap); PL.dragon = makeDragon(); PL.dragon.position.y = 0.038; PL.dWrap.add(PL.dragon);
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.04, 9), new THREE.MeshLambertMaterial({ color: '#b8ab9a' })); st.position.y = 0.02; st.castShadow = st.receiveShadow = true; st.userData.lineGroup = 'dStone'; PL.dWrap.add(st); }
PL.carton = makeCarton(PL.root, [0.17, 0.001, 0.14]); PL.carton.rotation.y = -0.22; PL.carton.scale.setScalar(1.25);
PL.rWrap = new THREE.Group(); PL.carton.add(PL.rWrap); PL.rat = makeGerbil(); PL.rWrap.add(PL.rat);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LDIR = new THREE.Vector3(30, 52, -18).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
const SKY = new THREE.Color('#bfe0f0'), SKYEVE = new THREE.Color('#8a86c8');
scene.background = SKY.clone();

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const popS = (m, k) => { m.visible = k > 0.02; m.userData.s0 ??= m.scale.clone(); const c = pop(k); m.scale.set(m.userData.s0.x * c, m.userData.s0.y * c, m.userData.s0.z * c); };

export function apply(s) {
  const tf = s.tf, cp = s.cam.pos;
  // Einzug
  O.box.visible = !!s.box; O.boxDoorG.rotation.z = -smooth(s.boxDoor) * 1.62;
  // Gehege: Gestell, Wanne, Streu
  O.frame.visible = s.frame > 0.02; O.frame.scale.set(1, Math.max(0.001, smooth(s.frame)), 1);
  O.tub.visible = s.tub > 0.02; O.tub.scale.set(pop(s.tub), Math.max(0.001, smooth(s.tub)), pop(s.tub));
  O.litter.visible = s.litter > 0.02; O.litter.scale.set(1, Math.max(0.001, smooth(s.litter)), 1);
  O.grid.forEach((g, k) => { g.visible = s.grid[k] > 0.02; g.scale.y = Math.max(0.001, smooth(s.grid[k])); });
  O.door.visible = s.grid[0] > 0.98; O.doorG.rotation.x = smooth(s.door) * 1.55;
  O.etas.forEach((g, k) => { g.visible = s.etas[k] > 0.02; g.scale.set(1, 1, Math.max(0.001, smooth(s.etas[k]))); g.userData.z0 ??= g.position.z; g.position.z = g.userData.z0 - (1 - smooth(s.etas[k])) * 0.25; });
  O.ramps.forEach((g, k) => { g.visible = s.ramps[k] > 0.02; g.scale.setScalar(Math.max(0.001, pop(s.ramps[k]))); });
  O.roof.visible = s.roof > 0.02; O.roof.userData.y0 ??= O.roof.position.y; O.roof.position.y = O.roof.userData.y0 + (1 - smooth(s.roof)) * 0.3;
  // Hängematten: Bänder fallen, Stoff hängt sich ein und schwingt leicht
  O.hams.forEach((g, k) => { const [st, cl] = s.ham[k]; g.visible = st > 0.02; g.userData.straps.forEach(m => m.scale.set(1, Math.max(0.001, smooth(st)), 1));
    const c = g.userData.cloth; c.visible = cl > 0.02; c.scale.set(pop(cl), Math.max(0.05, smooth(cl)), pop(cl)); g.rotation.x = Math.sin(tf * 1.6 + k) * 0.05 * smooth(cl); });
  O.rope.visible = s.rope > 0.02; O.rope.scale.set(1, Math.max(0.001, smooth(s.rope)), 1);
  // Nage-Ecke
  O.branches.forEach((g, k) => { g.visible = s.branches[k] > 0.02; g.scale.setScalar(pop(s.branches[k])); });
  O.blocks.forEach((m, k) => popS(m, s.blocks[k]));
  // Buddelkiste
  O.digBox.visible = s.digWalls[0] > 0.02; O.digWalls.forEach((m, k) => sy(m, s.digWalls[k]));
  O.soil.visible = s.soil > 0.01; O.soil.scale.y = Math.max(0.001, 0.08 * smooth(s.soil));
  O.food.forEach((m, k) => { const u = s.food[k]; m.visible = u > 0.02 && s.foodSink < 0.98; m.scale.set(pop(u), 0.8 * pop(u), 1.3 * pop(u)); m.position.y = 0.082 + 0.04 * (1 - smooth(u)) - 0.03 * smooth(s.foodSink); });
  O.dirt.forEach((m, k) => { m.visible = !!s.dirt; if (!m.visible) return; const ph = (tf * 1.7 + k * 0.137) % 1, a = k * 2.4 + 0.5;
    const r = s.a; m.position.set(r.x - Math.sin(r.rot) * 0.08 + Math.cos(a) * ph * 0.08, r.y + 0.02 + Math.sin(ph * Math.PI) * 0.09, r.z - Math.cos(r.rot) * 0.08 + Math.sin(a) * ph * 0.06); m.scale.setScalar(0.006 + 0.004 * (1 - ph)); });
  // Auslauf
  O.rampe.visible = s.rampe > 0.02; O.rampeG.scale.set(1, 1, Math.max(0.001, smooth(s.rampe)));
  O.bridge.visible = s.bridge[0] > 0.02; O.bridgeSlats.forEach((m, k) => popS(m, s.bridge[k])); O.bridgeFeet.forEach(m => popS(m, s.bridge[8]));
  O.tube.visible = s.tube > 0.02; O.tube.scale.set(Math.max(0.001, smooth(s.tube)), pop(s.tube), pop(s.tube));
  O.tunnel.visible = s.tunnel > 0.02; O.tunnel.scale.set(pop(s.tunnel), pop(s.tunnel), Math.max(0.001, smooth(s.tunnel)));
  // Kuschelhaus
  O.house.visible = s.hFloor > 0.02; O.hFloor.scale.set(pop(s.hFloor), 1, pop(s.hFloor));
  O.hWalls.forEach((m, k) => sy(m, s.hWalls[k]));
  O.hRoof.visible = s.hRoof > 0.02; O.hRoof.scale.setScalar(Math.max(0.001, pop(s.hRoof))); O.hRoof.position.y = 0.012 + HOUSE.h + (1 - smooth(s.hRoof)) * 0.12;
  // Ratten
  poseRat(O.rat, s.a); poseRat(O.rat2, s.b);
  // Abfrage-Bühne
  PL.root.visible = !!s.poll;
  if (s.poll) { const T0 = s.pollT, rise = easeOutBack(clamp01((T0 - 0.15) / 0.5)), pa = s.pollA || 0, pb = s.pollB || 0;
    PL.tex.forEach(x => { x.offset.set(tf * 0.04, tf * 0.03); });
    PL.carton.userData.flaps.forEach((f, k) => { f.rotation.x = -(1.9 + 0.08 * Math.sin(tf * 2 + k)) * clamp01(T0 / 0.25); });
    PL.rWrap.position.set(0, 0.075 * rise - 0.085, 0.0); PL.rWrap.scale.setScalar(1.45 * (1 + 0.1 * pb));
    poseGerbil(PL.rat, { tf, rear: 1, headY: Math.sin(tf * 1.5) * 0.4 * clamp01(T0 - 0.7), headX: -0.1 + Math.sin(tf * 2.1) * 0.06, headZ: Math.sin(tf * 1.0) * 0.12 });
    PL.dWrap.scale.setScalar(1.55 * (1 + 0.1 * pa));
    const bob = Math.max(0, Math.sin(tf * 7)) * (Math.sin(tf * 0.9) > 0.3 ? 1 : 0);
    poseDragon(PL.dragon, { tf, headY: Math.sin(tf * 1.1) * 0.35, headX: -bob * 0.18, headZ: Math.sin(tf * 0.8) * 0.06, up: pa > 0.05 ? smooth(pa) : 0.15, puff: Math.max(smooth(pa), 0.2 * Math.max(0, Math.sin(tf * 1.4))) });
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
  const eve = !!s.eve;
  O.sun.intensity = inside ? 0.0 : (eve ? 0.3 : 0.42) * Math.PI; O.sun.color.set(eve ? '#ffb27a' : '#fff2dc');
  O.amb.intensity = (inside ? (eve ? 0.78 : 0.86) : (eve ? 0.5 : 0.62)) * Math.PI;
  O.shell.visible = !inside;
  O.litMats.forEach(m => { m.emissiveIntensity = eve ? 1.0 : 0; const mp = eve ? m.userData.eve : m.userData.day; if (mp && m.map !== mp) { m.map = mp; m.needsUpdate = true; } }); O.lampM.emissiveIntensity = eve ? 1.0 : 0;
  O.ceilLampM.emissiveIntensity = eve ? 1.0 : 0.15; O.flampM.emissiveIntensity = eve ? 1.0 : 0; O.tlampM.emissiveIntensity = eve ? 1.0 : 0;
  O.sunPatchM.opacity = eve ? 0 : 0.3;
  const Gr = E.post.uniforms.grade.value, GA = E.post.uniforms.gradeAdd.value;
  if (s.poll) { Gr.set(1, 1, 1); GA.set(0, 0, 0); }
  else if (eve && !inside) { Gr.set(0.84, 0.8, 0.95); GA.set(0.03, 0.0, 0.03); }               // Abend draußen: kühl, Fenster warm
  else if (eve) { Gr.set(0.98, 0.93, 0.88); GA.set(0.03, 0.012, 0.0); }                          // Abend drinnen: Lampenlicht, warm
  else if (!inside) { Gr.set(1.02, 1.0, 0.96); GA.set(0.012, 0.006, -0.004); }
  else { Gr.set(1.01, 1.0, 0.97); GA.set(0.014, 0.007, -0.002); }                                 // Nachmittag drinnen: leicht warm
  scene.background.copy(eve ? SKYEVE : SKY);
  camera.position.set(...cp); camera.fov = s.cam.fov;
  camera.near = cd < 0.6 ? 0.004 : cd < 3 ? 0.02 : cd > 12 ? 0.5 : 0.1; camera.far = cd > 12 ? 900 : 600; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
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
  outlined(g, 'BART-', W2 * 0.5, 560, 74 * ns * (1 + 0.1 * pa), '#ffffff', INK); outlined(g, 'AGAME', W2 * 0.5, 642, 74 * ns * (1 + 0.1 * pa), '#ffffff', INK);
  outlined(g, 'RENN-', W2 * 1.5, 560, 74 * ns * (1 + 0.1 * pb), '#ffffff', INK); outlined(g, 'MAUS', W2 * 1.5, 642, 74 * ns * (1 + 0.1 * pb), '#ffffff', INK); g.restore();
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
  if (s.title > 0) {
    const u = s.titleK ?? 1, k = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
    g.save(); g.globalAlpha = s.title; g.translate(OUT_W / 2, 380); g.scale(k, k); g.translate(-OUT_W / 2, -380);
    outlined(g, 'Halte eine Ratte', OUT_W / 2, 250, 76, '#ffffff', INK);
    outlined(g, 'NIEMALS', OUT_W / 2, 385, 150, '#ff4b4b', INK);
    outlined(g, 'allein', OUT_W / 2, 530, 120, '#ffc531', INK);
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
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['flauschige Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 78 : 100) * k, cc, INK));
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
