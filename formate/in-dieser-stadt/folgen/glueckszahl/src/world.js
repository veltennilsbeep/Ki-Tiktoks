// Welt der Glückszahl-Folge: moderne Innenstadt „Glücksstadt“ (eigene Stadt, nicht die Altstadt der letzten Folgen)
// Wahrzeichen: Riesenrad hinter der Nordzeile + goldenes Kleeblatt im Brunnen. Farbwelt: helle Neubauten, Pastell, Glas.
// Orte: Platz um (0,0,0) · Omas Küche bei KITCHEN (x = 300) · Krankenhaus-Rückblende bei HOSP (x = 400)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PAL } from './art.js';
import { M, mesh, rng, boxUV, pbrW } from './assets.js';
import { createAvatar } from './avatar.js';
import { CAST, LUCK, extraSpec, extraLuck } from './cast.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const PLAZA_Y = 0.15;                     // Oberkante Platz
export const ROAD_Y = 0.05;                      // Oberkante Straße
export const Z0 = -1.0;                          // Linie, auf der das Rad rollt
export const STAGE = V(-12, 0, Z0);              // Bühne Glücksrad (Mitte)
export const STAGE_Y = 0.85;                     // Bühnenoberkante
export const WHEEL_R = 1.5;
export const WHEEL_C = V(-12, STAGE_Y + 0.3 + WHEEL_R, Z0);
export const GULLY = V(-1.0, PLAZA_Y, Z0);
export const FOUNT = V(7.5, 0, Z0);              // Brunnenmitte (Becken 7 x 5)
export const FW = 7.0, FD = 5.0, F_RIM = 0.6, F_WATER = 0.48;
export const KITCHEN = V(300, 0, 0);
export const HOSP = V(400, 0, 0);
export const BAKERY_TABLE = V(-3.2, PLAZA_Y, -15.9);
export const PUDDLE = V(3.6, PLAZA_Y, 6.6);
export const OMA_HOUSE = V(-24.6, 0, 5.0);        // Front der Oma-Hauses (nach +x)

let MAT;
function mats() {
  if (MAT) return MAT;
  MAT = {
    facades: [pbrW('plasterW', 2.4, { color: 0xf6f4ee }), pbrW('plasterP', 2.6, { color: 0xf2dcc0 }), pbrW('concrete', 2.6, { color: 0xd8dade }),
      pbrW('plasterW', 2.4, { color: 0xcfe2ec }), pbrW('brick', 1.6, { color: 0xffffff }), pbrW('plasterP', 2.6, { color: 0xf4c8b8 }), pbrW('plasterW', 2.4, { color: 0xf2e4a8 }),
      pbrW('concrete', 2.6, { color: 0xb8bcc4 }), pbrW('plasterW', 2.4, { color: 0xd8ecd8 }), pbrW('brick', 1.6, { color: 0xe0d0c8 })],
    oldHouse: pbrW('plasterP', 2.4, { color: 0xf0dca8 }),
    trim: M({ color: 0xf4f2ee, roughness: 0.5 }), frame: M({ color: 0x3a3e44, roughness: 0.45, metalness: 0.4 }), frameW: M({ color: 0xf0f0f0, roughness: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x8fc4ea, roughness: 0.05, metalness: 0.1, envMapIntensity: 1.4, clearcoat: 1 }),
    glassShop: new THREE.MeshPhysicalMaterial({ color: 0xb8dcf4, roughness: 0.06, metalness: 0.05, envMapIntensity: 1.2, clearcoat: 1, emissive: 0x405060, emissiveIntensity: 0.25 }),
    glassTower: new THREE.MeshPhysicalMaterial({ color: 0x7ab0de, roughness: 0.08, metalness: 0.3, envMapIntensity: 1.6 }),
    stone: pbrW('stoneP', 1.6, { color: 0xd8d0c4 }), granite: pbrW('graniteP', 1.2, { color: 0xeae4dc }),
    roof: pbrW('roofP', 2.2, { color: 0xffffff }), roofFlat: M({ color: 0x8a8c90, roughness: 0.95 }),
    door: pbrW('darkWoodP', 1.2, { color: 0xb08060 }), wood: pbrW('planksP', 1.4, { color: 0xe0c0a0 }), oak: pbrW('oakP', 1.6, { color: 0xffffff }),
    metal: pbrW('metalP', 1.0, { color: 0x4a4e54, metal: 1, env: 1.0 }), steel: M({ color: 0xb8bcc2, metalness: 0.8, roughness: 0.35 }),
    lantern: M({ color: 0xfffaf0, emissive: 0xfff0d0, emissiveIntensity: 0.5 }),
    ground: pbrW('pavers', 2.4, { color: 0xd8d4cc }), plaza: pbrW('graniteP', 2.0, { color: 0xfff6ea }), plaza2: pbrW('herringP', 1.6, { color: 0xf2e8dc }),
    asphalt: pbrW('concrete', 3.0, { color: 0x5a5d62, normal: 0.5 }), kerb: pbrW('stoneP', 1.2, { color: 0xc8c4bc }),
    paint: M({ color: 0xf4f4f0, roughness: 0.7 }), rail: M({ color: 0x8a8e94, metalness: 0.9, roughness: 0.3 }),
    leaves: PAL.leaves.map(c => M({ color: c, flatShading: true, roughness: 0.7 })), bark: M({ color: PAL.bark }),
    water: new THREE.MeshPhysicalMaterial({ color: 0x3f9fd0, roughness: 0.05, metalness: 0, envMapIntensity: 1.4, clearcoat: 1, transparent: true, opacity: 0.86 }),
    white: M({ color: 0xf4f4f4, roughness: 0.6 }), dark: M({ color: 0x2a2a30, roughness: 0.6 }), black: M({ color: 0x101012, roughness: 0.5 }),
    gold: M({ color: 0xe8b840, metalness: 0.85, roughness: 0.28, envMapIntensity: 1.3 }), red: M({ color: 0xd8342a, roughness: 0.5 }),
    soil: M({ color: 0x5a4030, roughness: 1 }), grass: M({ color: 0x6ab844, roughness: 0.9 }),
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
export function textTex(text, { w = 512, h = 128, bg = null, color = '#fff', font = 'bold 84px Poppins, sans-serif', stroke = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
  const lines = String(text).split('\n'); const lh = h / lines.length;
  lines.forEach((l, i) => { if (stroke) { x.lineWidth = 12; x.lineJoin = 'round'; x.strokeStyle = stroke; x.strokeText(l, w / 2, lh * (i + 0.5) + 4); } x.fillStyle = color; x.fillText(l, w / 2, lh * (i + 0.5) + 4); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const signMat = (text, o) => new THREE.MeshStandardMaterial({ map: textTex(text, o), roughness: 0.55 });
function stripeTex(a, b, n = 16) { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'); for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * 256 / n, 0, 256 / n + 1, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ---------- Glückszahl-Anzeige ----------
const luckCache = new Map();
function clover(x, cx, cy, s, state) {
  // state: norm | high | spent | zero | bloom
  const col = state === 'spent' ? '#8a6a3a' : state === 'zero' ? '#a8b4a4' : state === 'bloom' ? '#3cff5a' : '#36c84a';
  const dark = state === 'spent' ? '#5a4220' : state === 'zero' ? '#7a8478' : '#1c7a2a';
  x.save(); x.translate(cx, cy);
  if (state === 'zero') {   // geschlossene Knospe
    x.fillStyle = col; x.strokeStyle = dark; x.lineWidth = 5; x.beginPath(); x.ellipse(0, -6, s * 0.32, s * 0.5, 0, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(0, -6 - s * 0.45); x.lineTo(0, -6 + s * 0.4); x.stroke();
    x.strokeStyle = '#6a7a62'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, s * 0.42); x.quadraticCurveTo(6, s * 0.75, -4, s * 0.95); x.stroke();
  } else {
    if (state === 'bloom') { const g = x.createRadialGradient(0, 0, 4, 0, 0, s * 1.4); g.addColorStop(0, 'rgba(120,255,140,0.8)'); g.addColorStop(1, 'rgba(120,255,140,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, s * 1.4, 0, 7); x.fill(); }
    const leaves = state === 'spent' ? [0, 1, 2] : [0, 1, 2, 3];
    leaves.forEach(i => { x.save(); x.rotate(i * Math.PI / 2 + Math.PI / 4 + (state === 'spent' ? 0.25 * (i - 1) : 0)); if (state === 'spent') x.scale(0.82, 0.7);
      x.fillStyle = col; x.strokeStyle = dark; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 0);
      x.bezierCurveTo(-s * 0.55, -s * 0.15, -s * 0.5, -s * 0.75, -s * 0.12, -s * 0.62); x.quadraticCurveTo(0, -s * 0.5, 0, -s * 0.55);
      x.quadraticCurveTo(0, -s * 0.5, s * 0.12, -s * 0.62); x.bezierCurveTo(s * 0.5, -s * 0.75, s * 0.55, -s * 0.15, 0, 0); x.fill(); x.stroke(); x.restore(); });
    x.strokeStyle = dark; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(s * 0.15, s * 0.5, s * 0.05, s * 0.8); x.stroke();
  }
  x.restore();
}
export function luckTex(n, state) {
  const key = n + '|' + state; if (luckCache.has(key)) return luckCache.get(key);
  const c = document.createElement('canvas'); c.width = 640; c.height = 256; const x = c.getContext('2d');
  const txt = String(n); x.font = 'bold 168px Poppins, sans-serif'; const tw = x.measureText(txt).width; const total = 150 + 18 + tw; const x0 = 320 - total / 2;
  clover(x, x0 + 75, 122, 120, state);
  x.textAlign = 'left'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (state === 'high' || state === 'bloom') { x.shadowColor = state === 'bloom' ? 'rgba(90,255,110,0.95)' : 'rgba(255,220,90,0.95)'; x.shadowBlur = 34; }
  x.lineWidth = 26; x.strokeStyle = state === 'spent' ? '#3a3a3a' : '#1a1410'; x.strokeText(txt, x0 + 168, 140); x.shadowBlur = 0;
  x.fillStyle = state === 'spent' ? '#9a9a9a' : state === 'zero' ? '#cfd2cf' : state === 'bloom' ? '#7dff7a' : '#ffd23a'; x.fillText(txt, x0 + 168, 140);
  if (state !== 'spent' && state !== 'zero') { const g = x.createLinearGradient(0, 70, 0, 200); g.addColorStop(0, 'rgba(255,255,255,0.45)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillText(txt, x0 + 168, 140); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; luckCache.set(key, t); return t;
}
export const luckState = n => n >= 1000 ? 'spent' : n === 0 ? 'zero' : n >= 900 ? 'high' : 'norm';

// ---------- Bausteine ----------
function gableRoof(w, d, h, mat, over = 0.4) {
  const s = new THREE.Shape(); s.moveTo(-d / 2 - over, 0); s.lineTo(0, h); s.lineTo(d / 2 + over, 0); s.lineTo(-d / 2 - over, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: w + over * 2, bevelEnabled: false }); g.translate(0, 0, -(w + over * 2) / 2);
  const m = new THREE.Mesh(g, mat); m.rotation.y = Math.PI / 2; m.castShadow = m.receiveShadow = true; return m;
}
/** Fenster ohne bündige Flächen: Rahmen aus 4 Leisten (0–12 cm vor der Wand), Glas als Fläche 5 cm vor der Wand, Sprosse 9 cm */
function windowAt(g, x, y, z, rotY = 0, w = 1.2, h = 1.5, frameMat, sill = true) {
  const M_ = mats(); const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = rotY; g.add(p); const fm = frameMat || M_.frame; const b = 0.09;
  p.add(mesh(new THREE.BoxGeometry(w + b * 2, b, 0.12), fm, 0, h / 2 + b / 2, 0.06)); p.add(mesh(new THREE.BoxGeometry(w + b * 2, b, 0.12), fm, 0, -h / 2 - b / 2, 0.06));
  p.add(mesh(new THREE.BoxGeometry(b, h, 0.12), fm, -w / 2 - b / 2, 0, 0.06)); p.add(mesh(new THREE.BoxGeometry(b, h, 0.12), fm, w / 2 + b / 2, 0, 0.06));
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M_.glass); gl.position.z = 0.05; p.add(gl);
  p.add(mesh(new THREE.BoxGeometry(0.05, h, 0.04), fm, 0, 0, 0.09));
  if (sill) p.add(mesh(new THREE.BoxGeometry(w + 0.36, 0.07, 0.26), M_.trim, 0, -h / 2 - b - 0.035, 0.13));
  return p;
}
/** Moderner Block mit Flachdach, Front nach +z (lokal). o: {w,d,floors,seed,mat,shop:{text,bg,fg},balcony,back,sides} */
function block(o) {
  const M_ = mats(); const r = rng(o.seed * 13 + 5); const g = new THREE.Group();
  const fh = 3.2, gf = 4.0, H = gf + (o.floors - 1) * fh, w = o.w, d = o.d;
  const fm = o.mat || M_.facades[o.seed % M_.facades.length];
  g.add(mesh(boxUV(w, H, d, 3), fm, 0, H / 2, 0));
  // Sockel / Erdgeschoss-Band dunkler, 6 cm vor der Wand
  g.add(mesh(new THREE.BoxGeometry(w + 0.12, 0.35, d + 0.12), M_.stone, 0, 0.175, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.1, 0.25, d + 0.1), M_.trim, 0, gf - 0.1, 0));
  // Attika (Brüstung) 5 cm außen, 0,7 m hoch
  [[0, d / 2 + 0.05, w + 0.2, 0.2], [0, -d / 2 - 0.05, w + 0.2, 0.2]].forEach(([x, z, ww, dd]) => g.add(mesh(new THREE.BoxGeometry(ww, 0.75, dd), M_.trim, x, H + 0.3, z)));
  [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.2, 0.71, d), M_.trim, sd * (w / 2 + 0.05), H + 0.28, 0)));
  g.add(mesh(new THREE.BoxGeometry(w - 0.1, 0.06, d - 0.1), M_.roofFlat, 0, H + 0.03, 0));
  // Dachaufbauten
  if (r() < 0.8) g.add(mesh(new THREE.BoxGeometry(1.6, 1.0, 1.2), M_.steel, (r() - 0.5) * (w - 3), H + 0.55, (r() - 0.5) * (d - 3)));
  if (r() < 0.6) g.add(mesh(new THREE.BoxGeometry(2.4, 2.2, 2.4), fm, (r() - 0.5) * (w - 4), H + 1.1, -d * 0.2));
  if (r() < 0.5) { const dish = mesh(new THREE.SphereGeometry(0.45, 12, 6, 0, 7, 0, 1.0), M_.white, w * 0.3, H + 1.0, d * 0.3); dish.rotation.x = -1.0; g.add(dish); g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 5), M_.steel, w * 0.3, H + 0.35, d * 0.3)); }
  // Fenster Obergeschosse (Front, ggf. Rückseite/Seiten)
  const cols = Math.max(2, Math.floor(w / 2.3)); const style = o.seed % 3;
  const frameMat = style === 0 ? M_.frame : M_.frameW;
  for (let f = 1; f < o.floors; f++) for (let c = 0; c < cols; c++) {
    const wx = -w / 2 + (c + 0.5) * w / cols, wy = gf + (f - 1) * fh + 1.6;
    const ww = style === 2 ? Math.min(1.9, w / cols - 0.5) : 1.2, hh = style === 2 ? 1.7 : 1.5;
    windowAt(g, wx, wy, d / 2, 0, ww, hh, frameMat, style !== 2);
    if (o.back) windowAt(g, wx, wy, -d / 2, Math.PI, ww, hh, frameMat, false);
    // Balkone (jede 2. Achse, abwechselnd)
    if (o.balcony && (c + f) % 2 === 0 && c > 0 && c < cols - 1) {
      g.add(mesh(new THREE.BoxGeometry(ww + 1.0, 0.16, 1.25), M_.trim, wx, wy - 1.0, d / 2 + 0.625));
      const pc = [0xf4f4f4, 0x8ab4d8, 0xe8a07a, 0x3a3e44][(o.seed + c) % 4];
      g.add(mesh(new THREE.BoxGeometry(ww + 1.0, 0.95, 0.06), M({ color: pc, roughness: 0.6 }), wx, wy - 0.45, d / 2 + 1.22));
      [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.06, 0.95, 1.18), M({ color: pc, roughness: 0.6 }), wx + sd * (ww / 2 + 0.47), wy - 0.45, d / 2 + 0.63)));
      if (r() < 0.6) { g.add(mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.3, 8), M({ color: 0xb8643a }), wx - ww / 2, wy - 0.77, d / 2 + 0.9)); g.add(mesh(new THREE.IcosahedronGeometry(0.28, 0), M_.leaves[(c + f) % 4], wx - ww / 2, wy - 0.45, d / 2 + 0.9)); }
    }
  }
  if (o.sides) { const sc = Math.max(1, Math.floor(d / 3)); for (let f = 1; f < o.floors; f++) for (let c = 0; c < sc; c++) { const wz = -d / 2 + (c + 0.5) * d / sc; [-1, 1].forEach(sd => windowAt(g, sd * w / 2, gf + (f - 1) * fh + 1.6, wz, sd * Math.PI / 2, 1.1, 1.4, frameMat, false)); } }
  // Erdgeschoss: Ladenfront (große Glasflächen + Rahmen) oder Hauseingang
  const sh = o.shop;
  const gw = w - 1.6; const segs = Math.max(2, Math.round(gw / 2.4));
  for (let k = 0; k <= segs; k++) g.add(mesh(new THREE.BoxGeometry(0.12, 2.9, 0.14), M_.frame, -gw / 2 + k * gw / segs, 1.8, d / 2 + 0.07));
  g.add(mesh(new THREE.BoxGeometry(gw + 0.12, 0.12, 0.17), M_.frame, 0, 3.3, d / 2 + 0.085)); g.add(mesh(new THREE.BoxGeometry(gw + 0.12, 0.12, 0.17), M_.frame, 0, 0.41, d / 2 + 0.085));
  const shopGl = new THREE.Mesh(new THREE.PlaneGeometry(gw, 2.85), M_.glassShop); shopGl.position.set(0, 1.85, d / 2 + 0.035); g.add(shopGl);
  // Innenraum-Andeutung hinter dem Glas (dunkler Rückraum + Regale) – 40 cm hinter dem Glas
  const back = new THREE.Mesh(new THREE.PlaneGeometry(gw, 2.85), M({ color: 0x8a8070, roughness: 0.9 })); back.position.set(0, 1.85, d / 2 - 0.45); g.add(back);
  // Wand muss dort offen sein: kleine Nische (Box dunkel) statt Wandfläche – Glas liegt 3,5 cm vor der Wand, also sieht man die Nische nicht; stattdessen Regale auf dem Glas-Hintergrund vermeiden
  if (sh) {
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(gw, 5.2), 0.75), signMat(sh.text, { w: 1024, h: 150, bg: sh.bg, color: sh.fg, font: 'bold 104px Poppins, sans-serif' }));
    sg.position.set(0, 3.72, d / 2 + 0.2); g.add(sg); g.add(mesh(new THREE.BoxGeometry(Math.min(gw, 5.2) + 0.12, 0.85, 0.12), M_.frame, 0, 3.72, d / 2 + 0.12));
    if (sh.awning) { const aw = mesh(new THREE.BoxGeometry(gw, 0.08, 1.5), M({ map: stripeTex(sh.awning[0], sh.awning[1]), roughness: 0.8 }), 0, 3.15, d / 2 + 0.8); aw.rotation.x = 0.28; g.add(aw); }
  }
  g.userData = { H, w, d };
  return g;
}
/** Altes Giebelhaus (Omas Haus), Front nach +z */
function oldHouse(o) {
  const M_ = mats(); const g = new THREE.Group(); const w = o.w, d = o.d, fh = 3.0, H = 2 * fh + 0.4;
  g.add(mesh(boxUV(w, H, d, 3), M_.oldHouse, 0, H / 2, 0));
  g.add(mesh(boxUV(w + 0.12, 0.7, d + 0.12, 2), M_.stone, 0, 0.35, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.25, 0.22, d + 0.25), M_.trim, 0, fh + 0.1, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.3, 0.3, d + 0.3), M_.trim, 0, H, 0));
  [-1.9, 1.9].forEach(x => { windowAt(g, x, fh + 1.6, d / 2, 0, 1.0, 1.3, M_.frameW); });
  windowAt(g, 1.9, 1.6, d / 2, 0, 1.0, 1.3, M_.frameW);
  // Fensterläden grün
  [-1.9, 1.9].forEach(x => [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.45, 1.45, 0.06), M({ color: 0x3f7a55, roughness: 0.6 }), x + sd * 0.85, fh + 1.6, d / 2 + 0.06))));
  g.add(mesh(new THREE.BoxGeometry(1.35, 2.35, 0.14), M_.trim, -1.6, 1.17, d / 2 + 0.03)); g.add(mesh(new THREE.BoxGeometry(1.05, 2.15, 0.1), M({ color: 0x3f7a55, roughness: 0.5 }), -1.6, 1.08, d / 2 + 0.08));
  const roof = gableRoof(w, d, 2.8, M_.roof, 0.45); roof.position.y = H + 0.16; g.add(roof);
  g.add(mesh(new THREE.BoxGeometry(0.6, 1.6, 0.6), M_.stone, w * 0.28, H + 2.0, -d * 0.18));
  // Blumenkasten
  g.add(mesh(new THREE.BoxGeometry(1.3, 0.25, 0.3), M({ color: 0x9a5a3a }), 1.9, fh + 0.7, d / 2 + 0.3));
  for (let k = 0; k < 6; k++) g.add(mesh(new THREE.IcosahedronGeometry(0.12, 0), M({ color: [0xd84a5a, 0xf2c14e, 0xffffff][k % 3], flatShading: true }), 1.4 + k * 0.2, fh + 0.92, d / 2 + 0.32));
  g.userData = { H, w, d };
  return g;
}
function tree(g, x, z, y0 = 0, s = 1, seed = 3) {
  const M_ = mats(); const r = rng(seed);
  g.add(mesh(new THREE.BoxGeometry(1.5, 0.5, 1.5), M_.granite, x, y0 + 0.25, z)); g.add(mesh(new THREE.BoxGeometry(1.3, 0.06, 1.3), M_.soil, x, y0 + 0.5, z));
  g.add(mesh(new THREE.CylinderGeometry(0.13 * s, 0.18 * s, 2.6 * s, 6), M_.bark, x, y0 + 0.5 + 1.3 * s, z));
  for (let k = 0; k < 5; k++) g.add(mesh(new THREE.IcosahedronGeometry((0.85 + r() * 0.45) * s, 0), M_.leaves[(k + seed) % 4], x + (r() - 0.5) * 1.4 * s, y0 + (3.2 + r() * 1.0) * s, z + (r() - 0.5) * 1.4 * s));
}
function lamp(g, x, z, y0 = 0) {
  const M_ = mats();
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.1, 5.0, 8), M_.frame, x, y0 + 2.5, z));
  g.add(mesh(new THREE.BoxGeometry(0.9, 0.12, 0.3), M_.frame, x + 0.4, y0 + 5.0, z));
  g.add(mesh(new THREE.BoxGeometry(0.6, 0.05, 0.22), M_.lantern, x + 0.55, y0 + 4.92, z));
}
function bench(g, x, z, ry, y0 = 0) {
  const M_ = mats(); const b = new THREE.Group(); b.position.set(x, y0, z); b.rotation.y = ry; g.add(b);
  for (let k = 0; k < 4; k++) b.add(mesh(new THREE.BoxGeometry(1.9, 0.06, 0.12), M_.oak, 0, 0.46, -0.2 + k * 0.14));
  [-0.75, 0.75].forEach(lx => b.add(mesh(new THREE.BoxGeometry(0.1, 0.43, 0.5), M_.granite, lx, 0.215, 0)));
}
function car(g, x, z, ry, color, y0 = ROAD_Y) {
  const M_ = mats(); const c = new THREE.Group(); c.position.set(x, y0, z); c.rotation.y = ry; g.add(c);
  const body = M({ color, roughness: 0.3, metalness: 0.5, envMapIntensity: 1.1 });
  c.add(mesh(new THREE.BoxGeometry(1.8, 0.7, 4.2), body, 0, 0.62, 0)); c.add(mesh(new THREE.BoxGeometry(1.62, 0.62, 2.2), body, 0, 1.28, -0.2));
  c.add(mesh(new THREE.BoxGeometry(1.5, 0.5, 2.24), M_.glassTower, 0, 1.3, -0.2));
  [[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].forEach(([wx, wz]) => { const wh = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 14), M_.black, wx, 0.34, wz); wh.rotation.z = Math.PI / 2; c.add(wh); });
  c.add(mesh(new THREE.BoxGeometry(1.5, 0.15, 0.06), M({ color: 0xfff4d0, emissive: 0xfff0c0, emissiveIntensity: 0.4 }), 0, 0.8, 2.12));
  c.add(mesh(new THREE.BoxGeometry(1.5, 0.15, 0.06), M({ color: 0xc82a2a, emissive: 0x801010, emissiveIntensity: 0.4 }), 0, 0.8, -2.12));
}

// ---------- Welt bauen ----------
export function buildWorld(scene) {
  const M_ = mats(); const W = {}; const r = rng(77);
  const town = new THREE.Group(); scene.add(town);
  // Grund (Gehwegplatten) – eine große Fläche
  const gr = mesh(new THREE.PlaneGeometry(700, 700), M_.ground); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; town.add(gr);
  // Platz (Granitplatten), Oberkante PLAZA_Y; Mittelband mit Fischgrät, 5 cm höher wäre zu hoch -> eigener Belag nur als Material-Wechsel innerhalb derselben Platte
  town.add(mesh(new THREE.BoxGeometry(49, PLAZA_Y, 32.6), M_.plaza, 0, PLAZA_Y / 2, -2.1));
  // Straße Süd (Tram) z 14.2..21.8, Oberkante ROAD_Y; Bordstein
  town.add(mesh(new THREE.BoxGeometry(700, ROAD_Y, 7.6), M_.asphalt, 0, ROAD_Y / 2, 18.0));
  [14.2, 21.8].forEach(z => town.add(mesh(new THREE.BoxGeometry(700, 0.2, 0.3), M_.kerb, 0, 0.1, z)));
  // Gehweg vor der Südzeile (Oberkante 0.15, Platte 22..22.6 reicht bis zu den Häusern)
  // Tram-Schienen (2 Gleise) 2 cm über der Straße
  [16.4, 19.6].forEach(z => [-0.72, 0.72].forEach(dz => town.add(mesh(new THREE.BoxGeometry(700, 0.04, 0.09), M_.rail, 0, ROAD_Y + 0.02, z + dz))));
  // Straßen hinter den Seitenzeilen (Nord-Süd) und hinter der Nordzeile (Ost-West)
  [[-38, 0, 8, 120], [38, 0, 8, 120]].forEach(([x, z, w, d]) => town.add(mesh(new THREE.BoxGeometry(w, ROAD_Y, d), M_.asphalt, x, ROAD_Y / 2, z)));
  town.add(mesh(new THREE.BoxGeometry(140, ROAD_Y, 8), M_.asphalt, 0, ROAD_Y / 2, -37));
  // Mittellinien
  for (let x = -60; x < 60; x += 4) { town.add(mesh(new THREE.BoxGeometry(2, 0.02, 0.15), M_.paint, x, ROAD_Y + 0.01, -37)); }
  for (let z = -40; z < 50; z += 4) { town.add(mesh(new THREE.BoxGeometry(0.15, 0.02, 2), M_.paint, -38, ROAD_Y + 0.01, z)); town.add(mesh(new THREE.BoxGeometry(0.15, 0.02, 2), M_.paint, 38, ROAD_Y + 0.01, z)); }

  // ---------- Häuserzeilen um den Platz ----------
  let seed = 1; W.blocks = [];
  const add = (g, x, z, ry) => { g.position.set(x, 0, z); g.rotation.y = ry; town.add(g); W.blocks.push(g); return g; };
  const SHOPS = [{ text: 'CAFÉ GLÜCK', bg: '#2a5a4a', fg: '#ffffff', awning: ['#f4f0e6', '#2a7a5a'] }, { text: 'BLUMEN', bg: '#d86a8a', fg: '#ffffff' }, { text: 'APOTHEKE', bg: '#ffffff', fg: '#d8342a' },
    { text: 'BUCHLADEN', bg: '#3a4a7a', fg: '#ffffff' }, { text: 'EIS', bg: '#f2c43a', fg: '#3a2a1a', awning: ['#ffffff', '#f2a03a'] }, { text: 'KIOSK', bg: '#1a1a1a', fg: '#ffd23a' }, { text: 'SCHUHE', bg: '#8a4a2a', fg: '#ffffff' },
    { text: 'LOTTO', bg: '#d8342a', fg: '#ffd23a' }, { text: 'PIZZA', bg: '#2a7a3a', fg: '#ffffff', awning: ['#ffffff', '#c8342a'] }, { text: 'OPTIKER', bg: '#ffffff', fg: '#2a4a8a' }];
  let si = 0;
  // Nord (Front z = -18.6)
  [[-36, 10, 6], [-26, 10, 5], [-16.5, 9, 6], [-6, 10, 4, 'bakery'], [4.5, 11, 5], [15.5, 11, 7], [26, 10, 5], [36, 10, 6]].forEach(([x, w, fl, kind]) => {
    const o = { w, d: 12, floors: fl, seed: seed++, balcony: fl > 4, back: true, sides: true, shop: SHOPS[si++ % SHOPS.length] };
    if (kind === 'bakery') { o.shop = { text: 'BÄCKEREI', bg: '#7a4a24', fg: '#ffe8b0', awning: ['#f4f0e6', '#c8402e'] }; o.mat = pbrW('plasterW', 2.4, { color: 0xffeccc }); }
    add(block(o), x, -24.6, 0);
  });
  // West (Front x = -24.6, nach +x) – Omas altes Haus bei z = 5
  [[-13, 9, 5], [-4.5, 8, 6], [10.5, 7, 4]].forEach(([z, w, fl]) => add(block({ w, d: 12, floors: fl, seed: seed++, balcony: true, back: true, shop: SHOPS[si++ % SHOPS.length] }), -30.6, z, Math.PI / 2));
  { const oh = oldHouse({ w: 6.6, d: 9 }); add(oh, -29.1, 4.0, Math.PI / 2); W.omaHouse = oh; }
  // Ost (Front x = 24.6, nach -x)
  [[-13, 9, 6], [-4, 9, 5], [5, 9, 7], [11.5, 4.5, 4]].forEach(([z, w, fl]) => add(block({ w, d: 12, floors: fl, seed: seed++, balcony: true, back: true, shop: SHOPS[si++ % SHOPS.length] }), 30.6, z, -Math.PI / 2));
  // Süd (hinter der Tram, Front z = 22.6, nach -z)
  [[-36, 10, 6], [-26, 10, 5], [-16, 10, 6], [-6, 10, 5], [4, 10, 7], [14, 10, 5], [24, 10, 6], [34, 10, 5]].forEach(([x, w, fl]) => add(block({ w, d: 12, floors: fl, seed: seed++, balcony: true, back: true, shop: SHOPS[si++ % SHOPS.length] }), x, 28.6, Math.PI));
  // Ecken schließen (diagonal versetzte Eckhäuser)
  [[-30.6, -18.6, 0], [30.6, -18.6, 0]].forEach(([x, z]) => add(block({ w: 12, d: 12, floors: 6, seed: seed++, back: true, sides: true }), x, z - 6, 0));
  // Zweite Reihe (hinter den Straßen) und dritte Reihe
  for (let x = -60; x <= 60; x += 12) { add(block({ w: 11, d: 12, floors: 5 + (seed % 4), seed: seed++, back: true, sides: true, balcony: true }), x, -48, 0); add(block({ w: 11, d: 12, floors: 5 + (seed % 3), seed: seed++, back: true }), x, 45, Math.PI); }
  for (let z = -36; z <= 36; z += 12) { add(block({ w: 11, d: 12, floors: 5 + (seed % 4), seed: seed++, back: true, sides: true }), -49, z, Math.PI / 2); add(block({ w: 11, d: 12, floors: 5 + (seed % 3), seed: seed++, back: true, sides: true }), 49, z, -Math.PI / 2); }
  for (let x = -66; x <= 66; x += 14) { add(block({ w: 13, d: 13, floors: 7 + (seed % 4), seed: seed++, back: true, sides: true }), x, -66, 0); add(block({ w: 13, d: 13, floors: 6 + (seed % 4), seed: seed++, back: true, sides: true }), x, 63, Math.PI); }
  for (let z = -52; z <= 52; z += 14) { add(block({ w: 13, d: 13, floors: 7 + (seed % 4), seed: seed++, back: true, sides: true }), -67, z, Math.PI / 2); add(block({ w: 13, d: 13, floors: 6 + (seed % 4), seed: seed++, back: true, sides: true }), 67, z, -Math.PI / 2); }
  // Skyline (Hochhäuser, Glas) – ganz hinten im Dunst
  const sky = new THREE.Group(); town.add(sky);
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * Math.PI * 2 + r() * 0.1, R = 120 + r() * 70; const h = 30 + r() * 70, w = 12 + r() * 12;
    const x = Math.cos(a) * R, z = Math.sin(a) * R;
    const mat = r() < 0.5 ? M_.glassTower : M_.facades[i % M_.facades.length];
    sky.add(mesh(boxUV(w, h, w, 4), mat, x, h / 2, z));
    sky.add(mesh(new THREE.BoxGeometry(w + 0.6, 1.0, w + 0.6), M_.trim, x, h + 0.5, z));
    if (r() < 0.4) sky.add(mesh(new THREE.CylinderGeometry(0.2, 0.3, 8, 6), M_.steel, x, h + 5, z));
    // Fensterbänder (horizontal) 10 cm vor der Fassade
    if (mat !== M_.glassTower) for (let y = 4; y < h - 2; y += 3.4) sky.add(mesh(new THREE.BoxGeometry(w + 0.2, 1.3, w + 0.2), M_.glassTower, x, y, z));
  }
  // Fernsehturm in der Ferne (Silhouette)
  sky.add(mesh(new THREE.CylinderGeometry(1.4, 3.2, 110, 12), M({ color: 0xd8dce2, roughness: 0.6 }), -150, 55, -170));
  sky.add(mesh(new THREE.SphereGeometry(8, 20, 14), M({ color: 0xc8ccd4, roughness: 0.4, metalness: 0.3 }), -150, 100, -170));
  sky.add(mesh(new THREE.CylinderGeometry(0.4, 0.8, 30, 6), M({ color: 0xd84a3a }), -150, 122, -170));

  // ---------- Riesenrad (Wahrzeichen) hinter der Nordzeile ----------
  { const fw = new THREE.Group(); fw.position.set(30, 0, -42); fw.rotation.y = -0.35; town.add(fw); W.ferris = fw;
    const R = 17, cy = R + 4; const steel = M({ color: 0xf4f4f6, metalness: 0.5, roughness: 0.35 });
    [-1, 1].forEach(sd => { [-1, 1].forEach(lg => { const leg = mesh(new THREE.CylinderGeometry(0.35, 0.5, cy * 1.05, 8), steel, lg * 6.5, cy / 2, sd * 1.6); leg.rotation.z = -lg * Math.atan(6.5 / cy); fw.add(leg); }); });
    const wheel = new THREE.Group(); wheel.position.y = cy; wheel.userData.dynamic = true; fw.add(wheel); W.ferrisWheel = wheel;
    [-1.2, 1.2].forEach(z => { const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.28, 8, 96), steel); rim.position.z = z; wheel.add(rim); const rim2 = new THREE.Mesh(new THREE.TorusGeometry(R * 0.55, 0.18, 8, 64), steel); rim2.position.z = z; wheel.add(rim2); });
    wheel.add(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 3.4, 16).rotateX(Math.PI / 2), steel));
    const N = 24; for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; [-1.2, 1.2].forEach(z => { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, R, 5), steel); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, z); sp.rotation.z = a - Math.PI / 2; wheel.add(sp); }); }
    W.gondolas = [];
    const gcol = [0xe8443a, 0xf2c43a, 0x3a8ae0, 0x2ab0a0, 0xe86aa0, 0xf08a2a];
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const gd = new THREE.Group(); gd.userData.a = a; wheel.add(gd);
      const gm = M({ color: gcol[i % gcol.length], roughness: 0.4, metalness: 0.2 });
      gd.add(mesh(new THREE.BoxGeometry(1.8, 1.6, 1.8), gm, 0, -1.6, 0)); gd.add(mesh(new THREE.BoxGeometry(1.84, 0.7, 1.84), M_.glassTower, 0, -1.3, 0));
      gd.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 5), steel, 0, -0.5, 0)); W.gondolas.push(gd); }
    W.updateFerris = (t) => { wheel.rotation.z = t * 0.06; W.gondolas.forEach(gd => { const a = gd.userData.a + wheel.rotation.z; gd.position.set(Math.cos(gd.userData.a) * R, Math.sin(gd.userData.a) * R, 0); gd.rotation.z = -wheel.rotation.z; }); };
    // Kassenhäuschen
    fw.add(mesh(new THREE.BoxGeometry(5, 3, 3), M({ color: 0xf2c43a, roughness: 0.6 }), 0, 1.5, 6));
  }

  // ---------- Brunnen mit goldenem Kleeblatt ----------
  { const f = new THREE.Group(); f.position.copy(FOUNT); town.add(f);
    const t = 0.32;   // Wandstärke
    // Wände (Granit), Oberkante F_RIM über Grund
    f.add(mesh(new THREE.BoxGeometry(FW, F_RIM, t), M_.granite, 0, F_RIM / 2, FD / 2 - t / 2)); f.add(mesh(new THREE.BoxGeometry(FW, F_RIM, t), M_.granite, 0, F_RIM / 2, -FD / 2 + t / 2));
    f.add(mesh(new THREE.BoxGeometry(t, F_RIM, FD - 2 * t - 0.02), M_.granite, FW / 2 - t / 2, F_RIM / 2, 0)); f.add(mesh(new THREE.BoxGeometry(t, F_RIM, FD - 2 * t - 0.02), M_.granite, -FW / 2 + t / 2, F_RIM / 2, 0));
    // Abdeckplatte (6 cm höher, 4 cm Überstand)
    [[0, FD / 2 - t / 2, FW + 0.08, t + 0.08], [0, -FD / 2 + t / 2, FW + 0.08, t + 0.08]].forEach(([x, z, w, d]) => f.add(mesh(new THREE.BoxGeometry(w, 0.06, d), M_.stone, x, F_RIM + 0.03, z)));
    [-1, 1].forEach(sd => f.add(mesh(new THREE.BoxGeometry(t + 0.08, 0.06, FD - 2 * t - 0.1), M_.stone, sd * (FW / 2 - t / 2), F_RIM + 0.03, 0)));
    // Beckenboden (dunkel), Oberkante PLAZA_Y + 0.05
    f.add(mesh(new THREE.BoxGeometry(FW - 2 * t - 0.02, 0.06, FD - 2 * t - 0.02), M({ color: 0x2a5a6a, roughness: 0.8 }), 0, PLAZA_Y + 0.03, 0));
    const water = mesh(new THREE.BoxGeometry(FW - 2 * t - 0.04, 0.04, FD - 2 * t - 0.04), M_.water, 0, F_WATER, 0); water.castShadow = false; f.add(water); W.fwater = water;
    // Kleeblatt-Skulptur auf Sockel (rechts im Becken)
    const ped = mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.4, 16), M_.granite, 2.0, 0.75, 0); f.add(ped);
    const cl = new THREE.Group(); cl.position.set(2.0, 3.0, 0); f.add(cl); W.cloverStatue = cl;
    const heart = new THREE.Shape(); { const s = 1.0; heart.moveTo(0, 0); heart.bezierCurveTo(-s * 0.55, -s * 0.15, -s * 0.5, -s * 0.75, -s * 0.12, -s * 0.62); heart.quadraticCurveTo(0, -s * 0.5, 0, -s * 0.55); heart.quadraticCurveTo(0, -s * 0.5, s * 0.12, -s * 0.62); heart.bezierCurveTo(s * 0.5, -s * 0.75, s * 0.55, -s * 0.15, 0, 0); }
    const lg = new THREE.ExtrudeGeometry(heart, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3 }); lg.translate(0, 0, -0.09);
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(lg, M_.gold); m.rotation.z = i * Math.PI / 2 + Math.PI / 4; m.scale.setScalar(1.25); m.castShadow = true; cl.add(m); }
    const stem = mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.6, 8), M_.gold, 0.2, -0.85, 0); stem.rotation.z = 0.15; cl.add(stem);
    cl.rotation.y = -0.5;
    // Wasserfontänen (dynamisch)
    const wm = new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.55, roughness: 0.05, envMapIntensity: 1.6, depthWrite: false, emissive: 0x9fc8e0, emissiveIntensity: 0.2 });
    W.jets = [];
    [[-2.2, -1.2], [-2.2, 1.2], [-0.6, 0], [0.4, -1.4], [0.4, 1.4]].forEach(([x, z], i) => { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.07, 1, 8, 1, true), wm); j.position.set(x, F_WATER, z); j.userData = { x, z, ph: i * 0.7, dynamic: true }; f.add(j); W.jets.push(j);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), wm); j.userData.cap = cap; cap.userData.dynamic = true; f.add(cap); });
    W.ripples = [];
    for (let i = 0; i < 10; i++) { const rg = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false })); rg.rotation.x = -Math.PI / 2; const jj = [[-2.2, -1.2], [-2.2, 1.2], [-0.6, 0], [0.4, -1.4], [0.4, 1.4]][i % 5]; rg.position.set(jj[0], F_WATER + 0.03 + (i % 2) * 0.004, jj[1]); rg.userData = { ph: i * 0.37 % 1, dynamic: true }; f.add(rg); W.ripples.push(rg); }
    W.updateFountain = (t) => {
      W.jets.forEach(j => { const h = 1.6 + 0.25 * Math.sin(t * 3 + j.userData.ph); j.scale.y = h; j.position.y = F_WATER + h / 2; j.userData.cap.position.set(j.userData.x, F_WATER + h, j.userData.z); j.userData.cap.scale.setScalar(0.9 + 0.2 * Math.sin(t * 9 + j.userData.ph)); });
      W.ripples.forEach(rg => { const k = (t * 1.3 + rg.userData.ph) % 1; rg.scale.setScalar(0.15 + 0.35 * k); rg.material.opacity = 0.45 * (1 - k); });
    };
  }
  // Gullydeckel (rund, Gusseisen) auf der Rad-Linie
  { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#3a3c40'; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = '#2a2c30'; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke(); for (let i = -4; i <= 4; i++) { x.fillStyle = '#4a4c52'; x.fillRect(30, 128 + i * 22 - 5, 196, 10); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const ring = mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.03, 32), M({ color: 0x2a2c30, roughness: 0.6, metalness: 0.4 }), GULLY.x, PLAZA_Y + 0.015, GULLY.z); ring.castShadow = false; town.add(ring);
    const lid = new THREE.Group(); lid.position.set(GULLY.x, PLAZA_Y + 0.03, GULLY.z); lid.userData.dynamic = true; town.add(lid);
    lid.add(mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.04, 32), [M({ color: 0x3a3c40, metalness: 0.6, roughness: 0.5 }), M({ map: t, roughness: 0.5, metalness: 0.6 }), M({ color: 0x3a3c40 })], 0, 0.02, 0)); W.lid = lid; }
  // Pfütze (Kevins Münze) – 2 cm über dem Platz
  { const p = mesh(new THREE.CircleGeometry(0.9, 28), new THREE.MeshPhysicalMaterial({ color: 0x6a8aa8, roughness: 0.03, clearcoat: 1, envMapIntensity: 1.6 }), PUDDLE.x, PLAZA_Y + 0.02, PUDDLE.z); p.rotation.x = -Math.PI / 2; p.scale.y = 0.6; p.castShadow = false; town.add(p); }

  // ---------- Bäckerei-Außentisch mit Brotkorb ----------
  { const tb = new THREE.Group(); tb.position.copy(BAKERY_TABLE); town.add(tb);
    tb.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 20), M_.white, 0, 0.76, 0)); tb.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.74, 8), M_.frame, 0, 0.37, 0)); tb.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 16), M_.frame, 0, 0.015, 0));
    [[-0.85, 0.1, 0.4]].forEach(([x, z, ry]) => { const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry + Math.PI / 2 * Math.sign(x); tb.add(ch); ch.add(mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), M_.oak, 0, 0.46, 0)); ch.add(mesh(new THREE.BoxGeometry(0.44, 0.5, 0.05), M_.oak, 0, 0.72, -0.2)); [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([a, b]) => ch.add(mesh(new THREE.BoxGeometry(0.04, 0.44, 0.04), M_.frame, a, 0.22, b))); });
    // Teller
    tb.add(mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.02, 20), M_.white, -0.15, 0.795, 0.15));
    // Brotkorb (Brötchen sichtbar steuerbar)
    const basket = new THREE.Group(); basket.position.set(-1.3, 0, -1.1); town.add(basket); basket.position.add(BAKERY_TABLE);
    basket.add(mesh(new THREE.BoxGeometry(1.6, 0.06, 0.8), M_.oak, 0, 0.86, 0)); [[-0.72, -0.34], [0.72, -0.34], [-0.72, 0.34], [0.72, 0.34]].forEach(([x, z]) => basket.add(mesh(new THREE.BoxGeometry(0.06, 0.84, 0.06), M_.oak, x, 0.42, z)));
    const korb = mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.2, 16, 1, true), M({ color: 0xa87a46, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.99, 0); basket.add(korb); basket.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 16), M({ color: 0x8a5a2e }), 0, 0.905, 0));
    const sch = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.42), signMat('AB 500:\nGRATIS', { w: 512, h: 240, bg: '#2a2a2a', color: '#ffe8b0', font: 'bold 84px Poppins, sans-serif' })); sch.position.set(0.0, 1.45, -0.3); basket.add(sch);
    basket.add(mesh(new THREE.BoxGeometry(0.04, 0.6, 0.04), M_.frame, 0, 1.15, -0.33));
    W.basket = basket; W.rolls = [];
    const bm = M({ color: 0xd89a4a, roughness: 0.65 });
    for (let q = 0; q < 6; q++) { const b = mesh(new THREE.SphereGeometry(0.1, 12, 8), bm, (q % 3 - 1) * 0.2, 1.0 + (q > 2 ? 0.06 : 0), (q > 2 ? 0.08 : -0.08)); b.scale.set(1.3, 0.75, 0.9); b.userData.dynamic = true; basket.add(b); W.rolls.push(b); }
  }
  // Schild im Bäckerei-Schaufenster
  { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), signMat('AB 500:\nGRATIS', { w: 512, h: 256, bg: '#fff4d8', color: '#7a4a24', font: 'bold 84px Poppins, sans-serif' })); s.position.set(-8.5, 1.6, -18.6 + 0.09); town.add(s); }

  // ---------- Ausstattung des Platzes ----------
  [[-18, -12], [-18, 9], [18, -12], [18, 9], [-6, 9.5], [14, -6], [-20, -2], [20, 0]].forEach(([x, z], i) => tree(town, x, z, PLAZA_Y, 1.05, 3 + i));
  [[-9, 7], [3, 10], [12, 4], [-16, -6], [16.5, -14], [-4, -12], [8, -11]].forEach(([x, z]) => lamp(town, x, z, PLAZA_Y));
  bench(town, 5.5, 4.5, Math.PI, PLAZA_Y); bench(town, 10.5, 4.5, Math.PI, PLAZA_Y); bench(town, -16.5, 2, Math.PI / 2, PLAZA_Y); bench(town, 15.5, -9, -Math.PI / 2, PLAZA_Y);
  // Fahrradständer + Räder
  for (let k = 0; k < 5; k++) { const x = 19.5, z = 3 + k * 0.9; const st = mesh(new THREE.TorusGeometry(0.35, 0.03, 6, 16, Math.PI), M_.steel, x, PLAZA_Y, z); st.rotation.y = Math.PI / 2; town.add(st);
    if (k % 2 === 0) { const bc = M({ color: [0x2a8ad0, 0xd8342a, 0x1a1a1a][k % 3], metalness: 0.4, roughness: 0.4 }); [-0.5, 0.5].forEach(dx => { const wh = mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 18), M_.black, x + dx, PLAZA_Y + 0.34, z + 0.15); wh.rotation.y = 0; town.add(wh); }); const fr = mesh(new THREE.BoxGeometry(1.0, 0.05, 0.05), bc, x, PLAZA_Y + 0.6, z + 0.15); fr.rotation.z = 0.12; town.add(fr); } }
  // Mülleimer, Litfaßsäule, Tram-Haltestelle
  const bin = (x, z) => { town.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 12), M({ color: 0xe86a2a, roughness: 0.5 }), x, PLAZA_Y + 0.425, z)); town.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 12), M_.frame, x, PLAZA_Y + 0.88, z)); };
  bin(-7.5, 7.5); bin(13, 4.6); bin(-12.5, -15.6); bin(16, -15);
  { const lp = new THREE.Group(); lp.position.set(-21, PLAZA_Y, 11); town.add(lp); lp.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.0, 20), M({ map: (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d'); const cols = ['#f2c43a', '#3a8ae0', '#e8443a', '#ffffff', '#2ab0a0']; for (let i = 0; i < 5; i++) { x.fillStyle = cols[i]; x.fillRect(i * 205, 0, 200, 256); x.fillStyle = '#1a1a1a'; x.font = 'bold 50px Poppins'; x.fillText(['STADT', 'FEST', 'KINO', 'ZIRKUS', 'MARKT'][i], i * 205 + 18, 140); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), roughness: 0.7 }), 0, 1.5, 0));
    lp.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.2, 20), M_.frame, 0, 3.1, 0)); lp.add(mesh(new THREE.ConeGeometry(0.85, 0.5, 20), M_.frame, 0, 3.45, 0)); }
  { const hs = new THREE.Group(); hs.position.set(4, PLAZA_Y, 13.0); town.add(hs);
    hs.add(mesh(new THREE.BoxGeometry(5, 0.12, 1.8), M_.frame, 0, 2.6, 0)); [-2.3, 2.3].forEach(x => hs.add(mesh(new THREE.BoxGeometry(0.1, 2.6, 0.1), M_.frame, x, 1.3, -0.7)));
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.2), new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false })); gl.position.set(0, 1.4, -0.72); hs.add(gl);
    hs.add(mesh(new THREE.BoxGeometry(3.2, 0.08, 0.45), M_.oak, 0.2, 0.48, -0.45)); const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), signMat('TRAM 7', { w: 512, h: 200, bg: '#f2c43a', color: '#1a1a1a', font: 'bold 120px Poppins, sans-serif' })); sg.position.set(-2.3, 3.1, 0); hs.add(sg); }
  // Tram (steht an der Haltestelle) – Wagen gelb
  { const tr = new THREE.Group(); tr.position.set(-6, ROAD_Y, 16.4); town.add(tr); const ym = M({ color: 0xf2c43a, roughness: 0.4, metalness: 0.2 });
    for (let k = 0; k < 3; k++) { tr.add(mesh(new THREE.BoxGeometry(8.6, 2.8, 2.5), ym, k * 9 - 9, 1.9, 0)); tr.add(mesh(new THREE.BoxGeometry(8.0, 1.0, 2.54), M_.glassTower, k * 9 - 9, 2.4, 0)); tr.add(mesh(new THREE.BoxGeometry(8.64, 0.3, 2.54), M_.white, k * 9 - 9, 0.65, 0)); }
    tr.add(mesh(new THREE.BoxGeometry(0.5, 0.4, 2.0), M_.dark, 0, 3.5, 0)); }
  // geparkte Autos (an den Nord-Süd-Straßen und Süd)
  const carC = [0xd8342a, 0x2a5ad8, 0xf2f2f2, 0x2a2a2e, 0x9aa0a8, 0x3aa070, 0xf2c43a];
  [-34, -26, -18, 8, 24, 32].forEach((x, i) => car(town, x, 21.0, Math.PI / 2, carC[i % carC.length]));
  [-30, -18, -6, 6, 18, 30].forEach((z, i) => { car(town, -40.5, z, 0, carC[(i + 2) % carC.length]); car(town, 40.5, z + 4, Math.PI, carC[(i + 4) % carC.length]); });
  [-50, -30, -10, 10, 30].forEach((x, i) => car(town, x, -39.5, Math.PI / 2, carC[(i + 1) % carC.length]));
  // Ampeln an der Tram
  [[-22, 14.0], [22, 14.0]].forEach(([x, z]) => { town.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.4, 8), M_.frame, x, 1.7, z)); town.add(mesh(new THREE.BoxGeometry(0.35, 0.95, 0.3), M_.dark, x, 3.3, z)); [3.6, 3.3, 3.0].forEach((y, k) => town.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), M({ color: [0x4a1a1a, 0x4a3a1a, 0x3aff6a][k], emissive: k === 2 ? 0x20c040 : 0, emissiveIntensity: 0.8 }), x, y, z + 0.16))); });

  // ---------- Stadtfest (Bühne mit Glücksrad, Buden, Wimpelketten) ----------
  const fest = new THREE.Group(); fest.userData.dynamic = true; town.add(fest); W.fest = fest;
  { const sg = new THREE.Group(); sg.position.set(STAGE.x, PLAZA_Y, STAGE.z); fest.add(sg);
    sg.add(mesh(new THREE.BoxGeometry(5.6, STAGE_Y - PLAZA_Y, 3.6), M_.wood, 0, (STAGE_Y - PLAZA_Y) / 2, -0.3));
    sg.add(mesh(new THREE.BoxGeometry(5.64, 0.5, 0.04), M({ map: stripeTex('#ffffff', '#d8342a', 24), roughness: 0.8 }), 0, 0.3, 1.52));
    // Treppe links
    [0, 1].forEach(k => sg.add(mesh(new THREE.BoxGeometry(1.0, 0.25 * (k + 1), 0.5), M_.wood, -2.0, 0.125 * (k + 1), 1.75 + (1 - k) * 0.5)));
    // A-Gestell hinter dem Rad
    const fm = M({ color: 0x3a3e44, metalness: 0.6, roughness: 0.35 });
    [-1, 1].forEach(sd => { const p = mesh(new THREE.BoxGeometry(0.16, 3.0, 0.16), fm, sd * 0.8, STAGE_Y - PLAZA_Y + 1.4, -0.75); p.rotation.z = -sd * 0.28; sg.add(p); });
    sg.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.55, 10).rotateX(Math.PI / 2), fm, 0, WHEEL_C.y - PLAZA_Y, -0.55));
    // Zeiger oben (rot)
    const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 4), M_.red); ptr.rotation.x = Math.PI; ptr.position.set(0, WHEEL_C.y - PLAZA_Y + WHEEL_R + 0.2, -0.1); sg.add(ptr); W.pointer = ptr; ptr.userData.dynamic = true;
    // Banner „GLÜCKSRAD“
    sg.add(mesh(new THREE.BoxGeometry(0.12, 4.6, 0.12), fm, -2.6, 2.3 + STAGE_Y - PLAZA_Y - 0.7, -1.9)); sg.add(mesh(new THREE.BoxGeometry(0.12, 4.6, 0.12), fm, 2.6, 2.3 + STAGE_Y - PLAZA_Y - 0.7, -1.9));
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.9), signMat('GLÜCKSRAD', { w: 1024, h: 180, bg: '#d8342a', color: '#ffd23a', font: 'bold 140px Poppins, sans-serif' })); ban.position.set(0, 4.75, -1.85); sg.add(ban);
    // Glühbirnen-Kette am Banner
    for (let k = 0; k < 13; k++) sg.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), M({ color: 0xfff4c0, emissive: 0xffd060, emissiveIntensity: 1.2 }), -2.4 + k * 0.4, 4.22, -1.82));
    // Preis: Riesen-Teddy + Pokal auf Podest
    const ted = new THREE.Group(); ted.position.set(-2.0, STAGE_Y - PLAZA_Y, -0.9); sg.add(ted); const tm = M({ color: 0xb8804a, roughness: 0.95 });
    ted.add(mesh(new THREE.SphereGeometry(0.55, 16, 12), tm, 0, 0.6, 0)); ted.add(mesh(new THREE.SphereGeometry(0.4, 16, 12), tm, 0, 1.35, 0)); [-1, 1].forEach(sd => { ted.add(mesh(new THREE.SphereGeometry(0.15, 10, 8), tm, sd * 0.3, 1.7, 0)); ted.add(mesh(new THREE.SphereGeometry(0.2, 10, 8), tm, sd * 0.45, 0.75, 0.2)); ted.add(mesh(new THREE.SphereGeometry(0.22, 10, 8), tm, sd * 0.3, 0.18, 0.25)); });
    ted.add(mesh(new THREE.SphereGeometry(0.15, 10, 8), M({ color: 0xf0d8b8 }), 0, 1.28, 0.33)); ted.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), M_.black, 0, 1.32, 0.46)); [-1, 1].forEach(sd => ted.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), M_.black, sd * 0.14, 1.45, 0.36)));
    ted.add(mesh(new THREE.BoxGeometry(0.5, 0.12, 0.08), M_.red, 0, 1.03, 0.36));
    const tro = new THREE.Group(); tro.position.set(2.1, STAGE_Y - PLAZA_Y, -0.9); sg.add(tro); tro.add(mesh(new THREE.BoxGeometry(0.6, 0.8, 0.6), M_.dark, 0, 0.4, 0)); tro.add(mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.3, 10), M_.gold, 0, 0.95, 0)); tro.add(mesh(new THREE.CylinderGeometry(0.3, 0.12, 0.45, 16), M_.gold, 0, 1.3, 0));
  }
  // Glücksrad selbst (dynamisch): Scheibe mit Segmenten, Rand mit Stiften
  { const wg = new THREE.Group(); wg.userData.dynamic = true; scene.add(wg); W.wheel = wg; const spin = new THREE.Group(); wg.add(spin); W.wheelSpin = spin;
    const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); const N = 16;
    const cols = ['#e8443a', '#ffffff', '#3a8ae0', '#f2c43a', '#2ab0a0', '#ffffff', '#e86aa0', '#f08a2a'];
    for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2 - Math.PI / 2 - Math.PI / N, a1 = a0 + Math.PI * 2 / N; x.fillStyle = i === 0 ? '#ffc81a' : cols[i % cols.length]; x.beginPath(); x.moveTo(512, 512); x.arc(512, 512, 500, a0, a1); x.closePath(); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.stroke();
      x.save(); x.translate(512, 512); x.rotate((a0 + a1) / 2); x.fillStyle = i === 0 ? '#7a3a00' : '#1a1a1a'; x.font = 'bold 54px Poppins, sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(i === 0 ? 'HAUPTGEWINN' : ['NIETE', '10', 'LOS', '50', 'NIETE', '20', 'LOS', '5'][i % 8], 470, 0); x.restore(); }
    x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(512, 512, 90, 0, 7); x.fill(); x.strokeStyle = '#7a5a10'; x.lineWidth = 10; x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const face = new THREE.Mesh(new THREE.CircleGeometry(WHEEL_R - 0.06, 64), M({ map: t, roughness: 0.5 })); face.position.z = 0.09; spin.add(face);
    const backF = new THREE.Mesh(new THREE.CircleGeometry(WHEEL_R - 0.06, 48), M({ color: 0xc8a060, roughness: 0.7 })); backF.rotation.y = Math.PI; backF.position.z = -0.09; spin.add(backF);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.22, 64, 1, true).rotateX(Math.PI / 2), M({ color: 0xc89a3a, metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide })); rim.castShadow = true; spin.add(rim);
    const rimF = new THREE.Mesh(new THREE.RingGeometry(WHEEL_R - 0.1, WHEEL_R + 0.005, 64), M({ color: 0xe8c050, metalness: 0.7, roughness: 0.3 })); rimF.position.z = 0.11; spin.add(rimF);
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; const pg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 6).rotateX(Math.PI / 2), M_.steel); pg.position.set(Math.cos(a) * (WHEEL_R - 0.05), Math.sin(a) * (WHEEL_R - 0.05), 0.16); spin.add(pg);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), M({ color: 0xfff4c0, emissive: 0xffd060, emissiveIntensity: 1.0 })); bulb.position.set(Math.cos(a + Math.PI / N) * (WHEEL_R - 0.05), Math.sin(a + Math.PI / N) * (WHEEL_R - 0.05), 0.13); spin.add(bulb); }
    spin.traverse(o => { if (o.isMesh) o.castShadow = true; });
    // Schraube (springt ab)
    W.screw = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), M_.steel); W.screw.userData.dynamic = true; scene.add(W.screw); W.screw.visible = false;
  }
  // Buden (Holz mit gestreiftem Dach) an den Platzrändern + Wimpelketten + Ballons
  const booth = (x, z, ry, col, txt) => { const b = new THREE.Group(); b.position.set(x, PLAZA_Y, z); b.rotation.y = ry; fest.add(b);
    b.add(mesh(new THREE.BoxGeometry(3.2, 1.0, 1.4), M_.wood, 0, 0.5, 0)); b.add(mesh(new THREE.BoxGeometry(3.3, 0.06, 1.5), M_.oak, 0, 1.03, 0.0));
    [-1.5, 1.5].forEach(px => b.add(mesh(new THREE.BoxGeometry(0.1, 2.5, 0.1), M_.wood, px, 1.25, -0.6))); [-1.5, 1.5].forEach(px => b.add(mesh(new THREE.BoxGeometry(0.1, 2.3, 0.1), M_.wood, px, 1.15, 0.6)));
    b.add(mesh(new THREE.BoxGeometry(3.2, 2.3, 0.08), M_.wood, 0, 1.4, -0.7));
    const rf = mesh(new THREE.BoxGeometry(3.6, 0.08, 2.0), M({ map: stripeTex('#ffffff', col, 12), roughness: 0.8 }), 0, 2.45, 0.1); rf.rotation.x = 0.18; b.add(rf);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.42), signMat(txt, { w: 768, h: 134, bg: col, color: '#ffffff', font: 'bold 96px Poppins, sans-serif' })); s.position.set(0, 2.05, 0.72); b.add(s);
    for (let k = 0; k < 5; k++) b.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), M({ color: [0xf2c43a, 0xe8443a, 0xd89a4a, 0x8a5a3a, 0xf4f4f4][k], roughness: 0.6 }), -1.2 + k * 0.6, 1.14, 0.25)); };
  booth(-20.5, -10, Math.PI / 2, '#e8443a', 'ZUCKERWATTE'); booth(-20.5, -5.5, Math.PI / 2, '#3a8ae0', 'BRATWURST'); booth(20.5, -9.5, -Math.PI / 2, '#2ab0a0', 'LOSBUDE'); booth(20.5, -5, -Math.PI / 2, '#e86aa0', 'POPCORN');
  booth(-2.5, -14.8, 0, '#f08a2a', 'CRÊPES'); booth(12, -14.8, 0, '#f2c43a', 'LIMO');
  // Wimpelketten (Sägezahn-Fähnchen) zwischen Masten
  const flagC = [0xe8443a, 0xf2c43a, 0x3a8ae0, 0x2ab0a0, 0xe86aa0, 0xffffff];
  const poles = [[-17, -14], [-17, 8], [17, -14], [17, 8], [0, -14], [0, 9]]; poles.forEach(([x, z]) => fest.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.5, 6), M_.frame, x, PLAZA_Y + 3.25, z)));
  const chain = (a, b, n = 22) => { for (let k = 0; k <= n; k++) { const u = k / n; const p = V(a[0] + (b[0] - a[0]) * u, 6.3 - 1.2 * Math.sin(Math.PI * u), a[1] + (b[1] - a[1]) * u); if (k < n) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 3), M({ color: flagC[k % flagC.length], roughness: 0.7, side: THREE.DoubleSide })); fl.rotation.x = Math.PI; fl.position.copy(p).add(V(0, -0.25, 0)); fl.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); fl.scale.z = 0.1; fest.add(fl); } } };
  chain(poles[0], poles[3]); chain(poles[1], poles[2]); chain(poles[4], poles[5]); chain(poles[0], poles[2]); chain(poles[1], poles[3]);
  for (let k = 0; k < 9; k++) { const x = -15 + k * 3.6, z = 10.5 + (k % 2) * 0.6; const bl = mesh(new THREE.SphereGeometry(0.32, 14, 10), M({ color: flagC[k % flagC.length], roughness: 0.25, metalness: 0.1 }), x, PLAZA_Y + 2.6 + (k % 3) * 0.3, z); bl.scale.y = 1.2; fest.add(bl); fest.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 2.4, 3), M_.dark, x, PLAZA_Y + 1.3, z)); }
  const festBanner = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.3), signMat('STADTFEST', { w: 1536, h: 220, bg: '#3a8ae0', color: '#ffffff', font: 'bold 170px Poppins, sans-serif' })); festBanner.position.set(0, 5.4, -14); fest.add(festBanner);
  const fb2 = festBanner.clone(); fb2.position.set(0, 5.4, 9); fb2.rotation.y = Math.PI; fest.add(fb2);

  // ---------- Omas Küche (x = 300) ----------
  const kit = new THREE.Group(); kit.position.copy(KITCHEN); scene.add(kit); W.kitchenG = kit;
  { const wp = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = i * 64 + (j % 2) * 32 + 16, cy = j * 64 + 32; x.fillStyle = '#e88a8a'; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; x.beginPath(); x.arc(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, 5, 0, 7); x.fill(); } x.fillStyle = '#f2c43a'; x.beginPath(); x.arc(cx, cy, 3.5, 0, 7); x.fill(); x.fillStyle = '#8ab878'; x.fillRect(cx - 1, cy + 8, 2, 12); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 2.4); return t; })();
    const wallM = M({ map: wp, roughness: 0.9 }); const KW = 6, KD = 5, KH = 2.8;
    kit.add(mesh(new THREE.BoxGeometry(KW + 0.6, 0.2, KD + 2.4), pbrW('oakP', 1.4, { color: 0xe8c8a0 }), 0, -0.1, 0.9));
    kit.add(mesh(new THREE.BoxGeometry(KW, KH, 0.2), wallM, 0, KH / 2, -KD / 2 - 0.1)); [-1, 1].forEach(sd => kit.add(mesh(new THREE.BoxGeometry(0.2, KH, KD + 2.2), wallM, sd * (KW / 2 + 0.1), KH / 2, 0.9)));
    kit.add(mesh(new THREE.BoxGeometry(KW, KH, 0.2), wallM, 0, KH / 2, KD / 2 + 1.9));
    kit.add(mesh(new THREE.BoxGeometry(KW + 0.6, 0.2, KD + 2.4), M({ color: 0xf4f0e6, roughness: 0.9 }), 0, KH + 0.1, 0.9));
    // Wasserfleck an der Decke (über dem Eimer) 1 cm unter der Decke
    const stain = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), M({ color: 0xc8b890, roughness: 1 })); stain.rotation.x = Math.PI / 2; stain.position.set(0.6, KH - 0.015, 0.4); kit.add(stain);
    // Holzleiste unten
    kit.add(mesh(new THREE.BoxGeometry(KW - 0.02, 0.12, 0.05), M_.oak, 0, 0.06, -KD / 2 + 0.03));
    // Fenster (links, Tageslicht) mit Gardine
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), M({ color: 0xcfe9ff, emissive: 0xcfe9ff, emissiveIntensity: 0.8 })); win.position.set(-KW / 2 + 0.03, 1.6, -0.6); win.rotation.y = Math.PI / 2; kit.add(win);
    [[0, 0.65, 1.6, 0.08], [0, -0.65, 1.6, 0.08]].forEach(() => {});
    const fr = new THREE.Group(); fr.position.set(-KW / 2 + 0.01, 1.6, -0.6); fr.rotation.y = Math.PI / 2; kit.add(fr);
    fr.add(mesh(new THREE.BoxGeometry(1.6, 0.1, 0.1), M_.frameW, 0, 0.65, 0.05)); fr.add(mesh(new THREE.BoxGeometry(1.6, 0.1, 0.1), M_.frameW, 0, -0.65, 0.05)); fr.add(mesh(new THREE.BoxGeometry(0.1, 1.4, 0.1), M_.frameW, -0.75, 0, 0.05)); fr.add(mesh(new THREE.BoxGeometry(0.1, 1.4, 0.1), M_.frameW, 0.75, 0, 0.05)); fr.add(mesh(new THREE.BoxGeometry(0.06, 1.2, 0.08), M_.frameW, 0, 0, 0.06));
    fr.add(mesh(new THREE.BoxGeometry(0.5, 1.5, 0.04), M({ color: 0xf4f4f0, roughness: 1 }), -0.95, 0.05, 0.16)); fr.add(mesh(new THREE.BoxGeometry(0.5, 1.5, 0.04), M({ color: 0xf4f4f0, roughness: 1 }), 0.95, 0.05, 0.16));
    // Tisch + Stühle + Tischdecke (karo)
    const cloth = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#ffffff' : '#d84a4a'; x.fillRect(i * 16, j * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    kit.add(mesh(new THREE.BoxGeometry(1.6, 0.06, 1.0), M_.oak, -0.6, 0.76, 0.7)); kit.add(mesh(new THREE.BoxGeometry(1.7, 0.02, 1.1), M({ map: cloth, roughness: 0.9 }), -0.6, 0.82, 0.7));
    [[-1.3, 0.3], [0.1, 0.3], [-1.3, 1.1], [0.1, 1.1]].forEach(([x, z]) => kit.add(mesh(new THREE.BoxGeometry(0.06, 0.73, 0.06), M_.oak, x, 0.365, z)));
    kit.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.22, 14), M({ color: 0xf4f4f4, roughness: 0.4 }), -0.9, 0.92, 0.6)); kit.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 10), M({ color: 0x4a7ad8, roughness: 0.4 }), -0.3, 0.86, 0.9));
    // Küchenzeile hinten rechts + Herd
    kit.add(mesh(new THREE.BoxGeometry(2.6, 0.9, 0.6), M({ color: 0xa8d0b0, roughness: 0.6 }), 1.4, 0.45, -KD / 2 + 0.32)); kit.add(mesh(new THREE.BoxGeometry(2.64, 0.05, 0.64), M_.white, 1.4, 0.925, -KD / 2 + 0.32));
    [0.6, 1.4, 2.2].forEach(x => kit.add(mesh(new THREE.BoxGeometry(0.04, 0.6, 0.02), M_.steel, x, 0.55, -KD / 2 + 0.63)));
    kit.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), M_.dark, 2.2, 0.965, -KD / 2 + 0.32)); kit.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 16), M({ color: 0xe8443a, roughness: 0.4 }), 2.2, 1.08, -KD / 2 + 0.32));
    // Regal mit Keksdose (blau, Kleeblatt) + Gläsern
    kit.add(mesh(new THREE.BoxGeometry(1.8, 0.05, 0.3), M_.oak, -0.9, 1.72, -KD / 2 + 0.16));
    [[-1.6, 0xe8c050], [-1.25, 0xd84a4a], [-0.2, 0xf4f4f4]].forEach(([x, c]) => kit.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 12), M({ color: c, roughness: 0.3 }), x, 1.86, -KD / 2 + 0.16)));
    // Babyfoto (gerahmt) an der Wand
    const bf = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 320; const x = c.getContext('2d'); x.fillStyle = '#e8dcc8'; x.fillRect(0, 0, 256, 320); x.fillStyle = '#c8d8e0'; x.fillRect(24, 24, 208, 272);
      x.fillStyle = '#e8f0f4'; x.beginPath(); x.ellipse(128, 190, 80, 50, 0, 0, 7); x.fill(); x.strokeStyle = '#8aa0b0'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#f2c9a0'; x.beginPath(); x.arc(118, 180, 22, 0, 7); x.fill(); x.fillStyle = '#9ad0e8'; x.fillRect(138, 168, 40, 26);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    kit.add(mesh(new THREE.BoxGeometry(0.52, 0.64, 0.04), M_.oak, 1.6, 1.85, -KD / 2 + 0.02)); const bp = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.56), M({ map: bf, roughness: 0.7 })); bp.position.set(1.6, 1.85, -KD / 2 + 0.065); kit.add(bp);
    W.babyPhoto = V(KITCHEN.x + 1.6, 1.85, KITCHEN.z - KD / 2 + 0.1);
    // Lampe an der Decke
    kit.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.6, 4), M_.dark, -0.6, KH - 0.3, 0.7)); kit.add(mesh(new THREE.ConeGeometry(0.3, 0.25, 16, 1, true), M({ color: 0xf2c43a, side: THREE.DoubleSide }), -0.6, KH - 0.65, 0.7));
    W.KD = KD; W.KH = KH;
  }
  // ---------- Krankenhaus-Rückblende (x = 400) ----------
  const hos = new THREE.Group(); hos.position.copy(HOSP); scene.add(hos);
  { const HW = 6, HD = 5, HH = 2.9; const wm = M({ color: 0xa8b4b8, roughness: 0.9 });
    hos.add(mesh(new THREE.BoxGeometry(HW + 0.6, 0.2, HD + 0.6), M({ color: 0xc8d4d0, roughness: 0.7 }), 0, -0.1, 0));
    hos.add(mesh(new THREE.BoxGeometry(HW, HH, 0.2), wm, 0, HH / 2, -HD / 2 - 0.1)); [-1, 1].forEach(sd => hos.add(mesh(new THREE.BoxGeometry(0.2, HH, HD + 0.4), wm, sd * (HW / 2 + 0.1), HH / 2, 0)));
    hos.add(mesh(new THREE.BoxGeometry(HW + 0.6, 0.2, HD + 0.6), wm, 0, HH + 0.1, 0));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), M({ color: 0x1a2a4a, emissive: 0x18284a, emissiveIntensity: 0.6 })); win.position.set(1.4, 1.6, -HD / 2 + 0.03); hos.add(win);
    hos.add(mesh(new THREE.BoxGeometry(1.8, 0.1, 0.1), M_.frameW, 1.4, 2.25, -HD / 2 + 0.06)); hos.add(mesh(new THREE.BoxGeometry(1.8, 0.1, 0.1), M_.frameW, 1.4, 0.95, -HD / 2 + 0.06));
    hos.add(mesh(new THREE.SphereGeometry(0.12, 12, 8), M({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: 1 }), 1.0, 2.0, -HD / 2 + 0.06));
    // Brutkasten: Wagen + Glashaube
    const inc = new THREE.Group(); inc.position.set(0.2, 0, -0.4); hos.add(inc);
    inc.add(mesh(new THREE.BoxGeometry(1.2, 0.7, 0.7), M({ color: 0xd8dce0, roughness: 0.5 }), 0, 0.55, 0)); [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]].forEach(([x, z]) => inc.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), M_.dark, x, 0.1, z)));
    inc.add(mesh(new THREE.BoxGeometry(1.0, 0.06, 0.55), M({ color: 0xf4f4f4 }), 0, 0.93, 0));
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.12, 24, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); dome.position.set(0, 0.96, 0); dome.rotation.y = Math.PI / 2; dome.rotation.order = 'YXZ'; inc.add(dome);
    // Baby (winzig, eingewickelt)
    inc.add(mesh(new THREE.CapsuleGeometry(0.08, 0.16, 6, 10).rotateZ(Math.PI / 2), M({ color: 0xbfe0f4, roughness: 0.9 }), 0.05, 1.03, 0)); inc.add(mesh(new THREE.SphereGeometry(0.07, 12, 10), M({ color: 0xf2c9a0, roughness: 0.6 }), -0.17, 1.04, 0));
    // Monitor
    hos.add(mesh(new THREE.BoxGeometry(0.06, 1.4, 0.06), M_.steel, 1.2, 0.7, -0.6)); hos.add(mesh(new THREE.BoxGeometry(0.5, 0.36, 0.1), M_.dark, 1.2, 1.5, -0.6));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), M({ color: 0x0a2a1a, emissive: 0x30ff60, emissiveIntensity: 0.4 })); scr.position.set(1.2, 1.5, -0.545); hos.add(scr);
    // Stuhl
    const ch = new THREE.Group(); ch.position.set(-1.0, 0, 0.2); ch.rotation.y = 1.0; hos.add(ch); ch.add(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), M({ color: 0x5a7a9a }), 0, 0.46, 0)); ch.add(mesh(new THREE.BoxGeometry(0.5, 0.55, 0.06), M({ color: 0x5a7a9a }), 0, 0.75, -0.23)); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([a, b]) => ch.add(mesh(new THREE.BoxGeometry(0.04, 0.44, 0.04), M_.steel, a, 0.22, b)));
    W.hospChair = V(HOSP.x - 1.0, 0, HOSP.z + 0.2); W.incub = V(HOSP.x + 0.2, 1.0, HOSP.z - 0.4);
  }

  bakeStatic(town); bakeStatic(kit); bakeStatic(hos);

  // ---------- Dynamische Requisiten ----------
  const dyn = (o) => { o.userData.dynamic = true; scene.add(o); o.visible = false; return o; };
  // Brotscheibe mit Marmelade (rot oben)
  W.bread = dyn(new THREE.Group()); { W.bread.add(mesh(new THREE.BoxGeometry(0.2, 0.025, 0.18), M({ color: 0xe8c890, roughness: 0.8 }), 0, 0, 0)); W.bread.add(mesh(new THREE.BoxGeometry(0.22, 0.03, 0.2), M({ color: 0xb87a3a, roughness: 0.8 }), 0, -0.003, 0)); const jam = mesh(new THREE.BoxGeometry(0.18, 0.012, 0.16), M({ color: 0xd8202a, roughness: 0.2, metalness: 0.05, envMapIntensity: 1.2 }), 0, 0.019, 0); W.bread.add(jam);
    W.splat = dyn(new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), M({ color: 0xc81a24, roughness: 0.2 }))); W.splat.rotation.x = -Math.PI / 2; }
  W.coin = dyn(new THREE.Group()); { const cm = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 20), M({ color: 0xe8c050, metalness: 0.9, roughness: 0.25, envMapIntensity: 1.4 }), 0, 0, 0); cm.rotation.x = Math.PI / 2; W.coin.add(cm); const inner = mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 20), M({ color: 0xc8ccd0, metalness: 0.9, roughness: 0.25 }), 0, 0, 0); inner.rotation.x = Math.PI / 2; W.coin.add(inner); }
  W.flowerpot = dyn(new THREE.Group()); { W.flowerpot.add(mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 12), M({ color: 0xb8643a }), 0, 0, 0)); for (let k = 0; k < 5; k++) W.flowerpot.add(mesh(new THREE.IcosahedronGeometry(0.08, 0), M({ color: k % 2 ? 0xe84a7a : 0x5fae3a, flatShading: true }), Math.cos(k) * 0.08, 0.18 + (k % 2) * 0.05, Math.sin(k) * 0.08)); }
  W.roll = dyn(mesh(new THREE.SphereGeometry(0.1, 12, 8), M({ color: 0xd89a4a, roughness: 0.65 }))); W.roll.scale.set(1.3, 0.75, 0.9);
  W.bag = dyn(new THREE.Group()); W.bag.add(mesh(new THREE.BoxGeometry(0.28, 0.36, 0.14), M({ color: 0xe8d8b8, roughness: 0.9 }), 0, 0, 0));
  W.tin = dyn(new THREE.Group()); { const tc = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#2a5ab0'; x.fillRect(0, 0, 512, 128); for (let i = 0; i < 4; i++) { x.save(); x.translate(64 + i * 128, 64); clover(x, 0, 0, 70, 'norm'); x.restore(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
    W.tin.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.2, 24, 1, true), M({ map: tc, roughness: 0.3, metalness: 0.5, side: THREE.DoubleSide }), 0, 0.1, 0)); W.tin.add(mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.01, 24), M({ color: 0xc8ccd4, metalness: 0.7, roughness: 0.3 }), 0, 0.005, 0));
    const lid = new THREE.Group(); lid.position.set(-0.17, 0.2, 0); W.tin.add(lid); lid.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 24), M({ color: 0x2a5ab0, metalness: 0.5, roughness: 0.3 }), 0.17, 0.015, 0)); W.tinLid = lid;
    W.cookie = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 14), M({ color: 0xc8904a, roughness: 0.8 }), 0, 0.03, 0); W.tin.add(W.cookie); }
  W.bucket = dyn(new THREE.Group()); { W.bucket.add(mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.32, 18, 1, true), M({ color: 0x9aa0a8, metalness: 0.8, roughness: 0.35, side: THREE.DoubleSide }), 0, 0.16, 0)); W.bucket.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.01, 18), M({ color: 0x8a9098, metalness: 0.8 }), 0, 0.005, 0)); W.bucket.add(mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.01, 18), M_.water, 0, 0.16, 0)); const h = mesh(new THREE.TorusGeometry(0.19, 0.01, 6, 16, Math.PI), M_.steel, 0, 0.32, 0); W.bucket.add(h); }
  W.bucket2 = dyn(W.bucket.clone()); W.bucket2.userData.dynamic = true;
  W.drops = [...Array(3)].map(() => dyn(mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.05, transparent: true, opacity: 0.8, clearcoat: 1 }))));
  W.dropRing = dyn(new THREE.Mesh(new THREE.RingGeometry(0.03, 0.05, 16), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }))); W.dropRing.rotation.x = -Math.PI / 2;
  W.ladder = dyn(new THREE.Group()); { const lm = M({ color: 0xb8bcc2, metalness: 0.7, roughness: 0.35 }); [-0.25, 0.25].forEach(x => W.ladder.add(mesh(new THREE.BoxGeometry(0.06, 7.2, 0.08), lm, x, 3.6, 0))); for (let k = 0; k < 20; k++) W.ladder.add(mesh(new THREE.BoxGeometry(0.5, 0.04, 0.05), lm, 0, 0.3 + k * 0.35, 0)); }
  W.tile = dyn(mesh(new THREE.BoxGeometry(0.34, 0.03, 0.42), M({ color: 0xc0583e, roughness: 0.7 })));
  W.sunBeam = dyn(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.4, 22, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })));
  // Konfetti (Hauptgewinn) und Spritzwasser (Brunnen)
  W.confetti = dyn(new THREE.Group()); { const cr = rng(9); for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ color: flagC[i % flagC.length], side: THREE.DoubleSide })); m.userData = { x: (cr() - 0.5) * 6, z: (cr() - 0.5) * 4, y0: 4 + cr() * 2.5, v: 0.6 + cr() * 0.7, ph: cr() * 6 }; W.confetti.add(m); } }
  W.splash = dyn(new THREE.Group()); { const cr = rng(5); const sm = new THREE.MeshPhysicalMaterial({ color: 0xe8f8ff, roughness: 0.05, transparent: true, opacity: 0.75, depthWrite: false, emissive: 0xa8d8f0, emissiveIntensity: 0.25 });
    for (let i = 0; i < 140; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05 + cr() * 0.07, 6, 5), sm); const a = cr() * Math.PI * 2, sp = 1 + cr() * 3.2; m.userData = { vx: Math.cos(a) * sp * 0.7, vz: Math.sin(a) * sp * 0.5, vy: 3 + cr() * 6.5 }; W.splash.add(m); }
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.8, 1, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xf4fbff, roughness: 0.1, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); W.splashCol = col; W.splash.add(col); }
  // Glitzer um eine Anzeige (beim Aufblühen)
  W.sparkle = dyn(new THREE.Group()); { const cr = rng(21); for (let i = 0; i < 26; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ color: i % 2 ? 0x9aff9a : 0xffe680, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.userData = { a: cr() * 6.28, r: 0.4 + cr() * 0.6, y: (cr() - 0.5) * 0.6, v: 0.6 + cr() }; W.sparkle.add(m); } }

  // ---------- Figuren ----------
  const make = (spec, luck, s = 1) => { const a = createAvatar(spec); a.rotation.order = 'YXZ'; a.scale.setScalar(s); scene.add(a);
    if (spec.chef) a.userData.head.add(chefHat());
    if (spec.glasses) a.userData.head.add(glasses());
    a.userData.face.material.emissive = new THREE.Color(0x000000);
    // Glückszahl-Sprite (Weltkoordinaten, folgt dem Kopf)
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: luckTex(luck, luckState(luck)), transparent: true, depthWrite: false })); sp.renderOrder = 10; sp.userData.dynamic = true; scene.add(sp);
    a.userData.luck = { val: luck, state: luckState(luck), sprite: sp, tc: -9, base: 0.62, show: true };
    return a; };
  W.nils = make(CAST.nils, 0, 0.92); W.oma = make(CAST.oma, 1000, 0.96); W.omaJung = make(CAST.omaJung, 200, 0.98); W.kevin = make(CAST.kevin, 999, 0.92);
  W.baecker = make(CAST.baecker, LUCK.baecker); W.ansager = make(CAST.ansager, LUCK.ansager);
  W.adults = [...Array(22)].map((_, i) => make(extraSpec(i + 1), extraLuck(i + 1)));
  // Lichter Innenräume
  W.roomLights = [[KITCHEN.x - 2.2, 1.8, KITCHEN.z - 0.6, 0xdff0ff, 9], [KITCHEN.x - 0.6, 2.1, KITCHEN.z + 0.7, 0xffe0b0, 5]].map(([x, y, z, c, on]) => { const l = new THREE.PointLight(c, 0, 9, 1.2); l.position.set(x, y, z); l.userData.on = on; scene.add(l); return l; });
  W.hospLights = [[HOSP.x + 1.0, 2.2, HOSP.z - 1.8, 0xfff0d0, 2.5], [HOSP.x - 0.6, 2.4, HOSP.z + 1.0, 0xffe8c8, 1.5]].map(([x, y, z, c, on]) => { const l = new THREE.PointLight(c, 0, 9, 1.2); l.position.set(x, y, z); l.userData.on = on; scene.add(l); return l; });
  W.M = M_;
  return W;
}
function chefHat() {
  const g = new THREE.Group(); const m = M({ color: 0xffffff, roughness: 0.8 }); const S = 0.36;
  g.add(mesh(new THREE.CylinderGeometry(0.66 * S, 0.64 * S, 0.5 * S, 20), m, 0, 1.18 * S, 0));
  [[0, 0], [0.3, 0.2], [-0.3, 0.2], [0, -0.3], [0.25, -0.2], [-0.25, -0.2]].forEach(([x, z]) => g.add(mesh(new THREE.SphereGeometry(0.36 * S, 14, 10), m, x * S, 1.62 * S, z * S)));
  return g;
}
function glasses() {
  const g = new THREE.Group(); const S = 0.36; const m = M({ color: 0x5a3a7a, roughness: 0.4, metalness: 0.3 });
  [-0.24, 0.24].forEach(x => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.15 * S, 0.022 * S, 6, 20), m); r.position.set(x * S, 0.64 * S, 0.70 * S); g.add(r); });
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.16 * S, 0.03 * S, 0.03 * S), m); br.position.set(0, 0.68 * S, 0.70 * S); g.add(br);
  [-1, 1].forEach(sd => { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03 * S, 0.03 * S, 0.62 * S), m); arm.position.set(sd * 0.6 * S, 0.68 * S, 0.38 * S); g.add(arm); });
  return g;
}
