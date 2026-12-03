import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildGarden, poseTortoise, poseCritter, ENC, FB, PIT, DISH, TS } from './schildi.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, toNew, BOX_IN } from './schildi_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
const O = buildGarden(scene);
const BG_DAY = new THREE.Color('#bfe0f0'), BG_NIGHT = new THREE.Color('#1f2747'), BG_RAIN = new THREE.Color('#aebfcb'), BG_COOL = new THREE.Color('#c9dbe6'), BG_WINTER = new THREE.Color('#d6e4ee');
const C_AUT = new THREE.Color('#e3d08a'), C_W = new THREE.Color('#ffffff'), C_COOL = new THREE.Color('#d7e6c8');
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LEAF_W = new THREE.Color('#ffffff'), LEAF_ICE = new THREE.Color('#dff0ff');

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], meas: [], sub: '', time: 0 }; }
let lastWeight = null;
function drawWeight(on) {
  if (lastWeight === on) return; lastWeight = on;
  const g = O.dispCtx, w = 256, h = 96; g.fillStyle = '#2f3a32'; g.fillRect(0, 0, w, h);
  if (on) { g.fillStyle = '#b8f5c0'; g.font = '800 64px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('850 g', w / 2, h / 2 + 3); }
  O.dispTex.needsUpdate = true;
}

export function apply(s) {
  const t = s.time, tf = s.tf;
  // --- stage 0: bed + escape
  O.pen.visible = s.pen > 0.001; O.penBoards.forEach(b => b.scale.y = Math.max(0.001, s.pen)); O.pen.position.y = -(1 - s.pen) * 0.02;
  O.escHole.visible = s.escHole > 0.001; O.escHole.scale.set(Math.max(0.01, s.escHole), 0.8 * Math.max(0.01, s.escHole), 1);
  O.escMound.visible = s.escMound > 0.001; O.escMound.scale.set(Math.max(0.01, s.escMound), 0.75 * Math.max(0.01, s.escMound), 0.8 * Math.max(0.01, s.escMound));
  O.dirt.forEach((d, i) => {
    d.visible = false; if (s.dirtT < 0) return;
    const [a, b, c] = d.userData.seed, per = 0.55, ph = ((toNew(s.dirtT) * 1.0 / per) + a) % 1;
    d.visible = true; const dir = -2.3 + (b - 0.5) * 1.6;
    d.position.set(-0.66 + Math.sin(dir) * ph * 0.18, 0.01 + Math.sin(ph * Math.PI) * (0.05 + c * 0.05), -0.3 + Math.cos(dir) * ph * 0.18);
  });
  // --- stage 1: walls drop into the trench
  O.walls.forEach((w, i) => { const k = s.walls[i]; w.visible = k > 0.001; w.position.y = (1 - k) * 0.75; });
  O.wallTrench.forEach(tr => { tr.visible = s.trench > 0.001; tr.scale.set(Math.max(0.01, s.trench), Math.max(0.01, s.trench), 1); });
  // --- stage 2: cold frame
  const fbOn = s.fbWalls[0] > 0.001; O.fb.visible = fbOn;
  O.fbWalls.forEach((w, i) => { w.visible = s.fbWalls[i] > 0.001; w.scale.y = Math.max(0.001, easeOutBack(s.fbWalls[i])); });
  O.fbGlass.visible = s.fbGlass > 0.001; O.fbGlass.scale.y = Math.max(0.001, s.fbGlass);
  O.fbLid.visible = s.fbLid > 0.001; O.fbLid.position.y = FB.HK + 0.004 + (1 - s.fbLid) * 0.45;
  O.fbLid.rotation.x = -1.15 * smooth(s.lidOpen);
  O.fbFlap.rotation.y = (1 - smooth(s.flap)) * 1.7;
  O.fbFlap.visible = fbOn && t >= 66.64;
  O.springLeaf.visible = s.springLeaf > 0;
  // --- stage 3: lamp
  O.lamp.visible = s.lampDrop > 0.001 && fbOn;
  O.lamp.position.y = O.lampHome + (1 - s.lampDrop) * 0.35;
  const lo = s.lampOn;
  O.bulbMat.color.set('#c9c9c0').lerp(new THREE.Color('#fff2a8'), lo);
  O.glowMat.opacity = 0.55 * lo * s.glowWarm * (0.94 + 0.06 * Math.sin(tf * 3));
  O.coneMat.opacity = 0.16 * lo;
  O.glow.visible = O.cone.visible = O.lamp.visible && lo > 0.01;
  // --- stage 6: pit
  const dig = s.pitDig;
  O.pitPlug.visible = dig < 0.02; O.pitLawnPlug.visible = dig < 0.02;
  O.pit.visible = dig > 0.001;
  O.pitWalls.scale.y = Math.max(0.01, dig); O.pitWalls.position.y = 0;
  O.dugPile.visible = dig > 0.001; O.dugPile.scale.set(1.3 * dig, 0.5 * Math.max(0.01, dig), 0.45 * Math.max(0.01, dig));
  const lt = s.pitLeaves; O.pitLeaves.visible = lt > 0.001; O.pitLeaves.scale.y = Math.max(0.001, lt * 0.3);
  O.leafMat.color.copy(LEAF_W).lerp(LEAF_ICE, s.frostPit * 0.85); O.leafMat.emissive.setRGB(0.25 * s.frostPit, 0.3 * s.frostPit, 0.38 * s.frostPit);
  // --- stage 4: plate + herbs
  O.plate.visible = s.plate > 0.001; O.plate.scale.setScalar(pop(s.plate));
  O.herbs.forEach((h, i) => { const k = s.herbs[i]; h.g.visible = k > 0.001; h.parts.forEach((p, j) => p.scale.setScalar(Math.max(0.001, easeOutBack(clamp01(k * 1.5 - j * 0.06))))); });
  // --- stage 5: dish + can
  O.dishPlug.visible = s.dishHole < 0.05;
  O.dishHole.visible = s.dishHole > 0.001 && s.dish < 0.999; O.dishHole.scale.setScalar(Math.max(0.01, s.dishHole));
  O.dish.visible = s.dish > 0.001; O.dish.position.y = (1 - smooth(s.dish)) * 0.3;
  O.dishWater.visible = s.dishWater > 0.001; O.dishWater.position.y = lerp(-0.03, -0.004, s.dishWater); O.dishWater.scale.setScalar(lerp(0.75, 1, s.dishWater));
  O.can.visible = s.can > 0.001; O.can.scale.setScalar(pop(s.can)); O.canTilt.rotation.z = 0.75 * smooth(s.pour);
  O.stream.visible = s.pour > 0.15;
  if (O.stream.visible) { const sx = DISH.x + 0.22 - 0.16, top = 0.29, bot = -0.004; O.stream.position.set(sx, (top + bot) / 2, DISH.z); O.stream.scale.set(1, top - bot, 1); }
  // --- stage 6: night visitors
  for (const [o, a] of [[O.rat, s.rat], [O.marder, s.marder]]) { o.visible = a.visible && s.night > 0; o.position.set(a.x, 0, a.z); o.rotation.y = a.rot; poseCritter(o, a.walk); }
  // --- stage 7
  O.fdish.visible = s.fdish > 0.001; O.fdish.scale.setScalar(0.55 * Math.max(0.001, s.fdish));
  O.scale.visible = s.scale > 0.001; O.scale.scale.setScalar(pop(s.scale));
  drawWeight(s.weight);
  // --- stage 8: winter box + fridge
  O.wbox.visible = s.wbox; O.wbox.position.set(s.box.x, s.box.y, s.box.z); O.wbox.rotation.z = s.box.rot;
  O.wbBase.scale.set(pop(s.wbBase), 1, pop(s.wbBase));
  O.wbWalls.forEach((w, i) => { w.visible = s.wbWalls[i] > 0.001; w.scale.y = Math.max(0.001, easeOutBack(s.wbWalls[i])); });
  O.wbSoil.visible = s.wbSoil > 0.001; O.wbSoil.scale.y = Math.max(0.001, s.wbSoil * 0.05);
  O.wbLeaves.visible = s.wbLeaves > 0.001; O.wbLeaves.scale.y = Math.max(0.001, s.wbLeaves * 0.07);
  O.fallLeaves.forEach((l, i) => {
    l.visible = false; if (s.wbLeavesT < 0) return;
    const [a, b, c] = l.userData.seed, t0 = toNew(100.25) + a * 0.5, ph = clamp01((toNew(s.wbLeavesT) - t0) / 0.55);
    if (ph <= 0 || ph >= 1) return;
    l.visible = true; l.position.set((b - 0.5) * 0.28 + Math.sin(ph * 6 + c * 9) * 0.02, lerp(0.45, 0.1, ph), (c - 0.5) * 0.2); l.rotation.set(ph * 5 + a, b * 3, c * 2);
  });
  O.fridge.visible = s.fridge > 0.001; O.fridge.scale.setScalar(pop(s.fridge));
  O.fDoor.rotation.y = -1.9 * smooth(s.fDoor);
  // --- tortoise
  const A = s.turtle;
  O.turtle.visible = A.visible !== false;
  let px = A.x, py = A.y, pz = A.z;
  if (A.box) { px += s.box.x; py += s.box.y; pz += s.box.z; }
  // standing in the water dish: sinks a bit
  const dd = Math.hypot(px - DISH.x, pz - DISH.z);
  if (!A.box && s.dish > 0.99 && dd < 0.13) py -= 0.018 * smooth(clamp01((0.13 - dd) / 0.06));
  const sp = A.onScale ? pop(s.scale) : 1; if (A.onScale) { py *= sp; px = lerp(O.scale.position.x, px, sp); pz = lerp(O.scale.position.z, pz, sp); }
  O.turtle.scale.setScalar(TS * sp);
  O.turtle.position.set(px, py, pz); O.turtle.rotation.set(A.pitch || 0, A.rot, 0, 'YXZ');
  poseTortoise(O.turtle, { ...A, tf });
  // stiff + cold in April / rain: no breathing motion handled by retract; humps
  // --- seasons & weather
  O.lawnLeaves.visible = s.autumn > 0;
  O.rain.visible = s.rain > 0;
  O.drops.forEach(d => { d.position.y = 3 - ((tf * 3.4 + d.userData.seed * 3) % 3); });
  O.snow.visible = s.frost > 0;
  O.flakes.forEach(f => { const [a, b] = f.userData.seed; f.position.y = 3 - ((tf * 0.45 + a * 3) % 3); f.position.x += Math.sin(tf * 1.3 + b * 9) * 0.0008; });
  O.car.position.x = s.carX;
  const bfly = (s.env === 'day' || s.env === 'summer' || s.env === 'spring');
  O.butterflies.forEach(b => {
    b.visible = bfly; if (!bfly) return;
    const u = b.userData, a = tf * 0.7 + u.seed;
    b.position.set(u.c[0] + Math.sin(a) * 0.35, 0.55 + Math.sin(a * 2.3) * 0.12, u.c[1] + Math.cos(a * 0.8) * 0.3);
    b.rotation.y = a; const f = Math.sin(tf * 22 + u.seed) * 0.9; u.l.rotation.z = f; u.r.rotation.z = -f;
  });
  const fr = s.frost;
  for (const m of O.lawnMats) { m.color.copy(C_W).lerp(C_AUT, s.autumn).lerp(C_COOL, s.cool * 0.7); m.emissive.setRGB(0.45 * fr, 0.48 * fr, 0.53 * fr); }
  O.crown.material.color.set('#6fae62').lerp(new THREE.Color('#d9963f'), s.autumn).lerp(new THREE.Color('#9a8a78'), fr);
  O.crown2.material.color.set('#7cbf6c').lerp(new THREE.Color('#e0a545'), s.autumn).lerp(new THREE.Color('#a89a88'), fr);
  O.wallMat.emissive.setRGB(0.12 * fr, 0.13 * fr, 0.16 * fr);
  // light + grade
  const n = s.night, r = s.rain, su = s.summer, co = s.cool, wd = s.warmDay;
  O.sun.intensity = (0.42 - 0.3 * n - 0.18 * r - 0.08 * co + 0.08 * su + 0.08 * wd) * Math.PI;
  O.amb.intensity = (0.62 - 0.3 * n - 0.06 * r) * Math.PI; O.hemi.intensity = (0.14 - 0.08 * n) * Math.PI;
  O.sun.color.set(n ? '#9fb3ff' : su ? '#fff0d0' : '#fff6e8');
  E.post.uniforms.grade.value.set(lerp(1, 0.6, n) * lerp(1, 0.82, r) * lerp(1, 0.93, co), lerp(1, 0.66, n) * lerp(1, 0.86, r) * lerp(1, 0.96, co), lerp(1, 0.9, n) * lerp(1, 0.93, r));
  E.post.uniforms.gradeAdd.value.set(0.02 * n + fr * 0.03 + su * 0.035 + wd * 0.04, 0.03 * n + fr * 0.04 + su * 0.02 + wd * 0.02, 0.08 * n + fr * 0.07 - su * 0.03 + co * 0.03 - wd * 0.02);
  scene.background = n ? BG_NIGHT : r ? BG_RAIN : co ? BG_COOL : fr ? BG_WINTER : BG_DAY;
  camera.position.set(...s.cam.pos); camera.fov = s.cam.fov; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
}

// ---------- 2D overlay ----------
function project(v) { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H, p.z]; }
function outlined(g, text, x, y, size, fill, stroke, weight = 800) {
  g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
}
function strokeLine(g, pts, col, dash) {
  for (const [w, c] of [[16, '#1a1a21'], [8, col]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash && c !== '#1a1a21' ? dash : []); g.beginPath(); pts.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  g.setLineDash([]);
}
function measure(g, m) {
  const a = project(m.a), b = project(m.b);
  if (a[2] > 1 || b[2] > 1) return;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 10) return;
  const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
  g.save(); g.globalAlpha = Math.min(1, m.k * 1.3); g.lineCap = 'round';
  const e = 22;
  const bb = [a[0] + (b[0] - a[0]) * smooth(m.k), a[1] + (b[1] - a[1]) * smooth(m.k)];
  strokeLine(g, [[a[0], a[1]], bb], '#ffc531', m.dashed ? [18, 14] : null);
  strokeLine(g, [[a[0] - nx * e, a[1] - ny * e], [a[0] + nx * e, a[1] + ny * e]], '#ffc531');
  if (m.k > 0.95) strokeLine(g, [[b[0] - nx * e, b[1] - ny * e], [b[0] + nx * e, b[1] + ny * e]], '#ffc531');
  g.restore();
}
function ghostWall(g, k) {
  // dashed outline of the buried 20 cm of the front wall
  const z = ENC.z1 + 0.02, x0 = 0.15, x1 = 1.2;
  const pts = [[x0, 0, z], [x0, -0.2, z], [x1, -0.2, z], [x1, 0, z]].map(project);
  if (pts.some(p => p[2] > 1)) return;
  g.save(); g.globalAlpha = 0.85 * k;
  g.fillStyle = 'rgba(214,173,120,0.35)'; g.beginPath(); pts.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  strokeLine(g, pts.map(p => [p[0], p[1]]), '#ffc531', [16, 12]);
  g.restore();
}
function shimmer(g, k, tf) {
  // warm air above the cold frame
  g.save(); g.globalAlpha = k; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const x = FB.x - 0.3 + i * 0.3, pts = [];
    for (let j = 0; j <= 12; j++) { const y = 0.52 + j * 0.022; pts.push(project([x + Math.sin(j * 0.9 + tf * 6 + i) * 0.025, y, FB.z])); }
    if (pts.some(p => p[2] > 1)) continue;
    strokeLine(g, pts.map(p => [p[0], p[1]]), '#ffb347');
  }
  g.restore();
}
function vetBadge(g, k) {
  const x = 540, y = 610, r = 92 * easeOutBack(k);
  if (r <= 0) return;
  g.save(); g.globalAlpha = Math.min(1, k * 1.4);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1a1a21'; g.lineWidth = 14; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#3fb37f'; const a = r * 0.22, b = r * 0.62;
  g.fillRect(x - a, y - b, 2 * a, 2 * b); g.fillRect(x - b, y - a, 2 * b, 2 * a);
  g.restore();
}
function plusButton(g, x, y, k, t) {
  const r = 62 * easeOutBack(k) * (1 + 0.05 * Math.sin(t * 6));
  if (r <= 0) return;
  g.save(); g.fillStyle = '#fe2c55'; g.strokeStyle = '#1a1a21'; g.lineWidth = 12;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = r * 0.2;
  g.beginPath(); g.moveTo(x - r * 0.45, y); g.lineTo(x + r * 0.45, y); g.moveTo(x, y - r * 0.45); g.lineTo(x, y + r * 0.45); g.stroke(); g.restore();
}
export function drawOverlay(g, s) {
  if (s.ghost > 0) ghostWall(g, s.ghost);
  s.meas.forEach(m => measure(g, m));
  if (s.shimmer > 0) shimmer(g, s.shimmer, s.tf);
  if (s.vet > 0) vetBadge(g, s.vet);
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 56 * sc, 36 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['schuppige Bewohner', '#ffc531']].forEach(([txt, c], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 84 : 100) * k, c, '#1a1a21'));
    g.globalAlpha = 1;
    plusButton(g, OUT_W / 2, OUT_H * 0.11 + 3 * 112 + 30, clamp01((s.tf - toNew(END_T) - 0.28) / 0.45), s.tf);
  }
  if (s.sub) outlined(g, s.sub, OUT_W / 2, OUT_H * 0.7, 72, '#ffffff', '#1a1a21');
}

const out = document.createElement('canvas'); out.width = OUT_W; out.height = OUT_H;
const og = out.getContext('2d'); og.imageSmoothingEnabled = true; og.imageSmoothingQuality = 'high';
export function renderState(s, frame = 0, type = 'image/png', q) {
  apply(s); E.render(frame);
  og.drawImage(E.renderer.domElement, 0, 0, OUT_W, OUT_H);
  drawOverlay(og, s);
  return out.toDataURL(type, q);
}
const words = await (await fetch('words.json')).json();            // timeline is authored in these (raw) times
const words2 = await (await fetch('words_cut.json')).json();       // tight cut (cutvo2)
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
function view(t, pos, target, fov = 40) { const s = stateAt(t, baseState(), words); s.cam = { pos, target, fov }; s.labels = []; s.meas = []; s.sub = ''; s.endCard = 0; return renderState(s, 0, 'image/jpeg', 0.9); }
window.TD = { baseState, renderState, apply, O, E, frameAt, oldAt, view, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS, focusPos };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true;
