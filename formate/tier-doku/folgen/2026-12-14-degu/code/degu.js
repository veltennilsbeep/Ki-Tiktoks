// Tier-Doku #17 – Degu: Altbau-Wohnzimmer im Hochparterre einer Gründerzeit-Straße mit Straßenbahn.
// Innen: hohes Wohnzimmer (3,3 m, Stuckleiste, Rosette, Dielen), zwei hohe Fenster zur Straße (+x), Sofa, Couchtisch mit
// Transportbox + Obstschale, Bücherregal, Stehlampe, Pflanzen. An der Rückwand (−z) entsteht das Gehege.
// Außen: geschlossene Blockrandbebauung (5 Geschosse, pastell), Gehwege mit Bäumen, Straße mit Straßenbahngleisen + Bahn,
// gegenüber zweite Häuserzeile, hinten Hinterhof mit Kastanie, Fahrrädern, Mülltonnen; Querstraßen, Kirchturm,
// Fernsehturm, Horizont-Ring aus Häuserblöcken.
// Bauten: Gehege (Unterbau, Glaswände, Gitteraufsatz), Buddelschicht (3 Schichten Einstreu, Tunnel an der Scheibe),
// Laufrad (Ständer, Ring, geschlossene Lauffläche), Sandbad (Tonschale + Sand), Etage + Schlafhaus, Futterecke (Heuraufe, Äste, Kräuter).
// Einheiten = Meter. Zimmerboden y = FY. Straße bei +x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prismZ(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
function wallGeo(w, h, holes, t) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); }
const PI = Math.PI;
export const FY = 0.7;                                     // Zimmerboden (Hochparterre)
export const ROOM = { x0: -2.8, x1: 2.8, z0: -2.4, z1: 2.4, h: 3.3 };
export const WINS = [[-1.65, -0.55], [0.55, 1.65]];        // zwei hohe Fenster in der +x-Wand (z-Bereiche)
export const WY = [FY + 0.8, FY + 2.95];
export const FRONT = 3.0;                                  // Fassade zur Straße
// Gehege an der Rückwand: Unterbau 0,55 m, Glasbecken 0,55 m, Gitteraufsatz 0,4 m
export const G = { x0: -1.55, x1: -0.35, z0: -2.37, z1: -1.62, ub: 0.55, gh: 0.55, ah: 0.4, tw: 0.012 };
export const TB = FY + G.ub + 0.02;                        // Beckenboden innen
export const EIN = 0.3, EY = TB + EIN;                     // Einstreu-Oberfläche (30 cm)
export const TOP = TB + G.gh + G.ah;                       // Gitterdach
export const GI = { x0: G.x0 + G.tw, x1: G.x1 - G.tw, z0: G.z0 + G.tw, z1: G.z1 - G.tw };
export const ETA = { x0: -0.82, x1: -0.38, z0: GI.z0, z1: GI.z0 + 0.26, y: EY + 0.33 };   // Etage (Brett) rechts hinten
export const WHEEL = { x: -1.3, z: -2.17, r: 0.15, y: EY + 0.165 };                      // Laufrad links
export const BATH = { x: -0.98, z: -2.0, r: 0.11 };                                       // Sandbad vorne Mitte
export const RAUFE = { x: GI.x1, z: -1.95 };                                               // Heuraufe an der rechten Wand
export const TABLE = { x: 0.85, z: 0.55, r: 0.55, h: 0.45 };                               // Couchtisch
export const BOX = { x: 0.72, z: 0.45, w: 0.34, d: 0.24, h: 0.2 };                         // Transportbox auf dem Tisch
export const BLOCKS = [];
const WALLC = ['#f3e2c4', '#cfe0ef', '#f2d6d0', '#d8e8cf', '#efe1cc', '#f6d2a8', '#dcd6ee', '#f3eab0', '#e6d0b8'];
const ROOFC = ['#8a5040', '#6f7a90', '#9a5a3a', '#7a6a72', '#5f6b7d'];
// Altbau-Fassade: n Geschosse, hohe Fenster mit Stuck-Verdachung, Sockel; mode: day | eve | lit (Emissive-Map)
const facadeTex = (base, cols, rows, mode = 'day', shop = false) => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = mode === 'lit' ? '#000' : base; g.fillRect(0, 0, w, h);
  const rh = h / rows, cw = w / cols;
  if (mode !== 'lit') { g.fillStyle = 'rgba(255,255,255,0.35)'; for (let r = 1; r < rows; r++) g.fillRect(0, r * rh - 3, w, 6); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, h - rh * 0.35, w, rh * 0.35); }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * cw + cw * 0.27, y = r * rh + rh * 0.2, ww = cw * 0.46, hh = rh * 0.6, on = (r * 5 + c * 3) % 4 !== 1;
    if (shop && r === rows - 1) { if (mode === 'lit') continue; g.fillStyle = '#ffffff'; g.fillRect(c * cw + 6, y - 4, cw - 12, hh + 8); g.fillStyle = '#9cc4e0'; g.fillRect(c * cw + 10, y, cw - 20, hh); continue; }
    if (mode === 'lit') { if (on) { g.fillStyle = '#ffc860'; g.fillRect(x, y, ww, hh); } continue; }
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(x - 6, y - 14, ww + 12, 8);
    g.fillStyle = '#ffffff'; g.fillRect(x - 4, y - 4, ww + 8, hh + 8); g.fillStyle = '#8fb6d0'; g.fillRect(x, y, ww, hh);
    g.fillStyle = '#ffffff'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh * 0.3, ww, 3); g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(x - 8, y + hh + 4, ww + 16, 5);
  }
});
const roofTex = col => canvasTex(128, 128, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 3); });
const furTex = (base, dark, light) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(7);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? dark : light; const x = r() * w, y = r() * h; g.fillRect(x, y, 2, 5 + r() * 4); } });

export function buildWorld(scene) {
  const O = { litMats: [] };
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');

  // ================= Boden: Pflaster-Hof, Straße mit Gleisen, Gehwege =================
  const cobble = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b9b3a8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,85,80,0.25)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); for (let j = 0; j < 8; j++) { const x = j * 32 + (i % 2) * 16; g.beginPath(); g.moveTo(x, i * 32); g.lineTo(x, i * 32 + 32); g.stroke(); } } }, [120, 120]);
  add(scene, new THREE.PlaneGeometry(900, 900), mat('#ffffff', { map: cobble }), [0, 0, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'ground', noPass: true });
  const roadTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#80828a'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a9790'; g.fillRect(w * 0.32, 0, w * 0.36, h);
    g.fillStyle = '#5a5c63'; for (const x of [0.39, 0.46, 0.54, 0.61]) g.fillRect(w * x - 4, 0, 8, h); g.fillStyle = '#f2f0ea'; for (let y = 10; y < h; y += 128) { g.fillRect(w * 0.12, y, 8, 60); g.fillRect(w * 0.88 - 8, y, 8, 60); } }, [1, 40]);
  add(scene, new THREE.PlaneGeometry(10, 400), mat('#ffffff', { map: roadTex }), [11, 0.03, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'road', noPass: true });
  const roadTex2 = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#80828a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10); }, [60, 1]);
  for (const z of [-70, 70]) add(scene, new THREE.PlaneGeometry(400, 8), mat('#ffffff', { map: roadTex2 }), [0, 0.06, z], [-PI / 2, 0, 0], 1, { cast: false, group: 'road2', noPass: true });
  add(scene, new THREE.PlaneGeometry(8, 400), mat('#ffffff', { map: roadTex2.clone() }), [-40, 0.045, 0], [-PI / 2, 0, PI / 2], 1, { cast: false, group: 'road3', noPass: true });
  const walkM = mat('#d9d3c8');
  for (const x of [4.5, 17.5]) addS(statics, boxB(3, 0.07, 400), walkM, [x, 0, 0], 0, 1, 'walk', NC);
  // Gleise (erhabene Schienen, eigene Höhe, nicht bündig)
  for (const x of [10.25, 11.75]) for (const dx of [-0.36, 0.36]) addS(statics, boxB(0.07, 0.055, 400), mat('#9aa0a8'), [x + dx, 0, 0], 0, 1, 'rail', NC);

  const crowns = ['#6fae62', '#79b866', '#6aa85e', '#83c06e'].map(c => mat(c));
  const trunkM = mat('#7a5a3c');
  const tree = (x, z, r, k, th = 2.6) => { addS(statics, new THREE.CylinderGeometry(0.16, 0.22, th, 10), trunkM, [x, th / 2, z], 0, 1, 'trunk'); addS(statics, new THREE.SphereGeometry(r, 16, 12), crowns[k % 4], [x, th + r * 0.6, z], 0, [1, 0.92, 1], 'crown' + (k % 4)); addS(statics, new THREE.SphereGeometry(r * 0.7, 14, 10), crowns[(k + 1) % 4], [x + r * 0.45, th + r * 1.05, z - r * 0.2], 0, 1, 'crown' + ((k + 1) % 4)); };
  const roofMs = ROOFC.map(c => { const t = roofTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return new THREE.MeshLambertMaterial({ color: '#ffffff', map: t }); });

  // ================= Blockrand-Häuser (5 Geschosse, 17 m) =================
  const H5 = 17.0, SEG = 12;
  let hi = 0;
  // Zeile entlang z: Front bei xf zeigt nach dir (+1 = +x, -1 = −x), Tiefe d; skipZ = Abschnitt, der als eigenes Haus gebaut wird
  const row = (xf, dir, d, z0, z1, k0, skip = null) => {
    for (let z = z0, k = k0; z < z1 - 0.01; z += SEG, k++) { if (skip !== null && Math.abs(z + SEG / 2 - skip) < 0.1) continue;
      const c = WALLC[k % WALLC.length], hgt = H5 + ((k * 7) % 3) * 0.6, xc = xf - dir * d / 2;
      const ft = facadeTex(c, 4, 5, 'day', k % 3 === 0), lt = facadeTex(c, 4, 5, 'lit', k % 3 === 0);
      ft.repeat.set(1, 1); const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0 });
      fm.userData = { day: ft, eve: facadeTex(c, 4, 5, 'eve', k % 3 === 0) }; O.litMats.push(fm);
      const pm = mat(c); const mats = dir > 0 ? [fm, fm, pm, pm, pm, pm] : [fm, fm, pm, pm, pm, pm];
      addS(statics, boxB(d, hgt, SEG), mats, [xc, 0, z + SEG / 2], 0, 1, 'blk' + hi, NC); hi++;
      addS(statics, boxB(d + 0.3, 0.35, SEG), mat('#f4f0e8'), [xc, hgt, z + SEG / 2], 0, 1, 'cornice', NC);
      addS(statics, prismZ(d * 0.9, 2.4, SEG).rotateY(0), roofMs[k % ROOFC.length], [xc, hgt + 0.35, z + SEG / 2], 0, 1, 'roof' + (k % ROOFC.length), NC);
      if (k % 2) addS(statics, boxB(0.7, 1.6, 0.7), mat('#a85a3a'), [xc - dir * 1.5, hgt + 1.0, z + 3], 0, 1, 'chim', NC);
      BLOCKS.push([xc - d / 2, xc + d / 2, 0, hgt + 2.4, z, z + SEG]); } };
  // unsere Zeile: Front x = 3 (zur Straße), Tiefe 12 (bis Hinterhof x = −9); Abschnitt z −6..6 = unser Haus
  row(FRONT, 1, 12, -66, 66, 0, 0);
  row(19, -1, 12, -66, 66, 4);            // gegenüber (Front x = 19)
  row(-21, 1, 12, -66, 66, 2);            // hintere Zeile (Front zum Hof x = −21)
  for (const zs of [-1, 1]) { row(FRONT, 1, 12, zs > 0 ? 74 : -194, zs > 0 ? 194 : -74, 6); row(19, -1, 12, zs > 0 ? 74 : -194, zs > 0 ? 194 : -74, 1); }
  // Hof-Seiten (Hinterhof geschlossen: Querflügel bei z = ±60)
  for (const z of [-62, 62]) addS(statics, boxB(12, H5, 8), mat('#e6d0b8'), [-15, 0, z], 0, 1, 'wing', NC);
  // ================= Unser Haus (Hülle, innen ausgeblendet) =================
  { const c = '#f2d6d0';
    const ft = facadeTex(c, 4, 5), lt = facadeTex(c, 4, 5, 'lit');
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0 }); fm.userData = { day: ft, eve: facadeTex(c, 4, 5, 'eve') }; O.litMats.push(fm);
    O.shell = group(scene); O.shell.userData.lineGroup = 'shell';
    add(O.shell, boxB(12, H5, SEG), [fm, fm, mat(c), mat(c), mat(c), mat(c)], [FRONT - 6, 0, 0], 0, 1, { group: 'shell', cast: false });
    add(O.shell, boxB(12.3, 0.35, SEG), mat('#f4f0e8'), [FRONT - 6, H5, 0], 0, 1, { group: 'shellC', cast: false });
    add(O.shell, prismZ(10.8, 2.4, SEG), roofMs[1], [FRONT - 6, H5 + 0.35, 0], 0, 1, { group: 'shellR', cast: false });
    // Haustür mit Stufen
    add(O.shell, boxB(0.06, 2.6, 1.4), mat('#5a7a5a'), [FRONT + 0.02, 0.0, 4.6], 0, 1, { group: 'hdoor', cast: false });
    BLOCKS.push([FRONT - 12, FRONT, 0, 20, -6, 6]); }
  // Gehweg: Bäume, Laternen, Fahrradständer, geparkte Autos
  const carCols = ['#4f8fd6', '#e0574b', '#f2c14e', '#7fbf7f', '#e9e9ef', '#9b7fd0'];
  const car = (cx, cz, k, rot = 0) => { const g = group(statics, [cx, 0, cz], [0, rot, 0]); addS(g, boxB(1.8, 0.75, 4), mat(carCols[k % 6]), [0, 0.3, 0], 0, 1, 'car' + (k % 6)); addS(g, boxB(1.62, 0.58, 2.1), mat('#9cc4e0'), [0, 1.05, -0.2], 0, 1, 'carW');
    for (const [wx, wz] of [[0.86, 1.3], [-0.86, 1.3], [0.86, -1.3], [-0.86, -1.3]]) addS(g, new THREE.CylinderGeometry(0.33, 0.33, 0.24, 14), mat('#2f2f37'), [wx, 0.33, wz], [0, 0, PI / 2], 1, 'carT'); };
  O.lampHeads = [];
  for (let z = -186, i = 0; z <= 186; z += 9, i++) { if (Math.abs(z + 0) < 3 || Math.abs(Math.abs(z) - 70) < 6) continue;
    if (i % 2) tree(5.4, z, 1.7, i, 3.4); else { addS(statics, new THREE.CylinderGeometry(0.07, 0.09, 5, 10), dark, [5.6, 2.5, z], 0, 1, 'lamp'); O.lampHeads.push([5.6, 5.1, z]); }
    if (i % 3 !== 1) car(6.9, z + 4.5, i, 0);
    if (i % 2 === 0) tree(16.6, z + 2, 1.6, i + 1, 3.2); if (i % 4 === 1) car(15.1, z - 1, i + 2, PI); }
  // Fahrradständer vor unserem Haus
  for (let k = 0; k < 4; k++) { addS(statics, new THREE.TorusGeometry(0.35, 0.03, 6, 16, PI), dark, [4.0, 0.06, 1.5 + k * 0.6], [0, PI / 2, 0], 1, 'rack', NC); }
  // ================= Straßenbahn =================
  { const T = group(scene, [11.75, 0, 0]); O.tram = T; const cy = mat('#f2c14e'), cw = mat('#f6f2e8'), cg = mat('#9cc4e0');
    for (let s = 0; s < 3; s++) { const zz = (s - 1) * 9.4;
      add(T, boxB(2.4, 1.2, 9.0), cy, [0, 0.45, zz], 0, 1, { group: 'tram' + s, cast: false });
      add(T, boxB(2.42, 1.1, 8.8), cg, [0, 1.65, zz], 0, 1, { group: 'tramW' + s, cast: false });
      for (let w = 0; w < 6; w++) add(T, boxB(2.44, 1.1, 0.12), cw, [0, 1.65, zz - 4.2 + w * 1.68], 0, 1, { group: 'tramP' + s, cast: false });
      add(T, boxB(2.4, 0.45, 9.0), cw, [0, 2.75, zz], 0, 1, { group: 'tramR' + s, cast: false });
      add(T, boxB(1.6, 0.2, 2.4), dark, [0, 3.2, zz], 0, 1, { group: 'tramA' + s, cast: false }); }
    add(T, boxB(2.0, 0.6, 0.15), mat('#2f333b'), [0, 1.9, 14.05], 0, 1, { group: 'tramD', cast: false }); }
  // ================= Hinterhof (x −9 .. −21) =================
  { const yard = mat('#9fd07e'); addS(statics, boxB(11.6, 0.04, 30), yard, [-15, 0, 0], 0, 1, 'yard', NC);
    addS(statics, new THREE.CylinderGeometry(0.35, 0.5, 5, 12), trunkM, [-15, 2.5, -3], 0, 1, 'trunk');
    for (const [dx, dy, dz, r, k] of [[0, 6.5, 0, 3.4, 0], [1.6, 7.6, 1.2, 2.4, 1], [-1.4, 7.4, -1.0, 2.5, 2]]) addS(statics, new THREE.SphereGeometry(r, 18, 12), crowns[k], [-15 + dx, dy, -3 + dz], 0, 1, 'crown' + k);
    for (let k = 0; k < 4; k++) addS(statics, boxB(0.7, 1.1, 0.7), mat(['#3f4450', '#3f78bd', '#f2c14e', '#7a5a3c'][k]), [-9.9, 0, 6 + k * 0.85], 0, 1, 'bin' + k, NC);
    addS(statics, boxB(2.0, 0.3, 2.0), mat('#c99a63'), [-17, 0, 6], 0, 1, 'sandbox', NC); addS(statics, boxB(1.8, 0.05, 1.8), mat('#f0d9a0'), [-17, 0.26, 6], 0, 1, 'sandboxS', NC);
    for (let k = 0; k < 5; k++) { const g = group(statics, [-10.2, 0, -8 + k * 0.7]); addS(g, new THREE.TorusGeometry(0.33, 0.035, 6, 16), dark, [0, 0.35, -0.5], [0, PI / 2, 0], 1, 'bike', NC); addS(g, new THREE.TorusGeometry(0.33, 0.035, 6, 16), dark, [0, 0.35, 0.5], [0, PI / 2, 0], 1, 'bike', NC); addS(g, boxB(0.04, 0.04, 1.0), mat(carCols[k % 6]), [0, 0.6, 0], 0, 1, 'bikeF' + (k % 6), NC); }
    for (const z of [-14, 13]) addS(statics, boxB(6, 0.9, 0.12), mat('#8a6a4a'), [-15, 0, z], 0, 1, 'yfence', NC);
    // Wäscheleine zwischen zwei Pfosten
    for (const z of [9, 13]) addS(statics, new THREE.CylinderGeometry(0.05, 0.05, 2, 8), dark, [-19, 1, z], 0, 1, 'pole', NC); }
  // ================= Ferne Stadt: Kirchturm, Fernsehturm, Horizont-Ring =================
  { const ch = group(statics, [-70, 0, -40]); addS(ch, boxB(7, 32, 7), mat('#d9c9a8'), [0, 0, 0], 0, 1, 'church'); addS(ch, new THREE.ConeGeometry(5, 18, 4).translate(0, 9, 0), mat('#5f8f7a'), [0, 32, 0], [0, PI / 4, 0], 1, 'churchR'); }
  { const tv = group(statics, [90, 0, -120]); addS(tv, new THREE.CylinderGeometry(2.2, 4.5, 120, 14).translate(0, 60, 0), mat('#e9e9ef'), [0, 0, 0], 0, 1, 'tv'); addS(tv, new THREE.SphereGeometry(9, 20, 14), mat('#b9c4d6'), [0, 118, 0], 0, 1, 'tvK'); addS(tv, new THREE.CylinderGeometry(0.8, 1.6, 40, 10).translate(0, 20, 0), mat('#e9e9ef'), [0, 126, 0], 0, 1, 'tv'); }
  // Ring aus Häuserblöcken (lückenlos) + dahinter Hügel
  for (let a = 0; a < 64; a++) { const ang = a / 64 * PI * 2, r = 110 + (a % 3) * 10, x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    if (Math.abs(x - 11) < 45 && Math.abs(z) < 200) continue;
    const g = group(statics, [x, 0, z], [0, -ang, 0]); const c = WALLC[a % WALLC.length], hh = 14 + (a % 4) * 3;
    const ft = facadeTex(c, 4, 5); const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft });
    addS(g, boxB(14, hh, 12), [mat(c), fm, mat(c), mat(c), fm, fm], [0, 0, 0], 0, 1, 'hz' + a, NC);
    addS(g, prismZ(14.6, 2.6, 12), roofMs[a % ROOFC.length], [0, hh, 0], 0, 1, 'hzr' + (a % ROOFC.length), NC); }
  const hillM = ['#8fc27a', '#86b973', '#98c983'].map(c => mat(c));
  for (let a = 0; a < 40; a++) { const ang = a / 40 * PI * 2, r = 260 + (a % 3) * 20; addS(statics, new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), hillM[a % 3], [Math.cos(ang) * r, 0, Math.sin(ang) * r], [0, -ang, 0], [70, 30 + (a % 4) * 8, 50], 'hill' + (a % 3), NC); }

  // ================= Wohnzimmer innen =================
  { const Rm = ROOM, t = 0.25;
    const wp = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f4ecdc'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(210,190,150,0.22)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h); }, [6, 3]);
    const wallM = mat('#ffffff', { map: wp });
    const planks = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#c99566', '#bf8b5c', '#d29e6e', '#c4905f'][i % 4]; g.fillRect(i * w / 8, 0, w / 8, h); } g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 8; i++) { g.fillRect(i * w / 8, 0, 3, h); g.fillRect(i * w / 8, ((i * 97) % 256), w / 8, 3); } }, [4, 4]);
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#ffffff', { map: planks }), [0, FY, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#fbf8f2'), [0, FY + Rm.h, 0], [PI / 2, 0, 0], 1, { cast: false, group: 'ceil' });
    add(scene, boxB(Rm.x1 - Rm.x0 + 0.5, FY - 0.012, Rm.z1 - Rm.z0 + 0.5), mat('#e6d0b8'), [0, 0, 0], 0, 1, { group: 'sock', cast: false });   // Sockel unterm Boden
    const L = Rm.z1 - Rm.z0 + 2 * t, H = Rm.h + 0.02;
    { const g = wallGeo(L, H, WINS.map(([a, b]) => [a - Rm.z0 + t, WY[0] - FY, b - Rm.z0 + t, WY[1] - FY]), t); g.rotateY(-PI / 2); g.translate(Rm.x1 + t, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallE' }); }
    { const g = wallGeo(L, H, [], t); g.rotateY(-PI / 2); g.translate(Rm.x0, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallW' }); }
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z0 - t / 2], 0, 1, { group: 'wallN' });
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z1 + t / 2], 0, 1, { group: 'wallS' });
    // Stuckleiste rundherum (eigene Höhe je Wand, nicht bündig) + Fußleisten + Rosette
    const stuck = mat('#ffffff');
    add(scene, boxB(Rm.x1 - Rm.x0, 0.14, 0.1), stuck, [0, FY + Rm.h - 0.15, Rm.z0 + 0.05], 0, 1, { group: 'stuckN' });
    add(scene, boxB(Rm.x1 - Rm.x0, 0.14, 0.1), stuck, [0, FY + Rm.h - 0.152, Rm.z1 - 0.05], 0, 1, { group: 'stuckS' });
    add(scene, boxB(0.1, 0.14, Rm.z1 - Rm.z0 - 0.21), stuck, [Rm.x0 + 0.05, FY + Rm.h - 0.154, 0], 0, 1, { group: 'stuckW' });
    add(scene, boxB(0.1, 0.14, Rm.z1 - Rm.z0 - 0.21), stuck, [Rm.x1 - 0.05, FY + Rm.h - 0.156, 0], 0, 1, { group: 'stuckE' });
    for (const [x, z, w, d, k] of [[0, Rm.z0 + 0.012, Rm.x1 - Rm.x0, 0.024, 'N'], [0, Rm.z1 - 0.012, Rm.x1 - Rm.x0, 0.024, 'S'], [Rm.x0 + 0.012, 0, 0.024, Rm.z1 - Rm.z0 - 0.05, 'W']]) add(scene, boxB(w, 0.12 + (k === 'W' ? 0.004 : 0), d), mat('#ffffff'), [x, FY, z], 0, 1, { group: 'skirt' + k, cast: false });
    add(scene, new THREE.CylinderGeometry(0.35, 0.42, 0.04, 28), stuck, [0.2, FY + Rm.h - 0.02, 0.1], 0, 1, { group: 'rosette', cast: false });
    add(scene, new THREE.TorusGeometry(0.28, 0.025, 8, 28), stuck, [0.2, FY + Rm.h - 0.045, 0.1], [PI / 2, 0, 0], 1, { group: 'rosette2', cast: false });
    // Fenster: Rahmen, Kämpfer, Fensterbank, Glanz, Heizkörper, Gardinen
    const wf = mat('#ffffff');
    for (const [z0, z1] of WINS) { const zc = (z0 + z1) / 2, wz = z1 - z0, wh = WY[1] - WY[0];
      for (const [y, h] of [[WY[0], 0.06], [WY[1] - 0.06, 0.06], [WY[0] + wh * 0.72, 0.05]]) add(scene, boxB(0.08, h, wz), wf, [Rm.x1 + 0.13, y, zc], 0, 1, { group: 'winF' });
      for (const z of [z0 + 0.03, zc, z1 - 0.03]) add(scene, boxB(0.08, wh - 0.12, 0.06), wf, [Rm.x1 + 0.13, WY[0] + 0.06, z], 0, 1, { group: 'winF' });
      add(scene, boxB(0.36, 0.04, wz + 0.16), mat('#f4f4f6'), [Rm.x1 - 0.05, WY[0] - 0.04, zc], 0, 1, { group: 'winB' });
      const shineW = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
      for (const [o, ww] of [[0.15, 0.06], [0.25, 0.025], [0.72, 0.05]]) add(scene, new THREE.PlaneGeometry(ww, wh * 0.6), shineW, [Rm.x1 + 0.135, (WY[0] + WY[1]) / 2, z0 + o * wz], [0, PI / 2, 0.3], 1, { group: 'winS', cast: false, noPass: true });
      add(scene, boxB(0.09, 0.55, 0.9), mat('#f4f4f6'), [Rm.x1 - 0.07, FY + 0.12, zc], 0, 1, { group: 'radiator' });
      for (const z of [z0 - 0.16, z1 + 0.16]) { const cg = group(scene, [Rm.x1 - 0.08, FY + 3.12, z]); for (let k = 0; k < 4; k++) add(cg, new THREE.CylinderGeometry(0.045, 0.065, 3.0, 10).translate(0, -1.5, 0), mat('#f6f2e6'), [0, 0, (k - 1.5) * 0.06], 0, 1, { group: 'curtain' }); }
      add(scene, new THREE.CylinderGeometry(0.012, 0.012, wz + 0.6, 8), dark, [Rm.x1 - 0.08, FY + 3.15, zc], [PI / 2, 0, 0], 1, { group: 'rod' }); }
    // Tür (Südwand, Flügeltür mit Zarge)
    { const dz = Rm.z1 - 0.03; for (const dx of [-0.38, 0.38]) add(scene, boxB(0.74, 2.5, 0.045), mat('#ffffff'), [-1.0 + dx, FY + 0.002, dz], 0, 1, { group: 'door' + dx });
      for (const [x, w, h, y] of [[-1.82, 0.08, 2.6, 0], [-0.18, 0.08, 2.6, 0], [-1.0, 1.72, 0.08, 2.54]]) add(scene, boxB(w, h, 0.07), mat('#f4f4f6'), [x, FY + y, Rm.z1 - 0.035], 0, 1, { group: 'doorF' });
      for (const dx of [-0.08, 0.08]) add(scene, boxB(0.025, 0.14, 0.05), mat('#c9a64a'), [-1.0 + dx, FY + 1.1, dz - 0.04], 0, 1, { group: 'knob' }); }
    // Sofa an der Westwand, Kissen, Decke
    { const sx = Rm.x0 + 0.5, sz = 0.6, sm = mat('#5f8fb3'), sm2 = mat('#527ea0');
      add(scene, boxB(0.9, 0.42, 2.2), sm, [sx, FY + 0.002, sz], 0, 1, { group: 'sofa' }); add(scene, boxB(0.25, 0.85, 2.2), sm2, [Rm.x0 + 0.18, FY + 0.002, sz], 0, 1, { group: 'sofa' });
      for (const s of [-1, 1]) add(scene, boxB(0.9, 0.6, 0.2), sm2, [sx, FY + 0.002, sz + s * 1.0], 0, 1, { group: 'sofa' });
      for (let k = 0; k < 2; k++) add(scene, boxB(0.62, 0.1, 0.88), sm, [sx + 0.08, FY + 0.422, sz - 0.45 + k * 0.9], 0, 1, { group: 'sofaC' + k });
      add(scene, boxB(0.14, 0.4, 0.4), mat('#f2c14e'), [Rm.x0 + 0.38, FY + 0.53, sz - 0.6], [0, 0, -0.25], 1, { group: 'pillow1' }); add(scene, boxB(0.14, 0.38, 0.38), mat('#e9a66a'), [Rm.x0 + 0.38, FY + 0.53, sz + 0.55], [0, 0, -0.25], 1, { group: 'pillow2' }); }
    // Couchtisch (rund) + Teppich
    add(scene, new THREE.CylinderGeometry(1.25, 1.25, 0.012, 44), mat('#d9b8a0'), [0.55, FY + 0.004, 0.55], 0, 1, { group: 'rug', cast: false });
    add(scene, new THREE.CylinderGeometry(0.95, 0.95, 0.012, 44), mat('#e8cdb6'), [0.55, FY + 0.008, 0.55], 0, 1, { group: 'rug2', cast: false });
    { const tb = TABLE; add(scene, new THREE.CylinderGeometry(tb.r, tb.r, 0.04, 36), mat('#c48a56'), [tb.x, FY + tb.h - 0.04, tb.z], 0, 1, { group: 'table' });
      for (let k = 0; k < 3; k++) { const a = k * 2.094; add(scene, new THREE.CylinderGeometry(0.025, 0.02, tb.h - 0.04, 8).translate(0, (tb.h - 0.04) / 2, 0), mat('#a8743f'), [tb.x + Math.cos(a) * 0.32, FY, tb.z + Math.sin(a) * 0.32], 0, 1, { group: 'table' }); } }
    // Bücherregal (Nordwand rechts) mit Büchern
    { const bx0 = 0.5, bx1 = 1.9, bz = Rm.z0 + 0.18; add(scene, boxB(bx1 - bx0, 2.2, 0.34), mat('#e8d2b0'), [(bx0 + bx1) / 2, FY + 0.002, bz], 0, 1, { group: 'shelf' });
      add(scene, boxB(bx1 - bx0 - 0.06, 2.12, 0.02), mat('#c9a67c'), [(bx0 + bx1) / 2, FY + 0.04, bz + 0.14], 0, 1, { group: 'shelfB', cast: false });
      const bc = ['#e0574b', '#3f78bd', '#f2c14e', '#7fbf7f', '#9b7fd0', '#e9a66a', '#5f6b7d'];
      for (let r = 0; r < 4; r++) { add(scene, boxB(bx1 - bx0 - 0.06, 0.025, 0.3), mat('#d9c09a'), [(bx0 + bx1) / 2, FY + 0.05 + r * 0.52, bz - 0.01], 0, 1, { group: 'shelfR' + r });
        let x = bx0 + 0.07; for (let b = 0; x < bx1 - 0.12; b++) { const w = 0.04 + ((b * 7 + r) % 3) * 0.015, h = 0.26 + ((b * 5 + r * 3) % 4) * 0.04; add(scene, boxB(w - 0.004, h, 0.22), mat(bc[(b + r * 2) % 7]), [x + w / 2, FY + 0.076 + r * 0.52, bz + 0.02], 0, 1, { group: 'book' + ((b + r * 2) % 7) }); x += w; if (b % 6 === 5) x += 0.12; } } }
    // Stehlampe, Pflanzen, Bilder
    { const fl = group(scene, [Rm.x0 + 0.4, FY, -0.85]); add(fl, new THREE.CylinderGeometry(0.15, 0.17, 0.03, 18), dark, [0, 0.015, 0], 0, 1, { group: 'flamp' }); add(fl, new THREE.CylinderGeometry(0.015, 0.015, 1.6, 8).translate(0, 0.8, 0), dark, [0, 0.03, 0], 0, 1, { group: 'flamp' });
      O.flampM = new THREE.MeshLambertMaterial({ color: '#f6e9c8', emissive: '#ffd98a', emissiveIntensity: 0, side: THREE.DoubleSide }); add(fl, new THREE.CylinderGeometry(0.16, 0.24, 0.3, 20, 1, true), O.flampM, [0, 1.72, 0], 0, 1, { group: 'flampS' }); }
    const plant = (x, z, s, k) => { add(scene, new THREE.CylinderGeometry(0.16 * s, 0.12 * s, 0.32 * s, 16).translate(0, 0.16 * s, 0), mat(['#e9e9ef', '#c9805a'][k % 2]), [x, FY + 0.002, z], 0, 1, { group: 'pot' + k }); for (let l = 0; l < 6; l++) { const a = l * 1.05; add(scene, new THREE.SphereGeometry(0.16 * s, 10, 8), mat(['#5f9f55', '#6aa85e', '#4f8f4a'][l % 3]), [x + Math.cos(a) * 0.12 * s, FY + (0.45 + (l % 3) * 0.18) * s, z + Math.sin(a) * 0.12 * s], 0, [0.7, 1.4, 0.7], { group: 'leaf' + k }); } };
    plant(Rm.x1 - 0.35, 0.0, 1.4, 0); plant(Rm.x1 - 0.35, 2.0, 1.1, 1); plant(Rm.x0 + 0.35, 2.0, 1.2, 2); plant(2.35, Rm.z0 + 0.35, 1.0, 3);
    const pic = (bg, fg) => canvasTex(160, 128, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.35, h * 0.35); g.lineTo(w * 0.6, h * 0.7); g.lineTo(w * 0.8, h * 0.45); g.lineTo(w, h); g.fill(); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(w * 0.75, h * 0.25, 12, 0, 7); g.fill(); });
    add(scene, box(0.02, 0.7, 0.9), new THREE.MeshLambertMaterial({ map: pic('#cfe6f2', '#7fbf7f') }), [Rm.x0 + 0.012, FY + 1.75, 0.6], 0, 1, { group: 'pic1', cast: false });
    add(scene, box(0.02, 0.76, 0.96), mat('#c9a64a'), [Rm.x0 + 0.006, FY + 1.75, 0.6], 0, 1, { group: 'pic1F', cast: false });
    add(scene, box(0.6, 0.5, 0.02), new THREE.MeshLambertMaterial({ map: pic('#f6e0c8', '#e9a66a') }), [1.2, FY + 1.9, Rm.z1 - 0.012], 0, 1, { group: 'pic2', cast: false });
    O.ceilLampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffe2a0', emissiveIntensity: 0.15 });
    add(scene, new THREE.SphereGeometry(0.2, 18, 10, 0, PI * 2, 0, PI / 2), O.ceilLampM, [0.2, FY + Rm.h - 0.55, 0.1], [PI, 0, 0], 1, { group: 'clamp', cast: false });
    add(scene, new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6), dark, [0.2, FY + Rm.h - 0.3, 0.1], 0, 1, { group: 'clampC' }); }

  // ================= Einzug: Transportbox + Obstschale auf dem Couchtisch, Heu/Kräuter-Bündel =================
  { const B = BOX, Bx = group(scene, [B.x, FY + TABLE.h, B.z], [0, -0.35, 0]); O.box = Bx;
    const pl = mat('#8fc9b3'), pl2 = mat('#6fb39c');
    add(Bx, boxB(B.d, 0.015, B.w), pl2, [0, 0.002, 0], 0, 1, { group: 'box' });
    add(Bx, boxB(B.d, B.h, 0.012), pl, [0, 0.002, -B.w / 2 + 0.006], 0, 1, { group: 'box' }); add(Bx, boxB(B.d, B.h, 0.012), pl, [0, 0.002, B.w / 2 - 0.006], 0, 1, { group: 'box' });
    add(Bx, boxB(0.012, B.h, B.w - 0.024), pl, [-B.d / 2 + 0.006, 0.002, 0], 0, 1, { group: 'box' });
    add(Bx, boxB(B.d + 0.01, 0.02, B.w + 0.01), pl2, [0, B.h + 0.002, 0], 0, 1, { group: 'boxT' });
    add(Bx, new THREE.TorusGeometry(0.05, 0.008, 6, 14, PI), dark, [0, B.h + 0.022, 0], [0, PI / 2, 0], 1, { group: 'boxH' });
    for (let k = 0; k < 4; k++) add(Bx, box(0.004, 0.05, 0.1), dark, [0, B.h * 0.55, -B.w / 2 - 0.001 + (k > 1 ? B.w + 0.002 : 0)], [0, 0, 0], 1, { group: 'boxV', cast: false });
    // Gittertür vorne (+x), klappt auf (Scharnier unten)
    O.boxDoor = group(Bx, [B.d / 2 + 0.002, 0.017, 0]); const dg = group(O.boxDoor, [0, 0, 0]);
    for (let k = 0; k < 6; k++) add(dg, boxB(0.006, B.h - 0.02, 0.006), dark, [0, 0, -B.w / 2 + 0.03 + k * (B.w - 0.06) / 5], 0, 1, { group: 'boxD' });
    for (const y of [0, B.h - 0.026]) add(dg, boxB(0.008, 0.008, B.w - 0.03), dark, [0, y, 0], 0, 1, { group: 'boxD' });
    O.boxDoorG = dg;
    // Obstschale: Apfel, Banane, Trauben, Apfelschnitz (Obst ist falsch)
    O.fruit = group(scene, [TABLE.x + 0.12, FY + TABLE.h, TABLE.z + 0.28]);
    add(O.fruit, new THREE.SphereGeometry(0.13, 22, 12, 0, PI * 2, PI / 2, PI / 2), mat('#e9e9ef', { side: THREE.DoubleSide }), [0, 0.13, 0], 0, [1, 0.55, 1], { group: 'bowl' });
    add(O.fruit, new THREE.SphereGeometry(0.05, 16, 12), mat('#e0574b'), [-0.04, 0.09, 0.02], 0, 1, { group: 'apple' });
    add(O.fruit, new THREE.SphereGeometry(0.047, 16, 12), mat('#9fd07e'), [0.05, 0.085, -0.03], 0, 1, { group: 'apple2' });
    add(O.fruit, new THREE.TorusGeometry(0.07, 0.018, 8, 16, 1.6), mat('#f2d24e'), [0.0, 0.11, 0.05], [PI / 2 - 0.3, 0, 0.6], 1, { group: 'banana' });
    for (let k = 0; k < 7; k++) add(O.fruit, new THREE.SphereGeometry(0.014, 10, 8), mat('#9b7fd0'), [0.04 + (k % 3) * 0.022 - 0.02, 0.1 + Math.floor(k / 3) * 0.018, 0.05 + (k % 2) * 0.015], 0, 1, { group: 'grape' });
    O.slice = add(scene, new THREE.CylinderGeometry(0.03, 0.03, 0.016, 16, 1, false, 0, PI), mat('#f6e6b0'), [BOX.x + 0.27, FY + TABLE.h + 0.01, BOX.z + 0.02], [0, 0.4, PI / 2], 1, { group: 'slice' });
    add(O.slice, new THREE.CylinderGeometry(0.031, 0.031, 0.017, 16, 1, true, 0, PI), mat('#e0574b', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'slice' });
    // Futterbündel: Heu, Kräuter, Zweige (für den Hook „Er frisst Heu, Kräuter und Zweige“)
    O.bundle = group(scene, [TABLE.x - 0.25, FY + TABLE.h, TABLE.z + 0.3]);
    for (let k = 0; k < 14; k++) add(O.bundle, new THREE.CylinderGeometry(0.003, 0.003, 0.16, 4), mat(['#e2cf7a', '#d6bf62', '#ecdc96'][k % 3]), [(k % 5) * 0.012 - 0.03, 0.01 + (k % 3) * 0.006, (k % 4) * 0.012 - 0.02], [PI / 2 + (k % 3) * 0.2, 0, (k % 5) * 0.5], 1, { group: 'hay' + (k % 3), cast: false });
    for (let k = 0; k < 5; k++) add(O.bundle, new THREE.SphereGeometry(0.018, 10, 8), mat(['#5f9f55', '#7fbf7f'][k % 2]), [0.09 + (k % 3) * 0.02, 0.015, -0.03 + k * 0.016], 0, [1, 0.5, 1.4], { group: 'herb' + (k % 2) });
    for (let k = 0; k < 2; k++) add(O.bundle, new THREE.CylinderGeometry(0.005, 0.007, 0.2, 6), mat('#8a6a4a'), [-0.02 + k * 0.03, 0.012, 0.08], [0, 0.3 + k * 0.5, PI / 2], 1, { group: 'twig' }); }

  // ================= Gehege =================
  { const w = G.x1 - G.x0, d = G.z1 - G.z0, gx = (G.x0 + G.x1) / 2, gz = (G.z0 + G.z1) / 2;
    const woodT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#e2c49a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(150,110,60,0.22)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, i * 19 + 4); g.bezierCurveTo(W * 0.3, i * 19 + 10, W * 0.6, i * 19 - 4, W, i * 19 + 6); g.stroke(); } });
    const woodM = mat('#ffffff', { map: woodT }), woodD = mat('#d4b48a');
    // Unterbau: Sockelplatte, zwei Seiten, Mittelwand, Deckplatte, zwei Türen
    O.ub = [];
    O.ub.push(add(scene, boxB(w, 0.05, d), woodD, [gx, FY + 0.002, gz], 0, 1, { group: 'ubB' }));
    for (const s of [-1, 1]) O.ub.push(add(scene, boxB(0.025, G.ub - 0.07, d), woodM, [gx + s * (w / 2 - 0.0125), FY + 0.052, gz], 0, 1, { group: 'ubS' + s }));
    O.ub.push(add(scene, boxB(0.025, G.ub - 0.07, d - 0.03), woodM, [gx, FY + 0.052, gz - 0.015], 0, 1, { group: 'ubM' }));
    O.ub.push(add(scene, boxB(w + 0.01, 0.025, d + 0.01), woodM, [gx, FY + G.ub - 0.025, gz], 0, 1, { group: 'ubT' }));
    O.ubDoors = [-1, 1].map(s => { const g = group(scene, [gx + s * w / 4, FY + 0.06, G.z1 + 0.008]); add(g, boxB(w / 2 - 0.035, G.ub - 0.1, 0.016), woodM, [0, 0, 0], 0, 1, { group: 'ubD' + s }); add(g, boxB(0.012, 0.1, 0.02), mat('#9aa0a8'), [-s * (w / 4 - 0.05), (G.ub - 0.1) / 2 - 0.05, 0.012], 0, 1, { group: 'ubK' + s }); return g; });
    // Glasbecken: Bodenplatte, Kanten (dunkle Profile) + Glanz – Glas filtert keine Farben (Nils 07.12.)
    O.tBase = add(scene, boxB(w - 0.004, 0.02, d - 0.004), mat('#f2efe8'), [gx, FY + G.ub + 0.001, gz], 0, 1, { group: 'tBase' });
    O.glass = []; const edge = mat('#2f333b');
    const gy = FY + G.ub + 0.02, gh = G.gh;
    // 4 senkrechte Eckprofile + 4 obere Profile + Glanzstreifen je Seite (vorne/hinten/links/rechts)
    const sh = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
    for (const [px, pz, rot, len, k] of [[gx, G.z1 - 0.003, 0, w, 0], [gx, G.z0 + 0.003, 0, w, 1], [G.x0 + 0.003, gz, PI / 2, d, 2], [G.x1 - 0.003, gz, PI / 2, d, 3]]) {
      const g = group(scene, [px, gy, pz], [0, rot, 0]);
      add(g, boxB(len - 0.012, 0.014, 0.008), edge, [0, gh - 0.014, 0], 0, 1, { group: 'gE' + k, cast: false });
      add(g, boxB(0.012, gh, 0.012), edge, [-len / 2 + 0.006, 0, 0], 0, 1, { group: 'gE' + k, cast: false });
      const shine = group(g); for (const [o, ww] of [[-0.3, 0.04], [-0.2, 0.016], [0.25, 0.03]]) add(shine, new THREE.PlaneGeometry(ww, gh * 0.8).translate(0, gh * 0.45, 0), sh, [o * len, 0, 0.002], [0, 0, 0.3], 1, { group: 'shine', cast: false, noPass: true });
      g.userData.shine = shine; g.userData.k = k; O.glass.push(g); }
    // Gitteraufsatz: 4 Gitterwände (Alpha-Textur) + Dach, mit Rahmen
    const gt = canvasTex(256, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#5a5f68'; g.lineWidth = 3; for (let x = 4; x <= W; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.moveTo(0, 4); g.lineTo(W, 4); g.moveTo(0, H - 4); g.lineTo(W, H - 4); g.stroke(); });
    const gridM = (rx) => { const t = gt.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(rx, 1); return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }); };
    const ay = gy + gh + 0.004;
    O.grid = []; O.gridShow = true;
    for (const [px, pz, rot, len, k] of [[gx, G.z1 - 0.006, 0, w, 0], [gx, G.z0 + 0.006, 0, w, 1], [G.x0 + 0.006, gz, PI / 2, d, 2], [G.x1 - 0.006, gz, PI / 2, d, 3]]) {
      const g = group(scene, [px, ay, pz], [0, rot, 0]);
      add(g, new THREE.PlaneGeometry(len - 0.02, G.ah - 0.01).translate(0, (G.ah - 0.01) / 2, 0), gridM(len / 0.22), [0, 0, 0], 0, 1, { group: 'grid' + k, cast: false, noPass: true });
      add(g, boxB(0.014, G.ah, 0.014), mat('#5a5f68'), [-len / 2 + 0.007, 0, 0], 0, 1, { group: 'gridP' + k, cast: false });
      g.userData.k = k; O.grid.push(g); }
    O.roof = group(scene, [gx, TOP + 0.006, gz]);
    { const rt = canvasTex(256, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#5a5f68'; g.lineWidth = 3; for (let x = 0; x <= W; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let yy = 0; yy <= H; yy += 12) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); } });
      add(O.roof, new THREE.PlaneGeometry(w - 0.03, d - 0.03).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: rt, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), [0, 0.004, 0], 0, 1, { group: 'roofG', cast: false, noPass: true });
      for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.01, w, 0.02], [0, d / 2 - 0.01, w, 0.02], [-w / 2 + 0.01, 0, 0.02, d - 0.04], [w / 2 - 0.01, 0, 0.02, d - 0.04]]) add(O.roof, boxB(sw, 0.014, sd), mat('#5a5f68'), [px, 0, pz], 0, 1, { group: 'roofF' }); }
    // Plastikhaus (rosa, angenagt) – „kein Plastik“
    O.plastic = group(scene, [G.x1 - 0.25, TB + 0.002, G.z0 + 0.2]);
    { const pm = mat('#f5a8c8'), pm2 = mat('#e98fb4'); add(O.plastic, boxB(0.18, 0.11, 0.14), pm, [0, 0, 0], 0, 1, { group: 'plast' }); add(O.plastic, prismZ(0.2, 0.07, 0.15).rotateY(PI / 2), pm2, [0, 0.11, 0], 0, 1, { group: 'plastR' });
      add(O.plastic, new THREE.CircleGeometry(0.035, 16), mat('#3a2a30'), [0, 0.045, 0.0705], 0, 1, { group: 'plastH', cast: false, noPass: true });
      for (const [x, y] of [[0.07, 0.11], [0.09, 0.08], [-0.08, 0.1]]) add(O.plastic, new THREE.SphereGeometry(0.018, 8, 6), mat('#fbe3ee'), [x, y, 0.06], 0, [1, 0.7, 0.6], { group: 'plastB', cast: false }); }
    // Einstreu: 3 Schichten (hell, Heu-Gemisch, Erde) steigen nacheinander; Vorderseite mit Tunneln
    const ew = w - 2 * G.tw - 0.002, ed = d - 2 * G.tw - 0.002;
    const layerT = (c1, c2, tunnels) => canvasTex(512, 128, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(tunnels ? 11 : 3); for (let i = 0; i < 500; i++) { g.fillStyle = r() < 0.5 ? c2 : 'rgba(255,255,255,0.25)'; g.fillRect(r() * W, r() * H, 3 + r() * 5, 2 + r() * 2); }
      if (tunnels) { g.strokeStyle = 'rgba(60,40,25,0.75)'; g.lineCap = 'round'; g.lineWidth = 22; g.beginPath(); g.moveTo(40, -10); g.bezierCurveTo(90, 60, 160, 40, 220, 80); g.bezierCurveTo(280, 120, 360, 60, 420, 70); g.lineTo(470, -10); g.stroke(); g.beginPath(); g.arc(230, 82, 26, 0, 7); g.fillStyle = 'rgba(60,40,25,0.75)'; g.fill(); } });
    const LC = [['#e9dcc0', '#d8c7a4', 0], ['#d9c58e', '#bfa86a', 1], ['#a87e56', '#8f6a46', 1]];
    O.layers = LC.map(([c1, c2, tun], k) => { const ft = layerT(c1, c2, tun); const top = mat(c1); const side = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft });
      const m = add(scene, boxB(ew - k * 0.0006, 1, ed - k * 0.0006), [side, side, top, top, side, side], [gx, TB + 0.0006 + k * 0.1, gz], 0, [1, 0.001, 1], { group: 'layer' + k, cast: false }); m.userData.y0 = TB + 0.0006 + k * 0.1; return m; });
    O.einTop = add(scene, new THREE.PlaneGeometry(ew - 0.004, ed - 0.004).rotateX(-PI / 2), mat('#ffffff', { map: canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#b08a60'; g.fillRect(0, 0, W, H); const r = rng(5); for (let i = 0; i < 900; i++) { g.fillStyle = ['#bb966a', '#a27e56', '#c4a476', '#b9925f'][i % 4]; const x = r() * W, y = r() * H; g.beginPath(); g.ellipse(x, y, 2 + r() * 3, 1.5 + r() * 2, r() * 3, 0, 7); g.fill(); } }, [3, 2]) }), [gx, EY + 0.001, gz], 0, 1, { group: 'einTop', cast: false });
    // Tunnel-Loch oben + Erdhügel
    O.hole = group(scene, [-0.98, EY + 0.002, -2.22]);
    add(O.hole, new THREE.CircleGeometry(0.045, 18).rotateX(-PI / 2), mat('#3c2818'), [0, 0.001, 0], 0, 1, { group: 'hole', cast: false, noPass: true });
    add(O.hole, new THREE.TorusGeometry(0.055, 0.018, 6, 18), mat('#8f6a46'), [0, 0.004, 0], [PI / 2, 0, 0], [1, 1, 0.6], { group: 'holeR' });
    // Laufrad: Ständer (Fuß + Stange), Rad (Ring + geschlossene Lauffläche + Rückscheibe), Achse
    O.wheelStand = group(scene, [WHEEL.x, EY, WHEEL.z - 0.1]);
    { const sm = mat('#9aa0a8'); add(O.wheelStand, boxB(0.16, 0.012, 0.1), sm, [0, 0.001, 0], 0, 1, { group: 'wStand' }); add(O.wheelStand, boxB(0.025, WHEEL.r + 0.02, 0.025), sm, [0, 0.012, 0], 0, 1, { group: 'wStand' }); }
    O.wheel = group(scene, [WHEEL.x, WHEEL.y, WHEEL.z]); O.wheelSpin = group(O.wheel);
    { const wr = WHEEL.r, wm = mat('#7fb0e6'), wm2 = mat('#6a9fd6');
      O.wheelBack = add(O.wheelSpin, new THREE.CylinderGeometry(wr, wr, 0.008, 40), wm2, [0, 0, -0.056], [PI / 2, 0, 0], 1, { group: 'wBack' });
      O.wheelRim = add(O.wheelSpin, new THREE.CylinderGeometry(wr, wr, 0.11, 48, 1, true), mat('#cfe2f5', { side: THREE.DoubleSide }), [0, 0, 0], [PI / 2, 0, 0], 1, { group: 'wRim' });
      O.wheelLip = add(O.wheelSpin, new THREE.TorusGeometry(wr, 0.007, 8, 48), wm, [0, 0, 0.057], 0, 1, { group: 'wLip' });
      for (let k = 0; k < 6; k++) add(O.wheelSpin, boxB(0.012, wr * 0.9, 0.004), wm, [0, 0, -0.05], [0, 0, k * PI / 3], 1, { group: 'wSpoke', cast: false });
      add(O.wheel, new THREE.CylinderGeometry(0.018, 0.018, 0.05, 14), mat('#5a5f68'), [0, 0, -0.08], [PI / 2, 0, 0], 1, { group: 'wAxle' }); }
    // Sandbad: Tonschale + Sand
    O.bath = group(scene, [BATH.x, EY + 0.002, BATH.z]);
    { const r = BATH.r; const g1 = new THREE.CylinderGeometry(r, r * 0.85, 0.06, 32, 1, true); g1.translate(0, 0.03, 0);
      add(O.bath, g1, mat('#c9744a', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'bath' }); add(O.bath, new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.006, 32), mat('#b8653e'), [0, 0.003, 0], 0, 1, { group: 'bath' });
      add(O.bath, new THREE.TorusGeometry(r, 0.008, 8, 32), mat('#d98456'), [0, 0.06, 0], [PI / 2, 0, 0], 1, { group: 'bathL' }); }
    O.sand = add(O.bath, new THREE.CylinderGeometry(BATH.r * 0.93, BATH.r * 0.86, 1, 32).translate(0, 0.5, 0), mat('#ffffff', { map: canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#f2dfae'; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { g.fillStyle = ['#e6cf94', '#fbefc8'][i % 2]; g.fillRect((i * 37) % W, (i * 71) % H, 2, 2); } }) }), [0, 0.006, 0], 0, [1, 0.001, 1], { group: 'sand', cast: false });
    O.puffs = []; for (let i = 0; i < 10; i++) O.puffs.push(add(scene, new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial({ color: '#f6e6bc', transparent: true, opacity: 0.85 }), [0, 0, 0], 0, 0.01, { group: 'puff', cast: false, noPass: true }));
    // Wasserschale (rot durchgestrichen, „Wasser hilft nicht“) – steht kurz vorne rechts
    O.waterBowl = group(scene, [-0.8, EY + 0.002, -2.0]);
    { const g1 = new THREE.CylinderGeometry(0.06, 0.05, 0.04, 24, 1, true); g1.translate(0, 0.02, 0); add(O.waterBowl, g1, mat('#e9e9ef', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'wbowl' }); add(O.waterBowl, new THREE.CylinderGeometry(0.052, 0.052, 0.004, 24), new THREE.MeshLambertMaterial({ color: '#9fd3ef' }), [0, 0.03, 0], 0, 1, { group: 'wbowlW', cast: false }); }
    // Etage (Brett + 2 Stützen + Rampe) + Schlafhaus (Boden, Wände, Dach, 2 Eingänge)
    O.etage = group(scene, [(ETA.x0 + ETA.x1) / 2, ETA.y, (ETA.z0 + ETA.z1) / 2]);
    { const ew2 = ETA.x1 - ETA.x0, ed2 = ETA.z1 - ETA.z0; O.etaBoard = add(O.etage, boxB(ew2, 0.018, ed2), woodM, [0, 0, 0], 0, 1, { group: 'etaB' });
      O.etaLegs = [-1, 1].map(s => add(scene, boxB(0.03, ETA.y - EY, 0.03), woodD, [(ETA.x0 + ETA.x1) / 2 + s * (ew2 / 2 - 0.03), EY, ETA.z1 - 0.03], 0, 1, { group: 'etaL' + s })); }
    O.ramp = group(scene, [ETA.x0 - 0.005, ETA.y + 0.01, ETA.z1 - 0.06], [0, 0, 0]);
    { const len = Math.hypot(0.3, ETA.y - EY); const rg = boxB(len, 0.012, 0.07); rg.translate(-len / 2, 0, 0); O.rampM = add(O.ramp, rg, woodM, [0, 0, 0], [0, 0, Math.atan2(ETA.y - EY, 0.3)], 1, { group: 'ramp' });
      for (let k = 0; k < 5; k++) add(O.ramp, boxB(0.008, 0.008, 0.07), woodD, [-(k + 0.6) * len / 6 * Math.cos(Math.atan2(ETA.y - EY, 0.3)), -(k + 0.6) * len / 6 * Math.sin(Math.atan2(ETA.y - EY, 0.3)) + 0.012, 0], 0, 1, { group: 'rampS', cast: false }); }
    O.house = group(scene, [(ETA.x0 + ETA.x1) / 2 + 0.03, ETA.y + 0.018, ETA.z0 + 0.12]);
    { const hw = 0.26, hd = 0.2, hh = 0.13; const hm = mat('#ffffff', { map: woodT }), hm2 = mat('#c48a56');
      O.hFloor = add(O.house, boxB(hw, 0.012, hd), hm2, [0, 0.001, 0], 0, 1, { group: 'hFloor' });
      const front = wallGeo(hw, hh, [[0.03, 0.0, 0.1, 0.075], [0.16, 0.0, 0.23, 0.075]], 0.012); front.translate(-hw / 2, 0.012, hd / 2 - 0.012);
      O.hWalls = [add(O.house, front, hm, [0, 0, 0], 0, 1, { group: 'hW' }), add(O.house, boxB(hw, hh, 0.012), hm, [0, 0.012, -hd / 2 + 0.006], 0, 1, { group: 'hW' }),
        add(O.house, boxB(0.012, hh, hd - 0.024), hm, [-hw / 2 + 0.006, 0.012, 0], 0, 1, { group: 'hW' }), add(O.house, boxB(0.012, hh, hd - 0.024), hm, [hw / 2 - 0.006, 0.012, 0], 0, 1, { group: 'hW' })];
      O.hRoof = group(O.house, [0, 0.012 + hh, 0]);
      for (const s of [-1, 1]) add(O.hRoof, boxB(hw + 0.04, 0.012, hd * 0.62), mat('#e0574b'), [0, 0, s * hd * 0.26], [s * 0.5, 0, 0], 1, { group: 'hRoof' });
      // Inneres: Heu-Polster (sieht man durch die Eingänge)
      add(O.house, boxB(hw - 0.03, 0.02, hd - 0.03), mat('#e2cf7a'), [0, 0.014, 0], 0, 1, { group: 'hHay', cast: false }); }
    // Futterecke: Heuraufe (Rahmen, Stäbe, Heu), Äste, Kräuter-Schale
    O.raufe = group(scene, [RAUFE.x - 0.004, EY + 0.12, RAUFE.z]);
    { const rm = mat('#c48a56'), bar = mat('#9aa0a8');
      O.raufeFrame = [add(O.raufe, boxB(0.012, 0.012, 0.24), rm, [-0.006, 0, 0], 0, 1, { group: 'rauF' }), add(O.raufe, boxB(0.012, 0.012, 0.24), rm, [-0.09, 0.2, 0], 0, 1, { group: 'rauF' }),
        add(O.raufe, boxB(0.09, 0.012, 0.012), rm, [-0.045, 0.2, -0.114], 0, 1, { group: 'rauF' }), add(O.raufe, boxB(0.09, 0.012, 0.012), rm, [-0.045, 0.2, 0.114], 0, 1, { group: 'rauF' })];
      O.raufeBars = []; for (let k = 0; k < 7; k++) { const z = -0.1 + k * 0.0333; const len = Math.hypot(0.084, 0.2); const bg = boxB(0.006, len, 0.006); O.raufeBars.push(add(O.raufe, bg, bar, [-0.006, 0.006, z], [0, 0, Math.atan2(0.084, 0.2)], 1, { group: 'rauB' })); }
      O.hay = add(O.raufe, new THREE.SphereGeometry(1, 16, 10), mat('#ffffff', { map: canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#e2cf7a'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(170,140,60,0.6)'; g.lineWidth = 2; const r = rng(4); for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 12); g.stroke(); } }) }), [-0.035, 0.12, 0], 0, [0.034, 0.075, 0.1], { group: 'hay' });
      for (let k = 0; k < 6; k++) add(O.hay, new THREE.CylinderGeometry(0.02, 0.02, 0.6, 4), mat('#d6bf62'), [-0.6 - (k % 2) * 0.2, 0.7 - k * 0.12, -0.8 + k * 0.3], [0, 0, 0.6 + k * 0.2], 1, { group: 'hayS', cast: false }); }
    O.branches = [[-0.7, -2.06, 0.5, 0.28, 0.3], [-0.86, -2.08, -0.7, 0.24, 0.35], [-1.42, -1.8, 0.2, 0.26, 0.3]].map(([x, z, ry, len, lean], k) => { const g = group(scene, [x, EY + 0.004, z], [0, ry, 0]);
      const bm = mat(['#8a6a4a', '#7a5a3c', '#9a7a5a'][k]); const bg = new THREE.CylinderGeometry(0.009, 0.014, len, 8); bg.translate(0, len / 2, 0); const b = add(g, bg, bm, [0, 0, 0], [0, 0, lean], 1, { group: 'branch' + k });
      add(b, new THREE.CylinderGeometry(0.005, 0.007, len * 0.35, 6).translate(0, len * 0.175, 0), bm, [0, len * 0.55, 0], [0, 0, -0.7], 1, { group: 'branch' + k });
      for (let l = 0; l < 3; l++) add(b, new THREE.SphereGeometry(0.014, 8, 6), mat('#7fbf7f'), [0.006, len * (0.7 + l * 0.1), 0], 0, [1, 1.6, 0.5], { group: 'bLeaf', cast: false }); return g; });
    O.herbs = group(scene, [-0.6, EY + 0.002, -1.88]);
    { const g1 = new THREE.CylinderGeometry(0.07, 0.06, 0.035, 22, 1, true); g1.translate(0, 0.0175, 0); add(O.herbs, g1, mat('#c9744a', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'herbP' }); add(O.herbs, new THREE.CylinderGeometry(0.062, 0.062, 0.004, 22), mat('#8f6a46'), [0, 0.03, 0], 0, 1, { group: 'herbE', cast: false });
      O.herbLeaves = []; for (let k = 0; k < 9; k++) { const a = k * 0.7, rr = 0.015 + (k % 3) * 0.015; O.herbLeaves.push(add(O.herbs, new THREE.SphereGeometry(0.016, 10, 8), mat(['#5f9f55', '#7fbf7f', '#6aa85e'][k % 3]), [Math.cos(a) * rr, 0.045 + (k % 2) * 0.012, Math.sin(a) * rr], 0, [1, 1.7, 0.6], { group: 'herb' + (k % 3) })); } } }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8dccb', 0.14 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  // Morgensonne durchs Fenster: Lichtflecken auf den Dielen (keine Lichtquelle, flache Decals 5 mm über dem Boden)
  O.sunPatchM = new THREE.MeshBasicMaterial({ color: '#fff1c8', transparent: true, opacity: 0.32, depthWrite: false });
  for (const [z0, z1] of WINS) add(scene, new THREE.PlaneGeometry(1.5, (z1 - z0) * 0.92).rotateX(-PI / 2), O.sunPatchM, [ROOM.x1 - 1.05, FY + 0.005, (z0 + z1) / 2 - 0.25], [0, 0.18, 0], 1, { group: 'sunP', cast: false, noPass: true });
  O.lampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffd98a', emissiveIntensity: 0 });
  O.lampHeads.forEach(p => addS(statics, new THREE.SphereGeometry(0.24, 12, 8), O.lampM, p, 0, 1, 'lampH', NC));
  mergeStatics(statics);
  O.degu = makeDegu('#a07a52'); scene.add(O.degu);
  O.degu2 = makeDegu('#8a6b4c', true); scene.add(O.degu2);
  return O;
}

// ---------------- Degu (Haupttier, +z = vorne, Körper ~0,14 m + Pinselschwanz) ----------------
// verfeinert gegenüber poll3d.js: Fell-Textur, helle Augenringe, orangefarbene Nagezähne, Pfoten mit Fingern, gegliederte Hinterbeine
export function makeDegu(base = '#a07a52', alt = false) {
  const Gp = { group: alt ? 'deguB' : 'deguA' };
  const ft = furTex(base, alt ? '#7a5c40' : '#8e6c48', alt ? '#9c7a56' : '#b08c62');
  const fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft }), fur2 = mat(alt ? '#76593d' : '#8a6644'), belly = mat(alt ? '#e2cba6' : '#ecdcbc');
  const ear = mat('#8f7a6a'), earIn = mat('#d9a7a0'), eyeM = mat('#16131a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), teeth = mat('#f2a54a'), pinkM = mat('#c99a90');
  const root = new THREE.Group();
  const body = group(root, [0, 0.047, 0]);
  add(body, new THREE.SphereGeometry(1, 26, 18), fur, [0, 0, -0.016], 0, [0.047, 0.044, 0.068], Gp);
  add(body, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.013, 0.004], 0, [0.035, 0.031, 0.052], Gp);
  const neck = group(body, [0, 0.022, 0.042]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 22, 16), fur, [0, 0.006, 0.018], 0, [0.032, 0.03, 0.035], Gp);
  add(head, new THREE.SphereGeometry(1, 16, 12), fur, [0, -0.002, 0.043], 0, [0.02, 0.018, 0.021], Gp);
  add(head, new THREE.SphereGeometry(1, 12, 10), belly, [0, -0.011, 0.044], 0, [0.015, 0.008, 0.017], Gp);
  const nose = add(head, new THREE.SphereGeometry(0.0048, 12, 10), mat('#5a4038'), [0, 0.002, 0.063], 0, 1, Gp);
  const jaw = group(head, [0, -0.012, 0.055]);
  for (const sx of [-1, 1]) add(jaw, boxB(0.0028, 0.0065, 0.002), teeth, [sx * 0.0016, -0.0055, 0.002], 0, 1, { group: 'deguT', cast: false, noPass: true });
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.021, 0.016, 0.034]);
    add(e, new THREE.SphereGeometry(0.0072, 14, 10), eyeM, [0, 0, 0], 0, 1, Gp); add(e, new THREE.SphereGeometry(0.0024, 8, 6), white, [sx * 0.0016, 0.003, 0.0048], 0, 1, { ...Gp, cast: false });
    add(e, new THREE.TorusGeometry(0.008, 0.0014, 6, 18), belly, [0, 0, 0.001], [0, sx * 0.9, 0], 1, { group: 'deguER', cast: false, noPass: true });
    const lid = add(e, new THREE.SphereGeometry(0.0077, 14, 10, 0, PI * 2, 0, PI / 2), fur2, [0, 0, 0], 0, 1, Gp); lid.visible = false; return { e, lid }; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.023, 0.031, 0.008], [0, 0, -sx * 0.4]);
    add(e, new THREE.SphereGeometry(1, 16, 12), ear, [0, 0.012, 0], 0, [0.015, 0.017, 0.004], Gp); add(e, new THREE.SphereGeometry(1, 14, 10), earIn, [0, 0.012, 0.0025], 0, [0.0095, 0.012, 0.002], Gp); return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.0006, 0.0006, 0.038, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.02, 0, 0);
    add(head, wg, mat('#3a3330'), [sx * 0.008, -0.003 + k * 0.004, 0.056], [0, sx * -0.25, (k - 1) * 0.18 * sx], 1, { group: 'deguW', cast: false, noPass: true }); }
  // Vorderpfoten (mit Fingerchen), Hinterbeine (Oberschenkel + Fuß)
  const fronts = [-1, 1].map(sx => { const pw = group(body, [sx * 0.02, -0.02, 0.04]);
    add(pw, new THREE.SphereGeometry(1, 10, 8), fur2, [0, -0.008, 0], 0, [0.007, 0.016, 0.007], Gp);
    const hand = group(pw, [0, -0.024, 0.002]); for (let f = -1; f <= 1; f++) add(hand, new THREE.SphereGeometry(1, 8, 6), pinkM, [f * 0.0028, 0, 0.004], 0, [0.0016, 0.0014, 0.004], Gp);
    pw.userData = { sx, hand }; return pw; });
  const hinds = [-1, 1].map(sx => { const lg = group(body, [sx * 0.03, -0.012, -0.045]);
    add(lg, new THREE.SphereGeometry(1, 12, 10), fur, [0, -0.006, 0], 0, [0.016, 0.022, 0.026], Gp);
    const foot = group(lg, [0, -0.032, 0.004]); add(foot, new THREE.SphereGeometry(1, 10, 8), fur2, [0, 0.002, 0.008], 0, [0.008, 0.004, 0.016], Gp);
    lg.userData = { sx, foot }; return lg; });
  const tail = []; let tp = group(body, [0, -0.018, -0.078]);
  for (let i = 0; i < 9; i++) { const r = 0.0042 * (1 - i / 14); const s = group(tp, [0, 0, i ? -0.014 : 0]); const cg = new THREE.CylinderGeometry(r * 0.9, r, 0.016, 8); cg.rotateX(PI / 2); cg.translate(0, 0, -0.007);
    add(s, cg, fur2, [0, 0, 0], 0, 1, Gp); if (i === 8) add(s, new THREE.SphereGeometry(1, 12, 8), mat('#2f2620'), [0, 0, -0.02], 0, [0.01, 0.01, 0.022], Gp); tail.push(s); tp = s; }
  root.userData = { body, neck, head, nose, jaw, eyes, ears, fronts, hinds, tail };
  return root;
}
// p: { x, y, z, rot, show, tf, walk, run, rear, dig, roll, sniff, look, lookUp, chew, sad, sleep, blink, pitch, groom }
export function poseDegu(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0); S.rotateX(-(p.pitch || 0));
  const walk = p.walk || 0, run = p.run || 0, rear = p.rear || 0, dig = p.dig || 0, roll = p.roll || 0;
  const gait = tf * (run > 0.5 ? 22 : 11), hop = Math.abs(Math.sin(gait)) * (walk * 0.008 + run * 0.012);
  S.rotateZ(roll > 0 ? Math.sin(tf * 9) * 1.1 * roll : 0);
  u.body.position.y = 0.047 + rear * 0.03 + hop - (p.sad || 0) * 0.004;
  u.body.rotation.set(-rear * 0.6 + dig * 0.28 + Math.sin(gait) * 0.08 * (walk + run), 0, 0);
  u.neck.rotation.set((p.headX || 0) + rear * 0.5 - dig * 0.3 - (p.lookUp || 0) + (p.sad || 0) * 0.35 + (p.chew || 0) * 0.15, (p.look || 0) + Math.sin(tf * 1.3) * 0.08 * (1 - walk - run), p.headZ || 0);
  u.nose.scale.setScalar(1 + 0.22 * Math.max(0, Math.sin(tf * 20)) * (p.sniff ?? 1));
  u.jaw.position.y = -0.012 - (p.chew || 0) * Math.max(0, Math.sin(tf * 18)) * 0.003;
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 2.6 + k * 1.9)) ** 8 * 0.4 + (p.sad || 0) * 0.9; e.rotation.z = -(k ? 1 : -1) * (0.4 + (p.sad || 0) * 0.5); });
  u.fronts.forEach(pw => { const { sx } = pw.userData;
    const sw = Math.sin(gait + (sx > 0 ? 0 : PI)) * (walk * 0.6 + run * 0.9) + dig * Math.sin(tf * 24 + (sx > 0 ? 0 : PI)) * 0.9 + (p.groom || 0) * (0.9 + Math.sin(tf * 14 + sx) * 0.3);
    pw.rotation.set(-sw * 0.7 - rear * 0.9, 0, 0); pw.position.y = -0.02 + rear * 0.012; });
  u.hinds.forEach(lg => { const { sx } = lg.userData; lg.rotation.set(Math.sin(gait + PI / 2) * (walk * 0.5 + run * 0.9) + rear * 0.6 - dig * 0.2, 0, 0); });
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 1.6 - i * 0.5) * 0.1 + Math.sin(gait - i * 0.6) * 0.08 * (walk + run); s.rotation.x = i < 2 ? 0.3 - rear * 0.4 : -0.04; });
  const shut = Math.max(p.sleep || 0, Math.sin(tf * 1.05 + (p.seed || 0)) > 0.985 ? 1 : 0);
  u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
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
