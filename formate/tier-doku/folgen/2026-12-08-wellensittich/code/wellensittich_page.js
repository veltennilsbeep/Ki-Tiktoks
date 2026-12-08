import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseBudgie, V, WIN } from './wellensittich.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, toNew } from './wellensittich_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
camera.far = 300; camera.near = 0.02;
const O = buildWorld(scene);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LDIR = new THREE.Vector3(30, 60, 38).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
// UV-Strahlen draußen: enden an der Scheibe
const uvBeams = new THREE.Group(); scene.add(uvBeams);
{ const m = new THREE.MeshBasicMaterial({ color: '#b48cff', transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  const m2 = new THREE.MeshBasicMaterial({ color: '#fff1a8', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const beam = (x, mm, dz) => { const A = new THREE.Vector3(x + 1.6, 4.6, -6.2), B = new THREE.Vector3(x, 1.5, -3.1 + dz), L = A.distanceTo(B);
    const g = new THREE.CylinderGeometry(0.07, 0.11, L, 12, 1, true); g.rotateX(Math.PI / 2); g.translate(0, 0, L / 2);
    const mesh = new THREE.Mesh(g, mm); mesh.position.copy(A); mesh.lookAt(B); mesh.userData.noPass = true; mesh.userData.lineGroup = 'uv'; uvBeams.add(mesh); };
  beam(-1.6, m, 0); beam(-1.0, m, 0); beam(-1.3, m2, 0);
  // Sperre an der Scheibe (Kreuz)
  const xm = new THREE.MeshBasicMaterial({ color: '#ff4b4b' });
  for (const r of [0.7, -0.7]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.01), xm); b.position.set(-1.3, 1.55, -3.17); b.rotation.z = r; b.userData.lineGroup = 'uvx'; uvBeams.add(b); } }

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], meas: [], sub: '', time: 0 }; }
const vis = (m, k) => { m.visible = k > 0.03; return m.visible; };
const FLOCKC = [-0.5, 3.6, -10.5];
O.tubeOn = new THREE.MeshBasicMaterial({ color: '#f6f0ff' });

export function apply(s) {
  const t = s.time, tf = s.tf;
  // Transportbox
  O.box.visible = !!s.box; O.box.rotation.z = s.boxWobble || 0;
  O.boxFlaps.forEach((f, k) => { f.rotation.x = smooth(clamp01(s.boxFlaps * 1.2 - k * 0.15)) * 2.2; f.position.y = 0.0015 * k; });
  // Voliere
  O.vLegs.forEach((m, k) => { if (vis(m, s.vLegs[k])) m.scale.set(1, pop(s.vLegs[k]), 1); });
  if (vis(O.vTray, s.vTray)) O.vTray.scale.set(pop(s.vTray), 1, pop(s.vTray));
  O.vPosts.forEach((m, k) => { if (vis(m, s.vPosts[k])) m.scale.set(1, Math.max(0.001, smooth(s.vPosts[k])), 1); });
  O.vWalls.forEach((m, k) => { if (vis(m, s.vWalls[k])) m.scale.set(1, Math.max(0.001, smooth(s.vWalls[k])), 1); });
  if (vis(O.vRoof, s.vRoof)) O.vRoof.position.y = V.y1 + 0.004 + (1 - smooth(s.vRoof)) * 0.5;
  O.vPerches.forEach(m => { if (vis(m, s.vPerch)) m.scale.set(1, Math.max(0.001, s.vPerch), 1); });
  if (vis(O.vNapf, s.vNapf)) O.vNapf.scale.setScalar(pop(s.vNapf));
  O.vBranches.forEach((g, k) => { if (vis(g, s.vBr[k])) g.scale.set(1, 1, Math.max(0.001, s.vBr[k])); });
  // Flugzimmer
  O.stickers.forEach((m, k) => { if (vis(m, s.stickers[k])) m.scale.setScalar(pop(s.stickers[k])); });
  const nd = O.duct.length - 2;
  O.duct.forEach((m, k) => { if (k < nd) { const kk = clamp01(s.duct * nd * 1.02 - k); if (vis(m, kk)) m.scale.set(1, 1, Math.max(0.001, smooth(kk))); } else if (vis(m, s.duct2)) m.scale.set(1, Math.max(0.001, smooth(s.duct2)), 1); });
  if (vis(O.landBoard, s.landBoard)) O.landBoard.scale.set(pop(s.landBoard), 1, pop(s.landBoard));
  O.landPosts.forEach(m => { if (vis(m, s.landPosts)) m.scale.set(1, Math.max(0.001, smooth(s.landPosts)), 1); });
  if (vis(O.landPerch, s.landPerch)) O.landPerch.scale.set(1, pop(s.landPerch), 1);
  if (vis(O.landRail, s.landRail)) O.landRail.scale.set(pop(s.landRail), 1, 1);
  if (vis(O.landCup, s.landCup)) O.landCup.scale.setScalar(pop(s.landCup));
  // Kletterbaum
  if (vis(O.ktBase, s.ktBase)) O.ktBase.scale.set(pop(s.ktBase), 1, pop(s.ktBase));
  if (vis(O.ktTrunk, s.ktTrunk)) O.ktTrunk.scale.set(1, Math.max(0.001, smooth(s.ktTrunk)), 1);
  O.ktBranches.forEach((g, k) => { if (vis(g, s.ktBr[k])) g.scale.set(1, Math.max(0.001, smooth(s.ktBr[k])), 1); });
  const ntw = O.ktTwigs.length; O.ktTwigs.forEach((g, k) => { const kk = clamp01(s.ktTw * ntw * 1.03 - k); if (vis(g, kk)) g.scale.setScalar(pop(kk)); });
  // Futterstation
  if (vis(O.millet, s.millet)) O.millet.position.y = V.y1 + (1 - smooth(s.millet)) * 0.45;
  O.millet.rotation.z = Math.sin(tf * 2.2) * 0.04 * (t > 67 && t < 69 ? 2 : 1);
  O.grass.forEach((g, k) => { if (vis(g, s.grass[k])) g.scale.setScalar(pop(s.grass[k])); });
  O.papers.forEach((g, k) => { if (vis(g, s.papers[k])) g.scale.setScalar(pop(s.papers[k])); });
  // Badestelle
  if (vis(O.bath, s.bath)) O.bath.scale.setScalar(pop(s.bath));
  O.water.visible = s.water > 0.01; { const w = s.water, r = 0.1029 + 0.016 * w - 0.003; O.water.position.y = 0.006 + 0.027 * w; O.water.scale.set(r, 1, r); }
  O.stream.visible = !!s.stream; O.stream.scale.set(1 + Math.sin(tf * 30) * 0.15, 1, 1 + Math.cos(tf * 27) * 0.15); O.jug.visible = !!s.stream;
  O.leaves.forEach((m, k) => { m.userData.y ??= m.position.y; if (vis(m, s.leaves[k])) m.position.y = m.userData.y + (1 - smooth(s.leaves[k])) * 0.35; });
  // UV + Lampe
  uvBeams.visible = !!s.uv;
  O.lampArms.forEach(m => { if (vis(m, s.lampArms)) m.scale.set(1, 1, Math.max(0.001, smooth(s.lampArms))); });
  if (vis(O.lampHousing, s.lampH)) O.lampHousing.scale.setScalar(pop(s.lampH));
  if (vis(O.tube, s.tube)) O.tube.scale.set(1, Math.max(0.001, smooth(s.tube)), 1);
  O.tube.material = s.light > 0.3 ? O.tubeOn : O.tubeMat; O.tubeOn.color.set('#f6f0ff');
  O.glow.material.opacity = 0.18 * s.light; O.glow.visible = s.light > 0.01;
  O.vLight.intensity = 0.45 * s.light;
  // Schwarm
  O.flock.visible = !!s.flock;
  if (s.flock) O.flockBirds.forEach((b, i) => { const r = 1.3 + (i % 5) * 0.3, w = 0.9, a = tf * w + (i % 9) * 0.21 + Math.floor(i / 9) * 0.12;
    b.position.set(FLOCKC[0] + r * Math.cos(a), FLOCKC[1] + ((i % 7) - 3) * 0.16 + 0.2 * Math.sin(2 * a + i), FLOCKC[2] + r * Math.sin(a));
    b.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0); b.scale.setScalar(1.8);
    b.userData.wings.forEach((wg, k) => wg.rotation.z = (k ? 1 : -1) * Math.sin(tf * 28 + i) * 0.7); });
  { const c = s.cam.pos, tg = s.cam.target; const front = c[2] > V.z1 + 0.05 && c[0] > V.x0 - 0.6 && c[0] < V.x1 + 0.6 && (s.cam.dist || 3) < 1.0 && tg[2] < V.z1 && tg[0] > V.x0 && tg[0] < V.x1;
    if (front) { O.vWalls[0].visible = false; O.grass.forEach((g, k) => { if (k < 2) g.visible = false; }); } }
  // Vögel
  poseBudgie(O.birdA, s.A); poseBudgie(O.birdB, s.B);
  // Licht (Tag)
  O.sun.intensity = 0.42 * Math.PI; O.sun.color.set('#fff6e8');
  O.amb.intensity = 0.62 * Math.PI; O.hemi.intensity = 0.14 * Math.PI;
  O.lamp.intensity = 0;
  const ct = s.cam.target;
  const half = [0.6, 1, 1.6, 3, 4.5, 6, 9, 13, 20, 30].find(h => h >= (s.cam.dist || 3) * 1.1) || 30;
  { const texel = 2 * half / 2048, d = LDIR, a = LU, b = LV;
    const pu = Math.round((ct[0] * a.x + ct[1] * a.y + ct[2] * a.z) / texel) * texel, pv = Math.round((ct[0] * b.x + ct[1] * b.y + ct[2] * b.z) / texel) * texel;
    const pd = ct[0] * d.x + ct[1] * d.y + ct[2] * d.z;
    const c = new THREE.Vector3().addScaledVector(a, pu).addScaledVector(b, pv).addScaledVector(d, pd);
    O.sun.position.copy(c).addScaledVector(d, 77); O.sun.target.position.copy(c); }
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 40, far: 120 }); O.sun.shadow.camera.updateProjectionMatrix();
  const warm = 0.03 * s.light * (s.cam.dist < 3.5 ? 1 : 0.5);
  E.post.uniforms.grade.value.set(1, 1, 1);
  E.post.uniforms.gradeAdd.value.set(0.01 + warm, 0.005 + warm * 0.6, -0.005);
  scene.background = new THREE.Color('#bfe0f0');
  { const p = s.cam.pos, inside = p[0] > -3.5 && p[0] < 3.5 && p[2] > -3.0 && p[2] < 3.0 && p[1] < 2.55;
    O.fullWalls.visible = inside; O.lowWalls.visible = !inside; O.hallCeil.visible = p[1] < 2.6 && !inside; }
  camera.position.set(...s.cam.pos); camera.fov = s.cam.fov; camera.near = s.cam.dist < 1.5 ? 0.02 : 0.08; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
}

// ---------- 2D overlay ----------
function project(v) { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H, p.z]; }
function outlined(g, text, x, y, size, fill, stroke, weight = 800) {
  g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
}
function strokeLine(g, pts, col) {
  for (const [w, c] of [[16, '#1a1a21'], [8, col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
}
function measure(g, m) {
  const a = project(m.a), b = project(m.b); if (a[2] > 1 || b[2] > 1) return;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 10) return;
  const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, e = 22;
  g.save(); g.globalAlpha = Math.min(1, m.k * 1.3); g.lineCap = 'round';
  const bb = [a[0] + (b[0] - a[0]) * smooth(m.k), a[1] + (b[1] - a[1]) * smooth(m.k)];
  strokeLine(g, [[a[0], a[1]], bb], '#ffc531');
  strokeLine(g, [[a[0] - nx * e, a[1] - ny * e], [a[0] + nx * e, a[1] + ny * e]], '#ffc531');
  if (m.k > 0.95) { strokeLine(g, [[b[0] - nx * e, b[1] - ny * e], [b[0] + nx * e, b[1] + ny * e]], '#ffc531'); outlined(g, m.txt, (a[0] + b[0]) / 2 + m.off[0], (a[1] + b[1]) / 2 + m.off[1], 58, '#ffc531', '#1a1a21'); }
  g.restore();
}
function plusButton(g, x, y, k, t) {
  const r = 62 * easeOutBack(k) * (1 + 0.05 * Math.sin(t * 6)); if (r <= 0) return;
  g.save(); g.fillStyle = '#fe2c55'; g.strokeStyle = '#1a1a21'; g.lineWidth = 12;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = r * 0.2;
  g.beginPath(); g.moveTo(x - r * 0.45, y); g.lineTo(x + r * 0.45, y); g.moveTo(x, y - r * 0.45); g.lineTo(x, y + r * 0.45); g.stroke(); g.restore();
}
function bubble(g, x, y, text, k) {
  if (k <= 0) return; const sc = 0.6 + 0.4 * easeOutBack(k);
  g.save(); g.translate(x, y); g.scale(sc, sc); g.font = '800 54px Poppins'; const w = g.measureText(text).width + 60, h = 92;
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1a1a21'; g.lineWidth = 9; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-w / 2, -h - 30, w, h, 40); g.moveTo(-18, -32); g.lineTo(0, 0); g.lineTo(18, -32); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(-14, -40, 28, 12);
  g.fillStyle = '#1a1a21'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, -h / 2 - 30); g.restore();
}
function note(g, x, y, k) {
  g.save(); g.fillStyle = '#ffc531'; g.strokeStyle = '#1a1a21'; g.lineWidth = 7; g.lineJoin = 'round';
  const heads = k ? [[-22, 0], [22, -12]] : [[0, 0]];
  g.beginPath(); heads.forEach(([dx, dy]) => { g.moveTo(x + dx + 14, y + dy); g.lineTo(x + dx + 14, y + dy - 62); });
  if (k) { g.lineTo(x - 22 + 14, y - 62); } else g.lineTo(x + 40, y - 40);
  g.stroke(); g.lineWidth = 12; g.strokeStyle = '#1a1a21'; g.stroke(); g.lineWidth = 6; g.strokeStyle = '#ffc531'; g.stroke();
  heads.forEach(([dx, dy]) => { g.beginPath(); g.ellipse(x + dx, y + dy, 17, 13, -0.4, 0, 7); g.lineWidth = 7; g.strokeStyle = '#1a1a21'; g.fill(); g.stroke(); });
  g.restore();
}
const headOf = b => [b.x + Math.sin(b.rot) * 0.012, b.y + 0.14, b.z + Math.cos(b.rot) * 0.012];
export function drawOverlay(g, s) {
  const tf = s.tf;
  s.meas.forEach(m => measure(g, m));
  if (s.notes) for (const [b, ph] of [[s.A, 0], [s.B, 0.5]]) { const p = project(headOf(b)); if (p[2] > 1) continue;
    for (let k = 0; k < 2; k++) { const u = (tf * 0.7 + ph + k * 0.5) % 1; g.globalAlpha = Math.sin(u * Math.PI); note(g, p[0] + (ph ? 50 : -50) + Math.sin(u * 6) * 20, p[1] - 40 - u * 170, k); } g.globalAlpha = 1; }
  if (s.dust) { const p = project([s.A.x, s.A.y + 0.07, s.A.z]); if (p[2] < 1) { const sc = OUT_H / 1920;
    for (let k = 0; k < 14; k++) { const u = (tf * 0.9 + k / 14) % 1, a = k * 2.4; g.globalAlpha = 0.95 * Math.sin(u * Math.PI); g.fillStyle = '#b8a98e'; g.strokeStyle = '#1a1a21'; g.lineWidth = 6;
      g.beginPath(); g.arc(p[0] + Math.cos(a) * (90 + 200 * u) * sc, p[1] + Math.sin(a) * (70 + 160 * u) * sc - 60 * u, (26 + 30 * u), 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1; } }
  if (s.drops) { const p = project([s.A.x, s.A.y + 0.05, s.A.z]); if (p[2] < 1) for (let k = 0; k < 12; k++) { const u = (tf * 1.6 + k / 12) % 1, a = -Math.PI / 2 + (k - 5.5) * 0.24;
      g.globalAlpha = Math.sin(u * Math.PI); g.fillStyle = '#7fc4ea'; g.strokeStyle = '#1a1a21'; g.lineWidth = 4;
      const x = p[0] + Math.cos(a) * 260 * u, y = p[1] + Math.sin(a) * 300 * u + 400 * u * u; g.beginPath(); g.ellipse(x, y, 13, 18, 0, 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1; }
  if (s.title > 0) {   // Hook-Titel
    g.globalAlpha = s.title;
    outlined(g, 'Halte einen Wellensittich', OUT_W / 2, 250, 64, '#ffffff', '#1a1a21');
    outlined(g, 'NIEMALS', OUT_W / 2, 375, 150, '#ff4b4b', '#1a1a21');
    outlined(g, 'allein im Käfig', OUT_W / 2, 500, 76, '#ffc531', '#1a1a21');
    g.globalAlpha = 1;
  }
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 60 * sc, 38 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.bubbles[0] > 0 || s.bubbles[1] > 0 || s.bubbles[2] > 0) {
    const pa = project(headOf(s.A)), pb = project(headOf(s.B));
    const cl = x => Math.min(OUT_W - 190, Math.max(190, x));
    if (pa[2] < 1) bubble(g, cl(pa[0] - 60), pa[1] - 40, 'Hallo!', s.bubbles[0]);
    if (pb[2] < 1) bubble(g, cl(pb[0] + 60), pb[1] - 40, 'Küsschen!', s.bubbles[1]);
    if (pa[2] < 1 && s.bubbles[2] > 0) bubble(g, Math.min(OUT_W - 260, Math.max(260, pa[0])), pa[1] - 230, 'Hübscher Vogel!', s.bubbles[2]);
  }
  if (s.count > 0) {
    outlined(g, `${Math.round(100 * s.count)}${s.count >= 1 ? '+' : ''}`, OUT_W / 2, 430, 190 * (0.85 + 0.15 * s.count), '#ffc531', '#1a1a21');
    outlined(g, 'Wörter', OUT_W / 2, 560, 64, '#ffffff', '#1a1a21');
  }
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['gefiederte Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 80 : 100) * k, cc, '#1a1a21'));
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
window.TD = { baseState, renderState, apply, O, E, frameAt, oldAt, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS, focusPos };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true;
