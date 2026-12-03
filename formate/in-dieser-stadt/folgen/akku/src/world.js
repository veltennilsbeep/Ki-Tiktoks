// Welt der Akku-Folge: Stadtplatz (Tag/Nacht), Gasse, Kirchturm mit Auge + Kabeln, Kinderzimmer, Turm innen.
// Alle Orte in EINER Welt: Stadt um (0,0,0), Kinderzimmer bei (120,0,0), Turm innen bei (120,0,60).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PAL } from './art.js';
import { TEX, M, mesh, rep, rng, boxUV } from './assets.js';
import { createAvatar } from './avatar.js';
import { CAST, extraSpec } from './cast.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const ROOM = V(120, 0, 0);      // Kinderzimmer-Ursprung
export const TIN = V(120, 0, 60);      // Turm innen
export const TOWER = V(6, 0, -36);     // Kirchturm (Mitte Fuß)
export const CLOCK = V(6, 18, -32.9);  // Turmuhr / Auge (Front +z)

let MAT;
function mats() {
  if (MAT) return MAT;
  MAT = {
    plaster: PAL.plaster.map((c, i) => M({ map: rep(i % 2 ? TEX.plaster : TEX.stucco, 0.35), color: c })),
    finn: M({ map: rep(TEX.plaster, 0.35), color: PAL.finnHouse }), finnDoor: M({ color: PAL.finnDoor, roughness: 0.5 }),
    trim: M({ color: PAL.trim }), stone: M({ map: rep(TEX.stoneTiles, 0.5), color: 0xb0a898 }),
    roof: M({ map: rep(TEX.roof, 0.16), color: 0xd09078 }), roof2: M({ map: rep(TEX.roof2, 0.16), color: 0xb0a0a8 }), roof3: M({ map: rep(TEX.roof, 0.16), color: 0x8aa0b8 }),
    glassLit: M({ color: 0xffe2b0, emissive: 0xffb050, emissiveIntensity: 0.5, roughness: 0.3 }),
    glassDim: M({ color: 0x7fb6e0, roughness: 0.08, envMapIntensity: 1.2 }),
    door: M({ map: rep(TEX.planks, 0.6), color: 0x8a5a3a }), wood: M({ map: rep(TEX.planks, 0.5), color: 0xa07050 }),
    metal: M({ color: PAL.metal, roughness: 0.45, metalness: 0.6 }), lantern: M({ color: 0xfff0c8, emissive: 0xffc060, emissiveIntensity: 0.9 }),
    cobble: M({ map: rep(TEX.stoneTiles, 0.25), color: 0xb8a890, roughness: 0.9 }), plaza: M({ map: rep(TEX.herring, 0.35), color: 0xd0c0a8, roughness: 0.9 }),
    leafA: M({ color: PAL.leafA, flatShading: true }), leafB: M({ color: PAL.leafB, flatShading: true }), bark: M({ color: PAL.bark }),
    floor: M({ map: rep(TEX.oak, 0.6), color: 0xc8a07a, roughness: 0.6 }), wallRoom: M({ map: rep(TEX.plasterRough, 0.5), color: 0xa8d4f0 }),
    towerWall: M({ map: rep(TEX.stucco, 0.25), color: 0xece2cc }), towerIn: M({ map: rep(TEX.stoneTiles, 0.5), color: 0x9a9080 }),
    red: M({ color: 0xb8242a, roughness: 0.7 }), water: M({ color: 0x5aa8d8, roughness: 0.15, metalness: 0.1, envMapIntensity: 0.8 }),
    yellowBlanket: M({ color: 0xffd23a, roughness: 0.9 }), white: M({ color: 0xf4f4f4, roughness: 0.6 }), dark: M({ color: 0x2a2a30, roughness: 0.6 }),
  };
  return MAT;
}

/** Statische Meshes nach Material zusammenfassen (schneller in SwiftShader) */
export function bakeStatic(group) {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert(); const buckets = new Map(); const remove = [];
  group.traverse(o => {
    if (!o.isMesh || o.userData.dynamic) return;
    let p = o.parent, dyn = false; while (p && p !== group) { if (p.userData.dynamic) dyn = true; p = p.parent; } if (dyn) return;
    if (Array.isArray(o.material)) return;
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
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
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
  const gl = mesh(new THREE.BoxGeometry(w, h, 0.1), lit ? M_.glassLit : M_.glassDim, 0, 0, 0.06); p.add(gl);
  p.add(mesh(new THREE.BoxGeometry(0.07, h, 0.13), M_.trim, 0, 0, 0.08));
  p.add(mesh(new THREE.BoxGeometry(w, 0.07, 0.13), M_.trim, 0, h * 0.1, 0.08));
  p.add(mesh(new THREE.BoxGeometry(w + 0.4, 0.1, 0.3), M_.trim, 0, -h / 2 - 0.12, 0.12));
  return p;
}
/** Haus mit Front nach +z (lokal). Liefert Gruppe + Tür-/Dachpunkte (lokal) */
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
  const dm = mesh(new THREE.BoxGeometry(1.05, 2.1, 0.14), o.doorMat || M_.door, dx, 1.05, d / 2 + 0.06); g.add(dm);
  g.add(mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), M_.metal, dx + 0.35, 1.05, d / 2 + 0.16));
  const rh = 2.0 + r() * 1.0; const roof = gableRoof(w, d, rh, [M_.roof, M_.roof2, M_.roof3][(o.seed || 0) % 3]); roof.position.y = H + 0.12; g.add(roof);
  g.add(mesh(new THREE.BoxGeometry(0.6, 1.6, 0.6), M_.stone, w * 0.28, H + rh * 0.7, -d * 0.18));
  g.userData = { H, w, d, door: V(dx, 0, d / 2 + 0.3), roofPt: V(0, H + rh * 0.9, d * 0.1) };
  return g;
}
function lamp(g, x, z, lamps) {
  const M_ = mats(); const p = new THREE.Group(); p.position.set(x, 0, z); g.add(p);
  p.add(mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.6, 6), M_.metal, 0, 1.8, 0));
  p.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.5, 6), M_.lantern, 0, 3.85, 0));
  p.add(mesh(new THREE.ConeGeometry(0.34, 0.26, 6), M_.metal, 0, 4.2, 0));
  if (lamps) lamps.push(V(x, 3.8, z));
}
function tree(g, x, z, s = 1, seed = 3) {
  const M_ = mats(); const r = rng(seed);
  g.add(mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 2.4 * s, 6), M_.bark, x, 1.2 * s, z));
  for (let k = 0; k < 4; k++) g.add(mesh(new THREE.IcosahedronGeometry((0.9 + r() * 0.4) * s, 0), k % 2 ? M_.leafA : M_.leafB, x + (r() - 0.5) * 1.2 * s, (2.8 + r() * 0.9) * s, z + (r() - 0.5) * 1.2 * s));
}
function bench(g, x, z, ry) {
  const M_ = mats(); const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
  for (let k = 0; k < 3; k++) b.add(mesh(new THREE.BoxGeometry(1.8, 0.06, 0.14), M_.wood, 0, 0.46, -0.18 + k * 0.17));
  b.add(mesh(new THREE.BoxGeometry(1.8, 0.3, 0.05), M_.wood, 0, 0.75, -0.28));
  [-0.75, 0.75].forEach(lx => b.add(mesh(new THREE.BoxGeometry(0.07, 0.9, 0.55), M_.metal, lx, 0.44, -0.05)));
}
function chair(g, x, z, ry) {
  const M_ = mats(); const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
  b.add(mesh(new THREE.BoxGeometry(0.6, 0.07, 0.55), M_.red, 0, 0.47, 0));
  b.add(mesh(new THREE.BoxGeometry(0.6, 0.6, 0.07), M_.red, 0, 0.8, -0.27));
  [[-0.26, -0.24], [0.26, -0.24], [-0.26, 0.24], [0.26, 0.24]].forEach(([a, c]) => b.add(mesh(new THREE.BoxGeometry(0.05, 0.46, 0.05), M_.metal, a, 0.23, c)));
}

// ---------- Kabel mit wanderndem Lichtpuls (u = 0 am Haus, 1 am Turm) ----------
export const CABLE_U = { time: { value: 0 }, pulse: { value: 0 }, glow: { value: new THREE.Color(PAL.cableGlow) } };
function cableMat(color, radius) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.1 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uT: CABLE_U.time, uP: CABLE_U.pulse, uG: CABLE_U.glow });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCU;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvCU = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vCU; uniform float uT, uP; uniform vec3 uG;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float band = smoothstep(0.8, 1.0, fract(vCU.x - uT * 1.6));
        totalEmissiveRadiance += uG * uP * (0.04 + 1.8 * band);`);
  };
  return m;
}
function tube(pts, r, m, seg = 40) { const cv = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(cv, seg, r, 5, false); const L = cv.getLength(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / 2.2); const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; return o; }

// ---------- Akku-Anzeige (Sprite) ----------
const batCache = new Map();
/** opts: { sticker: bool, peel: 0..1, real: Zahl unter dem Aufkleber } */
export function batteryTex(v, o = {}) {
  const key = `${v}|${o.sticker ? 1 : 0}|${o.peel != null ? o.peel.toFixed(2) : ''}|${o.real ?? ''}`;
  if (batCache.has(key)) return batCache.get(key);
  const c = document.createElement('canvas'); c.width = 384; c.height = 128; const x = c.getContext('2d');
  const col = n => n <= 0 ? '#8a8a8a' : n < 20 ? '#ff3b30' : n <= 50 ? '#ffcc00' : '#34d058';
  const draw = (n, ox = 0, sticker = false) => {
    x.save(); x.translate(ox, 0);
    // dunkle Unterlage für Lesbarkeit
    x.fillStyle = 'rgba(0,0,0,0.38)'; x.beginPath(); x.roundRect(6, 14, 372, 100, 30); x.fill();
    // Batterie
    x.lineWidth = 8; x.strokeStyle = n <= 0 ? '#bbbbbb' : '#ffffff'; x.beginPath(); x.roundRect(22, 34, 124, 60, 14); x.stroke();
    x.fillStyle = x.strokeStyle; x.beginPath(); x.roundRect(146, 50, 12, 28, 4); x.fill();
    if (n > 0) { x.fillStyle = col(n); const wv = Math.max(10, 108 * Math.min(1, n / 100)); x.beginPath(); x.roundRect(30, 42, wv, 44, 8); x.fill(); }
    x.font = 'bold 74px Poppins, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,0.85)';
    const s = `${n}%`; x.strokeText(s, 174, 68); x.fillStyle = n <= 0 ? '#c8c8c8' : (sticker ? '#ffffff' : '#ffffff'); x.fillText(s, 174, 68);
    if (sticker) { // Glanz + dicker Rand -> "Aufkleber"
      x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 5; x.beginPath(); x.roundRect(8, 16, 368, 96, 28); x.stroke();
      const g = x.createLinearGradient(0, 0, 384, 128); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.28)'); g.addColorStop(0.6, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.roundRect(8, 16, 368, 96, 28); x.fill();
    }
    x.restore();
  };
  if (o.sticker) {
    const p = o.peel ?? 0;
    if (p > 0) draw(o.real ?? 2);
    if (p < 1) {
      // Aufkleber nur unterhalb der Abziehlinie (Linie läuft von rechts oben nach links unten)
      const L = p * 560; x.save(); x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.max(0, 384 - L), 0); x.lineTo(Math.max(0, 384 - L) - 128, 128 + 0); x.lineTo(0, 128); x.closePath();
      if (L < 384 + 128) { x.clip(); } draw(v, 0, true); x.restore();
      if (p > 0.02) { // umgeklappte Ecke (Rückseite)
        const a = Math.max(0, 384 - L); x.fillStyle = '#e8e4da'; x.strokeStyle = 'rgba(0,0,0,0.35)'; x.lineWidth = 3;
        x.beginPath(); x.moveTo(a, 0); x.lineTo(a - 128, 128); x.lineTo(a - 128 + Math.min(L, 90) * 0.7, 128 - Math.min(L, 90) * 0.9); x.lineTo(a + Math.min(L, 90) * 0.5, Math.min(L, 90) * 0.2); x.closePath(); x.fill(); x.stroke();
      }
    }
  } else draw(v);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; batCache.set(key, t); return t;
}
export function addBattery(av, v) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: batteryTex(v), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  sp.scale.set(0.96, 0.32, 1); sp.position.set(0, 2.42, 0); sp.renderOrder = 10; av.add(sp); av.userData.bat = sp; av.userData.batState = { v };
  return sp;
}
/** Akku setzen: v, Pop-Zeitpunkt (tc), Blinken bei 1 %, Aufkleber */
export function setBattery(av, t, v, o = {}) {
  const sp = av.userData.bat; if (!sp) return;
  sp.material.map = batteryTex(v, o);
  const tc = o.tc ?? -99; const d = t - tc; const pop = d >= 0 && d < 0.6 ? 1 + 0.28 * Math.exp(-7 * d) * Math.cos(d * 18) : 1;
  const s = (o.scale ?? 1) * pop; sp.scale.set(0.96 * s, 0.32 * s, 1);
  sp.material.opacity = (v === 1 && !o.sticker) ? 0.55 + 0.45 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2)) : 1;
  sp.visible = o.visible ?? true;
}

// ---------- Welt bauen ----------
export function buildWorld(scene) {
  const M_ = mats(); const W = { houses: [], lamps: [], extras: [], audience: [] };
  const town = new THREE.Group(); scene.add(town);
  // Boden + Platz
  const gr = mesh(new THREE.PlaneGeometry(260, 260), M_.cobble); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; town.add(gr);
  const pl = mesh(new THREE.CircleGeometry(13, 48), M_.plaza); pl.rotation.x = -Math.PI / 2; pl.position.y = 0.07; pl.castShadow = false; town.add(pl);
  // Brunnen
  town.add(mesh(new THREE.CylinderGeometry(2.6, 2.75, 0.7, 16), M_.stone, 0, 0.35, 0));
  town.add(mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.1, 16), M_.water, 0, 0.62, 0));
  town.add(mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.8, 8), M_.stone, 0, 1.4, 0));
  town.add(mesh(new THREE.CylinderGeometry(1.0, 0.85, 0.25, 12), M_.stone, 0, 2.35, 0));
  town.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 12), M_.water, 0, 2.47, 0));
  town.add(mesh(new THREE.SphereGeometry(0.28, 8, 6), M_.stone, 0, 2.75, 0));
  const wm = new THREE.MeshStandardMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10, rr = 0.95 + u * 1.1; pts.push(V(Math.cos(a) * rr, 2.4 + 0.25 * Math.sin(u * 2) - 1.75 * u * u, Math.sin(a) * rr)); } const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.03, 4), wm); tb.userData.dynamic = true; town.add(tb); }

  // Häuserreihen: hinten (z=-18, Lücke für die Gasse bei x 3..9), links (x=-17), rechts (x=17), vorne (z=19)
  const addHouse = (o, x, z, ry) => { const h = house(o); h.position.set(x, 0, z); h.rotation.y = ry; town.add(h); h.updateMatrixWorld(true);
    const door = h.userData.door.clone().applyMatrix4(h.matrixWorld), roofPt = h.userData.roofPt.clone().applyMatrix4(h.matrixWorld); W.houses.push({ g: h, door, roofPt, H: h.userData.H }); return h; };
  let seed = 1;
  [[-14.5, 7], [-8.5, 5], [-3, 6], [1.5, 3], [11.5, 5], [16, 4]].forEach(([x, w]) => addHouse({ w, d: 9, floors: 2 + (seed % 2), seed: seed++, back: true, sides: true }, x, -18 - 4.5, 0));
  [[-10, 7], [-3, 7], [10, 6]].forEach(([z, w]) => addHouse({ w, d: 9, floors: 2 + (seed % 2), seed: seed++ }, -21.5, z, Math.PI / 2));
  // Finns Haus (links, hellblau, gelbe Tür)
  W.finnHouse = addHouse({ w: 6.5, d: 9, floors: 2, seed: 99, mat: M_.finn, doorMat: M_.finnDoor }, -21.5, 3.5, Math.PI / 2); W.finnDoor = W.houses[W.houses.length - 1].door;
  [[-10, 7], [-3, 6], [3.5, 7], [10, 6]].forEach(([z, w], i) => { addHouse({ w, d: 9, floors: 2 + (seed % 2), seed: seed++ }, 21.5, z, -Math.PI / 2); if (i === 1) W.morgenDoor = W.houses[W.houses.length - 1].door; });
  [[-12, 7], [-5, 7], [2, 7], [9, 7], [15, 5]].forEach(([x, w]) => addHouse({ w, d: 9, floors: 2 + (seed % 2), seed: seed++ }, x, 19 + 4.5, Math.PI));
  // Gasse: Mülltonnen, Fahrrad, Laterne
  const bin = (x, z, c) => { town.add(mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.9, 10), M({ color: c, roughness: 0.6 }), x, 0.45, z)); town.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 10), M({ color: c, roughness: 0.6 }), x, 0.94, z)); };
  bin(3.8, -20.5, 0x2a6a3a); bin(3.9, -21.5, 0x3a3a3a); bin(8.2, -25.5, 0x2a4a8a);
  { const b = new THREE.Group(); b.position.set(8.3, 0, -20); b.rotation.y = 1.4; town.add(b); [-0.5, 0.5].forEach(z => { const wh = mesh(new THREE.TorusGeometry(0.33, 0.04, 6, 16), M_.dark, 0, 0.36, z); b.add(wh); }); b.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 1.0), M_.red, 0, 0.62, 0)); b.add(mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), M_.red, 0, 0.6, 0.4)); }
  lamp(town, 3.6, -24, W.lamps); lamp(town, 8.4, -17.5, W.lamps);
  // Turm-Platz: Häuser um den Kirchturm
  [[-6, 7], [18, 7]].forEach(([x, w]) => addHouse({ w, d: 9, floors: 3, seed: seed++, sides: true }, x, -36, 0));
  [[-4, 8], [6, 8], [16, 8]].forEach(([x, w]) => addHouse({ w, d: 9, floors: 3, seed: seed++ }, x, -54, 0));

  // Kirchturm
  const tw = new THREE.Group(); tw.position.copy(TOWER); town.add(tw);
  tw.add(mesh(boxUV(6, 26, 6, 4), M_.towerWall, 0, 13, 0));
  tw.add(mesh(boxUV(6.4, 1.2, 6.4, 2), M_.stone, 0, 0.6, 0));
  [8.5, 15, 22].forEach(y => tw.add(mesh(new THREE.BoxGeometry(6.4, 0.35, 6.4), M_.trim, 0, y, 0)));
  for (const sd of [0, 1, 2, 3]) { const g = new THREE.Group(); g.rotation.y = sd * Math.PI / 2; tw.add(g); g.add(mesh(new THREE.BoxGeometry(1.4, 2.6, 0.2), M_.dark, 0, 24, 3.02)); }
  const sp = mesh(new THREE.ConeGeometry(4.6, 11, 4), M({ color: 0x4f7f78, roughness: 0.6 }), 0, 31.5, 0); sp.rotation.y = Math.PI / 4; tw.add(sp);
  tw.add(mesh(new THREE.BoxGeometry(2.2, 3.6, 0.3), M_.door, 0, 1.8, 3.05));
  // Turmuhr / Auge (dynamisch)
  const eye = new THREE.Group(); eye.position.copy(CLOCK); eye.userData.dynamic = true; town.add(eye);
  eye.add(mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.25, 32), M_.trim, 0, 0, -0.05)).rotation.x = Math.PI / 2;
  const ball = new THREE.Group(); eye.add(ball); ball.position.z = -0.35;
  const sclera = new THREE.Mesh(new THREE.SphereGeometry(1.75, 32, 20), new THREE.MeshStandardMaterial({ color: 0xf4f0ea, roughness: 0.35, emissive: 0x6a5a40, emissiveIntensity: 0.25 })); ball.add(sclera);
  const irisM = new THREE.MeshStandardMaterial({ color: 0xffc020, emissive: 0xffb000, emissiveIntensity: 1.8, roughness: 0.3 });
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), irisM); iris.position.z = 1.73; ball.add(iris);
  const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), new THREE.MeshBasicMaterial({ color: 0x050505 })); pupil.position.z = 1.745; ball.add(pupil);
  // Zifferblatt-Hälften (Lider), drehen nach oben/unten auf
  const dialTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#f7f2e6'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.strokeStyle = '#2a2a2a'; x.lineWidth = 14; x.stroke();
    x.fillStyle = '#2a2a2a'; x.font = 'bold 54px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i / 12 * Math.PI * 2; x.fillText(s, 256 + Math.sin(a) * 196, 256 - Math.cos(a) * 196); });
    x.lineCap = 'round'; x.lineWidth = 16; x.beginPath(); x.moveTo(256, 256); x.lineTo(256, 110); x.stroke(); x.lineWidth = 20; x.beginPath(); x.moveTo(256, 256); x.lineTo(350, 300); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  // Lider: zwei Zifferblatt-Hälften, links/rechts angeschlagen, schwingen wie Türen nach vorne auf
  const lids = [0, 1].map(k => { const sg = k ? 1 : -1; const piv = new THREE.Group(); piv.position.set(sg * 1.95, 0, 0.16); eye.add(piv);
    const geo = new THREE.CircleGeometry(1.95, 32, k ? -Math.PI / 2 : Math.PI / 2, Math.PI); const lm = new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.6, side: THREE.DoubleSide });
    const l = new THREE.Mesh(geo, lm); l.position.x = -sg * 1.95; l.castShadow = true; piv.add(l); piv.userData.sg = sg; return piv; });
  const eyeLight = new THREE.PointLight(0xffc040, 0, 45, 1.4); eyeLight.position.set(0, 0, 2.5); eye.add(eyeLight);
  W.eye = { group: eye, lids, ball, irisM, light: eyeLight };

  // Kabel-Netz
  W.cables = { aerial: cableMat(PAL.cable), ground: cableMat(PAL.cable), roots: cableMat(PAL.cable) };
  const aerial = new THREE.Group(), groundC = new THREE.Group(), roots = new THREE.Group(); town.add(aerial, groundC, roots);
  const tb = TOWER.clone().add(V(0, 0.08, 3.2)); // Turmfuß vorne
  const r = rng(77);
  W.houses.forEach((h, i) => {
    // Luftkabel: Dach -> Turm (oberes Drittel), leicht durchhängend
    const a = h.roofPt.clone(), b = TOWER.clone().add(V((r() - 0.5) * 4, 14 + r() * 6, 3.0));
    const mid = a.clone().lerp(b, 0.5); mid.y -= 1.6 + r() * 1.2;
    aerial.add(tube([a, a.clone().lerp(mid, 0.5).add(V(0, -0.5, 0)), mid, mid.clone().lerp(b, 0.5), b], 0.045, W.cables.aerial, 30));
  });
  // Bodenkabel: von Finns Haus über den Platz in die Gasse bis zum Turm (+ zwei weitere Häuser)
  const tail = [V(5.6, 0, -14), V(5.9, 0, -20), V(6.1, 0, -26), V(6.0, 0, -30), tb.clone()];
  const routes = [[W.finnDoor, V(-12, 0, 1.5), V(-4, 0, -3.5), V(2, 0, -9)], [V(-17, 0, -10), V(-12, 0, -11.8), V(-2, 0, -12.6)], [W.morgenDoor, V(12, 0, -8), V(8, 0, -12)], [V(-8.5, 0, -18), V(-2, 0, -16.2)]];
  routes.forEach((rt, i) => groundC.add(tube(rt.concat(tail.map(q => q.clone().add(V((i - 1.5) * 0.18, 0, 0)))).map(q => V(q.x, 0.1, q.z)), 0.07, W.cables.ground, 90)));
  // Wurzeln um den Turmfuß
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 1.6 - Math.PI * 1.3 + (r() - 0.5) * 0.1; const len = 4 + r() * 11; const base = TOWER.clone().add(V(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1));
    const dir = V(Math.cos(a), 0, Math.sin(a)); const side = V(-dir.z, 0, dir.x);
    const pts = []; for (let k = 0; k <= 5; k++) { const u = k / 5; pts.push(base.clone().addScaledVector(dir, u * len).addScaledVector(side, Math.sin(u * 3 + i) * 0.6).add(V(0, 0.06 + 0.25 * Math.sin(u * Math.PI) * (1 - u) + (k === 0 ? 0.9 + r() * 1.5 : 0), 0))); }
    // u: Turm ist Ende -> Punkte umdrehen
    roots.add(tube(pts.reverse(), 0.05 + r() * 0.07, W.cables.roots, 24));
  }
  // Kabel an der Turmwand hoch (Adern)
  for (let i = 0; i < 7; i++) { const x = -2.4 + i * 0.8 + (r() - 0.5) * 0.2; const pts = []; for (let k = 0; k <= 8; k++) pts.push(TOWER.clone().add(V(x + Math.sin(k * 1.3 + i) * 0.25, 0.5 + k * 2.0, 3.06))); pts[8].copy(CLOCK).add(V(x * 0.4, -1.4, 0)); roots.add(tube(pts, 0.06, W.cables.roots, 30)); }
  W.cableGroups = { aerial, ground: groundC, roots };

  // Ladesäule am Brunnen + Bank
  const ch = new THREE.Group(); ch.position.set(2.9, 0, 3.4); ch.rotation.y = -0.5; town.add(ch);
  ch.add(mesh(new THREE.BoxGeometry(0.7, 1.7, 0.45), M({ color: 0x6a7078, roughness: 0.5, metalness: 0.3 }), 0, 0.85, 0));
  const bolt = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: textTex('⚡', { w: 256, h: 256, bg: '#1d2a3a', color: '#ffd23a', font: 'bold 200px sans-serif' }) })); bolt.position.set(0, 1.25, 0.231); ch.add(bolt);
  ch.add(mesh(new THREE.BoxGeometry(0.76, 0.12, 0.5), M_.trim, 0, 1.76, 0));
  bench(town, 4.2, 4.0, -0.5);
  W.charger = ch;
  // Comedy-Bühne (links hinten), Publikum schaut nach -z
  const st = new THREE.Group(); st.position.set(-8, 0, -9.5); town.add(st);
  st.add(mesh(boxUV(4.6, 0.45, 2.8, 2), M_.wood, 0, 0.225, 0));
  st.add(mesh(new THREE.BoxGeometry(4.8, 3.4, 0.25), M_.red, 0, 1.9, -1.45));
  st.add(mesh(new THREE.BoxGeometry(5.0, 0.3, 0.4), M_.dark, 0, 3.7, -1.4));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshBasicMaterial({ map: textTex('COMEDY', { bg: '#1a1022', color: '#ff5fc8', glow: '#ff5fc8', font: 'bold 92px Poppins, sans-serif' }) })); sign.position.set(0, 4.3, -1.25); st.add(sign);
  st.add(mesh(new THREE.BoxGeometry(2.9, 0.8, 0.12), M_.dark, 0, 4.3, -1.33));
  st.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), M_.metal, 0.5, 1.2, 0.6)); st.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), M_.dark, 0.5, 1.98, 0.6));
  st.add(mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 10), M_.metal, 0.5, 0.47, 0.6));
  W.seats = [];
  [[-5.0, 0], [-3.8, 1]].forEach(([z, row]) => [-9.95, -8.65, -7.35, -6.05].forEach(x => { chair(town, x, z, Math.PI); W.seats.push(V(x, 0, z)); }));
  // Bäume, Laternen, Bänke, Blumen
  [[-11, 7], [11, 8], [-12.5, -12], [12.5, -12], [-6.5, 9.5], [7, -12.8]].forEach(([x, z], i) => tree(town, x, z, 1, 3 + i));
  [[-7.5, 2.5], [7.5, 1.5], [-3.5, -11.5], [10.5, -6], [-12, 11], [12.5, 12]].forEach(([x, z]) => lamp(town, x, z, W.lamps));
  bench(town, -4.2, 10.5, Math.PI); bench(town, 10.5, 0.5, -Math.PI / 2);
  const flowerC = [0xd84a5a, 0xf2c14e, 0xa07ad8, 0xffffff];
  [[-3.6, 4.2], [3.8, -3.8], [-14, -3], [14, 8]].forEach(([a, b], k) => { town.add(mesh(new THREE.CylinderGeometry(0.6, 0.45, 0.6, 8), M_.stone, a, 0.3, b)); for (let q = 0; q < 9; q++) town.add(mesh(new THREE.IcosahedronGeometry(0.16, 0), M({ color: q % 3 ? PAL.leafA : flowerC[(k + q) % 4], flatShading: true }), a + (r() - 0.5) * 0.8, 0.7 + r() * 0.15, b + (r() - 0.5) * 0.8)); });

  // ---------- Kinderzimmer (Nacht) ----------
  const room = new THREE.Group(); room.position.copy(ROOM); scene.add(room);
  const fl = mesh(new THREE.BoxGeometry(4.4, 0.1, 4.4), M_.floor, 0, -0.05, 0); room.add(fl);
  room.add(mesh(new THREE.BoxGeometry(4.6, 0.1, 4.6), M_.wallRoom, 0, 3.05, 0));
  room.add(mesh(new THREE.BoxGeometry(4.6, 3.1, 0.2), M_.wallRoom, 0, 1.5, -2.3));        // hinten
  room.add(mesh(new THREE.BoxGeometry(0.2, 3.1, 4.6), M_.wallRoom, 2.3, 1.5, 0));         // rechts
  room.add(mesh(new THREE.BoxGeometry(4.6, 3.1, 0.2), M_.wallRoom, 0, 1.5, 2.3));         // vorne
  // linke Wand mit Fenster (Öffnung z -0.6..0.6, y 1.1..2.3)
  room.add(mesh(new THREE.BoxGeometry(0.2, 3.1, 1.7), M_.wallRoom, -2.3, 1.5, -1.45)); room.add(mesh(new THREE.BoxGeometry(0.2, 3.1, 1.7), M_.wallRoom, -2.3, 1.5, 1.45));
  room.add(mesh(new THREE.BoxGeometry(0.2, 1.1, 1.2), M_.wallRoom, -2.3, 0.55, 0)); room.add(mesh(new THREE.BoxGeometry(0.2, 0.8, 1.2), M_.wallRoom, -2.3, 2.7, 0));
  room.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 1.25), M_.trim, -2.24, 1.7, 0)); room.add(mesh(new THREE.BoxGeometry(0.12, 1.25, 0.08), M_.trim, -2.24, 1.7, 0));
  room.add(mesh(new THREE.BoxGeometry(0.3, 0.08, 1.4), M_.trim, -2.15, 1.06, 0));
  // Nachthimmel draußen + Mond + Sterne
  const nightBg = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), new THREE.MeshBasicMaterial({ color: 0x0d1838 })); nightBg.position.set(-8, 2, 0); nightBg.rotation.y = Math.PI / 2; room.add(nightBg);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: 0xfff6d8 })); moon.position.set(-7.9, 3.0, -0.6); moon.rotation.y = Math.PI / 2; room.add(moon);
  for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.03 + r() * 0.03, 5), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.set(-7.95, 0.5 + r() * 5, -5 + r() * 10); s.rotation.y = Math.PI / 2; room.add(s); }
  // Gardinen
  [-0.85, 0.85].forEach(z => room.add(mesh(new THREE.BoxGeometry(0.08, 1.7, 0.45), M({ color: 0xf2f0f8 }), -2.12, 1.75, z)));
  // Bett an der rechten Wand: x 0.4..2.15, z -2.15..0.25 (Kopfende hinten)
  room.add(mesh(new THREE.BoxGeometry(1.75, 0.32, 2.4), M_.wood, 1.28, 0.16, -0.95));
  room.add(mesh(new THREE.BoxGeometry(1.7, 0.22, 2.3), M_.white, 1.28, 0.43, -0.95));
  room.add(mesh(new THREE.BoxGeometry(1.8, 1.1, 0.12), M_.wood, 1.28, 0.55, -2.17));
  room.add(mesh(new THREE.BoxGeometry(0.9, 0.16, 0.45), M_.white, 1.28, 0.62, -1.82));       // Kissen
  const blanket = mesh(new THREE.BoxGeometry(1.74, 0.14, 1.5), M_.yellowBlanket, 1.28, 0.62, -0.42); blanket.userData.dynamic = true; room.add(blanket); W.blanket = blanket;
  // Teddy
  const ted = new THREE.Group(); ted.position.set(1.85, 0.6, -1.85); room.add(ted); const tm = M({ color: 0x9a6a3a });
  ted.add(mesh(new THREE.BoxGeometry(0.28, 0.3, 0.2), tm, 0, 0.15, 0)); ted.add(mesh(new THREE.BoxGeometry(0.24, 0.22, 0.2), tm, 0, 0.42, 0)); [-0.1, 0.1].forEach(x => ted.add(mesh(new THREE.BoxGeometry(0.08, 0.08, 0.06), tm, x, 0.56, 0)));
  // Nachttisch + Lampe
  room.add(mesh(new THREE.BoxGeometry(0.55, 0.55, 0.5), M_.wood, -0.05, 0.275, -1.95));
  room.add(mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.3, 8), M_.metal, -0.05, 0.7, -1.95));
  room.add(mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.22, 10), M({ color: 0xfff0d0, emissive: 0xffb060, emissiveIntensity: 1.4 }), -0.05, 0.92, -1.95));
  W.roomLamp = new THREE.PointLight(0xffb070, 0, 7, 1.5); W.roomLamp.position.set(ROOM.x - 0.05, 1.2, ROOM.z - 1.7); scene.add(W.roomLamp);
  W.roomMoon = new THREE.SpotLight(0x9db4ff, 0, 14, 0.5, 0.6, 1); W.roomMoon.position.set(ROOM.x - 5, 3.2, ROOM.z - 0.3); W.roomMoon.target.position.set(ROOM.x + 0.8, 0.4, ROOM.z - 0.6); scene.add(W.roomMoon, W.roomMoon.target);
  // Poster Rakete
  const pst = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), new THREE.MeshStandardMaterial({ map: textTex('🚀', { w: 256, h: 352, bg: '#203a6a', color: '#fff', font: '200px sans-serif' }) })); pst.position.set(-0.9, 1.8, -2.19); room.add(pst);
  // Bodenluke (öffnet sich in Szene 10)
  const hatchHole = mesh(new THREE.BoxGeometry(0.9, 0.02, 0.9), new THREE.MeshBasicMaterial({ color: 0x050505 }), -0.9, 0.012, 1.1); room.add(hatchHole);
  const hatch = new THREE.Group(); hatch.position.set(-1.35, 0.03, 1.1); hatch.userData.dynamic = true; room.add(hatch);
  hatch.add(mesh(new THREE.BoxGeometry(0.9, 0.05, 0.9), M_.door, 0.45, 0, 0)); hatch.add(mesh(new THREE.BoxGeometry(0.2, 0.04, 0.05), M_.metal, 0.75, 0.04, 0));
  W.hatch = hatch;
  // Kabel im Zimmer: Steckdose -> Boden-Luke (statisch, dezent)
  W.roomCable = { mat: cableMat(PAL.cable) };
  room.add(tube([V(2.18, 0.3, 0.9), V(1.6, 0.04, 1.0), V(0.4, 0.04, 1.3), V(-0.6, 0.04, 1.15), V(-0.9, -0.5, 1.1)], 0.045, W.roomCable.mat, 30));
  room.add(mesh(new THREE.BoxGeometry(0.06, 0.18, 0.14), M_.white, 2.19, 0.3, 0.9));
  bakeStatic(room);

  // ---------- Turm innen ----------
  const tin = new THREE.Group(); tin.position.copy(TIN); scene.add(tin);
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 13, 24, 1, true), M_.towerIn); cyl.material = M_.towerIn.clone(); cyl.material.side = THREE.BackSide; cyl.position.y = 6.5; cyl.receiveShadow = true; tin.add(cyl);
  tin.add(mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.2, 24), M_.towerIn, 0, -0.1, 0));
  // Wendeltreppe: 40 Stufen bis 10 m
  W.stairY = (k) => k * 0.25;
  for (let k = 0; k < 40; k++) { const a = k * 0.32; const s = mesh(new THREE.BoxGeometry(2.3, 0.18, 0.8), M_.stone, Math.cos(a) * 2.15, W.stairY(k), Math.sin(a) * 2.15); s.rotation.y = -a; tin.add(s); }
  // obere Plattform mit Wand-Steckdose
  tin.add(mesh(new THREE.CylinderGeometry(3.38, 3.38, 0.25, 24, 1, false, 0, Math.PI * 1.25), M_.wood, 0, 10.1, 0));
  const plate = mesh(new THREE.BoxGeometry(2.2, 2.4, 0.3), M({ color: 0xe8e4da, roughness: 0.4 }), 0, 11.6, -3.25); tin.add(plate);
  [-0.45, 0.45].forEach(x => tin.add(mesh(new THREE.BoxGeometry(0.28, 0.6, 0.1), M_.dark, x, 11.6, -3.08)));
  // Kabeladern an der Wand
  W.cables.inner = cableMat(PAL.cable);
  for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (i - 11) * 0.22; const pts = []; for (let k = 0; k <= 8; k++) { const y = k * 1.5; pts.push(V(Math.cos(a + Math.sin(k + i) * 0.05) * 3.3, y, Math.sin(a + Math.sin(k + i) * 0.05) * 3.3)); } pts.push(V((i - 11) * 0.06, 11.6, -3.0)); tin.add(tube(pts, 0.07, W.cables.inner, 40)); }
  // riesiger Stecker (dynamisch)
  const plug = new THREE.Group(); plug.position.set(TIN.x, TIN.y + 11.6, TIN.z - 2.6); plug.userData.dynamic = true; scene.add(plug);
  plug.add(mesh(new THREE.BoxGeometry(1.7, 1.9, 1.1), M({ color: 0x5a5a66, roughness: 0.35 }), 0, 0, 0.2));
  [-0.45, 0.45].forEach(x => plug.add(mesh(new THREE.BoxGeometry(0.16, 0.42, 0.9), M({ color: 0xc8c8c8, metalness: 0.9, roughness: 0.3 }), x, 0, -0.6)));
  plug.add(tube([V(0, 0, 0.8), V(0, -0.3, 1.6), V(0.2, -1.2, 2.2), V(0.4, -2.0, 2.4)], 0.18, W.cables.inner, 20));
  W.plug = plug;
  W.towerLights = [0, 1, 2].map(i => { const l = new THREE.PointLight(0xffc040, 0, 11, 1.2); l.position.set(TIN.x + Math.cos(i * 2.1) * 2.2, TIN.y + 2 + i * 4, TIN.z + Math.sin(i * 2.1) * 2.2); scene.add(l); return l; });
  W.plugLight = new THREE.PointLight(0xffd060, 0, 7, 1.5); W.plugLight.position.set(TIN.x, TIN.y + 12.3, TIN.z - 1.2); scene.add(W.plugLight);
  bakeStatic(tin);

  // Laternenlichter (nur nachts)
  W.lampLights = W.lamps.filter(p => p.z < -14 || Math.abs(p.x) < 9).slice(0, 4).map(p => { const l = new THREE.PointLight(0xffc070, 0, 12, 1.5); l.position.copy(p); scene.add(l); return l; });

  bakeStatic(town);

  // ---------- Besetzung ----------
  const make = (spec, v) => { const a = createAvatar(spec); addBattery(a, v); scene.add(a); return a; };
  W.finn = make(CAST.finn, 1); W.mama = make(CAST.mama, 100); W.bernd = make(CAST.bernd, 12);
  W.komiker = make(CAST.komiker, 100); W.morgen = make(CAST.morgen, 100); W.witz = make(CAST.witz, 72);
  // Finn im Bett: eigener Hüft-Pivot (Liegen <-> Sitzen) – eigene Instanz derselben Spec
  W.finnBedPivot = new THREE.Group(); scene.add(W.finnBedPivot); W.finnBed = createAvatar(CAST.finn); addBattery(W.finnBed, 1); W.finnBed.position.y = -0.72; W.finnBedPivot.add(W.finnBed);
  W.audience = [0, 1, 2, 3, 4, 5, 6].map(i => make(extraSpec(i), [62, 48, 55, 71, 39, 58, 44][i]));
  W.extras = [0, 1, 2, 3, 4, 5, 6, 7].map(i => make(extraSpec(i + 10), [87, 64, 92, 53, 78, 69, 81, 58][i]));
  // Zzz über Bernd
  W.zzz = new THREE.Sprite(new THREE.SpriteMaterial({ map: textTex('Zzz', { w: 256, h: 128, color: '#ffffff', stroke: '#2a3a6a', font: 'bold 90px Poppins, sans-serif' }), transparent: true, depthWrite: false, fog: false }));
  W.zzz.scale.set(0.7, 0.35, 1); scene.add(W.zzz);
  // Taube auf Bernds Kopf
  W.pigeon = new THREE.Group(); scene.add(W.pigeon);
  { const pm = M({ color: 0x8e9099, flatShading: true }); const b = mesh(new THREE.IcosahedronGeometry(0.13, 0), pm); b.scale.set(1, 0.85, 1.5); W.pigeon.add(b); W.pigeon.add(mesh(new THREE.IcosahedronGeometry(0.08, 0), pm, 0, 0.12, 0.14)); W.pigeon.add(mesh(new THREE.ConeGeometry(0.03, 0.08, 4), M({ color: 0xe0a030 }), 0, 0.11, 0.24)).rotation.x = Math.PI / 2; }
  // Dynamische Saug-Kabel (Szene 12): werden pro Frame neu gebaut
  W.suck = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), W.cables.roots); m.castShadow = true; scene.add(m); return m; });
  // Bett-Kabel Mama -> Finn (pro Frame neu)
  W.bedCable = new THREE.Mesh(new THREE.BufferGeometry(), W.roomCable.mat); W.bedCable.castShadow = true; scene.add(W.bedCable);
  // Tauben auf dem Platz
  W.pigeons = []; { const pm = M({ color: 0x8e9099, flatShading: true }); for (let k = 0; k < 7; k++) { const p = mesh(new THREE.IcosahedronGeometry(0.11, 0), pm, 1.5 + r() * 3, 0.12, 5 + r() * 2.5); p.scale.set(1, 0.8, 1.5); p.rotation.y = r() * 6; scene.add(p); W.pigeons.push(p); } }
  return W;
}

/** Tube neu bauen (für dynamische Kabel) */
export function setTube(m, pts, r = 0.07, seg = 40) { m.geometry.dispose(); const cv = new THREE.CatmullRomCurve3(pts); m.geometry = new THREE.TubeGeometry(cv, seg, r, 6, false); const L = cv.getLength(); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / 2.2); }
