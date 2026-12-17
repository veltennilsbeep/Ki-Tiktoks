// Tier-Doku #20 – Bartagame: Backstein-Loft im 2. Stock eines alten Speichers an einem Kanal (Speicherstadt-Stil), Winter.
// Innen: Backsteinwände, Holzdecke mit Stahlträgern, Eichendielen, drei hohe Stahlsprossenfenster zum Kanal (+x),
// Gusseisen-Säule, Cognac-Ledersofa, Teppich mit Couchtisch (Transportbox, Salatschale → Kräuterbox), Regal, Pflanzen.
// An der Rückwand (−z) entsteht das Holz-Terrarium 150 × 80 cm (Unterschrank, Holzwände, Glasschiebetüren).
// Außen: Kanal mit Kaimauern, Speicher mit Kupferdächern und Windenerkern rundherum, Brücken, Boote, Kräne, Türme am Horizont.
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
export const FY = 6.4;                                      // Loftboden (2. Stock)
export const ROOM = { x0: -3.0, x1: 3.0, z0: -2.6, z1: 2.6, h: 3.2 };
export const WINS = [[-1.95, -0.85], [-0.55, 0.55], [0.85, 1.95]];
export const WY = [FY + 0.55, FY + 2.75];
export const FRONT = ROOM.x1 + 0.3;                         // Außenfassade = Kaimauer
// Terrarium an der Rückwand: Unterschrank 0,6 m, Terrarium 0,7 m hoch, 1,5 × 0,8 m
export const T = { x0: -1.55, x1: -0.05, z0: -2.58, z1: -1.78, cab: 0.6, h: 0.7, wt: 0.018 };
export const TB = FY + T.cab + 0.035;                       // Terrarium-Boden innen (Oberkante Bodenplatte)
export const SURF = TB + 0.10;                              // Oberfläche Sand-Lehm (10 cm)
export const TOPI = FY + T.cab + 0.02 + T.h - T.wt;          // Unterkante Deckel innen
export const TI = { x0: T.x0 + T.wt, x1: T.x1 - T.wt, z0: T.z0 + T.wt, z1: T.z1 - 0.012 };
export const BLENDE = 0.13;                                  // vordere Holzblende unten (hält den Sand)
export const SUN = { x: -0.25, z: -2.22 };                    // Sonnenplatz (Stein) unter der Wärmelampe
export const CAVE = { x: -1.3, z: -2.33 };                  // Wüstenhöhle hinten links
export const BOWL = { x: -0.62, z: -1.98, r: 0.075 };         // Heimchen-Schale
export const HERB = { x: -0.44, z: -1.93, r: 0.075 };          // Kräuter-Teller
export const LEDGES = [[-0.98, 0.14, 0.1], [-0.72, 0.28, 0.12], [-0.52, 0.18, 0.11]];   // Felsstufen [x, Höhe über SURF, Tiefe]
export const BRANCH = { a: [-1.06, 0.0, -2.08], b: [-0.72, 0.27, -2.44] };            // dicker Ast (über SURF)
export const TABLE = { x: 0.7, z: 0.35, w: 1.3, d: 0.72, h: 0.42 };
export const TT = FY + TABLE.h + 0.03;
export const BOX = { x: 0.32, z: 0.45, w: 0.3, d: 0.5, h: 0.28 };      // Transportbox (Länge entlang x)
export const SAL = { x: 1.0, z: 0.25 };                     // Salatschale → Kräuterbox
export const KB = { x: 1.0, z: 0.25, w: 0.56, d: 0.26, h: 0.14 };
export const RUG = { x0: -0.35, x1: 1.85, z0: -0.6, z1: 1.35 };
export const BLOCKS = [];

// ---------- Texturen ----------
const brickTex = (base = '#b5523a', seed = 3, rows = 16, cols = 6, mortar = '#d8cbb8') => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = mortar; g.fillRect(0, 0, w, h); const r = rng(seed), bh = h / rows, bw = w / cols;
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols + 1; x++) { const ox = (y % 2) * bw / 2; const c = new THREE.Color(base); c.offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.12);
    g.fillStyle = '#' + c.getHexString(); g.fillRect(x * bw + ox + 1.5, y * bh + 1.5, bw - 3, bh - 3); } });
const BRICK = ['#a84a34', '#b65a3c', '#9a4632', '#b8603f', '#a3503a'];
const COPPER = '#7fb8a0';
// Speicher-Fassade: 3 Fensterachsen je Modul, Rundbogenfenster mit grünen Rahmen, Gesimse
function speicherFacade(g, w, h, floors, ci, mode) {
  const fh = h / floors, cols = 3, cw = w / cols, r = rng(ci * 7 + floors);
  if (mode !== 'lit') {
    const bt = brickTex(BRICK[ci % 5], ci + 2, 8, 4).image; for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) g.drawImage(bt, x, y, 128, 128);
    g.fillStyle = 'rgba(60,20,10,0.25)'; for (let f = 1; f < floors; f++) g.fillRect(0, f * fh - 5, w, 7);
    g.fillStyle = 'rgba(255,235,210,0.18)'; for (let f = 1; f < floors; f++) g.fillRect(0, f * fh + 2, w, 3);
  } else { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); }
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const x = c * cw + cw * 0.27, ww = cw * 0.46, y = f * fh + fh * 0.22, hh = fh * 0.6, on = r() > 0.35;
    if (mode === 'lit') { if (on) { g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2, PI, 0); g.lineTo(x + ww, y + hh); g.fill(); } continue; }
    g.fillStyle = 'rgba(40,14,8,0.5)'; g.beginPath(); g.moveTo(x - 4, y + hh + 4); g.lineTo(x - 4, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2 + 4, PI, 0); g.lineTo(x + ww + 4, y + hh + 4); g.fill();
    g.fillStyle = '#2f5a48'; g.beginPath(); g.moveTo(x, y + hh); g.lineTo(x, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2, PI, 0); g.lineTo(x + ww, y + hh); g.fill();
    g.fillStyle = mode === 'eve' ? '#2a3350' : '#8fb4c8'; g.beginPath(); g.moveTo(x + 4, y + hh - 4); g.lineTo(x + 4, y + ww / 2); g.arc(x + ww / 2, y + ww / 2, ww / 2 - 4, PI, 0); g.lineTo(x + ww - 4, y + hh - 4); g.fill();
    g.fillStyle = '#2f5a48'; g.fillRect(x + ww / 2 - 2, y + 4, 4, hh - 6); g.fillRect(x + 2, y + hh * 0.55, ww - 4, 4);
    g.fillStyle = '#d8cbb8'; g.fillRect(x - 6, y + hh + 2, ww + 12, 6);
  }
}
const SPT = new Map();
const facadeTex = (floors, ci, mode, rep) => { const k = [floors, ci, mode, rep].join('|'); if (SPT.has(k)) return SPT.get(k);
  const t = canvasTex(256, 96 * floors, (g, w, h) => speicherFacade(g, w, h, floors, ci, mode)); t.wrapS = THREE.RepeatWrapping; t.repeat.set(rep, 1); SPT.set(k, t); return t; };
const copperTex = () => canvasTex(128, 128, (g, w, h) => { g.fillStyle = COPPER; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,90,70,0.35)'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 3, h); const r = rng(5); g.fillStyle = 'rgba(210,240,225,0.3)'; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h, 2 + r() * 10, 2); });
export const scaleTex = (base, dark, light, seed = 7) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
  for (let y = 0; y < 22; y++) for (let x = 0; x < 22; x++) { const cx = x * 12 + (y % 2) * 6, cy = y * 12; g.fillStyle = r() < 0.18 ? dark : r() < 0.4 ? light : base; g.beginPath(); g.ellipse(cx, cy, 5, 4.2, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,45,15,0.35)'; g.lineWidth = 1; g.stroke(); } });
const sandTex = (seed = 4) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#e0a868'; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 1400; i++) { g.fillStyle = ['#d49656', '#eab97a', '#c98a4e', '#f0c48c'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 2); }
  g.fillStyle = 'rgba(150,80,40,0.18)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 10 + r() * 20, 4 + r() * 6, r() * PI, 0, 7); g.fill(); } });
const layerTex = () => canvasTex(256, 128, (g, W, H) => { g.fillStyle = '#d99a5c'; g.fillRect(0, 0, W, H); const r = rng(12);
  for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? 'rgba(160,80,40,0.25)' : 'rgba(255,225,180,0.25)'; g.fillRect(0, k * 26 + r() * 6, W, 10 + r() * 8); }
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#c98a4e', '#eab97a', '#b87a44', '#f0c48c'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 2, 2); } });
const rockTex = (seed = 6, base = '#b89a7a') => canvasTex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 70; i++) { const c = new THREE.Color(base); c.offsetHSL(0, 0, (r() - 0.5) * 0.16); g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.ellipse(r() * W, r() * H, 14 + r() * 30, 8 + r() * 16, r() * PI, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(70,45,25,0.45)'; g.lineWidth = 2; for (let i = 0; i < 26; i++) { let x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 40; y += r() * 26; g.lineTo(x, y); } g.stroke(); } });
const plyTex = () => { const t = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#ead3aa'; g.fillRect(0, 0, W, H); const r = rng(8); g.strokeStyle = 'rgba(180,135,80,0.16)'; g.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 32) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 2); g.stroke(); } g.fillStyle = 'rgba(160,110,60,0.12)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(r() * W, r() * H, 8, 3, 0, 0, 7); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; };

export function buildWorld(scene) {
  const O = { litMats: [] };
  const statics = new THREE.Group(); scene.add(statics);
  const NC = { cast: false };
  const dark = mat('#3f4450');

  // ================= Boden: Kopfsteinpflaster, Kanal mit Kaimauern =================
  const CX0 = FRONT, CX1 = 21, CZ = 95;                     // Kanal x CX0..CX1, |z| < CZ
  const paveT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9a9690'; g.fillRect(0, 0, w, h); const r = rng(9);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = ['#a7a29a', '#8f8a84', '#b1aca4', '#9c978f'][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(x * 16 + 8 + (y % 2) * 8, y * 16 + 8, 7, 6.5, 0, 0, 7); g.fill(); } }, [1, 1]);
  const paveM = (sx, sz) => { const t = paveT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(sx / 5, sz / 5); return mat('#ffffff', { map: t }); };
  add(scene, new THREE.PlaneGeometry(700, 1400).rotateX(-PI / 2), paveM(700, 1400), [CX0 - 350, 0, 0], 0, 1, { cast: false, group: 'groundA', noPass: true });
  add(scene, new THREE.PlaneGeometry(700, 1400).rotateX(-PI / 2), paveM(700, 1400), [CX1 + 350, 0, 0], 0, 1, { cast: false, group: 'groundB', noPass: true });
  for (const s of [-1, 1]) add(scene, new THREE.PlaneGeometry(CX1 - CX0, 700).rotateX(-PI / 2), paveM(CX1 - CX0, 700), [(CX0 + CX1) / 2, 0, s * (CZ + 350)], 0, 1, { cast: false, group: 'groundC' + s, noPass: true });
  const waterT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4f7f8c'; g.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? 'rgba(200,230,235,0.35)' : 'rgba(30,60,70,0.3)'; g.fillRect(r() * w, r() * h, 12 + r() * 30, 2); } }, [6, 60]);
  O.waterT = waterT;
  add(scene, new THREE.PlaneGeometry(CX1 - CX0, 2 * CZ).rotateX(-PI / 2), mat('#ffffff', { map: waterT }), [(CX0 + CX1) / 2, -1.6, 0], 0, 1, { cast: false, group: 'water', noPass: true });
  const quayT = brickTex('#8a4a38', 11, 8, 6, '#b8a894'); quayT.wrapS = quayT.wrapT = THREE.RepeatWrapping; quayT.repeat.set(2 * CZ / 2, 1);
  const quayM = mat('#ffffff', { map: quayT });
  add(scene, new THREE.PlaneGeometry(2 * CZ, 1.7).rotateY(-PI / 2), quayM, [CX1, -0.85, 0], 0, 1, { cast: false, group: 'quayB' });
  add(scene, new THREE.PlaneGeometry(2 * CZ, 1.7).rotateY(PI / 2), quayM, [CX0, -0.85, 0], 0, 1, { cast: false, group: 'quayA' });
  for (const s of [-1, 1]) add(scene, new THREE.PlaneGeometry(CX1 - CX0, 1.7).rotateY(s > 0 ? PI : 0), quayM, [(CX0 + CX1) / 2, -0.85, s * CZ], 0, 1, { cast: false, group: 'quayE' + s });
  // Geländer an der gegenüberliegenden Kaikante
  const railM = mat('#2f3a3a');
  for (let z = -CZ + 1; z < CZ; z += 2.0) addS(statics, boxB(0.06, 1.0, 0.06), railM, [CX1 + 0.25, 0, z], 0, 1, 'rail', NC);
  addS(statics, boxB(0.07, 0.06, 2 * CZ - 2), railM, [CX1 + 0.25, 1.0, 0], 0, 1, 'railT', NC);

  // ================= Speicher =================
  const roofM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: copperTex() });
  const FM = new Map();
  const facM = (ci, floors, rep, key) => { const k = [ci, floors, rep, key].join('|'); if (FM.has(k)) return FM.get(k);
    const ft = facadeTex(floors, ci, 'day', rep), lt = facadeTex(floors, ci, 'lit', rep);
    const fm = new THREE.MeshLambertMaterial({ color: '#ffffff', map: ft, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0 }); O.litMats.push(fm);
    fm.userData = { day: ft, eve: facadeTex(floors, ci, 'eve', rep) }; FM.set(k, fm); return fm; };
  const gableM = (ci) => mat(BRICK[(ci + 2) % 5]);
  let hi = 0;
  // Speicher: Fassade nach lokal +x. (cx, cz) Mitte, w Länge entlang z (Vielfaches von 7,8), d Tiefe (x), Giebel-Erker vorne
  const speicher = (cx, cz, ang, w, d, floors, ci, key) => {
    const fh = 3.2, H = floors * fh;
    const gp = group(statics, [cx, 0, cz], [0, ang, 0]);
    const fw = facM(ci, floors, Math.round(w / 7.8), key), fd = facM((ci + 1) % 5, floors, Math.max(1, Math.round(d / 7.8)), key);
    addS(gp, boxB(d, H, w), [fd, fd, fd, fd, fw, fw].map((m, i) => i === 2 || i === 3 ? mat('#6a4a3a') : (i < 2 ? fw : fd)), [0, 0, 0], 0, 1, key, NC);
    // Dach: Satteldach in Kupfer, First entlang z
    const pg = prismZ(d + 0.6, d * 0.42, w + 0.4); addS(gp, pg, [gableM(ci), roofM], [0, H + 0.01, 0], 0, 1, key + 'r', NC);
    // Windenerker: vorspringender Giebel mit Luken (mittig auf der Fassade)
    const ew = 3.4;
    addS(gp, boxB(0.9, H + 1.6, ew), gableM(ci), [d / 2 + 0.45, 0, 0], 0, 1, key + 'e', NC);
    addS(gp, prismZ(ew + 0.3, 1.8, 1.3).rotateY(PI / 2), [gableM(ci), roofM], [d / 2 + 0.45, H + 1.6, 0], 0, 1, key + 'er', NC);
    for (let f = 0; f < floors; f++) addS(gp, boxB(0.05, 1.7, 1.4), mat('#2f5a48'), [d / 2 + 0.92, f * fh + 0.9, 0], 0, 1, key + 'l', NC);
    addS(gp, boxB(1.4, 0.18, 0.18), dark, [d / 2 + 1.3, H + 0.6, 0], 0, 1, key + 'w', NC);
    hi++; return gp; };
  // gegenüber (Fassade nach −x zum Kanal) und auf unserer Seite (Fassade nach +x)
  const R = rng(21);
  const rowOpp = [[-78, 23.4], [-54.6, 23.4], [-31.2, 15.6], [-7.8, 23.4], [17.8, 23.4], [41.2, 15.6], [62.4, 23.4], [85.8, 15.6]];
  rowOpp.forEach(([z, w], k) => { const d = 15.6, fl = 5 + (k % 3 === 0 ? 1 : 0); speicher(CX1 + 1.2 + d / 2, z, PI, w - 1.4, d, fl, k % 5, Math.abs(z) < 40 ? 'o' + k : 'oo' + (k % 3)); BLOCKS.push([CX1, CX1 + 17, 0, 22, z - w / 2, z + w / 2]); });
  const rowOur = [[-74, 23.4], [-48, 15.6], [0, 60], [50, 15.6], [76, 23.4]];
  rowOur.forEach(([z, w], k) => { if (w === 60) return; const d = 12.3; speicher(CX0 - d / 2, z, 0, w - 1.4, d, 6, (k + 2) % 5, 'u' + k); });
  // Speicher quer über dem Kanal an den Enden (stehen im Wasser wie in der Speicherstadt)
  for (const s of [-1, 1]) speicher((CX0 + CX1) / 2, s * (CZ + 5), s > 0 ? PI / 2 : -PI / 2, CX1 - CX0 + 8, 10, 6, s > 0 ? 3 : 1, 'q' + s);
  // weitere Speicher-Reihen dahinter (Raster), Straßen dazwischen
  for (let i = 0; i < 4; i++) for (let j = -4; j <= 4; j++) { const z = j * 30 + (i % 2) * 10;
    speicher(CX1 + 1.2 + 15.6 + 12 + i * 26 + 8, z, PI, 23.4 - 1.4, 15.6, 5 + ((i + j + 8) % 2), (i + j + 9) % 5, 'g' + ((i * 3 + j + 20) % 4));
    speicher(CX0 - 12.3 - 12 - i * 26 - 8, z, 0, 23.4 - 1.4, 15.6, 5 + ((i * 2 + j + 8) % 2), (i * 2 + j + 9) % 5, 'h' + ((i + j * 3 + 20) % 4)); }
  // Brücken über den Kanal (Bogenbrücken mit Geländer)
  const bridge = (z) => { const bm = mat('#8a4a38'), w = CX1 - CX0;
    const s = new THREE.Shape(); s.moveTo(-w / 2, -1.6); s.lineTo(-w / 2, 0.45); s.lineTo(w / 2, 0.45); s.lineTo(w / 2, -1.6); s.lineTo(w * 0.38, -1.6); s.absellipse(0, -1.6, w * 0.38, 1.55, 0, PI, false); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false, curveSegments: 24 }); g.translate((CX0 + CX1) / 2, 0, z - 3);
    addS(statics, g, bm, [0, 0, 0], 0, 1, 'bridge', NC);
    for (const sz of [-1, 1]) { for (let x = CX0 + 0.5; x < CX1; x += 1.3) addS(statics, boxB(0.07, 1.0, 0.07), railM, [x, 0.45, z + sz * 2.9], 0, 1, 'brR', NC); addS(statics, boxB(w, 0.08, 0.1), railM, [(CX0 + CX1) / 2, 1.45, z + sz * 2.9], 0, 1, 'brT', NC); } };
  bridge(-24); bridge(31);
  // Boote im Kanal: Schute + Barkasse
  { const b1 = group(statics, [14, -1.6, 9]); addS(b1, boxB(3.2, 1.0, 11), mat('#3a4a5a'), [0, -0.4, 0], 0, 1, 'boat1', NC); addS(b1, boxB(2.6, 0.12, 10.2), mat('#6a5a48'), [0, 0.6, 0], 0, 1, 'boat1d', NC);
    const b2 = group(statics, [8.5, -1.6, -11], [0, 0.05, 0]); addS(b2, boxB(2.6, 1.2, 8), mat('#f2f0ea'), [0, -0.5, 0], 0, 1, 'boat2', NC); addS(b2, boxB(2.7, 0.18, 8.1), mat('#c0392b'), [0, 0.55, 0], 0, 1, 'boat2r', NC);
    addS(b2, boxB(2.0, 1.3, 3.6), mat('#f2f0ea'), [0, 0.7, -0.4], 0, 1, 'boat2c', NC); addS(b2, boxB(2.1, 0.12, 3.8), mat('#c0392b'), [0, 2.0, -0.4], 0, 1, 'boat2t', NC);
    for (let k = 0; k < 4; k++) addS(b2, boxB(0.04, 0.5, 0.7), mat('#2a3a4a'), [1.02, 1.1, -1.8 + k * 0.9], 0, 1, 'boat2w', NC); }
  // Horizont: Türme, Hafenkräne, Kirchturm
  const towerT = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#9fb4c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9d8e2'; for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) if ((x + y) % 16) g.fillRect(x + 1, y + 1, 6, 5); });
  towerT.wrapS = towerT.wrapT = THREE.RepeatWrapping; towerT.repeat.set(3, 6);
  const towerM = mat('#ffffff', { map: towerT });
  for (let a = 0; a < 40; a++) { const ang = a / 40 * PI * 2 + 0.05, r = 230 + (a % 4) * 25, h = 35 + ((a * 13) % 7) * 12, w = 18 + (a % 3) * 8;
    addS(statics, boxB(w, h, w * 0.8), towerM, [Math.cos(ang) * r, 0, Math.sin(ang) * r], [0, ang, 0], 1, 'tower', NC); }
  for (let a = 0; a < 70; a++) { const ang = a / 70 * PI * 2, r = 150 + (a % 5) * 8;
    speicher(Math.cos(ang) * r, Math.sin(ang) * r, -ang + PI, 15.6 - 1.4, 12, 5 + (a % 2), a % 5, 'ring' + (a % 3)); }
  const crane = (x, z, ry, c) => { const cg = group(statics, [x, 0, z], [0, ry, 0]); const cm = mat(c);
    addS(cg, boxB(3, 42, 3), cm, [0, 0, 0], 0, 1, 'crane', NC); addS(cg, boxB(46, 2.4, 2.4), cm, [8, 42, 0], 0, 1, 'crane', NC); addS(cg, boxB(6, 5, 5), cm, [0, 40, 0], 0, 1, 'crane', NC);
    addS(cg, boxB(0.4, 20, 0.4), dark, [26, 22, 0], 0, 1, 'craneC', NC); };
  crane(260, -120, 0.4, '#c8423a'); crane(250, -60, 0.3, '#3f6aa8'); crane(270, 0, 0.5, '#c8423a'); crane(245, 70, 0.2, '#3f6aa8');
  { const ch = group(statics, [-120, 0, -150]); addS(ch, boxB(10, 60, 10), mat('#7a4a3a'), [0, 0, 0], 0, 1, 'spire', NC); addS(ch, new THREE.ConeGeometry(7.5, 50, 8).translate(0, 25, 0), mat(COPPER), [0, 60, 0], 0, 1, 'spireC', NC); }
  // Laternen + Bäume an der Straße hinter dem Kanal
  const crownM = ['#6f8f5a', '#7a9a62'].map(c => mat(c)), trunkM = mat('#5a4030');
  for (let z = -80; z <= 80; z += 16) { addS(statics, new THREE.CylinderGeometry(0.07, 0.1, 4.2, 8), dark, [CX1 + 0.8, 2.1, z + 8], 0, 1, 'lamp', NC); addS(statics, boxB(0.4, 0.5, 0.4), dark, [CX1 + 0.8, 4.2, z + 8], 0, 1, 'lampB', NC); }

  // ================= Unser Speicher (Hülle, innen ausgeblendet) =================
  { O.shell = group(scene); O.shell.userData.lineGroup = 'shell';
    const d = 12.3, w = 58.6, H = 6 * 3.2, fw = facM(4, 6, 8, 'shell'), fd = facM(0, 6, 2, 'shellS');
    add(O.shell, boxB(d, H, w), [fw, fw, mat('#6a4a3a'), mat('#6a4a3a'), fd, fd], [FRONT - d / 2, 0, 0], 0, 1, { group: 'shell', cast: false });
    add(O.shell, prismZ(d + 0.6, d * 0.42, w + 0.4), [gableM(4), roofM], [FRONT - d / 2, H + 0.01, 0], 0, 1, { group: 'shellR', cast: false });
    for (const ez of [-20, 20]) { add(O.shell, boxB(0.9, H + 1.6, 3.4), gableM(4), [FRONT + 0.45, 0, ez], 0, 1, { group: 'shellE', cast: false }); add(O.shell, prismZ(3.7, 1.8, 1.3).rotateY(PI / 2), [gableM(4), roofM], [FRONT + 0.45, H + 1.6, ez], 0, 1, { group: 'shellE', cast: false }); }
    BLOCKS.push([FRONT - 12.3, FRONT, 0, 22, -30, 30]); }

  // ================= Loft innen =================
  { const Rm = ROOM, t = 0.3;
    const bT = brickTex('#b65a3c', 3, 16, 6); bT.wrapS = bT.wrapT = THREE.RepeatWrapping; bT.repeat.set(5, 3.2);
    const wallM = mat('#ffffff', { map: bT });
    const planks = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#8a5e3c', '#7a5234', '#946642', '#835a3a'][i % 4]; g.fillRect(0, i * h / 8, w, h / 8); } g.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 8; i++) { g.fillRect(0, i * h / 8, w, 3); g.fillRect(((i * 97) % 200) + 20, i * h / 8, 3, h / 8); } }, [3, 4]);
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#ffffff', { map: planks }), [0, FY, 0], [-PI / 2, 0, 0], 1, { cast: false, group: 'floor' });
    const ceilT = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = ['#d9b88e', '#cfae84'][i % 2]; g.fillRect(i * w / 10, 0, w / 10, h); } g.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 10; i++) g.fillRect(i * w / 10, 0, 2, h); }, [3, 3]);
    add(scene, new THREE.PlaneGeometry(Rm.x1 - Rm.x0 + 0.02, Rm.z1 - Rm.z0 + 0.02), mat('#ffffff', { map: ceilT }), [0, FY + Rm.h, 0], [PI / 2, 0, 0], 1, { cast: false, group: 'ceil' });
    const L = Rm.z1 - Rm.z0 + 2 * t, H = Rm.h + 0.02;
    { const g = wallGeo(L, H, WINS.map(([a, b]) => [a - Rm.z0 + t, WY[0] - FY, b - Rm.z0 + t, WY[1] - FY]), t); g.rotateY(-PI / 2); g.translate(Rm.x1 + t, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallE' }); }
    { const g = wallGeo(L, H, [], t); g.rotateY(-PI / 2); g.translate(Rm.x0, FY - 0.01, Rm.z0 - t); add(scene, g, wallM, [0, 0, 0], 0, 1, { group: 'wallW' }); }
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z0 - t / 2], 0, 1, { group: 'wallN' });
    add(scene, boxB(Rm.x1 - Rm.x0, H, t), wallM, [0, FY - 0.01, Rm.z1 + t / 2], 0, 1, { group: 'wallS' });
    // Fensterlaibungen (Backstein, tief) + Sandstein-Bank
    const sillM = mat('#d8cbb8');
    for (const [z0, z1] of WINS) { const zc = (z0 + z1) / 2, wz = z1 - z0, wh = WY[1] - WY[0];
      add(scene, boxB(0.42, 0.06, wz + 0.1), sillM, [Rm.x1 + 0.12, WY[0] - 0.06, zc], 0, 1, { group: 'sill' });
      // Stahlsprossenfenster: Rahmen + Sprossenraster (schwarz), Fenster sitzt außen in der Laibung
      const fx = Rm.x1 + 0.24, fm = mat('#2a2e34');
      for (const [y, h] of [[WY[0], 0.05], [WY[1] - 0.05, 0.05]]) add(scene, boxB(0.05, h, wz), fm, [fx, y, zc], 0, 1, { group: 'winF' });
      for (let k = 1; k < 5; k++) add(scene, boxB(0.035, 0.025, wz), fm, [fx, WY[0] + k * wh / 5 - 0.012, zc], 0, 1, { group: 'winF' });
      for (let k = 0; k <= 3; k++) add(scene, boxB(0.05, wh - 0.1, k % 3 ? 0.025 : 0.045), fm, [fx, WY[0] + 0.05, z0 + 0.022 + k * (wz - 0.044) / 3], 0, 1, { group: 'winF' });
      const shineW = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide });
      for (const [o, ww] of [[0.2, 0.05], [0.28, 0.02], [0.74, 0.04]]) add(scene, new THREE.PlaneGeometry(ww, wh * 0.6), shineW, [fx - 0.01, (WY[0] + WY[1]) / 2, z0 + o * wz], [0, PI / 2, 0.3], 1, { group: 'winS', cast: false, noPass: true }); }
    // Heizkörper unter den Fenstern (Rippen)
    for (const [z0, z1] of WINS) { const zc = (z0 + z1) / 2; add(scene, boxB(0.1, 0.42, 0.8), mat('#e9e6e0'), [Rm.x1 - 0.08, FY + 0.12, zc], 0, 1, { group: 'heat' });
      for (let k = 0; k < 9; k++) add(scene, boxB(0.12, 0.38, 0.012), mat('#dcd8d0'), [Rm.x1 - 0.08, FY + 0.14, zc - 0.36 + k * 0.09], 0, 1, { group: 'heatR', cast: false }); }
    // Stahlträger an der Decke + Gusseisen-Säule
    const steel = mat('#3a4048');
    for (let k = 0; k < 3; k++) { const x = -1.8 + k * 1.8; add(scene, boxB(0.16, 0.26, Rm.z1 - Rm.z0 - 0.004), steel, [x, FY + Rm.h - 0.26 - k * 0.0015, 0], 0, 1, { group: 'beam' + k, cast: false }); }
    { const cx = -2.2, cz = 1.4; add(scene, new THREE.CylinderGeometry(0.09, 0.11, Rm.h - 0.3, 16), steel, [cx, FY + (Rm.h - 0.3) / 2 + 0.002, cz], 0, 1, { group: 'col' });
      add(scene, new THREE.CylinderGeometry(0.16, 0.12, 0.16, 16), steel, [cx, FY + Rm.h - 0.34, cz], 0, 1, { group: 'colT' }); add(scene, new THREE.CylinderGeometry(0.14, 0.16, 0.12, 16), steel, [cx, FY + 0.062, cz], 0, 1, { group: 'colB' }); }
    for (const [z, k] of [[Rm.z0 + 0.012, 'N'], [Rm.z1 - 0.036, 'S']]) add(scene, boxB(Rm.x1 - Rm.x0 - 0.02, 0.08, 0.024), mat('#3a2e26'), [0, FY, z], 0, 1, { group: 'skirt' + k, cast: false });
    // Tür (Westwand): alte Stahltür, grün
    { add(scene, boxB(0.05, 2.2, 1.0), mat('#3f6a5a'), [Rm.x0 + 0.03, FY + 0.002, -0.4], 0, 1, { group: 'door' });
      for (const y of [0.35, 1.25]) add(scene, boxB(0.02, 0.7, 0.75), mat('#4a7a68'), [Rm.x0 + 0.065, FY + y, -0.4], 0, 1, { group: 'doorK' + y });
      add(scene, boxB(0.06, 0.04, 0.16), mat('#c9a64a'), [Rm.x0 + 0.08, FY + 1.05, -0.05], 0, 1, { group: 'knob' }); }
    // Ledersofa (Cognac) an der Südwand, Kissen, Decke
    { const sx = 0.7, sz = Rm.z1 - 0.48, sm = mat('#a8643a'), sm2 = mat('#94552f');
      add(scene, boxB(2.2, 0.4, 0.85), sm, [sx, FY + 0.002, sz], 0, 1, { group: 'sofa' }); add(scene, boxB(2.2, 0.85, 0.24), sm2, [sx, FY + 0.002, Rm.z1 - 0.15], 0, 1, { group: 'sofa' });
      for (const s of [-1, 1]) add(scene, boxB(0.2, 0.6, 0.85), sm2, [sx + s * 1.0, FY + 0.002, sz], 0, 1, { group: 'sofa' });
      for (let k = 0; k < 2; k++) add(scene, boxB(0.88, 0.1, 0.62), sm, [sx - 0.45 + k * 0.9, FY + 0.402, sz - 0.08], 0, 1, { group: 'sofaC' + k });
      add(scene, boxB(0.36, 0.34, 0.14), mat('#3f6a9a'), [sx - 0.62, FY + 0.53, Rm.z1 - 0.34], [-0.25, 0, 0], 1, { group: 'pillow1' }); add(scene, boxB(0.34, 0.32, 0.14), mat('#f2c14e'), [sx + 0.6, FY + 0.53, Rm.z1 - 0.34], [-0.25, 0, 0], 1, { group: 'pillow2' });
      add(scene, boxB(0.5, 0.03, 0.6), mat('#e9e1d2'), [sx + 0.25, FY + 0.504, sz - 0.06], 0, 1, { group: 'blanket' }); }
    // Teppich (Berber, beige mit Rauten) + Couchtisch aus Altholz
    O.rugTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ece2cf'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a3530'; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); const x = 21 + i * 43, y = 21 + j * 43; g.moveTo(x, y - 16); g.lineTo(x + 16, y); g.lineTo(x, y + 16); g.lineTo(x - 16, y); g.closePath(); g.stroke(); } });
    add(scene, boxB(RUG.x1 - RUG.x0, 0.012, RUG.z1 - RUG.z0), [mat('#d8ccb6'), mat('#d8ccb6'), mat('#ffffff', { map: O.rugTex }), mat('#d8ccb6'), mat('#d8ccb6'), mat('#d8ccb6')], [(RUG.x0 + RUG.x1) / 2, FY + 0.002, (RUG.z0 + RUG.z1) / 2], 0, 1, { group: 'rug', cast: false });
    { const Tb = TABLE, tmT = canvasTex(256, 128, (g, w, h) => { for (let i = 0; i < 5; i++) { g.fillStyle = ['#9a7350', '#8a6646', '#a67c56', '#94704c', '#8e6a48'][i]; g.fillRect(0, i * h / 5, w, h / 5); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, i * h / 5, w, 2); } });
      add(scene, boxB(Tb.w, 0.03, Tb.d), mat('#ffffff', { map: tmT }), [Tb.x, FY + Tb.h, Tb.z], 0, 1, { group: 'table' });
      for (const s of [-1, 1]) add(scene, boxB(0.05, Tb.h - 0.01, Tb.d - 0.1), steel, [Tb.x + s * (Tb.w / 2 - 0.08), FY + 0.012, Tb.z], 0, 1, { group: 'tableL' });
      for (let b = 0; b < 3; b++) add(scene, boxB(0.26, 0.03, 0.19), mat(['#3f6a9a', '#d84a3c', '#f2c14e'][b]), [Tb.x - 0.45, FY + 0.014 + b * 0.031, Tb.z + 0.12], [0, b * 0.2, 0], 1, { group: 'tbook' + b }); }
    // Regal an der Nordwand rechts vom Terrarium: Bücher, Pflanzen, Plattenspieler
    { const bx0 = 0.45, bx1 = 1.95, bz = Rm.z0 + 0.2, sm = mat('#2a2e34'), wm = mat('#a8743f');
      for (const x of [bx0 + 0.015, bx1 - 0.015]) add(scene, boxB(0.03, 2.0, 0.32), sm, [x, FY + 0.002, bz], 0, 1, { group: 'shelf' });
      const bc = ['#d84a3c', '#3f6a9a', '#f2c14e', '#5f8f6a', '#9b7fd0', '#e9a66a', '#5f6b7d'];
      for (let r = 0; r < 5; r++) { add(scene, boxB(bx1 - bx0 - 0.03, 0.03, 0.3), wm, [(bx0 + bx1) / 2, FY + 0.1 + r * 0.45, bz], 0, 1, { group: 'shelfR' + r });
        if (r === 4) continue;
        let x = bx0 + 0.06; for (let b = 0; x < bx1 - 0.12; b++) { const w = 0.04 + ((b * 7 + r) % 3) * 0.015, h = 0.25 + ((b * 5 + r * 3) % 4) * 0.035;
          if ((r === 1 || r === 3) && b > 6 && b < 13) { if (b === 9) { const p = group(scene, [x + 0.06, FY + 0.13 + r * 0.45, bz]); add(p, new THREE.CylinderGeometry(0.07, 0.055, 0.12, 14).translate(0, 0.06, 0), mat('#e9e6e0'), [0, 0, 0], 0, 1, { group: 'spot' + r });
              for (let l = 0; l < 7; l++) add(p, new THREE.SphereGeometry(1, 10, 6), mat(['#5f9f55', '#6aaa5e'][l % 2]), [Math.cos(l) * 0.06, 0.16 + (l % 3) * 0.03, Math.sin(l) * 0.06], [0, l, 0.5], [0.08, 0.025, 0.04], { group: 'sleaf' + r }); }
            x += w; continue; }
          add(scene, boxB(w - 0.004, h, 0.22), mat(bc[(b + r * 2) % 7]), [x + w / 2, FY + 0.115 + r * 0.45, bz + 0.02], 0, 1, { group: 'book' + ((b + r * 2) % 7) }); x += w; } } }
    // Hängelampen über dem Tisch (Emaille, schwarz), Bodenvase, Monstera, Bild (Wüste)
    O.ceilLampM = new THREE.MeshLambertMaterial({ color: '#fff3c2', emissive: '#ffe2a0', emissiveIntensity: 0.15 });
    for (const [x, z] of [[0.35, 0.35], [1.15, 0.35]]) { add(scene, new THREE.CylinderGeometry(0.004, 0.004, 1.1, 6), dark, [x, FY + Rm.h - 0.55, z], 0, 1, { group: 'pl' });
      add(scene, new THREE.ConeGeometry(0.17, 0.16, 20, 1, true).translate(0, -0.08, 0), new THREE.MeshLambertMaterial({ color: '#2a2e34', side: THREE.DoubleSide }), [x, FY + Rm.h - 1.02, z], 0, 1, { group: 'plS' + x });
      add(scene, new THREE.SphereGeometry(0.05, 12, 8), O.ceilLampM, [x, FY + Rm.h - 1.16, z], 0, 1, { group: 'plB', cast: false }); }
    const plant = (x, z, s, k) => { add(scene, new THREE.CylinderGeometry(0.17 * s, 0.13 * s, 0.34 * s, 16).translate(0, 0.17 * s, 0), mat(['#e9e9ef', '#c9805a', '#3a3f48'][k % 3]), [x, FY + 0.002, z], 0, 1, { group: 'pot' + k });
      for (let l = 0; l < 7; l++) { const a = l * 0.9; add(scene, new THREE.SphereGeometry(1, 12, 8), mat(['#4f8f4a', '#5f9f55'][l % 2]), [x + Math.cos(a) * 0.15 * s, FY + 0.5 * s + (l % 3) * 0.12 * s, z + Math.sin(a) * 0.15 * s], [0.3, a, 0.5], [0.2 * s, 0.03 * s, 0.13 * s], { group: 'leaf' + k }); } };
    plant(Rm.x1 - 0.35, -2.25, 1.3, 0); plant(Rm.x1 - 0.35, 2.25, 1.2, 1); plant(-2.6, 2.25, 1.1, 2);
    const pic = canvasTex(200, 140, (g, w, h) => { g.fillStyle = '#f6c98a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffeab0'; g.beginPath(); g.arc(w * 0.75, h * 0.3, 18, 0, 7); g.fill();
      g.fillStyle = '#d0703a'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.2, h * 0.55); g.lineTo(w * 0.45, h * 0.62); g.lineTo(w * 0.5, h * 0.5); g.lineTo(w * 0.7, h * 0.55); g.lineTo(w, h * 0.7); g.lineTo(w, h); g.fill(); g.fillStyle = '#b85a2a'; g.fillRect(0, h * 0.86, w, h * 0.14); });
    add(scene, box(0.02, 0.6, 0.86), new THREE.MeshLambertMaterial({ map: pic }), [Rm.x0 + 0.02, FY + 1.75, 1.0], [0, PI / 2, 0], 1, { group: 'pic', cast: false });
    add(scene, box(0.012, 0.66, 0.92), mat('#2a2e34'), [Rm.x0 + 0.012, FY + 1.75, 1.0], 0, 1, { group: 'picF', cast: false });
    // Sessel (grau) an der Westwand
    { const ax = -1.9, az = 0.9, am = mat('#7a8290'); add(scene, boxB(0.75, 0.42, 0.75), am, [ax, FY + 0.002, az], 0, 1, { group: 'arm' }); add(scene, boxB(0.18, 0.8, 0.75), mat('#6a7280'), [ax - 0.3, FY + 0.002, az], 0, 1, { group: 'arm' });
      for (const s of [-1, 1]) add(scene, boxB(0.75, 0.6, 0.12), mat('#6a7280'), [ax, FY + 0.002, az + s * 0.32], 0, 1, { group: 'arm' }); }
  }

  // ================= Einzug: Transportbox + Salatschale auf dem Couchtisch =================
  { const B = BOX, Bx = group(scene, [B.x, TT, B.z], [0, -0.12, 0]); O.box = Bx;
    const pl = mat('#f2a65a'), pl2 = mat('#e08f42'), gr = mat('#e6e9ee');
    add(Bx, boxB(B.d - 0.006, 0.012, B.w - 0.006), pl2, [0, 0.002, 0], 0, 1, { group: 'box' });
    add(Bx, boxB(B.d, B.h, 0.012), pl, [0, 0.002, -B.w / 2 + 0.006], 0, 1, { group: 'box' }); add(Bx, boxB(B.d, B.h, 0.012), pl, [0, 0.002, B.w / 2 - 0.006], 0, 1, { group: 'box' });
    add(Bx, boxB(0.012, B.h, B.w - 0.024), pl, [-B.d / 2 + 0.006, 0.002, 0], 0, 1, { group: 'box' });
    add(Bx, boxB(B.d + 0.014, 0.02, B.w + 0.014), pl2, [0, B.h + 0.002, 0], 0, 1, { group: 'boxT' });
    add(Bx, new THREE.TorusGeometry(0.05, 0.008, 6, 14, PI), dark, [0, B.h + 0.022, 0], [0, PI / 2, 0], 1, { group: 'boxH' });
    for (let k = 0; k < 5; k++) for (const s of [-1, 1]) add(Bx, box(0.03, 0.06, 0.004), dark, [-0.16 + k * 0.08, B.h * 0.6, s * (B.w / 2 + 0.001)], [0, 0, 0], 1, { group: 'boxV', cast: false });
    O.boxDoor = group(Bx, [B.d / 2 + 0.002, 0.016, -B.w / 2 + 0.01]); const dg = group(O.boxDoor, [0, 0, 0]);
    for (let k = 0; k < 7; k++) add(dg, boxB(0.006, B.h - 0.02, 0.006), gr, [0, 0, 0.02 + k * (B.w - 0.05) / 6], 0, 1, { group: 'boxD' });
    for (const y of [0, B.h - 0.026]) add(dg, boxB(0.008, 0.008, B.w - 0.02), gr, [0, y, B.w / 2 - 0.01], 0, 1, { group: 'boxD' });
    O.boxDoorG = dg; }
  { // Salatschale: Glasschale mit Eisbergsalat; ein Blatt liegt davor (Wassertropfen)
    O.salad = group(scene, [SAL.x, TT, SAL.z]);
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.06 + 0.1 * Math.sin(u * PI / 2), u * 0.08)); }
    add(O.salad, new THREE.LatheGeometry(pts, 32), new THREE.MeshLambertMaterial({ color: '#d8eef2', side: THREE.DoubleSide }), [0, 0.002, 0], 0, 1, { group: 'salB' });
    const lm = [mat('#cfe8a8'), mat('#b9dc8e'), mat('#e2f2c4')];
    add(O.salad, new THREE.SphereGeometry(1, 20, 14), lm[0], [0, 0.085, 0], 0, [0.1, 0.075, 0.1], { group: 'salH' });
    for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2; add(O.salad, new THREE.SphereGeometry(1, 14, 10, 0, PI * 2, 0, PI / 2), lm[k % 3], [Math.cos(a) * 0.055, 0.075, Math.sin(a) * 0.055], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6], [0.07, 0.03, 0.06], { group: 'salL' + (k % 3) }); }
    { const lt = canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#d8eeb4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f4fbe6'; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2, H); g.lineTo(W / 2, 0); g.stroke(); g.lineWidth = 2.5;
        for (let i = 1; i < 6; i++) { const y = H - i * H / 6; g.beginPath(); g.moveTo(W / 2, y + 10); g.quadraticCurveTo(W * 0.3, y, 4, y - 12); g.moveTo(W / 2, y + 10); g.quadraticCurveTo(W * 0.7, y, W - 4, y - 12); g.stroke(); } });
      const lg = new THREE.SphereGeometry(1, 28, 14, 0, PI * 2, 0, PI / 2); const pp = lg.attributes.position; for (let i = 0; i < pp.count; i++) { const a = Math.atan2(pp.getZ(i), pp.getX(i)), r = Math.hypot(pp.getX(i), pp.getZ(i)); pp.setY(i, pp.getY(i) + r * r * 0.35 * (1 + Math.sin(a * 9))); } lg.computeVertexNormals();
      O.leaf = add(scene, lg, new THREE.MeshLambertMaterial({ color: '#ffffff', map: lt, side: THREE.DoubleSide }), [SAL.x - 0.22, TT + 0.006, SAL.z + 0.08], [0, 0.4, 0], [0.07, 0.03, 0.055], { group: 'salLeaf' }); }
    O.drops = []; for (let k = 0; k < 6; k++) O.drops.push(add(scene, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshLambertMaterial({ color: '#8fd0f0', emissive: '#4fa0d0', emissiveIntensity: 0.25 }), [0, 0, 0], 0, 0.008, { group: 'drop' + k, cast: false }));
    O.puddle = add(scene, new THREE.CircleGeometry(1, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#a8d8ee', transparent: true, opacity: 0.6, depthWrite: false }), [SAL.x - 0.22, TT + 0.002, SAL.z + 0.08], 0, [0.05, 1, 0.035], { group: 'puddle', cast: false, noPass: true }); }
  { // Kräuterbox: Boden, 4 Bretter-Wände, Erde steigt, Löwenzahn / Klee / Wegerich wachsen
    O.kb = group(scene, [KB.x, TT, KB.z]); const { w, d, h } = KB;
    const plank = canvasTex(128, 64, (g, W, H) => { for (let i = 0; i < 3; i++) { g.fillStyle = ['#d9a96e', '#cf9e62', '#e0b47a'][i]; g.fillRect(0, i * H / 3, W, H / 3); g.fillStyle = 'rgba(90,50,20,0.45)'; g.fillRect(0, i * H / 3, W, 2); } });
    const km = mat('#ffffff', { map: plank }), km2 = mat('#b98a56');
    O.kbFloor = add(O.kb, boxB(w, 0.012, d), km2, [0, 0.002, 0], 0, 1, { group: 'kbF' });
    O.kbWalls = [[0, d / 2 - 0.007, w, 0.014], [0, -d / 2 + 0.007, w, 0.014], [-w / 2 + 0.007, 0, 0.014, d - 0.028], [w / 2 - 0.007, 0, 0.014, d - 0.028]].map(([x, z, ww, dd], k) => add(O.kb, boxB(ww, h, dd), km, [x, 0.014, z], 0, 1, { group: 'kbW' + k }));
    O.kbSoil = add(O.kb, boxB(w - 0.03, h - 0.03, d - 0.03), mat('#5a3e2a'), [0, 0.014, 0], 0, 1, { group: 'kbSoil', cast: false });
    O.kbSoilTop = add(O.kb, new THREE.PlaneGeometry(w - 0.032, d - 0.032).rotateX(-PI / 2), mat('#ffffff', { map: canvasTex(128, 64, (g, W, H) => { g.fillStyle = '#5a3e2a'; g.fillRect(0, 0, W, H); const r = rng(3); for (let i = 0; i < 300; i++) { g.fillStyle = ['#4a321f', '#6a4a32', '#3e2a1a'][i % 3]; g.fillRect(r() * W, r() * H, 2, 2); } }) }), [0, h - 0.015, 0], 0, 1, { group: 'kbSoil', cast: false });
    const ky = h - 0.015;
    // Löwenzahn links: Rosette aus gezackten Blättern + 2 gelbe Blüten
    const dandL = canvasTex(64, 128, (g, W, H) => { g.fillStyle = '#5faa48'; g.beginPath(); g.moveTo(W / 2, H); for (let i = 0; i <= 6; i++) { const y = H - i * H / 6; g.lineTo(W / 2 + (i % 2 ? 30 : 14) * (1 - i / 7), y); } for (let i = 6; i >= 0; i--) { const y = H - i * H / 6; g.lineTo(W / 2 - (i % 2 ? 30 : 14) * (1 - i / 7), y); } g.fill(); g.strokeStyle = '#8fd070'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, H); g.lineTo(W / 2, 6); g.stroke(); });
    const dlM = new THREE.MeshLambertMaterial({ map: dandL, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
    O.dand = group(O.kb, [-0.17, ky, 0]); for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; const lg = group(O.dand, [0, 0.002, 0], [0, a, 0]); add(lg, new THREE.PlaneGeometry(0.035, 0.09).translate(0, 0.045, 0), dlM, [0, 0, 0], [-1.0, 0, 0], 1, { group: 'dandL', cast: false }); }
    O.dandFl = [[-0.02, 0.012], [0.025, -0.02]].map(([x, z], k) => { const f = group(O.dand, [x, 0, z]); add(f, new THREE.CylinderGeometry(0.002, 0.002, 0.09, 5).translate(0, 0.045, 0), mat('#7aba5a'), [0, 0, 0], 0, 1, { group: 'dandS' + k, cast: false });
      add(f, new THREE.SphereGeometry(1, 14, 8), mat('#ffd23a'), [0, 0.092, 0], 0, [0.017, 0.009, 0.017], { group: 'dandF' + k }); return f; });
    // Klee Mitte: kleine Kleeblätter (3 Kreise)
    O.clover = group(O.kb, [0.0, ky, 0]); { const cm = mat('#4f9a46'), r = rng(12); for (let k = 0; k < 14; k++) { const x = (r() - 0.5) * 0.12, z = (r() - 0.5) * 0.16, hh = 0.02 + r() * 0.03; const st = group(O.clover, [x, 0, z], [0, r() * PI, 0]);
      add(st, new THREE.CylinderGeometry(0.0012, 0.0012, hh, 4).translate(0, hh / 2, 0), mat('#6aaa50'), [0, 0, 0], 0, 1, { group: 'clS', cast: false });
      for (let l = 0; l < 3; l++) { const a = l / 3 * PI * 2; add(st, new THREE.CylinderGeometry(0.009, 0.009, 0.002, 12), cm, [Math.cos(a) * 0.008, hh, Math.sin(a) * 0.008], [0.15 * Math.sin(a), 0, 0.15 * Math.cos(a)], 1, { group: 'clL', cast: false }); } }
      add(O.clover, new THREE.SphereGeometry(1, 10, 8), mat('#f2f0f6'), [0.03, 0.06, 0.03], 0, [0.012, 0.012, 0.012], { group: 'clF' }); add(O.clover, new THREE.CylinderGeometry(0.0013, 0.0013, 0.06, 4).translate(0, 0.03, 0), mat('#6aaa50'), [0.03, 0, 0.03], 0, 1, { group: 'clS', cast: false }); }
    // Spitzwegerich rechts: lange, schmale Blätter + Ähren
    O.plant = group(O.kb, [0.17, ky, 0]); { const pm = mat('#4a8a3e'); for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; const lg = group(O.plant, [0, 0.002, 0], [0, a, 0]);
      add(lg, new THREE.SphereGeometry(1, 10, 6), pm, [0, 0.04, 0.035], [-0.75, 0, 0], [0.008, 0.002, 0.05], { group: 'plL', cast: false }); }
      for (const [x, z] of [[0.01, 0.0], [-0.02, 0.02]]) { add(O.plant, new THREE.CylinderGeometry(0.0015, 0.0015, 0.1, 5).translate(0, 0.05, 0), mat('#6a9a50'), [x, 0, z], 0, 1, { group: 'plS', cast: false }); add(O.plant, new THREE.CylinderGeometry(0.006, 0.005, 0.025, 8), mat('#6a5a3a'), [x, 0.11, z], 0, 1, { group: 'plA' }); } }
    O.kbPlants = [O.dand, O.clover, O.plant]; }
  { // Maßband auf dem Tisch (zieht sich neben der Agame aus)
    O.tape = group(scene, [0, TT + 0.004, 0]); const tt = canvasTex(256, 16, (g, W, H) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, W, H); g.fillStyle = '#1a1a21'; for (let x = 0; x < W; x += 5) g.fillRect(x, 0, 1, x % 25 ? 5 : 9); });
    O.tapeStrip = add(O.tape, boxB(1, 0.002, 0.022).translate(0.5, 0, 0), mat('#ffffff', { map: tt }), [0, 0, 0], 0, 1, { group: 'tape', cast: false });
    O.tapeCase = add(O.tape, boxB(0.06, 0.04, 0.06), mat('#e0473c'), [-0.03, 0, 0], 0, 1, { group: 'tapeC' }); }
  { // Klebeband-Markierung auf dem Boden (Grundfläche 150 × 80)
    O.mark = []; const mm = mat('#ffd23a');
    for (const [x, z, w, d, k] of [[(T.x0 + T.x1) / 2, T.z1 + 0.02, T.x1 - T.x0, 0.03, 0], [T.x1 + 0.02, (T.z0 + T.z1) / 2, 0.03, T.z1 - T.z0, 1]]) O.mark.push(add(scene, boxB(w, 0.003, d), mm, [x, FY + 0.004, z], 0, 1, { group: 'mark' + k, cast: false }));
  }

  // ================= Terrarium =================
  { const w = T.x1 - T.x0, d = T.z1 - T.z0, gx = (T.x0 + T.x1) / 2, gz = (T.z0 + T.z1) / 2; O.GX = gx; O.GZ = gz;
    const cabT = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#3e4650'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,0.04)'; for (let i = 0; i < 12; i++) g.fillRect(0, i * 22, W, 2); });
    const cabM = mat('#ffffff', { map: cabT }), cabM2 = mat('#4a5360'), alu = mat('#c9ccd2');
    // Unterschrank (anthrazit): Korpus wächst, 3 Türen, Platte
    O.cab = group(scene, [gx, FY, gz]);
    O.cabBody = add(O.cab, boxB(w, T.cab, d), cabM, [0, 0.002, 0], 0, 1, { group: 'cab' });
    O.cabDoors = [-1, 0, 1].map(s => { const dg = group(O.cab, [s * w / 3, 0.06, d / 2 + 0.002]); add(dg, boxB(w / 3 - 0.02, T.cab - 0.1, 0.018), cabM2, [0, 0, 0.009], 0, 1, { group: 'cabD' + s });
      add(dg, boxB(0.12, 0.018, 0.02), alu, [0, T.cab - 0.2, 0.028], 0, 1, { group: 'cabG' + s }); return dg; });
    O.cabTop = add(O.cab, boxB(w + 0.03, 0.022, d + 0.03), mat('#c9a06e'), [0, T.cab + 0.002, 0], 0, 1, { group: 'cabTop' });
    // Holz-Terrarium (Birke multiplex): Bodenplatte, Rückwand, Seiten (Lüftungsgitter), Deckel (senkt sich), vordere Blende
    const ply = plyTex(), plyM = mat('#ffffff', { map: ply }), edgeM = mat('#d4b884');
    const y0 = FY + T.cab + 0.024;
    O.tFloor = add(scene, boxB(w, 0.012, d), plyM, [gx, y0, gz], 0, 1, { group: 'tFloor' });
    O.tBack = add(scene, boxB(w, T.h, T.wt), plyM, [gx, y0, T.z0 + T.wt / 2], 0, 1, { group: 'tBack' });
    O.tSides = [-1, 1].map(s => { const g = group(scene, [s < 0 ? T.x0 + T.wt / 2 : T.x1 - T.wt / 2, y0, gz]);
      add(g, boxB(T.wt, T.h, d - T.wt), plyM, [0, 0, -T.wt / 2 + 0.0], 0, 1, { group: 'tSide' + s });
      for (let k = 0; k < 6; k++) add(g, boxB(0.004, 0.012, 0.12), dark, [s * (T.wt / 2 + 0.001), T.h * 0.78, -0.08 + k * 0.0 + 0], [k * 0.0, 0, 0], 1, { group: 'vent', cast: false });
      for (let k = 0; k < 5; k++) add(g, boxB(0.004, 0.008, 0.16), mat('#2a2e34'), [s * (T.wt / 2 + 0.0015), T.h * 0.72 + k * 0.016, 0.05], 0, 1, { group: 'ventS' + s, cast: false });
      return g; });
    O.tLid = group(scene, [gx, y0 + T.h - T.wt, gz]); add(O.tLid, boxB(w, T.wt, d - 0.002), plyM, [0, 0, 0], 0, 1, { group: 'tLid' });
    O.tBlende = add(scene, boxB(w - 2 * T.wt, BLENDE, T.wt), plyM, [gx, y0 + 0.012, T.z1 - T.wt / 2], 0, 1, { group: 'tBlende' });
    O.tTopStrip = add(O.tLid, boxB(w - 2 * T.wt, 0.07, T.wt), plyM, [0, -0.07, d / 2 - T.wt / 2 - 0.001], 0, 1, { group: 'tTop' });
    // Glasschiebetüren: Schienen + 2 Scheiben (nur Kanten + Glanz)
    const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
    O.rails = add(scene, boxB(w - 2 * T.wt, 0.012, 0.03), alu, [gx, y0 + 0.012 + BLENDE, T.z1 - 0.015], 0, 1, { group: 'rail' });
    const gh = T.h - BLENDE - 0.07 - 0.024, pw = (w - 2 * T.wt) / 2 + 0.03;
    O.glass = [-1, 1].map((s, k) => { const g = group(scene, [gx + s * (pw / 2 - 0.015), y0 + 0.024 + BLENDE, T.z1 - 0.01 - k * 0.012]);
      for (const sx of [-1, 1]) add(g, boxB(0.012, gh, 0.008), alu, [sx * (pw / 2 - 0.006), 0, 0], 0, 1, { group: 'glE' + k, cast: false });
      add(g, boxB(0.03, 0.06, 0.006), dark, [-s * (pw / 2 - 0.05), gh * 0.45, 0.006], 0, 1, { group: 'glH' + k, cast: false });
      const sh = []; for (const [o, ww] of [[0.2, 0.05], [0.28, 0.018], [0.72, 0.035]]) sh.push(add(g, new THREE.PlaneGeometry(ww, gh * 0.55).translate(0, gh * 0.5, 0), shine, [(o - 0.5) * pw, 0, 0.004], [0, 0, 0.35], 1, { group: 'glS', cast: false, noPass: true }));
      g.userData = { s, sh, x0: g.position.x }; return g; });
    // Lampen unter dem Deckel: Wärmespot (Keramikfassung + Reflektor) über dem Stein, UV-Röhre vorne
    O.lamp = group(scene, [SUN.x, TOPI, SUN.z]);
    add(O.lamp, new THREE.CylinderGeometry(0.03, 0.03, 0.04, 16).translate(0, -0.02, 0), mat('#f2efe8'), [0, 0, 0], 0, 1, { group: 'lampF' });
    add(O.lamp, new THREE.CylinderGeometry(0.04, 0.065, 0.07, 20, 1, true).translate(0, -0.075, 0), new THREE.MeshLambertMaterial({ color: '#c9ccd2', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'lampR' });
    O.bulbM = new THREE.MeshLambertMaterial({ color: '#ffe6b0', emissive: '#ffb84a', emissiveIntensity: 0 });
    add(O.lamp, new THREE.SphereGeometry(0.04, 16, 12), O.bulbM, [0, -0.085, 0], 0, [1, 0.7, 1], { group: 'bulb', cast: false });
    O.uv = group(scene, [gx + 0.05, TOPI - 0.025, T.z1 - 0.12]);
    O.uvM = new THREE.MeshLambertMaterial({ color: '#f2f6ff', emissive: '#cfe0ff', emissiveIntensity: 0 });
    add(O.uv, new THREE.CylinderGeometry(0.013, 0.013, 0.9, 12).rotateZ(PI / 2), O.uvM, [0, 0, 0], 0, 1, { group: 'uvT', cast: false });
    for (const s of [-1, 1]) add(O.uv, boxB(0.04, 0.025, 0.035), mat('#e9e6e0'), [s * 0.47, 0, 0], 0, 1, { group: 'uvH' });
    add(O.uv, boxB(0.9, 0.008, 0.05), alu, [0, 0.014, -0.012], 0, 1, { group: 'uvR', cast: false });
    // Lichtkegel (additiv, nur Farbe) + echtes Spotlicht
    O.cone = add(scene, new THREE.ConeGeometry(0.2, TOPI - 0.1 - TB, 28, 1, true).translate(0, -(TOPI - 0.1 - TB) / 2, 0), new THREE.MeshBasicMaterial({ color: '#ffb84a', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), [SUN.x, TOPI - 0.1, SUN.z], 0, 1, { group: 'cone', cast: false, noPass: true });
    O.spot = new THREE.SpotLight('#ffb060', 0, 1.2, 0.55, 0.7, 1.2); O.spot.position.set(SUN.x, TOPI - 0.1, SUN.z); O.spot.target.position.set(SUN.x, TB, SUN.z); scene.add(O.spot, O.spot.target);
    O.glowM = new THREE.MeshBasicMaterial({ color: '#ffcf80', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    O.glow = add(scene, new THREE.CircleGeometry(0.22, 32).rotateX(-PI / 2), O.glowM, [SUN.x, TB + 0.004, SUN.z], 0, 1, { group: 'glow', cast: false, noPass: true });
    // Sand-Lehm-Füllung: Block (steigt), Front-Querschnitt mit Schichten, Oberfläche mit Mulden
    const iw = TI.x1 - TI.x0, idp = TI.z1 - TI.z0;
    O.fill = group(scene, [gx, TB, (TI.z0 + TI.z1) / 2]);
    const sT = sandTex(4); sT.wrapS = sT.wrapT = THREE.RepeatWrapping; sT.repeat.set(3, 1.6); const lT = layerTex(); lT.wrapS = THREE.RepeatWrapping; lT.repeat.set(4, 1);
    const topM = mat('#ffffff', { map: sT }), sideM = mat('#ffffff', { map: lT });
    add(O.fill, boxB(iw - 0.002, 0.1, idp - 0.002), [sideM, sideM, topM, sideM, sideM, sideM], [0, 0, 0], 0, 1, { group: 'fill', cast: false });
    // Steine/Krümel auf der Oberfläche (ploppen nach dem Befüllen)
    O.pebbles = []; { const r = rng(17), pm = [mat('#c9a47a'), mat('#b89070'), mat('#d8b88e')]; for (let k = 0; k < 14; k++) { const x = TI.x0 + 0.06 + r() * (iw - 0.12), z = TI.z0 + 0.05 + r() * (idp - 0.12);
      if (Math.hypot(x - SUN.x, z - SUN.z) < 0.16 || Math.hypot(x - CAVE.x, z - CAVE.z) < 0.22 || Math.hypot(x - BOWL.x, z - BOWL.z) < 0.12 || Math.hypot(x - HERB.x, z - HERB.z) < 0.12 || (x > -1.05 && x < -0.45 && z < -2.25) || (x > -1.05 && x < -0.7 && z > -2.0)) continue;
      O.pebbles.push(add(scene, new THREE.DodecahedronGeometry(1, 0), pm[k % 3], [x, SURF + 0.004, z], [r() * 3, r() * 3, r() * 3], [0.012 + r() * 0.01, 0.007, 0.012 + r() * 0.01], { group: 'peb' + (k % 3), cast: false })); } }
    // Sonnenstein: flache Schieferplatte
    O.stone = group(scene, [SUN.x, TB, SUN.z]);
    { const sg = new THREE.CylinderGeometry(0.15, 0.165, 0.03, 18); const p = sg.attributes.position; const r = rng(4); for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.82); } sg.computeVertexNormals();
      O.stoneMesh = add(O.stone, sg.translate(0, 0.015, 0), mat('#ffffff', { map: rockTex(9, '#9a948e') }), [0, 0.001, 0], [0, 0.4, 0], 1, { group: 'stone' }); }
    // Wüstenhöhle: Steine stapeln sich (Pfeiler links/rechts, Deckplatte, Rückseite)
    O.caveStones = [];
    { const cm = [mat('#ffffff', { map: rockTex(3, '#b8906a') }), mat('#ffffff', { map: rockTex(5, '#a88060') }), mat('#ffffff', { map: rockTex(8, '#c49c74') })];
      const st = (x, y, z, sx, sy, sz, ry, k) => { const g = new THREE.DodecahedronGeometry(1, 1); const p = g.attributes.position; const r = rng(k + 3); for (let i = 0; i < p.count; i++) { const f = 0.85 + 0.15 * ((Math.sin(p.getX(i) * 7 + k) + 1) / 2); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } g.computeVertexNormals();
        const m = add(scene, g, cm[k % 3], [CAVE.x + x, 0, CAVE.z + z], [0, ry, 0.1 * (k % 2)], [sx, sy, sz], { group: 'cave' + k }); m.userData.y = y; O.caveStones.push(m); };
      st(-0.13, 0.04, 0.0, 0.07, 0.045, 0.1, 0.3, 0); st(0.13, 0.04, 0.0, 0.07, 0.045, 0.1, -0.2, 1); st(0.0, 0.035, -0.09, 0.14, 0.04, 0.06, 0.1, 2);
      st(-0.12, 0.11, 0.01, 0.065, 0.04, 0.09, -0.4, 3); st(0.12, 0.11, -0.01, 0.065, 0.04, 0.09, 0.5, 4); st(0.0, 0.1, -0.09, 0.13, 0.04, 0.055, 0.0, 5);
      st(0.0, 0.18, -0.02, 0.2, 0.035, 0.14, 0.15, 6); st(-0.05, 0.225, -0.04, 0.09, 0.03, 0.08, 0.7, 7);
      O.caveDark = add(scene, new THREE.CircleGeometry(0.07, 20), mat('#3a2418'), [CAVE.x, 0, CAVE.z - 0.05], 0, [1, 1.1, 1], { group: 'caveD', cast: false }); }
    // Felswand an der Rückwand (3 Paneele, steigen hoch) + Stufen + dicker Ast
    O.rock = []; { const rm = mat('#ffffff', { map: rockTex(14, '#c4a07a') });
      for (let k = 0; k < 3; k++) { const x0 = TI.x0 + 0.005 + k * (iw - 0.01) / 3, x1 = x0 + (iw - 0.01) / 3, hgt = TOPI - SURF - 0.02 - (k === 1 ? 0.04 : k === 2 ? 0.0 : 0.08);
        const g = new THREE.BoxGeometry(x1 - x0, hgt, 0.045, 6, 6, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) + 0.012 * Math.sin(p.getX(i) * 31 + k) * Math.cos(p.getY(i) * 23)); g.computeVertexNormals(); g.translate(0, hgt / 2, 0);
        O.rock.push(add(scene, g, rm, [(x0 + x1) / 2, SURF, TI.z0 + 0.024], 0, 1, { group: 'rockW' + k })); } }
    O.ledges = LEDGES.map(([x, y, dep], k) => { const g = new THREE.DodecahedronGeometry(1, 1); const pp = g.attributes.position; for (let i = 0; i < pp.count; i++) { const f = 0.88 + 0.12 * Math.sin(pp.getX(i) * 5 + pp.getZ(i) * 3 + k); pp.setXYZ(i, pp.getX(i) * f, Math.min(0.55, pp.getY(i)) * f, pp.getZ(i) * f); } g.computeVertexNormals(); g.scale(0.12, 0.06, dep); g.translate(0, -0.033, dep * 0.55);
      return add(scene, g, mat('#ffffff', { map: rockTex(20 + k, '#b8946e') }), [x, SURF + y, TI.z0 + 0.04], 0, 1, { group: 'ledge' + k }); });
    { const A = new THREE.Vector3(BRANCH.a[0], SURF + BRANCH.a[1], BRANCH.a[2]), B = new THREE.Vector3(BRANCH.b[0], SURF + BRANCH.b[1], BRANCH.b[2]); const L = A.distanceTo(B);
      const barkT = canvasTex(64, 256, (g, W, H) => { g.fillStyle = '#7a5a3c'; g.fillRect(0, 0, W, H); const r = rng(6); g.strokeStyle = '#5a3e26'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const x = r() * W; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8, H * 0.3, x - 8, H * 0.6, x + 4, H); g.stroke(); } });
      const bg = new THREE.CylinderGeometry(0.026, 0.034, L, 12); bg.translate(0, L / 2, 0);
      O.branch = group(scene, [A.x, A.y, A.z]); O.branchLen = L; const dir = B.clone().sub(A).normalize(); O.branch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      O.branchMesh = add(O.branch, bg, mat('#ffffff', { map: barkT }), [0, 0, 0], 0, 1, { group: 'branch' });
      add(O.branchMesh, new THREE.SphereGeometry(0.03, 12, 8), mat('#6a4a30'), [0, 0, 0], 0, 1, { group: 'branch' }); add(O.branchMesh, new THREE.SphereGeometry(0.026, 12, 8), mat('#6a4a30'), [0, L, 0], 0, 1, { group: 'branch' }); O.branchA = A; O.branchB = B; }
    // Futterstelle: glatte Schale (weiß glasiert, steile Wände) mit Heimchen, Kräuter-Teller (Terracotta)
    O.bowl = group(scene, [BOWL.x, SURF, BOWL.z]);
    { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(new THREE.Vector2(BOWL.r * (0.86 + 0.14 * u), u * 0.05)); }
      add(O.bowl, new THREE.LatheGeometry(pts, 28), new THREE.MeshLambertMaterial({ color: '#f4f6f8', side: THREE.DoubleSide }), [0, 0.001, 0], 0, 1, { group: 'bowlM' });
      add(O.bowl, new THREE.CircleGeometry(BOWL.r * 0.86, 28).rotateX(-PI / 2), mat('#e4e8ec'), [0, 0.004, 0], 0, 1, { group: 'bowlM' });
      add(O.bowl, new THREE.TorusGeometry(BOWL.r, 0.004, 6, 28).rotateX(PI / 2), mat('#5a9ad0'), [0, 0.05, 0], 0, 1, { group: 'bowlRim', cast: false }); }
    O.herb = group(scene, [HERB.x, SURF, HERB.z]);
    { const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push(new THREE.Vector2(HERB.r * (0.8 + 0.2 * u), u * 0.018)); }
      add(O.herb, new THREE.LatheGeometry(pts, 28), new THREE.MeshLambertMaterial({ color: '#c97a4e', side: THREE.DoubleSide }), [0, 0.001, 0], 0, 1, { group: 'herbM' });
      add(O.herb, new THREE.CircleGeometry(HERB.r * 0.8, 28).rotateX(-PI / 2), mat('#b86a40'), [0, 0.003, 0], 0, 1, { group: 'herbM' });
      O.herbBits = []; const r = rng(5), lm = [mat('#5faa48'), mat('#4f9a46'), mat('#6aba50')];
      for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2 + r() * 0.3, rr = 0.012 + r() * 0.04; O.herbBits.push(add(O.herb, new THREE.SphereGeometry(1, 10, 6), lm[k % 3], [Math.cos(a) * rr, 0.008 + (k % 3) * 0.002, Math.sin(a) * rr], [0, a, 0.2], [0.03, 0.004, 0.011], { group: 'herbL' + (k % 3), cast: false })); }
      O.herbBits.push(add(O.herb, new THREE.SphereGeometry(1, 12, 8), mat('#ffd23a'), [0.02, 0.014, -0.015], 0, [0.014, 0.007, 0.014], { group: 'herbF' }));
      O.herbBits.push(add(O.herb, new THREE.SphereGeometry(1, 10, 8), mat('#f2f0f6'), [-0.03, 0.013, 0.02], 0, [0.01, 0.008, 0.01], { group: 'herbF2' })); }
  }

  // ================= Licht =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#e8e4dc', 0.14 * PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 12; O.sun.shadow.blurSamples = 12; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  O.winLightM = new THREE.MeshBasicMaterial({ color: '#eaf4ff', transparent: true, opacity: 0.12, depthWrite: false });
  for (const [z0, z1] of WINS) add(scene, new THREE.PlaneGeometry(1.2, (z1 - z0) * 0.92).rotateX(-PI / 2), O.winLightM, [ROOM.x1 - 0.8, FY + 0.005, (z0 + z1) / 2], [0, 0, 0], 1, { group: 'sunP', cast: false, noPass: true });
  mergeStatics(statics);
  O.drag = makeDragonHQ(); scene.add(O.drag);
  O.crickets = []; for (let k = 0; k < 7; k++) { const c = makeCricket(k); scene.add(c); O.crickets.push(c); }
  return O;
}

// ---------------- Bartagame (Haupttier, +z = vorne; Kopf-Rumpf ~0,2 m + Schwanz ~0,26 m) ----------------
export function makeDragonHQ() {
  const G = { group: 'drag' };
  const skinT = scaleTex('#e2ad68', '#c48a48', '#f0c88a', 7); skinT.wrapS = skinT.wrapT = THREE.RepeatWrapping; skinT.repeat.set(2.2, 1.6); const skin = new THREE.MeshLambertMaterial({ color: '#ffffff', map: skinT });
  const skinT2 = scaleTex('#d49a58', '#b47a3c', '#e8b878', 9); skinT2.wrapS = skinT2.wrapT = THREE.RepeatWrapping; skinT2.repeat.set(1, 3); const skin2 = new THREE.MeshLambertMaterial({ color: '#ffffff', map: skinT2 });
  const belly = mat('#f4dcae'), spike = mat('#c98a45'), spikeL = mat('#e8b878'), beardM = mat('#a87040'), eyeM = mat('#1e1916'), irisM = mat('#c87a2a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), claw = mat('#4a3a2a'), tongueM = mat('#f08a8a'), mouthM = mat('#3a2a20');
  const root = new THREE.Group();
  const body = group(root, [0, 0.036, 0]);
  add(body, new THREE.SphereGeometry(1, 30, 20), skin, [0, 0, -0.03], [0, 0, 0], [0.058, 0.031, 0.088], G);
  add(body, new THREE.SphereGeometry(1, 20, 14), belly, [0, -0.013, -0.03], [0, 0, 0], [0.05, 0.02, 0.078], G);
  // Rückenmuster: dunklere Sättel + helle Mittelreihe
  for (let k = 0; k < 5; k++) for (const sx of [-1, 1]) add(body, new THREE.SphereGeometry(1, 10, 8), mat('#c08040'), [sx * 0.021, 0.027, 0.03 - k * 0.028], [0, sx * 0.3, 0], [0.013, 0.0045, 0.009], { group: 'dragP', cast: false, noPass: true });
  for (let k = 0; k < 7; k++) add(body, new THREE.ConeGeometry(0.0035, 0.008, 5), spikeL, [0, 0.03 - k * 0.0005, 0.04 - k * 0.022], [0, 0, 0], 1, { ...G, cast: false });
  for (const sx of [-1, 1]) for (let k = 0; k < 9; k++) { const z = 0.045 - k * 0.019; const sg = new THREE.ConeGeometry(0.005, 0.016, 6); sg.rotateZ(-sx * PI / 2);
    add(body, sg, spike, [sx * (0.057 - Math.abs(k - 4) * 0.002), 0.006, z], [0, 0, 0], 1, G); }
  // Kopf
  const neck = group(body, [0, 0.008, 0.052]); const head = group(neck, [0, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 24, 16), skin, [0, 0.006, 0.026], [0, 0, 0], [0.037, 0.019, 0.04], G);
  add(head, new THREE.SphereGeometry(1, 20, 14), skin, [0, 0.002, 0.058], [0, 0, 0], [0.023, 0.014, 0.027], G);
  add(head, new THREE.SphereGeometry(1, 16, 10), belly, [0, -0.006, 0.05], [0, 0, 0], [0.021, 0.007, 0.024], { ...G, cast: false });
  const jaw = group(head, [0, -0.004, 0.03]);
  add(jaw, new THREE.SphereGeometry(1, 18, 12), belly, [0, -0.004, 0.022], [0, 0, 0], [0.024, 0.008, 0.03], G);
  add(head, new THREE.TorusGeometry(0.021, 0.0011, 6, 22, PI * 0.62).rotateZ(PI + PI * 0.19).rotateX(PI / 2), mouthM, [0, -0.003, 0.058], [0, 0, 0], [1, 1.3, 1], { group: 'dragM', cast: false, noPass: true });
  const tongue = group(head, [0, -0.004, 0.08]); add(tongue, new THREE.CylinderGeometry(0.005, 0.006, 0.03, 10).rotateX(PI / 2).translate(0, 0, 0.015), tongueM, [0, 0, 0], 0, 1, { group: 'dragTg', cast: false }); add(tongue, new THREE.SphereGeometry(0.0072, 10, 8), tongueM, [0, 0, 0.031], 0, 1, { group: 'dragTg', cast: false }); tongue.scale.set(1, 1, 0.001); tongue.visible = false;
  for (const sx of [-1, 1]) add(head, new THREE.SphereGeometry(0.0017, 6, 5), mouthM, [sx * 0.006, 0.008, 0.083], 0, 1, { group: 'dragN', cast: false, noPass: true });
  // Stacheln am Hinterkopf + seitlich, Ohröffnung
  for (const sx of [-1, 1]) { for (let k = 0; k < 4; k++) { const sg = new THREE.ConeGeometry(0.0045, 0.015, 6); sg.rotateZ(-sx * 1.0); add(head, sg, spike, [sx * (0.033 + (k === 3 ? 0.004 : 0)), 0.012 - k * 0.003, 0.0 + k * 0.011], [0, 0, 0], 1, G); }
    add(head, new THREE.SphereGeometry(1, 10, 8), mat('#9a6a3a'), [sx * 0.035, 0.004, 0.006], [0, sx * 0.4, 0], [0.002, 0.006, 0.005], { group: 'dragEar', cast: false, noPass: true }); }
  const beard = group(head, [0, -0.016, 0.026]);
  add(beard, new THREE.SphereGeometry(1, 16, 12), beardM, [0, 0.002, 0.0], [0, 0, 0], [0.03, 0.008, 0.024], G);
  for (let k = 0; k < 13; k++) { const a = (k / 12 - 0.5) * 3.0; const sg = new THREE.ConeGeometry(0.0032, 0.011, 6); sg.translate(0, -0.0055, 0); add(beard, sg, k % 2 ? beardM : spike, [Math.sin(a) * 0.03, -0.002, Math.cos(a) * 0.024], [Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7], 1, G); }
  const eyes = [-1, 1].map(sx => { const e = group(head, [sx * 0.027, 0.014, 0.04]);
    add(e, new THREE.SphereGeometry(0.0088, 14, 10), irisM, [0, 0, 0], [0, 0, 0], 1, G);
    add(e, new THREE.SphereGeometry(0.0058, 12, 10), eyeM, [sx * 0.0035, 0.0005, 0.0045], [0, 0, 0], 1, { ...G, cast: false });
    add(e, new THREE.SphereGeometry(0.0022, 8, 6), white, [sx * 0.004, 0.003, 0.0085], [0, 0, 0], 1, { ...G, cast: false });
    add(e, new THREE.TorusGeometry(0.0094, 0.0017, 6, 18), mat('#c08a50'), [sx * 0.001, 0, 0.0], [0, sx * 1.2, 0], 1, { group: 'dragER', cast: false, noPass: true });
    const lid = add(e, new THREE.SphereGeometry(0.0095, 14, 10, 0, PI * 2, 0, PI / 2), skin, [0, 0, 0], 0, 1, G); lid.visible = false; return { e, lid }; });
  // Beine (gespreizt: Oberarm schräg nach außen-unten, Ellbogen, Unterarm senkrecht, flache Hand mit 5 Zehen + Krallen)
  const legs = [];
  for (const [z, fr] of [[0.04, 1], [-0.088, 0]]) for (const sx of [-1, 1]) { const lg = group(body, [sx * 0.044, -0.006, z]);
    const L1 = fr ? 0.032 : 0.036, a1 = 0.42;
    const ug = new THREE.CylinderGeometry(fr ? 0.0095 : 0.012, 0.0085, L1, 10); ug.rotateZ(PI / 2); ug.translate(sx * L1 / 2, 0, 0); ug.rotateZ(-sx * a1); add(lg, ug, skin, [0, 0, 0], [0, 0, 0], 1, G);
    add(lg, new THREE.SphereGeometry(fr ? 0.0105 : 0.013, 10, 8), skin, [0, 0, 0], [0, 0, 0], 1, G);
    const ex = sx * L1 * Math.cos(a1), ey = -L1 * Math.sin(a1);
    const low = group(lg, [ex, ey, 0]); add(low, new THREE.SphereGeometry(0.0088, 10, 8), skin, [0, 0, 0], [0, 0, 0], 1, G);
    const g2 = new THREE.CylinderGeometry(0.0082, 0.0068, 0.016, 10); g2.translate(0, -0.008, 0); add(low, g2, skin, [0, 0, 0], [0, 0, 0], 1, G);
    const foot = group(low, [0, -0.016, 0.002]);
    add(foot, new THREE.SphereGeometry(1, 10, 6), skin, [sx * 0.002, 0.001, 0.003], [0, 0, 0], [0.008, 0.003, 0.008], G);
    for (let f = -2; f <= 2; f++) { const a = f * 0.38 + sx * 0.25; add(foot, new THREE.SphereGeometry(1, 8, 6), skin, [Math.sin(a) * 0.01, 0.0005, 0.004 + Math.cos(a) * 0.01], [0, a, 0], [0.0022, 0.0018, 0.0085], G);
      add(foot, new THREE.ConeGeometry(0.0011, 0.004, 5).rotateX(PI / 2), claw, [Math.sin(a) * 0.019, 0.0, 0.004 + Math.cos(a) * 0.019], [0, a, 0], 1, { group: 'dragC', cast: false }); }
    lg.userData = { sx, fr, low, foot }; legs.push(lg); }
  // Schwanz: 14 Segmente, Bänderung
  const tail = []; let tp = group(body, [0, -0.004, -0.112]);
  for (let i = 0; i < 14; i++) { const r = 0.017 * (1 - i / 15); const s = group(tp, [0, 0, i ? -0.019 : 0]); const cg = new THREE.CylinderGeometry(r * 0.9, r, 0.021, 10); cg.rotateX(PI / 2); cg.translate(0, 0, -0.0095);
    add(s, cg, i % 3 === 2 ? mat('#c08040') : skin2, [0, 0, 0], [0, 0, 0], 1, G); add(s, new THREE.SphereGeometry(r * 0.97, 10, 8), i % 3 === 2 ? mat('#c08040') : skin2, [0, 0, 0], [0, 0, 0], 1, G); tail.push(s); tp = s; }
  add(tp, new THREE.SphereGeometry(0.0016, 8, 6), skin2, [0, 0, -0.0195], [0, 0, 0], 1, G);
  root.userData = { body, neck, head, jaw, beard, eyes, tail, legs, tongue };
  return root;
}
// p: { x, y, z, rot, pitch, show, tf, walk, up (Vorderbeine hoch), bob (Kopfnicken), headX, headY, look, lookUp, puff, flat (sonnen),
//      dig, tongue (0..1), sleepy (Lider halb), sad, seed }
export function poseDragon(S, p) {
  const u = S.userData, tf = p.tf || 0;
  S.visible = p.show !== 0; if (!S.visible) return;
  S.position.set(p.x, p.y || 0, p.z); S.rotation.set(0, p.rot || 0, 0); S.rotateX(-(p.pitch || 0));
  const walk = p.walk || 0, up = p.up || 0, flat = p.flat || 0, dig = p.dig || 0;
  const gait = tf * 9;
  u.body.position.y = 0.036 + up * 0.016 - flat * 0.012 + Math.abs(Math.sin(gait)) * 0.003 * walk;
  u.body.rotation.set(-up * 0.32 + dig * 0.12, Math.sin(gait) * 0.12 * walk, 0);
  u.body.scale.set(1 + flat * 0.14, 1 - flat * 0.18, 1);
  const bob = (p.bob || 0) * Math.max(0, Math.sin(tf * 9)) * (Math.sin(tf * 1.3) > -0.2 ? 1 : 0);
  u.neck.rotation.set((p.headX || 0) - up * 0.2 - (p.lookUp || 0) + bob * 0.25 + (p.sad || 0) * 0.25, (p.look || 0) + (p.headY || 0) + Math.sin(tf * 0.9 + (p.seed || 0)) * 0.08 * (1 - walk), 0);
  u.beard.scale.set(1 + (p.puff || 0) * 0.35, 1 + (p.puff || 0) * 0.8, 1 + (p.puff || 0) * 0.25);
  u.beard.rotation.x = -(p.puff || 0) * 0.35;
  u.jaw.rotation.x = (p.tongue || 0) > 0.05 ? 0.22 : 0;
  u.tongue.visible = (p.tongue || 0) > 0.02; u.tongue.scale.set(1, 1, Math.max(0.001, p.tongue || 0) * 1.6);
  u.legs.forEach(lg => { const { sx, fr, low } = lg.userData; const ph = gait + (fr ? 0 : PI) + (sx > 0 ? 0 : PI);
    const sw = Math.sin(ph) * walk * 0.55, lift = Math.max(0, Math.cos(ph)) * walk * 0.35;
    const dg = fr ? dig * Math.sin(tf * 22 + (sx > 0 ? 0 : PI)) : 0;
    lg.rotation.set(0, sw * (fr ? 1 : -1) * sx + dg * 0.5 * sx, sx * (lift + (fr ? up * 0.7 + dig * 0.25 : 0) - flat * 0.28 + Math.max(0, dg) * 0.3));
    low.rotation.set(fr ? -up * 0.6 : 0, 0, -sx * (lift * 0.6 + (fr ? up * 0.6 : 0) - flat * 0.28)); });
  u.tail.forEach((s, i) => { s.rotation.y = (p.curl || 0) * (i < 2 ? 0.05 : 0.2) + Math.sin(tf * 0.9 - i * 0.4 + (p.seed || 0)) * 0.05 + Math.sin(gait - i * 0.5) * 0.12 * walk + (i < 4 ? 0.05 : 0.02); s.rotation.x = i < 2 ? up * 0.18 - (p.tailUp || 0) * 0.1 : 0.0; });
  const shut = Math.max(p.sleepy ? 0.55 * p.sleepy : 0, Math.sin(tf * 0.9 + 2.1 + (p.seed || 0)) > 0.985 ? 1 : 0);
  u.eyes.forEach(({ lid }) => { lid.visible = shut > 0.05; lid.rotation.x = -PI / 2 + shut * PI / 2 * 0.98; });
}
// ---------------- Heimchen (~2,2 cm) ----------------
export function makeCricket(k = 0) {
  const G = { group: 'cric' + (k % 2) }, bm = mat(k % 2 ? '#8a6038' : '#7a5232'), dm = mat('#4a3420');
  const root = new THREE.Group(); const b = group(root, [0, 0.005, 0]);
  add(b, new THREE.SphereGeometry(1, 12, 8), bm, [0, 0, -0.004], 0, [0.0045, 0.004, 0.011], G);
  add(b, new THREE.SphereGeometry(1, 10, 8), dm, [0, 0.001, 0.008], 0, [0.0045, 0.004, 0.004], G);
  for (const sx of [-1, 1]) { const hl = group(b, [sx * 0.004, 0.001, -0.004], [0.5, sx * 0.25, 0]); add(hl, new THREE.CylinderGeometry(0.0012, 0.0016, 0.014, 5).translate(0, 0.007, 0).rotateX(-1.3), bm, [0, 0, 0], 0, 1, G);
    for (let i = 0; i < 2; i++) add(b, new THREE.CylinderGeometry(0.0006, 0.0006, 0.009, 4).rotateZ(sx * 1.0), dm, [sx * 0.004, -0.003, 0.002 + i * 0.004], 0, 1, { ...G, cast: false });
    add(b, new THREE.CylinderGeometry(0.0003, 0.0003, 0.02, 3).rotateX(PI / 2 - 0.4).rotateY(sx * 0.4), dm, [sx * 0.003, 0.004, 0.018], 0, 1, { group: 'cricA', cast: false, noPass: true }); }
  root.userData = { b };
  return root;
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
