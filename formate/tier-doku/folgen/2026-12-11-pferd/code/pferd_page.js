import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildWorld, poseHorse, STALL } from './pferd.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, toNew, headPos } from './pferd_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '2'), linePx: 5 });
const { scene, camera } = E;
camera.far = 420; camera.near = 0.05;
const O = buildWorld(scene);
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const LDIR0 = new THREE.Vector3(-22, 52, -44).normalize();
const SKY = new THREE.Color('#bfe0f0'), SKYR = new THREE.Color('#a9b4bf');
const RAMP_DOWN = -(Math.PI / 2 + 0.242);

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }
const vis = (m, k) => { m.visible = k > 0.03; return m.visible; };
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };

export function apply(s) {
  const t = s.time, tf = s.tf;
  O.ramp.rotation.x = RAMP_DOWN * smooth(s.ramp);
  // Puppenhaus-Schnitt: Dach der Box weg, wenn die Kamera von oben hineinschaut
  { const c = s.cam.pos; O.boxRoof.visible = !(c[1] > 4 && c[0] > -7 && c[0] < 1 && c[2] > 8 && c[2] < 17 && s.cam.target[2] > 9); }
  // Matsch + Pfützen (unter dem Kies weg)
  O.mud.visible = s.mud > 0.02 && s.kies < 0.3;
  O.mudSpots.forEach((m, k) => { const u = clamp01(s.mud * 1.4 - k * 0.1); m.scale.set(Math.max(0.001, m.userData.s[0] * u), Math.max(0.001, m.userData.s[1] * u), 1); });
  O.puddles.forEach(m => { const u = s.puddle; m.visible = u > 0.03; m.scale.set(Math.max(0.001, m.userData.s[0] * u), Math.max(0.001, m.userData.s[1] * u), 1); });
  if (vis(O.hayPile, s.hayPile)) O.hayPile.scale.set(0.65 * pop(Math.min(1, s.hayPile * 1.3)), Math.max(0.001, 0.35 * s.hayPile), 0.5 * pop(Math.min(1, s.hayPile * 1.3)));
  // Kies / Sand
  O.kies.visible = s.kies > 0.01; O.kies.scale.y = Math.max(0.001, 0.06 * s.kies);
  O.sand.visible = s.sand > 0.01; O.sand.scale.y = Math.max(0.001, 0.04 * s.sand);
  // Paddock-Zaun: Pfosten der Reihe nach, dann Bretter
  const nP = O.pPosts.length; O.pPosts.forEach((m, k) => { const u = clamp01((s.pPosts * (nP + 3) - k) / 3); m.visible = u > 0.02; m.scale.y = Math.max(0.001, smooth(u)); });
  const nR = O.pRails.length; O.pRails.forEach((m, k) => { const u = clamp01((s.pRails * (nR / 2 + 2) - Math.floor(k / 2)) / 2); m.visible = u > 0.02; m.scale.z = Math.max(0.001, m.userData.len * smooth(u)); });
  O.gate.visible = s.gate > 0.02; O.gate.scale.y = Math.max(0.001, smooth(s.gate)); O.gate.rotation.y = -Math.PI / 2 * smooth(s.gateOpen) * 0.95;
  // Offenstall
  O.found.visible = s.found > 0.02; O.found.scale.set(Math.max(0.001, pop(s.found)), 1, Math.max(0.001, pop(s.found)));
  O.sPosts.forEach((m, k) => sy(m, s.sPosts[k]));
  O.backPlanks.forEach((m, k) => { m.visible = s.back[k] > 0.02; m.scale.set(1, Math.max(0.001, pop(s.back[k])), 1); });
  const nS = O.sidePlanks.length / 2; O.sidePlanks.forEach((m, k) => { const kk = Math.min(5, k % (nS)); const u = k % nS === nS - 1 ? s.beams : s.back[kk]; m.visible = u > 0.02; m.scale.set(1, Math.max(0.001, pop(u)), 1); });
  O.frontWall.forEach(m => sy(m, s.back[3]));
  O.beams.forEach(m => { m.visible = s.beams > 0.02; m.scale.set(Math.max(0.001, smooth(s.beams)), 1, 1); });
  O.roof.visible = s.roof > 0.02; O.roof.userData.y0 ??= O.roof.position.y; O.roof.position.y = O.roof.userData.y0 + (1 - smooth(s.roof)) * 2.5;
  O.straw.visible = s.straw > 0.01; O.straw.scale.y = Math.max(0.001, 0.28 * smooth(s.straw));
  // Heuraufe
  O.raufe.visible = s.rBase > 0.02;
  O.rBase.scale.set(pop(s.rBase), 1, pop(s.rBase));
  O.rPosts.forEach((m, k) => sy(m, s.rPosts[k]));
  O.rHay.visible = s.rHay > 0.01; O.rHay.scale.y = Math.max(0.001, 1.05 * s.rHay);
  O.rRoof.visible = s.rRoof > 0.02; O.rRoof.userData.y0 ??= O.rRoof.position.y; O.rRoof.position.y = O.rRoof.userData.y0 + (1 - smooth(s.rRoof)) * 1.4;
  O.rNet.forEach((m, k) => sy(m, s.rNet[k]));
  // Eimer + Trog
  O.bucket.visible = s.bucket > 0.02; O.bucket.scale.setScalar(pop(s.bucket)); O.bucketW.position.y = 0.03 + 0.29 * s.bucketW; O.bucketW.visible = s.bucketW > 0.02;
  O.trogLegs.forEach(m => sy(m, s.trogLegs));
  O.trog.visible = s.trog > 0.02; O.trog.scale.setScalar(pop(s.trog));
  O.pipe.visible = s.pipe > 0.02; O.pipe.scale.set(1, 1, Math.max(0.001, smooth(s.pipe)));
  O.trogW.visible = s.trogW > 0.02; O.trogW.scale.y = Math.max(0.001, 0.27 * s.trogW); O.float.position.y = 0.06 + 0.24 * s.trogW;
  // Weide
  const L = O.weideLen;
  O.wPosts.forEach(m => { const u = clamp01((s.wPosts * (L + 8) - m.userData.d) / 8); m.visible = u > 0.02; m.scale.y = Math.max(0.001, smooth(u)); });
  O.wBands.forEach(m => { const u = clamp01((s.wBands * L - m.userData.a) / m.userData.L); m.visible = u > 0.002; m.scale.z = Math.max(0.001, m.userData.L * u); });
  O.wBeams.forEach((m, k) => { m.visible = s.wBeams[k] > 0.02; m.scale.set(pop(s.wBeams[k]), 1, pop(s.wBeams[k])); });
  O.wSand.visible = s.wSand > 0.01; O.wSand.scale.y = Math.max(0.001, 0.16 * s.wSand);
  O.trail.forEach(m => { m.visible = s.trail > 0 && m.userData.d < s.trail; });
  // Pferde
  poseHorse(O.hA, s.a); poseHorse(O.hB, s.b);
  // Licht: Sonne / Regen / Zeitraffer (Sonne wandert)
  const rain = s.rain;
  O.sun.intensity = (rain ? 0.12 : 0.42) * Math.PI;
  O.amb.intensity = (rain ? 0.6 : 0.62) * Math.PI;
  scene.background.copy(rain ? SKYR : SKY);
  const ang = (s.timelapse - 0.5) * 1.6;
  const LDIR = LDIR0.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
  const LU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LDIR).normalize(), LV = new THREE.Vector3().crossVectors(LDIR, LU).normalize();
  const ct = s.cam.target;
  const half = [1, 1.6, 3, 4.5, 6, 9, 13, 20, 30, 45, 70].find(h => h >= (s.cam.dist || 3) * 1.1) || 70;
  { const texel = 2 * half / 2048, d = LDIR, a = LU, b = LV;
    const pu = Math.round((ct[0] * a.x + ct[1] * a.y + ct[2] * a.z) / texel) * texel, pv = Math.round((ct[0] * b.x + ct[1] * b.y + ct[2] * b.z) / texel) * texel;
    const pd = ct[0] * d.x + ct[1] * d.y + ct[2] * d.z;
    const c = new THREE.Vector3().addScaledVector(a, pu).addScaledVector(b, pv).addScaledVector(d, pd);
    O.sun.position.copy(c).addScaledVector(d, 120); O.sun.target.position.copy(c); }
  Object.assign(O.sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 40, far: 220 }); O.sun.shadow.camera.updateProjectionMatrix();
  if (rain) { E.post.uniforms.grade.value.set(0.84, 0.88, 0.95); E.post.uniforms.gradeAdd.value.set(0.0, 0.01, 0.03); }
  else if (s.timelapse > 0) { const k = Math.sin(s.timelapse * Math.PI); E.post.uniforms.grade.value.set(1, 1 - 0.06 * (1 - k), 1 - 0.12 * (1 - k)); E.post.uniforms.gradeAdd.value.set(0.02 * (1 - k), 0.005, -0.005); }
  else { E.post.uniforms.grade.value.set(1, 1, 1); E.post.uniforms.gradeAdd.value.set(0.01, 0.005, -0.005); }
  const cd = s.cam.dist || 5;
  camera.position.set(...s.cam.pos); camera.fov = s.cam.fov; camera.near = cd < 2.5 ? 0.03 : (cd > 20 ? 0.6 : cd > 6 ? 0.3 : 0.12); camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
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
// Regen: statisches Muster, fällt gleichmäßig (Schnitt-Zeit), kein Zufall pro Bild
const DROPS = Array.from({ length: 140 }, (_, i) => [((i * 97.13) % 1) , ((i * 0.6180339) % 1), 0.7 + ((i * 37.7) % 1) * 0.6]);
export function drawOverlay(g, s) {
  const tf = s.tf;
  if (s.rain) { g.save(); g.strokeStyle = 'rgba(235,242,255,0.55)'; g.lineCap = 'round';
    for (const [x0, y0, sp] of DROPS) { const y = ((y0 + tf * 1.3 * sp) % 1) * (OUT_H + 160) - 80, x = x0 * (OUT_W + 200) - 100 - (y / OUT_H) * 60; g.lineWidth = 5 * sp; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 14 * sp, y + 70 * sp); g.stroke(); }
    g.restore(); }
  if (s.zzz) { const c = s.b; const p = project(headPos(c)); if (p[2] < 1) for (let k = 0; k < 3; k++) { const u = (tf * 0.5 + k / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); outlined(g, 'z', p[0] + 30 + u * 70, p[1] - 50 - u * 170, 54 + u * 36, '#ffffff', '#1a1a21'); } g.globalAlpha = 1; }
  if (s.title > 0) {   // Hook-Titel: ruhiges Aufploppen wie die Untertitel
    const u = s.titleK ?? 1, k = 1 - 0.16 * Math.exp(-13 * u) * Math.cos(17 * u);
    g.save(); g.globalAlpha = s.title; g.translate(OUT_W / 2, 380); g.scale(k, k); g.translate(-OUT_W / 2, -380);
    outlined(g, 'Dein Pferd braucht', OUT_W / 2, 250, 72, '#ffffff', '#1a1a21');
    outlined(g, 'KEINE', OUT_W / 2, 385, 160, '#ff4b4b', '#1a1a21');
    outlined(g, 'Box', OUT_W / 2, 525, 110, '#ffc531', '#1a1a21');
    g.restore(); g.globalAlpha = 1;
  }
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc2 = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc2, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 64 * sc2, 42 * sc2, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['wiehernde Bewohner', '#ffc531']].forEach(([txt, cc], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 80 : 100) * k, cc, '#1a1a21'));
    g.globalAlpha = 1;
    plusButton(g, OUT_W / 2, OUT_H * 0.11 + 3 * 112 + 30, clamp01((s.tf - toNew(END_T) - 0.28) / 0.45), s.tf);
  }
  if (s.sub) {   // Untertitel: subtiles Aufploppen (Nils 09.12.)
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
