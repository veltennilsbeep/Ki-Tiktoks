// Tier-Doku #7 – Kaiserpinguin: Wohnviertel (aus Folge 06) + Kühlhaus, Schnee, Polarbecken, Fischlager, Bauchrutsche, Eishalle. Einheiten = Meter.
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
export const SHAFT = { x: 5.6, z: 15, r: 1.35, ring: 0.7, n: 10 };
export const GARAGE = { x0: -2.9, x1: -0.1, z0: -3, z1: 3.2, H: 2.7 };
export const STALL = { x0: -22, x1: 12, zc: -11, R: 4.9 };
export const SHED = { x: -28.5, z: 28.5 };
export const TRAMP = { x: 15.5, z: 22.5, r: 1.9, h: 0.9 };
export const TREES = [[-17.5, 30.5], [-6.5, 31], [20, 31], [28.5, 16], [-30, 15]];
export const WIN = { x: -7.3, y: 4.3, w: 1.3, h: 1.2 };
export const COOL = { x0: -9.6, x1: -3.6, z0: 22, z1: 28, H: 2.8 };   // Kühlhaus
export const CANNON = { x: -1.6, z: 19.8 };
export const FAN = { x: -3.4, z: 18.4 };
export const ROOF = { cx: -6.75, half: 4.05, ridge: 8.8, eave: 6.0 };  // unser Dach (Firstlinie läuft in z)
export const STAIR = { x: -6.75, z0: 6.25, step: 0.6, h: 0.52, n: 17, w: 1.4 };
export const CHUTE = { x: -2.4, y0: 5.75, z0: 6.2, y1: 0.45, z1: 13.8, w: 1.0 };
export const PILE = { x: -2.4, z: 15.4, r: 1.5 };
export const IGLU = { x: 8.25, z: 27.5, R: 7.5, ring: 0.95, nr: 11, crane: [16.6, 34.0] };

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
    const g = new THREE.ShapeGeometry(s, 48); g.rotateX(-Math.PI / 2);
    add(scene, g, m, [0, 0, 0], [0, 0, 0], 1, { cast: false, group: 'lawn' });
    // Schneedecke (wird eingeblendet, 6 mm über dem Rasen)
    const snowTex = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f5f8fc'; c.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { c.fillStyle = k % 2 ? 'rgba(200,215,232,0.35)' : 'rgba(255,255,255,0.9)'; c.fillRect(Math.random() * w, Math.random() * h, 4, 3); } }, [1, 1]);
    snowTex.repeat.set(1 / 4, 1 / 4);
    const sm = new THREE.MeshLambertMaterial({ map: snowTex, transparent: true, opacity: 0, depthWrite: false });
    (O.snowMats ??= []).push(sm);
    add(scene, g.clone(), sm, [0, 0.006, 0], [0, 0, 0], 1, { cast: false, noPass: true });
    if (i === MUELLER) O.poolLawnMat = m;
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
    const rm = i === OURS ? new THREE.MeshLambertMaterial({ color: ROOFS[i] }) : mat(ROOFS[i]); O.roofMats.push(rm); if (i === OURS) O.ourRoof = rm;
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
  const hedgeMat = new THREE.MeshLambertMaterial({ color: '#5c9b57' }); O.hedgeMat = hedgeMat;
  HEDGE_X.forEach((x, k) => {
    const segs = [];
    for (let j = 0; j < 7; j++) segs.push(addS(statics, boxB(0.9, 1.9, 2.0), hedgeMat, [x, 0, 7 + j * 2], 0, 1, 'hedge'));
    O.hedges.push(segs);
    const mov = k === 3;
    const f = group(mov ? scene : statics, [x, 0, 28]);
    const fw = mat('#c99a63'), fd = mat('#a87a48');
    const inner = group(f);
    const boards = [], rails = [];
    const fb = (geo, m, pos) => mov ? add(inner, geo, m, pos, 0, 1, { group: 'ofence3' }) : addS(inner, geo, m, pos, 0, 1, 'ofence');
    for (let z = -7.9; z <= 7.95; z += 0.32) boards.push(fb(boxB(0.05, 1.4, 0.26), fw, [0, 0, z]));
    rails.push(fb(boxB(0.05, 0.12, 16), fd, [0.06, 0.95, 0]));
    rails.push(fb(boxB(0.05, 0.12, 16), fd, [0.06, 0.35, 0]));
    f.userData = { boards, rails };
    O.oldFences.push(f);
  });
  // äußere Hecken + hintere Hecke bleiben
  addS(statics, boxB(1.0, 2.2, 31), mat('#5a9656'), [-33.6, 0, 21], 0, 1, 'ohedgeL');
  addS(statics, boxB(1.0, 2.2, 31), mat('#5a9656'), [33.6, 0, 21], 0, 1, 'ohedgeR');
  addS(statics, boxB(68.2, 2.2, 1.0), mat('#5a9656'), [0, 0, 36.6], 0, 1, 'bhedge');
  for (let k = 0; k < 14; k++) {
    const x = -60 + k * 9.5 + R() * 3, z = 44 + R() * 10;
    addS(statics, new THREE.CylinderGeometry(0.25, 0.35, 3, 10), mat('#7a5a3c'), [x, 1.5, z], 0, 1, 'btrunk');
    addS(statics, new THREE.SphereGeometry(2.4 + R(), 18, 12), mat(k % 2 ? '#6aa85e' : '#76b468'), [x, 4.4, z], 0, [1, 0.9, 1], 'bcrown' + (k % 3));
  }

  // ================= GARTEN-INHALTE =================
  O.trees = TREES.map(([x, z], k) => {
    const g = group(scene, [x, 0, z]);
    add(g, new THREE.CylinderGeometry(0.28, 0.4, 4.2, 10), mat('#7a5a3c'), [0, 2.1, 0], 0, 1, { group: 'tree' + k });
    const cm = new THREE.MeshLambertMaterial({ color: '#6fae62' });
    add(g, new THREE.SphereGeometry(2.4, 22, 16), cm, [0, 5.6, 0], 0, [1, 0.85, 1], { group: 'crown' + k });
    add(g, new THREE.SphereGeometry(1.6, 18, 12), cm, [1.2, 6.6, 0.4], 0, 1, { group: 'crown' + k });
    return { g, cm };
  });
  {
    const g = group(scene, [SHED.x, 0, SHED.z]);
    add(g, boxB(3.2, 2.3, 2.6), mat('#8fb3c9'), [0, 0, 0], 0, 1, { group: 'shed' });
    add(g, boxB(3.6, 0.16, 3.0), mat('#6f7b8a'), [0, 2.3, 0], 0, 1, { group: 'shedRoof' });
    add(g, boxB(0.9, 1.9, 0.05), mat('#5f7f95'), [0.6, 0, -1.31], 0, 1, { group: 'shedDoor' });
    add(g, boxB(0.7, 0.6, 0.05), mat('#cfe4f0'), [-0.8, 1.1, -1.31], 0, 1, { group: 'shedWin' });
  }
  {
    const g = group(scene, [TRAMP.x, 0, TRAMP.z]);
    add(g, new THREE.TorusGeometry(TRAMP.r, 0.07, 8, 40), mat('#3f6fb0'), [0, TRAMP.h, 0], [Math.PI / 2, 0, 0], 1, { group: 'tramp' });
    add(g, new THREE.CylinderGeometry(TRAMP.r - 0.12, TRAMP.r - 0.12, 0.03, 40), mat('#2f2f37'), [0, TRAMP.h - 0.03, 0], 0, 1, { group: 'trampMat' });
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; add(g, new THREE.CylinderGeometry(0.05, 0.05, TRAMP.h, 8), mat('#7d8590'), [Math.cos(a) * TRAMP.r, TRAMP.h / 2, Math.sin(a) * TRAMP.r], 0, 1, { group: 'tramp' }); }
  }
  {
    const gn = group(scene, [8.8, 0, 9.2], [0, 0.6, 0]);
    add(gn, new THREE.CylinderGeometry(0.18, 0.22, 0.4, 12), mat('#4f7fd0'), [0, 0.2, 0], 0, 1, { group: 'gnome' });
    add(gn, new THREE.SphereGeometry(0.15, 12, 10), mat('#f2c9a0'), [0, 0.5, 0], 0, 1, { group: 'gnome' });
    add(gn, new THREE.ConeGeometry(0.17, 0.4, 12), mat('#e0473d'), [0, 0.78, 0], 0, 1, { group: 'gnome' });
    add(gn, new THREE.ConeGeometry(0.13, 0.25, 10), mat('#ffffff'), [0, 0.38, 0.1], [0.4, 0, 0], 1, { group: 'gnome' });
    for (let k = 0; k < 3; k++) addS(statics, boxB(1.2, 0.4, 4), mat('#8a6a4a'), [XC(5) - 3 + k * 2.4, 0, 27], 0, 1, 'vbed');
    for (let k = 0; k < 3; k++) for (let q = 0; q < 6; q++) addS(statics, new THREE.SphereGeometry(0.22, 10, 8), mat('#5aa14f'), [XC(5) - 3 + k * 2.4, 0.45, 25.4 + q * 0.62], 0, 1, 'veg');
    addS(statics, boxB(7.5, 0.1, 2.6), mat('#d8cfc2'), [XC(OURS) - 1.25, 0, 7.3], 0, 1, 'terrace');
    addS(statics, boxB(7.0, 0.1, 2.4), mat('#d8cfc2'), [XC(4) - 1.25, 0, 7.2], 0, 1, 'terrace4');
    addS(statics, boxB(5.2, 0.1, 2.2), mat('#d8cfc2'), [XC(0) - 1.25, 0, 7.1], 0, 1, 'terrace0');
    addS(statics, boxB(1.6, 0.75, 0.9), mat('#f2f2ee'), [3.5, 0, 7.6], 0, 1, 'mtable');
    // Liegestuhl + Sonnenschirm bei uns (Sommer!)
    addS(statics, new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), mat('#f2f2ee'), [-9.6, 1.1, 10.5], 0, 1, 'umb');
    addS(statics, new THREE.ConeGeometry(1.4, 0.5, 16), mat('#ff8f6b'), [-9.6, 2.3, 10.5], 0, 1, 'umbTop');
  }

  // ================= POOL bei Müller (fertig, mit Schacht-Deckel im Boden) =================
  {
    const P = POOL, cx = (P.x0 + P.x1) / 2, cz = (P.z0 + P.z1) / 2, W = P.x1 - P.x0, Dd = P.z1 - P.z0;
    const g = group(scene); O.pool = g;
    const tileTex = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#bfe6f2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9fd0e2'; c.lineWidth = 3; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.strokeRect(0, 0, w, h); }, [1, 1]);
    const T = 0.14;
    const mk = (w, d, x, z, rep) => { const tt = tileTex.clone(); tt.needsUpdate = true; tt.repeat.set(rep, 2); add(g, boxB(w, P.D, d), new THREE.MeshLambertMaterial({ map: tt }), [x, -P.D, z], 0, 1, { group: 'tiles' }); };
    mk(W, T, cx, P.z0 + T / 2, W / 1.2); mk(T, Dd - 2 * T, P.x1 - T / 2, cz, Dd / 1.2); mk(W, T, cx, P.z1 - T / 2, W / 1.2); mk(T, Dd - 2 * T, P.x0 + T / 2, cz, Dd / 1.2);
    // Boden mit rundem Loch (Schacht), Loch anfangs mit Deckel zu
    const fs = new THREE.Shape(); fs.moveTo(P.x0 + T, -(P.z0 + T)); fs.lineTo(P.x1 - T, -(P.z0 + T)); fs.lineTo(P.x1 - T, -(P.z1 - T)); fs.lineTo(P.x0 + T, -(P.z1 - T)); fs.closePath();
    fs.holes.push(circPath(SHAFT.x, SHAFT.z, SHAFT.r));
    const ft = tileTex.clone(); ft.needsUpdate = true; ft.repeat.set(0.8, 3.2);
    const fm = new THREE.MeshLambertMaterial({ map: ft });
    add(g, worldUV(flat(new THREE.ShapeGeometry(fs, 32)), 0, 0), fm, [0, -P.D + 0.004, 0], 0, 1, { group: 'tiles', cast: false });
    O.lid = add(g, new THREE.CylinderGeometry(SHAFT.r + 0.02, SHAFT.r + 0.02, 0.05, 32), mat('#a9d8e8'), [SHAFT.x, -P.D - 0.02, SHAFT.z], 0, 1, { group: 'lid' });
    const cm = mat('#f3f1ea');
    [[W + 0.5, 0.45, cx, P.z0 - 0.06], [W + 0.5, 0.45, cx, P.z1 + 0.06]].forEach(([w, d, x, z]) => add(g, boxB(w, 0.1, d), cm, [x, 0.0, z], 0, 1, { group: 'coping' }));
    [[0.45, Dd, P.x0 - 0.06, cz], [0.45, Dd, P.x1 + 0.06, cz]].forEach(([w, d, x, z]) => add(g, boxB(w, 0.104, d), cm, [x, 0.0, z], 0, 1, { group: 'coping2' }));
    O.poolWaterMat = new THREE.MeshLambertMaterial({ color: '#59b8e6', transparent: true, opacity: 0.62, depthWrite: false });
    O.poolWater = add(g, boxB(W - 2 * T - 0.02, P.D - 0.2, Dd - 2 * T - 0.02), O.poolWaterMat, [cx, -P.D + 0.01, cz], 0, 1, { group: 'water', cast: false });
    // Schacht: Erdwand + dunkler Grund, Betonringe kommen von oben
    const SD = SHAFT.ring * SHAFT.n + 0.3;
    add(g, new THREE.CylinderGeometry(SHAFT.r, SHAFT.r, SD, 32, 1, true), new THREE.MeshLambertMaterial({ color: '#5e4632', side: THREE.BackSide }), [SHAFT.x, -P.D - SD / 2, SHAFT.z], 0, 1, { group: 'shaftDirt', cast: false });
    add(g, flat(new THREE.CircleGeometry(SHAFT.r, 32)), mat('#1d2a3a'), [SHAFT.x, -P.D - SD, SHAFT.z], 0, 1, { group: 'shaftBot', cast: false });
    O.rings = [];
    const rm = new THREE.MeshLambertMaterial({ color: '#b9b6b0', side: THREE.DoubleSide });
    const rimTex = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#b9b6b0'; c.fillRect(0, 0, w, h); c.fillStyle = '#8f8b84'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); }, [4, 1]);
    for (let k = 0; k < SHAFT.n; k++) {
      const r = add(g, new THREE.CylinderGeometry(SHAFT.r - 0.03 - k * 0.002, SHAFT.r - 0.03 - k * 0.002, SHAFT.ring - 0.02, 32, 1, true), new THREE.MeshLambertMaterial({ map: rimTex, side: THREE.DoubleSide }), [SHAFT.x, 0, SHAFT.z], 0, 1, { group: 'ring' + k, cast: false });
      r.userData.home = -P.D - SHAFT.ring * (k + 0.5);
      O.rings.push(r);
    }
    O.iceWaterMat = new THREE.MeshLambertMaterial({ color: '#2f7fbf', transparent: true, opacity: 0.85, depthWrite: false });
    O.iceWater = add(g, boxB(W - 2 * T - 0.02, P.D - 0.2, Dd - 2 * T - 0.02), O.iceWaterMat, [cx, -P.D + 0.01, cz], 0, 1, { group: 'water2', cast: false });
    O.floes = [];
    const fl = mat('#f4fbff');
    [[2.2, 13.4, 0.9], [8.8, 13.6, 0.7], [3.4, 16.8, 0.65], [7.7, 16.6, 1.0], [9.6, 15.1, 0.5], [1.6, 15.6, 0.55]].forEach(([x, z, r], k) => {
      const s = new THREE.Shape(); for (let q = 0; q < 7; q++) { const a = q / 7 * Math.PI * 2, rr = r * (0.75 + 0.35 * ((q * 37 + k * 11) % 7) / 7); q ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      const ge = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }); ge.rotateX(-Math.PI / 2);
      O.floes.push(add(g, ge, fl, [x, -0.25, z], 0, 1, { group: 'floe' + k }));
    });
  }

  // ================= KÜHLHAUS =================
  {
    const C = COOL, W = C.x1 - C.x0, D = C.z1 - C.z0, cx = (C.x0 + C.x1) / 2, cz = (C.z0 + C.z1) / 2;
    O.coolSlab = add(scene, boxB(W + 0.4, 0.15, D + 0.4), mat('#c9c6c0'), [cx, 0, cz], 0, 1, { group: 'coolSlab' });
    O.coolPosts = [];
    const pm = mat('#7d8b99');
    const ring = [];
    for (let i = 0; i <= 5; i++) ring.push([C.x0 + i * W / 5, C.z0]);
    for (let i = 1; i <= 5; i++) ring.push([C.x1, C.z0 + i * D / 5]);
    for (let i = 4; i >= 0; i--) ring.push([C.x0 + i * W / 5, C.z1]);
    for (let i = 4; i >= 1; i--) ring.push([C.x0, C.z0 + i * D / 5]);
    ring.forEach(([x, z]) => O.coolPosts.push(add(scene, boxB(0.16, C.H, 0.16), pm, [x, 0.15, z], 0, 1, { group: 'coolFrame' })));
    O.coolBeams = [];
    [[cx, C.z0, W, 0], [C.x1, cz, D, 1], [cx, C.z1, W, 0], [C.x0, cz, D, 1]].forEach(([x, z, L, rot]) => O.coolBeams.push(add(scene, boxB(rot ? 0.18 : L + 0.18, 0.16, rot ? L + 0.18 : 0.18), pm, [x, C.H + 0.15 - 0.16, z], 0, 1, { group: 'coolFrame' })));
    const panTex = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#f6f8fa'; c.fillRect(0, 0, w, h); c.fillStyle = '#dfe5ea'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 4, h); });
    const panM = new THREE.MeshLambertMaterial({ map: panTex });
    O.coolPanels = [];
    const pw = W / 5, pd = D / 5;
    for (let i = 0; i < 5; i++) { if (i !== 2) O.coolPanels.push(add(scene, boxB(pw - 0.03, C.H - 0.2, 0.12), panM, [C.x0 + (i + 0.5) * pw, 0.15, C.z0 + 0.09], 0, 1, { group: 'cpan' + i })); }
    for (let i = 0; i < 5; i++) O.coolPanels.push(add(scene, boxB(0.12, C.H - 0.2, pd - 0.03), panM, [C.x1 - 0.09, 0.15, C.z0 + (i + 0.5) * pd], 0, 1, { group: 'cpanR' + i }));
    for (let i = 4; i >= 0; i--) O.coolPanels.push(add(scene, boxB(pw - 0.03, C.H - 0.2, 0.12), panM, [C.x0 + (i + 0.5) * pw, 0.15, C.z1 - 0.09], 0, 1, { group: 'cpanB' + i }));
    for (let i = 4; i >= 0; i--) O.coolPanels.push(add(scene, boxB(0.12, C.H - 0.2, pd - 0.03), panM, [C.x0 + 0.09, 0.15, C.z0 + (i + 0.5) * pd], 0, 1, { group: 'cpanL' + i }));
    // Sturz über der Tür + Streifenvorhang
    O.coolPanels.push(add(scene, boxB(pw - 0.03, 0.5, 0.12), panM, [cx, C.H - 0.55, C.z0 + 0.09], 0, 1, { group: 'cpanD' }));
    O.strips = [];
    for (let k = 0; k < 5; k++) O.strips.push(add(scene, boxB(0.2, C.H - 0.75, 0.02), new THREE.MeshLambertMaterial({ color: '#cfe9f5', transparent: true, opacity: 0.55, depthWrite: false }), [cx - 0.46 + k * 0.23, 0.2, C.z0 + 0.05 + (k % 2) * 0.03], 0, 1, { group: 'strip', cast: false }));
    O.coolInner = add(scene, boxB(W - 0.3, 0.02, D - 0.3), mat('#e3f2fb'), [cx, 0.152, cz], 0, 1, { group: 'coolFloor', cast: false });
    O.coolRoof = group(scene, [cx, C.H + 0.15, cz]);
    add(O.coolRoof, boxB(W + 0.5, 0.22, D + 0.5), mat('#e9edf0'), [0, 0, 0], 0, 1, { group: 'coolRoof' });
    O.aggs = [];
    O.aggFans = [];
    [-1.9, 0, 1.9].forEach((x, k) => {
      const a = group(scene, [cx + x, C.H + 0.37, cz - 0.6]);
      add(a, boxB(1.3, 0.62, 1.1), mat('#9aa6b2'), [0, 0, 0], 0, 1, { group: 'agg' + k });
      add(a, new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), mat('#3a3f48'), [0, 0.63, 0], 0, 1, { group: 'aggF' + k });
      const fan = group(a, [0, 0.66, 0]);
      for (let b = 0; b < 3; b++) add(fan, boxB(0.7, 0.02, 0.12), mat('#cfd6dc'), [0, 0, 0], [0, b * Math.PI / 3, 0], 1, { group: 'aggB' + k, cast: false });
      O.aggs.push(a); O.aggFans.push(fan);
    });
  }

  // ================= VENTILATOR =================
  {
    const g = group(scene, [FAN.x, 0, FAN.z], [0, -1.49, 0]);
    add(g, new THREE.CylinderGeometry(0.28, 0.32, 0.06, 20), mat('#e8e8ee'), [0, 0.03, 0], 0, 1, { group: 'fan' });
    add(g, new THREE.CylinderGeometry(0.035, 0.035, 0.95, 10), mat('#e8e8ee'), [0, 0.5, 0], 0, 1, { group: 'fan' });
    add(g, new THREE.SphereGeometry(0.11, 12, 10), mat('#e8e8ee'), [0, 1.0, -0.06], 0, [1, 1, 1.4], { group: 'fan' });
    add(g, new THREE.TorusGeometry(0.34, 0.018, 6, 30), mat('#6fb6e8'), [0, 1.0, 0.08], 0, 1, { group: 'fanCage' });
    O.fanBlades = group(g, [0, 1.0, 0.07]);
    for (let b = 0; b < 3; b++) add(O.fanBlades, new THREE.SphereGeometry(0.15, 10, 8), mat('#6fb6e8'), [Math.cos(b * 2.09) * 0.16, Math.sin(b * 2.09) * 0.16, 0], [0, 0, b * 2.09], [1, 0.45, 0.12], { group: 'fanB', cast: false });
    O.fan = g;
  }

  // ================= SCHNEEKANONE + Schlitten =================
  {
    const g = group(scene, [CANNON.x, 0, CANNON.z]); O.cannon = g;
    O.cBase = add(g, boxB(1.0, 0.35, 1.3), mat('#e0473d'), [0, 0.25, 0], 0, 1, { group: 'cBase' });
    for (const s of [-1, 1]) add(O.cBase, new THREE.CylinderGeometry(0.25, 0.25, 0.14, 16), mat('#2f2f37'), [s * 0.56, 0, 0], [0, 0, Math.PI / 2], 1, { group: 'cWheel' });
    O.cMast = add(g, new THREE.CylinderGeometry(0.08, 0.1, 1.0, 10), mat('#7d8590'), [0, 0.6, 0], 0, 1, { group: 'cMast' });
    O.cMast.geometry.translate(0, 0.5, 0);
    O.cHead = group(g, [0, 1.6, 0]);
    O.cBarrel = group(O.cHead, [0, 0, 0], [-0.45, 0, 0]);
    add(O.cBarrel, new THREE.CylinderGeometry(0.5, 0.42, 1.1, 24, 1, true), new THREE.MeshLambertMaterial({ color: '#f2f2ee', side: THREE.DoubleSide }), [0, 0, 0.1], [Math.PI / 2, 0, 0], 1, { group: 'cBar' });
    add(O.cBarrel, new THREE.TorusGeometry(0.5, 0.05, 8, 24), mat('#e0473d'), [0, 0, 0.66], 0, 1, { group: 'cBarR' });
    add(O.cBarrel, new THREE.CylinderGeometry(0.4, 0.4, 0.06, 20), mat('#3a3f48'), [0, 0, -0.36], [Math.PI / 2, 0, 0], 1, { group: 'cBarB' });
    O.sleds = [];
    [[XC(1) + 1, 17, 0.5], [XC(4) - 1, 15, -0.7]].forEach(([x, z, r], k) => {
      const s = group(scene, [x, 0, z], [0, r, 0]);
      add(s, boxB(0.55, 0.06, 1.1), mat(k ? '#3f6fb0' : '#e0473d'), [0, 0.22, 0], 0, 1, { group: 'sled' + k });
      for (const sx of [-0.24, 0.24]) add(s, boxB(0.04, 0.2, 1.2), mat('#5b5f66'), [sx, 0.02, 0], 0, 1, { group: 'sled' + k });
      O.sleds.push(s);
    });
  }

  // ================= FISCHLAGER: Gefriertruhen in der Garage =================
  {
    O.freezers = [];
    const fTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f7f9fb'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9d3dc'; c.fillRect(0, 22, w, 5); c.fillStyle = '#7fa8c9'; c.fillRect(w / 2 - 14, 34, 28, 8); });
    const fm = new THREE.MeshLambertMaterial({ map: fTex });
    const cols = [-2.15, -0.85], rows = [2.6, 1.85, 1.1, 0.35];
    rows.forEach((z, ri) => cols.forEach((x, ci) => { for (let l = 0; l < 3; l++) {
      const m = add(scene, boxB(1.03, 0.83, 0.7), fm, [x, 0.03 + l * 0.85, z], 0, 1, { group: 'frz' + ri + ci + l });
      m.userData.home = m.position.clone(); m.userData.idx = (ri * 2 + ci) * 3 + l; O.freezers.push(m);
    } }));
    // Fisch im Schnabel
    O.fish = group(scene);
    add(O.fish, new THREE.SphereGeometry(0.1, 12, 8), mat('#b8c6d4'), [0, 0, 0], 0, [0.5, 0.6, 1.6], { group: 'fish' });
    add(O.fish, new THREE.ConeGeometry(0.07, 0.1, 4), mat('#9fb0c2'), [0, 0, -0.2], [-Math.PI / 2, 0, 0], [0.4, 1, 1], { group: 'fish' });
  }

  // ================= AUTO =================
  O.car = makeCar('#e2574c'); scene.add(O.car);

  // ================= TREPPE aus Eisblöcken, Rutsche, Schneehaufen, Eiszapfen =================
  {
    const S = STAIR;
    const iceTex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#cfeefa'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(8, 8, 40, 10); c.fillStyle = '#a9dcf0'; c.fillRect(0, h - 6, w, 6); c.fillRect(w - 6, 0, 6, h); });
    O.iceTex = iceTex;
    O.steps = [];
    for (let k = 0; k < S.n; k++) {
      const hgt = (k + 1) * S.h, z = S.z0 + (S.n - 1 - k) * S.step + S.step / 2;
      const tt = iceTex.clone(); tt.needsUpdate = true; tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(2, k + 1);
      const m = add(scene, boxB(S.w, hgt, S.step - 0.02), new THREE.MeshLambertMaterial({ map: tt }), [S.x, 0, z], 0, 1, { group: 'step' + k });
      m.userData.home = 0; O.steps.push(m);
    }
    const C = CHUTE, L = Math.hypot(C.z1 - C.z0, C.y0 - C.y1), ang = Math.atan2(C.y0 - C.y1, C.z1 - C.z0);
    O.chuteSegs = [];
    const n = 8, cm = new THREE.MeshLambertMaterial({ color: '#7fc8ea' }), rmM = mat('#3f8fc0');
    for (let q = 0; q < n; q++) {
      const g = group(scene, [C.x, C.y0 - (C.y0 - C.y1) * (q / n), C.z0 + (C.z1 - C.z0) * (q / n)], [ang, 0, 0]);
      add(g, boxB(C.w, 0.08, L / n + 0.02), cm, [0, 0, L / n / 2], 0, 1, { group: 'chute' });
      for (const s of [-1, 1]) add(g, boxB(0.08, 0.2, L / n + 0.02), rmM, [s * (C.w / 2 + 0.04), 0, L / n / 2], 0, 1, { group: 'chute' });
      O.chuteSegs.push(g);
    }
    O.chutePosts = [];
    for (let q = 0; q < 5; q++) { const u = (q + 0.5) / 5, y = C.y0 - (C.y0 - C.y1) * u, z = C.z0 + (C.z1 - C.z0) * u;
      O.chutePosts.push(add(scene, boxB(0.14, y - 0.06, 0.14), mat('#5b5f66'), [C.x, 0, z], 0, 1, { group: 'chuteP' })); }
    O.chuteTop = add(scene, boxB(1.4, 0.1, 1.2), cm, [C.x + 0.2, C.y0 - 0.05, C.z0 - 0.55], 0, 1, { group: 'chute' });
    O.pile = add(scene, new THREE.SphereGeometry(PILE.r, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f8fbff'), [PILE.x, 0.0, PILE.z], 0, [1, 0.55, 1], { group: 'pile' });
    O.icicles = [];
    for (let k = 0; k < 12; k++) { const x = XC(OURS) - 5.2 + k * 0.7;
      O.icicles.push(add(scene, new THREE.ConeGeometry(0.07, 0.45, 6), new THREE.MeshLambertMaterial({ color: '#cfeefa' }), [x, EAVE - 0.24, 6.15 + (k % 2) * 0.02], [Math.PI, 0, 0], 1, { group: 'icicle' }));
      O.icicles[k].userData.home = O.icicles[k].position.clone(); }
  }

  // ================= REISEBUS =================
  {
    const b = group(scene); O.bus = b;
    const bt = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#4f8fd6'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(0, h * 0.72, w, 10); c.fillStyle = '#9cc8e8'; for (let x = 18; x < w - 60; x += 56) c.fillRect(x, 14, 44, 44); });
    const bm = new THREE.MeshLambertMaterial({ map: bt }), bf = mat('#4f8fd6');
    add(b, boxB(10.3, 2.9, 2.55), [bf, bf, bf, bf, bm, bm], [-0.35, 0.45, 0], 0, 1, { group: 'bus' });
    // Fahrerkabine: unten Front, oben Dachkante, dazwischen Glas (Fahrer sichtbar)
    add(b, boxB(0.7, 1.15, 2.55), bf, [5.15, 0.45, 0], 0, 1, { group: 'bus' });
    add(b, boxB(0.7, 0.35, 2.55), bf, [5.15, 3.0, 0], 0, 1, { group: 'bus' });
    for (const z of [-1.2, 1.2]) add(b, boxB(0.7, 1.4, 0.15), bf, [5.15, 1.6, z], 0, 1, { group: 'bus' });
    // Frontscheibe spiegelt (man sieht nicht hinein)
    const glass = canvasTex(256, 160, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d9eefa'); g.addColorStop(1, '#7fb3d6'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.moveTo(40, 0); c.lineTo(90, 0); c.lineTo(30, h); c.lineTo(-20, h); c.fill(); c.beginPath(); c.moveTo(120, 0); c.lineTo(140, 0); c.lineTo(80, h); c.lineTo(60, h); c.fill(); });
    add(b, boxB(0.06, 1.4, 2.3), new THREE.MeshLambertMaterial({ map: glass, emissive: new THREE.Color('#2a3a48') }), [5.47, 1.6, 0], [0, 0, 0], 1, { group: 'busWin' });
    for (const [x, z] of [[-3.6, -1.15], [-3.6, 1.15], [3.4, -1.15], [3.4, 1.15]]) add(b, new THREE.CylinderGeometry(0.5, 0.5, 0.3, 18), mat('#2f2f37'), [x, 0.5, z], [Math.PI / 2, 0, 0], 1, { group: 'busW' });
  }

  // ================= EISHALLE auf der Straße =================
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
          const sg = group(scene, [x, 0.05 + p0[1], S.zc + p0[0]]);
          sg.rotation.x = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
          add(sg, boxB(0.22, l + 0.04, 0.28), am, [0, -0.02, 0], 0, 1, { group: 'arch' + a });
          segs.push(sg);
        }
        sides.push(segs);
      }
      O.arches.push({ x, sides });
    }
    const wallShape = (door) => { const s = new THREE.Shape(); s.moveTo(-S.R, 0); s.absarc(0, 0, S.R, Math.PI, 0, true); s.lineTo(-S.R, 0);
      if (door) { const h = new THREE.Path(); h.moveTo(-1.9, 0.02); h.lineTo(1.9, 0.02); h.lineTo(1.9, 3.9); h.lineTo(-1.9, 3.9); h.closePath(); s.holes.push(h); } return s; };
    const wm = mat('#e9f1f6');
    O.endWalls = [S.x0, S.x1].map((x, k) => {
      const g = new THREE.ExtrudeGeometry(wallShape(k === 0), { depth: 0.2, bevelEnabled: false, curveSegments: 24 });
      g.rotateY(Math.PI / 2);
      return add(scene, g, wm, [x - 0.1, 0.05, S.zc], 0, 1, { group: 'endwall' + k });
    });
    O.roofBays = [];
    const rm = new THREE.MeshLambertMaterial({ color: '#d6e6ef', side: THREE.DoubleSide });
    const NB = NA - 1;
    for (let b = 0; b < NB; b++) {
      const x0 = S.x0 + 0.15 + b * (L - 0.3) / NB, x1 = S.x0 + 0.15 + (b + 1) * (L - 0.3) / NB;
      const g = new THREE.CylinderGeometry(S.R + 0.16, S.R + 0.16, x1 - x0 + 0.02, 40, 1, true, 0, Math.PI);
      g.rotateZ(Math.PI / 2);
      const m = add(scene, g, rm, [(x0 + x1) / 2, 0.05, S.zc], 0, 1, { group: 'roofbay' + b });
      m.userData.home = m.position.clone();
      O.roofBays.push(m);
    }
    // Eisfläche (liegt über der Straße, wächst von der Mitte aus)
    O.ice = add(scene, flat(new THREE.PlaneGeometry(L - 0.4, 2 * S.R - 0.3)), new THREE.MeshLambertMaterial({ color: '#e4f5fc' }), [cx, 0.012, S.zc], 0, 1, { group: 'ice', cast: false });
  }

  // ================= RIESEN-IGLU (Gärten 3 + 4) =================
  {
    const I = IGLU, T = 0.55, dphi = I.ring / I.R;
    const tex = O.iceTex.clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 1);
    const bm = new THREE.MeshLambertMaterial({ map: tex, color: '#eef9ff' });
    O.igluRings = [];
    for (let r = 0; r < I.nr; r++) {
      const p0 = r * dphi, pm = p0 + dphi / 2, Rm = I.R - T / 2;
      const circ = 2 * Math.PI * Rm * Math.cos(pm), n = Math.max(6, Math.floor(circ / 1.25)), bw = circ / n - 0.05;
      const blocks = [];
      for (let i = 0; i < n; i++) {
        const th = Math.PI / 2 + (i + (r % 2) * 0.5) / n * Math.PI * 2;
        let d = ((th - Math.PI / 2) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI;
        if (r < 3 && Math.abs(d) < 0.2) continue;                     // Eingang (Richtung +x)
        const m = add(scene, box(bw, I.ring - 0.05, T), bm, [I.x + Rm * Math.cos(pm) * Math.sin(th), Rm * Math.sin(pm), I.z + Rm * Math.cos(pm) * Math.cos(th)], 0, 1, { group: 'ib' + r + '_' + i });
        m.rotation.set(-pm, th, 0, 'YXZ'); m.userData.home = m.position.y; m.userData.u = ((i / n) + 1) % 1;
        blocks.push(m);
      }
      O.igluRings.push(blocks);
    }
    // Eingangstunnel (Halbbogen aus Eis)
    const s = new THREE.Shape(); s.absarc(0, 0, 1.45, 0, Math.PI, false); s.lineTo(-1.05, 0); s.absarc(0, 0, 1.05, Math.PI, 0, true); s.closePath();
    const tg = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false, curveSegments: 16 }); tg.rotateY(Math.PI / 2);
    O.tunnel = add(scene, tg, bm, [I.x + I.R - 0.9, 0.01, I.z], 0, 1, { group: 'tunnel' });
    O.igluFloor = add(scene, flat(new THREE.CircleGeometry(I.R - 0.5, 40)), mat('#f1f8fc'), [I.x, 0.012, I.z], 0, 1, { group: 'igluFloor', cast: false, noPass: true });
    // Schlussstein + Kran
    const top = I.R * Math.sin(I.nr * dphi);
    O.cap = add(scene, new THREE.CylinderGeometry(I.R * Math.cos(I.nr * dphi) + 0.25, I.R * Math.cos(I.nr * dphi) + 0.35, 0.55, 20), bm, [I.x, top - 0.1, I.z], 0, 1, { group: 'cap' });
    O.cap.userData.home = top - 0.1;
    const [kx, kz] = I.crane, ang = Math.atan2(I.x - kx, I.z - kz), L = Math.hypot(I.x - kx, I.z - kz);
    O.craneMast = add(scene, boxB(0.5, 11.2, 0.5), mat('#f2b631'), [kx, 0, kz], 0, 1, { group: 'crane' });
    O.craneJib = group(scene, [kx, 11.0, kz], [0, ang, 0]);
    add(O.craneJib, box(0.4, 0.4, L + 2.5), mat('#f2b631'), [0, 0, L / 2 - 1.0], 0, 1, { group: 'crane' });
    add(O.craneJib, boxB(1.0, 0.9, 1.2), mat('#5b5f66'), [0, -0.2, -1.6], 0, 1, { group: 'crane' });
    O.craneCable = add(scene, new THREE.CylinderGeometry(0.025, 0.025, 1, 6), mat('#2f2f37'), [I.x, 0, I.z], 0, 1, { group: 'cable', cast: false });
    O.craneCable.geometry.translate(0, -0.5, 0);
  }

  // ================= PINGUINE =================
  O.pen = makePenguin();
  scene.add(O.pen);
  O.colony = [];
  const colGeo = colonyGeometry();
  const colMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (let k = 0; k < 49; k++) { const m = new THREE.Mesh(colGeo, colMat); m.castShadow = true; m.receiveShadow = true; m.scale.setScalar(0.9 + 0.2 * R()); m.userData.lineGroup = 'col' + k; m.userData.seed = R(); scene.add(m); O.colony.push(m); }
  // Tropfen (Schweiß, Schnee, Wasser), Schneeflocken
  O.drops = []; const dm = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  for (let k = 0; k < 60; k++) { const d = add(scene, new THREE.SphereGeometry(0.07, 8, 6), dm, [0, -5, 0], 0, 1, { group: 'drop', cast: false }); d.userData.seed = [R(), R(), R()]; O.drops.push(d); }
  O.dropMat = dm;
  O.flakes = []; const fm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (let k = 0; k < 360; k++) { const f = add(scene, new THREE.SphereGeometry(0.06, 6, 4), fm, [0, -5, 0], 0, 1, NP); f.userData.seed = [R(), R(), R()]; O.flakes.push(f); }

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
  return c;
}

// ---------------- Kaiserpinguin (+z = vorne, Höhe ~1,15 m) ----------------
const PB = '#2b3142', PWH = '#f7f4ea', PY = '#f6b93b', PY2 = '#fbe3a0';
export function makePenguin() {
  const root = new THREE.Group(), G = { group: 'pen' };
  const bodyG = new THREE.Group(); root.add(bodyG);
  const blk = mat(PB), wht = mat(PWH), yel = mat(PY), dark = mat('#1f2029'), feetM = mat('#3a3a42');
  add(bodyG, new THREE.SphereGeometry(1, 24, 18), blk, [0, 0.52, 0], 0, [0.34, 0.5, 0.31], G);
  add(bodyG, new THREE.SphereGeometry(1, 22, 16), wht, [0, 0.49, 0.1], 0, [0.28, 0.44, 0.23], G);
  add(bodyG, new THREE.SphereGeometry(1, 16, 12), mat(PY2), [0, 0.84, 0.17], 0, [0.15, 0.1, 0.09], G);
  const head = new THREE.Group(); head.position.set(0, 0.98, 0.02); bodyG.add(head);
  add(head, new THREE.SphereGeometry(0.175, 20, 16), blk, [0, 0, 0], 0, [1, 1, 1.05], G);
  for (const s of [-1, 1]) {
    add(head, new THREE.SphereGeometry(0.06, 12, 10), yel, [s * 0.145, -0.05, 0.02], 0, [0.45, 1.25, 0.95], G);
    add(head, new THREE.SphereGeometry(0.03, 10, 8), dark, [s * 0.085, 0.04, 0.145], 0, 1, G);
    add(head, new THREE.SphereGeometry(0.011, 6, 6), mat('#ffffff'), [s * 0.09, 0.05, 0.172], 0, 1, G);
  }
  const beakU = new THREE.Group(); beakU.position.set(0, -0.02, 0.15); head.add(beakU);
  add(beakU, new THREE.ConeGeometry(0.04, 0.2, 10), dark, [0, 0, 0.09], [Math.PI / 2, 0, 0], [1, 1, 0.7], G);
  const beakL = new THREE.Group(); beakL.position.set(0, -0.045, 0.14); head.add(beakL);
  add(beakL, new THREE.ConeGeometry(0.028, 0.16, 8), mat('#ef8a4a'), [0, 0, 0.075], [Math.PI / 2, 0, 0], [1, 1, 0.6], G);
  const flips = [];
  for (const s of [-1, 1]) {
    const f = new THREE.Group(); f.position.set(s * 0.31, 0.78, 0); bodyG.add(f);
    add(f, new THREE.SphereGeometry(1, 12, 10), blk, [s * 0.02, -0.26, 0], 0, [0.045, 0.29, 0.11], G);
    flips.push(f);
  }
  const feet = [];
  for (const s of [-1, 1]) { const ft = add(root, new THREE.SphereGeometry(1, 10, 8), feetM, [s * 0.1, 0.03, 0.12], 0, [0.075, 0.035, 0.12], G); feet.push(ft); }
  root.userData = { bodyG, head, beakL, flips, feet };
  return root;
}
// p: { x, y, z, rot, walk, amp, flap, nod, look, beak, slide, pitch, visible }
export function posePenguin(P, p) {
  const u = P.userData, tf = p.tf || 0;
  P.visible = p.visible !== false;
  P.position.set(p.x, p.y || 0, p.z); P.rotation.set(0, p.rot || 0, 0);
  const amp = p.amp || 0, ph = p.walk || 0, sl = p.slide || 0;
  u.bodyG.rotation.z = Math.sin(ph) * 0.16 * amp;
  u.bodyG.rotation.x = sl * Math.PI / 2 * 0.98 + (p.pitch || 0);
  u.bodyG.position.y = sl * 0.3 + Math.abs(Math.sin(ph)) * 0.03 * amp;
  u.bodyG.position.z = -sl * 0.45;
  u.feet.forEach((f, i) => { f.visible = sl < 0.5; f.position.z = 0.12 + Math.sin(ph + i * Math.PI) * 0.08 * amp; f.position.y = 0.03 + Math.max(0, Math.sin(ph + i * Math.PI)) * 0.05 * amp; });
  const fl = p.flap || 0;
  u.flips.forEach((f, i) => { const s = i ? 1 : -1; f.rotation.z = -s * (0.12 + sl * 1.1 + fl * (0.5 + 0.45 * Math.sin(tf * 16 + i))); f.rotation.x = 0; });
  u.head.rotation.x = (p.nod || 0) - sl * 1.2;
  u.head.rotation.y = p.look || 0;
  u.beakL.rotation.x = (p.beak || 0) * (0.35 + 0.15 * Math.sin(tf * 9));
}
// eine Geometrie mit Vertex-Farben (49 Kolonie-Pinguine = 49 Meshes)
function colonyGeometry() {
  const parts = [];
  const push = (geo, col, pos, scl, rot = [0, 0, 0]) => { const g = geo.clone(); g.scale(...scl); g.rotateX(rot[0]); g.rotateZ(rot[2]); g.translate(...pos);
    const c = new THREE.Color(col); const n = g.attributes.position.count, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); parts.push(g.index ? g.toNonIndexed() : g); };
  const S = new THREE.SphereGeometry(1, 16, 12);
  push(S, PB, [0, 0.52, 0], [0.34, 0.5, 0.31]);
  push(S, PWH, [0, 0.49, 0.1], [0.28, 0.44, 0.23]);
  push(S, PB, [0, 0.98, 0.02], [0.175, 0.175, 0.18]);
  for (const s of [-1, 1]) { push(S, PY, [s * 0.145, 0.93, 0.04], [0.027, 0.075, 0.057]); push(S, PB, [s * 0.33, 0.52, 0], [0.045, 0.29, 0.11], [0, 0, s * 0.12]); push(S, '#3a3a42', [s * 0.1, 0.03, 0.12], [0.075, 0.035, 0.12]); }
  push(new THREE.ConeGeometry(0.04, 0.2, 8), '#1f2029', [0, 0.96, 0.26], [1, 1, 0.7], [Math.PI / 2, 0, 0]);
  const g = mergeGeometries(parts.map(p => { for (const k of Object.keys(p.attributes)) if (!['position', 'normal', 'color'].includes(k)) p.deleteAttribute(k); return p; }), false);
  return g;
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
