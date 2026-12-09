// Tier-Doku #11 – Hund: Altbau-Wohnung im Hochparterre (Wohnzimmer + Flur + Balkon zum Hinterhof),
// Straße mit Häuserzeilen, Bäckerei, Seitenstraßen, Park mit Kleingarten, Kanal mit Brücke, Horizont-Ring.
// Bauten: Schnüffelteppich, Suchstrecke (10 Kartons), Futterbrett, Buddelkiste (Balkon), Höhle (Rückzugsort), Gassi-Routen.
// Einheiten = Meter, Straße y = 0, Wohnungsboden y = FY.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prism(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
// Wand in der XY-Ebene von x0..x1, y0..h, Dicke t (nach +z), Löcher [a,b,c,d] = x0,y0,x1,y1
function wallGeo(x0, x1, h, t, holes = [], y0 = 0) {
  const s = new THREE.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, h); s.lineTo(x0, h); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
}
export const FY = 0.8, WH = 2.7, WT = 0.2;
export const APT = { x0: -4, x1: 4, z0: -3, z1: 4 };
export const PART = -1.6;                                  // Trennwand Flur | Wohnzimmer
export const PDOOR = { z0: -0.5, z1: 0.6, h: 2.1 };        // Durchgang
export const FDOOR = { z0: 2.6, z1: 3.55, h: 2.1 };        // Wohnungstür (linke Wand)
export const BDOOR = { x0: 0.8, x1: 1.8, h: 2.2 };         // Balkontür (Rückwand)
export const BAL = { x0: 0.3, x1: 2.9, z0: -3.2, z1: -4.7 };
export const WINF = [[0.2, 1.5], [2.4, 3.6]], WINFL = [-3.3, -2.3], WINB = [2.6, 3.6];   // Fenster
export const CRATE = { x: 1.3, z: 1.4 };                   // Transportbox
export const MAT = { x: 1.6, z: 0.5, w: 0.9, d: 0.66 };    // Schnüffelteppich
export const BOWL = { x: 0.35, z: 3.35 };
export const BOARD = { x: 0.95, z: 2.55, w: 0.72, d: 0.48 };
export const POT = { x: 3.55, z: 3.5 };
export const DIG = { x0: 0.75, x1: 1.95, z0: -3.35, z1: -4.45 };   // Buddelkiste auf dem Balkon
export const DEN = { x0: -1.35, x1: -0.35, z0: -2.95, z1: -2.15, h: 0.62 };   // Höhle
export const CARTONS = Array.from({ length: 10 }, (_, k) => ({ x: k % 2 ? -2.35 : -3.2, z: -2.45 + k * 0.48, treat: k === 7 }));
export const LAMPPOST = { x: -9, z: 4.95 };
export const BAKERY = { x0: 7, x1: 14, z: 14.8 };
export const GARDEN = { x0: -42, x1: -34, z0: -12, z1: -5 };
export const CANAL = { x0: 30, x1: 36 };
export const BLOCKS = [];
const SKY = '#bfe0f0';

const winTex = (base, frame = '#ffffff', glass = '#8fc0de', cols = 3, rows = 4) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const cw = w / cols, rh = h / rows;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { const x = c * cw + cw * 0.28, y = r * rh + rh * 0.2, ww = cw * 0.44, hh = rh * 0.55;
    g.fillStyle = glass; g.fillRect(x, y, ww, hh); g.strokeStyle = frame; g.lineWidth = 6; g.strokeRect(x, y, ww, hh); g.beginPath(); g.moveTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + hh); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x - 6, y + hh + 3, ww + 12, 7); }
});
const WALLC = ['#f2d7b6', '#cfe0ef', '#f3e6a8', '#e9c4c8', '#d8e8cf', '#efe1cc', '#f6c9a8', '#d9d2ec'];
const ROOFC = ['#c4692d', '#7d8aa6', '#b5502a', '#8f6a72', '#6f8f62', '#a85a3a'];

export function buildWorld(scene) {
  const O = {};
  const R = rng(11);
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };

  // ================= Boden: Pflaster/Asphalt, Gehwege =================
  const pave = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9d3c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c4bdb0'; g.lineWidth = 4; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, [120, 120]);
  add(scene, new THREE.PlaneGeometry(480, 480), mat('#ffffff', { map: pave }), [0, -0.002, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'ground' });
  const roadTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10); }, [36, 1]);
  const roadM = mat('#ffffff', { map: roadTex });
  add(scene, new THREE.PlaneGeometry(240, 5.8), roadM, [0, 0.01, 9.5], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'road' });
  const roadTexV = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let y = 10; y < h; y += 128) g.fillRect(w / 2 - 5, y, 10, 64); }, [1, 10]);
  const roadV = mat('#ffffff', { map: roadTexV });
  for (const [x, w] of [[-6, 5], [22, 5]]) add(scene, new THREE.PlaneGeometry(w, 50), roadV, [x, 0.011, 37.4], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'roadV' });
  add(scene, new THREE.PlaneGeometry(50, 5), roadM, [3, 0.012, 26], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'roadB' });   // Querstraße hinten
  const curb = mat('#b5afa5'), walk = mat('#cfc8bc');
  for (const z of [4.2, 12.4]) { addS(statics, boxB(240, 0.12, 2.4), walk, [0, 0, z + 1.2], 0, 1, 'walk', NC); }
  for (const z of [6.6, 12.4]) addS(statics, boxB(240, 0.14, 0.14), curb, [0, 0, z], 0, 1, 'curb', NC);
  // Laternen + Bäume an der Straße
  const lampM = mat('#3f4450');
  const lamp = (x, z) => { addS(statics, new THREE.CylinderGeometry(0.07, 0.09, 4.6, 10), lampM, [x, 2.3, z], 0, 1, 'lamp'); addS(statics, box(0.7, 0.14, 0.3), lampM, [x, 4.6, z + (z < 9 ? 0.3 : -0.3)], 0, 1, 'lamp'); addS(statics, box(0.4, 0.06, 0.2), mat('#fff1c0'), [x, 4.5, z + (z < 9 ? 0.4 : -0.4)], 0, 1, 'lampG', NC); };
  for (let x = -57; x <= 60; x += 12) { if (Math.abs(x - 33) < 5) continue; lamp(x, LAMPPOST.z); lamp(x + 6, 13.9); }
  const crowns = ['#6fae62', '#79b866', '#6aa85e', '#83c06e'];
  const tree = (x, z, r, k, trunkH = 3.2, cast = true) => { addS(statics, new THREE.CylinderGeometry(0.16, 0.22, trunkH, 10), mat('#7a5a3c'), [x, trunkH / 2, z], 0, 1, 'trunk', { cast }); addS(statics, new THREE.SphereGeometry(r, 20, 14), mat(crowns[k % 4]), [x, trunkH + r * 0.55, z], 0, [1, 0.9, 1], 'crown' + (k % 4), { cast }); };
  for (let x = -51; x <= 57; x += 12) { if (Math.abs(x - 33) < 5) continue; tree(x, 5.6, 1.3, Math.abs(x) % 4, 3.0); tree(x + 6, 13.3, 1.3, Math.abs(x + 1) % 4, 3.0); }
  // Baumscheiben
  for (let x = -51; x <= 57; x += 12) { if (Math.abs(x - 33) < 5) continue; addS(statics, new THREE.CylinderGeometry(0.55, 0.55, 0.13, 20), mat('#8a6a4a'), [x, 0, 5.6], 0, 1, 'tdisk', NC); addS(statics, new THREE.CylinderGeometry(0.55, 0.55, 0.13, 20), mat('#8a6a4a'), [x + 6, 0, 13.3], 0, 1, 'tdisk', NC); }
  // geparkte Autos
  const carCols = ['#4f8fd6', '#e0574b', '#f2c14e', '#7fbf7f', '#e9e9ef', '#9b7fd0'];
  const car = (x, z, i, ry = 0) => { const pc = group(statics, [x, 0, z], [0, ry, 0]);
    addS(pc, boxB(4, 0.75, 1.8), mat(carCols[i % 6]), [0, 0.3, 0], 0, 1, 'car' + (i % 6)); addS(pc, boxB(2.2, 0.6, 1.65), mat('#9cc4e0'), [-0.2, 1.05, 0], 0, 1, 'carW');
    for (const [wx, wz] of [[-1.3, 0.85], [1.3, 0.85], [-1.3, -0.85], [1.3, -0.85]]) addS(pc, new THREE.CylinderGeometry(0.34, 0.34, 0.25, 16), mat('#2f2f37'), [wx, 0.34, wz], [Math.PI / 2, 0, 0], 1, 'carT'); };
  [[-18, 7.7], [-9.5, 7.7], [11, 7.7], [16, 11.3], [-14, 11.3], [44, 7.7], [-3, 11.3]].forEach(([x, z], i) => car(x, z, i));
  // Fahrradständer + Bank am Gehweg
  for (const x of [-12.5, 16.5]) for (let k = 0; k < 3; k++) addS(statics, new THREE.TorusGeometry(0.35, 0.04, 6, 16, Math.PI), mat('#8b8f96'), [x + k * 0.5, 0.12, 5.9], [0, Math.PI / 2, 0], 1, 'rack');

  // ================= Häuserblöcke =================
  const block = (x0, x1, z0, z1, h, i, key, front = '+z') => {   // massiver Block mit Fensterfassaden + Dach
    const w = x1 - x0, d = z1 - z0, c = WALLC[i % 8];
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c, '#ffffff', '#8fc0de', 3, 4) });
    fm.map.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 12))); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping;
    const fs = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c, '#ffffff', '#8fc0de', 3, 4) });
    fs.map.repeat.set(Math.max(1, Math.round(d / 6)), Math.max(1, Math.round(h / 12))); fs.map.wrapS = fs.map.wrapT = THREE.RepeatWrapping;
    addS(statics, boxB(w, h, d), [fs, fs, mat(c), mat(c), fm, fm], [(x0 + x1) / 2, 0, (z0 + z1) / 2], 0, 1, key + i, NC);
    addS(statics, box(w + 0.3, 0.3, d + 0.3), mat(ROOFC[i % 6]), [(x0 + x1) / 2, h + 0.15, (z0 + z1) / 2], 0, 1, key + 'r' + (i % 6), NC);
    for (const z of [z0 - 0.08, z1 + 0.08]) addS(statics, box(w + 0.1, 0.18, 0.16), mat('#ffffff'), [(x0 + x1) / 2, 3.55, z], 0, 1, key + 'g', NC);   // Gesims
    BLOCKS.push([x0, x1, 0, h + 0.3, z0, z1]);
  };
  // eigene Zeile (Nordseite): links/rechts von uns 7-m-Häuser
  let bi = 0;
  for (let x = -24.3; x < -4.3; x += 6.7) block(x, x + 6.7, -3.2, 4.2, 13 + (bi % 3) * 1.2, bi++, 'n');
  for (let x = 4.3; x < 27; x += 6.8) block(x, Math.min(x + 6.8, 27.5), -3.2, 4.2, 13 + (bi % 3) * 1.2, bi++, 'n');
  // Seitenflügel um den Hinterhof + Hinterhaus
  block(-24.3, -18.3, -24, -3.2, 13, 3, 'w'); block(21.5, 27.5, -24, -3.2, 13, 5, 'e');
  for (let x = -18.3; x < 21.5; x += 7.95) block(x, x + 7.95, -24, -17, 12.5 + (bi % 2), bi++, 'h');
  // gegenüber (Südseite), Seitenstraßen bei x -6 und 22
  bi = 2;
  for (const [a, b] of [[-24.3, -8.5], [-3.5, 19.5], [24.5, 27.5]]) for (let x = a; x < b - 0.1; x += 6.5) block(x, Math.min(b, x + 6.5), 14.8, 23.4, 12.5 + (bi % 3), bi++, 's');
  for (const [a, b] of [[-24.3, -8.5], [-3.5, 19.5], [24.5, 27.5]]) for (let x = a; x < b - 0.1; x += 6.5) block(x, Math.min(b, x + 6.5), 28.6, 37, 12 + (bi % 2) * 1.5, bi++, 's2');
  for (const [a, b] of [[-24.3, -8.5], [-3.5, 19.5], [24.5, 27.5]]) for (let x = a; x < b - 0.1; x += 6.5) block(x, Math.min(b, x + 6.5), 42, 52, 13, bi++, 's3');
  // jenseits des Kanals (Ostseite) + hinter dem Park (Westseite)
  for (const [z0, z1] of [[-24, -3.2], [14.8, 30], [36, 52]]) for (let x = 40; x < 66; x += 8.5) block(x, x + 8.5, z0, z1, 13 + (bi % 3), bi++, 'o');
  for (const [z0, z1] of [[-60, -40], [-28, -3.2], [14.8, 40]]) for (let x = -88; x < -64; x += 8) block(x, x + 8, z0, z1, 14 + (bi % 2), bi++, 'w2');
  // Horizont-Ring (große Blöcke rundum)
  for (let a = 0; a < 40; a++) { const ang = a / 40 * Math.PI * 2, r = 120 + (a % 3) * 10; const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    const g = group(statics, [x, 0, z], [0, -ang, 0]); const h = 14 + (a % 5) * 4; const c = WALLC[a % 8];
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c) }); fm.map.repeat.set(3, 2); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping;
    addS(g, boxB(14, h, 24), [fm, fm, mat(c), mat(c), fm, fm], [0, 0, 0], 0, 1, 'hz' + a, NC); }

  // ================= Bäckerei (Erdgeschoss gegenüber) =================
  { const bx = (BAKERY.x0 + BAKERY.x1) / 2, z = BAKERY.z - 0.02;
    const sign = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4d6'; g.font = '800 62px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BÄCKEREI', w / 2, h / 2 + 4); });
    addS(statics, box(6.6, 3.2, 0.1), mat('#f4e3c6'), [bx, 1.6, z - 0.05], 0, 1, 'bakF', NC);
    addS(statics, box(4.2, 2.0, 0.06), mat('#bfe0ef'), [bx - 0.8, 1.35, z - 0.12], 0, 1, 'bakW', NC);
    addS(statics, box(1.1, 2.2, 0.06), mat('#7a4a2a'), [bx + 2.2, 1.1, z - 0.12], 0, 1, 'bakD', NC);
    add(statics, new THREE.PlaneGeometry(4.6, 0.85), mat('#ffffff', { map: sign }), [bx, 2.95, z - 0.13], [0, Math.PI, 0], 1, { cast: false, group: 'bakSign' });
    const aw = canvasTex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = (x / 32) % 2 ? '#ffffff' : '#e0574b'; g.fillRect(x, 0, 32, h); } });
    const awg = new THREE.PlaneGeometry(6.4, 1.3); add(statics, awg, mat('#ffffff', { map: aw, side: THREE.DoubleSide }), [bx, 2.35, z - 0.6], [-0.85, 0, 0], 1, { cast: true, group: 'bakAw' });
    // Brezel-Schild + Tischchen draußen
    addS(statics, new THREE.TorusGeometry(0.28, 0.08, 8, 20), mat('#c98a3a'), [bx + 3.0, 3.3, z - 0.5], 0, 1, 'bakB');
    for (const dx of [-2.2, -0.6]) { addS(statics, new THREE.CylinderGeometry(0.35, 0.35, 0.05, 16), mat('#ffffff'), [bx + dx, 0.85, z - 1.2], 0, 1, 'bakT'); addS(statics, new THREE.CylinderGeometry(0.04, 0.04, 0.85, 8), mat('#3f4450'), [bx + dx, 0.42, z - 1.2], 0, 1, 'bakT'); } }

  // ================= Park (Westen) + Kleingarten =================
  const lawnTex = canvasTex(512, 512, (g, w, h) => { const n = 10; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#93c874' : '#9fd07e'; g.fillRect(0, i * h / n, w, h / n + 1); } for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(70,120,50,0.16)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); } }, [8, 8]);
  O.lawnM = mat('#ffffff', { map: lawnTex });
  for (const [z0, z1] of [[-40, 4.2], [14.8, 40]]) { add(scene, new THREE.PlaneGeometry(38, z1 - z0), O.lawnM, [-45.3, 0.006, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'park' }); }
  const gravel = mat('#e6d6b0');
  add(scene, new THREE.PlaneGeometry(2.2, 44), gravel, [-30, 0.012, -18], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'pathP' });
  add(scene, new THREE.PlaneGeometry(26, 2.2), gravel, [-43, 0.012, -2], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'pathP' });
  add(scene, new THREE.PlaneGeometry(2.2, 24), gravel, [-30, 0.012, 27], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'pathP' });
  add(scene, new THREE.CircleGeometry(5, 36), mat('#7fc4ea'), [-48, 0.015, 26], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'pond' });
  addS(statics, new THREE.TorusGeometry(5.05, 0.18, 6, 40), mat('#cfc8bc'), [-48, 0.02, 26], [Math.PI / 2, 0, 0], 1, 'pondR', NC);
  [[-27, -10], [-33, -20], [-40, -28], [-52, -18], [-56, -4], [-27, 20], [-36, 34], [-55, 36], [-38, 18], [-58, 14], [-46, -34], [-30, -32], [-26, 32], [-60, -30]].forEach(([x, z], k) => tree(x, z, 2.0 + (k % 3) * 0.4, k, 3.6));
  for (const [x, z, r] of [[-27.6, -4.0, 0], [-32.6, -0.5, 0], [-31.4, 22, Math.PI / 2]]) { const g = group(statics, [x, 0, z], [0, r, 0]); addS(g, boxB(1.6, 0.08, 0.5), mat('#c4934f'), [0, 0.42, 0], 0, 1, 'bench'); addS(g, box(1.6, 0.4, 0.06), mat('#c4934f'), [0, 0.7, -0.24], 0, 1, 'bench'); for (const dx of [-0.65, 0.65]) addS(g, boxB(0.08, 0.42, 0.45), lampM, [dx, 0, 0], 0, 1, 'benchL'); }
  // Kleingarten (Zaun, Laube, Beete, Rasen) – „Allein im Garten liegt er nur herum“
  { const { x0, x1, z0, z1 } = GARDEN, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    add(scene, new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat('#a6d885'), [cx, 0.018, cz], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'gLawn' });
    const fm = mat('#f4f1ea');
    for (let x = x0; x <= x1 + 0.01; x += 0.3) for (const z of [z0, z1]) addS(statics, boxB(0.07, 0.85, 0.04), fm, [x, 0, z], 0, 1, 'gPick');
    for (let z = z0 + 0.3; z < z1; z += 0.3) for (const x of [x0, x1]) { if (x === x1 && Math.abs(z - cz) < 0.6) continue; addS(statics, boxB(0.04, 0.85, 0.07), fm, [x, 0, z], 0, 1, 'gPick'); }
    for (const z of [z0, z1]) addS(statics, box(x1 - x0, 0.06, 0.03), fm, [cx, 0.6, z + 0.03], 0, 1, 'gRail');
    for (const x of [x0, x1]) addS(statics, box(0.03, 0.06, z1 - z0), fm, [x + (x === x0 ? 0.03 : -0.03), 0.62, cz], 0, 1, 'gRail');
    addS(statics, boxB(2.4, 2.0, 2.0), mat('#8fb3c9'), [x0 + 1.6, 0, z0 + 1.4], 0, 1, 'gHut'); addS(statics, prism(2.7, 0.9, 2.3), mat('#b5502a'), [x0 + 1.6, 2.0, z0 + 1.4], 0, 1, 'gHutR');
    addS(statics, box(0.8, 1.5, 0.04), mat('#5f7f9a'), [x0 + 1.6, 0.75, z0 + 2.42], 0, 1, 'gHutD');
    addS(statics, boxB(2.6, 0.12, 0.9), mat('#7a5638'), [x1 - 2, 0.02, z1 - 1.2], 0, 1, 'gBed', NC);
    for (let i = 0; i < 9; i++) addS(statics, new THREE.SphereGeometry(0.12, 10, 8), mat(['#e98aa5', '#f2c14e', '#ffffff'][i % 3]), [x1 - 3.1 + i * 0.27, 0.25, z1 - 1.2 + (i % 2 ? 0.15 : -0.15)], 0, 1, 'gFl');
    tree(x1 - 1.4, z0 + 1.6, 1.4, 1, 2.4); }

  // ================= Kanal (Osten) + Brücke =================
  { const { x0, x1 } = CANAL, cx = (x0 + x1) / 2;
    for (const [z0, z1] of [[-60, 6.4], [12.6, 60]]) {
      add(scene, new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat('#5fa8d8'), [cx, -0.9, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'canalW' });
      for (const x of [x0, x1]) addS(statics, boxB(0.2, 1.0, z1 - z0), mat('#b9b2a6'), [x + (x === x0 ? 0.1 : -0.1), -1.0, (z0 + z1) / 2], 0, 1, 'quay', NC);
      for (const x of [x0 - 0.05, x1 + 0.05]) { for (let z = z0 + 0.5; z < z1; z += 2) addS(statics, boxB(0.06, 0.9, 0.06), lampM, [x, 0, z], 0, 1, 'qPost'); addS(statics, box(0.05, 0.05, z1 - z0), lampM, [x, 0.9, (z0 + z1) / 2], 0, 1, 'qRail'); } }
    add(scene, new THREE.PlaneGeometry(x1 - x0 + 0.02, 120), mat('#5a5f68'), [cx, -1.0, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'canalBed' });
    for (const x of [x0, x1]) addS(statics, boxB(0.25, 1.0, 120), mat('#a9a296'), [x + (x === x0 ? -0.125 : 0.125), -1.0, 0], 0, 1, 'quayIn', NC);
    // Brücke (Straße drüber) mit Geländer
    addS(statics, boxB(x1 - x0 + 0.6, 0.5, 6.2), mat('#cfc8bc'), [cx, -0.5, 9.5], 0, 1, 'bridge', NC);
    for (const z of [6.45, 12.55]) { addS(statics, boxB(x1 - x0 + 0.6, 0.18, 0.25), mat('#b5afa5'), [cx, 0, z], 0, 1, 'brRail'); for (let x = x0; x <= x1; x += 0.6) addS(statics, boxB(0.06, 1.0, 0.06), lampM, [x, 0.18, z], 0, 1, 'brBar'); addS(statics, box(x1 - x0 + 0.6, 0.06, 0.08), lampM, [cx, 1.18, z], 0, 1, 'brBar'); }
    add(scene, new THREE.PlaneGeometry(x1 - x0 + 0.6, 5.8), roadM, [cx, 0.012, 9.5], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'road' });
    // Uferweg Ostseite + Bäume, Boote
    add(scene, new THREE.PlaneGeometry(3, 120), gravel, [x1 + 1.6, 0.012, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'pathC' });
    for (let z = -50; z <= 50; z += 9) if (Math.abs(z - 9) > 5) tree(x1 + 3.6, z + 2, 1.4, Math.abs(z) % 4, 3.0);
    for (const [z, c] of [[-12, '#e0574b'], [24, '#f2c14e']]) { const g = group(statics, [cx - 0.8, -0.85, z]); addS(g, boxB(1.6, 0.4, 4.2), mat(c), [0, 0, 0], 0, 1, 'boat'); addS(g, boxB(1.0, 0.5, 1.4), mat('#ffffff'), [0, 0.4, -0.5], 0, 1, 'boatC'); } }

  // ================= Hinterhof =================
  { const hm = mat('#cfc8bc');
    add(scene, new THREE.PlaneGeometry(40, 13.8), mat('#ffffff', { map: pave }), [1.6, 0.008, -10.1], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'yard' });
    addS(statics, new THREE.CylinderGeometry(1.3, 1.3, 0.5, 24), hm, [3, 0, -11], 0, 1, 'yPl'); addS(statics, new THREE.CylinderGeometry(1.15, 1.15, 0.05, 24), mat('#7a5638'), [3, 0.5, -11], 0, 1, 'yPlE');
    tree(3, -11, 2.0, 2, 3.4);
    for (let k = 0; k < 4; k++) { const g = group(statics, [-6 + k * 1.1, 0, -15.8]); addS(g, boxB(0.9, 1.15, 0.8), mat(['#4f8f5a', '#3f78bd', '#f2c14e', '#5f6670'][k]), [0, 0, 0], 0, 1, 'bin' + k); addS(g, box(0.95, 0.08, 0.85), mat('#2f2f37'), [0, 1.19, 0], 0, 1, 'binL'); }
    for (let k = 0; k < 5; k++) addS(statics, new THREE.TorusGeometry(0.35, 0.04, 6, 16, Math.PI), mat('#8b8f96'), [8 + k * 0.6, 0.0, -14.5], [0, 0, 0], 1, 'yRack');
    // Fahrräder (vereinfacht)
    for (let k = 0; k < 3; k++) { const g = group(statics, [8.3 + k * 0.6, 0, -14.2], [0, Math.PI / 2, 0]); for (const dx of [-0.5, 0.5]) addS(g, new THREE.TorusGeometry(0.33, 0.035, 6, 20), mat('#2f2f37'), [dx, 0.35, 0], 0, 1, 'bike'); addS(g, box(1.0, 0.05, 0.05), mat(['#e0574b', '#4f8fd6', '#7fbf7f'][k]), [0, 0.6, 0], [0, 0, 0.1], 1, 'bikeF'); }
    addS(statics, boxB(3, 2.2, 2), mat('#a9b8c6'), [14, 0, -20.5], 0, 1, 'yShed'); addS(statics, prism(3.3, 0.6, 2.3), mat('#6f7b8a'), [14, 2.2, -20.5], 0, 1, 'yShedR');
    // Wäscheleine
    for (const x of [-12, -8]) addS(statics, new THREE.CylinderGeometry(0.04, 0.04, 1.9, 8), lampM, [x, 0.95, -9], 0, 1, 'line');
    addS(statics, new THREE.CylinderGeometry(0.008, 0.008, 4, 6), mat('#e6e1d6'), [-10, 1.85, -9], [0, 0, Math.PI / 2], 1, 'line');
    for (let k = 0; k < 4; k++) addS(statics, box(0.5, 0.55, 0.02), mat(['#e98aa5', '#ffffff', '#7fb0e0', '#f2c14e'][k]), [-11.3 + k * 0.85, 1.55, -9], 0, 1, 'cloth' + k); }

  // ================= Unser Haus: Sockel, Fassade oben =================
  { const fac = '#f3e3cf';
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(fac, '#ffffff', '#8fc0de', 3, 3) }); fm.map.repeat.set(1, 3); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping;
    addS(statics, boxB(8.6, FY, 7.6), mat('#d9c8b0'), [0, 0, 0.6], 0, 1, 'sockel', NC);
    const top = FY + WH + 0.05, H = 13.6;
    addS(statics, boxB(8.6, H - top, 7.6), [mat(fac), mat(fac), mat(fac), mat(fac), fm, fm], [0, top, 0.6], 0, 1, 'facTop', NC);
    addS(statics, box(8.9, 0.3, 7.9), mat('#b5502a'), [0, H + 0.15, 0.6], 0, 1, 'facRoof', NC);
    addS(statics, box(8.7, 0.18, 0.16), mat('#ffffff'), [0, top + 0.05, 4.38], 0, 1, 'facG', NC);
    // Hauseingang (rechts neben uns, Treppe)
    addS(statics, box(1.4, 2.4, 0.1), mat('#6f4a2a'), [-6.2, 1.2, 4.24], 0, 1, 'hDoor', NC);
    for (let k = 0; k < 3; k++) addS(statics, boxB(1.8, 0.16, 0.35), mat('#cfc8bc'), [-6.2, k * 0.16, 4.55 - k * 0.3 + 0.3], 0, 1, 'steps' + k, NC);
    // Briefkästen
    addS(statics, box(0.6, 0.4, 0.12), mat('#f2c14e'), [-7.3, 1.4, 4.28], 0, 1, 'mail', NC); }

  // ================= Wohnung: Wände, Boden, Decke =================
  const plankTex = canvasTex(1024, 1024, (g, w, h) => {
    const rows = 16; for (let r = 0; r < rows; r++) { const off = (r % 3) * 120; g.fillStyle = r % 2 ? '#e2bf8f' : '#dcb684'; g.fillRect(0, r * h / rows, w, h / rows);
      g.fillStyle = 'rgba(120,80,40,0.25)'; g.fillRect(0, r * h / rows, w, 3); for (let x = off; x < w + 400; x += 380) g.fillRect(x % w, r * h / rows, 3, h / rows); } }, [3.5, 3.5]);
  add(scene, new THREE.PlaneGeometry(8, 7), mat('#ffffff', { map: plankTex }), [0, FY + 0.001, 0.5], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
  const wallM = mat('#f1ece4'), wallFl = mat('#e6eef4'), outM = mat('#f3e3cf');
  const W = (geo, m, pos, rot, key) => add(statics, geo, m, pos, rot, 1, { cast: false, group: key });
  // Frontwand (z=4) mit 3 Fenstern; innen hell, außen Fassade (zweite Schicht)
  const fHoles = [[WINF[0][0], 0.9, WINF[0][1], 2.3], [WINF[1][0], 0.9, WINF[1][1], 2.3], [WINFL[0], 0.9, WINFL[1], 2.3]];
  W(wallGeo(-4.2, 4.2, WH + 0.05, WT, fHoles), wallM, [0, FY, APT.z1], 0, 'wFront');
  // Rückwand (z=-3) mit Balkontür + Fenster (Wohnzimmer) und Flurfenster
  const bHoles = [[BDOOR.x0, 0.0001, BDOOR.x1, BDOOR.h], [WINB[0], 0.9, WINB[1], 2.3], [-3.2, 0.9, -2.4, 2.3]];
  W(wallGeo(-4.2, 4.2, WH + 0.05, WT, bHoles), wallM, [0, FY, APT.z0 - WT], 0, 'wBack');
  // linke Wand (x=-4) mit Wohnungstür, rechte Wand (x=4)
  W(wallGeo(-3.2, 4.2, WH + 0.05, WT, [[FDOOR.z0, 0.0001, FDOOR.z1, FDOOR.h]]), wallFl, [APT.x0, FY, 0], [0, -Math.PI / 2, 0], 'wLeft');
  W(wallGeo(-4.2, 3.2, WH + 0.05, WT), wallM, [APT.x1, FY, 0], [0, Math.PI / 2, 0], 'wRight');
  // Trennwand Flur | Wohnzimmer mit Durchgang
  W(wallGeo(-3.0, 4.0, WH + 0.04, 0.12, [[PDOOR.z0, 0.0001, PDOOR.z1, PDOOR.h]]), wallFl, [PART + 0.06, FY, 0], [0, -Math.PI / 2, 0], 'wPart');
  // Decke (innen) + Stuck-Leiste + Lampe
  add(statics, box(8.4, 0.1, 7.4), new THREE.MeshLambertMaterial({ color: '#f6f2ee', emissive: '#3a3630' }), [0, FY + WH + 0.05, 0.5], 0, 1, { cast: false, group: 'ceil' });
  for (const [x, z, w, d] of [[1.2, 3.97, 5.6, 0.06], [1.2, -2.97, 5.6, 0.06], [3.97, 0.5, 0.06, 7], [PART + 0.15, 0.5, 0.06, 7]]) addS(statics, box(w, 0.08, d), mat('#ffffff'), [x, FY + WH - 0.04, z], 0, 1, 'stuck', NC);
  addS(statics, new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), lampM, [1.2, FY + WH - 0.25, 0.6], 0, 1, 'pend', NC);
  addS(statics, new THREE.ConeGeometry(0.24, 0.2, 24, 1, true), mat('#f2c14e', { side: THREE.DoubleSide }), [1.2, FY + WH - 0.58, 0.6], 0, 1, 'pend', NC);
  addS(statics, new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), lampM, [-2.8, FY + WH - 0.25, 0.5], 0, 1, 'pend', NC);
  addS(statics, new THREE.SphereGeometry(0.16, 16, 12), mat('#ffffff'), [-2.8, FY + WH - 0.6, 0.5], 0, 1, 'pend2', NC);
  // Sockelleisten (4 mm vor der Wand)
  const sk = mat('#c99a63');
  for (const [x, z, w, d] of [[1.2, 3.985, 5.5, 0.02], [1.2, -2.985, 5.5, 0.02], [3.985, 0.5, 0.02, 6.9], [PART + 0.135, 0.5, 0.02, 6.9], [-2.8, 3.985, 2.2, 0.02], [-2.8, -2.985, 2.2, 0.02], [-3.985, -0.6, 0.02, 4.7], [PART - 0.015, 0.5, 0.02, 6.9]]) addS(statics, box(w, 0.08, d), sk, [x, FY + 0.04, z], 0, 1, 'skirt', NC);
  // Fenster (Rahmen + Glanzstreifen statt Farbfilter)
  const fr = mat('#ffffff');
  const glassM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, depthWrite: false });
  const windowAt = (x0, x1, z, y0 = 0.9, y1 = 2.3) => { const cx = (x0 + x1) / 2, w = x1 - x0, h = y1 - y0, g = group(statics, [cx, FY + y0, z]);
    for (const [ww, hh, x, y] of [[w, 0.07, 0, 0.035], [w, 0.07, 0, h - 0.035], [0.07, h, -w / 2 + 0.035, h / 2], [0.07, h, w / 2 - 0.035, h / 2], [0.05, h, 0, h / 2]]) addS(g, box(ww, hh, 0.08), fr, [x, y, 0], 0, 1, 'winF', NC);
    add(g, new THREE.PlaneGeometry(0.08, h * 0.7), glassM, [-w * 0.2, h * 0.55, 0.01], [0, 0, 0.5], 1, { cast: false, noPass: true, group: 'glint' });
    addS(statics, box(w + 0.16, 0.05, 0.3), mat('#f4f1ea'), [cx, FY + y0 - 0.02, z + (z > 0 ? -0.12 : 0.12)], 0, 1, 'sill', NC); };
  for (const [a, b] of WINF) windowAt(a, b, APT.z1 + WT / 2); windowAt(WINFL[0], WINFL[1], APT.z1 + WT / 2);
  windowAt(WINB[0], WINB[1], APT.z0 - WT / 2); windowAt(-3.2, -2.4, APT.z0 - WT / 2);
  // Balkontür (offen, Flügel nach innen geklappt) + Wohnungstür (bewegt)
  { const dw = BDOOR.x1 - BDOOR.x0, g = group(statics, [BDOOR.x0 + 0.02, FY, APT.z0 + 0.02], [0, -1.35, 0]);
    for (const [w, h, x, y] of [[dw, 0.08, dw / 2, 0.04], [dw, 0.07, dw / 2, BDOOR.h - 0.04], [0.07, BDOOR.h, 0.035, BDOOR.h / 2], [0.07, BDOOR.h, dw - 0.035, BDOOR.h / 2], [dw, 0.05, dw / 2, 1.0]]) addS(g, box(w, h, 0.07), fr, [x, y, 0], 0, 1, 'bdoor', NC);
    for (const [x, y, w, h] of [[BDOOR.x0, BDOOR.h + 0.03, dw + 0.12, 0.06]]) addS(statics, box(w, h, 0.1), fr, [x + dw / 2, FY + y, APT.z0 - 0.05], 0, 1, 'bdoorF', NC); }
  O.fdoor = group(scene, [APT.x0 + 0.02, FY, FDOOR.z0 + 0.02]);
  add(O.fdoor, boxB(0.05, FDOOR.h - 0.02, FDOOR.z1 - FDOOR.z0 - 0.04), mat('#ffffff'), [0, 0.005, (FDOOR.z1 - FDOOR.z0 - 0.04) / 2], 0, 1, { group: 'fdoor' });
  add(O.fdoor, new THREE.SphereGeometry(0.035, 10, 8), mat('#c9a24f'), [0.05, 1.0, FDOOR.z1 - FDOOR.z0 - 0.15], 0, 1, { group: 'fdoorK' });
  // Treppenhaus hinter der Tür (angedeutet, mit Decke)
  { const sx = APT.x0 - 1.3, sz = (FDOOR.z0 + FDOOR.z1) / 2;
    add(scene, new THREE.PlaneGeometry(2.4, 3), mat('#cfc8bc'), [sx, FY + 0.003, sz], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'stair' });
    addS(statics, boxB(0.12, WH, 3), mat('#e7dcc8'), [sx - 1.2, FY, sz], 0, 1, 'stairW', NC);
    for (const dz of [-1.5, 1.5]) addS(statics, boxB(2.4, WH, 0.12), mat('#e7dcc8'), [sx, FY, sz + dz], 0, 1, 'stairW', NC);
    addS(statics, box(2.6, 0.1, 3.2), mat('#f6f2ee'), [sx, FY + WH + 0.05, sz], 0, 1, 'stairC', NC);
    for (let k = 0; k < 6; k++) addS(statics, boxB(1.0, 0.17, 0.3), mat('#b9b2a6'), [sx - 0.5, FY + k * 0.17, sz - 1.2 + k * 0.3], 0, 1, 'stairS', NC); }

  // ================= Möbel Wohnzimmer =================
  { // Sofa rechts
    addS(statics, boxB(0.85, 0.42, 2.0), mat('#e9a23b'), [3.48, FY, 0.4], 0, 1, 'sofa'); addS(statics, boxB(0.22, 0.42, 2.0), mat('#d9912e'), [3.85, FY + 0.42, 0.4], 0, 1, 'sofaB');
    for (const z of [-0.62, 1.42]) addS(statics, boxB(0.85, 0.25, 0.18), mat('#d9912e'), [3.48, FY + 0.42, z], 0, 1, 'sofaA');
    for (const z of [-0.1, 0.8]) addS(statics, new THREE.SphereGeometry(1, 14, 10), mat('#7fb0e0'), [3.6, FY + 0.62, z], 0, [0.08, 0.16, 0.2], 'pillow');
    // Teppich
    add(scene, new THREE.PlaneGeometry(2.6, 2.0), mat('#b9d3e6'), [1.6, FY + 0.006, 0.6], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'rug' });
    add(scene, new THREE.PlaneGeometry(2.3, 1.7), mat('#d7e6f1'), [1.6, FY + 0.009, 0.6], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'rug' });
    // Regal an der Trennwand (hinten), Bücher
    addS(statics, boxB(0.36, 2.0, 1.3), mat('#ffffff'), [PART + 0.32, FY, -2.1 + 0.95], 0, 1, 'shelf');
    for (let k = 0; k < 4; k++) for (let b = 0; b < 7; b++) addS(statics, boxB(0.2, 0.26 + (b % 3) * 0.03, 0.1), mat(['#e0574b', '#4f8fd6', '#f2c14e', '#7fbf7f', '#b07fd0'][(k + b) % 5]), [PART + 0.4, FY + 0.12 + k * 0.48, -1.65 + b * 0.13], 0, 1, 'book' + ((k + b) % 5));
    // TV-Lowboard + TV an der Trennwand vorne
    addS(statics, boxB(0.4, 0.42, 1.5), mat('#ffffff'), [PART + 0.32, FY, 2.4], 0, 1, 'tvb');
    addS(statics, boxB(0.06, 0.66, 1.1), mat('#2b2f38'), [PART + 0.22, FY + 0.44, 2.4], 0, 1, 'tv');
    // Stehlampe, Bild, Pflanze klein
    addS(statics, new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), lampM, [3.6, FY + 0.015, -2.6], 0, 1, 'fl'); addS(statics, new THREE.CylinderGeometry(0.015, 0.015, 1.6, 8), lampM, [3.6, FY + 0.8, -2.6], 0, 1, 'fl');
    addS(statics, new THREE.CylinderGeometry(0.16, 0.24, 0.3, 18, 1, true), mat('#fff1c0', { side: THREE.DoubleSide }), [3.6, FY + 1.7, -2.6], 0, 1, 'flS');
    addS(statics, box(0.04, 0.6, 0.9), mat('#9fd0e8'), [3.88, FY + 1.6, 0.4], 0, 1, 'pic'); addS(statics, box(0.03, 0.5, 0.8), mat('#f6e7a8'), [3.85, FY + 1.6, 0.4], 0, 1, 'pic2');
    // Esstisch hinten links + Stühle
    addS(statics, boxB(1.0, 0.04, 0.7), mat('#c99a63'), [2.6, FY + 0.72, -2.2], 0, 1, 'tbl'); for (const [dx, dz] of [[-0.42, -0.28], [0.42, -0.28], [-0.42, 0.28], [0.42, 0.28]]) addS(statics, boxB(0.04, 0.72, 0.04), mat('#a07a4a'), [2.6 + dx, FY, -2.2 + dz], 0, 1, 'tblL');
    for (const dx of [2.3, 2.9]) { addS(statics, boxB(0.38, 0.04, 0.38), mat('#7fbf7f'), [dx, FY + 0.44, -1.72], 0, 1, 'chair'); addS(statics, box(0.38, 0.45, 0.04), mat('#7fbf7f'), [dx, FY + 0.7, -1.54], 0, 1, 'chair'); for (const [a, b] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) addS(statics, boxB(0.03, 0.44, 0.03), mat('#5f9f5a'), [dx + a, FY, -1.72 + b], 0, 1, 'chairL'); } }
  // Bild + Pflanze über der Höhlen-Ecke
  addS(statics, box(0.7, 0.5, 0.03), mat('#c99a63'), [-0.85, FY + 1.55, APT.z0 + 0.016], 0, 1, 'picD', NC);
  addS(statics, box(0.6, 0.4, 0.02), mat('#9fd0e8'), [-0.85, FY + 1.55, APT.z0 + 0.034], 0, 1, 'picD2', NC);
  addS(statics, new THREE.SphereGeometry(0.12, 12, 8), mat('#f2c14e'), [-0.75, FY + 1.5, APT.z0 + 0.04], 0, [1, 1, 0.2], 'picSun', NC);
  addS(statics, new THREE.CylinderGeometry(0.13, 0.1, 0.26, 14), mat('#e98aa5'), [-0.1, FY + 0.13, -2.75], 0, 1, 'pot2');
  for (let k = 0; k < 5; k++) addS(statics, new THREE.SphereGeometry(0.1, 10, 8), mat('#5fa35a'), [-0.1 + Math.cos(k * 1.3) * 0.05, FY + 0.38 + (k % 2) * 0.1, -2.75 + Math.sin(k * 1.3) * 0.05], 0, [0.8, 1.4, 0.8], 'plant2');
  // Flur: Garderobe, Schuhregal, Läufer, Spiegel
  { add(scene, new THREE.PlaneGeometry(0.9, 5.4), mat('#e98aa5'), [-2.78, FY + 0.006, -0.1], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'runner' });
    add(scene, new THREE.PlaneGeometry(0.7, 5.2), mat('#f4c0bc'), [-2.78, FY + 0.009, -0.1], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'runner' });
    addS(statics, boxB(0.32, 0.45, 0.9), mat('#ffffff'), [-3.8, FY, 1.75], 0, 1, 'shoeR');
    for (let k = 0; k < 3; k++) addS(statics, boxB(0.26, 0.08, 0.1), mat(['#2f2f37', '#e0574b', '#4f8fd6'][k]), [-3.78, FY + 0.45, 1.45 + k * 0.28], 0, 1, 'shoeOn' + k);
    addS(statics, box(0.04, 0.06, 1.0), mat('#c99a63'), [-3.88, FY + 1.75, 1.75], 0, 1, 'hook');
    for (let k = 0; k < 2; k++) addS(statics, boxB(0.12, 0.8, 0.4), mat(['#4f8fd6', '#e9a23b'][k]), [-3.82, FY + 0.95, 1.5 + k * 0.5], 0, 1, 'coat' + k);
    addS(statics, box(0.03, 0.9, 0.6), mat('#cfe8f6'), [-3.88, FY + 1.4, -1.5], 0, 1, 'mirror'); addS(statics, box(0.02, 1.0, 0.7), mat('#c99a63'), [-3.895, FY + 1.4, -1.5], 0, 1, 'mirrorF'); }
  // Pflanze im großen Topf (wird umgegraben)
  { const g = group(statics, [POT.x, FY, POT.z]);
    addS(g, new THREE.CylinderGeometry(0.24, 0.18, 0.4, 20), mat('#c4692d'), [0, 0.2, 0], 0, 1, 'pot');
    addS(g, new THREE.CylinderGeometry(0.21, 0.21, 0.03, 20), mat('#5a3f2a'), [0, 0.39, 0], 0, 1, 'potE', NC);
    for (let k = 0; k < 9; k++) { const a = k * 0.7; addS(g, new THREE.SphereGeometry(0.17, 12, 8), mat('#5fa35a'), [Math.cos(a) * 0.1, 0.75 + (k % 3) * 0.18, Math.sin(a) * 0.1], 0, [0.7, 1.5, 0.7], 'plant'); }
    addS(g, new THREE.CylinderGeometry(0.02, 0.025, 0.5, 6), mat('#6f5a3c'), [0, 0.6, 0], 0, 1, 'stem'); }
  O.soil = [[-0.35, 0.1], [-0.5, -0.15], [-0.28, -0.32], [-0.6, 0.12], [-0.45, 0.32]].map(([dx, dz], k) => add(scene, new THREE.CylinderGeometry(0.09 + (k % 2) * 0.03, 0.1, 0.02, 12), mat('#5a3f2a'), [POT.x + dx, FY + 0.012, POT.z + dz], 0, [1, 1, 0.8], { group: 'soil' + k, cast: false }));
  // Schuh (angekaut)
  O.shoe = group(scene, [0, 0, 0]);
  { add(O.shoe, boxB(0.1, 0.05, 0.27), mat('#ffffff'), [0, 0, 0], 0, 1, { group: 'shoe' }); add(O.shoe, boxB(0.095, 0.07, 0.16), mat('#e0574b'), [0, 0.05, -0.05], 0, 1, { group: 'shoe' });
    add(O.shoe, new THREE.SphereGeometry(1, 12, 8), mat('#e0574b'), [0, 0.05, 0.07], 0, [0.048, 0.045, 0.07], { group: 'shoe' });
    add(O.shoe, box(0.06, 0.004, 0.1), mat('#ffffff'), [0, 0.12, -0.03], 0, 1, { group: 'shoeL' }); }
  O.fluff = [0, 1, 2, 3, 4].map(k => add(scene, new THREE.IcosahedronGeometry(0.018, 0), mat('#f7f4ee', { flatShading: true }), [0, 0, 0], 0, 1, { group: 'fluff' + k }));

  // ================= Transportbox (hohl, Gittertür) =================
  O.crate = group(scene, [CRATE.x, FY, CRATE.z], [0, -Math.PI / 2, 0]);   // Öffnung zeigt nach -x (zur Zimmermitte)
  { const L = 0.82, Wd = 0.56, H = 0.64, t = 0.02, sh = mat('#9aa7b4'), sh2 = mat('#e8ecf0');
    add(O.crate, boxB(Wd, t, L), sh, [0, 0.004, 0], 0, 1, { group: 'crate' });
    add(O.crate, box(Wd - 0.06, 0.01, L - 0.06), mat('#7fb0e0'), [0, 0.03, 0], 0, 1, { group: 'crateP', cast: false });
    for (const sx of [-1, 1]) { add(O.crate, wallGeo(-L / 2, L / 2, H, t, [[-0.26, 0.26, -0.08, 0.46], [0.02, 0.26, 0.22, 0.46]]), sh2, [sx * (Wd / 2 - (sx > 0 ? t : 0)), 0, 0], [0, Math.PI / 2, 0], 1, { group: 'crate' }); }
    add(O.crate, boxB(Wd, H, t), sh2, [0, 0, -L / 2], 0, 1, { group: 'crate' });
    add(O.crate, boxB(Wd + 0.002, t, L + 0.002), sh, [0, H, 0], 0, 1, { group: 'crate' });
    add(O.crate, box(0.24, 0.04, 0.06), mat('#5f6670'), [0, H + 0.04, 0], 0, 1, { group: 'crateH' });
    // Tür vorne (+z), Scharnier links
    O.crateDoor = group(O.crate, [-Wd / 2 + 0.02, 0.02, L / 2 + 0.012]);
    const gs = []; const bx = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); gs.push(g); };
    const dw = Wd - 0.04, dh = H - 0.04;
    bx(dw, 0.02, 0.02, dw / 2, 0.01, 0); bx(dw, 0.02, 0.02, dw / 2, dh - 0.01, 0); bx(0.02, dh, 0.02, 0.01, dh / 2, 0); bx(0.02, dh, 0.02, dw - 0.01, dh / 2, 0);
    for (let x = 0.07; x < dw - 0.03; x += 0.055) bx(0.008, dh, 0.008, x, dh / 2, 0);
    add(O.crateDoor, mergeGeometries(gs), mat('#5f6670'), [0, 0, 0], 0, 1, { group: 'crateD' }); }

  // ================= Bau 1: Schnüffelteppich =================
  O.sm = group(scene, [MAT.x, FY + 0.012, MAT.z]);
  { const { w, d } = MAT;
    const holeTex = canvasTex(256, 192, (g, W2, H2) => { g.fillStyle = '#4a4f5a'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#2f333b'; for (let x = 14; x < W2; x += 28) for (let y = 14; y < H2; y += 28) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } });
    O.smBase = add(O.sm, boxB(w, 0.014, d), [mat('#4a4f5a'), mat('#4a4f5a'), mat('#ffffff', { map: holeTex }), mat('#4a4f5a'), mat('#4a4f5a'), mat('#4a4f5a')], [0, 0, 0], 0, 1, { group: 'smBase', cast: false });
    O.smRows = []; const cols = ['#7fb0e0', '#a6e06a', '#f2c14e', '#e98aa5', '#b07fd0', '#7fd0c4', '#ff9f6a'];
    const NR = 7, NCOL = 11;
    for (let r = 0; r < NR; r++) { const row = group(O.sm, [0, 0.014, -d / 2 + 0.07 + r * (d - 0.14) / (NR - 1)]); const gs = [];
      for (let c = 0; c < NCOL; c++) { const x = -w / 2 + 0.07 + c * (w - 0.14) / (NCOL - 1);
        for (let k = 0; k < 3; k++) { const hh = 0.05 + ((r + c + k) % 3) * 0.01; const g = new THREE.BoxGeometry(0.016, hh, 0.007); g.translate(0, hh / 2, 0); g.rotateZ((k - 1) * 0.45); g.rotateY(k * 1.1 + c); g.translate(x, 0, 0); gs.push(g); } }
      add(row, mergeGeometries(gs), mat(cols[r]), [0, 0, 0], 0, 1, { group: 'smRow' + r }); O.smRows.push(row); }
    O.kibble = []; for (let k = 0; k < 14; k++) { const g = add(O.sm, new THREE.SphereGeometry(0.012, 8, 6), mat('#8a5a2a'), [-w / 2 + 0.1 + R() * (w - 0.2), 0.03, -d / 2 + 0.1 + R() * (d - 0.2)], 0, [1, 0.7, 1], { group: 'kib' + (k % 3), cast: false }); g.userData.y = 0.03; O.kibble.push(g); } }

  // ================= Bau 2: Suchstrecke (10 Kartons im Flur) =================
  O.cartons = CARTONS.map((c, k) => { const g = group(scene, [c.x, FY + 0.004, c.z], [0, (k % 3 - 1) * 0.18, 0]);
    const kc = mat('#c9a06a'), ki = mat('#a9824f'), bw = 0.34, bd = 0.3, bh = 0.26, t = 0.01;
    const floor = add(g, boxB(bw, t, bd), ki, [0, 0, 0], 0, 1, { group: 'ct' + k });
    const walls = [];
    for (const [px, pz, ry, w] of [[0, bd / 2, 0, bw], [0, -bd / 2, Math.PI, bw], [bw / 2, 0, Math.PI / 2, bd], [-bw / 2, 0, -Math.PI / 2, bd]]) {
      const hinge = group(g, [px, t, pz], [0, ry, 0]); const wg = group(hinge, [0, 0, 0]);
      add(wg, boxB(w - 0.003, bh, t), kc, [0, 0, -t / 2], 0, 1, { group: 'ct' + k }); walls.push(wg); }
    const flaps = [];
    for (const [px, pz, ry, w, dd] of [[0, bd / 2, 0, bw, bd / 2], [0, -bd / 2, Math.PI, bw, bd / 2]]) { const hinge = group(g, [px, t + bh, pz], [0, ry, 0]); const f = group(hinge, [0, 0, 0]);
      add(f, box(w - 0.006, t, dd - 0.004), kc, [0, t / 2 + 0.002 * flaps.length, -(dd - 0.004) / 2], 0, 1, { group: 'ct' + k }); flaps.push(f); }
    let treat = null;
    if (c.treat) { treat = group(g, [0, t + 0.02, 0]); const bm = mat('#f4e3c6'); add(treat, new THREE.CylinderGeometry(0.014, 0.014, 0.09, 8), bm, [0, 0, 0], [0, 0, Math.PI / 2], 1, { group: 'treat' }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(treat, new THREE.SphereGeometry(0.02, 8, 6), bm, [sx * 0.045, 0, sz * 0.012], 0, 1, { group: 'treat' }); }
    g.userData = { floor, walls, flaps, treat }; return g; });

  // ================= Napf + Bau 3: Futterbrett =================
  O.bowl = group(scene, [BOWL.x, FY, BOWL.z]);
  { add(O.bowl, new THREE.CylinderGeometry(0.13, 0.1, 0.07, 24, 1, true), mat('#c9ced6', { side: THREE.DoubleSide }), [0, 0.035, 0], 0, 1, { group: 'bowl' });
    add(O.bowl, new THREE.CylinderGeometry(0.1, 0.1, 0.006, 24), mat('#c9ced6'), [0, 0.003, 0], 0, 1, { group: 'bowl' });
    add(O.bowl, new THREE.TorusGeometry(0.13, 0.008, 6, 28), mat('#b5bcc6'), [0, 0.07, 0], [Math.PI / 2, 0, 0], 1, { group: 'bowl' });
    O.bowlFood = add(O.bowl, new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#8a5a2a'), [0, 0.01, 0], 0, [0.1, 0.05, 0.1], { group: 'bowlF', cast: false }); }
  O.fb = group(scene, [BOARD.x, FY + 0.004, BOARD.z]);
  { const { w, d } = BOARD, wood = mat('#e8c38e');
    O.fbBoard = add(O.fb, boxB(w, 0.035, d), wood, [0, 0, 0], 0, 1, { group: 'fbB' });
    O.fbPits = []; O.fbLids = []; O.fbFood = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = -w / 2 + 0.11 + c * (w - 0.22) / 3, z = -d / 2 + 0.1 + r * (d - 0.2) / 2, k = r * 4 + c;
      O.fbPits.push(add(O.fb, new THREE.CylinderGeometry(0.042, 0.042, 0.004, 18), mat('#6f4a2a'), [x, 0.037, z], 0, 1, { group: 'fbP' + k, cast: false }));
      O.fbFood.push(add(O.fb, new THREE.SphereGeometry(0.02, 8, 6), mat('#8a5a2a'), [x, 0.04, z], 0, [1, 0.6, 1], { group: 'fbF' + k, cast: false }));
      const lid = group(O.fb, [x, 0.041, z]);
      if ((r + c) % 2 === 0) { const hinge = group(lid, [0, 0, -0.05]); add(hinge, boxB(0.1, 0.018, 0.1), mat(['#e0574b', '#4f8fd6', '#7fbf7f'][r]), [0, 0, 0.05], 0, 1, { group: 'fbL' + k }); add(hinge, new THREE.SphereGeometry(0.014, 8, 6), mat('#ffffff'), [0, 0.022, 0.08], 0, 1, { group: 'fbL' + k }); lid.userData = { type: 'klappe', hinge }; }
      else { const sl = group(lid, [0, 0, 0]); add(sl, boxB(0.1, 0.02, 0.1), mat(['#f2c14e', '#b07fd0', '#e98aa5'][r]), [0, 0, 0], 0, 1, { group: 'fbL' + k }); add(sl, boxB(0.02, 0.03, 0.06), mat('#ffffff'), [0, 0.02, 0], 0, 1, { group: 'fbL' + k }); lid.userData = { type: 'schieber', sl }; }
      O.fbLids.push(lid); }
    // Schienen für Schieber
    O.fbRails = []; for (const z of [-d / 2 + 0.04, d / 2 - 0.04]) O.fbRails.push(add(O.fb, box(w - 0.06, 0.012, 0.016), mat('#c99a63'), [0, 0.041, z], 0, 1, { group: 'fbR' })); }

  // ================= Balkon + Bau 4: Buddelkiste =================
  { const bw = BAL.x1 - BAL.x0, bd = BAL.z0 - BAL.z1, cx = (BAL.x0 + BAL.x1) / 2, cz = (BAL.z0 + BAL.z1) / 2;
    addS(statics, boxB(bw, 0.18, bd + 0.2), mat('#d6cdbd'), [cx, FY - 0.18, cz + 0.1], 0, 1, 'balSlab');
    const tileTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e4ddd0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c1b2'; g.lineWidth = 4; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, [3, 1.5]);
    add(scene, new THREE.PlaneGeometry(bw, bd + 0.2), mat('#ffffff', { map: tileTex }), [cx, FY + 0.006, cz + 0.1], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'balFloor' });
    const parM = mat('#3f4450');
    addS(statics, box(bw + 0.06, 0.05, 0.06), parM, [cx, FY + 1.0, BAL.z1 + 0.03], 0, 1, 'parTop');
    for (const x of [BAL.x0 + 0.03, BAL.x1 - 0.03]) addS(statics, box(0.06, 0.05, bd - 0.01), parM, [x, FY + 1.006, cz + 0.005], 0, 1, 'parTop2');
    for (let x = BAL.x0 + 0.03; x <= BAL.x1; x += 0.14) addS(statics, boxB(0.025, 1.0, 0.025), parM, [x, FY, BAL.z1 + 0.03], 0, 1, 'parBar');
    for (let z = BAL.z1 + 0.17; z < BAL.z0; z += 0.14) for (const x of [BAL.x0 + 0.03, BAL.x1 - 0.03]) addS(statics, boxB(0.025, 1.0, 0.025), parM, [x, FY, z], 0, 1, 'parBar');
    addS(statics, new THREE.CylinderGeometry(0.15, 0.11, 0.3, 14), mat('#c4692d'), [BAL.x1 - 0.25, FY + 0.15, BAL.z1 + 0.3], 0, 1, 'bpot');
    addS(statics, new THREE.SphereGeometry(0.22, 12, 10), mat('#e98aa5'), [BAL.x1 - 0.25, FY + 0.45, BAL.z1 + 0.3], 0, 1, 'bplant');
    addS(statics, boxB(0.4, 0.04, 0.4), mat('#ffffff'), [BAL.x0 + 0.3, FY + 0.45, BAL.z1 + 0.35], 0, 1, 'btab'); addS(statics, boxB(0.04, 0.45, 0.04), mat('#ffffff'), [BAL.x0 + 0.3, FY, BAL.z1 + 0.35], 0, 1, 'btab'); }
  O.dig = group(scene, [(DIG.x0 + DIG.x1) / 2, FY + 0.006, (DIG.z0 + DIG.z1) / 2]);
  { const w = DIG.x1 - DIG.x0, d = DIG.z0 - DIG.z1, H = 0.3, t = 0.05, wood = mat('#c4934f'), wood2 = mat('#b5843f');
    O.digBoards = [[0, d / 2 - t / 2, w, t, 0], [0, -d / 2 + t / 2, w, t, 0], [w / 2 - t / 2, 0, t, d - 2 * t - 0.004, 1], [-w / 2 + t / 2, 0, t, d - 2 * t - 0.004, 1]]
      .map(([x, z, bw, bd, k], i) => add(O.dig, boxB(bw, H + (i % 2) * 0.004, bd), k ? wood2 : wood, [x, 0.002, z], 0, 1, { group: 'digB' + i }));
    O.digLiner = add(O.dig, boxB(w - 2 * t - 0.004, 0.006, d - 2 * t - 0.004), mat('#3f4450'), [0, 0.003, 0], 0, 1, { group: 'digL', cast: false });
    const sandTex = canvasTex(256, 256, (g, W2, H2) => { g.fillStyle = '#efd9a0'; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? 'rgba(180,140,80,0.25)' : 'rgba(255,255,255,0.3)'; g.fillRect(Math.random() * W2, Math.random() * H2, 3, 3); } });
    O.sand = add(O.dig, boxB(w - 2 * t - 0.006, 1, d - 2 * t - 0.006), [mat('#e6cf92'), mat('#e6cf92'), mat('#ffffff', { map: sandTex }), mat('#e6cf92'), mat('#e6cf92'), mat('#e6cf92')], [0, 0.008, 0], 0, [1, 0.001, 1], { group: 'sand', cast: false });
    O.toy = group(O.dig, [0.15, 0.4, -0.05]);
    add(O.toy, new THREE.SphereGeometry(0.06, 16, 12), mat('#e0574b'), [0, 0, 0], 0, 1, { group: 'toy' }); add(O.toy, new THREE.TorusGeometry(0.06, 0.008, 6, 20), mat('#ffffff'), [0, 0, 0], [0.4, 0, 0], 1, { group: 'toy' });
    O.toy2 = group(O.dig, [-0.3, 0.4, 0.15]); add(O.toy2, new THREE.CylinderGeometry(0.02, 0.02, 0.16, 8), mat('#4f8fd6'), [0, 0, 0], [0, 0, Math.PI / 2], 1, { group: 'toy2' }); for (const s of [-1, 1]) add(O.toy2, new THREE.SphereGeometry(0.03, 8, 6), mat('#4f8fd6'), [s * 0.08, 0, 0], 0, 1, { group: 'toy2' });
    O.sandHeaps = [[-0.2, -0.1], [0.25, 0.12], [0.0, -0.2]].map(([x, z], k) => add(O.dig, new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e6cf92'), [x, 0.2, z], 0, [0.12, 0.05, 0.1], { group: 'heap' + k, cast: false })); }

  // ================= Bau 5: Höhle (Rückzugsort) =================
  O.den = group(scene, [(DEN.x0 + DEN.x1) / 2, FY + 0.004, (DEN.z0 + DEN.z1) / 2]);
  { const w = DEN.x1 - DEN.x0, d = DEN.z1 - DEN.z0, h = DEN.h, t = 0.03, wood = mat('#e8c38e'), wood2 = mat('#d9b07a');
    O.denBase = add(O.den, boxB(w, 0.04, d), wood2, [0, 0, 0], 0, 1, { group: 'denBase' });
    O.denWalls = [[-w / 2 + t / 2, 0, t, d], [w / 2 - t / 2, 0, t, d], [0, -d / 2 + t / 2, w - 2 * t - 0.002, t]]
      .map(([x, z, ww, dd], k) => add(O.den, boxB(ww, h, dd), k === 2 ? wood2 : wood, [x, 0.04, z], 0, 1, { group: 'denW' + k }));
    O.denRoof = group(O.den, [0, 0.04 + h, 0]);
    for (const s of [-1, 1]) add(O.denRoof, box(w * 0.58, 0.03, d + 0.1), mat('#c4692d'), [s * w * 0.24, 0.13, 0], [0, 0, -s * 0.5], 1, { group: 'denR' });
    add(O.denRoof, prism(w - 0.02, 0.26, t), wood, [0, 0, -d / 2 + t / 2], 0, 1, { group: 'denGable' });
    O.cushion = add(O.den, new THREE.SphereGeometry(1, 22, 12), mat('#7fb0e0'), [0, 0.09, 0.02], 0, [w * 0.42, 0.06, d * 0.42], { group: 'cushion' });
    O.blanket = add(O.den, boxB(w * 0.5, 0.02, d * 0.3), mat('#f2c14e'), [w * 0.15, 0.135, -d * 0.18], [0, 0.3, 0], 1, { group: 'blanket', cast: false });
    // Namensschild
    const nt = canvasTex(256, 96, (g, W2, H2) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#7a4a2a'; g.font = '800 56px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BRUNO', W2 / 2, H2 / 2 + 4); });
    O.denSign = add(O.den, new THREE.PlaneGeometry(0.26, 0.1), mat('#ffffff', { map: nt }), [0, 0.04 + h - 0.04, d / 2 + 0.006], 0, 1, { group: 'denS', cast: false }); }

  // ================= Gassi-Routen (gestrichelte Linien am Boden) =================
  const route = (pts, color, key) => { const gs = []; const segs = [];
    for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], [bx2, bz] = pts[i + 1], L = Math.hypot(bx2 - ax, bz - az); segs.push([ax, az, bx2, bz, L]); }
    const total = segs.reduce((s, x) => s + x[4], 0); const dash = 1.1; const n = Math.floor(total / dash); const items = [];
    for (let k = 0; k < n; k++) { let s = k * dash + 0.3; let seg = segs[0]; for (const sg of segs) { if (s <= sg[4]) { seg = sg; break; } s -= sg[4]; }
      const [ax, az, bx2, bz, L] = seg, u = Math.min(1, s / L); const x = ax + (bx2 - ax) * u, z = az + (bz - az) * u, ang = Math.atan2(bx2 - ax, bz - az);
      const m = add(scene, box(0.34, 0.03, 0.7), mat(color), [x, 0.16 + (key === 'b' ? 0.002 : key === 'c' ? 0.004 : 0), z], [0, ang, 0], 1, { group: 'route' + key, cast: false }); items.push(m); }
    return items; };
  // Start: Hauseingang (x -6.2, z 4.8)
  O.routes = {
    a: route([[-6.2, 4.9], [-6.2, 5.3], [-24, 5.3], [-30, 5.3], [-30, -8], [-30, -30], [-43, -30], [-43, -2], [-30, -2], [-30, 5.3]], '#7fd04a', 'a'),
    b: route([[-6.2, 4.9], [-6.2, 5.3], [29, 5.3], [37.6, 5.3], [37.6, -20], [37.6, -40], [37.6, 30], [37.6, 13.6], [29, 13.6]], '#3fa9f5', 'b'),
    c: route([[-6.2, 4.9], [-6.2, 9.5], [-6.2, 26], [22, 26], [22, 13.6], [11, 13.6]], '#ff9f1a', 'c'),
  };

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * Math.PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * Math.PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * Math.PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 6; O.sun.shadow.blurSamples = 8; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  mergeStatics(statics);
  O.dog = makeDog(); scene.add(O.dog);
  scene.background = new THREE.Color(SKY);
  return O;
}

// ---------------- Hund (Beagle, +z = vorne, Wurzel = Boden zwischen den Pfoten, Schulterhöhe ~0,38 m) ----------------
export function makeDog() {
  const G = { group: 'dog' };
  const tan = mat('#d08a45'), white = mat('#f7f4ee'), black = mat('#2e2a2a'), dark = mat('#1a1a21');
  const root = new THREE.Group();
  const body = new THREE.Group(); body.position.set(0, 0.26, 0); root.add(body);
  add(body, new THREE.SphereGeometry(1, 24, 16), white, [0, -0.01, 0], 0, [0.12, 0.115, 0.25], G);
  add(body, new THREE.SphereGeometry(1, 24, 16), tan, [0, 0.012, -0.01], 0, [0.123, 0.105, 0.235], G);
  add(body, new THREE.SphereGeometry(1, 24, 16), black, [0, 0.055, -0.04], 0, [0.112, 0.07, 0.17], G);          // Sattel
  add(body, new THREE.SphereGeometry(1, 20, 14), white, [0, 0.02, 0.17], 0, [0.1, 0.12, 0.1], G);                // Brust
  // Kopf (an Hals-Gelenk)
  const neck = new THREE.Group(); neck.position.set(0, 0.07, 0.2); body.add(neck);
  add(neck, new THREE.CylinderGeometry(0.06, 0.075, 0.14, 14), tan, [0, 0.05, 0.02], [0.5, 0, 0], 1, G);
  const head = new THREE.Group(); head.position.set(0, 0.12, 0.06); neck.add(head);
  add(head, new THREE.SphereGeometry(0.085, 24, 18), tan, [0, 0, 0], 0, [1, 0.95, 1.05], G);
  add(head, new THREE.SphereGeometry(1, 16, 10), white, [0, 0.03, 0.06], [0.4, 0, 0], [0.018, 0.06, 0.03], G);   // Blesse
  const muzzle = new THREE.Group(); muzzle.position.set(0, -0.03, 0.075); head.add(muzzle);
  add(muzzle, new THREE.SphereGeometry(1, 18, 12), white, [0, 0, 0.02], 0, [0.05, 0.045, 0.07], G);
  const nose = add(muzzle, new THREE.SphereGeometry(1, 14, 10), dark, [0, 0.016, 0.085], 0, [0.024, 0.018, 0.016], G);
  add(muzzle, new THREE.SphereGeometry(0.005, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [-0.008, 0.028, 0.094], 0, 1, { ...G, cast: false });
  const jaw = new THREE.Group(); jaw.position.set(0, -0.022, -0.01); muzzle.add(jaw);
  add(jaw, new THREE.SphereGeometry(1, 14, 8), white, [0, -0.008, 0.04], 0, [0.04, 0.02, 0.055], G);
  const tongue = add(jaw, new THREE.SphereGeometry(1, 12, 8), mat('#f08a9a'), [0, -0.012, 0.07], 0, [0.022, 0.006, 0.035], G);
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.04, 0.022, 0.068); head.add(e);
    add(e, new THREE.SphereGeometry(0.019, 14, 10), dark, [0, 0, 0], 0, [1, 1, 0.6], G);
    add(e, new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), [s * -0.004, 0.007, 0.011], 0, 1, { ...G, cast: false }); eyes.push(e); }
  const ears = [-1, 1].map(s => { const eg = new THREE.Group(); eg.position.set(s * 0.078, 0.035, -0.005); head.add(eg);
    const geo = new THREE.SphereGeometry(1, 16, 12); geo.translate(0, -1, 0);
    add(eg, geo, mat('#8a4f22'), [0, 0, 0], 0, [0.018, 0.075, 0.05], G); eg.userData.s = s; return eg; });
  // Beine (Gelenk an der Hüfte/Schulter)
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const lg = new THREE.Group(); lg.position.set(sx * 0.072, 0.0, sz * 0.15); body.add(lg);
    const upper = new THREE.CylinderGeometry(0.036, 0.03, 0.16, 12); upper.translate(0, -0.08, 0);
    add(lg, upper, sz > 0 ? white : tan, [0, 0, 0], 0, 1, G);
    const low = new THREE.Group(); low.position.set(0, -0.16, 0); lg.add(low);
    const lower = new THREE.CylinderGeometry(0.03, 0.027, 0.1, 12); lower.translate(0, -0.05, 0);
    add(low, lower, white, [0, 0, 0], 0, 1, G);
    add(low, new THREE.SphereGeometry(1, 12, 8), white, [0, -0.095, 0.015], 0, [0.034, 0.022, 0.045], G);
    lg.userData = { sx, sz, low }; return lg; });
  // Schwanz (aufrecht, weiße Spitze)
  const tail = new THREE.Group(); tail.position.set(0, 0.06, -0.23); tail.rotation.x = -0.6; body.add(tail);
  { const g1 = new THREE.CylinderGeometry(0.014, 0.022, 0.17, 10); g1.translate(0, 0.085, 0); add(tail, g1, tan, [0, 0, 0], 0, 1, G);
    add(tail, new THREE.SphereGeometry(1, 10, 8), white, [0, 0.18, 0], 0, [0.016, 0.035, 0.016], G); }
  root.userData = { body, neck, head, muzzle, jaw, tongue, nose, eyes, ears, legs, tail };
  return root;
}
// p: { x, z, y, rot, tf, walk, sniff, lie, sleep, dig, wag, chew, sit, look, headUp, pant, show }
export function poseDog(D, p) {
  const u = D.userData, tf = p.tf || 0, ph = p.ph || 0;
  D.visible = p.show !== 0;
  D.position.set(p.x, p.y || 0, p.z); D.rotation.set(0, p.rot || 0, 0);
  const walk = p.walk || 0, sniff = p.sniff || 0, lie = p.lie || 0, dig = p.dig || 0, sit = p.sit || 0, sleep = p.sleep || 0;
  const gait = tf * 9 + ph;
  const bob = walk * Math.abs(Math.sin(gait)) * 0.012 + Math.sin(tf * 2.1 + ph) * 0.002 * (1 - walk);
  // Körper: liegen senkt ab, sitzen kippt nach hinten
  u.body.position.y = 0.26 - lie * 0.14 - sit * 0.06 + bob;
  u.body.rotation.x = -sit * 0.45 + dig * 0.12 + sniff * 0.05;
  u.body.position.z = -sit * 0.04;
  // Beine
  u.legs.forEach((lg, i) => { const { sx, sz, low } = lg.userData; const phase = (sx * sz > 0 ? 0 : Math.PI);
    let a = walk * Math.sin(gait + phase) * 0.55;
    if (dig && sz > 0) a = -0.9 - 0.6 * Math.max(0, Math.sin(tf * 16 + (sx > 0 ? Math.PI : 0)));
    let k = walk * Math.max(0, Math.sin(gait + phase + 1.2)) * 0.6;
    // liegen: Vorderbeine nach vorne, Hinterbeine angewinkelt
    if (lie) { if (sz > 0) { a = lerpN(a, -1.45, lie); k = lerpN(k, 0, lie); } else { a = lerpN(a, -1.3, lie); k = lerpN(k, 1.5, lie); } }
    if (sit && sz < 0) { a = lerpN(a, -0.9, sit); k = lerpN(k, 1.6, sit); }
    if (sit && sz > 0) { a = lerpN(a, 0.35, sit); }
    lg.rotation.set(a, 0, 0); low.rotation.set(k, 0, 0); });
  // Kopf
  const sn = sniff * (0.65 + 0.08 * Math.sin(tf * 7 + ph));
  u.neck.rotation.x = sn + lie * 0.25 - (p.headUp || 0) * 0.3 + sit * 0.4 + dig * 0.35;
  u.head.rotation.set(sn * 0.35 + sleep * 0.35 - (p.headUp || 0) * 0.2, (p.look || 0) + Math.sin(tf * 1.3 + ph) * 0.08 * (1 - sleep), (p.tilt || 0));
  u.nose.scale.set(0.024 * (1 + 0.15 * sniff * Math.max(0, Math.sin(tf * 22))), 0.018, 0.016);
  const chew = p.chew || 0;
  u.jaw.rotation.x = (p.pant || 0) * (0.18 + 0.06 * Math.sin(tf * 12)) + chew * (0.15 + 0.15 * Math.sin(tf * 10));
  u.tongue.visible = (p.pant || 0) > 0.3 && !chew;
  u.ears.forEach(e => { e.rotation.set(walk * Math.sin(gait * 2) * 0.12 + dig * 0.3, 0, e.userData.s * (0.18 + 0.08 * walk * Math.sin(gait))); });
  const wag = p.wag ?? 0.4;
  u.tail.rotation.set(-0.6 + lie * 0.9 + sit * 0.8 + sleep * 0.6, 0, Math.sin(tf * (8 + 10 * wag) + ph) * (0.12 + 0.5 * wag) * (1 - sleep));
  const blink = sleep > 0.5 || (Math.sin(tf * 1.2 + ph * 3) > 0.985);
  u.eyes.forEach(e => e.scale.set(1, blink ? 0.12 : 1, 1));
}
const lerpN = (a, b, t) => a + (b - a) * t;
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
