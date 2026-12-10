// Tier-Doku #12 – Chinchilla: Reihenhaus (Erdgeschoss aufgeschnitten nur innen: Wohnzimmer Süd mit Terrassentür,
// Flur, Nordzimmer = Chinchilla-Zimmer), Vorgärten + Straße + Häuserzeile gegenüber (Norden), Gärten + nächste Zeile (Süden),
// Querstraßen an den Enden, Horizont-Ring aus Hügeln und Häusern.
// Bauten: Sandbad, Granit-Kühlzone (nach Ausräumen), Kletter-Gehege (Wanne, Pfosten, Gitter, Etagen, Sprungbretter),
// Trenngitter, Nage-Ecke (Äste, Brücke, Holzhaus), Kabelkanal + Abend-Parcours.
// Einheiten = Meter, Gelände y = 0, Hausboden y = FY. Norden = +z (Straße), Süden = -z (Garten, Sonne).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prism(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
function wallGeo(x0, x1, h, t, holes = [], y0 = 0) {
  const s = new THREE.Shape(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, h); s.lineTo(x0, h); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
}
export const FY = 0.3, WH = 2.6, WT = 0.2;
export const HOUSE = { x0: -3, x1: 3, z0: -5, z1: 5 };
export const P1Z = 0.2;                                   // Trennwand Wohnzimmer | Nordseite (z 0.2..0.32)
export const P2X = -0.6;                                  // Trennwand Flur | Nordzimmer (x -0.6..-0.48)
export const D1 = { x0: -2.4, x1: -1.5, h: 2.1 };         // Durchgang Flur -> Wohnzimmer
export const D2 = { z0: 0.6, z1: 1.5, h: 2.1 };           // Tür Flur -> Nordzimmer
export const FDOOR = { x0: -2.6, x1: -1.7, h: 2.2 };      // Haustür (Nordwand)
export const TDOOR = { x0: -2.4, x1: -0.5, h: 2.2 };      // Terrassentür (Südwand)
export const WS = [0.6, 2.6], WN = [0.6, 2.2];            // Fenster Süd (Wohnzimmer), Nord (Nordzimmer)
export const BOX = { x: -0.4, z: -2.3 };                  // Umzugskarton (Einzug)
export const BOWLW = { x: -1.05, z: -2.0 };               // Wasserschüssel
export const SAND = { x: -0.15, z: -1.55, r: 0.2 };       // Sandbad (Wohnzimmer)
export const SOFA = { x0: 2.15, x1: 3.0, z0: -2.7, z1: -0.7, seat: 0.42, back: 0.86 };
export const GRAN = { x0: 1.65, x1: 2.95, z0: 0.65, z1: 3.45 };  // Granitfläche (2 x 4 Platten)
export const G = { x0: 1.75, x1: 2.9, z0: 0.8, z1: 3.2, h: 2.25 }; // Gehege
export const FYG = FY + 0.035;                            // Oberkante Granit
export const DIVZ = 2.2;
export const ETAGEN = [{ z0: 0.85, z1: 1.55, y: 0.5 }, { z0: 1.25, z1: 1.95, y: 1.1 }, { z0: 2.45, z1: 3.15, y: 1.1 }, { z0: 0.85, z1: 1.5, y: 1.65 }];
export const EX = { x0: 2.3, x1: 2.88 };
export const SPRUNG = [{ x0: 1.85, x1: 2.12, z0: 0.8, z1: 1.06, y: 0.95 }, { x0: 1.85, x1: 2.12, z0: 2.94, z1: 3.2, y: 0.55 }, { x0: 1.85, x1: 2.12, z0: 2.94, z1: 3.2, y: 1.6 }];
export const HUT = { x0: 2.05, x1: 2.65, z0: 1.5, z1: 2.1, h: 0.3 };
export const SAND2 = { x: 2.4, z: 2.75 };
export const CAGE = { x: 1.0, z: 2.2 };                   // normaler Käfig (zu klein)
export const LAMP = { x: 2.75, z: 4.7 };
export const PARC = { ramp: { x: 0.55, z0: 0.9, z1: 1.4 }, box1: { x: 0.55, z: 1.62 }, tube: { x: 0.55, z0: 1.95, z1: 2.65 }, box2: { x: 0.55, z: 2.95 } };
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
  const R = rng(12);
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const lampM = mat('#3f4450');

  // ================= Boden =================
  const lawnTex = canvasTex(512, 512, (g, w, h) => { const n = 10; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#93c874' : '#9fd07e'; g.fillRect(0, i * h / n, w, h / n + 1); } for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(70,120,50,0.16)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); } }, [60, 60]);
  add(scene, new THREE.PlaneGeometry(520, 520), mat('#ffffff', { map: lawnTex }), [0, -0.003, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'ground' });
  const pave = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9d3c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c4bdb0'; g.lineWidth = 4; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } });
  const paveM = (rx, ry) => { const t = pave.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return mat('#ffffff', { map: t }); };
  const roadTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10); }, [40, 1]);
  const roadM = mat('#ffffff', { map: roadTex });
  const roadTexV = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let y = 10; y < h; y += 128) g.fillRect(w / 2 - 5, y, 10, 64); }, [1, 30]);
  const roadV = mat('#ffffff', { map: roadTexV });
  // Straße Nord (z 10.5..16.5), Gehwege, Querstraßen x ±37, Straße hinter der Südzeile z -50
  add(scene, new THREE.PlaneGeometry(260, 6), roadM, [0, 0.01, 13.5], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'road' });
  add(scene, new THREE.PlaneGeometry(260, 6), roadM, [0, 0.01, -51], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'road' });
  for (const x of [-37, 37]) add(scene, new THREE.PlaneGeometry(6, 200), roadV, [x, 0.011, -10], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'roadV' });
  const walk = mat('#cfc8bc'), curb = mat('#b5afa5');
  for (const z of [9.5, 17.5]) addS(statics, boxB(260, 0.1, 2), walk, [0, 0, z], 0, 1, 'walk', NC);
  for (const x of [-33.5, 33.5]) addS(statics, boxB(1.6, 0.1, 140), walk, [x + (x > 0 ? 0.6 : -0.6), 0, -12], 0, 1, 'walkV', NC);
  const crowns = ['#6fae62', '#79b866', '#6aa85e', '#83c06e'];
  const tree = (x, z, r, k, trunkH = 3.0) => { addS(statics, new THREE.CylinderGeometry(0.15, 0.21, trunkH, 10), mat('#7a5a3c'), [x, trunkH / 2, z], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(r, 20, 14), mat(crowns[k % 4]), [x, trunkH + r * 0.55, z], 0, [1, 0.9, 1], 'crown' + (k % 4)); };
  const lamp = (x, z, s) => { addS(statics, new THREE.CylinderGeometry(0.07, 0.09, 4.4, 10), lampM, [x, 2.2, z], 0, 1, 'lamp'); addS(statics, box(0.7, 0.14, 0.3), lampM, [x, 4.4, z + s * 0.3], 0, 1, 'lamp'); O.lampG = O.lampG || []; O.lampG.push(addS(statics, box(0.4, 0.06, 0.2), mat('#fff1c0'), [x, 4.3, z + s * 0.4], 0, 1, 'lampG', NC)); };
  for (let x = -54; x <= 54; x += 12) { lamp(x, 9.0, 1); lamp(x + 6, 18.0, -1); if (Math.abs(x) > 2) tree(x + 3, 9.3, 1.2, Math.abs(x) % 4, 2.8); tree(x + 9, 17.7, 1.2, Math.abs(x + 1) % 4, 2.8); }
  const carCols = ['#4f8fd6', '#e0574b', '#f2c14e', '#7fbf7f', '#e9e9ef', '#9b7fd0'];
  const car = (x, z, i, ry = 0) => { const pc = group(statics, [x, 0, z], [0, ry, 0]);
    addS(pc, boxB(4, 0.75, 1.8), mat(carCols[i % 6]), [0, 0.3, 0], 0, 1, 'car' + (i % 6)); addS(pc, boxB(2.2, 0.6, 1.65), mat('#9cc4e0'), [-0.2, 1.05, 0], 0, 1, 'carW');
    for (const [wx, wz] of [[-1.3, 0.85], [1.3, 0.85], [-1.3, -0.85], [1.3, -0.85]]) addS(pc, new THREE.CylinderGeometry(0.34, 0.34, 0.25, 16), mat('#2f2f37'), [wx, 0.34, wz], [Math.PI / 2, 0, 0], 1, 'carT'); };
  [[-16, 11.6], [-7.5, 11.6], [9, 11.6], [21, 11.6], [14, 15.4], [-12, 15.4], [-25, 15.4], [28, 15.4]].forEach(([x, z], i) => car(x, z, i));

  // ================= Reihenhäuser =================
  // Zeile Nord-Mitte (unsere): x -33..33, z -5..5; Häuser 6 m breit, Traufe 5.8, First 8.6 (First entlang x)
  const rowHouse = (cx0, z0, z1, i, face, key, skip = false, trim = 0) => {   // face: +1 = Front nach +z; trim: Seite zu unserem Haus kürzen (+1 rechts, -1 links)
    const w = 6 - Math.abs(trim) * 0.2, cx = cx0 + trim * -0.1, d = z1 - z0, c = WALLC[i % 8], h = 5.8, cz = (z0 + z1) / 2;
    if (!skip) {
      const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c) }); fm.map.repeat.set(1, 2); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping;
      addS(statics, boxB(w, h, d), [mat(c), mat(c), mat(c), mat(c), fm, fm], [cx, 0, cz], 0, 1, key + (i % 8), NC);
      // Haustür + Vordach auf der Frontseite
      const fz = face > 0 ? z1 + 0.03 : z0 - 0.03;
      addS(statics, box(0.95, 2.1, 0.06), mat(['#6f4a2a', '#3f78bd', '#4f8f5a', '#b5502a'][i % 4]), [cx - 1.6, 1.05, fz], 0, 1, key + 'door' + (i % 4), NC);
      addS(statics, box(1.4, 0.08, 0.7), mat('#ffffff'), [cx - 1.6, 2.4, fz + face * 0.33], 0, 1, key + 'vd', NC);
    }
    // Dach (Satteldach, First entlang x) – auch über unserem Haus
    const rg = prism(d + 0.6, 2.8, skip ? 6.38 : w); rg.rotateY(Math.PI / 2);   // Dächer stoßen exakt aneinander (keine überlappenden Dachflächen)
    addS(statics, rg, mat(ROOFC[i % 6]), [cx, h, cz], 0, 1, key + 'r' + (i % 6), NC);
    addS(statics, boxB(0.6, 1.4, 0.6), mat('#b5502a'), [cx + 1.8, h + 1.2, cz + 1.2], 0, 1, key + 'chim', NC);
    BLOCKS.push([cx - w / 2, cx + w / 2, 0, h + 2.8, z0, z1]);
  };
  let bi = 0;
  for (let k = -5; k <= 5; k++) rowHouse(k * 6, -5.2, 5.2, bi++, 1, 'n', k === 0, k === 1 ? -1 : k === -1 ? 1 : 0);   // bündig mit unserer Hausfront (kein 20-cm-Versatz = kein Kanten-Flackern)
  // Zeile gegenüber (Front nach -z) z 22..31
  for (let k = -5; k <= 5; k++) rowHouse(k * 6 + 3, 22, 31, bi++ + 3, -1, 's');
  // Zeile Süd (hinter den Gärten, Rückseite zu uns) z -43..-34
  for (let k = -5; k <= 5; k++) rowHouse(k * 6 + 2, -43, -34, bi++ + 5, -1, 'b');
  // Blöcke jenseits der Querstraßen und hinter der Zeile gegenüber
  const block = (x0, x1, z0, z1, h, i, key) => { const w = x1 - x0, d = z1 - z0, c = WALLC[i % 8];
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c, '#ffffff', '#8fc0de', 3, 4) }); fm.map.repeat.set(Math.max(1, Math.round(w / 6)), Math.max(1, Math.round(h / 12))); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping;
    const fs = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c, '#ffffff', '#8fc0de', 3, 4) }); fs.map.repeat.set(Math.max(1, Math.round(d / 6)), Math.max(1, Math.round(h / 12))); fs.map.wrapS = fs.map.wrapT = THREE.RepeatWrapping;
    addS(statics, boxB(w, h, d), [fs, fs, mat(c), mat(c), fm, fm], [(x0 + x1) / 2, 0, (z0 + z1) / 2], 0, 1, key + i, NC);
    addS(statics, box(w + 0.3, 0.3, d + 0.3), mat(ROOFC[i % 6]), [(x0 + x1) / 2, h + 0.15, (z0 + z1) / 2], 0, 1, key + 'r' + (i % 6), NC);
    BLOCKS.push([x0, x1, 0, h + 0.3, z0, z1]); };
  for (const [z0, z1] of [[-60, -42], [-36, -14], [-8, 8], [20, 36]]) { block(40, 52, z0, z1, 10 + (bi % 3) * 2, bi++, 'e'); block(-52, -40, z0, z1, 10 + (bi % 3) * 2, bi++, 'w'); }
  for (let x = -36; x < 36; x += 12) block(x, x + 12, 40, 52, 12 + (bi % 3), bi++, 'n2');
  for (let x = -36; x < 36; x += 12) block(x, x + 12, -72, -58, 12 + (bi % 2) * 2, bi++, 's2');
  // Horizont-Ring: Hügel + Häuserblöcke
  for (let a = 0; a < 44; a++) { const ang = a / 44 * Math.PI * 2, r = 130 + (a % 3) * 12, x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    if (a % 2) addS(statics, new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(['#8cc07a', '#7fb46e', '#97c884'][a % 3]), [x, 0, z], 0, [34, 16 + (a % 4) * 5, 22], 'hill' + (a % 3), NC);
    else { const g = group(statics, [x, 0, z], [0, -ang, 0]); const h = 14 + (a % 5) * 3, c = WALLC[a % 8];
      const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(c, '#ffffff', '#8fc0de', 3, 4) }); fm.map.repeat.set(3, 2); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping;
      addS(g, boxB(14, h, 26), [fm, fm, mat(c), mat(c), fm, fm], [0, 0, 0], 0, 1, 'hz' + a, NC); } }

  // ================= Vorgärten (Nord) =================
  for (let k = -5; k <= 5; k++) { const cx = k * 6;
    add(scene, new THREE.PlaneGeometry(5.9, 3.4), mat(k % 2 ? '#a3d483' : '#9fd07e'), [cx, 0.012, 6.75], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'vg' + (k % 2 ? 1 : 0) });
    add(scene, new THREE.PlaneGeometry(1.1, 3.5), paveM(1, 3), [cx - 2.15, 0.02, 6.75], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'vgPath' });
    addS(statics, boxB(4.6, 0.75, 0.45), mat('#5f9f55'), [cx + 0.7, 0, 8.25], 0, 1, 'hedge');
    addS(statics, boxB(0.12, 0.72, 2.6), mat('#5f9f55'), [cx + 2.92, 0, 6.65], 0, 1, 'hedgeS');
    for (let b = 0; b < 2; b++) { addS(statics, boxB(0.6, 1.05, 0.65), mat(['#4f8f5a', '#3f78bd', '#5f6670'][(k + b + 6) % 3]), [cx - 0.9 + b * 0.7, 0, 5.7], 0, 1, 'bin' + ((k + b + 6) % 3)); addS(statics, box(0.64, 0.06, 0.7), mat('#2f2f37'), [cx - 0.9 + b * 0.7, 1.08, 5.7], 0, 1, 'binL'); }
    if (k !== 0) for (let i = 0; i < 4; i++) addS(statics, new THREE.SphereGeometry(0.18, 10, 8), mat(['#e98aa5', '#f2c14e', '#ffffff', '#b07fd0'][(i + k + 8) % 4]), [cx + 0.2 + i * 0.5, 0.18, 7.3], 0, 1, 'vgFl');
    addS(statics, box(0.4, 0.3, 0.15), mat('#f2c14e'), [cx - 2.75, 1.3, 5.28], 0, 1, 'mailbox', NC); }
  // gegenüber: Vorgärten
  for (let k = -5; k <= 5; k++) { const cx = k * 6 + 3; add(scene, new THREE.PlaneGeometry(5.9, 3.4), mat('#9fd07e'), [cx, 0.012, 20.25], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'vg2' });
    addS(statics, boxB(4.6, 0.75, 0.45), mat('#5f9f55'), [cx + 0.7, 0, 18.75], 0, 1, 'hedge'); add(scene, new THREE.PlaneGeometry(1.1, 3.5), paveM(1, 3), [cx - 1.6, 0.02, 20.25], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'vgPath' }); }

  // ================= Gärten (Süd) =================
  const fenceM = mat('#c99a63');
  for (let k = -5; k <= 5; k++) { const cx = k * 6;
    add(scene, new THREE.PlaneGeometry(6, 2.6), paveM(4, 2), [cx, 0.015, -6.3], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'terr' });
    // Zaun zum Nachbarn (x = cx + 3), Lattenzaun
    for (let z = -7.6; z > -20; z -= 0.25) addS(statics, boxB(0.05, 1.2, 0.1), fenceM, [cx + 3, 0, z], 0, 1, 'fence');
    for (const y of [0.35, 0.95]) addS(statics, box(0.03, 0.07, 12.4), fenceM, [cx + 3 + 0.04, y, -13.8], 0, 1, 'fenceR');
    for (let x = cx - 2.9; x < cx + 3; x += 0.25) addS(statics, boxB(0.1, 1.2, 0.05), fenceM, [x, 0, -20], 0, 1, 'fenceB');
    const v = (k + 10) % 4;
    if (v === 0) { addS(statics, new THREE.CylinderGeometry(1.2, 1.2, 0.08, 28), mat('#2f2f37'), [cx, 0.62, -13], 0, 1, 'tramp'); addS(statics, new THREE.TorusGeometry(1.2, 0.06, 8, 28), mat('#3f78bd'), [cx, 0.66, -13], [Math.PI / 2, 0, 0], 1, 'trampR'); for (let i = 0; i < 4; i++) addS(statics, boxB(0.05, 0.62, 0.05), lampM, [cx + Math.cos(i * 1.57 + 0.4) * 1.1, 0, -13 + Math.sin(i * 1.57 + 0.4) * 1.1], 0, 1, 'trampL'); }
    if (v === 1) { for (let b = 0; b < 3; b++) { addS(statics, boxB(1.6, 0.22, 0.8), mat('#8a6a4a'), [cx - 1, 0, -10 - b * 1.3], 0, 1, 'veg'); for (let i = 0; i < 5; i++) addS(statics, new THREE.SphereGeometry(0.14, 8, 6), mat('#5fa35a'), [cx - 1.6 + i * 0.3, 0.3, -10 - b * 1.3], 0, 1, 'vegP'); } }
    if (v === 2) { addS(statics, boxB(1.4, 0.25, 1.4), mat('#c99a63'), [cx + 0.8, 0, -11.5], 0, 1, 'sbox'); addS(statics, boxB(1.25, 0.19, 1.25), mat('#efd9a0'), [cx + 0.8, 0.005, -11.5], 0, 1, 'sboxS'); addS(statics, new THREE.SphereGeometry(0.15, 12, 10), mat('#e0574b'), [cx, 0.15, -13], 0, 1, 'ball'); }
    if (v === 3 && k !== 0) { addS(statics, boxB(1.6, 0.06, 0.6), mat('#ffffff'), [cx, 0.72, -9.5], 0, 1, 'gtab'); for (const dx of [-0.7, 0.7]) addS(statics, boxB(0.05, 0.72, 0.5), mat('#ffffff'), [cx + dx, 0, -9.5], 0, 1, 'gtab'); }
    // Gartenhaus hinten + Baum
    addS(statics, boxB(2.0, 2.0, 1.6), mat(['#a9b8c6', '#d8e8cf', '#e9c4c8', '#f3e6a8'][v]), [cx + 1.6, 0, -18.6], 0, 1, 'shed' + v); addS(statics, prism(2.3, 0.7, 1.9), mat('#7d8aa6'), [cx + 1.6, 2.0, -18.6], [0, Math.PI / 2, 0], 1, 'shedR');
    tree(cx - 1.8, -17.5, 1.5, k + 10, 3.0);
    // Gärten der Südzeile (z -20..-34)
    for (let z = -20.25; z > -34; z -= 0.25) addS(statics, boxB(0.04, 1.2, 0.1), fenceM, [cx + 2 + 3, 0, z], 0, 1, 'fence');
    if ((k + 10) % 3 === 0) tree(cx + 1, -27, 1.8, k + 11, 3.4); else addS(statics, boxB(2.0, 1.9, 1.6), mat('#a9b8c6'), [cx, 0, -22], 0, 1, 'shed0');
  }
  // Terrasse bei uns: Tisch, Stühle, Sonnenschirm, Liege
  { addS(statics, new THREE.CylinderGeometry(0.45, 0.45, 0.04, 20), mat('#ffffff'), [1.2, 0.72, -6.4], 0, 1, 'ttab'); addS(statics, new THREE.CylinderGeometry(0.04, 0.04, 0.72, 8), lampM, [1.2, 0.36, -6.4], 0, 1, 'ttab');
    for (const dx of [-0.65, 0.65]) addS(statics, boxB(0.42, 0.45, 0.42), mat('#e98aa5'), [1.2 + dx, 0, -6.4], 0, 1, 'tchair');
    addS(statics, new THREE.CylinderGeometry(0.03, 0.03, 2.3, 8), lampM, [1.2, 1.15, -6.4], 0, 1, 'umbr'); addS(statics, new THREE.ConeGeometry(1.3, 0.5, 8, 1, true), mat('#f2c14e', { side: THREE.DoubleSide }), [1.2, 2.35, -6.4], 0, 1, 'umbrC');
    addS(statics, boxB(0.7, 0.3, 1.8), mat('#7fb0e0'), [-1.8, 0, -9.5], 0, 1, 'lounger');
    for (let i = 0; i < 6; i++) addS(statics, new THREE.SphereGeometry(0.16, 10, 8), mat(['#e98aa5', '#f2c14e', '#ffffff'][i % 3]), [-2.4 + i * 0.6, 0.2, -19.2], 0, 1, 'gFl'); }

  // ================= Unser Haus: Hülle =================
  const { x0, x1, z0, z1 } = HOUSE, top = FY + WH;
  const facC = '#f4e6d2', facM = mat(facC);
  addS(statics, boxB(6.4, FY - 0.012, 10.4), mat('#d9c8b0'), [0, 0, 0], 0, 1, 'sockel', NC);
  { const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: winTex(facC) }); fm.map.repeat.set(1, 1); fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping;
    addS(statics, boxB(6.4, 5.8 - top - 0.1, 10.4), [facM, facM, facM, facM, fm, fm], [0, top + 0.1, 0], 0, 1, 'facTop', NC);
    BLOCKS.push([x0, x1, top, 8.6, z0, z1]); }
  // Haustür außen: Stufe, Vordach, Klingel
  addS(statics, boxB(1.4, FY - 0.02, 0.6), mat('#cfc8bc'), [(FDOOR.x0 + FDOOR.x1) / 2, 0, z1 + WT + 0.3], 0, 1, 'step', NC);
  addS(statics, box(1.5, 0.08, 0.8), mat('#ffffff'), [(FDOOR.x0 + FDOOR.x1) / 2, FY + 2.5, z1 + WT + 0.4], 0, 1, 'vd', NC);

  // ================= Innen: Böden, Wände, Decke =================
  const plankTex = canvasTex(1024, 1024, (g, w, h) => {
    const rows = 16; for (let r = 0; r < rows; r++) { const off = (r % 3) * 120; g.fillStyle = r % 2 ? '#e2bf8f' : '#dcb684'; g.fillRect(0, r * h / rows, w, h / rows);
      g.fillStyle = 'rgba(120,80,40,0.25)'; g.fillRect(0, r * h / rows, w, 3); for (let x = off; x < w + 400; x += 380) g.fillRect(x % w, r * h / rows, 3, h / rows); } }, [2.6, 4.3]);
  add(scene, new THREE.PlaneGeometry(6, 10), mat('#ffffff', { map: plankTex }), [0, FY + 0.001, 0], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
  const wallM = mat('#f1ece4'), wallN = mat('#e3eef5'), wallFl = mat('#f3ead8');
  const W = (geo, m, pos, rot, key) => add(statics, geo, m, pos, rot, 1, { cast: true, group: key });
  // Nordwand (z=5): Haustür (Flur) + Fenster Nordzimmer + kleines Flurfenster? (nur Tür)
  W(wallGeo(x0 - 0.2, x1 + 0.2, WH + 0.1, WT, [[FDOOR.x0, 0.0001, FDOOR.x1, FDOOR.h], [WN[0], 0.9, WN[1], 2.3]]), wallN, [0, FY, z1], 0, 'wN');
  // Südwand (z=-5): Terrassentür + Fenster
  W(wallGeo(x0 - 0.2, x1 + 0.2, WH + 0.1, WT, [[TDOOR.x0, 0.0001, TDOOR.x1, TDOOR.h], [WS[0], 0.6, WS[1], 2.2]]), wallM, [0, FY, z0 - WT], 0, 'wS');
  // Seitenwände (Brandwände zu den Nachbarn)
  // Seitenwände nur zwischen Nord- und Südwand (z −5..5): sonst liegen ihre Stirnseiten deckungsgleich in der Fassade → Kanten flackern
  W(wallGeo(-5.0, 5.0, WH + 0.1, WT), wallM, [x0, FY, 0], [0, -Math.PI / 2, 0], 'wW');
  W(wallGeo(-5.0, 5.0, WH + 0.1, WT), wallM, [x1 + WT, FY, 0], [0, -Math.PI / 2, 0], 'wE');
  // Trennwand Wohnzimmer | Nordseite (z 0.2..0.32) mit Durchgang zum Flur
  W(wallGeo(x0, x1, WH + 0.04, 0.12, [[D1.x0, 0.0001, D1.x1, D1.h]]), wallFl, [0, FY, P1Z], 0, 'wP1');
  // Trennwand Flur | Nordzimmer (x -0.6..-0.48) mit Tür
  W(wallGeo(-z1, -P1Z - 0.12, WH + 0.04, 0.12, [[-D2.z1, 0.0001, -D2.z0, D2.h]]), wallN, [P2X, FY, 0], [0, Math.PI / 2, 0], 'wP2');
  // Decke + Lampen
  add(statics, box(6.2, 0.1, 10.2), new THREE.MeshLambertMaterial({ color: '#f6f2ee', emissive: '#3a3630' }), [0, top + 0.05, 0], 0, 1, { cast: false, group: 'ceil' });
  O.ceilLamps = [];
  for (const [x, z] of [[0.2, -2.4], [1.25, 2.7], [-1.8, 2.6]]) { addS(statics, new THREE.CylinderGeometry(0.006, 0.006, 0.4, 6), lampM, [x, top - 0.2, z], 0, 1, 'pend', NC);
    O.ceilLamps.push(add(scene, new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshLambertMaterial({ color: '#fff4d8', emissive: '#000000' }), [x, top - 0.47, z], 0, 1, { cast: false, group: 'lampS' + x })); }
  // Sockelleisten 4 mm vor der Wand
  const sk = mat('#c99a63');
  for (const [x, z, w, d] of [[0, z0 + 0.012, 5.96, 0.02], [0, P1Z - 0.012, 5.96, 0.02], [x0 + 0.012, -2.4, 0.02, 5.16], [x1 - 0.012, -2.4, 0.02, 5.16], [1.26, z1 - 0.012, 3.44, 0.02], [1.26, P1Z + 0.132, 3.44, 0.02], [x1 - 0.012, 2.66, 0.02, 4.6], [P2X + 0.132, 3.25, 0.02, 3.45]]) addS(statics, box(w, 0.08, d), sk, [x, FY + 0.04, z], 0, 1, 'skirt', NC);
  // Fenster (Rahmen + Glanzstreifen)
  const fr = mat('#ffffff');
  const glassM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, depthWrite: false });
  const windowAt = (a, b, z, y0, y1, inward) => { const cx = (a + b) / 2, w = b - a, h = y1 - y0, g = group(statics, [cx, FY + y0, z]);
    for (const [ww, hh, x, y] of [[w, 0.07, 0, 0.035], [w, 0.07, 0, h - 0.035], [0.07, h, -w / 2 + 0.035, h / 2], [0.07, h, w / 2 - 0.035, h / 2], [0.05, h, 0, h / 2]]) addS(g, box(ww, hh, 0.08), fr, [x, y, 0], 0, 1, 'winF', NC);
    add(g, new THREE.PlaneGeometry(0.08, h * 0.7), glassM, [-w * 0.2, h * 0.55, 0.01], [0, 0, 0.5], 1, { cast: false, noPass: true, group: 'glint' });
    addS(statics, box(w + 0.16, 0.05, 0.3), mat('#f4f1ea'), [cx, FY + y0 - 0.02, z + inward * 0.12], 0, 1, 'sill', NC); };
  windowAt(WS[0], WS[1], z0 - WT / 2, 0.6, 2.2, 1); windowAt(WN[0], WN[1], z1 + WT / 2, 0.9, 2.3, -1);
  // Terrassentür: zwei Flügel, einer offen
  { const g = group(statics, [TDOOR.x0 + 0.02, FY, z0 - WT / 2]), dw = (TDOOR.x1 - TDOOR.x0) / 2;
    for (const [w, h, x, y] of [[dw, 0.08, dw / 2, 0.04], [dw, 0.07, dw / 2, TDOOR.h - 0.04], [0.07, TDOOR.h, 0.035, TDOOR.h / 2], [0.07, TDOOR.h, dw - 0.035, TDOOR.h / 2]]) addS(g, box(w, h, 0.07), fr, [x, y, 0], 0, 1, 'tdoor', NC);
    const g2 = group(statics, [TDOOR.x1 - 0.02, FY, z0 + 0.02], [0, 1.3, 0]);
    for (const [w, h, x, y] of [[dw, 0.08, -dw / 2, 0.04], [dw, 0.07, -dw / 2, TDOOR.h - 0.04], [0.07, TDOOR.h, -0.035, TDOOR.h / 2], [0.07, TDOOR.h, -dw + 0.035, TDOOR.h / 2]]) addS(g2, box(w, h, 0.07), fr, [x, y, 0], 0, 1, 'tdoor', NC);
    add(g, new THREE.PlaneGeometry(0.08, 1.4), glassM, [dw * 0.3, 1.2, 0.01], [0, 0, 0.5], 1, { cast: false, noPass: true, group: 'glint' }); }
  // Haustür (zu) + Tür Nordzimmer (offen)
  addS(statics, boxB(FDOOR.x1 - FDOOR.x0 - 0.04, FDOOR.h - 0.02, 0.05), mat('#3f78bd'), [(FDOOR.x0 + FDOOR.x1) / 2, FY + 0.005, z1 + 0.06], 0, 1, 'fdoor', NC);
  addS(statics, new THREE.SphereGeometry(0.035, 10, 8), mat('#c9a24f'), [FDOOR.x1 - 0.15, FY + 1.0, z1 + 0.0], 0, 1, 'fdoorK', NC);
  { const g = group(statics, [P2X - 0.02, FY, D2.z1 - 0.02], [0, -1.45, 0]); addS(g, boxB(0.04, D2.h - 0.02, D2.z1 - D2.z0 - 0.04), mat('#ffffff'), [0, 0.005, -(D2.z1 - D2.z0 - 0.04) / 2], 0, 1, 'd2', NC); }

  // ================= Wohnzimmer-Möbel =================
  { const { x0: a, x1: b, z0: c, z1: d, seat, back } = SOFA, cz = (c + d) / 2;
    addS(statics, boxB(b - a - 0.2, seat, d - c), mat('#7fb0e0'), [(a + b) / 2 - 0.1, FY, cz], 0, 1, 'sofa'); addS(statics, boxB(0.22, back, d - c), mat('#6a9fd2'), [b - 0.11, FY, cz], 0, 1, 'sofaB');
    for (const z of [c + 0.09, d - 0.09]) addS(statics, boxB(b - a - 0.2, 0.62, 0.18), mat('#6a9fd2'), [(a + b) / 2 - 0.1, FY, z], 0, 1, 'sofaA');
    for (const z of [cz - 0.45, cz + 0.45]) addS(statics, new THREE.SphereGeometry(1, 14, 10), mat('#f2c14e'), [b - 0.3, FY + seat + 0.2, z], 0, [0.08, 0.16, 0.2], 'pillow'); }
  // Teppich, Couchtisch, Regal, TV, Pflanze, Poster (Anden), Thermometer
  add(scene, new THREE.PlaneGeometry(2.2, 1.8), mat('#e9c4c8'), [0.9, FY + 0.006, -2.6], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'rug' });
  add(scene, new THREE.PlaneGeometry(1.9, 1.5), mat('#f4dadc'), [0.9, FY + 0.009, -2.6], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'rug' });
  addS(statics, boxB(0.9, 0.04, 0.5), mat('#c99a63'), [1.25, FY + 0.38, -1.7], 0, 1, 'ctab'); for (const [dx, dz] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) addS(statics, boxB(0.04, 0.38, 0.04), mat('#a07a4a'), [1.25 + dx, FY, -1.7 + dz], 0, 1, 'ctabL');
  addS(statics, boxB(0.36, 2.0, 1.3), mat('#ffffff'), [x0 + 0.2, FY, -3.6], 0, 1, 'shelf');
  for (let k = 0; k < 4; k++) for (let b = 0; b < 7; b++) addS(statics, boxB(0.2, 0.26 + (b % 3) * 0.03, 0.1), mat(['#e0574b', '#4f8fd6', '#f2c14e', '#7fbf7f', '#b07fd0'][(k + b) % 5]), [x0 + 0.26, FY + 0.12 + k * 0.48, -4.1 + b * 0.15], 0, 1, 'book' + ((k + b) % 5));
  addS(statics, boxB(1.5, 0.42, 0.4), mat('#ffffff'), [0.9, FY, P1Z - 0.22], 0, 1, 'tvb'); addS(statics, boxB(1.1, 0.66, 0.06), mat('#2b2f38'), [0.9, FY + 0.44, P1Z - 0.12], 0, 1, 'tv');
  addS(statics, new THREE.CylinderGeometry(0.17, 0.13, 0.32, 16), mat('#c4692d'), [x1 - 0.3, FY + 0.16, z0 + 0.35], 0, 1, 'pot');
  for (let k = 0; k < 7; k++) addS(statics, new THREE.SphereGeometry(0.15, 10, 8), mat('#5fa35a'), [x1 - 0.3 + Math.cos(k) * 0.08, FY + 0.55 + (k % 3) * 0.18, z0 + 0.35 + Math.sin(k) * 0.08], 0, [0.7, 1.5, 0.7], 'plant');
  { const poster = canvasTex(384, 256, (g, w, h) => { g.fillStyle = '#bfe3f5'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(300, 60, 26, 0, 7); g.fill();
      const mtn = (pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(w, h); g.fill(); };
      mtn([[0, 170], [70, 90], [130, 150], [200, 60], [270, 140], [330, 100], [384, 150]], '#8a95a8'); g.fillStyle = '#ffffff'; for (const [x, y] of [[70, 90], [200, 60], [330, 100]]) { g.beginPath(); g.moveTo(x - 22, y + 24); g.lineTo(x, y); g.lineTo(x + 22, y + 24); g.fill(); }
      mtn([[0, 220], [90, 180], [180, 215], [260, 175], [384, 210]], '#9bc27f'); g.fillStyle = '#3a3f4a'; g.font = '800 30px Poppins, sans-serif'; g.textAlign = 'center'; g.fillText('ANDEN', w / 2, h - 14); });
    O.posterPos = [x0 + 0.03, FY + 1.5, -1.3];
    addS(statics, box(0.03, 0.66, 0.96), mat('#3f4450'), [x0 + 0.015, FY + 1.5, -1.3], 0, 1, 'posterF', NC);
    add(statics, new THREE.PlaneGeometry(0.9, 0.6), mat('#ffffff', { map: poster }), [x0 + 0.034, FY + 1.5, -1.3], [0, Math.PI / 2, 0], 1, { cast: false, group: 'poster' }); }
  // Thermometer (Wohnzimmer, an der Trennwand) – Säule bewegt
  O.thermoPos = [-0.4, FY + 1.35, P1Z - 0.03];
  { const g = group(scene, [-0.4, FY + 1.05, P1Z - 0.02]);
    add(g, boxB(0.12, 0.6, 0.02), mat('#ffffff'), [0, 0, 0], 0, 1, { group: 'therm', cast: false });
    add(g, new THREE.SphereGeometry(0.028, 12, 10), mat('#e0574b'), [0, 0.07, -0.02], 0, 1, { group: 'thermB', cast: false });
    add(g, boxB(0.016, 0.44, 0.01), mat('#e8e8ee'), [0, 0.09, -0.012], 0, 1, { group: 'thermT', cast: false });
    O.thermoBar = add(g, boxB(0.012, 1, 0.012), mat('#e0574b'), [0, 0.09, -0.017], 0, [1, 0.2, 1], { group: 'thermBar', cast: false }); }

  // ================= Flur-Möbel =================
  add(scene, new THREE.PlaneGeometry(0.9, 3.6), mat('#7fb0e0'), [-1.75, FY + 0.006, 2.6], [-Math.PI / 2, 0, 0], 1, { cast: false, group: 'runner' });
  addS(statics, boxB(0.32, 0.45, 0.9), mat('#ffffff'), [x0 + 0.17, FY, 3.6], 0, 1, 'shoeR');
  for (let k = 0; k < 3; k++) addS(statics, boxB(0.26, 0.08, 0.1), mat(['#2f2f37', '#e0574b', '#4f8fd6'][k]), [x0 + 0.18, FY + 0.45, 3.3 + k * 0.28], 0, 1, 'shoeOn' + k);
  for (let k = 0; k < 2; k++) addS(statics, boxB(0.12, 0.8, 0.4), mat(['#4f8fd6', '#e9a23b'][k]), [x0 + 0.08, FY + 0.95, 1.6 + k * 0.5], 0, 1, 'coat' + k);
  addS(statics, box(0.03, 0.9, 0.6), mat('#cfe8f6'), [x0 + 0.015, FY + 1.4, 0.9], 0, 1, 'mirror');

  // ================= Nordzimmer: Möbel (werden ausgeräumt) =================
  O.furn = [];
  const furn = (build, pos, ry = 0) => { const g = group(scene, pos, [0, ry, 0]); build(g); g.userData.p0 = [...pos]; g.userData.ry = ry; O.furn.push(g); return g; };
  furn(g => { add(g, boxB(1.3, 0.04, 0.6), mat('#ffffff'), [0, 0.72, 0], 0, 1, { group: 'desk' }); for (const [dx, dz] of [[-0.6, -0.26], [0.6, -0.26], [-0.6, 0.26], [0.6, 0.26]]) add(g, boxB(0.04, 0.72, 0.04), mat('#c9ced6'), [dx, 0, dz], 0, 1, { group: 'desk' });
    add(g, boxB(0.5, 0.3, 0.03), mat('#2b2f38'), [0.1, 0.76, 0.15], 0, 1, { group: 'desk' }); add(g, boxB(0.4, 0.02, 0.15), mat('#e8e8ee'), [0.1, 0.76, -0.1], 0, 1, { group: 'desk' }); }, [1.4, FY, 4.55]);
  furn(g => { add(g, boxB(0.45, 0.05, 0.45), mat('#4f8fd6'), [0, 0.45, 0], 0, 1, { group: 'chair' }); add(g, boxB(0.45, 0.45, 0.05), mat('#4f8fd6'), [0, 0.5, 0.22], 0, 1, { group: 'chair' }); add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.45, 8), lampM, [0, 0, 0], 0, 1, { group: 'chair' }).position.y = 0.225; add(g, new THREE.CylinderGeometry(0.25, 0.25, 0.03, 5), lampM, [0, 0.03, 0], 0, 1, { group: 'chair' }); }, [1.4, FY, 3.75]);
  furn(g => { add(g, boxB(0.35, 1.9, 1.1), mat('#e8c38e'), [0, 0, 0], 0, 1, { group: 'shelfN' }); for (let k = 0; k < 4; k++) for (let b = 0; b < 5; b++) add(g, boxB(0.2, 0.28, 0.12), mat(['#e0574b', '#7fbf7f', '#f2c14e', '#b07fd0', '#4f8fd6'][(k + b) % 5]), [-0.08, 0.12 + k * 0.45, -0.4 + b * 0.2], 0, 1, { group: 'shelfN' }); }, [2.78, FY, 1.6]);
  furn(g => { add(g, boxB(0.75, 0.4, 0.75), mat('#e98aa5'), [0, 0, 0], 0, 1, { group: 'arm' }); add(g, boxB(0.18, 0.8, 0.75), mat('#d9758f'), [0.3, 0, 0], 0, 1, { group: 'arm' }); for (const s of [-1, 1]) add(g, boxB(0.75, 0.58, 0.14), mat('#d9758f'), [0, 0, s * 0.31], 0, 1, { group: 'arm' }); }, [2.5, FY, 2.95]);
  furn(g => { add(g, boxB(0.5, 0.35, 0.4), mat('#c9a06a'), [0, 0, 0], 0, 1, { group: 'kist' }); add(g, boxB(0.45, 0.3, 0.38), mat('#d9b07a'), [0.02, 0.35, 0], [0, 0.2, 0], 1, { group: 'kist2' }); }, [2.55, FY, 0.75]);
  furn(g => { add(g, new THREE.PlaneGeometry(1.4, 1.0), mat('#b9d3e6'), [0, 0.008, 0], [-Math.PI / 2, 0, 0], 1, { group: 'rugN', cast: false }); }, [2.2, FY, 2.1]);
  // Stehlampe (bleibt) + Steckdose + Kabel
  { addS(statics, new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), lampM, [LAMP.x, FY + 0.015, LAMP.z], 0, 1, 'fl'); addS(statics, new THREE.CylinderGeometry(0.015, 0.015, 1.6, 8), lampM, [LAMP.x, FY + 0.8, LAMP.z], 0, 1, 'fl');
    O.floorShade = add(scene, new THREE.CylinderGeometry(0.16, 0.24, 0.3, 18, 1, true), new THREE.MeshLambertMaterial({ color: '#fff1c0', side: THREE.DoubleSide, emissive: '#000000' }), [LAMP.x, FY + 1.7, LAMP.z], 0, 1, { group: 'flS' });
    addS(statics, box(0.02, 0.08, 0.12), mat('#ffffff'), [P2X + 0.138, FY + 0.25, 3.6], 0, 1, 'outlet', NC); }
  // Kabel: von der Lampe an der Nordwand entlang, dann an der Westwand zur Steckdose (liegt am Boden)
  { const cm = mat('#2f2f37'); const pts = [[LAMP.x - 0.12, LAMP.z + 0.12], [2.4, 4.86], [-0.3, 4.86], [-0.34, 4.6], [-0.34, 3.6]];
    O.cables = [];
    for (let i = 0; i + 1 < pts.length; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az);
      const m = add(scene, new THREE.CylinderGeometry(0.012, 0.012, L, 6), cm, [(ax + bx) / 2, FY + 0.012, (az + bz) / 2], [0, 0, 0], 1, { group: 'cable', cast: false });
      m.rotateY(Math.atan2(bx - ax, bz - az)); m.rotateX(Math.PI / 2); O.cables.push(m); }
    // Kabelkanal: drei Abschnitte (weiß), wachsen entlang
    O.ducts = [[[2.55, 4.86], [-0.34, 4.86]], [[-0.34, 4.86], [-0.34, 3.55]]].map(([[ax, az], [bx, bz]], k) => { const L = Math.hypot(bx - ax, bz - az), g = group(scene, [ax, FY + 0.006, az], [0, Math.atan2(bx - ax, bz - az), 0]);
      add(g, boxB(0.09, 0.045, L), mat('#ffffff'), [0, 0, L / 2], 0, 1, { group: 'duct' + k }); g.userData.L = L; return g; }); }

  // ================= Umzugskarton (hohl, Luftlöcher) =================
  O.box = group(scene, [BOX.x, FY + 0.004, BOX.z]);
  { const bw = 0.5, bd = 0.38, bh = 0.32, t = 0.012, kc = mat('#c9a06a'), ki = mat('#a9824f');
    const holes = [[-0.14, 0.17, -0.08, 0.23], [0.08, 0.17, 0.14, 0.23]];
    add(O.box, boxB(bw, t, bd), ki, [0, 0, 0], 0, 1, { group: 'box' });
    add(O.box, wallGeo(-bw / 2, bw / 2, bh, t, holes), kc, [0, 0, bd / 2 - t], 0, 1, { group: 'box' });
    add(O.box, wallGeo(-bw / 2, bw / 2, bh, t, holes), kc, [0, 0, -bd / 2], 0, 1, { group: 'box' });
    for (const s of [-1, 1]) add(O.box, boxB(t, bh, bd - 2 * t - 0.002), kc, [s * (bw / 2 - t / 2), 0, 0], 0, 1, { group: 'box' });
    O.boxFlaps = [];
    for (const [px, ry] of [[bw / 2, Math.PI / 2], [-bw / 2, -Math.PI / 2]]) { const hinge = group(O.box, [px, bh, 0], [0, ry, 0]); const f = group(hinge, [0, 0, 0]);
      add(f, box(bd - 0.006, t, bw / 2 - 0.004), kc, [0, t / 2 + 0.002 * O.boxFlaps.length, -(bw / 2 - 0.004) / 2], 0, 1, { group: 'flap' + O.boxFlaps.length }); O.boxFlaps.push(f); }
    const lbl = canvasTex(256, 96, (g, W2, H2) => { g.fillStyle = '#c9a06a'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#5a3f2a'; g.font = '800 44px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VORSICHT', W2 / 2, H2 / 2); });
    add(O.box, new THREE.PlaneGeometry(0.22, 0.08), mat('#ffffff', { map: lbl }), [0, 0.1, bd / 2 + 0.002], 0, 1, { group: 'boxL', cast: false }); }
  // zweiter Karton (Partner) – gleiche Bauart, kleiner
  O.box2 = O.box.clone(true); O.box2.scale.setScalar(0.9); scene.add(O.box2); O.box2.visible = false;
  O.box2Flaps = O.box2.children.filter(c => c.type === 'Group').map(h => h.children[0]);

  // ================= Wasserschüssel =================
  O.bowlW = group(scene, [BOWLW.x, FY, BOWLW.z]);
  { add(O.bowlW, new THREE.CylinderGeometry(0.2, 0.16, 0.1, 28, 1, true), mat('#e8ecf0', { side: THREE.DoubleSide }), [0, 0.05, 0], 0, 1, { group: 'bowlW' });
    add(O.bowlW, new THREE.CylinderGeometry(0.16, 0.16, 0.006, 28), mat('#e8ecf0'), [0, 0.003, 0], 0, 1, { group: 'bowlW' });
    add(O.bowlW, new THREE.TorusGeometry(0.2, 0.01, 6, 30), mat('#c9ced6'), [0, 0.1, 0], [Math.PI / 2, 0, 0], 1, { group: 'bowlW' });
    add(O.bowlW, new THREE.CylinderGeometry(0.188, 0.188, 0.006, 28), mat('#7fc4ea'), [0, 0.08, 0], 0, 1, { group: 'water', cast: false }); }

  // ================= Bau 1: Sandbad (Tonschale) =================
  O.sb = group(scene, [SAND.x, FY + 0.004, SAND.z]);
  { const r = SAND.r, clay = mat('#d98a5a'), clay2 = mat('#c4774a');
    O.sbBase = add(O.sb, new THREE.CylinderGeometry(r * 0.85, r * 0.85, 0.02, 32), clay2, [0, 0.01, 0], 0, 1, { group: 'sbBase' });
    O.sbWall = add(O.sb, new THREE.CylinderGeometry(r, r * 0.85, 0.12, 32, 1, true), mat('#d98a5a', { side: THREE.DoubleSide }), [0, 0.02, 0], 0, 1, { group: 'sbWall' });
    O.sbWall.geometry.translate(0, 0.06, 0);
    O.sbRim = add(O.sb, new THREE.TorusGeometry(r, 0.014, 8, 36), clay, [0, 0.14, 0], [Math.PI / 2, 0, 0], 1, { group: 'sbRim' });
    const sandTex = canvasTex(256, 256, (g, W2, H2) => { g.fillStyle = '#f3e3b8'; g.fillRect(0, 0, W2, H2); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(190,160,100,0.25)' : 'rgba(255,255,255,0.4)'; g.fillRect(Math.random() * W2, Math.random() * H2, 3, 3); } });
    O.sandTex = sandTex;
    O.sbSand = add(O.sb, new THREE.CylinderGeometry(r * 0.97, r * 0.86, 1, 32), [mat('#eedcae'), mat('#ffffff', { map: sandTex }), mat('#eedcae')], [0, 0.021, 0], 0, [1, 0.001, 1], { group: 'sbSand', cast: false });
    O.sbSand.geometry.translate(0, 0.5, 0);
    O.sbStream = add(O.sb, new THREE.CylinderGeometry(0.0035, 0.003, 1, 8), mat('#eedcae'), [0, 0.3, 0], 0, 1, { group: 'stream', cast: false });
    // Sandsack (gekippt, rieselt)
    O.sbBag = group(O.sb, [0.02, 0.82, 0], [0, 0, 0.9]);
    add(O.sbBag, boxB(0.16, 0.22, 0.09), mat('#f2c14e'), [0, -0.02, 0], 0, 1, { group: 'bag' });
    add(O.sbBag, boxB(0.165, 0.06, 0.095), mat('#e0574b'), [0, 0.06, 0], 0, 1, { group: 'bag' }); }

  // ================= Bau 2: Granit-Kühlzone (8 Platten) =================
  O.gran = [];
  { const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#9aa0a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.fillStyle = ['rgba(60,62,70,0.45)', 'rgba(255,255,255,0.45)', 'rgba(150,120,120,0.35)'][i % 3]; const r = 1.5 + (i % 4) * 0.6; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, r, 0, 7); g.fill(); } });
    const nx = 2, nz = 4, tw = (GRAN.x1 - GRAN.x0) / nx, td = (GRAN.z1 - GRAN.z0) / nz;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i;
      O.gran.push(add(scene, boxB(tw - 0.012, 0.03 + (k % 2) * 0.001, td - 0.012), [mat('#8a9098'), mat('#8a9098'), mat('#ffffff', { map: gt }), mat('#8a9098'), mat('#8a9098'), mat('#8a9098')], [GRAN.x0 + (i + 0.5) * tw, FY + 0.004, GRAN.z0 + (j + 0.5) * td], 0, 1, { group: 'gran' + k, cast: false })); } }

  // ================= normaler Käfig (zu klein) =================
  O.cage = group(scene, [CAGE.x, FY + 0.004, CAGE.z]);
  { const w = 0.6, d = 0.4, h = 0.42, dark = mat('#59606b');
    add(O.cage, boxB(w, 0.08, d), mat('#e0574b'), [0, 0, 0], 0, 1, { group: 'cageT' });
    const gs = []; const bx = (a, b, c, x, y, z) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(x, y, z); gs.push(g); };
    for (let x = -w / 2; x <= w / 2 + 1e-6; x += 0.05) for (const z of [-d / 2, d / 2]) bx(0.007, h, 0.007, x, 0.08 + h / 2, z);
    for (let z = -d / 2 + 0.05; z < d / 2 - 1e-6; z += 0.05) for (const x of [-w / 2, w / 2]) bx(0.007, h, 0.007, x, 0.08 + h / 2, z);
    for (const y of [0.08 + h]) { bx(w, 0.012, 0.012, 0, y, d / 2); bx(w, 0.012, 0.012, 0, y, -d / 2); bx(0.012, 0.012, d, w / 2, y, 0); bx(0.012, 0.012, d, -w / 2, y, 0); }
    for (let x = -w / 2 + 0.05; x < w / 2; x += 0.05) bx(0.007, 0.007, d, x, 0.08 + h, 0);
    O.cageBars = add(O.cage, mergeGeometries(gs), dark, [0, 0, 0], 0, 1, { group: 'cageB' }); }

  // ================= Bau 3: Kletter-Gehege =================
  { const { x0: a, x1: b, z0: c, z1: d, h } = G, cx = (a + b) / 2, cz = (c + d) / 2, w = b - a, dd = d - c, dark = mat('#4a515c'), SP = 0.06;
    // Bodenwanne: Rand (4 Leisten) auf dem Granit
    O.tray = [[cx, c + 0.02, w, 0.04], [cx, d - 0.02, w, 0.04], [a + 0.02, cz, 0.04, dd - 0.08], [b - 0.02, cz, 0.04, dd - 0.08]].map(([x, z, ww, zz], k) =>
      add(scene, boxB(ww, 0.14 + (k % 2) * 0.004, zz), mat('#4fb0c6'), [x, FYG, z], 0, 1, { group: 'tray' + k }));
    O.posts = [[a, c], [a, d], [b, d], [b, c]].map(([x, z], k) => add(scene, boxB(0.04, h, 0.04), dark, [x, FYG, z], 0, 1, { group: 'post' + k }));
    const panel = (len, axis, H, skip = null) => { const gs = []; const n = Math.round(len / SP);
      for (let i = 1; i < n; i++) { const s = -len / 2 + i * len / n; if (skip && skip(s)) continue; const g = new THREE.BoxGeometry(0.011, H - 0.01, 0.011); g.translate(axis === 'x' ? s : 0, H / 2, axis === 'x' ? 0 : s); gs.push(g); }
      for (const y of [0.012, H * 0.5, H - 0.012]) { const g = new THREE.BoxGeometry(axis === 'x' ? len : 0.015, 0.015, axis === 'x' ? 0.015 : len); g.translate(0, y, 0); gs.push(g); }
      return mergeGeometries(gs); };
    const H = h - 0.15, y0 = FYG + 0.14;
    // Wände: hinten (x=b), links (z=c), rechts (z=d), vorne oben (x=a, über der Tür) + vorne unten links/rechts
    O.gWalls = [[panel(dd, 'z', H), [b, y0, cz]], [panel(w, 'x', H), [cx, y0, c]], [panel(w, 'x', H), [cx, y0, d]]]
      .map(([g, p], k) => add(scene, g, dark, p, 0, 1, { group: 'gWall' + k }));
    const DZ0 = 1.35, DZ1 = 2.35, DH = 0.95;
    O.door = { z0: DZ0, z1: DZ1, h: DH };
    O.gFront = [add(scene, panel(dd, 'z', H - DH), dark, [a, y0 + DH, cz], 0, 1, { group: 'gFrontU' }),
      add(scene, panel(DZ0 - c, 'z', DH), dark, [a, y0, (c + DZ0) / 2], 0, 1, { group: 'gFrontL' }),
      add(scene, panel(d - DZ1, 'z', DH), dark, [a, y0, (d + DZ1) / 2], 0, 1, { group: 'gFrontR' })];
    O.gDoor = group(scene, [a, y0, DZ0]);
    { const gs = []; const bx = (p, q, r, x, y, z) => { const g = new THREE.BoxGeometry(p, q, r); g.translate(x, y, z); gs.push(g); }; const L = DZ1 - DZ0;
      bx(0.02, 0.02, L, 0, 0.01, L / 2); bx(0.02, 0.02, L, 0, DH - 0.01, L / 2); bx(0.02, DH, 0.02, 0, DH / 2, 0.01); bx(0.02, DH, 0.02, 0, DH / 2, L - 0.01);
      for (let z = SP; z < L - 0.02; z += SP) bx(0.011, DH, 0.011, 0, DH / 2, z);
      add(O.gDoor, mergeGeometries(gs), dark, [0, 0, 0], 0, 1, { group: 'gDoor' }); add(O.gDoor, new THREE.SphereGeometry(0.02, 8, 6), mat('#f2c14e'), [-0.02, DH / 2, L - 0.06], 0, 1, { group: 'gDoorK' }); }
    // Dach
    O.gRoof = group(scene, [cx, FYG + h, cz]);
    { const gs = []; const bx = (p, q, r, x, y, z) => { const g = new THREE.BoxGeometry(p, q, r); g.translate(x, y, z); gs.push(g); };
      bx(w + 0.04, 0.03, 0.03, 0, 0.015, dd / 2); bx(w + 0.04, 0.03, 0.03, 0, 0.016, -dd / 2); bx(0.03, 0.03, dd - 0.03, w / 2, 0.017, 0); bx(0.03, 0.03, dd - 0.03, -w / 2, 0.017, 0);
      for (let z = -dd / 2 + SP; z < dd / 2; z += SP) bx(w, 0.011, 0.011, 0, 0.02, z);
      add(O.gRoof, mergeGeometries(gs), dark, [0, 0, 0], 0, 1, { group: 'gRoof' }); }
    // Etagen (Bretter an der Rückwand) + Sprungbretter (an den Seitenwänden)
    const wood = mat('#e8c38e'), wood2 = mat('#d9b07a');
    O.etagen = ETAGEN.map((e, k) => { const g = group(scene, [EX.x1, FY + e.y, (e.z0 + e.z1) / 2]); add(g, boxB(EX.x1 - EX.x0, 0.025, e.z1 - e.z0), k % 2 ? wood2 : wood, [-(EX.x1 - EX.x0) / 2, 0, 0], 0, 1, { group: 'et' + k });
      add(g, boxB(0.04, 0.06, e.z1 - e.z0 - 0.04), mat('#b5843f'), [-(EX.x1 - EX.x0) + 0.02, -0.06, 0], 0, 1, { group: 'etL' + k }); return g; });
    O.sprung = SPRUNG.map((s, k) => { const g = group(scene, [(s.x0 + s.x1) / 2, FY + s.y, s.z0 < 2 ? s.z0 : s.z1]); add(g, boxB(s.x1 - s.x0, 0.025, s.z1 - s.z0), wood, [0, 0, (s.z0 < 2 ? 1 : -1) * (s.z1 - s.z0) / 2], 0, 1, { group: 'sp' + k }); return g; });
    // Sandbad im Gehege (Tonschale klein)
    O.sb2 = group(scene, [SAND2.x, FYG + 0.002, SAND2.z]);
    add(O.sb2, new THREE.CylinderGeometry(0.16, 0.13, 0.1, 28, 1, true), mat('#d98a5a', { side: THREE.DoubleSide }), [0, 0.05, 0], 0, 1, { group: 'sb2' });
    add(O.sb2, new THREE.CylinderGeometry(0.13, 0.13, 0.01, 28), mat('#c4774a'), [0, 0.005, 0], 0, 1, { group: 'sb2' });
    add(O.sb2, new THREE.CylinderGeometry(0.155, 0.135, 0.06, 28), [mat('#eedcae'), mat('#ffffff', { map: O.sandTex }), mat('#eedcae')], [0, 0.04, 0], 0, 1, { group: 'sb2S', cast: false });
    // Trenngitter (Mitte, z = DIVZ)
    O.divider = add(scene, panel(w - 0.06, 'x', H + 0.1), mat('#e0574b'), [cx, y0 - 0.1, DIVZ], 0, 1, { group: 'divider' });
    // Nage-Ecke: Haselnuss-Äste (quer), Brücke, Holzhaus mit zwei Eingängen
    const bark = mat('#8a6136'), bark2 = mat('#a0703f');
    O.branches = [[[a + 0.06, 0.32, c + 0.08], [b - 0.06, 0.78, d - 0.1], 0.024], [[b - 0.08, 1.3, c + 0.1], [a + 0.08, 1.55, d - 0.12], 0.02], [[a + 0.1, 1.95, cz - 0.5], [b - 0.08, 1.8, cz + 0.7], 0.018]].map(([p, q, r], k) => {
      const A = new THREE.Vector3(p[0], FY + p[1], p[2]), B = new THREE.Vector3(q[0], FY + q[1], q[2]), L = A.distanceTo(B);
      const g = group(scene, [A.x, A.y, A.z]); g.lookAt(B); const inner = group(g, [0, 0, 0]);
      const cyl = new THREE.CylinderGeometry(r * 0.85, r, L, 10); cyl.rotateX(Math.PI / 2); cyl.translate(0, 0, L / 2); add(inner, cyl, k % 2 ? bark2 : bark, [0, 0, 0], 0, 1, { group: 'br' + k });
      for (let j = 1; j < 4; j++) { const tw = new THREE.CylinderGeometry(r * 0.35, r * 0.5, 0.12, 6); tw.translate(0, 0.06, 0); add(inner, tw, bark2, [0, 0, L * j / 4], [0.6 * (j % 2 ? 1 : -1), 0, 0.9 * (j % 2 ? -1 : 1)], 1, { group: 'br' + k }); }
      for (let j = 0; j < 3; j++) add(inner, new THREE.SphereGeometry(0.03, 8, 6), mat('#7fbf5a'), [Math.sin(j * 2) * 0.05, 0.08, L * (0.2 + j * 0.3)], 0, [1, 0.5, 1.5], { group: 'brL' + k + j });
      g.userData = { inner, L }; return g; });
    const e2 = ETAGEN[1], e3 = ETAGEN[2];
    O.bridge = []; { const n = 8, z0b = e2.z1 - 0.02, z1b = e3.z0 + 0.02;
      for (let i = 0; i < n; i++) O.bridge.push(add(scene, boxB(0.3, 0.02, (z1b - z0b) / n - 0.012), i % 2 ? wood2 : wood, [2.62, FY + e2.y + 0.004, z0b + (i + 0.5) * (z1b - z0b) / n], 0, 1, { group: 'bp' + i }));
      O.bridgeRails = [-1, 1].map(s => add(scene, new THREE.CylinderGeometry(0.006, 0.006, z1b - z0b, 6), mat('#c99a63'), [2.62 + s * 0.14, FY + e2.y + 0.12, (z0b + z1b) / 2], [Math.PI / 2, 0, 0], 1, { group: 'bRail' }));
      O.bridgeZ = [z0b, z1b]; }
    // Holzhaus: Boden, 4 Wände (vorne Loch zur Tür -x, Seite +z Loch), Dach
    O.hut = group(scene, [(HUT.x0 + HUT.x1) / 2, FYG + 0.003, (HUT.z0 + HUT.z1) / 2]);
    { const hw = HUT.x1 - HUT.x0, hd = HUT.z1 - HUT.z0, hh = HUT.h, t = 0.025;
      O.hutBase = add(O.hut, boxB(hw, 0.02, hd), wood2, [0, 0, 0], 0, 1, { group: 'hutB' });
      const hole = [[-0.07, 0.0001, 0.07, 0.16]];
      O.hutWalls = [
        add(O.hut, wallGeo(-hd / 2, hd / 2, hh, t, hole), wood, [-hw / 2 + t, 0.02, 0], [0, -Math.PI / 2, 0], 1, { group: 'hutW0' }),      // vorne (-x), mit Eingang
        add(O.hut, wallGeo(-hd / 2, hd / 2, hh, t), wood, [hw / 2, 0.02, 0], [0, -Math.PI / 2, 0], 1, { group: 'hutW1' }),
        add(O.hut, wallGeo(-hw / 2 + t, hw / 2 - t, hh, t, [[-0.07, 0.0001, 0.07, 0.16]]), wood2, [0, 0.02, hd / 2 - t], 0, 1, { group: 'hutW2' }),   // +z, zweiter Eingang
        add(O.hut, wallGeo(-hw / 2 + t, hw / 2 - t, hh, t), wood2, [0, 0.02, -hd / 2], 0, 1, { group: 'hutW3' })];
      O.hutRoof = group(O.hut, [0, 0.02 + hh, 0]);
      add(O.hutRoof, boxB(hw + 0.08, 0.03, hd + 0.08), mat('#c4934f'), [0, 0.004, 0], 0, 1, { group: 'hutR' }); }
  }

  // ================= Bau 4: Abend-Parcours =================
  { const wood = mat('#e8c38e'), wood2 = mat('#d9b07a'), P = PARC;
    const kiste = (x, z, k) => { const g = group(scene, [x, FY + 0.004, z]); const w = 0.36, d = 0.3, h = 0.26, t = 0.02;
      add(g, boxB(w, t, d), wood2, [0, 0, 0], 0, 1, { group: 'kb' + k });
      const walls = [add(g, wallGeo(-w / 2, w / 2, h, t, [[-0.07, 0.03, 0.07, 0.17]]), wood, [0, t, d / 2 - t], 0, 1, { group: 'kw' + k }), add(g, wallGeo(-w / 2, w / 2, h, t, [[-0.07, 0.03, 0.07, 0.17]]), wood, [0, t, -d / 2], 0, 1, { group: 'kw' + k }),
        add(g, boxB(t, h, d - 2 * t - 0.002), wood2, [w / 2 - t / 2, t, 0], 0, 1, { group: 'kw' + k }), add(g, boxB(t, h, d - 2 * t - 0.002), wood2, [-w / 2 + t / 2, t, 0], 0, 1, { group: 'kw' + k })];
      const lid = add(g, boxB(w + 0.02, 0.02, d + 0.02), mat('#c4934f'), [0, t + h + 0.002, 0], 0, 1, { group: 'kl' + k });
      g.userData = { walls, lid, h: t + h + 0.022 }; return g; };
    O.k1 = kiste(P.box1.x, P.box1.z, 1); O.k2 = kiste(P.box2.x, P.box2.z, 2);
    // Rampe vom Boden auf Kiste 1
    const rl = Math.hypot(P.ramp.z1 - P.ramp.z0 + 0.06, O.k1.userData.h); O.rampAng = Math.atan2(O.k1.userData.h, P.ramp.z1 - P.ramp.z0 + 0.06);
    O.ramp = group(scene, [P.ramp.x, FY + 0.006, P.ramp.z0]); O.ramp.rotation.x = -O.rampAng;
    add(O.ramp, boxB(0.22, 0.02, rl), wood, [0, 0, rl / 2], 0, 1, { group: 'ramp' }); for (let i = 1; i < 6; i++) add(O.ramp, boxB(0.2, 0.012, 0.015), wood2, [0, 0.02, i * rl / 6], 0, 1, { group: 'ramp' });
    // Röhre (Weide, offen) zwischen den Kisten
    const tl = P.tube.z1 - P.tube.z0; const tg = new THREE.CylinderGeometry(0.11, 0.11, tl, 24, 1, true); tg.rotateX(Math.PI / 2);
    O.tube = group(scene, [P.tube.x, FY + 0.115, (P.tube.z0 + P.tube.z1) / 2]);
    add(O.tube, tg, mat('#c9a06a', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'tube' });
    for (const s of [-1, 1]) add(O.tube, new THREE.TorusGeometry(0.11, 0.012, 8, 24), mat('#a9824f'), [0, 0, s * tl / 2], 0, 1, { group: 'tube' });
    // Brett von Kiste 1 nach Kiste 2 (oben)
    O.plank = add(scene, boxB(0.2, 0.025, P.box2.z - P.box1.z - 0.2), wood2, [P.tube.x, FY + O.k1.userData.h + 0.004, (P.box1.z + P.box2.z) / 2], 0, 1, { group: 'plank' }); }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * Math.PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * Math.PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * Math.PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 6; O.sun.shadow.blurSamples = 8; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  mergeStatics(statics);
  O.ch = makeChin('#9ea4ad', '#6f7680', 'chA'); scene.add(O.ch);
  O.ch2 = makeChin('#d6c3a2', '#a88e6a', 'chB'); scene.add(O.ch2);
  scene.background = new THREE.Color(SKY);
  return O;
}

// ---------------- Chinchilla (+z = vorne, Wurzel = Boden, Körperlänge ~0,25 m) ----------------
export function makeChin(fur, furD, key) {
  const Gp = { group: key };
  const fm = mat(fur), fd = mat(furD), belly = mat('#efece6'), dark = mat('#1a1a21'), pink = mat('#e9b4b8'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const root = new THREE.Group();
  const body = new THREE.Group(); body.position.set(0, 0.09, 0); root.add(body);
  add(body, new THREE.SphereGeometry(1, 26, 18), fm, [0, 0, -0.01], 0, [0.088, 0.085, 0.112], Gp);
  add(body, new THREE.SphereGeometry(1, 20, 14), fd, [0, 0.035, -0.03], 0, [0.07, 0.05, 0.085], Gp);       // dunkler Rücken
  add(body, new THREE.SphereGeometry(1, 20, 14), belly, [0, -0.025, 0.04], 0, [0.066, 0.058, 0.07], Gp);
  const head = new THREE.Group(); head.position.set(0, 0.055, 0.085); body.add(head);
  add(head, new THREE.SphereGeometry(0.066, 24, 18), fm, [0, 0, 0], 0, [1, 0.95, 1.05], Gp);
  const muzzle = new THREE.Group(); muzzle.position.set(0, -0.022, 0.05); head.add(muzzle);
  add(muzzle, new THREE.SphereGeometry(1, 16, 12), belly, [0, 0, 0], 0, [0.036, 0.028, 0.026], Gp);
  const nose = add(muzzle, new THREE.SphereGeometry(1, 12, 8), pink, [0, 0.012, 0.024], 0, [0.01, 0.007, 0.006], Gp);
  const teeth = group(muzzle, [0, -0.026, 0.016]);
  for (const s of [-1, 1]) add(teeth, boxB(0.007, 0.016, 0.004), mat('#f0a040'), [s * 0.0042, -0.012, 0], 0, 1, Gp);
  const whisk = group(muzzle, [0, 0.002, 0.012]);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const g = new THREE.BoxGeometry(0.085, 0.0018, 0.0018); g.translate(s * 0.05, 0, 0); add(whisk, g, new THREE.MeshBasicMaterial({ color: '#4a505c' }), [s * 0.012, 0, 0], [0, s * (0.25 - k * 0.12), s * (0.12 - k * 0.12)], 1, { group: key + 'w', cast: false, noPass: true }); }
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.036, 0.012, 0.04); e.rotation.y = s * 0.5; head.add(e);
    add(e, new THREE.SphereGeometry(0.019, 16, 12), dark, [0, 0, 0], 0, [1, 1.08, 0.75], Gp);
    add(e, new THREE.SphereGeometry(0.006, 8, 6), white, [s * -0.004, 0.008, 0.012], 0, 1, { ...Gp, cast: false });
    add(e, new THREE.SphereGeometry(0.0028, 8, 6), white, [s * 0.005, -0.006, 0.013], 0, 1, { ...Gp, cast: false }); eyes.push(e); }
  const ears = [-1, 1].map(s => { const eg = new THREE.Group(); eg.position.set(s * 0.034, 0.05, -0.01); eg.rotation.set(-0.15, 0, s * -0.38); head.add(eg);
    const geo = new THREE.SphereGeometry(1, 18, 12); geo.translate(0, 1, 0);
    add(eg, geo, fm, [0, 0, 0], 0, [0.034, 0.042, 0.011], Gp);
    add(eg, geo, pink, [0, 0.004, 0.006], 0, [0.025, 0.033, 0.007], Gp); eg.userData.s = s; return eg; });
  const paws = [-1, 1].map(s => add(body, new THREE.SphereGeometry(1, 10, 8), belly, [s * 0.028, -0.07, 0.085], 0, [0.014, 0.018, 0.016], Gp));
  const feet = [-1, 1].map(s => add(body, new THREE.SphereGeometry(1, 12, 8), fm, [s * 0.05, -0.078, -0.03], 0, [0.024, 0.014, 0.05], Gp));
  // buschiger Schwanz: Kette aus Kugeln, nach oben gebogen
  const tail = new THREE.Group(); tail.position.set(0, -0.03, -0.11); body.add(tail);
  const tailParts = []; { let p = tail; for (let k = 0; k < 5; k++) { const seg = group(p, k ? [0, 0.028, 0] : [0, 0, 0], [k ? -0.35 : -0.9, 0, 0]); add(seg, new THREE.SphereGeometry(1, 12, 10), k > 2 ? fd : fm, [0, 0.014, 0], 0, [0.024 - k * 0.0015, 0.026, 0.022 - k * 0.0015], Gp); tailParts.push(seg); p = seg; } }
  root.userData = { body, head, muzzle, nose, teeth, whisk, eyes, ears, paws, feet, tail, tailParts };
  return root;
}
// p: { x, y, z, rot, tf, walk, hop, sitUp, roll, lie, sleep, chew, look, earsDown, sniff, show, ph, flat }
export function poseChin(C, p, camDist = 1) {
  const u = C.userData, tf = p.tf || 0, ph = p.ph || 0;
  C.visible = p.show !== 0;
  C.position.set(p.x, p.y || 0, p.z); C.rotation.set(0, p.rot || 0, 0);
  const walk = p.walk || 0, sit = p.sitUp || 0, roll = p.roll || 0, lie = p.lie || 0, sleep = p.sleep || 0, chew = p.chew || 0, sniff = p.sniff || 0, air = p.air || 0;
  const gait = tf * 11 + ph;
  const hopY = walk * Math.abs(Math.sin(gait)) * 0.035;
  u.body.position.y = 0.09 + hopY - lie * 0.025 + sit * 0.03;
  u.body.position.z = -sit * 0.02;
  u.body.rotation.set(-sit * 0.55 - walk * Math.sin(gait * 2) * 0.08 - air * 0.25, 0, roll * Math.sin(tf * 4 + ph) * 0.85);
  u.body.scale.set(1 + lie * 0.08, 1 - lie * 0.18 + 0.02 * Math.sin(tf * 2.2 + ph), 1 + lie * 0.06);
  u.head.rotation.set(sit * 0.45 + sleep * 0.25 - sniff * 0.08 + Math.sin(tf * 1.6 + ph) * 0.03, (p.look || 0) + Math.sin(tf * 1.1 + ph) * 0.06 * (1 - sleep), 0);
  u.nose.scale.set(0.01 * (1 + 0.25 * (0.3 + sniff) * Math.max(0, Math.sin(tf * 20 + ph))), 0.007, 0.006);
  u.whisk.visible = camDist < 1.4; u.whisk.rotation.x = Math.sin(tf * 18 + ph) * 0.06 * (0.3 + sniff);
  u.teeth.visible = chew > 0.3 || (p.teeth || 0) > 0.3; u.teeth.scale.y = 1 + (p.teeth || 0) * 0.8;
  u.muzzle.position.y = -0.022 + chew * Math.max(0, Math.sin(tf * 16)) * 0.004;
  const ed = p.earsDown || 0;
  u.ears.forEach(e => e.rotation.set(-0.15 - ed * 0.9 - walk * 0.15, 0, e.userData.s * (-0.38 - ed * 0.25) + Math.sin(tf * 3 + ph + e.userData.s) * 0.05));
  u.paws.forEach((pw, i) => { pw.position.set((i ? 1 : -1) * 0.028, -0.07 + sit * 0.04 + chew * 0.03, 0.085 + sit * 0.01); });
  u.tailParts.forEach((s, k) => { s.rotation.x = (k ? -0.35 : -0.9) - walk * 0.1 * Math.sin(gait) + lie * (k ? 0.2 : 0.6) + sleep * 0.1; s.rotation.z = Math.sin(tf * 2 + ph + k) * 0.05; });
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
