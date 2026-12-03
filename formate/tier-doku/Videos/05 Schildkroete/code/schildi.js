// Tier-Doku #5 – Landschildkröte: Garten + Nachbarschaft, Gehege, Frühbeet, Requisiten
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add, group, box, canvasTex, rng, lerp, smooth, clamp01, easeOutBack } from './engine.js';

const BACK_Z = -2.7;
// enclosure: 2.5 m x 4.0 m = 10 m²
export const ENC = { x0: -1.25, x1: 1.25, z0: -2.45, z1: 1.55, H: 0.5, T: 0.04, DEPTH: 0.2 };
// cold frame (Frühbeet)
export const FB = { x: 0.55, z: -1.85, W: 1.0, D: 0.6, HB: 0.22, HF: 0.38, HK: 0.5, DOOR_X: 0.83, DOOR_W: 0.2, DOOR_H: 0.155 };
export const PIT = { x: 0.3, z: -1.86, w: 0.3, d: 0.24, depth: 0.4 };
export const LAMP = { x: 0.74, z: -1.9 };
export const DISH = { x: -0.55, z: 0.85, r: 0.165 };
export const SCALE_P = { x: 0.4, z: 0.95 };
export const HERB = { x: -0.62, z: -0.55 };
export const PEN = { x: -0.2, z: -0.35, w: 1.0, d: 0.8 };
export const WBOX = { x: -0.9, z: 3.35 };
export const FRIDGE = { x: -2.0, z: 4.42, W: 0.56, H: 0.86, D: 0.5 };
export const TS = 1.0;   // tortoise scale (shell length 0.2 m)

function st(m, key = 'static') { m.userData.merge = key; return m; }
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { return st(add(parent, geo, material, pos, rot, scl, opts), key); }
function prism(w, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function glassMat(op = 0.14, col = '#dff3fa') { return new THREE.MeshLambertMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }); }
const NP = { cast: false, receive: false, noPass: true };
const rectPath = (x0, z0, x1, z1) => { const p = new THREE.Path(); p.moveTo(x0, -z0); p.lineTo(x0, -z1); p.lineTo(x1, -z1); p.lineTo(x1, -z0); p.closePath(); return p; };
const circPath = (x, z, r) => { const p = new THREE.Path(); p.absellipse(x, -z, r, r, 0, Math.PI * 2, true); return p; };

export function buildGarden(scene) {
  const O = {};
  const R = rng(11);
  const statics = new THREE.Group(); scene.add(statics);
  const PITH = rectPath(PIT.x - PIT.w / 2, PIT.z - PIT.d / 2, PIT.x + PIT.w / 2, PIT.z + PIT.d / 2);
  const DISHH = circPath(DISH.x, DISH.z, DISH.r);

  // ================= GROUND (holes for the sleeping pit and the sunken water dish) =================
  const bg = new THREE.Shape(); bg.moveTo(-40, -40); bg.lineTo(40, -40); bg.lineTo(40, 40); bg.lineTo(-40, 40); bg.closePath();
  bg.holes.push(rectPath(PIT.x - PIT.w / 2, PIT.z - PIT.d / 2, PIT.x + PIT.w / 2, PIT.z + PIT.d / 2), circPath(DISH.x, DISH.z, DISH.r));
  add(scene, new THREE.ShapeGeometry(bg, 32), mat('#9ccc80'), [0, -0.01, 0], [-Math.PI / 2, 0, 0], 1, { cast: false });
  const grassTex = canvasTex(1024, 1024, (g, w, h) => {
    const n = 12;
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#8fc46f' : '#9ccf7b'; g.fillRect(0, i * h / n, w, h / n + 1); }
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(70,120,50,0.18)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); }
  });
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(0.22, 0.22);
  O.grassMat = new THREE.MeshLambertMaterial({ color: '#ffffff', map: grassTex });
  const gs = new THREE.Shape(); gs.moveTo(-1.62, -2.72); gs.lineTo(1.62, -2.72); gs.lineTo(1.62, 2.72); gs.lineTo(-1.62, 2.72); gs.closePath();
  gs.holes.push(rectPath(PIT.x - PIT.w / 2, PIT.z - PIT.d / 2, PIT.x + PIT.w / 2, PIT.z + PIT.d / 2), circPath(DISH.x, DISH.z, DISH.r));
  add(scene, new THREE.ShapeGeometry(gs, 48), O.grassMat, [0, 0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'lawn' });
  // plug for the water-dish hole (same UVs as the lawn -> seamless) until the dish is dug in
  const plugS = new THREE.Shape(); plugS.absellipse(DISH.x, -DISH.z, DISH.r, DISH.r, 0, Math.PI * 2, false);
  O.dishPlug = add(scene, new THREE.ShapeGeometry(plugS, 48), O.grassMat, [0, 0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'lawn' });
  const pplug = new THREE.Shape(); pplug.moveTo(PIT.x - PIT.w / 2, -(PIT.z - PIT.d / 2)); pplug.lineTo(PIT.x + PIT.w / 2, -(PIT.z - PIT.d / 2)); pplug.lineTo(PIT.x + PIT.w / 2, -(PIT.z + PIT.d / 2)); pplug.lineTo(PIT.x - PIT.w / 2, -(PIT.z + PIT.d / 2)); pplug.closePath();
  O.pitLawnPlug = add(scene, new THREE.ShapeGeometry(pplug), O.grassMat, [0, 0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'lawn' });
  const lawnTex = (a, b) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = b; g.fillRect(Math.random() * w, Math.random() * h, 3, 8); } });
  O.nLawnL = new THREE.MeshLambertMaterial({ map: lawnTex('#a9d48a', 'rgba(80,130,60,0.25)') });
  O.nLawnR = new THREE.MeshLambertMaterial({ map: lawnTex('#97c97c', 'rgba(70,120,50,0.25)') });
  add(scene, new THREE.PlaneGeometry(3.5, 5.44), O.nLawnL, [-3.45, -0.001, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'lawnL' });
  add(scene, new THREE.PlaneGeometry(3.5, 5.44), O.nLawnR, [3.45, -0.001, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'lawnR' });
  O.lawnMats = [O.grassMat, O.nLawnL, O.nLawnR];

  // ================= STREET (runs far left/right) =================
  const roadTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10);
  });
  roadTex.wrapS = THREE.RepeatWrapping; roadTex.repeat.set(30, 1);
  add(scene, new THREE.PlaneGeometry(80, 2.3), mat('#ffffff', { map: roadTex }), [0, 0.0, -4.65], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'road' });
  const walk = mat('#cfcac0'), curb = mat('#b5afa5');
  addS(statics, box(80, 0.05, 0.62), walk, [0, 0.025, -3.13], [0, 0, 0], 1, 'walk');
  addS(statics, box(80, 0.08, 0.1), curb, [0, 0.04, -3.47], [0, 0, 0], 1, 'curb');
  addS(statics, box(80, 0.05, 0.7), walk, [0, 0.025, -6.17], [0, 0, 0], 1, 'walk');
  addS(statics, box(80, 0.08, 0.1), curb, [0, 0.04, -5.83], [0, 0, 0], 1, 'curb');
  // lamp posts
  for (const x of [-6, 2.6, 11]) {
    addS(statics, new THREE.CylinderGeometry(0.04, 0.05, 2.6, 10), mat('#3f4450'), [x, 1.3, -3.3], [0, 0, 0], 1, 'lamp');
    addS(statics, box(0.35, 0.08, 0.16), mat('#3f4450'), [x, 2.6, -3.42], [0, 0, 0], 1, 'lamp');
    addS(statics, box(0.25, 0.03, 0.1), new THREE.MeshBasicMaterial({ color: '#fff3c4' }), [x, 2.55, -3.45], [0, 0, 0], 1, 'lampglow', { cast: false });
  }

  // ================= HOUSES ACROSS THE STREET =================
  const winTex = (wall) => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8fb8d6'; [[30, 40], [150, 40]].forEach(([x, y]) => { g.fillRect(x, y, 76, 70); });
    g.fillStyle = '#ffffff'; [[30, 40], [150, 40]].forEach(([x, y]) => { g.fillRect(x + 36, y, 4, 70); g.fillRect(x, y + 33, 76, 4); });
    g.fillStyle = '#8fb8d6'; g.fillRect(30, 150, 76, 70);
    g.fillStyle = '#7a5a44'; g.fillRect(160, 140, 60, 116);
  });
  const housesX = [-15, -11.2, -7.4, -3.6, 0.2, 4.0, 7.8, 11.6, 15.4];
  const walls = ['#f2d9b8', '#e9c3bd', '#cfe0d4', '#f4eedd', '#d7d0e6', '#f2d0a4', '#cddff0', '#efe3c8', '#e8cfc0'];
  const roofs = ['#b0574a', '#6f7b8a', '#9b5f43', '#5f6f62', '#a2524a', '#7b6a5c', '#b0574a', '#6b7280', '#9b5f43'];
  housesX.forEach((x, i) => {
    const hz = -9.0, w = 3.0, d = 3.2, h = 2.8 + (i % 3) * 0.35;
    const wm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(walls[i]) });
    addS(statics, box(w, h, d), [mat(walls[i]), mat(walls[i]), mat(walls[i]), mat(walls[i]), wm, mat(walls[i])], [x, h / 2, hz], [0, 0, 0], 1, 'house' + i);
    addS(statics, prism(w + 0.3, 1.3, d + 0.3), mat(roofs[i]), [x, h, hz], [0, Math.PI / 2, 0], [1, 1, 1], 'roof' + i);
    // front yard hedge
    addS(statics, box(w - 0.4, 0.5, 0.35), mat('#5f9f5a'), [x - 0.3, 0.25, -6.85], [0, 0, 0], 1, 'hedgeF');
    if (i % 2 === 0) { // tree between houses
      addS(statics, new THREE.CylinderGeometry(0.08, 0.11, 1.6, 10), mat('#7a5a3c'), [x + 1.9, 0.8, -7.4], [0, 0, 0], 1, 'trunk');
      addS(statics, new THREE.SphereGeometry(0.85, 20, 14), mat('#6fae62'), [x + 1.9, 2.1, -7.4], [0, 0, 0], [1, 0.9, 1], 'crownF' + i);
    }
  });
  // parked car across the street
  const pc = group(statics, [5.5, 0, -5.4]);
  addS(pc, box(1.3, 0.32, 0.62), mat('#4f8fd6'), [0, 0.28, 0], [0, 0, 0], 1, 'pcar');
  addS(pc, box(0.7, 0.26, 0.56), mat('#f4f2ec'), [-0.08, 0.55, 0], [0, 0, 0], 1, 'pcar');
  [[-0.4, 0.31], [0.4, 0.31], [-0.4, -0.31], [0.4, -0.31]].forEach(([x, z]) => addS(pc, new THREE.CylinderGeometry(0.13, 0.13, 0.08, 16), mat('#2f2f37'), [x, 0.13, z], [Math.PI / 2, 0, 0], 1, 'pcar'));

  // ================= FENCES =================
  const wood = mat('#c99a63'), woodDark = mat('#a87a48');
  for (let x = -1.55; x <= 1.56; x += 0.18) addS(statics, box(0.16, 0.99, 0.04), wood, [x, 0.495, BACK_Z], [0, 0, 0], 1, 'fenceB');
  addS(statics, box(3.3, 0.07, 0.03), woodDark, [0, 0.75, BACK_Z + 0.035], [0, 0, 0], 1, 'rail');
  addS(statics, box(3.3, 0.07, 0.03), woodDark, [0, 0.25, BACK_Z + 0.035], [0, 0, 0], 1, 'rail');
  for (const sx of [-1, 1]) {
    for (let z = -2.6; z <= 2.7; z += 0.18) addS(statics, box(0.04, 0.99, 0.16), wood, [sx * 1.65, 0.495, z], [0, 0, 0], 1, 'fence' + sx);
    addS(statics, box(0.03, 0.07, 5.4), woodDark, [sx * 1.615, 0.75, 0], [0, 0, 0], 1, 'rail');
    addS(statics, box(0.03, 0.07, 5.4), woodDark, [sx * 1.615, 0.25, 0], [0, 0, 0], 1, 'rail');
  }
  // neighbours' back hedges and outer fences
  addS(statics, box(3.3, 0.85, 0.4), mat('#5f9f5a'), [-3.45, 0.425, BACK_Z], [0, 0, 0], 1, 'hedgeL');
  addS(statics, box(3.3, 0.85, 0.4), mat('#5a9656'), [3.45, 0.425, BACK_Z], [0, 0, 0], 1, 'hedgeR');
  for (const sx of [-1, 1]) for (let z = -2.6; z <= 2.7; z += 0.3) addS(statics, box(0.06, 0.8, 0.06), mat('#e8e4dc'), [sx * 5.2, 0.4, z], [0, 0, 0], 1, 'pick' + sx);
  for (const sx of [-1, 1]) addS(statics, box(0.04, 0.06, 5.4), mat('#e8e4dc'), [sx * 5.2, 0.6, 0], [0, 0, 0], 1, 'pick' + sx);
  // more gardens further out
  for (const sx of [-1, 1]) {
    addS(statics, box(0.5, 1.0, 5.4), mat('#5f9f5a'), [sx * 8.9, 0.5, 0], [0, 0, 0], 1, 'hedgeO' + sx);
    addS(statics, new THREE.CylinderGeometry(0.1, 0.13, 1.7, 10), mat('#7a5a3c'), [sx * 7.2, 0.85, -1.0], [0, 0, 0], 1, 'trunk');
    addS(statics, new THREE.SphereGeometry(1.0, 20, 14), mat('#6aa85e'), [sx * 7.2, 2.2, -1.0], [0, 0, 0], [1, 0.85, 1], 'crownO' + sx);
  }

  // ================= LEFT NEIGHBOUR: shed, trampoline, tree, sandbox =================
  addS(statics, box(1.2, 1.0, 1.0), mat('#8fb3c9'), [-4.3, 0.5, -1.9], [0, 0, 0], 1, 'shed');
  addS(statics, prism(1.4, 0.5, 1.2), mat('#6f7b8a'), [-4.3, 1.0, -1.9], [0, 0, 0], 1, 'shedRoof');
  addS(statics, box(0.4, 0.7, 0.02), mat('#5f7f95'), [-4.3, 0.35, -1.39], [0, 0, 0], 1, 'shedDoor');
  addS(statics, new THREE.TorusGeometry(0.75, 0.05, 8, 40), mat('#3b7fc4'), [-3.3, 0.45, 0.6], [Math.PI / 2, 0, 0], 1, 'tramp');
  addS(statics, new THREE.CircleGeometry(0.7, 40), mat('#2f2f37'), [-3.3, 0.44, 0.6], [-Math.PI / 2, 0, 0], 1, 'trampMat', { cast: false });
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; addS(statics, new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), mat('#9aa0a8'), [-3.3 + Math.cos(a) * 0.72, 0.22, 0.6 + Math.sin(a) * 0.72], [0, 0, 0], 1, 'trampLeg'); }
  addS(statics, new THREE.CylinderGeometry(0.09, 0.12, 1.5, 10), mat('#7a5a3c'), [-3.9, 0.75, -0.6], [0, 0, 0], 1, 'trunk');
  addS(statics, new THREE.SphereGeometry(0.75, 22, 16), mat('#79b866'), [-3.9, 1.9, -0.6], [0, 0, 0], [1, 0.9, 1], 'crownL');
  addS(statics, box(0.9, 0.12, 0.9), mat('#c99a63'), [-4.2, 0.06, 1.6], [0, 0, 0], 1, 'sandbox');
  addS(statics, box(0.8, 0.02, 0.8), mat('#f0dca6'), [-4.2, 0.11, 1.6], [0, 0, 0], 1, 'sand', { cast: false });
  addS(statics, new THREE.SphereGeometry(0.12, 16, 12), mat('#e0574b'), [-3.0, 0.12, -0.6], [0, 0, 0], 1, 'ball');

  // ================= RIGHT NEIGHBOUR: veggie beds, bench, tree, bird bath =================
  for (let k = 0; k < 3; k++) {
    const z = -1.9 + k * 0.9;
    addS(statics, box(1.5, 0.25, 0.55), mat('#a87a48'), [3.6, 0.125, z], [0, 0, 0], 1, 'bed' + k);
    addS(statics, box(1.4, 0.02, 0.45), mat('#6b4a32'), [3.6, 0.25, z], [0, 0, 0], 1, 'soil', { cast: false });
    for (let j = 0; j < 6; j++) addS(statics, new THREE.SphereGeometry(0.07, 10, 8), mat(k === 1 ? '#e0574b' : '#5fa35a'), [3.0 + j * 0.24, 0.3, z + (j % 2 ? 0.1 : -0.1)], [0, 0, 0], 1, 'veg' + k);
  }
  addS(statics, box(1.1, 0.06, 0.4), mat('#b98a56'), [2.6, 0.42, 1.8], [0, 0, 0], 1, 'bench');
  addS(statics, box(1.1, 0.35, 0.06), mat('#b98a56'), [2.6, 0.62, 1.98], [0, 0, 0], 1, 'bench');
  for (const dx of [-0.45, 0.45]) addS(statics, box(0.06, 0.42, 0.36), mat('#6f5a44'), [2.6 + dx, 0.21, 1.82], [0, 0, 0], 1, 'bench');
  addS(statics, new THREE.CylinderGeometry(0.1, 0.13, 1.6, 10), mat('#7a5a3c'), [4.4, 0.8, 1.3], [0, 0, 0], 1, 'trunk');
  addS(statics, new THREE.SphereGeometry(0.8, 22, 16), mat('#6aa85e'), [4.4, 2.0, 1.3], [0, 0, 0], [1, 0.9, 1], 'crownR');
  addS(statics, new THREE.CylinderGeometry(0.05, 0.08, 0.5, 12), mat('#c9c4bb'), [2.4, 0.25, 0.2], [0, 0, 0], 1, 'bath');
  addS(statics, new THREE.CylinderGeometry(0.25, 0.15, 0.08, 20), mat('#c9c4bb'), [2.4, 0.54, 0.2], [0, 0, 0], 1, 'bath');
  addS(statics, new THREE.CircleGeometry(0.2, 20), mat('#9fd3ee'), [2.4, 0.585, 0.2], [-Math.PI / 2, 0, 0], 1, 'bathW', { cast: false });

  // ================= TERRACE + HOUSE WALL (front) =================
  const paveTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9d2c5'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c4bcae'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
  paveTex.wrapS = paveTex.wrapT = THREE.RepeatWrapping; paveTex.repeat.set(8, 2);
  add(scene, new THREE.PlaneGeometry(10.4, 2.0), mat('#ffffff', { map: paveTex }), [0, 0.003, 3.72], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'terrace' });
  addS(statics, box(10.4, 3.0, 0.3), mat('#f1ebe0'), [0, 1.5, 4.85], [0, 0, 0], 1, 'housewall');
  // terrace table + chairs
  addS(statics, new THREE.CylinderGeometry(0.4, 0.4, 0.04, 24), mat('#f4f2ec'), [0.9, 0.7, 3.5], [0, 0, 0], 1, 'table');
  addS(statics, new THREE.CylinderGeometry(0.04, 0.04, 0.7, 8), mat('#8b8f96'), [0.9, 0.35, 3.5], [0, 0, 0], 1, 'table');
  for (const dx of [-0.6, 0.6]) { addS(statics, box(0.4, 0.05, 0.4), mat('#e0574b'), [0.9 + dx, 0.42, 3.5], [0, 0, 0], 1, 'chair'); addS(statics, box(0.05, 0.42, 0.4), mat('#e0574b'), [0.9 + dx * 1.35, 0.63, 3.5], [0, 0, 0], 1, 'chair'); }
  addS(statics, new THREE.CylinderGeometry(0.18, 0.14, 0.35, 16), mat('#c4692d'), [-3.0, 0.175, 3.25], [0, 0, 0], 1, 'pot');
  addS(statics, new THREE.SphereGeometry(0.25, 16, 12), mat('#5fa35a'), [-3.0, 0.5, 3.25], [0, 0, 0], 1, 'potPlant');


  // ================= OUR GARDEN: details outside the enclosure =================
  addS(statics, box(0.24, 0.03, 2.6), mat('#7a5638'), [1.47, 0.015, 1.05], [0, 0, 0], 1, 'flowerbed', { cast: false });
  const fl = ['#f2c14e', '#e98aa5', '#ffffff', '#b58ae0', '#f08a5d'];
  for (let i = 0; i < 26; i++) {
    const z = -0.2 + i * 0.1, x = 1.42 + (i % 2) * 0.1;
    addS(statics, new THREE.CylinderGeometry(0.008, 0.008, 0.16 + (i % 3) * 0.04, 5), mat('#4f8f52'), [x, 0.09, z], [0, 0, 0], 1, 'stems', { cast: false });
    addS(statics, new THREE.SphereGeometry(0.035, 10, 8), mat(fl[i % 5]), [x, 0.18 + (i % 3) * 0.04, z], [0, 0, 0], [1, 0.7, 1], 'blooms');
  }
  [[0.15, 2.55], [0.0, 2.2], [0.12, 1.85]].forEach(([x, z], i) => addS(statics, new THREE.CylinderGeometry(0.14, 0.15, 0.03, 18), mat('#c9c4bb'), [x, 0.015, z], [0, i, 0], [1, 1, 0.85], 'stones', { cast: false }));
  addS(statics, new THREE.CylinderGeometry(0.07, 0.1, 1.3, 10), mat('#7a5a3c'), [-1.3, 0.65, 2.42], [0, 0, 0], 1, 'gtrunk');
  O.crown = add(scene, new THREE.SphereGeometry(0.5, 22, 16), new THREE.MeshLambertMaterial({ color: '#6fae62' }), [-1.3, 1.55, 2.42], [0, 0, 0], [1, 0.9, 1], { group: 'gcrown' });
  O.crown2 = add(scene, new THREE.SphereGeometry(0.32, 18, 12), new THREE.MeshLambertMaterial({ color: '#7cbf6c' }), [-1.05, 1.75, 2.3], [0, 0, 0], 1, { group: 'gcrown' });
  const gn = group(statics, [1.47, 0, -0.5], [0, -0.9, 0]);
  addS(gn, new THREE.CylinderGeometry(0.05, 0.07, 0.12, 12), mat('#3b7fc4'), [0, 0.06, 0], [0, 0, 0], 1, 'gnome');
  addS(gn, new THREE.SphereGeometry(0.045, 12, 10), mat('#f2c9a6'), [0, 0.16, 0], [0, 0, 0], 1, 'gnome');
  addS(gn, new THREE.SphereGeometry(0.04, 12, 10), mat('#ffffff'), [0, 0.13, 0.03], [0, 0, 0], [1, 1, 0.6], 'gnome');
  addS(gn, new THREE.ConeGeometry(0.05, 0.12, 12), mat('#e0574b'), [0, 0.24, 0], [0, 0, 0], 1, 'gnome');
  const wc = group(statics, [1.46, 0, -1.05], [0, -0.5, 0]);
  addS(wc, new THREE.CylinderGeometry(0.07, 0.07, 0.14, 14), mat('#5fa3a0'), [0, 0.07, 0], [0, 0, 0], 1, 'can');
  addS(wc, new THREE.CylinderGeometry(0.012, 0.015, 0.16, 8), mat('#5fa3a0'), [0.1, 0.11, 0], [0, 0, -0.9], 1, 'can');

  // ================= inside the future enclosure: stones, a mound, rosemary, gravel patch =================
  const stoneM = mat('#bdb6aa'), stoneM2 = mat('#a9a296');
  [[-1.0, -2.15, 0.13], [-0.85, -2.25, 0.09], [1.0, 1.25, 0.11], [-1.02, 1.22, 0.1], [-0.1, -2.2, 0.08]].forEach(([x, z, r], i) =>
    addS(statics, new THREE.DodecahedronGeometry(r, 0), i % 2 ? stoneM2 : stoneM, [x, r * 0.45, z], [i, i * 2, 0], [1.2, 0.6, 1], 'encStone' + i));
  addS(statics, new THREE.SphereGeometry(0.34, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#b8a47c'), [0.85, 0, 0.35], [0, 0, 0], [1, 0.32, 1.15], 'mound');
  addS(statics, new THREE.DodecahedronGeometry(0.1, 0), stoneM, [0.92, 0.09, 0.35], [0.4, 1, 0], [1.3, 0.55, 1], 'moundStone');
  for (let i = 0; i < 4; i++) { const a = i * 1.7; addS(statics, new THREE.SphereGeometry(0.11, 14, 10), mat(i % 2 ? '#7f9f7a' : '#8aab84'), [-0.98 + Math.cos(a) * 0.08, 0.1, -1.75 + Math.sin(a) * 0.08], [0, 0, 0], [1, 1.25, 1], 'rosemary'); }
  const gravelTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#d8cdb6'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 2, h / 2 - 2, 0, 0, 7); g.fill(); for (let i = 0; i < 260; i++) { g.fillStyle = ['#bfb39a', '#ece3cf', '#a89c86'][i % 3]; const a = Math.random() * 7, r = Math.random() * (w / 2 - 8); g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r * 0.98, 3 + Math.random() * 3, 0, 7); g.fill(); } });
  add(scene, new THREE.PlaneGeometry(0.75, 0.5), new THREE.MeshLambertMaterial({ map: gravelTex, transparent: true, depthWrite: false }), [0.0, 0.003, -1.2], [-Math.PI / 2, 0, 0.2], 1, { cast: false, noPass: true });

  // ================= stage 0: little bed with a low edging ("Beetrand") =================
  O.pen = group(scene, [PEN.x, 0, PEN.z]);
  const edgeM = mat('#b98a56');
  O.penBoards = [];
  [[0, PEN.d / 2, PEN.w + 0.02, 0.02], [0, -PEN.d / 2, PEN.w + 0.02, 0.02], [PEN.w / 2, 0, 0.02, PEN.d - 0.02], [-PEN.w / 2, 0, 0.02, PEN.d - 0.02]].forEach(([x, z, w, d], i) => {
    O.penBoards.push(add(O.pen, boxB(w, 0.1, d), edgeM, [x, 0, z], [0, 0, 0], 1, { group: 'pen' }));
  });
  add(O.pen, new THREE.PlaneGeometry(PEN.w - 0.02, PEN.d - 0.02), mat('#8a6440'), [0, 0.004, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'penSoil' });
  [[0.3, 0.2, '#f2c14e'], [0.35, -0.22, '#e98aa5'], [0.12, -0.3, '#ffffff']].forEach(([x, z, c]) => {
    add(O.pen, new THREE.CylinderGeometry(0.007, 0.007, 0.14, 5), mat('#4f8f52'), [x, 0.07, z], [0, 0, 0], 1, { group: 'penFl', cast: false });
    add(O.pen, new THREE.SphereGeometry(0.03, 10, 8), mat(c), [x, 0.15, z], [0, 0, 0], [1, 0.7, 1], { group: 'penFl' });
  });
  // escape hole just outside the left edging + dirt mound + flying dirt
  O.escHole = add(scene, new THREE.CircleGeometry(0.075, 20), mat('#3e2a1c'), [PEN.x - PEN.w / 2 - 0.13, 0.005, PEN.z + 0.02], [-Math.PI / 2, 0, 0], [1, 0.8, 1], { cast: false, group: 'escHole' });
  O.escMound = add(scene, new THREE.SphereGeometry(0.09, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#9a7350'), [PEN.x - PEN.w / 2 - 0.24, 0, PEN.z + 0.12], [0, 0, 0], [1, 0.75, 0.8], { group: 'escMound' });
  O.dirt = [];
  for (let i = 0; i < 14; i++) { const d = add(scene, new THREE.SphereGeometry(0.008, 8, 6), mat('#6b4a32'), [0, 0, 0], [0, 0, 0], 1, { cast: false, group: 'dirt' + i }); d.userData.seed = [R(), R(), R()]; O.dirt.push(d); }

  // ================= stage 1: enclosure walls (solid boards, 20 cm in the ground, overhanging cap) =================
  const plankTex = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#d6ad78'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(150,100,55,0.18)'; g.fillRect(0, Math.random() * h, w, 2); }
    g.fillStyle = '#a97c4c'; for (let k = 1; k < 7; k++) g.fillRect(0, k * h / 7 - 3, w, 6);
  });
  O.wallMat = new THREE.MeshLambertMaterial({ map: plankTex });
  const capM = mat('#8c6a48');
  const { x0, x1, z0, z1, H, T, DEPTH } = ENC;
  O.walls = []; O.wallTrench = [];
  const sides = [   // [cx, cz, lenAxis, len, inward normal]
    [(x0 + x1) / 2, z1, 'x', x1 - x0 + T, [0, -1]],    // front
    [x0, (z0 + z1) / 2, 'z', z1 - z0 - T, [1, 0]],      // left
    [(x0 + x1) / 2, z0, 'x', x1 - x0 + T, [0, 1]],      // back
    [x1, (z0 + z1) / 2, 'z', z1 - z0 - T, [-1, 0]],     // right
  ];
  sides.forEach(([cx, cz, ax, len, n], i) => {
    const g = group(scene, [cx, 0, cz]);
    const w = ax === 'x' ? [len, T] : [T, len];
    add(g, box(w[0], H + DEPTH, w[1]), O.wallMat, [0, (H - DEPTH) / 2, 0], [0, 0, 0], 1, { group: 'wall' + i });
    // cap overhangs inwards (escape guard), never flush: 2 mm gap above the boards, corner caps at different heights
    const cw = 0.08, ch = 0.03, off = 0.016, y = H + 0.002 + (i % 2 ? 0.004 : 0) + ch / 2;
    const cs = ax === 'x' ? [len + 0.008 + 0.06, ch, cw] : [cw, ch, len + 0.06];
    add(g, box(...cs), capM, [n[0] * off, y, n[1] * off], [0, 0, 0], 1, { group: 'wall' + i });
    O.walls.push(g);
    const tr = add(scene, new THREE.PlaneGeometry(ax === 'x' ? len + 0.06 : 0.1, ax === 'x' ? 0.1 : len + 0.06), mat('#4a3424'), [cx, 0.005, cz], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'trench' + i });
    O.wallTrench.push(tr);
  });

  // ================= stage 2: cold frame (Frühbeet) with a real entrance, glass panes, hinged lid =================
  O.fb = group(scene, [FB.x, 0, FB.z]);
  const fbWood = mat('#c9955e'), fbFrame = mat('#f1ece2');
  const W = FB.W, D = FB.D, HB = FB.HB, t = 0.025;
  O.fbWalls = [];
  // front wall (+z) with door opening: extruded shape with hole
  const fws = new THREE.Shape(); fws.moveTo(-W / 2, 0); fws.lineTo(W / 2, 0); fws.lineTo(W / 2, HB); fws.lineTo(-W / 2, HB); fws.closePath();
  const dx = FB.DOOR_X - FB.x;
  const dh = new THREE.Path(); dh.moveTo(dx - FB.DOOR_W / 2, 0.004); dh.lineTo(dx + FB.DOOR_W / 2, 0.004); dh.lineTo(dx + FB.DOOR_W / 2, FB.DOOR_H); dh.lineTo(dx - FB.DOOR_W / 2, FB.DOOR_H); dh.closePath(); fws.holes.push(dh);
  { const p = group(O.fb, [0, 0, D / 2 - t]); add(p, new THREE.ExtrudeGeometry(fws, { depth: t, bevelEnabled: false }), fbWood, [0, 0, 0], [0, 0, 0], 1, { group: 'fb' }); O.fbWalls.push(p); }
  [[0, -D / 2 + t / 2, W, t], [-W / 2 + t / 2, 0, t, D - 2 * t], [W / 2 - t / 2, 0, t, D - 2 * t]].forEach(([x, z, w, d]) => {
    const p = group(O.fb, [x, 0, z]); add(p, boxB(w, HB, d), fbWood, [0, 0, 0], [0, 0, 0], 1, { group: 'fb' }); O.fbWalls.push(p);
  });
  // door flap (slides down over the opening at night), sits 6 mm in front of the wall
  O.fbFlap = group(O.fb, [dx - FB.DOOR_W / 2 - 0.015, 0.002, D / 2 + 0.008]);
  add(O.fbFlap, boxB(FB.DOOR_W + 0.03, FB.DOOR_H + 0.02, 0.012), mat('#a8784a'), [(FB.DOOR_W + 0.03) / 2, 0, 0], [0, 0, 0], 1, { group: 'flap' });
  add(O.fbFlap, new THREE.CylinderGeometry(0.008, 0.008, FB.DOOR_H + 0.02, 8), mat('#6b6f78'), [0, (FB.DOOR_H + 0.02) / 2, 0], [0, 0, 0], 1, { group: 'flap' });
  // soil inside (with the pit hole), 4 mm above ground
  const soilS = new THREE.Shape(); const sx0 = -W / 2 + t, sx1 = W / 2 - t, sz0 = -D / 2 + t, sz1 = D / 2 - t;
  soilS.moveTo(sx0, -sz0); soilS.lineTo(sx1, -sz0); soilS.lineTo(sx1, -sz1); soilS.lineTo(sx0, -sz1); soilS.closePath();
  soilS.holes.push(rectPath(PIT.x - FB.x - PIT.w / 2, PIT.z - FB.z - PIT.d / 2, PIT.x - FB.x + PIT.w / 2, PIT.z - FB.z + PIT.d / 2));
  O.soilMat = mat('#8a6440');
  add(O.fb, new THREE.ShapeGeometry(soilS), O.soilMat, [0, 0.004, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'fbSoil' });
  // pit lid (soil) until the pit is dug
  O.pitPlug = add(O.fb, new THREE.PlaneGeometry(PIT.w, PIT.d), O.soilMat, [PIT.x - FB.x, 0.004, PIT.z - FB.z], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'fbSoil' });
  // glass superstructure: posts + panes (noPass) + lid
  O.fbGlass = group(O.fb);
  const HF = FB.HF, HK = FB.HK, post = 0.022;
  const hAt = z => lerp(HK, HF, (z + D / 2) / D);
  for (const [px, pz] of [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2], [0, -D / 2], [0, D / 2]]) {
    const hh = hAt(pz) - HB;
    add(O.fbGlass, boxB(post, hh, post), fbFrame, [px + (px < 0 ? post / 2 : px > 0 ? -post / 2 : 0), HB, pz + (pz < 0 ? post / 2 : -post / 2)], [0, 0, 0], 1, { group: 'fbFrame' });
  }
  const gm = glassMat(0.16);
  add(O.fbGlass, new THREE.PlaneGeometry(W, HF - HB), gm, [0, HB + (HF - HB) / 2, D / 2 - 0.012], [0, 0, 0], 1, NP);
  add(O.fbGlass, new THREE.PlaneGeometry(W, HK - HB), gm, [0, HB + (HK - HB) / 2, -D / 2 + 0.012], [0, 0, 0], 1, NP);
  for (const sx of [-1, 1]) {
    const s = new THREE.Shape(); s.moveTo(-D / 2, 0); s.lineTo(D / 2, 0); s.lineTo(D / 2, HF - HB); s.lineTo(-D / 2, HK - HB); s.closePath();
    add(O.fbGlass, new THREE.ShapeGeometry(s), gm, [sx * (W / 2 - 0.012), HB, 0], [0, Math.PI / 2, 0], 1, NP);
  }
  // lid hinged at the back top edge
  O.fbLid = group(O.fb, [0, HK + 0.004, -D / 2]);
  const L = Math.hypot(D, HK - HF), ang = Math.atan2(HK - HF, D);
  const lidIn = group(O.fbLid, [0, 0, 0], [ang, 0, 0]);
  add(lidIn, new THREE.PlaneGeometry(W, L), gm, [0, 0.004, L / 2], [-Math.PI / 2, 0, 0], 1, NP);
  for (const lx of [-W / 2 + 0.015, W / 2 - 0.015]) add(lidIn, box(0.03, 0.02, L), fbFrame, [lx, 0.01, L / 2], [0, 0, 0], 1, { group: 'fbLid' });
  for (const lz of [0.015, L - 0.015]) add(lidIn, box(W, 0.02, 0.03), fbFrame, [0, 0.01, lz], [0, 0, 0], 1, { group: 'fbLid' });
  // top rails of the frame
  add(O.fbGlass, box(W, 0.02, 0.03), fbFrame, [0, HF - 0.01, D / 2 - 0.015], [0, 0, 0], 1, { group: 'fbFrame' });
  add(O.fbGlass, box(W, 0.02, 0.03), fbFrame, [0, HK - 0.01, -D / 2 + 0.015], [0, 0, 0], 1, { group: 'fbFrame' });
  for (const sx of [-1, 1]) add(O.fbGlass, box(0.03, 0.02, L), fbFrame, [sx * (W / 2 - 0.015), (HK + HF) / 2 - 0.01, 0], [ang, 0, 0], 1, { group: 'fbFrame' });
  for (const sx of [-1, 1]) add(O.fbGlass, box(0.03, 0.02, D), fbFrame, [sx * (W / 2 - 0.015), HB + 0.01, 0], [0, 0, 0], 1, { group: 'fbFrame' });
  // rosemary + thyme inside the frame (OBI tip)

  // ================= stage 3: heat/UV lamp hanging from the frame + warm stone =================
  O.lamp = group(O.fb, [LAMP.x - FB.x, 0, LAMP.z - FB.z]);
  O.lampHang = group(O.lamp, [0, 0, 0]);
  add(O.lampHang, new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6), mat('#3b3f48'), [0, 0.06, 0], [0, 0, 0], 1, { group: 'lamp', cast: false });
  add(O.lampHang, new THREE.CylinderGeometry(0.03, 0.065, 0.075, 20, 1, true), mat('#3f6b57', { side: THREE.DoubleSide }), [0, -0.035, 0], [0, 0, 0], 1, { group: 'lamp' });
  O.bulbMat = new THREE.MeshBasicMaterial({ color: '#c9c9c0' });
  O.bulb = add(O.lampHang, new THREE.SphereGeometry(0.026, 14, 10), O.bulbMat, [0, -0.06, 0], [0, 0, 0], 1, { group: 'bulb', cast: false });
  O.lampHome = 0.40;           // hang height of the lamp group (bulb at ~0.34)
  O.warmStone = add(O.fb, new THREE.CylinderGeometry(0.11, 0.12, 0.022, 7), mat('#c8bfb0'), [LAMP.x - FB.x, 0.011, LAMP.z - FB.z], [0, 0.3, 0], 1, { group: 'warmStone' });
  O.glowMat = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0, depthWrite: false });
  O.glow = add(O.fb, new THREE.CircleGeometry(0.15, 32), O.glowMat, [LAMP.x - FB.x, 0.026, LAMP.z - FB.z], [-Math.PI / 2, 0, 0], 1, NP);
  O.coneMat = new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  O.cone = add(O.fb, new THREE.CylinderGeometry(0.05, 0.15, 0.3, 24, 1, true), O.coneMat, [LAMP.x - FB.x, 0.17, LAMP.z - FB.z], [0, 0, 0], 1, NP);

  // ================= stage 6: sleeping pit inside the frame (real hole, walls, leaves) =================
  O.pit = group(scene, [PIT.x, 0, PIT.z]);
  const pitM = new THREE.MeshLambertMaterial({ color: '#5e4330', side: THREE.DoubleSide });
  O.pitWalls = group(O.pit);
  [[0, PIT.d / 2, PIT.w, 0], [0, -PIT.d / 2, PIT.w, 0], [PIT.w / 2, 0, PIT.d, Math.PI / 2], [-PIT.w / 2, 0, PIT.d, Math.PI / 2]].forEach(([x, z, w, ry]) =>
    add(O.pitWalls, new THREE.PlaneGeometry(w, PIT.depth), pitM, [x, -PIT.depth / 2, z], [0, ry, 0], 1, { cast: false, group: 'pit' }));
  add(O.pitWalls, new THREE.PlaneGeometry(PIT.w, PIT.d), mat('#4d3626'), [0, -PIT.depth, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'pit' });
  const leafTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b5642c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { g.fillStyle = ['#d98b3a', '#a85a2a', '#e0a545', '#8f4a22', '#c4692d'][i % 5]; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 12, 6, Math.random() * 3, 0, 7); g.fill(); }
  });
  O.leafMat = new THREE.MeshLambertMaterial({ map: leafTex });
  O.pitLeaves = add(O.pit, boxB(PIT.w - 0.004, 1, PIT.d - 0.004), O.leafMat, [0, -PIT.depth, 0], [0, 0, 0], [1, 0.001, 1], { cast: false, group: 'pitLeaves' });
  O.dugPile = add(scene, new THREE.SphereGeometry(0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#7a5638'), [PIT.x - 0.02, 0.004, PIT.z + 0.19], [0, 0, 0], [1.3, 0.5, 0.45], { group: 'dugPile' });

  // ================= stage 4: salad plate, herb meadow, hay =================
  O.plate = plate('#f4f2ec');
  O.plate.position.set(0.1, 0, -0.15); scene.add(O.plate);
  for (let i = 0; i < 5; i++) { const a = i * 1.25; add(O.plate, new THREE.SphereGeometry(0.05, 12, 8), mat(i % 2 ? '#a7d66f' : '#8fcf5f'), [Math.cos(a) * 0.05, 0.035, Math.sin(a) * 0.05], [0.3, a, 0], [1, 0.3, 0.75], { group: 'salad' }); }
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.5, bx = Math.cos(a) * 0.08, bz = Math.sin(a) * 0.08; add(O.plate, new THREE.SphereGeometry(0.016, 12, 10), mat('#e8443a'), [bx, 0.03, bz], [0.3, 0, 0], [1, 1.25, 1], { group: 'berry' }); add(O.plate, new THREE.ConeGeometry(0.012, 0.01, 6), mat('#4f9a45'), [bx, 0.05, bz], [0.3, 0, 0], 1, { group: 'berry' }); }
  O.herbs = [];
  const herbAt = (dx, dz) => group(scene, [HERB.x + dx, 0, HERB.z + dz]);
  // dandelion rosettes (with yellow flowers)
  { const g = herbAt(0, 0), hp = [];
    [[0, 0], [0.22, 0.12], [-0.12, 0.24], [0.1, -0.22], [-0.25, -0.08]].forEach(([x, z], j) => {
      const r = group(g, [x, 0, z]);
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + j; add(r, new THREE.SphereGeometry(0.05, 10, 6), mat('#6fb04e'), [Math.cos(a) * 0.045, 0.012, Math.sin(a) * 0.045], [0, -a, 0], [1.1, 0.12, 0.32], { group: 'dand' + j, cast: false }); }
      add(r, new THREE.CylinderGeometry(0.004, 0.004, 0.09, 5), mat('#5f9a45'), [0.01, 0.045, 0], [0, 0, 0.1], 1, { group: 'dand' + j, cast: false });
      add(r, new THREE.SphereGeometry(0.02, 12, 8), mat('#f6c933'), [0.015, 0.092, 0], [0, 0, 0], [1, 0.55, 1], { group: 'dand' + j });
      hp.push(r);
    });
    O.herbs.push({ g, parts: hp }); }
  // plantain (Wegerich): broad dark leaves + seed spikes
  { const g = herbAt(-0.22, 0.38), hp = [];
    [[0, 0], [0.24, 0.05], [0.08, 0.2]].forEach(([x, z], j) => {
      const r = group(g, [x, 0, z]);
      for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + j; add(r, new THREE.SphereGeometry(0.05, 10, 6), mat('#4f8f45'), [Math.cos(a) * 0.04, 0.012, Math.sin(a) * 0.04], [0, -a, 0], [1, 0.14, 0.55], { group: 'weg' + j, cast: false }); }
      add(r, new THREE.CylinderGeometry(0.006, 0.004, 0.08, 6), mat('#7a6a45'), [0, 0.06, 0], [0, 0, 0], 1, { group: 'weg' + j });
      hp.push(r);
    });
    O.herbs.push({ g, parts: hp }); }
  // clover patch
  { const g = herbAt(0.3, -0.3), hp = [];
    for (let j = 0; j < 9; j++) {
      const r = group(g, [(R() - 0.5) * 0.3, 0, (R() - 0.5) * 0.24]);
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; add(r, new THREE.CircleGeometry(0.016, 10), mat('#5fae55'), [Math.cos(a) * 0.016, 0.03, Math.sin(a) * 0.016], [-Math.PI / 2, 0, 0], 1, { group: 'klee' + j, cast: false }); }
      add(r, new THREE.CylinderGeometry(0.002, 0.002, 0.03, 4), mat('#4f8f45'), [0, 0.015, 0], [0, 0, 0], 1, { group: 'klee' + j, cast: false });
      if (j % 3 === 0) add(r, new THREE.SphereGeometry(0.012, 10, 8), mat('#f2f2f2'), [0.01, 0.045, 0], [0, 0, 0], 1, { group: 'klee' + j });
      hp.push(r);
    }
    O.herbs.push({ g, parts: hp }); }
  // hay heap
  { const g = herbAt(-0.38, -0.32), hp = [];
    const hm = mat('#e3c76a'), hm2 = mat('#cfae4e');
    for (let j = 0; j < 26; j++) { const r = group(g, [(R() - 0.5) * 0.14, 0.012 + R() * 0.03, (R() - 0.5) * 0.12], [R() * 0.6, R() * 3, Math.PI / 2 + (R() - 0.5) * 0.5]); add(r, new THREE.CylinderGeometry(0.004, 0.004, 0.13, 4), j % 2 ? hm : hm2, [0, 0, 0], [0, 0, 0], 1, { group: 'hay', cast: false }); hp.push(r); }
    add(g, new THREE.SphereGeometry(0.08, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hm, [0, 0, 0], [0, 0, 0], [1, 0.45, 0.9], { group: 'hay' });
    O.herbs.push({ g, parts: hp }); }

  // ================= stage 5: sunken water dish + watering can =================
  O.dish = group(scene, [DISH.x, 0, DISH.z]);
  { const pts = [[0, -0.035], [0.13, -0.035], [0.155, -0.02], [DISH.r + 0.008, 0.006], [DISH.r - 0.012, 0.008], [0.135, -0.012], [0.1, -0.022], [0, -0.022]].map(([x, y]) => new THREE.Vector2(x, y));
    add(O.dish, new THREE.LatheGeometry(pts, 40), mat('#c4692d', { side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], 1, { group: 'dish' }); }
  O.dishWaterMat = new THREE.MeshLambertMaterial({ color: '#8fd0ee', transparent: true, opacity: 0.85 });
  O.dishWater = add(O.dish, new THREE.CircleGeometry(0.14, 32), O.dishWaterMat, [0, -0.004, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'dishWater' });
  O.dishHole = add(scene, new THREE.CircleGeometry(DISH.r + 0.02, 32), mat('#4a3424'), [DISH.x, 0.004, DISH.z], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'dishHole' });
  O.can = group(scene, [DISH.x + 0.22, 0.25, DISH.z]);
  O.canTilt = group(O.can);
  add(O.canTilt, new THREE.CylinderGeometry(0.07, 0.07, 0.14, 16), mat('#5fa3a0'), [0, 0, 0], [0, 0, 0], 1, { group: 'can2' });
  add(O.canTilt, new THREE.CylinderGeometry(0.012, 0.016, 0.17, 8), mat('#5fa3a0'), [-0.1, 0.04, 0], [0, 0, 0.9], 1, { group: 'can2' });
  add(O.canTilt, new THREE.TorusGeometry(0.05, 0.01, 6, 16, Math.PI), mat('#4b8a87'), [0.05, 0.07, 0], [0, 0, -0.6], 1, { group: 'can2' });
  O.streamMat = new THREE.MeshBasicMaterial({ color: '#bfe6f7', transparent: true, opacity: 0.8, depthWrite: false });
  O.stream = add(scene, new THREE.CylinderGeometry(0.006, 0.01, 1, 6), O.streamMat, [0, 0, 0], [0, 0, 0], 1, NP);

  // ================= stage 6: rat + marten (night visitors) =================
  O.rat = critter('#8a8a92', '#b9b9c0', 0.7); scene.add(O.rat);
  O.marder = critter('#7a5038', '#efe0c0', 1.25); scene.add(O.marder);

  // ================= stage 7: autumn food dish, kitchen scale =================
  O.fdish = plate('#d9a441', 0.55); O.fdish.position.set(0.1, 0, 0.35); scene.add(O.fdish);
  for (let i = 0; i < 4; i++) { const a = i * 1.6; add(O.fdish, new THREE.SphereGeometry(0.04, 10, 6), mat('#6fb04e'), [Math.cos(a) * 0.035, 0.03, Math.sin(a) * 0.035], [0, -a, 0], [1.1, 0.15, 0.4], { group: 'fdishHerb' }); }
  O.scale = group(scene, [SCALE_P.x, 0, SCALE_P.z]);
  add(O.scale, box(0.3, 0.05, 0.26), mat('#f4f2ec'), [0, 0.025, 0], [0, 0, 0], 1, { group: 'scale' });
  add(O.scale, new THREE.CylinderGeometry(0.125, 0.125, 0.016, 32), mat('#c9ccd2'), [0, 0.058, -0.015], [0, 0, 0], 1, { group: 'scalePlate' });
  O.dispTex = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#2f3a32'; g.fillRect(0, 0, w, h); });
  O.dispCtx = O.dispTex.image.getContext('2d');
  add(O.scale, new THREE.PlaneGeometry(0.13, 0.042), new THREE.MeshBasicMaterial({ map: O.dispTex }), [0, 0.025, 0.1305], [0, 0, 0], 1, { group: 'scaleDisp', cast: false });

  // ================= stage 8: winter box on the terrace + separate fridge at the house wall =================
  O.wbox = group(scene, [WBOX.x, 0.004, WBOX.z]);
  const BW = 0.36, BD = 0.28, BH = 0.2, bt = 0.012, boxM = mat('#9fb7c4');
  O.wbBase = add(O.wbox, boxB(BW, bt, BD), boxM, [0, 0, 0], [0, 0, 0], 1, { group: 'wbox' });
  O.wbWalls = [];
  [[0, BD / 2 - bt / 2, BW, bt], [0, -BD / 2 + bt / 2, BW, bt], [BW / 2 - bt / 2, 0, bt, BD - 2 * bt], [-BW / 2 + bt / 2, 0, bt, BD - 2 * bt]].forEach(([x, z, w, d]) => {
    const p = group(O.wbox, [x, bt, z]); add(p, boxB(w, BH - bt, d), boxM, [0, 0, 0], [0, 0, 0], 1, { group: 'wbox' }); O.wbWalls.push(p);
  });
  O.wbSoil = add(O.wbox, boxB(BW - 2 * bt - 0.004, 1, BD - 2 * bt - 0.004), mat('#6b4a32'), [0, bt, 0], [0, 0, 0], [1, 0.001, 1], { cast: false, group: 'wbSoil' });
  O.wbLeafMat = new THREE.MeshLambertMaterial({ map: leafTex });
  O.wbLeaves = add(O.wbox, boxB(BW - 2 * bt - 0.004, 1, BD - 2 * bt - 0.004), O.wbLeafMat, [0, bt + 0.05, 0], [0, 0, 0], [1, 0.001, 1], { cast: false, group: 'wbLeaves' });
  O.fallLeaves = [];
  for (let i = 0; i < 16; i++) { const l = add(O.wbox, new THREE.CircleGeometry(0.022, 8), mat(['#d98b3a', '#c4692d', '#e0a545', '#a85a2a'][i % 4], { side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], [1, 0.6, 1], { cast: false, group: 'fallLeaf' }); l.userData.seed = [R(), R(), R()]; O.fallLeaves.push(l); }
  O.WB = { BW, BD, BH, bt };
  // fridge: hollow body (so the box can go in), shelf, door hinged on the left, display
  O.fridge = group(scene, [FRIDGE.x, 0, FRIDGE.z], [0, Math.PI, 0]);
  const FW = FRIDGE.W, FH = FRIDGE.H, FD = FRIDGE.D, ft = 0.03, fM = mat('#f2f5f7'), fIn = mat('#dbe5ea');
  add(O.fridge, boxB(FW, ft, FD), fM, [0, 0.03, 0], [0, 0, 0], 1, { group: 'fridge' });
  add(O.fridge, boxB(FW, ft, FD), fM, [0, FH - ft, 0], [0, 0, 0], 1, { group: 'fridge' });
  add(O.fridge, boxB(ft, FH - 0.03, FD), fM, [-FW / 2 + ft / 2, 0.03, 0], [0, 0, 0], 1, { group: 'fridge' });
  add(O.fridge, boxB(ft, FH - 0.03, FD), fM, [FW / 2 - ft / 2, 0.03, 0], [0, 0, 0], 1, { group: 'fridge' });
  add(O.fridge, boxB(FW - 2 * ft, FH - 0.06, ft), fIn, [0, 0.06, -FD / 2 + ft / 2], [0, 0, 0], 1, { group: 'fridge' });
  add(O.fridge, boxB(FW - 2 * ft - 0.004, 0.012, FD - ft - 0.03), mat('#f7fbfd'), [0, 0.38, ft / 2 - 0.012], [0, 0, 0], 1, { group: 'fshelf' });
  for (const sx of [-1, 1]) add(O.fridge, box(0.04, 0.03, 0.04), mat('#9aa0a8'), [sx * (FW / 2 - 0.05), 0.015, FD / 2 - 0.06], [0, 0, 0], 1, { group: 'fridge' });
  O.fDoor = group(O.fridge, [-FW / 2, 0.03, FD / 2]);
  add(O.fDoor, boxB(FW, FH - 0.03, 0.035), fM, [FW / 2, 0, 0.0175], [0, 0, 0], 1, { group: 'fdoor' });
  add(O.fDoor, boxB(0.025, 0.22, 0.03), mat('#9aa0a8'), [FW - 0.05, 0.42, 0.05], [0, 0, 0], 1, { group: 'fdoor' });
  O.fDispTex = canvasTex(160, 80, (g, w, h) => { g.fillStyle = '#20324a'; g.fillRect(0, 0, w, h); g.fillStyle = '#8fe0ff'; g.font = '800 54px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('5°C', w / 2, h / 2 + 2); });
  add(O.fDoor, new THREE.PlaneGeometry(0.12, 0.06), new THREE.MeshBasicMaterial({ map: O.fDispTex }), [FW / 2, 0.66, 0.0365], [0, 0, 0], 1, { group: 'fdisp', cast: false });

  // ================= seasonal: lawn leaves, rain / snow, butterflies, passing car =================
  O.lawnLeaves = group(scene);
  for (let i = 0; i < 90; i++) add(O.lawnLeaves, new THREE.CircleGeometry(0.03, 8), mat(['#d98b3a', '#c4692d', '#e0a545', '#b5502a'][i % 4]), [R() * 3.1 - 1.55, 0.006, R() * 5.2 - 2.5], [-Math.PI / 2, 0, R() * 6], [1, 0.55, 1], { cast: false, noPass: true });
  O.rain = group(scene);
  const rainM = new THREE.MeshBasicMaterial({ color: '#cfe3f5', transparent: true, opacity: 0.75 });
  O.drops = [];
  for (let i = 0; i < 380; i++) { const d = add(O.rain, new THREE.CylinderGeometry(0.004, 0.004, 0.2, 4), rainM, [R() * 4.4 - 2.4, R() * 3, R() * 5 - 2.8], [0.12, 0, 0], 1, { cast: false, receive: false, noPass: true }); d.userData.seed = R(); O.drops.push(d); }
  O.snow = group(scene);
  const snowM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  O.flakes = [];
  for (let i = 0; i < 260; i++) { const d = add(O.snow, new THREE.SphereGeometry(0.009, 6, 4), snowM, [R() * 4.4 - 2.4, R() * 3, R() * 6.5 - 2.8], [0, 0, 0], 1, { cast: false, receive: false, noPass: true }); d.userData.seed = [R(), R()]; O.flakes.push(d); }
  O.butterflies = [];
  ['#f2c14e', '#ffffff', '#e98aa5'].forEach((c, i) => {
    const b = group(scene);
    const wm = new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
    const l = group(b), r = group(b);
    add(l, new THREE.CircleGeometry(0.035, 10), wm, [-0.03, 0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, noPass: true });
    add(r, new THREE.CircleGeometry(0.035, 10), wm, [0.03, 0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, noPass: true });
    b.userData = { l, r, seed: i * 2.1, c: [[1.45, 0.6], [-0.4, 2.2], [0.3, -0.3]][i] };
    O.butterflies.push(b);
  });
  O.car = group(scene, [-12, 0, -4.2]);
  add(O.car, box(1.3, 0.32, 0.62), mat('#e0574b'), [0, 0.28, 0], [0, 0, 0], 1, { group: 'car' });
  add(O.car, box(0.7, 0.26, 0.56), mat('#f4f2ec'), [-0.08, 0.55, 0], [0, 0, 0], 1, { group: 'car' });
  [[-0.4, 0.31], [0.4, 0.31], [-0.4, -0.31], [0.4, -0.31]].forEach(([x, z]) => add(O.car, new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20), mat('#2f2f37'), [x, 0.13, z], [Math.PI / 2, 0, 0], 1, { group: 'car' }));

  // spring: a few dandelion leaves the stiff tortoise ignores
  O.springLeaf = group(scene, [0.672, 0, -1.15]);
  for (let k = 0; k < 5; k++) { const a = k * 1.3; add(O.springLeaf, new THREE.SphereGeometry(0.045, 10, 6), mat('#6fb04e'), [Math.cos(a) * 0.03, 0.008, Math.sin(a) * 0.03], [0, -a, 0], [1.1, 0.12, 0.32], { group: 'sleaf', cast: false }); }

  // ================= tortoise =================
  O.turtle = buildTortoise(); scene.add(O.turtle);

  // ================= lights =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * Math.PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#cfe0b8', 0.14 * Math.PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * Math.PI);
  O.sun.position.set(2.5, 5, 3.2); O.sun.target.position.set(0, 0, 0.3);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(1024, 1024);
  Object.assign(O.sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -5, near: 0.5, far: 16 });
  O.sun.shadow.radius = 6; O.sun.shadow.blurSamples = 8; O.sun.shadow.bias = -0.0005;
  scene.add(O.sun, O.sun.target);

  mergeStatics(statics);
  return O;
}

function plate(color, s = 1) {
  const pts = [[0, 0], [0.11, 0], [0.13, 0.012], [0.15, 0.028], [0.135, 0.03], [0.1, 0.014], [0, 0.014]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.Group(); g.scale.setScalar(s);
  add(g, new THREE.LatheGeometry(pts, 36), mat(color), [0, 0.002, 0], [0, 0, 0], 1, { group: 'plate' + color });
  return g;
}
// small four-legged night visitor (rat / marten): +z forward
function critter(col, belly, s) {
  const root = new THREE.Group(), b = new THREE.Group(); root.add(b);
  const G = { group: 'critter' + col }, M = mat(col);
  add(b, new THREE.SphereGeometry(0.05, 18, 12), M, [0, 0.05, 0], [0, 0, 0], [0.85, 0.75, 1.6], G);
  add(b, new THREE.SphereGeometry(0.03, 14, 10), mat(belly), [0, 0.04, 0.045], [0, 0, 0], [0.8, 0.7, 1.1], G);
  const head = group(b, [0, 0.065, 0.085]);
  add(head, new THREE.SphereGeometry(0.03, 14, 10), M, [0, 0, 0], [0, 0, 0], [0.9, 0.85, 1.2], G);
  add(head, new THREE.ConeGeometry(0.018, 0.04, 10), M, [0, -0.005, 0.04], [Math.PI / 2, 0, 0], 1, G);
  add(head, new THREE.SphereGeometry(0.006, 8, 6), mat('#2b2a30'), [0, -0.005, 0.06], [0, 0, 0], 1, G);
  for (const sx of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.012, 10, 8), mat('#d9a0a0'), [sx * 0.02, 0.025, -0.005], [0, 0, 0], [1, 1, 0.4], G);
    add(head, new THREE.SphereGeometry(0.006, 8, 6), mat('#111'), [sx * 0.016, 0.01, 0.02], [0, 0, 0], 1, G);
  }
  root.userData.legs = [];
  [[-0.03, 0.05], [0.03, 0.05], [-0.03, -0.05], [0.03, -0.05]].forEach(([x, z]) => root.userData.legs.push(add(b, new THREE.CylinderGeometry(0.008, 0.008, 0.04, 6), M, [x, 0.02, z], [0, 0, 0], 1, G)));
  const tail = add(b, new THREE.CylinderGeometry(0.004, 0.008, 0.12, 6), mat(col === '#8a8a92' ? '#c9a0a0' : col), [0, 0.04, -0.13], [Math.PI / 2 - 0.3, 0, 0], 1, G);
  root.userData.tail = tail; root.userData.body = b;
  root.scale.setScalar(s);
  return root;
}
export function poseCritter(c, walk) {
  c.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(walk * Math.PI * 2 + (i % 2 ? 0 : Math.PI) + (i < 2 ? 0 : Math.PI)) * 0.6; });
  c.userData.body.position.y = Math.abs(Math.sin(walk * Math.PI * 2)) * 0.006;
  c.userData.tail.rotation.z = Math.sin(walk * 3) * 0.3;
}

// ---------- tortoise (Griechische Landschildkröte), +z forward, shell length ~0.2 m ----------
const shellTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#7a5530'; g.fillRect(0, 0, w, h);
  const cell = (x, y, cw, chh, base) => {
    g.fillStyle = base; g.beginPath(); g.roundRect(x + 7, y + 7, cw - 14, chh - 14, 18); g.fill();
    g.fillStyle = 'rgba(120,80,40,0.55)'; g.beginPath(); g.ellipse(x + cw * 0.5, y + chh * 0.42, cw * 0.18, chh * 0.2, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,240,200,0.35)'; g.lineWidth = 3; g.beginPath(); g.roundRect(x + 16, y + 16, cw - 32, chh - 32, 12); g.stroke();
  };
  // rings from the top (v=1, canvas y=0) to the rim (canvas y=h)
  cell(0, 0, w, 110, '#e3bd68');
  const rows = [[110, 300, 6, '#e8c271'], [300, 440, 11, '#dcb460'], [440, 512, 22, '#cfa556']];
  rows.forEach(([y0, y1, n, c], ri) => { for (let i = 0; i < n; i++) cell(i * w / n + (ri % 2 ? w / n / 2 : 0), y0, w / n, y1 - y0, c); cell(-w / n / 2, y0, w / n, y1 - y0, c); });
});
export function buildTortoise() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const G = { group: 'turtle' };
  const skin = mat('#c3b487'), skinD = mat('#9d8f65'), dark = mat('#262428');
  root.userData.shell = add(body, new THREE.SphereGeometry(0.1, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ map: shellTex }), [0, 0.038, 0], [0, 0, 0], [0.8, 0.9, 1.0], G);
  add(body, new THREE.CylinderGeometry(0.1, 0.095, 0.014, 40), mat('#a67c45'), [0, 0.036, 0], [0, 0, 0], [0.81, 1, 1.01], G);   // marginal rim
  add(body, new THREE.CylinderGeometry(0.092, 0.088, 0.016, 32), mat('#eadbaa'), [0, 0.026, 0], [0, 0, 0], [0.78, 1, 0.95], G);  // plastron
  // shell humps (pyramiding) – grow only in the "too much protein" moment
  root.userData.humps = [];
  [[0, 0], [0, 0.05], [0, -0.05], [0.042, 0.025], [-0.042, 0.025], [0.042, -0.03], [-0.042, -0.03]].forEach(([x, z]) => {
    const q = Math.max(0, 1 - (x / 0.08) ** 2 - (z / 0.1) ** 2), y = 0.038 + 0.09 * Math.sqrt(q);
    const n = new THREE.Vector3(x / 0.0064, (y - 0.038) / 0.0081, z / 0.01).normalize();
    const hm = add(body, new THREE.ConeGeometry(0.025, 0.034, 6), mat('#d4a656'), [x, y - 0.004, z], [0, 0, 0], 1, G);
    hm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); hm.visible = false; root.userData.humps.push(hm);
  });
  // head on a neck pivot
  const neck = group(body, [0, 0.045, 0.085]); root.userData.neck = neck;
  add(neck, new THREE.CylinderGeometry(0.017, 0.02, 0.05, 12), skin, [0, 0.005, 0.02], [Math.PI / 2 - 0.35, 0, 0], 1, G);
  const head = group(neck, [0, 0.016, 0.048]); root.userData.head = head;
  add(head, new THREE.SphereGeometry(0.024, 18, 14), skin, [0, 0, 0], [0, 0, 0], [0.9, 0.82, 1.25], G);
  add(head, new THREE.SphereGeometry(0.014, 12, 10), skinD, [0, -0.006, 0.022], [0, 0, 0], [1, 0.7, 0.9], G);   // beak
  root.userData.jaw = add(head, new THREE.SphereGeometry(0.012, 10, 8), skinD, [0, -0.013, 0.016], [0, 0, 0], [1, 0.5, 1.1], G);
  for (const sx of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.0065, 10, 8), dark, [sx * 0.015, 0.006, 0.015], [0, 0, 0], 1, G);
    add(head, new THREE.SphereGeometry(0.0022, 6, 5), mat('#ffffff'), [sx * 0.017, 0.009, 0.0195], [0, 0, 0], 1, G);
  }
  // elephant legs with claws
  root.userData.legs = [];
  [[-0.058, 0.06], [0.058, 0.06], [-0.055, -0.06], [0.055, -0.06]].forEach(([x, z], i) => {
    const p = group(body, [x, 0.04, z]);
    add(p, new THREE.CylinderGeometry(0.019, 0.017, 0.04, 10), skin, [x > 0 ? 0.006 : -0.006, -0.02, 0], [0, 0, x > 0 ? 0.25 : -0.25], 1, G);
    for (let k = -1; k <= 1; k++) add(p, new THREE.SphereGeometry(0.0045, 6, 5), mat('#e8dcc0'), [(x > 0 ? 0.012 : -0.012) + k * 0.007, -0.039, 0.012], [0, 0, 0], 1, G);
    root.userData.legs.push(p);
  });
  add(body, new THREE.ConeGeometry(0.009, 0.03, 8), skin, [0, 0.03, -0.1], [-Math.PI / 2 - 0.4, 0, 0], 1, G);
  root.userData.body = body;
  root.scale.setScalar(TS);
  return root;
}
// walk: phase; retract 0..1 (head/legs in); chew 0..1; humps 0..1; look: head yaw; nod: head pitch
export function poseTortoise(o, { walk = 0, amp = 0, retract = 0, chew = 0, humps = 0, look = 0, nod = 0, tf = 0, idle = 1 } = {}) {
  const u = o.userData, r = clamp01(retract);
  const breathe = Math.sin(tf * 2.1) * 0.0015 * idle * (1 - r);
  u.body.position.y = Math.abs(Math.sin(walk * Math.PI * 2)) * 0.005 * amp + breathe - r * 0.012;
  u.body.rotation.z = Math.sin(walk * Math.PI * 2) * 0.03 * amp;
  u.neck.position.z = 0.085 - r * 0.045; u.neck.scale.setScalar(1 - r * 0.45);
  u.neck.rotation.y = look; u.neck.rotation.x = nod + Math.sin(walk * Math.PI * 4) * 0.06 * amp;
  u.head.rotation.x = chew > 0 ? Math.sin(tf * 9) * 0.12 * chew : 0;
  u.jaw.position.y = -0.013 - Math.max(0, Math.sin(tf * 9)) * 0.006 * chew;
  u.legs.forEach((l, i) => {
    const ph = walk * Math.PI * 2 + ((i === 0 || i === 3) ? 0 : Math.PI);
    l.rotation.x = Math.sin(ph) * 0.45 * (1 - r) * amp;
    l.position.y = 0.04 + Math.max(0, Math.cos(ph)) * 0.008 * (1 - r) * amp + r * 0.008;
    l.scale.setScalar(1 - r * 0.5);
  });
  u.humps.forEach((h, i) => { const k = clamp01(humps * 1.4 - i * 0.06); h.visible = k > 0.01; h.scale.set(1, Math.max(0.01, k), 1); });
}

// merge static meshes per (material, merge key) into single meshes -> far fewer draw calls
function mergeStatics(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map();
  const toRemove = [];
  root.traverse(o => {
    if (!o.isMesh || !o.userData.merge) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    let g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (Array.isArray(o.material)) {     // split multi-material geometry by groups
      o.geometry.groups.forEach(gr => {
        const part = new THREE.BufferGeometry();
        for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k]; if (!a) continue; part.setAttribute(k, new THREE.BufferAttribute(a.array.slice(gr.start * a.itemSize, (gr.start + gr.count) * a.itemSize), a.itemSize)); }
        const key = mats[gr.materialIndex].uuid + '|' + o.userData.merge;
        if (!buckets.has(key)) buckets.set(key, { m: mats[gr.materialIndex], gs: [], k: o.userData.merge, cast: o.castShadow });
        buckets.get(key).gs.push(part);
      });
    } else {
      const key = o.material.uuid + '|' + o.userData.merge;
      if (!buckets.has(key)) buckets.set(key, { m: o.material, gs: [], k: o.userData.merge, cast: o.castShadow });
      buckets.get(key).gs.push(g);
    }
    toRemove.push(o);
  });
  toRemove.forEach(o => o.parent.remove(o));
  for (const { m, gs, k, cast } of buckets.values()) {
    const merged = mergeGeometries(gs.map(g => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }), false);
    const mesh = new THREE.Mesh(merged, m); mesh.castShadow = cast; mesh.receiveShadow = true; mesh.userData.lineGroup = 'm_' + k;
    root.add(mesh);
  }
}
