import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, posePenguin, POOL, SHAFT, COOL, GARAGE, STAIR, CHUTE, PILE, CANNON, FAN, ROOF, IGLU } from './pinguin.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, toNew, U, SNOW_T } from './pin_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
camera.far = 500; camera.near = 0.08;
const O = buildWorld(scene);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const C = c => new THREE.Color(c);
const SNOW = C('#f3f7fb'), ICE = C('#bfe6f5');
const LAWN0 = O.lawnMats.map(m => m.color.clone());
const HEDGE0 = O.hedgeMat.color.clone(), ROOF0 = O.ourRoof.color.clone();
const ROAD0 = O.roadMat.color.clone();
const SKY = { hot: C('#a9d8f2'), day: C('#bfe0f0') };

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], meas: [], sub: '', time: 0 }; }
const vis = (m, k) => { m.visible = k > 0.001; return m.visible; };

export function apply(s) {
  const t = s.time, tf = s.tf;
  // ---------- Ventilator ----------
  if (vis(O.fan, s.fan)) O.fan.scale.setScalar(pop(s.fan));
  O.fanBlades.rotation.z = s.fanSpin ? tf * 18 : 0;
  // ---------- Kühlhaus ----------
  if (vis(O.coolSlab, s.cSlab)) O.coolSlab.scale.set(Math.max(0.001, s.cSlab), 1, Math.max(0.001, smooth(clamp01(s.cSlab * 1.3))));
  const np = O.coolPosts.length;
  O.coolPosts.forEach((p, i) => { const k = clamp01((s.cPosts * 1.15 - i / np) / 0.15); if (vis(p, k)) p.scale.y = Math.max(0.001, easeOutBack(k)); });
  O.coolBeams.forEach((b, i) => { const k = clamp01(s.cBeams * 1.3 - i * 0.1); if (vis(b, k)) b.position.y = 2.79 + (1 - smooth(k)) * 2.5; });
  const nP = O.coolPanels.length;
  O.coolPanels.forEach((m, i) => { const k = clamp01((s.cPanels * 1.2 - i / nP) / 0.2); if (vis(m, k)) { m.scale.y = Math.max(0.001, smooth(k)); } });
  O.strips.forEach(m => vis(m, s.cPanels > 0.98 ? 1 : 0));
  vis(O.coolInner, s.cSlab);
  if (vis(O.coolRoof, s.cRoof)) O.coolRoof.position.y = COOL.H + 0.15 + (1 - smooth(s.cRoof)) * 6;
  O.aggs.forEach((a, k) => { if (vis(a, s.cAggs[k])) a.scale.setScalar(pop(s.cAggs[k])); });
  O.aggFans.forEach((f, k) => f.rotation.y = s.aggSpin ? tf * 14 + k : 0);
  // ---------- Schneekanone ----------
  if (vis(O.cBase, s.cnBase)) O.cBase.scale.setScalar(pop(s.cnBase));
  if (vis(O.cMast, s.cnMast)) O.cMast.scale.y = Math.max(0.001, smooth(s.cnMast));
  if (vis(O.cHead, s.cnHead)) O.cHead.scale.setScalar(pop(s.cnHead));
  O.cHead.rotation.y = s.cnYaw;
  O.sleds.forEach((m, k) => { if (vis(m, s.sleds[k])) m.scale.setScalar(pop(s.sleds[k])); });
  O.sleds[0].position.z = 17 + 1.2 * smooth(s.sledRun) * Math.cos(0.5); O.sleds[0].position.x = -15.5 + 1.2 * smooth(s.sledRun) * Math.sin(0.5);
  // ---------- Pool / Schacht ----------
  O.poolWater.visible = s.drain < 0.999; O.poolWater.scale.y = Math.max(0.001, 1 - s.drain);
  O.lid.visible = s.lid < 0.999; O.lid.position.y = -POOL.D - 0.02 - smooth(s.lid) * 6; O.lid.rotation.x = s.lid * 0.8;
  O.rings.forEach((r, k) => { const v = s.rings[k]; if (vis(r, v)) r.position.y = lerp(1.5, r.userData.home, smooth(v)); });
  if (vis(O.iceWater, s.iceWater)) O.iceWater.scale.y = Math.max(0.001, s.iceWater);
  O.floes.forEach((f, k) => { if (vis(f, s.floes[k])) { f.scale.setScalar(pop(s.floes[k])); f.position.y = -0.27 + Math.sin(tf * 1.7 + k) * 0.02; f.rotation.y = tf * 0.05 * (k % 2 ? 1 : -1); } });
  // ---------- Garage, Auto, Truhen ----------
  O.gdoor.scale.y = 1 - 0.96 * s.gdoor; O.gdoor.position.y = s.gdoor * (GARAGE.H - 0.1) * 0.96;
  O.car.position.set(s.car.x, 0, s.car.z); O.car.rotation.y = s.car.rot; O.car.visible = s.car.x < 70;
  O.freezers.forEach(m => { const k = s.frz[m.userData.idx]; if (vis(m, k)) m.position.y = m.userData.home.y + (1 - smooth(k)) * 2.2 * (1 - 0.4 * (m.userData.home.y / 1.7)); });
  // ---------- Treppe, Dach, Rutsche, Haufen ----------
  O.steps.forEach((m, k) => { const v = s.steps[k]; if (vis(m, v)) m.position.y = (1 - smooth(v)) * 4; });
  O.ourRoof.color.copy(ROOF0).lerp(ICE, s.roofIce * 0.85);
  O.icicles.forEach((m, k) => { if (vis(m, s.icicles[k])) m.scale.set(1, Math.max(0.001, pop(s.icicles[k])), 1); });
  O.chuteSegs.forEach((g, q) => { const k = clamp01(s.chute * O.chuteSegs.length * 1.02 - q); if (vis(g, k)) g.scale.z = Math.max(0.001, k); });
  O.chutePosts.forEach(p => { if (vis(p, s.chuteP)) p.scale.y = Math.max(0.001, smooth(s.chuteP)); });
  if (vis(O.chuteTop, s.chuteP)) O.chuteTop.scale.setScalar(pop(s.chuteP));
  if (vis(O.pile, s.pile)) O.pile.scale.set(Math.max(0.001, pop(s.pile)), Math.max(0.001, 0.55 * pop(s.pile)), Math.max(0.001, pop(s.pile)));
  // ---------- Bus ----------
  O.bus.position.set(s.bus.x, 0, s.bus.z); O.bus.visible = s.bus.x > -85 && s.bus.x < 78;
  // ---------- Eishalle ----------
  O.barriers.forEach(b => { if (vis(b, s.barriers)) b.scale.setScalar(pop(s.barriers)); });
  const NA = O.arches.length;
  O.arches.forEach((a, ai) => { const ua = clamp01((s.arches - ai / NA * 0.55) / 0.45); a.sides.forEach(segs => { const n = segs.length; segs.forEach((g, q) => { const k = clamp01(ua * n - q); if (vis(g, k)) g.scale.y = Math.max(0.001, k); }); }); });
  O.endWalls.forEach(w => { if (vis(w, s.walls)) w.scale.y = Math.max(0.001, smooth(s.walls)); });
  const NB = O.roofBays.length;
  O.roofBays.forEach((m, b) => { const k = clamp01(s.roof * NB * 1.15 - b * 1.0); if (vis(m, k)) m.position.y = m.userData.home.y + (1 - smooth(k)) * 7; });
  if (vis(O.ice, s.ice)) O.ice.scale.set(Math.max(0.001, smooth(s.ice)), Math.max(0.001, smooth(clamp01(s.ice * 1.4))), 1);
  // ---------- Riesen-Iglu ----------
  { const f = O.oldFences[3], { boards, rails } = f.userData, n = boards.length;
    boards.forEach((b, j) => { b.rotation.x = 1.5 * s.fenceBoard(j / (n - 1)); });
    rails.forEach((r, q) => { r.position.y = lerp(q ? 0.35 : 0.95, 0.06 + q * 0.06, smooth(s.fenceBoard(1))); });
    f.position.y = -0.6 * smooth(s.fenceSink); f.visible = s.fenceSink < 0.999; }
  O.igluRings.forEach((blocks, r) => { const ru = s.igluRing(r);
    blocks.forEach(m => { const k = clamp01((ru * 1.15 - m.userData.u) / 0.15); if (vis(m, k)) m.position.y = m.userData.home + (1 - smooth(k)) * 2.5; }); });
  vis(O.igluFloor, s.igluRing(0)); if (vis(O.tunnel, s.tunnel)) O.tunnel.scale.set(1, Math.max(0.001, pop(s.tunnel)), 1);
  if (vis(O.craneMast, s.crane)) O.craneMast.scale.y = Math.max(0.001, smooth(s.crane));
  if (vis(O.craneJib, s.jib)) O.craneJib.scale.set(1, 1, Math.max(0.001, smooth(s.jib)));
  const capY = lerp(10.2, O.cap.userData.home, smooth(s.capDrop));
  vis(O.cap, s.cable || s.capDrop > 0.999 ? 1 : 0); O.cap.position.y = capY;
  O.craneCable.visible = !!s.cable; O.craneCable.position.y = 10.85; O.craneCable.scale.y = Math.max(0.01, 10.85 - capY - 0.25);
  // ---------- Pinguine ----------
  const pp = s.p;
  posePenguin(O.pen, { ...pp, tf });
  O.fish.visible = (pp.fish || 0) > 0.5;
  if (O.fish.visible) { const h = new THREE.Vector3(); O.pen.userData.head.localToWorld(h.set(0.06, -0.11, 0.26)); O.fish.scale.setScalar(0.75); O.fish.position.copy(h); O.fish.rotation.set(0.35, O.pen.rotation.y + 0.75, 0.2 + Math.sin(tf * 8) * 0.25); }
  O.colony.forEach((m, k) => { const c = s.col[k]; m.visible = c.visible; if (!c.visible) return; m.position.set(c.x, 0, c.z); m.rotation.set(0, c.rot, c.rock); });
  // ---------- Tropfen: Schweiß / Schneekanone / Puff ----------
  O.drops.forEach(d => d.visible = false);
  if (s.sweat > 0 && t < 18.34) {
    O.dropMat.color.set('#8fd3f0');
    const h = new THREE.Vector3(); O.pen.userData.head.getWorldPosition(h);
    O.drops.forEach((d, i) => { if (i >= 6) return; const [a, b, c] = d.userData.seed, ph = (tf * 0.7 + a) % 1, sd = i % 2 ? 1 : -1;
      d.visible = true; d.position.set(h.x + sd * (0.2 + 0.12 * ph), h.y + 0.12 - ph * 0.7, h.z + 0.05 + (b - 0.5) * 0.1); d.scale.set(0.28, 0.42, 0.28); });
  } else if (s.cnSpray && t < 38.08) {
    O.dropMat.color.set('#ffffff');
    const m = new THREE.Vector3(), dir = new THREE.Vector3();
    O.cBarrel.localToWorld(m.set(0, 0, 0.75)); O.cBarrel.localToWorld(dir.set(0, 0, 1.75)); dir.sub(m).normalize();
    const reach = t < 28.9 ? 6 : 9;
    O.drops.forEach((d, i) => { const [a, b, c] = d.userData.seed, ph = (tf * 0.8 + a) % 1;
      d.visible = true; d.position.set(m.x + dir.x * ph * reach + (b - 0.5) * 1.6 * ph, m.y + dir.y * ph * reach + 1.6 * ph - 3.2 * ph * ph, m.z + dir.z * ph * reach + (c - 0.5) * 1.6 * ph); d.scale.setScalar(1.3 + ph); if (d.position.y < 0.05) d.visible = false; });
  } else if (s.puffT >= 0) {
    O.dropMat.color.set('#ffffff');
    const u = clamp01((toNew(s.puffT) - toNew(77.75)) / 0.6);
    O.drops.forEach((d, i) => { if (i >= 24 || u >= 1) return; const [a, b, c] = d.userData.seed, ang = a * Math.PI * 2, sp = 0.6 + b;
      d.visible = true; d.position.set(PILE.x + Math.cos(ang) * sp * u * 1.6, 0.6 + (1.4 + c) * u - 3.5 * u * u, PILE.z + Math.sin(ang) * sp * u * 1.6); d.scale.setScalar(1.6 * (1 - u)); });
  }
  // ---------- Umgebung: Schnee je Garten, Flocken ----------
  O.snowMats.forEach((m, i) => { m.opacity = 0.94 * s.snow[i]; m.visible = s.snow[i] > 0.001; });
  const sAvg = s.snow.reduce((a, b) => a + b, 0) / 6;
  O.hedgeMat.color.copy(HEDGE0).lerp(SNOW, sAvg * 0.75);
  O.trees.forEach((tr, k) => tr.cm.color.set('#6fae62').lerp(SNOW, (k < 4 ? sAvg : 0) * 0.6));
  O.roadMat.color.copy(ROAD0);
  const ct = s.cam.target;
  const flakesOn = s.cnSpray && !s.inside && sAvg > 0.05;
  O.flakes.forEach(f => { f.visible = flakesOn; if (!f.visible) return; const [a, b, c] = f.userData.seed, Rr = Math.max(8, Math.min(30, s.cam.dist * 0.8));
    const x = ct[0] + (a - 0.5) * 2 * Rr, z = ct[2] + (c - 0.5) * 2 * Rr;
    if (z < 6.4 || x < -33 || x > 33 || z > 36) { f.visible = false; return; }
    f.position.set(x + Math.sin(tf * 1.1 + c * 9) * 0.3, ((b * 20 - tf * 1.4) % 20 + 20) % 20 - 1, z); f.scale.setScalar(Rr / 16); });
  // Licht + Grading
  const hot = s.hot, ins = s.inside;
  O.sun.intensity = (0.42 + 0.12 * hot) * Math.PI;
  O.amb.intensity = (0.62 + 0.04 * ins) * Math.PI; O.hemi.intensity = 0.14 * Math.PI;
  O.sun.color.set(hot ? '#fff0d0' : '#fff6e8');
  const cd = s.cam.dist || 20, half = Math.min(60, Math.max(6, cd * 0.75));
  O.sun.position.set(ct[0] + 30, ct[1] + 60, ct[2] + 38); O.sun.target.position.set(ct[0], 0, ct[2]);
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 220 }); O.sun.shadow.camera.updateProjectionMatrix();
  const cool = ins * (1 - s.warm);
  E.post.uniforms.grade.value.set(1 + 0.03 * hot - 0.03 * cool, 1, 1 - 0.04 * hot + 0.03 * cool);
  E.post.uniforms.gradeAdd.value.set(0.035 * hot + 0.035 * s.warm, 0.015 * hot + 0.01 * s.warm, -0.03 * hot + 0.02 * cool - 0.02 * s.warm);
  scene.background = hot ? SKY.hot : SKY.day;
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
  const a = project(m.a), b = project(m.b); if (a[2] > 1 || b[2] > 1) return;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 10) return;
  const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, e = 22;
  g.save(); g.globalAlpha = Math.min(1, m.k * 1.3); g.lineCap = 'round';
  const bb = [a[0] + (b[0] - a[0]) * smooth(m.k), a[1] + (b[1] - a[1]) * smooth(m.k)];
  strokeLine(g, [[a[0], a[1]], bb], '#ffc531');
  strokeLine(g, [[a[0] - nx * e, a[1] - ny * e], [a[0] + nx * e, a[1] + ny * e]], '#ffc531');
  if (m.k > 0.95) strokeLine(g, [[b[0] - nx * e, b[1] - ny * e], [b[0] + nx * e, b[1] + ny * e]], '#ffc531');
  g.restore();
}
// Wellenlinien (Hitze, warme Luft, Fischgeruch) über Weltpunkten
function waves(g, bases, col, k, tf, h = 1.4, amp = 0.12) {
  g.save(); g.globalAlpha = k; g.lineCap = 'round';
  bases.forEach(([x, y, z], i) => { const pts = [];
    for (let j = 0; j <= 12; j++) pts.push(project([x + Math.sin(j * 0.9 + tf * 6 + i) * amp, y + j * h / 12, z]));
    if (pts.some(p => p[2] > 1)) return; strokeLine(g, pts.map(p => [p[0], p[1]]), col); });
  g.restore();
}
function plusButton(g, x, y, k, t) {
  const r = 62 * easeOutBack(k) * (1 + 0.05 * Math.sin(t * 6)); if (r <= 0) return;
  g.save(); g.fillStyle = '#fe2c55'; g.strokeStyle = '#1a1a21'; g.lineWidth = 12;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = r * 0.2;
  g.beginPath(); g.moveTo(x - r * 0.45, y); g.lineTo(x + r * 0.45, y); g.moveTo(x, y - r * 0.45); g.lineTo(x, y + r * 0.45); g.stroke(); g.restore();
}
export function drawOverlay(g, s) {
  const tf = s.tf, p = s.p;
  if (s.hot && s.time < 7.8 && s.cam.dist > 8) { const k = s.time < 0.3 ? s.time / 0.3 : 1; waves(g, [[p.x - 0.2, 1.22, p.z], [p.x + 0.2, 1.22, p.z]], '#ff8a3c', 0.9 * k, tf, 0.35, 0.035); }
  if (s.fanHeat > 0) waves(g, [0, 1].map(i => [FAN.x - 0.45 - i * 0.3, 0.8, FAN.z + 0.05 * i]), '#ff8a3c', s.fanHeat, tf, 0.35, 0.04);
  if (s.stink > 0) waves(g, [[-1.5, 0.6, -4.2], [-3.5, 0.3, -9], [0.5, 0.3, -10.5], [-7, 0.3, -11.5], [4, 0.3, -9.2], [-10, 0.3, -9.5], [7, 0.3, -12]], '#9bd36a', s.stink, tf, 1.6, 0.18);
  if (s.warm > 0) waves(g, [[IGLU.x - 1, 1.2, IGLU.z], [IGLU.x, 1.25, IGLU.z + 0.6], [IGLU.x + 1, 1.2, IGLU.z - 0.3], [IGLU.x - 0.2, 1.3, IGLU.z - 0.8]], '#ff8a3c', s.warm, tf, 1.2, 0.1);
  if (s.circle > 0) { const pts = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2; pts.push(project([IGLU.x + Math.cos(a) * IGLU.R, 0.15, IGLU.z + Math.sin(a) * IGLU.R])); }
    if (!pts.some(q => q[2] > 1)) { const n = Math.max(2, Math.round(pts.length * smooth(s.circle * 1.4))); g.save(); g.globalAlpha = Math.min(1, s.circle * 1.5); g.lineCap = 'round'; strokeLine(g, pts.slice(0, n).map(q => [q[0], q[1]]), '#ffc531', [26, 16]); g.restore(); } }
  s.meas.forEach(m => measure(g, m));
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 60 * sc, 38 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['gefiederte Bewohner', '#ffc531']].forEach(([txt, c], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 80 : 100) * k, c, '#1a1a21'));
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
function view(t, pos, target, fov = 44) { const s = stateAt(t, baseState(), words); s.cam = { pos, target, fov, dist: 20 }; s.labels = []; s.meas = []; s.sub = ''; s.endCard = 0; return renderState(s, 0, 'image/jpeg', 0.9); }
window.TD = { baseState, renderState, apply, O, E, frameAt, oldAt, view, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS, focusPos };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true;
