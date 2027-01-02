// Tier-Doku Rettungs-Reihe #13 – Leopardgecko: Wüstenhaus auf dem Rennmaus-Sideboard (Rückwand links, unter dem Rennmaus-Regal),
// weit weg vom Schlangenhaus, Raum-Koordinaten. Schwarzer Bodenrahmen, Felsen-Rückwand, Glas-Seitenwände, zwei Schiebetüren vorne,
// Wärmeplatte unter der linken Hälfte, Gitterdeckel. Boden erst Sand (Problem) → Lehm + Steinplatten, Felsen zum Klettern,
// feuchte Häutungshöhle mit Moos (rechts hinten), Heimchen-Dose → Heimchen-Box mit Deckel (rechts neben dem Terrarium auf dem Sideboard), Pinzette.
// Ab Folge 14 alles fertig (GT_FERTIG).
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng, smooth, easeOutBack, clamp01 } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const GT = { x0: -2.04, x1: -1.12, z0: -2.5, z1: -1.98, y: 0.552, h: 0.45, tw: 0.012 };
GT.cx = (GT.x0 + GT.x1) / 2; GT.cz = (GT.z0 + GT.z1) / 2; GT.fy = GT.y + 0.02; GT.top = GT.y + GT.h;
export const SAND = 0.018, LEHM = 0.024;
export const GY = GT.fy + LEHM;                                                     // Lehm-Oberfläche
export const GI = { x0: GT.x0 + 0.02, x1: GT.x1 - 0.02, z0: GT.z0 + 0.035, z1: GT.z1 - 0.02 };   // Innenraum (vor der Felsen-Rückwand)
export const MAT = { x0: GI.x0, x1: GT.cx - 0.02 };                                 // Wärmeplatte: linke Hälfte
export const CAVE = { x: GT.x1 - 0.16, z: GI.z0 + 0.1, w: 0.17, d: 0.13, h: 0.085 }; // feuchte Höhle (Öffnung nach +z)
export const ROCKS = [{ x: GT.x0 + 0.17, z: GI.z0 + 0.1 }, { x: GT.cx + 0.02, z: GI.z0 + 0.075 }];   // Felsen (warm links, Mitte)
export const BOXP = { x: -1.01, z: -2.28, w: 0.16, d: 0.12, h: 0.09 };              // Heimchen-Dose/-Box auf dem Sideboard rechts
export const SB = 0.55;                                                            // Sideboard-Oberkante
export const GT_FERTIG = { base: 1, back: 1, sides: [1, 1], rail: 1, doors: [1, 1], lid: 1, mat: 1, heat: 1, therm: 1, sand: 0, bag: 0, lehm: 1, plates: 1, rocks: [1, 1, 1, 1, 1],
  cave: { floor: 1, walls: 1, roof: 1, moss: 1 }, mist: -1, dose: 0, doseLid: 0, box: 1, boxLid: 1, shedOnFloor: 1 };
export const GT_LEER = { base: 0, back: 0, sides: [0, 0], rail: 0, doors: [0, 0], lid: 0, mat: 0, heat: 0, therm: 0, sand: 0, bag: 0, lehm: 0, plates: 0, rocks: [0, 0, 0, 0, 0],
  cave: { floor: 0, walls: 0, roof: 0, moss: 0 }, mist: -1, dose: 0, doseLid: 0, box: 0, boxLid: 0, shedOnFloor: 0 };
export const inGT = p => p[0] > GT.x0 + GT.tw && p[0] < GT.x1 - GT.tw && p[2] > GT.z0 + 0.03 && p[2] < GT.z1 - 0.008 && p[1] > GT.fy && p[1] < GT.top - 0.01;

const rockTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#c9b08c'; g.fillRect(0, 0, W, H); const r = rng(12);
  g.strokeStyle = 'rgba(110,85,60,0.28)'; g.lineWidth = 4; for (let i = 0; i < 14; i++) { g.beginPath(); let x = r() * W, y = r() * H; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 80; y += 20 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = ['#b89c78', '#d8c2a0', '#a88c6a', '#e0cca8'][i % 4]; g.fillRect(r() * W, r() * H, 3 + r() * 4, 3 + r() * 4); } }, [3, 1]);
const lehmTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#c98f5c'; g.fillRect(0, 0, W, H); const r = rng(21); for (let i = 0; i < 700; i++) { g.fillStyle = ['#bb8250', '#d49b68', '#b07848', '#dca878'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); }
  g.strokeStyle = 'rgba(120,70,30,0.25)'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { g.beginPath(); let x = r() * W, y = r() * H; g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - 0.5) * 50; y += (r() - 0.5) * 50; g.lineTo(x, y); } g.stroke(); } }, [3, 2]);
const sandTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#ecd08e'; g.fillRect(0, 0, W, H); const r = rng(33); for (let i = 0; i < 1600; i++) { g.fillStyle = ['#e0c27c', '#f6e0a6', '#d8b66c', '#fff0c4'][i % 4]; g.fillRect(r() * W, r() * H, 2, 2); } }, [3, 2]);
const matTex = () => canvasTex(256, 128, (g, W, H) => { g.fillStyle = '#e98a4e'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffc070'; g.lineWidth = 5; for (let y = 14; y < H; y += 20) { g.beginPath(); g.moveTo(10, y); g.lineTo(W - 10, y); g.stroke(); }
  g.strokeStyle = '#b8401a'; g.lineWidth = 6; g.strokeRect(4, 4, W - 8, H - 8); });
const meshTex = () => { const t = canvasTex(256, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#2f333b'; g.lineWidth = 3; for (let x = 0; x <= W; x += 12) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }); return t; };
const labelTex = (txt, bg, fg) => canvasTex(256, 96, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = '800 46px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 3); });
const eggTex = () => canvasTex(128, 128, (g, W, H) => { g.fillStyle = '#b9a58a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = '#a08c70'; g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 11, 0, 7); g.fill(); } });

// Glasscheibe: nur dunkle Kanten + Glanzstreifen (Farben nicht filtern), lokale Ebene x (Breite w) × y (Höhe h), Normal ±z
function glassPane(parent, w, h, key, handle = 0) {
  const g = group(parent), edge = mat('#2f333b');
  for (const [px, py, pw, ph] of [[-w / 2 + 0.004, 0, 0.008, h], [w / 2 - 0.004, 0, 0.008, h], [0, h - 0.008, w, 0.008], [0, 0, w, 0.008]]) add(g, boxB(pw, ph, 0.005), edge, [px, py, 0], 0, 1, { group: key + 'E', cast: false });
  if (handle) add(g, new THREE.CylinderGeometry(0.008, 0.008, 0.006, 12).rotateX(PI / 2), edge, [handle * (w / 2 - 0.04), h * 0.5, 0.005], 0, 1, { group: key + 'G', cast: false });
  const sh = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide });
  for (const [o, ww] of [[-0.3, 0.03], [-0.2, 0.012], [0.24, 0.024]]) add(g, new THREE.PlaneGeometry(ww, h * 0.78).translate(0, h * 0.5, 0), sh, [o * w, 0, 0.003], [0, 0, 0.35], 1, { group: 'shine', cast: false, noPass: true });
  return g;
}
export function makeCricketM() {
  const G = { group: 'cricket', cast: false }, b = mat('#8a6a3c'), d = mat('#5f4428');
  const root = new THREE.Group(); const body = group(root); root.userData.body = body;
  add(body, new THREE.SphereGeometry(1, 10, 8), b, [0, 0.006, -0.004], 0, [0.0055, 0.0048, 0.012], G);
  add(body, new THREE.SphereGeometry(1, 10, 8), d, [0, 0.007, 0.009], 0, [0.0048, 0.0045, 0.005], G);
  for (const s of [-1, 1]) { const lg = new THREE.CylinderGeometry(0.0012, 0.0012, 0.014, 5); lg.translate(0, 0.007, 0); add(body, lg, d, [s * 0.004, 0.003, -0.006], [-1.0, 0, s * 0.5], 1, G);
    const an = new THREE.CylinderGeometry(0.0004, 0.0004, 0.02, 4); an.translate(0, 0.01, 0); add(body, an, d, [s * 0.002, 0.009, 0.012], [1.1, 0, s * 0.4], 1, { group: 'cricketA', cast: false, noPass: true }); }
  root.scale.setScalar(1.25);
  return root;
}

export function buildGeckoTerra(R, O) {
  const { x0, x1, z0, z1, y, h, tw, cx, cz } = GT, w = x1 - x0, d = z1 - z0;
  const M = O.gt = {};
  const black = mat('#2f333b'), black2 = mat('#3a3f48');
  // Bodenrahmen (schwarz) mit Füßchen
  M.base = group(R, [cx, SB + 0.001, cz]);
  add(M.base, boxB(w, 0.021, d), black, [0, 0, 0], 0, 1, { group: 'gtBase' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(M.base, new THREE.CylinderGeometry(0.012, 0.012, 0.004, 10), mat('#1e2026'), [sx * (w / 2 - 0.03), -0.0005, sz * (d / 2 - 0.03)], 0, 1, { group: 'gtFoot', cast: false });
  M.floorP = add(M.base, boxB(w - 0.02, 0.002, d - 0.02), mat('#e9e6df'), [0, 0.0205, 0], 0, 1, { group: 'gtFloor', cast: false });
  // Felsen-Rückwand (strukturiert, leicht gewellt)
  M.back = group(R, [cx, GT.fy, z0 + 0.004]);
  { const g = new THREE.PlaneGeometry(w - 0.02, h - 0.03, 30, 14); const p = g.attributes.position; const r = rng(5);
    for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i); p.setZ(i, 0.012 + 0.008 * Math.sin(px * 31 + py * 9) + 0.006 * Math.sin(px * 13 - py * 23) + 0.004 * r()); }
    g.translate(0, (h - 0.03) / 2, 0); g.computeVertexNormals();
    add(M.back, g, mat('#ffffff', { map: rockTex() }), [0, 0, 0], 0, 1, { group: 'gtBack' });
    add(M.back, boxB(w - 0.004, h - 0.03, 0.006), black2, [0, 0, -0.003], 0, 1, { group: 'gtBackP' }); }
  // Seiten: Glas (Kanten + Glanz)
  M.sides = [-1, 1].map(s => { const g = group(R, [s < 0 ? x0 + 0.003 : x1 - 0.003, GT.fy, cz], [0, PI / 2, 0]); glassPane(g, d - 0.004, h - 0.025, 'gtSide' + s); return g; });
  // vordere Bodenleiste (schwarz, hält den Boden) + obere Rahmenleiste vorne (Türschiene)
  M.rail = group(R, [cx, GT.fy, z1 - 0.008]); add(M.rail, boxB(w, 0.06, 0.016), black, [0, 0, 0], 0, 1, { group: 'gtRail' });
  add(M.rail, boxB(w + 0.004, 0.022, 0.018), black, [0, h - 0.044, 0.001], 0, 1, { group: 'gtRailT' });
  // Schiebetüren (vorne, rasten von links/rechts ein)
  M.doors = [-1, 1].map(s => { const g = group(R, [cx + s * (w / 4 - 0.004), GT.fy + 0.06, z1 - (s < 0 ? 0.004 : 0.013)]); glassPane(g, w / 2 + 0.012, h - 0.11, 'gtDoor' + s, -s); g.userData.x0 = g.position.x; g.userData.s = s; return g; });
  // Gitterdeckel
  M.lid = group(R, [cx, GT.top + 0.002, cz]);
  { const gt = meshTex(); gt.repeat.set(2, 1);
    add(M.lid, new THREE.PlaneGeometry(w - 0.03, d - 0.03).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: gt, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), [0, 0.006, 0], 0, 1, { group: 'gtMesh', cast: false, noPass: true });
    for (const [px, pz, sw, sd, dy] of [[0, -d / 2 + 0.01, w + 0.008, 0.02, 0], [0, d / 2 - 0.01, w + 0.008, 0.02, 0.001], [-w / 2 + 0.01, 0, 0.02, d - 0.04, 0.0005], [w / 2 - 0.01, 0, 0.02, d - 0.04, 0.0015]]) add(M.lid, boxB(sw, 0.012, sd), black, [px, dy, pz], 0, 1, { group: 'gtLidF' }); }
  // Wärmeplatte (linke Hälfte, auf dem Boden unter dem Substrat) + Kabel zum Thermostat
  M.mat = group(R, [(MAT.x0 + MAT.x1) / 2, GT.fy + 0.001, (GI.z0 + GI.z1) / 2]);
  M.matM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: matTex(), emissive: '#ff6a1a', emissiveIntensity: 0 });
  add(M.mat, boxB(MAT.x1 - MAT.x0 - 0.01, 0.004, GI.z1 - GI.z0 - 0.02), M.matM, [0, 0, 0], 0, 1, { group: 'gtMat', cast: false });
  // Wärme-Schimmer (additiv, sichtbar beim Aufheizen)
  M.heatM = new THREE.MeshBasicMaterial({ color: '#ff8a3a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  M.heat = []; for (let k = 0; k < 6; k++) { const m = add(R, new THREE.PlaneGeometry(0.05, 0.16, 1, 10), M.heatM, [MAT.x0 + 0.05 + k * 0.065, GT.fy + 0.1, GI.z0 + 0.06 + (k % 3) * 0.12], 0, 1, { group: 'gtHeat', cast: false, noPass: true }); m.userData.k = k; M.heat.push(m); }
  // Thermostat außen am Sideboard rechts + Thermometer an der Rückwand links
  M.therm = group(R, [GT.x0 + 0.12, GT.fy + 0.3, GI.z0 - 0.008]);
  add(M.therm, boxB(0.09, 0.05, 0.008), mat('#f4f4f6'), [0, 0, 0], 0, 1, { group: 'gtTherm', cast: false });
  add(M.therm, new THREE.PlaneGeometry(0.078, 0.034), new THREE.MeshBasicMaterial({ map: labelTex('32 °C', '#1e2a24', '#ff8a5a') }), [0, 0.025, 0.0045], 0, 1, { group: 'gtThermD', cast: false, noPass: true });
  // Sand (Problem): steigt aus einem Sack, der von oben schüttet
  M.sand = group(R, [cx, GT.fy + 0.0015, (GI.z0 + GI.z1) / 2]); add(M.sand, boxB(w - 0.026, SAND, GI.z1 - GI.z0 - 0.004), mat('#ffffff', { map: sandTex() }), [0, 0, 0], 0, 1, { group: 'gtSand', cast: false });
  M.bag = group(R, [GT.x0 + 0.25, GT.top + 0.14, cz + 0.04], [0, 0, 0]);
  { const st = canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#f4ead2'; g.fillRect(0, 0, W, H); g.fillStyle = '#e9a66a'; g.fillRect(0, 150, W, 106); g.fillStyle = '#1a1a21'; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.fillText('TERRARIEN', W / 2, 70); g.fillText('SAND', W / 2, 118); });
    M.bagIn = group(M.bag); add(M.bagIn, boxB(0.15, 0.22, 0.09).translate(0, -0.11, 0), new THREE.MeshLambertMaterial({ map: st }), [0, 0, 0], 0, 1, { group: 'gtBag' });
    add(M.bagIn, new THREE.CylinderGeometry(0.03, 0.045, 0.03, 12), mat('#e9ddc0'), [0.06, 0.012, 0], [0, 0, -0.7], 1, { group: 'gtBag' });
    M.stream = add(R, new THREE.CylinderGeometry(0.012, 0.018, 1, 10, 1, true).translate(0, -0.5, 0), mat('#ecd08e', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'gtStream', cast: false }); }
  // Lehm + Steinplatten
  M.lehm = group(R, [cx, GT.fy + 0.002, (GI.z0 + GI.z1) / 2]); add(M.lehm, boxB(w - 0.025, LEHM - 0.002, GI.z1 - GI.z0 - 0.002), mat('#ffffff', { map: lehmTex() }), [0, 0, 0], 0, 1, { group: 'gtLehm', cast: false });
  const slate = ['#a8a39c', '#9a958e', '#b5afa6', '#8f8a84'].map(c => mat(c));
  const PL = [[-1.95, -2.08, 0.07, 0.055, 0.3], [-1.82, -2.06, 0.06, 0.05, 1.1], [-1.68, -2.09, 0.065, 0.05, 0.5], [-1.54, -2.07, 0.06, 0.048, 2.0], [-1.4, -2.09, 0.06, 0.05, 0.9], [-1.28, -2.07, 0.055, 0.045, 1.7], [-1.62, -2.2, 0.055, 0.045, 0.2], [-1.86, -2.21, 0.05, 0.04, 2.6], [-1.44, -2.22, 0.05, 0.04, 1.3]];
  M.plates = PL.map(([px, pz, rx, rz, r], i) => { const m = add(R, new THREE.CylinderGeometry(1, 1, 1, 7), slate[i % 4], [px, GY + 0.004, pz], [0, r, 0], [rx, 0.008, rz], { group: 'gtPlate' + (i % 3) }); m.userData.s = [rx, 0.008, rz]; m.userData.k = i / PL.length; return m; });
  // Felsen: zwei Felsen-Stapel (warm links = Sonnenplatz, Mitte) + Steinbrücke dazwischen + 2 Vorsprünge an der Rückwand
  const rockM = [mat('#c2a682'), mat('#b0946f'), mat('#d1b896')];
  M.rocks = [];
  { const g = group(R, [ROCKS[0].x, GY, ROCKS[0].z]); add(g, new THREE.DodecahedronGeometry(1, 1), rockM[0], [0, 0.035, 0], [0.3, 0.5, 0.1], [0.085, 0.05, 0.07], { group: 'gtRock0' });
    add(g, new THREE.DodecahedronGeometry(1, 1), rockM[1], [0.05, 0.09, 0.0], [0.1, 1.2, 0.2], [0.06, 0.035, 0.055], { group: 'gtRock0' });
    add(g, new THREE.CylinderGeometry(1, 1.1, 1, 8), slate[2], [0.01, 0.112, 0.01], [0, 0.4, 0], [0.095, 0.012, 0.075], { group: 'gtRock0t' }); M.rocks.push(g); }
  { const g = group(R, [ROCKS[1].x, GY, ROCKS[1].z]); add(g, new THREE.DodecahedronGeometry(1, 1), rockM[2], [0, 0.03, 0], [0.2, 2.1, 0.1], [0.07, 0.045, 0.06], { group: 'gtRock1' });
    add(g, new THREE.CylinderGeometry(1, 1.1, 1, 7), slate[0], [0.0, 0.07, 0.0], [0, 1.1, 0], [0.075, 0.01, 0.06], { group: 'gtRock1t' }); M.rocks.push(g); }
  { const g = group(R, [(ROCKS[0].x + ROCKS[1].x) / 2 + 0.01, GY, ROCKS[0].z + 0.005]); add(g, boxB(0.26, 0.016, 0.075), slate[3], [0, 0.074, 0], [0, 0.08, 0.06], 1, { group: 'gtBridge' }); M.rocks.push(g); }
  for (const [px, py, k] of [[GT.x0 + 0.33, 0.2, 3], [GT.cx + 0.14, 0.15, 4]]) { const g = group(R, [px, GT.fy + py, GI.z0 + 0.0]); add(g, new THREE.CylinderGeometry(1, 1.15, 1, 7), rockM[k - 3], [0, 0, 0.035], [0, k, 0], [0.055, 0.016, 0.04], { group: 'gtLedge' + k }); M.rocks.push(g); }
  // feuchte Häutungshöhle: grüne Box mit runder Öffnung (+z), Deckel mit Moos-Mulde
  { const C = CAVE; M.cave = {}; const caveM = mat('#8fc9b3'), caveD = mat('#5f9f7a');
    M.cave.floor = group(R, [C.x, GY + 0.001, C.z]); add(M.cave.floor, boxB(C.w, 0.006, C.d), caveD, [0, 0, 0], 0, 1, { group: 'gtCaveF' });
    M.cave.walls = group(R, [C.x, GY + 0.004, C.z]);
    { const s = new THREE.Shape(); s.moveTo(-C.w / 2, 0); s.lineTo(C.w / 2, 0); s.lineTo(C.w / 2, C.h); s.lineTo(-C.w / 2, C.h); s.closePath(); const hp = new THREE.Path(); hp.absarc(0, 0.036, 0.03, 0, PI * 2, true); s.holes.push(hp);
      add(M.cave.walls, new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false, curveSegments: 24 }), caveM, [0, 0, C.d / 2 - 0.008], 0, 1, { group: 'gtCave' });
      add(M.cave.walls, boxB(C.w, C.h, 0.008), caveM, [0, 0, -C.d / 2 + 0.004], 0, 1, { group: 'gtCave' });
      for (const s2 of [-1, 1]) add(M.cave.walls, boxB(0.008, C.h, C.d - 0.016), caveM, [s2 * (C.w / 2 - 0.004), 0, 0], 0, 1, { group: 'gtCave' });
      // Innen: feuchtes Moos am Boden
      add(M.cave.walls, boxB(C.w - 0.02, 0.008, C.d - 0.02), mat('#4f8f4a'), [0, 0.002, 0], 0, 1, { group: 'gtCaveIn', cast: false }); }
    M.cave.roof = group(R, [C.x, GY + 0.004 + C.h, C.z]); add(M.cave.roof, boxB(C.w + 0.01, 0.012, C.d + 0.01), caveD, [0, 0, 0], 0, 1, { group: 'gtCaveR' });
    M.cave.moss = group(R, [C.x, GY + 0.004 + C.h + 0.012, C.z]);
    for (let k = 0; k < 7; k++) add(M.cave.moss, new THREE.SphereGeometry(1, 10, 6, 0, PI * 2, 0, PI / 2), mat(['#5f9f55', '#6aa85e', '#4f8f4a'][k % 3]), [-0.055 + (k % 4) * 0.037, 0, -0.03 + Math.floor(k / 4) * 0.05], 0, [0.026, 0.014, 0.024], { group: 'gtMoss' + (k % 3) });
    // Sprühnebel (Tropfen)
    M.mist = []; for (let k = 0; k < 14; k++) M.mist.push(add(R, new THREE.SphereGeometry(0.0035, 6, 5), new THREE.MeshLambertMaterial({ color: '#bfe6f5', emissive: '#7fc0e0', emissiveIntensity: 0.3 }), [0, -10, 0], 0, 1, { group: 'gtMist', cast: false, noPass: true })); }
  // alte Haut (nach der Häutung, liegt vor der Höhle)
  M.shed = group(R, [CAVE.x - 0.11, GY + 0.002, CAVE.z + 0.12], [0, 0.6, 0]);
  { const sm = mat('#f2ead8'); for (let k = 0; k < 5; k++) add(M.shed, new THREE.SphereGeometry(1, 8, 5), sm, [k * 0.018 - 0.036, 0.003, Math.sin(k) * 0.006], [0, k, 0], [0.013, 0.003, 0.009], { group: 'gtShed', cast: false }); }
  // Heimchen-Dose (Problem): durchsichtiger Becher mit Deckel
  M.dose = group(R, [BOXP.x, SB + 0.001, BOXP.z]);
  add(M.dose, new THREE.CylinderGeometry(0.045, 0.04, 0.08, 20, 1, true).translate(0, 0.04, 0), new THREE.MeshLambertMaterial({ color: '#dfeef6', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }), [0, 0, 0], 0, 1, { group: 'gtDose', cast: false, noPass: true });
  add(M.dose, new THREE.TorusGeometry(0.045, 0.0025, 6, 24).rotateX(PI / 2), mat('#9fb4c0'), [0, 0.079, 0], 0, 1, { group: 'gtDoseR', cast: false });
  add(M.dose, new THREE.CylinderGeometry(0.04, 0.04, 0.003, 20), mat('#cfdde6'), [0, 0.001, 0], 0, 1, { group: 'gtDoseB', cast: false });
  add(M.dose, new THREE.PlaneGeometry(0.06, 0.03), new THREE.MeshBasicMaterial({ map: labelTex('HEIMCHEN', '#f4c430', '#1a1a21'), side: THREE.DoubleSide }), [0, 0.04, 0.0425], 0, 1, { group: 'gtDoseL', cast: false, noPass: true });
  M.doseLid = group(R, [BOXP.x, SB + 0.082, BOXP.z]); add(M.doseLid, new THREE.CylinderGeometry(0.048, 0.048, 0.008, 20), mat('#4f8fc0'), [0, 0, 0], 0, 1, { group: 'gtDoseLid' });
  // Heimchen-Box (Lösung): klare Box, grüner Deckel mit Lüftungsschlitzen, Eierkarton innen
  { const B = BOXP; M.box = group(R, [B.x, SB + 0.001, B.z]);
    const cl = new THREE.MeshLambertMaterial({ color: '#e6f2f8', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
    add(M.box, boxB(B.w, B.h, B.d), cl, [0, 0, 0], 0, 1, { group: 'gtBox', cast: false, noPass: true });
    for (const [px, pz, sw, sd] of [[0, B.d / 2, B.w, 0.003], [0, -B.d / 2, B.w, 0.003], [B.w / 2, 0, 0.003, B.d], [-B.w / 2, 0, 0.003, B.d]]) add(M.box, boxB(sw, B.h, sd), new THREE.MeshLambertMaterial({ color: '#cfe2ec', transparent: true, opacity: 0.25, depthWrite: false }), [px, 0, pz], 0, 1, { group: 'gtBoxE', cast: false, noPass: true });
    add(M.box, boxB(B.w - 0.006, 0.004, B.d - 0.006), mat('#d8e6ee'), [0, 0, 0], 0, 1, { group: 'gtBoxB', cast: false });
    add(M.box, boxB(B.w * 0.7, 0.03, B.d * 0.6), mat('#ffffff', { map: eggTex() }), [-0.015, 0.004, 0], [0, 0, 0.25], 1, { group: 'gtEgg' });
    add(M.box, new THREE.PlaneGeometry(0.08, 0.03), new THREE.MeshBasicMaterial({ map: labelTex('HEIMCHEN', '#f4c430', '#1a1a21') }), [0, 0.05, B.d / 2 + 0.002], 0, 1, { group: 'gtBoxL', cast: false, noPass: true });
    M.boxLid = group(R, [B.x, SB + 0.001 + B.h, B.z]);
    add(M.boxLid, boxB(B.w + 0.008, 0.01, B.d + 0.008), mat('#4fa86a'), [0, 0, 0], 0, 1, { group: 'gtBoxLid' });
    for (let k = 0; k < 5; k++) add(M.boxLid, boxB(0.008, 0.0015, B.d * 0.6), mat('#2e6a40'), [-0.05 + k * 0.025, 0.01, 0], 0, 1, { group: 'gtBoxLidS', cast: false, noPass: true });
    M.boxCrick = []; for (let k = 0; k < 5; k++) { const c = makeCricketM(); c.position.set(B.x + 0.04 - (k % 3) * 0.03, SB + 0.006 + (k > 2 ? 0.032 : 0), B.z - 0.03 + (k % 2) * 0.05); c.rotation.y = k * 1.7; R.add(c); M.boxCrick.push(c); } }
  // Pinzette
  M.tw = group(R); { const tm = mat('#c9ccd2'); M.twIn = group(M.tw);
    for (const s of [-1, 1]) add(M.twIn, new THREE.BoxGeometry(0.006, 0.003, 0.24).translate(0, 0, -0.12), tm, [s * 0.003, 0, 0], [0, s * 0.02, 0], 1, { group: 'gtTw' });
    add(M.twIn, boxB(0.014, 0.01, 0.03), mat('#3a6aa8'), [0, -0.005, -0.21], 0, 1, { group: 'gtTwG' }); }
  M.twCrick = makeCricketM(); M.tw.add(M.twCrick); M.twCrick.position.set(0, -0.006, 0.006); M.twCrick.rotation.set(0, PI / 2, 0);
  // freie Heimchen (hüpfen aus der Dose, Futter im Terrarium)
  M.grains = []; for (let i = 0; i < 9; i++) { const m = add(R, new THREE.SphereGeometry(0.0028, 6, 4), mat(['#e3c886', '#d9bb78', '#f0d9a0'][i % 3]), [0, -10, 0], 0, 1, { group: 'gtGrain', cast: false }); m.userData = { a: i * 0.7 - 2.8, v: 0.5 + (i % 4) * 0.15, d: (i * 0.37) % 1 }; M.grains.push(m); }
  M.crick = []; for (let k = 0; k < 6; k++) { const c = makeCricketM(); R.add(c); c.visible = false; M.crick.push(c); }
}

const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const dropY = (m, k, hh) => { m.visible = k > 0.02; m.userData.y0 ??= m.position.y; m.position.y = m.userData.y0 + (1 - smooth(k)) * hh; };
const popS = (m, k) => { m.visible = k > 0.02; m.scale.setScalar(pop(k)); };
// g: Bau-Zustand, fx: { tf, crick: [{p,rot,show,hop}], tw: { p, rot, tilt, crick }, mistT }
export function applyGeckoTerra(O, g, fx = {}) {
  const M = O.gt, tf = fx.tf || 0;
  M.base.visible = g.base > 0.02; M.base.scale.set(pop(g.base), 1, pop(g.base));
  sy(M.back, g.back); M.sides.forEach((m, k) => sy(m, g.sides[k])); sy(M.rail, g.rail);
  M.doors.forEach((m, k) => { const u = g.doors[k]; m.visible = u > 0.02; m.position.x = m.userData.x0 + m.userData.s * (1 - smooth(u)) * 0.55 - (k === 1 ? smooth(g.doorOpen || 0) * 0.24 : 0); });
  dropY(M.lid, g.lid, 0.4);
  M.mat.visible = g.mat > 0.02; M.mat.position.y = GT.fy + 0.001 + (1 - smooth(g.mat)) * 0.45; M.mat.scale.set(pop(g.mat), 1, 1);
  M.matM.emissiveIntensity = 0.45 * g.heat;
  M.heat.forEach(m => { const ph = (tf * 0.6 + m.userData.k / 6) % 1; m.visible = g.heat > 0.05 && fx.heatFx; m.position.y = GT.fy + 0.06 + ph * 0.18; m.scale.set(1, 0.6 + ph, 1); m.rotation.z = Math.sin(tf * 3 + m.userData.k) * 0.15; });
  M.heatM.opacity = 0.16 * g.heat;
  popS(M.therm, g.therm);
  M.sand.visible = g.sand > 0.02; M.sand.scale.y = Math.max(0.001, g.sand);
  { const b = g.bag; M.bag.visible = b > 0.02 && b < 0.999; const tilt = smooth(clamp01(b * 4)) * (1 - smooth(clamp01((b - 0.85) * 6.6))); M.bagIn.rotation.z = -tilt * 1.9; M.bag.position.x = GT.x0 + 0.2 + b * 0.5;
    M.stream.visible = M.bag.visible && tilt > 0.6; if (M.stream.visible) { const top = M.bag.position.y - 0.03, bot = GT.fy + SAND * g.sand; M.stream.position.set(M.bag.position.x + 0.1, top, M.bag.position.z); M.stream.scale.set(1, Math.max(0.01, top - bot), 1); } }
  M.lehm.visible = g.lehm > 0.02; M.lehm.scale.y = Math.max(0.001, smooth(g.lehm));
  M.plates.forEach(m => { const u = clamp01((g.plates - m.userData.k * 0.7) * 3.3); m.visible = u > 0.02; const c = pop(u); m.scale.set(m.userData.s[0] * c, m.userData.s[1], m.userData.s[2] * c); m.position.y = GY + 0.004 + (1 - smooth(u)) * 0.12; });
  M.rocks.forEach((m, k) => { const u = g.rocks[k]; if (k < 2) { m.visible = u > 0.02; m.scale.set(pop(u), Math.max(0.001, smooth(u)), pop(u)); } else if (k === 2) dropY(m, u, 0.3); else { m.visible = u > 0.02; m.scale.set(pop(u), 1, pop(u)); } });
  { const c = g.cave; M.cave.floor.visible = c.floor > 0.02; M.cave.floor.scale.set(pop(c.floor), 1, pop(c.floor)); sy(M.cave.walls, c.walls); dropY(M.cave.roof, c.roof, 0.3); popS(M.cave.moss, c.moss); }
  M.mist.forEach((m, k) => { if (!(g.mist >= 0)) { m.visible = false; return; } const ph = (g.mist * 1.4 + k / 14) % 1, a = k * 2.4; m.visible = true;
    m.position.set(CAVE.x + Math.cos(a) * 0.07 * ph, GY + 0.25 - ph * 0.14, CAVE.z + 0.02 + Math.sin(a) * 0.05 * ph); });
  M.shed.visible = g.shedOnFloor > 0.5;
  M.dose.visible = g.dose > 0.02; M.dose.scale.setScalar(pop(g.dose));
  { const L = g.doseLid; M.doseLid.visible = g.dose > 0.02; const u = clamp01(L); M.doseLid.position.set(BOXP.x - u * 0.09, SB + 0.082 + Math.sin(u * PI) * 0.08 - u * u * 0.075, BOXP.z + u * 0.06); M.doseLid.rotation.set(u * 1.2, 0, u * 2.4); if (u >= 1) { M.doseLid.position.y = SB + 0.006; M.doseLid.rotation.set(0, 0, 0); } }
  M.box.visible = g.box > 0.02; M.box.scale.set(pop(g.box), Math.max(0.001, smooth(g.box)), pop(g.box)); dropY(M.boxLid, g.boxLid, 0.2); M.boxLid.visible = M.box.visible && g.boxLid > 0.02;
  M.boxCrick.forEach((c, k) => { c.visible = g.box > 0.9; c.userData.body.position.y = Math.max(0, Math.sin(tf * 5 + k * 2)) * 0.006 * (k % 2); });
  const cr = fx.crick || []; M.crick.forEach((c, k) => { const q = cr[k]; c.visible = !!(q && q.show); if (!c.visible) return; c.position.set(...q.p); c.rotation.set(0, q.rot || 0, 0); });
  M.grains.forEach(m => { const d = m.userData, T0 = fx.grainT, at = fx.grainAt; if (!(T0 >= 0) || !at) { m.visible = false; return; } const ph = Math.min(1, T0 * 1.8 * d.v + d.d * 0.2); m.visible = ph < 1;
    m.position.set(at[0] + Math.cos(d.a) * ph * 0.05, Math.max(at[3], at[1] + Math.sin(ph * PI) * 0.03 * d.v - ph * 0.02), at[2] + Math.sin(d.a) * ph * 0.05); });
  if (fx.tw) { M.tw.visible = true; M.tw.position.set(...fx.tw.p); M.tw.rotation.set(fx.tw.tilt || 0, fx.tw.rot || 0, 0, 'YXZ'); M.twCrick.visible = !!fx.tw.crick; } else M.tw.visible = false;
}
