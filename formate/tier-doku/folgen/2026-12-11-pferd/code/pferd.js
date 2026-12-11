// Tier-Doku #13 – Pferd: Bauernhof am Dorfrand.
// Hof (Wohnhaus, Scheune, alter Boxenstall, Auto + Pferdeanhänger), Dorfstraße mit Häusern im Norden,
// Nachbarhöfe, Felder, Waldrand + Hügel als Horizont-Ring.
// Bauten: Offenstall (Fundament, Pfosten, Rückwand, Dach, Stroh), Paddock (Kies, Sand, Holzzaun),
// Heuraufe (Rahmen, Pfosten, Heu, Dach, Netz), Eimer + Selbsttränke (Trog, Rohr, Wasser),
// Weide (Pfosten, zwei Reihen Band, Tor), Wälzplatz (Balken, Sand). Zwei Pferde.
// Einheiten = Meter, Boden y = 0. Norden = +z (Hof, Dorf), Süden = -z (Stall, Paddock, Weide).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prism(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
const PI = Math.PI;

// ---------------- Layout ----------------
export const STALL = { x0: -6, x1: 6, z0: -16, z1: -11, hf: 3.0, hb: 2.4 };     // Offenstall, offen nach +z
export const PAD = { x0: -7, x1: 7, z0: -11, z1: -1 };                         // Paddock vor dem Stall
export const WEIDE = { x0: 7, x1: 27, z0: -25, z1: -1 };                       // Weide östlich
export const WAELZ = { x0: 21.5, x1: 25.5, z0: -23.5, z1: -19.5 };            // Wälzplatz (Ecke)
export const GATE = { x: 7, z0: -7.2, z1: -4.8 };                              // Tor Paddock -> Weide
export const RAUFE = { x: -4, z: -5.5, w: 1.7, d: 1.2, h: 1.25 };              // Heuraufe
export const TROG = { x0: 3.9, x1: 5.5, z0: -10.85, z1: -10.35, h: 0.75 };     // Selbsttränke (vor der Stallfront, Ostende)
export const EIMER = { x: 1.6, z: -9.2 };
export const BOXST = { x0: -5.5, x1: -1.5, z0: 9, z1: 13.5, h: 2.7 };         // alter Boxenstall (Einzelbox), Tür nach -z
export const BOXDOOR = { x0: -4.15, x1: -2.85 };
export const TRAILER = { x: 3.2, z0: 3.6, z1: 7.4, w: 1.75, h: 2.75 };         // Pferdeanhänger, Rampe hinten (-z)
export const NATUR = { x: -22, z: -46 };                                       // Wiese „in der Natur“
export const BLOCKS = [];
const SKY = '#bfe0f0';
const WALLC = ['#f2d7b6', '#cfe0ef', '#f3e6a8', '#e9c4c8', '#d8e8cf', '#efe1cc', '#f6c9a8', '#d9d2ec'];
const ROOFC = ['#c4692d', '#7d8aa6', '#b5502a', '#8f6a72', '#6f8f62', '#a85a3a'];
const winTex = (base, frame = '#ffffff', glass = '#8fc0de', cols = 2, rows = 2) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const cw = w / cols, rh = h / rows;
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { const x = c * cw + cw * 0.24, y = r * rh + rh * 0.22, ww = cw * 0.52, hh = rh * 0.55;
    g.fillStyle = glass; g.fillRect(x, y, ww, hh); g.strokeStyle = frame; g.lineWidth = 7; g.strokeRect(x, y, ww, hh); g.beginPath(); g.moveTo(x + ww / 2, y); g.lineTo(x + ww / 2, y + hh); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x - 6, y + hh + 3, ww + 12, 7); }
});
const plankTex = (c1, c2, n = 6, vertical = false) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2;
  for (let i = 1; i < n; i++) { if (vertical) g.fillRect(i * w / n - 3, 0, 6, h); else g.fillRect(0, i * h / n - 3, w, 6); } });

export function buildWorld(scene) {
  const O = {};
  const R = rng(13);
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');

  // ================= Boden: Wiese, Felder, Wege =================
  const lawnTex = canvasTex(512, 512, (g, w, h) => { const n = 8; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#93c874' : '#9cce7b'; g.fillRect(0, i * h / n, w, h / n + 1); } for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(70,120,50,0.14)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); } }, [70, 70]);
  add(scene, new THREE.PlaneGeometry(600, 600), mat('#ffffff', { map: lawnTex }), [0, -0.012, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'ground', noPass: true });
  const fieldTex = (a, b, n = 16) => canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * w / n, 0, w / n + 1, h); } });
  const fields = [['#d9c46a', '#cdb75c'], ['#8fb860', '#86ae58'], ['#b98a5a', '#ad7f50'], ['#c8d76e', '#bccb62'], ['#9cc46c', '#92ba62']];
  const field = (x0, x1, z0, z1, k, rot = 0) => { const t = fieldTex(...fields[k % 5]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(1, Math.round((rot ? z1 - z0 : x1 - x0) / 10)), 1);
    add(scene, new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat('#ffffff', { map: t }), [(x0 + x1) / 2, -0.002, (z0 + z1) / 2], [-PI / 2, 0, rot], 1, { cast: false, group: 'field' + (k % 5), noPass: true }); };
  // Felder rund um den Hof (Lücken = Wiesenstreifen/Feldwege)
  [[-90, -34, -30, 22, 0], [-90, -34, -95, -34, 1], [-30, 4, -95, -58, 2], [8, 60, -95, -30, 3], [34, 90, -26, 22, 4], [60, 90, -95, -30, 0], [-90, -34, 60, 95, 2], [34, 90, 60, 95, 1], [-30, 30, 60, 95, 3]]
    .forEach(([x0, x1, z0, z1, k]) => field(x0, x1, z0, z1, k, (k % 2) * PI / 2));
  const gravelTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d8cfbf'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = ['#c9bfae', '#e4dccd', '#bfb4a2'][i % 3]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 0, 7); g.fill(); } });
  const gravelM = (rx, ry) => { const t = gravelTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return mat('#ffffff', { map: t }); };
  // Hofplatz + Zufahrt + Feldweg
  add(scene, new THREE.PlaneGeometry(36, 16), gravelM(9, 4), [1, 0.012, 7.5], [-PI / 2, 0, 0], 1, { cast: false, group: 'yard' });
  add(scene, new THREE.PlaneGeometry(4.5, 14.5), gravelM(1, 4), [1, 0.03, 22.75], [-PI / 2, 0, 0], 1, { cast: false, group: 'yard2' });
  add(scene, new THREE.PlaneGeometry(3.2, 70), gravelM(1, 20), [-30, 0.012, -40], [-PI / 2, 0, 0], 1, { cast: false, group: 'path', noPass: true });
  add(scene, new THREE.PlaneGeometry(64, 3.2), gravelM(20, 1), [2, 0.014, -28], [-PI / 2, 0, 0], 1, { cast: false, group: 'path2', noPass: true });
  // Dorfstraße (z 30..36) mit Gehwegen, Querstraße x = 40
  const roadTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10); }, [50, 1]);
  add(scene, new THREE.PlaneGeometry(300, 6), mat('#ffffff', { map: roadTex }), [0, 0.04, 33], [-PI / 2, 0, 0], 1, { cast: false, group: 'road', noPass: true });
  const roadTexV = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let y = 10; y < h; y += 128) g.fillRect(w / 2 - 5, y, 10, 64); }, [1, 30]);
  add(scene, new THREE.PlaneGeometry(6, 180), mat('#ffffff', { map: roadTexV }), [40, 0.06, -30], [-PI / 2, 0, 0], 1, { cast: false, group: 'roadV', noPass: true });
  const walk = mat('#cfc8bc');
  for (const z of [29.2, 36.8]) addS(statics, boxB(300, 0.1, 1.6), walk, [0, 0, z], 0, 1, 'walk', NC);

  const crowns = ['#6fae62', '#79b866', '#6aa85e', '#83c06e'];
  const tree = (x, z, r, k, trunkH = 3.0) => { addS(statics, new THREE.CylinderGeometry(0.16, 0.22, trunkH, 10), mat('#7a5a3c'), [x, trunkH / 2, z], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(r, 20, 14), mat(crowns[k % 4]), [x, trunkH + r * 0.55, z], 0, [1, 0.9, 1], 'crown' + (k % 4)); BLOCKS.push([x - r, x + r, 0, trunkH + r * 1.5, z - r, z + r]); };
  const fir = (x, z, h, k) => { addS(statics, new THREE.CylinderGeometry(0.15, 0.2, h * 0.3, 8), mat('#6a4a2c'), [x, h * 0.15, z], 0, 1, 'trunk'); addS(statics, new THREE.ConeGeometry(h * 0.22, h * 0.8, 10), mat(['#4f8a52', '#5a9658', '#47804a'][k % 3]), [x, h * 0.6, z], 0, 1, 'fir' + (k % 3)); };
  const lamp = (x, z, s) => { addS(statics, new THREE.CylinderGeometry(0.07, 0.09, 4.4, 10), dark, [x, 2.2, z], 0, 1, 'lamp'); addS(statics, box(0.7, 0.14, 0.3), dark, [x, 4.4, z + s * 0.3], 0, 1, 'lamp'); addS(statics, box(0.4, 0.06, 0.2), mat('#fff1c0'), [x, 4.3, z + s * 0.4], 0, 1, 'lampG', NC); };
  for (let x = -60; x <= 60; x += 15) { lamp(x, 28.6, 1); if (Math.abs(x - 1) > 6) tree(x + 7, 28.3, 1.3, Math.abs(x) % 4, 2.8); }

  // ================= Häuser (Dorf im Norden, Nachbarhöfe) =================
  const house = (cx, cz, w, d, h, i, face, key, ry = 0) => {   // Satteldach, First entlang der Breite; face +1 = Front nach +z
    const g = group(statics, [cx, 0, cz], [0, ry, 0]), c = WALLC[i % 8];
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c) }); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping; fm.map.repeat.set(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 2.8)));
    const fs = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c) }); fs.map.wrapS = fs.map.wrapT = THREE.RepeatWrapping; fs.map.repeat.set(Math.max(1, Math.round(d / 4)), Math.max(1, Math.round(h / 2.8)));
    addS(g, boxB(w, h, d), [fs, fs, mat(c), mat(c), fm, fm], [0, 0, 0], 0, 1, key + (i % 8), NC);
    addS(g, box(1.0, 2.1, 0.06), mat(['#6f4a2a', '#3f78bd', '#4f8f5a', '#b5502a'][i % 4]), [-w / 4, 1.05, face * (d / 2 + 0.03)], 0, 1, key + 'door' + (i % 4), NC);
    const rg = prism(d + 0.7, Math.min(3.4, d * 0.45), w + 0.5); rg.rotateY(PI / 2);
    addS(g, rg, mat(ROOFC[i % 6]), [0, h, 0], 0, 1, key + 'r' + (i % 6), NC);
    addS(g, boxB(0.6, 1.4, 0.6), mat('#b5502a'), [w * 0.28, h + 1.2, d * 0.15], 0, 1, key + 'chim', NC);
    const c2 = Math.abs(Math.cos(ry)), s2 = Math.abs(Math.sin(ry)), hw = (w * c2 + d * s2) / 2, hd = (w * s2 + d * c2) / 2;
    BLOCKS.push([cx - hw, cx + hw, 0, h + 3.4, cz - hd, cz + hd]); };
  let bi = 0;
  for (let x = -66; x <= 66; x += 12) { if (Math.abs(x) < 7) continue; house(x, 43, 8 + (bi % 3), 8, 5.6 + (bi % 2) * 0.6, bi++, -1, 'dn'); }   // Häuser nördlich der Dorfstraße
  for (const [x, z] of [[-40, 22], [-52, 22], [52, 20], [64, 22], [-64, 22]]) house(x, z, 9, 8, 5.6, bi++, 1, 'ds');                   // südlich der Straße (Ränder)
  for (let x = -66; x <= 66; x += 14) { house(x + 5, 56, 9, 8, 6.2, bi++, -1, 'dn2'); }
  for (let x = -60; x <= 60; x += 15) { tree(x + 3, 50, 1.6, bi, 3.2); }
  // Nachbarhof West (Wohnhaus + Scheune + Silo) und Ost (jenseits der Querstraße)
  const barn = (cx, cz, w, d, h, col, key, ry = 0) => { const g = group(statics, [cx, 0, cz], [0, ry, 0]);
    const bt = plankTex(col, 'rgba(0,0,0,0.12)', 12, true); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(Math.round(w / 3), 1); const bm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: bt });
    addS(g, boxB(w, h, d), bm, [0, 0, 0], 0, 1, key, NC);
    const rg = prism(d + 0.8, d * 0.42, w + 0.6); rg.rotateY(PI / 2); addS(g, rg, mat('#6f6a72'), [0, h, 0], 0, 1, key + 'r', NC);
    const c2 = Math.abs(Math.cos(ry)), s2 = Math.abs(Math.sin(ry)), hw = (w * c2 + d * s2) / 2, hd = (w * s2 + d * c2) / 2;
    BLOCKS.push([cx - hw, cx + hw, 0, h + d * 0.42, cz - hd, cz + hd]); return g; };
  house(-50, -14, 10, 9, 6, bi++, 1, 'nh'); barn(-50, -30, 16, 11, 6.5, '#b5503a', 'nb'); addS(statics, new THREE.CylinderGeometry(2.2, 2.2, 11, 20), mat('#cfd6dc'), [-38, 5.5, -36], 0, 1, 'silo', NC); addS(statics, new THREE.SphereGeometry(2.2, 20, 10, 0, PI * 2, 0, PI / 2), mat('#9aa6b0'), [-38, 11, -36], 0, 1, 'siloT', NC); BLOCKS.push([-40.2, -35.8, 0, 13.2, -38.2, -33.8]);
  house(58, -8, 10, 9, 6, bi++, 1, 'oh', PI / 2); barn(60, -26, 16, 11, 6.5, '#9b6a45', 'ob');
  // Heuballen auf den Feldern
  for (let i = 0; i < 18; i++) { const x = -80 + R() * 40, z = -88 + R() * 50; addS(statics, new THREE.CylinderGeometry(0.75, 0.75, 1.2, 16), mat('#e6cf7c'), [x, 0.75, z], [PI / 2, R() * PI, 0], 1, 'bale', NC); }
  for (let i = 0; i < 14; i++) { const x = 14 + R() * 40, z = -90 + R() * 55; addS(statics, new THREE.CylinderGeometry(0.75, 0.75, 1.2, 16), mat('#e6cf7c'), [x, 0.75, z], [PI / 2, R() * PI, 0], 1, 'bale', NC); }
  // Hecken + Baumreihen zwischen den Feldern
  for (let z = -92; z < 20; z += 7) { tree(-33, z + R() * 2, 1.5, Math.floor(R() * 4), 3); }
  for (let x = -26; x < 34; x += 8) { if (x > 2 && x < 32) continue; tree(x, -31.5 + R(), 1.4, Math.floor(R() * 4), 3); }
  for (let x = 30; x < 60; x += 7) tree(x, -29.5, 1.4, Math.floor(R() * 4), 3);
  for (let z = -24; z < 20; z += 6) tree(31.5, z, 1.2, Math.floor(R() * 4), 2.8);
  // Horizont: Waldrand + Hügel ringsum
  for (let a = 0; a < 140; a++) { const ang = a / 140 * PI * 2, r = 104 + (a % 4) * 3, x = Math.cos(ang) * r, z = Math.sin(ang) * r; fir(x, z, 9 + (a % 5) * 1.6, a); fir(x * 1.04 + 1.5, z * 1.04, 10 + (a % 3) * 2, a + 1); }
  for (let a = 0; a < 30; a++) { const ang = a / 30 * PI * 2, r = 150 + (a % 3) * 15, x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    addS(statics, new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), mat(['#8cc07a', '#7fb46e', '#97c884'][a % 3]), [x, 0, z], 0, [44, 22 + (a % 4) * 7, 30], 'hill' + (a % 3), NC); }
  // Kirchturm im Dorf
  addS(statics, boxB(4, 14, 4), mat('#efe1cc'), [-18, 0, 62], 0, 1, 'church', NC); addS(statics, new THREE.ConeGeometry(3.0, 7, 4), mat('#6f8f62'), [-18, 17.5, 62], [0, PI / 4, 0], 1, 'churchR', NC);

  // ================= Unser Hof =================
  // Wohnhaus West (Front nach +x zum Hof)
  house(-12, 7, 9, 10, 5.8, 1, 1, 'wh', -PI / 2);
  addS(statics, boxB(1.4, 0.06, 1.0), mat('#ffffff'), [-7.2, 2.4, 6], 0, 1, 'vd', NC);
  // Scheune Ost (rot, großes Tor nach -x)
  { const g = barn(14, 8, 12, 10, 6.2, '#c0543f', 'barn', PI / 2);
    addS(g, box(3.4, 3.8, 0.08), mat('#8a3a2c'), [0, 1.9, -5.04], 0, 1, 'barnDoor', NC);
    for (const s of [-1, 1]) addS(g, box(0.14, 4.9, 0.06), mat('#f4ead8'), [0, 1.9, -5.1], [0, 0, s * 0.73], 1, 'barnX', NC); g.updateMatrixWorld(); }
  // Misthaufen-freier Hof: Bank, Brunnen, Blumenkübel, Traktor
  { const tg = group(statics, [12, 0, -1.5], [0, -0.4, 0]);
    addS(tg, boxB(2.2, 1.0, 1.3), mat('#4f9f55'), [0, 0.55, 0], 0, 1, 'tractor'); addS(tg, boxB(1.1, 1.0, 1.2), mat('#4f9f55'), [-0.5, 1.55, 0], 0, 1, 'tractor'); addS(tg, boxB(1.0, 0.85, 1.1), mat('#9cc4e0'), [-0.5, 1.6, 0], 0, [1.03, 1, 1.02], 'tractorW');
    for (const [x, z, r] of [[-0.7, 0.7, 0.62], [-0.7, -0.7, 0.62], [0.95, 0.6, 0.38], [0.95, -0.6, 0.38]]) addS(tg, new THREE.CylinderGeometry(r, r, 0.35, 18), mat('#2f2f37'), [x, r, z], [PI / 2, 0, 0], 1, 'tyre');
    BLOCKS.push([10.4, 13.6, 0, 2.3, -3.0, 0]); }
  addS(statics, boxB(1.8, 0.45, 0.5), mat('#c99a63'), [-6.6, 0, 3.0], 0, 1, 'bench');
  for (const [x, z] of [[-6.8, 10.5], [-6.8, 1.2], [6.6, 1.2]]) { addS(statics, new THREE.CylinderGeometry(0.4, 0.32, 0.6, 14), mat('#c4692d'), [x, 0.3, z], 0, 1, 'pot'); addS(statics, new THREE.SphereGeometry(0.42, 12, 10), mat('#e98aa5'), [x, 0.75, z], 0, 1, 'potF'); }
  tree(-9, -2.5, 1.8, 1, 3.2); tree(9.5, 15.5, 1.7, 2, 3.0); tree(-14, 15, 1.9, 3, 3.3);
  // Holzzaun entlang der Zufahrt + Hofmauer Nord
  const fenceM = mat('#c99a63');
  for (const sx of [-1, 1]) for (let z = 15.8; z < 28.5; z += 2.1) { addS(statics, boxB(0.12, 1.1, 0.12), fenceM, [1 + sx * 2.7, 0, z], 0, 1, 'hfence'); }
  for (const sx of [-1, 1]) for (const y of [0.45, 0.9]) addS(statics, boxB(0.05, 0.1, 12.8), fenceM, [1 + sx * 2.7 + sx * 0.085, y, 22.1], 0, 1, 'hfenceR');
  // Briefkasten + Hofschild
  addS(statics, boxB(0.1, 1.2, 0.1), dark, [4.1, 0, 28.7], 0, 1, 'mbox'); addS(statics, box(0.45, 0.32, 0.3), mat('#f2c14e'), [4.1, 1.35, 28.7], 0, 1, 'mboxB');

  // Alter Boxenstall (Einzelbox mit Klöntür)
  { const B = BOXST, w = B.x1 - B.x0, d = B.z1 - B.z0, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2, t = 0.18;
    const wt = plankTex('#c98e5a', 'rgba(0,0,0,0.13)', 8, true); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(2, 1); const wm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: wt });
    const s = new THREE.Shape(); s.moveTo(B.x0, 0); s.lineTo(B.x1, 0); s.lineTo(B.x1, B.h); s.lineTo(B.x0, B.h); s.closePath();
    const hole = new THREE.Path(); hole.moveTo(BOXDOOR.x0, 0); hole.lineTo(BOXDOOR.x0, 2.2); hole.lineTo(BOXDOOR.x1, 2.2); hole.lineTo(BOXDOOR.x1, 0); hole.closePath(); s.holes.push(hole);
    const win = new THREE.Path(); win.moveTo(-2.3, 1.5); win.lineTo(-2.3, 2.2); win.lineTo(-1.8, 2.2); win.lineTo(-1.8, 1.5); win.closePath(); s.holes.push(win);
    const fg = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); add(scene, fg, wm, [0, 0, B.z0], 0, 1, { group: 'boxst' });
    add(scene, boxB(w, B.h, t), wm, [cx, 0, B.z1 - t], 0, 1, { group: 'boxst' });
    for (const x of [B.x0, B.x1 - t]) add(scene, boxB(t, B.h, d), wm, [x + t / 2, 0, cz], 0, 1, { group: 'boxst' });
    add(scene, boxB(w - 2 * t - 0.01, 0.05, d - 2 * t - 0.01), mat('#e6cf7c'), [cx, 0.006, cz], 0, 1, { group: 'boxStroh' });   // Stroh drinnen
    const rg = prism(d + 0.6, 1.1, w + 0.4); rg.rotateY(PI / 2); O.boxRoof = add(scene, rg, mat('#7d8aa6'), [cx, B.h, cz], 0, 1, { group: 'boxstR' });
    // Klöntür: unterer Teil zu, oberer offen (aufgeklappt nach außen)
    O.boxDoorLow = add(scene, boxB(BOXDOOR.x1 - BOXDOOR.x0 - 0.02, 1.25, 0.06), mat('#8a5a32'), [(BOXDOOR.x0 + BOXDOOR.x1) / 2, 0.005, B.z0 + 0.09], 0, 1, { group: 'boxDoor' });
    const up = group(scene, [BOXDOOR.x1 - 0.01, 1.27, B.z0 - 0.04]); up.rotation.y = -1.9; add(up, boxB(BOXDOOR.x1 - BOXDOOR.x0 - 0.02, 0.92, 0.06), mat('#8a5a32'), [-(BOXDOOR.x1 - BOXDOOR.x0) / 2, 0, 0], 0, 1, { group: 'boxDoorU' });
    add(scene, box(0.9, 0.34, 0.04), mat('#ffffff'), [cx + 0.5, 2.45, B.z0 - 0.03], 0, 1, { group: 'boxSign' });
    add(scene, new THREE.PlaneGeometry(0.85, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2a22'; g.font = '800 54px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOX 1', w / 2, h / 2 + 2); }) }), [cx + 0.5, 2.45, B.z0 - 0.053], [0, PI, 0], 1, { group: 'boxSign', cast: false });
    BLOCKS.push([B.x0, B.x1, 0, B.h + 1.1, B.z0, B.z1]); }

  // Auto + Pferdeanhänger (Rampe hinten)
  { const T = TRAILER, cx = T.x, L = T.z1 - T.z0, cz = (T.z0 + T.z1) / 2;
    const tr = group(scene, [cx, 0, cz]); O.trailer = tr;
    const tm = mat('#e9e9ef'), tg2 = mat('#3f78bd');
    add(tr, boxB(T.w, 0.08, L), dark, [0, 0.38, 0], 0, 1, { group: 'trl' });
    // Aufbau: Seitenwände, Stirnwand, Dach – hinten offen (Rampe ist die Rückwand)
    const H2 = T.h - 0.46, wt = 0.06;
    for (const sx of [-1, 1]) add(tr, boxB(wt, H2, L - 0.02), tm, [sx * (T.w / 2 - wt / 2), 0.46, 0.01], 0, 1, { group: 'trl' });
    add(tr, boxB(T.w, H2, wt), tm, [0, 0.46, L / 2 - wt / 2], 0, 1, { group: 'trl' });
    add(tr, boxB(T.w + 0.04, 0.07, L + 0.02), mat('#d9dde3'), [0, T.h, 0.01], 0, 1, { group: 'trlR' });
    add(tr, boxB(T.w - 0.14, 0.05, L - 0.12), mat('#8a8f98'), [0, 0.465, 0.0], 0, 1, { group: 'trlF', cast: false });   // Gummiboden
    for (const sx of [-1, 1]) add(tr, boxB(0.02, 0.22, L - 0.02), tg2, [sx * (T.w / 2 + 0.01), 0.62, 0.01], 0, 1, { group: 'trlS' });
    for (const s of [-1, 1]) add(tr, box(0.04, 0.5, 1.2), mat('#9cc4e0'), [s * (T.w / 2 + 0.025), 1.95, 0.8], 0, 1, { group: 'trlW' });
    // Rampe (Scharnier unten hinten), hoch = geschlossen
    O.ramp = group(scene, [cx, 0.42, T.z0 - 0.01]);
    add(O.ramp, boxB(T.w - 0.06, 1.75, 0.07), tm, [0, 0, -0.035], 0, 1, { group: 'ramp' }); add(O.ramp, boxB(T.w - 0.06, T.h - 0.42 - 1.75, 0.05), mat('#d9dde3'), [0, 1.76, -0.03], 0, 1, { group: 'ramp' });
    add(O.ramp, boxB(T.w - 0.04, 0.2, 0.02), tg2, [0, 0.3, -0.081], 0, 1, { group: 'ramp' });
    // Auto davor
    const car = group(scene, [cx, 0, T.z1 + 3.2]);
    add(car, boxB(1.9, 0.85, 4.4), mat('#4f6f8f'), [0, 0.35, 0], 0, 1, { group: 'car' }); add(car, boxB(1.75, 0.7, 2.6), mat('#9cc4e0'), [0, 1.2, -0.3], 0, 1, { group: 'carW' }); add(car, boxB(1.8, 0.06, 2.65), mat('#4f6f8f'), [0, 1.9, -0.3], 0, 1, { group: 'carR' });
    for (const [x, z] of [[-0.95, 1.4], [0.95, 1.4], [-0.95, -1.4], [0.95, -1.4]]) add(car, new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16), mat('#2f2f37'), [x, 0.36, z], [0, 0, PI / 2], 1, { group: 'carT' });
    BLOCKS.push([cx - 1.05, cx + 1.05, 0, 2.5, T.z1 + 1.0, T.z1 + 5.4]); }

  // ================= Paddock-Gelände (vorher: Wiese mit Matsch) =================
  // Matsch-Flecken + Pfützen (vor dem Stall), werden später von Kies bedeckt
  O.mud = new THREE.Group(); scene.add(O.mud);
  { const mudTex = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#6f4a2c'); gr.addColorStop(0.75, '#7c5534'); gr.addColorStop(1, 'rgba(124,85,52,0)'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
      for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(60,38,22,0.5)'; g.beginPath(); g.ellipse(w / 2 + (Math.random() - 0.5) * w * 0.6, h / 2 + (Math.random() - 0.5) * h * 0.6, 6, 9, Math.random() * 3, 0, 7); g.fill(); } });
    const mm = new THREE.MeshLambertMaterial({ map: mudTex, transparent: true, depthWrite: false });
    const spots = [[0, -6, 9, 7], [-3.5, -8.5, 5, 3.5], [3.5, -4, 5, 4], [-2, -3, 4, 3], [2.5, -9, 4, 2.5]];
    O.mudSpots = spots.map(([x, z, sx, sz], i) => { const m = add(O.mud, new THREE.CircleGeometry(0.5, 40), mm, [x, 0.008 + i * 0.002, z], [-PI / 2, 0, 0], [sx, sz, 1], { group: 'mud', cast: false, receive: true }); m.userData.s = [sx, sz]; return m; });
    O.puddles = [[-1, -7, 1.6, 1.0], [2.2, -5.2, 1.2, 0.8], [-3, -4.2, 1.0, 0.7]].map(([x, z, sx, sz], i) => { const m = add(O.mud, new THREE.CircleGeometry(0.5, 32), mat('#8fa3b5'), [x, 0.016 + i * 0.002, z], [-PI / 2, 0, 0], [sx, sz, 1], { group: 'pud', cast: false }); m.userData.s = [sx, sz]; return m; }); }
  // Heuhaufen am Boden (Fressen vorher)
  O.hayPile = add(scene, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI / 2), mat('#e3c76a'), [-1.5, 0.12, -6.2], 0, [0.65, 0.35, 0.5], { group: 'hayPile' });
  // Kies- und Sandschicht
  const pebTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#a7a6a2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = ['#8f8e8a', '#bdbcb7', '#9a958c', '#c9c5bd'][i % 4]; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 5, 3 + Math.random() * 4, Math.random() * 3, 0, 7); g.fill(); } }, [7, 5]);
  const sandTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ead7a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = ['rgba(200,175,120,0.5)', 'rgba(255,245,215,0.5)'][i % 2]; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, [7, 5]);
  const PW = PAD.x1 - PAD.x0, PD = PAD.z1 - PAD.z0, PCX = (PAD.x0 + PAD.x1) / 2, PCZ = (PAD.z0 + PAD.z1) / 2;
  O.kies = add(scene, boxB(PW - 0.02, 1, PD - 0.02), mat('#ffffff', { map: pebTex }), [PCX, 0, PCZ], 0, [1, 0.001, 1], { group: 'kies', cast: false });
  O.sand = add(scene, boxB(PW - 0.06, 1, PD - 0.06), mat('#ffffff', { map: sandTex }), [PCX, 0.06, PCZ], 0, [1, 0.001, 1], { group: 'sandL', cast: false });
  // Paddock-Zaun (Holz): Pfosten alle ~2 m, zwei Bretter; Ostseite mit Tor
  { const posts = [], rails = [], wood = mat('#b98552'), wood2 = mat('#c99a63');
    const line = (x0, z0, x1, z1, skip) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (skip && skip(x, z)) continue; if (posts.some(p => Math.hypot(p.position.x - x, p.position.z - z) < 0.3)) continue; posts.push(add(scene, boxB(0.14, 1.45, 0.14), wood, [x, 0, z], 0, 1, { group: 'pfence' })); }
      const ang = Math.atan2(x1 - x0, z1 - z0);
      const seg = (a, b) => { for (const [y, k] of [[0.6, 0], [1.15, 1]]) { const g = new THREE.BoxGeometry(0.05, 0.14, 1); g.translate(0, 0, 0.5); const m = add(scene, g, wood2, [x0 + (x1 - x0) * a, y + k * 0.004, z0 + (z1 - z0) * a], [0, ang, 0], [1, 1, Math.max(0.001, (b - a) * L)], { group: 'pfence' }); m.position.x += Math.cos(ang) * 0.1; m.position.z -= Math.sin(ang) * 0.1; m.userData.len = (b - a) * L; rails.push(m); } };
      return seg; };
    // West (x0) von hinten nach vorne, Nord (z1), Ost (x1) mit Tor-Lücke
    line(PAD.x0, PAD.z0, PAD.x0, PAD.z1)(0, 1);
    line(PAD.x0, PAD.z1, PAD.x1, PAD.z1)(0, 1);
    const L3 = PAD.z1 - PAD.z0, gA = (PAD.z1 - GATE.z1) / L3, gB = (PAD.z1 - GATE.z0) / L3;
    const s3 = line(PAD.x1, PAD.z1, PAD.x1, PAD.z0); s3(0, gA); s3(gB, 1);
    O.pPosts = posts; O.pRails = rails;
    // Tor (zwei Bretter + Querstrebe), dreht um den Pfosten bei z = GATE.z1
    O.gate = group(scene, [PAD.x1 + 0.1, 0, GATE.z1]);
    for (const y of [0.6, 1.15]) add(O.gate, boxB(0.05, 0.14, GATE.z1 - GATE.z0 - 0.1), wood2, [0, y, -(GATE.z1 - GATE.z0) / 2], 0, 1, { group: 'gate' });
    add(O.gate, box(0.05, 0.14, 1.1), wood2, [0, 0.95, -(GATE.z1 - GATE.z0) / 2], [0.48, 0, 0], 1, { group: 'gate' }); }

  // ================= Offenstall =================
  { const S = STALL, W = S.x1 - S.x0, D = S.z1 - S.z0, cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2;
    O.found = add(scene, boxB(W, 0.15, D), mat('#c9c6bf'), [cx, 0, cz], 0, 1, { group: 'found' });
    const postM = mat('#9a6a3e');
    O.sPosts = [];
    for (const x of [S.x0 + 0.12, -2, 2, S.x1 - 0.12]) O.sPosts.push(add(scene, boxB(0.22, S.hf - 0.15, 0.22), postM, [x, 0.15, S.z1 - 0.12], 0, 1, { group: 'sPost' }));
    for (const x of [S.x0 + 0.12, -2, 2, S.x1 - 0.12]) O.sPosts.push(add(scene, boxB(0.22, S.hb - 0.15, 0.22), postM, [x, 0.15, S.z0 + 0.12], 0, 1, { group: 'sPost' }));
    // Rückwand: 6 Bohlen übereinander
    const bt = plankTex('#c98e5a', 'rgba(0,0,0,0.12)', 1); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(4, 1);
    const bohle = new THREE.MeshLambertMaterial({ color: '#ffffff', map: bt });
    O.backPlanks = []; const nB = 6, ph = (S.hb - 0.15) / nB;
    for (let i = 0; i < nB; i++) O.backPlanks.push(add(scene, boxB(W - 0.02, ph - 0.004, 0.08), bohle, [cx, 0.15 + i * ph + 0.002, S.z0 + 0.05], 0, 1, { group: 'sWall' }));
    // Seitenwände (Bohlen) + Giebeldreieck oben
    O.sidePlanks = [];
    for (const sx of [-1, 1]) { const x = sx > 0 ? S.x1 - 0.05 : S.x0 + 0.05;
      for (let i = 0; i < nB; i++) O.sidePlanks.push(add(scene, boxB(0.08, ph - 0.004, D - 0.42), bohle, [x, 0.15 + i * ph + 0.002, cz - 0.02], 0, 1, { group: 'sWall' }));
      const sh = new THREE.Shape(); sh.moveTo(S.z0 + 0.22, 0); sh.lineTo(S.z1 - 0.22, 0); sh.lineTo(S.z1 - 0.22, (S.hf - S.hb) * (D - 0.22) / D); sh.lineTo(S.z0 + 0.22, (S.hf - S.hb) * 0.22 / D); sh.closePath();
      const gg = new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }); gg.rotateY(-PI / 2); gg.translate(x + 0.04, S.hb - 0.004, 0);
      O.sidePlanks.push(add(scene, gg, bohle, [0, 0, 0], 0, 1, { group: 'sWall' })); }
    // kurzes Wandstück vorne Ost (für die Tränke) + vorne West
    O.frontWall = [add(scene, boxB(1.75, 1.35, 0.08), bohle, [S.x1 - 0.12 - 0.11 - 0.875 - 0.01, 0.15, S.z1 - 0.12], 0, 1, { group: 'sWall' }), add(scene, boxB(1.75, 1.35, 0.08), bohle, [S.x0 + 0.12 + 0.11 + 0.875 + 0.01, 0.15, S.z1 - 0.12], 0, 1, { group: 'sWall' })];
    // Dach: Pultdach (vorne hoch, hinten tief), Trapezbleche
    const rt = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#7f8c99'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.18)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h); }, [12, 1]);
    const roofL = Math.hypot(D + 0.9, S.hf - S.hb), roofA = Math.atan2(S.hf - S.hb, D + 0.9);
    O.roof = group(scene, [cx, (S.hf + S.hb) / 2 + 0.05, cz + 0.1]); O.roof.rotation.x = roofA;
    add(O.roof, box(W + 0.8, 0.1, roofL), new THREE.MeshLambertMaterial({ color: '#ffffff', map: rt }), [0, 0, 0], 0, 1, { group: 'roof' });
    add(O.roof, box(W + 0.82, 0.16, 0.12), mat('#5e6a76'), [0, 0, roofL / 2], 0, 1, { group: 'roofE' });
    // Pfetten (Querbalken) vorne/hinten
    O.beams = [add(scene, boxB(W, 0.2, 0.2), postM, [cx, S.hf - 0.2, S.z1 - 0.12], 0, 1, { group: 'sBeam' }), add(scene, boxB(W, 0.2, 0.2), postM, [cx, S.hb - 0.2, S.z0 + 0.12], 0, 1, { group: 'sBeam' })];
    // Stroh in der Liegehalle (hintere Hälfte)
    const st = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ecd283'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = ['#d9b95e', '#f7e6a6', '#c9a64c'][i % 3]; g.lineWidth = 3; const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); g.stroke(); } }, [6, 2]);
    O.straw = add(scene, boxB(W - 0.4, 1, 2.6), new THREE.MeshLambertMaterial({ color: '#ffffff', map: st }), [cx, 0.152, S.z0 + 0.2 + 1.3], 0, [1, 0.001, 1], { group: 'straw', cast: false }); }

  // ================= Heuraufe =================
  { const H = RAUFE, g = group(scene, [H.x, 0, H.z]); O.raufe = g;
    const wood = mat('#b98552');
    O.rBase = add(g, boxB(H.w, 0.28, H.d), wood, [0, 0, 0], 0, 1, { group: 'rBase' });
    O.rPosts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => add(g, boxB(0.12, H.h + 0.55, 0.12), wood, [sx * (H.w / 2 - 0.06), 0.28, sz * (H.d / 2 - 0.06)], 0, 1, { group: 'rPost' }));
    O.rHay = add(g, boxB(H.w - 0.2, 1, H.d - 0.2), new THREE.MeshLambertMaterial({ color: '#ffffff', map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e3c76a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { c.strokeStyle = ['#c9a64c', '#f2dc8a', '#a8b85a'][i % 3]; c.lineWidth = 3; const x = Math.random() * w, y = Math.random() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + (Math.random() - 0.5) * 14); c.stroke(); } }) }), [0, 0.282, 0], 0, [1, 0.001, 1], { group: 'rHay', cast: false });
    // Netz: grobe Maschen (8 x 6), als Textur mit echten Löchern (alphaTest)
    const netTex = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#3d6b4a'; c.lineWidth = 16; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * w / 4, 0); c.lineTo(i * w / 4, h); c.stroke(); c.beginPath(); c.moveTo(0, i * h / 4); c.lineTo(w, i * h / 4); c.stroke(); } });
    const netM = (rx, ry) => { const t = netTex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return new THREE.MeshLambertMaterial({ color: '#ffffff', map: t, alphaTest: 0.5, side: THREE.DoubleSide }); };
    const nh = H.h - 0.05;
    O.rNet = [
      add(g, new THREE.PlaneGeometry(H.w - 0.14, nh).translate(0, nh / 2, 0), netM(3, 2), [0, 0.29, H.d / 2 - 0.035], 0, 1, { group: 'rNet', cast: false }),
      add(g, new THREE.PlaneGeometry(H.w - 0.14, nh).translate(0, nh / 2, 0), netM(3, 2), [0, 0.29, -H.d / 2 + 0.035], 0, 1, { group: 'rNet', cast: false }),
      add(g, new THREE.PlaneGeometry(H.d - 0.14, nh).translate(0, nh / 2, 0), netM(2, 2), [H.w / 2 - 0.035, 0.29, 0], [0, PI / 2, 0], 1, { group: 'rNet', cast: false }),
      add(g, new THREE.PlaneGeometry(H.d - 0.14, nh).translate(0, nh / 2, 0), netM(2, 2), [-H.w / 2 + 0.035, 0.29, 0], [0, PI / 2, 0], 1, { group: 'rNet', cast: false })];
    // Satteldach (First entlang x)
    O.rRoof = group(g, [0, 0.28 + H.h + 0.55, 0]);
    const rg = prism(H.d + 0.5, 0.5, H.w + 0.4); rg.rotateY(PI / 2); add(O.rRoof, rg, mat('#7d8aa6'), [0, 0, 0], 0, 1, { group: 'rRoof' }); }

  // ================= Eimer + Selbsttränke =================
  { O.bucket = group(scene, [EIMER.x, 0, EIMER.z]);
    const bg = new THREE.CylinderGeometry(0.2, 0.16, 0.36, 22, 1, true); bg.translate(0, 0.18, 0);
    add(O.bucket, bg, mat('#4f8fd6', { side: THREE.DoubleSide }), [0, 0.005, 0], 0, 1, { group: 'bucket' });
    add(O.bucket, new THREE.CylinderGeometry(0.16, 0.16, 0.012, 22), mat('#4f8fd6'), [0, 0.011, 0], 0, 1, { group: 'bucket' });
    add(O.bucket, new THREE.TorusGeometry(0.2, 0.012, 6, 22), mat('#3f78bd'), [0, 0.365, 0], [PI / 2, 0, 0], 1, { group: 'bucket' });
    O.bucketW = add(O.bucket, new THREE.CylinderGeometry(0.19, 0.19, 0.01, 22), mat('#7fc4ea'), [0, 0.32, 0], 0, 1, { group: 'bucketW', cast: false });
    const T = TROG, cx = (T.x0 + T.x1) / 2, cz = (T.z0 + T.z1) / 2, L = T.x1 - T.x0, D = T.z1 - T.z0, steel = mat('#b9c2cc'), steel2 = mat('#9aa5b0');
    O.trogLegs = [-1, 1].map(s => add(scene, boxB(0.1, T.h - 0.32, 0.36), steel2, [cx + s * (L / 2 - 0.2), 0.15, cz], 0, 1, { group: 'trogL' }));
    O.trog = group(scene, [cx, T.h - 0.32 + 0.15, cz]);
    add(O.trog, boxB(L, 0.04, D), steel, [0, 0, 0], 0, 1, { group: 'trog' });
    for (const s of [-1, 1]) { add(O.trog, boxB(L, 0.32, 0.04), steel, [0, 0.04, s * (D / 2 - 0.02)], 0, [1, 1, 1], { group: 'trog' }); add(O.trog, boxB(0.04, 0.32, D - 0.08), steel, [s * (L / 2 - 0.02), 0.04, 0], 0, 1, { group: 'trog' }); }
    add(O.trog, box(L + 0.02, 0.04, 0.06), steel2, [0, 0.38, D / 2 - 0.02], 0, 1, { group: 'trog' }); add(O.trog, box(L + 0.025, 0.04, 0.06), steel2, [0, 0.385, -D / 2 + 0.02], 0, 1, { group: 'trog' });
    O.trogW = add(O.trog, boxB(L - 0.1, 1, D - 0.1), mat('#7fc4ea'), [0, 0.042, 0], 0, [1, 0.001, 1], { group: 'trogW', cast: false });
    // Schwimmer-Ventil + Rohr aus der Stallwand
    O.float = add(O.trog, new THREE.SphereGeometry(0.07, 14, 10), mat('#f2c14e'), [L / 2 - 0.22, 0.1, 0], 0, 1, { group: 'float' });
    O.pipe = group(scene, [T.x1 - 0.22, T.h + 0.12, STALL.z1 - 0.18]);
    const pg = new THREE.CylinderGeometry(0.035, 0.035, 1, 12); pg.rotateX(PI / 2); pg.translate(0, 0, 0.5);
    add(O.pipe, pg, steel2, [0, 0, 0], 0, [1, 1, 0.55], { group: 'pipe' });
    add(O.pipe, new THREE.CylinderGeometry(0.035, 0.035, 0.3, 12), steel2, [0, -0.15, 0.55], 0, 1, { group: 'pipe' }); }

  // ================= Weide: Pfosten + Band, Wälzplatz =================
  { const W = WEIDE, posts = [], bands = [];
    // Umfang ab Tor im Uhrzeigersinn: Nord (z1) von x0 bis x1, Ost (x1) runter, Süd (z0) nach West, West (x0 = Paddock-Zaun bis z = PAD.z0) – dann entlang Stallseite
    const pts = [[W.x0 + 0.3, W.z1], [W.x1, W.z1], [W.x1, W.z0], [W.x0 + 0.3, W.z0], [W.x0 + 0.3, PAD.z0 - 0.2]];
    let acc = 0; const segs = [];
    for (let i = 0; i + 1 < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0); segs.push({ x0, z0, x1, z1, L, a: acc }); acc += L; }
    O.weideLen = acc;
    for (const s of segs) { const n = Math.max(1, Math.round(s.L / 3)); for (let i = 0; i <= n; i++) { if (i === n && s !== segs[segs.length - 1]) continue; const u = i / n, x = s.x0 + (s.x1 - s.x0) * u, z = s.z0 + (s.z1 - s.z0) * u;
      const p = add(scene, boxB(0.13, 1.4, 0.13), mat('#a77a4c'), [x, 0, z], 0, 1, { group: 'wPost' }); p.userData.d = s.a + u * s.L; posts.push(p);
      add(p, new THREE.CylinderGeometry(0.075, 0.075, 0.08, 10), mat('#ffffff'), [0, 1.42, 0], 0, 1, { group: 'wPost' }); } }
    for (const s of segs) { const ang = Math.atan2(s.x1 - s.x0, s.z1 - s.z0);
      for (const [y, k] of [[0.75, 0], [1.25, 1]]) { const g = new THREE.BoxGeometry(0.02, 0.07, 1); g.translate(0, 0, 0.5);
        const m = add(scene, g, mat('#ffffff'), [s.x0 + Math.cos(ang) * 0.075, y + k * 0.003, s.z0 - Math.sin(ang) * 0.075], [0, ang, 0], [1, 1, 0.001], { group: 'wBand', cast: false }); m.userData = { ...m.userData, a: s.a, L: s.L }; bands.push(m); } }
    O.wPosts = posts; O.wBands = bands;
    // Wälzplatz: 4 Balken + Sand
    const Z = WAELZ, wcx = (Z.x0 + Z.x1) / 2, wcz = (Z.z0 + Z.z1) / 2, ww = Z.x1 - Z.x0, wd = Z.z1 - Z.z0, beam = mat('#9a6a3e');
    O.wBeams = [add(scene, boxB(ww, 0.2, 0.2), beam, [wcx, 0, Z.z1 - 0.1], 0, 1, { group: 'wBeam' }), add(scene, boxB(ww, 0.2, 0.2), beam, [wcx, 0, Z.z0 + 0.1], 0, 1, { group: 'wBeam' }),
      add(scene, boxB(0.2, 0.204, wd - 0.4), beam, [Z.x0 + 0.1, 0, wcz], 0, 1, { group: 'wBeam' }), add(scene, boxB(0.2, 0.204, wd - 0.4), beam, [Z.x1 - 0.1, 0, wcz], 0, 1, { group: 'wBeam' })];
    O.wSand = add(scene, boxB(ww - 0.42, 1, wd - 0.42), mat('#ffffff', { map: (() => { const t = sandTex.clone(); t.needsUpdate = true; t.repeat.set(2, 2); return t; })() }), [wcx, 0.004, wcz], 0, [1, 0.001, 1], { group: 'wSand', cast: false });
    // Weide-Deko: Löwenzahn-Tupfen
  }
  // Spur „viele Kilometer“ (gelbe Striche über die Wiese)
  { const P = [[-66, -80], [-56, -56], [-44, -66], [-36, -50], [-28, -43.8], [-19.5, -46.2]], segs = []; let L = 0;
    for (let i = 0; i + 1 < P.length; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); segs.push([P[i], P[i + 1], L, l]); L += l; }
    O.trail = []; const tm = mat('#ffc531');
    for (let d = 0.6; d < L - 1.5; d += 1.6) { const sg = segs.find(q => d >= q[2] && d < q[2] + q[3]) || segs[segs.length - 1], u = (d - sg[2]) / sg[3];
      const x = sg[0][0] + (sg[1][0] - sg[0][0]) * u, z = sg[0][1] + (sg[1][1] - sg[0][1]) * u, ang = Math.atan2(sg[1][0] - sg[0][0], sg[1][1] - sg[0][1]);
      const m = add(scene, boxB(0.35, 0.04, 0.9), tm, [x, 0.03, z], [0, ang, 0], 1, { group: 'trail', cast: false }); m.userData.d = d / L; m.visible = false; O.trail.push(m); } }
  // Natur-Wiese weiter südwestlich: ein paar Sträucher
  for (let i = 0; i < 10; i++) addS(statics, new THREE.SphereGeometry(0.7, 12, 10), mat('#6aa85e'), [NATUR.x - 14 + R() * 28, 0.35, NATUR.z - 8 + R() * 16], 0, [1, 0.7, 1], 'bush');

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  mergeStatics(statics);
  O.hA = makeHorse({ coat: '#a8643a', dark: '#3a2620', sock: '#f4efe6', blaze: true }, 'hA'); scene.add(O.hA);
  O.hB = makeHorse({ coat: '#e3bf7a', dark: '#f6ecd6', sock: '#f6ecd6', blaze: false, maneDark: '#efe2c4' }, 'hB'); scene.add(O.hB);
  scene.background = new THREE.Color(SKY);
  return O;
}

// ---------------- Pferd (+z = vorne, Wurzel = Boden; Widerrist ~1,55 m, Länge ~2,3 m) ----------------
export const HB = { y: 1.22, legF: 0.62, legB: -0.62 };
export function makeHorse(C, key) {
  const Gp = { group: key };
  const coat = mat(C.coat), dark = mat(C.dark), sock = mat(C.sock), hoofM = mat('#4a3f3a'), eyeM = mat('#1a1a21'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), mane = mat(C.maneDark || C.dark), muz = mat(C.blaze ? '#7a4a2e' : '#c9a066');
  const root = new THREE.Group();
  const rig = new THREE.Group(); rig.position.y = HB.y; root.add(rig);
  // Rumpf: Brust, Bauch, Hinterhand
  add(rig, new THREE.SphereGeometry(1, 28, 18), coat, [0, 0, 0], 0, [0.38, 0.44, 0.86], Gp);
  add(rig, new THREE.SphereGeometry(1, 24, 16), coat, [0, 0.04, 0.5], 0, [0.34, 0.4, 0.4], Gp);
  add(rig, new THREE.SphereGeometry(1, 24, 16), coat, [0, 0.06, -0.55], 0, [0.36, 0.41, 0.42], Gp);
  // Hals + Kopf
  const neck = new THREE.Group(); neck.position.set(0, 0.2, 0.62); rig.add(neck);
  const ng = new THREE.CylinderGeometry(0.15, 0.27, 0.82, 18); ng.translate(0, 0.41, 0);
  add(neck, ng, coat, [0, 0, 0], [0.6, 0, 0], [0.85, 1, 1], Gp);
  // Mähne entlang der Halsoberseite
  const maneG = new THREE.Group(); maneG.rotation.x = 0.6; neck.add(maneG);
  for (let k = 0; k < 7; k++) add(maneG, new THREE.SphereGeometry(1, 12, 8), mane, [0, 0.1 + k * 0.11, -0.14 - k * 0.012], [0.25, 0, 0], [0.05, 0.1, 0.085], Gp);
  const head = new THREE.Group(); head.position.set(0, 0.82, 0); maneG.add(head);   // am Halsende
  const hg = new THREE.Group(); hg.rotation.x = -0.6; head.add(hg);                   // Kopf wieder nach unten/vorne
  const skull = add(hg, new THREE.SphereGeometry(1, 22, 16), coat, [0, 0.0, 0.04], 0, [0.13, 0.15, 0.17], Gp);
  // Nasenrücken: langgezogenes Ellipsoid, vorne nach unten geneigt
  const nose = new THREE.Group(); nose.position.set(0, -0.06, 0.12); nose.rotation.x = 0.75; hg.add(nose);
  add(nose, new THREE.SphereGeometry(1, 22, 14), coat, [0, 0, 0.17], 0, [0.105, 0.11, 0.27], Gp);
  const muzzle = add(nose, new THREE.SphereGeometry(1, 18, 12), muz, [0, -0.01, 0.4], 0, [0.095, 0.1, 0.1], Gp);
  for (const s of [-1, 1]) add(nose, new THREE.SphereGeometry(0.02, 8, 6), eyeM, [s * 0.05, 0.03, 0.48], 0, [1, 0.7, 0.6], Gp);
  const jaw = group(nose, [0, -0.07, 0.3]); add(jaw, new THREE.SphereGeometry(1, 12, 8), muz, [0, -0.02, 0.06], 0, [0.07, 0.035, 0.08], Gp);
  add(hg, new THREE.SphereGeometry(1, 16, 12), coat, [0, -0.1, -0.02], 0, [0.11, 0.1, 0.12], Gp);   // Ganasche
  if (C.blaze) add(nose, new THREE.SphereGeometry(1, 16, 10), sock, [0, 0.093, 0.15], 0, [0.04, 0.025, 0.22], Gp);
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.115, 0.04, 0.1); e.rotation.y = s * 0.9; hg.add(e);
    add(e, new THREE.SphereGeometry(0.034, 14, 10), eyeM, [0, 0, 0], 0, [1, 1.05, 0.6], Gp);
    add(e, new THREE.SphereGeometry(0.011, 8, 6), white, [s * -0.008, 0.012, 0.018], 0, 1, { ...Gp, cast: false }); eyes.push(e); }
  const ears = [-1, 1].map(s => { const eg = new THREE.Group(); eg.position.set(s * 0.07, 0.15, 0.0); eg.rotation.set(-0.1, 0, s * -0.25); hg.add(eg);
    const g = new THREE.ConeGeometry(0.045, 0.16, 10); g.translate(0, 0.08, 0); add(eg, g, coat, [0, 0, 0], 0, [1, 1, 0.6], Gp); eg.userData.s = s; return eg; });
  add(hg, new THREE.SphereGeometry(1, 12, 8), mane, [0, 0.15, 0.1], [0.5, 0, 0], [0.045, 0.06, 0.09], Gp);   // Schopf
  // Beine: Oberschenkel + Unterschenkel + Huf
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const lg = new THREE.Group(); lg.position.set(sx * 0.2, -0.12, sz > 0 ? HB.legF : HB.legB); rig.add(lg);
    const up = new THREE.CylinderGeometry(sz > 0 ? 0.12 : 0.15, 0.075, 0.5, 14); up.translate(0, -0.25, 0); add(lg, up, coat, [0, 0, 0], 0, 1, Gp);
    const low = new THREE.Group(); low.position.set(0, -0.5, 0); lg.add(low);
    const lo = new THREE.CylinderGeometry(0.065, 0.058, 0.5, 12); lo.translate(0, -0.25, 0); add(low, lo, (sz < 0 && sx > 0) || !C.blaze ? coat : coat, [0, 0, 0], 0, 1, Gp);
    const sk = new THREE.CylinderGeometry(0.066, 0.07, 0.2, 12); sk.translate(0, -0.42, 0); add(low, sk, (C.blaze && sz > 0) ? coat : sock, [0, 0, 0], 0, 1, Gp);
    const hf = new THREE.CylinderGeometry(0.072, 0.088, 0.09, 14); hf.translate(0, -0.545, 0.01); add(low, hf, hoofM, [0, 0, 0], 0, 1, Gp);
    lg.userData = { sx, sz, low }; return lg; });
  // Schweif
  const tail = new THREE.Group(); tail.position.set(0, 0.22, -0.92); rig.add(tail);
  const tg = new THREE.CylinderGeometry(0.05, 0.11, 0.85, 12); tg.translate(0, -0.42, 0); add(tail, tg, mane, [0, 0, 0], 0, 1, Gp);
  add(tail, new THREE.SphereGeometry(1, 12, 8), mane, [0, -0.84, 0], 0, [0.11, 0.08, 0.11], Gp);
  root.userData = { rig, neck, maneG, head, hg, nose, jaw, eyes, ears, legs, tail };
  return root;
}
const lerpN = (a, b, t) => a + (b - a) * t;
// p: { x, z, y, rot, tf, walk, back, eat, drink, headUp, whinny, lie, sleep, roll, look, earsBack, chew, show, ph }
export function poseHorse(Hh, p) {
  const u = Hh.userData, tf = p.tf || 0, ph = p.ph || 0;
  Hh.visible = p.show !== 0;
  Hh.position.set(p.x, p.y || 0, p.z); Hh.rotation.set(0, p.rot || 0, 0);
  const walk = p.walk || 0, lie = p.lie || 0, roll = p.roll || 0, eat = p.eat || 0, drink = p.drink || 0, up = p.headUp || 0, wh = p.whinny || 0, sleep = p.sleep || 0;
  const gait = tf * 6.5 * (p.back ? -1 : 1) + ph;
  const bob = walk * Math.abs(Math.sin(gait)) * 0.03 + Math.sin(tf * 1.8 + ph) * 0.006 * (1 - walk);
  // Körper: liegen senkt ab (Beine untergeschlagen), wälzen = auf die Seite + schaukeln
  const lieY = lerpN(HB.y, 0.42, lie), rollY = lerpN(lieY, 0.36, roll);
  u.rig.position.y = rollY + bob;
  u.rig.rotation.set(-wh * 0.12 + lie * 0.03, 0, roll * (1.45 + 0.28 * Math.sin(tf * 3.2 + ph)));
  u.legs.forEach(lg => { const { sx, sz, low } = lg.userData, phase = (sx * sz > 0 ? 0 : PI) + (sz > 0 ? 0 : 0.6);
    let a = walk * Math.sin(gait + phase) * 0.42, k = walk * Math.max(0, Math.sin(gait + phase + 1.3)) * 0.75;
    if (lie) { if (sz > 0) { a = lerpN(a, -1.35, lie); k = lerpN(k, 2.6, lie); } else { a = lerpN(a, 1.2, lie); k = lerpN(k, -2.3, lie); } }
    if (roll) { a += roll * Math.sin(tf * 6 + sx + sz) * 0.35; k = lerpN(k, 0.6 + 0.4 * Math.sin(tf * 5 + sx), roll * 0.5); }
    if (wh > 0.5 && sz > 0 && sx > 0) { a -= (wh - 0.5) * 0.6; k += (wh - 0.5) * 1.6; }
    lg.rotation.set(a, 0, 0); low.rotation.set(k, 0, 0); });
  // Hals: grasen/fressen am Boden = runter, Kopf hoch beim Wiehern/Aufpassen
  const graze = Math.max(eat, drink);
  u.neck.rotation.x = graze * 1.05 + lie * 0.25 + sleep * 0.35 - up * 0.28 - wh * 0.3 + Math.sin(tf * 1.3 + ph) * 0.02 + roll * 0.3;
  u.hg.rotation.set(-0.6 + graze * 0.35 - wh * 0.3 + sleep * 0.2, (p.look || 0) + Math.sin(tf * 0.9 + ph) * 0.06 * (1 - sleep), 0);
  const chew = Math.max(p.chew || 0, eat * 0.8);
  u.jaw.rotation.x = wh * (0.35 + 0.1 * Math.sin(tf * 30)) + chew * (0.06 + 0.06 * Math.sin(tf * 9));
  const eb = p.earsBack || 0;
  u.ears.forEach(e => e.rotation.set(-0.1 - eb * 1.0 + up * 0.25 + sleep * 0.4, 0, e.userData.s * (-0.25 - eb * 0.35) + Math.sin(tf * 2.3 + ph + e.userData.s) * 0.08));
  u.tail.rotation.set(0.25 + walk * 0.15 + wh * 0.3 + lie * 0.3, 0, Math.sin(tf * 2.2 + ph) * 0.22 * (1 - sleep * 0.7));
  const blink = sleep > 0.5 || (Math.sin(tf * 1.1 + ph * 3) > 0.988);
  u.eyes.forEach(e => e.scale.set(1, blink ? 0.12 : 1, 1));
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
