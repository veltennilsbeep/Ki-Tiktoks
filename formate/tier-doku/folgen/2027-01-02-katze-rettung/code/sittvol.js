// Tier-Doku Rettungs-Reihe #11 – Wellensittich: Sittich-Voliere rechts in der Raummitte (zwischen Meerschweinchen-Gehege und Frettchen-Zaun,
// in einer Reihe mit dem Degu-Glasgehege), Raum-Koordinaten. Weißer Unterschrank mit Türen, Sandwanne, Gitter als echte Stäbe,
// Tür zum Frettchen-Zaun hin (+x), Gitterdach. Innen: zwei Holz-Sitzstangen (werden angenagt), Napf + Wasserspender,
// Knabberbaum (Stamm + Naturäste + Blätter), Leiter, Pickstein. Oben auf dem Dach: Freiflug-Spielplatz mit Kolbenhirse.
// Abends: Sternen-Tuch über die Voliere. Ab Folge 12 alles fertig (SV_FERTIG).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng, smooth, easeOutBack, clamp01 } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const SV = { x0: 0.8, x1: 1.36, z0: 0.32, z1: 1.32, cab: 0.5, fy: 0.535, top: 1.45, bar: 0.026 };
SV.cx = (SV.x0 + SV.x1) / 2; SV.cz = (SV.z0 + SV.z1) / 2;
export const SDOOR = { z0: 0.72, z1: 1.02, y0: 0.74, y1: 1.06 };                      // Tür in der +x-Wand (schwingt nach außen, Scharnier bei z1)
export const PERCH = [{ z: 0.52, y: 0.9 }, { z: 1.16, y: 1.2 }];                       // Sitzstangen quer (entlang x), Radius 0,011
export const PR = 0.011;
export const TREE = { x: 1.08, z: 0.84, y0: SV.fy, y1: 1.33,                            // Knabberbaum: Stamm + 3 Äste (Ansatz-y, Richtung, Länge)
  br: [{ y: 0.78, a: -0.6, L: 0.22, e: 0.25 }, { y: 1.0, a: PI - 0.3, L: 0.2, e: 0.2 }, { y: 1.2, a: PI / 2 + 0.25, L: 0.2, e: 0.28 }] };
export const LADDER = { x: 1.2, za: 0.96, ya: SV.fy, zb: 1.15, yb: 1.2 };
export const STONE = { x: SV.x0 + 0.02, y: 1.02, z: 0.56 };                           // Pickstein an der −x-Wand
export const BOWLS = { seed: [0.95, 0.42], water: [SV.x1 - 0.03, 0.42] };
// Freiflug-Spielplatz auf dem Dach
export const PLAY = { x: SV.cx, z: 0.9, y0: SV.top + 0.012, bar: 1.66, w: 0.36, d: 0.24, hirse: [SV.cx + 0.1, 1.645, 0.9] };
export const SV_FERTIG = { cab: { base: 1, walls: [1, 1, 1, 1], top: 1 }, tray: 1, posts: [1, 1, 1, 1], grids: [1, 1, 1, 1], door: 1, doorOpen: 0, roof: 1, perch: [1, 1], cups: 1,
  bites: 0, tree: { trunk: 1, br: [1, 1, 1], leaves: 1 }, ladder: 1, stone: 1, play: { base: 1, posts: [1, 1], bar: 1, ladder: 1, hirse: 1, eaten: 0 }, cloth: 0, chipT: -1 };
export const SV_LEER = { cab: { base: 0, walls: [0, 0, 0, 0], top: 0 }, tray: 0, posts: [0, 0, 0, 0], grids: [0, 0, 0, 0], door: 0, doorOpen: 0, roof: 0, perch: [0, 0], cups: 0,
  bites: 0, tree: { trunk: 0, br: [0, 0, 0], leaves: 0 }, ladder: 0, stone: 0, play: { base: 0, posts: [0, 0], bar: 0, ladder: 0, hirse: 0, eaten: 0 }, cloth: 0, chipT: -1 };
export const inSV = p => p[0] > SV.x0 + 0.015 && p[0] < SV.x1 - 0.015 && p[2] > SV.z0 + 0.015 && p[2] < SV.z1 - 0.015 && p[1] > SV.fy && p[1] < SV.top;
export const brTip = k => { const b = TREE.br[k]; return [TREE.x + Math.cos(b.a) * b.L, b.y + Math.sin(b.e) * b.L, TREE.z + Math.sin(b.a) * b.L]; };
export const brAtS = (k, u) => { const b = TREE.br[k]; const L = b.L * u; return [TREE.x + Math.cos(b.a) * L, b.y + Math.sin(b.e) * L + 0.012, TREE.z + Math.sin(b.a) * L]; };
export const brYawS = k => -TREE.br[k].a;   // Vogel quer auf dem Ast (Blick senkrecht zum Ast)

const woodTex = (c1 = '#f4efe6', seed = 3, ln = 'rgba(150,120,90,0.12)') => canvasTex(512, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = ln; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 6, W * 0.7, y - 6, W, y + 2); g.stroke(); } });
const sandTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#e8d6ae'; g.fillRect(0, 0, W, H); const r = rng(6); for (let i = 0; i < 5000; i++) { g.fillStyle = ['#d9c39a', '#f2e4c2', '#cdb688', '#e2cc9e', '#bfa882'][i % 5]; g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 2); } }, [2, 3]);
const barkTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#8f6a42'; g.fillRect(0, 0, W, H); const r = rng(9);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#6e4e2c', '#a07a50', '#7c5a34', '#b08a5c'][i % 4]; g.fillRect(r() * W, r() * H, 2 + r() * 4, 14 + r() * 40); } }, [1, 3]);
const dowelTex = (bites) => canvasTex(512, 64, (g, W, H) => { g.fillStyle = '#e2c48e'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(160,110,60,0.25)'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(0, i * 7); g.lineTo(W, i * 7 + 2); g.stroke(); }
  if (bites) { const r = rng(17); for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#b98a52' : '#a2733e'; g.beginPath(); g.ellipse(60 + r() * 390, r() * H, 6 + r() * 9, 4 + r() * 6, r() * 3, 0, 7); g.fill(); } } });
const fabricTex = () => canvasTex(1024, 1024, (g, W, H) => { g.fillStyle = '#3b4f86'; g.fillRect(0, 0, W, H); const r = rng(21);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let x = 0; x < W; x += 8) g.fillRect(x, 0, 2, H);
  for (let i = 0; i < 80; i++) { const x = r() * W, y = r() * H, s = 10 + r() * 14; g.fillStyle = i % 3 ? '#f4d46a' : '#e9eefc'; g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? s * 0.42 : s, a = -PI / 2 + k * PI / 5; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); } }, [1, 1]);
const stoneTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#f1e4dc'; g.fillRect(0, 0, W, H); const r = rng(4); for (let i = 0; i < 900; i++) { g.fillStyle = ['#e6cfc4', '#faf1ea', '#d9bfb2', '#f4d9cf'][i % 4]; g.fillRect(r() * W, r() * H, 3, 3); } });
const hirseTex = () => canvasTex(256, 512, (g, W, H) => { g.fillStyle = '#d9b45a'; g.fillRect(0, 0, W, H); const r = rng(12); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#e9c86a', '#c79c44', '#f2d784', '#b8903e'][i % 4]; g.beginPath(); g.arc(r() * W, r() * H, 3 + r() * 2, 0, 7); g.fill(); } });

// Gitterwand aus echten Stäben (vertikale Stäbe + Querstreben), lokale Ebene x (Länge L) × y (Höhe H)
function barWall(L, H, step = SV.bar, r = 0.0016) {
  const gs = []; const n = Math.max(2, Math.round(L / step));
  for (let i = 0; i <= n; i++) { const g = new THREE.CylinderGeometry(r, r, H, 5); g.translate(-L / 2 + i * L / n, H / 2, 0); gs.push(g); }
  for (const y of [0.004, H * 0.5, H - 0.004]) { const g = new THREE.BoxGeometry(L, 0.006, 0.006); g.translate(0, y, 0); gs.push(g); }
  return mergeGeometries(gs);
}
function barRoof(W, D, step = SV.bar, r = 0.0016) {
  const gs = []; const n = Math.round(W / step), m = Math.round(D / step);
  for (let i = 0; i <= n; i++) { const g = new THREE.CylinderGeometry(r, r, D, 5); g.rotateX(PI / 2); g.translate(-W / 2 + i * W / n, 0, 0); gs.push(g); }
  for (let j = 0; j <= m; j += 4) { const g = new THREE.BoxGeometry(W, 0.005, 0.005); g.translate(0, 0.003, -D / 2 + j * D / m); gs.push(g); }
  return mergeGeometries(gs);
}

export function buildSittVol(R, O) {
  const { x0, x1, z0, z1, cab, fy, top } = SV, cx = SV.cx, cz = SV.cz, w = x1 - x0, d = z1 - z0;
  const M = O.sv = {};
  const whiteM = mat('#ffffff', { map: woodTex() }), edgeM = mat('#e4ddd2'), metal = mat('#3c4048'), gridM = mat('#43474f'), knob = mat('#b9a27a');
  // ---------- Unterschrank ----------
  M.cab = {};
  M.cab.base = group(R, [cx, 0.004, cz]); add(M.cab.base, boxB(w, 0.05, d), edgeM, [0, 0, 0], 0, 1, { group: 'svBase' });
  for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(M.cab.base, new THREE.CylinderGeometry(0.014, 0.012, 0.02, 10).translate(0, -0.002, 0), mat('#7a6a58'), [px * (w / 2 - 0.04), 0, pz * (d / 2 - 0.04)], 0, 1, { group: 'svFoot' });
  const ch = cab - 0.05 - 0.03;
  M.cab.walls = [
    group(R, [x0 + 0.009, 0.054, cz]), group(R, [x1 - 0.009, 0.054, cz]), group(R, [cx, 0.054, z0 + 0.009]), group(R, [cx, 0.054, z1 - 0.009]) ];
  add(M.cab.walls[0], boxB(0.018, ch, d), whiteM, [0, 0, 0], 0, 1, { group: 'svCabW0' });
  // Vorderseite (+x): zwei Türen mit Fuge + Griffen
  { const g = M.cab.walls[1]; for (const s of [-1, 1]) { add(g, boxB(0.018, ch - 0.004, d / 2 - 0.006), whiteM, [0, 0.002, s * d / 4], 0, 1, { group: 'svCabD' + s });
      add(g, boxB(0.012, 0.09, 0.014), knob, [0.014, ch * 0.55, s * 0.035], 0, 1, { group: 'svKnob' }); } }
  add(M.cab.walls[2], boxB(w - 0.036, ch, 0.018), whiteM, [0, 0, 0], 0, 1, { group: 'svCabW2' });
  add(M.cab.walls[3], boxB(w - 0.036, ch, 0.018), whiteM, [0, 0, 0], 0, 1, { group: 'svCabW3' });
  M.cab.top = group(R, [cx, cab - 0.03, cz]); add(M.cab.top, boxB(w + 0.012, 0.03, d + 0.012), edgeM, [0, 0, 0], 0, 1, { group: 'svCabTop' });
  // ---------- Sandwanne ----------
  M.tray = group(R, [cx, cab, cz]);
  add(M.tray, boxB(w, 0.008, d), mat('#cfd3d8'), [0, 0, 0], 0, 1, { group: 'svTray' });
  for (const [sx, sz, lw, ld] of [[0, -1, w, 0.01], [0, 1, w, 0.01], [-1, 0, 0.01, d], [1, 0, 0.01, d]]) add(M.tray, boxB(lw, 0.05, ld), mat('#cfd3d8'), [sx * (w / 2 - 0.005), 0, sz * (d / 2 - 0.005)], 0, 1, { group: 'svTray' });
  add(M.tray, boxB(w - 0.02, 0.026, d - 0.02), mat('#ffffff', { map: sandTex() }), [0, 0.008, 0], 0, 1, { group: 'svSand' });
  // ---------- Pfosten + Gitter ----------
  const H = top - cab;
  M.posts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([px, pz], k) => { const g = group(R, [px, cab, pz]); add(g, boxB(0.018, H, 0.018), metal, [0, 0, 0], 0, 1, { group: 'svPost' + k }); return g; });
  M.grids = [];
  { const g = group(R, [x0, cab + 0.05, cz], [0, PI / 2, 0]); add(g, barWall(d - 0.02, H - 0.05), gridM, [0, 0, 0], 0, 1, { group: 'svG0', cast: false }); M.grids.push(g); }
  // +x-Wand mit Türöffnung: drei Teilstücke (vor, hinter, über/unter der Tür)
  { const g = group(R, [x1, cab + 0.05, cz], [0, PI / 2, 0]), hh = H - 0.05;
    const L1 = SDOOR.z0 - z0 - 0.01, L2 = z1 - SDOOR.z1 - 0.01;
    // Rotation PI/2: lokales +x = Welt −z → Mitte bei z = cz − lx
    add(g, barWall(L1, hh), gridM, [cz - (z0 + 0.01 + L1 / 2), 0, 0], 0, 1, { group: 'svG1', cast: false });
    add(g, barWall(L2, hh), gridM, [cz - (SDOOR.z1 + L2 / 2), 0, 0], 0, 1, { group: 'svG1', cast: false });
    const dw = SDOOR.z1 - SDOOR.z0, ylo = SDOOR.y0 - cab - 0.05, yhi = SDOOR.y1 - cab - 0.05;
    add(g, barWall(dw, ylo), gridM, [cz - (SDOOR.z0 + dw / 2), 0, 0], 0, 1, { group: 'svG1', cast: false });
    const up = barWall(dw, hh - yhi); up.translate(0, yhi, 0); add(g, up, gridM, [cz - (SDOOR.z0 + dw / 2), 0, 0], 0, 1, { group: 'svG1', cast: false });
    // Türrahmen
    add(g, boxB(dw + 0.012, 0.008, 0.01), metal, [cz - (SDOOR.z0 + dw / 2), ylo - 0.004, 0], 0, 1, { group: 'svDF' }); add(g, boxB(dw + 0.012, 0.008, 0.01), metal, [cz - (SDOOR.z0 + dw / 2), yhi - 0.004, 0], 0, 1, { group: 'svDF' });
    M.grids.push(g); }
  { const g = group(R, [cx, cab + 0.05, z0]); add(g, barWall(w - 0.02, H - 0.05), gridM, [0, 0, 0], 0, 1, { group: 'svG2', cast: false }); M.grids.push(g); }
  { const g = group(R, [cx, cab + 0.05, z1]); add(g, barWall(w - 0.02, H - 0.05), gridM, [0, 0, 0], 0, 1, { group: 'svG3', cast: false }); M.grids.push(g); }
  // Tür (Scharnier bei z1, schwingt nach außen +x)
  { const dw = SDOOR.z1 - SDOOR.z0, dh = SDOOR.y1 - SDOOR.y0; M.door = group(R, [x1 + 0.008, SDOOR.y0, SDOOR.z1]);
    const dg = barWall(dw - 0.01, dh - 0.01, 0.024); dg.rotateY(PI / 2); dg.translate(0, 0.005, -dw / 2); add(M.door, dg, gridM, [0, 0, 0], 0, 1, { group: 'svDoor', cast: false });
    add(M.door, boxB(0.008, dh, 0.008), metal, [0, 0, -dw + 0.004], 0, 1, { group: 'svDoorF' }); add(M.door, boxB(0.008, dh, 0.008), metal, [0, 0, -0.004], 0, 1, { group: 'svDoorF' });
    add(M.door, boxB(0.006, 0.02, 0.03), mat('#c9a43a'), [0.006, dh * 0.5, -dw + 0.02], 0, 1, { group: 'svLatch' }); }
  // Dach (Gitter + Rahmen)
  M.roof = group(R, [cx, top, cz]);
  add(M.roof, barRoof(w - 0.01, d - 0.01), gridM, [0, 0, 0], 0, 1, { group: 'svRoof', cast: false });
  for (const [sx, sz, lw, ld] of [[0, -1, w + 0.02, 0.016], [0, 1, w + 0.02, 0.016], [-1, 0, 0.016, d + 0.02], [1, 0, 0.016, d + 0.02]]) add(M.roof, boxB(lw, 0.014, ld), metal, [sx * (w / 2), -0.004, sz * (d / 2)], 0, 1, { group: 'svRoofF' });
  // ---------- Sitzstangen (Holzdübel) ----------
  M.dowelM = [mat('#ffffff', { map: dowelTex(false) }), mat('#ffffff', { map: dowelTex(true) })];
  M.perch = PERCH.map((p, k) => { const g = group(R, [cx, p.y, p.z]); const m = add(g, new THREE.CylinderGeometry(PR, PR, w - 0.01, 12).rotateZ(PI / 2), M.dowelM[0], [0, 0, 0], 0, 1, { group: 'svPerch' + k }); g.userData.m = m; return g; });
  // Napf + Wasserspender
  M.cups = group(R, [0, 0, 0]);
  add(M.cups, new THREE.CylinderGeometry(0.045, 0.035, 0.03, 18).translate(0, 0.015, 0), mat('#f0f2f4'), [BOWLS.seed[0], fy, BOWLS.seed[1]], 0, 1, { group: 'svBowl' });
  add(M.cups, new THREE.CylinderGeometry(0.039, 0.039, 0.008, 18), mat('#c8a050'), [BOWLS.seed[0], fy + 0.027, BOWLS.seed[1]], 0, 1, { group: 'svSeed' });
  { const wx = BOWLS.water[0], wz = BOWLS.water[1]; add(M.cups, boxB(0.03, 0.16, 0.06), new THREE.MeshLambertMaterial({ color: '#cfe8f6', transparent: true, opacity: 0.75 }), [wx, fy + 0.04, wz], 0, 1, { group: 'svWater' });
    add(M.cups, boxB(0.05, 0.03, 0.07), mat('#e9edf0'), [wx - 0.01, fy + 0.012, wz], 0, 1, { group: 'svWaterB' }); }
  // ---------- Knabberbaum ----------
  const barkM = mat('#ffffff', { map: barkTex() }), leafM = [mat('#6aa84f'), mat('#86c062'), mat('#4f8f42')];
  M.tree = { trunk: group(R, [TREE.x, TREE.y0, TREE.z]), br: [], leaves: [] };
  { const tg = new THREE.CylinderGeometry(0.012, 0.02, TREE.y1 - TREE.y0, 10); tg.translate(0, (TREE.y1 - TREE.y0) / 2, 0); add(M.tree.trunk, tg, barkM, [0, 0, 0], 0, 1, { group: 'svTree' });
    add(M.tree.trunk, new THREE.CylinderGeometry(0.05, 0.06, 0.02, 14).translate(0, 0.01, 0), mat('#9b8a74'), [0, 0, 0], 0, 1, { group: 'svTreeFoot' }); }
  TREE.br.forEach((b, k) => { const g = group(R, [TREE.x, b.y, TREE.z], [0, -b.a, b.e]); const bg = new THREE.CylinderGeometry(0.007, 0.011, b.L, 8); bg.rotateZ(-PI / 2); bg.translate(b.L / 2, 0, 0);
    add(g, bg, barkM, [0, 0, 0], 0, 1, { group: 'svBr' + k }); M.tree.br.push(g);
    const lg = group(R, brTip(k)); for (let l = 0; l < 6; l++) { const a = l * 1.05 + k; add(lg, new THREE.SphereGeometry(1, 10, 6), leafM[l % 3], [Math.cos(a) * 0.022, (l % 3) * 0.012 - 0.006, Math.sin(a) * 0.022], [0.4, a, 0.6], [0.026, 0.006, 0.014], { group: 'svLeaf' + k }); }
    M.tree.leaves.push(lg); });
  // ---------- Leiter ----------
  { const { x, za, ya, zb, yb } = LADDER, L = Math.hypot(zb - za, yb - ya), ang = Math.atan2(zb - za, yb - ya);
    M.ladder = group(R, [x, ya, za], [ang, 0, 0]); const lw = mat('#d9b27a');
    for (const s of [-1, 1]) add(M.ladder, boxB(0.008, L, 0.012), lw, [s * 0.03, 0, 0], 0, 1, { group: 'svLad' });
    for (let k = 1; k < 7; k++) add(M.ladder, new THREE.CylinderGeometry(0.004, 0.004, 0.06, 6).rotateZ(PI / 2), lw, [0, k * L / 7, 0], 0, 1, { group: 'svLad' }); }
  // ---------- Pickstein ----------
  M.stone = group(R, [STONE.x, STONE.y, STONE.z]);
  add(M.stone, new THREE.CylinderGeometry(0.034, 0.034, 0.026, 18).rotateZ(PI / 2).translate(0.016, 0, 0), mat('#ffffff', { map: stoneTex() }), [0, 0, 0], 0, [1, 1.25, 0.85], { group: 'svStone' });
  add(M.stone, boxB(0.004, 0.09, 0.012), mat('#9aa0a8'), [0.002, -0.045, 0], 0, 1, { group: 'svStoneC' });
  // ---------- Freiflug-Spielplatz ----------
  M.play = { base: group(R, [PLAY.x, PLAY.y0, PLAY.z]), posts: [], bar: null, ladder: null, hirse: null };
  add(M.play.base, boxB(PLAY.w, 0.012, PLAY.d), mat('#e8c58a'), [0, 0, 0], 0, 1, { group: 'plBase' });
  for (const [sx, sz, lw, ld] of [[0, -1, PLAY.w, 0.01], [0, 1, PLAY.w, 0.01], [-1, 0, 0.01, PLAY.d], [1, 0, 0.01, PLAY.d]]) add(M.play.base, boxB(lw, 0.028, ld), mat('#c99a5a'), [sx * (PLAY.w / 2 - 0.005), 0.004, sz * (PLAY.d / 2 - 0.005)], 0, 1, { group: 'plRim' });
  add(M.play.base, boxB(PLAY.w - 0.02, 0.012, PLAY.d - 0.02), mat('#ffffff', { map: sandTex() }), [0, 0.008, 0], 0, 1, { group: 'plSand' });
  for (const s of [-1, 1]) { const g = group(R, [PLAY.x + s * 0.15, PLAY.y0 + 0.012, PLAY.z]); add(g, new THREE.CylinderGeometry(0.008, 0.01, PLAY.bar - PLAY.y0 - 0.012, 10).translate(0, (PLAY.bar - PLAY.y0 - 0.012) / 2, 0), mat('#c99a5a'), [0, 0, 0], 0, 1, { group: 'plPost' }); M.play.posts.push(g); }
  M.play.bar = group(R, [PLAY.x, PLAY.bar, PLAY.z]); add(M.play.bar, new THREE.CylinderGeometry(0.009, 0.009, 0.34, 10).rotateZ(PI / 2), mat('#d9b27a'), [0, 0, 0], 0, 1, { group: 'plBar' });
  { const L = 0.2; M.play.ladder = group(R, [PLAY.x - 0.07, PLAY.y0 + 0.012, PLAY.z - 0.11], [0.9, 0, 0]); const lw = mat('#d9b27a');
    for (const s of [-1, 1]) add(M.play.ladder, boxB(0.007, L, 0.01), lw, [s * 0.025, 0, 0], 0, 1, { group: 'plLad' });
    for (let k = 1; k < 5; k++) add(M.play.ladder, new THREE.CylinderGeometry(0.0035, 0.0035, 0.05, 6).rotateZ(PI / 2), lw, [0, k * L / 5, 0], 0, 1, { group: 'plLad' }); }
  // Kolbenhirse hängt an einer Klammer unter der Stange
  { const [hx, hy, hz] = PLAY.hirse; M.play.hirse = group(R, [hx, hy, hz]);
    add(M.play.hirse, boxB(0.01, 0.014, 0.012), mat('#e2525a'), [0, -0.004, 0], 0, 1, { group: 'plClip' });
    add(M.play.hirse, new THREE.CylinderGeometry(0.0015, 0.0015, 0.04, 5).translate(0, -0.02, 0), mat('#c9a45a'), [0, -0.006, 0], 0, 1, { group: 'plHirse' });
    const hg = new THREE.SphereGeometry(1, 16, 12); hg.translate(0, -1, 0); M.play.spray = add(M.play.hirse, hg, mat('#ffffff', { map: hirseTex() }), [0, -0.03, 0], [0.12, 0, 0], [0.016, 0.05, 0.016], { group: 'plHirse' }); }
  // ---------- Tuch ----------
  { const fm = mat('#ffffff', { map: fabricTex(), side: THREE.DoubleSide }), hang = 0.55;
    M.cloth = group(R, [cx, top + 0.006, cz]); M.clothParts = [];
    add(M.cloth, boxB(w + 0.05, 0.008, d + 0.05), fm, [0, 0, 0], 0, 1, { group: 'svCloth' });
    for (const [sx, sz, lw, ld] of [[0, -1, w + 0.05, 0.006], [0, 1, w + 0.05, 0.006], [-1, 0, 0.006, d + 0.05], [1, 0, 0.006, d + 0.05]]) {
      const g = group(M.cloth, [sx * (w / 2 + 0.025), 0, sz * (d / 2 + 0.025)]); add(g, new THREE.BoxGeometry(lw, hang, ld).translate(0, -hang / 2, 0), fm, [0, 0, 0], 0, 1, { group: 'svCloth' });
      // Saum unten (etwas dunkler, leicht gewellt)
      add(g, new THREE.BoxGeometry(lw + 0.002, 0.016, ld + 0.002).translate(0, -hang + 0.008, 0), mat('#2d3d6c'), [0, 0, 0], 0, 1, { group: 'svCloth' }); M.clothParts.push(g); } }
  // ---------- Partikel: Holzspäne + Federn ----------
  M.chips = []; { const r = rng(33); for (let i = 0; i < 18; i++) { const m = add(R, new THREE.BoxGeometry(0.008, 0.002, 0.004), mat(i % 2 ? '#e2c48e' : '#c9a06a'), [0, -10, 0], 0, 1, { group: 'svChip', cast: false }); m.userData = { a: r() * PI * 2, v: 0.4 + r() * 0.6, d: r(), s: r() }; M.chips.push(m); } }
  M.feathers = []; { const r = rng(44); const fg = new THREE.SphereGeometry(1, 8, 6); for (let i = 0; i < 6; i++) { const m = add(R, fg, mat(i % 2 ? '#8cd85a' : '#6cc23e'), [0, -10, 0], 0, [0.004, 0.0012, 0.012], { group: 'svFeather', cast: false }); m.userData = { a: r() * PI * 2, d: i / 6, s: r() }; M.feathers.push(m); } }
}

const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const dropY = (m, k, h) => { m.visible = k > 0.02; m.userData.y0 ??= m.position.y; m.position.y = m.userData.y0 + (1 - smooth(k)) * h; };
const popS = (m, k) => { m.visible = k > 0.02; m.scale.setScalar(pop(k)); };
// g: Bau-Zustand, fx: { chipT, chipAt:[x,y,z], featherT, featherAt:[x,y,z] }
export function applySittVol(O, g, fx = {}) {
  const M = O.sv;
  M.cab.base.visible = g.cab.base > 0.02; M.cab.base.scale.set(pop(g.cab.base), 1, pop(g.cab.base));
  M.cab.walls.forEach((m, k) => sy(m, g.cab.walls[k])); dropY(M.cab.top, g.cab.top, 0.3);
  M.tray.visible = g.tray > 0.02; M.tray.scale.set(pop(g.tray), 1, pop(g.tray));
  M.posts.forEach((m, k) => sy(m, g.posts[k])); M.grids.forEach((m, k) => sy(m, g.grids[k]));
  M.door.visible = g.door > 0.02; M.door.scale.y = Math.max(0.001, smooth(g.door)); M.door.rotation.y = -smooth(clamp01(g.doorOpen || 0)) * 1.75;
  dropY(M.roof, g.roof, 0.45);
  M.perch.forEach((m, k) => { m.visible = g.perch[k] > 0.02; m.scale.x = Math.max(0.001, smooth(g.perch[k])); m.userData.m.material = M.dowelM[g.bites > 0.5 ? 1 : 0]; });
  popS(M.cups, g.cups); M.cups.position.set(0, 0, 0);
  sy(M.tree.trunk, g.tree.trunk); M.tree.br.forEach((m, k) => { m.visible = g.tree.br[k] > 0.02; m.scale.set(Math.max(0.001, smooth(g.tree.br[k])), 1, 1); });
  M.tree.leaves.forEach((m, k) => popS(m, g.tree.leaves * (g.tree.br[k] > 0.95 ? 1 : 0)));
  dropY(M.ladder, g.ladder, 0.5); popS(M.stone, g.stone);
  const P = g.play; M.play.base.visible = P.base > 0.02; M.play.base.scale.set(pop(P.base), 1, pop(P.base));
  M.play.posts.forEach((m, k) => sy(m, P.posts[k])); M.play.bar.visible = P.bar > 0.02; M.play.bar.scale.x = Math.max(0.001, smooth(P.bar));
  dropY(M.play.ladder, P.ladder, 0.3); dropY(M.play.hirse, P.hirse, 0.25);
  M.play.spray.scale.set(0.016, 0.05 * (1 - 0.35 * (P.eaten || 0)), 0.016);
  // Tuch senkt sich von oben, Seiten fallen nach
  const c = clamp01(g.cloth || 0); M.cloth.visible = c > 0.01; M.cloth.position.y = SV.top + 0.006 + (1 - smooth(clamp01(c * 1.6))) * 0.6;
  M.clothParts.forEach((m, k) => { m.scale.y = Math.max(0.001, smooth(clamp01((c - 0.35 - k * 0.04) * 2.2))); });
  // Holzspäne rieseln vom Schnabel
  M.chips.forEach((m) => { const d = m.userData; if (!(fx.chipT >= 0)) { m.visible = false; return; } const ph = (fx.chipT * d.v + d.d) % 1, [x, y, z] = fx.chipAt;
    m.visible = true; m.position.set(x + Math.cos(d.a) * (0.01 + ph * 0.05), y - ph * ph * 0.32, z + Math.sin(d.a) * (0.01 + ph * 0.05)); m.rotation.set(ph * 9 + d.s * 5, d.a, ph * 7); });
  // Federn schweben zu Boden
  M.feathers.forEach((m) => { const d = m.userData; if (!(fx.featherT >= 0)) { m.visible = false; return; } const u = fx.featherT - d.d * 0.9; if (u < 0) { m.visible = false; return; } const [x, y, z] = fx.featherAt;
    const yy = Math.max(fx.featherFloor ?? 0.005, y - u * 0.09); m.visible = true; m.position.set(x + Math.cos(d.a) * 0.03 + Math.sin(u * 3 + d.s * 6) * 0.025, yy + 0.002, z + Math.sin(d.a) * 0.03); m.rotation.set(Math.sin(u * 4 + d.s) * 0.5, d.a + u, Math.cos(u * 3) * 0.4); });
}
