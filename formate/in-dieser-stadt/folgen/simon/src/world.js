// Welt der Simon-Folge: Kleinstadt „Stillbach“ – moderne Innenstadt mit roter Backsteinkirche (Wahrzeichen, Simon sitzt oben),
// Kirchplatz mit Brunnen, Promenade mit der langen Bank bis zum Bahnhof, Querstraße mit Bus, Kinderzimmer bei HOME (x = 300).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PAL } from './art.js';
import { M, mesh, rng, boxUV, pbrW } from './assets.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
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
    asphalt: pbrW('asphalt2', 3.0, { color: 0xb8b8bc, normal: 0.8 }), kerb: pbrW('stoneP', 1.2, { color: 0xc8c4bc }),
    paint: M({ color: 0xf4f4f0, roughness: 0.7 }), rail: M({ color: 0x8a8e94, metalness: 0.9, roughness: 0.3 }),
    leaves: PAL.leaves.map(c => pbrW('grass', 1.1, { color: new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.45).getHex(), extra: { flatShading: true } })), bark: pbrW('bark', 1.4, { color: 0xc8b8a8 }),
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


// ---------- Neue Bausteine (Haustier-Folge) ----------
const PASTEL = [0xf6d8b8, 0xf2c4c4, 0xcfe4d0, 0xf4e6a8, 0xd4dcf0, 0xf8eadc, 0xe8cce0, 0xd8ecec, 0xf0d0a0, 0xe4d8c8];
let PMAT = null;
function pastelMats() { if (PMAT) return PMAT; PMAT = PASTEL.map((c, i) => pbrW(i % 3 === 2 ? 'stuccoW' : i % 3 === 1 ? 'plasterP' : 'plasterW', 2.4, { color: c })); return PMAT; }
/** Giebelhaus (Kleinstadt), Front nach +z. o: {w,d,floors,seed,color,shop:{text,bg,fg,awning},door} */
function gableHouse(o) {
  const M_ = mats(); const g = new THREE.Group(); const r = rng(o.seed * 31 + 7);
  const fh = 3.0, gf = 3.3, H = gf + (o.floors - 1) * fh, w = o.w, d = o.d;
  const fm = o.mat || pastelMats()[o.seed % PASTEL.length];
  g.add(mesh(boxUV(w, H, d, 3), fm, 0, H / 2, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.12, 0.5, d + 0.12), M_.stone, 0, 0.25, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.16, 0.18, d + 0.16), M_.trim, 0, gf, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.24, 0.22, d + 0.24), M_.trim, 0, H + 0.11, 0));
  const roofM = o.seed % 4 === 0 ? M({ color: 0x6a5a56, roughness: 0.8 }) : M_.roof;
  const roof = gableRoof(w, d, Math.min(4.2, d * 0.5), roofM, 0.45); roof.position.y = H + 0.22; g.add(roof);
  // Giebel-Dachfenster
  if (r() < 0.6) { const dw = new THREE.Group(); dw.position.set((r() - 0.5) * (w - 3), H + 0.9, d / 4 + 0.3); g.add(dw); dw.add(mesh(new THREE.BoxGeometry(1.4, 1.3, 1.6), fm, 0, 0.5, 0)); const rf = gableRoof(1.6, 1.4, 0.7, roofM, 0.12); rf.rotation.y = 0; rf.position.y = 1.18; dw.add(rf); windowAt(dw, 0, 0.5, 0.8, 0, 0.7, 0.8, M_.frameW, false); }
  // Schornstein
  g.add(mesh(new THREE.BoxGeometry(0.6, 1.8, 0.6), pbrW('brick', 1.4), w * 0.3 * (r() < 0.5 ? 1 : -1), H + 2.1, -d * 0.15));
  const cols = Math.max(2, Math.floor(w / 2.1));
  const shutters = r() < 0.55; const shC = [0x3f7a55, 0x4a6a9a, 0x9a4a3a, 0xf4f4f4][o.seed % 4];
  for (let f = 1; f < o.floors; f++) for (let c = 0; c < cols; c++) {
    const wx = -w / 2 + (c + 0.5) * w / cols, wy = gf + (f - 1) * fh + 1.5;
    windowAt(g, wx, wy, d / 2, 0, 1.0, 1.35, M_.frameW, true);
    if (o.back) windowAt(g, wx, wy, -d / 2, Math.PI, 1.0, 1.35, M_.frameW, false);
    if (shutters) [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.42, 1.45, 0.06), M({ color: shC, roughness: 0.6 }), wx + sd * 0.8, wy, d / 2 + 0.07)));
    if (r() < 0.25) { g.add(mesh(new THREE.BoxGeometry(1.2, 0.22, 0.3), M({ color: 0x9a5a3a }), wx, wy - 0.85, d / 2 + 0.3)); for (let k = 0; k < 5; k++) g.add(mesh(new THREE.IcosahedronGeometry(0.11, 0), M({ color: [0xd84a5a, 0xf2c14e, 0xffffff, 0xe86aa0][k % 4], flatShading: true }), wx - 0.4 + k * 0.2, wy - 0.66, d / 2 + 0.32)); }
  }
  if (o.sides) { for (let f = 1; f < o.floors; f++) [-1, 1].forEach(sd => windowAt(g, sd * w / 2, gf + (f - 1) * fh + 1.5, 0, sd * Math.PI / 2, 1.0, 1.3, M_.frameW, false)); }
  // Erdgeschoss
  const sh = o.shop;
  if (sh) {
    const gw = Math.min(w - 1.6, 5.2);
    [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.14, 2.5, 0.16), M_.frame, sd * gw / 2, 1.55, d / 2 + 0.08)));
    g.add(mesh(new THREE.BoxGeometry(gw + 0.14, 0.14, 0.18), M_.frame, 0, 2.86, d / 2 + 0.09));
    const shopGl = new THREE.Mesh(new THREE.PlaneGeometry(gw - 0.1, 2.3), M_.glassShop); shopGl.position.set(0, 1.6, d / 2 + 0.04); g.add(shopGl);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(gw, 4.6), 0.62), signMat(sh.text, { w: 1024, h: 140, bg: sh.bg, color: sh.fg, font: 'bold 96px Poppins, sans-serif' }));
    sg.position.set(0, 3.15, d / 2 + 0.16); g.add(sg); g.add(mesh(new THREE.BoxGeometry(Math.min(gw, 4.6) + 0.12, 0.72, 0.1), M_.frame, 0, 3.15, d / 2 + 0.08));
    if (sh.awning) { const aw = mesh(new THREE.BoxGeometry(gw + 0.4, 0.07, 1.4), M({ map: stripeTex(sh.awning[0], sh.awning[1]), roughness: 0.8 }), 0, 2.72, d / 2 + 0.75); aw.rotation.x = 0.3; g.add(aw); }
    const dx = (gw / 2 + w / 2) / 2; if (w / 2 - gw / 2 > 1.3) { g.add(mesh(new THREE.BoxGeometry(1.05, 2.15, 0.08), M_.door, dx, 1.08, d / 2 + 0.05)); g.add(mesh(new THREE.BoxGeometry(1.25, 2.3, 0.04), M_.trim, dx, 1.15, d / 2 + 0.02)); }
  } else {
    g.add(mesh(new THREE.BoxGeometry(1.35, 2.4, 0.06), M_.trim, -w / 4, 1.2, d / 2 + 0.03)); g.add(mesh(new THREE.BoxGeometry(1.05, 2.2, 0.1), M_.door, -w / 4, 1.1, d / 2 + 0.07));
    windowAt(g, w / 4, 1.7, d / 2, 0, 1.0, 1.25, M_.frameW, true);
  }
  g.userData = { H, w, d };
  return g;
}
/** Hecke / Busch */
function bush(g, x, z, y0 = 0, s = 1, c = 1) { const M_ = mats(); for (let k = 0; k < 3; k++) g.add(mesh(new THREE.IcosahedronGeometry(0.55 * s, 0), M_.leaves[(k + c) % 4], x + (k - 1) * 0.5 * s, y0 + 0.45 * s, z + (k % 2) * 0.2)); }
/** Glühbirnen-Kette zwischen zwei Punkten (Emissiv) */
function bulbs(g, a, b, n, sag, colors, list) {
  const M_ = mats(); const wire = new THREE.CatmullRomCurve3([a, a.clone().lerp(b, 0.5).add(V(0, -sag, 0)), b]);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(wire, 24, 0.012, 4, false), M_.dark); g.add(tube);
  for (let i = 0; i <= n; i++) { const p = wire.getPoint(i / n); const c = colors[i % colors.length]; const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, roughness: 0.4 })); m.position.copy(p).add(V(0, -0.08, 0)); g.add(m); if (list) list.push(m.material); }
}
// Kirmes-Streifenmaterial
const stripeM = (a, b, n = 12) => M({ map: stripeTex(a, b, n), roughness: 0.7 });
function tex2d(draw, w = 512, h = 256) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/** Bude (Kirmes): Front nach +z. o: {w,d,h,stripe:[a,b],sign,signBg,signFg,counter} */
function booth(o) {
  const M_ = mats(); const g = new THREE.Group(); const w = o.w, d = o.d, h = o.h || 2.8;
  g.add(mesh(new THREE.BoxGeometry(w, 0.25, d), M_.wood, 0, 0.125, 0));
  g.add(mesh(boxUV(w, h, 0.12, 2), stripeM(o.stripe[0], o.stripe[1], 10), 0, 0.25 + h / 2, -d / 2 + 0.06));
  [-1, 1].forEach(sd => g.add(mesh(new THREE.BoxGeometry(0.12, h, d - 0.14), stripeM(o.stripe[0], o.stripe[1], 6), sd * (w / 2 - 0.06), 0.25 + h / 2, 0.01)));
  g.add(mesh(new THREE.BoxGeometry(w + 0.5, 0.1, d + 0.9), pbrW('jersey', 1.2, { color: o.roof || 0xfffaf0 }), 0, 0.25 + h + 0.25, 0.25));
  // Zackenrand vorne
  for (let i = 0; i < Math.round(w / 0.5); i++) { const tri = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.35, 3), M({ color: i % 2 ? o.stripe[0] : o.stripe[1], roughness: 0.7 })); tri.rotation.x = Math.PI; tri.rotation.y = Math.PI / 6; tri.position.set(-w / 2 - 0.25 + 0.25 + i * 0.5 + 0.25, 0.25 + h + 0.03, d / 2 + 0.68); tri.scale.z = 0.25; g.add(tri); }
  if (o.counter !== false) { g.add(mesh(new THREE.BoxGeometry(w - 0.24, 1.0, 0.5), M_.wood, 0, 0.75, d / 2 - 0.3)); g.add(mesh(new THREE.BoxGeometry(w - 0.12, 0.08, 0.62), M_.oak, 0, 1.29, d / 2 - 0.3)); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w + 0.2, 4.6), 0.75), signMat(o.sign, { w: 1024, h: 170, bg: o.signBg, color: o.signFg, font: 'bold 110px Poppins, sans-serif' }));
  sg.position.set(0, 0.25 + h + 0.72, d / 2 + 0.75); g.add(sg); g.add(mesh(new THREE.BoxGeometry(Math.min(w + 0.2, 4.6) + 0.12, 0.85, 0.08), M_.dark, 0, 0.25 + h + 0.72, d / 2 + 0.7));
  g.userData = { w, d, h };
  return g;
}


// ---------- Ortsmarken (Weltkoordinaten) ----------
export const PLAZA_Y = 0.15;     // Kirchplatz (Oberkante)
export const PROM_Y = 0.10;      // Promenade (Oberkante, 5 cm tiefer als der Platz)
export const ROAD_Y = 0.05;
export const FOUNT = V(0, PLAZA_Y, 2);          // Brunnen
export const TOWER = V(0, PLAZA_Y, -20);        // Kirchturm (Mitte), Front bei z = -15.9
export const TOWER_H = 22;                      // Oberkante Turmplattform über Platz
export const BENCH_X = -4.6;                    // Bank: Sitzfläche entlang z, Leute schauen nach +x
export const ROADZ = [38, 45];                  // Querstraße (Bus)
export const STATION_Z = 92;                    // Bahnhof (Front nach -z)
export const HOME = V(300, 0, 0);               // Kinderzimmer
// Sitzplätze der Bank: Abstand 1,5 m (≥ Figurenbreite), Lücke an der Querstraße
export const SEATS = [];
for (let z = 7.5; z < 87.5; z += 1.5) { if (z > ROADZ[0] - 0.9 && z < ROADZ[1] + 0.9) continue; SEATS.push(V(BENCH_X, (z < 20 ? PLAZA_Y : PROM_Y) + 0.46, z)); }

export function buildWorld(scene) {
  const M_ = mats(); const W = { nightMats: [], homeLights: [] }; const r = rng(77);
  const town = new THREE.Group(); scene.add(town);
  const brickRed = pbrW('brick', 1.4, { color: 0xffb8a0 }), brickDark = pbrW('brick', 1.4, { color: 0xc8907a });
  // Grund (endet vor dem Innenraum bei x = 300)
  const gr = mesh(new THREE.PlaneGeometry(520, 520), M_.ground); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; town.add(gr);
  // Kirchplatz (Granit), z -24..20
  town.add(mesh(new THREE.BoxGeometry(50, PLAZA_Y, 44), pbrW('graniteP', 2.0, { color: 0xf4ece2 }), 0, PLAZA_Y / 2, -2));
  // Pflasterring um den Brunnen (5 cm über dem Platz)
  town.add(mesh(new THREE.CylinderGeometry(6.2, 6.2, 0.05, 48), pbrW('herringP', 1.4, { color: 0xe8d8c8 }), FOUNT.x, PLAZA_Y + 0.025, FOUNT.z));
  // Promenade (Betonsteine) zwischen Platz und Bahnhof, unterbrochen von der Querstraße
  const prom = pbrW('pavers', 2.2, { color: 0xe4e0d8 });
  town.add(mesh(new THREE.BoxGeometry(22, PROM_Y, ROADZ[0] - 20), prom, 0, PROM_Y / 2, (20 + ROADZ[0]) / 2));
  town.add(mesh(new THREE.BoxGeometry(22, PROM_Y, 90 - ROADZ[1]), prom, 0, PROM_Y / 2, (ROADZ[1] + 90) / 2));
  // Straßen: Querstraße (Bus), Ringstraßen um den Platz, Bahnhofsvorplatz
  const road = (x, z, w, d) => town.add(mesh(new THREE.BoxGeometry(w, ROAD_Y, d), M_.asphalt, x, ROAD_Y / 2, z));
  road(0, (ROADZ[0] + ROADZ[1]) / 2, 300, ROADZ[1] - ROADZ[0]); road(-31, -2, 7, 240); road(31, -2, 7, 240); road(0, -52, 200, 7);
  for (let x = -120; x < 120; x += 4) if (Math.abs(x) > 12) town.add(mesh(new THREE.BoxGeometry(2, 0.02, 0.15), M_.paint, x, ROAD_Y + 0.012, 41.5));
  for (let k = 0; k < 9; k++) town.add(mesh(new THREE.BoxGeometry(0.55, 0.02, ROADZ[1] - ROADZ[0] - 0.8), M_.paint, -5.6 + k * 1.4, ROAD_Y + 0.012, 41.5));
  [ROADZ[0] - 0.15, ROADZ[1] + 0.15].forEach(z => town.add(mesh(new THREE.BoxGeometry(300, 0.2, 0.3), M_.kerb, 0, 0.1, z)));
  for (let z = -100; z < 100; z += 4) [-31, 31].forEach(x => town.add(mesh(new THREE.BoxGeometry(0.15, 0.02, 2), M_.paint, x, ROAD_Y + 0.012, z)));

  W.blocks = [];
  const add = (g, x, z, ry) => { g.position.set(x, 0, z); g.rotation.y = ry; town.add(g); W.blocks.push(g); return g; };
  let seed = 3;
  // ---------- Wahrzeichen: rote Backsteinkirche mit flachem Turm (Simon sitzt oben) ----------
  { const ch = new THREE.Group(); ch.position.copy(TOWER); town.add(ch); W.church = ch;
    const H = TOWER_H, tw = 8;
    ch.add(mesh(boxUV(tw, H, tw, 3), brickRed, 0, H / 2, 0));
    ch.add(mesh(new THREE.BoxGeometry(tw + 0.3, 0.9, tw + 0.3), M_.stone, 0, 0.45, 0));                 // Sockel
    [6, 12.5, 18].forEach(y => ch.add(mesh(new THREE.BoxGeometry(tw + 0.2, 0.3, tw + 0.2), M({ color: 0xf2ece0, roughness: 0.6 }), 0, y, 0)));
    // Plattform + Zinnen-Brüstung (Simon sitzt auf der Vorderkante)
    ch.add(mesh(new THREE.BoxGeometry(tw + 0.8, 0.5, tw + 0.8), M({ color: 0xf2ece0, roughness: 0.6 }), 0, H + 0.25, 0));
    for (let i = 0; i < 5; i++) [-1, 1].forEach(sd => { if (!(sd > 0 && i > 0 && i < 4)) ch.add(mesh(new THREE.BoxGeometry(0.9, 1.0, 0.6), brickDark, -3.6 + i * 1.8, H + 1.0, sd * (tw / 2 + 0.05))); if (i > 0 && i < 4) ch.add(mesh(new THREE.BoxGeometry(0.6, 1.0, 0.9), brickDark, sd * (tw / 2 + 0.05), H + 1.0, -3.6 + i * 1.8)); });
    // kleine Kupferspitze hinten (Silhouette)
    const sp = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6, 8), M({ color: 0x5fb8a0, roughness: 0.55, metalness: 0.35 })); sp.position.set(0, H + 3.5, -2.6); sp.rotation.y = Math.PI / 8; sp.castShadow = true; ch.add(sp);
    ch.add(mesh(new THREE.BoxGeometry(2.2, 0.6, 2.2), brickDark, 0, H + 0.8, -2.6));
    ch.add(mesh(new THREE.SphereGeometry(0.3, 12, 8), M_.gold, 0, H + 6.6, -2.6));
    // Turmuhr (Front) mit goldenem Ring
    const clockT = tex2d((x, w, h) => { x.fillStyle = '#fbf6ea'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 6, 0, 7); x.fill(); x.lineWidth = 14; x.strokeStyle = '#2a2a2a'; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillStyle = '#2a2a2a'; x.fillRect(w / 2 + Math.cos(a) * 190 - 9, h / 2 + Math.sin(a) * 190 - 9, 18, 18); } x.lineCap = 'round'; x.lineWidth = 16; x.beginPath(); x.moveTo(256, 256); x.lineTo(256, 110); x.stroke(); x.lineWidth = 20; x.beginPath(); x.moveTo(256, 256); x.lineTo(345, 300); x.stroke(); }, 512, 512);
    const clk = new THREE.Mesh(new THREE.CircleGeometry(1.8, 40), M({ map: clockT, roughness: 0.5 })); clk.position.set(0, 15.2, tw / 2 + 0.06); ch.add(clk);
    ch.add(mesh(new THREE.TorusGeometry(1.86, 0.14, 8, 40), M_.gold, 0, 15.2, tw / 2 + 0.1));
    // Schallarkaden
    [-1.6, 0, 1.6].forEach(x => { ch.add(mesh(new THREE.BoxGeometry(0.9, 2.6, 0.2), M_.dark, x, 20.1, tw / 2 + 0.04)); ch.add(mesh(new THREE.BoxGeometry(1.1, 0.15, 0.3), M({ color: 0xf2ece0 }), x, 21.5, tw / 2 + 0.1)); });
    // Portal (Spitzbogen) mit Treppe
    ch.add(mesh(new THREE.BoxGeometry(3.4, 4.6, 0.4), M_.stone, 0, 2.3, tw / 2 + 0.2)); ch.add(mesh(new THREE.BoxGeometry(2.4, 3.8, 0.2), M_.door, 0, 1.9, tw / 2 + 0.44));
    const arc = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.4, 24, 1, false, 0, Math.PI), M_.stone); arc.rotation.z = Math.PI / 2; arc.rotation.y = Math.PI / 2; arc.position.set(0, 4.6, tw / 2 + 0.2); ch.add(arc);
    [0, 1, 2].forEach(k => ch.add(mesh(new THREE.BoxGeometry(6 - k * 0.8, 0.15 + k * 0.12, 1.8 - k * 0.5), M_.granite, 0, (0.15 + k * 0.12) / 2, tw / 2 + 0.9 - k * 0.25)));
    // Spitzbogenfenster seitlich am Turm
    [-1, 1].forEach(sd => [8.5, 14].forEach(y => { const p = new THREE.Group(); p.position.set(sd * tw / 2, y, 0); p.rotation.y = sd * Math.PI / 2; ch.add(p); p.add(mesh(new THREE.BoxGeometry(1.3, 3.0, 0.14), M_.stone, 0, 0, 0.07)); p.add(mesh(new THREE.BoxGeometry(0.9, 2.6, 0.06), M_.glass, 0, 0, 0.16)); }));
    // Kirchenschiff dahinter (auf dem Grund)
    const nave = new THREE.Group(); nave.position.set(0, 0, -16); ch.add(nave);
    nave.add(mesh(boxUV(14, 13, 24, 3), brickRed, 0, 6.5, -2)); const rf = gableRoof(24, 14, 7, M({ color: 0x5a4a48, roughness: 0.8 }), 0.5); rf.rotation.y = 0; rf.position.set(0, 13.15, -2); nave.add(rf);
    nave.add(mesh(new THREE.BoxGeometry(14.3, 0.3, 24.3), M({ color: 0xf2ece0 }), 0, 13.0, -2));
    for (let k = 0; k < 4; k++) [-1, 1].forEach(sd => { const p = new THREE.Group(); p.position.set(sd * 7, 6.5, -10 + k * 5); p.rotation.y = sd * Math.PI / 2; nave.add(p); p.add(mesh(new THREE.BoxGeometry(1.8, 5.0, 0.14), M_.stone, 0, 0, 0.07)); p.add(mesh(new THREE.BoxGeometry(1.3, 4.5, 0.06), M_.glass, 0, 0, 0.16)); });
  }
  // ---------- Häuser: modern (Flachdach, Balkone), Farbwelt Backsteinrot / Weiß / Petrol ----------
  const SHOPS = [{ text: 'BÄCKEREI', bg: '#f4e6c0', fg: '#7a4a24', awning: ['#ffffff', '#d8a03a'] }, { text: 'CAFÉ STILL', bg: '#1f5f66', fg: '#ffffff', awning: ['#ffffff', '#1f6f78'] }, { text: 'APOTHEKE', bg: '#ffffff', fg: '#2a9a5a' },
    { text: 'EIS', bg: '#f8d0e0', fg: '#b03a6a', awning: ['#ffffff', '#e86aa0'] }, { text: 'BUCHLADEN', bg: '#3a3a6a', fg: '#ffffff' }, { text: 'BLUMEN', bg: '#e86a8a', fg: '#ffffff', awning: ['#ffffff', '#e86a8a'] },
    { text: 'SCHUHE', bg: '#2a2a2a', fg: '#f2c43a' }, { text: 'SPIELWAREN', bg: '#f2c43a', fg: '#2a2a2a', awning: ['#ffffff', '#f2c43a'] }, { text: 'REISEBÜRO', bg: '#2a7ad0', fg: '#ffffff' }, { text: 'DÖNER', bg: '#c8342a', fg: '#ffffff' }];
  let si = 0; const shop = () => SHOPS[si++ % SHOPS.length];
  const mixMat = s => s % 3 === 0 ? brickRed : undefined;
  // Platz West (Front nach +x) und Ost (Front nach -x), x = ±27
  [[-18, 8, 5], [-8, 9, 4], [2, 8, 5], [12, 9, 4]].forEach(([z, w, fl]) => { add(block({ w, d: 10, floors: fl, seed: seed, back: true, sides: true, balcony: seed % 2 === 0, shop: shop(), mat: mixMat(seed) }), -23, z, Math.PI / 2); seed++; });
  [[-18, 8, 4], [-8, 9, 5], [2, 8, 4], [12, 9, 5]].forEach(([z, w, fl]) => { add(block({ w, d: 10, floors: fl, seed: seed, back: true, sides: true, balcony: seed % 2 === 1, shop: shop(), mat: mixMat(seed) }), 23, z, -Math.PI / 2); seed++; });
  // Platz Nord, links/rechts neben der Kirche
  [[-14, 10, 4], [14, 10, 4]].forEach(([x, w, fl]) => { add(block({ w, d: 10, floors: fl, seed: seed++, back: true, sides: true, shop: shop() }), x, -26, 0); });
  // Promenade West (Front +x) / Ost (Front -x), x = ±16, zwei Abschnitte
  for (const [z0, z1] of [[24, ROADZ[0] - 1.5], [ROADZ[1] + 5, 86]]) for (let z = z0; z < z1; z += 10.5) {
    add(block({ w: 9.6, d: 10, floors: 4 + (seed % 3), seed: seed, back: true, sides: true, balcony: true, shop: shop(), mat: mixMat(seed) }), -16, z + 4.8, Math.PI / 2); seed++;
    add(block({ w: 9.6, d: 10, floors: 4 + (seed % 3), seed: seed, back: true, sides: true, balcony: true, shop: shop(), mat: mixMat(seed) }), 16, z + 4.8, -Math.PI / 2); seed++; }
  // Zweite und dritte Reihe (gestaffelt, höher) rundherum
  for (let z = -40; z <= 100; z += 11) { [-42, 42].forEach(x => { add(block({ w: 10, d: 11, floors: 5 + (seed % 3), seed: seed, back: true, sides: true, balcony: seed % 2 === 0, mat: mixMat(seed) }), x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2); seed++; }); }
  for (let z = -50; z <= 110; z += 13) { [-62, 62].forEach(x => { add(block({ w: 12, d: 12, floors: 7 + (seed % 4), seed: seed, back: true, sides: true, balcony: true }), x, z, x < 0 ? Math.PI / 2 : -Math.PI / 2); seed++; }); }
  for (let x = -54; x <= 54; x += 12) { if (Math.abs(x) < 10) continue; add(block({ w: 11, d: 11, floors: 5 + (seed % 3), seed: seed++, back: true, sides: true, mat: mixMat(seed) }), x, -62, 0); }
  for (let x = -80; x <= 80; x += 14) add(block({ w: 13, d: 13, floors: 8 + (seed % 4), seed: seed++, back: true, sides: true, balcony: true }), x, -82, 0);
  // Hochhäuser (Skyline) ganz hinten
  { const tg = M_.glassTower; [[-110, -120, 46], [-70, -140, 58], [95, -130, 52], [130, 40, 44], [-135, 60, 40], [60, 160, 48], [-60, 170, 38]].forEach(([x, z, h], i) => {
      town.add(mesh(new THREE.BoxGeometry(18, h, 18), i % 2 ? tg : M_.facades[(i * 3) % M_.facades.length], x, h / 2, z));
      for (let k = 1; k < h / 3.4; k++) town.add(mesh(new THREE.BoxGeometry(18.15, 0.25, 18.15), M_.trim, x, k * 3.4, z)); }); }
  // Fernsehturm in der Ferne (zweites Wahrzeichen am Horizont)
  { const tvt = new THREE.Group(); tvt.position.set(150, 0, -150); town.add(tvt); tvt.add(mesh(new THREE.CylinderGeometry(2.2, 3.4, 90, 16), M({ color: 0xe8e4dc }), 0, 45, 0)); tvt.add(mesh(new THREE.SphereGeometry(7, 20, 14), M({ color: 0xc83a3a, roughness: 0.5 }), 0, 92, 0)); tvt.add(mesh(new THREE.CylinderGeometry(0.5, 0.8, 26, 8), M({ color: 0xf2f2f2 }), 0, 110, 0)); }
  // Hügel ganz außen
  { const hm = [pbrW('grass', 9, { color: 0xb0d890 }), pbrW('grass', 9, { color: 0xa0c880 })];
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + r() * 0.1, R = 205 + r() * 30; const s = 34 + r() * 36; const h = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), hm[i % 2]); h.scale.y = 0.35 + r() * 0.25; h.position.set(Math.cos(a) * R, -1, Math.sin(a) * R); town.add(h); } }
  // ---------- Bahnhof (Front nach -z, Richtung Platz) ----------
  { const st = new THREE.Group(); st.position.set(0, 0, STATION_Z + 6); town.add(st); W.station = st;
    st.add(mesh(boxUV(34, 9, 12, 3), brickRed, 0, 4.5, 0)); st.add(mesh(new THREE.BoxGeometry(34.3, 0.6, 12.3), M({ color: 0xf2ece0 }), 0, 9.3, 0));
    st.add(mesh(boxUV(12, 14, 12.4, 3), brickDark, 0, 7, 0)); st.add(mesh(new THREE.BoxGeometry(12.4, 0.6, 12.8), M({ color: 0xf2ece0 }), 0, 14.3, 0));
    // große Bogenfenster-Halle (Glas) vorne
    const hall = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.2, 24, 1, false, 0, Math.PI), M_.glassTower); hall.rotation.z = Math.PI / 2; hall.rotation.y = Math.PI / 2; hall.position.set(0, 7.2, -6.3); st.add(hall);
    st.add(mesh(new THREE.BoxGeometry(8.4, 4.2, 0.2), M_.glassTower, 0, 4.0, -6.3)); [-4.2, 0, 4.2].forEach(x => st.add(mesh(new THREE.BoxGeometry(0.25, 6, 0.35), M_.frame, x, 3.6, -6.42)));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.5), signMat('BAHNHOF', { w: 1024, h: 160, bg: '#1f5f66', color: '#ffffff', font: 'bold 120px Poppins, sans-serif' })); sg.position.set(0, 12.6, -6.32); st.add(sg); st.add(mesh(new THREE.BoxGeometry(10.2, 1.7, 0.1), M_.frame, 0, 12.6, -6.25));
    const ck = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), M({ color: 0xfbf6ea })); ck.position.set(13, 6.5, -6.22); st.add(ck); st.add(mesh(new THREE.TorusGeometry(1.25, 0.1, 8, 32), M_.frame, 13, 6.5, -6.2));
    for (let k = 0; k < 6; k++) [-1, 1].forEach(sd => windowAt(st, sd * (8 + k * 2.1 - 2), 6.2, -6, 0, 1.2, 2.0, M_.frameW, false));
    // Gleise + Zug dahinter
    for (let k = 0; k < 3; k++) { [-0.75, 0.75].forEach(dx => town.add(mesh(new THREE.BoxGeometry(160, 0.15, 0.12), M_.rail, 0, 0.12, STATION_Z + 16 + k * 5 + dx))); }
    const tr = new THREE.Group(); tr.position.set(-10, 0, STATION_Z + 21); town.add(tr); for (let k = 0; k < 3; k++) { tr.add(mesh(new THREE.BoxGeometry(18, 3.6, 3.0), M({ color: k ? 0xf2f2f2 : 0xc8342a, roughness: 0.4 }), k * 18.5, 2.3, 0)); tr.add(mesh(new THREE.BoxGeometry(16, 0.9, 3.05), M_.glassTower, k * 18.5, 2.8, 0)); tr.add(mesh(new THREE.BoxGeometry(18, 0.3, 3.1), M({ color: 0xc8342a }), k * 18.5, 1.3, 0)); }
  }
  // ---------- Brunnen (Kirchplatz) + Schild ----------
  { const f = new THREE.Group(); f.position.copy(FOUNT); town.add(f); W.fountain = f;
    // Becken: Außenwand + Innenwand + Ring (oben offen), Wasser 15 cm unter der Kante, 30 cm über dem Boden
    f.add(mesh(new THREE.CylinderGeometry(2.7, 2.75, 0.75, 40, 1, true), M_.granite, 0, 0.375, 0));
    { const iw = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.75, 40, 1, true), M_.granite.clone()); iw.material.side = THREE.BackSide; iw.position.y = 0.375; iw.receiveShadow = true; f.add(iw); }
    { const ring = new THREE.Mesh(new THREE.RingGeometry(2.28, 2.78, 40), M_.stone); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.78; ring.receiveShadow = true; f.add(ring); }
    f.add(mesh(new THREE.CylinderGeometry(2.31, 2.31, 0.08, 40), M_.granite, 0, 0.09, 0));
    f.add(mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.04, 40), M_.water, 0, 0.6, 0));
    f.add(mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.8, 12), M_.stone, 0, 1.45, 0)); f.add(mesh(new THREE.CylinderGeometry(1.0, 0.35, 0.35, 16), M_.stone, 0, 2.5, 0));
    f.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.04, 16), M_.water, 0, 2.6, 0));
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.07, 0.9, 8, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.55, roughness: 0.05, depthWrite: false })); jet.position.y = 3.1; f.add(jet);
    // Schild „BITTE NICHT ZAPPELN“
    const signT = tex2d((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8342a'; x.lineWidth = 22; x.strokeRect(11, 11, w - 22, h - 22); x.fillStyle = '#1a1a1a'; x.font = 'bold 78px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BITTE NICHT', w / 2, 92); x.fillStyle = '#c8342a'; x.fillText('ZAPPELN!', w / 2, 172); }, 512, 256);
    const sp = new THREE.Group(); sp.position.set(3.4, 0, -1.6); sp.rotation.y = -0.5; f.add(sp); sp.add(mesh(new THREE.BoxGeometry(0.08, 2.0, 0.08), M_.frame, 0, 1.0, 0));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), M({ map: signT, roughness: 0.5 })); pl.position.set(0, 2.15, 0.06); sp.add(pl); sp.add(mesh(new THREE.BoxGeometry(1.46, 0.76, 0.04), M_.frame, 0, 2.15, 0.02)); }
  // ---------- Die Bank: grün, endlos lang, vom Brunnen bis zum Bahnhof ----------
  { const bm = M({ color: 0x2f7a4a, roughness: 0.55 }), leg = M({ color: 0x2a2e32, roughness: 0.45, metalness: 0.5 });
    const seg = (z0, z1, y0) => { const L = z1 - z0, zc = (z0 + z1) / 2;
      for (let k = 0; k < 3; k++) town.add(mesh(new THREE.BoxGeometry(0.13, 0.06, L), bm, BENCH_X + 0.18 - k * 0.15, y0 + 0.43, zc));
      for (let k = 0; k < 2; k++) town.add(mesh(new THREE.BoxGeometry(0.06, 0.12, L), bm, BENCH_X - 0.36, y0 + 0.66 + k * 0.2, zc));
      for (let z = z0 + 0.3; z < z1; z += 2.2) { town.add(mesh(new THREE.BoxGeometry(0.62, 0.4, 0.08), leg, BENCH_X - 0.05, y0 + 0.2, z)); town.add(mesh(new THREE.BoxGeometry(0.06, 0.5, 0.08), leg, BENCH_X - 0.4, y0 + 0.62, z)); } };
    seg(6.8, 19.9, PLAZA_Y); seg(20.1, ROADZ[0] - 0.4, PROM_Y); seg(ROADZ[1] + 0.4, 88, PROM_Y);
    // Schild an der Bank: „BANK FÜR IMMER“
    const bt = tex2d((x, w, h) => { x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f7a4a'; x.font = 'bold 60px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BANK', w / 2, 70); x.font = 'bold 40px Poppins, sans-serif'; x.fillText('FÜR IMMER', w / 2, 140); }, 256, 200);
    const bs = new THREE.Group(); bs.position.set(BENCH_X - 0.2, PLAZA_Y, 6.0); town.add(bs); bs.add(mesh(new THREE.BoxGeometry(0.08, 1.6, 0.08), leg, 0, 0.8, 0));
    const bp = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.62), M({ map: bt, roughness: 0.6 })); bp.position.set(0.05, 1.6, 0); bp.rotation.y = Math.PI / 2; bs.add(bp); bs.add(mesh(new THREE.BoxGeometry(0.03, 0.68, 0.86), leg, 0.02, 1.6, 0)); }
  // ---------- Ausstattung: Bäume, Laternen, Mülleimer, Bushaltestelle, Autos, Fahrräder ----------
  for (let z = 22; z < 88; z += 6) { if (z > ROADZ[0] - 2 && z < ROADZ[1] + 2) continue; tree(town, 7.6, z, PROM_Y, 1.05, z); tree(town, -8.4, z + 3, PROM_Y, 1.0, z + 1); }
  [[-16, 14], [16, 14], [-17, -12], [17, -12], [-12, -18], [12, -18]].forEach(([x, z], i) => tree(town, x, z, PLAZA_Y, 1.15, 5 + i));
  [[-9, 12], [9, 12], [-11, -10], [11, -10], [6, 30], [6, 54], [6, 72], [-6.8, 62]].forEach(([x, z]) => lamp(town, x, z, z > 20 ? PROM_Y : PLAZA_Y));
  const bin = (x, z, y) => { town.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 12), M({ color: 0x1f6f78, roughness: 0.5 }), x, y + 0.425, z)); town.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 12), M_.frame, x, y + 0.88, z)); };
  bin(9.8, 13, PLAZA_Y); bin(-10.5, -14, PLAZA_Y); bin(8.6, 33, PROM_Y); bin(8.6, 60, PROM_Y);
  // Bushaltestelle an der Querstraße (Ostseite)
  { const bh = new THREE.Group(); bh.position.set(12, PROM_Y, ROADZ[0] - 2.2); town.add(bh); [-1.8, 1.8].forEach(x => bh.add(mesh(new THREE.BoxGeometry(0.1, 2.5, 0.1), M_.frame, x, 1.25, 0.6)));
    bh.add(mesh(new THREE.BoxGeometry(4.0, 0.12, 1.6), M_.frame, 0, 2.56, 0)); bh.add(mesh(new THREE.BoxGeometry(3.7, 2.1, 0.06), M_.glass, 0, 1.35, -0.6));
    const hs = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), M({ map: tex2d((x, w, h) => { x.fillStyle = '#f2c43a'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, 7); x.fill(); x.fillStyle = '#2a8a3a'; x.font = 'bold 150px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('H', w / 2, h / 2 + 8); }, 256, 256) })); hs.position.set(2.5, 2.9, 0.85); bh.add(hs); bh.add(mesh(new THREE.BoxGeometry(0.08, 3.0, 0.08), M_.frame, 2.5, 1.5, 0.8)); }
  // Litfaßsäule: Plakat „SIMON SAGT …“
  { const lp = new THREE.Group(); lp.position.set(10.5, PLAZA_Y, -9.5); town.add(lp); const t = tex2d((x, w, h) => { const cs = ['#f2c43a', '#ffffff', '#2a7ad0', '#e8443a']; for (let i = 0; i < 4; i++) { x.fillStyle = cs[i]; x.fillRect(i * 256, 0, 252, h); x.fillStyle = '#1a1a1a'; x.font = 'bold 50px Poppins'; x.textAlign = 'center'; x.fillText(['SIMON', 'STILL', 'MARKT', 'STEHEN'][i], i * 256 + 126, 110); x.fillText(['SAGT …', 'HALTEN!', 'TAG', 'BLEIBEN'][i], i * 256 + 126, 170); } }, 1024, 256);
    lp.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.0, 20), M({ map: t, roughness: 0.7 }), 0, 1.5, 0)); lp.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.2, 20), M_.frame, 0, 3.1, 0)); lp.add(mesh(new THREE.ConeGeometry(0.85, 0.5, 20), M_.frame, 0, 3.45, 0)); }
  [[-6, 17.5], [6, 17.5], [-19, 17.5], [19, -21]].forEach(([x, z], i) => { town.add(mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.6, 12), M_.granite, x, PLAZA_Y + 0.3, z)); bush(town, x, z, PLAZA_Y + 0.4, 0.8, i); });
  const carC = [0xd8342a, 0x2a8a5a, 0xf2f2f2, 0x2a2a2e, 0x9aa0a8, 0x1f6f78, 0xe86a2a];
  [-40, -24, 22, 36].forEach((x, i) => car(town, x, ROADZ[0] + 1.6, Math.PI / 2, carC[i % carC.length]));
  [-30, -14, 4, 22, 50, 70].forEach((z, i) => { car(town, -28.2, z, 0, carC[(i + 2) % carC.length]); car(town, 28.2, z + 3, Math.PI, carC[(i + 4) % carC.length]); });
  // Fahrradständer
  for (let k = 0; k < 5; k++) { const bk = new THREE.Group(); bk.position.set(-9.4, PROM_Y, 50 + k * 0.7); town.add(bk); [-0.42, 0.42].forEach(z => { const wh = mesh(new THREE.TorusGeometry(0.3, 0.035, 6, 16), M_.black, 0, 0.32, z); wh.rotation.y = Math.PI / 2; bk.add(wh); }); bk.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.8), M({ color: carC[k] }), 0, 0.55, 0)); }

  // ---------- Bus (dynamisch, Querstraße) ----------
  { const b = new THREE.Group(); b.userData.dynamic = true; scene.add(b); W.bus = b; const y = M({ color: 0xf2c43a, roughness: 0.35, metalness: 0.3 });
    b.add(mesh(new THREE.BoxGeometry(11, 2.6, 2.6), y, 0, 1.75, 0)); b.add(mesh(new THREE.BoxGeometry(10.4, 1.0, 2.64), M_.glassTower, -0.2, 2.25, 0)); b.add(mesh(new THREE.BoxGeometry(0.06, 1.3, 2.3), M_.glassTower, 5.52, 2.0, 0));
    b.add(mesh(new THREE.BoxGeometry(11.04, 0.25, 2.64), M({ color: 0x2a8a3a }), 0, 1.0, 0)); b.add(mesh(new THREE.BoxGeometry(11.0, 0.12, 2.62), M_.white, 0, 3.1, 0));
    [[-3.6, 1.3], [3.6, 1.3], [-3.6, -1.3], [3.6, -1.3]].forEach(([x, z]) => { const wh = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 16), M_.black, x, 0.5, z); wh.rotation.x = Math.PI / 2; b.add(wh); });
    const ls = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.4), signMat('7  BAHNHOF', { w: 512, h: 90, bg: '#1a1a1a', color: '#ffb020', font: 'bold 64px Poppins, sans-serif' })); ls.position.set(5.53, 2.9, 0); ls.rotation.y = Math.PI / 2; b.add(ls);
    // Fahrgäste (Köpfe hinter den Fenstern)
    for (let k = 0; k < 5; k++) b.add(mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), M({ color: [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878][k] }), -4 + k * 1.9, 2.35, 0.6)); }
  // ---------- Hochzeit vor dem Kirchenportal (dynamisch) ----------
  const wed = new THREE.Group(); wed.userData.dynamic = true; scene.add(wed); W.wedding = wed;
  { const az = TOWER.z + 4 + 3.2; W.ARCH = V(0, PLAZA_Y, az); const a = new THREE.Group(); a.position.copy(W.ARCH); wed.add(a);
    const flowerC = [0xffffff, 0xf8c0d0, 0xe86a8a, 0xfff0a0];
    for (let i = 0; i <= 18; i++) { const ang = Math.PI * i / 18; const x = Math.cos(ang) * 1.7, y = Math.sin(ang) * 1.7 + 1.1; a.add(mesh(new THREE.IcosahedronGeometry(0.2, 0), M({ color: flowerC[i % 4], flatShading: true, roughness: 0.6 }), x, y, 0)); a.add(mesh(new THREE.IcosahedronGeometry(0.16, 0), M_.leaves[i % 4], x * 0.95, y + 0.05, -0.12)); }
    [-1.7, 1.7].forEach(x => a.add(mesh(new THREE.BoxGeometry(0.1, 1.15, 0.1), M_.white, x, 0.57, 0)));
    wed.add(mesh(new THREE.BoxGeometry(1.4, 0.04, 9), pbrW('jersey', 0.8, { color: 0xffffff }), 0, PLAZA_Y + 0.02, az + 4.8));
    const CH = pbrW('woodPl', 0.6, { color: 0xffffff });
    for (let row = 0; row < 4; row++) [-1, 1].forEach(sd => { for (let k = 0; k < 3; k++) { const c = new THREE.Group(); c.position.set(sd * (1.6 + k * 1.45), PLAZA_Y, az + 3.2 + row * 1.6); c.rotation.y = Math.PI; wed.add(c);
      c.add(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), CH, 0, 0.46, 0)); c.add(mesh(new THREE.BoxGeometry(0.5, 0.55, 0.06), CH, 0, 0.75, -0.24)); [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([x, z]) => c.add(mesh(new THREE.BoxGeometry(0.05, 0.44, 0.05), CH, x, 0.22, z))); c.add(mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12), M({ color: 0xf8c0d0 }), 0, 0.8, -0.28)); } }); }
  // ---------- Markttag (dynamisch): Stände rund um den Brunnen ----------
  const mk = new THREE.Group(); mk.userData.dynamic = true; scene.add(mk); W.market = mk;
  { const defs = [[15, -4, -Math.PI / 2, ['#ffffff', '#3a9a4a'], 'OBST', '#2a6a3a'], [15, 4.5, -Math.PI / 2, ['#ffffff', '#e86a8a'], 'BLUMEN', '#c83a6a'], [-14.5, -1, Math.PI / 2, ['#ffffff', '#f2c43a'], 'KÄSE', '#b08a20'],
      [-14.5, -8.5, Math.PI / 2, ['#ffffff', '#2a7ad0'], 'FISCH', '#2a5ab0'], [5.5, -11, 0.25, ['#ffffff', '#c8342a'], 'BROT', '#8a3a2a'], [-5.5, -11, -0.25, ['#ffffff', '#8a4ad8'], 'HONIG', '#6a2ab0']];
    defs.forEach(([x, z, ry, st, sign, sb]) => { const b = booth({ w: 3.2, d: 2.2, h: 2.4, stripe: st, sign, signBg: sb, signFg: '#ffffff' }); b.position.set(x, PLAZA_Y, z); b.rotation.y = ry; mk.add(b);
      const cols = sign === 'BLUMEN' ? [0xe86a8a, 0xf2c43a, 0xffffff] : sign === 'OBST' ? [0xd8342a, 0xf08a2a, 0x6ab844] : sign === 'KÄSE' ? [0xf2d060, 0xe8b840] : [0xd8a060, 0xb87a40, 0xc8c8d0];
      for (let k = 0; k < 9; k++) b.add(mesh(new THREE.SphereGeometry(0.11, 8, 6), M({ color: cols[k % cols.length], roughness: 0.5 }), -1.2 + k * 0.3, 1.43, 0.95));
      for (let k = 0; k < 3; k++) b.add(mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), pbrW('woodPl', 0.8, { color: 0xffe0c0 }), -1.4 + k * 0.6, 0.15, 1.6)); });
    // Wimpelkette zwischen Laternen
    const flags = (a, b) => { const n = 16; for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); p.y -= Math.sin(Math.PI * i / n) * 0.8; const tri = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 3), M({ color: [0xe8443a, 0xf2c43a, 0x2a7ad0, 0x2ab08a, 0xffffff][i % 5] })); tri.rotation.x = Math.PI; tri.scale.z = 0.2; tri.position.copy(p).add(V(0, -0.2, 0)); mk.add(tri); } };
    flags(V(-11, PLAZA_Y + 5, -10), V(11, PLAZA_Y + 5, -10)); flags(V(9, PLAZA_Y + 5, 12), V(11, PLAZA_Y + 5, -10));
    // Apfel, der in der Luft hängen bleibt (Szene 11)
    W.apple = dyn(mesh(new THREE.SphereGeometry(0.1, 12, 10), M({ color: 0xd8342a, roughness: 0.4 }), 0, 0, 0)); scene.add(W.apple); }

  // ---------- Kinderzimmer (HOME, x = 300) ----------
  { const hm = new THREE.Group(); hm.position.copy(HOME); scene.add(hm); W.home = hm;
    const wall = pbrW('plasterW', 2.4, { color: 0xbfe0ff }), wall2 = pbrW('plasterW', 2.4, { color: 0xfff0c8 });
    hm.add(mesh(new THREE.BoxGeometry(8, 0.1, 7), pbrW('oakP', 1.6), 0, -0.05, 0));
    hm.add(mesh(new THREE.BoxGeometry(8, 3.0, 0.2), wall, 0, 1.5, -3.6)); hm.add(mesh(new THREE.BoxGeometry(0.2, 3.0, 7), wall2, -4.1, 1.5, 0)); hm.add(mesh(new THREE.BoxGeometry(0.2, 3.0, 7), wall2, 4.1, 1.5, 0)); hm.add(mesh(new THREE.BoxGeometry(8, 3.0, 0.2), wall, 0, 1.5, 3.6));
    hm.add(mesh(new THREE.BoxGeometry(8.4, 0.1, 7.4), pbrW('ceiling', 2.0, { color: 0xfffaf0 }), 0, 3.05, 0));
    // Fenster (Rückwand) mit Blick auf den Kirchturm + Simon als Silhouette, Gardine halb zu
    const view = tex2d((x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5aa8f0'); g.addColorStop(1, '#d4ecff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = '#c0d8e8'; for (let i = 0; i < 9; i++) x.fillRect(i * 60 - 10, h - 90 - (i % 3) * 25, 54, 140); x.fillStyle = '#b8604a'; x.fillRect(w * 0.55, h * 0.3, 70, h * 0.7);
      x.fillStyle = '#2a2a3a'; x.fillRect(w * 0.55 + 10, h * 0.12, 50, 70); x.beginPath(); x.arc(w * 0.55 + 35, h * 0.1, 30, 0, 7); x.fill(); x.fillStyle = '#e8b840'; x.beginPath(); x.arc(w * 0.55 + 62, h * 0.2, 9, 0, 7); x.fill(); }, 512, 384);
    const win = new THREE.Group(); win.position.set(0.8, 1.7, -3.48); hm.add(win); win.add(mesh(new THREE.BoxGeometry(2.0, 1.5, 0.04), M({ map: view, emissive: 0xffffff, emissiveMap: view, emissiveIntensity: 0.55 }), 0, 0, 0.02));
    [[0, 0.79, 2.16, 0.08], [0, -0.79, 2.16, 0.08]].forEach(([x, y, w, h]) => win.add(mesh(new THREE.BoxGeometry(w, h, 0.12), M_.white, x, y, 0.08))); [-1.04, 0, 1.04].forEach(x => win.add(mesh(new THREE.BoxGeometry(0.08, 1.5, 0.12), M_.white, x, 0, 0.08)));
    W.curtain = dyn(mesh(new THREE.BoxGeometry(1.0, 2.0, 0.05), M({ color: 0xe8443a, roughness: 0.95 }), 0, 0, 0)); hm.add(W.curtain); W.curtain.visible = true; W.curtain.position.set(-0.6, 1.5, -3.3);
    hm.add(mesh(new THREE.BoxGeometry(1.0, 2.0, 0.05), M({ color: 0xe8443a, roughness: 0.95 }), 2.2, 1.5, -3.3));
    // Bett (rechts), Teppich, Regal, Poster, Kuscheltiere
    const bed = new THREE.Group(); bed.position.set(2.6, 0, 0.6); hm.add(bed); bed.add(mesh(new THREE.BoxGeometry(1.3, 0.4, 2.3), pbrW('oakP', 1.2), 0, 0.2, 0)); bed.add(mesh(new THREE.BoxGeometry(1.2, 0.22, 2.2), M({ color: 0xf4f4f4 }), 0, 0.51, 0));
    bed.add(mesh(new THREE.BoxGeometry(1.22, 0.1, 1.5), pbrW('jersey', 0.6, { color: 0x3a7ad0 }), 0, 0.67, 0.35)); bed.add(mesh(new THREE.BoxGeometry(0.8, 0.18, 0.45), M({ color: 0xffffff }), 0, 0.71, -0.8)); bed.add(mesh(new THREE.BoxGeometry(1.3, 0.9, 0.1), pbrW('oakP', 1.2), 0, 0.45, -1.18));
    hm.add(mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.03, 32), pbrW('wool', 0.7, { color: 0xf2c43a }), -0.6, 0.015, 0.4));
    const sh = new THREE.Group(); sh.position.set(-3.8, 0, -1.2); sh.rotation.y = Math.PI / 2; hm.add(sh); sh.add(mesh(new THREE.BoxGeometry(1.6, 1.8, 0.4), pbrW('oakP', 1.2), 0, 0.9, 0));
    for (let s = 0; s < 3; s++) for (let k = 0; k < 6; k++) sh.add(mesh(new THREE.BoxGeometry(0.16, 0.3 + (k % 3) * 0.04, 0.28), M({ color: [0xd84a3a, 0x3a6ab0, 0xf2c43a, 0x2a8a5a, 0xe8e0d0][(s + k) % 5] }), -0.55 + k * 0.21, 0.35 + s * 0.55, 0.08));
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), M({ map: tex2d((x, w, h) => { x.fillStyle = '#1a2a5a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) x.fillRect((i * 97) % w, (i * 53) % h, 4, 4); x.fillStyle = '#e8443a'; x.beginPath(); x.moveTo(w / 2, 60); x.lineTo(w / 2 + 50, 220); x.lineTo(w / 2 - 50, 220); x.fill(); x.fillStyle = '#ffffff'; x.font = 'bold 44px Poppins'; x.textAlign = 'center'; x.fillText('RAKETE', w / 2, h - 40); }, 256, 340) })); poster.position.set(-1.8, 1.8, -3.48); hm.add(poster);
    hm.add(mesh(new THREE.BoxGeometry(0.4, 0.36, 0.3), M({ color: 0xa86a3a }), 3.0, 0.88, -0.3)); hm.add(mesh(new THREE.SphereGeometry(0.14, 10, 8), M({ color: 0xa86a3a }), 3.0, 1.15, -0.3));
    const homeL = [[0, 2.7, 0.4, 0xfff4e0, 14], [0.8, 1.8, -2.4, 0xd8ecff, 9], [-2.5, 2.5, 2.5, 0xfff0dc, 7]].map(([x, y, z, c, on]) => { const l = new THREE.PointLight(c, 0, 14, 1.0); l.position.set(HOME.x + x, y, HOME.z + z); l.userData.on = on; scene.add(l); return l; });
    W.homeLights = homeL; }

  // ---------- Entfernte Bank-Leute (einfache Block-Figuren, entsättigt) ----------
  W.lodPeople = [];
  { const gm = c => M({ color: new THREE.Color(c).lerp(new THREE.Color(0x9a9a9a), 0.55), roughness: 0.8 });
    const S = 0.36, skins = [0xf2c9a0, 0xc68e62, 0x8a5a3c, 0xf0d2b4, 0xe0a878], tops = [0xe8443a, 0x3a7ad0, 0xf0a030, 0x2ab08a, 0x8a4ad8, 0xe86aa0, 0x5a6a4a], bots = [0x2a3a5a, 0x3a3a40, 0x6a6a50, 0x5a4a3a];
    const faceM = new THREE.MeshStandardMaterial({ map: tex2d((x, w, h) => { x.fillStyle = '#1a1614'; [196, 316].forEach(cx => { x.beginPath(); x.ellipse(cx, 230, 20, 30, 0, 0, 7); x.fill(); }); x.lineWidth = 11; x.strokeStyle = '#1a1614'; x.beginPath(); x.moveTo(206, 340); x.lineTo(306, 340); x.stroke(); }, 512, 512), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    for (let i = 14; i < SEATS.length; i++) { const sp = SEATS[i]; const g = new THREE.Group(); g.userData.dynamic = true; scene.add(g);
      const sk = gm(skins[i % 5]), tp = gm(tops[(i * 3) % 7]), bt = gm(bots[i % 4]), hr = gm([0x2a1c16, 0x6a4a34, 0xe0b84a, 0x9a9a9a][i % 4]);
      const hip = new THREE.Group(); hip.position.y = 2 * S; g.add(hip);
      const legs = [-0.5, 0.5].map(x => { const p = new THREE.Group(); p.position.set(x * S, 2 * S, 0); p.add(mesh(new THREE.BoxGeometry(0.98 * S, 2 * S, 0.98 * S), bt, 0, -S, 0)); g.add(p); return p; });
      hip.add(mesh(new THREE.BoxGeometry(2 * S, 2 * S, S), tp, 0, S, 0)); [-1.5, 1.5].forEach(x => hip.add(mesh(new THREE.BoxGeometry(0.98 * S, 2 * S, 0.98 * S), tp, x * S, S, 0)));
      hip.add(mesh(new THREE.BoxGeometry(1.25 * S, 1.2 * S, 1.25 * S), sk, 0, 2.62 * S, 0)); hip.add(mesh(new THREE.BoxGeometry(1.32 * S, 0.4 * S, 1.32 * S), hr, 0, 3.15 * S, -0.03));
      const fc = new THREE.Mesh(new THREE.PlaneGeometry(1.1 * S, 1.1 * S), faceM); fc.position.set(0, 2.6 * S, 0.64 * S); hip.add(fc);
      g.userData.legs = legs; g.userData.hip = hip; g.userData.seat = sp; g.userData.i = i; W.lodPeople.push(g); } }

  // ---------- Effekte ----------
  // Ploff: graue Staubwolke (Bank-Effekt) / weiße Wolke
  W.puffs = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); g.userData.dynamic = true; g.visible = false; scene.add(g); const cr = rng(40 + i);
    const cloud = new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 1, transparent: true, opacity: 0.9, depthWrite: false, emissive: 0xffffff, emissiveIntensity: 0.15 });
    for (let k = 0; k < 18; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), cloud.clone()); const a = cr() * Math.PI * 2, e = (cr() - 0.3) * 1.2; m.userData = { d: V(Math.cos(a) * Math.cos(e), Math.sin(e) + 0.4, Math.sin(a) * Math.cos(e)), s: 0.6 + cr() * 0.8 }; g.add(m); }
    return g; });
  // Staubpartikel (für Papa/Bank-Leute), bis zu 2 Gruppen
  W.dust = [0, 1].map(i => { const g = new THREE.Group(); g.userData.dynamic = true; g.visible = false; scene.add(g); const cr = rng(90 + i); const dm = new THREE.MeshBasicMaterial({ color: 0xcfc8b8, transparent: true, opacity: 0.8, depthWrite: false });
    for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 4), dm); m.userData = { d: V((cr() - 0.5) * 0.9, cr() * 1.6, (cr() - 0.5) * 0.6), ph: cr() }; g.add(m); } return g; });
  W.confetti = [0, 1].map(i => { const g = new THREE.Group(); g.userData.dynamic = true; g.visible = false; scene.add(g); const cr = rng(70 + i); const cc = [0xe8443a, 0xf2c43a, 0x3a8ae0, 0x2ab08a, 0xe86aa0, 0xffffff];
    for (let k = 0; k < 60; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ color: cc[k % 6], side: THREE.DoubleSide })); const a = cr() * Math.PI * 2; m.userData = { d: V(Math.cos(a) * (1 + cr() * 2), 2 + cr() * 2.5, Math.sin(a) * (1 + cr() * 2)), r: cr() * 6 }; g.add(m); } return g; });
  W.tear = dyn(new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0x8ad0ff, roughness: 0.05, clearcoat: 1, emissive: 0x2a6ab0, emissiveIntensity: 0.3 }))); W.tear.scale.set(1, 1.4, 0.7); scene.add(W.tear);
  // Goldenes Megafon (lokal: Mundstück bei 0, Trichter nach +z), Länge ~0,62 m bei Größe 1
  W.makeMega = () => { const g = new THREE.Group(); g.userData.dynamic = true; const gm = M_.gold;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.06, 0.5, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xe8b840, metalness: 0.85, roughness: 0.28, envMapIntensity: 1.3, side: THREE.DoubleSide })); cone.rotation.x = Math.PI / 2; cone.position.z = 0.33; cone.castShadow = true; g.add(cone);
    g.add(mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 24), gm, 0, 0, 0.58)); g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12).rotateX(Math.PI / 2), gm, 0, 0, 0.04));
    g.add(mesh(new THREE.BoxGeometry(0.05, 0.16, 0.06), M_.dark, 0, -0.1, 0.12)); g.add(mesh(new THREE.BoxGeometry(0.03, 0.05, 0.05), M_.red, 0, -0.06, 0.18)); scene.add(g); g.visible = false; return g; };
  W.megaS = W.makeMega(); W.megaL = W.makeMega();
  W.M = M_;
  bakeStatic(town);
  return W;
}
function dyn(o) { o.userData.dynamic = true; o.visible = false; o.castShadow = true; return o; }
