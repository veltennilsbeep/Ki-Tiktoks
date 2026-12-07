// Tier-Doku #9 – Hamster: Zimmer im 1. Stock (Puppenhaus-Schnitt), Balkon, Garten/Straße unten.
// Bauten: Laufrad (Achse, Speichen, Lauffläche), Gehege (Wanne, Glaswände, Gitterdeckel), Einstreu in 3 Schichten,
// Futtersuche (Korkröhren, Heu, Papierrollen), 4-Kammer-Haus, Sandbad, Luftmatratze im Flur.
// Einheiten = Meter, Zimmerboden y = 0, Boden draußen y = -3.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);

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
export const WALL_H = 2.6, WT = 0.15, LOW = 0.55, GY = -3.0;
export const ROOM = { x0: -3.5, x1: 3.5, z0: -3.0, z1: 3.0 };
export const WIN = { x0: -1.9, x1: -0.7, y0: 0.85, y1: 2.15 };
export const BDOOR = { x0: 0.0, x1: 1.0, y1: 2.15 };
export const LDOOR = { z0: -1.6, z1: -0.7, h: 2.05 };
export const BAL = { x0: -0.5, x1: 2.5, z0: -3.15, z1: -4.65, par: 0.95 };
export const TREE = { x: -1.6, z: -7.2 };
export const BED = { x0: -3.42, x1: -1.45, z0: -2.95, z1: -1.72 };
export const AIR = { x: -4.2, z: -0.95 };
export const BOX = { x: 0.35, z: -1.25 };
export const DESK = { x0: -1.3, x1: -0.1, z0: -2.95, z1: -2.35, h: 0.74 };
export const CAGE = { x: -0.75, z: -2.6 };
export const GEH = { x0: -1.3, x1: -0.1, z0: -2.93, z1: -2.33, h: 0.75 }, GB = 0.04;
export const WR = 0.15, WCY = 0.19;
export const WHEEL0 = { x: 0.45, z: -1.6 }, WHEEL1 = { x: -0.31, z: -2.6 };
export const NAPF = { x: -0.72, z: -2.47 }, CORK = { x: -0.66, z: -2.84 }, HAY = { x: -0.56, z: -2.48 };
export const ROLLS = [[-0.9, -2.44, 0], [-0.83, -2.52, 0], [-0.74, -2.45, 1]];
export const HOUSE = { x: -1.12, z: -2.76 }, SAND = { x: -1.11, z: -2.46 };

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
  add(scene, new THREE.PlaneGeometry(1.8, 2.5), mat('#d9d2c4'), [ROOM.x0 - 0.92, 0.004, (LDOOR.z0 + LDOOR.z1) / 2], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'hall' });
  addS(statics, boxB(0.12, WALL_H, 2.4), mat('#e9e2f2'), [ROOM.x0 - 1.8, 0, (LDOOR.z0 + LDOOR.z1) / 2], 0, 1, 'hallwall');
  { const hz = (LDOOR.z0 + LDOOR.z1) / 2, hx = ROOM.x0 - 0.9, hm = mat('#e9e2f2');
    for (const dz of [-1.25, 1.25]) addS(statics, boxB(1.8, WALL_H, 0.1), hm, [hx - 0.02, 0, hz + dz], 0, 1, 'hallwall');
    O.hallCeil = add(scene, box(1.86, 0.08, 2.62), new THREE.MeshLambertMaterial({ color: '#f6f2ee', emissive: '#3a3630' }), [hx - 0.02, WALL_H + 0.03, hz], 0, 1, { cast: false, group: 'hallceil' });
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
  // Gardinen (kurz, enden über dem Gehege)
  addS(statics, new THREE.CylinderGeometry(0.018, 0.018, 1.9, 10), mat('#8b8f96'), [(WIN.x0 + WIN.x1) / 2, 2.32, ROOM.z0 + 0.11], [0, 0, Math.PI / 2], 1, 'rod');
  { const curtTex = canvasTex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, '#e9a2a0'); gr.addColorStop(0.5, '#f4c0bc'); gr.addColorStop(1, '#e9a2a0'); g.fillStyle = gr; g.fillRect(x, 0, 64, h); } });
    const curtM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: curtTex, side: THREE.DoubleSide });
    for (const cx of [-2.12, -0.48]) { const geo = new THREE.PlaneGeometry(0.4, 1.3, 8, 8); geo.translate(0, -0.65, 0);
      const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * 0.025); geo.computeVertexNormals();
      add(scene, geo, curtM, [cx, 2.3, ROOM.z0 + 0.13], 0, 1, { group: 'curt' + cx, cast: false }); } }
  // TV-Board + TV, Pflanze, Bild
  addS(statics, boxB(0.4, 0.42, 1.3), mat('#ffffff'), [3.25, 0, 1.45], 0, 1, 'tvb');
  addS(statics, boxB(0.06, 0.62, 1.05), mat('#2b2f38'), [3.32, 0.44, 1.45], 0, 1, 'tv');
  addS(statics, new THREE.CylinderGeometry(0.16, 0.12, 0.32, 16), mat('#c4692d'), [1.45, 0.16, -2.7], 0, 1, 'pot');
  for (let k = 0; k < 7; k++) { const a = k * 0.9; addS(statics, new THREE.SphereGeometry(0.14, 12, 8), mat('#5fa35a'), [1.45 + Math.cos(a) * 0.08, 0.5 + (k % 3) * 0.12, -2.7 + Math.sin(a) * 0.08], 0, [0.7, 1.4, 0.7], 'plant'); }
  addS(statics, box(0.5, 0.4, 0.03), mat('#c99a63'), [2.4, 1.65, ROOM.z0 + 0.015], 0, 1, 'pic'); addS(statics, box(0.42, 0.32, 0.01), mat('#9fd0e8'), [2.4, 1.65, ROOM.z0 + 0.035], 0, 1, 'picI');
  addS(statics, boxB(0.8, 0.5, 0.45), mat('#f4efe6'), [2.6, 0, 2.6], 0, 1, 'dresser'); addS(statics, box(0.3, 0.2, 0.2), mat('#e98aa5'), [2.45, 0.6, 2.6], 0, 1, 'dbox');

  // ================= Bett (hinten links) + Mensch =================
  { const bx = (BED.x0 + BED.x1) / 2, bz = (BED.z0 + BED.z1) / 2, bw = BED.x1 - BED.x0, bd = BED.z1 - BED.z0;
    addS(statics, boxB(bw, 0.28, bd), mat('#b98a52'), [bx, 0.0, bz], 0, 1, 'bedFrame');
    addS(statics, boxB(0.08, 0.8, bd + 0.02), mat('#a87a45'), [BED.x0 + 0.04, 0, bz], 0, 1, 'bedHead');
    addS(statics, boxB(bw - 0.12, 0.16, bd - 0.06), mat('#f7f4ee'), [bx + 0.03, 0.28, bz], 0, 1, 'mattress'); }
  O.pillow = group(scene, [BED.x0 + 0.32, 0.44, (BED.z0 + BED.z1) / 2]);
  add(O.pillow, new THREE.SphereGeometry(1, 20, 12), mat('#ffffff'), [0, 0.05, 0], 0, [0.2, 0.07, 0.36], { group: 'pillow' });
  O.blanket = group(scene, [BED.x0 + 1.15, 0.44, (BED.z0 + BED.z1) / 2]);
  add(O.blanket, boxB(1.4, 0.1, 1.2), mat('#7fb0e0'), [0, 0.002, 0], 0, 1, { group: 'blanket' });
  add(O.blanket, new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#7fb0e0'), [-0.05, 0.1, 0], 0, [0.55, 0.14, 0.26], { group: 'blanket' });
  O.person = group(scene, [0, 0, 0]);
  { const head = group(O.person, [BED.x0 + 0.33, 0.62, (BED.z0 + BED.z1) / 2]); O.personHead = head;
    add(head, new THREE.SphereGeometry(0.11, 22, 16), mat('#f1c7a4'), [0, 0, 0], 0, 1, { group: 'phead' });
    add(head, new THREE.SphereGeometry(0.115, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), mat('#6b4a32'), [-0.015, 0.005, 0], [0, 0, 0.9], 1, { group: 'phead' });
    O.pEyes = [-1, 1].map(s => add(head, new THREE.SphereGeometry(0.016, 10, 8), mat('#1f1c22'), [0.095, 0.035, s * 0.04], 0, 1, { group: 'phead' }));
    O.pFeet = [-1, 1].map(s => add(O.person, new THREE.SphereGeometry(1, 14, 10), mat('#f1c7a4'), [BED.x1 - 0.1, 0.5, (BED.z0 + BED.z1) / 2 + s * 0.12], [0, 0, -0.5], [0.07, 0.1, 0.055], { group: 'pfeet' })); }
  // Luftmatratze im Flur (pustet sich auf)
  O.airbed = group(scene, [AIR.x, 0.006, AIR.z]);
  { const g = new THREE.BoxGeometry(0.8, 0.2, 1.9, 1, 1, 1); g.translate(0, 0.1, 0);
    add(O.airbed, g, mat('#4f8fd6'), [0, 0, 0], 0, 1, { group: 'air' });
    for (let k = 0; k < 6; k++) add(O.airbed, box(0.76, 0.012, 0.02), mat('#3f78bd'), [0, 0.203, -0.8 + k * 0.32], 0, 1, { group: 'airR', cast: false });
    add(O.airbed, new THREE.SphereGeometry(1, 16, 10), mat('#4f8fd6'), [0, 0.16, -0.72], 0, [0.32, 0.09, 0.15], { group: 'airP' }); }

  // ================= Transport-Karton (Intro) =================
  O.box = group(scene, [BOX.x, 0.004, BOX.z], [0, 0.35, 0]);
  { const bw = 0.32, bd = 0.24, bh = 0.13, t = 0.008, kc = mat('#c9a06a'), ki = mat('#a9824f');
    add(O.box, boxB(bw, t, bd), ki, [0, 0, 0], 0, 1, { group: 'box' });
    add(O.box, boxB(bw, bh, t), kc, [0, 0, bd / 2 - t / 2], 0, 1, { group: 'box' }); add(O.box, boxB(bw, bh, t), kc, [0, 0, -bd / 2 + t / 2], 0, 1, { group: 'box' });
    add(O.box, boxB(t, bh, bd - 2 * t - 0.002), kc, [bw / 2 - t / 2, 0, 0], 0, 1, { group: 'box' }); add(O.box, boxB(t, bh, bd - 2 * t - 0.002), kc, [-bw / 2 + t / 2, 0, 0], 0, 1, { group: 'box' });
    for (const [x, y] of [[-0.1, 0.07], [-0.04, 0.09], [0.04, 0.07], [0.1, 0.09]]) add(O.box, new THREE.CircleGeometry(0.009, 12), mat('#3b2f25'), [x, y, bd / 2 + 0.005], 0, 1, { group: 'boxH', cast: false });
    O.boxFlaps = [];
    for (const [px, pz, ry, w] of [[0, bd / 2, 0, bw], [0, -bd / 2, Math.PI, bw], [bw / 2, 0, Math.PI / 2, bd], [-bw / 2, 0, -Math.PI / 2, bd]]) {
      const hinge = group(O.box, [px, bh, pz], [0, ry, 0]); const f = group(hinge, [0, 0, 0]);
      add(f, box(w - 0.004, t, 0.1), kc, [0, t / 2, -0.05], 0, 1, { group: 'flap' + O.boxFlaps.length }); O.boxFlaps.push(f); } }

  // ================= Schreibtisch + Zoohandel-Käfig =================
  O.desk = group(scene, [(DESK.x0 + DESK.x1) / 2, 0, (DESK.z0 + DESK.z1) / 2]);
  { const dw = DESK.x1 - DESK.x0, dd = DESK.z1 - DESK.z0, wm = mat('#ffffff'), lm = mat('#8b8f96');
    add(O.desk, boxB(dw, 0.035, dd), wm, [0, DESK.h - 0.035, 0], 0, 1, { group: 'desk' });
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(O.desk, boxB(0.04, DESK.h - 0.035, 0.04), lm, [x * (dw / 2 - 0.05), 0, z * (dd / 2 - 0.05)], 0, 1, { group: 'deskL' });
    add(O.desk, boxB(0.32, 0.02, 0.22), mat('#3f4450'), [0.38, DESK.h, 0.02], 0, 1, { group: 'laptop' });
    add(O.desk, box(0.32, 0.22, 0.015), mat('#3f4450'), [0.38, DESK.h + 0.11, -0.1], [-0.25, 0, 0], 1, { group: 'laptop' });
    add(O.desk, new THREE.CylinderGeometry(0.04, 0.035, 0.1, 14), mat('#e0574b'), [-0.48, DESK.h + 0.05, -0.12], 0, 1, { group: 'mug' }); }
  O.cage = group(scene, [CAGE.x, DESK.h + 0.004, CAGE.z]);
  { const cw = 0.46, cd = 0.28, bh = 0.08, wh = 0.2, bar = mat('#e9ecef');
    add(O.cage, boxB(cw, bh, cd), mat('#4fb0c6'), [0, 0, 0], 0, 1, { group: 'cageB' });
    add(O.cage, box(cw - 0.03, 0.01, cd - 0.03), mat('#f2e4c4'), [0, bh - 0.02, 0], 0, 1, { group: 'cageS', cast: false });
    const top = bh + wh;
    for (let x = -cw / 2 + 0.005; x <= cw / 2; x += 0.0575) for (const z of [-cd / 2 + 0.004, cd / 2 - 0.004]) add(O.cage, boxB(0.008, wh, 0.008), bar, [x, bh, z], 0, 1, { group: 'cageW' });
    for (let z = -cd / 2 + 0.06; z < cd / 2 - 0.03; z += 0.0575) for (const x of [-cw / 2 + 0.004, cw / 2 - 0.004]) add(O.cage, boxB(0.008, wh, 0.008), bar, [x, bh, z], 0, 1, { group: 'cageW' });
    for (const z of [-cd / 2 + 0.004, cd / 2 - 0.004]) add(O.cage, box(cw, 0.01, 0.012), bar, [0, top, z], 0, 1, { group: 'cageW' });
    for (const x of [-cw / 2 + 0.004, cw / 2 - 0.004]) add(O.cage, box(0.012, 0.012, cd), bar, [x, top + 0.002, 0], 0, 1, { group: 'cageW' });
    for (let x = -cw / 2 + 0.06; x < cw / 2 - 0.03; x += 0.0575) add(O.cage, box(0.008, 0.008, cd), bar, [x, top + 0.004, 0], 0, 1, { group: 'cageW' });
    // Mini-Laufrad (14 cm) im Käfig
    O.miniWheel = group(O.cage, [0.1, bh - 0.01 + 0.105, 0.0]);
    add(O.cage, boxB(0.012, 0.105, 0.012), mat('#8b8f96'), [0.1, bh - 0.01, -0.062], 0, 1, { group: 'mwS' });
    const rimG = new THREE.CylinderGeometry(0.1, 0.1, 0.1, 36, 1, true); rimG.rotateX(Math.PI / 2);
    add(O.miniWheel, rimG, mat('#f2c14e', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'mw' });
    add(O.miniWheel, new THREE.CircleGeometry(0.1, 36), mat('#e6ad2f', { side: THREE.DoubleSide }), [0, 0, -0.05], 0, 1, { group: 'mw' });
    add(O.cage, boxB(0.1, 0.06, 0.08), mat('#e98aa5'), [-0.15, bh - 0.01, 0.0], 0, 1, { group: 'mHouse' }); }

  // ================= Großes Laufrad (30 cm) =================
  O.wheel = group(scene, [WHEEL0.x, 0, WHEEL0.z]);
  { const R = WR, D = 0.11, steel = mat('#8b8f96');
    O.wStand = add(O.wheel, boxB(0.14, 0.012, 0.13), mat('#e0574b'), [0, 0, -0.035], 0, 1, { group: 'wStand' });
    O.wPost = add(O.wheel, boxB(0.025, WCY, 0.02), mat('#e0574b'), [0, 0.012, -0.085], 0, 1, { group: 'wPost' });
    O.wSpin = group(O.wheel, [0, WCY, 0]);
    O.wHub = add(O.wSpin, new THREE.CylinderGeometry(0.018, 0.018, 0.05, 14), steel, [0, 0, -0.06], [Math.PI / 2, 0, 0], 1, { group: 'wHub' });
    O.wBack = add(O.wSpin, new THREE.CircleGeometry(R, 40), mat('#9fd0e8', { side: THREE.DoubleSide }), [0, 0, -D / 2], 0, 1, { group: 'wBack' });
    O.wSpokes = []; for (let k = 0; k < 6; k++) { const s = group(O.wSpin, [0, 0, -D / 2 + 0.006], [0, 0, k * Math.PI / 3]); add(s, box(0.022, R - 0.01, 0.008), mat('#ffffff'), [0, (R - 0.01) / 2, 0], 0, 1, { group: 'wSpoke' }); O.wSpokes.push(s); }
    O.wRim = []; const n = 28;
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, s = group(O.wSpin, [0, 0, 0], [0, 0, a]);
      add(s, box(2 * Math.PI * R / n + 0.003, 0.008, D), mat('#4f8fd6'), [0, -R, 0], 0, 1, { group: 'wRim' }); O.wRim.push(s); }
    O.wLip = add(O.wSpin, new THREE.TorusGeometry(R, 0.006, 6, 48), mat('#3f78bd'), [0, 0, D / 2], 0, 1, { group: 'wRim' }); }

  // ================= Gehege =================
  O.geh = group(scene, [0, 0, 0]);
  { const { x0, x1, z0, z1, h } = GEH, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, B = GB;
    O.gBase = add(scene, boxB(w + 0.02, B, d + 0.02), mat('#d3a46a'), [cx, 0.003, cz], 0, 1, { group: 'gBase' });
    const glass = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(512, 256, (g, W2, H2) => { g.clearRect(0, 0, W2, H2); g.fillStyle = 'rgba(255,255,255,0.55)';
      for (const [x, w] of [[70, 34], [130, 12], [330, 26]]) { g.beginPath(); g.moveTo(x, H2); g.lineTo(x + w, H2); g.lineTo(x + w + 120, 0); g.lineTo(x + 120, 0); g.closePath(); g.fill(); } }) });
    const alu = mat('#c3c8cf');
    O.gPanes = [];
    const pane = (pw, pos, ry) => { const g = new THREE.PlaneGeometry(pw, h - B - 0.01); g.translate(0, (h - B - 0.01) / 2, 0); const m = add(scene, g, glass, pos, [0, ry, 0], 1, { group: 'glass', cast: false, noPass: true }); m.userData.home = pos[1]; O.gPanes.push(m); return m; };
    pane(w - 0.02, [cx, B + 0.003, z1], 0); pane(w - 0.02, [cx, B + 0.003, z0], 0); pane(d - 0.02, [x0, B + 0.003, cz], Math.PI / 2); pane(d - 0.02, [x1, B + 0.003, cz], Math.PI / 2);
    O.gStrips = [[w - 0.02, [cx, 0, z1], 0], [w - 0.02, [cx, 0, z0], 0], [d - 0.02, [x0, 0, cz], Math.PI / 2], [d - 0.02, [x1, 0, cz], Math.PI / 2]].map(([pw, pos, ry], k) => add(scene, box(pw, 0.012, 0.014), mat('#9fd0e8'), pos, [0, ry, 0], 1, { group: 'gStrip' + k, cast: false }));
    O.gPosts = [];
    for (const [x, z] of [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]) { const m = add(scene, boxB(0.022, h - B, 0.022), alu, [x, B + 0.003, z], 0, 1, { group: 'gPost' + x + z }); O.gPosts.push(m); }
    O.gRails = [add(scene, box(w, 0.016, 0.018), alu, [cx, B + 0.012, z1], 0, 1, { group: 'gRailF' }), add(scene, box(w - 0.004, 0.016, 0.018), alu, [cx, B + 0.014, z0], 0, 1, { group: 'gRailB' }),
      add(scene, box(0.018, 0.016, d - 0.004), alu, [x0, B + 0.016, cz], 0, 1, { group: 'gRailL' }), add(scene, box(0.018, 0.016, d - 0.006), alu, [x1, B + 0.018, cz], 0, 1, { group: 'gRailR' })];
    O.lid = group(scene, [cx, h + 0.006, cz]);
    add(O.lid, box(w + 0.03, 0.014, 0.024), alu, [0, 0, d / 2], 0, 1, { group: 'lid' }); add(O.lid, box(w + 0.03, 0.014, 0.024), alu, [0, 0, -d / 2], 0, 1, { group: 'lid' });
    add(O.lid, box(0.024, 0.016, d + 0.03), alu, [w / 2, 0.001, 0], 0, 1, { group: 'lid' }); add(O.lid, box(0.024, 0.016, d + 0.03), alu, [-w / 2, 0.001, 0], 0, 1, { group: 'lid' });
    for (let x = -w / 2 + 0.08; x < w / 2 - 0.04; x += 0.08) add(O.lid, box(0.01, 0.01, d), mat('#e9ecef'), [x, 0.002, 0], 0, 1, { group: 'lid' });
    // Einstreu: 3 Schichten à 10 cm
    O.bedding = [];
    const bc = ['#f4e6c3', '#ead4a4', '#f1dfb6'];
    const strawTex = c => canvasTex(256, 256, (g, W2, H2) => { g.fillStyle = c; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(180,140,80,0.22)' : 'rgba(255,255,255,0.3)'; g.save(); g.translate(Math.random() * W2, Math.random() * H2); g.rotate(Math.random() * 3); g.fillRect(-9, -2, 18, 4); g.restore(); } }, [3, 1]);
    for (let k = 0; k < 3; k++) { const m = add(scene, boxB(w - 0.026, 0.1, d - 0.026), new THREE.MeshLambertMaterial({ color: '#ffffff', map: strawTex(bc[k]) }), [cx, B + 0.003 + k * 0.1, cz], 0, 1, { group: 'bedd' + k }); m.userData.y = B + 0.003 + k * 0.1; O.bedding.push(m); }
    // Gänge an der Frontscheibe (Decal, 5 mm vor der Einstreu)
    O.tunnels = add(scene, new THREE.PlaneGeometry(w - 0.04, 0.29), new THREE.MeshLambertMaterial({ transparent: true, map: canvasTex(1024, 256, (g, W2, H2) => {
      g.clearRect(0, 0, W2, H2); g.strokeStyle = '#8a6136'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 34;
      g.beginPath(); g.moveTo(130, 0); g.bezierCurveTo(140, 80, 260, 110, 330, 140); g.lineTo(520, 150); g.bezierCurveTo(600, 150, 640, 90, 700, 60); g.lineTo(760, 0); g.stroke();
      g.beginPath(); g.moveTo(520, 150); g.bezierCurveTo(540, 210, 620, 220, 700, 205); g.stroke();
      g.fillStyle = '#8a6136'; g.beginPath(); g.ellipse(760, 200, 95, 58, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(300, 150, 60, 34, 0, 0, 7); g.fill();
      g.fillStyle = '#5a3d22'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(700 + Math.random() * 120, 200 + Math.random() * 28 - 6, 9, 6, Math.random() * 3, 0, 7); g.fill(); }
      g.fillStyle = '#9fc46a'; for (let i = 0; i < 10; i++) { g.beginPath(); g.ellipse(720 + Math.random() * 90, 196 + Math.random() * 22, 7, 5, Math.random() * 3, 0, 7); g.fill(); }
    }) }), [cx, B + 0.003 + 0.15, z1 - 0.008], 0, 1, { group: 'tunnels', cast: false, noPass: true });
    // Napf
    O.napf = group(scene, [NAPF.x, 0, NAPF.z]);
    add(O.napf, new THREE.CylinderGeometry(0.05, 0.04, 0.03, 20), mat('#e98aa5'), [0, 0.015, 0], 0, 1, { group: 'napf' });
    O.napfFood = add(O.napf, new THREE.CylinderGeometry(0.042, 0.042, 0.006, 20), mat('#c4934f'), [0, 0.027, 0], 0, 1, { group: 'napfF', cast: false });
    // Futtersuche: Korkröhren, Heu, Papierrollen, Körner
    const cork = canvasTex(128, 128, (g, W2, H2) => { g.fillStyle = '#a0703f'; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#7d5530' : '#b98a52'; g.fillRect(Math.random() * W2, Math.random() * H2, 10, 5); } });
    O.corks = [0, 1].map(k => { const gq = group(scene, [CORK.x + k * 0.03, 0, CORK.z + k * 0.11]); const m = add(gq, new THREE.CylinderGeometry(0.045, 0.045, 0.2, 18, 1, true), new THREE.MeshLambertMaterial({ map: cork, side: THREE.DoubleSide }), [0, 0.045, 0], [0, 0, Math.PI / 2], 1, { group: 'cork' + k }); return gq; });
    O.hay = group(scene, [HAY.x, 0, HAY.z]);
    { const R2 = rng(5); for (let i = 0; i < 46; i++) { const a = R2() * 6.28, r = R2() * 0.07; add(O.hay, box(0.11, 0.006, 0.008), mat(i % 3 ? '#d9c26a' : '#b9a24f'), [Math.cos(a) * r, 0.008 + R2() * 0.05 * (1 - r / 0.08), Math.sin(a) * r], [R2() * 0.6 - 0.3, R2() * 3.1, R2() * 0.6 - 0.3], 1, { group: 'hay', cast: false }); } }
    O.rolls = ROLLS.map(([x, z, lying], k) => { const gq = group(scene, [x, 0, z]); add(gq, new THREE.CylinderGeometry(0.042, 0.042, 0.1, 18, 1, true), mat('#f4efe6', { side: THREE.DoubleSide }), [0, lying ? 0.042 : 0.05, 0], lying ? [0, 0, Math.PI / 2] : [0, 0, 0], 1, { group: 'roll' + k }); return gq; });
    O.seeds = []; { const R2 = rng(9); for (let i = 0; i < 16; i++) { const m = add(scene, new THREE.SphereGeometry(0.008, 8, 6), mat(i % 3 ? '#c4934f' : '#7d9c4a'), [x0 + 0.4 + R2() * 0.45, 0, z0 + 0.12 + R2() * 0.42], 0, [1, 0.6, 1.4], { group: 'seed', cast: false }); m.userData.home = m.position.clone(); O.seeds.push(m); } }
    // Haus mit 4 Kammern (ohne Boden)
    O.house = group(scene, [HOUSE.x, 0, HOUSE.z]);
    { const hw = 0.32, hd = 0.22, hh = 0.13, t = 0.012, wd = mat('#e8c38e'), wd2 = mat('#d9ab6e');
      O.hWalls = [];
      const wall = (geo, m, pos) => { const mm = add(O.house, geo, m, pos, 0, 1, { group: 'hWall' + O.hWalls.length }); O.hWalls.push(mm); return mm; };
      wall(wallGeo(-hw / 2, hw / 2, hh, t, [[-0.128, 0.0001, -0.025, 0.09], [0.025, 0.0001, 0.128, 0.09]]), wd, [0, 0, hd / 2 - t]);
      wall(boxB(hw, hh, t), wd, [0, 0, -hd / 2 + t / 2]);
      wall(boxB(t, hh, hd - 2 * t - 0.002), wd, [-hw / 2 + t / 2, 0, 0]);
      wall(boxB(t, hh, hd - 2 * t - 0.002), wd, [hw / 2 - t / 2, 0, 0]);
      O.hInner = [add(O.house, boxB(t, hh - 0.012, hd - 2 * t - 0.004), wd2, [0, 0, 0], 0, 1, { group: 'hIn0' }), add(O.house, boxB(hw - 2 * t - 0.004, hh - 0.016, t), wd2, [0, 0, 0], 0, 1, { group: 'hIn1' })];
      O.hRoof = group(O.house, [0, hh, 0]); add(O.hRoof, box(hw + 0.04, 0.016, hd + 0.04), mat('#c4692d'), [0, 0.008, 0], 0, 1, { group: 'hRoof' });
      O.hTag = group(O.house, [hw / 2 + 0.02, hh + 0.05, hd / 2]); add(O.hTag, box(0.07, 0.045, 0.004), mat('#ffffff'), [0, 0, 0], [0, -0.3, 0.15], 1, { group: 'hTag' }); }
    // Sandbad
    O.sbowl = group(scene, [SAND.x, 0, SAND.z]);
    add(O.sbowl, new THREE.CylinderGeometry(0.095, 0.08, 0.045, 26, 1, true), mat('#9fd0e8', { side: THREE.DoubleSide }), [0, 0.0225, 0], 0, 1, { group: 'sbowl' });
    add(O.sbowl, new THREE.CylinderGeometry(0.08, 0.08, 0.006, 26), mat('#9fd0e8'), [0, 0.003, 0], 0, 1, { group: 'sbowl' });
    O.sandFill = add(O.sbowl, new THREE.CylinderGeometry(0.088, 0.08, 0.03, 26), mat('#f2dcae'), [0, 0.006, 0], 0, 1, { group: 'sfill', cast: false }); O.sandFill.geometry.translate(0, 0.015, 0);
    O.sandStream = add(O.sbowl, new THREE.CylinderGeometry(0.004, 0.007, 0.3, 8), mat('#f2dcae'), [0, 0.19, 0], 0, 1, { group: 'sstream', cast: false }); }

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
  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * Math.PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * Math.PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * Math.PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 6; O.sun.shadow.blurSamples = 8; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  // Nacht: Leselampe (Stehlampe) + Mond
  O.lamp = new THREE.PointLight('#ffd9a0', 0, 6, 1.5); O.lamp.position.set(-1.9, 1.5, 1.6); scene.add(O.lamp);
  mergeStatics(statics);
  O.ham = makeHamster(); scene.add(O.ham);
  return O;
}

// ---------------- Hamster (Goldhamster, +z = vorne, Länge ~16 cm) ----------------
const HG = '#e9a560', HC = '#fbf0dc', HD = '#c98742';
function hamTex() {   // Kugel-UV: vorne (+z) bei u = 0,25; oben v = 1
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = HG; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, h * 0.45, 0, h); gr.addColorStop(0, 'rgba(251,240,220,0)'); gr.addColorStop(0.35, HC); gr.addColorStop(1, HC); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(201,135,66,0.55)'; g.fillRect(0, 0, w, h * 0.12);
  });
}
function headTexH() {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = HG; g.fillRect(0, 0, w, h);
    const cx = w * 0.25;
    g.fillStyle = HC; g.beginPath(); g.ellipse(cx, h * 0.68, w * 0.12, h * 0.3, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx, h * 0.98, w * 0.5, h * 0.12, 0, 0, 7); g.fill();
    g.fillStyle = HD; g.beginPath(); g.ellipse(cx, h * 0.3, w * 0.025, h * 0.12, 0, 0, 7); g.fill();
    g.strokeStyle = '#8a4a2a'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, h * 0.6); g.lineTo(cx, h * 0.655); g.stroke();
    g.beginPath(); g.arc(cx - 8, h * 0.655, 8, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(cx + 8, h * 0.655, 8, 0, Math.PI); g.stroke();
  });
}
export function makeHamster() {
  const root = new THREE.Group(), G = { group: 'ham' };
  const fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: hamTex() }), headM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: headTexH() });
  const gold = mat(HG), cream = mat(HC), pink = mat('#f0a8a8');
  const body = new THREE.Group(); body.position.set(0, 0.05, 0); root.add(body);
  const rear = new THREE.Group(); body.add(rear); const front = new THREE.Group(); body.add(front);
  add(rear, new THREE.SphereGeometry(1, 28, 20), fur, [0, 0.0, -0.028], 0, [0.056, 0.05, 0.062], G);
  add(front, new THREE.SphereGeometry(1, 28, 20), fur, [0, 0.004, 0.022], 0, [0.05, 0.046, 0.055], G);
  const head = new THREE.Group(); head.position.set(0, 0.022, 0.062); front.add(head);
  add(head, new THREE.SphereGeometry(1, 28, 20), headM, [0, 0, 0], 0, [0.043, 0.04, 0.044], G);
  add(head, new THREE.SphereGeometry(0.0085, 12, 8), mat('#e57f8f'), [0, -0.004, 0.044], 0, [1.2, 0.8, 0.8], G);
  const cheeks = [-1, 1].map(s => add(head, new THREE.SphereGeometry(1, 18, 14), cream, [s * 0.026, -0.013, 0.018], 0, [0.02, 0.018, 0.022], G));
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.025, 0.012, 0.031); e.rotation.y = s * 0.55; head.add(e);
    add(e, new THREE.SphereGeometry(0.0105, 14, 10), mat('#16141a'), [0, 0, 0], 0, [1, 1.05, 0.6], G);
    add(e, new THREE.SphereGeometry(0.0032, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [s * 0.002, 0.004, 0.006], 0, 1, { ...G, cast: false }); eyes.push(e); }
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.027, 0.036, -0.006); e.rotation.set(-0.2, 0, -s * 0.35); head.add(e);
    add(e, new THREE.SphereGeometry(1, 16, 12), gold, [0, 0.008, 0], 0, [0.014, 0.016, 0.006], G);
    add(e, new THREE.SphereGeometry(1, 16, 12), mat('#f2b8b0'), [0, 0.008, 0.004], 0, [0.009, 0.011, 0.003], G); }
  const wm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) add(head, new THREE.CylinderGeometry(0.0007, 0.0005, 0.04, 4), wm, [s * 0.03, -0.006 + k * 0.005, 0.036], [0, 0, s * (Math.PI / 2 - 0.1 + k * 0.2)], 1, { cast: false, receive: false, noPass: true });
  const legs = [];
  const leg = (par, x, z, f) => { const l = new THREE.Group(); l.position.set(x, -0.02, z); par.add(l);
    add(l, new THREE.SphereGeometry(1, 12, 8), cream, [0, -0.014, 0], 0, [0.012, 0.02, 0.013], G);
    add(l, new THREE.SphereGeometry(1, 10, 8), pink, [0, -0.03, 0.006], 0, [0.011, 0.005, 0.014], G); l.userData.front = f; legs.push(l); return l; };
  leg(front, -0.026, 0.045, 1); leg(front, 0.026, 0.045, 1); leg(rear, -0.034, -0.045, 0); leg(rear, 0.034, -0.045, 0);
  add(rear, new THREE.SphereGeometry(0.009, 10, 8), mat(HD), [0, 0.006, -0.088], 0, 1, G);
  root.userData = { body, rear, front, head, cheeks, eyes, legs };
  return root;
}
// p: { x, y, z, rot, tf, run(0..1), walk(Phase), up, sleep, cheeks, bend, roll, dig, head, look, peek, show, scale }
export function poseHamster(H, p) {
  const u = H.userData, tf = p.tf || 0;
  H.visible = p.show !== 0;
  H.position.set(p.x, p.y || 0, p.z);
  H.rotation.set(0, p.rot || 0, (p.roll || 0) * Math.sin(tf * 4.5) * 0.6);
  H.scale.setScalar(p.scale || 1);
  const run = p.run || 0, up = p.up || 0, sl = p.sleep || 0, ph = p.walk || 0, bend = p.bend || 0;
  u.body.position.y = 0.05 + Math.abs(Math.sin(ph)) * 0.008 * run + up * 0.035 - sl * 0.012;
  u.body.rotation.set(-up * 1.15, 0, 0);
  u.body.scale.set(1 + sl * 0.12, 1 - sl * 0.12, 1 - sl * 0.18 + Math.sin(ph * 2) * 0.04 * run);
  u.rear.rotation.x = bend * 0.5 + up * 0.25; u.front.rotation.x = -bend * 0.5;
  u.rear.position.y = bend * 0.012; u.front.position.y = bend * 0.006;
  u.head.rotation.set((p.head || 0) + up * 0.95 - bend * 0.2 + sl * 0.5 + Math.sin(tf * 9) * 0.03 * (p.sniff || 0), (p.look || 0) + sl * 0.3, 0);
  const ch = p.cheeks || 0; u.cheeks.forEach(c => c.scale.set(0.02 + 0.026 * ch, 0.018 + 0.02 * ch, 0.022 + 0.02 * ch));
  const ez = Math.max(sl > 0.5 ? 1 : 0, p.blink || 0);
  u.eyes.forEach(e => e.scale.set(1, Math.max(0.1, 1 - 0.9 * ez), 1));
  u.legs.forEach((l, i) => { const sw = Math.sin(ph + (i % 2 ? Math.PI : 0) + (l.userData.front ? 0 : Math.PI / 2)) * 0.9 * run;
    let rx = sw; if (l.userData.front && up) rx = rx * (1 - up) + up * (-0.6 + Math.sin(tf * 16 + i * 2) * 0.5 * (p.scratch || 0));
    if (l.userData.front && p.dig) rx += Math.sin(tf * 22 + i * 2) * 0.7 * p.dig;
    l.rotation.set(rx - sl * 0.6, 0, 0); l.visible = sl < 0.7; });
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
