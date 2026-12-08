// Tier-Doku #10 – Wellensittich: Zimmer im 1. Stock (Puppenhaus-Schnitt), Balkon, Garten/Straße unten.
// Bauten: Voliere (Wanne, Gitterwände, Dach), Flugzimmer (Aufkleber, Kabelkanal, Landeplatz auf dem Schrank),
// Äste + Kletterbaum, Futterstation (Kolbenhirse, Gräser, Papier), Badestelle, Vogellampe.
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
export const DESK = { x0: -1.3, x1: -0.1, z0: -2.95, z1: -2.35, h: 0.74 };
export const CAGE = { x: -0.75, z: -2.64, w: 0.44, d: 0.26, bh: 0.05, wh: 0.32 };   // kleiner Zoohandel-Käfig
export const CPERCH = { y: 0.74 + 0.004 + 0.05 + 0.13, z: -2.64 };                    // Plastikstange im Käfig
export const BOX = { x: -0.3, z: -2.62 };                                             // Transportbox auf dem Tisch
export const V = { x0: 1.2, x1: 2.3, z0: -2.92, z1: -2.3, yb: 0.30, y0: 0.40, y1: 1.90 };   // Voliere
export const VP1 = { y: 0.86, z: -2.62 }, VP2 = { y: 1.36, z: -2.56 };                // Plastikstangen in der Voliere
export const NAPF = { x: 2.1, z: -2.44 }, BATH = { x: 1.55, z: -2.56 };
export const MILLET = { x: 1.98, z: -2.66 };
export const WARD = { x0: 3.0, x1: 3.48, z0: -2.0, z1: -0.8, h: 2.0 };                 // Schrank rechts
export const LAND = { x: 3.2, z: -1.4 };                                              // Landeplatz auf dem Schrank
export const KT = { x: 2.45, z: -1.45 };                                              // Kletterbaum
export const LAMP = { y: 2.08, z: -2.62 };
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
  const fr = mat('#ffffff'), glass = new THREE.MeshLambertMaterial({ color: '#cfe8f6', transparent: true, opacity: 0.12 });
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
  add(O.bdoor, new THREE.PlaneGeometry(dw - 0.1, dh - 0.12), glass, [dw / 2, dh / 2, 0], 0, 1, { group: 'bdoorG', cast: false, noPass: true });  // Gardinen (kurz, enden über dem Käfig)
  addS(statics, new THREE.CylinderGeometry(0.018, 0.018, 1.9, 10), mat('#8b8f96'), [(WIN.x0 + WIN.x1) / 2, 2.32, ROOM.z0 + 0.11], [0, 0, Math.PI / 2], 1, 'rod');
  { const curtTex = canvasTex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, '#e9a2a0'); gr.addColorStop(0.5, '#f4c0bc'); gr.addColorStop(1, '#e9a2a0'); g.fillStyle = gr; g.fillRect(x, 0, 64, h); } });
    const curtM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: curtTex, side: THREE.DoubleSide });
    for (const cx of [-2.12, -0.48]) { const geo = new THREE.PlaneGeometry(0.4, 1.2, 8, 8); geo.translate(0, -0.6, 0);
      const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * 0.025); geo.computeVertexNormals();
      add(scene, geo, curtM, [cx, 2.3, ROOM.z0 + 0.13], 0, 1, { group: 'curt' + cx, cast: false }); } }
  // TV-Board + TV, Pflanze, Kommode
  addS(statics, boxB(0.4, 0.42, 1.3), mat('#ffffff'), [3.25, 0, 1.45], 0, 1, 'tvb');
  addS(statics, boxB(0.06, 0.62, 1.05), mat('#2b2f38'), [3.32, 0.44, 1.45], 0, 1, 'tv');
  addS(statics, new THREE.CylinderGeometry(0.16, 0.12, 0.32, 16), mat('#c4692d'), [2.95, 0.16, -2.65], 0, 1, 'pot');
  for (let k = 0; k < 7; k++) { const a = k * 0.9; addS(statics, new THREE.SphereGeometry(0.14, 12, 8), mat('#5fa35a'), [2.95 + Math.cos(a) * 0.08, 0.5 + (k % 3) * 0.12, -2.65 + Math.sin(a) * 0.08], 0, [0.7, 1.4, 0.7], 'plant'); }
  addS(statics, boxB(0.8, 0.5, 0.45), mat('#f4efe6'), [2.6, 0, 2.6], 0, 1, 'dresser'); addS(statics, box(0.3, 0.2, 0.2), mat('#e98aa5'), [2.45, 0.6, 2.6], 0, 1, 'dbox');
  // Sofa vorne links (Zimmer bewohnt)
  addS(statics, boxB(1.7, 0.42, 0.8), mat('#7fb0e0'), [-2.4, 0, 2.45], 0, 1, 'sofa'); addS(statics, boxB(1.7, 0.4, 0.2), mat('#6f9fd0'), [-2.4, 0.42, 2.75], 0, 1, 'sofaB');
  for (const x of [-3.2, -1.6]) addS(statics, boxB(0.16, 0.25, 0.8), mat('#6f9fd0'), [x, 0.42, 2.45], 0, 1, 'sofaA');
  add(scene, new THREE.PlaneGeometry(1.6, 1.1), mat('#f2c14e'), [-2.3, 0.006, 1.4], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'rug2' });
  // Bett hinten links (ordentlich gemacht)
  { const bx = (BED.x0 + BED.x1) / 2, bz = (BED.z0 + BED.z1) / 2, bw = BED.x1 - BED.x0, bd = BED.z1 - BED.z0;
    addS(statics, boxB(bw, 0.28, bd), mat('#b98a52'), [bx, 0.0, bz], 0, 1, 'bedFrame');
    addS(statics, boxB(0.08, 0.8, bd + 0.02), mat('#a87a45'), [BED.x0 + 0.04, 0, bz], 0, 1, 'bedHead');
    addS(statics, boxB(bw - 0.12, 0.16, bd - 0.06), mat('#f7f4ee'), [bx + 0.03, 0.28, bz], 0, 1, 'mattress');
    addS(statics, new THREE.SphereGeometry(1, 20, 12), mat('#ffffff'), [BED.x0 + 0.32, 0.49, bz], 0, [0.2, 0.07, 0.36], 'pillow');
    addS(statics, boxB(1.4, 0.06, bd - 0.02), mat('#7fb0e0'), [BED.x0 + 1.15, 0.442, bz], 0, 1, 'blanket'); }

  // ================= Schreibtisch + kleiner Käfig + Transportbox =================
  { const dw = DESK.x1 - DESK.x0, dd = DESK.z1 - DESK.z0, wm = mat('#ffffff'), lm = mat('#8b8f96'), cx = (DESK.x0 + DESK.x1) / 2, cz = (DESK.z0 + DESK.z1) / 2;
    addS(statics, boxB(dw, 0.035, dd), wm, [cx, DESK.h - 0.035, cz], 0, 1, 'desk');
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) addS(statics, boxB(0.04, DESK.h - 0.035, 0.04), lm, [cx + x * (dw / 2 - 0.05), 0, cz + z * (dd / 2 - 0.05)], 0, 1, 'deskL');
    addS(statics, new THREE.CylinderGeometry(0.04, 0.035, 0.1, 14), mat('#e0574b'), [-1.18, DESK.h + 0.05, -2.5], 0, 1, 'mug'); }
  O.cage = group(scene, [CAGE.x, DESK.h + 0.004, CAGE.z]);
  { const { w: cw, d: cd, bh, wh } = CAGE, bar = mat('#e9ecef'), top = bh + wh;
    add(O.cage, boxB(cw, bh, cd), mat('#4fb0c6'), [0, 0, 0], 0, 1, { group: 'cageB' });
    add(O.cage, box(cw - 0.03, 0.01, cd - 0.03), mat('#f2e4c4'), [0, bh - 0.004, 0], 0, 1, { group: 'cageS', cast: false });
    const gs = [];
    const bx = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); gs.push(g); };
    for (let x = -cw / 2 + 0.006; x <= cw / 2; x += 0.0425) for (const z of [-cd / 2 + 0.004, cd / 2 - 0.004]) bx(0.006, wh, 0.006, x, bh + wh / 2, z);
    for (let z = -cd / 2 + 0.045; z < cd / 2 - 0.02; z += 0.0425) for (const x of [-cw / 2 + 0.004, cw / 2 - 0.004]) bx(0.006, wh, 0.006, x, bh + wh / 2, z);
    for (const z of [-cd / 2 + 0.004, cd / 2 - 0.004]) { bx(cw, 0.01, 0.012, 0, top, z); bx(cw, 0.008, 0.01, 0, bh + 0.15, z); }
    for (const x of [-cw / 2 + 0.004, cw / 2 - 0.004]) { bx(0.012, 0.012, cd, x, top + 0.002, 0); bx(0.01, 0.008, cd - 0.004, x, bh + 0.151, 0); }
    for (let x = -cw / 2 + 0.05; x < cw / 2 - 0.02; x += 0.0425) bx(0.006, 0.006, cd, x, top + 0.004, 0);
    add(O.cage, mergeGeometries(gs), bar, [0, 0, 0], 0, 1, { group: 'cageW' });
    // Plastikstange (glatt, überall gleich dick) + Napf
    add(O.cage, new THREE.CylinderGeometry(0.007, 0.007, cw - 0.02, 12), mat('#9fd0e8'), [0, CPERCH.y - DESK.h - 0.004, 0], [0, 0, Math.PI / 2], 1, { group: 'cPerch' });
    add(O.cage, new THREE.CylinderGeometry(0.03, 0.025, 0.025, 16), mat('#f2c14e'), [0.13, bh + 0.0125, 0.05], 0, 1, { group: 'cNapf' });
    add(O.cage, box(0.05, 0.06, 0.004), mat('#cfd4da'), [-0.14, bh + 0.08, cd / 2 - 0.012], 0, 1, { group: 'cMirror' }); }
  // Transportbox (Pappe mit Luftlöchern, Deckel klappt auf)
  O.box = group(scene, [BOX.x, DESK.h + 0.004, BOX.z], [0, -0.25, 0]);
  { const bw = 0.2, bd = 0.15, bh = 0.13, t = 0.006, kc = mat('#c9a06a'), ki = mat('#a9824f');
    add(O.box, boxB(bw, t, bd), ki, [0, 0, 0], 0, 1, { group: 'box' });
    add(O.box, boxB(bw, bh, t), kc, [0, 0, bd / 2 - t / 2], 0, 1, { group: 'box' }); add(O.box, boxB(bw, bh, t), kc, [0, 0, -bd / 2 + t / 2], 0, 1, { group: 'box' });
    add(O.box, boxB(t, bh, bd - 2 * t - 0.002), kc, [bw / 2 - t / 2, 0, 0], 0, 1, { group: 'box' }); add(O.box, boxB(t, bh, bd - 2 * t - 0.002), kc, [-bw / 2 + t / 2, 0, 0], 0, 1, { group: 'box' });
    for (const [x, y] of [[-0.06, 0.07], [0, 0.09], [0.06, 0.07]]) add(O.box, new THREE.CircleGeometry(0.008, 12), mat('#3b2f25'), [x, y, bd / 2 + 0.004], 0, 1, { group: 'boxH', cast: false });
    O.boxFlaps = [];
    for (const [px, pz, ry, w] of [[0, bd / 2, 0, bw], [0, -bd / 2, Math.PI, bw]]) {
      const hinge = group(O.box, [px, bh, pz], [0, ry, 0]); const f = group(hinge, [0, 0, 0]);
      add(f, box(w - 0.004, t, bd / 2 - 0.004), kc, [0, t / 2, -(bd / 2 - 0.004) / 2], 0, 1, { group: 'flap' + O.boxFlaps.length }); O.boxFlaps.push(f); } }

  // ================= Voliere =================
  { const { x0, x1, z0, z1, yb, y0, y1 } = V, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, H = y1 - y0, dark = mat('#59606b'), SP = 0.055;
    O.vLegs = [];
    for (const [x, z] of [[x0 + 0.04, z0 + 0.04], [x1 - 0.04, z0 + 0.04], [x1 - 0.04, z1 - 0.04], [x0 + 0.04, z1 - 0.04]]) {
      const lg = group(scene, [x, 0, z]); add(lg, boxB(0.03, yb, 0.03), dark, [0, 0.03, 0], 0, 1, { group: 'vLeg' });
      add(lg, new THREE.CylinderGeometry(0.03, 0.03, 0.025, 14), mat('#2f2f37'), [0, 0.03, 0], [Math.PI / 2, 0, 0], 1, { group: 'vWheel' }); O.vLegs.push(lg); }
    O.vTray = group(scene, [cx, yb, cz]);
    add(O.vTray, boxB(w + 0.02, y0 - yb, d + 0.02), mat('#4fb0c6'), [0, 0, 0], 0, 1, { group: 'vTray' });
    add(O.vTray, box(w - 0.02, 0.01, d - 0.02), mat('#f2e4c4'), [0, y0 - yb - 0.003, 0], 0, 1, { group: 'vSand', cast: false });
    O.vPosts = [];
    for (const [x, z] of [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]) O.vPosts.push(add(scene, boxB(0.028, H, 0.028), dark, [x, y0, z], 0, 1, { group: 'vPost' + x + z }));
    const panel = (len, axis) => { const gs = []; const n = Math.round(len / SP);
      for (let i = 1; i < n; i++) { const g = new THREE.BoxGeometry(0.01, H - 0.01, 0.01); const s = -len / 2 + i * len / n; g.translate(axis === 'x' ? s : 0, H / 2, axis === 'x' ? 0 : s); gs.push(g); }
      for (const y of [H * 0.5, H - 0.012]) { const g = new THREE.BoxGeometry(axis === 'x' ? len : 0.014, 0.014, axis === 'x' ? 0.014 : len); g.translate(0, y, 0); gs.push(g); }
      return mergeGeometries(gs); };
    O.vWalls = [[panel(w, 'x'), [cx, y0, z1]], [panel(w, 'x'), [cx, y0, z0]], [panel(d, 'z'), [x0, y0, cz]], [panel(d, 'z'), [x1, y0, cz]]]
      .map(([g, p], k) => add(scene, g, dark, p, 0, 1, { group: 'vWall' + k }));
    // Dach: Rahmen + Stäbe (senkt sich)
    O.vRoof = group(scene, [cx, y1, cz]);
    { const gs = []; const bx = (a, b, c, x, y, z) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(x, y, z); gs.push(g); };
      bx(w + 0.04, 0.03, 0.03, 0, 0.015, d / 2); bx(w + 0.04, 0.03, 0.03, 0, 0.016, -d / 2); bx(0.03, 0.03, d - 0.03, w / 2, 0.017, 0); bx(0.03, 0.03, d - 0.03, -w / 2, 0.017, 0);
      for (let i = 1; i < 20; i++) bx(0.01, 0.01, d, -w / 2 + i * w / 20, 0.02, 0);
      add(O.vRoof, mergeGeometries(gs), dark, [0, 0, 0], 0, 1, { group: 'vRoof' }); }
    // Plastikstangen
    O.vPerches = [VP1, VP2].map((p, k) => add(scene, new THREE.CylinderGeometry(0.008, 0.008, w - 0.03, 12), mat('#9fd0e8'), [cx, p.y, p.z], [0, 0, Math.PI / 2], 1, { group: 'vPerch' + k }));
    // Napf
    O.vNapf = group(scene, [NAPF.x, y0, NAPF.z]);
    add(O.vNapf, new THREE.CylinderGeometry(0.045, 0.035, 0.035, 18), mat('#f2c14e'), [0, 0.0175, 0], 0, 1, { group: 'vNapf' });
    add(O.vNapf, new THREE.CylinderGeometry(0.039, 0.039, 0.006, 18), mat('#c4934f'), [0, 0.033, 0], 0, 1, { group: 'vNapfF', cast: false });
    // Echte Äste (kreuz und quer)
    const wood = mat('#8a6136'), wood2 = mat('#a0703f');
    O.vBranches = [[[x0 + 0.03, 0.72, z1 - 0.08], [x1 - 0.03, 1.02, z0 + 0.1], 0.016], [[x0 + 0.03, 1.32, z0 + 0.08], [x1 - 0.03, 1.12, z1 - 0.1], 0.011], [[x0 + 0.25, 1.62, z0 + 0.06], [x1 - 0.2, 1.48, z1 - 0.08], 0.008]].map(([a, b, r], k) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
      const g = group(scene, a); g.lookAt(B); const geo = new THREE.CylinderGeometry(r * 0.8, r, L, 10); geo.rotateX(Math.PI / 2); geo.translate(0, 0, L / 2);
      add(g, geo, k % 2 ? wood2 : wood, [0, 0, 0], 0, 1, { group: 'vBr' + k });
      // Seitenzweig
      const tw = new THREE.CylinderGeometry(r * 0.4, r * 0.6, 0.14, 8); tw.translate(0, 0.07, 0);
      add(g, tw, k % 2 ? wood2 : wood, [0, 0, L * 0.55], [0.9, 0, 0.5], 1, { group: 'vBr' + k });
      g.userData.L = L; return g; });
    // Futterstation: Kolbenhirse (hängt), Gräser (stecken in den Stäben), Papierpäckchen
    O.millet = group(scene, [MILLET.x, y1, MILLET.z]);
    add(O.millet, new THREE.CylinderGeometry(0.0015, 0.0015, 0.3, 4), mat('#e6dcc8'), [0, -0.15, 0], 0, 1, { group: 'milS', cast: false });
    { const mt = canvasTex(64, 256, (g, W2, H2) => { g.fillStyle = '#e9c45a'; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 220; i++) { g.fillStyle = i % 2 ? '#c99a3a' : '#f6dc84'; g.beginPath(); g.arc(Math.random() * W2, Math.random() * H2, 3, 0, 7); g.fill(); } });
      for (const [dx, dz, L2, rz] of [[0, 0, 0.26, 0], [0.012, 0.006, 0.18, 0.25], [-0.012, -0.004, 0.16, -0.3]]) { const gm = new THREE.CylinderGeometry(0.014, 0.008, L2, 10); gm.translate(0, -L2 / 2, 0);
        add(O.millet, gm, new THREE.MeshLambertMaterial({ map: mt }), [dx, -0.3, dz], [0, 0, rz], 1, { group: 'mil' }); } }
    O.grass = [[x0 + 0.18, 1.02, z1], [x1 - 0.2, 0.94, z1], [x0, 1.15, cz + 0.05]].map(([x, y, z], k) => { const g = group(scene, [x, y, z], [0, k === 2 ? Math.PI / 2 : 0, 0]);
      for (let i = 0; i < 9; i++) { const gm = new THREE.BoxGeometry(0.008, 0.2 + (i % 3) * 0.04, 0.003); gm.translate(0, 0.1, 0); add(g, gm, mat(i % 2 ? '#7cc644' : '#5fa83a'), [(i - 4) * 0.008, -0.1, -0.012], [0, 0, (i - 4) * 0.12], 1, { group: 'grass' + k }); }
      add(g, box(0.05, 0.02, 0.02), mat('#d9c26a'), [0, -0.06, -0.012], 0, 1, { group: 'grass' + k }); return g; });
    O.papers = [[1.82, z0 + 0.15], [2.02, cz - 0.02], [1.38, z0 + 0.12]].map(([x, z], k) => { const g = group(scene, [x, y0, z]);
      add(g, new THREE.IcosahedronGeometry(0.042, 1), mat(k % 2 ? '#f4efe6' : '#e6d3b0', { flatShading: true }), [0, 0.036, 0], [k, k * 2, 0], [1, 0.8, 1], { group: 'paper' + k });
      for (const sx of [-1, 1]) add(g, new THREE.ConeGeometry(0.022, 0.035, 8), mat(k % 2 ? '#f4efe6' : '#e6d3b0', { flatShading: true }), [sx * 0.05, 0.034, 0], [0, 0, sx * Math.PI / 2], 1, { group: 'paper' + k }); return g; });
    // Badestelle: flache Schale, Wasser, Salatblätter
    O.bath = group(scene, [BATH.x, y0, BATH.z]);
    add(O.bath, new THREE.CylinderGeometry(0.12, 0.1, 0.035, 28, 1, true), mat('#e98aa5', { side: THREE.DoubleSide }), [0, 0.0175, 0], 0, 1, { group: 'bath' });
    add(O.bath, new THREE.CylinderGeometry(0.1, 0.1, 0.005, 28), mat('#e98aa5'), [0, 0.0025, 0], 0, 1, { group: 'bath' });
    O.water = add(O.bath, new THREE.CylinderGeometry(1, 1, 0.004, 32), mat('#7fc4ea'), [0, 0.005, 0], 0, 1, { group: 'water', cast: false });
    O.stream = add(O.bath, new THREE.CylinderGeometry(0.004, 0.006, 0.4, 8), mat('#9fd6f2'), [0.04, 0.22, 0], 0, 1, { group: 'stream', cast: false });
    O.jug = group(O.bath, [0.1, 0.38, 0], [0, 0, 1.1]);
    add(O.jug, new THREE.CylinderGeometry(0.045, 0.05, 0.12, 18), mat('#4f8fd6'), [0, 0, 0], 0, 1, { group: 'jug' });
    add(O.jug, new THREE.ConeGeometry(0.018, 0.06, 10), mat('#4f8fd6'), [0, 0.08, 0.0], [0, 0, 0.5], 1, { group: 'jug' });
    add(O.jug, new THREE.TorusGeometry(0.03, 0.008, 6, 14, Math.PI), mat('#3f78bd'), [0.045, 0.0, 0], [0, 0, -Math.PI / 2], 1, { group: 'jug' });
    O.stream.position.set(-0.005, 0.225, 0);
    O.leaves = [[0.03, 0.02, 0.3], [-0.04, -0.03, 1.9], [0.0, -0.05, 3.6]].map(([x, z, r], k) => { const lg = new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2);
      return add(O.bath, lg, mat(k % 2 ? '#8fd16a' : '#a6e07a'), [x, 0.03, z], [0, r, 0], [0.065, 0.012, 0.045], { group: 'leaf' + k }); });
    // Vogellampe (Wandhalterung, Röhre)
    O.lampArms = [x0 + 0.15, x1 - 0.15].map(x => { const g = new THREE.BoxGeometry(0.045, 0.045, LAMP.z - ROOM.z0 + 0.04); g.translate(0, 0, (LAMP.z - ROOM.z0 + 0.04) / 2); return add(scene, g, mat('#4fb0c6'), [x, LAMP.y + 0.045, ROOM.z0], 0, 1, { group: 'lampArm' }); });
    O.lampHousing = add(scene, box(w - 0.06, 0.06, 0.14), mat('#4fb0c6'), [cx, LAMP.y + 0.05, LAMP.z], 0, 1, { group: 'lampH' });
    O.tubeMat = new THREE.MeshLambertMaterial({ color: '#dfe6ff', emissive: '#000000' });
    O.tube = add(scene, new THREE.CylinderGeometry(0.026, 0.026, w - 0.14, 16), O.tubeMat, [cx, LAMP.y - 0.005, LAMP.z], [0, 0, Math.PI / 2], 1, { group: 'tube', cast: false });
    O.glow = add(scene, new THREE.CylinderGeometry(0.05, 0.5, y1 - y0 + 0.15, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide }), [cx, (LAMP.y + y0) / 2, cz], 0, [w * 1.1, 1, d * 1.6], { group: 'glow', cast: false, noPass: true });
    O.vLight = new THREE.PointLight('#fff1d0', 0, 2.2, 1.2); O.vLight.position.set(cx, 1.8, cz + 0.1); scene.add(O.vLight); }

  // ================= Schrank + Landeplatz =================
  { const { x0, x1, z0, z1, h } = WARD, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    addS(statics, boxB(x1 - x0, h, z1 - z0), mat('#f4efe6'), [cx, 0, cz], 0, 1, 'ward');
    addS(statics, box(0.012, h - 0.1, 0.006), mat('#d9d2c4'), [x0 - 0.004, h / 2, cz], [0, Math.PI / 2, 0], [1, 1, 1], 'wardL');
    for (const dz of [-0.06, 0.06]) addS(statics, box(0.02, 0.18, 0.02), mat('#8b8f96'), [x0 - 0.012, 1.05, cz + dz], 0, 1, 'wardK');
    O.land = group(scene, [LAND.x, h, LAND.z]);
    O.landBoard = add(O.land, boxB(0.4, 0.025, 0.5), mat('#e8c38e'), [0, 0.004, 0], 0, 1, { group: 'landB' });
    O.landPosts = [-0.18, 0.18].map(z => add(O.land, boxB(0.025, 0.14, 0.025), mat('#a0703f'), [-0.05, 0.029, z], 0, 1, { group: 'landP' + z }));
    O.landPerch = add(O.land, new THREE.CylinderGeometry(0.011, 0.013, 0.42, 10), mat('#8a6136'), [-0.05, 0.17, 0], [Math.PI / 2, 0, 0], 1, { group: 'landPe' });
    O.landRail = add(O.land, boxB(0.4, 0.04, 0.012), mat('#e8c38e'), [0, 0.029, 0.245], 0, 1, { group: 'landR' });
    O.landCup = add(O.land, new THREE.CylinderGeometry(0.035, 0.03, 0.03, 16), mat('#f2c14e'), [0.1, 0.044, -0.1], 0, 1, { group: 'landC' }); }

  // ================= Kabel + Kabelkanal (rechte Wand, TV → Steckdose) =================
  { const xw = ROOM.x1 - 0.012, y = 0.32, za = 0.78, zb = -0.45;
    addS(statics, box(0.012, 0.08, 0.06), mat('#ffffff'), [ROOM.x1 - 0.006, y + 0.17, zb - 0.02], 0, 1, 'socket');
    addS(statics, new THREE.CircleGeometry(0.012, 12), mat('#8b8f96'), [ROOM.x1 - 0.013, y + 0.17, zb - 0.02], [0, -Math.PI / 2, 0], 1, 'socketH', { cast: false });
    O.cable = group(scene, [0, 0, 0]);
    const cm = mat('#1f1f26');
    add(O.cable, new THREE.CylinderGeometry(0.009, 0.009, za - zb, 8), cm, [xw, y, (za + zb) / 2], [Math.PI / 2, 0, 0], 1, { group: 'cable' });
    add(O.cable, new THREE.CylinderGeometry(0.009, 0.009, 0.17, 8), cm, [xw, y + 0.08, zb], 0, 1, { group: 'cable' });
    add(O.cable, new THREE.CylinderGeometry(0.009, 0.009, 0.32, 8), cm, [xw - 0.004, y + 0.16, za], 0, 1, { group: 'cable' });
    // Kanal-Segmente (schieben sich nacheinander über das Kabel)
    O.duct = []; const n = 8, seg = (za - zb) / n;
    for (let k = 0; k < n; k++) O.duct.push(add(scene, box(0.034, 0.05, seg - 0.004), mat('#ffffff'), [ROOM.x1 - 0.018, y, za - (k + 0.5) * seg], 0, 1, { group: 'duct' }));
    O.duct.push(add(scene, box(0.034, 0.19, 0.05), mat('#ffffff'), [ROOM.x1 - 0.019, y + 0.085, zb], 0, 1, { group: 'duct' }));
    O.duct.push(add(scene, box(0.034, 0.3, 0.05), mat('#ffffff'), [ROOM.x1 - 0.02, y + 0.16, za], 0, 1, { group: 'duct' })); }

  // ================= Aufkleber an Fenster + Balkontür =================
  { const st = canvasTex(256, 256, (g, W2, H2) => { g.clearRect(0, 0, W2, H2); g.fillStyle = '#2b2f38'; g.translate(W2 / 2, H2 / 2);
      g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(14, -40, 12, -10); g.lineTo(120, -30); g.quadraticCurveTo(60, 10, 14, 20); g.lineTo(26, 90); g.lineTo(0, 70); g.lineTo(-26, 90); g.lineTo(-14, 20);
      g.quadraticCurveTo(-60, 10, -120, -30); g.lineTo(-12, -10); g.quadraticCurveTo(-14, -40, 0, -60); g.fill(); });
    const sm = new THREE.MeshLambertMaterial({ map: st, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide });
    const sw = WIN.x1 - WIN.x0 - 0.04, sh = WIN.y1 - WIN.y0 - 0.04, dw = BDOOR.x1 - BDOOR.x0 - 0.04, dh = BDOOR.y1 - 0.02;
    O.stickers = [];
    for (const [x, y, r] of [[-sw / 4, sh * 0.7, 0.2], [sw / 4, sh * 0.45, -0.15], [-sw / 4 + 0.02, sh * 0.25, 0.1]]) O.stickers.push(add(O.sash, new THREE.PlaneGeometry(0.2, 0.2), sm, [x, y, 0.012], [0, 0, r], 1, { group: 'stick' + O.stickers.length, cast: false, noPass: true }));
    for (const [x, y, r] of [[dw * 0.5, dh * 0.72, -0.2], [dw * 0.45, dh * 0.3, 0.15]]) O.stickers.push(add(O.bdoor, new THREE.PlaneGeometry(0.2, 0.2), sm, [x, y, 0.012], [0, 0, r], 1, { group: 'stick' + O.stickers.length, cast: false, noPass: true })); }

  // ================= Kletterbaum (freistehend) =================
  O.kt = group(scene, [KT.x, 0, KT.z]);
  { const wood = mat('#8a6136'), wood2 = mat('#a0703f');
    O.ktBase = add(O.kt, new THREE.CylinderGeometry(0.26, 0.28, 0.05, 28), mat('#e8c38e'), [0, 0.004, 0], 0, 1, { group: 'ktBase' }); O.ktBase.geometry.translate(0, 0.025, 0);
    O.ktTrunk = add(O.kt, new THREE.CylinderGeometry(0.03, 0.045, 1.45, 12), wood, [0, 0.054, 0], 0, 1, { group: 'ktTrunk' }); O.ktTrunk.geometry.translate(0, 0.725, 0);
    O.ktBranches = []; O.ktTwigs = [];
    const BR = [[0.55, 0.3, 0.42, 0.022], [0.8, 2.3, 0.38, 0.02], [1.05, 4.2, 0.4, 0.018], [1.25, 1.2, 0.34, 0.016], [1.42, 3.3, 0.3, 0.014]];
    BR.forEach(([y, a, L, r], k) => { const g = group(O.kt, [0, y, 0], [0, a, 0]); const tilt = group(g, [0, 0, 0], [0, 0, -1.2]);
      const geo = new THREE.CylinderGeometry(r * 0.7, r, L, 10); geo.translate(0, L / 2, 0); add(tilt, geo, k % 2 ? wood2 : wood, [0, 0, 0], 0, 1, { group: 'ktBr' + k });
      O.ktBranches.push(tilt); tilt.userData.L = L;
      for (const u of [0.45, 0.85]) { const tw = group(tilt, [0, L * u, 0], [0, 0, 0.9 * (u > 0.5 ? -1 : 1)]); const tg = new THREE.CylinderGeometry(0.004, 0.007, 0.13, 6); tg.translate(0, 0.065, 0);
        add(tw, tg, wood2, [0, 0, 0], 0, 1, { group: 'ktBr' + k }); add(tw, new THREE.SphereGeometry(0.03, 8, 6), mat(k % 2 ? '#7cc644' : '#6fb84a'), [0, 0.13, 0], 0, [1, 0.7, 1], { group: 'ktLeaf' + k }); O.ktTwigs.push(tw); } }); }

  // ================= Schwarm (draußen, für „In der Natur …“) =================
  O.flock = group(scene, [0, 0, 0]); O.flockBirds = [];
  { const cols = [['#79c94a', '#f4e04d'], ['#5fa8e8', '#f7f7f2'], ['#e8d84a', '#f4e04d'], ['#79c94a', '#f4e04d']];
    for (let i = 0; i < 34; i++) { const [c1, c2] = cols[i % 4]; const b = group(O.flock, [0, 0, 0]);
      add(b, new THREE.SphereGeometry(1, 10, 8), mat(c1), [0, 0, 0], 0, [0.035, 0.03, 0.07], { group: 'fb' + i });
      add(b, new THREE.SphereGeometry(0.026, 10, 8), mat(c2), [0, 0.012, 0.06], 0, 1, { group: 'fb' + i });
      add(b, box(0.02, 0.006, 0.09), mat(c1), [0, -0.004, -0.09], [0.15, 0, 0], 1, { group: 'fb' + i });
      const wings = [-1, 1].map(s => { const wg = group(b, [s * 0.025, 0.01, 0.0]); const wgeo = new THREE.SphereGeometry(1, 10, 6); wgeo.translate(s, 0, 0);
        add(wg, wgeo, mat(c1), [0, 0, 0], 0, [0.06, 0.008, 0.035], { group: 'fb' + i }); return wg; });
      b.userData.wings = wings; O.flockBirds.push(b); } }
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
  addS(statics, new THREE.SphereGeometry(0.2, 12, 10), mat('#e98aa5'), [BAL.x1 - 0.3, 0.4, BAL.z1 + 0.35], 0, 1, 'bplant');  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * Math.PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * Math.PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * Math.PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 6; O.sun.shadow.blurSamples = 8; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  // Nacht: Leselampe (Stehlampe) + Mond
  O.lamp = new THREE.PointLight('#ffd9a0', 0, 6, 1.5); O.lamp.position.set(-1.9, 1.5, 1.6); scene.add(O.lamp);  mergeStatics(statics);
  O.birdA = makeBudgie('a'); O.birdB = makeBudgie('b'); scene.add(O.birdA, O.birdB);
  return O;
}

// ---------------- Wellensittich (+z = vorne, Wurzel = Füße auf der Stange, Höhe ~14 cm + Schwanz) ----------------
export const BIRDS = {
  a: { body: '#79c94a', belly: '#8ed65a', face: '#f4e04d', wing: '#f1e27a', tail: '#2f6f73', cere: '#5b7fd6', cheek: '#4d5fc0' },
  b: { body: '#5fa8e8', belly: '#74b8f0', face: '#f7f7f2', wing: '#f4f4f0', tail: '#2f4f8f', cere: '#5b7fd6', cheek: '#4d5fc0' },
};
function headTex(c) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = c.face; g.fillRect(0, 0, w, h);
    // Wellenmuster auf Scheitel/Nacken (hinten u≈0.75, oben)
    g.strokeStyle = '#26232a'; g.lineWidth = 7; g.lineCap = 'round';
    for (let row = 0; row < 7; row++) { const y = 18 + row * 17; const ext = row < 2 ? 1 : 0.62;
      for (let x = 0; x < w; x += 34) { const u = (x / w + 0.75) % 1; const dist = Math.min(Math.abs(u - 0.25), 1 - Math.abs(u - 0.25));
        if (dist < 0.5 - 0.5 * ext + 0.13) continue; g.beginPath(); g.arc(x + 17, y, 13, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } }
    const cx = w * 0.25;
    // Kehlpunkte + violette Wangenflecken
    g.fillStyle = '#1a1a21'; for (const dx of [-0.045, 0, 0.045]) { g.beginPath(); g.ellipse(cx + dx * w, h * 0.83, 9, 8, 0, 0, 7); g.fill(); }
    g.fillStyle = c.cheek; for (const dx of [-0.11, 0.11]) { g.beginPath(); g.ellipse(cx + dx * w, h * 0.7, 14, 16, 0, 0, 7); g.fill(); }
  });
}
function wingTex(c) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = c.wing; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#26232a'; g.lineWidth = 9; g.lineCap = 'round';
    for (let row = 0; row < 7; row++) for (let x = (row % 2) * 20; x < w + 20; x += 40) { g.beginPath(); g.arc(x, 20 + row * 36, 17, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
  });
}
export function makeBudgie(key) {
  const c = BIRDS[key], G = { group: 'bird' + key };
  const root = new THREE.Group();
  const tilt = new THREE.Group(); root.add(tilt);
  const body = new THREE.Group(); body.position.set(0, 0.052, 0); tilt.add(body);
  const bodyM = mat(c.body), wingM = new THREE.MeshLambertMaterial({ map: wingTex(c) });
  const torso = new THREE.Group(); body.add(torso);
  add(torso, new THREE.SphereGeometry(1, 24, 18), bodyM, [0, 0, 0], [0.3, 0, 0], [0.031, 0.05, 0.034], G);
  add(torso, new THREE.SphereGeometry(1, 20, 14), mat(c.belly), [0, -0.006, 0.01], [0.3, 0, 0], [0.027, 0.04, 0.028], G);
  // Schwanz (lang, schmal, nach hinten unten)
  const tail = new THREE.Group(); tail.position.set(0, -0.03, -0.022); tail.rotation.x = -0.75; body.add(tail);
  { const tg = new THREE.CylinderGeometry(0.011, 0.004, 0.1, 10); tg.translate(0, -0.05, 0); tg.scale(1, 1, 0.35); add(tail, tg, mat(c.tail), [0, 0, 0], 0, 1, G);
    const tg2 = new THREE.CylinderGeometry(0.005, 0.002, 0.125, 8); tg2.translate(0, -0.0625, 0); tg2.scale(1, 1, 0.4); add(tail, tg2, mat(c.tail), [0, 0, -0.002], 0, 1, G); }
  // Kopf
  const head = new THREE.Group(); head.position.set(0, 0.056, 0.016); body.add(head);
  add(head, new THREE.SphereGeometry(0.027, 26, 18), new THREE.MeshLambertMaterial({ map: headTex(c) }), [0, 0, 0], 0, 1, G);
  const beak = add(head, new THREE.ConeGeometry(0.008, 0.017, 12), mat('#e8d6a0'), [0, -0.006, 0.025], [2.45, 0, 0], 1, G);
  add(head, new THREE.SphereGeometry(1, 12, 8), mat(c.cere), [0, 0.004, 0.024], 0, [0.009, 0.005, 0.006], G);
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.019, 0.006, 0.014); e.rotation.y = s * 0.85; head.add(e);
    add(e, new THREE.SphereGeometry(0.0075, 14, 10), mat('#f4f1ea'), [0, 0, 0], 0, [1, 1, 0.55], G);
    add(e, new THREE.SphereGeometry(0.0055, 12, 8), mat('#16141a'), [0, 0, 0.002], 0, [1, 1, 0.6], G);
    add(e, new THREE.SphereGeometry(0.0018, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [s * 0.0012, 0.0022, 0.0055], 0, 1, { ...G, cast: false }); eyes.push(e); }
  // Flügel (Drehpunkt an der Schulter)
  const wings = [-1, 1].map(s => { const wg = new THREE.Group(); wg.position.set(s * 0.026, 0.028, -0.006); wg.rotation.x = 0.3; body.add(wg);
    const geo = new THREE.SphereGeometry(1, 18, 12); geo.translate(0, -1, 0);
    add(wg, geo, wingM, [0, 0, 0], 0, [0.009, 0.042, 0.025], G); wg.userData.s = s; return wg; });
  // Füße
  const feet = [-1, 1].map(s => { const f = new THREE.Group(); f.position.set(s * 0.012, 0.004, 0.004); tilt.add(f);
    add(f, new THREE.SphereGeometry(1, 10, 8), mat('#c9a2a8'), [0, 0, 0.004], 0, [0.005, 0.006, 0.012], G);
    add(f, new THREE.CylinderGeometry(0.003, 0.003, 0.03, 6), mat('#c9a2a8'), [0, 0.016, -0.004], 0, 1, G); return f; });
  root.userData = { tilt, body, torso, head, beak, eyes, wings, feet, tail };
  return root;
}
// p: { x, y, z, rot, tf, fly, puff, spread, peck, sing, shake, head, look, tiltH, scale, show, dusty }
export function poseBudgie(B, p) {
  const u = B.userData, tf = p.tf || 0;
  B.visible = p.show !== 0;
  B.position.set(p.x, p.y, p.z); B.rotation.set(0, p.rot || 0, 0); B.scale.setScalar(p.scale || 1);
  const fly = p.fly || 0, puff = p.puff || 0, spread = p.spread || 0, sh = p.shake || 0;
  const bob = Math.sin(tf * 5.3 + (p.ph || 0)) * 0.002;
  u.tilt.rotation.set(fly * 1.15, 0, sh * Math.sin(tf * 26) * 0.25);
  u.tilt.position.y = fly * 0.03;
  u.body.position.y = 0.052 + bob - puff * 0.004;
  u.torso.scale.set(1 + puff * 0.32, 1 + puff * 0.12, 1 + puff * 0.3);
  const peck = (p.peck || 0) * Math.max(0, Math.sin(tf * 7 + (p.ph || 0)));
  const sing = (p.sing || 0) * Math.sin(tf * 11 + (p.ph || 0));
  u.head.position.set(0, 0.056 - puff * 0.008 + sing * 0.002, 0.016 + puff * 0.004);
  u.head.rotation.set((p.head || 0) + peck * 0.9 - fly * 0.9 + sing * 0.12 + puff * 0.15, (p.look || 0) + Math.sin(tf * 1.7 + (p.ph || 0)) * 0.12 * (1 - fly), (p.tiltH || 0));
  const flap = fly > 0.01 ? Math.sin(tf * 30 + (p.ph || 0)) : 0;
  const spr = spread ? Math.sin(tf * 22 + (p.ph || 0)) : 0;
  u.wings.forEach(w => { const s = w.userData.s;
    const ang = fly * (1.45 + 0.75 * flap) + spread * (1.25 + 0.35 * spr) + sh * (0.35 + 0.25 * Math.sin(tf * 26)) + puff * 0.12;
    w.rotation.set(0.3 - fly * 0.3, 0, s * ang); });
  u.tail.rotation.x = -0.75 + fly * 0.35 + sh * Math.sin(tf * 20) * 0.15;
  u.feet.forEach(f => f.visible = fly < 0.5);
  const blink = (Math.sin(tf * 1.3 + (p.ph || 0) * 3) > 0.985) ? 1 : 0;
  u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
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
