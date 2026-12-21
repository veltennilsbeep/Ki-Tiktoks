// Tier-Doku Rettungs-Reihe #2 – Kornnatter: Schlangen-Terrarium + Futterstation (aus Folge 2026-12-19-kornnatter übernommen).
// Alles in lokalen Koordinaten (Boden y = 0); die Gruppe G steht im Tierheim an der linken Wand vorne (TOFF).
import * as THREE from 'three';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
import { makeSnakeHQ, makeShed, SN, prepPath, lineOnPath } from './snake.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;
const FY = 0;
export const TOFF = { x: -0.4, z: 1.47 };                       // lokal -> Tierheim: x + TOFF.x, z + TOFF.z
export const TER = { x0: -2.56, x1: -1.86, z0: -0.62, z1: 0.62, cab: 0.6, h: 0.78 };
export const TY = FY + TER.cab + 0.03;
export const SOIL = 0.07;
export const FRZ = { x0: -2.56, x1: -2.04, z0: 0.68, z1: 1.02, h: 0.82 };   // Mini-Gefrierschrank vor dem Terrarium, Tür nach +x
export const TRAY = { x: -1.62, z: 0.82 };                     // Futterbrett auf dem Boden
const plankTex = (c = ['#c99a6a', '#bf905f', '#d3a776', '#c49563'], rep = [3, 3]) => canvasTex(512, 512, (g, w, h) => { const r = rng(5); for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 4]; g.fillRect(0, i * h / 8, w, h / 8); }
  g.fillStyle = 'rgba(80,45,20,0.28)'; for (let i = 0; i < 8; i++) { g.fillRect(0, i * h / 8, w, 3); g.fillRect(((i * 197) % 400) + 40, i * h / 8, 3, h / 8); }
  g.strokeStyle = 'rgba(110,70,40,0.12)'; g.lineWidth = 2; for (let k = 0; k < 60; k++) { const y = r() * h, x = r() * w; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y + 3, x + 80, y - 3, x + 140, y); g.stroke(); } }, rep);
const soilTex = () => canvasTex(2048, 2048, (g, W, H) => { g.fillStyle = '#6a4a30'; g.fillRect(0, 0, W, H); const r = rng(4);
  for (let i = 0; i < 60000; i++) { g.fillStyle = ['#5a3e28', '#7a5838', '#4e3420', '#86643f', '#9a7a50'][i % 5]; g.beginPath(); g.ellipse(r() * W, r() * H, 2 + r() * 5, 1.5 + r() * 3.5, r() * 3, 0, 7); g.fill(); } }, [2, 2]);
const mossTex = () => canvasTex(1024, 1024, (g, W, H) => { g.scale(4, 4); W = 256; H = 256; g.fillStyle = '#5e8f3e'; g.fillRect(0, 0, W, H); const r = rng(8);
  for (let i = 0; i < 1600; i++) { g.fillStyle = ['#4e7f32', '#6fa04a', '#7cb050', '#3f6e2a'][i % 4]; g.beginPath(); g.arc(r() * W, r() * H, 2 + r() * 4, 0, 7); g.fill(); } });
const stoneTex = (base = '#9a948a', seed = 3) => canvasTex(1024, 1024, (g, W, H) => { g.scale(4, 4); W = 256; H = 256; g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 2600; i++) { const c = new THREE.Color(base); c.offsetHSL(0, 0, (r() - 0.5) * 0.14); g.fillStyle = '#' + c.getHexString(); g.beginPath(); g.ellipse(r() * W, r() * H, 1.5 + r() * 4, 1 + r() * 3, r() * 3, 0, 7); g.fill(); } });
const corkTex = () => canvasTex(1024, 1024, (g, W, H) => { g.scale(4, 4); W = 256; H = 256; g.fillStyle = '#7a5434'; g.fillRect(0, 0, W, H); const r = rng(12);
  for (let i = 0; i < 1400; i++) { g.fillStyle = ['#5e3e24', '#8e6640', '#6a4a2c', '#9a744a'][i % 4]; g.fillRect(r() * W, r() * H, 3 + r() * 8, 1.5 + r() * 3); } });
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
  O.tLock = group(scene, [T.x1 + 0.004, y0 + 0.1, cz]); add(O.tLock, boxB(0.02, 0.04, 0.05), mat('#c9a64a'), [0, 0, 0], 0, 1, { group: 'lock' }); add(O.tLock, new THREE.TorusGeometry(0.014, 0.003, 6, 16, PI).rotateY(PI / 2), mat('#9aa2aa'), [0.0, 0.04, 0], 0, 1, { group: 'lockB', cast: false });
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
export function buildTerra(G, O) {
  const dark = mat('#2a2a30');
  buildTerrarium(G, O);
  { const F = group(G, [(FRZ.x0 + FRZ.x1) / 2, FY, (FRZ.z0 + FRZ.z1) / 2], [0, PI, 0]); O.frz = F; const fw = FRZ.x1 - FRZ.x0, fd = FRZ.z1 - FRZ.z0;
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
    O.mist = []; for (let k = 0; k < 9; k++) O.mist.push(add(G, new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshLambertMaterial({ color: '#eef6fc', transparent: true, opacity: 0.5, depthWrite: false }), [0, -50, 0], 0, 1, { group: 'mist', cast: false, noPass: true }));
    // Futterbrett auf dem Boden: Brett, Schale mit warmem Wasser, Pinzette
    const T = group(G, [TRAY.x, FY + 0.002, TRAY.z]); O.tray = T;
    O.trayB = add(T, boxB(0.46, 0.018, 0.3), mat('#c99a6a'), [0, 0, 0], 0, 1, { group: 'tray' });
    O.bowl = group(T, [0.1, 0.018, -0.02]);
    add(O.bowl, new THREE.CylinderGeometry(0.085, 0.07, 0.06, 28, 1, true).translate(0, 0.03, 0), new THREE.MeshLambertMaterial({ color: '#e8eef2', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'bowl' });
    add(O.bowl, new THREE.CylinderGeometry(0.07, 0.07, 0.004, 28), mat('#d8e0e6'), [0, 0.001, 0], 0, 1, { group: 'bowlB', cast: false });
    add(O.bowl, new THREE.TorusGeometry(0.085, 0.004, 6, 32).rotateX(PI / 2), mat('#c8d2d8'), [0, 0.06, 0], 0, 1, { group: 'bowlR', cast: false });
    O.bowlW = add(O.bowl, new THREE.CylinderGeometry(0.079, 0.072, 0.04, 28).translate(0, 0.02, 0), new THREE.MeshLambertMaterial({ color: '#7ab8de', emissive: '#4a88b0', emissiveIntensity: 0.2 }), [0, 0.003, 0], 0, 1, { group: 'bowlW', cast: false });
    O.steam = []; for (let k = 0; k < 6; k++) O.steam.push(add(G, new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false }), [0, -50, 0], 0, 1, { group: 'steam', cast: false, noPass: true }));
    // Pinzette (Edelstahl, lang)
    O.tweez = group(G, [0, -50, 0]);
    for (const s of [-1, 1]) add(O.tweez, new THREE.BoxGeometry(0.006, 0.003, 0.26).translate(0, 0, 0.13), mat('#b8c2ca'), [s * 0.006, 0, 0], [0, -s * 0.03, 0], 1, { group: 'tw' });
    add(O.tweez, new THREE.BoxGeometry(0.02, 0.006, 0.03), mat('#3f6aa8'), [0, 0, 0.04], 0, 1, { group: 'twG', cast: false });
    // Frostmaus (gefroren: hellgrau mit Raureif; aufgetaut: rosa-grau)
    O.fmouse = makeMouse(false); G.add(O.fmouse); O.fmouse.position.set(0, -50, 0);
  }
  O.snake = makeSnakeHQ(); G.add(O.snake);
}
