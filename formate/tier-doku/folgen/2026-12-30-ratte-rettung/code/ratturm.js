// Tier-Doku Rettungs-Reihe #12 – Ratten: Rattenturm an der Rückwand zwischen Rennmaus-Sideboard und Bartagamen-Terrarium
// (weit weg vom Schlangenhaus), Raum-Koordinaten. Weißer Unterschrank mit 2 Türen (nach +z), Bodenwanne mit Einstreu, Gitter als echte Stäbe,
// zwei Etagen mit Leitern, Hängematten unter jeder Etage, Buddelkiste mit Leckerlis, Trinkflasche, Napf, dicke Nage-Äste.
// Oben zuerst offen (Frettchen schaut von seiner Röhren-Plattform hinein) → festes Metalldach.
// Dazu: Kabel der Schildkrötenlampe (Tisch → Steckdosenleiste am Boden) + Metallrohr als Kabelschutz.
// Ab Folge 13 alles fertig (RT_FERTIG).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng, smooth, easeOutBack, clamp01 } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const RT = { x0: -0.88, x1: -0.1, z0: -2.54, z1: -2.04, cab: 0.45, fy: 0.495, top: 1.22, bar: 0.022 };
RT.cx = (RT.x0 + RT.x1) / 2; RT.cz = (RT.z0 + RT.z1) / 2;
export const ET = [{ x0: RT.x0 + 0.012, x1: -0.44, y: 0.75 }, { x0: -0.54, x1: RT.x1 - 0.012, y: 0.98 }];   // Etagen (Oberkante y), volle Tiefe
export const ETT = 0.018;                                                                                 // Brettdicke
export const LAD = [{ xa: -0.3, ya: RT.fy, xb: -0.445, yb: ET[0].y, z: -2.44 }, { xa: -0.7, ya: ET[0].y, xb: -0.545, yb: ET[1].y, z: -2.44 }];
export const HAMK = [{ x: -0.66, z: -2.27, y: 0.635, w: 0.24, d: 0.2 }, { x: -0.3, z: -2.27, y: 0.865, w: 0.24, d: 0.2 }];   // Hängematten (y = tiefster Punkt oben auf dem Stoff)
export const DIG = { x0: -0.3, x1: -0.125, z0: -2.3, z1: -2.075, h: 0.075 };
export const BOWL = { x: -0.78, z: -2.13 };
// Kabel der Schildkrötenlampe: vom Tisch hinten rechts runter auf den Boden, zur Steckdosenleiste vor dem Bartagamen-Schrank
export const CABLE = [[0.335, 0.43, -1.505], [0.338, 0.2, -1.515], [0.33, 0.012, -1.535], [0.27, 0.009, -1.62], [0.2, 0.009, -1.7], [0.13, 0.009, -1.755]];
export const STRIP = { x: 0.04, z: -1.78 };
export const GNAW = [0.27, 0.009, -1.62];    // Nage-Stelle am Kabel
export const RT_FERTIG = { cab: { base: 1, walls: [1, 1, 1, 1], top: 1 }, tray: 1, bed: 1, posts: [1, 1, 1, 1], grids: [1, 1, 1, 1], et: [1, 1], lad: [1, 1], roof: 1, bottle: 1, bowl: 1,
  ham: [1, 1], dig: { box: 1, soil: 1, treats: 1 }, sleeve: 1, branches: [1, 1], bites: 1, chewT: -1, digT: -1 };
export const RT_LEER = { cab: { base: 0, walls: [0, 0, 0, 0], top: 0 }, tray: 0, bed: 0, posts: [0, 0, 0, 0], grids: [0, 0, 0, 0], et: [0, 0], lad: [0, 0], roof: 0, bottle: 0, bowl: 0,
  ham: [0, 0], dig: { box: 0, soil: 0, treats: 0 }, sleeve: 0, branches: [0, 0], bites: 0, chewT: -1, digT: -1 };
export const inRT = p => p[0] > RT.x0 + 0.012 && p[0] < RT.x1 - 0.012 && p[2] > RT.z0 + 0.012 && p[2] < RT.z1 - 0.012 && p[1] > RT.fy && p[1] < RT.top + 0.002;

const woodTex = (c1 = '#f4efe6', seed = 3, ln = 'rgba(150,120,90,0.12)') => canvasTex(512, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = ln; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 6, W * 0.7, y - 6, W, y + 2); g.stroke(); } });
const plankTex = () => canvasTex(512, 256, (g, W, H) => { g.fillStyle = '#d9b47c'; g.fillRect(0, 0, W, H); const r = rng(8);
  g.strokeStyle = 'rgba(140,90,40,0.22)'; g.lineWidth = 2; for (let i = 0; i < 34; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 2); g.stroke(); }
  g.fillStyle = 'rgba(120,80,40,0.25)'; for (let i = 0; i < 3; i++) g.fillRect(0, (i + 1) * H / 4, W, 2); });
const beddingTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#efe2c2'; g.fillRect(0, 0, W, H); const r = rng(5);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ['#e2cf9e', '#f8eed6', '#d6be88', '#f2e4c2'][i % 4]; g.save(); g.translate(r() * W, r() * H); g.rotate(r() * PI); g.fillRect(-7, -2, 14, 4); g.restore(); } }, [2, 1]);
const soilTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, W, H); const r = rng(14); for (let i = 0; i < 1500; i++) { g.fillStyle = ['#5a3c24', '#7c5a3a', '#4e331e', '#8a6644'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3); } });
const roofTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#b9c0c8'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(60,66,76,0.55)';
  for (let y = 10; y < H; y += 20) for (let x = 10 + ((y / 20) % 2) * 10; x < W; x += 20) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }, [2, 1]);
const stripeTex = (a, b) => canvasTex(256, 256, (g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * H / 8, W, H / 8); } g.fillStyle = 'rgba(255,255,255,0.06)'; for (let x = 0; x < W; x += 6) g.fillRect(x, 0, 2, H); });
const barkTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#8f6a42'; g.fillRect(0, 0, W, H); const r = rng(9);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#6e4e2c', '#a07a50', '#7c5a34', '#b08a5c'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 4, 14 + r() * 40); } }, [1, 3]);

// Gitterwand aus echten Stäben (vertikale Stäbe + Querstreben), lokale Ebene x (Länge L) × y (Höhe H)
function barWall(L, H, step = RT.bar, r = 0.0016) {
  const gs = []; const n = Math.max(2, Math.round(L / step));
  for (let i = 0; i <= n; i++) { const g = new THREE.CylinderGeometry(r, r, H, 5); g.translate(-L / 2 + i * L / n, H / 2, 0); gs.push(g); }
  for (const y of [0.004, H * 0.5, H - 0.004]) { const g = new THREE.BoxGeometry(L, 0.006, 0.006); g.translate(0, y, 0); gs.push(g); }
  return mergeGeometries(gs);
}
// Hängematte: durchhängendes Tuch (w × d), tiefster Punkt bei y = −sag, mit Saum
function hammockGeo(w, d, sag) { const g = new THREE.PlaneGeometry(w, d, 16, 12); g.rotateX(-PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2), z = p.getZ(i) / (d / 2); p.setY(i, -sag * (1 - x * x) * (1 - 0.55 * z * z)); } g.computeVertexNormals(); return g; }
export const HAM_SAG = 0.07;

export function buildRatTurm(R, O) {
  const { x0, x1, z0, z1, cab, fy, top } = RT, cx = RT.cx, cz = RT.cz, w = x1 - x0, d = z1 - z0;
  const M = O.rt = {};
  const whiteM = mat('#ffffff', { map: woodTex() }), edgeM = mat('#e4ddd2'), metal = mat('#3c4048'), gridM = mat('#43474f'), knob = mat('#b9a27a'), plank = mat('#ffffff', { map: plankTex() });
  // ---------- Unterschrank ----------
  M.cab = {};
  M.cab.base = group(R, [cx, 0.004, cz]); add(M.cab.base, boxB(w, 0.05, d), edgeM, [0, 0, 0], 0, 1, { group: 'rtBase' });
  const ch = cab - 0.05 - 0.03;
  M.cab.walls = [group(R, [x0 + 0.009, 0.054, cz]), group(R, [x1 - 0.009, 0.054, cz]), group(R, [cx, 0.054, z0 + 0.009]), group(R, [cx, 0.054, z1 - 0.009])];
  add(M.cab.walls[0], boxB(0.018, ch, d - 0.036), whiteM, [0, 0, 0], 0, 1, { group: 'rtCabW0' });
  add(M.cab.walls[1], boxB(0.018, ch, d - 0.036), whiteM, [0, 0, 0], 0, 1, { group: 'rtCabW1' });
  add(M.cab.walls[2], boxB(w, ch, 0.018), whiteM, [0, 0, 0], 0, 1, { group: 'rtCabW2' });
  // Vorderseite (+z): zwei Türen mit Fuge + Griffen
  { const g = M.cab.walls[3]; for (const s of [-1, 1]) { add(g, boxB(w / 2 - 0.006, ch - 0.004, 0.018), whiteM, [s * w / 4, 0.002, 0], 0, 1, { group: 'rtCabD' + s });
      add(g, boxB(0.014, 0.09, 0.012), knob, [s * 0.035, ch * 0.55, 0.014], 0, 1, { group: 'rtKnob' }); } }
  M.cab.top = group(R, [cx, cab - 0.03, cz]); add(M.cab.top, boxB(w + 0.012, 0.03, d + 0.012), edgeM, [0, 0, 0], 0, 1, { group: 'rtCabTop' });
  // ---------- Bodenwanne + Einstreu ----------
  M.tray = group(R, [cx, cab, cz]);
  const trayM = mat('#8fb6c8');
  add(M.tray, boxB(w, 0.008, d), trayM, [0, 0, 0], 0, 1, { group: 'rtTray' });
  for (const [sx, sz, lw, ld] of [[0, -1, w, 0.01], [0, 1, w, 0.01], [-1, 0, 0.01, d - 0.02], [1, 0, 0.01, d - 0.02]]) add(M.tray, boxB(lw, 0.075, ld), trayM, [sx * (w / 2 - 0.005), 0, sz * (d / 2 - 0.005)], 0, 1, { group: 'rtTray' });
  M.bed = group(R, [cx, cab + 0.008, cz]); add(M.bed, boxB(w - 0.02, fy - cab - 0.008, d - 0.02), mat('#ffffff', { map: beddingTex() }), [0, 0, 0], 0, 1, { group: 'rtBed' });
  // ---------- Pfosten + Gitter ----------
  const H = top - cab;
  M.posts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([px, pz], k) => { const g = group(R, [px, cab, pz]); add(g, boxB(0.016, H, 0.016), metal, [0, 0, 0], 0, 1, { group: 'rtPost' + k }); return g; });
  const gh = H - 0.075;
  M.grids = [];
  { const g = group(R, [x0, cab + 0.075, cz], [0, PI / 2, 0]); add(g, barWall(d - 0.016, gh), gridM, [0, 0, 0], 0, 1, { group: 'rtG0', cast: false }); M.grids.push(g); }
  { const g = group(R, [x1, cab + 0.075, cz], [0, PI / 2, 0]); add(g, barWall(d - 0.016, gh), gridM, [0, 0, 0], 0, 1, { group: 'rtG1', cast: false }); M.grids.push(g); }
  { const g = group(R, [cx, cab + 0.075, z0]); add(g, barWall(w - 0.016, gh), gridM, [0, 0, 0], 0, 1, { group: 'rtG2', cast: false }); M.grids.push(g); }
  { const g = group(R, [cx, cab + 0.075, z1]); add(g, barWall(w - 0.016, gh), gridM, [0, 0, 0], 0, 1, { group: 'rtG3', cast: false });
    // Tür vorne links (Rahmen + Riegel), gehört zur Vorderwand
    const dx0 = x0 + 0.08 - cx, dx1 = x0 + 0.3 - cx, dy0 = 0.08, dy1 = 0.4;
    for (const y of [dy0, dy1]) add(g, boxB(dx1 - dx0, 0.008, 0.008), metal, [(dx0 + dx1) / 2, y, 0.006], 0, 1, { group: 'rtDoor' });
    for (const x of [dx0, dx1]) add(g, boxB(0.008, dy1 - dy0, 0.008), metal, [x, dy0, 0.006], 0, 1, { group: 'rtDoor' });
    add(g, boxB(0.03, 0.014, 0.008), mat('#c9a43a'), [dx1 - 0.01, (dy0 + dy1) / 2, 0.012], 0, 1, { group: 'rtLatch' });
    M.grids.push(g); }
  // ---------- Etagen + Leitern ----------
  M.et = ET.map((e, k) => { const g = group(R, [(e.x0 + e.x1) / 2, e.y - ETT, cz]); add(g, boxB(e.x1 - e.x0, ETT, d - 0.024), plank, [0, 0, 0], 0, 1, { group: 'rtEt' + k });
    // Leisten unter dem Brett (Halter am Gitter)
    for (const s of [-1, 1]) add(g, boxB(e.x1 - e.x0 - 0.02, 0.012, 0.014), mat('#b98e58'), [0, -0.012, s * (d / 2 - 0.03)], 0, 1, { group: 'rtEtL' + k });
    g.userData.x0 = g.position.x; return g; });
  M.lad = LAD.map((l, k) => { const g = group(R, [0, 0, 0]); const len = Math.hypot(l.xb - l.xa, l.yb - l.ya), ang = Math.atan2(l.yb - l.ya, l.xb - l.xa);
    const inner = group(g, [l.xa, l.ya, l.z], [0, 0, ang]);
    for (const s of [-1, 1]) add(inner, boxB(len, 0.012, 0.01), mat('#c9a06a'), [len / 2, -0.006, s * 0.045], 0, 1, { group: 'rtLad' + k });
    const n = Math.floor(len / 0.045); for (let i = 1; i < n; i++) add(inner, new THREE.CylinderGeometry(0.004, 0.004, 0.09, 6).rotateX(PI / 2), mat('#e2c48e'), [i * len / n, 0.0, 0], 0, 1, { group: 'rtLad' + k });
    g.userData.inner = inner; return g; });
  // ---------- Metalldach ----------
  M.roof = group(R, [cx, top, cz]);
  add(M.roof, boxB(w + 0.02, 0.008, d + 0.02), mat('#ffffff', { map: roofTex() }), [0, 0, 0], 0, 1, { group: 'rtRoof' });
  for (const [sx, sz, lw, ld] of [[0, -1, w + 0.03, 0.014], [0, 1, w + 0.03, 0.014], [-1, 0, 0.014, d + 0.03], [1, 0, 0.014, d + 0.03]]) add(M.roof, boxB(lw, 0.022, ld), mat('#8a929c'), [sx * (w / 2 + 0.008), -0.012, sz * (d / 2 + 0.008)], 0, 1, { group: 'rtRoofF' });
  // ---------- Trinkflasche (rechte Wand außen, Nippel innen) + Napf ----------
  M.bottle = group(R, [x1 + 0.03, 0.62, -2.18]);
  add(M.bottle, new THREE.CylinderGeometry(0.028, 0.028, 0.18, 16).translate(0, 0.09, 0), new THREE.MeshLambertMaterial({ color: '#cfe8f6', transparent: true, opacity: 0.8 }), [0, 0, 0], 0, 1, { group: 'rtBot' });
  add(M.bottle, new THREE.CylinderGeometry(0.029, 0.029, 0.03, 16).translate(0, 0.015, 0), mat('#4f8fc0'), [0, -0.01, 0], 0, 1, { group: 'rtBotC' });
  add(M.bottle, new THREE.CylinderGeometry(0.004, 0.004, 0.07, 8).rotateZ(PI / 2).translate(-0.035, 0, 0), mat('#c9ccd2'), [0, -0.005, 0], [0, 0, -0.5], 1, { group: 'rtBotN' });
  M.bowl = group(R, [BOWL.x, fy, BOWL.z]);
  add(M.bowl, new THREE.CylinderGeometry(0.045, 0.036, 0.03, 18).translate(0, 0.015, 0), mat('#e46a4a'), [0, 0, 0], 0, 1, { group: 'rtBowl' });
  add(M.bowl, new THREE.CylinderGeometry(0.039, 0.039, 0.008, 18), mat('#c8a050'), [0, 0.026, 0], 0, 1, { group: 'rtFood' });
  { const r = rng(4); for (let i = 0; i < 8; i++) add(M.bowl, new THREE.SphereGeometry(0.006, 6, 5), mat(['#d9a050', '#8f5a32', '#e8c070'][i % 3]), [(r() - 0.5) * 0.05, 0.031, (r() - 0.5) * 0.05], 0, 1, { group: 'rtFood', cast: false }); }
  // ---------- Hängematten ----------
  const hamM = [mat('#ffffff', { map: stripeTex('#e2525a', '#f6efe6'), side: THREE.DoubleSide }), mat('#ffffff', { map: stripeTex('#4f8fc0', '#eef4f8'), side: THREE.DoubleSide })];
  M.ham = HAMK.map((h, k) => { const e = ET[k]; const g = group(R, [h.x, e.y - ETT, h.z]); const hangY = h.y + HAM_SAG - (e.y - ETT);   // Aufhängehöhe relativ zum Brett-Unterrand (negativ)
    const cloth = group(g, [0, hangY, 0]); add(cloth, hammockGeo(h.w, h.d, HAM_SAG), hamM[k], [0, 0, 0], 0, 1, { group: 'rtHam' + k });
    add(cloth, hammockGeo(h.w, h.d, HAM_SAG).translate(0, -0.004, 0), hamM[k], [0, 0, 0], 0, 1, { group: 'rtHam' + k });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const L = -hangY; add(g, new THREE.CylinderGeometry(0.0018, 0.0018, L, 5).translate(0, -L / 2, 0), mat('#e9e2d4'), [sx * h.w / 2, 0, sz * h.d / 2], 0, 1, { group: 'rtHamC' + k, cast: false });
      add(g, new THREE.SphereGeometry(0.005, 8, 6), mat('#c9a43a'), [sx * h.w / 2, -0.002, sz * h.d / 2], 0, 1, { group: 'rtHamC' + k, cast: false }); }
    g.userData.cloth = cloth; return g; });
  // ---------- Buddelkiste ----------
  { const D = DIG, dw = D.x1 - D.x0, dd = D.z1 - D.z0; M.dig = {};
    M.dig.box = group(R, [(D.x0 + D.x1) / 2, fy, (D.z0 + D.z1) / 2]);
    add(M.dig.box, boxB(dw, 0.008, dd), plank, [0, 0, 0], 0, 1, { group: 'rtDig' });
    for (const [sx, sz, lw, ld] of [[0, -1, dw, 0.012], [0, 1, dw, 0.012], [-1, 0, 0.012, dd - 0.024], [1, 0, 0.012, dd - 0.024]]) add(M.dig.box, boxB(lw, D.h, ld), plank, [sx * (dw / 2 - 0.006), 0, sz * (dd / 2 - 0.006)], 0, 1, { group: 'rtDig' });
    M.dig.soil = group(R, [(D.x0 + D.x1) / 2, fy + 0.008, (D.z0 + D.z1) / 2]); add(M.dig.soil, boxB(dw - 0.026, D.h - 0.022, dd - 0.026), mat('#ffffff', { map: soilTex() }), [0, 0, 0], 0, 1, { group: 'rtSoil' });
    M.dig.treats = group(R, [(D.x0 + D.x1) / 2, fy + D.h - 0.012, (D.z0 + D.z1) / 2]);
    { const r = rng(19); for (let i = 0; i < 9; i++) { const c = ['#e85a5a', '#f4c430', '#7ed957', '#ff9f43', '#f2e4c2'][i % 5]; add(M.dig.treats, i % 2 ? new THREE.SphereGeometry(0.008, 8, 6) : new THREE.BoxGeometry(0.012, 0.008, 0.012), mat(c), [(r() - 0.5) * (dw - 0.06), 0.004 + r() * 0.002, (r() - 0.5) * (dd - 0.06)], [0, r() * 3, 0], 1, { group: 'rtTreat', cast: false }); } } }
  // ---------- dicke Nage-Äste ----------
  const bark = mat('#ffffff', { map: barkTex() });
  M.branches = [];
  { const g = group(R, [-0.53, fy + 0.025, -2.12], [0, 0.3, 0]); add(g, new THREE.CylinderGeometry(0.022, 0.026, 0.3, 12).rotateZ(PI / 2), bark, [0, 0, 0], 0, 1, { group: 'rtBr0' });
    add(g, new THREE.CylinderGeometry(0.012, 0.016, 0.1, 10).rotateZ(PI / 2 - 0.7), bark, [0.07, 0.03, 0.0], 0, 1, { group: 'rtBr0' });
    for (const s of [-1, 1]) add(g, new THREE.CircleGeometry(0.024, 14).rotateY(s * PI / 2), mat('#e2c48e'), [s * 0.1505, 0, 0], 0, 1, { group: 'rtBr0e', cast: false }); M.branches.push(g); }
  { const g = group(R, [-0.3, ET[1].y + 0.022, -2.46], [0, -0.06, 0]); add(g, new THREE.CylinderGeometry(0.02, 0.024, 0.34, 12).rotateZ(PI / 2), bark, [0, 0, 0], 0, 1, { group: 'rtBr1' });
    for (const s of [-1, 1]) add(g, new THREE.CircleGeometry(0.022, 14).rotateY(s * PI / 2), mat('#e2c48e'), [s * 0.1705, 0, 0], 0, 1, { group: 'rtBr1e', cast: false }); M.branches.push(g); }
  // Nagespuren am ersten Ast (hellere Kerben), ab „bites“
  M.bitesG = group(M.branches[0]); { const r = rng(23); for (let i = 0; i < 7; i++) add(M.bitesG, new THREE.SphereGeometry(1, 8, 6), mat('#f0d6a4'), [-0.1 + i * 0.03, 0.012 + r() * 0.006, 0.014], 0, [0.008, 0.005, 0.006], { group: 'rtBite', cast: false }); }
  // ---------- Kabel + Steckdosenleiste + Metallrohr ----------
  const cur = new THREE.CatmullRomCurve3(CABLE.map(p => new THREE.Vector3(...p)));
  M.cableCurve = cur;
  add(R, new THREE.TubeGeometry(cur, 60, 0.0045, 8), mat('#2a2d33'), [0, 0, 0], 0, 1, { group: 'rtCable' });
  { const g = group(R, [STRIP.x, 0.004, STRIP.z], [0, 0.18, 0]); add(g, boxB(0.2, 0.036, 0.055), mat('#f4f3ef'), [0, 0, 0], 0, 1, { group: 'rtStrip' });
    for (let i = 0; i < 4; i++) { add(g, new THREE.CylinderGeometry(0.014, 0.014, 0.004, 14), mat('#e2e0da'), [-0.07 + i * 0.047, 0.037, 0], 0, 1, { group: 'rtStripS', cast: false });
      for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(0.0025, 0.0025, 0.003, 6), mat('#3a3d44'), [-0.07 + i * 0.047 + s * 0.006, 0.039, 0], 0, 1, { group: 'rtStripH', cast: false }); }
    add(g, boxB(0.018, 0.012, 0.022), mat('#e24a3a'), [-0.11, 0.012, 0], 0, 1, { group: 'rtStripSw' });
    // Stecker der Lampe
    add(g, boxB(0.03, 0.03, 0.034), mat('#2a2d33'), [0.071, 0.034, 0], 0, 1, { group: 'rtPlug' });
    // Zuleitung nach hinten unter den Bartagamen-Schrank
    const c2 = new THREE.CatmullRomCurve3([[0.1, 0.012, 0], [0.16, 0.008, -0.02], [0.2, 0.008, -0.07]].map(p => new THREE.Vector3(...p)));
    add(g, new THREE.TubeGeometry(c2, 12, 0.004, 6), mat('#f4f3ef'), [0, 0, 0], 0, 1, { group: 'rtStripC' }); }
  // Metallrohr (Kabelschutz): Spiral-Segmente, die Stück für Stück über das Kabel klicken
  M.sleeve = []; { const n = 22, sm = mat('#b7bec6'), sm2 = mat('#8f979f');
    for (let i = 0; i < n; i++) { const u0 = 0.05 + 0.93 * i / n, u1 = 0.05 + 0.93 * (i + 1) / n, p0 = cur.getPointAt(u0), p1 = cur.getPointAt(u1), mid = p0.clone().add(p1).multiplyScalar(0.5), L = p0.distanceTo(p1);
      const g = group(R, [mid.x, mid.y, mid.z]); const dir = p1.clone().sub(p0).normalize(); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      add(g, new THREE.CylinderGeometry(0.0095, 0.0095, L * 0.92, 12, 1, true), sm, [0, 0, 0], 0, 1, { group: 'rtSleeve' });
      add(g, new THREE.TorusGeometry(0.0098, 0.0016, 6, 14).rotateX(PI / 2), sm2, [0, L * 0.45, 0], 0, 1, { group: 'rtSleeve', cast: false });
      g.userData.u = i / n; M.sleeve.push(g); } }
  // Nage-Krümel (Kabelmantel/Holz)
  M.crumbs = []; { const r = rng(31); for (let i = 0; i < 14; i++) { const m = add(R, new THREE.BoxGeometry(0.006, 0.002, 0.004), mat(i % 2 ? '#e2c48e' : '#c9a06a'), [0, -10, 0], 0, 1, { group: 'rtCrumb', cast: false }); m.userData = { a: r() * PI * 2, v: 0.4 + r() * 0.6, d: r(), s: r() }; M.crumbs.push(m); } }
  // Erdkrümel beim Buddeln
  M.dirt = []; { const r = rng(37); for (let i = 0; i < 14; i++) { const m = add(R, new THREE.SphereGeometry(0.005, 6, 4), mat(i % 2 ? '#6a4a30' : '#7c5a3a'), [0, -10, 0], 0, 1, { group: 'rtDirt', cast: false }); m.userData = { a: r() * PI * 2, v: 0.4 + r() * 0.6, d: r(), s: r() }; M.dirt.push(m); } }
}

const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const dropY = (m, k, h) => { m.visible = k > 0.02; m.userData.y0 ??= m.position.y; m.position.y = m.userData.y0 + (1 - smooth(k)) * h; };
const popS = (m, k) => { m.visible = k > 0.02; m.scale.setScalar(pop(k)); };
// g: Bau-Zustand, fx: { chewAt:[x,y,z], chewT, digAt, digT }
export function applyRatTurm(O, g, fx = {}) {
  const M = O.rt;
  M.cab.base.visible = g.cab.base > 0.02; M.cab.base.scale.set(pop(g.cab.base), 1, pop(g.cab.base));
  M.cab.walls.forEach((m, k) => sy(m, g.cab.walls[k])); dropY(M.cab.top, g.cab.top, 0.3);
  M.tray.visible = g.tray > 0.02; M.tray.scale.set(pop(g.tray), 1, pop(g.tray));
  M.bed.visible = g.bed > 0.02; M.bed.scale.y = Math.max(0.001, smooth(g.bed));
  M.posts.forEach((m, k) => sy(m, g.posts[k])); M.grids.forEach((m, k) => sy(m, g.grids[k]));
  M.et.forEach((m, k) => { const u = g.et[k]; m.visible = u > 0.02; m.position.x = m.userData.x0 + (1 - easeOutBack(clamp01(u))) * (k ? 0.6 : -0.6); });
  M.lad.forEach((m, k) => { const u = g.lad[k]; m.visible = u > 0.02; m.userData.inner.scale.set(Math.max(0.001, smooth(u)), 1, 1); });
  dropY(M.roof, g.roof, 0.45);
  popS(M.bottle, g.bottle); popS(M.bowl, g.bowl);
  M.ham.forEach((m, k) => { const u = g.ham[k]; m.visible = u > 0.02; m.scale.set(1, Math.max(0.001, smooth(clamp01(u * 1.6))), 1); m.userData.cloth.scale.set(pop(clamp01(u * 1.4 - 0.3)), 1, pop(clamp01(u * 1.4 - 0.3))); });
  { const D = g.dig; M.dig.box.visible = D.box > 0.02; M.dig.box.scale.set(pop(D.box), Math.max(0.001, smooth(D.box)), pop(D.box));
    M.dig.soil.visible = D.soil > 0.02; M.dig.soil.scale.y = Math.max(0.001, smooth(D.soil)); popS(M.dig.treats, D.treats); }
  M.branches.forEach((m, k) => dropY(m, g.branches[k], 0.35)); M.bitesG.visible = g.bites > 0.5;
  M.sleeve.forEach((m) => { const u = clamp01((g.sleeve - m.userData.u * 0.8) * 5); m.visible = u > 0.02; m.scale.setScalar(pop(u)); });
  const spray = (arr, T0, at, up) => arr.forEach(m => { const d = m.userData; if (!(T0 >= 0) || !at) { m.visible = false; return; } const ph = (T0 * 1.5 * d.v + d.d) % 1;
    m.visible = true; m.position.set(at[0] + Math.cos(d.a) * (0.01 + ph * 0.06), Math.max(at[3] ?? 0.004, at[1] + Math.sin(ph * PI) * up * d.v), at[2] + Math.sin(d.a) * (0.01 + ph * 0.06)); m.rotation.set(ph * 9 + d.s * 5, d.a, ph * 7); });
  spray(M.crumbs, fx.chewT, fx.chewAt, 0.03); spray(M.dirt, fx.digT, fx.digAt, 0.07);
}
