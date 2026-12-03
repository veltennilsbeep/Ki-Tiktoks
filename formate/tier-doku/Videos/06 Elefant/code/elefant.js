// Tier-Doku #6 – Elefant: Wohnviertel mit 6 Gärten, Straße, Häuser + alle Bauten. Einheiten = Meter.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, add as add0, group, box, canvasTex, rng, lerp, smooth, clamp01, easeOutBack } from './engine.js';
const add = (p, g, m, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, opts = {}) => add0(p, g, m, pos, typeof rot === 'number' ? [0, 0, 0] : rot, scl, opts);

export const PW = 11, XC = i => -27.5 + PW * i;          // Grundstücke 0..5, unseres = 2, Müller = 3
export const OURS = 2, MUELLER = 3;
export const HZ0 = -3, HZ1 = 6, EAVE = 6;                // Häuser
export const GZ0 = 6, GZ1 = 36;                          // Gärten
export const HEDGE_X = [-22, -11, 0, 11, 22];
export const POOL = { x0: 0.6, x1: 10.6, z0: 12, z1: 18, D: 1.3 };
export const WALLOW = { x: -18.6, z: 14.5, r: 2.8, D: 0.5 };
export const SAND = { x: -13.3, z: 14.5, w: 4.2, d: 5.2 };
export const LOGT = { x: -15.5, z: 25.5 };
export const GARAGE = { x0: -2.9, x1: -0.1, z0: -3, z1: 3.2, H: 2.7 };
export const TROUGH = { x: 0, z: 27.5, w: 4.2, d: 1.8, h: 0.9 };
export const STALL = { x0: -22, x1: 12, zc: -11, R: 4.9 };
export const SHED = { x: -28.5, z: 28.5 };
export const TRAMP = { x: 15.5, z: 22.5, r: 1.9, h: 0.9 };
export const TREES = [[-17.5, 30.5], [-6.5, 31], [20, 31], [28.5, 16], [-30, 15]];   // Netze in 0..3
export const WIN = { x: -7.3, y: 4.3, w: 1.3, h: 1.2 };  // offenes Fenster 1. Stock, unser Haus hinten
export const FENCE_PTS = [];                              // neuer Außenzaun (Pfosten)

function st(m, key) { m.userData.merge = key; return m; }
function addS(parent, geo, material, pos, rot = [0, 0, 0], scl = 1, key = 'static', opts = {}) { return st(add(parent, geo, material, pos, rot, scl, opts), key); }
const boxB = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return g; };
function prism(w, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g;
}
const NP = { cast: false, receive: false, noPass: true };
const rectPath = (x0, z0, x1, z1) => { const p = new THREE.Path(); p.moveTo(x0, -z0); p.lineTo(x0, -z1); p.lineTo(x1, -z1); p.lineTo(x1, -z0); p.closePath(); return p; };
const circPath = (x, z, r) => { const p = new THREE.Path(); p.absellipse(x, -z, r, r, 0, Math.PI * 2, true); return p; };
const flat = (g) => { g.rotateX(-Math.PI / 2); return g; };
// UVs in Weltkoordinaten (wie ShapeGeometry: u = x, v = -z), damit Stopfen nahtlos zum Rasen passen
function worldUV(g, ox, oz) { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + ox, -(p.getZ(i) + oz)); uv.needsUpdate = true; return g; }

export function buildWorld(scene) {
  const O = {};
  const R = rng(7);
  const statics = new THREE.Group(); scene.add(statics);

  // ================= BODEN =================
  const lawnTex = (a, b, stripes) => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    if (stripes) for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? stripes : a; g.fillRect(i * w / 8, 0, w / 8 + 1, h); }
    for (let i = 0; i < 900; i++) { g.fillStyle = b; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); }
  }, [1, 1]);
  O.lawnMats = [];
  const LAWNS = [['#9fcf80', '#93c674'], ['#a6d488', null], ['#9ccc7f', '#90c372'], ['#a2d385', '#97cb78'], ['#99c97b', null], ['#a4d186', '#98c87a']];
  const gardenShape = (i) => { const s = new THREE.Shape(); const x0 = XC(i) - PW / 2, x1 = XC(i) + PW / 2; s.moveTo(x0, -GZ0); s.lineTo(x1, -GZ0); s.lineTo(x1, -GZ1); s.lineTo(x0, -GZ1); s.closePath(); return s; };
  for (let i = 0; i < 6; i++) {
    const t = lawnTex(LAWNS[i][0], 'rgba(70,120,50,0.18)', LAWNS[i][1]); t.repeat.set(1 / 5.5, 1 / 5.5);
    const m = new THREE.MeshLambertMaterial({ color: '#ffffff', map: t }); O.lawnMats.push(m);
    const s = gardenShape(i);
    if (i === MUELLER) s.holes.push(rectPath(POOL.x0, POOL.z0, POOL.x1, POOL.z1));
    if (i === 1) s.holes.push(circPath(WALLOW.x, WALLOW.z, WALLOW.r));
    const g = new THREE.ShapeGeometry(s, 48); g.rotateX(-Math.PI / 2);
    add(scene, g, m, [0, 0, 0], [0, 0, 0], 1, { cast: false, group: 'lawn' });
    if (i === MUELLER) O.poolLawnMat = m;
    if (i === 1) O.wallowLawnMat = m;
  }
  // Umland (Wiese hinter den Gärten, Vorgärten)
  O.fieldMat = new THREE.MeshLambertMaterial({ color: '#b4d996' });
  { const fs = new THREE.Shape(); fs.moveTo(-200, -200); fs.lineTo(200, -200); fs.lineTo(200, 200); fs.lineTo(-200, 200); fs.closePath();
    fs.holes.push(rectPath(-33, GZ0, 33, GZ1));
    const fg = new THREE.ShapeGeometry(fs, 48); fg.rotateX(-Math.PI / 2); add(scene, fg, O.fieldMat, [0, -0.02, 0], 0, 1, { cast: false, group: 'field' }); }
  O.lawnMats.push(O.fieldMat);

  // ================= STRASSE =================
  const roadTex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#7d7f86'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    g.fillStyle = '#f2f0ea'; for (let x = 10; x < w; x += 128) g.fillRect(x, h / 2 - 5, 64, 10);
  });
  roadTex.wrapS = THREE.RepeatWrapping; roadTex.repeat.set(20, 1);
  O.roadMat = mat('#ffffff', { map: roadTex });
  add(scene, flat(new THREE.PlaneGeometry(300, 6)), O.roadMat, [0, 0.005, -11], [0, 0, 0], 1, { cast: false, group: 'road' });
  const walk = mat('#cfcac0'), curb = mat('#b5afa5');
  O.walkMat = walk;
  addS(statics, boxB(300, 0.12, 1.8), walk, [0, 0, -7.1], 0, 1, 'walk');
  addS(statics, boxB(300, 0.15, 0.2), curb, [0, 0, -8.05], 0, 1, 'curb');
  addS(statics, boxB(300, 0.12, 1.8), walk, [0, 0, -14.9], 0, 1, 'walk');
  addS(statics, boxB(300, 0.15, 0.2), curb, [0, 0, -13.95], 0, 1, 'curb');
  for (const x of [-50, -32, 22, 40, 58]) {
    addS(statics, new THREE.CylinderGeometry(0.09, 0.12, 6, 10), mat('#3f4450'), [x, 3, -7.8], 0, 1, 'lamp');
    addS(statics, boxB(1.0, 0.2, 0.4), mat('#3f4450'), [x, 5.9, -8.2], 0, 1, 'lamp');
  }
  for (const x of [-60, 60]) addS(statics, flat(new THREE.PlaneGeometry(0.01, 0.01)), walk, [x, 0, 0], 0, 1, 'walk');

  // ================= HÄUSER =================
  const winTex = (wall, rear) => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    const win = (x, y, ww, hh) => { g.fillStyle = '#8fb8d6'; g.fillRect(x, y, ww, hh); g.fillStyle = '#ffffff'; g.fillRect(x + ww / 2 - 3, y, 6, hh); g.fillRect(x, y + hh / 2 - 3, ww, 6); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(x, y, ww, hh); };
    if (rear) { win(40, 60, 90, 80); win(300, 60, 90, 80); g.fillStyle = '#7a5a44'; g.fillRect(60, 300, 70, 180); win(260, 330, 170, 110); }
    else { win(40, 60, 90, 80); win(200, 60, 90, 80); win(360, 60, 90, 80); win(40, 320, 90, 80); g.fillStyle = '#7a5a44'; g.fillRect(230, 300, 80, 200); win(360, 320, 90, 80); }
  });
  const WALLS = ['#f2d9b8', '#e9c3bd', '#f4eedd', '#cfe0d4', '#d7d0e6', '#f2d0a4'];
  const ROOFS = ['#b0574a', '#6f7b8a', '#a2524a', '#5f6f62', '#9b5f43', '#7b6a5c'];
  O.roofMats = [];
  for (let i = 0; i < 6; i++) {
    const x0 = XC(i) - 5, x1 = XC(i) + 2.5, w = x1 - x0, cx = (x0 + x1) / 2;
    const wc = mat(WALLS[i]);
    const front = new THREE.MeshLambertMaterial({ map: winTex(WALLS[i], false) });
    const rear = new THREE.MeshLambertMaterial({ map: winTex(WALLS[i], true) });
    const dark = mat('#3b3742');
    const D = i === OURS ? 8.8 : 9;
    addS(statics, boxB(w, EAVE, D), [wc, wc, wc, wc, i === OURS ? dark : rear, front], [cx, 0, HZ0 + D / 2], 0, 1, 'house' + i);
    const rm = mat(ROOFS[i]); O.roofMats.push(rm);
    addS(statics, prism(w + 0.6, 2.8, 9.6), rm, [cx, EAVE, (HZ0 + HZ1) / 2], [0, 0, 0], 1, 'roof' + i);
    addS(statics, boxB(0.6, 1.6, 0.6), mat('#a0675a'), [cx + 1.6, EAVE + 1.4, 2.5], 0, 1, 'chim' + i);
    // Vorgarten-Hecke
    addS(statics, boxB(5.5, 0.9, 0.6), mat('#5f9f5a'), [XC(i) - 2.4, 0, -5.6], 0, 1, 'fhedge');
  }
  // unser Haus: Rückwand mit echtem Fensterloch (offenes Fenster, 1. Stock)
  {
    const x0 = XC(OURS) - 5, x1 = XC(OURS) + 2.5;
    const s = new THREE.Shape(); s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, EAVE); s.lineTo(x0, EAVE); s.closePath();
    const hp = new THREE.Path(); hp.moveTo(WIN.x - WIN.w / 2, WIN.y - WIN.h / 2); hp.lineTo(WIN.x + WIN.w / 2, WIN.y - WIN.h / 2); hp.lineTo(WIN.x + WIN.w / 2, WIN.y + WIN.h / 2); hp.lineTo(WIN.x - WIN.w / 2, WIN.y + WIN.h / 2); hp.closePath();
    s.holes.push(hp);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }); g.translate(0, 0, 5.8);
    const rw = canvasTex(512, 512, (c, w, h) => { c.fillStyle = WALLS[OURS]; c.fillRect(0, 0, w, h); });
    add(statics, g, mat(WALLS[OURS]), [0, 0, 0], 0, 1, { group: 'house' + OURS });
    // Fensterrahmen + Gardine + Terrassentür unten
    add(statics, boxB(WIN.w + 0.3, 0.12, 0.35), mat('#ffffff'), [WIN.x, WIN.y - WIN.h / 2 - 0.12, 6.1], 0, 1, { group: 'sill' });
    add(statics, boxB(0.35, WIN.h, 0.04), mat('#f6c9d8'), [WIN.x - WIN.w / 2 + 0.2, WIN.y - WIN.h / 2, 5.85], 0, 1, { group: 'curtain' });
    add(statics, boxB(0.35, WIN.h, 0.04), mat('#f6c9d8'), [WIN.x + WIN.w / 2 - 0.2, WIN.y - WIN.h / 2, 5.85], 0, 1, { group: 'curtain' });
    add(statics, boxB(2.2, 2.3, 0.06), mat('#8fb8d6'), [XC(OURS) - 1.2, 0, 6.02], 0, 1, { group: 'tdoor' });
    add(statics, boxB(1.3, 1.1, 0.06), mat('#8fb8d6'), [XC(OURS) - 3.7, 4.0, 6.02], 0, 1, { group: 'w2' });
  }
  // Häuser gegenüber
  for (let j = -3; j < 9; j++) {
    const cx = -33 + j * 10.5, w = 8, D = 8, h = 5.6 + (j % 3) * 0.5, c = WALLS[(j + 9) % 6];
    const front = new THREE.MeshLambertMaterial({ map: winTex(c, false) });
    addS(statics, boxB(w, h, D), [mat(c), mat(c), mat(c), mat(c), front, mat(c)], [cx, 0, -23], 0, 1, 'oh' + j);
    addS(statics, prism(w + 0.6, 2.6, D + 0.6), mat(ROOFS[(j + 7) % 6]), [cx, h, -23], [0, Math.PI / 2, 0], 1, 'ohr' + j);
    addS(statics, boxB(6, 0.9, 0.6), mat('#5f9f5a'), [cx - 0.5, 0, -16.5], 0, 1, 'ohh');
    if (j % 2 === 0) {
      addS(statics, new THREE.CylinderGeometry(0.2, 0.28, 3.2, 10), mat('#7a5a3c'), [cx + 5.2, 1.6, -17.5], 0, 1, 'trunkF');
      addS(statics, new THREE.SphereGeometry(1.9, 20, 14), mat('#6fae62'), [cx + 5.2, 4.2, -17.5], 0, [1, 0.9, 1], 'crownF' + j);
    }
  }
  // Einfahrt + Garage (unser Grundstück)
  addS(statics, boxB(3.2, 0.06, 3.1), mat('#bdb6aa'), [(GARAGE.x0 + GARAGE.x1) / 2, 0, -4.55], 0, 1, 'drive');
  {
    const G = group(scene), gm = mat('#f4efe6'), gx0 = GARAGE.x0, gx1 = GARAGE.x1, gz0 = GARAGE.z0, gz1 = GARAGE.z1, H = GARAGE.H, T = 0.15;
    add(G, boxB(T, H, gz1 - gz0), gm, [gx0 + T / 2, 0, (gz0 + gz1) / 2], 0, 1, { group: 'garage' });
    add(G, boxB(T, H, gz1 - gz0), gm, [gx1 - T / 2, 0, (gz0 + gz1) / 2], 0, 1, { group: 'garage' });
    add(G, boxB(gx1 - gx0, H, T), gm, [(gx0 + gx1) / 2, 0, gz1 - T / 2], 0, 1, { group: 'garage' });
    add(G, boxB(gx1 - gx0 + 0.2, 0.18, gz1 - gz0 + 0.2), mat('#8d8d94'), [(gx0 + gx1) / 2, H, (gz0 + gz1) / 2], 0, 1, { group: 'garageRoof' });
    add(G, boxB(gx1 - gx0 - 0.32, 0.03, gz1 - gz0 - 0.2), mat('#b9b5ae'), [(gx0 + gx1) / 2, 0.004, (gz0 + gz1) / 2], 0, 1, { group: 'gfloor', cast: false });
    add(G, boxB(gx1 - gx0 - 0.3, 0.02, gz1 - gz0 - 0.2), mat('#f4f1ea'), [(gx0 + gx1) / 2, H - 0.025, (gz0 + gz1) / 2], 0, 1, { group: 'gceil', cast: false });
    const doorTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e2ddd2'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9c3b6'; for (let y = 16; y < h; y += 32) g.fillRect(0, y, w, 5); });
    O.gdoor = add(G, boxB(gx1 - gx0 - 0.3, H - 0.1, 0.08), mat('#ffffff', { map: doorTex }), [(gx0 + gx1) / 2, 0, gz0 + 0.1], 0, 1, { group: 'gdoor' });
    O.garage = G;
  }

  // ================= HECKEN (5 Zwischenhecken z 6..20) + alte Holzzäune (z 20..36) =================
  O.hedges = []; O.oldFences = [];
  const hedgeMat = mat('#5c9b57');
  HEDGE_X.forEach((x, k) => {
    const segs = [];
    for (let j = 0; j < 7; j++) segs.push(add(scene, boxB(0.9, 1.9, 2.0), hedgeMat, [x, 0, 7 + j * 2], 0, 1, { group: 'hedge' + k }));
    O.hedges.push(segs);
    const f = group(scene, [x, 0, 28]);
    const fw = mat('#c99a63'), fd = mat('#a87a48');
    const inner = group(f);
    const boards = [], rails = [];
    for (let z = -7.9; z <= 7.95; z += 0.32) boards.push(add(inner, boxB(0.05, 1.4, 0.26), fw, [0, 0, z], 0, 1, { group: 'ofence' + k }));
    rails.push(add(inner, boxB(0.05, 0.12, 16), fd, [0.06, 0.95, 0], 0, 1, { group: 'ofence' + k }));
    rails.push(add(inner, boxB(0.05, 0.12, 16), fd, [0.06, 0.35, 0], 0, 1, { group: 'ofence' + k }));
    f.userData = { boards, rails };
    O.oldFences.push(f);
  });
  // äußere Hecken + hintere Hecke bleiben
  addS(statics, boxB(1.0, 2.2, 31), mat('#5a9656'), [-33.6, 0, 21], 0, 1, 'ohedgeL');
  addS(statics, boxB(1.0, 2.2, 31), mat('#5a9656'), [33.6, 0, 21], 0, 1, 'ohedgeR');
  addS(statics, boxB(68.2, 2.2, 1.0), mat('#5a9656'), [0, 0, 36.6], 0, 1, 'bhedge');
  // Felder / Bäume dahinter
  for (let k = 0; k < 14; k++) {
    const x = -60 + k * 9.5 + R() * 3, z = 44 + R() * 10;
    addS(statics, new THREE.CylinderGeometry(0.25, 0.35, 3, 10), mat('#7a5a3c'), [x, 1.5, z], 0, 1, 'btrunk');
    addS(statics, new THREE.SphereGeometry(2.4 + R(), 18, 12), mat(k % 2 ? '#6aa85e' : '#76b468'), [x, 4.4, z], 0, [1, 0.9, 1], 'bcrown' + (k % 3));
  }

  // ================= NEUER AUSSENZAUN =================
  {
    const pts = [];
    const pushLine = (ax, az, bx, bz, step) => { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / step)); for (let q = 0; q <= n; q++) pts.push([lerp(ax, bx, q / n), lerp(az, bz, q / n)]); };
    pushLine(-32.6, 6.4, -32.6, 35.6, 2.6);
    pushLine(-32.6, 35.6, 32.6, 35.6, 2.6);
    pushLine(32.6, 35.6, 32.6, 6.4, 2.6);
    const posts = [], postMat = mat('#8a6a4a');
    const uniq = []; pts.forEach(p => { if (!uniq.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.3)) uniq.push(p); });
    uniq.forEach((p, i) => { FENCE_PTS.push(p); posts.push(add(scene, boxB(0.32, 2.4, 0.32), postMat, [p[0], 0, p[1]], 0, 1, { group: 'nfence' })); });
    // Lücken zwischen den Häusern
    const gapPosts = [];
    for (let i = 0; i < 5; i++) { const a = XC(i) + 2.6, b = XC(i + 1) - 5.1; [a, b].forEach(x => gapPosts.push(add(scene, boxB(0.22, 2.3, 0.22), postMat, [x, 0, 6.4], 0, 1, { group: 'nfence' }))); }
    gapPosts.push(add(scene, boxB(0.22, 2.3, 0.22), postMat, [-32.6, 0, 6.4], 0, 1, { group: 'nfence' }));
    O.fencePosts = posts; O.gapPosts = gapPosts;
    const railMat = mat('#a9825a');
    O.rails = [];
    const rail = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); const g = group(scene, [(ax + bx) / 2, 0, (az + bz) / 2], [0, Math.atan2(bx - ax, bz - az), 0]);
      [0.55, 1.25, 1.95].forEach(y => add(g, boxB(0.1, 0.22, L), railMat, [0, y, 0], 0, 1, { group: 'nfence' })); return g; };
    O.rails.push(rail(-32.6, 6.4, -32.6, 35.6), rail(-32.6, 35.6, 32.6, 35.6), rail(32.6, 35.6, 32.6, 6.4));
    for (let i = 0; i < 5; i++) O.rails.push(rail(XC(i) + 2.6, 6.4, XC(i + 1) - 5.1, 6.4));
  }

  // ================= GARTEN-INHALTE =================
  // Bäume
  O.trees = TREES.map(([x, z], k) => {
    const g = group(scene, [x, 0, z]);
    add(g, new THREE.CylinderGeometry(0.28, 0.4, 4.2, 10), mat('#7a5a3c'), [0, 2.1, 0], 0, 1, { group: 'tree' + k });
    const cm = new THREE.MeshLambertMaterial({ color: '#6fae62' });
    const c1 = add(g, new THREE.SphereGeometry(2.4, 22, 16), cm, [0, 5.6, 0], 0, [1, 0.85, 1], { group: 'crown' + k });
    const c2 = add(g, new THREE.SphereGeometry(1.6, 18, 12), cm, [1.2, 6.6, 0.4], 0, 1, { group: 'crown' + k });
    return { g, cm };
  });
  // Gartenhaus Grundstück 0
  {
    const g = group(scene, [SHED.x, 0, SHED.z]);
    add(g, boxB(3.2, 2.3, 2.6), mat('#8fb3c9'), [0, 0, 0], 0, 1, { group: 'shed' });
    add(g, boxB(3.6, 0.16, 3.0), mat('#6f7b8a'), [0, 2.3, 0], 0, 1, { group: 'shedRoof' });
    add(g, boxB(0.9, 1.9, 0.05), mat('#5f7f95'), [0.6, 0, -1.31], 0, 1, { group: 'shedDoor' });
    add(g, boxB(0.7, 0.6, 0.05), mat('#cfe4f0'), [-0.8, 1.1, -1.31], 0, 1, { group: 'shedWin' });
  }
  // Trampolin Grundstück 4
  {
    const g = group(scene, [TRAMP.x, 0, TRAMP.z]);
    add(g, new THREE.TorusGeometry(TRAMP.r, 0.07, 8, 40), mat('#3f6fb0'), [0, TRAMP.h, 0], [Math.PI / 2, 0, 0], 1, { group: 'tramp' });
    O.trampMat = add(g, new THREE.CylinderGeometry(TRAMP.r - 0.12, TRAMP.r - 0.12, 0.03, 40), mat('#2f2f37'), [0, TRAMP.h - 0.03, 0], 0, 1, { group: 'trampMat' });
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; add(g, new THREE.CylinderGeometry(0.05, 0.05, TRAMP.h, 8), mat('#7d8590'), [Math.cos(a) * TRAMP.r, TRAMP.h / 2, Math.sin(a) * TRAMP.r], 0, 1, { group: 'tramp' }); }
    O.tramp = g;
  }
  // Gartenzwerg + Beet bei Müller, Gemüsebeete Grundstück 5, Terrasse + Blumenbeet bei uns
  {
    const gn = group(scene, [8.8, 0, 9.2], [0, 0.6, 0]);
    add(gn, new THREE.CylinderGeometry(0.18, 0.22, 0.4, 12), mat('#4f7fd0'), [0, 0.2, 0], 0, 1, { group: 'gnome' });
    add(gn, new THREE.SphereGeometry(0.15, 12, 10), mat('#f2c9a0'), [0, 0.5, 0], 0, 1, { group: 'gnome' });
    add(gn, new THREE.ConeGeometry(0.17, 0.4, 12), mat('#e0473d'), [0, 0.78, 0], 0, 1, { group: 'gnome' });
    add(gn, new THREE.ConeGeometry(0.13, 0.25, 10), mat('#ffffff'), [0, 0.38, 0.1], [0.4, 0, 0], 1, { group: 'gnome' });
    O.gnome = gn;
    for (let k = 0; k < 3; k++) addS(statics, boxB(1.2, 0.4, 4), mat('#8a6a4a'), [XC(5) - 3 + k * 2.4, 0, 27], 0, 1, 'vbed');
    for (let k = 0; k < 3; k++) for (let q = 0; q < 6; q++) addS(statics, new THREE.SphereGeometry(0.22, 10, 8), mat('#5aa14f'), [XC(5) - 3 + k * 2.4, 0.45, 25.4 + q * 0.62], 0, 1, 'veg');
    addS(statics, boxB(7.5, 0.1, 2.6), mat('#d8cfc2'), [XC(OURS) - 1.25, 0, 7.3], 0, 1, 'terrace');
    addS(statics, boxB(7.0, 0.1, 2.4), mat('#d8cfc2'), [XC(4) - 1.25, 0, 7.2], 0, 1, 'terrace4');
    addS(statics, boxB(5.2, 0.1, 2.2), mat('#d8cfc2'), [XC(0) - 1.25, 0, 7.1], 0, 1, 'terrace0');
    // Gartenmöbel Müller
    addS(statics, boxB(1.6, 0.75, 0.9), mat('#f2f2ee'), [3.5, 0, 7.6], 0, 1, 'mtable');
  }
  // Blumenbeet bei uns (wird gefressen)
  O.flowers = [];
  addS(statics, boxB(4.0, 0.25, 1.4), mat('#8a6a4a'), [XC(OURS) - 1, 0, 21.5], 0, 1, 'fbed');
  for (let k = 0; k < 9; k++) {
    const f = group(scene, [XC(OURS) - 2.7 + k * 0.42, 0.25, 21.5 + (k % 2 ? 0.3 : -0.3)]);
    add(f, new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), mat('#4f9a4a'), [0, 0.25, 0], 0, 1, { group: 'flw' });
    add(f, new THREE.SphereGeometry(0.16, 10, 8), mat(['#ff8fb0', '#ffd25e', '#c79bff'][k % 3]), [0, 0.55, 0], 0, 1, { group: 'flw' });
    O.flowers.push(f);
  }

  // ================= PLANSCHBECKEN =================
  {
    const g = group(scene, [XC(OURS) + 1.5, 0, 15.5]);
    add(g, new THREE.TorusGeometry(0.95, 0.22, 10, 32), mat('#4fb3e8'), [0, 0.22, 0], [Math.PI / 2, 0, 0], 1, { group: 'paddle' });
    add(g, new THREE.TorusGeometry(0.95, 0.12, 8, 32), mat('#ffffff'), [0, 0.5, 0], [Math.PI / 2, 0, 0], 1, { group: 'paddle' });
    O.paddleWater = add(g, new THREE.CylinderGeometry(0.95, 0.95, 0.3, 32), new THREE.MeshLambertMaterial({ color: '#8fd3f0', transparent: true, opacity: 0.8 }), [0, 0.18, 0], 0, 1, { group: 'paddleW' });
    O.paddle = g;
  }

  // ================= POOL bei Müller =================
  {
    const P = POOL, cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2, W = P.x1 - P.x0, Dd = P.z1 - P.z0;
    const g = group(scene); O.pool = g;
    const dirt = mat('#8a6a4a');
    // Grubenwände (Erde, innen sichtbar)
    add(g, new THREE.PlaneGeometry(W, P.D + 0.1), dirt, [cx, -P.D / 2, P.z0 + 0.002], 0, 1, { group: 'pit', cast: false });
    add(g, new THREE.PlaneGeometry(W, P.D + 0.1), dirt, [cx, -P.D / 2, P.z1 - 0.002], [0, Math.PI, 0], 1, { group: 'pit', cast: false });
    add(g, new THREE.PlaneGeometry(Dd, P.D + 0.1), dirt, [P.x0 + 0.002, -P.D / 2, cz], [0, Math.PI / 2, 0], 1, { group: 'pit', cast: false });
    add(g, new THREE.PlaneGeometry(Dd, P.D + 0.1), dirt, [P.x1 - 0.002, -P.D / 2, cz], [0, -Math.PI / 2, 0], 1, { group: 'pit', cast: false });
    // Rasenstück, das absackt (wird zum Boden)
    O.poolPlugMat = new THREE.MeshLambertMaterial({ color: '#ffffff', map: O.poolLawnMat.map });
    O.poolPlug = add(g, worldUV(flat(new THREE.PlaneGeometry(W, Dd)), cx, cz), O.poolPlugMat, [cx, 0, cz], 0, 1, { group: 'lawn', cast: false });
    // Fliesenreihen (4 Reihen, je Wand)
    const tileTex = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#bfe6f2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9fd0e2'; c.lineWidth = 3; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.strokeRect(0, 0, w, h); }, [1, 1]);
    O.tileRows = [];
    const T = 0.14, rows = 4, rh = P.D / rows;
    for (let r = 0; r < rows; r++) {
      const segs = [];
      const mk = (w, d, x, z, rep) => { const tt = tileTex.clone(); tt.needsUpdate = true; tt.repeat.set(rep, 1); const m = add(g, boxB(w, rh, d), new THREE.MeshLambertMaterial({ map: tt }), [x, -P.D + r * rh, z], 0, 1, { group: 'tiles' }); segs.push(m); };
      mk(W, T, cx, P.z0 + T / 2, W / 1.2); mk(T, Dd - 2 * T, P.x1 - T / 2, cz, Dd / 1.2); mk(W, T, cx, P.z1 - T / 2, W / 1.2); mk(T, Dd - 2 * T, P.x0 + T / 2, cz, Dd / 1.2);
      O.tileRows.push(segs);
    }
    O.coping = [];
    const cm = mat('#f3f1ea');
    [[W + 0.5, 0.45, cx, P.z0 - 0.06], [W + 0.5, 0.45, cx, P.z1 + 0.06]].forEach(([w, d, x, z]) => O.coping.push(add(g, boxB(w, 0.1, d), cm, [x, 0.0, z], 0, 1, { group: 'coping' })));
    [[0.45, Dd, P.x0 - 0.06, cz], [0.45, Dd, P.x1 + 0.06, cz]].forEach(([w, d, x, z]) => O.coping.push(add(g, boxB(w, 0.1, d), cm, [x, 0.0, z], 0, 1, { group: 'coping' })));
    // Stufen
    O.steps = [0, 1, 2].map(k => add(g, boxB(1.0, P.D - (k + 1) * 0.33, 2.4), mat('#e8f6fb'), [P.x1 - T - 0.5 - k * 1.0, -P.D, cz], 0, 1, { group: 'steps' }));
    O.poolWaterMat = new THREE.MeshLambertMaterial({ color: '#59b8e6', transparent: true, opacity: 0.62, depthWrite: false });
    O.poolWater = add(g, boxB(W - 2 * T - 0.02, P.D - 0.2, Dd - 2 * T - 0.02), O.poolWaterMat, [cx, -P.D + 0.01, cz], 0, 1, { group: 'water', cast: false });
  }

  // ================= SCHLAMMSUHLE + SANDPLATZ =================
  {
    const g = group(scene); O.wallow = g;
    O.wallowWall = add(g, new THREE.CylinderGeometry(WALLOW.r, WALLOW.r, WALLOW.D + 0.05, 40, 1, true), new THREE.MeshLambertMaterial({ color: '#7d5f42', side: THREE.BackSide }), [WALLOW.x, -WALLOW.D / 2, WALLOW.z], 0, 1, { group: 'wallowPit', cast: false });
    O.wallowPlugMat = new THREE.MeshLambertMaterial({ color: '#ffffff', map: O.wallowLawnMat.map });
    O.wallowPlug = add(g, worldUV(flat(new THREE.CircleGeometry(WALLOW.r, 40)), WALLOW.x, WALLOW.z), O.wallowPlugMat, [WALLOW.x, 0, WALLOW.z], 0, 1, { group: 'lawn', cast: false });
    O.mudMat = mat('#7a563a', {});
    O.mud = add(g, new THREE.CylinderGeometry(WALLOW.r - 0.01, WALLOW.r - 0.01, 1, 40), O.mudMat, [WALLOW.x, -WALLOW.D, WALLOW.z], 0, 1, { group: 'mud', cast: false });
    O.mud.geometry.translate(0, 0.5, 0);
    O.mudRim = add(g, new THREE.TorusGeometry(WALLOW.r + 0.05, 0.16, 8, 40), mat('#8a6a4a'), [WALLOW.x, 0.0, WALLOW.z], [Math.PI / 2, 0, 0], 1, { group: 'mudRim' });
    // Sandplatz: flache Platte + Hügel
    O.sand = group(scene, [SAND.x, 0, SAND.z]);
    add(O.sand, boxB(SAND.w, 0.1, SAND.d), mat('#f0d9a0'), [0, 0.0, 0], 0, 1, { group: 'sand' });
    [[-1, -1.2, 0.8], [0.9, 0.5, 0.65], [-0.4, 1.5, 0.55]].forEach(([x, z, r]) => add(O.sand, new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ecd294'), [x, 0.06, z], 0, [1, 0.45, 1], { group: 'sand' }));
  }

  // ================= SCHEUERSÄULE (Stämme, kreuzweise) =================
  {
    const g = group(scene, [LOGT.x, 0, LOGT.z]); O.logTower = g;
    const lm = mat('#9b6b43'), em = mat('#e2c08f');
    O.logs = [];
    for (let k = 0; k < 10; k++) for (const s of [-1, 1]) {
      const lg = group(g);
      const along = k % 2 === 0;
      lg.position.set(along ? 0 : s * 0.5, 0.17 + k * 0.31, along ? s * 0.5 : 0);
      lg.rotation.set(0, along ? Math.PI / 2 : 0, 0);
      add(lg, new THREE.CylinderGeometry(0.17, 0.17, 1.5, 14), lm, [0, 0, 0], [Math.PI / 2, 0, 0], 1, { group: 'log' + k + s });
      add(lg, new THREE.CircleGeometry(0.15, 14), em, [0, 0, 0.752], 0, 1, { group: 'log' + k + s });
      add(lg, new THREE.CircleGeometry(0.15, 14), em, [0, 0, -0.752], [0, Math.PI, 0], 1, { group: 'log' + k + s });
      lg.userData.home = lg.position.clone();
      O.logs.push(lg);
    }
  }

  // ================= HEULAGER-REGALE in der Garage =================
  {
    const g = group(scene); O.racks = g;
    const up = [], boards = [], bales = [];
    const um = mat('#e27b3c'), bm = mat('#d9d4c8');
    const hayTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e8c868'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.strokeStyle = i % 2 ? 'rgba(170,130,40,0.5)' : 'rgba(255,240,170,0.6)'; c.lineWidth = 2; const y = Math.random() * h; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + (Math.random() - 0.5) * 20); c.stroke(); } c.fillStyle = '#b0772a'; c.fillRect(0, h * 0.3, w, 5); c.fillRect(0, h * 0.7, w, 5); });
    O.hayMat = new THREE.MeshLambertMaterial({ map: hayTex });
    const LV = [0.12, 0.92, 1.72];
    for (const [xa, xb] of [[GARAGE.x0 + 0.18, GARAGE.x0 + 0.98], [GARAGE.x1 - 0.98, GARAGE.x1 - 0.18]]) {
      for (const z of [-2.55, -0.85, 0.85, 2.55]) for (const x of [xa, xb]) up.push(add(g, boxB(0.07, 2.45, 0.07), um, [x, 0, z + 0.2], 0, 1, { group: 'rack' }));
      LV.forEach((y, li) => {
        boards.push({ m: add(g, boxB(xb - xa + 0.06, 0.05, 5.3), bm, [(xa + xb) / 2, y - 0.05, 0.2], 0, 1, { group: 'board' + li }), li });
        for (let q = 0; q < 4; q++) bales.push({ m: add(g, boxB(0.72, 0.5, 1.2), O.hayMat, [(xa + xb) / 2, y, -1.75 + q * 1.3 + 0.2], 0, 1, { group: 'bale' + li + q + xa }), li, q });
      });
      boards.push({ m: add(g, boxB(xb - xa + 0.06, 0.05, 5.3), bm, [(xa + xb) / 2, 2.45, 0.2], 0, 1, { group: 'board3' }), li: 3 });
    }
    O.rackUp = up; O.rackBoards = boards; O.bales = bales;
  }

  // ================= AUTO =================
  O.car = makeCar('#e2574c'); scene.add(O.car);

  // ================= FUTTERPARCOURS =================
  {
    const netTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e8c868'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3e6b3a'; c.lineWidth = 6; for (let x = -w; x < 2 * w; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, h); c.stroke(); c.beginPath(); c.moveTo(x + w, 0); c.lineTo(x, h); c.stroke(); } });
    const netMat = new THREE.MeshLambertMaterial({ map: netTex });
    O.nets = TREES.slice(0, 4).map(([x, z], k) => {
      const g = group(scene, [x + 1.3, 0, z - 1.6]);
      const rope = add(g, new THREE.CylinderGeometry(0.03, 0.03, 1, 6), mat('#e8dcc0'), [0, 0, 0], 0, 1, { group: 'net' + k });
      rope.geometry.translate(0, -0.5, 0);
      const bag = add(g, new THREE.SphereGeometry(0.55, 16, 12), netMat, [0, 0, 0], 0, [1, 1.2, 1], { group: 'net' + k });
      return { g, rope, bag, top: 4.6 };
    });
    // Korb auf dem Gartenhaus
    const bk = group(scene, [SHED.x - 0.5, 2.46, SHED.z]);
    const wick = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#b07a3e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a5a2a'; c.lineWidth = 4; for (let x = 0; x < w; x += 12) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, [3, 1]);
    add(bk, new THREE.CylinderGeometry(0.75, 0.6, 0.6, 20, 1, true), new THREE.MeshLambertMaterial({ map: wick, side: THREE.DoubleSide }), [0, 0.3, 0], 0, 1, { group: 'basket' });
    add(bk, new THREE.CircleGeometry(0.6, 20), mat('#8a5a2a'), [0, 0.02, 0], [-Math.PI / 2, 0, 0], 1, { group: 'basket' });
    add(bk, new THREE.SphereGeometry(0.7, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), O.hayMat, [0, 0.45, 0], 0, [1, 0.5, 1], { group: 'basketHay' });
    O.basket = bk;
    // Äste auf dem Trampolin
    O.branches = [];
    for (let k = 0; k < 5; k++) {
      const g = group(scene, [TRAMP.x + Math.cos(k * 1.3) * 0.9, TRAMP.h + 0.05, TRAMP.z + Math.sin(k * 1.3) * 0.9], [0, k * 1.1, 0]);
      add(g, new THREE.CylinderGeometry(0.05, 0.08, 1.8, 7), mat('#7a5a3c'), [0, 0.06, 0], [0, 0, Math.PI / 2], 1, { group: 'branch' + k });
      for (let q = 0; q < 4; q++) add(g, new THREE.SphereGeometry(0.22, 10, 8), mat(q % 2 ? '#5fa356' : '#6fb862'), [-0.7 + q * 0.45, 0.16, (q % 2 ? 0.12 : -0.12)], 0, [1, 0.7, 1], { group: 'branch' + k });
      g.userData.home = g.position.clone();
      O.branches.push(g);
    }
    // Heuhaufen (alles an einer Stelle)
    O.hayPile = group(scene, [XC(OURS) + 1.5, 0, 26]);
    add(O.hayPile, new THREE.SphereGeometry(1.3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), O.hayMat, [0, 0, 0], 0, [1.3, 0.8, 1], { group: 'hayPile' });
  }

  // ================= TRÄNKE + LEITUNGEN =================
  {
    const g = group(scene, [TROUGH.x, 0, TROUGH.z]); O.trough = g;
    const sm = [mat('#a9a49c'), mat('#bbb6ad'), mat('#9d988f')];
    O.troughBase = add(g, boxB(TROUGH.w, 0.2, TROUGH.d), sm[0], [0, 0, 0], 0, 1, { group: 'trough' });
    O.troughBlocks = [];
    const bw = 0.7, bh = 0.35;
    for (let c = 0; c < 2; c++) {
      const y = 0.2 + c * bh, ring = [];
      for (let x = -TROUGH.w / 2 + bw / 2; x < TROUGH.w / 2; x += bw) { ring.push([x, -TROUGH.d / 2 + 0.15, bw - 0.02, 0.3]); }
      for (let z = -TROUGH.d / 2 + 0.3 + bw / 2; z < TROUGH.d / 2 - 0.3; z += bw) ring.push([TROUGH.w / 2 - 0.15, z, 0.3, bw - 0.02]);
      for (let x = TROUGH.w / 2 - bw / 2; x > -TROUGH.w / 2; x -= bw) ring.push([x, TROUGH.d / 2 - 0.15, bw - 0.02, 0.3]);
      for (let z = TROUGH.d / 2 - 0.3 - bw / 2; z > -TROUGH.d / 2 + 0.3; z -= bw) ring.push([-TROUGH.w / 2 + 0.15, z, 0.3, bw - 0.02]);
      ring.forEach(([x, z, w, d], q) => O.troughBlocks.push(add(g, boxB(w, bh - 0.02, d), sm[(q + c) % 3], [x, y, z], 0, 1, { group: 'tb' + c + '_' + q })));
    }
    O.troughWater = add(g, boxB(TROUGH.w - 0.62, 0.5, TROUGH.d - 0.62), new THREE.MeshLambertMaterial({ color: '#67c0ea', transparent: true, opacity: 0.8 }), [0, 0.2, 0], 0, 1, { group: 'twater', cast: false });
    // Leitungen: von der Hauswand (Hahn) Richtung Garten, dann quer zur Tränke
    O.pipes = [];
    const pm = mat('#4f8fc0');
    for (let i = 0; i < 6; i++) {
      const sx = XC(i) - 3.5, segs = [];
      const pts = [[sx, 6.25], [sx, TROUGH.z + (i % 2 ? 0.3 : -0.3)], [Math.sign(sx) * (TROUGH.w / 2 + 0.05), TROUGH.z + (i % 2 ? 0.3 : -0.3)]];
      add(scene, boxB(0.25, 0.5, 0.2), mat('#c0c0c8'), [sx, 0.6, 6.12], 0, 1, { group: 'tap' + i });
      for (let p = 0; p + 1 < pts.length; p++) {
        const [ax, az] = pts[p], [bx, bz] = pts[p + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 1.6));
        for (let q = 0; q < n; q++) {
          const x0 = lerp(ax, bx, q / n), z0 = lerp(az, bz, q / n), x1 = lerp(ax, bx, (q + 1) / n), z1 = lerp(az, bz, (q + 1) / n), l = Math.hypot(x1 - x0, z1 - z0);
          const sg = group(scene, [x0, 0.14, z0], [0, Math.atan2(x1 - x0, z1 - z0), 0]);
          const m = add(sg, new THREE.CylinderGeometry(0.12, 0.12, l + 0.06, 10), pm, [0, 0, 0], [Math.PI / 2, 0, 0], 1, { group: 'pipe' + i });
          m.geometry.translate(0, (l + 0.06) / 2 - 0.03, 0);
          segs.push(sg);
        }
      }
      O.pipes.push(segs);
    }
  }

  // ================= STALL auf der Straße =================
  {
    const S = STALL, L = S.x1 - S.x0, cx = (S.x0 + S.x1) / 2;
    O.barriers = [];
    const bTex = canvasTex(256, 64, (c, w, h) => { for (let x = -h; x < w; x += 40) { c.fillStyle = (Math.floor((x + h) / 40)) % 2 ? '#e0473d' : '#ffffff'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, 0); c.lineTo(x + 40 + h, h); c.lineTo(x + h, h); c.closePath(); c.fill(); } });
    for (const x of [S.x0 - 3.5, S.x1 + 3.5]) {
      const g = group(scene, [x, 0, -11]);
      add(g, boxB(6.4, 0.5, 0.12), new THREE.MeshLambertMaterial({ map: bTex }), [0, 0.8, 0], [0, Math.PI / 2, 0], 1, { group: 'barrier' + x });
      for (const z of [-2.8, 2.8]) add(g, boxB(0.12, 1.1, 0.12), mat('#4a4a52'), [0, 0, z], 0, 1, { group: 'barrier' + x });
      add(g, new THREE.CylinderGeometry(0.12, 0.12, 0.1, 10), mat('#ffb020', { emissive: new THREE.Color('#aa6600') }), [0, 1.15, 0], 0, 1, { group: 'blamp' + x });
      O.barriers.push(g);
    }
    O.slab = add(scene, boxB(L + 0.6, 0.32, 2 * S.R + 0.6), mat('#ece4d2'), [cx, 0, S.zc], 0, 1, { group: 'slab' });
    // Bögen aus Segmenten (wachsen von beiden Seiten)
    O.arches = [];
    const am = mat('#7d8b99'), NA = 11, NS = 9;
    for (let a = 0; a < NA; a++) {
      const x = S.x0 + 0.15 + a * (L - 0.3) / (NA - 1), sides = [];
      for (const sd of [-1, 1]) {
        const segs = [];
        for (let q = 0; q < NS; q++) {
          const th0 = q / NS * Math.PI / 2, th1 = (q + 1) / NS * Math.PI / 2;
          const p0 = [sd * S.R * Math.cos(th0), S.R * Math.sin(th0)], p1 = [sd * S.R * Math.cos(th1), S.R * Math.sin(th1)];
          const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
          const sg = group(scene, [x, 0.25 + p0[1], S.zc + p0[0]]);
          sg.rotation.x = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]) * 1;
          const m = add(sg, boxB(0.22, l + 0.04, 0.28), am, [0, -0.02, 0], 0, 1, { group: 'arch' + a });
          segs.push(sg);
        }
        sides.push(segs);
      }
      O.arches.push({ x, sides });
    }
    // Stirnwände (Halbkreis, Tor im Westen)
    const wallShape = (door) => { const s = new THREE.Shape(); s.moveTo(-S.R, 0); s.absarc(0, 0, S.R, Math.PI, 0, true); s.lineTo(-S.R, 0);
      if (door) { const h = new THREE.Path(); h.moveTo(-1.9, 0.02); h.lineTo(1.9, 0.02); h.lineTo(1.9, 3.9); h.lineTo(-1.9, 3.9); h.closePath(); s.holes.push(h); } return s; };
    const wm = mat('#e9e2d2');
    O.endWalls = [S.x0, S.x1].map((x, k) => {
      const g = new THREE.ExtrudeGeometry(wallShape(k === 0), { depth: 0.2, bevelEnabled: false, curveSegments: 24 });
      g.rotateY(Math.PI / 2); g.translate(0, 0, 0);
      const m = add(scene, g, wm, [x + (k === 0 ? -0.1 : -0.1), 0.25, S.zc], 0, 1, { group: 'endwall' + k });
      return m;
    });
    // Dachbahnen (Halbschalen pro Feld)
    O.roofBays = [];
    const rm = new THREE.MeshLambertMaterial({ color: '#cfd8df', side: THREE.DoubleSide });
    const NB = NA - 1;
    for (let b = 0; b < NB; b++) {
      const x0 = S.x0 + 0.15 + b * (L - 0.3) / NB, x1 = S.x0 + 0.15 + (b + 1) * (L - 0.3) / NB;
      const g = new THREE.CylinderGeometry(S.R + 0.16, S.R + 0.16, x1 - x0 + 0.02, 40, 1, true, 0, Math.PI);
      g.rotateZ(Math.PI / 2);
      const m = add(scene, g, rm, [(x0 + x1) / 2, 0.25, S.zc], 0, 1, { group: 'roofbay' + b });
      m.userData.home = m.position.clone();
      O.roofBays.push(m);
    }
    // Heizstrahler innen
    O.heaters = []; O.heatGlow = [];
    O.heatMat = new THREE.MeshLambertMaterial({ color: '#6b4a3a', emissive: new THREE.Color('#000000') });
    for (let b = 0; b < 5; b++) for (const sd of [-1, 1]) {
      const x = S.x0 + 3.4 + b * 6.8;
      const g = group(scene, [x, 3.6, S.zc + sd * 3.3], [sd * 0.6, 0, 0]);
      add(g, boxB(1.2, 0.18, 0.5), mat('#5b5f66'), [0, 0.1, 0], 0, 1, { group: 'heater' });
      add(g, boxB(1.05, 0.04, 0.36), O.heatMat, [0, 0.07, 0], 0, 1, { group: 'heater' });
      const glow = add(g, new THREE.SphereGeometry(1.1, 16, 10), new THREE.MeshBasicMaterial({ color: '#ff9a3c', transparent: true, opacity: 0, depthWrite: false }), [0, -0.5, 0], 0, [1.2, 0.8, 1.2], NP);
      O.heaters.push(g); O.heatGlow.push(glow);
    }
  }

  // ================= ELEFANTEN =================
  O.eles = [makeElephant('#a9aeb7', 1), makeElephant('#b1b4bb', 0.97), makeElephant('#a3a8b2', 0.92), makeElephant('#b8bbc2', 0.68)];
  O.eles.forEach((e, k) => { e.userData.id = k; scene.add(e); });
  // Schlamm-/Wassertropfen, Schneeflocken, Hitzeflimmern
  O.drops = []; const dm = new THREE.MeshLambertMaterial({ color: '#7a563a' });
  for (let k = 0; k < 40; k++) { const d = add(scene, new THREE.SphereGeometry(0.11, 8, 6), dm, [0, -5, 0], 0, 1, { group: 'drop', cast: false }); d.userData.seed = [R(), R(), R()]; O.drops.push(d); }
  O.dropMat = dm;
  O.flakes = []; const fm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (let k = 0; k < 420; k++) { const f = add(scene, new THREE.SphereGeometry(0.06, 6, 4), fm, [0, -5, 0], 0, 1, NP); f.userData.seed = [R(), R(), R()]; O.flakes.push(f); }
  O.snow = add(scene, flat(new THREE.PlaneGeometry(400, 400)), new THREE.MeshLambertMaterial({ color: '#f4f8fc', transparent: true, opacity: 0, depthWrite: false }), [0, 0.13, 0], 0, 1, { cast: false, noPass: true, receive: true });

  // ================= LICHT =================
  O.amb = new THREE.AmbientLight('#ffffff', 0.62 * Math.PI); scene.add(O.amb);
  O.hemi = new THREE.HemisphereLight('#ffffff', '#cfe0b8', 0.14 * Math.PI); scene.add(O.hemi);
  O.sun = new THREE.DirectionalLight('#fff6e8', 0.42 * Math.PI);
  O.sun.castShadow = true; O.sun.shadow.mapSize.set(2048, 2048);
  O.sun.shadow.radius = 6; O.sun.shadow.blurSamples = 8; O.sun.shadow.bias = -0.0006;
  scene.add(O.sun, O.sun.target);
  mergeStatics(statics);
  return O;
}

export function makeCar(color) {
  const c = new THREE.Group(), b = mat(color);
  add(c, boxB(1.8, 0.75, 4.2), b, [0, 0.3, 0], 0, 1, { group: 'car' });
  add(c, boxB(1.65, 0.62, 2.3), mat('#f4f2ec'), [0, 1.05, -0.2], 0, 1, { group: 'car' });
  add(c, boxB(1.67, 0.42, 2.0), mat('#8fb8d6'), [0, 1.12, -0.2], 0, 1, { group: 'carWin' });
  for (const [x, z] of [[-0.85, 1.35], [0.85, 1.35], [-0.85, -1.35], [0.85, -1.35]]) add(c, new THREE.CylinderGeometry(0.34, 0.34, 0.25, 18), mat('#2f2f37'), [x, 0.34, z], [0, 0, Math.PI / 2], 1, { group: 'carW' });
  add(c, boxB(0.3, 0.12, 0.05), mat('#fff3c4'), [-0.6, 0.75, 2.11], 0, 1, { group: 'car' });
  add(c, boxB(0.3, 0.12, 0.05), mat('#fff3c4'), [0.6, 0.75, 2.11], 0, 1, { group: 'car' });
  return c;
}

// ---------------- Elefant (+z = vorne, Schulterhöhe ~3 m) ----------------
export function makeElephant(color, s = 1) {
  const root = new THREE.Group(), id = 'ele' + Math.random().toString(36).slice(2, 7);
  const bodyG = new THREE.Group(); root.add(bodyG);
  const m = new THREE.MeshLambertMaterial({ color });
  const dark = mat('#2a2830'), white = mat('#fbfbf8'), nail = mat('#efe7d8');
  const ear = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });
  const earIn = new THREE.MeshLambertMaterial({ color: '#d8b0b4', side: THREE.DoubleSide });
  const G = { group: id };
  add(bodyG, new THREE.SphereGeometry(1, 28, 20), m, [0, 2.2, -0.1], 0, [1.28, 1.25, 1.95], G);
  // Beine (Hüft-Pivots)
  const legs = [];
  for (const [x, z] of [[-0.68, 1.15], [0.68, 1.15], [-0.68, -1.25], [0.68, -1.25]]) {
    const hip = new THREE.Group(); hip.position.set(x, 1.95, z); bodyG.add(hip);
    const leg = add(hip, new THREE.CylinderGeometry(0.4, 0.44, 1.95, 16), m, [0, -0.975, 0], 0, 1, G);
    add(hip, new THREE.CylinderGeometry(0.46, 0.47, 0.16, 16), m, [0, -1.87, 0.02], 0, 1, G);
    for (const dx of [-0.2, 0, 0.2]) add(hip, new THREE.SphereGeometry(0.09, 8, 6), nail, [dx, -1.86, 0.41], 0, [1, 0.8, 0.6], G);
    legs.push(hip);
  }
  // Kopf
  const head = new THREE.Group(); head.position.set(0, 2.75, 1.75); bodyG.add(head);
  add(head, new THREE.SphereGeometry(0.98, 24, 18), m, [0, 0.05, 0.35], 0, [1, 1.02, 0.95], G);
  add(head, new THREE.SphereGeometry(0.42, 14, 10), m, [-0.32, 0.62, 0.5], 0, 1, G);
  add(head, new THREE.SphereGeometry(0.42, 14, 10), m, [0.32, 0.62, 0.5], 0, 1, G);
  for (const sx of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.11, 12, 10), dark, [sx * 0.55, 0.22, 1.05], 0, 1, G);
    add(head, new THREE.SphereGeometry(0.035, 8, 6), white, [sx * 0.57, 0.27, 1.14], 0, 1, G);
  }
  add(head, new THREE.SphereGeometry(0.16, 10, 8), mat('#6b5a5f'), [0, -0.62, 0.95], 0, [1.2, 0.6, 0.8], G);
  // Ohren
  const ears = [];
  for (const sx of [-1, 1]) {
    const ep = new THREE.Group(); ep.position.set(sx * 0.72, 0.15, 0.25); head.add(ep);
    const eg = new THREE.Group(); eg.rotation.y = sx * 0.12; ep.add(eg);
    add(eg, new THREE.CylinderGeometry(0.95, 0.95, 0.07, 28), ear, [sx * 0.62, -0.35, -0.3], [0, 0, Math.PI / 2], [1.3, 1, 0.95], G);
    add(eg, new THREE.CylinderGeometry(0.72, 0.72, 0.02, 24), earIn, [sx * 0.62 - sx * 0.05, -0.35, -0.25], [0, 0, Math.PI / 2], [1.3, 1, 0.92], G);
    ears.push(ep);
  }
  // Rüssel: 12 Glieder
  const trunk = []; let parent = new THREE.Group(); parent.position.set(0, -0.15, 1.08); head.add(parent);
  const N = 12; let r = 0.32;
  for (let i = 0; i < N; i++) {
    const L = 0.2; const j = new THREE.Group(); parent.add(j); if (i) j.position.y = -0.2;
    const r1 = r * 0.93;
    add(j, new THREE.CylinderGeometry(r, r1, L + 0.04, 14), m, [0, -L / 2, 0], 0, 1, G);
    add(j, new THREE.SphereGeometry(r1, 12, 8), m, [0, -L, 0], 0, 1, G);
    trunk.push(j); parent = j; r = r1;
  }
  const tip = new THREE.Group(); tip.position.y = -0.2; parent.add(tip);
  add(tip, new THREE.CylinderGeometry(r * 1.05, r * 0.95, 0.06, 12), mat('#8d8f97'), [0, -0.02, 0], 0, 1, G);
  // Schwanz
  const tail = new THREE.Group(); tail.position.set(0, 2.6, -2.05); bodyG.add(tail);
  add(tail, new THREE.CylinderGeometry(0.05, 0.04, 1.0, 8), m, [0, -0.5, 0], 0, 1, G);
  add(tail, new THREE.SphereGeometry(0.1, 8, 6), dark, [0, -1.02, 0], [0, 0, 0], [1, 1.6, 1], G);
  tail.rotation.x = 0.25;
  root.scale.setScalar(s);
  root.userData = { bodyG, legs, head, ears, trunk, tip, tail, mat: m, earMat: ear, base: new THREE.Color(color), s };
  return root;
}

// p: { x, z, y, rot, walk (Phase), amp, tA (Rüssel-Basis), tC (Krümmung), tTip, ear (Flattern 0..1), earT, nod, liftFL, sway, shiver, tf }
export function poseElephant(E, p) {
  const u = E.userData; const tf = p.tf || 0;
  E.visible = p.visible !== false;
  E.position.set(p.x, p.y || 0, p.z); E.rotation.y = p.rot || 0;
  const amp = p.amp || 0, ph = p.walk || 0;
  const sw = [0, Math.PI, Math.PI, 0];
  u.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph + sw[i]) * 0.38 * amp; });
  if (p.liftFL) { u.legs[0].rotation.x = -0.9 * p.liftFL; u.legs[0].rotation.z = 0; }
  u.bodyG.position.y = Math.abs(Math.sin(ph)) * 0.06 * amp + (p.shiver ? Math.sin(tf * 60) * 0.015 * p.shiver : 0);
  u.bodyG.position.x = (p.sway || 0) * 0.25 + (p.shiver ? Math.sin(tf * 53) * 0.02 * p.shiver : 0);
  u.bodyG.rotation.z = -(p.sway || 0) * 0.06;
  u.bodyG.rotation.x = -(p.rear || 0) * 0.12;
  u.head.rotation.x = (p.nod || 0) + Math.sin(ph * 2) * 0.03 * amp;
  u.head.rotation.y = p.look || 0;
  const fl = (p.ear ?? 0.4) * (0.5 + 0.5 * Math.sin(tf * 3.1 + (p.earT || 0)));
  u.ears.forEach((e, i) => { e.rotation.y = (i ? 1 : -1) * (-0.12 + 0.6 * fl - (p.earFlat || 0) * 0.25); });
  // Rüssel: Basis-Winkel + gleichmäßige Krümmung + Spitze
  const A = p.tA ?? 0.1, C = p.tC ?? 0.05, TT = p.tTip ?? 0.25, wig = Math.sin(tf * 2.3) * 0.04 * (p.wiggle ?? 1);
  u.trunk.forEach((j, i) => { j.rotation.x = -(i === 0 ? A : C + (i > 8 ? TT / 3 : 0) + wig * (i / 12)); j.rotation.z = (p.tSide || 0) * (i === 0 ? 1 : 0.15); });
  u.tail.rotation.z = Math.sin(tf * 2.2) * 0.25;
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
