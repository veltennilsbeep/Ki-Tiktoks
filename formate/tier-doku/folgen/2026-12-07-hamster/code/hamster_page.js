import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseHamster, GEH, GB, WR, BED, AIR } from './hamster.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, toNew } from './hamster_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
camera.far = 300; camera.near = 0.02;
const O = buildWorld(scene);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const C = c => new THREE.Color(c);
const SKY = { day: C('#bfe0f0'), night: C('#27304d') };
const LDIR = new THREE.Vector3(30, 60, 38).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
const BZ = (BED.z0 + BED.z1) / 2;
// Loch in der Einstreu (Buddelboden)
const hole = new THREE.Mesh(new THREE.CircleGeometry(0.055, 24), new THREE.MeshLambertMaterial({ color: '#6b4a2b' }));
hole.rotation.x = -Math.PI / 2; hole.userData.lineGroup = 'hole'; scene.add(hole);
const deskHome = O.desk.position.clone(), cageHome = O.cage.position.clone();

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], meas: [], sub: '', time: 0 }; }
const vis = (m, k) => { m.visible = k > 0.03; return m.visible; };

export function apply(s) {
  const t = s.time, tf = s.tf;
  // Laufrad
  const wp = s.wheelPos;
  O.wheel.visible = !!s.wheelOn; O.wheel.position.set(wp.x, wp.y, wp.z);
  if (vis(O.wStand, s.wStand)) O.wStand.scale.set(pop(s.wStand), 1, pop(s.wStand));
  if (vis(O.wPost, s.wPost)) O.wPost.scale.set(1, Math.max(0.001, smooth(s.wPost)), 1);
  if (vis(O.wBack, s.wBack)) O.wBack.scale.setScalar(pop(s.wBack));
  if (vis(O.wHub, s.wHub)) O.wHub.scale.set(1, Math.max(0.001, smooth(s.wHub)), 1);
  O.wSpokes.forEach((m, k) => { const kk = clamp01(s.wSpokes * 6 * 1.05 - k); if (vis(m, kk)) m.scale.set(1, pop(kk), 1); });
  const nr = O.wRim.length; O.wRim.forEach((m, k) => { const kk = clamp01(s.wRim * nr * 1.05 - k); if (vis(m, kk)) m.scale.setScalar(Math.max(0.001, smooth(kk))); });
  O.wLip.visible = s.wLip > 0.03; O.wLip.scale.setScalar(Math.max(0.001, 0.9 + 0.1 * s.wLip));
  O.wSpin.rotation.z = s.wSpin;
  O.miniWheel.rotation.z = s.miniSpin;
  // Käfig + Tisch fliegen raus
  if (s.cageFly > 0) { const p = s.cagePos; O.cage.position.set(p[0], p[1], p[2]); O.cage.rotation.set(0.25 * Math.sin(s.cageFly * Math.PI), s.cageFly * 1.6, 0.4 * Math.sin(s.cageFly * Math.PI)); }
  else { O.cage.position.copy(cageHome); O.cage.rotation.set(0, 0, 0); }
  if (s.deskFly > 0) { const p = s.deskPos; O.desk.position.set(p[0], p[1], p[2]); O.desk.rotation.set(0, smooth(clamp01(s.deskFly * 2.5)) * Math.PI / 2, 0.15 * Math.sin(s.deskFly * Math.PI)); }
  else { O.desk.position.copy(deskHome); O.desk.rotation.set(0, 0, 0); }
  O.bdoor.rotation.y = 1.7 * s.door;
  // Gehege
  if (vis(O.gBase, s.gBase)) O.gBase.scale.set(pop(s.gBase), 1, pop(s.gBase));
  O.gPosts.forEach((m, k) => { if (vis(m, s.gPosts[k])) m.scale.set(1, Math.max(0.001, smooth(s.gPosts[k])), 1); });
  // Glas: nur Glanzstreifen (kein Farbfilter); in Nahaufnahmen ausgeblendet, außer wenn er an der Scheibe kratzt
  const glassOn = (s.cam.dist || 1) >= 0.9 || (t >= 29.5 && t < 31.53);
  O.gPanes.forEach((m, k) => { if (vis(m, s.gPanes[k] * (glassOn || s.gPanes[k] < 0.999 ? 1 : 0))) m.scale.set(1, Math.max(0.001, smooth(s.gPanes[k])), 1); });
  O.gStrips.forEach((m, k) => { m.visible = s.gPanes[k] > 0.03; m.position.y = GB + 0.003 + (GEH.h - GB - 0.01) * smooth(s.gPanes[k]); });
  O.gRails.forEach(m => { if (vis(m, s.gRails)) m.scale.setScalar(pop(s.gRails)); });
  if (vis(O.lid, s.lid)) O.lid.position.y = GEH.h + 0.006 + (1 - smooth(s.lid)) * 0.55;
  O.bedding.forEach((m, k) => { if (vis(m, s.layers[k])) m.scale.set(1, Math.max(0.001, s.layers[k]), 1); });
  O.tunnels.visible = s.tunnels > 0.01; O.tunnels.material.opacity = s.tunnels;
  const top = GB + 0.003 + 0.3;
  hole.visible = !!s.hole; hole.position.set(-0.85, top + 0.004, -2.6);
  // Karton (Intro)
  O.box.visible = !!s.box; O.boxFlaps.forEach((f, k) => { f.rotation.x = smooth(clamp01(s.boxFlaps * 1.25 - k * 0.08)) * 2.3; f.position.y = 0.0015 * k; });
  // Napf, Futtersuche
  if (vis(O.napf, s.napf)) { O.napf.scale.setScalar(s.napf < 1 ? Math.max(0.001, s.napf) : 1); O.napf.position.y = top; }
  O.napfFood.visible = s.napfFood > 0.5;
  const ns = O.seeds.length; O.seeds.forEach((m, k) => { const kk = clamp01(s.seeds * ns * 1.05 - k); if (vis(m, kk)) { m.position.y = top + 0.006 + (1 - smooth(kk)) * 0.25; } });
  O.corks.forEach((g, k) => { if (vis(g, s.corks[k])) { const u = smooth(s.corks[k]); g.position.y = top; g.userData.x0 ??= g.position.x; g.position.x = g.userData.x0 + (1 - u) * 0.45; g.rotation.x = 0; g.children[0].rotation.set((1 - u) * 6, 0, Math.PI / 2); } });
  O.hay.visible = s.hay > 0.01; O.hay.position.y = top; O.hay.children.forEach((m, k) => { m.userData.y ??= m.position.y; const kk = clamp01(s.hay * O.hay.children.length * 1.05 - k); m.visible = kk > 0.02; m.position.y = m.userData.y + (1 - smooth(kk)) * 0.3; });
  O.rolls.forEach((g, k) => { if (vis(g, s.rolls[k])) { g.position.y = top + 0.002; g.scale.setScalar(pop(s.rolls[k]) * (k === 2 ? 1.15 : 1)); } });
  // Haus
  O.house.position.y = top;
  O.hWalls.forEach((m, k) => { if (vis(m, s.hWalls[k])) m.scale.set(1, Math.max(0.001, smooth(s.hWalls[k])), 1); });
  O.hInner.forEach((m, k) => { if (vis(m, s.hInner[k])) m.scale.set(1, Math.max(0.001, smooth(s.hInner[k])), 1); });
  if (vis(O.hRoof, s.hRoof)) O.hRoof.position.y = 0.13 + (1 - smooth(s.hRoof)) * 0.3;
  if (vis(O.hTag, s.hTag)) O.hTag.scale.setScalar(pop(s.hTag));
  // Sandbad
  O.sbowl.position.y = top + 0.002;
  if (vis(O.sbowl, s.sbowl)) O.sbowl.scale.setScalar(pop(s.sbowl));
  O.sandFill.visible = s.sandFill > 0.01; O.sandFill.scale.set(1, Math.max(0.001, s.sandFill), 1);
  O.sandStream.visible = !!s.sandStream; O.sandStream.scale.set(1 + Math.sin(tf * 30) * 0.15, 1, 1 + Math.cos(tf * 27) * 0.15);
  // Mensch, Kissen, Decke, Luftmatratze
  const ab = O.airbed; ab.visible = s.air > 0.001;
  ab.scale.set(0.8 + 0.2 * smooth(s.air), Math.max(0.05, smooth(s.air)) * (1 + 0.04 * Math.sin(s.air * 20) * (1 - s.air)), 0.85 + 0.15 * smooth(s.air));
  const airTop = 0.006 + 0.2 * Math.max(0.05, smooth(s.air));
  if (s.pilU > 0) { const p = s.pilPos; const land = clamp01((s.pilU - 0.85) / 0.15); O.pillow.position.set(p[0], s.pilU >= 1 ? airTop : p[1], p[2]); O.pillow.rotation.set(0, smooth(s.pilU) * Math.PI / 2, Math.sin(s.pilU * Math.PI) * 0.6); void land; }
  else { O.pillow.position.set(BED.x0 + 0.32, 0.44, BZ); O.pillow.rotation.set(0, 0, 0); }
  if (s.blkU > 0) { const p = s.blkPos, u = smooth(s.blkU), fold = Math.sin(s.blkU * Math.PI);
    O.blanket.position.set(p[0], s.blkU >= 1 ? airTop : p[1], p[2]); O.blanket.rotation.set(0, u * Math.PI / 2, 0); O.blanket.scale.set(lerp(1, 0.95, u) * (1 - 0.5 * fold), 1, lerp(1, 0.65, u) * (1 - 0.4 * fold)); }
  else { O.blanket.position.set(BED.x0 + 1.15, 0.44, BZ); O.blanket.rotation.set(0, 0, 0); O.blanket.scale.set(1, 1, 1); }
  O.person.visible = s.person > 0;
  if (s.person === 1) { O.personHead.position.set(BED.x0 + 0.33, 0.62, BZ); O.personHead.rotation.set(0, 0, 0);
    O.pFeet.forEach((f, i) => { f.position.set(BED.x1 - 0.1, 0.5, BZ + (i ? 0.12 : -0.12)); f.rotation.set(s.feetWiggle ? Math.sin(tf * 10 + i * 2) * 0.35 : 0, 0, -0.5); }); }
  else if (s.person === 2) { O.personHead.position.set(AIR.x, airTop + 0.09, AIR.z - 0.68); O.personHead.rotation.set(0, -Math.PI / 2, 0);
    O.pFeet.forEach((f, i) => { f.position.set(AIR.x + (i ? 0.12 : -0.12), airTop + 0.07, AIR.z + 0.86); f.rotation.set(0.5 + Math.sin(tf * 6 + i) * 0.1, 0, 0); }); }
  O.pEyes.forEach(e => e.scale.set(1, s.night || s.person === 2 ? 1 : 0.25, 1));
  // Hamster
  poseHamster(O.ham, s.ham);
  // Licht + Grading
  const n = s.night;
  O.sun.intensity = (n ? 0.1 : 0.42) * Math.PI; O.sun.color.set(n ? '#9fb4ff' : '#fff6e8');
  O.amb.intensity = (n ? 0.32 : 0.62) * Math.PI; O.hemi.intensity = (n ? 0.06 : 0.14) * Math.PI;
  O.lamp.intensity = 0;
  const ct = s.cam.target;
  const half = [0.6, 1, 1.6, 3, 4.5, 6, 9, 13, 20, 30].find(h => h >= (s.cam.dist || 3) * 1.1) || 30;
  { const texel = 2 * half / 2048, d = LDIR, a = LU, b = LV;
    const pu = Math.round((ct[0] * a.x + ct[1] * a.y + ct[2] * a.z) / texel) * texel, pv = Math.round((ct[0] * b.x + ct[1] * b.y + ct[2] * b.z) / texel) * texel;
    const pd = ct[0] * d.x + ct[1] * d.y + ct[2] * d.z;
    const c = new THREE.Vector3().addScaledVector(a, pu).addScaledVector(b, pv).addScaledVector(d, pd);
    O.sun.position.copy(c).addScaledVector(d, 77); O.sun.target.position.copy(c); }
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 40, far: 120 }); O.sun.shadow.camera.updateProjectionMatrix();
  E.post.uniforms.grade.value.set(n ? 0.62 : 1, n ? 0.68 : 1, n ? 0.95 : 1);
  E.post.uniforms.gradeAdd.value.set(n ? 0.0 : 0.01, n ? 0.01 : 0.005, n ? 0.07 : -0.005);
  scene.background = n ? SKY.night : SKY.day;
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
export function drawOverlay(g, s) {
  const tf = s.tf, h = s.ham;
  if (s.zzz) {
    const p = project([h.x, h.y + 0.08, h.z]);
    if (p[2] < 1) for (let k = 0; k < 3; k++) { const ph = (tf * 0.6 + k / 3) % 1; g.globalAlpha = Math.sin(ph * Math.PI); outlined(g, 'z', p[0] + 30 + ph * 60 + k * 10, p[1] - 40 - ph * 150, 44 + k * 10, '#ffffff', '#1a1a21'); }
    g.globalAlpha = 1;
  }
  s.meas.forEach(m => measure(g, m));
  if (s.title > 0) {   // Hook-Titel
    g.globalAlpha = s.title;
    outlined(g, 'Dein Hamster braucht', OUT_W / 2, 250, 66, '#ffffff', '#1a1a21');
    outlined(g, 'KEIN', OUT_W / 2, 375, 150, '#ff4b4b', '#1a1a21');
    outlined(g, 'Laufrad aus dem', OUT_W / 2, 500, 70, '#ffc531', '#1a1a21');
    outlined(g, 'Zoohandel', OUT_W / 2, 585, 70, '#ffc531', '#1a1a21');
    g.globalAlpha = 1;
  }
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 60 * sc, 38 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.km > 0) {
    const v = (5 * s.km).toFixed(1).replace('.', ',');
    outlined(g, `${s.km >= 1 ? '5' : v} km`, OUT_W / 2, 430, 190 * (0.85 + 0.15 * s.km), '#ffc531', '#1a1a21');
    outlined(g, 'pro Nacht', OUT_W / 2, 560, 60, '#ffffff', '#1a1a21');
  }
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['flauschige Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 80 : 100) * k, cc, '#1a1a21'));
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
