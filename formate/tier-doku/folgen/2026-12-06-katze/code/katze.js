// Tier-Doku #8 – Katze: Wohnzimmer im 1. Stock (Puppenhaus-Schnitt), Balkon, Garten/Straße unten.
// Bauten: Katzen-Highway (Wandbretter + Hängebrücke), Kratzbaum, Sisal-Sofa, Trinkbrunnen, Fummelbrett,
// Katzenbalkon (Stangen, Netz, Liege), Katzenbett + Karton, Katzenklo (umziehen, Deckel, Tür, Streu), 2. Klo.
// Einheiten = Meter, Zimmerboden y = 0, Boden draußen y = -3.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);

export const WALL_H = 2.6, WT = 0.15, LOW = 0.55, GY = -3.0;
export const ROOM = { x0: -3.5, x1: 3.5, z0: -3.0, z1: 3.0 };
export const WIN = { x0: -1.9, x1: -0.7, y0: 0.85, y1: 2.15 };          // Kippfenster (Hinterwand)
export const BDOOR = { x0: 0.0, x1: 1.0, y1: 2.15 };                     // Balkontür
export const LDOOR = { z0: -1.6, z1: -0.7, h: 2.05 };                   // Tür linke Wand
export const SOFA = { x0: -3.42, x1: -2.55, z0: 0.65, z1: 2.15, seat: 0.42 };
export const KB = { x: 1.1, z: 2.15 };                                  // Kratzbaum
export const FOOD = { x: 2.55, z: 0.45 }, WATER = { x: 2.9, z: 0.45 };
export const KLO0 = { x: 2.75, z: 1.1 }, KLO1 = { x: -3.05, z: 2.62 }, KLO2 = { x: 3.08, z: 2.62 };
export const FOUNT = { x: 2.55, z: -0.75 };
export const FUM = { x0: 1.75, x1: 3.15, y0: 0.12, y1: 0.82 };          // Fummelbrett an der Hinterwand
export const BAL = { x0: -0.5, x1: 2.5, z0: -3.15, z1: -4.65, par: 0.95, net: 2.35 };
export const BED = { x: 0.35, z: 1.05 }, KARTON = { x: 0.35, z: 1.05 };
export const CARRIER = { x: 0.5, z: 0.45 };
export const SHELVES = [[-3.2, 0.48], [-2.72, 0.84], [-3.2, 1.2], [-2.72, 1.56], [-3.2, 1.92]];   // [x, y] an der Hinterwand
export const CORNER = { x: -3.27, z: -2.73, y: 2.26 };
export const BRIDGE = { x: -3.36, z0: -2.5, z1: 0.2, y: 2.26, n: 18 };
export const ENDP = { x: -3.3, z: 0.42, y: 2.26 };
export const CURT = { x: -2.12, z: -2.9 };
export const TREE = { x: -1.6, z: -7.2 };

function st(m, key) { m.userData.merge = key; return m; }
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { return st(add(parent, geo, material, pos, rot, scl, opts), key); }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prism(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
function wallGeo(x0, x1, h, t, holes = [], y0 = 0) {
  const s = new THREE.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, h); s.lineTo(x0, h); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
}
const sisalTex = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9bf8c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(140,105,55,0.3)'; g.lineWidth = 8; for (let y = -w; y < h + w; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 30); g.stroke(); } }, [1, 3]);

export function buildWorld(scene) {
  const O = {};
  const R = rng(8);
  const statics = new THREE.Group(); scene.add(statics);

  // ================= DRAUSSEN (y = -3) =================
  const lawnTex = canvasTex(1024, 1024, (g, w, h) => {
    const n = 14; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#93c874' : '#9fd07e'; g.fillRect(0, i * h / n, w, h / n + 1); }
    for (let i = 0; i < 1400; i++) { g.fillStyle = 'rgba(70,120,50,0.16)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); }
  }, [10, 10]);
  O.lawnMat = new THREE.MeshLambertMaterial({ color: '#ffffff', map: lawnTex });
  add(scene, new THREE.PlaneGeometry(140, 140), O.lawnMat, [0, GY, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'lawn' });
  const roadTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10);
  }, [30, 1]);
  O.roadMat = mat('#ffffff', { map: roadTex });
  add(scene, new THREE.PlaneGeometry(140, 6), O.roadMat, [0, GY + 0.01, -19], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'road' });
  add(scene, new THREE.PlaneGeometry(140, 6), O.roadMat, [0, GY + 0.01, 13], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'road2' });
  const walk = mat('#cfcac0'), curb = mat('#b5afa5');
  for (const z of [-15.6, -22.4, 9.6, 16.4]) { addS(statics, boxB(140, 0.06, 1.2), walk, [0, GY, z], 0, 1, 'walk'); addS(statics, boxB(140, 0.1, 0.12), curb, [0, GY, z + (z < -19 || (z > 0 && z > 13) ? 0.66 : -0.66)], 0, 1, 'curb'); }
  for (const x of [-14, -4, 6, 16]) { addS(statics, new THREE.CylinderGeometry(0.06, 0.08, 4.2, 10), mat('#3f4450'), [x, GY + 2.1, -15.3], 0, 1, 'lamp'); addS(statics, box(0.5, 0.12, 0.25), mat('#3f4450'), [x, GY + 4.2, -15.45], 0, 1, 'lamp'); }
  // Häuserreihe gegenüber (hinter dem Garten) und vorne
  const walls = ['#f2d7b6', '#cfe0ef', '#f3e6a8', '#e9c4c8', '#d8e8cf', '#efe1cc'], roofs = ['#c4692d', '#7d8aa6', '#b5502a', '#8f6a72', '#6f8f62', '#a85a3a'];
  const winTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#8fc0de'; [[30, 40], [150, 40], [30, 150], [150, 150]].forEach(([x, y]) => { g.fillRect(x, y, 76, 66); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.strokeRect(x, y, 76, 66); }); });
  const house = (x, z, i, w = 7, hh = 6, d = 8, rotY = 0) => {
    const wm = new THREE.MeshLambertMaterial({ color: walls[i % 6], map: winTex });
    const gH = group(statics, [x, GY, z], [0, rotY, 0]);
    addS(gH, boxB(w, hh, d), [mat(walls[i % 6]), mat(walls[i % 6]), mat(walls[i % 6]), mat(walls[i % 6]), wm, wm], [0, 0, 0], 0, 1, 'oh' + (i % 6));
    addS(gH, prism(w + 0.4, 2.6, d + 0.4), mat(roofs[i % 6]), [0, hh, 0], [0, Math.PI / 2, 0], [1, 1, 1], 'or' + (i % 6));
  };
  [-24, -15, -6, 3, 12, 21].forEach((x, i) => house(x, -28, i));
  [-22, -13, 13, 22].forEach((x, i) => house(x, 21, i + 2));
  [[-11.5, 0], [11.5, 0]].forEach(([x, z], i) => house(x, z, i + 4, 8, 6.2, 8.5));
  const tree = (x, z, r, c, k, trunkH = 3.4) => { addS(statics, new THREE.CylinderGeometry(0.16, 0.22, trunkH, 10), mat('#7a5a3c'), [x, GY + trunkH / 2, z], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(r, 22, 16), mat(c), [x, GY + trunkH + r * 0.55, z], 0, [1, 0.9, 1], 'crown' + k); };
  tree(TREE.x, TREE.z, 2.0, '#6fae62', 'a', 3.6); tree(6.5, -9, 1.7, '#79b866', 'b'); tree(-7, -10.5, 1.6, '#6aa85e', 'c'); tree(7, 8, 1.5, '#6fae62', 'd'); tree(-6.5, 7.5, 1.4, '#79b866', 'e');
  for (let x = -16; x <= 16; x += 0.25) addS(statics, boxB(0.08, 0.9, 0.04), mat('#f4f1ea'), [x, GY, -13.8], 0, 1, 'pick');
  addS(statics, box(32.2, 0.06, 0.03), mat('#e6e1d6'), [0, GY + 0.62, -13.77], 0, 1, 'pick');
  addS(statics, boxB(1.6, 1.3, 1.2), mat('#8fb3c9'), [4.2, GY, -11], 0, 1, 'shed'); addS(statics, prism(1.8, 0.6, 1.4), mat('#6f7b8a'), [4.2, GY + 1.3, -11], 0, 1, 'shedRoof');
  const fl = ['#f2c14e', '#e98aa5', '#ffffff', '#b07fd0', '#e0574b'];
  addS(statics, boxB(5, 0.04, 0.8), mat('#7a5638'), [-1, GY, -5.4], 0, 1, 'fbed', { cast: false });
  for (let i = 0; i < 34; i++) { const x = -3.3 + i * 0.14, z = -5.4 + (R() - 0.5) * 0.4; addS(statics, new THREE.SphereGeometry(0.07, 10, 8), mat(fl[i % 5]), [x, GY + 0.22 + (i % 3) * 0.05, z], 0, [1, 0.7, 1], 'blooms'); }
  addS(statics, new THREE.TorusGeometry(1.2, 0.07, 8, 40), mat('#3b7fc4'), [-7.5, GY + 0.75, -6], [Math.PI / 2, 0, 0], 1, 'tramp');
  addS(statics, new THREE.CircleGeometry(1.15, 40), mat('#2f2f37'), [-7.5, GY + 0.74, -6], [-Math.PI / 2, 0, 0], 1, 'trampMat', { cast: false });
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; addS(statics, new THREE.CylinderGeometry(0.03, 0.03, 0.75, 6), mat('#9aa0a8'), [-7.5 + Math.cos(a) * 1.15, GY + 0.37, -6 + Math.sin(a) * 1.15], 0, 1, 'trampLeg'); }
  const pc = group(statics, [-3, GY, 12.2]);
  addS(pc, boxB(4, 0.75, 1.8), mat('#4f8fd6'), [0, 0.3, 0], 0, 1, 'pcar'); addS(pc, boxB(2.2, 0.6, 1.65), mat('#9cc4e0'), [-0.2, 1.05, 0], 0, 1, 'pcarW');
  for (const [x, z] of [[-1.3, 0.85], [1.3, 0.85], [-1.3, -0.85], [1.3, -0.85]]) addS(pc, new THREE.CylinderGeometry(0.34, 0.34, 0.25, 16), mat('#2f2f37'), [x, 0.34, z], [Math.PI / 2, 0, 0], 1, 'pcarT');
  addS(statics, boxB(16, 0.7, 0.6), mat('#5f9f5a'), [0, GY, 7.8], 0, 1, 'hedgeF');

  // ================= HAUS (Fassade unten, Zimmer oben) =================
  const facTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#9cc4e0'; for (const x of [50, 200, 350]) { g.fillRect(x, 70, 90, 110); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(x, 70, 90, 110); } }, [1, 1]);
  const facM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: facTex }), facP = mat('#efe6d6');
  addS(statics, boxB(7.3, 2.87, 6.3), [facM, facM, facP, facP, facM, facM], [0, GY, 0], 0, 1, 'fac');
  addS(statics, box(7.5, 0.1, 6.5), mat('#d6cdbd'), [0, -0.08, 0], 0, 1, 'slab');
  // Boden
  const plankTex = canvasTex(1024, 1024, (g, w, h) => {
    const rows = 16; for (let r = 0; r < rows; r++) { const off = (r % 3) * 120; g.fillStyle = r % 2 ? '#e2bf8f' : '#dcb684'; g.fillRect(0, r * h / rows, w, h / rows);
      g.fillStyle = 'rgba(120,80,40,0.25)'; g.fillRect(0, r * h / rows, w, 3); for (let x = off; x < w + 400; x += 380) g.fillRect(x % w, r * h / rows, 3, h / rows); }
  }, [3.5, 3]);
  add(scene, new THREE.PlaneGeometry(7.0, 6.0), mat('#ffffff', { map: plankTex }), [0, 0.0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
  // Teppich
  add(scene, new THREE.PlaneGeometry(2.4, 1.7), mat('#b9d3e6'), [0.4, 0.006, 1.2], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'rug' });
  add(scene, new THREE.PlaneGeometry(2.1, 1.4), mat('#d7e6f1'), [0.4, 0.009, 1.2], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'rug' });
  // Wände
  const wallM = mat('#eee6f4'), wallOut = mat('#f1ebe0');
  add(statics, wallGeo(-3.65, 3.65, WALL_H, WT, [[WIN.x0, WIN.y0, WIN.x1, WIN.y1], [BDOOR.x0, 0.0001, BDOOR.x1, BDOOR.y1]]), wallM, [0, 0, ROOM.z0 - WT], 0, 1, { group: 'backwall' });
  add(statics, wallGeo(-3.15, 3.0, WALL_H + 0.006, WT, [[LDOOR.z0, 0.0001, LDOOR.z1, LDOOR.h]]), wallM, [ROOM.x0, 0, 0], [0, -Math.PI / 2, 0], 1, { group: 'leftwall' });
  O.lowWalls = group(scene); O.fullWalls = group(scene);
  add(O.lowWalls, box(WT, LOW, 6.2), wallOut, [ROOM.x1 + WT / 2, LOW / 2, 0.05], 0, 1, { group: 'rwall' });
  add(O.lowWalls, box(7.288, LOW + 0.008, WT), wallOut, [0, (LOW + 0.008) / 2, ROOM.z1 + WT / 2], 0, 1, { group: 'fwall' });
  { const NS = { cast: false };
    add(O.fullWalls, wallGeo(-3.15, 3.15, WALL_H, WT, [[-1.2, 0.9, 0.0, 2.1]]), wallM, [ROOM.x1, 0, 0], [0, Math.PI / 2, 0], 1, { ...NS, group: 'rwallF' });
    add(O.fullWalls, wallGeo(-3.65, 3.65, WALL_H, WT, [[-0.6, 0.9, 0.8, 2.1]]), wallM, [0, 0, ROOM.z1], 0, 1, { ...NS, group: 'fwallF' });
    for (const [pos, rot, w] of [[[ROOM.x1 + 0.07, 1.5, 0.6], [0, Math.PI / 2, 0], 1.2], [[0.1, 1.5, ROOM.z1 + 0.07], [0, 0, 0], 1.4]]) {
      add(O.fullWalls, new THREE.PlaneGeometry(w, 1.2), new THREE.MeshLambertMaterial({ color: '#cfe8f6', transparent: true, opacity: 0.35, side: THREE.DoubleSide }), pos, rot, 1, { cast: false, noPass: true, group: 'fglass' }); }
    add(O.fullWalls, box(0.02, 0.08, 1.2), mat('#ffffff'), [ROOM.x1 - 0.01, 0.86, 0.6], 0, 1, { ...NS, group: 'fsill' });
    add(O.fullWalls, box(1.4, 0.08, 0.02), mat('#ffffff'), [0.1, 0.86, ROOM.z1 - 0.01], 0, 1, { ...NS, group: 'fsill2' });
    add(O.fullWalls, box(7.0, 0.08, 0.02), mat('#c99a63'), [0, 0.04, ROOM.z1 - 0.012], 0, 1, { ...NS, group: 'skirtF' });
    add(O.fullWalls, box(0.02, 0.08, 6.0), mat('#c99a63'), [ROOM.x1 - 0.012, 0.04, 0], 0, 1, { ...NS, group: 'skirtR' });
    // Decke + Hängelampe
    add(O.fullWalls, box(7.24, 0.08, 6.24), new THREE.MeshLambertMaterial({ color: '#f6f2ee', emissive: '#3a3630' }), [0, WALL_H + 0.03, 0], 0, 1, { ...NS, group: 'ceiling' });
    add(O.fullWalls, new THREE.CylinderGeometry(0.006, 0.006, 0.45, 6), mat('#3f4450'), [0.4, WALL_H - 0.225, 0.6], 0, 1, { ...NS, group: 'pend' });
    add(O.fullWalls, new THREE.ConeGeometry(0.2, 0.18, 24, 1, true), mat('#f2c14e', { side: THREE.DoubleSide }), [0.4, WALL_H - 0.5, 0.6], 0, 1, { ...NS, group: 'pend' });
    add(O.fullWalls, new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff4d6' }), [0.4, WALL_H - 0.6, 0.6], 0, 1, { ...NS, group: 'bulb' }); }
  addS(statics, box(7.0, 0.08, 0.02), mat('#c99a63'), [0, 0.04, ROOM.z0 + 0.012], 0, 1, 'skirt');
  // Tür links (offen, Flur dahinter angedeutet)
  addS(statics, box(0.06, LDOOR.h + 0.06, 0.08), mat('#ffffff'), [ROOM.x0 + 0.01, (LDOOR.h + 0.06) / 2, LDOOR.z0 - 0.02], 0, 1, 'frame');
  addS(statics, box(0.06, LDOOR.h + 0.06, 0.08), mat('#ffffff'), [ROOM.x0 + 0.01, (LDOOR.h + 0.06) / 2, LDOOR.z1 + 0.02], 0, 1, 'frame');
  addS(statics, box(0.06, 0.06, LDOOR.z1 - LDOOR.z0 + 0.12), mat('#ffffff'), [ROOM.x0 + 0.01, LDOOR.h + 0.02, (LDOOR.z0 + LDOOR.z1) / 2], 0, 1, 'frame');
  addS(statics, box(0.04, LDOOR.h - 0.02, 0.86), mat('#f7f3ea'), [ROOM.x0 - 0.45, (LDOOR.h - 0.02) / 2, LDOOR.z1 + 0.43 - 0.86 + 0.02], [0, 0.9, 0], 1, 'doorLeaf');
  add(scene, new THREE.PlaneGeometry(1.8, 2.5), mat('#d9d2c4'), [ROOM.x0 - 0.92, 0.004, (LDOOR.z0 + LDOOR.z1) / 2], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'hall' });
  addS(statics, boxB(0.12, WALL_H, 2.4), mat('#e9e2f2'), [ROOM.x0 - 1.8, 0, (LDOOR.z0 + LDOOR.z1) / 2], 0, 1, 'hallwall');
  { const hz = (LDOOR.z0 + LDOOR.z1) / 2, hx = ROOM.x0 - 0.9, hm = mat('#e9e2f2');
    for (const dz of [-1.25, 1.25]) addS(statics, boxB(1.8, WALL_H, 0.1), hm, [hx - 0.02, 0, hz + dz], 0, 1, 'hallwall');
    add(scene, box(1.86, 0.08, 2.62), new THREE.MeshLambertMaterial({ color: '#f6f2ee', emissive: '#3a3630' }), [hx - 0.02, WALL_H + 0.03, hz], 0, 1, { cast: false, group: 'hallceil' });
    addS(statics, boxB(0.5, 0.9, 0.35), mat('#c99a63'), [hx - 0.45, 0, hz - 1.0], 0, 1, 'hallcab');
    addS(statics, box(0.5, 0.35, 0.02), mat('#9fd0e8'), [hx - 0.45, 1.6, hz - 1.19], 0, 1, 'hallpic'); }
  // Fenster (Kippfenster): Rahmen + Flügel (kippbar, Drehpunkt unten)
  const fr = mat('#ffffff'), glass = new THREE.MeshLambertMaterial({ color: '#cfe8f6', transparent: true, opacity: 0.35 });
  const wz = ROOM.z0 - WT / 2;
  addS(statics, box(WIN.x1 - WIN.x0 + 0.24, 0.05, 0.3), mat('#f4f1ea'), [(WIN.x0 + WIN.x1) / 2, WIN.y0 + 0.012 - 0.025, ROOM.z0 + 0.06], 0, 1, 'sill');   // Fensterbank innen (Katze sitzt hier)
  O.sash = group(scene, [(WIN.x0 + WIN.x1) / 2, WIN.y0 + 0.02, wz]);
  const sw = WIN.x1 - WIN.x0 - 0.04, sh = WIN.y1 - WIN.y0 - 0.04;
  for (const [w, h, x, y] of [[sw, 0.06, 0, 0.03], [sw, 0.06, 0, sh - 0.03], [0.06, sh, -sw / 2 + 0.03, sh / 2], [0.06, sh, sw / 2 - 0.03, sh / 2], [0.04, sh, 0, sh / 2]]) add(O.sash, box(w, h, 0.07), fr, [x, y, 0], 0, 1, { group: 'sash' });
  add(O.sash, new THREE.PlaneGeometry(sw - 0.08, sh - 0.08), glass, [0, sh / 2, 0], 0, 1, { group: 'sashG', cast: false, noPass: true });
  // Balkontür (geht beim Balkon-Bau auf, Scharnier links)
  O.bdoor = group(scene, [BDOOR.x0 + 0.02, 0, wz]);
  const dw = BDOOR.x1 - BDOOR.x0 - 0.04, dh = BDOOR.y1 - 0.02;
  for (const [w, h, x, y] of [[dw, 0.08, dw / 2, 0.04], [dw, 0.07, dw / 2, dh - 0.035], [0.07, dh, 0.035, dh / 2], [0.07, dh, dw - 0.035, dh / 2], [dw, 0.05, dw / 2, 1.0]]) add(O.bdoor, box(w, h, 0.07), fr, [x, y, 0], 0, 1, { group: 'bdoor' });
  add(O.bdoor, new THREE.PlaneGeometry(dw - 0.1, dh - 0.12), glass, [dw / 2, dh / 2, 0], 0, 1, { group: 'bdoorG', cast: false, noPass: true });
  // Gardine + Stange
  addS(statics, new THREE.CylinderGeometry(0.018, 0.018, 1.9, 10), mat('#8b8f96'), [(WIN.x0 + WIN.x1) / 2, 2.32, ROOM.z0 + 0.11], [0, 0, Math.PI / 2], 1, 'rod');
  const curtTex = canvasTex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, '#e9a2a0'); gr.addColorStop(0.5, '#f4c0bc'); gr.addColorStop(1, '#e9a2a0'); g.fillStyle = gr; g.fillRect(x, 0, 32, h); } });
  const curtM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: curtTex, side: THREE.DoubleSide });
  O.curtains = [];
  for (const cx of [CURT.x, -0.48]) {
    const cg = group(scene, [cx, 2.3, ROOM.z0 + 0.11]);
    const geo = new THREE.PlaneGeometry(0.4, 2.0, 8, 12); geo.translate(0, -1.0, 0);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * 0.025);
    geo.computeVertexNormals();
    add(cg, geo, curtM, [0, 0, 0], 0, 1, { group: 'curt' + cx });
    O.curtains.push(cg);
  }
  // Sofa (Lehne an der linken Wand, Blick nach +x)
  const sofaM = mat('#7e9cc9'), sofaD = mat('#6a87b4');
  const sg = group(statics, [0, 0, 0]);
  const sx = (SOFA.x0 + SOFA.x1) / 2, sz = (SOFA.z0 + SOFA.z1) / 2, sL = SOFA.z1 - SOFA.z0;
  addS(sg, boxB(SOFA.x1 - SOFA.x0 - 0.03, 0.3, sL - 0.24), sofaD, [sx, 0.06, sz], 0, 1, 'sofa');
  addS(sg, boxB(SOFA.x1 - SOFA.x0 - 0.22, 0.12, sL - 0.28), sofaM, [sx + 0.1, 0.3, sz], 0, 1, 'sofaC');
  addS(sg, boxB(0.21, 0.5, sL - 0.24), sofaM, [SOFA.x0 + 0.12, 0.36, sz], 0, 1, 'sofaB');
  for (const z of [SOFA.z0 + 0.075, SOFA.z1 - 0.075]) addS(sg, boxB(SOFA.x1 - SOFA.x0, 0.6, 0.15), sofaM, [sx, 0, z], 0, 1, 'sofaA' + (z > sz ? 1 : 0));
  for (const [x, z] of [[SOFA.x0 + 0.06, SOFA.z0 + 0.06], [SOFA.x1 - 0.06, SOFA.z0 + 0.06], [SOFA.x0 + 0.06, SOFA.z1 - 0.06], [SOFA.x1 - 0.06, SOFA.z1 - 0.06]]) addS(sg, boxB(0.05, 0.06, 0.05), mat('#5a4a3a'), [x, 0, z], 0, 1, 'sofaF');
  addS(sg, boxB(0.12, 0.24, 0.28), mat('#f2c14e'), [SOFA.x0 + 0.28, 0.42, SOFA.z0 + 0.35], [0, 0, -0.25], 1, 'pillow');
  // Kratzspuren am Sofa (Arm vorne, Seite -z)
  O.scratches = add(scene, new THREE.PlaneGeometry(0.22, 0.25), new THREE.MeshLambertMaterial({ map: canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#4f6a96'; g.lineWidth = 6; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(20 + k * 22, 15 + (k % 2) * 8); g.lineTo(30 + k * 22, 112); g.stroke(); } }), transparent: true }), [-2.95, 0.33, SOFA.z0 - 0.004], [0, Math.PI, 0], 1, { group: 'scr', cast: false, noPass: true });
  // TV-Board + TV (rechte Seite, tief)
  addS(statics, boxB(0.4, 0.42, 1.3), mat('#ffffff'), [3.25, 0, 1.45], 0, 1, 'tvb');
  addS(statics, boxB(0.06, 0.62, 1.05), mat('#2b2f38'), [3.32, 0.44, 1.45], 0, 1, 'tv');
  // Pflanze + Stehlampe
  addS(statics, new THREE.CylinderGeometry(0.16, 0.12, 0.32, 16), mat('#c4692d'), [-0.2, 0.16, -2.7], 0, 1, 'pot');
  for (let k = 0; k < 7; k++) { const a = k * 0.9; addS(statics, new THREE.SphereGeometry(0.14, 12, 8), mat('#5fa35a'), [-0.2 + Math.cos(a) * 0.08, 0.5 + (k % 3) * 0.12, -2.7 + Math.sin(a) * 0.08], 0, [0.7, 1.4, 0.7], 'plant'); }
  // Bilder an der Hinterwand
  addS(statics, box(0.5, 0.4, 0.03), mat('#c99a63'), [2.4, 1.65, ROOM.z0 + 0.015], 0, 1, 'pic'); addS(statics, box(0.42, 0.32, 0.01), mat('#9fd0e8'), [2.4, 1.65, ROOM.z0 + 0.035], 0, 1, 'picI');

  // ================= Transportbox =================
  O.carrier = group(scene, [CARRIER.x, 0, CARRIER.z], [0, 0, 0]);
  { const cw = 0.48, ch = 0.42, cd = 0.64, t = 0.02, cM = mat('#9aa5b5'), cD = mat('#7d8898'), gp = { group: 'carrier' };
    add(O.carrier, boxB(cw - 0.006, t, cd - 0.006), cD, [0, 0.003, 0], 0, 1, gp);                                   // Boden (3 mm über dem Parkett)
    add(O.carrier, boxB(cw + 0.01, t, cd + 0.01), cM, [0, ch - t, 0], 0, 1, gp);                     // Dach
    for (const sx of [-1, 1]) add(O.carrier, boxB(t, ch - t - 0.003, cd), cM, [sx * (cw - t) / 2, 0.003 + t * 0.5, 0], 0, 1, gp);   // Seiten
    add(O.carrier, boxB(cw - 2 * t, ch - t - 0.003, t), cM, [0, 0.003 + t * 0.5, -(cd - t) / 2], 0, 1, gp);                        // Rückwand
    // Lüftungsschlitze (dunkle Leisten außen auf den Seiten, 4 mm abstehend)
    for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) add(O.carrier, box(0.004, 0.025, 0.36), mat('#4b5563'), [sx * (cw / 2 + 0.002), 0.17 + k * 0.05, 0], 0, 1, { group: 'cslot' });
    // Frontrahmen um die Öffnung
    add(O.carrier, boxB(cw + 0.008, 0.05, 0.03), cD, [0, ch - 0.05 - t + 0.004, cd / 2 - 0.012], 0, 1, gp);
    add(O.carrier, boxB(cw + 0.008, 0.03, 0.03), cD, [0, 0.003 + t, cd / 2 - 0.012], 0, 1, gp);
    // Griff
    add(O.carrier, boxB(0.06, 0.06, 0.03), cD, [0, ch, -0.08], 0, 1, gp); add(O.carrier, boxB(0.06, 0.06, 0.03), cD, [0, ch, 0.08], 0, 1, gp);
    add(O.carrier, box(0.04, 0.03, 0.2), mat('#5c6675'), [0, ch + 0.075, 0], 0, 1, gp);
    // Decke drinnen (Kuscheldecke) + Innenschatten durch dunkleren Boden
    add(O.carrier, boxB(cw - 0.07, 0.025, cd - 0.12), mat('#b9d3e6'), [0, 0.003 + t + 0.004, -0.03], 0, 1, { group: 'cblanket' });
    // Gittertür, Scharnier links
    O.carrierDoor = group(O.carrier, [-cw / 2 + 0.03, 0.04, cd / 2 + 0.012]);
    const dh = ch - 0.11, dw = cw - 0.06, bar = mat('#4b5563');
    add(O.carrierDoor, box(0.02, dh, 0.02), bar, [0.01, dh / 2, 0], 0, 1, { group: 'cdoor' }); add(O.carrierDoor, box(0.02, dh, 0.02), bar, [dw - 0.01, dh / 2, 0], 0, 1, { group: 'cdoor' });
    add(O.carrierDoor, box(dw, 0.02, 0.02), bar, [dw / 2, 0.01, 0], 0, 1, { group: 'cdoor' }); add(O.carrierDoor, box(dw, 0.02, 0.02), bar, [dw / 2, dh - 0.01, 0], 0, 1, { group: 'cdoor' });
    for (let k = 1; k < 5; k++) add(O.carrierDoor, box(0.014, dh - 0.03, 0.014), bar, [k * dw / 5, dh / 2, 0], 0, 1, { group: 'cdoor' }); }

  // ================= Katzen-Highway =================
  const woodM = mat('#d3a46a'), woodD = mat('#b98a52');
  O.shelves = SHELVES.map(([x, y]) => { const g = group(scene, [x, y, ROOM.z0]); add(g, box(0.4, 0.035, 0.26), woodM, [0, 0, 0.13], 0, 1, { group: 'shelf' + x + y });
    for (const s of [-1, 1]) add(g, box(0.02, 0.1, 0.16), mat('#8b8f96'), [s * 0.13, -0.07, 0.08], [0, 0, 0], 1, { group: 'shelfB' + x + y }); return g; });
  O.corner = group(scene, [CORNER.x, CORNER.y, CORNER.z]); add(O.corner, box(0.44, 0.04, 0.5), woodM, [0, 0, 0], 0, 1, { group: 'corner' });
  O.endp = group(scene, [ENDP.x, ENDP.y, ENDP.z]); add(O.endp, box(0.42, 0.04, 0.44), woodM, [0, 0, 0], 0, 1, { group: 'endp' });
  O.bridge = [];
  const bn = BRIDGE.n, bl = (BRIDGE.z1 - BRIDGE.z0) / bn;
  for (let k = 0; k < bn; k++) { const z = BRIDGE.z0 + (k + 0.5) * bl, u = (k + 0.5) / bn, sag = Math.sin(u * Math.PI) * 0.07;
    const m = add(scene, box(0.26, 0.025, bl * 0.86), k % 2 ? woodM : woodD, [BRIDGE.x, BRIDGE.y - 0.005 - sag, z], [Math.cos(u * Math.PI) * 0.08, 0, 0], 1, { group: 'bridge' }); m.userData.home = m.position.clone(); O.bridge.push(m); }
  O.ropes = [];
  for (const dx of [-0.14, 0.14]) { const pts = []; for (let k = 0; k <= 20; k++) { const u = k / 20; pts.push(new THREE.Vector3(BRIDGE.x + dx, BRIDGE.y + 0.12 - Math.sin(u * Math.PI) * 0.07, BRIDGE.z0 + (BRIDGE.z1 - BRIDGE.z0) * u)); }
    const m = add(scene, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.008, 6), mat('#a8875c'), [0, 0, 0], 0, 1, { group: 'rope' }); O.ropes.push(m); }

  // ================= Kratzbaum =================
  const sis = new THREE.MeshLambertMaterial({ color: '#ffffff', map: sisalTex() }), plush = mat('#cfd6e2'), plushD = mat('#b8c2d3');
  O.kbBase = add(scene, boxB(0.62, 0.06, 0.62), plush, [KB.x, 0, KB.z], 0, 1, { group: 'kbBase' });
  O.kbCols = []; O.kbPlats = [];
  const cols = [[-0.17, -0.17, 3], [0.17, 0.12, 6], [-0.12, 0.17, 9]];
  cols.forEach(([dx, dz, n], ci) => { for (let k = 0; k < n; k++) { const m = add(scene, boxB(0.11, 0.2, 0.11).rotateY(0), sis, [KB.x + dx, 0.06 + k * 0.2, KB.z + dz], 0, 1, { group: 'kbCol' + ci + '_' + k }); m.geometry = new THREE.CylinderGeometry(0.055, 0.055, 0.2, 14).translate(0, 0.1, 0); m.userData.home = m.position.clone(); m.userData.k = O.kbCols.length; O.kbCols.push(m); } });
  [[0.66, 0.5, 0.42, 0], [1.26, 0.44, 0.38, 0.1], [1.84, 0.42, 0.42, -0.05]].forEach(([y, w, d, dx], k) => {
    const g = group(scene, [KB.x + dx, y, KB.z]); add(g, box(w, 0.05, d), plush, [0, 0, 0], 0, 1, { group: 'kbP' + k });
    if (k === 2) { add(g, new THREE.TorusGeometry(0.17, 0.035, 8, 24), plushD, [0, 0.04, 0], [Math.PI / 2, 0, 0], 1, { group: 'kbP' + k }); }
    if (k === 0) { add(g, boxB(0.34, 0.26, 0.3), plushD, [0.02, 0.025, 0.02], 0, 1, { group: 'kbCave' }); add(g, new THREE.CircleGeometry(0.08, 20), mat('#3b3f4d'), [0.02, 0.15, 0.172], 0, 1, { group: 'kbHole', cast: false }); }
    O.kbPlats.push(g); });
  O.kbToy = group(scene, [KB.x + 0.22, 1.26, KB.z + 0.1]); add(O.kbToy, new THREE.CylinderGeometry(0.003, 0.003, 0.2, 4), mat('#444'), [0, -0.1, 0], 0, 1, { group: 'kbToy' }); add(O.kbToy, new THREE.SphereGeometry(0.035, 12, 10), mat('#e0574b'), [0, -0.22, 0], 0, 1, { group: 'kbToy' });

  // ================= Sisal-Sofa (Bänder um Armlehnen + Lehne) =================
  O.wraps = [];
  for (const z of [SOFA.z0 + 0.075, SOFA.z1 - 0.075]) for (let k = 0; k < 6; k++) { const m = add(scene, boxB(SOFA.x1 - SOFA.x0 + 0.02, 0.104, 0.17), sis, [sx, k * 0.104 - 0.0, z], 0, 1, { group: 'wrapA' + z }); O.wraps.push(m); }
  for (let k = 0; k < 6; k++) { const m = add(scene, boxB(0.25, 0.885 + (k % 2) * 0.006, (sL - 0.24) / 6 + 0.002), sis, [SOFA.x0 + 0.11, 0, SOFA.z0 + 0.12 + (k + 0.5) * (sL - 0.24) / 6], 0, 1, { group: 'wrapB' }); O.wraps.push(m); }
  O.wraps.forEach((m, i) => { m.userData.i = i; });

  // ================= Futterplatz + Klo =================
  O.food = bowl(mat('#e0574b'), mat('#8a5a3a')); O.food.position.set(FOOD.x, 0, FOOD.z); scene.add(O.food);
  O.water = bowl(mat('#4f8fd6'), mat('#a9dcf5')); O.water.position.set(WATER.x, 0, WATER.z); scene.add(O.water);
  addS(statics, new THREE.PlaneGeometry(0.75, 0.42), mat('#f2c14e'), [2.72, 0.004, 0.45], [-Math.PI / 2, 0, 0], 1, 'mat', { cast: false });
  const kloM = mat('#8fc7b4'), kloD = mat('#6fae9a');
  const mkKlo = () => { const g = new THREE.Group();
    add(g, boxB(0.5, 0.16, 0.4), kloM, [0, 0, 0], 0, 1, { group: 'kloT' });
    const sand = add(g, box(0.46, 0.02, 0.36), mat('#efe1bf'), [0, 0.12, 0], 0, 1, { group: 'kloS' });
    const hood = group(g, [0, 0.16, 0]); add(hood, new THREE.CylinderGeometry(0.25, 0.25, 0.5, 20, 1, false, 0, Math.PI), kloD, [0, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.8], { group: 'kloH' });
    const door = group(g, [0.25, 0.16, 0]); add(door, box(0.012, 0.2, 0.22), mat('#d7f0e7'), [0.006, 0.1, 0], 0, 1, { group: 'kloD' });
    g.userData = { sand, hood, door }; return g; };
  O.klo = mkKlo(); O.klo.position.set(KLO0.x, 0, KLO0.z); O.klo.rotation.y = 0; scene.add(O.klo);
  O.klo2 = mkKlo(); O.klo2.position.set(KLO2.x, 0, KLO2.z); O.klo2.rotation.y = Math.PI; scene.add(O.klo2);
  O.poop = add(scene, new THREE.SphereGeometry(0.03, 10, 8), mat('#7a5232'), [KLO0.x - 0.35, 0.015, KLO0.z + 0.05], 0, [1, 0.6, 1.4], { group: 'poop' });
  // Schaufel neben dem neuen Klo
  // ================= Trinkbrunnen =================
  O.fBowl = add(scene, new THREE.CylinderGeometry(0.22, 0.18, 0.09, 28), mat('#ffffff'), [FOUNT.x, 0.045, FOUNT.z], 0, 1, { group: 'fBowl' });
  O.fWater = add(scene, new THREE.CylinderGeometry(0.2, 0.2, 0.02, 28), mat('#8fd3f0'), [FOUNT.x, 0.075, FOUNT.z], 0, 1, { group: 'fWater', cast: false });
  O.fPump = add(scene, new THREE.CylinderGeometry(0.035, 0.045, 0.3, 14), mat('#8b8f96'), [FOUNT.x, 0.0, FOUNT.z], 0, 1, { group: 'fPump' }); O.fPump.geometry.translate(0, 0.15, 0);
  O.fTiers = [[0.15, 0.13], [0.105, 0.2], [0.065, 0.27]].map(([r, y], k) => { const m = add(scene, new THREE.CylinderGeometry(r, r * 0.75, 0.035, 24), mat(k % 2 ? '#d7e6f1' : '#ffffff'), [FOUNT.x, y, FOUNT.z], 0, 1, { group: 'fTier' + k }); m.userData.home = y; return m; });
  O.fStreams = [];
  const sm = new THREE.MeshLambertMaterial({ color: '#a9dcf5', transparent: true, opacity: 0.8 });
  [[0.15, 0.13, 0.075], [0.105, 0.2, 0.13], [0.065, 0.27, 0.2]].forEach(([r, y, y2], k) => { const m = add(scene, new THREE.CylinderGeometry(r + 0.005, r + 0.012, y - y2, 24, 1, true), sm, [FOUNT.x, (y + y2) / 2, FOUNT.z], 0, 1, { group: 'fStr' + k, cast: false, noPass: true }); O.fStreams.push(m); });
  O.fTop = add(scene, new THREE.SphereGeometry(0.03, 12, 8), sm, [FOUNT.x, 0.3, FOUNT.z], 0, [1, 0.6, 1], { group: 'fTop', cast: false, noPass: true });

  // ================= Fummelbrett =================
  const fz = ROOM.z0;
  O.fumBoard = add(scene, box(FUM.x1 - FUM.x0, FUM.y1 - FUM.y0, 0.03), mat('#f4e3c3'), [(FUM.x0 + FUM.x1) / 2, (FUM.y0 + FUM.y1) / 2, fz + 0.016], 0, 1, { group: 'fumB' });
  O.fumParts = [];
  const tubeM = new THREE.MeshLambertMaterial({ color: '#7fd0ff', transparent: true, opacity: 0.75 });
  const part = (geo, m, pos, rot = [0, 0, 0], kind = 'pop') => { const p = add(scene, geo, m, pos, rot, 1, { group: 'fumP' + O.fumParts.length }); p.userData.kind = kind; O.fumParts.push(p); return p; };
  part(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 16, 1, true), tubeM, [FUM.x0 + 0.2, 0.47, fz + 0.08], [0, 0, 0]);
  part(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 16, 1, true), tubeM, [FUM.x0 + 0.5, 0.62, fz + 0.08], [0, 0, Math.PI / 2 - 0.3]);
  part(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 16, 1, true), tubeM, [FUM.x0 + 0.85, 0.44, fz + 0.08], [0, 0, 0.5]);
  for (const [x, y] of [[0.45, 0.25], [0.65, 0.3], [1.15, 0.65]]) part(new THREE.CylinderGeometry(0.05, 0.035, 0.08, 16, 1, true), mat('#f2c14e', { side: THREE.DoubleSide }), [FUM.x0 + x, y, fz + 0.08]);
  const mz = group(scene, [FUM.x0 + 1.12, 0.32, fz + 0.03]); add(mz, box(0.3, 0.26, 0.012), mat('#e98aa5'), [0, 0, 0.005], 0, 1, { group: 'maze' });
  for (const [w, h, x, y] of [[0.3, 0.02, 0, 0.12], [0.3, 0.02, 0, -0.12], [0.02, 0.26, -0.14, 0], [0.02, 0.26, 0.14, 0], [0.18, 0.02, -0.05, 0.04], [0.18, 0.02, 0.05, -0.04]]) add(mz, box(w, h, 0.06), mat('#ffffff'), [x, y, 0.035], 0, 1, { group: 'maze' });
  mz.userData.kind = 'pop'; O.fumParts.push(mz);
  O.kibble = []; for (let k = 0; k < 10; k++) { const m = add(scene, new THREE.SphereGeometry(0.012, 8, 6), mat('#8a5a3a'), [FUM.x0 + 0.2 + R() * 1.0, 0.2 + R() * 0.5, fz + 0.08], 0, 1, { group: 'kib', cast: false }); O.kibble.push(m); }

  // ================= Balkon =================
  addS(statics, boxB(BAL.x1 - BAL.x0, 0.16, BAL.z0 - BAL.z1), mat('#d6cdbd'), [(BAL.x0 + BAL.x1) / 2, -0.16, (BAL.z0 + BAL.z1) / 2], 0, 1, 'balSlab');
  const tileTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e4ddd0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c1b2'; g.lineWidth = 4; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, [3, 1.5]);
  add(scene, new THREE.PlaneGeometry(BAL.x1 - BAL.x0, BAL.z0 - BAL.z1), mat('#ffffff', { map: tileTex }), [(BAL.x0 + BAL.x1) / 2, 0.008, (BAL.z0 + BAL.z1) / 2], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'balFloor' });
  const parM = mat('#ffffff'), parG = new THREE.MeshLambertMaterial({ color: '#bfe0f0', transparent: true, opacity: 0.45 });
  const bw = BAL.x1 - BAL.x0, bd = BAL.z0 - BAL.z1, bcx = (BAL.x0 + BAL.x1) / 2, bcz = (BAL.z0 + BAL.z1) / 2;
  addS(statics, box(bw + 0.06, 0.06, 0.08), parM, [bcx, BAL.par, BAL.z1 + 0.04], 0, 1, 'parTop');
  addS(statics, box(0.07, 0.06, bd - 0.012), parM, [BAL.x0 + 0.04, BAL.par + 0.007, bcz + 0.006], 0, 1, 'parTop2');
  addS(statics, box(0.07, 0.06, bd - 0.012), parM, [BAL.x1 - 0.04, BAL.par + 0.007, bcz + 0.006], 0, 1, 'parTop2');
  for (let x = BAL.x0 + 0.04; x <= BAL.x1; x += 0.16) addS(statics, boxB(0.035, BAL.par - 0.03, 0.035), parM, [x, 0, BAL.z1 + 0.04], 0, 1, 'parBar');
  for (let z = BAL.z1 + 0.2; z < BAL.z0; z += 0.16) for (const x of [BAL.x0 + 0.04, BAL.x1 - 0.04]) addS(statics, boxB(0.035, BAL.par - 0.03, 0.035), parM, [x, 0, z], 0, 1, 'parBar');
  addS(statics, new THREE.CylinderGeometry(0.15, 0.11, 0.25, 14), mat('#c4692d'), [BAL.x1 - 0.3, 0.125, BAL.z1 + 0.35], 0, 1, 'bpot');
  addS(statics, new THREE.SphereGeometry(0.2, 12, 10), mat('#e98aa5'), [BAL.x1 - 0.3, 0.4, BAL.z1 + 0.35], 0, 1, 'bplant');
  // Netz-Stangen
  O.poles = [];
  const poleXZ = [[BAL.x0 + 0.04, BAL.z0 - 0.08], [BAL.x0 + 0.04, bcz], [BAL.x0 + 0.04, BAL.z1 + 0.04], [bcx - 0.75, BAL.z1 + 0.04], [bcx + 0.75, BAL.z1 + 0.04], [BAL.x1 - 0.04, BAL.z1 + 0.04], [BAL.x1 - 0.04, bcz], [BAL.x1 - 0.04, BAL.z0 - 0.08]];
  poleXZ.forEach(([x, z], k) => { const m = add(scene, new THREE.CylinderGeometry(0.025, 0.025, BAL.net, 10).translate(0, BAL.net / 2, 0), mat('#5c6675'), [x, 0, z], 0, 1, { group: 'pole' + k }); O.poles.push(m); });
  const netTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#2f3540'; g.lineWidth = 9; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } });
  const netM = (rx, ry) => { const t = netTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return new THREE.MeshLambertMaterial({ map: t, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }); };
  O.nets = [];
  const netPlane = (w, h, pos, rot, rx, ry) => { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const m = add(scene, g, netM(rx, ry), pos, rot, 1, { group: 'net' + O.nets.length, cast: false, noPass: true }); O.nets.push(m); return m; };
  netPlane(bw - 0.08, BAL.net - 0.02, [bcx, 0.01, BAL.z1 + 0.02], [0, 0, 0], (bw - 0.08) / 0.22, (BAL.net) / 0.22);
  netPlane(bd - 0.1, BAL.net - 0.02, [BAL.x0 + 0.02, 0.01, bcz + 0.02], [0, Math.PI / 2, 0], (bd - 0.1) / 0.22, BAL.net / 0.22);
  netPlane(bd - 0.1, BAL.net - 0.02, [BAL.x1 - 0.02, 0.01, bcz + 0.02], [0, Math.PI / 2, 0], (bd - 0.1) / 0.22, BAL.net / 0.22);
  { const g = new THREE.PlaneGeometry(bw - 0.08, bd - 0.1); const m = add(scene, g, netM((bw - 0.08) / 0.22, (bd - 0.1) / 0.22), [bcx, BAL.net, bcz + 0.02], [-Math.PI / 2, 0, 0], 1, { group: 'netTop', cast: false, noPass: true }); O.nets.push(m); }
  // Liege an der Brüstung (innen, außen eingehängt)
  O.liege = group(scene, [bcx, BAL.par, BAL.z1 + 0.04]);
  { const shape = new THREE.Shape(); shape.moveTo(-0.32, 0); shape.lineTo(0.32, 0); shape.lineTo(0.32, 0.03); shape.lineTo(-0.32, 0.03); shape.closePath();
    const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(new THREE.Vector2(u * 0.42, -0.12 * Math.sin(u * Math.PI) - 0.06 * u)); }
    const fab = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(0, p.y, p.x))), 16, 0.001, 3), mat('#e98aa5'));
    const geo = new THREE.BoxGeometry(0.6, 0.025, 0.42, 1, 1, 12); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 0.21, u = z / 0.42; p.setY(i, p.getY(i) - 0.12 * Math.sin(u * Math.PI) - 0.07 * u); p.setZ(i, z); } geo.computeVertexNormals();
    add(O.liege, geo, mat('#e98aa5'), [0, 0, 0.04], 0, 1, { group: 'liege' });
    for (const s of [-1, 1]) { add(O.liege, box(0.03, 0.03, 0.12), mat('#5c6675'), [s * 0.3, 0.02, -0.02], 0, 1, { group: 'liegeH' }); add(O.liege, box(0.03, 0.14, 0.03), mat('#5c6675'), [s * 0.3, -0.06, -0.085], 0, 1, { group: 'liegeH' }); }
    void fab; }
  // Vögel im Baum (sitzen auf Fensterhöhe)
  O.birds = [];
  for (const [x, y, z, c] of [[-1.15, 1.25, -5.45, '#4f8fd6'], [-0.55, 1.55, -5.85, '#e0574b']]) {
    const b = group(scene, [x, y, z], [0, 0.3, 0]);
    add(b, new THREE.SphereGeometry(0.09, 14, 10), mat(c), [0, 0, 0], 0, [1, 0.9, 1.3], { group: 'bird' + x });
    add(b, new THREE.SphereGeometry(0.065, 12, 10), mat(c), [0, 0.08, 0.08], 0, 1, { group: 'bird' + x });
    add(b, new THREE.ConeGeometry(0.02, 0.05, 8), mat('#f2c14e'), [0, 0.08, 0.15], [Math.PI / 2, 0, 0], 1, { group: 'bird' + x });
    for (const s of [-1, 1]) add(b, new THREE.SphereGeometry(0.012, 8, 6), mat('#1f1c22'), [s * 0.035, 0.1, 0.125], 0, 1, { group: 'bird' + x });
    O.birds.push(b);
  }
  addS(statics, new THREE.CylinderGeometry(0.03, 0.04, 1.6, 8), mat('#7a5a3c'), [-0.85, 1.2, -5.7], [0.2, 0, 1.25], 1, 'branch');

  // ================= Katzenbett + Karton =================
  O.bedBox = group(scene, [BED.x, 0, BED.z]);         // Lieferkarton, in dem das Bett kommt
  add(O.bedBox, boxB(0.62, 0.42, 0.55), mat('#c9a06a'), [0, 0, 0], 0, 1, { group: 'bedBox' });
  add(O.bedBox, box(0.64, 0.004, 0.08), mat('#e8d6a8'), [0, 0.425, 0], 0, 1, { group: 'bedBoxT' });
  O.bed = group(scene, [BED.x + 0.75, 0, BED.z + 0.05]);
  O.bedBase = add(O.bed, new THREE.CylinderGeometry(0.3, 0.32, 0.12, 28), mat('#8b6fb8'), [0, 0.06, 0], 0, 1, { group: 'bedA' });
  O.bedCush = add(O.bed, new THREE.CylinderGeometry(0.25, 0.25, 0.06, 28), mat('#f2c6de'), [0, 0.14, 0], 0, [1, 1, 1], { group: 'bedC' });
  O.bedRoof = add(O.bed, new THREE.SphereGeometry(0.31, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat('#a58ad0', { side: THREE.DoubleSide }), [0, 0.12, -0.02], [0, 0, 0], [1, 0.9, 1], { group: 'bedR' });
  O.bedRoof.geometry = new THREE.SphereGeometry(0.31, 28, 14, Math.PI * 0.25, Math.PI * 1.5, 0, Math.PI / 2); O.bedRoof.rotation.y = Math.PI * 0.75;
  O.bedHeat = add(O.bed, new THREE.CylinderGeometry(0.22, 0.22, 0.012, 24), mat('#ff8a5c'), [0, 0.176, 0], 0, 1, { group: 'bedH', cast: false });
  O.bedCable = add(O.bed, new THREE.TorusGeometry(0.12, 0.01, 6, 16, Math.PI), mat('#2f2f37'), [0.3, 0.02, 0.05], [Math.PI / 2, 0, 0], 1, { group: 'bedCab' });
  O.priceTag = group(O.bed, [0.26, 0.42, 0.15]); add(O.priceTag, box(0.12, 0.08, 0.005), mat('#ffffff'), [0, 0, 0], 0, 1, { group: 'tag' });
  // offener Karton (leer, Klappen auf) – dort schläft sie
  O.karton = group(scene, [KARTON.x, 0, KARTON.z], [0, 0, 0]);
  { const kc = mat('#c9a06a'), ki = mat('#a9824f'), w = 0.5, d = 0.4, h = 0.24, t = 0.012;
    add(O.karton, box(w, t, d), ki, [0, 0.006, 0], 0, 1, { group: 'karton' });
    add(O.karton, boxB(w, h, t), kc, [0, 0, d / 2], 0, 1, { group: 'karton' }); add(O.karton, boxB(w, h, t), kc, [0, 0, -d / 2], 0, 1, { group: 'karton' });
    add(O.karton, boxB(t, h, d), kc, [w / 2, 0, 0], 0, 1, { group: 'karton' }); add(O.karton, boxB(t, h, d), kc, [-w / 2, 0, 0], 0, 1, { group: 'karton' });
    add(O.karton, box(w, t, 0.18), kc, [0, h + 0.07, d / 2 + 0.07], [-1.0, 0, 0], 1, { group: 'karton' }); add(O.karton, box(w, t, 0.18), kc, [0, h + 0.07, -d / 2 - 0.07], [1.0, 0, 0], 1, { group: 'karton' });
    add(O.karton, box(0.16, t, d), kc, [w / 2 + 0.06, h + 0.05, 0], [0, 0, 1.15], 1, { group: 'karton' }); }
  // Decke mit Füßen (Nacht)
  O.blanket = group(scene, [0, 0, 0]);
  { const geo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); add(O.blanket, geo, mat('#f2c14e'), [SOFA.x0 + 0.5, 0.42, (SOFA.z0 + SOFA.z1) / 2 - 0.05], 0, [0.32, 0.2, 0.62], { group: 'blanket' });
    for (const dx of [-0.08, 0.08]) add(O.blanket, new THREE.SphereGeometry(1, 14, 10), mat('#e0574b'), [SOFA.x0 + 0.5 + dx, 0.6, SOFA.z1 - 0.3], [0.6, 0, 0], [0.055, 0.1, 0.07], { group: 'feet' }); }
  O.feet = O.blanket.children.slice(1);

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * Math.PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * Math.PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * Math.PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 6; O.sun.shadow.blurSamples = 8; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  // Nacht: Leselampe (Stehlampe) + Mond
  O.lamp = new THREE.PointLight('#ffd9a0', 0, 6, 1.5); O.lamp.position.set(-1.9, 1.5, 1.6); scene.add(O.lamp);
  O.lampShade = scene.getObjectByName('x');
  mergeStatics(statics);
  O.cat = makeCat(); scene.add(O.cat);
  return O;
}
function bowl(outer, inner) {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.1, 0.08, 0.06, 24), outer, [0, 0.03, 0], 0, 1, { group: 'bowl' + outer.uuid });
  add(g, new THREE.CylinderGeometry(0.085, 0.085, 0.01, 24), inner, [0, 0.058, 0], 0, 1, { group: 'bowl' + outer.uuid, cast: false });
  return g;
}

// ---------------- Katze v2 (rot getigert, +z = vorne, Schulterhöhe ~0,24 m) ----------------
// Gesicht, Brust und Streifen sind Textur (keine aufgesetzten Kugeln → keine Falten-Linien im Gesicht).
const CO = '#eea25a', CS = '#cf7a36', CW = '#fbf3e6';
// Kugel-UV: vorne (+z) liegt bei u = 0,25, oben bei v = 1
function bodyTex() {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = CO; g.fillRect(0, 0, w, h);
    // Bauch weiß (unten), Brust weiß (vorne unten)
    const gr = g.createLinearGradient(0, h * 0.6, 0, h); gr.addColorStop(0, 'rgba(251,243,230,0)'); gr.addColorStop(0.4, CW); gr.addColorStop(1, CW); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = CW; g.beginPath(); g.ellipse(w * 0.25, h * 0.66, w * 0.07, h * 0.22, 0, 0, 7); g.fill();
    // Tigerstreifen: quer über den Rücken (ringsum, aber nicht auf Brust/Bauch)
    g.fillStyle = CS;
    for (let i = 0; i < 22; i++) { const x = (i + 0.5) * w / 22; if (Math.abs(x - w * 0.25) < w * 0.07) continue;
      g.beginPath(); g.moveTo(x - 9, 0); g.bezierCurveTo(x + 14, h * 0.18, x - 10, h * 0.36, x + 4, h * 0.56); g.lineTo(x + 11, h * 0.53); g.bezierCurveTo(x - 2, h * 0.36, x + 22, h * 0.18, x + 6, 0); g.closePath(); g.fill(); }
    g.fillStyle = '#c8722f'; g.fillRect(0, 0, w, h * 0.06);   // dunkler Rückenstreifen
  });
}
function headTex() {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = CO; g.fillRect(0, 0, w, h);
    const cx = w * 0.25;
    // Schnauze + Kinn weiß
    g.fillStyle = CW;
    g.beginPath(); g.ellipse(cx, h * 0.66, w * 0.06, h * 0.12, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx - w * 0.032, h * 0.6, w * 0.04, h * 0.075, 0.3, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx + w * 0.032, h * 0.6, w * 0.04, h * 0.075, -0.3, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx, h * 0.8, w * 0.045, h * 0.12, 0, 0, 7); g.fill();
    // Mund (ω) unter der Nase
    g.strokeStyle = '#8a4a2a'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, h * 0.6); g.lineTo(cx, h * 0.645); g.stroke();
    g.beginPath(); g.arc(cx - 12, h * 0.645, 12, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(cx + 12, h * 0.645, 12, 0, Math.PI); g.stroke();
    // "M" auf der Stirn + Streifen über den Kopf
    g.fillStyle = CS;
    for (const dx of [-36, -12, 12, 36]) { g.beginPath(); g.ellipse(cx + dx, h * 0.24 + Math.abs(dx) * 0.25, 7, h * 0.12, dx * 0.006, 0, 7); g.fill(); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(cx + s * (w * 0.11 + k * 22), h * (0.5 + k * 0.03), 26, 6, s * 0.3, 0, 7); g.fill(); }  // Wangenstreifen
    for (let i = 0; i < 9; i++) { const x = cx + w * 0.5 + (i - 4) * 34; g.beginPath(); g.ellipse(((x % w) + w) % w, h * 0.3, 9, h * 0.2, 0, 0, 7); g.fill(); } // Hinterkopf
  });
}
const ringTex = (dark) => canvasTex(64, 64, (g, w, h) => { g.fillStyle = dark ? CS : CO; g.fillRect(0, 0, w, h); });
export function makeCat() {
  const root = new THREE.Group(), G = { group: 'cat' };
  root.rotation.order = 'YXZ';
  const fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: bodyTex() }), headM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: headTex() });
  const orange = mat(CO), white = mat(CW), dark = mat(CS);
  const hip = new THREE.Group(); hip.position.set(0, 0.17, -0.12); root.add(hip);
  const body = new THREE.Group(); hip.add(body);
  // Rumpf: ein langes Ellipsoid, vorne etwas höher (Brust)
  add(body, new THREE.SphereGeometry(1, 32, 22), fur, [0, 0.035, 0.12], [-0.06, 0, 0], [0.078, 0.085, 0.2], G);
  // Hals
  add(body, new THREE.SphereGeometry(1, 20, 14), orange, [0, 0.085, 0.27], [0.6, 0, 0], [0.05, 0.065, 0.055], G);
  const head = new THREE.Group(); head.position.set(0, 0.13, 0.33); body.add(head);
  add(head, new THREE.SphereGeometry(1, 32, 24), headM, [0, 0, 0], 0, [0.068, 0.06, 0.064], G);
  add(head, new THREE.SphereGeometry(0.009, 12, 8), mat('#e88a96'), [0, -0.012, 0.064], 0, [1.25, 0.7, 0.7], G);   // Nase
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.028, 0.01, 0.052); e.rotation.set(0, s * 0.35, s * -0.12); head.add(e);
    add(e, new THREE.SphereGeometry(0.0155, 16, 12), mat('#a6d46a'), [0, 0, 0], 0, [1.25, 0.95, 0.45], G);
    add(e, new THREE.SphereGeometry(0.01, 10, 8), mat('#1f1c22'), [0, 0, 0.004], 0, [0.32, 1.35, 0.5], G);
    add(e, new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [s * 0.004, 0.005, 0.008], 0, 1, { ...G, cast: false });
    eyes.push(e);
  }
  const ears = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.04, 0.045, -0.008); e.rotation.z = -s * 0.32; head.add(e);
    add(e, new THREE.ConeGeometry(0.03, 0.062, 3), orange, [0, 0.028, 0], [0, s * 0.35, 0], [1, 1, 0.55], G);
    add(e, new THREE.ConeGeometry(0.019, 0.042, 3), mat('#f2b8b0'), [0, 0.022, 0.006], [0, s * 0.35, 0], [1, 1, 0.35], G);
    ears.push(e);
  }
  // Schnurrhaare (ohne Outline-Pass)
  const wm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const w = add(head, new THREE.CylinderGeometry(0.0012, 0.0008, 0.07, 4), wm, [s * 0.045, -0.018 + k * 0.006, 0.05], [0, 0, s * (Math.PI / 2 - 0.12 + k * 0.12)], 1, { cast: false, receive: false, noPass: true });
    w.position.x = s * 0.06;
  }
  // Schwanz: 11 Segmente, geringelt, Spitze dunkel
  const tail = []; let par = new THREE.Group(); par.position.set(0, 0.05, -0.06); body.add(par); const tailRoot = par;
  for (let k = 0; k < 11; k++) { const seg = new THREE.Group(); seg.position.set(0, 0, k ? -0.034 : 0); par.add(seg);
    const r = 0.0165 - k * 0.0006, m = k % 2 || k > 8 ? dark : orange;
    add(seg, new THREE.CylinderGeometry(r, r + 0.0006, 0.036, 10), m, [0, 0, -0.017], [Math.PI / 2, 0, 0], 1, G);
    add(seg, new THREE.SphereGeometry(r, 10, 8), m, [0, 0, -0.034], 0, 1, G);
    tail.push(seg); par = seg; }
  // Vorderbeine: kräftiger Oberarm, schlanker Unterarm, Pfote
  const mkFront = (x) => { const l = new THREE.Group(); l.position.set(x, 0.0, 0.25); body.add(l);
    add(l, new THREE.SphereGeometry(1, 14, 10), orange, [0, -0.03, 0], 0, [0.03, 0.06, 0.04], G);
    add(l, new THREE.CylinderGeometry(0.02, 0.017, 0.17, 12).translate(0, -0.085, 0), orange, [0, 0, 0], 0, 1, G);
    add(l, new THREE.SphereGeometry(1, 12, 8), white, [0, -0.17, 0.01], 0, [0.022, 0.014, 0.03], G);
    l.userData = { len: 0.17 }; return l; };
  const front = [-1, 1].map(s => mkFront(s * 0.042));
  // Hinterbeine: Oberschenkel (dick) → Knie, Unterschenkel nach hinten → Sprunggelenk, Mittelfuß nach vorne
  const mkHind = (x) => { const l = new THREE.Group(); l.position.set(x, 0, 0); hip.add(l);
    add(l, new THREE.SphereGeometry(1, 16, 12), fur, [0, -0.025, 0.02], 0, [0.042, 0.07, 0.068], G);
    const shin = new THREE.Group(); shin.position.set(0, -0.06, 0.03); l.add(shin);
    add(shin, new THREE.CylinderGeometry(0.019, 0.015, 0.075, 10).translate(0, -0.0375, 0), orange, [0, 0, 0], 0, 1, G);
    const hock = new THREE.Group(); hock.position.set(0, -0.075, 0); shin.add(hock);
    add(hock, new THREE.CylinderGeometry(0.014, 0.014, 0.05, 10).translate(0, -0.025, 0), orange, [0, 0, 0], 0, 1, G);
    add(hock, new THREE.SphereGeometry(1, 12, 8), white, [0, -0.05, 0.012], 0, [0.021, 0.013, 0.03], G);
    l.userData = { shin, hock }; return l; };
  const hind = [-1, 1].map(s => mkHind(s * 0.048));
  root.userData = { hip, body, head, eyes, ears, tail, tailRoot, front, hind };
  return root;
}
// p: { x, y, z, rot, walk (Phase), amp, run, sit, up, lie, scratch, paw, hang, crouch, head, look, eyes(0 offen..1 zu), tailUp, tailWrap, pitch, tf }
export function poseCat(C, p) {
  const u = C.userData, tf = p.tf || 0;
  C.visible = p.visible !== false;
  const sit = p.sit || 0, up = p.up || 0, lie = p.lie || 0, hang = p.hang || 0, crouch = p.crouch || 0, run = p.run || 0;
  const amp = p.amp || 0, ph = p.walk || 0;
  C.position.set(p.x, p.y || 0, p.z);
  C.rotation.set(-hang * 1.5 + (p.pitch || 0), p.rot || 0, 0);
  const hipY = 0.165 - 0.1 * sit - 0.02 * up - 0.11 * lie - 0.05 * crouch + Math.abs(Math.sin(ph)) * 0.01 * amp * (1 + run);
  u.hip.position.set(0, hipY, -0.12 - 0.02 * sit);
  const bodyPitch = -0.8 * sit - 1.2 * up + 0.08 * crouch + Math.sin(ph * 2) * 0.03 * amp * run;
  u.body.rotation.set(bodyPitch, 0, Math.sin(ph) * 0.03 * amp);
  u.body.scale.set(1 + 0.15 * lie, 1 - 0.15 * lie, 1 - 0.18 * lie - 0.1 * sit + 0.06 * run * amp);
  u.head.rotation.set((p.head || 0) - bodyPitch * (1 - 0.3 * up) * 0.85 + 0.35 * lie + 0.25 * hang, (p.look || 0) + 0.5 * lie, 0.25 * lie);
  const ez = Math.max(p.eyes || 0, lie > 0.5 && p.sleep ? 1 : 0);
  u.eyes.forEach(e => e.scale.set(1, Math.max(0.08, 1 - 0.92 * ez), 1));
  u.ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.x = (p.earsBack || 0) * -0.8 + Math.sin(tf * 3 + i) * 0.03; e.rotation.z = -s * (0.32 + 0.4 * (p.earsBack || 0)); });
  // Vorderbeine
  const shoulderY = hipY + Math.sin(-bodyPitch) * 0.25 * (1 - 0.1 * sit);
  u.front.forEach((l, i) => {
    const s = i ? 1 : -1, sw = Math.sin(ph + (i ? Math.PI : 0)) * (0.45 + 0.35 * run) * amp;
    let rx = -bodyPitch + sw, scl = 1;
    if (sit > 0 || crouch > 0) { const need = Math.max(0.08, shoulderY) / l.userData.len; scl = 1 + (Math.min(1.45, need) - 1) * Math.max(sit, crouch); }
    if (up > 0) rx = rx * (1 - up) + up * (-0.15 - 1.25 * (p.scratch ? (0.5 + 0.5 * Math.sin(tf * 14 + i * Math.PI)) * 0.35 + 0.65 : 1));
    if (p.paw && i === 1) rx = rx * (1 - p.paw) + p.paw * (-1.6 + Math.sin(tf * 9) * 0.25);
    if (hang) rx = rx * (1 - hang) + hang * (-0.75 + s * 0.08 + Math.sin(tf * 2 + i) * 0.05);
    if (lie) { rx = rx * (1 - lie) + lie * -1.45; scl = scl * (1 - lie) + lie * 0.75; }
    l.rotation.set(rx, 0, s * 0.06 * hang);
    l.scale.set(1, scl, 1);
  });
  // Hinterbeine: Stehen = Knie nach vorne, Sprunggelenk nach hinten; Sitzen = alles zusammengefaltet
  u.hind.forEach((l, i) => {
    const s = i ? 1 : -1, sw = Math.sin(ph + (i ? 0 : Math.PI)) * (0.4 + 0.35 * run) * amp;
    let thigh = sw + 0.1, shin = 0.55, hock = -0.6;
    const fold = Math.max(sit, lie);
    thigh = thigh * (1 - fold) + fold * -0.9; shin = shin * (1 - fold) + fold * 2.2; hock = hock * (1 - fold) + fold * -1.3;
    thigh += crouch * -0.3; shin += crouch * 0.6; hock -= crouch * 0.3;
    if (up) { thigh = thigh * (1 - up) + up * 0.9; }
    if (hang) { thigh = thigh * (1 - hang) + hang * 0.35; shin = shin * (1 - hang) + hang * 0.6; hock = hock * (1 - hang) + hang * -0.4; }
    l.rotation.set(thigh, 0, 0); l.userData.shin.rotation.x = shin; l.userData.hock.rotation.x = hock;
  });
  const tu = p.tailUp ?? 0.6, wrap = Math.max(p.tailWrap || 0, lie);
  u.tailRoot.rotation.set(0.4 + tu * 0.9 - 0.4 * wrap - 0.9 * hang - up * 0.3, 0, 0);
  u.tail.forEach((sg, k) => { if (!k) return; const sway = Math.sin(tf * 2.2 - k * 0.6) * 0.1 * (1 - wrap);
    sg.rotation.set(-tu * 0.08 + (k > 6 ? -tu * 0.2 : 0) + (1 - tu) * 0.03 + hang * 0.04, sway + wrap * 0.34, 0); });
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
