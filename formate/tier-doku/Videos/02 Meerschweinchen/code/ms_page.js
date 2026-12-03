import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildRoom, poseGuineaPig, SUN_DAY, SUN_SUMMER, GH0, WIN } from './ms.js';
import { stateAt, DURATION, SHOTS, ghOff } from './ms_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
const O = buildRoom(scene);
const BG_DAY = new THREE.Color('#bfe0f0'), BG_SUM = new THREE.Color('#cfe7ee');
const LAWN_SUM = new THREE.Color('#f2ecc0'), WHITE = new THREE.Color('#ffffff');
const Rr = (x, a, b) => smooth((x - a) / (b - a));
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));

export function baseState() { return { cam: { pos: [3, 5, 6], target: [0, 0, 0], fov: 44 }, labels: [], sub: '', time: 0 }; }

function grow(p, k) { p.scale.y = Math.max(0.001, easeOutBack(k)); p.visible = k > 0.001; }
function buildHouseAnim(H, k) {
  H.root.visible = k > 0.001;
  const f = pop(Rr(k, 0, 0.1)); H.floor.scale.set(f, 1, f); H.straw.scale.set(f, 1, f);
  H.walls.forEach((w, i) => grow(w, Rr(k, 0.1 + i * 0.1, 0.24 + i * 0.1)));
  const rk = Rr(k, 0.55, 0.72); H.roof.position.y = 0.01 + H.dims.Hh + (1 - rk) * 0.35; H.roof.visible = rk > 0.001;
  const dk = Rr(k, 0.75, 0.97);
  H.doorPieces.forEach(p => {
    p.visible = dk < 0.995 && H.walls[0].visible && H.walls[1].visible;
    p.rotation.x = p.userData.sx * dk * 1.5;
    p.position.y = -dk * dk * 0.004;
  });
  H.straw.visible = k > 0.5;
}

export function apply(s) {
  const t = s.time;
  // ---- gehege group position (slides away from the window) ----
  const off = ghOff(t); O.gh.position.set(off[0], 0, off[2]);
  // ---- cage lifts away ----
  O.cage.visible = s.cage >= 0 && s.cage < 0.999;
  if (s.cage >= 0) { O.cage.position.y = smooth(s.cage) * 1.6; O.cage.position.x = smooth(s.cage) * 0.4; O.cage.rotation.z = -smooth(s.cage) * 0.25; }
  // ---- gehege floor + walls ----
  O.ghFloor.visible = s.ghFloor > 0.001; const fs = pop(s.ghFloor); O.ghFloor.scale.set(fs, 1, fs);
  O.ghWalls.forEach((w, i) => grow(w, s.ghWalls[i]));
  if (s.frontDown > 0) { O.ghFront.scale.y = Math.max(0.001, 1 - s.frontDown); O.ghFront.visible = s.frontDown < 0.999; }
  O.raufePiece.visible = s.ghWalls[0] > 0.98 && s.raufePiece < 0.999;
  O.raufePiece.scale.y = 1;
  if (s.raufePiece > 0) {     // tips backwards out of the hole and drops behind the wall
    const k = s.raufePiece; O.raufePiece.rotation.x = -k * 1.4; O.raufePiece.position.z = -0.5 - 0.009 - k * 0.09; O.raufePiece.position.y = 0.155 - k * k * 0.1;
  } else { O.raufePiece.rotation.x = 0; O.raufePiece.position.set(0.35, 0.155, -0.5 - 0.009); }
  O.bowl.visible = s.bowl > 0.001; O.bowl.scale.setScalar(0.55 * pop(s.bowl));
  // ---- lane ----
  O.laneFloor.visible = s.lane > 0.001; O.laneFloor.scale.set(pop(s.lane), 1, 1);
  O.laneWalls.forEach((w, i) => grow(w, s.laneWalls[i]));
  // ---- houses ----
  buildHouseAnim(O.house1, s.house1); buildHouseAnim(O.house2, s.house2);
  // ---- hay rack ----
  O.raufe.visible = s.raufe > 0.001; O.raufe.position.y = (1 - smooth(s.raufe)) * 0.6;
  O.hay.visible = s.hay > 0.001; O.hay.scale.setScalar(pop(s.hay));
  // ---- plate ----
  O.plate.visible = s.plate > 0.001; O.plate.scale.setScalar(pop(s.plate));
  O.veg.forEach((v, i) => { v.visible = s.veg[i] > 0.001; v.scale.setScalar(pop(s.veg[i])); });
  // ---- blind, thermometer, sun beam ----
  const bl = lerp(0.04, O.BLIND_FULL, smooth(s.blind));
  O.blindCloth.scale.y = bl; O.blindCloth.position.y = -bl / 2; O.blindBar.position.y = -bl;
  O.thermoBar.scale.y = s.thermo;
  O.beamMat.opacity = 0.2 * s.summer * (1 - smooth(s.blind));
  O.beam.visible = O.beamMat.opacity > 0.005;
  // ---- guinea pigs ----
  const A = s.ms1;
  O.ms1.visible = A.visible !== false; O.ms1.position.set(A.x, 0.012, A.z); O.ms1.rotation.y = A.rot; poseGuineaPig(O.ms1, A);
  const B = s.ms2;
  O.ms2.visible = B.visible !== false && s.ms2pop > 0.001; O.ms2.position.set(B.x, 0.012, B.z); O.ms2.rotation.y = B.rot; O.ms2.scale.setScalar(pop(s.ms2pop)); poseGuineaPig(O.ms2, B);
  // ---- sun / season ----
  const su = s.summer;
  O.sun.position.set(...(su ? SUN_SUMMER : SUN_DAY));
  O.sun.intensity = (su ? 0.8 : 0.42) * Math.PI; O.amb.intensity = (su ? 0.44 : 0.62) * Math.PI; O.sun.color.set(su ? '#fff0d0' : '#fff6e8');
  O.lawnMat.color.copy(WHITE).lerp(LAWN_SUM, su * 0.6);
  E.post.uniforms.grade.value.set(1, 1, 1);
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
function swissFlag(g, x, y, s) {
  g.save(); g.fillStyle = '#1a1a21'; g.fillRect(x - s / 2 - 6, y - s / 2 - 6, s + 12, s + 12);
  g.fillStyle = '#e8443a'; g.fillRect(x - s / 2, y - s / 2, s, s);
  g.fillStyle = '#ffffff'; const a = s * 0.2, b = s * 0.6; g.fillRect(x - a / 2, y - b / 2, a, b); g.fillRect(x - b / 2, y - a / 2, b, a); g.restore();
}
export function drawOverlay(g, s) {
  s.labels.forEach(L => {
    const [x, y] = L.screen; g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    if (L.flag) swissFlag(g, x, y - 110 * sc, 70 * sc);
    outlined(g, L.text, x, y, 64 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 56 * sc, 36 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.bubble) {
    const o = ghOff(s.time), A = s.ms1;
    const [hx, hy, hz] = project([o[0] + A.x + Math.sin(A.rot) * 0.1, 0.16, o[2] + A.z + Math.cos(A.rot) * 0.1]);
    if (hz < 1) {
      const k = easeOutBack(s.bubble.k), bx = Math.min(880, Math.max(200, hx + 150)), by = Math.max(260, hy - 200);
      g.save(); g.globalAlpha = Math.min(1, s.bubble.k * 1.5); g.translate(bx, by); g.scale(k, k);
      g.fillStyle = '#ffffff'; g.strokeStyle = '#1a1a21'; g.lineWidth = 9;
      g.beginPath(); g.ellipse(0, 0, 170, 92, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-70, 70); g.lineTo((hx - bx) * 0.55 / k, (hy - by) * 0.55 / k); g.lineTo(-10, 86); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, 160, 84, 0, 0, Math.PI * 2); g.fill();
      outlined(g, s.bubble.text, 0, 4, 70, '#1a1a21', '#ffffff');
      g.restore();
    }
  }
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    const lines = [['Folg mir,', '#ffffff'], ['wenn du dem', '#ffffff'], ['Meerschweinchen', '#ffffff'], ['geholfen hättest!', '#ffc531']];
    lines.forEach(([txt, c], i) => outlined(g, txt, OUT_W / 2, OUT_H * 0.36 + i * 118 * k, 100 * k, c, '#1a1a21'));
    g.globalAlpha = 1;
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
const words = await (await fetch('words_cut.json')).json();          // timeline is authored in these (old) times
// tighter voice-over cut (cutvo2): map new video time -> old timeline time via the word start/end knots
const words2 = await (await fetch('words_cut2.json')).json();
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
// free camera still for checks: TD.view(t, [x,y,z], [tx,ty,tz], fov)
function view(t, pos, target, fov = 40) { const s = stateAt(t, baseState(), words); s.cam = { pos, target, fov }; s.labels = []; s.sub = ''; return renderState(s, 0, 'image/jpeg', 0.9); }
window.TD = { baseState, renderState, apply, O, E, frameAt, view, DURATION: NEW_DURATION, OLD_DURATION: DURATION, toOld, stateAt, words, SHOTS };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true;
