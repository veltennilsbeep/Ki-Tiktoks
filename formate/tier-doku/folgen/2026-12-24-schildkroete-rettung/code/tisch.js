// Tier-Doku Rettungs-Reihe #6 – Schildkröte: Schildkrötentisch (hoher Holztisch mit Glasrand + Gitterdeckel) in der Raummitte hinten,
// zwischen Bartagamen-Terrarium (hinten) und Kaninchen-Gehege (vorne), dazu der Winterstarre-Kühlschrank links daneben. Raum-Koordinaten.
// Lange Seite zeigt nach vorne (+z). Warm rechts (UV-Wärmelampe + Sonnenstein), kühl links (feuchte Erde + Korkhöhle).
// Ab Folge 7 ist alles fertig da: applyTisch(O, TB_FERTIG, tf).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;
const clamp01 = x => Math.max(0, Math.min(1, x)), smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const pop = x => { x = clamp01(x); if (x <= 0) return 0.001; const c1 = 1.70158, c3 = c1 + 1; return Math.max(0.001, 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)); };

export const TB = { x0: -0.95, x1: 0.35, z0: -1.5, z1: -0.75, leg: 0.45, plate: 0.03, wall: 0.14, glass: 0.18, t: 0.022 };
TB.cx = (TB.x0 + TB.x1) / 2; TB.cz = (TB.z0 + TB.z1) / 2;
TB.fy = TB.leg + TB.plate;            // Innenboden
TB.sub = 0.06; TB.sy = TB.fy + TB.sub; // Oberkante Einstreu (Erde-Sand-Gemisch)
TB.top = TB.fy + TB.wall + TB.glass;  // Oberkante Glasrand (Deckel liegt hier)
export const SUN = { x: 0.1, z: -1.17, r: 0.13 };          // Sonnenstein unter der Lampe
export const LAMP = { x: 0.1, z: -1.17, y: TB.top + 0.1 }; // Strahler hängt am Galgen hinten rechts
export const FOOD = { x: -0.3, z: -0.95 };                 // Futterstein vorne Mitte
export const WAT = { x: -0.28, z: -1.3, r: 0.12 };   // groß genug, dass die Schildkröte ganz hineinsteigt        // flache Wasserschale hinten Mitte
export const CAVE = { x: -0.74, z: -1.17 };                // Korkhöhle links (kühle, feuchte Ecke)
export const EARTH = { x0: TB.x0 + 0.02, x1: TB.x0 + 0.42 };
export const FR = { x: -1.3, z: -1.2, w: 0.44, d: 0.48, h: 0.84 };   // Mini-Kühlschrank links neben dem Tisch, Tür zeigt nach +z
export const TB_FERTIG = { legs: 1, box: 1, sub: 1, glass: 1, lid: 1, lidOpen: 0, lock: 1, lamp: 1, lampOn: 1, stone: 1, timer: 1, timerT: 0, food: 1, leaves: 1, sepia: 1, water: 1, waterFill: 1, ramp: 1, earth: 1, cave: 1, fridge: 1, fridgeOpen: 0, frBox: 1 };

const woodTex = (c1 = '#c99a62', seed = 3) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = 'rgba(120,78,40,0.2)'; g.lineWidth = 1.5; for (let i = 0; i < 34; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 2); g.stroke(); }
  for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(110,70,35,0.25)'; g.beginPath(); g.ellipse(r() * W, r() * H, 6, 3, 0, 0, 7); g.stroke(); } });
const subTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#b9895a'; g.fillRect(0, 0, W, H); const r = rng(81);
  for (let i = 0; i < 5000; i++) { g.fillStyle = ['#a8784a', '#c99d6c', '#9a6c40', '#d8b488', '#e0c79a'][i % 5]; g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 2.6, 0, 7); g.fill(); }
  for (let i = 0; i < 60; i++) { g.fillStyle = ['#bdb3a6', '#9c9286', '#d6ccbc'][i % 3]; g.beginPath(); g.ellipse(r() * W, r() * H, 3 + r() * 5, 2 + r() * 4, r() * 3, 0, 7); g.fill(); } }, [4, 2.4]);
const earthTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#5a3c24'; g.fillRect(0, 0, W, H); const r = rng(83);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ['#4a301c', '#6a482c', '#3e2816', '#76543a'][i % 4]; g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = '#7f8a4a'; g.fillRect(r() * W, r() * H, 5, 2); } }, [2, 2]);
const corkTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#7a5434'; g.fillRect(0, 0, W, H); const r = rng(85);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#5e3e22', '#946a44', '#4a301a', '#a87c52'][i % 4]; g.beginPath(); g.ellipse(r() * W, r() * H, 2 + r() * 8, 1 + r() * 3, (r() - 0.5) * 0.4, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(40,24,12,0.6)'; g.lineWidth = 2.5; for (let i = 0; i < 14; i++) { const x = r() * W; g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= H; y += 16) g.lineTo(x + (r() - 0.5) * 10, y); g.stroke(); } });
const slateTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#7c7f86'; g.fillRect(0, 0, W, H); const r = rng(87);
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '60,62,68' : '150,152,158'},0.35)`; g.lineWidth = 2 + r() * 4; const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.4, y + 8, W * 0.6, y - 8, W, y + 3); g.stroke(); } });
const sandstoneTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#c9b08a'; g.fillRect(0, 0, W, H); const r = rng(89); for (let i = 0; i < 1500; i++) { g.fillStyle = ['#b89c74', '#d8c29c', '#a88c66'][i % 3]; g.fillRect(r() * W, r() * H, 2, 2); } });
const thermoTex = () => canvasTex(128, 64, (g, W, H) => { g.fillStyle = '#16301e'; g.fillRect(0, 0, W, H); g.fillStyle = '#7dff9a'; g.font = 'bold 40px Poppins, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('6°C', W / 2, H / 2 + 2); });
const leafShape = (L = 0.07, Wd = 0.016) => { const s = new THREE.Shape(); s.moveTo(0, 0); const n = 10;
  for (let k = 1; k <= n; k++) { const u = k / n, w = Wd * Math.sin(PI * Math.pow(u, 0.8)) * (k % 2 ? 1.25 : 0.7); s.lineTo(w, u * L); }
  for (let k = n - 1; k >= 0; k--) { const u = k / n, w = Wd * Math.sin(PI * Math.pow(u, 0.8)) * (k % 2 ? 0.7 : 1.25); s.lineTo(-w, u * L); } return new THREE.ShapeGeometry(s); };

export function buildTisch(R, O) {
  const { x0, x1, z0, z1, leg, plate, wall, glass, t, cx, cz, fy } = TB, w = x1 - x0, d = z1 - z0;
  const T = O.tb = {};
  const woodM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: woodTex('#c99a62', 3) }), woodD = new THREE.MeshLambertMaterial({ color: '#ffffff', map: woodTex('#a8784a', 5) });
  const metalD = mat('#3a3f48'), alu = mat('#c9ced6');
  const glassM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide });
  const streakM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide });
  // --- Beine + Zarge -----------------------------------------------------------------------------------------------------
  T.legs = [[x0 + 0.04, z0 + 0.04], [x1 - 0.04, z0 + 0.04], [x1 - 0.04, z1 - 0.04], [x0 + 0.04, z1 - 0.04], [cx, z0 + 0.04], [cx, z1 - 0.04]].map(([x, z], k) =>
    add(R, boxB(0.055, leg, 0.055), woodD, [x, 0, z], 0, 1, { group: 'tbLeg' + (k % 2) }));
  T.frame = group(R, [cx, leg - 0.07, cz]);
  for (const s of [-1, 1]) { add(T.frame, boxB(w - 0.02, 0.07, 0.025), woodD, [0, 0, s * (d / 2 - 0.0325)], 0, 1, { group: 'tbZarge' }); add(T.frame, boxB(0.025, 0.07, d - 0.09), woodD, [s * (w / 2 - 0.0325), 0, 0], 0, 1, { group: 'tbZarge' }); }
  T.shelf = add(R, boxB(w - 0.1, 0.018, d - 0.1), woodM, [cx, 0.1, cz], 0, 1, { group: 'tbShelf' });   // Ablage unten (Futterdosen)
  T.cans = [[-0.5, '#e8d9b0'], [-0.36, '#9cc6a0'], [0.12, '#e8a87c']].map(([x, c], k) => { const g = group(R, [x, 0.118, cz + 0.05 - k * 0.07]);
    add(g, new THREE.CylinderGeometry(0.045, 0.045, 0.11, 18).translate(0, 0.055, 0), mat(c), [0, 0, 0], 0, 1, { group: 'tbCan' + k }); add(g, new THREE.CylinderGeometry(0.047, 0.047, 0.02, 18).translate(0, 0.12, 0), mat('#f4f1ea'), [0, 0, 0], 0, 1, { group: 'tbCanL' + k }); return g; });
  // --- Wanne: Bodenplatte + Holzwände --------------------------------------------------------------------------------------
  T.box = group(R, [cx, leg, cz]);
  add(T.box, boxB(w, plate, d), woodM, [0, 0, 0], 0, 1, { group: 'tbPlate' });
  T.walls = [[0, -d / 2 + t / 2, w, t], [0, d / 2 - t / 2, w, t], [-w / 2 + t / 2, 0, t, d - 2 * t], [w / 2 - t / 2, 0, t, d - 2 * t]].map(([px, pz, ww, dd], k) => add(T.box, boxB(ww, wall, dd), woodM, [px, plate, pz], 0, 1, { group: 'tbWall' + k }));
  add(T.box, boxB(w + 0.012, 0.014, 0.034), woodD, [0, plate + wall - 0.002, d / 2 - 0.012], 0, 1, { group: 'tbLip' });          // Abschlussleiste vorne
  // --- Einstreu (Erde-Sand) ---------------------------------------------------------------------------------------------------
  T.sub = add(R, boxB(w - 2 * t, TB.sub, d - 2 * t), new THREE.MeshLambertMaterial({ color: '#ffffff', map: subTex() }), [cx, fy, cz], 0, 1, { group: 'tbSub', cast: false });
  T.pebbles = []; { const r = rng(91); for (let k = 0; k < 26; k++) { const px = x0 + 0.06 + r() * (w - 0.12), pz = z0 + 0.06 + r() * (d - 0.12); if (Math.hypot(px - SUN.x, pz - SUN.z) < 0.16 || Math.hypot(px - WAT.x, pz - WAT.z) < 0.16 || px < EARTH.x1 + 0.02) continue;
    T.pebbles.push(add(R, new THREE.SphereGeometry(1, 8, 6), mat(['#a9a297', '#c9c0b0', '#8f877c'][k % 3]), [px, TB.sy, pz], [0, r() * 3, 0], [0.008 + r() * 0.01, 0.005, 0.007 + r() * 0.01], { group: 'tbPeb', cast: false })); } }
  // Grasbüschel (Wiesenkräuter) in den Ecken
  T.tufts = []; for (const [px, pz, k] of [[x1 - 0.06, z1 - 0.07, 0], [x0 + 0.5, z1 - 0.06, 1], [x1 - 0.08, z0 + 0.07, 2]]) { const g = group(R, [px, TB.sy, pz]);
    for (let l = 0; l < 9; l++) { const a = l * 0.7; add(g, new THREE.ConeGeometry(0.004, 0.06 + (l % 3) * 0.015, 4).translate(0, 0.03, 0), mat(['#6f9e44', '#86b452', '#5c8a38'][l % 3]), [Math.cos(a) * 0.012, 0, Math.sin(a) * 0.012], [Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35], 1, { group: 'tbGrass', cast: false }); }
    T.tufts.push(g); }
  // --- Feuchte Erde-Ecke + Korkhöhle (links, kühl) -------------------------------------------------------------------------
  T.earth = group(R, [(EARTH.x0 + EARTH.x1) / 2, TB.sy - 0.004, cz]);
  { const ew = EARTH.x1 - EARTH.x0, ed = d - 2 * t - 0.01, g = new THREE.PlaneGeometry(ew, ed, 30, 30).rotateX(-PI / 2), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), ux = Math.min(1, Math.abs(x + ew * 0.1) / (ew * 0.62)), uz = Math.abs(z) / (ed / 2), q = Math.max(0, 1 - Math.pow(Math.max(ux, uz), 2.2)); P.setY(i, 0.055 * q * q * (3 - 2 * q) + 0.004 * Math.sin(x * 90) * Math.sin(z * 70) * q); }
    g.computeVertexNormals(); add(T.earth, g, new THREE.MeshLambertMaterial({ color: '#ffffff', map: earthTex() }), [0, 0, 0], 0, 1, { group: 'tbEarth', cast: false }); }
  T.moss = [[-0.1, -0.12], [0.1, 0.2], [0.13, -0.2]].map(([ox, oz], k) => add(T.earth, new THREE.SphereGeometry(1, 12, 8, 0, PI * 2, 0, PI / 2), mat(['#6f9a40', '#5f8a36', '#7fa84c'][k]), [ox, 0.03 + k * 0.004, oz], [0.2, k, 0], [0.035, 0.012, 0.028], { group: 'tbMoss', cast: false }));
  T.cave = group(R, [CAVE.x, TB.sy + 0.012, CAVE.z], [0, 0.35, 0]);
  { const g = new THREE.CylinderGeometry(0.085, 0.09, 0.2, 20, 1, true, -PI / 2, PI); add(T.cave, g.rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: '#ffffff', map: corkTex(), side: THREE.DoubleSide }), [0, 0, 0], [0, 0, 0], 1, { group: 'tbCork' });
    add(T.cave, new THREE.CircleGeometry(0.086, 20, 0, PI), mat('#1e140c', { side: THREE.DoubleSide }), [0, 0, -0.095], [0, 0, 0], 1, { group: 'tbCaveB', cast: false });   // dunkle Rückwand
    for (let k = 0; k < 5; k++) add(T.cave, new THREE.SphereGeometry(1, 8, 6), mat('#4a301c'), [(k - 2) * 0.035, 0.006, 0.09], 0, [0.02, 0.012, 0.015], { group: 'tbCaveE', cast: false }); }
  T.leavesBed = []; { const r = rng(93); for (let k = 0; k < 8; k++) T.leavesBed.push(add(R, leafShape(0.04, 0.012), mat(['#b8863e', '#9c6a2e', '#c99a4a'][k % 3], { side: THREE.DoubleSide }), [CAVE.x + (r() - 0.5) * 0.2, TB.sy + 0.04 + r() * 0.01, CAVE.z + 0.08 + (r() - 0.5) * 0.12], [-PI / 2 + 0.1, r() * 6, 0], 1, { group: 'tbDryLeaf', cast: false })); }
  // --- Sonnenstein + Wärme/UV-Lampe am Galgen ------------------------------------------------------------------------------
  T.stone = add(R, new THREE.CylinderGeometry(SUN.r, SUN.r * 1.06, 0.02, 9).translate(0, 0.01, 0), new THREE.MeshLambertMaterial({ color: '#ffffff', map: slateTex() }), [SUN.x, TB.sy - 0.006, SUN.z], [0, 0.4, 0], [1, 1, 0.8], { group: 'tbStone' });
  T.lamp = group(R, [0, 0, 0]);
  { const px = x1 - 0.035, pz = z0 + 0.035, topY = LAMP.y + 0.12;
    add(T.lamp, new THREE.CylinderGeometry(0.009, 0.009, topY - fy, 10).translate(0, (topY - fy) / 2, 0), metalD, [px, fy, pz], 0, 1, { group: 'tbPole' });
    add(T.lamp, boxB(0.05, 0.03, 0.05), metalD, [px, fy + 0.15, pz + 0.02], 0, 1, { group: 'tbClamp' });                                   // Klemme an der Rückwand
    const armL = Math.hypot(px - LAMP.x, pz - LAMP.z), ang = Math.atan2(LAMP.x - px, LAMP.z - pz);
    add(T.lamp, new THREE.CylinderGeometry(0.007, 0.007, armL, 8).rotateX(PI / 2).translate(0, 0, armL / 2), metalD, [px, topY, pz], [0, ang, 0], 1, { group: 'tbArm' });
    add(T.lamp, new THREE.CylinderGeometry(0.002, 0.002, 0.1, 6).translate(0, -0.05, 0), metalD, [LAMP.x, topY, LAMP.z], 0, 1, { group: 'tbCord' });
    T.shade = group(T.lamp, [LAMP.x, LAMP.y, LAMP.z]);
    add(T.shade, new THREE.CylinderGeometry(0.045, 0.1, 0.11, 24, 1, true).translate(0, 0.0, 0), mat('#c9ced6', { side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'tbShade' });
    add(T.shade, new THREE.CylinderGeometry(0.03, 0.045, 0.04, 16).translate(0, 0.075, 0), metalD, [0, 0, 0], 0, 1, { group: 'tbShadeT' });
    T.bulbM = new THREE.MeshLambertMaterial({ color: '#fff6dc', emissive: '#ffd27a', emissiveIntensity: 1 });
    T.bulb = add(T.shade, new THREE.SphereGeometry(0.04, 18, 12), T.bulbM, [0, -0.02, 0], 0, [1, 0.85, 1], { group: 'tbBulb', cast: false });
    // sichtbarer warmer Lichtkegel + Lichtfleck auf dem Stein
    T.coneM = new THREE.MeshBasicMaterial({ color: '#ffd88a', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    T.cone = add(T.lamp, new THREE.CylinderGeometry(0.09, 0.2, LAMP.y - TB.sy - 0.05, 24, 1, true).translate(0, -(LAMP.y - TB.sy - 0.05) / 2, 0), T.coneM, [LAMP.x, LAMP.y - 0.05, LAMP.z], 0, 1, { group: 'tbCone', cast: false, noPass: true });
    T.spotM = new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending });
    T.spot = add(R, new THREE.CircleGeometry(0.2, 32).rotateX(-PI / 2), T.spotM, [SUN.x, TB.sy + 0.026, SUN.z], 0, 1, { group: 'tbSpot', cast: false, noPass: true });
    T.light = new THREE.PointLight('#ffc878', 0, 0.9, 1.6); T.light.position.set(LAMP.x, LAMP.y - 0.06, LAMP.z); R.add(T.light);
    // Kabel runter zur Zeitschaltuhr (an der Rückseite, Steckdosenleiste auf der Ablage)
    const pts = [[px + 0.01, topY - 0.02, pz - 0.012], [px + 0.01, fy, pz - 0.03], [px + 0.02, leg - 0.1, z0 - 0.02], [x1 - 0.12, 0.13, z0 + 0.05]].map(p => new THREE.Vector3(...p));
    add(T.lamp, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.003, 6), mat('#2a2d33'), [0, 0, 0], 0, 1, { group: 'tbCable', cast: false }); }
  // Zeitschaltuhr (Steckdosen-Timer mit Drehscheibe und Reitern) vorne an der Zarge rechts, gut sichtbar
  T.timer = group(R, [x1 - 0.16, leg - 0.045, z1 + 0.004]);
  { add(T.timer, new THREE.BoxGeometry(0.07, 0.07, 0.035).translate(0, 0, 0.0175), mat('#f4f3ef'), [0, 0, 0], 0, 1, { group: 'tbTimer' });
    T.dial = group(T.timer, [0, 0.003, 0.036]);
    add(T.dial, new THREE.CylinderGeometry(0.026, 0.026, 0.008, 28).rotateX(PI / 2), mat('#e9e4d8'), [0, 0, 0], 0, 1, { group: 'tbDial' });
    for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2, on = k >= 7 && k < 19; add(T.dial, boxB(0.003, 0.008, on ? 0.008 : 0.004), mat(on ? '#e8743a' : '#9aa0a8'), [Math.sin(a) * 0.023, Math.cos(a) * 0.023 - 0.004, 0.004], [0, 0, -a], 1, { group: 'tbTab' + (on ? 1 : 0), cast: false }); }
    add(T.dial, new THREE.ConeGeometry(0.004, 0.01, 3), mat('#2f343c'), [0, 0.016, 0.006], 0, 1, { group: 'tbDialP', cast: false });
    add(T.timer, new THREE.CircleGeometry(0.004, 10), mat('#ffb23a'), [0.026, -0.026, 0.0355], 0, 1, { group: 'tbTimerL', cast: false, noPass: true });
    const sun = canvasTex(64, 64, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = '#e8a030'; g.beginPath(); g.arc(W / 2, H / 2, 12, 0, 7); g.fill(); g.strokeStyle = '#e8a030'; g.lineWidth = 4; for (let k = 0; k < 8; k++) { const a = k * PI / 4; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * 18, H / 2 + Math.sin(a) * 18); g.lineTo(W / 2 + Math.cos(a) * 28, H / 2 + Math.sin(a) * 28); g.stroke(); } });
    add(T.timer, new THREE.PlaneGeometry(0.018, 0.018), new THREE.MeshBasicMaterial({ map: sun, transparent: true }), [-0.024, 0.026, 0.0356], 0, 1, { group: 'tbTimerS', cast: false, noPass: true }); }
  // --- Futterstein mit Wildkräutern + Sepiaschale ------------------------------------------------------------------------------
  T.food = group(R, [FOOD.x, TB.sy - 0.004, FOOD.z], [0, -0.3, 0]);
  add(T.food, new THREE.CylinderGeometry(0.1, 0.105, 0.022, 10).translate(0, 0.011, 0), new THREE.MeshLambertMaterial({ color: '#ffffff', map: sandstoneTex() }), [0, 0, 0], 0, [1, 1, 0.75], { group: 'tbFood' });
  T.leaves = []; { const r = rng(95); for (let k = 0; k < 9; k++) { const a = k * 0.72 + r() * 0.3, rr = 0.015 + (k % 3) * 0.02;
    const L = add(T.food, leafShape(0.05 + r() * 0.025, 0.012), mat(['#6fae3e', '#5f9a34', '#86c04e'][k % 3], { side: THREE.DoubleSide }), [Math.cos(a) * rr, 0.024 + k * 0.0006, Math.sin(a) * rr * 0.7], [-PI / 2 + 0.06, 0, a - PI / 2], 1, { group: 'tbLeaf', cast: false }); T.leaves.push(L); }
    for (let k = 0; k < 4; k++) T.leaves.push(add(T.food, new THREE.SphereGeometry(1, 10, 6), mat(k % 2 ? '#f6e27a' : '#ffffff'), [(r() - 0.5) * 0.1, 0.028, (r() - 0.5) * 0.06], 0, [0.009, 0.004, 0.009], { group: 'tbFlower', cast: false })); }   // Blüten (Löwenzahn, Gänseblümchen)
  T.sepia = add(R, new THREE.SphereGeometry(1, 20, 10), mat('#f6f1e6'), [FOOD.x + 0.13, TB.sy + 0.006, FOOD.z - 0.02], [0, 0.6, 0], [0.024, 0.008, 0.055], { group: 'tbSepia' });
  // --- Flache Wasserschale mit Rampe ------------------------------------------------------------------------------------------
  T.water = group(R, [WAT.x, TB.sy - 0.012, WAT.z]);
  { const pts = [[0.0, 0], [WAT.r, 0], [WAT.r + 0.012, 0.028], [WAT.r + 0.002, 0.03], [WAT.r - 0.01, 0.008], [0, 0.008]].map(([x, y]) => new THREE.Vector2(x, y));
    add(T.water, new THREE.LatheGeometry(pts, 32), mat('#c97a52'), [0, 0, 0], 0, [1, 1, 0.82], { group: 'tbBowl' });
    T.wSurf = add(T.water, new THREE.CircleGeometry(WAT.r - 0.004, 32).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: '#9fd0e8', transparent: true, opacity: 0.75 }), [0, 0.022, 0], 0, [1, 1, 0.82], { group: 'tbWater', cast: false, noPass: true });
    T.ripples = [0, 1].map(k => add(T.water, new THREE.RingGeometry(0.02, 0.026, 28).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false }), [0, 0.0235, 0], 0, 1, { group: 'tbRip', cast: false, noPass: true }));
    T.ramp = group(T.water, [WAT.r + 0.004, 0.0, 0.0]);
    add(T.ramp, boxB(0.06, 0.008, 0.06).translate(0.03, 0, 0), new THREE.MeshLambertMaterial({ color: '#ffffff', map: slateTex() }), [0, 0.0, 0], [0, 0, 0.42], 1, { group: 'tbRamp' }); }
  // --- Glasrand oben auf den Holzwänden + Gitterdeckel mit Scharnier hinten + Riegel vorne --------------------------------------
  T.glass = group(R, [cx, fy + wall, cz]);
  { const mk = (pw, axis, px, pz, k) => { const g = new THREE.PlaneGeometry(pw, glass).translate(0, glass / 2, 0); if (axis === 'x') g.rotateY(PI / 2);
      add(T.glass, g, glassM, [px, 0, pz], 0, 1, { group: 'tbGl' + k, cast: false, noPass: true });
      for (const [o, ww] of [[-0.3, 0.03], [-0.24, 0.01], [0.28, 0.02]]) { const sg = new THREE.PlaneGeometry(ww, glass * 0.7).rotateZ(0.5).translate(o * pw, glass / 2, 0); if (axis === 'x') sg.rotateY(PI / 2); add(T.glass, sg, streakM, [px + (axis === 'x' ? 0.001 : 0), 0, pz + (axis === 'x' ? 0 : 0.001)], 0, 1, { group: 'tbGs', cast: false, noPass: true }); }
      add(T.glass, new THREE.BoxGeometry(axis === 'x' ? 0.014 : pw, 0.012, axis === 'x' ? pw : 0.014).translate(0, glass - 0.006, 0), alu, [px, 0, pz], 0, 1, { group: 'tbGR' + k }); };
    mk(w - 0.01, 'z', 0, d / 2 - 0.008, 0); mk(w - 0.01, 'z', 0, -d / 2 + 0.008, 1); mk(d - 0.02, 'x', -w / 2 + 0.008, 0, 2); mk(d - 0.02, 'x', w / 2 - 0.008, 0, 3);
    for (const [px, pz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) add(T.glass, boxB(0.014, glass, 0.014), alu, [px * (w / 2 - 0.007), 0, pz * (d / 2 - 0.007)], 0, 1, { group: 'tbGP' }); }
  T.lidP = group(R, [cx, TB.top, z0 + 0.004]);      // Drehpunkt = Scharnier hinten
  T.lid = group(T.lidP, [0, 0, (d - 0.008) / 2]);
  { const gs = [], lw = w + 0.012, ld = d + 0.004, holeR = 0.15;   // Aussparung für den Lampenschirm (Gitter läuft drum herum)
    const nX = Math.round(lw / 0.028), nZ = Math.round(ld / 0.028), hx = LAMP.x - cx, hz = LAMP.z - (z0 + 0.004) - (d - 0.008) / 2;
    for (let i = 1; i < nX; i++) { const x = -lw / 2 + i * lw / nX; const dx = x - hx;
      if (Math.abs(dx) < holeR) { const hzh = Math.sqrt(holeR * holeR - dx * dx); for (const [a, b] of [[-ld / 2 + 0.01, hz - hzh], [hz + hzh, ld / 2 - 0.01]]) if (b - a > 0.005) { const g = new THREE.CylinderGeometry(0.0016, 0.0016, b - a, 5).rotateX(PI / 2); g.translate(x, 0.004, (a + b) / 2); gs.push(g); } }
      else { const g = new THREE.CylinderGeometry(0.0016, 0.0016, ld - 0.02, 5).rotateX(PI / 2); g.translate(x, 0.004, 0); gs.push(g); } }
    for (let j = 1; j < nZ; j++) { const z = -ld / 2 + j * ld / nZ; const dz = z - hz;
      if (Math.abs(dz) < holeR) { const hxh = Math.sqrt(holeR * holeR - dz * dz); for (const [a, b] of [[-lw / 2 + 0.01, hx - hxh], [hx + hxh, lw / 2 - 0.01]]) if (b - a > 0.005) { const g = new THREE.CylinderGeometry(0.0016, 0.0016, b - a, 5).rotateZ(PI / 2); g.translate((a + b) / 2, 0.007, z); gs.push(g); } }
      else { const g = new THREE.CylinderGeometry(0.0016, 0.0016, lw - 0.02, 5).rotateZ(PI / 2); g.translate(0, 0.007, z); gs.push(g); } }
    add(T.lid, mergeGeometries(gs.map(g => g.toNonIndexed())), metalD, [0, 0, 0], 0, 1, { group: 'tbLidB', cast: false });
    add(T.lid, new THREE.TorusGeometry(holeR, 0.006, 6, 40).rotateX(PI / 2), mat('#4a515c'), [hx, 0.006, hz], 0, 1, { group: 'tbLidR' });
    for (const [px, pz, sw, sd] of [[0, -ld / 2 + 0.012, lw + 0.01, 0.024], [0, ld / 2 - 0.012, lw + 0.01, 0.024], [-lw / 2 + 0.012, 0, 0.024, ld - 0.024], [lw / 2 - 0.012, 0, 0.024, ld - 0.024]]) add(T.lid, boxB(sw, 0.014, sd), mat('#4a515c'), [px, 0, pz], 0, 1, { group: 'tbLidF' });
    for (const s of [-0.35, 0.35]) add(T.lidP, new THREE.CylinderGeometry(0.008, 0.008, 0.06, 10).rotateZ(PI / 2), alu, [s * lw, 0.006, 0], 0, 1, { group: 'tbHinge' }); }
  // Riegel-Schloss vorne Mitte (Frettchen bekommt den Deckel nicht auf)
  T.lock = group(R, [cx, TB.top - 0.03, z1 + 0.012]);
  add(T.lock, boxB(0.06, 0.05, 0.022), mat('#d9b04a'), [0, -0.03, 0], 0, 1, { group: 'tbLockB' });
  add(T.lock, new THREE.TorusGeometry(0.02, 0.005, 8, 18, PI), mat('#c9ccd2'), [0, 0.02, 0], 0, 1, { group: 'tbLockS' });
  add(T.lock, new THREE.CircleGeometry(0.007, 12), mat('#2f343c'), [0, -0.008, 0.0115], 0, 1, { group: 'tbLockK', cast: false, noPass: true });
  // --- Winterstarre-Kühlschrank (links daneben) -----------------------------------------------------------------------------------
  T.fridge = group(R, [FR.x, 0, FR.z]);
  { const { w: fw, d: fd, h: fh } = FR, white = mat('#f4f5f6'), grey = mat('#d8dbe0');
    add(T.fridge, boxB(fw, 0.04, fd), mat('#5d6470'), [0, 0, 0], 0, 1, { group: 'frFeet' });
    add(T.fridge, boxB(fw, fh - 0.04, 0.02), white, [0, 0.04, -fd / 2 + 0.01], 0, 1, { group: 'frBack' });
    for (const s of [-1, 1]) add(T.fridge, boxB(0.02, fh - 0.04, fd), white, [s * (fw / 2 - 0.01), 0.04, 0], 0, 1, { group: 'frSide' });
    add(T.fridge, boxB(fw, 0.02, fd), white, [0, fh - 0.02, 0], 0, 1, { group: 'frTop' }); add(T.fridge, boxB(fw, 0.03, fd), white, [0, 0.04, 0], 0, 1, { group: 'frBot' });
    add(T.fridge, boxB(fw - 0.04, fh - 0.12, 0.004), mat('#e8eef2'), [0, 0.07, -fd / 2 + 0.022], 0, 1, { group: 'frIn', cast: false });
    for (const y of [0.58]) add(T.fridge, boxB(fw - 0.05, 0.006, fd - 0.08), new THREE.MeshLambertMaterial({ color: '#dff0f6', transparent: true, opacity: 0.6 }), [0, y, -0.02], 0, 1, { group: 'frShelf', cast: false });
    T.frLightM = new THREE.MeshBasicMaterial({ color: '#eaf6ff' }); add(T.fridge, boxB(0.08, 0.012, 0.03), T.frLightM, [0, fh - 0.04, -0.05], 0, 1, { group: 'frLamp', cast: false });
    // Box mit Erde-Laub-Gemisch für die Winterstarre (unteres Fach)
    T.frBox = group(T.fridge, [0, 0.075, -0.01]);
    { const bw = fw - 0.08, bd = fd - 0.12, bh = 0.17, wt = 0.006, bm = new THREE.MeshLambertMaterial({ color: '#f2efe6', transparent: true, opacity: 0.55 });   // oben offen
      add(T.frBox, boxB(bw, 0.006, bd), bm, [0, 0, 0], 0, 1, { group: 'frBoxW', cast: false });
      for (const sg of [-1, 1]) { add(T.frBox, boxB(bw, bh, wt), bm, [0, 0, sg * (bd / 2 - wt / 2)], 0, 1, { group: 'frBoxW', cast: false }); add(T.frBox, boxB(wt, bh, bd - 2 * wt), bm, [sg * (bw / 2 - wt / 2), 0, 0], 0, 1, { group: 'frBoxW', cast: false }); } }
    add(T.frBox, boxB(fw - 0.09, 0.15, fd - 0.13), new THREE.MeshLambertMaterial({ color: '#ffffff', map: earthTex() }), [0, 0.005, 0], 0, 1, { group: 'frBoxE', cast: false });
    T.frLeaves = []; { const r = rng(97); for (let k = 0; k < 7; k++) T.frLeaves.push(add(T.frBox, leafShape(0.04, 0.012), mat(['#b8863e', '#9c6a2e', '#c99a4a'][k % 3], { side: THREE.DoubleSide }), [(r() - 0.5) * 0.24, 0.157, (r() - 0.5) * 0.2], [-PI / 2, r() * 6, 0], 1, { group: 'frLeaf', cast: false })); }
    // Tür (Scharnier links), Griff, Thermometer-Anzeige
    T.frDoorP = group(T.fridge, [-fw / 2, 0.04, fd / 2]);
    const door = group(T.frDoorP, [fw / 2, 0, 0.012]);
    add(door, boxB(fw, fh - 0.06, 0.03), white, [0, 0, 0], 0, 1, { group: 'frDoor' });
    add(door, boxB(fw - 0.06, 0.02, 0.02), grey, [0, fh - 0.16, -0.025], 0, 1, { group: 'frDoorS', cast: false });
    add(door, boxB(0.018, 0.22, 0.02), mat('#aeb4bc'), [fw / 2 - 0.035, fh * 0.42, 0.025], 0, 1, { group: 'frHandle' });
    add(door, new THREE.PlaneGeometry(0.11, 0.055), new THREE.MeshBasicMaterial({ map: thermoTex() }), [-0.04, fh - 0.18, 0.0155], 0, 1, { group: 'frThermo', cast: false, noPass: true });
    add(door, boxB(0.13, 0.075, 0.004), mat('#2f343c'), [-0.04, fh - 0.2175, 0.0135], 0, 1, { group: 'frThermoF', cast: false });
    const sf = canvasTex(64, 64, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#6fb6e0'; g.lineWidth = 5; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const a = k * PI / 3; g.beginPath(); g.moveTo(W / 2 - Math.cos(a) * 24, H / 2 - Math.sin(a) * 24); g.lineTo(W / 2 + Math.cos(a) * 24, H / 2 + Math.sin(a) * 24); g.stroke(); } });
    add(door, new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ map: sf, transparent: true }), [0.07, fh - 0.18, 0.0155], 0, 1, { group: 'frSnow', cast: false, noPass: true });
    // Mini-Tannenbaum aus Filz oben drauf (Heiligabend) + Lichterkette am Tischrand
    const tree = group(T.fridge, [0.08, fh, -0.06]); T.xtree = tree;
    add(tree, new THREE.CylinderGeometry(0.03, 0.035, 0.04, 12).translate(0, 0.02, 0), mat('#b8584a'), [0, 0, 0], 0, 1, { group: 'xTreeP' });
    for (let k = 0; k < 3; k++) add(tree, new THREE.ConeGeometry(0.07 - k * 0.018, 0.08, 14).translate(0, 0.04, 0), mat(['#3f7a46', '#4a8a50', '#56985a'][k]), [0, 0.04 + k * 0.05, 0], 0, 1, { group: 'xTree' + k });
    add(tree, new THREE.OctahedronGeometry(0.014), mat('#f2c14e'), [0, 0.22, 0], 0, 1, { group: 'xStar' });
    T.xBalls = []; for (let k = 0; k < 7; k++) { const a = k * 2.1, y = 0.06 + (k % 3) * 0.045; T.xBalls.push(add(tree, new THREE.SphereGeometry(0.009, 10, 8), mat(['#e8584a', '#f2c14e', '#ffffff'][k % 3]), [Math.cos(a) * (0.055 - (k % 3) * 0.015), y, Math.sin(a) * (0.055 - (k % 3) * 0.015)], 0, 1, { group: 'xBall', cast: false })); } }
  T.fairy = []; { for (let k = 0; k < 18; k++) { const u = k / 17, x = x0 + 0.03 + u * (w - 0.06), sag = Math.sin(u * PI * 3) * 0.008;
    T.fairy.push(add(R, new THREE.SphereGeometry(0.006, 8, 6), new THREE.MeshBasicMaterial({ color: ['#ffd27a', '#ff8a7a', '#9fe0ff', '#b8ff9a'][k % 4] }), [x, leg - 0.03 - Math.abs(sag), z1 + 0.006], 0, 1, { group: 'xLight', cast: false, noPass: true })); }
    const pts = []; for (let k = 0; k <= 34; k++) { const u = k / 34; pts.push(new THREE.Vector3(x0 + 0.03 + u * (w - 0.06), leg - 0.025 - Math.abs(Math.sin(u * PI * 3) * 0.008), z1 + 0.004)); }
    T.fairyW = add(R, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0012, 4), mat('#2f4a30'), [0, 0, 0], 0, 1, { group: 'xWire', cast: false }); }
  return T;
}

// v: Bau-Werte 0..1 (siehe TB_FERTIG), tf: Zeit (für Glitzern, Wasser, Lichterkette)
export function applyTisch(O, v, tf = 0) {
  const T = O.tb, sy = (m, u) => { m.visible = u > 0.02; m.scale.y = Math.max(0.001, smooth(u)); }, ps = (m, u, s = 1) => { m.visible = u > 0.02; m.scale.setScalar(s * pop(u)); };
  T.legs.forEach((m, k) => sy(m, clamp01(v.legs * 1.6 - k * 0.12))); T.frame.visible = v.legs > 0.9; T.shelf.visible = v.legs > 0.95; T.cans.forEach((c, k) => ps(c, clamp01(v.legs * 3 - 2 - k * 0.2)));
  T.box.visible = v.box > 0.02; T.box.children[0].scale.set(pop(clamp01(v.box * 2)), 1, pop(clamp01(v.box * 2)));
  T.walls.forEach((m, k) => sy(m, clamp01(v.box * 2 - 1 - k * 0.0)));
  T.box.children[5].visible = v.box > 0.98;
  T.sub.visible = v.sub > 0.02; T.sub.scale.y = Math.max(0.001, smooth(v.sub)); T.pebbles.forEach((m, k) => { m.visible = v.sub > 0.9 + (k % 5) * 0.02; }); T.tufts.forEach((g, k) => ps(g, clamp01(v.sub * 3 - 2 - k * 0.15)));
  T.earth.visible = v.earth > 0.02; T.earth.scale.set(1, Math.max(0.001, smooth(v.earth)), 1); T.moss.forEach((m, k) => { m.visible = v.earth > 0.9; });
  ps(T.cave, v.cave); T.leavesBed.forEach((m, k) => { m.visible = v.cave > 0.6 + k * 0.04; });
  T.stone.visible = v.stone > 0.02; T.stone.scale.set(pop(v.stone), 1, pop(v.stone) * 0.8);
  T.lamp.visible = v.lamp > 0.02; T.shade.position.y = LAMP.y + (1 - smooth(v.lamp)) * 0.6;
  const on = v.lampOn || 0; T.bulbM.emissiveIntensity = 0.05 + 1.2 * on; T.bulbM.color.set(on > 0.5 ? '#fff6dc' : '#d8d2c4');
  T.cone.visible = on > 0.02 && v.lamp > 0.98; T.coneM.opacity = 0.12 * on; T.spot.visible = T.cone.visible && v.stone > 0.5; T.spotM.opacity = 0.11 * on * (0.94 + 0.06 * Math.sin(tf * 3)); T.light.intensity = 0.55 * on;
  ps(T.timer, v.timer); T.dial.rotation.z = -(v.timerT || 0) * PI * 2;
  ps(T.food, v.food); T.leaves.forEach((m, k) => { const u = clamp01((v.leaves || 0) * 1.4 - k * 0.03), b0 = m.userData.s0 || (m.userData.s0 = m.scale.clone()); m.visible = u > 0.02; m.scale.copy(b0).multiplyScalar(Math.max(0.001, pop(u))); });
  T.sepia.visible = v.sepia > 0.02; T.sepia.scale.set(0.024 * pop(v.sepia), 0.008 * pop(v.sepia), 0.055 * pop(v.sepia));
  ps(T.water, v.water); T.wSurf.visible = v.waterFill > 0.02; T.wSurf.position.y = 0.006 + 0.016 * smooth(v.waterFill);
  T.ripples.forEach((m, k) => { const ph = (tf * 0.6 + k * 0.5) % 1; m.visible = v.waterFill > 0.9; m.scale.setScalar(0.6 + ph * 2.4); m.material.opacity = 0.35 * (1 - ph); m.position.y = T.wSurf.position.y + 0.0006; });
  T.ramp.visible = v.ramp > 0.02; T.ramp.scale.set(pop(v.ramp), 1, 1);
  T.glass.visible = v.glass > 0.02; T.glass.scale.y = Math.max(0.001, smooth(v.glass));
  T.lidP.visible = v.lid > 0.02; T.lidP.position.y = TB.top + (1 - smooth(v.lid)) * 0.5; T.lidP.rotation.x = -(v.lidOpen || 0) * 1.25;
  ps(T.lock, v.lock, 1.2); T.lock.children[1].position.y = v.lock > 0.95 ? 0.02 : 0.034;
  T.fridge.visible = v.fridge > 0.02; T.fridge.scale.set(1, Math.max(0.001, smooth(v.fridge)), 1); T.xtree.visible = v.fridge > 0.97; T.xtree.scale.setScalar(pop(clamp01((v.fridge - 0.97) / 0.03)) / Math.max(0.001, smooth(v.fridge))); T.frDoorP.rotation.y = -(v.fridgeOpen || 0) * 1.7;
  ps(T.frBox, v.frBox); T.frLightM.color.set((v.fridgeOpen || 0) > 0.1 ? '#f4fbff' : '#9aa6b0');
  T.fairy.forEach((m, k) => { const b = 0.55 + 0.45 * Math.sin(tf * 2.2 + k * 1.7); m.material.color.setHSL([0.11, 0.02, 0.55, 0.3][k % 4], 0.9, 0.45 + 0.3 * b); });
}
