// Tier-Doku #21 – Frettchen: Gästezimmer im Erdgeschoss eines Friesenhauses (Klinker, Reetdach) an der Dorfstraße eines Nordsee-Dorfs.
// Innen: Delfter Kacheln, Holzbalkendecke, weiße Sprossenfenster zur Straße (+x), grüne Kassettentür (−x). Das Zimmer wird zum Frettchenzimmer.
// Außen: Dorfstraße mit Kopfsteinpflaster, Friesenhäuser mit Reetdach rundherum, Bäume, Autos, Deich-Ring mit Leuchtturm, Windmühle, Kirche.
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
import { makeFerretHQ, poseFerretHQ } from './ferret.js';
export { poseFerretHQ };

// ================= Maße =================
export const FY = 0.4;                                         // Zimmerboden (Erdgeschoss, Sockel 40 cm)
export const ROOM = { x0: -2.4, x1: 2.4, z0: -2.0, z1: 2.0, h: 2.55 };
export const WINS = [[-1.45, -0.45], [0.45, 1.45]];            // Fenster in der Straßenwand (+x)
export const WY = [FY + 0.85, FY + 2.1];
export const DOOR = { z0: 0.55, z1: 1.45, h: 2.05 };           // Tür in der Westwand (−x)
export const FRONT = ROOM.x1 + 0.3;                            // Außenfassade zur Straße
export const BOX = { x: 0.35, z: 0.35, w: 0.32, d: 0.55, h: 0.3 };   // Transportbox (lang entlang z, Tür vorne +z)
export const NAPF = { x: 0.95, z: 0.95 };                     // Körnernapf
export const CAGE = { x0: -1.0, x1: -0.2, z0: -1.95, z1: -1.52, h: 0.42 };
export const FEED = { x0: 0.3, x1: 1.3, z: -1.72, d: 0.36 };   // Futterbrett an der Rückwand
export const BOWLS = [[0.58, -1.72], [1.02, -1.72]], WATER = [1.55, -1.7];
export const TILE_Y = FY + 0.006;                              // Oberkante Fliesen
export const TUBE = { r: 0.075, x: -2.2, z0: 0.3, zc: -1.62, zr: -1.77, yb: FY + 0.085, yt: FY + 1.22, xe: -1.86 };
export const PLAT = { x0: -1.88, x1: -1.42, z0: -1.97, z1: -1.55, y: FY + 1.3 };   // Ausstieg oben
export const BUD = { x0: 1.1, x1: 1.9, z0: 0.55, z1: 1.35, h: 0.3 };              // Buddelkiste
export const HAM = { x0: -1.15, x1: -0.25, z: -1.72, y: [FY + 0.6, FY + 1.0], d: 0.4 };   // Hängematten
export const HOUSE = { x: -0.7, z: -1.74, w: 0.44, d: 0.32, h: 0.28 };             // Schlafhaus
export const SHELF = { x0: -1.25, x1: 0.35, z0: 1.58, z1: 1.97, lv: [0.32, 0.72, 1.12, 1.52, 1.92] };   // Kletterregal
export const BOOT = { x: -1.55, z: -0.55 };
export const BLOCKS = [];

// ---------- Texturen ----------
const brickTex = (base = '#9a3a2c', seed = 3, rows = 16, cols = 6, mortar = '#d9d2c6') => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = mortar; g.fillRect(0, 0, w, h); const r = rng(seed), bh = h / rows, bw = w / cols;
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols + 1; x++) { const ox = (y % 2) * bw / 2; const c = new THREE.Color(base); c.offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
    g.fillStyle = '#' + c.getHexString(); g.fillRect(x * bw + ox + 1.5, y * bh + 1.5, bw - 3, bh - 3); } });
const BRICK = ['#8e3428', '#a0402e', '#7e3024', '#9a4a34', '#8a3a2e'];
const DOORC = ['#2f5f8a', '#3f7a4a', '#2a4a6a', '#7a2a2a', '#f2f0ea'];
// Friesenhaus-Fassade: Klinker, weiße Sprossenfenster (je Modul 2 Fenster), dunkelgrüne Läden
function friesFacade(g, w, h, ci, door) {
  const bt = brickTex(BRICK[ci % 5], ci + 2, 10, 4).image; for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) g.drawImage(bt, x, y, 128, 128);
  const n = Math.round(w / 128), cw = w / n;
  for (let c = 0; c < n; c++) { const isDoor = door && c === Math.floor(n / 2);
    const x0 = c * cw;
    if (isDoor) { const dx = x0 + cw * 0.34, dw = cw * 0.32; g.fillStyle = '#f2f0ea'; g.fillRect(dx - 4, h * 0.22 - 4, dw + 8, h * 0.78 + 4);
      g.fillStyle = DOORC[ci % 5]; g.fillRect(dx, h * 0.22, dw, h * 0.78); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(dx + dw * 0.18, h * 0.3, dw * 0.64, h * 0.18); continue; }
    for (const fx of [0.14, 0.56]) { const x = x0 + cw * fx, ww = cw * 0.3, y = h * 0.28, hh = h * 0.46;
      g.fillStyle = '#f4f2ec'; g.fillRect(x - 4, y - 4, ww + 8, hh + 8);
      g.fillStyle = '#7fa6c0'; g.fillRect(x, y, ww, hh); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 2, y + 2, ww * 0.35, hh * 0.4);
      g.fillStyle = '#f4f2ec'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh / 3 - 2, ww, 4); g.fillRect(x, y + 2 * hh / 3 - 2, ww, 4);
      g.fillStyle = '#e8e2d6'; g.fillRect(x - 6, y + hh + 2, ww + 12, 6); } }
}
const FT = new Map();
const facadeTex = (ci, rep, door) => { const k = [ci, rep, door].join('|'); if (FT.has(k)) return FT.get(k);
  const t = canvasTex(128 * rep, 128, (g, w, h) => friesFacade(g, w, h, ci, door)); FT.set(k, t); return t; };
const reetTex = (seed = 4) => { const t = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#9a8460'; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ['#8a7452', '#a8926c', '#7c6848', '#b29c74'][i % 4]; g.fillRect(r() * W, r() * H, 1.5, 6 + r() * 10); }
  g.fillStyle = 'rgba(60,50,30,0.18)'; for (let y = 0; y < H; y += 32) g.fillRect(0, y, W, 3); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const grassTex = (seed = 2) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#8cbf62'; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 1800; i++) { g.fillStyle = ['#7fb257', '#98c96c', '#86b95c', '#a2d074'][i % 4]; g.fillRect(r() * W, r() * H, 2, 3 + r() * 3); } });
const plankTex = () => canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#c79a68', '#bb8e5e', '#d2a672', '#c29462'][i % 4]; g.fillRect(0, i * h / 8, w, h / 8); }
  g.fillStyle = 'rgba(80,45,20,0.25)'; for (let i = 0; i < 8; i++) { g.fillRect(0, i * h / 8, w, 2); g.fillRect(((i * 97) % 200) + 20, i * h / 8, 2, h / 8); } }, [3, 3]);
const tileTex = () => { const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9cdd2'; g.fillRect(0, 0, w, h); const r = rng(31);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const c = new THREE.Color((x + y) % 2 ? '#f1efe9' : '#e2e6ea'); c.offsetHSL(0, 0, (r() - 0.5) * 0.03); g.fillStyle = '#' + c.getHexString(); g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// Delfter Kacheln (weiß-blau) für den Fliesenspiegel unten an der Wand
const delftTex = () => canvasTex(1024, 1024, (g, w, h) => { g.scale(4, 4); w = 256; h = 256; g.fillStyle = '#c8ccd4'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 64, Y = y * 64; g.fillStyle = '#f6f5f0'; g.fillRect(X + 2, Y + 2, 60, 60); g.strokeStyle = '#3d5fa8'; g.lineWidth = 2.5;
    for (const [cx, cy] of [[X + 2, Y + 2], [X + 62, Y + 2], [X + 2, Y + 62], [X + 62, Y + 62]]) { g.beginPath(); g.arc(cx, cy, 8, 0, 7); g.stroke(); }
    g.lineWidth = 3; g.beginPath(); if ((x + y) % 2) { g.arc(X + 32, Y + 32, 12, 0, 7); g.moveTo(X + 32, Y + 16); g.lineTo(X + 32, Y + 48); } else { g.moveTo(X + 20, Y + 42); g.quadraticCurveTo(X + 32, Y + 14, X + 44, Y + 42); g.moveTo(X + 26, Y + 44); g.lineTo(X + 38, Y + 44); } g.stroke(); } });
const fleeceTex = (a, b) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) g.fillRect(x * 16, y * 16, 16, 16); });
const soilTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, W, H); const r = rng(4);
  for (let i = 0; i < 1600; i++) { g.fillStyle = ['#5a3e28', '#7a5838', '#4e3420', '#86643f'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 2); } });
const netTex = () => { const t = canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(30,30,36,0.95)'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.moveTo(0, i * 16); g.lineTo(w, i * 16); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

export function buildWorld(scene) {
  const O = {};
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');

  // ================= Dorf: Wiese, Straße, Gehwege =================
  const gT = grassTex(); gT.wrapS = gT.wrapT = THREE.RepeatWrapping; gT.repeat.set(160, 160);
  add(scene, new THREE.PlaneGeometry(800, 800).rotateX(-PI / 2), mat('#ffffff', { map: gT }), [0, -0.002, 0], 0, 1, { cast: false, group: 'ground', noPass: true });
  const SX0 = 6.6, SX1 = 12.0;                                   // Dorfstraße entlang z
  const cobT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8e8a86'; g.fillRect(0, 0, w, h); const r = rng(9);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = ['#a29e98', '#8a8682', '#b0aca6', '#98948e'][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(x * 16 + 8 + (y % 2) * 8, y * 16 + 8, 7, 6.5, 0, 0, 7); g.fill(); } });
  cobT.wrapS = cobT.wrapT = THREE.RepeatWrapping; cobT.repeat.set((SX1 - SX0) / 4, 400 / 4);
  add(scene, new THREE.PlaneGeometry(SX1 - SX0, 400).rotateX(-PI / 2), mat('#ffffff', { map: cobT }), [(SX0 + SX1) / 2, 0.004, 0], 0, 1, { cast: false, group: 'street', noPass: true });
  const walkT = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#c9c2b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3aba0'; g.fillRect(0, 31, w, 2); g.fillRect(31, 0, 2, h); }); walkT.wrapS = walkT.wrapT = THREE.RepeatWrapping; walkT.repeat.set(2, 300);
  for (const x of [SX0 - 1.4, SX1]) add(scene, new THREE.PlaneGeometry(1.4, 400).rotateX(-PI / 2), mat('#ffffff', { map: walkT }), [x + 0.7, 0.008, 0], 0, 1, { cast: false, group: 'walk' + x, noPass: true });
  // Querstraßen
  for (const z of [-48, 40]) { const t2 = cobT.clone(); t2.needsUpdate = true; t2.repeat.set(300 / 4, 1.2); add(scene, new THREE.PlaneGeometry(300, 5).rotateX(-PI / 2), mat('#ffffff', { map: t2 }), [0, 0.006, z], 0, 1, { cast: false, group: 'qs' + z, noPass: true }); }

  // ================= Friesenhäuser =================
  const RT = reetTex(); const roofM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: RT });
  const FM = new Map();
  const facM = (ci, rep, door) => { const k = [ci, rep, door].join('|'); if (!FM.has(k)) FM.set(k, mat('#ffffff', { map: facadeTex(ci, rep, door) })); return FM.get(k); };
  const gableM = ci => { const t = brickTex(BRICK[ci % 5], ci + 5, 10, 4); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return mat('#ffffff', { map: t }); };
  const GM = [0, 1, 2, 3, 4].map(gableM);
  // Haus: Traufseite (Fassade) nach lokal +x. L entlang z, D Tiefe (x). Wände 2,8 m, Reetdach.
  const friesen = (cx, cz, ang, L, D, ci, key, opt = {}) => {
    const H = 2.8, gp = group(statics, [cx, 0, cz], [0, ang, 0]);
    const rep = Math.max(1, Math.round(L / 4)), fw = facM(ci, rep, true), fb = facM((ci + 2) % 5, rep, false), fs = facM((ci + 1) % 5, Math.max(1, Math.round(D / 4)), false);
    addS(gp, boxB(D, H, L), [fw, fb, mat('#6a4a3a'), mat('#6a4a3a'), fs, fs], [0, 0, 0], 0, 1, key, NC);
    const rh = D * 0.62 + 0.6;
    const pg = prismZ(D + 1.0, rh, L + 0.8); { const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i) * 0.5); }
    addS(gp, pg, [GM[ci % 5], roofM], [0, H - 0.25, 0], 0, 1, key + 'r', NC);
    addS(gp, boxB(0.6, 1.4, 0.6), mat(BRICK[(ci + 3) % 5]), [-D * 0.15, H + rh * 0.6, L * 0.22], 0, 1, key + 'c', NC);
    if (opt.gaube) { addS(gp, boxB(1.2, 1.1, 1.6), mat('#f4f2ec'), [D / 2 - 0.2, H + 0.2, 0], 0, 1, key + 'g', NC); addS(gp, boxB(1.3, 0.12, 1.8), roofM, [D / 2 - 0.2, H + 1.3, 0], [0, 0, -0.15], 1, key + 'gr', NC);
      addS(gp, boxB(0.02, 0.6, 0.9), mat('#7fa6c0'), [D / 2 + 0.41, H + 0.4, 0], 0, 1, key + 'gw', NC); }
    return gp; };
  const R = rng(21);
  // unsere Straßenseite (Fassade nach +x, Vorderkante x = FRONT): Nachbarn links/rechts
  const ours = [[-34, 12], [-19, 13], [19, 13], [34, 12], [-62, 14], [62, 14], [-80, 12], [80, 12]];
  ours.forEach(([z, L], k) => { const D = 9; friesen(FRONT - D / 2, z, 0, L, D, (k + 1) % 5, 'u' + (k % 3), { gaube: k % 2 }); });
  // gegenüber (Fassade nach −x)
  const opp = [[-70, 13], [-52, 12], [-30, 14], [-11, 12], [7, 13], [26, 12], [46, 14], [66, 12]];
  opp.forEach(([z, L], k) => { const D = 9, x0 = SX1 + 1.4 + 3.2; friesen(x0 + D / 2, z, PI, L, D, (k + 3) % 5, 'o' + (k % 3), { gaube: (k + 1) % 2 }); BLOCKS.push([x0, x0 + D, z - L / 2, z + L / 2]); });
  // Reihen dahinter (Raster mit Gärten)
  for (let i = 0; i < 6; i++) for (let j = -5; j <= 5; j++) { const z = j * 18 + (i % 2) * 7, ci = (i * 3 + j + 20) % 5;
    friesen(SX1 + 30 + i * 20, z, PI + (j % 2) * 0.05, 11 + (j % 3), 8.5, ci, 'g' + ((i + j + 20) % 3));
    friesen(FRONT - 26 - i * 20, z + 4, (j % 2) * 0.05, 11 + ((j + 1) % 3), 8.5, (ci + 2) % 5, 'h' + ((i * 2 + j + 20) % 3)); }
  // Bäume (runde Kronen), Hecken in den Vorgärten, Laternen
  const crownM = ['#6f9f52', '#7cab5c', '#5f8f48'].map(c => mat(c)), trunkM = mat('#6a4a32'), hedgeM = mat('#5f8f48');
  const tree = (x, z, s, k) => { addS(statics, new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 2.6 * s, 8).translate(0, 1.3 * s, 0), trunkM, [x, 0, z], 0, 1, 'trunk', NC);
    addS(statics, new THREE.IcosahedronGeometry(1.7 * s, 1), crownM[k % 3], [x, 3.4 * s, z], [0, k, 0], [1, 0.9, 1], 'crown' + (k % 3), NC); };
  for (let z = -90; z <= 90; z += 15) { tree(SX1 + 3.0, z + 4, 1.1, Math.abs(z)); tree(SX0 - 2.6, z + 11, 1.0, Math.abs(z) + 1); }
  for (let i = 0; i < 160; i++) { const a = R() * PI * 2, rr = 25 + R() * 80, x = Math.cos(a) * rr + 10, z = Math.sin(a) * rr; if (Math.abs(x - 9) < 14 || (x > FRONT - 12 && x < FRONT + 2 && Math.abs(z) < 9)) continue; tree(x, z, 0.8 + R() * 0.6, i); }
  // Vorgarten vor unserem Haus: Klinkermauer, Hecke, Pforte, Rosen, Bank
  for (const [z0, z1] of [[-9, -0.9], [0.9, 9]]) { addS(statics, boxB(0.3, 0.55, z1 - z0), mat(BRICK[1]), [SX0 - 1.55, 0, (z0 + z1) / 2], 0, 1, 'vgm', NC); addS(statics, boxB(0.5, 0.45, z1 - z0 - 0.2), hedgeM, [SX0 - 2.0, 0.0, (z0 + z1) / 2], 0, 1, 'vgh', NC); }
  addS(statics, boxB(1.0, 0.03, 1.8), mat('#c9c2b8'), [FRONT + 0.5, 0.012, 0], 0, 1, 'vgw', NC);
  for (let x = FRONT + 1.0; x < SX0 - 1.4; x += 0.6) addS(statics, boxB(0.5, 0.025, 1.0), mat('#d6cfc4'), [x + 0.3, 0.012, 0], 0, 1, 'vgw2', NC);
  for (let k = 0; k < 7; k++) { const z = -7 + k * 2.1; if (Math.abs(z) < 1.4) continue; addS(statics, new THREE.IcosahedronGeometry(0.35, 1), mat(['#5f8f48', '#6a9a50'][k % 2]), [FRONT + 0.7, 0.3, z], 0, [1, 0.9, 1], 'rose', NC);
    for (let b = 0; b < 4; b++) addS(statics, new THREE.SphereGeometry(0.07, 8, 6), mat(['#e8506a', '#f2f0ea', '#f29ab0'][k % 3]), [FRONT + 0.7 + Math.cos(b * 1.6) * 0.28, 0.45 + (b % 2) * 0.12, z + Math.sin(b * 1.6) * 0.28], 0, 1, 'roseB' + (k % 3), NC); }
  for (let z = -80; z <= 80; z += 14) { addS(statics, new THREE.CylinderGeometry(0.06, 0.08, 3.8, 8), dark, [SX1 + 0.6, 1.9, z + 3], 0, 1, 'lamp', NC); addS(statics, boxB(0.36, 0.45, 0.36), mat('#2f3a3a'), [SX1 + 0.6, 3.8, z + 3], 0, 1, 'lampB', NC); }
  // geparkte Autos + Fahrräder
  const car = (x, z, c, ry) => { const cg = group(statics, [x, 0, z], [0, ry, 0]); addS(cg, boxB(1.75, 0.75, 4.0), mat(c), [0, 0.3, 0], 0, 1, 'car' + c, NC);
    addS(cg, boxB(1.55, 0.55, 2.1), mat(c), [0, 1.05, -0.2], 0, 1, 'car' + c, NC); addS(cg, boxB(1.57, 0.4, 1.7), mat('#6f8ea6'), [0, 1.12, -0.2], 0, 1, 'carG', NC);
    for (const [wx, wz] of [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]]) addS(cg, new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14).rotateZ(PI / 2), dark, [wx, 0.32, wz], 0, 1, 'wheel', NC); };
  car(SX1 - 1.2, -9, '#d84a3c', 0); car(SX1 - 1.2, 16, '#3f6a9a', PI); car(SX0 + 1.2, 26, '#e8e2d6', 0); car(SX0 + 1.2, -24, '#5f8f6a', PI);
  // Deich-Ring als Horizont, Leuchtturm, Windmühle, Kirche
  { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(150 + u * 24, Math.sin(u * PI) * 9)); }
    add(scene, new THREE.LatheGeometry(pts, 96), mat('#9cc874'), [10, 0, 0], 0, 1, { cast: false, group: 'deich' });
    for (let a = 0; a < 140; a++) { const ang = a / 140 * PI * 2, rr = 120 + (a % 3) * 6; friesen(10 + Math.cos(ang) * rr, Math.sin(ang) * rr, -ang + PI, 12, 8, a % 5, 'ring' + (a % 3)); }
    const lh = group(statics, [10 + Math.cos(-0.5) * 162, 9, Math.sin(-0.5) * 162]);
    for (let k = 0; k < 6; k++) addS(lh, new THREE.CylinderGeometry(3.2 - k * 0.3, 3.5 - k * 0.3, 4.5, 20).translate(0, 2.25, 0), mat(k % 2 ? '#f4f2ec' : '#d23a32'), [0, k * 4.5, 0], 0, 1, 'lh' + (k % 2), NC);
    addS(lh, new THREE.CylinderGeometry(2.0, 2.0, 3, 16).translate(0, 1.5, 0), mat('#f2e6a0'), [0, 27, 0], 0, 1, 'lhL', NC); addS(lh, new THREE.ConeGeometry(2.6, 3, 16).translate(0, 1.5, 0), mat('#2f3a3a'), [0, 30, 0], 0, 1, 'lhD', NC);
    const wm = group(statics, [10 + Math.cos(2.4) * 140, 0, Math.sin(2.4) * 140], [0, 0.6, 0]);
    addS(wm, new THREE.CylinderGeometry(3.2, 5.5, 14, 8).translate(0, 7, 0), mat('#f2f0ea'), [0, 0, 0], 0, 1, 'wm', NC); addS(wm, new THREE.ConeGeometry(4, 4, 8).translate(0, 2, 0), roofM, [0, 14, 0], 0, 1, 'wmR', NC);
    for (let k = 0; k < 4; k++) addS(wm, boxB(1.4, 11, 0.3), mat('#8a5a3a'), [0, 15, 4.2], [0, 0, k * PI / 2 + 0.3], 1, 'wmF', NC);
    const ch = group(statics, [-60, 0, -40]); addS(ch, boxB(14, 9, 8), mat(BRICK[2]), [0, 0, 0], 0, 1, 'ch', NC); addS(ch, prismZ(9, 6, 14).rotateY(PI / 2), [GM[2], roofM], [0, 9, 0], 0, 1, 'chR', NC);
    addS(ch, boxB(5, 18, 5), mat(BRICK[2]), [8, 0, 0], 0, 1, 'chT', NC); addS(ch, new THREE.ConeGeometry(3.8, 12, 4).translate(0, 6, 0), mat('#4a5a5a'), [8, 18, 0], [0, PI / 4, 0], 1, 'chS', NC); }

  // ================= Unser Haus (Hülle; innen ausgeblendet) =================
  { O.shell = group(scene); const D = 9, L = 14, H = 2.8;
    add(O.shell, boxB(D, H, L), [facM(0, 4, false), facM(2, 4, false), mat('#6a4a3a'), mat('#6a4a3a'), facM(1, 2, false), facM(1, 2, false)], [FRONT - D / 2, 0, 0], 0, 1, { group: 'shell', cast: false });
    const pg = prismZ(D + 1.0, D * 0.62 + 0.6, L + 0.8); { const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i) * 0.5); }
    add(O.shell, pg, [GM[0], roofM], [FRONT - D / 2, H - 0.25, 0], 0, 1, { group: 'shellR', cast: false });
    add(O.shell, boxB(1.2, 1.1, 1.8), mat('#f4f2ec'), [FRONT - 0.2, H + 0.2, 3.5], 0, 1, { group: 'shellG', cast: false });
    add(O.shell, boxB(0.02, 0.6, 1.0), mat('#7fa6c0'), [FRONT + 0.41, H + 0.4, 3.5], 0, 1, { group: 'shellGw', cast: false });
    add(O.shell, boxB(0.6, 1.4, 0.6), mat(BRICK[3]), [FRONT - D * 0.65, H + 3.4, 3], 0, 1, { group: 'shellC', cast: false });
    add(O.shell, boxB(0.2, 0.4, 4.6), mat('#8a8580'), [FRONT + 0.1, 0, 0], 0, 1, { group: 'shellS', cast: false }); }

  // ================= Zimmer innen =================
  { const Rm = ROOM, t = 0.3;
    O.floorWood = add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#ffffff', { map: plankTex() }), [0, FY, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#f6f3ec'), [0, FY + Rm.h, 0], [PI / 2, 0, 0], 1, { cast: false, group: 'ceil' });
    const beamM = mat('#6a4a32');
    for (let k = 0; k < 4; k++) add(scene, boxB(Rm.x1 - Rm.x0 - 0.004, 0.16, 0.14), beamM, [0, FY + Rm.h - 0.16 - k * 0.0012, -1.5 + k * 1.0], 0, 1, { group: 'beam' + k, cast: false });
    // Wände: unten Delfter Kacheln (bis 1,05 m), darüber weißer Putz
    const H = Rm.h + 0.02, KH = 1.05;
    const dT = delftTex(); dT.wrapS = dT.wrapT = THREE.RepeatWrapping;
    const wallM = mat('#f4f0e6');
    const wall = (L, holes, name, tr) => { // Putz + Kachelband als zwei Lagen (Kacheln 4 mm davor)
      const g = wallGeo(L, H, holes, t); tr(g); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: name }); };
    const L = Rm.z1 - Rm.z0 + 2 * t;
    wall(L, WINS.map(([a, b]) => [a - Rm.z0 + t, WY[0] - FY, b - Rm.z0 + t, WY[1] - FY]), 'wallE', g => { g.rotateY(-PI / 2); g.translate(Rm.x1 + t, FY - 0.01, Rm.z0 - t); });
    wall(L, [[DOOR.z0 - Rm.z0 + t, 0.01, DOOR.z1 - Rm.z0 + t, DOOR.h]], 'wallW', g => { g.rotateY(-PI / 2); g.translate(Rm.x0, FY - 0.01, Rm.z0 - t); });
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z0 - t / 2], 0, 1, { group: 'wallN' });
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z1 + t / 2], 0, 1, { group: 'wallS' });
    // Kachelband (als Platten 5 mm vor der Wand, mit Aussparungen)
    const tiles = (w, x, z, ry, key, rep) => { const tt = dT.clone(); tt.needsUpdate = true; tt.repeat.set(rep, 2); add(scene, new THREE.PlaneGeometry(w, KH - 0.02), mat('#ffffff', { map: tt }), [x, FY + KH / 2, z], [0, ry, 0], 1, { group: key, cast: false }); };
    tiles(Rm.x1 - Rm.x0, 0, Rm.z0 + 0.005, 0, 'delN', 9.6); tiles(Rm.x1 - Rm.x0, 0, Rm.z1 - 0.005, PI, 'delS', 9.6);
    tiles(DOOR.z0 - Rm.z0, Rm.x0 + 0.005, (Rm.z0 + DOOR.z0) / 2, PI / 2, 'delW1', 5.1); tiles(Rm.z1 - DOOR.z1, Rm.x0 + 0.005, (DOOR.z1 + Rm.z1) / 2, PI / 2, 'delW2', 1.1);
    tiles(Rm.z1 - Rm.z0, Rm.x1 - 0.005, 0, -PI / 2, 'delE', 8);
    // Abschlussleiste über den Kacheln (ragt 2 cm heraus, Ecken versetzt)
    const capM = mat('#3d5fa8');
    add(scene, boxB(Rm.x1 - Rm.x0, 0.035, 0.025), capM, [0, FY + KH - 0.01, Rm.z0 + 0.012], 0, 1, { group: 'capN' });
    add(scene, boxB(Rm.x1 - Rm.x0 - 0.06, 0.04, 0.025), capM, [0, FY + KH - 0.012, Rm.z1 - 0.012], 0, 1, { group: 'capS' });
    add(scene, boxB(0.025, 0.033, Rm.z1 - Rm.z0 - 0.06), capM, [Rm.x1 - 0.012, FY + KH - 0.008, 0], 0, 1, { group: 'capE' });
    add(scene, boxB(0.025, 0.037, DOOR.z0 - Rm.z0 - 0.05), capM, [Rm.x0 + 0.012, FY + KH - 0.011, (Rm.z0 + DOOR.z0) / 2 + 0.01], 0, 1, { group: 'capW' });
    add(scene, boxB(0.025, 0.037, Rm.z1 - DOOR.z1 - 0.05), capM, [Rm.x0 + 0.012, FY + KH - 0.011, (Rm.z1 + DOOR.z1) / 2 - 0.01], 0, 1, { group: 'capW2' });
    // Fenster: weiße Sprossenfenster, Fensterbank, Gardinen (blau-weiß kariert)
    const winM = mat('#fbfaf6'), sillM = mat('#f0ece2');
    const curT = fleeceTex('#f4f2ec', '#8fb0dc');
    for (const [z0, z1] of WINS) { const zc = (z0 + z1) / 2, wz = z1 - z0, wh = WY[1] - WY[0], fx = Rm.x1 + 0.2;
      add(scene, boxB(0.36, 0.05, wz + 0.16), sillM, [Rm.x1 + 0.06, WY[0] - 0.05, zc], 0, 1, { group: 'sill' + z0 });
      for (const [y, h] of [[WY[0], 0.06], [WY[1] - 0.06, 0.06], [WY[0] + wh * 0.62, 0.045]]) add(scene, boxB(0.06, h, wz), winM, [fx, y, zc], 0, 1, { group: 'winF' });
      for (let k = 0; k <= 2; k++) add(scene, boxB(0.06, wh - 0.12, k === 1 ? 0.045 : 0.06), winM, [fx, WY[0] + 0.06, z0 + 0.03 + k * (wz - 0.06) / 2], 0, 1, { group: 'winF' });
      for (const fz of [z0 + wz * 0.25, z0 + wz * 0.75]) add(scene, boxB(0.035, wh * 0.62 - 0.08, 0.025), winM, [fx, WY[0] + 0.06, fz], 0, 1, { group: 'winF' });
      const shineW = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
      for (const [o, ww] of [[0.18, 0.05], [0.26, 0.02], [0.72, 0.04]]) add(scene, new THREE.PlaneGeometry(ww, wh * 0.5), shineW, [fx - 0.035, (WY[0] + WY[1]) / 2, z0 + o * wz], [0, PI / 2, 0.3], 1, { group: 'winS', cast: false, noPass: true });
      for (const s of [-1, 1]) { const cg = new THREE.BoxGeometry(0.06, wh + 0.35, 0.32); cg.translate(0, 0, 0); add(scene, cg, mat('#ffffff', { map: curT }), [Rm.x1 - 0.08, (WY[0] + WY[1]) / 2 + 0.12, zc + s * (wz / 2 + 0.2)], 0, 1, { group: 'cur' + z0 + s }); }
      add(scene, new THREE.CylinderGeometry(0.012, 0.012, wz + 1.0, 8).rotateX(PI / 2), mat('#8a6a4a'), [Rm.x1 - 0.08, WY[1] + 0.3, zc], 0, 1, { group: 'rod' + z0, cast: false });
      // Heizkörper
      add(scene, boxB(0.1, 0.45, 0.85), mat('#f4f2ec'), [Rm.x1 - 0.07, FY + 0.15, zc], 0, 1, { group: 'heat' + z0 });
      for (let k = 0; k < 9; k++) add(scene, boxB(0.115, 0.41, 0.012), mat('#e4e0d8'), [Rm.x1 - 0.07, FY + 0.17, zc - 0.38 + k * 0.095], 0, 1, { group: 'heatR' + z0, cast: false }); }
    // Tür (Westwand): grün gestrichene Kassettentür + Rahmen
    { const dz = (DOOR.z0 + DOOR.z1) / 2, dw = DOOR.z1 - DOOR.z0;
      add(scene, boxB(0.04, DOOR.h, dw), mat('#4f7a62'), [Rm.x0 - 0.06, FY, dz], 0, 1, { group: 'door' });
      for (const y of [0.25, 1.15]) for (const s of [-1, 1]) add(scene, boxB(0.015, 0.75, dw * 0.36), mat('#5f8a72'), [Rm.x0 - 0.035, FY + y, dz + s * dw * 0.22], 0, 1, { group: 'doorK' });
      add(scene, boxB(0.05, 0.04, 0.14), mat('#c9a64a'), [Rm.x0 - 0.015, FY + 1.02, DOOR.z0 + 0.12], 0, 1, { group: 'knob' });
      for (const z of [DOOR.z0 - 0.04, DOOR.z1 + 0.04]) add(scene, boxB(0.03, DOOR.h + 0.06, 0.08), winM, [Rm.x0 + 0.012, FY, z], 0, 1, { group: 'doorR' });
      add(scene, boxB(0.03, 0.08, dw + 0.16), winM, [Rm.x0 + 0.012, FY + DOOR.h, dz], 0, 1, { group: 'doorR' }); }
    // Sockelleisten
    for (const [z, k] of [[Rm.z0 + 0.012, 'N'], [Rm.z1 - 0.012, 'S']]) add(scene, boxB(Rm.x1 - Rm.x0 - 0.03, 0.07, 0.016), mat('#3d5fa8'), [0, FY, z], 0, 1, { group: 'skirt' + k, cast: false });
    // Kommode (Südwand rechts) mit Lampe, Pflanze, Bilderrahmen
    { const kx = 1.35, kz = Rm.z1 - 0.24, km = mat('#e9e2d2'), kd = mat('#d9cfba');
      add(scene, boxB(0.95, 0.82, 0.44), km, [kx, FY + 0.002, kz], 0, 1, { group: 'kom' });
      for (let r = 0; r < 3; r++) { add(scene, boxB(0.88, 0.22, 0.012), kd, [kx, FY + 0.06 + r * 0.25, kz - 0.226], 0, 1, { group: 'komS' + r }); add(scene, new THREE.SphereGeometry(0.018, 10, 8), mat('#8a6a4a'), [kx, FY + 0.17 + r * 0.25, kz - 0.24], 0, 1, { group: 'komK' + r }); }
      add(scene, new THREE.CylinderGeometry(0.05, 0.07, 0.3, 14).translate(0, 0.15, 0), mat('#3d5fa8'), [kx - 0.25, FY + 0.82, kz], 0, 1, { group: 'kl' });
      add(scene, new THREE.ConeGeometry(0.16, 0.18, 20, 1, true).translate(0, 0.09, 0), new THREE.MeshLambertMaterial({ color: '#f6efd8', side: THREE.DoubleSide }), [kx - 0.25, FY + 1.1, kz], 0, 1, { group: 'klS' });
      add(scene, new THREE.CylinderGeometry(0.09, 0.07, 0.14, 14).translate(0, 0.07, 0), mat('#c9805a'), [kx + 0.25, FY + 0.82, kz], 0, 1, { group: 'kp' });
      for (let l = 0; l < 7; l++) { const a = l * 0.9; add(scene, new THREE.SphereGeometry(1, 10, 8), mat(['#4f8f4a', '#5f9f55'][l % 2]), [kx + 0.25 + Math.cos(a) * 0.08, FY + 1.02 + (l % 3) * 0.05, kz + Math.sin(a) * 0.08], [0.3, a, 0.5], [0.1, 0.02, 0.06], { group: 'kpl' }); }
      const pic = canvasTex(200, 150, (g, w, h) => { g.fillStyle = '#bfe0f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6f9f'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = '#e9d8a8'; g.fillRect(0, h * 0.82, w, h * 0.18);
        g.fillStyle = '#d23a32'; g.fillRect(w * 0.7, h * 0.25, 14, h * 0.4); g.fillStyle = '#f4f2ec'; g.fillRect(w * 0.7, h * 0.35, 14, 10); g.fillRect(w * 0.7, h * 0.5, 14, 10); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(40, h * 0.6); g.lineTo(60, h * 0.3); g.lineTo(62, h * 0.6); g.fill(); });
      add(scene, box(0.72, 0.54, 0.02), new THREE.MeshLambertMaterial({ map: pic }), [kx, FY + 1.6, Rm.z1 - 0.02], [0, PI, 0], 1, { group: 'pic', cast: false });
      add(scene, box(0.78, 0.6, 0.012), mat('#2a2e34'), [kx, FY + 1.6, Rm.z1 - 0.008], 0, 1, { group: 'picF', cast: false }); }
    // Sessel (Ecke vorne rechts unter Fenster 1)
    { const ax = 1.85, az = -0.95, am = mat('#d8a84a'), am2 = mat('#c8983a');
      O.chair = group(scene, [ax, FY + 0.002, az]);
      add(O.chair, boxB(0.7, 0.4, 0.7), am, [0, 0, 0], 0, 1, { group: 'arm' }); add(O.chair, boxB(0.16, 0.82, 0.7), am2, [0.27, 0, 0], 0, 1, { group: 'arm' });
      for (const s of [-1, 1]) add(O.chair, boxB(0.7, 0.58, 0.12), am2, [0, 0, s * 0.3], 0, 1, { group: 'arm' });
      add(O.chair, boxB(0.3, 0.28, 0.1), mat('#3d5fa8'), [0.12, 0.42, 0], [0, PI / 2, -0.2], 1, { group: 'armK' }); }
    // Deckenlampe (Emaille-Schirm)
    O.ceilLampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffe2a0', emissiveIntensity: 0.2 });
    add(scene, new THREE.CylinderGeometry(0.004, 0.004, 0.6, 6), dark, [0, FY + Rm.h - 0.3, 0], 0, 1, { group: 'pl' });
    add(scene, new THREE.ConeGeometry(0.22, 0.16, 24, 1, true).translate(0, -0.08, 0), new THREE.MeshLambertMaterial({ color: '#f4f2ec', side: THREE.DoubleSide }), [0, FY + Rm.h - 0.6, 0], 0, 1, { group: 'plS' });
    add(scene, new THREE.SphereGeometry(0.05, 12, 8), O.ceilLampM, [0, FY + Rm.h - 0.72, 0], 0, 1, { group: 'plB', cast: false });
    // Teppich (rollt sich beim Umbau ein)
    O.rugTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9533f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f4ead6'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(30, 30, w - 60, h - 60);
      g.fillStyle = '#f4ead6'; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { g.beginPath(); const x = 58 + i * 35, y = 58 + j * 35; g.moveTo(x, y - 9); g.lineTo(x + 9, y); g.lineTo(x, y + 9); g.lineTo(x - 9, y); g.fill(); } });
    O.rug = group(scene, [1.3, FY + 0.004, 0.2]);
    O.rugM = add(O.rug, boxB(1.6, 0.01, 1.7), [mat('#c04a38'), mat('#c04a38'), mat('#ffffff', { map: O.rugTex }), mat('#c04a38'), mat('#c04a38'), mat('#c04a38')], [-0.8, 0, 0], 0, 1, { group: 'rug', cast: false });
    O.rugRoll = add(O.rug, new THREE.CylinderGeometry(1, 1, 1.7, 18).rotateX(PI / 2), mat('#c04a38'), [0, 0, 0], 0, 1, { group: 'rugR' }); O.rugRoll.visible = false;
  }

  // ================= Einzug: Transportbox, Körnernapf, Nagerfutter-Tüte =================
  { const B = BOX, Bx = group(scene, [B.x, FY + 0.003, B.z]); O.box = Bx;
    const pl = mat('#6fb5e0'), pl2 = mat('#4f97c8'), gr = mat('#e6e9ee');
    add(Bx, boxB(B.w - 0.006, 0.012, B.d - 0.006), pl2, [0, 0.002, 0], 0, 1, { group: 'box' });
    add(Bx, boxB(0.012, B.h, B.d), pl, [-B.w / 2 + 0.006, 0.002, 0], 0, 1, { group: 'box' }); add(Bx, boxB(0.012, B.h, B.d), pl, [B.w / 2 - 0.006, 0.002, 0], 0, 1, { group: 'box' });
    add(Bx, boxB(B.w - 0.024, B.h, 0.012), pl, [0, 0.002, -B.d / 2 + 0.006], 0, 1, { group: 'box' });
    add(Bx, boxB(B.w + 0.014, 0.02, B.d + 0.014), pl2, [0, B.h + 0.002, 0], 0, 1, { group: 'boxT' });
    add(Bx, new THREE.TorusGeometry(0.05, 0.008, 6, 14, PI), dark, [0, B.h + 0.022, 0], 0, 1, { group: 'boxH' });
    for (let k = 0; k < 6; k++) for (const s of [-1, 1]) add(Bx, box(0.004, 0.06, 0.03), dark, [s * (B.w / 2 + 0.001), B.h * 0.6, -0.2 + k * 0.08], 0, 1, { group: 'boxV', cast: false });
    O.boxDoor = group(Bx, [-B.w / 2 + 0.01, 0.016, B.d / 2 + 0.002]); const dg = group(O.boxDoor, [0, 0, 0]);
    for (let k = 0; k < 7; k++) add(dg, boxB(0.006, B.h - 0.02, 0.006), gr, [0.02 + k * (B.w - 0.05) / 6, 0, 0], 0, 1, { group: 'boxD' });
    for (const y of [0, B.h - 0.026]) add(dg, boxB(B.w - 0.02, 0.008, 0.008), gr, [B.w / 2 - 0.01, y, 0], 0, 1, { group: 'boxD' });
    O.boxDoorG = dg; }
  { O.napf = group(scene, [NAPF.x, FY + 0.003, NAPF.z]);
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.06 + 0.035 * u, u * 0.05)); }
    add(O.napf, new THREE.LatheGeometry(pts, 28), new THREE.MeshLambertMaterial({ color: '#f2c14e', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'napf' });
    add(O.napf, new THREE.CircleGeometry(0.06, 24).rotateX(-PI / 2), mat('#e0ac3a'), [0, 0.004, 0], 0, 1, { group: 'napf', cast: false });
    const r = rng(8), cm = [mat('#e9c46a'), mat('#c99a4a'), mat('#6a8a3a'), mat('#f2e6c0')];
    for (let k = 0; k < 46; k++) { const a = r() * PI * 2, rr = Math.sqrt(r()) * 0.075; add(O.napf, new THREE.SphereGeometry(1, 6, 5), cm[k % 4], [Math.cos(a) * rr, 0.038 + r() * 0.012, Math.sin(a) * rr], [r(), r(), 0], [0.008, 0.005, 0.006], { group: 'seed' + (k % 4), cast: false }); }
    // Tüte „Nagerfutter“
    const bagT = canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#7fbf5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f2ec'; g.fillRect(8, 40, w - 16, 52); g.fillStyle = '#2f5a2a'; g.font = 'bold 19px sans-serif'; g.textAlign = 'center'; g.fillText('NAGER-', w / 2, 62); g.fillText('FUTTER', w / 2, 84);
      g.fillStyle = '#e9c46a'; for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse(20 + (i % 4) * 28, 112 + Math.floor(i / 4) * 16, 7, 5, 0.4, 0, 7); g.fill(); } });
    add(O.napf, boxB(0.16, 0.24, 0.08), [mat('#6faf4a'), mat('#6faf4a'), mat('#6faf4a'), mat('#6faf4a'), mat('#ffffff', { map: bagT }), mat('#6faf4a')], [0.12, 0, -0.17], [0, -0.35, 0.08], 1, { group: 'bag' }); }

  // ================= Kleintierkäfig (zu eng) =================
  { const C = CAGE, cx = (C.x0 + C.x1) / 2, cz = (C.z0 + C.z1) / 2, w = C.x1 - C.x0, d = C.z1 - C.z0;
    O.cage = group(scene, [cx, FY + 0.003, cz]);
    O.cageTray = add(O.cage, boxB(w, 0.12, d), mat('#5aa0d8'), [0, 0, 0], 0, 1, { group: 'cageT' });
    add(O.cage, boxB(w - 0.04, 0.006, d - 0.04), mat('#efd9a0'), [0, 0.123, 0], 0, 1, { group: 'cageE', cast: false });
    const wm = mat('#f2f2f4'); O.cageBars = [];
    const side = (len, along, pos, rot) => { const g = group(O.cage, pos, [0, rot, 0]); const n = Math.round(len / 0.035);
      for (let k = 0; k <= n; k++) add(g, boxB(0.005, C.h - 0.12, 0.005), wm, [0, 0, -len / 2 + k * len / n], 0, 1, { group: 'cageB', cast: false });
      add(g, boxB(0.008, 0.008, len), wm, [0, C.h - 0.125, 0], 0, 1, { group: 'cageB', cast: false }); O.cageBars.push(g); return g; };
    side(d, 'z', [-w / 2 + 0.004, 0.12, 0], 0); side(d, 'z', [w / 2 - 0.004, 0.12, 0], 0);
    side(w, 'x', [0, 0.12, -d / 2 + 0.004], PI / 2); side(w, 'x', [0, 0.12, d / 2 - 0.004], PI / 2);
    O.cageTop = group(O.cage, [0, C.h - 0.003, 0]); for (let k = 0; k <= Math.round(w / 0.035); k++) add(O.cageTop, boxB(0.005, 0.005, d), wm, [-w / 2 + k * 0.035, 0, 0], 0, 1, { group: 'cageB', cast: false });
    add(O.cage, new THREE.CylinderGeometry(0.04, 0.04, 0.05, 14).translate(0, 0.025, 0), mat('#f2c14e'), [w / 2 - 0.08, 0.116, 0], 0, 1, { group: 'cageN' }); }

  // ================= Futterstelle („Fleischbar“) =================
  { O.feed = group(scene, [(FEED.x0 + FEED.x1) / 2, TILE_Y + 0.004, FEED.z]);
    const bt = canvasTex(256, 96, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = ['#f4efe4', '#ece5d6', '#f7f2e8', '#efe8da'][i]; g.fillRect(0, i * h / 4, w, h / 4); g.fillStyle = 'rgba(120,110,90,0.35)'; g.fillRect(0, i * h / 4, w, 2); } });
    O.board = add(O.feed, boxB(FEED.x1 - FEED.x0, 0.025, FEED.d), [mat('#3d5fa8'), mat('#3d5fa8'), mat('#ffffff', { map: bt }), mat('#3d5fa8'), mat('#3d5fa8'), mat('#3d5fa8')], [0, 0, 0], 0, 1, { group: 'board' });
    O.boardRim = add(O.feed, boxB(FEED.x1 - FEED.x0, 0.05, 0.025), mat('#2f4f8a'), [0, 0, -FEED.d / 2 + 0.0125], 0, 1, { group: 'boardR' });
    const steel = mat('#c9d0d8'), steelIn = mat('#aeb6c0');
    O.bowls = BOWLS.map(([x, z], k) => { const g = group(scene, [x, TILE_Y + 0.03, z]);
      const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector2(0.075 + 0.025 * u, u * 0.05)); }
      add(g, new THREE.LatheGeometry(pts, 28), new THREE.MeshLambertMaterial({ color: '#c9d0d8', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'bowl' + k });
      add(g, new THREE.CircleGeometry(0.075, 24).rotateX(-PI / 2), steelIn, [0, 0.004, 0], 0, 1, { group: 'bowl' + k, cast: false }); return g; });
    const meatM = [mat('#d8566a'), mat('#c84a5c'), mat('#e47080')], fatM = mat('#f6e2e0');
    O.meat = []; const r = rng(17);
    BOWLS.forEach(([x, z], b) => { for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2 + r(), rr = k ? 0.035 + r() * 0.02 : 0;
      const m = group(scene, [x + Math.cos(a) * rr, TILE_Y + 0.03 + 0.018 + (k % 3) * 0.006, z + Math.sin(a) * rr], [r(), r() * 3, r()]);
      add(m, new THREE.BoxGeometry(0.032, 0.022, 0.026), meatM[k % 3], [0, 0, 0], 0, 1, { group: 'meat' + b + (k % 3) });
      add(m, new THREE.BoxGeometry(0.008, 0.024, 0.027), fatM, [0.012, 0, 0], 0, 1, { group: 'meat' + b + (k % 3) }); m.userData.y0 = m.position.y; O.meat.push(m); } });
    O.water = group(scene, [WATER[0], TILE_Y + 0.002, WATER[1]]);
    { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector2(0.08 + 0.02 * u, u * 0.055)); }
      add(O.water, new THREE.LatheGeometry(pts, 28), new THREE.MeshLambertMaterial({ color: '#3d7fc8', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'water' });
      O.waterSurf = add(O.water, new THREE.CircleGeometry(0.086, 28).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: '#8fd0f0', emissive: '#4fa0d0', emissiveIntensity: 0.25 }), [0, 0.042, 0], 0, 1, { group: 'waterS', cast: false }); } }

  // ================= Fliesenboden (Streifen fahren nacheinander ein) =================
  { const n = 8, w = (ROOM.x1 - ROOM.x0) / n, tt = tileTex(); O.tiles = [];
    for (let k = 0; k < n; k++) { const t2 = tt.clone(); t2.needsUpdate = true; t2.repeat.set(w / 0.5, (ROOM.z1 - ROOM.z0) / 0.5); t2.offset.set((k * w) / 0.5 % 1, 0);
      const g = group(scene, [ROOM.x0 + (k + 0.5) * w, FY + 0.005, ROOM.z0]);
      add(g, new THREE.PlaneGeometry(w + 0.002, ROOM.z1 - ROOM.z0).rotateX(-PI / 2).translate(0, 0, (ROOM.z1 - ROOM.z0) / 2), mat('#ffffff', { map: t2 }), [0, 0, 0], 0, 1, { group: 'tiles', cast: false }); O.tiles.push(g); } }

  // ================= Türgitter + Fensternetze =================
  { const dz = (DOOR.z0 + DOOR.z1) / 2, dw = DOOR.z1 - DOOR.z0 + 0.16, gm = mat('#f4f4f6');
    O.gate = group(scene, [ROOM.x0 + 0.06, TILE_Y, dz]); O.gateBars = [];
    const n = 16; for (let k = 0; k <= n; k++) O.gateBars.push(add(O.gate, boxB(0.018, 0.86, 0.018), gm, [0, 0, -dw / 2 + k * dw / n], 0, 1, { group: 'gate' }));
    O.gateRails = [0.06, 0.84].map(y => add(O.gate, boxB(0.03, 0.03, dw + 0.03), gm, [0, y, 0], 0, 1, { group: 'gate' }));
    const NT = netTex(); O.nets = WINS.map(([z0, z1], k) => { const t = NT.clone(); t.needsUpdate = true; const wz = z1 - z0, wh = WY[1] - WY[0]; t.repeat.set(wz / 0.09, wh / 0.09);
      const g = group(scene, [ROOM.x1 + 0.1, WY[1], (z0 + z1) / 2]);
      add(g, new THREE.PlaneGeometry(wz, wh).translate(0, -wh / 2, 0), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false }), [0, 0, 0], [0, -PI / 2, 0], 1, { group: 'net' + k, cast: false, noPass: true });
      add(g, boxB(0.03, 0.03, wz + 0.04), mat('#6a6e78'), [0, -0.03, 0], 0, 1, { group: 'netR' + k }); return g; }); }

  // ================= Gummistiefel (Loch) =================
  { O.boot = group(scene, [BOOT.x, TILE_Y, BOOT.z], [0, -0.4, 0]); const bm = mat('#f2c14e'), bd = mat('#d8a43a');
    add(O.boot, new THREE.CylinderGeometry(0.07, 0.065, 0.34, 20, 1, true).rotateZ(PI / 2), new THREE.MeshLambertMaterial({ color: '#f2c14e', side: THREE.DoubleSide }), [0, 0.07, 0], 0, 1, { group: 'boot' });
    add(O.boot, new THREE.CircleGeometry(0.066, 20).rotateY(PI / 2), mat('#2a2420'), [0.16, 0.07, 0], 0, 1, { group: 'bootIn', cast: false });
    add(O.boot, new THREE.SphereGeometry(1, 16, 12), bm, [-0.2, 0.06, 0.06], 0, [0.075, 0.062, 0.12], { group: 'boot' });
    add(O.boot, new THREE.TorusGeometry(0.07, 0.008, 8, 22).rotateY(PI / 2), bd, [0.17, 0.07, 0], 0, 1, { group: 'bootR' }); }

  // ================= Tunnelbahn: gerade Rohre, Kurven, Ausgang oben =================
  { const T = TUBE, tm = new THREE.MeshLambertMaterial({ color: '#3fa7c8', side: THREE.DoubleSide }), ring = mat('#2a7fa0'), inner = mat('#1f5a74');
    const tube = (len) => { const g = new THREE.CylinderGeometry(T.r, T.r, len, 24, 1, true); g.translate(0, len / 2, 0); return g; };
    // A: am Boden entlang der Westwand, z von 0,3 bis zc (in Richtung −z)
    O.tubeA = group(scene, [T.x, T.yb, T.z0], [-PI / 2, 0, 0]); const LA = T.z0 - T.zc;
    O.tubeAm = add(O.tubeA, tube(LA), tm, [0, 0, 0], 0, 1, { group: 'tubeA' });
    O.tubeAr = [0.02, LA * 0.33, LA * 0.66].map((y, k) => add(O.tubeA, new THREE.TorusGeometry(T.r + 0.004, 0.008, 8, 24).rotateX(PI / 2), ring, [0, y, 0], 0, 1, { group: 'tubeA' }));
    add(O.tubeA, new THREE.CircleGeometry(T.r - 0.002, 20).rotateX(PI / 2), inner, [0, 0.06, 0], 0, 1, { group: 'tubeAi', cast: false });
    // Stützen
    O.tubeFeet = [0.25, -0.5, -1.3].map(z => add(scene, boxB(0.1, T.yb - T.r - FY + 0.002, 0.04), mat('#2a7fa0'), [T.x, FY, z], 0, 1, { group: 'tubeF' }));
    // Steigrohr in der Ecke
    O.tubeB = group(scene, [T.x, T.yb + 0.15, T.zr]); const LB = T.yt - (T.yb + 0.15);
    O.tubeBm = add(O.tubeB, tube(LB), tm, [0, 0, 0], 0, 1, { group: 'tubeB' });
    O.tubeBr = [0.3, 0.65, 0.95].map(y => add(O.tubeB, new THREE.TorusGeometry(T.r + 0.004, 0.008, 8, 24).rotateX(PI / 2), ring, [0, y, 0], 0, 1, { group: 'tubeB' }));
    // Kurve unten (−z → +y) und oben (+y → +x)
    const elbow = (c, axis, start) => { const g = new THREE.TorusGeometry(0.15, T.r, 16, 20, PI / 2); return g; };
    O.elb1 = group(scene, [T.x, T.yb + 0.15, T.zc]); add(O.elb1, new THREE.TorusGeometry(0.15, T.r, 16, 20, PI / 2), tm, [0, 0, 0], [0, -PI / 2, PI], 1, { group: 'elb1' });
    O.elb2 = group(scene, [T.x + 0.15, T.yt, T.zr]); add(O.elb2, new THREE.TorusGeometry(0.15, T.r, 16, 20, PI / 2), tm, [0, 0, 0], [0, 0, PI / 2], 1, { group: 'elb2' });
    // Ausgang: kurzes Rohr nach +x, Trichter, Plattform
    O.exit = group(scene, [T.x + 0.15, T.yt + 0.15, T.zr]);
    add(O.exit, tube(T.xe - (T.x + 0.15)), tm, [0, 0, 0], [0, 0, -PI / 2], 1, { group: 'exit' });
    add(O.exit, new THREE.CylinderGeometry(T.r + 0.035, T.r, 0.06, 24, 1, true).translate(0, 0.03, 0), tm, [T.xe - (T.x + 0.15), 0, 0], [0, 0, -PI / 2], 1, { group: 'exitF' });
    add(O.exit, new THREE.TorusGeometry(T.r + 0.035, 0.009, 8, 24).rotateY(PI / 2), ring, [T.xe - (T.x + 0.15) + 0.06, 0, 0], 0, 1, { group: 'exitR' });
    O.plat = group(scene, [(PLAT.x0 + PLAT.x1) / 2, PLAT.y, (PLAT.z0 + PLAT.z1) / 2]);
    add(O.plat, boxB(PLAT.x1 - PLAT.x0, 0.03, PLAT.z1 - PLAT.z0), mat('#d9a96e'), [0, -0.03, 0], 0, 1, { group: 'plat' });
    add(O.plat, boxB(0.04, 0.2, 0.04), mat('#9a6a3a'), [0.18, -0.25, -0.17], [0, 0, 0.0], 1, { group: 'platB' });
    add(O.plat, boxB(0.2, 0.04, 0.04), mat('#9a6a3a'), [0.1, -0.08, -0.17], [0, 0, -0.6], 1, { group: 'platB' });
    add(O.plat, boxB(PLAT.x1 - PLAT.x0, 0.06, 0.02), mat('#c48a52'), [0, 0, (PLAT.z1 - PLAT.z0) / 2 - 0.01], 0, 1, { group: 'platR' }); }

  // ================= Buddelkiste: Holzkiste, Erde, bunte Bälle =================
  { const B = BUD, w = B.x1 - B.x0, d = B.z1 - B.z0; O.bud = group(scene, [(B.x0 + B.x1) / 2, TILE_Y + 0.002, (B.z0 + B.z1) / 2]);
    const plank = canvasTex(128, 64, (g, W, H) => { for (let i = 0; i < 3; i++) { g.fillStyle = ['#d9a96e', '#cf9e62', '#e0b47a'][i]; g.fillRect(0, i * H / 3, W, H / 3); g.fillStyle = 'rgba(90,50,20,0.45)'; g.fillRect(0, i * H / 3, W, 2); } });
    const km = mat('#ffffff', { map: plank });
    O.budFloor = add(O.bud, boxB(w, 0.02, d), mat('#b98a56'), [0, 0, 0], 0, 1, { group: 'budF' });
    O.budWalls = [[0, d / 2 - 0.011, w, 0.022], [0, -d / 2 + 0.011, w, 0.022], [-w / 2 + 0.011, 0, 0.022, d - 0.044], [w / 2 - 0.011, 0, 0.022, d - 0.044]].map(([x, z, ww, dd], k) => add(O.bud, boxB(ww, B.h, dd), km, [x, 0.02, z], 0, 1, { group: 'budW' + k }));
    O.budCaps = [[0, d / 2 - 0.011, w + 0.004, 0.03, 0.004], [0, -d / 2 + 0.011, w + 0.008, 0.03, 0.006], [-w / 2 + 0.011, 0, 0.03, d - 0.05, 0.005], [w / 2 - 0.011, 0, 0.03, d - 0.05, 0.007]].map(([x, z, ww, dd, e], k) => add(O.bud, boxB(ww, 0.015, dd), mat('#a8743f'), [x, 0.02 + B.h + e, z], 0, 1, { group: 'budC' + k }));
    const sT = soilTex(); sT.wrapS = sT.wrapT = THREE.RepeatWrapping; sT.repeat.set(2, 2);
    O.soil = add(O.bud, boxB(w - 0.046, 0.2, d - 0.046), [mat('#5a3e28'), mat('#5a3e28'), mat('#ffffff', { map: sT }), mat('#5a3e28'), mat('#5a3e28'), mat('#5a3e28')], [0, 0.02, 0], 0, 1, { group: 'soil', cast: false });
    const bc = ['#e8504a', '#f2c14e', '#4f97d8', '#5fb860', '#f08ac0', '#9b7fd0'], r = rng(29); O.balls = [];
    for (let k = 0; k < 16; k++) { let x, z, rr = 0.034; do { x = (r() - 0.5) * (w - 0.14); z = (r() - 0.5) * (d - 0.14); } while (Math.hypot(x + 0.02, z) < 0.2 || (x < 0 && z > 0.05));
      const m = add(O.bud, new THREE.SphereGeometry(rr, 16, 12), mat(bc[k % 6]), [x, 0.02 + 0.2 + rr * 0.7, z], 0, 1, { group: 'ball' + k }); m.userData.y0 = m.position.y; O.balls.push(m); }
    O.dirt = []; for (let k = 0; k < 10; k++) O.dirt.push(add(scene, new THREE.SphereGeometry(1, 8, 6), mat(['#5a3e28', '#7a5838'][k % 2]), [0, -5, 0], 0, 0.008, { group: 'dirt' + (k % 2), cast: false })); }

  // ================= Schlafecke: Halterungen, Hängematten, Schlafhaus mit Decke =================
  { const H = HAM, w = H.x1 - H.x0, cx = (H.x0 + H.x1) / 2, steel = mat('#d8dce2');
    O.hams = H.y.map((y, k) => { const g = group(scene, [cx, y, ROOM.z0]);
      const brk = [-1, 1].map(s => { const b = group(g, [s * (w / 2 + 0.01), 0, 0]);
        add(b, boxB(0.025, 0.025, H.d + 0.05), steel, [0, 0.02, (H.d + 0.05) / 2], 0, 1, { group: 'hamB' + k });
        add(b, boxB(0.025, 0.12, 0.02), steel, [0, -0.08, 0.012], 0, 1, { group: 'hamB' + k });
        add(b, boxB(0.025, 0.025, 0.16), steel, [0, -0.05, 0.07], [0.7, 0, 0], 1, { group: 'hamB' + k }); return b; });
      const fT = fleeceTex(k ? '#f2a7c8' : '#6fb5e0', k ? '#e889b0' : '#4f97c8');
      const cg = new THREE.CylinderGeometry(H.d / 2, H.d / 2, w, 24, 1, true, PI, PI); cg.rotateZ(PI / 2); cg.scale(1, 0.45, 1);
      const cloth = group(g, [0, 0.03, (H.d + 0.05) / 2]);
      add(cloth, cg, new THREE.MeshLambertMaterial({ color: '#ffffff', map: fT, side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'hamC' + k });
      for (const s of [-1, 1]) for (const sz of [-1, 1]) add(cloth, new THREE.CylinderGeometry(0.004, 0.004, 0.05, 6), mat('#8a8a8a'), [s * w / 2, 0.01, sz * H.d / 2 * 0.98], 0, 1, { group: 'hamS' + k, cast: false });
      return { g, brk, cloth }; });
    const HS = HOUSE; O.house = group(scene, [HS.x, TILE_Y + 0.002, HS.z]);
    const hw = mat('#e0b47a'), hr = mat('#c0603e');
    O.hFloor = add(O.house, boxB(HS.w, 0.015, HS.d), hw, [0, 0, 0], 0, 1, { group: 'hF' });
    // Vorderwand mit rundem Eingang (echtes Loch)
    { const s = new THREE.Shape(); s.moveTo(-HS.w / 2, 0); s.lineTo(HS.w / 2, 0); s.lineTo(HS.w / 2, HS.h); s.lineTo(-HS.w / 2, HS.h); s.closePath();
      const p = new THREE.Path(); p.absellipse(0.06, 0.085, 0.07, 0.07, 0, PI * 2, true); s.holes.push(p);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false }); O.hWalls = [add(O.house, g, hw, [0, 0.015, HS.d / 2 - 0.015], 0, 1, { group: 'hW0' })]; }
    O.hWalls.push(add(O.house, boxB(HS.w, HS.h, 0.015), hw, [0, 0.015, -HS.d / 2 + 0.0075], 0, 1, { group: 'hW1' }));
    for (const s of [-1, 1]) O.hWalls.push(add(O.house, boxB(0.015, HS.h, HS.d - 0.03), hw, [s * (HS.w / 2 - 0.0075), 0.015, 0], 0, 1, { group: 'hW' + (s + 3) }));
    O.hRoof = group(O.house, [0, HS.h + 0.015, 0]);
    for (const s of [-1, 1]) add(O.hRoof, boxB(HS.w + 0.06, 0.016, HS.d * 0.62), hr, [0, 0, s * HS.d * 0.26], [s * 0.42, 0, 0], 1, { group: 'hR' });
    O.blanket = add(O.house, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: fleeceTex('#f2c14e', '#e8a83a') }), [-0.05, 0.017, -0.02], 0, [0.16, 0.05, 0.12], { group: 'blanket' });
    O.blanket2 = add(O.house, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: fleeceTex('#8fd0a0', '#6fb880') }), [0.07, 0.017, 0.04], 0, [0.12, 0.04, 0.1], { group: 'blanket2' }); }

  // ================= Kletterregal („Spielturm“) =================
  { const S = SHELF, wood = mat('#d9a96e'), post = mat('#b0784a'), H = ROOM.h - 0.02;
    O.shelf = group(scene, [0, TILE_Y, 0]);
    O.posts = []; for (const x of [S.x0 + 0.03, (S.x0 + S.x1) / 2, S.x1 - 0.03]) for (const z of [S.z0 + 0.03, S.z1 - 0.03]) O.posts.push(add(O.shelf, boxB(0.05, H - 0.006, 0.05), post, [x, 0, z], 0, 1, { group: 'post' }));
    O.boards = S.lv.map((y, k) => { const left = k % 2 === 0; const x0 = left ? S.x0 + 0.03 : (S.x0 + S.x1) / 2, x1 = left ? (S.x0 + S.x1) / 2 : S.x1 - 0.03;
      const g = group(O.shelf, [(x0 + x1) / 2, y, (S.z0 + S.z1) / 2]);
      add(g, boxB(x1 - x0 + 0.04, 0.03, S.z1 - S.z0 - 0.02), wood, [0, 0, 0], 0, 1, { group: 'sb' + k });
      add(g, boxB(x1 - x0 + 0.04, 0.012, 0.36), mat(['#e8504a', '#4f97d8', '#5fb860', '#f2c14e', '#9b7fd0'][k]), [0, 0.03, 0], 0, 1, { group: 'sbm' + k, cast: false });
      g.userData.x = (x0 + x1) / 2; return g; });
    // Rampen mit Sprossen zwischen den Ebenen
    O.ramps = S.lv.slice(0, -1).map((y, k) => { const y2 = S.lv[k + 1], left = k % 2 === 0, xa = left ? (S.x0 + S.x1) / 2 - 0.1 : (S.x0 + S.x1) / 2 + 0.1, xb = left ? (S.x0 + S.x1) / 2 + 0.22 : (S.x0 + S.x1) / 2 - 0.22;
      const L = Math.hypot(xb - xa, y2 - y), ang = Math.atan2(y2 - y, xb - xa);
      const g = group(O.shelf, [xa, y + 0.03, S.z0 + 0.1], [0, 0, ang]);
      add(g, boxB(L, 0.015, 0.12).translate(L / 2, 0, 0), wood, [0, 0, 0], 0, 1, { group: 'ramp' + k });
      for (let r = 1; r < 6; r++) add(g, boxB(0.012, 0.012, 0.12), post, [r * L / 6, 0.015, 0], 0, 1, { group: 'rampS' + k, cast: false });
      g.userData.L = L; return g; });
    // Seil mit Knoten + Glocke, Sisal an Pfosten
    O.rope = add(O.shelf, new THREE.CylinderGeometry(0.012, 0.012, 0.6, 8).translate(0, -0.3, 0), mat('#d8c08a'), [S.x1 - 0.12, S.lv[4], S.z0 + 0.05], 0, 1, { group: 'rope' });
    O.bell = add(O.shelf, new THREE.ConeGeometry(0.03, 0.04, 14), mat('#e8c040'), [S.x1 - 0.12, S.lv[4] - 0.62, S.z0 + 0.05], 0, 1, { group: 'bell' }); }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8e4dc', 0.14 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  O.winLightM = new THREE.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0.12, depthWrite: false });
  O.winLight = WINS.map(([z0, z1]) => add(scene, new THREE.PlaneGeometry(1.1, (z1 - z0) * 0.92).rotateX(-PI / 2), O.winLightM, [ROOM.x1 - 0.75, FY + 0.012, (z0 + z1) / 2], [0, 0, 0], 1, { group: 'sunP', cast: false, noPass: true }));
  mergeStatics(statics);
  O.fer = makeFerretHQ('a'); scene.add(O.fer);
  O.fer2 = makeFerretHQ('b'); scene.add(O.fer2);
  return O;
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
