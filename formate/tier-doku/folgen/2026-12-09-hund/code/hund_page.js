import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseDog, FY, CRATE, POT, CARTONS } from './hund.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, toNew } from './hund_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
camera.far = 400; camera.near = 0.02;
const O = buildWorld(scene);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LDIR = new THREE.Vector3(30, 60, 38).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], meas: [], sub: '', time: 0 }; }
const vis = (m, k) => { m.visible = k > 0.03; return m.visible; };

export function apply(s) {
  const t = s.time, tf = s.tf;
  // Box
  O.crate.visible = !!s.crate; O.crate.rotation.z = s.crateWobble || 0;
  O.crateDoor.rotation.y = -smooth(s.crateDoor) * 1.9;
  // Schuh im Maul
  O.shoe.visible = !!s.shoe;
  if (s.shoe) { const d = s.dog, fx = Math.sin(d.rot), fz = Math.cos(d.rot); O.shoe.position.set(d.x + fx * 0.36, d.y + 0.05, d.z + fz * 0.36); O.shoe.rotation.set(0, d.rot + 1.3 + Math.sin(tf * 10) * 0.08, 0.15); }
  O.fluff.forEach((m, k) => { m.visible = !!s.fluff; if (s.fluff) { const d = s.dog, a = k * 1.3, r = 0.42 + (k % 2) * 0.06; m.position.set(d.x + Math.sin(d.rot + 0.4 * (k - 2)) * r, d.y + 0.012, d.z + Math.cos(d.rot + 0.4 * (k - 2)) * r); m.rotation.set(a, a * 2, 0); } });
  O.soil.forEach((m, k) => { if (vis(m, s.soil[k])) m.scale.set(pop(s.soil[k]), 1, pop(s.soil[k]) * 0.8); });
  // Schnüffelteppich
  if (vis(O.smBase, s.smBase)) O.smBase.scale.set(pop(s.smBase), 1, pop(s.smBase));
  O.smRows.forEach((g, r) => { if (r >= s.smRows.length) { g.visible = s.smRows[s.smRows.length-1] > 0.03; if (g.visible) g.scale.set(1, pop(s.smRows[s.smRows.length-1]), 1); return; } if (vis(g, s.smRows[r])) g.scale.set(1, Math.max(0.001, pop(s.smRows[r])), 1); });
  O.kibble.forEach((m, k) => { if (vis(m, s.kibble[k])) m.position.y = m.userData.y + (1 - smooth(s.kibble[k])) * 0.4; });
  // Kartons
  O.cartons.forEach((g, k) => { const c = s.cartons[k], u = g.userData; g.visible = c.floor > 0.03;
    if (!g.visible) return; u.floor.scale.set(pop(c.floor), 1, pop(c.floor));
    u.walls.forEach(w => w.rotation.x = (1 - smooth(c.walls)) * -1.5); u.walls.forEach(w => w.visible = c.walls > 0.02);
    u.flaps.forEach((f, i) => { f.rotation.x = -(1 - smooth(c.flaps)) * 2.0 - (1 - smooth(c.walls)) * 0.5; f.visible = c.walls > 0.6; });
    if (u.treat) { u.treat.visible = s.treat > 0.02; u.treat.position.y = 0.03 + (1 - smooth(s.treat)) * 0.5; } });
  // Napf, Futterbrett
  O.bowlFood.visible = s.bowlFood > 0.02; O.bowlFood.scale.set(0.1 * (0.5 + 0.5 * s.bowlFood), 0.05 * s.bowlFood + 0.001, 0.1 * (0.5 + 0.5 * s.bowlFood));
  if (vis(O.fbBoard, s.fbBoard)) O.fbBoard.scale.set(pop(s.fbBoard), 1, pop(s.fbBoard));
  O.fbRails.forEach(m => m.visible = s.fbBoard > 0.9);
  O.fbPits.forEach((m, k) => { if (vis(m, s.fbPits[k])) m.scale.setScalar(pop(s.fbPits[k])); });
  O.fbFood.forEach((m, k) => { if (vis(m, s.fbFood[k])) m.scale.set(pop(s.fbFood[k]), pop(s.fbFood[k]) * 0.6, pop(s.fbFood[k])); });
  O.fbLids.forEach((g, k) => { if (!vis(g, s.fbLids[k])) return; g.scale.setScalar(pop(s.fbLids[k])); const u = g.userData, o = s.fbOpen[k];
    if (u.type === 'klappe') u.hinge.rotation.x = -smooth(o) * 1.6; else u.sl.position.x = smooth(o) * 0.075; });
  // Buddelkiste
  O.digBoards.forEach((m, k) => { if (vis(m, s.digBoards[k])) m.scale.set(1, Math.max(0.001, pop(s.digBoards[k])), 1); });
  vis(O.digLiner, s.digLiner);
  O.sand.visible = s.sand > 0.01; O.sand.scale.y = Math.max(0.001, 0.24 * smooth(s.sand));
  const sandTop = 0.008 + 0.24 * smooth(s.sand);
  O.toy.visible = s.toy > 0.02; O.toy.position.y = sandTop + 0.02 + (1 - smooth(s.toy)) * 0.6 - smooth(s.heaps[2]) * 0.05;
  O.toy2.visible = s.toy > 0.3; O.toy2.position.y = sandTop + 0.01 + (1 - smooth(clamp01(s.toy * 1.3 - 0.3))) * 0.6 - smooth(s.heaps[0]) * 0.04;
  O.sandHeaps.forEach((m, k) => { if (vis(m, s.heaps[k])) { m.position.y = sandTop - 0.003; m.scale.set(0.12 * pop(s.heaps[k]), 0.05 * pop(s.heaps[k]), 0.1 * pop(s.heaps[k])); } });
  // Höhle
  if (vis(O.denBase, s.denBase)) O.denBase.scale.set(pop(s.denBase), 1, pop(s.denBase));
  O.denWalls.forEach((m, k) => { if (vis(m, s.denWalls[k])) m.scale.set(1, Math.max(0.001, smooth(s.denWalls[k])), 1); });
  if (vis(O.denRoof, s.denRoof)) O.denRoof.position.y = 0.04 + 0.62 + (1 - smooth(s.denRoof)) * 0.6;
  O.denSign.visible = s.denRoof > 0.95;
  if (vis(O.cushion, s.cushion)) O.cushion.scale.set(0.42 * pop(s.cushion), 0.06 * pop(s.cushion), 0.336 * pop(s.cushion));
  if (vis(O.blanket, s.blanket)) O.blanket.scale.setScalar(pop(s.blanket));
  // Wohnungstür
  O.fdoor.rotation.y = -(s.fdoor || 0);
  // Routen
  for (const key of ['a', 'b', 'c']) { const items = O.routes[key], n = items.length, k = s.routes[key];
    items.forEach((m, i) => { const kk = clamp01(k * n * 1.02 - i); m.visible = kk > 0.03; if (m.visible) m.scale.set(pop(kk), 1, pop(kk)); }); }
  // Hund
  poseDog(O.dog, { ...s.dog });
  // Licht (Tag)
  const ct = s.cam.target;
  const half = [0.6, 1, 1.6, 3, 4.5, 6, 9, 13, 20, 30, 45, 70].find(h => h >= (s.cam.dist || 3) * 1.1) || 70;
  { const texel = 2 * half / 2048, d = LDIR, a = LU, b = LV;
    const pu = Math.round((ct[0] * a.x + ct[1] * a.y + ct[2] * a.z) / texel) * texel, pv = Math.round((ct[0] * b.x + ct[1] * b.y + ct[2] * b.z) / texel) * texel;
    const pd = ct[0] * d.x + ct[1] * d.y + ct[2] * d.z;
    const c = new THREE.Vector3().addScaledVector(a, pu).addScaledVector(b, pv).addScaledVector(d, pd);
    O.sun.position.copy(c).addScaledVector(d, 90); O.sun.target.position.copy(c); }
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 30, far: 160 }); O.sun.shadow.camera.updateProjectionMatrix();
  E.post.uniforms.grade.value.set(1, 1, 1);
  E.post.uniforms.gradeAdd.value.set(0.01, 0.005, -0.005);
  camera.position.set(...s.cam.pos); camera.fov = s.cam.fov; camera.near = s.cam.dist < 1.5 ? 0.02 : (s.cam.dist > 20 ? 0.5 : 0.08); camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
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
function pin(g, x, y, txt, sub, col, k) {
  if (k <= 0) return; const sc = 0.6 + 0.4 * easeOutBack(k);
  g.save(); g.translate(x, y); g.scale(sc, sc); g.globalAlpha = Math.min(1, k * 1.5);
  g.font = '800 58px Poppins'; const w = Math.max(g.measureText(txt).width, 120) + 70; g.font = '700 40px Poppins'; const w2 = g.measureText(sub).width + 50; const W = Math.max(w, w2), h = 150;
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1a1a21'; g.lineWidth = 9; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(-W / 2, -h - 34, W, h, 34); g.moveTo(-20, -36); g.lineTo(0, 0); g.lineTo(20, -36); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(-16, -44, 32, 12);
  g.fillStyle = col; g.beginPath(); g.roundRect(-W / 2 + 10, -h - 24, W - 20, 62, 22); g.fill();
  g.fillStyle = '#1a1a21'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 50px Poppins'; g.fillText(txt, 0, -h + 7); g.font = '700 40px Poppins'; g.fillText(sub, 0, -h / 2 - 2); g.restore();
}
export function drawOverlay(g, s) {
  const tf = s.tf, d = s.dog, sc = OUT_H / 1920;
  const head = [d.x + Math.sin(d.rot) * 0.36, d.y + 0.3 - d.lie * 0.16, d.z + Math.cos(d.rot) * 0.36];
  if (s.sniffLines) { const p = project(head); if (p[2] < 1) { const cd = Math.max(0.3, s.cam.dist); const sz = Math.min(1.6, 0.9 / cd);
    for (let k = 0; k < 3; k++) { const u = (tf * 1.4 + k / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); g.strokeStyle = '#1a1a21'; g.lineWidth = 14 * sz; g.lineCap = 'round';
      const x = p[0] + (k - 1) * 70 * sz, y = p[1] - 40 * sz - u * 140 * sz;
      for (const [w, c] of [[14, '#1a1a21'], [7, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w * sz; g.beginPath(); for (let j = 0; j <= 10; j++) { const yy = y - j * 8 * sz, xx = x + Math.sin(j * 0.9 + tf * 6) * 10 * sz; j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } } g.globalAlpha = 1; } }
  if (s.zzz) { const p = project([d.x + Math.sin(d.rot) * 0.25, d.y + 0.25, d.z + Math.cos(d.rot) * 0.25]); if (p[2] < 1) for (let k = 0; k < 3; k++) { const u = (tf * 0.5 + k / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); outlined(g, 'z', p[0] + 40 + u * 90, p[1] - 60 - u * 200, 54 + u * 40, '#ffffff', '#1a1a21'); } g.globalAlpha = 1; }
  const particles = (pos, col, n, spread) => { const p = project(pos); if (p[2] > 1) return; for (let k = 0; k < n; k++) { const u = (tf * 1.8 + k / n) % 1, a = -Math.PI / 2 + (k - n / 2) * 0.22 + Math.PI * (k % 2 ? 0.15 : -0.15);
    g.globalAlpha = Math.sin(u * Math.PI); g.fillStyle = col; g.strokeStyle = '#1a1a21'; g.lineWidth = 5;
    const x = p[0] - Math.sin(d.rot) * 0 + Math.cos(a) * spread * u * sc, y = p[1] + Math.sin(a) * spread * 1.2 * u * sc + 500 * u * u * sc; g.beginPath(); g.arc(x, y, 14 * sc + 6, 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1; };
  if (s.soilFly) particles([POT.x - 0.15, FY + 0.35, POT.z - 0.12], '#6a4a30', 12, 320);
  if (s.sandFly) particles([d.x, d.y + 0.1, d.z], '#efd9a0', 14, 340);
  if (s.title > 0) {   // Hook-Titel
    g.globalAlpha = s.title;
    outlined(g, 'Dein Hund braucht', OUT_W / 2, 250, 70, '#ffffff', '#1a1a21');
    outlined(g, 'KEINEN', OUT_W / 2, 380, 160, '#ff4b4b', '#1a1a21');
    outlined(g, 'Garten', OUT_W / 2, 515, 96, '#ffc531', '#1a1a21');
    g.globalAlpha = 1;
  }
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc2 = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc2, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 64 * sc2, 42 * sc2, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  (s.dayLabels || []).forEach(L => { const p = project(L.p); if (p[2] > 1) return; pin(g, Math.min(OUT_W - 170, Math.max(170, p[0])), Math.max(260, p[1]), L.txt, L.sub, L.col, L.k); });
  if (s.count > 0) {
    outlined(g, `${Math.round(300 * s.count)} Mio.`, OUT_W / 2, 400, 150 * (0.85 + 0.15 * s.count), '#ffc531', '#1a1a21');
    outlined(g, 'Riechzellen', OUT_W / 2, 520, 64, '#ffffff', '#1a1a21');
  }
  if (s.you > 0) { g.globalAlpha = s.you; outlined(g, 'du: 5 Mio.', OUT_W / 2, 640, 70 * (0.85 + 0.15 * s.you), '#7fd0ff', '#1a1a21'); g.globalAlpha = 1; }
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['schnüffelnde Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 74 : 100) * k, cc, '#1a1a21'));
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
