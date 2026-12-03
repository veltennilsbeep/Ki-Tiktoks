// Welt der Fototag-Folge – alle Orte in EINER Welt:
// Stadt (Herbst) um (0,0,0) · Schulhof bei SCHOOL · Rathausflur bei HALL · Bens Zimmer bei HOME · Omas Wohnzimmer bei OMA
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { PAL } from './art.js';
import { M, mesh, rng, boxUV, pbrW } from './assets.js';
import { createAvatar } from './avatar.js';
import { CAST, extraSpec } from './cast.js';
import { faceTex } from './faces.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SCHOOL = V(200, 0, 0);
export const HALL = V(300, 0, 0);
export const HOME = V(300, 0, 40);
export const OMA = V(340, 0, 40);
export const TOWER = V(6, 0, -36);
// Stadtfoto-Aufstellung auf dem Platz (Blick nach +z), Kamera von Herrn Klick
export const RISER = V(0, 0, 5.2);
export const TOWNCAM = V(0, 0, 13.2);
export const SCHOOLCAM = SCHOOL.clone().add(V(0, 0, 4.2));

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
const hex = c => '#' + new THREE.Color(c).getHexString();

/** Foto-Porträt einer Figur (Canvas): Hintergrund, Oberkörper, Kopf mit Gesicht, Haare. o.sepia, o.knock (0/1/2 = Hand) */
const ptCache = new Map();
export function portraitTex(spec, face, o = {}) {
  const key = JSON.stringify([spec.top.color, spec.skin, spec.hair?.color, face, o.sepia, o.knock, o.bg]); if (ptCache.has(key)) return ptCache.get(key);
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, o.bg || '#8fb4d8'); g.addColorStop(1, '#5a7898'); x.fillStyle = g; x.fillRect(0, 0, 256, 320);
  x.fillStyle = hex(spec.top.color); x.beginPath(); x.roundRect(38, 210, 180, 140, 18); x.fill();                 // Rumpf
  x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(38, 210, 12, 140);
  x.fillStyle = hex(spec.skin); x.beginPath(); x.roundRect(64, 70, 128, 128, 30); x.fill();                        // Kopf
  x.fillRect(108, 190, 40, 24);
  const fimg = faceTex(face).image; x.drawImage(fimg, 50, 56, 156, 156);
  if (spec.hair) { x.fillStyle = hex(spec.hair.color); x.beginPath(); x.roundRect(58, 52, 140, 44, [30, 30, 8, 8]); x.fill();
    if (spec.hair.style === 'long' || spec.hair.style === 'ponytail') { x.fillRect(58, 80, 18, 70); x.fillRect(180, 80, 18, 70); } }
  if (o.knock) { const hx = o.knock === 1 ? 26 : 188; x.fillStyle = hex(spec.top.color); x.fillRect(hx, 150, 42, 70); x.fillStyle = hex(spec.skin); x.beginPath(); x.roundRect(hx - 2, 118, 46, 40, 10); x.fill(); }
  if (o.sepia) { const d = x.getImageData(0, 0, 256, 320), p = d.data; for (let i = 0; i < p.length; i += 4) { const l = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]; p[i] = Math.min(255, l * 1.07 + 28); p[i + 1] = Math.min(255, l * 0.92 + 18); p[i + 2] = Math.min(255, l * 0.72 + 6); } x.putImageData(d, 0, 0); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ptCache.set(key, t); return t;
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
function risers(g, w) {
  const M_ = mats();
  [[0.35, 0.0], [0.7, -0.8], [1.05, -1.6]].forEach(([h, z]) => { g.add(mesh(boxUV(w, h, 0.8, 2), M_.riser, 0, h / 2, z)); g.add(mesh(new THREE.BoxGeometry(w + 0.04, 0.05, 0.84), M_.trim, 0, h + 0.005, z)); });
}
export const RISER_SLOTS = (n, row, w) => [...Array(n)].map((_, i) => V((i - (n - 1) / 2) * w, [0.35, 0.7, 1.05][row], [0.0, -0.8, -1.6][row]));
/** Laubhaufen auf dem Boden (InstancedMesh) */
function leafCarpet(parent, cx, cz, R, n, seed, avoid = []) {
  const r = rng(seed); const geo = new THREE.PlaneGeometry(0.16, 0.12); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: false, roughness: 0.8, side: THREE.DoubleSide });
  const im = new THREE.InstancedMesh(geo, mat, n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * R; const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
    if (avoid.some(([ax, az, ar]) => (x - ax) ** 2 + (z - az) ** 2 < ar * ar)) continue;
    e.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3); q.setFromEuler(e); const s = 0.7 + r() * 0.8;
    m4.compose(V(x, 0.085 + r() * 0.02, z), q, V(s, 1, s)); im.setMatrixAt(k, m4); im.setColorAt(k, new THREE.Color(PAL.leaves[Math.floor(r() * PAL.leaves.length)])); k++; }
  im.count = k; im.receiveShadow = true; parent.add(im); return im;
}

/** Herr Klicks Balgenkamera auf Stativ (Front = +z lokal), mit Blitzschirm. Gruppe "tip" kippt beim Umfallen. */
function makeCamera(scene) {
  const M_ = mats(); const root = new THREE.Group(); root.userData.dynamic = true; scene.add(root);
  const tip = new THREE.Group(); root.add(tip);
  [0, 1, 2].forEach(i => { const a = i / 3 * Math.PI * 2 + 0.5; const leg = mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.55, 6), M_.wood, Math.sin(a) * 0.3, 0.72, Math.cos(a) * 0.3); leg.rotation.set(Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22); tip.add(leg); });
  tip.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.08, 10), M_.brass, 0, 1.45, 0));
  const body = new THREE.Group(); body.position.y = 1.62; tip.add(body);
  body.add(mesh(new THREE.BoxGeometry(0.42, 0.42, 0.22), pbrW('darkWoodP', 0.6, { color: 0xc89060 }), 0, 0, -0.18));                    // Rückteil
  const bel = new THREE.CylinderGeometry(0.15, 0.2, 0.3, 4, 1); bel.rotateX(Math.PI / 2); bel.rotateZ(Math.PI / 4);
  body.add(mesh(bel, M_.black, 0, 0, 0.08));                                                                                            // Balg
  body.add(mesh(new THREE.BoxGeometry(0.3, 0.3, 0.06), pbrW('darkWoodP', 0.6, { color: 0xc89060 }), 0, 0, 0.25));                       // Objektivbrett
  const lens = mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.12, 20), M_.brass, 0, 0, 0.33); lens.rotation.x = Math.PI / 2; body.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.058, 20), new THREE.MeshPhysicalMaterial({ color: 0x101830, roughness: 0.02, metalness: 0.2, clearcoat: 1, envMapIntensity: 2 })); glass.position.z = 0.392; body.add(glass);
  // schwarzes Tuch hinten
  const cl = mesh(new THREE.BoxGeometry(0.5, 0.55, 0.4), M_.cloth, 0, -0.04, -0.42); cl.geometry.translate(0, -0.05, 0); body.add(cl);
  // Blitz: Stange + Schirm + Birne
  const fl = new THREE.Group(); fl.position.set(0.32, 0.25, 0.05); body.add(fl);
  fl.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 6), M_.metal, 0, 0.2, 0));
  const dish = mesh(new THREE.CylinderGeometry(0.2, 0.05, 0.12, 20, 1, true), M({ color: 0xe8e8ec, metalness: 0.9, roughness: 0.15, side: THREE.DoubleSide, envMapIntensity: 1.5 }), 0, 0.5, 0.05); dish.rotation.x = Math.PI / 2; fl.add(dish);
  const bulbM = M({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.1 }); fl.add(mesh(new THREE.SphereGeometry(0.045, 12, 8), bulbM, 0, 0.5, 0.06));
  const light = new THREE.PointLight(0xf4f8ff, 0, 30, 1.2); light.position.set(0, 0.5, 0.2); fl.add(light);
  root.userData = { tip, body, bulbM, light, flashPos: () => { const v = new THREE.Vector3(); fl.updateMatrixWorld(true); return v.setFromMatrixPosition(fl.matrixWorld).add(V(0, 0.5, 0)); } };
  return root;
}
/** Bilderrahmen-Kasten (Front +z lokal): Rahmen, Rückwand mit Porträt, Glas; optional 3D-Figur innen */
function makeFrame(parent, { sepia = false, plate = '' } = {}) {
  const M_ = mats(); const g = new THREE.Group(); parent.add(g);
  const W = 0.95, H = 1.2, D = 0.45;
  const fm = M_.gold;
  g.add(mesh(new THREE.BoxGeometry(W + 0.16, 0.1, D), fm, 0, H / 2 + 0.05, D / 2)); g.add(mesh(new THREE.BoxGeometry(W + 0.16, 0.1, D), fm, 0, -H / 2 - 0.05, D / 2));
  g.add(mesh(new THREE.BoxGeometry(0.1, H, D), fm, -W / 2 - 0.05, 0, D / 2)); g.add(mesh(new THREE.BoxGeometry(0.1, H, D), fm, W / 2 + 0.05, 0, D / 2));
  g.add(mesh(new THREE.BoxGeometry(W + 0.3, 0.04, 0.05), fm, 0, H / 2 + 0.12, D + 0.01)); g.add(mesh(new THREE.BoxGeometry(W + 0.3, 0.04, 0.05), fm, 0, -H / 2 - 0.12, D + 0.01));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 })); back.position.z = 0.02; back.receiveShadow = true; g.add(back);
  // Glas: leichter Glanz, alte Bilder vergilbt (Multiply-Tönung)
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.04, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false })); gl.position.z = D - 0.01; g.add(gl);
  let tint = null;
  if (sepia) { tint = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: 0xd8b07a, blending: THREE.MultiplyBlending, transparent: true, premultipliedAlpha: true, depthWrite: false })); tint.position.z = D - 0.02; tint.renderOrder = 5; g.add(tint);
    const haze = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0.16, depthWrite: false })); haze.position.z = D - 0.015; haze.renderOrder = 6; g.add(haze); }
  // Messingschild
  if (plate) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.12), (() => { const tx = textTex(plate, { w: 512, h: 128, bg: '#b8933f', color: '#2a1e0a', font: 'bold 70px Poppins, sans-serif' }); return new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.35 }); })()); pl.position.set(0, -H / 2 - 0.21, 0.14); pl.userData.dynamic = true; g.add(pl); g.userData.plateM = pl.material; }
  // Innenwände (dunkel)
  const inner = M({ color: 0x3a3028, roughness: 0.9 });
  g.add(mesh(new THREE.BoxGeometry(W, 0.02, D), inner, 0, -H / 2 + 0.01, D / 2)); g.add(mesh(new THREE.BoxGeometry(W, 0.02, D), inner, 0, H / 2 - 0.01, D / 2));
  g.add(mesh(new THREE.BoxGeometry(0.02, H, D), inner, -W / 2 + 0.01, 0, D / 2)); g.add(mesh(new THREE.BoxGeometry(0.02, H, D), inner, W / 2 - 0.01, 0, D / 2));
  g.userData = { ...g.userData, back, D, H, W, sepia };
  return g;
}
/** Foto-Karte (weißer Rand + Porträt), dynamisch */
function makePhotoCard(scene) {
  const g = new THREE.Group(); g.userData.dynamic = true; scene.add(g);
  const card = mesh(new THREE.BoxGeometry(0.36, 0.006, 0.44), M({ color: 0xf6f4ee, roughness: 0.7 })); g.add(card);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.34), new THREE.MeshStandardMaterial({ roughness: 0.4, envMapIntensity: 0.6 })); pic.rotation.x = -Math.PI / 2; pic.position.set(0, 0.0045, -0.02); g.add(pic);
  g.userData = { pic }; g.visible = false; return g;
}

// ---------- Welt bauen ----------
export function buildWorld(scene) {
  const M_ = mats(); const W = { houses: [] }; const r = rng(77);
  const town = new THREE.Group(); scene.add(town);
  const gr = mesh(new THREE.PlaneGeometry(260, 260), M_.cobble); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; town.add(gr);
  const pl = mesh(new THREE.CircleGeometry(13, 48), M_.plaza); pl.rotation.x = -Math.PI / 2; pl.position.y = 0.07; pl.castShadow = false; town.add(pl);
  // Brunnen (aus Akku v2)
  const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  const basinM = pbrW('graniteP', 1.2, { color: 0xe4dcd0 });
  town.add(mesh(lathe([[2.35, 0.05], [2.35, 0.62], [2.42, 0.72], [2.86, 0.72], [2.92, 0.62], [2.92, 0.0]]), basinM));
  town.add(mesh(new THREE.CylinderGeometry(2.36, 2.36, 0.08, 40), M({ color: 0x2a3a40, roughness: 0.9 }), 0, 0.08, 0));
  const water = mesh(new THREE.CylinderGeometry(2.34, 2.34, 0.04, 48), M_.water, 0, 0.5, 0); water.castShadow = false; town.add(water);
  town.add(mesh(lathe([[0.42, 0.5], [0.34, 1.0], [0.3, 1.55], [0.36, 1.7]], 16), basinM));
  town.add(mesh(lathe([[0.25, 1.68], [0.7, 1.74], [1.02, 1.9], [1.1, 2.02], [1.0, 2.02], [0.9, 1.92], [0.2, 1.86]], 40), basinM));
  const bowlW = mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.03, 40), M_.water, 0, 1.97, 0); bowlW.castShadow = false; town.add(bowlW);
  town.add(mesh(lathe([[0.16, 1.95], [0.12, 2.25], [0.18, 2.35], [0.05, 2.5], [0.0, 2.52]], 12), basinM));
  const wm = new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.55, roughness: 0.05, envMapIntensity: 1.6, depthWrite: false, emissive: 0x9fc8e0, emissiveIntensity: 0.15 });
  const fx = new THREE.Group(); fx.userData.dynamic = true; town.add(fx); W.fountain = { rings: [], arcs: [] };
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, pts = [];
    for (let k = 0; k <= 14; k++) { const u = k / 14; const rr = 1.1 + 0.8 * u; pts.push(V(Math.cos(a) * rr, 2.0 + 0.12 * u - 1.6 * u * u, Math.sin(a) * rr)); }
    const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.03, 6), wm); fx.add(tb); W.fountain.arcs.push(tb);
    const foam = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, roughness: 0.4, depthWrite: false }));
    foam.rotation.x = -Math.PI / 2; foam.position.set(Math.cos(a) * 1.9, 0.53, Math.sin(a) * 1.9); fx.add(foam);
    for (let j = 0; j < 2; j++) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(Math.cos(a) * 1.9, 0.535, Math.sin(a) * 1.9); ring.userData.ph = (i * 0.37 + j * 0.5) % 1; fx.add(ring); W.fountain.rings.push(ring); }
  }
  { const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(V(0.35 * u, 2.52 + 0.55 * Math.sin(u * Math.PI * 0.9), 0)); }
    for (let i = 0; i < 4; i++) { const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.025, 5), wm); tb.rotation.y = i * Math.PI / 2; fx.add(tb); } }
  W.updateFountain = (t) => { W.fountain.rings.forEach(rg => { const k = (t * 1.4 + rg.userData.ph) % 1; rg.scale.setScalar(0.12 + 0.3 * k); rg.material.opacity = 0.45 * (1 - k); });
    W.fountain.arcs.forEach((a, i) => { a.material.opacity = 0.5 + 0.08 * Math.sin(t * 9 + i); }); };

  // Häuserreihen
  const addHouse = (o, x, z, ry, parent = town) => { const h = house(o); h.position.set(x, 0, z); h.rotation.y = ry; parent.add(h); h.updateMatrixWorld(true);
    const door = h.userData.door.clone().applyMatrix4(h.matrixWorld); W.houses.push({ g: h, door, H: h.userData.H }); return h; };
  let seed = 1;
  [[-14.5, 7], [-8.5, 5], [11.5, 5], [16, 4]].forEach(([x, w]) => addHouse({ w, d: 9, floors: 2 + (seed % 2), seed: seed++, back: true, sides: true }, x, -22.5, 0));
  // Rathaus (hinten Mitte, breiter, 3 Stockwerke) + Banner FOTOTAG
  const rh = addHouse({ w: 9.5, d: 10, floors: 3, seed: 40, mat: M_.rathaus, back: true }, -1.2, -23, 0); W.rathausDoor = W.houses[W.houses.length - 1].door;
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.8), new THREE.MeshStandardMaterial({ map: textTex('RATHAUS', { w: 1024, h: 192, bg: '#2a2a32', color: '#f2d28a', font: 'bold 140px Poppins, sans-serif' }), roughness: 0.5 })); sg.position.set(-1.2, 3.45, -17.9); town.add(sg);
    const bn = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.3), new THREE.MeshStandardMaterial({ map: textTex('FOTOTAG · 1. OKTOBER', { w: 1024, h: 208, bg: '#b8242e', color: '#ffffff', font: 'bold 104px Poppins, sans-serif' }), roughness: 0.8, side: THREE.DoubleSide })); bn.position.set(-1.2, 7.6, -17.85); town.add(bn); }
  [3.5, 4.5].forEach(x => {}); // Gasse frei lassen
  [[-10, 7], [-3, 7], [3.5, 6], [10, 6]].forEach(([z, w]) => addHouse({ w, d: 9, floors: 2 + (seed % 2), seed: seed++ }, -21.5, z, Math.PI / 2));
  [[-10, 7], [-3, 6], [3.5, 7], [10, 6]].forEach(([z, w]) => addHouse({ w, d: 9, floors: 2 + (seed % 2), seed: seed++ }, 21.5, z, -Math.PI / 2));
  [[-12, 7], [-5, 7], [2, 7], [9, 7], [15, 5]].forEach(([x, w]) => addHouse({ w, d: 9, floors: 2 + (seed % 2), seed: seed++ }, x, 23.5, Math.PI));
  [[-6, 7], [18, 7]].forEach(([x, w]) => addHouse({ w, d: 9, floors: 3, seed: seed++, sides: true }, x, -36, 0));
  [[-4, 8], [6, 8], [16, 8]].forEach(([x, w]) => addHouse({ w, d: 9, floors: 3, seed: seed++ }, x, -54, 0));
  // Kirchturm (normale Uhr)
  const tw = new THREE.Group(); tw.position.copy(TOWER); town.add(tw);
  tw.add(mesh(boxUV(6, 26, 6, 4), M_.towerWall, 0, 13, 0)); tw.add(mesh(boxUV(6.4, 1.2, 6.4, 2), M_.stone, 0, 0.6, 0));
  [8.5, 15, 22].forEach(y => tw.add(mesh(new THREE.BoxGeometry(6.4, 0.35, 6.4), M_.trim, 0, y, 0)));
  for (const sd of [0, 1, 2, 3]) { const g = new THREE.Group(); g.rotation.y = sd * Math.PI / 2; tw.add(g); g.add(mesh(new THREE.BoxGeometry(1.4, 2.6, 0.2), M_.dark, 0, 24, 3.02)); }
  const sp = mesh(new THREE.ConeGeometry(4.6, 11, 4), M({ color: 0x4f7f78, roughness: 0.6 }), 0, 31.5, 0); sp.rotation.y = Math.PI / 4; tw.add(sp);
  { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#f7f2e6'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.strokeStyle = '#2a2a2a'; x.lineWidth = 14; x.stroke();
    x.fillStyle = '#2a2a2a'; x.font = 'bold 54px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i / 12 * Math.PI * 2; x.fillText(s, 256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); });
    x.lineCap = 'round'; x.lineWidth = 16; x.beginPath(); x.moveTo(256, 256); x.lineTo(256, 110); x.stroke(); x.lineWidth = 20; x.beginPath(); x.moveTo(256, 256); x.lineTo(350, 300); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const d = new THREE.Mesh(new THREE.CircleGeometry(2.0, 40), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); d.position.set(0, 18, 3.06); tw.add(d); }
  tw.add(mesh(new THREE.BoxGeometry(2.2, 3.6, 0.3), M_.door, 0, 1.8, 3.05));
  // Gasse: Mülltonnen, Fahrrad
  const bin = (x, z, c) => { town.add(mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.9, 10), M({ color: c, roughness: 0.6 }), x, 0.45, z)); town.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 10), M({ color: c, roughness: 0.6 }), x, 0.94, z)); };
  bin(4.2, -20.5, 0x2a6a3a); bin(4.3, -21.5, 0x3a3a3a); bin(8.2, -25.5, 0x2a4a8a);
  // Bäume, Laternen, Bänke, Blumen
  [[-11, 7], [11, 8], [-12.5, -12], [12.5, -12], [-6.5, 10.5], [7, -12.8], [-16, 15], [16, -2]].forEach(([x, z], i) => tree(town, x, z, 1.05, 3 + i));
  [[-7.5, 2.5], [7.5, 1.5], [-3.5, -11.5], [10.5, -6], [-12, 11], [12.5, 12]].forEach(([x, z]) => lamp(town, x, z));
  bench(town, -4.2, 11.5, Math.PI); bench(town, 10.5, 0.5, -Math.PI / 2);
  const flowerC = [0xd84a5a, 0xf2c14e, 0xa07ad8, 0xffffff];
  [[-3.6, -4.2], [3.8, -3.8], [-14, -3], [14, 8]].forEach(([a, b], k) => { town.add(mesh(new THREE.CylinderGeometry(0.6, 0.45, 0.6, 8), M_.stone, a, 0.3, b)); for (let q = 0; q < 9; q++) town.add(mesh(new THREE.IcosahedronGeometry(0.16, 0), M({ color: q % 3 ? 0xc87a2a : flowerC[(k + q) % 4], flatShading: true }), a + (r() - 0.5) * 0.8, 0.7 + r() * 0.15, b + (r() - 0.5) * 0.8)); });
  // Eiswagen (rechts hinten) mit Schild PAUSE
  { const ev = new THREE.Group(); ev.position.set(9.0, 0, -8.5); ev.rotation.y = -0.45; town.add(ev); W.eiswagen = ev;
    const vm = M({ color: 0xf6e6f0, roughness: 0.5 }), pk = M({ color: 0xf07aa8, roughness: 0.5 });
    ev.add(mesh(new THREE.BoxGeometry(4.2, 2.2, 2.1), vm, 0, 1.55, 0)); ev.add(mesh(new THREE.BoxGeometry(1.4, 1.5, 2.1), vm, 2.75, 1.2, 0));
    ev.add(mesh(new THREE.BoxGeometry(4.24, 0.25, 2.14), pk, 0, 0.75, 0)); ev.add(mesh(new THREE.BoxGeometry(1.0, 0.9, 2.12), M_.glassDim, 2.95, 1.6, 0));
    [[-1.3, 1.07], [1.3, 1.07], [-1.3, -1.07], [1.3, -1.07], [2.8, 1.07], [2.8, -1.07]].forEach(([x, z]) => { const wh = mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 16), M_.dark, x, 0.38, z); wh.rotation.x = Math.PI / 2; ev.add(wh); });
    ev.add(mesh(new THREE.BoxGeometry(2.4, 1.0, 0.08), pk, -0.2, 1.75, 1.07));                                    // geschlossene Klappe
    const ps = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.6), new THREE.MeshStandardMaterial({ map: textTex('PAUSE', { w: 512, h: 200, bg: '#ffffff', color: '#d0202a', font: 'bold 150px Poppins, sans-serif' }), roughness: 0.6 })); ps.position.set(-0.2, 1.8, 1.12); ps.rotation.z = -0.08; ev.add(ps);
    const cone = mesh(new THREE.ConeGeometry(0.35, 0.9, 12), M({ color: 0xd8a060 }), -0.8, 3.1, 0); cone.rotation.z = Math.PI; ev.add(cone);
    ev.add(mesh(new THREE.SphereGeometry(0.4, 16, 12), M({ color: 0xf8c8d8, roughness: 0.6 }), -0.8, 3.65, 0)); }
  // Plakat "WITZE VERBOTEN" (Aufsteller links)
  { const pz = new THREE.Group(); pz.position.set(-8.6, 0, -2.6); pz.rotation.y = 0.75; town.add(pz); W.plakat = pz;
    [-0.55, 0.55].forEach(x => pz.add(mesh(new THREE.BoxGeometry(0.08, 2.2, 0.08), M_.wood, x, 1.1, 0)));
    const c = document.createElement('canvas'); c.width = 512; c.height = 640; const x = c.getContext('2d'); x.fillStyle = '#fff6d8'; x.fillRect(0, 0, 512, 640); x.strokeStyle = '#b8242e'; x.lineWidth = 20; x.strokeRect(10, 10, 492, 620);
    x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(256, 230, 130, 0, 7); x.fill(); x.fillStyle = '#1a1614'; x.beginPath(); x.arc(210, 200, 16, 0, 7); x.arc(302, 200, 16, 0, 7); x.fill(); x.lineWidth = 14; x.strokeStyle = '#1a1614'; x.beginPath(); x.arc(256, 240, 70, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke();
    x.strokeStyle = '#d0202a'; x.lineWidth = 26; x.beginPath(); x.arc(256, 230, 160, 0, 7); x.stroke(); x.beginPath(); x.moveTo(143, 117); x.lineTo(369, 343); x.stroke();
    x.fillStyle = '#b8242e'; x.font = 'bold 74px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('WITZE', 256, 480); x.fillText('VERBOTEN', 256, 560);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    pz.add(mesh(new THREE.BoxGeometry(1.25, 1.55, 0.05), M_.wood, 0, 1.55, -0.02)); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.44), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); p.position.set(0, 1.55, 0.01); pz.add(p); }
  // Laub auf dem Boden
  leafCarpet(town, 0, 2, 17, 1400, 5, [[0, 0, 3.0]]);
  [[-11, 7], [11, 8], [-12.5, -12], [12.5, -12], [-6.5, 10.5], [7, -12.8]].forEach(([x, z], i) => leafCarpet(town, x, z, 2.2, 120, 20 + i));
  // Stadtfoto-Podest (dynamisch sichtbar)
  W.townRisers = new THREE.Group(); W.townRisers.position.copy(RISER); W.townRisers.userData.dynamic = true; town.add(W.townRisers); risers(W.townRisers, 9.5);
  // Tisch mit lachender Torte fürs neue Stadtfoto (Schluss)
  W.finalTable = new THREE.Group(); W.finalTable.position.set(-5.9, 0, 6.6); W.finalTable.userData.dynamic = true; town.add(W.finalTable);
  bakeStatic(town);

  // ---------- Schulhof ----------
  const sch = new THREE.Group(); sch.position.copy(SCHOOL); scene.add(sch);
  { const g2 = mesh(new THREE.PlaneGeometry(70, 70), pbrW('pavers', 2.4, { color: 0xe0d8cc })); g2.rotation.x = -Math.PI / 2; g2.position.y = 0.002; g2.castShadow = false; sch.add(g2);
    // Schulgebäude (Front +z) – lokal gebaut
    const sb = new THREE.Group(); sb.position.set(0, 0, -11); sch.add(sb); const SW = 30, SH = 10.4, SD = 10;
    sb.add(mesh(boxUV(SW, SH, SD, 3), M_.school, 0, SH / 2, 0)); sb.add(mesh(boxUV(SW + 0.12, 0.8, SD + 0.12, 2), M_.stone, 0, 0.4, 0));
    [3.5, 6.9].forEach(y => sb.add(mesh(new THREE.BoxGeometry(SW + 0.25, 0.22, SD + 0.25), M_.trim, 0, y, 0))); sb.add(mesh(new THREE.BoxGeometry(SW + 0.4, 0.4, SD + 0.4), M_.trim, 0, SH, 0));
    for (let f = 0; f < 3; f++) for (let c = 0; c < 10; c++) { const wx = -SW / 2 + (c + 0.5) * SW / 10; if (f === 0 && (c === 4 || c === 5)) continue; windowAt(sb, wx, f * 3.4 + 1.9, SD / 2, r() < 0.1, 0, 1.6, 1.7); }
    sb.add(mesh(new THREE.BoxGeometry(3.6, 3.0, 0.3), M_.trim, 0, 1.5, SD / 2 + 0.05)); sb.add(mesh(new THREE.BoxGeometry(3.0, 2.6, 0.3), M_.door, 0, 1.3, SD / 2 + 0.1));
    const ss = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.0), new THREE.MeshStandardMaterial({ map: textTex('SCHULE', { w: 1024, h: 170, bg: '#1e3a5a', color: '#ffffff', font: 'bold 130px Poppins, sans-serif' }), roughness: 0.5 })); ss.position.set(0, 3.0, SD / 2 + 0.02); ss.position.y = 3.05; sb.add(ss); ss.position.z = SD / 2 + 0.06;
    const roof = gableRoof(SW, SD, 3.2, M_.roof2); roof.position.y = SH + 0.2; sb.add(roof);
    // Seitengebäude + Häuser hinter der Kamera
    for (const [x, z, ry, w] of [[-21, -2, Math.PI / 2, 9], [21, -2, -Math.PI / 2, 9], [-12, 18, Math.PI, 8], [-3, 18, Math.PI, 7], [5, 18, Math.PI, 8], [13, 18, Math.PI, 7], [-21, 9, Math.PI / 2, 8], [21, 9, -Math.PI / 2, 8]]) { const h = house({ w, d: 9, floors: 2 + (seed % 2), seed: seed++ }); h.position.set(x, 0, z); h.rotation.y = ry; sch.add(h); }
    // Zaun links/rechts, Basketballkorb, Bäume, Laub
    for (const sx of [-15, 15]) for (let k = 0; k < 14; k++) sch.add(mesh(new THREE.BoxGeometry(0.06, 1.2, 0.06), M_.metal, sx, 0.6, -5 + k * 1.4));
    for (const sx of [-15, 15]) [0.4, 1.1].forEach(y => sch.add(mesh(new THREE.BoxGeometry(0.05, 0.06, 18.2), M_.metal, sx, y, 4.1)));
    { const hp = new THREE.Group(); hp.position.set(11, 0, -3); hp.rotation.y = -0.6; sch.add(hp); hp.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8), M_.metal, 0, 1.6, 0)); hp.add(mesh(new THREE.BoxGeometry(1.4, 0.95, 0.06), M_.white, 0, 3.3, 0.25)); const ring = mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 16), M({ color: 0xe0501a }), 0, 3.0, 0.5); ring.rotation.x = Math.PI / 2; hp.add(ring); }
    [[-12, -4], [12.5, 6], [-11, 9], [8.5, -5.2]].forEach(([x, z], i) => { tree(sch, x, z, 1.1, 30 + i); leafCarpet(sch, x, z, 2.4, 110, 40 + i); });
    leafCarpet(sch, 0, 2, 13, 500, 50, [[0, -3, 2.6]]);
    // Hüpfkästchen auf dem Boden
    { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d'); x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 8; x.font = 'bold 60px Poppins'; x.fillStyle = 'rgba(255,255,255,0.85)'; x.textAlign = 'center'; x.textBaseline = 'middle';
      for (let i = 0; i < 6; i++) { x.strokeRect(68, 10 + i * 82, 120, 80); x.fillText(String(i + 1), 128, 50 + i * 82); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const hp = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false })); hp.rotation.x = -Math.PI / 2; hp.position.set(-7.5, 0.012, 5); sch.add(hp); }
  }
  W.schoolRisers = new THREE.Group(); W.schoolRisers.position.copy(SCHOOL).add(V(0, 0, -3.2)); scene.add(W.schoolRisers); risers(W.schoolRisers, 5.2);
  bakeStatic(sch); bakeStatic(W.schoolRisers);

  // ---------- Rathausflur ----------
  const hall = new THREE.Group(); hall.position.copy(HALL); scene.add(hall);
  { const L = 28, Wd = 4.4, Hh = 4.2;
    hall.add(mesh(boxUV(L, 0.1, Wd, 2), M_.floor, 0, -0.05, 0)); hall.add(mesh(new THREE.BoxGeometry(L, 0.1, Wd + 0.4), M({ color: 0xe8e2d4, roughness: 0.9 }), 0, Hh + 0.05, 0));
    // Läufer (Teppich) – 6 cm über dem Boden
    hall.add(mesh(new THREE.BoxGeometry(L - 1, 0.02, 1.6), M({ color: 0x7a2a30, roughness: 0.95 }), 0, 0.03, 0));
    for (const sz of [-1, 1]) {
      // Wand (Nord = -z mit Rahmen, Süd = +z mit hohen Fenstern)
      const z = sz * Wd / 2;
      if (sz < 0) { hall.add(mesh(boxUV(L, Hh, 0.2, 2), M_.hallWall, 0, Hh / 2, z - 0.1)); hall.add(mesh(boxUV(L, 1.1, 0.1, 1), M_.panel, 0, 0.55, z + 0.05)); }
      else {
        // Südwand mit Fensteröffnungen (y 2.2..3.8) alle 4 m
        hall.add(mesh(boxUV(L, 2.2, 0.2, 2), M_.hallWall, 0, 1.1, z + 0.1)); hall.add(mesh(boxUV(L, 0.4, 0.2, 2), M_.hallWall, 0, 4.0, z + 0.1));
        for (let i = 0; i <= 7; i++) { const x0 = -L / 2 + i * 4; hall.add(mesh(boxUV(2.4, 1.6, 0.2, 2), M_.hallWall, x0 + 1.2 + (i === 7 ? -0.6 : 0), 3.0, z + 0.1)); }
        for (let i = 0; i < 7; i++) { const x0 = -L / 2 + 2.4 + i * 4 + 0.8; hall.add(mesh(new THREE.BoxGeometry(1.6, 0.1, 0.3), M_.trim, x0, 2.2, z)); hall.add(mesh(new THREE.BoxGeometry(0.08, 1.6, 0.12), M_.trim, x0, 3.0, z + 0.05)); }
        hall.add(mesh(boxUV(L, 1.1, 0.1, 1), M_.panel, 0, 0.55, z - 0.05));
        // Nachthimmel / Tageshimmel draußen
        W.hallSky = new THREE.Mesh(new THREE.PlaneGeometry(L + 10, 8), new THREE.MeshBasicMaterial({ color: 0xbfdcff })); W.hallSky.position.set(0, 3, z + 3); W.hallSky.rotation.y = Math.PI; hall.add(W.hallSky);
      }
      hall.add(mesh(new THREE.BoxGeometry(L, 0.08, 0.08), M_.trim, 0, 1.12, z - sz * 0.12)); hall.add(mesh(new THREE.BoxGeometry(L, 0.14, 0.1), M_.trim, 0, Hh - 0.07, z - sz * 0.12));
    }
    [-1, 1].forEach(sx => hall.add(mesh(boxUV(0.2, Hh, Wd, 2), M_.hallWall, sx * L / 2, Hh / 2, 0)));
    { const dr = mesh(new THREE.BoxGeometry(0.15, 2.8, 1.6), M_.door, -L / 2 + 0.12, 1.4, 0); hall.add(dr); const dr2 = mesh(new THREE.BoxGeometry(0.15, 2.8, 1.6), M_.door, L / 2 - 0.12, 1.4, 0); hall.add(dr2); }
    // Deckenlampen
    W.hallLamps = []; for (let i = 0; i < 4; i++) { const x = -10.5 + i * 7; hall.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), M_.metal, x, Hh - 0.3, 0));
      const sh = mesh(new THREE.SphereGeometry(0.28, 16, 10), M({ color: 0xfff0d0, emissive: 0xffd090, emissiveIntensity: 1.0 }), x, Hh - 0.7, 0); hall.add(sh); W.hallLamps.push(sh);
      const l = new THREE.PointLight(0xffe0b0, 0, 12, 1.3); l.position.set(HALL.x + x, Hh - 1.0, HALL.z); scene.add(l); W.hallLamps.push(l); }
  }
  // Rahmen an der Nordwand (Front +z)
  W.frames = []; const FX = [-11.5, -9, -6.5, -4, -1.5, 1, 3.5, 6, 8.5, 11];
  FX.forEach((x, i) => { const sepia = i < 5; const plate = ['1961', '1968', '1979', '1988', '1996', '2003', '2011', '2019', '2025', '2026'][i];
    const f = makeFrame(hall, { sepia, plate }); f.position.set(x, 1.95, -2.2); W.frames.push(f); });
  // Rahmen an der Südwand zwischen den Fenstern (Front -z)
  [-12, -8, -4, 0, 4, 8].forEach((x, i) => { const f = makeFrame(hall, { sepia: i < 3, plate: ['1972', '1983', '1991', '2007', '2015', '2022'][i] }); f.position.set(x + 0.0, 1.55, 2.2); f.rotation.y = Math.PI; f.scale.setScalar(0.75); W.frames.push(f); });
  bakeStatic(hall);
  // Porträt-Flächen in den Rahmen (statisch, wechselbar)
  const PSPEC = [...Array(16)].map((_, i) => extraSpec(i + 60));
  W.frames.forEach((f, i) => { const m = f.userData.back.material; m.map = portraitTex(PSPEC[i], i % 3 ? 'scared' : 'smile', { sepia: f.userData.sepia, bg: ['#8fb4d8', '#b8c8a0', '#d0a8a8', '#a8a8d0'][i % 4] }); m.needsUpdate = true; f.userData.portrait = m.map; });
  // leere Rückwand-Textur
  W.emptyTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 80; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, '#8a8f98'); g.addColorStop(1, '#5a5e66'); x.fillStyle = g; x.fillRect(0, 0, 64, 80); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  W.backdropTex = (col) => { const c = document.createElement('canvas'); c.width = 64; c.height = 80; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, col); g.addColorStop(1, '#4a5a70'); x.fillStyle = g; x.fillRect(0, 0, 64, 80); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  W.FRAME = { victim: 8, waveA: 2, waveB: 6, emil: 9, anni: 4, klick: 7 };   // Indizes in W.frames

  // ---------- Bens Zimmer (Abend) ----------
  const room = new THREE.Group(); room.position.copy(HOME); scene.add(room);
  { room.add(mesh(new THREE.BoxGeometry(4.4, 0.1, 4.4), M_.floor, 0, -0.05, 0)); room.add(mesh(new THREE.BoxGeometry(4.6, 0.1, 4.6), M_.wallRoom, 0, 3.05, 0));
    room.add(mesh(new THREE.BoxGeometry(4.6, 3.1, 0.2), M_.wallRoom, 0, 1.5, -2.3)); room.add(mesh(new THREE.BoxGeometry(0.2, 3.1, 4.6), M_.wallRoom, 2.3, 1.5, 0)); room.add(mesh(new THREE.BoxGeometry(4.6, 3.1, 0.2), M_.wallRoom, 0, 1.5, 2.3));
    room.add(mesh(new THREE.BoxGeometry(0.2, 3.1, 1.7), M_.wallRoom, -2.3, 1.5, -1.45)); room.add(mesh(new THREE.BoxGeometry(0.2, 3.1, 1.7), M_.wallRoom, -2.3, 1.5, 1.45));
    room.add(mesh(new THREE.BoxGeometry(0.2, 1.1, 1.2), M_.wallRoom, -2.3, 0.55, 0)); room.add(mesh(new THREE.BoxGeometry(0.2, 0.8, 1.2), M_.wallRoom, -2.3, 2.7, 0));
    room.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 1.25), M_.trim, -2.24, 1.7, 0)); room.add(mesh(new THREE.BoxGeometry(0.12, 1.25, 0.08), M_.trim, -2.24, 1.7, 0)); room.add(mesh(new THREE.BoxGeometry(0.3, 0.08, 1.4), M_.trim, -2.15, 1.06, 0));
    const nb = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshBasicMaterial({ color: 0x2a3a6a })); nb.position.set(-8, 2, 0); nb.rotation.y = Math.PI / 2; room.add(nb);
    [-0.85, 0.85].forEach(z => room.add(mesh(new THREE.BoxGeometry(0.08, 1.7, 0.45), M({ color: 0xf2f0f8 }), -2.12, 1.75, z)));
    room.add(mesh(new THREE.BoxGeometry(1.75, 0.32, 2.4), M_.wood, 1.28, 0.16, -0.95)); room.add(mesh(new THREE.BoxGeometry(1.7, 0.22, 2.3), M_.white, 1.28, 0.43, -0.95));
    room.add(mesh(new THREE.BoxGeometry(1.8, 1.1, 0.12), M_.wood, 1.28, 0.55, -2.17)); room.add(mesh(new THREE.BoxGeometry(0.9, 0.16, 0.45), M_.white, 1.28, 0.62, -1.82));
    room.add(mesh(new THREE.BoxGeometry(1.74, 0.1, 1.3), M({ color: 0x18b8c0, roughness: 0.9 }), 1.28, 0.6, -0.5));
    room.add(mesh(new THREE.BoxGeometry(0.55, 0.55, 0.5), M_.wood, -0.05, 0.275, -1.95)); room.add(mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.3, 8), M_.metal, -0.05, 0.7, -1.95));
    room.add(mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.22, 10), M({ color: 0xfff0d0, emissive: 0xffb060, emissiveIntensity: 1.4 }), -0.05, 0.92, -1.95));
    // Klassenfotos an der Wand (Ben blinzelt)
    [[-1.2, 2.0], [-0.4, 2.1]].forEach(([x, y], k) => { room.add(mesh(new THREE.BoxGeometry(0.5, 0.4, 0.03), M_.wood, x, y, -2.19)); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), new THREE.MeshStandardMaterial({ map: portraitTex(CAST.ben, 'blink', { bg: k ? '#c8b088' : '#88a8c8' }) })); p.position.set(x, y, -2.17); room.add(p); });
    // Schreibtisch mit Lampe
    room.add(mesh(new THREE.BoxGeometry(1.2, 0.06, 0.6), M_.wood, -1.4, 0.75, 1.9)); [[-1.95, 1.65], [-0.85, 1.65], [-1.95, 2.15], [-0.85, 2.15]].forEach(([x, z]) => room.add(mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), M_.wood, x, 0.375, z)));
  }
  W.roomLamp = new THREE.PointLight(0xffb070, 0, 7, 1.5); W.roomLamp.position.set(HOME.x - 0.05, 1.3, HOME.z - 1.7); scene.add(W.roomLamp);
  W.roomFill = new THREE.PointLight(0xffd8b0, 0, 8, 1.4); W.roomFill.position.set(HOME.x + 0.5, 2.6, HOME.z + 1.0); scene.add(W.roomFill);
  bakeStatic(room);

  // ---------- Omas Wohnzimmer (Tag) ----------
  const oma = new THREE.Group(); oma.position.copy(OMA); scene.add(oma);
  { const wp = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#e8d8b0'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#d8c090';
      for (let i = 0; i < 8; i++) x.fillRect(i * 32, 0, 12, 256); x.fillStyle = '#c86a5a'; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 32 + 22, j * 64 + 32 + (i % 2) * 32, 6, 0, 7); x.fill(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 2.5); return t; })();
    const wm2 = M({ map: wp, roughness: 0.85 });
    oma.add(mesh(boxUV(6.4, 0.1, 5.4, 2), M_.floor, 0, -0.05, 0)); oma.add(mesh(new THREE.BoxGeometry(6.6, 0.1, 5.6), M({ color: 0xf2ece0 }), 0, 3.05, 0));
    // Rückwand mit Fenster (Öffnung x -0.8..0.8, y 1.0..2.4)
    oma.add(mesh(new THREE.BoxGeometry(2.4, 3.1, 0.2), wm2, -2.0, 1.5, -2.7)); oma.add(mesh(new THREE.BoxGeometry(2.4, 3.1, 0.2), wm2, 2.0, 1.5, -2.7));
    oma.add(mesh(new THREE.BoxGeometry(1.6, 1.0, 0.2), wm2, 0, 0.5, -2.7)); oma.add(mesh(new THREE.BoxGeometry(1.6, 0.7, 0.2), wm2, 0, 2.75, -2.7));
    oma.add(mesh(new THREE.BoxGeometry(1.7, 0.08, 0.3), M_.trim, 0, 1.0, -2.6)); oma.add(mesh(new THREE.BoxGeometry(0.06, 1.4, 0.1), M_.trim, 0, 1.7, -2.62));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ color: 0xbfdcff })); sky.position.set(0, 2, -4); oma.add(sky);
    tree(oma, 1.4, -5.5, 0.9, 61);
    [-1, 1].forEach(sx => oma.add(mesh(new THREE.BoxGeometry(0.2, 3.1, 5.6), wm2, sx * 3.2, 1.5, 0)));
    oma.add(mesh(new THREE.BoxGeometry(6.4, 3.1, 0.2), wm2, 0, 1.5, 2.8));
    // Sofa hinten, Tisch davor mit Torte
    oma.add(mesh(new THREE.BoxGeometry(3.4, 0.45, 0.9), M({ color: 0x7a8a5a, roughness: 0.9 }), 0, 0.42, -1.95)); oma.add(mesh(new THREE.BoxGeometry(3.4, 0.7, 0.25), M({ color: 0x7a8a5a, roughness: 0.9 }), 0, 0.85, -2.35));
    [-1.75, 1.75].forEach(x => oma.add(mesh(new THREE.BoxGeometry(0.25, 0.65, 0.9), M({ color: 0x6a7a4a, roughness: 0.9 }), x, 0.55, -1.95)));
    oma.add(mesh(new THREE.BoxGeometry(2.4, 0.08, 1.1), M({ color: 0xf4f0ea, roughness: 0.8 }), 0, 0.78, -0.5)); [[-1.1, -0.95], [1.1, -0.95], [-1.1, -0.05], [1.1, -0.05]].forEach(([x, z]) => oma.add(mesh(new THREE.BoxGeometry(0.08, 0.74, 0.08), M_.wood, x, 0.37, z)));
    oma.add(mesh(new THREE.BoxGeometry(2.44, 0.2, 1.14), M({ color: 0xf8f4ee, roughness: 0.9 }), 0, 0.7, -0.5));
    // Girlande
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.5), new THREE.MeshStandardMaterial({ map: textTex('ALLES GUTE, OMA!', { w: 1024, h: 150, color: '#c0302a', font: 'bold 100px Poppins, sans-serif' }), transparent: true })); gl.position.set(0, 2.55, -2.58); oma.add(gl);
    [[-2.6, 2.3, 0xe04a5a], [-2.3, 2.5, 0x4a8ae0], [2.5, 2.4, 0xf2c14e], [2.75, 2.2, 0x6ac06a]].forEach(([x, y, c]) => { oma.add(mesh(new THREE.SphereGeometry(0.2, 14, 10), M({ color: c, roughness: 0.3 }), x, y, -2.45)); oma.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.8, 4), M_.white, x, y - 0.6, -2.45)); });
    oma.add(mesh(new THREE.BoxGeometry(0.9, 1.4, 0.4), M_.wood, -2.6, 0.7, 1.0)); oma.add(mesh(new THREE.BoxGeometry(0.5, 0.3, 0.3), M({ color: 0x8a5a3a }), -2.6, 1.55, 1.0));
  }
  W.omaLights = [V(-1, 2.6, 0.5), V(1.5, 2.6, 0.8)].map(p => { const l = new THREE.PointLight(0xfff0d8, 0, 9, 1.2); l.position.copy(OMA).add(p); scene.add(l); return l; });
  bakeStatic(oma);
  // Torte mit Gesicht (dynamisch: böse / lachend)
  const cakeFace = (kind) => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#f6d8e4'; x.fillRect(0, 0, 512, 160);
    x.fillStyle = '#e88ab0'; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(i * 32 + 16, 0, 16, 0, Math.PI); x.fill(); }
    x.save(); x.translate(256, 90); x.strokeStyle = '#5a2a1a'; x.fillStyle = '#5a2a1a'; x.lineWidth = 9; x.lineCap = 'round';
    if (kind === 'angry') { x.beginPath(); x.arc(-48, 6, 12, 0, 7); x.arc(48, 6, 12, 0, 7); x.fill(); x.beginPath(); x.moveTo(-78, -30); x.lineTo(-24, -14); x.moveTo(78, -30); x.lineTo(24, -14); x.stroke(); x.beginPath(); x.moveTo(-30, 44); x.lineTo(30, 44); x.stroke(); }
    else { x.beginPath(); x.arc(-48, 4, 13, 0, 7); x.arc(48, 4, 13, 0, 7); x.fill(); x.beginPath(); x.moveTo(-50, 26); x.quadraticCurveTo(0, 80, 50, 26); x.closePath(); x.fill(); }
    x.restore(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.offset.x = 0.25; return t; };
  const makeCake = (kind) => { const g = new THREE.Group(); g.userData.dynamic = true;
    const side = new THREE.MeshStandardMaterial({ map: cakeFace(kind), roughness: 0.6 }), top = M({ color: 0xfaf0f4, roughness: 0.5 });
    g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.34, 32), [side, top, top], 0, 0.17, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 32), M({ color: 0xe8e8ec, metalness: 0.6, roughness: 0.3 }), 0, 0.015, 0));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 6), M({ color: [0xe04a5a, 0x4a8ae0, 0xf2c14e][i % 3] }), Math.cos(a) * 0.25, 0.42, Math.sin(a) * 0.25)); g.add(mesh(new THREE.SphereGeometry(0.025, 8, 6), M({ color: 0xffd080, emissive: 0xffa030, emissiveIntensity: 2 }), Math.cos(a) * 0.25, 0.52, Math.sin(a) * 0.25)); }
    return g; };
  W.cakeAngry = makeCake('angry'); W.cakeAngry.position.copy(OMA).add(V(0, 0.82, -0.35)); W.cakeAngry.rotation.y = -Math.PI / 2; scene.add(W.cakeAngry);
  W.cakeHappy = makeCake('happy'); W.finalTable.add(W.cakeHappy); W.cakeHappy.position.set(0, 0.82, 0); W.cakeHappy.rotation.y = -Math.PI / 2 + 0.3;
  W.finalTable.add(mesh(new THREE.BoxGeometry(1.2, 0.06, 0.8), M({ color: 0xf8f4ee }), 0, 0.79, 0)); [[-0.5, -0.32], [0.5, -0.32], [-0.5, 0.32], [0.5, 0.32]].forEach(([x, z]) => W.finalTable.add(mesh(new THREE.BoxGeometry(0.06, 0.78, 0.06), M_.wood, x, 0.39, z)));

  // ---------- Requisiten (dynamisch) ----------
  W.camera = makeCamera(scene);
  W.cards = [0, 1].map(() => makePhotoCard(scene));
  // Taschenspiegel mit echter Spiegelung
  { const g = new THREE.Group(); g.userData.dynamic = true; scene.add(g);
    const refl = new Reflector(new THREE.CircleGeometry(0.085, 32), { textureWidth: 768, textureHeight: 768, color: 0xd8dce0, multisample: 4 }); refl.position.z = 0.012; g.add(refl);
    const rim = mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 32), M({ color: 0xd8d8de, metalness: 0.95, roughness: 0.2, envMapIntensity: 1.6 })); rim.position.z = 0.01; g.add(rim);
    { const bk = mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.018, 32), M({ color: 0xc8a8b8, metalness: 0.7, roughness: 0.3 }), 0, 0, 0); bk.rotation.x = Math.PI / 2; g.add(bk); }
    W.mirror = g; W.mirrorRefl = refl; g.visible = false; }
  // Blitz-Strahl (zur Linse zurück)
  W.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.25, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  W.beam.visible = false; scene.add(W.beam);
  // Taschenlampe (Mama, nachts)
  W.torch = new THREE.SpotLight(0xffe6b8, 0, 14, 0.42, 0.55, 1.2); W.torch.castShadow = false; scene.add(W.torch, W.torch.target);
  W.torchProp = new THREE.Group(); { const tb = mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.24, 10), M_.dark, 0, 0, 0); tb.rotation.x = Math.PI / 2; W.torchProp.add(tb); } W.torchProp.add(mesh(new THREE.CircleGeometry(0.035, 12), M({ color: 0xfff6e0, emissive: 0xffe0a0, emissiveIntensity: 3 }), 0, 0, 0.121)); scene.add(W.torchProp);
  // fallende Blätter
  { const n = 70; const geo = new THREE.PlaneGeometry(0.16, 0.12); const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), n); im.castShadow = false;
    for (let i = 0; i < n; i++) im.setColorAt(i, new THREE.Color(PAL.leaves[i % PAL.leaves.length])); scene.add(im); W.fallLeaves = im;
    const rr = rng(9); const P = [...Array(n)].map(() => ({ a: rr() * 6.28, R: 2 + rr() * 14, ph: rr(), sp: 0.12 + rr() * 0.08, sw: 0.5 + rr() * 0.8, rot: rr() * 6 }));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    W.updateLeaves = (t, center, on) => { im.visible = on; if (!on) return;
      P.forEach((p, i) => { const k = (t * p.sp + p.ph) % 1; const y = 7 * (1 - k); const x = center.x + Math.cos(p.a) * p.R + Math.sin(t * 1.3 + i) * p.sw, z = center.z + Math.sin(p.a) * p.R + Math.cos(t * 1.1 + i) * p.sw * 0.6;
        e.set(t * 2 + p.rot, t * 1.5 + i, Math.sin(t * 3 + i) * 0.8); q.setFromEuler(e); m4.compose(V(x, y, z), q, V(1, 1, 1)); im.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = true; }; }

  // ---------- Besetzung ----------
  const make = (spec, s = 1) => { const a = createAvatar(spec); a.scale.setScalar(s); scene.add(a); return a; };
  W.ben = make(CAST.ben, 0.92); W.mama = make(CAST.mama); W.klick = make(CAST.klick, 1.1); W.emil = make(CAST.emil, 0.92);
  W.anni = make(CAST.anni, 0.92); W.mamaYoung = make(CAST.mamaYoung, 0.92); W.oma = make(CAST.oma); W.eismann = make(CAST.eismann);
  W.kids = [...Array(12)].map((_, i) => make(extraSpec(i + 30), 0.92));            // Schulklassen
  W.adults = [...Array(18)].map((_, i) => make(extraSpec(i + 1)));                  // Stadtleute
  // Mini-Figuren in den Rahmen (lebendige Bilder)
  const clip = [new THREE.Plane(V(0, 1, 0), -(HALL.y + 1.36))];
  const mini = (spec) => { const a = createAvatar(spec); a.scale.setScalar(0.62); a.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = clip; } }); scene.add(a); a.visible = false; return a; };
  W.minis = { victim: mini(extraSpec(31)), waveA: mini(extraSpec(70)), waveB: mini(extraSpec(71)), emil: mini(CAST.emil), anni: mini(CAST.anni), klick: mini(CAST.klick) };
  W.victimSpec = extraSpec(31);
  // Partyhütchen (Omas Familie)
  W.hats = [0, 1, 2, 3].map(i => { const h = mesh(new THREE.ConeGeometry(0.15, 0.38, 14), M({ color: [0xe04a5a, 0x4a8ae0, 0xf2c14e, 0x6ac06a][i], roughness: 0.6 })); h.userData.dynamic = true; scene.add(h); return h; });
  return W;
}
