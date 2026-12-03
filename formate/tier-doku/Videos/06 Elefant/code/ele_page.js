import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseElephant, POOL, WALLOW, TRAMP, STALL, FENCE_PTS, XC, GARAGE } from './elefant.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, toNew, U, NETS } from './ele_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
camera.far = 500; camera.near = 0.2;
const O = buildWorld(scene);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const C = c => new THREE.Color(c);
const BG = { day: C('#bfe0f0'), hot: C('#a9d8f2'), winter: C('#d3dde6'), warm: C('#d3dde6') };
const SKIN_BURN = C('#d9a3a0'), SKIN_MUD = C('#6f5038'), SKIN_DRY = C('#b39a7e');
const WHITE = C('#ffffff'), SNOW = C('#f1f5fa');
const LAWN0 = O.lawnMats.map(m => m.color.clone());
const ROOF0 = O.roofMats.map(m => m.color.clone());
// Pool-Boden (Fliesen) erscheint mit der ersten Fliesenreihe
const floorTex = O.tileRows[0][0].material.map.clone(); floorTex.repeat.set(8, 5); floorTex.needsUpdate = true;
const poolFloor = new THREE.Mesh(new THREE.BoxGeometry(POOL.x1 - POOL.x0 - 0.1, 0.06, POOL.z1 - POOL.z0 - 0.1), new THREE.MeshLambertMaterial({ map: floorTex }));
poolFloor.position.set((POOL.x0 + POOL.x1) / 2, -POOL.D + 0.03, (POOL.z0 + POOL.z1) / 2); poolFloor.userData.lineGroup = 'tiles'; poolFloor.receiveShadow = true; scene.add(poolFloor);
const nPosts = O.fencePosts.length;

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], meas: [], rects: [], sub: '', time: 0 }; }

function tipWorld(e) { const v = new THREE.Vector3(); e.userData.tip.getWorldPosition(v); return v; }

export function apply(s) {
  const t = s.time, tf = s.tf;
  // ---------- Hecken & alte Zäune ----------
  // Hecken: Stück für Stück (2-m-Segmente) vom Haus nach hinten in den Boden
  O.hedges.forEach((segs, i) => segs.forEach((h, j) => { const k = s.hedgeSeg[i][j]; h.position.y = -2.0 * smooth(k); h.visible = k < 0.999; }));
  // Zäune: Bretter fallen wie Dominosteine, dann versinkt der Rest
  O.oldFences.forEach((f, i) => { const { boards, rails } = f.userData, n = boards.length;
    boards.forEach((b, j) => { const k = s.fenceBoard[i](j / (n - 1)); b.rotation.x = 1.5 * smooth(k); });
    rails.forEach((r, q) => { r.position.y = lerp(q ? 0.35 : 0.95, 0.06 + q * 0.06, smooth(s.fenceRail[i])); });
    const sink = s.fenceSink[i]; f.position.y = -0.6 * smooth(sink); f.visible = sink < 0.999; });
  // ---------- neuer Zaun: Pfosten laufen rundherum hoch ----------
  const pu = U(t, s.posts[0], s.posts[1]);
  O.fencePosts.forEach((p, i) => { const k = clamp01((pu * 1.15 - i / nPosts) / 0.15); p.visible = k > 0.001; p.scale.y = Math.max(0.001, easeOutBack(k)); });
  O.gapPosts.forEach(p => { p.visible = s.gapPosts > 0.001; p.scale.y = Math.max(0.001, easeOutBack(s.gapPosts)); });
  O.rails.forEach((r, i) => { const k = clamp01((s.rails * 1.25 - (i < 3 ? i * 0.1 : 0.3)) / 0.7); r.visible = k > 0.001; r.scale.z = Math.max(0.001, smooth(k)); });
  // ---------- Planschbecken ----------
  O.paddle.visible = s.paddle > 0.001;
  const sq = s.squash; O.paddle.scale.set(pop(s.paddle) * (1 + 0.35 * sq), Math.max(0.001, pop(s.paddle) * (1 - 0.75 * sq)), pop(s.paddle) * (1 + 0.35 * sq));
  O.paddleWater.visible = sq < 0.6;
  // ---------- Pool ----------
  O.poolPlug.position.y = -(POOL.D - 0.01) * s.plug; O.poolPlug.visible = s.tiles[0][0] < 0.999;
  O.poolPlugMat.color.copy(WHITE).lerp(C('#b9946a'), smooth(clamp01(s.plug * 1.5 - 0.2)));
  O.tileRows.forEach((row, r) => row.forEach((m, w) => { const k = s.tiles[r][w]; m.visible = k > 0.001; m.scale.y = Math.max(0.001, k); }));
  poolFloor.visible = s.tiles[0][0] > 0.001; poolFloor.scale.set(Math.max(0.001, s.tiles[0][0]), 1, Math.max(0.001, s.tiles[0][0]));
  O.coping.forEach(m => { m.visible = s.coping > 0.001; m.scale.y = Math.max(0.001, pop(s.coping)); m.position.y = (1 - smooth(s.coping)) * 0.6; });
  O.steps.forEach((m, k) => { m.visible = s.steps[k] > 0.001; m.scale.y = Math.max(0.001, s.steps[k]); });
  O.poolWater.visible = s.water > 0.001; O.poolWater.scale.y = Math.max(0.001, s.water);
  // ---------- Suhle, Sand ----------
  O.wallowPlug.position.y = -WALLOW.D * s.wPlug; O.wallowPlug.visible = s.mud < 0.999;
  O.wallowPlugMat.color.copy(WHITE).lerp(C('#a0805c'), s.wPlug);
  O.mud.visible = s.mud > 0.001; O.mud.scale.y = Math.max(0.001, s.mud * (WALLOW.D - 0.1));
  O.mudRim.visible = s.mud > 0.001; O.mudRim.scale.setScalar(Math.max(0.001, pop(s.mud)));
  O.sand.visible = s.sand > 0.001; O.sand.scale.set(Math.max(0.001, smooth(s.sand)), Math.max(0.001, easeOutBack(s.sand)), Math.max(0.001, smooth(s.sand)));
  // ---------- Scheuersäule ----------
  O.logs.forEach((l, i) => { const k = s.logs[i]; l.visible = k > 0.001; l.position.y = l.userData.home.y + (1 - smooth(k)) * 3.5; });
  O.logTower.rotation.z = s.scrub * Math.sin(tf * 4.6) * 0.025;
  // ---------- Blumen, Garage, Auto, Regale ----------
  O.flowers.forEach((f, i) => { f.visible = s.flowers[i] > 0.001; f.scale.setScalar(Math.max(0.001, s.flowers[i])); });
  O.gdoor.scale.y = 1 - 0.96 * s.gdoor; O.gdoor.position.y = s.gdoor * (GARAGE.H - 0.1) * 0.96;
  O.car.position.set(s.car.x, 0, s.car.z); O.car.rotation.y = s.car.rot;
  const nU = O.rackUp.length;
  O.rackUp.forEach((m, i) => { const k = s.rackUp[Math.floor(i / nU * 16)]; m.visible = k > 0.001; m.scale.y = Math.max(0.001, easeOutBack(k)); });
  O.rackBoards.forEach(({ m, li }) => { const k = s.boards[li]; m.visible = k > 0.001; m.position.z = 0.2 - (1 - smooth(k)) * 5.2; });
  O.bales.forEach(({ m, li, q }) => { const k = s.bales[li][q]; m.visible = k > 0.001; m.scale.setScalar(Math.max(0.001, pop(k))); });
  // ---------- Parcours ----------
  O.hayPile.visible = s.pile > 0.001 && t >= 70; O.hayPile.scale.setScalar(Math.max(0.001, s.pile));
  O.nets.forEach((n, k) => {
    const v = s.nets[k]; n.g.visible = v > 0.001; const L = 0.9 * smooth(v);
    const tug = k === 1 ? s.netTug : 0;
    n.rope.position.y = n.top; n.rope.scale.y = Math.max(0.001, L + tug * 0.25);
    n.bag.position.y = n.top - L - 0.6 - tug * 0.25; n.bag.rotation.z = Math.sin(tf * 5) * 0.12 * (1 - v) + tug * Math.sin(tf * 7) * 0.15;
  });
  O.basket.visible = s.basket > 0.001; O.basket.position.y = 2.46 + (1 - smooth(s.basket)) * 3; O.basket.scale.setScalar(Math.max(0.001, pop(s.basket)));
  O.branches.forEach((b, k) => { const v = s.branches[k]; b.visible = v > 0.001; b.position.y = b.userData.home.y + (1 - smooth(v)) * 3 - s.trampBounce * 0.12; b.rotation.z = (1 - v) * 1.2; });
  O.trampMat.position.y = TRAMP.h - 0.03 - s.trampBounce * 0.14;
  // ---------- Leitungen, Trog ----------
  O.pipes.forEach((segs, i) => { const n = segs.length; segs.forEach((g, q) => { const k = clamp01(s.pipes * n * 1.02 - q); g.visible = k > 0.001; g.scale.z = Math.max(0.001, k); }); });
  O.troughBase.visible = s.trough > 0.001; O.troughBase.scale.set(Math.max(0.001, s.trough), 1, Math.max(0.001, s.trough));
  const nb = O.troughBlocks.length;
  O.troughBlocks.forEach((b, i) => { const k = clamp01(s.troughBlocks * nb * 1.0 - i * 0.92); b.visible = k > 0.001; b.scale.setScalar(Math.max(0.001, pop(k))); });
  O.troughWater.visible = s.troughWater > 0.001; O.troughWater.scale.y = Math.max(0.001, s.troughWater);
  // ---------- Stall ----------
  O.barriers.forEach(b => { b.visible = s.barriers > 0.001; b.scale.setScalar(Math.max(0.001, pop(s.barriers))); });
  O.slab.visible = s.slab > 0.001; O.slab.scale.set(Math.max(0.001, smooth(s.slab)), 1, Math.max(0.001, smooth(clamp01(s.slab * 1.3))));
  const NA = O.arches.length;
  O.arches.forEach((a, ai) => { const ua = clamp01((s.arches - ai / NA * 0.55) / 0.45); a.sides.forEach(segs => { const n = segs.length; segs.forEach((g, q) => { const k = clamp01(ua * n - q); g.visible = k > 0.001; g.scale.y = Math.max(0.001, k); }); }); });
  O.endWalls.forEach(w => { w.visible = s.walls > 0.001; w.scale.y = Math.max(0.001, smooth(s.walls)); });
  const NB = O.roofBays.length;
  O.roofBays.forEach((m, b) => { const k = clamp01(s.roof * NB * 1.15 - b * 1.0); m.visible = k > 0.001; m.position.y = m.userData.home.y + (1 - smooth(k)) * 7; });
  O.heaters.forEach(h => h.visible = s.walls > 0.5);
  O.heatMat.emissive.setRGB(0.95 * s.heat, 0.38 * s.heat, 0.08 * s.heat);
  O.heatGlow.forEach(g => { g.material.opacity = 0.22 * s.heat * (0.9 + 0.1 * Math.sin(tf * 4)); g.visible = s.heat > 0.01; });
  // ---------- Elefanten ----------
  s.e.forEach((a, k) => {
    const el = O.eles[k];
    const p = { ...a, tf };
    if (k === 0) {
      if (a.scrub > 0) p.sway = Math.sin(tf * 4.6) * a.scrub * 0.9;
      if (a.eat > 0) { const ph = 0.5 + 0.5 * Math.sin(tf * 3.2); p.tA = lerp(0.45, 0.05, ph * a.eat); p.tC = lerp(0.04, -0.32, ph * a.eat); }
      if (a.spray > 0) { p.tA += Math.sin(tf * 2.2) * 0.12; p.tSide = Math.sin(tf * 1.3) * 0.25; }
    }
    poseElephant(el, p);
    if (k === 0) {
      const burn = s.sunburn, mud = s.muddy;
      el.userData.mat.color.copy(el.userData.base).lerp(SKIN_BURN, burn * 0.7).lerp(SKIN_MUD, mud * 0.75).lerp(SKIN_DRY, s.dry * mud * 0.8);
      el.userData.earMat.color.copy(el.userData.mat.color);
    }
  });
  // Tropfen: Spritzer (Planschbecken), Wasser-Fontäne (Pool), Schlamm (Suhle)
  O.drops.forEach(d => d.visible = false);
  const e0 = O.eles[0];
  if (s.splashT >= 0) {
    O.dropMat.color.set('#8fd3f0');
    const u = clamp01((toNew(s.splashT) - toNew(25.2)) / 0.75);
    O.drops.forEach((d, i) => { if (i >= 24 || u >= 1) return; const [a, b, c] = d.userData.seed, ang = a * Math.PI * 2, sp = 1.2 + b * 1.6;
      d.visible = true; d.position.set(O.paddle.position.x + Math.cos(ang) * sp * u * 1.3, 0.3 + (2.2 + c * 1.5) * u - 4.9 * u * u * 1.3, O.paddle.position.z + Math.sin(ang) * sp * u * 1.3); d.scale.setScalar(1.3 - u); });
  } else if (s.sprayT >= 0) {
    O.dropMat.color.set('#8fd3f0');
    const tp = tipWorld(e0), dir = new THREE.Vector3(Math.sin(e0.rotation.y), 0, Math.cos(e0.rotation.y));
    O.drops.forEach((d, i) => { const [a, b, c] = d.userData.seed, ph = (tf * 0.9 + a) % 1;
      d.visible = true; d.position.set(tp.x + dir.x * ph * (2.2 + b) + (c - 0.5) * 0.6 * ph, tp.y + 2.6 * ph - 4.2 * ph * ph, tp.z + dir.z * ph * (2.2 + b) + (b - 0.5) * 0.6 * ph); d.scale.setScalar(0.9 - 0.4 * ph); if (d.position.y < -0.25) d.visible = false; });
  } else if (s.mudBlowT >= 0) {
    O.dropMat.color.set('#6f5038');
    const tp = tipWorld(e0), back = new THREE.Vector3(); e0.userData.bodyG.localToWorld(back.set(0, 3.3, -0.4));
    O.drops.forEach((d, i) => { const [a, b, c] = d.userData.seed, ph = (tf * 1.6 + a) % 1;
      const tx = back.x + (b - 0.5) * 2.0, tz = back.z + (c - 0.5) * 2.4;
      d.visible = true; d.position.set(lerp(tp.x, tx, ph), lerp(tp.y, back.y, ph) + Math.sin(ph * Math.PI) * 1.2, lerp(tp.z, tz, ph)); d.scale.setScalar(1.2 - 0.5 * ph); });
  }
  // ---------- Umgebung ----------
  const w = s.winter, hot = s.hot;
  O.lawnMats.forEach((m, i) => { m.color.copy(LAWN0[i]).lerp(SNOW, w * 0.9); m.emissive.setRGB(0.18 * w, 0.2 * w, 0.24 * w); });
  O.roofMats.forEach((m, i) => m.color.copy(ROOF0[i]).lerp(SNOW, w * 0.75));
  O.trees.forEach(tr => tr.cm.color.set('#6fae62').lerp(C('#e7edf2'), w * 0.85));
  O.roadMat.color.set('#ffffff').lerp(C('#e4e9ee'), w * 0.4);
  O.mudMat.color.set('#7a563a').lerp(C('#dfe6ec'), w * 0.8);
  O.poolWaterMat.color.set('#59b8e6').lerp(C('#cfe6f2'), w * 0.8);
  const ct = s.cam.target;
  O.flakes.forEach(f => { f.visible = w > 0 && !s.inside; if (!f.visible) return; const [a, b, c] = f.userData.seed, R = Math.max(10, s.cam.dist * 0.8);
    f.position.set(ct[0] + (a - 0.5) * 2 * R + Math.sin(tf * 1.1 + c * 9) * 0.3, ((b * 30 - tf * 1.6) % 30 + 30) % 30 - 3, ct[2] + (c - 0.5) * 2 * R); f.scale.setScalar(R / 18); });
  // Licht + Grading
  const ins = s.inside;
  O.sun.intensity = (0.42 + 0.12 * hot - 0.06 * w) * Math.PI;
  O.amb.intensity = (0.62 - 0.02 * w) * Math.PI; O.hemi.intensity = 0.14 * Math.PI;
  O.sun.color.set(hot ? '#fff0d0' : w ? '#eef4ff' : '#fff6e8');
  const cd = s.cam.dist || 20, half = Math.min(60, Math.max(8, cd * 0.75));
  O.sun.position.set(ct[0] + 30, ct[1] + 60, ct[2] + 38); O.sun.target.position.set(ct[0], 0, ct[2]);
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 220 }); O.sun.shadow.camera.updateProjectionMatrix();
  const warmIn = ins * s.heat;
  E.post.uniforms.grade.value.set(lerp(1, 0.97, w) + 0.03 * hot, lerp(1, 0.99, w), lerp(1, 1.0, w) - 0.04 * hot - 0.04 * warmIn);
  E.post.uniforms.gradeAdd.value.set(0.035 * hot + 0.04 * warmIn + 0.01 * w, 0.015 * hot + 0.015 * warmIn + 0.02 * w, -0.03 * hot - 0.02 * warmIn + 0.045 * w);
  scene.background = BG[s.env];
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
function worldLine(g, pts3, col, k, dash) {
  const sub = []; for (let i = 0; i + 1 < pts3.length; i++) for (let q = 0; q < 12; q++) { const a = pts3[i], b = pts3[i + 1]; sub.push([lerp(a[0], b[0], q / 12), lerp(a[1], b[1], q / 12), lerp(a[2], b[2], q / 12)]); }
  sub.push(pts3[pts3.length - 1]);
  const pr = sub.map(project); if (pr.some(p => p[2] > 1)) return;
  const n = Math.max(2, Math.round(pr.length * smooth(k)));
  g.save(); g.globalAlpha = Math.min(1, k * 1.4); g.lineCap = 'round'; g.lineJoin = 'round';
  strokeLine(g, pr.slice(0, n).map(p => [p[0], p[1]]), col, dash); g.restore();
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
function shimmer(g, k, tf) {
  const e = O.eles[0], c = new THREE.Vector3(); e.userData.bodyG.localToWorld(c.set(0, 3.6, -0.2));
  g.save(); g.globalAlpha = k; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const pts = [];
    for (let j = 0; j <= 12; j++) { const y = c.y + j * 0.12; pts.push(project([c.x + (i - 1) * 0.9 + Math.sin(j * 0.9 + tf * 6 + i) * 0.12, y, c.z])); }
    if (pts.some(p => p[2] > 1)) continue; strokeLine(g, pts.map(p => [p[0], p[1]]), '#ff8a3c'); }
  g.restore();
}
function plusButton(g, x, y, k, t) {
  const r = 62 * easeOutBack(k) * (1 + 0.05 * Math.sin(t * 6)); if (r <= 0) return;
  g.save(); g.fillStyle = '#fe2c55'; g.strokeStyle = '#1a1a21'; g.lineWidth = 12;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = r * 0.2;
  g.beginPath(); g.moveTo(x - r * 0.45, y); g.lineTo(x + r * 0.45, y); g.moveTo(x, y - r * 0.45); g.lineTo(x, y + r * 0.45); g.stroke(); g.restore();
}
const ROUTE = [[NETS[0][0], 0.15, NETS[0][1] - 2.5], [-27.6, 0.15, 25.5], [-17, 0.15, 21], [NETS[1][0], 0.15, NETS[1][1] - 2.5], [0, 0.15, 21], [TRAMP.x - 2.5, 0.15, TRAMP.z - 1], [NETS[2][0] - 1, 0.15, NETS[2][1] - 2.5], [NETS[3][0] - 2.5, 0.15, NETS[3][1]]];
export function drawOverlay(g, s) {
  s.rects.forEach(r => worldLine(g, [[r.x0, 0.15, r.z0], [r.x1, 0.15, r.z0], [r.x1, 0.15, r.z1], [r.x0, 0.15, r.z1], [r.x0, 0.15, r.z0]], r.col, r.k, [26, 16]));
  if (s.route > 0) worldLine(g, ROUTE, '#ffc531', s.route, [26, 16]);
  s.meas.forEach(m => measure(g, m));
  if (s.shimmer > 0) shimmer(g, s.shimmer, s.tf);
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 60 * sc, 38 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['riesige Bewohner', '#ffc531']].forEach(([txt, c], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 88 : 100) * k, c, '#1a1a21'));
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
function view(t, pos, target, fov = 44) { const s = stateAt(t, baseState(), words); s.cam = { pos, target, fov, dist: 20 }; s.labels = []; s.meas = []; s.rects = []; s.sub = ''; s.endCard = 0; return renderState(s, 0, 'image/jpeg', 0.9); }
window.TD = { baseState, renderState, apply, O, E, frameAt, oldAt, view, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS, focusPos };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true;
