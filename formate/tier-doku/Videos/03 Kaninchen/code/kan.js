// Tier-Doku #3 – Kaninchen: Wohnzimmer (Puppenhaus-Schnitt) + Garten/Straße + Gitter-Gehege 2,4 × 2,5 m mit Bau-Animationen
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);

// ---- layout constants (metres) ----
export const WIN = { x0: -1.4, x1: 0.8, y0: 0.9, y1: 2.3, z: -3.0 };
const WALL_H = 2.6, WT = 0.15, LOW = 0.55;
// gehege (world): x -3.35..-0.95 (2,4 m), z -2.86..-0.36 (2,5 m) = 6 m²
export const G = { x0: -3.35, x1: -0.95, z0: -2.6, z1: -0.1, h: 0.62 };
export const GC = { x: (G.x0 + G.x1) / 2, z: (G.z0 + G.z1) / 2 };
export const FL = 0.013;                                   // top of the rug (rabbits stand here once it is laid)
export const LAMP = { x: -0.62, z: -2.66 }, SOCKET = { x: -2.45, y: 0.26 }, CABLE_Z = -2.972;
export const GNAW = { x: -2.05 };                          // gnawed spot on the cable behind the back fence
export const HOUSE = { x: -2.82, z: -2.02, rot: 0 };       // aussichtshaus (long side along x, doors +z and +x)
export const BOX = { x: -2.9, z: -0.55 };                  // buddelkiste (in the corner it scratched)                 // buddelkiste
export const NAPF = { x: -1.32, z: -2.24 }, WATER = { x: -1.66, z: -2.26 };
export const RAUFE = { z: -1.36 };                         // hangs inside on the right fence (x = G.x1)
export const PLATE = { x: -2.78, z: -1.16 };               // kühlfliese
export const CAGE = { x: -2.05, z: 0.55 };                 // zoohandel-käfig (payoff, outside the gehege)
export const BURROW = { x: 60, z: 0 };                     // wild rabbit burrow cross-section (separate set)
export const SUN_DAY = [2.6, 5.2, 3.4], SUN_SUMMER = [0.2, 7.5, -6.6];
export const SUN_TARGET = [-1.7, 0, -1.4];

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
  const wallM = mat('#eee6f4'), wallOut = mat('#f1ebe0'), kWall = mat('#f6eedd'), hWall = mat('#e9e2f2');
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
  addS(statics, box(7.0, 0.08, 0.02), mat('#c99a63'), [0, 0.04, WIN.z + 0.01], 0, 1, 'skirt');
  addS(statics, box(0.02, 0.08, 6.0), mat('#c99a63'), [-3.49, 0.04, 0], 0, 1, 'skirt');
  // window frame, sill, glass
  const fr = mat('#ffffff');
  addS(statics, box(WIN.x1 - WIN.x0 + 0.1, 0.05, 0.22), fr, [(WIN.x0 + WIN.x1) / 2, WIN.y0 - 0.02, WIN.z - 0.03], 0, 1, 'wframe');
  addS(statics, box(WIN.x1 - WIN.x0 + 0.1, 0.05, 0.08), fr, [(WIN.x0 + WIN.x1) / 2, WIN.y1 + 0.02, WIN.z - 0.07], 0, 1, 'wframe');
  [WIN.x0 - 0.02, WIN.x1 + 0.02, (WIN.x0 + WIN.x1) / 2].forEach(x => addS(statics, box(0.05, WIN.y1 - WIN.y0, 0.08), fr, [x, (WIN.y0 + WIN.y1) / 2, WIN.z - 0.07], 0, 1, 'wframe'));
  add(statics, new THREE.PlaneGeometry(WIN.x1 - WIN.x0, WIN.y1 - WIN.y0), new THREE.MeshBasicMaterial({ color: '#cfe8f5', transparent: true, opacity: 0.18 }), [(WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, WIN.z - 0.075], 0, 1, { cast: false, receive: false, noPass: true });
  // radiator under the window
  // ---- living room furniture (right side + corners, gehege stays free) ----
  const sofa = group(statics, [2.95, 0, 0.3], [0, -Math.PI / 2, 0]);
  addS(sofa, box(1.9, 0.38, 0.85), mat('#9cc7b4'), [0, 0.21, 0], 0, 1, 'sofa');
  addS(sofa, box(1.9, 0.45, 0.2), mat('#86b39f'), [0, 0.55, -0.33], 0, 1, 'sofa');
  addS(sofa, box(0.18, 0.28, 0.85), mat('#86b39f'), [-0.95, 0.5, 0], 0, 1, 'sofa'); addS(sofa, box(0.18, 0.28, 0.85), mat('#86b39f'), [0.95, 0.5, 0], 0, 1, 'sofa');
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
  // floor lamp (Stehlampe) right of the gehege, its cable runs to the back wall and behind the back fence to the socket
  addS(statics, new THREE.CylinderGeometry(0.15, 0.17, 0.03, 20), mat('#3f4450'), [LAMP.x, 0.016, LAMP.z], 0, 1, 'flamp');
  addS(statics, new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8), mat('#3f4450'), [LAMP.x, 0.77, LAMP.z], 0, 1, 'flamp');
  addS(statics, new THREE.CylinderGeometry(0.16, 0.24, 0.3, 20, 1, true), mat('#f6e7c1', { side: THREE.DoubleSide }), [LAMP.x, 1.6, LAMP.z], 0, 1, 'flampS');
  addS(statics, new THREE.CylinderGeometry(0.09, 0.09, 0.012, 16), mat('#f6e7c1'), [LAMP.x, 1.46, LAMP.z], 0, 1, 'flampS');

  const plant = (x, z, s, k) => { addS(statics, new THREE.CylinderGeometry(0.18 * s, 0.13 * s, 0.34 * s, 16), mat('#c4692d'), [x, 0.17 * s, z], 0, 1, 'pot' + k); [[0, 0.62, 0, 0.3], [0.14, 0.5, 0.06, 0.2], [-0.12, 0.52, -0.05, 0.22]].forEach(([dx, y, dz, r]) => addS(statics, new THREE.SphereGeometry(r * s, 16, 12), mat('#5fa35a'), [x + dx * s, y * s, z + dz * s], 0, [1, 1.2, 1], 'plant' + k)); };
  plant(0.55, -2.6, 1.0, 'a'); plant(1.35, -2.65, 0.8, 'b'); plant(3.1, 2.55, 1.0, 'c');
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

  // ================= GEHEGE + props (world coordinates) =================
  O.gh = group(scene, [0, 0, 0]);
  buildCable(O, statics);
  buildGehege(O, R);
  buildBurrow(O, scene);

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

// ---------------- cable from the floor lamp to the socket (behind the back fence) ----------------
function buildCable(O, statics) {
  const cm = mat('#3a3a44'), y = 0.0075, r = 0.0062;
  const seg = (a, b) => { const d = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)); const m = add(statics, new THREE.CylinderGeometry(r, r, d.length(), 8), cm, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], 0, 1, { group: 'cable', cast: false });
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); st(m, 'cable'); };
  seg([LAMP.x, y, LAMP.z + 0.12], [LAMP.x, y, CABLE_Z]); seg([LAMP.x, y, CABLE_Z], [SOCKET.x, y, CABLE_Z]); seg([SOCKET.x, y, CABLE_Z], [SOCKET.x, SOCKET.y - 0.02, CABLE_Z]);
  [[LAMP.x, y, CABLE_Z], [SOCKET.x, y, CABLE_Z]].forEach(p => st(add(statics, new THREE.SphereGeometry(r, 8, 6), cm, p, 0, 1, { group: 'cable', cast: false }), 'cable'));
  addS(statics, box(0.09, 0.09, 0.02), mat('#ffffff'), [SOCKET.x, SOCKET.y, WIN.z + 0.01], 0, 1, 'socket');
  addS(statics, box(0.05, 0.05, 0.035), mat('#e9e9e6'), [SOCKET.x, SOCKET.y, WIN.z + 0.035], 0, 1, 'plug');
  // gnawed spot: copper shows through (hidden until the bite)
  O.copper = group(O.gh, [GNAW.x, y, CABLE_Z]);
  add(O.copper, new THREE.CylinderGeometry(r + 0.0012, r + 0.0012, 0.034, 10), mat('#d9893f'), [0, 0, 0], [0, 0, Math.PI / 2], 1, { group: 'copper', cast: false });
  [-0.02, 0.02].forEach(dx => add(O.copper, new THREE.CylinderGeometry(r + 0.0018, r + 0.0006, 0.008, 10), mat('#e6e2da'), [dx, 0, 0], [0, 0, Math.PI / 2], 1, { group: 'copper', cast: false }));
  // spark (symbol, no injury)
  const s = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? 0.022 : 0.07; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } s.closePath();
  O.spark = group(O.gh, [GNAW.x, 0.035, CABLE_Z + 0.02]); O.spark.scale.setScalar(0.6);
  add(O.spark, new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: '#ffe14a', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'spark', cast: false, receive: false });
  add(O.spark, new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), [0, 0, 0.002], 0, 0.45, { group: 'spark', cast: false, receive: false });
  // cable channel (Kabelkanal): three pieces that grow along the cable
  const chM = mat('#fbfbf8');
  const lenA = Math.abs(CABLE_Z - (LAMP.z + 0.12)) + 0.03, lenB = Math.abs(LAMP.x - SOCKET.x) + 0.05, lenC = SOCKET.y - 0.05;
  O.chan = [];
  const pA = group(O.gh, [LAMP.x, 0.002, LAMP.z + 0.12]); add(pA, box(0.05, 0.03, lenA), chM, [0, 0.015, -lenA / 2], 0, 1, { group: 'chan' }); O.chan.push([pA, 'z']);
  const pB = group(O.gh, [LAMP.x + 0.025, 0.003, CABLE_Z + 0.013]); add(pB, box(lenB, 0.032, 0.05), chM, [-lenB / 2, 0.016, 0], 0, 1, { group: 'chan' }); O.chan.push([pB, 'x']);
  const pC = group(O.gh, [SOCKET.x, 0.03, CABLE_Z + 0.013]); add(pC, box(0.05, lenC, 0.05), chM, [0, lenC / 2, 0], 0, 1, { group: 'chan' }); O.chan.push([pC, 'y']);
}

// ---------------- gehege, rug, props ----------------
function buildGehege(O, R) {
  const gh = O.gh, H = G.h;
  // ---- Gitter (puppy-pen panels), perimeter: back x0→x1, right z0→z1, front x1→x0, left z1→z0 ----
  const postM = mat('#6f7782'), railM = mat('#7d8590'), barM = mat('#a3acb6');
  O.panels = [];
  const sides = [[[G.x0, G.z0], [G.x1, G.z0]], [[G.x1, G.z0], [G.x1, G.z1]], [[G.x1, G.z1], [G.x0, G.z1]], [[G.x0, G.z1], [G.x0, G.z0]]];
  sides.forEach(([a, b], si) => {
    const n = 4, along = si % 2 === 0;           // along x (back/front) or along z
    for (let k = 0; k < n; k++) {
      const ax = a[0] + (b[0] - a[0]) * k / n, az = a[1] + (b[1] - a[1]) * k / n;
      const bx = a[0] + (b[0] - a[0]) * (k + 1) / n, bz = a[1] + (b[1] - a[1]) * (k + 1) / n;
      const len = Math.hypot(bx - ax, bz - az), ang = Math.atan2(-(bz - az), bx - ax);
      const p = group(gh, [ax, 0, az], [0, ang, 0]);     // local +x runs along the panel
      add(p, box(0.026, H + 0.012, 0.026), postM, [0, (H + 0.012) / 2, 0], 0, 1, { group: 'fence' });
      const ry = along ? 0 : -0.002;
      add(p, box(len - 0.026, 0.02, 0.018), railM, [len / 2, H - 0.012 + ry, 0], 0, 1, { group: 'fence' });
      add(p, box(len - 0.026, 0.02, 0.018), railM, [len / 2, 0.035 + ry, 0], 0, 1, { group: 'fence' });
      for (let x = 0.055; x < len - 0.03; x += 0.05) add(p, new THREE.CylinderGeometry(0.0035, 0.0035, H - 0.06, 5), barM, [x, H / 2, 0], 0, 1, { noPass: true, cast: false, receive: false });
      O.panels.push(p);
    }
  });
  // ---- measuring overlay (yellow area) ----
  O.area = add(gh, new THREE.PlaneGeometry(G.x1 - G.x0 - 0.03, G.z1 - G.z0 - 0.03), new THREE.MeshBasicMaterial({ color: '#ffd84a', transparent: true, opacity: 0.0, depthWrite: false }), [GC.x, 0.022, GC.z], [-Math.PI / 2, 0, 0], 1, { noPass: true, cast: false, receive: false });
  // ---- rug (rutschfester Teppich) unrolls along +x ----
  const RL = G.x1 - G.x0 - 0.04, RW = G.z1 - G.z0 - 0.04;
  const rugTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#c6dfb6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = ['rgba(255,255,255,0.22)', 'rgba(90,130,70,0.12)'][i % 2]; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    g.strokeStyle = '#a9cc96'; g.lineWidth = 26; g.strokeRect(22, 22, w - 44, h - 44); g.strokeStyle = '#e9f3df'; g.lineWidth = 8; g.strokeRect(62, 62, w - 124, h - 124); });
  O.RUG = { x0: G.x0 + 0.02, L: RL, W: RW };
  O.rugPivot = group(gh, [G.x0 + 0.02, 0.003, GC.z]);
  O.rug = add(O.rugPivot, box(RL, 0.01, RW), mat('#ffffff', { map: rugTex }), [RL / 2, 0.005, 0], 0, 1, { group: 'rug', cast: false });
  O.rugRoll = add(gh, new THREE.CylinderGeometry(1, 1, RW, 28), mat('#b5d4a3'), [0, 0, GC.z], [Math.PI / 2, 0, 0], 1, { group: 'rugRoll' });
  // scratch marks on the rug corner (decal, no outline)
  const scrTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.strokeStyle = ['rgba(120,150,95,0.85)', 'rgba(240,248,232,0.9)', 'rgba(150,120,90,0.6)'][i % 3]; g.lineWidth = 4; const x = 40 + Math.random() * 170, y = 40 + Math.random() * 170; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 40, y + 20 + Math.random() * 30); g.stroke(); } });
  O.scratch = add(gh, new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshLambertMaterial({ map: scrTex, transparent: true, depthWrite: false }), [G.x0 + 0.2, FL + 0.004, G.z1 - 0.2], [-Math.PI / 2, 0, 0], 1, { noPass: true, cast: false });
  // ---- bowls ----
  O.water = bowl('#9fc6e0', '#cfeaf8', 0.6); O.water.position.set(WATER.x, FL, WATER.z); gh.add(O.water);
  O.napf = bowl('#f2a65a', '#fbe3c4', 0.6); O.napf.position.set(NAPF.x, FL, NAPF.z); gh.add(O.napf);
  O.greens = group(O.napf, [0, 0.05, 0]);
  [[0, 0, 0, '#7cc46a'], [0.04, 0.01, 0.03, '#9bd67c'], [-0.04, 0.008, 0.02, '#5fae55'], [0.02, 0.012, -0.045, '#f08a3c'], [-0.03, 0.01, -0.03, '#9bd67c']].forEach(([x, y, z, c], i) => add(O.greens, new THREE.SphereGeometry(0.045, 14, 10), mat(c), [x, y, z], [0, i, 0], [1.1, 0.45, 0.8], { group: 'greens' }));
  // ---- aussichtshaus ----
  O.house = buildHouse(mat('#e9cf9f'), mat('#d4b27c'));
  O.house.root.position.set(HOUSE.x, FL, HOUSE.z); gh.add(O.house.root);
  // ---- buddelkiste ----
  O.box = buildDigBox(); O.box.root.position.set(BOX.x, FL, BOX.z); gh.add(O.box.root);
  // ---- heuraufe on the right fence (inside) ----
  O.raufe = group(gh, [G.x1 - 0.013, 0, RAUFE.z]);
  const rm = mat('#c99a63'), rmd = mat('#a87a48'), RWd = 0.44, RD = 0.15, ry0 = 0.14, RH = 0.3;
  add(O.raufe, box(0.016, RH, RWd), rm, [-0.008 - 0.004, ry0 + RH / 2, 0], 0, 1, { group: 'raufe' });               // back board against the fence
  add(O.raufe, box(RD, 0.02, RWd), rm, [-RD / 2 - 0.012, ry0 + 0.01, 0], 0, 1, { group: 'raufe' });               // bottom tray
  for (const sz of [-1, 1]) add(O.raufe, box(RD, RH, 0.016), rm, [-RD / 2 - 0.012, ry0 + RH / 2, sz * (RWd / 2 - 0.008)], 0, 1, { group: 'raufe' });
  for (let i = 1; i < 9; i++) add(O.raufe, new THREE.CylinderGeometry(0.006, 0.006, RH - 0.03, 8), rmd, [-RD - 0.004, ry0 + RH / 2 + 0.005, -RWd / 2 + i * RWd / 9], 0, 1, { group: 'raufe' });
  add(O.raufe, box(RD + 0.01, 0.018, RWd), rmd, [-RD / 2 - 0.008, ry0 + RH + 0.009, 0], 0, 1, { group: 'raufe' });
  for (const sz of [-0.15, 0.15]) { add(O.raufe, box(0.06, 0.016, 0.03), rmd, [0.005, H + 0.012, sz], 0, 1, { group: 'raufe' }); add(O.raufe, box(0.012, 0.07, 0.03), rmd, [0.03, H - 0.02, sz], 0, 1, { group: 'raufe' }); }
  add(O.raufe, box(0.008, H - ry0 - RH + 0.02, 0.03), rmd, [-0.008, ry0 + RH + (H - ry0 - RH) / 2, -0.15], 0, 1, { group: 'raufe' });
  add(O.raufe, box(0.008, H - ry0 - RH + 0.02, 0.03), rmd, [-0.008, ry0 + RH + (H - ry0 - RH) / 2, 0.15], 0, 1, { group: 'raufe' });
  const hayTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9c46a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.strokeStyle = ['#b8a248', '#efe08e', '#a8b85a', '#c9b45a'][i % 4]; g.lineWidth = 2; const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke(); } });
  O.hayM = new THREE.MeshLambertMaterial({ map: hayTex });
  O.hay = group(O.raufe, [0, 0, 0]);
  [[-0.07, 0.22, -0.12, 0.09], [-0.07, 0.22, 0.0, 0.1], [-0.07, 0.22, 0.12, 0.09], [-0.08, 0.32, -0.07, 0.085], [-0.08, 0.33, 0.07, 0.085], [-0.08, 0.41, 0.0, 0.07], [-0.15, 0.17, -0.05, 0.05], [-0.155, 0.18, 0.08, 0.045]]
    .forEach(([x, y, z, r]) => add(O.hay, new THREE.SphereGeometry(r, 16, 12), O.hayM, [x, y, z], 0, [0.75, 0.9, 1.2], { group: 'hay' }));
  // ---- kühlfliese (stone plate) ----
  const stoneTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9ccd1'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = ['rgba(255,255,255,0.25)', 'rgba(90,95,105,0.15)'][i % 2]; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });
  O.plate = group(gh, [PLATE.x, FL, PLATE.z]);
  add(O.plate, box(0.52, 0.03, 0.52), mat('#ffffff', { map: stoneTex }), [0, 0.015, 0], 0, 1, { group: 'plate' });
  // ---- zoohandel-käfig (payoff) ----
  O.cage = group(gh, [CAGE.x, 0.004, CAGE.z]);
  const CW = 1.0, CD = 0.5, TH = 0.14, BH = 0.34, tub = mat('#7fa7c4'), cb = mat('#c9d0d6');
  add(O.cage, box(CW, 0.012, CD), tub, [0, 0.006, 0], 0, 1, { group: 'cage' });
  add(O.cage, box(CW, TH, 0.012), tub, [0, TH / 2, CD / 2 - 0.006], 0, 1, { group: 'cage' }); add(O.cage, box(CW, TH, 0.012), tub, [0, TH / 2, -CD / 2 + 0.006], 0, 1, { group: 'cage' });
  add(O.cage, box(0.012, TH, CD - 0.024), tub, [CW / 2 - 0.006, TH / 2, 0], 0, 1, { group: 'cage' }); add(O.cage, box(0.012, TH, CD - 0.024), tub, [-CW / 2 + 0.006, TH / 2, 0], 0, 1, { group: 'cage' });
  for (let x = -CW / 2 + 0.04; x <= CW / 2 - 0.03; x += 0.05) for (const z of [-CD / 2 + 0.006, CD / 2 - 0.006]) add(O.cage, new THREE.CylinderGeometry(0.003, 0.003, BH, 5), cb, [x, TH + BH / 2, z], 0, 1, { noPass: true, cast: false });
  for (let z = -CD / 2 + 0.05; z <= CD / 2 - 0.04; z += 0.05) for (const x of [-CW / 2 + 0.006, CW / 2 - 0.006]) add(O.cage, new THREE.CylinderGeometry(0.003, 0.003, BH, 5), cb, [x, TH + BH / 2, z], 0, 1, { noPass: true, cast: false });
  for (let x = -CW / 2 + 0.04; x <= CW / 2 - 0.03; x += 0.05) add(O.cage, new THREE.CylinderGeometry(0.003, 0.003, CD, 5), cb, [x, TH + BH, 0], [Math.PI / 2, 0, 0], 1, { noPass: true, cast: false });
  add(O.cage, box(CW, 0.014, 0.014), mat('#aab3bb'), [0, TH + BH, CD / 2 - 0.006], 0, 1, { group: 'cageF' }); add(O.cage, box(CW, 0.014, 0.014), mat('#aab3bb'), [0, TH + BH + 0.002, -CD / 2 + 0.006], 0, 1, { group: 'cageF' });
  add(O.cage, box(0.014, 0.014, CD - 0.03), mat('#aab3bb'), [CW / 2 - 0.006, TH + BH + 0.001, 0], 0, 1, { group: 'cageF' }); add(O.cage, box(0.014, 0.014, CD - 0.03), mat('#aab3bb'), [-CW / 2 + 0.006, TH + BH + 0.001, 0], 0, 1, { group: 'cageF' });
  // ---- dig particles (soil / rug fluff) ----
  O.parts = []; const pm = [mat('#7a5638'), mat('#d8c08a'), mat('#9b7350')]; O.fluffM = mat('#e3f0da');
  for (let i = 0; i < 18; i++) { const m = add(gh, new THREE.SphereGeometry(0.009 + (i % 3) * 0.003, 6, 5), pm[i % 3], [0, -1, 0], 0, 1, { group: 'parts', cast: false }); m.userData.seed = [R(), R(), R()]; O.parts.push(m); }
  // ---- rabbits ----
  O.k1 = buildRabbit('grey'); gh.add(O.k1);
  O.k2 = buildRabbit('white'); gh.add(O.k2);
}

function bowl(color, inner, scale = 1) {
  const pts = [[0, 0], [0.13, 0], [0.15, 0.02], [0.16, 0.06], [0.14, 0.065], [0.1, 0.03], [0, 0.03]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.Group(); g.scale.setScalar(scale);
  add(g, new THREE.LatheGeometry(pts, 40), mat(color), [0, 0.001, 0], 0, 1, { group: 'bowl' + color });
  add(g, new THREE.CircleGeometry(0.115, 32), new THREE.MeshLambertMaterial({ color: inner }), [0, 0.05, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'bowl' + color });
  return g;
}

// aussichtshaus: floor, 4 walls (front +z and right +x with arched door holes + filler pieces), flat roof
function buildHouse(woodM, woodD) {
  const root = new THREE.Group();
  const W = 0.8, D = 0.5, Hh = 0.32, T = 0.02, DW = 0.2, DH = 0.2;
  const r = { root, walls: [], doorPieces: [] };
  const strawTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f0dca0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.strokeStyle = ['#d9be74', '#fff0c2', '#c9a85c'][i % 3]; g.lineWidth = 2; const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.stroke(); } }, [2, 1]);
  r.floor = add(root, box(W, 0.01, D), woodD, [0, 0.005, 0], 0, 1, { group: 'hfloor' });
  r.straw = add(root, box(W - 0.06, 0.012, D - 0.06), mat('#ffffff', { map: strawTex }), [0, 0.016, 0], 0, 1, { group: 'hstraw', cast: false });
  const mk = (pos, rotY, geo) => { const p = group(root, pos, [0, rotY, 0]); add(p, geo, woodM, [0, 0, 0], 0, 1, { group: 'house' }); r.walls.push(p); return p; };
  const doorWall = (x0, x1) => { const s = new THREE.Shape(); s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, Hh); s.lineTo(x0, Hh); s.closePath(); s.holes.push(archPath(0, DW, DH, true)); return new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false }); };
  mk([0, 0.01, -D / 2], 0, wallGeo(-W / 2, W / 2, Hh, T));                     // back (full width)
  mk([0, 0.01, D / 2 - T], 0, doorWall(-W / 2, W / 2));                        // front with door
  mk([-W / 2, 0.01, 0], Math.PI / 2, wallGeo(-D / 2 + T, D / 2 - T, Hh, T));   // left
  mk([W / 2 - T, 0.01, 0], Math.PI / 2, doorWall(-D / 2 + T, D / 2 - T));      // right with door
  // door filler pieces fall outwards (front: +z, right: +x)
  const fp = (pos, rotY, hingeZ, sx) => { const holder = group(root, pos, [0, rotY, 0]); const tilt = group(holder, [0, 0, hingeZ]);
    add(tilt, new THREE.ExtrudeGeometry(archPath(0, DW, DH), { depth: T, bevelEnabled: false }), woodM, [0, 0, -hingeZ], 0, 1, { group: 'doorpiece' }); tilt.userData.sx = sx; r.doorPieces.push(tilt); };
  fp([0, 0.01, D / 2 - T], 0, T, 1); fp([W / 2 - T, 0.01, 0], Math.PI / 2, T, 1);
  r.roof = group(root, [0, 0.01 + Hh, 0]);
  add(r.roof, box(W + 0.06, 0.025, D + 0.06), woodD, [0, 0.0125, 0], 0, 1, { group: 'hroof' });
  r.dims = { W, D, Hh, top: 0.01 + Hh + 0.025 };
  return r;
}

// buddelkiste: floor, 4 walls (front/back full length, sides in between), soil fill rises
function buildDigBox() {
  const root = new THREE.Group(), W = 0.7, D = 0.45, Hb = 0.2, T = 0.022;
  const r = { root, walls: [] }, wm = mat('#e6b98f');
  r.floor = add(root, box(W, 0.012, D), mat('#c98f62'), [0, 0.006, 0], 0, 1, { group: 'dbox' });
  const wall = (pos, w, d) => { const p = group(root, pos); add(p, box(w, Hb, d), wm, [0, Hb / 2, 0], 0, 1, { group: 'dbox' }); r.walls.push(p); };
  wall([0, 0.006, -D / 2 + T / 2], W, T); wall([W / 2 - T / 2, 0.006, 0], T, D - 2 * T); wall([0, 0.006, D / 2 - T / 2], W, T); wall([-W / 2 + T / 2, 0.006, 0], T, D - 2 * T);
  const soilTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8a6242'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2200; i++) { g.fillStyle = ['#a57a52', '#6f4e34', '#e3cf9a', '#d8c08a'][i % 4]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(230,210,160,0.55)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 30 + Math.random() * 40, 20 + Math.random() * 30, Math.random() * 3, 0, 7); g.fill(); } });
  r.soil = add(root, box(W - 2 * T - 0.004, 0.02, D - 2 * T - 0.004), mat('#ffffff', { map: soilTex }), [0, 0.02, 0], 0, 1, { group: 'soil', cast: false });
  r.dims = { W, D, Hb, T };
  return r;
}

// wild rabbit burrow cross-section (separate little set far away)
function buildBurrow(O, scene) {
  const S = group(scene, [BURROW.x, 0, BURROW.z]); O.burrow = S;
  const pts = [[-1.25, 0.0], [-1.05, -0.55], [-0.25, -0.95], [0.45, -1.6], [-0.25, -2.25], [0.2, -2.72]], wid = [0.2, 0.19, 0.18, 0.18, 0.2, 0.5];
  const L = [], Rr = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy); dx /= l; dy /= l; const nx = -dy, ny = dx, w = wid[i] / 2;
    L.push([p[0] + nx * w, p[1] + ny * w]); Rr.push([p[0] - nx * w, p[1] - ny * w]); });
  // the chamber: round the last points
  const s = new THREE.Shape(); const X0 = -1.9, X1 = 1.7, Y0 = -3.15;
  const l0 = L[0][0] < Rr[0][0] ? L : Rr, r0 = l0 === L ? Rr : L;
  s.moveTo(X0, 0); s.lineTo(l0[0][0], 0);
  for (let i = 1; i < l0.length; i++) s.lineTo(...l0[i]);
  const c = pts[pts.length - 1]; s.absellipse(c[0], c[1] - 0.02, 0.32, 0.17, Math.atan2(l0[l0.length - 1][1] - c[1], l0[l0.length - 1][0] - c[0]), Math.atan2(r0[r0.length - 1][1] - c[1], r0[r0.length - 1][0] - c[0]) + (l0 === L ? 2 * Math.PI : -2 * Math.PI) * 0, false);
  for (let i = r0.length - 1; i >= 1; i--) s.lineTo(...r0[i]);
  s.lineTo(r0[0][0], 0); s.lineTo(X1, 0); s.lineTo(X1, Y0); s.lineTo(X0, Y0); s.closePath();
  const soilTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b07f55'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = ['#c49268', '#9a6c46', '#d6b089'][i % 3]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 3, 0, 7); g.fill(); } for (let i = 0; i < 20; i++) { g.fillStyle = '#a3a39a'; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 8, 5, Math.random() * 3, 0, 7); g.fill(); } }, [1, 1]);
  const fg = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false });
  const uv = fg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.4, uv.getY(i) * 0.4);
  add(S, fg, mat('#ffffff', { map: soilTex }), [0, 0, -0.15], 0, 1, { group: 'bSoil' });
  add(S, box(X1 - X0, -Y0, 0.05), mat('#6b4a33'), [(X0 + X1) / 2, Y0 / 2, -0.2], 0, 1, { group: 'bBack' });
  // grass on top (gap at the entrance)
  const gx0 = Math.min(l0[0][0], r0[0][0]) - 0.005, gx1 = Math.max(l0[0][0], r0[0][0]) + 0.005;
  const grass = mat('#93c874');
  add(S, box(gx0 - X0, 0.08, 1.6), grass, [(X0 + gx0) / 2, 0.04, -0.95], 0, 1, { group: 'bGrass' });
  add(S, box(X1 - gx1, 0.08, 1.6), grass, [(gx1 + X1) / 2, 0.04, -0.95], 0, 1, { group: 'bGrass' });
  add(S, box(gx1 - gx0, 0.08, 1.3), grass, [(gx0 + gx1) / 2, 0.04, -1.1], 0, 1, { group: 'bGrass' });
  add(S, box(X1 - X0, 0.04, 1.6), mat('#7a5a3c'), [(X0 + X1) / 2, -0.02, -0.95], 0, 1, { group: 'bGrass2' });
  // bushes, a tree and flowers behind, so the set is not empty
  [[-1.5, -1.2, 0.35, '#5f9f5a'], [-0.6, -1.4, 0.28, '#6fae62'], [1.2, -1.3, 0.4, '#5f9f5a']].forEach(([x, z, r, c], i) => add(S, new THREE.SphereGeometry(r, 18, 12), mat(c), [x, 0.08 + r * 0.7, z], 0, [1.2, 0.9, 1], { group: 'bBush' + i }));
  add(S, new THREE.CylinderGeometry(0.08, 0.1, 1.4, 10), mat('#7a5a3c'), [0.4, 0.78, -1.5], 0, 1, { group: 'bTrunk' });
  add(S, new THREE.SphereGeometry(0.75, 20, 14), mat('#79b866'), [0.4, 1.9, -1.5], 0, [1, 0.9, 1], { group: 'bCrown' });
  for (let i = 0; i < 14; i++) { const x = X0 + 0.2 + i * 0.25; if (x > gx0 - 0.1 && x < gx1 + 0.1) continue; add(S, new THREE.SphereGeometry(0.03, 8, 6), mat(['#f2c14e', '#e98aa5', '#ffffff'][i % 3]), [x, 0.12, -0.3 - (i % 3) * 0.2], 0, 1, { group: 'bFlower' }); }
  O.wild = buildRabbit('wild'); O.wild.position.set(c[0] - 0.05, c[1] - 0.17, 0.0); O.wild.rotation.y = Math.PI / 2 + 0.5; S.add(O.wild);
  O.burrowDepth = c[1] - 0.19;
}

// ---------- rabbit ----------
function rabbitTex(kind) {
  return canvasTex(512, 256, (g, w, h) => {
    const base = { grey: '#c9b8a6', white: '#f7f4ee', wild: '#a88a6c' }[kind];
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (kind === 'white') { g.fillStyle = '#c99a6a'; [[110, 80, 80, 60], [330, 150, 95, 70], [450, 70, 50, 45]].forEach(([x, y, rx, ry]) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, 7); g.fill(); }); }
    else { g.fillStyle = kind === 'wild' ? '#8f7255' : '#b3a08d'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h * 0.6, 30, 16, 0, 0, 7); g.fill(); } }
    for (let i = 0; i < 1800; i++) { const x = Math.random() * w, y = Math.random() * h; g.strokeStyle = 'rgba(70,50,35,0.10)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 7); g.stroke(); }
  });
}
export function buildRabbit(kind) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const Gp = { group: 'k_' + kind };
  const fur = new THREE.MeshLambertMaterial({ map: rabbitTex(kind) });
  const headC = { grey: '#c4b29f', white: '#f7f4ee', wild: '#a3856a' }[kind];
  const headM = mat(headC), light = mat(kind === 'wild' ? '#e7dccd' : '#fbf8f2');
  root.userData.torso = add(body, new THREE.SphereGeometry(1, 32, 24), fur, [0, 0.09, -0.025], 0, [0.085, 0.078, 0.14], Gp);
  for (const sx of [-1, 1]) add(body, new THREE.SphereGeometry(1, 20, 14), fur, [sx * 0.05, 0.068, -0.075], 0, [0.042, 0.06, 0.075], Gp);       // haunches
  add(body, new THREE.SphereGeometry(1, 16, 12), light, [0, 0.075, 0.07], 0, [0.05, 0.05, 0.04], Gp);                                          // chest
  add(body, new THREE.SphereGeometry(0.03, 14, 10), mat('#ffffff'), [0, 0.105, -0.165], 0, 1, Gp);                                             // tail
  const head = group(body, [0, 0.135, 0.085]); root.userData.head = head;
  add(head, new THREE.SphereGeometry(1, 28, 20), headM, [0, 0.0, 0.03], 0, [0.05, 0.05, 0.06], Gp);
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(1, 14, 10), headM, [sx * 0.026, -0.016, 0.058], 0, [0.026, 0.024, 0.028], Gp);  // cheeks
  if (kind === 'white') add(head, new THREE.SphereGeometry(1, 14, 10), mat('#c99a6a'), [0, 0.022, 0.05], 0, [0.034, 0.02, 0.03], Gp);
  root.userData.nose = add(head, new THREE.SphereGeometry(0.0085, 12, 8), mat('#e8a0a8'), [0, -0.006, 0.088], 0, [1.2, 0.8, 0.8], Gp);
  const eyeM = mat('#1f1c22'), hiM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const sx of [-1, 1]) { add(head, new THREE.SphereGeometry(0.0105, 14, 10), eyeM, [sx * 0.04, 0.012, 0.056], 0, 1, Gp); add(head, new THREE.SphereGeometry(0.0034, 8, 6), hiM, [sx * 0.046, 0.018, 0.062], 0, 1, { ...Gp, cast: false }); }
  root.userData.teeth = add(head, box(0.012, 0.012, 0.004), mat('#fff6d8'), [0, -0.03, 0.08], 0, 1, Gp);
  // ears (pivot at the top of the head)
  root.userData.ears = [];
  const earM = headM, innerM = mat('#f0c4c4');
  for (const sx of [-1, 1]) {
    const e = group(head, [sx * 0.02, 0.04, 0.012], [-0.15, 0, sx * 0.12]);
    add(e, new THREE.SphereGeometry(1, 16, 12), earM, [0, 0.07, 0], 0, [0.022, 0.075, 0.011], Gp);
    add(e, new THREE.SphereGeometry(1, 14, 10), innerM, [0, 0.07, 0.007], 0, [0.014, 0.06, 0.006], Gp);
    e.userData.sx = sx; root.userData.ears.push(e);
  }
  root.userData.front = []; root.userData.hind = [];
  const footM = mat(kind === 'wild' ? '#d9c8b4' : '#f3ece2');
  for (const sx of [-1, 1]) root.userData.front.push(add(body, new THREE.SphereGeometry(1, 10, 8), footM, [sx * 0.03, 0.012, 0.085], 0, [0.015, 0.012, 0.022], Gp));
  for (const sx of [-1, 1]) root.userData.hind.push(add(body, new THREE.SphereGeometry(1, 12, 8), footM, [sx * 0.055, 0.012, -0.06], 0, [0.02, 0.013, 0.058], Gp));
  return root;
}
// pose: hop (0..1 phase of a hop), flat (lying stretched), splay (sliding on laminate), sniff, chew, earsBack, look, dig, pant, upright (watching)
export function poseRabbit(o, s) {
  const b = o.children[0], hd = o.userData.head, t = s.tm || 0;
  const hop = s.hop ?? -1, flat = s.flat || 0, splay = s.splay || 0, up = s.upright || 0, dig = s.dig || 0;
  let py = 0, pitch = 0, stretch = 1;
  if (hop >= 0 && hop <= 1) { py = Math.sin(Math.PI * hop) * (s.hopH ?? 0.09); pitch = Math.cos(Math.PI * hop) * -0.35; stretch = 1 + 0.25 * Math.sin(Math.PI * hop); }
  const pant = s.pant ? Math.sin(t * 18) * 0.03 : 0;
  b.position.y = py - 0.03 * flat - 0.02 * splay;
  b.rotation.x = pitch - 0.22 * up + 0.18 * dig * (0.6 + 0.4 * Math.sin(t * 16));
  b.rotation.z = splay ? Math.sin(t * 9) * 0.12 * splay : 0;
  b.scale.set(1 + 0.12 * flat + 0.15 * splay, (1 - 0.32 * flat) * (1 + pant), stretch * (1 + 0.35 * flat));
  const fr = o.userData.front, hi = o.userData.hind;
  fr.forEach((f, i) => { const sx = i ? 1 : -1; f.position.set(sx * (0.03 + 0.03 * splay), 0.012 + (dig ? Math.max(0, Math.sin(t * 22 + i * Math.PI)) * 0.025 : 0), 0.085 + 0.05 * flat + (hop >= 0 && hop <= 1 ? Math.sin(Math.PI * hop) * 0.03 : 0)); });
  hi.forEach((f, i) => { const sx = i ? 1 : -1; f.position.set(sx * (0.055 + 0.05 * splay), 0.012, -0.06 - 0.06 * flat - (hop >= 0 && hop <= 1 ? Math.sin(Math.PI * hop) * 0.05 : 0)); });
  const sniff = s.sniff ? Math.sin(t * 15) * 0.035 : 0, chew = s.chew ? Math.sin(t * 20) * 0.05 : 0;
  hd.rotation.set(0.12 * flat + sniff + chew - 0.15 * up + 0.35 * dig + (s.groom ? 0.3 + Math.sin(t * 7) * 0.08 : 0), s.look || 0, 0);
  o.userData.nose.scale.set(1.2, 0.8 + (s.sniff || s.chew ? Math.abs(Math.sin(t * 25)) * 0.35 : 0), 0.8);
  const back = Math.max(s.earsBack || 0, flat * 0.7);
  o.userData.ears.forEach(e => { e.rotation.x = -0.15 - 1.15 * back + (s.sniff ? Math.sin(t * 5 + e.userData.sx) * 0.06 : 0); e.rotation.z = e.userData.sx * (0.12 + 0.1 * back); });
  o.userData.teeth.visible = (s.teeth || 0) > 0; o.userData.teeth.scale.y = Math.max(0.01, s.teeth || 0); o.userData.teeth.position.y = -0.03 - 0.006 * ((s.teeth || 0) - 1);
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
