// Tier-Doku Rettungs-Reihe #7 – Hamster: Glasgehege in der rechten vorderen Ecke (weit weg vom Schlangenhaus), Raum-Koordinaten.
// Vorderseite = x0 (zeigt zur Raummitte, Richtung -x), lange Achse entlang z. Weißer Holz-Unterschrank, Glaswände, 2 Schiebetüren mit Schloss,
// Gitterdach, 27 cm helle Einstreu mit echten Gängen hinter der Frontscheibe, Flüsterrad (Kork-Sockel + Kugellager),
// Zwei-Kammer-Haus (Schlafkammer mit Heu, Vorratskammer mit Körnern, Plexi-Front), Napf, Wasserflasche,
// Korkwand außen an der Seite zum Frettchen-Revier. Ab Folge 8 ist alles fertig da (Bau-Werte = 1).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, canvasTex, rng } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
const PI = Math.PI;

export const HG = { x0: 2.3, x1: 2.86, z0: 1.5, z1: 2.53, cab: 0.5, h: 0.6, t: 0.012 };
HG.cx = (HG.x0 + HG.x1) / 2; HG.cz = (HG.z0 + HG.z1) / 2;
HG.fy = HG.cab + 0.022;                  // Boden innen
HG.soil = 0.27; HG.sy = HG.fy + HG.soil; // Einstreu-Oberkante
HG.top = HG.cab + HG.h;                  // Oberkante Glas
HG.low = 0.32;                           // fester Glasstreifen unten (deckt die Einstreu)
HG.tx = 0.1;                             // Gangtiefe hinter der Scheibe
export const HWHEEL = { x: 2.6, z: 2.24, r: 0.15, w: 0.1 };          // Laufrad (Achse entlang x)
export const HHOUSE = { x0: 2.52, x1: 2.8, z0: 1.57, z1: 1.87, h: 0.16 };   // Zwei-Kammer-Haus (Eingang vorne = -x)
HHOUSE.zm = (HHOUSE.z0 + HHOUSE.z1) / 2;
export const HBOWL = { x: 2.5, z: 2.0 };
// Gang-Mittellinie (z, y über dem Glasboden, halbe Höhe): Eingang vor dem Haus, runter, Nestkammer, hoch zum Ausgang beim Rad
export const HTUN = [[1.66, 0.31, 0.056], [1.72, 0.22, 0.056], [1.79, 0.155, 0.056], [1.88, 0.11, 0.056], [1.98, 0.095, 0.056], [2.06, 0.1, 0.058], [2.13, 0.11, 0.07], [2.2, 0.115, 0.072], [2.27, 0.13, 0.058], [2.32, 0.2, 0.056], [2.36, 0.31, 0.056]];
export const htunAt = u => { const n = HTUN.length - 1, f = Math.max(0, Math.min(n - 1e-6, u * n)), i = Math.floor(f), a = HTUN[i], b = HTUN[i + 1], k = f - i; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };

// helle Hamster-Einstreu (Hanf/Holz) – Fasern, Späne, ein paar Heuhalme
const beddingTex = (seed = 41, base = '#e9d6ad', dark = false) => canvasTex(512, 512, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 2600; i++) { g.strokeStyle = (dark ? ['#b8996a', '#a68858', '#c9ab78', '#9c7e50'] : ['#d9c08e', '#f4e6c4', '#cfb37e', '#fbf0d6', '#c7a774'])[i % (dark ? 4 : 5)]; g.lineWidth = 1.5 + r() * 2.5;
    const x = r() * W, y = r() * H, a = r() * PI, l = 6 + r() * 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 60; i++) { g.strokeStyle = ['#c9b35c', '#b8a24c'][i % 2]; g.lineWidth = 2; const x = r() * W, y = r() * H, a = r() * PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); g.stroke(); } }, [1.5, 1.5]);
const hayTex = () => canvasTex(512, 512, (g, W, H) => { g.fillStyle = '#c9b35c'; g.fillRect(0, 0, W, H); const r = rng(51);
  for (let i = 0; i < 2400; i++) { g.strokeStyle = ['#e3cf7a', '#a8943e', '#d8c26a', '#9fae58', '#efe09a'][i % 5]; g.lineWidth = 2 + r() * 2; const x = r() * W, y = r() * H, a = r() * PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 28, y + Math.sin(a) * 28); g.stroke(); } });
const seedTex = () => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#c89a5a'; g.fillRect(0, 0, W, H); const r = rng(77);
  for (let i = 0; i < 900; i++) { const c = ['#3a3a3a', '#f1e6cc', '#d8a948', '#7a5a2e', '#e9c37a', '#b8d07a'][i % 6]; g.fillStyle = c; g.beginPath(); g.ellipse(r() * W, r() * H, 3 + r() * 3, 1.6 + r() * 1.5, r() * 3, 0, 7); g.fill(); } });
const woodTex = (c1 = '#e3c08e', seed = 3) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = c1; g.fillRect(0, 0, W, H); const r = rng(seed);
  g.strokeStyle = 'rgba(150,100,55,0.18)'; g.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 5, W * 0.7, y - 5, W, y + 2); g.stroke(); } });
const corkTex = (seed = 13) => canvasTex(256, 256, (g, W, H) => { g.fillStyle = '#b07a48'; g.fillRect(0, 0, W, H); const r = rng(seed);
  for (let i = 0; i < 1800; i++) { g.fillStyle = ['#9a6538', '#c48c58', '#8a5a30', '#d29c66'][i % 4]; g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 2.4, 0, 7); g.fill(); } }, [2, 2]);

export function buildHamGlas(R, O) {
  const { x0, x1, z0, z1, cab, h, t, cx, cz, fy } = HG, w = x1 - x0, d = z1 - z0;
  const D = O.hg = {};
  const alu = mat('#c9ced6'), metalD = mat('#5d6470'), cabM = mat('#f6f3ee'), cabD = mat('#ebe6de');
  const glassM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide });
  const streakM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  // --- Unterschrank (weißes Holz, 2 Türen nach -x, Eichenplatte) ---------------------------------------------------------
  D.cab = group(R, [cx, 0, cz]);
  add(D.cab, boxB(w + 0.02, 0.05, d + 0.02), mat('#d8d2c8'), [0, 0, 0], 0, 1, { group: 'hgSock' });
  add(D.cab, boxB(w + 0.02, cab - 0.05 - 0.025, d + 0.02), cabM, [0, 0.05, 0], 0, 1, { group: 'hgCab' });
  add(D.cab, boxB(w + 0.04, 0.025, d + 0.04), mat('#ffffff', { map: woodTex('#d8b07c', 7) }), [0, cab - 0.025, 0], 0, 1, { group: 'hgCabTop' });
  for (let k = 0; k < 2; k++) { const dz = -d / 2 + 0.02 + (k + 0.5) * (d - 0.04) / 2; add(D.cab, boxB(0.012, cab - 0.13, (d - 0.04) / 2 - 0.02), cabD, [-w / 2 - 0.016, 0.075, dz], 0, 1, { group: 'hgCabD' + k });
    add(D.cab, new THREE.SphereGeometry(0.012, 12, 8), mat('#c9a64a'), [-w / 2 - 0.03, cab * 0.6, dz + (k ? -1 : 1) * ((d - 0.04) / 2) * 0.38], 0, 1, { group: 'hgCabG' + k }); }
  // --- Boden ---------------------------------------------------------------------------------------------------------------
  D.floor = group(R, [cx, cab, cz]); add(D.floor, boxB(w, 0.022, d), mat('#9aa3ad'), [0, 0, 0], 0, 1, { group: 'hgFloor' });
  // --- Eckpfosten (Alu) ----------------------------------------------------------------------------------------------------
  D.posts = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z], k) => add(R, boxB(0.018, h - 0.02, 0.018), alu, [x + (x < cx ? 0.009 : -0.009), cab + 0.02, z + (z < cz ? 0.009 : -0.009)], 0, 1, { group: 'hgPost' + k }));
  // --- Glaswände --------------------------------------------------------------------------------------------------------------
  const pane = (pw, ph, axis) => new THREE.PlaneGeometry(pw, ph).translate(0, ph / 2, 0).rotateY(axis === 'x' ? PI / 2 : 0);
  const streaks = (g, pw, ph, axis, seed) => { const r = rng(seed); for (const [o, ww] of [[-0.3, 0.04], [-0.22, 0.014], [0.25, 0.03]]) add(g, new THREE.PlaneGeometry(ww * (0.8 + r() * 0.4), ph * 0.6).rotateZ(0.4).translate(o * pw, ph * 0.5, 0).rotateY(axis === 'x' ? PI / 2 : 0), streakM, [axis === 'x' ? -0.002 : 0, 0, axis === 'x' ? 0 : 0.002], 0, 1, { group: 'hgGlS', cast: false, noPass: true }); };
  D.walls = [];
  const mk = (px, pz, pw, ph, axis, k, y0 = fy - 0.02) => { const g = group(R, [px, y0, pz]); add(g, pane(pw, ph, axis), glassM, [0, 0, 0], 0, 1, { group: 'hgGl' + k, cast: false, noPass: true }); streaks(g, pw, ph, axis, 5 + k);
    add(g, new THREE.BoxGeometry(axis === 'x' ? 0.016 : pw, 0.016, axis === 'x' ? pw : 0.016).translate(0, ph - 0.008, 0), alu, [0, 0, 0], 0, 1, { group: 'hgRail' + k });
    D.walls.push(g); return g; };
  mk(x1 - t / 2, cz, d - 0.02, h - 0.02, 'x', 0); mk(cx, z0 + t / 2, w - 0.02, h - 0.02 + 0.004, 'z', 1); mk(cx, z1 - t / 2, w - 0.02, h - 0.02 + 0.006, 'z', 2);
  mk(x0 + t / 2, cz, d - 0.02, HG.low, 'x', 3);
  D.rail = add(R, boxB(0.03, 0.016, d), alu, [x0 + 0.012, fy - 0.02 + HG.low - 0.002, cz], 0, 1, { group: 'hgFRail' });
  D.doors = [-1, 1].map((s, k) => { const dh = h - 0.02 - HG.low - 0.016, dw = d / 2 + 0.02; const g = group(R, [x0 + 0.006 + k * 0.01, fy - 0.02 + HG.low + 0.014, cz + s * d / 4]);
    add(g, pane(dw, dh, 'x'), glassM, [0, 0, 0], 0, 1, { group: 'hgDoorG' + k, cast: false, noPass: true }); streaks(g, dw, dh, 'x', 21 + k);
    for (const zz of [-dw / 2, dw / 2]) add(g, boxB(0.012, dh, 0.014), alu, [0, 0, zz], 0, 1, { group: 'hgDoorF' + k });
    add(g, boxB(0.006, 0.03, 0.02), alu, [-0.005, dh * 0.45, -s * (dw / 2 - 0.04)], 0, 1, { group: 'hgDoorH' + k });
    g.userData = { s, z0: cz + s * d / 4 }; return g; });
  D.lock = group(R, [x0 - 0.016, fy - 0.02 + HG.low + 0.13, cz]);
  add(D.lock, boxB(0.022, 0.05, 0.06), mat('#d9b04a'), [0, -0.05, 0], [0, PI / 2, 0], 1, { group: 'hgLockB' });
  add(D.lock, new THREE.TorusGeometry(0.02, 0.005, 8, 18, PI), mat('#c9ccd2'), [0, 0, 0], [0, PI / 2, 0], 1, { group: 'hgLockS' });
  add(D.lock, new THREE.CircleGeometry(0.007, 12), mat('#2f343c'), [-0.012, -0.028, 0], [0, -PI / 2, 0], 1, { group: 'hgLockK', cast: false, noPass: true });
  // --- Gitterdach ----------------------------------------------------------------------------------------------------------
  D.roof = group(R, [cx, HG.top, cz]);
  { const gs = []; const nX = Math.round(w / 0.03), nZ = Math.round(d / 0.03);
    for (let i = 1; i < nX; i++) { const g = new THREE.CylinderGeometry(0.0018, 0.0018, d - 0.02, 5).rotateX(PI / 2); g.translate(-w / 2 + i * w / nX, 0.004, 0); gs.push(g); }
    for (let j = 1; j < nZ; j++) { const g = new THREE.CylinderGeometry(0.0018, 0.0018, w - 0.02, 5).rotateZ(PI / 2); g.translate(0, 0.008, -d / 2 + j * d / nZ); gs.push(g); }
    add(D.roof, mergeGeometries(gs.map(g => g.toNonIndexed())), metalD, [0, 0, 0], 0, 1, { group: 'hgRoofB', cast: false });
    for (const [px, pz, sw, sd] of [[0, -d / 2 + 0.012, w + 0.016, 0.024], [0, d / 2 - 0.012, w + 0.016, 0.024], [-w / 2 + 0.012, 0, 0.024, d - 0.024], [w / 2 - 0.012, 0, 0.024, d - 0.024]]) add(D.roof, boxB(sw, 0.014, sd), mat('#4a515c'), [px, 0, pz], 0, 1, { group: 'hgRoofF' }); }
  // --- Einstreu: Front-Schicht mit echten Gängen + Rest dahinter ----------------------------------------------------------
  const SM = mat('#ffffff', { map: beddingTex() }), SMd = mat('#ffffff', { map: beddingTex(43, '#b89a6c', true), color: '#9a8a78' }), SMt = mat('#ffffff', { map: beddingTex(45, '#e2cd9e') });
  D.soil = group(R, [x0 + t + 0.002, fy, cz]);
  { const W2 = (d - 2 * t - 0.004) / 2, H = HG.soil;
    const P = HTUN.map(([z, y, r]) => [-(z - cz), y, r]);
    const left = [], right = [];
    for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; if (ny < 0) { nx = -nx; ny = -ny; }
      left.push([P[i][0] + nx * P[i][2], P[i][1] + ny * P[i][2]]); right.push([P[i][0] - nx * P[i][2], P[i][1] - ny * P[i][2]]); }
    const s2 = new THREE.Shape(); s2.moveTo(-W2, 0); s2.lineTo(W2, 0); s2.lineTo(W2, H);
    const e1 = [left[0], right[0]].sort((p, q) => q[0] - p[0]);
    s2.lineTo(e1[0][0], H);
    const lower = right[0][0] > left[0][0] ? right : left, upper = lower === right ? left : right;
    lower.forEach(p => s2.lineTo(p[0], Math.min(H, p[1])));
    s2.lineTo(lower[lower.length - 1][0], H);
    s2.lineTo(-W2, H); s2.closePath();
    const isl = new THREE.Shape(); isl.moveTo(upper[0][0], H); [...upper].forEach(p => isl.lineTo(p[0], Math.min(H, p[1]))); isl.lineTo(upper[upper.length - 1][0], H); isl.closePath();
    const ext = (sh) => { const g = new THREE.ExtrudeGeometry(sh, { depth: HG.tx, bevelEnabled: false, curveSegments: 4 }); g.rotateY(PI / 2); return g; };
    D.soilFront = add(D.soil, ext(s2), [SM, SMt], [0, 0, 0], 0, 1, { group: 'hgSoil', cast: false });
    D.soilIsl = add(D.soil, ext(isl), [SM, SMt], [0, 0, 0], 0, 1, { group: 'hgSoil', cast: false });
    const bd = x1 - t - 0.002 - (x0 + t + 0.002) - HG.tx;
    add(D.soil, boxB(bd, H, 2 * W2), [SM, SMd, SM, SM, SM, SM], [HG.tx + bd / 2, 0, 0], 0, 1, { group: 'hgSoilB', cast: false });
    const nest = HTUN[7]; add(D.soil, new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI / 2), new THREE.MeshLambertMaterial({ map: hayTex() }), [HG.tx * 0.5, nest[1] - nest[2] + 0.004, nest[0] - cz], 0, [HG.tx * 0.45, 0.024, 0.055], { group: 'hgNest', cast: false });
    D.mounds = [HTUN[0], HTUN[HTUN.length - 1]].map(([z], k) => add(D.soil, new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2), SM, [HG.tx + 0.05, H - 0.004, (z - cz) + (k ? 0.03 : -0.03)], 0, [0.05, 0.022, 0.045], { group: 'hgMound' + k, cast: false }));
  }
  D.clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), HG.sy); const SMf = mat('#ffffff', { map: SM.map, clippingPlanes: [D.clip] });
  D.fill = []; for (let i = 0; i < HTUN.length - 1; i++) { const a = HTUN[i], b = HTUN[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.03, rr = Math.max(a[2], b[2]) + 0.006;
    const g = group(D.soil, [0, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2 - cz]);
    add(g, new THREE.BoxGeometry(HG.tx - 0.002, 2 * rr, len).translate(HG.tx / 2, 0, 0), SMf, [0, 0, 0], 0, 1, { group: 'hgFill', cast: false });
    g.rotation.x = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    D.fill.push(g); }
  // Einstreu-Flocken, die beim Einfüllen von oben rieseln
  D.flakes = []; { const r = rng(33); for (let k = 0; k < 40; k++) { const m = add(R, new THREE.BoxGeometry(0.014, 0.003, 0.008), mat(['#e9d6ad', '#f4e6c4', '#d9c08e'][k % 3]), [0, -50, 0], 0, 1, { group: 'hgFlake', cast: false }); m.userData = { x: x0 + 0.06 + r() * (w - 0.12), z: z0 + 0.06 + r() * (d - 0.12), d: r(), s: r() * 9 }; D.flakes.push(m); } }
  // --- Laufrad (Achse entlang x): Standfuß auf der Rückseite, geschlossene Lauffläche ------------------------------------
  D.wheel = {}; { const { x, z, r, w: ww } = HWHEEL, sy = HG.sy, cyW = sy + 0.03 + r + 0.012;
    D.wheel.cy = cyW;
    D.wheel.stand = group(R, [x + ww / 2 + 0.04, sy, z]);
    add(D.wheel.stand, boxB(0.03, 0.012, 0.2), metalD, [0, 0, 0], 0, 1, { group: 'hgWhStand' });
    add(D.wheel.stand, boxB(0.018, cyW - sy, 0.03), metalD, [0, 0.01, 0], 0, 1, { group: 'hgWhStand' });
    D.wheel.rot = group(R, [x, cyW, z]); D.wheel.spin = group(D.wheel.rot);
    const wm = new THREE.MeshLambertMaterial({ color: '#7cc4a8', side: THREE.DoubleSide }), wm2 = mat('#5aa88c');
    add(D.wheel.spin, new THREE.CylinderGeometry(r, r, ww, 56, 1, true).rotateZ(PI / 2), wm, [0, 0, 0], 0, 1, { group: 'hgWhRing' });
    add(D.wheel.spin, new THREE.CylinderGeometry(r + 0.006, r + 0.006, 0.01, 56).rotateZ(PI / 2), wm2, [ww / 2, 0, 0], 0, 1, { group: 'hgWhBack' });
    add(D.wheel.spin, new THREE.TorusGeometry(r + 0.002, 0.006, 8, 56).rotateY(PI / 2), wm2, [-ww / 2, 0, 0], 0, 1, { group: 'hgWhLip' });
    for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; add(D.wheel.spin, new THREE.BoxGeometry(ww - 0.01, 0.004, 0.012), mat('#bfe6d6'), [0, Math.cos(a) * (r - 0.003), Math.sin(a) * (r - 0.003)], [a, 0, 0], 1, { group: 'hgWhRib', cast: false }); }
    // Speichen-Muster auf der Rückscheibe (damit man das Drehen von vorne sieht)
    for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; add(D.wheel.spin, new THREE.BoxGeometry(0.003, r * 0.8, 0.014).translate(0, r * 0.45, 0), mat('#4a9a7e'), [ww / 2 - 0.0065, 0, 0], [a, 0, 0], 1, { group: 'hgWhSpoke', cast: false }); }
    add(D.wheel.spin, new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20).rotateZ(PI / 2), mat('#f4ead2'), [ww / 2 - 0.01, 0, 0], 0, 1, { group: 'hgWhHub' });
    // Kugellager an der Achse (glänzender Ring mit Kugeln) – kommt beim „Flüsterrad“
    // Achse vom Standfuß zur Nabe (immer da)
    add(D.wheel.stand, new THREE.CylinderGeometry(0.006, 0.006, 0.04, 10).rotateZ(PI / 2), metalD, [-0.02, cyW - sy, 0], 0, 1, { group: 'hgWhStand' });
    D.wheel.bear = group(R, [x + ww / 2 + 0.018, cyW, z]);
    add(D.wheel.bear, new THREE.TorusGeometry(0.03, 0.008, 12, 28).rotateY(PI / 2), mat('#eef1f6'), [0, 0, 0], 0, 1, { group: 'hgBear' });
    for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; add(D.wheel.bear, new THREE.SphereGeometry(0.0062, 12, 8), mat('#ffffff'), [0.005, Math.cos(a) * 0.03, Math.sin(a) * 0.03], 0, 1, { group: 'hgBear' }); }
    add(D.wheel.bear, new THREE.CylinderGeometry(0.016, 0.016, 0.018, 18).rotateZ(PI / 2), mat('#b8c0ca'), [0.002, 0, 0], 0, 1, { group: 'hgBear' });
    // Kork-Sockel unter dem Rad (dämpft)
    D.wheel.cork = group(R, [x + 0.01, sy, z]);
    add(D.wheel.cork, boxB(ww + 0.07, 0.03, 0.26), mat('#ffffff', { map: corkTex(17) }), [0, 0, 0], 0, 1, { group: 'hgWhCork' }); }
  // --- Napf (Keramik) mit Körnern ---------------------------------------------------------------------------------------------
  D.bowl = group(R, [HBOWL.x, HG.sy, HBOWL.z]);
  add(D.bowl, new THREE.CylinderGeometry(0.045, 0.038, 0.03, 28, 1, true).translate(0, 0.015, 0), new THREE.MeshLambertMaterial({ color: '#e5795e', side: THREE.DoubleSide }), [0, 0, 0], 0, 1, { group: 'hgBowl' });
  add(D.bowl, new THREE.TorusGeometry(0.045, 0.005, 8, 28).rotateX(PI / 2), mat('#f08f74'), [0, 0.03, 0], 0, 1, { group: 'hgBowlR' });
  add(D.bowl, new THREE.CylinderGeometry(0.038, 0.038, 0.004, 28), mat('#e5795e'), [0, 0.002, 0], 0, 1, { group: 'hgBowlB' });
  D.bowlFill = add(D.bowl, new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: seedTex() }), [0, 0.016, 0], 0, [0.04, 0.014, 0.04], { group: 'hgBowlF', cast: false });
  // --- Zwei-Kammer-Haus: Boden, Wände, Trennwand, Dach (Holz), Plexi-Front, Eingänge --------------------------------------
  D.house = {}; { const H0 = HHOUSE, hw = H0.x1 - H0.x0, hd = H0.z1 - H0.z0, hh = H0.h, th = 0.012, hx = (H0.x0 + H0.x1) / 2, sy = HG.sy;
    const hm = mat('#ffffff', { map: woodTex('#e8c896', 9) }), hm2 = mat('#ffffff', { map: woodTex('#d9b27a', 11) });
    D.house.floor = group(R, [hx, sy + 0.002, H0.zm]); add(D.house.floor, boxB(hw, 0.008, hd), hm2, [0, 0, 0], 0, 1, { group: 'hhFloor' });
    D.house.walls = [];
    // Rückwand (x1) und Seitenwände (z0, z1) – Seitenwand z1 hat ein rundes Loch (zweiter Ausgang)
    { const g = group(R, [H0.x1 - th / 2, sy + 0.01, H0.zm]); add(g, boxB(th, hh, hd), hm, [0, 0, 0], 0, 1, { group: 'hhWallB' }); D.house.walls.push(g); }
    for (const [zz, k] of [[H0.z0 + th / 2, 1], [H0.z1 - th / 2, 2]]) { const g = group(R, [hx, sy + 0.01, zz]); const sw2 = hw / 2 - th - 0.001;
      const s = new THREE.Shape(); s.moveTo(-sw2, 0); s.lineTo(sw2, 0); s.lineTo(sw2, hh - 0.002); s.lineTo(-sw2, hh - 0.002); s.closePath();
      if (k === 2) { const p = new THREE.Path(); p.absarc(-0.02, 0.04, 0.03, 0, PI * 2, true); s.holes.push(p); }
      const geo = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 18 }); geo.translate(0, 0, -th / 2);
      add(g, geo, hm, [0, 0, 0], 0, 1, { group: 'hhWallS' + k }); D.house.walls.push(g); }
    // Front (x0): Holzrahmen mit Bogen-Eingang links unten + großem Plexi-Fenster (damit man in beide Kammern sieht)
    { const g = group(R, [H0.x0 + th / 2, sy + 0.01, H0.zm]); const s = new THREE.Shape(); s.moveTo(-hd / 2, 0); s.lineTo(hd / 2, 0); s.lineTo(hd / 2, hh); s.lineTo(-hd / 2, hh); s.closePath();
      const win = new THREE.Path(); win.moveTo(-hd / 2 + 0.025, 0.035); win.lineTo(-hd / 2 + 0.025, hh - 0.025); win.lineTo(hd / 2 - 0.025, hh - 0.025); win.lineTo(hd / 2 - 0.025, 0.035); win.closePath(); s.holes.push(win);
      const geo = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); geo.translate(0, 0, -th / 2); geo.rotateY(-PI / 2);
      add(g, geo, hm, [0, 0, 0], 0, 1, { group: 'hhFront' });
      // (offenes Fenster – keine Plexischeibe, die flackert an den Kanten)
      D.house.walls.push(g); }
    // Eingang: Rampe vom Gang-Ausgang zur Seitentür z0? -> Eingang ist das Loch in der Seitenwand z1 (Richtung Napf)
    // Trennwand mit Durchgang
    D.house.div = group(R, [hx + 0.01, sy + 0.01, H0.zm]);
    { const s = new THREE.Shape(); s.moveTo(-hw / 2 + th + 0.004, 0); s.lineTo(hw / 2 - th - 0.014, 0); s.lineTo(hw / 2 - th - 0.014, hh - 0.004); s.lineTo(-hw / 2 + th + 0.004, hh - 0.004); s.closePath();
      const p = new THREE.Path(); p.absarc(0.04, 0.0, 0.032, 0, PI, false); p.closePath(); s.holes.push(p);
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false, curveSegments: 14 }); geo.translate(-0.01, 0, -0.005); add(D.house.div, geo, hm2, [0, 0, 0], 0, 1, { group: 'hhDiv' }); }
    // Dach (flach, überstehend) – senkt sich
    D.house.roof = group(R, [hx, sy + 0.01 + hh, H0.zm]); add(D.house.roof, boxB(hw + 0.03, 0.014, hd + 0.03), mat('#ffffff', { map: woodTex('#b98a55', 12) }), [0, 0, 0], 0, 1, { group: 'hhRoof' });
    // Inhalt: Heu-Nest (Schlafkammer, z0-Seite) + Körnerhaufen (Vorratskammer, z1-Seite)
    D.house.nest = add(R, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI / 2), new THREE.MeshLambertMaterial({ map: hayTex() }), [hx + 0.01, sy + 0.01, H0.z0 + hd * 0.26], 0, [0.1, 0.035, 0.06], { group: 'hhNest', cast: false });
    D.house.seeds = add(R, new THREE.SphereGeometry(1, 18, 10, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: seedTex() }), [hx + 0.02, sy + 0.01, H0.z1 - hd * 0.24], 0, [0.075, 0.032, 0.05], { group: 'hhSeeds', cast: false });
    D.house.seeds2 = add(R, new THREE.SphereGeometry(1, 14, 8, 0, PI * 2, 0, PI / 2), mat('#ffffff', { map: seedTex() }), [hx - 0.04, sy + 0.01, H0.z1 - hd * 0.18], 0, [0.04, 0.018, 0.035], { group: 'hhSeeds', cast: false });
  }
  // Körner, die aus den Backen in die Vorratskammer fallen
  D.drops = []; { const r = rng(57); for (let k = 0; k < 18; k++) { const m = add(R, new THREE.SphereGeometry(1, 8, 6), mat(['#3a3a3a', '#f1e6cc', '#d8a948', '#7a5a2e'][k % 4]), [0, -50, 0], 0, [0.006, 0.0035, 0.004], { group: 'hgDrop', cast: false }); m.userData = { a: r() * PI * 2, d: r(), v: 0.5 + r() * 0.5 }; D.drops.push(m); } }
  // --- Wasserflasche an der Seitenscheibe (z1) -------------------------------------------------------------------------------
  D.bottle = group(R, [cx + 0.1, HG.sy + 0.11, z1 - t - 0.025]);
  add(D.bottle, new THREE.CylinderGeometry(0.022, 0.022, 0.14, 18).translate(0, 0.07, 0), new THREE.MeshLambertMaterial({ color: '#bfe6f5', transparent: true, opacity: 0.7 }), [0, 0, 0], 0, 1, { group: 'hgBot' });
  add(D.bottle, new THREE.CylinderGeometry(0.023, 0.023, 0.028, 18).translate(0, 0.014, 0), mat('#5aa88c'), [0, -0.005, 0], 0, 1, { group: 'hgBotC' });
  add(D.bottle, new THREE.CylinderGeometry(0.004, 0.004, 0.06, 8), mat('#9aa3ad'), [0, -0.03, -0.01], [-0.4, 0, 0], 1, { group: 'hgBotN' });
  // --- Korkwand außen an der Seitenscheibe z0 (Richtung Frettchen-Revier): Platten fahren nacheinander hoch -------------
  D.cork = []; { const cm = mat('#ffffff', { map: corkTex(23) }), n = 3, cw = (w + 0.02) / n;
    for (let k = 0; k < n; k++) { const g = group(R, [x0 - 0.01 + cw * (k + 0.5), cab + 0.004, z0 - 0.02]); add(g, boxB(cw - 0.004, h + 0.03, 0.018), cm, [0, 0, 0], 0, 1, { group: 'hgCork' + k });
      // ein paar Efeu-Blätter oben auf der Korkwand
      for (let l = 0; l < 3; l++) add(g, new THREE.SphereGeometry(1, 10, 6), mat(['#4f8f4a', '#5f9f55', '#3f7f3a'][l]), [(l - 1) * 0.05, h + 0.02 - l * 0.03, -0.012], [0.3, l, 0.4], [0.025, 0.006, 0.018], { group: 'hgIvy' + k, cast: false });
      D.cork.push(g); } }
  return D;
}
