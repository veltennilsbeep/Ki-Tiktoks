// Tier-Doku #4 – Kampffisch: Wohnzimmer (Puppenhaus-Schnitt) + Garten/Straße + Kommode mit 60-cm-Aquarium
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);


// ---- layout constants (metres) ----
export const WIN = { x0: -1.4, x1: 0.8, y0: 0.9, y1: 2.3, z: -3.0 };
const WALL_H = 2.6, WT = 0.15, LOW = 0.55;
export const LAMP = { x: -0.62, z: -2.66 };
export const SUN_DAY = [2.6, 5.2, 3.4], SUN_TARGET = [-1.7, 0, -1.4];
export const KOMMODE = { x: -2.3, z: -2.745, w: 1.1, d: 0.45, h: 0.795, top: 0.795 };
export const TANK = { x: -2.3, z: -2.77, y0: 0.795, W: 0.6, D: 0.3, H: 0.33, GRAV: 0.045, WATER: 0.3 };
export const CAL = { x: -2.98, y: 1.38 };
export const FILTER = { x: TANK.x - 0.25, z: TANK.z - 0.095 };
export const HEATER = { x: TANK.x + 0.215, z: TANK.z - 0.095 };
export const PLANTS = [
  { x: TANK.x - 0.15, z: TANK.z - 0.07, h: 0.1, leaves: [[0.3, 0.3, 1.15, 0.15, 0.036], [0.45, 2.3, 1.05, 0.16, 0.036], [0.2, 4.2, 1.0, 0.13, 0.034], [0.55, -1.2, 1.25, 0.17, 0.038], [0.15, 1.2, 0.9, 0.12, 0.032], [0.35, 3.3, 1.2, 0.15, 0.034]] },
  { x: TANK.x + 0.13, z: TANK.z - 0.07, h: 0.1, leaves: [[0.35, 0.4, 1.15, 0.15, 0.036], [0.25, 2.8, 1.0, 0.14, 0.035], [0.15, 1.6, 0.95, 0.12, 0.032], [0.5, 3.6, 1.2, 0.16, 0.036], [0.3, 5.0, 1.1, 0.14, 0.034]] },
];
export const REST_LEAF = { x: TANK.x + 0.02, z: TANK.z - 0.06, y: TANK.y0 + 0.255, yaw: 2.64 };
export const REST = { x: TANK.x - 0.011, y: TANK.y0 + 0.2745, z: TANK.z - 0.003 };
export const FOOD = { x: -1.9, z: -2.62 };
export const BUCKET = { x: -1.42, z: -2.5 };
export const BOWL = { x: -2.735, z: -2.66, r: 0.072 };
export const SNAILS = [
  { x: TANK.x + 0.07, y: TANK.y0 + 0.15, z: TANK.z + 0.143, rot: [-Math.PI / 2, 0, 0.3] },
  { x: TANK.x - 0.13, y: TANK.y0 + TANK.GRAV, z: TANK.z + 0.085, rot: [0, 2.2, 0] },
  { x: TANK.x + 0.21, y: TANK.y0 + TANK.GRAV, z: TANK.z + 0.06, rot: [0, -0.8, 0] },
];
export const BETTA_S = 0.8;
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
  const statics = new THREE.Group(); scene.add(statics); O.scene = scene;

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


  buildAquarium(O, statics);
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

// ================= Tier-Doku #4 – Kampffisch: Kommode, Aquarium, Fische, Requisiten =================
// (appended into fisch.js; uses THREE, mat, add, group, box, canvasTex, rng, addS, st from the header)

const GLASS_T = 0.006;
function glassMat(op = 0.13, col = '#dff3fa') { return new THREE.MeshLambertMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }); }
const NP = { cast: false, receive: false, noPass: true };
// geometry with its origin at the bottom centre (for "grow up" animations)
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };

function buildKommode(O, statics) {
  const K = KOMMODE, wood = mat('#f1d9b5'), front = mat('#f7e6c9'), dark = mat('#b98a56');
  const cx = K.x, cz = K.z;
  addS(statics, box(K.w, K.h - 0.07, K.d), wood, [cx, 0.04 + (K.h - 0.07) / 2, cz], 0, 1, 'kom');
  addS(statics, box(K.w + 0.02, 0.03, K.d + 0.02), mat('#e4c497'), [cx, K.top - 0.015, cz], 0, 1, 'komTop');
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) addS(statics, box(0.04, 0.045, 0.04), dark, [cx + dx * (K.w / 2 - 0.05), 0.0225, cz + dz * (K.d / 2 - 0.05)], 0, 1, 'komLeg');
  // three drawers (fronts stick out 8 mm), knobs
  for (let i = 0; i < 3; i++) {
    const y = 0.13 + i * 0.215;
    addS(statics, box(K.w - 0.06, 0.19, 0.008), front, [cx, y + 0.02, cz + K.d / 2 + 0.004], 0, 1, 'komDr' + i);
    for (const dx of [-0.25, 0.25]) addS(statics, new THREE.SphereGeometry(0.014, 12, 8), dark, [cx + dx, y + 0.02, cz + K.d / 2 + 0.014], 0, 1, 'komKnob');
  }
}

// ---------- the 60 cm aquarium, built from separate parts so it can assemble itself ----------
function buildTank(O) {
  const T = TANK, root = group(O.aq, [T.x, T.y0, T.z]);
  O.tank = { root };
  const rim = mat('#3a3f4a');
  // base frame (black plastic, 12 mm), panes grow from it, top rim sits 4 mm above the glass
  O.tank.base = add(root, boxB(T.W + 0.012, 0.012, T.D + 0.012), rim, [0, 0, 0], 0, 1, { group: 'tankRim' });
  const gm = glassMat(0.08), gh = T.H - 0.012;
  O.tank.panes = [
    add(root, boxB(T.W, gh, GLASS_T), gm, [0, 0.0125, T.D / 2 - GLASS_T / 2], 0, 1, NP),   // front
    add(root, boxB(GLASS_T, gh, T.D - 2 * GLASS_T), gm, [T.W / 2 - GLASS_T / 2, 0.0125, 0], 0, 1, NP),  // right
    add(root, boxB(T.W, gh, GLASS_T), gm, [0, 0.0125, -T.D / 2 + GLASS_T / 2], 0, 1, NP),  // back
    add(root, boxB(GLASS_T, gh, T.D - 2 * GLASS_T), gm, [-T.W / 2 + GLASS_T / 2, 0.0125, 0], 0, 1, NP), // left
  ];
  // dark silicone corner seams (give the glass box its outline)
  O.tank.seams = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([sx, sz]) => add(root, boxB(0.007, gh, 0.007), rim, [sx * (T.W / 2 - 0.0035), 0.012, sz * (T.D / 2 - 0.0035)], 0, 1, { group: 'tankRim' }));
  // top rim: frame of four bars, 4 mm higher than the panes
  const top = group(root, [0, T.H + 0.004, 0]); O.tank.top = top;
  add(top, box(T.W + 0.012, 0.012, 0.012), rim, [0, -0.006, T.D / 2], 0, 1, { group: 'tankRim' });
  add(top, box(T.W + 0.012, 0.012, 0.012), rim, [0, -0.006, -T.D / 2], 0, 1, { group: 'tankRim' });
  add(top, box(0.012, 0.012, T.D - 0.012), rim, [T.W / 2, -0.006, 0], 0, 1, { group: 'tankRim' });
  add(top, box(0.012, 0.012, T.D - 0.012), rim, [-T.W / 2, -0.006, 0], 0, 1, { group: 'tankRim' });
  // gravel (3 mm away from the glass: no coplanar faces)
  const gravTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#d9c7a6'; g.fillRect(0, 0, w, h); const R = rng(5); const cols = ['#c2ab86', '#efe2c8', '#b89c74', '#e7d3b0', '#a88f6c', '#f4ead6'];
    for (let i = 0; i < 1600; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 4, 2 + R() * 3, R() * 3, 0, 7); g.fill(); }
  }, [3, 1.5]);
  O.tank.gravel = add(root, boxB(T.W - 2 * GLASS_T - 0.006, T.GRAV - 0.012, T.D - 2 * GLASS_T - 0.006), mat('#ffffff', { map: gravTex }), [0, 0.0125, 0], 0, 1, { group: 'gravel', cast: false });
  // water: transparent, no outline pass
  O.waterMat = new THREE.MeshLambertMaterial({ color: '#86cde9', transparent: true, opacity: 0.38, depthWrite: false, side: THREE.BackSide });
  const ww = T.W - 2 * GLASS_T - 0.004, wd = T.D - 2 * GLASS_T - 0.004;
  O.tank.water = add(root, boxB(ww, T.WATER - T.GRAV + 0.006, wd), O.waterMat, [0, T.GRAV - 0.006, 0], 0, 1, NP);   // bottom hidden inside the gravel: no coplanar faces
  O.surfMat = new THREE.MeshLambertMaterial({ color: '#c9ecfa', transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  O.tank.surf = add(root, new THREE.PlaneGeometry(ww - 0.002, wd - 0.002), O.surfMat, [0, T.WATER, 0], [-Math.PI / 2, 0, 0], 1, NP);
  // dirt specks on the bottom (food leftovers)
  O.leftovers = [];
  const R = rng(17);
  for (let i = 0; i < 14; i++) O.leftovers.push(add(root, new THREE.SphereGeometry(0.0045, 8, 6), mat('#8a5a32'), [(R() - 0.5) * 0.4, T.GRAV + 0.004, (R() - 0.5) * 0.16], 0, [1, 0.7, 1], { group: 'food' }));
}

function buildMiniTank(O) {
  const T = TANK, s = 0.2, root = group(O.aq, [T.x, T.y0, T.z + 0.02]); O.mini = { root };
  const rim = mat('#3a3f4a');
  add(root, boxB(s + 0.01, 0.01, s + 0.01), rim, [0, 0, 0], 0, 1, { group: 'mini' });
  add(root, boxB(s, s, s), glassMat(0.14), [0, 0.01, 0], 0, 1, NP);
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b]) => add(root, boxB(0.006, s, 0.006), rim, [a * (s / 2 - 0.003), 0.01, b * (s / 2 - 0.003)], 0, 1, { group: 'mini' }));
  add(root, boxB(s - 0.01, 0.025, s - 0.01), mat('#d9c7a6'), [0, 0.012, 0], 0, 1, { group: 'miniG', cast: false });
  O.miniWaterMat = new THREE.MeshLambertMaterial({ color: '#9fd8ee', transparent: true, opacity: 0.3, depthWrite: false });
  add(root, boxB(s - 0.008, s - 0.042, s - 0.008), O.miniWaterMat, [0, 0.03, 0], 0, 1, NP);
  // little thermometer stick with a bar that jumps up and down
  const th = group(root, [s / 2 - 0.03, 0.05, s / 2 - 0.02]);
  add(th, boxB(0.016, 0.13, 0.006), mat('#ffffff'), [0, 0, 0], 0, 1, { group: 'miniTh' });
  O.miniBar = add(th, boxB(0.006, 0.1, 0.004), mat('#e0443a'), [0, 0.012, 0.004], 0, 1, { group: 'miniTh' });
}

function buildCalendar(O) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 340;
  O.calCanvas = c; O.calTex = new THREE.CanvasTexture(c); O.calTex.colorSpace = THREE.SRGBColorSpace;
  O.calWeek = -1;
  O.drawCal = (n) => {
    if (n === O.calWeek) return; O.calWeek = n; const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#e0574b'; g.fillRect(0, 0, 256, 92);
    g.fillStyle = '#ffffff'; g.font = '800 46px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WOCHE', 128, 50);
    g.fillStyle = '#2b2a30'; g.font = '800 170px Poppins, sans-serif'; g.fillText(String(n), 128, 222);
    O.calTex.needsUpdate = true;
  };
  O.drawCal(1);
  const g = group(O.aq, [CAL.x, CAL.y, -2.99]);
  add(g, box(0.24, 0.32, 0.008), [mat('#ffffff'), mat('#ffffff'), mat('#ffffff'), mat('#ffffff'), new THREE.MeshLambertMaterial({ map: O.calTex }), mat('#ffffff')], [0, 0, 0.004], 0, 1, { group: 'cal' });
  add(g, new THREE.CylinderGeometry(0.006, 0.006, 0.012, 8), mat('#2b2a30'), [0, 0.17, 0.008], [Math.PI / 2, 0, 0], 1, { group: 'calPin' });
  O.calPage = add(g, boxB(0.24, 0.23, 0.004), mat('#ffffff'), [0, -0.16, 0.011], 0, 1, { group: 'calPage' });  // flipping page
}

function buildFilter(O) {
  const T = TANK, f = group(O.tank.root, [FILTER.x - T.x, T.GRAV, FILTER.z - T.z]); O.filter = f;
  const sponge = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#4a505c'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f343d'; for (let y = 10; y < h - 10; y += 16) g.fillRect(10, y, w - 20, 6); });
  add(f, boxB(0.05, 0.215, 0.045), mat('#ffffff', { map: sponge }), [0, 0, 0], 0, 1, { group: 'filter' });
  add(f, boxB(0.056, 0.03, 0.05), mat('#3a3f4a'), [0, 0.215, 0], 0, 1, { group: 'filter' });
  add(f, new THREE.CylinderGeometry(0.007, 0.007, 0.03, 10), mat('#3a3f4a'), [0.03, 0.225, 0.012], [0, 0, Math.PI / 2], 1, { group: 'filter' }); // outlet
  O.knob = add(f, new THREE.CylinderGeometry(0.012, 0.012, 0.012, 16), mat('#4f8fd6'), [0, 0.251, 0], 0, 1, { group: 'knob' });
  add(O.knob, box(0.022, 0.004, 0.004), mat('#ffffff'), [0, 0.007, 0], 0, 1, { group: 'knob' });
  // cable over the back rim
  O.filterRoot = f;
  // bubbles from the outlet
  O.bubbles = [];
  const bm = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, depthWrite: false });
  for (let i = 0; i < 14; i++) { const b = add(O.tank.root, new THREE.SphereGeometry(0.003 + (i % 3) * 0.0012, 8, 6), bm, [0, 0, 0], 0, 1, NP); b.userData.seed = [i / 14, (i * 0.37) % 1]; O.bubbles.push(b); }
}

function buildHeater(O) {
  const T = TANK, h = group(O.tank.root, [HEATER.x - T.x, 0, HEATER.z - T.z]); O.heater = h;
  const coil = canvasTex(64, 256, (g, w, hh) => { g.fillStyle = '#a9c6d2'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#e0573a'; g.lineWidth = 7; for (let y = 40; y < hh - 20; y += 12) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y + 6); g.stroke(); } });
  h.userData.inner = group(h, [0, 0, 0]);
  const I = h.userData.inner;
  add(I, new THREE.CylinderGeometry(0.013, 0.013, 0.2, 16), mat('#ffffff', { map: coil }), [0, T.GRAV + 0.03 + 0.1, 0], 0, 1, { group: 'heater' });
  add(I, new THREE.SphereGeometry(0.013, 16, 8), mat('#a9c6d2'), [0, T.GRAV + 0.03, 0], 0, 1, { group: 'heater' });
  add(I, new THREE.CylinderGeometry(0.014, 0.012, 0.035, 16), mat('#2b2a30'), [0, T.GRAV + 0.23 + 0.0175, 0], 0, 1, { group: 'heater' });
  add(I, new THREE.CylinderGeometry(0.009, 0.009, 0.006, 16), mat('#f08a3c'), [0, T.GRAV + 0.268, 0], 0, 1, { group: 'heaterDial' });
  O.heatLed = add(I, new THREE.SphereGeometry(0.003, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff5a3c' }), [0, T.GRAV + 0.255, 0.0135], 0, 1, { group: 'heater', cast: false });
  for (const y of [0.08, 0.17]) add(I, new THREE.SphereGeometry(0.008, 10, 6), mat('#eef6f8'), [0, T.GRAV + y, -0.012], 0, [1, 1, 0.5], { group: 'cup' });
  // small thermometer stuck to the front glass (inside), red bar rises when it gets warm
  const th = group(O.tank.root, [-T.W / 2 + 0.06, T.GRAV + 0.05, T.D / 2 - GLASS_T - 0.005]); O.thermo = th;
  add(th, boxB(0.018, 0.14, 0.004), mat('#ffffff'), [0, 0, 0], 0, 1, { group: 'thermo' });
  O.thermoBar = add(th, boxB(0.006, 0.11, 0.003), mat('#e0443a'), [0, 0.014, 0.003], 0, 1, { group: 'thermo' });
  for (let i = 0; i < 5; i++) add(th, box(0.006, 0.0015, 0.002), mat('#2b2a30'), [0.0055, 0.03 + i * 0.022, 0.003], 0, 1, { group: 'thermo', cast: false });
}

function buildLid(O) {
  const T = TANK, L = group(O.tank.root, [0, T.H + 0.01, 0]); O.lid = L;
  add(L, boxB(T.W + 0.02, 0.045, T.D + 0.02), mat('#eef0f3'), [0, 0, 0], 0, 1, { group: 'lid' });
  add(L, box(T.W * 0.55, 0.006, 0.006), mat('#c9ced6'), [0, 0.046, T.D / 2 + 0.008], 0, 1, { group: 'lid' });  // flap seam
  O.lampMat = new THREE.MeshBasicMaterial({ color: '#fff6c8' });
  O.lampStrip = add(L, box(T.W * 0.8, 0.004, 0.05), O.lampMat, [0, -0.002, 0], 0, 1, { group: 'lamp', cast: false });
  O.tankLight = new THREE.PointLight('#fff4d6', 0, 0.7, 1); O.tankLight.position.set(0, T.H - 0.01, 0); O.tank.root.add(O.tankLight);
}

function leafGeo(len, wid) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(wid, len * 0.35, 0, len); s.quadraticCurveTo(-wid, len * 0.35, 0, 0);
  return new THREE.ShapeGeometry(s, 10);
}
function buildPlants(O) {
  const T = TANK; O.plants = [];
  const leafTex = canvasTex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#4f9a4a'); gr.addColorStop(1, '#79c26a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(40,90,40,0.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke(); for (let y = 30; y < h; y += 34) { g.beginPath(); g.moveTo(w / 2, y + 20); g.lineTo(w * 0.15, y); g.moveTo(w / 2, y + 20); g.lineTo(w * 0.85, y); g.stroke(); } });
  const lm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: leafTex, side: THREE.DoubleSide }), stemM = mat('#5c9e4f');
  // [x, z, height, leaves: [heightFrac, yaw, tilt, len, wid]]
  PLANTS.forEach((P, pi) => {
    const p = group(O.tank.root, [P.x - T.x, T.GRAV - 0.01, P.z - T.z]); p.userData.k = 0;
    const H = P.h; const leaves = [];
    for (const [hf, yaw, tilt, len, wid] of P.leaves) {
      const stemLen = H * hf;
      add(p, new THREE.CylinderGeometry(0.0022, 0.003, stemLen, 6), stemM, [Math.sin(yaw) * 0.004, stemLen / 2, Math.cos(yaw) * 0.004], [0, 0, 0], 1, { group: 'plant' + pi, cast: false });
      const lp = group(p, [0, stemLen, 0], [0, yaw, 0]);
      const leaf = add(lp, leafGeo(len, wid), lm, [0, 0, 0], [-(Math.PI / 2 - tilt), 0, 0], 1, { group: 'plant' + pi, cast: false });
      leaves.push(lp);
    }
    p.userData.leaves = leaves; O.plants.push(p);
  });
  // the resting leaf (big, almost flat, just under the surface)
  const R = REST_LEAF, rp = group(O.tank.root, [R.x - T.x, T.GRAV - 0.01, R.z - T.z]); O.restPlant = rp;
  const sl = R.y - T.y0 - T.GRAV + 0.01;
  add(rp, new THREE.CylinderGeometry(0.0025, 0.0032, sl, 6), stemM, [0, sl / 2, 0], 0, 1, { group: 'restLeaf', cast: false });
  const lp = group(rp, [0, sl, 0], [0, R.yaw, 0]);
  add(lp, leafGeo(0.13, 0.07), lm, [0, 0, 0], [-(Math.PI / 2 - 0.12), 0, 0], 1, { group: 'restLeaf', cast: false });
  O.plants.push(rp);
}

function buildFoodCan(O) {
  const c = group(O.aq, [FOOD.x, KOMMODE.top, FOOD.z]); O.food = c;
  const lab = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f2c14e'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0574b'; g.fillRect(0, 0, w, 24); g.fillRect(0, h - 24, w, 24);
    g.fillStyle = '#3c64d0'; g.beginPath(); g.ellipse(110, 64, 34, 16, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(140, 64); g.lineTo(175, 40); g.lineTo(175, 88); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(92, 60, 5, 0, 7); g.fill(); });
  add(c, new THREE.CylinderGeometry(0.032, 0.032, 0.085, 24), [new THREE.MeshLambertMaterial({ map: lab }), mat('#f2c14e'), mat('#f2c14e')], [0, 0.0425, 0], 0, 1, { group: 'food' });
  add(c, new THREE.CylinderGeometry(0.034, 0.034, 0.016, 24), mat('#e0574b'), [0, 0.093, 0], 0, 1, { group: 'food' });
  // pellets that fall into the water
  O.pellets = [];
  for (let i = 0; i < 8; i++) { const p = add(O.tank.root, new THREE.SphereGeometry(0.0042, 8, 6), mat('#a8683a'), [0, 0, 0], 0, 1, { group: 'pellet' + i, cast: false }); p.userData.seed = i; O.pellets.push(p); }
}

function buildBucket(O) {
  const b = group(O.aq, [BUCKET.x, 0, BUCKET.z]); O.bucket = b;
  const prof = [[0.0, 0.0], [0.115, 0.0], [0.135, 0.27], [0.142, 0.28], [0.142, 0.29]].map(([x, y]) => new THREE.Vector2(x, y));
  add(b, new THREE.LatheGeometry(prof, 28), mat('#5fa3d6', { side: THREE.DoubleSide }), [0, 0.002, 0], 0, 1, { group: 'bucket' });
  add(b, new THREE.CylinderGeometry(0.128, 0.122, 0.006, 28), new THREE.MeshLambertMaterial({ color: '#a9dcf0' }), [0, 0.22, 0], 0, 1, { group: 'bucketW', cast: false });
  const hd = new THREE.TorusGeometry(0.14, 0.006, 6, 24, Math.PI); add(b, hd, mat('#3a3f4a'), [0, 0.29, 0], [0, 0, 0], 1, { group: 'bucketH' });
  // thermometer in the bucket
  add(b, boxB(0.018, 0.16, 0.006), mat('#ffffff'), [0.06, 0.16, 0.03], [0, 0, -0.15], 1, { group: 'bthermo' });
  add(b, boxB(0.006, 0.1, 0.004), mat('#e0443a'), [0.062, 0.175, 0.034], [0, 0, -0.15], 1, { group: 'bthermo' });
}

function snailTex() { return canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#e8b95a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a2c'; g.lineWidth = 7; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 24 + 6); g.lineTo(w, i * 24 + 18); g.stroke(); } }); }
function buildSnail(st) {
  const s = new THREE.Group(); const sh = new THREE.MeshLambertMaterial({ map: st });
  add(s, new THREE.SphereGeometry(0.011, 16, 12), sh, [0, 0.012, -0.003], [0.4, 0, 0], [0.8, 1, 1], { group: 'snail' });
  add(s, new THREE.SphereGeometry(0.0055, 12, 8), mat('#f4dcae'), [0, 0.012, 0.0005], 0, [1, 1, 0.3], { group: 'snail' }); // spiral eye on the shell side
  add(s, new THREE.CapsuleGeometry(0.0045, 0.022, 4, 8), mat('#f2d9a0'), [0, 0.0045, 0.002], [Math.PI / 2, 0, 0], 1, { group: 'snail' });
  for (const sx of [-1, 1]) add(s, new THREE.CylinderGeometry(0.0012, 0.0012, 0.009, 5), mat('#f2d9a0'), [sx * 0.0025, 0.009, 0.016], [0.6, 0, sx * 0.3], 1, { group: 'snail' });
  return s;
}
function buildSnails(O) {
  const T = TANK, st = snailTex(); O.snails = [];
  SNAILS.forEach(S => { const s = buildSnail(st); O.tank.root.add(s); s.position.set(S.x - T.x, S.y - T.y0, S.z - T.z); s.rotation.set(...S.rot); s.scale.setScalar(1.4); O.snails.push(s); });
}

function buildBowl(O) {
  const B = BOWL, g = group(O.aq, [B.x, KOMMODE.top, B.z]); O.bowl = g;
  const prof = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + 0.25 + i / 20 * (Math.PI * 0.82); prof.push(new THREE.Vector2(Math.cos(a) * B.r, B.r + Math.sin(a) * B.r)); }
  add(g, new THREE.LatheGeometry(prof, 32), glassMat(0.22, '#d8f0f8'), [0, 0, 0], 0, 1, NP);
  const topY = B.r + Math.sin(-Math.PI / 2 + 0.25 + Math.PI * 0.82) * B.r, topR = Math.cos(-Math.PI / 2 + 0.25 + Math.PI * 0.82) * B.r;
  add(g, new THREE.TorusGeometry(topR, 0.0035, 8, 32), mat('#cfe6ee'), [0, topY, 0], [Math.PI / 2, 0, 0], 1, { group: 'bowl' });
  const footR = Math.cos(-Math.PI / 2 + 0.25) * B.r; add(g, new THREE.TorusGeometry(footR, 0.003, 8, 32), mat('#cfe6ee'), [0, 0.006, 0], [Math.PI / 2, 0, 0], 1, { group: 'bowl' });
  add(g, new THREE.CylinderGeometry(0.045, 0.03, 0.02, 24), mat('#e9a3c3'), [0, 0.016, 0], 0, 1, { group: 'bowlGravel', cast: false });   // pink gravel
  add(g, new THREE.SphereGeometry(B.r * 0.93, 24, 16, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.5), new THREE.MeshLambertMaterial({ color: '#9fd8ee', transparent: true, opacity: 0.3, depthWrite: false }), [0, B.r, 0], 0, 1, NP);
  const pm = mat('#3fd16a', { side: THREE.DoubleSide });
  [[0, 0.3, 0.07], [2.1, 0.5, 0.06], [4.2, 0.4, 0.065]].forEach(([yaw, tilt, len]) => { const lp = group(g, [0, 0.026, 0], [0, yaw, 0]); add(lp, leafGeo(len, 0.022), pm, [0, 0, 0], [-tilt, 0, 0], 1, { group: 'plastic', cast: false }); });
}

function buildBag(O) {
  // transport bag: clear lower part (no outline pass) + opaque knot on top
  const g = new THREE.Group(); O.aq.add(g);
  add(g, new THREE.SphereGeometry(0.06, 20, 14), glassMat(0.16, '#e6f6fb'), [0, 0, 0], 0, [1, 0.85, 1], NP);
  add(g, new THREE.SphereGeometry(0.056, 20, 14, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), new THREE.MeshLambertMaterial({ color: '#b5e2f2', transparent: true, opacity: 0.3, depthWrite: false }), [0, 0, 0], 0, [1, 0.85, 1], NP);
  add(g, new THREE.ConeGeometry(0.018, 0.035, 14, 1, true), mat('#e3f2f7', { side: THREE.DoubleSide }), [0, 0.058, 0], [Math.PI, 0, 0], 1, { group: 'bagKnot' });
  add(g, new THREE.CylinderGeometry(0.006, 0.008, 0.028, 10), mat('#e3f2f7'), [0, 0.085, 0], 0, 1, { group: 'bagKnot' });
  add(g, new THREE.TorusGeometry(0.008, 0.003, 6, 14), mat('#e0574b'), [0, 0.08, 0], [Math.PI / 2, 0, 0], 1, { group: 'bagTie' });
  return g;
}

// ---------- Betta ----------
function finTex(c1, c2) {
  return canvasTex(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(0, h / 2, 10, 0, h / 2, w); gr.addColorStop(0, c1); gr.addColorStop(0.55, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 3; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2 + i * 34); g.stroke(); }
  });
}
function bodyTex(c1, c2, c3) {
  return canvasTex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c1); gr.addColorStop(0.6, c2); gr.addColorStop(1, c3); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 2; for (let y = 20; y < h - 20; y += 12) for (let x = (y / 12 % 2) * 8; x < w; x += 16) { g.beginPath(); g.arc(x, y, 6, 0.2, Math.PI - 0.2); g.stroke(); }
  });
}
function finShape(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); s.closePath(); const g = new THREE.ShapeGeometry(s, 12); g.rotateY(-Math.PI / 2); return g; }
// planar UVs for fins (x/y of the shape before the rotation -> now z/y)
function finUV(g) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, -p.getZ(i) / 0.065, 0.5 + p.getY(i) / 0.09); uv.needsUpdate = true; return g; }

export function buildBetta(kind = 'blue') {
  const C = kind === 'blue' ? ['#1f3fb8', '#2f5fe0', '#6f9af0', '#2f5fe0', '#e0476b'] : ['#a8201f', '#d83a3a', '#f07a6a', '#d83a3a', '#6b1a7a'];
  const grp = 'betta_' + kind;
  const o = new THREE.Group(), b = new THREE.Group(); o.add(b);   // b: body pivot (pitch / roll)
  const bm = new THREE.MeshLambertMaterial({ map: bodyTex(C[0], C[1], C[2]) });
  const fm = new THREE.MeshLambertMaterial({ map: finTex(C[3], C[4]), side: THREE.DoubleSide });
  const O = { grp };
  add(b, new THREE.SphereGeometry(1, 24, 16), bm, [0, 0, 0], 0, [0.0078, 0.0128, 0.028], { group: grp });
  add(b, new THREE.SphereGeometry(1, 16, 12), bm, [0, -0.0005, 0.016], 0, [0.0066, 0.0095, 0.012], { group: grp });   // head
  // tail on a pivot at the peduncle
  const tp = group(b, [0, 0, -0.024]); O.tail = tp;
  O.tailMesh = add(tp, finUV(finShape([[0, -0.006], [-0.016, -0.026], [-0.04, -0.03], [-0.052, 0], [-0.04, 0.03], [-0.016, 0.026], [0, 0.006]])), fm, [0, 0, 0], 0, 1, { group: grp, cast: false });
  const dp = group(b, [0, 0.009, 0.004]); O.dorsal = dp;
  add(dp, finUV(finShape([[0.004, 0], [-0.002, 0.016], [-0.024, 0.022], [-0.03, 0.01], [-0.026, -0.002]])), fm, [0, 0, 0], 0, 1, { group: grp, cast: false });
  const ap = group(b, [0, -0.009, 0.01]); O.anal = ap;
  add(ap, finUV(finShape([[0.004, 0], [-0.004, -0.019], [-0.03, -0.024], [-0.038, -0.01], [-0.03, 0.002]])), fm, [0, 0, 0], 0, 1, { group: grp, cast: false });
  O.pelvic = [-1, 1].map(sx => { const p = group(b, [sx * 0.003, -0.009, 0.015], [0, 0, sx * 0.15]); add(p, finUV(finShape([[0.002, 0], [0.0, -0.01], [-0.008, -0.026], [-0.004, -0.012], [-0.002, 0]])), fm, [0, 0, 0], 0, 1, { group: grp, cast: false }); return p; });
  O.pect = [-1, 1].map(sx => { const p = group(b, [sx * 0.0068, -0.002, 0.012], [0, sx * 0.5, 0]); add(p, new THREE.CircleGeometry(0.006, 12), new THREE.MeshLambertMaterial({ color: C[2], side: THREE.DoubleSide, transparent: true, opacity: 0.8 }), [0, 0, -0.005], [0, Math.PI / 2, 0], [1, 0.6, 1], { group: grp, cast: false }); return p; });
  // eyes, mouth
  for (const sx of [-1, 1]) {
    add(b, new THREE.SphereGeometry(0.003, 12, 10), mat('#ffffff'), [sx * 0.0049, 0.0025, 0.0205], 0, [0.8, 1, 1], { group: grp });
    add(b, new THREE.SphereGeometry(0.0017, 10, 8), mat('#1a1a21'), [sx * 0.0064, 0.0027, 0.0218], 0, 1, { group: grp });
  }
  O.mouth = add(b, new THREE.SphereGeometry(0.0022, 10, 8), mat('#1f2a55'), [0, 0.0015, 0.0275], 0, [1, 0.6, 1], { group: grp });
  // "beard" (opercular membrane) shown when flaring
  O.beard = [-1, 1].map(sx => add(b, new THREE.CircleGeometry(0.007, 14), new THREE.MeshLambertMaterial({ color: '#7a1f2a', side: THREE.DoubleSide }), [sx * 0.0068, -0.004, 0.011], [0, sx * Math.PI / 2, 0], 1, { group: grp, cast: false }));
  o.userData = { b, ...O };
  o.scale.setScalar(BETTA_S);
  return o;
}
// pose: {tm, swim (0..1 speed), flare, rest, gulp, pitch, roll}
export function poseBetta(o, s) {
  const U = o.userData, t = s.tm || 0, sw = s.swim ?? 0.3, fl = s.flare || 0, rest = s.rest || 0;
  const f = 3 + sw * 6;
  U.b.rotation.set(-(s.pitch || 0) - 0.35 * (s.gulp || 0), Math.sin(t * f) * 0.05 * (0.4 + sw) * (1 - rest), (s.roll || 0) + rest * 0.25);
  U.b.position.y = Math.sin(t * 1.7) * 0.0015 * (1 - rest);
  U.tail.rotation.y = Math.sin(t * f + 0.9) * (0.18 + 0.25 * sw) * (1 - 0.7 * rest);
  U.tail.scale.set(1, 1 + 0.25 * fl, 1 + 0.15 * fl);
  U.dorsal.rotation.x = -0.1 * fl + Math.sin(t * f * 0.5) * 0.06; U.dorsal.scale.setScalar(1 + 0.35 * fl);
  U.anal.rotation.x = 0.1 * fl - Math.sin(t * f * 0.5) * 0.06 + 0.9 * rest; U.anal.scale.setScalar(1 + 0.35 * fl);
  U.pelvic.forEach((p, i) => { p.rotation.x = 0.2 + Math.sin(t * 2 + i) * 0.15 + 1.1 * rest; });
  U.pect.forEach((p, i) => { p.rotation.y = (i ? 1 : -1) * (0.5 + Math.sin(t * 9 + i * 1.3) * 0.35); });
  U.beard.forEach(m => { m.visible = fl > 0.05; m.scale.setScalar(Math.max(0.01, fl * (1 + 0.1 * Math.sin(t * 12)))); });
  U.mouth.scale.set(1, 0.6 + 0.8 * Math.max(0, Math.sin(t * 7)) * (s.gulp || 0), 1);
}

function buildAquarium(O, statics) {
  O.aq = group(O.scene, [0, 0, 0]);
  buildKommode(O, statics);
  buildMiniTank(O);
  buildTank(O);
  buildCalendar(O);
  buildFilter(O);
  buildHeater(O);
  buildLid(O);
  buildPlants(O);
  buildFoodCan(O);
  buildBucket(O);
  buildSnails(O);
  buildBowl(O);
  O.bag = buildBag(O);
  O.bag2 = buildBag(O);
  O.f1 = buildBetta('blue'); O.scene.add(O.f1);
  O.f2 = buildBetta('red'); O.scene.add(O.f2);
  // reading corner where the rabbit pen used to be
  const rugTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#cfe3ea'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.strokeStyle = '#8fa9c9'; g.lineWidth = 16; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 40, 0, 7); g.stroke(); g.strokeStyle = '#f2c14e'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 90, 0, 7); g.stroke(); });
  add(statics, new THREE.CircleGeometry(1.0, 48), new THREE.MeshLambertMaterial({ map: rugTex, transparent: true }), [-2.0, 0.005, -1.0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'rrug' });
  addS(statics, new THREE.CylinderGeometry(0.28, 0.3, 0.32, 24), mat('#f2c14e'), [-2.35, 0.165, -0.75], 0, 1, 'pouf');
  addS(statics, new THREE.CylinderGeometry(0.22, 0.22, 0.03, 24), mat('#b98a56'), [-1.45, 0.52, -1.2], 0, 1, 'stable');
  addS(statics, new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8), mat('#8f6a45'), [-1.45, 0.26, -1.2], 0, 1, 'stable');
  addS(statics, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 20), mat('#8f6a45'), [-1.45, 0.01, -1.2], 0, 1, 'stable');
  addS(statics, box(0.16, 0.03, 0.22), mat('#e0574b'), [-1.45, 0.55, -1.2], [0, 0.4, 0], 1, 'book');
  addS(statics, box(0.15, 0.025, 0.21), mat('#5fa3a0'), [-1.44, 0.578, -1.21], [0, 0.2, 0], 1, 'book2');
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
