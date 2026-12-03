import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildRoom, poseBetta, SUN_DAY, TANK, BETTA_S } from './fisch.js';
import { stateAt, DURATION, SHOTS, focusPos, END_T, R as RT, toNew } from './fisch_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
const O = buildRoom(scene);
const BG_DAY = new THREE.Color('#bfe0f0'), BG_NIGHT = new THREE.Color('#1f2747');
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const Rr = (x, a, b) => smooth((x - a) / (b - a));
const W_CLEAR = new THREE.Color('#86cde9'), W_CLOUD = new THREE.Color('#e4eef0'), W_COLD = new THREE.Color('#86b8f2'), W_DIRT = new THREE.Color('#a89a6a'), W_YEL = new THREE.Color('#d6d38a'), W_GREEN = new THREE.Color('#b9dc8e');
const LAMP_ON = new THREE.Color('#fff6c8'), LAMP_OFF = new THREE.Color('#b8bcc4');
const T = TANK, W_BASE = T.GRAV - 0.006, WATER_H = T.WATER - W_BASE;

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }

function placeFish(o, A, miniK = 1) {
  o.visible = A.visible !== false; o.position.set(A.x, A.y, A.z); o.rotation.y = A.rot; poseBetta(o, A);
  o.scale.setScalar(BETTA_S);
  if (A.mini) {   // fish lives in the small starter tank: shrinks away together with it
    const r = O.mini.root.position; o.position.set(r.x + (A.x - r.x) * miniK, r.y + (A.y - r.y) * miniK, r.z + (A.z - r.z) * miniK);
    o.scale.setScalar(BETTA_S * miniK); o.visible = o.visible && miniK > 0.01;
  }
}

export function apply(s) {
  const t = s.time, tf = s.tf;   // t = authoring time (for events), tf = cut time (for every motion/oscillation)
  // mini tank (hook)
  O.mini.root.visible = s.mini > 0.001; O.mini.root.scale.setScalar(pop(s.mini));
  O.miniBar.scale.y = Math.max(0.05, 0.45 + s.miniWobble * 0.45 * Math.sin(tf * 5.3) * Math.sin(tf * 1.7 + 1));
  O.miniWaterMat.color.copy(W_CLEAR).lerp(W_GREEN, s.miniWobble * (0.5 + 0.5 * Math.sin(tf * 2.3)));
  // tank assembly
  const tk = O.tank; tk.root.visible = s.tankBase > 0.001;
  tk.base.scale.set(pop(s.tankBase), 1, pop(s.tankBase));
  tk.panes.forEach((p, i) => { p.visible = s.panes[i] > 0.001; p.scale.y = Math.max(0.001, s.panes[i]); });
  tk.seams.forEach((p, i) => { p.visible = s.panes[i] > 0.001; p.scale.y = Math.max(0.001, s.panes[i]); });
  tk.top.visible = s.rim > 0.001; tk.top.position.y = T.H + 0.004 + (1 - s.rim) * 0.3;
  tk.gravel.visible = s.gravel > 0.001; tk.gravel.scale.y = Math.max(0.01, pop(s.gravel));
  const lv = s.level; tk.water.visible = lv > 0.005; tk.water.scale.y = Math.max(0.001, lv);
  tk.surf.visible = lv > 0.05; tk.surf.position.y = W_BASE + WATER_H * lv;
  // water colour
  const wc = W_CLEAR.clone().lerp(W_CLOUD, s.cloudy * 0.85).lerp(W_COLD, s.cold * 0.6).lerp(W_DIRT, s.dirt * 0.7).lerp(W_YEL, s.yellow * 0.6);
  O.waterMat.color.copy(wc); O.waterMat.opacity = 0.38 + 0.4 * s.cloudy + 0.3 * s.dirt + 0.2 * s.yellow; O.surfMat.opacity = 0.45 + 0.3 * s.cloudy + 0.25 * s.dirt + 0.2 * s.yellow; O.surfMat.color.copy(wc).lerp(new THREE.Color('#ffffff'), 0.4);
  // calendar
  O.drawCal(s.week);
  O.calPage.visible = s.calFlip >= 0; if (s.calFlip >= 0) { const f = s.calFlip; O.calPage.position.y = -0.16 + f * 0.12; O.calPage.rotation.x = -f * 2.2; O.calPage.scale.y = Math.max(0.05, 1 - f * 0.6); }
  // filter + bubbles
  O.filterRoot.visible = s.filter > 0.001; O.filterRoot.position.y = T.GRAV - 0.005 + (1 - s.filter) * 0.35;
  O.knob.rotation.y = -2.4 * s.knob;
  const fx = O.filterRoot.position.x + 0.045, fz = O.filterRoot.position.z + 0.012;
  O.bubbles.forEach(b => {
    const [a, c] = b.userData.seed; b.visible = s.flow > 0 && lv > 0.95;
    if (!b.visible) return;
    const sp = 0.25 + 0.9 * s.flow, ph = (tf * sp + a) % 1;
    b.position.set(fx + ph * (0.05 + 0.2 * s.flow), T.GRAV + 0.217 + ph * 0.02 * (1 + c) + Math.sin(tf * 6 + a * 9) * 0.002, fz + (c - 0.5) * 0.03);
    b.scale.setScalar(1 - ph * 0.5);
  });
  // heater + thermometer
  O.heater.visible = s.heater > 0.001; O.heater.userData.inner.position.y = (1 - s.heater) * 0.35;
  O.heatLed.material.color.set(s.heatOn ? '#ff5a3c' : '#6b6f78');
  O.thermo.visible = s.thermoPop > 0.001; O.thermo.scale.setScalar(pop(s.thermoPop));
  O.thermoBar.scale.y = s.thermo;
  // lid + lamp
  O.lid.visible = s.lid > 0.001; O.lid.position.y = T.H + 0.0045 + (1 - s.lid) * 0.4;
  O.lampMat.color.copy(LAMP_OFF).lerp(LAMP_ON, s.lamp); O.tankLight.intensity = s.lamp * 0.12;
  // plants
  O.plants.forEach((p, i) => { const k = s.plants[i]; p.visible = k > 0.001; p.scale.set(Math.max(0.01, 0.4 + 0.6 * k), Math.max(0.01, easeOutBack(k)), Math.max(0.01, 0.4 + 0.6 * k)); p.userData.leaves?.forEach((l, j) => { l.rotation.z = Math.sin(tf * 1.1 + j + i) * 0.05; }); });
  // food can + pellets
  O.food.visible = s.food > 0.001; O.food.scale.setScalar(pop(s.food));
  const fish = s.f1;
  O.pellets.forEach((p, i) => {
    p.visible = false;
    if (s.pelletsA >= 0) {
      const t0 = 72.8 + i * 0.08; if (t < t0) return;
      const sx = ((i * 0.37) % 1 - 0.5) * 0.3, sz = ((i * 0.61) % 1 - 0.5) * 0.14;
      const u = RT(t, t0 + 0.35, t0 + 1.3);
      p.visible = true; p.position.set(sx, lerp(T.WATER - 0.002, T.GRAV + 0.004, smooth(u)), sz);
    } else if (s.pelletsB >= 0 && i < 3) {
      const t0 = 76.0 + i * 0.12, eat = [77.0, 77.8, 78.6][i]; if (t < t0 || t >= eat) return;
      const tx = [0.037, 0.087, 0.137][i], tz = [0.06, 0.05, 0.06][i];
      p.visible = true; p.position.set(tx + Math.sin(tf * 2 + i) * 0.002, T.WATER - 0.003 + Math.max(0, 0.12 - (tf - toNew(t0)) * 0.6), tz);
    }
  });
  O.leftovers.forEach((m, i) => { m.visible = s.leftovers > 0.001; m.scale.setScalar(Math.max(0.01, s.leftovers)); });
  // bucket, snails, bowl
  O.bucket.visible = s.bucket > 0.001; O.bucket.scale.setScalar(pop(s.bucket));
  O.snails.forEach((sn, i) => { sn.visible = s.snails[i] > 0.001; sn.scale.setScalar(1.4 * pop(s.snails[i])); });
  O.bowl.visible = s.bowl > 0.001; O.bowl.scale.setScalar(pop(s.bowl));
  // bags
  const bob = Math.sin(tf * 2.1) * 0.004;
  O.bag.visible = s.bag > 0.001; O.bag.position.set(T.x + 0.05, T.y0 + 0.29 + bob + (1 - s.bag) * 0.3, T.z + 0.02);
  O.bag2.visible = s.bag2 > 0.001; O.bag2.position.set(T.x - 0.14, T.y0 + 0.285 + bob + (1 - s.bag2) * 0.3, T.z + 0.03);
  // fish
  const a1 = { ...s.f1 }; if (O.bag.visible) a1.y += O.bag.position.y - (T.y0 + 0.29);
  placeFish(O.f1, a1, s.mini > 0 ? pop(s.mini) : 0);
  const a2 = { ...s.f2 }; if (O.bag2.visible) a2.y += O.bag2.position.y - (T.y0 + 0.285);
  placeFish(O.f2, a2);
  // day / night / morning
  const nt = s.night, mo = s.morning;
  O.sun.intensity = (0.42 - 0.3 * nt) * Math.PI; O.amb.intensity = (0.62 - 0.32 * nt) * Math.PI; O.hemi.intensity = (0.14 - 0.08 * nt) * Math.PI;
  O.sun.color.set(nt ? '#9fb3ff' : mo ? '#ffe9c8' : '#fff6e8');
  E.post.uniforms.grade.value.set(1 - 0.36 * nt, 1 - 0.3 * nt, 1 - 0.12 * nt);
  E.post.uniforms.gradeAdd.value.set(mo * 0.03 - nt * 0.02, mo * 0.012 - nt * 0.01, -mo * 0.02 + nt * 0.03);
  scene.background = nt ? BG_NIGHT : BG_DAY;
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
function gapArrow(g, k) {
  // double arrow between the water surface and the lid, at the front glass
  const x = T.x + 0.2, z = T.z + T.D / 2 + 0.01;
  const a = project([x, T.y0 + T.WATER, z]), b = project([x, T.y0 + T.H + 0.01, z]);
  g.save(); g.globalAlpha = k; g.lineCap = 'round';
  strokeLine(g, [[a[0], a[1]], [b[0], b[1]]], '#ffc531');
  for (const [p, d] of [[a, 1], [b, -1]]) strokeLine(g, [[p[0] - 18, p[1] + d * 18], [p[0], p[1]], [p[0] + 18, p[1] + d * 18]], '#ffc531');
  g.restore();
}
function jumpArc(g, k) {
  // dashed red arc from the open tank over the front edge to the floor
  const x0 = T.x + 0.17, z0 = T.z + 0.09, N = 30, pts = [];
  for (let j = 0; j <= N * k; j++) { const f = j / N; pts.push(project([x0 + f * 0.12, lerp(T.y0 + 0.4, 0.02, f * f) + Math.sin(Math.PI * f) * 0.08, lerp(z0, T.z + 0.45, f)])); }
  if (pts.length < 2) return;
  g.save(); g.lineCap = 'round'; strokeLine(g, pts.map(p => [p[0], p[1]]), '#ff6b5e', [22, 16]);
  if (k > 0.95) { const e = pts[pts.length - 1]; outlined(g, '✕', e[0], e[1], 70, '#ff6b5e', '#1a1a21'); }
  g.restore();
}
function redX(g, k) {
  const c = project([T.x - 0.085, T.y0 + 0.27, T.z + 0.035]), r = 120 * easeOutBack(k);
  g.save(); g.lineCap = 'round'; g.globalAlpha = Math.min(1, k * 1.5);
  for (const [w, col] of [[44, '#1a1a21'], [28, '#ff4b4b']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(c[0] - r, c[1] - r); g.lineTo(c[0] + r, c[1] + r); g.moveTo(c[0] + r, c[1] - r); g.lineTo(c[0] - r, c[1] + r); g.stroke(); }
  g.restore();
}
function clockIcon(g, k, t) {
  const x = 540, y = 470, r = 95 * easeOutBack(k);
  g.save(); g.globalAlpha = Math.min(1, k * 1.4);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#1a1a21'; g.lineWidth = 14; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = '#1a1a21'; g.fillRect(x - 14, y - r - 26, 28, 20);
  // filled pie up to 2 minutes
  const p = t * Math.PI * 2 * 0.95;   // t = progress 0..1 (cut time)
  g.fillStyle = '#ffc531'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * 0.78, -Math.PI / 2, -Math.PI / 2 + p); g.closePath(); g.fill();
  g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(p) * r * 0.75, y - Math.cos(p) * r * 0.75); g.stroke();
  g.restore();
  if (k > 0.5) outlined(g, 'unter 2 Minuten', x, y + 150, 50, '#ffc531', '#1a1a21');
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
  if (s.gapArrow > 0) gapArrow(g, s.gapArrow);
  if (s.jumpArc > 0) jumpArc(g, s.jumpArc);
  if (s.redX > 0) redX(g, s.redX);
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    outlined(g, L.text, x, y, 64 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 56 * sc, 36 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.clock > 0) clockIcon(g, s.clock, s.clockP);
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    [['Folg mir', '#ffffff'], ['für mehr', '#ffffff'], ['glitschige Bewohner', '#ffc531']].forEach(([txt, c], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.11 + i * 112 * k, (i === 2 ? 84 : 100) * k, c, '#1a1a21'));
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
function view(t, pos, target, fov = 40) { const s = stateAt(t, baseState(), words); s.cam = { pos, target, fov }; s.labels = []; s.sub = ''; s.endCard = 0; return renderState(s, 0, 'image/jpeg', 0.9); }
window.TD = { baseState, renderState, apply, O, E, frameAt, oldAt, view, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS, focusPos };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
O.calWeek = -1;
window.__ready = true;
