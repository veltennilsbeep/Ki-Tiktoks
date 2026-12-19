// Tier-Doku #22 – Kornnatter: Dachzimmer einer Stadtvilla im Advent (Winterabend, blaue Stunde).
// Innen: Dachschrägen mit Holzpaneelen, Kniestock, Gaube mit Sprossenfenster + Adventsstern + Lichterkette, Dielenboden,
// Weihnachtsbaum mit Lichtern + Geschenken, Sofa unter der Schräge, Bücherregal, Mini-Gefrierschrank, Tür mit Spalt.
// Außen: Villenstraße (Straße entlang x), Stadtvillen mit Walm-/Satteldächern, erleuchtete Fenster, kahle Bäume, Laternen,
// geparkte Autos, Raster aus Villen bis zum Horizont, Hügel-Ring mit Kirchturm.
// Einheiten = Meter. Dachboden y = FY. Ridge entlang x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { const m = add(parent, geo, material, pos, rot, scl, opts); m.userData.merge = key; return m; }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;
import { makeSnakeHQ, poseSnake, makeShed, SN, prepPath, lineOnPath } from './snake.js';
export { poseSnake };

// ================= Maße =================
export const FY = 6.0;                                          // Dachboden (2 Etagen darunter)
export const ROOM = { x0: -2.6, x1: 2.6, z0: -2.0, z1: 2.0, h: 2.5, flat: 0.8, knee: 0.9 };
export const DORM = { x0: 0.3, x1: 1.5, z1: 2.4, sill: 0.85, top: 2.2 };   // Gaube (+z)
export const DOOR = { z0: -0.4, z1: 0.4, h: 2.0, gap: 0.035 };              // Tür in der Ostwand (+x)
export const ceilAt = (x, z) => { const a = Math.abs(z); if (z > 0.8 && x > DORM.x0 && x < DORM.x1) return ROOM.h; return a < ROOM.flat ? ROOM.h : ROOM.h - (a - ROOM.flat) / (2.0 - ROOM.flat) * (ROOM.h - ROOM.knee); };
// Terrarium an der Westwand (−x) auf einem Unterschrank; Front (Glas) bei x = TER.x1
export const TER = { x0: -2.56, x1: -1.86, z0: -0.62, z1: 0.62, cab: 0.6, h: 0.78 };
export const TY = FY + TER.cab + 0.03;                          // Terrarienboden (Holz) – Oberkante
export const SOIL = 0.07;                                       // Erdschicht
export const BOX = { x: 0.15, z: 0.25 };                        // Faunabox (Einzug)
export const MOUSE = { x: 0.62, z: 0.05 };                      // Kleintierbox mit lebender Maus
export const FRZ = { x0: 2.0, x1: 2.52, z0: -1.42, z1: -0.88, h: 0.82 };   // Mini-Gefrierschrank (Tür nach −x)
export const TRAY = { x: 1.42, z: -1.12 };                      // Futterbrett auf dem Boden
export const HOUSE = { x0: -6.0, x1: 6.0, z0: -2.4, z1: 2.4 };   // unsere Villa (Außenmaße Wände)
export const BLOCKS = [];

// ---------- Texturen ----------
const plankTex = (c = ['#c99a6a', '#bf905f', '#d3a776', '#c49563'], rep = [3, 3]) => canvasTex(512, 512, (g, w, h) => { const r = rng(5); for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 4]; g.fillRect(0, i * h / 8, w, h / 8); }
  g.fillStyle = 'rgba(80,45,20,0.28)'; for (let i = 0; i < 8; i++) { g.fillRect(0, i * h / 8, w, 3); g.fillRect(((i * 197) % 400) + 40, i * h / 8, 3, h / 8); }
  g.strokeStyle = 'rgba(110,70,40,0.12)'; g.lineWidth = 2; for (let k = 0; k < 60; k++) { const y = r() * h, x = r() * w; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y + 3, x + 80, y - 3, x + 140, y); g.stroke(); } }, rep);
const paneelTex = () => canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = ['#e9d3ad', '#e2caa2', '#eed9b4', '#e5cea6'][i % 4]; g.fillRect(i * w / 10, 0, w / 10, h); }
  g.fillStyle = 'rgba(120,80,40,0.25)'; for (let i = 0; i < 10; i++) g.fillRect(i * w / 10, 0, 3, h); }, [1, 1]);
const wallpaperTex = () => canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d9e4d2'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.55)';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32; g.beginPath(); g.moveTo(cx, cy - 12); g.quadraticCurveTo(cx + 9, cy, cx, cy + 12); g.quadraticCurveTo(cx - 9, cy, cx, cy - 12); g.fill(); } }, [4, 3]);
const soilTex = () => canvasTex(2048, 2048, (g, W, H) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, W, H); const r = rng(4);
  for (let i = 0; i < 60000; i++) { g.fillStyle = ['#5a3e28', '#7a5838', '#4e3420', '#86643f', '#9a7a50'][i % 5]; g.beginPath(); g.ellipse(r() * W, r() * H, 2 + r() * 5, 1.5 + r() * 3.5, r() * 3, 0, 7); g.fill(); } }, [2, 2]);
const mossTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#5e8f3e'; g.fillRect(0, 0, W, H); const r = rng(8);
  for (let i = 0; i < 1600; i++) { g.fillStyle = ['#4e7f32', '#6fa04a', '#7cb050', '#3f6e2a'][i % 4]; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 4, 0, 7); g.fill(); } });
const stoneTex = (base = '#9a948a', seed = 3) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 900; i++) { const c = new THREE.Color(base); c.offsetHSL(0, 0, (r() - 0.5) * 0.16); g.fillStyle = '#' + c.getHexString(); g.fillRect(r() * W, r() * H, 3 + r() * 6, 2 + r() * 5); } });
const corkTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#7a5434'; g.fillRect(0, 0, W, H); const r = rng(12);
  for (let i = 0; i < 1400; i++) { g.fillStyle = ['#5e3e24', '#8e6640', '#6a4a2c', '#9a744a'][i % 4]; g.fillRect(r() * W, r() * H, 3 + r() * 8, 1.5 + r() * 3); } });
const tileRoofTex = (base) => { const t = canvasTex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(7);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 12; x++) { const c = new THREE.Color(base); c.offsetHSL(0, (r() - 0.5) * 0.06, (r() - 0.5) * 0.08); g.fillStyle = '#' + c.getHexString(); g.fillRect(x * W / 12 + (y % 2) * W / 24 + 1, y * H / 16 + 1, W / 12 - 2, H / 16 - 3); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x * W / 12 + (y % 2) * W / 24, y * H / 16 + H / 16 - 3, W / 12, 3); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const PLASTER = ['#efe4cc', '#e8d7b8', '#dfe6ea', '#f0ddd0', '#e6e2d4', '#d9d9cc'];
const ROOFC = ['#7a3a2c', '#4a4a50', '#8a4a34', '#5a3a30'];
// Fassade einer Villa am Abend: Putz, hohe Sprossenfenster (manche warm erleuchtet), Gesimsband; gibt [Farbe, Leuchten] zurück
const FT = new Map();
function facadeTex(ci, rep, floors = 2, seed = 1, door = false) { const k = [ci, rep, floors, seed, door].join('|'); if (FT.has(k)) return FT.get(k);
  const W = 128 * rep, H = 128 * floors; const r = rng(seed * 7 + ci);
  const lit = []; for (let f = 0; f < floors; f++) for (let c = 0; c < rep * 2; c++) lit.push(r() < 0.62);
  const draw = (emit) => (g) => { g.fillStyle = emit ? '#000000' : PLASTER[ci % PLASTER.length]; g.fillRect(0, 0, W, H);
    if (!emit) { g.fillStyle = 'rgba(0,0,0,0.08)'; for (let f = 1; f < floors; f++) g.fillRect(0, H - f * 128 - 6, W, 8); g.fillStyle = 'rgba(120,110,90,0.25)'; g.fillRect(0, H - 14, W, 14); }
    for (let f = 0; f < floors; f++) for (let c = 0; c < rep * 2; c++) { const x = c * 64 + 18, y = H - (f + 1) * 128 + 26, ww = 28, hh = 76, on = lit[f * rep * 2 + c];
      if (door && f === 0 && c === rep) { if (!emit) { g.fillStyle = '#4a3a30'; g.fillRect(x - 2, y + 10, ww + 4, hh + 16); g.fillStyle = '#e8c060'; g.fillRect(x + 4, y + 16, ww - 8, 14); } else { g.fillStyle = '#a07a30'; g.fillRect(x + 4, y + 16, ww - 8, 14); } continue; }
      if (emit) { if (on) { g.fillStyle = '#ffcf7a'; g.fillRect(x, y, ww, hh); } continue; }
      g.fillStyle = '#f6f2ea'; g.fillRect(x - 4, y - 4, ww + 8, hh + 8);
      g.fillStyle = on ? '#ffd890' : '#3e4f6a'; g.fillRect(x, y, ww, hh);
      if (on) { g.fillStyle = 'rgba(255,240,200,0.6)'; g.fillRect(x + 3, y + 3, ww - 6, hh * 0.4); g.fillStyle = 'rgba(180,90,60,0.35)'; g.fillRect(x, y, 5, hh); g.fillRect(x + ww - 5, y, 5, hh); }
      g.fillStyle = '#f6f2ea'; g.fillRect(x + ww / 2 - 2, y, 4, hh); g.fillRect(x, y + hh * 0.35, ww, 4);
      g.fillStyle = '#d8d0c0'; g.fillRect(x - 7, y + hh + 2, ww + 14, 6); g.fillRect(x - 5, y - 10, ww + 10, 6); } };
  const t = canvasTex(W, H, draw(false)), e = canvasTex(W, H, draw(true)); const res = [t, e]; FT.set(k, res); return res; }

export function buildWorld(scene) {
  const O = {};
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');

  // ================= Himmel (blaue Stunde) =================
  const skyT = canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1e2c58'); gr.addColorStop(0.35, '#34508a'); gr.addColorStop(0.5, '#6a7fb4'); gr.addColorStop(0.56, '#e8a27a'); gr.addColorStop(0.62, '#8a90b8'); gr.addColorStop(1, '#2a3050'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  O.sky = add(scene, new THREE.SphereGeometry(700, 32, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, depthWrite: false, fog: false }), [0, 0, 0], [0, 0, 0], 1, { cast: false, receive: false, noPass: true, group: 'sky' });
  O.sky.renderOrder = -1;

  // ================= Boden, Straße, Gehwege =================
  const gT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#6f8e5a'; g.fillRect(0, 0, W, H); const r = rng(2); for (let i = 0; i < 1800; i++) { g.fillStyle = ['#64824f', '#7a9a64', '#6c8a56', '#86a46e'][i % 4]; g.fillRect(r() * W, r() * H, 2, 3 + r() * 3); } });
  gT.wrapS = gT.wrapT = THREE.RepeatWrapping; gT.repeat.set(160, 160);
  add(scene, new THREE.PlaneGeometry(1200, 1200).rotateX(-PI / 2), mat('#ffffff', { map: gT }), [0, -0.002, 0], 0, 1, { cast: false, group: 'ground', noPass: true });
  const SZ0 = 7.0, SZ1 = 13.0;                                   // Straße entlang x
  const asT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a5c62'; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 2500; i++) { g.fillStyle = ['#525458', '#62646a', '#5e6064'][i % 3]; g.fillRect(r() * w, r() * h, 2, 2); } g.fillStyle = '#e8e4d8'; g.fillRect(0, h / 2 - 3, w * 0.5, 6); });
  asT.wrapS = asT.wrapT = THREE.RepeatWrapping; asT.repeat.set(400 / 6, 1);
  add(scene, new THREE.PlaneGeometry(400, SZ1 - SZ0).rotateX(-PI / 2), mat('#ffffff', { map: asT }), [0, 0.004, (SZ0 + SZ1) / 2], 0, 1, { cast: false, group: 'street', noPass: true });
  const walkT = canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#b9b4aa'; g.fillRect(0, 0, w, h); g.fillStyle = '#a39e94'; g.fillRect(0, 31, w, 2); g.fillRect(31, 0, 2, h); }); walkT.wrapS = walkT.wrapT = THREE.RepeatWrapping; walkT.repeat.set(300, 2);
  for (const z of [SZ0 - 1.6, SZ1]) add(scene, new THREE.PlaneGeometry(400, 1.6).rotateX(-PI / 2), mat('#ffffff', { map: walkT }), [0, 0.008, z + 0.8], 0, 1, { cast: false, group: 'walk' + z, noPass: true });
  for (const x of [-46, 42]) { const t2 = asT.clone(); t2.needsUpdate = true; t2.repeat.set(1, 300 / 6); add(scene, new THREE.PlaneGeometry(6, 300).rotateX(-PI / 2), mat('#ffffff', { map: t2 }), [x, 0.006, 0], 0, 1, { cast: false, group: 'qs' + x, noPass: true }); }

  // ================= Villen =================
  const RM = ROOFC.map(c => { const t = tileRoofTex(c); return new THREE.MeshLambertMaterial({ color: '#ffffff', map: t }); });
  const FM = new Map();
  const facM = (ci, rep, floors, seed, door) => { const k = [ci, rep, floors, seed, door].join('|'); if (!FM.has(k)) { const [t, e] = facadeTex(ci, rep, floors, seed, door); FM.set(k, new THREE.MeshLambertMaterial({ color: '#ffffff', map: t, emissive: '#ffffff', emissiveMap: e, emissiveIntensity: 0.9 })); } return FM.get(k); };
  // Satteldach-Prisma: Breite w (z), Höhe h, Länge d (x)
  const roofPrism = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); g.rotateY(PI / 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.4, uv.getY(i) * 0.4); return g; };
  // Villa: Front nach lokal +z; L entlang x, D Tiefe; 2 Etagen à 3 m; Satteldach; Gauben, Schornstein, Lichterkette
  const villa = (cx, cz, ang, L, D, ci, key, opt = {}) => {
    const H = 6.0, gp = group(statics, [cx, 0, cz], [0, ang, 0]), rep = Math.max(1, Math.round(L / 2.6)), seed = opt.seed ?? Math.round(cx * 3 + cz);
    const fr = facM(ci, rep, 2, seed, true), bk = facM((ci + 2) % 6, rep, 2, seed + 1, false), sd = facM((ci + 1) % 6, Math.max(1, Math.round(D / 2.6)), 2, seed + 2, false);
    addS(gp, boxB(L, H, D), [sd, sd, mat('#5a4a40'), mat('#5a4a40'), fr, bk], [0, 0, 0], 0, 1, key, NC);
    addS(gp, boxB(L + 0.3, 0.25, D + 0.3), mat('#e8e2d6'), [0, H - 0.25, 0], 0, 1, key + 'gs', NC);
    const rh = D * 0.5 + 0.6; const rm = RM[ci % 4];
    addS(gp, roofPrism(D + 0.9, rh, L + 0.6), rm, [0, H, 0], 0, 1, key + 'r' + (ci % 4), NC);
    addS(gp, boxB(0.6, 1.8, 0.6), mat('#8a4a3a'), [L * 0.25, H + rh * 0.55, -D * 0.1], 0, 1, key + 'c', NC);
    if (opt.gaube !== false) { const gx = (opt.gx ?? 0) * L; addS(gp, boxB(1.4, 1.5, 1.6), mat(PLASTER[(ci + 3) % 6]), [gx, H + 0.1, D / 2 - 0.5], 0, 1, key + 'g', NC);
      addS(gp, boxB(1.6, 0.14, 1.9), rm, [gx, H + 1.6, D / 2 - 0.45], [0.12, 0, 0], 1, key + 'gr' + (ci % 4), NC);
      addS(gp, boxB(0.9, 0.9, 0.04), new THREE.MeshLambertMaterial({ color: '#ffd890', emissive: '#ffcf7a', emissiveIntensity: (seed % 3) ? 0.9 : 0.1 }), [gx, H + 0.4, D / 2 + 0.31], 0, 1, key + 'gw' + (seed % 3 ? 1 : 0), NC); }
    // Lichterkette an der Traufe (bei manchen Häusern)
    if (opt.lights) for (let i = 0; i <= 14; i++) { const x = -L / 2 + 0.2 + i * (L - 0.4) / 14; addS(gp, new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: ['#ffd27a', '#fff0c0'][i % 2] }), [x, H - 0.32 - Math.sin(i / 14 * PI * 7) ** 2 * 0.12, D / 2 + 0.2], 0, 1, 'xl', NC); }
    // Vorgarten: Hecke + Tor
    if (opt.hedge !== false) { addS(gp, boxB(L * 0.42, 0.9, 0.5), mat('#3f6a3a'), [-L * 0.29, 0, D / 2 + 3.4], 0, 1, 'vh', NC); addS(gp, boxB(L * 0.42, 0.9, 0.5), mat('#3f6a3a'), [L * 0.29, 0, D / 2 + 3.4], 0, 1, 'vh', NC); }
    return gp; };
  const R = rng(21);
  // unsere Straßenseite (Front nach +z, Vorderkante z = HOUSE.z1): Nachbarn links/rechts
  [[-16, 12], [16, 12], [-30, 11], [30, 12], [-60, 12], [56, 11], [-74, 12], [70, 12]].forEach(([x, L], k) => { const D = 10; villa(x, HOUSE.z1 - D / 2, 0, L, D, (k + 1) % 6, 'u' + (k % 3), { lights: k % 2 === 0, gx: (k % 2 ? -0.2 : 0.15) }); BLOCKS.push([x - L / 2, x + L / 2, HOUSE.z1 - D, HOUSE.z1]); });
  // gegenüber (Front nach −z)
  [[-66, 12], [-48, 11], [-32, 12], [-16, 12], [0, 13], [16, 12], [32, 11], [50, 12], [66, 12]].forEach(([x, L], k) => { const D = 10, z0 = SZ1 + 1.6 + 4.5; villa(x, z0 + D / 2, PI, L, D, (k + 3) % 6, 'o' + (k % 3), { lights: k % 3 !== 1, gx: (k % 2 ? 0.2 : -0.1) }); BLOCKS.push([x - L / 2, x + L / 2, z0, z0 + D]); });
  // Raster dahinter
  for (let i = 0; i < 6; i++) for (let j = -6; j <= 6; j++) { const x = j * 17 + (i % 2) * 6, ci = (i * 5 + j + 30) % 6;
    villa(x, SZ1 + 38 + i * 20, PI + (j % 2) * 0.04, 10 + (j % 3), 9, ci, 'g' + ((i + j + 30) % 3), { hedge: false, lights: (i + j) % 3 === 0 });
    villa(x + 3, HOUSE.z1 - 24 - i * 20, (j % 2) * 0.04, 10 + ((j + 1) % 3), 9, (ci + 2) % 6, 'h' + ((i * 2 + j + 30) % 3), { hedge: false, lights: (i + j) % 4 === 0 }); }
  // kahle Winterbäume
  const trunkM = mat('#5a4a3e'), twigM = mat('#6a5a4c');
  const tree = (x, z, s, k) => { addS(statics, new THREE.CylinderGeometry(0.14 * s, 0.24 * s, 4.2 * s, 7).translate(0, 2.1 * s, 0), trunkM, [x, 0, z], 0, 1, 'trunk', NC);
    for (let b = 0; b < 6; b++) { const a = b * 1.05 + k, l = (1.6 + (b % 3) * 0.4) * s; const g = new THREE.CylinderGeometry(0.03 * s, 0.09 * s, l, 5).translate(0, l / 2, 0);
      addS(statics, g, twigM, [x, (2.6 + (b % 3) * 0.6) * s, z], [Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7], 1, 'twig', NC); }
  };
  for (let x = -90; x <= 90; x += 13) { tree(x + 4, SZ1 + 2.4, 1.0, Math.abs(x)); tree(x + 10, SZ0 - 2.3, 0.95, Math.abs(x) + 1); }
  // Laternen (leuchten)
  const lampHeadM = new THREE.MeshBasicMaterial({ color: '#ffe3a0' });
  for (let x = -84; x <= 84; x += 16) for (const z of [SZ0 - 0.4, SZ1 + 0.4]) { addS(statics, new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), dark, [x + (z > 10 ? 8 : 0), 2.1, z], 0, 1, 'lamp', NC);
    addS(statics, new THREE.SphereGeometry(0.26, 12, 8), lampHeadM, [x + (z > 10 ? 8 : 0), 4.35, z], 0, 1, 'lampB', NC); }
  // geparkte Autos
  const car = (x, z, c, ry) => { const cg = group(statics, [x, 0, z], [0, ry, 0]); addS(cg, boxB(4.0, 0.75, 1.75), mat(c), [0, 0.3, 0], 0, 1, 'car' + c, NC);
    addS(cg, boxB(2.1, 0.55, 1.55), mat(c), [-0.2, 1.05, 0], 0, 1, 'car' + c, NC); addS(cg, boxB(1.7, 0.4, 1.57), mat('#4a5a74'), [-0.2, 1.12, 0], 0, 1, 'carG', NC);
    for (const [wx, wz] of [[1.3, -0.85], [1.3, 0.85], [-1.3, -0.85], [-1.3, 0.85]]) addS(cg, new THREE.CylinderGeometry(0.32, 0.32, 0.22, 14).rotateX(PI / 2), dark, [wx, 0.32, wz], 0, 1, 'wheel', NC);
    for (const s of [-1, 1]) addS(cg, boxB(0.04, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: '#c8302a' }), [-2.01, 0.6, s * 0.6], 0, 1, 'carL', NC); };
  car(-9, SZ0 + 1.2, '#b8443a', 0); car(14, SZ1 - 1.2, '#3f5a8a', PI); car(28, SZ0 + 1.2, '#e8e2d6', 0); car(-26, SZ1 - 1.2, '#4f7a5a', PI); car(4, SZ1 - 1.2, '#2a2e34', PI);
  // Hügel-Ring + Häuserkranz + Kirchturm als Horizont
  { const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector2(190 + u * 40, Math.sin(u * PI) * 16)); }
    add(scene, new THREE.LatheGeometry(pts, 96), mat('#4a5a52'), [0, 0, 0], 0, 1, { cast: false, group: 'huegel' });
    for (let a = 0; a < 150; a++) { const ang = a / 150 * PI * 2, rr = 140 + (a % 3) * 8; villa(Math.cos(ang) * rr, Math.sin(ang) * rr, -ang - PI / 2, 12, 9, a % 6, 'ring' + (a % 3), { hedge: false, gaube: a % 2 === 0, seed: a }); }
    const ch = group(statics, [-40, 0, 60]); addS(ch, boxB(6, 26, 6), mat('#c8b89a'), [0, 0, 0], 0, 1, 'chT', NC); addS(ch, new THREE.ConeGeometry(4.6, 14, 4).translate(0, 7, 0), mat('#3f6a5a'), [0, 26, 0], [0, PI / 4, 0], 1, 'chS', NC);
    addS(ch, boxB(1.6, 1.6, 0.1), new THREE.MeshBasicMaterial({ color: '#f2e6c0' }), [0, 20, 3.06], 0, 1, 'chU', NC); }

  // ================= Unsere Villa (Hülle; innen ausgeblendet) =================
  { O.shell = group(scene); const L = HOUSE.x1 - HOUSE.x0, D = HOUSE.z1 - HOUSE.z0, H = FY;
    const fr = facM(0, 5, 2, 77, true), sd = facM(1, 2, 2, 78, false), bk = facM(2, 5, 2, 79, false);
    add(O.shell, boxB(L, H + 0.62, D), [sd, sd, mat('#5a4a40'), mat('#5a4a40'), fr, bk], [0, 0, 0], 0, 1, { group: 'shell', cast: false });
    add(O.shell, boxB(L + 0.3, 0.2, D + 0.3), mat('#e8e2d6'), [0, H - 0.1, 0], 0, 1, { group: 'shellGs', cast: false });
    // Dach: Neigung wie die Dachschräge innen (1,6 m auf 1,2 m), Traufe bei z = ±(D/2 + 0.35)
    const sl = (ROOM.h - ROOM.knee) / (2.0 - ROOM.flat), ze = D / 2 + 0.35, ye = FY + ROOM.knee - (ze - 2.0) * sl + 0.14, rh = ze * sl;
    const s = new THREE.Shape(); s.moveTo(-ze, 0); s.lineTo(ze, 0); s.lineTo(0, rh); s.closePath();
    const rg = new THREE.ExtrudeGeometry(s, { depth: L + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(L + 0.6) / 2); rg.rotateY(PI / 2);
    { const uv = rg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.4, uv.getY(i) * 0.4); }
    O.roofShell = add(O.shell, rg, RM[0], [0, ye, 0], 0, 1, { group: 'shellR', cast: false });
    // Gaube außen (über unserem Fenster) mit warm erleuchtetem Fenster + Adventsstern
    add(O.shell, boxB(DORM.x1 - DORM.x0 + 0.3, ROOM.h + 0.3 - ROOM.knee + 0.2, 0.9), mat(PLASTER[0]), [(DORM.x0 + DORM.x1) / 2, FY + ROOM.knee - 0.2, DORM.z1 - 0.3], 0, 1, { group: 'shellG', cast: false });
    add(O.shell, boxB(DORM.x1 - DORM.x0 + 0.5, 0.14, 1.5), RM[0], [(DORM.x0 + DORM.x1) / 2, FY + ROOM.h + 0.3, DORM.z1 - 0.55], [0.1, 0, 0], 1, { group: 'shellGr', cast: false });
    add(O.shell, boxB(1.0, 1.35, 0.03), mat('#f6f2ea'), [(DORM.x0 + DORM.x1) / 2, FY + DORM.sill - 0.03, DORM.z1 + 0.16], 0, 1, { group: 'shellGf', cast: false });
    add(O.shell, boxB(0.92, 1.27, 0.03), new THREE.MeshLambertMaterial({ color: '#ffd890', emissive: '#ffc870', emissiveIntensity: 0.95 }), [(DORM.x0 + DORM.x1) / 2, FY + DORM.sill + 0.01, DORM.z1 + 0.175], 0, 1, { group: 'shellGw', cast: false });
    { const st = group(O.shell, [(DORM.x0 + DORM.x1) / 2, FY + DORM.top - 0.4, DORM.z1 + 0.2]); const sm = new THREE.MeshBasicMaterial({ color: '#fff6dc' }); for (let k = 0; k < 8; k++) add(st, new THREE.ConeGeometry(0.035, 0.11, 4).translate(0, 0.055, 0), sm, [0, 0, 0], [0, 0, k * PI / 4], 1, { group: 'shellSt', cast: false });
      for (const x of [-0.25, 0.25]) add(O.shell, boxB(0.025, 0.85, 0.02), mat('#f6f2ea'), [(DORM.x0 + DORM.x1) / 2 + x, FY + DORM.sill + 0.01, DORM.z1 + 0.19], 0, 1, { group: 'shellGf2', cast: false }); }
    add(O.shell, boxB(0.6, 1.8, 0.6), mat('#8a4a3a'), [-3.5, FY + 2.4, -0.4], 0, 1, { group: 'shellC', cast: false });
    for (let i = 0; i <= 18; i++) { const x = HOUSE.x0 + 0.3 + i * (L - 0.6) / 18; add(O.shell, new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: ['#ffd27a', '#fff0c0'][i % 2] }), [x, FY - 0.32 - Math.sin(i / 18 * PI * 9) ** 2 * 0.12, HOUSE.z1 + 0.18], 0, 1, { group: 'shellX', cast: false }); }
    // Vorgarten: Hecke, Weg, Tor, Tanne mit Lichtern
    for (const s2 of [-1, 1]) add(O.shell, boxB(5.0, 0.9, 0.5), mat('#3f6a3a'), [s2 * 3.6, 0, HOUSE.z1 + 3.4], 0, 1, { group: 'shellH' + s2, cast: false });
    add(O.shell, boxB(1.6, 0.02, 3.4), mat('#c9c2b8'), [0, 0.01, HOUSE.z1 + 1.7], 0, 1, { group: 'shellW', cast: false });
    const fir = group(O.shell, [-3.2, 0, HOUSE.z1 + 1.8]); for (let k = 0; k < 4; k++) add(fir, new THREE.ConeGeometry(1.1 - k * 0.22, 1.2, 10).translate(0, 0.6, 0), mat('#2f5a3a'), [0, 0.5 + k * 0.75, 0], 0, 1, { group: 'shellF', cast: false });
    for (let k = 0; k < 26; k++) { const a = k * 2.4, hh = 0.6 + k * 0.1, rr = Math.max(0.15, 1.0 - hh * 0.27); add(fir, new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: ['#ffd27a', '#ff8a6a', '#fff0c0'][k % 3] }), [Math.cos(a) * rr, hh, Math.sin(a) * rr], 0, 1, { group: 'shellFL', cast: false }); }
  }

  // ================= Dachzimmer innen =================
  { const Rm = ROOM, sl = (Rm.h - Rm.knee) / (2.0 - Rm.flat), slopeLen = Math.hypot(2.0 - Rm.flat, Rm.h - Rm.knee), ang = Math.atan2(Rm.h - Rm.knee, 2.0 - Rm.flat);
    const wood = plankTex(); O.floorWood = add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02).rotateX(-PI / 2), mat('#ffffff', { map: wood }), [0, FY, 0], 0, 1, { cast: false, group: 'floor' });
    add(scene, new THREE.PlaneGeometry(DORM.x1 - DORM.x0, DORM.z1 - 2.0 + 0.01).rotateX(-PI / 2), mat('#ffffff', { map: plankTex() }), [(DORM.x0 + DORM.x1) / 2, FY, (2.0 + DORM.z1) / 2], 0, 1, { cast: false, group: 'floorD' });
    const pan = paneelTex(); pan.wrapS = pan.wrapT = THREE.RepeatWrapping;
    const panM = (rx, ry) => { const t = pan.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return mat('#ffffff', { map: t }); };
    // Decke (flach) mit Firstbalken
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.24, 2 * Rm.flat + 0.06).rotateX(PI / 2), panM(5, 1.6), [0, FY + Rm.h, 0], 0, 1, { cast: false, group: 'ceil' });
    add(scene, boxB(Rm.x1 - Rm.x0 - 0.004, 0.14, 0.16), mat('#8a6040'), [0, FY + Rm.h - 0.14, 0], 0, 1, { group: 'ridge', cast: false });
    // Dachschrägen (Paneele), +z mit Aussparung für die Gaube
    const slope = (zs, x0, x1, key) => { const w = x1 - x0, th = -zs * (PI / 2 - ang); const g = new THREE.PlaneGeometry(w, slopeLen); if (zs > 0) g.rotateY(PI); g.rotateX(th);
      return add(scene, g, panM(w / 1.0, slopeLen / 1.0), [(x0 + x1) / 2, FY + (Rm.h + Rm.knee) / 2, zs * (Rm.flat + 2.0) / 2], 0, 1, { group: key, cast: false }); };
    slope(-1, Rm.x0 - 0.12, Rm.x1 + 0.12, 'slN');
    slope(1, Rm.x0 - 0.12, DORM.x0 - 0.04, 'slS1'); slope(1, DORM.x1 + 0.04, Rm.x1 + 0.12, 'slS2');
    // Sparren (sichtbare Balken auf den Schrägen)
    for (let x = -2.2; x <= 2.21; x += 1.1) for (const zs of [-1, 1]) { if (zs > 0 && x > DORM.x0 - 0.1 && x < DORM.x1 + 0.1) continue;
      const bm = add(scene, new THREE.BoxGeometry(0.09, slopeLen, 0.09), mat('#9a6e48'), [x, FY + (Rm.h + Rm.knee) / 2 - 0.034, zs * ((Rm.flat + 2.0) / 2 - 0.045)], [0, 0, 0], 1, { group: 'spar' + x + zs, cast: false }); bm.rotation.set(-zs * (PI / 2 - ang), 0, 0); }
    // Kniestock-Wände (weiß), +z mit Lücke für die Gaube
    const kneeM = mat('#f4f0e6');
    add(scene, boxB(Rm.x1 - Rm.x0, Rm.knee + 0.01, 0.12), kneeM, [0, FY - 0.005, -2.06], 0, 1, { group: 'kneeN' });
    add(scene, boxB(DORM.x0 - 0.06 - Rm.x0, Rm.knee + 0.01, 0.12), kneeM, [(Rm.x0 + DORM.x0 - 0.06) / 2, FY - 0.005, 2.06], 0, 1, { group: 'kneeS1' });
    add(scene, boxB(Rm.x1 - DORM.x1 - 0.06, Rm.knee + 0.01, 0.12), kneeM, [(Rm.x1 + DORM.x1 + 0.06) / 2, FY - 0.005, 2.06], 0, 1, { group: 'kneeS2' });
    // Giebelwände (Tapete): Fünfeck-Form, Ost mit Türloch
    const wp = wallpaperTex(); wp.wrapS = wp.wrapT = THREE.RepeatWrapping;
    const gable = (x, holes, key, flip) => { const s = new THREE.Shape(); s.moveTo(-2.0, 0); s.lineTo(2.0, 0); s.lineTo(2.0, Rm.knee); s.lineTo(Rm.flat, Rm.h); s.lineTo(-Rm.flat, Rm.h); s.lineTo(-2.0, Rm.knee); s.closePath();
      holes.forEach(([a, b, c, d]) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, d); p.lineTo(c, d); p.lineTo(c, b); p.closePath(); s.holes.push(p); });
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false }); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i) * 0.5);
      g.rotateY(flip ? -PI / 2 : PI / 2); add(scene, g, mat('#ffffff', { map: wp }), [x, FY - 0.005, 0], 0, 1, { group: key }); };
    gable(Rm.x0, [], 'gW', false);
    gable(Rm.x1 + 0.14, [[DOOR.z0, 0.0, DOOR.z1, DOOR.h]], 'gE', false);
    // Sockelleisten
    add(scene, boxB(0.018, 0.08, 4.0 - 0.02), mat('#f4f2ec'), [Rm.x0 + 0.01, FY, 0], 0, 1, { group: 'skW', cast: false });
    for (const [z0, z1] of [[-2.0, DOOR.z0], [DOOR.z1, 2.0]]) add(scene, boxB(0.018, 0.08, z1 - z0 - 0.02), mat('#f4f2ec'), [Rm.x1 - 0.01, FY, (z0 + z1) / 2], 0, 1, { group: 'skE' + z0, cast: false });
    // Gaube innen: Seitenwände, Decke, Frontwand mit Fensterloch, Fenster, Brüstung
    const dw = DORM.x1 - DORM.x0, dx = (DORM.x0 + DORM.x1) / 2, dd = DORM.z1 - Rm.flat;
    for (const x of [DORM.x0 - 0.06, DORM.x1 + 0.06]) add(scene, boxB(0.12, Rm.h + 0.01, dd), kneeM, [x, FY - 0.005, Rm.flat + dd / 2], 0, 1, { group: 'dS' + x });
    add(scene, new THREE.PlaneGeometry(dw, dd).rotateX(PI / 2), panM(1.2, dd), [dx, FY + Rm.h - 0.002, Rm.flat + dd / 2], 0, 1, { group: 'dC', cast: false });
    { const s = new THREE.Shape(); s.moveTo(-dw / 2, 0); s.lineTo(dw / 2, 0); s.lineTo(dw / 2, Rm.h); s.lineTo(-dw / 2, Rm.h); s.closePath(); const p = new THREE.Path(); const hw = 0.5; p.moveTo(-hw, DORM.sill); p.lineTo(-hw, DORM.top); p.lineTo(hw, DORM.top); p.lineTo(hw, DORM.sill); p.closePath(); s.holes.push(p);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false }); add(scene, g, kneeM, [dx, FY - 0.005, DORM.z1], 0, 1, { group: 'dF' });
      const winM = mat('#fbfaf6'); const wz = DORM.z1 + 0.06, wh = DORM.top - DORM.sill;
      for (const [y, h] of [[DORM.sill, 0.05], [DORM.top - 0.05, 0.05], [DORM.sill + wh * 0.66, 0.04]]) add(scene, boxB(1.0, h, 0.05), winM, [dx, FY + y, wz], 0, 1, { group: 'dWin' });
      for (const x of [-0.475, 0, 0.475]) add(scene, boxB(x ? 0.05 : 0.04, wh - 0.1, 0.05), winM, [dx + x, FY + DORM.sill + 0.05, wz], 0, 1, { group: 'dWin' });
      for (const x of [-0.25, 0.25]) add(scene, boxB(0.025, wh * 0.66 - 0.06, 0.03), winM, [dx + x, FY + DORM.sill + 0.05, wz], 0, 1, { group: 'dWin' });
      add(scene, boxB(1.12, 0.05, 0.3), mat('#f0ece2'), [dx, FY + DORM.sill - 0.05, DORM.z1 - 0.08], 0, 1, { group: 'dSill' });
      const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
      for (const [o, ww] of [[-0.3, 0.06], [-0.2, 0.025], [0.28, 0.05]]) add(scene, new THREE.PlaneGeometry(ww, wh * 0.5), shine, [dx + o, FY + (DORM.sill + DORM.top) / 2, wz + 0.03], [0, 0, 0.35], 1, { group: 'dShine', cast: false, noPass: true });
      // Lichterkette am Fensterrahmen + Adventsstern (Papierstern, leuchtet)
      O.fairy = []; for (let i = 0; i <= 20; i++) { const u = i / 20, x = -0.52 + u * 1.04, y = DORM.top + 0.04 - Math.sin(u * PI * 5) ** 2 * 0.05; O.fairy.push(add(scene, new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshBasicMaterial({ color: ['#ffd27a', '#fff0c0', '#ffb070'][i % 3] }), [dx + x, FY + y, DORM.z1 - 0.02], 0, 1, { group: 'fairy', cast: false })); }
      const star = group(scene, [dx, FY + DORM.top - 0.38, DORM.z1 - 0.12]); O.star = star;
      add(star, new THREE.CylinderGeometry(0.002, 0.002, 0.3, 4).translate(0, 0.15, 0), dark, [0, 0.12, 0], 0, 1, { group: 'starS', cast: false });
      const sm = new THREE.MeshLambertMaterial({ color: '#fff2c8', emissive: '#ffd890', emissiveIntensity: 0.75 });
      for (let k = 0; k < 8; k++) { const c = new THREE.ConeGeometry(0.035, 0.11, 4).translate(0, 0.055, 0); add(star, c, sm, [0, 0, 0], [0, 0, k * PI / 4], 1, { group: 'star', cast: false }); }
      for (const s2 of [-1, 1]) { const c = new THREE.ConeGeometry(0.035, 0.08, 4).translate(0, 0.04, 0); add(star, c, sm, [0, 0, 0], [s2 * PI / 2, 0, 0], 1, { group: 'star', cast: false }); }
    }
    // Weihnachtsbaum (Ecke vorne rechts unter der Schräge) mit Kugeln, Lichtern, Stern, Geschenken
    { const tx = 2.05, tz = 1.05, T = group(scene, [tx, FY, tz]); O.tree = T;
      add(T, new THREE.CylinderGeometry(0.17, 0.2, 0.22, 16).translate(0, 0.11, 0), mat('#b8443a'), [0, 0, 0], 0, 1, { group: 'treeP' });
      add(T, new THREE.CylinderGeometry(0.03, 0.04, 0.3, 8).translate(0, 0.15, 0), mat('#6a4a32'), [0, 0.15, 0], 0, 1, { group: 'treeT' });
      const fm = [mat('#2f6a42'), mat('#3a7a4c'), mat('#2a5e3a')];
      for (let k = 0; k < 5; k++) add(T, new THREE.ConeGeometry(0.55 - k * 0.09, 0.42, 12).translate(0, 0.21, 0), fm[k % 3], [0, 0.3 + k * 0.24, 0], [0, k * 0.4, 0], 1, { group: 'treeF' });
      const r = rng(17); O.treeLights = [];
      for (let k = 0; k < 46; k++) { const hh = 0.38 + r() * 1.15, rr = Math.max(0.06, 0.52 - (hh - 0.3) * 0.36) * 0.98, a = r() * PI * 2;
        const isL = k % 2 === 0; const m = isL ? new THREE.MeshBasicMaterial({ color: ['#ffd27a', '#fff0c0', '#ffb070'][k % 3] }) : mat(['#c83a32', '#e8c060', '#3f6aa8', '#f2f0ea'][k % 4]);
        const o = add(T, new THREE.SphereGeometry(isL ? 0.014 : 0.03, 10, 8), m, [Math.cos(a) * rr, hh, Math.sin(a) * rr], 0, 1, { group: isL ? 'treeL' : 'treeB' + (k % 4), cast: false }); if (isL) O.treeLights.push(o); }
      const st = new THREE.MeshLambertMaterial({ color: '#ffe080', emissive: '#ffcf60', emissiveIntensity: 0.6 });
      for (let k = 0; k < 5; k++) add(T, new THREE.ConeGeometry(0.03, 0.09, 4).translate(0, 0.045, 0), st, [0, 1.58, 0], [0, 0, k * PI * 2 / 5], 1, { group: 'treeS', cast: false });
      for (const [x, z, w, h, c, b] of [[-0.35, 0.05, 0.22, 0.16, '#c83a32', '#f2e6a0'], [-0.12, 0.35, 0.18, 0.13, '#3f6aa8', '#f2f0ea'], [0.25, 0.3, 0.26, 0.12, '#e8c060', '#c83a32'], [-0.4, -0.3, 0.16, 0.2, '#4f8a5a', '#f2e6a0']]) {
        add(scene, boxB(w, h, w * 0.8), mat(c), [tx + x, FY + 0.001, tz + z], [0, x * 2, 0], 1, { group: 'gift' + x });
        add(scene, boxB(w + 0.004, h + 0.003, 0.03), mat(b), [tx + x, FY + 0.001, tz + z], [0, x * 2, 0], 1, { group: 'giftB' + x, cast: false });
        add(scene, boxB(0.03, h + 0.003, w * 0.8 + 0.004), mat(b), [tx + x, FY + 0.001, tz + z], [0, x * 2, 0], 1, { group: 'giftC' + x, cast: false }); } }
    // Sofa unter der Nord-Schräge + Kissen + Decke
    { const S = group(scene, [-0.2, FY, -1.55]); const sm = mat('#5a7a9a'), sm2 = mat('#4a6a8a');
      add(S, boxB(1.8, 0.42, 0.75), sm, [0, 0, 0], 0, 1, { group: 'sofa' }); add(S, boxB(1.8, 0.4, 0.16), sm2, [0, 0.42, -0.3], [-0.12, 0, 0], 1, { group: 'sofa' });
      for (const s of [-1, 1]) add(S, boxB(0.16, 0.58, 0.75), sm2, [s * 0.9, 0, 0], 0, 1, { group: 'sofa' });
      for (const [x, c] of [[-0.55, '#e8c060'], [0.5, '#c8503a']]) add(S, boxB(0.36, 0.32, 0.12), mat(c), [x, 0.44, -0.18], [-0.3, x, 0], 1, { group: 'kis' + x });
      add(S, boxB(0.7, 0.03, 0.6), mat('#e9e2d2'), [0.3, 0.42, 0.06], [0, 0.2, 0], 1, { group: 'decke' });
      for (const x of [-0.8, 0.8]) for (const z of [-0.3, 0.3]) add(S, new THREE.CylinderGeometry(0.025, 0.02, 0.06, 8), mat('#3a2a20'), [x, -0.0, z], 0, 1, { group: 'sofaF', cast: false }); }
    // Bücherregal (niedrig) an der Westwand neben dem Terrarium + Pflanze
    { const B = group(scene, [Rm.x0 + 0.2, FY, 1.3]); const bm = mat('#f2ede2');
      add(B, boxB(0.36, 0.95, 0.03), bm, [0, 0, -0.38], 0, 1, { group: 'reg' }); add(B, boxB(0.36, 0.95, 0.03), bm, [0, 0, 0.38], 0, 1, { group: 'reg' });
      for (let k = 0; k < 4; k++) add(B, boxB(0.36, 0.025, 0.76), bm, [0, k * 0.31, 0], 0, 1, { group: 'reg' });
      const r = rng(3); for (let k = 0; k < 3; k++) { let z = -0.35; while (z < 0.33) { const w = 0.025 + r() * 0.03, h = 0.18 + r() * 0.08; add(B, boxB(0.24, h, w), mat(['#c8503a', '#3f6aa8', '#e8c060', '#4f8a5a', '#8a5a9a', '#f2f0ea'][Math.floor(r() * 6)]), [-0.03, k * 0.31 + 0.026, z + w / 2], [r() < 0.1 ? 0.2 : 0, 0, 0], 1, { group: 'book' + k, cast: false }); z += w + 0.004; } }
      const pot = group(scene, [Rm.x0 + 0.22, FY + 0.95, 1.3]); add(pot, new THREE.CylinderGeometry(0.09, 0.07, 0.15, 14).translate(0, 0.075, 0), mat('#c9805a'), [0, 0, 0], 0, 1, { group: 'pot' });
      for (let l = 0; l < 9; l++) { const a = l * 0.7; add(pot, new THREE.SphereGeometry(1, 10, 8), mat(['#4f8f4a', '#5f9f55'][l % 2]), [Math.cos(a) * 0.08, 0.2 + (l % 3) * 0.05, Math.sin(a) * 0.08], [0.3, a, 0.5], [0.11, 0.02, 0.06], { group: 'potL' }); } }
    // Stehlampe neben dem Sofa (warm)
    { const L = group(scene, [-1.42, FY, -1.15]); add(L, new THREE.CylinderGeometry(0.14, 0.16, 0.03, 18), dark, [0, 0.015, 0], 0, 1, { group: 'sl' });
      add(L, new THREE.CylinderGeometry(0.02, 0.02, 1.25, 10).translate(0, 0.625, 0), dark, [0, 0.03, 0], 0, 1, { group: 'sl' });
      add(L, new THREE.CylinderGeometry(0.14, 0.2, 0.24, 20, 1, true), new THREE.MeshLambertMaterial({ color: '#fff0d0', emissive: '#ffd890', emissiveIntensity: 0.55, side: THREE.DoubleSide }), [0, 1.45, 0], 0, 1, { group: 'slS', cast: false }); L.children[L.children.length - 1].position.y = 1.35; }
    // Teppich (rund)
    { const rt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e9ddc6'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 2, 0, 7); g.fill(); g.strokeStyle = '#b8503a'; g.lineWidth = 16; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 30, 0, 7); g.stroke();
      g.strokeStyle = '#3f6a8a'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 64, 0, 7); g.stroke(); g.fillStyle = '#b8503a'; for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; g.beginPath(); g.arc(w / 2 + Math.cos(a) * 140, h / 2 + Math.sin(a) * 140, 12, 0, 7); g.fill(); } });
      add(scene, new THREE.CylinderGeometry(0.85, 0.85, 0.008, 48), new THREE.MeshLambertMaterial({ color: '#ffffff', map: rt }), [0.35, FY + 0.004, 0.1], 0, 1, { group: 'rug', cast: false }); }
    // Tür (Ostwand) – unten ein Spalt
    { const dz = (DOOR.z0 + DOOR.z1) / 2, dw = DOOR.z1 - DOOR.z0;
      add(scene, boxB(0.04, DOOR.h - DOOR.gap, dw), mat('#f2efe8'), [Rm.x1 + 0.09, FY + DOOR.gap, dz], 0, 1, { group: 'door' });
      for (const y of [0.25, 1.15]) add(scene, boxB(0.012, 0.65, dw * 0.7), mat('#e6e2d8'), [Rm.x1 + 0.065, FY + y, dz], 0, 1, { group: 'doorK' });
      add(scene, boxB(0.06, 0.03, 0.12), mat('#c9a64a'), [Rm.x1 + 0.04, FY + 1.02, DOOR.z0 + 0.1], 0, 1, { group: 'knob' });
      for (const z of [DOOR.z0 - 0.035, DOOR.z1 + 0.035]) add(scene, boxB(0.03, DOOR.h + 0.06, 0.07), mat('#fbfaf6'), [Rm.x1 - 0.004, FY, z], 0, 1, { group: 'doorR' });
      add(scene, boxB(0.03, 0.07, dw + 0.14), mat('#fbfaf6'), [Rm.x1 - 0.004, FY + DOOR.h, dz], 0, 1, { group: 'doorR' });
      // Flur hinter der Tür (dunkler Boden, damit der Spalt nicht ins Leere zeigt)
      add(scene, boxB(2.6, 0.01, 3.6), mat('#7a5a40'), [Rm.x1 + 1.4, FY - 0.006, dz], 0, 1, { group: 'flur', cast: false });
      add(scene, boxB(0.05, 2.2, 3.6), mat('#d8d2c4'), [Rm.x1 + 1.6, FY, dz], 0, 1, { group: 'flurW', cast: false }); add(scene, boxB(0.03, 0.08, 3.6), mat('#f4f2ec'), [Rm.x1 + 1.56, FY, dz], 0, 1, { group: 'flurS', cast: false }); }
    // Deckenleuchte
    add(scene, new THREE.SphereGeometry(0.16, 20, 12, 0, PI * 2, 0, PI / 2).rotateX(PI), new THREE.MeshLambertMaterial({ color: '#fff4d8', emissive: '#ffe0a0', emissiveIntensity: 0.4 }), [0.3, FY + Rm.h - 0.005, 0], 0, 1, { group: 'cl', cast: false });
  }

  // ================= Einzug: Faunabox, Kleintierbox mit Maus =================
  { const B = group(scene, [BOX.x, FY + 0.008, BOX.z]); O.box = B;
    const clear = new THREE.MeshLambertMaterial({ color: '#dfe8ec', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
    const w = 0.36, d = 0.24, h = 0.16, t = 0.006; const edge = mat('#c8d4da');
    add(B, boxB(w, t, d), mat('#d8e2e6'), [0, 0, 0], 0, 1, { group: 'fb' });
    for (const s of [-1, 1]) { add(B, boxB(w, h, t), clear, [0, 0, s * d / 2], 0, 1, { group: 'fbG', cast: false, noPass: true }); add(B, boxB(t, h, d), clear, [s * w / 2, 0, 0], 0, 1, { group: 'fbG', cast: false, noPass: true }); }
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(B, boxB(0.012, h, 0.012), edge, [x * w / 2, 0, z * d / 2], 0, 1, { group: 'fbE' });
    for (const s of [-1, 1]) { add(B, boxB(w, 0.012, 0.012), edge, [0, h - 0.012, s * d / 2], 0, 1, { group: 'fbE' }); add(B, boxB(0.012, 0.012, d), edge, [s * w / 2, h - 0.012, 0], 0, 1, { group: 'fbE' }); }
    // Deckel (grün, klappt hinten auf)
    O.boxLid = group(B, [0, h, -d / 2]); add(O.boxLid, boxB(w + 0.02, 0.022, d + 0.02), mat('#4f9a5a'), [0, 0, d / 2], 0, 1, { group: 'fbL' });
    for (let k = 0; k < 6; k++) add(O.boxLid, boxB(0.04, 0.004, 0.012), mat('#2f5a3a'), [-0.12 + k * 0.05, 0.022, d / 2], 0, 1, { group: 'fbLs', cast: false });
    add(B, boxB(w - 0.03, 0.012, d - 0.03), mat('#c8a070'), [0, t, 0], 0, 1, { group: 'fbS', cast: false });     // Küchenpapier/Hanf
    // Kleintierbox mit lebender Maus (Zoohandel)
    const M = group(scene, [MOUSE.x, FY + 0.008, MOUSE.z]); O.mbox = M;
    add(M, boxB(0.26, 0.012, 0.18), mat('#3f8ac8'), [0, 0, 0], 0, 1, { group: 'mb' });
    for (const s of [-1, 1]) { add(M, boxB(0.26, 0.14, 0.005), clear, [0, 0.012, s * 0.09], 0, 1, { group: 'mbG', cast: false, noPass: true }); add(M, boxB(0.005, 0.14, 0.18), clear, [s * 0.13, 0.012, 0], 0, 1, { group: 'mbG', cast: false, noPass: true }); }
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(M, boxB(0.01, 0.152, 0.01), mat('#3f8ac8'), [x * 0.13, 0.0, z * 0.09], 0, 1, { group: 'mbE' });
    add(M, boxB(0.27, 0.018, 0.19), mat('#3f8ac8'), [0, 0.152, 0], 0, 1, { group: 'mbL' });
    add(M, boxB(0.24, 0.012, 0.16), mat('#e8d6a8'), [0, 0.012, 0], 0, 1, { group: 'mbS', cast: false });
    O.mouse = makeMouse(true); O.mouse.position.set(0, 0.024, 0); M.add(O.mouse);
  }

  // ================= Frostfutter: Gefrierschrank, Futterbrett, Wasser, Pinzette =================
  { const F = group(scene, [(FRZ.x0 + FRZ.x1) / 2, FY, (FRZ.z0 + FRZ.z1) / 2]); O.frz = F; const fw = FRZ.x1 - FRZ.x0, fd = FRZ.z1 - FRZ.z0;
    { const fm = mat('#f2f4f6'), t = 0.03, y0 = 0.03;   // hohl: Rückwand (+x), Seiten, Boden, Deckel – vorne (−x) offen
      add(F, boxB(t, FRZ.h, fd), fm, [fw / 2 - t / 2, y0, 0], 0, 1, { group: 'frz' });
      for (const s2 of [-1, 1]) add(F, boxB(fw, FRZ.h, t), fm, [0, y0, s2 * (fd / 2 - t / 2)], 0, 1, { group: 'frz' });
      add(F, boxB(fw, t, fd), fm, [0, y0, 0], 0, 1, { group: 'frz' }); add(F, boxB(fw, t, fd), fm, [0, y0 + FRZ.h - t, 0], 0, 1, { group: 'frz' }); }
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(F, new THREE.CylinderGeometry(0.015, 0.015, 0.03, 8).translate(0, 0.015, 0), dark, [x * fw * 0.4, 0, z * fd * 0.4], 0, 1, { group: 'frzF', cast: false });
    // Tür (Scharnier bei z = z1, öffnet nach −x)
    O.frzDoor = group(F, [-fw / 2 - 0.004, 0.03, fd / 2]); add(O.frzDoor, boxB(0.04, FRZ.h - 0.02, fd), mat('#f8f9fa'), [-0.02, 0.01, -fd / 2], 0, 1, { group: 'frzD' });
    add(O.frzDoor, boxB(0.025, 0.3, 0.025), mat('#9aa2aa'), [-0.05, FRZ.h * 0.5, -fd + 0.06], 0, 1, { group: 'frzH' });
    add(O.frzDoor, new THREE.PlaneGeometry(0.16, 0.06).rotateY(-PI / 2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#3f8ac8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '800 46px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('❄ −18°', w / 2, h / 2 + 2); }) }), [-0.041, FRZ.h - 0.14, -fd / 2], 0, 1, { group: 'frzLb', cast: false });
    // Innenraum: Fächer mit Frost, Schubladen
    add(F, boxB(0.006, FRZ.h - 0.08, fd - 0.07), mat('#dfeef8'), [fw / 2 - 0.034, 0.065, 0], 0, 1, { group: 'frzI2', cast: false });
    for (let k = 0; k < 3; k++) { add(F, boxB(fw - 0.1, 0.18, fd - 0.08), mat(['#a8d0ee', '#bcdcf2', '#a8d0ee'][k]), [0.01, 0.07 + k * 0.25, 0], 0, 1, { group: 'frzS' + k, cast: false });
      add(F, boxB(0.012, 0.03, 0.12), mat('#7aa8c8'), [-fw / 2 + 0.035, 0.17 + k * 0.25, 0], 0, 1, { group: 'frzSg' + k, cast: false });
      for (let j = 0; j < 4; j++) add(F, new THREE.SphereGeometry(0.012, 8, 6), mat('#ffffff'), [-fw / 2 + 0.06 + j * 0.1, 0.25 + k * 0.25, -fd / 2 + 0.05 + (j % 2) * 0.35], 0, [1.8, 0.5, 1], { group: 'frzFr' + k, cast: false }); }
    // Frost-Nebel (kommt beim Öffnen heraus)
    O.mist = []; for (let k = 0; k < 9; k++) O.mist.push(add(scene, new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshLambertMaterial({ color: '#eef6fc', transparent: true, opacity: 0.5, depthWrite: false }), [0, -50, 0], 0, 1, { group: 'mist', cast: false, noPass: true }));
    // Futterbrett auf dem Boden: Brett, Schale mit warmem Wasser, Pinzette
    const T = group(scene, [TRAY.x, FY + 0.002, TRAY.z]); O.tray = T;
    O.trayB = add(T, boxB(0.46, 0.018, 0.3), mat('#c99a6a'), [0, 0, 0], 0, 1, { group: 'tray' });
    O.bowl = group(T, [0.1, 0.018, -0.02]);
    add(O.bowl, new THREE.CylinderGeometry(0.085, 0.07, 0.06, 28, 1, true).translate(0, 0.03, 0), new THREE.MeshLambertMaterial({ color: '#e8eef2', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'bowl' });
    add(O.bowl, new THREE.CylinderGeometry(0.07, 0.07, 0.004, 28), mat('#d8e0e6'), [0, 0.001, 0], 0, 1, { group: 'bowlB', cast: false });
    add(O.bowl, new THREE.TorusGeometry(0.085, 0.004, 6, 32).rotateX(PI / 2), mat('#c8d2d8'), [0, 0.06, 0], 0, 1, { group: 'bowlR', cast: false });
    O.bowlW = add(O.bowl, new THREE.CylinderGeometry(0.079, 0.072, 0.04, 28).translate(0, 0.02, 0), new THREE.MeshLambertMaterial({ color: '#7ab8de', emissive: '#4a88b0', emissiveIntensity: 0.2 }), [0, 0.003, 0], 0, 1, { group: 'bowlW', cast: false });
    O.steam = []; for (let k = 0; k < 6; k++) O.steam.push(add(scene, new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false }), [0, -50, 0], 0, 1, { group: 'steam', cast: false, noPass: true }));
    // Pinzette (Edelstahl, lang)
    O.tweez = group(scene, [0, -50, 0]);
    for (const s of [-1, 1]) add(O.tweez, new THREE.BoxGeometry(0.006, 0.003, 0.26).translate(0, 0, 0.13), mat('#b8c2ca'), [s * 0.006, 0, 0], [0, -s * 0.03, 0], 1, { group: 'tw' });
    add(O.tweez, new THREE.BoxGeometry(0.02, 0.006, 0.03), mat('#3f6aa8'), [0, 0, 0.04], 0, 1, { group: 'twG', cast: false });
    // Frostmaus (gefroren: hellgrau mit Raureif; aufgetaut: rosa-grau)
    O.fmouse = makeMouse(false); scene.add(O.fmouse); O.fmouse.position.set(0, -50, 0);
    O.bag = add(scene, boxB(0.12, 0.012, 0.08), new THREE.MeshLambertMaterial({ color: '#e8f2f8', transparent: true, opacity: 0.6, depthWrite: false }), [0, -50, 0], 0, 1, { group: 'bag', cast: false, noPass: true });
  }

  // ================= Terrarium =================
  buildTerrarium(scene, O);

  O.winLight = null;
  mergeStatics(statics);
  O.snake = makeSnakeHQ(); scene.add(O.snake);
  return O;
}

// ---------- Maus (lebend in der Box / Frostfutter) ----------
function makeMouse(live) {
  const G = { group: live ? 'mouse' : 'fmouse' }, fur = mat(live ? '#f6f2ec' : '#d8d4d2'), pink = mat('#f0a8b0'), eye = mat('#1a1214');
  const M = new THREE.Group(); const b = group(M, [0, 0, 0]);
  add(b, new THREE.SphereGeometry(1, 18, 12), fur, [0, 0.022, 0], [0, 0, 0], [0.022, 0.02, 0.036], G);
  const h = group(b, [0, 0.028, 0.034]); add(h, new THREE.SphereGeometry(1, 16, 10), fur, [0, 0, 0.004], [0, 0, 0], [0.015, 0.014, 0.02], G);
  add(h, new THREE.SphereGeometry(0.004, 8, 6), pink, [0, -0.002, 0.024], [0, 0, 0], 1, { ...G, cast: false });
  for (const s of [-1, 1]) { add(h, new THREE.SphereGeometry(1, 12, 8), pink, [s * 0.011, 0.013, -0.002], [0, s * 0.4, 0], [0.008, 0.009, 0.003], G); if (live) add(h, new THREE.SphereGeometry(0.0032, 8, 6), eye, [s * 0.009, 0.005, 0.014], [0, 0, 0], 1, { ...G, cast: false }); else add(h, new THREE.BoxGeometry(0.005, 0.001, 0.002), eye, [s * 0.009, 0.005, 0.016], [0, 0, 0], 1, { ...G, cast: false }); }
  const tail = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.012, -0.032), new THREE.Vector3(0.01, 0.006, -0.06), new THREE.Vector3(-0.01, 0.004, -0.09), new THREE.Vector3(0.006, 0.004, -0.11)]), 16, 0.0025, 6);
  add(b, tail, pink, [0, 0, 0], [0, 0, 0], 1, { ...G, cast: false });
  if (!live) { const frost = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false }); M.userData.frost = add(b, new THREE.SphereGeometry(1, 16, 10), frost, [0, 0.023, 0.004], [0, 0, 0], [0.025, 0.023, 0.044], { ...G, cast: false, noPass: true }); M.userData.fur = fur; }
  M.userData.head = h; M.userData.body = b;
  return M;
}

// ---------- Terrarium (Holz, 2 Glasschiebetüren mit Schloss, Lampe, Verstecke, Erde, Äste, Pflanzen, Häutungsbox, Wasserschale) ----------
export const CAVE_W = { x: -2.44, z: -0.12 }, CAVE_C = { x: -2.38, z: 0.25 };   // warme / kühle Höhle
export const MOULT = { x: -2.04, z: 0.3 };                                 // Häutungsbox (vorne Mitte-rechts)
export const BATH = { x: -2.06, z: -0.05 };                                       // Wasserschale
export const LAMP = { x: -2.30, z: -0.38 };                                        // Wärmelampe (warme Ecke hinten links)
// Äste: [Start, Ende] (lokal Welt-Koordinaten), kreuz und quer bis unter den Deckel
export const BRANCH = [
  [[-2.5, 0.0, -0.47], [-2.2, 0.66, 0.1]],
  [[-2.5, 0.0, 0.5], [-2.25, 0.64, -0.15]],
  [[-2.48, 0.42, -0.58], [-2.46, 0.5, 0.58]],
  [[-2.3, 0.25, 0.58], [-2.5, 0.66, 0.2]],
];
function buildTerrarium(scene, O) {
  const T = TER, w = T.x1 - T.x0, d = T.z1 - T.z0, cx = (T.x0 + T.x1) / 2, cz = (T.z0 + T.z1) / 2;
  const woodM = mat('#a0704a'), woodL = mat('#b8845a'), woodD = mat('#7a5034');
  const wT = plankTex(['#b07a50', '#a87248', '#b88456', '#a26e46'], [1, 1]); wT.wrapS = wT.wrapT = THREE.RepeatWrapping;
  const wM = (rx, ry) => { const t = wT.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return mat('#ffffff', { map: t }); };
  // Unterschrank: Sockel, Seiten, Deckplatte, 2 Türen mit Griffen
  O.cab = { base: add(scene, boxB(w, 0.06, d), woodD, [cx, FY + 0.001, cz], 0, 1, { group: 'cabB' }) };
  O.cab.sides = [-1, 1].map(s => add(scene, boxB(w, T.cab - 0.08, 0.03), woodM, [cx, FY + 0.06, cz + s * (d / 2 - 0.015)], 0, 1, { group: 'cabS' + s }));
  O.cab.back = add(scene, boxB(0.02, T.cab - 0.08, d - 0.06), woodM, [T.x0 + 0.01, FY + 0.06, cz], 0, 1, { group: 'cabBk' });
  O.cab.top = add(scene, boxB(w + 0.02, 0.03, d + 0.02), woodL, [cx, FY + T.cab - 0.02, cz], 0, 1, { group: 'cabT' });
  O.cab.doors = [-1, 1].map(s => { const g = group(scene, [T.x1 - 0.01, FY + 0.07, cz + s * d / 4]); add(g, boxB(0.025, T.cab - 0.11, d / 2 - 0.02), wM(1, 1), [0, 0, 0], 0, 1, { group: 'cabD' + s });
    add(g, boxB(0.025, 0.12, 0.018), mat('#2a2a30'), [0.02, (T.cab - 0.11) * 0.55, -s * (d / 4 - 0.06)], 0, 1, { group: 'cabG' + s }); return g; });
  // Terrarium: Boden, Rückwand, Seitenwände, Deckel mit Lüftungsgitter, Frontrahmen, 2 Glasschiebetüren, Schloss
  const y0 = FY + T.cab + 0.01;
  O.tFloor = add(scene, boxB(w, 0.02, d), woodL, [cx, y0, cz], 0, 1, { group: 'tF' });
  O.tBack = add(scene, boxB(0.02, T.h, d), wM(1.2, 1), [T.x0 + 0.01, y0, cz], 0, 1, { group: 'tBk' });
  O.tSides = [-1, 1].map(s => add(scene, boxB(w, T.h, 0.02), wM(1, 1), [cx, y0, cz + s * (d / 2 - 0.01)], 0, 1, { group: 'tS' + s }));
  O.tTop = group(scene, [cx, y0 + T.h, cz]); add(O.tTop, boxB(w, 0.02, d), wM(1, 1.4), [0, 0, 0], 0, 1, { group: 'tT' });
  for (let k = 0; k < 9; k++) add(O.tTop, boxB(0.012, 0.004, 0.24), mat('#2a2a30'), [0.08 + k * 0.025 - 0.1, 0.021, 0.3], 0, 1, { group: 'tTg', cast: false });
  // Rückwand-Struktur (Felsplatten) – innen, damit das Innere schön aussieht
  const sT = stoneTex('#8e8478', 5); sT.wrapS = sT.wrapT = THREE.RepeatWrapping; sT.repeat.set(2, 1.4);
  O.tRock = add(scene, new THREE.PlaneGeometry(d - 0.04, T.h - 0.04).rotateY(PI / 2), mat('#ffffff', { map: sT }), [T.x0 + 0.022, y0 + T.h / 2 + 0.01, cz], 0, 1, { group: 'tRock', cast: false });
  O.tFront = [add(scene, boxB(0.036, 0.07, d + 0.008), woodD, [T.x1 - 0.013, y0 - 0.004, cz], 0, 1, { group: 'tFr' }), add(scene, boxB(0.036, 0.05, d + 0.008), woodD, [T.x1 - 0.013, y0 + T.h - 0.046, cz], 0, 1, { group: 'tFr2' })];
  const glassM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
  O.doors = [-1, 1].map((s, k) => { const g = group(scene, [T.x1 - 0.012 - k * 0.008, y0 + 0.07, cz + s * d / 4]); const gw = d / 2 + 0.02, gh = T.h - 0.12;
    for (const [y, h] of [[0, 0.012], [gh - 0.012, 0.012]]) add(g, boxB(0.006, h, gw), mat('#3a3a40'), [0, y, 0], 0, 1, { group: 'gl' + s, cast: false });
    for (const z of [-gw / 2 + 0.006, gw / 2 - 0.006]) add(g, boxB(0.006, gh, 0.012), mat('#3a3a40'), [0, 0, z], 0, 1, { group: 'gl' + s, cast: false });
    for (const [o, ww] of [[-0.12, 0.03], [-0.07, 0.012], [0.14, 0.025]]) add(g, new THREE.PlaneGeometry(ww, gh * 0.55).rotateY(PI / 2), glassM, [0.004, gh * 0.5, o], [0.35, 0, 0], 1, { group: 'glS', cast: false, noPass: true });
    return g; });
  O.lock = group(scene, [T.x1 + 0.004, y0 + 0.1, cz]); add(O.lock, boxB(0.02, 0.04, 0.05), mat('#c9a64a'), [0, 0, 0], 0, 1, { group: 'lock' }); add(O.lock, new THREE.TorusGeometry(0.014, 0.003, 6, 16, PI).rotateY(PI / 2), mat('#9aa2aa'), [0.0, 0.04, 0], 0, 1, { group: 'lockB', cast: false });
  // Thermometer-Aufkleber
  O.therm = [[-0.42, '#e0503a'], [0.42, '#3f8ac8']].map(([z, c]) => add(scene, boxB(0.004, 0.09, 0.03), mat(c), [T.x0 + 0.024, y0 + 0.45, z], 0, 1, { group: 'th' + z, cast: false }));
  // Erde (wächst von 0 bis SOIL)
  const soT = soilTex(); O.soil = add(scene, boxB(w - 0.045, 1, d - 0.045), mat('#ffffff', { map: soT }), [cx + 0.0, y0 + 0.02, cz], 0, [1, 0.001, 1], { group: 'soil', cast: false });
  // Wärmelampe (Keramik-Fassung + Strahler + Schutzkorb) – hängt am Deckel, warme Ecke
  O.lamp = group(scene, [LAMP.x, y0 + T.h - 0.02, LAMP.z]);
  add(O.lamp, new THREE.CylinderGeometry(0.028, 0.03, 0.05, 16).translate(0, -0.025, 0), mat('#e8e2d6'), [0, 0, 0], 0, 1, { group: 'lampF' });
  add(O.lamp, new THREE.CylinderGeometry(0.05, 0.022, 0.07, 20, 1, true).translate(0, -0.085, 0), new THREE.MeshLambertMaterial({ color: '#c8ccd0', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'lampR' });
  O.bulbM = new THREE.MeshLambertMaterial({ color: '#fff2d8', emissive: '#ffb050', emissiveIntensity: 0.0 });
  add(O.lamp, new THREE.SphereGeometry(0.042, 18, 12, 0, PI * 2, PI / 2, PI / 2), O.bulbM, [0, -0.11, 0], 0, 1, { group: 'lampB', cast: false });
  for (let k = 0; k < 8; k++) add(O.lamp, new THREE.TorusGeometry(0.06, 0.0018, 4, 20, PI).rotateY(k * PI / 8), mat('#4a4a50'), [0, -0.12, 0], 0, 1, { group: 'lampK', cast: false });
  O.glow = add(scene, new THREE.ConeGeometry(0.24, T.h - 0.12, 32, 1, true).translate(0, -(T.h - 0.12) / 2, 0), new THREE.MeshBasicMaterial({ color: '#ffb860', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), [LAMP.x, y0 + T.h - 0.12, LAMP.z], 0, 1, { group: 'glow', cast: false, noPass: true });
  O.spot = new THREE.SpotLight('#ffb468', 0, 1.2, 0.75, 0.6, 1.2); O.spot.position.set(LAMP.x, y0 + T.h - 0.13, LAMP.z); O.spot.target.position.set(LAMP.x + 0.05, y0, LAMP.z + 0.05); scene.add(O.spot); scene.add(O.spot.target);
  // Wärmestein unter der Lampe
  O.sunStone = add(scene, new THREE.CylinderGeometry(0.11, 0.13, 0.03, 9), mat('#ffffff', { map: stoneTex('#a8a090', 9) }), [LAMP.x + 0.02, TY, LAMP.z + 0.02], [0, 0.4, 0], 1, { group: 'sunS' });
  // Höhlen: warm = Steinhöhle aus gestapelten Platten, kühl = halbe Korkröhre
  O.caveW = group(scene, [CAVE_W.x, TY, CAVE_W.z], [0, 0.35, 0]); O.caveWp = [];
  const stM = mat('#ffffff', { map: stoneTex('#9a9286', 4) });
  for (const [x, y, z, sx, sy, sz] of [[-0.07, 0, 0, 0.05, 0.08, 0.2], [0.07, 0, 0, 0.05, 0.08, 0.2], [0, 0.08, 0, 0.21, 0.035, 0.24]]) O.caveWp.push(add(O.caveW, new THREE.BoxGeometry(sx, sy, sz).translate(0, sy / 2, 0), stM, [x, y, z], [0, 0, 0], 1, { group: 'caveW' }));
  O.caveC = group(scene, [CAVE_C.x, TY + 0.0, CAVE_C.z], [0, -0.3, 0]);
  { const cg = new THREE.CylinderGeometry(0.075, 0.075, 0.26, 20, 1, true, -PI / 2, PI).rotateX(PI / 2).rotateZ(PI / 2); cg.translate(0, 0, 0); add(O.caveC, cg, new THREE.MeshLambertMaterial({ color: '#ffffff', map: corkTex(), side: THREE.DoubleSide }), [0, 0.0, 0], [0, 0, 0], 1, { group: 'caveC' });
    O.caveCr = add(O.caveC, new THREE.CylinderGeometry(0.08, 0.08, 0.27, 20, 1, true, -PI / 2, PI).rotateX(PI / 2).rotateZ(PI / 2), new THREE.MeshLambertMaterial({ color: '#5e3e24', side: THREE.BackSide }), [0, 0, 0], [0, 0, 0], [1, 1, 1], { group: 'caveC', cast: false }); }
  // Äste (wachsen von Start zum Ende), Ranken, Kunstpflanzen
  O.branches = BRANCH.map(([a, b], k) => { const A = new THREE.Vector3(a[0], TY + SOIL + a[1], a[2]), B = new THREE.Vector3(b[0], TY + SOIL + b[1], b[2]); const len = A.distanceTo(B);
    const g = group(scene, [A.x, A.y, A.z]); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    const cg = new THREE.CylinderGeometry(0.016, 0.024, len, 10).translate(0, len / 2, 0); add(g, cg, mat('#ffffff', { map: corkTex() }), [0, 0, 0], 0, 1, { group: 'br' + k });
    for (let j = 0; j < 2; j++) { const l2 = 0.12; const sg = new THREE.CylinderGeometry(0.006, 0.011, l2, 7).translate(0, l2 / 2, 0); add(g, sg, mat('#7a5434'), [0, len * (0.35 + j * 0.3), 0], [0.9 * (j ? 1 : -1), j * 1.2, 0.5], 1, { group: 'br' + k }); }
    g.userData = { A, B, len }; return g; });
  O.vines = []; O.leaves = [];
  BRANCH.forEach(([a, b], k) => { for (let j = 0; j < 7; j++) { const u = 0.1 + j * 0.12, p = [a[0] + (b[0] - a[0]) * u, TY + SOIL + a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    const lf = add(scene, new THREE.SphereGeometry(1, 10, 6), mat(['#4f9a4a', '#6aae55', '#3f8a40'][j % 3]), [p[0] + 0.02 * Math.sin(j * 2.1), p[1] + 0.02, p[2] + 0.02 * Math.cos(j * 2.1)], [j, k, 0.4], [0.028, 0.006, 0.016], { group: 'vine' + k, cast: false }); lf.userData.u = u; lf.userData.k = k; O.vines.push(lf); } });
  const plant = (x, z, s, k) => { const g = group(scene, [x, TY + SOIL, z]); for (let l = 0; l < 9; l++) { const a = l * 0.7 + k; add(g, new THREE.SphereGeometry(1, 10, 6), mat(['#3f8a48', '#5aa052', '#2f7a40'][l % 3]), [Math.cos(a) * 0.04 * s, 0.05 * s + (l % 3) * 0.035 * s, Math.sin(a) * 0.04 * s], [0.9, a, 0.3], [0.016 * s, 0.075 * s, 0.006 * s], { group: 'pl' + k }); } return g; };
  O.plants = [plant(-2.5, -0.56, 1.2, 1), plant(-1.95, -0.55, 1.0, 2), plant(-2.52, 0.06, 0.8, 3), plant(-1.95, -0.33, 0.7, 4)];
  // Häutungsbox: Kunststoffdose mit Loch im Deckel, feuchtes Moos
  O.moult = group(scene, [MOULT.x, TY + SOIL, MOULT.z]);
  const boxM = new THREE.MeshLambertMaterial({ color: '#b8c8d0', transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  O.moultBox = add(O.moult, new THREE.CylinderGeometry(0.1, 0.1, 0.09, 28, 1, true).translate(0, 0.045, 0), boxM, [0, 0.001, 0], 0, 1, { group: 'mo', cast: false, noPass: true });
  O.moultRim = [add(O.moult, new THREE.TorusGeometry(0.1, 0.004, 6, 32).rotateX(PI / 2), mat('#7a9aa8'), [0, 0.003, 0], 0, 1, { group: 'moR', cast: false }), add(O.moult, new THREE.TorusGeometry(0.1, 0.004, 6, 32).rotateX(PI / 2), mat('#7a9aa8'), [0, 0.089, 0], 0, 1, { group: 'moR', cast: false })];
  const lidS = new THREE.Shape(); lidS.absarc(0, 0, 0.104, 0, PI * 2, false); const hole = new THREE.Path(); hole.absarc(0.0, 0.0, 0.04, 0, PI * 2, true); lidS.holes.push(hole);
  O.moultLid = add(O.moult, new THREE.ExtrudeGeometry(lidS, { depth: 0.008, bevelEnabled: false, curveSegments: 32 }).rotateX(-PI / 2), mat('#3f8ac8'), [0, 0.09, 0], 0, 1, { group: 'moL' });
  O.moss = add(O.moult, new THREE.CylinderGeometry(0.096, 0.096, 1, 28).translate(0, 0.5, 0), mat('#ffffff', { map: mossTex() }), [0, 0.002, 0], [0, 0, 0], [1, 0.001, 1], { group: 'moss', cast: false });
  O.mossBits = []; for (let k = 0; k < 10; k++) { const a = k * 2.3; O.mossBits.push(add(O.moult, new THREE.IcosahedronGeometry(0.02, 0), mat(['#5e8f3e', '#6fa04a'][k % 2]), [Math.cos(a) * 0.05, 0.06, Math.sin(a) * 0.05], [k, k, 0], 1, { group: 'mossB', cast: false })); }
  // Wasserschale (groß, flach, steingrau) + Wasser
  O.bath = group(scene, [BATH.x, TY + SOIL, BATH.z]);
  const bs = new THREE.LatheGeometry([new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.15, 0.0), new THREE.Vector2(0.17, 0.05), new THREE.Vector2(0.155, 0.055), new THREE.Vector2(0.14, 0.012), new THREE.Vector2(0.0, 0.012)], 40);
  add(O.bath, bs, mat('#ffffff', { map: stoneTex('#8a8a92', 6) }), [0, 0.001, 0], 0, [0.9, 1, 0.78], { group: 'bath' });
  O.bathW = add(O.bath, new THREE.CylinderGeometry(0.153, 0.142, 1, 40).translate(0, 0.5, 0), new THREE.MeshLambertMaterial({ color: '#7cc0e0', emissive: '#3a88b0', emissiveIntensity: 0.25, transparent: true, opacity: 0.85 }), [0, 0.012, 0], 0, [0.9, 0.001, 0.78], { group: 'bathW', cast: false });
  // Haut nach der Häutung (liegt neben der Box)
  { const sy = TY + SOIL + 0.011; const SP = prepPath([[MOULT.x, TY + SOIL + 0.1, MOULT.z], [-1.99, sy, 0.47], [-1.99, sy, 0.565], [-2.52, sy, 0.565], [-2.53, sy, 0.5], [-2.3, sy, 0.49]]);
    const P = lineOnPath(SP, SN.L + 0.04, { amp: 0.01, wl: 0.2, ampHead: 1 }); O.shed = makeShed(P); scene.add(O.shed); O.shedP = P; }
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
