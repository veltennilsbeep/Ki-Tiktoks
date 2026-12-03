// Welt der Fünf-Sekunden-Folge – alle Orte in EINER Welt:
// Stadtplatz um (0,0,0) (Tag/Nacht/Morgen) · Keller unter der Stadt bei CELLAR (x = 300, weit weg vom Stadtboden)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PAL } from './art.js';
import { M, mesh, rng, boxUV, pbrW } from './assets.js';
import { createAvatar } from './avatar.js';
import { CAST, extraSpec } from './cast.js';
import { buildTown, PLAZA_Y, TURF_Y, GOAL } from './town.js';
export { PLAZA_Y, TURF_Y, GOAL };

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
let MAT;
function mats() {
  if (MAT) return MAT;
  const fac = [['plasterP', 0xfff0dc, 2.6], ['brick', 0xffffff, 1.6], ['stuccoW', 0xf6d2b4, 2.2], ['plasterW', 0xffe6b0, 2.4], ['plasterG', 0xdcebd6, 2.8], ['plasterP', 0xf4c4b4, 2.6], ['brick', 0xe8d8d0, 1.6]];
  MAT = {
    plaster: fac.map(([k, c, sc]) => pbrW(k, sc, { color: c })),
    rathaus: pbrW('stuccoW', 2.4, { color: 0xf2e2c2 }), school: pbrW('brick', 1.6, { color: 0xf0d8c8 }),
    trim: M({ color: 0xf4efe6, roughness: 0.55 }), stone: pbrW('stoneP', 1.6, { color: 0xd8d0c4 }),
    roof: pbrW('roofP', 2.2, { color: 0xffffff }), roof2: pbrW('roofP2', 2.2, { color: 0xffffff }), roof3: pbrW('roofP', 2.2, { color: 0xc8b8b0 }),
    glassLit: M({ color: 0xffe2b0, emissive: 0xffb050, emissiveIntensity: 0.6, roughness: 0.15 }),
    glassDim: new THREE.MeshPhysicalMaterial({ color: 0x5f8fb8, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.6, clearcoat: 1 }),
    door: pbrW('darkWoodP', 1.2, { color: 0xb08060 }), wood: pbrW('planksP', 1.4, { color: 0xe0c0a0 }),
    metal: pbrW('metalP', 1.0, { color: 0x4a4e54, metal: 1, env: 1.0 }), lantern: M({ color: 0xfff0c8, emissive: 0xffc060, emissiveIntensity: 1.1 }),
    cobble: pbrW('pavers', 2.4, { color: 0xe8e0d4 }), plaza: pbrW('herringP', 1.6, { color: 0xfff4e4 }),
    leaves: PAL.leaves.map(c => M({ color: c, flatShading: true, roughness: 0.7 })), bark: M({ color: PAL.bark }),
    floor: pbrW('oakP', 1.6, { color: 0xffffff, env: 0.8 }), wallRoom: pbrW('plasterR', 1.8, { color: 0xb8dcf4 }),
    hallWall: pbrW('plasterR', 2.0, { color: 0xc8d4c0 }), panel: pbrW('darkWoodP', 1.0, { color: 0xa07850 }),
    towerWall: pbrW('stuccoW', 2.4, { color: 0xfff6e8 }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x3f8fb8, roughness: 0.05, metalness: 0, envMapIntensity: 1.4, clearcoat: 1, transparent: true, opacity: 0.88 }),
    white: M({ color: 0xf4f4f4, roughness: 0.6 }), dark: M({ color: 0x2a2a30, roughness: 0.6 }), black: M({ color: 0x101012, roughness: 0.5 }),
    gold: M({ color: 0xc8a050, metalness: 0.85, roughness: 0.3, envMapIntensity: 1.2 }), brass: M({ color: 0xb08a40, metalness: 0.8, roughness: 0.35 }),
    riser: pbrW('oakP', 1.4, { color: 0xd8b890 }), cloth: M({ color: 0x141416, roughness: 0.95 }),
  };
  return MAT;
}

/** Statische Meshes nach Material zusammenfassen (schneller in SwiftShader) */
export function bakeStatic(group) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(); const buckets = new Map(); const remove = [];
  group.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.dynamic) return;
    let p = o.parent, dyn = false; while (p && p !== group) { if (p.userData.dynamic) dyn = true; p = p.parent; } if (dyn) return;
    if (Array.isArray(o.material) || o.material.transparent) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    const key = o.material; if (!buckets.has(key)) buckets.set(key, []); buckets.get(key).push(g); remove.push(o);
  });
  remove.forEach(o => o.parent.remove(o));
  for (const [m, list] of buckets) { const mm = new THREE.Mesh(mergeGeometries(list, false), m); mm.castShadow = mm.receiveShadow = true; group.add(mm); }
  return group;
}

// ---------- Text-/Schild-Texturen ----------
export function textTex(text, { w = 512, h = 128, bg = null, color = '#fff', font = 'bold 84px Poppins, sans-serif', stroke = null, glow = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (glow) { x.shadowColor = glow; x.shadowBlur = 24; }
  if (stroke) { x.lineWidth = 10; x.strokeStyle = stroke; x.strokeText(text, w / 2, h / 2 + 4); }
  x.fillStyle = color; x.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// ---------- Bausteine ----------
function gableRoof(w, d, h, mat, over = 0.4) {
  const s = new THREE.Shape(); s.moveTo(-d / 2 - over, 0); s.lineTo(0, h); s.lineTo(d / 2 + over, 0); s.lineTo(-d / 2 - over, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: w + over * 2, bevelEnabled: false }); g.translate(0, 0, -(w + over * 2) / 2);
  const m = new THREE.Mesh(g, mat); m.rotation.y = Math.PI / 2; m.castShadow = m.receiveShadow = true; return m;
}
function windowAt(g, x, y, z, lit, rotY = 0, w = 1.0, h = 1.3) {
  const M_ = mats(); const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = rotY; g.add(p);
  p.add(mesh(new THREE.BoxGeometry(w + 0.25, h + 0.25, 0.12), M_.trim, 0, 0, 0.02));
  p.add(mesh(new THREE.BoxGeometry(w, h, 0.1), lit ? M_.glassLit : M_.glassDim, 0, 0, 0.06));
  p.add(mesh(new THREE.BoxGeometry(0.07, h, 0.13), M_.trim, 0, 0, 0.08));
  p.add(mesh(new THREE.BoxGeometry(w, 0.07, 0.13), M_.trim, 0, h * 0.1, 0.08));
  p.add(mesh(new THREE.BoxGeometry(w + 0.4, 0.1, 0.3), M_.trim, 0, -h / 2 - 0.12, 0.12));
  return p;
}
/** Haus mit Front nach +z (lokal) */
function house(o) {
  const M_ = mats(); const r = rng(o.seed || 1); const g = new THREE.Group();
  const fh = 3.0, H = o.floors * fh + 0.4, w = o.w, d = o.d;
  const pm = o.mat || M_.plaster[(o.seed * 3) % M_.plaster.length];
  g.add(mesh(boxUV(w, H, d, 3), pm, 0, H / 2, 0));
  g.add(mesh(boxUV(w + 0.12, 0.7, d + 0.12, 2), M_.stone, 0, 0.35, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.25, 0.22, d + 0.25), M_.trim, 0, fh + 0.1, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.3, 0.3, d + 0.3), M_.trim, 0, H, 0));
  const cols = Math.max(1, Math.floor(w / 2.1)); const door = Math.floor(cols / 2);
  for (let f = 0; f < o.floors; f++) for (let c = 0; c < cols; c++) {
    const wx = -w / 2 + (c + 0.5) * w / cols, wy = f * fh + 1.75;
    if (!(f === 0 && c === door)) windowAt(g, wx, wy, d / 2, r() < 0.15);
    if (o.back) windowAt(g, wx, wy, -d / 2, false, Math.PI);
  }
  if (o.sides) { const sc = Math.max(1, Math.floor(d / 2.8)); for (let f = 0; f < o.floors; f++) for (let c = 0; c < sc; c++) { const wz = -d / 2 + (c + 0.5) * d / sc; [-1, 1].forEach(sd => windowAt(g, sd * w / 2, f * fh + 1.75, wz, false, sd * Math.PI / 2, 0.9, 1.2)); } }
  const dx = -w / 2 + (door + 0.5) * w / cols;
  g.add(mesh(new THREE.BoxGeometry(1.3, 2.3, 0.14), M_.trim, dx, 1.15, d / 2 + 0.02));
  g.add(mesh(new THREE.BoxGeometry(1.05, 2.1, 0.14), o.doorMat || M_.door, dx, 1.05, d / 2 + 0.06));
  g.add(mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), M_.metal, dx + 0.35, 1.05, d / 2 + 0.16));
  const rh = 2.0 + r() * 1.0; const roof = gableRoof(w, d, rh, [M_.roof, M_.roof2, M_.roof3][(o.seed || 0) % 3]); roof.position.y = H + 0.12; g.add(roof);
  g.add(mesh(new THREE.BoxGeometry(0.6, 1.6, 0.6), M_.stone, w * 0.28, H + rh * 0.7, -d * 0.18));
  g.userData = { H, w, d, door: V(dx, 0, d / 2 + 0.3) };
  return g;
}
function lamp(g, x, z) {
  const M_ = mats(); const p = new THREE.Group(); p.position.set(x, 0, z); g.add(p);
  p.add(mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.6, 6), M_.metal, 0, 1.8, 0));
  p.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.5, 6), M_.lantern, 0, 3.85, 0));
  p.add(mesh(new THREE.ConeGeometry(0.34, 0.26, 6), M_.metal, 0, 4.2, 0));
}
/** Herbstbaum: Stamm + Laubkugeln in Orange/Rot/Gelb */
function tree(g, x, z, s = 1, seed = 3) {
  const M_ = mats(); const r = rng(seed);
  g.add(mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 2.4 * s, 6), M_.bark, x, 1.2 * s, z));
  for (let k = 0; k < 5; k++) g.add(mesh(new THREE.IcosahedronGeometry((0.85 + r() * 0.45) * s, 0), M_.leaves[(k + seed) % M_.leaves.length], x + (r() - 0.5) * 1.4 * s, (2.8 + r() * 1.0) * s, z + (r() - 0.5) * 1.4 * s));
}
function bench(g, x, z, ry) {
  const M_ = mats(); const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
  for (let k = 0; k < 3; k++) b.add(mesh(new THREE.BoxGeometry(1.8, 0.06, 0.14), M_.wood, 0, 0.46, -0.18 + k * 0.17));
  b.add(mesh(new THREE.BoxGeometry(1.8, 0.3, 0.05), M_.wood, 0, 0.75, -0.28));
  [-0.75, 0.75].forEach(lx => b.add(mesh(new THREE.BoxGeometry(0.07, 0.9, 0.55), M_.metal, lx, 0.44, -0.05)));
}
/** Podest mit 3 Stufen (Front nach +z), Breite w; Stufen-Oberkanten 0.35/0.7/1.05 */

export const TOWER = V(6, 0, -36);
export const CELLAR = V(300, 0, 0);
// Gullydeckel (Weltposition, y = Oberkante Boden darunter)
export const HOLES = { plaza: V(5.2, PLAZA_Y, 5.6), a: V(-6.2, PLAZA_Y, 2.6), b: V(3.2, PLAZA_Y, -6.4), c: V(8.6, PLAZA_Y, 0.6), school: V(15.0, PLAZA_Y, 3.6), home: V(-15.2, PLAZA_Y, 4.6) };
export const SCHOOL_DOOR = V(16.9, 0, 3.6);
export const HOME_DOOR = V(-16.9, 0, 3.6);
export const BAKERY_DOOR = V(-1.2, 0, -17.6);

/** Sprite-Zahl 0–5 (Poppins Bold, weiß mit schwarzer Kontur) */
const numTex = {};
export function countTex(n) {
  if (numTex[n]) return numTex[n];
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.font = 'bold 200px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineJoin = 'round'; x.lineWidth = 26; x.strokeStyle = '#141414'; x.strokeText(String(n), 128, 140);
  x.fillStyle = n <= 1 ? '#ff4a3a' : n <= 2 ? '#ffd23a' : '#ffffff'; x.fillText(String(n), 128, 140);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; numTex[n] = t; return t;
}
function beanie(color) {
  const g = new THREE.Group(); const m = M({ color, roughness: 0.9 });
  const S = 0.36;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.79 * S, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.scale.set(1, 0.8, 1); dome.position.y = 0.98 * S; dome.castShadow = true; g.add(dome);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.8 * S, 0.8 * S, 0.26 * S, 28), m); cuff.position.y = 1.0 * S; cuff.castShadow = true; g.add(cuff);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; const rb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24 * S + 0.012, 0.02), M({ color: new THREE.Color(color).multiplyScalar(0.75), roughness: 0.9 })); rb.position.set(Math.sin(a) * 0.805 * S, 1.0 * S, Math.cos(a) * 0.805 * S); rb.rotation.y = a; g.add(rb); }
  const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 * S, 1), M({ color: 0xf2f2f2, roughness: 1 })); pom.position.y = 1.64 * S; g.add(pom);
  return g;
}
function chefHat() {
  const g = new THREE.Group(); const m = M({ color: 0xffffff, roughness: 0.8 }); const S = 0.36;
  g.add(mesh(new THREE.CylinderGeometry(0.66 * S, 0.64 * S, 0.5 * S, 20), m, 0, 1.18 * S, 0));
  [[0, 0], [0.3, 0.2], [-0.3, 0.2], [0, -0.3], [0.25, -0.2], [-0.25, -0.2]].forEach(([x, z]) => g.add(mesh(new THREE.SphereGeometry(0.36 * S, 14, 10), m, x * S, 1.62 * S, z * S)));
  return g;
}

// ---------- Welt bauen ----------
export function buildWorld(scene) {
  const M_ = mats(); const W = { houses: [] }; const r = rng(77);
  const town = buildTown(scene, W); const M_t = W.townMats;
  // Gullydeckel (rund, Gusseisen, 2 cm über dem Boden; Deckel beweglich)
  const holeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#3a3c40'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#2a2c30'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke(); for (let i = -4; i <= 4; i++) { x.fillStyle = '#4a4c52'; x.fillRect(30, 128 + i * 22 - 5, 196, 10); }
    for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},0.06)`; x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const lidM = M({ map: holeTex, roughness: 0.5, metalness: 0.6, envMapIntensity: 0.8 });
  W.lids = {}; W.holeGlow = {};
  for (const [k, p] of Object.entries(HOLES)) {
    const ring = mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.03, 32), M({ color: 0x2a2c30, roughness: 0.6, metalness: 0.4 }), p.x, p.y + 0.015, p.z); ring.castShadow = false; town.add(ring);
    const lid = new THREE.Group(); lid.position.set(p.x, p.y + 0.03, p.z); lid.userData.dynamic = true; town.add(lid);
    const lm = mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.04, 32), [M({ color: 0x3a3c40, metalness: 0.6, roughness: 0.5 }), lidM, M({ color: 0x3a3c40 })], 0, 0.02, 0); lid.add(lm);
    W.lids[k] = lid;
    // Lichtschein aus den Schlitzen (nachts)
    const gl = new THREE.Mesh(new THREE.RingGeometry(0.47, 0.58, 32), new THREE.MeshBasicMaterial({ color: 0xffd890, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    gl.rotation.x = -Math.PI / 2; gl.position.set(p.x, p.y + 0.075, p.z); town.add(gl); W.holeGlow[k] = gl;
  }
  // ---------- Keller unter der Stadt (bei CELLAR, weit weg vom Stadtboden) ----------
  const cel = new THREE.Group(); cel.position.copy(CELLAR); scene.add(cel);
  const brick = pbrW('brick', 1.4, { color: 0xb89a88 }), floorM = pbrW('pavers', 2.0, { color: 0x9a948c }), shelfM = pbrW('metalP', 1.0, { color: 0x6a6e74, metal: 1, env: 0.7 });
  const L = 46, Wd = 14, Hw = 4.2;
  cel.add(mesh(new THREE.BoxGeometry(Wd + 1, 0.3, L + 1), floorM, 0, -0.15, 0));
  [-1, 1].forEach(sd => cel.add(mesh(boxUV(0.6, Hw, L, 2), brick, sd * (Wd / 2 + 0.3), Hw / 2, 0)));
  [-1, 1].forEach(sd => cel.add(mesh(boxUV(Wd + 1.2, 12, 0.6, 2), brick, 0, 6, sd * (L / 2 + 0.3))));
  { const vg = new THREE.CylinderGeometry(Wd / 2 + 0.05, Wd / 2 + 0.05, L, 48, 1, true, Math.PI / 2, Math.PI); vg.rotateX(Math.PI / 2);   // obere Halbschale (Gewölbe)
    const vm = pbrW('brick', 1.4, { color: 0xa88a78, extra: { side: THREE.BackSide } }); const v = mesh(vg, vm, 0, Hw, 0); v.rotation.z = 0; cel.add(v);
    // Gurtbögen
    for (let z = -L / 2 + 4; z < L / 2; z += 7.5) { const ag = new THREE.TorusGeometry(Wd / 2 - 0.15, 0.22, 8, 32, Math.PI); const a = mesh(ag, M({ color: 0x8a6a58, roughness: 0.9 }), 0, Hw, z); cel.add(a);
      [-1, 1].forEach(sd => cel.add(mesh(new THREE.BoxGeometry(0.5, Hw, 0.5), M({ color: 0x8a6a58, roughness: 0.9 }), sd * (Wd / 2 - 0.15), Hw / 2, z))); } }
  // Pfützen (2 cm über dem Boden)
  [[-2, 3, 1.4], [3, -6, 1.0], [1, 12, 1.6]].forEach(([x, z, s]) => { const p = mesh(new THREE.CircleGeometry(s, 24), new THREE.MeshPhysicalMaterial({ color: 0x3a3e44, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.5 }), x, 0.02, z); p.rotation.x = -Math.PI / 2; p.scale.y = 0.6; p.castShadow = false; cel.add(p); });
  // Regale mit Gittertüren entlang beider Wände (Fächer 2,2 m breit, 2 Ebenen)
  W.cages = []; const bayW = 2.2, bayD = 1.1, lv = [0.3, 2.45], lvH = 2.0;
  const barM = M({ color: 0x4a4e54, metalness: 0.8, roughness: 0.35, envMapIntensity: 0.9 }), lockM = M({ color: 0xc8a040, metalness: 0.85, roughness: 0.3 });
  const labelTex = (s) => textTex(s, { w: 256, h: 96, bg: '#f4ecd8', color: '#2a2a2a', font: 'bold 50px Poppins, sans-serif' });
  for (const sd of [-1, 1]) for (let i = 0; i < 14; i++) {
    const z = -L / 2 + 3 + i * (bayW + 0.12) + bayW / 2; if (z > L / 2 - 3) break;
    const x = sd * (Wd / 2 - bayD / 2 - 0.05);
    const bay = new THREE.Group(); bay.position.set(x, 0, z); bay.rotation.y = -sd * Math.PI / 2; cel.add(bay);   // Front lokal +z zeigt zur Hallenmitte
    [-1, 1].forEach(px => [-1, 1].forEach(pz => bay.add(mesh(new THREE.BoxGeometry(0.08, 4.6, 0.08), shelfM, px * (bayW / 2 - 0.04), 2.3, pz * (bayD / 2 - 0.04)))));
    lv.forEach(y => bay.add(mesh(new THREE.BoxGeometry(bayW - 0.02, 0.06, bayD - 0.02), shelfM, 0, y, 0)));
    bay.add(mesh(new THREE.BoxGeometry(bayW - 0.02, 0.06, bayD - 0.02), shelfM, 0, 4.55, 0));
    bay.add(mesh(boxUV(bayW, 4.6, 0.04, 2), brick, 0, 2.3, -bayD / 2 - 0.02));   // Rückwand der Zelle: dieselbe Ziegeltextur wie die Kellerwand
    lv.forEach((y, li) => {
      const door = new THREE.Group(); door.position.set(-bayW / 2 + 0.04, y + 0.03, bayD / 2 + 0.05); door.userData.dynamic = true; bay.add(door);   // Scharnier links
      const dw = bayW - 0.1;
      [0.04, lvH - 0.1].forEach(yy => door.add(mesh(new THREE.BoxGeometry(dw, 0.06, 0.05), barM, dw / 2, yy, 0)));
      for (let k = 0; k <= 9; k++) door.add(mesh(new THREE.BoxGeometry(0.03, lvH - 0.1, 0.03), barM, 0.03 + k * (dw - 0.06) / 9, (lvH - 0.06) / 2, 0));
      door.add(mesh(new THREE.BoxGeometry(0.16, 0.2, 0.08), lockM, dw - 0.12, lvH / 2, 0.05));
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.16), new THREE.MeshStandardMaterial({ map: labelTex(['12.03.', '04.07.', '19.11.', '02.02.', '28.08.', '15.05.'][(i + li * 3) % 6]), roughness: 0.8 })); lab.position.set(dw / 2, 0.22, 0.04); door.add(lab);
      W.cages.push({ door, bay, level: li, side: sd, idx: i, center: () => { bay.updateMatrixWorld(true); return bay.localToWorld(V(0, y + 0.06, 0)); }, front: () => { bay.updateMatrixWorld(true); return bay.localToWorld(V(0, y + 0.06, bayD / 2 + 0.9)); }, ry: -sd * Math.PI / 2 });
    });
  }
  // Inhalte der Fächer (Fundbüro): Brötchen-Haufen, Bälle, Schirme, Taschen, Fahrrad
  const fill = (cg, kind) => { const b = cg.bay; const y = lv[cg.level] + 0.06;
    if (kind === 'bread') { const bm = M({ color: 0xd89a4a, roughness: 0.7 }); for (let q = 0; q < 26; q++) { const m = mesh(new THREE.SphereGeometry(0.11, 10, 8), bm, (r() - 0.5) * 1.8, y + 0.06 + r() * 0.3 * (1 - Math.abs((q % 9) - 4) / 5), (r() - 0.5) * 0.8); m.scale.set(1.3, 0.75, 0.9); m.rotation.y = r() * 6; b.add(m); } }
    if (kind === 'balls') for (let q = 0; q < 7; q++) b.add(mesh(new THREE.SphereGeometry(0.17, 14, 10), M({ color: [0xe04a3a, 0x3a7ae0, 0xf2f2f2, 0xf2c43a][q % 4], roughness: 0.5 }), -0.8 + q * 0.27, y + 0.17, (r() - 0.5) * 0.5));
    if (kind === 'umbrella') for (let q = 0; q < 4; q++) { const u = mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.2, 8), M({ color: [0x2a4a8a, 0xc0302a, 0x2a2a2a, 0x3a8a4a][q], roughness: 0.6 }), -0.7 + q * 0.45, y + 0.6, 0); u.rotation.z = 0.25; b.add(u); }
    if (kind === 'bags') for (let q = 0; q < 3; q++) b.add(mesh(new THREE.BoxGeometry(0.5, 0.36, 0.22), M({ color: [0x8a4a2a, 0x2a2a2a, 0xc87aa0][q], roughness: 0.6 }), -0.6 + q * 0.6, y + 0.18, 0));
    if (kind === 'bike') { const wm = M({ color: 0x1a1a1a, roughness: 0.6 }); [-0.5, 0.5].forEach(x => { const t = mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 20), wm, x, y + 0.32, 0); b.add(t); }); const fr = mesh(new THREE.BoxGeometry(1.0, 0.05, 0.05), M({ color: 0x2a8ad0 }), 0, y + 0.55, 0); fr.rotation.z = 0.15; b.add(fr); }
    if (kind === 'apples') for (let q = 0; q < 14; q++) b.add(mesh(new THREE.SphereGeometry(0.08, 10, 8), M({ color: 0xc8242a, roughness: 0.4 }), (r() - 0.5) * 1.6, y + 0.08, (r() - 0.5) * 0.7));
  };
  // Fach-Belegung (Indizes in W.cages): Brötchen 2, Torwart 5, Mats 9; Rest gemischt
  W.CAGE = { bread: 2, torwart: 4, p1: 6, mats: 8, p2: 12, p3: 30 };
  const kinds = ['balls', 'umbrella', 'bags', 'bike', 'apples', 'bread'];
  W.cages.forEach((cg, i) => { if (i === W.CAGE.bread) fill(cg, 'bread'); else if (![W.CAGE.torwart, W.CAGE.mats, W.CAGE.p1, W.CAGE.p2, W.CAGE.p3].includes(i)) fill(cg, kinds[(i * 5 + 1) % kinds.length]); });
  // Röhre/Rutsche von der Decke + Bällehaufen
  W.chute = V(CELLAR.x + 1.5, 0, CELLAR.z - 14);
  { const tm = M({ color: 0x6a6e74, metalness: 0.7, roughness: 0.4 }); const pts = [V(0, 11, 0), V(0, 7, 0.4), V(0, 3.4, 1.4), V(0, 2.2, 2.6)];
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.55, 16, false), M({ color: 0x6a6e74, metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide })); tube.position.set(W.chute.x - CELLAR.x, 0, W.chute.z - CELLAR.z); tube.castShadow = true; cel.add(tube);
    for (let q = 0; q < 40; q++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 1.5; cel.add(mesh(new THREE.SphereGeometry(0.17, 12, 8), M({ color: [0xe04a3a, 0x3a7ae0, 0xf2f2f2, 0xf2c43a, 0x3ac06a][q % 5], roughness: 0.5 }), W.chute.x - CELLAR.x + Math.cos(a) * rr, 0.17 + (1.5 - rr) * 0.22 * r(), W.chute.z - CELLAR.z + 3.4 + Math.sin(a) * rr)); } }
  // Eisenleitern hoch zu den Gullys (Lichtsäulen von oben) – Ausgang
  W.ladders = [];
  [[-Wd / 2 + 0.25, 15], [Wd / 2 - 0.25, 15.5], [-Wd / 2 + 0.25, -6]].forEach(([x, z], i) => {
    const lg = new THREE.Group(); lg.position.set(x, 0, z); cel.add(lg); const lm = M({ color: 0x5a5e64, metalness: 0.8, roughness: 0.4 });
    [-0.3, 0.3].forEach(dz => lg.add(mesh(new THREE.BoxGeometry(0.06, 9, 0.06), lm, Math.sign(-x) * 0.12, 4.5, dz)));
    for (let k = 0; k < 26; k++) lg.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.6), lm, Math.sign(-x) * 0.12, 0.35 + k * 0.33, 0));
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2d0, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    beam.position.set(Math.sign(-x) * 0.8, 4.5, 0); lg.add(beam); W.ladders.push({ g: lg, beam, base: () => lg.localToWorld(V(Math.sign(-x) * 0.7, 0, 0)) });
  });
  // Eimer + Riesen-Mopp in der Ecke (beim Hausmeister)
  W.bucket = new THREE.Group(); { const bm = M({ color: 0x8a9098, metalness: 0.8, roughness: 0.35 }); W.bucket.add(mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.9, 20, 1, true), M({ color: 0x8a9098, metalness: 0.8, roughness: 0.35, side: THREE.DoubleSide }), 0, 0.45, 0)); W.bucket.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), bm, 0, 0.03, 0));
    const water = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.02, 20), M({ color: 0x5a6a5a, roughness: 0.1 }), 0, 0.7, 0); W.bucket.add(water);
    const h = mesh(new THREE.TorusGeometry(0.52, 0.025, 6, 20, Math.PI), bm, 0, 0.9, 0); W.bucket.add(h); }
  W.bucket.position.set(CELLAR.x + 4.6, 0, CELLAR.z + 8); scene.add(W.bucket);
  W.mop = new THREE.Group(); { W.mop.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.6, 8), M_.wood, 0, 2.5, 0)); for (let q = 0; q < 16; q++) { const s = mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.8, 5), M({ color: 0xd8d0c0, roughness: 1 }), Math.cos(q) * 0.22, 0.4, Math.sin(q) * 0.22); s.rotation.z = Math.cos(q * 2.3) * 0.3; W.mop.add(s); } }
  W.mop.userData.dynamic = true; scene.add(W.mop);
  // Glühbirnen an Kabeln + Punktlichter
  W.bulbs = []; W.cellarLights = [];
  for (let z = -L / 2 + 6; z < L / 2 - 2; z += 7.5) { cel.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 3.0, 4), M_.black, 0, 9.3, z)); const b = mesh(new THREE.SphereGeometry(0.18, 12, 8), M({ color: 0xfff0c8, emissive: 0xffc870, emissiveIntensity: 2.2 }), 0, 7.7, z); cel.add(b); W.bulbs.push(b);
    const l = new THREE.PointLight(0xffd8a0, 0, 22, 1.1); l.position.set(CELLAR.x, 7.4, CELLAR.z + z); scene.add(l); W.cellarLights.push(l); }

  bakeStatic(town); bakeStatic(cel); W.nightMats = M_t.nightMats;

  // ---------- Dynamische Requisiten ----------
  const dyn = (o) => { o.userData.dynamic = true; scene.add(o); o.visible = false; return o; };
  W.apple = dyn(new THREE.Group()); W.apple.add(mesh(new THREE.SphereGeometry(0.11, 18, 14), M({ color: 0xd82a2a, roughness: 0.35 }), 0, 0, 0)); W.apple.add(mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.06, 5), M({ color: 0x5a3a1a }), 0, 0.125, 0)); { const lf = mesh(new THREE.SphereGeometry(0.035, 8, 6), M({ color: 0x4c9a34 }), 0.03, 0.135, 0); lf.scale.set(1.4, 0.3, 0.8); W.apple.add(lf); }
  W.bread = dyn(new THREE.Group()); { const b = mesh(new THREE.SphereGeometry(0.1, 16, 12), M({ color: 0xd89a4a, roughness: 0.65 }), 0, 0.06, 0); b.scale.set(1.35, 0.72, 0.95); W.bread.add(b); const cut = mesh(new THREE.BoxGeometry(0.16, 0.012, 0.025), M({ color: 0xf2dca8 }), 0, 0.128, 0); W.bread.add(cut); }
  const ballTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f6f6f6'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#1a1a1a'; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const cx = i * 44 + (j % 2) * 22, cy = 22 + j * 42; x.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; x.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); } x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  W.ball = dyn(mesh(new THREE.SphereGeometry(0.11, 20, 14), M({ map: ballTex, roughness: 0.45 })));
  W.cap = dyn(beanie(CAST.mats.beanie));
  W.keys = dyn(new THREE.Group()); { const km = M({ color: 0xc8a040, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.2 }); const ring = mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), km, 0, 0.012, 0); ring.rotation.x = Math.PI / 2; W.keys.add(ring);
    for (let q = 0; q < 4; q++) { const k = new THREE.Group(); k.rotation.y = q * 0.7 - 1; k.add(mesh(new THREE.BoxGeometry(0.03, 0.01, 0.2), km, 0, 0.012, 0.18)); k.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 10), km, 0, 0.012, 0.08)); [0.22, 0.26].forEach(z => k.add(mesh(new THREE.BoxGeometry(0.03, 0.01, 0.02), km, 0.02, 0.012, z))); W.keys.add(k); } W.keys.scale.setScalar(1.6); }
  W.bag = dyn(mesh(new THREE.BoxGeometry(0.62, 0.7, 0.3), M({ color: 0x2a6ad0, roughness: 0.6 })));
  // Versink-Effekt: Ringe + dunkle Mulde + Zahl (Pool)
  W.sinkFx = [...Array(4)].map(() => {
    const g = new THREE.Group(); g.userData.dynamic = true; scene.add(g); g.visible = false;
    const dip = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: 0x1a1612, transparent: true, opacity: 0.45, depthWrite: false })); dip.rotation.x = -Math.PI / 2; dip.position.y = 0.022; g.add(dip);
    const rings = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.0, 48), new THREE.MeshStandardMaterial({ color: 0x5a5048, transparent: true, opacity: 0.8, roughness: 0.4, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03 + i * 0.004; g.add(m); return m; });
    const hi = [0, 1].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 0.97, 48), new THREE.MeshBasicMaterial({ color: 0xfff4e0, transparent: true, opacity: 0.5, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.035 + i * 0.004; g.add(m); return m; });
    const num = new THREE.Sprite(new THREE.SpriteMaterial({ map: countTex(5), depthTest: false, transparent: true })); num.renderOrder = 20; num.scale.setScalar(0.5); scene.add(num); num.visible = false;
    return { g, dip, rings, hi, num };
  });
  // Figuren
  const make = (spec, s = 1) => { const a = createAvatar(spec); a.rotation.order = 'YXZ'; a.scale.setScalar(s); scene.add(a);
    // Haare unter Mütze: Frisur um die Kopfmitte gestaucht, damit nichts durch die Mütze sticht (nur unter dem Bündchen sichtbar)
    const hairG = a.userData.head.children.find(c => c.isGroup); a.userData.hairG = hairG;
    const frontBits = hairG ? hairG.children.filter(ch => { const g = ch.geometry; if (!g) return false; g.computeBoundingSphere(); const z = ch.position.z + g.boundingSphere.center.z * ch.scale.z; return g.type === 'IcosahedronGeometry'; }) : [];
    a.userData.setHat = (on) => { if (!hairG) return; const c = 0.62 * 0.36; if (on) { hairG.scale.set(0.84, 0.6, 0.84); hairG.position.set(0, c * 0.4, 0.0); } else { hairG.scale.set(1, 1, 1); hairG.position.set(0, 0, 0); } frontBits.forEach(b => b.visible = !on); };
    if (spec.beanie) { const b = beanie(spec.beanie); a.userData.head.add(b); a.userData.beanie = b; a.userData.setHat(true); }
    if (spec.chef) a.userData.head.add(chefHat());
    a.userData.face.material.emissive = new THREE.Color(0x000000); a.userData.face.material.emissiveMap = null;
    return a; };
  W.tim = make(CAST.tim, 0.92); W.mats = make(CAST.mats, 0.92); W.hm = make(CAST.hm, 2.5);
  W.baecker = make(CAST.baecker); W.kunde = make(CAST.kunde); W.torwart = make(CAST.torwart); W.schuetze = make(CAST.schuetze, 0.92);
  W.adults = [...Array(14)].map((_, i) => make(extraSpec(i + 1)));
  W.prisoners = [0, 1, 2].map(i => make(extraSpec(i + 40)));
  W.M = { ...M_, glassLit: M_t.glassLit, lantern: M_t.lamp };
  W.nightLights = [[-7.5, 2.5], [7.5, 1.5], [-12, 11], [12.5, 12], [10.5, -4.5], [-14, -3]].map(([x, z]) => { const l = new THREE.PointLight(0xffc880, 0, 14, 1.3); l.position.set(x, 3.6, z); scene.add(l); return l; });
  return W;
}
