// Tier-Doku #14 – Feuersalamander: Einfamilienhaus in einer Siedlung.
// Innen: Wohnzimmer im Erdgeschoss (Einzug, warm, Sonne) und Keller (Terrarium, Futterkiste, Kühlschrank).
// Außen: Straße mit Häusern beidseitig, Gärten mit Zäunen, Bäume, Horizont-Ring (Hügel + Häuser). Winter = Schnee.
// Bauten: Kellerterrarium (Bodenplatte, 4 Scheiben, Deckel mit Lüftungsgitter), Waldboden (Erde, Laub, Moos),
// Verstecke (Rinde, flacher Stein, Wurzelhöhle), Badestelle (flache Schale, Wasser, Ausstiegs-Stein),
// Futterzucht (Kiste, Erde, Würmer, Asseln), Winterquartier (Box mit Moos im Kühlschrank).
// Einheiten = Meter. Kellerboden y = 0, Gelände draußen y = GY, Erdgeschoss-Boden y = FY. Norden = +z (Straße), Süden = -z (Garten).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prism(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
function wallGeo(x0, x1, y0, y1, t, holes = []) {   // Wand in der x/y-Ebene, Dicke t nach +z
  const s = new THREE.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
}
const PI = Math.PI;
export const GY = 2.3, FY = 2.6, EGH = 2.6;
export const HOUSE = { x0: -4, x1: 4, z0: -4.5, z1: 4.5 };
export const CELLAR = { x0: -3.7, x1: 3.7, z0: -4.2, z1: 1.6, h: 2.25 };
export const LIV = { x0: -3.7, x1: 3.7, z0: -4.2, z1: 1.0 };          // Wohnzimmer (EG)
export const CWIN = { x0: 0.1, x1: 1.1, y0: 1.5, y1: 2.12 };          // Kellerfenster (Südwand)
export const TABLE = { x0: -0.25, x1: 1.85, z0: -4.15, z1: -3.3, h: 0.8 };
export const TER = { x0: 0.0, x1: 1.0, z0: -4.0, z1: -3.5, h: 0.5, y: 0.8 };   // Terrarium
export const KISTE = { x0: 1.15, x1: 1.7, z0: -3.98, z1: -3.55, h: 0.24 };
export const FRIDGE = { x0: 2.6, x1: 3.5, z0: -4.15, z1: -3.45, h: 1.45 };
export const LTAB = { x: 0.6, z: -1.8, w: 1.2, d: 0.7, h: 0.45 };     // Couchtisch (Wohnzimmer, auf FY)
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

export function buildWorld(scene) {
  const O = {};
  const R = rng(14);
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');
  O.snowMats = [];   // Materialien, die im Winter weiß werden
  const snowy = (m, snowCol = '#f4f7fb') => { m.userData.c0 = m.color.clone(); m.userData.cs = new THREE.Color(snowCol); O.snowMats.push(m); return m; };

  // ================= Boden =================
  const lawnTex = canvasTex(512, 512, (g, w, h) => { const n = 10; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#93c874' : '#9fd07e'; g.fillRect(0, i * h / n, w, h / n + 1); } for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(70,120,50,0.16)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); } }, [60, 60]);
  const snowTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f2f6fa'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.fillStyle = 'rgba(190,205,225,0.25)'; g.fillRect(Math.random() * w, Math.random() * h, 4, 4); } }, [60, 60]);
  O.groundM = mat('#ffffff', { map: lawnTex }); O.lawnTex = lawnTex; O.snowTex = snowTex;
  // Gelände mit Loch für unser Haus (der Keller liegt darunter)
  { const s = new THREE.Shape(); s.moveTo(-260, -260); s.lineTo(260, -260); s.lineTo(260, 260); s.lineTo(-260, 260); s.closePath();
    const hole = new THREE.Path(); hole.moveTo(HOUSE.x0, HOUSE.z0); hole.lineTo(HOUSE.x0, HOUSE.z1); hole.lineTo(HOUSE.x1, HOUSE.z1); hole.lineTo(HOUSE.x1, HOUSE.z0); hole.closePath(); s.holes.push(hole);
    const hw = new THREE.Path(); hw.moveTo(0.0, HOUSE.z0 - 0.75); hw.lineTo(0.0, HOUSE.z0); hw.lineTo(1.2, HOUSE.z0); hw.lineTo(1.2, HOUSE.z0 - 0.75); hw.closePath(); // Lichtschacht
    const g = new THREE.ShapeGeometry(s); g.rotateX(-PI / 2);   // Shape (x,y) -> (x,0,-y), Normale nach oben
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 520 + 0.5, uv.getY(i) / 520 + 0.5);
    add(scene, g, O.groundM, [0, GY - 0.012, 0], 0, 1, { cast: false, group: 'ground' }); }
  const roadTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10); }, [40, 1]);
  O.roadM = snowy(mat('#ffffff', { map: roadTex }), '#e6ebf1');
  add(scene, new THREE.PlaneGeometry(260, 6), O.roadM, [0, GY + 0.03, 12.5], [-PI / 2, 0, 0], 1, { cast: false, group: 'road', noPass: true });
  const walkM = snowy(mat('#cfc8bc'), '#eef2f6');
  for (const z of [8.7, 16.3]) addS(statics, boxB(260, 0.1, 1.4), walkM, [0, GY, z], 0, 1, 'walk', NC);
  const crowns = ['#6fae62', '#79b866', '#6aa85e', '#83c06e'].map(c => snowy(mat(c), '#e4ecf2'));
  const trunkM = mat('#7a5a3c');
  const tree = (x, z, r, k, trunkH = 3.0) => { addS(statics, new THREE.CylinderGeometry(0.15, 0.21, trunkH, 10), trunkM, [x, GY + trunkH / 2, z], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(r, 20, 14), crowns[k % 4], [x, GY + trunkH + r * 0.55, z], 0, [1, 0.9, 1], 'crown' + (k % 4)); };
  const roofMs = ROOFC.map(c => snowy(mat(c)));
  const house = (cx, cz, w, d, h, i, face, key) => { const c = WALLC[i % 8];
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c) }); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping; fm.map.repeat.set(Math.max(1, Math.round(w / 4)), 2);
    const fs = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c) }); fs.map.wrapS = fs.map.wrapT = THREE.RepeatWrapping; fs.map.repeat.set(Math.max(1, Math.round(d / 4)), 2);
    addS(statics, boxB(w, h, d), [fs, fs, mat(c), mat(c), fm, fm], [cx, GY, cz], 0, 1, key + (i % 8), NC);
    addS(statics, box(1.0, 2.1, 0.06), mat(['#6f4a2a', '#3f78bd', '#4f8f5a', '#b5502a'][i % 4]), [cx - w / 4, GY + 1.05, cz + face * (d / 2 + 0.03)], 0, 1, key + 'door' + (i % 4), NC);
    const rg = prism(d + 0.7, d * 0.42, w + 0.5); rg.rotateY(PI / 2); addS(statics, rg, roofMs[i % 6], [cx, GY + h, cz], 0, 1, key + 'r' + (i % 6), NC);
    addS(statics, boxB(0.6, 1.4, 0.6), mat('#b5502a'), [cx + w * 0.28, GY + h + 1.0, cz + d * 0.15], 0, 1, key + 'chim', NC);
    BLOCKS.push([cx - w / 2, cx + w / 2, 0, GY + h + d * 0.42, cz - d / 2, cz + d / 2]); };
  let bi = 0;
  // Häuserzeile unsere Seite (Front nach +z), Abstand 14 m, Gärten nach Süden
  for (let k = -5; k <= 5; k++) { if (k === 0) continue; house(k * 14, 0, 8 + (k % 2), 9, 5.6, bi++, 1, 'n'); }
  // gegenüber (Front nach -z)
  for (let k = -5; k <= 5; k++) house(k * 14 + 7, 22, 9, 9, 5.8, bi++, -1, 's');
  // Zeile hinter den Gärten
  for (let k = -5; k <= 5; k++) house(k * 14 + 3, -30, 9, 9, 5.6, bi++, 1, 'b');
  for (let k = -5; k <= 5; k++) house(k * 14 + 5, 40, 10, 9, 6.2, bi++, -1, 'n2');
  // Bäume an der Straße, Laternen
  for (let x = -70; x <= 70; x += 14) { tree(x + 5, 8.2, 1.2, Math.abs(x) % 4, 2.8); tree(x - 2, 16.9, 1.2, Math.abs(x + 1) % 4, 2.8);
    addS(statics, new THREE.CylinderGeometry(0.07, 0.09, 4.4, 10), dark, [x + 1, GY + 2.2, 8.4], 0, 1, 'lamp'); addS(statics, box(0.7, 0.14, 0.3), dark, [x + 1, GY + 4.4, 8.7], 0, 1, 'lamp'); }
  // Autos
  const carCols = ['#4f8fd6', '#e0574b', '#f2c14e', '#7fbf7f', '#e9e9ef', '#9b7fd0'];
  [[-16, 10.6], [9, 10.6], [24, 14.4], [-5, 14.4], [-30, 14.4]].forEach(([x, z], i) => { addS(statics, boxB(4, 0.75, 1.8), snowy(mat(carCols[i % 6])), [x, GY + 0.3, z], 0, 1, 'car' + i); addS(statics, boxB(2.2, 0.6, 1.65), mat('#9cc4e0'), [x - 0.2, GY + 1.05, z], 0, 1, 'carW');
    for (const [wx, wz] of [[-1.3, 0.85], [1.3, 0.85], [-1.3, -0.85], [1.3, -0.85]]) addS(statics, new THREE.CylinderGeometry(0.34, 0.34, 0.25, 16), mat('#2f2f37'), [x + wx, GY + 0.34, z + wz], [PI / 2, 0, 0], 1, 'carT'); BLOCKS.push([x - 2, x + 2, 0, GY + 1.7, z - 0.9, z + 0.9]); });
  // Gärten (Süden): Zäune, Schuppen, Bäume, Trampolin, Beete
  const fenceM = snowy(mat('#c99a63'), '#efe9df');
  for (let k = -5; k <= 5; k++) { const cx = k * 14;
    // Sichtschutz-Zaun aus breiten Feldern (feine Latten flimmern durchs Fenster)
    for (let z = -5.9; z > -24.6; z -= 1.9) { addS(statics, boxB(0.06, 1.25, 1.84), fenceM, [cx + 7, GY, z], 0, 1, 'fence'); addS(statics, boxB(0.1, 1.35, 0.1), mat('#a77a4c'), [cx + 7, GY, z + 0.95], 0, 1, 'fenceP'); }
    for (let x = cx - 6.05; x < cx + 7; x += 1.9) { addS(statics, boxB(1.84, 1.25, 0.06), fenceM, [x, GY, -24.8], 0, 1, 'fenceB'); addS(statics, boxB(0.1, 1.35, 0.1), mat('#a77a4c'), [x + 0.95, GY, -24.8], 0, 1, 'fenceP'); }
    const v = (k + 10) % 3;
    addS(statics, boxB(2.2, 2.0, 1.8), mat(['#a9b8c6', '#d8e8cf', '#e9c4c8'][v]), [cx + 4.5, GY, -22], 0, 1, 'shed' + v); addS(statics, prism(2.5, 0.7, 2.1), roofMs[1], [cx + 4.5, GY + 2.0, -22], [0, PI / 2, 0], 1, 'shedR'); BLOCKS.push([cx + 3.4, cx + 5.6, 0, GY + 2.8, -22.9, -21.1]);
    tree(cx - 4, -18, 1.6, k + 10, 3.0); tree(cx + 2, -12.5, 1.3, k + 11, 2.6);
    if (v === 0) { addS(statics, new THREE.CylinderGeometry(1.2, 1.2, 0.08, 28), mat('#2f2f37'), [cx - 2, GY + 0.62, -9], 0, 1, 'tramp'); for (let i = 0; i < 4; i++) addS(statics, boxB(0.05, 0.62, 0.05), dark, [cx - 2 + Math.cos(i * 1.57 + 0.4) * 1.1, GY, -9 + Math.sin(i * 1.57 + 0.4) * 1.1], 0, 1, 'trampL'); }
    if (v === 1) for (let b = 0; b < 3; b++) addS(statics, boxB(1.6, 0.22, 0.8), mat('#8a6a4a'), [cx - 3, GY, -8 - b * 1.3], 0, 1, 'veg');
    // Terrasse
    addS(statics, boxB(6, 0.04, 2.4), snowy(mat('#d9d3c8'), '#eef2f6'), [cx, GY, -5.8], 0, 1, 'terr', NC); }
  // Vorgärten + Hecken (Norden)
  const hedgeM = snowy(mat('#5f9f55'), '#e8eef3');
  for (let k = -5; k <= 5; k++) { const cx = k * 14; addS(statics, boxB(10, 0.8, 0.45), hedgeM, [cx + 1.5, GY, 7.6], 0, 1, 'hedge'); }
  // Horizont-Ring
  for (let a = 0; a < 44; a++) { const ang = a / 44 * PI * 2, r = 120 + (a % 3) * 12, x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    if (a % 2) addS(statics, new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), snowy(mat(['#8cc07a', '#7fb46e', '#97c884'][a % 3]), '#e9eff4'), [x, GY, z], 0, [34, 16 + (a % 4) * 5, 22], 'hill' + (a % 3), NC);
    else { const g = group(statics, [x, GY, z], [0, -ang, 0]); const h = 12 + (a % 5) * 3, c = WALLC[a % 8];
      const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c, '#ffffff', '#8fc0de', 3, 4) }); fm.map.repeat.set(3, 2); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping;
      addS(g, boxB(14, h, 26), [fm, fm, mat(c), mat(c), fm, fm], [0, 0, 0], 0, 1, 'hz' + a, NC); } }

  // ================= Unser Haus (außen) =================
  { const { x0, x1, z0, z1 } = HOUSE, w = x1 - x0, d = z1 - z0, c = '#f3e6cf';
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c) }); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping; fm.map.repeat.set(2, 1);
    const fs = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c) }); fs.map.wrapS = fs.map.wrapT = THREE.RepeatWrapping; fs.map.repeat.set(2, 1);
    // Außenhülle über Gelände (Fassade). Innenräume liegen darin; Rückseiten sind von innen unsichtbar.
    O.shell = add(scene, boxB(w, 5.6, d), [fs, fs, mat(c), mat(c), fm, fm], [0, GY, 0], 0, 1, { group: 'shell' });
    O.shellRoof = add(scene, (() => { const g = prism(d + 0.7, d * 0.42, w + 0.5); g.rotateY(PI / 2); return g; })(), roofMs[0], [0, GY + 5.6, 0], 0, 1, { group: 'shellR' });
    add(scene, box(1.0, 2.1, 0.06), mat('#3f78bd'), [-1.8, GY + 1.05, z1 + 0.03], 0, 1, { group: 'shellD' });
    // Kellerfenster + Lichtschacht (außen sichtbar)
    add(scene, boxB(1.3, 0.06, 0.85), mat('#8a8f98'), [0.6, GY + 0.005, z0 - 0.4], 0, 1, { group: 'grate', cast: false });
    add(scene, box(0.9, 0.08, 0.02), mat('#9cc4e0'), [0.6, GY + 0.02, z0 - 0.025], 0, 1, { group: 'cwinOut' });
    BLOCKS.push([x0, x1, GY, GY + 5.6 + d * 0.42, z0, z1]); }

  // ================= Keller (innen) =================
  { const C = CELLAR, t = 0.3, H = C.h;
    const plaster = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9d6cf'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(150,145,135,0.12)'; g.fillRect(Math.random() * w, Math.random() * h, 6, 6); } }, [3, 1]);
    const wallM = mat('#ffffff', { map: plaster });
    const floorT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b9b4ab'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a7a299'; g.lineWidth = 4; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, [6, 5]);
    add(scene, new THREE.PlaneGeometry(C.x1 - C.x0, C.z1 - C.z0), mat('#ffffff', { map: floorT }), [(C.x0 + C.x1) / 2, 0.002, (C.z0 + C.z1) / 2], [-PI / 2, 0, 0], 1, { cast: false, group: 'cFloor' });
    add(scene, new THREE.PlaneGeometry(C.x1 - C.x0, C.z1 - C.z0), mat('#e8e5df'), [(C.x0 + C.x1) / 2, H, (C.z0 + C.z1) / 2], [PI / 2, 0, 0], 1, { cast: false, group: 'cCeil' });
    // Südwand mit Fenster (echtes Loch), Nord-, Ost-, Westwand
    add(scene, wallGeo(C.x0 - t, C.x1 + t, 0, H + 0.05, t, [[CWIN.x0, CWIN.y0, CWIN.x1, CWIN.y1]]), wallM, [0, 0, C.z0 - t], 0, 1, { group: 'cWallS' });
    add(scene, boxB(C.x1 - C.x0 + 2 * t, H + 0.05, t), wallM, [(C.x0 + C.x1) / 2, 0, C.z1 + t / 2], 0, 1, { group: 'cWallN' });
    for (const [x, k] of [[C.x0 - t / 2, 'W'], [C.x1 + t / 2, 'E']]) add(scene, boxB(t, H + 0.05, C.z1 - C.z0), wallM, [x, 0, (C.z0 + C.z1) / 2], 0, 1, { group: 'cWall' + k });
    // Fensterrahmen + Fensterbank (nicht bündig)
    for (const [a, b, c2, d2] of [[CWIN.x0 - 0.04, CWIN.y1, CWIN.x1 + 0.04, CWIN.y1 + 0.05], [CWIN.x0 - 0.04, CWIN.y0 - 0.05, CWIN.x1 + 0.04, CWIN.y0]]) add(scene, boxB(c2 - a, d2 - b, 0.06), mat('#ffffff'), [(a + c2) / 2, b, C.z0 + 0.035], 0, 1, { group: 'cwinF' });
    add(scene, boxB(0.04, CWIN.y1 - CWIN.y0, 0.05), mat('#ffffff'), [(CWIN.x0 + CWIN.x1) / 2, CWIN.y0, C.z0 - 0.12], 0, 1, { group: 'cwinF' });
    // Lichtschacht draußen: Betonwände, Kies, Gitter oben (von innen durchs Fenster sichtbar)
    const conc = mat('#c9c6bf');
    add(scene, boxB(1.4, 0.08, 0.8), mat('#a7a6a2'), [0.6, CWIN.y0 - 0.18, C.z0 - t - 0.4], 0, 1, { group: 'well' });
    add(scene, boxB(1.4, GY - CWIN.y0 + 0.2, 0.08), conc, [0.6, CWIN.y0 - 0.12, C.z0 - t - 0.8], 0, 1, { group: 'well' });
    for (const s of [-1, 1]) add(scene, boxB(0.08, GY - CWIN.y0 + 0.2, 0.8), conc, [0.6 + s * 0.66, CWIN.y0 - 0.12, C.z0 - t - 0.4], 0, 1, { group: 'well' });
    for (let i = 0; i < 6; i++) add(scene, box(0.03, 0.03, 0.8), dark, [0.05 + i * 0.22, GY + 0.06, C.z0 - t - 0.4], 0, 1, { group: 'grateB', cast: false });
    // Deckenlampe + Rohre
    O.bulb = add(scene, new THREE.SphereGeometry(0.07, 14, 10), mat('#fff3c2', { emissive: '#ffe9a0' }), [0.2, H - 0.25, -1.2], 0, 1, { group: 'bulb', cast: false });
    add(scene, new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6), dark, [0.2, H - 0.1, -1.2], 0, 1, { group: 'bulb' });
    for (const [z, col] of [[0.9, '#c9c6bf'], [1.1, '#b5502a']]) add(scene, new THREE.CylinderGeometry(0.04, 0.04, C.x1 - C.x0, 10), mat(col), [(C.x0 + C.x1) / 2, H - 0.12, z], [0, 0, PI / 2], 1, { group: 'pipes' });
    // Regal West mit Gläsern + Kisten
    const wood = mat('#b98552'), wood2 = mat('#c99a63');
    for (const y of [0.05, 0.6, 1.15, 1.7]) add(scene, boxB(0.45, 0.04, 2.4), wood, [C.x0 + 0.25, y, -2.0], 0, 1, { group: 'shelf' });
    for (const z of [-3.2, -0.8]) add(scene, boxB(0.45, 1.8, 0.05), wood, [C.x0 + 0.25, 0, z], 0, 1, { group: 'shelf' });
    for (let i = 0; i < 9; i++) add(scene, new THREE.CylinderGeometry(0.06, 0.06, 0.16, 12), mat(['#e0574b', '#f2c14e', '#7fbf7f'][i % 3]), [C.x0 + 0.25, 0.64 + 0.08 + 0.01, -3.0 + i * 0.25], 0, 1, { group: 'jars' });
    for (let i = 0; i < 3; i++) add(scene, boxB(0.38, 0.3, 0.6), mat(['#c9a46a', '#7fa3c8', '#c9a46a'][i]), [C.x0 + 0.25, 1.19 + 0.002, -2.9 + i * 0.75], 0, 1, { group: 'boxes' + i });
    // Waschmaschine + Trockner (Nordost), Heizung, Fahrrad
    for (const [x, y] of [[3.25, 0.004], [3.25, 0.86]]) { add(scene, boxB(0.6, 0.85, 0.6), mat('#f4f4f6'), [x, y, 0.95], 0, 1, { group: 'wm' + y }); add(scene, new THREE.CylinderGeometry(0.18, 0.18, 0.03, 20), mat('#8fa3b5'), [x, y + 0.45, 0.64], [PI / 2, 0, 0], 1, { group: 'wm' + y }); }
    add(scene, boxB(0.8, 1.6, 0.6), mat('#e9e9ef'), [1.9, 0.004, 1.2], 0, 1, { group: 'boiler' });
    add(scene, new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), mat('#b5502a'), [1.9, 1.9, 1.2], 0, 1, { group: 'boiler' });
    { const b = group(scene, [-1.2, 0, 1.25], [0, 0, 0]); for (const x of [-0.5, 0.5]) add(b, new THREE.TorusGeometry(0.3, 0.025, 8, 24), dark, [x, 0.33, 0], 0, 1, { group: 'bike' }); add(b, box(1.0, 0.04, 0.04), mat('#e0574b'), [0, 0.55, 0], [0, 0, 0.3], 1, { group: 'bike' }); add(b, box(0.04, 0.5, 0.04), mat('#e0574b'), [0.1, 0.5, 0], [0, 0, -0.2], 1, { group: 'bike' }); }
    // Treppe nach oben (Nordwest)
    for (let i = 0; i < 9; i++) add(scene, boxB(1.0, 0.04 + i * 0.25, 0.28), mat('#c9c6bf'), [C.x0 + 0.55, 0.002, 1.35 - i * 0.28], 0, 1, { group: 'stairs' });
    // Tisch unter dem Fenster (Terrarium + Futterkiste)
    const T = TABLE; add(scene, boxB(T.x1 - T.x0, 0.05, T.z1 - T.z0), wood2, [(T.x0 + T.x1) / 2, T.h - 0.05, (T.z0 + T.z1) / 2], 0, 1, { group: 'table' });
    for (const [x, z] of [[T.x0 + 0.05, T.z0 + 0.05], [T.x1 - 0.05, T.z0 + 0.05], [T.x0 + 0.05, T.z1 - 0.05], [T.x1 - 0.05, T.z1 - 0.05]]) add(scene, boxB(0.06, T.h - 0.05, 0.06), wood, [x, 0, z], 0, 1, { group: 'table' });
    // Thermometer an der Wand (Keller)
    O.cTherm = group(scene, [-0.7, 1.45, C.z0 + 0.012]);
    add(O.cTherm, box(0.1, 0.4, 0.02), mat('#ffffff'), [0, 0, 0], 0, 1, { group: 'cTherm' });
    O.cThermBar = add(O.cTherm, boxB(0.025, 1, 0.022), mat('#ff4b4b'), [0, -0.17, 0.004], 0, [1, 0.15, 1], { group: 'cThermB', cast: false });
    // Kühlschrank (alt, Ost), Tür öffnet nach +z
    const F = FRIDGE, fw = F.x1 - F.x0, fd = F.z1 - F.z0;
    add(scene, boxB(fw, 0.06, fd), mat('#e9eef2'), [(F.x0 + F.x1) / 2, 0.004, (F.z0 + F.z1) / 2], 0, 1, { group: 'fridge' });
    add(scene, boxB(fw, 0.06, fd), mat('#e9eef2'), [(F.x0 + F.x1) / 2, F.h - 0.06, (F.z0 + F.z1) / 2], 0, 1, { group: 'fridge' });
    for (const s of [-1, 1]) add(scene, boxB(0.05, F.h, fd), mat('#e9eef2'), [(F.x0 + F.x1) / 2 + s * (fw / 2 - 0.025), 0.004, (F.z0 + F.z1) / 2], 0, 1, { group: 'fridge' });
    add(scene, boxB(fw, F.h, 0.05), mat('#e9eef2'), [(F.x0 + F.x1) / 2, 0.004, F.z0 + 0.025], 0, 1, { group: 'fridge' });
    add(scene, boxB(fw - 0.1, F.h - 0.12, 0.02), mat('#dbe6ee'), [(F.x0 + F.x1) / 2, 0.06, F.z0 + 0.06], 0, 1, { group: 'fridgeIn', cast: false });
    for (const y of [0.45, 0.9]) add(scene, boxB(fw - 0.12, 0.02, fd - 0.12), mat('#cfe3ef'), [(F.x0 + F.x1) / 2, y, (F.z0 + F.z1) / 2], 0, 1, { group: 'fridgeShelf' });
    add(scene, new THREE.SphereGeometry(0.03, 10, 8), mat('#fff3c2', { emissive: '#fff0b0' }), [(F.x0 + F.x1) / 2, F.h - 0.12, (F.z0 + F.z1) / 2], 0, 1, { group: 'fridgeL', cast: false });
    O.fDoor = group(scene, [F.x0 + 0.01, 0.004, F.z1 + 0.005]);
    add(O.fDoor, boxB(fw - 0.02, F.h - 0.01, 0.06), mat('#f4f7fa'), [(fw - 0.02) / 2, 0, 0.03], 0, 1, { group: 'fDoor' });
    add(O.fDoor, boxB(0.03, 0.4, 0.04), dark, [fw - 0.1, 0.8, 0.08], 0, 1, { group: 'fDoor' });
    add(O.fDoor, boxB(fw - 0.12, 0.03, 0.08), mat('#dbe6ee'), [(fw - 0.02) / 2, 1.0, -0.035], 0, 1, { group: 'fDoor' });
    // Wintertemperatur-Anzeige auf der Kühlschranktür
    add(O.fDoor, new THREE.PlaneGeometry(0.22, 0.1), new THREE.MeshBasicMaterial({ map: canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#1a1a21'; g.fillRect(0, 0, w, h); g.fillStyle = '#7fd0ff'; g.font = '800 40px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('5 °C', w / 2, h / 2 + 2); }) }), [fw / 2, 1.28, 0.065], 0, 1, { group: 'fDisp', cast: false }); }

  // ================= Wohnzimmer (EG) =================
  { const L = LIV, t = 0.2, H = EGH;
    const wp = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f4ead8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(220,200,170,0.35)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h); }, [4, 1]);
    const wallM = mat('#ffffff', { map: wp });
    const parquet = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#d8a873' : '#cf9d68'; g.fillRect(0, i * h / 8, w, h / 8); } g.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 8; i++) for (let x = (i % 2) * 64; x < w; x += 128) g.fillRect(x, i * h / 8, 3, h / 8); }, [5, 4]);
    add(scene, new THREE.PlaneGeometry(L.x1 - L.x0, L.z1 - L.z0), mat('#ffffff', { map: parquet }), [(L.x0 + L.x1) / 2, FY, (L.z0 + L.z1) / 2], [-PI / 2, 0, 0], 1, { cast: false, group: 'lFloor' });
    add(scene, new THREE.PlaneGeometry(L.x1 - L.x0, L.z1 - L.z0), mat('#ffffff'), [(L.x0 + L.x1) / 2, FY + H, (L.z0 + L.z1) / 2], [PI / 2, 0, 0], 1, { cast: false, group: 'lCeil' });
    // Südwand mit großem Fenster (Terrassentür), Nordwand mit Tür, Seitenwände
    add(scene, wallGeo(L.x0 - t, L.x1 + t, FY - 0.02, FY + H + 0.02, t, [[-2.4, FY + 0.05, 1.6, FY + 2.25]]), wallM, [0, 0, L.z0 - t], 0, 1, { group: 'lWallS' });
    add(scene, wallGeo(L.x0 - t, L.x1 + t, FY - 0.02, FY + H + 0.02, t, [[-2.8, FY, -1.9, FY + 2.1]]), wallM, [0, 0, L.z1], 0, 1, { group: 'lWallN' });
    for (const [x, k] of [[L.x0 - t / 2, 'W'], [L.x1 + t / 2, 'E']]) add(scene, boxB(t, H + 0.04, L.z1 - L.z0), wallM, [x, FY - 0.02, (L.z0 + L.z1) / 2], 0, 1, { group: 'lWall' + k });
    for (const x of [-2.4, -0.4, 1.6]) add(scene, boxB(0.06, 2.2, 0.08), mat('#ffffff'), [x, FY + 0.05, L.z0 - 0.1], 0, 1, { group: 'lWinF' });
    add(scene, boxB(4.06, 0.06, 0.08), mat('#ffffff'), [-0.4, FY + 2.2, L.z0 - 0.1], 0, 1, { group: 'lWinF' });
    // Sofa, Couchtisch, Teppich, Pflanze, Stehlampe, Regal, Bild
    add(scene, boxB(2.6, 0.04, 1.8), mat('#e9c4c8'), [0.4, FY + 0.004, -1.9], 0, 1, { group: 'rug', cast: false });
    const sofa = group(scene, [0.5, FY, -0.2]); const sm = mat('#7fa3c8');
    add(sofa, boxB(2.2, 0.42, 0.85), sm, [0, 0.01, 0], 0, 1, { group: 'sofa' }); add(sofa, boxB(2.2, 0.5, 0.2), sm, [0, 0.42, 0.33], 0, 1, { group: 'sofa' });
    for (const s of [-1, 1]) add(sofa, boxB(0.2, 0.62, 0.85), sm, [s * 1.0, 0.01, 0], 0, 1, { group: 'sofa' });
    const T = LTAB; add(scene, boxB(T.w, 0.05, T.d), mat('#c99a63'), [T.x, FY + T.h - 0.05, T.z], 0, 1, { group: 'ltab' });
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(scene, boxB(0.05, T.h - 0.05, 0.05), mat('#b98552'), [T.x + dx * (T.w / 2 - 0.05), FY, T.z + dz * (T.d / 2 - 0.05)], 0, 1, { group: 'ltab' });
    add(scene, new THREE.CylinderGeometry(0.2, 0.15, 0.4, 16), mat('#e9e9ef'), [-3.2, FY + 0.2, -3.7], 0, 1, { group: 'plant' }); add(scene, new THREE.SphereGeometry(0.45, 14, 10), mat('#6aa85e'), [-3.2, FY + 0.85, -3.7], 0, [1, 1.2, 1], { group: 'plant' });
    add(scene, boxB(0.4, 1.9, 1.6), mat('#efe1cc'), [3.45, FY, -2.3], 0, 1, { group: 'lshelf' });
    for (let i = 0; i < 8; i++) add(scene, boxB(0.25, 0.3, 0.06), mat(['#e0574b', '#3f78bd', '#f2c14e', '#7fbf7f'][i % 4]), [3.3, FY + 0.4 + Math.floor(i / 4) * 0.7, -2.9 + (i % 4) * 0.35], 0, 1, { group: 'books' });
    add(scene, box(0.9, 0.6, 0.03), mat('#9cc4e0'), [-1.0, FY + 1.6, L.z1 - 0.02], 0, 1, { group: 'pic' });
    // Thermometer an der Wand (Wohnzimmer)
    O.lTherm = group(scene, [L.x1 - 0.012, FY + 1.45, -0.6], [0, -PI / 2, 0]);
    add(O.lTherm, box(0.1, 0.4, 0.02), mat('#ffffff'), [0, 0, 0], 0, 1, { group: 'lTherm' });
    O.lThermBar = add(O.lTherm, boxB(0.025, 1, 0.022), mat('#ff4b4b'), [0, -0.17, 0.004], 0, [1, 0.15, 1], { group: 'lThermB', cast: false });
    // Transportbox (Einzug): durchsichtig wirkende Kunststoffbox als Rahmen + grüner Deckel, Moos innen
    const B = group(scene, [T.x - 0.25, FY + T.h, T.z]); O.tbox = B;
    const bw = 0.3, bd = 0.2, bh = 0.075, frame = mat('#cfe3ef');
    add(B, boxB(bw, 0.01, bd), frame, [0, 0.002, 0], 0, 1, { group: 'tbox' });
    for (const s of [-1, 1]) { add(B, boxB(bw, bh, 0.01), frame, [0, 0.002, s * (bd / 2 - 0.005)], 0, 1, { group: 'tbox' }); add(B, boxB(0.01, bh, bd - 0.02), frame, [s * (bw / 2 - 0.005), 0.002, 0], 0, 1, { group: 'tbox' }); }
    for (let i = 0; i < 5; i++) add(B, new THREE.SphereGeometry(0.04, 10, 8), mat('#6aa85e'), [-0.11 + i * 0.055, 0.02, (i % 2 ? 0.04 : -0.04)], 0, [1, 0.5, 1], { group: 'tboxM', cast: false });
    O.tboxLid = group(B, [0, bh + 0.004, -bd / 2]);
    add(O.tboxLid, boxB(bw + 0.01, 0.015, bd + 0.01), mat('#4f9f55'), [0, 0, bd / 2], 0, 1, { group: 'tboxL' });
    // Wärmelampe (falsch): Klemmlampe mit roter Birne
    O.heat = group(scene, [T.x + 0.3, FY + T.h, T.z - 0.1]);
    add(O.heat, new THREE.CylinderGeometry(0.06, 0.08, 0.03, 16), dark, [0, 0.015, 0], 0, 1, { group: 'heat' });
    add(O.heat, new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), dark, [0, 0.24, 0], 0, 1, { group: 'heat' });
    const hd = group(O.heat, [0, 0.46, 0], [0, 0, 0.9]); add(hd, new THREE.ConeGeometry(0.1, 0.14, 18, 1, true), mat('#9aa5b0', { side: THREE.DoubleSide }), [0.05, -0.04, 0], [0, 0, PI / 2 + 0.9], 1, { group: 'heat' });
    O.heatBulb = add(hd, new THREE.SphereGeometry(0.05, 14, 10), mat('#ff6b4a', { emissive: '#ff3b1a' }), [0.02, -0.05, 0], 0, 1, { group: 'heatB', cast: false }); }

  // ================= Terrarium =================
  { const T = TER, L = T.x1 - T.x0, D = T.z1 - T.z0, cx = (T.x0 + T.x1) / 2, cz = (T.z0 + T.z1) / 2, y = T.y;
    O.tBase = add(scene, boxB(L, 0.02, D), mat('#3f4450'), [cx, y + 0.002, cz], 0, 1, { group: 'tBase' });
    O.tFloor = add(scene, boxB(L - 0.02, 0.003, D - 0.02), mat('#cfe3ef'), [cx, y + 0.022, cz], 0, 1, { group: 'tFloor', cast: false });
    // Scheiben: nur Kanten (Alu) + Glanzstreifen (Nils 07.12.: Glas darf die Farben nicht filtern)
    const edge = mat('#2f333b');
    O.tEdges = [[T.x0, T.z0], [T.x1, T.z0], [T.x0, T.z1], [T.x1, T.z1]].map(([x, z]) => add(scene, boxB(0.018, T.h, 0.018), edge, [x + (x === T.x0 ? 0.009 : -0.009), y + 0.022, z + (z === T.z0 ? 0.009 : -0.009)], 0, 1, { group: 'tEdge' }));
    O.tTopRim = [add(scene, boxB(L, 0.018, 0.018), edge, [cx, y + 0.022 + T.h - 0.018, T.z0 + 0.009], 0, 1, { group: 'tEdgeT' }), add(scene, boxB(L, 0.018, 0.018), edge, [cx, y + 0.022 + T.h - 0.018, T.z1 - 0.009], 0, 1, { group: 'tEdgeT' })];
    const shineM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false });
    O.tShine = [];
    for (const [px, pz, ry, w] of [[cx, T.z1, 0, L], [cx, T.z0, 0, L], [T.x0, cz, PI / 2, D], [T.x1, cz, PI / 2, D]]) {
      const g = group(scene, [px, y + 0.022, pz], [0, ry, 0]); O.tShine.push(g);
      for (const [o, ww] of [[-0.3, 0.05], [-0.22, 0.02], [0.25, 0.04]]) if (Math.abs(o) * 2 < w) add(g, new THREE.PlaneGeometry(ww, T.h * 0.8).translate(0, T.h * 0.45, 0), shineM, [o * w, 0, 0], [0, 0, 0.35], 1, { group: 'shine', cast: false, noPass: true }); }
    // Deckel mit Lüftungsgitter (Rahmen + Gitter-Textur mit Löchern)
    O.tLid = group(scene, [cx, y + 0.022 + T.h, cz]);
    add(O.tLid, boxB(L + 0.01, 0.02, 0.06), edge, [0, 0, -D / 2 + 0.03], 0, 1, { group: 'tLid' }); add(O.tLid, boxB(L + 0.01, 0.02, 0.06), edge, [0, 0, D / 2 - 0.03], 0, 1, { group: 'tLid' });
    for (const s of [-1, 1]) add(O.tLid, boxB(0.06, 0.02, D - 0.12), edge, [s * (L / 2 - 0.03), 0, 0], 0, 1, { group: 'tLid' });
    const meshTex = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#5e6670'; g.lineWidth = 14; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 4); g.lineTo(w, i * h / 4); g.stroke(); } });
    meshTex.wrapS = meshTex.wrapT = THREE.RepeatWrapping; meshTex.repeat.set(10, 4);
    add(O.tLid, new THREE.PlaneGeometry(L - 0.12, D - 0.12).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: '#ffffff', map: meshTex, alphaTest: 0.5, side: THREE.DoubleSide }), [0, 0.012, 0], 0, 1, { group: 'tLidG', cast: false });
    // Waldboden: Erde, Laub, Moos
    const soilT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#5b3f2c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 200; i++) { g.fillStyle = ['#4a3222', '#6f4e36', '#3f2a1c'][i % 3]; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, [3, 2]);
    O.tSoil = add(scene, boxB(L - 0.025, 1, D - 0.025), mat('#ffffff', { map: soilT }), [cx, y + 0.025, cz], 0, [1, 0.001, 1], { group: 'tSoil', cast: false });
    const leafCols = ['#c9853f', '#a8652e', '#d9a24a', '#8f5a2c'], leafG = new THREE.CircleGeometry(1, 10); leafG.rotateX(-PI / 2);
    O.leaves = [];
    for (let i = 0; i < 26; i++) { const x = T.x0 + 0.05 + R() * (L - 0.1), z = T.z0 + 0.05 + R() * (D - 0.1);
      const m = add(scene, leafG, mat(leafCols[i % 4]), [x, y + 0.025 + 0.07 + 0.004 + (i % 5) * 0.0015, z], [0, R() * PI, 0], [0.035, 1, 0.02], { group: 'leaf' + (i % 4), cast: false }); m.userData.s = [0.035 + R() * 0.012, 0.02]; O.leaves.push(m); }
    O.moss = [];
    const MP = [[0.12, -3.58], [0.26, -3.56], [0.68, -3.55], [0.93, -3.9], [0.95, -3.76], [0.38, -3.94], [0.14, -3.94], [0.95, -3.58], [0.6, -3.94]];
    for (let i = 0; i < 9; i++) { const [x, z] = MP[i];
      const m = add(scene, new THREE.SphereGeometry(1, 14, 8, 0, PI * 2, 0, PI / 2), mat(['#5f9f55', '#6aa85e', '#4f8f4a'][i % 3]), [x, y + 0.025 + 0.07, z], 0, [0.06, 0.025, 0.05], { group: 'moss' + (i % 3) }); m.userData.s = [0.05 + R() * 0.03, 0.022, 0.04 + R() * 0.02]; O.moss.push(m); }
    // Verstecke: Rinde (Halbröhre), flacher Stein, Wurzelhöhle
    const gy = y + 0.025 + 0.07;
    O.bark = group(scene, [T.x0 + 0.2, gy, cz - 0.06]);
    { const bg = new THREE.CylinderGeometry(0.075, 0.075, 0.24, 20, 1, true, 0, PI); bg.rotateZ(PI / 2); add(O.bark, bg, mat('#6f4a2a', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'bark' }); }
    O.stone = add(scene, new THREE.SphereGeometry(1, 16, 10), mat('#9a9590'), [0.75, gy + 0.012, -3.915], 0, [0.09, 0.025, 0.07], { group: 'stoneF' });
    O.roots = [];
    for (let i = 0; i < 5; i++) { const g = group(scene, [T.x1 - 0.17 + (i - 2) * 0.03, gy, cz + 0.08], [0, (i - 2) * 0.25, 0]); const tg = new THREE.TorusGeometry(0.09 + i * 0.006, 0.011, 6, 18, PI); add(g, tg, mat('#7a5a3c'), [0, 0, 0], [0, PI / 2, 0], 1, { group: 'roots' }); O.roots.push(g); }
    // Wasser: tiefe Schüssel (falsch), flache Schale + Wasser + Ausstieg-Stein
    O.deep = group(scene, [cx + 0.05, gy, cz - 0.02]);
    { const dg = new THREE.CylinderGeometry(0.09, 0.07, 0.11, 24, 1, true); dg.translate(0, 0.055, 0); add(O.deep, dg, mat('#e9e9ef', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'deep' });
      add(O.deep, new THREE.CylinderGeometry(0.085, 0.085, 0.005, 24), mat('#7fc4ea'), [0, 0.095, 0], 0, 1, { group: 'deepW', cast: false }); }
    O.dish = group(scene, [cx + 0.05, gy, cz - 0.02]);
    { const sg = new THREE.CylinderGeometry(0.12, 0.11, 0.025, 28, 1, true); sg.translate(0, 0.0125, 0); add(O.dish, sg, mat('#8a8f98', { side: THREE.DoubleSide }), [0, 0.001, 0], 0, 1, { group: 'dish' });
      add(O.dish, new THREE.CylinderGeometry(0.11, 0.11, 0.004, 28), mat('#8a8f98'), [0, 0.003, 0], 0, 1, { group: 'dish' });
      O.dishW = add(O.dish, new THREE.CylinderGeometry(0.108, 0.108, 1, 28), mat('#7fc4ea'), [0, 0.006, 0], 0, [1, 0.001, 1], { group: 'dishW', cast: false }); }
    O.exitStone = add(scene, new THREE.SphereGeometry(1, 14, 10), mat('#a8a39c'), [cx + 0.16, gy + 0.008, cz - 0.04], 0, [0.04, 0.028, 0.035], { group: 'exitStone' });
    // Futterkiste: Boden, 4 Wände, Erde, Laub, Würmer, Asseln
    const K = KISTE, kw = K.x1 - K.x0, kd = K.z1 - K.z0, kcx = (K.x0 + K.x1) / 2, kcz = (K.z0 + K.z1) / 2, ky = TABLE.h, wood = mat('#c99a63');
    O.kBase = add(scene, boxB(kw, 0.015, kd), wood, [kcx, ky + 0.002, kcz], 0, 1, { group: 'kiste' });
    O.kWalls = [add(scene, boxB(kw, K.h, 0.015), wood, [kcx, ky + 0.017, K.z0 + 0.0075], 0, 1, { group: 'kiste' }), add(scene, boxB(kw, K.h, 0.015), wood, [kcx, ky + 0.017, K.z1 - 0.0075], 0, 1, { group: 'kiste' }),
      add(scene, boxB(0.015, K.h, kd - 0.03), wood, [K.x0 + 0.0075, ky + 0.017, kcz], 0, 1, { group: 'kiste' }), add(scene, boxB(0.015, K.h, kd - 0.03), wood, [K.x1 - 0.0075, ky + 0.017, kcz], 0, 1, { group: 'kiste' })];
    O.kSoil = add(scene, boxB(kw - 0.032, 1, kd - 0.032), mat('#ffffff', { map: soilT }), [kcx, ky + 0.018, kcz], 0, [1, 0.001, 1], { group: 'kSoil', cast: false });
    O.kLeaves = []; for (let i = 0; i < 7; i++) O.kLeaves.push(add(scene, leafG, mat(leafCols[i % 4]), [K.x0 + 0.06 + R() * (kw - 0.12), ky + 0.018 + 0.16 + 0.003 + i * 0.001, K.z0 + 0.06 + R() * (kd - 0.12)], [0, R() * PI, 0], [0.03, 1, 0.018], { group: 'kLeaf' + (i % 4), cast: false }));
    O.worms = []; for (let i = 0; i < 4; i++) { const g = group(scene, [K.x0 + 0.1 + i * 0.1, ky + 0.018 + 0.16, K.z0 + 0.12 + (i % 2) * 0.12]); g.userData.base = g.position.clone();
      for (let k = 0; k < 6; k++) add(g, new THREE.SphereGeometry(0.008, 8, 6), mat('#d98a8a'), [k * 0.011 - 0.03, 0.006, 0], 0, 1, { group: 'worm' + i }); O.worms.push(g); }
    O.asseln = []; for (let i = 0; i < 4; i++) { const m = add(scene, new THREE.SphereGeometry(1, 12, 8), mat('#6f7680'), [K.x0 + 0.12 + i * 0.09, ky + 0.018 + 0.162, K.z0 + 0.25 - (i % 2) * 0.13], 0, [0.012, 0.006, 0.018], { group: 'assel' + i }); m.userData.base = m.position.clone(); O.asseln.push(m); }
    // Futter-Wurm im Terrarium (bewegt sich)
    O.fWorm = group(scene, [0.3, gy + 0.004, -3.62]);
    for (let k = 0; k < 8; k++) add(O.fWorm, new THREE.SphereGeometry(0.008, 8, 6), mat('#d98a8a'), [k * 0.011 - 0.04, 0.007, 0], 0, 1, { group: 'fWorm' });
    // Winter-Box (mit Luftlöchern-Optik, Moos)
    O.wbox = group(scene, [2.1, TABLE.h, -3.75]);
    const wbM = mat('#e9eef2');
    O.wbBase = add(O.wbox, boxB(0.3, 0.01, 0.2), wbM, [0, 0.002, 0], 0, 1, { group: 'wbox' });
    O.wbWalls = [add(O.wbox, boxB(0.3, 0.07, 0.01), wbM, [0, 0.012, -0.095], 0, 1, { group: 'wbox' }), add(O.wbox, boxB(0.3, 0.07, 0.01), wbM, [0, 0.012, 0.095], 0, 1, { group: 'wbox' }),
      add(O.wbox, boxB(0.01, 0.07, 0.18), wbM, [-0.145, 0.012, 0], 0, 1, { group: 'wbox' }), add(O.wbox, boxB(0.01, 0.07, 0.18), wbM, [0.145, 0.012, 0], 0, 1, { group: 'wbox' })];
    O.wbMoss = []; for (let i = 0; i < 5; i++) O.wbMoss.push(add(O.wbox, new THREE.SphereGeometry(1, 12, 8, 0, PI * 2, 0, PI / 2), mat('#5f9f55'), [-0.1 + i * 0.05, 0.012, (i % 2 ? 0.04 : -0.04)], 0, [0.05, 0.02, 0.05], { group: 'wbMoss' }));
    O.wbLid = add(O.wbox, boxB(0.31, 0.012, 0.21), mat('#cfe3ef'), [0, 0.134, 0], 0, 1, { group: 'wbLid' }); }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  mergeStatics(statics);
  O.sal = makeSal(); scene.add(O.sal);
  scene.background = new THREE.Color(SKY);
  return O;
}

// ---------------- Feuersalamander (+z = vorne, Länge ~0,18 m) ----------------
const NSEG = 11;
export function makeSal() {
  const Gp = { group: 'sal' }, black = mat('#24232b'), yellow = mat('#f5c518'), eyeM = mat('#141418'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const root = new THREE.Group();
  const segs = []; let parent = root;
  // Kette aus Segmenten: 0 = Kopf … 10 = Schwanzspitze; jedes Segment hängt am vorigen (Gelenk), Abstand nach hinten
  const LEN = [0, 0.02, 0.019, 0.019, 0.018, 0.017, 0.016, 0.015, 0.014, 0.013, 0.012];
  const RAD = [0.017, 0.0145, 0.015, 0.015, 0.014, 0.012, 0.0105, 0.0085, 0.0068, 0.005, 0.0032];
  const spots = { 0: [[0, 0.01, 0.0]], 1: [[0.009, 0.01, 0], [-0.009, 0.01, 0.004]], 2: [[0, 0.013, 0]], 3: [[0.01, 0.01, 0.003], [-0.008, 0.011, -0.004]], 4: [[0, 0.012, 0]], 5: [[0.008, 0.009, 0]], 6: [[-0.006, 0.008, 0]], 7: [[0.005, 0.007, 0]], 8: [[-0.004, 0.005, 0]] };
  for (let i = 0; i < NSEG; i++) { const s = new THREE.Group(); s.position.set(0, i ? 0 : 0.016, -LEN[i]); parent.add(s);
    add(s, new THREE.SphereGeometry(1, 16, 12), black, [0, 0, 0], 0, i ? [RAD[i], RAD[i] * 0.72, LEN[Math.min(i + 1, NSEG - 1)] * 0.85 + 0.004] : [0.019, 0.0115, 0.025], Gp);
    (spots[i] || []).forEach(([x, y, z]) => add(s, new THREE.SphereGeometry(1, 10, 8), yellow, [x, y * (i ? 1 : 0.9), z], 0, [0.0075, 0.0035, 0.009], Gp));
    segs.push(s); parent = s; }
  const head = segs[0];
  // Ohrdrüsen (gelb) + Augen
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(1, 10, 8), yellow, [sx * 0.012, 0.008, -0.012], 0, [0.007, 0.005, 0.01], Gp);
  const eyes = [-1, 1].map(sx => { const e = new THREE.Group(); e.position.set(sx * 0.013, 0.008, 0.008); head.add(e);
    add(e, new THREE.SphereGeometry(0.0062, 12, 10), eyeM, [0, 0, 0], 0, 1, Gp); add(e, new THREE.SphereGeometry(0.0018, 8, 6), white, [sx * 0.001, 0.003, 0.004], 0, 1, { ...Gp, cast: false }); return e; });
  const jaw = group(head, [0, -0.006, 0.006]); add(jaw, new THREE.SphereGeometry(1, 12, 8), black, [0, -0.002, 0.006], 0, [0.016, 0.004, 0.016], Gp);
  // Beine an Segment 1 (vorne) und 4 (hinten)
  const legs = [];
  for (const [si, sz] of [[1, 1], [4, -1]]) for (const sx of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(sx * 0.014, -0.004, 0); segs[si].add(lg);
    const ug = new THREE.CylinderGeometry(0.0045, 0.004, 0.022, 8); ug.rotateZ(PI / 2); ug.translate(sx * 0.011, 0, 0); add(lg, ug, black, [0, 0, 0], 0, 1, Gp);
    const low = group(lg, [sx * 0.021, 0, 0]); const lg2 = new THREE.CylinderGeometry(0.004, 0.0035, 0.016, 8); lg2.translate(0, -0.008, 0); add(low, lg2, black, [0, 0, 0], 0, 1, Gp);
    add(low, new THREE.SphereGeometry(1, 8, 6), black, [sx * 0.002, -0.016, 0.003], 0, [0.006, 0.002, 0.007], Gp);
    if (sz > 0) add(lg, new THREE.SphereGeometry(1, 8, 6), yellow, [sx * 0.012, 0.003, 0], 0, [0.005, 0.003, 0.005], Gp);
    lg.userData = { sx, sz, low }; legs.push(lg); }
  root.userData = { segs, head, eyes, jaw, legs };
  return root;
}
// p: { x, y, z, rot, tf, walk, curl, look, snap, show, sleep, dry, swim, ph }
export function poseSal(S, p) {
  const u = S.userData, tf = p.tf || 0, ph = p.ph || 0;
  S.visible = p.show !== 0;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0);
  const walk = p.walk || 0, curl = p.curl || 0, sleep = p.sleep || 0, snap = p.snap || 0;
  const gait = tf * 7 + ph;
  u.segs.forEach((s, i) => { if (!i) return; const k = i / NSEG;
    s.rotation.y = walk * Math.sin(gait - i * 0.55) * 0.22 * (0.5 + k) + curl * 0.32 * (0.4 + k) + Math.sin(tf * 1.1 + ph + i * 0.4) * 0.03 * (1 - walk);
    s.rotation.x = (i > 6 ? 0.03 : 0); });
  u.segs[0].position.y = 0.016 + walk * Math.abs(Math.sin(gait)) * 0.002 - sleep * 0.004;
  u.head.rotation.set(-snap * 0.25 + sleep * 0.1, (p.look || 0) + walk * Math.sin(gait + 0.5) * 0.12, 0);
  u.head.position.z = snap * 0.02;
  u.jaw.rotation.x = snap * 0.5;
  u.legs.forEach(lg => { const { sx, sz, low } = lg.userData, phase = (sx * sz > 0 ? 0 : PI);
    lg.rotation.set(0, walk * Math.sin(gait + phase) * 0.6 * sx, -sx * 0.15 + walk * Math.max(0, Math.sin(gait + phase + 1.2)) * 0.4 * sx);
    low.rotation.set(0, 0, sx * 0.25); });
  const blink = sleep > 0.5 || (Math.sin(tf * 0.9 + ph * 3) > 0.99);
  u.eyes.forEach(e => e.scale.set(1, blink ? 0.15 : 1, 1));
}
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
