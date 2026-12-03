import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildRoom, poseRabbit, SUN_DAY, SUN_SUMMER, G, GC, FL, CAGE } from './kan.js';
import { stateAt, DURATION, SHOTS, HOPS, focusPos, END_T } from './kan_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
const O = buildRoom(scene);
const BG_DAY = new THREE.Color('#bfe0f0'), BG_SUM = new THREE.Color('#cfe7ee');
const LAWN_SUM = new THREE.Color('#f2ecc0'), WHITE = new THREE.Color('#ffffff');
const Rr = (x, a, b) => smooth((x - a) / (b - a));
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const bounce = x => { x = clamp01(x); const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }

function grow(p, k) { p.scale.y = Math.max(0.001, easeOutBack(k)); p.visible = k > 0.001; }
function houseAnim(H, k) {
  H.root.visible = k > 0.001;
  const f = pop(Rr(k, 0, 0.1)); H.floor.scale.set(f, 1, f); H.straw.scale.set(f, 1, f);
  H.walls.forEach((w, i) => grow(w, Rr(k, 0.1 + i * 0.1, 0.24 + i * 0.1)));
  const rk = Rr(k, 0.55, 0.72); H.roof.position.y = 0.01 + H.dims.Hh + (1 - rk) * 0.35; H.roof.visible = rk > 0.001;
  const dk = Rr(k, 0.75, 0.97);
  H.doorPieces.forEach((p, i) => { p.visible = dk < 0.995 && H.walls[i ? 3 : 1].scale.y > 0.98; p.rotation.x = dk * 1.5; p.position.y = -dk * dk * 0.004; });
  H.straw.visible = k > 0.5;
}
function boxAnim(B, k) {
  B.root.visible = k > 0.001;
  const f = pop(Rr(k, 0, 0.12)); B.floor.scale.set(f, 1, f);
  B.walls.forEach((w, i) => grow(w, Rr(k, 0.12 + i * 0.1, 0.3 + i * 0.1)));
  const sk = Rr(k, 0.62, 1); B.soil.visible = sk > 0.001; B.soil.scale.y = Math.max(0.05, 1 + sk * 5.5); B.soil.position.y = 0.012 + B.soil.scale.y * 0.01;
}
function placeRabbit(o, A, extraScale = 1) {
  o.visible = A.visible !== false; o.position.set(A.x, A.y, A.z); o.rotation.y = A.rot; o.scale.setScalar(extraScale); poseRabbit(o, A);
}

export function apply(s) {
  const t = s.time;
  O.panels.forEach((p, i) => grow(p, s.panels[i]));
  O.area.material.opacity = 0.36 * s.area; O.area.visible = s.area > 0.01;
  // rug unrolls along +x; the roll shrinks as it goes
  const rk = s.rug, L = O.RUG.L;
  O.rug.visible = rk > 0.002; O.rugPivot.scale.x = Math.max(0.001, rk);
  const rr = lerp(0.085, 0.012, rk);
  O.rugRoll.visible = rk > 0.0 && rk < 0.999; O.rugRoll.scale.set(rr, 1, rr); O.rugRoll.position.set(O.RUG.x0 + L * rk, 0.003 + rr + 0.004, GC.z);
  O.rugRoll.rotation.set(Math.PI / 2, rk * 18, 0);
  O.scratch.visible = s.scratch > 0.001; O.scratch.scale.setScalar(0.3 + 0.7 * s.scratch); O.scratch.material.opacity = s.scratch;
  O.water.visible = s.bowls[0] > 0.001; O.water.scale.setScalar(0.6 * pop(s.bowls[0]));
  O.napf.visible = s.bowls[1] > 0.001; O.napf.scale.setScalar(0.6 * pop(s.bowls[1]));
  O.greens.visible = s.greens > 0.02; O.greens.scale.set(s.greens, Math.max(0.05, s.greens), s.greens);
  O.copper.visible = s.copper > 0;
  O.spark.visible = s.spark > 0 && Math.sin(t * 40) > -0.2; O.spark.scale.setScalar(0.5 + 0.25 * Math.abs(Math.sin(t * 23))); O.spark.rotation.z = t * 3;
  O.chan.forEach(([p, ax], i) => { const k = s.chan[i]; p.visible = k > 0.001; p.scale.set(ax === 'x' ? Math.max(0.001, k) : 1, ax === 'y' ? Math.max(0.001, k) : 1, ax === 'z' ? Math.max(0.001, k) : 1); });
  houseAnim(O.house, s.house);
  boxAnim(O.box, s.box);
  O.raufe.visible = s.raufe > 0.001; O.raufe.position.y = (1 - smooth(s.raufe)) * 0.7;
  O.hay.visible = s.hay > 0.001; O.hay.scale.setScalar(pop(s.hay));
  O.plate.visible = s.plate >= 0; if (s.plate >= 0) O.plate.position.y = FL + (1 - bounce(s.plate)) * 0.45;
  // cage: pops in, later lifts away
  O.cage.visible = s.cage >= 0 && s.cage < 1.995;
  if (s.cage >= 0) { const p = s.cage <= 1 ? pop(s.cage) : 1, l = s.cage > 1 ? smooth(s.cage - 1) : 0; O.cage.scale.setScalar(p); O.cage.position.set(CAGE.x + l * 0.5, 0.004 + l * 1.8, CAGE.z); O.cage.rotation.z = -l * 0.3; }
  // blind, thermometer, sun beam
  const bl = lerp(0.04, O.BLIND_FULL, smooth(s.blind));
  O.blindCloth.scale.y = bl; O.blindCloth.position.y = -bl / 2; O.blindBar.position.y = -bl;
  O.thermoBar.scale.y = s.thermo;
  O.beamMat.opacity = 0.2 * s.summer * (1 - smooth(s.blind)); O.beam.visible = O.beamMat.opacity > 0.005;
  // rabbits
  placeRabbit(O.k1, s.k1);
  placeRabbit(O.k2, s.k2, pop(s.k2pop)); O.k2.visible = O.k2.visible && s.k2pop > 0.001;
  poseRabbit(O.wild, { tm: t, sniff: 1, earsBack: 0.2 });
  // dig particles in front of rabbit 1
  const digging = s.k1.dig > 0 && s.k1.visible !== false;
  if (!O.soilMats) O.soilMats = O.parts.map(m => m.material);
  O.parts.forEach((m, i) => {
    m.visible = digging; if (!digging) return;
    const [a, b, c] = m.userData.seed, ph = (t * 2.2 + a) % 1, k = s.k1, dir = k.rot + Math.PI + (b - 0.5) * 1.6;
    const sx = k.x + Math.sin(k.rot) * 0.1, sz = k.z + Math.cos(k.rot) * 0.1, d = ph * (0.18 + c * 0.2);
    m.position.set(sx + Math.sin(dir) * d, k.y + 0.02 + Math.sin(Math.PI * ph) * (0.1 + 0.08 * c), sz + Math.cos(dir) * d);
    m.material = s.digColors === 'soil' ? O.soilMats[i] : O.fluffM;
  });
  // sun / season
  const su = s.summer, dark = smooth(s.blind) * su;
  O.sun.position.set(...(su ? SUN_SUMMER : SUN_DAY));
  O.sun.intensity = (su ? 0.8 - 0.3 * dark : 0.42) * Math.PI; O.amb.intensity = (su ? 0.44 - 0.04 * dark : 0.62) * Math.PI; O.sun.color.set(su ? '#fff0d0' : '#fff6e8');
  O.lawnMat.color.copy(WHITE).lerp(LAWN_SUM, su * 0.6);
  E.post.uniforms.grade.value.set(1 - 0.06 * dark, 1 - 0.06 * dark, 1 - 0.04 * dark);
  E.post.uniforms.gradeAdd.value.set(su * 0.04, su * 0.022, -su * 0.03);
  scene.background = su ? BG_SUM : BG_DAY;
  camera.position.set(...s.cam.pos); camera.fov = s.cam.fov; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
}

// ---------- 2D overlay ----------
function project(v) { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H, p.z]; }
function outlined(g, text, x, y, size, fill, stroke, weight = 800) {
  g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
}
function hopArcs(g, k) {
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const u = clamp01(k - i); if (u <= 0) continue;
    const [a, b] = [HOPS[i], HOPS[i + 1]], N = 24, pts = [];
    for (let j = 0; j <= N * u; j++) { const f = j / N; pts.push(project([lerp(a[0], b[0], f), 0.03 + Math.sin(Math.PI * f) * 0.28, a[1]])); }
    if (pts.length < 2) continue;
    for (const [w, c] of [[16, '#1a1a21'], [8, '#ffc531']]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(c === '#ffc531' ? [22, 16] : []); g.beginPath(); pts.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
    g.setLineDash([]);
    if (u >= 1) { const [x, y] = project([(a[0] + b[0]) / 2, 0.42, a[1]]); outlined(g, '80 cm', x, y, 40, '#ffc531', '#1a1a21'); }
  }
  g.restore();
}
function clockIcon(g, k, t) {
  const x = 540, y = 470, r = 95 * easeOutBack(k);
  g.save(); g.globalAlpha = Math.min(1, k * 1.4);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1a1a21'; g.lineWidth = 14; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.lineCap = 'round'; const a1 = t * 9, a2 = t * 0.75;
  g.lineWidth = 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a1) * r * 0.75, y - Math.cos(a1) * r * 0.75); g.stroke();
  g.lineWidth = 13; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a2) * r * 0.5, y - Math.cos(a2) * r * 0.5); g.stroke();
  g.restore();
  if (k > 0.5) outlined(g, '+ ein paar Stunden', x, y + 150, 46, '#ffc531', '#1a1a21');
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
  if (s.hops >= 0) hopArcs(g, s.hops);
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 56 * sc, 36 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.clock > 0) clockIcon(g, s.clock, s.clockT);
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['flauschige Bewohner', '#ffc531']].forEach(([txt, c], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 84 : 100) * k, c, '#1a1a21'));
    g.globalAlpha = 1;
    plusButton(g, OUT_W / 2, OUT_H * 0.11 + 3 * 112 + 30, clamp01((s.time - END_T - 0.28) / 0.45), s.time);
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
const words = await (await fetch('words_v2.json')).json();            // timeline is authored in these (raw) times
const words2 = await (await fetch('words_cut_v2.json')).json();       // tight cut (cutvo2)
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
// still in old (raw) time: TD.oldAt(t)
function oldAt(t) { return renderState(stateAt(t, baseState(), words), 0, 'image/jpeg', 0.9); }
function view(t, pos, target, fov = 40) { const s = stateAt(t, baseState(), words); s.cam = { pos, target, fov }; s.labels = []; s.sub = ''; s.endCard = 0; return renderState(s, 0, 'image/jpeg', 0.9); }
window.TD = { baseState, renderState, apply, O, E, frameAt, oldAt, view, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS, focusPos };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true;
