// Tier-Doku #2 – Meerschweinchen: Wohnzimmer (Puppenhaus-Schnitt) + Garten/Straße + Gehege mit Bau-Animationen
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);

// ---- layout constants (metres) ----
export const GH0 = { x: -0.3, z: -1.7 };            // gehege origin (world), moves +z by SHIFT later
export const SHIFT = 1.7;
export const WIN = { x0: -1.4, x1: 0.8, y0: 0.9, y1: 2.3, z: -3.0 };
const WALL_H = 2.6, WT = 0.15, LOW = 0.55;
export const GW = { x: 1.0, z: 0.5, lane: 0.88, h: 0.35, t: 0.018 };   // gehege half sizes, lane outer z
export const HOUSE1 = { x: -0.5, z: -0.2 }, HOUSE2 = { x: 0.65, z: 0.25 };
export const PLATE = { x: 0.15, z: 0.15 }, BOWL = { x: -0.85, z: 0.32 };
export const RAUFE = { x: 0.35 };
export const SUN_DAY = [2.6, 5.2, 3.4], SUN_SUMMER = [0.7, 7.5, -6.6];
export const SUN_TARGET = [-0.3, 0, -1.0];

function st(m, key = 'static') { m.userData.merge = key; return m; }
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { return st(add(parent, geo, material, pos, rot, scl, opts), key); }
function prism(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
// wall in the XY plane from x0..x1, height h, thickness t (extruded +z from z=0), holes: [[x0,y0,x1,y1]]
function wallGeo(x0, x1, h, t, holes = []) {
  const s = new THREE.Shape(); s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, h); s.lineTo(x0, h); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
}
// arch-topped opening shape path (x centre, width w, height h)
function archPath(cx, w, h, reverse = false) {
  const p = reverse ? new THREE.Path() : new THREE.Shape(); const r = w / 2;
  p.moveTo(cx - r, 0.0001); p.lineTo(cx - r, h - r); p.absarc(cx, h - r, r, Math.PI, 0, true); p.lineTo(cx + r, 0.0001); p.closePath(); return p;
}

export function buildRoom(scene) {
  const O = {};
  const R = rng(11);
  const statics = new THREE.Group(); scene.add(statics);

  // ================= OUTSIDE GROUND =================
  const lawnTex = canvasTex(1024, 1024, (g, w, h) => {
    const n = 14; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#93c874' : '#9fd07e'; g.fillRect(0, i * h / n, w, h / n + 1); }
    for (let i = 0; i < 1400; i++) { g.fillStyle = 'rgba(70,120,50,0.16)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); }
  }, [6, 6]);
  O.lawnMat = new THREE.MeshLambertMaterial({ color: '#ffffff', map: lawnTex });
  add(scene, new THREE.PlaneGeometry(90, 90), O.lawnMat, [0, -0.03, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'lawn' });

  // street behind the back garden
  const roadTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10);
  }, [30, 1]);
  add(scene, new THREE.PlaneGeometry(90, 2.4), mat('#ffffff', { map: roadTex }), [0, -0.02, -10.6], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'road' });
  const walk = mat('#cfcac0'), curb = mat('#b5afa5');
  addS(statics, box(90, 0.05, 0.8), walk, [0, -0.005, -9.0]); addS(statics, box(90, 0.08, 0.1), curb, [0, 0.01, -9.35], 0, 1, 'curb');
  addS(statics, box(90, 0.05, 0.8), walk, [0, -0.005, -12.2]); addS(statics, box(90, 0.08, 0.1), curb, [0, 0.01, -11.85], 0, 1, 'curb');
  for (const x of [-9, -1, 7, 15]) {
    addS(statics, new THREE.CylinderGeometry(0.04, 0.05, 2.6, 10), mat('#3f4450'), [x, 1.3, -9.2], 0, 1, 'lamp');
    addS(statics, box(0.35, 0.08, 0.16), mat('#3f4450'), [x, 2.6, -9.3], 0, 1, 'lamp');
  }
  // houses across the street
  const walls = ['#f2d7b6', '#cfe0ef', '#f3e6a8', '#e9c4c8', '#d8e8cf'], roofs = ['#c4692d', '#7d8aa6', '#b5502a', '#8f6a72', '#6f8f62'];
  const winTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#8fc0de'; [[30, 40], [150, 40], [30, 150], [150, 150]].forEach(([x, y]) => { g.fillRect(x, y, 76, 66); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.strokeRect(x, y, 76, 66); }); });
  [-12, -6, 0, 6, 12].forEach((x, i) => {
    const w = 4.2, h = 2.8, d = 3.2, hz = -15.2;
    const wm = new THREE.MeshLambertMaterial({ color: walls[i], map: winTex });
    addS(statics, box(w, h, d), [mat(walls[i]), mat(walls[i]), mat(walls[i]), mat(walls[i]), wm, mat(walls[i])], [x, h / 2, hz], 0, 1, 'oh' + i);
    addS(statics, prism(w + 0.3, 1.3, d + 0.3), mat(roofs[i]), [x, h, hz], [0, Math.PI / 2, 0], 1, 'or' + i);
    addS(statics, box(w - 0.5, 0.5, 0.35), mat('#5f9f5a'), [x - 0.3, 0.25, -13.3], 0, 1, 'oh');
    if (i % 2 === 0) { addS(statics, new THREE.CylinderGeometry(0.08, 0.11, 1.6, 10), mat('#7a5a3c'), [x + 2.1, 0.8, -13.6], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(0.85, 20, 14), mat('#6fae62'), [x + 2.1, 2.1, -13.6], 0, [1, 0.9, 1], 'crO' + i); }
  });
  const pc = group(statics, [3.5, 0, -11.6]);
  addS(pc, box(1.3, 0.32, 0.62), mat('#4f8fd6'), [0, 0.28, 0], 0, 1, 'pcar'); addS(pc, box(0.7, 0.26, 0.56), mat('#f4f2ec'), [-0.08, 0.55, 0], 0, 1, 'pcar');
  [[-0.4, 0.31], [0.4, 0.31], [-0.4, -0.31], [0.4, -0.31]].forEach(([x, z]) => addS(pc, new THREE.CylinderGeometry(0.13, 0.13, 0.08, 16), mat('#2f2f37'), [x, 0.13, z], [Math.PI / 2, 0, 0], 1, 'pcar'));

  // back garden: picket fence, tree, shed, flower bed under the window, trampoline next door
  for (let x = -14; x <= 14; x += 0.22) addS(statics, box(0.08, 0.8, 0.04), mat('#f4f1ea'), [x, 0.38, -8.3], 0, 1, 'pick');
  addS(statics, box(28.2, 0.06, 0.03), mat('#e6e1d6'), [0, 0.55, -8.27], 0, 1, 'pick');
  const tree = (x, z, r, c, k) => { addS(statics, new THREE.CylinderGeometry(0.1, 0.13, 1.7, 10), mat('#7a5a3c'), [x, 0.85, z], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(r, 22, 16), mat(c), [x, 1.7 + r * 0.6, z], 0, [1, 0.9, 1], 'crown' + k); };
  tree(2.4, -5.6, 1.0, '#6fae62', 'a'); tree(-4.2, -6.4, 0.85, '#79b866', 'b'); tree(9.0, -4.0, 1.0, '#6aa85e', 'c'); tree(-9.5, 2.0, 0.9, '#6fae62', 'd'); tree(9.6, 4.6, 0.8, '#79b866', 'e');
  addS(statics, box(1.2, 1.0, 1.0), mat('#8fb3c9'), [-2.4, 0.5, -6.9], 0, 1, 'shed');
  addS(statics, prism(1.4, 0.5, 1.2), mat('#6f7b8a'), [-2.4, 1.0, -6.9], 0, 1, 'shedRoof');
  addS(statics, box(0.4, 0.7, 0.02), mat('#5f7f95'), [-2.4, 0.35, -6.39], 0, 1, 'shedDoor');
  addS(statics, box(6.0, 0.03, 0.5), mat('#7a5638'), [0.0, -0.01, -3.45], 0, 1, 'fbed', { cast: false });
  const fl = ['#f2c14e', '#e98aa5', '#ffffff', '#b07fd0', '#e0574b'];
  for (let i = 0; i < 40; i++) { const x = -2.9 + i * 0.15 + R() * 0.05, z = -3.45 + (R() - 0.5) * 0.3; addS(statics, new THREE.CylinderGeometry(0.008, 0.008, 0.2, 5), mat('#4f8f52'), [x, 0.09, z], 0, 1, 'stems', { cast: false }); addS(statics, new THREE.SphereGeometry(0.04, 10, 8), mat(fl[i % 5]), [x, 0.2 + (i % 3) * 0.04, z], 0, [1, 0.7, 1], 'blooms'); }
  addS(statics, new THREE.TorusGeometry(0.75, 0.05, 8, 40), mat('#3b7fc4'), [7.4, 0.45, -5.6], [Math.PI / 2, 0, 0], 1, 'tramp');
  addS(statics, new THREE.CircleGeometry(0.7, 40), mat('#2f2f37'), [7.4, 0.44, -5.6], [-Math.PI / 2, 0, 0], 1, 'trampMat', { cast: false });
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; addS(statics, new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), mat('#9aa0a8'), [7.4 + Math.cos(a) * 0.72, 0.22, -5.6 + Math.sin(a) * 0.72], 0, 1, 'trampLeg'); }
  // neighbour houses left and right (keep the world going)
  [[-12.5, '#e9dcc8', '#a85a3a'], [13.5, '#d9e4ee', '#6f7b8a']].forEach(([x, c, r], i) => {
    addS(statics, box(5, 3.0, 6.5), mat(c), [x, 1.5, 0], 0, 1, 'nh' + i);
    addS(statics, prism(5.4, 1.6, 6.9), mat(r), [x, 3.0, 0], [0, 0, 0], [1, 1, 1], 'nr' + i);
    addS(statics, box(0.03, 1.0, 0.8), mat('#8fc0de'), [x + (i ? -2.52 : 2.52), 1.6, -1.2], 0, 1, 'nw'); addS(statics, box(0.03, 1.0, 0.8), mat('#8fc0de'), [x + (i ? -2.52 : 2.52), 1.6, 1.4], 0, 1, 'nw');
  });
  for (const sx of [-1, 1]) addS(statics, box(0.5, 1.0, 14), mat('#5f9f5a'), [sx * 8.4, 0.5, -1.0], 0, 1, 'hedge' + sx);
  // front: terrace, garden table, hedge, path
  const terTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#d8d2c6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#bdb6a8'; g.lineWidth = 4; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, [3, 1]);
  add(scene, new THREE.PlaneGeometry(10.2, 1.8), mat('#ffffff', { map: terTex }), [0.5, -0.012, 4.05], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'terrace' });
  addS(statics, new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), mat('#f4f2ec'), [3.6, 0.7, 4.1], 0, 1, 'gtable');
  addS(statics, new THREE.CylinderGeometry(0.04, 0.04, 0.7, 8), mat('#8b8f96'), [3.6, 0.35, 4.1], 0, 1, 'gtable');
  for (const dx of [-0.65, 0.65]) { addS(statics, box(0.4, 0.05, 0.4), mat('#e0574b'), [3.6 + dx, 0.42, 4.1], 0, 1, 'chair'); addS(statics, box(0.05, 0.42, 0.4), mat('#e0574b'), [3.6 + dx * 1.32, 0.63, 4.1], 0, 1, 'chair'); }
  addS(statics, box(9, 0.6, 0.45), mat('#5f9f5a'), [0.5, 0.3, 6.3], 0, 1, 'hedgeF');
  [[-2.0, 4.0], [-1.0, 4.4]].forEach(([x, z]) => { addS(statics, new THREE.CylinderGeometry(0.2, 0.15, 0.38, 16), mat('#c4692d'), [x, 0.18, z], 0, 1, 'tpot'); addS(statics, new THREE.SphereGeometry(0.28, 16, 12), mat('#5fa35a'), [x, 0.55, z], 0, 1, 'tplant'); });

  // ================= HOUSE: floors =================
  const plankTex = canvasTex(1024, 1024, (g, w, h) => {
    const rows = 16; for (let r = 0; r < rows; r++) { const off = (r % 3) * 120; g.fillStyle = r % 2 ? '#e2bf8f' : '#dcb684'; g.fillRect(0, r * h / rows, w, h / rows);
      g.fillStyle = 'rgba(120,80,40,0.25)'; g.fillRect(0, r * h / rows, w, 3); for (let x = off; x < w + 400; x += 380) g.fillRect(x % w, r * h / rows, 3, h / rows); }
    for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(150,100,55,0.10)'; g.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 60, 2); }
  }, [3.5, 3]);
  add(scene, new THREE.PlaneGeometry(7.0, 6.0), mat('#ffffff', { map: plankTex }), [0, 0.0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
  const tileTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#eceae4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#cfcbc2'; g.lineWidth = 4; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, [3, 6]);
  add(scene, new THREE.PlaneGeometry(3.1, 6.0), mat('#ffffff', { map: tileTex }), [5.05, 0.0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'kfloor' });
  add(scene, new THREE.PlaneGeometry(2.1, 6.0), mat('#ffffff', { map: tileTex }), [-4.55, 0.0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'hfloor' });
  // foundation rim so the house does not float on the lawn
  addS(statics, box(12.5, 0.03, 6.3), mat('#bdb6a8'), [0.5, -0.016, 0], 0, 1, 'found', { cast: false });

  // ================= HOUSE: walls =================
  const wallM = mat('#e3efe7'), wallOut = mat('#f1ebe0'), kWall = mat('#f6eedd'), hWall = mat('#e9e2f2');
  // back wall (full height) with living-room window + kitchen window
  const bw = add(statics, wallGeo(-5.6, 6.6, WALL_H, WT, [[WIN.x0, WIN.y0, WIN.x1, WIN.y1], [4.4, 1.1, 5.6, 2.0]]), wallM, [0, 0, WIN.z - WT], 0, 1, { group: 'backwall' });
  O.backWall = bw;
  // left wall of the living room (full height) with a door to the hallway
  const lw = add(statics, wallGeo(-3.0, 3.0, WALL_H, WT, [[-1.5, 0, -0.6, 2.05]]), wallM, [-3.65, 0, 0], [0, Math.PI / 2, 0], 1, { group: 'leftwall' });
  // hallway outer wall + low cut walls (dollhouse cut on the camera side)
  add(statics, wallGeo(-3.0, 3.0, WALL_H, WT), hWall, [-5.6, 0, 0], [0, Math.PI / 2, 0], 1, { group: 'hallwall' });
  add(statics, box(WT, LOW, 6.0), wallOut, [3.5, LOW / 2, 0], 0, 1, { group: 'rwall' });
  add(statics, box(WT, LOW, 6.0), wallOut, [6.6, LOW / 2, 0], 0, 1, { group: 'kwall' });
  add(statics, box(12.35, LOW, WT), wallOut, [0.5, LOW / 2, 3.0 + WT / 2], 0, 1, { group: 'fwall' });
  // skirting boards
  addS(statics, box(7.0, 0.08, 0.02), mat('#ffffff'), [0, 0.04, WIN.z + 0.01], 0, 1, 'skirt');
  addS(statics, box(0.02, 0.08, 6.0), mat('#ffffff'), [-3.49, 0.04, 0], 0, 1, 'skirt');
  // window frame, sill, glass
  const fr = mat('#ffffff');
  addS(statics, box(WIN.x1 - WIN.x0 + 0.1, 0.05, 0.22), fr, [(WIN.x0 + WIN.x1) / 2, WIN.y0 - 0.02, WIN.z - 0.03], 0, 1, 'wframe');
  addS(statics, box(WIN.x1 - WIN.x0 + 0.1, 0.05, 0.08), fr, [(WIN.x0 + WIN.x1) / 2, WIN.y1 + 0.02, WIN.z - 0.07], 0, 1, 'wframe');
  [WIN.x0 - 0.02, WIN.x1 + 0.02, (WIN.x0 + WIN.x1) / 2].forEach(x => addS(statics, box(0.05, WIN.y1 - WIN.y0, 0.08), fr, [x, (WIN.y0 + WIN.y1) / 2, WIN.z - 0.07], 0, 1, 'wframe'));
  add(statics, new THREE.PlaneGeometry(WIN.x1 - WIN.x0, WIN.y1 - WIN.y0), new THREE.MeshBasicMaterial({ color: '#cfe8f5', transparent: true, opacity: 0.18 }), [(WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, WIN.z - 0.075], 0, 1, { cast: false, receive: false, noPass: true });
  // radiator under the window
  for (let i = 0; i < 14; i++) addS(statics, box(0.06, 0.5, 0.06), mat('#f4f4f2'), [-1.05 + i * 0.1, 0.42, WIN.z + 0.06], 0, 1, 'radiator');
  // ---- living room furniture (right side + corners, gehege stays free) ----
  const sofa = group(statics, [2.95, 0, 0.3], [0, -Math.PI / 2, 0]);
  addS(sofa, box(1.9, 0.38, 0.85), mat('#8fa9c9'), [0, 0.21, 0], 0, 1, 'sofa');
  addS(sofa, box(1.9, 0.45, 0.2), mat('#7d97b8'), [0, 0.55, -0.33], 0, 1, 'sofa');
  addS(sofa, box(0.18, 0.28, 0.85), mat('#7d97b8'), [-0.95, 0.5, 0], 0, 1, 'sofa'); addS(sofa, box(0.18, 0.28, 0.85), mat('#7d97b8'), [0.95, 0.5, 0], 0, 1, 'sofa');
  addS(sofa, box(0.4, 0.3, 0.12), mat('#f2c14e'), [-0.55, 0.55, -0.18], [0.2, 0, 0], 1, 'pill1'); addS(sofa, box(0.4, 0.3, 0.12), mat('#e98aa5'), [0.5, 0.55, -0.18], [0.2, 0, 0], 1, 'pill2');
  const rugTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#efe0c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9a46a'; g.lineWidth = 18; g.strokeRect(30, 30, w - 60, h - 60); g.strokeStyle = '#8fa9c9'; g.lineWidth = 8; g.strokeRect(70, 70, w - 140, h - 140); });
  add(statics, new THREE.PlaneGeometry(1.8, 2.2), mat('#ffffff', { map: rugTex }), [2.05, 0.005, 0.3], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'rug' });
  addS(statics, box(0.9, 0.05, 0.55), mat('#b98a56'), [1.95, 0.4, 0.3], 0, 1, 'ctable');
  for (const [dx, dz] of [[-0.38, -0.22], [0.38, -0.22], [-0.38, 0.22], [0.38, 0.22]]) addS(statics, box(0.05, 0.38, 0.05), mat('#8f6a45'), [1.95 + dx, 0.19, 0.3 + dz], 0, 1, 'ctable');
  addS(statics, new THREE.CylinderGeometry(0.06, 0.05, 0.12, 14), mat('#e0574b'), [1.8, 0.48, 0.25], 0, 1, 'cup');
  // bookshelf on the back wall (right of the window)
  addS(statics, box(1.1, 1.8, 0.32), mat('#c99a63'), [2.55, 0.9, WIN.z + 0.17], 0, 1, 'shelf');
  const bookC = ['#e0574b', '#3b7fc4', '#f2c14e', '#5fa35a', '#b07fd0', '#e98aa5'];
  for (let r = 0; r < 4; r++) { addS(statics, box(1.02, 0.02, 0.3), mat('#a87a48'), [2.55, 0.12 + r * 0.43, WIN.z + 0.18], 0, 1, 'shelfB');
    let x = 2.08; while (x < 2.98) { const bw2 = 0.04 + R() * 0.05, bh = 0.24 + R() * 0.1; addS(statics, box(bw2, bh, 0.22), mat(bookC[Math.floor(R() * 6)]), [x + bw2 / 2, 0.13 + r * 0.43 + bh / 2, WIN.z + 0.22], 0, 1, 'book' + r); x += bw2 + 0.01; } }
  // floor lamp, plants, armchair, pictures, clock
  addS(statics, new THREE.CylinderGeometry(0.16, 0.18, 0.03, 20), mat('#3f4450'), [3.15, 0.015, -1.6], 0, 1, 'flamp');
  addS(statics, new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8), mat('#3f4450'), [3.15, 0.76, -1.6], 0, 1, 'flamp');
  addS(statics, new THREE.CylinderGeometry(0.16, 0.24, 0.3, 20, 1, true), mat('#f6e7c1', { side: THREE.DoubleSide }), [3.15, 1.6, -1.6], 0, 1, 'flampS');
  const plant = (x, z, s, k) => { addS(statics, new THREE.CylinderGeometry(0.18 * s, 0.13 * s, 0.34 * s, 16), mat('#c4692d'), [x, 0.17 * s, z], 0, 1, 'pot' + k); [[0, 0.62, 0, 0.3], [0.14, 0.5, 0.06, 0.2], [-0.12, 0.52, -0.05, 0.22]].forEach(([dx, y, dz, r]) => addS(statics, new THREE.SphereGeometry(r * s, 16, 12), mat('#5fa35a'), [x + dx * s, y * s, z + dz * s], 0, [1, 1.2, 1], 'plant' + k)); };
  plant(-3.0, -2.5, 1.2, 'a'); plant(1.35, -2.65, 0.8, 'b'); plant(3.1, 2.55, 1.0, 'c');
  const arm = group(statics, [-2.55, 0, 2.15], [0, 0.7, 0]);
  addS(arm, box(0.75, 0.36, 0.7), mat('#e98a6a'), [0, 0.2, 0], 0, 1, 'arm'); addS(arm, box(0.75, 0.42, 0.16), mat('#d97a5a'), [0, 0.55, -0.28], 0, 1, 'arm');
  addS(arm, box(0.14, 0.24, 0.7), mat('#d97a5a'), [-0.36, 0.48, 0], 0, 1, 'arm'); addS(arm, box(0.14, 0.24, 0.7), mat('#d97a5a'), [0.36, 0.48, 0], 0, 1, 'arm');
  const picTex = (c1, c2) => canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = c1; g.fillRect(16, 16, w - 32, h - 32); g.fillStyle = c2; g.beginPath(); g.arc(w * 0.62, h * 0.42, 34, 0, 7); g.fill(); g.fillStyle = '#5fa35a'; g.beginPath(); g.moveTo(16, h - 16); g.lineTo(w * 0.35, h * 0.45); g.lineTo(w * 0.6, h - 16); g.fill(); });
  add(statics, box(0.03, 0.5, 0.66), [mat('#ffffff', { map: picTex('#bfe0f0', '#f2c14e') }), mat('#8f6a45'), mat('#8f6a45'), mat('#8f6a45'), mat('#8f6a45'), mat('#8f6a45')], [-3.48, 1.55, -1.4], 0, 1, { group: 'pic1' });
  add(statics, box(0.03, 0.4, 0.5), [mat('#ffffff', { map: picTex('#f6d7c8', '#e0574b') }), mat('#8f6a45'), mat('#8f6a45'), mat('#8f6a45'), mat('#8f6a45'), mat('#8f6a45')], [-3.48, 1.5, 2.2], 0, 1, { group: 'pic2' });
  addS(statics, new THREE.CylinderGeometry(0.17, 0.17, 0.03, 28), mat('#ffffff'), [-2.3, 1.95, WIN.z + 0.02], [Math.PI / 2, 0, 0], 1, 'clock');
  addS(statics, box(0.02, 0.11, 0.01), mat('#2b2a30'), [-2.3, 1.99, WIN.z + 0.04], 0, 1, 'clockH'); addS(statics, box(0.08, 0.02, 0.01), mat('#2b2a30'), [-2.27, 1.95, WIN.z + 0.04], 0, 1, 'clockH');
  // hallway: coat rack, shoes, runner rug
  addS(statics, box(0.05, 1.7, 0.05), mat('#7a5a3c'), [-5.2, 0.85, -1.6], 0, 1, 'coat');
  addS(statics, new THREE.SphereGeometry(0.22, 14, 10), mat('#3b7fc4'), [-5.15, 1.3, -1.55], 0, [0.7, 1.4, 0.7], 'coat'); addS(statics, new THREE.SphereGeometry(0.2, 14, 10), mat('#e0574b'), [-5.25, 1.25, -1.7], 0, [0.7, 1.3, 0.7], 'coat');
  add(statics, new THREE.PlaneGeometry(0.8, 3.0), mat('#c96b5a'), [-4.55, 0.005, 0.6], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'runner' });
  addS(statics, box(0.12, 0.08, 0.28), mat('#2f2f37'), [-5.3, 0.04, 1.8], 0, 1, 'shoe'); addS(statics, box(0.12, 0.08, 0.28), mat('#2f2f37'), [-5.12, 0.04, 1.85], 0, 1, 'shoe');
  // kitchen: counter, sink, fridge, table
  addS(statics, box(2.6, 0.9, 0.62), mat('#f4f2ec'), [5.1, 0.45, WIN.z + 0.31], 0, 1, 'counter');
  addS(statics, box(2.62, 0.04, 0.64), mat('#8b8f96'), [5.1, 0.92, WIN.z + 0.31], 0, 1, 'ctop');
  addS(statics, box(0.5, 0.02, 0.36), mat('#c9ccd2'), [4.95, 0.945, WIN.z + 0.3], 0, 1, 'sink');
  addS(statics, box(0.75, 1.9, 0.7), mat('#e8eef2'), [6.1, 0.95, -1.6], 0, 1, 'fridge');
  addS(statics, box(0.9, 0.04, 0.9), mat('#b98a56'), [5.0, 0.75, 0.9], 0, 1, 'ktable');
  addS(statics, new THREE.CylinderGeometry(0.05, 0.05, 0.73, 8), mat('#8f6a45'), [5.0, 0.37, 0.9], 0, 1, 'ktable');
  for (const [dx, dz] of [[-0.65, 0], [0.65, 0]]) { addS(statics, box(0.38, 0.05, 0.38), mat('#5fa3a0'), [5.0 + dx, 0.45, 0.9 + dz], 0, 1, 'kchair'); addS(statics, box(0.05, 0.4, 0.38), mat('#5fa3a0'), [5.0 + dx * 1.3, 0.65, 0.9 + dz], 0, 1, 'kchair'); }
  addS(statics, new THREE.SphereGeometry(0.1, 14, 10), mat('#e0574b'), [4.9, 0.85, 0.85], 0, 1, 'apple'); addS(statics, new THREE.SphereGeometry(0.09, 14, 10), mat('#f2c14e'), [5.08, 0.84, 0.95], 0, 1, 'apple2');

  // ================= THERMOMETER (back wall, right of the window) =================
  O.thermo = group(scene, [1.25, 1.45, WIN.z + 0.02]);
  add(O.thermo, box(0.1, 0.42, 0.015), mat('#ffffff'), [0, 0, 0.0075], 0, 1, { group: 'thermo' });
  add(O.thermo, box(0.022, 0.32, 0.01), mat('#e6e6e6'), [0, 0.02, 0.02], 0, 1, { group: 'thermo' });
  add(O.thermo, new THREE.SphereGeometry(0.022, 14, 10), mat('#e0443a'), [0, -0.15, 0.022], 0, 1, { group: 'thermo' });
  O.thermoBar = add(O.thermo, box(0.012, 0.3, 0.008), mat('#e0443a'), [0, -0.13, 0.027], 0, 1, { group: 'thermo' });
  O.thermoBar.geometry.translate(0, 0.15, 0);
  for (let i = 0; i < 6; i++) add(O.thermo, box(0.02, 0.004, 0.004), mat('#2b2a30'), [0.03, -0.1 + i * 0.05, 0.017], 0, 1, { group: 'thermo', cast: false });

  // ================= ROLLER BLIND =================
  const wcx = (WIN.x0 + WIN.x1) / 2, ww = WIN.x1 - WIN.x0 + 0.12;
  add(statics, new THREE.CylinderGeometry(0.05, 0.05, ww + 0.04, 16), mat('#ffffff'), [wcx, WIN.y1 + 0.1, WIN.z + 0.07], [0, 0, Math.PI / 2], 1, { group: 'rollbox' });
  O.blind = group(scene, [wcx, WIN.y1 + 0.08, WIN.z + 0.11]);
  O.blindCloth = add(O.blind, box(ww, 1, 0.012), mat('#f3dfb8'), [0, -0.5, 0], 0, 1, { group: 'blind' });
  O.blindBar = add(O.blind, box(ww + 0.02, 0.03, 0.025), mat('#d9a46a'), [0, -1, 0], 0, 1, { group: 'blind' });
  O.BLIND_FULL = WIN.y1 + 0.08 - WIN.y0 + 0.02;

  // ================= SUN BEAM (summer, through the window) =================
  {
    const sp = new THREE.Vector3(...SUN_SUMMER), tg = new THREE.Vector3(...SUN_TARGET);
    const d = tg.clone().sub(sp).normalize();
    const top = [[WIN.x0, WIN.y1], [WIN.x1, WIN.y1], [WIN.x1, WIN.y0], [WIN.x0, WIN.y0]].map(([x, y]) => new THREE.Vector3(x, y, WIN.z));
    const bot = top.map(p => p.clone().add(d.clone().multiplyScalar((p.y - 0.01) / -d.y)));
    const V = [...top, ...bot];
    const idx = [0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7];
    const g = new THREE.BufferGeometry(); g.setFromPoints(V); g.setIndex(idx);
    O.beamMat = new THREE.MeshBasicMaterial({ color: '#fff1a8', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    O.beam = add(scene, g, O.beamMat, [0, 0, 0], 0, 1, { cast: false, receive: false, noPass: true });
  }

  // ================= GEHEGE (moves as one group) =================
  O.gh = group(scene, [GH0.x, 0, GH0.z]);
  buildGehege(O, R);

  // ================= lights =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * Math.PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dcc8', 0.14 * Math.PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * Math.PI);
  O.sun.position.set(...SUN_DAY); O.sun.target.position.set(...SUN_TARGET);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(1024, 1024);
  Object.assign(O.sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 });
  O.sun.shadow.radius = 6; O.sun.shadow.blurSamples = 8; O.sun.shadow.bias = -0.0005;
  scene.add(O.sun, O.sun.target);

  mergeStatics(statics);
  return O;
}

function buildGehege(O, R) {
  const gh = O.gh, { x: HX, z: HZ, h: H, t: T, lane: LZ } = GW;
  const woodM = mat('#e9cf9f'), woodD = mat('#d4b27c');
  // ---- start: small pet-shop cage ----
  O.cage = group(gh, [0, 0, 0]);
  const CW = 0.8, CD = 0.45, TH = 0.12;
  const tub = mat('#7fa7c4');
  add(O.cage, box(CW, 0.012, CD), tub, [0, 0.006, 0], 0, 1, { group: 'cage' });
  add(O.cage, box(CW, TH, 0.012), tub, [0, TH / 2, CD / 2], 0, 1, { group: 'cage' }); add(O.cage, box(CW, TH, 0.012), tub, [0, TH / 2, -CD / 2], 0, 1, { group: 'cage' });
  add(O.cage, box(0.012, TH, CD), tub, [CW / 2, TH / 2, 0], 0, 1, { group: 'cage' }); add(O.cage, box(0.012, TH, CD), tub, [-CW / 2, TH / 2, 0], 0, 1, { group: 'cage' });
  const strawTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f0dca0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.strokeStyle = ['#d9be74', '#fff0c2', '#c9a85c'][i % 3]; g.lineWidth = 2; const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.stroke(); } }, [2, 1]);
  add(O.cage, box(CW - 0.03, 0.02, CD - 0.03), mat('#ffffff', { map: strawTex }), [0, 0.022, 0], 0, 1, { group: 'cageStraw', cast: false });
  const barM = mat('#e8ecef');
  const BH = 0.3;
  for (let x = -CW / 2 + 0.03; x <= CW / 2 - 0.02; x += 0.075) for (const z of [-CD / 2, CD / 2]) add(O.cage, new THREE.CylinderGeometry(0.004, 0.004, BH, 5), barM, [x, TH + BH / 2, z], 0, 1, { group: 'cage', cast: false });
  for (let z = -CD / 2 + 0.06; z <= CD / 2 - 0.03; z += 0.075) for (const x of [-CW / 2, CW / 2]) add(O.cage, new THREE.CylinderGeometry(0.004, 0.004, BH, 5), barM, [x, TH + BH / 2, z], 0, 1, { group: 'cage', cast: false });
  for (let x = -CW / 2 + 0.03; x <= CW / 2 - 0.02; x += 0.075) add(O.cage, new THREE.CylinderGeometry(0.004, 0.004, CD, 5), barM, [x, TH + BH, 0], [Math.PI / 2, 0, 0], 1, { group: 'cage', cast: false });
  add(O.cage, box(CW, 0.012, 0.012), barM, [0, TH + BH, CD / 2], 0, 1, { group: 'cage' }); add(O.cage, box(CW, 0.012, 0.012), barM, [0, TH + BH, -CD / 2], 0, 1, { group: 'cage' });
  add(O.cage, box(0.012, 0.012, CD), barM, [CW / 2, TH + BH, 0], 0, 1, { group: 'cage' }); add(O.cage, box(0.012, 0.012, CD), barM, [-CW / 2, TH + BH, 0], 0, 1, { group: 'cage' });

  // ---- gehege floor (einstreu mat, 6 mm above the planks) ----
  const beddingTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#f1e2bd'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.strokeStyle = ['#e2cb93', '#fbf1d6', '#d6bb7c', '#efdcae'][i % 4]; g.lineWidth = 2.5; const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y - 4, x + Math.cos(a) * 14, y + Math.sin(a) * 9); g.stroke(); } });
  O.ghFloor = add(gh, box(2 * HX, 0.012, 2 * HZ), mat('#ffffff', { map: beddingTex }), [0, 0.006, 0], 0, 1, { group: 'ghFloor', cast: false });
  // ---- walls (each in a pivot at floor level so it can grow up) ----
  O.ghWalls = [];
  // top rail sticks out 4–6 mm above the wall top (never coplanar = no z-fighting); long walls (rotY 0) get a 2 mm longer rail
  // and sit 2 mm lower than the side rails, so overlapping corners never share a top face
  const wallPivot = (pos, rotY, geo) => { const p = group(gh, pos, [0, rotY, 0]); add(p, geo, woodM, [0, 0, 0], 0, 1, { group: 'ghWall' });
    const side = rotY !== 0, top = H + (side ? 0.006 : 0.004), hgt = 0.03;
    add(p, box(geo.userData.len + (side ? 0 : 0.004), hgt, T + 0.01), woodD, [0, top - hgt / 2, T / 2], 0, 1, { group: 'ghWall' }); return p; };
  const rx0 = RAUFE.x - 0.13, rx1 = RAUFE.x + 0.13, ry0 = 0.07, ry1 = 0.24;
  const backG = wallGeo(-HX - T, HX + T, H, T, [[rx0, ry0, rx1, ry1]]); backG.userData.len = 2 * HX + 2 * T; backG.translate(0, 0, 0);
  // the rail geometry was built centred – shift the extruded walls to centre on x already (wallGeo spans x0..x1)
  O.ghWalls.push(wallPivot([0, 0, -HZ - T], 0, backG));                                             // back (with raufe hole)
  const sideG = wallGeo(-HZ, HZ, H, T); sideG.userData.len = 2 * HZ;
  O.ghWalls.push(wallPivot([HX, 0, 0], Math.PI / 2, sideG));                                       // right
  const frontG = wallGeo(-HX, HX, H, T); frontG.userData.len = 2 * HX;
  O.ghFront = wallPivot([0, 0, HZ], 0, frontG); O.ghWalls.push(O.ghFront);                          // front (removed for the lane)
  const sideG2 = wallGeo(-HZ, HZ, H, T); sideG2.userData.len = 2 * HZ;
  O.ghWalls.push(wallPivot([-HX - T, 0, 0], Math.PI / 2, sideG2));                                  // left
  // rails of side walls sit along local x of the pivot; rotate fix: pivots rotated so +x of geo = world -z → rails follow
  // filler piece for the raufe hole (falls out backwards when the raufe is built)
  O.raufePiece = add(gh, box(rx1 - rx0, ry1 - ry0, T), woodM, [RAUFE.x, (ry0 + ry1) / 2, -HZ - T / 2], 0, 1, { group: 'raufePiece' });
  // water bowl
  O.bowl = bowl('#9fc6e0', '#cfeaf8', 0.55); O.bowl.position.set(BOWL.x, 0.012, BOWL.z); gh.add(O.bowl);

  // ---- lane (rennbahn) along the front long side ----
  const fleeceTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#bfe3b4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.fillStyle = 'rgba(255,255,255,0.55)'; for (let x = 0; x < w; x += 64) g.fillRect(x, h / 2 - 3, 32, 6); });
  O.laneFloor = add(gh, box(2 * HX, 0.012, LZ - HZ), mat('#ffffff', { map: fleeceTex }), [0, 0.006, (HZ + LZ) / 2], 0, 1, { group: 'laneFloor', cast: false });
  O.laneWalls = [];
  const lf = wallGeo(-HX - T, HX + T, H, T); lf.userData.len = 2 * HX + 2 * T;
  O.laneWalls.push(wallPivot([0, 0, LZ], 0, lf));
  const ls = wallGeo(-(LZ - HZ) / 2, (LZ - HZ) / 2, H, T); ls.userData.len = LZ - HZ;
  O.laneWalls.push(wallPivot([HX, 0, (HZ + LZ) / 2], Math.PI / 2, ls));
  const ls2 = wallGeo(-(LZ - HZ) / 2, (LZ - HZ) / 2, H, T); ls2.userData.len = LZ - HZ;
  O.laneWalls.push(wallPivot([-HX - T, 0, (HZ + LZ) / 2], Math.PI / 2, ls2));
  // ---- sleeping houses ----
  O.house1 = buildHouse(woodM, woodD, strawTex); O.house1.root.position.set(HOUSE1.x, 0.012, HOUSE1.z); gh.add(O.house1.root);
  O.house2 = buildHouse(mat('#e6b98f'), mat('#c98f62'), strawTex); O.house2.root.position.set(HOUSE2.x, 0.012, HOUSE2.z); gh.add(O.house2.root);

  // ---- hay rack outside the back wall ----
  O.raufe = group(gh, [RAUFE.x, 0, -HZ - T]);
  const rm = mat('#c99a63');
  const RW = 0.3, RD = 0.13;
  add(O.raufe, box(RW, 0.02, RD), rm, [0, 0.06, -RD / 2 - 0.005], 0, 1, { group: 'raufe' });                     // bottom
  add(O.raufe, box(RW, 0.3, 0.015), rm, [0, 0.2, -RD - 0.005], 0, 1, { group: 'raufe' });                         // back board
  add(O.raufe, box(0.015, 0.3, RD), rm, [-RW / 2, 0.2, -RD / 2 - 0.005], 0, 1, { group: 'raufe' }); add(O.raufe, box(0.015, 0.3, RD), rm, [RW / 2, 0.2, -RD / 2 - 0.005], 0, 1, { group: 'raufe' });
  add(O.raufe, box(RW + 0.02, 0.02, 0.165), mat('#a87a48'), [0, H + 0.016, -0.062], 0, 1, { group: 'raufe' });      // hook resting on the wall top
  const hayTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9c46a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.strokeStyle = ['#b8a248', '#efe08e', '#a8b85a', '#c9b45a'][i % 4]; g.lineWidth = 2; const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke(); } });
  const hayM = new THREE.MeshLambertMaterial({ map: hayTex });
  O.hay = group(O.raufe, [0, 0, 0]);
  [[0, 0.17, -0.072, 0.1], [-0.06, 0.25, -0.072, 0.07], [0.06, 0.26, -0.072, 0.07], [0, 0.33, -0.07, 0.085], [0.0, 0.14, 0.0, 0.075], [-0.05, 0.13, -0.004, 0.06], [0.05, 0.14, -0.004, 0.06]].forEach(([x, y, z, r]) => add(O.hay, new THREE.SphereGeometry(r, 16, 12), hayM, [x, y, z], 0, [1.2, 0.9, 0.62], { group: 'hay' }));
  // hay inside the hole reaching into the gehege
  // ---- vegetable plate ----
  O.plate = group(gh, [PLATE.x, 0.012, PLATE.z]);
  add(O.plate, new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.105, 0.012], [0.11, 0.022], [0.1, 0.022], [0.08, 0.01], [0, 0.01]].map(([x, y]) => new THREE.Vector2(x, y)), 36), mat('#f4f2ec'), [0, 0.0, 0], 0, 1, { group: 'plate' });
  O.veg = [];
  const lettuce = group(O.plate, [-0.03, 0.016, -0.02]);
  [[0, 0, 0], [0.03, 0.006, 0.02], [-0.02, 0.008, 0.03]].forEach(([x, y, z], i) => add(lettuce, new THREE.SphereGeometry(0.035, 14, 10), mat(i % 2 ? '#7cc46a' : '#9bd67c'), [x, y + 0.01, z], [0, i, 0], [1.2, 0.35, 0.9], { group: 'veg' }));
  O.veg.push(lettuce);
  const cuc = group(O.plate, [0.045, 0.016, -0.035]);
  add(cuc, new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16), mat('#d8eec0'), [0, 0.008, 0], 0, 1, { group: 'veg' }); add(cuc, new THREE.CylinderGeometry(0.018, 0.018, 0.012, 16), mat('#d8eec0'), [0.012, 0.015, 0.025], [0.3, 0, 0], 1, { group: 'veg' });
  O.veg.push(cuc);
  const pap = group(O.plate, [0.03, 0.016, 0.04]);
  add(pap, new THREE.TorusGeometry(0.02, 0.009, 8, 18, Math.PI * 1.2), mat('#e0443a'), [0, 0.012, 0], [Math.PI / 2, 0, 0], 1, { group: 'veg' });
  add(pap, new THREE.TorusGeometry(0.018, 0.008, 8, 18, Math.PI * 1.2), mat('#f2c14e'), [-0.045, 0.012, 0.02], [Math.PI / 2, 0, 1.5], 1, { group: 'veg' });
  O.veg.push(pap);
  const parsley = group(O.plate, [-0.055, 0.016, 0.035]);
  [[0, 0], [0.012, 0.01], [-0.01, 0.012]].forEach(([x, z]) => add(parsley, new THREE.SphereGeometry(0.014, 10, 8), mat('#4f9f4a'), [x, 0.02, z], 0, 1, { group: 'veg' }));
  O.veg.push(parsley);

  // ---- guinea pigs ----
  O.ms1 = buildGuineaPig('tri'); gh.add(O.ms1);
  O.ms2 = buildGuineaPig('cream'); gh.add(O.ms2);
}

// sleeping house: floor, 4 walls (side walls with arched door holes + filler pieces), roof
function buildHouse(woodM, woodD, strawTex) {
  const root = new THREE.Group();
  const W = 0.4, D = 0.28, Hh = 0.2, T = 0.015, DW = 0.12, DH = 0.115;
  const r = { root, walls: [], doorPieces: [] };
  r.floor = add(root, box(W, 0.01, D), woodD, [0, 0.005, 0], 0, 1, { group: 'hfloor' });
  r.straw = add(root, box(W - 0.04, 0.012, D - 0.04), mat('#ffffff', { map: strawTex }), [0, 0.016, 0], 0, 1, { group: 'hstraw', cast: false });
  const sideShape = () => { const s = new THREE.Shape(); s.moveTo(-D / 2, 0); s.lineTo(D / 2, 0); s.lineTo(D / 2, Hh); s.lineTo(-D / 2, Hh); s.closePath(); s.holes.push(archPath(0, DW, DH, true)); return new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false }); };
  // pivots at floor level; side walls along z (rotated), front/back along x
  const mk = (pos, rotY, geo) => { const p = group(root, pos, [0, rotY, 0]); add(p, geo, woodM, [0, 0, 0], 0, 1, { group: 'house' }); r.walls.push(p); return p; };
  // rotY +PI/2: geo x → world -z, extrusion +z → world +x
  mk([W / 2 - T, 0.01, 0], Math.PI / 2, sideShape());        // +x side wall with door (x W/2-T..W/2)
  mk([-W / 2, 0.01, 0], Math.PI / 2, sideShape());           // -x side wall with door (x -W/2..-W/2+T)
  const fb = () => wallGeo(-W / 2 + T, W / 2 - T, Hh, T);
  mk([0, 0.01, D / 2 - T], 0, fb()); mk([0, 0.01, -D / 2], 0, fb());
  // door filler pieces (arch shape), fall outwards
  [1, -1].forEach(sx => {
    const g = new THREE.ExtrudeGeometry(archPath(0, DW, DH), { depth: T, bevelEnabled: false });
    const holder = group(root, [sx > 0 ? W / 2 - T : -W / 2 + T, 0.01, 0], [0, Math.PI / 2, 0]);
    const tilt = group(holder, [0, 0, sx > 0 ? T : 0]);      // hinge at the outer bottom edge
    add(tilt, g, woodM, [0, 0, sx > 0 ? -T : 0], 0, 1, { group: 'doorpiece' });
    tilt.userData.sx = sx; r.doorPieces.push(tilt);
  });
  r.roof = group(root, [0, 0.01 + Hh, 0]);
  add(r.roof, box(W + 0.06, 0.02, D + 0.06), woodD, [0, 0.01, 0], 0, 1, { group: 'hroof' });
  r.dims = { W, D, Hh };
  return r;
}

function bowl(color, inner, scale = 1) {
  const pts = [[0, 0], [0.13, 0], [0.15, 0.02], [0.16, 0.055], [0.14, 0.06], [0.1, 0.025], [0, 0.025]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.Group(); g.scale.setScalar(scale);
  add(g, new THREE.LatheGeometry(pts, 40), mat(color), [0, 0, 0], 0, 1, { group: 'bowl' });
  add(g, new THREE.CircleGeometry(0.115, 32), new THREE.MeshLambertMaterial({ color: inner }), [0, 0.045, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'bowl' });
  return g;
}

// ---------- guinea pig ----------
function furTex(kind) {
  return canvasTex(512, 256, (g, w, h) => {
    if (kind === 'tri') {
      g.fillStyle = '#fbf7f0'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#d98a3e'; [[90, 70, 90, 70], [300, 160, 110, 80], [430, 60, 70, 60], [200, 40, 60, 40]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, 7); g.fill(); });
      g.fillStyle = '#4a3528'; [[170, 150, 60, 50], [470, 180, 60, 60], [20, 160, 40, 50]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, -0.4, 0, 7); g.fill(); });
    } else {
      g.fillStyle = '#ecd2a2'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fbf7f0'; [[250, 200, 160, 50], [60, 180, 60, 40]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); });
      g.fillStyle = '#d9b47a'; [[380, 80, 70, 50]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); });
    }
    for (let i = 0; i < 1600; i++) { const x = Math.random() * w, y = Math.random() * h; g.strokeStyle = 'rgba(80,50,30,0.10)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 7); g.stroke(); }
  });
}
export function buildGuineaPig(kind) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const G = { group: 'ms_' + kind };
  const fur = new THREE.MeshLambertMaterial({ map: furTex(kind) });
  const headC = kind === 'tri' ? '#d98a3e' : '#ecd2a2';
  root.userData.torso = add(body, new THREE.SphereGeometry(1, 32, 24), fur, [0, 0.056, -0.015], [0, 0, 0], [0.056, 0.052, 0.105], G);
  const head = group(body, [0, 0.062, 0.06]); root.userData.head = head;
  const headM = mat(headC);
  add(head, new THREE.SphereGeometry(1, 28, 20), headM, [0, 0.006, 0.035], 0, [0.044, 0.043, 0.052], G);
  if (kind === 'tri') add(head, new THREE.SphereGeometry(1, 20, 14), mat('#fbf7f0'), [0, 0.014, 0.07], 0, [0.016, 0.024, 0.02], G);   // white blaze
  const earM = mat(kind === 'tri' ? '#9c5a3a' : '#c9a07a');
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(1, 14, 10), earM, [sx * 0.03, 0.042, 0.02], [0.3, sx * 0.4, sx * 0.5], [0.017, 0.013, 0.006], G);
  const eyeM = mat('#1f1c22'), hiM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const sx of [-1, 1]) { add(head, new THREE.SphereGeometry(0.0095, 14, 10), eyeM, [sx * 0.034, 0.02, 0.064], 0, 1, G); add(head, new THREE.SphereGeometry(0.0032, 8, 6), hiM, [sx * 0.037, 0.025, 0.071], 0, 1, { ...G, cast: false }); }
  add(head, new THREE.SphereGeometry(0.008, 12, 8), mat('#e8a0a8'), [0, 0.004, 0.087], 0, [1.2, 0.8, 0.8], G);
  root.userData.teeth = [];
  for (const sx of [-1, 1]) { const tth = add(head, box(0.008, 0.014, 0.004), mat('#fff6d8'), [sx * 0.0045, -0.015, 0.084], 0, 1, G); tth.geometry.translate(0, -0.007, 0); tth.position.y = -0.008; root.userData.teeth.push(tth); }
  root.userData.feet = [];
  const footM = mat('#e9b8a8');
  [[-0.032, 0.05], [0.032, 0.05], [-0.034, -0.065], [0.034, -0.065]].forEach(([x, z]) => root.userData.feet.push(add(body, new THREE.SphereGeometry(0.012, 10, 8), footM, [x, 0.01, z], 0, [1, 0.6, 1.3], G)));
  return root;
}
export function poseGuineaPig(o, s) {
  const b = o.children[0], hd = o.userData.head, t = s.tm || 0;
  const w = s.walk || 0, run = s.run ? 1 : 0;
  const bob = w ? Math.abs(Math.sin(w * (run ? 11 : 8))) * (run ? 0.014 : 0.006) : 0;
  const pop = s.pop || 0;                 // popcorn jump 0..1
  const jump = Math.sin(Math.PI * Math.min(1, Math.max(0, pop))) * 0.09;
  b.position.y = bob + jump;
  b.rotation.z = pop > 0 && pop < 1 ? Math.sin(pop * Math.PI * 2) * 0.35 : 0;
  const flat = s.flat || 0;
  b.scale.set(1 + 0.18 * flat, 1 - 0.28 * flat, 1 + 0.1 * flat);
  o.userData.feet.forEach((f, i) => { f.position.y = 0.01 + (w ? Math.max(0, Math.sin(w * (run ? 11 : 8) + i * Math.PI / 2)) * 0.008 : 0); });
  const look = s.look || 0, sq = s.squeak || 0, chew = s.chew ? Math.sin(t * 22) * 0.06 : 0, sniff = s.sniff ? Math.sin(t * 13) * 0.05 : 0;
  hd.rotation.set(-0.35 * sq + chew + sniff + 0.25 * flat, look, 0);
  o.userData.teeth.forEach(tt => { tt.visible = (s.teeth || 0) > 0; tt.scale.y = Math.max(0.01, s.teeth || 0); });
}

// merge static meshes per (material, merge key)
function mergeStatics(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(); const toRemove = [];
  root.traverse(o => {
    if (!o.isMesh || !o.userData.merge) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    let g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    g = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (Array.isArray(o.material)) {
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
