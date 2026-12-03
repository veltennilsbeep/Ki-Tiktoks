import * as THREE from 'three';
import { createEngine, OUT_W, OUT_H, lerp, smooth, clamp01, easeOutBack } from './engine.js';
import { buildGarden, poseHedgehog, IGEL_SCALE } from './igel.js';
import { stateAt, DURATION, SHOTS, wordAt } from './igel_timeline.js';

const P = new URLSearchParams(location.search);
const E = createEngine({ ss: parseFloat(P.get('ss') || '1.5'), linePx: 5 });
const { scene, camera } = E;
const O = buildGarden(scene);
const DAY_BG = new THREE.Color('#bfe0f0');
const C_AUT = new THREE.Color('#e3d08a'), C_W = new THREE.Color('#ffffff');
const R = (x, a, b) => smooth((x - a) / (b - a));
const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));

export function baseState() {
  return {
    holeCut: 1, wild: 1, carton: 0, cartonFold: 1, pillowDrop: 1, soak: 0, house: 1, leavesInHouse: 1, water: 1, ramp: 1,
    station: 1, mower: null, scale: 0, food: 1, pile: 1, milk: 0, milkToWater: 0,
    autumn: 0, frost: 0, night: 0, rain: 0, leaves: 0, summer: 0, carX: -14,
    igel: { x: 0.3, z: 0.2, rot: 0.6, walk: 0, roll: 0, thin: 0, y: 0, visible: true, tilt: 0, sniff: 0 }, igel2: false,
    cam: { pos: [1.3, 6.0, 4.2], target: [0, 0, -0.35], fov: 44 }, labels: [], sub: '', redX: null, time: 0, endCard: 0
  };
}

export function apply(s) {
  const t = s.time;
  // --- 1: hole in the fence: piece tips over into the garden and disappears
  O.holePieces.forEach(p => { const k = clamp01(s.holeCut); p.rotation.x = k * 1.5; p.position.z = -2.7 + k * 0.05; p.visible = k < 0.98; });
  
  // --- 2: wild corner grows bush by bush
  O.wild.visible = s.wild > 0.001;
  O.wildParts.forEach((b, i) => b.scale.setScalar(pop((s.wild * 1.6 - i * 0.12) / 1.0)));
  O.tufts.scale.setScalar(pop(s.wild * 1.3 - 0.3));
  // --- 3a: carton folds up, pillow drops in, rain soaks it
  O.carton.visible = s.carton > 0.5;
  O.carton.scale.setScalar(s.carton > 0.5 ? pop(R(s.cartonFold, 0, 0.18)) : 0.001);
  O.cartonWalls.forEach((w, i) => { const k = R(s.cartonFold, 0.15 + i * 0.15, 0.4 + i * 0.15); w.rotation.x = (1 - k) * (Math.PI / 2) + s.soak * 0.28; w.scale.y = 1 - s.soak * 0.22; });
  O.pillow.visible = s.pillowDrop > 0.001;
  O.pillow.position.y = lerp(0.7, 0.055, smooth(s.pillowDrop)) - s.soak * 0.02;
  O.pillow.scale.set(1.15, 0.32 - s.soak * 0.08, 0.85);
  O.cartonMat.color.set('#cfa06a').lerp(new THREE.Color('#8a6440'), s.soak);
  O.pillowMat.color.set('#e6a7b4').lerp(new THREE.Color('#8f6a72'), s.soak);
  // --- 3b: house built: floor, walls, roof, entrance cut
  const hb = s.house;
  O.house.visible = hb > 0.001;
  O.hFloor.scale.set(pop(R(hb, 0, 0.12)), 1, pop(R(hb, 0, 0.12)));
  O.hWalls.forEach((w, i) => { const k = R(hb, 0.12 + i * 0.09, 0.24 + i * 0.09); w.scale.y = Math.max(0.001, easeOutBack(k)); w.visible = k > 0.001; });
  const rk = R(hb, 0.55, 0.72); O.hRoof.position.y = 0.02 + O.HOUSE.HH + (1 - rk) * 0.5; O.hRoof.visible = rk > 0.001;
  const dk = R(hb, 0.78, 0.98);
  O.hDoorPiece.visible = dk < 0.99 && hb > 0.3; O.hDoorPiece.position.x = O.HOUSE.HW / 2 + 0.01 + dk * 0.14; O.hDoorPiece.position.y = 0.117 - dk * dk * 0.1; O.hDoorPiece.rotation.z = -dk * 1.4;
  O.houseLeaves.forEach(l => l.visible = s.leavesInHouse > 0.5);
  O.innerLeaves.visible = s.leavesInHouse > 0.5 || hb >= 1;
  // --- bowls etc.
  O.water.visible = s.water > 0.001; O.water.scale.setScalar(pop(s.water));
  O.ramp.visible = s.ramp > 0.001;
  const rp = smooth(s.ramp);
  O.ramp.position.copy(O.rampHome).add(new THREE.Vector3(O.rampDir.x * (1 - rp) * 0.5, (1 - rp) * 0.35, O.rampDir.z * (1 - rp) * 0.5));
  O.station.visible = s.station > 0.001; O.station.scale.setScalar(0.7 * pop(s.station));
  O.mower.visible = !!s.mower;
  if (s.mower) { O.mower.position.set(s.mower.x, 0, s.mower.z); O.mower.rotation.y = s.mower.rot; }
  O.scale.visible = s.scale > 0.001; O.scale.scale.setScalar(pop(s.scale));
  O.food.visible = s.food > 0.001; O.food.scale.setScalar(0.95 * pop(s.food));
  O.pile.visible = s.pile > 0.001; O.pile.scale.setScalar(0.8 * pop(s.pile));
  O.milk.visible = s.milk > 0.001; O.milk.scale.setScalar(1.05 * pop(s.milk));
  O.milk.userData.fillMat.color.set('#fffaf0').lerp(new THREE.Color('#9fd3ee'), s.milkToWater);
  O.lawnLeaves.visible = s.leaves > 0.01;
  O.lawnLeaves.children.forEach((l, i) => l.visible = i / O.lawnLeaves.children.length < s.leaves);
  O.rain.visible = s.rain > 0.01;
  O.drops.forEach(d => { d.position.y = 3 - ((t * 3.4 + d.userData.seed * 3) % 3); d.visible = d.userData.seed < s.rain; });
  O.car.position.x = s.carX;
  // butterflies only on calm days
  const bfly = s.night < 0.5 && s.rain < 0.2 && s.autumn < 0.3 && s.frost < 0.3;
  O.butterflies.forEach(b => {
    b.visible = bfly; if (!bfly) return;
    const u = b.userData, a = t * 0.7 + u.seed;
    b.position.set(u.c[0] + Math.sin(a) * 0.35, 0.45 + Math.sin(a * 2.3) * 0.12, u.c[1] + Math.cos(a * 0.8) * 0.3);
    b.rotation.y = a;
    const f = Math.sin(t * 22 + u.seed) * 0.9; u.l.rotation.z = f; u.r.rotation.z = -f;
  });
  // season colours
  for (const m of O.lawnMats) { m.color.copy(C_W).lerp(C_AUT, s.autumn); m.emissive.setRGB(0.42 * s.frost, 0.45 * s.frost, 0.5 * s.frost); }
  O.crown.material.color.set('#6fae62').lerp(new THREE.Color('#d9963f'), s.autumn);
  O.crown2.material.color.set('#7cbf6c').lerp(new THREE.Color('#e0a545'), s.autumn);
  // hedgehogs
  const I = s.igel;
  O.igel.visible = I.visible !== false;
  O.igel.position.set(I.x, I.y || 0, I.z); O.igel.rotation.y = I.rot;
  poseHedgehog(O.igel, I);
  O.igel2.visible = !!s.igel2;
  if (s.igel2) { O.igel2.position.set(-0.72, 0, 1.68); O.igel2.rotation.y = 1.4; poseHedgehog(O.igel2, { roll: 1 }); }
  // grade
  const n = s.night, r = s.rain * 0.6, su = s.summer;
  E.post.uniforms.grade.value.set(lerp(1, 0.5, n) * lerp(1, 0.8, r), lerp(1, 0.58, n) * lerp(1, 0.84, r), lerp(1, 0.86, n) * lerp(1, 0.92, r));
  E.post.uniforms.gradeAdd.value.set(0.02 * n + s.frost * 0.04 + su * 0.035, 0.03 * n + s.frost * 0.05 + su * 0.02, 0.08 * n + s.frost * 0.07 - su * 0.03);
  scene.background = DAY_BG;
  camera.position.set(...s.cam.pos); camera.fov = s.cam.fov; camera.updateProjectionMatrix(); camera.lookAt(...s.cam.target);
}

// ---------- 2D overlay ----------
function project(v) { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * OUT_W, (1 - (p.y * 0.5 + 0.5)) * OUT_H]; }
function outlined(g, text, x, y, size, fill, stroke, weight = 800) {
  g.font = `${weight} ${size}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * 0.22; g.strokeStyle = stroke; g.strokeText(text, x, y);
  g.fillStyle = fill; g.fillText(text, x, y);
}
export function drawOverlay(g, s) {
  s.labels.forEach(L => {
    const [x, y] = L.screen || project(L.world);
    g.globalAlpha = L.alpha ?? 1; const sc = L.scale ?? 1;
    outlined(g, L.text, x, y, 60 * sc, L.color || '#ffc531', '#1a1a21');
    if (L.sub) outlined(g, L.sub, x, y + 50 * sc, 32 * sc, L.color || '#ffc531', '#1a1a21', 700);
    g.globalAlpha = 1;
  });
  if (s.redX) {
    const [x, y] = project(s.redX.world), r = 110 * (s.redX.k ?? 1);
    g.save(); g.lineCap = 'round';
    g.strokeStyle = '#1a1a21'; g.lineWidth = 46; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke();
    g.strokeStyle = '#e8443a'; g.lineWidth = 30; g.stroke(); g.restore();
  }
  if (s.sub) outlined(g, s.sub, OUT_W / 2, OUT_H * 0.7, 72, '#ffffff', '#1a1a21');
  if (s.endCard > 0) {
    g.globalAlpha = s.endCard; const k = 0.9 + 0.1 * s.endCard;
    outlined(g, 'Folg mir,', OUT_W / 2, OUT_H * 0.40, 92 * k, '#ffffff', '#1a1a21');
    outlined(g, 'wenn du dem Igel', OUT_W / 2, OUT_H * 0.40 + 105 * k, 80 * k, '#ffffff', '#1a1a21');
    outlined(g, 'geholfen hättest!', OUT_W / 2, OUT_H * 0.40 + 200 * k, 80 * k, '#ffc531', '#1a1a21');
    g.globalAlpha = 1;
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
const V2 = P.get('v') !== '1';
const words = await (await fetch(V2 ? 'words_cut_v2.json' : 'words_cut.json')).json();
const TM = V2 ? await (await fetch('timemap.json')).json() : null;
// new (fast voice) time -> old timeline time; anchors are monotonic, equal new times = jump at a cut
function toOld(t) {
  if (!TM) return t;
  const A = TM.anchors;
  if (t <= A[0][0]) return A[0][1] + (t - A[0][0]);
  for (let i = A.length - 1; i > 0; i--) {
    if (t >= A[i - 1][0]) { const [n0, o0] = A[i - 1], [n1, o1] = A[i]; if (t >= n1) return o1 + (t - n1); return n1 > n0 ? o0 + (o1 - o0) * (t - n0) / (n1 - n0) : o1; }
  }
  return A[0][1];
}
export function frameAt(t, frame, type = 'image/jpeg', q = 0.92) {
  const s = stateAt(toOld(t), baseState(), null);
  s.sub = s.endCard > 0 ? '' : wordAt(t, words);
  return renderState(s, frame, type, q);
}
const DUR = TM ? TM.newDuration : DURATION;
window.TD = { baseState, renderState, apply, O, E, frameAt, DURATION: DUR, stateAt, words, SHOTS, toOld };
await document.fonts.load('800 80px Poppins'); await document.fonts.load('700 80px Poppins');
window.__ready = true;
