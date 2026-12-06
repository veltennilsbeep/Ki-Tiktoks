import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseCat, SHELVES, BRIDGE, WIN, KLO0, KLO1, FOOD, SOFA } from './katze.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, toNew, NIGHT } from './katze_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
camera.far = 300; camera.near = 0.08;
const O = buildWorld(scene);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const C = c => new THREE.Color(c);
const SKY = { day: C('#bfe0f0'), night: C('#27304d') };
const ropeCount = O.ropes.map(r => r.geometry.index.count);
const LDIR = new THREE.Vector3(30, 60, 38).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], meas: [], sub: '', time: 0 }; }
const vis = (m, k) => { m.visible = k > 0.03; return m.visible; };

export function apply(s) {
  const t = s.time, tf = s.tf;
  // Transportbox
  O.carrier.visible = !!s.carrier; O.carrierDoor.rotation.y = -1.9 * s.carrierDoor;
  // Gardine schwingt
  O.curtains[0].rotation.x = s.curtSway ? Math.sin(tf * 3.2) * 0.05 : 0; O.curtains[0].rotation.z = s.curtSway ? Math.sin(tf * 2.1) * 0.03 : 0;
  // Highway
  O.shelves.forEach((g, k) => { if (vis(g, s.shelves[k])) { g.scale.set(pop(s.shelves[k]), 1, Math.max(0.001, smooth(clamp01(s.shelves[k] * 1.6)))); } });
  if (vis(O.corner, s.corner)) O.corner.scale.setScalar(pop(s.corner));
  const nb = O.bridge.length;
  O.bridge.forEach((m, k) => { const kk = clamp01(s.bridge * nb * 1.05 - k); if (vis(m, kk)) { m.position.y = m.userData.home.y + (1 - smooth(kk)) * 0.25; m.scale.set(Math.max(0.001, smooth(kk)), 1, 1); } });
  O.ropes.forEach((r, i) => { r.visible = s.bridge > 0.001; r.geometry.setDrawRange(0, Math.floor(ropeCount[i] * clamp01(s.bridge * 1.03) / 6) * 6); });
  if (vis(O.endp, s.endp)) O.endp.scale.setScalar(pop(s.endp));
  O.scratches.visible = s.scr > 0.01; O.scratches.material.opacity = s.scr;
  // Kratzbaum
  if (vis(O.kbBase, s.kbBase)) O.kbBase.scale.set(Math.max(0.001, pop(s.kbBase)), 1, Math.max(0.001, pop(s.kbBase)));
  const nc = O.kbCols.length;
  O.kbCols.forEach((m, k) => { const order = m.position.y; const kk = clamp01(s.kbCols * 1.1 * nc - (m.userData.home.y - 0.06) / 0.2 * (nc / 9)); if (vis(m, kk)) m.position.y = m.userData.home.y + (1 - smooth(kk)) * 0.9; void order; });
  O.kbPlats.forEach((g, k) => { if (vis(g, s.kbPlats[k])) { g.position.y = [0.66, 1.26, 1.84][k]; g.scale.setScalar(pop(s.kbPlats[k])); } });   // ploppen an Ort und Stelle (nicht durch die Säulen fallen)
  if (vis(O.kbToy, s.kbToy)) { O.kbToy.scale.setScalar(pop(s.kbToy)); O.kbToy.rotation.z = Math.sin(tf * 2.5) * 0.25; }
  // Sisal
  const nw = O.wraps.length;
  O.wraps.forEach((m, i) => { const kk = clamp01(s.wrap * nw * 1.05 - i); if (vis(m, kk)) m.scale.set(1, Math.max(0.001, smooth(kk)), 1); });
  // Brunnen
  if (vis(O.fBowl, s.fBowl)) O.fBowl.scale.setScalar(pop(s.fBowl));
  if (vis(O.fWater, s.fWater)) O.fWater.scale.set(1, Math.max(0.001, s.fWater), 1);
  if (vis(O.fPump, s.fPump)) O.fPump.scale.set(1, Math.max(0.001, smooth(s.fPump)), 1);
  O.fTiers.forEach((m, k) => { if (vis(m, s.fTiers[k])) m.position.y = m.userData.home + (1 - smooth(s.fTiers[k])) * 0.35; });
  O.fStreams.forEach((m, k) => { m.visible = !!s.fFlow && s.fTiers[k] > 0.99; m.scale.set(1 + Math.sin(tf * 20 + k) * 0.03, 1, 1 + Math.cos(tf * 18 + k) * 0.03); });
  O.fTop.visible = !!s.fFlow && s.fTiers[2] > 0.99; O.fTop.scale.set(1, 0.6 + Math.sin(tf * 12) * 0.15, 1);
  // Füße
  O.blanket.visible = !!s.night;
  O.feet.forEach((f, i) => { f.rotation.x = 0.3 + (s.feetWiggle ? Math.sin(tf * 10 + i * 2) * 0.25 : 0); });
  // Fummelbrett
  if (vis(O.fumBoard, s.fumB)) O.fumBoard.scale.set(Math.max(0.001, smooth(s.fumB)), Math.max(0.001, pop(s.fumB)), 1);
  O.fumParts.forEach((m, k) => { if (vis(m, s.fumParts[k])) m.scale.setScalar(pop(s.fumParts[k])); });
  O.kibble.forEach((m, k) => { m.visible = s.kibble > 0.5; });
  // Fenster + Balkon
  O.sash.rotation.x = 0.22 * s.tilt;
  O.bdoor.rotation.y = 1.7 * s.door;
  O.poles.forEach((m, k) => { if (vis(m, s.poles[k])) m.scale.set(1, Math.max(0.001, smooth(s.poles[k])), 1); });
  O.nets.forEach((m, k) => { if (vis(m, s.nets[k])) { if (k < 3) m.scale.set(1, Math.max(0.001, smooth(s.nets[k])), 1); else m.scale.set(1, Math.max(0.001, smooth(s.nets[k])), 1); } });
  if (vis(O.liege, s.liege)) { O.liege.position.y = 0.95 + (1 - smooth(s.liege)) * 0.6; }
  O.birds.forEach((b, k) => { b.position.y = (k ? 1.55 : 1.25) + Math.abs(Math.sin(tf * (3 + k))) * 0.02; b.rotation.y = 0.3 + Math.sin(tf * 0.9 + k * 2) * 0.4; });
  // Bett + Karton
  if (vis(O.bedBox, s.bedBox)) { O.bedBox.position.y = (1 - smooth(s.bedBox)) * 0.8; O.bedBox.scale.setScalar(Math.max(0.001, 0.6 + 0.4 * pop(s.bedBox))); }
  O.karton.visible = !!s.karton; O.karton.scale.set(1, 0.9 + 0.1 * smooth(s.flaps), 1);
  const [b0, b1, b2, b3] = s.bed;
  O.bed.visible = b0 > 0.001;
  O.bedBase.scale.setScalar(pop(b0));
  O.bedCush.visible = b1 > 0.001; O.bedCush.position.y = 0.14 + (1 - smooth(b1)) * 0.4;
  O.bedRoof.visible = b2 > 0.001; O.bedRoof.position.y = 0.12 + (1 - smooth(b2)) * 0.5;
  O.bedHeat.visible = b3 > 0.001; O.bedHeat.scale.setScalar(pop(b3)); O.bedHeat.material.emissive = new THREE.Color('#ff7a3c').multiplyScalar(0.25 + 0.15 * Math.sin(tf * 4)); O.bedCable.visible = b3 > 0.5;
  O.priceTag.visible = s.tag > 0.001; O.priceTag.scale.setScalar(pop(s.tag));
  // Klo
  const [kx, kz, kr] = s.kloPos;
  O.klo.position.set(kx, 0, kz); O.klo.rotation.y = s.kloMove > 0 && s.kloMove < 1 ? kr - Math.PI / 2 : (s.kloMove >= 1 ? 0 : 0);
  const ku = O.klo.userData;
  ku.hood.visible = s.hood > 0.001; ku.hood.position.y = 0.16 + (1 - smooth(s.hood)) * 0.5;
  ku.door.visible = s.kdoor > 0.001; ku.door.scale.set(1, Math.max(0.001, pop(s.kdoor)), 1);
  ku.sand.position.y = 0.06 + 0.075 * smooth(s.sand); ku.sand.scale.set(1, 1 + 2 * smooth(s.sand), 1);
  vis(O.klo2, s.klo2); O.klo2.scale.setScalar(pop(s.klo2)); O.klo2.userData.sand.position.y = 0.135; O.klo2.userData.sand.scale.y = 3;
  if (vis(O.poop, s.poop)) O.poop.scale.set(pop(s.poop), 0.6 * pop(s.poop), 1.4 * pop(s.poop));
  // Katze
  poseCat(O.cat, s.cat);
  // Licht + Grading
  const n = s.night;
  O.sun.intensity = (n ? 0.1 : 0.42) * Math.PI; O.sun.color.set(n ? '#9fb4ff' : '#fff6e8');
  O.amb.intensity = (n ? 0.3 : 0.62) * Math.PI; O.hemi.intensity = (n ? 0.06 : 0.14) * Math.PI;
  O.lamp.intensity = n ? 4.0 : 0;
  const ct = s.cam.target;
  // Schatten stabil: Größe in festen Stufen, Mittelpunkt auf das Schatten-Texel-Raster gerastet (sonst „schwimmen“ die Schattenkanten = Flackern)
  const half = [3, 4.5, 6, 9, 13, 20, 30].find(h => h >= (s.cam.dist || 3) * 1.1) || 30;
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
    O.fullWalls.visible = inside; O.lowWalls.visible = !inside; }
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
  if (m.k > 0.95) { strokeLine(g, [[b[0] - nx * e, b[1] - ny * e], [b[0] + nx * e, b[1] + ny * e]], '#ffc531'); outlined(g, '1,80 m', (a[0] + b[0]) / 2 + 95, (a[1] + b[1]) / 2, 54, '#ffc531', '#1a1a21'); }
  g.restore();
}
function waves(g, bases, col, k, tf, h = 0.3, amp = 0.03) {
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
  const tf = s.tf, c = s.cat;
  if (s.stink > 0) waves(g, [[KLO0.x - 0.38, 0.05, KLO0.z + 0.05], [KLO0.x - 0.3, 0.05, KLO0.z + 0.1]], '#9bd36a', s.stink * 0.8, tf, 0.14, 0.015);
  if (s.zzz) {   // Zzz über der schlafenden Katze
    const h = project([c.x, (c.y || 0) + 0.25, c.z]);
    if (h[2] < 1) for (let k = 0; k < 3; k++) { const ph = (tf * 0.6 + k / 3) % 1; g.globalAlpha = Math.sin(ph * Math.PI); outlined(g, 'z', h[0] + 30 + ph * 60 + k * 10, h[1] - 40 - ph * 150, 44 + k * 10, '#ffffff', '#1a1a21'); }
    g.globalAlpha = 1;
  }
  s.meas.forEach(m => measure(g, m));
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 60 * sc, 38 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['schnurrende Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 76 : 100) * k, cc, '#1a1a21'));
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
