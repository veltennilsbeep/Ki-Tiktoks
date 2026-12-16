// Tier-Doku #19 – Rennmaus: Wohnstube in einem Holzhaus (Chalet) in einem verschneiten Bergdorf.
// Innen: Blockbohlen-Wände (honigfarben), Holzdecke mit Balken, Dielen, drei Sprossenfenster zum Dorf (+x),
// schwarzer Schwedenofen mit Rohr + Holzstapel, grünes Sofa, roter Teppich mit Couchtisch (Gitterkäfig + Transportbox),
// Regal, Kuckucksuhr, Pflanzen. An der Rückwand (−z) entsteht das Glasgehege (Unterschrank, Glas, Gitteraufsatz).
// Außen: Schnee, geräumte Straßen im Raster, Chalets mit Balkonen und Schneedächern rundherum, Tannen,
// Kirche mit Zwiebelturm, Wald-Ring, Berge mit Schneegipfeln. Tag → Abend (erleuchtete Fenster).
// Einheiten = Meter. Zimmerboden y = FY.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prismZ(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
  const uv = g.attributes.uv, g0 = g.groups[0]; for (let i = g0.start; i < g0.start + g0.count; i++) uv.setXY(i, (uv.getX(i) + w / 2) / w, uv.getY(i) / h); return g; }
function wallGeo(w, h, holes, t) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
  holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); }
const PI = Math.PI;
export const FY = 0.6;                                     // Stubenboden (Erdgeschoss auf Steinsockel)
export const ROOM = { x0: -2.7, x1: 2.7, z0: -2.4, z1: 2.4, h: 2.5 };
export const WINS = [[-1.8, -1.0], [-0.4, 0.4], [1.0, 1.8]];
export const WY = [FY + 0.85, FY + 2.0];
export const FRONT = ROOM.x1 + 0.25;
// Glasgehege an der Rückwand: Unterschrank 0,75 m, Glasbecken 0,55 m, Gitteraufsatz 0,35 m
export const G = { x0: -1.35, x1: 0.0, z0: -2.37, z1: -1.7, cab: 0.75, glass: 0.55, grid: 0.35, tw: 0.006 };
export const TB = FY + G.cab + 0.02;                        // Beckenboden innen
export const TF0 = TB + 0.022;                              // dünne Einstreu vor der Buddelschicht
export const SURF = TB + 0.40;                              // Oberfläche Buddelschicht (40 cm)
export const GT = TB + G.glass;                             // Oberkante Glas
export const TOP = GT + G.grid;                             // Dach des Aufsatzes
export const GI = { x0: G.x0 + 0.012, x1: G.x1 - 0.012, z0: G.z0 + 0.012, z1: G.z1 - 0.012 };
export const SLAB = 0.1;                                    // Tiefe der vorderen Streu-Scheibe mit den Gängen
export const SAND = { x: -0.85, z: -2.2, r: 0.085 };         // Sandbad
export const GNAW = { x: -1.2, z: -2.25 };                  // Nage-Ecke hinten links
export const RACK = { x: -0.4, z: GI.z0, y: SURF + 0.06 };  // Heuraufe an der Rückscheibe
export const HAY = { x: -0.4, z: -2.24 };                    // Heuhaufen mit Körnern unter der Raufe
export const HOUSE = { x: -0.3, w: 0.2, d: 0.15, h: 0.11 }; // Schlafhaus vorne rechts an der Scheibe
HOUSE.z = GI.z1 - 0.006 - HOUSE.d / 2;
export const CART = { x: -0.6, z: -2.15 };                 // Karton, aus dem der Bruder kommt
export const TABLE = { x: 0.55, z: -0.15, w: 1.1, d: 0.62, h: 0.45 };
export const TT = FY + TABLE.h + 0.03;                       // Tischplatte oben
export const CAGE = { x: 0.68, z: -0.2, w: 0.46, d: 0.3, h: 0.3 };
export const BOX = { x: 0.2, z: -0.08, w: 0.22, d: 0.3, h: 0.17 };
export const RUG = { x0: -0.6, x1: 1.7, z0: -1.1, z1: 0.8 };
export const BLOCKS = [];
// Gänge an der Scheibe (Schnitt durch die Buddelschicht), Koordinaten in Becken-x / Höhe über TB
export const TUN = [[-0.95, 0.40], [-0.93, 0.3], [-0.84, 0.22], [-0.7, 0.19], [-0.56, 0.16], [-0.44, 0.1], [-0.3, 0.085], [-0.2, 0.12], [-0.15, 0.22], [-0.13, 0.32], [-0.12, 0.40]];
export const TUN_N = [0, 4, 8, 11];                           // Punkte je Gang-Stufe (eine durchgehende Röhre, wächst)

// ---------- Texturen ----------
const PLASTER = ['#f4efe6', '#f2e6d6', '#eef0ea', '#f6ead8'];
const WOOD = ['#a8723f', '#94602f', '#b8844c', '#8a5a34', '#9c6a3c'];
const SHUT = ['#3f7a52', '#b8483c', '#3f6a9a', '#3f7a52', '#7a4a2a'];
function chaletFacade(g, w, h, floors, ci, mode) {
  const fh = h / floors, cols = 3, cw = w / cols;
  if (mode === 'lit') { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }
  for (let f = 0; f < floors; f++) {
    const y0 = f * fh, ground = f === floors - 1;
    if (mode !== 'lit') {
      if (ground) { g.fillStyle = PLASTER[ci % 4]; g.fillRect(0, y0, w, fh); }
      else { g.fillStyle = WOOD[ci % 5]; g.fillRect(0, y0, w, fh); g.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = y0; y < y0 + fh; y += 14) g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = y0 + 5; y < y0 + fh; y += 14) g.fillRect(0, y, w, 2); }
    }
    for (let c = 0; c < cols; c++) {
      const x = c * cw + cw * 0.3, y = y0 + fh * 0.24, ww = cw * 0.4, hh = fh * 0.46, on = (f * 3 + c * 5 + floors + ci) % 4 !== 1;
      if (ground && c === 1) { if (mode === 'lit') { if (on) { g.fillStyle = '#ffc860'; g.fillRect(x + 6, y0 + fh * 0.32, ww - 12, fh * 0.16); } continue; }
        g.fillStyle = '#6a4428'; g.fillRect(x - 2, y0 + fh * 0.2, ww + 4, fh * 0.8); g.fillStyle = '#7e5232'; g.fillRect(x + 4, y0 + fh * 0.26, ww - 8, fh * 0.74); g.fillStyle = mode === 'eve' ? '#2c3552' : '#a8cde4'; g.fillRect(x + 6, y0 + fh * 0.32, ww - 12, fh * 0.16); continue; }
      if (mode === 'lit') { if (on) { g.fillStyle = '#ffc860'; g.fillRect(x, y, ww, hh); } continue; }
      g.fillStyle = SHUT[ci % 5]; g.fillRect(x - ww * 0.42, y - 2, ww * 0.38, hh + 4); g.fillRect(x + ww * 1.04, y - 2, ww * 0.38, hh + 4);
      g.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 1; k < 5; k++) { g.fillRect(x - ww * 0.42, y + k * hh / 5, ww * 0.38, 2); g.fillRect(x + ww * 1.04, y + k * hh / 5, ww * 0.38, 2); }
      g.fillStyle = '#ffffff'; g.fillRect(x - 4, y - 4, ww + 8, hh + 8); g.fillStyle = mode === 'eve' ? '#2c3552' : '#9cc6e2'; g.fillRect(x, y, ww, hh);
      g.fillStyle = '#ffffff'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh / 2 - 2, ww, 4);
      if (!ground) { g.fillStyle = '#ffffff'; g.fillRect(x - 6, y + hh + 4, ww + 12, 6); }   // Schnee auf dem Sims
    }
  }
}
const facadeTex = (floors, ci, mode) => canvasTex(256, 128 * floors, (g, w, h) => chaletFacade(g, w, h, floors, ci, mode));
const gableTex = (ci) => canvasTex(256, 128, (g, w, h) => { g.fillStyle = WOOD[ci % 5]; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = 0; x < w; x += 12) g.fillRect(x, 0, 3, h);
  g.fillStyle = '#ffffff'; g.fillRect(w / 2 - 18, h * 0.55, 36, 32); g.fillStyle = '#9cc6e2'; g.fillRect(w / 2 - 14, h * 0.55 + 4, 28, 24); });
const snowRoofTex = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#f7fafd'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 120; i++) { g.fillStyle = r() < 0.5 ? 'rgba(200,215,235,0.35)' : 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 10, 2 + r() * 3, 0, 0, 7); g.fill(); } });
export const furTex = (base, dark, light, seed = 7) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let i = 0; i < 1200; i++) { g.fillStyle = r() < 0.5 ? dark : light; const x = r() * w, y = r() * h; g.fillRect(x, y, 2, 5 + r() * 4); } });
const beddingTex = (seed = 5) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#ead9b0'; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#dcc48e', '#f6ead0', '#cdb27a', '#f0dfb8'][i % 4]; g.save(); g.translate(r() * W, r() * H); g.rotate(r() * PI); g.fillRect(-7, -2, 14, 4); g.restore(); }
  g.strokeStyle = 'rgba(190,160,60,0.9)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, a = r() * PI; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14 + 6, x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.stroke(); } });
// Querschnitt der Streu an der Scheibe: Schichten aus Spänen und Heu
const layerTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#e2cd9c'; g.fillRect(0, 0, W, H); const r = rng(12);
  for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? 'rgba(200,170,100,0.35)' : 'rgba(255,245,220,0.35)'; g.fillRect(0, k * 37 + r() * 8, W, 14 + r() * 10); }
  for (let i = 0; i < 700; i++) { g.fillStyle = ['#d2b880', '#f2e4c4', '#c4a468', '#ecd9ae'][i % 4]; g.save(); g.translate(r() * W, r() * H); g.rotate((r() - 0.5) * 0.8); g.fillRect(-6, -1.5, 12, 3); g.restore(); }
  g.strokeStyle = 'rgba(185,150,50,0.85)'; g.lineWidth = 2; for (let i = 0; i < 50; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 24 + r() * 16, y + (r() - 0.5) * 8); g.stroke(); } });

export function buildWorld(scene) {
  const O = { litMats: [] };
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');

  // ================= Boden: Schnee, geräumte Straßen =================
  const snowT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#eef3f9'; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(205,218,236,0.45)' : 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(r() * w, r() * h, 8 + r() * 18, 3 + r() * 6, r() * PI, 0, 7); g.fill(); } }, [180, 180]);
  add(scene, new THREE.PlaneGeometry(1400, 1400), mat('#ffffff', { map: snowT }), [0, 0, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'ground', noPass: true });
  const roadT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#b9c0cb'; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(120,130,145,0.18)'; g.fillRect(r() * w, r() * h, 10 + r() * 20, 2); } });
  const roadM = mat('#ffffff', { map: roadT });
  const SP = 18, N = 7;
  for (let i = -N; i <= N - 1; i++) { const c = i * SP + 9;
    add(scene, new THREE.PlaneGeometry(5, 2 * N * SP + 10).rotateX(-PI / 2), roadM, [c, 0.012, 0], 0, 1, { cast: false, group: 'roadX', noPass: true });
    add(scene, new THREE.PlaneGeometry(2 * N * SP + 10, 5).rotateX(-PI / 2), roadM, [0, 0.016, c], 0, 1, { cast: false, group: 'roadZ', noPass: true }); }
  // Schneewälle an den Straßenrändern (niedrige, runde Wälle, nicht koplanar)
  const bankM = mat('#f4f8fc');

  // ================= Chalets =================
  const snowRoofM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: snowRoofTex() });
  const FM = new Map();
  const facM = (ci, floors) => { const key = ci + '|' + floors; if (FM.has(key)) return FM.get(key);
    const ft = facadeTex(floors, ci, 'day'), lt = facadeTex(floors, ci, 'lit');
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0 }); O.litMats.push(fm);
    fm.userData = { day: ft, eve: facadeTex(floors, ci, 'eve') };
    const side = new THREE.MeshLambertMaterial({ color: '#ffffff', map: facadeTex(floors, ci + 2, 'day'), emissive: '#ffffff', emissiveMap: facadeTex(floors, ci + 2, 'lit'), emissiveIntensity: 0 }); O.litMats.push(side);
    side.userData = { day: side.map, eve: facadeTex(floors, ci + 2, 'eve') };
    const gm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: gableTex(ci) });
    const r = { fm, side, gm, wood: mat(WOOD[(ci + 1) % 5]), base: mat('#a9a49c') }; FM.set(key, r); return r; };
  let hi = 0;
  // Chalet: Front (Giebel) zeigt nach lokal +x. (cx, cz) = Hausmitte, w Breite (z), d Tiefe (x)
  const chalet = (cx, cz, ang, w, d, floors, ci, key) => {
    const fh = 2.8, H = floors * fh, M = facM(ci, floors);
    const gp = group(statics, [cx, 0, cz], [0, ang, 0]);
    addS(gp, boxB(d + 0.2, 0.5, w + 0.2), M.base, [0, 0, 0], 0, 1, key + 'b', NC);                                   // Steinsockel
    addS(gp, boxB(d, H, w), [M.fm, M.fm, M.side, M.side, M.side, M.side], [0, 0.5, 0], 0, 1, key, NC);
    const rh = w * 0.42; const pg = prismZ(w + 1.4, rh, d + 1.2); pg.rotateY(PI / 2);
    addS(gp, pg, [M.gm, snowRoofM], [0, 0.5 + H + 0.02, 0], 0, 1, key + 'r', NC);
    // Balkon im Obergeschoss vorne: Boden + Brüstung aus Brettern, vor der Fassade
    if (floors >= 2) { addS(gp, boxB(0.9, 0.08, w * 0.8), M.wood, [d / 2 + 0.46, 0.5 + fh, 0], 0, 1, key + 'k', NC);
      addS(gp, boxB(0.06, 0.95, w * 0.8), M.wood, [d / 2 + 0.88, 0.5 + fh + 0.08, 0], 0, 1, key + 'k', NC);
      for (const s of [-1, 1]) addS(gp, boxB(0.84, 0.95, 0.06), M.wood, [d / 2 + 0.47, 0.5 + fh + 0.08, s * (w * 0.4 - 0.03)], 0, 1, key + 'k', NC); }
    // Kamin mit Schneehaube
    addS(gp, boxB(0.6, 1.6, 0.6), mat('#8f8a84'), [-d * 0.2, 0.5 + H + rh * 0.4, w * 0.22], 0, 1, key + 'c', NC);
    addS(gp, boxB(0.72, 0.14, 0.72), bankM, [-d * 0.2, 0.5 + H + rh * 0.4 + 1.6, w * 0.22], 0, 1, key + 'c', NC);
    hi++; return gp; };
  const crownM = ['#3f6f52', '#467a58', '#3a6a4c'].map(c => mat(c)), trunkM = mat('#6a4a30'), capM = mat('#f6f9fc');
  const pine = (x, z, s, k) => { addS(statics, new THREE.CylinderGeometry(0.15 * s, 0.22 * s, 1.2 * s, 8), trunkM, [x, 0.6 * s, z], 0, 1, 'trunk', NC);
    for (let l = 0; l < 3; l++) { const r = (1.6 - l * 0.42) * s, h = (2.0 - l * 0.3) * s, y = (1.0 + l * 1.15) * s;
      addS(statics, new THREE.ConeGeometry(r, h, 9).translate(0, h / 2, 0), crownM[(k + l) % 3], [x, y, z], [0, k * 0.7, 0], 1, 'pine' + ((k + l) % 3), NC);
      addS(statics, new THREE.ConeGeometry(r * 0.55, h * 0.45, 9).translate(0, h * 0.55 + h * 0.225, 0), capM, [x, y + 0.01, z], [0, k * 0.7 + 0.3, 0], 1, 'pcap', NC); } };
  // Dorf im Raster: je Grundstück (18 m) ein Chalet, Ausrichtung zur nächsten Straße, Tannen in den Lücken
  const R = rng(21);
  for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
    const cx = i * SP, cz = j * SP;
    if (i === 0 && j === 0) continue;                                 // unser Grundstück
    if (i === 2 && j === -1) continue;                                // Kirche
    const ci = (i * 7 + j * 3 + 40) % 5, fl = 2 + ((i * 5 + j * 11 + 70) % 4 === 0 ? 1 : 0), ang = [0, PI / 2, PI, -PI / 2][(i * 3 + j * 5 + 40) % 4];
    const near = Math.abs(i) <= 1 && Math.abs(j) <= 1;
    chalet(cx + (R() - 0.5) * 1.5, cz + (R() - 0.5) * 1.5, ang, 8 + R() * 1.5, 9 + R() * 2, fl, ci, near ? 'n' + hi : 'h' + ((i + j + 20) % 5));
    BLOCKS.push([cx - 6, cx + 6, 0, 12, cz - 6, cz + 6]);
    for (let t = 0; t < 2; t++) { const a = R() * PI * 2; pine(cx + Math.cos(a) * 6.3, cz + Math.sin(a) * 6.3, 0.9 + R() * 0.6, (i + j + t + 20) % 3); }
  }
  // Kirche mit Zwiebelturm
  { const ch = group(statics, [2 * SP, 0, -SP]); const wm = mat('#f2efe8');
    addS(ch, boxB(13, 8, 8), wm, [0, 0, 0], 0, 1, 'church', NC); addS(ch, prismZ(9.2, 4.5, 13.6).rotateY(PI / 2), [mat('#f2efe8'), snowRoofM], [0, 8, 0], 0, 1, 'churchR', NC);
    addS(ch, boxB(4, 20, 4), wm, [-7.5, 0, 0], 0, 1, 'tower', NC); addS(ch, new THREE.SphereGeometry(2.6, 16, 12), mat('#6a8a5a'), [-7.5, 22, 0], 0, [1, 1.15, 1], 'onion', NC);
    addS(ch, new THREE.ConeGeometry(1.2, 4, 12).translate(0, 2, 0), mat('#6a8a5a'), [-7.5, 24.4, 0], 0, 1, 'onionT', NC); addS(ch, box(0.15, 1.6, 0.15), mat('#c9a64a'), [-7.5, 29, 0], 0, 1, 'cross', NC);
    addS(ch, new THREE.CylinderGeometry(1.0, 1.0, 0.12, 20), mat('#ffffff'), [-9.56, 16.5, 0], [0, 0, PI / 2], 1, 'clock', NC); }
  // Wald-Ring + Berge mit Schneegipfeln
  for (let a = 0; a < 220; a++) { const ang = a / 220 * PI * 2 + (a % 3) * 0.004, r = 140 + (a % 5) * 9 + ((a * 7) % 11); pine(Math.cos(ang) * r, Math.sin(ang) * r, 2.4 + (a % 4) * 0.5, a % 3); }
  const mtM = ['#8f9cb4', '#9aa6bc', '#8594ac'].map(c => mat(c));
  for (let a = 0; a < 26; a++) { const ang = a / 26 * PI * 2 + 0.1, r = 480 + (a % 3) * 60, h = 170 + ((a * 37) % 5) * 40, rad = 150 + (a % 4) * 30, x = Math.cos(ang) * r, z = Math.sin(ang) * r;
    addS(statics, new THREE.ConeGeometry(rad, h, 7).translate(0, h / 2, 0), mtM[a % 3], [x, 0, z], [0, a, 0], 1, 'mt' + (a % 3), NC);
    addS(statics, new THREE.ConeGeometry(rad * 0.36, h * 0.36, 7).translate(0, h * 0.82, 0), capM, [x, 0.5, z], [0, a, 0], 1, 'mtc', NC); }

  // ================= Unser Chalet (Hülle, innen ausgeblendet) + Garten =================
  { const M = facM(1, 2); O.shell = group(scene); O.shell.userData.lineGroup = 'shell';
    const w = 7.6, d = 8.4, H = 2 * 2.8;
    add(O.shell, boxB(d + 0.2, FY, w + 0.2), M.base, [FRONT - d / 2 + 0.02, 0, 0], 0, 1, { group: 'shellB', cast: false });
    add(O.shell, boxB(d, H, w), [M.fm, M.fm, M.side, M.side, M.side, M.side], [FRONT - d / 2 + 0.02, FY - 0.1, 0], 0, 1, { group: 'shell', cast: false });
    const pg = prismZ(w + 1.4, w * 0.42, d + 1.2); pg.rotateY(PI / 2); add(O.shell, pg, [M.gm, snowRoofM], [FRONT - d / 2, FY - 0.1 + H + 0.02, 0], 0, 1, { group: 'shellR', cast: false });
    add(O.shell, boxB(0.9, 0.08, w * 0.8), M.wood, [FRONT + 0.46, FY - 0.1 + 2.8, 0], 0, 1, { group: 'shellK', cast: false });
    add(O.shell, boxB(0.06, 0.95, w * 0.8), M.wood, [FRONT + 0.88, FY - 0.1 + 2.88, 0], 0, 1, { group: 'shellK', cast: false });
    BLOCKS.push([FRONT - 9, FRONT, 0, 10, -4, 4]); }
  { // Garten vorne: Zaun, Schneemann, Schlitten, Weg, Tannen
    const fm = mat('#8a5a34'), x0 = FRONT + 0.5, x1 = 6.3;
    for (const s of [-1, 1]) for (let k = 0; k <= 9; k++) addS(statics, boxB(0.1, 0.9, 0.1), fm, [x0 + k * (x1 - x0) / 9, 0, s * 6.2], 0, 1, 'fence', NC);
    for (const s of [-1, 1]) for (const y of [0.35, 0.7]) addS(statics, boxB(x1 - x0, 0.08, 0.05), fm, [(x0 + x1) / 2, y, s * 6.2 + 0.08], 0, 1, 'fenceR', NC);
    for (let k = 0; k <= 12; k++) { if (Math.abs(k - 6) <= 1) continue; addS(statics, boxB(0.1, 0.9, 0.1), fm, [x1, 0, -6.2 + k * 12.4 / 12], 0, 1, 'fence', NC); }
    addS(statics, boxB(x1 - FRONT, 0.03, 1.4), mat('#c4b8a8'), [(FRONT + x1) / 2, 0.02, 0], 0, 1, 'path', NC);
    const sm = mat('#fbfdff'); const S = group(statics, [5.0, 0, -3.0]);
    addS(S, new THREE.SphereGeometry(0.55, 18, 14), sm, [0, 0.5, 0], 0, 1, 'snowman', NC); addS(S, new THREE.SphereGeometry(0.4, 18, 14), sm, [0, 1.25, 0], 0, 1, 'snowman', NC); addS(S, new THREE.SphereGeometry(0.28, 18, 14), sm, [0, 1.8, 0], 0, 1, 'snowman', NC);
    addS(S, new THREE.ConeGeometry(0.06, 0.3, 10).rotateZ(-PI / 2), mat('#f28a3a'), [0.38, 1.8, 0], 0, 1, 'snNose', NC);
    addS(S, new THREE.CylinderGeometry(0.2, 0.22, 0.3, 14), dark, [0, 2.13, 0], 0, 1, 'snHat', NC); addS(S, new THREE.TorusGeometry(0.3, 0.06, 8, 18), mat('#d84a3c'), [0, 1.55, 0], [PI / 2, 0, 0], 1, 'snScarf', NC);
    for (const z of [-0.09, 0.09]) addS(S, new THREE.SphereGeometry(0.035, 8, 6), dark, [0.25, 1.88, z], 0, 1, 'snEye', NC);
    const sl = group(statics, [4.6, 0, 2.6], [0, 0.4, 0]); addS(sl, boxB(1.0, 0.06, 0.4), mat('#c0583c'), [0, 0.22, 0], 0, 1, 'sled', NC);
    for (const s of [-1, 1]) addS(sl, boxB(1.1, 0.04, 0.04), dark, [0, 0.03, s * 0.17], 0, 1, 'sledR', NC), addS(sl, boxB(0.05, 0.2, 0.05), dark, [0.3, 0.03, s * 0.17], 0, 1, 'sledR', NC), addS(sl, boxB(0.05, 0.2, 0.05), dark, [-0.3, 0.03, s * 0.17], 0, 1, 'sledR', NC);
    pine(5.4, 4.6, 1.3, 0); pine(5.6, -5.0, 1.1, 1); pine(-4.5, 5.2, 1.5, 2); pine(-4.8, -5.4, 1.3, 0); }
  // Laternen an den Straßen
  O.lampHeads = [];
  for (let i = -3; i <= 3; i++) for (const zz of [-1, 1]) { const x = 9 + zz * 2.9, z = i * SP + 4.5; addS(statics, new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8), dark, [x, 1.8, z], 0, 1, 'lamp', NC); addS(statics, boxB(0.36, 0.5, 0.36), dark, [x, 3.6, z], 0, 1, 'lampB', NC); O.lampHeads.push([x, 3.85, z]); }
  for (let i = -3; i <= 3; i++) { const x = i * SP + 4.5, z = 9 + 2.9; addS(statics, new THREE.CylinderGeometry(0.06, 0.09, 3.6, 8), dark, [x, 1.8, z], 0, 1, 'lamp', NC); addS(statics, boxB(0.36, 0.5, 0.36), dark, [x, 3.6, z], 0, 1, 'lampB', NC); O.lampHeads.push([x, 3.85, z]); }
  // ein paar geparkte Autos mit Schneehaube
  const car = (x, z, r, c) => { const cg = group(statics, [x, 0, z], [0, r, 0]); addS(cg, boxB(4.0, 0.8, 1.8), mat(c), [0, 0.3, 0], 0, 1, 'car', NC); addS(cg, boxB(2.2, 0.62, 1.6), mat('#3a4456'), [-0.2, 1.1, 0], 0, 1, 'carW', NC); addS(cg, boxB(2.3, 0.14, 1.7), capM, [-0.2, 1.72, 0], 0, 1, 'carS', NC);
    for (const [wx, wz] of [[-1.3, -0.9], [1.3, -0.9], [-1.3, 0.9], [1.3, 0.9]]) addS(cg, new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14).rotateX(PI / 2), dark, [wx, 0.36, wz], 0, 1, 'carT', NC); };
  car(11.0, -7.5, PI / 2, '#c0583c'); car(11.0, 13.5, PI / 2, '#3f6a9a'); car(-13.5, 11.0, 0, '#e2c04e');

  // ================= Wohnstube innen (Blockhaus) =================
  { const Rm = ROOM, t = 0.25;
    const logT = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { const y = i * 32; const gr = g.createLinearGradient(0, y, 0, y + 32); gr.addColorStop(0, '#c98e52'); gr.addColorStop(0.45, '#e2ad6e'); gr.addColorStop(1, '#b77c44'); g.fillStyle = gr; g.fillRect(0, y, w, 32); g.fillStyle = 'rgba(90,50,20,0.55)'; g.fillRect(0, y + 30, w, 2); }
      const r = rng(3); g.fillStyle = 'rgba(120,70,30,0.35)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * w, Math.floor(r() * 8) * 32 + 16, 5 + r() * 4, 3, 0, 0, 7); g.fill(); } }, [4, 3]);
    const wallM = mat('#ffffff', { map: logT });
    const planks = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = ['#c9935e', '#b98252', '#d3a06a', '#c08a56'][i % 4]; g.fillRect(i * w / 6, 0, w / 6, h); } g.fillStyle = 'rgba(0,0,0,0.14)'; for (let i = 0; i < 6; i++) { g.fillRect(i * w / 6, 0, 3, h); g.fillRect(i * w / 6, ((i * 97) % 200) + 20, w / 6, 3); } }, [3, 3]);
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#ffffff', { map: planks }), [0, FY, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
    const ceilT = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#d9a96e', '#cf9e62'][i % 2]; g.fillRect(i * w / 8, 0, w / 8, h); } g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 8; i++) g.fillRect(i * w / 8, 0, 2, h); }, [3, 3]);
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#ffffff', { map: ceilT }), [0, FY + Rm.h, 0], [PI / 2, 0, 0], 1, { cast: false, group: 'ceil' });
    const L = Rm.z1 - Rm.z0 + 2 * t, H = Rm.h + 0.02;
    { const g = wallGeo(L, H, WINS.map(([a, b]) => [a - Rm.z0 + t, WY[0] - FY, b - Rm.z0 + t, WY[1] - FY]), t); g.rotateY(-PI / 2); g.translate(Rm.x1 + t, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallE' }); }
    { const g = wallGeo(L, H, [], t); g.rotateY(-PI / 2); g.translate(Rm.x0, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallW' }); }
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z0 - t / 2], 0, 1, { group: 'wallN' });
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z1 + t / 2], 0, 1, { group: 'wallS' });
    // Eckpfosten (Blockhaus-Ecken) + Deckenbalken
    const beamM = mat('#7a4e2c');
    for (const [x, z, k] of [[Rm.x0 + 0.06, Rm.z0 + 0.06, 0], [Rm.x1 - 0.06, Rm.z0 + 0.06, 1], [Rm.x0 + 0.06, Rm.z1 - 0.06, 2], [Rm.x1 - 0.06, Rm.z1 - 0.06, 3]]) add(scene, boxB(0.12, Rm.h - 0.02, 0.12), beamM, [x, FY + 0.005, z], 0, 1, { group: 'post' + k, cast: false });
    for (let k = 0; k < 4; k++) add(scene, boxB(0.18, 0.2, Rm.z1 - Rm.z0 - 0.004), beamM, [-1.95 + k * 1.3, FY + Rm.h - 0.2 - k * 0.0015, 0], 0, 1, { group: 'cbeam' + k, cast: false });
    for (const [z, k] of [[Rm.z0 + 0.012 + 0.01, 'N'], [Rm.z1 - 0.034, 'S']]) add(scene, boxB(Rm.x1 - Rm.x0 - 0.26, 0.1, 0.024), mat('#7a4e2c'), [0, FY, z], 0, 1, { group: 'skirt' + k, cast: false });
    // Fenster: Rahmen mit Sprossen, Fensterbank, Glanz, rot-weiß karierte Vorhänge, Schnee auf dem Außensims
    const wf = mat('#ffffff');
    const check = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(200,60,50,0.75)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 16, 0, 8, h); g.fillRect(0, i * 16, w, 8); } }, [2, 6]);
    for (const [z0, z1] of WINS) { const zc = (z0 + z1) / 2, wz = z1 - z0, wh = WY[1] - WY[0];
      for (const [y, h] of [[WY[0], 0.06], [WY[1] - 0.06, 0.06], [WY[0] + wh * 0.5 - 0.025, 0.05]]) add(scene, boxB(0.07, h, wz), wf, [Rm.x1 + 0.13, y, zc], 0, 1, { group: 'winF' });
      for (const z of [z0 + 0.03, zc, z1 - 0.03]) add(scene, boxB(0.07, wh - 0.12, 0.05), wf, [Rm.x1 + 0.13, WY[0] + 0.06, z], 0, 1, { group: 'winF' });
      add(scene, boxB(0.34, 0.045, wz + 0.16), mat('#8a5a34'), [Rm.x1 - 0.03, WY[0] - 0.045, zc], 0, 1, { group: 'winB' });
      add(scene, boxB(0.28, 0.07, wz + 0.1), capM, [Rm.x1 + 0.4, WY[0] - 0.07, zc], 0, 1, { group: 'winSnow', cast: false });
      const shineW = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
      for (const [o, ww] of [[0.15, 0.05], [0.24, 0.02], [0.7, 0.04]]) add(scene, new THREE.PlaneGeometry(ww, wh * 0.6), shineW, [Rm.x1 + 0.135, (WY[0] + WY[1]) / 2, z0 + o * wz], [0, PI / 2, 0.3], 1, { group: 'winS', cast: false, noPass: true });
      for (const z of [z0 - 0.13, z1 + 0.13]) add(scene, new THREE.BoxGeometry(0.06, 2.0, 0.22).translate(0, -1.0, 0), mat('#ffffff', { map: check }), [Rm.x1 - 0.1, FY + 2.32, z], 0, 1, { group: 'curtain' + (z > zc ? 'b' : 'a') });
      add(scene, new THREE.CylinderGeometry(0.012, 0.012, wz + 0.6, 8), dark, [Rm.x1 - 0.1, FY + 2.34, zc], [PI / 2, 0, 0], 1, { group: 'rod' }); }
    // Weihnachtsstern + Kerzen auf der Fensterbank
    { const x = Rm.x1 - 0.1; add(scene, new THREE.CylinderGeometry(0.07, 0.055, 0.12, 14).translate(0, 0.06, 0), mat('#d84a3c'), [x, WY[0], 0.1], 0, 1, { group: 'wpot' });
      for (let l = 0; l < 6; l++) add(scene, new THREE.SphereGeometry(1, 10, 6), mat(l % 2 ? '#e0473c' : '#5f9f55'), [x + Math.cos(l) * 0.06, WY[0] + 0.16, 0.1 + Math.sin(l) * 0.06], 0, [0.06, 0.02, 0.035], { group: 'wplant' });
      for (const z of [-0.2, -0.12]) add(scene, new THREE.CylinderGeometry(0.02, 0.02, 0.14, 10).translate(0, 0.07, 0), mat('#f6efe0'), [x, WY[0], z], 0, 1, { group: 'candle' }); }
    // Tür (Südwand)
    { add(scene, boxB(0.9, 2.05, 0.045), mat('#7a4e2c'), [-1.2, FY + 0.002, Rm.z1 - 0.035], 0, 1, { group: 'door' });
      for (const y of [0.3, 1.15]) add(scene, boxB(0.6, 0.6, 0.02), mat('#8a5a34'), [-1.2, FY + y, Rm.z1 - 0.067], 0, 1, { group: 'doorK' + y });
      add(scene, boxB(0.03, 0.14, 0.05), mat('#c9a64a'), [-0.85, FY + 1.0, Rm.z1 - 0.08], 0, 1, { group: 'knob' }); }
    // Schwedenofen (Ecke Südwest) mit Rohr, Sichtfenster, Holzstapel
    { const ox = Rm.x0 + 0.5, oz = Rm.z1 - 0.55, om = mat('#2e3138');
      add(scene, boxB(0.7, 0.03, 0.7), mat('#9aa0a8'), [ox, FY + 0.002, oz], 0, 1, { group: 'ofenP', cast: false });
      add(scene, new THREE.CylinderGeometry(0.24, 0.24, 0.95, 24), om, [ox, FY + 0.035 + 0.475, oz], 0, 1, { group: 'ofen' });
      add(scene, new THREE.CylinderGeometry(0.255, 0.255, 0.04, 24), om, [ox, FY + 1.0, oz], 0, 1, { group: 'ofenT' });
      add(scene, new THREE.CylinderGeometry(0.075, 0.075, Rm.h - 1.02, 14), om, [ox, FY + 1.02 + (Rm.h - 1.02) / 2, oz], 0, 1, { group: 'ofenR' });
      O.fireM = new THREE.MeshBasicMaterial({ color: '#ffb04a' });
      add(scene, new THREE.CylinderGeometry(0.245, 0.245, 0.3, 24, 1, true, -0.55, 1.1), O.fireM, [ox, FY + 0.3, oz], 0, 1, { group: 'ofenF', cast: false });
      for (let k = 0; k < 7; k++) add(scene, new THREE.CylinderGeometry(0.05, 0.05, 0.42, 10).rotateZ(PI / 2), mat(['#a8743f', '#94602f', '#b8844c'][k % 3]), [ox + 0.62, FY + 0.05 + Math.floor(k / 3) * 0.095 + (k % 3 === 1 ? 0 : 0.002), oz - 0.12 + (k % 3) * 0.105 + (Math.floor(k / 3) % 2) * 0.05], 0, 1, { group: 'log' + k }); }
    // Sofa an der Westwand (grün), Kissen, Decke
    { const sx = Rm.x0 + 0.48, sz = 0.3, sm = mat('#5f8f6a'), sm2 = mat('#4f7a5a');
      add(scene, boxB(0.85, 0.42, 1.9), sm, [sx, FY + 0.002, sz], 0, 1, { group: 'sofa' }); add(scene, boxB(0.24, 0.85, 1.9), sm2, [Rm.x0 + 0.17, FY + 0.002, sz], 0, 1, { group: 'sofa' });
      for (const s of [-1, 1]) add(scene, boxB(0.85, 0.6, 0.18), sm2, [sx, FY + 0.002, sz + s * 0.86], 0, 1, { group: 'sofa' });
      for (let k = 0; k < 2; k++) add(scene, boxB(0.6, 0.1, 0.76), sm, [sx + 0.08, FY + 0.422, sz - 0.39 + k * 0.78], 0, 1, { group: 'sofaC' + k });
      add(scene, boxB(0.14, 0.36, 0.36), mat('#d84a3c'), [Rm.x0 + 0.36, FY + 0.53, sz - 0.5], [0, 0, -0.25], 1, { group: 'pillow1' }); add(scene, boxB(0.14, 0.34, 0.34), mat('#f2c14e'), [Rm.x0 + 0.36, FY + 0.53, sz + 0.48], [0, 0, -0.25], 1, { group: 'pillow2' });
      add(scene, boxB(0.62, 0.03, 0.5), mat('#ffffff', { map: check }), [sx + 0.1, FY + 0.524, sz + 0.42], 0, 1, { group: 'blanket' }); }
    // Teppich (rot mit Rand) + Couchtisch
    O.rugTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b8483c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2e6d0'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60);
      g.fillStyle = '#f2e6d0'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(64 + i * 43, 64 + j * 43); g.rotate(PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); } });
    add(scene, boxB(RUG.x1 - RUG.x0, 0.012, RUG.z1 - RUG.z0), [mat('#a8403a'), mat('#a8403a'), mat('#ffffff', { map: O.rugTex }), mat('#a8403a'), mat('#a8403a'), mat('#a8403a')], [(RUG.x0 + RUG.x1) / 2, FY + 0.002, (RUG.z0 + RUG.z1) / 2], 0, 1, { group: 'rug', cast: false });
    { const T = TABLE, tm = mat('#9a6a3c'), tm2 = mat('#875a30');
      add(scene, boxB(T.w, 0.03, T.d), tm, [T.x, FY + T.h, T.z], 0, 1, { group: 'table' });
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(scene, boxB(0.05, T.h - 0.01, 0.05), tm2, [T.x + sx * (T.w / 2 - 0.06), FY + 0.014, T.z + sz * (T.d / 2 - 0.06)], 0, 1, { group: 'tableL' });
      add(scene, boxB(T.w - 0.14, 0.02, T.d - 0.14), tm2, [T.x, FY + 0.12, T.z], 0, 1, { group: 'tableB' });
      for (let b = 0; b < 3; b++) add(scene, boxB(0.24, 0.03, 0.17), mat(['#3f6a9a', '#d84a3c', '#f2c14e'][b]), [T.x - 0.25, FY + 0.142 + b * 0.031, T.z + 0.05], [0, b * 0.2, 0], 1, { group: 'tbook' + b }); }
    // Regal an der Nordwand rechts: Bücher, Gläser, Bergfoto
    { const bx0 = 0.55, bx1 = 1.8, bz = Rm.z0 + 0.2, sm = mat('#8a5a34'); for (const x of [bx0 + 0.015, bx1 - 0.015]) add(scene, boxB(0.03, 1.9, 0.3), sm, [x, FY + 0.002, bz], 0, 1, { group: 'shelf' });
      add(scene, boxB(bx1 - bx0, 0.03, 0.3), sm, [(bx0 + bx1) / 2, FY + 1.902, bz], 0, 1, { group: 'shelf' });
      add(scene, boxB(bx1 - bx0 - 0.06, 1.82, 0.02), mat('#6a4428'), [(bx0 + bx1) / 2, FY + 0.04, bz - 0.13], 0, 1, { group: 'shelfB', cast: false });
      const bc = ['#d84a3c', '#3f6a9a', '#f2c14e', '#5f8f6a', '#9b7fd0', '#e9a66a', '#5f6b7d'];
      for (let r = 0; r < 4; r++) { add(scene, boxB(bx1 - bx0 - 0.06, 0.025, 0.26), mat('#a8743f'), [(bx0 + bx1) / 2, FY + 0.05 + r * 0.45, bz - 0.01], 0, 1, { group: 'shelfR' + r });
        let x = bx0 + 0.07; for (let b = 0; x < bx1 - 0.12; b++) { const w = 0.04 + ((b * 7 + r) % 3) * 0.015, h = 0.24 + ((b * 5 + r * 3) % 4) * 0.035;
          if (r === 2 && b > 4 && b < 9) { if (b === 6) add(scene, new THREE.CylinderGeometry(0.05, 0.05, 0.16, 14).translate(0, 0.08, 0), mat('#e0b85a'), [x + 0.05, FY + 0.076 + r * 0.45, bz], 0, 1, { group: 'jar' }); x += w; continue; }
          add(scene, boxB(w - 0.004, h, 0.2), mat(bc[(b + r * 2) % 7]), [x + w / 2, FY + 0.076 + r * 0.45, bz + 0.02], 0, 1, { group: 'book' + ((b + r * 2) % 7) }); x += w; } } }
    // Kuckucksuhr an der Westwand über dem Sofa (Pendel schwingt)
    { const cx = Rm.x0 + 0.03, cz = 0.3, cy = FY + 1.75, um = mat('#6a4428');
      const cu = group(scene, [cx, cy, cz]);
      add(cu, boxB(0.1, 0.28, 0.24), um, [0.05, 0, 0], 0, 1, { group: 'cuckoo' });
      add(cu, prismZ(0.34, 0.12, 0.14).rotateY(PI / 2), mat('#4a2e1a'), [0.07, 0.28, 0], 0, 1, { group: 'cuckooR' });
      add(cu, new THREE.CylinderGeometry(0.075, 0.075, 0.01, 24).rotateZ(PI / 2), mat('#f6efe0'), [0.105, 0.12, 0], 0, 1, { group: 'cuckooF' });
      for (const a of [0.6, 2.2]) add(cu, boxB(0.006, 0.05, 0.008), dark, [0.112, 0.12, 0], [a, 0, 0], 1, { group: 'cuckooH', cast: false });
      O.pend = group(cu, [0.09, -0.02, 0]); add(O.pend, new THREE.CylinderGeometry(0.004, 0.004, 0.3, 6).translate(0, -0.15, 0), mat('#c9a64a'), [0, 0, 0], 0, 1, { group: 'pend' }); add(O.pend, new THREE.CylinderGeometry(0.03, 0.03, 0.01, 16).rotateZ(PI / 2), mat('#c9a64a'), [0, -0.3, 0], 0, 1, { group: 'pend' });
      for (const s of [-1, 1]) add(cu, new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8).translate(0, -0.045, 0), mat('#8a5a34'), [0.09, -0.2, s * 0.06], 0, 1, { group: 'cone' }); }
    // Stehlampe, Deckenlampe, Pflanzen, Bild
    { const fl = group(scene, [Rm.x0 + 0.35, FY, -0.95]); add(fl, new THREE.CylinderGeometry(0.15, 0.17, 0.03, 18), dark, [0, 0.015, 0], 0, 1, { group: 'flamp' }); add(fl, new THREE.CylinderGeometry(0.015, 0.015, 1.5, 8).translate(0, 0.75, 0), dark, [0, 0.03, 0], 0, 1, { group: 'flamp' });
      O.flampM = new THREE.MeshLambertMaterial({ color: '#f6e9c8', emissive: '#ffd98a', emissiveIntensity: 0, side: THREE.DoubleSide }); add(fl, new THREE.CylinderGeometry(0.16, 0.24, 0.3, 20, 1, true), O.flampM, [0, 1.62, 0], 0, 1, { group: 'flampS' }); }
    const plant = (x, z, s, k) => { add(scene, new THREE.CylinderGeometry(0.16 * s, 0.12 * s, 0.32 * s, 16).translate(0, 0.16 * s, 0), mat(['#e9e9ef', '#c9805a'][k % 2]), [x, FY + 0.002, z], 0, 1, { group: 'pot' + k });
      for (let l = 0; l < 6; l++) { const a = l * 1.05; add(scene, new THREE.SphereGeometry(1, 12, 8), mat(['#5f9f55', '#6aaa5e'][l % 2]), [x + Math.cos(a) * 0.09 * s, FY + 0.42 * s + (l % 3) * 0.05 * s, z + Math.sin(a) * 0.09 * s], [0, a, 0.4], [0.13 * s, 0.05 * s, 0.07 * s], { group: 'leaf' + k }); } };
    plant(Rm.x1 - 0.35, -2.05, 1.2, 0); plant(Rm.x1 - 0.35, 2.05, 1.1, 1); plant(0.3, Rm.z0 + 0.3, 0.9, 3);
    const pic = canvasTex(160, 128, (g, w, h) => { g.fillStyle = '#cfe6f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#8f9cb4'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.35, h * 0.3); g.lineTo(w * 0.6, h * 0.65); g.lineTo(w * 0.8, h * 0.4); g.lineTo(w, h); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.27, h * 0.45); g.lineTo(w * 0.35, h * 0.3); g.lineTo(w * 0.43, h * 0.45); g.fill(); g.fillStyle = '#5f8f6a'; g.fillRect(0, h * 0.86, w, h * 0.14); });
    add(scene, box(0.5, 0.4, 0.02), new THREE.MeshLambertMaterial({ map: pic }), [1.4, FY + 1.75, Rm.z1 - 0.045], 0, 1, { group: 'pic2', cast: false });
    add(scene, box(0.56, 0.46, 0.012), mat('#6a4428'), [1.4, FY + 1.75, Rm.z1 - 0.036], 0, 1, { group: 'pic2F', cast: false });
    O.ceilLampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffe2a0', emissiveIntensity: 0.15 });
    add(scene, new THREE.SphereGeometry(0.18, 18, 10, 0, PI * 2, 0, PI / 2), O.ceilLampM, [0.5, FY + Rm.h - 0.6, 0.2], [PI, 0, 0], 1, { group: 'clamp', cast: false });
    add(scene, new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), dark, [0.5, FY + Rm.h - 0.39, 0.2], 0, 1, { group: 'clampC' }); }

  // ================= Einzug: Transportbox + Gitterkäfig auf dem Couchtisch =================
  { const B = BOX, Bx = group(scene, [B.x, TT, B.z], [0, 0.25, 0]); O.box = Bx;
    const pl = mat('#7fb0e6'), pl2 = mat('#6a9cd6');
    add(Bx, boxB(B.d - 0.006, 0.012, B.w - 0.006), pl2, [0, 0.002, 0], 0, 1, { group: 'box' });
    add(Bx, boxB(B.d, B.h, 0.01), pl, [0, 0.002, -B.w / 2 + 0.005], 0, 1, { group: 'box' }); add(Bx, boxB(B.d, B.h, 0.01), pl, [0, 0.002, B.w / 2 - 0.005], 0, 1, { group: 'box' });
    add(Bx, boxB(0.01, B.h, B.w - 0.02), pl, [-B.d / 2 + 0.005, 0.002, 0], 0, 1, { group: 'box' });
    add(Bx, boxB(B.d + 0.01, 0.018, B.w + 0.01), pl2, [0, B.h + 0.002, 0], 0, 1, { group: 'boxT' });
    add(Bx, new THREE.TorusGeometry(0.04, 0.007, 6, 14, PI), dark, [0, B.h + 0.02, 0], [0, PI / 2, 0], 1, { group: 'boxH' });
    for (let k = 0; k < 4; k++) add(Bx, box(0.004, 0.04, 0.08), dark, [0, B.h * 0.55, -B.w / 2 - 0.001 + (k > 1 ? B.w + 0.002 : 0)], [0, 0, 0], 1, { group: 'boxV', cast: false });
    O.boxDoor = group(Bx, [B.d / 2 + 0.002, 0.014, 0]); const dg = group(O.boxDoor, [0, 0, 0]);
    for (let k = 0; k < 5; k++) add(dg, boxB(0.005, B.h - 0.016, 0.005), dark, [0, 0, -B.w / 2 + 0.025 + k * (B.w - 0.05) / 4], 0, 1, { group: 'boxD' });
    for (const y of [0, B.h - 0.022]) add(dg, boxB(0.007, 0.007, B.w - 0.03), dark, [0, y, 0], 0, 1, { group: 'boxD' });
    O.boxDoorG = dg; }
  { const C = CAGE; O.cage = group(scene, [C.x, TT, C.z]);
    const tray = mat('#e07a9a'), tray2 = mat('#c9668a'), bar = mat('#e8ecf2');
    add(O.cage, boxB(C.w, 0.008, C.d), tray2, [0, 0.002, 0], 0, 1, { group: 'cageT' });
    for (const s of [-1, 1]) { add(O.cage, boxB(C.w, 0.07, 0.008), tray, [0, 0.002, s * (C.d / 2 - 0.004)], 0, 1, { group: 'cageT' }); add(O.cage, boxB(0.008, 0.07, C.d - 0.016), tray, [s * (C.w / 2 - 0.004), 0.002, 0], 0, 1, { group: 'cageT' }); }
    O.cageLitter = add(O.cage, boxB(C.w - 0.018, 0.03, C.d - 0.018), mat('#ffffff', { map: beddingTex(6) }), [0, 0.01, 0], 0, 1, { group: 'cageL', cast: false });
    const bt = canvasTex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#e8ecf2'; g.lineWidth = 3; for (let x = 4; x <= W; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.lineWidth = 5; for (const y of [3, H - 3]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } });
    const bm = (rx) => { const t = bt.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(rx, 1); return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }); };
    const gh = C.h - 0.07;
    for (const [x, z, ry, len] of [[0, C.d / 2 - 0.004, 0, C.w], [0, -C.d / 2 + 0.004, 0, C.w], [-C.w / 2 + 0.004, 0, PI / 2, C.d], [C.w / 2 - 0.004, 0, PI / 2, C.d]])
      add(O.cage, new THREE.PlaneGeometry(len - 0.01, gh).translate(0, gh / 2, 0), bm(len / 0.25), [x, 0.07, z], [0, ry, 0], 1, { group: 'cageB', cast: false, noPass: true });
    add(O.cage, new THREE.PlaneGeometry(C.w - 0.01, C.d - 0.01).rotateX(-PI / 2), bm(C.w / 0.25), [0, C.h, 0], 0, 1, { group: 'cageB', cast: false, noPass: true });
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(O.cage, boxB(0.01, gh, 0.01), bar, [x * (C.w / 2 - 0.004), 0.07, z * (C.d / 2 - 0.004)], 0, 1, { group: 'cageP', cast: false });
    // verstreute Einstreu auf dem Tisch (wächst, wenn sie scharrt)
    O.spill = group(scene, [C.x, TT, C.z]); const sp = mat('#ead9b0'), sp2 = mat('#dcc48e'); O.spillBits = [];
    const r = rng(17); for (let k = 0; k < 40; k++) { const side = k % 2 ? 1 : -1, a = r(); O.spillBits.push(add(O.spill, boxB(0.018, 0.004, 0.008), k % 3 ? sp : sp2, [side * (C.w / 2 + 0.02 + r() * 0.14), 0.001 + (k % 4) * 0.0012, (a - 0.5) * (C.d + 0.1)], [0, r() * PI, 0], 1, { group: 'spill', cast: false })); }
    O.flyBits = []; for (let k = 0; k < 12; k++) O.flyBits.push(add(scene, boxB(0.016, 0.004, 0.007), sp, [0, 0, 0], 0, 1, { group: 'fly', cast: false })); }

  // ================= Glasgehege =================
  { const w = G.x1 - G.x0, d = G.z1 - G.z0, gx = (G.x0 + G.x1) / 2, gz = (G.z0 + G.z1) / 2;
    O.GX = gx; O.GZ = gz;
    const woodT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#f3efe8'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,0.05)'; for (let i = 0; i < 10; i++) g.fillRect(0, i * 26, W, 2); });
    const cabM = mat('#ffffff', { map: woodT }), cabM2 = mat('#e6dfd2'), alu = mat('#3a3f48');
    // Unterschrank (weiß): Korpus wächst hoch, dann zwei Türen mit Griffen, Sockelleiste
    O.cab = group(scene, [gx, FY, gz]);
    O.cabBody = add(O.cab, boxB(w, G.cab, d), cabM, [0, 0.002, 0], 0, 1, { group: 'cab' });
    O.cabDoors = [-1, 1].map(s => { const dg = group(O.cab, [s * w / 4, 0.06, d / 2 + 0.002]); add(dg, boxB(w / 2 - 0.02, G.cab - 0.1, 0.018), cabM2, [0, 0, 0.009], 0, 1, { group: 'cabD' + s });
      add(dg, boxB(0.02, 0.14, 0.02), alu, [-s * (w / 4 - 0.05), G.cab * 0.5, 0.028], 0, 1, { group: 'cabG' + s }); return dg; });
    O.cabTop = add(O.cab, boxB(w + 0.03, 0.02, d + 0.03), mat('#c9a06e'), [0, G.cab + 0.002, 0], 0, 1, { group: 'cabTop' });
    // Becken: Bodenplatte + Glas (nur Kanten + Glanz), schwarze Silikon-/Alu-Kanten
    O.tankBase = add(scene, boxB(w - 0.004, 0.018, d - 0.004), mat('#2f343c'), [gx, FY + G.cab + 0.024, gz], 0, 1, { group: 'tankBase' });
    const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
    O.shineM = shine;
    O.glass = [];
    for (const [px, pz, ry, len, k] of [[gx, G.z1 - 0.003, 0, w, 0], [gx, G.z0 + 0.003, 0, w, 1], [G.x0 + 0.003, gz, PI / 2, d, 2], [G.x1 - 0.003, gz, PI / 2, d, 3]]) {
      const g = group(scene, [px, TB, pz], [0, ry, 0]);
      for (const sx of [-1, 1]) add(g, boxB(0.014, G.glass, 0.014), alu, [sx * (len / 2 - 0.007), 0, 0], 0, 1, { group: 'glE' + k, cast: false });
      add(g, boxB(len - 0.028, 0.014, 0.012), alu, [0, G.glass - 0.014, 0], 0, 1, { group: 'glT' + k, cast: false });
      add(g, boxB(len - 0.028, 0.014, 0.012), alu, [0, 0.0, 0], 0, 1, { group: 'glB' + k, cast: false });
      const sh = []; for (const [o, ww, rz] of [[0.18, 0.05, 0.35], [0.26, 0.018, 0.35], [0.72, 0.035, 0.35]]) sh.push(add(g, new THREE.PlaneGeometry(ww, G.glass * 0.55).translate(0, G.glass * 0.5, 0), shine, [(o - 0.5) * len, 0, k === 0 ? 0.008 : 0], [0, 0, rz], 1, { group: 'glS', cast: false, noPass: true }));
      g.userData = { k, sh }; O.glass.push(g); }
    // Gitteraufsatz: 4 Gitterwände + Rahmen + Dachgitter
    const gt = canvasTex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#3a3f48'; g.lineWidth = 3; for (let x = 4; x <= W; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.lineWidth = 3; for (const y of [3, H - 3]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } });
    const gridM = (rx, ry) => { const t = gt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }); };
    O.grid = [];
    for (const [px, pz, ry, len, k] of [[gx, G.z1 - 0.004, 0, w, 0], [gx, G.z0 + 0.004, 0, w, 1], [G.x0 + 0.004, gz, PI / 2, d, 2], [G.x1 - 0.004, gz, PI / 2, d, 3]]) {
      const g = group(scene, [px, GT + 0.002, pz], [0, ry, 0]);
      add(g, new THREE.PlaneGeometry(len - 0.02, G.grid).translate(0, G.grid / 2, 0), gridM(len / 0.25, 1.2), [0, 0, 0], 0, 1, { group: 'grid' + k, cast: false, noPass: true });
      for (const sx of [-1, 1]) add(g, boxB(0.016, G.grid, 0.016), alu, [sx * (len / 2 - 0.008), 0, k === 0 ? 0.003 : 0], 0, 1, { group: 'gridP' + k, cast: false });
      add(g, boxB(len - 0.03, 0.016, 0.016), alu, [0, G.grid - 0.016, k === 0 ? 0.0035 : 0], 0, 1, { group: 'gridT' + k, cast: false });
      O.grid.push(g); }
    O.roof = group(scene, [gx, TOP + 0.006, gz]);
    { const rt = canvasTex(256, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#3a3f48'; g.lineWidth = 3; for (let x = 0; x <= W; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let yy = 0; yy <= H; yy += 32) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); } });
      add(O.roof, new THREE.PlaneGeometry(w - 0.03, d - 0.03).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: rt, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), [0, 0.004, 0], 0, 1, { group: 'roofG', cast: false, noPass: true });
      for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.01, w, 0.02], [0, d / 2 - 0.01, w, 0.02], [-w / 2 + 0.01, 0, 0.02, d - 0.04], [w / 2 - 0.01, 0, 0.02, d - 0.04]]) add(O.roof, boxB(sw, 0.016, sd), alu, [px, 0, pz], 0, 1, { group: 'roofF' }); }
    // dünne Einstreu (vor der Buddelschicht)
    const bT = beddingTex(5);
    O.thin = add(scene, boxB(GI.x1 - GI.x0, TF0 - TB, GI.z1 - GI.z0), mat('#ffffff', { map: bT }), [gx, TB + 0.001, gz], 0, 1, { group: 'thin', cast: false });
    // Buddelschicht: hinterer Block + vordere Scheibe mit Gängen (Stufen 0–3), Oberfläche mit Heu
    const fillH = SURF - TB, iw = GI.x1 - GI.x0, idp = GI.z1 - GI.z0;
    O.fill = group(scene, [0, TB + 0.002, 0]);
    const lT = layerTex(); lT.wrapS = lT.wrapT = THREE.RepeatWrapping; lT.repeat.set(3, 1.4);
    const sideM = mat('#ffffff', { map: lT }), topT = beddingTex(8); topT.wrapS = topT.wrapT = THREE.RepeatWrapping; topT.repeat.set(3, 1.5); const topM = mat('#ffffff', { map: topT }), cavM = mat('#7a5636');
    add(O.fill, boxB(iw, fillH - 0.002, idp - SLAB), [sideM, sideM, topM, sideM, cavM, sideM], [gx, 0, GI.z0 + (idp - SLAB) / 2], 0, 1, { group: 'fillBack', cast: false });
    const tubePath = (pts, rr) => { // Polylinie als geschlossene Kontur (Band mit runden Enden)
      const L = [], Rr = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * rr, ny = dx / l * rr; L.push([pts[i][0] + nx, pts[i][1] + ny]); Rr.push([pts[i][0] - nx, pts[i][1] - ny]); }
      return [...L, ...Rr.reverse()]; };
    const slabGeo = (stage) => {
      const s = new THREE.Shape(); const x0 = GI.x0, x1 = GI.x1, h = fillH - 0.002; s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, h); s.lineTo(x0, h); s.closePath();
      if (TUN_N[stage] >= 2) { const pts = TUN.slice(0, TUN_N[stage]).map(p => [p[0], Math.min(p[1], fillH - 0.042)]); const p = new THREE.Path(); tubePath(pts, 0.037).forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); s.holes.push(p); }
      const g = new THREE.ExtrudeGeometry(s, { depth: SLAB - 0.002, bevelEnabled: false, curveSegments: 18 });
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.36, uv.getY(i) / 0.3);
      g.translate(0, 0, GI.z1 - SLAB + 0.001); return g; };
    const tunM = mat('#3f2c1a');
    O.slabs = [0, 1, 2, 3].map(st => add(O.fill, slabGeo(st), [sideM, tunM], [0, 0, 0], 0, 1, { group: 'fillFront', cast: false }));
    // Röhren-Schattierung hinter den Gang-Löchern: oben dunkel (Decke), unten heller Boden mit Krümeln → liest sich als runde Röhre
    const tubeTex = (stage) => { const W = 1024, H = Math.round(1024 * fillH / iw); return canvasTex(W, H, (g) => {
      g.fillStyle = '#4f3822'; g.fillRect(0, 0, W, H); if (TUN_N[stage] < 2) return;
      const P = TUN.slice(0, TUN_N[stage]).map(p => [(p[0] - GI.x0) / iw * W, H - Math.min(p[1], fillH - 0.042) / fillH * H]), r = 0.037 / iw * W;
      const path = (dy) => { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy)); };
      g.lineCap = 'round'; g.lineJoin = 'round';
      path(0); g.strokeStyle = '#2e1e10'; g.lineWidth = 2 * r; g.stroke();
      path(r * 0.22); g.strokeStyle = '#5a3e24'; g.lineWidth = 1.45 * r; g.stroke();
      path(r * 0.45); g.strokeStyle = '#7a5634'; g.lineWidth = 0.95 * r; g.stroke();
      path(r * 0.66); g.strokeStyle = '#a07a4c'; g.lineWidth = 0.5 * r; g.stroke();
      const rr = rng(40 + stage); for (let k = 0; k < 160; k++) { const i = Math.floor(rr() * (P.length - 1)), f = rr(), x = P[i][0] + (P[i + 1][0] - P[i][0]) * f, y = P[i][1] + (P[i + 1][1] - P[i][1]) * f + r * (0.5 + rr() * 0.35);
        g.fillStyle = ['#c4a070', '#8a6440', '#d9bc8a'][k % 3]; g.save(); g.translate(x, y); g.rotate(rr() * PI); g.fillRect(-5, -1.5, 10, 3); g.restore(); } }); };
    O.tubeShade = [0, 1, 2, 3].map(st => add(O.fill, new THREE.PlaneGeometry(iw, fillH - 0.002).translate(gx, (fillH - 0.002) / 2, 0), new THREE.MeshLambertMaterial({ color: '#ffffff', map: tubeTex(st) }), [0, 0, GI.z1 - SLAB + 0.0004], 0, 1, { group: 'tubeShade', cast: false, noPass: true }));
    // Oberfläche der vorderen Scheibe (Deckel, damit oben alles geschlossen ist) – liegt 1 mm unter der Hinter-Oberfläche
    O.mounds = []; for (const [x, k] of [[TUN[0][0], 0], [TUN[10][0], 2]]) { const m = add(scene, new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2), mat('#d9c08a'), [x, SURF, GI.z1 - 0.06], 0, [0.045, 0.02, 0.035], { group: 'mound' + k, cast: false }); O.mounds.push(m); }
    O.holes = O.mounds.map((m, k) => add(scene, new THREE.CircleGeometry(0.022, 16).rotateX(-PI / 2), mat('#5a4028'), [m.position.x, SURF + 0.0205, m.position.z], 0, 1, { group: 'hole' + k, cast: false }));
    // Heu auf der Oberfläche (Halme ploppen nach dem Befüllen)
    O.hayBits = []; { const r = rng(31), hm = [mat('#d9b85a'), mat('#c9a84a'), mat('#e6c870')];
      for (let k = 0; k < 26; k++) { const x = GI.x0 + 0.05 + r() * (iw - 0.1), z = GI.z0 + 0.03 + r() * (idp - 0.14); const len = 0.06 + r() * 0.07; const g = new THREE.CylinderGeometry(0.0025, 0.0025, len, 5).rotateZ(PI / 2);
        O.hayBits.push(add(scene, g, hm[k % 3], [x, SURF + 0.004, z], [0, r() * PI, (r() - 0.5) * 0.3], 1, { group: 'hay', cast: false })); } }
    O.slabPos = TB + 0.002;
    // Sandbad: Keramikschale, Sand füllt sich
    O.sand = group(scene, [SAND.x, SURF, SAND.z]);
    { const sm = mat('#7fb0c8'); const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector2(SAND.r * (0.82 + 0.18 * u), u * 0.05)); }
      O.bowl = add(O.sand, new THREE.LatheGeometry(pts, 28), new THREE.MeshLambertMaterial({ color: '#7fb0c8', side: THREE.DoubleSide }), [0, 0.001, 0], 0, 1, { group: 'bowl' });
      add(O.bowl, new THREE.CircleGeometry(SAND.r * 0.82, 28).rotateX(-PI / 2), sm, [0, 0.002, 0], 0, 1, { group: 'bowl' });
      O.sandFill = add(O.sand, new THREE.CylinderGeometry(SAND.r * 0.95, SAND.r * 0.83, 0.038, 28).translate(0, 0.019, 0), mat('#f0dca0'), [0, 0.004, 0], 0, 1, { group: 'sandF', cast: false }); }
    O.puffs = []; for (let k = 0; k < 10; k++) O.puffs.push(add(scene, new THREE.SphereGeometry(1, 6, 5), mat('#f6e6b4'), [0, 0, 0], 0, 0.01, { group: 'puff', cast: false }));
    // Nage-Ecke: 2 Äste + Korkröhre
    O.branches = [[GNAW.x + 0.02, GNAW.z + 0.03, 0.7, 0.26, 0.55], [GNAW.x + 0.14, GNAW.z - 0.02, -0.6, 0.22, 0.5]].map(([x, z, ry, len, lean], k) => { const g = group(scene, [x, SURF, z], [0, ry, 0]);
      const bm = mat(['#8a6a4a', '#7a5a3c'][k]); const bg = new THREE.CylinderGeometry(0.009, 0.013, len, 8); bg.translate(0, len / 2, 0); const b = add(g, bg, bm, [0, 0, 0], [0, 0, lean], 1, { group: 'branch' + k });
      add(b, new THREE.CylinderGeometry(0.005, 0.007, len * 0.35, 6).translate(0, len * 0.175, 0), bm, [0, len * 0.55, 0], [0, 0, -0.7], 1, { group: 'branch' + k });
      add(b, new THREE.SphereGeometry(1, 8, 6), mat('#7fbf6a'), [0, len, 0], 0, [0.02, 0.012, 0.014], { group: 'leafB' + k }); return g; });
    { const korkT = canvasTex(128, 64, (g, W, H) => { g.fillStyle = '#7a5a3c'; g.fillRect(0, 0, W, H); const r = rng(2); for (let i = 0; i < 160; i++) { g.fillStyle = ['#5f4430', '#94704c', '#6a4e34'][i % 3]; g.fillRect(r() * W, r() * H, 3 + r() * 8, 2 + r() * 4); } });
      O.kork = group(scene, [GNAW.x + 0.1, SURF + 0.045, GNAW.z + 0.12], [0, 0.35, 0]);
      const kg = new THREE.CylinderGeometry(0.045, 0.048, 0.2, 18, 1, true); kg.rotateZ(PI / 2); add(O.kork, kg, mat('#ffffff', { map: korkT, side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'kork' });
      for (const s of [-1, 1]) add(O.kork, new THREE.TorusGeometry(0.044, 0.006, 6, 18), mat('#c9a06e'), [s * 0.1, 0, 0], [0, PI / 2, 0], 1, { group: 'korkR' }); }
    // Heuraufe an der Rückscheibe: Rahmen + Stäbe, Heu darin; Heuhaufen mit Körnern darunter
    O.rack = group(scene, [RACK.x, RACK.y, RACK.z + 0.004]);
    { const rm = mat('#b8844c'), rw = 0.26, rh = 0.16, rd = 0.08;
      add(O.rack, boxB(rw, 0.012, rd), rm, [0, 0, rd / 2], 0, 1, { group: 'rack' });
      add(O.rack, boxB(rw, rh, 0.012), rm, [0, 0, 0.006], 0, 1, { group: 'rack' });
      for (const s of [-1, 1]) add(O.rack, boxB(0.012, rh, rd), rm, [s * (rw / 2 - 0.006), 0, rd / 2], 0, 1, { group: 'rack' });
      for (let k = 0; k < 9; k++) add(O.rack, boxB(0.006, rh - 0.02, 0.006), rm, [-rw / 2 + 0.02 + k * (rw - 0.04) / 8, 0.012, rd - 0.004], 0, 1, { group: 'rackB', cast: false });
      add(O.rack, boxB(rw, 0.012, 0.012), rm, [0, rh - 0.012, rd - 0.004], 0, 1, { group: 'rackT' });
      O.rackHay = add(O.rack, new THREE.SphereGeometry(1, 16, 10), mat('#d9b85a'), [0, rh * 0.55, rd * 0.5], 0, [rw * 0.46, rh * 0.5, rd * 0.42], { group: 'rackHay', cast: false });
      O.rackStraws = []; const r = rng(44); for (let k = 0; k < 10; k++) O.rackStraws.push(add(O.rack, new THREE.CylinderGeometry(0.002, 0.002, 0.07, 5), mat(['#d9b85a', '#e6c870'][k % 2]), [-rw / 2 + 0.03 + r() * (rw - 0.06), rh * 0.75, rd * 0.4 + r() * 0.04], [(r() - 0.5) * 0.9, 0, (r() - 0.5) * 0.9], 1, { group: 'rackS', cast: false })); }
    O.hayPile = add(scene, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#d9b85a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#b89a3a'; g.lineWidth = 2; const r = rng(7); for (let i = 0; i < 80; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 * (r() - 0.5), y + 20 * (r() - 0.5)); g.stroke(); } }) }), [HAY.x, SURF + 0.001, HAY.z], 0, [0.11, 0.035, 0.07], { group: 'hayPile', cast: false });
    O.seeds = []; { const r = rng(9); for (let k = 0; k < 9; k++) { const a = r() * PI * 2, rr = 0.02 + r() * 0.06; O.seeds.push(add(scene, new THREE.SphereGeometry(1, 8, 6), mat(['#f2c14e', '#c98a3a', '#7a9f4a', '#e9e0c8'][k % 4]), [HAY.x + Math.cos(a) * rr, SURF + 0.03, HAY.z + Math.sin(a) * rr * 0.6], [0, a, 0], [0.008, 0.006, 0.012], { group: 'seed' + (k % 4), cast: false })); } }
    // Karton für den Bruder
    O.cart = group(scene, [CART.x, SURF + 0.002, CART.z], [0, 0.3, 0]);
    { const cb = mat('#c99a63'), cb2 = mat('#b5864f'), cw = 0.16, cd = 0.12, ch = 0.1, t = 0.005;
      add(O.cart, boxB(cw, t, cd), cb2, [0, 0, 0], 0, 1, { group: 'cart' });
      for (const s of [-1, 1]) { add(O.cart, boxB(cw, ch, t), cb, [0, 0, s * (cd / 2 - t / 2)], 0, 1, { group: 'cart' }); add(O.cart, boxB(t, ch, cd - 2 * t), cb, [s * (cw / 2 - t / 2), 0, 0], 0, 1, { group: 'cart' }); }
      O.cartFlaps = []; for (const [px, pz, ry, fw] of [[0, -cd / 2, 0, cw], [0, cd / 2, PI, cw], [-cw / 2, 0, PI / 2, cd], [cw / 2, 0, -PI / 2, cd]]) { const f = group(O.cart, [px, ch, pz], [0, ry, 0]); const fl = group(f); add(fl, boxB(fw - 0.004, 0.05, t), cb, [0, 0, -t / 2], 0, 1, { group: 'cartF' }); O.cartFlaps.push(fl); } }
    // Schlafhaus vorne rechts an der Scheibe: Boden, Wände (runder Eingang nach vorne), Dach; danach Hügel aus Streu darüber
    O.house = group(scene, [HOUSE.x, SURF + 0.002, HOUSE.z]);
    { const { w: hw, d: hd, h: hh } = HOUSE;
      const plankT = canvasTex(128, 128, (g, W, H) => { for (let i = 0; i < 6; i++) { g.fillStyle = ['#e6b47c', '#d9a46c', '#ecc08c'][i % 3]; g.fillRect(0, i * H / 6, W, H / 6); g.fillStyle = 'rgba(90,50,20,0.45)'; g.fillRect(0, i * H / 6, W, 2); }
        g.fillStyle = 'rgba(90,50,20,0.5)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(14 + (i * 37) % 100, 10 + i * H / 6, 2.5, 0, 7); g.fill(); } });
      const hm = mat('#ffffff', { map: plankT }), hm2 = mat('#b07a48');
      O.hFloor = add(O.house, boxB(hw, 0.01, hd), hm2, [0, 0.001, 0], 0, 1, { group: 'hFloor' });
      const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(hw, 0); fs.lineTo(hw, hh); fs.lineTo(0, hh); fs.closePath(); const hp = new THREE.Path(); hp.absarc(hw / 2, 0.052, 0.042, 0, PI * 2, true); fs.holes.push(hp);
      const front = new THREE.ExtrudeGeometry(fs, { depth: 0.01, bevelEnabled: false, curveSegments: 20 }); { const uv = front.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / hw, uv.getY(i) / hh); } front.translate(-hw / 2, 0.01, hd / 2 - 0.01);
      O.hWalls = [add(O.house, front, hm, [0, 0, 0], 0, 1, { group: 'hW' }), add(O.house, (() => { const bs = new THREE.Shape(); bs.moveTo(0, 0); bs.lineTo(hw, 0); bs.lineTo(hw, hh); bs.lineTo(0, hh); bs.closePath(); const bp = new THREE.Path(); bp.absarc(hw * 0.3, 0.042, 0.034, 0, PI * 2, true); bs.holes.push(bp);
        const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.01, bevelEnabled: false, curveSegments: 20 }); const uv = bg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / hw, uv.getY(i) / hh); bg.translate(-hw / 2, 0.01, -hd / 2); return bg; })(), hm, [0, 0, 0], 0, 1, { group: 'hW' }),
        add(O.house, boxB(0.01, hh, hd - 0.02), hm, [-hw / 2 + 0.005, 0.01, 0], 0, 1, { group: 'hW' }), add(O.house, boxB(0.01, hh, hd - 0.02), hm, [hw / 2 - 0.005, 0.01, 0], 0, 1, { group: 'hW' })];
      O.hRoof = group(O.house, [0, 0.01 + hh, 0]); add(O.hRoof, boxB(hw + 0.04, 0.012, hd + 0.02), hm2, [0, 0.001, -0.008], 0, 1, { group: 'hRoof' });
      for (let k = 0; k < 4; k++) add(O.hRoof, boxB(hw + 0.044, 0.006, 0.022), mat(['#9a6a3c', '#a8743f'][k % 2]), [0, 0.013, -hd / 2 + 0.01 + k * (hd - 0.01) / 3.6], 0, 1, { group: 'hRoofS' + (k % 2), cast: false });
      add(O.house, boxB(hw - 0.024, 0.016, hd - 0.024), mat('#f6ead6'), [0, 0.011, 0], 0, 1, { group: 'hBed', cast: false });
      // Hügel (offene Halbkuppel, vorne an der Scheibe aufgeschnitten → man sieht das Haus im Querschnitt)
      const dg = new THREE.SphereGeometry(1, 24, 12, 0, PI, 0, PI / 2); dg.rotateY(PI);
      const mT = beddingTex(13); O.dome = add(O.house, dg, new THREE.MeshLambertMaterial({ color: '#ffffff', map: mT, side: THREE.DoubleSide }), [0, 0.0, hd / 2 + 0.004], 0, [hw * 1.25, hh + 0.17, hd + 0.17], { group: 'dome', cast: false }); }
  }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8e4dc', 0.14 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  O.sunPatchM = new THREE.MeshBasicMaterial({ color: '#fff4d6', transparent: true, opacity: 0.3, depthWrite: false });
  for (const [z0, z1] of WINS) add(scene, new THREE.PlaneGeometry(1.1, (z1 - z0) * 0.92).rotateX(-PI / 2), O.sunPatchM, [ROOM.x1 - 0.8, FY + 0.005, (z0 + z1) / 2 + 0.25], [0, -0.2, 0], 1, { group: 'sunP', cast: false, noPass: true });
  O.lampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffd98a', emissiveIntensity: 0 });
  O.lampHeads.forEach(p => addS(statics, new THREE.SphereGeometry(0.22, 12, 8), O.lampM, p, 0, 1, 'lampH', NC));
  mergeStatics(statics);
  O.ger = makeGerbilHQ('a'); scene.add(O.ger);
  O.ger2 = makeGerbilHQ('b'); scene.add(O.ger2);
  return O;
}

// ---------------- Rennmaus (Haupttier, +z = vorne, Körper ~0,11 m + Schwanz ~0,1 m mit Quaste) ----------------
// a = Agouti (goldbraun, weißer Bauch), b = Bruder „Creme“ (hell sandfarben, weißer Bauch)
export function makeGerbilHQ(kind = 'a') {
  const Gp = { group: 'ger' + kind };
  const A = kind === 'a';
  const ft = furTex(A ? '#c08a4e' : '#ead2a6', A ? '#9a6a38' : '#d6b888', A ? '#d8a868' : '#f6e6c6', A ? 7 : 11);
  const fur = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft });
  const belly = mat(A ? '#fbf6ee' : '#fffbf4'), earM = mat(A ? '#b07a48' : '#dcbc90'), earIn = mat('#f2c4b4'), pink = mat('#f2c2b6'), eyeM = mat('#14111a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), teeth = mat('#f2c06a');
  const root = new THREE.Group();
  const body = group(root, [0, 0.036, 0]);
  add(body, new THREE.SphereGeometry(1, 28, 18), fur, [0, 0, -0.008], 0, [0.031, 0.031, 0.052], Gp);
  add(body, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.011, 0.004], 0, [0.025, 0.022, 0.042], Gp);
  const neck = group(body, [0, 0.016, 0.036]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 22, 16), fur, [0, 0.004, 0.014], 0, [0.022, 0.021, 0.025], Gp);
  add(head, new THREE.SphereGeometry(1, 16, 12), fur, [0, -0.002, 0.03], 0, [0.0125, 0.012, 0.016], Gp);           // kurze Schnauze
  add(head, new THREE.SphereGeometry(1, 12, 10), belly, [0, -0.009, 0.03], 0, [0.01, 0.006, 0.013], Gp);
  const nose = add(head, new THREE.SphereGeometry(0.0034, 12, 10), mat('#e89c9c'), [0, 0.0005, 0.0455], 0, 1, Gp);
  const jaw = group(head, [0, -0.009, 0.041]);
  for (const sx of [-1, 1]) add(jaw, boxB(0.0018, 0.005, 0.0015), teeth, [sx * 0.001, -0.0045, 0.001], 0, 1, { group: 'gerT', cast: false, noPass: true });
  // große dunkle Augen mit Glanz + heller Augenring, Lider zum Blinzeln/Schlafen
  const ring = mat(A ? '#f4e2c6' : '#fff4e2');
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.0155, 0.009, 0.022]);
    add(e, new THREE.SphereGeometry(0.0068, 16, 12), eyeM, [0, 0, 0], 0, 1, Gp);
    add(e, new THREE.SphereGeometry(0.0022, 8, 6), white, [sx * 0.0016, 0.0028, 0.0046], 0, 1, { ...Gp, cast: false });
    add(e, new THREE.SphereGeometry(0.001, 6, 5), white, [-sx * 0.0016, -0.0022, 0.0055], 0, 1, { ...Gp, cast: false });
    add(e, new THREE.TorusGeometry(0.0072, 0.0011, 6, 18), ring, [0, 0, 0.0008], [0, sx * 0.9, 0], 1, { group: 'gerER', cast: false, noPass: true });
    const lid = add(e, new THREE.SphereGeometry(0.0073, 14, 10, 0, PI * 2, 0, PI / 2), fur, [0, 0, 0], 0, 1, Gp); lid.visible = false; return { e, lid }; });
  const ears = [-1, 1].map(sx => { const e = group(head, [sx * 0.0155, 0.021, 0.004], [0, 0, -sx * 0.5]);
    add(e, new THREE.SphereGeometry(1, 16, 12), earM, [0, 0.0075, 0], 0, [0.0088, 0.0095, 0.003], Gp); add(e, new THREE.SphereGeometry(1, 14, 10), earIn, [0, 0.0075, 0.0017], 0, [0.0058, 0.0065, 0.0018], Gp); return e; });
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const wg = new THREE.CylinderGeometry(0.00055, 0.00055, 0.03, 4); wg.rotateZ(PI / 2); wg.translate(sx * 0.016, 0, 0);
    add(head, wg, mat('#4a3a30'), [sx * 0.006, -0.002 + k * 0.003, 0.04], [0, sx * -0.25, (k - 1) * 0.18 * sx], 1, { group: 'gerW', cast: false, noPass: true }); }
  const fronts = [-1, 1].map(sx => { const pw = group(body, [sx * 0.014, -0.014, 0.034]);
    add(pw, new THREE.SphereGeometry(1, 10, 8), belly, [0, -0.006, 0], 0, [0.0055, 0.012, 0.0055], Gp);
    const hand = group(pw, [0, -0.017, 0.002]); add(hand, new THREE.SphereGeometry(1, 8, 6), pink, [0, 0, 0.002], 0, [0.004, 0.002, 0.005], Gp);
    pw.userData = { sx, hand }; return pw; });
  const hinds = [-1, 1].map(sx => { const lg = group(body, [sx * 0.022, -0.008, -0.03]);
    add(lg, new THREE.SphereGeometry(1, 12, 10), fur, [0, -0.004, 0], 0, [0.013, 0.018, 0.022], Gp);
    const foot = group(lg, [0, -0.026, 0.006]); add(foot, new THREE.SphereGeometry(1, 10, 8), belly, [0, 0.002, 0.012], 0, [0.0055, 0.003, 0.018], Gp);
    lg.userData = { sx, foot }; return lg; });
  // langer, behaarter Schwanz mit dunkler Quaste
  const tail = []; let tp = group(body, [0, -0.012, -0.056]); const tailM = mat(A ? '#a8743e' : '#d6b888');
  for (let i = 0; i < 10; i++) { const r = 0.0042 * (1 - i / 18); const s = group(tp, [0, 0, i ? -0.0105 : 0]); const cg = new THREE.CylinderGeometry(r * 0.94, r, 0.012, 8); cg.rotateX(PI / 2); cg.translate(0, 0, -0.005);
    add(s, cg, tailM, [0, 0, 0], 0, 1, Gp); if (i === 9) add(s, new THREE.SphereGeometry(1, 12, 8), mat(A ? '#3a2a1c' : '#8a6a4a'), [0, 0, -0.012], 0, [0.0055, 0.0055, 0.015], Gp); tail.push(s); tp = s; }
  root.userData = { body, neck, head, nose, jaw, eyes, ears, fronts, hinds, tail };
  return root;
}
// p: { x, y, z, rot, show, tf, walk, rear, dig, sniff, look, lookUp, chew, sad, sleep, curl, groom, roll, headX, pitch, seed }
export function poseGerbil(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0);
  S.rotateX(-(p.pitch || 0));
  const walk = p.walk || 0, rear = p.rear || 0, dig = p.dig || 0, curl = p.curl || 0, roll = p.roll || 0;
  const gait = tf * 12, hop = Math.abs(Math.sin(gait)) * walk * 0.009;
  // Wälzen im Sand: Körper rollt auf die Seite und zurück
  const rl = roll * Math.sin(tf * 6.5) * 1.25;
  S.rotateZ(rl);
  u.body.position.y = 0.036 + rear * 0.03 + hop - (p.sad || 0) * 0.003 - curl * 0.01 + Math.abs(rl) * 0.008;
  u.body.rotation.set(-rear * 0.95 + dig * 0.28 + Math.sin(gait) * 0.07 * walk, curl * 0.5, 0);
  const breath = 1 + 0.03 * Math.sin(tf * (p.sleep ? 2.2 : 5));
  u.body.scale.set(breath, breath, 1 - curl * 0.14);
  u.neck.rotation.set((p.headX || 0) + rear * 0.85 - dig * 0.35 - (p.lookUp || 0) + (p.sad || 0) * 0.4 + (p.chew || 0) * 0.1 + curl * 0.6 + (p.groom || 0) * 0.5, (p.look || 0) + Math.sin(tf * 1.4 + (p.seed || 0)) * 0.1 * (1 - walk) + curl * 0.6, p.headZ || 0);
  u.nose.scale.setScalar(1 + 0.25 * Math.max(0, Math.sin(tf * 22 + (p.seed || 0))) * (p.sniff ?? 1) * (1 - (p.sleep || 0)));
  u.jaw.position.y = -0.009 - (p.chew || 0) * Math.max(0, Math.sin(tf * 18)) * 0.0025;
  u.ears.forEach((e, k) => { e.rotation.x = Math.max(0, Math.sin(tf * 3.1 + k * 1.3 + (p.seed || 0))) ** 8 * 0.45 + (p.sad || 0) * 0.6; e.rotation.z = -(k ? 1 : -1) * (0.5 + (p.sad || 0) * 0.4 + curl * 0.3); });
  u.fronts.forEach(pw => { const { sx } = pw.userData;
    const sw = Math.sin(gait + (sx > 0 ? 0 : PI)) * walk * 0.7 + dig * Math.sin(tf * 24 + (sx > 0 ? 0 : PI)) * 1.0 + (p.groom || 0) * (1.0 + Math.sin(tf * 14 + sx) * 0.35);
    pw.rotation.set(-sw * 0.7 - rear * 1.0 - (p.chew || 0) * 0.6 * rear + curl * 0.6, 0, 0); pw.position.y = -0.014 + rear * 0.01; });
  u.hinds.forEach(lg => { lg.rotation.set(Math.sin(gait + PI / 2 + (lg.userData.sx > 0 ? 0 : PI)) * walk * 0.55 + rear * 0.7 - dig * 0.15 + curl * 0.5 + dig * Math.sin(tf * 20 + lg.userData.sx) * 0.25, 0, 0); });
  u.tail.forEach((s, i) => { s.rotation.y = Math.sin(tf * 1.7 - i * 0.45 + (p.seed || 0)) * 0.1 * (1 - curl) + Math.sin(gait - i * 0.6) * 0.06 * walk + curl * 0.42;
    s.rotation.x = i < 2 ? 0.1 - rear * 0.35 - (p.dig || 0) * 0.3 : (i < 5 ? -0.06 : -0.02) - (p.dig || 0) * 0.03; });
  const shut = Math.max(p.sleep || 0, Math.sin(tf * 1.1 + (p.seed || 0)) > 0.985 ? 1 : 0);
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
