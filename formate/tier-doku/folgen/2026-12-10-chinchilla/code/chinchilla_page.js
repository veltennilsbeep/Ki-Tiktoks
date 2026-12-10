import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseChin, FY, FYG, G, BOWLW, SAND, GRAN, ETAGEN, EX } from './chinchilla.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, toNew, headPos, FURN_OUT } from './chinchilla_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
camera.far = 400; camera.near = 0.02;
const O = buildWorld(scene);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
// Sonne aus Süden (Garten-Seite, -z), scheint durchs Südfenster ins Wohnzimmer
const LDIR = new THREE.Vector3(-22, 52, -44).normalize(), LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
const SKY = new THREE.Color('#bfe0f0'), SKYN = new THREE.Color('#2c3d63');
const FURN_KEYS = ['kist', 'rug', 'arm', 'shelf', 'chair', 'desk'];
const FURN_IDX = { desk: 0, chair: 1, shelf: 2, arm: 3, kist: 4, rug: 5 };
const DOORPT = [-0.25, 1.05];

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }
const vis = (m, k) => { m.visible = k > 0.03; return m.visible; };

export function apply(s) {
  const t = s.time, tf = s.tf;
  // Karton (Einzug)
  O.box.visible = !!s.box; O.boxFlaps.forEach(f => f.rotation.x = smooth(s.boxFlaps) * 2.0);
  O.box2.visible = !!s.box2; O.box2.position.set(1.15, FY + 0.004, 2.0); O.box2.rotation.y = 0; O.box2Flaps.forEach(f => f.rotation.x = smooth(s.box2Flaps) * 2.0);
  // Wasserschüssel
  if (vis(O.bowlW, s.bowlW)) O.bowlW.scale.setScalar(pop(s.bowlW));
  // Sandbad
  if (vis(O.sbBase, s.sbBase)) O.sbBase.scale.set(pop(s.sbBase), 1, pop(s.sbBase));
  if (vis(O.sbWall, s.sbWall)) O.sbWall.scale.set(1, Math.max(0.001, smooth(s.sbWall)), 1);
  if (vis(O.sbRim, s.sbRim)) O.sbRim.scale.setScalar(pop(s.sbRim));
  O.sbSand.visible = s.sand > 0.01; O.sbSand.scale.y = Math.max(0.001, 0.08 * smooth(s.sand));
  O.sbStream.visible = !!s.stream; O.sbBag.visible = s.bag > 0.02; O.sbBag.position.y = 0.82 + (1 - smooth(s.bag)) * 0.6; O.sbBag.rotation.z = 0.2 + 1.9 * smooth(s.bagTilt); if (s.stream) { const top = 0.021 + 0.08 * smooth(s.sand); O.sbStream.position.y = (top + 0.74) / 2; O.sbStream.scale.y = 0.74 - top; O.sbStream.position.x = 0.04 * Math.sin(tf * 3); }
  // Thermometer
  O.thermoBar.scale.y = 0.42 * clamp01(s.thermo);
  // Möbel ausräumen: rutschen zur Tür und werden kleiner
  O.furn.forEach((g, i) => { const key = Object.keys(FURN_IDX).find(k => FURN_IDX[k] === i); const u = s.furn[FURN_KEYS.indexOf(key)] ?? 0;
    g.visible = u < 0.98; if (!g.visible) return; const p0 = g.userData.p0, su = smooth(u);
    g.position.set(lerp(p0[0], DOORPT[0], su), p0[1] + Math.sin(u * Math.PI) * 0.06, lerp(p0[2], DOORPT[1], su)); g.scale.setScalar(Math.max(0.001, 1 - 0.9 * smooth(clamp01((u - 0.35) / 0.65)))); g.rotation.y = g.userData.ry + su * 0.6; });
  // Granit
  O.gran.forEach((m, k) => { if (vis(m, s.gran[k])) { m.scale.set(pop(s.gran[k]), 1, pop(s.gran[k])); } });
  // kleiner Käfig
  O.cage.visible = !!s.cage; if (s.cage) { O.cageBars.visible = s.cageBars > 0.02; O.cageBars.scale.y = Math.max(0.001, smooth(s.cageBars)); O.cage.scale.setScalar(Math.max(0.001, 0.3 + 0.7 * smooth(s.cageTray))); O.cage.visible = s.cageTray > 0.02; }
  // Gehege
  O.tray.forEach((m, k) => { if (vis(m, s.tray[k])) { const k2 = pop(s.tray[k]); if (k < 2) m.scale.set(k2, 1, 1); else m.scale.set(1, 1, k2); } });
  O.posts.forEach((m, k) => { if (vis(m, s.posts[k])) m.scale.set(1, Math.max(0.001, smooth(s.posts[k])), 1); });
  const H = G.h - 0.15;
  O.gWalls.forEach((m, k) => { m.visible = s.walls[k] > 0.02; m.scale.y = Math.max(0.001, smooth(s.walls[k])); });
  O.gFront.forEach((m, k) => { m.visible = s.front[k] > 0.02; m.scale.y = Math.max(0.001, smooth(s.front[k])); });
  O.gDoor.visible = s.door > 0.02; O.gDoor.scale.y = Math.max(0.001, smooth(s.door)); O.gDoor.rotation.y = -smooth(s.doorOpen) * 1.7;
  O.gRoof.visible = s.roof > 0.02; O.gRoof.userData.y0 ??= O.gRoof.position.y; O.gRoof.position.y = O.gRoof.userData.y0 + (1 - smooth(s.roof)) * 0.5;
  O.etagen.forEach((g, k) => { if (vis(g, s.etagen[k])) g.scale.set(Math.max(0.001, pop(s.etagen[k])), 1, 1); });
  O.sprung.forEach((g, k) => { if (vis(g, s.sprung[k])) g.scale.setScalar(pop(s.sprung[k])); });
  if (vis(O.sb2, s.sb2)) O.sb2.scale.setScalar(pop(s.sb2));
  O.divider.visible = !!s.dividerVis; O.divider.userData.y0 ??= O.divider.position.y; O.divider.position.y = O.divider.userData.y0 + smooth(s.divider) * (H + 0.2); O.divider.scale.y = Math.max(0.001, 1 - smooth(s.divider) * 0.95);
  O.branches.forEach((g, k) => { if (vis(g, s.branches[k])) g.userData.inner.scale.set(1, 1, Math.max(0.001, smooth(s.branches[k]))); });
  O.bridge.forEach((m, k) => { if (vis(m, s.bridge[k])) m.scale.set(pop(s.bridge[k]), 1, pop(s.bridge[k])); });
  O.bridgeRails.forEach(m => { if (vis(m, s.rails)) m.scale.set(1, Math.max(0.001, smooth(s.rails)), 1); });
  if (vis(O.hutBase, s.hutBase)) O.hutBase.scale.set(pop(s.hutBase), 1, pop(s.hutBase));
  O.hutWalls.forEach((m, k) => { if (vis(m, s.hutWalls[k])) m.scale.set(1, Math.max(0.001, smooth(s.hutWalls[k])), 1); });
  O.hutRoof.visible = s.hutRoof > 0.02; O.hutRoof.position.y = 0.02 + 0.3 + (1 - smooth(s.hutRoof)) * 0.35;
  // Gitter vorne/seitlich ausblenden, wenn die Kamera direkt davor ist (Gitter vor der Linse sieht schlecht aus)
  { const c = s.cam.pos, tg = s.cam.target, near = (s.cam.dist || 3) < 1.3;
    const tIn = tg[0] > G.x0 && tg[0] < G.x1 && tg[2] > G.z0 && tg[2] < G.z1;
    if (tIn && near && c[0] < G.x0) { O.gFront.forEach(m => m.visible = false); O.gDoor.visible = false; }
    if (tIn && near && c[2] < G.z0) O.gWalls[1].visible = false;
    if (tIn && near && c[2] > G.z1) O.gWalls[2].visible = false;
    if (tIn && near && c[1] > FYG + G.h) O.gRoof.visible = false; }
  // Kabelkanal + Parcours
  O.ducts.forEach((g, k) => { const u = s.ducts[k]; g.visible = u > 0.02; g.scale.set(1, 1, Math.max(0.001, u)); });
  if (vis(O.ramp, s.ramp)) O.ramp.scale.set(1, 1, Math.max(0.001, smooth(s.ramp)));
  for (const [kk, st] of [[O.k1, s.k1], [O.k2, s.k2]]) { kk.visible = st[0] > 0.02; if (!kk.visible) continue; kk.children[0].scale.set(pop(st[0]), 1, pop(st[0]));
    kk.userData.walls.forEach(w => { w.visible = st[1] > 0.02; w.scale.y = Math.max(0.001, smooth(st[1])); }); const l = kk.userData.lid; l.visible = st[2] > 0.02; l.position.y = 0.02 + 0.26 + 0.002 + (1 - smooth(st[2])) * 0.3; }
  if (vis(O.tube, s.tube)) O.tube.scale.set(pop(s.tube), pop(s.tube), Math.max(0.001, smooth(s.tube)));
  if (vis(O.plank, s.plank)) O.plank.scale.set(1, 1, Math.max(0.001, smooth(s.plank)));
  // Chinchillas
  const cd = s.cam.dist || 1;
  poseChin(O.ch, s.a, cd); poseChin(O.ch2, s.b, cd);
  // Licht: Tag / Abend innen / Nacht außen
  const night = s.night;
  O.sun.intensity = night ? 0.0 : 0.42 * Math.PI;
  O.amb.intensity = (night === 2 ? 0.55 : night === 1 ? 0.6 : 0.62) * Math.PI;
  const lampOn = night ? 1 : 0;
  O.ceilLamps.forEach(m => m.material.emissive.set(lampOn ? '#ffd88a' : '#000000'));
  O.floorShade.material.emissive.set(lampOn ? '#ffcf70' : '#000000');
  (O.lampGMesh ||= (() => { const l = []; scene.traverse(o => { if (o.isMesh && o.userData.lineGroup === 'm_lampG') l.push(o); }); return l; })()).forEach(m => m.material.emissive.set(night === 2 ? '#ffe9a0' : '#000000'));
  scene.background.copy(night === 2 ? SKYN : SKY);
  const ct = s.cam.target;
  const half = [0.6, 1, 1.6, 3, 4.5, 6, 9, 13, 20, 30, 45, 70].find(h => h >= (s.cam.dist || 3) * 1.1) || 70;
  { const texel = 2 * half / 2048, d = LDIR, a = LU, b = LV;
    const pu = Math.round((ct[0] * a.x + ct[1] * a.y + ct[2] * a.z) / texel) * texel, pv = Math.round((ct[0] * b.x + ct[1] * b.y + ct[2] * b.z) / texel) * texel;
    const pd = ct[0] * d.x + ct[1] * d.y + ct[2] * d.z;
    const c = new THREE.Vector3().addScaledVector(a, pu).addScaledVector(b, pv).addScaledVector(d, pd);
    O.sun.position.copy(c).addScaledVector(d, 90); O.sun.target.position.copy(c); }
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 30, far: 160 }); O.sun.shadow.camera.updateProjectionMatrix();
  if (night === 2) { E.post.uniforms.grade.value.set(0.52, 0.58, 0.82); E.post.uniforms.gradeAdd.value.set(0.0, 0.01, 0.05); }
  else if (night === 1) { E.post.uniforms.grade.value.set(0.86, 0.76, 0.7); E.post.uniforms.gradeAdd.value.set(0.03, 0.0, 0.0); }
  else { E.post.uniforms.grade.value.set(1, 1, 1); E.post.uniforms.gradeAdd.value.set(0.01, 0.005, -0.005); }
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
export function drawOverlay(g, s) {
  const tf = s.tf, sc = OUT_H / 1920;
  const puffs = (pos, col, n, spread, rise = 260, size = 22) => { const p = project(pos); if (p[2] > 1) return; const cd = Math.max(0.3, s.cam.dist || 1), k2 = Math.min(1.6, 0.8 / cd);
    for (let k = 0; k < n; k++) { const u = (tf * 0.9 + k / n) % 1, a = k * 2.4;
      g.globalAlpha = Math.sin(u * Math.PI) * 0.85; g.fillStyle = col; g.strokeStyle = '#1a1a21'; g.lineWidth = 5;
      const x = p[0] + Math.cos(a) * spread * (0.3 + u) * k2, y = p[1] - u * rise * k2 + Math.sin(a) * 20 * k2;
      g.beginPath(); g.arc(x, y, (size * (0.6 + u)) * k2 + 4, 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1; };
  if (s.dust) puffs([s.a.x, s.a.y + 0.12, s.a.z], '#d9c9a8', 7, 120);
  if (s.sandFly) puffs([SAND.x, FY + 0.2, SAND.z], '#f3e3b8', 9, 150, 300, 18);
  if (s.noWater > 0) { const p = project([BOWLW.x, FY + 0.12, BOWLW.z]); if (p[2] < 1) { const r = 150 * easeOutBack(s.noWater) * Math.min(1.4, 1.2 / Math.max(0.5, s.cam.dist || 1));
    g.save(); g.lineCap = 'round'; for (const [w, c] of [[44, '#1a1a21'], [26, '#ff4b4b']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0] - r, p[1] - r); g.lineTo(p[0] + r, p[1] + r); g.moveTo(p[0] + r, p[1] - r); g.lineTo(p[0] - r, p[1] + r); g.stroke(); } g.restore(); } }
  if (s.sunRays) { const x = 860, y = 300, r = 80; g.save(); g.fillStyle = '#ffd34d'; g.strokeStyle = '#1a1a21'; g.lineWidth = 10; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + tf * 0.6; g.lineCap = 'round'; for (const [w, c] of [[24, '#1a1a21'], [12, '#ffd34d']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + Math.cos(a) * (r + 22), y + Math.sin(a) * (r + 22)); g.lineTo(x + Math.cos(a) * (r + 62), y + Math.sin(a) * (r + 62)); g.stroke(); } } g.restore(); }
  if (s.zzz) { for (const c of [s.a, s.b]) { const p = project([c.x, c.y + 0.15, c.z]); if (p[2] < 1) for (let k = 0; k < 3; k++) { const u = (tf * 0.5 + k / 3 + (c === s.b ? 0.5 : 0)) % 1; g.globalAlpha = Math.sin(u * Math.PI); outlined(g, 'z', p[0] + 30 + u * 70, p[1] - 50 - u * 170, 50 + u * 36, '#ffffff', '#1a1a21'); } } g.globalAlpha = 1; }
  if (s.title > 0) {   // Hook-Titel
    const u = s.titleK ?? 1, k = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);   // ruhiges Aufploppen wie die Untertitel
    g.save(); g.globalAlpha = s.title; g.translate(OUT_W / 2, 380); g.scale(k, k); g.translate(-OUT_W / 2, -380);
    outlined(g, 'Dein Chinchilla braucht', OUT_W / 2, 250, 66, '#ffffff', '#1a1a21');
    outlined(g, 'KEIN', OUT_W / 2, 380, 160, '#ff4b4b', '#1a1a21');
    outlined(g, 'Wasser', OUT_W / 2, 515, 100, '#7fd0ff', '#1a1a21');
    g.restore(); g.globalAlpha = 1;
  }
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc2 = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc2, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 64 * sc2, 42 * sc2, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.count > 0) {
    outlined(g, `${Math.round(60 * s.count)} Haare`, OUT_W / 2, 400, 140 * (0.85 + 0.15 * s.count), '#ffc531', '#1a1a21');
    outlined(g, 'aus einer Wurzel', OUT_W / 2, 520, 62, '#ffffff', '#1a1a21');
  }
  if (s.you > 0) { g.globalAlpha = s.you; outlined(g, 'du: höchstens 3', OUT_W / 2, 640, 70 * (0.85 + 0.15 * s.you), '#7fd0ff', '#1a1a21'); g.globalAlpha = 1; }
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['flauschige Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 80 : 100) * k, cc, '#1a1a21'));
    g.globalAlpha = 1;
    plusButton(g, OUT_W / 2, OUT_H * 0.11 + 3 * 112 + 30, clamp01((s.tf - toNew(END_T) - 0.28) / 0.45), s.tf);
  }
  if (s.sub) {   // Untertitel: subtiles Aufploppen (Nils 09.12.: Start ~84 %, ≤2 % Überschwinger, Drehung < 1°, 0,07 s einblenden)
    const u = s.subU, sc3 = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u), rot = 1.0 * Math.exp(-11 * u) * Math.sin(19 * u) * Math.PI / 180;
    g.save(); g.globalAlpha = Math.min(1, u / 0.07); g.translate(OUT_W / 2, OUT_H * 0.7); g.rotate(rot); g.scale(sc3, sc3);
    outlined(g, s.sub, 0, 0, 72, '#ffffff', '#1a1a21'); g.restore(); g.globalAlpha = 1;
  }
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
