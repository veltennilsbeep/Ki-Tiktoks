// Tier-Doku #1 – Igel v2: garden + neighbourhood + animated props
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add, group, box, canvasTex, rng, lerp, smooth, clamp01, easeOutBack } from './engine.js';

export const IGEL_SCALE = 0.6;
const PX = 0.8, PZ = -1.25, PRX = 0.52, PRZ = 0.4;      // pond
export const POND = { PX, PZ, PRX, PRZ };
const HOLE_X = 0.43, BACK_Z = -2.7;
export const HOLE = { x: HOLE_X, z: BACK_Z };

// static helper: mark mesh for merging
function st(m, key = 'static') { m.userData.merge = key; return m; }
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { return st(add(parent, geo, material, pos, rot, scl, opts), key); }

function prism(w, h, d) {         // gable roof, ridge along z
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}

export function buildGarden(scene) {
  const O = {};
  const R = rng(7);
  const statics = new THREE.Group(); scene.add(statics);

  // ================= GROUND =================
  const bg = new THREE.Shape(); bg.moveTo(-40, -40); bg.lineTo(40, -40); bg.lineTo(40, 40); bg.lineTo(-40, 40); bg.closePath();
  const bh = new THREE.Path(); bh.absellipse(PX, -PZ, PRX, PRZ, 0, Math.PI * 2, true); bg.holes.push(bh);
  add(scene, new THREE.ShapeGeometry(bg, 64), mat('#9ccc80'), [0, -0.01, 0], [-Math.PI / 2, 0, 0], 1, { cast: false });
  const grassTex = canvasTex(1024, 1024, (g, w, h) => {
    const n = 12;
    for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#8fc46f' : '#9ccf7b'; g.fillRect(0, i * h / n, w, h / n + 1); }
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(70,120,50,0.18)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); }
  });
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(0.22, 0.22);
  O.grassMat = new THREE.MeshLambertMaterial({ color: '#ffffff', map: grassTex });
  const gs = new THREE.Shape(); gs.moveTo(-1.62, -2.72); gs.lineTo(1.62, -2.72); gs.lineTo(1.62, 2.72); gs.lineTo(-1.62, 2.72); gs.closePath();
  const ph = new THREE.Path(); ph.absellipse(PX, -PZ, PRX, PRZ, 0, Math.PI * 2, true); gs.holes.push(ph);
  add(scene, new THREE.ShapeGeometry(gs, 64), O.grassMat, [0, 0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'lawn' });
  // neighbour lawns (other shades, untidier)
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
  O.holePieces = [];
  for (let x = -1.55; x <= 1.56; x += 0.18) {
    const inHole = Math.abs(x - HOLE_X) < 0.05;
    if (inHole) {
      addS(statics, box(0.16, 0.82, 0.04), wood, [x, 0.17 + 0.41, BACK_Z], [0, 0, 0], 1, 'fenceB');
      const pg = group(scene, [x, 0, BACK_Z]);       // the piece that gets sawn out (pivot at its bottom front)
      add(pg, box(0.16, 0.17, 0.04), wood, [0, 0.085, 0], [0, 0, 0], 1, { group: 'fenceB' });
      O.holePieces.push(pg);
    } else addS(statics, box(0.16, 0.99, 0.04), wood, [x, 0.495, BACK_Z], [0, 0, 0], 1, 'fenceB');
  }
  addS(statics, box(3.3, 0.07, 0.03), woodDark, [0, 0.75, BACK_Z + 0.035], [0, 0, 0], 1, 'rail');
  addS(statics, box(1.32, 0.07, 0.03), woodDark, [-0.9, 0.25, BACK_Z + 0.035], [0, 0, 0], 1, 'rail');
  addS(statics, box(1.08, 0.07, 0.03), woodDark, [1.07, 0.25, BACK_Z + 0.035], [0, 0, 0], 1, 'rail');
  O.railHole = add(scene, box(0.22, 0.07, 0.03), woodDark, [HOLE_X, 0.25, BACK_Z + 0.035]);
  O.holeDark = new THREE.Group();   // the opening is a real gap now (no painted plane)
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
  addS(statics, new THREE.CylinderGeometry(0.18, 0.14, 0.35, 16), mat('#c4692d'), [-1.2, 0.175, 3.2], [0, 0, 0], 1, 'pot');
  addS(statics, new THREE.SphereGeometry(0.25, 16, 12), mat('#5fa35a'), [-1.2, 0.5, 3.2], [0, 0, 0], 1, 'potPlant');

  // ================= OUR GARDEN: details =================
  // flower bed along the right fence
  addS(statics, box(0.28, 0.03, 2.6), mat('#7a5638'), [1.45, 0.015, 1.05], [0, 0, 0], 1, 'flowerbed', { cast: false });
  const fl = ['#f2c14e', '#e98aa5', '#ffffff', '#b58ae0', '#f08a5d'];
  for (let i = 0; i < 26; i++) {
    const z = -0.2 + i * 0.1, x = 1.4 + (i % 2) * 0.1;
    addS(statics, new THREE.CylinderGeometry(0.008, 0.008, 0.16 + (i % 3) * 0.04, 5), mat('#4f8f52'), [x, 0.09, z], [0, 0, 0], 1, 'stems', { cast: false });
    addS(statics, new THREE.SphereGeometry(0.035, 10, 8), mat(fl[i % 5]), [x, 0.18 + (i % 3) * 0.04, z], [0, 0, 0], [1, 0.7, 1], 'blooms');
  }
  // stepping stones from the terrace
  [[0.15, 2.55], [0.0, 2.2], [0.12, 1.85], [-0.05, 1.5]].forEach(([x, z], i) => addS(statics, new THREE.CylinderGeometry(0.14, 0.15, 0.03, 18), mat('#c9c4bb'), [x, 0.015, z], [0, i, 0], [1, 1, 0.85], 'stones', { cast: false }));
  // garden tree (bottom right) with round crown
  addS(statics, new THREE.CylinderGeometry(0.07, 0.1, 1.3, 10), mat('#7a5a3c'), [-1.3, 0.65, 2.42], [0, 0, 0], 1, 'gtrunk');
  O.crown = add(scene, new THREE.SphereGeometry(0.5, 22, 16), new THREE.MeshLambertMaterial({ color: '#6fae62' }), [-1.3, 1.55, 2.42], [0, 0, 0], [1, 0.9, 1], { group: 'gcrown' });
  O.crown2 = add(scene, new THREE.SphereGeometry(0.32, 18, 12), new THREE.MeshLambertMaterial({ color: '#7cbf6c' }), [-1.05, 1.75, 2.3], [0, 0, 0], 1, { group: 'gcrown' });
  // garden gnome
  const gn = group(statics, [-1.35, 0, 0.55], [0, 0.6, 0]);
  addS(gn, new THREE.CylinderGeometry(0.05, 0.07, 0.12, 12), mat('#3b7fc4'), [0, 0.06, 0], [0, 0, 0], 1, 'gnome');
  addS(gn, new THREE.SphereGeometry(0.045, 12, 10), mat('#f2c9a6'), [0, 0.16, 0], [0, 0, 0], 1, 'gnome');
  addS(gn, new THREE.SphereGeometry(0.04, 12, 10), mat('#ffffff'), [0, 0.13, 0.03], [0, 0, 0], [1, 1, 0.6], 'gnome');
  addS(gn, new THREE.ConeGeometry(0.05, 0.12, 12), mat('#e0574b'), [0, 0.24, 0], [0, 0, 0], 1, 'gnome');
  // watering can
  const wc = group(statics, [1.3, 0, 2.55], [0, -0.5, 0]);
  addS(wc, new THREE.CylinderGeometry(0.07, 0.07, 0.14, 14), mat('#5fa3a0'), [0, 0.07, 0], [0, 0, 0], 1, 'can');
  addS(wc, new THREE.CylinderGeometry(0.012, 0.015, 0.16, 8), mat('#5fa3a0'), [0.1, 0.11, 0], [0, 0, -0.9], 1, 'can');

  // ================= 2: wild corner =================
  O.wild = group(scene, [-1.2, 0, -2.25], [0, 0, 0], 0.8);
  const bushG = ['#5f9f5a', '#6fae62', '#4f8f52'];
  O.wildParts = [];
  [[0, 0, 0, 0.55], [0.55, 0, 0.15, 0.42], [-0.15, 0, 0.55, 0.45], [0.35, 0, 0.6, 0.3], [0.85, 0, -0.1, 0.32]].forEach(([x, y, z, r], i) => {
    const b = group(O.wild, [x, 0, z]);
    add(b, new THREE.SphereGeometry(r, 28, 20), mat(bushG[i % 3]), [0, r * 0.8, 0], [0, 0, 0], [1, 0.95, 1], { group: 'bush' + i });
    add(b, new THREE.SphereGeometry(r * 0.6, 24, 16), mat(bushG[(i + 1) % 3]), [r * 0.45, r * 1.25, r * 0.2], [0, 0, 0], 1, { group: 'bush' + i });
    O.wildParts.push(b);
  });
  O.tufts = group(O.wild);
  for (let i = 0; i < 24; i++) {
    const a = R() * Math.PI * 0.6, d = 0.7 + R() * 0.55;
    add(O.tufts, new THREE.ConeGeometry(0.022, 0.24 + R() * 0.18, 6), mat('#7cb85f'), [Math.cos(a) * d * 0.9 - 0.1, 0.14, Math.sin(a) * d * 0.7 + 0.15], [R() * 0.3 - 0.15, 0, R() * 0.3 - 0.15], 1, { group: 'tufts' });
  }
  ['#f2c14e', '#e98aa5', '#f2c14e', '#e98aa5'].forEach((c, i) => add(O.tufts, new THREE.SphereGeometry(0.03, 12, 8), mat(c), [0.35 + i * 0.2, 0.06, 1.0 - i * 0.15], [0, 0, 0], 1, { group: 'flowers' }));

  // ================= 3a: cardboard box that folds up, pillow goes in =================
  O.carton = group(scene, [-0.95, 0.006, -0.85], [0, -0.6, 0]);
  O.cartonMat = new THREE.MeshLambertMaterial({ color: '#cfa06a' });
  const CW = 0.42, CD = 0.32, CH = 0.2;
  add(O.carton, box(CW, 0.012, CD), O.cartonMat, [0, 0.006, 0], [0, 0, 0], 1, { group: 'carton' });
  O.cartonWalls = [];
  // each wall hinges at its bottom edge; rot 0 = upright, ±PI/2 = lying flat outwards
  [[0, CD / 2, 0, CW], [0, -CD / 2, Math.PI, CW], [CW / 2, 0, -Math.PI / 2, CD], [-CW / 2, 0, Math.PI / 2, CD]].forEach(([x, z, ry, len]) => {
    const hinge = group(O.carton, [x, 0, z], [0, ry, 0]);
    const tilt = group(hinge);
    add(tilt, box(len, CH, 0.012), O.cartonMat, [0, CH / 2, 0.006], [0, 0, 0], 1, { group: 'carton' });
    O.cartonWalls.push(tilt);
  });
  O.pillowMat = new THREE.MeshLambertMaterial({ color: '#e6a7b4' });
  O.pillow = add(O.carton, new THREE.SphereGeometry(0.16, 24, 16), O.pillowMat, [0, 0.06, 0], [0, 0, 0], [1.15, 0.32, 0.85], { group: 'pillow' });

  // ================= 3b: hedgehog house built step by step =================
  O.house = group(scene, [-1.0, 0, -0.9], [0, -0.9, 0]);
  const hw = mat('#b9875a'), hwDark = mat('#a37552'), roofM = mat('#7d5a3c');
  const HW = 0.52, HD = 0.4, HH = 0.26;
  O.hFloor = add(O.house, box(HW, 0.02, HD), hwDark, [0, 0.01, 0], [0, 0, 0], 1, { group: 'house' });
  O.hWalls = [];
  // front wall (+x side, gets the entrance), back, left, right – each in a pivot group at floor level
  const DOOR_W = 0.2, DOOR_H = 0.19, DOOR_Z = 0.06;
  // front wall (+x) as an extruded shape with a real opening
  const fw = new THREE.Shape(); fw.moveTo(-HD / 2, 0); fw.lineTo(HD / 2, 0); fw.lineTo(HD / 2, HH); fw.lineTo(-HD / 2, HH); fw.closePath();
  const fh = new THREE.Path(); fh.moveTo(DOOR_Z - DOOR_W / 2, 0.005); fh.lineTo(DOOR_Z - DOOR_W / 2, DOOR_H); fh.lineTo(DOOR_Z + DOOR_W / 2, DOOR_H); fh.lineTo(DOOR_Z + DOOR_W / 2, 0.005); fh.closePath(); fw.holes.push(fh);
  { const p = group(O.house, [HW / 2 + 0.01, 0.02, 0]); add(p, new THREE.ExtrudeGeometry(fw, { depth: 0.02, bevelEnabled: false }), hw, [0, 0, 0], [0, -Math.PI / 2, 0], 1, { group: 'house' }); O.hWalls.push(p); }
  const wallDefs = [[-HW / 2, 0, 0.02, HD], [0, HD / 2, HW, 0.02], [0, -HD / 2, HW, 0.02]];
  wallDefs.forEach(([x, z, w, d]) => { const p = group(O.house, [x, 0.02, z]); add(p, box(w, HH, d), hw, [0, HH / 2, 0], [0, 0, 0], 1, { group: 'house' }); O.hWalls.push(p); });
  // dry leaves inside (visible through the entrance)
  O.innerLeaves = group(O.house);
  for (let i = 0; i < 22; i++) add(O.innerLeaves, new THREE.CircleGeometry(0.032, 10), mat(['#d98b3a', '#c4692d', '#e0a545', '#b5502a'][i % 4]), [-HW / 2 + 0.05 + R() * (HW - 0.1), 0.024 + (i % 3) * 0.002, -HD / 2 + 0.05 + R() * (HD - 0.1)], [-Math.PI / 2, 0, R() * 6], [1, 0.6, 1], { cast: false, group: 'innerleaf' });
  O.hRoof = group(O.house, [0, 0.02 + HH, 0]);
  add(O.hRoof, prism(HD + 0.1, 0.2, HW + 0.12), roofM, [0, 0, 0], [0, Math.PI / 2, 0], [1, 1, 1], { group: 'roof' });
  O.hDoor = new THREE.Group();
  O.hDoorPiece = add(O.house, box(0.02, DOOR_H - 0.005, DOOR_W), hw, [HW / 2 + 0.01, 0.02 + (DOOR_H + 0.005) / 2, DOOR_Z], [0, 0, 0], 1, { group: 'doorpiece' });
  O.houseLeaves = [];
  for (let i = 0; i < 7; i++) O.houseLeaves.push(add(O.house, new THREE.CircleGeometry(0.03, 10), mat(['#d98b3a', '#c4692d', '#e0a545'][i % 3]), [HW / 2 + 0.06 + R() * 0.1, 0.005, -0.05 + R() * 0.22], [-Math.PI / 2, 0, R() * 6], [1, 0.6, 1], { group: 'hleaf', cast: false }));
  O.HOUSE = { HW, HD, HH };

  // ================= bowls =================
  function bowl(color, inner, scale = 1) {
    const pts = [[0, 0], [0.13, 0], [0.15, 0.02], [0.16, 0.055], [0.14, 0.06], [0.1, 0.025], [0, 0.025]].map(([x, y]) => new THREE.Vector2(x, y));
    const g = new THREE.Group(); g.scale.setScalar(scale);
    add(g, new THREE.LatheGeometry(pts, 40), mat(color), [0, 0, 0]);
    const im = new THREE.MeshLambertMaterial({ color: inner });
    g.userData.fill = add(g, new THREE.CircleGeometry(0.115, 32), im, [0, 0.045, 0], [-Math.PI / 2, 0, 0], 1, { cast: false });
    g.userData.fillMat = im;
    return g;
  }
  O.water = bowl('#e4e2dc', '#9fd3ee', 1.0); O.water.position.set(-0.35, 0, -0.05); scene.add(O.water);

  // ================= 5: pond + ramp (high end outside, low end in the water) =================
  O.pond = group(scene, [PX, 0, PZ]);
  add(O.pond, new THREE.CylinderGeometry(1, 1, 0.16, 48, 1, true), mat('#8f897f', { side: THREE.DoubleSide }), [0, -0.08, 0], [0, 0, 0], [PRX, 1, PRZ], { group: 'pondWall', cast: false });
  add(O.pond, new THREE.TorusGeometry(1, 0.05 / PRX, 10, 48), mat('#b3ada2'), [0, 0.01, 0], [Math.PI / 2, 0, 0], [PRX, PRZ, PRX], { group: 'pondEdge' });
  O.pondWaterMat = new THREE.MeshLambertMaterial({ color: '#5aa7d6' });
  O.pondWater = add(O.pond, new THREE.CircleGeometry(1, 48), O.pondWaterMat, [0, -0.1, 0], [-Math.PI / 2, 0, 0], [PRX, PRZ, 1], { cast: false, group: 'pondWater' });
  [[0.18, 0.12], [-0.05, -0.18]].forEach(([x, z]) => add(O.pond, new THREE.CircleGeometry(0.07, 20), mat('#6fae62'), [x, -0.095, z], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'lily' }));
  // ramp: from outside the rim (front-left of the pond) down into the water
  const ang = Math.PI * 0.78;                          // direction from pond centre towards the ramp (front-left)
  const dir = new THREE.Vector3(Math.cos(ang) * PRX, 0, Math.sin(ang) * PRZ * -1).normalize();
  // high end rests ON TOP of the stone rim (rim top y = 0.06), low end dips into the water -> no clipping through the ground or rim
  const outer = new THREE.Vector3(Math.cos(ang) * PRX * 1.06, 0.075, Math.sin(ang) * PRZ * 1.06);
  const inner = new THREE.Vector3(Math.cos(ang) * PRX * 0.42, -0.13, Math.sin(ang) * PRZ * 0.42);
  O.rampOuter = outer.clone().add(new THREE.Vector3(PX, 0, PZ)); O.rampInner = inner.clone().add(new THREE.Vector3(PX, 0, PZ));
  const mid = outer.clone().add(inner).multiplyScalar(0.5), len = outer.distanceTo(inner);
  O.ramp = group(O.pond, [mid.x, mid.y, mid.z]);
  O.ramp.lookAt(new THREE.Vector3(PX + outer.x, outer.y, PZ + outer.z));   // local +z points to the high outer end
  add(O.ramp, box(0.13, 0.022, len + 0.06), mat('#b98a56'), [0, 0, 0], [0, 0, 0], 1, { group: 'ramp' });
  for (let k = 0; k < 4; k++) add(O.ramp, box(0.13, 0.012, 0.015), mat('#8f6a45'), [0, 0.016, -len / 2 + 0.07 + k * len / 4.2], [0, 0, 0], 1, { group: 'ramp' });
  O.rampHome = O.ramp.position.clone(); O.rampDir = dir;

  // ================= 6: robot mower + station =================
  O.mower = group(scene, [0.3, 0, 1.0]);
  add(O.mower, box(0.4, 0.1, 0.32), mat('#dcdcd6'), [0, 0.08, 0], [0, 0, 0], 1, { group: 'mower' });
  add(O.mower, box(0.26, 0.04, 0.2), mat('#e0574b'), [0, 0.15, 0], [0, 0, 0], 1, { group: 'mower' });
  [[-0.15, 0.17], [0.15, 0.17], [-0.15, -0.17], [0.15, -0.17]].forEach(([x, z]) => add(O.mower, new THREE.CylinderGeometry(0.05, 0.05, 0.035, 20), mat('#2f2f37'), [x, 0.05, z], [Math.PI / 2, 0, 0], 1, { group: 'mower' }));
  O.station = group(scene, [1.2, 0, -2.25], [0, 0.2, 0], 0.7);
  add(O.station, box(0.6, 0.02, 0.6), mat('#8f8f96'), [0, 0.01, 0]);
  add(O.station, box(0.62, 0.04, 0.5), mat('#5f8fa8'), [0, 0.32, 0], [0.15, 0, 0]);
  add(O.station, box(0.04, 0.3, 0.04), mat('#5f8fa8'), [-0.27, 0.16, -0.2]);
  add(O.station, box(0.04, 0.3, 0.04), mat('#5f8fa8'), [0.27, 0.16, -0.2]);

  // ================= 7: kitchen scale + food =================
  O.scale = group(scene, [0.2, 0, 0.55]);
  add(O.scale, box(0.34, 0.05, 0.28), mat('#f4f2ec'), [0, 0.025, 0], [0, 0, 0], 1, { group: 'scale' });
  add(O.scale, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 32), mat('#c9ccd2'), [0, 0.06, -0.02], [0, 0, 0], 1, { group: 'scalePlate' });
  add(O.scale, box(0.12, 0.002, 0.05), new THREE.MeshBasicMaterial({ color: '#2f3a32' }), [0, 0.051, 0.11], [0, 0, 0], 1, { group: 'scaleDisp', cast: false });
  O.food = bowl('#d9a441', '#8a5a35', 0.95); O.food.position.set(-0.55, 0, -0.45); scene.add(O.food);
  for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.03 + (i % 3) * 0.025; add(O.food, new THREE.SphereGeometry(0.018, 10, 8), mat('#7a4a2a'), [Math.cos(a) * r, 0.055, Math.sin(a) * r], [0, 0, 0], [1, 0.7, 1], { group: 'kibble' }); }

  // ================= 8: leaf pile with cutaway =================
  O.pile = group(scene, [-0.75, 0, 1.6], [0, 0.7, 0], 0.8);
  const pileTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#c97a37'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = ['#e0a545', '#a85a2a', '#d98b3a', '#8f4a22'][i % 4]; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 9, 5, Math.random() * 3, 0, 7); g.fill(); }
  });
  add(O.pile, new THREE.SphereGeometry(0.55, 40, 20, Math.PI * 0.75, Math.PI * 1.5, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ map: pileTex, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], [1, 0.75, 1], { group: 'pile' });
  [[0.18, 0.36, -0.28, 0.6], [-0.26, 0.34, -0.18, -0.5], [0.02, 0.4, -0.33, 1.4]].forEach(([x, y, z, r]) => add(O.pile, new THREE.CylinderGeometry(0.018, 0.022, 0.75, 8), mat('#6b4a30'), [x, y, z], [0.3, r, 1.25], 1, { group: 'sticks' }));
  add(O.pile, new THREE.CircleGeometry(0.55, 40), mat('#7a4520'), [0, 0.004, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'pileFloor' });

  // ================= milk bowl =================
  O.milk = bowl('#6f9fd8', '#fffaf0', 1.05); O.milk.position.set(0.25, 0, 0.75); scene.add(O.milk);

  // ================= seasonal: falling / lying leaves =================
  O.lawnLeaves = group(scene);
  for (let i = 0; i < 90; i++) add(O.lawnLeaves, new THREE.CircleGeometry(0.03, 8), mat(['#d98b3a', '#c4692d', '#e0a545', '#b5502a'][i % 4]), [R() * 3.1 - 1.55, 0.004, R() * 5.2 - 2.5], [-Math.PI / 2, 0, R() * 6], [1, 0.55, 1], { cast: false, noPass: true });

  // ================= rain =================
  O.rain = group(scene);
  const rainM = new THREE.MeshBasicMaterial({ color: '#cfe3f5', transparent: true, opacity: 0.75 });
  O.drops = [];
  for (let i = 0; i < 360; i++) { const d = add(O.rain, new THREE.CylinderGeometry(0.004, 0.004, 0.2, 4), rainM, [R() * 4 - 2.6, R() * 3, R() * 4 - 2.4], [0.12, 0, 0], 1, { cast: false, receive: false, noPass: true }); d.userData.seed = R(); O.drops.push(d); }

  // ================= butterflies (day) =================
  O.butterflies = [];
  ['#f2c14e', '#ffffff', '#e98aa5'].forEach((c, i) => {
    const b = group(scene);
    const wm = new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
    const l = group(b), r = group(b);
    add(l, new THREE.CircleGeometry(0.035, 10), wm, [-0.03, 0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, noPass: true });
    add(r, new THREE.CircleGeometry(0.035, 10), wm, [0.03, 0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, noPass: true });
    b.userData = { l, r, seed: i * 2.1, c: [[1.3, 0.6], [-0.9, -1.6], [0.2, 1.9]][i] };
    O.butterflies.push(b);
  });

  // ================= car driving by =================
  O.car = group(scene, [-12, 0, -4.2]);
  add(O.car, box(1.3, 0.32, 0.62), mat('#e0574b'), [0, 0.28, 0], [0, 0, 0], 1, { group: 'car' });
  add(O.car, box(0.7, 0.26, 0.56), mat('#f4f2ec'), [-0.08, 0.55, 0], [0, 0, 0], 1, { group: 'car' });
  [[-0.4, 0.31], [0.4, 0.31], [-0.4, -0.31], [0.4, -0.31]].forEach(([x, z]) => add(O.car, new THREE.CylinderGeometry(0.13, 0.13, 0.08, 20), mat('#2f2f37'), [x, 0.13, z], [Math.PI / 2, 0, 0], 1, { group: 'car' }));
  add(O.car, box(0.04, 0.08, 0.14), new THREE.MeshBasicMaterial({ color: '#fff6c8' }), [0.66, 0.3, 0.2], [0, 0, 0], 1, { group: 'car', cast: false });
  add(O.car, box(0.04, 0.08, 0.14), new THREE.MeshBasicMaterial({ color: '#fff6c8' }), [0.66, 0.3, -0.2], [0, 0, 0], 1, { group: 'car', cast: false });

  // ================= hedgehogs =================
  O.igel = buildHedgehog(); scene.add(O.igel);
  O.igel2 = buildHedgehog(); O.igel2.visible = false; scene.add(O.igel2);

  // ================= lights =================
  scene.add(new THREE.AmbientLight('#ffffff', 0.62 * Math.PI));
  O.hemi = new THREE.HemisphereLight('#ffffff', '#cfe0b8', 0.14 * Math.PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * Math.PI);
  O.sun.position.set(2.5, 5, 3.2); O.sun.target.position.set(0, 0, -0.5);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(1024, 1024);
  Object.assign(O.sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 14 });
  O.sun.shadow.radius = 6; O.sun.shadow.blurSamples = 8; O.sun.shadow.bias = -0.0005;
  scene.add(O.sun, O.sun.target);

  mergeStatics(statics);
  return O;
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

// ---------- hedgehog ----------
const spineTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#8a6a4f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * w, y = Math.random() * h;
    g.strokeStyle = ['#5b4232', '#c8b08e', '#6e5240', '#e6d6bb'][i % 4]; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + 14); g.stroke();
  }
});
export function buildHedgehog() {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const G = { group: 'igel' };
  const spine = new THREE.MeshLambertMaterial({ map: spineTex });
  const tan = mat('#e2c39c'), darkM = mat('#2b2a30');
  root.userData.shell = add(body, new THREE.SphereGeometry(0.13, 32, 24), spine, [0, 0.1, -0.01], [0, 0, 0], [1.0, 0.82, 1.3], G);
  const spikeM = mat('#5e4535');
  const sR = rng(3);
  for (let i = 0; i < 46; i++) {
    const u = sR() * Math.PI * 2, v = 0.15 + sR() * 0.9;
    const nrm = new THREE.Vector3(Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u));
    if (nrm.z > 0.55) continue;
    const p = new THREE.Vector3(nrm.x * 0.13, nrm.y * 0.13 * 0.82 + 0.1, nrm.z * 0.13 * 1.3 - 0.01);
    const s = add(body, new THREE.ConeGeometry(0.014, 0.06, 6), spikeM, [p.x, p.y, p.z], [0, 0, 0], 1, { ...G, cast: false });
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(nrm.x, nrm.y * 0.8 + 0.25, nrm.z - 0.35).normalize());
  }
  const face = new THREE.Group(); face.position.set(0, 0.08, 0.13); body.add(face); root.userData.face = face;
  add(face, new THREE.SphereGeometry(0.075, 28, 20), tan, [0, 0, 0.0], [0, 0, 0], [1, 0.85, 1.15], G);
  add(face, new THREE.SphereGeometry(0.04, 20, 14), tan, [0, -0.01, 0.075], [0, 0, 0], [0.9, 0.8, 1.3], G);
  add(face, new THREE.SphereGeometry(0.016, 12, 10), darkM, [0, -0.005, 0.125], [0, 0, 0], 1, G);
  [-1, 1].forEach(s => {
    add(face, new THREE.SphereGeometry(0.013, 12, 10), darkM, [s * 0.035, 0.03, 0.055], [0, 0, 0], [1, 1.2, 0.7], G);
    add(face, new THREE.SphereGeometry(0.018, 12, 10), tan, [s * 0.05, 0.065, -0.005], [0, 0, 0], [1, 1, 0.5], G);
  });
  root.userData.legs = [];
  [[-0.07, 0.1], [0.07, 0.1], [-0.07, -0.1], [0.07, -0.1]].forEach(([x, z]) => root.userData.legs.push(add(body, new THREE.SphereGeometry(0.025, 12, 10), mat('#6e5240'), [x, 0.02, z], [0, 0, 0], [1, 0.8, 1.3], G)));
  root.userData.body = body;
  root.scale.setScalar(IGEL_SCALE);
  return root;
}

export function poseHedgehog(h, { walk = 0, roll = 0, thin = 0, sniff = 0, tilt = 0 } = {}) {
  const ud = h.userData;
  const bob = Math.abs(Math.sin(walk * Math.PI * 2)) * 0.012 * (1 - roll);
  ud.body.position.y = bob;
  ud.body.rotation.x = tilt;
  ud.legs.forEach((l, i) => { l.position.z = (i < 2 ? 0.1 : -0.1) + Math.sin(walk * Math.PI * 2 + (i % 2 ? 0 : Math.PI) + (i < 2 ? 0 : Math.PI)) * 0.03 * (1 - roll); l.visible = roll < 0.6; });
  ud.face.scale.setScalar(1 - roll * 0.85);
  ud.face.position.set(0, 0.08 - roll * 0.03 - sniff * 0.03, 0.13 - roll * 0.09);
  ud.face.rotation.x = sniff * 0.35 + Math.sin(sniff * 40) * 0.04 * sniff;
  ud.shell.scale.set(1.0 - thin * 0.12 + roll * 0.1, 0.82 + roll * 0.25 - thin * 0.1, 1.3 - roll * 0.25 - thin * 0.12);
  ud.shell.position.y = 0.1 + roll * 0.02;
}
