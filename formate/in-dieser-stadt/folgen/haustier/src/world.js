// Welt der Haustier-Folge: Kleinstadt „Tränenbach“ (eigene Stadt) – pastellfarbene Giebelhäuser um einen Marktplatz,
// Wahrzeichen: Kirche mit grünem Kupferhelm. Orte: Marktplatz (Gemüsestand, Hochzeit), Schulhof (Süd), Kirmes auf der Festwiese (West), Wohnzimmer bei HOME (x = 300).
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
  g.add(mesh(boxUV(w + 0.05, h + 0.03, 0.12, 2), stripeM(o.stripe[0], o.stripe[1], 10), 0, 0.25 + h / 2, -d / 2 + 0.06));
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

// Ortsmarken (Weltkoordinaten)
export const PLAZA_Y = 0.15;
export const ROAD_Y = 0.05;
export const STALL = V(-19.6, PLAZA_Y, -4.0);        // Gemüsestand (Theke), Front nach +x
export const ARCH = V(0, PLAZA_Y, -12.6);            // Blumenbogen vor der Kirche
export const SCHOOLYARD = V(2, 0.08, 33);            // Schulhof (Mitte)
export const YARD_Y = 0.08;
export const KIRMES = V(-70, 0, 0);
export const KY = 0.11;                               // Oberkante Kirmes-Boden (Weg)
export const GHOST = V(-63, KY, -9.5);                // Geisterbahn (Mitte Front-Plattform), Front nach +z
export const LOS = V(-73, KY, 7.4);                   // Losbude, Front nach -z
export const TRUCK = V(-81.2, 0, 8.6);
export const CANDY = V(-75.5, KY, -6.6);              // Zuckerwatte, Front +z
export const WURST = V(-60.5, KY, 6.6);               // Bratwurst, Front -z
export const GATE = V(-46, KY, 0);
export const HOME = V(300, 0, 0);                     // Wohnzimmer + Flur

export function buildWorld(scene) {
  const M_ = mats(); const W = { nightMats: [], dayOnly: [], nightOnly: [] }; const r = rng(91);
  const town = new THREE.Group(); scene.add(town);
  // Grund: eine Fläche, endet vor dem Innenraum bei x = 300
  const gr = mesh(new THREE.PlaneGeometry(520, 520), M_.ground); gr.rotation.x = -Math.PI / 2; gr.castShadow = false; town.add(gr);
  // Marktplatz (Fischgrät-Pflaster), Oberkante PLAZA_Y
  town.add(mesh(new THREE.BoxGeometry(44, PLAZA_Y, 34), pbrW('herringP', 1.8, { color: 0xf2e6d6 }), 0, PLAZA_Y / 2, 0));
  // Straßen: Süd (z 19..26), West (x -42..-35), Ost (x 35..42), Nord hinter der Kirche (z -48..-41)
  const road = (x, z, w, d) => town.add(mesh(new THREE.BoxGeometry(w, ROAD_Y, d), M_.asphalt, x, ROAD_Y / 2, z));
  road(0, 22.5, 300, 7); road(-38.5, 0, 7, 150); road(38.5, 0, 7, 150); road(0, -50, 150, 7);
  [19, 26].forEach(z => town.add(mesh(new THREE.BoxGeometry(300, 0.18, 0.3), M_.kerb, 0, 0.09, z)));
  for (let x = -70; x < 70; x += 4) town.add(mesh(new THREE.BoxGeometry(2, 0.02, 0.15), M_.paint, x, ROAD_Y + 0.025, 22.5));
  for (let z = -70; z < 70; z += 4) { [-38.5, 38.5].forEach(x => town.add(mesh(new THREE.BoxGeometry(0.15, 0.02, 2), M_.paint, x, ROAD_Y + 0.025, z))); }
  // Zebrastreifen vor dem Schulhof
  for (let k = 0; k < 7; k++) town.add(mesh(new THREE.BoxGeometry(0.5, 0.02, 6.4), M_.paint, -3 + k * 1.0, ROAD_Y + 0.025, 22.5));

  W.blocks = [];
  const add = (g, x, z, ry) => { g.position.set(x, 0, z); g.rotation.y = ry; town.add(g); W.blocks.push(g); return g; };
  let seed = 2;
  // ---------- Kirche (Wahrzeichen): grüner Kupferhelm ----------
  { const ch = new THREE.Group(); ch.position.set(0, 0, -30); town.add(ch); W.church = ch;
    const stone = pbrW('stuccoW', 2.4, { color: 0xf4ecdc }); const copper = M({ color: 0x5fb8a0, roughness: 0.55, metalness: 0.35, envMapIntensity: 0.9 });
    ch.add(mesh(boxUV(12, 11, 22, 3), stone, 0, 5.5, -4));                                    // Schiff (z -15..7)
    const rf = gableRoof(22, 12, 6, M_.roof, 0.5); rf.rotation.y = 0; rf.position.set(0, 11.2, -4); ch.add(rf);
    ch.add(mesh(new THREE.BoxGeometry(12.3, 0.3, 22.3), M_.trim, 0, 11.05, -4));
    // Turm vorne (Front z = 11)
    ch.add(mesh(boxUV(6, 26, 6, 3), stone, 0, 13, 9)); ch.add(mesh(new THREE.BoxGeometry(6.4, 0.5, 6.4), M_.trim, 0, 26.25, 9));
    [8, 17, 22].forEach(y => ch.add(mesh(new THREE.BoxGeometry(6.2, 0.25, 6.2), M_.trim, 0, y, 9)));
    // Zifferblatt
    const clockT = tex2d((x, w, h) => { x.fillStyle = '#f8f4e8'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 6, 0, 7); x.fill(); x.lineWidth = 14; x.strokeStyle = '#2a2a2a'; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillStyle = '#2a2a2a'; x.fillRect(w / 2 + Math.cos(a) * 190 - 8, h / 2 + Math.sin(a) * 190 - 8, 16, 16); } x.lineCap = 'round'; x.lineWidth = 16; x.beginPath(); x.moveTo(256, 256); x.lineTo(256, 120); x.stroke(); x.lineWidth = 20; x.beginPath(); x.moveTo(256, 256); x.lineTo(350, 256); x.stroke(); }, 512, 512);
    const clk = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32), M({ map: clockT, roughness: 0.5 })); clk.position.set(0, 19.5, 12.06); ch.add(clk);
    ch.add(mesh(new THREE.TorusGeometry(1.55, 0.12, 6, 32), M_.gold, 0, 19.5, 12.06));
    // Schallarkaden
    [-1.3, 1.3].forEach(x => { ch.add(mesh(new THREE.BoxGeometry(1.0, 2.4, 0.2), M_.dark, x, 23.8, 12.0)); });
    // Kupferhelm: achteckige Spitze + Kugel + Kreuz
    const helm = new THREE.Mesh(new THREE.ConeGeometry(4.3, 13, 8), copper); helm.position.set(0, 33, 9); helm.rotation.y = Math.PI / 8; helm.castShadow = true; ch.add(helm);
    ch.add(mesh(new THREE.SphereGeometry(0.45, 12, 8), M_.gold, 0, 39.8, 9)); ch.add(mesh(new THREE.BoxGeometry(0.16, 2.0, 0.16), M_.gold, 0, 41.2, 9)); ch.add(mesh(new THREE.BoxGeometry(1.0, 0.16, 0.16), M_.gold, 0, 41.5, 9));
    // Portal (Spitzbogen) + Rosette
    ch.add(mesh(new THREE.BoxGeometry(2.6, 3.8, 0.3), M_.stone, 0, 1.9, 12.1)); ch.add(mesh(new THREE.BoxGeometry(2.0, 3.3, 0.2), M_.door, 0, 1.65, 12.22));
    const arc = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 24, 1, false, 0, Math.PI), M_.stone); arc.rotation.z = Math.PI / 2; arc.rotation.y = Math.PI / 2; arc.position.set(0, 3.8, 12.1); ch.add(arc);
    const ros = tex2d((x, w, h) => { const cs = ['#d84a5a', '#3a7ad8', '#f2c43a', '#2ab08a']; for (let i = 0; i < 12; i++) { x.fillStyle = cs[i % 4]; x.beginPath(); x.moveTo(256, 256); x.arc(256, 256, 240, i / 12 * 6.283, (i + 1) / 12 * 6.283); x.fill(); } x.strokeStyle = '#2a2a2a'; x.lineWidth = 12; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.beginPath(); x.moveTo(256, 256); x.lineTo(256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240); x.stroke(); } x.beginPath(); x.arc(256, 256, 240, 0, 7); x.stroke(); x.fillStyle = '#f2c43a'; x.beginPath(); x.arc(256, 256, 60, 0, 7); x.fill(); }, 512, 512);
    const rosM = new THREE.Mesh(new THREE.CircleGeometry(1.1, 24), M({ map: ros, roughness: 0.2, emissive: 0x302820, emissiveIntensity: 0.4 })); rosM.position.set(0, 12, 12.06); ch.add(rosM);
    // Spitzbogenfenster seitlich am Schiff
    for (let k = 0; k < 4; k++) [-1, 1].forEach(sd => { const p = new THREE.Group(); p.position.set(sd * 6.0, 5.5, -11 + k * 4.5); p.rotation.y = sd * Math.PI / 2; ch.add(p);
      p.add(mesh(new THREE.BoxGeometry(1.5, 4.0, 0.14), M_.stone, 0, 0, 0.07)); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.6), M({ map: ros, roughness: 0.2 })); gl.position.z = 0.15; p.add(gl); });
    // Treppe vor dem Portal (3 Stufen, Oberkanten 0.25/0.35/0.45)
    [0, 1, 2].forEach(k => ch.add(mesh(new THREE.BoxGeometry(5 - k * 0.6, 0.15 + k * 0.1, 1.6 - k * 0.45), M_.granite, 0, (0.15 + k * 0.1) / 2, 12.9 - k * 0.2)));
  }
  // ---------- Häuserzeilen um den Marktplatz ----------
  const SHOPS = [{ text: 'CAFÉ TRÖSTER', bg: '#7a3a2a', fg: '#ffe8c0', awning: ['#f4f0e6', '#b8402e'] }, { text: 'BÄCKEREI', bg: '#f4e6c0', fg: '#7a4a24', awning: ['#ffffff', '#d8a03a'] }, { text: 'APOTHEKE', bg: '#ffffff', fg: '#2a9a5a' },
    { text: 'TASCHENTÜCHER', bg: '#3a6ab0', fg: '#ffffff' }, { text: 'EIS', bg: '#f8d0e0', fg: '#b03a6a', awning: ['#ffffff', '#e86aa0'] }, { text: 'ZOOHANDLUNG', bg: '#f2c43a', fg: '#3a2a1a' }, { text: 'BLUMEN', bg: '#e86a8a', fg: '#ffffff' }];
  let si = 0;
  // Nord (Front z = -17.6), links und rechts der Kirche
  [[-19, 7, 4], [-12.5, 6, 3], [-7.4, 4.2, 4]].forEach(([x, w, fl]) => add(gableHouse({ w, d: 10, floors: fl, seed: seed++, back: true, shop: SHOPS[si++ % SHOPS.length] }), x, -22.6, 0));
  [[7.4, 4.2, 4], [12.5, 6, 3], [19, 7, 4]].forEach(([x, w, fl]) => add(gableHouse({ w, d: 10, floors: fl, seed: seed++, back: true, shop: SHOPS[si++ % SHOPS.length] }), x, -22.6, 0));
  // West (Front x = -22.6, nach +x) – Gemüseladen bei z = -4
  [[-13, 7, 4], [-4, 6.4, 3, 'veg'], [3.5, 6, 4], [10.5, 7, 3]].forEach(([z, w, fl, k]) => add(gableHouse({ w, d: 10, floors: fl, seed: seed++, back: true, sides: true,
    shop: k === 'veg' ? { text: 'OBST & GEMÜSE', bg: '#2a6a3a', fg: '#ffffff', awning: ['#ffffff', '#3a9a4a'] } : SHOPS[si++ % SHOPS.length] }), -27.6, z, Math.PI / 2));
  // Ost (Front x = 22.6, nach -x)
  [[-13, 7, 3], [-5, 7, 4], [3, 7, 3], [11, 7, 4]].forEach(([z, w, fl]) => add(gableHouse({ w, d: 10, floors: fl, seed: seed++, back: true, sides: true, shop: SHOPS[si++ % SHOPS.length] }), 27.6, z, -Math.PI / 2));
  // Süd am Platz (Front z = 17.4, nach -z) – Lücke in der Mitte als Durchgang zum Schulhof
  [[-19, 7, 3], [-12.5, 6, 4], [-7, 4.6, 3], [7, 4.6, 3], [12.5, 6, 4], [19, 7, 3]].forEach(([x, w, fl]) => add(gableHouse({ w, d: 8, floors: fl, seed: seed++, back: true, shop: si % 2 ? SHOPS[si++ % SHOPS.length] : (si++, null) }), x, 21.4 - 4 - 0.0 + 4, Math.PI));
  // Ecken
  [[-25, -20], [25, -20], [-25, 15], [25, 15]].forEach(([x, z], i) => add(gableHouse({ w: 6, d: 6, floors: 4, seed: seed++, back: true, sides: true }), x, z, i < 2 ? 0 : Math.PI));
  // Zweite Reihe Giebelhäuser (hinter den Straßen) + dritte Reihe
  for (let x = -66; x <= 66; x += 8.5) { if (Math.abs(x) < 9) continue; add(gableHouse({ w: 7.6, d: 9, floors: 3 + (seed % 3), seed: seed++, back: true, sides: true }), x, -58.5, 0); }
  for (let z = -60; z <= 60; z += 8.5) { add(gableHouse({ w: 7.6, d: 9, floors: 3 + (seed % 2), seed: seed++, back: true, sides: true }), 47.5, z, -Math.PI / 2); }
  for (let z = -60; z <= 60; z += 8.5) { if (Math.abs(z) < 30) continue; add(gableHouse({ w: 7.6, d: 9, floors: 3 + (seed % 2), seed: seed++, back: true, sides: true }), -47.5, z, Math.PI / 2); }
  for (let z = -48; z <= 40; z += 8.5) { add(gableHouse({ w: 7.6, d: 9, floors: 3, seed: seed++, back: true, sides: true }), 29.5 + 4.7, z, Math.PI / 2); add(gableHouse({ w: 7.6, d: 9, floors: 3, seed: seed++, back: true, sides: true }), -34.2, z - 4, -Math.PI / 2); }
  // Süd jenseits der Straße: Häuser links/rechts der Schule
  for (let x = -66; x <= 66; x += 8.5) { if (x > -20 && x < 24) continue; add(gableHouse({ w: 7.6, d: 9, floors: 3 + (seed % 2), seed: seed++, back: true, sides: true }), x, 31, Math.PI); }
  for (let x = -60; x <= 60; x += 10) add(block({ w: 9, d: 10, floors: 4 + (seed % 3), seed: seed++, back: true, sides: true, balcony: true }), x, 60, Math.PI);
  for (let x = -70; x <= 70; x += 12) add(block({ w: 11, d: 11, floors: 4 + (seed % 3), seed: seed++, back: true, sides: true }), x, -74, 0);
  for (let z = -60; z <= 60; z += 12) add(block({ w: 11, d: 11, floors: 4 + (seed % 3), seed: seed++, back: true, sides: true }), 62, z, -Math.PI / 2);
  // Ferne: Hügel mit Wald, Silhouetten (rundherum)
  { const hills = new THREE.Group(); town.add(hills); const hm = [pbrW('grass', 9, { color: 0xb0d890 }), pbrW('grass', 9, { color: 0xa0c880 }), pbrW('ground', 9, { color: 0xc0e0a0 })];
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + r() * 0.1, R = 175 + r() * 50; const s = 30 + r() * 40; const h = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), hm[i % 3]); h.scale.y = 0.35 + r() * 0.3; h.position.set(Math.cos(a) * R, -1, Math.sin(a) * R); hills.add(h); }
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, R = 112 + r() * 40; const x = Math.cos(a) * R, z = Math.sin(a) * R; const s = 2.5 + r() * 2.5; const tr = new THREE.Mesh(new THREE.ConeGeometry(s, s * 3, 6), M_.leaves[i % 4]); tr.position.set(x, s * 1.5, z); hills.add(tr); }
    // Kirchtürme der Nachbardörfer + Windräder
    [[150, -120], [-160, 110]].forEach(([x, z]) => { hills.add(mesh(new THREE.BoxGeometry(4, 18, 4), M({ color: 0xe8e0d0 }), x, 9, z)); hills.add(mesh(new THREE.ConeGeometry(3, 9, 8), M({ color: 0x5fb8a0 }), x, 22.5, z)); });
  }
  // ---------- Marktplatz-Ausstattung ----------
  [[-15, 12], [15, 12], [-16, -9], [16, -9]].forEach(([x, z], i) => tree(town, x, z, PLAZA_Y, 1.1, 3 + i));
  [[-9, 8], [9, 8], [-12, -12], [12, -12], [-17, 3], [17, 3]].forEach(([x, z]) => lamp(town, x, z, PLAZA_Y));
  bench(town, -13, 8.5, Math.PI / 2, PLAZA_Y); bench(town, 13, 8.5, -Math.PI / 2, PLAZA_Y); bench(town, 6, 12.5, Math.PI, PLAZA_Y);
  // Brunnen (rund, klein) mit Schild „NICHT WEINEN“
  { const f = new THREE.Group(); f.position.set(6, PLAZA_Y, 3); town.add(f);
    f.add(mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.55, 28), M_.granite, 0, 0.275, 0)); f.add(mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.04, 28), M_.water, 0, 0.47, 0));
    f.add(mesh(new THREE.CylinderGeometry(2.18, 2.18, 0.08, 28), M_.stone, 0, 0.59, 0)); // Rand (über der Wand, Wasser 12 cm darunter)
    f.add(mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.6, 12), M_.stone, 0, 1.25, 0)); f.add(mesh(new THREE.CylinderGeometry(0.8, 0.3, 0.3, 16), M_.stone, 0, 2.15, 0));
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.7, 8, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.55, roughness: 0.05, depthWrite: false })); jet.position.y = 2.6; f.add(jet);
    // Schild: durchgestrichene Träne
    const signT = tex2d((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d8342a'; x.lineWidth = 22; x.strokeRect(11, 11, w - 22, h - 22);
      x.fillStyle = '#5ab0f0'; x.beginPath(); x.moveTo(110, 40); x.quadraticCurveTo(160, 120, 110, 175); x.quadraticCurveTo(60, 120, 110, 40); x.fill(); x.strokeStyle = '#d8342a'; x.lineWidth = 16; x.beginPath(); x.arc(110, 115, 72, 0, 7); x.stroke(); x.beginPath(); x.moveTo(60, 165); x.lineTo(160, 65); x.stroke();
      x.fillStyle = '#1a1a1a'; x.font = 'bold 64px Poppins, sans-serif'; x.textBaseline = 'middle'; x.fillText('NICHT', 210, 82); x.fillText('WEINEN!', 210, 160); }, 512, 256);
    const sp = new THREE.Group(); sp.position.set(2.7, 0, -1.7); sp.rotation.y = -0.4; f.add(sp); sp.add(mesh(new THREE.BoxGeometry(0.08, 2.0, 0.08), M_.frame, 0, 1.0, 0));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), M({ map: signT, roughness: 0.5 })); pl.position.set(0, 2.15, 0.06); sp.add(pl); sp.add(mesh(new THREE.BoxGeometry(1.46, 0.76, 0.04), M_.frame, 0, 2.15, 0.02)); W.cryPlate = pl; }
  // Litfaßsäule (Plakat KIRMES)
  { const lp = new THREE.Group(); lp.position.set(-8, PLAZA_Y, 13); town.add(lp); const t = tex2d((x, w, h) => { const cs = ['#e8443a', '#f2c43a', '#3a8ae0', '#ffffff']; for (let i = 0; i < 4; i++) { x.fillStyle = cs[i]; x.fillRect(i * 256, 0, 252, h); x.fillStyle = '#1a1a1a'; x.font = 'bold 62px Poppins'; x.fillText(['KIRMES', 'SAMSTAG', 'ZIRKUS', 'MARKT'][i], i * 256 + 14, 140); } }, 1024, 256);
    lp.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.0, 20), M({ map: t, roughness: 0.7 }), 0, 1.5, 0)); lp.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.2, 20), M_.frame, 0, 3.1, 0)); lp.add(mesh(new THREE.ConeGeometry(0.85, 0.5, 20), M_.frame, 0, 3.45, 0)); }
  // Fahrräder, Mülleimer, Blumenkübel
  const bin = (x, z) => { town.add(mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.85, 12), M({ color: 0x3a7a4a, roughness: 0.5 }), x, PLAZA_Y + 0.425, z)); town.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 12), M_.frame, x, PLAZA_Y + 0.88, z)); };
  bin(-11, 12.5); bin(11, 12.5); bin(-18, -14); bin(18, -14);
  [[-4, 15.5], [4, 15.5], [-20.5, 15], [20.5, -15]].forEach(([x, z], i) => { town.add(mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.6, 12), M_.granite, x, PLAZA_Y + 0.3, z)); bush(town, x, z, PLAZA_Y + 0.4, 0.8, i); });
  const carC = [0xd8342a, 0x2a8a5a, 0xf2f2f2, 0x2a2a2e, 0x9aa0a8, 0xf2c43a, 0xe86a2a];
  [-50, -30, 28, 48].forEach((x, i) => car(town, x, 20.2, Math.PI / 2, carC[i % carC.length]));
  [-36, -24, -12, 0, 14, 28].forEach((z, i) => { car(town, -36.2, z, 0, carC[(i + 2) % carC.length]); car(town, 36.2, z + 3, Math.PI, carC[(i + 4) % carC.length]); });

  // ---------- Gemüsestand (Theke vor dem Laden, Front +x) ----------
  { const s = new THREE.Group(); s.position.copy(STALL); s.rotation.y = Math.PI / 2; town.add(s); W.stall = s;
    // Theke: Kasten 3 m breit, 1 m hoch; Händlerseite (lokal -z) hat eine Klappe
    s.add(mesh(new THREE.BoxGeometry(3.0, 0.95, 0.8), M_.wood, 0, 0.475, 0)); s.add(mesh(new THREE.BoxGeometry(3.12, 0.07, 0.92), M_.oak, 0, 0.985, 0));
    // schräge Auslage vorne mit Kisten
    const cratesC = [[0xd8342a, 'Äpfel'], [0xf08a2a, 'Karotten'], [0x6ab844, 'Kohl'], [0xf2d040, 'Zitronen']];
    cratesC.forEach(([c], i) => { const cr = new THREE.Group(); cr.position.set(-1.1 + i * 0.74, 1.1, 0.12); cr.rotation.x = -0.35; s.add(cr);
      cr.add(mesh(new THREE.BoxGeometry(0.66, 0.2, 0.5), pbrW('woodPl', 0.8, { color: 0xffe0c0 }), 0, 0, 0));
      for (let k = 0; k < 6; k++) { const it = mesh(i === 2 ? new THREE.IcosahedronGeometry(0.11, 1) : new THREE.SphereGeometry(i === 1 ? 0.06 : 0.085, 10, 8), M({ color: c, roughness: 0.5 }), -0.2 + (k % 3) * 0.2, 0.15, -0.1 + Math.floor(k / 3) * 0.2); if (i === 1) { it.scale.set(0.8, 0.8, 2.3); } cr.add(it); } });
    // Waage + Preisschilder
    s.add(mesh(new THREE.BoxGeometry(0.4, 0.15, 0.3), M_.white, 1.25, 1.1, -0.2)); s.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 16), M_.steel, 1.25, 1.2, -0.2));
    // Klappe hinten (Händlerseite, lokal -z): Holzbrett, Pivot unten
    const flap = new THREE.Group(); flap.position.set(-0.3, 0.12, -0.42); flap.userData.dynamic = true; s.add(flap); W.flap = flap;
    flap.add(mesh(new THREE.BoxGeometry(0.8, 0.6, 0.05), M_.door, 0, 0.3, 0));
    const fsT = tex2d((x, w, h) => { x.fillStyle = '#f4ead0'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a3a1a'; x.font = 'bold 54px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('ZWIEBELN', w / 2, 100); x.font = 'bold 32px Poppins, sans-serif'; x.fillText('NUR AUF NACHFRAGE', w / 2, 170); }, 512, 256);
    const fsl = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), M({ map: fsT, roughness: 0.6 })); fsl.position.set(0, 0.32, -0.03); fsl.rotation.y = Math.PI; flap.add(fsl);
    // dunkles Fach hinter der Klappe mit Zwiebelkiste
    s.add(mesh(new THREE.BoxGeometry(0.76, 0.56, 0.06), M_.black, -0.3, 0.42, -0.36));
    // Markise über dem Stand
    [-1.55, 1.55].forEach(x => s.add(mesh(new THREE.BoxGeometry(0.08, 2.5, 0.08), M_.frame, x, 1.25, 0.45)));
    const aw = mesh(new THREE.BoxGeometry(3.4, 0.06, 1.8), stripeM('#ffffff', '#3a9a4a', 16), 0, 2.55, 0.1); aw.rotation.x = -0.16; s.add(aw);
    // Schild-Tafel
    const tafel = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), signMat('HEUTE\nFRISCH:\nÄPFEL', { w: 256, h: 330, bg: '#1e2a22', color: '#ffffff', font: 'bold 52px Poppins, sans-serif' })); tafel.position.set(1.95, 0.75, 0.55); tafel.rotation.y = -0.3; s.add(tafel);
    { const _m = mesh(new THREE.BoxGeometry(0.76, 0.96, 0.05), M_.wood, 1.95, 0.75, 0.52); _m.rotation.y = -0.3; s.add(_m); }
  }
  W.onion = dyn(new THREE.Group()); { const om = M({ color: 0xc89a5a, roughness: 0.6 }); const bag = mesh(new THREE.BoxGeometry(0.22, 0.28, 0.14), M({ color: 0xb8865a, roughness: 0.9 }), 0, 0, 0); W.onion.add(bag); const o = mesh(new THREE.SphereGeometry(0.09, 12, 10), om, 0, 0.18, 0); o.scale.y = 0.9; W.onion.add(o); }

  // ---------- Hochzeit vor der Kirche ----------
  const CHAIRM = pbrW('woodPl', 0.6, { color: 0xffffff });
  const wed = new THREE.Group(); wed.userData.dynamic = true; town.add(wed); W.wedding = wed;
  { const a = new THREE.Group(); a.position.copy(ARCH); wed.add(a);
    const flowerC = [0xffffff, 0xf8c0d0, 0xe86a8a, 0xfff0a0];
    for (let i = 0; i <= 18; i++) { const ang = Math.PI * i / 18; const x = Math.cos(ang) * 1.6, y = Math.sin(ang) * 1.6 + 1.0; a.add(mesh(new THREE.IcosahedronGeometry(0.2, 0), M({ color: flowerC[i % 4], flatShading: true, roughness: 0.6 }), x, y, 0)); a.add(mesh(new THREE.IcosahedronGeometry(0.16, 0), M_.leaves[i % 4], x * 0.95, y + 0.05, -0.12)); }
    [-1.6, 1.6].forEach(x => a.add(mesh(new THREE.BoxGeometry(0.1, 1.05, 0.1), M_.white, x, 0.52, 0)));
    // Teppich (weiß, 4 cm über dem Pflaster)
    wed.add(mesh(new THREE.BoxGeometry(1.4, 0.04, 9), pbrW('jersey', 0.8, { color: 0xffffff }), 0, PLAZA_Y + 0.02, ARCH.z + 4.6));
    // Stuhlreihen
    for (let row = 0; row < 3; row++) [-1, 1].forEach(sd => { for (let k = 0; k < 3; k++) { const c = new THREE.Group(); c.position.set(sd * (1.6 + k * 0.75), PLAZA_Y, ARCH.z + 3.0 + row * 1.6); wed.add(c);
      c.add(mesh(new THREE.BoxGeometry(0.46, 0.05, 0.44), CHAIRM, 0, 0.46, 0)); c.add(mesh(new THREE.BoxGeometry(0.46, 0.5, 0.05), CHAIRM, 0, 0.72, 0.2)); [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]].forEach(([x, z]) => c.add(mesh(new THREE.BoxGeometry(0.04, 0.45, 0.04), M_.white, x, 0.22, z))); } });
    // Blumenkübel am Teppichrand
    [-1, 1].forEach(sd => { [0, 1].forEach(k => { wed.add(mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 10), M_.white, sd * 0.95, PLAZA_Y + 0.2, ARCH.z + 2 + k * 4)); wed.add(mesh(new THREE.IcosahedronGeometry(0.3, 0), M({ color: 0xf8c0d0, flatShading: true }), sd * 0.95, PLAZA_Y + 0.6, ARCH.z + 2 + k * 4)); }); });
  }

  // ---------- Schule + Schulhof (südlich der Straße) ----------
  { const sc = new THREE.Group(); town.add(sc);
    sc.add(mesh(new THREE.BoxGeometry(40, YARD_Y, 18), pbrW('rubber', 2.2, { color: 0xd8a890 }), 2, YARD_Y / 2, 35));
    // Spielfeld-Markierung (Hüpfekästchen, Linien) 2 cm über dem Hof
    for (let k = 0; k < 6; k++) sc.add(mesh(new THREE.BoxGeometry(0.9, 0.02, 0.9), M({ color: [0xf2c43a, 0xe86a8a, 0x5ab0f0][k % 3], roughness: 0.8 }), -4 + (k % 2) * 0.95, YARD_Y + 0.025, 30 + Math.floor(k / 2) * 0.95));
    { const _m = mesh(new THREE.TorusGeometry(2.4, 0.06, 4, 48), M_.paint, 8, YARD_Y + 0.03, 34); _m.rotation.x = Math.PI / 2; sc.add(_m); }
    // Schulgebäude (Backstein), Front z = 44.5 nach -z
    const sb = new THREE.Group(); sb.position.set(2, 0, 50); sb.rotation.y = Math.PI; sc.add(sb);
    sb.add(mesh(boxUV(30, 10, 11, 3), pbrW('brick', 1.6, { color: 0xf0d8c8 }), 0, 5, 0)); sb.add(mesh(new THREE.BoxGeometry(30.3, 0.4, 11.3), M_.trim, 0, 10.2, 0));
    sb.add(mesh(new THREE.BoxGeometry(30, 0.08, 11), M_.roofFlat, 0, 10.44, 0));
    for (let f = 0; f < 3; f++) for (let c = 0; c < 10; c++) { if (f === 0 && (c === 4 || c === 5)) continue; windowAt(sb, -13.5 + c * 3, 1.9 + f * 3.1, 5.5, 0, 2.0, 1.6, M_.frameW, true); }
    sb.add(mesh(new THREE.BoxGeometry(4.6, 3.0, 0.2), M_.glassShop, 0, 1.5, 5.55)); sb.add(mesh(new THREE.BoxGeometry(5.0, 0.3, 2.0), M_.trim, 0, 3.15, 6.3));
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.0), signMat('GRUNDSCHULE', { w: 1024, h: 170, bg: '#ffffff', color: '#2a4a8a', font: 'bold 120px Poppins, sans-serif' })); sg.position.set(0, 3.9, 5.62); sb.add(sg);
    // Uhr über dem Eingang
    // Zaun vorne (z = 26.6) mit Tor in der Mitte
    for (let x = -18; x <= 22; x += 0.4) { if (x > -3.2 && x < 3.2) continue; sc.add(mesh(new THREE.BoxGeometry(0.05, 1.2, 0.05), M({ color: 0x3a6a4a, roughness: 0.5, metalness: 0.4 }), x, 0.6, 27.2)); }
    [0.3, 1.1].forEach(y => { sc.add(mesh(new THREE.BoxGeometry(14.8, 0.06, 0.06), M({ color: 0x3a6a4a, metalness: 0.4 }), -10.4, y, 27.2)); sc.add(mesh(new THREE.BoxGeometry(18.8, 0.06, 0.06), M({ color: 0x3a6a4a, metalness: 0.4 }), 12.6, y, 27.2)); });
    // Fahrradständer + Räder, Bänke, Bäume, Basketballkorb
    for (let k = 0; k < 6; k++) { const x = 12 + k * 1.0, z = 41.5; const st = mesh(new THREE.TorusGeometry(0.35, 0.03, 6, 16, Math.PI), M_.steel, x, YARD_Y, z); st.rotation.y = Math.PI / 2; sc.add(st);
      if (k % 2 === 0) { const bc = M({ color: [0xe8443a, 0x2ab08a, 0xf2c43a][k % 3], metalness: 0.4, roughness: 0.4 }); [-0.5, 0.5].forEach(dz => { const wh = mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 18), M_.black, x, YARD_Y + 0.34, z + dz); wh.rotation.y = Math.PI / 2; sc.add(wh); }); const fr = mesh(new THREE.BoxGeometry(0.05, 0.05, 1.0), bc, x, YARD_Y + 0.6, z); sc.add(fr); } }
    [[-14, 31], [18, 31]].forEach(([x, z], i) => tree(sc, x, z, YARD_Y, 1.1, 8 + i));
    bench(sc, -8, 40, Math.PI, YARD_Y); bench(sc, -12, 40, Math.PI, YARD_Y);
    sc.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), M_.frame, -16, 1.6, 38)); sc.add(mesh(new THREE.BoxGeometry(1.2, 0.8, 0.05), M_.white, -16, 3.2, 37.7)); { const _m = mesh(new THREE.TorusGeometry(0.25, 0.025, 6, 16), M({ color: 0xe86a2a }), -16, 2.95, 37.4); _m.rotation.x = Math.PI / 2; sc.add(_m); }
    // Schulglocke
    sc.add(mesh(new THREE.ConeGeometry(0.25, 0.35, 12), M_.gold, 2, 4.3, 44.0));
  }


  // ---------- Details (Skill 6a): Ampeln, Schilder, Bushaltestelle, Hecken, Satellitenschüsseln, Tauben ----------
  { const pole = M({ color: 0x5a5e64, metalness: 0.6, roughness: 0.4 });
    // Ampeln am Zebrastreifen
    [[-4.2, 18.6, Math.PI], [-4.2, 26.4, 0]].forEach(([x, z, ry]) => { const a = new THREE.Group(); a.position.set(x, 0, z); a.rotation.y = ry; town.add(a);
      a.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.0, 8), pole, 0, 1.5, 0)); a.add(mesh(new THREE.BoxGeometry(0.32, 0.9, 0.26), M_.dark, 0, 2.75, 0.15));
      [[3.05, 0x5a1a1a], [2.75, 0x5a4a1a], [2.45, 0x2aff6a]].forEach(([y, c], k) => a.add(mesh(new THREE.SphereGeometry(0.09, 10, 8), M({ color: c, emissive: k === 2 ? 0x20c050 : 0, emissiveIntensity: 1 }), 0, y, 0.3)));
      a.add(mesh(new THREE.BoxGeometry(0.22, 0.3, 0.16), M({ color: 0xf2c43a }), 0, 1.1, 0.1)); });
    // Verkehrsschilder (Tempo 30, Spielstraße, Fußgänger)
    const sign = (x, z, ry, draw) => { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; town.add(s); s.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 8), pole, 0, 1.2, 0));
      const t = tex2d(draw, 256, 256); const p = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), M({ map: t, roughness: 0.4 })); p.position.set(0, 2.25, 0.05); s.add(p); s.add(mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 24).rotateX(Math.PI / 2), M_.steel, 0, 2.25, 0.02)); };
    const t30 = (x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#d8342a'; x.lineWidth = 30; x.beginPath(); x.arc(128, 128, 108, 0, 7); x.stroke(); x.fillStyle = '#111'; x.font = 'bold 110px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('30', 128, 136); };
    const kid = (x) => { x.fillStyle = '#2a6ad8'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128, 70, 22, 0, 7); x.fill(); x.fillRect(116, 92, 24, 70); x.fillRect(96, 160, 18, 56); x.fillRect(142, 160, 18, 56); x.fillRect(84, 100, 88, 16); };
    sign(-21, 18.7, Math.PI, t30); sign(21, 26.3, 0, t30); sign(-9, 26.5, 0, kid); sign(-35.6, -10, -Math.PI / 2, t30); sign(35.6, 8, Math.PI / 2, t30);
    // Bushaltestelle (Süd, vor den Häusern)
    { const hs = new THREE.Group(); hs.position.set(28, 0.18, 26.75); hs.rotation.y = Math.PI; town.add(hs);
      hs.add(mesh(new THREE.BoxGeometry(4, 0.1, 1.6), M_.frame, 0, 2.5, 0)); [-1.9, 1.9].forEach(x => hs.add(mesh(new THREE.BoxGeometry(0.08, 2.5, 0.08), M_.frame, x, 1.25, -0.7)));
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.1), new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false })); gl.position.set(0, 1.35, -0.72); hs.add(gl);
      hs.add(mesh(new THREE.BoxGeometry(2.6, 0.08, 0.42), M_.oak, 0, 0.48, -0.45));
      const hb = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), M({ map: tex2d((x) => { x.fillStyle = '#f2c43a'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.fillStyle = '#2a8a3a'; x.font = 'bold 170px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('H', 128, 140); }, 256, 256) })); hb.position.set(2.3, 2.8, 0.05); hs.add(hb); hs.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.9, 8), M_.frame, 2.3, 1.4, 0)); }
    // Gehweg-Platten vor der Südzeile + Hecken am Schulzaun (innen)
    town.add(mesh(new THREE.BoxGeometry(300, 0.18, 1.0), pbrW('pavers', 2.0, { color: 0xd8d0c4 }), 0, 0.09, 26.6));
    for (let x = -17; x <= 21; x += 1.1) { if (x > -3.5 && x < 3.5) continue; bush(town, x, 27.9, 0.08, 0.55, Math.round(x)); }
    // Satellitenschüsseln auf einigen Giebelhäusern
    W.blocks.forEach((b, i) => { if (i % 5 !== 2 || !b.userData.H) return; const d = mesh(new THREE.SphereGeometry(0.4, 12, 6, 0, 7, 0, 1.0), M_.white, 0, 0, 0); d.rotation.x = -1.0; const g = new THREE.Group(); g.add(d); g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 5), M_.steel, 0, -0.25, 0.1));
      g.position.set(b.userData.w * 0.28, b.userData.H - 0.6, b.userData.d / 2 + 0.35); b.add(g); });
    // Fahrräder am Platzrand
    for (let k = 0; k < 4; k++) { const x = -19.5, z = 6.5 + k * 0.9; const st = mesh(new THREE.TorusGeometry(0.35, 0.03, 6, 16, Math.PI), M_.steel, x, PLAZA_Y, z); st.rotation.y = Math.PI / 2; town.add(st);
      if (k % 2 === 0) { const bc = M({ color: [0x2a8ad0, 0xe8443a][k / 2], metalness: 0.4, roughness: 0.4 }); [-0.5, 0.5].forEach(dx => { const wh = mesh(new THREE.TorusGeometry(0.32, 0.035, 6, 18), M_.black, x + dx, PLAZA_Y + 0.34, z + 0.15); town.add(wh); }); const fr = mesh(new THREE.BoxGeometry(1.0, 0.05, 0.05), bc, x, PLAZA_Y + 0.6, z + 0.15); fr.rotation.z = 0.12; town.add(fr); } }
    // Tauben auf dem Platz (picken, Mikro-Bewegung)
    W.pigeons = []; const pg = M({ color: 0x8a8e9a, roughness: 0.7 }), pgd = M({ color: 0x5a5e6a, roughness: 0.7 });
    [[-6, 4], [-5.4, 4.6], [-4.8, 3.8], [9.5, -6], [10.2, -5.4], [-10, -4], [11, 9], [-2, -10]].forEach(([x, z], i) => { const p = new THREE.Group(); p.position.set(x, PLAZA_Y, z); p.rotation.y = i * 1.7; p.userData.dynamic = true; town.add(p);
      p.add(mesh(new THREE.SphereGeometry(0.11, 10, 8), pg, 0, 0.13, 0)).children; p.children[0].scale.set(0.8, 0.8, 1.3); const h = new THREE.Group(); h.position.set(0, 0.22, 0.1); p.add(h); h.add(mesh(new THREE.SphereGeometry(0.06, 10, 8), pgd, 0, 0, 0)); h.add(mesh(new THREE.ConeGeometry(0.02, 0.05, 6).rotateX(Math.PI / 2), M({ color: 0xe8a040 }), 0, -0.01, 0.07));
      p.add(mesh(new THREE.BoxGeometry(0.1, 0.02, 0.14), pgd, 0, 0.13, -0.16)); [-0.04, 0.04].forEach(dx => p.add(mesh(new THREE.BoxGeometry(0.015, 0.08, 0.015), M({ color: 0xe8808a }), dx, 0.04, 0)));
      p.userData.head = h; p.userData.ph = i * 0.73; W.pigeons.push(p); });
    W.updatePigeons = t => W.pigeons.forEach(p => { const k = Math.max(0, Math.sin(t * 5 + p.userData.ph * 4)); p.userData.head.rotation.x = 0.9 * k * k; p.userData.head.position.z = 0.1 + 0.03 * k; });
  }
  // ---------- Kirmes (Festwiese westlich der Stadt) ----------
  const kir = new THREE.Group(); town.add(kir); W.kirmes = kir;
  const lights = W.nightMats;
  { const grass = mesh(new THREE.BoxGeometry(75, 0.05, 70), pbrW('grass', 2.2, { color: 0xc8e8b0 }), -80.5, 0.025, 0); grass.castShadow = false; kir.add(grass);
    // Weg (Kies) entlang der Kirmesgasse, Oberkante KY
    kir.add(mesh(new THREE.BoxGeometry(40, KY, 9), pbrW('pavers', 2.0, { color: 0xc8b89a, normal: 0.6 }), -66, KY / 2, 0));
    // Eingangstor mit Uhr
    { const gt = new THREE.Group(); gt.position.copy(GATE); kir.add(gt); const red = M({ color: 0xd8342a, roughness: 0.5 });
      [-4.2, 4.2].forEach(z => { gt.add(mesh(new THREE.BoxGeometry(0.6, 6, 0.6), red, 0, 3, z)); for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffe8a0, emissive: 0xffd060, emissiveIntensity: 1.5 })); b.position.set(0.32, 0.6 + k * 0.9, z); gt.add(b); lights.push(b.material); } });
      const bannerT = tex2d((x, w, h) => { x.fillStyle = '#d8342a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.font = 'bold 150px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('KIRMES', w / 2, h / 2 + 8); }, 1024, 256);
      const ban = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.6, 9.0), [M({ map: bannerT, emissive: 0x401010, emissiveIntensity: 0.6 }), M({ map: bannerT, emissive: 0x401010, emissiveIntensity: 0.6 }), red, red, red, red]); ban.position.set(0, 6.4, 0); gt.add(ban);
      // große Uhr auf dem Tor
      const ct = new THREE.CanvasTexture(document.createElement('canvas'));
      const clk = new THREE.Group(); clk.position.set(0, 8.4, 0); gt.add(clk); W.gateClock = clk;
      clk.add(mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.3, 32).rotateZ(Math.PI / 2), M({ color: 0x2a2a30 }), 0, 0, 0));
      const face = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshStandardMaterial({ map: tex2d((x, w, h) => { x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(256, 256, 250, 0, 7); x.fill(); x.fillStyle = '#2a2a2a'; x.font = 'bold 54px Poppins, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.fillText(String(i), 256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); } }, 512, 512), emissive: 0xfff0c0, emissiveIntensity: 0.12, emissiveMap: null, roughness: 0.5 }));
      face.position.x = -0.16; face.rotation.y = -Math.PI / 2; clk.add(face);
      const hand = (len, wdt, col) => { const p = new THREE.Group(); p.position.x = -0.2; clk.add(p); const m = mesh(new THREE.BoxGeometry(0.04, len, wdt), M({ color: col }), 0, len / 2 - 0.08, 0); p.add(m); p.userData.dynamic = true; return p; };
      W.clockH = hand(0.6, 0.11, 0x1a1a1a); W.clockM = hand(0.95, 0.07, 0x1a1a1a); W.clockH.position.x = -0.22; W.clockM.position.x = -0.26;
      W.setClock = (hh, mm) => { W.clockM.rotation.x = (mm / 60) * Math.PI * 2; W.clockH.rotation.x = ((hh % 12) / 12 + mm / 720) * Math.PI * 2; };
      W.setClock(11, 40);
    }
    // Lichterketten über der Gasse
    const bc = [0xffe08a, 0xff8a6a, 0x8ad0ff, 0xffe08a, 0xa8ff8a];
    for (let k = 0; k < 6; k++) { const x = -48 - k * 5.5; bulbs(kir, V(x, 5.2, -4.6), V(x - 2.5, 5.2, 4.6), 14, 0.9, bc, lights); }
    [-4.6, 4.6].forEach(z => { for (let k = 0; k < 7; k++) { const x = -47.5 - k * 5.2; kir.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.3, 6), M_.frame, x, 2.65, z)); } });
    // Geisterbahn (Front nach +z)
    { const g = new THREE.Group(); g.position.set(GHOST.x, 0, GHOST.z - 4); kir.add(g); W.ghostTrain = g;
      const dark = pbrW('weathered', 2.0, { color: 0x6a5a8a }), purple = pbrW('bluePl', 1.2, { color: 0xb080e0 });
      g.add(mesh(boxUV(12, 7, 8, 3), dark, 0, 3.5, 0));
      // Fassade mit Grusel-Bemalung
      const facT = tex2d((x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a0f2a'); gr.addColorStop(1, '#3a1a4a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
        x.fillStyle = '#f4f4e8'; for (let i = 0; i < 4; i++) { const cx = 150 + i * 240, cy = 200 + (i % 2) * 40; x.beginPath(); x.arc(cx, cy, 70, Math.PI, 0); x.lineTo(cx + 70, cy + 90); for (let k = 0; k < 4; k++) x.lineTo(cx + 70 - (k + 0.5) * 35, cy + (k % 2 ? 90 : 70)); x.lineTo(cx - 70, cy + 90); x.closePath(); x.fill(); x.fillStyle = '#1a0f2a'; x.beginPath(); x.arc(cx - 25, cy - 5, 14, 0, 7); x.arc(cx + 25, cy - 5, 14, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx, cy + 30, 12, 18, 0, 0, 7); x.fill(); x.fillStyle = '#f4f4e8'; }
        x.fillStyle = '#7aff5a'; x.font = 'bold 120px Poppins, sans-serif'; x.textAlign = 'center'; x.fillText('GEISTERBAHN', w / 2, 110); }, 1024, 512);
      g.add(mesh(new THREE.BoxGeometry(12.2, 3.4, 0.1), M({ map: facT, emissive: 0x2a1a3a, emissiveIntensity: 0.5, roughness: 0.6 }), 0, 5.2, 4.06));
      // Eingang/Ausgang: Pendeltüren
      W.ghostDoors = [];
      [-3.2, 3.2].forEach((x, i) => { g.add(mesh(new THREE.BoxGeometry(2.4, 2.8, 0.1), M_.black, x, 1.75, 4.02)); const fr = new THREE.Group(); fr.position.set(x - 1.1, 0.35, 4.12); g.add(fr); fr.userData.dynamic = true; const d = mesh(new THREE.BoxGeometry(2.2, 2.5, 0.06), purple, 1.1, 1.25, 0); fr.add(d);
        const dT = tex2d((xx, w, h) => { xx.fillStyle = '#5a2a7a'; xx.fillRect(0, 0, w, h); xx.fillStyle = '#ffffff'; xx.font = 'bold 70px Poppins'; xx.textAlign = 'center'; xx.fillText(i ? 'AUSGANG' : 'EINGANG', w / 2, 140); }, 512, 256);
        const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), M({ map: dT })); lab.position.set(1.1, 1.6, 0.04); fr.add(lab); W.ghostDoors.push(fr); });
      // Plattform + Schienen vor der Bahn (Oberkante KY + 0.35)
      g.add(mesh(new THREE.BoxGeometry(12.6, 0.35, 3.2), M_.wood, 0, KY + 0.175, 5.6));
      [-0.35, 0.35].forEach(dz => g.add(mesh(new THREE.BoxGeometry(9, 0.05, 0.08), M_.rail, 0, KY + 0.375, 5.3 + dz)));
      // Gespenst + Fledermäuse auf dem Dach, Spinne
      const ghostM = M({ color: 0xf4f4ff, emissive: 0x8a8aff, emissiveIntensity: 0.35, roughness: 0.6 });
      const gh = new THREE.Group(); gh.position.set(-3.5, 7.6, 2.5); g.add(gh); gh.add(mesh(new THREE.SphereGeometry(0.9, 16, 12), ghostM, 0, 0.8, 0)); gh.add(mesh(new THREE.CylinderGeometry(0.9, 1.0, 1.2, 16), ghostM, 0, 0.1, 0)); [-0.3, 0.3].forEach(x => gh.add(mesh(new THREE.SphereGeometry(0.14, 8, 6), M_.black, x, 0.95, 0.8))); W.ghostFig = gh;
      for (let k = 0; k < 4; k++) { const bt = new THREE.Group(); bt.position.set(1 + k * 1.2, 7.3 + (k % 2) * 0.5, 3.6); g.add(bt); bt.add(mesh(new THREE.SphereGeometry(0.12, 8, 6), M_.black, 0, 0, 0)); [-1, 1].forEach(sd => { const w = mesh(new THREE.BoxGeometry(0.45, 0.03, 0.2), M_.black, sd * 0.25, 0.05, 0); w.rotation.z = sd * 0.3; bt.add(w); }); }
      // grünes Licht am Eingang + violette Lampen
      for (let k = 0; k < 10; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshStandardMaterial({ color: k % 2 ? 0x7aff5a : 0xb05aff, emissive: k % 2 ? 0x5aff3a : 0x9a3aff, emissiveIntensity: 1.6 })); b.position.set(-5.6 + k * 1.24, 7.05, 4.15); g.add(b); lights.push(b.material); }
      // Wagen (dynamisch)
      const cart = new THREE.Group(); cart.userData.dynamic = true; kir.add(cart); W.cart = cart;
      const cm = M({ color: 0xc8342a, roughness: 0.4, metalness: 0.3 });
      cart.add(mesh(new THREE.BoxGeometry(1.2, 0.5, 1.5), cm, 0, 0.35, 0)); cart.add(mesh(new THREE.BoxGeometry(1.2, 0.7, 0.2), cm, 0, 0.8, -0.65)); cart.add(mesh(new THREE.BoxGeometry(1.24, 0.4, 0.25), M({ color: 0xf2c43a, roughness: 0.4, metalness: 0.4 }), 0, 0.72, 0.7));
      const bar = mesh(new THREE.BoxGeometry(1.0, 0.06, 0.06), M_.steel, 0, 1.0, 0.25); cart.add(bar); [-0.5, 0.5].forEach(x => cart.add(mesh(new THREE.BoxGeometry(0.05, 0.4, 0.05), M_.steel, x, 0.82, 0.25)));
      const cSkull = mesh(new THREE.SphereGeometry(0.22, 12, 8), M({ color: 0xf4f0e0 }), 0, 0.95, 0.8); cart.add(cSkull);
      [-0.5, 0.5].forEach(x => [-0.55, 0.55].forEach(z => { const wh = mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12), M_.black, x, 0.14, z); wh.rotation.z = Math.PI / 2; cart.add(wh); }));
    }
    // Zuckerwatte-Stand (Front +z) und Bratwurst (Front -z)
    { const b = booth({ w: 3.6, d: 2.6, stripe: ['#ffffff', '#f080b0'], sign: 'ZUCKERWATTE', signBg: '#f080b0', signFg: '#ffffff' }); b.position.set(CANDY.x, KY, CANDY.z - 1.3); kir.add(b);
      for (let k = 0; k < 6; k++) { const s = new THREE.Group(); s.position.set(-1.2 + k * 0.45, KY + 1.35, 1.0); b.add(s); s.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), M_.white, 0, 0.25, 0)); s.add(mesh(new THREE.SphereGeometry(0.22, 12, 8), M({ color: [0xffa8d0, 0xa8d8ff, 0xffffff][k % 3], roughness: 0.95, emissive: 0x3a1a2a, emissiveIntensity: 0.2 }), 0, 0.62, 0)); }
      const bl = new THREE.PointLight(0xffb0d8, 0, 9, 1.4); bl.position.set(CANDY.x, 2.6, CANDY.z + 0.6); scene.add(bl); bl.userData.on = 5; W.kLights = [bl]; }
    { const b = booth({ w: 3.8, d: 2.6, stripe: ['#ffffff', '#c8342a'], sign: 'BRATWURST', signBg: '#c8342a', signFg: '#ffe8a0' }); b.position.set(WURST.x, KY, WURST.z + 1.3); b.rotation.y = Math.PI; kir.add(b);
      b.add(mesh(new THREE.BoxGeometry(2.4, 0.15, 0.6), M_.black, 0, KY + 1.33, 0.95)); for (let k = 0; k < 6; k++) { const w = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), M({ color: 0xa8502a, roughness: 0.5 }), -0.9 + k * 0.36, KY + 1.45, 0.95); w.rotation.z = Math.PI / 2; b.add(w); }
      const sm = new THREE.Group(); sm.userData.dynamic = true; b.add(sm); W.smoke = sm; for (let k = 0; k < 10; k++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), new THREE.MeshStandardMaterial({ color: 0xdedede, transparent: true, opacity: 0.25, depthWrite: false, roughness: 1 })); p.userData.ph = k / 10; sm.add(p); }
      const bl = new THREE.PointLight(0xffc080, 0, 9, 1.4); bl.position.set(WURST.x, 2.6, WURST.z - 0.6); scene.add(bl); bl.userData.on = 5; W.kLights.push(bl); }
    // Losbude (Front nach -z) mit Teddy-Berg
    { const b = booth({ w: 5.2, d: 3.4, h: 3.0, stripe: ['#ffffff', '#3a7ad8'], sign: 'LOSE  ·  JEDES LOS GEWINNT', signBg: '#f2c43a', signFg: '#1a1a1a', counter: true }); b.position.set(LOS.x, KY, LOS.z + 1.7); b.rotation.y = Math.PI; kir.add(b); W.losBooth = b;
      // Wand mit Losen (bunte Zettel) hinten
      const lt = tex2d((x, w, h) => { const cs = ['#e8443a', '#f2c43a', '#3a8ae0', '#2ab08a', '#e86aa0', '#ffffff']; for (let i = 0; i < 18; i++) for (let j = 0; j < 7; j++) { x.fillStyle = cs[(i * 3 + j) % 6]; x.fillRect(i * 56 + 4, j * 36 + 4, 48, 28); } }, 1024, 256);
      const lw = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.1), M({ map: lt, roughness: 0.6 })); lw.position.set(0, KY + 2.45, -1.55); b.add(lw);
      const ll = new THREE.PointLight(0xfff0c8, 0, 10, 1.3); ll.position.set(LOS.x, 3.0, LOS.z - 1.0); scene.add(ll); ll.userData.on = 7; W.kLights.push(ll); }
    // Teddys (dynamisch, einzeln steuerbar): Berg vor/neben der Bude (lokal Weltkoordinaten)
    W.teddies = []; const TEDM = []; { const tc = [0xb8804a, 0xe8a0c0, 0x8ab8e8, 0xf2d060, 0xffffff, 0xa8d890, 0xd8605a]; const tr = rng(17);
      for (let i = 0; i < 70; i++) { const t = new THREE.Group(); t.userData.dynamic = true; const m = TEDM[i % tc.length] || (TEDM[i % tc.length] = pbrW('jersey', 0.2, { color: tc[i % tc.length], normal: 1.6 }));
        t.add(mesh(new THREE.SphereGeometry(0.2, 10, 8), m, 0, 0.2, 0)); t.add(mesh(new THREE.SphereGeometry(0.15, 10, 8), m, 0, 0.47, 0)); [-1, 1].forEach(sd => { t.add(mesh(new THREE.SphereGeometry(0.06, 8, 6), m, sd * 0.11, 0.6, 0)); t.add(mesh(new THREE.SphereGeometry(0.07, 8, 6), m, sd * 0.17, 0.25, 0.06)); });
        t.add(mesh(new THREE.SphereGeometry(0.055, 8, 6), M({ color: 0xf0e0c8 }), 0, 0.44, 0.13)); [-1, 1].forEach(sd => t.add(mesh(new THREE.SphereGeometry(0.022, 6, 5), M_.black, sd * 0.055, 0.51, 0.13)));
        // Haufen: Kegel neben der Theke (vor der Bude, x um LOS.x - 1.2)
        const a = tr() * Math.PI * 2, rr = Math.sqrt(tr()) * 1.15; const h = Math.max(0, 1.05 - rr * 0.85) * (0.6 + tr() * 0.5);
        t.userData.home = V(LOS.x - 1.3 + Math.cos(a) * rr, KY + h, LOS.z - 1.6 + Math.sin(a) * rr * 0.75); t.userData.rot = V((tr() - 0.5) * 1.2, tr() * 6.28, (tr() - 0.5) * 1.2); t.userData.order = h + tr() * 0.2;
        kir.add(t); W.teddies.push(t); } }
    // Lastwagen (Schausteller) neben der Losbude, Ladefläche offen
    { const tk = new THREE.Group(); tk.position.copy(TRUCK); tk.rotation.y = -Math.PI / 2; kir.add(tk); const body = M({ color: 0xf2f2ee, roughness: 0.4, metalness: 0.2 }), cab = M({ color: 0xd8342a, roughness: 0.35, metalness: 0.3 });
      tk.add(mesh(new THREE.BoxGeometry(2.5, 0.3, 6.4), M_.dark, 0, 0.75, -0.6)); tk.add(mesh(new THREE.BoxGeometry(2.5, 2.4, 2.0), cab, 0, 1.95, 3.4)); tk.add(mesh(new THREE.BoxGeometry(2.3, 1.0, 0.1), M_.glassTower, 0, 2.5, 4.42));
      tk.add(mesh(new THREE.BoxGeometry(2.6, 0.1, 5.2), M_.wood, 0, 1.0, -1.2)); [-1.27, 1.27].forEach(x => tk.add(mesh(new THREE.BoxGeometry(0.08, 0.7, 5.2), body, x, 1.4, -1.2))); tk.add(mesh(new THREE.BoxGeometry(2.6, 0.7, 0.08), body, 0, 1.4, -3.78));
      [[-1.2, 2.9], [1.2, 2.9], [-1.2, -0.8], [1.2, -0.8], [-1.2, -2.6], [1.2, -2.6]].forEach(([x, z]) => { const wh = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16), M_.black, x, 0.5, z); wh.rotation.z = Math.PI / 2; tk.add(wh); });
      tk.add(mesh(new THREE.BoxGeometry(0.5, 0.25, 0.05), M({ color: 0xfff4d0, emissive: 0xfff0c0, emissiveIntensity: 1.0 }), -0.8, 1.2, 4.42)); tk.add(mesh(new THREE.BoxGeometry(0.5, 0.25, 0.05), M({ color: 0xfff4d0, emissive: 0xfff0c0, emissiveIntensity: 1.0 }), 0.8, 1.2, 4.42));
      W.truck = tk; tk.userData.dynamic = true; }
    // Riesenrad der Kirmes (hinten) + Autoscooter + Kinderkarussell
    { const fw = new THREE.Group(); fw.position.set(-90, 0, -18); fw.rotation.y = 0.5; kir.add(fw); const R = 13, cy = R + 3; const steel = M({ color: 0xf4f4f6, metalness: 0.5, roughness: 0.35 });
      [-1, 1].forEach(sd => [-1, 1].forEach(lg => { const leg = mesh(new THREE.CylinderGeometry(0.3, 0.45, cy * 1.05, 8), steel, lg * 5, cy / 2, sd * 1.3); leg.rotation.z = -lg * Math.atan(5 / cy); fw.add(leg); }));
      const wheel = new THREE.Group(); wheel.position.y = cy; wheel.userData.dynamic = true; fw.add(wheel); W.fWheel = wheel;
      [-1, 1].forEach(z => { const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.22, 8, 80), steel); rim.position.z = z; wheel.add(rim); });
      for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; [-1, 1].forEach(z => { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, R, 5), steel); sp.position.set(Math.cos(a) * R / 2, Math.sin(a) * R / 2, z); sp.rotation.z = a - Math.PI / 2; wheel.add(sp); }); }
      for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; const c = [0xff5a5a, 0xffd85a, 0x5ac8ff, 0xb85aff][i % 4]; const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6 })); b.position.set(Math.cos(a) * R, Math.sin(a) * R, 1.15); wheel.add(b); lights.push(b.material); }
      W.fGond = []; for (let i = 0; i < 12; i++) { const gd = new THREE.Group(); gd.userData.a = i / 12 * Math.PI * 2; wheel.add(gd); gd.add(mesh(new THREE.BoxGeometry(1.4, 1.2, 1.4), M({ color: [0xe8443a, 0xf2c43a, 0x3a8ae0, 0x2ab0a0][i % 4], roughness: 0.4 }), 0, -1.2, 0)); W.fGond.push(gd); }
      W.updateFerris = t => { wheel.rotation.z = t * 0.08; W.fGond.forEach(gd => { gd.position.set(Math.cos(gd.userData.a) * R, Math.sin(gd.userData.a) * R, 0); gd.rotation.z = -wheel.rotation.z; }); }; }
    { const as = new THREE.Group(); as.position.set(-56, KY, -16); kir.add(as); as.add(mesh(new THREE.BoxGeometry(12, 0.3, 8), pbrW('metalP', 1.0, { color: 0x7a7a88, metal: 1, env: 1.0 }), 0, 0.15, 0));
      [[-5.8, -3.8], [5.8, -3.8], [-5.8, 3.8], [5.8, 3.8]].forEach(([x, z]) => as.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 4, 8), M_.steel, x, 2, z)));
      as.add(mesh(new THREE.BoxGeometry(12.4, 0.5, 8.4), stripeM('#f2c43a', '#1a1a1a', 20), 0, 4.2, 0));
      for (let k = 0; k < 16; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffd060, emissiveIntensity: 1.5 })); b.position.set(-6 + k * 0.8, 3.9, 4.25); as.add(b); lights.push(b.material); }
      const scS = []; for (let k = 0; k < 5; k++) { const c = new THREE.Group(); c.userData.dynamic = true; as.add(c); const cm = M({ color: [0xe8443a, 0x2ab08a, 0xf2c43a, 0xe86aa0, 0x5ac8ff][k], roughness: 0.3, metalness: 0.4 }); c.add(mesh(new THREE.BoxGeometry(1.3, 0.5, 1.8), cm, 0, 0.55, 0)); c.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 5), M_.steel, 0, 2.1, -0.6)); c.userData.ph = k * 1.3; scS.push(c); }
      W.updateScooter = t => scS.forEach((c, k) => { const a = t * 0.6 + c.userData.ph; c.position.set(Math.cos(a) * 4, 0, Math.sin(a * 1.3) * 2.4); c.rotation.y = a * 1.5; }); }
    { const ks = new THREE.Group(); ks.position.set(-84, KY, 9); kir.add(ks); ks.add(mesh(new THREE.CylinderGeometry(4, 4, 0.3, 24), M_.wood, 0, 0.15, 0)); ks.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 4, 10), M_.gold, 0, 2.2, 0));
      ks.add(mesh(new THREE.ConeGeometry(4.6, 2, 12), stripeM('#e8443a', '#ffffff', 24), 0, 5.2, 0)); const top = new THREE.Group(); top.userData.dynamic = true; ks.add(top); W.carousel = top;
      for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const h = new THREE.Group(); h.position.set(Math.cos(a) * 3, 0, Math.sin(a) * 3); top.add(h); h.add(mesh(new THREE.BoxGeometry(0.4, 0.6, 1.0), M({ color: [0xffffff, 0xf2c43a, 0xe86aa0][k % 3], roughness: 0.4 }), 0, 1.0, 0)); h.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.6, 5), M_.gold, 0, 2.6, 0)); }
      for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffd060, emissiveIntensity: 1.5 })); b.position.set(Math.cos(a) * 4.5, 4.25, Math.sin(a) * 4.5); ks.add(b); lights.push(b.material); } }
    // Goldfisch-Stand (Tüten) neben der Losbude
    { const b = booth({ w: 2.8, d: 2.2, stripe: ['#ffffff', '#2ab08a'], sign: 'GOLDFISCHE', signBg: '#2ab08a', signFg: '#ffffff' }); b.position.set(LOS.x + 5.0, KY, LOS.z + 1.1); b.rotation.y = Math.PI; kir.add(b);
      for (let k = 0; k < 5; k++) { b.add(mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false }), -1.0 + k * 0.5, KY + 1.55, 0.85)); b.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), M({ color: 0xf08a2a }), -1.0 + k * 0.5, KY + 1.53, 0.85)); } }
    // Bäume, Zäune, Wohnwagen am Rand; Laternen
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; tree(kir, -70 + Math.cos(a) * 34, Math.sin(a) * 27, 0, 1.2, 20 + k); }
    [[-96, 14], [-100, 4], [-98, -6]].forEach(([x, z], i) => { const ww = new THREE.Group(); ww.position.set(x, 0, z); ww.rotation.y = 0.3 * i; kir.add(ww); ww.add(mesh(new THREE.BoxGeometry(2.4, 2.4, 5.4), M({ color: [0xf4f4ee, 0xe8d8b8, 0xd8e8f0][i] }), 0, 1.6, 0)); ww.add(mesh(new THREE.BoxGeometry(2.42, 0.3, 5.42), M({ color: 0x3a8ae0 }), 0, 1.6, 0)); windowAt(ww, 1.2, 1.9, 0, Math.PI / 2, 1.2, 0.7, M_.frameW, false); });
    // Statt Häuser vom Platz: Blick nach Osten auf die Stadt (Rückseiten der Westzeile mit hellen Fenstern sind schon gebaut)
  }

  // ---------- Wohnzimmer + Flur (Innenraum bei HOME) ----------
  { const hm = new THREE.Group(); hm.position.copy(HOME); scene.add(hm); W.home = hm;
    const wall = pbrW('plasterW', 2.4, { color: 0xf4e4c4 }), wall2 = pbrW('plasterW', 2.4, { color: 0xd8e4ec });
    hm.add(mesh(new THREE.BoxGeometry(12, 0.1, 9), pbrW('oakP', 1.6), 0, -0.05, 0));                     // Boden
    hm.add(mesh(new THREE.BoxGeometry(12, 3.0, 0.2), wall, 0, 1.5, -4.6)); hm.add(mesh(new THREE.BoxGeometry(0.2, 3.0, 9), wall, -6.1, 1.5, 0)); hm.add(mesh(new THREE.BoxGeometry(0.2, 3.0, 9), wall2, 6.1, 1.5, 0));
    hm.add(mesh(new THREE.BoxGeometry(12.4, 0.1, 9.4), pbrW('ceiling', 2.0, { color: 0xfffaf0 }), 0, 3.05, 0));
    // Vorderwand (z = +4.6) mit Tür und Fenster, damit kein Blick ins Leere geht
    hm.add(mesh(new THREE.BoxGeometry(12, 3.0, 0.2), wall, 0, 1.5, 4.6));
    hm.add(mesh(new THREE.BoxGeometry(1.0, 2.1, 0.06), M_.door, 4.0, 1.05, 4.47)); hm.add(mesh(new THREE.BoxGeometry(1.2, 2.25, 0.03), M_.white, 4.0, 1.12, 4.485));
    { const wf = new THREE.Group(); wf.position.set(-1.6, 1.6, 4.43); wf.rotation.y = Math.PI; hm.add(wf); wf.add(mesh(new THREE.BoxGeometry(2.0, 1.3, 0.04), M({ color: 0x24305e, emissive: 0x1a2450, emissiveIntensity: 0.8 }), 0, 0, -0.03));
      [[0, 0.68, 2.16, 0.08], [0, -0.68, 2.16, 0.08]].forEach(([x, y, ww, hh]) => wf.add(mesh(new THREE.BoxGeometry(ww, hh, 0.1), M_.white, x, y, 0.03))); [-1.04, 0, 1.04].forEach(x => wf.add(mesh(new THREE.BoxGeometry(0.08, 1.3, 0.1), M_.white, x, 0, 0.03)));
      [-1.35, 1.35].forEach(x => wf.add(mesh(new THREE.BoxGeometry(0.6, 2.2, 0.05), M({ color: 0xd85a4a, roughness: 0.95 }), x, -0.25, 0.12))); }
    hm.add(mesh(new THREE.BoxGeometry(0.9, 0.8, 0.4), pbrW('oakP', 1.2), 1.0, 0.4, 4.25)); hm.add(mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.3, 10), M({ color: 0xe8e0d0 }), 1.0, 0.95, 4.25)); hm.add(mesh(new THREE.IcosahedronGeometry(0.28, 0), M_.leaves[1], 1.0, 1.3, 4.25));
    // Trennwand zum Flur (Flur rechts, x 2.5..6) mit Durchgang
    hm.add(mesh(new THREE.BoxGeometry(0.16, 3.0, 4.6), wall, 2.4, 1.5, -2.3));
    // Fenster (Abend: dunkelblau draußen)
    const win = new THREE.Group(); win.position.set(-6.0, 1.55, -0.5); win.rotation.y = Math.PI / 2; hm.add(win);
    win.add(mesh(new THREE.BoxGeometry(2.2, 1.6, 0.04), M({ color: 0x24305e, emissive: 0x1a2450, emissiveIntensity: 0.8 }), 0, 0, 0.02)); [[0, 0.84, 2.36, 0.08], [0, -0.84, 2.36, 0.08]].forEach(([x, y, w, h]) => win.add(mesh(new THREE.BoxGeometry(w, h, 0.12), M_.white, x, y, 0.08))); [-1.14, 0, 1.14].forEach(x => win.add(mesh(new THREE.BoxGeometry(0.08, 1.6, 0.12), M_.white, x, 0, 0.08)));
    [-1.5, 1.5].forEach(x => win.add(mesh(new THREE.BoxGeometry(0.7, 2.4, 0.06), M({ color: 0xd85a4a, roughness: 0.95 }), x, -0.2, 0.2)));
    // Teppich (3 cm über dem Boden)
    hm.add(mesh(new THREE.BoxGeometry(4.6, 0.03, 3.2), pbrW('wool', 0.7, { color: 0xe06a5a }), -1.6, 0.015, 0.4));
    // Sofa (blau-grau) mit Blick nach -z auf den Fernseher
    const so = new THREE.Group(); so.position.set(-1.6, 0, 1.9); hm.add(so); const sm = pbrW('jersey', 0.35, { color: 0x8aa0c8, normal: 1.5 });
    so.add(mesh(new THREE.BoxGeometry(2.8, 0.45, 1.0), sm, 0, 0.225, 0)); so.add(mesh(new THREE.BoxGeometry(2.8, 0.8, 0.3), sm, 0, 0.75, 0.42)); [-1.5, 1.5].forEach(x => so.add(mesh(new THREE.BoxGeometry(0.3, 0.65, 1.0), sm, x, 0.42, 0)));
    [-0.68, 0.68].forEach(x => so.add(mesh(new THREE.BoxGeometry(1.3, 0.16, 0.86), sm, x, 0.53, -0.05)));
    { const _m = mesh(new THREE.BoxGeometry(0.5, 0.45, 0.15), M({ color: 0xf2c43a, roughness: 0.9 }), 0.9, 0.85, 0.2); _m.rotation.z = 0.2; so.add(_m); }
    // Fernsehschrank + TV (Bildschirm dynamisch: Welpen-Werbung)
    hm.add(mesh(new THREE.BoxGeometry(2.4, 0.55, 0.5), pbrW('darkWoodP', 1.2), -1.6, 0.275, -4.2));
    const tv = new THREE.Group(); tv.position.set(-1.6, 1.25, -4.3); hm.add(tv); tv.add(mesh(new THREE.BoxGeometry(1.9, 1.1, 0.08), M_.black, 0, 0, 0)); tv.add(mesh(new THREE.BoxGeometry(0.3, 0.18, 0.2), M_.black, 0, -0.62, 0));
    const scrC = document.createElement('canvas'); scrC.width = 512; scrC.height = 288; const scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace;
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.0), new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false })); scr.position.z = 0.045; tv.add(scr); W.tvCanvas = scrC; W.tvTex = scrT;
    const tvL = new THREE.PointLight(0xbfe0ff, 0, 6, 1.5); tvL.position.set(-1.6, 1.3, -3.6); scene.add(tvL); tvL.userData.on = 2.5;
    // Stehlampe (warm), Regal mit Büchern, Bilder
    hm.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.05, 12), M_.frame, -4.6, 0.025, 2.6)); hm.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.6, 8), M_.frame, -4.6, 0.82, 2.6));
    hm.add(mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.35, 16, 1, true), M({ color: 0xfff0d0, emissive: 0xffd8a0, emissiveIntensity: 0.9, side: THREE.DoubleSide }), -4.6, 1.75, 2.6));
    const sh = new THREE.Group(); sh.position.set(-5.8, 0, -2.8); sh.rotation.y = Math.PI / 2; hm.add(sh); sh.add(mesh(new THREE.BoxGeometry(1.6, 2.2, 0.4), pbrW('oakP', 1.2), 0, 1.1, 0));
    for (let s = 0; s < 4; s++) for (let k = 0; k < 7; k++) sh.add(mesh(new THREE.BoxGeometry(0.14, 0.34 + (k % 3) * 0.04, 0.28), M({ color: [0xd84a3a, 0x3a6ab0, 0xf2c43a, 0x2a8a5a, 0xe8e0d0][(s + k) % 5] }), -0.6 + k * 0.19, 0.35 + s * 0.5, 0.08));
    [[-3.6, 2.0, 'F'], [0.4, 1.9, 'H']].forEach(([x, y, k], i) => { hm.add(mesh(new THREE.BoxGeometry(0.9, 0.7, 0.05), pbrW('darkWoodP', 1), x, y, -4.47)); hm.add(mesh(new THREE.PlaneGeometry(0.76, 0.56), M({ map: tex2d((c, w, h) => { c.fillStyle = i ? '#a8d8f0' : '#f8d8a0'; c.fillRect(0, 0, w, h); c.fillStyle = '#e0a84a'; c.beginPath(); c.arc(w / 2, h * 0.6, 70, 0, 7); c.fill(); c.fillStyle = '#4a8a3a'; c.fillRect(0, h * 0.8, w, h); }) }), x, y, -4.42)); });
    // Flur: vier Näpfe mit Namen an der Wand (x 3..5.8, z = -4.2)
    W.bowls = {};
    const bowlDefs = [['LEO', 'dog', 0x1f6bff], ['MILA', 'cage', 0x9a4ad8], ['MAMA', 'cat', 0x3a8a4a], ['PAPA', 'fish', 0x9cc8ec]];
    bowlDefs.forEach(([name, kind, col], i) => { const x = 3.0 + i * 0.85, z = -4.0;
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.24), signMat(name, { w: 256, h: 100, bg: '#ffffff', color: '#' + new THREE.Color(col).getHexString(), font: 'bold 70px Poppins, sans-serif' })); lbl.position.set(x, 0.95, -4.48); hm.add(lbl);
      hm.add(mesh(new THREE.BoxGeometry(0.66, 0.28, 0.03), M({ color: col }), x, 0.95, -4.5));
      if (kind === 'dog' || kind === 'cat') { hm.add(mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.1, 18), M({ color: col, roughness: 0.4 }), x, 0.05, z)); hm.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 14), M({ color: 0x8a5a2a }), x, 0.1, z)); }
      if (kind === 'cage') { hm.add(mesh(new THREE.BoxGeometry(0.62, 0.06, 0.42), M({ color: col }), x, 0.03, z)); for (let k = 0; k < 9; k++) hm.add(mesh(new THREE.BoxGeometry(0.015, 0.4, 0.015), M_.steel, x - 0.3 + k * 0.075, 0.26, z + 0.2)); hm.add(mesh(new THREE.BoxGeometry(0.62, 0.02, 0.42), M_.steel, x, 0.46, z)); hm.add(mesh(new THREE.TorusGeometry(0.12, 0.012, 6, 16), M_.steel, x + 0.1, 0.2, z - 0.1)); }
      if (kind === 'fish') { hm.add(mesh(new THREE.SphereGeometry(0.22, 18, 12), new THREE.MeshPhysicalMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.4, roughness: 0.05, depthWrite: false }), x, 0.22, z)); hm.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), M({ color: 0xf08a2a }), x + 0.05, 0.2, z)); }
    });
    // Bellos Korb
    hm.add(mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.25, 20), M({ color: 0xa87a46, roughness: 0.9 }), 4.6, 0.125, -2.6)); hm.add(mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 20), M({ color: 0xd8342a }), 4.6, 0.2, -2.6));
    // Garderobe + Haustür im Flur
    hm.add(mesh(new THREE.BoxGeometry(0.1, 2.2, 1.1), M_.door, 6.0, 1.1, 1.8)); hm.add(mesh(new THREE.BoxGeometry(0.06, 0.06, 1.2), M_.steel, 5.8, 1.9, -0.6));
    const homeL = [[-1.6, 2.6, 0.6, 0xffe0b0, 7], [-4.6, 1.7, 2.6, 0xffd090, 4], [4.2, 2.6, -1.8, 0xfff0d8, 4]].map(([x, y, z, c, on]) => { const l = new THREE.PointLight(c, 0, 10, 1.2); l.position.set(HOME.x + x, y, HOME.z + z); l.userData.on = on; scene.add(l); return l; });
    W.homeLights = [...homeL, tvL];
  }
  // ---------- Effekte ----------
  // Verwandlungs-Puff: Fellflocken + Sterne (bis zu 3 gleichzeitig)
  W.puffs = [0, 1, 2, 3].map(i => { const g = new THREE.Group(); g.userData.dynamic = true; g.visible = false; scene.add(g); const cr = rng(40 + i);
    const cloud = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.9, depthWrite: false, emissive: 0xffffff, emissiveIntensity: 0.25 });
    for (let k = 0; k < 16; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), cloud.clone()); const a = cr() * Math.PI * 2, e = (cr() - 0.3) * 1.2; m.userData = { d: V(Math.cos(a) * Math.cos(e), Math.sin(e) + 0.4, Math.sin(a) * Math.cos(e)), s: 0.6 + cr() * 0.8 }; g.add(m); }
    for (let k = 0; k < 10; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ color: k % 2 ? 0xffe680 : 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: starTex() })); const a = cr() * Math.PI * 2; sp.userData = { d: V(Math.cos(a), 0.4 + cr(), Math.sin(a)), star: true }; g.add(sp); }
    return g; });
  // Konfetti (Rückverwandlung)
  W.confetti = [0, 1, 2].map(i => { const g = new THREE.Group(); g.userData.dynamic = true; g.visible = false; scene.add(g); const cr = rng(70 + i); const cc = [0xe8443a, 0xf2c43a, 0x3a8ae0, 0x2ab08a, 0xe86aa0, 0xffffff];
    for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.08), new THREE.MeshBasicMaterial({ color: cc[k % 6], side: THREE.DoubleSide })); const a = cr() * Math.PI * 2; m.userData = { d: V(Math.cos(a) * (0.5 + cr()), 1.2 + cr() * 1.6, Math.sin(a) * (0.5 + cr())), r: cr() * 6 }; g.add(m); } return g; });
  // Träne (blauer Tropfen, rollt über die Wange)
  W.tear = dyn(new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshPhysicalMaterial({ color: 0x8ad0ff, roughness: 0.05, clearcoat: 1, emissive: 0x2a6ab0, emissiveIntensity: 0.3 }))); W.tear.scale.set(1, 1.4, 0.7);
  // Duftfäden (Hund-Perspektive)
  W.scents = [['#ffa8d0', 0xffa8d0], ['#a8703a', 0xc89060], ['#b07aff', 0xb07aff]].map(([_, c]) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(1, 0.3, 0), V(2, 0, 0)]), 40, 0.035, 5, false), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.userData.dynamic = true; m.visible = false; scene.add(m); return m; });
  // Haargummi (lila) und Pfotenspuren
  W.hairTie = dyn(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.03, 8, 18), M({ color: 0x9a4ad8, roughness: 0.5 }))); W.hairTie.rotation.x = Math.PI / 2;
  W.paws = []; { const pm = new THREE.MeshBasicMaterial({ color: 0x2a1e16, transparent: true, opacity: 0.9, depthWrite: false }); for (let k = 0; k < 64; k++) { const p = new THREE.Group(); p.userData.dynamic = true; p.add(new THREE.Mesh(new THREE.CircleGeometry(0.07, 10), pm)); [[-0.06, 0.085], [0, 0.11], [0.06, 0.085]].forEach(([x, z]) => { const t = new THREE.Mesh(new THREE.CircleGeometry(0.026, 8), pm); t.position.set(x, z, 0); p.add(t); }); p.rotation.x = -Math.PI / 2; scene.add(p); W.paws.push(p); } }
  // Foto (Mila) für die Suche, Tüte mit Goldfisch, Fahrrad (Mila), Hundemarke SPÜRNASE
  W.photo = dyn(new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.2), M({ map: tex2d((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#9ad0f0'; x.fillRect(16, 16, w - 32, h - 70); x.fillStyle = '#f4cfa8'; x.fillRect(w / 2 - 50, 70, 100, 90); x.fillStyle = '#c8703a'; x.fillRect(w / 2 - 55, 55, 110, 30); x.fillStyle = '#9a4ad8'; x.fillRect(w / 2 - 70, 160, 140, 60); x.fillStyle = '#1a1a1a'; x.font = 'bold 34px Poppins'; x.textAlign = 'center'; x.fillText('MILA', w / 2, h - 18); }, 256, 320), side: THREE.DoubleSide })));
  W.bag = dyn(new THREE.Group()); { W.bag.add(mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.4, roughness: 0.05, depthWrite: false }), 0, 0, 0)); W.bag.add(mesh(new THREE.ConeGeometry(0.06, 0.12, 8), new THREE.MeshPhysicalMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.5, roughness: 0.05 }), 0, 0.2, 0)); W.bag.children[0].scale.y = 1.2; }
  W.bike = dyn(new THREE.Group()); { const bc = M({ color: 0xe86aa0, metalness: 0.3, roughness: 0.4 }); [-0.42, 0.42].forEach(z => { const wh = mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 18), M_.black, 0, 0.26, z); wh.rotation.y = Math.PI / 2; W.bike.add(wh); }); W.bike.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.8), bc, 0, 0.45, 0)); W.bike.add(mesh(new THREE.BoxGeometry(0.05, 0.35, 0.05), bc, 0, 0.6, -0.15)); W.bike.add(mesh(new THREE.BoxGeometry(0.4, 0.04, 0.04), M_.black, 0, 0.75, 0.35)); W.bike.add(mesh(new THREE.BoxGeometry(0.16, 0.05, 0.22), M_.black, 0, 0.78, -0.15)); }
  W.tag = dyn(new THREE.Group()); { W.tag.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 20).rotateX(Math.PI / 2), M_.gold, 0, 0, 0)); const lt = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.08), M({ map: textTex('SPÜRNASE', { w: 512, h: 200, color: '#3a2a10', font: 'bold 110px Poppins, sans-serif' }), transparent: true })); lt.position.z = 0.012; W.tag.add(lt); }
  W.schoolbag = dyn(new THREE.Group()); { const sm2 = M({ color: 0x2a8ad0, roughness: 0.6 }); W.schoolbag.add(mesh(new THREE.BoxGeometry(0.34, 0.22, 0.42), sm2, 0, 0, 0)); W.schoolbag.add(mesh(new THREE.BoxGeometry(0.36, 0.06, 0.06), M_.black, 0, 0.0, 0.24)); }
  [W.onion, W.tear, W.hairTie, W.photo, W.bag, W.bike, W.tag, W.schoolbag].forEach(o => scene.add(o));
  W.M = M_;
  return W;
}
function dyn(o) { o.userData.dynamic = true; o.visible = false; o.castShadow = true; return o; }
let STAR = null;
function starTex() { if (STAR) return STAR; STAR = tex2d((x, w, h) => { x.fillStyle = '#ffffff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 22 : 60; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.closePath(); x.fill(); }, 128, 128); return STAR; }
