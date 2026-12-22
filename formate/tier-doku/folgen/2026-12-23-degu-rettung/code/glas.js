// Tier-Doku Rettungs-Reihe #5 – Degu: Glasgehege auf einem Metall-Unterschrank (rechts im Zimmer, weit weg vom Schlangenhaus), Raum-Koordinaten.
// Vorderseite = x0 (zeigt zur Raummitte, Richtung -x), lange Achse entlang z. Boden, Glaswände (unten fest, oben 2 Schiebetüren mit Schloss),
// Gitterdach, tiefe Erde mit echten Tunneln hinter der Frontscheibe (Höhlen in der Geometrie), Sandbad, Kräuterraufe, Laufrad,
// dazu das angenagte Holzhäuschen vom Anfang. Ab Folge 6 ist alles fertig da (Bau-Werte = 1).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const DG = { x0: 0.82, x1: 1.4, z0: -1.4, z1: -0.08, cab: 0.5, h: 0.62, t: 0.012 };
DG.cx = (DG.x0 + DG.x1) / 2; DG.cz = (DG.z0 + DG.z1) / 2;
DG.fy = DG.cab + 0.022;                  // Boden innen
DG.soil = 0.22; DG.sy = DG.fy + DG.soil; // Erd-Oberkante
DG.top = DG.cab + DG.h;                  // Oberkante Glas
DG.low = 0.27;                           // fester Glasstreifen unten (deckt die Erde)
DG.tx = 0.105;                           // Tunneltiefe hinter der Scheibe
export const SAND = { x: DG.cx + 0.02, z: DG.z0 + 0.19, r: 0.12 };
export const WHEEL = { x: DG.cx + 0.02, z: DG.z1 - 0.21, r: 0.155, w: 0.105 };
export const RAUFE = { x: DG.x1 - 0.03, z: DG.z0 + 0.5, w: 0.28 };
export const HUT = { x: 0.62, z: 0.5 };                        // Holzhäuschen am Anfang (vor dem Landeplatz)
// Tunnel-Mittellinie in (z, y-Offset über dem Glasboden, halbe Höhe): Eingang oben bei z≈-1.06, runter, quer, Nestkammer, hoch zum zweiten Ausgang
export const TUN = [[-1.09, 0.25, 0.05], [-1.02, 0.18, 0.05], [-0.93, 0.115, 0.05], [-0.8, 0.075, 0.05], [-0.66, 0.068, 0.05], [-0.54, 0.075, 0.05], [-0.45, 0.085, 0.064], [-0.37, 0.09, 0.066], [-0.29, 0.11, 0.052], [-0.23, 0.17, 0.05], [-0.18, 0.25, 0.05]];
export const tunAt = u => { const n = TUN.length - 1, f = Math.max(0, Math.min(n - 1e-6, u * n)), i = Math.floor(f), a = TUN[i], b = TUN[i + 1], k = f - i; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };

const soilTex = (seed = 31, base = '#7a5434') => canvasTex(512, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 4200; i++) { g.fillStyle = ['#6a4628', '#8a6240', '#5e3e22', '#93694a'][i % 4]; g.beginPath(); g.arc(r() * W, r() * H, 1.5 + r() * 3.5, 0, 7); g.fill(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = ['#c9b07a', '#a8a29a', '#d8c79a'][i % 3]; g.beginPath(); g.ellipse(r() * W, r() * H, 3 + r() * 5, 2 + r() * 3, r() * 3, 0, 7); g.fill(); } }, [1.5, 1.5]);
const sandTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#ecdcb4'; g.fillRect(0, 0, W, H); const r = rng(61); for (let i = 0; i < 3000; i++) { g.fillStyle = ['#e0cc9c', '#f6ead0', '#d8c290'][i % 3]; g.fillRect(r() * W, r() * H, 2, 2); } });
const hayTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#c9b35c'; g.fillRect(0, 0, W, H); const r = rng(51);
  for (let i = 0; i < 2400; i++) { g.strokeStyle = ['#e3cf7a', '#a8943e', '#d8c26a', '#9fae58', '#efe09a'][i % 5]; g.lineWidth = 2 + r() * 2; const x = r() * W, y = r() * H, a = r() * PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 28, y + Math.sin(a) * 28); g.stroke(); } });
const woodTex = (c1 = '#e3c08e', seed = 3) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = 'rgba(150,100,55,0.18)'; g.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 2); g.stroke(); } });

export function buildGlas(R, O) {
  const { x0, x1, z0, z1, cab, h, t, cx, cz, fy } = DG, w = x1 - x0, d = z1 - z0;
  const D = O.dg = {};
  const metal = mat('#9aa3ad'), metalD = mat('#5d6470'), alu = mat('#c9ced6'), cabM = mat('#e6e9ee'), cabD = mat('#d3d8df');
  const glassM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const streakM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  // --- Unterschrank (Metall, hellgrau, 3 Türen nach -x) --------------------------------------------------------------
  D.cab = group(R, [cx, 0, cz]);
  add(D.cab, boxB(w + 0.02, 0.06, d + 0.02), metalD, [0, 0, 0], 0, 1, { group: 'dgSock' });
  add(D.cab, boxB(w + 0.02, cab - 0.06, d + 0.02), cabM, [0, 0.06, 0], 0, 1, { group: 'dgCab' });
  for (let k = 0; k < 3; k++) { const dz = -d / 2 + 0.02 + (k + 0.5) * (d - 0.04) / 3; add(D.cab, boxB(0.012, cab - 0.13, (d - 0.04) / 3 - 0.02), cabD, [-w / 2 - 0.016, 0.09, dz], 0, 1, { group: 'dgCabD' + k });
    add(D.cab, boxB(0.012, 0.1, 0.014), metalD, [-w / 2 - 0.028, cab * 0.55, dz + ((d - 0.04) / 3) * 0.32], 0, 1, { group: 'dgCabG' + k }); }
  // --- Boden (Bodenwanne aus Metall) ---------------------------------------------------------------------------------
  D.floor = group(R, [cx, cab, cz]); add(D.floor, boxB(w, 0.022, d), metal, [0, 0, 0], 0, 1, { group: 'dgFloor' });
  // --- Eckpfosten (Alu) ------------------------------------------------------------------------------------------------
  D.posts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z], k) => add(R, boxB(0.018, h - 0.02, 0.018), alu, [x + (x < cx ? 0.009 : -0.009), cab + 0.02, z + (k === 4 ? 0 : (z < cz ? 0.009 : -0.009))], 0, 1, { group: 'dgPost' + k }));
  // --- Glaswände: hinten (x1), zwei Seiten (z0, z1), vorne unten fester Streifen ----------------------------------------
  const pane = (pw, ph, axis) => new THREE.PlaneGeometry(pw, ph).translate(0, ph / 2, 0).rotateY(axis === 'x' ? PI / 2 : 0);
  const streaks = (g, pw, ph, axis, seed) => { const r = rng(seed); for (const [o, ww] of [[-0.3, 0.04], [-0.22, 0.014], [0.25, 0.03]]) { const m = add(g, new THREE.PlaneGeometry(ww * (0.8 + r() * 0.4), ph * 0.6).rotateZ(0.4).translate(o * pw, ph * 0.5, 0).rotateY(axis === 'x' ? PI / 2 : 0), streakM, [axis === 'x' ? -0.002 : 0, 0, axis === 'x' ? 0 : 0.002], 0, 1, { group: 'dgGlS', cast: false, noPass: true }); } };
  D.walls = [];
  const mk = (px, pz, pw, ph, axis, k, y0 = fy - 0.02) => { const g = group(R, [px, y0, pz]); add(g, pane(pw, ph, axis), glassM, [0, 0, 0], 0, 1, { group: 'dgGl' + k, cast: false, noPass: true }); streaks(g, pw, ph, axis, 5 + k);
    add(g, new THREE.BoxGeometry(axis === 'x' ? 0.016 : pw, 0.016, axis === 'x' ? pw : 0.016).translate(0, ph - 0.008, 0), alu, [0, 0, 0], 0, 1, { group: 'dgRail' + k });   // Abschlussleiste oben
    D.walls.push(g); return g; };
  mk(x1 - t / 2, cz, d - 0.02, h - 0.02, 'x', 0); mk(cx, z0 + t / 2, w - 0.02, h - 0.02 + 0.004, 'z', 1); mk(cx, z1 - t / 2, w - 0.02, h - 0.02 + 0.006, 'z', 2);
  mk(x0 + t / 2, cz, d - 0.02, DG.low, 'x', 3);
  // vorne: Führungsschiene + 2 Schiebetüren (fahren von den Seiten ein)
  D.rail = add(R, boxB(0.03, 0.016, d), alu, [x0 + 0.012, fy - 0.02 + DG.low - 0.002, cz], 0, 1, { group: 'dgFRail' });
  D.doors = [-1, 1].map((s, k) => { const dh = h - 0.02 - DG.low - 0.016, dw = d / 2 + 0.02; const g = group(R, [x0 + 0.006 + k * 0.01, fy - 0.02 + DG.low + 0.014, cz + s * d / 4]);
    add(g, pane(dw, dh, 'x'), glassM, [0, 0, 0], 0, 1, { group: 'dgDoorG' + k, cast: false, noPass: true }); streaks(g, dw, dh, 'x', 21 + k);
    for (const zz of [-dw / 2, dw / 2]) add(g, boxB(0.012, dh, 0.014), alu, [0, 0, zz], 0, 1, { group: 'dgDoorF' + k });
    add(g, boxB(0.006, 0.03, 0.02), alu, [-0.005, dh * 0.45, -s * (dw / 2 - 0.04)], 0, 1, { group: 'dgDoorH' + k });       // Griffmulde
    g.userData = { s, z0: cz + s * d / 4 }; return g; });
  // Schloss an den Schiebetüren (Mitte)
  D.lock = group(R, [x0 - 0.016, fy - 0.02 + DG.low + 0.2, cz]);
  add(D.lock, boxB(0.022, 0.05, 0.06), mat('#d9b04a'), [0, -0.05, 0], [0, PI / 2, 0], 1, { group: 'dgLockB' });
  add(D.lock, new THREE.TorusGeometry(0.02, 0.005, 8, 18, PI), mat('#c9ccd2'), [0, 0, 0], [0, PI / 2, 0], 1, { group: 'dgLockS' });
  add(D.lock, new THREE.CircleGeometry(0.007, 12), mat('#2f343c'), [-0.012, -0.028, 0], [0, -PI / 2, 0], 1, { group: 'dgLockK', cast: false, noPass: true });
  // --- Gitterdach (senkt sich) -------------------------------------------------------------------------------------------
  D.roof = group(R, [cx, DG.top, cz]);
  { const gs = []; const nX = Math.round(w / 0.03), nZ = Math.round(d / 0.03);
    for (let i = 1; i < nX; i++) { const g = new THREE.CylinderGeometry(0.0018, 0.0018, d - 0.02, 5).rotateX(PI / 2); g.translate(-w / 2 + i * w / nX, 0.004, 0); gs.push(g); }
    for (let j = 1; j < nZ; j++) { const g = new THREE.CylinderGeometry(0.0018, 0.0018, w - 0.02, 5).rotateZ(PI / 2); g.translate(0, 0.008, -d / 2 + j * d / nZ); gs.push(g); }
    add(D.roof, mergeGeometries(gs.map(g => g.toNonIndexed())), metalD, [0, 0, 0], 0, 1, { group: 'dgRoofB', cast: false });
    for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.012, w + 0.016, 0.024], [0, d / 2 - 0.012, w + 0.016, 0.024], [-w / 2 + 0.012, 0, 0.024, d - 0.024], [w / 2 - 0.012, 0, 0.024, d - 0.024]]) add(D.roof, boxB(sw, 0.014, sd), mat('#4a515c'), [px, 0, pz], 0, 1, { group: 'dgRoofF' }); }
  // --- Erde: Frontscheibe-Schicht mit echten Tunneln (Extrude mit Loch) + Rest-Erde dahinter ----------------------------
  // Shape-Koordinaten: sx = -(z - cz) (wegen rotateY(+PI/2)), sy = y über dem Glasboden
  const SM = mat('#ffffff', { map: soilTex() }), SMd = mat('#ffffff', { map: soilTex(33, '#3a2414'), color: '#7a6a60' }), SMt = mat('#ffffff', { map: soilTex(35, '#6e4a2c') });
  D.soil = group(R, [x0 + t + 0.002, fy, cz]);
  { const W2 = (d - 2 * t - 0.004) / 2, H = DG.soil;
    const s = new THREE.Shape(); s.moveTo(-W2, 0); s.lineTo(W2, 0); s.lineTo(W2, H);
    // Ausgang rechts (z≈-0.17) und links (z≈-1.07) als Kerben in der Oberkante, dazwischen der Tunnel als Band
    const P = TUN.map(([z, y, r]) => [-(z - cz), y, r]); // in Shape-Koordinaten
    const left = [], right = [];
    for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; if (ny < 0) { nx = -nx; ny = -ny; }
      left.push([P[i][0] + nx * P[i][2], P[i][1] + ny * P[i][2]]); right.push([P[i][0] - nx * P[i][2], P[i][1] - ny * P[i][2]]); }
    // P läuft von sx klein? (z=-1.07 -> sx = +0.33) nach sx = -0.57: Oberkante von rechts nach links mit zwei Kerben
    const pts = [...left.map(p => p)];                 // obere Kante des Bandes (von Eingang 1 zu Eingang 2)
    const bot = [...right].reverse();
    // Umriss im Uhrzeigersinn: unten links -> unten rechts -> oben rechts -> Kerbe 1 -> Band unten ... -> Kerbe 2 -> oben links
    const s2 = new THREE.Shape(); s2.moveTo(-W2, 0); s2.lineTo(W2, 0); s2.lineTo(W2, H);
    // Eingang 1 liegt bei P[0] (sx>0): rechte Kerbe-Kante = right[0] / left[0] (größeres sx zuerst)
    const e1 = [left[0], right[0]].sort((p, q) => q[0] - p[0]);
    s2.lineTo(e1[0][0], H);
    const lower = right[0][0] > left[0][0] ? right : left, upper = lower === right ? left : right;
    lower.forEach(p => s2.lineTo(p[0], Math.min(H, p[1])));
    s2.lineTo(lower[lower.length - 1][0], H);
    s2.lineTo(-W2, H); s2.closePath();
    // Insel zwischen den beiden Ausgängen (Erde über dem Tunnel) als eigenes Stück
    const isl = new THREE.Shape(); isl.moveTo(upper[0][0], H); [...upper].forEach(p => isl.lineTo(p[0], Math.min(H, p[1]))); isl.lineTo(upper[upper.length - 1][0], H); isl.closePath();
    const ext = (sh) => { const g = new THREE.ExtrudeGeometry(sh, { depth: DG.tx, bevelEnabled: false, curveSegments: 4 }); g.rotateY(PI / 2); return g; };
    D.soilFront = add(D.soil, ext(s2), [SM, SMt], [0, 0, 0], 0, 1, { group: 'dgSoil', cast: false });
    D.soilIsl = add(D.soil, ext(isl), [SM, SMt], [0, 0, 0], 0, 1, { group: 'dgSoil', cast: false });
    // Rest-Erde dahinter (Tunnel-Rückwand dunkler, Nest mit Heu)
    const bd = x1 - t - 0.002 - (x0 + t + 0.002) - DG.tx;
    add(D.soil, boxB(bd, H, 2 * W2), [SM, SMd, SM, SM, SM, SM], [DG.tx + bd / 2, 0, 0], 0, 1, { group: 'dgSoilB', cast: false });
    // Tunnelboden etwas heller (Sand) – dünne Streifen auf der Unterkante
    const nest = TUN[7]; add(D.soil, new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI / 2), new THREE.MeshLambertMaterial({ map: hayTex() }), [DG.tx * 0.5, nest[1] - nest[2] + 0.004, nest[0] - cz], 0, [DG.tx * 0.45, 0.022, 0.05], { group: 'dgNest', cast: false });
    // Erdoberfläche: kleine Hügel an den Ausgängen
    D.mounds = [TUN[0], TUN[TUN.length - 1]].map(([z], k) => add(D.soil, new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2), SM, [DG.tx + 0.06, H - 0.004, (z - cz) + (k ? 0.03 : -0.03)], 0, [0.06, 0.025, 0.05], { group: 'dgMound' + k, cast: false }));
  }
  // Tunnel-Füllstücke (verschwinden der Reihe nach = Degu gräbt)
  D.clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), DG.sy); const SMf = mat('#ffffff', { map: SM.map, clippingPlanes: [D.clip] });
  D.fill = []; for (let i = 0; i < TUN.length - 1; i++) { const a = TUN[i], b = TUN[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.03, rr = Math.max(a[2], b[2]) + 0.006;
    const g = group(D.soil, [0, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2 - cz]);
    add(g, new THREE.BoxGeometry(DG.tx - 0.002, 2 * rr, len).translate(DG.tx / 2, 0, 0), SMf, [0, 0, 0], 0, 1, { group: 'dgFill', cast: false });
    g.rotation.x = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    D.fill.push(g); }
  // --- Sandbad: Keramikschale mit Chinchillasand ------------------------------------------------------------------------
  D.sand = group(R, [SAND.x, DG.sy, SAND.z]);
  add(D.sand, new THREE.CylinderGeometry(SAND.r, SAND.r - 0.02, 0.07, 36, 1, true).translate(0, 0.035, 0), new THREE.MeshLambertMaterial({ color: '#3f8fb0', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'dgSand' });
  add(D.sand, new THREE.TorusGeometry(SAND.r, 0.008, 8, 36).rotateX(PI / 2), mat('#5aa6c8'), [0, 0.07, 0], 0, 1, { group: 'dgSandR' });
  add(D.sand, new THREE.CylinderGeometry(SAND.r - 0.02, SAND.r - 0.02, 0.006, 36), mat('#3f8fb0'), [0, 0.003, 0], 0, 1, { group: 'dgSandB' });
  D.sandFill = add(D.sand, new THREE.CylinderGeometry(SAND.r - 0.006, SAND.r - 0.018, 1, 36).translate(0, 0.5, 0), mat('#ffffff', { map: sandTex() }), [0, 0.006, 0], 0, [1, 0.045, 1], { group: 'dgSandF', cast: false });
  D.dust = []; for (let k = 0; k < 14; k++) { const m = add(R, new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#f4ead0', transparent: true, opacity: 0, depthWrite: false }), [0, -50, 0], 0, 0.02, { group: 'dgDust', cast: false, noPass: true }); m.userData.noPass = true; D.dust.push(m); }
  D.grains = []; { const r = rng(71); for (let k = 0; k < 20; k++) { const m = add(R, new THREE.SphereGeometry(1, 6, 4), mat('#e8d6a8'), [0, -50, 0], 0, 0.004 + r() * 0.003, { group: 'dgGrain', cast: false }); m.userData = { a: r() * PI * 2, v: 0.5 + r() * 0.6, d: r() }; D.grains.push(m); } }
  // --- Kräuterraufe an der Rückscheibe: Metallkorb, Heu + Kräuter --------------------------------------------------------
  D.raufe = {}; { const y0 = DG.sy + 0.07, rw = RAUFE.w;
    D.raufe.frame = group(R, [RAUFE.x, y0, RAUFE.z]);
    { const gs = []; for (let i = 0; i < 9; i++) { const z = -rw / 2 + i * rw / 8; const a = new THREE.Vector3(-0.005, 0, z), b = new THREE.Vector3(-0.1, 0.16, z); const L = a.distanceTo(b);
        const g = new THREE.CylinderGeometry(0.0022, 0.0022, L, 6); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z); gs.push(g); }
      for (const [yy, xx] of [[0.0, -0.006], [0.08, -0.053], [0.16, -0.1]]) { const g = new THREE.CylinderGeometry(0.003, 0.003, rw + 0.01, 6).rotateX(PI / 2); g.translate(xx, yy, 0); gs.push(g); }
      for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-0.1, 0.16); sh.lineTo(0, 0.16); sh.closePath(); const g = new THREE.ShapeGeometry(sh); g.translate(0, 0, s * rw / 2); gs.push(g.toNonIndexed()); }
      add(D.raufe.frame, mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g)), new THREE.MeshLambertMaterial({ color: '#7a828e', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'dgRaufe', cast: false });
      add(D.raufe.frame, boxB(0.012, 0.03, rw + 0.03), metalD, [-0.004, 0.15, 0], 0, 1, { group: 'dgRaufeH' }); }
    D.raufe.fill = group(R, [RAUFE.x - 0.004, y0, RAUFE.z]);
    { const hs = new THREE.Shape(); hs.moveTo(0, 0.006); hs.lineTo(-0.05, 0.07); hs.lineTo(-0.085, 0.145); hs.lineTo(0, 0.15); hs.closePath();
      const hg = new THREE.ExtrudeGeometry(hs, { depth: rw - 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }); hg.translate(0, 0, -(rw - 0.02) / 2);
      add(D.raufe.fill, hg, new THREE.MeshLambertMaterial({ map: hayTex() }), [0, 0, 0], 0, 1, { group: 'dgRaufeF', cast: false }); }
    // Kräuter (Petersilie/Löwenzahn-Blätter + Gänseblümchen) stecken oben im Heu
    D.herbs = []; { const r = rng(91); for (let k = 0; k < 9; k++) { const g = group(R, [RAUFE.x - 0.05 - r() * 0.03, y0 + 0.13 + r() * 0.03, RAUFE.z - rw / 2 + 0.03 + k * (rw - 0.06) / 8], [r() - 0.5, r() * 3, 0.3 + r() * 0.4]);
        add(g, new THREE.CylinderGeometry(0.0012, 0.0012, 0.05, 4).translate(0, 0.025, 0), mat('#5f8a34'), [0, 0, 0], 0, 1, { group: 'dgHerb' + k, cast: false });
        if (k % 3 === 2) { add(g, new THREE.CylinderGeometry(0.008, 0.008, 0.002, 10), mat('#ffffff'), [0, 0.05, 0], 0, 1, { group: 'dgHerb' + k, cast: false }); add(g, new THREE.SphereGeometry(0.0035, 8, 6), mat('#ffd23a'), [0, 0.052, 0], 0, 1, { group: 'dgHerb' + k, cast: false }); }
        else for (let l = 0; l < 3; l++) add(g, new THREE.SphereGeometry(1, 8, 6), mat(['#5f9a3a', '#78b04a', '#4f8a32'][l]), [Math.cos(l * 2.1) * 0.01, 0.045 + l * 0.006, Math.sin(l * 2.1) * 0.01], [0, l * 2, 0.4], [0.012, 0.003, 0.007], { group: 'dgHerb' + k, cast: false });
        D.herbs.push(g); } } }
  // --- Laufrad: Metall-Standfuß, geschlossene Lauffläche (Scheibe hinten + Ring), Achse entlang x -------------------------
  D.wheel = {}; { const { x, z, r, w: ww } = WHEEL, cyW = DG.sy + r + 0.035;
    D.wheel.stand = group(R, [x + ww / 2 + 0.014, DG.sy, z]);
    add(D.wheel.stand, boxB(0.03, 0.012, 0.16), metalD, [0, 0, 0], 0, 1, { group: 'dgWhStand' });
    add(D.wheel.stand, boxB(0.016, r + 0.035, 0.03), metalD, [0, 0.01, 0], 0, 1, { group: 'dgWhStand' });
    D.wheel.rot = group(R, [x, cyW, z]); D.wheel.spin = group(D.wheel.rot);
    const wm = new THREE.MeshLambertMaterial({ color: '#e05a4e', side: THREE.DoubleSide }), wm2 = mat('#c84a40');
    add(D.wheel.spin, new THREE.CylinderGeometry(r, r, ww, 48, 1, true).rotateZ(PI / 2), wm, [0, 0, 0], 0, 1, { group: 'dgWhRing' });              // geschlossene Lauffläche
    add(D.wheel.spin, new THREE.CylinderGeometry(r + 0.006, r + 0.006, 0.01, 48).rotateZ(PI / 2), wm2, [ww / 2, 0, 0], 0, 1, { group: 'dgWhBack' });   // Rückwand (Seite zur Rückscheibe)
    add(D.wheel.spin, new THREE.TorusGeometry(r + 0.002, 0.006, 8, 48).rotateY(PI / 2), wm2, [-ww / 2, 0, 0], 0, 1, { group: 'dgWhLip' });
    // Rillen innen (Lauffläche) als dünne Ringe, damit man das Drehen sieht
    for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; add(D.wheel.spin, new THREE.BoxGeometry(ww - 0.01, 0.004, 0.012), mat('#f2a38a'), [0, Math.cos(a) * (r - 0.003), Math.sin(a) * (r - 0.003)], [a, 0, 0], 1, { group: 'dgWhRib', cast: false }); }
    add(D.wheel.spin, new THREE.CylinderGeometry(0.02, 0.02, 0.012, 20).rotateZ(PI / 2), mat('#f4ead2'), [ww / 2 - 0.01, 0, 0], 0, 1, { group: 'dgWhHub' });
    D.wheel.cy = cyW; }
  // --- Wasserflasche an der Seitenscheibe (z1) ---------------------------------------------------------------------------
  D.bottle = group(R, [cx - 0.08, DG.sy + 0.1, z1 - t - 0.025]);
  add(D.bottle, new THREE.CylinderGeometry(0.025, 0.025, 0.16, 18).translate(0, 0.08, 0), new THREE.MeshLambertMaterial({ color: '#bfe6f5', transparent: true, opacity: 0.7 }), [0, 0, 0], 0, 1, { group: 'dgBot' });
  add(D.bottle, new THREE.CylinderGeometry(0.026, 0.026, 0.03, 18).translate(0, 0.015, 0), mat('#3f8fb0'), [0, -0.005, 0], 0, 1, { group: 'dgBotC' });
  add(D.bottle, new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8), metal, [0, -0.03, -0.01], [-0.4, 0, 0], 1, { group: 'dgBotN' });
  // --- angenagtes Holzhäuschen + Plastik-Häuschen vom Anfang (auf dem Boden vor dem Landeplatz) --------------------------
  D.hut = group(R, [HUT.x, 0, HUT.z]);
  { const hm = mat('#ffffff', { map: woodTex('#e8c896', 9) }), hw = 0.28, hd = 0.2, hh = 0.17, th = 0.014;
    const front = (() => { const s = new THREE.Shape(); s.moveTo(-hw / 2, 0); s.lineTo(hw / 2, 0); s.lineTo(hw / 2, hh); s.lineTo(0, hh + 0.06); s.lineTo(-hw / 2, hh); s.closePath();
      const p = new THREE.Path(); p.absarc(0, 0.055, 0.035, 0, PI * 2, true); s.holes.push(p); return new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 16 }); })();
    add(D.hut, front, hm, [0, 0.004, hd / 2 - th], 0, 1, { group: 'hutF' });
    add(D.hut, front.clone(), hm, [0, 0.004, -hd / 2], 0, 1, { group: 'hutB' });
    for (const s of [-1, 1]) add(D.hut, boxB(th, hh, hd - 2 * th), hm, [s * (hw / 2 - th / 2), 0.004, 0], 0, 1, { group: 'hutS' + s });
    for (const s of [-1, 1]) add(D.hut, boxB(Math.hypot(hw / 2, 0.06) + 0.02, 0.012, hd + 0.03), mat('#ffffff', { map: woodTex('#b98a55', 12) }), [s * hw / 4, 0.004 + hh + 0.03, 0], [0, 0, -s * Math.atan2(0.06, hw / 2)], 1, { group: 'hutR' + s });
    // Nagespuren: dunkle Kerben, wachsen
    D.bites = [[0.03, 0.06, 0.0, 0.03], [0.055, 0.11, 0.4, 0.024], [0.0, 0.025, 0.8, 0.022]].map(([z, y, rr, s], k) => add(D.hut, new THREE.CircleGeometry(s, 7), mat('#8a6238'), [-hw / 2 - 0.0015, 0.004 + y, z], [0, -PI / 2, rr], 1, { group: 'hutBite' + k, cast: false }));
    // Plastik-Häuschen daneben (rot), mit Nagerand
    D.plast = group(R, [HUT.x + 0.26, 0, HUT.z + 0.04]);
    add(D.plast, new THREE.SphereGeometry(0.085, 28, 14, 0, PI * 2, 0, PI / 2).scale(1, 1, 0.9), new THREE.MeshLambertMaterial({ color: '#4fb0e8', side: THREE.DoubleSide }), [0, 0.004, 0], 0, 1, { group: 'plast' });
    D.pBite = add(D.plast, new THREE.CircleGeometry(0.025, 7), mat('#2b6f9a'), [0.0, 0.04, 0.078], [-0.45, 0, 0], 1, { group: 'plastBite', cast: false }); }
  D.chips = []; { const r = rng(81); for (let k = 0; k < 22; k++) { const m = add(R, new THREE.BoxGeometry(0.012, 0.003, 0.005), mat(['#dcc283', '#f6e8c2', '#cdb070', '#4fb0e8'][k % 4]), [0, -50, 0], 0, 1, { group: 'dgChip', cast: false }); m.userData = { a: (r() - 0.5) * 1.8, v: 0.4 + r() * 0.5, d: r(), s: r() * 9 }; D.chips.push(m); } }
  return D;
}
