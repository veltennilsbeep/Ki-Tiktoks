// Tier-Doku Rettungs-Reihe #14 – Farbmaus: Mäusehaus hoch an der rechten Wand über dem Hamster-Gehege (weit weg vom Schlangenhaus),
// Raum-Koordinaten. Wandregal mit 2 Konsolen, Glasbecken (Vorderseite zeigt nach -x), Gitterdeckel mit Riegel,
// dicke Einstreu mit echten Gängen + Heu-Nestkammer hinter der Frontscheibe, 2 Etagen an der Rückwand + Seil, geschlossenes Laufrad,
// Napf + Wasserflasche. Ab Folge 15 alles fertig (MH_FERTIG).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng, smooth, easeOutBack, clamp01 } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const MH = { x0: 2.4, x1: 2.94, z0: 1.8, z1: 2.5, y: 1.3, h: 0.42, t: 0.01 };
MH.cx = (MH.x0 + MH.x1) / 2; MH.cz = (MH.z0 + MH.z1) / 2;
MH.fy = MH.y + 0.02;                      // Glasboden innen
MH.soil = 0.15; MH.sy = MH.fy + MH.soil;  // Einstreu-Oberkante
MH.top = MH.fy + MH.h;                    // Oberkante Glas
MH.tx = 0.075;                            // Gangtiefe hinter der Frontscheibe
export const MS = 0.4;                   // Maus-Skalierung (Ratten-Modell → Farbmaus ~10 cm)
export const MWHEEL = { x: 2.73, z: 2.33, r: 0.12, w: 0.1 };   // Laufrad (Achse entlang x)
export const METAGE = [{ x0: 2.79, x1: MH.x1 - MH.t, z0: 1.83, z1: 2.06, y: MH.sy + 0.11 }, { x0: 2.79, x1: MH.x1 - MH.t, z0: 2.03, z1: 2.24, y: MH.sy + 0.19 }];
export const MBOWL = { x: 2.55, z: 2.2 };
// Gang-Mittellinie (z, y über dem Glasboden, halbe Höhe): Eingang vorne links, runter, Nestkammer, weiter, hoch beim Rad
export const MTUN = [[1.86, 0.15, 0.024], [1.9, 0.11, 0.024], [1.95, 0.075, 0.024], [2.01, 0.055, 0.03], [2.07, 0.05, 0.036], [2.13, 0.055, 0.03], [2.2, 0.06, 0.024], [2.27, 0.07, 0.024], [2.33, 0.1, 0.024], [2.37, 0.15, 0.024]];
export const mtunAt = u => { const n = MTUN.length - 1, f = Math.max(0, Math.min(n - 1e-6, u * n)), i = Math.floor(f), a = MTUN[i], b = MTUN[i + 1], k = f - i; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
export const MH_FERTIG = { brackets: [1, 1], shelf: 1, floor: 1, walls: [1, 1, 1, 1], lid: 1, lidOpen: 0, bolt: 1, soil: 1, dig: 1, nest: 1, flakeT: -1, etage: [1, 1], ladder: 1, rope: 1, wheel: 1, spin: 0, bowl: 1, bottle: 1 };
export const MH_LEER = { brackets: [0, 0], shelf: 0, floor: 0, walls: [0, 0, 0, 0], lid: 0, lidOpen: 0, bolt: 0, soil: 0, dig: 0, nest: 0, flakeT: -1, etage: [0, 0], ladder: 0, rope: 0, wheel: 0, spin: 0, bowl: 0, bottle: 0 };
export const inMH = p => p[0] > MH.x0 + MH.t && p[0] < MH.x1 - MH.t && p[2] > MH.z0 + MH.t && p[2] < MH.z1 - MH.t && p[1] > MH.fy && p[1] < MH.top;

const beddingTex = (seed = 61, base = '#f1e3c4', dark = false) => canvasTex(512, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 2600; i++) { g.strokeStyle = (dark ? ['#c4ab80', '#b09668', '#d2b88a'] : ['#e3cfa4', '#fbf2dc', '#d9c196', '#fff8e8', '#ceb688'])[i % (dark ? 3 : 5)]; g.lineWidth = 1.5 + r() * 2.5;
    const x = r() * W, y = r() * H, a = r() * PI, l = 6 + r() * 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }, [1.5, 1.5]);
const hayTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#c9b35c'; g.fillRect(0, 0, W, H); const r = rng(52);
  for (let i = 0; i < 2400; i++) { g.strokeStyle = ['#e3cf7a', '#a8943e', '#d8c26a', '#9fae58', '#efe09a'][i % 5]; g.lineWidth = 2 + r() * 2; const x = r() * W, y = r() * H, a = r() * PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 28, y + Math.sin(a) * 28); g.stroke(); } });
const seedTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#c89a5a'; g.fillRect(0, 0, W, H); const r = rng(78);
  for (let i = 0; i < 900; i++) { g.fillStyle = ['#3a3a3a', '#f1e6cc', '#d8a948', '#7a5a2e', '#e9c37a', '#b8d07a'][i % 6]; g.beginPath(); g.ellipse(r() * W, r() * H, 3 + r() * 3, 1.6 + r() * 1.5, r() * 3, 0, 7); g.fill(); } });
const woodTex = (c1 = '#e3c08e', seed = 3) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = 'rgba(150,100,55,0.2)'; g.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 2); g.stroke(); } });
const ropeTex = () => canvasTex(128, 64, (g, W, H) => { g.fillStyle = '#c9a46a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8f6c3a'; g.lineWidth = 5; for (let x = -H; x < W + H; x += 14) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + H, H); g.stroke(); } }, [6, 1]);

export function buildMausGlas(R, O) {
  const { x0, x1, z0, z1, y, h, t, cx, cz, fy } = MH, w = x1 - x0, d = z1 - z0;
  const D = O.mh = {};
  const alu = mat('#2f333b'), metalD = mat('#4a515c'), wood = mat('#ffffff', { map: woodTex('#d8b07c', 7) });
  const glassM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
  const streakM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.15, depthWrite: false, side: THREE.DoubleSide });
  // --- Wandregal: 2 Konsolen (schwarzes Metall) + Eichenbrett --------------------------------------------------------------
  D.brackets = [z0 + 0.1, z1 - 0.1].map((zz, k) => { const g = group(R, [2.995, y, zz]);
    add(g, boxB(0.012, 0.012, 0.03).translate(0, -0.012, 0), alu, [-0.006, 0, 0], 0, 1, { group: 'mhBr' + k });
    add(g, new THREE.BoxGeometry(0.5, 0.014, 0.028).translate(-0.25, -0.007, 0), alu, [0, 0, 0], 0, 1, { group: 'mhBr' + k });
    add(g, new THREE.BoxGeometry(0.014, 0.3, 0.028).translate(0, -0.15, 0), alu, [-0.007, 0, 0], 0, 1, { group: 'mhBr' + k });
    const st = new THREE.BoxGeometry(0.014, 0.5, 0.024); st.translate(0, -0.25, 0); add(g, st, alu, [-0.01, -0.004, 0], [0, 0, -0.98], 1, { group: 'mhBr' + k });
    return g; });
  D.shelf = group(R, [x0 + w / 2 - 0.0, y - 0.004, cz]); add(D.shelf, boxB(w + 0.08, 0.026, d + 0.08).translate(0, -0.022, 0), wood, [0.02, 0, 0], 0, 1, { group: 'mhShelf' });
  // --- Bodenrahmen -----------------------------------------------------------------------------------------------------------
  D.floor = group(R, [cx, y, cz]); add(D.floor, boxB(w, 0.02, d), alu, [0, 0, 0], 0, 1, { group: 'mhFloor' });
  add(D.floor, boxB(w - 0.02, 0.002, d - 0.02), mat('#e9e6df'), [0, 0.0195, 0], 0, 1, { group: 'mhFloorP', cast: false });
  // --- Glaswände (Kanten schwarz, Glas nur als Glanz) -------------------------------------------------------------------------
  const pane = (pw, ph, axis) => new THREE.PlaneGeometry(pw, ph).translate(0, ph / 2, 0).rotateY(axis === 'x' ? PI / 2 : 0);
  D.walls = [];
  const mk = (px, pz, pw, ph, axis, k) => { const g = group(R, [px, fy - 0.002, pz]); add(g, pane(pw, ph, axis), glassM, [0, 0, 0], 0, 1, { group: 'mhGl' + k, cast: false, noPass: true });
    const r = rng(5 + k); for (const [o, ww] of [[-0.3, 0.035], [-0.22, 0.012], [0.26, 0.026]]) add(g, new THREE.PlaneGeometry(ww * (0.8 + r() * 0.4), ph * 0.6).rotateZ(0.4).translate(o * pw, ph * 0.5, 0).rotateY(axis === 'x' ? PI / 2 : 0), streakM, [axis === 'x' ? -0.002 : 0, 0, axis === 'x' ? 0 : 0.002], 0, 1, { group: 'mhGlS', cast: false, noPass: true });
    // Kanten: oben + senkrecht
    add(g, new THREE.BoxGeometry(axis === 'x' ? 0.012 : pw, 0.012, axis === 'x' ? pw : 0.012).translate(0, ph - 0.006, 0), alu, [0, 0, 0], 0, 1, { group: 'mhRail' + k });
    for (const s of [-1, 1]) add(g, boxB(0.012, ph, 0.012), alu, [axis === 'x' ? 0 : s * (pw / 2 - 0.006), 0, axis === 'x' ? s * (pw / 2 - 0.006) : 0], 0, 1, { group: 'mhEdge' + k });
    D.walls.push(g); return g; };
  mk(x0 + t / 2, cz, d, h, 'x', 0); mk(x1 - t / 2, cz, d, h, 'x', 1); mk(cx, z0 + t / 2, w - 0.004, h, 'z', 2); mk(cx, z1 - t / 2, w - 0.006, h, 'z', 3);
  // --- Gitterdeckel (Scharnier an der Wandseite x1) + Riegel vorne --------------------------------------------------------
  D.lid = group(R, [x1, MH.top + 0.002, cz]); D.lidIn = group(D.lid, [-w / 2, 0, 0]);
  { const gs = []; const nX = Math.round(w / 0.022), nZ = Math.round(d / 0.022);
    for (let i = 1; i < nX; i++) { const g = new THREE.CylinderGeometry(0.0015, 0.0015, d - 0.02, 5).rotateX(PI / 2); g.translate(-w / 2 + i * w / nX, 0.004, 0); gs.push(g); }
    for (let j = 1; j < nZ; j++) { const g = new THREE.CylinderGeometry(0.0015, 0.0015, w - 0.02, 5).rotateZ(PI / 2); g.translate(0, 0.007, -d / 2 + j * d / nZ); gs.push(g); }
    add(D.lidIn, mergeGeometries(gs.map(g => g.toNonIndexed())), metalD, [0, 0, 0], 0, 1, { group: 'mhLidB', cast: false });
    for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.01, w + 0.012, 0.02], [0, d / 2 - 0.01, w + 0.012, 0.02], [-w / 2 + 0.01, 0, 0.02, d - 0.02], [w / 2 - 0.01, 0, 0.02, d - 0.02]]) add(D.lidIn, boxB(sw, 0.013, sd), alu, [px, 0, pz], 0, 1, { group: 'mhLidF' }); }
  // Riegel: Messing-Platte am Deckelrand vorne + Bolzen, der in eine Öse am Glasrahmen fährt
  D.boltG = group(R, [x0 - 0.008, MH.top - 0.01, cz]);
  add(D.boltG, boxB(0.006, 0.03, 0.07), mat('#c9a43a'), [-0.003, 0, 0], 0, 1, { group: 'mhBoltP' });
  D.boltPin = add(D.boltG, new THREE.CylinderGeometry(0.0055, 0.0055, 0.06, 10).rotateX(PI / 2), mat('#e0bc4a'), [-0.01, 0.018, 0], 0, 1, { group: 'mhBoltPin' });
  add(D.boltPin, new THREE.CylinderGeometry(0.003, 0.003, 0.02, 8), mat('#e0bc4a'), [0, 0.01, 0.012], 0, 1, { group: 'mhBoltPin' });
  add(D.boltG, boxB(0.008, 0.014, 0.014), mat('#c9a43a'), [-0.01, 0.011, 0.05], 0, 1, { group: 'mhBoltEye' });
  // --- Einstreu: Front-Schicht mit echten Gängen + Rest dahinter -------------------------------------------------------------
  const SM = mat('#ffffff', { map: beddingTex() }), SMd = mat('#ffffff', { map: beddingTex(63, '#c9b088', true), color: '#a89880' }), SMt = mat('#ffffff', { map: beddingTex(65, '#ecdcb8') });
  D.soil = group(R, [x0 + t + 0.002, fy, cz]);
  { const W2 = (d - 2 * t - 0.004) / 2, H = MH.soil;
    const P = MTUN.map(([z, yy, r]) => [-(z - cz), yy, r]);
    const left = [], right = [];
    for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; if (ny < 0) { nx = -nx; ny = -ny; }
      left.push([P[i][0] + nx * P[i][2], P[i][1] + ny * P[i][2]]); right.push([P[i][0] - nx * P[i][2], P[i][1] - ny * P[i][2]]); }
    const s2 = new THREE.Shape(); s2.moveTo(-W2, 0); s2.lineTo(W2, 0); s2.lineTo(W2, H);
    const e1 = [left[0], right[0]].sort((p, q) => q[0] - p[0]); s2.lineTo(e1[0][0], H);
    const lower = right[0][0] > left[0][0] ? right : left, upper = lower === right ? left : right;
    lower.forEach(p => s2.lineTo(p[0], Math.min(H, p[1]))); s2.lineTo(lower[lower.length - 1][0], H); s2.lineTo(-W2, H); s2.closePath();
    const isl = new THREE.Shape(); isl.moveTo(upper[0][0], H); [...upper].forEach(p => isl.lineTo(p[0], Math.min(H, p[1]))); isl.lineTo(upper[upper.length - 1][0], H); isl.closePath();
    const ext = (sh) => { const g = new THREE.ExtrudeGeometry(sh, { depth: MH.tx, bevelEnabled: false, curveSegments: 4 }); g.rotateY(PI / 2); return g; };
    add(D.soil, ext(s2), [SM, SMt], [0, 0, 0], 0, 1, { group: 'mhSoil', cast: false });
    add(D.soil, ext(isl), [SM, SMt], [0, 0, 0], 0, 1, { group: 'mhSoil', cast: false });
    const bd = x1 - t - 0.002 - (x0 + t + 0.002) - MH.tx;
    add(D.soil, boxB(bd, H, 2 * W2), [SM, SMd, SM, SM, SM, SM], [MH.tx + bd / 2, 0, 0], 0, 1, { group: 'mhSoilB', cast: false });
    D.mounds = [MTUN[0], MTUN[MTUN.length - 1]].map(([z], k) => add(D.soil, new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2), SM, [MH.tx + 0.04, H - 0.003, (z - cz) + (k ? 0.025 : -0.025)], 0, [0.04, 0.016, 0.035], { group: 'mhMound' + k, cast: false }));
  }
  // Heu-Nest in der Nestkammer (hinter der Frontscheibe)
  { const nk = MTUN[4]; D.nest = add(R, new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI / 2), new THREE.MeshLambertMaterial({ map: hayTex() }), [x0 + t + 0.002 + MH.tx * 0.5, fy + nk[1] - nk[2] + 0.003, nk[0]], 0, [MH.tx * 0.45, 0.02, 0.045], { group: 'mhNest', cast: false }); }
  D.clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), MH.sy); const SMf = mat('#ffffff', { map: SM.map, clippingPlanes: [D.clip] });
  D.fill = []; for (let i = 0; i < MTUN.length - 1; i++) { const a = MTUN[i], b = MTUN[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.025, rr = Math.max(a[2], b[2]) + 0.005;
    const g = group(D.soil, [0, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2 - cz]);
    add(g, new THREE.BoxGeometry(MH.tx - 0.002, 2 * rr, len).translate(MH.tx / 2, 0, 0), SMf, [0, 0, 0], 0, 1, { group: 'mhFill', cast: false });
    g.rotation.x = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); D.fill.push(g); }
  D.flakes = []; { const r = rng(34); for (let k = 0; k < 36; k++) { const m = add(R, new THREE.BoxGeometry(0.012, 0.003, 0.007), mat(['#f1e3c4', '#fbf2dc', '#e3cfa4'][k % 3]), [0, -50, 0], 0, 1, { group: 'mhFlake', cast: false }); m.userData = { x: x0 + 0.05 + r() * (w - 0.1), z: z0 + 0.05 + r() * (d - 0.1), d: r(), s: r() * 9 }; D.flakes.push(m); } }
  // --- Etagen (Holzbretter an der Rückwand) + Leiter zur unteren Etage + Seil von der oberen Etage zur Einstreu ------------
  D.etage = METAGE.map((E, k) => { const g = group(R, [(E.x0 + E.x1) / 2, E.y, (E.z0 + E.z1) / 2]);
    add(g, boxB(E.x1 - E.x0, 0.012, E.z1 - E.z0).translate(0, -0.012, 0), mat('#ffffff', { map: woodTex(k ? '#d9b27a' : '#e8c896', 9 + k) }), [0, 0, 0], 0, 1, { group: 'mhEt' + k });
    add(g, boxB(0.012, 0.03, E.z1 - E.z0).translate(0, -0.042, 0), mat('#c49a62'), [(E.x1 - E.x0) / 2 - 0.006, 0, 0], 0, 1, { group: 'mhEtL' + k });   // Leiste an der Rückscheibe
    g.userData.x0 = g.position.x; return g; });
  D.ladder = group(R, [2.8, MH.sy, 1.95]); { const L = group(D.ladder, [0, 0, 0], [0, 0, 0.62]); const lh = 0.125 / Math.cos(0.62);
    for (const s of [-1, 1]) add(L, new THREE.BoxGeometry(0.007, lh, 0.006).translate(0, lh / 2, 0), mat('#c49a62'), [0, 0, s * 0.025], 0, 1, { group: 'mhLad' });
    for (let k = 1; k < 5; k++) add(L, new THREE.BoxGeometry(0.005, 0.005, 0.05), mat('#d9b27a'), [0, k * lh / 5, 0], 0, 1, { group: 'mhLadR', cast: false }); }
  D.rope = group(R, [0, 0, 0]); { const E = METAGE[1]; const a = new THREE.Vector3(E.x0 + 0.01, E.y - 0.005, E.z0 + 0.1), b = new THREE.Vector3(2.58, MH.sy + 0.004, 2.0), m = a.clone().lerp(b, 0.5); m.y -= 0.02; m.x -= 0.02;
    add(D.rope, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 30, 0.0055, 8, false), mat('#ffffff', { map: ropeTex() }), [0, 0, 0], 0, 1, { group: 'mhRope' });
    add(D.rope, new THREE.SphereGeometry(0.01, 10, 8), mat('#b08850'), [b.x, b.y + 0.004, b.z], 0, 1, { group: 'mhRopeK' }); D.ropeA = a; D.ropeB = b; D.ropeM = m; }
  // --- Laufrad (geschlossen, Achse entlang x, Standfuß an der Rückseite) ---------------------------------------------------
  D.wheel = {}; { const { x, z, r, w: ww } = MWHEEL, sy = MH.sy, cyW = sy + 0.02 + r + 0.008; D.wheel.cy = cyW;
    D.wheel.g = group(R, [x, sy, z]);
    const st = group(D.wheel.g, [ww / 2 + 0.03, 0, 0]); add(st, boxB(0.024, 0.01, 0.15), metalD, [0, 0, 0], 0, 1, { group: 'mhWhSt' }); add(st, boxB(0.014, cyW - sy, 0.024), metalD, [0, 0.008, 0], 0, 1, { group: 'mhWhSt' });
    add(st, new THREE.CylinderGeometry(0.005, 0.005, 0.034, 10).rotateZ(PI / 2), metalD, [-0.016, cyW - sy, 0], 0, 1, { group: 'mhWhSt' });
    D.wheel.rot = group(D.wheel.g, [0, cyW - sy, 0]); D.wheel.spin = group(D.wheel.rot);
    const wm = new THREE.MeshLambertMaterial({ color: '#f29ab8', side: THREE.DoubleSide }), wm2 = mat('#e0709a');
    add(D.wheel.spin, new THREE.CylinderGeometry(r, r, ww, 48, 1, true).rotateZ(PI / 2), wm, [0, 0, 0], 0, 1, { group: 'mhWhRing' });
    add(D.wheel.spin, new THREE.CylinderGeometry(r + 0.005, r + 0.005, 0.008, 48).rotateZ(PI / 2), wm2, [ww / 2, 0, 0], 0, 1, { group: 'mhWhBack' });
    add(D.wheel.spin, new THREE.TorusGeometry(r + 0.002, 0.005, 8, 48).rotateY(PI / 2), wm2, [-ww / 2, 0, 0], 0, 1, { group: 'mhWhLip' });
    for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; add(D.wheel.spin, new THREE.BoxGeometry(ww - 0.01, 0.003, 0.01), mat('#ffd0e0'), [0, Math.cos(a) * (r - 0.003), Math.sin(a) * (r - 0.003)], [a, 0, 0], 1, { group: 'mhWhRib', cast: false }); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; add(D.wheel.spin, new THREE.BoxGeometry(0.003, r * 0.8, 0.012).translate(0, r * 0.45, 0), mat('#c85a86'), [ww / 2 - 0.0055, 0, 0], [a, 0, 0], 1, { group: 'mhWhSpoke', cast: false }); }
    add(D.wheel.spin, new THREE.CylinderGeometry(0.018, 0.018, 0.01, 20).rotateZ(PI / 2), mat('#f4ead2'), [ww / 2 - 0.009, 0, 0], 0, 1, { group: 'mhWhHub' }); }
  // --- Napf + Wasserflasche ---------------------------------------------------------------------------------------------------
  D.bowl = group(R, [MBOWL.x, MH.sy, MBOWL.z]);
  add(D.bowl, new THREE.CylinderGeometry(0.032, 0.027, 0.022, 24, 1, true).translate(0, 0.011, 0), new THREE.MeshLambertMaterial({ color: '#7fb6d6', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'mhBowl' });
  add(D.bowl, new THREE.TorusGeometry(0.032, 0.004, 8, 24).rotateX(PI / 2), mat('#9fcbe4'), [0, 0.022, 0], 0, 1, { group: 'mhBowlR' });
  add(D.bowl, new THREE.SphereGeometry(1, 18, 8, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: seedTex() }), [0, 0.012, 0], 0, [0.028, 0.01, 0.028], { group: 'mhBowlF', cast: false });
  D.bottle = group(R, [2.66, MH.sy + 0.08, z1 - t - 0.02]);
  add(D.bottle, new THREE.CylinderGeometry(0.017, 0.017, 0.11, 16).translate(0, 0.055, 0), new THREE.MeshLambertMaterial({ color: '#bfe6f5', transparent: true, opacity: 0.75 }), [0, 0, 0], 0, 1, { group: 'mhBot' });
  add(D.bottle, new THREE.CylinderGeometry(0.018, 0.018, 0.022, 16).translate(0, 0.011, 0), mat('#e0709a'), [0, -0.004, 0], 0, 1, { group: 'mhBotC' });
  add(D.bottle, new THREE.CylinderGeometry(0.0035, 0.0035, 0.05, 8), mat('#9aa3ad'), [0, -0.024, -0.008], [-0.4, 0, 0], 1, { group: 'mhBotN' });
  return D;
}

const pop = x => Math.max(0.001, easeOutBack(clamp01(x)));
const sy = (m, k) => { m.visible = k > 0.02; m.scale.y = Math.max(0.001, smooth(k)); };
const popS = (m, k) => { m.visible = k > 0.02; m.userData.s0 ??= m.scale.clone(); const c = pop(k); m.scale.set(m.userData.s0.x * c, m.userData.s0.y * c, m.userData.s0.z * c); };
export function applyMausGlas(O, g) {
  const D = O.mh;
  D.brackets.forEach((b, k) => { b.visible = g.brackets[k] > 0.02; b.scale.setScalar(pop(g.brackets[k])); });
  D.shelf.visible = g.shelf > 0.02; D.shelf.scale.set(Math.max(0.001, smooth(g.shelf)), 1, 1); D.shelf.position.x = MH.cx + (1 - smooth(g.shelf)) * 0.27;
  D.floor.visible = g.floor > 0.02; D.floor.scale.set(pop(g.floor), 1, pop(g.floor));
  D.walls.forEach((m, k) => sy(m, g.walls[k]));
  D.lid.visible = g.lid > 0.02; D.lid.position.y = MH.top + 0.002 + (1 - smooth(g.lid)) * 0.35; D.lid.rotation.z = smooth(g.lidOpen || 0) * 1.1;
  D.boltG.visible = g.bolt > 0.02 && (g.lidOpen || 0) < 0.05; D.boltG.scale.setScalar(1.25 * pop(g.bolt)); D.boltPin.position.z = 0.03 - 0.03 * smooth(clamp01((g.bolt - 0.75) * 4));
  D.soil.visible = g.soil > 0.004; D.soil.scale.y = Math.max(0.001, g.soil);
  D.clip.constant = MH.fy + MH.soil * Math.max(0.001, g.soil) - 0.0005;
  D.fill.forEach((f, k) => { const th = (k + 0.6) / D.fill.length; f.visible = g.dig < th; });
  D.mounds.forEach((m, k) => { m.visible = g.dig > (k ? 0.97 : 0.02); });
  popS(D.nest, g.nest); D.nest.visible = D.nest.visible && g.soil > 0.95;
  const sTop = MH.fy + MH.soil * g.soil;
  D.flakes.forEach(m => { const d = m.userData; if (g.flakeT < 0) { m.visible = false; return; } const ph = (g.flakeT * 1.3 + d.d) % 1, yy = MH.top + 0.05 - ph * (MH.top + 0.05 - sTop);
    m.visible = g.flakeT < 4 && yy > sTop + 0.004; m.position.set(d.x + Math.sin(ph * 6 + d.s) * 0.01, yy, d.z); m.rotation.set(d.s + ph * 7, d.s * 2, ph * 5); });
  D.etage.forEach((m, k) => { const u = g.etage[k]; m.visible = u > 0.02; m.position.x = m.userData.x0 - (1 - easeOutBack(clamp01(u))) * 0.25; m.scale.set(1, 1, pop(u)); });
  popS(D.ladder, g.ladder); D.rope.visible = g.rope > 0.02; D.rope.scale.set(1, 1, 1);
  if (D.rope.visible) { const u = smooth(g.rope); D.rope.position.y = (1 - u) * 0.25; }
  popS(D.wheel.g, g.wheel); D.wheel.spin.rotation.x = -g.spin * 9;
  popS(D.bowl, g.bowl); popS(D.bottle, g.bottle);
}
