// Level Fun: Partyraum mit Fahrstuhl (A), drei gleiche Partyräume mit Riesengeschenk (B), Bällebad-Raum mit zwei Türen + Fahrstuhl (C).
import * as THREE from 'three';
import { load, textTex, rng } from './tex.js';

// ---------- Geometrie-Helfer mit Welt-UVs ----------
function boxUV(geo, w, h, d, tile) {
  const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile); }
  uv.needsUpdate = true; return geo;
}
export function box(parent, w, h, d, x, y, z, mat, tile = 1, o = {}) {
  const m = new THREE.Mesh(boxUV(new THREE.BoxGeometry(w, h, d), w, h, d, tile), mat);
  m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; if (o.ry) m.rotation.y = o.ry; parent.add(m); return m;
}
export function plane(parent, w, h, mat, tile, pos, rot, o = {}) {
  const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile + (o.ou || 0), uv.getY(i) * h / tile + (o.ov || 0));
  const m = new THREE.Mesh(g, mat); m.position.copy(pos); m.rotation.set(...rot); m.receiveShadow = true; parent.add(m); return m;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
export const COLS = [0xe8304a, 0x2f6fe0, 0xf2c21a, 0x2fb85a, 0xe060b0, 0xff8a1f, 0x8a4ae0];

// ---------- Materialien ----------
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: 0.4, ...o });
function ph(name, o = {}) { return std({ map: load(name + '_diff'), normalMap: load(name + '_nor', false), roughnessMap: load(name + '_rough', false), ...o }); }
export function materials() {
  const M = {};
  M.wall = std({ map: load('Backrooms_Wallpaper_07_Tintable'), normalMap: load('Backrooms_Wallpaper_07_Normal', false), roughnessMap: load('Backrooms_Wallpaper_07_Roughness', false), color: 0xe2a8bc, envMapIntensity: 0.15 });
  M.wallB = std({ map: load('Backrooms_Wallpaper_07_Tintable'), normalMap: load('Backrooms_Wallpaper_07_Normal', false), roughnessMap: load('Backrooms_Wallpaper_07_Roughness', false), color: 0xdcb2c8, envMapIntensity: 0.15 });
  M.wains = std({ color: 0xcfeee4, roughness: 0.7, normalMap: load('painted_plaster_wall_nor', false), normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 0.3 });
  M.carpet = std({ map: load('Backrooms_Carpet_01_Tintable'), normalMap: load('Backrooms_Carpet_01_Normal', false), roughnessMap: load('Backrooms_Carpet_01_Roughness', false), color: 0x8f7fae, envMapIntensity: 0.12 });
  M.ceil = std({ map: load('Backrooms_Ceiling_01_Color'), normalMap: load('Backrooms_Ceiling_01_Normal', false), color: 0xc8b8c0, envMapIntensity: 0.1 });
  M.panel = std({ map: load('Backrooms_Ceiling_03_Color'), emissiveMap: load('Backrooms_Ceiling_03_Emissive'), emissive: 0xffe6ee, emissiveIntensity: 2.2 });
  M.plaster = ph('white_plaster_02', { color: 0xf8eef0 });
  M.wood = ph('dark_wood', { color: 0xd8b8a8, envMapIntensity: 0.5 });
  M.trim = std({ color: 0xfaf6f2, roughness: 0.45, envMapIntensity: 0.6 });
  M.metal = ph('metal_plate', { metalness: 1, color: 0xa8acb0, envMapIntensity: 0.9 });
  M.grey = ph('metal_plate', { metalness: 0.05, color: 0xd0d4d8, envMapIntensity: 0.5 });
  M.concrete = ph('concrete_floor_01', { color: 0x8a8682 });
  M.steel = std({ color: 0x9aa0a6, metalness: 1, roughness: 0.32, envMapIntensity: 1.0 });
  M.black = std({ color: 0x0a0a0a, roughness: 0.9 });
  M.cloth = std({ color: 0xff9ec0, roughness: 0.9, normalMap: load('Backrooms_Carpet_01_Normal', false), normalScale: new THREE.Vector2(0.3, 0.3) });
  M.cake = std({ color: 0xfff2f6, roughness: 0.55 });
  M.cakeTop = std({ color: 0xff6aa0, roughness: 0.4 });
  M.cardboard = std({ color: 0xa47a4a, roughness: 0.95, normalMap: load('white_plaster_02_nor', false), normalScale: new THREE.Vector2(0.6, 0.6) });
  M.foamR = std({ color: 0xe0323c, roughness: 0.75, envMapIntensity: 0.4 });
  M.foamB = std({ color: 0x2a5fd8, roughness: 0.75, envMapIntensity: 0.4 });
  M.foamY = std({ color: 0xf2c21a, roughness: 0.75, envMapIntensity: 0.4 });
  M.net = std({ color: 0x111111, roughness: 0.8, transparent: true, opacity: 0.55 });
  M.tube = std({ color: 0xffffff, emissive: 0xfff0f6, emissiveIntensity: 4 });
  M.exit = std({ color: 0xffffff, emissive: 0x30ff70, emissiveIntensity: 0 });
  return M;
}

// ---------- Party-Bausteine ----------
const balloonGeo = (() => { const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * PI; const r = Math.sin(a) * (1 - 0.18 * Math.cos(a)) * 0.2; pts.push(new THREE.Vector2(Math.max(0.0001, r), -Math.cos(a) * 0.25)); } return new THREE.LatheGeometry(pts, 28); })();
const balloonMats = {};
export function balloonMat(c) { return balloonMats[c] || (balloonMats[c] = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9, sheen: 0.3 })); }
export function balloon(c, string = 1.1) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(balloonGeo, balloonMat(c)); b.castShadow = true; g.add(b);
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.04, 10), balloonMat(c)); knot.position.y = -0.27; g.add(knot);
  if (string > 0) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, string, 4), new THREE.MeshBasicMaterial({ color: 0xdddddd })); s.position.y = -0.27 - string / 2; g.add(s); }
  g.userData.body = b; return g;
}

function garland(parent, a, b, sag, n, seed) {
  const r = rng(seed); const cur = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(V(0, -sag, 0)), b);
  const pts = cur.getPoints(40); const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.004, 4), new THREE.MeshStandardMaterial({ color: 0xeeeeee })); parent.add(line);
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.09, 0, 0, 0.09, 0, 0, 0, -0.18, 0], 3)); tri.computeVertexNormals();
  for (let i = 1; i < n; i++) { const p = cur.getPoint(i / n); const m = new THREE.Mesh(tri, new THREE.MeshStandardMaterial({ color: COLS[Math.floor(r() * COLS.length)], side: THREE.DoubleSide, roughness: 0.8 })); m.position.copy(p); const d = b.clone().sub(a); m.rotation.y = Math.atan2(-d.z, d.x); m.rotation.x = (r() - 0.5) * 0.3; parent.add(m); }
}

export function confettiMesh(n, area, seed, y = 0.004) {
  const r = rng(seed); const cm = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.035, 0.022), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), n);
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < n; i++) { const p = area(r); e.set(-PI / 2 + (r() - 0.5) * 0.3, 0, r() * 6.28); q.setFromEuler(e); mm.compose(V(p[0], (p[1] ?? y) + r() * 0.003, p[2]), q, V(1, 1, 1)); cm.setMatrixAt(i, mm); cm.setColorAt(i, new THREE.Color(COLS[i % COLS.length])); }
  cm.receiveShadow = true; return cm;
}

function ceilingLights(g, M, x0, x1, z0, z1, H, step = 2.4) {
  const lamps = [];
  plane(g, x1 - x0, z1 - z0, M.ceil, 1.2, V((x0 + x1) / 2, H, (z0 + z1) / 2), [PI / 2, 0, 0]);
  for (let x = x0 + step / 2; x < x1; x += step) for (let z = z0 + step / 2; z < z1; z += step) { box(g, 1.2, 0.02, 0.6, x, H - 0.012, z, M.panel, 1.2, { cast: false }); lamps.push([x, H - 0.3, z]); }
  return lamps;
}

// Wand mit Sockel (Wainscot) und Zierleiste; Innenseite = lokale +z
function wall(g, M, len, H, pos, ry, mat = M.wall) {
  const w = new THREE.Group(); w.position.copy(pos); w.rotation.y = ry; g.add(w);
  plane(w, len, H - 0.95, mat, 1.0, V(0, 0.95 + (H - 0.95) / 2, 0), [0, 0, 0]);
  plane(w, len, 0.95, M.wains, 1.2, V(0, 0.475, 0.01), [0, 0, 0]);
  box(w, len, 0.06, 0.05, 0, 0.96, 0.03, M.trim, 1, { cast: false });
  box(w, len, 0.12, 0.025, 0, 0.06, 0.022, M.trim, 1, { cast: false });
  box(w, len, 0.08, 0.06, 0, H - 0.04, 0.03, M.trim, 1, { cast: false });
  return w;
}
// Wand mit Öffnungen: holes = [[x0, x1, h]] in lokaler x-Richtung
function wallHoles(g, M, len, H, pos, ry, holes, mat) {
  const w = new THREE.Group(); w.position.copy(pos); w.rotation.y = ry; g.add(w);
  let x = -len / 2; const segs = [];
  for (const [a, b, h, nt] of holes) { if (a > x) segs.push([x, a]); const lw = new THREE.Group(); lw.position.set((a + b) / 2, 0, 0); w.add(lw); plane(lw, b - a, H - h, mat || M.wall, 1.0, V(0, h + (H - h) / 2, 0), [0, 0, 0]); if (!nt) { box(lw, b - a + 0.16, 0.1, 0.12, 0, h + 0.05, 0.02, M.trim, 1); for (const s of [-1, 1]) box(lw, 0.08, h, 0.12, s * ((b - a) / 2 + 0.04), h / 2, 0.02, M.trim, 1); } x = b; }
  if (x < len / 2) segs.push([x, len / 2]);
  for (const [a, b] of segs) { const s = wall(w, M, b - a, H, V((a + b) / 2, 0, 0), 0, mat); }
  return w;
}

function partyTable(g, M, x, z, ry = 0) {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.rotation.y = ry; g.add(t);
  box(t, 1.9, 0.04, 0.95, 0, 0.76, 0, M.wood, 1);
  const cloth = box(t, 1.98, 0.3, 1.03, 0, 0.62, 0, M.cloth, 1, { cast: false }); cloth.position.y = 0.66;
  for (const sx of [-0.85, 0.85]) for (const sz of [-0.4, 0.4]) box(t, 0.05, 0.74, 0.05, sx, 0.37, sz, M.wood, 1);
  // Torte
  const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 36), M.cake); ck.position.set(-0.35, 0.86, -0.05); ck.castShadow = true; t.add(ck);
  const ck2 = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.03, 36), M.cakeTop); ck2.position.set(-0.35, 0.95, -0.05); t.add(ck2);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 6), std({ color: COLS[i] })); c.position.set(-0.35 + Math.cos(a) * 0.1, 1.0, -0.05 + Math.sin(a) * 0.1); t.add(c); }
  // Becher, Teller
  for (let i = 0; i < 6; i++) { const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.1, 16, 1, true), std({ color: COLS[(i + 2) % 7], side: THREE.DoubleSide, roughness: 0.5 })); cp.position.set(0.15 + (i % 3) * 0.22, 0.83, (i < 3 ? -0.25 : 0.25)); t.add(cp); }
  for (let i = 0; i < 4; i++) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.012, 24), std({ color: 0xffffff, roughness: 0.4 })); pl.position.set(-0.8 + i * 0.5, 0.785, i % 2 ? 0.3 : -0.3); t.add(pl); }
  return t;
}
function chair(g, M, x, z, ry) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
  box(c, 0.46, 0.04, 0.44, 0, 0.46, 0, M.wood, 1); for (const sx of [-0.2, 0.2]) for (const sz of [-0.19, 0.19]) box(c, 0.035, 0.46, 0.035, sx, 0.23, sz, M.wood, 1);
  box(c, 0.46, 0.5, 0.035, 0, 0.72, -0.2, M.wood, 1); return c;
}

// Fahrstuhl in einer Wand (lokal: Öffnung bei z=0, Kabine bei -z) – detailliert: Edelstahl gebürstet, Rahmen, Kopfteil mit Anzeige + Pfeilen,
// Türflügel mit Fugen, Gummikante und Trittblech, Schwelle, Ruftableau; innen Holz/Spiegel-Paneele, Handlauf, Lichtdecke, Bedienfeld.
let _brushed = null;
function brushedTex() {
  if (_brushed) return _brushed;
  _brushed = textTex(512, 512, (c, w, h) => { const r = rng(17); c.fillStyle = '#9ea3a8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const x = r() * w, l = 40 + r() * 260, a = 0.04 + r() * 0.08; c.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(20,24,28,${a})`; c.fillRect(x, r() * h - 40, 1 + r() * 1.5, l); } });
  _brushed.wrapS = _brushed.wrapT = THREE.RepeatWrapping; return _brushed;
}
export function elevator(g, M, x, z, ry, digit = '?') {
  const el = new THREE.Group(); el.position.set(x, 0, z); el.rotation.y = ry; g.add(el);
  const ss = std({ map: brushedTex(), color: 0xe8ecf0, metalness: 0.9, roughness: 0.32, envMapIntensity: 1.1 });
  const ssDark = std({ map: brushedTex(), color: 0x6c7076, metalness: 0.85, roughness: 0.4, envMapIntensity: 0.9 });
  const rubber = std({ color: 0x0c0c0c, roughness: 0.9 });
  const glowA = std({ color: 0x220800, emissive: 0xff6a20, emissiveIntensity: 2.2 });
  // Rahmen: äußere Blende + innere dunkle Laibung
  box(el, 2.2, 0.16, 0.06, 0, 2.5, 0.05, ss, 1); for (const s of [-1, 1]) box(el, 0.16, 2.5, 0.06, s * 1.02, 1.25, 0.05, ss, 1);
  box(el, 1.92, 0.06, 0.2, 0, 2.39, -0.06, ssDark, 1); for (const s of [-1, 1]) box(el, 0.06, 2.36, 0.2, s * 0.91, 1.18, -0.06, ssDark, 1);
  // Kopfteil mit Anzeige und Pfeilen
  box(el, 1.2, 0.32, 0.05, 0, 2.8, 0.06, ssDark, 1);
  const disp = textTex(256, 96, () => {}); const dm = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.13), std({ map: disp, emissiveMap: disp, emissive: 0xffffff, emissiveIntensity: 1.8, color: 0x111111 }));
  dm.position.set(0, 2.8, 0.095); el.add(dm); box(el, 0.4, 0.18, 0.02, 0, 2.8, 0.085, M.black, 1, { cast: false });
  const tri = new THREE.Shape(); tri.moveTo(-0.035, 0); tri.lineTo(0.035, 0); tri.lineTo(0, 0.05); tri.closePath();
  const up = new THREE.Mesh(new THREE.ShapeGeometry(tri), glowA); up.position.set(-0.36, 2.79, 0.09); el.add(up);
  const dn = new THREE.Mesh(new THREE.ShapeGeometry(tri), std({ color: 0x1a0a04, emissive: 0x401004, emissiveIntensity: 0.6 })); dn.rotation.z = PI; dn.position.set(0.36, 2.82, 0.09); el.add(dn);
  const setDisp = (txt, on = 1) => { const c = disp.userData.ctx; c.fillStyle = '#060403'; c.fillRect(0, 0, 256, 96); c.font = 'bold 72px "Courier New", monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff3b1a'; c.shadowBlur = 14 * on; c.fillStyle = on > 0.1 ? '#ff5a2a' : '#1a0804'; c.fillText(txt, 128, 52); disp.needsUpdate = true; };
  setDisp(digit);
  // Schwelle
  box(el, 1.82, 0.02, 0.16, 0, 0.01, -0.02, ss, 1, { cast: false }); for (let i = 0; i < 3; i++) box(el, 1.8, 0.004, 0.008, 0, 0.022, -0.07 + i * 0.05, rubber, 1, { cast: false });
  // Türflügel (Gruppe pro Flügel)
  const doors = [];
  for (const s of [-1, 1]) {
    const d = new THREE.Group(); d.position.set(s * 0.45, 0, -0.09); el.add(d);
    box(d, 0.9, 2.34, 0.035, 0, 1.17, 0, ss, 0.8);
    box(d, 0.9, 0.28, 0.006, 0, 0.16, 0.02, ssDark, 1, { cast: false }); // Trittblech
    for (const y of [0.32, 2.2]) box(d, 0.86, 0.006, 0.004, 0, y, 0.019, rubber, 1, { cast: false });
    box(d, 0.006, 1.86, 0.004, -s * 0.38, 1.26, 0.019, rubber, 1, { cast: false });
    box(d, 0.012, 2.34, 0.04, -s * 0.445, 1.17, 0, rubber, 1, { cast: false }); // Gummikante an der Mittelfuge
    doors.push(d);
  }
  // Ruftableau rechts
  const cp = new THREE.Group(); cp.position.set(1.32, 1.15, 0.03); el.add(cp);
  box(cp, 0.12, 0.26, 0.015, 0, 0, 0, ss, 1, { cast: false });
  for (const [y, lit] of [[0.05, true], [-0.05, false]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), lit ? glowA : std({ color: 0x777777, metalness: 0.9, roughness: 0.3 })); b.rotation.x = PI / 2; b.position.set(0, y, 0.012); cp.add(b); }
  // Kabine
  const car = new THREE.Group(); car.position.z = -1.5; el.add(car);
  const wood = M.wood;
  box(car, 1.9, 0.05, 2.7, 0, -0.02, 0, std({ color: 0x2a2a2c, roughness: 0.7, normalMap: load('concrete_floor_01_nor', false) }), 1.2);
  box(car, 1.9, 0.05, 2.7, 0, 2.62, 0, ssDark, 1);
  for (const sx of [-1, 1]) { box(car, 0.05, 2.6, 2.7, sx * 0.95, 1.3, 0, ss, 1); for (let i = 0; i < 3; i++) box(car, 0.012, 1.5, 0.78, sx * 0.92, 1.45, -0.9 + i * 0.9, wood, 1); }
  box(car, 1.9, 2.6, 0.05, 0, 1.3, -1.35, ss, 1);
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.4), std({ color: 0xbfc6cc, metalness: 1, roughness: 0.06, envMapIntensity: 1.4 })); mir.position.set(0, 1.55, -1.32); car.add(mir);
  for (const sx of [-1, 0, 1]) { const rl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, sx ? 2.3 : 1.6, 12), ss); if (sx) { rl.rotation.x = PI / 2; rl.position.set(sx * 0.88, 0.92, -0.1); } else { rl.rotation.z = PI / 2; rl.position.set(0, 0.92, -1.27); } car.add(rl); }
  for (let ix = -1; ix <= 1; ix++) for (let iz = 0; iz < 3; iz++) { const sp = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), M.tube); sp.rotation.x = PI / 2; sp.position.set(ix * 0.55, 2.59, -0.9 + iz * 0.85); car.add(sp); }
  const ip = new THREE.Group(); ip.position.set(0.9, 1.2, 1.0); ip.rotation.y = -PI / 2; car.add(ip);
  box(ip, 0.22, 0.6, 0.015, 0, 0, 0, ssDark, 1, { cast: false });
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 16), i === 5 ? glowA : std({ color: 0x8a8a8a, metalness: 0.9, roughness: 0.3 })); b.rotation.x = PI / 2; b.position.set((i % 2 ? 0.05 : -0.05), 0.2 - Math.floor(i / 2) * 0.1, 0.012); ip.add(b); }
  const carLight = new THREE.PointLight(0xfff2e6, 2.5, 3.5, 2); carLight.position.set(0, 2.3, -0.2); car.add(carLight);
  el.userData = { doors, setDisp, car, carLight };
  return el;
}
export function setDoors(el, open) { el.userData.doors.forEach((d, i) => { const s = i ? 1 : -1; d.position.x = s * (0.45 + 0.86 * open); }); }

// Normale Tür (lokal: Wand bei z=0, Innenseite +z). Flügel öffnet nach +z.
function door(g, M, x, z, ry, mat, w = 1.0) {
  const d = new THREE.Group(); d.position.set(x, 0, z); d.rotation.y = ry; g.add(d);
  box(d, 0.1, 2.3, 0.14, -w / 2 - 0.05, 1.15, 0, M.trim, 1); box(d, 0.1, 2.3, 0.14, w / 2 + 0.05, 1.15, 0, M.trim, 1); box(d, w + 0.2, 0.1, 0.14, 0, 2.3, 0, M.trim, 1);
  const hinge = new THREE.Group(); hinge.position.set(-w / 2, 0, 0.0); d.add(hinge);
  const leaf = box(hinge, w, 2.24, 0.05, w / 2, 1.12, 0, mat, 1);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), M.steel); knob.position.set(w - 0.1, 1.02, 0.05); hinge.add(knob);
  const knob2 = knob.clone(); knob2.position.z = -0.05; hinge.add(knob2);
  d.userData = { hinge, leaf }; return d;
}

// Der Zettel: handgeschrieben
export function noteTex() {
  return textTex(512, 640, (c, w, h) => {
    c.fillStyle = '#f4efe0'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(80,120,200,0.35)'; c.lineWidth = 2; for (let y = 120; y < h; y += 62) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = 'rgba(120,90,40,0.12)'; c.beginPath(); c.arc(400, 520, 60, 0, 7); c.fill();
    const lines = ['LÄCHLE', 'ZURÜCK.', 'NIMM NICHTS AN.', 'WENN SIE DICH', 'FINDEN, GIB', 'IHNEN ETWAS.'];
    c.fillStyle = '#1a1a2a'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    lines.forEach((s, i) => { c.save(); c.translate(40 + (i % 2) * 6, 110 + i * 88); c.rotate(-0.03 + (i % 3) * 0.015); c.font = (i < 2 ? 'bold 74px ' : 'bold 50px ') + 'Poppins, Arial'; c.fillText(s, 0, 0); c.restore(); });
    c.strokeStyle = '#b01828'; c.lineWidth = 5; c.beginPath(); c.moveTo(40, 222); c.quadraticCurveTo(200, 232, 380, 216); c.stroke();
  });
}
function crayonTex() {
  return textTex(1024, 1024, (c, w, h) => {
    c.clearRect(0, 0, w, h); const r = rng(77);
    const draw = (txt, x, y, size, col) => { c.font = `bold ${size}px Poppins, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let k = 0; k < 14; k++) { c.fillStyle = col.replace('A', (0.08 + r() * 0.08).toFixed(2)); c.save(); c.translate(x + (r() - 0.5) * 6, y + (r() - 0.5) * 6); c.rotate((r() - 0.5) * 0.02 - 0.03); c.fillText(txt, 0, 0); c.restore(); } };
    draw('NÄCHSTE', w / 2, 170, 190, 'rgba(200,20,40,A)'); draw('RUNDE:', w / 2, 390, 190, 'rgba(200,20,40,A)'); draw('FANGEN', w / 2, 660, 240, 'rgba(200,20,40,A)');
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 14000; i++) { c.fillStyle = `rgba(0,0,0,${r() * 0.7})`; c.fillRect(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2); }
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = 'rgba(200,20,40,0.65)'; c.lineWidth = 12; c.beginPath(); c.arc(w / 2, 870, 70, 0.3, PI - 0.3); c.stroke(); c.fillStyle = 'rgba(200,20,40,0.7)'; c.fillRect(w / 2 - 40, 800, 14, 32); c.fillRect(w / 2 + 26, 800, 14, 32);
  });
}

function balloonsCeiling(g, x0, x1, z0, z1, H, n, seed) {
  const r = rng(seed); const list = [];
  for (let i = 0; i < n; i++) { const b = balloon(COLS[Math.floor(r() * COLS.length)], 0.9 + r() * 0.6); b.position.set(x0 + r() * (x1 - x0), H - 0.24 - r() * 0.08, z0 + r() * (z1 - z0)); b.rotation.set((r() - 0.5) * 0.2, r() * 6, (r() - 0.5) * 0.2); g.add(b); list.push(b); }
  return list;
}
function balloonsFloor(g, x0, x1, z0, z1, n, seed) {
  const r = rng(seed); for (let i = 0; i < n; i++) { const b = balloon(COLS[Math.floor(r() * COLS.length)], 0); b.position.set(x0 + r() * (x1 - x0), 0.24, z0 + r() * (z1 - z0)); b.rotation.set(PI / 2 + (r() - 0.5), r() * 6, 0); b.position.y = 0.2; g.add(b); }
}
function banner(g, x, y, z, ry, w = 2.6) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.26), std({ roughness: 0.8, side: THREE.DoubleSide, map: textTex(1024, 266, (c, W, H) => { c.fillStyle = '#ffe14a'; c.fillRect(0, 0, W, H); c.fillStyle = '#d0203a'; c.font = 'bold 190px Poppins, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('=)', W / 2, H / 2 + 14); c.strokeStyle = '#2a62e0'; c.lineWidth = 14; c.strokeRect(10, 10, W - 20, H - 20); }) }));
  m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
}

// ============================ A: PARTYRAUM ============================
export function buildParty(M) {
  const g = new THREE.Group(); g.name = 'party';
  const W = 10, D = 13, H = 3.0;
  plane(g, W, D, M.carpet, 1.4, V(0, 0, D / 2), [-PI / 2, 0, 0]);
  const lamps = ceilingLights(g, M, -W / 2, W / 2, 0, D, H);
  // Rückwand mit Fahrstuhlöffnung
  wallHoles(g, M, W, H, V(0, 0, 0), 0, [[-0.94, 0.94, 2.42, 1]]);
  const el = elevator(g, M, 0, 0, 0, '=)');
  // Vorderwand mit Tür (Partygoers kommen) bei x=-2.5
  wallHoles(g, M, W, H, V(0, 0, D), PI, [[1.95, 3.05, 2.3]]);
  const entry = door(g, M, -2.5, D, PI, std({ color: 0xffd0e0, roughness: 0.5, map: load('Backrooms_Wallpaper_07_Tintable') }), 1.05);
  // Seitenwände: rechts Durchgang z 9.6..11.2
  wall(g, M, D, H, V(-W / 2, 0, D / 2), PI / 2);
  wallHoles(g, M, D, H, V(W / 2, 0, D / 2), -PI / 2, [[3.1, 4.7, 2.3]]);
  // Tisch + Stühle + leerer Anzug (Figur kommt aus main)
  const table = partyTable(g, M, 1.9, 4.6, 0);
  chair(g, M, 1.9, 5.45, PI); chair(g, M, 0.75, 3.75, 0); chair(g, M, 3.0, 3.75, 0);
  // Deko
  balloonsCeiling(g, -4.6, 4.6, 0.6, 12.4, H, 34, 11);
  balloonsFloor(g, -4.6, -2.2, 1.0, 12, 9, 12); balloonsFloor(g, 3.4, 4.7, 7, 12.5, 6, 13);
  for (let i = 0; i < 5; i++) garland(g, V(-W / 2, H - 0.2, 1 + i * 2.6), V(W / 2, H - 0.2, 2.2 + i * 2.6), 0.5, 18, 20 + i);
  banner(g, 0, 2.3, D - 0.03, PI);
  g.add(confettiMesh(1400, r => [(r() - 0.5) * W * 0.96, 0.004, 0.3 + r() * (D - 0.6)], 31));
  // Geschenke-Stapel, Luftschlangen
  const r = rng(5); for (let i = 0; i < 5; i++) { const s = 0.3 + r() * 0.3; const gb = box(g, s, s * 0.8, s, -4.2 + r() * 0.6, s * 0.4, 9.5 + i * 0.5, std({ color: COLS[i], roughness: 0.6 }), 1); gb.rotation.y = r(); }
  g.userData = { lamps, el, entry, table, W, D, H };
  return g;
}

// ============================ B: DREI GLEICHE RÄUME + GESCHENK ============================
export function giftWrapTex() {
  return textTex(512, 512, (c, w, h) => { c.fillStyle = '#d42a3c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f6f0e6'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.beginPath(); c.arc(x * 64 + (y % 2) * 32 + 16, y * 64 + 32, 12, 0, 7); c.fill(); } });
}
export function buildGift(M) {
  const g = new THREE.Group(); const S = 1.7, Hh = 1.55, t = 0.04;
  const wrap = std({ map: giftWrapTex(), roughness: 0.55, envMapIntensity: 0.5 }); wrap.map.wrapS = wrap.map.wrapT = THREE.RepeatWrapping; wrap.map.repeat.set(2, 2);
  const ribbon = std({ color: 0xf2c21a, roughness: 0.35, metalness: 0.2, envMapIntensity: 0.8 });
  // Wände (innen Karton)
  const sides = [[0, Hh / 2, S / 2, S, Hh, t], [0, Hh / 2, -S / 2, S, Hh, t], [S / 2, Hh / 2, 0, t, Hh, S], [-S / 2, Hh / 2, 0, t, Hh, S]];
  for (const [x, y, z, w, h, d] of sides) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [wrap, wrap, wrap, wrap, wrap, wrap]); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); const inn = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.01, w - 0.02), h - 0.02, Math.max(0.01, d - 0.02)), M.cardboard); inn.position.set(x * 0.97, y, z * 0.97); inn.receiveShadow = true; g.add(inn); }
  box(g, S, 0.02, S, 0, 0.01, 0, M.cardboard, 1);
  for (const sd of [-1, 1]) { box(g, 0.16, Hh, 0.012, 0, Hh / 2, sd * (S / 2 + 0.026), ribbon, 1, { cast: false }); box(g, 0.012, Hh, 0.16, sd * (S / 2 + 0.026), Hh / 2, 0, ribbon, 1, { cast: false }); }
  // Deckel (Pivot an der hinteren Kante, z=-S/2)
  const lidP = new THREE.Group(); lidP.position.set(0, Hh, S / 2 + 0.03); g.add(lidP); // Scharnier hinten (Wandseite)
  const lid = new THREE.Group(); lid.position.set(0, 0, -S / 2 - 0.03); lidP.add(lid);
  const lm = new THREE.Mesh(new THREE.BoxGeometry(S + 0.08, 0.14, S + 0.08), wrap); lm.position.y = 0.05; lm.castShadow = true; lid.add(lm);
  const lin = box(lid, S + 0.06, 0.01, S + 0.06, 0, -0.025, 0, M.cardboard, 1);
  box(lid, 0.17, 0.15, S + 0.09, 0, 0.05, 0, ribbon, 1); box(lid, S + 0.09, 0.15, 0.17, 0, 0.05, 0, ribbon, 1);
  // Schleife: zwei Schlaufen + Knoten + zwei Enden
  const bow = new THREE.Group(); bow.position.y = 0.13; lid.add(bow);
  const loopGeo = new THREE.TorusGeometry(0.16, 0.045, 10, 28); loopGeo.scale(1, 0.75, 0.55);
  const l1 = new THREE.Mesh(loopGeo, ribbon); l1.position.set(-0.15, 0.1, 0); l1.rotation.z = 0.45; l1.castShadow = true; bow.add(l1);
  const l2 = new THREE.Mesh(loopGeo, ribbon); l2.position.set(0.15, 0.1, 0); l2.rotation.z = -0.45; l2.castShadow = true; bow.add(l2);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), ribbon); kn.position.y = 0.04; kn.scale.set(1, 0.8, 0.8); bow.add(kn);
  const tail = new THREE.Group(); tail.position.set(0.02, 0.03, 0.04); bow.add(tail);
  const tl = box(tail, 0.1, 0.012, 0.5, 0, 0, 0.25, ribbon, 1); tl.rotation.x = 0.0;
  g.userData = { lidP, bow, loops: [l1, l2], tail, S, Hh };
  return g;
}

function roomShell(g, M, z0, D, W, H, holesFront, holesBack, mat) {
  plane(g, W, D, M.carpet, 1.4, V(0, 0, z0 + D / 2), [-PI / 2, 0, 0]);
  const lamps = ceilingLights(g, M, -W / 2, W / 2, z0, z0 + D, H);
  if (holesBack) wallHoles(g, M, W, H, V(0, 0, z0), 0, holesBack, mat); else wall(g, M, W, H, V(0, 0, z0), 0, mat);
  if (holesFront) wallHoles(g, M, W, H, V(0, 0, z0 + D), PI, holesFront, mat); else wall(g, M, W, H, V(0, 0, z0 + D), PI, mat);
  wall(g, M, D, H, V(-W / 2, 0, z0 + D / 2), PI / 2, mat); wall(g, M, D, H, V(W / 2, 0, z0 + D / 2), -PI / 2, mat);
  return lamps;
}

export function buildRooms(M) {
  const g = new THREE.Group(); g.name = 'rooms'; const W = 8, D = 7, H = 3.0;
  const lamps = [];
  for (let i = 0; i < 3; i++) {
    const z0 = i * D;
    lamps.push(...roomShell(g, M, z0, D, W, H, i < 2 ? [[-0.75, 0.75, 2.3]] : null, [[-0.75, 0.75, 2.3]], M.wallB));
    balloonsCeiling(g, -3.7, 3.7, z0 + 0.5, z0 + D - 0.5, H, 16, 40); // gleicher Seed = gleiche Ballons
    for (let k = 0; k < 3; k++) garland(g, V(-W / 2, H - 0.2, z0 + 1.2 + k * 2.2), V(W / 2, H - 0.2, z0 + 1.6 + k * 2.2), 0.45, 15, 50 + k);
    balloonsFloor(g, -3.7, -2.0, z0 + 0.8, z0 + D - 0.8, 5, 60);
    const t = partyTable(g, M, -2.2, z0 + 4.2, PI / 2);
    chair(g, M, -1.35, z0 + 3.4, -PI / 2); chair(g, M, -1.35, z0 + 5.0, -PI / 2);
    banner(g, 2.2, 2.3, z0 + D - 0.03, PI, 2.0);
    g.add(confettiMesh(i === 1 ? 40 : 300, r => [(r() - 0.5) * W * 0.95, 0.004, z0 + 0.3 + r() * (D - 0.6)], 70 + i));
  }
  const gift = buildGift(M); gift.position.set(2.75, 0, 2 * D + D - 1.35); gift.rotation.y = -0.12; g.add(gift);
  // Buntstift-Schrift an der linken Wand von Raum 3 (P2)
  const cray = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshStandardMaterial({ map: crayonTex(), transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  cray.position.set(-W / 2 + 0.035, 1.75, 2 * D + 3.3); cray.rotation.y = PI / 2; g.add(cray);
  // Rückweg-Tür (Gruppe kam durch) in Raum 3 hinten
  g.userData = { lamps, gift, cray, W, D, H };
  return g;
}

// ============================ C: BÄLLEBAD + ZWEI TÜREN + FAHRSTUHL ============================
export function buildPit(M) {
  const g = new THREE.Group(); g.name = 'pit'; const W = 10, D = 16, H = 3.2;
  const P = { z0: 4.0, z1: 9.6, top: 0.42 };
  // Boden vor und hinter dem Bad
  plane(g, W, P.z0, M.carpet, 1.4, V(0, 0, P.z0 / 2), [-PI / 2, 0, 0]);
  plane(g, W, D - P.z1, M.carpet, 1.4, V(0, 0, (P.z1 + D) / 2), [-PI / 2, 0, 0]);
  const lamps = ceilingLights(g, M, -W / 2, W / 2, 0, D, H, 2.5);
  wallHoles(g, M, W, H, V(0, 0, 0), 0, [[-0.75, 0.75, 2.3]]);
  wall(g, M, D, H, V(-W / 2, 0, D / 2), PI / 2); wall(g, M, D, H, V(W / 2, 0, D / 2), -PI / 2);
  // Rückwand mit zwei Türen: links (x=-1.7) Party-Tür, rechts (x=+1.7) graue Tür
  wallHoles(g, M, W, H, V(0, 0, D), PI, [[-2.2, -1.2, 2.3], [1.2, 2.2, 2.3]]);
  const doorL = door(g, M, -1.7, D, PI, std({ color: 0xff7aa8, roughness: 0.45 }), 1.0);
  const doorR = door(g, M, 1.7, D, PI, std({ color: 0x8e9298, roughness: 0.45, metalness: 0.25, envMapIntensity: 0.6, normalMap: load('metal_plate_nor', false), normalScale: new THREE.Vector2(0.4, 0.4) }), 1.0);
  // Deko an der linken Tür: Ballons, Schild AUSGANG, Konfetti-Haufen
  const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), std({ map: textTex(512, 160, (c, w, h) => { c.fillStyle = '#0a8a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 96px Poppins, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AUSGANG', w / 2, h / 2 + 6); }), emissive: 0xffffff, emissiveIntensity: 0.9 }));
  exitSign.material.emissiveMap = exitSign.material.map; exitSign.position.set(-1.7, 2.62, D - 0.04); exitSign.rotation.y = PI; g.add(exitSign);
  for (let i = 0; i < 7; i++) { const b = balloon(COLS[i % 7], 0.7); b.position.set(-1.7 + (i < 4 ? -0.75 : 0.75) + Math.sin(i) * 0.12, 2.1 + (i % 4) * 0.18, D - 0.25); b.rotation.z = (i % 2 ? 0.2 : -0.2); g.add(b); }
  garland(g, V(-2.4, 2.45, D - 0.08), V(-1.0, 2.45, D - 0.08), 0.25, 9, 90);
  g.add(confettiMesh(900, r => { const a = r() * 6.28, rr = Math.sqrt(r()) * 1.1; return [-1.7 + Math.cos(a) * rr, 0.004, D - 0.75 + Math.sin(a) * rr * 0.6]; }, 91));
  // Spuren aus Konfetti, die zur linken Tür führen (Partygoer-Wege)
  g.add(confettiMesh(500, r => { const u = r(); return [-1.7 + (r() - 0.5) * 0.5 - (1 - u) * 1.5, 0.004, P.z1 + 0.3 + u * (D - P.z1 - 1.0)]; }, 92));
  // Lichtspalt unter/neben der linken Tür (Party dahinter)
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 0.8, 1.4) })); glow.position.set(-1.7, 1.12, D + 0.06); glow.rotation.y = PI; g.add(glow);
  // Bällebad: Polsterrand + Netzpfosten + Bälle
  for (const z of [P.z0, P.z1]) { for (let x = -W / 2 + 0.5; x < W / 2; x += 1.0) box(g, 1.0, P.top, 0.32, x, P.top / 2, z, [M.foamR, M.foamB, M.foamY][Math.round((x + 5) * 1) % 3], 1); }
  const pitDark = new THREE.Mesh(new THREE.BoxGeometry(W, 3, P.z1 - P.z0 - 0.3), new THREE.MeshBasicMaterial({ color: 0x020102, side: THREE.BackSide })); pitDark.position.set(0, -1.2, (P.z0 + P.z1) / 2); g.add(pitDark);
  const ballGeo = new THREE.SphereGeometry(0.075, 12, 8);
  const ballMat = new THREE.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 0.8 });
  const r = rng(101); const list = [];
  for (let x = -W / 2 + 0.08; x < W / 2 - 0.05; x += 0.135) for (let z = P.z0 + 0.25; z < P.z1 - 0.2; z += 0.135) for (let l = 0; l < 3; l++) list.push([x + (r() - 0.5) * 0.05 + (l % 2) * 0.06, P.top - 0.03 - l * 0.11 + (r() - 0.5) * 0.04, z + (r() - 0.5) * 0.05 + (l % 2) * 0.06]);
  // dichte Säule um die Sink-Stelle (x≈-0.4, z≈6.8) bis 1,8 m tief
  for (let i = 0; i < 2600; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * 1.2; list.push([-0.4 + Math.cos(a) * rr, P.top - 0.3 - r() * 1.6, 6.8 + Math.sin(a) * rr]); }
  const balls = new THREE.InstancedMesh(ballGeo, ballMat, list.length); const mm = new THREE.Matrix4(), q = new THREE.Quaternion();
  const bc = [0xe8304a, 0x2f6fe0, 0xf2c21a, 0x2fb85a, 0xff8a1f];
  list.forEach((p, i) => { mm.compose(V(...p), q, V(1, 1, 1)); balls.setMatrixAt(i, mm); balls.setColorAt(i, new THREE.Color(bc[Math.floor(r() * 5)])); });
  balls.castShadow = false; balls.receiveShadow = true; g.add(balls);
  // Rutschfeste Matten / Spielzeug am Rand
  balloonsCeiling(g, -4.6, 4.6, 0.6, 15.4, H, 26, 120);
  for (let i = 0; i < 4; i++) garland(g, V(-W / 2, H - 0.2, 1 + i * 4), V(W / 2, H - 0.2, 2.5 + i * 4), 0.5, 18, 130 + i);
  g.add(confettiMesh(500, r => [(r() - 0.5) * W * 0.95, 0.004, 0.3 + r() * 3.4], 140));
  // Hinter der grauen Tür: grauer Gang + Fahrstuhl
  const cor = new THREE.Group(); cor.position.set(1.7, 0, D); g.add(cor);
  plane(cor, 2.4, 3.2, M.concrete, 1.5, V(0, 0, 1.6), [-PI / 2, 0, 0]); plane(cor, 2.4, 3.2, M.concrete, 1.5, V(0, 3.1, 1.6), [PI / 2, 0, 0]);
  for (const s of [-1, 1]) plane(cor, 3.2, 3.1, M.concrete, 1.5, V(s * 1.2, 1.55, 1.6), [0, -s * PI / 2, 0]);
  wallHoles(cor, M, 2.4, 3.1, V(0, 0, 3.2), PI, [[-0.94, 0.94, 2.42, 1]], M.concrete);
  const el = elevator(cor, M, 0, 3.2, PI, '?'); // Öffnung zeigt Richtung -z (zur Tür)
  const tube = box(cor, 0.9, 0.04, 0.12, 0, 3.07, 1.5, M.tube, 1, { cast: false });
  lamps.push([1.7, 2.8, D + 1.5], [1.7, 2.6, D + 2.6]);
  g.userData = { lamps, P, doorL, doorR, exitSign, glow, el, W, D, H, balls };
  return g;
}
